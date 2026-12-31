// SCP-1313 for the rest of the site: its room in the building and its cover. The sum on both is unfinished on purpose.
import type { Text } from '../../ui/scp-page'
import { at, box, C, clock, dk, E, g, lamp, man, P, R, S, shade, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, E as e, G, O, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const FUR = '#7a4a26'
/** A blackboard, a sum with ears, a coat, a chair that gave up, and two ears going past the window of the door. */
export const room1313: Draw = (w, h) => {
  const f = h - 9
  const bw = w * 0.5
  const bh = h * 0.42
  const bx = w * 0.09
  const by = h * 0.16
  const u = Math.min(bw / 96, bh / 50)
  const cy = by + bh * 0.46
  const cx = bx + bw / 2 - 40 * u
  const chalk = '#eaf1e6'
  const dw = Math.min(38, w * 0.17)
  const dh = Math.min(84, h * 0.56)
  const dx = w * 0.76
  const wy = f - dh + 8
  const wh = dh * 0.36
  // the ears are drawn before the door, so the wood hides whatever is under the window
  const bear = at(dx + dw * 0.5, wy + wh - 1, C(-dw * 0.2, -wh * 0.52, dw * 0.12, FUR) + C(dw * 0.2, -wh * 0.52, dw * 0.12, FUR) + C(-dw * 0.2, -wh * 0.52, dw * 0.055, '#c99a62') + C(dw * 0.2, -wh * 0.52, dw * 0.055, '#c99a62') + E(0, -wh * 0.1, dw * 0.28, wh * 0.46, FUR), 'a-bob', '--y:3px;--t:3.1s')
  return box(w, h, '#d9c49a', '#8a5f38', { dado: '#a97f4f' }) + lamp(bx + bw * 0.5, h, { c: '#25443a' })
    + R(bx - 5, by - 5, bw + 10, bh + 10, '#8a5a2c', 1) + R(bx, by, bw, bh, '#25443a') + E(bx + bw * 0.7, by + bh * 0.72, bw * 0.24, bh * 0.16, '#3a5b4f', 'opacity=".5"')
    + at(cx, cy, `<g transform="scale(${u.toFixed(3)})">${S('M0 -14Q6 -18 9 -12Q10 -5 0 3H11', chalk, 2.6) + S('M17 -8L28 4M28 -8L17 4', chalk, 2.6) + S('M41 -5H53M41 1H53', chalk, 2.6) + S('M42 -6.500l-1 -3M45 -6.500l0 -4M48 -6.500l1 -3.500M51 -6.500l1.500 -3', '#c08a57', 1.5) + S('M64 -14V4M73 -14L70 -3H80M77 -8V4', chalk, 2.6)}${g('a-nod', P('M14 -8.500C10 -15 18 -17 20 -10zM31 -8.500C35 -15 27 -17 25 -10z', '#8a5630', '#c08a57', 1.6))}</g>`)
    + S(`M${bx + bw * 0.16} ${by + bh * 0.82}H${bx + bw * 0.62}`, chalk, 1.6, 'opacity=".55" stroke-dasharray="5 5"')
    + R(bx - 5, by + bh + 5, bw + 10, 4, dk('#8a5a2c', 0.25), 1) + R(bx + bw * 0.74, by + bh, 17, 5, '#eaf1e6', 1.5) + R(bx + bw * 0.1, by + bh + 2, 9, 3, '#fff', 1)
    + (w > 190 ? clock(w * 0.68, h * 0.2, 8) : '')
    + R(dx - 4, f - dh - 4, dw + 8, dh + 4, '#6d4423') + R(dx, f - dh, dw, dh, '#1d362d') + `<svg x="${(dx + 4).toFixed(1)}" y="${wy.toFixed(1)}" width="${(dw - 8).toFixed(1)}" height="${wh.toFixed(1)}" style="overflow:hidden">${at(-dx - 4, -wy, R(dx, wy, dw, wh, '#f0d58c') + bear)}</svg>`
    + P(`M${dx} ${f - dh}h${dw}v${dh}h${-dw}zM${dx + 4} ${wy}v${wh}h${dw - 8}v${-wh}z`, '#a06a38', '', 0, 'fill-rule="evenodd"') + S(`M${dx + 5} ${f - dh * 0.44}h${dw - 10}v${dh * 0.34}h${-(dw - 10)}z`, dk('#a06a38', 0.25), 2) + C(dx + 5, f - dh * 0.49, 2.4, '#f3cf6a')
    // what is left of the chair
    + shade(w * 0.64, f, 13) + S(`M${w * 0.6} ${f - 2}l15 -4M${w * 0.61} ${f - 7}l-5 -13M${w * 0.665} ${f - 2}l5 -20M${w * 0.69} ${f - 1}l5 -19M${w * 0.672} ${f - 11}l8 1`, '#5b371c', 3)
    + (w > 130 ? man(bx + bw * 0.3, f, { back: true, hair: 'bun', hr: 3, s: 3, coat: '#f4efe2', legs: '#3b3f4a', a: 128, ac: 'a-nod', hold: R(-1.500, -5, 3, 8, '#fff', 1) }) : '')
}
export const ink1313: [string, string] = ['#d9c49a', '#25443a']
export const shape1313: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note1313: Text = { en: 'If you already know the next line, please wait outside.', 'pt-BR': 'Se você já sabe a próxima linha, espere aqui fora.' }
export const hear1313 = 'caneta'

/** The cover: she is still being worked out. Half of her is chalk, the other half is fur. */
export const emblem1313: Emblem = ['w', 'l', ({ w }) => {
  const CH = '#eaf1e6'
  const half = (d: string) => s(d, CH, 8)
  const tuft = (x: number, y: number, a: number, col: string) => G(`translate(${x} ${y}) rotate(${a})`, p('M-9 0L0 -26L9 0z', col))
  return r(0, 0, 400, 440, '#8a5a2c') + r(18, 20, 364, 400, '#25443a') + e(120, 356, 90, 34, '#31534a') + e(300, 80, 80, 26, '#31534a')
    // 2x + 5 =
    + s('M46 62Q66 38 80 62Q84 84 46 114H88M104 76L142 114M142 76L104 114M172 94h34M189 77v34M262 50H232L229 78Q264 72 262 98Q256 122 226 112M292 86h40M292 104h40', CH, 8)
    // right half, in fur
    + p('M200 196C262 188 322 206 340 262C352 306 366 350 362 440H200z', '#4d2d18') + X(9, (i) => tuft([352, 360, 366, 368, 330, 306, 344, 270, 240][i], [300, 336, 374, 414, 236, 214, 262, 206, 202][i], [78, 82, 86, 90, 44, 26, 60, 12, 4][i], '#4d2d18'))
    + c(284, 186, 34, '#7a4a26') + c(284, 186, 17, '#3a2214') + X(5, (i) => tuft([256, 276, 296, 312, 318][i], [160, 153, 156, 168, 186][i], [-24, -8, 14, 40, 68][i], '#7a4a26'))
    + p('M200 172C262 170 308 214 312 274C312 330 262 366 200 368z', '#8a562e') + X(8, (i) => tuft([308, 313, 312, 304, 290, 270, 246, 222][i], [240, 264, 290, 312, 332, 348, 360, 366][i], [84, 92, 104, 118, 134, 148, 160, 172][i], '#8a562e')) + p('M216 180C258 184 286 208 294 246C262 226 232 220 216 222z', '#a8713f')
    + p('M200 268C232 268 250 290 248 318C244 342 224 350 200 350z', '#dab783') + p('M200 276H214Q226 278 220 292Q212 302 200 302z', '#1d120c') + s('M200 306V326Q222 330 230 340', '#1d120c', 7) + c(250, 256, 10, '#1d120c') + c(253, 252, 3, '#fff') + s('M230 246L270 230', '#2c1a10', 10)
    // left half, still chalk
    + half('M200 172C138 170 92 214 88 274C88 330 138 366 200 368M93 210C74 198 78 156 112 154C130 152 146 164 148 180M104 196C98 184 108 170 122 176M200 268C168 268 150 290 152 318C156 342 176 350 200 350M200 276H186Q174 278 180 292Q188 302 200 302M200 306V326Q178 330 170 340M130 232L170 246M84 262C54 280 40 350 38 440') + O(150, 256, 6, CH, 7)
    + s('M200 172V440', CH, 4, 'stroke-dasharray="2 13"')
    + p('M0 440h400v160H0z', w)
}]
