// SCP-294: the drawing of its cover in the archive.
import { P, R, X, S, E, B } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  P('M40 30h320v410H40z', d) + R(62, 52, 276, 92, l) + X(3, (r) => X(9 - r, (i) => R(74 + r * 14 + i * 28, 62 + r * 27, 21, 20, (i * 3 + r * 5) % 11 === 4 ? a : d, 3))) + R(62, 160, 276, 270, m) + R(170, 160, 60, 28, d) +
  S('M200 192v60', a, 14) + P('M116 246h168l-22 170H138z', l) + E(200, 246, 84, 16, d) + E(200, 248, 70, 10, a) + P('M124 306h152l-9 66H133z', a) + S('M150 338q17 -20 34 0t34 0t34 0', l, 8) + B('M62 430h276', l, 10)]
