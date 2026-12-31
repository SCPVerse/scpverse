// SCP-2602 for the rest of the site: a brick front behind bushes that have been told to hide it, and a box for returning
// books. The box still opens when somebody comes by. The cover is the one in emblems-loved-b.ts.
import type { Text } from '../../ui/scp-page'
import { at, C, dk, E, g, many, P, R, S, shade, type Draw, type Shape } from '../../views/rooms/art'

const BRICK = '#a5492f'
const STONE = '#e6d7b4'
const LEAF = ['#2d5a3c', '#3b7048', '#24482f']
const bush = (x: number, f: number, r: number, i: number) => at(x, f, many(5, (k) => C((k - 2) * r * 0.42, -r * (0.5 + (k % 2) * 0.42), r * 0.52, LEAF[(k + i) % 3])) + E(0, -r * 0.18, r * 1.1, r * 0.3, LEAF[2]), i % 2 ? 'a-sway' : '', i % 2 ? '--t:4.6s' : '')

export const room2602: Draw = (w, h) => {
  const f = h - 9
  const u = Math.max(0.5, Math.min(1.1, h / 135))
  const bw = Math.min(w * 0.72, 210 * u)
  const bx = (w - bw) * 0.42
  const top = 30 * u
  const cx = bx + bw / 2
  const win = (x: number) => R(x, top + 26 * u, 17 * u, 36 * u, STONE) + R(x + 2 * u, top + 28 * u, 13 * u, 32 * u, '#2a3a3c') + g('lit', R(x + 2 * u, top + 28 * u, 13 * u, 14 * u, '#5d7a72')) + S(`M${x + 8.500 * u} ${top + 28 * u}v${32 * u}`, STONE, 1.6)
  return R(0, 0, w, h, '#b9cfc4') + E(w * 0.78, h * 0.2, w * 0.2, 7 * u, '#d5e2d8') + E(w * 0.2, h * 0.32, w * 0.14, 5 * u, '#cbdcd1')
    + R(bx, top, bw, f - top, BRICK) + many(Math.floor((f - top) / (7 * u)), (r) => many(Math.floor(bw / (26 * u)), (c) => R(bx + (c * 26 + (r % 2) * 13 + ((r * c) % 3) * 2) * u, top + r * 7 * u + 1, 11 * u, 3.4 * u, r % 3 ? '#b65a3c' : '#934028')))
    + R(bx - 4 * u, top - 5 * u, bw + 8 * u, 7 * u, STONE) + P(`M${cx - 44 * u} ${top - 4 * u}L${cx} ${top - 24 * u}L${cx + 44 * u} ${top - 4 * u}z`, STONE) + P(`M${cx - 32 * u} ${top - 6 * u}L${cx} ${top - 19 * u}L${cx + 32 * u} ${top - 6 * u}z`, dk(BRICK, 0.1))
    // where the letters were
    + R(cx - 38 * u, top + 6 * u, 76 * u, 11 * u, STONE) + many(7, (i) => R(cx + (i * 10 - 33) * u, top + 9 * u, 5 * u, 5 * u, '#cdbb92'))
    + many(3, (i) => win(bx + (10 + i * 23) * u)) + many(3, (i) => win(bx + bw - (27 + i * 23) * u))
    + P(`M${cx - 13 * u} ${f}V${top + 42 * u}a${13 * u} ${13 * u} 0 0 1 ${26 * u} 0V${f}z`, STONE) + P(`M${cx - 10 * u} ${f}V${top + 43 * u}a${10 * u} ${10 * u} 0 0 1 ${20 * u} 0V${f}z`, '#3a2418') + S(`M${cx} ${top + 34 * u}V${f}`, '#6b4630', 1.6)
    + R(0, f - 3, w, h, '#8a9388') + R(0, f - 3, w, 2.4, '#c4cabd')
    + many(Math.ceil(w / (34 * u)), (i) => { const x = i * 34 * u + 6 * u; const r = (24 + ((i * 11) % 14)) * u; return Math.abs(x - cx) < 19 * u ? '' : bush(x, f - 1, r, i) })
    // the box for books, on the pavement. Its flap lifts for whoever passes
    + shade(w - 32 * u, f + 1, 18 * u) + R(w - 47 * u, f - 40 * u, 30 * u, 38 * u, '#1f5a46', 3) + R(w - 47 * u, f - 40 * u, 30 * u, 6 * u, '#2f7a5f', 3) + R(w - 43 * u, f - 30 * u, 22 * u, 7 * u, '#0f2a22') + at(w - 43 * u, f - 30 * u, g('ht', R(0, 0, 22 * u, 7 * u, '#c9a95c', 1), '--hy:-5px')) + R(w - 40 * u, f - 18 * u, 16 * u, 10 * u, '#f3e6cb') + S(`M${w - 37 * u} ${f - 15 * u}h${10 * u}M${w - 37 * u} ${f - 11.500 * u}h${7 * u}`, '#1f5a46', 1.3)
    + E(cx + 34 * u, f + 3, 10 * u, 1.6, '#2d5a3c', 'opacity=".5"')
}
export const ink2602: [string, string] = ['#b9cfc4', '#9c3f2c']
export const shape2602: Shape = 'box'
/** Beside the door, in the corridor. */
export const note2602: Text = { en: 'Books go in the green box. Nobody collects them, but it was a library once.', 'pt-BR': 'Livros vão na caixa verde. Já faz tempo que não passam para buscar, mas isto foi uma biblioteca.' }
export const hear2602 = 'livro'
