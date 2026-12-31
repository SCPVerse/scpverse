// SCP-701: the ink stamp its cover gets once the file was opened.
import { F, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['a', ['boots under the stage curtain', 'botas debaixo da cortina do palco'], F('M22 26h106v12H22z') + L('M26 38q-2 26 0 48 14 10 24 0 12 10 25 0 13 10 25 0 12 10 24 0 2-26 0-48') + L('M50 42v40M75 42v40M100 42v40', 4) + F('M54 94h16v24q0 8-6 8H40q0-10 14-12zM84 94h16v20q14 2 14 12H90q-6 0-6-8z')]
