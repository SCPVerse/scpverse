// SCP-2950: what the thing can look like. Every form is the same 18 tubes and 2 plates, so one can fold into another.
// The page (scp2950-stage.ts), the machine without 3D and the tape (reel-2950.ts) all draw from here.
export type Form = 'chair' | 'dog' | 'ladder' | 'book'
/** How one moment looks. Lengths are metres; the chair stands at 0,0,0 and the class sits towards +z. */
export interface Look {
  /** Where the lamp is, left to right. */
  lamp: number
  /** 0 dark, 1 lit. */
  lit: number
  /** The thing: from a to b. */
  a: Form
  b: Form
  k: number
  /** Its shadow, which may be ahead of it: how far it already leans towards another form. */
  sb: Form
  sk: number
  t: number
  /** What the book says: how far it has grown, and how many of the legs are out. */
  grow: number
  legs: number
  /** The book on the floor: 0 none, -1 on the left, 1 on the right. */
  book: number
  /** The envelope on the seat, 0 or 1. */
  note: number
}
export const still = (): Look => ({ lamp: 0.28, lit: 1, a: 'chair', b: 'chair', k: 1, sb: 'chair', sk: 0, t: 0, grow: 0, legs: 0, book: 0, note: 0 })

export const CORE = 18
export const LEGS = 30
export const TUBES = CORE + LEGS * 2
export const WALL = -1.1
export const LAMP = { y: 0.3, z: 1 }
/** x1 y1 z1 x2 y2 z2 r for each tube, then 12 corner numbers, thickness, roundness and sag for each of the two plates. */
export const SIZE = TUBES * 7 + 2 * 15
export const PLATE = TUBES * 7

type T = [number, number, number, number, number, number, number]
type Plate = { c: number[]; t: number; r: number; s: number }
const both = (f: (m: 1 | -1) => T): [T, T] => [f(-1), f(1)]

const chair = (): [T[], Plate[]] => {
  const s = 0.205
  const [a, b] = both((m) => [m * s, 0.012, 0.25, m * s, 0.445, -0.03, 0.0125])
  const [c, d] = both((m) => [m * s, 0.445, -0.03, m * s, 0.8, -0.17, 0.0125])
  const [e, f] = both((m) => [m * 0.176, 0.012, -0.25, m * 0.176, 0.425, 0.17, 0.012])
  const [l, n] = both((m) => [m * 0.19, 0.33, 0.045, m * 0.19, 0.44, -0.1, 0.006])
  const [g, h] = both((m) => [m * s, 0.012, 0.25, m * s, 0.05, 0.225, 0.018])
  const [i, j] = both((m) => [m * 0.176, 0.012, -0.25, m * 0.176, 0.05, -0.211, 0.018])
  const [p, q] = both((m) => [m * 0.224, 0.312, 0.056, m * 0.165, 0.312, 0.056, 0.0085])
  return [
    [a, b, c, d, e, f, [-s, 0.8, -0.17, s, 0.8, -0.17, 0.0125], [-s, 0.13, 0.174, s, 0.13, 0.174, 0.009], [-0.176, 0.13, -0.13, 0.176, 0.13, -0.13, 0.009], [-0.176, 0.425, 0.17, 0.176, 0.425, 0.17, 0.011], l, n, g, h, i, j, p, q],
    [
      { c: [-0.192, 0.454, 0.21, 0.192, 0.454, 0.21, 0.192, 0.442, -0.155, -0.192, 0.442, -0.155], t: 0.03, r: 0.3, s: -0.014 },
      { c: [-0.2, 0.6, -0.088, 0.2, 0.6, -0.088, 0.2, 0.795, -0.165, -0.2, 0.795, -0.165], t: 0.026, r: 0.26, s: -0.022 },
    ],
  ]
}
const dog = (t: number): [T[], Plate[]] => {
  const z = 0.082
  const wag = Math.sin(t * 9) * 0.07
  const up = Math.sin(t * 1.7) * 0.008
  const look = Math.sin(t * 0.6) * 0.03
  const [a, b] = both((m) => [-0.2, 0.024, m * z, -0.19, 0.22, m * z, 0.023])
  const [c, d] = both((m) => [-0.19, 0.22, m * z, -0.17, 0.42, m * 0.07, 0.035])
  const [e, f] = both((m) => [0.24, 0.024, m * z, 0.285, 0.2, m * z, 0.022])
  const [l, n] = both((m) => [0.285, 0.2, m * z, 0.18, 0.4, m * 0.06, 0.044])
  const [g, h] = both((m) => [-0.2, 0.026, m * z, -0.25, 0.024, m * z, 0.026])
  const [i, j] = both((m) => [0.24, 0.026, m * z, 0.19, 0.024, m * z, 0.026])
  const [p, q] = both((m) => [-0.325, 0.775 + up, m * 0.055 + look, -0.265, 0.665 + up, m * 0.095 + look, 0.028])
  const hx = (x: number, y: number) => [x, y + up, look]
  return [
    [a, b, c, d, e, f, [-0.21, 0.49, 0, -0.34, 0.67 + up, look, 0.068], [-0.42, 0.675 + up, look * 1.4, -0.535, 0.655 + up, look * 1.7, 0.042], [0.24, 0.5, 0, 0.335, 0.6, wag, 0.02], [0.335, 0.6, wag, 0.36, 0.745, wag * 2.2, 0.014], l, n, g, h, i, j, p, q],
    [
      { c: [-0.3, 0.33, 0, 0.27, 0.36, 0, 0.27, 0.54, 0, -0.3, 0.56, 0], t: 0.22, r: 0.8, s: 0 },
      { c: [...hx(-0.48, 0.63), ...hx(-0.27, 0.62), ...hx(-0.26, 0.79), ...hx(-0.44, 0.79)], t: 0.16, r: 0.8, s: 0 },
    ],
  ]
}
const ladder = (): [T[], Plate[]] => {
  const w = (y: number) => 0.24 - 0.09 * y
  const z = (y: number) => 0.3 - 0.27 * y
  const [a, b] = both((m) => [m * w(0), 0.012, z(0), m * w(0.5), 0.5, z(0.5), 0.0145])
  const [c, d] = both((m) => [m * w(0.5), 0.5, z(0.5), m * w(1), 1, z(1), 0.0145])
  const [e, f] = both((m) => [m * 0.215, 0.012, -0.3, m * 0.14, 0.98, -0.04, 0.012])
  const [l, n] = both((m) => [m * w(0.45), 0.45, z(0.45), m * 0.18, 0.45, -0.182, 0.006])
  const [g, h] = both((m) => [m * w(0), 0.012, z(0), m * w(0.05), 0.05, z(0.05), 0.02])
  const [i, j] = both((m) => [m * 0.215, 0.012, -0.3, m * 0.212, 0.05, -0.29, 0.02])
  const step = (y: number): T => [-w(y), y, z(y), w(y), y, z(y), 0.017]
  return [
    [a, b, c, d, e, f, step(1), step(0.2), [-0.185, 0.38, -0.2, 0.185, 0.38, -0.2, 0.009], step(0.4), l, n, g, h, i, j, step(0.6), step(0.8)],
    [
      { c: [-0.17, 1.015, 0.09, 0.17, 1.015, 0.09, 0.16, 1.015, -0.07, -0.16, 1.015, -0.07], t: 0.034, r: 0.2, s: 0 },
      { c: [-0.17, 0.806, 0.12, 0.17, 0.806, 0.12, 0.165, 0.806, 0.03, -0.165, 0.806, 0.03], t: 0.03, r: 0.2, s: 0 },
    ],
  ]
}
/** Each is turned a little from the class, as things are. */
const YAW: Record<Form, number> = { chair: -0.52, dog: 0.16, ladder: 0.5, book: -0.52 }
const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}

/** Writes one form at one moment into `o`. */
export function pose(o: Float32Array, form: Form, t: number, grow: number, legs: number): Float32Array {
  const [tubes, plates] = form === 'dog' ? dog(t) : form === 'ladder' ? ladder() : chair()
  const cs = Math.cos(YAW[form])
  const sn = Math.sin(YAW[form])
  // what the book says lifts the chair off the floor by legs it did not have
  const g = form === 'book' ? grow : 0
  const sc = 1 + 0.5 * g
  const lift = g * (0.52 + Math.sin(t * 0.7) * 0.025)
  const tilt = g * (0.24 + Math.sin(t * 0.43) * 0.06)
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  const put = (at: number, x: number, y: number, z: number) => {
    const X = (x * cs + z * sn) * sc
    const Z = (-x * sn + z * cs) * sc
    const Y = y * sc
    o[at] = X * ct - Y * st * 0.5
    o[at + 1] = Y * ct + X * st + lift
    o[at + 2] = Z
  }
  for (let i = 0; i < CORE; i++) {
    const a = tubes[i]
    put(i * 7, a[0], a[1], a[2])
    put(i * 7 + 3, a[3], a[4], a[5])
    o[i * 7 + 6] = a[6]
  }
  const hip = [0, 1, 4, 5]
  for (let i = 0; i < LEGS; i++) {
    // folded away, a leg lies inside one of the four that everybody can count
    const j = hip[i % 4] * 7
    const at = (CORE + i * 2) * 7
    const out = form === 'book' ? Math.min(1, Math.max(0, legs * LEGS - i)) * Math.min(1, g * 1.5) : 0
    const a = i * 2.39996
    const r1 = rnd(i)
    const r2 = rnd(i + 50)
    const R = (0.55 + r1 * 0.95) * (0.5 + 0.75 * g)
    const ph = (t * (0.1 + r2 * 0.07) + r1 * 7) % 1
    const up = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) * 0.12 : 0
    const reach = ph < 0.16 ? ph / 0.16 : 1 - (ph - 0.16) / 0.84
    const fx = Math.cos(a) * R * 1.35 + (reach - 0.5) * 0.12
    const fz = Math.max(WALL + 0.06, Math.min(0.62, Math.sin(a) * R * 0.75))
    // a few find the wall instead of the floor
    const wall = i % 5 === 3 ? 0.5 + r2 * 0.9 * g : 0
    const hx = Math.cos(a) * 0.17 * sc
    const hy = lift + 0.44 * sc
    const hz = Math.sin(a) * 0.15 * sc
    const fy = 0.012 + up + wall
    const kx = hx * 0.45 + fx * 0.62
    const ky = Math.max(hy, fy) + (0.16 + r2 * 0.42) * (0.4 + 0.6 * g)
    const kz = hz * 0.5 + (wall ? WALL + 0.06 : fz) * 0.5
    const mid = [0, 1, 2].map((n) => (o[j + n] + o[j + 3 + n]) / 2)
    const w = (n: number, x: number, y: number) => (o[at + n] = x + (y - x) * out)
    w(0, o[j + 3], hx)
    w(1, o[j + 4], hy)
    w(2, o[j + 5], hz)
    w(3, mid[0], kx)
    w(4, mid[1], ky)
    w(5, mid[2], kz)
    w(7, mid[0], kx)
    w(8, mid[1], ky)
    w(9, mid[2], kz)
    w(10, o[j], fx)
    w(11, o[j + 1], fy)
    w(12, o[j + 2], wall ? WALL + 0.06 : fz)
    o[at + 6] = o[at + 13] = o[j + 6] * (0.8 + 0.2 * out)
  }
  plates.forEach((p, n) => {
    const at = PLATE + n * 15
    for (let i = 0; i < 4; i++) put(at + i * 3, p.c[i * 3], p.c[i * 3 + 1], p.c[i * 3 + 2])
    o[at + 12] = p.t
    o[at + 13] = p.r
    o[at + 14] = p.s
  })
  return o
}
const A = new Float32Array(SIZE)
const B = new Float32Array(SIZE)
/** Between two forms. */
export function between(o: Float32Array, a: Form, b: Form, k: number, l: Look): Float32Array {
  if (k >= 1 || a === b) return pose(o, b, l.t, l.grow, l.legs)
  if (k <= 0) return pose(o, a, l.t, l.grow, l.legs)
  pose(A, a, l.t, l.grow, l.legs)
  pose(B, b, l.t, l.grow, l.legs)
  for (let i = 0; i < SIZE; i++) {
    // nothing changes all at once: the tubes go one after another, with a hinge's arc
    const q = i < PLATE ? (Math.floor(i / 7) % CORE) / CORE : 0.3
    const e = Math.min(1, Math.max(0, k * 1.6 - q * 0.6))
    o[i] = A[i] + (B[i] - A[i]) * (e * e * (3 - 2 * e))
  }
  return o
}
/** The body that throws the shadow. */
export function shadeOf(o: Float32Array, l: Look): Float32Array {
  between(o, l.a, l.b, l.k, l)
  if (l.sk <= 0) return o
  pose(A, l.sb, l.t, l.grow, l.legs)
  for (let i = 0; i < SIZE; i++) o[i] += (A[i] - o[i]) * l.sk
  return o
}

// ---------------------------------------------------------------- how the room fits a screen
/** A camera that never tilts. D is how far it stands, Y how high. */
export const EYE = { y: 1.25, d: 7 }
export interface Frame { w: number; h: number; /** pixels per metre where the chair stands */ s: number; /** height of the top edge there */ top: number; bottom: number; narrow: boolean }
export function frame(w: number, h: number): Frame {
  const narrow = w / h < 0.95
  const bottom = narrow ? -1.27 : -1.06
  const top = narrow ? 2.2 : 1.9
  return { w, h, s: h / (top - bottom), top, bottom, narrow }
}
export function toPx(f: Frame, x: number, y: number, z: number): [number, number, number] {
  const m = EYE.d / (EYE.d - z)
  return [f.w / 2 + x * m * f.s, (f.top - (EYE.y + (y - EYE.y) * m)) * f.s, m * f.s]
}
/** Where the book lies. */
export const bookX = (f: Frame, side: number) => side * (f.narrow ? 0.45 : 0.66)
/** How far the lamp may go on this screen. */
export const reachOf = (f: Frame) => (f.narrow ? Math.min(0.44, (f.w / f.s / 2) * 0.56) : 0.95)

// ---------------------------------------------------------------- flat version, for the tape and for machines with no 3D
type G = CanvasRenderingContext2D
const body = new Float32Array(SIZE)
const shade = new Float32Array(SIZE)
let ink2: G | null = null
function plate(g: G, o: Float32Array, n: number, at: (x: number, y: number, z: number) => number[], c: string) {
  const i = PLATE + n * 15
  const p = [0, 1, 2, 3].map((k) => at(o[i + k * 3], o[i + k * 3 + 1], o[i + k * 3 + 2]))
  // a pad is round inside its corners; a sheet of metal reaches them
  const pad = Math.max(0, o[i + 13] - 0.3) * 0.5
  const mid = [0, 1].map((n) => (p[0][n] + p[1][n] + p[2][n] + p[3][n]) / 4)
  if (pad) for (const q of p) for (const n of [0, 1]) q[n] += (mid[n] - q[n]) * pad
  g.fillStyle = g.strokeStyle = c
  g.lineJoin = 'round'
  g.lineWidth = Math.max(1, o[i + 12] * p[0][2] * 0.8 * (1 - pad * 2) + Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]) * pad)
  g.beginPath()
  p.forEach((q) => g.lineTo(q[0], q[1]))
  g.closePath()
  g.fill()
  g.stroke()
}
function lines(g: G, o: Float32Array, at: (x: number, y: number, z: number) => number[], c: string | ((i: number) => string), order?: number[]) {
  g.lineCap = 'round'
  for (const i of order ?? Array.from({ length: TUBES }, (_, n) => n)) {
    const a = at(o[i * 7], o[i * 7 + 1], o[i * 7 + 2])
    const b = at(o[i * 7 + 3], o[i * 7 + 4], o[i * 7 + 5])
    g.strokeStyle = typeof c === 'string' ? c : c(i)
    g.lineWidth = Math.max(1, o[i * 7 + 6] * 2 * a[2])
    g.beginPath()
    g.moveTo(a[0], a[1])
    g.lineTo(b[0], b[1])
    g.stroke()
  }
}
/** Only the thing, in one ink, wherever `at` puts it. */
export function sketch(g: G, l: Look, at: (x: number, y: number, z: number) => number[], ink: string, metal?: string): void {
  between(body, l.a, l.b, l.k, l)
  if (metal) {
    plate(g, body, 0, at, metal)
    plate(g, body, 1, at, metal)
  }
  lines(g, body, at, ink)
}
export function paint(g: G, f: Frame, l: Look): void {
  const at = (x: number, y: number, z: number) => toPx(f, x, y, z)
  const horizon = at(0, 0, WALL)[1]
  const lit = l.lit
  const tone = (r: number, gg: number, b: number, m = 1) => `rgb(${(r * m * (0.05 + 0.95 * lit)).toFixed(0)} ${(gg * m * (0.05 + 0.95 * lit)).toFixed(0)} ${(b * m * (0.06 + 0.94 * lit)).toFixed(0)})`
  g.fillStyle = tone(205, 196, 170)
  g.fillRect(0, 0, f.w, horizon)
  g.fillStyle = tone(141, 146, 126)
  g.fillRect(0, at(0, 0.92, WALL)[1], f.w, horizon)
  g.fillStyle = tone(112, 106, 92)
  g.fillRect(0, horizon, f.w, f.h)
  const [lx, ly] = at(l.lamp * 0.2, 0.75, WALL)
  const pool = g.createRadialGradient(lx, ly, f.s * 0.2, lx, ly, f.s * 2.3)
  pool.addColorStop(0, `rgb(255 244 214 / ${0.42 * lit})`)
  pool.addColorStop(1, `rgb(20 16 10 / ${0.5 * lit})`)
  g.fillStyle = pool
  g.fillRect(0, 0, f.w, f.h)
  // the shadow on the wall, from where the lamp really is
  if (lit > 0.02) {
    shadeOf(shade, l)
    const cast = (x: number, y: number, z: number) => {
      const m = (WALL - LAMP.z) / (z - LAMP.z)
      const q = at(l.lamp + (x - l.lamp) * m, LAMP.y + (y - LAMP.y) * m, WALL)
      return [q[0], q[1], q[2] * m]
    }
    // drawn whole on a sheet of its own first: a shadow has no darker shadow inside it
    ink2 ??= document.createElement('canvas').getContext('2d')!
    const c = ink2.canvas
    if (c.width !== Math.ceil(f.w / 2) || c.height !== Math.ceil(f.h / 2)) {
      c.width = Math.ceil(f.w / 2)
      c.height = Math.ceil(f.h / 2)
    }
    ink2.setTransform(0.5, 0, 0, 0.5, 0, 0)
    ink2.clearRect(0, 0, f.w, f.h)
    lines(ink2, shade, cast, '#241d14')
    plate(ink2, shade, 0, cast, '#241d14')
    plate(ink2, shade, 1, cast, '#241d14')
    g.save()
    g.beginPath()
    g.rect(0, 0, f.w, horizon)
    g.clip()
    g.globalAlpha = 0.66 * lit
    g.filter = 'blur(3px)'
    g.drawImage(c, 0, 0, f.w, f.h)
    g.restore()
  }
  between(body, l.a, l.b, l.k, l)
  const [bx, by, bs] = at(0, 0, 0)
  g.fillStyle = `rgb(20 16 10 / ${0.3 * lit})`
  g.beginPath()
  g.ellipse(bx, by, bs * 0.36, bs * 0.07, 0, 0, 7)
  g.fill()
  const order = Array.from({ length: TUBES }, (_, n) => n).sort((a, b) => body[a * 7 + 2] + body[a * 7 + 5] - body[b * 7 + 2] - body[b * 7 + 5])
  const back = order.filter((i) => body[i * 7 + 2] + body[i * 7 + 5] < 0)
  const front = order.filter((i) => body[i * 7 + 2] + body[i * 7 + 5] >= 0)
  const ink = (i: number) => (i >= 12 && i < 16 && l.b !== 'dog' ? tone(44, 40, 36) : tone(128, 111, 86, 0.9 + ((i * 7) % 5) * 0.05))
  lines(g, body, at, ink, back)
  plate(g, body, 0, at, tone(168, 148, 114))
  plate(g, body, 1, at, tone(178, 158, 122))
  lines(g, body, at, ink, front)
  if (l.note) {
    const [x, y, u] = at(0.03, 0.53, 0)
    g.fillStyle = tone(251, 246, 230)
    g.fillRect(x - 0.1 * u, y - 0.055 * u, 0.2 * u, 0.11 * u)
    g.strokeStyle = tone(190, 178, 148)
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(x - 0.1 * u, y - 0.055 * u)
    g.lineTo(x, y + 0.012 * u)
    g.lineTo(x + 0.1 * u, y - 0.055 * u)
    g.stroke()
  }
  if (l.book) {
    const [x, y, u] = at(bookX(f, l.book), 0.03, 0.3)
    g.fillStyle = tone(239, 229, 203)
    g.fillRect(x - 0.13 * u, y - 0.02 * u, 0.27 * u, 0.05 * u)
    g.fillStyle = tone(13, 107, 76)
    g.beginPath()
    for (const [a, b] of [[-0.14, -0.02], [-0.09, -0.075], [0.18, -0.075], [0.14, -0.02]]) g.lineTo(x + a * u, y + b * u)
    g.fill()
    g.fillRect(x - 0.14 * u, y + 0.025 * u, 0.28 * u, 0.01 * u)
  }
  // the lamp, from behind
  const [x, y, u] = at(l.lamp, LAMP.y, LAMP.z)
  const foot = at(0, 0.02, LAMP.z)[1]
  g.fillStyle = tone(40, 42, 36)
  g.fillRect(x - 0.009 * u, y, 0.018 * u, foot - y)
  g.fillRect(x - 0.12 * u, foot - 0.012 * u, 0.24 * u, 0.03 * u)
  const disc = (dx: number, dy: number, r: number, c: string) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(x + dx * u, y + dy * u, r * u, 0, 7)
    g.fill()
  }
  disc(l.lamp * -0.05, -0.012, 0.108, `rgb(255 243 210 / ${0.12 + 0.88 * lit})`)
  disc(0, 0, 0.102, tone(58, 62, 52))
  disc(0, 0.004, 0.056, tone(26, 27, 23))
}
