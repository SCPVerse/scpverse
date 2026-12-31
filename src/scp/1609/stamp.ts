// SCP-1609: the ink stamp its cover gets once the file was opened.
import { C, D, L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['w', ['a flower on the wood chips', 'uma flor em cima das lascas'], C(75, 48, 9) + D(75, 27, 10) + D(95, 41, 10) + D(88, 65, 10) + D(62, 65, 10) + D(55, 41, 10) + L('M75 72v32M75 92q14 0 18-14') + F('M28 104l18-6 4 10-18 6zM54 100l18 4-4 10-16-4zM80 104l16-8 6 9-18 8zM104 98l18 6-4 9-16-4zM42 116l18-2 0 9-18 0zM68 118l20-4 2 9-20 2z')]
