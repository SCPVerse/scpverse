// SCP-1296: the ink stamp its cover gets once the file was opened.
import { F, H, W } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['t', ['a llama, delivered', 'uma lhama, entregue'], F('M62 34q-8-16 0-22 8 6 8 20zM76 32q-2-14 8-18 6 10-2 22zM56 40q10-12 28-8 12 4 26 10 10 6 4 14-8 6-26 4-6 2-6 14l2 20q22 2 38 12v18H26q-2-30 22-42 6-24 8-42z') + H(80, 44, 4.5) + W('M104 52h8', 4) + W('M56 66q6 6 12 0t10 0M54 80q8 6 14 0t12 0M46 98q8 7 16 0t16 0 16 2M40 112q8 7 16 0t16 0 16 0 16 0', 5)]
