// SCP-033: the ink stamp its cover gets once the file was opened.
import { P, F, W, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['r', ['a sheet with no square corner', 'uma folha sem nenhum canto reto'], P('M38 34l70-10 4 22-4 14 12 56-24 2-16 6-52-12 6-30-6-12z', 6) + F('M108 24l3 28-31-24z') + F('M28 112l5-26 24 32z') + W('M100 32l4 9', 3) + L('M52 58l40-5M54 74l38-3M56 90l28 2', 4)]
