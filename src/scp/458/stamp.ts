// SCP-458: the ink stamp its cover gets once the file was opened.
import { P, F, W, H, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the pizza box', 'a caixa de pizza'], P('M32 70h86v48H32zM32 70l8-46h70l8 46z', 6) + F('M75 124L52 84q23-14 46 0z') + W('M50 88q25-13 50 0', 4) + H(68, 96, 4) + H(82, 98, 4) + H(75, 110, 3.5) + L('M54 40h42M60 52h30', 4)]
