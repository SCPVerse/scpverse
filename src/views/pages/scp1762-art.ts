// SCP-1762, folded: paper dragons in three dimensions on a flat canvas, the silver box, and what they write on.
import { ink, write } from './scp330-hand'
export type G2 = CanvasRenderingContext2D
type V = [number, number, number]
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// ------------------------------------------------------------------ paper
/** Kami: a colour on one side, white on the other. Shades are made once. */
interface Kami { front: string[]; back: string[]; dot: string }
const STEPS = 12
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k))
const kami = (hex: string, dot: string): Kami => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const front: string[] = []
  const back: string[] = []
  for (let i = 0; i < STEPS; i++) {
    const k = i / (STEPS - 1)
    front.push(`rgb(${(k < 0.6 ? mix(mix(c, [30, 26, 70], 0.44), c, k / 0.6) : mix(c, [255, 250, 236], (k - 0.6) * 0.8)).join(' ')})`)
    back.push(`rgb(${mix([176, 184, 208], [255, 254, 250], Math.min(1, k * 1.25)).join(' ')})`)
  }
  return { front, back, dot }
}
export const PAPERS: Kami[] = [
  kami('#e8432e', '#ffd9a0'), kami('#2b4fb0', '#d7e6ff'), kami('#f2b01e', '#d8421f'), kami('#1f9c78', '#e6ffd9'), kami('#ef86a8', '#fff4f0'),
  kami('#7a4bb8', '#ffe08a'), kami('#19a7c9', '#ffffff'), kami('#f0712a', '#fff0c9'), kami('#27304f', '#f2b01e'), kami('#a9c234', '#2f6d3a'),
]
export const RED = kami('#d3202c', '#f7c9b0')
/** One in this order, so that a colour is never beside itself. */
export const paperOf = (i: number) => PAPERS[(i * 3) % PAPERS.length]

// ------------------------------------------------------------------ a dragon from the west
const TRI: [number, number, number, number][] = [
  // body (paint 0), then neck, head, tail
  [0, 1, 3, 0], [0, 2, 3, 0], [1, 2, 3, 0], [0, 1, 4, 0], [0, 2, 4, 0], [1, 2, 4, 0],
  [1, 5, 6, 0], [1, 5, 7, 0], [6, 5, 2, 0], [7, 5, 2, 0],
  [5, 8, 10, 0], [5, 8, 11, 0], [9, 5, 10, 1], [9, 5, 11, 1],
  [0, 12, 13, 0], [0, 12, 14, 0], [12, 15, 16, 1], [12, 15, 17, 1],
  // wings (paint 2 inner, 3 outer)
  [18, 20, 22, 2], [18, 22, 24, 3], [18, 24, 19, 2], [20, 26, 22, 3],
  [28, 30, 32, 2], [28, 32, 34, 3], [28, 34, 29, 2], [30, 36, 32, 3],
]
const base: V[] = [
  [-0.5, 0.02, 0], [0.5, 0.06, 0], [0.02, -0.26, 0], [0.04, -0.03, 0.17], [0.04, -0.03, -0.17],
  [0.98, 0.52, 0], [0.4, -0.05, 0.09], [0.4, -0.05, -0.09], [1.42, 0.36, 0], [0.74, 0.74, 0], [1.02, 0.36, 0.12], [1.02, 0.36, -0.12],
  [-1.02, -0.02, 0], [-0.62, -0.1, 0.09], [-0.62, -0.1, -0.09], [-1.62, 0.34, 0], [-1.3, 0.3, 0.1], [-1.3, 0.3, -0.1],
]
const verts: V[] = Array.from({ length: 38 }, () => [0, 0, 0] as V)
/** Wings: up is the inner hinge, out the second fold, fold 0 spread … 1 shut along the back. */
function shape(up: number, out: number, fold: number, droop: number) {
  base.forEach((b, i) => { verts[i][0] = b[0]; verts[i][1] = b[1]; verts[i][2] = b[2] })
  verts[5][1] -= droop * 0.3
  verts[8][1] -= droop * 0.55
  verts[9][1] -= droop * 0.2
  verts[10][1] -= droop * 0.42
  verts[11][1] -= droop * 0.42
  for (const side of [1, -1]) {
    const o = side > 0 ? 18 : 28
    const put = (i: number, x: number, r: number, r2: number, lift: number) => {
      // r along the inner panel, r2 along the outer one
      const c1 = Math.cos(up)
      const s1 = Math.sin(up)
      const c2 = Math.cos(up + out)
      const s2 = Math.sin(up + out)
      const v = verts[o + i]
      v[0] = x - fold * (r + r2) * 0.42
      v[1] = 0.05 + r * s1 + r2 * s2 + lift
      v[2] = side * (0.05 + r * c1 + r2 * c2)
    }
    put(0, 0.36, 0, 0, 0)
    put(1, -0.4, 0, 0, 0)
    put(2, 0.3, 0.72, 0, 0)
    put(4, -0.42, 0.66, 0.16, -0.07)
    put(6, -0.52, 0.32, 0, 0.06)
    put(8, -0.16, 0.72, 0.98, 0)
  }
}
const cam = Math.cos(0.6)
const sam = Math.sin(0.6)
const px = new Float32Array(38)
const py = new Float32Array(38)
const pz = new Float32Array(38)
const order: { i: number; z: number; f: number; b: boolean }[] = TRI.map((_, i) => ({ i, z: 0, f: 0, b: false }))
export interface Pose { x: number; y: number; s: number; f: V; roll: number; up: number; out: number; fold: number; droop: number; paper: Kami; dots: boolean; crumple: number; seed: number; alpha: number }
export function drawWest(g: G2, d: Pose, shadow: [number, number, number] | null) {
  shape(d.up, d.out, d.fold, d.droop)
  const [fx, fy, fz] = d.f
  // side = f × up, up = side × f
  let sx = -fz
  let sz = fx
  const n = Math.hypot(sx, sz) || 1
  sx /= n
  sz /= n
  let ux = -sz * fy
  let uy = sz * fx - sx * fz
  let uz = sx * fy
  const cr = Math.cos(d.roll)
  const sr = Math.sin(d.roll)
  const [ax, ay, az] = [sx * cr + ux * sr, uy * sr, sz * cr + uz * sr]
  ;[ux, uy, uz] = [ux * cr - sx * sr, uy * cr, uz * cr - sz * sr]
  const r = d.crumple ? rng(d.seed) : null
  for (let i = 0; i < 38; i++) {
    let [a, b, c] = verts[i]
    if (r) (a += (r() - 0.5) * d.crumple), (b += (r() - 0.5) * d.crumple), (c += (r() - 0.5) * d.crumple)
    const wx = fx * a + ux * b + ax * c
    const wy = fy * a + uy * b + ay * c
    const wz = fz * a + uz * b + az * c
    px[i] = d.x + wx * d.s
    py[i] = d.y - (wy * cam - wz * sam) * d.s
    pz[i] = wy * sam + wz * cam
  }
  if (shadow) {
    const [ox, oy, a] = shadow
    g.fillStyle = `rgb(50 56 96 / ${a})`
    g.beginPath()
    for (const [i, j, k] of TRI) {
      const area = (px[j] - px[i]) * (py[k] - py[i]) - (py[j] - py[i]) * (px[k] - px[i])
      const [p, q] = area > 0 ? [j, k] : [k, j]
      g.moveTo(px[i] + ox, py[i] + oy)
      g.lineTo(px[p] + ox, py[p] + oy)
      g.lineTo(px[q] + ox, py[q] + oy)
      g.closePath()
    }
    g.fill()
    return
  }
  for (const o of order) {
    const [i, j, k] = TRI[o.i]
    o.z = pz[i] + pz[j] + pz[k]
    // light by the way each face looks
    const ex = px[j] - px[i]
    const ey = -(py[j] - py[i])
    const ez = (pz[j] - pz[i]) * d.s
    const hx = px[k] - px[i]
    const hy = -(py[k] - py[i])
    const hz = (pz[k] - pz[i]) * d.s
    let nx = ey * hz - ez * hy
    let ny = ez * hx - ex * hz
    let nz = ex * hy - ey * hx
    const l = Math.hypot(nx, ny, nz) || 1
    o.b = nz < 0
    if (o.b) (nx = -nx), (ny = -ny), (nz = -nz)
    o.f = Math.max(0, (nx * -0.45 + ny * 0.74 + nz * 0.5) / l)
  }
  order.sort((a, b) => a.z - b.z)
  g.globalAlpha = d.alpha
  g.lineJoin = 'round'
  g.lineWidth = 0.6
  for (const o of order) {
    const [i, j, k, p] = TRI[o.i]
    // outer panels of the wings show the white side, as they do when you fold one
    const white = p === 3 ? !o.b : p === 1
    const c = (white ? d.paper.back : d.paper.front)[Math.min(STEPS - 1, Math.floor((0.12 + o.f * 0.88) * STEPS))]
    g.fillStyle = c
    g.strokeStyle = c
    g.beginPath()
    g.moveTo(px[i], py[i])
    g.lineTo(px[j], py[j])
    g.lineTo(px[k], py[k])
    g.closePath()
    g.fill()
    g.stroke()
    if (d.dots && p === 2 && d.s > 17) {
      g.fillStyle = d.paper.dot
      for (const [u, v] of [[0.25, 0.25], [0.5, 0.22], [0.24, 0.52]]) {
        g.beginPath()
        g.arc(px[i] + (px[j] - px[i]) * u + (px[k] - px[i]) * v, py[i] + (py[j] - py[i]) * u + (py[k] - py[i]) * v, d.s * 0.045, 0, 7)
        g.fill()
      }
    }
  }
  g.globalAlpha = 1
}
// ------------------------------------------------------------------ a dragon from the east
/** pts: joints from the head back. The body is one strip of paper folded back and forth. */
export function drawEast(g: G2, pts: { x: number; y: number }[], s: number, paper: Kami, flap: number, shadow: [number, number, number] | null) {
  const n = pts.length
  const at = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(n - 1, i + 1)]
    const l = Math.hypot(a.x - b.x, a.y - b.y) || 1
    return { x: p.x, y: p.y, nx: -(a.y - b.y) / l, ny: (a.x - b.x) / l, tx: (a.x - b.x) / l, ty: (a.y - b.y) / l }
  })
  const w = (i: number) => s * 0.34 * (i < 2 ? 0.75 : 1) * (1 - (i / n) ** 2 * 0.86)
  const [ox, oy, sa] = shadow ?? [0, 0, 0]
  const tri = (a: number[], b: number[], c: number[], col: string) => {
    g.fillStyle = shadow ? `rgb(50 56 96 / ${sa})` : col
    g.beginPath()
    g.moveTo(a[0] + ox, a[1] + oy)
    g.lineTo(b[0] + ox, b[1] + oy)
    g.lineTo(c[0] + ox, c[1] + oy)
    g.closePath()
    g.fill()
    if (!shadow) {
      g.strokeStyle = col
      g.lineWidth = 0.6
      g.stroke()
    }
  }
  const P = (i: number, k: number, t = 0) => [at[i].x + at[i].nx * w(i) * k + at[i].tx * s * t, at[i].y + at[i].ny * w(i) * k + at[i].ty * s * t]
  for (let i = n - 2; i >= 0; i--) {
    const z = i % 2 ? 1 : -1
    tri(P(i, z), P(i, -z * 0.25), P(i + 1, -z), paper.front[i % 2 ? 9 : 5])
    tri(P(i, -z * 0.25), P(i + 1, -z), P(i + 1, z * 0.25), paper.front[i % 2 ? 4 : 7])
    if (i % 2 === 0 && i > 0) tri(P(i, z * 0.9), P(i, z * 1.9, -0.12), P(i + 1, z * 0.3), paper.back[9])
  }
  // two small sails behind the head
  const f = Math.sin(flap)
  for (const k of [1, -1]) tri(P(2, 0), P(2, k * (1.6 + f * 1.2), -0.5), P(3, k * 0.3), k > 0 ? paper.back[10] : paper.back[6])
  const h = at[0]
  const q = (u: number, v: number) => [h.x + h.tx * s * u + h.nx * s * v, h.y + h.ty * s * u + h.ny * s * v]
  tri(q(0.95, 0), q(0.1, 0.3), q(-0.1, 0), paper.front[9])
  tri(q(0.95, 0), q(0.1, -0.3), q(-0.1, 0), paper.front[5])
  tri(q(0.15, 0.2), q(-0.6, 0.55), q(0, 0.05), paper.back[11])
  tri(q(0.15, -0.2), q(-0.6, -0.55), q(0, -0.05), paper.back[7])
}

// ------------------------------------------------------------------ the box
export interface Box { x: number; y: number; k: number; lid: number; burn: number; sag: number; shake: number; glow: number; old: number; now: number; lift: number }
const YAW = -0.26
const PITCH = 0.68
const [cy, sy, cp, sp] = [Math.cos(YAW), Math.sin(YAW), Math.cos(PITCH), Math.sin(PITCH)]
export const DIM = { w: 32, h: 19, d: 26 }
const proj = (b: Box, x: number, y: number, z: number): [number, number] => {
  const X = x * cy + z * sy
  const Z = -x * sy + z * cy
  return [b.x + X * b.k, b.y - (y * cp - Z * sp) * b.k]
}
/** The middle of the mouth, where they come from and go back to. */
export const mouth = (b: Box) => proj(b, 0, DIM.h * (1 - b.sag * 0.35), 0)
/** A point on the closed lid. */
export const onLid = (b: Box, x = 0, z = 0) => proj(b, x, DIM.h * (1 - b.sag * 0.35) + 0.5, z)
/** Where the floor begins in front of the box at this x: nothing lies on its faces. */
export const rim = (b: Box, x: number) => {
  const q = [proj(b, -DIM.w / 2, 0, DIM.d / 2), proj(b, DIM.w / 2, 0, DIM.d / 2), proj(b, DIM.w / 2, 0, -DIM.d / 2)]
  for (const i of [0, 1]) if (x >= q[i][0] && x <= q[i + 1][0]) return q[i][1] + ((x - q[i][0]) / (q[i + 1][0] - q[i][0])) * (q[i + 1][1] - q[i][1])
  return -1e4
}
let grain: HTMLCanvasElement | null = null
const speck = () => {
  if (grain) return grain
  grain = document.createElement('canvas')
  grain.width = grain.height = 160
  const g = grain.getContext('2d')!
  const r = rng(12)
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() > 0.5 ? `rgb(255 255 255 / ${r() * 0.5})` : `rgb(60 66 90 / ${r() * 0.28})`
    const s = r() ** 4 * 2.4 + 0.5
    g.fillRect(r() * 160, r() * 160, s, s)
  }
  return grain
}
// char eats in from the edges, and once through the middle
const SCORCH = [[0.02, 0.96, 0.52], [0.98, 0.08, 0.46], [0.6, 1.04, 0.44], [0.5, 0.42, 0.24], [0.08, 0.02, 0.26]]
let char: HTMLCanvasElement | null = null
const burnt = () => {
  if (char) return char
  char = document.createElement('canvas')
  char.width = char.height = 240
  const g = char.getContext('2d')!
  const r = rng(77)
  const lat = Array.from({ length: 4096 }, () => r())
  const at = (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)]
    const s = (v: number) => v * v * (3 - 2 * v)
    const [u, v] = [s(x - i), s(y - j)]
    const q = (a: number, b: number) => lat[(a & 63) + (b & 63) * 64]
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v
  }
  const d = g.createImageData(240, 240)
  for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) {
    const n = at(x / 34, y / 34) * 0.5 + at(x / 15 + 9, y / 15) * 0.28 + at(x / 6, y / 6 + 20) * 0.15 + at(x / 2.5, y / 2.5) * 0.07
    // how deep into the burn this point is: 0 clean, 1 char
    const k = 1.06 - Math.hypot(x - 120, y - 120) / 118 + (n - 0.5) * 1.3
    const i = (y * 240 + x) * 4
    const ash = at(x / 3 + 40, y / 3) > 0.8 ? 46 : 0
    const [c, e] = k > 0.5 ? [[20 + ash, 14 + ash, 14 + ash], 0.95] : k > 0.36 ? [mix([112, 62, 32], [20, 14, 14], (k - 0.36) / 0.14), 0.55 + (k - 0.36) * 2.85] : [[158, 104, 58], Math.max(0, k - 0.06) * 1.83]
    d.data.set([...c, e * 255], i)
  }
  g.putImageData(d, 0, 0)
  return char
}
export function drawBox(g: G2, b: Box, words: [string[], string[]], front: 'back' | 'front') {
  const { w, d } = DIM
  const h = DIM.h * (1 - b.sag * 0.35)
  const W = w / 2
  const D = d / 2
  const p = (x: number, y: number, z: number) => proj(b, x, y, z)
  const face = (q: [number, number][], tone: [string, string], burnAt = 0) => {
    const path = new Path2D()
    q.forEach((v, i) => (i ? path.lineTo(...v) : path.moveTo(...v)))
    path.closePath()
    const f = g.createLinearGradient(...q[0], ...q[2])
    f.addColorStop(0, tone[0])
    f.addColorStop(1, tone[1])
    g.fillStyle = f
    g.fill(path)
    g.save()
    g.clip(path)
    g.fillStyle = g.createPattern(speck(), 'repeat')!
    g.fill(path)
    if (b.burn > 0) SCORCH.forEach(([u, v, r], i) => {
      const k = Math.max(0, Math.min(1, b.burn * 1.7 - ((i * 3 + burnAt) % 7) * 0.1))
      if (!k) return
      const x = q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * v
      const y = q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * v
      const R = r * w * b.k * k
      g.save()
      g.translate(x, y)
      g.rotate(i * 1.9 + burnAt)
      g.drawImage(burnt(), -R, -R, R * 2, R * 2)
      g.restore()
    })
    g.restore()
    g.strokeStyle = 'rgb(70 76 104 / 0.5)'
    g.lineWidth = 1
    g.stroke(path)
  }
  const T = 2.4
  if (front === 'back') {
    // the shadow it stands in
    g.save()
    const s = g.createRadialGradient(b.x, b.y + 8, 4, b.x, b.y + 8, w * b.k * 0.86)
    s.addColorStop(0, 'rgb(40 44 80 / 0.42)')
    s.addColorStop(1, 'rgb(40 44 80 / 0)')
    g.translate(0, (b.y + 8) * 0.62)
    g.scale(1, 0.38)
    g.fillStyle = s
    g.fillRect(b.x - w * b.k, b.y - w * b.k, w * b.k * 2, w * b.k * 2)
    g.restore()
    if (b.lid > 0.02) {
      // inside: silver too, and empty
      face([p(-W, h, -D), p(W, h, -D), p(W, 0, -D), p(-W, 0, -D)], ['#aeb4c6', '#5d637c'], 1)
      face([p(-W, 0, -D), p(W, 0, -D), p(W, 0, D), p(-W, 0, D)], ['#666c85', '#8a90a8'], 2)
      face([p(-W, h, D), p(-W, h, -D), p(-W, 0, -D), p(-W, 0, D)], ['#8d93a9', '#4e546d'], 3)
      if (b.glow > 0) {
        const [x, y] = mouth(b)
        const f = g.createRadialGradient(x, y + 10, 4, x, y, w * b.k * 0.8)
        f.addColorStop(0, `rgb(255 214 120 / ${b.glow})`)
        f.addColorStop(0.5, `rgb(255 120 50 / ${b.glow * 0.6})`)
        f.addColorStop(1, 'rgb(255 90 40 / 0)')
        g.fillStyle = f
        g.fillRect(x - w * b.k, y - w * b.k, w * b.k * 2, w * b.k * 2)
      }
      lid()
    }
    return
  }
  face([p(-W, h, D), p(W, h, D), p(W, 0, D), p(-W, 0, D)], ['#eceff6', '#a3a9bd'], 4)
  face([p(W, h, D), p(W, h, -D), p(W, 0, -D), p(W, 0, D)], ['#b4bace', '#767c96'], 5)
  if (b.lid <= 0.02) lid()
  function lid() {
    const a = b.lid
    // hinged at the back edge
    const q = (x: number, z: number, t: number): [number, number] => {
      const r = z + D + 0.4
      return p(x, h + Math.sin(a) * r + Math.cos(a) * t, -D - 0.4 + Math.cos(a) * r - Math.sin(a) * t)
    }
    const e = 0.7
    const under = a > 1.35
    const top: [number, number][] = [q(-W - e, -D, T), q(W + e, -D, T), q(W + e, D + e, T), q(-W - e, D + e, T)]
    const low: [number, number][] = [q(-W - e, -D, 0), q(W + e, -D, 0), q(W + e, D + e, 0), q(-W - e, D + e, 0)]
    if (under) {
      face(top, ['#b9bfd0', '#8b91a8'], 0)
      face([low[0], low[1], low[2], low[3]], ['#dfe3ed', '#9aa0b6'], 6)
      face([low[3], low[2], top[2], top[3]], ['#f4f6fb', '#c4c9d8'])
      return
    }
    face([top[2], top[1], low[1], low[2]], ['#b4bace', '#8a90a8'])
    face([low[3], low[2], top[2], top[3]], ['#dfe3ed', '#b2b8ca'])
    face(top, ['#ffffff', '#c5cad9'], 0)
    // the words, in black marker, lying in the plane of the lid
    const o = q(0, 0, T)
    const u = q(1, 0, T)
    const v = q(0, 1, T)
    g.save()
    g.transform(u[0] - o[0], u[1] - o[1], v[0] - o[0], v[1] - o[1], o[0], o[1])
    const solid = g.globalAlpha
    const lines = (s: string[], k: number, col: string) => {
      if (k <= 0) return
      const total = s.join('').length
      let done = 0
      g.strokeStyle = col
      s.forEach((q2, i) => {
        const size = Math.min(3.5, 285 / ink(q2).w)
        const c = Math.max(0, Math.min(1, (k * total - done) / q2.length))
        done += q2.length
        g.save()
        g.globalAlpha = solid
        const wd = (ink(q2).w * size) / 10
        write(g, q2, -wd / 2 + 0.5, (i - (s.length - 1) / 2) * 10.4 + 4, size, c, 2)
        g.restore()
      })
    }
    if (b.old > 0) {
      g.save()
      if (b.old < 1) g.filter = `opacity(${b.old})`
      lines(words[0], 1, '#15151c')
      g.restore()
    }
    lines(words[1], b.now, '#15151c')
    g.restore()
  }
}

// ------------------------------------------------------------------ other things on the floor
export function ball(g: G2, x: number, y: number, r: number, turn: number, seed: number) {
  const q = rng(seed)
  g.save()
  g.fillStyle = 'rgb(50 56 96 / 0.2)'
  g.beginPath()
  g.ellipse(x + r * 0.3, y + r * 0.9, r * 1.1, r * 0.3, 0, 0, 7)
  g.fill()
  g.translate(x, y)
  g.rotate(turn)
  const pts = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283; const k = r * (0.84 + q() * 0.24); return [Math.cos(a) * k, Math.sin(a) * k] })
  const mid = Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 + 0.4; const k = r * (0.28 + q() * 0.3); return [Math.cos(a) * k, Math.sin(a) * k] })
  const tones = ['#ffd21f', '#f0b400', '#ffe56b', '#d99a00', '#ffdb3d', '#c98a00']
  const tri = (a: number[], b: number[], c: number[]) => {
    const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]
    const up = -m[0] * Math.sin(-turn - 0.7) - m[1] * Math.cos(-turn - 0.7)
    g.fillStyle = tones[Math.floor(q() * 3) + (up < 0 ? 3 : 0)]
    g.beginPath()
    g.moveTo(a[0], a[1])
    g.lineTo(b[0], b[1])
    g.lineTo(c[0], c[1])
    g.fill()
  }
  pts.forEach((p, i) => { const n = pts[(i + 1) % 11]; const m = mid[Math.floor((i / 11) * 5)]; tri(p, n, m) })
  mid.forEach((m, i) => { tri(m, mid[(i + 1) % 5], [0, 0]); tri(m, mid[(i + 1) % 5], pts[Math.min(10, Math.round((i + 0.9) * 2.2))]) })
  g.restore()
}
export function crystal(g: G2, x: number, y: number, s: number, now: number) {
  g.save()
  g.fillStyle = 'rgb(80 40 140 / 0.22)'
  g.beginPath()
  g.ellipse(x + s * 0.2, y, s * 1.3, s * 0.3, 0, 0, 7)
  g.fill()
  // light goes through it and lands on the floor
  const f = g.createRadialGradient(x + s * 0.7, y + s * 0.12, 0, x + s * 0.7, y + s * 0.12, s * 1.5)
  f.addColorStop(0, 'rgb(180 110 255 / 0.4)')
  f.addColorStop(1, 'rgb(180 110 255 / 0)')
  g.fillStyle = f
  g.save()
  g.translate(0, y * 0.7)
  g.scale(1, 0.3)
  g.fillRect(x - s * 2, y - s * 3, s * 5, s * 6)
  g.restore()
  g.translate(x, y)
  const spire = (dx: number, h: number, w: number, a: number, k: number) => {
    g.save()
    g.translate(dx * s, 0)
    g.rotate(a)
    const [W, H] = [w * s, h * s]
    const F: [number[][], string][] = [
      [[[-W, 0], [-W * 0.86, -H * 0.72], [-W * 0.2, -H * 0.62], [-W * 0.24, 0.05 * s]], '#5a2a9c'], [[[-W * 0.24, 0.05 * s], [-W * 0.2, -H * 0.62], [W * 0.5, -H * 0.66], [W * 0.46, 0.05 * s]], '#a869ee'], [[[W * 0.46, 0.05 * s], [W * 0.5, -H * 0.66], [W, -H * 0.74], [W, 0]], '#7438c0'],
      [[[-W * 0.86, -H * 0.72], [W * 0.1, -H], [-W * 0.2, -H * 0.62]], '#7f45cf'], [[[-W * 0.2, -H * 0.62], [W * 0.1, -H], [W * 0.5, -H * 0.66]], '#d9b0ff'], [[[W * 0.5, -H * 0.66], [W * 0.1, -H], [W, -H * 0.74]], '#9453de'],
    ]
    for (const [q, c] of F) {
      g.fillStyle = c
      g.globalAlpha = 0.94
      g.beginPath()
      q.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])))
      g.closePath()
      g.fill()
    }
    g.globalAlpha = 0.5 + Math.sin(now / 900 + k) * 0.2
    g.strokeStyle = '#fff'
    g.lineWidth = 1.4
    g.beginPath()
    g.moveTo(-W * 0.2, -H * 0.62)
    g.lineTo(W * 0.1, -H)
    g.lineTo(W * 0.5, -H * 0.66)
    g.stroke()
    g.restore()
  }
  spire(-0.55, 0.9, 0.24, -0.42, 1)
  spire(0.62, 1.05, 0.26, 0.38, 2)
  spire(0.05, 1.75, 0.38, 0.03, 0)
  spire(-0.22, 0.62, 0.22, -0.16, 3)
  spire(0.4, 0.56, 0.2, 0.2, 4)
  g.restore()
}
let puffs: Record<string, HTMLCanvasElement> = {}
/** Fire out of the box, in long folded tongues. It leans and stretches slowly; nothing in it blinks. */
export function flames(g: G2, b: Box, tall: number, now: number) {
  if (b.glow <= 0.01) return
  const [mx, my] = mouth(b)
  const wide = DIM.w * b.k * 0.44
  const wall = g.createRadialGradient(mx, my - tall * 0.4, 10, mx, my - tall * 0.4, tall * 1.3)
  wall.addColorStop(0, `rgb(255 170 80 / ${0.42 * b.glow})`)
  wall.addColorStop(1, 'rgb(255 150 70 / 0)')
  g.fillStyle = wall
  g.fillRect(mx - tall * 1.4, my - tall * 1.8, tall * 2.8, tall * 2.8)
  for (const [n, h, w, c, d] of [[7, 1, 0.34, '#d8371f', '#b3261b'], [6, 0.74, 0.28, '#f0712a', '#dd5520'], [5, 0.46, 0.22, '#ffc23d', '#f7a02a'], [3, 0.24, 0.17, '#fff1b8', '#ffe28a']] as [number, number, number, string, string][]) {
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0
      const x = mx + u * wide * (0.78 - w * 0.5)
      const up = tall * h * b.glow * (1 - u * u * 0.52) * (0.86 + Math.sin(now * 1.7 + i * 2.1 + h * 9) * 0.14)
      const sway = Math.sin(now * 1.2 + i * 1.3 + h * 4) * wide * 0.22 - u * wide * 0.2
      const q = wide * w
      const top: [number, number] = [x + sway, my - up]
      const bend: [number, number] = [x + sway * 0.2 + q * 0.16, my - up * 0.46]
      const half = (side: number, col: string) => {
        g.fillStyle = col
        g.beginPath()
        g.moveTo(...top)
        g.lineTo(...bend)
        g.lineTo(x, my + 8)
        g.lineTo(x + side * q * 0.6, my + 6)
        g.lineTo(x + side * q + sway * 0.12, my - up * 0.3)
        g.fill()
      }
      half(-1, c)
      half(1, d)
    }
  }
}

/** The large book, shut, lying on the floor: leather, two bands on the spine, and the edges of its pages. */
export function tome(g: G2, x: number, y: number, s: number) {
  g.save()
  g.translate(x, y)
  g.fillStyle = 'rgb(40 30 60 / 0.24)'
  g.beginPath()
  g.ellipse(s * 0.1, s * 0.12, s * 1.5, s * 0.36, 0, 0, 7)
  g.fill()
  const f = (q: number[][], c: string) => {
    g.fillStyle = c
    g.beginPath()
    q.forEach((v, i) => (i ? g.lineTo(v[0] * s, v[1] * s) : g.moveTo(v[0] * s, v[1] * s)))
    g.closePath()
    g.fill()
  }
  f([[-1.3, 0], [0.7, 0.2], [0.7, -0.24], [-1.3, -0.44]], '#3f1f12') // the spine side
  f([[0.7, 0.13], [1.35, -0.36], [1.35, -0.72], [0.7, -0.17]], '#efe2c0') // the pages
  g.strokeStyle = 'rgb(120 90 50 / 0.5)'
  g.lineWidth = 1
  g.beginPath()
  for (let i = 1; i < 5; i++) g.moveTo(0.7 * s, (0.13 - i * 0.06) * s), g.lineTo(1.35 * s, (-0.36 - i * 0.072) * s)
  g.stroke()
  f([[0.7, 0.2], [1.38, -0.32], [1.38, -0.4], [0.7, 0.12]], '#4a2415')
  f([[-1.3, -0.44], [0.7, -0.24], [1.4, -0.76], [-0.5, -0.92]], '#7b4326') // the cover
  f([[-1.02, -0.5], [0.62, -0.33], [1.13, -0.72], [-0.42, -0.84]], '#8d5230')
  f([[-0.1, -0.6], [0.22, -0.52], [0.42, -0.62], [0.1, -0.7]], '#d9a94a')
  f([[-0.9, 0.04], [-0.74, 0.056], [-0.74, -0.384], [-0.9, -0.4]], '#8d5230')
  f([[0.12, 0.142], [0.28, 0.158], [0.28, -0.282], [0.12, -0.298]], '#8d5230')
  g.restore()
}

export function puff(col: string): HTMLCanvasElement {
  if (puffs[col]) return puffs[col]
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = rng(col.length + 4)
  for (let i = 0; i < 9; i++) {
    const x = 64 + (r() - 0.5) * 46
    const y = 64 + (r() - 0.5) * 46
    const s = 20 + r() * 20
    const f = g.createRadialGradient(x, y, 0, x, y, s)
    f.addColorStop(0, `rgb(${col} / 0.34)`)
    f.addColorStop(1, `rgb(${col} / 0)`)
    g.fillStyle = f
    g.fillRect(0, 0, 128, 128)
  }
  return (puffs = { ...puffs, [col]: c })[col]
}
