// SCP-1678: the ink stamp its cover gets once the file was opened.
import { L, P, F, R } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['a', ['the street lamp in the city below', 'o lampião da cidade de baixo'], L('M75 72v58M62 130h26M62 82h26', 7) + P('M60 42h30l-6 30H66z', 6) + F('M56 42l19-18 19 18zM70 50h10l-2 16h-6z') + R(75, 54, 30, 40, 8, 4, 0.39) + F('M18 142v-30h14V98h12v44zM106 142v-36h12v-12h14v48z')]
