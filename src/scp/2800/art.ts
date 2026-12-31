// The people and plants of SCP-2800, drawn like a comic: thick ink, flat colour, printed dots. One unit is one
// centimetre, so his spines are the two or three centimetres of the file. Origin of a person: the floor between the feet.
export type G = CanvasRenderingContext2D
export type V = [number, number]
export const INK = '#17303a'
export const SKIN = '#f3c6a3'
const SKIND = '#d99c79'
const SHIRT = '#eef0e2'
const TROU = '#2c5f86'
export const GREEN = '#2f8a5b'
export const ROSE = '#dc3f6b'
const HAIR = '#6b3d22'

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x) }

const tiles = new Map<string, HTMLCanvasElement>()
/** Printed dots. `s` is the distance between them, in the units of now. */
export function dots(g: G, c: string, s = 5, r = 0.3): CanvasPattern {
  const key = `${c}${r}`
  let t = tiles.get(key)
  if (!t) {
    t = document.createElement('canvas')
    t.width = t.height = 32
    const q = t.getContext('2d')!
    q.fillStyle = c
    for (const [x, y] of [[8, 8], [24, 24]]) q.beginPath(), q.arc(x, y, 32 * r * 0.62, 0, 7), q.fill()
    tiles.set(key, t)
  }
  const p = g.createPattern(t, 'repeat')!
  p.setTransform(new DOMMatrix().scale(s / 16))
  return p
}
/** Fill and ink one outline. */
export function shape(g: G, d: string | Path2D, f: string | CanvasPattern | null, w = 2, ink = INK) {
  const p = typeof d === 'string' ? path(d) : d
  if (f) (g.fillStyle = f), g.fill(p)
  if (w) (g.strokeStyle = ink), (g.lineWidth = w), (g.lineJoin = g.lineCap = 'round'), g.stroke(p)
}
const paths = new Map<string, Path2D>()
const path = (d: string) => { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p }
export function line(g: G, p: V[], c: string, w: number) {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)))
  g.stroke()
}
export function blob(g: G, x: number, y: number, rx: number, ry: number, f: string, w = 0, rot = 0) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, rot, 0, 7)
  g.fillStyle = f
  g.fill()
  if (w) (g.strokeStyle = INK), (g.lineWidth = w), g.stroke()
}

// ------------------------------------------------------------------ Daniel
export interface Pose {
  /** Body raised (tiptoe) or lowered. */
  up: number
  /** 0 standing straight, 1 with the shoulders down. */
  slump: number
  walk: number
  stride: number
  /** The working hand, from the feet, already on his side of the mirror. */
  hand: V
  other: V
  /** Spines out: on the working arm, and everywhere. */
  arm: number
  all: number
  look: V
  mouth: 'smile' | 'grin' | 'flat' | 'open' | 'soft'
  /** 1 open, 0 closed */
  lids: number
  /** 0 pushed up on the forehead, 1 over the eyes */
  mask: number
  back: boolean
  /** Arms like the branches of a saguaro. */
  cactus: number
}
export const SH: V = [19.5, -147]
const UP = 38
const LOW = 43
export const REACH = UP + LOW - 1

function elbow(s: V, t: V, side: number, wish = 0): [V, V] {
  const dx = t[0] - s[0]
  const dy = t[1] - s[1]
  const d = clamp(Math.hypot(dx, dy), 8, REACH)
  const a = Math.atan2(dy, dx)
  const end: V = [s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d]
  const b = Math.acos(clamp((UP * UP + d * d - LOW * LOW) / (2 * UP * d), -1, 1))
  const one: V = [s[0] + Math.cos(a + b) * UP, s[1] + Math.sin(a + b) * UP]
  const two: V = [s[0] + Math.cos(a - b) * UP, s[1] + Math.sin(a - b) * UP]
  const v = (q: V) => q[0] * side * (0.55 + wish) + q[1] * (1 - wish)
  return [v(one) > v(two) ? one : two, end]
}
const shoulders = (p: Pose, side: number): V => [side * (SH[0] - p.slump * 1.5), SH[1] - p.up + p.slump * 5]
const joints = (p: Pose, side: number): [V, V, V] => {
  const s = shoulders(p, side)
  const [e, h] = elbow(s, side > 0 ? p.hand : p.other, side, p.cactus)
  return [s, e, h]
}

export interface Spine { x: number; y: number; a: number; l: number }
/** The spines of one arm, elbow to fingers and up to the sleeve. */
export function armSpines(p: Pose, side = 1): Spine[] {
  const [s, e, h] = joints(p, side)
  const out: Spine[] = []
  const run = (a: V, b: V, from: number, to: number, n: number, w: number, seed: number) => {
    const an = Math.atan2(b[1] - a[1], b[0] - a[0])
    for (let i = 0; i < n; i++) for (const q of [-1, 0, 1]) {
      const t = from + ((to - from) * (i + (q ? 0.2 : 0.7) + rnd(seed + i * 3 + q) * 0.25)) / n
      const off = q * w * (q ? 1 : 0) + (q ? 0 : (rnd(i + seed) - 0.5) * w)
      out.push({ x: lerp(a[0], b[0], t) - Math.sin(an) * off, y: lerp(a[1], b[1], t) + Math.cos(an) * off, a: q ? an + q * 1.35 + (rnd(seed + i + q) - 0.5) * 0.4 : an - 0.6 - rnd(i + seed), l: 4.6 })
    }
  }
  run(s, e, 0.4, 1, 5, 5.2, 11 + side)
  run(e, h, 0, 0.84, 7, 4.6, 41 + side)
  for (let i = 0; i < 6; i++) { const a = Math.atan2(h[1] - e[1], h[0] - e[0]) + (i - 2.5) * 0.52; out.push({ x: h[0] + Math.cos(a) * 5, y: h[1] + Math.sin(a) * 5, a, l: 4.4 }) }
  return out
}
/** Everywhere else, shirt and trousers included. */
export function bodySpines(p: Pose): Spine[] {
  const out: Spine[] = []
  const y0 = -p.up
  const add = (x: number, y: number, a: number, i: number) => out.push({ x, y: y + (y < -20 ? y0 : 0), a: a + (rnd(i) - 0.5) * 0.5, l: 4.8 })
  for (let i = 0; i < 11; i++) for (const q of [-1, 1]) {
    add(q * lerp(20, 16, i / 10), -138 + i * 4.6, q > 0 ? 0.1 : Math.PI - 0.1, i * 2 + q)
    add(q * lerp(18, 20, i / 10), -86 + i * 7, q > 0 ? 0 : Math.PI, i * 5 + q)
  }
  for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.02 + (i / 12) * 0.96); out.push({ x: Math.cos(a) * 14, y: -171 + y0 + Math.sin(a) * 16, a, l: 4.6 }) }
  for (let i = 0; i < 26; i++) add((rnd(i * 7) - 0.5) * 30, -140 + rnd(i * 13) * 46, -Math.PI / 2 + (rnd(i) - 0.5) * 2.4, i)
  for (let i = 0; i < 18; i++) add((i % 2 ? 1 : -1) * (5 + rnd(i * 5) * 10), -82 + rnd(i * 11) * 66, -Math.PI / 2 + (rnd(i) - 0.5) * 2, i + 50)
  return out
}
export function drawSpines(g: G, list: Spine[], k: number, c = INK) {
  if (k <= 0.02) return
  g.strokeStyle = c
  g.lineWidth = 0.95
  g.lineCap = 'round'
  g.beginPath()
  for (const s of list) {
    g.moveTo(s.x, s.y)
    g.lineTo(s.x + Math.cos(s.a) * s.l * k, s.y + Math.sin(s.a) * s.l * k)
  }
  g.stroke()
}

function hand(g: G, e: V, h: V, side: number, closed = false) {
  g.save()
  g.translate(...h)
  g.rotate(Math.atan2(h[1] - e[1], h[0] - e[0]))
  g.scale(1, side)
  const f: [V, V][] = closed ? [[[1, -3.4], [4.4, -3]], [[1, -1], [5, -0.8]], [[1, 1.4], [5, 1.4]], [[1, 3.4], [4.2, 3.4]]] : [[[2, -3.6], [9.4, -6]], [[3, -1.3], [11.4, -1.9]], [[3, 1.1], [11, 2]], [[2, 3.3], [8.8, 5.4]]]
  const th: V[] = [[-3, -3], [1.6, -8.6]]
  for (const [c, w] of [[INK, 5.2], [SKIN, 2.9]] as const) {
    if (c === INK) blob(g, 0, 0, 6.6, 6, INK)
    for (const q of f) line(g, q, c, w)
    line(g, th, c, w)
    if (c === SKIN) blob(g, -0.4, 0, 5.4, 4.8, SKIN)
  }
  g.restore()
}
function arm(g: G, p: Pose, side: number) {
  const [s, e, h] = joints(p, side)
  const k = LOW - 7
  const w: V = [e[0] + ((h[0] - e[0]) * k) / LOW, e[1] + ((h[1] - e[1]) * k) / LOW]
  hand(g, e, h, side)
  line(g, [s, e, w], INK, 13)
  line(g, [s, e, w], SKIND, 10)
  line(g, [[s[0] - 0.9, s[1] - 1.1], [e[0] - 0.9, e[1] - 1.1], [w[0] - 0.6, w[1] - 0.8]], SKIN, 7.6)
  const c: V = [lerp(s[0], e[0], 0.42), lerp(s[1], e[1], 0.42)]
  line(g, [s, c], INK, 18)
  line(g, [s, c], SHIRT, 14.4)
}

function head(g: G, p: Pose) {
  const lx = p.back ? 0 : p.look[0]
  const ly = p.look[1]
  g.save()
  g.translate(lx * 2, -168 - p.up + p.slump * 8)
  g.rotate(lx * 0.07 + p.slump * 0.08)
  // neck and ears
  shape(g, 'M-6 8V24H6V8z', SKIND, 2)
  if (p.back) {
    blob(g, -13, 1, 3, 4.4, SKIN, 1.8)
    blob(g, 13, 1, 3, 4.4, SKIN, 1.8)
    shape(g, 'M-12.500 2C-16 -16 -8 -23 1 -22C11 -23 16 -14 12.500 2C11 10 7 13 0 13C-7 13 -11 10 -12.500 2z', HAIR, 2.2)
    shape(g, 'M-6 -20q-2 9 -1 14M1 -21q1 8 0 15M7 -18q2 7 0 13M-7 11q1 -4 0 -7M3 12q1 -4 0 -7', null, 1.2)
    // the ribbon of the mask
    shape(g, 'M-13 -2Q0 2 13 -2', null, 4.6)
    shape(g, 'M-13 -2Q0 2 13 -2M-1 0l-5 9M1 0l4 10', null, 2.4, GREEN)
    g.restore()
    return
  }
  blob(g, -13 + lx, 1, 3, 4.4, SKIN, 1.8)
  blob(g, 13 + lx, 1, 3, 4.4, SKIN, 1.8)
  shape(g, 'M-12.500 -8C-13 4 -11 12 -5 16Q0 18.500 5 16C11 12 13 4 12.500 -8C11 -20 -11 -20 -12.500 -8z', SKIN, 2.2)
  g.save()
  g.translate(lx * 3.2, ly * 2)
  // stubble, freckles
  g.fillStyle = 'rgb(150 92 58 / 0.55)'
  for (const [x, y] of [[-8, 5], [-6, 6.6], [-9, 7.4], [8, 5], [6, 6.6], [9, 7.2]]) g.beginPath(), g.arc(x, y, 0.62, 0, 7), g.fill()
  const eye = (x: number) => {
    if (p.lids < 0.25) return shape(g, `M${x - 3.2} 0.500Q${x} 2.400 ${x + 3.2} 0.500`, null, 1.7)
    blob(g, x, 0, 3.7, 4.1 * p.lids, '#ffffff', 1.3)
    g.save()
    g.beginPath()
    g.ellipse(x, 0, 3.4, 3.8 * p.lids, 0, 0, 7)
    g.clip()
    blob(g, x + lx * 1.5, ly * 1.6, 2.2, 2.5, '#2f9a55')
    blob(g, x + lx * 1.5, ly * 1.6, 1.1, 1.3, INK)
    g.restore()
  }
  const my = lerp(-13.5, 0, p.mask)
  const felt = () => {
    g.save()
    g.translate(0, my)
    shape(g, 'M-13.500 -4C-8 -8 -4 -5.500 0 -4C4 -5.500 8 -8 13.500 -4C13 4 9 7 5.500 6C2.500 5 1.500 2.500 0 2.500C-1.500 2.500 -2.500 5 -5.500 6C-9 7 -13 4 -13.500 -4z', GREEN, 1.8)
    for (const x of [-5.4, 5.4]) blob(g, x, 0, 3.6, 3.7, p.mask > 0.6 ? '#fff' : HAIR, 1.2)
    g.restore()
  }
  if (p.mask > 0.6) felt()
  eye(-5.4)
  eye(5.4)
  // brows sit above the felt when it is down
  const b = p.slump > 0.4 ? 1.6 : p.mouth === 'soft' ? 1.4 : -0.6
  shape(g, `M-9 ${-7.4 + b}Q-6 ${-9.2} -2.600 ${-7.6 - b}M9 ${-7.4 + b}Q6 ${-9.2} 2.600 ${-7.6 - b}`, null, 1.9, p.mask > 0.6 ? INK : HAIR)
  shape(g, 'M-0.600 2Q2.400 5.600 -1 6.200', null, 1.4)
  if (p.mouth === 'grin') shape(g, 'M-6 9Q0 11 6 9Q5 15.500 0 15.500Q-5 15.500 -6 9z', '#ffffff', 1.6)
  else if (p.mouth === 'open') shape(g, 'M-3.600 10Q0 8.600 3.600 10Q3 14.500 0 14.500Q-3 14.500 -3.600 10z', '#8e2f3c', 1.6)
  else shape(g, p.mouth === 'flat' ? 'M-3.600 11.500H3.400' : p.mouth === 'soft' ? 'M-4.500 10.500Q0 13.800 4.500 10.500' : 'M-5.500 9.800Q0 14.800 6 9.400', null, 1.7)
  g.restore()
  // hair falls over the edge of whatever is on the forehead
  shape(g, 'M-13 -5C-17 -17 -9 -25 0 -23C3 -27 14 -24 14 -15Q15 -9 12.500 -5Q12 -11 8 -13Q9 -9 5 -12.500Q0 -11 -1 -14Q-4 -9.500 -8 -11.500Q-12 -10 -13 -5z', HAIR, 2.2)
  if (p.mask <= 0.6) g.save(), g.translate(lx * 3.2, 0), g.rotate(-0.06), felt(), g.restore()
  g.restore()
}

/** `stuck`: what hangs on his back, drawn in the units of the body. */
export function daniel(g: G, p: Pose, stuck?: () => void) {
  const y = -p.up
  const tip = clamp(p.up, 0, 14)
  // legs
  const leg = (q: number) => {
    const ph = p.walk + (q > 0 ? Math.PI : 0)
    const fx = q * 11 + Math.sin(ph) * 13 * p.stride
    const fy = -Math.max(0, Math.cos(ph)) * 6 * p.stride
    const hip: V = [q * 8.5, -90 + y]
    const foot: V = [fx, -8 + fy - tip * 0.75]
    const low = Math.max(0, -p.up)
    const knee: V = [(hip[0] + foot[0]) / 2 + q * (1 + low * 0.7) + p.stride * 3, (hip[1] + foot[1]) / 2 + 2]
    shape(g, `M${fx - 7} ${fy - tip * 0.7 - 8}h11q9 2 9.500 ${8 + tip * 0.5}h-21z`, '#f7f1df', 2.2)
    line(g, [hip, knee, foot], INK, 19)
    line(g, [hip, knee, foot], TROU, 15.4)
  }
  leg(-1)
  leg(1)
  g.save()
  g.translate(0, y + p.slump * 3)
  shape(g, 'M-17 -96H17V-84Q0 -78 -17 -84z', TROU, 2.4)
  const body = 'M-22 -153Q-12 -156 -7 -157Q0 -151 7 -157Q12 -156 22 -153Q25 -148 21 -128L18 -92Q0 -87 -18 -92L-21 -128Q-25 -148 -22 -153z'
  shape(g, body, SHIRT, 2.4)
  g.save()
  g.clip(path(body))
  g.fillStyle = dots(g, 'rgb(47 111 134 / 0.42)', 4.6, 0.34)
  g.fillRect(-26, -158, 14, 70)
  g.fillRect(-26, -99, 52, 14)
  if (!p.back) {
    // he drew it himself, with a marker
    line(g, [[0, -103], [0, -135]], GREEN, 7.5)
    line(g, [[0, -114], [-9, -114], [-9, -124]], GREEN, 5)
    line(g, [[0, -119], [9, -119], [9, -130]], GREEN, 5)
    line(g, [[-1.8, -105], [-1.4, -133]], '#7cc08d', 1.2)
    line(g, [[1.9, -106], [1.8, -132]], '#7cc08d', 1.2)
    line(g, [[-8, -101], [8, -102]], INK, 1.6)
  }
  g.restore()
  g.restore()
  arm(g, p, -1)
  if (!p.back) head(g, p)
  if (p.all > 0.02) drawSpines(g, bodySpines(p), p.all)
  if (p.back) head(g, p)
  if (p.all > 0.02) drawSpines(g, armSpines(p, -1), p.all)
  arm(g, p, 1)
  if (Math.max(p.all, p.arm) > 0.02) drawSpines(g, armSpines(p, 1), Math.max(p.all, p.arm))
  if (p.back) stuck?.()
}

// ------------------------------------------------------------------ Rute, from the counter up
export interface Rute { hand: V; far: V; look: V; mouth: 'smile' | 'open' | 'flat'; lids: number; box: boolean }
export function rute(g: G, p: Rute) {
  const skin = '#9a6240'
  const limb = (s: V, h: V, side: number) => {
    const dx = h[0] - s[0]
    const dy = h[1] - s[1]
    const d = clamp(Math.hypot(dx, dy), 6, 57)
    const a = Math.atan2(dy, dx)
    const b = Math.acos(clamp((28 * 28 + d * d - 30 * 30) / (56 * d), -1, 1))
    // the elbow hangs, or rests on the counter
    const two = [a - b, a + b].map((q): V => [s[0] + Math.cos(q) * 28, s[1] + Math.sin(q) * 28])
    const e = two[0][1] - side * two[0][0] * 0.3 > two[1][1] - side * two[1][0] * 0.3 ? two[0] : two[1]
    const t: V = [s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d]
    const c: V = [lerp(e[0], t[0], 0.8), lerp(e[1], t[1], 0.8)]
    const an = Math.atan2(t[1] - e[1], t[0] - e[0])
    g.save()
    g.translate(...t)
    g.rotate(an)
    g.scale(1, side)
    for (const [k, w] of [[INK, 5], [skin, 2.8]] as const) {
      blob(g, 0, 0, k === INK ? 6 : 4.9, k === INK ? 5.6 : 4.5, k)
      for (const q of [[[2, -3], [8, -4.4]], [[3, -1], [9.6, -1.2]], [[3, 1.1], [9.2, 1.8]], [[2, 3], [7.4, 4.6]], [[-2, -3], [2, -7.6]]] as V[][]) line(g, q, k, w)
    }
    g.restore()
    line(g, [s, e, c], INK, 17)
    line(g, [s, e, c], ROSE, 13.4)
  }
  shape(g, 'M-27 4C-30 -30 -27 -46 -13 -51H13C27 -46 30 -30 27 4z', ROSE, 2.4)
  shape(g, 'M-9 -51L0 -26L9 -51z', '#fff3d9', 2)
  shape(g, 'M0 -26V4', null, 1.8)
  g.fillStyle = dots(g, 'rgb(90 16 48 / 0.4)', 4.6, 0.34)
  g.fillRect(10, -40, 15, 44)
  for (const y of [-18, -8]) blob(g, 4, y, 1.7, 1.7, '#fff3d9', 1)
  g.save()
  g.translate(p.look[0] * 2, -68)
  g.rotate(p.look[0] * 0.06)
  shape(g, 'M-6 8V20H6V8z', '#7f4e31', 2)
  blob(g, 2, -21, 9, 7.6, '#c9ced0', 2.2)
  blob(g, 0, -5, 17.5, 17, '#c9ced0', 2.2)
  shape(g, 'M-13 -6C-13 6 -9 14 0 15C9 14 13 6 13 -6C9 -14 -8 -15 -13 -6z', skin, 2.2)
  shape(g, 'M-14 -4C-10 -8 -8 -12 -6 -14Q4 -7 14 -5C14 -18 -13 -21 -14 -4z', '#c9ced0', 2)
  g.translate(p.look[0] * 3, p.look[1] * 1.6)
  for (const x of [-5.6, 5.6]) {
    blob(g, x, 0, 4.7, 4.5, '#fffaf0', 1.7)
    if (p.lids < 0.3) shape(g, `M${x - 2.6} 0.500Q${x} -1.600 ${x + 2.6} 0.500`, null, 1.5)
    else blob(g, x + p.look[0] * 1.5, p.look[1] * 1.4, 1.7, 1.9, INK)
  }
  shape(g, 'M-1 0H1M-10.300 -1L-13 -2M10.300 -1L13 -2', null, 1.6)
  shape(g, 'M-0.600 3.500Q2 6 -1 6.400', null, 1.3)
  if (p.mouth === 'open') shape(g, 'M-3.400 9Q0 7.800 3.400 9Q3 12.800 0 12.800Q-3 12.800 -3.400 9z', '#7a2434', 1.4)
  else shape(g, p.mouth === 'flat' ? 'M-3 10H3' : 'M-4.600 8.600Q0 12.600 4.600 8.600', null, 1.6)
  g.restore()
  blob(g, -13.5, -58, 1.7, 2.2, '#ffcf3f', 1)
  blob(g, 13.5, -58, 1.7, 2.2, '#ffcf3f', 1)
  limb([22, -42], p.far, -1)
  if (p.box) {
    // the empty box of pins, upside down
    g.save()
    g.translate(p.far[0] + 3, p.far[1] - 8)
    g.rotate(0.5)
    shape(g, 'M-9 -7H9V7H-9z', '#ffcf3f', 2)
    shape(g, 'M-9 7l-2 5h6zM9 7l3 4.500h-6z', '#ffe59a', 1.6)
    blob(g, 0, -1.5, 2.6, 2.6, ROSE, 1.2)
    shape(g, 'M0 1V4.500', null, 1.4)
    g.restore()
  }
  limb([-22, -42], p.hand, 1)
}

// ------------------------------------------------------------------ the two sidekicks
/** Pot of 0 Cactilad or 1 Spikigirl; `water` 0..1 in the saucer, `sway` while he talks to them. */
export function pot(g: G, who: 0 | 1, water: number, sway: number, bloom = 0) {
  blob(g, 0, -1.4, 15, 3.6, '#fff3d9', 2)
  if (water > 0.03) blob(g, 0, -2, 12.5 * Math.sqrt(water), 2.4 * Math.sqrt(water), '#5cc0cf')
  g.save()
  g.translate(0, -18)
  g.rotate(sway * 0.09)
  if (!who) {
    for (const [c, a] of [[INK, 4], [GREEN, 0]] as const) {
      line(g, [[0, 2], [0, -24]], c, 11 + a)
      line(g, [[0, -7], [-11, -7], [-11, -16]], c, 6 + a * 0.9)
      line(g, [[0, -11], [11, -11], [11, -22]], c, 6 + a * 0.9)
    }
    line(g, [[-2.4, 0], [-2.4, -25]], '#7cc08d', 1.2)
    line(g, [[2.2, 0], [2.2, -25]], '#1f6542', 1.2)
    drawSpines(g, Array.from({ length: 16 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 5.4, y: -i * 1.7, a: i % 2 ? -0.3 : Math.PI + 0.3, l: 3 })), 1)
  } else {
    blob(g, 0, -10, 13, 12.5, '#4c9f5f', 2.2)
    shape(g, 'M-7 0Q-10 -10 -5 -20.500M0 2V-22M7 0Q10 -10 5 -20.500', null, 1.2, '#1f6542')
    drawSpines(g, Array.from({ length: 15 }, (_, i) => { const a = -Math.PI * (0.05 + (i / 14) * 0.9); return { x: Math.cos(a) * 12.6, y: -10 + Math.sin(a) * 12, a, l: 3.2 } }), 1)
    g.save()
    g.translate(0, -22.5)
    const k = 0.62 + bloom * 0.6
    g.scale(k, k)
    for (let i = 0; i < 5; i++) g.save(), g.rotate((i - 2) * (0.35 + bloom * 0.3)), blob(g, 0, -5, 3, 5.6, i % 2 ? '#ff7a9c' : ROSE, 1.4), g.restore()
    blob(g, 0, 0, 3, 2.2, '#ffcf3f', 1.2)
    g.restore()
  }
  g.restore()
  shape(g, 'M-12 -20H12L9.500 -3H-9.500z', who ? '#ffcf3f' : '#e2683f', 2.2)
  shape(g, 'M-14 -23.500H14V-18H-14z', who ? '#ffcf3f' : '#e2683f', 2.2)
  g.fillStyle = dots(g, 'rgb(90 30 16 / 0.35)', 4, 0.34)
  g.fillRect(3, -18, 7, 14)
}
