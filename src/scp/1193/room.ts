// SCP-1193 for the rest of the site: its room at the Site and its cover. Whoever wires it only has to import these.
import { at, box, C, E, many, P, R, S, shade, T, type Draw } from '../../views/rooms/art'
import { C as c, E as e, G, O, P as p, S as s, X, type Emblem } from '../../ui/cover-ink'

/** Wall and accent of its room at the Site. */
export const ink1193: [string, string] = ['#e6cfb3', '#f2b526']

const phone = (x: number, y: number, k: number) =>
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})">${P('M-24 0Q-27 0 -26 -4Q-24 -14 -18 -22H18Q24 -14 26 -4Q27 0 24 0z', '#f2b526', '#7a4409', 1.4)}${P('M-24 -24Q-25 -31 -17 -32Q0 -38 17 -32Q25 -31 24 -24H14V-28H-14V-24z', '#ffcf4d', '#7a4409', 1.4)}${C(0, -11, 8.5, '#fbf4e2')}${C(0, -11, 3.4, '#8f979c')}</g>`

/** A basement with the morning coming in: a drawing too long for the wall, the drain, and the yellow telephone. */
export const room1193: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(w / 220, h / 150)
  const px = w * 0.13
  const pw = 34 * u
  const dx = w * 0.42
  const tx = w * 0.6
  const tw = Math.min(w * 0.33, 92 * u)
  const ty = f - 34 * u
  const wx = w * 0.56
  const ww = 62 * u
  const elbows = many(5, (i) => `${i ? 'L' : 'M'}${(px + pw * (i % 2 ? 0.68 : 0.36)).toFixed(1)} ${(26 * u + i * ((f - 34 * u) / 5)).toFixed(1)}`)
  return box(w, h, '#e6cfb3', '#7d6774', { dado: '#5f978e' })
    // the street, at the height of the feet
    + R(wx - 2, 12, ww + 4, 17 * u + 4, '#39454b') + R(wx, 14, ww, 17 * u, '#9fcbd8') + P(`M${wx} ${14 + 12 * u}h${ww * 0.2}l${3 * u} -${4 * u}h${ww * 0.2}l${3 * u} ${4 * u}H${wx + ww}v${3 * u}H${wx}z`, '#b98f8f') + R(wx, 14 + 14.500 * u, ww, 2.500 * u, '#d9b083') + many(3, (i) => R(wx + (ww * (i + 1)) / 4 - 1, 14, 2, 17 * u, '#39454b'))
    + `<g class="lit">${P(`M${wx} ${14 + 17 * u}h${ww}L${dx + 26 * u} ${f}H${dx - 34 * u}z`, '#fff3d2', '', 0, 'opacity=".22"')}</g>`
    // the paper
    + R(px + 2, 12, pw, f - 8, '#00000022') + R(px, 10, pw, f - 6, '#fbf4e2') + R(px - 3, 8, pw + 6, 4, '#24474f') + S(elbows, '#4a4660', 6 * u) + S(elbows, '#fbf4e2', 3.6 * u) + E(px + pw / 2, f + 3, pw / 2 + 3, 3, '#e4d5b8')
    // the drain, and the line that comes out of it
    + E(dx, f, 15 * u, 5 * u, '#b9a79b') + E(dx, f, 12 * u, 4 * u, '#6f7d85') + E(dx, f, 8 * u, 2.700 * u, '#171221') + many(3, (i) => R(dx - 5 * u + i * 4.200 * u, f - 2.400 * u, 1.500 * u, 4.800 * u, '#aab5ba'))
    + `<g class="ht" style="--hr:.6deg">${S(`M${dx + 3 * u} ${f - 3 * u}C${dx + 6 * u} ${f - 20 * u} ${dx + 6 * u} ${ty - 26 * u} ${dx + 12 * u} ${ty - 26 * u}H${tx + tw - 8 * u}q${4 * u} 0 ${4 * u} ${5 * u}V${ty - 3 * u}`, '#c98a1d', 1.8)}</g>`
    // the table, three needles, the telephone
    + shade(tx + tw / 2, f, tw * 0.5) + R(tx, ty, tw, 4 * u, '#83c2b5', 1) + R(tx + 3 * u, ty + 4 * u, tw - 6 * u, 14 * u, '#24474f') + R(tx + 3 * u, ty + 4 * u, 3 * u, f - ty - 4 * u, '#17313a') + R(tx + tw - 6 * u, ty + 4 * u, 3 * u, f - ty - 4 * u, '#17313a')
    + R(tx + 4 * u, ty - 17 * u, 30 * u, 17 * u, '#efe6d2', 2) + R(tx + 6 * u, ty - 15 * u, 21 * u, 13 * u, '#fdfaef') + `<g class="hv">${many(3, (i) => S(`M${tx + 7 * u} ${ty - (12.500 - i * 4) * u}h${8 * u}l${1.500 * u} -${(1 + i) * u}l${2 * u} ${(2 + i * 1.500) * u}l${1.500 * u} -${(1 + i * 0.500) * u}h${5 * u}`, '#2b2f63', 1.1))}</g>`
    + at(tx + tw - 25 * u, ty, `<g class="ht" style="--hr:2deg">${phone(0, 0, 0.72 * u)}</g>`)
    + (w > 170 ? R(w * 0.42, 34 * u, 12 * u, 14 * u, '#fdf8ea') + R(w * 0.42, 34 * u, 12 * u, 3 * u, '#d5472c') + T(w * 0.42 + 6 * u, 45.500 * u, '5', 7 * u, '#2a2438') : '')
}

/** The cover: a yellow telephone up here, and its line going down past the drain, one elbow after another. */
export const emblem1193: Emblem = ['w', 'l', ({ d, l, a, m }) =>
  p('M0 190H400V600H0z', m) + p('M0 190H400V204H0z', d)
  // the arm, far longer than the cover
  + s('M200 214L200 262L262 330L146 412L258 498L160 620', d, 66) + s('M200 214L200 262L262 330L146 412L258 498L160 620', l, 50)
  + X(4, (i) => { const y = [330, 412, 498][i] ?? 0, x = [262, 146, 258][i] ?? 0, k = i % 2 ? 1 : -1; return y ? s(`M${x + k * 20} ${y - 9}q${-k * 12} 5 ${-k * 22} 4M${x + k * 20} ${y + 9}q${-k * 10} -2 ${-k * 18} -4`, d, 4) : '' })
  // the hand, under the bars
  + X(4, (i) => s(`M${176 + i * 16} 246L${170 + i * 20} ${[214, 206, 208, 218][i]}`, d, 20) + s(`M${176 + i * 16} 246L${170 + i * 20} ${[214, 206, 208, 218][i]}`, l, 11)) + s('M176 268L148 244', d, 22) + s('M178 268L148 244', l, 12) + p('M170 240H230V276H170z', l)
  + e(200, 197, 92, 15, d) + X(5, (i) => p(`M${128 + i * 32} 186h13v22h-13z`, a))
  // it goes on behind the number
  + p('M0 436H400V600H0z', d)
  // the telephone
  + G('translate(200 172)', p('M-84 0Q-96 0 -92 -16Q-84 -56 -62 -82H62Q84 -56 92 -16Q96 0 84 0z', a) + s('M-84 0Q-96 0 -92 -16Q-84 -56 -62 -82H62Q84 -56 92 -16Q96 0 84 0z', d, 7) + p('M-92 -88Q-98 -118 -66 -122Q0 -142 66 -122Q98 -118 92 -88H56V-102H-56V-88z', a) + s('M-92 -88Q-98 -118 -66 -122Q0 -142 66 -122Q98 -118 92 -88H56V-102H-56V-88z', d, 7) + c(0, -42, 30, l) + O(0, -42, 30, d, 6) + X(8, (i) => c(Math.cos(i * 0.62 - 2.2) * 19, -42 + Math.sin(i * 0.62 - 2.2) * 19, 4, d)))]
