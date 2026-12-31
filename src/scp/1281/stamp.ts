// SCP-1281: the ink stamp its cover gets once the file was opened.
import { F, H, W, D, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['a small ship, very far from home', 'uma nave pequena, muito longe de casa'], F('M20 82q4-32 38-32 16 2 28 16l46 14q-34 14-70 18-40 4-42-16z') + H(44, 68, 5) + H(60, 66, 5) + H(76, 72, 4) + W('M34 88q26 4 52-2', 4) + D(100, 38, 4) + D(116, 54, 3) + D(52, 30, 3) + L('M42 114v12M36 120h12M98 104v12M92 110h12', 4)]
