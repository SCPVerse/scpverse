// SCP-1025: the drawing of its cover in the archive.
import { C, G, P, R, S, X } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  C(200, 220, 184, m) + G('rotate(6 200 230)', P('M82 60H300V400H82z', '#d9c391') + P('M96 380H312V404H96z', l) + R(82, 48, 218, 336, '#e9dcb0') + R(82, 48, 34, 336, '#b8a26a') + S('M134 70H282V362H134z', '#b8a26a', 5) + S('M176 110q-6 60 32 60t32 -60', d, 9) + S('M208 170v46q0 34 32 34t32 -30', d, 9) + C(272, 210, 17, a) + C(272, 210, 7, d) + X(5, (i) => G(`translate(${[164, 196, 236, 166, 214][i]} ${[290, 326, 296, 336, 278][i]})`, C(0, 0, 11, '#b04a34') + X(6, (k) => G(`rotate(${k * 60})`, S('M0 -13v-7', '#b04a34', 4))))))]
