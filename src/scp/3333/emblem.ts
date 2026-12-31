// SCP-3333: the drawing of its cover in the archive.
import { C, X, G, S, R, P } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  C(300, 90, 40, a) + X(3, (i) => { const k = [1, 0.62, 0.39][i], y = [440, 250, 132][i]; return G(`translate(${[200, 200, 200][i]} ${y}) scale(${k})`, S('M-96 0L-60 -134M96 0L60 -134M-88 -30L68 -104M88 -30L-68 -104', d, 13) + R(-86, -152, 172, 20, d) + R(-72, -226, 144, 74, l) + R(-58, -212, 32, 42, i ? a : d) + R(-16, -212, 32, 42, a) + R(26, -212, 32, 42, i ? a : d) + P('M-98 -226L-56 -262H56L98 -226z', d) + R(-18, -286, 36, 26, '#5a4642')) }) + P('M0 440L40 320L74 440L110 350L142 440zM400 440L356 310L320 440L290 360L262 440z', m) + P('M0 440h400v160H0z', w)]
