// SCP-1733: the drawing of its cover in the archive.
import { P, X, C, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, m }) =>
  P('M0 0h400v440H0z', d) + X(27, (i) => { const x = 22 + (i % 9) * 45 + (Math.floor(i / 9) % 2) * 20, y = 34 + Math.floor(i / 9) * 50; return C(x, y, 17, m) + P(`M${x - 24} ${y + 44}q0 -26 24 -26t24 26z`, m) + C(x - 6, y - 1, 3, l) + C(x + 6, y - 1, 3, l) }) + C(200, 320, 134, '#e07a2c') + S('M200 186V454M66 320H334M108 216Q166 320 108 424M292 216Q234 320 292 424', d, 8) + P('M0 440h400v160H0z', w) + C(344, 36, 13, '#d9442c') + S('M22 60V22H60', l, 7)]
