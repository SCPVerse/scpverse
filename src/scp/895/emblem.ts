// SCP-895: the drawing of its cover in the archive.
import { P, S, G, E, C, lines } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// the coffin is empty: only the picture says otherwise
export const emblem: Emblem = ['w', 'd', ({ w, d, l, a, m }) =>
  P('M200 44L292 122L256 430H144L108 122z', d) + P('M200 76L262 130L232 402H168L138 130z', m) + S('M200 112v50M180 132h40', d, 10) + P('M0 176h400v44H0zM0 262h400v30H0z', w) + G('translate(34 0)', P('M112 176h178l-6 44H116z', d) + P('M143 176h115l-5 44H148z', l) + E(180, 200, 15, 11, a) + E(222, 200, 15, 11, a)) + G('translate(-30 0)', P('M122 262h155l-3 30H126z', d) + P('M153 262h94l-3 30h-88z', m)) +
  S('M26 84V32H78M322 32H374V84M374 372V424H322M78 424H26V372', a, 12) + C(58, 64, 9, a) + lines(0, 180, 400, 36, 9, 2.5, d) + lines(0, 268, 400, 18, 9, 2, d)]
