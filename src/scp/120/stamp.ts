// SCP-120: the ink stamp its cover gets once the file was opened.
import { C, W, F, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['two feet in the pink pool', 'dois pés na piscina rosa'], C(75, 75, 50, 12) + W('M43 52l4 3M75 25v4M107 52l-4 3M107 98l-4-3M43 98l4-3M75 125v-4', 5) + F('M60 66q12-1 11 12-3 8-2 18-1 9-7 9t-7-9q1-10-4-18-1-11 9-12zM90 66q-12-1-11 12 3 8 2 18 1 9 7 9t7-9q-1-10 4-18 1-11-9-12z') + D(68, 58, 5) + D(59, 58, 4) + D(51, 62, 3) + D(82, 58, 5) + D(91, 58, 4) + D(99, 62, 3)]
