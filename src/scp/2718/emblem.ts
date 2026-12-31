// SCP-2718: the drawing of its cover in the archive.
import { P, G, R, X, S, O, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + G('rotate(-6 200 230)', P('M60 90h110l22 28H344V384H60z', '#c9a56a') + R(78, 104, 236, 250, l) + X(8, (i) => R(98, 128 + i * 27, 196 - ((i * 53) % 90), 13, i === 0 ? a : d)) + P('M60 176H344V384H60z', '#d9b87c')) + S('M30 220Q200 300 372 206M96 420Q170 260 316 72', d, 25, 'stroke-dasharray="20 25"') + R(146, 226, 108, 88, d, 10) + O(200, 218, 32, d, 15) + C(200, 262, 12, a) + P('M195 262h10l5 32h-20z', a)]
