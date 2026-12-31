// SCP-354: the drawing of its cover in the archive.
import { P, X, E, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const pine = (x: number, y: number, k: number, f: string) => P(`M${x} ${y - 150 * k}l${44 * k} ${62 * k}h${-18 * k}l${36 * k} ${54 * k}h${-52 * k}v${34 * k}h${-20 * k}v${-34 * k}h${-52 * k}l${36 * k} ${-54 * k}h${-18 * k}z`, f)

export const emblem: Emblem = ['d', 'l', ({ w, d, m }) =>
  P('M0 0h400v600H0z', '#e9e2d0') + X(11, (i) => pine([20, 70, 130, 190, 250, 310, 370, 40, 360, 100, 300][i], [90, 60, 84, 56, 82, 62, 92, 160, 156, 116, 118][i], 0.55, d)) + E(200, 292, 196, 130, '#9a948a') + E(200, 284, 196, 126, '#c4bdae') + E(200, 288, 168, 104, '#5a0f07') + E(200, 300, 160, 92, w) + E(222, 306, 90, 34, m) + E(222, 308, 62, 22, w) + S('M204 310Q190 262 206 226M206 226l-20 -18M206 226l-3 -26M206 226l16 -22M206 226l25 -8', d, 13) + S('M88 292q20 -10 40 0M290 260q20 -10 40 0M280 350q18 -8 36 0', m, 6) + P('M0 440h400v160H0z', w)]
