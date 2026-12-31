// SCP-6140: the drawing of its cover in the archive.
import { P, X, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a }) =>
  P('M0 0h400v440H0z', '#c9b88a') + X(5, (i) => `<ellipse cx="216" cy="196" rx="${210 - i * 34}" ry="${178 - i * 30}" fill="${['#cf9a72', '#c97f58', '#bf6240', '#b0452a', '#932c18'][i]}"/>`) + S('M20 90Q90 70 120 130T230 96T390 140M0 260Q80 230 130 290T270 270T400 320M150 0Q130 60 180 90M300 440Q280 360 330 300', '#8f7f54', 4, 'stroke-dasharray="14 9"') + P('M70 420V372H104V326H138V280H172V234H188V200H244V234H260V280H294V326H328V372H362V420z', d) + P('M200 420L206 200H226L232 420z', a) + C(216, 128, 45, l) + S('M216 60v-26M160 78l-18 -20M272 78l18 -20', l, 9)]
