// SCP-3125: the drawing of its cover in the archive.
import { P, R, S, G } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// sheets taped to a window, with strokes that meet from one to the next: no eye, no body, because the file gives it none
export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  P('M0 0h400v440H0z', d) + R(44, 40, 312, 400, m) + S('M200 40V440M44 236H356', d, 10) + G('rotate(-4 150 160)', R(66, 74, 176, 150, l) + S('M66 196L138 158L242 176M138 158L112 104L84 90M112 104L150 82M190 167L214 112L198 84M214 112L240 100', d, 7) + R(130, 62, 48, 24, a)) + G('rotate(5 270 220)', R(196, 186, 150, 170, l) + S('M196 226L262 252L346 214M262 252L252 316L214 350M252 316L296 352M300 234L322 288L340 296', d, 7) + R(248, 174, 48, 24, a)) + G('rotate(-9 130 330)', R(62, 262, 140, 122, l) + S('M62 330L118 312L202 336M118 312L104 272M118 312L140 372', d, 7) + R(108, 250, 48, 24, a)) + S('M44 40H356V440M44 40V440', w, 12)]
