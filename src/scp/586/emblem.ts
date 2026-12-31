// SCP-586: the drawing of its cover in the archive.
import { R, X, S, G, P } from '../../ui/cover-ink'
import type { Emblem } from '../kinds'

export const emblem: Emblem = ['w', 'l', ({ l, m }) =>
  R(56, 34, 288, 382, l) + X(4, (i) => R(84, 64 + i * 30, 230 - ((i * 53) % 80), 12, i === 2 ? '#d9543a' : m)) + S('M96 214Q130 170 156 210T214 200Q250 156 270 206T222 270T140 262T190 330T300 292', '#2347b5', 12) + G('translate(300 292) rotate(-34)', R(-17, -230, 34, 156, '#2347b5') + R(-17, -254, 34, 26, '#d9543a', 6) + P('M-17 -74H17L0 0z', '#f0d9a0') + P('M-8 -34H8L0 0z', '#2347b5')) + S('M88 354l44 40M132 354l-44 40', '#d9543a', 13)]
