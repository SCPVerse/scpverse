// SCP-500: the drawing of its cover in the archive.
import { C, G, R, S, X, P } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const pill = (x: number, y: number, r: number, f: string, g: string) => G(`translate(${x} ${y}) rotate(${r})`, R(-34, -16, 68, 32, f, 16) + P('M0 -16h18a16 16 0 0 1 0 32H0z', g) + S('M-20 -6h12', '#fff8ea', 5))

export const emblem: Emblem = ['w', 'l', ({ l, m }) =>
  C(200, 200, 176, m) + G('rotate(-24 150 180)', R(84, 60, 140, 190, l, 12) + R(74, 34, 160, 46, '#cfd6d8', 8) + S('M96 38v38M116 38v38M136 38v38M156 38v38M176 38v38M196 38v38M214 38v38', '#8fa0a6', 5) + R(84, 122, 140, 86, '#d9432c') + S('M154 138v54M127 165h54', l, 17)) + X(11, (i) => pill([256, 300, 344, 236, 288, 338, 210, 262, 314, 362, 180][i], [276, 312, 356, 330, 372, 408, 384, 418, 262, 300, 430][i], (i * 53) % 180, '#e0563f', '#b8321f'))]
