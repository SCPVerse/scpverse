// SCP-143: the ink stamp its cover gets once the file was opened.
import { D, R } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['w', ['a blossom from the grove', 'uma flor do bosque'], '<g class="inkst-p">' + [0, 72, 144, 216, 288].map((a) => `<path d="M75 70q-24-18-12-40l12 8 12-8q12 22-12 40z" transform="rotate(${a} 75 75)"/>`).join('') + '</g>' + D(75, 75, 7) + R(75, 75, 10, 20, 5, 4)]
