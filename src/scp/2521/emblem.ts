// SCP-2521: the drawing of its cover in the archive.
import { R, C, P, E, S, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// only pictures here. It leaves pictures alone
export const emblem: Emblem = ['w', 'l', ({ w, d, l }) =>
  R(34, 28, 332, 396, l, 26) + R(48, 42, 304, 368, d, 18) + R(58, 52, 284, 348, l, 12) + C(150, 124, 40, d) + P('M96 400V226Q98 176 150 176Q202 176 204 226V400z', d) + E(136, 122, 8, 12, l) + E(164, 122, 8, 12, l) + S('M196 216Q250 206 262 168M198 248Q240 262 270 238', d, 20) + S('M262 168l-8 -24M262 168l10 -26M262 168l24 -14M270 238l22 -16M270 238l27 0M270 238l18 18', d, 8) +
  G('translate(290 196) rotate(12)', P('M-24 -36H12L28 -20V40H-24z', w) + S('M-12 -12h26M-12 4h28M-12 20h20', l, 6)) + G('translate(284 336)', P('M-40 -32h80v48h-44l-20 22v-22h-16z', d) + S('M-26 -22L28 8M28 -22L-26 8', w, 10)),
  ({ l }) => { let x = 45; let s = ''; for (const k of [2, 5, 2, 1]) { for (let i = 0; i < k; i++) { s += C(x, 512, 11.5, l); x += 27 } if (k !== 1) { s += R(x - 9, 482, 6, 60, l); x += 19 } } return s }]
