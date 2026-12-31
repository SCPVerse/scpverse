// SCP-423: the ink stamp its cover gets once the file was opened.
import { P, F, W, L } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['p', ['a notebook that writes back', 'um caderno que responde'], P('M36 24h74v100H36z', 6) + F('M36 24h16v100H36z') + W('M40 40h8M40 58h8M40 76h8M40 94h8M40 112h8') + L('M64 46q5-10 8 0t8 0 8 0 8 0M64 64q5-10 8 0t8 0 6 0') + L('M64 82h32M64 98h20', 4) + L('M66 24h30', 6)]
