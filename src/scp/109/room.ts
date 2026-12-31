// SCP-109 for the rest of the site: its storeroom in the building, the note beside its door, and its cover.
import * as I from '../../ui/cover-ink'
import type { Emblem } from '../../ui/cover-ink'
import type { Text } from '../../ui/scp-page'
import { at, box, C, crate, dk, E, g, many, P, plant, R, S, shade, type Draw, type Shape } from '../../views/rooms/art'

/** It hangs mouth down from a scale, over a tub, and the floor has already given up. */
export const room109: Draw = (w, h) => {
  const f = h - 9
  const k = Math.max(0.55, Math.min(1.15, h / 150))
  const x = w * (w > 150 ? 0.44 : 0.5)
  const y = h * 0.42
  const r = 15 * k
  const rim = f - 27 * k
  const tw = 27 * k
  const sill = h * 0.44
  const sx = x + tw + 16
  return box(w, h, '#efcfa4', '#87382c', { dado: '#bb5a40' })
    // the sill and the okra
    + (x - tw > 34 ? R(16, h * 0.16, 28, sill - h * 0.16, '#8c3a2a') + R(18.5, h * 0.16 + 2.5, 23, sill - h * 0.16 - 2.5, '#94ccd6') + R(13, sill, 34, 4, '#f8e4c0') + plant(30, sill, '#4c7d43', '#c98f54') + C(30, sill - 32, 4.5, '#f6e08a') + C(30, sill - 32, 1.8, '#7a2340') : '')
    // things that need no watching
    + (w - sx > 40 ? many(2, (i) => R(sx, h * (0.34 + i * 0.27), w - sx - 11, 3, '#3f5e57') + many(Math.floor((w - sx - 16) / 24), (j) => crate(sx + 3 + j * 24, h * (0.34 + i * 0.27), 18, 11 + ((i + j) % 2) * 5, (i + j) % 3 ? '#c98f54' : '#d9a441'))) : '')
    // the water on the floor, and a paper boat
    + R(8, f - 5, w - 16, 9, '#9fb7c4', 0, 'opacity=".85"') + S(`M14 ${f - 5}H${w - 14}`, '#eef4f5', 1.2) + (w > 110 ? g('a-bob', P(`M${w * 0.8 - 9} ${f - 7}h18l-4 5h-10zM${w * 0.8 - 4} ${f - 8}l4 -8l5 8z`, '#fffaf0'), '--y:-1.5px;--t:3.4s') : '')
    // scale, canteen, stream, tub
    + S(`M${x} 0V${y - r * 2.4}`, '#2b1a1c', 2) + C(x, y - r * 1.9, r * 0.62, '#2b1a1c') + C(x, y - r * 1.9, r * 0.5, '#fdf3dc') + S(`M${x} ${y - r * 1.9}l${r * 0.22} ${-r * 0.32}`, '#c0321f', 1.5) + S(`M${x} ${y - r * 1.3}V${y}`, '#3d3134', 2.4)
    + g('lit', P(`M${x + r * 0.32} ${y + r * 1.3}Q${x + r * 0.62} ${(y + rim) / 2} ${x + r * 0.62} ${rim}h${3 * k}Q${x + r * 0.9} ${(y + rim) / 2} ${x + r * 0.66} ${y + r * 1.2}z`, '#a4bdc9')) + S(`M${x + r * 0.56} ${y + r * 1.4}Q${x + r * 0.78} ${(y + rim) / 2} ${x + r * 0.76} ${rim}`, '#f3f8f9', 1)
    + at(x, y, `<g transform="rotate(158)">${R(-r * 0.24, -r * 1.5, r * 0.48, r * 0.7, '#c3cac5', 1)}${C(0, 0, r, '#6f6a42')}${C(0, 0, r * 0.9, '#97905e')}</g>` + C(0, 0, r * 0.18, '#2b1a1c'))
    + shade(x + r * 0.6, f, tw) + P(`M${x + r * 0.6 - tw} ${rim}H${x + r * 0.6 + tw}L${x + r * 0.6 + tw * 0.84} ${f}H${x + r * 0.6 - tw * 0.84}z`, '#4d8f7c') + R(x + r * 0.6 - tw * 0.95, rim + 9 * k, tw * 1.9, 2, dk('#4d8f7c', 0.3)) + E(x + r * 0.6, rim, tw, tw * 0.17, '#a5d3c0') + E(x + r * 0.6, rim, tw * 0.9, tw * 0.12, '#a4bdc9')
}
/** wall, accent */
export const ink109: [string, string] = ['#efcfa4', '#7d3022']
export const shape109: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note109: Text = { en: 'Nobody has to watch it. Close it tight and leave it standing. And enough with the chanting.', 'pt-BR': 'Não precisa vigiar. Feche bem e deixe em pé. E chega de coro.' }
export const hear109 = 'despeja'

/** The cover: the canteen on its head, pouring into the bottom of the page, which has filled up. */
export const emblem109: Emblem = ['w', 'd', ({ w, d, l, a, m }) =>
  // the strap swings behind
  I.S('M92 156Q70 372 168 392Q290 402 310 214', d, 17)
  // the water it is standing over, and the stream
  + I.P('M0 486Q50 470 100 486T200 486T300 486T400 486V600H0z', l) + I.S('M24 508q28 -12 56 0M322 510q28 -12 56 0', m, 6)
  + I.P('M214 336Q226 410 224 490H268Q270 400 252 326z', l) + I.S('M240 346Q250 420 248 470', m, 6) + I.S('M176 494Q246 456 318 494', m, 6) + I.C(160, 452, 8, l) + I.C(334, 446, 10, l) + I.C(318, 412, 5, l)
  + I.G('translate(200 182) rotate(166)', I.R(-28, -186, 56, 84, d, 5) + I.R(-17, -178, 34, 74, l) + I.R(-35, -190, 70, 19, d, 8) + I.C(0, 0, 134, d) + I.C(0, 0, 119, m) + I.P('M-104 -58A119 119 0 0 1 58 -104A140 140 0 0 0 -104 -58z', l) + `<circle r="98" fill="none" stroke="${d}" stroke-width="6" stroke-dasharray="15 14"/>` + I.R(-150, -30, 30, 60, d, 6) + I.R(120, -30, 30, 60, d, 6))
  + I.C(200, 182, 25, d) + I.C(200, 182, 12, l) + I.S('M200 -10V150', d, 13)
  // the needle that does not move
  + I.C(200, 34, 44, d) + I.C(200, 34, 32, w) + I.S('M200 34L214 14', a, 8)]
