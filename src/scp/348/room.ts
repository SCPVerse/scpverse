// SCP-348 for the rest of the site: its room at the Site and its cover. Whoever wires it only has to import these.
import { at, box, C, E, g, lamp, man, many, P, R, S, shade, steam, table, type Draw } from '../../views/rooms/art'
import { C as c, E as e, G, P as p, S as s, X, type Emblem } from '../../ui/cover-ink'

/** A kitchen table on a rainy day, a full bowl, a chair pulled out, and the survey in somebody's hand. */
export const room348: Draw = (w, h) => {
  const f = h - 9
  const x = w * 0.42
  const ty = f - 30
  const wx = w * 0.14
  const ww = Math.min(w * 0.28, 74)
  const wh = h * 0.34
  const petal = (px: number, py: number) => many(5, (i) => C(px + Math.cos(i * 1.257) * 2, py + Math.sin(i * 1.257) * 2, 1.5, '#6f9fd0')) + C(px, py, 0.9, '#fdfbf2')
  return box(w, h, '#c98a6b', '#7a4636', { dado: '#b5714f' }) + R(wx - 4, 14, ww + 8, wh + 8, '#fdf6e4', 1) + R(wx, 18, ww, wh, '#8fa6ba')
    + many(6, (i) => at(wx + 6 + (i * (ww - 12)) / 5, 18 + ((i * 13) % (wh * 0.6)), S('M0 0v6', '#e4eef6', 1.500, 'opacity=".8"'), 'a-drip', `--y:${(wh * 0.3).toFixed(0)}px;--l:-${i * 0.9}s`)) + S(`M${wx + ww / 2} 18v${wh}M${wx} ${18 + wh / 2}h${ww}`, '#fdf6e4', 3)
    + lamp(x, h, { c: '#4a83bb', len: 10 }) + shade(x, f, w * 0.2)
    // a chair, pulled out for whoever comes
    + `<g class="ht" style="--hx:7px">${S(`M${x - w * 0.24 - 8} ${f}v-44M${x - w * 0.24 + 8} ${f}v-20M${x - w * 0.24 - 8} ${f - 20}h17M${x - w * 0.24 - 8} ${f - 32}h1`, '#5a2f22', 3.500)}</g>`
    + table(x - w * 0.18, ty, w * 0.36, '#e9dcc0', h) + many(4, (i) => R(x - w * 0.18 + (i * w * 0.36) / 4, ty, w * 0.045, 5.500, '#c2412d', 0, 'opacity=".55"'))
    + E(x, ty - 14, 17, 4.500, '#dfe6ea') + E(x, ty - 13.500, 14.500, 3.300, '#e6a83c') + C(x - 6, ty - 14, 1.500, '#e4702a') + C(x + 5, ty - 13, 1.500, '#6aa64e')
    + P(`M${x - 17} ${ty - 14}a17 4.500 0 0 0 34 0q-2 10-10 13h-14q-8-3-10-13z`, '#fdfdfb') + petal(x - 8, ty - 6) + petal(x + 7, ty - 5) + g('hv', steam(x - 4, ty - 20, '#fff', 2.500))
    + (w > 120 ? man(w * 0.82, f, { f: -1, coat: '#5f7f8f', s: 3, hr: 4, hair: 'bun', a: 74, hold: R(-3, -11, 12, 16, '#fdf6e4', 1) + S('M0 -7h6M0 -3h6M0 1h4', '#35506e', 1), ac: 'ht', as: '--hr:-16deg' }) : '')
    + (w > 180 ? g('sn', S(`M${x - 24} ${ty - 1}h-10`, '#cfd6da', 2) + E(x - 37, ty - 1.500, 3.500, 1.800, '#cfd6da')) : '')
}

/** The cover: the bowl from above, soup nearly gone, and something blue at the bottom. */
export const emblem348: Emblem = ['w', 'l', ({ l, d }) =>
  p('M0 0h400v440H0z', '#a3412d') + p('M0 440h400v160H0z', '#7d2f22') + X(5, (i) => p(`M${i * 92 - 20} 0h46v440h-46zM0 ${i * 92 + 10}h400v46H0z`, 'rgba(255,240,220,.1)')) + e(214, 236, 172, 172, 'rgba(40,10,8,.35)') + c(200, 216, 172, l) + c(200, 216, 158, '#fffdf6') + `<circle cx="200" cy="216" r="146" fill="none" stroke="#8db7dc" stroke-width="7"/>`
  + X(5, (i) => G(`translate(${200 + Math.cos(i * 1.257 + 0.94) * 118} ${216 + Math.sin(i * 1.257 + 0.94) * 118}) rotate(${i * 31})`, X(5, (k) => G(`rotate(${k * 72})`, p('M0 0C-14 -8 -12 -26 0 -24C12 -26 14 -8 0 0z', '#6f9fd0'))) + c(0, 0, 5, l)))
  + s('M138 190q8 -22 15 0t15 0 15 0 15 0M214 190q8 -18 15 0t15 0 15 0M160 238q8 -20 15 0t15 0 15 0 15 0 15 0', '#4a83bb', 9) + p('M96 290A130 130 0 0 0 304 290Q256 262 200 268Q144 262 96 290z', '#e0a23c') + c(150, 292, 11, '#e4702a') + c(232, 300, 10, '#e4702a') + c(196, 296, 7, '#6aa64e')
  + s('M262 258L372 96', '#cfd6da', 16) + G('translate(248 278) rotate(34)', e(0, 0, 25, 38, '#cfd6da') + e(-3, -2, 16, 27, d === '#cfd6da' ? l : '#b3bdc3'))]

export const ink348: [string, string] = ['#c98a6b', '#4a83bb']
