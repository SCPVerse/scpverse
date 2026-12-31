// SCP-860: the ink stamp its cover gets once the file was opened.
import { C, L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['t', ['the blue key', 'a chave azul'], C(46, 75, 21, 11) + L('M66 75h62', 11) + F('M94 76h9v26h-9zM112 76h12v20h-12z') + L('M94 46l0-14M108 50l10-10M82 48l-6-10', 4)]
