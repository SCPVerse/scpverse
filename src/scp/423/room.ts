// SCP-423 for the rest of the site: its room at the Site and its cover. Paper and letters; he is never drawn.
import { box, C, E, g, lamp, man, many, P, R, S, shade, table, type Draw } from '../../views/rooms/art'
import { P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const SPINES = ['#8f3b2e', '#2f5a78', '#c79a3f', '#4d6b46', '#6d4a72', '#b9653a', '#31445f', '#a88f63']
/** A room full of books, a desk with one small journal, and the little oven every paper ends in. */
export const room423: Draw = (w, h) => {
  const f = h - 9
  const sw = Math.min(w * 0.2, 58)
  const top = h * 0.16
  const sh = f - top
  const shelf = (x: number, q: number) => R(x, top, sw, sh, '#6b4527', 1) + many(4, (row) => {
    const y = top + 4 + (row * (sh - 6)) / 4
    const bh = (sh - 6) / 4 - 4
    return R(x + 3, y, sw - 6, bh, '#3f2716') + many(Math.floor((sw - 8) / 6), (i) => {
      const k = (i * 7 + row * 5 + q * 3) % 8
      const t = bh * (0.62 + ((i * 5 + row * 3 + q) % 5) * 0.07)
      return R(x + 4 + i * 6, y + bh - t, 5, t, SPINES[k], 0.5)
    })
  })
  const x = w * 0.6
  const ty = f - 32
  return box(w, h, '#b9a67f', '#7a5a3a', { dado: '#a58f68' }) + shelf(w * 0.05, 0) + shelf(w * 0.05 + sw + 4, 1) + (w > 150 ? shelf(w * 0.05 + sw * 2 + 8, 2) : '')
    + lamp(x, h, { c: '#1d6a4b', len: 12 }) + shade(x, f, w * 0.16)
    + table(x - w * 0.14, ty, w * 0.28, '#caa36a', h)
    // the journal, open, and a line that keeps moving
    + P(`M${x - 17} ${ty - 2}l3 -7h13l1 1 1 -1h13l3 7z`, '#fdf8ea') + S(`M${x - 10} ${ty - 6}h8M${x - 11} ${ty - 4}h8`, '#8a8072', 1) + g('a-sway', S(`M${x + 3} ${ty - 6}h9M${x + 3} ${ty - 4}h7`, '#1f2f55', 1.300))
    + (w > 170 ? man(x + w * 0.2, f, { f: -1, coat: '#4f6b78', s: 2, hr: 2, hair: 'bun', a: 62, hold: R(-3, -10, 11, 14, '#fdf8ea', 1) + S('M0 -6h5M0 -3h5M0 0h3', '#6d6258', 1), ac: 'ht', as: '--hr:-14deg' }) : '')
    // the oven for paper
    + (w > 225 ? R(w - 34, f - 44, 27, 44, '#4a4440', 2) + R(w - 29, f - 34, 17, 13, '#211a17', 2) + g('hv', E(w - 20.500, f - 25, 6, 4, '#ff9a4a')) + R(w - 25, 0, 9, f - 44, '#5d5650') + C(w - 20.500, f - 12, 2, '#a99f94') : '')
}
export const ink423: [string, string] = ['#b9a67f', '#1d6a4b']
export const note423 = { en: 'Pockets out, please. Yes, the shopping list too.', 'pt-BR': 'Esvazie os bolsos, por favor. A lista do mercado também.' }
export const hear423 = 'papel'

/** Four letters written by hand, 90 wide and 42 high. */
export const FRED = 'M2 2V42M2 2H24M2 20H18M32 18V42M32 27Q36 17 45 19M51 30H68Q68 17 59 17Q50 18 50 30Q51 43 67 39M91 0V42M91 25Q87 16 80 17Q71 19 71 30Q72 43 81 42Q89 40 91 32'
/** The cover: a printed page, and one word that was not in it. */
export const emblem423: Emblem = ['w', 'l', ({ w, d, l, m }) =>
  p('M0 0h400v440H0z', m) + p('M62 34L352 52L336 440H40z', d) + p('M52 26L344 40L330 440H34z', l)
  + X(9, (i) => {
    const y = 84 + i * 41
    const a = 82 - i * 1.600
    if (i === 4) return r(a, y, 46, 13, d) + r(a + 208, y + 6, 26, 13, d)
    return r(a, y, 96 + ((i * 37) % 70), 13, d) + r(a + 112 + ((i * 37) % 70), y + 3, 118 - ((i * 37) % 70) - (i === 8 ? 40 : 0), 13, d)
  })
  + `<g transform="translate(${148} 226) scale(1.16)">${s(FRED, '#2b4a8f', 8)}</g>`
  + s('M206 212C150 206 128 226 130 250C134 288 262 290 274 254C282 222 232 204 172 216', '#c4391f', 8)
  + p('M0 440h400v160H0z', w)]
