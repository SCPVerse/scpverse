// SCP-1295 for the shared places: its emblem on a cover and its room in the Site. Nothing here says who they are.
import { C, E, G, P, R, S, X, type Emblem } from '../../ui/cover-ink'
import * as A from '../../views/rooms/art'

/** The table from above: four cups of coffee, a red one, a black one, a white one and a pale one. */
export const emblem1295: Emblem = ['w', 'l', ({ w, d, l }) =>
  P('M0 0h400v440H0z', w) + P('M26 26H374V420H26z', l) + X(4, (i) => R(26, 26 + i * 104, 348, 50, '#efd9ab')) + S('M26 26H374V420H26z', '#b9c3c8', 14) +
  ([[122, 128, '#c22f1d', -30], [286, 112, '#1f1b22', 24], [116, 314, '#ffffff', 200], [282, 322, '#aeb893', 40]] as [number, number, string, number][]).map(([x, y, c, r]) =>
    E(x + 6, y + 9, 70, 70, '#cdb27c') + C(x, y, 70, '#fffaf0') + C(x, y, 56, '#e2d2a8') + G(`rotate(${r} ${x} ${y})`, S(`M${x + 38} ${y - 12}h22q14 0 14 12t-14 12h-22`, c, 12)) + C(x, y, 44, c) + (c === '#ffffff' ? S(`M${x - 44} ${y}a44 44 0 1 0 88 0a44 44 0 1 0 -88 0`, '#cfc4a6', 4) : '') + C(x, y, 33, '#4f2412') + S(`M${x - 18} ${y - 14}q12 -12 28 -6`, '#a8683a', 7)).join('') +
  G('translate(204 218) rotate(14)', P('M-34 24L38 6L6 -34z', '#c98a3a') + P('M-26 16L28 3L4 -26z', '#b01a2c') + C(-6, 8, 6, d) + C(8, -6, 6, d))]

/** Four of them along the window, a fifth person with the pot, and the road under the floor. */
export const room1295: A.Draw = (w, h) => {
  const f = h - 9
  const x0 = w * 0.1
  const tw = w * (w < 200 ? 0.82 : 0.62)
  const ty = f - 30
  const men = [['#c2382a', '#f4efe4'], ['#25222a', '#17151a'], ['#fbf7ec', '#f4efe4'], ['#aeb893', '']]
  const step = tw / 4
  const r = Math.min(9, step * 0.24)
  return A.box(w, h, '#f4dfb4', '#8a3a2a', { dado: '#2f6f70' }) + A.R(x0, 16, tw, ty - 40, '#8fb0b0') + A.P(`M${x0} ${ty - 40}L${x0 + tw * 0.46} ${30}h${tw * 0.08}L${x0 + tw} ${ty - 40}V${ty - 24}H${x0}z`, '#4d5a5e') + A.S(`M${x0 + tw / 2} 32V${ty - 24}`, '#f0c04a', 2) + A.many(12, (i) => A.at(x0 + 4 + ((i * 37) % (tw - 8)), 20 + ((i * 17) % Math.max(10, ty - 70)), A.S('M0 0l-1.500 8', '#eaf6f4', 1.4), 'a-rise', `--y:9px;--t:1.${i % 9}s;--l:-0.${i % 9}s`)) + A.P(`M${x0} 16h${tw}v${ty - 40}h-${tw}z`, 'none', '#c9d3d6', 4) +
    men.map(([c, hair], i) => {
      const x = x0 + step * (i + 0.5)
      const y = ty - 27 - (i === 3 ? 3 : 0)
      const b = r * [1.75, 1.05, 1.25, 1.25][i]
      return A.R(x - r * 1.2, ty - 20, r * 2.4, 22, '#d9503c', 5) + A.g('a-nod', A.P(`M${x - b} ${ty + 2}q-1 -20 ${b * 0.6} -20h${b * 0.8}q${b * 0.7} 0 ${b * 0.6} 20z`, c) + (hair ? A.E(x, y - r * 0.35, r * 1.04, r, hair) : '') + A.E(x, y + 1, r * 0.92, r * 1.12, A.SKIN[4]) + A.C(x - r * 0.36, y, 1.1, A.K) + A.C(x + r * 0.36, y, 1.1, A.K) + (i ? A.S(`M${x - 2.500} ${y + r * 0.55}q2.500 2 5 0`, A.K, 1.2) : A.E(x, y + r * 0.5, r * 0.6, 2, '#f4efe4')), `--t:${2.6 + i * 0.5}s`)
    }).join('') + A.R(x0 - 6, ty, tw + 12, 5, '#fbeed2', 1) + A.R(x0 - 6, ty + 5, tw + 12, 2.5, '#c9d3d6') + A.R(x0, ty + 7, tw, f - ty - 7, '#3a1712') +
    men.map((_, i) => A.mug(x0 + step * (i + 0.5) + r * 0.8, ty) + A.steam(x0 + step * (i + 0.5) + r * 0.8 + 1, ty - 10)).join('') +
    (w < 200 ? '' : A.man(x0 + tw + w * 0.13, f, { f: -1, coat: '#f3e6cb', open: '#c2382a', s: 3, a: 74, hair: 'bun', ac: 'ht', as: '--hr:-18deg', hold: A.P('M-6 -11h12q5 9 1 13h-13q-5 -5 0 -13z', '#4f2412') + A.S('M6 -9q8 1 3 9', A.K, 2) }))
}
/** Wall and accent for the corridor, the note taped beside the door, and what is heard on coming near. */
export const ink1295: [string, string] = ['#f4dfb4', '#c2382a']
export const note1295 = { en: 'Table four is taken. Every day.', 'pt-BR': 'A mesa quatro está ocupada. Todo dia.' }
export const hear1295 = 'copo'
