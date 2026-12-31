// SCP-343: the ink stamp its cover gets once the file was opened.
import { P, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a pad with a face still to draw', 'um bloco com um rosto por desenhar'], P('M34 32h72v92H34z', 6) + L('M46 26v12M58 26v12M70 26v12M82 26v12M94 26v12', 4) + L('M52 74q0-22 18-22t18 22-18 26-18-26z', 4) + '<path d="M46 116q4-12 24-12t24 12" stroke-width="4" stroke-dasharray="4 8"/>' + P('M124 60l8 8-24 34-10 4 2-11z', 4)]
