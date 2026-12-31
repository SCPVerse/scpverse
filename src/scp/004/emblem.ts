// SCP-004: the drawing of its cover in the archive.
import { P, S, X, R, G, O } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'd', ({ l, a, m }) =>
  P('M0 0h400v440H0z', m) + P('M36 440V130L200 30L364 130V440z', '#7a3418') + S('M36 134L200 34L364 134', l, 13) + X(6, (i) => R(70 + i * 44, 150, 38, 290, i % 2 ? '#a34a24' : '#8f3f1e')) + S('M72 168h252M72 420h252', l, 12) + X(12, (i) => G(`translate(${98 + (i % 4) * 68} ${212 + Math.floor(i / 4) * 72}) rotate(${((i * 37) % 30) - 15})`, O(0, -14, 11, i === 6 ? l : a, 7) + S('M0 -2V32M0 32h10M0 20h8', i === 6 ? l : a, 7)))]
