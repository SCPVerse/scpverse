// SCP-500 for the rest of the site: its room in the building. The cover already exists, in data/emblems-loved-b.ts.
import type { Text } from '../../ui/scp-page'
import { at, box, C, g, glow, many, man, P, R, S, shade, T, vent, type Draw } from '../../views/rooms/art'

/** A cold shelf behind glass with one jar on it, a thick book with its pen on a string, and whoever counts. */
export const room500: Draw = (w, h) => {
  const f = h - 9
  const k = Math.min(1.1, h / 150)
  const [x, y, ww, wh] = [w * 0.12, 16, w * 0.36, f - 34]
  const m = y + wh * 0.66
  const jx = x + ww / 2
  const bx = w * 0.67
  const by = f - 40 * k
  const pill = (px: number, py: number) => C(px, py, 1.9 * k, '#d8303f')
  return box(w, h, '#c3d3d8', '#8ba0a8', { dado: '#aebfc6' }) + vent(w * 0.6, 14)
    // the refrigerator
    + shade(jx, f, ww * 0.56) + R(x - 4, y - 4, ww + 8, f - y + 4, '#f4f8f8', 3) + R(x, y, ww, wh, '#4f6d79') + R(x, y, ww, 4, '#f7fdff') + glow(jx, y + 6, ww * 0.52, '#e8f8ff')
    + many(2, (i) => R(x, y + wh * (0.34 + i * 0.32), ww, 2.5, '#dfeaec')) + R(x, y + wh, ww, 3, '#d3dfe2') + S(`M${x + 6} ${f - 9}H${x + ww - 6}M${x + 6} ${f - 14}H${x + ww - 6}`, '#b4c4ca', 1.6)
    // one jar, and a lot of empty shelf
    + g('hv', R(jx - 8 * k, m - 19 * k, 16 * k, 19 * k, '#eef4f4', 2) + many(9, (i) => pill(jx + ((i % 4) - 1.5) * 3.7 * k, m - (2.6 + Math.floor(i / 4) * 3.6) * k)) + R(jx - 8 * k, m - 15 * k, 16 * k, 5 * k, '#ffffff') + R(jx - 5 * k, m - 13.4 * k, 10 * k, 1.8 * k, '#16323c') + R(jx - 8.6 * k, m - 23 * k, 17.2 * k, 5 * k, '#ffffff', 1.5) + S(`M${jx - 5 * k} ${m - 22 * k}v3M${jx} ${m - 22 * k}v3M${jx + 5 * k} ${m - 22 * k}v3`, '#a9bcc2', 1))
    + S(`M${x + 5} ${y + 9}L${x + 13} ${y + wh * 0.5}`, '#ffffff', 2.4, 'opacity=".5"') + S(`M${x + ww - 5} ${y + wh * 0.4}v${wh * 0.2}`, '#eef4f4', 3)
    // the book on its stand
    + shade(bx, f, 17 * k) + R(bx - 2.5, by + 4, 5, f - by - 5, '#5c747e') + R(bx - 12 * k, f - 4, 24 * k, 4, '#4a626c', 1)
    + P(`M${bx - 21 * k} ${by + 5}L${bx} ${by + 9}L${bx + 21 * k} ${by + 5}V${by - 10 * k}L${bx} ${by - 6 * k}L${bx - 21 * k} ${by - 10 * k}z`, '#16323c') + P(`M${bx - 19 * k} ${by + 2}Q${bx - 9 * k} ${by - 1} ${bx} ${by + 5}Q${bx + 9 * k} ${by - 1} ${bx + 19 * k} ${by + 2}V${by - 12 * k}Q${bx + 9 * k} ${by - 15 * k} ${bx} ${by - 9 * k}Q${bx - 9 * k} ${by - 15 * k} ${bx - 19 * k} ${by - 12 * k}z`, '#fafcf8')
    + S(`M${bx - 15 * k} ${by - 8 * k}l${11 * k} ${2 * k}M${bx - 15 * k} ${by - 4 * k}l${11 * k} ${2 * k}M${bx - 15 * k} ${by}l${8 * k} ${1.4 * k}`, '#9fb6c0', 1.1) + T(bx + 10 * k, by - 1, '47', 9.5 * k, '#17427a')
    + at(bx + 20 * k, by - 2, S(`M0 0Q5 ${8 * k} 1 ${15 * k}`, '#7e97a1', 1.1) + S(`M1 ${15 * k}l-1.500 ${8 * k}`, '#16323c', 2.4), 'a-sway', '--r:5deg')
    + (w > 150 ? man(w * 0.87, f, { f: -1, coat: '#f4f8f8', legs: '#41606c', s: 1, a: 38, ac: 'a-nod' }) : '')
}
/** wall, accent */
export const ink500: [string, string] = ['#c3d3d8', '#d8303f']
/** Taped beside the door, in the corridor. */
export const note500: Text = { en: 'The light in here goes off by itself. Leave it.', 'pt-BR': 'A luz daqui apaga sozinha. Deixe assim.' }
export const hear500 = 'trinco'
export const shape500 = 'box' as const
