// SCP-871: the ink stamp its cover gets once the file was opened.
import { F, W, L, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['today’s cake', 'o bolo de hoje'], F('M34 70h82v34q0 10-41 10t-41-10z') + W('M34 78q7 12 14 0t14 0 14 0 14 0 14 0 12-2', 5) + L('M22 116q53 14 106 0', 6) + D(46, 56, 7) + D(65, 56, 7) + D(85, 56, 7) + D(104, 56, 7) + L('M46 50q2-10 8-14M65 50q2-10 8-14M85 50q2-10 8-14M104 50q2-10 8-14', 4)]
