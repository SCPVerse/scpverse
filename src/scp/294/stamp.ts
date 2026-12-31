// SCP-294: the ink stamp its cover gets once the file was opened.
import { L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the cup the machine pours', 'o copo que a máquina serve'], L('M50 58h50l-7 56H57z') + L('M53 78h44M55 95h40', 4) + L('M63 48c-6-7 6-10 0-18M77 48c-6-7 6-10 0-18M91 48c-6-7 6-10 0-18', 4)]
