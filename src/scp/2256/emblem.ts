// SCP-2256: the drawing of its cover in the archive.
import { P, C, X, G, S, E } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, m }) =>
  P('M0 0h400v440H0z', '#f1cf83') + C(312, 90, 34, l) + X(3, (i) => G(`translate(${[92, 220, 330][i]} 0) scale(${[1, 0.8, 0.6][i]} ${[1, 0.95, 0.9][i]})`, S('M0 90Q-30 240 -40 400M8 90Q20 240 26 400M-6 96Q-10 260 -8 400M14 90Q46 220 62 400', [d, '#7a5a1c', '#b58a35'][i], 9) + E(4, 72, 27, 38, [d, '#7a5a1c', '#b58a35'][i]) + S('M8 40Q30 0 62 6', [d, '#7a5a1c', '#b58a35'][i], 9))) + P('M0 356H400V440H0z', m) + S('M0 356H400', l, 6) + S('M30 386h60M130 400h50M230 384h70M330 408h50M60 424h70', '#eebb55', 6) + G('translate(270 376)', P('M-26 0H26L18 14H-18z', d) + P('M0 -30V-4H20z', l))]
