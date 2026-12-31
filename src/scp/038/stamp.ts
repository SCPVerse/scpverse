// SCP-038: the ink stamp its cover gets once the file was opened.
import { F, H, W, D, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['c', ['the tree that grows anything', 'a árvore que dá qualquer coisa'], F('M75 18q26 0 32 18 20 6 16 28-2 20-24 20H52q-22 0-25-20-2-22 17-28 6-18 31-18zM68 82h14q0 24 12 36H56q12-12 12-36z') + H(52, 60, 8) + W('M52 50v3', 4) + '<path d="M70 32h12v18H70zM88 56h18v14H88z" class="inkst-h"/>' + D(97, 63, 4) + L('M34 122h82', 6)]
