// SCP-3309 for the rest of the site: its archive room in the building. The cover is already in emblems-loved-b.ts.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, g, many, P, R, S, shade, strip, table, type Draw, type Shape } from '../../views/rooms/art'

const VIOLET = '#4b2292'
const sheet = (x: number, y: number, w: number, h: number, turn: number, ink: number) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})">${R(0, 0, w, h, '#fcfaff')}${many(Math.max(1, (h - 4) / 4), (i) => R(2.5, 3 + i * 4, (w - 5) * (i % 3 === 2 ? 0.55 : 1), 1.5, VIOLET, 0, `opacity="${ink}"`))}</g>`
export const room3309: Draw = (w, h) => {
  const f = h - 9
  const cw = Math.min(64, w * 0.34)
  const top = h * 0.26
  const n = 4
  const dh = (f - top - 4) / n
  const tx = w * 0.5
  const tw = Math.min(110, w * 0.42)
  const ty = f - Math.min(34, h * 0.28)
  return box(w, h, '#c9ddd0', '#86a294', { dado: '#b2cbbd' }) + strip(w * 0.5, w * 0.24, h, '#fffef0')
    // a cabinet with one drawer out, and cards in it
    + shade(w * 0.1 + cw / 2, f, cw * 0.6) + R(w * 0.1, top, cw, f - top, '#5f7a6d', 2)
    + many(n, (i) => R(w * 0.1 + 3, top + 3 + i * dh, cw - 6, dh - 3, i === 1 ? '#33483f' : '#7c998b', 1) + (i === 1 ? '' : R(w * 0.1 + cw / 2 - 6, top + 3 + i * dh + dh * 0.36, 12, 3, '#33483f', 1)))
    + g('a-bob', many(4, (i) => R(w * 0.1 + 7 + i * ((cw - 20) / 4), top + dh - 1 - (i % 2) * 2, (cw - 20) / 4 + 3, dh * 0.6, i === 2 ? '#fff3c4' : '#fffdf5')), '--y:1px;--t:4s') + R(w * 0.1 - 2, top + 5 + dh * 1.34, cw + 4, dh * 0.66, '#8fab9d', 1) + R(w * 0.1 + cw / 2 - 6, top + 5 + dh * 1.58, 12, 3, '#33483f', 1)
    // the wall: files, one paler than the next, and the last one blank
    + many(3, (i) => sheet(w * 0.52 + i * Math.min(26, w * 0.12), h * 0.27 + (i % 2) * 3, Math.min(18, w * 0.09), Math.min(24, h * 0.2), i * 3 - 3, [0.85, 0.35, 0][i]))
    + table(tx, ty, tw, '#a9713c', h) + sheet(tx + tw * 0.16, ty - 13, 17, 13, -2, 0.5) + R(tx + tw * 0.16 + 9, ty - 7, 11, 7, '#f9b9a3') + R(tx + tw * 0.56, ty - 9, 19, 9, '#fffdf5') + R(tx + tw * 0.56, ty - 7, 19, 1.2, '#e4664a') + S(`M${(tx + tw * 0.84).toFixed(1)} ${(ty - 1).toFixed(1)}l9 -14`, '#e9a92c', 2.4)
    // letters going up
    + g('a-bob', many(5, (i) => at(tx + tw * (0.18 + i * 0.05), ty - 20 - i * 6, C(0, 0, 1.3 - i * 0.14, VIOLET, `opacity="${0.7 - i * 0.12}"`))), '--y:4px;--t:5s') + P(`M${tx - 14} ${f}v-20h13v20`, 'none', dk('#a9713c', 0.3), 3) + R(tx - 17, f - 23, 19, 4, '#6a3fc0', 1)
}
export const ink3309: [string, string] = ['#c9ddd0', '#1f2d29']
export const shape3309: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note3309: Text = { en: 'If a file here has a coral note on it, do not photocopy it. Sit down and tell Iolanda what it says.', 'pt-BR': 'Se uma ficha daqui tiver um bilhete coral, não tire cópia. Sente e conte para a Iolanda o que ela diz.' }
export const hear3309 = 'papel'
