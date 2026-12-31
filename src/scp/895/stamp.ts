// SCP-895: the ink stamp its cover gets once the file was opened.
import { P, L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['t', ['the closed coffin and a candle', 'o caixão fechado e uma vela'], P('M46 24h28l16 28-12 72H42L30 52z', 6) + L('M50 34h20l10 20-10 60H50L40 54z', 4) + L('M112 122V68M100 124h24', 6) + F('M112 30q12 16 6 26-6 6-12 0-6-10 6-26z')]
