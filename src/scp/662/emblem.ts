// SCP-662: the drawing of its cover in the archive.
import { C, E, G, P, R, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  C(200, 236, 180, m) + E(200, 422, 170, 26, d) + G('rotate(-9 200 240)', P('M184 40h32l6 100h-44z', d) + C(200, 36, 22, d) + P('M200 128Q116 140 112 270Q108 346 62 384H338Q292 346 288 270Q284 140 200 128z', '#e9edf0') + P('M200 128Q284 140 288 270Q292 346 338 384H262Q246 190 200 128z', '#b9c3c8') + R(54, 378, 292, 22, '#e9edf0', 11) + C(200, 412, 18, d) +
  C(188, 226, 20, d) + P('M146 362Q146 256 188 256Q230 256 232 362z', d) + P('M176 258h24l-12 46z', l) + P('M188 262l-14 -8v16zM188 262l14 -8v16z', a)) + S('M46 150q-22 40 -8 84M354 116q26 38 14 86M20 128q-32 60 -10 128', a, 8)]
