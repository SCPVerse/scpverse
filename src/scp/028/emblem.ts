// SCP-028: the drawing of its cover in the archive.
import { P, S, X, G, C, R, E, man } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  P('M0 0h200v300L0 440z', m) + P('M400 0H200v300L400 440z', '#1a6a4a') + P('M0 440L200 300L400 440z', '#8f9a86') + S('M0 70L200 60L400 70M0 160L200 130L400 160M0 260L200 200L400 260M0 360L200 260L400 360', d, 3) + X(14, (i) => G(`rotate(${-91 + i * 14} 200 190)`, P('M194 60h12l10 -120h-32z', a))) + C(200, 190, 88, a) + P('M160 196Q140 128 200 122Q260 128 240 196Q226 212 226 234H174Q174 212 160 196z', l) + S('M180 180l12 16l8 -14l8 14l12 -16M192 196v36M208 196v36', '#c98413', 5) + R(174, 238, 52, 12, d, 5) + R(178, 254, 44, 12, d, 5) + E(200, 384, 60, 18, d) + G('translate(200 336) scale(.86)', man(0, -18, 14, d))]
