// Achados e perdidos: small painting helpers. Light always comes from the upper left.
export type G = CanvasRenderingContext2D
export const TAU = Math.PI * 2
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => { const q = clamp(k); return q * q * (3 - 2 * q) }
export const out = (k: number) => 1 - (1 - clamp(k)) ** 3
/** The same number for the same seed. */
export const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

export function lin(g: G, x0: number, y0: number, x1: number, y1: number, ...s: [number, string][]) {
  const q = g.createLinearGradient(x0, y0, x1, y1)
  for (const [k, c] of s) q.addColorStop(k, c)
  return q
}
export function rad(g: G, x: number, y: number, r0: number, r1: number, s: [number, string][], fx = x, fy = y) {
  const q = g.createRadialGradient(fx, fy, r0, x, y, r1)
  for (const [k, c] of s) q.addColorStop(k, c)
  return q
}
export const el = (g: G, x: number, y: number, rx: number, ry: number, a = 0, from = 0, to = TAU, ccw = false) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, from, to, ccw) }
export const rr = (g: G, x: number, y: number, w: number, h: number, r: number | number[]) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
export function poly(g: G, ...p: number[]) { g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath() }
export function fill(g: G, c: string | CanvasGradient) { g.fillStyle = c; g.fill() }
export function line(g: G, c: string | CanvasGradient, w: number) { g.strokeStyle = c; g.lineWidth = w; g.stroke() }
/** A soft shadow lying on the counter, thrown down and to the right. */
export function shade(g: G, x: number, y: number, rx: number, ry: number, a = 0.4) {
  g.save()
  g.translate(x + rx * 0.16, y + ry * 0.12)
  g.scale(1, ry / rx)
  g.beginPath(); g.arc(0, 0, rx * 1.35, 0, TAU)
  g.fillStyle = rad(g, 0, 0, rx * 0.35, rx * 1.35, [[0, `rgba(18,20,16,${a})`], [0.45, `rgba(18,20,16,${a * 0.62})`], [1, 'rgba(18,20,16,0)']])
  g.fill()
  g.restore()
}
/** hue 0-360, s and l 0-100 */
export const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${((h % 360) + 360) % 360},${s}%,${l}%,${a})`
export function sheet(w: number, h: number): [HTMLCanvasElement, G] {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')!]
}
