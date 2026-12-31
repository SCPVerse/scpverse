// SCP-005 for the rest of the site: its stretch of the building. A sitting room put up as a stage set, with the key on its tray
// pointing at the clock.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, g, many, P, R, S, shade, type Draw, type Shape } from '../../views/rooms/art'

const BR = '#c8912f', WD = '#7d3f26', INK = '#2b2a26'
export const room005: Draw = (w, h) => {
  const f = h - 9
  const u = Math.max(0.55, Math.min(1.1, h / 130))
  const sx = w * 0.12, sw = w * 0.64, top = f - 34 * u
  const cx = sx + sw * 0.3, px = sx + sw * 0.72
  const dx = Math.min(w - 40 * u, sx + sw + 10)
  return box(w, h, '#d6d0c3', '#b7ae9c')
    // the set stops before the wall does, and one sees the battens that hold it up
    + S(`M${sx - 5} ${f}L${sx + 6} ${h * 0.3}M${sx - 5} ${f}V${h * 0.2}`, '#9b7a55', 3) + R(sx, h * 0.13, w - sx - 12, f - h * 0.13, '#e9bda6') + R(sx, h * 0.13, w - sx - 12, 3, '#9b7a55')
    + many(Math.floor((w - sx - 20) / 14), (i) => many(Math.floor((top - h * 0.16) / 13), (j) => S(`M${sx + 4 + i * 14} ${h * 0.2 + j * 13}a5 5 0 0 1 10 0`, '#dda68e', 1.4)))
    // the door nobody finds a lock on
    + R(dx, f - 68 * u, 27 * u, 68 * u, '#e6b59d') + R(dx, top + 3, 27 * u, f - top - 3, '#2b5d50') + S(`M${dx} ${f}V${f - 68 * u}h${27 * u}V${f}`, '#9c6450', 1.6) + S(`M${dx + 22 * u} ${f - 42 * u}q${-5 * u} ${6 * u} 0 ${12 * u}`, WD, 2.6)
    // sideboard
    + R(sx - 2, top, sw + 4, 4, '#4b8472') + R(sx, top + 4, sw, f - top - 4, '#2b5d50') + many(3, (i) => R(sx + 4 + (i * sw) / 3, top + 8, sw / 3 - 8, f - top - 12, '#244f44')) + shade(sx + sw / 2, f, sw * 0.5)
    // clock: a round face over its pendulum window
    + at(cx, top, `<g transform="scale(${u.toFixed(2)})">${P('M-17 0Q-15 -8 -11 -13Q-19 -46 0 -47Q19 -46 11 -13Q15 -8 17 0z', WD) + P('M-3 -20L-7 -2H7L3 -20z', '#2b140c') + C(0, -32, 11, BR) + C(0, -32, 9, '#f7ecd8') + S('M0 -32V-38M0 -32L4 -29', INK, 1.8)}</g>`)
    // picture: a moon and its light on the water
    + at(px, top - 30 * u, `<g transform="scale(${u.toFixed(2)})">${R(-17, -23, 34, 42, BR, 1) + R(-14, -20, 28, 36, '#1d3557') + R(-14, -2, 28, 18, '#12304a') + P('M-2 -3L-6 16H6L2 -3z', '#d9c994') + C(0, -8, 6, '#f4e7bd')}</g>`)
    // the key gets up when somebody comes near
    + at(sx + sw * 0.5, top - 1, `<g transform="scale(${u.toFixed(2)})">${R(-13, -3, 26, 3.5, '#7a2a3a', 1.5) + g('a-sway', S('M0 -6V-24M0 -23h5M0 -19h5', BR, 2.4) + many(3, (i) => C([0, -3.4, 3.4][i], [-9, -4.500, -4.500][i], 2.900, 'none', `stroke="${BR}" stroke-width="1.800"`)), '--r:7deg;--t:3.6s')}</g>`)
    // the intercom on its cord
    + S(`M${sx + sw + 2} 7V${h * 0.26}`, INK, 1.4) + at(sx + sw + 2, h * 0.26, P('M-3 7L-6 21H6L3 7z', dk(BR, 0.25)) + C(0, 5, 7, BR) + C(0, 5, 4.6, dk(BR, 0.6)))
}
export const ink005: [string, string] = ['#e9bda6', '#2b2a26']
export const shape005: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note005: Text = { en: 'The key is not for lockers, for vending machines or for the house you locked yourself out of.', 'pt-BR': 'A chave não é para armário, máquina de lanche nem para quem se trancou fora de casa.' }
export const hear005 = 'chave'
