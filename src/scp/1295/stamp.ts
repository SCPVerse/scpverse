// SCP-1295: the ink stamp its cover gets once the file was opened.
import { P, F, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['o', ['the coffee pot at the diner', 'o bule de café da lanchonete'], P('M50 38h42l12 58q0 14-14 14H52q-14 0-14-14z', 6) + F('M46 68h50l6 28q0 10-10 10H52q-10 0-10-10z') + F('M46 26h50v13H46z') + L('M98 48h16q8 0 7 10l-3 24q-2 8-12 8M50 38L36 30', 6)]
