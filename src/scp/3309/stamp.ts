// SCP-3309: the ink stamp its cover gets once the file was opened.
import { P, L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['p', ['a faded sheet and a photo of a chair', 'uma folha apagando e a foto de uma cadeira'], P('M28 28h70v96H28z', 6) + '<path d="M40 46h26M40 60h20M40 74h16" stroke-dasharray="1 9"/>' + L('M40 92h46M40 108h46') + P('M68 24h54v58H68z') + F('M82 32h7v22h16h6v24h-6V63H89v13h-7zM89 34h10v5H89zM89 44h10v5H89z')]
