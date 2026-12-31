// SCP-2264: the ink stamp its cover gets once the file was opened.
import { L, P, F, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['a', ['the flask in front of the iron door', 'o frasco na frente da porta de ferro'], L('M34 142V72q0-40 41-40t41 40v70', 6) + P('M67 60h16v24l20 32q2 10-8 10H55q-10 0-8-10l20-32z') + F('M58 102h34l10 16q0 6-6 6H54q-6 0-6-6z') + L('M62 60h26', 6) + D(75, 46, 4) + D(47, 74, 3.5) + D(103, 74, 3.5)]
