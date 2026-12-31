// SCP-093: the ink stamp its cover gets once the file was opened.
import { C, D, R } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the red disc', 'o disco vermelho'], C(75, 75, 47, 6) + C(75, 75, 27) + D(75, 75, 9) + R(75, 75, 10, 26, 6) + R(75, 75, 34, 41, 14)]
