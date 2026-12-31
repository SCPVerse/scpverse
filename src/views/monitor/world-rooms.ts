// Y6. The five rooms under the globe as they are in the other worlds (data/realities.ts). What happens in each one follows the canon's
// page and its stories on the wiki, read on 30/12/2026; the rooms themselves are ours.
import { at, box, C, dk, E, g, height, lamp, man, many, mug, P, paper, plant, R, S, shade, steam, strip, T, table, type Draw } from '../rooms/art'

const pt = (L: string) => L !== 'en'
type Set5 = Record<'dispatch' | 'cameras' | 'shift' | 'daily' | 'bench', Draw>

// ------------------------------------------------------------ NIGHTFALL: no sun, no power, a red moon
const WAX = '#f3e3bd', MOON = '#e4513a'
/** A candle with its foot at x, y. Its light is three flat rings, as every small light of the Site. */
const candle = (x: number, y: number, t = 14, r = 46) => g('a-pulse', [1, 0.66, 0.38].map((k) => C(x, y - t - 5, r * k, '#ffab3d', 'opacity=".11"')).join(''), '--o:.75;--p:1;--t:1.9s')
  + P(`M${x - 6} ${y}q6 2.500 12 0v-2.500h-12z`, '#8a5a24') + R(x - 3, y - t - 1, 6, t, WAX, 1) + R(x + 1, y - t - 1, 2, t, '#d3bd8c', 1) + P(`M${x - 3} ${y - t + 3}q-3 1-2 6l2 0z`, WAX) + S(`M${x} ${y - t}v-3`, '#2a130c', 1.2) + P(`M${x} ${y - t - 12}q4.500 6 0 10q-4.500-4 0-10z`, '#ffcf5a') + P(`M${x} ${y - t - 8}q2.200 3 0 5.500q-2.200-2.500 0-5.500z`, '#fff6cf')
const NIGHTF = '#1b080a'
/** A pointed window on the red moon, with roofs of the city under it. */
const gothic = (x: number, y: number, w: number, h: number, id: string, inside = '') => {
  const d = `M${x} ${y + h}V${y + h * 0.42}Q${x} ${y + h * 0.1} ${x + w / 2} ${y}Q${x + w} ${y + h * 0.1} ${x + w} ${y + h * 0.42}V${y + h}z`
  return P(d, '#5b1712', '#1a0709', 7) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${P(`M${x} ${y + h * 0.4}H${x + w}V${y + h}H${x}z`, '#7a2018') + C(x + w * 0.64, y + h * 0.36, Math.min(w, h) * 0.24, MOON) + C(x + w * 0.64 - 3, y + h * 0.36 - 3, Math.min(w, h) * 0.17, '#f2745a')
    + P(`M${x} ${y + h}V${y + h * 0.76}l${w * 0.1}-${h * 0.09} ${w * 0.1} ${h * 0.09}v-${h * 0.05}h${w * 0.16}v-${h * 0.14}l${w * 0.05}-${h * 0.12} ${w * 0.05} ${h * 0.12}v${h * 0.17}h${w * 0.14}l${w * 0.12}-${h * 0.1} ${w * 0.12} ${h * 0.1}H${x + w}V${y + h}z`, '#2a0a0d') + inside}</g>` + S(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.52}H${x + w}`, '#1a0709', 3) + R(x - 7, y + h, w + 14, 5, '#5a2a20', 1)
}
const night: Set5 = {
  // the cord is cut and the exchange is dark; there is light under the door, and a shadow in it
  dispatch: (w, h) => {
    const f = h - 9, ty = f - 36, dx = w * 0.74, dw = Math.min(50, w * 0.17), dh = Math.min(96, h * 0.7)
    return box(w, h, '#43301a', NIGHTF, { dado: '#352413' }) + R(w * 0.27, 14, w * 0.36, h * 0.36, '#22100f', 3) + many(12, (i) => C(w * 0.31 + (i % 4) * w * 0.092, 25 + Math.floor(i / 4) * h * 0.11, 4, '#6b4a24') + C(w * 0.31 + (i % 4) * w * 0.092, 25 + Math.floor(i / 4) * h * 0.11, 1.700, '#140808')) + S(`M${w * 0.31} 25q8 34 -4 ${h * 0.3}M${w * 0.494} 25q14 30 6 ${h * 0.34}`, '#8a642c', 2)
      + R(dx - 5, f - dh - 5, dw + 10, dh + 5, '#1a0709') + R(dx, f - dh, dw, dh, '#6a3a22') + many(3, (i) => R(dx + 3 + (i * (dw - 6)) / 3, f - dh + 4, (dw - 12) / 3, dh - 8, i === 1 ? '#5c301b' : '#754428')) + R(dx, f - dh * 0.8, dw, 4, '#2b1210') + R(dx, f - dh * 0.24, dw, 4, '#2b1210') + C(dx + 7, f - dh * 0.46, 2.600, '#c8942f')
      + R(dx + 1, f - 3, dw - 2, 3.500, '#ffb04a') + R(dx + dw * 0.3, f - 3, dw * 0.13, 3.500, '#3a130c') + R(dx + dw * 0.56, f - 3, dw * 0.13, 3.500, '#3a130c') + P(`M${dx + 2} ${f}h${dw - 4}l12 9h-${dw + 20}z`, '#ffb04a', '', 0, 'opacity=".28"') + S(`M${dx - 13} ${f - dh * 0.62}l-8-4M${dx - 14} ${f - dh * 0.5}h-9M${dx - 13} ${f - dh * 0.38}l-8 4`, '#ffd9a0', 3, 'class="a-blink" style="--l:-1s"')
      + table(w * 0.12, ty, w * 0.5, '#5a3018', h) + at(w * 0.31, ty, P('M-19 0q2-15 19-15t19 15z', '#7d1f18') + C(0, -6, 5.500, '#d8bf94') + C(0, -6, 2, '#5a130e') + P('M-24 -13q24-14 48 0l-5 7q-19-9-38 0z', '#9c2b20')) + S(`M${w * 0.31 + 18} ${ty - 3}q12 8 16 2q4 14 1 22`, '#451009', 2.4) + S(`M${w * 0.31 + 33} ${ty + 21}l3 5m-3-5l-3 5`, '#c8942f', 1.2) + candle(w * 0.47, ty, 16, 58)
      + man(w * 0.6, f, { f: 1, coat: '#7a5442', open: '#2b1512', s: 1, hair: 'bun', hr: 0, a: 34, b: 12, legs: '#1c0b0d' })
  },
  // the screens died with the light: one window does the work of all of them
  cameras: (w, h) => {
    const f = h - 9, sw = w * 0.17
    return box(w, h, '#33121a', NIGHTF, { dado: '#280d14' }) + [0, 1].map((k) => { const x = k ? w - 18 - sw : 18; return many(3, (i) => R(x, 14 + i * (h * 0.235), sw, h * 0.2, '#160709', 3) + R(x + 3, 17 + i * (h * 0.235), sw - 6, h * 0.2 - 6, '#241014', 2) + P(`M${x + 5} ${19 + i * h * 0.235}h${sw * 0.3}l-6 ${h * 0.14}h-${sw * 0.1}z`, '#fff', '', 0, 'opacity=".06"')) }).join('')
      + gothic(w * 0.32, 14, w * 0.36, f - 42, 'nwc', at(w * 0.33, f - 30, g('a-x', [0, 14, 28].map((d) => P(`M${d} 0v-13q0-5 4-5t4 5v13z`, '#120506') + R(d + 1, -22, 6, 3.500, '#120506') + S(`M${d + 9} -16v-8`, '#120506', 1.4)).join('') + C(37, -20, 2.600, '#ffcf5a'), `--x:${(w * 0.2).toFixed(0)}px;--t:12s`)))
      + P(`M${w * 0.29} 10q8 ${h * 0.4} -6 ${f - 24}h${w * 0.07}q14 -${h * 0.3} 6 -${f - 24}z`, '#8a2a22') + P(`M${w * 0.71} 10q-8 ${h * 0.4} 6 ${f - 24}h-${w * 0.09}q-10 -${h * 0.3} -2 -${f - 24}z`, '#6d1d18') + S(`M${w * 0.27} 10H${w * 0.73}`, '#c8942f', 3)
      + candle(w * 0.2, f - 2, 12, 34) + man(w * 0.655, f + 1, { f: -1, back: true, coat: '#3a4664', hat: 'cap', s: 3, a: 60, b: 14, legs: '#160709' })
  },
  // the clock says noon. The whistle has gone, and outside it is as dark as ever
  shift: (w, h, L) => {
    const f = h - 9, ty = f - 34
    return box(w, h, '#2c1c36', NIGHTF, { dado: '#22152b' }) + gothic(w * 0.4, 13, w * 0.24, h * 0.5, 'nws') + C(w * 0.19, 16 + h * 0.15, 21, '#1a0709') + C(w * 0.19, 16 + h * 0.15, 18, WAX) + S(`M${w * 0.19} ${16 + h * 0.15}v-14M${w * 0.19} ${16 + h * 0.15}v-9`, '#1d1512', 2.6) + many(4, (i) => C(w * 0.19 + Math.sin(i * 1.571) * 14.500, 16 + h * 0.15 - Math.cos(i * 1.571) * 14.500, 1.400, '#1d1512'))
      + R(w * 0.75, 16, w * 0.16, h * 0.3, '#5a2a20', 1) + R(w * 0.75 + 3, 19, w * 0.16 - 6, h * 0.3 - 6, WAX) + T(w * 0.83, 32, pt(L) ? '2º' : '2nd', 13, '#8a2a18') + S(`M${w * 0.78} 39h${w * 0.1}M${w * 0.78} 46h${w * 0.07}`, '#b89a68', 2.4)
      + table(w * 0.16, ty, w * 0.66, '#5a3018', h) + many(4, (i) => candle(w * (0.23 + i * 0.085), ty, [15, 9, 12, 5][i], [40, 26, 30, 18][i])) + mug(w * 0.7, ty, '#8a8172') + man(w * 0.66, f, { sit: true, f: -1, coat: '#3f4c70', hat: 'cap', s: 1, a: 56, cls: 'a-nod', noshade: true, legs: '#160709' })
  },
  // yesterday's murder: claw marks down the wall, and somebody who draws the curtain
  daily: (w, h) => {
    const f = h - 9, ty = f - 34
    return box(w, h, '#1f3330', NIGHTF, { dado: '#182825' }) + many(4, (i) => { const x = w * 0.58 + i * 14, y = 15 + [6, 0, 2, 10][i], l = h * [0.3, 0.38, 0.36, 0.26][i]; return P(`M${x} ${y}q5 ${l * 0.5} -4 ${l}q-3 -${l * 0.5} 0 -${l}z`, '#0f0405', '#0f0405', 2.4) + S(`M${x + 3.5} ${y + 4}q4 ${l * 0.45} -3 ${l * 0.8}`, '#6d8078', 1.2) })
      + table(w * 0.15, ty, w * 0.7, '#5a3018', h) + candle(w * 0.31, ty, 15, 50) + at(w * 0.56, ty, g('ht', P('M-25 0V-22H25V0z', '#d9b478') + P('M-25 -22L0 -7L25 -22z', '#bf9455') + S('M-25 -22L0 -7L25 -22', '#7a4a20', 2) + C(0, -8, 5.500, '#8a1610') + P('M-2.500 -9l2.500-3 2.500 3-2.500 4z', '#d8604a'), '--hy:-9px;--hr:-4deg')) + P(`M${w * 0.72} ${ty}q3-3 6 0t7-1l1 1z`, '#8a1610')
      + man(w * 0.11 + 6, f - 1, { coat: '#6a4a5e', s: 0, hr: 1, a: 70, hair: 'bob', legs: '#160709' })
  },
  // a flask of what comes out of the hill at Glastonbury: the only white thing in the city
  bench: (w, h) => {
    const f = h - 9, ty = f - 32, x = w * 0.42
    return box(w, h, '#45302b', NIGHTF, { dado: '#372420' }) + R(w * 0.6, 24, w * 0.3, 5, '#6a3a22') + many(4, (i) => P(`M${w * 0.625 + i * w * 0.068} 24v-${[9, 13, 8, 12][i]}h${w * 0.045}v${[9, 13, 8, 12][i]}z`, ['#4a5a4a', '#7d3a22', '#8a642c', '#3f4c70'][i])) + table(w * 0.1, ty, w * 0.62, '#5a3018', h) + candle(w * 0.2, ty, 15, 44)
      + g('a-pulse', [30, 21].map((r) => C(x, ty - 15, r, '#fff6e6', 'opacity=".12"')).join(''), '--o:.5;--p:1;--t:3s') + S(`M${x - 12} ${ty}v-6h24v6`, '#8a642c', 2.4) + P(`M${x - 4} ${ty - 34}h8v12q10 4 10 13q0 7-8 7h-12q-8 0-8-7q0-9 10-13z`, '#c9b8b0', '', 0, 'opacity=".55"') + P(`M${x - 13} ${ty - 11}q6-4 13 0t13 0q1 9-7 9h-12q-8 0-7-9z`, '#fffaf0') + P(`M${x - 9} ${ty - 18}q-3 4-2 9`, 'none', '#fff', 2) + R(x - 6, ty - 37, 12, 4, '#8a5a24', 1)
      + S(`M${w * 0.66} ${ty}V${ty - 40}L${x + 22} ${ty - 46}`, '#8a642c', 3) + g('ht', C(x + 14, ty - 42, 12, '#ffe9c4', 'opacity=".4"') + C(x + 14, ty - 42, 12, 'none', 'stroke="#c8942f" stroke-width="3"'), '--hx:-9px;--hy:20px') + man(w * 0.87, f - 1, { f: -1, coat: '#b9a58e', open: '#4a2a2a', s: 3, a: 78, hair: 'bun', legs: '#160709' })
  },
}

// ------------------------------------------------------------ Broken Masquerade: the secret is out, and there are visitors
const child = (x: number, y: number, c: string, s: number, hr: number, hair: 'bob' | 'curly' | 'short' | 'bun', a = 12, f: 1 | -1 = 1) => man(x, y, { f, h: height() * 0.66, coat: c, s, hr, hair, a, ac: a > 90 ? 'a-sway' : '', as: '--r:10deg;--t:1.2s', legs: '#2a3f5a' })
const masq: Set5 = {
  dispatch: (w, h) => {
    const f = h - 9, ty = f - 36
    return box(w, h, '#dfe9ef', '#8ba0b2', { dado: '#c5d5e0' }) + strip(w * 0.3, w * 0.4, h, '#ffffff') + R(16, 16, w * 0.23, h * 0.42, '#fffdf6') + R(16, 16, w * 0.23, 13, '#c4101f') + many(15, (i) => R(20 + (i % 5) * (w * 0.23 - 8) / 5, 34 + Math.floor(i / 5) * 12.500, (w * 0.23 - 8) / 5 - 3, 9, i % 5 === 1 ? '#f6d2c4' : '#e2e8ec')) + C(20 + (w * 0.23 - 8) / 5 * 1.4, 51, 9, 'none', 'stroke="#c4101f" stroke-width="2.600"')
      + many(3, (i) => at(w * 0.62 + i * w * 0.105, 17 + (i % 2) * 6, `<g transform="rotate(${[-5, 4, -2][i]})">${R(0, 0, w * 0.085, h * 0.23, '#fffdf6') + [C(w * 0.042, 13, 6, '#ffcf5a') + R(4, 22, w * 0.06, 5, '#7fb069'), P(`M5 27l${w * 0.035}-19 ${w * 0.035} 19z`, '#c4101f'), S('M7 26V13h13v13', '#33549c', 3) + C(w * 0.05, 11, 3.500, '#e0a13a')][i]}</g>`))
      + table(w * 0.12, ty, w * 0.6, '#f7fafc', h) + at(w * 0.36, ty, g('a-ring', P('M-19 0q2-15 19-15t19 15z', '#c2281a') + C(0, -6, 5.500, '#f3e6cb') + C(0, -6, 2, '#c2281a') + P('M-24 -13q24-14 48 0l-5 7q-19-9-38 0z', '#e23f2a')) + g('ringing', S('M-29 -24l-7-7M29 -24l7-7M0 -29v-9', '#c4101f', 3.500))) + many(2, (i) => at(w * (0.55 + i * 0.09), ty, P('M-13 0q1-10 13-10t13 10z', ['#33549c', '#1f6d68'][i]) + P('M-16 -9q16-9 32 0l-3 5q-13-6-26 0z', ['#4a6fc0', '#2f8a83'][i]))) + paper(w * 0.18, ty - 3, 22, 3)
      + man(w * 0.86, f - 1, { f: -1, coat: '#33549c', open: '#fdf6e4', s: 2, hair: 'curly', a: 70, ac: 'ht', as: '--hr:-34deg' })
  },
  // the wall is on television: one screen is the news about the wall
  cameras: (w, h, L) => {
    const f = h - 9, cw = (w - 40) / 3, ch = Math.min(38, h * 0.27)
    const wave = (c: string) => C(0, -2, 6, '#e2b08a') + P('M-9 14q1-10 9-10t9 10z', c) + S('M8 6l8-12', '#e2b08a', 3.4)
    const inner = [wave('#e0a13a'), R(-cw / 2, -ch / 2 + 3, cw, ch, '#c4101f') + T(0, 9, pt(L) ? 'AO VIVO' : 'LIVE', 14, '#fff'), wave('#7fb069'), P('M-15 14V-2l15-9 15 9v16z', '#8ba0b2') + R(-4, 4, 8, 10, '#51667c'), '', many(5, (i) => C(-16 + i * 8, 6 - (i % 2) * 4, 4, ['#e2b08a', '#8d5a3b', '#f0c7a4', '#6b4027', '#c98a62'][i]) + R(-20 + i * 8, 10 - (i % 2) * 4, 8, 9, ['#33549c', '#c4101f', '#1f6d68', '#e0a13a', '#7a5a9a'][i], 2))]
    return box(w, h, '#c3d1dc', '#8296a8') + many(6, (i) => { const x = 14 + (i % 3) * (cw + 6), y = 14 + Math.floor(i / 3) * (ch + 8); return R(x - 2, y - 2, cw + 4, ch + 4, '#12233f', 3) + `<clipPath id="mw${i}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="2"/></clipPath><g clip-path="url(#mw${i})">${R(x, y, cw, ch, i === 4 ? '#eaf3f8' : '#a9cbe0') + at(x + cw / 2, y + ch / 2 - 3, inner[i]) + (i === 4 ? many(6, (k) => R(x + 5 + (k % 3) * (cw / 3 - 1), y + 4 + Math.floor(k / 3) * (ch / 2 - 1), cw / 3 - 6, ch / 2 - 6, k === 1 ? '#c4101f' : '#7fa6bf', 1)) : '')}</g>` + at(x, y, R(0, 0, cw, 2, '#fff', 0, 'opacity=".35"'), 'a-scan', `--y:${ch - 2}px;--l:-${i * 0.9}s`) })
      + P(`M${w * 0.1} ${h - 28}H${w * 0.6}L${w * 0.64} ${h - 8}H${w * 0.05}z`, '#51667c') + many(5, (i) => C(w * 0.17 + i * w * 0.085, h - 20, 2, ['#ff5a3c', '#7fd6a8', '#ffcf5a'][i % 3])) + man(w * 0.33, h - 5, { sit: true, back: true, coat: '#33549c', hat: 'cap', s: 3, hr: 2, a: 74, b: 160, noshade: true })
      + S(`M${w * 0.735} ${f - 34}l-9 34M${w * 0.735} ${f - 34}l9 34M${w * 0.735} ${f - 34}v34`, '#2a2f38', 3) + R(w * 0.735 - 16, f - 52, 30, 18, '#2a2f38', 3) + P(`M${w * 0.735 - 16} ${f - 48}l-9-4v18l9-4z`, '#454c58') + C(w * 0.735 + 8, f - 47, 2, '#ff5a3c', 'class="a-blink"') + man(w * 0.87, f, { f: -1, coat: '#c4101f', s: 0, hair: 'short', a: 74, b: 60 })
  },
  // people sleep on the pavement, on both sides of the argument
  shift: (w, h, L) => {
    const f = h - 9, ty = f - 32, wy = 13, wh = h * 0.5
    const sign = (x: number, y: number, t: string, c: string, r: number) => at(x, y, `<g transform="rotate(${r})">${R(-1.500, 0, 3, 24, '#6b4a2a') + R(-t.length * 4 - 5, -14, t.length * 8 + 10, 17, c, 1) + T(0, -1, t, 11, c === '#fffdf6' ? '#c4101f' : '#fff')}</g>`, 'a-bob', `--y:-4px;--t:${1.8 + Math.abs(r) * 0.1}s`)
    return box(w, h, '#4f6e94', '#24374f', { dado: '#436084' }) + R(w * 0.22 - 4, wy - 4, w * 0.66 + 8, wh + 8, '#dfe9ef') + `<clipPath id="mws"><rect x="${w * 0.22}" y="${wy}" width="${w * 0.66}" height="${wh}"/></clipPath><g clip-path="url(#mws)">${R(w * 0.22, wy, w * 0.66, wh, '#1d2f52') + R(w * 0.22, wy + wh * 0.72, w * 0.66, wh * 0.3, '#2f4468') + many(7, (i) => R(w * 0.24 + i * w * 0.095, wy + 5 + (i % 3) * 8, w * 0.07, wh, '#263c64') + many(3, (k) => R(w * 0.255 + i * w * 0.095, wy + 12 + (i % 3) * 8 + k * 10, 4, 4, (i + k) % 2 ? '#ffcf5a' : '#3a5280')))
      + sign(w * 0.35, wy + wh * 0.46, pt(L) ? 'SOLTEM' : 'LET GO', '#c4101f', -7) + sign(w * 0.635, wy + wh * 0.36, pt(L) ? 'TRANQUEM' : 'LOCK IT', '#fffdf6', 5) + sign(w * 0.81, wy + wh * 0.5, '?', '#e0a13a', -3) + many(9, (i) => C(w * 0.27 + i * w * 0.07, wy + wh - 14 - (i % 2) * 5, 6, ['#8d5a3b', '#e2b08a', '#6b4027', '#f0c7a4'][i % 4]) + R(w * 0.27 + i * w * 0.07 - 8, wy + wh - 8 - (i % 2) * 5, 16, 18, ['#c2412d', '#e0a13a', '#1f6d68', '#7a5a9a', '#e8eef2'][i % 5], 5)) + P(`M${w * 0.42} ${wy + wh}l16-20 16 20z`, '#e0702c') + P(`M${w * 0.42 + 12} ${wy + wh}l4-12 4 12z`, '#8a3f14')}</g>` + S(`M${w * 0.55} ${wy}v${wh}`, '#dfe9ef', 3)
      + table(w * 0.16, ty, w * 0.62, '#d5dee6', h) + at(w * 0.28, ty, R(-13, -21, 26, 17, '#12233f', 2) + R(-11, -19, 22, 13, '#8fd0ea') + R(-3, -4, 6, 4, '#12233f')) + mug(w * 0.44, ty, '#c2412d') + steam(w * 0.455, ty - 10) + man(w * 0.62, f, { sit: true, f: -1, back: true, coat: '#6f8fc0', hat: 'cap', s: 1, a: 48, noshade: true })
  },
  // the families write. Six letters of this kind are a story on the wiki
  daily: (w, h) => {
    const f = h - 9, ty = f - 34
    const let1 = (x: number, y: number, r: number, c: string) => at(x, y, `<g transform="rotate(${r})">${R(-11, -7, 22, 14, c) + S('M-11 -7L0 2L11 -7', '#b9a585', 1.4) + R(4, 1, 4, 4, '#c4101f')}</g>`)
    return box(w, h, '#f0dcc0', '#a8805c', { dado: '#e2c8a4' }) + lamp(w / 2, h, { len: 14, c: '#33549c', r: 14 }) + many(3, (i) => at(16 + i * 21, 18 + (i % 2) * 5, `<g transform="rotate(${i * 5 - 5})">${R(0, 0, 17, 20, '#fffdf6') + R(2.500, 2.500, 12, 11, ['#8fb7cf', '#d9a48a', '#a9c79a'][i]) + C(8.500, 7, 2.800, ['#e2b08a', '#8d5a3b', '#f0c7a4'][i]) + R(5, 10, 7, 3.500, '#fffdf6', 1.500)}</g>`))
      + table(w * 0.2, ty, w * 0.62, '#8a5a36', h) + P(`M${w * 0.62} ${f}q-15-2-13-24l3-24q-3-7 4-7h16q7 0 4 7l4 24q2 22-13 24z`, '#7d8f9c') + P(`M${w * 0.62 + 4} ${f}q9-3 7-24l-2-24q3-7-1-7h6q6 0 4 7l4 24q2 22-13 24z`, '#66788a') + let1(w * 0.62, f - 60, -14, '#fffdf6') + let1(w * 0.62 + 9, f - 64, 22, '#f6e2cf') + let1(w * 0.62 - 7, f - 55, 40, '#e6eef4')
      + many(4, (i) => let1(w * (0.3 + i * 0.07), ty - 5 - (i % 3) * 5, [-6, 5, -12, 9][i], ['#fffdf6', '#e6eef4', '#f6e2cf', '#fffdf6'][i])) + g('sn', let1(w * 0.5, ty - 6, 3, '#fffdf6')) + man(w * 0.13 + 6, f - 1, { coat: '#1f6d68', s: 1, hr: 2, a: 66, b: 48, hair: 'bob', hold: R(-4, -12, 13, 16, '#fffdf6', 1) })
  },
  // an object on a plinth, a rope, and a class with its hands up
  bench: (w, h) => {
    const f = h - 9, x = w * 0.3
    return box(w, h, '#e6edf1', '#93a6b5', { dado: '#d2dde5' }) + strip(x - w * 0.12, w * 0.24, h, '#fff6cf') + P(`M${x - 18} ${f}v-34h36v34z`, '#fdfefe') + P(`M${x + 6} ${f}v-34h12v34z`, '#cfdbe3') + R(x - 21, f - 37, 42, 5, '#b6c6d2') + R(x - 8, f - 24, 16, 9, '#c4101f', 1) + at(x, f - 38, g('a-turn', P('M-10 0q-6-13 2-20h16q8 7 2 20z', '#c2603a') + R(-7, -26, 14, 6, '#8a3f24', 2) + S('M-9 -9q9 5 19 0', '#ffcf5a', 2.500))) + R(x - 19, f - 74, 38, 37, '#a9d5ea', 1, 'opacity=".34"') + P(`M${x - 15} ${f - 72}h9l-5 33h-4z`, '#fff', '', 0, 'opacity=".6"') + S(`M${x - 19} ${f - 37}V${f - 74}H${x + 19}V${f - 37}`, '#8ba0b2', 2)
      + man(w * 0.12, f - 1, { coat: '#fdfefe', open: '#33549c', s: 3, a: 86, hair: 'bun', hr: 0 }) + [0.5, 0.66, 0.82].map((k, i) => child(w * k, f - (i % 2) * 2, ['#e0a13a', '#c4101f', '#1f6d68'][i], [1, 2, 4][i], [1, 0, 2][i], (['curly', 'short', 'bob'] as const)[i], [148, 24, 156][i], -1)).join('')
      + many(3, (i) => R(w * (0.43 + i * 0.25) - 1.500, f - 24, 3, 26, '#c8942f') + C(w * (0.43 + i * 0.25), f - 26, 3.200, '#e6bd5c')) + S(`M${w * 0.43} ${f - 21}q${w * 0.125} 15 ${w * 0.25} 0q${w * 0.125} 15 ${w * 0.25} 0`, '#a8141f', 4)
  },
}

// ------------------------------------------------------------ Ad Astra Per Aspera: everybody left, and nobody switched it off
const DUST = '#8696a3', AW = '#33414f', AF = '#182029', AD = '#2b3743'
/** An office chair, as it was left. */
const chair = (x: number, y: number, r = 0, c = '#4a5a68') => at(x, y, `<g transform="rotate(${r})">${S('M0 -4V-17M-9 0L0 -5L9 0', '#1a222b', 2.6) + C(-9, 0, 2, '#1a222b') + C(9, 0, 2, '#1a222b') + R(-12, -22, 24, 6, c, 2) + R(8, -45, 6, 25, dk(c, 0.2), 2)}</g>`)
const dust = (x: number, y: number, w: number) => P(`M${x} ${y}q${w * 0.2} -4 ${w * 0.45} -2.500t${w * 0.55} 2.500z`, DUST)
/** Ivy that came in by itself, along points. */
const ivy = (d: string, l: [number, number][]) => S(d, '#4f7a58', 2.4) + l.map(([x, y], i) => P(`M${x} ${y}q-7-4-4-10q7 1 6 7q6-4 8 1q-4 5-10 2z`, i % 2 ? '#6d9a6c' : '#567f5a')).join('')
/** The sky outside: stars, and one ship that is only a line now. */
const sky = (x: number, y: number, w: number, h: number, id: string) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${R(x, y, w, h, '#070d18') + many(16, (i) => C(x + ((i * 37 + 11) % 97) / 97 * w, y + ((i * 53 + 7) % 89) / 89 * h * 0.8, i % 5 ? 0.9 : 1.6, '#dfe8f1')) + C(x + w * 0.74, y + h * 0.3, Math.min(w, h) * 0.13, '#b9c6d2') + C(x + w * 0.74 + 2.500, y + h * 0.3 - 1, Math.min(w, h) * 0.1, '#d5dfe7') + P(`M${x} ${y + h}V${y + h * 0.8}h${w * 0.12}v-${h * 0.2}h${w * 0.13}v${h * 0.12}h${w * 0.2}v-${h * 0.26}h${w * 0.1}v${h * 0.3}h${w * 0.24}v-${h * 0.1}h${w * 0.21}V${y + h}z`, '#0f1826')}</g>`
const adastra: Set5 = {
  dispatch: (w, h) => {
    const f = h - 9, ty = f - 36
    return box(w, h, AW, AF, { dado: AD }) + R(w * 0.07 - 4, 13, w * 0.24 + 8, h * 0.44 + 8, '#4a5a68') + sky(w * 0.07, 17, w * 0.24, h * 0.44, 'aad') + R(w * 0.38, 14, w * 0.36, h * 0.36, '#222d37', 3) + many(12, (i) => C(w * 0.42 + (i % 4) * w * 0.092, 25 + Math.floor(i / 4) * h * 0.11, 4, i === 6 ? '#ffb547' : '#5f6f7c', i === 6 ? 'class="a-blink"' : '') + C(w * 0.42 + (i % 4) * w * 0.092, 25 + Math.floor(i / 4) * h * 0.11, 1.700, '#141b22'))
      + P(`M${w * 0.07} ${17 + h * 0.44}L${w * 0.2} ${f}H${w * 0.72}L${w * 0.31} 30z`, '#9fb8cc', '', 0, 'opacity=".1"') + table(w * 0.24, ty, w * 0.5, '#6a7683', h) + dust(w * 0.25, ty, w * 0.16) + dust(w * 0.55, ty, w * 0.18) + at(w * 0.48, ty, g('a-ring', P('M-19 0q2-15 19-15t19 15z', '#8d3a30') + C(0, -6, 5.500, '#c9cfd2') + C(0, -6, 2, '#5c211a') + P('M-24 -13q24-14 48 0l-5 7q-19-9-38 0z', '#a8493c') + P('M-23 -14q23-13 46 0l-2 1.500q-21-10-42 0z', DUST)) + g('ringing', S('M0 -29v-9', '#ffd9a0', 3.500)))
      + chair(w * 0.86, f, 0) + ivy(`M${w - 11} 12q-14 18-6 40t-8 44`, [[w - 18, 24], [w - 18, 44], [w - 15, 62], [w - 22, 80]])
  },
  // one camera still has power, and something still walks past it
  cameras: (w, h) => {
    const cw = (w - 40) / 3, ch = Math.min(38, h * 0.27)
    const dog = P('M-15 2q-3-8 5-9h13l3-6 3 2 6 1-1 4-6 2-2 6v11h-3v-8h-11v8h-3v-9z', '#c9d6df') + S('M-14 -4q-5-3-4-8', '#c9d6df', 2.4)
    return box(w, h, '#232e39', '#10161d') + many(6, (i) => { const x = 14 + (i % 3) * (cw + 6), y = 14 + Math.floor(i / 3) * (ch + 8); return R(x - 2, y - 2, cw + 4, ch + 4, '#0a0f14', 3) + (i === 2 ? `<clipPath id="ac"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="2"/></clipPath><g clip-path="url(#ac)">${R(x, y, cw, ch, '#51707f') + R(x, y + ch * 0.74, cw, ch * 0.3, '#6d8b98') + many(4, (k) => R(x + k * cw * 0.27, y + 4 + (k % 2) * 6, cw * 0.17, ch, '#466270')) + R(x, y + ch * 0.78, cw, ch * 0.3, '#7f9ba6') + at(x + cw * 0.3, y + ch * 0.7, g('a-x', dog, `--x:${(cw * 0.42).toFixed(0)}px;--t:9s`))}</g>` + at(x, y, R(0, 0, cw, 2, '#fff', 0, 'opacity=".25"'), 'a-scan', `--y:${ch - 2}px`) : R(x, y, cw, ch, '#1a232c', 2) + P(`M${x + 5} ${y + 3}h${cw * 0.24}l-9 ${ch - 6}h-${cw * 0.1}z`, '#fff', '', 0, 'opacity=".05"') + P(`M${x} ${y + ch}v-5q${cw * 0.3} 4 ${cw * 0.5} 2t${cw * 0.5} 1v2z`, '#55636f')) })
      + g('lit', P(`M${w - 20 - cw} ${16 + ch}L${w * 0.4} ${h - 9}H${w}V${16 + ch}z`, '#9fc4d8', '', 0, 'opacity=".12"')) + P(`M${w * 0.14} ${h - 30}H${w * 0.86}L${w * 0.92} ${h - 8}H${w * 0.08}z`, '#2c3843') + dust(w * 0.16, h - 29, w * 0.3) + dust(w * 0.5, h - 29, w * 0.33) + many(8, (i) => C(w * 0.2 + i * w * 0.085, h - 19, 2, i === 5 ? '#7fd6a8' : '#465461')) + at(w * 0.34, h - 30, P('M-13 0Q-12 -12 0 -12Q12 -12 13 0z', '#3a4d78') + R(7, -3, 15, 3.500, '#26355a', 1.500) + P('M-10 -8q10-7 20 0l-2 1.500q-8-4-16 0z', DUST))
  },
  // every light in the building is off but one
  shift: (w, h) => {
    const f = h - 9, ty = f - 34
    return box(w, h, '#2c3a4b', '#141b25', { dado: '#243141' }) + R(w * 0.32, 13, w * 0.42, h * 0.42, '#18212c', 2) + many(18, (i) => R(w * 0.35 + (i % 6) * w * 0.062, 19 + Math.floor(i / 6) * h * 0.125, w * 0.045, h * 0.085, i === 9 ? '#ffcf5a' : '#2f3e4f', 1, i === 9 ? 'class="a-flick"' : '')) + C(w * 0.17, 14 + h * 0.13, 17.500, '#141b25') + C(w * 0.17, 14 + h * 0.13, 15, '#aab6c0') + S(`M${w * 0.17} ${14 + h * 0.13}l-6-6M${w * 0.17} ${14 + h * 0.13}l9 5`, '#1d2731', 2)
      + table(w * 0.2, ty, w * 0.62, '#6a7683', h) + S(`M${w * 0.28} ${ty}v-16l12-7`, '#5f6f7c', 3) + P(`M${w * 0.28 + 8} ${ty - 28}l12 4-4 8-12-4z`, '#5f6f7c') + dust(w * 0.32, ty, w * 0.28) + at(w * 0.52, ty, P('M-12 0Q-11 -11 0 -11Q11 -11 12 0z', '#4f6aa8') + R(7, -3, 14, 3.500, '#33477a', 1.500) + P('M-9 -8q9-6 18 0l-2 1.500q-7-4-14 0z', DUST)) + mug(w * 0.67, ty, '#8d3a30') + chair(w * 0.66, f, 0, '#465668')
      + ivy(`M${w * 0.9} 12q-10 16 0 34t-6 40`, [[w * 0.89, 24], [w * 0.88, 44], [w * 0.91, 62], [w * 0.88, 82]])
  },
  // the last case, never opened. The calendar stops in 2041
  daily: (w, h) => {
    const f = h - 9, ty = f - 34
    return box(w, h, '#2f4247', '#151f22', { dado: '#26363b' }) + R(16, 16, 46, 38, '#c4ccd0') + R(16, 16, 46, 14, '#8d3a30') + T(39, 27.500, '2041', 12, '#f1f4f5') + many(10, (i) => R(20 + (i % 5) * 8, 34 + Math.floor(i / 5) * 8, 5.500, 5, i < 6 ? '#9aa6ad' : '#dfe5e8')) + P('M62 54l-10 0 10-9z', '#8f9ba2')
      + lamp(w * 0.56, h, { len: 20, c: '#5f6f7c', r: 14, light: '#9fb8cc' }) + table(w * 0.18, ty, w * 0.68, '#6a7683', h) + at(w * 0.54, ty, g('ht', P('M-27 0V-24H27V0z', '#a99c84') + P('M-27 -24L0 -8L27 -24z', '#968a73') + S('M-27 -24L0 -8L27 -24', '#6b614e', 2) + C(0, -9, 5.500, '#8d3a30') + P('M-27 -24q14-4 28-2t26 2l-5 2.500q-22-3-44 0z', DUST), '--hy:-9px;--hr:-4deg')) + dust(w * 0.22, ty, w * 0.15) + dust(w * 0.72, ty, w * 0.12)
      + ivy(`M${w - 11} 12q-12 20-4 42`, [[w - 17, 26], [w - 16, 46]])
  },
  // the bench has a tenant: it came in by the window and it is doing well
  bench: (w, h) => {
    const f = h - 9, ty = f - 32, x = w * 0.4
    return box(w, h, '#3d4c57', '#1b242c', { dado: '#33414b' }) + R(w * 0.58 - 4, 13, w * 0.32 + 8, h * 0.42 + 8, '#5f6f7c') + sky(w * 0.58, 17, w * 0.32, h * 0.42, 'aab') + P(`M${w * 0.6} ${17 + h * 0.42}l8-19 6 5-3 14z`, '#33414b') + table(w * 0.1, ty, w * 0.64, '#7d8a96', h) + dust(w * 0.12, ty, w * 0.18) + dust(w * 0.52, ty, w * 0.2)
      + S(`M${w * 0.66} ${ty}V${ty - 32}L${x + 26} ${ty - 40}`, '#1a222b', 3) + C(x + 17, ty - 40, 11, '#9fc4d8', 'opacity=".3"') + C(x + 17, ty - 40, 11, 'none', 'stroke="#1a222b" stroke-width="3"')
      + ivy(`M${w * 0.62} ${20 + h * 0.42}q-16 10-14 28t-26 ${ty - h * 0.42 - 52}M${x - 2} ${ty}q-2-20 6-34M${x - 2} ${ty}q-12-12-9-26`, [[w * 0.56, h * 0.42 + 40], [w * 0.52, ty - 6], [x - 10, ty - 22], [x + 1, ty - 16], [x + 4, ty - 30]]) + at(x + 5, ty - 37, many(6, (i) => `<g transform="rotate(${i * 60})">${E(0, -5.500, 3, 5, '#f3dfe6')}</g>`) + C(0, 0, 3, '#ffcf5a'), 'a-sway', '--r:5deg;--t:4s') + shade(w * 0.88, f, 12) + plant(w * 0.88, f, '#567f5a', '#8d5a48')
  },
}

export const WORLD_ROOMS: Record<string, Set5> = { nightfall: night, masquerade: masq, adastra }
