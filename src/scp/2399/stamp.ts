// SCP-2399: the ink stamp its cover gets once the file was opened.
import { C, L, F, H } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the storm on Jupiter', 'a tempestade em Júpiter'], C(75, 75, 47, 6) + L('M36 50q40 10 78-2M30 66q24 8 44 2M31 88q20 8 42 6M42 108q34 6 66-2') + F('M80 78q4-14 22-14t18 14-18 14-22-14z') + H(100, 78, 5) + L('M104 24l-14 18 14 2-12 18', 5)]
