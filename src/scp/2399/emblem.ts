// SCP-2399: the drawing of its cover in the archive.
import { P, X, C, E, G, R, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const star = (k: number, f: string, h = 420) => X(k, (i) => C((i * i * 37 + i * 91 + 23) % 400, 12 + ((i * i * 29 + i * 67) % h), 1.8 + (i % 3) * 1.3, f))

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', d) + star(22, l, 300) + C(230, 330, 262, '#d98a4a') + P('M-20 260Q200 200 480 270V310Q200 250 -20 310z', '#f0c490') + P('M-32 340Q200 300 492 350V392Q200 350 -30 390z', '#b8602c') + P('M20 180Q200 130 440 190L452 214Q200 160 4 214z', '#b8602c') + P('M-20 420Q200 390 490 430V470H-20z', '#f0c490') + E(210, 322, 118, 68, '#f0c490') + E(210, 322, 102, 56, w) + E(210, 322, 72, 36, m) + G('translate(210 318)', P('M-56 0L-30 -17H30L58 0L30 17H-30z', d) + R(-14, -34, 28, 20, d) + C(-24, 0, 5, a) + C(0, 0, 5, a) + C(24, 0, 5, a) + S('M58 0h22M-56 0l-18 -8', d, 6)) + P('M0 440h400v160H0z', w)]
