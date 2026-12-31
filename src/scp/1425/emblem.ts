// SCP-1425: the drawing of its cover in the archive.
import { P, X, C, G, R, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const stars = (k: number, f: string, h = 400) => X(k, (i) => C((i * i * 37 + i * 91 + 23) % 400, 12 + ((i * i * 29 + i * 67) % h), 1.8 + (i % 3) * 1.3, f))

export const emblem: Emblem = ['w', 'l', ({ d, l, a }) =>
  P('M0 0h400v440H0z', '#141c3a') + stars(26, l, 420) + G('rotate(-8 200 230)', P('M86 60H296V404H86z', '#d9543a') + R(86, 60, 26, 344, '#a83a26') + P('M296 72l16 8v328H100l-14 -4H296z', l) + P('M206 116L228 182H298L242 224L262 292L206 252L150 292L170 224L114 182H184z', a) + C(206, 214, 25, l) + C(206, 214, 11, d) + S('M150 330h112M168 356h76', l, 11)) + S('M330 90l30 -30M348 120l44 -10M300 64l8 -44', a, 8)]
