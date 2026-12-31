// SCP-2264: the drawing of its cover in the archive.
import { P, G, X, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const mask = (x: number, y: number, k: number, f: string, e: string, up: boolean) => G(`translate(${x} ${y}) scale(${k})`, P('M-60 -76Q0 -96 60 -76Q70 30 0 92Q-70 30 -60 -76z', f) + P(up ? 'M-42 -28Q-24 -52 -8 -26Q-26 -20 -42 -28zM42 -28Q24 -52 8 -26Q26 -20 42 -28z' : 'M-42 -36Q-26 -14 -8 -26Q-22 -44 -42 -36zM42 -36Q26 -14 8 -26Q22 -44 42 -36z', e) + P(up ? 'M-34 16Q0 32 34 16Q26 58 0 60Q-26 58 -34 16z' : 'M-30 50Q0 4 30 50Q0 32 -30 50z', e))

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  P('M0 0h400v440H0z', m) + P('M40 440V190Q40 30 200 30Q360 30 360 190V440z', '#4c4a44') + P('M66 440V194Q66 58 200 58Q334 58 334 194V440z', d) + mask(134, 164, 0.72, l, d, true) + mask(266, 164, 0.72, '#33302c', l, false) + mask(134, 318, 0.72, a, d, false) + mask(266, 318, 0.72, '#c4452e', l, true) + X(9, (i) => C(200 + Math.cos(Math.PI * (1 + i / 8)) * 148, 190 + Math.sin(Math.PI * (1 + i / 8)) * 146, 5.5, a)) + C(53, 260, 5.5, a) + C(347, 260, 5.5, a) + C(53, 330, 5.5, a) + C(347, 330, 5.5, a)]
