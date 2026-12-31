// SCP-1609: the drawing of its cover in the archive.
import { P, S, X, G, R, E, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ d, l, a, m }) =>
  P('M0 0h400v440H0z', '#8fb0a0') + S('M136 60V300M264 60V300M136 74H264M136 114H264M136 154H264M120 206H280M128 206V330M272 206V330', l, 13, 'stroke-dasharray="3 22"') + P('M0 372Q200 300 400 372V440H0z', '#5a3412') + X(38, (i) => { const x = (i * 61) % 400, y = 398 - Math.sin((x / 400) * 3.14) * 62 + ((i * 29) % 70); return G(`translate(${x} ${Math.round(y)}) rotate(${(i * 47) % 180})`, R(-17, -5, 34, 10, [m, '#7a4a1c', '#a8682a'][i % 3])) }) + X(3, (i) => G(`translate(${[78, 326, 214][i]} ${[340, 330, 320][i]})`, S('M0 0V-62', '#2f6b3a', 8) + X(6, (k) => G(`translate(0 -72) rotate(${k * 60})`, E(0, -18, 11, 17, [a, l, a][i]))) + C(0, -72, 10, d))) + P('M0 440h400v160H0z', '#eba823')]
