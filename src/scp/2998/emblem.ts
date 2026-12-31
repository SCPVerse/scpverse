// SCP-2998: the drawing of its cover in the archive.
import { X, C, O, S, P, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

const star = (k: number, f: string, h = 420) => X(k, (i) => C((i * i * 37 + i * 91 + 23) % 400, 12 + ((i * i * 29 + i * 67) % h), 1.8 + (i % 3) * 1.3, f))

export const emblem: Emblem = ['d', 'w', ({ w, d, l, a }) =>
  star(30, l) + O(200, 470, 170, '#4d3d14', 5) + O(200, 470, 260, '#4d3d14', 5) + O(200, 470, 360, '#4d3d14', 5) + O(200, 470, 450, '#4d3d14', 5) + C(330, 246, 19, a) + C(72, 240, 13, w) + C(200, 110, 26, '#c98413') + S('M156 124L246 96', l, 5) + P('M120 440L190 316L212 316L282 440z', '#6b5a2c') + G('translate(204 300) rotate(-30)', P('M-112 -6A112 112 0 0 0 112 -6z', l) + P('M0 -6H112A112 112 0 0 1 0 106z', '#d9c391') + S('M0 0V-76', l, 8) + C(0, -84, 13, a)) + S('M96 172a60 60 0 0 1 60 -44M72 146a90 90 0 0 1 80 -54', a, 9) + P('M0 440h400v160H0z', d)]
