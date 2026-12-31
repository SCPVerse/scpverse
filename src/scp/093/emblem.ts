// SCP-093: the drawing of its cover in the archive.
import { P, C, S, O } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a }) =>
  P('M66 36h268v404H66z', d) + P('M88 58h224v382H88z', '#7a4310') + P('M88 58h224v190H88z', '#e9b05a') + P('M88 250Q200 226 312 250V440H88z', '#8c5317') + P('M232 250V150q0 -34 24 -34t26 34v100z', '#a8733a') + C(256, 98, 17, '#a8733a') + S('M88 300h224M88 350h224', '#6f3d0e', 5) + S('M100 78l54 -10M100 100l24 -5', l, 6) +
  C(156, 250, 92, a) + O(156, 250, 72, '#7d180d', 7) + O(156, 250, 46, '#7d180d', 7, 'stroke-dasharray="40 16"') + O(156, 250, 20, '#7d180d', 7) + S('M156 178v26M156 296v26M84 250h26M202 250h26', '#7d180d', 7) + P('M36 440Q60 330 112 322L150 328Q170 336 156 350L128 352Q146 380 120 440z', '#c8a17a') + S('M116 330L66 286M124 342L70 316', '#c8a17a', 22)]
