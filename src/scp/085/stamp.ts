// SCP-085: the ink stamp its cover gets once the file was opened.
import { L, D, P, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['p', ['the pencil that drew Cassy a door', 'o lápis que desenhou uma porta para a Cassy'], L('M34 122V44h34v78M26 122h50', 6) + D(60, 86, 4) + P('M110 26l14 10-40 58-16 8 2-18z') + F('M68 102l2-18 14 10z') + L('M102 38l14 10', 4)]
