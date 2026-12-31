// The emblem of SCP-2140, which attempt 1 uses: the sign of the Foundation in the middle of old letters. Everything here is drawn by hand,
// after the picture by Petrograd on the page of SCP-2140 (CC BY-SA 3.0, as is the sign of the Foundation by far2; the letters come from
// Necrofonticon, a typeface by Juan Carlos Porcel). There are two of it: the one they throw on the wall, close to that picture, and the one the machine
// welds on itself, with the same letters round an eye.
type P = [number, number]
/** A letter in a box from −1 to 1, y down. l: strokes. c: rings (x, y, radius). d: dots. */
export interface Letter { l: P[][]; c?: [number, number, number][]; d?: [number, number, number][] }
export const LETTERS: Letter[] = [
  { l: [[[-0.8, -0.95], [0.95, -0.2], [-0.9, 0.55], [-0.8, -0.95]], [[-0.15, 0.3], [-0.45, 1]], [[0.25, 0.15], [-0.05, 1]]] },
  { l: [[[0, -1], [-0.02, 0.75]], [[-0.8, -0.35], [0.7, -0.3]], [[0, -0.1], [0.35, 0.3], [0.45, 1]]] },
  { l: [[[-0.9, -0.35], [-0.3, 0.75]], [[-0.35, -0.65], [0.35, 0.6]], [[0.15, -0.95], [0.9, 0.2]]] },
  { l: [[[0, -1], [0, 1]], [[-0.9, 0.75], [0.85, -0.8]], [[-0.8, -0.35], [-0.95, -0.65], [0.95, 0.5], [0.8, 0.9]]], c: [[0, 0, 0.45]] },
  { l: [[[-0.36, 0.05], [-0.6, 0.45], [-0.72, 0.05], [-1, 0]], [[0.3, -0.25], [0.7, -0.4], [0.62, 0], [1, 0]], [[0.25, 0.3], [0.15, 0.7], [0.55, 0.65], [0.5, 1]]], c: [[0, 0, 0.36]] },
  { l: [[[-0.85, -0.1], [-0.6, 0.5], [0, 0.75], [0.6, 0.45], [0.8, -0.6]]], d: [[0, -0.2, 0.22]] },
  { l: [[[-0.8, -0.9], [-0.7, 0.7], [0.85, 0.75], [0.25, -0.5]], [[-0.4, -0.6], [0, -0.6], [-0.2, -0.25], [-0.4, -0.6]]] },
  { l: [[[0.35, -1], [0.45, 1]], [[-0.8, -0.7], [-0.45, -0.1], [0.4, -0.1]], [[-0.5, 0.3], [-0.6, 0.9]]], d: [[-0.1, -0.6, 0.15]] },
  { l: [[[-0.9, -0.8], [0.1, -0.35], [0.35, 0.95]], [[0.4, -1], [-0.4, 0.35]], [[0.85, 0], [0.8, 0.6]]] },
  { l: [[[0.1, -1], [0.05, 1]], [[-0.9, -0.85], [-0.3, -0.45], [0.95, -0.45]], [[-0.9, 0.9], [-0.3, 0.5], [0.95, 0.5]], [[-0.45, 0], [0.1, -0.05]]] },
  { l: [[[-0.8, -0.3], [0.8, -0.4]], [[-0.8, 0.35], [0.8, 0.3]]] },
]
/** Where each letter stands on the wall: which, middle, size, turn. The picture is 2 wide and 1.72 tall. */
const ON_WALL: [number, number, number, number, number][] = [
  [7, -0.55, -0.7, 0.13, 0], [7, -0.79, -0.57, 0.13, 0], [0, -0.19, -0.6, 0.23, 0], [1, 0.27, -0.63, 0.22, 0], [2, 0.7, -0.74, 0.1, -0.7], [4, -0.62, -0.31, 0.24, 0.3], [5, -0.28, -0.32, 0.12, 0],
  [6, 0.02, -0.38, 0.11, 0], [8, 0.25, -0.33, 0.12, 0], [4, 0.72, -0.45, 0.18, 2.4], [0, 0.66, -0.24, 0.11, 1.5], [2, 0.82, -0.26, 0.07, -0.6], [8, -0.78, -0.13, 0.13, 1.9], [0, -0.79, 0.1, 0.11, 1.4],
  [0, -0.47, 0.17, 0.17, 3.3], [1, 0.47, 0, 0.3, 0.25], [6, 0.76, -0.05, 0.1, 0.2], [8, 0.76, 0.12, 0.1, 1.2], [10, -0.72, 0.36, 0.09, 0.1], [0, 0.76, 0.32, 0.11, -1.5], [9, -0.78, 0.62, 0.15, 0.2], [3, -0.36, 0.57, 0.25, 0],
  [2, 0.36, 0.44, 0.17, 0], [10, 0.14, 0.7, 0.08, 0], [10, 0.76, 0.47, 0.09, 0], [9, 0.75, 0.64, 0.13, 0],
]
/** The sign with the three arrows, 1 is its outer ring. */
const sign = (c: CanvasRenderingContext2D, r: number) => {
  c.lineWidth = r * 0.055; c.lineJoin = 'miter'; c.beginPath()
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3, w = 0.33, p = (q: number, l: number): P => [Math.cos(a + q) * l, Math.sin(a + q) * l]
    c.lineTo(...(p(-w, r * 0.99))); c.lineTo(...(p(-w * 0.82, r * 1.17))); c.lineTo(...(p(w * 0.82, r * 1.17))); c.lineTo(...(p(w, r * 0.99)))
    c.arc(0, 0, r * 0.99, a + w, a + (Math.PI * 2) / 3 - w)
  }
  c.closePath(); c.stroke()
  c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, 0, r * 0.62, 0, 7); c.stroke()
  for (let i = 0; i < 3; i++) {
    c.save(); c.rotate((i * Math.PI * 2) / 3)
    c.fillRect(-r * 0.04, -r * 0.78, r * 0.08, r * 0.5); c.beginPath(); c.moveTo(-r * 0.13, -r * 0.32); c.lineTo(r * 0.13, -r * 0.32); c.lineTo(0, -r * 0.05); c.fill()
    c.restore()
  }
}
/** The one on the wall, in light. w: the width of the canvas. */
export function thrown(w: number): HTMLCanvasElement {
  const cv = document.createElement('canvas'), h = (cv.width = w, cv.height = Math.round(w * 0.86)), c = cv.getContext('2d')!, u = w / 2
  c.translate(u, h / 2); c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = 'round'
  c.save(); c.translate(0, u * 0.12); sign(c, u * 0.29); c.restore()
  for (const [n, x, y, s, a] of ON_WALL) {
    const q = LETTERS[n]
    c.save(); c.translate(x * u, y * u); c.rotate(a); c.scale(s * u, s * u); c.lineWidth = Math.max(0.17, 0.018 / s)
    for (const p of q.l) { c.beginPath(); p.forEach(([a_, b]) => c.lineTo(a_, b)); c.stroke() }
    for (const [a_, b, r] of q.c ?? []) { c.beginPath(); c.arc(a_, b, r, 0, 7); c.stroke() }
    for (const [a_, b, r] of q.d ?? []) { c.beginPath(); c.arc(a_, b, r, 0, 7); c.fill() }
    c.restore()
  }
  return cv
}
/** The ring of letters round the eye on the machine's own emblem: strokes in the units of that plate. mid: how far out, size: of a letter. */
export const ROUND = 9
export function round(mid: number, size: number): P[][] {
  return Array.from({ length: ROUND }, (_, i) => {
    const a = (i / ROUND) * Math.PI * 2 + 0.17, q = LETTERS[i === 6 ? 9 : i], turn = ([x, y]: P): P => { const u = mid - y * size, v = x * size; return [Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v] }
    return [...q.l, ...(q.c ?? []).map(([x, y, r]) => Array.from({ length: 9 }, (_v, k): P => [x + Math.cos((k / 8) * Math.PI * 2) * r, y + Math.sin((k / 8) * Math.PI * 2) * r])), ...(q.d ?? []).map(([x, y, r]): P[] => [[x - r * 0.4, y], [x + r * 0.4, y]])].map((p) => p.map(turn))
  }).flat()
}
