// The house you filled: the pen. Small helpers for flat drawings with three tones, light from the upper right.
export const p = (d: string, f: string, o = '') => `<path d="${d}" fill="${f}"${o && ' ' + o}/>`
export const l = (d: string, s: string, w: number, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o && ' ' + o}/>`
export const e = (x: number, y: number, rx: number, f: string, ry = rx, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${o && ' ' + o}/>`
export const r = (x: number, y: number, w: number, h: number, f: string, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o && ' ' + o}/>`
export const g = (c: string, s: string, o = '') => `<g class="${c}"${o && ' ' + o}>${s}</g>`
export const at = (x: number, y: number, s: string, k = 1, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${k === 1 ? '' : ` scale(${k})`}">${s}</g>`
export const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
export const rnd = (i: number) => { const v = Math.sin(i * 77.13 + 11.71) * 43758.5453; return v - Math.floor(v) }
const n = (v: number) => Math.round(v * 10) / 10
/** A limb: points with a radius each, joined into one soft outline with round ends. */
export function limb(pts: [number, number, number][]): string {
  const side = (s: 1 | -1) => pts.map(([x, y, w], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [x - ((b[1] - a[1]) / k) * w * s, y + ((b[0] - a[0]) / k) * w * s] as [number, number]
  })
  const run = (q: [number, number][]) => q.slice(1).map((c, i) => (i < q.length - 2 ? `Q${n(c[0])} ${n(c[1])} ${n((c[0] + q[i + 2][0]) / 2)} ${n((c[1] + q[i + 2][1]) / 2)}` : `L${n(c[0])} ${n(c[1])}`)).join('')
  const A = side(1), B = side(-1).reverse(), z = pts[pts.length - 1][2], o = pts[0][2]
  return `M${n(A[0][0])} ${n(A[0][1])}${run(A)}A${z} ${z} 0 0 0 ${n(B[0][0])} ${n(B[0][1])}${run(B)}A${o} ${o} 0 0 0 ${n(A[0][0])} ${n(A[0][1])}z`
}
/** The shadow something throws on the floor. */
export const under = (rx: number, x = 0) => e(x, 0, rx, '#120d20', Math.max(2, rx * 0.09), 'opacity=".3"')
