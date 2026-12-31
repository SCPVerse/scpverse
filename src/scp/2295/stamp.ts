// SCP-2295: the ink stamp its cover gets once the file was opened.
import { D, H, P, F, W, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['h', ['the patchwork bear', 'o urso de retalhos'], D(44, 44, 16) + D(106, 44, 16) + H(44, 44, 7) + H(106, 44, 7) + P('M75 34q42 0 42 42 0 40-42 40T33 76q0-42 42-42z', 6) + F('M78 34q38 2 39 40-14 8-39 4z') + W('M84 66l24 0M90 60v12M100 60v12', 4) + D(56, 72, 5) + F('M66 88h18l-9 10z') + L('M75 98q-6 10-14 6M75 98q6 10 14 6', 4) + L('M36 86l10 4M34 94l14 2', 4)]
