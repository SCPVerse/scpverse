// SCP-586 for the rest of the site: a counter in the afternoon sun, a shelf, a sheet with blue lines, and a bent green thing on it.
import type { Text } from '../../ui/scp-page'
import { at, box, dk, E, height, many, P, R, S, shade, T, type Draw } from '../../views/rooms/art'

const GREEN = '#b7dcab', BLUE = '#2347b5', WOOD = '#a9663a'
export const room586: Draw = (w, h) => {
  const f = h - 9, t = height()
  const cw = Math.min(150, w * 0.62), cx = w * 0.42, ty = f - Math.min(42, h * 0.3)
  const sx = w * 0.5, sw = w * 0.42, sy = h * 0.3
  const px = cx - cw * 0.26
  return box(w, h, '#eecb91', '#8a4c2f', { dado: '#dfb273' })
    + P(`M${w * 0.18} 7h${w * 0.16}L${w * 0.62} ${h - 21}h${-w * 0.18}z`, '#fbe6b4')
    // the shelf, and what it holds
    + R(sx, sy, sw, 5, WOOD) + R(sx, sy + 5, sw, 2, dk(WOOD, 0.3)) + R(sx + sw * 0.06, sy - 13, 20, 13, '#d9764f', 1) + S(`M${sx + sw * 0.06 + 5} ${sy - 13}v-8M${sx + sw * 0.06 + 14} ${sy - 13}v-8`, '#6a3f28', 5)
    + E(sx + sw * 0.52, sy - 11, 6, 8.5, '#fff1df') + P(`M${sx + sw * 0.52 - 6} ${sy - 8}h12l-3 8h-6z`, '#e8ac3f') + P(`M${sx + sw * 0.78} ${sy - 2}h${sw * 0.16}v14h${-sw * 0.16}z`, '#4d8a4a') + S(`M${sx + sw * 0.78} ${sy + 4}h${sw * 0.16}`, '#e9f0cf', 1.5)
    // the storekeeper, behind the counter
    + P(`M${px - 15} ${f}V${f - t * 0.7}q15 -10 30 0V${f}z`, '#f3e3c3') + R(px - 8, f - t * 0.6, 16, t * 0.6, '#7d2b3a', 2) + E(px, f - t * 0.88, 9, 10, '#8a5638') + P(`M${px - 10} ${f - t * 0.9}q0 -11 10 -11t10 11q-4 -6 -10 -6t-10 6z`, '#cfc6bc') + E(px + 1, f - t * 1.04, 5, 5, '#b9afa6') + S(`M${px - 6} ${f - t * 1.06}l14 -6`, BLUE, 2)
    + many(2, (i) => E(px - 4 + i * 8, f - t * 0.88, 3.2, 3.2, '#fffdf6', 'stroke="#3c2118" stroke-width="1"'))
    // the counter, the sheet and the thing on it
    + shade(cx, f, cw * 0.55) + R(cx - cw / 2, ty, cw, 6, '#b87048', 1) + R(cx - cw / 2 + 4, ty + 6, cw - 8, f - ty - 6, '#8a4c2f')
    + P(`M${cx - cw * 0.12} ${ty}l5 -5h${cw * 0.46}l6 5z`, '#fbf3df')
    + S(`M${cx + cw * 0.05} ${ty - 5}q7 -6 13 -1t13 -2`, '#6f9a6c', 6.5) + S(`M${cx + cw * 0.05} ${ty - 5.5}q7 -6 13 -1t13 -2`, GREEN, 5)
    + at(cx + cw * 0.34, ty - 4, S(`M0 0Q${w * 0.12} ${-h * 0.1} ${sx + sw * 0.52 - cx - cw * 0.34} ${sy + 9 - ty}`, BLUE, 1.6))
    + T(cx, ty + (f - ty) * 0.66, '586', Math.min(14, w * 0.07), '#f3e3c3')
}
export const ink586: [string, string] = ['#eecb91', BLUE]
/** Taped beside the door, in the corridor. */
export const note586: Text = { en: 'If you borrow my blue pencil, bring it back. There is nothing wrong with it. I checked.', 'pt-BR': 'Se levar o meu lápis azul, devolva. Ele não tem defeito. Já testei.' }
export const hear586 = 'papel'
