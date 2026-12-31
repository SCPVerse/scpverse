// SCP-871: the cake itself, in centimetres. Every piece is a wedge of the same outline, so whatever is cut shows the
// sponge, the filling and the icing where they really are. The knife can go anywhere.
import * as THREE from 'three'
import { rnd } from '../../views/tapes/kit'
import type { Kind, Piece, Recipe } from './cake'

export const SPONGE = ['#f0c97c', '#5b3020', '#d98436', '#a2272c', '#f6e6c6']
export const FILL = ['#c92f42', '#43201a', '#bf7a30', '#fff1d2', '#54386e']
export const COAT = ['#fff4e2', '#5a2c1d', '#efa3b2', '#d2944f', '#fdf8ef']
export const DRIP = ['', '#3a1812', '#b9681f', '#b3182b']
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const ease = (k: number) => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k))
const PI = Math.PI

/** The outline: r and y from the middle (or the inside of the ring) over the top and down to the platter. */
export interface Form { R: number; H: number; ri: number; line: [number, number][]; len: number[]; floors: number }
const forms = {} as Record<Kind, Form>
export function form(kind: Kind): Form {
  if (forms[kind]) return forms[kind]
  const line: [number, number][] = []
  let R = 11
  let H = 8.4
  let ri = 0
  if (kind === 'ring') {
    R = 11.6
    H = 7.8
    ri = 2.9
    const m = (R + ri) / 2
    const w = (R - ri) / 2
    for (let i = 0; i <= 34; i++) {
      const t = (i / 34) * PI
      const c = Math.cos(t)
      line.push([m - w * Math.sign(c) * Math.abs(c) ** 0.72, H * Math.sin(t) ** 0.62])
    }
    line[34][1] = 0
  } else {
    if (kind === 'tall') (R = 9.4), (H = 11.4)
    if (kind === 'torte') (R = 12), (H = 4.8)
    const e = 0.95
    for (let i = 0; i <= 10; i++) line.push([((R - e) * i) / 10, H])
    for (let i = 1; i <= 7; i++) line.push([R - e + e * Math.sin((i / 7) * (PI / 2)), H - e + e * Math.cos((i / 7) * (PI / 2))])
    for (let i = 1; i <= 8; i++) line.push([R, (H - e) * (1 - i / 8)])
  }
  const len = [0]
  line.forEach((p, i) => i && len.push(len[i - 1] + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1])))
  return (forms[kind] = { R, H, ri, line, len, floors: { layer: 3, tall: 4, torte: 2, ring: 1 }[kind] })
}
/** Where the bite ends when a share `e` of the slice is gone. */
export const bitten = (f: Form, e: number) => (e <= 0 ? f.ri : Math.sqrt(f.ri ** 2 + e * (f.R ** 2 - f.ri ** 2)))
/** Height of the top at a distance from the middle. */
export function topAt(f: Form, r: number): number {
  if (r <= f.ri || r >= f.R) return 0
  const i = f.line.findIndex((p) => p[0] >= r)
  if (i <= 0) return f.line[0][1]
  const [a, b] = [f.line[i - 1], f.line[i]]
  return a[1] + ((b[1] - a[1]) * (r - a[0])) / Math.max(1e-6, b[0] - a[0])
}

// ------------------------------------------------ paint
const sheet = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export const tone = (c: string, k: number, a = 1) => {
  const t = k < 0 ? 0 : 255
  return `rgb(${hex(c).map((v) => Math.round(v + (t - v) * Math.abs(k))).join(' ')} / ${a})`
}
const tex = (c: HTMLCanvasElement, colour = true, wrap = false) => {
  const t = new THREE.CanvasTexture(c)
  if (colour) t.colorSpace = THREE.SRGBColorSpace
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}
/** The inside, from the middle (left) to the rim (right): crumb, holes, filling that soaks in, and the icing round it. */
function inside(c: Recipe, f: Form): [HTMLCanvasElement, HTMLCanvasElement] {
  const K = 78 // pixels in a centimetre
  const W = Math.ceil(f.R * 1.04 * K)
  const Hh = Math.ceil(f.H * 1.06 * K)
  const [a, g] = sheet(W, Hh)
  const [b, u] = sheet(W, Hh)
  const Y = (y: number) => Hh - y * K
  const base = SPONGE[c.sponge]
  g.fillStyle = base
  g.fillRect(0, 0, W, Hh)
  u.fillStyle = '#9a9a9a'
  u.fillRect(0, 0, W, Hh)
  let n = 1
  const r = () => rnd(n++)
  // broad patches, then crumb, then the holes the air left
  for (let i = 0; i < 90; i++) {
    g.fillStyle = tone(base, i % 2 ? 0.16 : -0.12, 0.16)
    g.beginPath()
    g.ellipse(r() * W, r() * Hh, 20 + r() * 60, 10 + r() * 26, r() * 3, 0, 7)
    g.fill()
  }
  const dark = c.sponge === 1 || c.sponge === 3
  for (let i = 0; i < 5200; i++) {
    const X = r() * W
    const y = r() * Hh
    const s = 0.8 + r() ** 3 * 5.5
    const hole = i % 3 > 0
    g.fillStyle = hole ? tone(base, dark ? -0.45 : -0.32, 0.2 + r() * 0.3) : tone(base, dark ? 0.22 : 0.45, 0.25 + r() * 0.3)
    g.beginPath()
    g.ellipse(X, y, s * (1 + r() * 0.7), s * (0.6 + r() * 0.4), r() * 3, 0, 7)
    g.fill()
    u.fillStyle = hole ? 'rgb(30 30 30 / 0.5)' : 'rgb(230 230 230 / 0.4)'
    u.beginPath()
    u.ellipse(X, y, s * 1.2, s * 0.8, 0, 0, 7)
    u.fill()
  }
  if (c.sponge === 2) for (let i = 0; i < 150; i++) {
    g.strokeStyle = i % 5 ? '#e8590f' : '#7c4a22'
    g.lineWidth = 3 + r() * 3
    const X = r() * W
    const y = r() * Hh
    g.beginPath()
    g.moveTo(X, y)
    g.lineTo(X + (r() - 0.5) * 26, y + (r() - 0.5) * 16)
    g.stroke()
  }
  const wob = (x: number, i: number, k: number) => Math.sin(x * 0.012 + i * 2.1) * 4 * k + Math.sin(x * 0.041 + i) * 2.4 * k + Math.sin(x * 0.11 + i * 3) * 1.2
  const fill = FILL[c.fill]
  if (f.floors > 1) {
    // the crust of each floor, and what is spread between them
    const each = (f.H - 0.55) / f.floors
    for (let i = 1; i < f.floors; i++) {
      const y = Y(each * i)
      const t = 0.46 * K
      const soak = g.createLinearGradient(0, y - t * 1.9, 0, y + t * 1.9)
      soak.addColorStop(0, tone(fill, 0, 0))
      soak.addColorStop(0.5, tone(fill, 0, c.fill === 3 ? 0.1 : 0.55))
      soak.addColorStop(1, tone(fill, 0, 0))
      g.fillStyle = soak
      g.fillRect(0, y - t * 1.9, W, t * 3.8)
      const band = (q: CanvasRenderingContext2D, col: string, h: number, dy = 0) => {
        q.fillStyle = col
        q.beginPath()
        for (let X = 0; X <= W; X += 8) q.lineTo(X, y + dy - h + wob(X, i, 1))
        for (let X = W; X >= 0; X -= 8) q.lineTo(X, y + dy + h + wob(X, i + 7, 1))
        q.fill()
      }
      band(g, tone(fill, -0.28), t * 0.62)
      band(g, fill, t * 0.52)
      band(g, tone(fill, 0.3, 0.5), t * 0.14, -t * 0.24)
      band(u, '#c8c8c8', t * 0.6)
      for (let k = 0; k < 46; k++) {
        const X = r() * W
        const yy = y + (r() - 0.5) * t * 0.8
        g.fillStyle = c.fill === 0 ? (k % 3 ? tone(fill, 0.28, 0.6) : '#f0c25a') : c.fill === 4 ? tone(fill, -0.4, 0.8) : tone(fill, k % 2 ? 0.25 : -0.2, 0.5)
        g.beginPath()
        g.ellipse(X, yy, k % 3 || c.fill ? 3 + r() * 9 : 2.6, k % 3 || c.fill ? 2 + r() * 5 : 1.7, r(), 0, 7)
        g.fill()
      }
    }
  } else {
    // a ring is baked in one go, with a swirl of the filling through it
    g.lineCap = 'round'
    const m = ((f.R + f.ri) / 2) * K
    for (const [w, col] of [[0.62 * K, tone(fill, 0, 0.35)], [0.36 * K, tone(fill, -0.1, 0.9)], [0.1 * K, tone(fill, 0.3, 0.5)]] as [number, string][]) {
      g.strokeStyle = col
      g.lineWidth = w
      g.beginPath()
      for (let i = 0; i <= 60; i++) {
        const t = i / 60
        g.lineTo(m + Math.cos(t * 8 + 1) * (0.4 + t * 2.1) * K, Y(f.H * 0.46) + Math.sin(t * 8 + 1) * (0.3 + t * 1.55) * K)
      }
      g.stroke()
    }
  }
  // the icing follows the outline
  const rim = (q: CanvasRenderingContext2D, w: number, col: string) => {
    q.strokeStyle = col
    q.lineWidth = w * 2 * K
    q.lineJoin = 'round'
    q.beginPath()
    f.line.forEach(([X, y], i) => (i ? q.lineTo(X * K, Y(y)) : q.moveTo(X * K, Y(y))))
    q.stroke()
  }
  const coat = COAT[c.coat]
  const thick = f.floors > 1 ? 0.52 : 0.2
  rim(g, thick + 0.1, tone(base, -0.3, 0.45))
  rim(g, thick, tone(coat, -0.07))
  rim(g, thick * 0.72, coat)
  rim(u, thick, '#dcdcdc')
  if (c.drip) rim(g, 0.17, DRIP[c.drip])
  return [a, b]
}
/** Strokes of the spatula, seen only by the light. */
let strokes: THREE.Texture | null = null
function spatula(): THREE.Texture {
  if (strokes) return strokes
  const [c, g] = sheet(512, 512)
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 230; i++) {
    const y = rnd(i) * 512
    const v = Math.floor(70 + rnd(i + 400) * 130)
    g.strokeStyle = `rgb(${v} ${v} ${v} / 0.32)`
    g.lineWidth = 1 + rnd(i + 90) * 7
    for (const o of [-512, 0, 512]) {
      g.beginPath()
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + o + Math.sin((x / 512) * PI * 2 + i) * 9 * rnd(i + 7))
      g.stroke()
    }
  }
  return (strokes = tex(c, false, true))
}
const berry = () => {
  const [c, g] = sheet(256, 256)
  const q = g.createLinearGradient(0, 0, 0, 256)
  q.addColorStop(0, '#d5202e')
  q.addColorStop(0.72, '#c81b2a')
  q.addColorStop(1, '#f2a48c')
  g.fillStyle = q
  g.fillRect(0, 0, 256, 256)
  for (let j = 0; j < 11; j++) for (let i = 0; i < 12; i++) {
    const X = ((i + (j % 2) / 2) * 256) / 12 + 6
    const y = j * 22 + 12
    g.fillStyle = 'rgb(110 8 18 / 0.6)'
    g.beginPath()
    g.ellipse(X, y + 1, 5.4, 6.8, 0, 0, 7)
    g.fill()
    g.fillStyle = '#f1cd6a'
    g.beginPath()
    g.ellipse(X, y, 2.6, 4.2, 0, 0, 7)
    g.fill()
  }
  return tex(c)
}
const citrus = () => {
  const [c, g] = sheet(256, 256)
  g.fillStyle = '#f08a12'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = '#fff0cc'
  g.beginPath()
  g.arc(128, 128, 116, 0, 7)
  g.fill()
  for (let i = 0; i < 10; i++) {
    g.save()
    g.translate(128, 128)
    g.rotate((i / 10) * PI * 2)
    g.fillStyle = '#f79a1e'
    g.strokeStyle = '#ffc860'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(12, 0)
    g.lineTo(96, -27)
    g.quadraticCurveTo(114, 0, 96, 27)
    g.closePath()
    g.fill()
    for (let k = 0; k < 7; k++) {
      g.beginPath()
      g.moveTo(30 + k * 6, 0)
      g.lineTo(60 + k * 6, (k - 3) * 6)
      g.stroke()
    }
    g.restore()
  }
  return tex(c)
}

// ------------------------------------------------ what goes on top
type Deco = { geo: THREE.BufferGeometry; mat: THREE.Material; a: number; r: number; y: number; s: number; q: THREE.Quaternion; w: number; col?: THREE.Color }
const qy = (y: number, x = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))
/** A swirl of cream: a star that turns as it climbs and closes in a point. */
function rosette(teeth = 7): THREE.BufferGeometry {
  const N = 56
  const M = 26
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  for (let j = 0; j <= M; j++) {
    const v = j / M
    const r = 1.18 * (1 - v ** 2.1) ** 0.62 * (0.86 + 0.14 * Math.cos(v * 13))
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * PI * 2
      const k = r * (1 + 0.15 * (1 - v * 0.5) * Math.cos(teeth * (t + v * 2.3)))
      pos.push(Math.cos(t) * k, v ** 1.12 * 1.75, Math.sin(t) * k)
      // light does not reach the bottom of the grooves, nor the foot
      const o = (0.8 + 0.2 * Math.cos(teeth * (t + v * 2.3))) * (0.72 + 0.28 * Math.min(1, v * 4))
      col.push(o, o * (0.94 + 0.06 * o), o * (0.86 + 0.14 * o))
    }
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i
    idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
const merge = (list: THREE.BufferGeometry[]) => {
  const pos: number[] = []
  const nor: number[] = []
  for (const g0 of list) {
    const g = g0.index ? g0.toNonIndexed() : g0
    pos.push(...(g.attributes.position.array as Float32Array))
    nor.push(...(g.attributes.normal.array as Float32Array))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  return g
}

export interface Baked { f: Form; c: Recipe; sponge: THREE.Color; wedge(p: Pick<Piece, 'a0' | 'a1' | 'e'>): THREE.Group; drop(): void }
/** Everything that belongs to one cake; wedge() cuts pieces out of it. */
export function bake(c: Recipe): Baked {
  const f = form(c.kind)
  const trash: { dispose(): void }[] = []
  const keep = <V extends { dispose(): void }>(v: V) => (trash.push(v), v)
  const [ins, bump] = inside(c, f)
  const cut = keep(new THREE.MeshStandardMaterial({ map: keep(tex(ins)), bumpMap: keep(tex(bump, false)), bumpScale: 2.2, roughness: 0.92, side: THREE.DoubleSide }))
  const cream = (col: string) => new THREE.MeshPhysicalMaterial({ color: col, roughness: c.coat === 1 ? 0.36 : 0.5, clearcoat: c.coat === 1 ? 0.5 : 0.18, clearcoatRoughness: 0.4, side: THREE.DoubleSide })
  const coat = keep(cream(COAT[c.coat]))
  coat.bumpMap = spatula()
  coat.bumpScale = c.kind === 'ring' ? 0.5 : 0.75
  const pipe = keep(cream(c.coat === 1 ? '#fff0da' : c.coat === 0 && c.fill === 1 ? '#6b3524' : COAT[c.coat]))
  // a flat top would mirror nothing but the lamp, and lose its colour
  const glaze = keep(new THREE.MeshPhysicalMaterial({ color: DRIP[c.drip] || '#000', roughness: c.kind === 'ring' ? 0.16 : 0.24, specularIntensity: c.kind === 'ring' ? 1 : 0.3, clearcoat: c.kind === 'ring' ? 1 : 0.22, clearcoatRoughness: 0.06, side: THREE.DoubleSide }))

  /** Where the hand that iced it wavered. */
  const off = (t: number, s: number, r: number) => (c.kind === 'ring' ? 0.36 * Math.cos(16 * t) * ease((s - 0.6) / 3) * ease((f.len[34] - s - 0.6) / 3) : (0.055 * Math.sin(5 * t + s * 1.3) + 0.045 * Math.sin(11 * t - s * 2.2) + 0.03 * Math.sin(23 * t + s * 4)) * ease(r / 5))
  const L = f.len[f.len.length - 1]
  const v2 = (s: number): [number, number, number, number] => {
    let i = f.len.findIndex((l) => l >= s)
    if (i < 1) i = 1
    const k = clamp((s - f.len[i - 1]) / Math.max(1e-6, f.len[i] - f.len[i - 1]), 0, 1)
    const [a, b] = [f.line[i - 1], f.line[i]]
    const p = f.line[Math.max(0, i - 2)]
    const n = f.line[Math.min(f.line.length - 1, i + 1)]
    // the direction outwards, smoothed over the neighbours
    const d0 = [b[0] - p[0], b[1] - p[1]]
    const d1 = [n[0] - a[0], n[1] - a[1]]
    const dx = d0[0] * (1 - k) + d1[0] * k
    const dy = d0[1] * (1 - k) + d1[1] * k
    const m = Math.hypot(dx, dy) || 1
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, -dy / m, dx / m]
  }
  /** A point of the skin, `lift` centimetres above it. */
  const skin = (t: number, s: number, lift = 0): [number, number] => {
    const [r, y, nr, ny] = v2(s)
    const d = off(t, s, r) + lift
    return [Math.max(0, r + nr * d), Math.max(0, y + ny * d)]
  }
  /** Length along the outline at which the bite meets the top. */
  const start = (r0: number) => {
    if (r0 <= f.ri) return 0
    const i = f.line.findIndex((p) => p[0] >= r0)
    if (i < 1) return 0
    const k = (r0 - f.line[i - 1][0]) / Math.max(1e-6, f.line[i][0] - f.line[i - 1][0])
    return f.len[i - 1] + (f.len[i] - f.len[i - 1]) * k
  }

  // the list of everything on top, for the whole cake; each piece takes what stands on it
  const list: Deco[] = []
  const sph = (r: number, a = 18, b = 14) => keep(new THREE.SphereGeometry(r, a, b))
  const fruit = (col: string, rough = 0.2) => keep(new THREE.MeshPhysicalMaterial({ color: col, roughness: rough, clearcoat: 1 - rough, clearcoatRoughness: 0.1 }))
  const row = c.kind === 'ring' ? (f.R + f.ri) / 2 : f.R - 1.9
  const N = c.kind === 'tall' ? 10 : 12
  const up = c.drip ? 0.14 : 0
  const put = (o: Partial<Deco> & Pick<Deco, 'geo' | 'mat' | 'a' | 'r'>) => list.push({ y: topAt(f, o.r) + up, s: 1, q: qy(0), w: 0.6, ...o })
  const seat = c.edge === 0 ? 1.18 : 0.12
  if (c.edge === 0) {
    const g = keep(rosette())
    const swirl = keep(pipe.clone())
    swirl.vertexColors = true
    for (let i = 0; i < N; i++) put({ geo: g, mat: swirl, a: ((i + 0.5) / N) * PI * 2, r: row, s: c.kind === 'ring' ? 0.92 : 1, y: topAt(f, row) + up - 0.12, q: qy(i * 1.9), w: 1.1 })
  } else if (c.edge === 1) {
    const g = sph(0.46)
    const M = c.kind === 'ring' ? 0 : Math.round(f.R * 6.6)
    for (let i = 0; i < M; i++) {
      put({ geo: g, mat: pipe, a: (i / M) * PI * 2, r: f.R - 0.72, y: f.H + 0.16 + up, w: 0.3 })
      put({ geo: g, mat: pipe, a: ((i + 0.5) / M) * PI * 2, r: f.R + 0.12, y: 0.34, s: 1.08, w: 0.3 })
    }
  } else if (c.kind !== 'ring') {
    const g = keep(new THREE.TorusGeometry(0.62, 0.36, 10, 18, PI * 1.25))
    const M = Math.round(f.R * 4.4)
    for (let i = 0; i < M; i++) put({ geo: g, mat: pipe, a: (i / M) * PI * 2, r: f.R - 0.95, y: f.H + 0.05 + up, q: qy(-(i / M) * PI * 2 + 0.5, PI / 2 - 0.35), w: 0.4 })
  }
  // on every swirl, and a second ring of them where the top is wide
  const spots: [number, number, number][] = []
  for (let i = 0; i < N; i++) spots.push([((i + 0.5) / N) * PI * 2, row, seat])
  if (c.kind === 'torte') for (let i = 0; i < 7; i++) spots.push([(i / 7) * PI * 2 + 0.2, 5.4, 0.1])
  if (c.top === 0) {
    const g = sph(0.98, 26, 20).clone()
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getZ(i))
      if (p.getY(i) > 0) p.setY(i, p.getY(i) - 0.42 * Math.exp(-r * r * 9))
    }
    g.computeVertexNormals()
    keep(g)
    const m = fruit('#9e0d20', 0.1)
    const stem = keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(0.1, 1.5, 0.05), new THREE.Vector3(0.55, 2.6, 0.1)]), 14, 0.065, 6))
    const sm = keep(new THREE.MeshStandardMaterial({ color: '#5d6a2a', roughness: 0.7 }))
    for (const [i, [a, r, h]] of spots.entries()) {
      put({ geo: g, mat: m, a, r, y: topAt(f, r) + up + h + 0.72, w: 0.8, q: qy(i) })
      put({ geo: stem, mat: sm, a, r, y: topAt(f, r) + up + h + 0.72, w: 0.8, q: qy(i * 2.4) })
    }
  } else if (c.top === 1) {
    const l: THREE.Vector2[] = []
    for (let i = 0; i <= 18; i++) {
      const v = i / 18
      l.push(new THREE.Vector2(Math.max(0.0001, 1.12 * Math.sin(PI * v ** 0.72) ** 0.72 * (1 - v * 0.28)), 2.3 * (1 - v)))
    }
    const g = keep(new THREE.LatheGeometry(l.reverse(), 26))
    const m = keep(new THREE.MeshPhysicalMaterial({ map: keep(berry()), roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.14, side: THREE.DoubleSide }))
    for (const [i, [a, r, h]] of spots.entries()) put({ geo: g, mat: m, a, r, y: topAt(f, r) + up + h - 0.1, s: 0.92 + rnd(i) * 0.16, w: 0.9, q: qy(i * 2, (rnd(i + 5) - 0.5) * 0.4, (rnd(i + 9) - 0.5) * 0.4) })
  } else if (c.top === 2) {
    const crown = new THREE.TorusGeometry(0.2, 0.07, 6, 10).rotateX(PI / 2).translate(0, 0.52, 0)
    const g = keep(merge([new THREE.SphereGeometry(0.56, 16, 12), crown]))
    const m = keep(new THREE.MeshPhysicalMaterial({ color: '#37406f', roughness: 0.55, sheen: 1, sheenColor: new THREE.Color('#aab6e0'), sheenRoughness: 0.5 }))
    spots.forEach(([a, r, h], i) => {
      for (let k = 0; k < 3; k++) {
        const t = k * 2.1 + i
        put({ geo: g, mat: m, a: a + (Math.cos(t) * 0.56) / r, r: r + Math.sin(t) * 0.56, y: topAt(f, r) + up + h * 0.72 + 0.42, w: 0.5, q: qy(i + k, 0.4, 0.3 * k) })
      }
      put({ geo: g, mat: m, a, r, y: topAt(f, r) + up + h * 0.72 + 1.22, w: 0.5, q: qy(i, 0.2) })
    })
  } else if (c.top === 3) {
    const g = keep(new THREE.CylinderGeometry(1.75, 1.75, 0.3, 26, 1, false, 0, PI).rotateX(-PI / 2))
    const face = keep(new THREE.MeshPhysicalMaterial({ map: keep(citrus()), roughness: 0.25, clearcoat: 0.8, side: THREE.DoubleSide }))
    const e = keep(new THREE.MeshPhysicalMaterial({ color: '#ee7f0c', roughness: 0.45, side: THREE.DoubleSide }))
    // caps and side are three groups of the cylinder
    const three = Object.assign([e, face, face], {}) as unknown as THREE.Material
    for (const [i, [a, r, h]] of spots.entries()) put({ geo: g, mat: three, a, r, y: topAt(f, r) + up + h * 0.62, w: 0.5, q: qy(-a + PI / 2 + 0.5, -0.32, (rnd(i) - 0.5) * 0.2 + PI / 2) })
  }
  const strew = (n: number, geos: THREE.BufferGeometry[], mats: THREE.Material[], side: boolean, flat: number, cols?: string[]) => {
    const inner = c.kind === 'ring' ? f.ri + 1.5 : 0.5
    const outer = c.kind === 'ring' ? f.R - 1.5 : c.edge === 0 ? f.R - 3.2 : f.R - 1.8
    for (let i = 0; i < n; i++) {
      const a = rnd(i + 0.3) * PI * 2
      const onSide = side && i % 3 === 0 && c.kind !== 'ring'
      const r = onSide ? f.R + 0.07 : Math.sqrt(inner ** 2 + rnd(i + 200) * (outer ** 2 - inner ** 2))
      const y = onSide ? 0.4 + rnd(i + 77) * (f.H - 1.6) : topAt(f, r) + up + 0.05
      list.push({ geo: geos[i % geos.length], mat: mats[i % mats.length], a, r, y, s: 0.8 + rnd(i + 31) * 0.5, w: 0.1, col: cols && new THREE.Color(cols[i % cols.length]), q: onSide ? qy(-a, 0, PI / 2).multiply(qy(rnd(i) * 6)) : qy(rnd(i + 9) * 6, (rnd(i + 2) - 0.5) * flat, (rnd(i + 3) - 0.5) * flat) })
    }
  }
  if (c.top === 4) {
    const curl = (k: number) => keep(new THREE.CylinderGeometry(0.3, 0.34, 1.7 * k, 12, 1, true, 0, 5.2).rotateZ(PI / 2))
    strew(c.kind === 'ring' ? 70 : 120, [curl(1), curl(0.7)], [keep(new THREE.MeshPhysicalMaterial({ color: '#4a2215', roughness: 0.4, clearcoat: 0.3, side: THREE.DoubleSide })), keep(new THREE.MeshPhysicalMaterial({ color: '#7a4327', roughness: 0.45, side: THREE.DoubleSide }))], false, 1.1)
  }
  if (c.top === 5) strew(260, [keep(new THREE.CapsuleGeometry(0.085, 0.42, 3, 7).rotateZ(PI / 2))], [keep(new THREE.MeshStandardMaterial({ roughness: 0.35 }))], true, 0.5, ['#d6263a', '#f3b41f', '#2f9e8f', '#f27fa5', '#fff6e6', '#4d74c9'])
  if (c.coat === 4) strew(620, [keep(new THREE.BoxGeometry(0.72, 0.045, 0.13)), keep(new THREE.BoxGeometry(0.5, 0.04, 0.16))], [keep(new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: 0.8 }))], true, 1.2)

  const surface = (cols: number, rows: number, at: (i: number, j: number) => [number, number, number, number, number], m: THREE.Material, flip = false) => {
    const pos = new Float32Array((cols + 1) * (rows + 1) * 3)
    const uv = new Float32Array((cols + 1) * (rows + 1) * 2)
    const idx: number[] = []
    for (let j = 0, n = 0; j <= rows; j++) for (let i = 0; i <= cols; i++, n++) {
      const [X, y, z, u, v] = at(i, j)
      pos.set([X, y, z], n * 3)
      uv.set([u, v], n * 2)
      if (i < cols && j < rows) {
        const a = n
        const b = n + cols + 1
        if (flip) idx.push(a, a + 1, b, a + 1, b + 1, b)
        else idx.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    const o = new THREE.Mesh(g, m)
    o.castShadow = o.receiveShadow = true
    return o
  }
  const UW = f.R * 1.04
  const UH = f.H * 1.06

  const wedge = (p: Pick<Piece, 'a0' | 'a1' | 'e'>) => {
    const G = new THREE.Group()
    const w = p.a1 - p.a0
    const shut = w > PI * 2 - 1e-4 && p.e <= 0
    const r0 = bitten(f, p.e)
    const s0 = start(r0)
    const cols = Math.max(3, Math.ceil(w / 0.045))
    const T = (i: number) => p.a0 + (w * i) / cols
    // the mouth leaves a scalloped edge, and the bite is a little deeper at the top
    const nib = (t: number) => (p.e > 0 ? 0.3 * Math.abs(Math.sin((t - p.a0) * r0 * 1.15 + p.e * 9)) : 0)
    const rows = f.line.length + 4
    G.add(surface(cols, rows, (i, j) => {
      const t = T(i)
      const s = s0 + nib(t) + ((L - s0 - nib(t)) * j) / rows
      const [r, y] = skin(t, s)
      return [Math.cos(t) * r, y, Math.sin(t) * r, (t / (PI * 2)) * 5, s / 13]
    }, coat, true))
    if (c.drip) {
      // from the middle of the top to where each drop stopped
      const top = c.kind === 'ring' ? L / 2 : f.len[10]
      const fall = (t: number, k: number) => {
        const q = (t * 9 + k) / (PI * 2) * 2.2
        const cell = Math.floor(q)
        const m = q - cell - 0.5
        const len = 1.1 + rnd(((cell % 20) + 20) % 20 + k) * (f.H * 0.55)
        return 0.75 + len * Math.max(0, 1 - (m * 2.5) ** 2) ** 0.6
      }
      const n = 22
      G.add(surface(cols, n, (i, j) => {
        const t = T(i)
        const end = Math.min(L - 0.25, c.kind === 'ring' ? top + 2.6 + fall(t, 3) * 0.8 : top + 0.9 + fall(t, 3))
        const beg = c.kind === 'ring' ? Math.max(s0 + nib(t), top - 2.4 - fall(t, 11) * 0.5) : s0 + nib(t)
        const v = j / n
        const s = beg + Math.max(0, end - beg) * v
        // a fat drop at the end, and nothing at the very edge
        const lift = (0.13 + 0.11 * ease((v - 0.72) / 0.18)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.93) / 0.07) ** 2)) * (c.kind === 'ring' ? Math.sqrt(Math.min(1, v / 0.05)) : 1)
        const [r, y] = skin(t, s, lift + 0.012)
        return [Math.cos(t) * r, y, Math.sin(t) * r, t, v]
      }, glaze, true))
    }
    if (!shut) {
      // the two sides the knife made
      for (const [t, side] of [[p.a0, -1], [p.a1, 1]] as const) {
        const ss = [s0 + nib(t), ...f.len.filter((l) => l > s0 + nib(t) + 0.01)]
        const o = surface(ss.length - 1, 4, (i, j) => {
          const [r, y] = skin(t, ss[i])
          const k = j / 4
          return [Math.cos(t) * r, y * k, Math.sin(t) * r, v2(ss[i])[0] / UW, (v2(ss[i])[1] * k) / UH]
        }, cut)
        const nn = o.geometry.attributes.normal
        for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -Math.sin(t) * side, 0, Math.cos(t) * side)
        // two-sided faces turn the normal round by the winding: make it agree with where it looks
        const ix = o.geometry.index!
        const P = o.geometry.attributes.position
        let sign = 0
        for (let i = 0; i < ix.count && Math.abs(sign) < 1e-4; i += 3) {
          const [a, b, d] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)].map((q) => new THREE.Vector3().fromBufferAttribute(P, q))
          sign = b.sub(a).cross(d.sub(a)).dot(new THREE.Vector3(-Math.sin(t) * side, 0, Math.cos(t) * side))
        }
        if (sign < 0) for (let i = 0; i < ix.count; i += 3) {
          const q = ix.getX(i + 1)
          ix.setX(i + 1, ix.getX(i + 2))
          ix.setX(i + 2, q)
        }
        G.add(o)
      }
      if (p.e > 0) G.add(surface(cols, 7, (i, j) => {
        const t = T(i)
        const s = s0 + nib(t)
        const [r, y] = skin(t, s)
        const k = j / 7
        const dig = 0.32 * Math.sin(k * PI) * Math.sin((t - p.a0) * 9 + k * 4) * Math.min(1, i, cols - i)
        return [Math.cos(t) * (r + dig), y * k, Math.sin(t) * (r + dig), clamp((r0 + (t - p.a0) * r0) / UW, 0, 0.88), (v2(s)[1] * k) / UH]
      }, cut, true))
    }
    const mine = new Map<THREE.BufferGeometry, Deco[]>()
    for (const d of list) {
      const t = p.a0 + (((d.a - p.a0) % (PI * 2)) + PI * 2) % (PI * 2)
      if (!shut && (t >= p.a1 || d.r < r0 + d.w * 0.5)) continue
      // the knife pushes what it meets to one side
      const m = Math.asin(clamp(d.w / d.r, 0, 1))
      const a = shut ? t : w > m * 2 ? clamp(t, p.a0 + m, p.a1 - m) : (p.a0 + p.a1) / 2
      const l = mine.get(d.geo) ?? []
      l.push({ ...d, a })
      mine.set(d.geo, l)
    }
    const M = new THREE.Matrix4()
    const v = new THREE.Vector3()
    const one = new THREE.Vector3()
    for (const [geo, l] of mine) {
      // the same shape may come in two colours of chocolate
      const o = new THREE.InstancedMesh(geo, l[0].mat, l.length)
      l.forEach((d, i) => {
        o.setMatrixAt(i, M.compose(v.set(Math.cos(d.a) * d.r, d.y, Math.sin(d.a) * d.r), d.q, one.setScalar(d.s)))
        if (d.col) o.setColorAt(i, d.col)
      })
      o.castShadow = o.receiveShadow = true
      o.frustumCulled = false
      G.add(o)
    }
    return G
  }
  return { f, c, sponge: new THREE.Color(SPONGE[c.sponge]), wedge, drop: () => trash.forEach((t) => t.dispose()) }
}
/** Lets go of what belongs to one piece only. */
export const scrap = (g: THREE.Group) => g.children.forEach((o) => (o instanceof THREE.InstancedMesh ? o.dispose() : (o as THREE.Mesh).geometry.dispose()))
