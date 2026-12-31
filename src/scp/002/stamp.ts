// SCP-002: the ink stamp its cover gets once the file was opened.
import { C, F, L, R, P } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['o', ['the hatch, open, and a lamp lit inside', 'a escotilha aberta e um abajur aceso lá dentro'], C(84, 76, 34, 9) + F('M76 54h16l8 18H68z') + L('M84 72v24M74 98h20', 5) + R(84, 76, 41, 47, 10, 5) + P('M48 40q-22 36 0 74-16-2-24-14-10-24 0-48 8-12 24-12z', 6) + L('M34 70v16', 6)]
