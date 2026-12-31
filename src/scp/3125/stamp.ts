// SCP-3125: the ink stamp its cover gets once the file was opened.
import { L, P, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['a', ['two sheets taped to a window', 'duas folhas presas na janela'], L('M75 26v96M28 122h94', 4) + P('M28 48l44-6 8 66-44 6z') + P('M82 38l42 8-10 66-42-8z') + F('M40 36l20-3 2 14-20 3zM96 32l20 4-3 14-20-4z') + L('M38 92l16-12-4-16M54 80l16-2M80 88l16-6 4-18M96 82l12 14')]
