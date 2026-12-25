// What the visitor draws: strokes that stay exactly as they were made. They only tremble where Cassy touches them,
// and the moment she lets go they stop where they are. Her handwriting lives here too.
import { clamp, hash, INK, mix, PAPER, type G2, type Pt } from './scp085-cassy'
import { write } from '../../ui/finger'

export const RED = '#d23a26'
/** Flat list x, y, x, y… in the units of the sheet. */
export type Stroke = number[]
export type Kind = 'floor' | 'ball' | 'door' | 'dog' | 'bench' | 'ink' | 'still' | 'hat' | 'small' | 'seat' | 'tall' | 'rope'
export interface Thing {
  k: Kind
  s: Stroke[]
  /** How far it was carried from where it was drawn. */
  x: number
  y: number
  /** 1 shut, less when it swings on its hinge. */
  sx: number
  hinge: number
  /** 0 ink on paper, 1 alive in her hands. */
  wake: number
  /** Leaning, while she holds it. */
  r: number
  box: Box
}
export interface Box { x0: number; y0: number; x1: number; y1: number; w: number; h: number; cx: number; cy: number }

export function boxOf(s: Stroke[]): Box {
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9]
  for (const q of s) for (let i = 0; i < q.length; i += 2) {
    x0 = Math.min(x0, q[i])
    x1 = Math.max(x1, q[i])
    y0 = Math.min(y0, q[i + 1])
    y1 = Math.max(y1, q[i + 1])
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }
}
export const thing = (k: Kind, s: Stroke[], o: Partial<Thing> = {}): Thing => ({ k, s, x: 0, y: 0, sx: 1, hinge: 0, wake: 0, r: 0, ...o, box: boxOf(s) })
/** Where the box is now. */
export const now = (t: Thing): Box => ({ ...t.box, x0: t.box.x0 + t.x, x1: t.box.x1 + t.x, y0: t.box.y0 + t.y, y1: t.box.y1 + t.y, cx: t.box.cx + t.x, cy: t.box.cy + t.y })
/** Makes the place it was carried to its own, and lays it on its side when asked. */
export function bake(t: Thing, turn = 0): void {
  const { cx, y1 } = t.box
  t.s = t.s.map((q) => q.map((_, i) => {
    if (!turn) return i % 2 ? q[i] + t.y : q[i] + t.x
    const j = i - (i % 2)
    const dx = q[j] - cx
    const dy = q[j + 1] - y1
    return i % 2 ? y1 + dx * turn + t.y : cx - dy * turn + t.x
  }))
  t.x = t.y = 0
  t.box = boxOf(t.s)
}
/** The highest ink between two points, in sheet units. */
export function topOf(t: Thing, a: number, b: number): number {
  let y = 1e9
  for (const q of t.s) for (let i = 0; i < q.length; i += 2) {
    if (q[i] + t.x >= a && q[i] + t.x <= b) y = Math.min(y, q[i + 1] + t.y)
    // a long straight stroke has few points: look between them as well
    if (i && (q[i] + t.x - a) * (q[i - 2] + t.x - a) < 0) y = Math.min(y, mix(q[i - 1], q[i + 1], (a - t.x - q[i - 2]) / (q[i] - q[i - 2])) + t.y)
  }
  return y > 1e8 ? now(t).y0 : y
}
/** The point of the ink nearest to p. */
export function nearest(t: Thing, p: Pt): Pt {
  let d = 1e9
  let o: Pt = p
  for (const q of t.s) for (let i = 0; i < q.length; i += 2) {
    const e = Math.hypot(q[i] + t.x - p[0], q[i + 1] + t.y - p[1])
    if (e < d) (d = e), (o = [q[i] + t.x, q[i + 1] + t.y])
  }
  return o
}
/** Does a stroke of it come back to where it started, or nearly? */
export const closed = (t: Thing) => t.s.some((q) => {
  const b = boxOf([q])
  return q.length > 12 && Math.hypot(q[0] - q[q.length - 2], q[1] - q[q.length - 1]) < Math.max(b.w, b.h) * 0.28
})

/** The height of the drawn floor at every step of 8, with gaps bridged and the ends carried on. */
export function profile(ss: Stroke[], W: number): { y: Float32Array; cover: number } {
  const n = Math.ceil(W / 8) + 1
  const y = new Float32Array(n).fill(NaN)
  for (const q of ss) for (let i = 2; i < q.length; i += 2) {
    const [ax, ay, bx, by] = [q[i - 2], q[i - 1], q[i], q[i + 1]]
    const m = Math.max(1, Math.ceil(Math.abs(bx - ax) / 4))
    for (let j = 0; j <= m; j++) {
      const c = Math.round(mix(ax, bx, j / m) / 8)
      const v = mix(ay, by, j / m)
      if (c >= 0 && c < n && !(y[c] < v)) y[c] = v
    }
  }
  const at = [...y.keys()].filter((i) => !Number.isNaN(y[i]))
  const cover = at.length / n
  if (!at.length) return { y: y.fill(0), cover: 0 }
  for (let i = 0; i < n; i++) if (Number.isNaN(y[i])) {
    const b = at.find((j) => j > i)
    let a: number | undefined
    for (const j of at) if (j < i) a = j
    y[i] = a === undefined ? y[b!] : b === undefined ? y[a] : mix(y[a], y[b], (i - a) / (b - a))
  }
  // a shoe is longer than the smallest bump
  const o = new Float32Array(n)
  for (let i = 0; i < n; i++) o[i] = (y[Math.max(0, i - 1)] + y[i] * 2 + y[Math.min(n - 1, i + 1)]) / 4
  return { y: o, cover }
}
export const along = (y: Float32Array) => (x: number) => {
  const i = clamp(x / 8, 0, y.length - 1.001)
  const a = Math.floor(i)
  return mix(y[a], y[a + 1], i - a)
}

/** The pencil: through the middles of the points, so a stroke looks the same while it is made and afterwards. */
export function pencil(g: G2, q: Stroke, w: number, move?: (x: number, y: number, i: number) => Pt): void {
  const n = q.length / 2
  const at = (i: number): Pt => (move ? move(q[i * 2], q[i * 2 + 1], i) : [q[i * 2], q[i * 2 + 1]])
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  let a = at(0)
  if (n === 1) {
    g.arc(a[0], a[1], w * 0.62, 0, 7)
    g.fill()
    return
  }
  g.moveTo(a[0], a[1])
  for (let i = 1; i < n; i++) {
    const b = at(i)
    g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    a = b
  }
  g.lineTo(a[0], a[1])
  g.stroke()
}
const shiver = (n: number) => (hash(n) - 0.5) * 2
/** Draws a thing where it is. `near` says how much of the floor is under her feet. */
export function drawThing(g: G2, t: Thing, w: number, seed: number, o: { solid?: boolean; fill?: boolean; near?: (x: number, y: number) => number; amp?: number } = {}): void {
  const { box: b } = t
  const amp = o.amp ?? 2.1
  const bend = t.sx < 0.999
  const c = Math.cos(t.r)
  const s = Math.sin(t.r)
  const place = (x: number, y: number, k: number, i: number): Pt => {
    if (k > 0.01) {
      x += shiver(seed * 3.1 + (i >> 1) * 1.7) * amp * k
      y += shiver(seed * 4.7 + (i >> 1) * 2.3 + 5) * amp * k
    }
    if (t.r) {
      const dx = x - b.cx
      const dy = y - b.y1
      x = b.cx + dx * c - dy * s
      y = b.y1 + dx * s + dy * c
    }
    if (bend) {
      const u = (x - t.hinge) / (b.w || 1)
      x = t.hinge + (x - t.hinge) * t.sx
      y = b.cy + (y - b.cy) * (1 + (1 - t.sx) * 0.15 * Math.abs(u))
    }
    return [x + t.x, y + t.y]
  }
  g.strokeStyle = g.fillStyle = RED
  let big = 0
  if (t.k === 'door') t.s.forEach((q, i) => {
    const z = boxOf([q])
    const m = boxOf([t.s[big]])
    if (z.w * z.h > m.w * m.h) big = i
  })
  // the frame stays in the paper when the leaf swings
  if (bend) pencil(g, t.s[big], w, (x, y) => [x + t.x, y + t.y])
  if (o.solid) {
    g.fillStyle = PAPER
    g.beginPath()
    const r: Pt[] = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]]
    r.forEach(([x, y], i) => {
      const p = place(x, y, 0, 0)
      i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])
    })
    g.closePath()
    g.fill()
    g.fillStyle = RED
  }
  // held in front of her, a round thing hides what is behind it
  if (o.fill) for (const q of t.s) {
    const z = boxOf([q])
    if (q.length < 12 || Math.hypot(q[0] - q[q.length - 2], q[1] - q[q.length - 1]) > Math.max(z.w, z.h) * 0.4) continue
    g.fillStyle = PAPER
    g.beginPath()
    for (let i = 0; i < q.length; i += 2) g.lineTo(q[i] + t.x, q[i + 1] + t.y)
    g.fill()
    g.fillStyle = RED
  }
  t.s.forEach((q, j) => pencil(g, q, w + t.wake * 0.5, o.near || t.wake > 0.01 || bend || t.r ? (x, y, i) => place(x, y, Math.max(t.wake, o.near ? o.near(x + t.x, y + t.y) : 0), i + j * 57) : t.x || t.y ? (x, y) => [x + t.x, y + t.y] : undefined))
}

export interface Words { s: Pt[][]; len: number; shown: number; alpha: number; c: string; w: number; box: Box }
/** A sentence laid out on the paper, to be written stroke by stroke. */
export function words(text: string, x: number, y: number, w: number, h: number, c = INK): Words {
  const { strokes } = write(text, x, y, w, h)
  const s = strokes as Pt[][]
  return { s, len: s.reduce((n, q) => n + q.length, 0), shown: 0, alpha: 1, c, w: h * 0.115, box: boxOf(s.map((q) => q.flat())) }
}
/** Returns the point the pencil is at. */
export function drawWords(g: G2, t: Words): Pt {
  let left = t.shown
  let at: Pt = t.s[0]?.[0] ?? [0, 0]
  g.save()
  g.lineCap = g.lineJoin = 'round'
  // clean paper around the letters, so that they can be read over a drawing
  for (const [c, w] of [[PAPER, t.w + 7], [t.c, t.w]] as const) {
    left = t.shown
    g.strokeStyle = c
    g.lineWidth = w
    g.globalAlpha = t.alpha
    g.beginPath()
    for (const q of t.s) {
      if (left <= 0) break
      const n = Math.min(q.length, Math.ceil(left))
      q.slice(0, n).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])))
      if (n === 1) g.lineTo(q[0][0] + 0.1, q[0][1])
      at = q[n - 1]
      left -= q.length
    }
    g.stroke()
  }
  g.restore()
  return at
}

// ------------------------------------------------ Ruth's drawings, for whoever would rather not draw. She draws badly.
const arc = (x: number, y: number, r: number, a = 0, b = 6.5, ry = r, n = 26): Stroke => Array.from({ length: n + 1 }, (_, i) => {
  const t = mix(a, b, i / n)
  return [x + Math.cos(t) * r * (1 + Math.sin(i) * 0.012), y + Math.sin(t) * ry]
}).flat()
const path = (...p: number[]): Stroke => {
  const o: Stroke = []
  for (let i = 0; i < p.length - 2; i += 2) {
    const d = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1])
    const n = Math.max(2, Math.round(d / 9))
    for (let j = 0; j < n; j++) o.push(mix(p[i], p[i + 2], j / n) + shiver(i * 9 + j) * 0.9, mix(p[i + 1], p[i + 3], j / n) + shiver(i * 7 + j + 3) * 0.9)
  }
  return [...o, p[p.length - 2], p[p.length - 1]]
}
/** x is the middle, y the floor, u one of Cassy's hundredths. */
export const RUTH: Record<string, (x: number, y: number, u: number, W: number) => Stroke[]> = {
  floor: (_x, y, _u, W) => [Array.from({ length: 60 }, (_, i) => [W * 0.03 + (W * 0.94 * i) / 59, y + Math.sin(i * 0.31) * 9 + Math.sin(i * 0.83) * 3]).flat()],
  ball: (x, y, u) => [arc(x, y - 34 * u, 10 * u), arc(x - 9 * u, y - 34 * u, 10 * u, -0.85, 0.85)],
  door: (x, y, u) => [path(x - 23 * u, y, x - 23 * u, y - 112 * u, x + 23 * u, y - 113 * u, x + 23 * u, y), arc(x + 16 * u, y - 54 * u, 2.4 * u, 0, 6.5, 2.4 * u, 12), path(x - 15 * u, y - 100 * u, x + 14 * u, y - 100 * u, x + 14 * u, y - 68 * u, x - 15 * u, y - 68 * u, x - 15 * u, y - 100 * u)],
  dog: (x, y, u) => [
    [...path(x - 15 * u, y, x - 15 * u, y - 20 * u, x - 13 * u, y - 29 * u, x + 12 * u, y - 29 * u, x + 15 * u, y - 45 * u), ...path(x + 17 * u, y - 47 * u, x + 26 * u, y - 46 * u, x + 35 * u, y - 40 * u, x + 34 * u, y - 35 * u, x + 24 * u, y - 33 * u, x + 20 * u, y - 24 * u, x + 19 * u, y)],
    path(x + 19 * u, y, x + 14 * u, y, x + 13 * u, y - 15 * u, x - 8 * u, y - 14 * u, x - 9 * u, y, x - 15 * u, y), path(x + 17 * u, y - 47 * u, x + 12 * u, y - 44 * u, x + 13 * u, y - 34 * u, x + 18 * u, y - 38 * u), path(x - 14 * u, y - 28 * u, x - 21 * u, y - 36 * u, x - 22 * u, y - 43 * u), [x + 25 * u, y - 41 * u, x + 25.4 * u, y - 40.6 * u], arc(x + 34.5 * u, y - 39 * u, 1.3 * u, 0, 6.4, 1.3 * u, 7)],
  bench: (x, y, u) => [path(x - 52 * u, y - 25 * u, x + 52 * u, y - 25.5 * u, x + 52 * u, y - 21 * u, x - 52 * u, y - 20 * u, x - 52 * u, y - 25 * u), path(x - 44 * u, y - 20 * u, x - 45 * u, y), path(x + 44 * u, y - 21 * u, x + 45 * u, y)],
  hat: (x, y, u) => [arc(x, y - 24 * u, 13 * u, 0, 6.4, 3 * u), arc(x, y - 25 * u, 7.5 * u, Math.PI, Math.PI * 2, 10 * u, 14)],
  tree: (x, y, u) => [path(x - 4 * u, y, x - 3 * u, y - 46 * u), path(x + 5 * u, y, x + 3 * u, y - 46 * u), Array.from({ length: 50 }, (_, i) => { const a = (i / 49) * 6.4; const r = (24 + Math.sin(i * 1.15) * 3.4) * u; return [x + Math.cos(a) * r, y - 70 * u + Math.sin(a) * r * 0.95] }).flat()],
  flower: (x, y, u) => [path(x, y, x + 1 * u, y - 20 * u), arc(x + 1 * u, y - 23 * u, 2.4 * u, 0, 6.4, 2.4 * u, 10), Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 6.283; const r = (5.6 + Math.sin(a * 5) * 2.6) * u; return [x + u + Math.cos(a) * r, y - 23 * u + Math.sin(a) * r] }).flat()],
  stool: (x, y, u) => [path(x - 13 * u, y - 24 * u, x + 13 * u, y - 24 * u, x + 13 * u, y - 20 * u, x - 13 * u, y - 20 * u, x - 13 * u, y - 24 * u), path(x - 10 * u, y - 20 * u, x - 13 * u, y), path(x + 10 * u, y - 20 * u, x + 13 * u, y)],
}
