// SCP-507: the drawing of its cover in the archive.
import { P, C, X, G, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  P('M0 0H236L164 440H0z', '#e2944a') + C(74, 100, 40, l) + P('M0 330Q90 290 182 330L164 440H0z', '#b5652a') + P('M236 0H400V440H164z', '#2a2f5a') + X(9, (i) => C(270 + ((i * 47) % 120), 20 + ((i * 71) % 180), 3, l)) + P('M186 330L230 260L270 320L320 230L400 330V440H164z', '#454c86') + G('translate(196 160)', C(0, 0, 38, l) + P('M-40 -8Q-40 -48 0 -46Q40 -46 40 -6Q20 -26 -6 -22Q-30 -20 -40 -8z', d) + P('M-62 230V104Q-62 52 0 50Q62 52 62 104V230z', w) + P('M-16 50L0 86L16 50z', l) + S('M-58 110Q-90 150 -112 116M58 110Q96 146 96 196', w, 24) + C(-114, 112, 13, l) + S('M-14 14q14 -6 26 2', d, 6) + C(-12, -2, 4, d) + C(14, -2, 4, d)) + S('M236 0L164 440', a, 9, 'stroke-dasharray="26 18"') + P('M0 440h400v160H0z', w)]
