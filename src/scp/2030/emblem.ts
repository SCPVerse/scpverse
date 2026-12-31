// SCP-2030: the drawing of its cover in the archive.
import { P, X, G, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', a) + X(16, (i) => G(`rotate(${i * 22.5} 200 200)`, P('M200 200L172 -140H228z', '#f7cd6e'))) + P('M30 180Q200 130 370 180Q360 390 200 400Q40 390 30 180z', d) + P('M46 192Q200 150 354 192L346 240Q200 204 54 240z', l) + P('M74 328Q200 276 326 328Q276 384 200 386Q124 384 74 328z', l) + S('M100 184v46M150 174v44M200 170v44M250 174v44M300 184v46M130 316v44M176 306v70M224 306v70M270 316v44', d, 5) + C(200, 270, 50, '#5a6b72') + C(200, 270, 36, d) + C(200, 270, 20, m) + C(192, 262, 7, l) + P('M60 90Q100 50 140 92Q100 74 60 90zM260 92Q300 50 340 90Q300 74 260 92z', d) + P('M0 440h400v160H0z', w)]
