// G5: two people keep SCP-173 in sight, each on a device of their own. There is no chat: the only thing one can say to the
// other is "I am going to blink". The server decides when nobody was looking (servidor/src/room.ts); this page only draws it.
import { goPage } from '../../address'
import '../../scp/173/style.css'
import './watch.css'
import { applyI18n, getLang, onLang } from '../../i18n'
import type { View } from '../../router'
import { reducedMotion } from '../../ui/calm'
import { bindTopbar, controls } from '../../ui/topbar'
import { icons } from '../../ui/icons'
import { focusEnd, setHere } from '../../ui/here'
import { blinkSound, note, scrape } from '../../audio/sound'
import { online } from '../../online'
import { enterPair, moreOf, openPair, pairCode, type Pair, type PairEnd } from '../../online-more'
import { load, session } from '../../session'
import { cellSvg, place } from '../../scp/173/statue'

const T = {
  en: {
    h: 'Two pairs of eyes', p: 'SCP-173 moves when nobody is looking. One of you blinks while the other one looks. There is no chat: all you can say is “I am going to blink”.', make: 'Open a cell for two', or: 'or, if a friend gave you a code', code: 'Code', enter: 'Go in', wrong: 'A code has eight letters.', back: 'Back to SCP-173',
    link: 'Send this to your friend. The cell stays open for ten minutes without anybody in it.', copy: 'Copy the link', copied: 'Copied', send: 'Send', wait: 'Waiting for the other pair of eyes. It only starts to move when there are two of you.',
    you: 'Your eyes', them: 'The other pair', open: 'looking', shut: 'closed', away: 'not here', blink: 'Blink', soon: 'I am going to blink', said: 'Said', heard: 'The other one is going to blink. Do not blink now.', moved: 'It moved.', both: 'Both of you had your eyes closed.', dry: 'Your eyes are burning.', left: 'The other pair of eyes has left. It stands still until they are back.',
    end: 'It got to the door', endP: 'The two of you kept SCP-173 in sight for {t}. The guard pulled you out in time.', again: 'Open another cell', m: 'm away',
    why: { over: 'This cell has closed. They last two hours.', gone: 'There is no cell with this code. They close ten minutes after everybody leaves.', full: 'There are already two people in this cell.', lost: 'The connection went quiet for too long and the cell closed.', noise: 'Too much at once. The cell closed.', offline: 'The connection fell.' } as Record<PairEnd, string>, shutP: 'The cells for two are closed right now.', bad: 'The cell did not open. Try again in a while.', ours: 'Based on “SCP-173”, by Moto42 (SCP Wiki, CC BY-SA 3.0). The cell for two is a SCPVerse creation.', dist: 'Distance',
  },
  'pt-BR': {
    h: 'Dois pares de olhos', p: 'O SCP-173 anda quando ninguém está olhando. Um pisca enquanto o outro olha. Não tem conversa: a única coisa que dá para dizer é “vou piscar”.', make: 'Abrir uma cela para dois', or: 'ou, se um amigo passou um código', code: 'Código', enter: 'Entrar', wrong: 'O código tem oito letras.', back: 'Voltar ao SCP-173',
    link: 'Mande isto para o seu amigo. A cela fica aberta por dez minutos sem ninguém dentro.', copy: 'Copiar o link', copied: 'Copiado', send: 'Mandar', wait: 'Esperando o outro par de olhos. Ele só começa a andar quando vocês forem dois.',
    you: 'Seus olhos', them: 'O outro par', open: 'olhando', shut: 'fechados', away: 'fora', blink: 'Piscar', soon: 'Vou piscar', said: 'Avisado', heard: 'O outro vai piscar. Não pisque agora.', moved: 'Ele andou.', both: 'Os dois estavam de olhos fechados.', dry: 'Seus olhos estão ardendo.', left: 'O outro par de olhos saiu. Ele fica parado até voltarem.',
    end: 'Ele chegou à porta', endP: 'Vocês dois seguraram o SCP-173 à vista por {t}. O guarda puxou vocês para fora a tempo.', again: 'Abrir outra cela', m: 'm de distância',
    why: { over: 'Esta cela já fechou. Elas duram duas horas.', gone: 'Não existe cela com esse código. Elas fecham dez minutos depois que todo mundo sai.', full: 'Já tem duas pessoas nesta cela.', lost: 'A conexão ficou muda por tempo demais e a cela fechou.', noise: 'Foi coisa demais de uma vez. A cela fechou.', offline: 'A conexão caiu.' } as Record<PairEnd, string>, shutP: 'As celas para dois estão fechadas neste momento.', bad: 'A cela não abriu. Tente daqui a pouco.', ours: 'Baseado em “SCP-173”, de Moto42 (SCP Wiki, CC BY-SA 3.0). A cela para dois é criação do SCPVerse.', dist: 'Distância',
  },
}
const FAR = 6
const STEP = 0.32
const NEAR = 1.3
/** How long eyes last open, in ms. */
const DRY = 11_000
const span = (s: number) => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`
const show = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`

export function watchView(param: string): View {
  const root = document.createElement('div')
  root.className = 'p173 w2'
  const calm = reducedMotion()
  let pair: Pair | null = null
  let off: (() => void)[] = []
  let raf = 0
  let alive = true
  let quit = () => {}
  let quitLang = () => {}
  const L = getLang
  const top = () => `<header class="p173-top"><a class="p173-back" href="/scp/173">${icons.back}<span>${T[L()].back}</span></a><div class="p173-ctl">${controls()}</div></header>`
  const stop = () => { cancelAnimationFrame(raf); quit(); quit = () => {}; pair?.leave(); pair = null }

  /** Outside the cell: open one, or type a code. `said` is why the last one closed. */
  const hall = (said = '') => {
    stop()
    const t = T[L()]
    root.innerHTML = `${top()}<main id="main" tabindex="-1" class="w2-h"><h1>${t.h}</h1><p>${t.p}</p>${said ? `<p class="w2-no" role="status">${said}</p>` : ''}
      <p><button type="button" class="btn-173 w2-mk">${t.make}</button></p><form><label for="w2-c">${t.or}</label><div><input id="w2-c" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="60" aria-label="${t.code}" placeholder="XXXX-XXXX"/><button class="btn-173">${t.enter}</button></div><p class="w2-er" role="alert"></p></form><p class="w2-by">${t.ours}</p></main>`
    bind()
    void load().then(() => {
      if (!alive || pair) return
      if (online() && moreOf(session().open).pair) return
      root.querySelector('form')?.remove()
      const b = root.querySelector('.w2-mk')?.parentElement
      if (b) b.innerHTML = t.shutP
    })
    root.querySelector('.w2-mk')?.addEventListener('click', async (e) => {
      const b = e.currentTarget as HTMLButtonElement
      b.disabled = true
      const r = await openPair()
      if (!alive) return
      if (r.ok) goPage(`/watch/${r.data.code}`)
      else hall(t.bad)
    })
    root.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault()
      const c = pairCode(root.querySelector<HTMLInputElement>('#w2-c')!.value.split('/').pop()!)
      if (c) goPage(`/watch/${c}`)
      else root.querySelector('.w2-er')!.textContent = t.wrong
    })
  }
  const bind = () => {
    off.forEach((f) => f())
    applyI18n(root)
    off = [bindTopbar(root)]
  }

  const cell = (code: string) => {
    const t = T[L()]
    const url = `${location.origin}/watch/${code}`
    root.innerHTML = `${top()}<main id="main" tabindex="-1"><section class="cell w2-cell" aria-label="${t.h}"><div class="cell-scene" aria-hidden="true">${cellSvg()}<i class="cell-lid cell-lid-t"></i><i class="cell-lid cell-lid-b"></i></div>
      <div class="w2-in"><p>${t.link}</p><output>${show(code)}</output><p><button type="button" class="btn-173" data-copy>${t.copy}</button>${'share' in navigator ? `<button type="button" class="btn-173" data-share>${t.send}</button>` : ''}</p><p>${t.wait}</p></div>
      <p class="w2-say" role="status"></p>
      <div class="w2-hud"><div class="w2-e"><span>${t.you}</span><span class="eye-bar"><i class="eye-fill"></i></span></div><div class="w2-e is-them"><span>${t.them}</span><b></b></div><div class="w2-d"><span>${t.dist}</span><b></b></div>
        <button type="button" class="btn-173 w2-s">${t.soon}</button><button type="button" class="btn-173 w2-b">${t.blink}</button></div></section></main>`
    bind()
    const q = <E extends HTMLElement>(s: string) => root.querySelector<E>(s)!
    const pos = root.querySelector<SVGGElement>('.statue-pos')!
    const say = q('.w2-say')
    const fill = q('.eye-fill')
    let d = FAR
    let drawn = FAR
    let here = false
    let theirs = true
    let shut = false
    let last = performance.now()
    let eyes = 1
    let seconds = 0
    let over = false
    let hush = 0
    const tell = (s: string, ms = 3200) => {
      say.textContent = s
      clearTimeout(hush)
      hush = window.setTimeout(() => (say.textContent = ''), ms)
    }
    const put = () => {
      const p = place(drawn, 0.12)
      pos.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.s.toFixed(4)})`)
      q('.w2-d b').textContent = `${d.toLocaleString(L(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`
    }
    const them = () => {
      q('.is-them b').textContent = !here ? t.away : theirs ? t.open : t.shut
      q('.is-them').classList.toggle('is-shut', here && !theirs)
      q('.w2-in').hidden = here
      root.classList.toggle('is-two', here)
    }
    const lids = (on: boolean) => root.classList.toggle('is-blink', on)
    const blink = () => {
      if (shut || over) return
      shut = true
      lids(true)
      blinkSound()
      pair?.blink()
      window.setTimeout(() => {
        shut = false
        eyes = 1
        // it never moves in plain sight: what changed is drawn behind the lids
        drawn = d
        put()
        lids(false)
      }, calm ? 260 : 340)
    }
    const caught = () => {
      over = true
      const s = q('.w2-cell')
      const box = document.createElement('div')
      box.className = 'w2-end'
      box.innerHTML = `<h2>${t.end}</h2><p>${t.endP.replace('{t}', span(seconds))}</p><p><button type="button" class="btn-173">${t.again}</button></p>`
      s.append(box)
      q('.w2-hud').hidden = true
      say.textContent = ''
      pair?.leave()
      pair = null
      note({ f: 70, to: 40, type: 'sawtooth', dur: 0.9, vol: 0.12 })
      focusEnd(box.querySelector('h2')!)
      box.querySelector('button')!.addEventListener('click', () => goPage('/watch'))
    }
    pair = enterPair(code, (m) => {
      if (!alive || over) return
      if (m.t === 'peer') {
        if (here && !m.here) tell(t.left, 60_000)
        else if (m.here) say.textContent = ''
        here = m.here
        theirs = true
        them()
      } else if (m.t === 'look') { theirs = m.on; them() }
      else if (m.t === 'soon') { tell(t.heard, 2600); note({ f: 880, dur: 0.18, vol: 0.05 }); navigator.vibrate?.(60) }
      else if (m.t === 'blink') { theirs = false; them(); window.setTimeout(() => { theirs = true; if (alive && !over) them() }, 380) }
      else if (m.t === 'moved') {
        d = Math.max(NEAR, d - STEP * m.by)
        scrape(0.7, 0, 0)
        tell(`${t.both} ${t.moved}`)
        if (!shut) {
          // the light goes for an instant: nobody sees it walk
          lids(true)
          window.setTimeout(() => { drawn = d; put(); lids(false) }, 180)
        }
        if (d <= NEAR) window.setTimeout(() => alive && caught(), 700)
      } else if (m.t === 'time') seconds = m.seconds
    }, (why) => { if (alive && !over) hall(T[L()].why[why]) })
    const look = () => pair?.look(!document.hidden)
    document.addEventListener('visibilitychange', look)
    look()
    let warned = false
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(100, now - last)
      last = now
      if (!here || shut || over) return
      eyes -= dt / DRY
      fill.style.transform = `scaleX(${Math.max(0, eyes).toFixed(3)})`
      if (eyes < 0.25 && !warned) { warned = true; if (!say.textContent) tell(t.dry, 2000) }
      if (eyes > 0.5) warned = false
      if (eyes <= 0) blink()
    }
    raf = requestAnimationFrame(loop)
    const keys = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || (e.target as HTMLElement).closest('button, a, input')) return
      e.preventDefault()
      blink()
    }
    document.addEventListener('keydown', keys)
    quit = () => { document.removeEventListener('visibilitychange', look); document.removeEventListener('keydown', keys); clearTimeout(hush); root.classList.remove('is-two', 'is-blink') }
    q('.w2-b').addEventListener('click', blink)
    q('.w2-s').addEventListener('click', (e) => {
      const b = e.currentTarget as HTMLButtonElement
      if (b.disabled) return
      pair?.soon()
      b.disabled = true
      b.textContent = t.said
      window.setTimeout(() => { b.disabled = false; b.textContent = t.soon }, 1500)
    })
    q('[data-copy]').addEventListener('click', async (e) => {
      const b = e.currentTarget as HTMLElement
      await navigator.clipboard?.writeText(url).catch(() => {})
      b.textContent = t.copied
    })
    root.querySelector('[data-share]')?.addEventListener('click', () => void navigator.share({ title: 'SCP-173', url }).catch(() => {}))
    them()
    put()
  }

  const code = pairCode(param)
  const start = () => (code ? cell(code) : hall(param ? T[L()].why.gone : ''))
  setHere({ en: 'One of you blinks while the other looks. Say “I am going to blink” first. If both of you close your eyes at the same time, it walks.', 'pt-BR': 'Um pisca enquanto o outro olha. Avise “vou piscar” antes. Se os dois fecharem os olhos ao mesmo tempo, ele anda.' })
  return {
    el: root,
    title: () => `${T[L()].h} · SCP-173 · SCPVerse`,
    mount() {
      document.documentElement.classList.add('in-173')
      start()
      const o = onLang(() => (pair ? applyI18n(root) : start()))
      quitLang = o
    },
    unmount() {
      alive = false
      stop()
      off.forEach((f) => f())
      quitLang()
      document.documentElement.classList.remove('in-173')
    },
  }
}
