// SCP-3001: the ink stamp its cover gets once the file was opened.
import { P, F, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['p', ['a page of the calendar', 'uma folha do calendário'], P('M34 36h82v84H34z', 6) + F('M34 36h82v22H34z') + L('M54 26v18M96 26v18', 6) + L('M62 78q2-12 14-12t13 11q0 8-26 30h28', 7)]
