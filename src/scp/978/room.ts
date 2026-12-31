// SCP-978 for the rest of the site: its waiting room in the building, and its cover. The room is cold, the photos are warm.
import type { Text } from '../../ui/scp-page'
import { at, box, C, clock, dk, E, g, man, mug, P, plant, R, S, shade, strip, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, E as e, G, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const RED = '#d3262e'
const chair = (x: number, f: number, u: number) => at(x, f, `<g transform="scale(${u.toFixed(3)})">${S('M-12 -18L-14 0M12 -18L14 0', '#4d5678', 2.6)}${R(-14, -48, 28, 28, '#4b8f9b', 4)}${R(-16, -22, 32, 5.5, '#38727f', 2.5)}</g>`)
/** An instant photo pinned to the wall, with somebody dancing in it. */
const pinned = (x: number, y: number, q: number, t: number) => at(x, y, `<g transform="rotate(${t}) scale(${(q / 40).toFixed(3)})">${R(-24, -24, 48, 58, '#fffdf6')}${R(-20, -20, 40, 40, '#f3cf9f')}${R(-20, 10, 40, 10, '#a9664a')}${S('M1 4L-3 17M1 4L10 8L15 2', '#1f2a52', 4)}${S('M0 -7L1 4', '#2c3a6b', 9)}${S('M-1 -7L-9 -3L-6 3M2 -7L9 -12L8 -18', '#2c3a6b', 3.4)}${C(-1, -14, 4.4, '#7a4c36')}</g>`)

export const room978: Draw = (w, h) => {
  const f = h - 9
  const u = Math.max(0.55, Math.min(1.2, h / 130))
  const cx = w * 0.2
  const wide = w > 170
  return box(w, h, '#c5cce0', '#6d779b', { dado: '#98a4c4' }) + strip(w * 0.34, w * 0.26, h, '#f4f7ff')
    + clock(w * 0.9, h * 0.2, Math.min(9, w * 0.05)) + pinned(w * 0.36, h * 0.33, Math.min(34, h * 0.24), -4) + (wide ? pinned(w * 0.52, h * 0.3, Math.min(27, h * 0.2), 5) : '')
    // the camera on its legs, and what it lights
    + shade(cx, f, 18 * u) + S(`M${cx} ${f - 44 * u}L${cx - 13 * u} ${f}M${cx} ${f - 44 * u}L${cx + 13 * u} ${f}M${cx} ${f - 44 * u}V${f - 2}`, '#2b2a3b', 2.6 * u)
    + g('a-bob', at(cx, f - 44 * u, `<g transform="scale(${u.toFixed(3)})">${P('M-13 -13L-9 -25H9L15 -13z', RED)}${R(-14, -14, 30, 13, '#1c1a26', 2)}${C(12, -11, 6.4, '#0a0912')}${C(13.4, -11, 3, '#8fa6e0')}${R(1, -23, 7, 5, '#f3f1ea', 1)}</g>`), '--y:1px;--t:4s')
    // they are waiting: one yawns, one looks at the empty chair
    + chair(w * 0.6, f, u) + chair(w * 0.78, f, u) + (wide ? chair(w * 0.93, f, u) : '')
    + man(w * 0.6, f, { sit: true, f: -1, h: 80 * u, coat: '#7b3f6b', hair: 'bun', hr: 3, s: 0, legs: '#2f3a63', a: 34 })
    + man(w * 0.78, f, { sit: true, f: 1, h: 80 * u, coat: '#d9912e', hair: 'curly', hr: 0, s: 3, legs: '#3f5f95', a: 52, hold: mug(-2, 2) })
    + (wide ? mug(w * 0.93 - 3, f - 22 * u) : plant(w * 0.95, f)) + E(w * 0.69, f + 4, w * 0.2, 2, dk('#6d779b', 0.2), 'opacity=".5"')
}
export const ink978: [string, string] = ['#c5cce0', '#1b1a2b']
export const shape978: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note978: Text = { en: 'Pictures are for the file only. If you want yours, ask Teresa. She will not tell you what is in it.', 'pt-BR': 'As fotos são só para a ficha. Se quiser a sua, peça à Teresa. Ela não vai contar o que apareceu.' }
export const hear978 = 'relogio'

/** The camera, and the finch already on its way out of the picture. */
export const emblem978: Emblem = ['w', 'd', () => {
  const bars = X(5, (i) => s(`M${-44 + i * 22} ${i === 0 || i === 4 ? 24 : 34}V${i === 0 || i === 4 ? 96 : 96}`, '#4a3a4f', 4)).replace(/V96/g, 'V100')
  const print = r(-128, -132, 256, 300, '#1b1a2b', 3).replace('/>', ' opacity="0.25"/>') + r(-134, -140, 256, 300, '#fffdf6', 3) + r(-114, -120, 216, 216, '#f3cf9f') + r(-114, 60, 216, 36, '#d99b6c') + r(-114, 54, 216, 8, '#b8764c')
    + G('translate(36 -40)', p('M-54 78V6Q-50 -42 0 -44Q50 -42 54 6V78z', '#f8dfb8') + G('translate(0 -22)', bars) + s('M-54 78V6Q-50 -42 0 -44Q50 -42 54 6V78M-54 20H54', '#4a3a4f', 6) + r(-62, 74, 124, 14, '#4a3a4f', 4) + c(0, -50, 7, '#4a3a4f') + p('M-22 74V30H22V74z', '#f8dfb8') + s('M22 74V30L54 42V84z', '#4a3a4f', 5))
    // a wing and some tail: the rest of it has left
    + p('M-114 -34Q-104 -96 -46 -112Q-52 -94 -42 -92Q-56 -80 -50 -74Q-66 -64 -64 -54Q-82 -42 -92 -14z', '#6e7288') + p('M-114 -30Q-94 -78 -62 -92Q-78 -56 -92 -18z', '#9aa0b4') + p('M-114 -38Q-92 -34 -84 -12Q-92 6 -114 8z', '#8f93a6') + p('M-92 -14L-38 12L-44 -2L-32 -5L-86 -28z', '#2a2937') + s('M-52 2l4 -8M-61 -2l4 -8', '#fffdf6', 3.4)
  return r(0, 0, 400, 600, '#c5cce0') + X(5, (i) => r(20 + i * 90, 0, 3, 300, '#b3bbd4')) + r(0, 300, 400, 300, '#98a4c4') + r(0, 294, 400, 10, '#7682a8') + r(0, 437, 400, 163, '#c5cce0')
    + G('translate(206 162) rotate(5)', print)
    + e(200, 436, 160, 8, '#6d779b')
    + p('M88 344L116 292Q120 284 132 284H268Q280 284 284 292L312 344z', '#d3262e') + p('M88 344L116 292Q118 287 124 285L150 344z', '#a81a24') + r(76, 338, 248, 98, '#1c1a26', 12) + r(108, 296, 58, 30, '#f3f1ea', 5) + r(236, 296, 44, 26, '#0f0e17', 5) + c(200, 356, 48, '#0f0e17') + c(200, 356, 37, '#33324a') + c(200, 356, 24, '#0a0912') + c(191, 346, 8, '#8fa6e0') + c(110, 366, 11, '#e4303a') + r(112, 414, 176, 10, '#06060c', 5)
}]
