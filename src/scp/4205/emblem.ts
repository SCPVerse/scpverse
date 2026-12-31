// SCP-4205: the drawing of its cover in the archive.
import { P, X, R, B, almond, E } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['d', 'w', ({ w, d, l, a }) =>
  P('M0 0h400v440H0z', '#33201c') + X(12, (i) => { const x = 26 + (i % 3) * 124, y = 24 + Math.floor(i / 3) * 104; return i === 4 ? '' : R(x, y, 100, 78, d) + B(`M${x + 50} ${y}v78M${x} ${y + 39}h100`, '#33201c', 5) }) + R(118, 96, 164, 178, w) + R(132, 110, 136, 150, '#0d0807') + P(almond(170, 182, 27, 14), a) + P(almond(232, 182, 27, 14), a) + E(170, 182, 6, 12, d) + E(232, 182, 6, 12, d) + B('M200 110v150', w, 7) + B('M106 274h188', l, 14)]
