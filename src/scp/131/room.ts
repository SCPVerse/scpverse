// SCP-131 for the rest of the site: its stretch of corridor in the building, and its cover. A trolley nobody is pushing, a
// waxed floor, and two blue eyes round the corner.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, g, many, P, paper, R, S, shade, strip, vent, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, E as e, G, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const ORANGE = '#d2602a'
const MUSTARD = '#dda62c'
const BLUE = '#2f86de'
/** One of them, `u` to the unit, 32 units tall, with its eye over to one side. */
const pod = (x: number, y: number, u: number, f: string, look = -1) => at(x, y, `<g transform="scale(${u.toFixed(3)})">${C(0, -5, 5, dk(f, 0.55))}${P('M0 -33Q3 -26 8.4 -21C13 -14 10 -5 0 -5C-10 -5 -13 -14 -8.4 -21Q-3 -26 0 -33z', f)}${C(look * 2.6, -15.6, 7.4, dk(f, 0.25))}${C(look * 2.6, -15.6, 6.2, '#fffaf0')}${C(look * 4.6, -15.6, 3.9, BLUE)}${C(look * 5, -15.6, 1.9, '#0c1322')}${C(look * 4.6 - 1.4, -17.4, 0.9, '#fff')}</g>`)

export const room131: Draw = (w, h) => {
  const f = h - 9
  const u = Math.max(0.5, Math.min(1.05, h / 135))
  const px = w * 0.62
  const pw = Math.max(16, w * 0.11)
  const cx = w * 0.16
  const cw = Math.min(62, w * 0.3)
  const top = f - Math.min(46, h * 0.34)
  return box(w, h, '#f1e4ca', '#cdb88f', { dado: '#dac8a4' }) + strip(w * 0.2, w * 0.22, h, '#fffbe8') + (w > 150 ? strip(w * 0.76, w * 0.14, h, '#fffbe8') : '')
    + vent(w * 0.8, f - 22, Math.min(30, w * 0.13), '#8a7455') + paper(w * 0.44, h * 0.24, 17, 22, -3) + paper(w * 0.44 + 21, h * 0.26, 14, 15, 4)
    // they look out from behind it, one above the other, and duck when somebody comes
    + g('ht', pod(px + 3, f, u, ORANGE) + at(0, 0, pod(px + 5, f - 27 * u, u, MUSTARD), 'a-bob', '--y:2px;--t:2.7s'), '--hx:-11px')
    + R(px, 7, pw, f - 1, '#fbf3e2') + R(px, 7, 2.5, f - 1, '#d9c8a4') + R(px + pw - 4, 7, 4, f - 1, '#cdb98f') + R(px - 1, f - 4, pw + 2, 6, '#8a7455')
    // the trolley
    + shade(cx + cw / 2, f, cw * 0.6) + S(`M${cx + 3} ${f - 6}V${top - 9}H${cx - 6}M${cx + cw - 3} ${f - 6}V${top}`, '#40362d', 3) + S(`M${cx - 2} ${f - 14}L${cx - 6} ${top - 34}`, '#a9793f', 2.4) + P(`M${cx - 8} ${f - 2}l3 -13h6l4 13z`, '#efe3cb')
    + R(cx, top, cw, 4.5, '#fbf4e6', 1) + R(cx, top + 4, cw, 2, '#40362d') + R(cx, f - 15, cw, 3.5, '#40362d', 1) + many(3, (i) => R(cx + cw * 0.45 + i * 0.8, f - 18.5 - i * 3.2, cw * 0.4 - i * 1.6, 3, i % 2 ? '#e8dbc1' : '#fffaf0', 1))
    + C(cx + 8, f - 4.5, 4.5, '#40362d') + C(cx + cw - 8, f - 4.5, 4.5, '#40362d') + C(cx + 8, f - 4.5, 1.8, '#cbbd9f') + C(cx + cw - 8, f - 4.5, 1.8, '#cbbd9f')
    + R(cx + cw * 0.14, top - 8, 7, 8, '#96452a', 1) + R(cx + cw * 0.42, top - 6, 12, 6, '#9fb07f', 2) + C(cx + cw * 0.42 + 4, top - 3, 1.3, '#5f6f45') + C(cx + cw * 0.42 + 8.5, top - 3.4, 1, '#5f6f45') + R(cx + cw * 0.74, top - 4, 12, 4, '#33261b', 1)
    // what the wax gives back
    + E(px - 2, f + 5, 3, 1.4, BLUE, 'opacity=".55"') + E(px + 1, f + 8, 3, 1.2, BLUE, 'opacity=".35"')
}
export const ink131: [string, string] = ['#f1e4ca', '#33261b']
export const shape131: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note131: Text = { en: 'If the two of them leave with you, then you are where they are. Tell the desk.', 'pt-BR': 'Se os dois saírem com você, é com você que eles estão. Avise a mesa.' }
export const hear131 = 'vassoura'

/** A cover of its own: both of them in a doorway, and the doorway upside down in the floor. The one in emblems-loved-b.ts still stands. */
export const emblem131: Emblem = ['w', 'l', ({ w }) => {
  const one = (x: number, f: string, d: string, o: number, look: number) => G(`translate(${x} ${o ? 334 : 326}) scale(5.4 ${o ? -5.4 : 5.4})`, c(0, -5, 5.2, d) + c(0, -5, 1.8, f) + p('M0 -34Q3 -27 8.6 -21.4C13.4 -14 10.4 -5 0 -5C-10.4 -5 -13.4 -14 -8.6 -21.4Q-3 -27 0 -34z', f) + c(look * 1.6, -15.8, 7.7, d) + c(look * 1.6, -15.8, 6.5, '#fffaf0') + c(look * 3, -15.8, 4.5, BLUE) + c(look * 3.2, -15.8, 2.4, '#0c1322') + r(look * 3 - 3, -19.4, 3, 1.2, '#fff', 0.6))
  const two = (o: number) => one(136, ORANGE, '#8a330f', o, 1) + one(268, MUSTARD, '#8a620f', o, -1)
  return r(0, 0, 400, 330, '#f1e4ca') + r(0, 214, 400, 116, '#dac8a4') + r(0, 208, 400, 8, '#b59c72') + r(84, 24, 232, 306, '#40362d') + r(98, 38, 204, 292, '#241d18') + r(0, 330, 400, 110, '#cdb88f') + two(1)
    + p('M0 330H400V440H0z', 'rgb(205 184 143 / 0.66)') + r(0, 328, 400, 5, '#8a7455') + X(3, (i) => s(`M${30 + i * 130} ${372 + i * 22}h${70 - i * 8}`, '#e6d6b2', 6)) + e(136, 333, 44, 5, '#33261b') + e(268, 333, 44, 5, '#33261b') + two(0) + p('M0 440h400v160H0z', w)
}]
