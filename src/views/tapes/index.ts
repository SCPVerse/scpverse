// P17. The projection room (#/tapes, and #/tape/<id> with a tape already in the machine). Tapes stand on a shelf
// (shelf.ts); you pull one out (hand.ts), it goes into the machine under the screen, the room goes dark and the wall
// lights up. The screen and the machine never leave the window: only the shelf may slide. The pictures
// are pure functions of time (reels*.ts), so the machine's keys can really wind them. A recorded voice, when there is
// one, sets how long each caption stays; without it the eyes get their reading time.
import { labelOf } from '../../data/label'
import './tapes.css'
import { gsap } from 'gsap'
import { applyI18n, getLang, onLang, type Lang } from '../../i18n'
import type { View } from '../../router'
import { bindTopbar, topbar } from '../../ui/topbar'
import { reducedMotion } from '../../ui/calm'
import { whenEntered } from '../../ui/gate'
import { esc } from '../../ui/scp-page'
import { setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { tr } from '../../ui/room'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { hasSfx, loop as around, sfx, voice, type Layer, type Line } from '../../audio/samples'
import { SHORT } from '../../data/short'
import { scps } from '../../data/scps'
import { reelOf, reels } from './reels'
import { ease, fill, mix, rnd, type Beat, type Reel, type Shot } from './kit'
import { DOTS, fit, matches, PAD, PAD_END, reveal, same, shelfOf, walkShelf } from './shelf'
import { hold as takeUp, type Held, type Pose } from './hand'

const W = {
  en: {
    h: 'Recovered tapes', p: 'Pull a tape to the machine.', p2: 'Half a minute each. At the end the picture stops, and the rest is up to you.', play: 'Play', pause: 'Pause', rew: 'Rewind', fwd: 'Forward', eject: 'Take the tape out', enter: 'Open the file', seen: 'already watched', scr: 'SCP-{id}, recovered tape', cls: 'Class', bar: ['Start', 'File', 'Evidence', 'What happened', 'Your turn'], note: 'Drawn, written and spoken by SCPVerse from the wiki files. No footage here belongs to anyone else.', key: 'Hold here to do it', shelf: 'The shelf', deck: 'The machine', empty: 'no tape', here: 'in here', stick: 'Press and do not let go until it is over.', num: 'Tape number', which: 'one of these', none: 'no tape with that number', by: 'Odete, afternoon shift', half: 'stopped halfway',
  },
  'pt-BR': {
    h: 'Fitas recuperadas', p: 'Puxe uma fita até a máquina.', p2: 'Meio minuto cada. No fim a imagem para, e o resto é com você.', play: 'Tocar', pause: 'Pausar', rew: 'Voltar a fita', fwd: 'Avançar', eject: 'Tirar a fita', enter: 'Abrir a ficha', seen: 'já vista', scr: 'SCP-{id}, fita recuperada', cls: 'Classe', bar: ['Começo', 'Ficha', 'Prova', 'O que houve', 'Sua vez'], note: 'Desenhadas, escritas e narradas pelo SCPVerse a partir das fichas da wiki. Nenhuma imagem é de outra pessoa.', key: 'Segure aqui para fazer', shelf: 'A estante', deck: 'A máquina', empty: 'sem fita', here: 'aqui', stick: 'Aperte e não solte até acabar.', num: 'Número da fita', which: 'uma destas', none: 'não tem fita com esse número', by: 'Odete, turno da tarde', half: 'parada no meio',
  },
}
const HERE = [
  tr('Pull a tape from the shelf to the machine and watch it on the wall. A click, or Enter, does the same.', 'Puxe uma fita da estante até a máquina e veja na parede. Um clique, ou Enter, faz o mesmo.'),
  tr('Looking for one? Type its number, anywhere in the room, or write it on the paper on top of the shelf.', 'Procurando uma? Digite o número, em qualquer lugar da sala, ou escreva no papel em cima da estante.'),
  tr('The machine has keys to rewind, play, forward and take the tape out. On the keyboard: the arrows, Space and Esc.', 'A máquina tem teclas para voltar, tocar, avançar e tirar a fita. No teclado: as setas, Espaço e Esc.'),
  tr('When the picture stops, it is yours: do what the paper on the screen says, with the mouse, a finger or by holding Space.', 'Quando a imagem para, ela é sua: faça o que o papel na tela diz, com o mouse, o dedo ou segurando Espaço.'),
]
const CUTS: [number, number, number, number] = [6, 13, 22, 30]
const nameOf = (id: string, L: Lang) => scps.find((s) => s.id === id)?.name[L] ?? SHORT[id]?.[L === 'en' ? 0 : 1] ?? ''
/** The wide side of a tape. `at` is how far it has run, 0 to 1: the spools show it. */
const face = (r: Reel, L: Lang, worn = false, at = 0) => `<span class="cs${worn ? ' cs-old' : ''}" style="--c:${r.ink}"><span class="cs-l"><b>${r.mute ? '●● ●●●●●' : r.id}</b><i>${r.mute ? '●● ●' : esc(nameOf(r.id, L))}</i></span><span class="cs-w"><u style="--r:${mix(1, 0.42, at)}"></u><u style="--r:${mix(0.42, 1, at)}"></u></span></span>`
interface Seg { a: number; b: number; text: string }
/** The captions of a tape, in order, with the stretch of picture each one covers. Their voices are tape.<id>.1 to .8. */
const segsOf = (r: Reel, L: Lang): Seg[] => {
  const cuts = r.cuts ?? CUTS
  if (r.mute) return []
  return r.say.flatMap((ls, b) => {
    const a = b ? cuts[b - 1] : 0
    return ls.map((x, i) => ({ a: a + ((cuts[b] - a) * i) / ls.length, b: a + ((cuts[b] - a) * (i + 1)) / ls.length, text: x[L] }))
  })
}

export const shelfView = (): View => projection('')
export const tapeView = (id: string): View => projection(reelOf(id) ? id : '')

function projection(first: string): View {
  setHere(...HERE)
  const q = new URLSearchParams(location.search)
  const root = document.createElement('div')
  root.className = 'tp'
  root.innerHTML = `${topbar('none')}<main id="main" tabindex="-1"></main>`
  const main = root.querySelector('main')!
  // what is in the machine, and where: it survives a change of language
  let id = first
  let T = first ? Number(q.get('t') ?? 0) : 0
  let playing = !!first && !q.has('t')
  let ends: (() => void)[] = []
  let off: (() => void)[] = []
  /** Where each board of the shelf was left. */
  let slid: number[] = []
  const title = () => `${id ? W[getLang()].scr.replace('{id}', id) : W[getLang()].h} · SCPVerse`

  const paintRoom = (main: HTMLElement, L: Lang, end: (f: () => void) => void) => {
    const s = W[L]
    const calm = reducedMotion()
    const seen = () => getNote<string[]>('tape.seen', [])
    const word = (x: string) => nameOf(x, L)
    const shelf = shelfOf(reels, L, word, seen(), s.seen)
    // the tape Odete stopped halfway. Once it has been through the machine it is rewound like all the others
    const touched = getNote<string[]>('tape.pad', [])
    const page = PAD.find((x) => reelOf(x.id) && !seen().includes(x.id) && !touched.includes(x.id))
    let half = page?.id ?? ''
    const midway = (x: Reel) => (x.id === half ? (x.cuts ?? CUTS)[1] : 0)
    main.innerHTML = `<section class="wall"><div class="scr"><div class="scr-g"><canvas width="960" height="720" role="img"></canvas>
        <div class="scr-i"><h1>${s.h}</h1><p>${s.p}</p></div><p class="scr-s" aria-live="polite"></p><p class="scr-a" hidden></p><p class="scr-k" aria-hidden="true" hidden></p></div></div>
      <section class="dk" aria-label="${s.deck}"><svg class="mug" viewBox="0 0 64 60" aria-hidden="true"><g class="mug-s"><path d="M20 20c-5-6 5-8 0-15M33 19c-5-6 5-9 0-16"/></g><path d="M46 31h6a7 7 0 0 1 0 15h-6" class="mug-h"/><path d="M8 24h39v26a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" class="mug-b"/><path d="M8 36h39v7H8z" class="mug-r"/><ellipse cx="27.5" cy="24" rx="19.5" ry="3.6" class="mug-c"/></svg>
        <div class="dk-w" aria-hidden="true"><span class="dk-n">${s.empty}</span></div><p class="pad">${(page?.say ?? PAD_END)[L]} <span>${s.by}</span></p>
        <div class="dk-b"><button type="button" data-a="rew" aria-label="${s.rew}"><svg viewBox="0 0 24 24"><path d="M12 5v14L3 12zM21 5v14l-9-7z"/></svg></button><button type="button" data-a="play" class="dk-p"><svg viewBox="0 0 24 24"><path class="i-play" d="M6 4l14 8-14 8z"/><path class="i-pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><button type="button" data-a="fwd" aria-label="${s.fwd}"><svg viewBox="0 0 24 24"><path d="M12 5v14l9-7zM3 5v14l9-7z"/></svg></button><button type="button" data-a="eject" aria-label="${s.eject}"><svg viewBox="0 0 24 24"><path d="M12 4l9 10H3zM3 17h18v3H3z"/></svg></button></div>
        <a class="dk-e" hidden></a>
        <ol class="dk-t">${s.bar.map((x, i) => `<li><button type="button" data-c="${i}" aria-label="${x}"><i></i><span>${x}</span></button></li>`).join('')}</ol></section></section>
      <section class="shf" aria-labelledby="shf-h"><h2 id="shf-h" class="sr-only">${s.shelf}</h2>
        <form class="slp" autocomplete="off"><label><span>${s.num}</span><input type="text" inputmode="numeric" enterkeyhint="go" maxlength="5" autocomplete="off" spellcheck="false"></label><output aria-live="polite"></output></form>
        <div class="shf-in">${shelf.html}</div></section>
      <p class="tp-n">${s.p2} ${s.note}</p>`
    const $ = <E extends Element = HTMLElement>(x: string) => main.querySelector<E>(x)!
    const cv = $<HTMLCanvasElement>('canvas')
    const g = cv.getContext('2d')!
    const say = $('.scr-s')
    const ask = $('.scr-a')
    const play = $<HTMLButtonElement>('[data-a="play"]')
    const glass = $('.scr-g')
    const slot = $('.dk-w')
    const file = $<HTMLAnchorElement>('.dk-e')
    const deck = $('.dk')
    const shf = $('.shf')
    const slip = $<HTMLInputElement>('.slp input')
    const told = $('.slp output')
    const spines = [...main.querySelectorAll<HTMLButtonElement>('[data-id]')]
    const spineOf = (x: string) => spines.find((b) => b.dataset.id === x)!
    const bars = [...main.querySelectorAll<HTMLElement>('.dk-t li')]
    const fills = [...main.querySelectorAll<HTMLElement>('.dk-t i')]
    const w = 960
    const h = 720
    // three plates of grain, swapped at 12 frames a second
    const grain = Array.from({ length: 3 }, (_, n) => {
      const c = document.createElement('canvas')
      c.width = c.height = 256
      const q = c.getContext('2d')!
      const d = q.createImageData(256, 256)
      for (let i = 0; i < 65536; i++) {
        const v = Math.random() * 255
        d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v
        d.data[i * 4 + 3] = 30 + n
      }
      q.putImageData(d, 0, 0)
      return g.createPattern(c, 'repeat')!
    })
    let r: Reel | null = null
    let cuts = CUTS
    let last = 30
    let segs: Seg[] = []
    let wind = 0
    let hold = false
    let keyHold = false
    let hx = 0.5
    let hy = 0.45
    let p = 0
    let still = 0
    let beat = -1
    let before = performance.now()
    let raf = 0
    let done = false
    let entered = false
    let lastA: number | null = null
    let tickAt = 0
    let us: HTMLElement[] = []
    let peek: Reel | null = null
    /** A tape is on its way in or out. */
    let busy = false
    /** The tape between the shelf and the machine. */
    let held: Held | null = null
    /** The tape that waits in the hand while another one comes out. */
    let waits = ''
    /** This room was left, or repainted in another language. */
    let gone = false
    let peekAt = 0

    // ---- the voice and the pace: `rate` is how fast the picture runs so that the words fit
    let seg = -1
    let rate = 1
    let talk: Line | null = null
    let turn = 0
    const quiet = () => {
      turn++
      talk?.stop()
      talk = null
    }
    const enter = (i: number) => {
      quiet()
      seg = i
      const x = segs[i]
      if (say.textContent !== x.text) {
        say.textContent = x.text
        say.className = `scr-s${i < 2 ? ' is-big' : ''}`
        if (!calm) gsap.fromTo(say, { opacity: 0 }, { opacity: 1, duration: 0.25 })
      }
      const base = x.b - x.a
      rate = base / Math.max(base, 1.1 + x.text.length / 15)
      if (!entered) return
      const mine = turn
      void voice(`tape.${r!.id}.${i + 1}`, { through: 'tape' }).then((l) => {
        if (mine !== turn || !main.isConnected) return l.stop()
        if (!l.on) return
        talk = l
        rate = Math.min(1, Math.max(0.1, x.b - T) / (l.seconds + 0.55))
      })
    }
    /** The sound of the room while a tape runs: hiss, the motor, and a low note of its own. */
    let hiss: (() => void) | null = null
    let motor: Layer | null = null
    const running = (on: boolean) => {
      if (on === !!hiss || (on && !entered)) return
      if (!on) {
        hiss?.()
        motor?.stop(0.4)
        hiss = motor = null
        return
      }
      const root = 41 + (Number(r!.id) % 9) * 1.9
      motor = around('maquina', 0.05)
      hiss = bed((c, out, noise) => {
        const n = noise()
        const f = c.createBiquadFilter()
        const v = c.createGain()
        f.type = 'highpass'
        f.frequency.value = 3800
        v.gain.value = 0.035
        n.connect(f).connect(v).connect(out)
        const low = c.createBiquadFilter()
        low.type = 'lowpass'
        low.frequency.value = 220
        const lv = c.createGain()
        lv.gain.value = 0.07
        low.connect(lv).connect(out)
        const o = [1, 1.503, 2.01].map((k) => {
          const x = c.createOscillator()
          x.type = 'triangle'
          x.frequency.value = root * k
          x.connect(low)
          x.start()
          return x
        })
        n.start()
        return { nodes: [n, ...o] }
      })
    }

    const sheet = (o: Shot) => {
      // the file: a typed page the camera reads from top to bottom
      fill(o, '#1a1a1c')
      g.save()
      g.translate(w * 0.5, h * mix(0.2, -0.12, ease(o.k)))
      g.rotate(-0.03)
      g.scale(1 + o.k * 0.08, 1 + o.k * 0.08)
      g.fillStyle = '#ece6d6'
      g.fillRect(-w * 0.36, 0, w * 0.72, h * 1.5)
      g.fillStyle = r!.ink
      g.fillRect(-w * 0.36, 0, w * 0.72, h * 0.045)
      g.fillStyle = '#17150f'
      g.textBaseline = 'alphabetic'
      if (r!.mute) {
        for (let i = 0; i < 4; i++) {
          g.fillStyle = '#17150f'
          g.beginPath()
          g.arc(-w * 0.28 + i * w * 0.075, h * 0.2, h * 0.026, 0, 7)
          g.fill()
        }
      } else {
        g.font = `800 ${h * 0.17}px Archivo, sans-serif`
        g.fillText(labelOf(r!.id, getLang()), -w * 0.32, h * 0.25, w * 0.64)
        g.font = `700 ${h * 0.045}px 'Courier Prime', monospace`
        g.fillText(`${s.cls}: ${r!.cls}`, -w * 0.32, h * 0.34)
      }
      for (let i = 0; i < 17; i++) {
        const y = h * (0.42 + i * 0.045)
        let x = -w * 0.32
        for (let j = 0; x < w * (0.2 + rnd(i) * 0.1); j++) {
          const l = w * (0.02 + rnd(i * 9 + j) * 0.09)
          g.fillStyle = rnd(i * 5 + j * 3) > 0.86 ? '#000' : 'rgb(23 21 15 / 0.42)'
          const thick = g.fillStyle === '#000000'
          g.fillRect(x, y - (thick ? h * 0.012 : 0), l, thick ? h * 0.03 : h * 0.01)
          x += l + w * 0.012
        }
      }
      g.restore()
      const q = g.createLinearGradient(0, 0, w, h)
      q.addColorStop(0.2, 'rgb(0 0 0 / 0)')
      q.addColorStop(1, 'rgb(0 0 0 / 0.75)')
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
    }


    /** The picture under the tape's own dirt: grain, a rolling band, tearing when it winds. */
    const dirt = (now: number) => {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalAlpha = 1
      const f = calm ? 0 : Math.floor(now / 83)
      g.save()
      g.translate(-((f * 97) % 256), -((f * 53) % 256))
      g.fillStyle = grain[f % 3]
      g.fillRect(0, 0, w + 256, h + 256)
      g.restore()
      if (wind) {
        for (let i = 0; i < 7; i++) {
          const y = ((rnd(i + (calm ? 0 : f)) + i / 7) % 1) * h
          g.drawImage(cv, 0, y, w, 16, (rnd(i * 3 + f) - 0.5) * 130, y, w, 16)
          g.fillStyle = 'rgb(235 235 235 / 0.35)'
          g.fillRect(0, y, w, 3)
        }
      } else if (!calm) {
        const y = ((now / 9000) % 1.3) * h
        g.drawImage(cv, 0, y, w, 10, 7, y, w, 10)
        g.fillStyle = 'rgb(255 255 255 / 0.05)'
        g.fillRect(0, y, w, 26)
      }
    }
    const shot = (t: number, b: Beat, k: number): Shot => ({ g, w, h, t, b, k, hx, hy, hold, p, s: still, calm, L })
    let was: Reel | null | undefined
    /** Nothing in the machine: the empty light on the wall, or a glimpse of the tape under your hand. */
    const idle = (now: number) => {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalAlpha = 1
      if (peek) {
        if (was !== peek && !calm && now > peekAt) {
          peekAt = now + 110
          hush({ f: 2600, dur: 0.09, vol: 0.05 })
        }
        const c = peek.cuts ?? CUTS
        peek.draw(shot(c[0] * 0.62, 0, 0.62))
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.globalAlpha = 1
        g.fillStyle = 'rgb(10 14 12 / 0.4)'
        g.fillRect(0, 0, w, h)
      } else {
        fill(shot(0, 0, 0), '#efe6cc')
        g.strokeStyle = 'rgb(60 44 20 / 0.32)'
        g.lineWidth = 3
        g.beginPath()
        g.moveTo(0, h / 2)
        g.lineTo(w, h / 2)
        g.moveTo(w / 2, 0)
        g.lineTo(w / 2, h)
        g.stroke()
        for (const x of [0.47, 0.4]) {
          g.beginPath()
          g.arc(w / 2, h / 2, h * x, 0, 7)
          g.stroke()
        }
        const a = calm ? 4.4 : (now / 3200) % 6.2832
        g.fillStyle = 'rgb(60 44 20 / 0.13)'
        g.beginPath()
        g.moveTo(w / 2, h / 2)
        g.arc(w / 2, h / 2, h * 0.8, -Math.PI / 2, a - Math.PI / 2)
        g.fill()
      }
      if (was !== peek) {
        was = peek
        $('.scr-i').classList.toggle('is-peek', !!peek)
        $('.scr-i h1').textContent = peek ? (peek.mute ? DOTS : labelOf(peek.id, L)) : s.h
        $('.scr-i p').textContent = peek ? (peek.mute ? '' : nameOf(peek.id, L)) : s.p
      }
      dirt(now)
    }
    const paint = (now: number) => {
      if (!r) return idle(now)
      const b = (T >= last ? 4 : T >= cuts[2] ? 3 : T >= cuts[1] ? 2 : T >= cuts[0] ? 1 : 0) as Beat
      const a = b ? cuts[b - 1] : 0
      const o = shot(b === 4 ? last + (calm ? 0 : still) : T, b, b === 4 ? 1 : (T - a) / (cuts[b] - a))
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalAlpha = 1
      if (b === 1) sheet(o)
      else r.draw(o)
      dirt(now)
      if (b !== beat) {
        beat = b
        main.classList.toggle('is-yours', b === 4)
        if (entered && !wind) r.hit?.(b)
        ask.hidden = b !== 4 || !!r.mute
        ask.textContent = r.ask[L]
        bars.forEach((x, i) => x.classList.toggle('is-on', i === b))
        if (b === 4) {
          still = 0
          p = 0
          setNote('tape.seen', [...new Set([...seen(), r.id])])
          const b = spineOf(r.id)
          if (!b.parentElement!.classList.contains('is-seen')) b.setAttribute('aria-label', `${b.getAttribute('aria-label')}, ${s.seen}`)
          b.parentElement!.classList.add('is-seen')
        }
      }
      if (b === 4) {
        if (say.textContent) say.textContent = ''
        if (seg >= 0) (seg = -1), quiet()
      } else {
        const i = segs.findIndex((x) => T < x.b)
        if (i >= 0 && i !== seg) {
          if (playing && !wind) enter(i)
          else if (say.textContent !== segs[i].text) say.textContent = segs[i].text
        }
      }
      fills.forEach((x, i) => {
        const q = i ? cuts[i - 1] : 0
        x.style.transform = `scaleX(${i === 4 ? p : Math.max(0, Math.min(1, (T - q) / (cuts[i] - q)))})`
      })
      const sp = b === 4 ? last * 200 + p * 360 : T * 200
      us.forEach((u, i) => {
        u.style.rotate = `${calm ? 0 : -sp}deg`
        u.style.setProperty('--r', `${mix(i ? 0.42 : 1, i ? 1 : 0.42, T / last)}`)
      })
      const go = playing && T < last
      play.classList.toggle('is-on', go)
      play.setAttribute('aria-label', T >= last ? s.key : playing ? s.pause : s.play)
      running(go || !!wind)
    }
    const work = (d: number) => {
      if (!r || p >= 1) return
      const was = Math.floor(p * 14)
      p = Math.max(0, Math.min(1, p + d))
      if (Math.floor(p * 14) > was) {
        if (r.work) r.work(p)
        else note({ f: 160 + p * 260, dur: 0.09, vol: 0.05, type: 'triangle' })
      }
      if (p >= 1 && !done) {
        done = true
        hush({ f: 300, to: 3000, dur: 0.6, vol: 0.2 })
        if (calm) location.hash = r.route
        else {
          const go = r.route
          gsap.to($('.scr'), { scale: 1.6, opacity: 0, duration: 0.6, ease: 'power2.in', onComplete: () => void (location.hash = go) })
        }
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - before) / 1000)
      before = now
      if (r && !busy) {
        if (wind) {
          T = Math.max(0, Math.min(last, T + wind * dt * 9))
          if (now > tickAt) {
            tickAt = now + 90
            hush({ f: 1800 + rnd(now) * 1600, q: 3, dur: 0.07, vol: 0.12 })
          }
        } else if (playing && T < last) T = Math.min(last, T + dt * (segs.length ? rate : 1))
        if (T >= last) {
          still += dt
          if (r.way === 'hold') work(hold ? dt / 3.2 : -dt / 5)
          else if (keyHold) work(dt / 3)
          else if (r.way === 'find') {
            const [x, y] = r.spot!
            work(Math.hypot((hx - x) * 1.33, hy - y) < 0.13 ? dt / 1.6 : -dt)
          }
        }
      }
      paint(now)
    }

    // ---- the tape goes in and comes out
    const wide = matchMedia('(min-width: 901px)')
    /** The room takes the height that is left between the bars of the site; the shelf takes what the machine leaves. */
    const settle = () => {
      if (gone) return
      const bar = parseFloat(getComputedStyle(document.body).paddingBottom) || 0
      const high = innerHeight - bar - (root.querySelector<HTMLElement>('.topbar')?.offsetHeight ?? 58)
      main.style.setProperty('--room', `${high}px`)
      main.classList.toggle('is-low', high < 640)
      const strip = !wide.matches && !!r
      shf.classList.toggle('is-strip', strip)
      if (wide.matches) shf.style.removeProperty('height')
      else shf.style.height = `${Math.max(strip ? 64 : 230, high - $('.wall').offsetHeight - (strip ? 0 : 10))}px`
      fit(shf, wide.matches, strip, word, (x) => !!reelOf(x)?.mute)
    }
    const buttons = () => {
      main.querySelectorAll<HTMLButtonElement>('.dk button').forEach((b) => (b.disabled = !r))
      const away = [id, held?.id, waits]
      spines.forEach((b) => b.parentElement!.classList.toggle('is-out', away.includes(b.dataset.id)))
      // Tab must find somebody at home on the shelf
      const i = spines.findIndex((b) => !b.tabIndex)
      if (i >= 0 && away.includes(spines[i].dataset.id)) stop([...spines.slice(i), ...spines.slice(0, i).reverse()].find((b) => !away.includes(b.dataset.id)) ?? spines[i])
    }
    const middle = (e: Element) => {
      const q = e.getBoundingClientRect()
      return { x: q.left + q.width / 2, y: q.top + q.height / 2 }
    }
    /** Takes a tape in the hand, from where it stands or from the machine. */
    const grab = (x: Reel, from: DOMRect, at = midway(x) / (x.cuts ?? CUTS)[3]): Held => {
      const old = seen().includes(x.id)
      const b = spineOf(x.id)
      const h = takeUp(root, x.id, b.querySelector('.vs')!.outerHTML, face(x, L, old, at), from.height, from.width, slot.clientHeight * 0.89 * 1.62, old ? 'is-seen' : '', shf.style.getPropertyValue('--lh'))
      h.pose.x = from.left + from.width / 2
      h.pose.y = from.top + from.height / 2
      h.place()
      held = h
      buttons()
      return h
    }
    const letGo = () => {
      if (held) gsap.killTweensOf(held.pose)
      held?.drop()
      held = null
      main.classList.remove('is-pull', 'is-near')
    }
    const move = (h: Held, to: Partial<Pose>, secs: number, ease: string, then: () => void) => {
      if (calm || document.hidden) return Object.assign(h.pose, to), h.place(), then()
      gsap.to(h.pose, { ...to, duration: secs, ease, onUpdate: h.place, onComplete: () => void (gone || then()) })
    }
    /** The box of a tape: plastic sliding on wood, and the knock when it is home. */
    const slide = () => {
      if (hasSfx('livro')) sfx('livro', { vol: 0.3, rate: 1.5 })
      hush({ f: 1300, to: 700, dur: 0.16, vol: 0.12 })
    }
    const knock = () => {
      note({ f: 150, to: 92, dur: 0.07, vol: 0.12, type: 'triangle' })
      hush({ f: 520, q: 2, dur: 0.05, vol: 0.3 })
    }
    const clack = (into: boolean) => {
      if (hasSfx(into ? 'fita-entra' : 'fita-sai')) sfx(into ? 'fita-entra' : 'fita-sai')
      else [0, 0.11].forEach((at, i) => { hush({ f: into ? 700 - i * 300 : 420 + i * 300, q: 2, dur: 0.06, vol: 0.5, at }); note({ f: 120 - i * 30, to: 60, dur: 0.08, vol: 0.12, at }) })
      cap(into ? tr('a tape goes in', 'uma fita entra') : tr('a tape comes out', 'uma fita sai'))
    }
    /** The motor picks up speed and pulls the tape round its drum. */
    const spinUp = () => {
      if (hasSfx('engrenagem')) sfx('engrenagem', { vol: 0.16, rate: 1.3, at: 0.18 })
      note({ f: 48, to: 96, dur: 0.7, vol: 0.05, type: 'triangle', at: 0.15 })
    }
    const load = (x: Reel, fresh: boolean) => {
      r = x
      id = x.id
      cuts = x.cuts ?? CUTS
      last = cuts[3]
      segs = segsOf(x, L)
      seg = beat = -1
      rate = 1
      p = still = 0
      done = false
      if (fresh) {
        T = midway(x)
        playing = true
        history.replaceState(null, '', `${location.pathname}${location.search}#/tape/${id}`)
        document.title = title()
      }
      if (x.id === half) {
        half = ''
        setNote('tape.pad', [...new Set([...getNote<string[]>('tape.pad', []), x.id])])
        spineOf(x.id).parentElement!.classList.remove('is-half')
      }
      slot.innerHTML = face(x, L, seen().includes(x.id), T / last)
      us = [...slot.querySelectorAll<HTMLElement>('u')]
      root.style.setProperty('--ink', x.ink)
      main.classList.add('is-on')
      $('.scr-i').hidden = true
      cv.setAttribute('aria-label', x.mute ? DOTS : s.scr.replace('{id}', x.id))
      file.href = x.route
      file.hidden = false
      file.innerHTML = x.mute ? '<svg viewBox="0 0 24 24" role="img" aria-label="SCP-2521"><path d="M3 10h11V5l8 7-8 7v-5H3z"/></svg>' : s.enter
      main.querySelectorAll<HTMLElement>('.dk-t li').forEach((li, i) => (li.style.flexGrow = String(i < 4 ? cuts[i] - (cuts[i - 1] ?? 0) : 6)))
      buttons()
      settle()
    }
    const eject = (then?: () => void) => {
      if (!r || busy) return
      const x = r
      const run = T / last
      quiet()
      running(false)
      busy = true
      r = null
      peek = null
      was = undefined
      say.textContent = ''
      ask.hidden = true
      file.hidden = true
      main.classList.remove('is-on', 'is-yours')
      $('.scr-i').hidden = false
      play.classList.remove('is-on')
      fills.forEach((f) => (f.style.transform = 'scaleX(0)'))
      bars.forEach((b) => b.classList.remove('is-on'))
      main.querySelectorAll<HTMLButtonElement>('.dk button').forEach((b) => (b.disabled = true))
      settle()
      const out = () => {
        if (gone) return
        clack(false)
        const home = spineOf(x.id)
        reveal(home)
        const h = grab(x, home.getBoundingClientRect(), 0)
        slot.innerHTML = `<span class="dk-n">${s.empty}</span>`
        Object.assign(h.pose, middle(slot), { k: 1 })
        h.place()
        const y = h.pose.y
        // on its way home it is over the shelf before it stands up, so it never crosses the screen
        move(h, { y: y + (wide.matches ? -26 : 20) }, 0.2, 'power2.out', () =>
          move(h, { ...middle(home), k: 0 }, 0.46, 'power2.inOut', () => {
            knock()
            letGo()
            busy = false
            id = ''
            playing = false
            T = 0
            history.replaceState(null, '', `${location.pathname}${location.search}#/tapes`)
            document.title = title()
            buttons()
            if (then) return then()
            stop(home)
            home.focus({ preventScroll: true })
          }))
      }
      // nothing leaves this room without being rewound: the spools race back, the wall shows only its own light
      if (calm || document.hidden || run < 0.04) return out()
      const spool = { v: run }
      const whirr = around('maquina', 0.09, { rate: 1.7 })
      gsap.to(spool, {
        v: 0,
        duration: 0.2 + run * 0.45,
        ease: 'power1.in',
        onUpdate: () => {
          us.forEach((u, i) => {
            u.style.rotate = `${spool.v * 2600}deg`
            u.style.setProperty('--r', `${mix(i ? 0.42 : 1, i ? 1 : 0.42, spool.v)}`)
          })
          if (performance.now() > tickAt) {
            tickAt = performance.now() + 80
            hush({ f: 1700 + (1 - spool.v) * 1500, q: 3, dur: 0.06, vol: 0.1 })
          }
        },
        onComplete: () => (whirr.stop(0.2), out()),
      })
      ends.push(() => whirr.stop(0.1))
    }
    /** From the hand into the slot, wherever the hand is. */
    const putIn = (h: Held, x: Reel, secs: number) => {
      busy = true
      const go = () => {
        main.classList.add('is-near')
        move(h, { ...middle(slot), k: 1 }, secs, 'power2.inOut', () =>
          move(h, { s: 0.93 }, 0.12, 'power2.in', () => {
            clack(true)
            spinUp()
            letGo()
            busy = false
            slip.value = ''
            search()
            load(x, true)
            play.focus({ preventScroll: true })
          }))
      }
      if (!r) return go()
      // the one inside comes out first; this one waits in the hand
      busy = false
      waits = h.id
      move(h, { y: h.pose.y - 80 }, 0.3, 'power2.out', () => {})
      eject(() => {
        busy = true
        held = h
        waits = ''
        buttons()
        go()
      })
    }
    const insert = (x: Reel) => {
      if (busy || held || r === x) return
      const b = spineOf(x.id)
      if (r) return eject(() => insert(x))
      peek = null
      reveal(b)
      slide()
      const h = grab(x, b.getBoundingClientRect())
      busy = true
      move(h, { y: h.pose.y - 16 }, 0.12, 'power2.out', () => putIn(h, x, 0.52))
    }
    const goBack = (h: Held) => {
      const home = spineOf(h.id)
      busy = true
      main.classList.remove('is-pull', 'is-near')
      reveal(home)
      move(h, { ...middle(home), k: 0 }, 0.38, 'power3.out', () => {
        knock()
        letGo()
        busy = false
        peek = null
        buttons()
        stop(home)
      })
    }

    // ---- the hand on the shelf
    /** The one tape Tab stops at. */
    const stop = (b: HTMLElement) => spines.forEach((x) => (x.tabIndex = x === b ? 0 : -1))
    let pull: { x: Reel; b: HTMLElement; pid: number; px: number; py: number; box: DOMRect; a: number; c: number; far: number; near: boolean; h: Held | null } | null = null
    let pulled = false
    const over = (x: number, y: number) => [deck, $('.scr')].some((e, i) => {
      const q = e.getBoundingClientRect()
      const m = i ? 0 : 28
      return x > q.left - m && x < q.right + m && y > q.top - m && y < q.bottom + m
    })
    const drag = (e: PointerEvent) => {
      const u = pull
      if (!u || e.pointerId !== u.pid) return
      if (!u.h) {
        if (Math.hypot(e.clientX - u.px, e.clientY - u.py) < (e.pointerType === 'mouse' ? 5 : 8)) return
        // a finger that goes along the shelf slides it; only one that goes towards the machine pulls
        const [ox, oy] = [Math.abs(e.clientX - u.px), Math.abs(e.clientY - u.py)]
        if (busy || held || (e.pointerType !== 'mouse' && (wide.matches ? oy > ox : ox > oy))) return void (pull = null)
        pulled = true
        slide()
        u.h = grab(u.x, u.box)
        if (!r) peek = u.x
        main.classList.add('is-pull')
        u.far = Math.hypot(u.px - middle(slot).x, u.py - middle(slot).y)
      }
      const h = u.h
      const m = middle(slot)
      h.pose.k = Math.max(0, Math.min(1, (u.far - Math.hypot(e.clientX - m.x, e.clientY - m.y)) / Math.max(60, u.far - 60)))
      const [dx, dy] = h.offset(u.a, u.c)
      h.pose.x = e.clientX - dx
      h.pose.y = e.clientY - dy
      h.place()
      const near = over(e.clientX, e.clientY)
      if (near !== u.near) {
        u.near = near
        main.classList.toggle('is-near', near)
        if (near) note({ f: 190, dur: 0.06, vol: 0.07, type: 'triangle' })
      }
    }
    const release = (e?: Event) => {
      const u = pull
      if (!u || (e instanceof PointerEvent && e.pointerId !== u.pid)) return
      pull = null
      if (!u.h) return
      main.classList.remove('is-pull')
      if (e?.type === 'pointerup' && u.near && r !== u.x) putIn(u.h, u.x, 0.2)
      else goBack(u.h)
    }
    addEventListener('pointermove', drag)
    // with a mouse in a narrow window the wheel slides the board under it
    shf.addEventListener('wheel', (e) => {
      const row = wide.matches ? null : r ? $('.shf-in') : (e.target as Element).closest('.wng ul')
      if (!row || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const from = row.scrollLeft
      row.scrollLeft += e.deltaY
      if (row.scrollLeft !== from) e.preventDefault()
    }, { passive: false })
    // once a tape is in the hand the finger is ours, even if it curves sideways
    shf.addEventListener('touchmove', (e) => pull?.h && e.cancelable && e.preventDefault(), { passive: false })
    for (const e of ['pointerup', 'pointercancel', 'blur'] as const) addEventListener(e, release)
    spines.forEach((b) => {
      const x = reelOf(b.dataset.id!)!
      const look = () => !r && !busy && !held && (peek = x)
      b.addEventListener('pointerdown', (e) => {
        pulled = false
        if (e.button || !e.isPrimary || busy || held) return
        look()
        const box = b.getBoundingClientRect()
        pull = { x, b, pid: e.pointerId, px: e.clientX, py: e.clientY, box, a: e.clientY - box.top - box.height / 2, c: box.left + box.width / 2 - e.clientX, far: 0, near: false, h: null }
      })
      b.addEventListener('click', () => pulled || insert(x))
      b.addEventListener('dragstart', (e) => e.preventDefault())
      b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && look())
      b.addEventListener('focus', () => {
        stop(b)
        if (b.matches(':focus-visible')) look()
      })
      b.addEventListener('keydown', (e) => {
        const to = walkShelf(spines, b, e.key)
        if (!to) return
        e.preventDefault()
        to.focus()
        reveal(to)
      })
      for (const e of ['pointerleave', 'blur'] as const) b.addEventListener(e, () => peek === x && !held && (peek = null))
    })

    // ---- a number on the slip: the tapes it may be lean out of the shelf
    function search(): Reel | null {
      const q = slip.value.replace(/\D/g, '')
      if (q !== slip.value) slip.value = q
      const hits = shelf.order.filter((x) => matches(q, x.id))
      const one = hits.find((x) => same(q, x.id)) ?? (hits.length === 1 ? hits[0] : null)
      shf.classList.toggle('is-asked', !!q && !!hits.length)
      spines.forEach((b) => b.parentElement!.classList.toggle('is-hit', hits.some((x) => x.id === b.dataset.id)))
      told.textContent = !q ? '' : !hits.length ? s.none : one ? (one.mute ? DOTS : word(one.id)) : s.which
      if (hits.length) reveal(spineOf((one ?? hits[0]).id))
      if (!r && !busy && !held) peek = one
      return one ?? hits[0] ?? null
    }
    slip.addEventListener('input', () => search())
    slip.addEventListener('blur', () => {
      if (!slip.value) return
      // the hand goes from the paper to the shelf: what it asked for stays out a moment longer
      window.setTimeout(() => !gone && document.activeElement !== slip && !busy && ((slip.value = ''), search()), 6000)
    })
    slip.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') (slip.value = ''), search(), slip.blur()
      if (e.key !== 'ArrowDown') return
      const x = search()
      if (x) e.preventDefault(), spineOf(x.id).focus()
    })
    $('.slp').addEventListener('submit', (e) => {
      e.preventDefault()
      const x = search()
      if (!x) return hush({ f: 260, dur: 0.12, vol: 0.2 })
      if (matches(slip.value, x.id) && (same(slip.value, x.id) || shelf.order.filter((y) => matches(slip.value, y.id)).length === 1)) {
        if (r === x) return void ((slip.value = ''), search(), slip.blur())
        slip.blur()
        insert(x)
      } else spineOf(x.id).focus()
    })

    // ---- hands on the picture and on the keys
    const at = (e: PointerEvent) => {
      const q = cv.getBoundingClientRect()
      // on a phone the picture is cropped at the sides
      const x = 0.5 + ((e.clientX - q.left) / q.width - 0.5) * Math.min(1, q.width / q.height / (w / h))
      const y = (e.clientY - q.top) / q.height
      if (r && T >= last && hold) {
        if (r.way === 'rub') work(Math.hypot(x - hx, y - hy) * 0.16)
        if (r.way === 'turn') {
          const ang = Math.atan2((y - 0.5) * 0.75, x - 0.5)
          if (lastA !== null) {
            let d = ang - lastA
            if (d > Math.PI) d -= Math.PI * 2
            if (d < -Math.PI) d += Math.PI * 2
            work(d / (Math.PI * 2))
          }
          lastA = ang
        }
      }
      hx = x
      hy = y
    }
    glass.addEventListener('pointermove', at)
    glass.addEventListener('pointerdown', (e) => {
      if (!r) return
      if (T < last) return toggle()
      glass.setPointerCapture(e.pointerId)
      lastA = null
      hold = true
      at(e)
    })
    const toggle = () => {
      if (!r || T >= last) return
      playing = !playing
      if (playing) {
        // a voice that was cut starts its sentence again: the tape goes back to it
        if (seg >= 0) T = segs[seg].a
        seg = -1
      } else quiet()
    }
    const up = () => {
      hold = keyHold = false
      if (wind) seg = -1
      wind = 0
    }
    for (const e of ['pointerup', 'pointercancel', 'blur'] as const) window.addEventListener(e, up)
    const click = () => (hasSfx('botao') ? sfx('botao') : hush({ f: 900, q: 2, dur: 0.05, vol: 0.5 }))
    const jump = (t: number) => {
      quiet()
      T = Math.max(0, Math.min(last, t))
      seg = -1
    }
    main.querySelectorAll<HTMLElement>('[data-a]').forEach((b) => {
      const a = b.dataset.a
      if (a === 'eject') return b.addEventListener('click', () => (click(), eject()))
      if (a === 'play') {
        b.addEventListener('pointerdown', () => r && T >= last && (hold = keyHold = true))
        b.addEventListener('click', () => (click(), toggle()))
        return
      }
      const d = a === 'rew' ? -1 : 1
      b.addEventListener('pointerdown', () => {
        if (!r) return
        click()
        quiet()
        wind = d
      })
      b.addEventListener('click', (e) => e.detail === 0 && r && jump(T + d * 5))
    })
    main.querySelectorAll<HTMLElement>('[data-c]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.c)
        jump(i ? cuts[i - 1] : 0)
        playing = true
        click()
      }),
    )
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      const on = e.target as HTMLElement
      if (e.key === 'Escape' && pull?.h) return release(e)
      if (on.closest?.('input, textarea, select')) return
      if (/^\d$/.test(e.key) && !on.closest?.('.topbar, dialog') && !document.querySelector('dialog[open], .gate:not([hidden]), .mn-p:not([hidden])')) {
        // the digit itself lands on the paper
        slip.value = ''
        return slip.focus({ preventScroll: true })
      }
      if (!r || (on.closest?.('.shf') && e.key.startsWith('Arrow'))) return
      const onBtn = (e.target as HTMLElement).closest?.('button:not([data-a="play"]), a, input')
      if (e.code === 'Space' && !onBtn) {
        e.preventDefault()
        if (T >= last) hold = keyHold = true
        else if (!e.repeat) toggle()
      } else if (e.key === 'ArrowLeft') jump(T - 1)
      else if (e.key === 'ArrowRight') jump(T + 1)
      else if (e.key === 'Escape' && !document.querySelector('.mn-p:not([hidden]), dialog[open]')) eject()
    }
    const keyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return
      if (!(e.target as HTMLElement).closest?.('button:not([data-a="play"]), a, input')) e.preventDefault()
      up()
    }
    addEventListener('keydown', key)
    addEventListener('keyup', keyUp)
    const help = stuck(() => {
      const k = $('.scr-k')
      k.textContent = s.stick
      k.hidden = false
    }, { after: 14, when: () => !!r && T >= last && r.way === 'hold' && p < 0.2 && !r.mute })
    void whenEntered().then(() => {
      entered = true
      seg = -1
    })
    const nudge = stuck(() => half && spineOf(half).parentElement!.classList.add('is-nudge'), { after: 16, when: () => !r && !busy && !held })
    if (half) spineOf(half).parentElement!.classList.add('is-half')
    stop(spineOf(half || shelf.order[0].id))
    const x = id && reelOf(id)
    if (x) load(x, false)
    else {
      buttons()
      settle()
    }
    const boards = [$('.shf-in'), ...main.querySelectorAll<HTMLElement>('.wng ul')]
    if (slid.length) boards.forEach((b, i) => ([b.scrollLeft, b.scrollTop] = [slid[i * 2], slid[i * 2 + 1]]))
    else reveal(spineOf(id || half || shelf.order[0].id))
    const eye = new ResizeObserver(settle)
    eye.observe($('.wall'))
    eye.observe($('.shf-in'))
    addEventListener('resize', settle)
    void document.fonts.ready.then(() => {
      if (gone) return
      delete shf.dataset.fit
      settle()
    })
    before = performance.now()
    raf = requestAnimationFrame(loop)
    end(() => {
      cancelAnimationFrame(raf)
      quiet()
      running(false)
      help.stop()
      nudge.stop()
      gone = true
      pull = null
      letGo()
      root.querySelectorAll('.vt').forEach((f) => f.remove())
      slid = boards.flatMap((b) => [b.scrollLeft, b.scrollTop])
      eye.disconnect()
      removeEventListener('resize', settle)
      removeEventListener('pointermove', drag)
      for (const e of ['pointerup', 'pointercancel', 'blur'] as const) removeEventListener(e, release)
      for (const e of ['pointerup', 'pointercancel', 'blur'] as const) window.removeEventListener(e, up)
      removeEventListener('keydown', key)
      removeEventListener('keyup', keyUp)
    })
  }
  const go = () => {
    ends.forEach((f) => f())
    ends = []
    paintRoom(main, getLang(), (f) => ends.push(f))
  }
  return {
    el: root,
    title,
    mount() {
      applyI18n(root)
      go()
      off = [bindTopbar(root), onLang(go)]
    },
    unmount() {
      ends.forEach((f) => f())
      off.forEach((f) => f())
    },
  }
}
