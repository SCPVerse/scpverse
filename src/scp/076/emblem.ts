// SCP-076: the drawing of its cover in the archive.
import { P, C, X, S, G, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  P('M200 60L356 130V340L200 420L44 340V130z', '#3a2b28') + P('M200 60L356 130L200 206L44 130z', '#5c4640') + P('M200 206V420L44 340V130z', d) + P('M84 190L150 220V370L84 338z', '#5c4640') + C(117, 280, 21, a) + P('M113 280h9l5 24h-18z', d) + X(10, (i) => C(76 - 0 + (i % 2) * 82, 206 + Math.floor(i / 2) * 32 + (i % 2) * 34, 4, a)) + S('M30 230L212 316L372 232M30 160L200 244', l, 15, 'stroke-dasharray="12 18"') + G('translate(300 292) rotate(24)', P('M-13 -150L0 -184L13 -150V60H-13z', l) + P('M0 -184L13 -150V60H0z', '#cdbd95') + R(-40, 58, 80, 15, a) + R(-8, 72, 16, 54, d)) + S('M0 440h400', m, 8)]
