// SCP-1437: the drawing of its cover in the archive.
import { P, E, S, G, O, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  P('M0 306Q200 280 400 306V600H0z', m) + E(200, 372, 168, 56, '#0d3a27') + E(200, 380, 140, 42, d) + S('M90 330V270M150 312V200M250 312V236M312 330V260M200 306V250', m, 6, 'stroke-dasharray="2 20"') + G('translate(112 200) rotate(-24)', P('M-38 -34H30V34Q30 46 18 46H-26Q-38 46 -38 34z', l) + S('M32 -16q26 0 24 20t-24 18', l, 10) + O(-4, 6, 15, d, 6) + S('M-4 -14v12M-22 18l10 -6M14 18l-10 -6', d, 5)) +
  G('translate(268 116) rotate(16)', P('M-40 -52H24L44 -32V54H-40z', l) + S('M-22 -20h42M-22 2h46M-22 24h30', d, 7) + P('M24 -52v20h20z', '#cdbd95')) + G('translate(312 260) rotate(38)', R(-13, -46, 26, 70, a, 5) + P('M-13 24h26L0 50z', '#f0d9a0') + P('M-5 39h10L0 50z', d)) + G('translate(150 66) rotate(-34)', S('M-26 0h52', a, 12) + O(-36, 0, 16, a, 10) + S('M20 0v16M8 0v12', a, 8)) + G('translate(204 306) rotate(12)', P('M-34 -10Q0 -44 34 -10z', a) + S('M0 -8v26q0 12 -12 12', a, 6))]
