// SCP-1296 for the shared places: the drawing of its room in the Site, the note beside the door, and its cover.
import * as I from '../../ui/cover-ink'
import type { Emblem } from '../../ui/cover-ink'
import { at, box, C, E, g, many, P, paper, R, S, shade, type Draw } from '../../views/rooms/art'

/** A small llama, side on, feet at 0, 0, about 62 tall and facing right. */
const beast = (c: string, d: string, turn = false) => S('M-12 -20V-1M-6 -20V-1M7 -20V-1M13 -20V-1', d, 4.5) + C(-14, -27, 7, c) + C(-5, -29, 9, c) + C(6, -28, 9, c) + C(13, -25, 7, c) + P('M8 -22L11 -50H21L20 -22z', c) + (turn ? g('a-sway', body(c, d), '--r:7deg;--t:3.400s') : body(c, d))
const body = (c: string, d: string) => P('M11 -52Q8 -62 12 -65Q16 -61 15 -52zM18 -52Q16 -62 20 -65Q24 -61 22 -52z', c) + E(18, -50, 8, 6.5, c) + E(26, -48, 5.5, 4, c) + C(20, -51, 1.5, d) + S('M24 -46.500h6', d, 1.2)

/** The field behind the parking lot: a fence with slips on it and three llamas. One of them looks round. */
export const room1296: Draw = (w, h) => {
  const f = h - 9
  const y = h * 0.46
  const k = Math.min(1.25, h / 130)
  return box(w, h, '#f6dc4a', '#a9c05c') + E(w * 0.28, h * 0.24, 15, 5, '#fffdf2') + E(w * 0.36, h * 0.21, 11, 5, '#fffdf2') + E(w * 0.8, h * 0.17, 13, 4, '#fffdf2')
    + P(`M11 ${y + 8}Q${w * 0.3} ${y - 14} ${w * 0.55} ${y + 3}T${w - 11} ${y - 2}V${h - 21}H11z`, '#93ad4f') + R(11, y + 16, w - 22, h - 37 - y, '#a9c05c')
    + many((w - 22) / 26, (i) => R(16 + i * 26, y + 4, 4, 22, '#fffaf0')) + R(11, y + 8, w - 22, 4, '#fffaf0') + R(11, y + 17, w - 22, 4, '#fffaf0') + paper(w * 0.2, y + 5, 12, 15, -5) + paper(w * 0.56, y + 5, 12, 15, 4)
    + shade(w * 0.24, f - 6, 20 * k) + at(w * 0.24, f - 6, `<g transform="scale(${k.toFixed(2)})">${beast('#fffaf0', '#4a3b33')}</g>`)
    + shade(w * 0.52, f - 1, 20 * k) + at(w * 0.52, f - 1, `<g transform="scale(${(k * 1.08).toFixed(2)})">${beast('#99694a', '#2c1d15', true)}</g>`)
    + shade(w * 0.8, f - 5, 20 * k) + at(w * 0.8, f - 5, `<g transform="scale(${(-k).toFixed(2)} ${k.toFixed(2)})">${beast('#6fa6c6', '#23333f')}</g>`)
}
/** wall, accent */
export const ink1296: [string, string] = ['#f6dc4a', '#c23a24']
/** Taped beside the door, in the corridor. */
export const note1296 = { en: 'If there is a car in this corridor, sign the slip. It will not leave before that.', 'pt-BR': 'Se tiver um carro neste corredor, assine o canhoto. Antes disso ele não sai.' }
export const hear1296 = 'telefone'

/** The cover: a sedan seen from the front, with a neck out of every window. */
export const emblem1296: Emblem = ['w', 'l', ({ d, l, a, m }) => {
  const neck = (x: number, y: number, s: number, k: number, c: string) => I.G(`translate(${x} ${y}) scale(${s * k} ${k})`,
    I.P('M-16 0Q-26 -70 -10 -112H22Q26 -70 22 0z', d) + I.P('M-9 0Q-18 -66 -4 -106H16Q19 -66 15 0z', c) + I.P('M-10 -140Q-20 -178 -6 -186Q8 -172 4 -138zM12 -140Q8 -180 22 -186Q34 -170 26 -136z', d) + I.P('M-5 -142Q-12 -170 -5 -177Q3 -166 0 -140zM17 -140Q14 -170 21 -177Q28 -166 22 -138z', c)
    + I.E(8, -122, 30, 23, d) + I.E(34, -114, 23, 16, d) + I.E(8, -122, 23, 16, c) + I.E(34, -114, 16, 10, c) + I.C(14, -126, 4, d) + I.S('M4 -134h18', d, 5) + I.S('M28 -108q8 4 18 -1', d, 3.5))
  return I.C(200, 196, 168, m) + neck(142, 178, -1, 0.84, l) + neck(258, 178, 1, 0.88, a) + neck(82, 262, -1, 1.02, a) + neck(318, 262, 1, 1.02, l)
    // the car, from the front
    + I.R(84, 156, 232, 11, d) + I.P('M104 252L132 170H268L296 252z', d) + I.P('M122 244L143 184H257L278 244z', l) + I.C(168, 218, 15, d) + I.P('M144 246q0 -20 24 -20t24 20z', a)
    + I.R(66, 372, 56, 62, d, 8) + I.R(278, 372, 56, 62, d, 8) + I.P('M56 276Q58 246 92 246H308Q342 246 344 276L350 392H50z', d) + I.P('M68 280Q70 258 94 258H306Q330 258 332 280L336 340H64z', a)
    + I.C(100, 306, 27, d) + I.C(300, 306, 27, d) + I.C(100, 306, 19, l) + I.C(300, 306, 19, l) + I.R(138, 288, 124, 36, d, 4) + I.X(7, (i) => I.R(146 + i * 16, 294, 8, 24, l)) + I.R(40, 350, 320, 22, l, 6) + I.S('M40 361H360', d, 3)
}]

/** Outdoors: a room with a field in it. */
export const shape1296 = 'box' as const
