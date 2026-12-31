// SCP-169, the ground: one place drawn from a hand's breadth to three thousand kilometres, all of it around the same stone.
// Every measure is in kilometres from that stone, y to the south. The crack is written in polar form, u = ln(metres), so the
// same line can be drawn at any distance, and nothing here ever needs a second picture to become a bigger one.
export const lim = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
const span = (k: number, a: number, b: number) => ease((k - a) / (b - a))
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }
/** Smooth noise, -1 to 1. */
const n1 = (x: number) => { const i = Math.floor(x); return mix(rnd(i), rnd(i + 1), ease(x - i)) * 2 - 1 }
type Pt = [number, number]

/** Where the chalk starts and where the picture was cut. */
export const U0 = Math.log(0.17)
export const U1 = Math.log(3.02e6)
/** The camera never goes further than this. */
export const Z1 = Math.log(3.45e6)

// ------------------------------------------------ the animal: a bent spine, and a joint every 210 km
const SPINE: Pt[] = [[2700, 1500], [2100, 1080], [1700, 760], [1300, 480], [950, 270], [600, 110], [250, 20], [0, 0], [-250, 0], [-520, 34], [-850, 150], [-1150, 278], [-1450, 308], [-1900, 205], [-2350, -25], [-2800, -390], [-3200, -840], [-3600, -1420], [-3900, -2000]]
const STEP = 10
const line: { x: number; y: number }[] = []
let zero = 0
{
  const fine: Pt[] = []
  for (let i = 0; i < SPINE.length - 1; i++) {
    const [a, b, c, d] = [SPINE[Math.max(0, i - 1)], SPINE[i], SPINE[i + 1], SPINE[Math.min(SPINE.length - 1, i + 2)]]
    if (b[0] === 0 && b[1] === 0) zero = fine.length
    for (let k = 0; k < 60; k++) {
      const t = k / 60
      const f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)
      fine.push([f(0), f(1)])
    }
  }
  // even steps, counted both ways from the stone
  const walk = (dir: 1 | -1) => {
    const out: { x: number; y: number }[] = []
    let [x, y] = fine[zero]
    let left = STEP
    for (let i = zero + dir; i >= 0 && i < fine.length;) {
      const d = Math.hypot(fine[i][0] - x, fine[i][1] - y)
      if (d < left) (left -= d), ([x, y] = fine[i]), (i += dir)
      else (x += ((fine[i][0] - x) * left) / d), (y += ((fine[i][1] - y) * left) / d), (left = STEP), out.push({ x, y })
    }
    return out
  }
  const [back, on] = [walk(-1).reverse(), walk(1)]
  zero = back.length
  line.push(...back, { x: 0, y: 0 }, ...on)
}
/** s: kilometres along the back, west is positive. v: across, 1 is the north side. */
const HALF = 245
const on = (s: number, off: number): Pt => {
  const f = lim(zero + s / STEP, 1, line.length - 3)
  const i = Math.floor(f)
  const [a, b, c] = [line[i], line[i + 1], line[i + 2]]
  const k = f - i
  const [tx, ty] = [mix(b.x - a.x, c.x - b.x, k), mix(b.y - a.y, c.y - b.y, k)]
  const l = Math.hypot(tx, ty)
  // the spine runs west, so north is to the right of it
  return [mix(a.x, b.x, k) - (ty / l) * off, mix(a.y, b.y, k) + (tx / l) * off]
}
const half = (s: number) => HALF * (1 + 0.05 * Math.sin(s / 700))
const joint = (k: number, v: number): Pt => { const s = k * 210 + 38 * v * v; return on(s, half(s) * v) }
const flank = (s: number, side: 1 | -1, out = 0): Pt => on(s, side * (half(s) * (1 + 0.045 * Math.abs(Math.sin((Math.PI * (s - 38)) / 210))) + out))

// ------------------------------------------------ the crack
/** Its bearing at each distance: across the back to the side of the plate, and then along that side, westwards. */
const table: { u: number; a: number }[] = []
{
  const put = ([x, y]: Pt) => {
    const u = Math.log(Math.hypot(x, y) * 1000)
    let a = Math.atan2(-y, x)
    if (a < 0) a += Math.PI * 2
    if (!table.length || u > table[table.length - 1].u) table.push({ u, a })
  }
  for (let v = 0.2; v <= 1; v += 0.05) put(joint(0, v))
  for (let s = 44; s < 3700; s += 12) put(flank(s, 1))
}
const byTable = (u: number) => {
  let [lo, hi] = [0, table.length - 1]
  if (u <= table[0].u) return table[0].a
  if (u >= table[hi].u) return table[hi].a
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (table[m].u < u) lo = m; else hi = m }
  return mix(table[lo].a, table[hi].a, (u - table[lo].u) / (table[hi].u - table[lo].u))
}
export const bearing = (u: number) => {
  const wild = 1 - span(u, 9.6, 12)
  return mix(1.72, byTable(u), span(u, 9.4, 10.8)) + wild * (0.17 * n1(u * 1.25 + 4) + 0.08 * n1(u * 3.6 + 9)) + 0.02 * n1(u * 15 + 3) * (0.25 + 0.75 * wild)
}

// ------------------------------------------------ shapes, made once
interface Set { r: number; c: [string, Path2D][]; cracks: Path2D }
const poly = (p: Path2D, q: Pt[]) => { q.forEach((a, i) => (i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1]))); p.closePath() }
const blob = (p: Path2D, x: number, y: number, r: number, i: number, k = 8, flat = 1, turn = 0) => {
  const q: Pt[] = []
  for (let j = 0; j < k; j++) { const a = (j / k) * Math.PI * 2, d = r * (0.62 + 0.5 * rnd(i * 13 + j)), [cx, cy] = [Math.cos(a) * d, Math.sin(a) * d * flat]; q.push([x + cx * Math.cos(turn) - cy * Math.sin(turn), y + cx * Math.sin(turn) + cy * Math.cos(turn)]) }
  p.moveTo((q[0][0] + q[k - 1][0]) / 2, (q[0][1] + q[k - 1][1]) / 2)
  for (let j = 0; j < k; j++) { const b = q[(j + 1) % k]; p.quadraticCurveTo(q[j][0], q[j][1], (q[j][0] + b[0]) / 2, (q[j][1] + b[1]) / 2) }
  p.closePath()
}
/** The stone, again and again: patches at every size, each size only drawn while it can be told apart. */
const STONE: Set[] = []
const SCALES = [0.00011, 0.00036, 0.0012, 0.004, 0.013, 0.043, 0.14]
/** light, dark, lichen, a second lichen, grain */
const INKS = [
  ['#6e786d', '#4b544c', '#d98a2b', '#c3c89e', '#323b34'], ['#717b70', '#495249', '#cf842b', '#b9bf95', '#343d35'], ['#6d776b', '#48524a', '#c9cda6', '#a97a34', '#39423a'],
  ['#6f7a5e', '#465043', '#8d9a56', '#c0b878', '#323c30'], ['#7b8553', '#4d5a40', '#97a25c', '#6d7f3f', '#3c4931'], ['#808957', '#505c42', '#9ba666', '#5f7040', '#47543a'], ['#858d60', '#55613f', '#a5ab72', '#606c44', '#4a563c'],
]
const stone = () => SCALES.forEach((r, s) => {
  const c = INKS[s].map((f) => [f, new Path2D()] as [string, Path2D])
  const cracks = new Path2D()
  const spot = (i: number): Pt => { const a = rnd(i + s * 700) * Math.PI * 2, d = Math.sqrt(rnd(i * 1.7 + 350 + s * 700)) * r * 9; return [Math.cos(a) * d, Math.sin(a) * d] }
  for (let i = 0; i < 190; i++) { const [px, py] = spot(i); blob(c[i % 2][1], px, py, r * 0.62 * (0.35 + rnd(i * 3 + s)), i + s * 40, 7, 0.6, 0.4 + rnd(i) * 0.6) }
  // lichen grows in company: a big one, and small ones round it
  for (let i = 0; i < 95; i++) {
    const [px, py] = spot(i + 200)
    const size = r * 0.12 * (0.5 + rnd(i + 5))
    for (let j = 0; j < 7; j++) { const a = rnd(i * 9 + j) * 7, d = j ? size * (1.1 + rnd(i + j * 3) * 2) : 0; blob(c[i % 5 ? 3 : 2][1], px + Math.cos(a) * d, py + Math.sin(a) * d * 0.8, size * (j ? 0.16 + rnd(i * 5 + j) * 0.4 : 0.9), i * 7 + j, j ? 6 : 11, 0.85) }
  }
  for (let i = 0; i < 420; i++) { const [px, py] = spot(i + 400); const q = r * (0.008 + 0.018 * rnd(i)); c[4][1].moveTo(px + q, py); c[4][1].ellipse(px, py, q, q * 0.7, 0, 0, 7) }
  for (let i = 0; i < 46; i++) {
    let [px, py] = spot(i + 900)
    let a = rnd(i + 40) * 7
    cracks.moveTo(px, py)
    for (let j = 0; j < 7; j++) (a += (rnd(i * 11 + j) - 0.5) * 1.5), (px += Math.cos(a) * r * 0.15), (py += Math.sin(a) * r * 0.15), cracks.lineTo(px, py)
  }
  STONE.push({ r, c, cracks })
})

interface Isle { x: number; y: number; r: number; p: Path2D; shelf: Path2D; snow: Path2D }
const ISLES: Isle[] = []
export const NEXT_U = Math.log(4300)
const isles = () => {
  const make = (x: number, y: number, r: number, i: number, flat: number, turn: number, k: number) => {
    const [p, shelf, snow] = [new Path2D(), new Path2D(), new Path2D()]
    const ring = (q: Path2D, m: number, n: number, rough: number) => {
      const out: Pt[] = []
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2
        const w = (f: number) => Math.sin(a * f + rnd(i * 31 + f) * 7)
        const d = r * m * (1 + 0.13 * w(2) + 0.1 * w(3) + rough * (0.07 * w(5) + 0.05 * w(8) + 0.035 * w(13) + 0.022 * w(21) + 0.014 * w(34)))
        const [cx, cy] = [Math.cos(a) * d, Math.sin(a) * d * flat]
        out.push([x + cx * Math.cos(turn) - cy * Math.sin(turn), y + cx * Math.sin(turn) + cy * Math.cos(turn)])
      }
      poly(q, out)
    }
    ring(p, 1, k, 1)
    ring(shelf, 1.24, 60, 0.5)
    ring(snow, 0.34, 40, 1.4)
    ISLES.push({ x, y, r, p, shelf, snow })
  }
  make(0.12, 0.05, 0.62, 1, 0.72, 0.15, 220)
  const a = bearing(NEXT_U)
  make(Math.cos(a) * 4.3 + 0.25, -Math.sin(a) * 4.3, 1.9, 2, 0.62, -0.1, 150)
  const more: [number, number, number][] = [[-9, 2.2, 2.6], [8.5, -1.4, 1.7], [15, 3.6, 3.1], [-17.5, -1.5, 1.8], [24, 1, 1.6], [-26, 3.4, 3.6], [33, 5, 2.4], [5.6, 6.6, 0.9], [-4.8, -9.6, 1.3], [-38, 5, 1.5], [44, 9, 2]]
  more.forEach(([x, y, r], i) => make(x, y, r, i + 3, 0.55, 0.12 * (i % 3) - 0.1, 90))
}

const COAST: Pt[] = [[-1350, -95], [-1250, -140], [-1185, -205], [-1290, -290], [-1345, -345], [-1392, -480], [-1330, -560], [-1255, -640], [-1310, -760], [-1330, -860], [-1240, -960], [-1090, -1060], [-1075, -1180], [-1130, -1290], [-1080, -1400], [-1000, -1500], [-1015, -1600], [-905, -1640], [-930, -1740], [-1010, -1840], [-960, -1960], [-800, -2050], [-640, -2130], [-430, -2240], [-300, -2420], [-200, -2700], [100, -3000], [400, -3400], [900, -3900], [1350, -4500], [1500, -5200], [1900, -5700], [1500, -6300], [700, -6700], [250, -7300], [-700, -7700], [-1500, -7600], [-2100, -6900], [-2650, -5900], [-2300, -5000], [-1750, -4300], [-1600, -3600], [-1600, -3000], [-1660, -2300], [-1640, -1800], [-1700, -1500], [-1660, -1250], [-1790, -1080], [-1720, -900], [-1800, -720], [-1740, -560], [-1770, -420], [-1690, -300], [-1600, -200], [-1480, -130]]
let land = new Path2D(), snow = new Path2D(), falk = new Path2D(), cloud = new Path2D(), cloudB = new Path2D()
const continent = () => {
  const q: Pt[] = []
  COAST.forEach((a, i) => {
    const b = COAST[(i + 1) % COAST.length]
    for (let k = 0; k < 7; k++) { const t = k / 7, o = k ? 17 : 0; q.push([mix(a[0], b[0], t) + n1(i * 7.3 + k * 1.9) * o, mix(a[1], b[1], t) + n1(i * 5.1 + k * 2.3 + 60) * o]) }
  })
  poly(land, q)
  for (let i = 0; i < 62; i++) { if (rnd(i + 70) > 0.3) blob(snow, -1590 + n1(i * 1.7) * 52 + (i < 5 ? 110 - i * 20 : 0), -230 - i * 62 + n1(i * 3.1) * 25, 26 + rnd(i) * 34, i + 900, 9, 1.5, 0.3) }
  blob(falk, -905, -545, 52, 77, 10, 0.7), blob(falk, -790, -560, 46, 79, 10, 0.8)
  // weather, always moving round the bottom of the world
  for (const [x, y, r, o, n] of [[-300, -950, 620, 3.4, 22], [1950, 900, 900, 3.1, 40], [2300, 1500, 760, 5.2, 40], [2950, 1750, 900, 3.0, 44], [1700, -900, 700, 2.2, 24], [-900, 1500, 800, 4.1, 26], [900, 2100, 700, 3.6, 24]]) {
    for (let k = 0; k < n; k++) {
      const a = o + k * 0.055
      const d = r * (1 - k * 0.016 + n1(k * 0.31 + r) * 0.1)
      const w = r * 0.13 * (0.45 + 0.75 * rnd(k * 1.3 + r)) * Math.sin((Math.PI * (k + 2)) / (n + 3)) ** 0.5
      if (k % 3 === 0) blob(cloudB, x + Math.cos(a) * d * (1.24 + rnd(k + r) * 0.3), y + Math.sin(a) * d * (1 + rnd(k + r) * 0.3), r * (0.018 + rnd(k * 5) * 0.04), k + 7, 9, 0.6, a + 1.5)
      blob(cloud, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, w * 1.75, k * 3 + 1, 10, 0.75, a + 1.5)
      for (let j = 0; j < 3; j++) blob(cloudB, x + Math.cos(a) * d + n1(k * 1.9 + j * 40) * w * 0.8, y + Math.sin(a) * d * 0.8 + n1(k * 2.3 + j * 70) * w * 0.8, w * (0.65 + rnd(k + j * 9) * 0.5), k * 3 + j, 10, 0.8, a + 1.5)
    }
  }
}

interface Plate { k: number; s: number; body: Path2D; rim: Path2D; lines: Path2D; legs: Path2D; rough: Path2D }
const PLATES: Plate[] = []
const south = new Path2D()
const plates = () => {
  for (let k = -11; k < 17; k++) {
    const [body, rim, lines, legs, rough] = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()]
    const q: Pt[] = []
    for (let v = -1; v <= 1.001; v += 0.1) q.push(joint(k, v))
    q.forEach((a, i) => (i ? rim.lineTo(a[0], a[1]) : rim.moveTo(a[0], a[1])))
    // the joint the visitor follows is the crack itself, on the north side
    if (!k) for (let v = -1; v <= 0.001; v += 0.1) { const a = joint(0, v); v < -0.99 ? south.moveTo(a[0], a[1]) : south.lineTo(a[0], a[1]) }
    for (let s = 0; s <= 210; s += 15) q.push(flank(k * 210 + 38 + s, 1))
    for (let v = 1; v >= -1.001; v -= 0.1) q.push(joint(k + 1, v))
    for (let s = 210; s >= 0; s -= 15) q.push(flank(k * 210 + 38 + s, -1))
    poly(body, q)
    for (const [f, w] of [[0.2, 0.94], [0.42, 0.9], [0.68, 0.93]]) for (let v = -w; v <= w + 0.001; v += 0.09) { const a = joint(k + f, v); v <= -w + 0.001 ? lines.moveTo(a[0], a[1]) : lines.lineTo(a[0], a[1]) }
    for (const side of [1, -1] as const) for (const f of [0.3, 0.72]) {
      const s = k * 210 + 38 + f * 210
      const [a, b, c] = [flank(s, side, -6), flank(s - 46, side, 120), flank(s - 150, side, 215)]
      legs.moveTo(a[0], a[1]), legs.quadraticCurveTo(b[0], b[1], c[0], c[1])
    }
    for (let i = 0; i < 26; i++) { const s = (k + 0.1 + rnd(i + k * 50) * 0.8) * 210 + 10, a = on(s, (rnd(i + k * 50 + 25) * 2 - 1) * half(s) * 0.86); blob(rough, a[0], a[1], 7 + rnd(i * 7 + k) * 15, i + k * 31, 7, 0.5, 0.2) }
    PLATES.push({ k, s: (k + 0.5) * 210, body, rim, lines, legs, rough })
  }
}
/** What was cut out of the picture: a clean corner of scissors, and the table under it. */
const CUT: Pt[] = [[-2705, 900], [-2752, -10], [-2905, -1050], [-2600, -5200], [-2780, -13000], [-19000, -13000], [-19000, 9000], [-2640, 9000]]

let made = false
const build = () => {
  if (made) return
  made = true
  stone(), isles(), continent(), plates()
}

// ------------------------------------------------ the drawing
export interface Look { W: number; H: number; ratio: number; ox: number; oy: number; Rm: number; rot: number; z: number; from: number; to: number; gap: number }
/** A point of the crack on the stage. */
export const place = (l: Look, u: number): Pt => { const r = l.Rm * Math.exp(u - l.z), a = bearing(u) - l.rot; return [l.ox + Math.cos(a) * r, l.oy - Math.sin(a) * r] }
const rgbm = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join(' ')})`

export function paint(g: CanvasRenderingContext2D, l: Look) {
  build()
  const { W, H, ratio, z } = l
  const m = Math.exp(z) // metres that fit between the stone and the reach of the hand
  const k = (l.Rm / m) * 1000 // pixels in a kilometre
  const flat = () => g.setTransform(ratio, 0, 0, ratio, 0, 0)
  const world = () => { flat(); g.translate(l.ox, l.oy); g.rotate(l.rot); g.scale(k, k) }
  const px = 1 / k
  flat()
  g.globalAlpha = 1
  const isSea = span(z, 3.7, 4.6)
  const high = span(z, 8.6, 12)
  g.fillStyle = isSea < 1 ? '#5c665d' : rgbm([22, 92, 88], [15, 66, 72], high)
  g.fillRect(0, 0, W, H)
  world()

  if (isSea > 0) {
    if (isSea < 1) (g.globalAlpha = isSea), (g.fillStyle = 'rgb(22 92 88)'), g.fillRect(-9 * px * W, -9 * px * W, 18 * px * W, 18 * px * W), (g.globalAlpha = 1)
    // the plates, under the water, only once there is enough of them on the picture
    const deep = span(z, 8, 10.6)
    if (deep > 0) for (const p of PLATES) {
      const a = deep * (p.s < -1200 ? 1 - ease((-p.s - 1200) / 1500) : 1)
      if (a <= 0.01) continue
      const far = span(z, 12, 13.6)
      if (far > 0) (g.globalAlpha = a * far * 0.5), (g.strokeStyle = '#0b3438'), (g.lineWidth = 27), (g.lineCap = 'round'), g.stroke(p.legs)
      g.globalAlpha = a * 0.92
      g.fillStyle = rgbm([44, 104, 88], [66, 104, 78], high)
      g.fill(p.body)
      g.globalAlpha = a * 0.5
      g.fillStyle = '#7f8a58'
      g.fill(p.rough)
      g.globalAlpha = a * 0.4
      g.strokeStyle = '#8a9560'
      g.lineWidth = Math.min(5, 9 * px)
      g.stroke(p.lines)
      g.globalAlpha = a * 0.95
      g.strokeStyle = '#0a2f34'
      g.lineWidth = lim(7, 2.5 * px, 4.5 * px)
      const mine = z < 12.9
      g.stroke(mine && !p.k ? south : p.rim)
      g.lineWidth = 2.4 * px
      g.globalAlpha = a * 0.5
      if (!mine || (p.k && p.k !== -1)) g.stroke(p.body)
    }
    g.globalAlpha = 1
    // the islands, and the shallow water round them
    g.lineJoin = 'round'
    if (z < 13.4) for (const [i, s] of ISLES.entries()) {
      if (i && z < 6.2) break
      const dot = s.r * k < 2.6 ? 2.6 / (s.r * k) : 1
      g.save()
      if (dot > 1) g.translate(s.x, s.y), g.scale(dot, dot), g.translate(-s.x, -s.y)
      g.globalAlpha = 1 - span(z, 12.6, 13.4)
      g.fillStyle = 'rgb(92 160 134 / 0.55)'
      g.fill(s.shelf)
      g.strokeStyle = 'rgb(238 244 228 / 0.85)'
      g.lineWidth = lim(s.r * k * 0.02, 1, 7) * px
      g.stroke(s.p)
      g.fillStyle = '#717b50'
      g.fill(s.p)
      if (i && s.r * k > 26) (g.fillStyle = '#5a6446'), g.save(), g.clip(s.p), g.translate(s.r * 0.12, s.r * 0.13), (g.globalAlpha *= 0.5), g.fill(s.snow), g.translate(-s.r * 0.12, -s.r * 0.13), (g.globalAlpha *= 2), (g.fillStyle = '#e9ecdf'), g.fill(s.snow), g.restore()
      g.restore()
    }
    g.globalAlpha = 1
  }
  // the stone
  if (z < 7.4) {
    g.save()
    if (z > 3) g.clip(ISLES[0].p)
    if (isSea < 1) (g.fillStyle = '#5c665d'), (g.globalAlpha = 1 - span(z, 4.6, 6)), g.fillRect(-9 * px * W, -9 * px * W, 18 * px * W, 18 * px * W)
    for (const s of STONE) {
      const q = m / 1000 / s.r
      const a = span(Math.log(q), -1.6, -0.6) * (1 - span(Math.log(q), 0.75, 1.5))
      if (a <= 0.01) continue
      s.c.forEach(([f, p], i) => { g.globalAlpha = a * (i > 1 ? 0.92 : 0.5); g.fillStyle = f; g.fill(p) })
      g.globalAlpha = a * 0.55
      g.strokeStyle = '#2f3831'
      g.lineJoin = 'round'
      g.lineWidth = Math.min(s.r * 0.012, 1.7 * px)
      g.stroke(s.cracks)
    }
    g.restore()
    g.globalAlpha = 1
    if (z < 5.4) things(g, z, l.rot)
    if (z > 2.6 && z < 7.4) camp(g, z, px)
  }
  if (z > 12.2) {
    const a = span(z, 12.2, 13.2)
    g.globalAlpha = a
    g.lineJoin = 'round'
    g.strokeStyle = 'rgb(120 176 150 / 0.4)'
    g.lineWidth = 60
    g.stroke(land), g.stroke(falk)
    g.fillStyle = '#93905f'
    g.fill(land), g.fill(falk)
    g.strokeStyle = 'rgb(238 244 228 / 0.7)'
    g.lineWidth = 1.2 * px
    g.stroke(land)
    g.fillStyle = '#c4c29a'
    g.fill(snow)
    g.globalAlpha = a * 0.3
    g.fillStyle = '#e6eee6'
    g.fill(cloud)
    g.globalAlpha = a * 0.72
    g.fill(cloudB)
  }
  g.globalAlpha = 1
  crack(g, l, flat)
  if (z > 13) {
    world()
    g.globalAlpha = 1
    g.fillStyle = '#e9e4cf'
    g.beginPath()
    CUT.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    g.strokeStyle = '#efead6'
    g.lineWidth = 9 * px
    g.stroke()
    g.fillStyle = '#1b1712'
    g.fill()
    flat()
  }
}

function crack(g: CanvasRenderingContext2D, l: Look, flat: () => void) {
  flat()
  const trace = (a: number, b: number, off = 0) => {
    g.beginPath()
    const n = Math.max(2, Math.ceil((b - a) / 0.018))
    for (let i = 0; i <= n; i++) { const p = place(l, mix(a, b, i / n)); g.lineTo(p[0] + off, p[1] + off * 0.6) }
  }
  const lo = l.z - 5.2
  const hi = Math.min(l.z + 1.7, U1 + 0.12)
  const wet = span(l.z, 5, 7)
  g.lineCap = g.lineJoin = 'round'
  const w = mix(7.5, 4.5, span(l.z, 6, 13)) + l.gap * (l.W < 600 ? 6 : 9)
  trace(lo, hi, 1.8)
  g.strokeStyle = `rgb(190 204 170 / ${mix(0.5, 0.3, wet)})`
  g.lineWidth = w + 1
  g.stroke()
  const a = Math.max(l.from, lo)
  const split = l.gap > 0.02 && l.to > a
  // the stone has moved: what was one chalk line is two now, one on each edge
  if (split) trace(a, Math.min(l.to, hi)), (g.strokeStyle = '#fbf7e8'), (g.lineWidth = w + 7), g.stroke()
  trace(lo, hi)
  g.strokeStyle = wet < 0.5 ? '#141c18' : '#072a2f'
  g.lineWidth = w
  g.stroke()
  if (split || l.to <= a) return
  // the chalk: it goes over a rough edge, so it is never quite whole
  const b = Math.min(l.to, hi)
  trace(a, b)
  g.strokeStyle = 'rgb(251 247 232 / 0.93)'
  g.lineWidth = 6.4
  g.stroke()
  g.setLineDash([1.5, 5, 0.5, 9, 2, 4])
  g.strokeStyle = 'rgb(60 74 66 / 0.55)'
  g.lineWidth = 2
  g.stroke()
  trace(a, b, -2.6)
  g.strokeStyle = 'rgb(60 74 66 / 0.42)'
  g.lineWidth = 1.4
  g.stroke()
  g.setLineDash([])
}

// ------------------------------------------------ what was left around: it tells how big everything is
const M = 0.001 // a metre
const put = (g: CanvasRenderingContext2D, x: number, y: number, turn: number, f: () => void) => { g.save(); g.translate(x * M, y * M); g.rotate(turn); g.scale(M, M); f(); g.restore() }
const box = (g: CanvasRenderingContext2D, c: string, x: number, y: number, w: number, h: number, r: number | number[] = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }
function things(g: CanvasRenderingContext2D, z: number, rot: number) {
  g.globalAlpha = 1 - span(z, 4, 5.4)
  const dim = 'rgb(16 22 18 / 0.4)'
  // the visitor's own boots, seen from above: always at the near edge, whichever way the map is turned
  g.save()
  g.rotate(-rot)
  for (const s of [-1, 1]) put(g, 0.06 + s * 0.085, 0.36 + (s > 0 ? 0.03 : 0), s * 0.13, () => {
    box(g, dim, -0.045, -0.15, 0.12, 0.33, 0.055)
    box(g, '#3b2c1e', -0.056, -0.165, 0.112, 0.33, [0.056, 0.056, 0.04, 0.04])
    box(g, '#a8642c', -0.047, -0.155, 0.094, 0.31, [0.047, 0.047, 0.03, 0.03])
    box(g, '#c27d3d', -0.036, -0.14, 0.05, 0.075, 0.025)
    box(g, '#7b4620', -0.026, -0.05, 0.052, 0.125, 0.01)
    g.strokeStyle = '#efe6cb'; g.lineWidth = 0.007; g.lineCap = 'round'
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-0.025, -0.036 + i * 0.03); g.lineTo(0.025, -0.044 + i * 0.03); g.stroke() }
    box(g, '#22303a', -0.05, 0.08, 0.1, 0.16, 0.045)
  })
  g.restore()
  // hammer
  put(g, 0.66, -0.74, 0.7, () => { box(g, dim, -0.012, 0.02, 0.03, 0.32, 0.01); box(g, '#c4552a', -0.018, 0, 0.032, 0.33, 0.012); box(g, '#8d3a1c', -0.018, 0.17, 0.032, 0.16, 0.012); box(g, '#ccd2c8', -0.1, -0.035, 0.17, 0.04, 0.006); g.fillStyle = '#98a197'; g.beginPath(); g.moveTo(-0.1, -0.035); g.lineTo(-0.19, 0.012); g.lineTo(-0.1, 0.005); g.fill() })
  // rucksack, with a rolled mat
  put(g, -1.3, 0.35, -0.5, () => {
    box(g, dim, -0.2, -0.2, 0.56, 0.62, 0.14); box(g, '#c24a24', -0.25, -0.26, 0.5, 0.6, 0.12); box(g, '#e0672f', -0.2, -0.22, 0.4, 0.28, 0.1); box(g, '#8f3116', -0.17, 0.08, 0.34, 0.2, 0.05)
    box(g, '#2c3b33', -0.34, -0.36, 0.68, 0.13, 0.06); box(g, '#40544a', -0.34, -0.36, 0.68, 0.05, 0.03); box(g, '#efe6cb', -0.15, -0.37, 0.03, 0.17), box(g, '#efe6cb', 0.12, -0.37, 0.03, 0.17), box(g, '#efe6cb', -0.02, 0.04, 0.04, 0.1, 0.01)
  })
  // a box of samples and a rope
  put(g, 2.1, 1.5, 0.2, () => { box(g, dim, -0.25, -0.12, 0.66, 0.44, 0.03); box(g, '#d8cfae', -0.3, -0.2, 0.62, 0.42, 0.03); box(g, '#a79d7a', -0.3, 0, 0.62, 0.02); box(g, '#3a4a40', -0.05, -0.05, 0.12, 0.1, 0.02) })
  put(g, -2.6, -1.7, 0, () => { g.strokeStyle = '#e3b04a'; g.lineWidth = 0.05; for (const r of [0.34, 0.27, 0.2]) { g.beginPath(); g.ellipse(0, 0, r, r * 0.86, 0, 0, 7); g.stroke() } g.beginPath(); g.moveTo(0.3, 0.1); g.quadraticCurveTo(0.7, 0.5, 1.2, 0.2); g.stroke() })
  g.globalAlpha = 1
}
function camp(g: CanvasRenderingContext2D, z: number, px: number) {
  g.globalAlpha = span(z, 2.6, 3.2) * (1 - span(z, 6.8, 7.4))
  const roof = (x: number, y: number, t: number, w: number, h: number, a: string, b: string) => put(g, x, y, t, () => { box(g, 'rgb(16 22 18 / 0.42)', -w / 2 + 1, -h / 2 + 1.2, w, h); box(g, a, -w / 2, -h / 2, w, h / 2); box(g, b, -w / 2, 0, w, h / 2); for (let i = 1; i < 6; i++) box(g, 'rgb(20 26 22 / 0.18)', -w / 2 + (w * i) / 6, -h / 2, 0.12, h) })
  roof(24, 9, 0.25, 11, 7, '#d4602f', '#a8421d')
  roof(38, 17, 0.25, 6, 4.4, '#e2dcc2', '#b9b293')
  // a path trodden from the hut to the stone
  g.strokeStyle = 'rgb(214 204 164 / 0.55)'; g.lineWidth = Math.max(0.9 * M, 1.4 * px); g.lineCap = 'round'; g.setLineDash([2.4 * M, 1.8 * M])
  g.beginPath(); g.moveTo(1 * M, 1.4 * M); g.bezierCurveTo(8 * M, 8 * M, 12 * M, 4 * M, 18.5 * M, 7.6 * M); g.stroke(); g.setLineDash([])
  // the mast and its shadow
  g.strokeStyle = 'rgb(16 22 18 / 0.45)'; g.lineWidth = 0.4 * M; g.beginPath(); g.moveTo(14 * M, 22 * M); g.lineTo(24 * M, 31 * M); g.stroke()
  put(g, 14, 22, 0.3, () => { box(g, '#efe9d4', -1.1, -1.1, 2.2, 2.2); box(g, '#d4602f', -0.5, -0.5, 1, 1) })
  // birds sitting on the nests: this is why nobody else may land here
  g.fillStyle = '#f7f5e8'
  const r = Math.max(0.42 * M, 1.05 * px)
  g.beginPath()
  for (let i = 0; i < 190; i++) { const [x, y] = [(-46 + n1(i * 1.31) * 30 + n1(i * 7.7) * 12) * M, (34 + n1(i * 2.17 + 40) * 24) * M]; g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 7) }
  for (let i = 0; i < 90; i++) { const [x, y] = [(150 + n1(i * 1.7) * 60) * M, (-60 + n1(i * 2.9 + 40) * 50) * M]; g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.7, 0.4, 0, 7) }
  g.fill()
  g.globalAlpha = 1
}
