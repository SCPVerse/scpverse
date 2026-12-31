// SCP-179: the drawing of its cover in the archive.
import { P, X, C, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const star = (k: number, f: string, h = 420) => X(k, (i) => C((i * i * 37 + i * 91 + 23) % 400, 12 + ((i * i * 29 + i * 67) % h), 1.8 + (i % 3) * 1.3, f))

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  P('M0 0h400v440H0z', d) + star(14, l, 200) + C(200, 440, 300, '#7d2d12') + C(200, 440, 256, '#c4452e') + C(200, 440, 210, a) + C(200, 440, 160, '#ffc27a') + S('M196 120Q90 130 60 240T20 420M200 116Q120 180 110 280T90 440M210 116Q300 130 336 230T390 400M206 120Q280 190 292 290T320 440', l, 11) + P('M176 128q0 -36 28 -36t28 36q0 26 -14 36l4 16q38 6 40 40l8 104l-24 4l-10 -80l-2 60Q250 360 256 440H152Q158 360 174 308l-2 -60l-10 80l-24 -4l8 -104q2 -34 40 -40l4 -16q-14 -10 -14 -36z', d) + P('M0 440h400v160H0z', w)]
