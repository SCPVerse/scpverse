// SCP-914: the ink stamp its cover gets once the file was opened.
import { C, R, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the machine’s gears', 'as engrenagens da máquina'], C(64, 64, 21, 7) + R(64, 64, 24, 34, 8, 10) + D(64, 64, 7) + C(103, 100, 11, 6) + R(103, 100, 13, 21, 7, 7, 0.2)]
