// SCP-3309: the drawing of its cover in the archive.
import { P, G, X, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + G('rotate(4 200 220)', P('M70 40H330V250L300 262L306 290L270 286L262 318L226 306L210 340L176 322L150 348L128 320L70 336z', l) + X(7, (i) => (i > 4 ? '' : R(98, 74 + i * 32, 204 - ((i * 61) % 90), 14, i === 1 ? a : d)))) + X(34, (i) => G(`translate(${60 + ((i * 71) % 280)} ${322 + ((i * 43) % 118)}) rotate(${i * 33})`, R(-(13 - i * 0.28) / 2, -(13 - i * 0.28) / 2, 13 - i * 0.28, 13 - i * 0.28, i % 5 ? l : d)))]
