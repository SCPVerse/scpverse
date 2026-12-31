// SCP-3008: the drawing of its cover in the archive.
import { P, X, R, G, S, B, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ w, d, l, a, m }) =>
  P('M0 0h400v60L226 214h-52L0 60z', d) + X(5, (i) => R(174 - i * i * 7 - i * 6, 200 - i * 34 - i * i * 3, 52 + (i * i * 7 + i * 6) * 2, 4 + i * 2.6, l)) + P('M0 440V60L174 214v28z', '#8a5a0c') + P('M400 440V60L226 214v28z', '#8a5a0c') +
  P('M0 440L174 242h52L400 440z', l) + X(4, (i) => { const x = [0, 62, 108, 146][i], k = [1, 0.68, 0.44, 0.24][i]; const y = 60 + x * 0.885, z = 440 - x * 1.138; const f = (u: number) => y + (z - y) * u; const bx = (dx: number, u: number, h: number, c: string) => P(`M${x + dx} ${f(u)}l${40 * k} ${(0.5 - u) * 60 * k}v${h * k}l${-40 * k} ${(u - 0.3) * 40 * k}z`, c)
    return [0, 1].map((s) => G(s ? 'translate(400 0) scale(-1 1)' : '', S(`M${x} ${y}V${z}`, d, 11 * k + 2) + bx(8 * k, 0.12, 60, a) + bx(8 * k, 0.4, 56, s ? l : w) + bx(8 * k, 0.7, 60, s ? a : l))).join('') }) +
  B('M0 150L174 226M0 268L174 232M400 150L226 226M400 268L226 232', d, 7) + C(200, 236, 7, d) + P('M190 278v-26q0 -8 10 -8t10 8v26z', d) + P('M190 278h20l70 162H140z', m)]
