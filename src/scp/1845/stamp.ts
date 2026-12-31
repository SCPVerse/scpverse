// SCP-1845: the ink stamp its cover gets once the file was opened.
import { F, H, W } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['w', ['the fox who says he is king', 'a raposa que se diz rei'], F('M42 60l-4-22 22 14h30l22-14-4 22 8 18-26 22-15 22-15-22-26-22zM56 42V20l10 10 9-12 9 12 10-10v22z') + H(60, 74, 5) + H(90, 74, 5) + W('M50 88l18 10M100 88l-18 10', 4)]
