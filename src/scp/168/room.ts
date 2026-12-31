// SCP-168 for the shared places: her room in the Site, the note beside the door, and her cover. She is at the window, so
// both pictures show her from behind.
import * as I from '../../ui/cover-ink'
import type { Emblem } from '../../ui/cover-ink'
import { at, box, C, E, g, man, P, paper, R, S, shade, type Draw } from '../../views/rooms/art'

/** 221-D: a big window with nothing over it, a narrow table, her on her own cover, a bird going by, and the guard. */
export const room168: Draw = (w, h) => {
  const f = h - 9
  const [x, y, ww, wh] = [w * 0.16, 17, w * 0.52, h * 0.5]
  const b = y + wh
  const k = Math.min(1.1, h / 200)
  const tx = w * 0.42
  const ty = f - 40 * k
  const roofs = P(`M${x} ${b}V${b - wh * 0.42}h${ww * 0.2}V${b - wh * 0.3}h${ww * 0.36}V${b - wh * 0.5}h${ww * 0.2}V${b - wh * 0.26}H${x + ww}V${b}z`, '#c98a6a') + [0.06, 0.26, 0.4, 0.62, 0.84].map((i, n) => R(x + ww * i, b - wh * (n === 3 ? 0.4 : 0.2), 5 * k, 7 * k, n % 2 ? '#ffe9a8' : '#7d5548')).join('')
    + R(x + ww * 0.24, b - wh * 0.12, ww * 0.26, wh * 0.12, '#ffe0a0') + P(`M${x + ww * 0.22} ${b - wh * 0.13}h${ww * 0.3}l${-ww * 0.02} ${-wh * 0.07}h${-ww * 0.26}z`, '#c9483a')
  return box(w, h, '#f0cda0', '#a9b9a4') + P(`M${x - 6} ${b + 10}L${x + ww * 0.3} ${f}H${x + ww + 26}L${x + ww + 2} ${b + 10}z`, '#fff3c6', '', 0, 'opacity=".5"')
    + R(x - 5, y - 5, ww + 10, wh + 10, '#fffaf0') + R(x, y, ww, wh, '#8fc8dc') + E(x + ww * 0.72, y + wh * 0.22, ww * 0.12, wh * 0.07, '#ffffff') + E(x + ww * 0.64, y + wh * 0.27, ww * 0.09, wh * 0.05, '#ffffff') + roofs
    + at(x + ww * 0.3, y + wh * 0.26, S('M-7 0Q-3 -6 0 0Q3 -6 7 0', '#33404f', 2.2), 'a-sway', '--r:9deg;--t:1.9s') + R(x + ww / 2 - 1.5, y, 3, wh, '#fffaf0') + R(x - 8, b + 4, ww + 16, 5, '#fffaf0') + S(`M${x - 12} ${y - 9}H${x + ww + 12}`, '#8a5a3c', 2.5)
    + shade(tx, f, 34 * k) + R(tx - 34 * k, ty, 68 * k, 5, '#bfd2be', 1) + R(tx - 34 * k, ty + 5, 68 * k, 2, '#eef0e6') + R(tx - 30 * k, ty + 7, 3.5, f - ty - 8, '#8b9190') + R(tx + 27 * k, ty + 7, 3.5, f - ty - 8, '#8b9190')
    + g('hv', P(`M${tx - 11 * k} ${ty - 33 * k}h${22 * k}l${1.5 * k} ${33 * k}h${-25 * k}z`, '#a59e8b', '#6b6557', 1.2) + P(`M${tx - 11 * k} ${ty - 33 * k}h${22 * k}l${5 * k} ${35 * k}h${-32 * k}z`, '#857e6d', '#5d5749', 1.2, 'opacity=".95"') + S(`M${tx - 6 * k} ${ty - 22 * k}h3.500m-3.500 3h3m-3 3h3.500M${tx - 0.5 * k} ${ty - 18.5 * k}v4.500M${tx + 3 * k} ${ty - 18 * k}v4M${tx + 8 * k} ${ty - 18 * k}q-3 0 -2.500 2.500t2.500 1.500`, '#d8d2be', 1.2))
    + (w > 130 ? R(w * 0.79, f - 17, w * 0.13, 4, '#7a5a42', 1) + R(w * 0.8, f - 14, 3, 13, '#5c4a40') + R(w * 0.905, f - 14, 3, 13, '#5c4a40') + man(w * 0.855, f, { f: -1, coat: '#3f5674', legs: '#2f3f57', s: 1, hr: 3, hat: 'cap', sit: true, a: 78, b: 70, hold: paper(-13, -15, 24, 17, 4), ac: 'a-nod' }) : '') + C(w * 0.95, 20, 2.5, '#c79a4a')
}
/** wall, accent */
export const ink168: [string, string] = ['#f0cda0', '#7f8a2e']
/** Taped beside the door, in the corridor. */
export const note168 = { en: 'One hour a day. Do not look for the blind, we took it down.', 'pt-BR': 'Uma hora por dia. Não procure a cortina: tiramos.' }
export const hear168 = 'botao'

/** The cover: from behind, on her own cover, with the window lying across it and the name in the plastic. */
export const emblem168: Emblem = ['w', 'l', ({ w, d, l, a, m }) =>
  I.R(0, 0, 400, 440, a) + I.C(286, 116, 62, l) + I.P('M0 330V214H70V176H150V250H262V204H330V262H400V330z', m) + I.X(6, (i) => I.R([24, 92, 118, 176, 284, 356][i], [236, 200, 200, 270, 226, 282][i], 15, 22, i % 2 ? l : a))
  + I.R(0, 0, 18, 336, l) + I.R(382, 0, 18, 336, l) + I.R(0, 0, 400, 16, l) + I.R(0, 318, 400, 22, l) + I.R(0, 340, 400, 260, w) + I.R(0, 340, 400, 10, d)
  + I.P('M112 104Q112 88 128 88H272Q288 88 288 104V420H112z', d) + I.P('M118 100H282L318 436H82z', m) + I.S('M118 100H282L318 436H82z', d, 8)
  // the window, bent over the plastic
  + I.G('translate(0 0)', I.P('M126 118H190L184 200H116zM202 118H268L276 200H196z', a) + I.P('M115 208H183L178 262H108zM195 208H277L283 262H190z', l))
  + I.S('M140 298C122 292 112 306 118 318C124 326 136 324 142 320C124 322 112 336 118 350C126 362 144 358 152 348M176 318L180 356M178 336C184 322 194 318 204 322M222 322L225 356M220 303L221 305M270 326C256 316 240 324 240 340C242 356 258 358 268 350', l, 9)]

/** An ordinary room of the Site from outside: all of it is in the window. */
export const shape168 = 'box' as const
