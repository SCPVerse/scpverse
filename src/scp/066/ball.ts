// SCP-066: the ball itself, which rolls.
import { ease, type G, lim, oval, poly, type Pt, rnd, tint, type V3 } from './brush'
import { twist, wool } from './yarn'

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
