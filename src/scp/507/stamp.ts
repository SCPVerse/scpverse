// SCP-507: the ink stamp its cover gets once the file was opened.
import { P, F, D, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['h', ['the strap across his chest', 'a cinta atravessada no peito dele'], P('M24 124q2-40 34-42h34q32 2 34 42z', 6) + F('M37 88l12-6 62 42H92z') + P('M75 26q20 0 20 24 0 26-20 26T55 50q0-24 20-24z', 6) + F('M52 48q0-26 24-26t22 26q-6-12-18-12-18 0-28 12z') + D(68, 54, 3.5) + D(83, 54, 3.5) + L('M69 64q6 4 12 0', 4)]
