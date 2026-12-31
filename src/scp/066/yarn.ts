// SCP-066: yarn, strand by strand.
import { type G, lim, oval, type Pt, rnd } from './brush'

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
export const trace = (g: G, p: Pt[]) => {
  g.beginPath()
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
}
/** The twist: short slanted marks along the line, every `gap` pixels. */
export const twist = (g: G, p: Pt[], w: number, gap: number, lean = 0.55) => {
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
