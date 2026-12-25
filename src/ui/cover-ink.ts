// Inks and stamps of the covers: every drawing is made of these few flat pieces.
// Nothing here may use an id or outside CSS: thirty covers share a page, and one of them becomes an image file.

/** The five inks of a class: wall, dark, light, accent and a deeper tone of the wall. */
export interface Ink {
  w: string
  d: string
  l: string
  a: string
  m: string
}
/** Ground, ink of the number, drawing on 400 × 600 (the number sits below 437), and what goes in place of the number. */
export type Emblem = [keyof Ink, keyof Ink, (c: Ink) => string, ((c: Ink) => string)?]
export type Emblems = Record<string, Emblem>

const ink = (w: string, d: string, l: string, a: string, m: string): Ink => ({ w, d, l, a, m })
/** Same order as CLASSES in data/files.ts. */
export const PAL: Ink[] = [
  ink('#1d7a55', '#10261d', '#f6e9cb', '#f3b53f', '#145c3f'),
  ink('#eba823', '#1d1a16', '#fbeccb', '#cf3d24', '#c98413'),
  ink('#c22f1d', '#1f1311', '#f6e9cb', '#f3b53f', '#931f10'),
  ink('#28407f', '#0f1733', '#f6e9cb', '#ff8f5a', '#1b2d5e'),
  ink('#1b181a', '#0a0909', '#f6e9cb', '#e4402a', '#3a3033'),
  ink('#5d4a8a', '#1d1630', '#f6e9cb', '#f3b53f', '#45366a'),
  ink('#87938c', '#1d1f1c', '#f6e9cb', '#c4512f', '#69766f'),
  ink('#d9cdb0', '#1d1a16', '#fffaf0', '#1d7a55', '#b7a87f'),
  ink('#5b5550', '#1b1917', '#eadfc4', '#dc5a3f', '#45403c'),
  ink('#a5b6c4', '#1d1f24', '#fff8ea', '#c22f1d', '#7f94a6'),
  ink('#2f5560', '#112228', '#f6e9cb', '#ff8f5a', '#213f48'),
]

const n = (x: number) => String(Math.round(x * 10) / 10)
/** Filled path. */
export const P = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`
/** Line. */
export const S = (d: string, s: string, w = 8, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`
/** Line with square ends. */
export const B = (d: string, s: string, w = 8, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${e}/>`
export const C = (x: number, y: number, r: number, f: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"/>`
/** Ring. */
export const O = (x: number, y: number, r: number, s: string, w = 8, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="none" stroke="${s}" stroke-width="${w}" ${e}/>`
export const R = (x: number, y: number, w: number, h: number, f: string, rx = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${rx ? ` rx="${rx}"` : ''}/>`
export const E = (x: number, y: number, a: number, b: number, f: string, rot = 0) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${rot ? ` transform="rotate(${rot} ${n(x)} ${n(y)})"` : ''}/>`
export const G = (t: string, s: string) => `<g transform="${t}">${s}</g>`
/** The same thing many times. */
export const X = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('')
/** Print screen: rows of dots, one path. */
export const dots = (x: number, y: number, w: number, h: number, step: number, size: number, f: string) => {
  let d = ''
  for (let i = 0; i * step <= h; i++) d += `M${n(x + (i % 2 ? step / 2 : 0))} ${n(y + i * step)}h${w}`
  return S(d, f, size, `stroke-dasharray="0 ${step}"`)
}
/** Print screen: level lines. */
export const lines = (x: number, y: number, w: number, h: number, step: number, size: number, f: string) => {
  let d = ''
  for (let i = 0; i * step <= h; i++) d += `M${n(x)} ${n(y + i * step)}h${n(w)}`
  return B(d, f, size)
}
/** Cog wheel with a hole of colour `hole`. */
export const cog = (x: number, y: number, r: number, teeth: number, f: string, hole: string, k = 0.42) =>
  C(x, y, r * 0.86, f) + O(x, y, r * 0.9, f, r * 0.24, `pathLength="${teeth * 2}" stroke-dasharray="1.1 0.9"`) + C(x, y, r * k, hole)
/** A person, head at (x, y), about 4.4 heads tall. */
export const man = (x: number, y: number, r: number, f: string) =>
  C(x, y, r, f) + P(`M${n(x - r * 1.5)} ${n(y + r * 5.4)}v${n(-r * 2.7)}a${n(r * 1.5)} ${n(r * 1.5)} 0 0 1 ${n(r * 3)} 0v${n(r * 2.7)}z`, f)
/** Almond. */
export const almond = (x: number, y: number, a: number, h: number) => `M${n(x - a)} ${n(y)}Q${n(x)} ${n(y - h * 2)} ${n(x + a)} ${n(y)}Q${n(x)} ${n(y + h * 2)} ${n(x - a)} ${n(y)}z`
