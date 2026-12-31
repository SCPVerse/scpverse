// SCP-6001: the drawing of its cover in the archive.
import { X, G, P, C, S } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

// in their world the strange one is us
export const emblem: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  X(12, (i) => G(`rotate(${i * 30} 200 200)`, P('M200 200L172 -160H228z', '#3d6b78'))) + C(200, 206, 186, a) + S('M112 240V96M168 220V52M226 220V54M282 240V100M92 300L38 214', '#6b4326', 58) + P('M82 230H312V340Q300 400 262 440H132Q90 400 82 330z', '#6b4326') + C(112, 100, 17, '#c08a5a') + C(168, 58, 17, '#c08a5a') + C(226, 60, 17, '#c08a5a') + C(282, 106, 17, '#c08a5a') + S('M96 170l10 14M126 190l8 -14M150 130l10 14M184 150l8 -14M210 130l10 14M244 160l8 -14M264 180l10 14M296 200l8 -14', '#4d2d17', 6) +
  S('M156 316V214M186 306V190M216 306V194M244 316V222M150 356L112 306', d, 33) + S('M156 316V214M186 306V190M216 306V194M244 316V222M150 356L112 306', l, 24) + P('M144 300H257V372Q250 400 238 412V440H164V412Q146 396 144 368z', l) + P('M154 416H248V440H154z', '#2c6d84') + P('M0 440h400v160H0z', w)]
