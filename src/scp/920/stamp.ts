// SCP-920: the ink stamp its cover gets once the file was opened.
import { L, F, W } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the sign for a hall he never reaches', 'a placa de uma ala a que ele nunca chega'], L('M44 8v24M106 8v24', 6) + F('M20 32h110v44H20z') + W('M34 54h34M56 42l14 12-14 12', 7) + W('M106 68V42L90 58h24', 7) + L('M34 124h10M56 118h10M78 124h10M100 118h10', 8)]
