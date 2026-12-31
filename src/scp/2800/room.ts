// SCP-2800 for the rest of the site: a room with its own sun, and the cover. Whoever wires it only has to import these.
import type { Text } from '../../ui/scp-page'
import { at, C, E, g, glow, many, man, P, R, S, shade, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, dots, E as e, G, O, P as p, S as s, X, type Emblem } from '../../ui/cover-ink'

const GREEN = '#2f8a5b'
const cactus = (x: number, y: number, k: number) => at(x, y, `<g transform="scale(${k.toFixed(3)})">${S('M0 -10V-34M0 -18H-9V-26M0 -21H9V-30', '#17303a', 10)}${S('M0 -10V-34', GREEN, 7.5)}${S('M0 -18H-9V-26M0 -21H9V-30', GREEN, 5)}${P('M-9 -13H9L7 0H-7z', '#e2683f', '#17303a', 1.8)}</g>`)
const round = (x: number, y: number, k: number) => at(x, y, `<g transform="scale(${k.toFixed(3)})">${C(0, -20, 10, '#4c9f5f', 'stroke="#17303a" stroke-width="1.8"')}${S('M-4 -28Q-6 -20 -4 -13M4 -28Q6 -20 4 -13', '#1f6542', 1.2)}${E(0, -31, 4, 3, '#dc3f6b')}${P('M-9 -13H9L7 0H-7z', '#ffcf3f', '#17303a', 1.8)}</g>`)

/** His lamp, his two sidekicks on a stool, his own comics on the wall, and him in the warm part of the room. */
export const room2800: Draw = (w, h) => {
  const f = h - 9
  const u = Math.max(0.5, Math.min(1.1, h / 135))
  const lx = w * 0.72
  const ly = 38 * u
  const r = 21 * u
  const far = Math.hypot(w, h)
  const ray = (i: number) => { const a = (i / 14) * Math.PI * 2 + 0.1; return P(`M${lx} ${ly}L${lx + Math.cos(a) * far} ${ly + Math.sin(a) * far}L${lx + Math.cos(a + 0.22) * far} ${ly + Math.sin(a + 0.22) * far}z`, '#ffe48f') }
  const sheet = (x: number, y: number, t: number) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${t}) scale(${u.toFixed(3)})">${R(0, 0, 24, 31, '#fff8e6', 0, 'stroke="#17303a" stroke-width="1.6"')}${R(3, 3, 18, 11, '#a9dcd2')}${R(3, 17, 8, 11, '#a9dcd2')}${R(13, 17, 8, 11, '#a9dcd2')}${S('M15 13V7M12 6l3 3 3-3M7 27v-6M17 27v-6', GREEN, 1.8)}</g>`
  return R(0, 0, w, h, '#ffd257') + many(14, ray) + R(0, f - 10 * u, w, h, '#e2683f') + S(`M0 ${f - 10 * u}H${w}`, '#17303a', 2)
    + sheet(w * 0.07, 20 * u, -4) + (w > 130 ? sheet(w * 0.07 + 32 * u, 28 * u, 4) : '')
    // the lamp and its chain
    + shade(lx, f, 14 * u) + S(`M${lx} ${ly}V${f - 2}`, '#17303a', 6 * u) + S(`M${lx} ${ly}V${f - 2}`, '#dfe6dc', 3.4 * u) + P(`M${lx - 12 * u} ${f}Q${lx} ${f - 8 * u} ${lx + 12 * u} ${f}z`, '#dfe6dc', '#17303a', 1.8)
    + C(lx, ly, r + 4 * u, '#dfe6dc', 'stroke="#17303a" stroke-width="2"') + C(lx, ly, r, '#fff6cf', 'stroke="#17303a" stroke-width="1.8"') + C(lx, ly, r * 0.6, 'none', 'stroke="#ffc23d" stroke-width="2"') + glow(lx, ly, r * 2, '#fff3b0')
    + g('ht', S(`M${lx - r * 0.6} ${ly + r * 0.9}V${ly + r + 20 * u}`, '#17303a', 1.6) + C(lx - r * 0.6, ly + r + 22 * u, 3.4 * u, '#dc3f6b', 'stroke="#17303a" stroke-width="1.4"'), '--hy:4px')
    // the stool
    + shade(w * 0.17, f, 17 * u) + S(`M${w * 0.17 - 13 * u} ${f}V${f - 26 * u}M${w * 0.17 + 13 * u} ${f}V${f - 26 * u}`, '#8d4a2b', 3.4 * u) + R(w * 0.17 - 19 * u, f - 30 * u, 38 * u, 5 * u, '#8d4a2b', 1, 'stroke="#17303a" stroke-width="1.6"')
    + g('hv', cactus(w * 0.17 - 9 * u, f - 30 * u, 0.62 * u) + round(w * 0.17 + 10 * u, f - 30 * u, 0.62 * u))
    + man(w * 0.45, f, { f: 1, h: 84 * u, coat: '#eef0e2', legs: '#2c5f86', s: 4, hr: 1, a: 160, b: 160, ac: 'a-nod' })
}
/** wall, accent */
export const ink2800: [string, string] = ['#ffd257', GREEN]
export const shape2800: Shape = 'box'
/** Beside the door, in the corridor. */
export const note2800: Text = { en: 'Got a small job? Ask Daniel. It makes his day.', 'pt-BR': 'Tem um serviço pequeno? Peça ao Daniel. Ele ganha o dia.' }
export const hear2800 = 'trinco'

/** The cover: his hand going up like a saguaro, and a notice held by nothing but its spines. */
export const emblem2800: Emblem = ['w', 'l', ({ d, l, a, m }) => {
  const arm = 'M200 620V300'
  const spines = X(13, (i) => { const y = 292 + i * 24; return s(`M${166} ${y}l-24 ${i % 2 ? -11 : -4}M${234} ${y + 8}l24 ${i % 2 ? -4 : -11}`, d, 5) })
  const finger = (x: number, x2: number, y: number) => s(`M${x} 268L${x2} ${y}`, d, 36) + s(`M${x} 268L${x2} ${y}`, l, 23)
  return p('M0 0H400V600H0z', m) + X(9, (i) => { const q = (i / 9) * Math.PI * 2; return p(`M200 214L${200 + Math.cos(q) * 520} ${214 + Math.sin(q) * 520}L${200 + Math.cos(q + 0.34) * 520} ${214 + Math.sin(q + 0.34) * 520}z`, '#ffffff14') }) + c(200, 214, 172, a) + O(200, 214, 172, d, 8) + dots(70, 270, 260, 90, 18, 7, '#0000001f')
    + spines + s(arm, d, 82) + s(arm, l, 67)
    + s('M160 292L118 236', d, 36) + s('M162 294L118 236', l, 23)
    + finger(172, 158, 172) + finger(193, 190, 150) + finger(213, 221, 156) + finger(230, 250, 180)
    + e(200, 290, 48, 42, d) + e(200, 292, 40, 35, l)
    // the arm goes on behind the number
    + p('M0 436H400V600H0z', d)
    // the notice, a cactus where the words would be
    + G('translate(200 268) rotate(-7)', p('M-104 -62H104V58H-104z', d) + p('M-97 -55H97V34L80 51H-97z', '#fffaf0') + p('M97 34H80V51z', l) + s('M0 38V-26M0 14H-24V-6M0 6H24V-16', d, 25) + s('M0 38V-26M0 14H-24V-6M0 6H24V-16', '#1d7a55', 14) + s('M-78 -30H-44M-78 -8H-50M78 -30H44M78 -8H54M-78 14H-46M78 14H46', d, 6) + X(5, (i) => s(`M${-48 + i * 24} -48l${(i - 2) * 5} -34`, d, 6)))
}]
