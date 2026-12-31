// SCP-087: the ink stamp its cover gets once the file was opened.
import { L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the flashlight on the stairs', 'a lanterna na escada'], L('M16 134v-18h20V98h20V80h20V62h20') + F('M74 44l-30-14 6-13 30 14zM80 31h12l-8 18-10-5z') + L('M96 38l38 6M92 48l36 26M86 54l22 34', 4)]
