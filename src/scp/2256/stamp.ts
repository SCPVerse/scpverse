// SCP-2256: the ink stamp its cover gets once the file was opened.
import { F, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['legs a kilometre tall over the sea', 'pernas de um quilômetro sobre o mar'], F('M60 34q16-14 38-6 20 0 26-10-2 20-24 24l-32 4z') + L('M68 40l-8 34 6 46M78 42l4 32-6 46M90 42l-4 32 8 46M98 40l8 34-4 46', 4) + L('M16 122q10-8 20 0t20 0 20 0 20 0 20 0 18-2', 6) + F('M28 114l4-12h12l4 12z') + L('M38 102V92', 4)]
