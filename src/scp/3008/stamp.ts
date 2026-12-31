// SCP-3008: the ink stamp its cover gets once the file was opened.
import { L, P, F, H } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['t', ['an armchair with a price tag', 'uma poltrona com etiqueta de preço'], L('M52 74V46q0-12 12-12h26q12 0 12 12v28', 6) + P('M38 112V82q0-9 8-9t9 9v9h44v-9q0-9 9-9t8 9v30z', 6) + L('M46 114v8M108 114v8', 6) + F('M66 44h22l0 24-11 8-11-8z') + H(77, 51, 3)]
