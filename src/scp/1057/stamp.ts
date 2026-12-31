// SCP-1057: the ink stamp its cover gets once the file was opened.
import { L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['an empty tank that has its dinner', 'um tanque vazio que janta'], L('M20 34v90h110V34M20 52q9-8 18 0t18 0 18 0 18 0 18 0 20 0', 6) + '<path d="M34 92q22-20 48-18l8-14 6 16 14 10 14-10-2 16 2 14-14-8q-40 20-76-6z" stroke-width="5" stroke-dasharray="7 8"/>' + L('M62 20v18') + F('M52 34q12-8 20 0 4 10-8 12-14 0-12-12z') + L('M30 124q-6-12 2-20M112 124q8-10 2-18', 4)]
