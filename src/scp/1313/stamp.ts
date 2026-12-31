// SCP-1313: the ink stamp its cover gets once the file was opened.
import { L, F, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a sum with a paw print for an answer', 'uma conta com uma pata na resposta'], L('M22 44l20 24M42 44L22 68M54 56h20M64 46v20M88 50h22M88 62h22', 6) + F('M75 92q18 0 20 18 0 12-20 10-20 2-20-10 2-18 20-18z') + D(50, 94, 7) + D(65, 82, 7) + D(85, 82, 7) + D(100, 94, 7) + L('M22 128h16M112 128h16', 6)]
