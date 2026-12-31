// SCP-184 for the shared places: the only door of the Site that gives onto a square, and the note beside it. Its cover was
// already drawn in src/data/emblems-loved.ts.
import { at, C, dk, E, g, man, many, P, R, S, shade, type Draw } from '../../views/rooms/art'

/** A stand with the sculpture on its magnet, the caretaker with her broom, a bench, and a shoebox under the bench. */
export const room184: Draw = (w, h) => {
  const f = h - 9
  const px = w * 0.36
  const k = Math.min(1.15, h / 175)
  const ph = 34 * k
  const y = f - ph
  const bx = w * 0.8
  const bw = Math.min(w * 0.3, 74)
  const crown = (x: number, cy: number, r: number, c: string) => C(x - r * 0.6, cy, r * 0.62, c) + C(x + r * 0.6, cy + r * 0.06, r * 0.6, c) + C(x, cy - r * 0.4, r * 0.76, c)
  const top = y - 24 * k
  return R(0, 0, w, h, '#a9d0d8') + E(w * 0.74, h * 0.16, w * 0.13, 6, '#ffffff', 'opacity=".75"') + E(w * 0.2, h * 0.1, w * 0.1, 4.5, '#ffffff', 'opacity=".75"')
    + many(7, (i) => C(w * (i / 6), h * 0.56, h * 0.13 + (i % 3) * 5, i % 2 ? '#8db08f' : '#7a9f85')) + R(0, h * 0.57, w, h * 0.43, '#a3b465')
    + S(`M${w * 0.1} ${f}V${h * 0.3}`, '#6b4a34', 6) + g('hv', crown(w * 0.1, h * 0.29, h * 0.15, '#c9782f')) + (w > 170 ? S(`M${w * 0.95} ${f}V${h * 0.34}`, '#6b4a34', 6) + crown(w * 0.95, h * 0.32, h * 0.14, '#b8662a') : '')
    + P(`M0 ${h - 20}Q${w / 2} ${h - 30} ${w} ${h - 20}V${h}H0z`, '#dcc394')
    // the stand, the magnet, the piece
    + shade(px, f, 26 * k) + R(px - 19 * k, y, 38 * k, ph, '#d8cfbd') + R(px + 9 * k, y, 10 * k, ph, '#b3a894') + R(px - 23 * k, y - 4, 46 * k, 5, '#ece4d3') + R(px - 13 * k, y - 9 * k, 26 * k, 6 * k, '#3b3634', 1) + R(px - 15 * k, y - 11 * k, 30 * k, 3 * k, '#b5bcc0', 1)
    + S(`M${px - 24 * k} ${y - 4}Q${px - 32 * k} ${top - 20 * k} ${px} ${top - 22 * k}T${px + 24 * k} ${y - 4}`, '#6f8180', 3.4)
    + g('hv', P(`M${px} ${top - 12 * k}L${px + 12 * k} ${top - 3 * k}L${px + 7.5 * k} ${top + 11 * k}H${px - 7.5 * k}L${px - 12 * k} ${top - 3 * k}z`, '#8f8b82') + C(px, top, 4.6 * k, '#3a332c') + S(`M${px - 4.6 * k} ${top}a${4.6 * k} ${4.6 * k} 0 0 1 ${9.2 * k} 0`, '#d9d5ca', 1.4) + many(5, (i) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; return C(px + Math.cos(a) * 12.4 * k, top + Math.sin(a) * 12 * k, 2.3 * k, '#dedad0') }))
    // the bench, and what is under it
    + shade(bx, f, bw * 0.6) + many(2, (i) => R(bx - bw / 2 + 5 + i * (bw - 14), f - 19, 4, 19, '#4a3a30')) + many(3, (i) => R(bx - bw / 2, f - 36 + i * 6, bw, 4, i % 2 ? '#a9713c' : '#c08a52', 1)) + R(bx - bw / 2 - 2, f - 20, bw + 4, 4.5, '#c08a52', 1)
    + g('ht', P(`M${bx - 11} ${f - 10}h22v10h-22z`, '#c99a62') + R(bx - 12, f - 13, 24, 4.5, '#a8392a') + C(bx + 6, f - 4.5, 1.7, '#241208'), '--hr:-5deg')
    + (w > 130 ? man(w * 0.575, f, { f: -1, coat: '#2f6f8f', legs: '#3b3a4e', s: 3, hr: 3, hair: 'bun', a: 34, b: 24, ac: 'a-sway', hold: S('M0 -22L6 30', '#8a5f36', 2.6) + P('M2 26h9l3 9h-14z', '#d6a13e') }) : '')
    + many(9, (i) => at(w * (0.08 + ((i * 37) % 88) / 100), f + 1 + (i % 3) * 2.4, P('M0 0q3-4 6 0q-3 3-6 0z', ['#c9782f', '#a55c22', '#d9a13c'][i % 3]))) + R(0, h - 2, w, 2, dk('#dcc394', 0.3))
}
/** wall, accent */
export const ink184: [string, string] = ['#a9d0d8', '#3f7d4a']
/** Taped beside the door, in the corridor. */
export const note184 = { en: 'This one stays out in the rain. Do not feel sorry for it, and bring no boxes with lids.', 'pt-BR': 'Esta fica na chuva mesmo. Não tenha pena, e não traga caixa com tampa.' }
export const hear184 = 'vassoura'
/** It is out in the open. Of the shapes there are, only 'roof' has no ceiling. */
export const shape184 = 'roof' as const
