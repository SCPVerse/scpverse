// SCP-1983: the ink stamp its cover gets once the file was opened.
import { L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['a', ['a house with a dark door', 'uma casa de porta escura'], L('M28 122V68M122 122V68M20 122h110', 6) + F('M16 72l59-40 59 40zM62 122V82h26v40z') + F('M96 30h13v24l-13-9z') + L('M36 82h16v18H36zM98 82h16v18H98z', 4)]
