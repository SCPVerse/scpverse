// SCP-738: the ink stamp its cover gets once the file was opened.
import { P, L, D, F } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['a', ['the chair across the desk', 'a cadeira do outro lado da mesa'], P('M44 92V48q0-26 31-26t31 26v44z', 6) + L('M56 84V52q0-18 19-18t19 18v32z', 4) + D(66, 50, 3) + D(84, 50, 3) + D(75, 62, 3) + D(66, 74, 3) + D(84, 74, 3) + F('M12 92h126v14H12zM22 106h20v36H22zM108 106h20v36h-20z') + D(75, 20, 6)]
