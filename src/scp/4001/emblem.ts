// SCP-4001: the drawing of its cover in the archive.
import { P, X, E, G, R, S, man } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', d) + X(6, (i) => { const k = 0.7 ** i; const rx = 236 * k, ry = 200 * k; return E(200, 230, rx, ry, i % 2 ? '#5a3a1c' : '#3a2614') + `<ellipse cx="200" cy="230" rx="${(rx * 0.92).toFixed(0)}" ry="${(ry * 0.9).toFixed(0)}" fill="none" stroke="${[l, w, '#d9a25a', '#8f5a2c', m, '#5a3a1c'][i]}" stroke-width="${(40 * k).toFixed(0)}" stroke-dasharray="${(13 * k).toFixed(1)} ${(4 * k).toFixed(1)}"/>` }) + E(200, 230, 30, 25, d) + G('translate(284 116) rotate(28)', R(-15, -34, 30, 68, a, 3) + S('M-6 -20h12M-6 20h12', d, 4)) + S('M250 90l-14 -12M308 70l4 -18M330 112l18 -4', a, 6) + man(200, 218, 6, a) + P('M0 440h400v160H0z', m)]
