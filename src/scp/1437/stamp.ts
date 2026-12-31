// SCP-1437: the ink stamp its cover gets once the file was opened.
import { F, L, G, P } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a letter coming up from the hole', 'uma carta subindo do buraco'], F('M24 78h102l-18 46H42z') + L('M24 78h102') + G(0, 0, 1, '<g transform="rotate(12 76 56)">' + P('M54 34h46v52H54z') + L('M63 46h28M63 57h28M63 68h16', 4) + '</g>') + L('M40 60V44M34 50l6-7 6 7M116 60V44M110 50l6-7 6 7', 4)]
