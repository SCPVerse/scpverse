// SCP-426: the drawing of its cover in the archive.
import { C, P, R, B, E, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  C(200, 200, 160, m) + P('M24 440Q30 330 140 320H260Q370 330 376 440z', d) + P('M158 316L200 392L242 316z', l) + P('M190 340h20l8 100h-36z', a) + P('M122 74q4 -30 34 -26q18 -20 40 -8q30 -16 48 8q30 2 30 30v60H124z', '#a8611b') + P('M136 82q4 -20 24 -16q16 -16 36 -6q26 -12 40 8q22 0 24 18v60H138z', '#f0c57a') +
  P('M92 150Q92 122 122 122H278Q308 122 308 150V318H92z', l) + R(110, 122, 180, 14, d, 6) + B('M92 304h216', d, 12) + R(308, 170, 28, 18, d, 5) + E(162, 206, 15, 19, d) + E(238, 206, 15, 19, d) + S('M160 256q40 26 80 0', d, 9)]
