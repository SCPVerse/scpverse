// SCP-2602: the drawing of its cover in the archive.
import { P, R, X, O, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + P('M40 170L200 74L360 170z', l) + R(52, 182, 296, 20, l) + X(6, (i) => R(64 + i * 50, 208, 24, 172, l)) + R(40, 384, 320, 24, l) + R(24, 410, 352, 30, l) + P('M160 384V260q0 -40 40 -40t40 40v124z', d) + O(200, 132, 19, m, 7) + G('translate(330 96) rotate(24)', R(-44, -30, 88, 60, a)) + X(7, (i) => G(`translate(${[300, 336, 262, 372, 318, 236, 366][i]} ${[222, 280, 60, 190, 336, 30, 34][i]}) rotate(${i * 41})`, P('M-20 -14L0 -8L20 -14V12L0 18L-20 12z', i % 2 ? l : a))) + P('M0 440V300Q-10 250 30 246Q64 250 66 300Q90 330 70 370V440zM400 440V320Q392 280 362 290Q336 300 344 340Q326 370 346 396V440z', d) + P('M0 440h400v160H0z', w)]
