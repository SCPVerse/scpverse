// SCP-738: the drawing of its cover in the archive.
import { P, X, C, S, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  P('M0 0h400v440H0z', d) + P('M100 330V110Q100 40 200 30Q300 40 300 110V330z', '#5a1a0e') + P('M122 330V118Q124 62 200 54Q276 62 278 118V330z', w) + X(9, (i) => C(150 + (i % 3) * 50, 100 + Math.floor(i / 3) * 52, 5, '#5a1a0e')) + S('M108 80Q70 60 74 14M292 80Q330 60 326 14', a, 15) + P('M0 300H400V356H0z', '#8a4a1c') + P('M20 356H380V440H20z', '#5f3012') + G('translate(196 302) rotate(-4)', P('M-70 -30H84L96 34H-84z', l) + S('M-50 -14h90M-54 2h70', d, 6) + S('M20 20q14 -14 26 0t24 0', w, 6)) + G('translate(290 290) rotate(32)', P('M0 0Q-34 -80 14 -160Q44 -70 0 0z', l) + S('M2 24L12 -120', d, 4)) + P('M0 440h400v160H0z', w)]
