// SCP-2000: the ink stamp its cover gets once the file was opened.
import { F, P, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['h', ['the ranger’s cabin and a pine', 'a cabana do guarda e um pinheiro'], F('M44 24l20 30H54l16 24H56l18 26H14l18-26H20l14-24H24zM39 104h10v16H39z') + P('M76 84h46v34H76z', 6) + F('M70 86l12-22h36l12 22z') + F('M92 96h14v22H92z') + L('M24 120h100')]
