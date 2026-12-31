// SCP-2952, Grady: the front end of a corgi of thirty thousand kilometres, painted from a pose. He comes out of the hole in
// the back wall and faces us; the body behind him is a row of slices along a curve, so there is always more of him.
// Metres on the floor (x right, z away from us), 100 units = half a head. The page moves the pose with springs.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]

/** How the garage is seen: everything in it asks here where it is on the screen. */
export interface Eye {
  w: number; h: number; cx: number; hor: number
  /** Pixels per metre at one metre, and the height of our eyes. */
  f: number; cam: number
}
export const X = (e: Eye, x: number, z: number) => e.cx + (e.f * x) / z
export const Y = (e: Eye, y: number, z: number) => e.hor + (e.f * (e.cam - y)) / z
/** The depth of a point of the floor, from the screen. */
export const Zof = (e: Eye, py: number) => (e.f * e.cam) / Math.max(1, py - e.hor)

export interface Dog {
  /** Between the front paws. */
  x: number; z: number
  /** 0 on his feet, 1 belly on the floor. */
  lie: number
  /** 0 to 1: paws on the line, everything else going on without them. */
  reach: number
  hop: number; step: number; pace: number
  yaw: number; pitch: number; tilt: number
  /** The head, from where it would be: metres up, and to the side. */
  hy: number; hx: number
  /** 1 up, 0 loose, -1 flat back. */
  earL: number; earR: number
  lid: number; brow: number; gx: number; gy: number
  mouth: number; tongue: number
  shake: number
  /** The lamp under the fur of his right flank (our left). */
  glow: number
  breath: number
}
export const dog = (x: number, z: number): Dog => ({ x, z, lie: 0, reach: 0, hop: 0, step: 0, pace: 0, yaw: 0, pitch: 0, tilt: 0, hy: 0, hx: 0, earL: 0.6, earR: 0.6, lid: 0.06, brow: 0, gx: 0, gy: 0, mouth: 0, tongue: 0, shake: 0, glow: 0, breath: 0 })

export const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ss = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k) }

const O = { lit: '#f6ab58', base: '#e88d3a', side: '#d0732b', deep: '#a9531f', cream: '#fff3df', milk: '#f3dcbd', shade: '#d9b795', ink: '#2b1a22' }

// ------------------------------------------------ the body, a slice at a time
let slices: HTMLCanvasElement[] | null = null
const R0 = 74
function slice(seed: number): HTMLCanvasElement {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 200
  const c = cv.getContext('2d')!
  c.translate(100, 100)
  const g = c.createLinearGradient(0, -R0, 0, R0)
  g.addColorStop(0, O.lit); g.addColorStop(0.34, O.base); g.addColorStop(0.6, O.side); g.addColorStop(0.74, O.milk); g.addColorStop(1, O.shade)
  // tufts first, so that the edge is hair and not a line
  c.lineCap = 'round'
  for (let i = 0; i < 150; i++) {
    const a = (i / 150) * Math.PI * 2 + rnd(i + seed) * 0.05, r = R0 - 7, l = 11 + rnd(i * 3 + seed) * 11
    const y = Math.sin(a) * R0
    c.strokeStyle = y < -R0 * 0.55 ? O.lit : y < R0 * 0.2 ? (rnd(i * 7 + seed) > 0.5 ? O.base : O.side) : y < R0 * 0.42 ? O.side : O.milk
    c.lineWidth = 4.5
    c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a + 0.12) * (r + l), Math.sin(a + 0.12) * (r + l) + 3); c.stroke()
  }
  c.fillStyle = g
  c.beginPath(); c.arc(0, 0, R0, 0, Math.PI * 2); c.fill()
  for (let i = 0; i < 90; i++) {
    const a = rnd(i * 5 + seed) * Math.PI * 2, r = Math.sqrt(rnd(i * 11 + seed)) * R0 * 0.94, px = Math.cos(a) * r, py = Math.sin(a) * r
    c.strokeStyle = py > R0 * 0.44 ? (i % 2 ? '#fffaf0' : O.shade) : i % 3 ? (py < 0 ? '#ffbf72' : '#ee9a49') : O.deep
    c.globalAlpha = i % 3 ? 0.6 : 0.26; c.lineWidth = 2.6
    c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 1, py + 7, px - 3 + rnd(i) * 6, py + 15); c.stroke()
  }
  return cv
}

/** From the hole to his chest. k: 0 the hole, 1 the chest. */
export const spine = (d: Dog, hole: Pt, k: number): Pt => {
  const len = Math.max(0.3, hole[1] - d.z), q = len * 0.42
  const [a, b, c2, e] = [hole, [hole[0], hole[1] - q], [d.x, d.z + 0.16 + q], [d.x, d.z + 0.16]] as Pt[], m = 1 - k
  return [0, 1].map((i) => m * m * m * a[i] + 3 * m * m * k * b[i] + 3 * m * k * k * c2[i] + k * k * k * e[i]) as Pt
}
export const bodyY = (d: Dog, k: number) => mix(0.29, 0.185, ss(0.2, 1, k) * d.lie) + 0.012 * d.breath

/** Where the lamp shows under the fur, in pixels, and how big. */
export function flank(e: Eye, d: Dog, hole: Pt, k = 0.8): [number, number, number] {
  const [x, z] = spine(d, hole, k), r = 0.17
  return [X(e, x, z) - (r * 0.8 * e.f) / z, Y(e, bodyY(d, k) - 0.03, z), (r * e.f) / z]
}

export function body(c: G, e: Eye, d: Dog, hole: Pt, t: number, night = 0): void {
  slices ??= [slice(3), slice(41), slice(97)]
  const len = Math.max(0.3, hole[1] - d.z), n = Math.round(clamp(len * 11, 16, 64))
  // his shadow, all along
  c.fillStyle = `rgb(44 34 74 / ${0.2 + night * 0.12})`
  c.beginPath()
  for (let i = 0; i <= 16; i++) { const [x, z] = spine(d, hole, i / 16); c.lineTo(X(e, x - 0.25, z), Y(e, 0, z) + (0.02 * e.f) / z) }
  for (let i = 16; i >= 0; i--) { const [x, z] = spine(d, hole, i / 16); c.lineTo(X(e, x + 0.17, z), Y(e, 0, z)) }
  c.fill()
  for (let i = 0; i <= n; i++) {
    const k = i / n, [x, z] = spine(d, hole, k), s = e.f / z
    const sway = d.pace * 0.02 * Math.sin(d.step * 6.283 + k * 7) + d.shake * 0.006 * Math.sin(t * 50 + i)
    const r = (0.168 + 0.012 * ss(0.75, 1, k)) * (1 + 0.02 * d.breath * Math.sin(k * 3.1)), w = ((r * s) / R0) * 200
    const y = bodyY(d, k) + d.hop * k * k * 0.8 + d.pace * 0.012 * Math.abs(Math.sin(d.step * 6.283 + k * 5))
    c.drawImage(slices[i % 3], X(e, x + sway, z) - w / 2, Y(e, y, z) - (w / 2) * 0.96, w, w * 0.96)
  }
  if (d.glow > 0.01) {
    const [x, y, r] = flank(e, d, hole)
    c.save(); c.globalCompositeOperation = 'screen'
    for (const [q, a] of [[1.9, 0.62], [0.95, 0.85], [0.42, 1]]) {
      const g = c.createRadialGradient(x, y, 0, x, y, r * q)
      g.addColorStop(0, `rgb(255 232 140 / ${a * d.glow})`); g.addColorStop(1, 'rgb(255 190 60 / 0)')
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r * q, 0, 7); c.fill()
    }
    c.restore()
  }
}

// ------------------------------------------------ hair on a closed shape
/** A closed curve through points, its edge broken into tufts that lie along `flow`. */
function furry(c: G, pts: Pt[], fill: string, tuft: number, seed: number, down = 0.6): void {
  const n = pts.length, path = new Path2D()
  const at = (i: number, k: number): Pt => {
    const [p0, p1, p2, p3] = [pts[(i + n - 1) % n], pts[i % n], pts[(i + 1) % n], pts[(i + 2) % n]]
    return [0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * k + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * k * k + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * k * k * k)) as Pt
  }
  let j = 0
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at(i, 0), [bx, by] = at(i, 1), m = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 13))
    for (let q = 0; q < m; q++) {
      const p = at(i, q / m), p2 = at(i, (q + 1) / m), dx = p2[0] - p[0], dy = p2[1] - p[1], l = Math.hypot(dx, dy) || 1
      if (!j) path.moveTo(p[0], p[1])
      const h = tuft * (0.55 + rnd(seed + j) * 0.8)
      path.quadraticCurveTo(p[0] + dx * 0.2 + (dy / l) * h * 0.4, p[1] + dy * 0.2 - (dx / l) * h * 0.4, p[0] + dx * 0.7 + (dy / l) * h, p[1] + dy * 0.7 - (dx / l) * h + h * down)
      path.quadraticCurveTo(p[0] + dx * 0.9, p[1] + dy * 0.9, p2[0], p2[1])
      j++
    }
  }
  path.closePath(); c.fillStyle = fill; c.fill(path)
}
/** Short strokes laid over a shape, always the same ones. */
function hairs(c: G, list: number[][], col: string, w: number, a: number): void {
  c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = a; c.lineCap = 'round'
  c.beginPath()
  for (const [x, y, dx, dy] of list) { c.moveTo(x, y); c.quadraticCurveTo(x + dx * 0.4 + dy * 0.12, y + dy * 0.4, x + dx, y + dy) }
  c.stroke(); c.globalAlpha = 1
}
const face = (n: number, seed: number, f: (a: number, b: number) => number[] | null) => Array.from({ length: n }, (_, i) => f(rnd(i * 3 + seed), rnd(i * 7 + seed + 1))).filter((v): v is number[] => !!v)
const TOP = face(80, 5, (a, b) => { const x = (a - 0.5) * 176, y = -92 + b * 92; return Math.hypot(x / 98, y / 96) > 0.94 || Math.abs(x) < 15 + b * 16 ? null : [x, y, x * 0.1, -9 - b * 4] })
const DARK = TOP.filter((_, i) => i % 4 === 0).map(([x, y]) => [x + 5, y + 6, x * 0.09, -11])
const CHEEK = face(60, 71, (a, b) => { const s = a < 0.5 ? -1 : 1, x = s * (56 + ((a * 2) % 1) * 46), y = 14 + b * 52; return [x, y, s * 9, 9] })
const BIB = face(70, 131, (a, b) => { const x = (a - 0.5) * 150, y = 40 + b * 150; return [x, y, x * 0.05, 15] })

// ------------------------------------------------ legs, chest, head
function leg(c: G, e: Eye, d: Dog, side: -1 | 1, hipX: number, hipY: number, s: number): void {
  const u = s * 0.0021
  // the paw stays where the floor holds it; the shoulder goes with him
  const swing = d.pace * Math.sin(d.step * 6.283 + (side > 0 ? Math.PI : 0)), up = Math.max(0, Math.cos(d.step * 6.283 + (side > 0 ? Math.PI : 0))) * d.pace
  const pz = d.z - 0.05 + swing * 0.1 - d.lie * 0.05, px = X(e, d.x + side * (0.115 + d.lie * 0.035) + d.shake * 0.004 * Math.sin(side + d.breath * 40), pz), py = Y(e, up * 0.09 + d.hop, pz)
  const ks = e.f / pz / s, w = 33 * u, lift = d.lie * 34 * u
  c.fillStyle = 'rgb(44 34 74 / 0.26)'
  c.beginPath(); c.ellipse(px, Y(e, 0, pz) + 3 * u, 46 * u * ks, 13 * u * ks, 0, 0, 7); c.fill()
  const g = c.createLinearGradient(0, hipY, 0, py)
  g.addColorStop(0, O.base); g.addColorStop(0.36, O.side); g.addColorStop(0.5, O.cream); g.addColorStop(1, '#fbe7cd')
  c.fillStyle = g
  c.beginPath()
  c.moveTo(hipX - w * 1.25, hipY)
  c.bezierCurveTo(hipX - w * 1.35, mix(hipY, py, 0.5), px - w * 1.02, py - 60 * u + lift, px - w * 1.18 * ks, py - 20 * u)
  c.quadraticCurveTo(px - w * 1.4 * ks, py + 1 * u, px - w * 0.7 * ks, py + 3 * u)
  c.lineTo(px + w * 0.7 * ks, py + 3 * u)
  c.quadraticCurveTo(px + w * 1.4 * ks, py + 1 * u, px + w * 1.18 * ks, py - 20 * u)
  c.bezierCurveTo(px + w * 1.02, py - 60 * u + lift, hipX + w * 1.35, mix(hipY, py, 0.5), hipX + w * 1.25, hipY)
  c.fill()
  // toes, spread when he strains
  c.strokeStyle = '#c79f7e'; c.lineWidth = 3.4 * u; c.lineCap = 'round'
  const sp = 1 + d.reach * 0.3
  for (const q of [-0.42, 0, 0.42]) { c.beginPath(); c.moveTo(px + q * w * 1.05 * sp, py - 15 * u * ks); c.quadraticCurveTo(px + q * w * 1.3 * sp, py - 7 * u, px + q * w * 1.2 * sp, py + 0.5 * u); c.stroke() }
}

/** Where his head is: the middle of it, in pixels, and how many pixels a unit is worth. */
export function headAt(e: Eye, d: Dog): [number, number, number] {
  const z = d.z - 0.1 - d.reach * 0.3, s = e.f / z
  const y = mix(0.535, 0.3, d.lie) + d.hy + d.hop - d.reach * 0.12 + 0.006 * d.breath
  return [X(e, d.x + d.hx, z), Y(e, y, z), s * 0.0021]
}

function ear(c: G, side: -1 | 1, k: number, yaw: number): void {
  const up = clamp(k), back = clamp(-k)
  const tx = side * mix(mix(112, 92, up), 150, back) + yaw * 10, ty = mix(mix(-150, -196, up), -58, back)
  const ix = side * mix(24, 40, back) + yaw * 6, iy = mix(-86, -78, back), ox = side * 97 + yaw * 4, oy = mix(-34, -14, back)
  const shape = (q: number) => {
    const m = [(ix + ox) / 2, (iy + oy) / 2 + 6], at = (x: number, y: number): Pt => [m[0] + (x - m[0]) * q, m[1] + (y - m[1]) * q]
    const [i, o, t] = [at(ix, iy), at(ox, oy), at(tx, ty)], w = side * 26 * q
    c.beginPath(); c.moveTo(i[0], i[1])
    c.bezierCurveTo(mix(i[0], t[0], 0.35) - w * 0.7, mix(i[1], t[1], 0.5), t[0] - w * 1.1, t[1] + 6 * q, t[0] - w * 0.12, t[1])
    c.bezierCurveTo(t[0] + w * 0.75, t[1] + 4 * q, mix(o[0], t[0], 0.5) + w * 0.95, mix(o[1], t[1], 0.4), o[0], o[1])
    c.closePath()
  }
  shape(1); c.fillStyle = O.side; c.fill()
  c.save(); shape(1); c.clip()
  shape(0.76); c.fillStyle = back > 0.4 ? O.deep : '#eeb394'; c.fill()
  // hair that grows inside
  c.strokeStyle = O.cream; c.lineWidth = 4; c.lineCap = 'round'; c.globalAlpha = 1 - back
  c.beginPath()
  for (let i = 0; i < 9; i++) { const q = i / 8, x = mix(ix, ox, q * 0.62), y = mix(iy, oy, q * 0.62) + 8; c.moveTo(x, y); c.quadraticCurveTo(x + side * 6, y - 26, mix(x, tx, 0.4 + rnd(i) * 0.16), mix(y, ty, 0.4 + rnd(i + 9) * 0.16)) }
  c.stroke(); c.restore()
}

export function front(c: G, e: Eye, d: Dog, t: number): void {
  const z = d.z + 0.06 - d.reach * 0.12, s = e.f / z, u = s * 0.0021
  const jit = d.shake * 1.6 * u * Math.sin(t * 47), bx = X(e, d.x, z) + jit
  const chY = Y(e, mix(0.33, 0.19, d.lie) + d.hop - d.reach * 0.05 + 0.006 * d.breath, z)
  // shoulders
  c.save(); c.translate(bx, chY); c.scale(u, u)
  furry(c, [[-96, -52], [0, -98], [96, -52], [112, 26], [84, 78], [0, 92], [-84, 78], [-112, 26]], O.base, 9, 21)
  hairs(c, BIB.map(([x, y]) => [x * 1.35, y - 118, x * 0.06, 14]), '#f9ae60', 4, 0.5)
  c.restore()
  leg(c, e, d, -1, bx - 62 * u, chY + 22 * u, s); leg(c, e, d, 1, bx + 62 * u, chY + 22 * u, s)
  // the bib
  c.save(); c.translate(bx, chY); c.scale(u, u)
  furry(c, [[-66, -64], [0, -78], [66, -64], [74, 4], [48, 70], [0, 104], [-48, 70], [-74, 4]], '#fbe8ce', 11, 55, 1)
  hairs(c, BIB.map(([x, y]) => [x * 0.8, y - 108, x * 0.05, 15]), '#fffaf0', 4.5, 0.85)
  hairs(c, BIB.filter((_, i) => i % 3 === 0).map(([x, y]) => [x * 0.8 + 6, y - 98, x * 0.05, 14]), O.shade, 3, 0.6)
  c.restore()

  // the head
  const [hx, hy, hu] = headAt(e, d), Yw = d.yaw * 20, P = d.pitch * 16
  c.save(); c.translate(hx + jit * 1.3, hy); c.rotate(d.tilt); c.scale(hu, hu)
  // its shadow on the chest
  c.fillStyle = 'rgb(112 60 34 / 0.2)'; c.beginPath(); c.ellipse(2, 90, 60, 20, 0, 0, 7); c.fill()
  ear(c, -1, d.earL, d.yaw); ear(c, 1, d.earR, d.yaw)
  const smile = d.mouth * 5
  furry(c, [[-46, -96], [0, -104], [46, -96], [88, -58], [104, -4], [110 + smile, 40], [72, 78], [0, 92], [-72, 78], [-110 - smile, 40], [-104, -4], [-88, -58]], O.base, 8, 7, 0.3)
  // the pale half: cheeks, muzzle, and the blaze up the forehead
  c.save(); c.translate(Yw * 0.45, P * 0.4)
  furry(c, [[-9, -92], [9, -92], [15, -52], [24, -16], [62, 6], [104, 26], [92, 58], [52, 82], [0, 90], [-52, 82], [-92, 58], [-104, 26], [-62, 6], [-24, -16], [-15, -52]], '#fdeed8', 5, 31, 0.6)
  hairs(c, CHEEK, '#fffdf7', 3.6, 0.95); hairs(c, CHEEK.map(([x, y, a, b]) => [x - 4, y + 9, a, b]), O.shade, 2.4, 0.55)
  c.restore()
  hairs(c, TOP, '#ffc27a', 3.4, 0.75); hairs(c, DARK, O.deep, 2.6, 0.35)

  // eyes
  for (const q of [-1, 1] as const) {
    const x = q * 45 + Yw * 0.7, y = -14 + P * 0.55
    // the pale spot over the eye says what he feels
    c.fillStyle = '#ffd39b'
    c.beginPath(); c.ellipse(x - q * (2 + d.brow * -3), y - 27 - Math.max(0, d.brow) * 6 + Math.min(0, d.brow) * 3, 11, 6.5, q * (0.25 + (d.brow < 0 ? 0.62 * -d.brow : -0.1)), 0, 7); c.fill()
    c.fillStyle = '#5c2c1a'; c.beginPath(); c.ellipse(x, y + 1, 17.5, 16.5 * (1 - d.lid * 0.75), q * 0.12, 0, 7); c.fill()
    if (d.lid < 0.86) {
      c.save(); c.beginPath(); c.ellipse(x, y + 1, 15.5, 15 * (1 - d.lid * 0.8), q * 0.12, 0, 7); c.clip()
      c.fillStyle = '#f7ecdf'; c.fillRect(x - 20, y - 20, 40, 40)
      const ex = x + d.gx * 4.5, ey = y + 1 + d.gy * 4
      c.fillStyle = '#5a2c16'; c.beginPath(); c.arc(ex, ey, 14.4, 0, 7); c.fill()
      c.fillStyle = '#1b0f15'; c.beginPath(); c.arc(ex, ey, 9.6, 0, 7); c.fill()
      c.fillStyle = 'rgb(233 150 84 / 0.55)'; c.beginPath(); c.arc(ex, ey + 7, 7, 0.3, 2.85); c.fill()
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 4.5, y - 5, 4.6, 0, 7); c.fill(); c.beginPath(); c.arc(x + 5, y + 5, 2, 0, 7); c.fill()
      c.restore()
      c.strokeStyle = O.ink; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y + 1, 16.4, 15.6 * (1 - d.lid * 0.8), q * 0.12, Math.PI * 1.04, Math.PI * 1.96); c.stroke()
    } else { c.fillStyle = O.base; c.beginPath(); c.ellipse(x, y, 19, 14, 0, 0, 7); c.fill(); c.strokeStyle = O.ink; c.lineWidth = 4.4; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 7, 15, 0.42, Math.PI - 0.42); c.stroke() }
  }

  // muzzle: the mouth first, then the lips over it, then the nose
  const mx = Yw, my = 40 + P
  if (d.mouth > 0.03) {
    const o = d.mouth * 34
    c.fillStyle = '#6d1f2c'; c.beginPath(); c.moveTo(mx - 38, my + 14); c.quadraticCurveTo(mx - 27, my + 22 + o * 1.25, mx, my + 26 + o * 1.3); c.quadraticCurveTo(mx + 27, my + 22 + o * 1.25, mx + 38, my + 14); c.closePath(); c.fill()
    const l = d.tongue * 24 + o * 0.95
    c.fillStyle = '#f4838c'; c.beginPath(); c.moveTo(mx - 19, my + 16); c.bezierCurveTo(mx - 23, my + 20 + l, mx - 15, my + 28 + l, mx + 1, my + 28 + l); c.bezierCurveTo(mx + 17, my + 28 + l, mx + 24, my + 20 + l, mx + 19, my + 16); c.fill()
    c.strokeStyle = '#d15f6e'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, my + 20); c.lineTo(mx + 1, my + 16 + l); c.stroke()
  }
  c.fillStyle = '#fffaf0'
  c.beginPath(); c.moveTo(mx, my - 40); c.bezierCurveTo(mx + 34, my - 40, mx + 56, my - 12, mx + 52, my + 6); c.bezierCurveTo(mx + 47, my + 25, mx + 15, my + 30, mx, my + 15); c.bezierCurveTo(mx - 15, my + 30, mx - 47, my + 25, mx - 52, my + 6); c.bezierCurveTo(mx - 56, my - 12, mx - 34, my - 40, mx, my - 40); c.fill()
  c.strokeStyle = 'rgb(150 98 74 / 0.75)'; c.lineWidth = 3; c.lineCap = 'round'
  // the corners of the mouth go where his eyebrows go
  const sad = clamp(-d.brow) * 15
  c.beginPath(); c.moveTo(mx - 43, my + 15 + sad); c.quadraticCurveTo(mx - 20, my + 28 - sad * 1.1, mx, my + 13); c.quadraticCurveTo(mx + 20, my + 28 - sad * 1.1, mx + 43, my + 15 + sad); c.moveTo(mx, my + 13); c.lineTo(mx, my - 4); c.stroke()
  c.fillStyle = 'rgb(160 110 86 / 0.5)'
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(mx + q * (20 + (i % 2) * 12), my + 1 + Math.floor(i / 2) * 9, 1.7, 0, 7); c.fill() }
  const nx = Yw * 1.35, ny = my - 18 + P * 0.3
  c.fillStyle = O.ink; c.beginPath(); c.moveTo(nx - 22, ny - 7); c.bezierCurveTo(nx - 19, ny - 17, nx + 19, ny - 17, nx + 22, ny - 7); c.bezierCurveTo(nx + 23, ny + 5, nx + 8, ny + 16, nx, ny + 16); c.bezierCurveTo(nx - 8, ny + 16, nx - 23, ny + 5, nx - 22, ny - 7); c.fill()
  c.fillStyle = 'rgb(255 255 255 / 0.62)'; c.beginPath(); c.ellipse(nx - 5, ny - 8, 8.5, 3.4, -0.1, 0, 7); c.fill()
  c.restore()
}
