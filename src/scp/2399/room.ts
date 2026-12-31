// SCP-2399 for the rest of the site: the watch room. A round window full of Jupiter, a worn chair, one long handle, and on
// the wall a needle that has been creeping up for years. Its cover already exists (emblems-loved-b.ts).
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, g, many, P, paper, R, S, shade, table, type Draw, type Shape } from '../../views/rooms/art'

export const room2399: Draw = (w, h) => {
  const f = h - 9
  const r = Math.min(h * 0.31, w * 0.24)
  const [x, y] = [w * 0.42, h * 0.4]
  const band = (a: number, z: number, c: string) => { const k = (v: number) => Math.sqrt(Math.max(0, 1 - v * v)) * r; return P(`M${x - k(a)} ${y + a * r}Q${x} ${y + a * r + r * 0.12} ${x + k(a)} ${y + a * r}L${x + k(a + z)} ${y + (a + z) * r}Q${x} ${y + (a + z) * r + r * 0.12} ${x - k(a + z)} ${y + (a + z) * r}z`, c) }
  const nx = Math.min(w - 26, x + r + Math.max(20, w * 0.14))
  const ny = h * 0.3
  const tw = Math.max(48, w * 0.46)
  const tx = x - tw / 2
  return box(w, h, '#6b2f38', '#3d1a26', { dado: '#542530' })
    + C(x, y, r + 6, '#2f1722') + C(x, y, r + 3, '#b98a62') + C(x, y, r, '#f0d9ae')
    + band(-0.86, 0.16, '#a9805f') + band(-0.52, 0.2, '#b0623a') + band(-0.2, 0.06, '#cf9a66') + band(0.08, 0.2, '#9c4a2a') + band(0.52, 0.1, '#c48a5a') + band(0.74, 0.14, '#8f6a58')
    + E(x + r * 0.26, y + r * 0.34, r * 0.31, r * 0.17, '#f0d9ae') + E(x + r * 0.26, y + r * 0.34, r * 0.24, r * 0.12, '#b53a22') + E(x + r * 0.26, y + r * 0.34, r * 0.12, r * 0.05, '#7c1f16')
    // the order comes in from the top, and stops halfway
    + S(`M${x + r * 0.62} ${y - r * 0.78}L${x + r * 0.45} ${y - r * 0.2}`, '#eafff7', 1.8) + at(x + r * 0.43, y - r * 0.14, R(-7, -2, 14, 4, '#4a3a62') + R(-2.5, -3.5, 5, 7, '#fff6e2'), 'a-bob', '--y:1.4px;--t:4s')
    + (nx - 13 > x + r + 6 ? C(nx, ny, 13, '#2f1722') + C(nx, ny, 11, '#fdf3dc') + S(`M${nx - 7.5} ${ny + 3}A8 8 0 0 1 ${nx + 7.5} ${ny + 3}`, '#9c3a1e', 1.4) + S(`M${nx} ${ny + 4}L${nx + 3.4} ${ny - 6}`, '#2f1722', 1.6) + paper(nx - 8, ny + 19, 15, 18, 3) : '')
    + shade(x, f, tw * 0.5) + table(tx, f - 26, tw, '#8a4a3a', h)
    // the paper tape runs off the end of the table
    + R(tx + tw * 0.08, f - 33, tw * 0.2, 7, '#2f1722', 1) + P(`M${tx + tw * 0.26} ${f - 30}h${tw * 0.62}q8 0 8 8v12l-5 -3v-9q0 -4 -4 -4h${-tw * 0.61}z`, '#fdf3dc') + many(5, (i) => R(tx + tw * (0.3 + i * 0.11), f - 28.6, tw * 0.07, 1.6, '#9c3a1e'))
    + g('ht', S(`M${tx + tw * 0.94} ${f - 26}l5 -15`, '#d8b48a', 2.6) + C(tx + tw * 0.94 + 5, f - 42, 3.4, '#e8a13e'), '--hx:-3px')
    // the chair is still warm
    + R(x - 9, f - 25, 18, 14, dk('#a9603a', 0.1), 4) + R(x - 11, f - 12, 22, 4, '#a9603a', 2) + S(`M${x} ${f - 8}V${f - 3}M${x - 8} ${f}L${x} ${f - 3}L${x + 8} ${f}`, '#241019', 2)
}
export const ink2399: [string, string] = ['#6b2f38', '#f0b27a']
export const shape2399: Shape = 'round'
/** Taped beside the door, in the corridor. */
export const note2399: Text = { en: 'Do not leave the chair until somebody has taken the handle out of your hand.', 'pt-BR': 'Não saia da cadeira antes de alguém pegar a alavanca da sua mão.' }
export const hear2399 = 'maquina'
