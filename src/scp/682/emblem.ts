// SCP-682: the drawing of its cover in the archive.
import { P, X, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 70L40 40L80 74L124 36L168 70L214 34L258 70L304 38L346 72L400 44V440H0z', d) + P('M0 196Q200 150 400 186V350Q200 330 0 372z', m) + P('M0 212Q200 170 400 204V330Q200 318 0 350z', w) +
  X(8, (i) => P(`M${i * 52 - 8} ${200 - Math.sin((i / 8) * 3) * 14}h50l-26 ${68 - (i % 3) * 10}z`, l) + P(`M${i * 52 + 14} ${352 - Math.sin((i / 8) * 3) * 16}h50l-24 ${-62 + (i % 2) * 14}z`, l)) +
  P('M246 126Q296 84 350 122Q300 146 246 126z', a) + P('M298 104q8 16 0 32q-8 -16 0 -32z', d) + S('M236 110Q292 66 362 104', w, 7) + S('M40 120h30M96 96h30M60 156h26M150 126h30M30 400h34M100 412h30M180 400h34M260 410h30M330 396h30', m, 7)]
