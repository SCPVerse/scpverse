// SCP-914: the drawing of its cover in the archive.
import { cog, C, X, G, S, P } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  cog(330, 70, 118, 14, m, w) + cog(44, 392, 110, 12, m, w) + cog(66, 132, 78, 10, a, w, 0.3) + cog(348, 340, 74, 10, a, w, 0.3) + C(206, 246, 144, d) + C(206, 246, 124, l) +
  X(5, (i) => G(`rotate(${-90 + i * 45} 206 246)`, S('M206 140v26', i === 4 ? a : d, 12))) + G('rotate(66 206 246)', P('M194 262L206 158L218 262z', d) + C(206, 246, 26, d) + C(206, 246, 10, a)) + S('M150 316q56 34 112 0', d, 6)]
