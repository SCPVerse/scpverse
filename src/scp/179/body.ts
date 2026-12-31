// SCP-179 herself: a matt black figure against the Sun. Only an outline, a head with three small gold marks, and hands.
// Units: her height is 100, the middle of her shoulders is 0,0 and y goes down.
type G = CanvasRenderingContext2D
const INK = '#120807'
const RIM = '#7a2c0a'
const GOLD = '#f0c257'
const RAD = Math.PI / 180
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const lim = (v: number) => Math.max(0, Math.min(1, v))
const ease = (k: number) => (k = lim(k), k * k * (3 - 2 * k))

export interface Limb {
  /** 1: the shoulder on the right of the picture, which is her left. */
  side: 1 | -1
  /** Where it points, in degrees, counter-clockwise from the right of the picture. */
  th: number
  /** 0 folded (or not there yet, for a new arm), 1 raised. */
  k: number
  extra?: boolean
  /** Which fingers are out: see FINGERS. */
  f: number
}
/** thumb, index, middle, ring, little */
export const FINGERS = ['01000', '01100', '01001', '11000', '01110', '11001']
const LEN = [4.2, 6.2, 6.7, 6.2, 4.9]
const AT: [number, number, number][] = [[1.2, -2.3, -44], [4.7, -1.75, 0], [5, -0.55, -1], [4.8, 0.65, 3], [4.3, 1.75, 9]]
/** The strokes of a hand that points along +x from the wrist: [x1, y1, x2, y2, width]. */
const strokes = (f: number, open = false): number[][] => AT.map(([px, py, a], i) => {
  const on = open || FINGERS[f][i] === '1'
  const l = on ? LEN[i] : i ? 1.1 : 2.2
  const q = (open ? a * 0.45 : on || i ? a : -10) * RAD
  return [px, py, px + Math.cos(q) * l, py + Math.sin(q) * l, i ? (on ? 1.35 : 1.7) : 1.5]
})
/** The same hand as a pencil sketch for the log. */
export const handSvg = (f: number, th: number): string => {
  const flip = Math.cos(th * RAD) < 0
  // a smooth fist, and only the fingers that are out
  const out = strokes(f).filter((_, i) => FINGERS[f][i] === '1')
  return `<svg viewBox="-10.500 -10.500 21 21" aria-hidden="true"><g transform="rotate(${-th}) ${flip ? 'scale(1 -1)' : ''} translate(-4 0)" stroke-linecap="round"><path d="M-7.500 -1.700Q-3 -1.500 .3 -1.300C1.600 -2.700 4 -3.100 5.300 -2.500Q6.900 -1.500 6.700 .6Q6.300 2.900 4.200 2.900Q1.900 2.700 .3 1.300Q-3 1.500 -7.500 1.700Z" fill="currentColor"/>${out.map(([a, b, c, d, w]) => `<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}" stroke="currentColor" stroke-width="${w}"/>`).join('')}</g></svg>`
}

const [UP, FORE] = [16.5, 15.5]
/** Joints of an arm, already on its own side of the picture. */
const joints = (l: Limb) => {
  const th = l.side > 0 ? l.th : 180 - l.th
  const e1 = ease(l.k)
  const e2 = ease(l.k * 1.2 - 0.2)
  const s = l.extra ? mix(0.55, 1, lim(l.k * 2.6)) : 1
  const a1 = mix(l.extra ? -97 : -80, th, e1) * RAD
  const a2 = mix(l.extra ? -99 : 148, th, e2) * RAD
  const sx = l.extra ? 7.6 : 8.6
  const sy = l.extra ? 4 : 2.1
  const ex = sx + Math.cos(a1) * UP * s
  const ey = sy - Math.sin(a1) * UP * s
  const wx = ex + Math.cos(a2) * FORE * s
  const wy = ey - Math.sin(a2) * FORE * s
  return { sx, sy, ex, ey, wx, wy, a2, s }
}
/** Where a raised arm starts and ends, in her units, on the picture. */
export const reach = (l: Limb) => {
  const j = joints({ ...l, k: 1 })
  const c = Math.cos(j.a2)
  const s = Math.sin(j.a2)
  // the line belongs to the index finger, which is not in the middle of the hand
  const [ox, oy] = [-1.75 * s, -1.75 * c]
  return { x: (j.sx + ox) * l.side, y: j.sy + oy, tx: (j.wx + c * 12.4 + ox) * l.side, ty: j.wy - s * 12.4 + oy }
}
const taper = (g: G, x1: number, y1: number, w1: number, x2: number, y2: number, w2: number) => {
  const d = Math.hypot(x2 - x1, y2 - y1) || 1
  const nx = -(y2 - y1) / d
  const ny = (x2 - x1) / d
  g.beginPath()
  g.moveTo(x1 + nx * w1, y1 + ny * w1)
  g.lineTo(x2 + nx * w2, y2 + ny * w2)
  g.lineTo(x2 - nx * w2, y2 - ny * w2)
  g.lineTo(x1 - nx * w1, y1 - ny * w1)
  g.fill()
  for (const [x, y, w] of [[x1, y1, w1], [x2, y2, w2]]) g.beginPath(), g.arc(x, y, w, 0, 7), g.fill()
}
const arm = (g: G, l: Limb) => {
  const j = joints(l)
  g.save()
  g.scale(l.side, 1)
  for (const [c, m] of [[RIM, 0.2], [INK, 0]] as [string, number][]) {
    g.fillStyle = g.strokeStyle = c
    taper(g, j.sx, j.sy, 2.3 * j.s + m, j.ex, j.ey, 1.7 * j.s + m)
    taper(g, j.ex, j.ey, 1.7 * j.s + m, j.wx, j.wy, 1.05 * j.s + m)
    g.save()
    g.translate(j.wx, j.wy)
    g.rotate(-j.a2)
    g.scale(j.s, j.s)
    g.beginPath()
    g.ellipse(2.6, 0, 3.1 + m, 1.95 + m, 0, 0, 7)
    g.fill()
    g.lineCap = 'round'
    for (const [a, b, x, y, w] of strokes(l.f, !l.extra && l.k < 0.45)) {
      g.lineWidth = w + m * 2
      g.beginPath()
      g.moveTo(a, b)
      g.lineTo(x, y)
      g.stroke()
    }
    g.restore()
  }
  // the shoulder belongs to the body: no edge there
  if (!l.extra) (g.fillStyle = INK), g.beginPath(), g.arc(j.sx - 1.1, j.sy + 0.7, 2.5, 0, 7), g.fill()
  g.restore()
}
/** Hair pushed away from the Sun, which is under her feet here: 34 km of it, so it never ends inside the picture. */
const hair = (g: G, t: number, sway: number, len: number, fade: boolean, lean: number) => {
  const w = (h: number, i = 0) => (Math.sin(t * 0.8 + i * 0.31 + h * 2.1) * sway * h) + lean * h * 9
  const q = g.createLinearGradient(0, -6, 0, -len)
  q.addColorStop(0, 'rgb(18 8 7 / 1)')
  q.addColorStop(0.16, 'rgb(18 8 7 / .97)')
  q.addColorStop(fade ? 0.42 : 0.7, 'rgb(18 8 7 / .45)')
  q.addColorStop(1, 'rgb(18 8 7 / 0)')
  // the body of it, lifted from the temples
  g.fillStyle = q
  g.beginPath()
  g.moveTo(-4.1, -8.5)
  g.bezierCurveTo(-7.4 + w(0.3), -20, -6.6 + w(1.4), -36, -9.5 + w(3), -len * 0.4)
  g.lineTo(-12 + w(6), -len)
  g.lineTo(12 + w(6), -len)
  g.lineTo(9.5 + w(3), -len * 0.4)
  g.bezierCurveTo(6.6 + w(1.4), -36, 7.4 + w(0.3), -20, 4.1, -8.5)
  g.fill()
  const N = 46
  for (const gold of [false, true]) {
    if (gold) {
      const c = g.createLinearGradient(0, -19, 0, -len)
      c.addColorStop(0, 'rgb(255 214 120 / 0)')
      c.addColorStop(0.1, 'rgb(255 214 120 / .75)')
      c.addColorStop(fade ? 0.45 : 0.8, 'rgb(255 232 164 / .85)')
      c.addColorStop(1, 'rgb(255 232 164 / 0)')
      g.strokeStyle = c
    } else g.strokeStyle = q
    for (let i = gold ? 1 : 0; i < N; i += gold ? 4 : 1) {
      const k = i / (N - 1) - 0.5
      const r = Math.sin(i * 12.9) * 0.5
      const x0 = k * 8
      g.lineWidth = gold ? 0.26 : 0.9 - Math.abs(k) * 0.5
      g.beginPath()
      g.moveTo(x0, gold ? -19 - r : -10 - Math.sqrt(Math.max(0, 17 - x0 * x0)) * 1.3)
      g.bezierCurveTo(x0 * 1.75 + w(0.6, i), -32, k * 25 + r * 5 + w(3, i), -len * 0.36, k * 36 + r * 17 + w(6, i), -len)
      g.stroke()
    }
  }
}
const TORSO = new Path2D('M1.900 -7.500Q1.900 -3 3 -2Q5.500 -1 8.300 -.2Q10.900 .7 10.500 3.800Q9.900 6.600 8.300 8.500Q6.800 14 6 21.500Q6.100 27 7.200 33Q7.500 42 6.200 53Q4.700 65 3.100 76Q2.300 83 1.500 88H-1.500Q-2.300 83 -3.100 76Q-4.700 65 -6.200 53Q-7.500 42 -7.200 33Q-6.100 27 -6 21.500Q-6.800 14 -8.300 8.500Q-9.900 6.600 -10.500 3.800Q-10.900 .7 -8.300 -.2Q-5.500 -1 -3 -2Q-1.900 -3 -1.900 -7.500Z')
const HEAD = new Path2D('M0 -18.600Q4.500 -18.400 4.500 -13Q4.300 -9 2.500 -6.800Q1.200 -5.500 0 -5.500Q-1.200 -5.500 -2.500 -6.800Q-4.300 -9 -4.500 -13Q-4.500 -18.400 0 -18.600Z')

export interface Pose { limbs: Limb[]; nod: number; t: number; sway: number; hair: number; fade: boolean; /** which way the hair leans, to leave the raised arm clear */ lean?: number; /** too small for detail */ far: boolean }
export function figure(g: G, u: number, p: Pose): void {
  g.save()
  g.scale(u, u)
  g.lineJoin = 'round'
  if (p.hair > 0) hair(g, p.t, p.sway, p.hair, p.fade, p.lean ?? 0.05)
  for (const l of p.limbs) if (l.extra && l.k > 0.01) arm(g, l)
  g.lineWidth = 0.35
  g.strokeStyle = RIM
  g.stroke(TORSO)
  g.fillStyle = INK
  g.fill(TORSO)
  g.save()
  g.translate(0, p.nod * 1.5)
  g.stroke(HEAD)
  g.fill(HEAD)
  if (!p.far) {
    if (u > 3) {
      // the light only finds the shape of a face
      g.strokeStyle = '#421708'
      g.lineWidth = 0.26
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(-2.900, -12.700); g.quadraticCurveTo(-1.900, -13.300, -0.900, -12.700)
      g.moveTo(2.900, -12.700); g.quadraticCurveTo(1.900, -13.300, 0.900, -12.700)
      g.moveTo(-2.600, -11.800); g.quadraticCurveTo(-1.800, -11.450, -1, -11.800)
      g.moveTo(2.600, -11.800); g.quadraticCurveTo(1.800, -11.450, 1, -11.800)
      g.moveTo(-0.550, -9.900); g.quadraticCurveTo(0, -9.600, 0.550, -9.900)
      g.stroke()
    }
    // gold on the brow, and round the mouth
    g.strokeStyle = GOLD
    g.fillStyle = GOLD
    g.lineWidth = 0.27
    g.beginPath()
    g.arc(0, -15.500, 0.720, 0, 7)
    g.moveTo(1.250, -8.100); g.ellipse(0, -8.100, 1.250, 0.620, 0, 0, 7)
    g.moveTo(0, -7.450); g.lineTo(0, -6.300); g.moveTo(-0.450, -6.900); g.lineTo(0.450, -6.900)
    g.stroke()
    g.beginPath()
    g.arc(0, -15.500, 0.220, 0, 7)
    g.fill()
  }
  g.restore()
  if (!p.far) {
    g.strokeStyle = GOLD
    g.lineWidth = 0.27
    g.beginPath()
    g.arc(0, -0.500, 0.600, 0, 7)
    g.moveTo(0, 0.100); g.lineTo(0, 1.300); g.moveTo(-0.500, 0.700); g.lineTo(0.500, 0.700)
    g.stroke()
  }
  for (const l of p.limbs) if (!l.extra) arm(g, l)
  g.restore()
}
