// SCP-2602: the ink stamp its cover gets once the file was opened.
import { L, F, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['h', ['the trolley full of books', 'o carrinho cheio de livros'], L('M34 28v80h82V28M34 66h82M34 106h82M34 30H22', 6) + F('M42 38h9v26h-9zM54 32h11v32H54zM68 40h8v24h-8zM80 34h10v30H80zM42 78h11v26H42zM56 74h9v30h-9zM80 80h9v24h-9zM92 74h11v30H92z') + '<path d="M97 62l8-26" stroke-width="8"/>' + D(46, 120, 8) + D(104, 120, 8)]
