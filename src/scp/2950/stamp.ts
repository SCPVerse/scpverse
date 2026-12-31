// SCP-2950: the ink stamp its cover gets once the file was opened.
import { L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['t', ['a folding chair', 'uma cadeira dobrável'], L('M52 24l36 98M98 66L52 122', 6) + F('M46 24h46l12 30H58zM58 66h54l6 12H63z') + L('M44 122h18M82 122h18', 6)]
