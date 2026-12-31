// SCP-008: the drawing of its cover in the archive.
import { C, R, P, G, X, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  C(200, 220, 184, m) + R(136, 40, 128, 40, d, 8) + P('M150 80H250V152Q330 190 330 292Q326 420 200 424Q74 420 70 292Q70 190 150 152z', l) + P('M86 282Q140 258 200 282T314 282Q318 406 200 408Q82 406 86 282z', a) + C(140, 236, 8, a) + C(250, 220, 6, a) + G('translate(200 338)', X(3, (i) => G(`rotate(${i * 120})`, S('M-29 -32a27 27 0 1 0 58 0', d, 12))) + C(0, 0, 13, d) + C(0, 0, 5, a)) + S('M110 218Q122 196 146 184', '#fffaf0', 10)]
