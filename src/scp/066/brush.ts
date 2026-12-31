// SCP-066: the brush everything here is painted with.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export type V3 = [number, number, number]
export const rnd = (i: number) => {
  const v = Math.sin(i * 77.13 + 11.71) * 43758.5453
  return v - Math.floor(v)
}
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const ease = (k: number) => ((k = lim(k)), k * k * (3 - 2 * k))
export const sheet = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w))
  c.height = Math.max(1, Math.ceil(h))
  return c
}
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
/** One colour on the way to another. */
export const tint = (a: string, b: string, k: number) => {
  const [p, q] = [hex(a), hex(b)]
  return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], k))).join(' ')})`
}
export const oval = (g: G, c: string, x: number, y: number, rx: number, ry = rx, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r, 0, 7)
  g.fill()
}
export const path = (g: G, d: string, fill: string | null, line?: string, w = 1) => {
  const p = new Path2D(d)
  if (fill) (g.fillStyle = fill), g.fill(p)
  if (line) (g.strokeStyle = line), (g.lineWidth = w), (g.lineCap = g.lineJoin = 'round'), g.stroke(p)
}
export const poly = (g: G, c: string, p: Pt[]) => {
  g.fillStyle = c
  g.beginPath()
  p.forEach(([x, y]) => g.lineTo(x, y))
  g.closePath()
  g.fill()
}
/** The shadow of something that stands on the table. */
export const shade = (g: G, x: number, y: number, rx: number, ry: number, a = 0.32, c = '48 26 14') => {
  g.save()
  g.translate(x, y)
  g.scale(1, ry / rx)
  const q = g.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx)
  q.addColorStop(0, `rgb(${c} / ${a})`)
  q.addColorStop(0.6, `rgb(${c} / ${a * 0.55})`)
  q.addColorStop(1, `rgb(${c} / 0)`)
  g.fillStyle = q
  g.fillRect(-rx, -rx, rx * 2, rx * 2)
  g.restore()
}
