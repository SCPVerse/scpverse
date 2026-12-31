// SCP-079: the ink stamp its cover gets once the file was opened.
import { L, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the old monitor and its X', 'o monitor velho e o seu X'], L('M24 28h102v82H24z', 6) + L('M36 40h62v58H36z') + L('M52 54l30 30M82 54L52 84', 8) + D(112, 48, 5) + D(112, 64, 5) + L('M108 82h8M108 92h8', 4) + L('M50 122h50', 7)]
