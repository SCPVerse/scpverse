// SCP-1000: the drawing of its cover in the archive.
import { P, X, E, C, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const pine = (x: number, y: number, k: number, f: string) => P(`M${x} ${y - 150 * k}l${44 * k} ${62 * k}h${-18 * k}l${36 * k} ${54 * k}h${-52 * k}v${34 * k}h${-20 * k}v${-34 * k}h${-52 * k}l${36 * k} ${-54 * k}h${-18 * k}z`, f)

export const emblem: Emblem = ['w', 'l', ({ w, d, l, m }) =>
  P('M128 420Q86 350 104 250Q118 158 198 156Q278 158 292 250Q306 350 270 420Q246 440 200 440Q154 440 128 420z', d) + X(5, (i) => E([98, 142, 200, 260, 304][i], [140, 100, 86, 102, 142][i], [22, 27, 33, 26, 20][i], [28, 34, 42, 33, 26][i], d)) + pine(150, 330, 0.72, m) + pine(248, 340, 0.88, m) + pine(196, 372, 1.04, w) + P('M122 392Q200 350 280 392Q250 432 200 432Q150 432 122 392z', l) + C(240, 206, 17, l) + G('translate(212 366) scale(.8)', P('M-10 -52a13 13 0 0 1 24 0q10 4 13 22l8 34l-9 3l-8 -20l-2 22l12 34h-13l-14 -30l-12 30h-13l10 -44l-2 -18l-12 18l-9 -4q8 -40 27 -47z', d))]
