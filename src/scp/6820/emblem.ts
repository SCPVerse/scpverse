// SCP-6820: the drawing of its cover in the archive.
import { R, X, C, P, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// the tank, and the shape of what was taken out of the story
export const emblem: Emblem = ['w', 'l', ({ d, l, m }) =>
  R(30, 40, 340, 372, d, 14) + R(48, 58, 304, 336, '#7fa62e') + R(48, 58, 304, 40, m) + X(7, (i) => C(76 + i * 42, 128 + ((i * 53) % 90), 7 + (i % 3) * 3, '#b5d45a')) + P('M60 330Q90 270 146 262Q176 210 232 214Q256 180 304 190Q340 200 340 222L300 236L336 250Q326 264 286 262Q276 296 286 342H258L246 306Q214 316 186 306L180 346H150L144 312Q110 318 60 370z', l) + S('M60 330Q90 270 146 262Q176 210 232 214Q256 180 304 190Q340 200 340 222L300 236L336 250Q326 264 286 262Q276 296 286 342H258L246 306Q214 316 186 306L180 346H150L144 312Q110 318 60 370z', d, 5, 'stroke-dasharray="13 11"') + X(6, (i) => R(110 + ((i * 37) % 120), 236 + i * 13, 60 + ((i * 29) % 40), 7, d)) + S('M100 40V10M300 40V10', d, 17)]
