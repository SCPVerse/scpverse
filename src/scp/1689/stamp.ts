// SCP-1689: the ink stamp its cover gets once the file was opened.
import { P, F, L, H } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['o', ['the sack of potatoes', 'o saco de batatas'], P('M62 48q-44 26-36 66 6 10 49 10t49-10q8-40-36-66z', 6) + F('M52 24l12 6 11-8 11 8 12-6-12 26H64z') + L('M58 50h34', 7) + F('M58 84q8-12 20-6t6 18q-10 10-22 4t-4-16z') + H(68, 86, 2.5) + H(76, 92, 2.5) + L('M44 74l-6 16M108 78l6 16', 4)]
