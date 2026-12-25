// SCP-1762: a silver box that opens when it wants to. Paper dragons come out, a flock at first, then twenty, ten, five
// and one (the numbers of the file), and leave word of
// how their side is ending. Nobody makes them do anything: you wait, keep still, and read.
// ?pace=8 runs the waits faster, ?round=5 starts there (tests).
import './scp1762.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { ball, crystal, DIM, drawBox, drawEast, drawWest, flames, mouth, onLid, PAPERS, paperOf, puff, RED, rim, rng, tome, type Box, type Pose } from './scp1762-art'
import { STUFF, T } from './scp1762-text'

const Q = new URLSearchParams(location.search)
const PACE = Number(Q.get('pace')) || 1
type Do = 'in' | 'out' | 'fly' | 'land' | 'perch' | 'hand' | 'walk' | 'home' | 'fetch' | 'fall' | 'lie'
interface Drag { do: Do; x: number; y: number; z: number; vx: number; vy: number; vz: number; hx: number; hy: number; hz: number; roll: number; ph: number; s: number; east: boolean; pts: { x: number; y: number }[]; paper: number; dots: boolean; seed: number; flock: number; t: number; at: Perch | null; fold: number; wait: number; torn: number; droop: number; red: boolean; still: boolean; ball: Ball | null }
interface Perch { x: number; y: number; who: Drag | null; ch: number; dir: number }
interface Ball { x: number; y: number; vx: number; turn: number; shake: number; r: number; gone: boolean; by: Drag | null }
interface Bit { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; c: string; rest: boolean; a: number; k: number }
interface Puff { x: number; y: number; vx: number; vy: number; s: number; a: number; r: number; c: string }
/** How many come out, how many on a phone, how long they stay (seconds), the light in the room. */
const ROUNDS = [
  { n: 72, m: 50, stay: 44, sky: 0 }, { n: 56, m: 50, stay: 32, sky: 1 }, { n: 20, m: 20, stay: 20, sky: 2 }, { n: 10, m: 10, stay: 20, sky: 3 }, { n: 5, m: 5, stay: 1, sky: 4 }, { n: 1, m: 1, stay: 5, sky: 5 },
]
// wall, floor, light from the window, ink of the shadows
const SKY = [
  ['#f7f3e9', '#ece5d6', '#fffdf4'], ['#fbeedb', '#f0dfc4', '#fff8e6'], ['#f6e3d6', '#e8d0c0', '#fff1e4'], ['#e6dde6', '#d5cad8', '#f8f0f8'], ['#cfd0e2', '#bcbdd4', '#e4e6f6'], ['#c1c3d6', '#adb0c7', '#dadff0'],
  ['#dfe6ee', '#cdd6e1', '#f4f9ff'], ['#eef3f6', '#dde6ea', '#ffffff'],
].map((r) => r.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))))

const flutter = (k = 1, pan = 0) => {
  if (hasSfx('asas-papel')) return void sfx('asas-papel', { vol: 0.3 * k, pan })
  for (let i = 0; i < 3; i++) hush({ f: 2400 + Math.random() * 1600, q: 1.2, dur: 0.05, vol: 0.045 * k, at: i * 0.07, pan })
}
const rustle = (k = 1) => { if (hasSfx('papel')) return void sfx('papel', { vol: 0.4 * k }); for (let i = 0; i < 6; i++) hush({ f: 3000 + Math.random() * 3000, q: 2, dur: 0.05, vol: 0.08 * k, at: i * 0.05 }) }
const bell = (n: number[], vol = 0.035, gap = 0.3) => n.forEach((k, i) => note({ f: 440 * 2 ** (k / 12), dur: 2.2, vol, at: i * gap, type: 'sine', attack: 0.01 }))
const smokeS = () => { if (hasSfx('vapor')) sfx('vapor', { vol: 0.4 }); else hush({ f: 300, to: 1100, type: 'lowpass', dur: 1.8, vol: 0.16, attack: 0.5 }) }

function mount(ctx: PageCtx) {
  const { main, L, reduced, root } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.d-stage')
  const cv = $<HTMLCanvasElement>('.d-cv')
  const g = cv.getContext('2d')!
  const r = rng(41)
  let dead = false
  const live = new Set<gsap.core.Tween>()
  ctx.onEnd(() => { dead = true; live.forEach((t) => t.kill()) })
  const tw = (o: object, v: gsap.TweenVars, d: number) => new Promise<void>((done) => {
    const t = gsap.to(o, { ...v, duration: d / PACE, onComplete: () => { live.delete(t); if (!dead) done() } })
    live.add(t)
  })
  const wait = (ms: number) => new Promise<void>((ok) => ctx.later(ms / PACE, ok))

  // ------------------------------------------------------------- the room
  let W = 0, H = 0, dpr = 1, phone = false, floor = 0, size = 30
  const box: Box = { x: 0, y: 0, k: 8, lid: 0, burn: 0, sag: 0, shake: 0, glow: 0, old: 1, now: 0, lift: 0 }
  const world = { sky: 0, box: 1, stone: 0, book: 0, flat: 0, tint: 0, item: 0, puddle: 0, sheet: 0 }
  const glyphs: { c: string; x: number; y: number; w: number; dy: number; v: number }[] = []
  let perches: Perch[] = []
  let fontSize = 100
  const FONT = (q: number) => `240 ${q}px Archivo, sans-serif`
  const measure = () => {
    dpr = Math.min(2, devicePixelRatio || 1)
    W = stage.clientWidth
    H = stage.clientHeight
    phone = W < 820
    cv.width = W * dpr
    cv.height = H * dpr
    floor = H * (phone ? 0.9 : 0.87)
    size = phone ? (W > 560 ? 25 : 17) : Math.max(22, Math.min(32, W * 0.02))
    box.k = phone ? Math.min(8.4, W * 0.0145) : Math.min(10, W * 0.0066)
    box.x = phone ? W * 0.56 : W * 0.73
    box.y = floor
    // the words are places to sit
    glyphs.length = 0
    fontSize = phone ? Math.min(W * 0.21, H * 0.105) : Math.min(W * 0.132, H * 0.225)
    const x0 = phone ? 16 : W * 0.042
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.font = FONT(100)
    const wide = Math.max(...s.title.map((l) => [...l].reduce((a, c) => a + g.measureText(c).width - 1.2, 0)))
    if (phone) fontSize = Math.min(fontSize, ((W - 40) / wide) * 100)
    g.font = FONT(fontSize)
    s.title.forEach((line, i) => {
      let x = x0
      const y = (phone ? 72 : H * 0.1) + fontSize * (0.8 + i * 0.9)
      for (const c of line) {
        const w = g.measureText(c).width
        if (c !== ' ') glyphs.push({ c, x, y, w, dy: 0, v: 0 })
        x += w - fontSize * 0.012
      }
    })
    // find the top of each letter where feet can hold
    const t = document.createElement('canvas')
    t.width = t.height = 200
    const k = t.getContext('2d', { willReadFrequently: true })!
    k.font = FONT(100)
    perches = []
    glyphs.forEach((q, ch) => {
      k.clearRect(0, 0, 200, 200)
      k.fillText(q.c, 20, 140)
      const d = k.getImageData(0, 0, 200, 200).data
      const w = Math.round((q.w / fontSize) * 100)
      const spots = w > 62 ? [0.24, 0.76] : [0.5]
      for (const u of spots) {
        let best = 200
        let bx = 0
        for (let dx = -8; dx <= 8; dx += 2) {
          const x = Math.round(20 + w * u + dx)
          for (let y = 0; y < 150; y++) if (d[(y * 200 + x) * 4 + 3] > 120) { if (y < best) (best = y), (bx = x); break }
        }
        if (best < 150) perches.push({ x: q.x + ((bx - 20) / 100) * fontSize, y: q.y - ((140 - best) / 100) * fontSize, who: null, ch, dir: r() > 0.5 ? 1 : -1 })
      }
    })
    const words = $('.d-words')
    words.style.top = `${phone ? 72 + fontSize * 2.98 : H * 0.1 + fontSize * 2.96}px`
    words.style.left = `${phone ? 18 : W * 0.046}px`
    place()
  }

  // ------------------------------------------------------------- words
  const sayEl = $('.d-say')
  let sayN = 0
  const say = (t: string) => { sayEl.textContent = t; sayN++ }
  const fade = (ms: number) => { const n = sayN; ctx.later(ms / PACE, () => n === sayN && (sayEl.textContent = '')) }

  // ------------------------------------------------------------- dragons
  const herd: Drag[] = []
  const make = (i: number, o: Partial<Drag> = {}): Drag => {
    const [x, y] = mouth(box)
    const east = i % 5 === 3
    const d: Drag = { do: 'in', x, y, z: 0, vx: 0, vy: -1, vz: 0, hx: r() > 0.5 ? 1 : -1, hy: 0.6, hz: 0.2, roll: 0, ph: r() * 6, s: size * (0.62 + r() * 0.62), east, pts: [], paper: i, dots: i % 3 === 0, seed: r() * 1000, flock: i % 4, t: 0, at: null, fold: 0, wait: 0, torn: 0, droop: 0, red: false, still: false, ball: null, ...o }
    d.pts = Array.from({ length: 10 }, () => ({ x: d.x, y: d.y }))
    return d
  }
  const mouse = { x: -1e4, y: -1e4, v: 0, still: 0, on: false, id: null as Drag | null }
  const free = (d: Drag) => { if (d.at) d.at.who = null; d.at = null; if (mouse.id === d) mouse.id = null }
  const leave = (d: Drag, k = 1) => {
    free(d)
    d.do = 'fly'
    d.wait = 6 + r() * 14
    d.vy = -120 * k
    d.vx += (r() - 0.5) * 160 * k
  }
  let flying = false
  let now = 0
  const lead = (f: number, t: number): [number, number] => [W * (0.5 + 0.4 * Math.sin(t * (0.23 + f * 0.05) + f * 1.9)), H * (0.4 + 0.27 * Math.sin(t * (0.31 + f * 0.04) + f * 2.7))]
  const steer = (d: Drag, tx: number, ty: number, max: number, k: number, dt: number) => {
    const dx = tx - d.x
    const dy = ty - d.y
    const l = Math.hypot(dx, dy) || 1
    const want = Math.min(max, l * 2.4)
    d.vx += ((dx / l) * want - d.vx) * Math.min(1, k * dt)
    d.vy += ((dy / l) * want - d.vy) * Math.min(1, k * dt)
    return l
  }
  const step = (d: Drag, dt: number) => {
    d.t += dt
    const pace = (phone ? 125 : 185) * (0.8 + (d.seed % 7) * 0.06)
    if (d.do === 'in' || d.still) return
    if (d.do === 'perch' || d.do === 'hand') {
      const hold = d.do === 'hand'
      if (hold) (d.x += (mouse.x - 2 - d.x) * 0.5), (d.y += (mouse.y - d.s * 0.36 - d.y) * 0.5)
      else if (d.at) (d.x = d.at.x), (d.y = d.at.y + glyphs[d.at.ch].dy - d.s * 0.3)
      d.fold += (1 - d.fold) * dt * 5
      d.wait -= dt
      d.hy *= 0.9
      if (!hold && d.wait < 0) leave(d, 0.6), flutter(0.5, (d.x / W) * 2 - 1)
      return
    }
    if (d.do === 'walk') {
      d.fold += (1 - d.fold) * dt * 5
      const v = (phone ? 20 : 38) * (0.7 + (d.seed % 5) * 0.12)
      d.x += d.hx * v * dt * (Math.sin(d.t * 5) > -0.2 ? 1.4 : 0.2)
      d.y = Math.max(d.wait, rim(box, d.x) + 3) + Math.abs(Math.sin(d.t * 5)) * -3
      if (d.x < 40 || d.x > W - 40) d.hx *= -1
      return
    }
    if (d.do === 'fall') {
      d.vy = Math.min(150, d.vy + 160 * dt)
      d.vx = Math.sin(d.t * 3) * 70 + (W * (phone ? 0.16 : 0.44) - d.x) * 1.1
      d.y += d.vy * dt
      d.x += d.vx * dt
      d.droop += (1 - d.droop) * dt
      if (d.y > floor - 8) (d.y = floor - 8), (d.do = 'lie'), hush({ f: 900, dur: 0.12, vol: 0.12 })
      return
    }
    if (d.do === 'lie') return
    d.fold += ((d.do === 'home' && d.t > 0 ? 0.12 : 0) - d.fold) * dt * 4
    if (d.do === 'out') {
      d.vy += (-pace * 1.5 - d.vy) * dt * 3
      d.vx += (Math.sin(d.seed) * pace * 1.4 - d.vx) * dt * 2.4
      if (d.t > 0.9 + (d.seed % 1)) (d.do = 'fly'), (d.wait = 5 + r() * 16)
    } else if (d.do === 'fly') {
      const [lx, ly] = lead(d.flock, now * 0.9)
      const a = d.seed + now * (0.5 + (d.seed % 3) * 0.2)
      const rad = (phone ? 60 : 130) * (0.4 + (d.seed % 11) / 11)
      steer(d, lx + Math.cos(a) * rad * 1.5, ly + Math.sin(a * 1.3) * rad, pace * 1.3, 1.5, dt)
      if (d.torn) d.vy += 60 * dt
      d.wait -= dt
      const pd = Math.hypot(d.x - mouse.x, d.y - mouse.y)
      if (mouse.on && mouse.v > 1100 && pd < 150) (d.vx += ((d.x - mouse.x) / pd) * 420), (d.vy += ((d.y - mouse.y) / pd) * 420)
      else if (mouse.on && mouse.still > 1.4 && flying) {
        if (!mouse.id && !d.east && pd < 420 && !d.torn) (mouse.id = d), (d.do = 'land')
        else if (pd < 320 && d.seed % 3 < 0.6) steer(d, mouse.x + Math.cos(a * 2.4) * (phone ? 90 : 150), mouse.y - 20 + Math.sin(a * 2.4) * (phone ? 60 : 96), pace * 1.2, 2.6, dt)
      }
      if (d.do === 'fly' && d.wait < 0 && !d.east && !d.torn) {
        const open = perches.filter((p) => !p.who)
        const p = open[Math.floor(r() * open.length)]
        if (p) (p.who = d), (d.at = p), (d.do = 'land')
        else d.wait = 4
      }
    } else if (d.do === 'land') {
      const hand = mouse.id === d
      const tx = hand ? mouse.x : d.at?.x ?? d.x
      const ty = (hand ? mouse.y : (d.at?.y ?? d.y)) - d.s * 0.3
      if (hand && (mouse.still < 0.2 || !mouse.on)) return leave(d, 0.4)
      if (steer(d, tx, ty - 4, pace * 1.3, 5, dt) < 12) {
        d.do = hand ? 'hand' : 'perch'
        d.wait = 4 + r() * 9
        d.vx = d.vy = 0
        d.hx = hand ? (d.x < W / 2 ? 1 : -1) : d.at!.dir
        d.hz = 0.35
        d.hy = 0
        d.roll = 0
        if (d.at) glyphs[d.at.ch].v += 70
        flutter(0.6, (d.x / W) * 2 - 1)
        note({ f: 880 * 2 ** ([0, 2, 4, 7, 9][Math.floor(d.seed) % 5] / 12), dur: 0.7, vol: 0.016, pan: (d.x / W) * 2 - 1 })
      }
    } else if (d.do === 'fetch') {
      const b = d.ball!
      if (steer(d, b.x, b.y - b.r - 4, pace, 4, dt) < 14) (b.by = d), (d.do = 'home'), rustle(0.5)
    } else if (d.do === 'home') {
      const [mx, my] = mouth(box)
      const l = steer(d, mx, my - (d.t < 1.2 ? 120 : 0), pace * 1.5, 3.4, dt)
      if (l < 16 || (l < 60 && d.t > 9)) {
        d.do = 'in'
        if (d.ball) (d.ball.gone = true), (d.ball = null)
        smoke(1, '34 34 44', 0.5)
      }
    }
    d.x += d.vx * dt
    d.y += d.vy * dt
    d.vz = Math.sin(now * 0.7 + d.seed) * 0.5
    const v = Math.hypot(d.vx, d.vy) || 1
    const k = 1 - Math.exp(-dt * 6)
    const turn = d.vx / v - d.hx
    d.hx += (d.vx / v - d.hx) * k
    d.hy += (-d.vy / v - d.hy) * k
    d.hz += (d.vz - d.hz) * k
    d.roll += (Math.max(-0.8, Math.min(0.8, turn * 1.6)) - d.roll) * k
    d.ph += dt * (7 + Math.max(0, -d.vy) * 0.035 + (28 - d.s) * 0.1) * (d.torn ? 1.5 : 1)
    if (d.east) {
      d.pts[0].x = d.x
      d.pts[0].y = d.y
      const L0 = d.s * 0.4
      for (let i = 1; i < d.pts.length; i++) {
        const a = d.pts[i - 1]
        const b = d.pts[i]
        const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
        if (l > L0) (b.x = a.x + ((b.x - a.x) / l) * L0), (b.y = a.y + ((b.y - a.y) / l) * L0)
        b.y += Math.sin(d.t * 5 - i * 0.8) * 9 * dt
      }
    }
  }
  const pose = (d: Drag): Pose => {
    const l = Math.hypot(d.hx, d.hy, d.hz) || 1
    const perched = d.fold
    const beat = Math.sin(d.ph)
    const breathe = reduced ? 0 : Math.sin(d.t * 1.7 + d.seed) * 0.07
    return {
      x: d.x, y: d.y, s: d.s, f: [d.hx / l, d.hy / l, d.hz / l], roll: d.roll, seed: Math.floor(d.seed), alpha: 1, dots: d.dots, paper: d.red ? RED : paperOf(d.paper),
      up: (0.18 + beat * 0.82) * (1 - perched) + (1.12 + breathe) * perched, out: Math.sin(d.ph - 0.9) * 0.55 * (1 - perched) + 0.16 * perched, fold: perched * 0.55 + d.droop * 0.4, droop: d.droop, crumple: d.torn,
    }
  }

  // ------------------------------------------------------------- smoke, scraps, dust, balls
  const puffs: Puff[] = []
  const bits: Bit[] = []
  const balls: Ball[] = []
  const smoke = (n: number, c: string, k = 1) => {
    const [x, y] = mouth(box)
    for (let i = 0; i < n && puffs.length < 90; i++) puffs.push({ x: x + (r() - 0.5) * 18 * box.k, y: y + (r() - 0.5) * 6 * box.k, vx: (r() - 0.5) * 50, vy: -(40 + r() * 150) * k, s: (7 + r() * 11) * box.k * k, a: 0.8 * k + 0.1, r: r() * 6, c })
  }
  const pour = async (ms: number, c: string) => {
    smokeS()
    for (let t = 0; t < ms; t += 90) {
      smoke(3, c)
      await wait(90)
    }
  }
  const scrap = (n: number, k = 1) => {
    const [x, y] = mouth(box)
    for (let i = 0; i < n; i++) {
      const p = PAPERS[Math.floor(r() * PAPERS.length)]
      bits.push({ x, y, vx: (r() - 0.5) * 620 * k, vy: -(220 + r() * 420) * k, r: r() * 6, vr: (r() - 0.5) * 9, s: size * (0.2 + r() * 0.4), c: r() > 0.4 ? p.front[6 + Math.floor(r() * 5)] : p.back[10], rest: false, a: 1, k: 0.62 + r() * 0.5 })
    }
  }

  // ------------------------------------------------------------- what they leave
  let round = Math.max(0, Math.min(9, Q.has('round') ? Number(Q.get('round')) : getNote('1762.round', 0)))
  const noteBtn = $<HTMLButtonElement>('.d-item')
  const boxBtn = $<HTMLButtonElement>('.d-box')
  let itemAt: 'lid' | 'in' | 'floor' = 'lid'
  let itemN = -1
  let picked: (() => void) | null = null
  function place() {
    const put = (e: HTMLElement, x: number, y: number, w: number, h: number) => Object.assign(e.style, { left: `${x - w / 2}px`, top: `${y - h / 2}px`, width: `${w}px`, height: `${h}px` })
    put(boxBtn, box.x, box.y - 15 * box.k, 46 * box.k, 44 * box.k)
    const [x, y] = itemXY()
    put(noteBtn, x, y, 100, 76)
  }
  const itemXY = (): [number, number] => {
    if (itemAt === 'lid') return onLid(box, 0, 1)
    if (itemAt === 'in') { const [x, y] = mouth(box); return [x - 1.5 * box.k, y + 1.5 * box.k] }
    if (itemN === 5) { const d = herd.find((q) => q.red); return d ? [d.x, d.y - 4] : [W * 0.4, floor] }
    if (itemN > 7) { const [x, y] = thrown(itemN); return [x, y - size * 0.8] }
    return [phone ? W * 0.24 : W * 0.5, floor + (phone ? 6 : 10)]
  }
  /** Where the two last things landed, beside the box. */
  const thrown = (n: number): [number, number] => (n === 8 ? [phone ? W * 0.14 : W * 0.48, floor + 4] : [phone ? W * 0.37 : W * 0.58, floor + (phone ? 34 : 26)])
  /** Puts it there and waits until somebody has read it. */
  const leaveWord = async (n: number, where: 'lid' | 'in' | 'floor', line: string) => {
    itemN = n
    itemAt = where
    place()
    say(line)
    await tw(world, { item: 1 }, reduced ? 0.1 : 1)
    bell([12, 7], 0.02)
    noteBtn.setAttribute('aria-label', n === 8 ? s.stone : n === 9 ? s.book : where === 'lid' ? s.read : where === 'in' ? s.readI : s.readF)
    noteBtn.hidden = false
    await new Promise<void>((ok) => (picked = ok))
  }
  const sheet = $('.d-sheet')
  const read = () => {
    if (noteBtn.hidden || !picked) return
    const n = itemN
    noteBtn.hidden = true
    say('')
    rustle()
    sheet.className = `d-sheet is-${STUFF[n]}`
    sheet.querySelector('.d-on')!.textContent = s.on[n]
    sheet.querySelector('.d-text')!.textContent = s.notes[n]
    sheet.querySelector('button')!.textContent = n === 7 ? s.never : s.put
    sheet.hidden = false
    boxBtn.inert = true // it is behind what is being read
    if (n !== 5) world.item = 0
    focusEnd(sheet) // read by the visitor, never aloud: in the file the dragons only write
  }
  const putDown = () => {
    if (sheet.hidden) return
    sheet.hidden = true
    boxBtn.inert = false
    rustle(0.6)
    const ok = picked
    picked = null
    boxBtn.focus({ preventScroll: true })
    ok?.()
  }
  noteBtn.addEventListener('click', read)
  sheet.querySelector('button')!.addEventListener('click', putDown)
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') putDown() }
  window.addEventListener('keydown', onKey)
  ctx.onEnd(() => window.removeEventListener('keydown', onKey))

  // ------------------------------------------------------------- the box answers a little
  let waiting = 0 // seconds left before it opens by itself
  let idle = false
  let knocks = 0
  let touchDust: (() => void) | null = null
  boxBtn.addEventListener('click', () => {
    if (touchDust) return touchDust()
    note({ f: 170, to: 120, dur: 0.12, vol: 0.12 })
    hush({ f: 700, type: 'lowpass', dur: 0.08, vol: 0.14 })
    void tw(box, { shake: 1 }, 0.05).then(() => tw(box, { shake: 0 }, 0.4))
    st6.ok()
    if (!idle) return
    waiting = Math.max(1.2, waiting - 3)
    if (knocks++ % 2 === 0) {
      say(s.empty)
      void tw(box, { lid: 0.95, ease: 'back.out(1.4)' }, 0.5).then(() => wait(1300)).then(() => (idle ? tw(box, { lid: 0, ease: 'bounce.out' }, 0.45) : undefined))
    } else {
      say(s.knock)
      ctx.later(500 / PACE, () => rustle(0.4))
    }
  })
  const lull = async (secs: number) => {
    idle = true
    knocks = 0
    waiting = reduced ? Math.min(secs, 5) : secs
    while (waiting > 0) {
      await wait(250)
      if (!document.hidden) waiting -= 0.25
    }
    idle = false
  }
  const openUp = async (c = '26 26 34', a = 2.05) => {
    say(s.smoke)
    cap({ en: 'a cardboard lid scrapes', 'pt-BR': 'uma tampa de papelão raspa' })
    for (let i = 0; i < 3; i++) {
      await tw(box, { lid: 0.12 }, 0.12)
      await tw(box, { lid: 0.01 }, 0.12)
    }
    hush({ f: 500, dur: 0.2, vol: 0.12 })
    void tw(box, { lid: a, ease: 'back.out(1.2)' }, 0.7)
    await pour(1900, c)
    await wait(1300)
  }
  const close = async () => {
    await tw(box, { lid: 0, ease: 'bounce.out' }, 0.6)
    hush({ f: 380, type: 'lowpass', dur: 0.12, vol: 0.2 })
  }

  // ------------------------------------------------------------- one release
  const release = async (i: number) => {
    const R = ROUNDS[i]
    void tw(world, { sky: R.sky }, 6)
    await openUp()
    say(s.out[i])
    fade(9000)
    const n = phone ? R.m : R.n
    flying = i !== 2 && i !== 4
    bell(i < 2 ? [0, 4, 7, 12, 16] : i < 4 ? [0, 3, 7] : [0, 3], 0.03, 0.22)
    if (i === 3) {
      for (let k = 0; k < 3; k++) balls.push({ x: box.x - 13 * box.k, y: mouth(box)[1] + 20, vx: phone ? -26 - k * 28 : -90 - k * 96, turn: 0, shake: 0, r: size * 0.62, gone: false, by: null })
    }
    for (let k = 0; k < n; k++) {
      const d = make(k + i * 7, i === 5 ? { red: true, east: false, s: size * 1.5, torn: 0.13, dots: false } : i === 2 ? { east: false } : {})
      d.do = 'out'
      d.vx = (r() - 0.5) * 120
      d.vy = -180
      if (i === 2) {
        // out over the edge, and on foot
        Object.assign(d, { do: 'walk', hx: k % 3 ? -1 : 1, x: box.x + (k % 3 ? -20 : 18) * box.k, hz: 0.5, hy: 0, fold: 1, wait: floor + ((k * 3) % 5) * (phone ? 9 : 15) - 18 })
        d.y = d.wait
      }
      herd.push(d)
      if (k % 4 === 0) flutter(0.7, (box.x / W) * 2 - 1)
      await wait(i === 2 ? 480 : i > 3 ? 300 : 90)
    }
    if (i === 4) {
      await wait(2600)
      flying = false
      itemN = 4
      itemAt = 'floor'
      await goHome()
      return
    }
    if (i === 5) {
      const d = herd.at(-1)!
      await wait(R.stay * 1000)
      d.do = 'fall'
      d.vy = 0
      flying = false
      while ((d.do as Do) !== 'lie') await wait(120)
      await wait(1600)
      await tw(world, { sheet: 1 }, reduced ? 0.1 : 1.5)
      rustle()
      await close()
      return
    }
    if (i === 3) {
      await wait(6200)
      for (const b of balls) b.shake = 1
      cap({ en: 'crumpled paper shakes', 'pt-BR': 'papel amassado sacode' })
      for (let k = 0; k < 5; k++) { rustle(0.7); await wait(800) }
      for (const b of balls) b.shake = 0
      await wait(1800)
      balls.forEach((b, k) => { const d = herd.filter((q) => q.do === 'fly' || q.do === 'perch' || q.do === 'land')[k]; if (d) free(d), (d.do = 'fetch'), (d.ball = b), (d.t = 0) })
      await wait(5200)
    } else await wait(R.stay * 1000)
    await goHome()
  }
  const goHome = async () => {
    flying = false
    say(s.home)
    void pour(1400, '26 26 34')
    const all = herd.filter((d) => !d.still && d.do !== 'in').sort((a, b) => Math.hypot(a.x - box.x, a.y - box.y) - Math.hypot(b.x - box.x, b.y - box.y))
    for (const d of all) {
      free(d)
      d.do = 'home'
      d.t = 0
      if (d.y > floor - 60) d.vy = -150
      await wait(Math.min(160, 5200 / all.length))
    }
    for (let k = 0; k < 90 && herd.some((d) => d.do === 'home'); k++) await wait(150)
    herd.splice(0, herd.length, ...herd.filter((d) => d.still || d.red))
    balls.length = 0
    await wait(500)
    await close()
  }

  // ------------------------------------------------------------- the story, from wherever it was left
  const keep = (n: number) => { round = n; setNote('1762.round', n); setNote('rec.scp-1762.best', Math.max(getNote('rec.scp-1762.best', 0), n)) }
  /** Three that never flew again, as in the office where the box ended up. */
  const lay = () => {
    if (herd.some((d) => d.still)) return
    const p = perches[Math.floor(perches.length * 0.18)]
    const at: [number, number, boolean][] = [[p.x, p.y - size * 0.3, true], [phone ? W * 0.91 : W * 0.33, floor + (phone ? 12 : -2), false], [phone ? W * 0.12 : W * 0.4, floor + (phone ? 44 : 14), false]]
    at.forEach(([x, y, up], i) => herd.push(make(i * 4 + 1, { still: true, do: 'perch', x, y, s: size * (0.9 + i * 0.14), east: false, hx: i === 1 ? -1 : 1, hy: 0, hz: 0.4, fold: 1, droop: up ? 0.35 : 0.9, torn: 0.05 })))
  }
  const story = async () => {
    if (round < 6) box.old = 1
    if (round === 0) say(s.start)
    for (; round < 5; ) {
      world.sky = Math.max(world.sky, ROUNDS[round].sky - 1)
      await lull(round ? 9 : 7)
      await release(round)
      await leaveWord(round, round === 4 ? 'floor' : 'lid', round === 4 ? s.floor : s.lid)
      keep(round + 1)
      say('')
    }
    if (round === 5) {
      world.sky = 4
      await lull(8)
      await release(5)
      await leaveWord(5, 'floor', s.sheet)
      keep(6)
      await wait(1500)
      // the war is on their side; on ours there is light, and torn paper
      say(s.fire)
      cap({ en: 'a roar, very far away', 'pt-BR': 'um rugido, muito longe' })
      note({ f: 62, to: 38, dur: 3.6, vol: 0.2, type: 'sawtooth', attack: 0.7 })
      hush({ f: 240, to: 90, type: 'lowpass', dur: 4, vol: 0.4, attack: 0.8 })
      void tw(box, { glow: 1, lid: 1.9 }, 0.5)
      for (let k = 0; k < 5; k++) {
        scrap(phone ? 16 : 30, 1 - k * 0.12)
        void tw(box, { shake: 1 - k * 0.15 }, 0.1)
        rustle(1)
        await wait(850)
      }
      say(s.scraps)
      await tw(box, { shake: 0, glow: 0 }, 1.6)
      // open and shut, each time with less fire and less paper
      for (let k = 0; k < 3; k++) {
        await tw(box, { lid: 0 }, 0.4)
        await wait(700)
        void tw(box, { lid: 1.9, glow: 0.45 - k * 0.2 }, 0.5)
        scrap(14 - k * 5, 0.6)
        await wait(900)
        await tw(box, { glow: 0 }, 0.7)
      }
      await close()
      await wait(1500)
    }
    if (round === 6) {
      // the light goes round and round, slowly, and nothing happens
      say(s.months)
      const quiet = reduced ? 1 : 7
      for (let k = 0; k < quiet; k++) {
        await tw(world, { sky: k % 2 ? 6 : 4.6, ease: 'sine.inOut' }, reduced ? 0.4 : 1.1)
        bits.forEach((b) => (b.a *= 0.72))
      }
      bits.length = 0
      herd.splice(0, herd.length, ...herd.filter((d) => d.still))
      world.sheet = 0
      void tw(world, { sky: 6 }, 2)
      await tw(box, { lid: 2.05 }, 1.2)
      await leaveWord(6, 'in', s.inside)
      await close()
      await wait(900)
      say(s.burning)
      void pour(2600, '40 34 36')
      hush({ f: 2600, q: 0.6, dur: 3.4, vol: 0.05, attack: 0.6 })
      void tw(box, { burn: 1, sag: 1 }, 3.4)
      await tw(box, { old: 0 }, 2.6)
      keep(7)
      await wait(2600)
    } else if (round === 7) Object.assign(box, { burn: 1, sag: 1, old: 0 }), (world.sky = 6)
    if (round === 7) {
      await lull(5)
      await leaveWord(7, 'lid', s.lid)
      say(s.water)
      for (let k = 0; k < 7; k++) note({ f: 900 + r() * 700, to: 500, dur: 0.14, vol: 0.03, at: k * 0.5 + r() * 0.2 })
      void tw(world, { puddle: 1 }, 3)
      void tw(world, { sky: 7 }, 5)
      await tw(box, { burn: 0, sag: 0 }, 4)
      await wait(500)
      hush({ f: 4200, q: 3, dur: 1.4, vol: 0.03, attack: 0.2 })
      say(s.written)
      await tw(box, { now: 1, ease: 'none' }, reduced ? 0.1 : 3.4)
      keep(8)
      await wait(3400)
      lay()
      say(s.still)
      bell([0, 7, 4, 0], 0.03, 0.7)
    } else if (round >= 8) {
      Object.assign(box, { old: 0, now: 1 })
      world.sky = 7
      world.puddle = 0.4
      lay()
    }
    if (round === 8) {
      if (!sayEl.textContent) say(s.still)
      void tw(world, { puddle: 0 }, 20)
      await wait(17000)
      say(s.purple)
      void tw(box, { lid: 2, shake: 0.6 }, 0.6).then(() => tw(box, { shake: 0 }, 0.6))
      await pour(3600, '128 60 190')
      // two things come out with the smoke, and only then can the box be touched
      hush({ f: 300, to: 160, q: 0.8, dur: 0.24, vol: 0.2 })
      await tw(world, { stone: 1 }, reduced ? 0.1 : 0.9)
      hush({ f: 180, to: 90, q: 0.8, dur: 0.3, vol: 0.24 })
      await tw(world, { book: 1 }, reduced ? 0.1 : 0.9)
      await leaveWord(8, 'floor', s.threw)
      await leaveWord(9, 'floor', s.tome)
      say(s.thin)
      boxBtn.setAttribute('aria-label', s.hint[3])
      let open = true
      const wisp = async () => { while (open && !dead) { smoke(1, '128 60 190', 0.4); await wait(420) } }
      void wisp()
      await new Promise<void>((ok) => (touchDust = ok))
      open = false
      touchDust = null
      if (document.activeElement === boxBtn) focusEnd($('.d-words'))
      boxBtn.hidden = true
      say(s.dust)
      crumble()
      await tw(world, { box: 0 }, reduced ? 0.1 : 0.5)
      keep(9)
      await wait(3200)
    }
    world.box = 0
    world.stone = world.book = 1
    boxBtn.hidden = true
    ending()
  }
  const crumble = () => {
    for (let i = 0; i < 9; i++) hush({ f: 1800 - i * 120, q: 1, dur: 0.12, vol: 0.07, at: i * 0.07 })
    for (let i = 0; i < (phone ? 150 : 300); i++) bits.push({ x: box.x + (r() - 0.5) * DIM.w * box.k, y: box.y - r() * (DIM.h + 8) * box.k, vx: (r() - 0.5) * 60, vy: -r() * 40, r: r() * 6, vr: (r() - 0.5) * 6, s: 2 + r() * 7, c: ['#f4f6fb', '#c4c9d8', '#9aa0b6', '#dfe3ed'][i % 4], rest: false, a: 1, k: 0.9 + r() * 0.3 })
  }
  const ending = () => {
    say(s.left)
    $('.d-again').hidden = false
    focusEnd($('.d-words'))
  }
  $('.d-again').addEventListener('click', async () => {
    // "maybe one day your family can build another Room"
    $('.d-again').hidden = true
    say('')
    rustle()
    keep(0)
    bits.length = 0
    herd.length = 0
    perches.forEach((p) => (p.who = null))
    void tw(world, { stone: 0, book: 0, sky: 0, puddle: 0 }, 1.4)
    Object.assign(box, { old: 0, now: 0, burn: 0, sag: 1, lid: 2 })
    itemN = -1
    await tw(world, { box: 1 }, 0.9)
    await tw(box, { sag: 0, ease: 'back.out(1.6)' }, 0.7)
    await tw(box, { lid: 0 }, 0.5)
    await tw(box, { old: 1 }, 1.2)
    boxBtn.hidden = false
    boxBtn.setAttribute('aria-label', s.box)
    boxBtn.focus({ preventScroll: true })
    void story()
  })

  // ------------------------------------------------------------- pointer: keep still and they come
  let lx = 0
  let ly = 0
  let lt = 0
  const move = (e: PointerEvent) => {
    const q = stage.getBoundingClientRect()
    const x = e.clientX - q.left
    const y = e.clientY - q.top
    const t = performance.now()
    const d = Math.hypot(x - lx, y - ly)
    mouse.v = mouse.v * 0.6 + (d / Math.max(8, t - lt)) * 1000 * 0.4
    ;[lx, ly, lt] = [x, y, t]
    mouse.x = x
    mouse.y = y
    mouse.on = true
    if (d > 5) {
      mouse.still = 0
      const h = mouse.id
      if (h && (h.do === 'hand' || h.do === 'land') && mouse.v > 260) leave(h), flutter(0.8)
    }
  }
  const off = () => { mouse.on = false; mouse.still = 0; if (mouse.id) leave(mouse.id) }
  stage.addEventListener('pointermove', move)
  stage.addEventListener('pointerdown', (e) => { move(e); mouse.v = 0 })
  stage.addEventListener('pointerleave', off)
  stage.addEventListener('pointercancel', off)
  stage.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') off() })
  // by keyboard the hand is wherever the focus is: leave the keys alone and one of them lands there
  stage.addEventListener('focusin', (e) => {
    const b = e.target as HTMLElement
    if (!b.matches('.d-hot:focus-visible')) return
    const [q, p] = [stage.getBoundingClientRect(), b.getBoundingClientRect()]
    Object.assign(mouse, { x: p.left - q.left + p.width / 2, y: p.top - q.top + 6, on: true, still: 0, v: 0 })
  })
  stage.addEventListener('focusout', off)
  stage.addEventListener('keydown', () => { mouse.still = 0 })
  const st6 = stuck((n) => {
    if (!noteBtn.hidden) return say(s.hint[2])
    if (touchDust) return say(s.hint[3])
    if (flying) return say(matchMedia('(pointer: coarse)').matches ? s.hold : s.hint[1])
    if (idle && n < 3) say(s.hint[0])
  }, { after: 13, times: 9, when: () => sheet.hidden && (!noteBtn.hidden || flying || idle || !!touchDust) })
  ctx.onEnd(() => st6.stop())

  // ------------------------------------------------------------- drawing
  const col = (i: number, k: number) => {
    const a = SKY[Math.floor(k)][i]
    const b = SKY[Math.min(SKY.length - 1, Math.floor(k) + 1)][i]
    const f = k - Math.floor(k)
    return a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(' ')
  }
  const paint = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const wall = col(0, world.sky)
    g.fillStyle = `rgb(${wall})`
    g.fillRect(0, 0, W, H)
    // a window we do not see
    const lit = col(2, world.sky)
    const slide = world.sky * W * 0.03
    g.save()
    g.beginPath()
    for (const [a, b] of [[0.36, 0.52], [0.55, 0.71], [0.74, 0.9]]) {
      g.moveTo(W * a + slide, 0)
      g.lineTo(W * b + slide, 0)
      g.lineTo(W * (b - 0.22) + slide, H)
      g.lineTo(W * (a - 0.22) + slide, H)
      g.closePath()
    }
    g.fillStyle = `rgb(${lit} / 0.85)`
    g.fill()
    g.restore()
    const fl = floor - (phone ? 50 : 74)
    const f = g.createLinearGradient(0, fl, 0, H)
    f.addColorStop(0, `rgb(${col(1, world.sky)} / 0)`)
    f.addColorStop(0.28, `rgb(${col(1, world.sky)} / 0.9)`)
    f.addColorStop(1, `rgb(${col(1, world.sky)})`)
    g.fillStyle = f
    g.fillRect(0, fl, W, H - fl)
    // the shadows of the ones in the air fall on the wall first
    const air = herd.filter((d) => d.do !== 'in')
    for (const d of air) {
      const down = d.do === 'walk' || d.do === 'lie' || (d.still && d.y > floor - 30)
      const near = d.do === 'perch' || d.do === 'hand' || down
      const o = near ? 5 : 30 + d.s * 0.9 + Math.sin(now * 0.5 + d.seed) * 12
      const sh: [number, number, number] = [o, o * (down ? 0.3 : 0.8), near ? 0.16 : 0.09]
      if (d.east) drawEast(g, d.pts, d.s, paperOf(d.paper), d.ph, sh)
      else if (!d.red || world.sheet < 0.5) drawWest(g, pose(d), sh)
    }
    // the title
    g.font = FONT(fontSize)
    g.fillStyle = '#20233a'
    for (const q of glyphs) g.fillText(q.c, q.x, q.y + q.dy)
    // the box
    const jx = box.shake ? (reduced ? 0 : Math.sin(now * 46) * 5 * box.shake) : 0
    const b: Box = { ...box, x: box.x + jx }
    const words: [string[], string[]] = [s.here, s.were]
    if (world.puddle > 0.01) {
      g.fillStyle = `rgb(120 176 214 / ${0.42 * Math.min(1, world.puddle * 1.5)})`
      g.beginPath()
      g.ellipse(box.x - 4 * box.k, box.y + 10 * box.k, 28 * box.k * world.puddle, 7 * box.k * world.puddle, -0.05, 0, 7)
      g.fill()
      g.fillStyle = `rgb(255 255 255 / ${0.6 * world.puddle})`
      g.beginPath()
      g.ellipse(box.x - 14 * box.k, box.y + 9 * box.k, 8 * box.k * world.puddle, 1.3 * box.k * world.puddle, -0.05, 0, 7)
      g.fill()
    }
    if (world.box > 0) {
      g.globalAlpha = world.box
      drawBox(g, b, words, 'back')
      g.globalAlpha = 1
      // about two metres of it, next to a box twenty centimetres high, or as much as fits in the room
      flames(g, b, Math.min(b.y * (phone ? 0.38 : 0.8), 190 * b.k), reduced ? 1 : now)
      if (itemAt === 'in') item()
    }
    const inside = (d: Drag) => (d.do === 'out' && d.t < 0.5) || (d.do === 'home' && Math.hypot(d.x - box.x, d.y - mouth(box)[1]) < 40)
    const show = (d: Drag) => {
      if (d.red && world.sheet > 0) return redSheet(d)
      if (d.east) drawEast(g, d.pts, d.s, paperOf(d.paper), d.ph, null)
      else drawWest(g, pose(d), null)
    }
    air.filter(inside).forEach(show)
    if (world.box > 0) {
      g.globalAlpha = world.box
      drawBox(g, b, words, 'front')
      g.globalAlpha = 1
    }
    for (const q of balls) if (!q.gone) ball(g, q.x + (q.shake && !reduced ? Math.sin(now * 60 + q.r) * 4 : 0), q.y, q.r, q.turn, 7 + balls.indexOf(q))
    for (const p of bits) {
      g.save()
      g.globalAlpha = p.a
      g.translate(p.x, p.y)
      g.rotate(p.r)
      g.scale(1, p.rest ? 0.5 : Math.cos(p.r * 1.7) * 0.7 + 0.3)
      g.fillStyle = p.c
      g.beginPath()
      g.moveTo(-p.s, p.s * 0.5)
      g.lineTo(p.s * 0.9, p.s * 0.7)
      g.lineTo(p.s * 0.2, -p.s)
      g.fill()
      g.restore()
    }
    if (world.stone > 0) {
      g.globalAlpha = world.stone
      crystal(g, ...thrown(8), size * (phone ? 1.9 : 2.1), reduced ? 0 : now * 1000)
      g.globalAlpha = 1
    }
    if (world.book > 0) {
      g.globalAlpha = world.book
      tome(g, ...thrown(9), size * (phone ? 1.9 : 1.7))
      g.globalAlpha = 1
    }
    if (itemAt !== 'in') item()
    air.filter((d) => !inside(d)).sort((a, q) => a.s - q.s).forEach(show)
    for (const p of puffs) {
      g.save()
      g.globalAlpha = Math.max(0, p.a)
      g.translate(p.x, p.y)
      g.rotate(p.r)
      g.drawImage(puff(p.c), -p.s / 2, -p.s / 2, p.s, p.s)
      g.restore()
    }
  }
  /** It unfolds: the creases of a dragon, and what was written inside. */
  const redSheet = (d: Drag) => {
    const k = world.sheet
    if (k < 0.5) drawWest(g, { ...pose(d), alpha: 1 - k * 1.6 }, null)
    const a = size * 2.5 * Math.min(1, k * 1.3)
    g.save()
    g.translate(d.x, d.y - 2)
    g.scale(1, 0.5)
    g.rotate(0.5)
    g.fillStyle = 'rgb(50 56 96 / 0.2)'
    g.fillRect(-a + 6, -a + 12, a * 2, a * 2)
    g.fillStyle = '#d3202c'
    g.fillRect(-a - 3, -a - 3, a * 2 + 6, a * 2 + 6)
    g.fillStyle = '#fffaf2'
    g.fillRect(-a, -a, a * 2, a * 2)
    g.strokeStyle = 'rgb(120 60 80 / 0.3)'
    g.lineWidth = 1.2
    g.beginPath()
    for (const [x0, y0, x1, y1] of [[-1, -1, 1, 1], [-1, 1, 1, -1], [0, -1, 0, 1], [-1, 0, 1, 0], [-1, -0.4, 0.4, 1], [-0.4, -1, 1, 0.4], [-1, 0.4, -0.4, 1], [0.4, -1, 1, -0.4]]) g.moveTo(x0 * a, y0 * a), g.lineTo(x1 * a, y1 * a)
    g.stroke()
    g.strokeStyle = '#20233a'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(-a * 0.55, -a * 0.12)
    g.lineTo(a * 0.4, -a * 0.12)
    g.moveTo(-a * 0.55, a * 0.2)
    g.lineTo(a * 0.05, a * 0.2)
    g.stroke()
    g.restore()
  }
  const LOOK: Record<string, [string, string]> = { paper: ['#fffdf6', '#5b6480'], bark: ['#8a5a38', '#f1dcc0'], linen: ['#efe3cb', '#7a4b3a'], slate: ['#3c4657', '#e6ecf5'], hide: ['#a8693a', '#3a1c10'], parchment: ['#e6cf9c', '#5a3a22'], scroll: ['#dcc489', '#3b2a1c'] }
  const item = () => {
    if (itemN < 0 || itemN === 5 || itemN > 7 || world.item <= 0) return
    const [x, y] = itemXY()
    const [c, i] = LOOK[STUFF[itemN]]
    const w = phone ? 34 : 52
    g.save()
    g.globalAlpha = world.item
    g.translate(x, y - (1 - world.item) * 16 - (reduced ? 0 : Math.sin(now * 2) * 1.5))
    g.transform(1, -0.16, 0.12, 0.62, 0, 0)
    g.shadowColor = 'rgb(30 34 70 / 0.45)'
    g.shadowBlur = 10
    g.shadowOffsetY = 6
    g.fillStyle = c
    g.beginPath()
    if (itemN === 7) g.roundRect(-w, -w * 0.3, w * 2, w * 0.6, w * 0.3)
    else g.roundRect(-w, -w * 0.72, w * 2, w * 1.44, itemN === 1 ? 20 : 3)
    g.fill()
    g.shadowColor = 'transparent'
    g.strokeStyle = i
    g.lineWidth = 2.4
    g.beginPath()
    if (itemN === 7) g.moveTo(0, -w * 0.3), g.lineTo(0, w * 0.3)
    else for (let k = 0; k < 4; k++) g.moveTo(-w * 0.72, -w * 0.42 + k * w * 0.28), g.lineTo(w * (k === 3 ? 0.1 : 0.7 - (k % 2) * 0.14), -w * 0.42 + k * w * 0.28)
    g.stroke()
    g.restore()
  }

  let raf = 0
  let seen = true
  let t0 = performance.now()
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting })
  io.observe(stage)
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    const real = Math.min(0.05, (t - t0) / 1000)
    t0 = t
    if (!seen || document.hidden) return
    const dt = real * Math.min(3, PACE)
    now += dt
    mouse.still += real
    mouse.v *= 0.9
    // calm: they are there, at half the speed, and mostly sitting
    const k = reduced ? 0.45 : 1
    for (const d of herd) step(d, dt * (d.do === 'home' || d.do === 'out' ? 1 : k))
    for (const q of glyphs) {
      q.v += (-q.dy * 120 - q.v * 9) * dt
      q.dy += q.v * dt
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vx += Math.sin(now * 2 + p.r) * 14 * dt
      p.s += 46 * dt
      p.r += 0.2 * dt
      p.a -= 0.34 * dt
      if (p.a <= 0) puffs.splice(i, 1)
    }
    for (const b of bits) {
      if (b.rest) continue
      b.vy += 420 * dt * b.k
      b.vx *= 1 - 1.4 * dt
      if (b.vy > 90) b.vy = 90 + (b.vy - 90) * 0.9
      b.x += (b.vx + Math.sin(now * 5 + b.s) * 22) * dt
      b.y += b.vy * dt
      b.r += b.vr * dt
      if (b.y > Math.max(floor - 10 + ((b.s * 37) % (phone ? 34 : 56)), world.box > 0.6 ? rim(box, b.x) + ((b.s * 53) % 22) : 0)) b.rest = true
    }
    for (const b of balls) {
      if (b.by) (b.x = b.by.x), (b.y = b.by.y + b.by.s * 0.7)
      else {
        const gy = Math.max(floor + 4 + (balls.indexOf(b) % 2) * 12, rim(box, b.x) + 4) - b.r
        b.y = Math.min(gy, b.y + 260 * dt)
        b.x += b.vx * dt
        b.turn += (b.vx / b.r) * dt
        b.vx *= 1 - 0.7 * dt
      }
    }
    paint()
  }
  measure()
  world.sky = round < 6 ? Math.max(0, round - 1) : round < 8 ? 6 : 7
  void document.fonts?.load(FONT(100)).then(() => !dead && measure())
  const ro = new ResizeObserver(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) { herd.forEach((d) => d.at && leave(d, 0.2)); const had = herd.some((d) => d.still); if (had) herd.splice(0, herd.length, ...herd.filter((d) => !d.still)); measure(); if (had) lay() } })
  ro.observe(stage)
  ctx.onEnd(() => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() })
  raf = requestAnimationFrame(frame)
  void root
  void story()
}

const HERE = [
  { en: 'Stay near the box. It opens by itself, and what comes out brings messages.', 'pt-BR': 'Fique perto da caixa. Ela se abre sozinha, e o que sai de lá traz recados.' },
  { en: 'Keep the pointer still, or rest a finger on the page and hold it, and one of them may land on it. Knock on the box while it is shut. Pick up what they leave.', 'pt-BR': 'Deixe o ponteiro parado, ou encoste um dedo e segure, e um deles pode pousar ali. Bata na caixa enquanto está fechada. Pegue o que eles deixarem.' },
  { en: 'By keyboard: Tab goes to the box and to what lies on it. Enter knocks or picks up, Esc puts it down.', 'pt-BR': 'No teclado: Tab vai até a caixa e até o que está sobre ela. Enter bate ou pega, Esc põe de volta.' },
]
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1762',
    body: (L) => {
      const s = T[L]
      return `<section class="d-stage" aria-labelledby="d-h"><canvas class="d-cv" aria-hidden="true"></canvas>
        <h1 id="d-h" class="sr-only">SCP-1762. ${s.title.join(' ')}</h1>
        <div class="d-words"><p class="d-say" role="status"></p><button type="button" class="d-again" hidden>${s.again}</button></div>
        <button type="button" class="d-hot d-box" aria-label="${s.box}"></button>
        <button type="button" class="d-hot d-item" hidden></button>
        <div class="d-sheet" role="group" aria-labelledby="d-on" hidden><div class="d-in"><p class="d-on" id="d-on"></p><p class="d-text"></p>
          <svg class="d-land" viewBox="0 0 600 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 130 70 60 120 104 196 22 268 112 330 66 402 124 470 40 540 104 600 72V210H0z" fill="#7d9a86"/><path d="M196 22 268 112 230 96 206 120 180 88 150 96zM470 40 540 104 500 92 476 116 446 84z" fill="#eef0e0"/><path d="M0 170 90 128 190 168 300 132 410 174 520 134 600 160V210H0z" fill="#4f7460"/><path d="M352 118q5 30-3 62l16 2q6-34 2-66zM112 116q-3 26 2 52l12 0q-5-28-2-54z" fill="#dcebf0"/><g fill="#2f5140"><path d="M36 196V150l-22 22 14-1-20 20zM36 196V150l22 22-14-1 20 20zM556 200V142l-28 28 17-1-24 24zM556 200V142l28 28-17-1 24 24zM250 200V164l-18 18 11-1-15 15zM250 200V164l18 18-11-1 15 15z"/></g><path d="M424 34 456 20 448 34 482 26 458 44 444 42 430 52 434 40z" fill="#a8402c"/></svg>
          <button type="button" class="d-put"></button></div></div>
      </section>`
    },
    mount,
    scene: (c, out, noise) => {
      // a big pale room: air, and two notes that never quite meet
      const n = noise()
      const f = c.createBiquadFilter()
      const v = c.createGain()
      f.type = 'bandpass'
      f.frequency.value = 700
      f.Q.value = 0.4
      v.gain.value = 0.014
      n.connect(f).connect(v).connect(out)
      n.start()
      const os = [196, 293.66].map((q, i) => {
        const o = c.createOscillator()
        const g = c.createGain()
        const l = c.createOscillator()
        const m = c.createGain()
        o.frequency.value = q
        g.gain.value = 0.006
        l.frequency.value = 0.05 + i * 0.03
        m.gain.value = 0.006
        l.connect(m).connect(g.gain)
        o.connect(g).connect(out)
        o.start()
        l.start()
        return [o, l]
      })
      return { nodes: [n, ...os.flat()] }
    },
    file: {
      about: [
        { en: 'A cardboard box, 32 by 20 by 26 centimetres, sprayed silver inside and out. On the lid, in black marker: “Here be dragons”. Opened by hand, it is empty.', 'pt-BR': 'Uma caixa de papelão de 32 por 20 por 26 centímetros, pintada de prata por dentro e por fora. Na tampa, em canetão preto, o aviso de que ali há dragões. Quem abre com a mão encontra a caixa vazia.' },
        { en: 'Now and then it opened by itself and let out black smoke, and then fifty to more than four hundred dragons folded from kami paper, 9 to 30 centimetres long. They flew, played with whoever was near, and went back after two or three hours. Sometimes a message was left on the lid.', 'pt-BR': 'De vez em quando ela se abria sozinha e soltava fumaça preta. Depois saíam os dragões, de cinquenta a mais de quatrocentos, dobrados em papel kami, com 9 a 30 centímetros. Eles voavam, brincavam com quem estivesse perto e voltavam depois de duas ou três horas. Às vezes ficava um recado na tampa.' },
        { en: 'The messages told of a peace that was breaking on their side. Twenty came, on foot, then ten, then five, then one. After a war, the last one was a farewell, and the lid now says “Here were dragons”. On 31 December 2015 it opened once more, left an amethyst and a book, and crumbled.', 'pt-BR': 'Os recados contavam de uma paz que se quebrava do lado deles. Vieram vinte, andando, depois dez, cinco e um só. Depois de uma guerra, o último foi uma despedida, e a tampa passou a falar dos dragões no passado. Em 31 de dezembro de 2015 ela abriu mais uma vez, deixou uma ametista e um livro, e se desfez.' },
      ],
      contain: [
        { en: 'It was held in a standard unit, with cameras on during every opening. The dragons were harmless but could not leave the room.', 'pt-BR': 'Ficava numa unidade comum, com câmeras ligadas em cada abertura. Os dragões não faziam mal, mas não podiam sair da sala.' },
        { en: 'It is classed as neutralized. What remains is in the office of the researcher Yoshihiro Takenaka, with three dragons that no longer move.', 'pt-BR': 'Hoje é considerada neutralizada. O que restou está na sala de Yoshihiro Takenaka, da pesquisa, com três dragões que não se mexem mais.' },
      ],
    },
    ours: { en: 'The messages are told in our words. The bright room, the landings on the letters and on your hand, the box that answers a knock, the short waits and the new box at the end are SCPVerse creations. The file tells of wounded dragons after the war, and of worse things in the smoke; here there is folded fire and torn paper. The page read from the last book is ours too.', 'pt-BR': 'Os recados estão contados com as nossas palavras. A sala clara, os pousos nas letras e na sua mão, a caixa que responde às batidas, as esperas curtas e a caixa nova no fim são criação do SCPVerse. A ficha conta de dragões feridos depois da guerra, e de coisas piores que a caixa soltou; aqui saem fogo dobrado e papel rasgado. A página lida no último livro também é nossa.' },
  })
}
