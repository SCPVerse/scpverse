// SCP-066: the ink stamp its cover gets once the file was opened.
import { C, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['w', ['the ball of yarn', 'o novelo de linha'], C(70, 62, 35, 6) + L('M40 50q30-22 57-6M36 64q34-26 68-6M42 80q30-28 60-14M56 94q18-22 44-16M52 34q-10 30 2 58M72 28q-16 32-6 66') + L('M84 94q6 20-14 20-22-2-28-12-10-6-10 6 4 16 34 18 40 0 46-14 2-14 12-10')]
