// "Bees": the bee that is an opening, the bee that is a bee, the marker, and his pencil drawings. Every drawing is a list
// of lines, so the same telephone can be drawn in pencil and, at the second look, in bees.
import { LEAD, line, seeded, type Pt } from './pvbees-hand'

type C = CanvasRenderingContext2D
export const YELLOW = '#f7dc5c', DESK = '#a9cfe0', BLACK = '#17141d'

// ---------------------------------------------------------------- the opening. Head to the right, about 150 by 118.
const oval = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 26, rough = 0, seed = 5): Pt[] => {
  const r = seeded(seed), out: Pt[] = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, k = 1 + (i % n ? (r() - 0.5) * rough : 0), x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k
    out.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)])
  }
  return out
}
const WINGS = [[-2, -40, 40, 19, -1.05], [-30, -36, 27, 13, -0.62], [-2, 40, 40, 19, 1.05], [-30, 36, 27, 13, 0.62]] as const
const BODY: Pt[] = [[-78, 0], [-66, -13], [-44, -25], [-14, -29], [16, -28], [36, -22], [44, -10], [45, 0], [44, 10], [36, 22], [16, 28], [-14, 29], [-44, 25], [-66, 13], [-78, 0]]
const path = (...l: Pt[][]) => {
  const p = new Path2D()
  for (const k of l) line(p as unknown as C, k)
  return p
}
const shapes = { body: path(BODY), head: path(oval(60, 0, 15.500, 17.500, 0, 20, 0.05)), wings: path(...WINGS.map(([a, b, c, d, e], i) => oval(a, b, c, d, e, 22, 0.05, 11 + i))) }
export const HOLE = new Path2D()
for (const p of Object.values(shapes)) HOLE.addPath(p)
const FEELERS: Pt[][] = [[[70, -11], [80, -22], [92, -26]], [[70, 11], [80, 22], [92, 26]]]
const LEGS: Pt[][] = [[[26, -24], [34, -38], [46, -44]], [[6, -27], [6, -44], [14, -56]], [[-20, -27], [-34, -42], [-46, -46]], [[26, 24], [34, 38], [46, 44]], [[6, 27], [6, 44], [14, 56]], [[-20, 27], [-34, 42], [-46, 46]]]
const BANDS: Pt[][] = [[[20, -29], [15, 0], [20, 29]], [[-10, -30], [-15, 0], [-10, 30]], [[-40, -28], [-45, 0], [-40, 28]]]

export interface Hole { x: number; y: number; rot: number; k: number }
export const inside = (h: Hole, x: number, y: number): boolean => {
  const dx = (x - h.x) / h.k, dy = (y - h.y) / h.k, a = dx * Math.cos(h.rot) + dy * Math.sin(h.rot), b = -dx * Math.sin(h.rot) + dy * Math.cos(h.rot)
  if (((a + 14) / 62) ** 2 + (b / 28) ** 2 < 1 || (a - 60) ** 2 + b * b < 260) return true
  return WINGS.some(([cx, cy, rx, ry, e]) => {
    const u = a - cx, v = b - cy, p = u * Math.cos(e) + v * Math.sin(e), q = -u * Math.sin(e) + v * Math.cos(e)
    return (p / rx) ** 2 + (q / ry) ** 2 < 1
  })
}
const put = (c: C, h: Hole) => { c.translate(h.x, h.y); c.rotate(h.rot); c.scale(h.k, h.k) }
/** Cuts one opening in the black and shows what is under it. */
export function cut(c: C, h: Hole, under: () => void, still = false): void {
  c.save()
  put(c, h)
  // where the pen went round it. Before the opening itself, so that no line crosses the words
  c.lineCap = 'round'
  c.strokeStyle = '#3a2b57'
  c.lineWidth = 6
  c.stroke(HOLE)
  c.strokeStyle = YELLOW
  c.lineWidth = 3
  c.beginPath()
  FEELERS.forEach((f) => line(c, f))
  c.stroke()
  c.restore()
  c.save()
  put(c, h)
  c.clip(HOLE)
  c.scale(1 / h.k, 1 / h.k); c.rotate(-h.rot); c.translate(-h.x, -h.y)
  under()
  put(c, h)
  // the bands of the body: only a tint, because words pass under them
  c.save()
  c.clip(shapes.body)
  c.strokeStyle = still ? BLACK : 'rgb(214 142 20 / 0.34)'
  c.lineWidth = still ? 9 : 13
  c.beginPath()
  BANDS.forEach((b) => line(c, b))
  c.stroke()
  c.restore()
  c.restore()
}
/** The place it leaves clean on the cover, once and for all. */
export function mark(c: C, h: Hole): void {
  c.save()
  put(c, h)
  c.globalCompositeOperation = 'destination-out'
  c.lineCap = 'round'
  c.fill(HOLE)
  c.lineWidth = 3
  c.beginPath(); FEELERS.forEach((f) => line(c, f)); c.stroke()
  c.globalCompositeOperation = 'source-over'
  c.clip(shapes.body)
  c.strokeStyle = BLACK
  c.lineWidth = 9
  c.beginPath(); BANDS.forEach((b) => line(c, b)); c.stroke()
  c.restore()
}
/** The same bee, there. `flap` 0..1, `step` moves the legs. */
export function bee(c: C, h: Hole, flap = 0, step = 0, dark = false): void {
  c.save()
  put(c, h)
  c.lineCap = 'round'
  if (dark) {
    // on the marker its head and legs need an edge
    c.strokeStyle = '#8f83b8'
    c.lineWidth = 7
    c.stroke(shapes.head)
    c.beginPath(); LEGS.forEach((l, i) => line(c, l.map(([x, y], j) => [x + Math.sin(step + i * 2.1) * 3 * j, y] as Pt))); FEELERS.forEach((f) => line(c, f)); c.stroke()
  }
  c.strokeStyle = BLACK
  c.lineWidth = 3.4
  LEGS.forEach((l, i) => {
    const d = Math.sin(step + i * 2.1) * 5
    c.beginPath()
    line(c, l.map(([x, y], j) => [x + d * j * 0.6, y] as Pt))
    c.stroke()
  })
  c.beginPath()
  FEELERS.forEach((f) => line(c, f))
  c.stroke()
  c.fillStyle = '#f0a81e'
  c.fill(shapes.body)
  c.save()
  c.clip(shapes.body)
  c.lineWidth = 15
  c.beginPath()
  BANDS.forEach((b) => line(c, b))
  c.moveTo(-90, 0); c.lineTo(-68, 0)
  c.stroke()
  c.restore()
  c.lineWidth = 3
  c.stroke(shapes.body)
  c.fillStyle = BLACK
  c.fill(shapes.head)
  c.fillStyle = '#f7dc5c'
  c.beginPath(); c.arc(65, -8, 2.6, 0, 7); c.arc(65, 8, 2.6, 0, 7); c.fill()
  c.save()
  c.scale(1 - flap * 0.12, 1 - flap * 0.3)
  c.fillStyle = 'rgb(236 246 250 / 0.72)'
  c.strokeStyle = 'rgb(23 20 29 / 0.75)'
  c.lineWidth = 2
  c.fill(shapes.wings); c.stroke(shapes.wings)
  c.restore()
  c.restore()
}
/** One bee of many: a speck with wings. */
export function speck(c: C, x: number, y: number, a: number, k = 1, flap = 0): void {
  c.save()
  c.translate(x, y); c.rotate(a); c.scale(k, k)
  c.fillStyle = 'rgb(250 252 255 / 0.8)'
  c.beginPath(); c.ellipse(-0.6, -2.5 + flap, 2.7, 1.5, -0.9, 0, 7); c.ellipse(-0.6, 2.5 - flap, 2.7, 1.5, 0.9, 0, 7); c.fill()
  c.fillStyle = '#211d29'
  c.beginPath(); c.ellipse(0, 0, 3.7, 2.1, 0, 0, 7); c.fill()
  c.fillStyle = '#e69a12'
  c.fillRect(-1.700, -1.8, 1.1, 3.6); c.fillRect(0.700, -1.7, 1, 3.4)
  c.restore()
}

// ---------------------------------------------------------------- paper and ink
export function paper(c: C, w: number, h: number, edge = 0): void {
  const r = seeded(31)
  c.fillStyle = YELLOW
  c.fillRect(0, 0, w, h)
  c.strokeStyle = 'rgb(66 124 170 / 0.32)'
  c.lineWidth = 1
  c.beginPath()
  for (let y = 62; y < h - 8; y += 27) { c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5) }
  c.stroke()
  c.strokeStyle = 'rgb(206 70 60 / 0.42)'
  c.beginPath(); c.moveTo(16.5, 0); c.lineTo(16.5, h); c.stroke()
  for (let i = 0; i < 190; i++) {
    c.fillStyle = `rgb(120 84 10 / ${0.03 + r() * 0.06})`
    c.beginPath(); c.arc(r() * w, r() * h, r() * 1.6, 0, 7); c.fill()
  }
  // the edge that was torn or cut, on the left
  if (edge) {
    c.fillStyle = DESK
    for (let i = 0; i < 9; i++) c.fillRect(0, (h / 9) * i + 3, 7 + ((i * 5) % 4), h / 9 - 5)
  }
}
export function board(c: C, w: number, h: number): void {
  c.fillStyle = '#f2b632'
  c.fillRect(0, 0, w, h)
  const r = seeded(77)
  // a fancy notebook: pressed leaves all over it
  c.strokeStyle = 'rgb(255 236 170 / 0.75)'
  c.lineWidth = 1.6
  for (let y = 30; y < h; y += 74) for (let x = 24 + ((y / 74) % 2) * 34; x < w; x += 76) {
    const a = r() * 6.3
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath()
    line(c, [[-20, 0], [20, 0]])
    for (const d of [-10, 0, 10]) { line(c, [[d - 5, 0], [d + 1, -9], [d + 9, -10], [d + 6, -3], [d - 5, 0]]); line(c, [[d - 5, 0], [d + 1, 9], [d + 9, 10], [d + 6, 3], [d - 5, 0]]) }
    c.stroke(); c.restore()
  }
  c.fillStyle = 'rgb(160 96 8 / 0.35)'
  c.fillRect(0, 0, 15, h)
}
/** One pull of the marker, from a to b. Ink over ink gets a little purple. */
export function pull(c: C, a: Pt, b: Pt, w: number, r: () => number): void {
  c.save()
  c.lineCap = 'butt'
  c.strokeStyle = BLACK
  c.globalAlpha = 0.97
  c.lineWidth = w
  const m: Pt = [(a[0] + b[0]) / 2 + (r() - 0.5) * 6, (a[1] + b[1]) / 2 + (r() - 0.5) * 6]
  c.beginPath(); line(c, [a, m, b]); c.stroke()
  c.globalAlpha = 0.5
  c.strokeStyle = r() > 0.5 ? '#2c2342' : '#0d0b11'
  c.lineWidth = w * (0.12 + r() * 0.16)
  const o = (r() - 0.5) * w * 0.7
  c.beginPath(); line(c, [a, m, b], 0, o); c.stroke()
  c.restore()
}
/** The order of the pulls that cover a whole leaf, with a little of it showing at the rim. */
export function pulls(w: number, h: number, seed = 913, step = 15): [Pt, Pt][] {
  const r = seeded(seed), out: [Pt, Pt][] = []
  let i = 0
  for (let y = 6; y < h + 4; y += step) {
    const a: Pt = [3 + r() * 6, Math.min(h - 8, y + r() * 5)], b: Pt = [w - 3 - r() * 7, Math.min(h - 7, y + (r() - 0.5) * 9)]
    out.push(i++ % 2 ? [b, a] : [a, b])
  }
  return out
}

// ---------------------------------------------------------------- his drawings, each in its own box of about 100
export interface Art { l: Pt[][]; w: number; h: number }
const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x, y], [x + w, y + 1], [x + w, y + 1], [x + w - 1, y + h], [x + w - 1, y + h], [x, y + h - 1], [x, y + h - 1], [x, y]]
const crate = (x: number, y: number, w: number, h: number): Pt[][] => [box(x, y, w, h), [[x + w / 2, y], [x + w / 2 + 1, y + h * 0.36]], [[x + 6, y + h * 0.7], [x + w * 0.4, y + h * 0.72]]]
export const ART: Record<string, Art> = {
  boxes: { w: 170, h: 158, l: [
    ...crate(20, 112, 66, 44), ...crate(90, 108, 58, 48), ...crate(30, 70, 54, 40), ...crate(88, 66, 48, 40), ...crate(44, 32, 60, 36), ...crate(58, 2, 38, 28),
    oval(8, 122, 6, 7), [[8, 129], [8, 146], [2, 157]], [[8, 146], [13, 157]], [[8, 133], [0, 128], [-3, 119]], [[8, 133], [15, 130], [18, 122]],
  ] },
  arm: { w: 290, h: 88, l: [
    [[0, 22], [50, 14], [110, 18], [170, 26], [206, 28], [226, 20], [246, 10], [254, 12], [246, 22], [236, 30]],
    [[236, 30], [262, 24], [284, 24], [287, 30], [262, 36]], [[262, 37], [284, 38], [287, 44], [262, 46]], [[262, 47], [280, 50], [281, 56], [256, 56]], [[256, 57], [268, 62], [266, 67], [236, 66], [210, 60]],
    [[210, 60], [160, 66], [100, 76], [40, 82], [0, 80]], [[60, 32], [74, 35]], [[122, 58], [134, 56]],
  ] },
  sup: { w: 150, h: 160, l: [
    oval(78, 92, 50, 48, 0, 26, 0.03), oval(78, 30, 19, 18, 0, 20, 0.03), [[66, 15], [58, 2], [50, 0]], [[90, 15], [98, 2], [106, 0]], oval(49, -1, 3, 3, 0, 8), oval(107, -1, 3, 3, 0, 8),
    [[30, 80], [78, 88], [126, 79]], [[29, 100], [78, 109], [127, 99]], [[36, 118], [78, 128], [120, 117]], [[62, 138], [60, 158], [46, 159]], [[94, 138], [96, 158], [110, 159]],
    [[122, 70], [142, 60], [154, 74], [134, 84], [122, 78]],
    [[36, 74], [16, 66], [12, 50]], [[-8, 34], [-9, 25], [12, 20], [33, 26], [33, 34], [33, 34], [-8, 34]], [[-11, 38], [-3, 42], [5, 37], [13, 42], [21, 37], [29, 42], [36, 37]], [[-8, 45], [33, 45], [33, 45], [31, 52], [-6, 52], [-6, 52], [-8, 45]], [[71, 27], [72, 28]], [[85, 27], [86, 28]], [[72, 39], [80, 42], [86, 38]],
  ] },
  window: { w: 200, h: 180, l: [box(0, 0, 200, 166), box(8, 8, 184, 150), [[100, 8], [100, 158]], [[8, 82], [192, 82]], [[-8, 168], [208, 168], [208, 168], [206, 177], [206, 177], [-6, 177], [-6, 177], [-8, 168]]] },
  phone: { w: 128, h: 104, l: [
    [[6, 28], [2, 14], [14, 5], [62, 0], [112, 5], [126, 14], [122, 28], [98, 27], [94, 17], [62, 13], [34, 17], [30, 27], [6, 28]],
    [[38, 26], [30, 54], [12, 80], [10, 98], [10, 98], [118, 98], [118, 98], [116, 80], [98, 54], [90, 26]], oval(64, 62, 24, 23, 0, 24), oval(64, 62, 8, 8, 0, 12),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => oval(64 + Math.cos(i * 0.78 - 2.3) * 16, 62 + Math.sin(i * 0.78 - 2.3) * 16, 2.6, 2.6, 0, 8)),
  ] },
  tv: { w: 150, h: 124, l: [box(0, 26, 150, 88), box(10, 35, 98, 70), oval(129, 52, 8, 8, 0, 14), oval(129, 76, 8, 8, 0, 14), [[118, 96], [140, 96]], [[118, 102], [140, 102]], [[74, 26], [50, 0]], [[78, 26], [108, 2]], [[22, 114], [16, 124]], [[128, 114], [134, 124]],
    oval(44, 70, 10, 12, 0, 16), [[32, 96], [36, 84], [52, 84], [58, 96]], [[66, 58], [96, 60]], [[70, 66], [92, 67]]] },
  her: { w: 90, h: 190, l: [
    oval(45, 26, 17, 19, 0, 22), [[28, 24], [24, 46], [20, 60]], [[62, 24], [66, 46], [71, 58]], [[30, 14], [45, 4], [60, 14]], [[45, 46], [44, 58]],
    [[44, 58], [28, 66], [24, 96], [12, 140], [12, 140], [78, 140], [78, 140], [66, 96], [62, 66], [44, 58]], [[28, 68], [10, 60], [4, 36]], [[62, 68], [80, 60], [87, 36]], [[34, 140], [33, 182], [24, 186]], [[56, 140], [57, 182], [66, 186]],
    [[39, 24], [40, 25]], [[51, 24], [52, 25]], oval(45, 35, 4, 5, 0, 10),
  ] },
  mirror: { w: 150, h: 210, l: [oval(75, 100, 72, 98, 0, 34), oval(75, 100, 64, 90, 0, 34), [[34, 60], [52, 34]], [[40, 72], [64, 38]], [[52, 196], [44, 209], [44, 209], [108, 209], [108, 209], [98, 196]]] },
  bed: { w: 300, h: 130, l: [
    [[0, 82], [300, 82]], [[0, 90], [300, 90]], [[40, 90], [40, 118]], [[258, 90], [258, 118]], oval(40, 124, 6, 6, 0, 12), oval(258, 124, 6, 6, 0, 12), [[8, 78], [6, 64], [56, 62], [58, 80]],
    oval(38, 48, 17, 17, 0, 20), [[31, 44], [32, 45]], [[42, 42], [43, 43]], [[34, 55], [44, 55]], [[56, 56], [92, 42], [140, 40], [186, 48], [250, 58], [276, 54], [280, 40], [288, 42], [288, 80]], [[74, 80], [96, 68], [140, 70], [150, 76], [140, 80]], [[176, 80], [180, 62]],
  ] },
}
/** Where the small openings stand to make a man inside the mirror, from the middle of it. */
export const MAN: [number, number, number][] = [[0, -56, 0], [0, -22, 1.57], [0, 14, 1.57], [-28, -14, 2.5], [28, -14, 0.64], [-15, 50, 1.9], [15, 50, 1.24]]

export function sketch(c: C, a: Art, x: number, y: number, k = 1, ink: { w?: number; alpha?: number } = {}): void {
  c.save()
  c.translate(x, y); c.scale(k, k)
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = LEAD
  c.lineWidth = (ink.w ?? 1.7) / k
  c.globalAlpha = ink.alpha ?? 0.9
  c.beginPath(); a.l.forEach((l) => line(c, l)); c.stroke()
  c.globalAlpha *= 0.35
  c.beginPath(); a.l.forEach((l) => line(c, l, 0.9 / k, 0.7 / k)); c.stroke()
  c.restore()
}
/** The same lines, made of bees that walk along them. */
export function swarm(c: C, a: Art, x: number, y: number, k: number, t: number, gap = 7.4): void {
  let n = 0
  for (const l of a.l) for (let i = 0; i < l.length - 1; i++) {
    const [x0, y0] = l[i], [x1, y1] = l[i + 1], d = Math.hypot(x1 - x0, y1 - y0) * k
    if (d < 1.5) continue
    const m = Math.max(1, Math.round(d / gap)), dir = Math.atan2(y1 - y0, x1 - x0)
    for (let j = 0; j < m; j++, n++) {
      const u = (j + ((t * 0.35) % 1)) / m, z = Math.sin(t * 5 + n * 1.7) * 0.9
      speck(c, x + (x0 + (x1 - x0) * u) * k - Math.sin(dir) * z, y + (y0 + (y1 - y0) * u) * k + Math.cos(dir) * z, dir + Math.sin(t * 3 + n) * 0.35, 0.92, Math.sin(t * 40 + n) * 0.5)
    }
  }
}
