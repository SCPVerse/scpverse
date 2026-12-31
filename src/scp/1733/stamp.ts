// SCP-1733: the ink stamp its cover gets once the file was opened.
import { L, C } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['r', ['a ball on its way to the hoop', 'uma bola a caminho da cesta'], L('M22 28h58v44H22z') + L('M40 48h22v18H40z', 4) + L('M30 80h44', 7) + L('M34 84l8 38M70 84l-8 38M46 84l12 38M58 84l-12 38M38 104h28', 4) + C(106, 46, 18) + L('M90 40q16 14 33 11M104 29q-6 17 4 34', 4) + L('M112 78q-2 12-10 22', 4)]
