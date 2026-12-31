// SCP-2952: the ink stamp its cover gets once the file was opened.
import { F, P, D, L, W } from '../../data/stamp-pens'
import type { Stamp } from '../kinds'

export const stamp: Stamp = ['o', ['the front end of a very long corgi', 'a parte da frente de um corgi muito comprido'], F('M56 66h82q2 20-4 38H92v14H80v-14H70v14H58z') + P('M30 58L24 24l22 14h20l22-14-6 34q4 30-26 36-30-6-26-36z', 6) + F('M29 31l12 9-7 10zM83 31l-12 9 7 10zM49 72h14l-7 9z') + D(46, 60, 4) + D(66, 60, 4) + L('M56 80v6M56 86q-5 3-8 0M56 86q5 3 8 0', 3) + W('M72 104q12-8 14-22', 4)]
