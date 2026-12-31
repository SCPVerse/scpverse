// SCP-3000: the drawing of its cover in the archive.
import { P, C, X, G, S, E, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a }) =>
  P('M0 0h400v600H0z', '#0b1330') + P('M0 90Q180 20 400 96V600H0z', '#16244f') + P('M0 170Q170 60 400 150V600H0z', '#22376f') + P('M0 392Q190 330 400 402V600H0z', '#16244f') + C(232, 262, 122, d) + C(232, 262, 104, '#d8b84a') + X(12, (i) => G(`rotate(${i * 30} 232 262)`, S('M232 168v26', '#a98728', 6))) + E(232, 262, 28, 84, d) + E(222, 224, 8, 15, l) +
  P('M52 238L120 212V286L52 254z', '#f6e9cb').replace('/>', ' opacity=".55"/>') + G('translate(40 244) rotate(-8)', E(0, 0, 21, 9, a) + C(18, -7, 9, a) + S('M-18 0l-24 10M-18 2l-22 18', a, 7) + R(-10, -17, 20, 9, l, 4)) + C(78, 200, 4, l) + C(70, 176, 5, l) + C(80, 150, 6, l) + S('M20 440Q110 400 190 410M250 410Q330 420 390 446', '#22376f', 7)]
