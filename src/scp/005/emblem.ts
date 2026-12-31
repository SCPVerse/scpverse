// SCP-005: the drawing of its cover in the archive.
import { C, P, G, O, S, R, X } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  C(200, 224, 178, d) + P('M160 224a62 62 0 1 1 80 0l34 170H126z', m) + G('rotate(38 200 220)', O(200, 92, 62, a, 25) + C(200, 92, 19, a) + S('M200 30V72M138 92h42M220 92h42', a, 13) + R(180, 148, 40, 24, '#d2922a', 5) + S('M200 160V400', a, 25) + P('M212 330H268V350H252V362H268V392H246V404H212z', a) + S('M193 190V396', '#fbe0a0', 6)) + X(3, (i) => G(`translate(${[62, 338, 344][i]} ${[92, 350, 60][i]})`, S('M0 -20V20M-20 0H20', l, i ? 6 : 8)))]
