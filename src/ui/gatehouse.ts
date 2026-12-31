// Y13 (30/12/2026): the pages of the start are one place, the inside of the gatehouse whose window everybody saw at the entrance:
// the same boards on the wall, the same floor, the same lamp, the same snow behind the glass. Kit of the Site (src/views/rooms/art.ts).
import { emblem } from './place-signs'
import { at, C, dk, E, lt, many, P, R, S } from '../views/rooms/art'

export const WOOD = '#dba46c'
/** The wall of boards from x to x + w, down to the skirting, and the floor under it. quiet: no knots or veins from x to x, above y,
    where there is text on the wall. */
export const boards = (x: number, w: number, top: number, floor: number, bottom: number, step = 74, quiet: [number, number, number] = [0, 0, -9999]) =>
  R(x, top, w, floor - top, WOOD)
  + many(w / step + 1, (i) => { const a = x + i * step; return R(a, top, 3, floor - top, '#b97f4a') + R(a + 3, top, 2.500, floor - top, '#ecc08c') + (i % 3 === 1 ? R(a + 3, top, step - 3, floor - top, '#d3995f', 0, 'opacity=".55"') : '') + many(3, (k) => { const y = top + ((i * 137 + k * 283) % Math.max(1, floor - top - 40)); if (a + step > quiet[0] && a < quiet[1] && y < quiet[2]) return ''; return S(`M${a + 18 + (k * 17) % 34} ${y}q5 ${16 + k * 9} 0 ${40 + k * 16}`, '#c48b54', 2) + (i % 4 === k ? E(a + 40, y + 14, 5, 8, '#b97f4a') + E(a + 40, y + 14, 2, 4, '#96602f') : '') }) })
  + R(x, floor - 22, w, 22, '#8a5228') + R(x, floor - 22, w, 4, '#ab6d3b') + R(x, floor, w, bottom - floor, '#7a4b2f')
  + many(5, (i) => R(x, floor + 10 + i * i * 5 + i * 13, w, 2, '#633a22')) + R(x, floor, w, 6, '#4e2c19', 0, 'opacity=".5"')
/** The light of the window, lying on the floor in four panes. */
export const sunbeam = (x: number, floor: number, w = 170) => [0, 1].map((r) => [0, 1].map((c) => { const y = floor + 14 + r * 26, a = x - r * 34 + c * (w / 2 + 5); return P(`M${a} ${y}h${w / 2}l-30 22h-${w / 2}z`, '#ffd9a0', '', 0, 'opacity=".34"') }).join('')).join('')
/** The window: snow, pines, and the road that goes up to the Site. */
export const windowPane = (x: number, y: number, w: number, h: number) => `${R(x - 12, y - 12, w + 24, h + 24, '#93200f')}${R(x - 12, y - 12, w + 24, 5, '#c8321e')}<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice">${R(0, 0, 200, 150, '#f2b48a')}${P('M0 84l44-46 34 34 42-52 80 74v56H0z', '#e09a7a')}${P('M120 20l17 17-9-2-8 6-7-5-8 4z', '#fdf3e4')}${R(112, 62, 40, 26, '#8a5552')}${R(98, 72, 16, 16, '#7a474a')}${R(150, 72, 16, 16, '#6b3d42')}${P('M118 62q0-15 14-15t14 15z', '#54303a')}${C(132, 58, 7, '#ffc060')}${R(110, 60, 44, 3, '#fff')}${many(5, (i) => R(101 + i * 13, 76, 5, 5, '#ffe9a8'))}${P('M0 106q60-22 110-18t90-4v66H0z', '#fdf3e4')}${P('M118 88q10 14-14 28t-26 34h44q6-22 22-34t0-28z', '#a77458')}${many(5, (i) => { const a = [14, 40, 64, 172, 192][i], b = [122, 112, 104, 108, 124][i], k = [1.300, 1, 0.8, 0.9, 1.300][i]; return `<g transform="translate(${a} ${b}) scale(${k})">${R(-2, -4, 4, 8, '#4a2d1c')}${P('M0-40l15 36h-30z', '#1f5c50')}${P('M0-40l15 36H2z', '#17463e')}${P('M0-40l5 12-5 3-5-2z', '#fff')}</g>` })}</svg>${R(x + w / 2 - 4, y, 8, h, '#a92a18')}${R(x, y + h / 2 - 3, w, 7, '#a92a18')}${P(`M${x + 8} ${y + 8}h${w * 0.24}l-${w * 0.2} ${h * 0.4}h-4z`, '#fff', '', 0, 'opacity=".25"')}${R(x - 22, y + h + 10, w + 44, 11, '#c8321e', 2)}${R(x - 22, y + h + 18, w + 44, 4, '#7d1a0c')}`
/** The lamp of the gatehouse, hanging from the top, and what it lights. */
export const hang = (x: number, y: number, floor: number, c = '#1f6d78') => S(`M${x} -400V${y}`, '#1d1512', 4) + P(`M${x - 56} ${y + 6}L${x - 190} ${floor}H${x + 190}L${x + 56} ${y + 6}z`, '#fff6cf', '', 0, 'opacity=".16"') + R(x - 9, y - 12, 18, 16, dk(c, 0.4), 3) + P(`M${x - 58} ${y + 8}q6-34 58-36 52 2 58 36z`, c) + P(`M${x + 8} ${y - 28}q44 6 50 36h-36q0-22-14-36z`, dk(c, 0.25)) + E(x, y + 8, 50, 7, '#fff6cf')
/** A box of the Foundation with depth: lid, tape, side in shade. Feet at y. */
export const crateBox = (x: number, y: number, w: number, h: number, c: string, o: { label?: boolean; mark?: number } = {}) => {
  const d = Math.min(18, w * 0.17)
  return P(`M${x + w} ${y - h}l${d} -${d * 0.6}V${y - d * 0.6}L${x + w} ${y}z`, dk(c, 0.34)) + P(`M${x} ${y - h}l${d} -${d * 0.6}h${w}l-${d} ${d * 0.6}z`, lt(c, 0.3)) + R(x, y - h, w, h, c) + R(x, y - h, w, 5, lt(c, 0.18)) + R(x + w * 0.44, y - h, w * 0.12, h, dk(c, 0.1)) + P(`M${x + w * 0.44} ${y - h}l${d}-${d * 0.6}h${w * 0.12}l-${d} ${d * 0.6}z`, dk(lt(c, 0.3), 0.08)) + R(x, y - 6, w, 6, dk(c, 0.18))
    + (o.label === false ? '' : R(x + 9, y - h * 0.5, Math.min(48, w * 0.5), Math.min(26, h * 0.34), '#fff3da', 1) + R(x + 13, y - h * 0.5 + 6, Math.min(34, w * 0.32), 3, '#a08a62') + R(x + 13, y - h * 0.5 + 12, Math.min(24, w * 0.2), 3, '#c9b48c')) + (o.mark ? emblem(x + w - o.mark * 0.7, y - h * 0.55, o.mark, dk(c, 0.55), 0.85) : '')
}
/** A key on its hook, with a paper tag. */
export const keyArt = (x: number, y: number, k: number, c = '#f0b83a') => at(x, y, `<g transform="scale(${k})">${C(0, -4, 3.500, '#5b3518')}${P('M0 0a11 11 0 1 0 .1 0zM0 5a6 6 0 1 1-.1 0z', c, '', 0, 'fill-rule="evenodd"')}${R(-2.500, 20, 5, 34, c)}${R(1, 20, 1.500, 34, dk(c, 0.3))}${R(2, 42, 9, 4.500, c)}${R(2, 49, 7, 4.500, c)}</g>`)
