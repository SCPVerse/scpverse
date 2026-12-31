// SCP-527: the ink stamp its cover gets once the file was opened.
import { F, H, P, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['r', ['the fish-headed man’s newspaper', 'o jornal do homem com cabeça de peixe'], F('M44 58q-4-32 32-32t34 32zM62 28l14-16 12 16zM40 46L26 34v22zM112 46l14-12v22z') + H(64, 46, 5) + H(90, 46, 5) + P('M22 60l53 6 53-6v58l-53 6-53-6z', 6) + L('M75 66v56') + F('M32 72l34 4v9l-34-4zM86 78l32-4v22l-32 4z') + L('M34 92l30 3M34 104l30 3M88 108l28-3', 4)]
