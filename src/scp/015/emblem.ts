// SCP-015: the drawing of its cover in the archive.
import { P, X, S, R, G, O, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', d) + X(3, (z) => [S('M-10 60H120V200H290V-10M60 450V300H330V410H410M210 -10V100H410', '#4d4333', 50), S('M-10 340H150V130H410M90 -10V250H240V450', a, 40) + S('M-10 340H150V130H410M90 -10V250H240V450', '#ea7a5c', 9), S('M330 -10V240H40V450M410 300H200V-10', l, 34) + S('M330 -10V240H40V450M410 300H200V-10', '#fffaf0', 7)][z]) + X(6, (i) => { const x = [150, 330, 40, 240, 200, 330][i], y = [340, 90, 380, 390, 60, 130][i]; return i === 0 || i === 5 ? '' : R(x - 26, y - 9, 52, 18, m, 5) }) + G('translate(268 240)', O(0, 0, 32, m, 13) + S('M-32 0h64M0 -32v64', m, 9) + C(0, 0, 9, d)) + P('M0 440h400v160H0z', w)]
