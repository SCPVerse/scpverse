// SCP-017: the drawing of its cover in the archive.
import { P, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d }) =>
  P('M0 0h400v440H0z', '#e8c98a') + P('M40 118L400 40V440H0V300z', '#f5dfb0') + P('M0 372H400V440H0z', '#a8743a') + P('M228 58Q300 60 306 150Q352 176 356 270Q362 360 392 440H86Q128 360 128 270Q130 186 168 160Q164 100 228 58z', d) + S('M150 220Q96 250 66 330M66 330l-22 20M66 330l-6 34M66 330l16 30M340 220Q376 200 380 130M380 130l-18 -26M380 130l2 -34M380 130l22 -22', d, 19) + P('M86 440Q120 402 150 440zM300 440Q340 400 392 440z', '#a8743a') +
  S('M44 -10V52', d, 7) + P('M0 98Q4 46 44 46Q84 46 88 98z', d) + C(44, 104, 17, '#fff1cf') + P('M0 440h400v160H0z', w)]
