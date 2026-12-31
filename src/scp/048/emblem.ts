// SCP-048: the drawing of its cover in the archive.
import { R, X, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// whatever is filed here gets lost
export const emblem: Emblem = ['w', 'l', ({ w, d, l, m }) =>
  R(30, 26, 340, 400, d) + X(9, (i) => R(44 + (i % 3) * 106, 40 + Math.floor(i / 3) * 126, 98, 118, i === 4 ? '#0b171b' : m)) + X(9, (i) => (i === 4 ? '' : X(4, (k) => R(52 + (i % 3) * 106 + k * 21, 66 + Math.floor(i / 3) * 126 + ((k * i) % 3) * 9, 17, 92 - ((k * i) % 3) * 9, [l, w, '#b9875a', '#8fb0a8'][(k + i) % 4])))) + S('M150 166Q190 200 246 168M150 166Q170 230 152 282M150 166L212 250M176 184Q186 212 166 226M200 186Q212 230 170 254', l, 3) + C(214, 254, 8, l) + S('M206 254l-12 -8M206 258l-12 6M222 254l12 -8M222 258l12 6', l, 3),
  ({ l, a }) => `<text x="24" y="566" font-family="Archivo,sans-serif" font-weight="800" font-size="184" fill="${l}" textLength="352" lengthAdjust="spacingAndGlyphs">048</text>` + S('M20 530Q200 470 384 474', a, 20)]
