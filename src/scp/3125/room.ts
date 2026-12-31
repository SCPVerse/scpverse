// SCP-3125 for the rest of the site: the desk of the Division by its window, late in the afternoon, with three sheets taped to the glass.
import type { Text } from '../../ui/scp-page'
import { box, C, dk, glow, height, many, P, R, S, shade, type Draw } from '../../views/rooms/art'

const INK = '#2a2f6b'
export const room3125: Draw = (w, h) => {
  const f = h - 9, t = height(), wx = w * 0.2, ww = w * 0.6, wy = h * 0.13, wh = h * 0.47, cx = wx + ww * 0.45, cy = wy + wh * 0.56
  const tree = (x: number, k: number) => S(`M${x} ${wy + wh}V${wy + wh * 0.4}M${x} ${wy + wh * 0.6}l${-14 * k} ${-16 * k}M${x} ${wy + wh * 0.5}l${13 * k} ${-17 * k}M${x - 8 * k} ${wy + wh * 0.6 - 9 * k}l${-9 * k} ${-1 * k}M${x + 7 * k} ${wy + wh * 0.5 - 9 * k}l${10 * k} ${-2 * k}`, '#3a2c3c', 2.4 * k)
  const sheet = (x: number, y: number, a: number, d: string) => `<g transform="translate(${x} ${y}) rotate(${a})">${R(-ww * 0.13, -wh * 0.2, ww * 0.26, wh * 0.4, '#eef1fa', 0, 'opacity=".78"')}${S(d, INK, 1.3)}</g>`
  return box(w, h, '#4b4560', '#6d4334', { dado: '#3f3a54' })
    + R(wx - 4, wy - 4, ww + 8, wh + 8, '#cbb8a2') + R(wx, wy, ww, wh, '#7d86ab') + R(wx, wy + wh * 0.3, ww, wh * 0.3, '#f2be84')
    + P(`M${wx} ${wy + wh * 0.12}L${cx} ${cy}L${wx} ${wy + wh}z`, '#766f90') + P(`M${wx + ww} ${wy + wh * 0.05}L${cx} ${cy}L${wx + ww} ${wy + wh}z`, '#c98d6a')
    + P(`M${cx} ${cy}L${wx + ww * 0.12} ${wy + wh}H${wx + ww * 0.8}z`, '#666882') + C(cx, cy - 3, 5, '#ffeec0') + tree(wx + ww * 0.17, 1) + tree(wx + ww * 0.8, 1.15)
    + sheet(wx + ww * 0.3, wy + wh * 0.34, -5, 'M-9 6l8-7 9-3M-1-1l3 8') + sheet(wx + ww * 0.58, wy + wh * 0.38, 4, 'M-10-5l9 4 10-3M-1-1l-3 9') + sheet(wx + ww * 0.44, wy + wh * 0.72, 7, 'M-9 2l10-3 7 6M1-1l2-8')
    + shade(w * 0.5, f, w * 0.36) + R(w * 0.14, f - t * 0.46, w * 0.72, 6, '#8a573f', 1) + R(w * 0.18, f - t * 0.46 + 6, 5, t * 0.46 - 6, dk('#6d4334', 0.3)) + R(w * 0.8, f - t * 0.46 + 6, 5, t * 0.46 - 6, dk('#6d4334', 0.3))
    + S(`M${w * 0.24} ${f - t * 0.46}l-5 -15 9 -9`, '#1f1a26', 2.4) + P(`M${w * 0.24 + 1} ${f - t * 0.46 - 27}l9 3 2 9 -15 -5z`, '#c0563f') + glow(w * 0.27, f - t * 0.46 - 14, 20, '#ffd27a')
    + R(w * 0.66, f - t * 0.46 - 15, 11, 15, '#c9762a', 2) + R(w * 0.66 + 2, f - t * 0.46 - 19, 7, 4, '#f3efe4') + R(w * 0.66, f - t * 0.46 - 10, 11, 6, '#fbf7ea')
    + many(3, (i) => R(w * 0.42, f - t * 0.46 - 3 - i * 3, 26, 2.4, i % 2 ? '#e3e8f4' : '#f7f8fc'))
}
export const ink3125: [string, string] = ['#4b4560', '#ffd27a']
/** Taped beside the door, in the corridor. */
export const note3125: Text = { en: 'Whose handwriting is this? It looks like mine.', 'pt-BR': 'De quem é esta letra? Parece a minha.' }
export const hear3125 = 'papel'
