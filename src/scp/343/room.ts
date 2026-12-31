// SCP-343 for the rest of the site: its room in the building. The cover already exists, in data/emblems-loved-b.ts.
import type { Text } from '../../ui/scp-page'
import { at, books, box, C, E, g, glow, many, man, P, R, S, shade, type Draw } from '../../views/rooms/art'

/** A grey cell whose door stands open, and behind the door a fire, a red chair and far too many books. */
export const room343: Draw = (w, h) => {
  const f = h - 9
  const k = Math.min(1.15, h / 140)
  const x = w * 0.24
  const iw = w * 0.7
  const cx = x + iw * 0.62
  const hx = x + iw * 0.24
  return box(w, h, '#c3c9d0', '#8d97a1', { dado: '#b0b8c1' }) + C(w * 0.12, h * 0.24, 9 * k, '#f8fbf8') + S(`M${w * 0.12} ${h * 0.24}v${-6 * k}M${w * 0.12} ${h * 0.24}l${4 * k} ${2 * k}`, '#22333c', 1.6)
    // the guard's chair, and his cap on it
    + S(`M${w * 0.07} ${f}v${-24 * k}M${w * 0.17} ${f}v${-24 * k}`, '#3b5562', 2.6) + R(w * 0.06, f - 26 * k, w * 0.12, 4, '#d06a45', 1) + P(`M${w * 0.08} ${f - 26 * k}q2 ${-9 * k} ${w * 0.04} ${-9 * k}t${w * 0.04} ${9 * k}z`, '#22333c')
    // what is inside
    + R(x - 5, 14, iw + 10, f - 14, '#5d7480', 2) + R(x, 19, iw, f - 19, '#3f7060') + many(Math.floor(iw / 11), (i) => R(x + 3 + i * 11, 19, 4, f - 19, '#4a7d6c'))
    + many(3, (i) => books(x + iw * 0.44, 28 + i * 17 * k, iw * 0.52, 12 * k, i + 3)) + many(3, (i) => R(x + iw * 0.43, 28 + i * 17 * k + 12 * k, iw * 0.54, 2.4, '#5a2f1a')) + R(x, f - 6, iw, 6, '#8a5431')
    + R(hx - 17 * k, 19, 34 * k, f - 19, '#8f4a34') + R(hx - 21 * k, f - 47 * k, 42 * k, 5 * k, '#4a2616', 1) + R(hx - 13 * k, f - 36 * k, 26 * k, 36 * k, '#20100b') + glow(hx, f - 12 * k, 24 * k, '#ff9a3a')
    + g('a-pulse', P(`M${hx - 9 * k} ${f - 2}q${-3 * k} ${-14 * k} ${6 * k} ${-23 * k}q${2 * k} ${9 * k} ${6 * k} ${8 * k}q${7 * k} ${7 * k} ${4 * k} ${15 * k}z`, '#e4572a') + P(`M${hx - 5 * k} ${f - 2}q${-1 * k} ${-8 * k} ${5 * k} ${-14 * k}q${7 * k} ${7 * k} ${4 * k} ${14 * k}z`, '#ffd777'))
    // his chair, and him in it
    + shade(cx, f, 22 * k) + P(`M${cx - 19 * k} ${f - 4}V${f - 50 * k}q0 ${-13 * k} ${19 * k} ${-13 * k}t${19 * k} ${13 * k}V${f - 4}z`, '#b5432c') + at(cx, f, P(`M${-11 * k} ${-12 * k}V${-30 * k}q0 ${-6 * k} ${11 * k} ${-6 * k}t${11 * k} ${6 * k}V${-12 * k}z`, '#33486b') + C(0, -44 * k, 7.5 * k, '#c98a62') + P(`M${-8 * k} ${-45 * k}q0 ${15 * k} ${8 * k} ${15 * k}t${8 * k} ${-15 * k}q${-8 * k} ${7 * k} ${-16 * k} 0z`, '#f4f0e6') + P(`M${-8 * k} ${-45 * k}q0 ${-8 * k} ${8 * k} ${-8 * k}t${8 * k} ${8 * k}q${-8 * k} ${-5 * k} ${-16 * k} 0z`, '#f4f0e6'), 'a-nod')
    + R(cx - 16 * k, f - 14 * k, 32 * k, 12 * k, '#a03822', 2) + R(cx - 22 * k, f - 26 * k, 8 * k, 24 * k, '#c75338', 3) + R(cx + 14 * k, f - 26 * k, 8 * k, 24 * k, '#c75338', 3) + E(cx, f + 3, 30 * k, 2.6, '#7d2a24')
    + (w > 190 ? man(x + iw * 0.9, f, { f: -1, coat: '#e9dfc6', legs: '#465962', s: 3 }) : '')
}
/** wall, accent */
export const ink343: [string, string] = ['#c3c9d0', '#b5432c']
/** Taped beside the door, in the corridor. */
export const note343: Text = { en: 'Whoever is meant to be guarding this door: your coffee is going cold in there.', 'pt-BR': 'Para quem devia estar guardando esta porta: o seu café está esfriando lá dentro.' }
export const hear343 = 'fogo'
export const shape343 = 'box' as const
