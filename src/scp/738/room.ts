// SCP-738 for the rest of the site: three pieces of a cardinal's furniture in a bare cell, with the paper already unrolled.
import { at, box, C, dk, E, many, P, R, S, shade, strip, type Draw, type Shape } from '../../views/rooms/art'
import type { Text } from '../../ui/scp-page'

const V = '#5f2a8c', VL = '#8a55b8', M = '#6d2a1b', ML = '#91452c', B = '#c99b3a'

export const room738: Draw = (w, h) => {
  const f = h - 9
  const u = Math.max(0.4, Math.min(1.05, Math.min(h / 140, w / 190)))
  const x = w * 0.5
  const top = f - 40 * u
  const throne = `<g transform="translate(${x.toFixed(1)} ${(top + 6 * u).toFixed(1)}) scale(${u.toFixed(3)})">${P('M-26 0V-52Q-26 -68 -16 -72Q-10 -84 0 -84Q10 -84 16 -72Q26 -68 26 -52V0z', M)}${P('M-20 0V-50Q-20 -62 -12 -66Q-8 -76 0 -76Q8 -76 12 -66Q20 -62 20 -50V0z', V)}${many(7, (i) => C(i % 2 ? (i % 4 === 1 ? -9 : 9) : 0, -60 + Math.floor(i / 2) * 12 + (i % 2 ? 6 : 0), 1.500, VL))}${C(0, -85, 5, B)}${C(0, -85, 2.200, V)}${C(-18, -72, 2.200, B)}${C(18, -72, 2.200, B)}</g>`
  const dw = 104 * u
  return box(w, h, '#cbc6bb', '#a49c8f') + strip(w * 0.2, w * 0.22, h, '#fffbe8')
    + (w > 170 ? R(w - 52, h * 0.2, 34, 22, '#77716a', 1) + R(w - 49, h * 0.2 + 3, 28, 16, '#3d5a5c') + C(w - 32, h * 0.2 + 11, 4, '#1f3436') + P(`M${w - 39} ${h * 0.2 + 19}q7 -9 14 0z`, '#1f3436') : '')
    + shade(x, f, dw * 0.62) + throne
    + R(x - dw / 2 + 3, top + 5, dw - 6, 35 * u, M) + R(x - dw / 2, top, dw, 5 * u, ML) + R(x - dw / 2, top + 5 * u, dw, 1.600 * u, B)
    + many(2, (i) => R(x + (i ? dw / 2 - 30 * u : -dw / 2 + 8 * u), top + 12 * u, 22 * u, 10 * u, ML, 1) + C(x + (i ? dw / 2 - 19 * u : -dw / 2 + 19 * u), top + 17 * u, 1.900 * u, B))
    // the sheet is longer than the desk, and longer than the floor
    + P(`M${x - 15 * u} ${top - 1}H${x + 15 * u}V${f - 6 * u}Q${x + 15 * u} ${f} ${x + 24 * u} ${f}H${x + dw * 0.72}V${f + 3}H${x - 6 * u}Q${x - 15 * u} ${f + 3} ${x - 15 * u} ${f - 8 * u}z`, '#f6ebcd') + many(5, (i) => S(`M${x - 10 * u} ${top + (6 + i * 6) * u}h${(i % 3 === 2 ? 12 : 20) * u}`, '#6a5674', 1))
    + at(x + 6 * u, top - 1, `<g transform="scale(${u.toFixed(3)})">${S('M0 0L5 -12', '#2a1636', 1.400)}${P('M4 -10Q0 -26 18 -34Q18 -18 4 -10z', '#fffaf0')}</g>`, 'ht', '--hr:14deg')
    // the straight chair, a little pulled out
    + at(x - dw * 0.78, f, `<g transform="scale(${u.toFixed(3)})">${S('M-9 0V-54M-9 -24H11V0', M, 4)}${R(-12, -52, 6, 24, V, 2)}${R(-8, -28, 20, 5, V, 2)}${C(-9, -56, 2.600, B)}</g>`)
    + E(x + dw * 0.72, f + 1.500, 2.500 * u, 3 * u, dk('#f6ebcd', 0.18))
}
export const ink738: [string, string] = ['#f6ebcd', '#5f2a8c']
export const shape738: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note738: Text = { en: 'If you are only here to deliver something, do not use the chair.', 'pt-BR': 'Se você só veio entregar alguma coisa, não use a cadeira.' }
export const hear738 = 'caneta'
