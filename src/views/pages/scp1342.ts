// SCP-1342: a copy of Voyager 1 that fell into the Pacific in 1982, and the golden record it carried.
// One number runs the page: how fast the record turns. At the speed we wrote on the sleeve ourselves (3.6 seconds a
// turn) the hum stops beating and its lines stand up as a picture. The bench is inside the cage, so nothing leaves it.
import './scp1342.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, graph, hush, note } from '../../audio/sound'
import { sfx, voice, type Line } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { yuleNow } from '../../data/yule'
import { cut, discFace, discMetal, glyphRow, NAVY, PLATE, probe, type Cut, type PicId } from './scp1342-art'
import { CAPS, HERE, LAST, LOOK, MSG, OPS, T, TAGS, WRITTEN, x } from './scp1342-lines'

type St = 'bench' | 'play' | 'lift' | 'msg' | 'again' | 'last' | 'end' | 'card' | 'away' | 'shut'
const SIDES: PicId[][] = [['star', 'player', 'street', 'after', 'ring'], ['grow', 'field', 'shop']]
const TAU = Math.PI * 2
/** One turn in 3.6 seconds: 16 and two thirds a minute. */
const W0 = TAU / 3.6
/** How far off the speed may be and the picture still stands. */
const OK = 0.13
/** Seconds of groove on the glass at once, and how many times the picture wraps in them at double speed. */
const SPAN = 0.55
const LEAN = 1.55
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const smooth = (v: number, a: number, b: number) => {
  const k = lim((v - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}
export const yearsLeft = () => WRITTEN - yuleNow().getFullYear()

/** Survives a change of language, not the visit. */
let kept = { at: -1e9, st: 'bench' as St, side: 0, n: 0, page: 0, text: '', s: 0 }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.vy')
  const glass = $('.vy-glass')
  const view = $<HTMLCanvasElement>('.vy-view')
  const pen = view.getContext('2d')!
  const capEl = $('.vy-cap')
  const msg = $<HTMLButtonElement>('.vy-msg')
  const disc = $<HTMLButtonElement>('.vy-disc')
  const face = $('.vy-face')
  const strobe = $<SVGGElement>('.vy-dots')
  const arm = $<SVGGElement>('.vy-armg')
  const armB = $<HTMLButtonElement>('.vy-arm')
  const sr = $('.vy-sr')
  const form = $<HTMLFormElement>('.vy-card')
  const field = form.querySelector('textarea')!
  const sleeve = $<HTMLButtonElement>('.vy-sleeve')
  const say = (t: string) => (sr.textContent = t)

  const again = performance.now() - kept.at < 400
  let st: St = 'bench'
  let side = again ? kept.side : getNote('1342.side', 0)
  let n = again ? kept.n : 0
  let page = again ? kept.page : 0
  let run = 0
  /** Plays only if nothing else has started since. */
  const then = (ms: number, fn: () => void) => {
    const r = run
    later(ms, () => r === run && fn())
  }

  // ------------------------------------------------ sizes
  let D = 330
  /** upright lines on the glass */
  let COLS = 150
  let cuts: Partial<Record<PicId, Cut>> = {}
  let blank: HTMLCanvasElement | null = null
  const measure = () => {
    const w = stage.clientWidth
    const tall = w < 760 || w / stage.clientHeight < 0.95
    root.classList.toggle('is-tall', tall)
    // the narrow layout has a height of its own
    const h = stage.clientHeight
    const top = tall ? (h < 790 ? 124 : 128) : lim(h * 0.31, 190, 300)
    D = Math.round(tall ? Math.min(w - 44, 420, h * 0.375) : Math.min(h - top - 92, w * 0.4, 600))
    const gw = Math.round(tall ? Math.min(w - 28, ((h - top - D - 130) * 4) / 3) : Math.min(w * 0.45, ((h - top - 178) * 4) / 3))
    const cols = tall && gw < 480 ? 112 : 150
    for (const [k, v] of [['--d', D], ['--gw', gw], ['--gh', gw * 0.75], ['--hall', top]] as const) stage.style.setProperty(k, `${Math.round(v)}px`)
    const px = Math.max(4, Math.round((gw * Math.min(3, devicePixelRatio || 1)) / cols))
    if (view.width !== px * cols || cols !== COLS) {
      COLS = cols
      view.width = px * COLS
      view.height = Math.round(px * COLS * 0.75)
      cuts = {}
      blank = null
    }
    armAt(false)
  }
  const cutOf = (id: PicId) => (cuts[id] ??= cut(id, view.width, view.height, COLS))
  const lines = () => {
    if (blank) return blank
    blank = document.createElement('canvas')
    blank.width = view.width
    blank.height = view.height
    const g = blank.getContext('2d')!
    const p = view.width / COLS
    g.fillStyle = NAVY
    for (let c = 0; c < COLS; c++) g.globalAlpha = 0.3 + ((c * 7) % 5) * 0.05, g.fillRect((c + 0.36) * p, 0, p * 0.28, view.height)
    return blank
  }

  // ------------------------------------------------ the record: an angle and a speed
  /** speed, as a part of the right one */
  let s = again ? kept.s : 0
  let ang = 0
  let held = false
  let last = 0
  let moved = 0
  let still = 0
  /** A speed set by the keyboard: the hand goes along with the record. */
  let cruise: number | null = null
  let slip = 0
  let press = false
  let drift = 0
  const STEPS = [0, 0.3, 0.55, 0.78, 1, 1.22, 1.5, 1.9]
  const angleAt = (e: PointerEvent) => {
    const r = disc.getBoundingClientRect()
    const [px, py] = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]
    return Math.hypot(px, py) < r.width * 0.07 ? null : Math.atan2(py, px)
  }
  let hub = false
  disc.addEventListener('pointerdown', (e) => {
    if (e.button) return
    disc.setPointerCapture(e.pointerId)
    cruise = null
    if (reduced) return void (press = true)
    const a = angleAt(e)
    hub = a === null
    last = a ?? 0
    moved = still = 0
    held = true
    disc.classList.add('is-held')
    hush({ f: 420, q: 0.7, dur: 0.09, vol: 0.03 })
  })
  disc.addEventListener('pointermove', (e) => {
    if (!held) return
    const a = angleAt(e)
    // over the spindle there is no telling which way the hand goes
    if (a === null) return void (hub = true)
    if (hub) (last = a), (hub = false)
    let d = a - last
    if (d > Math.PI) d -= TAU
    if (d < -Math.PI) d += TAU
    last = a
    ang += d
    moved += d
  })
  const drop = () => {
    held = press = false
    disc.classList.remove('is-held')
  }
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) disc.addEventListener(k, drop)
  disc.addEventListener('contextmenu', (e) => e.preventDefault())
  disc.addEventListener('keydown', (e) => {
    const up = e.key === 'ArrowUp' || e.key === 'ArrowRight'
    if (up || e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const now = cruise ?? s
      const i = STEPS.reduce((b, v, j) => (Math.abs(v - now) < Math.abs(STEPS[b] - now) ? j : b), 0)
      cruise = STEPS[lim(i + (up ? 1 : -1), 0, STEPS.length - 1)]
      slip = 0
      note({ f: 180, dur: 0.03, vol: 0.02 })
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) toggle()
    } else if (e.key === ' ' && reduced) {
      e.preventDefault()
      cruise = null
      press = true
    }
  })
  disc.addEventListener('keyup', (e) => e.key === ' ' && ((press = false), e.preventDefault()))
  disc.addEventListener('blur', () => (press = false))
  disc.addEventListener('click', (e) => e.preventDefault())

  const turnIt = (dt: number) => {
    const id = pic()
    const heavy = down && id === 'after' && dev < 1
    if (held) {
      // a finger rests for an instant before it leaves the glass: that is a release, a longer rest is a brake
      if (!moved && still < 0.12) return void (still += dt)
      const t = moved ? dt + still : dt
      const v = lim(moved / t / W0, -4, 4)
      if (moved) still = 0
      moved = 0
      s += (v - s) * (1 - Math.exp(-t / 0.14))
      return
    }
    if (reduced && cruise === null) {
      // it turns alone; the hand only steadies it
      const on = st === 'play' || st === 'last' || st === 'lift'
      s += ((on ? (press ? 1 : 0.74) : 0) - s) * (1 - Math.exp(-dt / 0.35))
    } else if (cruise !== null) {
      s += (cruise - s) * (1 - Math.exp(-dt / 0.22))
      slip += dt
      // a bad stretch of groove pulls the hand back, once
      if (heavy && cruise === 1 && slip > 2.6 && !dragged) (cruise = 0.78), (dragged = true)
    } else {
      const near = Math.abs(s - 1) < OK * 1.1
      s *= Math.exp(-dt / (heavy ? 4.6 : near && down ? 24 : 9))
      if (Math.abs(s) < 0.03) s = 0
    }
    ang += s * W0 * dt * (reduced ? 0.25 : 1)
  }
  let dragged = false

  // ------------------------------------------------ the needle
  // the arm turns on a pivot at the corner of the record; everything here in a square of 600
  const PIV: [number, number] = [588, 12]
  const LEN = 330
  const FAR = Math.hypot(PIV[0] - 300, PIV[1] - 300)
  const REST = 348
  const turnFor = (r: number) => Math.PI * 0.75 + Math.acos((FAR * FAR + LEN * LEN - r * r) / (2 * FAR * LEN))
  let armR = REST
  let armTo = REST
  let armV = 0
  let armDrag = false
  let down = false
  let landed = false
  const band = () => 284 - Math.min(n, 4) * 37 - dev * 30
  const armAt = (drag: boolean) => {
    const a = turnFor(armR)
    arm.setAttribute('transform', `translate(${PIV[0]} ${PIV[1]}) rotate(${((a * 180) / Math.PI).toFixed(2)})`)
    const k = D / 600
    armB.style.translate = `${((PIV[0] + Math.cos(a) * LEN) * k).toFixed(1)}px ${((PIV[1] + Math.sin(a) * LEN) * k).toFixed(1)}px`
    arm.classList.toggle('is-up', drag || !landed)
  }
  let from: [number, number, number] | null = null
  armB.addEventListener('pointerdown', (e) => {
    if (e.button) return
    armB.setPointerCapture(e.pointerId)
    from = [e.clientX, e.clientY, 0]
  })
  armB.addEventListener('pointermove', (e) => {
    if (!from) return
    from[2] = Math.max(from[2], Math.hypot(e.clientX - from[0], e.clientY - from[1]))
    if (from[2] < 6) return
    if (!armDrag) {
      armDrag = true
      landed = false
      if (down) lift(true)
    }
    const r = disc.getBoundingClientRect()
    const k = r.width / 600
    armR = lim(Math.hypot((e.clientX - r.left) / k - 300, (e.clientY - r.top) / k - 300), 96, REST + 4)
    armV = 0
  })
  const armUp = () => {
    if (!from) return
    const drag = armDrag
    from = null
    armDrag = false
    if (!drag) return
    skipClick = true
    later(60, () => (skipClick = false))
    if (armR < 300) lower()
    else armTo = REST
  }
  let skipClick = false
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) armB.addEventListener(k, armUp)
  armB.addEventListener('click', () => !skipClick && toggle())
  const toggle = () => {
    if (down) lift()
    else lower()
  }
  const lower = () => {
    if (down || !['bench', 'again', 'play', 'last', 'lift'].includes(st)) return
    down = true
    landed = false
    armTo = band()
    help.ok()
    armB.setAttribute('aria-label', T.up[L])
    if (st === 'bench') go('play')
    else if (st === 'again') go('last')
  }
  const land = () => {
    landed = true
    note({ f: 92, to: 60, type: 'triangle', dur: 0.12, vol: 0.16 })
    hush({ f: 1500, q: 0.6, dur: 0.18, vol: 0.06 })
    cap(x('the needle touches the groove', 'a agulha encosta no sulco'))
    if (st === 'play' || st === 'last') hint(reduced ? 'calmHold' : Math.abs(s) < 0.2 ? 'spin' : null)
  }
  const lift = (drag = false) => {
    if (!down) return
    down = landed = false
    if (!drag) armTo = REST
    armB.setAttribute('aria-label', T.down[L])
    hush({ f: 900, to: 300, q: 0.8, dur: 0.12, vol: 0.05 })
    sfx('trinco', { vol: 0.18 })
    if (st === 'lift') then(500, () => (armTo = REST, side ? go('card') : go('msg')))
  }

  // ------------------------------------------------ the glass
  const pic = (): PicId | null => (st === 'play' || st === 'last' ? (SIDES[side][n] ?? null) : null)
  let dev = 0
  let done = 0
  let phase = 0
  /** The phase of the last half second or so: the right edge is now, the left edge is a moment ago. */
  let past: [number, number][] = []
  let shown = 0
  const see = (now: number, dt: number) => {
    const id = pic()
    const w = view.width
    const h = view.height
    const p = w / COLS
    const err = s - 1
    const good = Math.abs(err) < OK
    // too slow to be anything, or backwards: only lines
    const signal = id && landed ? (done ? 1 : smooth(s, 0.18, 0.5)) : 0
    shown += (signal - shown) * (1 - Math.exp(-dt / 0.12))
    if (done) phase = Math.round(phase)
    else if (good) phase += (err * LEAN) / SPAN * dt * 0.35, (phase += (Math.round(phase) - phase) * (1 - Math.exp(-dt * 7)))
    else phase += (lim(err, -1, 1.6) * LEAN) / SPAN * dt
    past.push([now, phase])
    while (past.length > 2 && past[1][0] < now - SPAN * 1000) past.shift()
    pen.clearRect(0, 0, w, h)
    if (!landed && !done && shown < 0.02) {
      pen.globalAlpha = 0.5
      pen.drawImage(lines(), 0, 0)
      pen.globalAlpha = 1
      return
    }
    if (shown < 0.98) {
      pen.globalAlpha = 1 - shown * 0.8
      pen.drawImage(lines(), 0, 0)
    }
    if (id && shown > 0.02) {
      const c = cutOf(id)
      let j = 0
      const lit = dev * COLS
      for (let i = 0; i < COLS; i++) {
        let f: number
        if (reduced) f = good || done ? 0 : -(1 - i / (COLS - 1)) * lim(err, -1, 1.6) * LEAN
        else {
          const t = now - (1 - i / (COLS - 1)) * SPAN * 1000
          while (j < past.length - 2 && past[j + 1][0] < t) j++
          const [a, b] = [past[j], past[j + 1] ?? past[j]]
          f = b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * lim((t - a[0]) / (b[0] - a[0]), 0, 1)
        }
        const y = Math.round((((f % 1) + 1) % 1) * h)
        const o = lim(lit - i, 0, 1)
        for (const [m, a] of [[c.thin, (1 - o) * 0.9], [c.full, o]] as const) {
          if (a < 0.02) continue
          pen.globalAlpha = a * shown
          pen.drawImage(m, i * p, 0, p, h, i * p, y, p, h)
          if (y) pen.drawImage(m, i * p, 0, p, h, i * p, y - h, p, h)
        }
      }
      // where the groove is being read
      if (!done && dev > 0.005 && good) {
        pen.globalAlpha = 0.85
        pen.fillStyle = '#c07f12'
        pen.fillRect(lit * p, 0, Math.max(2, p * 0.7), h)
      }
    }
    pen.globalAlpha = 1
    // the picture darkens for as long as the speed holds
    if (id && landed && !done) {
      const q = 1 - smooth(Math.abs(err), OK, OK * 1.5)
      const firm = id === 'ring'
      if (q > 0) dev += (dt * q) / (firm ? 7 : id === 'star' ? 3.6 : 4.4)
      else if (firm) dev -= dt / 3
      dev = lim(dev, 0, 1)
      if (dev >= 1) got(id)
    }
  }
  /** One of them has been read to the end. */
  const got = (id: PicId) => {
    done = 1
    help.ok()
    note({ f: 294, dur: 0.9, vol: 0.05, attack: 0.02 })
    note({ f: 441, dur: 1.1, vol: 0.035, at: 0.12, attack: 0.02 })
    hint(null)
    capEl.textContent = CAPS[id][L]
    capEl.className = 'vy-cap'
    say(CAPS[id][L])
    then(id === 'ring' ? 700 : 500, () => print(id, true))
    if (id === 'ring') return void then(1500, sky)
    then(3600, () => {
      n++
      dev = done = 0
      dragged = false
      shown = 0
      if (n >= (side ? 3 : 4)) go('lift')
      else {
        if (down) armTo = band()
        say(LOOK[SIDES[side][n]][L])
      }
    })
  }
  /** The prints hang from a wire along the cage. */
  const print = (id: PicId, fly: boolean) => {
    const f = document.createElement('button')
    f.type = 'button'
    f.className = 'vy-pr'
    f.setAttribute('aria-label', CAPS[id][L])
    // one dot for each line of the glass, halved twice: small, it reads as a photograph and has no stripes to clash with the screen's
    let c = cut(id, 480, 360, 120).full
    for (const k of [240, 120]) {
      const d = document.createElement('canvas')
      d.width = k
      d.height = k * 0.75
      d.getContext('2d')!.drawImage(c, 0, 0, d.width, d.height)
      c = d
    }
    f.append(c)
    f.addEventListener('click', () => {
      capEl.textContent = CAPS[id][L]
      capEl.className = 'vy-cap'
      say(CAPS[id][L])
      if (!reduced) f.animate([{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 700 })
    })
    $('.vy-wire').append(f)
    root.classList.add('has-prints')
    if (!fly) return
    sfx('papel', { vol: 0.35 })
    if (reduced) return
    const [a, b] = [glass.getBoundingClientRect(), f.getBoundingClientRect()]
    f.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0', opacity: 0 }, { transform: `translate(${a.left - b.left}px, ${a.top - b.top + 14}px) scale(${a.width / b.width})`, transformOrigin: '0 0', opacity: 1, offset: 0.18 }, { transform: 'none', transformOrigin: '0 0', opacity: 1 }], { duration: 1100, easing: 'cubic-bezier(.4,0,.2,1)' })
  }
  /** The ship goes into the ring, and the sky it came out of was ours. */
  const sky = () => {
    root.classList.add('is-blue')
    note({ f: 73, dur: 3.4, vol: 0.09, attack: 0.9 })
    note({ f: 220, to: 330, dur: 3, vol: 0.02, attack: 1.1 })
    capEl.textContent = T_BLUE[L]
    say(T_BLUE[L])
    then(5200, () => {
      root.classList.remove('is-blue')
      lift()
      page = 0
      go('end')
    })
  }

  // ------------------------------------------------ what it sounds like
  // one tone follows the record, the other is the glass and never moves: they beat against each other until the speed is right
  let hum: { a: OscillatorNode; b: OscillatorNode; g: GainNode; p: OscillatorNode[]; pg: GainNode; c: GainNode; out: GainNode; stop(): void } | null = null
  const CHORD: Record<PicId, number[]> = { star: [2, 3, 4], player: [2, 3, 4], street: [2, 2.5, 3], after: [2, 2.4, 3], ring: [2, 2.667, 4], grow: [2, 2.5, 3], field: [2, 2.667, 3.333], shop: [2, 3, 3.75] }
  /** The musician's groove goes up and down, as a bow would. */
  const TUNE = [1, 1.125, 1.25, 1.5, 1.25, 1.333, 1.125, 1]
  const buzz = () => {
    const g = graph()
    if (!g || hum) return
    const c = g.ctx
    const out = c.createGain()
    out.gain.value = 0.9
    out.connect(g.fx)
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 760
    const mk = (type: OscillatorType, to: AudioNode) => {
      const o = c.createOscillator()
      o.type = type
      o.frequency.value = 98
      o.connect(to)
      o.start()
      return o
    }
    const gb = c.createGain()
    gb.gain.value = 0
    lp.connect(gb).connect(out)
    const pg = c.createGain()
    pg.gain.value = 0
    pg.connect(out)
    const cg = c.createGain()
    cg.gain.value = 0
    const nz = g.noise()
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1300
    bp.Q.value = 0.5
    nz.connect(bp).connect(cg).connect(out)
    nz.start()
    const a = mk('sawtooth', lp)
    const b = mk('sawtooth', lp)
    const p = [0, 1, 2].map(() => mk('triangle', pg))
    hum = { a, b, g: gb, p, pg, c: cg, out, stop() {
      out.gain.setTargetAtTime(0, c.currentTime, 0.09)
      ;[a, b, nz, ...p].forEach((o) => o.stop(c.currentTime + 0.6))
      setTimeout(() => out.disconnect(), 800)
      hum = null
    } }
  }
  let inTune = false
  const tone = (now: number) => {
    if (!landed || !(st === 'play' || st === 'last' || st === 'lift')) return void hum?.stop()
    buzz()
    const good = st !== 'lift' && (done > 0 || Math.abs(s - 1) < OK)
    if (good !== inTune) {
      inTune = good
      if (st !== 'lift') cap(good ? x('the hum goes smooth', 'o zumbido fica firme') : x('a hum that wavers', 'um zumbido que oscila'))
    }
    if (!hum) return
    const t = hum.a.context.currentTime
    const id = pic()
    const m = good && id === 'player' ? TUNE[Math.floor(now / 520) % TUNE.length] : 1
    const mute = st === 'lift' ? 0 : 1
    const v = Math.min(1, Math.abs(s) * 1.6)
    hum.a.frequency.setTargetAtTime(98 * m * lim(Math.abs(s), 0.05, 2.2), t, 0.04)
    hum.b.frequency.setTargetAtTime(98 * m, t, 0.04)
    hum.g.gain.setTargetAtTime((good ? 0.05 : 0.085) * v * mute, t, 0.08)
    hum.c.gain.setTargetAtTime(0.02 * v, t, 0.08)
    hum.pg.gain.setTargetAtTime(good ? 0.05 * (0.35 + dev * 0.65) : 0, t, good ? 0.4 : 0.08)
    if (id) hum.p.forEach((o, i) => o.frequency.setTargetAtTime(98 * m * CHORD[id][i], t, 0.05))
  }
  /** Our own few notes, for the last line: a bowed string, made here. */
  let bow: (() => void) | null = null
  const violin = () => {
    const g = graph()
    if (!g || bow) return
    const c = g.ctx
    const out = c.createGain()
    out.gain.value = 0.7
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1900
    const body = c.createBiquadFilter()
    body.type = 'peaking'
    body.frequency.value = 520
    body.gain.value = 6
    lp.connect(body).connect(out).connect(g.fx)
    const env = c.createGain()
    env.gain.value = 0
    const vib = c.createOscillator()
    vib.frequency.value = 5.3
    const vg = c.createGain()
    vg.gain.value = 0
    vib.connect(vg)
    vib.start()
    const os = [-4, 5].map((d) => {
      const o = c.createOscillator()
      o.type = 'sawtooth'
      o.detune.value = d
      vg.connect(o.detune)
      const q = c.createGain()
      q.gain.value = 0.5
      o.connect(q).connect(env)
      return o
    })
    env.connect(lp)
    let t = c.currentTime + 0.3
    for (const [f, d] of [[392, 1.1], [466.2, 1.1], [622.3, 2.2], [587.3, 0.8], [523.3, 0.8], [466.2, 2], [392, 0.8], [415.3, 1.1], [349.2, 1.1], [392, 3.4]]) {
      os.forEach((o) => o.frequency.setTargetAtTime(f, t, 0.035))
      env.gain.setTargetAtTime(0.075, t, 0.16)
      env.gain.setTargetAtTime(0.045, t + d * 0.72, 0.12)
      vg.gain.setTargetAtTime(d > 1 ? 13 : 5, t + 0.25, 0.2)
      t += d
    }
    env.gain.setTargetAtTime(0, t, 0.5)
    os.forEach((o) => (o.start(), o.stop(t + 3)))
    vib.stop(t + 3)
    bow = () => out.gain.setTargetAtTime(0, c.currentTime, 0.3)
  }
  let hall: (() => void) | null = null
  /** The air of a very large room. It stops when the cage is shut. */
  const air = () => {
    if (hall || !graph() || st === 'shut') return
    hall = bed((c, o, noise) => {
      const q = noise(), f = c.createBiquadFilter(), g = c.createGain(), h = c.createOscillator(), k = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 210
      g.gain.value = 0.07
      h.frequency.value = 60
      k.gain.value = 0.008
      q.connect(f).connect(g).connect(o)
      h.connect(k).connect(o)
      q.start()
      h.start()
      return { nodes: [q, h] }
    })
  }

  // ------------------------------------------------ the message
  let crowd: Line[] = []
  let telling = 0
  const quiet = () => {
    telling++
    crowd.forEach((l) => l.stop())
    crowd = []
  }
  /** Many voices, almost together. */
  const chorus = async (key: string) => {
    quiet()
    const me = telling
    const l = await voice(`1342.${key}`, { through: 'far' })
    if (me !== telling) return l.stop()
    crowd = [l]
    if (!l.on) {
      for (let i = 0; i < 6; i++) note({ f: [196, 220, 247, 294, 330, 392][i], dur: 1.5, vol: 0.011, attack: 0.4, at: i * 0.07, pan: (i - 2.5) / 4 })
      return
    }
    for (const [rate, pan] of [[0.972, -0.5], [1.03, 0.5]]) void voice(`1342.${key}`, { through: 'far', over: true, rate, pan, vol: 0.5 }).then((q) => (me === telling ? crowd.push(q) : q.stop()))
  }
  const list = () => (st === 'end' ? LAST : MSG)
  let since = 0
  const show = () => {
    const [key, t] = list()[page]
    since = performance.now()
    msg.innerHTML = `${glyphRow(60 + page + (st === 'end' ? 20 : 0), 7)}<span class="vy-m">${esc(t[L])}</span><span class="vy-go" aria-hidden="true">${esc(T.next[L])}</span>`
    msg.setAttribute('aria-label', `${t[L]} ${T.next[L]}`)
    void chorus(key)
    if (st === 'end' && page === LAST.length - 1) violin()
  }
  msg.addEventListener('click', () => {
    if (performance.now() - since < 350) return
    help.ok()
    if (++page < list().length) return void show()
    quiet()
    if (st === 'msg') {
      n = 4
      page = 0
      go('again')
    } else go('card')
  })

  // ------------------------------------------------ the pencil, for whoever is stuck
  type Hint = keyof typeof T.hint
  let hinted: Hint | null = null
  const hint = (k: Hint | null) => {
    if (k === hinted) return
    hinted = k
    if (!k) return
    capEl.className = 'vy-cap is-pencil'
    capEl.textContent = T.hint[k][L]
    say(T.hint[k][L])
  }
  let lost = 0
  let free = 0
  /** If the picture has been leaning for some time, somebody writes down which way to correct it. */
  const watch = (dt: number) => {
    if (st === 'bench' && Math.abs(s) > 0.2) {
      if ((free += dt) > 1.6) hint('needle')
    } else free = 0
    if (!pic() || !landed || done) return void (lost = 0)
    const e = s - 1
    if (Math.abs(e) < OK) {
      if (lost > 0 && hinted && ['spin', 'slow', 'fast', 'back', 'near', 'calmHold'].includes(hinted)) hint(pic() === 'ring' ? 'firm' : 'near')
      return void (lost = 0)
    }
    lost += dt
    if (lost > 0.7 && (hinted === 'near' || hinted === 'firm')) (hinted = null), (capEl.textContent = '')
    if (lost < 3.2 || reduced) return
    hint(s < -0.1 ? 'back' : s < 0.12 ? 'spin' : e > 0 ? 'fast' : pic() === 'after' ? 'heavy' : 'slow')
  }
  const help = stuck(() => {
    hinted = null
    if (st === 'bench') hint('needle'), armB.classList.add('is-loud')
    else if (st === 'again') hint('again'), armB.classList.add('is-loud')
    else if (st === 'lift') hint('lift'), armB.classList.add('is-loud')
    else if ((st === 'play' || st === 'last') && !down) hint('needle'), armB.classList.add('is-loud')
    else if (st === 'play' || st === 'last') !done && hint(reduced ? 'calmHold' : Math.abs(s) < 0.2 ? 'spin' : s > 1 ? 'fast' : 'slow')
    else if (st === 'msg' || st === 'end') msg.classList.add('is-loud')
    else if (st === 'away') sleeve.classList.add('is-loud')
  }, { after: 12, times: 12, when: () => st !== 'shut' && st !== 'card' })

  // ------------------------------------------------ from one part to the next
  const go = (to: St) => {
    st = to
    root.dataset.st = to
    const out = to === 'away' || to === 'shut'
    const inert = (q: string, off: boolean) => ($(q).inert = off)
    inert('.vy-in', out)
    inert('.vy-out', !out)
    msg.hidden = !(to === 'msg' || to === 'end')
    form.hidden = to !== 'card'
    armB.hidden = disc.hidden = to === 'card' || out
    armB.classList.remove('is-loud')
    msg.classList.remove('is-loud')
    if (to !== 'play' && to !== 'last') hinted = null
    if (to === 'play') {
      capEl.textContent = ''
      say(LOOK[SIDES[side][n]][L])
    } else if (to === 'last') {
      dev = done = 0
      capEl.textContent = ''
      say(LOOK.ring[L])
    } else if (to === 'lift') {
      hint('lift')
      armB.classList.add('is-loud')
    } else if (to === 'again') hint('again')
    else if (to === 'msg') {
      capEl.className = 'vy-cap'
      capEl.textContent = T.doc[L]
      show()
      if (keys) msg.focus({ preventScroll: true })
    } else if (to === 'end') {
      capEl.textContent = ''
      show()
      if (keys) msg.focus({ preventScroll: true })
    } else if (to === 'card') {
      cruise = null
      root.classList.toggle('has-card', false)
      if (keys) field.focus({ preventScroll: true })
      else say(`${T.cardH[L]} ${T.cardP[L]}`)
    } else if (to === 'shut') shut()
  }
  /** The last thing the visitor used was the keyboard. */
  let keys = false
  const byKey = () => (keys = true)
  const byHand = () => (keys = false)
  addEventListener('keydown', byKey, true)
  addEventListener('pointerdown', byHand, true)

  // ------------------------------------------------ the card, and the way out
  const word = () => {
    const full = !!field.value.trim()
    form.querySelector('button')!.textContent = (full ? T.cardKeep : T.cardBlank)[L]
  }
  field.addEventListener('input', () => {
    word()
    if (Math.random() < 0.4) hush({ f: 2600, q: 0.8, dur: 0.04, vol: 0.012 })
  })
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) e.preventDefault(), form.requestSubmit()
  })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (st !== 'card' || form.classList.contains('is-in')) return
    bow?.()
    const t = field.value.trim().replace(/\s+/g, ' ')
    setNote('1342.card', t)
    setNote('1342.side', side ? 0 : 1)
    const times = getNote('1342.done', 0) + 1
    setNote('1342.done', times)
    record('scp-1342', times)
    form.classList.add('is-in')
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    sfx('papel', { vol: 0.4 })
    const deck = $('.vy-rec')
    const [a, b] = [deck.getBoundingClientRect(), form.getBoundingClientRect()]
    const dx = b.left + b.width / 2 - a.left - a.width / 2
    const dy = b.top + b.height / 2 - a.top - a.height / 2
    if (!reduced) deck.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) scale(.86)`, offset: 0.45 }, { transform: `translate(${dx}px, ${dy}px) scale(${Math.min(0.8, (b.height * 0.8) / a.height)})` }], { duration: 1000, easing: 'ease-in-out', fill: 'forwards' })
    sfx('papel-grande', { vol: 0.4, at: 0.6 })
    then(reduced ? 200 : 1080, () => {
      form.classList.remove('is-in')
      go('away')
      deck.getAnimations().forEach((q) => q.cancel())
      root.classList.add('is-open')
      sfx('passo-metal', { vol: 0.3 })
      sfx('passo-metal', { vol: 0.24, at: 0.5 })
      sfx('gaveta', { vol: 0.35, at: 0.9 })
      if (keys) then(100, () => sleeve.focus({ preventScroll: true }))
      say(T.put[L])
    })
  })
  // the sleeve goes with the hand, one to one, and says where it will land
  let grab: { x: number; y: number; far: number } | null = null
  const slot = $('.vy-slot')
  const over = () => {
    const [a, b] = [sleeve.getBoundingClientRect(), slot.getBoundingClientRect()]
    const [cx, cy] = [a.left + a.width / 2, a.top + a.height / 2]
    return cx > b.left - 30 && cx < b.right + 30 && cy > b.top - 90 && cy < b.bottom + 90
  }
  sleeve.addEventListener('pointerdown', (e) => {
    if (e.button || st !== 'away') return
    sleeve.setPointerCapture(e.pointerId)
    grab = { x: e.clientX, y: e.clientY, far: 0 }
    sleeve.classList.add('is-held')
    sleeve.classList.remove('is-loud')
    sfx('papel', { vol: 0.2 })
  })
  sleeve.addEventListener('pointermove', (e) => {
    if (!grab) return
    const [dx, dy] = [e.clientX - grab.x, e.clientY - grab.y]
    grab.far = Math.max(grab.far, Math.hypot(dx, dy))
    sleeve.style.translate = `${dx}px ${dy}px`
    root.classList.toggle('is-over', over())
  })
  const letGo = () => {
    if (!grab) return
    const g = grab
    grab = null
    sleeve.classList.remove('is-held')
    if (g.far < 8) return
    skipPut = true
    later(60, () => (skipPut = false))
    if (over()) return stow()
    root.classList.remove('is-over')
    const was = sleeve.style.translate
    sleeve.style.translate = ''
    if (!reduced) sleeve.animate([{ translate: was }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' })
  }
  let skipPut = false
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) sleeve.addEventListener(k, letGo)
  sleeve.addEventListener('click', () => !skipPut && stow())
  const stow = () => {
    if (st !== 'away' || root.classList.contains('is-in')) return
    help.ok()
    const a = sleeve.getBoundingClientRect()
    root.classList.add('is-in')
    root.classList.remove('is-over')
    slot.append(sleeve)
    sleeve.style.translate = ''
    const b = sleeve.getBoundingClientRect()
    if (!reduced) sleeve.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform: 'none' }], { duration: 420, easing: 'ease-in' })
    sfx('papel-grande', { vol: 0.35, at: 0.25 })
    then(reduced ? 250 : 760, () => {
      root.classList.remove('is-open')
      sfx('gaveta', { vol: 0.5 })
      then(reduced ? 200 : 900, () => go('shut'))
    })
  }
  /** Outside: the drawer is shut, the cage closes round the probe, and the hum of the hall goes with it. */
  const shut = () => {
    root.classList.add('is-shut')
    label()
    if (!hall && !entering) sfx('porta-metal', { vol: 0.2 })
    else if (!entering) {
      sfx('corrente', { vol: 0.16 })
      sfx('porta-metal', { vol: 0.5, at: reduced ? 0 : 1.5 })
      cap(x('a cage door, and then nothing', 'uma porta de grade, e depois nada'))
      then(reduced ? 300 : 1700, () => (hall?.(), (hall = null)))
    }
    const [key, t] = OPS[getNote('1342.op', 0) % OPS.length]
    if (!again) setNote('1342.op', (getNote('1342.op', 0) + 1) % OPS.length)
    // written now, seen later, so that the button under it never moves
    $('.vy-op b').textContent = T.op[L]
    $('.vy-op span').textContent = t[L]
    const day = yuleNow().toLocaleDateString(L, { day: 'numeric', month: 'long', year: 'numeric' })
    $('.vy-op i').textContent = T.quiet[L].replace('{d}', day)
    then(entering ? 900 : reduced ? 900 : 3600, () => {
      sfx('telefone-tira', { vol: 0.3 })
      root.classList.add('has-op')
      say(`${T.op[L]}: ${t[L]}`)
      then(350, () => void voice(`1342.${key}`, { through: 'phone' }))
    })
    if (!entering) then(700, () => focusEnd($('.vy-lab')))
  }
  const label = () => {
    const years = yearsLeft()
    const t = getNote('1342.card', '')
    $('.vy-lab').innerHTML = `<b>SCP-1342-2</b> ${esc(T.label[L])} <strong>${esc(T.left[L].replace('{n}', years.toLocaleString(L)))}</strong>`
    $('.vy-mine').innerHTML = `<small>${esc(T.yours[L])}</small>${t ? esc(t) : `<em>${esc(T.blank[L])}</em>`}`
    $('.vy-other').textContent = (getNote('1342.side', 0) ? T.other : T.first)[L]
  }
  $('.vy-other').addEventListener('click', () => {
    if (st !== 'shut') return
    run++
    side = getNote('1342.side', 0)
    n = page = 0
    dev = done = 0
    s = 0
    cruise = null
    root.classList.remove('has-op', 'is-shut', 'is-in', 'has-prints')
    root.classList.add('is-open')
    $('.vy-wire').innerHTML = ''
    $('.vy-tell').textContent = ''
    sfx('gaveta', { vol: 0.5 })
    sfx('porta-metal', { vol: 0.35, at: 0.7 })
    word()
    then(reduced ? 200 : 1300, () => {
      root.classList.remove('is-open')
      $('.vy-hand').append(sleeve)
      fresh()
      if (keys) armB.focus({ preventScroll: true })
    })
  })
  /** The bench, with the record on it and the needle at rest. */
  const fresh = () => {
    go('bench')
    armTo = REST
    down = landed = false
    capEl.textContent = ''
    field.value = getNote('1342.card', '')
    word()
    armB.setAttribute('aria-label', T.down[L])
  }
  main.querySelectorAll<HTMLButtonElement>('.vy-tag').forEach((b) => b.addEventListener('click', () => {
    const t = TAGS.find((q) => q[0] === b.dataset.k)![1][L]
    $('.vy-tell').textContent = t
    say(t)
    sfx('metal', { vol: 0.14 })
  }))

  // ------------------------------------------------ every frame
  let raf = 0
  let was = performance.now()
  let told = ''
  let tellAt = 0
  const step = (now: number) => {
    raf = requestAnimationFrame(step)
    // a page that was asleep does not wake up in the future
    const dt = lim((now - was) / 1000, 0.001, 0.05)
    was = now
    if (st === 'away' || st === 'shut') return
    air()
    turnIt(dt)
    // the arm: a spring, unless it is in a hand
    if (!armDrag) {
      if (down && landed) armTo = band()
      if (reduced) armR = armTo
      else {
        armV += ((armTo - armR) * 60 - armV * 14) * dt
        armR += armV * dt
      }
      if (down && !landed && Math.abs(armR - armTo) < 5) land()
    }
    armAt(armDrag)
    see(now, dt)
    tone(now)
    watch(dt)
    face.style.transform = `rotate(${ang.toFixed(4)}rad)`
    // sixty dots on the rim under a lamp that beats sixty times a turn: they stand still when the speed is right
    drift = reduced ? 0 : (drift + (Math.abs(s) < 0.06 ? 0 : (lim(s, -1, 3) - 1) * W0 * dt)) % TAU
    strobe.setAttribute('transform', `rotate(${((drift * 180) / Math.PI).toFixed(2)})`)
    // in words, for who cannot see it lean
    const rpm = Math.round(Math.abs(s) * 16.667)
    if (now > tellAt && !disc.hidden) {
      tellAt = now + 700
      const k = s < -0.1 ? 'back' : Math.abs(s) < 0.1 ? 'still' : Math.abs(s - 1) < OK ? 'right' : s < 1 ? 'slow' : 'fast'
      const t = `${rpm} ${T.rpm[L]}, ${T[k][L]}`
      if (t !== told) {
        told = t
        disc.setAttribute('aria-valuenow', String(rpm))
        disc.setAttribute('aria-valuetext', t)
      }
    }
    root.classList.toggle('is-true', landed && !done && !!pic() && Math.abs(s - 1) < OK)
  }

  // ------------------------------------------------ coming in
  const bake = () => {
    const px = Math.round(D * Math.min(2, devicePixelRatio || 1))
    $('.vy-metal').replaceChildren(discMetal(px))
    face.replaceChildren(discFace(px))
  }
  measure()
  bake()
  let entering = false
  if (again && kept.st !== 'shut') {
    for (let i = 0; i < Math.min(n, SIDES[side].length); i++) print(SIDES[side][i], false)
    field.value = kept.text || getNote('1342.card', '')
    word()
    const to = kept.st
    if (to === 'play' || to === 'last' || to === 'lift') {
      go(to === 'last' ? 'again' : to === 'lift' ? 'lift' : 'bench')
      if (n >= (side ? 3 : 4) && to === 'play') go('lift')
      down = true
      armTo = band()
      armB.setAttribute('aria-label', T.up[L])
      if (to !== 'lift') go(to)
    } else {
      go(to)
      if (to === 'away') root.classList.add('is-open')
    }
  } else if (getNote('1342.done', 0) || (again && kept.st === 'shut')) {
    entering = true
    field.value = getNote('1342.card', '')
    word()
    root.classList.add('is-in')
    slot.append(sleeve)
    go('shut')
    entering = false
  } else fresh()
  const ro = new ResizeObserver(() => {
    const d = D
    measure()
    if (d !== D) bake()
  })
  ro.observe(stage)
  raf = requestAnimationFrame(step)

  ctx.onEnd(() => {
    kept = { at: performance.now(), st, side, n: done && st === 'play' ? n + 1 : n, page: Math.min(page, 99), text: field.value, s }
    run++
    quiet()
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    hum?.stop()
    bow?.()
    hall?.()
    removeEventListener('keydown', byKey, true)
    removeEventListener('pointerdown', byHand, true)
  })
}

const T_BLUE = x('25 September 1982. A blue light, 35,000 km above us, and a probe.', '25 de setembro de 1982. Uma luz azul, 35 mil km acima de nós, e uma sonda.')
const t = (k: Text, L: 'en' | 'pt-BR') => esc(k[L])
const dots = Array.from({ length: 60 }, (_, i) => `<circle r="4.200" transform="rotate(${i * 6}) translate(0 -316)"/>`).join('')
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1342',
    body: (L) => `<section class="vy" aria-labelledby="vy-h">
      <div class="vy-in">
        <div class="vy-hall"><svg class="vy-probe" viewBox="0 0 560 430" aria-hidden="true">${probe}</svg><div class="vy-mesh"></div></div>
        <div class="vy-head"><h1 id="vy-h"><small>SCP-1342</small>${t(T.h, L)}</h1><p>${t(T.sub, L)}</p></div>
        <div class="vy-wire"></div>
        <div class="vy-bench">
          <div class="vy-left">
            <div class="vy-glass"><canvas class="vy-view" aria-hidden="true"></canvas>
              <div class="vy-plate">${PLATE.map((s, i) => `<div>${s}<p>${t(T.slip[i], L)}</p></div>`).join('')}</div>
              <button type="button" class="vy-msg" hidden></button>
            </div>
            <p class="vy-cap" aria-hidden="true"></p>
          </div>
          <div class="vy-deck"><svg class="vy-strobe" viewBox="-330 -330 660 660" aria-hidden="true"><defs><radialGradient id="vy-lamp" gradientUnits="userSpaceOnUse" cx="-223" cy="223" r="150"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#999"/><stop offset="1" stop-color="#1c1c1c"/></radialGradient><mask id="vy-lit"><circle r="330" fill="url(#vy-lamp)"/></mask></defs><circle r="327" fill="#0c2231"/><circle r="327" fill="none" stroke="#c98d28" stroke-width="3"/><g mask="url(#vy-lit)"><g class="vy-dots" fill="#ffe7a6">${dots}</g></g></svg>
            <div class="vy-rec"><div class="vy-metal"></div><div class="vy-face"></div></div>
            <button type="button" class="vy-disc" role="slider" aria-label="${t(T.disc, L)}" aria-valuemin="0" aria-valuemax="32" aria-valuenow="0"></button>
            <svg class="vy-armsvg" viewBox="0 0 600 600" aria-hidden="true"><g class="vy-armg"><path class="vy-armsh" d="M0 12L250 16L330 20" /><circle r="30" fill="#0c2231"/><circle r="24" fill="#c98d28"/><circle r="11" fill="#fbe7ae"/><path d="M-52 0H-10" stroke="#8b989b" stroke-width="22" stroke-linecap="round"/><path d="M0 0L246 0L300 0" stroke="#e6ebe4" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0 -3H296" stroke="#fff" stroke-width="2.500"/><path d="M282 -15H334L342 -7V8L334 15H282z" fill="#12304a"/><path d="M288 -10H328" stroke="#5d7f93" stroke-width="3"/><circle cx="330" cy="0" r="5" fill="#ffd257"/></g></svg>
            <button type="button" class="vy-arm" aria-label="${t(T.down, L)}"></button>
          </div>
        </div>
        <form class="vy-card" hidden><div class="vy-env"><p>${t(T.sleeve, L)}</p></div><div class="vy-blank"><h2>${t(T.cardH, L)}</h2><p>${t(T.cardP, L)}</p><label><span class="sr-only">${t(T.cardL, L)}</span><textarea rows="2" maxlength="110" placeholder="${t(T.cardL, L)}" autocomplete="off" enterkeyhint="done"></textarea></label><small>${t(T.cardStay, L)}</small><button type="submit"></button></div></form>
      </div>
      <div class="vy-out">
        <div class="vy-cage"><div class="vy-open"><div class="vy-pw"><svg class="vy-probe" viewBox="0 0 560 430" aria-hidden="true">${probe}</svg></div><div class="vy-door"><i></i></div>
          <div class="vy-pw is-tags">${TAGS.map(([k, v]) => `<button type="button" class="vy-tag" data-k="${k}" aria-label="${t(v, L)}"></button>`).join('')}</div></div><p class="vy-tell"></p></div>
        <div class="vy-lock">
          <div class="vy-box">${T.drawers.slice(0, 3).map((d) => `<div class="vy-dw"><span>${t(d, L)}</span></div>`).join('')}
            <div class="vy-dw is-wide"><div class="vy-slot"></div><div class="vy-front"><p class="vy-lab"></p></div></div>
            ${T.drawers.slice(3).map((d) => `<div class="vy-dw"><span>${t(d, L)}</span></div>`).join('')}</div>
          <div class="vy-after"><p class="vy-mine"></p><p class="vy-op"><b></b><span></span><i></i></p><button type="button" class="vy-other"></button></div>
        </div>
        <div class="vy-hand"><button type="button" class="vy-sleeve" aria-label="${t(T.put, L)}"><i></i><span>${t(T.sleeve, L)}</span><b>${t(T.putShort, L)}</b></button></div>
      </div>
      <p class="vy-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: {
      about: [
        x('A copy of the Voyager 1 probe that appeared some 35,000 km above the Earth on 25 September 1982 and fell into the Pacific two days later. It was put together from incomplete plans, and several of its parts never worked. It carried a gold-plated record like the one we sent, with our own playing instructions, except that the star map leads to Gliese 445.', 'Uma cópia da sonda Voyager 1 que surgiu a uns 35 mil km da Terra em 25 de setembro de 1982 e caiu no Pacífico dois dias depois. Foi montada com planos incompletos, e várias peças nunca funcionaram. Trazia um disco banhado a ouro como o que mandamos, com as nossas instruções de uso, só que o mapa de estrelas leva a Gliese 445.'),
        x('The record holds about two hours of music and humming, part of a Beethoven quartet, and pictures of a people with three legs, three arms and three beaked snouts. Most show their daily life. The ones of their planet show it failing, with everything in orbit in ruins.', 'O disco guarda umas duas horas de música e zumbido, um trecho de um quarteto de Beethoven e imagens de um povo com três pernas, três braços e três focinhos com bico. A maioria mostra a vida deles. As do planeta mostram um mundo em colapso, com tudo o que havia em órbita em ruínas.'),
        x('A message in 55 languages says it was written in the year 42,412 by the 300,000 who are left. They learned from us and worked with us, until humans attacked them, and they never knew why. They thought of destroying the Earth before we existed. Then the real Voyager reached them, and they used their only chance to answer it.', 'Uma mensagem em 55 línguas diz ter sido escrita no ano 42.412 pelos 300 mil que restam. Eles aprenderam conosco e trabalharam conosco, até que humanos os atacaram, sem que eles soubessem o motivo. Pensaram em destruir a Terra antes de existirmos. Aí a Voyager verdadeira chegou lá, e eles usaram a única chance para responder.'),
      ],
      contain: [
        x('The probe is at Site-15, inside a Faraday cage of 15 by 15 by 20 metres, so that none of its signals get out.', 'A sonda fica no Site-15, dentro de uma gaiola de Faraday de 15 por 15 por 20 metros, para nenhum sinal dela sair.'),
        x('The record is kept in an ordinary locker for electronic parts, and a decoded copy in another. Radio telescopes keep watch on Gliese 445.', 'O disco fica num armário comum de peças eletrônicas, e uma cópia decodificada em outro. Radiotelescópios vigiam a estrela Gliese 445.'),
      ],
    },
    ours: x('Turning the record by hand, the choice and drawing of the pictures, which part is an empty shell, the card, the operator and the short violin tune are SCPVerse creations. The message is retold in our words. That the hum becomes the pictures is our reading, taken from how the real Golden Record stores images as sound.', 'Girar o disco com a mão, a escolha e o desenho das figuras, qual peça é só a casca, o cartão, a operadora e a pequena melodia de violino são criação do SCPVerse. A mensagem foi recontada com as nossas palavras. Que o zumbido vire figura é leitura nossa, tirada do Disco de Ouro real, que guarda imagens em forma de som.'),
  })
}
