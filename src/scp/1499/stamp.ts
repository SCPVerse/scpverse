// SCP-1499: the ink stamp its cover gets once the file was opened.
import { P, C, L, F, H, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['w', ['the old gas mask', 'a velha máscara de gás'], P('M75 24q37 0 39 40 0 24-20 36H56Q36 88 36 64q2-40 39-40z', 6) + C(57, 62, 12, 6) + C(93, 62, 12, 6) + L('M50 66l12-10M86 66l12-10', 4) + F('M75 74l10 14H65z') + C(75, 104, 17, 6) + H(75, 104, 14) + D(75, 104, 4) + D(66, 104, 3) + D(84, 104, 3) + D(75, 95, 3) + D(75, 113, 3) + L('M37 50L24 42M113 50l13-8M36 76l-12 4M114 76l12 4', 6)]
