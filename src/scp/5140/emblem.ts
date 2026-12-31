// SCP-5140: the drawing of its cover in the archive.
import { P, C, S, X, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  P('M0 0h400v440H0z', '#8fb0c4') + C(82, 90, 34, l) + P('M-20 440L210 46L420 440z', '#3f566a') + P('M210 46L270 150L236 180L250 226L196 200L160 236L150 190L120 200z', l) + P('M210 46L420 440H250L262 300L236 180L270 150z', '#2b3d4e') + P('M210 46L270 150L236 180L240 120z', '#d6dfe4') + S('M60 440L110 392L96 350L150 320L140 280L188 250', a, 5, 'stroke-dasharray="12 9"') + X(5, (i) => G(`translate(${[72, 100, 122, 146, 186][i]} ${[400, 356, 314, 280, 228][i]}) scale(${0.9 - i * 0.09})`, C(0, 0, 9, w) + P('M-13 36V20a13 13 0 0 1 26 0v16z', w))) + S('M210 46V6', d, 5) + P('M212 6l34 11l-34 11z', a) + S('M300 70h70M320 94h60M20 170h60M10 194h40', l, 6) + P('M0 440h400v160H0z', w)]
