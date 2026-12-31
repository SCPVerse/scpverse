// SCP-3199: the drawing of its cover in the archive.
import { C, P, almond, E, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  C(200, 220, 180, m) + P('M200 40Q290 60 304 240Q302 390 200 396Q98 390 96 240Q110 60 200 40z', l) + P('M200 40Q290 60 304 240Q302 390 200 396Q270 330 262 220Q250 90 200 40z', '#d9c9a0') + P('M108 180L140 204L166 172L196 210L228 170L258 206L294 176L300 240L262 262L236 236L200 272L168 238L136 262L98 238z', d) + P(almond(198, 220, 44, 22), a) + E(198, 220, 8, 20, d) + E(150, 320, 11, 15, '#cdb88a', 20) + E(236, 340, 13, 9, '#cdb88a') + E(200, 100, 9, 12, '#cdb88a') + S('M60 420q40 -30 80 -8M250 424q50 -30 90 -10M90 432l40 -20M280 430l30 -26', a, 8) + P('M0 440h400v160H0z', w)]
