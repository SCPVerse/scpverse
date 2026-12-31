// SCP-079: the drawing of its cover in the archive.
import { R, P, lines, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ w, d, l, a, m }) =>
  R(28, 396, 344, 44, m) + P('M44 54h312q14 0 14 14v254q0 14 -14 14H44q-14 0 -14 -14V68q0 -14 14 -14z', d) + R(56, 80, 214, 214, '#4a3312', 20) + lines(58, 96, 210, 190, 14, 4, d) + S('M112 134L214 240M214 134L112 240', w, 24) +
  R(292, 84, 54, 92, m, 6) + C(319, 108, 12, d) + C(319, 150, 12, d) + S('M296 206h46M296 228h46M296 250h46M296 272h46', w, 8) + P('M60 336h280l24 60H36z', l) + S('M74 352h252M66 368h268M60 384h280', d, 8, 'stroke-dasharray="12 14"') + C(319, 314, 6, a)]
