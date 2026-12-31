// SCP-7999: the drawing of its cover in the archive.
import { P, X, C, E, G, S, man, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const star = (k: number, f: string, h = 420) => X(k, (i) => C((i * i * 37 + i * 91 + 23) % 400, 12 + ((i * i * 29 + i * 67) % h), 1.8 + (i % 3) * 1.3, f))

export const emblem: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  P('M0 0h400v440H0z', '#1a2140') + star(34, l) + E(210, 170, 132, 104, a) + E(210, 170, 116, 90, '#f6b04a') + E(210, 170, 98, 74, '#fbe0a0') + G('translate(210 200)', S('M-14 -56Q-34 -84 -54 -80M14 -56Q34 -84 54 -80', d, 6) + E(0, -34, 27, 25, d) + E(-13, -36, 9, 12, '#7fc2b0') + E(13, -36, 9, 12, '#7fc2b0') + P('M-34 44Q-36 -8 0 -8Q36 -8 34 44z', d) + S('M34 10Q66 0 70 -38', d, 10)) + P('M0 380Q200 320 400 380V440H0z', d) + G('translate(116 322)', man(0, 0, 14, d) + S('M14 30L52 -4', d, 9)) + G('translate(270 330)', S('M0 0L-34 60M0 0L34 60M0 0V60', d, 7) + G('rotate(-54)', R(-14, -12, 92, 24, m, 4) + R(72, -17, 20, 34, l, 4)))]
