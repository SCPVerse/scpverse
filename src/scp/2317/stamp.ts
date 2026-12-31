// SCP-2317: the ink stamp its cover gets once the file was opened.
import { L, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['a', ['a shut door', 'uma porta fechada'], L('M42 142V34h66v108', 7) + L('M54 46h42v32H54zM54 90h42v36H54z') + D(101, 84, 5)]
