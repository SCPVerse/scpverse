// SCP-184: the drawing of its cover in the archive.
import { P, X, R, G, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + P('M34 180L200 40L366 180V440H34z', d) + X(6, (i) => { const k = 0.78 ** i; const o = i * 9; return P(`M${200 - 140 * k + o} ${440 - 16 * i}V${440 - 16 * i - 230 * k}H${200 + 140 * k + o}V${440 - 16 * i}z`, i % 2 ? d : [w, '#f4c65a', l][i / 2]) }) + R(238, 330, 12, 26, a) + G('translate(94 88)', P('M0 -44L34 0L0 44L-34 0z', l) + P('M0 -44L34 0H-34z', '#fffaf0') + P('M0 44L0 -44L34 0z', '#d9c391')) + S('M0 440h400', d, 8)]
