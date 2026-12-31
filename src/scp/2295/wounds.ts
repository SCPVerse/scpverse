// SCP-2295: tears, and the patches that close them.
import { type Fab, type G2, paint, type Pt, rng } from './cloth'

// ------------------------------------------------------------------ tears and patches
export interface Wound { p: Pt[]; fab?: Fab; seed: number; open: number; sewn: number; put: number }
const along = (p: Pt[]) => {
  const d = [0]
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  return d
}
/** Points at even steps, with the direction across. */
function walk(p: Pt[], step: number): { x: number; y: number; nx: number; ny: number; t: number }[] {
  const d = along(p)
  const L = d.at(-1)!
  const n = Math.max(3, Math.round(L / step))
  const out = []
  let j = 1
  for (let i = 0; i <= n; i++) {
    const at = (i / n) * L
    while (j < p.length - 1 && d[j] < at) j++
    const k = (at - d[j - 1]) / (d[j] - d[j - 1] || 1)
    const [ax, ay] = p[j - 1]
    const [bx, by] = p[j]
    const l = Math.hypot(bx - ax, by - ay) || 1
    out.push({ x: ax + (bx - ax) * k, y: ay + (by - ay) * k, nx: -(by - ay) / l, ny: (bx - ax) / l, t: i / n })
  }
  return out
}
export const lengthOf = (p: Pt[]) => along(p).at(-1)!
export function drawTear(g: G2, w: Wound, now: number, calm: boolean) {
  const r = rng(w.seed)
  const q = walk(w.p, 7)
  const L = lengthOf(w.p)
  const wide = Math.min(38, 9 + L * 0.12) * w.open
  const up: Pt[] = []
  const lo: Pt[] = []
  q.forEach((a) => {
    const b = Math.pow(Math.sin(Math.PI * a.t), 0.62) * wide
    const j = () => (r() - 0.5) * Math.min(9, wide * 0.6)
    up.push([a.x + a.nx * (b * 0.5) + j(), a.y + a.ny * (b * 0.5) + j()])
    lo.push([a.x - a.nx * (b * 0.5) + j(), a.y - a.ny * (b * 0.5) + j()])
  })
  const hole = new Path2D()
  up.forEach((p, i) => (i ? hole.lineTo(...p) : hole.moveTo(...p)))
  lo.reverse().forEach((p) => hole.lineTo(...p))
  hole.closePath()
  lo.reverse()
  // the cloth lifts at the edge and pulls at the ends
  g.save()
  g.strokeStyle = 'rgb(214 226 255 / 0.5)'
  g.lineWidth = 7
  g.lineJoin = 'round'
  g.stroke(hole)
  for (const [e, s] of [[q[0], -1], [q.at(-1)!, 1]] as const) for (let i = -2; i <= 2; i++) {
    const a = Math.atan2(-e.nx, e.ny) + (s > 0 ? 0 : Math.PI) + i * 0.32
    g.strokeStyle = i % 2 ? 'rgb(16 18 66 / 0.3)' : 'rgb(224 234 255 / 0.26)'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(e.x + Math.cos(a) * 6, e.y + Math.sin(a) * 6)
    g.lineTo(e.x + Math.cos(a) * (24 + L * 0.1), e.y + Math.sin(a) * (24 + L * 0.1))
    g.stroke()
  }
  g.fillStyle = '#0d0f36'
  g.fill(hole)
  g.clip(hole)
  // a night lamp on the other side of the curtain
  const m = q[Math.floor(q.length / 2)]
  const f = g.createRadialGradient(m.x + 10, m.y + 14, 2, m.x, m.y, 90)
  f.addColorStop(0, 'rgb(255 176 96 / 0.5)')
  f.addColorStop(1, 'rgb(255 176 96 / 0)')
  g.fillStyle = f
  g.fillRect(m.x - 100, m.y - 100, 200, 200)
  g.strokeStyle = 'rgb(4 5 26 / 0.8)'
  g.lineWidth = 9
  g.stroke(hole)
  g.restore()
  // frayed ends
  g.save()
  g.lineCap = 'round'
  const sway = calm ? 0 : Math.sin(now / 700 + w.seed) * 2
  q.forEach((a, i) => {
    for (const [e, d] of [[up[i], -1], [lo[i], 1]] as const) {
      if (r() < 0.25) continue
      const l = (5 + r() * 15) * Math.min(1, wide / 12)
      const c = r()
      g.strokeStyle = c > 0.6 ? '#c3d0f6' : c > 0.3 ? '#8d9cd2' : '#6a79b2'
      g.lineWidth = 1 + r() * 0.9
      g.beginPath()
      g.moveTo(...e)
      g.quadraticCurveTo(e[0] + a.nx * d * l * 0.6 + (r() - 0.5) * 9, e[1] + a.ny * d * l * 0.6 + 2, e[0] + a.nx * d * l + (r() - 0.5) * 12 + sway, e[1] + a.ny * d * l + 5)
      g.stroke()
    }
    // here and there a thread still holds
    if (i % 5 === 2 && r() > 0.35) {
      g.strokeStyle = '#aebbe8'
      g.lineWidth = 1.2
      g.beginPath()
      g.moveTo(...up[i])
      g.quadraticCurveTo(a.x + (r() - 0.5) * 14 + sway, a.y + 5, ...lo[Math.min(lo.length - 1, i + 1)])
      g.stroke()
    }
  })
  g.restore()
}
export interface Patch { c: Pt[]; edge: { x: number; y: number; nx: number; ny: number; t: number }[]; path: Path2D; mid: Pt; a: number; w: number; h: number; /** Size of the stitches; 1 on a wide screen. */ k?: number }
/** A piece of cloth cut to a shape. */
export function patchFrom(o: Pt[], k: number): Patch {
  const ring = [...o, o[0]]
  const edge = walk(ring, 13 * k)
  const path = new Path2D()
  walk(ring, 5 * k).forEach((e, i) => { const d = (i % 2 ? 2 : -1.5) * k; if (i) path.lineTo(e.x - e.nx * d, e.y - e.ny * d); else path.moveTo(e.x - e.nx * d, e.y - e.ny * d) })
  path.closePath()
  const [xs, ys] = [o.map((p) => p[0]), o.map((p) => p[1])]
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return { c: o, edge, path, mid: [(x0 + x1) / 2, (y0 + y1) / 2], a: 0, w: x1 - x0, h: y1 - y0, k }
}
export function drawPatch(g: G2, w: Wound, q: Patch) {
  const k = q.k ?? 1
  g.save()
  g.globalAlpha = Math.min(1, w.put * 1.4)
  if (w.put < 1) {
    g.translate(q.mid[0], q.mid[1])
    g.rotate((1 - w.put) * 0.2)
    g.scale(0.9 + w.put * 0.1, 0.9 + w.put * 0.1)
    g.translate(-q.mid[0], -q.mid[1])
  }
  g.save()
  g.shadowColor = 'rgb(10 10 50 / 0.6)'
  g.shadowBlur = (8 + (1 - w.sewn) * 14) * k
  g.shadowOffsetY = (3 + (1 - w.sewn) * 6) * k
  g.fillStyle = '#888'
  g.fill(q.path)
  g.restore()
  g.save()
  g.clip(q.path)
  g.translate(q.mid[0], q.mid[1])
  g.rotate(q.a + ((w.seed % 7) - 3) * 0.05)
  g.fillStyle = paint(g, w.fab!, (w.fab === 'scarf' ? 1 : 0.9) * (q.k ? 0.6 * k : 1))
  g.fillRect(-q.w, -q.h * 2, q.w * 2, q.h * 4)
  const f = g.createLinearGradient(0, -q.h / 2, 0, q.h / 2)
  f.addColorStop(0, 'rgb(255 255 255 / 0.3)')
  f.addColorStop(0.3, 'rgb(255 255 255 / 0)')
  f.addColorStop(1, 'rgb(20 16 70 / 0.42)')
  g.fillStyle = f
  g.fillRect(-q.w, -q.h * 2, q.w * 2, q.h * 4)
  g.restore()
  // white thread, over and over the edge
  g.lineCap = 'round'
  q.edge.forEach((e) => {
    if (e.t > w.sewn || !w.sewn) return
    const [ix, iy] = [e.nx, e.ny]
    g.strokeStyle = 'rgb(16 16 60 / 0.5)'
    g.lineWidth = 3 * k
    g.beginPath()
    g.moveTo(e.x - ix * 6 * k + 1, e.y - iy * 6 * k + 2 * k)
    g.lineTo(e.x + (ix * 9 + 4) * k, e.y + (iy * 9 + 2) * k)
    g.stroke()
    g.strokeStyle = '#fffdf4'
    g.lineWidth = Math.max(1.5, 2.6 * k)
    g.beginPath()
    g.moveTo(e.x - ix * 6 * k, e.y - iy * 6 * k)
    g.lineTo(e.x + (ix * 9 + 3) * k, e.y + iy * 9 * k)
    g.stroke()
  })
  g.restore()
}
export const edgeAt = (q: Patch, t: number): Pt => { const e = q.edge[Math.min(q.edge.length - 1, Math.floor(t * q.edge.length))]; return [e.x, e.y] }
