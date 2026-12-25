// SCP-1032: the dial, drawn by one set of functions at two sizes. With the naked eye, twenty-six dark hands on silver and
// a white dust on them. Through the lens, the same drawing twenty times larger: brushed steel, a hand as wide as a road, and
// the dust is a line of text. Everything is measured on a dial 210 units in radius.
import { N, pieces, type Hand } from './scp1032-hands'
import type { Lang } from '../../i18n'

type G = CanvasRenderingContext2D
export const R = 210
export const ZOOM = 20
const RAD = Math.PI / 180
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v) }

/** One hand as an object: how long, how wide, and where along it each piece of the line sits. */
export interface Blade {
  n: number
  L: number
  W: number
  /** Letter size. */
  f: number
  r0: number
  r1: number
  mid: number
  words: { t: string; at: number; w: number }[]
  tape: boolean
  shape: Path2D
  ink: [string, string, string]
}
const INKS: [string, string, string][] = [['#0f1626', '#24375e', '#6f8fc6'], ['#101114', '#2c3037', '#8b949f'], ['#31080f', '#701a26', '#c9707a'], ['#0b2320', '#17463f', '#6fae9f'], ['#17181f', '#3a3f55', '#9aa1c4']]
/** From the smallest to the largest, as in the article. */
const long = (n: number) => (0.2 + ((n - 1) / (N - 1)) * 0.71) * R

let pen: G | null = null
const FONT = "'Archivo', sans-serif"
const wide = (t: string, f: number) => {
  pen ??= document.createElement('canvas').getContext('2d')!
  pen.font = `600 40px ${FONT}`
  return (pen.measureText(t).width / 40) * f
}
export function blade(h: Hand, L: Lang): Blade {
  const n = h.n
  const len = long(n)
  const tape = !!h.tape
  const W = (2.7 + (n / N) * 3.7) * (tape ? 0.72 : 1)
  const f = Math.min(1.78, 1.28 + n * 0.024)
  const gap = 3.7
  const tip = 7 + W * 1.7
  const words = tape ? [] : pieces(h, L).map((t) => ({ t, at: 0, w: wide(t, f) }))
  const span = tape ? 16 + n * 0.8 : words.reduce((s, w) => s + w.w + gap, -gap)
  const r1 = Math.max(span + 4, len - tip - 3)
  const r0 = r1 - span
  let p = r0
  for (const w of words) {
    w.at = p + w.w / 2
    p += w.w + gap
  }
  return { n, L: len, W, f, r0, r1, mid: (r0 + r1) / 2, words, tape, shape: outline(n, Math.max(len, r1 + tip * 0.6), W, tip), ink: tape ? ['#59626d', '#838d98', '#b4bcc4'] : INKS[n % INKS.length] }
}
/** The outline, along x from the middle of the dial. The part that carries the line is always even; tips and tails differ. */
function outline(n: number, L: number, W: number, tip: number): Path2D {
  const p = new Path2D()
  const h = W / 2
  const s = L - tip
  const tail = 11 + (n % 4) * 5 + n * 0.5
  p.moveTo(-tail, -h * 0.7)
  p.lineTo(0, -h)
  p.lineTo(s, -h)
  const k = n % 6
  if (k === 0) (p.lineTo(s + tip * 0.35, -h * 2), p.lineTo(L, 0), p.lineTo(s + tip * 0.35, h * 2))
  else if (k === 1) p.lineTo(L, 0)
  else if (k === 2) (p.bezierCurveTo(s + tip * 0.1, -h * 3.2, s + tip * 0.62, -h * 2.6, L, 0), p.bezierCurveTo(s + tip * 0.62, h * 2.6, s + tip * 0.1, h * 3.2, s, h))
  else if (k === 3) (p.lineTo(s + 1, -h * 0.6), p.lineTo(L, -0.35), p.lineTo(L, 0.35), p.lineTo(s + 1, h * 0.6))
  else if (k === 4) (p.lineTo(s, -h * 2.3), p.lineTo(L, 0), p.lineTo(s, h * 2.3))
  else p.bezierCurveTo(L + tip * 0.1, -h, L + tip * 0.1, h, s, h)
  p.lineTo(s, h)
  p.lineTo(0, h)
  p.lineTo(-tail, h * 0.7)
  p.closePath()
  if (n % 3 === 0) p.arc(-tail, 0, h * 1.7, 0, 7)
  if (n % 3 === 1) p.rect(-tail - 1.5, -h * 1.25, 4, h * 2.5)
  return p
}

/** The silver plate, without the hands. */
export function plate(g: G): void {
  const q = g.createRadialGradient(-60, -80, 20, 0, 0, R * 1.05)
  q.addColorStop(0, '#f3f5f5')
  q.addColorStop(0.55, '#d8dee1')
  q.addColorStop(1, '#a9b3ba')
  g.fillStyle = q
  g.beginPath()
  g.arc(0, 0, R, 0, 7)
  g.fill()
  g.lineWidth = 0.5
  for (let r = 8; r < R; r += 3.1) {
    g.strokeStyle = r % 2 < 1 ? 'rgb(255 255 255 / 0.26)' : 'rgb(80 96 108 / 0.09)'
    g.beginPath()
    g.arc(0, 0, r, 0, 7)
    g.stroke()
  }
  marks(g)
}
const marks = (g: G) => {
  g.fillStyle = '#4a5560'
  for (let i = 1; i < 12; i++) {
    g.save()
    g.rotate(i * 30 * RAD)
    g.fillRect(-1, -R + 7, 2, i % 3 ? 8 : 14)
    g.restore()
  }
  // twelve: the only place that matters here
  g.fillStyle = '#b3261c'
  g.beginPath()
  g.moveTo(-7, -R + 5)
  g.lineTo(7, -R + 5)
  g.lineTo(0, -R + 19)
  g.fill()
}

/** One hand. `near`: under the lens, and in focus. */
function body(g: G, b: Blade, near: boolean): void {
  if (near) {
    const q = g.createLinearGradient(0, -b.W / 2, 0, b.W / 2)
    q.addColorStop(0, b.ink[2])
    q.addColorStop(0.09, b.ink[1])
    q.addColorStop(0.5, b.ink[0])
    q.addColorStop(0.92, b.ink[1])
    q.addColorStop(1, '#07080b')
    g.fillStyle = q
  } else g.fillStyle = b.ink[b.tape ? 1 : 0]
  g.fill(b.shape)
  if (!near) {
    // one edge takes the light
    g.save()
    g.clip(b.shape)
    g.fillStyle = b.ink[b.tape ? 2 : 1]
    g.fillRect(-60, -b.W, 300, b.W * 0.78)
    g.restore()
  }
}
const tapeOn = (g: G, b: Blade, near: boolean) => {
  const h = b.W * 0.95
  g.fillStyle = '#141416'
  g.beginPath()
  g.moveTo(b.r0, -h)
  g.lineTo(b.r1, -h * 1.05)
  for (let i = 0; i <= 8; i++) g.lineTo(b.r1 + (i % 2 ? 0.35 : -0.2), -h * 1.05 + (h * 2.1 * i) / 8)
  g.lineTo(b.r0, h)
  for (let i = 0; i <= 8; i++) g.lineTo(b.r0 + (i % 2 ? -0.35 : 0.2), h - (h * 2 * i) / 8)
  g.fill()
  if (!near) return
  g.lineWidth = 0.09
  for (let i = 0; i * 0.32 < b.r1 - b.r0; i++) {
    g.strokeStyle = i % 2 ? 'rgb(120 122 130 / 0.34)' : 'rgb(0 0 0 / 0.6)'
    g.beginPath()
    g.moveTo(b.r0 + i * 0.32, -h)
    g.lineTo(b.r0 + i * 0.32, h)
    g.stroke()
  }
  for (let y = -h + 0.2; y < h; y += 0.36) {
    g.strokeStyle = 'rgb(150 152 160 / 0.16)'
    g.beginPath()
    g.moveTo(b.r0, y)
    g.lineTo(b.r1, y)
    g.stroke()
  }
}
/** The line itself. It reads from left to right on both sides of the dial. */
function text(g: G, b: Blade, flip: boolean, a = 1): void {
  g.save()
  g.fillStyle = `rgb(244 248 255 / ${a})`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `600 40px ${FONT}`
  for (const w of b.words) {
    g.save()
    // on the left half the pieces trade places too, so that the line is never upside down nor backwards
    g.translate(flip ? b.r0 + b.r1 - w.at : w.at, 0)
    if (flip) g.rotate(Math.PI)
    g.scale(b.f / 40, b.f / 40)
    g.fillText(w.t, 0, 3)
    g.restore()
  }
  g.restore()
}
/** Is this hand on the left half? Then its line runs from the tip to the middle. */
export const flips = (deg: number) => deg % 360 > 180
/** Where piece `i` is along the hand. */
export const spot = (b: Blade, i: number, deg: number) => (flips(deg) ? b.r0 + b.r1 - b.words[i].at : b.words[i].at)

const cap = (g: G, near: boolean) => {
  g.fillStyle = near ? '#8f9aa4' : '#79858f'
  g.beginPath()
  g.arc(0, 0, 9, 0, 7)
  g.fill()
  g.fillStyle = '#dfe5e8'
  g.beginPath()
  g.arc(-1.4, -1.8, 5.4, 0, 7)
  g.fill()
}
/** Red wax on the glass: from the hand to the top. Grains, not a line. */
export function wax(g: G, r: number, a0: number, a1: number): void {
  if (a1 - a0 < 0.2) return
  const n = Math.ceil((a1 - a0) / 1.4)
  g.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    const b = a0 + ((a1 - a0) * (i + 1.25)) / n
    g.strokeStyle = `rgb(${196 + rnd(i) * 26} ${34 + rnd(i + 3) * 18} 28 / ${0.72 + rnd(i + 9) * 0.26})`
    g.lineWidth = 3.1 + rnd(i + 5) * 1.5
    g.beginPath()
    g.arc(0, 0, r + (rnd(i + 7) - 0.5) * 0.9, (a - 90) * RAD, (Math.min(b, a1) - 90) * RAD)
    g.stroke()
  }
}
export const waxR = (b: Blade) => Math.min(R - 6, b.L + 9)

export interface Scene {
  blades: Blade[]
  /** Degrees from the top, one for each blade. */
  deg: number[]
  /** The hand under the lens. */
  on: number
  wax: { n: number; a0: number; a1: number } | null
  /** Hands that can be marked now, lit at the tip. */
  lit: number[]
}
/** The dial with the naked eye: 0,0 is the middle and a unit is `u` pixels. */
export function face(g: G, s: Scene): void {
  for (let i = N - 1; i >= 0; i--) {
    const b = s.blades[i]
    g.save()
    g.rotate((s.deg[i] - 90) * RAD)
    g.save()
    // the shadow falls down and to the right whatever the hand does
    const a = -(s.deg[i] - 90) * RAD
    const d = 1.6 + (N - i) * 0.05
    g.translate(Math.cos(a) * d - Math.sin(a) * d * 1.4, Math.sin(a) * d + Math.cos(a) * d * 1.4)
    g.fillStyle = 'rgb(30 40 52 / 0.2)'
    g.fill(b.shape)
    g.restore()
    body(g, b, false)
    if (b.tape) tapeOn(g, b, false)
    else text(g, b, flips(s.deg[i]))
    if (s.lit.includes(b.n)) {
      g.strokeStyle = 'rgb(214 44 32 / 0.95)'
      g.lineWidth = 1.8
      g.stroke(b.shape)
    }
    g.restore()
  }
  cap(g, false)
  if (s.wax) wax(g, waxR(s.blades[s.wax.n - 1]), s.wax.a0, s.wax.a1)
}

export interface View {
  /** Diameter of the lens in pixels, and pixels in a unit of the dial. */
  D: number
  u: number
  /** What is in the middle, in units, and how the picture is turned, in radians. */
  x: number
  y: number
  turn: number
  /** 0..1: how much of the last line is still in the eye (hand 01), and how new the line is after a turn. */
  ghost: number
  fresh: number
  ghostText: string
  calm: boolean
  off: boolean
}
/** The same dial, twenty times larger. */
export function glass(g: G, s: Scene, v: View): void {
  const z = ZOOM * v.u
  const half = v.D / 2
  const see = half / z + 1
  g.save()
  g.fillStyle = v.off ? '#a9b6c2' : '#d9dfe1'
  g.fillRect(0, 0, v.D, v.D)
  g.translate(half, half)
  const calm = v.calm && s.on > 0 && !s.blades[s.on - 1].tape
  if (calm) {
    calmly(g, s.blades[s.on - 1], v)
    g.restore()
    return shine(g, v)
  }
  g.rotate(-v.turn)
  g.scale(z, z)
  g.translate(-v.x, -v.y)
  // brushed steel: rings around the middle of the dial
  const r = Math.hypot(v.x, v.y)
  const w = Math.atan2(v.y, v.x)
  const open = Math.min(Math.PI, see / Math.max(4, r) + 0.1)
  for (let q = Math.floor((r - see) / 0.42); q * 0.42 < r + see; q++) {
    if (q < 1) continue
    const a = rnd(q)
    g.strokeStyle = a > 0.5 ? `rgb(255 255 255 / ${(a - 0.4) * 0.6})` : `rgb(70 86 100 / ${(0.55 - a) * 0.34})`
    g.lineWidth = 0.08 + rnd(q + 9) * 0.3
    g.beginPath()
    g.arc(0, 0, q * 0.42, w - open, w + open)
    g.stroke()
  }
  if (r + see > R - 20) marks(g)
  const near = (b: Blade, deg: number) => {
    const a = (deg - 90) * RAD
    const along = v.x * Math.cos(a) + v.y * Math.sin(a)
    const off = Math.abs(-v.x * Math.sin(a) + v.y * Math.cos(a))
    return off < see + b.W * 2 && along > -40 && along < b.L + see + 8
  }
  for (let i = N - 1; i >= 0; i--) {
    const b = s.blades[i]
    if (b.n === s.on || !near(b, s.deg[i])) continue
    // the others are nearer to the glass or further from it: out of focus
    g.save()
    g.rotate((s.deg[i] - 90) * RAD)
    g.globalAlpha = 0.3
    g.lineWidth = 1.1
    g.lineJoin = 'round'
    g.strokeStyle = b.ink[1]
    g.stroke(b.shape)
    g.globalAlpha = 0.5
    g.fillStyle = b.ink[1]
    g.fill(b.shape)
    g.restore()
  }
  if (s.on > 0) {
    const b = s.blades[s.on - 1]
    const deg = s.deg[s.on - 1]
    g.save()
    g.rotate((deg - 90) * RAD)
    g.save()
    g.translate(0.5, 0.9)
    g.fillStyle = 'rgb(24 34 46 / 0.3)'
    g.fill(b.shape)
    g.restore()
    body(g, b, true)
    g.save()
    g.clip(b.shape)
    // scratches along it, and the dust that was there all the time
    for (let i = 0; i < 22; i++) {
      g.strokeStyle = `rgb(200 214 240 / ${0.05 + rnd(i + b.n) * 0.09})`
      g.lineWidth = 0.05
      const y = (rnd(i * 3 + b.n) - 0.5) * b.W
      const x0 = rnd(i * 7 + b.n) * b.L
      g.beginPath()
      g.moveTo(x0, y)
      g.lineTo(x0 + 8 + rnd(i) * 40, y + (rnd(i + 2) - 0.5) * 0.4)
      g.stroke()
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = 'rgb(214 222 236 / 0.4)'
      g.beginPath()
      g.arc(rnd(i * 5 + b.n) * b.L, (rnd(i * 11 + b.n) - 0.5) * b.W, 0.05 + rnd(i) * 0.07, 0, 7)
      g.fill()
    }
    g.restore()
    if (b.tape) tapeOn(g, b, true)
    else text(g, b, flips(deg), v.fresh)
    g.restore()
  }
  if (r < see + 10) cap(g, true)
  if (s.wax) wax(g, waxR(s.blades[s.wax.n - 1]), s.wax.a0, s.wax.a1)
  g.restore()
  if (v.ghost > 0) {
    // hand 01 was over before it could be read: what is left of it is in the eye
    g.save()
    g.translate(half, half)
    g.fillStyle = `rgb(16 22 38 / ${0.8 * v.ghost})`
    g.fillRect(-half, -24, v.D, 48)
    g.fillStyle = `rgb(244 248 255 / ${v.ghost})`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `600 ${v.D * 0.115}px ${FONT}`
    g.fillText(v.ghostText, 0, 2)
    g.restore()
  }
  shine(g, v)
}
/** Calm mode: the whole line at once, level, nothing sliding. */
function calmly(g: G, b: Blade, v: View): void {
  const size = v.D * 0.108
  const lh = size * 1.24
  g.font = `600 ${size}px ${FONT}`
  const rows: string[] = []
  for (const w of b.words) {
    const last = rows[rows.length - 1]
    if (last && g.measureText(`${last} ${w.t}`).width < v.D * 0.76) rows[rows.length - 1] = `${last} ${w.t}`
    else rows.push(w.t)
  }
  const h = rows.length * lh + 30
  const q = g.createLinearGradient(0, -h / 2, 0, h / 2)
  q.addColorStop(0, b.ink[2])
  q.addColorStop(0.05, b.ink[1])
  q.addColorStop(0.5, b.ink[0])
  q.addColorStop(1, b.ink[1])
  g.fillStyle = q
  g.fillRect(-v.D, -h / 2, v.D * 2, h)
  g.fillStyle = `rgb(244 248 255 / ${v.fresh})`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  rows.forEach((t, i) => g.fillText(t, 0, (i - (rows.length - 1) / 2) * lh + 2))
}
/** The thickness of the lens: darker at the rim, a window of light above. */
function shine(g: G, v: View): void {
  const h = v.D / 2
  const q = g.createRadialGradient(h, h, h * 0.62, h, h, h)
  q.addColorStop(0, 'rgb(14 18 28 / 0)')
  q.addColorStop(0.86, 'rgb(14 18 28 / 0.2)')
  q.addColorStop(1, 'rgb(10 12 20 / 0.62)')
  g.fillStyle = q
  g.fillRect(0, 0, v.D, v.D)
  g.fillStyle = 'rgb(255 255 255 / 0.13)'
  g.beginPath()
  g.ellipse(h * 0.72, h * 0.3, h * 0.46, h * 0.13, -0.42, 0, 7)
  g.fill()
}
/** What the lens shows while it lies on the table: threads of wine-coloured felt. */
export function felt(g: G, D: number, off: boolean): void {
  g.fillStyle = off ? '#33162a' : '#6d1a30'
  g.fillRect(0, 0, D, D)
  for (let i = 0; i < 150; i++) {
    const X = rnd(i) * D
    const Y = rnd(i + 200) * D
    g.strokeStyle = off ? `rgb(${70 + rnd(i + 5) * 60} 40 78 / 0.5)` : `rgb(${130 + rnd(i + 5) * 90} ${30 + rnd(i + 6) * 40} ${56 + rnd(i + 7) * 30} / 0.55)`
    g.lineWidth = 1.5 + rnd(i + 8) * 2.6
    g.beginPath()
    g.moveTo(X, Y)
    g.quadraticCurveTo(X + (rnd(i + 11) - 0.5) * 70, Y + (rnd(i + 12) - 0.5) * 70, X + (rnd(i + 13) - 0.5) * 90, Y + (rnd(i + 14) - 0.5) * 90)
    g.stroke()
  }
  shine(g, { D } as View)
}
