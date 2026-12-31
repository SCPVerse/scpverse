// SCP-3393: the drawing of its cover in the archive.
import { G, R, C, P, S, O } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  G('rotate(5 200 230)', R(56, 44, 288, 400, '#8a5a1c', 14) + R(76, 74, 248, 356, l) + R(140, 28, 120, 46, d, 8) + C(200, 34, 9, m) + R(104, 108, 192, 176, d) + P('M112 116H288V276H112z', '#b9c8cc') + P('M112 116H200L128 276H112zM230 116H262L190 276H158z', '#dde6e6') + S('M150 276V262a50 50 0 0 1 100 0V276', '#7b8d93', 8, 'stroke-dasharray="12 12"') + O(200, 178, 30, '#7b8d93', 8, 'stroke-dasharray="12 12"') + R(104, 308, 130, 16, d) + R(104, 336, 192, 16, d) + R(104, 364, 100, 16, a) + R(104, 392, 160, 16, d))]
