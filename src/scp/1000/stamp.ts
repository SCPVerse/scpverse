// SCP-1000: the ink stamp its cover gets once the file was opened.
import { L, F, P } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the zip on the photograph', 'o zíper na fotografia'], L('M75 74v52', 6) + L('M22 24q48 18 53 50M128 24q-48 18-53 50', 5) + L('M62 82h8M62 94h8M62 106h8M62 118h8M80 88h8M80 100h8M80 112h8M38 40l7-8M52 50l8-8M112 40l-7-8M98 50l-8-8', 5) + F('M66 62h18l4 14H62z') + P('M70 76h10l4 24q-9 8-18 0z', 4)]
