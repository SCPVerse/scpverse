// SCP-066: wool, ribbon, felt and steel, all of it drawn here. The ball is a real set of windings in three dimensions, so
// that it can roll; everything else on the table is flat and lit from the upper left. Shared by the page and by the tape.
import { STRANDS } from './scp066-lines'
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
type V3 = [number, number, number]
export const rnd = (i: number) => {
  const v = Math.sin(i * 77.13 + 11.71) * 43758.5453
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
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
/** One colour on the way to another. */
export const tint = (a: string, b: string, k: number) => {
  const [p, q] = [hex(a), hex(b)]
  return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join(' ')})`
}
export const oval = (g: G, c: string, x: number, y: number, rx: number, ry = rx, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r, 0, 7)
  g.fill()
}
export const path = (g: G, d: string, fill: string | null, line?: string, w = 1) => {
  const p = new Path2D(d)
  if (fill) (g.fillStyle = fill), g.fill(p)
  if (line) (g.strokeStyle = line), (g.lineWidth = w), (g.lineCap = g.lineJoin = 'round'), g.stroke(p)
}
const poly = (g: G, c: string, p: Pt[]) => {
  g.fillStyle = c
  g.beginPath()
  p.forEach(([x, y]) => g.lineTo(x, y))
  g.closePath()
  g.fill()
}
/** The shadow of something that stands on the table. */
export const shade = (g: G, x: number, y: number, rx: number, ry: number, a = 0.32, c = '48 26 14') => {
  g.save()
  g.translate(x, y)
  g.scale(1, ry / rx)
  const q = g.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx)
  q.addColorStop(0, `rgb(${c} / ${a})`)
  q.addColorStop(0.6, `rgb(${c} / ${a * 0.55})`)
  q.addColorStop(1, `rgb(${c} / 0)`)
  g.fillStyle = q
  g.fillRect(-rx, -rx, rx * 2, rx * 2)
  g.restore()
}

// ------------------------------------------------------------------ yarn
/** A smooth line through three points or more. */
export const through = (p: Pt[], n = 10): Pt[] => {
  const o: Pt[] = []
  const at = (i: number) => p[lim(i, 0, p.length - 1)]
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let j = 0; j < n; j++) {
      const t = j / n
      const f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)
      o.push([f(0), f(1)])
    }
  }
  o.push(p[p.length - 1])
  return o
}
const trace = (g: G, p: Pt[]) => {
  g.beginPath()
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
}
/** The twist: short slanted marks along the line, every `gap` pixels. */
const twist = (g: G, p: Pt[], w: number, gap: number, lean = 0.55) => {
  g.beginPath()
  let left = gap * 0.5
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const l = Math.hypot(dx, dy)
    if (!l) continue
    const [ux, uy] = [dx / l, dy / l]
    while (left <= l) {
      const [x, y] = [a[0] + ux * left, a[1] + uy * left]
      const h = w * 0.42
      g.moveTo(x - uy * h - ux * h * lean, y + ux * h - uy * h * lean)
      g.lineTo(x + uy * h + ux * h * lean, y - ux * h + uy * h * lean)
      left += gap
    }
    left -= l
  }
  g.stroke()
}
/** One strand of wool. */
export function wool(g: G, p: Pt[], w: number, c: string, d: string, l: string) {
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = d
  g.lineWidth = w
  trace(g, p)
  g.stroke()
  g.strokeStyle = c
  g.lineWidth = w * 0.8
  trace(g, p)
  g.stroke()
  g.lineCap = 'round'
  g.strokeStyle = l
  g.lineWidth = Math.max(0.7, w * 0.16)
  twist(g, p, w * 0.72, Math.max(2.6, w * 0.58))
  g.strokeStyle = d
  g.globalAlpha *= 0.55
  g.lineWidth = Math.max(0.6, w * 0.12)
  twist(g, p.slice(1), w * 0.8, Math.max(2.6, w * 0.58))
  g.globalAlpha /= 0.55
}
/** The frayed end of a strand, below the knot. */
export function fray(g: G, x: number, y: number, a: number, w: number, c: string, d: string, l: string) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.lineCap = 'round'
  const n = Math.max(4, Math.round(w * 0.55))
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) - 0.5 : 0
    g.strokeStyle = i % 3 === 0 ? d : i % 3 === 1 ? c : l
    g.lineWidth = Math.max(1, w * 0.13)
    g.beginPath()
    g.moveTo(u * w * 0.4, 0)
    g.quadraticCurveTo(u * w * 0.9, w * 0.8, u * w * (1.5 + rnd(i) * 0.4), w * (1.25 + rnd(i + 4) * 0.5))
    g.stroke()
  }
  oval(g, d, 0, 0, w * 0.68, w * 0.52)
  oval(g, c, 0, -w * 0.05, w * 0.58, w * 0.42)
  g.strokeStyle = l
  g.lineWidth = Math.max(0.8, w * 0.12)
  g.beginPath()
  g.moveTo(-w * 0.36, w * 0.06)
  g.quadraticCurveTo(0, -w * 0.32, w * 0.36, w * 0.04)
  g.stroke()
  g.restore()
}

// ------------------------------------------------------------------ the ball
interface Wrap { u: V3; v: V3; n: V3; c: number; w: number; r: number; kind: 0 | 1 | 2; c1: string; c2: string; c3: string }
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
const HUES: [string, string, string][] = [['#7a4aa0', '#4a2768', '#a57cc6'], ['#6a3d90', '#3f205b', '#9569b8'], ['#8856ae', '#542f74', '#b48cd2'], ['#724298', '#45245f', '#9d74bf']]
const wraps: Wrap[] = []
{
  const add = (n0: V3, cs: number[], w: number, r: number, kind: 0 | 1 | 2, hue: (i: number) => [string, string, string]) => {
    const n = norm(n0)
    const u = norm(cross(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
    const v = cross(n, u)
    cs.forEach((c, i) => {
      const [c1, c2, c3] = hue(i)
      wraps.push({ n, u, v, c, w, r, kind, c1, c2, c3 })
    })
  }
  const band = (k: number, gap: number, at = 0) => Array.from({ length: k }, (_, i) => at + (i - (k - 1) / 2) * gap)
  const axes: V3[] = [[0.1, 1, 0.2], [1, 0.2, 0.15], [0.75, 0.75, -0.2], [-0.8, 0.6, 0.35], [0.2, 0.3, 1], [-0.35, 0.9, -0.6], [0.95, -0.35, 0.5], [0.45, 0.2, -0.95], [-0.6, -0.75, 0.6]]
  axes.forEach((a, j) => {
    add(a, band(j < 3 ? 15 : 8, 0.118, j < 3 ? 0 : (rnd(j) - 0.5) * 0.5), 0.135, 0.9 + j * 0.012, 0, (i) => HUES[(j + (i % 5 === 2 ? 1 : 0)) % 4])
    if (j === 3) add([0.3, 0.8, 0.55], band(1, 0, 0.12), 0.23, 0.98, 1, () => ['#d8a03c', '#96661a', '#f3cd78'])
    if (j === 5) add([0.9, -0.5, 0.15], band(1, 0, -0.1), 0.2, 1.0, 1, () => ['#96c8dc', '#4f8aa2', '#cfe9f3'])
    if (j === 6) add([-0.55, 0.8, 0.3], band(1, 0, -0.3), 0.23, 1.02, 2, () => ['#b293cf', '#69468a', '#dcc6ec'])
  })
  add([0.5, 0.86, -0.15], band(3, 0.125, 0.26), 0.135, 1.03, 0, (i) => HUES[i + 1])
  add([-0.75, 0.35, 0.5], band(1, 0, 0.3), 0.23, 1.05, 2, () => ['#9b74bd', '#573479', '#cbb0e0'])
  add([0.62, 0.7, 0.4], band(1, 0, -0.42), 0.16, 1.05, 1, () => ['#e2b458', '#9a6c1e', '#f7dc99'])
}
/** It is a mass, not a sphere: the same lumps in the same places, whichever way it lies. */
const lump = ([a, b, c]: V3) => 1 + 0.045 * Math.sin(a * 2.7 + b * 1.9) + 0.04 * Math.sin(b * 3.4 - c * 2.2 + 1) + 0.03 * Math.sin(c * 4.1 + a * 1.3 + 2)
export type Rot = [V3, V3, V3]
export const still = (): Rot => [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
/** Rolls it: dx, dy are how far it went, in radii. */
export function rolled(m: Rot, dx: number, dy: number): Rot {
  const a = Math.hypot(dx, dy)
  if (a < 1e-5) return m
  const k: V3 = [-dy / a, dx / a, 0]
  const [s, c] = [Math.sin(a), Math.cos(a)]
  const turn = (v: V3): V3 => {
    const q = cross(k, v)
    const d = (k[0] * v[0] + k[1] * v[1]) * (1 - c)
    return [v[0] * c + q[0] * s + k[0] * d, v[1] * c + q[1] * s + k[1] * d, v[2] * c + q[2] * s]
  }
  // the columns are the ball's own axes
  const col = (i: 0 | 1 | 2): V3 => turn([m[0][i], m[1][i], m[2][i]])
  const [p, q, r] = [col(0), col(1), col(2)]
  return [[p[0], q[0], r[0]], [p[1], q[1], r[1]], [p[2], q[2], r[2]]]
}
/** Draws it, centre at 0, 0. `cold` greys the wool after 18 April; `turns` is how fine the curves are. */
export function ball(g: G, R: number, m: Rot, cold = 0, turns = 46) {
  const at = (w: Wrap, t: number): V3 => {
    const s = Math.sqrt(1 - w.c * w.c)
    const [c, d] = [Math.cos(t) * s, Math.sin(t) * s]
    const p: V3 = [w.n[0] * w.c + w.u[0] * c + w.v[0] * d, w.n[1] * w.c + w.u[1] * c + w.v[1] * d, w.n[2] * w.c + w.u[2] * c + w.v[2] * d]
    const k = lump(p) * w.r * R
    return [0, 1, 2].map((i) => (m[i][0] * p[0] + m[i][1] * p[1] + m[i][2] * p[2]) * k) as V3
  }
  oval(g, '#3a1d54', 0, 0, R * 0.93)
  for (const w of wraps) {
    const runs: Pt[][] = []
    // how much each point faces the eye: a flat band narrows where it goes round the side
    const face: number[][] = []
    let now: Pt[] | null = null
    for (let i = 0; i <= turns; i++) {
      const p = at(w, (i / turns) * Math.PI * 2)
      if (p[2] > (w.kind ? 0 : -R * 0.12)) {
        if (!now) runs.push((now = [])), face.push([])
        now.push([p[0], p[1]])
        face[face.length - 1].push(Math.sqrt(lim(p[2] / Math.hypot(p[0], p[1], p[2]), 0.02)))
      } else now = null
    }
    const k = w.w * R
    const [c1, c2, c3] = cold ? [w.c1, w.c2, w.c3].map((c) => tint(c, '#4c4a5c', cold * 0.5).replace(/rgb\((\d+) (\d+) (\d+)\)/, (_, a, b, c) => `#${[a, b, c].map((v) => Number(v).toString(16).padStart(2, '0')).join('')}`)) : [w.c1, w.c2, w.c3]
    for (const [j, p] of runs.entries()) {
      if (p.length < 2) continue
      if (w.kind === 0) wool(g, p, k, c1, c2, c3)
      else if (w.kind === 1) ribbon(g, p, k, c1, c2, c3, face[j])
      else braid(g, p, k, c1, c2, c3, face[j])
    }
  }
  // light from the upper left, over everything
  g.save()
  g.globalCompositeOperation = 'source-atop'
  let q = g.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.1, -R * 0.1, -R * 0.1, R * 1.25)
  q.addColorStop(0, 'rgb(255 240 255 / 0.22)')
  q.addColorStop(0.4, 'rgb(255 240 255 / 0)')
  q.addColorStop(0.72, 'rgb(30 8 52 / 0.22)')
  q.addColorStop(1, 'rgb(24 6 44 / 0.66)')
  g.fillStyle = q
  g.fillRect(-R * 1.4, -R * 1.4, R * 2.8, R * 2.8)
  g.restore()
}
/** A band as wide as `f` says at each point. */
const band = (g: G, col: string, p: Pt[], w: number, f: number[]) => {
  const l: Pt[] = []
  const r: Pt[] = []
  p.forEach(([x, y], i) => {
    const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const h = (w * f[i]) / 2
    l.push([x - ((b[1] - a[1]) / d) * h, y + ((b[0] - a[0]) / d) * h])
    r.unshift([x + ((b[1] - a[1]) / d) * h, y - ((b[0] - a[0]) / d) * h])
  })
  poly(g, col, [...l, ...r])
}
function ribbon(g: G, p: Pt[], w: number, c: string, d: string, l: string, f: number[]) {
  for (const [col, k] of [[d, 1.14], [c, 1], [l, 0.74], [c, 0.62]] as const) band(g, col, p, w * k, f)
  g.strokeStyle = d
  g.globalAlpha *= 0.32
  g.lineWidth = Math.max(0.5, w * 0.04)
  twist(g, p.slice(2, -2), w * 0.8, w * 0.14, 0)
  g.globalAlpha /= 0.32
}
export function braid(g: G, p: Pt[], w0: number, c: string, d: string, l: string, f: number[] = p.map(() => 1)) {
  band(g, d, p, w0 * 1.06, f)
  // leaves that lean in from either side, one over the other
  let left = 0
  let side = 1
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]]
    const l0 = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (!l0) continue
    const w = w0 * f[i]
    const [ux, uy] = [(b[0] - a[0]) / l0, (b[1] - a[1]) / l0]
    const an = Math.atan2(uy, ux)
    while (left <= l0) {
      const x = a[0] + ux * left - uy * side * w * 0.21
      const y = a[1] + uy * left + ux * side * w * 0.21
      oval(g, d, x, y, w * 0.4, w * 0.25, an - side * 0.62)
      oval(g, c, x, y, w * 0.35, w * 0.19, an - side * 0.62)
      oval(g, l, x - uy * side * w * 0.03, y + ux * side * w * 0.03, w * 0.2, w * 0.045, an - side * 0.62)
      side = -side
      left += Math.max(1.5, w * 0.27)
    }
    left -= l0
  }
}
/** The two beads that opened that day. open 0..1; lx, ly is where the light is, -1..1. */
export function beads(g: G, R: number, open: number, lx: number, ly: number) {
  if (open <= 0) return
  const k = ease(open)
  for (const s of [-1, 1]) {
    const [x, y, r] = [s * R * 0.31 + lx * R * 0.05, -R * 0.02 + ly * R * 0.05 + (s > 0 ? -R * 0.05 : 0), R * (s > 0 ? 0.135 : 0.155)]
    // the wool parts around it
    g.save()
    g.translate(x, y)
    oval(g, '#24103a', 0, 0, r * 1.34, r * 1.34 * k)
    g.beginPath()
    g.ellipse(0, 0, r * 1.2, r * 1.2 * k, 0, 0, 7)
    g.clip()
    const q = g.createRadialGradient(-lx * r * 0.4, -ly * r * 0.4, r * 0.1, 0, 0, r)
    q.addColorStop(0, '#cfd9dd')
    q.addColorStop(0.55, '#8ea1a9')
    q.addColorStop(1, '#4b5a63')
    g.fillStyle = q
    g.beginPath()
    g.arc(0, 0, r, 0, 7)
    g.fill()
    // a hole for the thread, as in any bead, and the light it is looking at
    oval(g, '#2b333a', lx * r * 0.42, ly * r * 0.42, r * 0.3)
    oval(g, 'rgb(255 255 255 / 0.95)', lx * r * 0.42 - r * 0.22, ly * r * 0.42 - r * 0.26, r * 0.15)
    g.restore()
    g.strokeStyle = '#8856ae'
    g.lineWidth = R * 0.05
    g.lineCap = 'round'
    for (const e of [-1, 1]) {
      g.beginPath()
      g.ellipse(x, y, r * 1.36, r * 1.36 * k, 0, e < 0 ? Math.PI * 1.08 : 0.08 * Math.PI, e < 0 ? Math.PI * 1.92 : 0.92 * Math.PI)
      g.stroke()
    }
  }
}

// ------------------------------------------------------------------ the table
/** Pale boards with their grain, painted once. */
export function table(g: G, w: number, h: number, tall: boolean) {
  g.fillStyle = '#e4c795'
  g.fillRect(0, 0, w, h)
  const bh = tall ? 132 : 178
  for (let j = 0; j * bh < h; j++) {
    const y = j * bh
    g.fillStyle = ['#e6ca99', '#dfc08c', '#e9cfa1', '#e2c592'][j % 4]
    g.fillRect(0, y, w, bh)
    g.save()
    g.beginPath()
    g.rect(0, y, w, bh)
    g.clip()
    const kx = rnd(j + 3) * w
    const ky = y + bh * (0.3 + rnd(j + 8) * 0.4)
    for (let i = 0; i < 20; i++) {
      const y0 = y + (i + rnd(i + j * 31)) * (bh / 19)
      g.strokeStyle = `rgb(150 98 46 / ${0.1 + rnd(i * 3 + j) * 0.16})`
      g.lineWidth = 0.8 + rnd(i + j * 7) * 1.8
      g.beginPath()
      for (let x = -20; x <= w + 20; x += 26) {
        const d = Math.hypot((x - kx) / 120, (y0 - ky) / 26)
        const push = (Math.sign(y0 - ky) || 1) * 11 * Math.exp(-d * d)
        g.lineTo(x, y0 + Math.sin(x * 0.005 + j * 2 + i * 0.2) * 5 + push)
      }
      g.stroke()
    }
    if (j % 2 === 1) for (const [r, a] of [[9, 0.3], [6, 0.35], [3, 0.55]]) oval(g, `rgb(128 78 34 / ${a})`, kx, ky, r * 1.5, r)
    g.restore()
    g.fillStyle = 'rgb(104 62 26 / 0.5)'
    g.fillRect(0, y + bh - 2, w, 2)
    g.fillStyle = 'rgb(255 240 208 / 0.5)'
    g.fillRect(0, y + bh, w, 1.5)
  }
  const q = g.createRadialGradient(w * 0.42, h * 0.3, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.8)
  q.addColorStop(0, 'rgb(255 246 222 / 0.5)')
  q.addColorStop(0.5, 'rgb(255 240 210 / 0)')
  q.addColorStop(1, 'rgb(92 48 18 / 0.36)')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
}

// ------------------------------------------------------------------ the safe-deposit box
export interface Box { x: number; w: number; /** back rim, front rim, foot */ y0: number; y1: number; y2: number; lid: number }
/** What is behind the ball: the open lid, the inside of the box. shut 0..1 is the lid on its way down. */
export function boxBack(g: G, b: Box, shut: number) {
  const { x, w, y0, y1, y2 } = b
  const l = x - w / 2
  shade(g, x + w * 0.06, y2 - 2, w * 0.66, (y2 - y1) * 0.8 + 14, 0.42)
  if (shut < 0.5) lidPlate(g, b, shut)
  // inside: felt, darker under the back wall
  const t = w * 0.028
  g.fillStyle = '#8f877a'
  g.beginPath()
  g.roundRect(l, y0, w, y1 - y0 + 6, 5)
  g.fill()
  g.fillStyle = '#c9c1b2'
  g.fillRect(l + 3, y0, w - 6, 3)
  g.fillStyle = '#255a44'
  g.fillRect(l + t, y0 + t * 0.7, w - t * 2, y1 - y0)
  const q = g.createLinearGradient(0, y0, 0, y1)
  q.addColorStop(0, 'rgb(6 26 18 / 0.62)')
  q.addColorStop(0.45, 'rgb(6 26 18 / 0.2)')
  q.addColorStop(1, 'rgb(6 26 18 / 0.05)')
  g.fillStyle = q
  g.fillRect(l + t, y0 + t * 0.7, w - t * 2, y1 - y0)
  g.fillStyle = 'rgb(180 220 196 / 0.16)'
  for (let i = 0; i < 70; i++) g.fillRect(l + t + rnd(i) * (w - t * 2), y0 + t + rnd(i + 90) * (y1 - y0 - t), 2.2, 1)
}
export function lidPlate(g: G, b: Box, shut: number) {
  const { x, w, y0, y1, lid } = b
  // the free edge comes up, over and down
  const an = mix(1.35, 0, ease(shut))
  const e = y0 - Math.sin(an) * lid + Math.cos(an) * (y1 - y0) * (shut > 0.02 ? 1 : 0)
  const wide = w * (1 + Math.sin(an) * 0.05) / 2
  const top = Math.min(e, y0)
  const inner = e < y0
  poly(g, '#7d7568', [[x - wide - 2, e], [x + wide + 2, e], [x + w / 2 + 2, y0 + 2], [x - w / 2 - 2, y0 + 2]])
  poly(g, inner ? '#b4ab9b' : '#a59c8c', [[x - wide + 3, e + (inner ? 3 : -3)], [x + wide - 3, e + (inner ? 3 : -3)], [x + w / 2 - 3, y0], [x - w / 2 + 3, y0]])
  if (inner && y0 - e > 26) {
    const h = y0 - e
    // the felt inside the lid
    poly(g, '#2f6b52', [[x - wide + 14, e + 13], [x + wide - 14, e + 13], [x + w / 2 - 16, y0 - 4], [x - w / 2 + 16, y0 - 4]])
    poly(g, 'rgb(255 255 255 / 0.05)', [[x - wide + 14, e + 13], [x - wide * 0.1, e + 13], [x - w * 0.24, y0 - 4], [x - w / 2 + 16, y0 - 4]])
    for (const s of [-1, 1]) for (const v of [0.12, 0.9]) oval(g, '#e6dfd0', x + s * mix(wide, w / 2, v) - s * 7, e + h * v, 2.6)
  } else if (!inner) {
    // from above: a number plate and the ring to pull it by
    const h = y1 - y0
    const k = (e - y0) / h
    g.save()
    g.translate(x, y0)
    g.scale(1, Math.max(0.05, k))
    g.fillStyle = '#bdb4a3'
    g.beginPath()
    g.roundRect(-w * 0.42, h * 0.14, w * 0.84, h * 0.72, 8)
    g.fill()
    g.strokeStyle = 'rgb(80 72 60 / 0.5)'
    g.lineWidth = 2
    g.stroke()
    g.fillStyle = '#ded7c8'
    g.beginPath()
    g.roundRect(-w * 0.14, h * 0.3, w * 0.28, h * 0.4, 4)
    g.fill()
    g.stroke()
    g.fillStyle = '#4a4338'
    g.font = `800 ${Math.round(h * 0.27)}px Archivo, sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('066', 0, h * 0.51)
    g.restore()
  }
  void top
}
/** What is in front of it: the near wall, where the strands hang over. */
export function boxFront(g: G, b: Box) {
  const { x, w, y1, y2 } = b
  const l = x - w / 2
  const q = g.createLinearGradient(l, 0, l + w, 0)
  q.addColorStop(0, '#c3bbab')
  q.addColorStop(0.35, '#b1a898')
  q.addColorStop(1, '#8d8475')
  g.fillStyle = q
  g.beginPath()
  g.roundRect(l, y1, w, y2 - y1, [2, 2, 7, 7])
  g.fill()
  g.fillStyle = '#ddd6c8'
  g.fillRect(l, y1, w, 4)
  g.fillStyle = 'rgb(60 50 38 / 0.35)'
  g.fillRect(l, y1 + 4, w, 1.6)
  g.fillRect(l + 4, y2 - 5, w - 8, 2)
  g.strokeStyle = 'rgb(255 255 255 / 0.14)'
  g.lineWidth = 1
  for (let i = 0; i < 9; i++) {
    const y = y1 + 9 + rnd(i) * (y2 - y1 - 16)
    g.beginPath()
    g.moveTo(l + 8 + rnd(i + 5) * w * 0.4, y)
    g.lineTo(l + w * (0.5 + rnd(i + 9) * 0.45), y)
    g.stroke()
  }
  for (const s of [l + 11, l + w - 11]) for (const y of [y1 + 14, y2 - 13]) if (y2 - y1 > 40 || y > y1 + 16) {
    oval(g, '#6f6759', s + 0.8, y + 1, 3.8)
    oval(g, '#ddd6c8', s, y, 3)
  }
}

// ------------------------------------------------------------------ what it gives
/** A chocolate cupcake, 100 wide, foot at 0. bites 0..3 have been taken; flame 0..1; lean is the breath on it. */
export function cupcake(g: G, bites: number, flame: number, lean: number, t: number, smoke = 0) {
  g.save()
  if (bites) {
    // each bite is a round one, and it takes the top first
    const at: [number, number, number][] = [[36, -84, 27], [-32, -80, 30], [4, -50, 26]]
    for (const [x, y, r] of at.slice(0, bites)) for (const [a, b] of [[0, 0], [r * 0.62, -r * 0.5], [-r * 0.58, -r * 0.52]]) {
      g.beginPath()
      g.rect(-90, -190, 180, 200)
      g.moveTo(x + a + r * 0.72, y + b)
      g.arc(x + a, y + b, r * 0.72, 0, Math.PI * 2, true)
      g.clip('evenodd')
    }
  }
  path(g, 'M-38 -46H38L29 0Q0 5 -29 0z', '#e9dcc3')
  for (let i = -4; i <= 4; i++) path(g, `M${i * 8.4} -45L${i * 6.5} 1`, null, i % 2 ? '#c5b08a' : '#d6c4a0', 2.6)
  path(g, 'M-44 -46Q-48 -58 -34 -62H34Q48 -58 44 -46Q22 -38 0 -40Q-22 -38 -44 -46z', '#6b3a22')
  path(g, 'M-40 -56Q-46 -74 -26 -78Q-28 -92 -8 -94Q0 -108 12 -96Q30 -94 28 -78Q46 -72 40 -56Q22 -47 0 -49Q-22 -47 -40 -56z', '#4a2415')
  path(g, 'M-33 -62Q-12 -54 30 -64M-22 -77Q-2 -70 22 -79M-6 -92Q2 -89 10 -93', null, '#7a4630', 4.5)
  path(g, 'M-30 -70Q-26 -76 -18 -76M-16 -88Q-12 -91 -6 -91', null, '#a8745a', 3)
  for (let i = 0; i < 9; i++) path(g, `M${-26 + rnd(i) * 52} ${-60 - rnd(i + 20) * 26}l${3 * (rnd(i + 3) - 0.5)} 4`, null, ['#d8a03c', '#96c8dc', '#d9758f'][i % 3], 3)
  g.restore()
  if (bites) {
    for (let i = 0; i < bites * 5; i++) oval(g, i % 2 ? '#6b3a22' : '#4a2415', (rnd(i + 60) - 0.5) * 130, 3 + rnd(i + 80) * 9, 1.6 + rnd(i) * 1.8)
    return
  }
  path(g, 'M-4.500 -98H4.500V-136H-4.500z', '#96c8dc')
  path(g, 'M-4.500 -106L4.500 -114M-4.500 -120L4.500 -128', null, '#fff8ea', 4)
  path(g, 'M0 -136V-142', null, '#3a2418', 2)
  if (flame > 0.02) {
    const w = Math.sin(t * 5) * 1.2 + lean * 15
    g.globalAlpha *= flame
    const q = g.createRadialGradient(w * 0.5, -154, 0, 0, -150, 62)
    q.addColorStop(0, 'rgb(255 214 120 / 0.55)')
    q.addColorStop(1, 'rgb(255 200 90 / 0)')
    g.fillStyle = q
    g.fillRect(-70, -216, 140, 130)
    path(g, `M0 -140C-9 -142 -9 -154 ${w * 0.6 - 2} -161C${w * 0.8} -165 ${w} -168 ${w} -${172 - Math.abs(lean) * 9}C${w + 3} -162 9 -154 7 -146Q5 -140 0 -140z`, '#f29b2e')
    path(g, `M0 -141C-5 -143 -4 -151 ${w * 0.5} -${160 - Math.abs(lean) * 6}C${w * 0.5 + 3} -152 5 -146 0 -141z`, '#ffe9a6')
    g.globalAlpha /= flame
  }
  if (smoke > 0) {
    g.globalAlpha *= smoke * 0.6
    path(g, `M0 -144C-9 -156 9 -166 ${Math.sin(t * 2) * 5} -180S${-8 + Math.sin(t * 1.6) * 6} -204 4 -${212 + (1 - smoke) * 26}`, null, '#8c8276', 3.4)
    g.globalAlpha /= smoke * 0.6
  }
}
/** A small calico kitten, about 150 high, foot at 0. */
export interface Cat { hx: number; hy: number; blink: number; tail: number; paw: number; px: number; py: number; stretch: number; happy: number; breath: number }
const FURS = { w: '#fbf4e6', wd: '#dccdb2', o: '#e0934a', od: '#b96c2a', k: '#3c3238', kd: '#231c22', p: '#eba49c' }
export function kitten(g: G, c: Cat) {
  const F = FURS
  g.save()
  g.scale(1 - c.stretch * 0.08, 1 + c.stretch * 0.13)
  // the tail, with its own opinion
  const t = c.tail
  const tl = through([[38, -14], [66, -8], [82 + t * 5, -30], [76 + t * 16, -62 - Math.abs(t) * 3]], 9)
  g.lineCap = g.lineJoin = 'round'
  for (const [col, w] of [[F.od, 17], [F.o, 14]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl), g.stroke()
  for (const [col, w] of [[F.kd, 17], [F.k, 14]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl.slice(18)), g.stroke()
  // sitting: haunches, belly, back
  const b = c.breath * 1.4
  path(g, `M-36 -4C-${54 + b} -20 -${47 + b} -58 -27 -84H27C${47 + b} -58 ${54 + b} -20 36 -4Q0 6 -36 -4z`, F.w, F.wd, 2)
  g.save()
  g.clip(new Path2D(`M-36 -4C-${54 + b} -20 -${47 + b} -58 -27 -84H27C${47 + b} -58 ${54 + b} -20 36 -4Q0 6 -36 -4z`))
  path(g, 'M20 -96C10 -70 22 -48 38 -40C56 -30 60 -60 60 -90z', F.o)
  path(g, 'M-64 -34C-44 -46 -32 -32 -34 -12C-36 4 -60 6 -64 -6z', F.k)
  path(g, 'M26 -26C40 -34 58 -24 56 -4H30C22 -8 20 -20 26 -26z', F.k)
  path(g, 'M30 -84l5 7M36 -74l6 6M34 -62l7 5', null, F.od, 2.6)
  g.restore()
  path(g, 'M-31 -5Q-42 -20 -28 -34M31 -5Q42 -20 28 -34', null, F.wd, 2.4)
  // hind toes
  for (const s of [-1, 1]) path(g, `M${s * 22} -9Q${s * 45} -12 ${s * 44} 0Q${s * 34} 5 ${s * 20} 1z`, s > 0 ? F.k : F.w, s > 0 ? F.kd : F.wd, 2)
  // front legs; one of them may be busy
  const leg = (s: number, up: number) => {
    const [x0, y0] = [s * 11, -52]
    let [x1, y1] = [s * 12, -4]
    if (up > 0) {
      const d = Math.hypot(c.px - x0, c.py - y0) || 1
      const r = Math.min(62, d)
      ;[x1, y1] = [mix(x1, x0 + ((c.px - x0) / d) * r, up), mix(y1, y0 + ((c.py - y0) / d) * r, up)]
    }
    const m: Pt = [(x0 + x1) / 2 + up * s * 7, (y0 + y1) / 2 + up * 5]
    const p = through([[x0, y0], m, [x1, y1]], 7)
    for (const [col, w] of [[F.wd, 21], [F.w, 17]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, p), g.stroke()
    const a = up > 0.1 ? Math.atan2(y1 - m[1], x1 - m[0]) - Math.PI / 2 : 0
    g.save()
    g.translate(x1, y1)
    g.rotate(a)
    oval(g, F.wd, 0, 0, 12.6, 9.4)
    oval(g, F.w, 0, -0.6, 11, 8)
    path(g, 'M-3.500 1.500V7M3.500 1.500V7', null, F.wd, 2)
    g.restore()
  }
  leg(-1, 0)
  if (c.paw < 0.05) leg(1, 0)
  // the bib
  path(g, 'M-24 -80Q0 -50 24 -80L16 -58L9 -64L2 -50L-6 -63L-14 -56z', F.w)
  // head
  g.translate(c.hx * 5, -104 + c.hy * 4 - c.happy * 2)
  g.rotate(c.hx * 0.09)
  const ear = (s: number, col: string, dc: string) => {
    path(g, `M${s * 42} -12C${s * 50} -34 ${s * 47} -56 ${s * 40} -60C${s * 30} -56 ${s * 17} -42 ${s * 10} -32z`, col, dc, 2)
    path(g, `M${s * 38} -22C${s * 42} -36 ${s * 41} -46 ${s * 38} -49C${s * 32} -46 ${s * 25} -38 ${s * 21} -32z`, F.p)
  }
  ear(-1, F.o, F.od)
  ear(1, F.k, F.kd)
  const skull = 'M0 -40C30 -42 50 -24 50 0C50 10 54 14 47 20C38 36 20 40 0 40S-38 36 -47 20C-54 14 -50 10 -50 0C-50 -24 -30 -42 0 -40z'
  path(g, skull, F.w, F.wd, 2)
  g.save()
  g.clip(new Path2D(skull))
  path(g, 'M-60 -50H-3C-7 -30 -13 -20 -13 -7C-16 9 -38 13 -60 5z', F.o)
  path(g, 'M60 -50H10C9 -30 15 -18 17 -5C22 11 42 15 60 5z', F.k)
  path(g, 'M-34 -40l3 9M-25 -43l2 10M-46 -4l8 2M-46 4l8 0', null, F.od, 3)
  g.restore()
  const [ex, ey] = [c.hx * 6, c.hy * 4]
  for (const s of [-1, 1]) {
    const x = s * 21 + ex
    const y = 0 + ey
    const o = Math.max(0.06, 1 - c.blink) * (1 - c.happy * 0.94)
    if (o < 0.12) {
      path(g, c.happy > 0.5 ? `M${x - 10} ${y + 3}Q${x} ${y - 8} ${x + 10} ${y + 3}` : `M${x - 10} ${y}Q${x} ${y + 5} ${x + 10} ${y}`, null, s > 0 ? '#120d11' : '#7a4517', 3.6)
      continue
    }
    oval(g, s > 0 ? '#171015' : '#6d3c14', x, y, 13.4, 14 * o + 1)
    g.save()
    g.beginPath()
    g.ellipse(x, y, 11.6, 12.4 * o, 0, 0, 7)
    g.clip()
    g.fillStyle = '#9cc26a'
    g.fillRect(x - 14, y - 14, 28, 28)
    oval(g, '#c9de93', x, y + 8, 10, 8)
    oval(g, '#17130f', x + c.hx * 4, y + c.hy * 4, 7, 9)
    oval(g, '#fff', x + c.hx * 4 - 3.4, y + c.hy * 4 - 4, 3)
    oval(g, 'rgb(255 255 255 / 0.7)', x + c.hx * 4 + 3, y + c.hy * 4 + 4, 1.4)
    g.restore()
  }
  g.translate(c.hx * 8, c.hy * 5)
  oval(g, '#fffaf0', -7.500, 20, 10, 8)
  oval(g, '#fffaf0', 7.500, 20, 10, 8)
  path(g, 'M-5.500 11H5.500L0 17z', F.p, '#c97b74', 1.4)
  path(g, 'M0 17V21M0 21Q-6 27 -12 22M0 21Q6 27 12 22', null, '#8f6a58', 2)
  path(g, 'M-20 18L-46 13M-20 22L-46 24M20 18L46 13M20 22L46 24', null, 'rgb(150 128 104 / 0.75)', 1.4)
  g.restore()
  if (c.paw >= 0.05) {
    g.save()
    g.scale(1 - c.stretch * 0.08, 1 + c.stretch * 0.13)
    leg(1, c.paw)
    g.restore()
  }
}
/** The same one, asleep in a ring. About 130 wide, foot at 0. */
export function curled(g: G, breath: number, ear = 0) {
  const F = FURS
  const b = breath * 2
  const body = `M-64 -26C-66 -${62 + b} -26 -${78 + b} 10 -${74 + b}C50 -${71 + b} 70 -48 66 -24C62 0 30 4 0 4C-34 4 -62 0 -64 -26z`
  path(g, body, F.w, F.wd, 2)
  g.save()
  g.clip(new Path2D(body))
  path(g, 'M-8 -90C-20 -60 6 -50 28 -54C50 -58 54 -80 50 -96z', F.o)
  path(g, 'M80 -64C48 -62 40 -34 56 -20C66 -10 84 -8 84 -20z', F.k)
  path(g, 'M10 -72l4 9M20 -71l3 9M30 -68l2 8', null, F.od, 3)
  g.restore()
  const tl = through([[62, -20], [48, 0], [10, 3], [-26, -4]], 9)
  g.lineCap = 'round'
  for (const [col, w] of [[F.od, 20], [F.o, 16]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl), g.stroke()
  for (const [col, w] of [[F.kd, 20], [F.k, 16]] as const) (g.strokeStyle = col), (g.lineWidth = w), trace(g, tl.slice(20)), g.stroke()
  g.save()
  g.translate(-34, -28)
  g.rotate(-0.22)
  g.scale(0.68, 0.68)
  const e = ear * 5
  path(g, `M-42 -10C-50 -30 -${48 + e} -50 -40 -55C-30 -50 -18 -40 -10 -30z`, F.o, F.od, 2)
  path(g, `M42 -10C50 -30 ${48 + e} -50 40 -55C30 -50 18 -40 10 -30z`, F.k, F.kd, 2)
  const sk = 'M0 -38C30 -40 50 -24 50 0C50 26 26 38 0 38S-50 26 -50 0C-50 -24 -30 -40 0 -38z'
  path(g, sk, F.w, F.wd, 2.4)
  g.save()
  g.clip(new Path2D(sk))
  path(g, 'M-60 -50H-3C-7 -30 -13 -20 -13 -7C-16 9 -38 13 -60 5z', F.o)
  path(g, 'M60 -50H10C9 -30 15 -18 17 -5C22 11 42 15 60 5z', F.k)
  g.restore()
  path(g, 'M-32 4Q-22 12 -12 4', null, '#7a4517', 4)
  path(g, 'M12 4Q22 12 32 4', null, '#120d11', 4)
  path(g, 'M-5 13H5L0 19z', F.p)
  path(g, 'M0 19Q-6 26 -11 21M0 19Q6 26 11 21', null, '#8f6a58', 2.4)
  g.restore()
  oval(g, F.wd, -14, -3, 14, 7.500)
  oval(g, F.w, -14, -4, 12.500, 6)
}
/** A kite of the size of a stamp, middle at 0. */
export function kite(g: G, r: number, t: number, c = '#d9543a') {
  poly(g, c, [[0, -r], [r * 0.72, 0], [0, r], [-r * 0.72, 0]])
  poly(g, '#f3cd78', [[0, -r], [r * 0.72, 0], [0, 0]])
  poly(g, '#96c8dc', [[0, r], [-r * 0.72, 0], [0, 0]])
  path(g, `M0 ${-r}V${r}M${-r * 0.72} 0H${r * 0.72}`, null, '#6b3a22', Math.max(1, r * 0.05))
  // and the edge of a stamp
  g.strokeStyle = '#fff8ea'
  g.setLineDash([r * 0.1, r * 0.08])
  g.lineWidth = r * 0.09
  trace(g, [[0, -r], [r * 0.72, 0], [0, r], [-r * 0.72, 0], [0, -r]])
  g.stroke()
  g.setLineDash([])
  const tail = through([[0, r], [Math.sin(t * 2.2) * r * 0.4, r * 1.5], [Math.sin(t * 2.2 + 1) * r * 0.5, r * 2], [Math.sin(t * 2.2 + 2) * r * 0.6, r * 2.6]], 6)
  g.strokeStyle = '#6b3a22'
  g.lineWidth = Math.max(1, r * 0.05)
  trace(g, tail)
  g.stroke()
  for (const i of [6, 12, 17]) {
    const [x, y] = tail[i]
    path(g, `M${x} ${y}l${-r * 0.2} ${-r * 0.13}v${r * 0.26}zM${x} ${y}l${r * 0.2} ${-r * 0.13}v${r * 0.26}z`, i % 2 ? '#7a4aa0' : '#d8a03c')
  }
}
/** A knitted hat for one finger. The brim is at 0, `w` wide. */
export function hat(g: G, w: number) {
  const s = w / 60
  g.save()
  g.scale(s, s)
  path(g, 'M-28 -6C-28 -44 -14 -56 0 -56S28 -44 28 -6z', '#1f8f8c', '#105756', 2)
  for (let j = 0; j < 4; j++) for (let i = -3; i <= 3; i++) {
    const y = -14 - j * 10
    const x = i * (8 - j * 1.1)
    path(g, `M${x - 3} ${y - 4}L${x} ${y}L${x + 3} ${y - 4}`, null, j === 1 ? '#f3cd78' : '#5bc0bb', 2.4)
  }
  path(g, 'M-31 -9H31Q34 -9 34 -4T31 2H-31Q-34 2 -34 -4T-31 -9z', '#f3e2bd', '#b89a5c', 1.6)
  for (let i = -5; i <= 5; i++) path(g, `M${i * 5.600} -8V1`, null, '#cdb27c', 1.6)
  for (let i = 0; i < 16; i++) path(g, `M0 -60L${Math.cos(i * 0.4) * 11} ${-60 + Math.sin(i * 0.4) * 11}`, null, i % 2 ? '#d9543a' : '#f08a6a', 3)
  g.restore()
}
/** Cutting shears, seen from above. The rings are at 0, the points at -L. open 0..1. */
export function scissors(g: G, L: number, open: number, flat = '') {
  const s = L / 200
  g.save()
  g.scale(s, s)
  const a = open * 0.2
  if (flat) {
    // one colour: their shadow, or the place cut for them
    for (const m of [-1, 1]) {
      g.save()
      g.translate(0, -78)
      g.scale(m, 1)
      g.rotate(0.02 + a)
      path(g, 'M-3 -122C9 -100 13 -50 10 8L18 26C32 32 40 46 36 62C32 78 12 80 5 66C-2 52 2 40 6 30L-8 6z', flat)
      g.restore()
    }
    g.restore()
    return
  }
  for (const m of [-1, 1]) {
    g.save()
    g.translate(0, -78)
    g.scale(m, 1)
    g.rotate(a)
    path(g, 'M-3 -122C9 -100 12 -50 9 8L-8 6C-9 -40 -7 -90 -3 -122z', m > 0 ? '#cfd3d2' : '#aeb4b4', '#5f6668', 2)
    path(g, 'M-2 -112C-5 -80 -6 -40 -5 0', null, '#f6f8f7', 2.4)
    path(g, 'M-6 2L9 6C10 16 16 22 22 28L8 34C2 26 -4 16 -6 2z', '#2e3440', '#1a1e27', 2)
    g.fillStyle = '#2e3440'
    g.beginPath()
    g.ellipse(20, 52, 21, 29, -0.24, 0, Math.PI * 2)
    g.ellipse(20, 53, 11.500, 19, -0.24, 0, Math.PI * 2, true)
    g.fill('evenodd')
    path(g, 'M6 40C10 28 22 24 30 30', null, '#5a6478', 3.4)
    g.restore()
  }
  oval(g, '#6d7476', 0, -78, 6.500)
  oval(g, '#e6eae8', -1, -79.500, 4)
  path(g, 'M-3 -80.500L2 -77.500', null, '#6d7476', 1.8)
  g.restore()
}
/** The drawer of the table, from above: green felt with a place cut for each tool. */
export function drawer(g: G, x: number, y: number, w: number, h: number, L: number, lit: number, tall: boolean): Pt {
  g.fillStyle = 'rgb(58 30 12 / 0.35)'
  g.fillRect(x - 6, y - 7, w + 12, 10)
  g.fillStyle = '#b98a4d'
  g.beginPath()
  g.roundRect(x, y, w, h + 30, 6)
  g.fill()
  g.fillStyle = '#d8ac6c'
  g.fillRect(x + 4, y + 3, w - 8, 5)
  g.fillStyle = '#2f6b52'
  g.fillRect(x + 13, y + 13, w - 26, h + 20)
  g.fillStyle = 'rgb(8 30 20 / 0.45)'
  g.fillRect(x + 13, y + 13, w - 26, 9)
  g.fillRect(x + 13, y + 13, 7, h)
  g.fillStyle = 'rgb(190 228 206 / 0.15)'
  for (let i = 0; i < 90; i++) g.fillRect(x + 16 + rnd(i + 7) * (w - 34), y + 24 + rnd(i + 200) * h, 2.2, 1)
  // a tuning fork that lives here, and a reel of thread
  const my = y + 13 + (h - 13) / 2 + 3
  const place: Pt = tall ? [x + w * 0.5 + L * 0.42, my] : [x + w * 0.6 + L * 0.5, my]
  if (!tall || w > 330) {
    const fx = x + 32
    path(g, `M${fx} ${my}H${fx + 34}M${fx + 34} ${my}Q${fx + 34} ${my - 9} ${fx + 46} ${my - 9}H${fx + (tall || w < 420 ? 58 : 104)}M${fx + 34} ${my}Q${fx + 34} ${my + 9} ${fx + 46} ${my + 9}H${fx + (tall || w < 420 ? 58 : 104)}`, null, '#123a2b', 11)
    path(g, `M${fx} ${my}H${fx + 34}M${fx + 34} ${my}Q${fx + 34} ${my - 9} ${fx + 46} ${my - 9}H${fx + (tall || w < 420 ? 58 : 104)}M${fx + 34} ${my}Q${fx + 34} ${my + 9} ${fx + 46} ${my + 9}H${fx + (tall || w < 420 ? 58 : 104)}`, null, '#c9cfce', 5.500)
  }
  g.save()
  g.translate(...place)
  g.rotate(-Math.PI / 2)
  if (lit > 0) {
    g.save()
    g.shadowColor = `rgb(255 232 166 / ${lit})`
    g.shadowBlur = 26
    scissors(g, L * 1.05, 0, '#123a2b')
    g.restore()
  }
  scissors(g, L * 1.05, 0, '#123a2b')
  g.restore()
  return place
}
/** A wind-up clock for the table, r across. left is 0..17 minutes. */
export function clock(g: G, r: number, left: number, spin = 0) {
  for (const s of [-1, 1]) path(g, `M${s * r * 0.5} ${r * 0.8}L${s * r * 0.72} ${r * 1.16}`, null, '#6b4a1e', r * 0.14)
  for (const s of [-1, 1]) oval(g, '#c08a2e', s * r * 0.52, -r * 0.92, r * 0.3, r * 0.22, s * 0.6)
  path(g, `M0 ${-r}V${-r * 1.2}`, null, '#6b4a1e', r * 0.1)
  oval(g, '#8f6312', 0, 0, r * 1.04)
  oval(g, '#d8a03c', 0, -r * 0.02, r)
  oval(g, '#fff8e6', 0, 0, r * 0.84)
  // what is left of the seventeen minutes, as a slice
  const a = (left / 60) * Math.PI * 2
  g.fillStyle = '#c9b0de'
  g.beginPath()
  g.moveTo(0, 0)
  g.arc(0, 0, r * 0.74, -Math.PI / 2, -Math.PI / 2 + a)
  g.fill()
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * Math.PI * 2
    path(g, `M${Math.cos(q) * r * 0.66} ${Math.sin(q) * r * 0.66}L${Math.cos(q) * r * 0.77} ${Math.sin(q) * r * 0.77}`, null, '#4a2c12', i % 3 ? r * 0.04 : r * 0.085)
  }
  const q = -Math.PI / 2 + a + spin
  path(g, `M0 0L${Math.cos(q) * r * 0.62} ${Math.sin(q) * r * 0.62}`, null, '#33204a', r * 0.085)
  oval(g, '#33204a', 0, 0, r * 0.1)
}
/** The tray of polished steel under the scissors. */
export function tray(g: G, x: number, y: number, w: number, h: number) {
  shade(g, x + w / 2 + 6, y + h - 4, w * 0.6, h * 0.24 + 12, 0.34)
  g.fillStyle = '#8b9496'
  g.beginPath()
  g.roundRect(x, y, w, h, 16)
  g.fill()
  const q = g.createLinearGradient(x, y, x + w, y + h)
  q.addColorStop(0, '#dfe5e4')
  q.addColorStop(0.42, '#b8c1c1')
  q.addColorStop(0.55, '#d5dcdb')
  q.addColorStop(1, '#a3adae')
  g.fillStyle = q
  g.beginPath()
  g.roundRect(x + 3, y + 2, w - 6, h - 7, 14)
  g.fill()
  g.strokeStyle = 'rgb(70 80 84 / 0.4)'
  g.lineWidth = 1.6
  g.beginPath()
  g.roundRect(x + 11, y + 10, w - 22, h - 23, 9)
  g.stroke()
}
export { STRANDS }
