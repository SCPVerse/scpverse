// SCP-140: the drawing of its cover in the archive.
import { G, P, S, C } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  G('rotate(-7 200 220)', P('M64 70H296V372H64z', d) + P('M64 372H296L338 398H106z', l) + P('M296 70L338 96V398L296 372z', '#d9c9a0') + S('M296 100l42 26M296 130l42 26M296 160l42 26M296 190l42 26M296 220l42 26M296 250l42 26M296 280l42 26M296 310l42 26M296 340l42 26', '#b8a67a', 4) + S('M84 92H276V350H84z', a, 6) + P('M112 300h136v-26h-20v-26h-20v-28h-20v-26h-16v26h-20v28h-20v26h-20z', a) + C(180, 150, 24, w)) + P('M262 440q-6 -60 24 -66q40 -6 50 30q32 -4 34 36z', '#0c0707') + S('M300 380Q300 330 316 306', '#0c0707', 11) + P('M0 440h400v160H0z', m)]
