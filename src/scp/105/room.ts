// SCP-105 for the rest of the site: its room at the Site. The cover already exists, in emblems-loved-b.ts.
import { at, box, C, E, g, K, lamp, man, P, R, S, shade, table, type Draw } from '../../views/rooms/art'

/** Iris at the table with a photo; behind the glass, an empty room, a clock and a hand on its own. */
export const room105: Draw = (w, h) => {
  const f = h - 9
  const wx = w * 0.1
  const ww = w * 0.46
  const wy = 17
  const wh = h * 0.4
  const cx = wx + ww * 0.36
  const cy = wy + wh * 0.8
  const tx = w * 0.36
  const tw = w * 0.36
  const ty = f - 30
  const hx = cx + 17
  return box(w, h, '#e6d2aa', '#7d5a3a', { dado: '#efe3c8' })
    + R(wx - 5, wy - 5, ww + 10, wh + 10, '#8a5a34', 1) + R(wx, wy, ww, wh, '#c9b184') + R(wx, wy + wh * 0.8, ww, wh * 0.2, '#a5835a')
    // the sea on the wall over there, crooked until somebody comes in
    + g('ht', at(wx + ww * 0.74, wy + wh * 0.3, R(-13, -8, 26, 16, '#c79a45') + R(-10.500, -5.500, 21, 11, '#2f7d96') + S('M-9 1q3-3 6 0t6 0 6 0', '#e6f2ee', 1.400)), '--hr:-8deg')
    + R(cx - 16, cy, 32, 3, '#6b4322') + P(`M${cx - 9} ${cy}v-9a9 9 0 0 1 18 0v9z`, '#5b3019') + C(cx, cy - 9, 6, '#fbf4e2') + S(`M${cx} ${cy - 9}v-4M${cx} ${cy - 9}h3`, K, 1.300)
    + g('a-sway', S(`M${hx + 20} ${cy - 9}H${hx + 6}`, '#2e6a86', 6) + C(hx + 2, cy - 9, 3.600, '#e8b792') + S(`M${hx} ${cy - 10}h-6M${hx} ${cy - 7}h-5`, '#e8b792', 2))
    + S(`M${wx + 6} ${wy + wh * 0.7}L${wx + ww * 0.24} ${wy + 4}`, '#ffffff', 5, 'opacity=".22"')
    + lamp(w * 0.62, h, { c: '#2e6a86', len: 8 }) + shade(tx + tw / 2, f, tw * 0.6)
    + man(tx + tw + 14, f, { f: -1, coat: '#2e6a86', s: 4, hr: 1, hair: 'bob', sit: true, a: 78, b: 60, hold: at(-3, -9, R(-7, -8, 14, 17, '#fffdf7', 1) + R(-5, -6, 10, 10, '#5fa3b8')) })
    + table(tx, ty, tw, '#a26b3c', h)
    // the camera, on your side of the table
    + at(tx + 13, ty, P('M-10 0l2-14h16l2 14z', '#2b2a2c') + C(0, -7, 4.500, '#10202a') + C(-1, -8, 1.300, '#cfe8f0') + R(-7, -12.500, 14, 2, '#d8402c'))
    + (w > 150 ? man(w * 0.93, f, { f: -1, coat: '#efe9dc', open: '#8fa6a0', s: 1, hr: 0, a: 20 }) : E(w * 0.93, f, 0, 0, K))
}
export const ink105 = ['#e6d2aa', '#2e6a86']
export const note105 = { en: 'She is not allowed to touch the camera. You are.', 'pt-BR': 'Ela não pode encostar na câmera. Você pode.' }
export const hear105 = 'papel'
