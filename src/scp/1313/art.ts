// SCP-1313: chalk and fur. Everything on this page is chalk on a board, drawn here stroke by stroke, and the only thing
// with a colour of its own is the fur. Shared by the page and by the tape.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export const CHALK = '#eaf1e6'
export const BROWN = '#c08a57'
export const BOARD = '#25443a'
export const rnd = (i: number) => {
  const v = Math.sin(i * 91.17 + 7.313) * 43758.5453
  return v - Math.floor(v)
}
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const ease = (k: number) => ((k = lim(k)), k * k * (3 - 2 * k))
export const sheet = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return c
}

// ------------------------------------------------------------------ strokes
/** A smooth line through the points. */
export function curve(p: Pt[], shut = false, n = 7): Pt[] {
  const at = (i: number) => (shut ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))])
  const o: Pt[] = []
  const end = shut ? p.length : p.length - 1
  for (let i = 0; i < end; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let j = 0; j < n; j++) {
      const t = j / n
      const f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)
      o.push([f(0), f(1)])
    }
  }
  o.push(shut ? p[0] : p[p.length - 1])
  return o
}
const ring = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2, n = 26): Pt[] => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(mix(a0, a1, i / n)) * rx, cy + Math.sin(mix(a0, a1, i / n)) * ry])
const lengthOf = (p: Pt[]) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0)
/** The first k of a line. */
const upTo = (p: Pt[], k: number): Pt[] => {
  if (k >= 1) return p
  let left = lengthOf(p) * Math.max(0, k)
  const o: Pt[] = [p[0]]
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
    if (d >= left) {
      const q = d ? left / d : 0
      o.push([mix(p[i - 1][0], p[i][0], q), mix(p[i - 1][1], p[i][1], q)])
      break
    }
    left -= d
    o.push(p[i])
  }
  return o
}
/** One chalk line. The tooth of the board comes later, from grain(). `boil` moves it a hair, as if drawn again. */
export function chalk(g: G, p: Pt[], w: number, c = CHALK, k = 1, boil = 0) {
  if (k <= 0 || p.length < 2) return
  const q = upTo(p, k)
  g.strokeStyle = c
  g.lineCap = g.lineJoin = 'round'
  for (const [f, a, s] of [[1, 0.8, 0], [0.5, 0.75, 1]] as const) {
    g.lineWidth = w * f
    const was = g.globalAlpha
    g.globalAlpha = was * a
    g.beginPath()
    q.forEach(([x, y], i) => {
      const j = (n: number) => (rnd(i * 3.1 + n + s * 40 + boil * 17) - 0.5) * w * 0.16
      g.lineTo(x + j(1), y + j(2))
    })
    g.stroke()
    g.globalAlpha = was
  }
}
/** Several lines one after the other: k runs over all of them. */
export function draw(g: G, all: Pt[][], w: number, c = CHALK, k = 1, boil = 0) {
  const L = all.map(lengthOf)
  let left = L.reduce((a, b) => a + b, 0) * k
  all.forEach((p, i) => {
    if (left > 0) chalk(g, p, w, c, left / (L[i] || 1), boil)
    left -= L[i]
  })
}
/** The tooth of the board: little holes that eat every chalk line in the same places. */
export function toothOf(): HTMLCanvasElement {
  const c = sheet(320, 320)
  const g = c.getContext('2d')!
  const d = g.createImageData(320, 320)
  let run = 0
  for (let i = 0; i < 320 * 320; i++) {
    run = run * 0.45 + Math.random() * 0.55
    const v = Math.random() * 0.5 + run * 0.5
    d.data[i * 4 + 3] = v > 0.56 ? Math.min(235, (v - 0.56) * 1150) : v > 0.44 ? 40 : 0
  }
  g.putImageData(d, 0, 0)
  return c
}
export function grain(g: G, tooth: HTMLCanvasElement, x: number, y: number, w: number, h: number, a = 1) {
  g.save()
  g.globalCompositeOperation = 'destination-out'
  g.globalAlpha = a
  g.fillStyle = g.createPattern(tooth, 'repeat')!
  g.fillRect(x, y, w, h)
  g.restore()
}

// ------------------------------------------------------------------ the hand that writes: a box 1 high, the foot at 1
const s = (...p: Pt[]) => p
const GLYPH: Record<string, { w: number; p: Pt[][] }> = {
  '0': { w: 0.6, p: [curve([[0.3, 0.03], [0.07, 0.3], [0.08, 0.74], [0.3, 0.98], [0.53, 0.72], [0.52, 0.27]], true)] },
  '1': { w: 0.4, p: [s([0.06, 0.24], [0.27, 0.03], [0.26, 0.5], [0.27, 0.99])] },
  '2': { w: 0.6, p: [curve([[0.07, 0.25], [0.2, 0.05], [0.44, 0.07], [0.5, 0.29], [0.32, 0.6], [0.06, 0.95]]).concat([[0.32, 0.94], [0.57, 0.96]])] },
  '3': { w: 0.58, p: [curve([[0.08, 0.13], [0.28, 0.02], [0.48, 0.17], [0.4, 0.4], [0.2, 0.47]]).concat(curve([[0.2, 0.47], [0.45, 0.53], [0.53, 0.76], [0.32, 0.98], [0.04, 0.89]]))] },
  '4': { w: 0.62, p: [s([0.38, 0.03], [0.05, 0.66], [0.6, 0.64]), s([0.43, 0.38], [0.41, 0.99])] },
  '5': { w: 0.58, p: [s([0.51, 0.04], [0.15, 0.05]).concat(curve([[0.15, 0.05], [0.1, 0.43], [0.33, 0.38], [0.53, 0.62], [0.4, 0.93], [0.05, 0.94]]))] },
  '7': { w: 0.58, p: [s([0.05, 0.06], [0.54, 0.04], [0.36, 0.45], [0.23, 0.99])] },
  '9': { w: 0.58, p: [curve([[0.5, 0.2], [0.3, 0.02], [0.07, 0.22], [0.17, 0.47], [0.4, 0.42], [0.5, 0.2], [0.49, 0.55], [0.43, 0.99]])] },
  x: { w: 0.66, p: [curve([[0.06, 0.4], [0.22, 0.52], [0.42, 0.86], [0.62, 0.98]]), curve([[0.61, 0.39], [0.44, 0.55], [0.22, 0.84], [0.04, 0.99]])] },
  '+': { w: 0.62, p: [s([0.06, 0.6], [0.54, 0.59]), s([0.31, 0.36], [0.3, 0.85])] },
  '-': { w: 0.58, p: [s([0.05, 0.6], [0.51, 0.59])] },
  '/': { w: 0.62, p: [s([0.06, 0.6], [0.54, 0.59]), ring(0.3, 0.38, 0.025, 0.03, 0, 6.3, 6), ring(0.3, 0.82, 0.025, 0.03, 0, 6.3, 6)] },
  '=': { w: 0.66, p: [s([0.05, 0.49], [0.62, 0.48]), s([0.05, 0.73], [0.61, 0.74])] },
  '@': { w: 1.15, p: [curve([[0.58, 0.16], [0.86, 0.26], [1.02, 0.56], [0.86, 0.88], [0.58, 1], [0.3, 0.88], [0.13, 0.56], [0.3, 0.26]], true), ring(0.24, 0.2, 0.13, 0.13, 2.3, 6.6, 12), ring(0.92, 0.2, 0.13, 0.13, 2.8, 7.2, 12), ring(0.58, 0.76, 0.18, 0.15, 0, 6.3, 14), ring(0.58, 0.69, 0.06, 0.04, 0, 6.3, 8), ring(0.42, 0.49, 0.025, 0.03, 0, 6.3, 6), ring(0.74, 0.49, 0.025, 0.03, 0, 6.3, 6), s([0.34, 0.39], [0.48, 0.44]), s([0.82, 0.39], [0.68, 0.44])] },
}
const KERN = 0.05
export const widthOf = (t: string) => [...t].reduce((a, c) => a + GLYPH[c].w + KERN, -KERN) + (/^[+\-/]./.test(t) ? 0.1 : 0)
/** How much of a term is its sign. */
export const signOf = (t: string) => (/^[+\-/]./.test(t) ? GLYPH[t[0]].w + KERN + 0.1 : 0)
/** Where the x of a term is, from its left edge: [left, width], or null. */
export const xIn = (t: string): Pt | null => {
  const i = t.indexOf('x')
  return i < 0 ? null : [widthOf(t.slice(0, i + 1)) - GLYPH.x.w + (/^[+\-/]./.test(t) && i === 1 ? 0.1 : 0), GLYPH.x.w]
}
/** Writes a term. 0,0 is its left edge at mid height; k is how much of it is written. */
export function write(g: G, t: string, size: number, k = 1, c = CHALK, boil = 0, thick = 0.075) {
  g.save()
  g.translate(0, -size / 2)
  const all: Pt[][] = []
  let x = 0
  ;[...t].forEach((q, i) => {
    for (const p of GLYPH[q].p) all.push(p.map(([a, b]) => [(a + x) * size, b * size]))
    x += GLYPH[q].w + KERN + (i === 0 && /^[+\-/]./.test(t) ? 0.1 : 0)
  })
  draw(g, all, Math.max(2.4, size * thick), c, k, boil)
  g.restore()
}
/** Fur along a line: short brown hairs, all falling a little to the same side. len in pixels, k 0..1. */
export function hairs(g: G, a: Pt, b: Pt, len: number, k: number, seed: number, blow = 0, both = true) {
  if (k <= 0) return
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const n = Math.round(d / Math.max(0.8, len * 0.075))
  const [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  g.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const r = (j: number) => rnd(seed + i * 5.7 + j)
    if (r(1) > k * 1.4) continue
    const q = r(2)
    const side = both ? (i % 2 ? 1 : -1) : 1
    const l = len * (0.5 + r(3) * 0.7) * Math.min(1, k * 1.2)
    const [x, y] = [a[0] + ux * d * q, a[1] + uy * d * q]
    const lean = (r(4) - 0.42) * 0.9 + blow
    g.strokeStyle = ['#6b4226', '#8a5630', '#a8713f', '#c99a62'][Math.floor(r(5) * 4)]
    g.lineWidth = Math.max(1, len * 0.075)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + ux * l * lean * 0.4 - uy * side * l * 0.6, y + uy * l * lean * 0.4 + ux * side * l * 0.6, x + ux * l * lean - uy * side * l * 0.85, y + uy * l * lean + ux * side * l * 0.85 + l * 0.12)
    g.stroke()
  }
}
/** Two round ears, sitting on the arms of an x that is `w` wide. 0,0 is the middle, at the height of the ears. */
export function ears(g: G, w: number, k: number, twitch = 0, c = BROWN, boil = 0) {
  if (k <= 0) return
  const r = w * 0.2
  for (const q of [-1, 1]) {
    g.save()
    g.translate(q * w * 0.4, 0)
    g.rotate(q * (0.32 + (q > 0 ? twitch : -twitch * 0.4)))
    g.scale(1, ease(k))
    // half moons filled with the side of the chalk: from afar they have to say bear
    g.beginPath()
    g.moveTo(-r * 0.95, 0)
    g.bezierCurveTo(-r * 1.3, -r * 2.1, r * 1.3, -r * 2.1, r * 0.95, 0)
    g.quadraticCurveTo(0, r * 0.35, -r * 0.95, 0)
    g.fillStyle = c
    g.globalAlpha *= 0.62
    g.fill()
    g.globalAlpha /= 0.62
    chalk(g, curve([[-r * 0.95, 0], [-r * 0.98, -r * 0.95], [0, -r * 1.62], [r * 0.98, -r * 0.95], [r * 0.95, 0]], false, 5), Math.max(2.2, w * 0.085), c, 1, boil)
    if (k > 0.8) hairs(g, [-r * 0.7, -r * 1.3], [r * 0.7, -r * 1.4], w * 0.1, 0.8, 40 + q, 0, false)
    g.restore()
  }
}

// ------------------------------------------------------------------ the bear. 0,0 is the middle of her face; the floor is at 238
const both = (p: Pt[]): Pt[] => [...p, ...p.slice(1, -1).reverse().map(([x, y]) => [-x, y] as Pt)]
const HEAD = curve(both([[0, -49], [25, -47], [45, -33], [58, -8], [66, 18], [53, 42], [30, 56], [0, 61]]), true)
const BODY = curve(both([[0, -34], [44, -32], [86, -6], [114, 48], [126, 122], [119, 188], [84, 228], [0, 236]]), true)
const ARM = curve([[-20, -16], [4, -24], [24, -10], [29, 42], [27, 92], [30, 118], [18, 138], [-8, 140], [-26, 122], [-25, 92], [-29, 40]], true)
const EAR = curve([[-17, 12], [-19, -8], [-7, -21], [8, -20], [19, -7], [17, 12], [0, 18]], true)
const FOOT = curve([[-32, 6], [-26, -18], [0, -25], [27, -18], [33, 6], [20, 22], [0, 25], [-21, 22]], true)
const SNOUT = curve(both([[0, -17], [16, -14], [26, 4], [24, 21], [12, 30], [0, 31]]), true)
type Part = 'head' | 'body' | 'arm' | 'ear' | 'foot' | 'snout'
const SHAPE: Record<Part, Pt[]> = { head: HEAD, body: BODY, arm: ARM, ear: EAR, foot: FOOT, snout: SNOUT }
/** Which way the hair falls, and how pale it is. */
const COAT: Record<Part, { n: number; len: number; dir: (x: number, y: number) => number; pale: (x: number, y: number) => number }> = {
  body: { n: 6200, len: 17, dir: (x, y) => Math.PI / 2 - (x / 126) * (y < 60 ? 0.95 : 0.35), pale: (x, y) => 0.6 - y / 260 + (Math.abs(x) > 70 && y < 70 ? 0.18 : 0) - (Math.abs(x) < 36 && y < 120 ? 0.2 : 0) },
  head: { n: 3600, len: 11, dir: (x, y) => Math.atan2(y - 6 + (y < -12 ? -10 : 8), x || 0.01) + (y < -20 ? (x > 0 ? 0.5 : -0.5) : 0), pale: (x, y) => 0.42 + (Math.abs(x) > 38 ? 0.26 : 0) + (y < -30 ? 0.12 : 0) - (Math.abs(Math.abs(x) - 21) < 11 && Math.abs(y + 9) < 10 ? 0.34 : 0) },
  arm: { n: 2500, len: 14, dir: (x) => Math.PI / 2 - x * 0.012, pale: (_, y) => 0.42 - y / 330 },
  ear: { n: 460, len: 8, dir: (x, y) => Math.atan2(y - 8, x || 0.01), pale: (x, y) => (Math.hypot(x, y + 2) < 9 ? 0 : 0.42) },
  foot: { n: 700, len: 9, dir: (x, y) => Math.atan2(y, x || 0.01), pale: () => 0.2 },
  snout: { n: 900, len: 6, dir: (x, y) => Math.atan2(y + 6, x || 0.01), pale: (_, y) => 0.74 - (y < -4 ? 0.14 : 0) },
}
const INKS = ['#2c1a10', '#3d2415', '#52301b', '#6b4125', '#835230', '#9c683d', '#b5824f', '#cb9d68', '#dab783']
const path = (g: G, p: Pt[]) => {
  g.beginPath()
  p.forEach(([x, y]) => g.lineTo(x, y))
  g.closePath()
}
/** A flat shape. */
export const path1 = (g: G, p: Pt[], c: string) => (path(g, p), (g.fillStyle = c), g.fill())
const PAD = 26
function coat(part: Part, k: number): HTMLCanvasElement {
  const p = SHAPE[part]
  const X = p.map((q) => q[0])
  const Y = p.map((q) => q[1])
  const [x0, x1, y0, y1] = [Math.min(...X) - PAD, Math.max(...X) + PAD, Math.min(...Y) - PAD, Math.max(...Y) + PAD]
  const c = sheet((x1 - x0) * k, (y1 - y0) * k)
  const g = c.getContext('2d')!
  g.scale(k, k)
  g.translate(-x0, -y0)
  path(g, p)
  g.fillStyle = part === 'snout' ? '#8a5c36' : '#3a2214'
  g.fill()
  const o = COAT[part]
  const in2d = new Path2D()
  p.forEach(([x, y]) => in2d.lineTo(x, y))
  in2d.closePath()
  const dots: Pt[] = []
  for (let i = 0; dots.length < o.n && i < o.n * 4; i++) {
    const [x, y] = [mix(x0 + PAD, x1 - PAD, rnd(i * 1.7 + 3)), mix(y0 + PAD, y1 - PAD, rnd(i * 2.3 + 11))]
    // the canvas is scaled: ask in pixels
    if (g.isPointInPath(in2d, (x - x0) * k, (y - y0) * k)) dots.push([x, y])
  }
  // hair lies downwards, so the lower rows go first and the upper ones cover them
  dots.sort((a, b) => b[1] - a[1])
  g.lineCap = 'round'
  dots.forEach(([x, y], i) => {
    const a = o.dir(x, y) + (rnd(i * 3.3) - 0.5) * 0.7
    const l = o.len * (0.6 + rnd(i * 4.1) * 0.8)
    const v = lim(o.pale(x, y) + (rnd(i * 5.9) - 0.5) * 0.42)
    g.strokeStyle = INKS[Math.round(v * (INKS.length - 1))]
    g.lineWidth = 0.9 + rnd(i * 6.1) * 0.9
    const b = a + (rnd(i * 7.7) - 0.5) * 0.8
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l * 0.5 + Math.cos(b) * l * 0.5, y + Math.sin(a) * l * 0.5 + Math.sin(b) * l * 0.5)
    g.stroke()
  })
  return c
}

export interface Pose {
  /** Where she is looking, -1..1 each way. */
  hx?: number
  hy?: number
  tilt?: number
  /** 0 calm to 1 furious. */
  cross?: number
  jaw?: number
  /** Arms: 0 hanging, 1 paw up against the glass. */
  l?: number
  r?: number
  breath?: number
  lean?: number
  blink?: number
  /** Ears laid back. */
  back?: number
  boil?: number
  /** How much of the outline is drawn. */
  k?: number
  /** 0 chalk to 1 fur. */
  fur?: number
  /** Colour behind the chalk outline. */
  bg?: string
  /** Only the head. */
  bust?: boolean
}
export interface Bear { draw(g: G, p: Pose): void }
/** scale: pixels in a unit, for the size she is seen at. The coats are painted once, when they are first needed. */
export function makeBear(scale: number): Bear {
  const store: Partial<Record<Part, HTMLCanvasElement>> = {}
  const coatOf = (p: Part) => (store[p] ??= coat(p, scale))
  /** A part in fur, in chalk, or with the fur still climbing. */
  const part = (g: G, n: Part, P: Pose, line: number, fur: number, wide = 1) => {
    const p = SHAPE[n]
    const X = p.map((q) => q[0])
    const Y = p.map((q) => q[1])
    const [x0, y0, y1] = [Math.min(...X) - PAD, Math.min(...Y) - PAD, Math.max(...Y) + PAD]
    if (fur < 1 && line > 0) {
      if (line >= 1) {
        path(g, p)
        g.fillStyle = P.bg ?? BOARD
        g.fill()
      }
      chalk(g, p, 3.4 * wide, CHALK, line, P.boil)
      // a few hairs, so that nobody takes her for a cushion
      if (line >= 1 && n !== 'snout') for (let i = 2; i < p.length; i += n === 'ear' ? 9 : 6) {
        const [a, b] = p[i]
        const f = COAT[n].dir(a, b)
        chalk(g, [[a, b], [a + Math.cos(f) * 8, b + Math.sin(f) * 8]], 1.9 * wide, CHALK, 1, P.boil)
      }
    }
    if (fur > 0) {
      const c = coatOf(n)
      g.save()
      if (fur < 1) {
        const y = mix(y1, y0, fur)
        g.beginPath()
        g.moveTo(x0, y1)
        for (let i = 0; i <= 40; i++) g.lineTo(mix(x0, -x0, i / 40), y + (i % 2 ? -9 : 7) + rnd(i * 9.1) * 8)
        g.lineTo(-x0, y1)
        g.closePath()
        g.clip()
      }
      g.drawImage(c, x0, y0, c.width / scale, c.height / scale)
      g.restore()
    }
  }
  const at = (g: G, x: number, y: number, r: number, f: () => void, sx = 1) => {
    g.save()
    g.translate(x, y)
    g.rotate(r)
    g.scale(sx, 1)
    f()
    g.restore()
  }
  return {
    draw(g, P) {
      const { hx = 0, hy = 0, tilt = 0, cross = 0.5, jaw = 0, breath = 0, lean = 0, blink = 0, back = 0, k = 1, fur = 0, boil = 0, l = 0, r = 0 } = P
      // drawn from the ears down; the fur climbs the other way
      const L = (a: number, b: number) => lim((k - a) / (b - a))
      const F = (a: number, b: number) => lim((fur - a) / (b - a))
      const ink = CHALK
      g.save()
      if (!P.bust) {
        at(g, lean * 5, breath * -2, lean * 0.03, () => part(g, 'body', P, L(0.5, 0.86), F(0.08, 0.6)))
        for (const q of [-1, 1]) {
          at(g, q * 62, 216, q * 0.16, () => {
            part(g, 'foot', P, L(0.88, 0.97), F(0, 0.12))
            if (fur > 0.12 || k > 0.96) {
              const c = fur > 0.12 ? '#1d120c' : ink
              for (const [x, y, a, b] of [[0, 8, 14, 9], [-17, -6, 4.6, 5.4], [-6, -12, 4.6, 5.8], [7, -12, 4.6, 5.8], [18, -6, 4.6, 5.4]]) fur > 0.12 ? oval(g, c, x, y, a, b) : chalk(g, ring(x, y, a, b, 0, 6.3, 10), 2, c, 1, boil)
            }
          })
        }
        const arm = (q: number, up: number) => at(g, q * mix(86, 92, up) + lean * 5, mix(54, 62, up), q * mix(-0.02, -2.72, ease(up)), () => {
          part(g, 'arm', P, L(0.7, 0.94), F(0.04, 0.5))
          const pad = up > 0.55
          if (fur > 0.12 || k > 0.96) {
            if (pad) for (const [x, y, a, b] of [[0, 108, 15, 11], [-15, 126, 5, 5.6], [-5, 131, 5, 5.6], [6, 131, 5, 5.6], [16, 125, 5, 5.6]]) fur > 0.12 ? oval(g, '#241610', x, y, a, b) : chalk(g, ring(x, y, a, b, 0, 6.3, 10), 2.2, ink, 1, boil)
            for (let i = 0; i < 5; i++) chalk(g, curve([[-17 + i * 8.6, 133], [-18 + i * 9, 143], [-16 + i * 8.6, 153]], false, 3), 3.6, fur > 0.12 ? '#e4d6bb' : ink, 1, boil)
          }
        }, q)
        arm(-1, l)
        arm(1, r)
      }
      g.translate(lean * 9 + hx * 9, hy * 7 - breath * 2)
      g.rotate(tilt)
      for (const q of [-1, 1]) at(g, q * (45 - back * 2) - hx * 7, -36 - hy * 5 + back * 7, q * (0.42 + back * 0.55), () => part(g, 'ear', P, L(0, 0.1), F(0.86, 0.96)), q)
      part(g, 'head', P, L(0.1, 0.34), F(0.5, 0.9))
      const real = fur > 0.8
      // eyes: small, close together, not amused
      if (k > 0.34) for (const q of [-1, 1]) {
        g.save()
        g.translate(q * 21 + hx * 8, -8 + hy * 6)
        const open = 1 - blink * 0.92
        if (real) {
          oval(g, '#170d08', 0, 0, 6.6, 6 * open)
          if (blink < 0.5) oval(g, '#7a4a1e', hx * 1.4, hy * 1.2, 4.1, 4.1), oval(g, '#0b0604', hx * 1.8, hy * 1.6, 2.5), oval(g, '#fff', hx * 1.4 - 1.5, hy * 1.4 - 1.8, 1.1)
        } else if (blink < 0.5) oval(g, ink, hx, hy, 3.6)
        else chalk(g, [[-5, 0], [5, 0]], 2.4, ink, 1, boil)
        // the brow comes down over it
        const y = mix(-12, -5.500, cross)
        const c = real ? '#2a180d' : ink
        chalk(g, [[q * -7, y + cross * 5.500], [q * 1, y + cross * 1.500], [q * 10, y - cross * 4]], real ? 4.6 : 2.8, c, 1, boil)
        g.restore()
      }
      g.translate(hx * 13, 25 + hy * 10)
      if (jaw > 0.02 && k >= 1) {
        // under the snout: a dark mouth and the lower teeth
        g.save()
        g.translate(0, 20 + jaw * 15)
        oval(g, '#1a0c09', 0, -4, 17, 8 + jaw * 12)
        for (const q of [-1, 1]) poly(g, '#efe6d2', [q * 8, 6 + jaw * 3, q * 12, 5 + jaw * 3, q * 11, -5]), poly(g, '#efe6d2', [q * 9, -12 - jaw * 6, q * 13, -12 - jaw * 6, q * 11.500, 0])
        g.restore()
      }
      part(g, 'snout', P, L(0.36, 0.46), F(0.82, 0.94))
      if (k > 0.44) {
        const c = real ? '#140b08' : ink
        if (real) {
          path(g, curve(both([[0, -14], [9, -13], [12, -6], [5, 1], [0, 3]]), true, 4))
          g.fillStyle = c
          g.fill()
          oval(g, 'rgb(255 255 255 / 0.4)', -3, -10.500, 3.6, 1.6)
        } else for (let i = 0; i < 4; i++) chalk(g, [[-9 + i, -11 + i * 3.4], [9 - i, -11 + i * 3.4]], 3.4, c, 1, boil)
        chalk(g, [[0, 3], [0, 13]], real ? 2.6 : 2.4, c, 1, boil)
        const d = mix(-2, 6, cross)
        for (const q of [-1, 1]) chalk(g, curve([[0, 13], [q * 8, 15 + d * 0.2], [q * 17, 14 + d]], false, 4), real ? 2.6 : 2.4, c, 1, boil)
      }
      g.restore()
    },
  }
}
export function oval(g: G, c: string, x: number, y: number, a: number, b = a, r = 0) {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7)
  g.fill()
}
export function poly(g: G, c: string, p: number[]) {
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.closePath()
  g.fill()
}

// ------------------------------------------------------------------ things, in chalk. Each one stands with its foot at 0,0
/** broken: 0 whole, 1 on the floor. iron: the new one. 100 units is a person's waist. */
export function chair(g: G, broken: number, iron: boolean, boil = 0) {
  const w = iron ? 5.4 : 3.4
  const c = CHALK
  if (broken < 1) {
    const b = broken
    const leg = (x: number, a: number) => chalk(g, [[x, -52 + b * 6], [x + a * b * 26, 0]], w, c, 1, boil)
    for (const [x, a] of [[-32, -1], [32, 1], [-22, -0.6], [22, 0.6]]) leg(x, a)
    chalk(g, [[-37, -54 + b * 6], [37, -54 + b * 4]], w * 1.5, c, 1, boil)
    chalk(g, [[-30, -56], [-31, -128]], w, c, 1, boil)
    chalk(g, [[30, -56], [31, -128]], w, c, 1, boil)
    for (const y of iron ? [-126, -108, -90, -72] : [-124, -100]) chalk(g, [[-31, y], [31, y]], w, c, 1, boil)
    if (iron) for (const [x, y] of [[-32, -54], [32, -54], [-31, -126], [31, -126], [0, -54]]) oval(g, c, x, y, 4.6)
    return
  }
  for (const p of [[[-86, -3], [-34, -8]], [[-60, -14], [-88, -34]], [[60, -4], [104, -9]], [[84, -5], [78, -36]], [[-104, -8], [-74, -4]], [[42, -3], [66, -22]]] as Pt[][]) chalk(g, p, w, c, 1, boil)
  chalk(g, [[88, -2], [112, -62]], w, c, 1, boil)
  chalk(g, [[106, 0], [128, -56]], w, c, 1, boil)
  chalk(g, [[95, -20], [113, -14]], w, c, 1, boil)
}
export function jar(g: G, label: string, level: number, boil = 0) {
  const p = curve([[-23, -4], [-26, -26], [-25, -50], [-17, -58], [17, -58], [25, -50], [26, -26], [23, -4], [0, 0]], true, 5)
  path(g, p)
  g.fillStyle = BOARD
  g.fill()
  g.save()
  g.clip()
  g.globalAlpha = 0.5
  for (let y = -3; y > -3 - 50 * level; y -= 4.5) chalk(g, [[-27, y], [27, y - 1.5]], 3, '#e8c98d', 1, boil)
  g.restore()
  chalk(g, p, 3, CHALK, 1, boil)
  chalk(g, [[-20, -62], [20, -62], [20, -69], [-20, -69], [-20, -62]], 3, CHALK, 1, boil)
  g.fillStyle = CHALK
  g.fillRect(-20, -40, 40, 19)
  g.fillStyle = BOARD
  g.font = '800 13px Archivo, sans-serif'
  g.textAlign = 'center'
  g.fillText(label, 0, -25.500, 38)
}
/** The crate seen from the front: `gate` 0 up, 1 shut. Split in two so that she can be inside. */
export function crate(g: G, front: boolean, gate: number, label: string, boil = 0) {
  if (!front) {
    path(g, [[-104, 0], [-104, -236], [104, -236], [104, 0]])
    g.fillStyle = '#162b24'
    g.fill()
    for (let i = 1; i < 6; i++) chalk(g, [[-104 + i * 35, -4], [-104 + i * 35, -232]], 1.6, 'rgb(234 241 230 / 0.35)', 1, boil)
    return
  }
  if (gate > 0) {
    const y = mix(-236, 0, gate)
    for (let i = 0; i < 6; i++) chalk(g, [[-86 + i * 34.4, Math.max(-236, y - 232)], [-86 + i * 34.4, y]], 7, CHALK, 1, boil)
    for (const q of [4, 118]) if (y - q > -236) chalk(g, [[-100, y - q], [100, y - q]], 7, CHALK, 1, boil)
  }
  chalk(g, [[-106, 2], [-106, -238], [106, -238], [106, 2]], 6, CHALK, 1, boil)
  chalk(g, [[-116, 3], [116, 3]], 6, CHALK, 1, boil)
  path(g, [[-112, -274], [112, -274], [112, -240], [-112, -240]])
  g.fillStyle = CHALK
  g.fill()
  g.fillStyle = BOARD
  g.font = '700 25px "Big Shoulders Stencil", Archivo, sans-serif'
  g.textAlign = 'center'
  g.fillText(label, 0, -248, 210)
}
/** The head of the team: cap, jacket, a clipboard. `up` lifts the arm that points. */
export function chief(g: G, up: number, nod: number, boil = 0) {
  const c = CHALK
  const w = 3.3
  const solid = (p: Pt[], f = BOARD) => (path(g, p), (g.fillStyle = f), g.fill(), chalk(g, p, w, c, 1, boil))
  solid([[-24, -108], [-20, 0], [-4, 0], [0, -90], [4, 0], [20, 0], [24, -108], [-24, -108]])
  solid(curve([[-28, -106], [-32, -160], [-22, -186], [0, -192], [22, -186], [32, -160], [28, -106], [0, -102]], true, 5))
  chalk(g, [[0, -188], [1, -106]], 2, c, 1, boil)
  // a key on her back pocket would not be seen, so it is on the chest
  chalk(g, ring(13, -156, 4.6, 4.6, 0, 6.3, 9), 2, c, 1, boil)
  chalk(g, [[13, -151], [13, -138], [17, -138]], 2, c, 1, boil)
  g.save()
  g.translate(0, -204)
  g.rotate(nod * 0.16)
  solid(ring(0, -10, 16, 19))
  path(g, [[-18, -14], [-17, -28], [0, -35], [17, -28], [18, -14]])
  g.fillStyle = c
  g.fill()
  chalk(g, [[-29, -13], [18, -13]], 4.5, c, 1, boil)
  chalk(g, [[-9, -6], [-7, -6]], 3, c, 1, boil)
  chalk(g, [[5, -6], [7, -6]], 3, c, 1, boil)
  chalk(g, [[-6, 2], [5, 2]], 2, c, 1, boil)
  g.restore()
  const e = mix(0.25, 1.75, ease(up))
  const [sx, sy] = [-29, -172]
  const [mx, my] = [sx - Math.sin(e) * 30, sy + Math.cos(e) * 30]
  chalk(g, [[sx, sy], [mx, my], [mx - Math.sin(e + 0.15) * 28, my + Math.cos(e + 0.15) * 28]], 9, c, 1, boil)
  chalk(g, [[29, -172], [38, -142], [16, -128]], 9, c, 1, boil)
  path(g, [[-2, -146], [24, -150], [28, -114], [2, -110]])
  g.fillStyle = c
  g.fill()
}
/** The eraser: felt under, wood on top. Drawn in w by h. */
export function eraser(g: G, w: number, h: number, boil = 0) {
  path(g, [[2, h * 0.5], [w - 2, h * 0.5], [w - 5, h - 2], [5, h - 2]])
  g.fillStyle = '#9fb1a4'
  g.fill()
  for (let i = 1; i < 12; i++) chalk(g, [[(w / 12) * i, h * 0.56], [(w / 12) * i - 2, h - 3]], 1.4, '#25443a', 1, boil)
  path(g, curve([[1, h * 0.52], [3, h * 0.1], [w * 0.5, 2], [w - 3, h * 0.1], [w - 1, h * 0.52]], false, 5))
  g.fillStyle = CHALK
  g.fill()
  chalk(g, [[8, h * 0.3], [w * 0.6, h * 0.24]], 1.6, '#8fa79a', 1, boil)
}
export function phone(g: G, off: number, boil = 0) {
  const body = curve([[-40, 0], [-34, -24], [-18, -36], [18, -36], [34, -24], [40, 0]], false, 5)
  path(g, body)
  g.fillStyle = BOARD
  g.fill()
  chalk(g, body, 3, CHALK, 1, boil)
  chalk(g, [[-41, 0], [41, 0]], 3, CHALK, 1, boil)
  chalk(g, ring(0, -17, 12, 11), 2.4, CHALK, 1, boil)
  for (let i = 0; i < 8; i++) oval(g, CHALK, Math.cos(i * 0.785) * 7.6, -17 + Math.sin(i * 0.785) * 7, 1.3)
  g.save()
  g.translate(0, -42 - off * 34)
  g.rotate(-off * 0.35)
  chalk(g, curve([[-37, 5], [-34, -6], [0, -11], [34, -6], [37, 5]], false, 5), 10, CHALK, 1, boil)
  g.restore()
  if (off > 0.05) chalk(g, curve([[-36, -36 - off * 24], [-54, -18], [-48, -4], [-38, -6]], false, 5), 2, CHALK, 1, boil)
}
