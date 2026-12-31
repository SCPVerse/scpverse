// SCP-330: the drawing of its cover in the archive.
import { R, X, G, P, C, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  R(0, 372, 400, 228, m) + X(17, (i) => { const x = 74 + ((i * 53) % 254), y = 218 - Math.sin(((x - 60) / 280) * 3.1) * (50 + (i % 4) * 14); const f = [a, '#d9543a', l, '#7fc2b0'][i % 4]; return G(`translate(${x} ${Math.round(y)}) rotate(${i * 47})`, P('M-16 0l-22 -14v28zM16 0l22 -14v28z', f) + C(0, 0, 20, f) + S('M-7 -12q8 12 0 24M7 -12q8 12 0 24', d, 3)) }) +
  P('M34 214H366Q360 356 250 372H150Q40 356 34 214z', l) + P('M34 214H366L364 238H36z', '#d9c9a0') + R(124, 262, 152, 74, a, 4) + C(172, 299, 17, d) + C(228, 299, 17, d) + G('translate(92 412) rotate(-14)', P('M-18 0l-24 -15v30zM18 0l24 -15v30z', '#d9543a') + C(0, 0, 22, '#d9543a')) + G('translate(306 410) rotate(18)', P('M-18 0l-24 -15v30zM18 0l24 -15v30z', '#7fc2b0') + C(0, 0, 22, '#7fc2b0'))]
