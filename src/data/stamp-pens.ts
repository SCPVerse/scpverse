// The pens of the ink stamps. What each one draws is said at the top of stamps.ts. A file of its own, so that the folders of src/scp can draw with them.
export const L = (d: string, w = 5) => `<path d="${d}"${w === 5 ? '' : ` stroke-width="${w}"`}/>`
export const F = (d: string) => `<path d="${d}" fill="currentColor" stroke="none"/>`
export const W = (d: string, w = 4) => `<path d="${d}" class="inkst-w" stroke-width="${w}"/>`
export const P = (d: string, w = 5) => `<path d="${d}" class="inkst-p"${w === 5 ? '' : ` stroke-width="${w}"`}/>`
export const C = (x: number, y: number, r: number, w = 5) => `<circle cx="${x}" cy="${y}" r="${r}"${w === 5 ? '' : ` stroke-width="${w}"`}/>`
/** The whole drawing moved and resized. */
export const G = (dx: number, dy: number, k: number, art: string) => `<g transform="translate(${dx} ${dy}) scale(${k})">${art}</g>`
export const D = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`
export const H = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" class="inkst-h"/>`
export const R = (x: number, y: number, a: number, b: number, n: number, w = 5, from = 0) =>
  L(Array.from({ length: n }, (_, i) => {
    const t = from + (i * 2 * Math.PI) / n
    const at = (r: number) => `${Math.round(x + r * Math.sin(t))} ${Math.round(y - r * Math.cos(t))}`
    return `M${at(a)}L${at(b)}`
  }).join(''), w)
