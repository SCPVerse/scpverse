// The ending of SCP-085. She got out and is walking on the paper. She crosses to another sheet only when it touches hers, so the
// visitor lays the way home sheet by sheet; on each one she looks like the drawing she stepped into. Home is a white pad with
// nothing on it, and what the visitor draws there comes alive when she touches it. She cannot enter a photograph.
import { tr } from '../../ui/room'
import { note, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { CASSY, SHEETS } from './pvfio-art-085'
import { clock, fly, grab, hold, near, node } from './pvfio-rig'
import type { Stage } from './pvfio-types'

const S = {
  start: tr('This is SCP-085. She is made of ink and lives on paper. Put a sheet against the edge of hers.', 'Esta é a SCP-085. Ela é feita de tinta e vive no papel. Encoste uma folha na beirada da dela.'),
  hi: tr('Hi! I’m Cassy. Got another sheet?', 'Oi! Eu sou a Cassy. Tem outra folha?'),
  com: tr('Here I have a voice! Can you see it?', 'Aqui eu tenho voz! Dá para ver?'),
  comS: tr('She turned into a comic. Nobody can hear her, but in here what she says shows up in a balloon.', 'Ela virou quadrinho. Ninguém consegue ouvir a Cassy, mas aqui a fala dela aparece no balão.'),
  wat: tr('The sea was still until I got here.', 'O mar estava parado até eu chegar.'),
  watS: tr('Now she is watercolour. What is drawn moves while she is touching it.', 'Agora ela é aquarela. O que está desenhado se mexe enquanto ela encosta.'),
  pho: tr('A photo is no good. I knock and there is no way in.', 'Foto não dá. Eu bato e não tem por onde entrar.'),
  phoS: tr('She cannot get into a photograph. Try a sheet somebody drew on.', 'Em fotografia ela não consegue entrar. Tente uma folha que alguém desenhou.'),
  homeS: tr('She is one sheet away from home. It is the white pad.', 'Falta uma folha para ela chegar em casa. É o bloco branco.'),
  sheet: { com: tr('Comic page', 'Página de quadrinhos'), wat: tr('Watercolour of a beach', 'Aquarela de praia'), pho: tr('Photograph of a house', 'Fotografia de uma casa'), pad: tr('White drawing pad', 'Bloco de desenho branco') },
  draw: tr('She is home, and home is a white page. Draw something for her.', 'Ela está em casa, e a casa é uma página em branco. Desenhe alguma coisa para ela.'),
  ask: tr('Draw here', 'Desenhe aqui'),
  ready: [tr('A ball', 'Uma bola'), tr('A tree', 'Uma árvore'), tr('A wave', 'Uma onda')],
  ball: tr('It bounces! You drew me a ball.', 'Ela quica! Você me desenhou uma bola.'),
  tree: tr('There is wind now. And somewhere to lean.', 'Agora tem vento. E tem onde encostar.'),
  sea: tr('It moves! I can hear nothing, but it moves.', 'Ela se mexe! Eu não escuto nada, mas ela se mexe.'),
  // in calm mode the drawing stays still, so she speaks of something else
  calm: { ball: tr('Round! You drew me a ball.', 'Redonda! Você me desenhou uma bola.'), tree: tr('Something to lean on. Thank you.', 'Tem onde encostar. Obrigada.'), sea: tr('Water! I can put my feet in it.', 'Água! Dá para molhar o pé.') },
  last: tr('What is drawn becomes real to her when she touches it. She knows she is a drawing and that you are out there, and she gets lonely. Draw something else if you like.', 'O que está desenhado vira de verdade para ela quando ela encosta. Ela sabe que é um desenho e que você está aí fora, e se sente só. Se quiser, desenhe mais alguma coisa.'),
}
type Kind = 'com' | 'wat' | 'pho' | 'pad'

export function cassy(g: Stage): void {
  const { L, box } = g
  const wait = clock(g)
  const sheet = (k: string) => `<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SHEETS[k]}</svg><p class="sh-n"></p>${CASSY}`
  box.innerHTML = `<div class="sh-w"><div class="sh sh-rec">${sheet('rec')}</div>${[1, 2, 3].map((i) => `<i class="sh-s" style="--at:${i}"></i>`).join('')}</div>
    <div class="sh-t">${(['pho', 'com', 'wat'] as Kind[]).map((k, i) => `<button type="button" class="sh sh-${k}" data-k="${k}" style="--r:${[-4, 3, -2][i]}deg">${sheet(k)}<span class="sr-only">${S.sheet[k as 'com'][L]}</span></button>`).join('')}</div>`
  const world = box.querySelector<HTMLElement>('.sh-w')!
  const tray = box.querySelector<HTMLElement>('.sh-t')!
  /** The sheets already flush with one another, from left to right. */
  const way: HTMLElement[] = [world.querySelector<HTMLElement>('.sh')!]
  let at = 0.5
  let busy = true
  const W = () => way[0].offsetWidth
  /** She is drawn once on every sheet, always at the same place of the world: each sheet shows only the part that is on it. */
  const put = () => way.forEach((s, i) => { s.style.setProperty('--at', String(i)); s.querySelector<SVGElement>('.cs')!.style.transform = `translateX(${(at - i) * W()}px) translateX(-50%)` })
  const pan = () => { const over = Math.max(0, (way.length + (way.length < 4 ? 1 : 0)) * W() - box.clientWidth + 24); world.style.transform = `translateX(${-over}px)` }
  const write = (i: number, s: string) => { way[i].querySelector('.sh-n')!.textContent = s }
  const walk = (to: number) => new Promise<void>((ok) => {
    if (g.calm) { at = to; put(); return ok() }
    const from = at
    const ms = Math.abs(to - from) * 1900
    const t0 = performance.now()
    let foot = 0
    way.forEach((s) => s.classList.add('is-walk'))
    const go = (t: number) => {
      if (!box.isConnected) return
      const k = Math.min(1, (t - t0) / ms)
      at = from + (to - from) * k
      put()
      if (Math.floor(k * 5) > foot) { foot++; sfx('papel', { vol: 0.12, rate: 1.7 }) }
      if (k < 1) return void requestAnimationFrame(go)
      way.forEach((s) => s.classList.remove('is-walk'))
      ok()
    }
    requestAnimationFrame(go)
  })

  async function lay(el: HTMLElement): Promise<void> {
    if (busy) return
    busy = true
    const k = el.dataset.k as Kind
    const a = el.getBoundingClientRect()
    const slot = world.querySelector<HTMLElement>(`.sh-s[style*="${way.length}"]`)!
    if (k === 'pho') {
      const s = slot.getBoundingClientRect()
      const o = { x: Number(el.dataset.x ?? 0), y: Number(el.dataset.y ?? 0) }
      const here = `translate(${o.x + s.left - a.left}px, ${o.y + s.top - a.top}px)`
      await fly(g, el, [{ transform: here }], 260)
      sfx('papel', { vol: 0.4 })
      const now = way.length - 1
      await walk(now + 0.78)
      write(now, S.pho[L])
      for (const t of [0, 170, 340]) note({ f: 190, to: 130, type: 'triangle', dur: 0.09, vol: 0.09, at: t / 1000 })
      way[now].classList.add('is-knock')
      g.say(S.phoS[L])
      await wait(900)
      way[now].classList.remove('is-knock')
      await fly(g, el, [{ transform: here }, { transform: 'translate(0, 0)' }], 520)
      el.getAnimations().forEach((x) => x.cancel())
      el.style.translate = ''
      el.dataset.x = el.dataset.y = '0'
      await walk(now + 0.5)
      busy = false
      return
    }
    // from the tray to the way: it stops being a button and becomes the floor she walks on
    const b = node(`<div class="sh sh-${k}" data-k="${k}">${sheet(k)}</div>`)
    const had = el.contains(document.activeElement)
    hold(g, el)
    el.remove()
    way.push(b)
    world.append(b)
    put()
    const n = b.getBoundingClientRect()
    await fly(g, b, [{ transform: `translate(${a.left - n.left}px, ${a.top - n.top}px) rotate(3deg)` }, { transform: 'none' }], 300)
    b.getAnimations().forEach((x) => x.cancel())
    slot.classList.add('is-full')
    sfx('papel', { vol: 0.5 })
    tick(0.8)
    const i = way.length - 1
    pan()
    await walk(i + 0.5)
    write(i - 1, '')
    if (k === 'pad') return void home(b)
    write(i, S[k][L])
    g.say(S[`${k}S`][L])
    b.classList.add('is-touch')
    note({ f: 440 + i * 80, type: 'triangle', dur: 0.4, vol: 0.05 })
    if (way.length === 3) {
      tray.querySelectorAll('[data-k]').forEach((x) => x.remove())
      const pad = node(`<button type="button" class="sh sh-pad" data-k="pad" style="--r:2deg">${sheet('pad')}<span class="sr-only">${S.sheet.pad[L]}</span></button>`)
      tray.append(pad)
      hand(pad)
      void fly(g, pad, [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380).then(() => pad.getAnimations().forEach((x) => x.cancel()))
      await wait(1100)
      g.say(`${S[`${k}S`][L]} ${S.homeS[L]}`)
    }
    if (had) tray.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    busy = false
  }
  function hand(el: HTMLElement): void {
    el.dataset.x = el.dataset.y = '0'
    grab(g, el, {
      can: () => !busy,
      move: (dx, dy) => { el.style.translate = `${dx}px ${dy}px`; el.dataset.x = '0'; el.dataset.y = '0'; way.at(-1)!.classList.toggle('is-near', near(el.getBoundingClientRect(), way.at(-1)!.getBoundingClientRect(), 14)) },
      drop: () => {
        way.at(-1)!.classList.remove('is-near')
        if (near(el.getBoundingClientRect(), way.at(-1)!.getBoundingClientRect(), 14)) { void lay(el); if (el.dataset.k === 'pho') el.style.translate = '' } else el.style.translate = ''
      },
    })
    el.addEventListener('click', () => void lay(el))
  }

  // ------------------------------------------------------------------ home: what is drawn there answers her
  function home(pad: HTMLElement): void {
    g.say(S.draw[L])
    const r = pad.getBoundingClientRect()
    const big = node(`<div class="sh-h sh-pad"><div class="sh-p"><svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMax meet" class="sh-ink" role="img" aria-label="${S.ask[L]}"><path class="sh-hint" d="M300 330c60-60 120-90 170-60s30 90-30 70"/></svg>${CASSY}<p class="sh-n"></p></div><div class="sh-r">${S.ready.map((t, i) => `<button type="button" class="pf-b" data-ready="${i}">${t[L]}</button>`).join('')}</div></div>`)
    box.append(big)
    const n = big.getBoundingClientRect()
    void fly(g, big, [{ transform: `translate(${r.left - n.left}px, ${r.top - n.top}px) scale(${r.width / n.width}, ${r.height / n.height})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], 700).then(() => big.getAnimations().forEach((x) => x.cancel()))
    world.style.visibility = 'hidden'
    tray.remove()
    big.querySelector<HTMLElement>('[data-ready]')!.focus({ preventScroll: true })
    const ink = big.querySelector<SVGSVGElement>('.sh-ink')!
    const her = big.querySelector<SVGElement>('.cs')!
    const say = big.querySelector('.sh-n')!
    let pts: number[][] = []
    let line: SVGPathElement | null = null
    let live = 0
    const d = (p: number[][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
    const spot = (e: PointerEvent) => { const m = ink.getScreenCTM()!; return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d] }
    const fresh = () => { live++; big.classList.remove('is-reach'); ink.innerHTML = ''; say.textContent = ''; line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); line.setAttribute('class', 'sh-line'); ink.append(line); stand = null; reach() }
    /** Beside the drawing, with a hand on it, whatever the size of the page. */
    let stand: number | null = null
    const reach = () => { const m = ink.getScreenCTM(); if (m) her.style.transform = stand === null ? '' : `translateX(${Math.max(-10, stand * m.a + m.e - her.parentElement!.getBoundingClientRect().left - her.clientWidth * 0.9 - her.parentElement!.clientWidth * 0.06)}px)` }
    const eye = new ResizeObserver(() => { her.style.transitionDuration = '0ms'; reach() })
    eye.observe(ink)
    g.end(() => eye.disconnect())
    ink.addEventListener('pointerdown', (e) => {
      if (e.button || !e.isPrimary) return
      e.preventDefault()
      fresh()
      pts = [spot(e)]
      ink.setPointerCapture(e.pointerId)
      const off = new AbortController()
      ink.addEventListener('pointermove', (v) => { const p = spot(v), q = pts.at(-1)!; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 4) { pts.push(p); line!.setAttribute('d', d(pts)); if (pts.length % 9 === 0) sfx('caneta', { vol: 0.12 }) } }, { signal: off.signal })
      for (const up of ['pointerup', 'pointercancel']) ink.addEventListener(up, () => { off.abort(); if (pts.length > 5) void meet() }, { signal: off.signal })
    })
    big.querySelectorAll<HTMLElement>('[data-ready]').forEach((b) => b.addEventListener('click', () => {
      fresh()
      const k = Number(b.dataset.ready)
      const seq = (n: number, f: (t: number) => number[]) => Array.from({ length: n }, (_, i) => f(i / (n - 1)))
      pts = k === 0 ? seq(30, (t) => [410 + Math.cos(t * 6.4) * 46, 318 + Math.sin(t * 6.4) * 45]) : k === 1 ? [...seq(12, (t) => [430 + Math.sin(t * 4) * 5, 366 - t * 170]), ...seq(34, (t) => [428 + Math.cos(1.6 + t * 6.3) * (62 + Math.sin(t * 40) * 8), 140 + Math.sin(1.6 + t * 6.3) * (52 + Math.sin(t * 40) * 8)])] : seq(50, (t) => [290 + t * 270, 330 + Math.sin(t * 22) * 17])
      line!.setAttribute('d', d(pts))
      sfx('caneta', { vol: 0.35 })
      void meet()
    }))
    /** She goes to what was drawn, and it answers: something closed bounces, something tall sways, something wide rolls like water. */
    async function meet(): Promise<void> {
      const me = ++live
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
      const w = x1 - x0, h = y1 - y0
      const shut = Math.hypot(xs[0] - xs.at(-1)!, ys[0] - ys.at(-1)!) < Math.max(w, h) * 0.35 && Math.min(w, h) > 18
      const kind = shut ? 'ball' : h > w * 0.9 ? 'tree' : 'sea'
      big.classList.add('is-walk')
      her.style.transitionDuration = g.calm ? '0ms' : '1100ms'
      stand = x0
      reach()
      await wait(1150)
      if (me !== live || !box.isConnected) return
      big.classList.remove('is-walk')
      big.classList.add('is-reach')
      say.textContent = (g.calm ? S.calm : S)[kind][L]
      const base = pts.map((p) => [...p])
      const t0 = performance.now()
      sfx('papel', { vol: 0.4 })
      note({ f: 523, type: 'triangle', dur: 0.4, vol: 0.05 })
      note({ f: 659, type: 'triangle', dur: 0.6, vol: 0.05, at: 0.14 })
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
      let hop = 0
      const move = (now: number) => {
        if (me !== live || !box.isConnected) return
        const t = (now - t0) / 1000
        if (kind === 'ball') {
          const lift = Math.abs(Math.sin(t * 2.9)) * Math.min(130, y0 - 24), turn = Math.sin(t * 1.45) * 1.8, sq = 1 - Math.max(0, 1 - lift / 16) * 0.14
          if (Math.floor((t * 2.9) / Math.PI) > hop) { hop++; if (hop < 7) note({ f: 170, to: 96, type: 'triangle', dur: 0.14, vol: 0.06 }) }
          line!.setAttribute('transform', `translate(0 ${-lift}) translate(${cx} ${y1}) scale(${2 - sq} ${sq}) translate(${-cx} ${-y1}) rotate(${turn * 57} ${cx} ${cy})`)
        } else line!.setAttribute('d', d(base.map(([x, y]) => (kind === 'tree' ? [x + Math.sin(t * 1.7 - (y1 - y) * 0.009) * ((y1 - y) / Math.max(h, 1)) ** 1.5 * 26, y] : [x, y + Math.sin(t * 3 - x * 0.034) * 15]))))
        requestAnimationFrame(move)
      }
      if (!g.calm) requestAnimationFrame(move)
      await wait(1500)
      if (me !== live) return
      g.say(S.last[L])
      g.done()
    }
  }

  tray.querySelectorAll<HTMLElement>('button').forEach(hand)
  put()
  pan()
  const re = () => { put(); pan() }
  addEventListener('resize', re)
  g.end(() => removeEventListener('resize', re))
  g.say(S.start[L])
  void (async () => {
    const goal = at
    at = 0.12
    put()
    await wait(300)
    await walk(goal)
    write(0, S.hi[L])
    busy = false
    if (document.activeElement === document.body) tray.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  })()
}
