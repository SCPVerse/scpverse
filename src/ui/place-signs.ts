// The Foundation's own signs inside a drawing: the emblem, and the class of an object as a round plate (the owner asked for
// them on 27/12/2026, for the cell of /cleaning and for "what the Foundation is"). The emblem is Dr_Grom's and anqxyr's and the class
// icons are Woedenaz's, both from the SCP Wiki, CC BY-SA 3.0 (src/data/insignias.ts). On a page, use classIcon (acs-bar.ts).
import { svgOf } from '../data/insignias'

const cut = (id: string) => {
  const s = svgOf(id)
  const [, , w, h] = (/viewBox="([^"]+)"/.exec(s)?.[1] ?? '0 0 200 200').split(' ').map(Number)
  return { w, h, inner: s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') }
}
const place = (id: string, cx: number, cy: number, size: number, style: string, more = '') => {
  const { w, h, inner } = cut(id)
  const k = size / Math.max(w, h)
  return `<g transform="translate(${(cx - (w * k) / 2).toFixed(1)} ${(cy - (h * k) / 2).toFixed(1)}) scale(${k.toFixed(4)})" stroke="none" ${more}><g class="ins" style="${style}">${inner}</g></g>`
}
/** The emblem, with its middle at (cx, cy). */
export const emblem = (cx: number, cy: number, size: number, ink: string, opacity = 1) => place('scp-logo', cx, cy, size, `fill:${ink};--ins-d:${ink}`, opacity < 1 ? `opacity="${opacity}"` : '')
const HUE = { safe: ['#009f6b', '#0d0f0c', '#c5f0df'], euclid: ['#ffd300', '#14110a', '#fff6c4'], keter: ['#c40233', '#fff', '#7a0020'], thaumiel: ['#fff3da', '#24140f', '#fff3da'] } as const
export type Plate = keyof typeof HUE
/** The class on a round plate, r from the middle to the rim. */
export const plate = (c: Plate, cx: number, cy: number, r: number, rim = '#17110d') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${HUE[c][0]}" stroke="${rim}" stroke-width="${(r * 0.09).toFixed(1)}"/>${place(c, cx, cy, r * 1.84, `--ins-d:${HUE[c][1]};--ins-l:${HUE[c][2]}`)}`
