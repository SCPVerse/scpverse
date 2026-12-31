// SCP-3003: the drawing of its cover in the archive.
import { P, X, C, G, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const star = (k: number, f: string, h = 420) => X(k, (i) => C((i * i * 37 + i * 91 + 23) % 400, 12 + ((i * i * 29 + i * 67) % h), 1.8 + (i % 3) * 1.3, f))

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  P('M0 0h400v440H0z', d) + star(26, l) + C(200, 236, 158, '#2f7f8a') + P('M90 150Q150 110 190 150Q220 190 170 214Q140 260 100 236Q50 210 90 150zM240 250Q310 220 340 270Q320 340 262 356Q220 320 240 250zM240 96Q290 100 316 140Q280 160 250 136z', '#8fbf7a') + X(22, (i) => C(100 + ((i * 47) % 200), 150 + ((i * 71) % 180), 3.4, a)) + P('M200 78A158 158 0 0 1 200 394Q300 236 200 78z', d).replace('/>', ' opacity=".35"/>') + G('translate(94 330)', P('M-74 -50H60q14 0 14 14V26q0 14 -14 14H20L-6 66V40H-74q-14 0 -14 -14V-36q0 -14 14 -14z', l) + S('M-50 -14h90M-50 12h60', w, 11)) + P('M0 440h400v160H0z', w)]
