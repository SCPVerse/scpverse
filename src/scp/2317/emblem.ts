// SCP-2317: the drawing of its cover in the archive.
import { C, P, S, X } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  C(200, 250, 168, m) + P('M0 330Q200 300 400 330V440H0z', l) + S('M30 380l44 -8l24 18l40 -14M260 380l40 10l30 -20l50 12M120 420l60 -8l40 14M80 350l30 -4M300 346l40 4', '#cbb98f', 4) + P('M118 62h164v300H118z', d) + P('M134 78h132v284H134z', a) + P('M134 78L222 104V388L134 362z', '#7a4a1c') + S('M150 104l54 16v76l-54 -12zM150 218l54 12v96l-54 -16z', '#5a3412', 6) + C(208, 238, 8, a) +
  X(7, (i) => S(`M${[20, 40, 74, 200, 326, 360, 382][i]} ${[402, 366, 344, 420, 344, 366, 402][i]}L${[124, 122, 120, 236, 280, 280, 278][i]} ${[330, 210, 90, 330, 90, 210, 330][i]}`, d, 9, 'stroke-dasharray="13 12"'))]
