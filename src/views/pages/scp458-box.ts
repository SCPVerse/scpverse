// SCP-458: the box. A real solid seen without perspective, so the lid, the pizza and the grease all lie exactly in place
// whatever the angle: `lid` opens it, `yaw` turns it round and `pitch` is how far above it the eyes are.
import { grease, lay, rnd } from './scp458-food'
import type { Recipe } from './scp458-taste'
type G = CanvasRenderingContext2D
export interface Pose {
  x: number; y: number
  /** Side of the box, in pixels. */
  s: number
  pitch: number; yaw: number
  /** 0 shut, 1 wide open. */
  lid: number
  /** 0 to 1: how much heat comes out of the cracks. */
  warm: number
  pizza?: HTMLCanvasElement | null
  gone?: number[]
  /** The slice on its way to somebody's mouth, 0 to 1. */
  fly?: { i: number; k: number } | null
  /** Marks inside the lid, oldest first. */
  marks?: Recipe[]
  /** The sheet of the order pad on the outside of the lid. */
  note?: string
  t: number
  calm: boolean
}
type V = [number, number, number]
const DEEP = 0.105
const WIDE = 1.95
/** Where a point of the box falls on the screen. x: right, y: towards the eyes, z: up. In sides of the box. */
export const spot = (p: Pose, [a, b, c]: V): [number, number] => {
  const cs = Math.cos(p.yaw)
  const sn = Math.sin(p.yaw)
  return [p.x + (a * cs - b * sn) * p.s, p.y + ((a * sn + b * cs) * Math.sin(p.pitch) - c * Math.cos(p.pitch)) * p.s]
}
export const lidTip = (p: Pose, across = 0) => { const a = p.lid * WIDE; return spot(p, [across, -0.5 + Math.cos(a), DEEP + Math.sin(a)]) }

export function drawBox(g: G, p: Pose) {
  const poly = (c: string, ...v: V[]) => { g.fillStyle = c; g.beginPath(); v.forEach((q, i) => { const [x, y] = spot(p, q); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath(); g.fill() }
  /** Draws flat things on a plane of the box: 0, 0 is `o`, and u and v are its two sides. */
  const on = (o: V, u: V, v: V, f: () => void) => {
    const a = spot(p, o)
    const b = spot(p, [o[0] + u[0], o[1] + u[1], o[2] + u[2]])
    const c = spot(p, [o[0] + v[0], o[1] + v[1], o[2] + v[2]])
    g.save()
    g.transform(b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1], a[0], a[1])
    f()
    g.restore()
  }
  const h = DEEP
  const far = Math.cos(p.yaw) > 0
  // its shadow on the table
  g.save()
  g.filter = `blur(${Math.max(2, p.s * 0.03)}px)`
  poly('rgb(48 18 8 / 0.34)', [-0.52, -0.46, 0], [0.56, -0.46, 0], [0.56, 0.6, 0], [-0.5, 0.6, 0])
  g.restore()
  const lid = () => {
    const a = p.lid * WIDE
    const c = Math.cos(a)
    const s = Math.sin(a)
    const z = h + 0.004
    const from: V = [-0.5, -0.5, z]
    const tip = (x: number, d: number): V => [x, -0.5 + d * c, z + d * s]
    // which face is seen: the one whose outer side looks at the eyes
    const outside = c * Math.sin(p.pitch) - s * Math.cos(p.pitch) * Math.cos(p.yaw) > 0
    if (p.lid < 0.02) {
      // shut: the lid has a skirt over the sides
      for (const f of sides()) poly(f.c, f.v[0], f.v[1], f.v[2], f.v[3])
    }
    on(from, [1, 0, 0], [0, c, s], () => {
      const q = g.createLinearGradient(0, 0, 0.3, 1)
      if (outside) { q.addColorStop(0, '#c7955a'); q.addColorStop(1, '#dcb077') } else { q.addColorStop(0, '#b9854c'); q.addColorStop(1, '#e0b983') }
      g.fillStyle = q
      g.beginPath(); g.roundRect(-0.004, 0, 1.008, 1.006, 0.018); g.fill()
      g.globalAlpha = 0.1
      g.fillStyle = '#6d3f16'
      for (let i = 0; i < 26; i++) g.fillRect(0, i / 26, 1, 0.007)
      g.globalAlpha = 0.22
      for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#8f5d2b' : '#f6dcb0'; g.fillRect(rnd(i) * 0.97, rnd(i + 70) * 0.98, 0.012 + rnd(i + 5) * 0.02, 0.0035) }
      g.globalAlpha = 1
      if (outside) {
        // vents, and the tab that a thumb lifts
        g.fillStyle = '#7d4d22'
        for (const x of [0.12, 0.88]) { g.beginPath(); g.ellipse(x, 0.14, 0.032, 0.032, 0, 0, 7); g.fill() }
        g.fillStyle = '#a06d36'
        g.beginPath(); g.moveTo(0.4, 1.006); g.quadraticCurveTo(0.5, 0.93, 0.6, 1.006); g.fill()
        g.strokeStyle = 'rgb(255 238 204 / 0.6)'; g.lineWidth = 0.007; g.strokeRect(0.02, 0.02, 0.96, 0.955)
        if (p.note) {
          g.save(); g.translate(0.5, 0.52); g.rotate(-0.07)
          g.fillStyle = 'rgb(70 34 8 / 0.25)'; g.fillRect(-0.29, -0.16, 0.6, 0.36); g.fillStyle = '#fffdf2'; g.fillRect(-0.3, -0.18, 0.6, 0.36)
          g.fillStyle = '#c8452e'; g.fillRect(-0.3, -0.18, 0.6, 0.045)
          g.scale(1 / 400, 1 / 400); g.fillStyle = '#27406b'; g.textAlign = 'center'; g.textBaseline = 'middle'
          let f = 44
          do { g.font = `600 ${f}px 'Segoe Print','Patrick Hand','Bradley Hand','Chalkboard SE',cursive`; f -= 2 } while (g.measureText(p.note).width > 210 && f > 14)
          g.fillText(p.note, 0, 10, 220); g.restore()
        }
      } else {
        g.strokeStyle = 'rgb(122 74 30 / 0.45)'; g.lineWidth = 0.008; g.strokeRect(0.045, 0.03, 0.91, 0.93)
        g.save(); g.beginPath(); g.rect(0, 0, 1, 1); g.clip(); g.translate(0.5, 0.5)
        ;(p.marks ?? []).forEach((m, i, all) => { g.save(); g.scale(1 / 500, 1 / 500); g.translate((rnd(i + 2) - 0.5) * 26, (rnd(i + 8) - 0.5) * 26); grease(g, m, 205, i === all.length - 1 ? 1 : 0.55); g.restore() })
        g.restore()
        // the light of the pizza on the cardboard
        const w = g.createLinearGradient(0, 0, 0, 0.8); w.addColorStop(0, `rgb(255 196 92 / ${0.5 * p.warm})`); w.addColorStop(1, 'rgb(255 196 92 / 0)'); g.fillStyle = w; g.fillRect(0, 0, 1, 1)
      }
    })
    if (p.lid > 0.02) {
      // the thin edge that shows its thickness
      const [x0, y0] = spot(p, tip(-0.5, 1.004)); const [x1, y1] = spot(p, tip(0.5, 1.004))
      g.strokeStyle = '#8f5d2b'; g.lineWidth = Math.max(2, p.s * 0.012); g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke()
    }
  }
  /** The outer sides that face us. */
  const sides = () => {
    const c = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const
    const out: { v: V[]; c: string }[] = []
    c.forEach((a, i) => {
      const b = c[(i + 1) % 4]
      const nx = (a[0] + b[0]) / 2
      const ny = (a[1] + b[1]) / 2
      const near = nx * Math.sin(p.yaw) + ny * Math.cos(p.yaw)
      if (near > 0.01) out.push({ v: [[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], h], [a[0], a[1], h]], c: near > 0.45 ? '#b07c44' : '#96642f' })
    })
    return out
  }
  const over = !far || p.lid < 0.02 || Math.cos(p.lid * WIDE) * Math.sin(p.pitch) - Math.sin(p.lid * WIDE) * Math.cos(p.pitch) * Math.cos(p.yaw) > 0
  if (!over) lid()
  // the inside, only when something of it can be seen
  if (p.lid >= 0.02) {
    poly('#a87339', [-0.5, -0.5, h], [0.5, -0.5, h], [0.5, 0.5, h], [-0.5, 0.5, h])
    poly('#c99a60', [-0.485, -0.485, 0.012], [0.485, -0.485, 0.012], [0.485, 0.485, 0.012], [-0.485, 0.485, 0.012])
    if (p.pizza) on([0, 0, 0.02], [1, 0, 0], [0, 1, 0], () => {
      g.save(); g.globalAlpha *= 0.13; g.fillStyle = '#4a1d08'; g.beginPath(); g.ellipse(0.012, 0.02, 0.476, 0.476, 0, 0, 7); g.fill(); g.restore()
      lay(g, p.pizza!, 0.462, p.gone)
    })
    // walls that hide the edge of what is inside: the near side stands in front
    for (const f of sides()) poly(f.c, ...f.v)
    if (p.fly && p.pizza) { const { i, k } = p.fly; on([Math.cos((i + 0.5) * 0.785) * 0.1 * k, k * 0.85, 0.02 + k * 0.42], [1 + k * 0.3, 0, 0], [0, 1 + k * 0.3, 0], () => { g.globalAlpha *= Math.min(1, (1 - k) * 3); lay(g, p.pizza!, 0.462, [0, 1, 2, 3, 4, 5, 6, 7].filter((q) => q !== i)) }) }
    g.strokeStyle = '#e0b983'; g.lineWidth = Math.max(1.5, p.s * 0.009); g.lineJoin = 'round'; g.beginPath()
    ;([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const).forEach(([a, b], i) => { const [x, y] = spot(p, [a, b, h]); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath(); g.stroke()
  }
  if (over) lid()
  // heat in the cracks of a shut box
  if (p.warm > 0.02 && p.lid < 0.12) {
    g.save()
    g.globalCompositeOperation = 'lighter'
    g.strokeStyle = `rgb(255 168 60 / ${0.5 * p.warm})`; g.lineWidth = Math.max(2, p.s * 0.014); g.beginPath()
    for (const f of sides()) { const a = spot(p, f.v[2]); const b = spot(p, f.v[3]); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]) }
    g.stroke(); g.restore()
  }
}
/** Steam: slow threads that open as they rise. */
export function steam(g: G, x: number, y: number, w: number, high: number, t: number, k: number, calm: boolean) {
  if (k < 0.02 || calm) return
  g.save()
  g.lineCap = 'round'
  for (let i = 0; i < 5; i++) {
    const c = (t * 0.2 + i * 0.37) % 1
    const a = Math.sin(c * Math.PI) * 0.34 * k
    const bx = x + (i / 4 - 0.5) * w * 0.8
    const sw = Math.sin(t * 0.9 + i * 1.7) * w * 0.06
    const top = y - high * (0.25 + 0.75 * c)
    g.strokeStyle = `rgb(255 253 244 / ${a})`; g.lineWidth = w * (0.05 + 0.07 * c)
    g.beginPath(); g.moveTo(bx, y - high * c * 0.35); g.bezierCurveTo(bx + sw, y - high * c * 0.5, bx - sw * 1.6, y - high * c * 0.8, bx + sw * 1.4, top); g.stroke()
  }
  g.restore()
}
