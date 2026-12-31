// SCP-2719: the drawing of its cover in the archive.
import { P, X, R, S, G, man } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + X(4, (i) => R(150 + i * 26, 60 + i * 38, 236 - i * 40, 330 - i * 74, [d, w, d, w][i]) + S(`M${150 + i * 26} ${60 + i * 38}h${236 - i * 40}v${330 - i * 74}h-${236 - i * 40}z`, l, 8 - i)) + G('translate(284 216) scale(.62)', man(0, -34, 15, a)) + P('M-10 196H96Q118 176 140 180L262 206Q276 214 262 224L160 226Q170 238 160 250Q166 264 152 272Q152 288 134 290H60Q30 290 -10 300z', l) + S('M160 226H118M160 250H122M152 272H118', '#cdbd95', 5) + P('M-10 190H30V306H-10z', a)]
