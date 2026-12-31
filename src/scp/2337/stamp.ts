// SCP-2337: the ink stamp its cover gets once the file was opened.
import { F, H, D, L, W } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the loud little bird', 'o passarinho barulhento'], F('M52 120q-30-2-32-32l-6-14 18 6q8-6 18-10-2-34 24-36 24 2 22 32 6 48-44 54z') + F('M90 50l18-10-10 16zM92 62l14 10-18-2z') + H(80, 50, 5) + D(81, 50, 2.5) + L('M50 120v9M64 118v11') + W('M34 90q16 14 34 0', 5) + L('M112 44q8 12 0 26M121 36q14 20 0 42', 5)]
