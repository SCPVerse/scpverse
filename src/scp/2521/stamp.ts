// SCP-2521: the ink stamp its cover gets once the file was opened.
import { P, D, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a picture, and no words', 'um desenho, sem palavras'], P('M24 30h102v62H84L62 120V92H24z', 6) + D(46, 61, 7) + D(66, 61, 7) + D(86, 61, 7) + D(106, 61, 7) + L('M26 116L126 20', 9)]
