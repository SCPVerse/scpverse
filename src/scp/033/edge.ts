// SCP-033: the edge of the page, and the signs on the paper.
import { mix } from '../../views/tapes/kit'
import { type Pt, box, faults, from, area, middle, dist, rnd, inside, type Sheet, edge } from './sheet'
import { type G, PAGE, type Plan, type Rect } from './plan'
import { line, poly } from './signs'

// ---------------------------------------------------------------- the edge of the page
export const frameOf = (P: Plan): Pt[] => { const { x, y, w, h } = P.f; return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] }
/**
 * The outline of the sheet, as large as the opening of the page. Four of its corners go near the four of the page, so the
 * room and whoever is in it stay in sight whatever the sheet looks like. The page has to obey the note on the table too:
 * the corners are nudged, always in the same way for the same sheet, until nothing in the outline matches.
 */
export function widen(v: Pt[], P: Plan): Pt[] {
  const b = box(v)
  const { x, y, w, h } = P.f
  const out = v.map((p) => {
    const u = ((p[0] - b.l) / b.w) * 2 - 1
    const q = ((p[1] - b.t) / b.h) * 2 - 1
    const m = Math.max(Math.abs(u), Math.abs(q)) || 1
    return [u / m, q / m] as Pt
  })
  const page: Pt[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  const n = out.length
  let best: number[] = []
  let least = Infinity
  // which four, in the order they come, are the nearest to the corners of the page
  const pick = (got: number[], sum: number, first: number) => {
    if (sum >= least) return
    if (got.length === 4) { least = sum; best = got; return }
    const c = page[got.length]
    for (let k = got.length ? got[got.length - 1] - first + 1 : 0; k <= n - 4 + got.length; k++) {
      const p = out[(first + k) % n]
      pick([...got, first + k], sum + Math.hypot(p[0] - c[0], p[1] - c[1]), first)
    }
  }
  for (let f = 0; f < n; f++) pick([], 0, f)
  const soft = (d: number, cap: number) => Math.sign(d) * cap * (1 - Math.exp(-Math.abs(d) * 0.6 / cap))
  best.forEach((i, c) => {
    const p = out[i % n]
    out[i % n] = [page[c][0] + soft(p[0] - page[c][0], P.tall ? 0.42 : 0.36), page[c][1] + soft(p[1] - page[c][1], P.tall ? 0.24 : 0.42)]
  })
  const four = new Set(best.map((i) => i % n))
  let bestOut: Pt[] = []
  let few = Infinity
  const hash = (k: number) => { const q = Math.sin(k * 127.1 + 31.7) * 43758.5453; return q - Math.floor(q) }
  for (let k = 0; k < 900 && few; k++) {
    const reach = Math.min(0.26, 0.06 + k * 0.0008)
    const o = out.map((p, i) => {
      const far = four.has(i) ? reach : reach * 0.3
      const a = hash(k * 14 + i * 2) * far
      const c = hash(k * 14 + i * 2 + 1) * far
      const u = p[0] - Math.sign(p[0]) * a
      const q = p[1] - Math.sign(p[1]) * c * (P.tall ? 0.6 : 1)
      return [x + ((u + 1) / 2) * w, y + ((q + 1) / 2) * h] as Pt
    })
    const bent = o.some((p, i) => { const m = o[(i + 1) % n]; const e = o[(i + 2) % n]; return (m[0] - p[0]) * (e[1] - m[1]) - (m[1] - p[1]) * (e[0] - m[0]) <= 0 })
    const bad = faults(from(o)).length + (bent ? 50 : 0) + (area(o) < w * h * 0.7 ? 20 : 0)
    if (bad < few) { few = bad; bestOut = o }
  }
  return bestOut
}
const ray = (v: Pt[], c: Pt, a: number): Pt => {
  const d: Pt = [Math.cos(a), Math.sin(a)]
  let far = 0
  v.forEach((m, i) => {
    const n = v[(i + 1) % v.length]
    const ex = n[0] - m[0]
    const ey = n[1] - m[1]
    const k = d[0] * ey - d[1] * ex
    if (Math.abs(k) < 1e-9) return
    const t = ((m[0] - c[0]) * ey - (m[1] - c[1]) * ex) / k
    const u = ((m[0] - c[0]) * d[1] - (m[1] - c[1]) * d[0]) / k
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) far = Math.max(far, t)
  })
  return [c[0] + d[0] * far, c[1] + d[1] * far]
}
/** From one outline to another: every point goes straight out or in from the middle. */
export function morph(a: Pt[], b: Pt[], k: number): Pt[] {
  if (k <= 0) return a
  if (k >= 1) return b
  const c = middle(a)
  const turns = [...a, ...b].map((p) => Math.atan2(p[1] - c[1], p[0] - c[0])).concat(Array.from({ length: 60 }, (_, i) => (i / 60) * 6.2832 - 3.1416)).sort((x, y) => x - y)
  return turns.map((r) => { const p = ray(a, c, r); const q = ray(b, c, r); return [mix(p[0], q[0], k), mix(p[1], q[1], k)] as Pt })
}
/** Everything outside the opening is page. `wet`: how far the edge has begun to give. */
export function margin(g: G, P: Plan, v: Pt[], wet: number, t: number, calm: boolean, glow: number) {
  const { W, H, tall } = P
  const w = calm ? 0 : t
  const p = new Path2D()
  p.rect(-2, -2, W + 4, H + 4)
  const hole = new Path2D()
  const pts: Pt[] = []
  if (wet > 0.01) {
    v.forEach((a, i) => {
      const b = v[(i + 1) % v.length]
      const l = dist(a, b)
      const n = Math.max(1, Math.round(l / 14))
      for (let k = 0; k < n; k++) {
        const s = (k / n) * l
        const o = Math.sin(s * 0.031 + w * 0.8 + i) * 3.2 * wet + Math.sin(s * 0.013 - w * 0.5) * 2.4 * wet
        pts.push([a[0] + ((b[0] - a[0]) * s) / l - ((b[1] - a[1]) / l) * o, a[1] + ((b[1] - a[1]) * s) / l + ((b[0] - a[0]) / l) * o])
      }
    })
  } else pts.push(...v)
  pts.forEach((q, i) => (i ? hole.lineTo(q[0], q[1]) : hole.moveTo(q[0], q[1])))
  hole.closePath()
  p.addPath(hole)
  g.save()
  g.shadowColor = 'rgb(30 14 6 / 0.45)'
  g.shadowBlur = 14
  g.shadowOffsetY = 3
  g.fillStyle = PAGE
  g.fill(p, 'evenodd')
  g.restore()
  if (wet > 0.01) {
    const c = middle(v)
    const many = tall ? 9 : 22
    const b = box(v)
    for (let i = 0; i < many; i++) {
      const x = b.l + ((i + 0.3 + rnd(i) * 0.5) / many) * b.w
      const top = ray(v, [x, c[1]], -Math.PI / 2)
      const z = (tall ? 5 : 8) * (0.6 + rnd(i + 30) * 0.7)
      const l = (tall ? 26 : 46) * (0.25 + rnd(i + 60)) * wet * (calm ? 1 : 0.86 + 0.14 * Math.sin(w * 0.9 + i * 1.7))
      const y = top[1] - 5
      g.beginPath()
      g.moveTo(x - z * 2.4, y)
      g.bezierCurveTo(x - z * 0.7, y + 4, x - z * 0.8, y + l * 0.5, x - z * 0.8, y + l)
      g.bezierCurveTo(x - z, y + l + z * 1.9, x + z, y + l + z * 1.9, x + z * 0.8, y + l)
      g.bezierCurveTo(x + z * 0.8, y + l * 0.5, x + z * 0.7, y + 4, x + z * 2.4, y)
      g.closePath()
      g.fillStyle = PAGE
      g.fill()
      g.strokeStyle = 'rgb(88 122 140 / 0.45)'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(x + z * 0.8, y + l * 0.55)
      g.lineTo(x + z * 0.8, y + l)
      g.bezierCurveTo(x + z, y + l + z * 1.9, x - z, y + l + z * 1.9, x - z * 0.8, y + l)
      g.stroke()
      if (!calm && i % 3 === 0) {
        const f = (w * 0.34 + rnd(i + 11)) % 1
        g.globalAlpha = wet * (1 - f)
        g.fillStyle = '#dfe3d8'
        g.beginPath()
        g.ellipse(x, y + l + z * 2 + f * f * 120, z * 0.42, z * 0.7, 0, 0, 7)
        g.fill()
        g.globalAlpha = 1
      }
    }
    g.strokeStyle = `rgb(104 142 158 / ${0.42 * wet})`
    g.lineWidth = tall ? 6 : 9
    g.stroke(hole)
  }
  g.strokeStyle = wet > 0.01 ? 'rgb(58 78 84 / 0.5)' : 'rgb(42 29 24 / 0.55)'
  g.lineWidth = 1.5
  g.stroke(hole)
  if (glow > 0.01) {
    g.strokeStyle = `rgb(123 47 74 / ${0.85 * glow})`
    g.lineWidth = 5
    g.setLineDash([16, 12])
    g.stroke(hole)
    g.setLineDash([])
  }
}

// ---------------------------------------------------------------- the signs on the paper
/** Places for `n` signs, well inside the sheet and not on top of each other. */
export function homes(v: Pt[], n: number, seed: number): Pt[] {
  const b = box(v)
  const pad = Math.min(b.w, b.h) * 0.085
  const out: Pt[] = []
  let gap = Math.sqrt(area(v) / n) * 0.86
  for (let i = 0; out.length < n && i < 4000; i++) {
    const p: Pt = [b.l + rnd(i * 1.7 + seed) * b.w, b.t + rnd(i * 2.9 + seed + 7) * b.h]
    if (i % 200 === 199) gap *= 0.88
    if (inside(v, p, pad) && out.every((q) => dist(p, q) > gap)) out.push(p)
  }
  while (out.length < n) out.push(middle(v))
  return out
}
/** Pushes a point back in when it is past a border. */
export function keepIn(v: Pt[], p: Pt, pad: number): Pt {
  let [x, y] = p
  for (let k = 0; k < 2; k++) v.forEach((a, i) => {
    const b = v[(i + 1) % v.length]
    const l = dist(a, b) || 1
    const d = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / l
    if (d < pad) { x += (-(b[1] - a[1]) / l) * (pad - d); y += ((b[0] - a[0]) / l) * (pad - d) }
  })
  return [x, y]
}
/** A stick of charcoal, its tip at x, y. */
export function coal(g: G, x: number, y: number, u: number) {
  g.save()
  g.translate(x, y)
  g.rotate(-0.86)
  g.scale(u, u)
  g.fillStyle = 'rgb(24 8 4 / 0.3)'
  g.fillRect(6, 6, 78, 11)
  poly(g, [[0, 0], [9, -8], [86, -6], [89, 5], [10, 8]])
  g.fillStyle = '#241f1f'
  g.fill()
  line(g, '#5b5250', 3, 12, -4, 82, -2)
  g.restore()
}
export const scale = (s: Sheet, a: Rect, b: Rect): Sheet => {
  const k = Math.min(b.w / a.w, b.h / a.h)
  const ox = b.x + (b.w - a.w * k) / 2
  const oy = b.y + (b.h - a.h * k) / 2
  const v = s.v.map((p) => [ox + (p[0] - a.x) * k, oy + (p[1] - a.y) * k] as Pt)
  return { v, e: v.map((p, i) => { const o = s.e[i]; const q = edge(p, v[(i + 1) % v.length], o.seed, o.torn, o.wob); return q }) }
}
