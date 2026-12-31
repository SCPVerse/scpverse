// SCP-109: the ink stamp its cover gets once the file was opened.
import { F, D, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['h', ['the canteen that never empties', 'o cantil que nunca esvazia'], '<g transform="rotate(62 66 72)">' + F('M57 24h18v16H57zM54 14h24v8H54z') + D(66, 72, 35) + '<circle cx="66" cy="72" r="24" class="inkst-w" stroke-width="4"/>' + '</g>' + L('M38 48Q50 20 84 38M46 104q14 18 36 0', 4) + F('M124 62q10 16 4 24-8 6-12-2 0-10 8-22zM116 94q8 12 2 20-8 4-10-4 0-8 8-16z')]
