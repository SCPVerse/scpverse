// SCP-131: the ink stamp its cover gets once the file was opened.
import { L, C, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['o', ['an eye on a wheel', 'um olho em cima de uma roda'], L('M75 18q30 26 30 48a30 30 0 0 1-60 0q0-22 30-48z', 6) + C(75, 65, 17) + D(75, 65, 9) + C(75, 113, 14, 6) + D(75, 113, 5) + L('M22 96h18M16 110h26M112 96h16', 4)]
