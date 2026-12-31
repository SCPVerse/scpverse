// SCP-3740: the ink stamp its cover gets once the file was opened.
import { F, W, H, D, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['w', ['the horned crown of the wind god', 'a coroa de chifres do deus do vento'], F('M40 72l70 0-5 34H45z') + F('M42 70Q22 60 26 32q10 20 30 22l6 16zM108 70q20-10 16-38-10 20-30 22l-6 16zM62 70l13-34 13 34z') + W('M50 88h0M63 88h0M87 88h0M100 88h0', 8) + H(75, 88, 7) + D(75, 32, 7) + L('M46 116h58', 6)]
