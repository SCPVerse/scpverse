// SCP-073: the ink stamp its cover gets once the file was opened.
import { L, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['h', ['a note turning to dust', 'um bilhete virando pó'], L('M100 66V26H42v96h26', 6) + L('M54 44h34M54 60h34M54 76h20M54 92h10') + F('M92 74h12v12H92zM78 90h11v11H78zM96 94h8v8h-8zM110 84h7v7h-7zM82 108h8v8h-8zM100 110h6v6h-6zM114 102h5v5h-5zM118 70h5v5h-5z')]
