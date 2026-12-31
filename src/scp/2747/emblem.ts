// SCP-2747: the drawing of its cover in the archive.
import { C, X, P, R, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// a film everybody reviewed and nobody made
export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  C(186, 206, 176, d) + C(186, 206, 158, '#8f9a9c') + X(6, (i) => { const t = (i * Math.PI) / 3; return i === 1 ? '' : C(186 + Math.cos(t) * 98, 206 + Math.sin(t) * 98, 37, d) }) + C(186, 206, 25, d) + P('M262 292Q306 330 400 332V400Q290 400 226 340z', d) + X(5, (i) => R(272 + i * 28, 336 + i * 4 - (i < 2 ? 10 : 0), 14, 12, l) + R(272 + i * 28, 372 + i * 3 - (i < 1 ? 12 : 0), 14, 12, l)) + P('M210 90L400 0V214L250 190L286 160L236 138z', m) + S('M210 90L236 138L286 160L250 190L320 202', a, 8, 'stroke-dasharray="4 16"')]
