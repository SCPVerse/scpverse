// SCP-2000: the drawing of its cover in the archive.
import { P, R, X, G, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const pine = (x: number, y: number, k: number, f: string) => P(`M${x} ${y - 150 * k}l${44 * k} ${62 * k}h${-18 * k}l${36 * k} ${54 * k}h${-52 * k}v${34 * k}h${-20 * k}v${-34 * k}h${-52 * k}l${36 * k} ${-54 * k}h${-18 * k}z`, f)

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  P('M0 0h400v138H0z', '#8fb0c9') + P('M40 138L130 40L190 100L250 60L340 138z', l) + pine(60, 144, 0.5, d) + pine(330, 144, 0.6, d) + pine(368, 144, 0.42, d) + R(176, 106, 60, 34, d) + P('M168 108L206 80L244 108z', a) + P('M0 138h400v302H0z', d) + R(196, 138, 20, 70, a) + P('M24 204H376V424H24z', m) + X(18, (i) => { const x = 58 + (i % 6) * 57, y = 226 + Math.floor(i / 6) * 68; return R(x - 21, y - 14, 42, 60, i === 9 ? a : '#6f8cc0', 16) + G(`translate(${x} ${y + 4}) scale(.62)`, C(0, 0, 13, i === 9 ? d : l) + P('M-18 56V34a18 18 0 0 1 36 0v22z', i === 9 ? d : l)) })]
