// SCP-1440: the drawing of its cover in the archive.
import { P, C, G, S, X, R } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + C(300, 96, 50, a) + P('M0 200Q130 150 400 210V440H0z', '#5e150b') + P('M170 440Q220 330 200 270Q190 226 230 196L240 196Q214 236 236 276Q270 340 250 440z', '#d98a5a') + G('translate(236 172) scale(.62)', C(0, -36, 13, d) + P('M-22 -42h44l-8 -8q-2 -18 -14 -18t-14 18zM-20 40Q-24 -20 0 -22Q24 -20 22 40z', d) + S('M20 -6L34 40', d, 5)) + X(5, (i) => G(`translate(200 470) rotate(${-44 + i * 22})`, R(-42, -236, 84, 128, i % 2 ? '#efe0ba' : l, 9) + S('M-42 -236l0 0', d, 1) + (i % 2 ? P('M0 -196q-30 26 -12 40q8 4 12 -4q4 8 12 4q18 -14 -12 -40z', d) : P('M0 -150l-22 -24q-8 -18 8 -22q10 0 14 12q4 -12 14 -12q16 4 8 22z', w)) + S('M-30 -222v12M30 -132v12', d, 7))) + P('M0 440h400v160H0z', w)]
