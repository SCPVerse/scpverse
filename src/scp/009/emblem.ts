// SCP-009: the drawing of its cover in the archive.
import { P, S, G, R, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a }) =>
  P('M0 0h400v440H0z', '#f6d9a0') + P('M0 440V320L60 180L110 290L150 100L214 270L262 60L318 280L356 200L400 310V440z', a) + P('M60 180L84 300L60 440H0V320zM150 100L176 300L150 440H100L110 290zM262 60L280 280L262 440H210L214 270z', '#a82c1a') + S('M150 124L132 230M262 96L240 220M60 210L40 290', '#f29a80', 8) + G('translate(330 110)', R(-22, -84, 44, 150, l, 22) + C(0, 76, 32, l) + C(0, 76, 21, a) + S('M0 70V-56', a, 15) + S('M22 -50h16M22 -22h16M22 6h16', d, 6)) + P('M0 440h400v160H0z', '#eba823')]
