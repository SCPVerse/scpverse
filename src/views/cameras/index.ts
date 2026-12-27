// P26. The camera room (/cameras). Eight cameras and one night: things wander from one screen to the next, the tape
// goes back to show what you missed, and Nei, who is on the round, goes wherever you send them (rules in night.ts,
// pictures in stage.ts). Whoever only wants to look has the six cells on their own, as before (feeds.ts).
import './cameras.css'
import type { View } from '../../router'
import { reducedMotion } from '../../ui/calm'
import { whenEntered } from '../../ui/gate'
import { authorIn, scpById, wikiUrl } from '../../data/scps'
import { esc, newTab } from '../../ui/scp-page'
import { put, room, tr } from '../../ui/room'
import { record } from '../../ui/game'
import { focusEnd, setHere } from '../../ui/here'
import { shareCard } from '../../ui/share'
import { getNote, setNote } from '../../store'
import { hush, note, playUi, scratchSound, setPageScene, tick } from '../../audio/sound'
import { hasSfx, sfx, voice, type Line } from '../../audio/samples'
import { makeFeeds } from './feeds'
import { HELD, HELLO, LENGTH, makeNight, type Night, type Run, type Said } from './night'
import { drawCam, NEI, type Look } from './stage'

const T = {
  en: {
    h: 'The camera room', cam: 'Camera', live: 'LIVE', dead: 'NO SIGNAL', tape: 'TAPE', wall: 'Cameras', lever: 'The night’s tape', leverOf: 'Tape at {t}', back: 'Back to live', send: 'Send Nei to camera {n}', call: 'Call the farm', way: 'Nei is on the way to camera {n}', ring: 'Calling the farm', nei: 'Nei, on the round',
    free: 'Only watch the cells', night: 'Work a night here', file: 'Open file', orig: 'Read the original', by: 'Based on “SCP-{id}” by {a}, CC BY-SA 3.0.', ours: 'The pictures and the night are an SCPVerse creation, drawn from each file’s rules.',
    corridor: 'Corridor', canteen: 'Canteen', nobody: ['The corridor that joins the cells. Nobody in it right now.', 'The canteen. The cake is for tomorrow.'],
    sheet: 'Sheet of the night', dawn: 'Six in the morning. The sun came up and I finally sat down.', all: 'Nothing got past us. I am telling everybody it was me.', some: 'Some of it got away. It will still be there tomorrow night, I suppose.', none: 'It all got away. Well. Now we know which way it runs.', see: 'See it on the tape', again: 'Stay another night', keep: 'Take the sheet', sign: 'Nei',
  },
  'pt-BR': {
    h: 'A sala das câmeras', cam: 'Câmera', live: 'AO VIVO', dead: 'SEM SINAL', tape: 'FITA', wall: 'Câmeras', lever: 'A fita da noite', leverOf: 'Fita em {t}', back: 'Voltar ao vivo', send: 'Mandar Nei à câmera {n}', call: 'Ligar para a fazenda', way: 'Nei está indo para a câmera {n}', ring: 'Ligando para a fazenda', nei: 'Nei, na ronda',
    free: 'Só assistir às celas', night: 'Passar uma noite aqui', file: 'Abrir ficha', orig: 'Ler o original', by: 'Baseado em “SCP-{id}”, de {a}, CC BY-SA 3.0.', ours: 'As imagens e a noite são criação do SCPVerse, desenhadas a partir das regras de cada ficha.',
    corridor: 'Corredor', canteen: 'Refeitório', nobody: ['O corredor que liga as celas. Ninguém nele agora.', 'O refeitório. O bolo é para amanhã.'],
    sheet: 'Folha da noite', dawn: 'Seis da manhã. O sol nasceu e eu finalmente sentei.', all: 'Nada passou por nós. Vou contar para todo mundo que fui eu.', some: 'Uma parte escapou. Amanhã à noite deve continuar por aí.', none: 'Escapou tudo. Bom, agora a gente sabe para que lado as coisas correm.', see: 'Ver na fita', again: 'Ficar mais uma noite', keep: 'Levar a folha', sign: 'Nei',
  },
}
const HERE = [
  tr('Watch the eight cameras. When something is where it should not be, put that camera on the big screen and send Nei there.', 'Vigie as oito câmeras. Quando algo estiver onde não devia, ponha essa câmera na tela grande e mande Nei até lá.'),
  tr('Things walk from one camera to the next through the corridor, which is camera 7. The clock does not wait.', 'As coisas andam de uma câmera para outra pelo corredor, que é a câmera 7. O relógio não espera.'),
  tr('Drag the tape back to see where something went. The night goes on while you look at the past.', 'Arraste a fita para trás para ver para onde algo foi. A noite continua enquanto você olha o passado.'),
  tr('Keys 1 to 8 change camera, the left and right arrows move the tape, L goes back to live and Enter sends Nei.', 'As teclas 1 a 8 trocam de câmera, as setas para os lados movem a fita, L volta ao vivo e Enter manda Nei.'),
  tr('The night takes about four minutes. Sending Nei to the wrong place costs only the walk.', 'A noite dura uns quatro minutos. Mandar Nei ao lugar errado custa só a caminhada.'),
  tr('While this panel is open, the night stops.', 'Com este painel aberto, a noite para.'),
]
/** Where the photograph of something that got away is taken. */
const LOST: Record<string, [number, number, boolean]> = { ball: [3, 44, true], broom: [5, 39, false], statue: [4, 44, true], coffin: [6, 30, false], slime: [7, 46, true], farm: [2, 44, false] }
const busy = () => document.hidden || !!document.querySelector('.mn-p:not([hidden]), .gate:not([hidden]), dialog[open]')
const hour = (t: number) => {
  const m = Math.floor((t / LENGTH) * 480) + 22 * 60
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function camerasView(): View {
  setHere(...HERE)
  const q = new URLSearchParams(location.search)
  const asked = ['173', '895', '4666', '914', '999', '087'].indexOf(q.get('cam') ?? '')
  // the night survives a change of language
  let night: Night | null = null
  let free = asked >= 0
  let cur = asked >= 0 ? asked : 4
  let radio: Said | null = null
  return room('cams-page', tr(T.en.h, T['pt-BR'].h), (main, L, end) => {
    const t = T[L]
    const calm = reducedMotion()
    const feeds = makeFeeds()
    const label = (i: number) => (i < 6 ? `SCP-${feeds[i].id}` : i === 6 ? t.corridor : t.canteen)
    main.innerHTML = `<h1 class="sr-only">${t.h}</h1>
      <section class="big" aria-label="${t.cam}"><div class="tube"><canvas></canvas><p class="osd"><b></b><span></span></p><button type="button" class="live">${t.back}</button></div></section>
      <div class="bank" role="group" aria-label="${t.wall}">${Array.from({ length: 8 }, (_, i) => `<button type="button" data-i="${i}" aria-label="${t.cam} ${i + 1}, ${label(i)}"><canvas aria-hidden="true"></canvas><b aria-hidden="true">${i + 1}</b></button>`).join('')}</div>
      <section class="desk"><div class="lever"><div class="marks" aria-hidden="true"></div><input type="range" min="0" max="${LENGTH}" step="1" aria-label="${t.lever}"></div>
        <div class="nei"><span class="nei-f">${NEI}</span><p class="nei-b" role="status"></p></div>
        <div class="acts"><button type="button" class="send"></button><a class="file"></a><button type="button" class="mode"></button></div></section>
      <div class="out"></div><p class="fine"></p>`
    const $ = <E extends Element = HTMLElement>(s: string) => main.querySelector<E>(s)!
    const big = $<HTMLCanvasElement>('.big canvas')
    const small = [...main.querySelectorAll<HTMLButtonElement>('.bank button')]
    const range = $<HTMLInputElement>('input')
    const send = $<HTMLButtonElement>('.send')
    const live = $<HTMLButtonElement>('.live')
    const osd = $('.osd b')
    const clock = $('.osd span')
    const marks = $('.marks')
    /** The moment on the screens; null is now. */
    let past: number | null = null
    let entered = false
    let freeT = 0
    let talk: Line | null = null

    const say = (s: Said, fresh = true) => {
      radio = s
      $('.nei-b').textContent = s.text[L]
      if (!fresh) return
      main.classList.remove('is-call')
      void main.offsetWidth
      main.classList.add('is-call')
      ;[0, 0.11].forEach((at) => hush({ f: 2600, q: 2, dur: 0.08, vol: 0.1, at }))
      talk?.stop()
      talk = null
      if (entered) void voice(`cameras.${s.key}`, { through: 'radio' }).then((l) => (radio === s && main.isConnected ? (talk = l) : l.stop()))
    }
    const paint = () => {
      const n = night
      const going = n && !free && n.busy() ? n.trips[n.trips.length - 1] : null
      main.classList.toggle('is-free', free)
      main.classList.toggle('is-past', past !== null)
      main.classList.toggle('is-over', !free && !!n?.over)
      osd.textContent = `${cur + 1}  ${label(cur)}`
      small.forEach((b, i) => b.setAttribute('aria-pressed', String(i === cur)))
      send.disabled = !!going
      send.hidden = free ? cur > 5 : !!n?.over
      send.textContent = free ? (feeds[cur]?.act[L] ?? '') : going ? (going.cam === 2 ? t.ring : put(t.way, { n: going.cam + 1 })) : cur === 2 ? t.call : put(t.send, { n: cur + 1 })
      const f = $<HTMLAnchorElement>('.file')
      f.hidden = !free || cur > 5
      if (free && cur < 6) {
        const s = scpById(feeds[cur].id)
        f.href = s.route ?? wikiUrl(s)
        f.target = s.route ? '' : '_blank'
        f.rel = s.route ? '' : 'noopener noreferrer'
        f.innerHTML = s.route ? t.file : `${t.orig}${newTab()}`
      }
      $('.mode').textContent = free ? t.night : t.free
      const s = cur < 6 ? scpById(feeds[cur].id) : null
      $('.fine').textContent = `${s ? `${put(t.by, { id: s.id, a: authorIn(s.author, L) })} ` : ''}${t.ours}`
      live.hidden = past === null
      wear()
    }
    /** The stretches of tape with something on them, for this camera. */
    const wear = () => {
      if (free || !night) return void (marks.innerHTML = '')
      const pc = (s: number) => ((s / LENGTH) * 100).toFixed(2)
      marks.innerHTML = `<i class="rec" style="width:${pc(night.t)}%"></i>${night.marks(cur, night.t).map(([a, b]) => `<i style="left:${pc(a)}%;width:${pc(Math.max(1, b - a))}%"></i>`).join('')}`
    }
    const goLive = () => {
      if (past === null) return
      past = null
      if (hasSfx('fita-sai')) sfx('fita-sai')
      else tick(0.7)
      paint()
    }
    const wind = (to: number) => {
      if (!night || free) return
      if (past === null) (hasSfx('fita-entra') ? sfx('fita-entra') : hush({ f: 1500, to: 2600, q: 2, dur: 0.18, vol: 0.12 }))
      else hush({ f: 2100, q: 3, dur: 0.05, vol: 0.08 })
      past = Math.max(0, Math.min(night.t, to))
      if (past >= night.t - 0.6 && !night.over) past = null
      paint()
    }
    const pick = (i: number) => {
      if (i === cur) return
      cur = i
      if (hasSfx('monitor')) sfx('monitor', { vol: 0.5 })
      else tick(0.7)
      hush({ f: 3200, type: 'highpass', dur: 0.14, vol: 0.05 })
      paint()
    }
    const go = () => {
      if (free) {
        if (cur > 5) return
        feeds[cur].press()
        playUi('press')
        note({ f: 120, to: 60, dur: 0.18, vol: 0.1 })
        return freeSay()
      }
      if (!night?.send(cur)) return
      if (hasSfx('botao')) sfx('botao')
      else note({ f: 150, to: 70, dur: 0.16, vol: 0.1 })
      paint()
    }
    const freeSay = () => {
      const s = cur < 6 ? feeds[cur].say()[L] : t.nobody[cur - 6]
      const el = $('.nei-b')
      if (el.textContent !== s) el.innerHTML = esc(s)
    }
    const begin = () => {
      free = false
      past = null
      cur = 4
      const seed = Number(q.get('seed')) || Math.floor(Math.random() * 1e9)
      const only = import.meta.env.DEV ? q.get('only')?.split(',') : undefined
      night = makeNight(seed, getNote<string[]>('cameras.last', []), only)
      setNote('cameras.last', night.runs.slice(1).map((r) => r.c.id))
      if (import.meta.env.DEV) (window as unknown as { __night: Night }).__night = night
      $('.out').innerHTML = ''
      say({ key: 'hello', text: HELLO })
      paint()
      scrollTo({ top: 0, behavior: 'instant' })
    }

    // ---- the sheet at dawn
    const textOf = (r: Run) => (r.over === 'lost' ? r.c.lost : r.c.shy && !night!.trips.some((x) => x.found === r.c.id) ? HELD : r.c.got)
    const shotOf = (r: Run): [number, Look] => {
      const l = LOST[r.c.id]
      const lost = r.over === 'lost'
      if (!lost && r.c.id !== 'coffin') {
        // the moment before Nei got there, on the camera where it was
        const k = r.log[Math.max(0, Math.min(r.log.length - 1, Math.floor(r.at * 4) - 4))]
        const cam = k >= 0 ? r.c.where(k) : -1
        if (cam >= 0) return [cam, { t: 3 + k, then: [{ id: r.c.id, ct: k, over: '', since: 0 }], trips: [] }]
      }
      const [cam, ct] = lost ? l : r.c.shot
      return [cam, { t: 3 + ct, then: [{ id: r.c.id, ct, over: lost && l[2] ? 'lost' : '', since: 1.2 }], trips: [] }]
    }
    const photo = (g: CanvasRenderingContext2D, w: number, h: number, r: Run) => {
      const [cam, k] = shotOf(r)
      drawCam({ g, w, h, calm: false }, cam, feeds, k)
    }
    const sheet = (fresh: boolean) => {
      const n = night!
      const got = n.runs.filter((r) => r.over === 'got').length
      if (fresh) record('cameras', got)
      const out = $('.out')
      out.innerHTML = `<section class="sheet" aria-labelledby="sh"><h2 id="sh">${t.sheet}</h2><p>${t.dawn}</p><ul>${n.runs.map((r, i) => `<li class="is-${r.over}"><button type="button" data-r="${i}"><canvas width="360" height="225" aria-hidden="true"></canvas><span>${t.see}</span></button><p>${esc(textOf(r)[L])}</p></li>`).join('')}</ul><p>${got === n.runs.length ? t.all : got ? t.some : t.none}</p><p class="sign">${t.sign}</p><div><button type="button" data-again>${t.again}</button><button type="button" data-keep>${t.keep}</button><button type="button" data-free>${t.free}</button></div></section>`
      out.querySelectorAll('canvas').forEach((c, i) => photo(c.getContext('2d')!, 360, 225, n.runs[i]))
      if (!fresh) return
      scratchSound()
      const s = out.querySelector<HTMLElement>('.sheet')!
      focusEnd(s)
      s.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' })
    }
    const keep = () => {
      const n = night!
      const got = n.runs.filter((r) => r.over === 'got').length
      void shareCard({ file: 'scpverse-cameras', title: t.h, big: t.sheet, text: got === n.runs.length ? t.all : got ? t.some : t.none, colors: ['#f6f1e1', '#1d2a2a', '#c93d25'], art: (c, w, h) => n.runs.forEach((r, i) => {
        const cv = document.createElement('canvas')
        cv.width = 480
        cv.height = 300
        photo(cv.getContext('2d')!, 480, 300, r)
        c.save()
        c.translate((i % 2) * (w / 2) + w / 4, Math.floor(i / 2) * (h / 2) + h / 4)
        c.rotate([-0.03, 0.025, 0.02, -0.035][i])
        c.fillStyle = '#fff'
        c.fillRect(-w * 0.23, -h * 0.225, w * 0.46, h * 0.45)
        c.drawImage(cv, -w * 0.215, -h * 0.205, w * 0.43, h * 0.41)
        c.restore()
      }) })
    }

    // ---- drawing
    const glass = (g: CanvasRenderingContext2D, W: number, H: number, bigOne: boolean, tt: number) => {
      const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.7)
      v.addColorStop(0, 'rgb(0 0 0 / 0)')
      v.addColorStop(1, 'rgb(0 0 0 / 0.42)')
      g.fillStyle = v
      g.fillRect(0, 0, W, H)
      if (!bigOne) return
      g.fillStyle = 'rgb(0 0 0 / 0.1)'
      for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1)
      if (past !== null && !calm) {
        g.fillStyle = 'rgb(230 245 235 / 0.16)'
        const y = ((tt * 0.35) % 1) * H
        g.fillRect(0, y, W, H * 0.05)
      }
    }
    const into = (cv: HTMLCanvasElement, i: number, dt: number, bigOne: boolean) => {
      const W = cv.clientWidth
      const H = cv.clientHeight
      if (!W || !H) return
      const k = Math.min(bigOne ? 1.5 : 1.25, devicePixelRatio || 1)
      if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) {
        cv.width = Math.round(W * k)
        cv.height = Math.round(H * k)
      }
      const g = cv.getContext('2d')!
      g.setTransform(k, 0, 0, k, 0, 0)
      const at = free ? freeT : (past ?? night!.t)
      if (free && i < 6) feeds[i].draw({ g, w: W, h: H, t: freeT, dt, watched: bigOne && !document.hidden, calm })
      else drawCam({ g, w: W, h: H, calm }, i, feeds, { t: at, then: free ? [] : night!.at(at), trips: free ? [] : night!.trips })
      glass(g, W, H, bigOne, freeT)
    }
    const advance = (n: Night, dt: number) => {
      const was = n.busy()
      const over = n.over
      const s = n.step(dt, past === null ? cur : -1, calm)
      if (s) say(s)
      if (past !== null) {
        past += dt
        if (past >= n.t) {
          past = n.over ? n.t : null
          paint()
        }
      }
      if (was !== n.busy()) paint()
      if (n.over && !over) {
        paint()
        sheet(true)
      }
    }
    if (import.meta.env.DEV) (window as unknown as { __push: (sec: number) => void }).__push = (sec) => { for (let i = 0; i < sec * 4 && !night!.over; i++) advance(night!, 0.25) }
    let raf = 0
    let last = performance.now()
    let slot = 0
    let slow = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 32) return
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      freeT += dt
      const n = night
      if (n && !free && entered && !busy()) advance(n, dt)
      into(big, cur, dt, true)
      for (let k = 0; k < 2; k++) {
        slot = (slot + 1) % 8
        into(small[slot].querySelector('canvas')!, slot, free && slot === cur ? 0 : dt * 4, false)
      }
      const at = past ?? n?.t ?? 0
      const cut = !free && cur === 1 && n?.at(at).some((x) => x.id === 'coffin' && x.over === 'got')
      const c = free ? '' : `${cut ? t.dead : past === null ? t.live : t.tape} ${hour(at)}`
      if (clock.textContent !== c) clock.textContent = c
      if (n && !free && document.activeElement !== range) range.value = String(at)
      else if (n && !free && past === null) range.value = String(n.t)
      range.setAttribute('aria-valuetext', put(t.leverOf, { t: hour(at) }))
      if ((slow += dt) > 1) {
        slow = 0
        if (free) freeSay()
        else if (n && !n.over) wear()
      }
    }

    const ears = new AbortController()
    end(() => ears.abort()) // <main> outlives a change of language
    main.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button')
      if (!b) return
      if (b.dataset.i) pick(Number(b.dataset.i))
      else if (b === send) go()
      else if (b === live) goLive()
      else if (b.classList.contains('mode') || b.dataset.free !== undefined) {
        if (free) begin()
        else {
          free = true
          past = null
          talk?.stop()
          $('.out').innerHTML = ''
          paint()
          freeSay()
          scrollTo({ top: 0, behavior: 'instant' })
        }
        $('.mode').focus({ preventScroll: true })
      } else if (b.dataset.again !== undefined) {
        begin()
        send.focus({ preventScroll: true })
      } else if (b.dataset.keep !== undefined) keep()
      else if (b.dataset.r) {
        const r = night!.runs[Number(b.dataset.r)]
        const [cam, k] = shotOf(r)
        const i = r.log.findIndex((ct) => ct >= k.then[0].ct - 6)
        cur = cam
        past = i < 0 ? Math.max(0, r.at - 4) : i / 4
        paint()
        scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' })
      }
    }, { signal: ears.signal })
    range.addEventListener('input', () => wind(Number(range.value)))
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.mn-p:not([hidden]), dialog[open]')) return
      const n = Number(e.key)
      const on = (e.target as HTMLElement).closest?.('button, a')
      if (n >= 1 && n <= 8) pick(n - 1)
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        wind((past ?? night?.t ?? 0) + (e.key === 'ArrowLeft' ? -4 : 4))
      } else if (e.key.toLowerCase() === 'l') goLive()
      else if (e.key === 'Enter' && !on && !e.repeat) go()
    }
    addEventListener('keydown', onKey)
    end(() => {
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKey)
      talk?.stop()
    })
    if (!night && !free) begin()
    else {
      if (radio && !free) say(radio, false)
      paint()
      if (free) freeSay()
      if (!free && night?.over) sheet(false)
    }
    raf = requestAnimationFrame(loop)
    void whenEntered().then(() => {
      if (!main.isConnected || entered) return
      entered = true
      if (!free && night && night.t < 1) say({ key: 'hello', text: HELLO })
      setPageScene('cameras', (c, out, noise) => {
        const n = noise()
        const f = c.createBiquadFilter()
        f.type = 'lowpass'
        f.frequency.value = 340
        const g = c.createGain()
        g.gain.value = 0.05
        n.connect(f).connect(g).connect(out)
        const o = c.createOscillator()
        o.frequency.value = 120
        const og = c.createGain()
        og.gain.value = 0.006
        o.connect(og).connect(out)
        n.start()
        o.start()
        return { nodes: [n, o] }
      })
    })
  })
}
