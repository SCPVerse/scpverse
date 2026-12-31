// SCP-024: the drawing of its cover in the archive.
import { P, X, G, R, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ w, d, l, a }) =>
  P('M0 0h400v440H0z', d) + P('M70 -10L10 440H210zM330 -10L190 440H390z', '#4d3d16') + X(3, (i) => G(`translate(${[78, 200, 322][i]} ${[330, 300, 330][i]})`, R(-46, 0, 92, 120, [a, w, '#3a7f8f'][i], 6) + R(-34, 16, 68, 40, l, 4) + C(0, 80, 15, l) + C(0, 80, 8, d) + (i === 1 ? '' : C(0, -34, 23, '#6b5a34') + P('M-34 0q0 -28 34 -28t34 28z', '#6b5a34')))) + P('M200 60L222 128H294L236 170L258 238L200 196L142 238L164 170L106 128H178z', w) + X(15, (i) => C(16 + i * 26.4, 18, 8, i % 2 ? l : a)) + P('M0 440h400v160H0z', w)]
