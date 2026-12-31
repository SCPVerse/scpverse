// SCP-055: the drawing of its cover in the archive.
import { lines, P, R, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// whatever stands there was left out of the print
export const emblem: Emblem = ['w', 'l', ({ d, l, m }) =>
  lines(0, 14, 400, 420, 17, 8, m) + P('M120 330h160l22 110H98z', d) + R(104, 318, 192, 22, d) + P('M112 116L286 100L298 306L106 318z', '#efe3c8') + S('M112 116L286 100L298 306L106 318z', l, 5, 'stroke-dasharray="14 13"') + S('M34 440V348M366 440V348', d, 12) + C(34, 342, 13, d) + C(366, 342, 13, d) + S('M34 362Q70 412 112 372M366 362Q330 412 288 372', d, 7),
  ({ l, w }) => `<text x="24" y="566" font-family="Archivo,sans-serif" font-weight="800" font-size="184" fill="${l}" textLength="352" lengthAdjust="spacingAndGlyphs">055</text>` + P('M150 420L262 428L250 600L138 600z', w) + S('M156 446L246 440L242 560L150 568z', l, 5, 'stroke-dasharray="14 13"')]
