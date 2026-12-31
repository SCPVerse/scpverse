// SCP-1730: the drawing of its cover in the archive.
import { P, C, G, X, R, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', '#e2b98a') + C(306, 104, 58, a) + P('M0 300Q120 260 260 300T400 290V600H0z', '#b98956') + G('translate(172 300) rotate(-11)', P('M-150 60V-90H-40V-190H70V-60H150V80z', d) + X(9, (i) => R(-132 + (i % 3) * 32, -70 + Math.floor(i / 3) * 34, 18, 20, i === 4 ? a : m)) + X(6, (i) => R(-22 + (i % 2) * 48, -170 + Math.floor(i / 2) * 36, 26, 18, l)) + S('M20 -190v-60M4 -232h32', d, 7) + S('M70 -60l20 34l-14 22l24 40', m, 5)) + P('M0 352Q140 300 250 356T400 340V600H0z', w) + S('M340 366V262M340 322h-30v-34M340 304h28v-28', '#3f5a48', 17)]
