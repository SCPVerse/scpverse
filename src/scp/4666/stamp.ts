// SCP-4666: the ink stamp its cover gets once the file was opened.
import { L, F, W, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the farm through the window, in the snow', 'a fazenda pela janela, na neve'], L('M22 22h106v106H22zM75 22v106M22 76h106', 6) + F('M46 32l14 32H32zM84 66V52l16-14 18 14v14z') + W('M100 66V56') + D(34, 114, 4) + D(46, 106, 4) + D(54, 94, 4) + D(66, 88, 3.5) + D(88, 86, 3)]
