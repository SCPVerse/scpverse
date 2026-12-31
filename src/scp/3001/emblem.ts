// SCP-3001: the drawing of its cover in the archive.
import { P, X, E, G, C, S, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['a', 'w', ({ d, l }) =>
  P('M0 0h400v600H0z', '#7d180d') + X(6, (i) => E(214, 236, 330 - i * 54, 300 - i * 50, ['#8d1d10', '#9d2314', '#ad2a19', '#bd331e', '#cc3d24', '#dc4b2c'][i], 12)) + G('translate(214 236) rotate(28)', C(0, -44, 13, d) + S('M0 -26L-4 14M-3 -18L-34 -40M2 -18L34 -34M-4 14L-26 48M-4 14L22 44', d, 13)) +
  R(300, 372, 34, 22, d, 3) + C(317, 383, 5, l) + S('M282 356l-14 -14M350 356l14 -14', l, 4) + S('M60 100v34M96 330v22M340 130v28M120 60v16', '#e8694c', 4)]
