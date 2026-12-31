// SCP-1440: the ink stamp its cover gets once the file was opened.
import { P, F, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['r', ['three cards on the table', 'três cartas na mesa'], '<g transform="rotate(-20 75 120)">' + P('M50 40h42v62H50z') + '</g>' + '<g transform="rotate(20 75 120)">' + P('M58 40h42v62H58z') + '</g>' + P('M52 34h46v68H52z', 6) + F('M75 48q14 14 16 22 0 11-11 9l3 10H67l3-10q-11 2-11-9 2-8 16-22z') + L('M26 122h98', 6)]
