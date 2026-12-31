// SCP-527 for the rest of the site: his stretch of corridor in the building. An armchair, a newspaper and two legs.
// The cover already exists (src/data/emblems-loved-b.ts).
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, lamp, many, P, plant, R, S, shade, type Draw } from '../../views/rooms/art'

export const room527: Draw = (w, h) => {
  const f = h - 9
  const x = w * 0.5
  const u = Math.max(0.6, Math.min(1.05, h / 135))
  const tag = (a: number, b: number) => R(a, b, 9, 6.5, '#fff9e8', 1) + S(`M${a + 3} ${b + 2.2}q2.4 -1.6 2.4 .4q0 1 -1.4 1.4`, '#b1351d', 1)
  return box(w, h, '#a3aadc', '#c08555', { dado: '#959dd3' }) + lamp(x, h, { len: 10 })
    + shade(x, f, 40 * u)
    // two bowls, one of them with somebody in it
    + (w > 110 ? R(x - 58 * u, f - 38 * u, 21 * u, 3, '#8b5a38') + R(x - 49 * u, f - 36 * u, 3, 35 * u, '#6b4228') + C(x - 47.5 * u, f - 46 * u, 9 * u, '#cfeaf2') + at(x - 47.5 * u, f - 45 * u, P('M-5 0Q-1 -4 4 -1L7 -3V3L4 1Q-1 4 -5 0z', '#eeb13c'), 'a-bob', '--y:1.5px;--t:3s') + tag(x - 58 * u, f - 33 * u)
      + R(x + 37 * u, f - 30 * u, 21 * u, 3, '#8b5a38') + R(x + 46 * u, f - 28 * u, 3, 27 * u, '#6b4228') + P(`M${x + 38 * u} ${f - 40 * u}h${19 * u}l${-3 * u} ${10 * u}h${-13 * u}z`, '#eef3f9') + tag(x + 48 * u, f - 25 * u) : '')
    + `<g transform="translate(${x.toFixed(1)} ${f}) scale(${u.toFixed(3)})">${R(-28, -66, 56, 60, '#8d3322', 14)}${R(-22, -61, 44, 50, '#b1452f', 10)}${S('M-9 -24L-11 -4M9 -24L11 -4', '#6d5a52', 10)}${E(-12, -2.5, 8, 4, '#7a3550')}${E(12, -2.5, 8, 4, '#7a3550')}${R(-31, -34, 10, 31, '#8d3322', 4)}${R(21, -34, 10, 31, '#8d3322', 4)}
      <g class="ht" style="--hy:7px">${P('M-4 -65q-2 -11 4 -15q4 7 1 15z', '#dd5a2c')}${P('M-30 -70L0 -67L30 -70V-28L0 -25L-30 -28z', '#f7f1e1')}${S('M0 -67V-25', '#c9bea4', 1.4)}${many(5, (i) => R(-26, -57 + i * 5, i % 2 ? 16 : 21, 2, '#8a8478') + R(5, -45 + i * 4, 20, 1.8, '#8a8478'))}${R(5, -62, 20, 13, '#7d7768')}${E(-30, -47, 4, 5, '#e0a883')}${E(30, -47, 4, 5, '#e0a883')}</g></g>`
    + (w > 190 ? plant(w - 20, f, '#3b6c49', dk('#c76a45', 0.05)) : '')
}
export const ink527: [string, string] = ['#a3aadc', '#b1452f']
export const note527: Text = { en: 'He has been asked. All of it. Twice.', 'pt-BR': 'Já perguntaram. Tudo. Duas vezes.' }
export const hear527 = 'papel'
