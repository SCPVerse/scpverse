// SCP-003, Biological Motherboard. The power is out and the board on the table is getting cold. The order is to rest bare skin
// on it and not let go: it models itself on the first creature it reads, and there is a fly in the room. A hand that only stays
// gets there in a little over a minute, with the fly coming down, threatening and walking on it; sliding is quicker and draws
// another shape. The fly only lands on the board if the hand is lifted. It has to stay when the heat comes back and says it
// need not, and only lets go once the shape is whole. Everything that grew turns to dust, and the outline of the hand stays in it.
import './scp003.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { clasp, ease, lim, mold, on as along, put, sleeve, sprite, type Pt } from './scp003-hand'
import { arms, coil, drawArms, drawFeelers, drawRunes, drawThings, dust, feelers, fly, lay, room, runes, things, thread, type Arm, type Feeler, type Lay, type Rune } from './scp003-art'
import { DOOR, HERE, HINT, LINE, OURS, T, x, type LineId } from './scp003-lines'
import { doorEnd } from './scp003-end'

type Beat = 'touch' | 'dive' | 'rest' | 'perch' | 'power' | 'offer' | 'clasp' | 'free'
interface State { st: 'glove' | 'rubber' | 'play' | 'end'; beat: Beat; dives: number; carried: boolean; p: number[]; on: boolean; hx: number; hy: number; marks: number; grow: number; lit: number; line: LineId; path: Pt[]; seenOff: boolean; lies: boolean; /** where the shape is on the board: it comes to the hand at the end */ mx: number; my: number }
export interface Kept { times: number; fly: number; path: Pt[] }
const fresh = (): State => ({ st: 'glove', beat: 'touch', dives: 0, carried: false, p: [0, 0, 0, 0, 0], on: false, hx: 0.24, hy: 0.1, marks: 0, grow: 0.07, lit: 0, line: 'start', path: [], seenOff: false, lies: false, mx: -0.25, my: 0.12 })
/** The order in which it copies the fingers. The little one is still missing when the heat comes back. */
const ORDER = [1, 2, 3, 0, 4]
/** Fingers copied per second under a hand that stays, and under one that slides. */
const STILL = 0.068, SLIDE = 0.45
/** How long the fly threatens, and how long it walks on the hand, before it gives up (seconds). */
const THREAT = 10, WALK = 13
/** How much of the fly the shape can take, and what is said each time. */
const TOOK: LineId[] = ['landed', 'landed2', 'landed3', 'landed4', 'landed5']
/** A sentence stays this long (seconds), unless it answers something the visitor has just done. */
const READ = 4
const NOW = new Set<LineId>(['start', 'rubber', 'bare', 'touch', 'off', 'back', 'cover', 'carried', 'snap', 'spook', 'clasp', 'ash'])
const TONE: [string, string] = ['#8d817a', '#b9aea6']
/** What was going on when the language or the calm changed: the page is built again and goes on from there. */
let left: { at: number; s: State } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.mb'), pad = $('.mb-pad'), cv = $<HTMLCanvasElement>('.mb-cv'), lineP = $('.mb-line'), btn = $<HTMLButtonElement>('.mb-hand'), endD = $('.mb-end')
  const g = cv.getContext('2d')!
  const been = !!left && performance.now() - left.at < 800
  const S: State = been ? left!.s : fresh()
  left = null
  if (S.st === 'rubber') S.st = 'play'
  if (S.beat === 'clasp') S.beat = 'offer'

  // ------------------------------------------------ the picture
  let l: Lay = lay(390, 664)
  let dpr = 1
  let dark: HTMLCanvasElement, warm: HTMLCanvasElement | null = null, ashes: HTMLCanvasElement | null = null
  let skin: HTMLCanvasElement, glove: HTMLCanvasElement, dead: HTMLCanvasElement, dent: HTMLCanvasElement, shade: HTMLCanvasElement
  let ring: Rune[] = [], star: Arm[] = [], reach: Feeler[] = []
  let near: ReturnType<typeof things> = []
  const pos = (): Pt => [l.x + S.hx * l.bw, l.y + S.hy * l.bh]
  const setPos = (px: number, py: number) => { S.hx = lim((px - l.x) / l.bw, -0.5 + (32 * l.k) / l.bw, 0.5 - (32 * l.k) / l.bw); S.hy = lim((py - l.y) / l.bh, -0.5 + (78 * l.k) / l.bh, 0.5 - (22 * l.k) / l.bh) }
  const rest = (): Pt => (l.tall ? [l.x + l.bw * 0.2, l.y + l.bh / 2 + 52 * l.k] : [l.x + l.bw * 0.25, l.y + l.bh / 2 + 78 * l.k])
  const home = (): Pt => [l.x + S.mx * l.bw, l.y + S.my * l.bh]
  const spin = (i: number, t: number, [cx, cy]: Pt): Pt => { const [a, b] = along(i, t), c = Math.cos(l.turn), s = Math.sin(l.turn); return [cx + (a * c - b * s) * l.k, cy + (a * s + b * c) * l.k] }

  const V = {
    x: 0, y: 0, down: S.on ? 1 : 0, v: 0, strain: 0, pull: 0, back: 0,
    fx: 0, fy: 0, up: 1, fa: 0.3, flyAl: 1, rise: S.beat === 'offer' || S.beat === 'free' ? 1 : 0, clasp: S.beat === 'free' ? 1 : 0, freeze: 0, stone: 0, wave: -1, dead: 0, sunk: 0, end: 0,
    /** the ring a hand sends out when it sets down, and the room warming up once the shape is whole */ press: -1, heat: 0,
  }
  let snapped = [0, 0, 0, 0, 0]
  let deadAt: Pt | null = null
  let spot: Pt | null = null
  let tick = 0
  let held = 0
  /** 1 while the hand slides, 0 a little after it stops. */
  let slid = 0
  let bright = -1
  let offT = -1
  let offAt: Pt = [0, 0]
  let wait = 0
  let clock = 0
  let t = 0
  let who: 'hand' | 'fly' | 'none' | 'doubt' | 'both' = 'none'

  // the pointer
  let down: { id: number; at: number; x0: number; y0: number; moved: number; kind: 'peel' | 'rub' | 'hold' | 'none'; was: boolean; ox: number; oy: number; at2: Pt; lead: number } | null = null
  let want: Pt | null = null
  let glide = false
  let mouse: Pt | null = null
  const keys = new Set<string>()

  // ------------------------------------------------ sound
  let wing: { gain: GainNode; osc: OscillatorNode } | null = null
  let offBuzz = () => {}
  let hum: Layer | null = null
  void ctx.entered.then(() => {
    if (!main.isConnected) return
    offBuzz = bed((c, out) => {
      const osc = c.createOscillator(), lfo = c.createOscillator(), dep = c.createGain(), f = c.createBiquadFilter(), gain = c.createGain()
      osc.type = 'sawtooth'; osc.frequency.value = 188; lfo.frequency.value = 7; dep.gain.value = 9; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.9; gain.gain.value = 0
      lfo.connect(dep).connect(osc.frequency); osc.connect(f).connect(gain).connect(out); osc.start(); lfo.start()
      wing = { gain, osc }
      return { nodes: [osc, lfo] }
    })
    if (S.lit) hum = loop('lampada', 0.16)
  })
  const buzz = () => {
    if (!wing) return
    const pan = S.st === 'end' ? 0 : V.up < 0.06 ? 0 : (who === 'fly' || who === 'both' ? 0.11 : 0.045) * V.flyAl
    wing.gain.gain.value += (pan - wing.gain.gain.value) * 0.08
    wing.osc.frequency.value = 188 + V.up * 26
  }
  const crackle = (n = 1) => { for (let i = 0; i < n; i++) hush({ f: 2400 + Math.random() * 1800, q: 6, dur: 0.05, vol: 0.05, at: i * 0.07 + Math.random() * 0.03 }) }
  const metal = (f: number, vol = 0.03) => { note({ f, dur: 1.1, vol, type: 'sine' }); note({ f: f * 2.76, dur: 0.6, vol: vol * 0.45 }); note({ f: f * 5.4, dur: 0.3, vol: vol * 0.22 }) }

  // ------------------------------------------------ words
  let age = READ
  let next: (() => void) | null = null
  const show = (words: string) => {
    age = 0; next = null
    lineP.textContent = words
    lineP.classList.remove('is-new'); void lineP.offsetWidth; lineP.classList.add('is-new')
  }
  const say = (id: LineId) => {
    const run = () => { S.line = id; show(LINE[id][L]) }
    if (age >= READ || (NOW.has(id) && !(id === 'touch' && S.line === 'rubber'))) run()
    else next = run
  }
  let hints = stuckNow()
  function stuckNow() {
    return stuck(() => {
      const h = S.st === 'play' && !S.on ? (S.beat === 'touch' && !S.seenOff ? HINT.bare : HINT.off) : S.beat === 'free' ? HINT.free : HINT[S.line] ?? (S.beat === 'offer' ? HINT.offer : S.beat === 'dive' ? HINT.dive : S.beat === 'perch' ? HINT.perch : null)
      if (h) age >= READ ? show(h[L]) : (next ??= () => show(h[L]))
    }, { after: 13, times: 6, when: () => S.st !== 'end' })
  }
  const face = () => {
    root.dataset.st = S.st
    stage.classList.toggle('is-lit', S.lit > 0)
    btn.textContent = (S.st === 'glove' ? T.glove : S.on ? T.up : T.down)[L]
    btn.hidden = S.st === 'end'
    btn.classList.toggle('is-lure', S.lit > 0)
  }

  // ------------------------------------------------ the hand
  const place = (at?: Pt) => {
    if (S.st !== 'play' || S.on) return
    S.on = true
    if (at) setPos(...at)
    note({ f: 92, to: 70, dur: 0.24, vol: 0.12 }); hush({ f: 420, to: 180, dur: 0.18, vol: 0.09, type: 'lowpass' })
    crackle(4)
    V.v = V.strain = 0; V.press = 0
    want = null; glide = false
    if (offT >= 0 || S.seenOff) { say('back'); restart() }
    else if (S.beat === 'touch') say('touch')
    else if (S.beat === 'dive') restart()
    offT = -1; wait = 0
    hints.ok(); face()
  }
  const lift = () => {
    if (!S.on) return
    S.on = false
    want = null; glide = false
    hush({ f: 300, to: 900, dur: 0.16, vol: 0.06 })
    if (S.beat === 'free') return void finish()
    if (S.beat === 'clasp') S.beat = 'offer'
    S.seenOff = true
    offAt = pos(); offT = 0; bright = -1; spot = null
    crackle(3); cap(T.buzz)
    say('off'); face()
  }
  /** After an interruption the fly picks its place again. */
  const restart = () => { if (S.beat === 'dive') (spot = null), (tick = 0), (held = 0); if (S.beat === 'perch') (bright = -1), (tick = 0) }
  /** The glove flies off by itself, and the hand is already bare: whatever it touches from here on counts. */
  let shed: Pt = [0, 0]
  const bareIt = () => { shed = [V.x, V.y]; auto = true; S.lies = true; S.st = 'play'; sfx('tecido', { vol: 0.5 }); say('bare'); hints.ok(); face() }
  const peel = () => { if (S.st !== 'glove') return; V.pull = Math.max(V.pull, 0.01); bareIt() }
  let auto = false
  const rub = (at: Pt) => { S.st = 'rubber'; deadAt = null; V.dead = 0; clock = 0; want = at; face() }

  btn.addEventListener('click', () => {
    if (S.st === 'glove') peel()
    else if (S.st === 'play') (S.on ? lift() : place(S.beat === 'touch' && !S.seenOff ? [l.x + l.bw * 0.22, l.y + l.bh * 0.1] : pos()))
  })
  btn.addEventListener('keydown', (e) => e.repeat && e.key !== 'Tab' && !/^Arrow/.test(e.key) && e.preventDefault())
  const grab = (d: NonNullable<typeof down>) => { d.kind = 'hold'; d.ox = 0; d.oy = -d.lead; setPos(d.at2[0], d.at2[1] - d.lead); place(); want = null }
  const spotOf = (e: PointerEvent): Pt => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const over = ([a, b]: Pt, more = 6) => Math.abs(a - l.x) < l.bw / 2 + l.m + more && Math.abs(b - l.y) < l.bh / 2 + l.m + more
  const lead = (e: PointerEvent) => (e.pointerType === 'mouse' ? 0 : 58 * l.k)
  pad.addEventListener('contextmenu', (e) => e.preventDefault())
  pad.addEventListener('pointerdown', (e) => {
    if (down || e.button > 0) return
    const p = spotOf(e)
    try { pad.setPointerCapture(e.pointerId) } catch { /* the pointer is already gone */ }
    down = { id: e.pointerId, at: performance.now(), x0: p[0], y0: p[1], moved: 0, kind: 'none', was: S.on, ox: 0, oy: 0, at2: p, lead: lead(e) }
    if (S.st === 'glove') {
      const [a, b] = rest()
      if (Math.hypot(p[0] - a, p[1] - (b - 40 * l.k)) < 92 * l.k) down.kind = 'peel'
      else if (over(p)) (down.kind = 'rub'), rub([p[0], p[1] - lead(e) * 0.5])
    } else if (S.st === 'play') {
      if (!S.on) { if (over(p)) grab(down) } else {
        const [a, b] = pos()
        down.kind = 'hold'
        // take hold of the hand where it is, or send it gently somewhere else
        if (Math.hypot(p[0] - a, p[1] - b) < 105 * l.k) (down.ox = a - p[0]), (down.oy = b - p[1]), (glide = false)
        else if (over(p)) (down.kind = 'none'), (want = [p[0], p[1]]), (glide = true)
        else (down.kind = 'none'), lift()
      }
    } else if (S.st === 'rubber' && over(p)) down.kind = 'rub'
    if (e.pointerType === 'mouse') stage.classList.add('is-held')
  })
  pad.addEventListener('pointermove', (e) => {
    const p = spotOf(e)
    if (e.pointerType === 'mouse') mouse = p
    if (!down || e.pointerId !== down.id) return
    down.at2 = p
    down.moved = Math.max(down.moved, Math.hypot(p[0] - down.x0, p[1] - down.y0))
    if (down.kind === 'peel' && S.st === 'glove') { V.pull = lim(Math.hypot(p[0] - down.x0, p[1] - down.y0) / (105 * l.k)); if (V.pull >= 1) bareIt() }
    if (down.kind === 'hold' && S.on) (want = [p[0] + down.ox, p[1] + down.oy]), (glide = false)
  })
  const release = (e: PointerEvent, kept: boolean) => {
    if (!down || e.pointerId !== down.id) return
    const d = down
    down = null
    stage.classList.remove('is-held')
    if (d.kind === 'peel' && S.st === 'glove') d.moved < 8 ? peel() : (V.back = 1)
    if (d.kind !== 'hold' || !S.on) return
    // a short tap leaves the hand resting; so does a call, or another window. Letting go after holding lifts it.
    if (kept || d.was || (performance.now() - d.at < 300 && d.moved < 12)) return
    lift()
  }
  pad.addEventListener('pointerup', (e) => release(e, false))
  pad.addEventListener('pointercancel', (e) => release(e, true))
  pad.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && !down && (mouse = null))
  const calmDown = () => { down = null; keys.clear(); stage.classList.remove('is-held') }
  const onKey = (e: KeyboardEvent) => {
    if (!/^Arrow/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey || !S.on) return
    const at = e.target as HTMLElement
    if (at !== document.body && !stage.contains(at)) return
    e.preventDefault()
    e.type === 'keydown' ? keys.add(e.key) : keys.delete(e.key)
    glide = false
    if (!down) want = null
  }
  const upKey = (e: KeyboardEvent) => void keys.delete(e.key)
  addEventListener('keydown', onKey); addEventListener('keyup', upKey); addEventListener('blur', calmDown); document.addEventListener('visibilitychange', calmDown)

  // ------------------------------------------------ what happens
  const SPOTS: Pt[] = [[-0.4, -0.38], [0.4, -0.38], [-0.4, 0.38], [0.4, 0.38], [0, -0.42]]
  const covers = ([a, b]: Pt, r = 1) => { const c = pos(); return Math.hypot(a - c[0], b - c[1]) < 48 * l.k * r || [0, 1, 2, 3, 4].some((i) => [0.45, 0.9].some((q) => { const [u, v] = spin(i, q, c); return Math.hypot(a - u, b - v) < 25 * l.k * r })) }
  const choose = (): Pt => {
    const c = pos()
    const all = SPOTS.map(([a, b]) => [l.x + a * l.bw, l.y + b * l.bh] as Pt).filter((q) => !covers(q, 1.7)).sort((p, q) => Math.hypot(p[0] - c[0], p[1] - c[1]) - Math.hypot(q[0] - c[0], q[1] - c[1]))
    return all[S.dives ? all.length - 1 : Math.floor(all.length / 2)] ?? [l.x, l.y]
  }
  const pickRune = () => {
    const c = pos()
    let best = 0, far = -1
    ring.forEach((r, i) => { const d = Math.hypot(r.x - c[0], r.y - c[1]); if (Math.abs(r.x - l.x) > l.bw * 0.45 && Math.abs(r.y - l.y) < l.bh * 0.36 && d > far) (far = d), (best = i) })
    return best
  }
  const landed = () => {
    S.marks = Math.min(TOOK.length, S.marks + 1)
    V.freeze = 5.5; V.wave = 0; V.up = 0
    note({ f: 58, dur: 2.6, vol: 0.2, attack: 0.5 }); note({ f: 87, dur: 2.2, vol: 0.1, attack: 0.6 }); cap(T.pulse)
    say(TOOK[S.marks - 1])
  }
  const dueFingers = () => (S.beat === 'touch' ? 1 : S.beat === 'dive' ? 2 + S.dives : S.beat === 'rest' ? (S.carried ? 4 : 1 + S.dives) : S.beat === 'perch' ? 4 : S.beat === 'power' || S.beat === 'offer' ? 5 : 0)
  const whole = (n: number) => ORDER.slice(0, n).every((i) => S.p[i] >= 1)
  const powerOn = () => {
    S.beat = 'power'; S.lit = Math.max(S.lit, 0.001); tick = 0; bright = -1
    sfx('alavanca', { vol: 0.5 }); hum ??= loop('lampada', 0.16); cap(T.click)
    say('power'); face()
  }
  const finish = () => {
    S.st = 'end'; V.end = 0
    const [a, b] = pos()
    S.path = S.path.map(([u, v]) => [(l.x + u * l.bw - a) / (100 * l.k), (l.y + v * l.bh - b) / (100 * l.k)] as Pt)
    const k = getNote<Kept | null>('003', null)
    setNote('003', { times: (k?.times ?? 0) + 1, fly: S.marks, path: S.path.slice(-40) } satisfies Kept)
    hush({ f: 160, to: 700, dur: 3.4, vol: 0.12, attack: 1.4 }); note({ f: 65, to: 49, dur: 3.2, vol: 0.12, attack: 0.8 })
    say('ash')
    hints.stop(); face()
  }
  const showEnd = () => {
    endD.hidden = false; lineP.textContent = ''
    endD.innerHTML = `<div class="mb-told"><p class="mb-h">${T.endH[S.marks ? 1 : 0][L]}</p><p>${T.endP[L]}</p></div><button type="button" class="mb-again">${T.again[L]}</button>`
    endD.querySelector('button')!.addEventListener('click', again)
    focusEnd(endD.querySelector<HTMLElement>('.mb-told')!)
    door.reveal({ fly: S.marks, path: S.path })
  }
  const again = () => {
    Object.assign(S, fresh())
    Object.assign(V, { down: 0, v: 0, strain: 0, pull: 0, back: 0, rise: 0, clasp: 0, freeze: 0, stone: 0, wave: -1, dead: 0, sunk: 0, end: 0, up: 1, flyAl: 1, press: -1, heat: 0 })
    snapped = [0, 0, 0, 0, 0]; deadAt = null; spot = null; bright = -1; offT = -1; slid = 0; auto = false; ashes = null; told = false; who = 'none'
    ;[V.x, V.y] = rest()
    hum?.stop(1); hum = null
    endD.hidden = true; endD.innerHTML = ''
    hints = stuckNow(); say('start'); face(); btn.focus({ preventScroll: true })
  }
  let told = false

  const to = (a: number, b: number, rate: number, dt: number) => a + (b - a) * (1 - Math.exp(-rate * dt))
  function step(dt: number) {
    t += dt; age += dt
    if (next && age >= READ) next()
    if (S.st === 'end') return stepEnd(dt)
    if (S.lit > 0 && S.lit < 1) S.lit = Math.min(1, S.lit + dt / 2.6)
    S.grow = lim(S.grow + dt * (V.freeze > 0 ? 0 : S.st === 'glove' ? (S.grow < 0.24 ? 0.008 : 0) : S.on ? 0.0045 : S.grow < 0.78 ? 0.022 : 0))
    if (V.freeze > 0) V.freeze -= dt
    V.stone = to(V.stone, V.freeze > 0.6 ? 1 : 0, 4, dt)
    if (V.wave >= 0) { V.wave += dt / 1.7; if (V.wave > 1) V.wave = -1 }

    // the glove
    if (auto) { V.pull += dt * 1.5; if (V.pull >= 1.6) (auto = false), (V.pull = 0) }
    if (V.press >= 0) { V.press += dt / 0.8; if (V.press > 1) V.press = -1 }
    V.heat = S.beat === 'free' ? Math.min(1, V.heat + dt / 9) : 0
    if (S.st === 'glove') {
      ;[V.x, V.y] = rest()
      if (V.back) { V.pull -= dt * 3; if (V.pull <= 0) (V.pull = 0), (V.back = 0) }
    }
    if (S.st === 'rubber') {
      clock += dt
      const r = rest()
      if (clock < 1.7 && want) {
        setPos(...want); const p = pos()
        V.x = to(V.x, p[0], 11, dt); V.y = to(V.y, p[1], 11, dt); V.down = to(V.down, clock > 0.3 ? 1 : 0, 9, dt)
        if (clock > 0.5) V.dead = lim(V.dead + dt * 1.1)
        if (clock > 0.5 && clock - dt <= 0.5) crackle(7)
      } else {
        if (!deadAt) (deadAt = [V.x, V.y]), sfx('tecido', { vol: 0.4 }), say('rubber')
        V.x = to(V.x, r[0], 5, dt); V.y = to(V.y, r[1], 5, dt); V.down = to(V.down, 0, 8, dt)
        // a finger that is still down, or comes down now, is a bare hand on the board
        if (clock > (down?.kind === 'rub' ? 2.2 : 2.7)) { S.st = 'play'; want = null; S.hx = 0.22; S.hy = 0.1; face(); if (down?.kind === 'rub' && over(down.at2)) grab(down) }
      }
    }
    if (deadAt) { V.sunk += dt / 3.4; if (V.sunk >= 1) (deadAt = null), (V.sunk = 0) }

    if (S.st === 'play') stepHand(dt)
    if (S.st === 'play') stepBeat(dt)
    stepFly(dt)
    stepReach(dt)
    // the shape lifts itself off the board and opens
    V.rise = to(V.rise, S.beat === 'offer' || S.beat === 'clasp' || S.beat === 'free' ? 1 : 0, 2.4, dt)
    V.clasp = to(V.clasp, S.beat === 'clasp' ? 1.02 : S.beat === 'free' ? 0.42 : 0, 2.6, dt)
  }
  function stepHand(dt: number) {
    if (!S.on) {
      const r = mouse && over(mouse, 60) ? ([mouse[0], mouse[1]] as Pt) : rest()
      V.x = to(V.x, r[0], 9, dt); V.y = to(V.y, r[1], 9, dt); V.down = to(V.down, 0, 9, dt); V.v = V.strain = 0
      return
    }
    const [a, b] = pos()
    const sp = 178 * l.k * dt
    if (S.beat === 'clasp' || S.beat === 'free') { const h = home(); setPos(to(a, h[0], 6, dt), to(b, h[1], 6, dt)) } else if (keys.size) {
      const u = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), v = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)
      const n = Math.hypot(u, v) || 1
      setPos(a + (u / n) * sp, b + (v / n) * sp)
    } else if (want && glide) { const d = Math.hypot(want[0] - a, want[1] - b); if (d <= sp) { setPos(...want); want = null } else { setPos(a + ((want[0] - a) / d) * sp, b + ((want[1] - b) / d) * sp); const n = pos(); if (Math.hypot(n[0] - a, n[1] - b) < sp * 0.05) want = null } } else if (want) setPos(...want)
    const [c, d] = pos()
    const went = Math.hypot(c - a, d - b)
    V.v = to(V.v, went / Math.max(dt, 0.004), 11, dt)
    const far = V.down > 0.9 ? 40 : 14
    V.x = to(V.x, c, far, dt); V.y = to(V.y, d, far, dt); V.down = to(V.down, 1, 10, dt)
    const last = S.path[S.path.length - 1]
    if (!last || Math.hypot((last[0] - S.hx) * l.bw, (last[1] - S.hy) * l.bh) > 34 * l.k) { S.path.push([S.hx, S.hy]); if (S.path.length > 60) S.path.shift() }
    slid = V.v > 26 * l.k ? Math.min(1, slid + dt * 3) : Math.max(0, slid - dt / 1.6)
    const top = 330 * l.k
    if (S.beat === 'clasp' || S.beat === 'free') return void (V.strain = 0)
    V.strain = lim(V.strain + dt * (V.v > top ? Math.min(4.2, (V.v / top - 1) * 3.4 + 0.5) : -1.7), 0, 1.01)
    if (V.strain < 1) return
    V.strain = 0.35
    if (S.beat === 'perch' && tick > 1.7) { tick = 0.3; V.up = 0.7; bright = -1; say('spook'); return }
    const i = [...ORDER].reverse().find((q) => S.p[q] > 0.2 && !snapped[q])
    if (i === undefined) return
    snapped[i] = 1.3; S.p[i] = Math.min(S.p[i], 0.4)
    note({ f: 900, to: 300, dur: 0.09, vol: 0.09, type: 'triangle' })
    say('snap')
  }
  function stepBeat(dt: number) {
    snapped = snapped.map((q) => Math.max(0, q - dt))
    if (!S.on) {
      who = 'fly'
      if (S.beat === 'touch' && !S.seenOff) return void (who = 'none')
      if (V.freeze > 0) return void (offT = -1)
      // without the hand it forgets the last finger it copied, down to a stump, and takes what the fly gives
      const lost = [...ORDER].reverse().find((q) => S.p[q] > 0.3)
      if (lost !== undefined && S.p[lost] > 0.35 && offT > 1.5) S.p[lost] = Math.max(0.35, S.p[lost] - dt * 0.09)
      if (offT < 0) { wait += dt; if (wait > 2.5) (offT = 0), (wait = 0); return }
      offT += dt
      if (offT > (calm ? 12 : S.marks ? 5.5 : 7) && S.marks < TOOK.length) (offT = -1), (wait = 0), landed()
      return
    }
    who = V.freeze > 0 ? 'none' : 'hand'
    if (V.freeze > 0) { if (S.beat === 'dive') spot = null; return }
    // the copy goes on while the hand is there and does not pull
    const n = dueFingers()
    if (n && V.strain < 0.25) {
      const i = ORDER.slice(0, n).find((q) => S.p[q] < 1 && !snapped[q])
      if (i !== undefined) { const was = S.p[i]; S.p[i] = Math.min(1, was + dt * (S.beat === 'power' || S.beat === 'offer' ? 0.19 : STILL + (SLIDE - STILL) * slid)); if (S.p[i] >= 1) metal(196 * [1, 1.25, 1.5, 1.875, 2.25][ORDER.indexOf(i)]); else if (Math.floor(was * 6) !== Math.floor(S.p[i] * 6)) crackle(1) }
    }
    tick += dt
    if (S.beat === 'touch' && whole(1)) (S.beat = 'dive'), (tick = 0), (spot = null)
    else if (S.beat === 'dive') {
      if (!spot) { spot = choose(); tick = 0; held = 0; say(S.dives ? 'dive2' : 'dive'); cap(T.buzz); crackle(3) }
      who = 'both'
      held = covers(spot) ? held + dt : 0
      if (held > 0.3) { S.dives++; S.beat = 'rest'; tick = 0; spot = null; say('cover'); hints.ok(); crackle(5); metal(147, 0.02) }
      else if (tick > THREAT) { say(S.dives ? 'stay2' : 'stay'); S.dives++; S.beat = 'rest'; tick = 0; spot = null; crackle(4) }
    } else if (S.beat === 'rest') {
      if (S.dives < 2 && whole(1 + S.dives) && tick > 4) (S.beat = 'dive'), (tick = 0), (spot = null)
      else if (S.dives >= 2 && !S.carried && whole(3) && tick > 4) (S.beat = 'perch'), (tick = 0), (bright = -1)
      else if (S.carried && whole(4) && tick > 3) powerOn()
    } else if (S.beat === 'perch') {
      who = tick > 1.4 ? 'doubt' : 'hand'
      if (tick > 1.6 && bright < 0) { bright = pickRune(); say('perch'); note({ f: 660, dur: 1.4, vol: 0.02, attack: 0.3 }) }
      if (bright >= 0) {
        const c = pos(), r = ring[bright]
        if (Math.hypot(r.x - c[0], r.y - c[1]) < 92 * l.k || covers([r.x, r.y], 1.3)) { S.carried = true; S.beat = 'rest'; tick = 0; say('carried'); hints.ok(); crackle(5) }
        else if (tick > WALK) { S.carried = true; S.beat = 'rest'; tick = 0; say('left'); crackle(4) }
      }
    } else if (S.beat === 'power') {
      if (tick > 4 && tick - dt <= 4) say('little')
      if (whole(5) && tick > 6) { S.beat = 'offer'; tick = 0; say('offer'); metal(294, 0.03); face() }
    } else if (S.beat === 'offer') {
      const c = pos(), h = home(), gap = Math.hypot(c[0] - h[0], c[1] - h[1])
      // whoever stays where they are is met: the shape comes over to the hand
      if (whole(5) && tick > 2.6 && gap > 0) { const q = Math.min(1, (74 * l.k * lim((tick - 2.6) / 1.2) * dt) / gap); S.mx += ((c[0] - h[0]) / l.bw) * q; S.my += ((c[1] - h[1]) / l.bh) * q }
      if (whole(5) && gap < 24 * l.k) { S.beat = 'clasp'; tick = 0; down = down && { ...down, kind: 'hold' }; say('clasp'); crackle(6); metal(147, 0.05); metal(220, 0.04) }
    } else if (S.beat === 'clasp' && tick > 3) { S.beat = 'free'; tick = 0; say('free'); face() }
  }
  function stepFly(dt: number) {
    let a: Pt, up = 1, rate = 3
    const r0 = ring[Math.floor(ring.length * 0.22)] ?? { x: l.x, y: l.y }
    const o = (r: number, s = 1): Pt => (calm ? [0, 0] : [Math.sin(t * 2.3 * s) * r + Math.sin(t * 5.1 * s) * r * 0.3, Math.cos(t * 1.7 * s) * r * 0.8])
    if (V.freeze > 0 && V.up < 0.05 && V.freeze > 3.2) return
    if (!S.on && offT >= 0) { const q = lim(offT / (calm ? 12 : S.marks ? 5.5 : 7)), [u, v] = o(70 * l.k * (1 - q)); a = [offAt[0] + u, offAt[1] + v]; up = 1 - q; rate = 4 } else if (S.on && S.beat === 'dive' && spot) { const q = calm ? 0.62 : 0.86 * lim(tick / (THREAT - 2.5)) + 0.06 * Math.sin(Math.max(0, tick - THREAT + 2.5) * 4), [u, v] = o(46 * l.k * (1 - q) + 5); a = [spot[0] + u, spot[1] + v]; up = 1 - q; rate = 4 } else if (S.on && S.beat === 'perch' && tick >= 0) {
      const walk = calm ? 0 : lim((tick - 3.5) / (WALK - 4.5))
      const [u, v] = walk > 0 ? spin(2, walk, [V.x, V.y]) : spin(2, -0.14, [V.x, V.y])
      a = [u, v]; up = tick > 1.1 ? 0 : 1 - tick / 1.1; rate = tick > 1.3 ? 60 : 6
      if (bright >= 0 && walk <= 0) { const r = ring[bright], w = Math.atan2(V.fy - r.y, V.fx - r.x); V.fa += Math.atan2(Math.sin(w - V.fa), Math.cos(w - V.fa)) * Math.min(1, dt * 5) }
    } else if (S.lit > 0) { const [u, v] = o(20 * l.k + 6); a = [l.x + l.bw * 0.4 + u, l.y - l.bh / 2 - l.m + (l.tall ? 14 : -14) + v]; rate = 2 } else { const r = S.carried && lastRune ? lastRune : r0, [u, v] = o(17 * l.k + 6); a = [r.x + u, r.y + v]; up = S.carried ? 0.3 : 0.8; rate = 2.2 }
    const [ox, oy] = [V.fx, V.fy]
    V.fx = to(V.fx, a[0], rate, dt); V.fy = to(V.fy, a[1], rate, dt); V.up = to(V.up, up, 7, dt)
    if (up === 0 && V.up < 0.05) V.up = 0
    const m = Math.hypot(V.fx - ox, V.fy - oy)
    if (m > 0.4 && !(S.beat === 'perch' && tick > 1.3)) { const w = Math.atan2(oy - V.fy, ox - V.fx); V.fa += Math.atan2(Math.sin(w - V.fa), Math.cos(w - V.fa)) * Math.min(1, dt * 9) }
    if (bright >= 0) lastRune = ring[bright]
    if (S.carried && bright >= 0 && tick > 1.4) bright = -1
  }
  let lastRune: Rune | null = null
  function stepReach(dt: number) {
    const max = Math.min(l.bw, l.bh) * 0.62
    reach.forEach((f, i) => {
      let a: Pt = [f.x + (l.x - f.x) * 0.2, f.y + (l.y - f.y) * 0.2], n = 13 * l.k
      const lag = 1.6 + ((i * 7) % 5) * 0.5
      if (who === 'hand' || who === 'doubt' || (who === 'both' && i % 2)) { a = spin(i % 5, 0.3 + ((i * 3) % 5) * 0.14, [V.x, V.y]); n = Math.min(max, Math.hypot(a[0] - f.x, a[1] - f.y) - 5 * l.k); if (who === 'doubt') n *= 0.42 } else if (who === 'fly' || who === 'both') { a = S.on && spot ? spot : offT >= 0 ? offAt : [V.fx, V.fy]; n = Math.min(max * 1.25, Math.hypot(a[0] - f.x, a[1] - f.y) - 9 * l.k) * (0.72 + ((i * 5) % 4) * 0.09) }
      if (V.freeze > 0.4) return
      f.tx = to(f.tx, a[0], lag * 1.5, dt); f.ty = to(f.ty, a[1], lag * 1.5, dt); f.len = to(f.len, Math.max(0, n), lag, dt)
    })
  }
  function stepEnd(dt: number) {
    V.end += dt; V.heat = to(V.heat, 0, 0.7, dt)
    const r = rest()
    V.x = to(V.x, r[0] + 40, 1.6, dt); V.y = to(V.y, l.H + 260 * l.k, 1.5, dt); V.down = to(V.down, 0, 5, dt)
    V.flyAl = Math.max(0, V.flyAl - dt * 0.7); V.up = 1; V.fy -= dt * 30
    V.clasp = to(V.clasp, 0, 5, dt)
    if (V.end > 4.8 && !told) (told = true), showEnd()
  }

  // ------------------------------------------------ drawing
  let was = ''
  const paint = (force = false) => {
    const sig = [V.x, V.y, V.down * 40, V.pull * 90, V.fx, V.fy, V.up * 40, V.fa * 20, V.flyAl * 20, V.rise * 50, V.clasp * 50, V.stone * 30, V.wave * 90, V.dead * 30, V.sunk * 60, V.end < 7 ? V.end * 30 : 999, V.strain * 30, S.lit * 80, V.press * 60, V.heat * 60, S.grow * 900, bright, S.marks, ...S.p.map((q) => q * 60), ...reach.map((f) => f.len + f.tx + f.ty)].map((q) => Math.round(q)).join() + (calm || S.st === 'end' ? '' : Math.round(t * 30))
    if (!force && sig === was) return
    was = sig
    const e = V.end, ash = S.st === 'end' ? lim((e - 1.5) / 2) : 0, grey = S.st === 'end' ? lim((e - 2.2) / 1.8) : 0
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.drawImage(dark, 0, 0, l.W, l.H)
    if (S.lit > 0) { warm ??= room(l, dpr, true); g.globalAlpha = ease(S.lit); g.drawImage(warm, 0, 0, l.W, l.H); g.globalAlpha = 1 }
    coil(g, l, ease(S.lit) * (S.st === 'end' ? 1 - 0.75 * lim((e - 4) / 2) : 1), S.st === 'end' ? Math.sin(lim(e / 4) * Math.PI) : V.heat)
    if (V.heat > 0) { const y = l.y - l.bh / 2 - l.m, R = l.bw * 0.95, f = g.createRadialGradient(l.x, y, 10, l.x, y, R); f.addColorStop(0, `rgb(255 150 70 / ${0.42 * V.heat})`); f.addColorStop(1, 'rgb(255 130 60 / 0)'); g.fillStyle = f; g.fillRect(0, 0, l.W, l.H) }
    if (S.lies && !auto) put(g, glove, l.x - l.bw * 0.42, l.y + l.bh / 2 + l.m + (l.tall ? 26 : 62) * l.k, l.k * 0.92, -1.9, 1)
    drawArms(g, star, S.grow, ash, calm ? 0 : 1.4 * Math.sin(t * 0.8))
    drawThings(g, near, S.grow, S.lit)
    drawRunes(g, l, ring, t, S.st === 'end' ? 1 - grey : 1 + V.stone * 0.4, bright, grey, calm)
    if (V.wave >= 0) { const q = V.wave, w = l.bw / 2 + l.m, h = l.bh / 2 + l.m; g.save(); g.globalAlpha = (1 - q) * 0.6; g.strokeStyle = '#ece6ff'; g.lineWidth = 3 + 26 * (calm ? 0.4 : q); const s = calm ? 0.9 : 1 - 0.75 * q; g.beginPath(); g.roundRect(l.x - w * s, l.y - h * s, w * 2 * s, h * 2 * s, 40); g.stroke(); g.restore() }
    if (S.on && V.down > 0.3) { const R = 130 * l.k, f = g.createRadialGradient(V.x, V.y, 10, V.x, V.y, R); f.addColorStop(0, `rgb(214 84 84 / ${0.4 * V.down})`); f.addColorStop(1, 'rgb(214 84 84 / 0)'); g.fillStyle = f; g.fillRect(V.x - R, V.y - R, R * 2, R * 2) }
    // the board gives under a resting hand, and a ring runs out from it once
    if (V.down > 0.05) put(g, dent, V.x, V.y, l.k, l.turn, V.down)
    if (V.press >= 0 && !calm) put(g, dent, V.x, V.y, l.k * (1.02 + 0.3 * ease(V.press)), l.turn, 0.55 * (1 - V.press))
    if (deadAt) put(g, dead, deadAt[0], deadAt[1], l.k * (1 - V.sunk * 0.06), l.turn, 1 - ease(V.sunk))
    drawFeelers(g, reach, V.stone, ash)
    const h = home()
    g.save(); g.globalAlpha = 1 - ash
    mold(g, h[0], h[1], l.k, l.turn, S.p, V.rise, S.marks)
    if (S.on && S.st === 'play') for (const i of ORDER) if (S.p[i] > 0.12 && !snapped[i]) thread(g, spin(i, S.p[i], h), spin(i, 0.86, [V.x, V.y]), V.strain, calm ? 0 : t)
    g.restore()
    if (S.st !== 'end' || e < 4) {
      const up = 1 - V.down, z = l.k * (1 + 0.085 * up), X = V.x, Y = V.y - up * (9 + (calm || S.st === 'end' ? 0 : 4 * Math.sin(t * 2.1))) * l.k
      put(g, shade, V.x + 1 + up * 22, V.y + 2 + up * 28, z * 1.02, l.turn, 0.62 - up * 0.2)
      sleeve(g, X, Y, z, l.turn, S.lit)
      const gloved = S.st === 'glove' || (S.st === 'rubber' && !deadAt)
      if (!gloved || V.pull > 0) put(g, skin, X, Y, z, l.turn)
      if (gloved || auto) {
        const q = V.pull, c = Math.cos(l.turn - Math.PI / 2), s = Math.sin(l.turn - Math.PI / 2)
        put(g, glove, (auto ? shed[0] : X) + c * q * 120 * l.k, (auto ? shed[1] : Y) + s * q * 120 * l.k + Math.max(0, q - 1) * 90, z * (1 + 0.1 * Math.min(1, q)), l.turn - Math.max(0, q - 1) * 1.4, 1 - Math.max(0, q - 1) * 1.7)
        if (V.dead > 0) put(g, dead, V.x, V.y, z, l.turn, ease(V.dead))
      }
      clasp(g, V.x, V.y, l.k, l.turn, V.clasp)
    }
    fly(g, V.fx, V.fy, lim(l.k * 1.12, 0.95, 1.5), V.fa, V.up, t, V.flyAl, calm)
    if (S.st === 'end') {
      const a = lim((e - 2) / 2.2)
      if (a > 0) {
        if (!ashes) { ashes = document.createElement('canvas'); ashes.width = cv.width; ashes.height = cv.height; const c = ashes.getContext('2d')!; c.scale(dpr, dpr); dust(c, l.W, l.H, h[0], h[1], l.k, l.turn, { fly: S.marks, path: S.path }, TONE, Math.max(l.bw, l.bh) * 0.78, [l.x, l.y]) }
        g.globalAlpha = ease(a); g.drawImage(ashes, 0, 0, l.W, l.H); g.globalAlpha = 1
      }
    }
  }
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight
    if (!w || !h) return
    dpr = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.6)
    l = lay(w, h)
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr)
    const z = l.k * dpr
    dark = room(l, dpr, false); warm = null; ashes = null
    skin = sprite('skin', z); glove = sprite('glove', z); dead = sprite('dead', z); dent = sprite('dent', Math.min(1.5, z)); shade = sprite('shadow', Math.min(1, z))
    ring = runes(l); star = arms(l); near = things(l); reach = feelers(l)
    lastRune = null; spot = null; if (bright >= 0) bright = pickRune()
    ;[V.x, V.y] = S.on ? pos() : rest()
    ;[V.fx, V.fy] = [ring[Math.floor(ring.length * 0.22)].x, ring[Math.floor(ring.length * 0.22)].y]
    const a = l.tall ? 0 : l.x - l.bw / 2 - l.m - 30, b = l.y - l.bh / 2 - l.m - 6
    pad.style.cssText = `left:${a}px;top:${b}px;width:${l.tall ? w : l.bw + l.m * 2 + 60}px;height:${Math.min(h - b, l.bh + l.m * 2 + (l.tall ? 70 : 170))}px`
    paint(true)
  }

  let raf = 0, last = 0, seen = true
  const loopF = (now: number) => {
    raf = requestAnimationFrame(loopF)
    const dt = Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    if (!seen || document.hidden || document.querySelector('dialog[open]')) return
    step(dt); buzz(); paint()
    // for the tests: where things are, in pixels of the scene
    if (import.meta.env.DEV) stage.dataset.now = JSON.stringify({ st: S.st, beat: S.beat, on: S.on, spot, rune: bright < 0 ? null : [ring[bright].x, ring[bright].y], home: home(), pos: pos(), p: S.p, marks: S.marks, grow: S.grow, freeze: V.freeze > 0, end: V.end, k: l.k, box: [l.x, l.y, l.bw, l.bh], rest: rest() })
  }
  const io = new IntersectionObserver((q) => { seen = q[0].isIntersecting; if (!seen) (calmDown(), wing && (wing.gain.gain.value = 0)) })
  const ro = new ResizeObserver(size)
  const door = doorEnd(ctx, getNote<Kept | null>('003', null))
  size(); ro.observe(stage); io.observe(stage)
  lineP.textContent = S.st === 'end' ? '' : LINE[S.line][L]
  if (S.st === 'end') { V.end = 6; V.y = l.H * 2; V.flyAl = 0; told = true; showEnd() }
  face()
  raf = requestAnimationFrame((n) => { last = n; loopF(n) })
  ctx.onEnd(() => {
    left = { at: performance.now(), s: S }
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); hints.stop(); offBuzz(); hum?.stop(0.4)
    removeEventListener('keydown', onKey); removeEventListener('keyup', upKey); removeEventListener('blur', calmDown); document.removeEventListener('visibilitychange', calmDown)
    door.off()
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '003',
    body: (L) => `<section class="mb" aria-label="${T.stage[L]}">
      <canvas class="mb-cv" aria-hidden="true"></canvas>
      <div class="mb-pad" aria-hidden="true"></div>
      <div class="mb-text">
        <div class="mb-head"><p>SCP-003</p><h1>${T.h[L]}</h1></div>
        <div class="mb-card"><h2>${T.cardH[L]}</h2><ol>${T.card.map((q) => `<li>${q[L]}</li>`).join('')}</ol><p>${T.exam[L]}</p></div>
        <p class="mb-line" role="status"></p>
      </div>
      <button type="button" class="mb-hand" aria-describedby="mb-keys"></button><span id="mb-keys" class="sr-only">${T.keys[L]}</span>
      <div class="mb-end" hidden></div>
    </section>`,
    mount,
    file: { about: [DOOR.f[0].p, DOOR.f[1].p, DOOR.f[2].p], contain: [DOOR.f[3].p, DOOR.f[4].p] },
    ours: OURS,
    warn: x('The original goes to heavier places than this page.', 'O original é mais pesado que esta página.'),
    scene: (c, out, noise) => {
      const a = c.createOscillator(), b = c.createOscillator(), n = noise(), f = c.createBiquadFilter(), g1 = c.createGain(), g2 = c.createGain()
      a.frequency.value = 54; b.frequency.value = 81.4; f.type = 'lowpass'; f.frequency.value = 170; g1.gain.value = 0.05; g2.gain.value = 0.05
      a.connect(g1); b.connect(g1); g1.connect(out); n.connect(f).connect(g2).connect(out); a.start(); b.start(); n.start()
      return { nodes: [a, b, n] }
    },
  })
}
