// SCP-7179: the drawing of its cover in the archive.
import { P, X, G, C, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, m }) =>
  P('M0 0h400v440H0z', '#f6c86a') + X(12, (i) => G(`rotate(${i * 30 + 8} 130 150)`, P('M122 -80h16l10 150h-36z', '#fbe0a0'))) + C(130, 150, 62, '#fff1cf') + P('M0 290H400V440H0z', '#2f9a8a') + S('M0 320h70M110 312h60M250 330h90M20 408h90M300 400h80', '#7fd0c0', 7) + P('M70 392Q210 296 372 392Q220 430 70 392z', '#f0dcae') + S('M250 372Q276 260 242 150', '#7a4a1c', 18) + X(6, (i) => G(`translate(240 150) rotate(${[-170, -130, -80, -30, 12, 50][i]})`, P('M0 -8Q60 -54 128 6Q70 -8 0 10z', i % 2 ? d : m))) + C(232, 166, 12, '#5a3412') + C(252, 168, 12, '#5a3412') + S('M150 378V312', d, 7) + P('M98 330Q106 288 150 286Q194 288 202 330z', '#c4452e') + P('M132 330Q134 292 150 286Q166 292 168 330z', '#fff1cf')]
