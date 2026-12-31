// SCP-1032: the ink stamp its cover gets once the file was opened.
import { P, F, C, L, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the alarm clock with too many hands', 'o despertador com ponteiros demais'], P('M38 40a16 16 0 0 1 24-18zM112 40a16 16 0 0 0-24-18z') + F('M36 42q-4-22 18-26l8 8zM114 42q4-22-18-26l-8 8z') + C(75, 74, 39, 7) + L('M50 104l-10 18M100 104l10 18', 7) + L('M75 74V46M75 74l20-14M75 74l26 6M75 74l10 24M75 74L58 96M75 74l-26 4M75 74L56 56M75 74l8-22', 4) + D(75, 74, 7)]
