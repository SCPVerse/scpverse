// SCP-105: the drawing of its cover in the archive.
import { C, G, R, P, E, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ l, a, m }) =>
  C(200, 200, 190, m) + G('rotate(-7 200 230)', R(62, 40, 276, 340, l) + R(84, 62, 232, 232, '#7fb8c4') + P('M84 230L150 150L204 210L252 166L316 236V294H84z', '#3a7f8f') + C(262, 108, 25, a) + E(202, 262, 66, 17, '#2b5a66')) + P('M166 440Q176 330 170 270L186 214Q194 200 202 214L200 246L212 202Q220 190 228 204L222 246L238 212Q248 204 252 216L240 262Q262 330 266 440z', '#c98a5e') + P('M156 440L160 372H268L276 440z', '#d9543a') + S('M172 280Q150 250 156 230', '#c98a5e', 17)]
