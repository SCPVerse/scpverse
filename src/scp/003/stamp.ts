// SCP-003: the ink stamp its cover gets once the file was opened.
import { F, L, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a hand out of its glove, over the board', 'uma mão sem luva em cima da placa'], F('M52 122V84L36 66q-2-8 8-6l12 10V36q1-7 7-7t7 7v24-32q1-7 7-7t7 7v32-26q1-7 7-7t7 7v32-20q1-6 6-6t6 6v38q0 22-12 34v0z') + L('M10 34h20l8 10M10 104h22M140 44h-14M140 78h-16l-6 8M140 112h-20', 4) + D(38, 45, 4) + D(34, 104, 4) + D(124, 44, 4) + D(120, 112, 4) + L('M46 126h62', 7)]
