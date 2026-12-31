// SCP-458 for the shared places: the drawing of the canteen in the Site, the note beside its door, and its cover.
import * as I from '../../ui/cover-ink'
import type { Emblem } from '../../ui/cover-ink'
import { at, box, C, E, g, glow, many, P, R, S, shade, steam, type Draw } from '../../views/rooms/art'

/** The counter after lunch: tubs, a rail with one tray, and the box alone at the end. */
export const room458: Draw = (w, h) => {
  const f = h - 9
  const top = h * 0.5
  const end = Math.max(46, w * 0.26)
  const food = ['#3f8f3f', '#ffd23c', '#a8477c', '#fff0bf', '#e0a41c', '#33323d', '#a8331f']
  const n = Math.max(2, Math.floor((w - 34 - end) / 25))
  const bx = w - 14 - end / 2
  const by = top + 1
  return box(w, h, '#f4e9d0', '#c9a878') + R(11, h * 0.24, w - 22, 8, '#3f7d4b') + many((w - 22) / 16, (i) => E(19 + i * 16, h * 0.24 + 4, 3, 1.5, '#8fbf6f'))
    // her, behind the counter
    + g('a-sway', P(`M${w * 0.3 - 17} ${top}q0 -19 17 -19t17 19z`, '#c93f2d') + P(`M${w * 0.3 - 7} ${top}v-17h14v17z`, '#fffaf0') + R(w * 0.3 - 4, top - 27, 8, 11, '#8e5232') + C(w * 0.3, top - 33, 10, '#b06f47') + P(`M${w * 0.3 - 11} ${top - 34}q0 -13 11 -13t11 13q-11 -5 -22 0z`, '#e9f2ea') + C(w * 0.3 - 3.5, top - 32, 1.3, '#2a1a14') + C(w * 0.3 + 4, top - 32, 1.3, '#2a1a14') + S(`M${w * 0.3 - 3} ${top - 27}q3 2.500 6.500 0`, '#5a241c', 1.5), '--r:2deg;--t:4.200s')
    + R(11, top - 1, w - 22, 14, '#dfe7e2') + R(11, top + 13, w - 22, 3, '#a3b0ac') + R(11, top + 16, w - 22, f - top - 16, '#b33a28')
    + many(n, (i) => P(`M${17 + i * 25} ${top + 11}l2.500 -11h16l2.500 11z`, food[i % 7]) + many(3, (k) => C(22 + i * 25 + k * 5.5, top - 1, 3.2, food[i % 7])))
    + R(11, top + 30, w - 22, 3, '#eef3f0') + R(11, top + 35, w - 22, 3, '#c3cdca') + g('a-sway', P(`M${w * 0.42 - 15} ${top + 34}l3 -8h24l3 8z`, '#2f6b3c') + R(w * 0.42 - 3, top + 27, 6, 4, '#fffaf0'), '--r:1deg;--t:5s')
    // the box
    + shade(bx, by + 8, 20) + glow(bx, by - 6, 24, '#ffb44a') + P(`M${bx - 19} ${by + 6}l4 -9h30l4 9z`, '#d3a469') + R(bx - 19, by + 6, 38, 5, '#b07c44') + at(bx, by - 3, P('M-15 0L-17 -9H17L15 0z', '#c7955a')) + E(bx, by - 1, 11, 2, '#ffd98a') + steam(bx - 5, by - 14, '#fffdf4')
}
/** wall, accent */
export const ink458: [string, string] = ['#f4e9d0', '#b5321f']
/** Taped beside the door, in the corridor. */
export const note458 = { en: 'Open to everybody. If the box is empty, you have not held it yet.', 'pt-BR': 'Aberto para todos. Se a caixa estiver vazia, é porque você ainda não segurou.' }
export const hear458 = 'copo'

/** The cover: the box ajar, with something warm inside and a hand on the lid. */
export const emblem458: Emblem = ['w', 'l', ({ d, l, a, m }) => I.C(200, 216, 176, m)
  + I.P('M96 226L150 84H306L330 216z', d) + I.P('M112 220L160 98H296L316 211z', l) + I.S('M134 206L172 112H284L300 200', m, 5)
  // the light, and the pizza that nobody ordered
  + I.P('M58 262L104 214H318L346 262z', d) + I.P('M76 256L110 224H312L330 256z', a)
  + I.E(204, 244, 104, 21, d) + I.E(204, 242, 95, 16, l) + I.X(6, (i) => I.E(134 + i * 28, 240 + (i % 2) * 6, 10, 5, d)) + I.X(5, (i) => I.E(149 + i * 28, 246 - (i % 2) * 8, 5, 3, a))
  + I.P('M46 256H358L346 336H62z', d) + I.P('M62 268H342L333 324H73z', l) + I.S('M84 296H322', m, 5)
  // the hand
  + I.P('M250 74Q262 48 290 58L372 96V178Q336 176 306 142Q288 146 270 134Q250 132 244 112Q232 92 250 74z', d) + I.P('M259 84Q268 66 288 72L372 112V162Q340 160 312 128Q296 132 280 122Q262 120 257 106Q250 94 259 84z', l) + I.S('M262 104q20 4 34 -8M276 120q16 0 26 -10', d, 5)
  // heat
  + I.S('M126 66q-16 -20 0 -38t0 -30M172 58q-14 -18 0 -34t0 -26', a, 9)]
export const shape458 = 'box' as const
