// SCP-018: the ink stamp its cover gets once the file was opened.
import { D, W, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a ball that bounces too high', 'uma bola que quica alto demais'], D(106, 40, 17) + W('M98 34q4-5 9-5', 4) + '<path d="M20 118q6-36 16-36t14 36q8-66 22-66t18 62" stroke-width="5" stroke-dasharray="8 8"/>' + L('M16 124h118', 7) + L('M132 24v90M122 40h10M122 64h10M122 88h10', 4)]
