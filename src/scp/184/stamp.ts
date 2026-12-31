// SCP-184: the ink stamp its cover gets once the file was opened.
import { L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a room inside a shoebox', 'uma sala dentro da caixa de sapato'], L('M20 34h110v82H20z', 6) + L('M20 34l24 18M130 34l-24 18M20 116l24-16M130 116l-24-16M44 52h62v48H44z', 4) + F('M52 74q0-8 6-8h8q6 0 6 8v8h10v14h-5v-6H57v6h-5z') + L('M94 98V70', 4) + F('M87 72l4-12h6l4 12z')]
