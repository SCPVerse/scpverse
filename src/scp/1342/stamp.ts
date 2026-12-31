// SCP-1342: the ink stamp its cover gets once the file was opened.
import { C, D, H, W } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the golden record', 'o disco dourado'], C(75, 75, 50, 6) + C(75, 75, 39, 4) + C(75, 75, 29, 4) + D(75, 75, 18) + H(75, 75, 5) + W('M75 62v-2M86 68l2-1M86 82l2 1M75 88v2M64 82l-2 1M64 68l-2-1', 4)]
