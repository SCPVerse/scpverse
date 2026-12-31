// SCP-1762: the ink stamp its cover gets once the file was opened.
import { P, L, F, W } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a paper dragon out of the box', 'um dragão de papel saindo da caixa'], P('M34 98h74v28H34z', 6) + L('M34 98L22 88M108 98l14-10', 6) + F('M80 92L62 74 22 70l32-10L42 26l34 24 12 14 8-22-4-16 14 8 22 4-16 10-2 26-14 18z') + W('M56 60l22 4M102 36l0 0M86 66l4 16', 4)]
