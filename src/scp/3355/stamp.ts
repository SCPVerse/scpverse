// SCP-3355: the ink stamp its cover gets once the file was opened.
import { P, L, F, W, D } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['a forgotten computer and its label', 'um computador esquecido e a etiqueta dele'], P('M28 24h80v66H28zM20 90h110v30H20z', 6) + L('M38 34h60v46H38z', 4) + F('M84 22h44v26H84z') + W('M92 31h28M92 40h18', 4) + L('M46 48h14M46 60h24M94 105h22', 5) + D(36, 105, 5)]
