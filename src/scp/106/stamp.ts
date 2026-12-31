// SCP-106: the ink stamp its cover gets once the file was opened.
import { D, L, F, H } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['s', ['the rust on the steel wall', 'a ferrugem na parede de aço'], D(22, 22, 5) + D(128, 22, 5) + D(22, 128, 5) + D(128, 128, 5) + L('M8 104h30M110 104h32') + F('M56 36l14-8 16 6 14-2 8 14-6 10 14 10-4 18-12 4 4 16-12 14-14-6-12 8-10-12-18 2-6-16 8-10-12-12 6-18 12 2z') + H(66, 54, 6) + H(90, 72, 8) + H(66, 88, 5) + H(88, 46, 4) + D(38, 42, 4) + D(116, 92, 4)]
