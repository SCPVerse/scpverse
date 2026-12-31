// SCP-586: the ink stamp its cover gets once the file was opened.
import { F, W, H, D, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['r', ['the pie on the storeroom shelf', 'a torta na prateleira do depósito'], F('M24 66q8-28 51-28t51 28q-2 8-10 4-4 6-10 0-5 6-10 0-5 6-10 0-5 6-11 0-5 6-10 0-5 6-10 0-5 6-10 0-5 6-10 0-6 4-11-4zM32 78h86l-14 30H46z') + W('M56 48l-4 10M75 45v11M94 48l4 10', 5) + H(62, 88, 5) + H(88, 88, 5) + D(63, 89, 2.5) + D(89, 89, 2.5) + W('M68 97q7 5 14 0', 4) + L('M60 30c-5-6 5-8 0-14M90 30c-5-6 5-8 0-14', 4) + L('M20 114h110M34 114v12M116 114v12', 6)]
