// SCP-978: the ink stamp its cover gets once the file was opened.
import { F, W, H, D, P, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['r', ['the camera that knows better', 'a câmera que sabe das coisas'], F('M30 40h90l8 44H22zM22 84h106v18H22z') + W('M24 85h102', 4) + H(74, 62, 17) + D(74, 62, 9) + '<path d="M98 46h14v10H98zM36 46h12v8H36z" class="inkst-h"/>' + P('M42 98h66v28H42z', 5) + L('M52 108h20M52 116h12', 4)]
