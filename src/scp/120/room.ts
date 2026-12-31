// SCP-120 for the rest of the site: its room in the building, and its cover.
import type { Text } from '../../ui/scp-page'
import { at, box, C, E, g, glow, many, P, paper, R, S, shade, strip, vent, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, E as e, G, O, P as p, R as r, X, type Emblem } from '../../ui/cover-ink'

/** A pink pool alone on a concrete floor, lit from inside, a pair of yellow boots at its edge and a camera that never looks away. */
export const room120: Draw = (w, h) => {
  const f = h - 9
  const px = w * 0.52
  const rx = Math.min(w * 0.3, 74)
  const k = rx / 60
  const top = f - 17 * k
  const wall = (d: string, fill: string) => P(d, fill)
  const boot = (x: number, y = f) => at(x, y, `<g transform="scale(${(0.9 * k).toFixed(2)})">${P('M-6.500 -23.500H6.500V-8Q15.500 -8 15.500 1H-6.500z', '#a9780c')}${P('M-5 -22H5V-7Q14 -7 14 0H-5z', '#f7c52e')}${R(-5, -22, 10, 4, '#c08c12')}${R(-5, -2, 19, 2.4, '#a9780c')}</g>`)
  return box(w, h, '#c9ccc2', '#a3a79d', { dado: '#b7bbb0' }) + strip(px - w * 0.12, w * 0.24, h, '#fdfdf4') + vent(w * 0.1, 15) + paper(w * 0.13, h * 0.36, 16, 20, -3)
    + glow(px, top, rx * 1.35, '#4fa3ee') + P(`M${px - rx * 0.8} ${top}L${px - rx * 1.05} 12H${px + rx * 1.05}L${px + rx * 0.8} ${top}z`, '#8fc8f8', '', 0, 'opacity=".2"')
    + shade(px, f, rx * 1.1)
    + E(px, top, rx, 7 * k, '#d97a9a') + g('hv', E(px, top, rx * 0.88, 5.4 * k, '#2f8fe4') + E(px, top, rx * 0.6, 3.4 * k, '#7cc0f7') + E(px, top, rx * 0.28, 1.6 * k, '#e4f5ff'))
    + wall(`M${px - rx} ${top}A${rx} ${7 * k} 0 0 0 ${px + rx} ${top}V${f - 5 * k}A${rx} ${6 * k} 0 0 1 ${px - rx} ${f - 5 * k}z`, '#fbaec6')
    + S(`M${px - rx * 0.92} ${top + 8 * k}Q${px} ${top + 16 * k} ${px + rx * 0.92} ${top + 8 * k}`, '#ffd9e4', 3 * k) + S(`M${px - rx} ${top}A${rx} ${7 * k} 0 0 0 ${px + rx} ${top}`, '#ffe6ee', 2)
    + boot(px - rx * 1.34, f - 5 * k) + boot(px - rx * 1.34 - 12 * k)
    // the marks of the order on the wall behind it
    + many(11, (i) => C(px + (i - 5) * Math.min(11, w * 0.045), h * 0.34, 3, ['#2f8fe4', '#fff', '#14101c', '#fff', '#14101c', '#fbd12e', '#9b6030', '#14101c', '#8b959b', '#14101c', '#14101c'][i]))
    + at(w * 0.9, 22, R(-9, -5, 18, 10, '#3a4448', 2) + C(-9, 0, 4, '#1d262b') + C(-9, 0, 1.6, '#e0442f'), 'a-sway', '--r:8deg') + S(`M${w * 0.9} 17V6`, '#3a4448', 3)
}
/** wall, accent */
export const ink120: [string, string] = ['#c9ccc2', '#a83a63']
export const shape120: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note120: Text = { en: 'If it is black, wait outside. Somebody will tell you when it changes.', 'pt-BR': 'Se estiver preta, espere do lado de fora. Alguém avisa quando mudar.' }
export const hear120 = 'ventilacao'

/** The cover: the pool from above, with every place it leads to one inside the other, and two boots at the edge. */
export const emblem120: Emblem = ['w', 'l', ({ w }) => {
  const boot = (x: number, m: number) => G(`translate(${x} 336) scale(${m} 1)`, e(3, 58, 34, 56, 'rgb(40 30 44 / 0.3)') + p('M0 -8C26 -8 36 16 36 44C36 66 28 78 28 96V112H-28V96C-28 78 -36 66 -36 44C-36 16 -26 -8 0 -8z', '#a9780c') + p('M0 -2C21 -2 30 18 30 44C30 64 23 76 23 96V112H-23V96C-23 76 -30 64 -30 44C-30 18 -21 -2 0 -2z', '#f7c52e') + p('M0 6C14 6 22 18 22 34Q0 22 -22 34C-22 18 -14 6 0 6z', '#ffdf6b') + p('M-24 98Q0 84 24 98V112H-24z', '#2c4a55'))
  return r(0, 0, 400, 440, '#c9ccc2') + X(3, (i) => r(0, 90 + i * 130, 400, 3, '#aeb2a7') + r(60 + i * 140, 0, 3, 440, '#aeb2a7')) + c(208, 206, 170, 'rgb(40 30 44 / 0.3)') + c(200, 196, 170, '#d97a9a') + c(200, 196, 163, '#ffc4d6') + c(200, 196, 146, '#c9708f') + c(200, 196, 142, '#2f8fe4')
    + c(200, 196, 118, '#f4fbff') + c(200, 196, 94, '#fbd12e') + c(200, 196, 72, '#9b6030') + c(200, 196, 50, '#a3abb0') + c(200, 196, 30, '#0a0810') + O(200, 196, 130, '#8fc8f8', 3) + O(200, 196, 154, '#fff', 7, 'stroke-dasharray="150 900" stroke-dashoffset="-500"') + boot(146, 1) + boot(254, -1) + p('M0 440h400v160H0z', w)
}]
