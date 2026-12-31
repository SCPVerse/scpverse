// SCP-4991: the drawing of its cover in the archive.
import { P, X, G, R, C, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + X(6, (i) => G(`translate(${18 + i * 26} ${20 + i * 38})`, R(0, 0, 232, 170, d, 6) + R(6, 34, 220, 130, l) + C(20, 17, 6, a) + C(40, 17, 6, l) + (i === 5 ? C(60, 96, 30, a) + S('M48 84l24 24M72 84l-24 24', l, 8) + R(108, 74, 98, 12, d) + R(108, 98, 70, 12, d) : R(24, 58, 120, 12, d)))) + G('translate(306 74)', C(0, 0, 41, l) + C(-13, -8, 6, d) + C(13, -8, 6, d) + S('M-20 12q20 22 40 0', d, 7))]
