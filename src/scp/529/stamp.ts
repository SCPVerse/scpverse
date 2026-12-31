// SCP-529: the ink stamp its cover gets once the file was opened.
import { F, H, W, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the front half of a grey cat', 'a metade da frente de uma gata cinza'], F('M34 34l12 10q8-3 16 0l12-10 2 26q18-4 40 2 6 16 0 34-20 4-32 2l0 22q2 8-10 6H60q-8-2-4-8l2-20q-6-8-4-20-20-2-22-20z') + H(46, 58, 4) + H(62, 58, 4) + W('M50 68l4 3 4-3', 3) + W('M84 64l-2 14M96 64l-2 14M108 66l-2 14', 5) + L('M14 62l10 2M14 74l10-2', 4)]
