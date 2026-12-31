// SCP-1609: the walled garden, and the four hundred splinters that cover its flower bed. Every splinter has a place, a
// lean and a direction of its own, and the only thing it can say is how much it stands on end. Nothing here knows the
// story: the page moves the numbers.
import { ease, mix, rnd } from '../../views/tapes/kit'
import { Anselmo, drawGate, gateBox } from './anselmo'

type G = CanvasRenderingContext2D
export type Place = 'bed' | 'roof' | 'cloth' | 'chair'
export interface Lay {
  W: number; H: number; phone: boolean; by: number; cx: number; yw: number; wall: number
  y0: number; y1: number; w0: number; w1: number; brick: number
  shed: { x: number; y: number; w: number; h: number }
  door: { x: number; y: number; w: number; h: number }
  man: { x: number; y: number; u: number }
  cloth: { x: number; y: number; w: number; h: number }
  chair: { x: number; y: number; s: number }
  pan: number
}
interface Move { t: number; d: number; x0: number; y0: number; z0: number; s0: number; x1: number; y1: number; z1: number; s1: number; p1: number; w1: number; h: number; jump: boolean }
interface Chip {
  u: number; v: number; n: number; kind: number; len: number; w: number; c: number
  yaw: number; pit: number; x: number; y: number; z: number; s: number; a: number
  /** how it lies when nothing worries it */
  yaw0: number; pit0: number
  f: number; warm: number; oil: number; mv: Move | null
}
export interface Plant { kind: 'dahlia' | 'snap' | 'low'; u: number; v: number; h: number; r: number; col: number; dry: number; bud: number; nod: number; seed: number }
/** date: what is written on the tag beside it. */
export interface Young { u: number; v: number; k: number; date: string; age: number }

const TAU = Math.PI * 2
const span = (k: number, a: number, b: number) => ease((k - a) / (b - a))
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const near = (a: number, b: number, k: number) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k }

// ---------------------------------------------------------------- colours of the splinters: oak, steel, leather, cloth
const OAK = [[214, 160, 94], [178, 118, 60], [146, 92, 44], [231, 188, 124], [120, 74, 36], [196, 138, 78]]
const REST = [[150, 160, 164], [236, 224, 198], [198, 182, 150]]
const tint = new Map<number, [string, string, string]>()
const shades = (c: number, warm: number, oil: number, lit: number): [string, string, string] => {
  const w = Math.round(clamp(warm) * 5)
  const o = Math.round(clamp(oil) * 5)
  const l = Math.round(clamp(lit) * 4)
  const key = c * 1000 + w * 100 + o * 10 + l
  let s = tint.get(key)
  if (!s) {
    const b = c < 6 ? OAK[c] : REST[c - 6]
    const wood = c < 6 ? 1 : 0.25
    const q = b.map((v, i) => {
      let r = mix(v, [236, 128, 46][i], (w / 5) * 0.46 * wood)
      r *= mix(1, [0.84, 0.68, 0.54][i], (o / 5) * wood)
      return r * (0.9 + l * 0.055)
    })
    const f = (m: number, add = 0) => `rgb(${q.map((v) => Math.round(Math.min(255, v * m + add))).join(' ')})`
    s = [f(1), f(0.66), f(1.16, o * 4 + 12)]
    tint.set(key, s)
  }
  return s
}

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}
const HEADS = [
  ['#8e1f33', '#c93a45', '#f07a62'], // coral red
  ['#4b0f2c', '#7c1c42', '#b13f61'], // wine
  ['#c98a6a', '#f2c9a4', '#fff1dc'], // cream
  ['#b3490f', '#ef8a26', '#ffc65c'], // orange
]
/** A dahlia from the front: rings of pointed petals, each ring smaller and darker inside. */
const dahlia = (col: number) => {
  const R = 100
  const c = canvas(R * 2.2, R * 2.2)
  const g = c.getContext('2d')!
  g.translate(R * 1.1, R * 1.1)
  const [dark, mid, tip] = HEADS[col]
  const rings = [[100, 17, 0], [84, 15, 0.2], [66, 13, 0.1], [48, 11, 0.3], [31, 8, 0], [16, 5, 0.3]]
  rings.forEach(([r, n, off], q) => {
    for (let i = 0; i < n; i++) {
      g.save()
      g.rotate(((i + off) / n) * TAU + rnd(i + q * 30) * 0.06)
      const L = r * (0.95 + rnd(i * 3 + q) * 0.06)
      const w = (r * 2.5) / n + 5
      const f = g.createLinearGradient(0, 0, 0, -L)
      f.addColorStop(0, dark)
      f.addColorStop(0.5, mid)
      f.addColorStop(1, tip)
      g.fillStyle = f
      g.strokeStyle = dark
      g.globalAlpha = 1
      g.beginPath()
      g.moveTo(0, 0)
      g.bezierCurveTo(-w, -L * 0.45, -w * 0.8, -L * 0.85, 0, -L)
      g.bezierCurveTo(w * 0.8, -L * 0.85, w, -L * 0.45, 0, 0)
      g.fill()
      g.lineWidth = 1.6
      g.globalAlpha = 0.45
      g.stroke()
      g.beginPath()
      g.moveTo(0, -L * 0.3)
      g.lineTo(0, -L * 0.86)
      g.globalAlpha = 0.3
      g.stroke()
      g.restore()
    }
  })
  return c
}
const SNAP = [['#d99a1f', '#f7cf4a', '#fff0a8'], ['#b4476b', '#ea86a0', '#ffd0d6'], ['#cfc6a8', '#fbf6e6', '#ffffff']]
/** A snapdragon spike, 60 wide and 200 tall, its foot at the bottom. */
const snapdragon = (col: number) => {
  const c = canvas(120, 400)
  const g = c.getContext('2d')!
  g.scale(2, 2)
  const [dark, mid, tip] = SNAP[col]
  g.strokeStyle = '#4d7a3a'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(30, 200)
  g.quadraticCurveTo(28, 100, 30, 8)
  g.stroke()
  for (let i = 0; i < 15; i++) {
    const y = 14 + i * 9.4
    const r = 3 + Math.min(13, i * 1.35)
    const q = i % 2 ? 1 : -1
    const x = 30 + q * r * 0.62
    if (i < 3) {
      g.fillStyle = '#86a651'
      g.beginPath()
      g.ellipse(x, y, r * 0.8, r, 0, 0, 7)
      g.fill()
      continue
    }
    for (const [cc, dx, dy, a, b] of [[dark, 0, 2, 1, 0.86], [mid, -q * 0.1, -2, 0.86, 0.7], [tip, q * 0.2, r * 0.34, 0.6, 0.42], [dark, q * 0.1, r * 0.06, 0.4, 0.12]] as const) {
      g.fillStyle = cc
      g.beginPath()
      g.ellipse(x + dx * r, y + dy, r * a, r * b, q * 0.35, 0, 7)
      g.fill()
    }
  }
  return c
}

export function makeGarden(cv: HTMLCanvasElement, calm: boolean) {
  const g = cv.getContext('2d')!
  const man = new Anselmo()
  const heads = HEADS.map((_, i) => dahlia(i))
  const spikes = SNAP.map((_, i) => snapdragon(i))
  let L = null as unknown as Lay
  let back = canvas(1, 1)
  let front = canvas(1, 1)
  let hedge = canvas(1, 1)
  let dpr = 1
  let t = 0

  const me = {
    /** 0 nothing, 1 every splinter on end */
    fear: 0,
    /** where the frightening thing is, in the picture */
    tool: [0, 0] as [number, number],
    /** it knows what is in the hand and only looks */
    look: 0,
    /** a finger or the mouse passing by with nothing in it */
    idle: null as [number, number] | null,
    wave: 0,
    warm: 0,
    warmAt: [0, 0] as [number, number],
    evening: 0,
    gate: 1,
    pan: 0,
    dip: 0,
    cloth: 0,
    cover: 0,
    hole: null as { u: number; v: number; k: number } | null,
    plants: [
      { kind: 'dahlia', u: -0.9, v: 0.1, h: 1.24, r: 0.3, col: 0, dry: 0, bud: 1, nod: 0, seed: 1 },
      { kind: 'snap', u: -0.7, v: 0.05, h: 1.02, r: 0.22, col: 0, dry: 0, bud: 1, nod: 0, seed: 2 },
      { kind: 'dahlia', u: -0.47, v: 0.03, h: 1.06, r: 0.27, col: 1, dry: 0, bud: 1, nod: 0, seed: 3 },
      { kind: 'snap', u: -0.27, v: 0.08, h: 1.12, r: 0.22, col: 1, dry: 0, bud: 1, nod: 0, seed: 4 },
      { kind: 'snap', u: -0.13, v: 0.03, h: 0.9, r: 0.2, col: 2, dry: 0, bud: 1, nod: 0, seed: 5 },
      { kind: 'dahlia', u: 0.07, v: 0.06, h: 0.8, r: 0.24, col: 3, dry: 0, bud: 0, nod: 0, seed: 6 },
      { kind: 'snap', u: 0.78, v: 0.05, h: 0.92, r: 0.22, col: 1, dry: 0, bud: 1, nod: 0, seed: 7 },
      { kind: 'dahlia', u: 0.93, v: 0.14, h: 1.12, r: 0.3, col: 2, dry: 0, bud: 1, nod: 0, seed: 8 },
      { kind: 'dahlia', u: -0.6, v: 0.44, h: 0.62, r: 0.22, col: 3, dry: 1, bud: 1, nod: 0, seed: 9 },
      { kind: 'dahlia', u: 0.62, v: 0.4, h: 0.6, r: 0.22, col: 0, dry: 1, bud: 1, nod: 0, seed: 10 },
      { kind: 'low', u: -0.93, v: 0.84, h: 0.2, r: 0.2, col: 0, dry: 0, bud: 1, nod: 0, seed: 11 },
      { kind: 'low', u: 0.93, v: 0.86, h: 0.2, r: 0.2, col: 1, dry: 0, bud: 1, nod: 0, seed: 12 },
    ] as Plant[],
    young: [] as Young[],
    man,
    /** the shadow on the wall: how much there is, how much of the chair, and how far it has sat down */
    shade: 0,
    seat: 0,
    sit: 0,
    /** a splinter left on the first hook */
    keep: false,
    get L() { return L },
    get busy() { return chips.some((c) => c.mv) },
    chips: null as unknown as Chip[],
    fit, draw, place, flee, home, hug, part, pour, at, step, oilAt, dry: () => void (wet.length = 0),
    oiled: () => chips.reduce((n, c) => n + (c.oil > 0.6 ? 1 : 0), 0) / chips.length,
    settle: () => chips.forEach((c) => c.mv && land(c, 1)),
  }

  // ------------------------------------------------ the splinters
  const COLS = 30
  const ROWS = 16
  const chips: Chip[] = Array.from({ length: COLS * ROWS }, (_, i) => {
    const q = rnd(i * 7 + 1)
    const kind = q > 0.955 ? 3 : q > 0.925 ? 2 : q > 0.875 ? 1 : 0
    return {
      u: ((i % COLS) + 0.5 + (rnd(i) - 0.5) * 1.1) / COLS * 1.94 - 0.97,
      v: 0.05 + ((Math.floor(i / COLS) + 0.5 + (rnd(i + 500) - 0.5) * 1.1) / ROWS) * 0.92,
      n: i, kind, c: kind ? 5 + kind : Math.floor(rnd(i * 3 + 9) * 6),
      len: kind === 1 ? 0.86 : kind > 1 ? 0.92 : 0.75 + rnd(i + 90) * 0.75, w: kind === 1 ? 0.075 : kind > 1 ? 0.5 : 0.19 + rnd(i + 40) * 0.17,
      yaw: 0, pit: 0, x: 0, y: 0, z: 0, s: 1, a: 1, yaw0: rnd(i + 13) * TAU, pit0: 0.04 + rnd(i + 17) * 0.15, f: 0, warm: 0, oil: 0, mv: null,
    }
  })
  me.chips = chips
  chips.forEach((c) => ((c.yaw = c.yaw0), (c.pit = c.pit0)))
  let where: Place = 'bed'
  let unit = 30
  let pushes: { x: number; y: number; r: number; in: boolean }[] = []

  function at(u: number, v: number): [number, number] {
    return [L.cx + (u * mix(L.w0, L.w1, v)) / 2, mix(L.y0, L.y1, v)]
  }
  /** Where a splinter belongs in the bed, once roots and holes have been taken into account. */
  const bedSpot = (c: Chip): [number, number] => {
    let [x, y] = at(c.u, c.v)
    if (me.cover > 0) x = mix(x, at(mix(-0.96, -0.02, (c.u + 1) / 2), c.v)[0], me.cover), y = mix(y, mix(L.y0, L.y1, 0.36 + c.v * 0.6), me.cover)
    for (const p of pushes) {
      const dx = x - p.x
      const dy = (y - p.y) * 2
      const d = Math.hypot(dx, dy) || 1
      const to = p.in ? (d < p.r * 2.3 ? p.r * (0.3 + (d / (p.r * 2.3)) ** 1.55 * 2) : d) : d < p.r * 1.5 ? p.r * (1 + (d / (p.r * 1.5)) * 0.5) : d
      x = p.x + (dx / d) * to
      y = p.y + ((dy / d) * to) / 2
    }
    const v = clamp((y - L.y0) / (L.y1 - L.y0), 0.03, 0.985)
    const h = (mix(L.w0, L.w1, v) / 2) * 0.975
    return [clamp(x, L.cx - h, L.cx + h), mix(L.y0, L.y1, v)]
  }
  /** x, y, height, size, lean and direction of a splinter in each of the places it can be. */
  const spot = (c: Chip, p: Place): [number, number, number, number, number, number] => {
    const a = rnd(c.n + 71)
    const b = rnd(c.n + 137)
    const e = rnd(c.n + 211)
    const lie = [0.04 + rnd(c.n + 17) * 0.15, rnd(c.n + 13) * TAU]
    if (p === 'bed') return [...bedSpot(c), 0, 1, lie[0], lie[1]] as never
    if (p === 'roof') {
      const q = (a + b - 1) * L.shed.w * 0.34
      const top = (1 - Math.abs(a + b - 1)) * L.shed.w * 0.13
      return [L.shed.x + L.shed.w * 0.5 + q, L.shed.y + e * 5, e * top, 0.46, 0.9 + e * 0.5, q > 0 ? -0.5 + a : Math.PI - 0.5 + a]
    }
    if (p === 'cloth') {
      const r = Math.sqrt(a) * 0.86
      const k = b * TAU
      return [L.cloth.x + Math.cos(k) * r * L.cloth.w * 0.5, L.cloth.y + L.cloth.h * 0.5 + Math.sin(k) * r * L.cloth.h * 0.44, e * 5, 0.96, lie[0], lie[1]]
    }
    // the seat: a block, a back that leans to one side, and half an arm. Only that much of a chair.
    const S = L.chair.s
    const X = L.chair.x
    const Y = L.chair.y
    const i = (c.n * 0.61803) % 1
    // thicker where there is less wood to go round
    const T = L.phone ? 1.5 : 1.35
    const flat = (c.n % 2 ? 0 : Math.PI) + (b - 0.5) * 0.24
    if (i < 0.3) return [X + (a - 0.5) * S * 0.72, Y + e * 3, b * S * 0.42, T, 0.02 + a * 0.1, flat]
    if (i < 0.34) return [X + (a - 0.5) * S * 1.05, Y + 3 + b * 8, 0, 1.05, 0.05, e * TAU]
    if (i < 0.52) return [X + (a - 0.5) * S * 0.74 + S * 0.012, Y - S * (0.03 + b * 0.16), S * 0.37 + e * 4, T, 0.03, flat]
    if (i < 0.89) {
      const col = Math.floor(a * 8)
      const q = (col + 0.5) / 8 - 0.5 + (e - 0.5) * 0.05
      const top = [0.86, 0.98, 1.04, 1.0, 1.05, 0.93, 0.96, 0.74][col]
      const z = mix(0.34, top - (unit * T * c.len) / S * 0.8, b)
      return [X + q * S * 0.72 + (z - 0.36) * S * 0.13, Y - S * 0.2, Math.max(0.34, z) * S, T, 1.47 - Math.abs(e - 0.5) * 0.16, a > 0.5 ? 0.1 : Math.PI]
    }
    // the arm stops halfway
    return i < 0.955 ? [X + S * 0.44 + (a - 0.5) * 7, Y - S * 0.18 + b * S * 0.19, S * 0.6 + e * 7, T, 0.06, Math.PI / 2 + (a - 0.5) * 0.5] : [X + S * 0.44 + (a - 0.5) * 9, Y - S * 0.02 + a * 3, S * (0.02 + b * 0.44), T, 1.45, a * TAU]
  }
  const land = (c: Chip, k: number) => {
    const m = c.mv!
    if (m.jump) {
      if (k < 0.5) c.a = 1 - k * 2
      else [c.x, c.y, c.z, c.s, c.pit, c.yaw] = [m.x1, m.y1, m.z1, m.s1, m.p1, m.w1], (c.a = k * 2 - 1)
    } else {
      const e = ease(k)
      c.x = mix(m.x0, m.x1, e)
      c.y = mix(m.y0, m.y1, e)
      c.z = mix(m.z0, m.z1, e) + Math.sin(Math.PI * k) * m.h
      c.s = mix(m.s0, m.s1, e)
    }
    if (k >= 1) [c.x, c.y, c.z, c.s, c.a] = [m.x1, m.y1, m.z1, m.s1, 1], (c.pit0 = m.p1), (c.yaw0 = m.w1), (c.mv = null)
  }
  /** Sends one splinter somewhere. `how`: hop in an arc, or be there all at once, which is what it can really do. */
  const send = (c: Chip, p: Place, delay: number, d: number, how: 'hop' | 'jump', h = 0) => {
    const [x1, y1, z1, s1, p1, w1] = spot(c, p)
    if (!c.mv && Math.hypot(c.x - x1, c.y - y1) + Math.abs(c.z - z1) < 1.5 && Math.abs(c.s - s1) < 0.02) return
    c.mv = { t: -delay, d: how === 'jump' ? 0.26 : d, x0: c.x, y0: c.y, z0: c.z, s0: c.s, x1, y1, z1, s1, p1, w1, h, jump: how === 'jump' || calm }
  }
  function place(p: Place, how: 'hop' | 'jump' | 'now' = 'hop', secs = 1.6) {
    where = p
    chips.forEach((c) => {
      if (how === 'now') {
        const [x, y, z, s, q, w] = spot(c, p)
        Object.assign(c, { x, y, z, s, pit0: q, yaw0: w, pit: q, yaw: w, a: 1, mv: null })
        return
      }
      const [x1, y1] = spot(c, p)
      const far = Math.hypot(c.x - x1, c.y - y1)
      const late = p === 'roof' ? rnd(c.n) * 0.05 : how === 'jump' ? (Math.floor(rnd(c.n + 3) * 6) / 6) * secs : (0.15 + 0.85 * rnd(c.n + 5)) * secs * 0.62
      send(c, p, late, how === 'hop' ? 0.34 + Math.min(0.5, far / 900) : 0, how, unit * (0.8 + rnd(c.n + 8) * 1.4))
    })
  }
  /** Only those already out of place run back, or closer to a root, or out of a hole. */
  function home(secs = 0.9) {
    chips.forEach((c) => send(c, 'bed', rnd(c.n + 5) * secs, 0.34, 'hop', unit * 0.5))
  }
  function flee(x: number, y: number, r: number) {
    pushes.push({ x, y, r, in: false })
    chips.forEach((c) => send(c, 'bed', Math.hypot(c.x - x, (c.y - y) * 2) / r * 0.1, 0.26, 'hop', unit * 0.8))
    pushes.pop()
  }
  function hug(u: number, v: number, go = true) {
    const [x, y] = at(u, v)
    pushes.push({ x, y, r: unit * 2.1, in: true })
    if (go) home(0.8)
  }
  function part(u: number, v: number) {
    const [x, y] = at(u, v)
    pushes.push({ x, y, r: unit * 1.9, in: false })
    home(0.5)
    return () => {
      pushes = pushes.filter((p) => p.in || Math.hypot(p.x - x, p.y - y) > 2)
    }
  }
  function oilAt(x: number, y: number, r: number): number {
    let n = 0
    for (const c of chips) {
      const d = Math.hypot(c.x - x, (c.y - c.z - y) * 1.3)
      if (d < r && c.oil < 1) (c.oil = Math.min(1, c.oil + 0.34)), n++
    }
    return n
  }

  // ------------------------------------------------ water
  const drops: { x: number; y: number; vx: number; vy: number; to: number }[] = []
  const wet: { x: number; y: number; r: number; k: number }[] = []
  function pour(x: number, y: number, ground: number) {
    for (let i = 0; i < (calm ? 2 : 4); i++) drops.push({ x: x + (Math.random() - 0.5) * 9, y: y + (Math.random() - 0.5) * 8, vx: -60 - Math.random() * 60, vy: 40 + Math.random() * 60, to: ground + (Math.random() - 0.5) * 22 })
    const w = wet[wet.length - 1]
    const gx = x - Math.max(10, (ground - y) * 0.32)
    if (w && Math.hypot(w.x - gx, w.y - ground) < 60) w.r = Math.min(unit * 3.2, w.r + 1.4), (w.k = 1)
    else wet.push({ x: gx, y: ground, r: 10, k: 1 })
  }

  // ------------------------------------------------ what does not move: painted once for each size of window
  function fit(W: number, H: number, by: number) {
    dpr = Math.min(W < 720 ? 2 : 1.75, devicePixelRatio || 1)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    const phone = W < 720
    const wide = Math.min(W, H * 1.9)
    const yw = phone ? H * 0.375 : H * 0.42
    const y0 = phone ? H * 0.45 : H * 0.515
    const y1 = by - (phone ? H * 0.135 : H * 0.115)
    const w1 = phone ? W * 0.95 : Math.min(W * 0.7, H * 1.22)
    const brick = phone ? H * 0.045 : H * 0.055
    const pan = phone ? H * 0.09 : H * 0.12
    const cx = phone ? W / 2 : W * 0.5
    const top = y1 + brick + 8
    L = {
      W, H, phone, by, cx, yw, wall: phone ? 60 : Math.max(84, H * 0.12), y0, y1, w0: w1 * (phone ? 0.86 : 0.83), w1, brick, pan,
      shed: phone ? { x: -W * 0.03, y: yw - H * 0.125, w: W * 0.33, h: H * 0.15 } : { x: cx - wide * 0.43, y: yw - H * 0.17, w: wide * 0.18, h: H * 0.2 },
      door: phone ? { x: W * 0.4, y: yw - H * 0.12, w: 50, h: H * 0.125 } : { x: cx + wide * 0.36, y: yw - H * 0.19, w: H * 0.095, h: H * 0.195 },
      man: phone ? { x: W * 0.79, y: y0 + 4, u: (H * 0.29) / 262 } : { x: cx + w1 * 0.23, y: y0 + 4, u: (H * 0.36) / 262 },
      cloth: { x: cx, y: top, w: w1 * (phone ? 0.9 : 0.74), h: by + pan - top - (phone ? 10 : 16) },
      chair: { x: phone ? W * 0.34 : cx - w1 * 0.22, y: by - (phone ? 12 : 20), s: phone ? Math.min(H * 0.27, W * 0.46) : H * 0.31 },
    }
    // a splinter is as long as it takes to cover the bed
    unit = Math.sqrt(((L.w0 + L.w1) / 2) * (y1 - y0) * 2 / chips.length) * 1.24
    paintBack()
    paintFront()
    if (me.gate < 1) paintHedge()
    pushes = pushes.filter((p) => p.in).map((p) => p)
    chips.forEach((c) => {
      const [x, y, z, s, q, w] = spot(c, where)
      Object.assign(c, { x, y, z, s, pit0: q, yaw0: w, a: 1, mv: null })
    })
  }
  const sheet = (h = L.H) => {
    const c = canvas(L.W * dpr, h * dpr)
    const q = c.getContext('2d')!
    q.scale(dpr, dpr)
    return [c, q] as const
  }
  const leaf = (q: G, x: number, y: number, r: number, a: number, c: string) => {
    q.fillStyle = c
    q.beginPath()
    q.ellipse(x, y, r, r * 0.55, a, 0, 7)
    q.fill()
  }
  const IVY = ['#1f4030', '#274d36', '#30593b', '#1a372b', '#3d6b41', '#557f45']
  function paintBack() {
    const { W, H, yw, wall } = L
    const [c, q] = sheet()
    const s = q.createLinearGradient(0, 0, 0, wall + 30)
    s.addColorStop(0, '#c7dcd6')
    s.addColorStop(0.55, '#f1e5c6')
    s.addColorStop(1, '#f8c98d')
    q.fillStyle = s
    q.fillRect(0, 0, W, H)
    q.fillStyle = 'rgb(255 250 232 / 0.6)'
    for (let i = 0; i < 5; i++) q.beginPath(), q.ellipse(W * (0.1 + i * 0.22), wall * (0.25 + rnd(i) * 0.35), W * 0.09, 3 + rnd(i + 5) * 4, 0, 0, 7), q.fill()
    // the trees of the street
    for (let i = 0; i < W / 34; i++) {
      const x = i * 34 + rnd(i) * 20
      const r = 18 + rnd(i + 20) * 26
      q.fillStyle = ['#7d9a62', '#6b8a5b', '#8ea964'][i % 3]
      q.beginPath()
      q.arc(x, wall + 12, r, 0, 7)
      q.fill()
      q.fillStyle = 'rgb(255 222 140 / 0.4)'
      q.beginPath()
      q.arc(x - r * 0.3, wall + 6 - r * 0.2, r * 0.6, 0, 7)
      q.fill()
    }
    // the wall, more ivy than brick
    q.fillStyle = '#7a4030'
    q.fillRect(0, wall, W, yw - wall)
    for (let r = 0; r * 15 < yw - wall; r++) for (let i = -1; i < W / 38; i++) {
      q.fillStyle = ['#8b4b37', '#7b402f', '#94533c', '#6d3829'][Math.floor(rnd(r * 91 + i) * 4)]
      q.fillRect(i * 38 + (r % 2) * 19, wall + r * 15, 36, 13)
    }
    q.fillStyle = '#dcc596'
    q.fillRect(0, wall - 9, W, 12)
    q.fillStyle = '#a98d5e'
    q.fillRect(0, wall + 1, W, 4)
    const area = W * (yw - wall)
    for (let i = 0; i < area / 62; i++) {
      const x = rnd(i * 1.7) * W
      const k = rnd(i * 2.3 + 4)
      const y = wall - 7 + k * (yw - wall + 6)
      // a few windows of brick near the top
      const hole = Math.sin(x * 0.012 + 1) * Math.cos(y * 0.03 + x * 0.004)
      if (hole > 0.72 && rnd(i + 3) > 0.12) continue
      leaf(q, x, y, 5 + rnd(i + 8) * 6, rnd(i + 11) * 3, IVY[Math.floor(rnd(i + 31) * (k < 0.3 ? 6 : 5))])
    }
    const sun = q.createLinearGradient(0, yw, W, wall)
    sun.addColorStop(0, 'rgb(255 190 90 / 0.24)')
    sun.addColorStop(0.5, 'rgb(255 190 90 / 0.05)')
    sun.addColorStop(1, 'rgb(20 34 40 / 0.18)')
    q.fillStyle = sun
    q.fillRect(0, wall, W, yw - wall)
    shedAt(q)
    doorAt(q)
    // the lawn
    const grass = q.createLinearGradient(0, yw - 6, 0, L.y0 + 40)
    grass.addColorStop(0, '#56803c')
    grass.addColorStop(1, '#8aa64a')
    q.fillStyle = grass
    q.fillRect(0, yw - 4, W, H)
    q.lineCap = 'round'
    for (let i = 0; i < W * 1.6; i++) {
      const y = yw - 5 + Math.pow(rnd(i + 60), 1.6) * (H * 0.5)
      const x = rnd(i * 1.9) * W
      q.strokeStyle = ['#4d7636', '#a3bb55', '#6d9441', '#c0c766'][Math.floor(rnd(i + 77) * 4)]
      q.lineWidth = 1.4
      q.beginPath()
      q.moveTo(x, y)
      q.lineTo(x + (rnd(i) - 0.5) * 6, y - 5 - (y - yw) * 0.04)
      q.stroke()
    }
    q.fillStyle = 'rgb(18 40 28 / 0.34)'
    q.beginPath()
    q.ellipse(W / 2, yw - 2, W * 0.6, 12, 0, 0, 7)
    q.fill()
    back = c
  }
  function shedAt(q: G) {
    const { x, y, w, h } = L.shed
    q.fillStyle = '#7c6245'
    q.fillRect(x + w * 0.07, y + 4, w * 0.86, h)
    const n = Math.round(w / 15)
    for (let i = 0; i < n; i++) {
      q.fillStyle = ['#a38560', '#8f7350', '#b0926b', '#97794f'][Math.floor(rnd(i + 4) * 4)]
      q.fillRect(x + w * 0.07 + (i * w * 0.86) / n, y + 4, (w * 0.86) / n - 1.5, h)
    }
    q.fillStyle = 'rgb(28 18 10 / 0.35)'
    q.fillRect(x + w * 0.07, y + 4, w * 0.86, 12)
    // door and window
    q.fillStyle = '#4b3726'
    q.fillRect(x + w * 0.16, y + h * 0.3, w * 0.28, h)
    q.fillStyle = '#2b2119'
    q.fillRect(x + w * 0.56, y + h * 0.3, w * 0.28, h * 0.3)
    q.fillStyle = '#f0cf86'
    q.fillRect(x + w * 0.585, y + h * 0.33, w * 0.105, h * 0.24)
    q.fillRect(x + w * 0.71, y + h * 0.33, w * 0.105, h * 0.24)
    // a flat felt roof with a lip
    q.fillStyle = '#4d5a58'
    q.beginPath()
    q.moveTo(x - 4, y + 7)
    q.lineTo(x + w * 0.06, y - 9)
    q.lineTo(x + w * 0.94, y - 9)
    q.lineTo(x + w + 4, y + 7)
    q.fill()
    q.fillStyle = '#7f8e88'
    q.fillRect(x - 4, y + 5, w + 8, 6)
  }
  function doorAt(q: G) {
    const { x, y, w, h } = L.door
    const arch = (p: number, c: string) => {
      q.fillStyle = c
      q.beginPath()
      q.moveTo(x - w / 2 - p, y + h)
      q.lineTo(x - w / 2 - p, y + w * 0.4)
      q.quadraticCurveTo(x - w / 2 - p, y - p, x, y - p)
      q.quadraticCurveTo(x + w / 2 + p, y - p, x + w / 2 + p, y + w * 0.4)
      q.lineTo(x + w / 2 + p, y + h)
      q.fill()
    }
    arch(9, '#d3bb8d')
    arch(3, '#6d5638')
    arch(0, '#c2603c')
    q.fillStyle = 'rgb(70 26 14 / 0.5)'
    for (let i = 1; i < 4; i++) q.fillRect(x - w / 2 + (i * w) / 4 - 1, y + w * 0.12, 2, h)
    q.fillStyle = 'rgb(255 214 150 / 0.35)'
    q.fillRect(x - w / 2, y + w * 0.36, 4, h)
    q.fillStyle = '#3a231a'
    q.fillRect(x - w * 0.16, y + h * 0.26, w * 0.32, h * 0.13)
    q.fillStyle = '#f3d79a'
    q.beginPath()
    q.arc(x + w * 0.32, y + h * 0.56, 3.4, 0, 7)
    q.fill()
  }
  function paintFront() {
    const { W, H, y0, y1, w0, w1, cx, brick, pan } = L
    const [c, q] = sheet(H + pan + 4)
    const yb = y1 + brick
    // grass at both sides, and a path of fine gravel in front
    const path = q.createLinearGradient(0, yb - 20, 0, H + pan)
    path.addColorStop(0, '#c9a673')
    path.addColorStop(1, '#e4c892')
    q.fillStyle = path
    q.beginPath()
    q.moveTo(0, yb + 2)
    q.quadraticCurveTo(W * 0.5, yb - 26, W, yb + 2)
    q.lineTo(W, H + pan + 4)
    q.lineTo(0, H + pan + 4)
    q.fill()
    for (let i = 0; i < W * 1.1; i++) {
      const y = yb - 4 + rnd(i + 5) * (H + pan - yb + 4)
      const r = 1.4 + rnd(i + 9) * 3
      const x = rnd(i * 1.3) * W
      q.fillStyle = 'rgb(96 66 34 / 0.32)'
      q.beginPath()
      q.ellipse(x + 1.5, y + 1.6, r, r * 0.6, 0, 0, 7)
      q.fill()
      q.fillStyle = ['#f0dcae', '#b9925e', '#d8bd8c', '#a98a68', '#f7ead0'][Math.floor(rnd(i + 21) * 5)]
      q.beginPath()
      q.ellipse(x, y, r, r * 0.62, 0, 0, 7)
      q.fill()
    }
    const poly = (f: string | CanvasGradient, ...p: number[]) => {
      q.fillStyle = f
      q.beginPath()
      for (let i = 0; i < p.length; i += 2) q.lineTo(p[i], p[i + 1])
      q.fill()
    }
    const e = L.phone ? 6 : 13
    // the shadow the box throws to the right
    poly('rgb(30 34 20 / 0.3)', cx + w0 / 2, y0 + 4, cx + w0 / 2 + 46, y0 + 16, cx + w1 / 2 + 54, yb + 4, cx - w1 / 2, yb + 10, cx - w1 / 2, yb)
    // rim, soil, front
    poly('#c97a55', cx - w0 / 2 - e, y0 - e * 0.7, cx + w0 / 2 + e, y0 - e * 0.7, cx + w1 / 2 + e, y1 + e * 0.5, cx - w1 / 2 - e, y1 + e * 0.5)
    q.strokeStyle = 'rgb(92 40 24 / 0.55)'
    q.lineWidth = 1.4
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
      const v = Math.pow(i / 9, 0.9)
      const x = cx + s * mix(w0, w1, v) / 2
      q.beginPath()
      q.moveTo(x, mix(y0, y1, v))
      q.lineTo(x + s * e, mix(y0, y1, v))
      q.stroke()
    }
    const soil = q.createLinearGradient(0, y0, 0, y1)
    soil.addColorStop(0, '#2a1a10')
    soil.addColorStop(1, '#4a2e1b')
    poly(soil, cx - w0 / 2, y0, cx + w0 / 2, y0, cx + w1 / 2, y1, cx - w1 / 2, y1)
    q.save()
    q.beginPath()
    for (const [x, y] of [[cx - w0 / 2, y0], [cx + w0 / 2, y0], [cx + w1 / 2, y1], [cx - w1 / 2, y1]]) q.lineTo(x, y)
    q.clip()
    for (let i = 0; i < w1 * 1.5; i++) {
      const [x, y] = at(rnd(i * 1.1) * 2 - 1, rnd(i + 45))
      leaf(q, x, y, 2 + rnd(i + 2) * 5, 0, ['#3a2415', '#5c3a22', '#24160d', '#6b4629'][Math.floor(rnd(i + 14) * 4)])
    }
    q.fillStyle = 'rgb(12 6 2 / 0.45)'
    q.fillRect(cx - w1 / 2, y0 - 1, w1, 7)
    poly('rgb(12 6 2 / 0.4)', cx - w0 / 2, y0, cx - w0 / 2 + 9, y0, cx - w1 / 2 + 14, y1, cx - w1 / 2, y1)
    q.restore()
    const bw = L.phone ? 30 : 58
    const rows = 2
    const x0 = cx - w1 / 2 - e
    const x1 = cx + w1 / 2 + e
    poly('#6f3524', x0, y1 + e * 0.5, x1, y1 + e * 0.5, x1, yb, x0, yb)
    for (let r = 0; r < rows; r++) for (let i = -1; i * bw < w1 + e * 2; i++) {
      const h = (brick - e * 0.5) / rows
      const a = Math.max(x0, x0 + i * bw + (r % 2 ? bw / 2 : 0))
      const b = Math.min(x1, x0 + (i + 1) * bw + (r % 2 ? bw / 2 : 0) - 2.5)
      if (b <= a) continue
      q.fillStyle = ['#b5633f', '#a55437', '#c27049', '#99492f'][Math.floor(rnd(i + r * 40 + 7) * 4)]
      q.fillRect(a, y1 + e * 0.5 + r * h, b - a, h - 2)
      q.fillStyle = 'rgb(255 210 140 / 0.22)'
      q.fillRect(a, y1 + e * 0.5 + r * h, b - a, 3)
    }
    // the sun on the front edge
    q.fillStyle = 'rgb(255 222 160 / 0.5)'
    q.fillRect(x0, y1 + e * 0.5 - 2, x1 - x0, 2.5)
    // tufts against the bricks
    for (let i = 0; i < W / 11; i++) {
      const x = rnd(i + 300) * W
      if (rnd(i + 320) > 0.45) continue
      q.lineWidth = 2
      for (let k = 0; k < 5; k++) {
        q.strokeStyle = ['#5f8a3c', '#8bab4b', '#476f33'][k % 3]
        q.beginPath()
        q.moveTo(x + k * 2, yb + 3)
        q.quadraticCurveTo(x + k * 2, yb - 4, x + k * 4 - 6, yb - 7 - rnd(i + k) * 9)
        q.stroke()
      }
    }
    front = c
  }
  function paintHedge() {
    const { W, H } = L
    const b = gateBox(W, H)
    const [c, q] = sheet()
    for (const s of [-1, 1]) {
      const from = s < 0 ? -10 : b.x + b.w + 20
      const to = s < 0 ? b.x - 20 : W + 10
      q.fillStyle = '#1d3b2b'
      q.fillRect(from, b.y + 22, to - from, H)
      const n = ((to - from) * (H - b.y)) / 74
      for (let i = 0; i < n; i++) {
        const y = b.y + 14 + rnd(i * 1.9 + s) * (H - b.y)
        leaf(q, from + rnd(i * 2.7 + s) * (to - from), y, 6 + rnd(i + 8) * 7, rnd(i + 11) * 3, y < b.y + 60 ? ['#6f9a4a', '#8fb25a', '#4f8042'][i % 3] : IVY[Math.floor(rnd(i + 31) * 6)])
      }
    }
    const l = q.createLinearGradient(0, 0, W, H)
    l.addColorStop(0, 'rgb(255 200 110 / 0.16)')
    l.addColorStop(1, 'rgb(16 26 34 / 0.24)')
    q.globalCompositeOperation = 'source-atop'
    q.fillStyle = l
    q.fillRect(0, 0, W, H)
    hedge = c
  }

  // ------------------------------------------------ what moves
  const sway = (i: number) => (calm ? 0 : Math.sin(t * 0.9 + i * 1.7) * 0.022 + Math.sin(t * 2.3 + i) * 0.008)
  const plant = (p: Plant) => {
    const [x, y] = at(p.u, p.v)
    const K = L.phone ? L.H * 0.135 : L.H * 0.16
    const h = p.h * K
    const s = sway(p.seed) + p.nod * (calm ? 0 : Math.sin(t * 7) * 0.05)
    if (p.kind === 'low') {
      for (let i = 0; i < 34; i++) {
        const a = rnd(i + p.seed) * TAU
        const r = Math.sqrt(rnd(i + 50)) * K * 0.36
        leaf(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.4 - rnd(i + 9) * K * 0.16, K * 0.05, a, ['#4d7a3a', '#6c9a45', '#365f30'][i % 3])
      }
      for (let i = 0; i < 17; i++) {
        const a = rnd(i + 80 + p.seed) * TAU
        const r = Math.sqrt(rnd(i + 60)) * K * 0.34
        const [fx, fy] = [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.36 - K * 0.1 - rnd(i + 3) * K * 0.13]
        g.fillStyle = p.col ? ['#fdf4dd', '#f6e2b8'][i % 2] : ['#5b62b8', '#8187d6'][i % 2]
        for (let k = 0; k < 5; k++) g.beginPath(), g.arc(fx + Math.cos(k * 1.257) * K * 0.026, fy + Math.sin(k * 1.257) * K * 0.022, K * 0.024, 0, 7), g.fill()
        g.fillStyle = '#f2b93c'
        g.beginPath()
        g.arc(fx, fy, K * 0.014, 0, 7)
        g.fill()
      }
      return
    }
    // a thirsty stem lets its head hang
    const d = p.dry
    const tx = x + (s * 2.2 + (p.u < 0 ? -1 : 1) * d * 0.42) * h
    const ty = y - h * (1 - d * 0.5)
    const mx = x + s * h * 0.6 - (p.u < 0 ? -1 : 1) * d * h * 0.1
    const my = y - h * 0.66
    g.lineCap = 'round'
    g.strokeStyle = d > 0.5 ? '#7f8a45' : '#48733a'
    g.lineWidth = Math.max(2.5, K * 0.034)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(mx, my - d * h * 0.34, tx, ty)
    g.stroke()
    const n = p.kind === 'snap' ? 8 : 6
    for (let i = 0; i < n; i++) {
      const k = 0.1 + (i / n) * (p.kind === 'snap' ? 0.42 : 0.66)
      const lx = (1 - k) * (1 - k) * x + 2 * k * (1 - k) * mx + k * k * tx
      const ly = (1 - k) * (1 - k) * y + 2 * k * (1 - k) * (my - d * h * 0.34) + k * k * ty
      const q = i % 2 ? 1 : -1
      const ll = K * (p.kind === 'snap' ? 0.2 : 0.29) * (1 - k * 0.4)
      const up = mix(-0.42, 0.55, d) + s * 3
      g.fillStyle = d > 0.5 ? ['#8f9650', '#7b8443'][i % 2] : ['#3f6d37', '#5c8d40', '#4c7b3a'][i % 3]
      g.beginPath()
      g.moveTo(lx, ly)
      g.quadraticCurveTo(lx + q * ll * 0.45, ly + (up - 0.42) * ll, lx + q * ll, ly + up * ll)
      g.quadraticCurveTo(lx + q * ll * 0.5, ly + (up + 0.3) * ll, lx, ly)
      g.fill()
      g.strokeStyle = 'rgb(196 214 120 / 0.4)'
      g.lineWidth = 1.2
      g.beginPath()
      g.moveTo(lx, ly)
      g.quadraticCurveTo(lx + q * ll * 0.5, ly + (up - 0.1) * ll, lx + q * ll * 0.9, ly + up * ll)
      g.stroke()
    }
    g.save()
    g.translate(tx, ty)
    if (p.kind === 'snap') {
      const sh = h * 0.74
      g.rotate(s * 1.4)
      g.drawImage(spikes[p.col], -sh * 0.15, -sh * 0.42, sh * 0.3, sh)
    } else {
      const r = p.r * K * mix(0.34, 1, p.bud) * (L.phone ? 1.02 : 1)
      g.rotate((p.u < 0 ? -1 : 1) * d * 1.1 + s)
      g.scale(1, mix(0.94, 0.7, d))
      if (d > 0.02) g.filter = `saturate(${(1 - d * 0.45).toFixed(2)}) brightness(${(1 - d * 0.12).toFixed(2)})`
      g.drawImage(heads[p.col], -r * 1.1, -r * 1.1, r * 2.2, r * 2.2)
      if (p.bud < 0.9) {
        g.globalAlpha = 1 - p.bud
        for (let i = 0; i < 6; i++) leaf(g, Math.cos(i * 1.05) * r * 0.72, Math.sin(i * 1.05) * r * 0.72, r * 0.62, i * 1.05, i % 2 ? '#5c8d40' : '#48733a')
      }
    }
    g.restore()
  }
  /** What the visitor planted. It grows by real days, and a stick beside it says since when. */
  const young = (p: Young, i: number) => {
    const [x, y] = at(p.u, p.v)
    const K = L.phone ? L.H * 0.135 : L.H * 0.16
    const h = K * mix(0.3, 0.92, clamp(p.age / 9)) * p.k
    if (h < 2) return
    const s = sway(i + 30)
    // the tag: a stick, and a bit of wood with the day on it
    const w = 52
    const sx = x + K * 0.2 + (i % 2 ? 4 : 0)
    const sy = y - K * 0.3
    g.fillStyle = 'rgb(30 16 8 / 0.4)'
    g.fillRect(sx + w / 2 - 2, y - 1, 10, 4)
    g.fillStyle = '#a77c42'
    g.fillRect(sx + w / 2 - 3, sy, 6, y - sy + 3)
    g.fillStyle = '#b98f52'
    g.fillRect(sx, sy - 9, w, 21)
    g.fillStyle = '#f4dfae'
    g.fillRect(sx, sy - 10, w, 19)
    g.fillStyle = '#3a2412'
    g.font = "700 15px 'Courier Prime', monospace"
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(p.date, sx + w / 2, sy + 0.5)
    g.lineCap = 'round'
    g.strokeStyle = '#48733a'
    g.lineWidth = Math.max(2.4, K * 0.03)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + s * h, y - h * 0.6, x + s * h * 2, y - h)
    g.stroke()
    const n = 2 + Math.floor(clamp(p.age / 5) * 5)
    for (let j = 0; j < n; j++) {
      const k = 0.45 + (j / Math.max(1, n - 1)) * 0.5
      const q = j % 2 ? 1 : -1
      const ll = K * 0.23 * (1.1 - (k - 0.45) * 0.7) * Math.min(1, p.k * 1.2)
      g.fillStyle = j % 3 ? '#6fa046' : '#8abb52'
      g.beginPath()
      g.moveTo(x + s * h * k, y - h * k)
      g.quadraticCurveTo(x + q * ll * 0.4, y - h * k - ll * 0.75, x + q * ll, y - h * k - ll * 0.42)
      g.quadraticCurveTo(x + q * ll * 0.6, y - h * k + ll * 0.05, x + s * h * k, y - h * k)
      g.fill()
    }
    if (p.age >= 3) {
      const r = K * mix(0.09, 0.24, clamp((p.age - 3) / 6))
      g.drawImage(heads[(i + 2) % 4], x + s * h * 2 - r * 1.1, y - h - r * 1.1, r * 2.2, r * 2.2)
    }
  }
  const chip = (c: Chip) => {
    const l = c.len * unit * c.s
    const w = Math.max(1.6, c.w * unit * c.s)
    const cp = Math.cos(c.pit)
    const sp = Math.sin(c.pit)
    const dx = l * cp * Math.cos(c.yaw)
    const dg = l * cp * Math.sin(c.yaw) * 0.5
    const h = 0.5 * (1 - sp)
    const ax = c.x - dx * h
    const ay = c.y - c.z - dg * h
    const bx = ax + dx
    const by = ay + dg - l * sp
    const q = Math.hypot(bx - ax, by - ay) || 1
    // seen end on, it is a stub
    const nx = (-(by - ay) / q) * w * 0.5
    const ny = ((bx - ax) / q) * w * 0.5
    if (c.a < 1) g.globalAlpha = Math.max(0, c.a)
    const [body, dark, light] = shades(c.c, c.warm, c.oil, 0.35 + Math.cos(c.yaw + 0.6) * 0.3 + sp * 0.35)
    const shape = (ox: number, oy: number) => {
      g.beginPath()
      g.moveTo(ax + nx + ox, ay + ny + oy)
      if (c.kind === 0) {
        g.lineTo(mix(ax, bx, 0.62) + nx * 1.08 + ox, mix(ay, by, 0.62) + ny * 1.08 + oy)
        g.lineTo(bx + nx * 0.2 + ox, by + ny * 0.2 + oy)
        g.lineTo(mix(ax, bx, 0.8) - nx * 0.3 + ox, mix(ay, by, 0.8) - ny * 0.3 + oy)
        g.lineTo(mix(ax, bx, 0.72) - nx * 0.95 + ox, mix(ay, by, 0.72) - ny * 0.95 + oy)
        g.lineTo(ax - nx * 0.86 + ox, ay - ny * 0.86 + oy)
        g.lineTo(mix(ax, bx, -0.07) + ox, mix(ay, by, -0.07) + oy)
      } else {
        g.lineTo(bx + nx * 0.8 + ox, by + ny * 0.8 + oy)
        g.lineTo(bx - nx * 0.9 + ox, by - ny * 0.9 + oy)
        g.lineTo(ax - nx + ox, ay - ny + oy)
      }
      g.closePath()
    }
    if (c.pit < 0.7 && (c.mv || c.z < unit * 0.6)) {
      g.fillStyle = 'rgb(22 11 4 / 0.42)'
      shape(2 + c.z * 0.16, 2.6 + c.z)
      g.fill()
    }
    if (c.kind === 1) {
      // a furniture nail, with its head
      g.lineCap = 'butt'
      g.strokeStyle = dark
      g.lineWidth = w + 1.2
      g.beginPath()
      g.moveTo(ax, ay)
      g.lineTo(bx, by)
      g.stroke()
      g.strokeStyle = light
      g.lineWidth = w * 0.7
      g.stroke()
      g.fillStyle = body
      g.beginPath()
      g.ellipse(bx, by, w * 1.7, w * 1.1, 0, 0, 7)
      g.fill()
    } else {
      g.fillStyle = body
      shape(0, 0)
      g.fill()
      g.fillStyle = dark
      g.beginPath()
      g.moveTo(ax - nx * 0.86, ay - ny * 0.86)
      g.lineTo(mix(ax, bx, 0.72) - nx * 0.95, mix(ay, by, 0.72) - ny * 0.95)
      g.lineTo(mix(ax, bx, 0.7) - nx * 0.4, mix(ay, by, 0.7) - ny * 0.4)
      g.lineTo(ax - nx * 0.3, ay - ny * 0.3)
      g.fill()
      g.strokeStyle = light
      g.lineWidth = Math.max(0.8, w * 0.13)
      g.beginPath()
      g.moveTo(mix(ax, bx, 0.06) + nx * 0.62, mix(ay, by, 0.06) + ny * 0.62)
      g.lineTo(mix(ax, bx, 0.66) + nx * 0.66, mix(ay, by, 0.66) + ny * 0.66)
      g.stroke()
    }
    if (c.a < 1) g.globalAlpha = 1
  }
  function step(dt: number) {
    t += dt
    man.step(dt, calm)
    const [tx, ty] = me.tool
    const R = L.w1 * 0.5
    const e = (k: number) => (calm ? 1 : 1 - Math.exp(-dt * k))
    for (const c of chips) {
      if (c.mv) {
        c.mv.t += dt
        if (c.mv.t > 0) land(c, Math.min(1, c.mv.t / c.mv.d))
      }
      const d = Math.hypot(c.x - tx, (c.y - ty) * 1.5) / R
      let goal = me.fear > 0 ? clamp(me.fear * 1.75 - d * 0.62) * clamp(1.3 - d * 0.55) : 0
      if (me.look > 0) goal = Math.max(goal, 0.13 * me.look * clamp(1.4 - d))
      if (me.idle && where === 'bed') goal = Math.max(goal, 0.24 * clamp(1 - Math.hypot(c.x - me.idle[0], (c.y - me.idle[1]) * 1.8) / (unit * 5)))
      // the sound comes from the right: the waves run to the left
      const wv = me.wave > 0 ? me.wave * (calm ? 0.45 : 0.24 + 0.62 * Math.pow(Math.max(0, Math.sin(c.x * (9 / L.w1) + t * 3.6)), 2)) : 0
      if (calm) goal = goal > 0.6 ? 1 : goal > 0.2 ? 0.45 : goal > 0.05 ? 0.13 : 0
      c.f += (goal - c.f) * e(goal > c.f ? 13 : 6)
      const lift = Math.max(c.f, wv)
      const p1 = c.mv && !c.mv.jump && c.mv.t > 0 ? c.pit0 + Math.sin(c.mv.t * 11 + c.n) * 0.5 : c.pit0 + lift * (1.24 - c.pit0)
      c.pit += (p1 - c.pit) * e(calm ? 5 : 16)
      let w1 = c.yaw0
      if (wv > c.f) w1 = near(c.yaw0, Math.PI + (rnd(c.n) - 0.5) * 0.5, clamp(wv * 2.2))
      else if (c.f > 0.04) w1 = near(c.yaw0, Math.atan2((ty - c.y) * 2 + 60, tx - c.x), clamp(c.f * 2.4))
      c.yaw = near(c.yaw, w1, e(8))
      if (!calm && c.f > 0.62) c.yaw += Math.sin(t * 24 + c.n) * 0.03 * c.f
      const hot = me.warm > 0 ? me.warm * clamp(1.5 - Math.hypot(c.x - me.warmAt[0], (c.y - me.warmAt[1]) * 1.8) / (L.w1 * 0.5 * (0.3 + me.warm))) : 0
      c.warm += (hot - c.warm) * e(3)
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i]
      d.vy += 900 * dt
      d.x += d.vx * dt
      d.y += d.vy * dt
      if (d.y > d.to) drops.splice(i, 1)
    }
    for (const w of wet) w.k = Math.max(0, w.k - dt / 14)
  }
  const cloth = (x0: number, y0: number, x1: number, y1: number, k: number, lumps: boolean) => {
    const mx = (x0 + x1) / 2
    const my = (y0 + y1) / 2
    const P = (u: number, v: number): [number, number] => {
      const sq = L.phone ? 0.03 : 0.06
      const xx = mix(x0 + (x1 - x0) * sq * (1 - v), x1 - (x1 - x0) * sq * (1 - v), u)
      const edge = Math.sin(u * 21 + v * 9) * 2.6 + Math.sin(v * 13 + u * 5) * 2.6
      const up = lumps ? Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * (12 + Math.sin(u * 17 + v * 11 + (calm ? 0 : t * 5 * me.wave)) * 7) : 0
      return [mix(mx, xx + edge, k), mix(my, mix(y0, y1, v) + edge * 0.6 - up, k)]
    }
    const ring = (dy: number) => {
      g.beginPath()
      for (let i = 0; i <= 20; i++) g.lineTo(P(i / 20, 0)[0], P(i / 20, 0)[1] + dy)
      for (let i = 0; i <= 12; i++) g.lineTo(P(1, i / 12)[0], P(1, i / 12)[1] + dy)
      for (let i = 20; i >= 0; i--) g.lineTo(P(i / 20, 1)[0], P(i / 20, 1)[1] + dy)
      for (let i = 12; i >= 0; i--) g.lineTo(P(0, i / 12)[0], P(0, i / 12)[1] + dy)
      g.closePath()
    }
    g.fillStyle = 'rgb(40 24 10 / 0.35)'
    ring(5)
    g.fill()
    const f = g.createLinearGradient(x0, y0, x1, y1)
    f.addColorStop(0, '#fbf3da')
    f.addColorStop(0.6, '#eadcb8')
    f.addColorStop(1, '#d3c196')
    g.fillStyle = f
    ring(0)
    g.fill()
    g.save()
    g.clip()
    g.lineCap = 'butt'
    for (const [v, c, w] of [[0.09, '#c4583d', 5], [0.15, '#c4583d', 2], [0.91, '#c4583d', 5], [0.85, '#c4583d', 2]] as const) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      for (let i = 0; i <= 20; i++) g.lineTo(...P(i / 20, v))
      g.stroke()
    }
    // the creases it was folded by
    g.strokeStyle = 'rgb(120 92 50 / 0.24)'
    g.lineWidth = 2.5
    for (const u of [0.25, 0.5, 0.75]) {
      g.beginPath()
      for (let i = 0; i <= 12; i++) g.lineTo(...P(u, i / 12))
      g.stroke()
    }
    g.beginPath()
    for (let i = 0; i <= 20; i++) g.lineTo(...P(i / 20, 0.5))
    g.stroke()
    if (lumps) for (let i = 0; i < 26; i++) {
      const [px, py] = P(0.1 + rnd(i) * 0.8, 0.2 + rnd(i + 40) * 0.64)
      g.fillStyle = i % 2 ? 'rgb(255 252 236 / 0.5)' : 'rgb(116 88 48 / 0.2)'
      g.beginPath()
      g.ellipse(px, py, unit * 0.7, unit * 0.22, rnd(i + 9) * 3, 0, 7)
      g.fill()
    }
    g.restore()
  }
  /** On the wall the chair is whole again: a back, a seat, an arm. A person stands beside it, and then sits. */
  const shadow = () => {
    const S = (L.yw - L.wall) * (L.phone ? 0.86 : 0.78)
    const x = L.phone ? L.W * 0.37 : L.cx - L.w1 * 0.06
    const y = L.yw + (L.phone ? 12 : 22)
    const c = me.seat
    const s = ease(me.sit)
    // the last of the sun lands on the wall, in one patch, and everything in front of it is cut out of that
    g.save()
    g.beginPath()
    g.rect(0, L.wall + 5, L.W, L.yw - L.wall - 8)
    g.clip()
    g.globalCompositeOperation = 'screen'
    g.translate(x + S * 0.12, y - S * 0.55)
    g.scale(1.45, 1)
    const p = g.createRadialGradient(0, 0, S * 0.1, 0, 0, S * 1.05)
    p.addColorStop(0, `rgb(255 158 62 / ${0.72 * me.shade})`)
    p.addColorStop(0.55, `rgb(246 136 54 / ${0.5 * me.shade})`)
    p.addColorStop(1, 'rgb(240 120 50 / 0)')
    g.fillStyle = p
    g.fillRect(-S * 1.1, -S * 1.1, S * 2.2, S * 2.2)
    g.restore()
    g.save()
    g.translate(x, y)
    g.scale(S / 100, S / 100)
    g.lineCap = g.lineJoin = 'round'
    const [l, h] = [canvasShade.getContext('2d')!, canvasShade]
    // drawn whole on its own sheet first, so that the body and the chair make one shadow
    h.width = 360
    h.height = 300
    l.scale(2, 2)
    l.translate(70, 128)
    l.lineCap = l.lineJoin = 'round'
    l.fillStyle = l.strokeStyle = '#1b1a2c'
    const line = (w: number, ...p: number[]) => { l.lineWidth = w; l.beginPath(); for (let i = 0; i < p.length; i += 2) l.lineTo(p[i], p[i + 1]); l.stroke() }
    if (c > 0.01) {
      l.globalAlpha = c
      line(6, -19, 0, -17, -40)
      line(6, 23, 0, 22, -40)
      line(9, -18, -40, 25, -40)
      l.beginPath()
      l.moveTo(-14, -38)
      l.bezierCurveTo(-18, -62, -24, -78, -26, -96)
      l.quadraticCurveTo(-24, -104, -16, -102)
      l.bezierCurveTo(-9, -84, -6, -60, -4, -38)
      l.fill()
      line(5, -17, -61, 16, -60, 20, -56)
      line(4.5, 15, -58, 16, -40)
      l.globalAlpha = 1
    }
    const J = (a: number, b: number) => mix(a, b, s)
    const hipX = J(38, -1)
    const hipY = J(-51, -46)
    const top = J(-86, -80)
    line(7.5, hipX - J(3, 0), hipY, J(33.5, 25), J(-26, -45), J(33, 27), J(0, -3), J(37, 34), J(0, -2))
    line(7.5, hipX + J(3, 0), hipY, J(42.5, 21), J(-26, -45), J(43, 21), J(0, -3), J(48, 28), J(0, -2))
    // shoulders, and a back that narrows to the belt
    l.beginPath()
    l.moveTo(hipX - 7, hipY + 2)
    l.lineTo(hipX + 7, hipY + 2)
    l.lineTo(hipX + J(10.5, 4), top + 10)
    l.quadraticCurveTo(hipX + J(9, 2), top + 2, hipX + J(3, -2), top + 1)
    l.lineTo(hipX + J(-3, -7), top + 1)
    l.quadraticCurveTo(hipX + J(-9, -12), top + 2, hipX + J(-10.5, -13), top + 10)
    l.fill()
    line(5.5, hipX + J(0, -4), top + 3, hipX + J(0, -4), top - 6)
    if (s < 0.98) line(5.5, hipX - 9, top + 9, J(hipX - 12, hipX - 6), J(-66, -60), J(hipX - 11, hipX), J(-47, -58))
    line(5.5, hipX + J(9, -4), top + J(9, 7), J(50, 7), J(-66, -60), J(49, 21), J(-47, -61))
    l.beginPath()
    l.ellipse(hipX + J(1, -4), top - 12, 7.6, 9.2, 0, 0, 7)
    l.fill()
    g.globalAlpha = me.shade * 0.8
    g.drawImage(h, -70, -128, 180, 150)
    g.restore()
  }
  const canvasShade = canvas(360, 300)

  function draw() {
    const { W, H, y1 } = L
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const e = me.evening
    g.save()
    // the bed comes a little closer when somebody sits
    const z = 1 + me.dip * 0.05
    g.translate(W / 2, H * 0.55)
    g.scale(z, z)
    g.translate(-W / 2, -H * 0.55 - me.dip * H * 0.012)
    const pan = me.pan * L.pan
    g.drawImage(back, 0, -pan, W, H)
    if (me.shade > 0.01) g.save(), g.translate(0, -pan), shadow(), g.restore()
    g.translate(0, -pan)
    man.draw(g, L.man.x, L.man.y, L.man.u, calm)
    g.drawImage(front, 0, 0, W, H + L.pan + 4)
    for (const w of wet) {
      if (w.k <= 0.01) continue
      g.fillStyle = `rgb(16 8 3 / ${(0.55 * w.k).toFixed(3)})`
      g.beginPath()
      g.ellipse(w.x, w.y, w.r, w.r * 0.46, 0, 0, 7)
      g.fill()
    }
    if (me.hole && me.hole.k > 0.01) {
      const [x, y] = at(me.hole.u, me.hole.v)
      const r = unit * 1.05 * me.hole.k
      g.fillStyle = '#6b4629'
      g.beginPath()
      g.ellipse(x, y + 2, r * 1.4, r * 0.72, 0, 0, 7)
      g.fill()
      g.fillStyle = '#170d06'
      g.beginPath()
      g.ellipse(x, y, r, r * 0.46, 0, 0, 7)
      g.fill()
    }
    if (me.cloth > 0.01) cloth(L.cloth.x - L.cloth.w / 2, L.cloth.y, L.cloth.x + L.cloth.w / 2, L.cloth.y + L.cloth.h, me.cloth, false)
    // whatever is further away is painted first
    chips.sort((a, b) => a.y - b.y || a.z - b.z)
    const tall = [...me.plants.map((p) => ({ y: at(p.u, p.v)[1], f: () => plant(p) })), ...me.young.map((p, i) => ({ y: at(p.u, p.v)[1], f: () => young(p, i) }))].sort((a, b) => a.y - b.y)
    let n = 0
    const under = me.cover > 0.4
    for (const c of chips) {
      while (n < tall.length && tall[n].y <= c.y) tall[n++].f()
      if (!under) chip(c)
    }
    while (n < tall.length) tall[n++].f()
    if (me.cover > 0.01) {
      if (!under) g.globalAlpha = 1
      const [ax, ay] = at(-1, 0.3)
      const [bx] = at(0.04, 1)
      cloth(Math.max(4, ax - 8), ay, bx, y1 + 4, me.cover, true)
    }
    g.fillStyle = '#d9f0f2'
    for (const d of drops) {
      g.beginPath()
      g.ellipse(d.x, d.y, 1.7, 5, 0.16, 0, 7)
      g.fill()
    }
    g.restore()
    // the light of the hour
    if (e > 0.01) {
      g.globalCompositeOperation = 'multiply'
      const m = g.createLinearGradient(0, 0, W * 0.3, H)
      const q = (r: number, gg: number, b: number) => `rgb(${Math.round(mix(255, r, e))} ${Math.round(mix(255, gg, e))} ${Math.round(mix(255, b, e))})`
      m.addColorStop(0, q(240, 196, 200))
      m.addColorStop(0.45, q(196, 172, 196))
      m.addColorStop(1, q(226, 188, 168))
      g.fillStyle = m
      g.fillRect(0, 0, W, H)
      g.globalCompositeOperation = 'screen'
      const s = g.createRadialGradient(W * 0.05, H * 0.8, 10, W * 0.05, H * 0.8, Math.max(W, H) * 0.95)
      s.addColorStop(0, `rgb(255 138 40 / ${0.2 * e})`)
      s.addColorStop(1, 'rgb(255 138 40 / 0)')
      g.fillStyle = s
      g.fillRect(0, 0, W, H)
      // the lamp in the shed
      const lx = L.shed.x + L.shed.w * 0.7
      const ly = L.shed.y + L.shed.h * 0.45 - me.pan * L.pan
      const lr = L.shed.w * 0.9
      const lg = g.createRadialGradient(lx, ly, 2, lx, ly, lr)
      lg.addColorStop(0, `rgb(255 206 110 / ${0.4 * span(e, 0.4, 1)})`)
      lg.addColorStop(1, 'rgb(255 190 90 / 0)')
      g.fillStyle = lg
      g.fillRect(lx - lr, ly - lr, lr * 2, lr * 2)
      g.globalCompositeOperation = 'source-over'
    }
    if (me.gate < 0.995) {
      const k = me.gate
      g.save()
      const zz = calm ? 1 : 1 + ease(span(k, 0.25, 1)) * 0.5
      g.globalAlpha = 1 - span(k, calm ? 0 : 0.55, 1)
      g.translate(W / 2, H * 0.42)
      g.scale(zz, zz)
      g.translate(-W / 2, -H * 0.42)
      drawGate(g, W, H, ease(clamp(k * 1.25)), hedge)
      g.restore()
    }
  }
  return me
}
export type Garden = ReturnType<typeof makeGarden>
