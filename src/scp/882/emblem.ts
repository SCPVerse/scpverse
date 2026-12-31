// SCP-882: the drawing of its cover in the archive.
import { P, cog, G, R, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ w, d, l, a }) =>
  P('M0 0h400v440H0z', '#5a86a0') + P('M0 70q25 -14 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V0H0z', l) + cog(120, 330, 104, 13, d, '#5a86a0', 0.3) + cog(286, 336, 112, 14, '#6b4326', '#5a86a0', 0.34) + cog(204, 208, 84, 11, a, '#5a86a0', 0.36) + cog(318, 190, 54, 9, d, '#5a86a0', 0.36) + cog(88, 184, 48, 8, '#8a5a2c', '#5a86a0', 0.36) + G('translate(200 400) rotate(24)', R(-70, -9, 110, 18, '#cfd6d8') + P('M36 -22h30v14h-14v16h14v14H36q-12 -22 0 -44z', '#cfd6d8')) + C(60, 120, 8, l) + C(80, 96, 5, l) + C(250, 104, 9, l) + P('M0 440h400v160H0z', w)]
