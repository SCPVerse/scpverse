// SCP-1370: the ink stamp its cover gets once the file was opened.
import { P, L, D, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the little robot, very angry', 'o robozinho, muito bravo'], P('M36 44h78v54H36z', 6) + L('M50 44L40 26M100 44l10-18M60 98v12h30V98', 6) + D(40, 25, 6) + D(110, 25, 6) + F('M48 54l22 8v8H50zM102 54l-22 8v8h20z') + L('M48 86l9-7 9 7 9-7 9 7 9-7 9 7') + L('M44 122h62', 7)]
