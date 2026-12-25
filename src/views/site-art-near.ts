// P10. The rooms you may come close to. Facts from the files: 330's bowl has a note taped to it, 662's bell has no
// clapper and Mr Deeds comes from around a corner, 2295 sews with scissors and thread, 1762 is a small cardboard box sprayed silver with words in marker on the lid.
import { at, books, box, C, crate, dk, E, g, glow, height, K, lamp, lt, man, many, mug, P, plant, R, S, shade, steam, strip, T, table, vent, type Draw } from './site-art'

const gear = (x: number, y: number, r: number, c: string, cls: string, t: number, teeth = Math.round(r / 2.6)) => at(x, y, `${many(teeth, (i) => `<rect x="-3.200" y="${-r - 5}" width="6.400" height="9" fill="${c}" transform="rotate(${(i * 360) / teeth})"/>`)}${C(0, 0, r - r * 0.13, 'none', `stroke="${c}" stroke-width="${(r * 0.28).toFixed(1)}"`)}${many(4, (i) => `<rect x="${-r * 0.07}" y="${-r * 0.8}" width="${r * 0.14}" height="${r * 1.6}" fill="${dk(c, 0.12)}" transform="rotate(${i * 45})"/>`)}${C(0, 0, r * 0.22, dk(c, 0.3))}${C(0, 0, r * 0.1, '#fff3c4')}`, cls, `--t:${t}s`)

/** An origami dragon about 34 wide, flying left; its middle is at 0,0. */
export const dragon = (c: string) => P('M0 0l-16-9 6 11zM0 0l13-13-3 14z', lt(c, 0.25)) + P('M-10 2L4 -2 13 3 4 6z', c) + P('M13 3l8-5-2 6z', dk(c, 0.2)) + P('M-10 2l-11 5 9 0z', dk(c, 0.2))

export const NEAR: Record<string, Draw> = {
  // eight million parts, two booths, one key
  '914': (w, h) => {
    const f = h - 9
    const u = Math.min(w / 380, h / 300)
    const x = w / 2
    const y = f - 118 * u
    const c = '#c8743c'
    const booth = (bx: number, inside: string, lab: number) => R(bx, f - 88 * u, 62 * u, 88 * u, '#8a4a24', 3) + R(bx + 4 * u, f - 84 * u, 54 * u, 84 * u, '#a85c2c', 2) + R(bx + 10 * u, f - 72 * u, 42 * u, 72 * u, '#24120a', 2) + inside + S(`M${bx + 2} ${f - 80 * u}h${58 * u}`, '#e6a45c', 2.500) + many(4, (i) => C(bx + 7 * u + i * 16 * u, f - 80 * u, 2, '#ffe0a0')) + E(bx + 31 * u, f - 94 * u, 15 * u, 7 * u, '#e6a45c') + E(bx + 31 * u, f - 94 * u, 9 * u, 4 * u, lab ? '#7fd6a8' : '#ffcf5a')
    return box(w, h, '#1f5148', '#12332c', { dado: '#19443c', tall: Math.min(76, 86 * u) }) + many(6, (i) => S(`M${w * (0.1 + i * 0.16)} 8V${f - 14}`, '#1a463d', 3)) + S(`M14 ${26 * u}H${w - 14}M14 ${38 * u}H${w - 14}`, '#8a4a24', 7 * u) + many(5, (i) => R(w * (0.12 + i * 0.19), 21 * u, 9, 24 * u, '#e6a45c', 1)) + g('steam', many(3, (i) => at(x + 44 * u + i * 15 * u, 44 * u, C(0, 0, 8 * u, '#f3e6cb', 'opacity=".5"'), 'a-puff', `--l:-${i * 1.3}s`)))
      + P(`M${x - 116 * u} ${f}V${y + 10 * u}Q${x - 100 * u} ${y - 88 * u} ${x} ${y - 92 * u}Q${x + 100 * u} ${y - 88 * u} ${x + 116 * u} ${y + 10 * u}V${f}z`, '#5f3018') + P(`M${x - 106 * u} ${f}V${y + 12 * u}Q${x - 92 * u} ${y - 78 * u} ${x} ${y - 82 * u}Q${x + 92 * u} ${y - 78 * u} ${x + 106 * u} ${y + 12 * u}V${f}z`, '#2b160c')
      + gear(x - 26 * u, y - 14 * u, 44 * u, c, 'a-spin', 16) + gear(x + 45 * u, y - 34 * u, 27 * u, '#e6a45c', 'a-rev', 9.8) + gear(x + 40 * u, y + 32 * u, 32 * u, '#a85c2c', 'a-rev', 11.6) + gear(x - 72 * u, y + 40 * u, 25 * u, '#e6a45c', 'a-rev', 9) + gear(x - 18 * u, y + 54 * u, 20 * u, c, 'a-spin', 7.4) + gear(x - 78 * u, y - 32 * u, 17 * u, '#a85c2c', 'a-rev', 6.4) + at(x + 82 * u, y + 2 * u, S(`M0 0V${54 * u}`, '#ffcf5a', 3) + C(0, 54 * u, 9 * u, '#ffcf5a'), 'a-sway', '--r:14deg;--t:1.8s')
      + P(`M${x - 116 * u} ${f}h${232 * u}v-${32 * u}h-${232 * u}z`, '#8a4a24') + R(x - 116 * u, f - 34 * u, 232 * u, 5 * u, '#e6a45c') + C(x, f - 17 * u, 14 * u, '#fdf0d0') + C(x, f - 17 * u, 14 * u, 'none', 'stroke="#5f3018" stroke-width="3"') + many(5, (i) => { const a = Math.PI * (1 + i / 4); return C(x + Math.cos(a) * 10 * u, f - 17 * u + Math.sin(a) * 10 * u, 1.6 * u, '#8a4a24') }) + at(x, f - 17 * u, S(`M0 0V-${10 * u}`, '#c2281a', 3), 'ht', '--hr:72deg')
      + booth(12 * u, R(28 * u, f - 14 * u, 24 * u, 14 * u, '#8d99a3', 1) + g('hv', R(22 * u, f - 72 * u, 42 * u, 72 * u, '#a85c2c')), 0) + booth(w - 74 * u, at(w - 43 * u, f - 14 * u, g('a-flick', C(0, 0, 9 * u, '#7fd6a8', 'opacity=".5"')) + P(`M-7 8l4-16 4 7 6-9 1 18z`, '#dfeee2')), 1) + (w > 300 ? man(x - 88 * u, f + 3, { coat: '#fdfbf2', open: '#2f7f77', s: 0, f: 1, a: 62, ac: 'a-sway', as: '--r:16deg;--t:1.600s', h: 70 * u }) + man(x + 92 * u, f + 3, { f: -1, coat: '#e0702c', s: 1, hr: 2, a: 20, h: 68 * u, b: 60 }) : '')
  },
  // the coffee machine and its queue
  '294': (w, h) => {
    const f = h - 9
    const mh = Math.min(h * 0.74, 128)
    const x = w * 0.09
    const mw = Math.min(62, w * 0.34)
    const q = w < 175 ? 2 : 3
    return box(w, h, '#1f8080', '#6b4a35', { dado: '#19696a' }) + many(Math.floor((w - 24) / 15) , (i) => R(12 + i * 15, h - 25, 14, 4, i % 2 ? '#e9dcc0' : '#c2412d')) + strip(w * 0.5, w * 0.3, h) + shade(x + mw / 2, f, mw * 0.6) + R(x, f - mh, mw, mh, '#b3242f', 5) + R(x, f - mh, 7, mh, '#8a1822', 3) + R(x + 9, f - mh + 8, mw - 16, 16, '#24090c', 2) + many(4, (i) => R(x + 13 + i * ((mw - 24) / 4), f - mh + 13, (mw - 34) / 4, 6, '#ff8a3a', 0, 'class="a-blink"')) + many(12, (i) => R(x + 11 + (i % 4) * ((mw - 20) / 4), f - mh + 30 + Math.floor(i / 4) * 9, (mw - 30) / 4, 6, i === 6 ? '#ffcf5a' : '#f3e6cb', 1)) + R(x + 11, f - 45, mw - 20, 32, '#24090c', 2) + P(`M${x + mw / 2 - 7} ${f - 30}h15l-2 16h-11z`, '#fffaf0') + S(`M${x + mw / 2} ${f - 44}V${f - 27}`, '#6b3a1e', 3, 'class="a-pour"') + steam(x + mw / 2 - 2, f - 30)
      + g('sn', many(3, (i) => P(`M${x + 10 + i * 13} ${f - mh - 11}h9l-1.500 11h-6z`, ['#fffaf0', '#f6c9b8', '#cfe3d8'][i])))
      + man(x + mw + 22, f, { f: -1, coat: '#f3e6cb', open: '#1f6d68', s: 0, a: 62, hair: 'curly', ac: 'ht', as: '--hr:-34deg' }) + many(q - 1, (i) => man(x + mw + 22 + (i + 1) * ((w - x - mw - 44) / (q - 1)), f - (i % 2) * 2, { f: -1, coat: ['#e0a13a', '#5a6a9a'][i], s: [1, 3][i], hr: [2, 1][i], hair: i ? 'bob' : 'short', a: i ? 24 : 96, b: 12, cls: i ? '' : 'a-nod', hold: i ? mug(-3, 4) : R(-3, -8, 7, 11, K, 1), h: height() * (i ? 0.95 : 1.04) }))
  },
  // the slime and whoever had a bad day
  '999': (w, h) => {
    const f = h - 9
    const x = w * 0.47
    const r = Math.min(w * 0.23, h * 0.34)
    return box(w, h, '#f6d3a8', '#d99a5e', { dado: '#efc08a' }) + R(16, 16, w * 0.22, h * 0.3, '#7ab8c9') + P(`M16 ${16 + h * 0.3}v-14l14-9 12 8 14-11 ${Math.max(0, w * 0.22 - 40)} 12v14z`, '#5a9a6a') + C(16 + w * 0.16, 27, 5, '#fff3c4') + many(3, (i) => at(w * (0.68 + i * 0.09), 20 + (i % 2) * 6, R(0, 0, 16, 18, ['#ffeb8a', '#fdf6e4', '#cfe3d8'][i]) + C(8, 9, 4.500, '#f58a1f'))) + E(x, f, r * 1.7, 7, '#c2603a') + E(x, f, r * 1.4, 5, '#e08a5a')
      + `<g transform="translate(${x} ${f - 1})">${g('a-jelly', P(`M${-r * 1.25} 0Q${-r * 1.42} ${-r * 0.3} ${-r} ${-r * 0.42}Q${-r * 0.92} ${-r * 1.32} 0 ${-r * 1.34}Q${r * 0.92} ${-r * 1.32} ${r} ${-r * 0.42}Q${r * 1.42} ${-r * 0.3} ${r * 1.25} 0z`, '#f58a1f') + P(`M${-r * 0.72} ${-r * 0.5}Q${-r * 0.66} ${-r * 1.14} ${-r * 0.1} ${-r * 1.2}Q${-r * 0.5} ${-r * 0.95} ${-r * 0.5} ${-r * 0.5}z`, '#ffc27a') + P(`M${-r * 1.25} 0Q0 ${-r * 0.24} ${r * 1.25} 0z`, '#d06a10') + g('eye', E(-r * 0.3, -r * 0.62, 4.600, 6, K, 'class="a-shut"') + E(r * 0.3, -r * 0.62, 4.600, 6, K, 'class="a-shut"') + C(-r * 0.3 + 1.500, -r * 0.62 - 2, 1.500, '#fff') + C(r * 0.3 + 1.500, -r * 0.62 - 2, 1.500, '#fff')) + P(`M${-r * 0.26} ${-r * 0.36}Q0 ${-r * 0.06} ${r * 0.26} ${-r * 0.36}z`, '#7a2f08') + many(3, (i) => C(r * (0.55 - i * 0.5), -r * (0.2 + (i % 2) * 0.1), 3, '#ffb35a')))}</g>`
      + at(x + r * 0.95, f - r * 0.5, S('M0 0q12 -2 16 -12', '#f58a1f', 8), 'a-sway', '--r:16deg;--t:1.4s') + man(x + r * 1.55 + 10, f, { f: -1, coat: '#2f7f77', s: 0, a: 74, ac: 'a-sway', as: '--r:10deg;--t:1.100s', hc: 'ht', hair: 'curly' }) + man(w * 0.12, f, { sit: true, coat: '#7a5a9a', s: 4, hr: 1, hair: 'bun', a: 80, ac: 'a-sway', as: '--r:9deg;--t:1.500s' }) + g('hv', many(3, (i) => at(x - r * 0.6 + i * r * 0.6, f - r * 1.55, P('M0 4q-7-6-3.500-9 2.500-1.500 3.500 1.500 1-3 3.500-1.500 3.500 3-3.500 9z', '#e2543f'), 'a-rise', `--y:-14px;--t:1.8s;--l:-${i * 0.6}s`)))
  },
  // an old computer that would rather be left alone
  '079': (w, h, L) => {
    const f = h - 9
    const ty = f - 32
    const x = w * 0.44
    const s = Math.min(w * 0.3, h * 0.36)
    return box(w, h, '#8a5130', '#4a2a16', { dado: '#74421f' }) + many(3, (i) => S(`M${w * (0.12 + i * 0.03)} 8V${f - 14}`, dk('#8a5130', 0.2), 2)) + vent(w * 0.76, 18) + glow(x - s * 0.1, ty - s * 0.5, s * 1.1, '#dff4e2') + table(w * 0.14, ty, w * 0.6, '#3b2314', h) + R(x - s * 0.72, ty - s, s * 1.3, s * 0.95, '#d3c29c', 6) + R(x - s * 0.72, ty - s, s * 1.3, 5, '#e9dcbc', 4) + R(x - s * 0.62, ty - s * 0.9, s * 0.88, s * 0.72, '#101412', 6) + g('hn', S(`M${x - s * 0.36} ${ty - s * 0.74}l${s * 0.36} ${s * 0.4}M${x} ${ty - s * 0.74}l-${s * 0.36} ${s * 0.4}`, '#e9f3ea', 5)) + g('hv', many(3, (i) => R(x - s * 0.52, ty - s * (0.78 - i * 0.17), s * [0.6, 0.42, 0.52][i], 3.500, '#8fe3a6')) + R(x - s * 0.52, ty - s * 0.27, 6, 4, '#8fe3a6', 0, 'class="a-blink"')) + at(x - s * 0.62, ty - s * 0.9, R(0, 0, s * 0.88, 2.500, '#fff', 0, 'opacity=".2"'), 'a-scan', `--y:${(s * 0.68).toFixed(0)}px`) + C(x + s * 0.42, ty - s * 0.74, 4, '#4a3524') + C(x + s * 0.42, ty - s * 0.5, 4, '#4a3524') + R(x - s * 0.7, ty - 6, s * 1.24, 7, '#b8a67e', 1) + many(8, (i) => R(x - s * 0.62 + i * s * 0.14, ty - 4, s * 0.1, 2.500, '#4a3524')) + S(`M${x - s * 0.76} ${ty - 5}q-14 10-10 ${f - ty - 4}`, K, 2.500) + P(`M${x + s * 0.3} ${ty + 1}h26v9h-26z`, '#c9b58a') + man(w * 0.87, f, { f: -1, coat: '#fdfbf2', open: '#8a5130', s: 1, hr: 3, a: 12, b: 96, hold: '' }) + g('hv', T(w * 0.87, h * 0.18, L === 'en' ? '...' : '...', 15, '#f3e6cb'))
  },
  // the toaster speaks for itself
  '426': (w, h) => {
    const f = h - 9
    const ty = f - 32
    const x = w / 2
    return box(w, h, '#e8b7a0', '#9a5a48', { dado: '#dba08a' }) + many(Math.floor((w - 24) / 13), (i) => many(2, (r) => R(13 + i * 13, ty - 40 + r * 13, 12, 12, (i + r) % 2 ? '#f3cdb8' : '#efc4ae'))) + lamp(x, h, { c: '#1f6d68', len: 10 }) + table(x - w * 0.36, ty, w * 0.72, '#fdf6e4', h) + at(x - 11, ty - 26, R(0, 0, 9, 17, '#d99a4e', 2) + R(13, 0, 9, 17, '#d99a4e', 2), 'a-pop') + R(x - 23, ty - 25, 46, 24, '#aeb9bf', 7) + R(x - 23, ty - 25, 46, 7, '#dfe6e8', 5) + R(x - 15, ty - 25, 30, 3, K, 1) + g('ht', R(x + 23, ty - 20, 8, 4, K, 1), '--hy:11px') + C(x - 12, ty - 9, 2, K) + C(x + 4, ty - 9, 2, K) + S(`M${x - 8} ${ty - 6}q4 3 8 0`, K, 1.800) + S(`M${x - 23} ${ty - 5}q-16 2-18 ${f - ty - 6}`, K, 2) + (w > 125 ? man(w * 0.9 - 6, f, { f: -1, coat: '#1f6d68', s: 2, a: 40, back: false }) : '')
  },
  // a fogged window with somebody writing on the far side
  '1171': (w, h, L) => {
    const f = h - 9
    const wy = 16
    const wh = h * 0.52
    const wx = w * 0.16
    const ww = w * 0.5
    return box(w, h, '#5f7fa3', '#35465e', { dado: '#53708f' }) + R(wx - 6, wy - 5, ww + 12, wh + 11, '#fdf6e4', 1) + R(wx, wy, ww, wh, '#cfe6ea') + P(`M${wx} ${wy + wh}V${wy + wh * 0.6}q${ww * 0.25} -14 ${ww * 0.5} -2t${ww * 0.5} -3V${wy + wh}z`, '#b3d4da') + S(`M${wx + 12} ${wy + 14}q5-7 9 0t9 0 9 0M${wx + 12} ${wy + 26}q4-6 8 0t8 0`, '#5f8fa3', 2.600, 'class="draw" pathLength="1"') + g('hv', S(`M${wx + ww * 0.45} ${wy + wh * 0.7}q5-8 10 0t10 0 10 0`, '#4a7488', 2.800)) + S(`M${wx + ww / 2} ${wy}V${wy + wh}`, '#fdf6e4', 4) + many(4, (i) => at(wx + ww * (0.12 + i * 0.24), wy + wh * 0.5, S('M0 0v7', '#fff', 2, 'opacity=".8"'), 'a-drip', `--y:${(wh * 0.4).toFixed(0)}px;--l:-${i * 1.4}s`)) + R(wx - 10, wy + wh + 5, ww + 20, 5, '#e6dcc4') + plant(wx + 12, wy + wh + 5, '#3f7a56', '#c2412d') + P(`M${w * 0.16} ${f - 1}h${w * 0.42}l-6-7h-${w * 0.42 - 12}z`, '#c2412d') + man(w * 0.8, f, { f: -1, coat: '#e0a13a', s: 3, hr: 0, hair: 'bun', a: 108, ac: 'ht', as: '--hr:-20deg' }) + (L ? '' : '')
  },
  // take no more than two
  '330': (w, h) => {
    const f = h - 9
    const x = w / 2
    const ty = f - 38
    const c = ['#e2543f', '#ffcf5a', '#7fd6a8', '#d4627a', '#5a8fd0']
    return box(w, h, '#efe2ef', '#a78ba8', { dado: '#ddc8dd' }) + lamp(x, h, { len: 14, c: '#d4627a', r: 12 }) + P(`M${x - 24} ${f}l5-${f - ty}h38l5 ${f - ty}z`, '#fdf6e4') + R(x - 25, ty - 2, 50, 6, '#fffdf6', 1) + many(9, (i) => at(x - 15 + (i % 5) * 7.5, ty - 21 - Math.floor(i / 5) * 5 - (i % 2) * 2, R(-3.500, -2.500, 7, 5, c[i % 5], 2) + P('M-3.500 0l-4-2.500v5zM3.500 0l4-2.500v5z', lt(c[i % 5], 0.35)))) + P(`M${x - 22} ${ty - 20}h44q-2 18-14 18h-16q-12 0-14-18z`, '#9fb0b8') + P(`M${x - 22} ${ty - 20}h9q1 14 7 18h-2q-12 0-14-18z`, '#cfdbe0') + at(x + 6, ty - 16, R(0, 0, 17, 15, '#ffeb8a') + S('M3 4h11M3 8h8M3 12h10', '#8a5a2b', 1.400), 'ht', '--hr:-7deg') + g('sn', many(2, (i) => at(x - 22 + i * 40, f + 1, P('M-5 0l3-3 2 3 3-3 2 3z', c[i])))) + (w > 135 ? man(w * 0.86, f, { f: -1, coat: '#5a8fa8', s: 4, hr: 1, a: 22, ac: 'ht', as: '--hr:-52deg' }) : '')
  },
  // the bell on its cushion, and a man who was around the corner
  '662': (w, h) => {
    const f = h - 9
    const x = w * 0.4
    const ty = f - 36
    return box(w, h, '#2f5a48', '#6b3f28', { dado: '#7a4a30' }) + many(4, (i) => R(14 + i * (w - 28) / 4 + 4, f - 13 - (h - 28) * 0.31, (w - 28) / 4 - 8, (h - 28) * 0.24, '#8a5638')) + R(w * 0.12, 16, 26, 30, '#c9a24a') + R(w * 0.12 + 4, 20, 18, 22, '#e9dcc0') + P(`M${w * 0.12 + 8} 42q5-12 10 0z`, K) + C(w * 0.12 + 13, 28, 4, K) + lamp(x, h, { len: 8, c: '#c9a24a' }) + E(x, f, w * 0.22, 5, '#8a2434') + S(`M${x} ${f - 2}V${ty}M${x - 13} ${f}q13-12 26 0`, '#4a2a18', 4.500) + E(x, ty, 25, 5, '#6b3f28') + P(`M${x - 17} ${ty - 2}q17 6 34 0l-3-6q-14 4-28 0z`, '#a83248') + at(x, ty - 26, g('a-bell', P('M-10 19q3-3 3-11 0-8 7-8t7 8q0 8 3 11z', '#dfe6ea') + P('M-10 19q3-3 3-11 0-8 5-8-2 6-2 11t-2 8z', '#a9b6bd') + R(-2, -10, 4, 11, '#6b3f28', 1) + C(0, -11, 3, '#6b3f28'))) + g('hv', S(`M${x - 19} ${ty - 22}q-5 6 0 12M${x + 19} ${ty - 22}q5 6 0 12`, '#fff3c4', 2.500)) + R(w - 30, 7, 19, f - 20, '#1a2f26') + `<g class="ht" style="--hx:-14px">${man(w * 0.83, f, { f: -1, coat: '#1a1a22', open: '#fdfbf2', s: 4, hr: 3, a: 78, hold: R(-12, -4, 26, 3, '#dfe6ea', 1) + mug(-4, -4) + steam(-1, -14) })}</g>`
  },
  // a cardboard box and what sometimes flies out of it
  '1762': (w, h) => {
    const f = h - 9
    const x = w * 0.4
    const dr = dragon
    return box(w, h, '#4d7fa0', '#8a6a44', { dado: '#437190' }) + many(6, (i) => C(20 + ((i * 53) % (w - 40)), 18 + ((i * 29) % (h * 0.3)), 1.800, '#fff', 'opacity=".5"')) + lamp(x, h, { c: '#fdf6e4', len: 6 }) + shade(x, f, 34) + g('smoke', many(3, (i) => at(x - 8 + i * 8, f - 40, C(0, 0, 9, '#2a2430', 'opacity=".45"'), 'a-puff', `--l:-${i * 1.3}s`))) + P(`M${x - 27} ${f - 32}h54v32h-54z`, '#aab3b8') + P(`M${x - 27} ${f - 32}h13v32h-13z`, '#838d94') + P(`M${x - 27} ${f - 32}l-13-9 16-6 13 9zM${x + 27} ${f - 32}l13-9-16-6-13 9z`, '#cdd5d9') + R(x - 22, f - 32, 44, 5, '#3f474c') + S(`M${x - 8} ${f - 20}h7m4 0h4m4 0h12M${x - 6} ${f - 13}h27`, K, 2.400) + many(Math.min(5, Math.floor(w / 42)), (i) => at(w * [0.24, 0.52, 0.72, 0.4, 0.86][i], h * [0.3, 0.2, 0.38, 0.46, 0.16][i], g('a-flap', dr(['#fdf6e4', '#e2543f', '#ffcf5a', '#7fd6a8', '#fdf6e4'][i])), 'a-fly', `--l:-${i * 2.1}s;--t:${7 + i}s`)) + man(w * 0.84, f, { f: -1, coat: '#e0a13a', s: 2, a: 134, hair: 'bob', ac: 'ht', as: '--hr:18deg' }) + g('sn', at(w * 0.84, f - height() - 6, `<g transform="scale(.7)">${dr('#fdf6e4')}</g>`))
  },
  // a bear, a patient, a lot of thread
  '2295': (w, h) => {
    const f = h - 9
    const x = w * 0.3
    return box(w, h, '#a9cfc0', '#5f8a7c', { dado: '#94bfae' }) + R(w * 0.62, 14, w * 0.24, h * 0.3, '#fdf6e4') + P(`M${w * 0.74} ${14 + h * 0.07}v${h * 0.15}M${w * 0.74 - h * 0.075} ${14 + h * 0.145}h${h * 0.15}`, 'none', '#e2543f', 7) + lamp(x, h, { c: '#e2543f', len: 8 }) + R(w * 0.44, f - 24, w * 0.46, 9, '#fdfbf2', 3) + R(w * 0.44, f - 17, w * 0.46, 5, '#5a8fa8') + S(`M${w * 0.47} ${f}v-14M${w * 0.87} ${f}v-14`, '#46606a', 4) + P(`M${w * 0.56} ${f - 24}q${w * 0.02} -13 ${w * 0.1} -13h${w * 0.19}q${w * 0.05} 0 ${w * 0.05} 13z`, '#e0a13a') + many(5, (i) => R(w * 0.6 + i * w * 0.05, f - 36 + (i % 2) * 6, w * 0.05, 6, ['#c2412d', '#1f6d68', '#fdf6e4', '#7a5a9a', '#5a8fa8'][i])) + C(w * 0.49, f - 31, 8, '#c98a62') + P(`M${w * 0.49 - 9} ${f - 31}q1-10 10-9 7 1 7 7-7-2-9 5z`, K) + R(w * 0.12, f - 26, w * 0.34 - 14, 5, '#8a5638') + R(w * 0.15, f - 21, 4, 21, '#6b3f28') + R(w * 0.36, f - 21, 4, 21, '#6b3f28')
      + at(x - 4, f - 26, `<g transform="scale(1.150)">${P('M-13 0q-3-21 13-21t13 21z', '#c9905a')}${P('M-13 0q-3-21 9-21v21z', '#b0554a')}${R(-3, -16, 9, 9, '#ffcf5a')}${S('M-3 -11h9', '#8a5a2b', 1)}${C(0, -28, 11, '#c9905a')}${P('M0 -39a11 11 0 0 1 11 11h-11z', '#5a8fa8')}${C(-9, -37, 4.500, '#b0554a')}${C(9, -37, 4.500, '#c9905a')}${C(-4, -29, 1.800, K)}${C(5, -29, 1.800, K)}${E(0.5, -24, 3.500, 2.600, '#f3dcb8')}${C(0.5, -25, 1.200, K)}${S('M0 -39v11h11', '#fff', 1, 'stroke-dasharray="2 2"')}</g>` + at(12, -16, S('M0 0q12-2 12-14', '#c9905a', 6) + S('M24 -13l0 -1', '#c9905a', 7) + S('M12 -14L20 -22', '#eef2f4', 1.800), 'a-sew')) + S(`M${x + 16} ${f - 58}Q${w * 0.46} ${f - 74} ${w * 0.6} ${f - 36}`, '#fff', 1.500, 'class="string" pathLength="1"') + g('sn', at(w * 0.88, f, P('M-7 0q-1-12 7-12t7 12z', '#7a5a9a') + C(0, -16, 6, '#e0a13a') + C(-5, -21, 2.500, '#c2412d') + C(5, -21, 2.500, '#1f6d68')))
  },
  // a blank book and a green place somebody dreamt
  '1230': (w, h) => {
    const f = h - 9
    const x = w * 0.42
    const ty = f - 30
    return box(w, h, '#3a4f7a', '#6b4a35', { dado: '#324569' }) + R(12, h * 0.26, w * 0.2, 4, '#6b4a35') + books(13, h * 0.26, w * 0.18, h * 0.16, 3) + P(`M${x - 6} ${ty - 5}Q${x - w * 0.27} ${h * 0.36} ${x - w * 0.2} ${h * 0.17}Q${x} 4 ${x + w * 0.24} ${h * 0.16}Q${x + w * 0.3} ${h * 0.38} ${x + 8} ${ty - 5}z`, '#fff3c4', '', 0, 'opacity=".25" class="a-pulse" style="--o:.18;--p:.36;--t:5s"') + `<clipPath id="dr12"><ellipse cx="${x + 2}" cy="${h * 0.27}" rx="${w * 0.21}" ry="${h * 0.18}"/></clipPath><g clip-path="url(#dr12)">${R(0, 0, w, h * 0.5, '#aee0e6')}${C(x + w * 0.1, h * 0.17, 8, '#fff3c4')}${P(`M0 ${h * 0.34}q${w * 0.2}-${h * 0.14} ${w * 0.42} 0t${w * 0.5} 0V${h}H0z`, '#6fb56a')}${P(`M0 ${h * 0.4}q${w * 0.3}-${h * 0.1} ${w} 0V${h}H0z`, '#4f9a58')}${at(x - w * 0.09, h * 0.35, R(-2, -8, 4, 10, '#7a4a26') + C(0, -13, 8, '#3f8a4c'), 'a-sway', '--r:5deg;--t:4s')}${at(x + w * 0.05, h * 0.4, C(0, -11, 2.800, '#8d5a3b') + P('M-3.500 0q0-9 3.500-9t3.500 9z', '#c2412d'), 'a-x', '--x:12px;--t:6s')}</g>` + table(w * 0.18, ty, w * 0.48, '#a9713c', h) + P(`M${x - 24} ${ty - 1}q12-9 24-2 12-7 24 2z`, '#fffdf2') + P(`M${x - 26} ${ty}h52v2.500h-52z`, '#2f7a4a') + S(`M${x} ${ty - 3}v3M${x - 16} ${ty - 4}h10`, '#b9ad94', 1.300) + man(w * 0.84, f, { sit: true, f: -1, coat: '#7a5a9a', s: 1, hr: 2, a: 30, b: 14, hair: 'bun', cls: 'a-nod' }) + P(`M${w * 0.84 + 6} ${f}v-34h8v34z`, '#6b4a35')
  },
  // a hole. Things come up
  '1437': (w, h) => {
    const x = w / 2
    const gy = Math.min(h * 0.46, 128)
    const it = [
      R(-9, -7, 18, 14, '#fdf6e4') + R(-6, -4, 12, 5, '#c2412d'), P('M-9 6l3-14h12l3 14z', '#5a8fa8') + C(0, -9, 3, '#ffcf5a'), C(0, 0, 9, '#e0a13a') + C(0, 0, 3.500, '#7a4a26'), R(-10, -6, 20, 12, '#c2412d', 2) + S('M-6 0h12', '#fdf6e4', 2.500), P('M-8 -8h16v16h-16z', '#7fd6a8') + T(0, 5, '?', 13, '#12332c')]
    return `<g>${box(w, gy + 21, '#c7b299', '#7a624c', { dado: '#b49d82', tall: Math.min(64, gy * 0.6) })}</g>` + R(0, gy, w, h - gy, '#4a382e') + many(9, (i) => E(i % 2 ? 14 + (i % 3) * 6 : w - 14 - (i % 3) * 6, gy + 34 + i * ((h - gy) / 10), 8, 5, '#5f4a3d')) + P(`M${x - 42} ${gy + 2}L${x - 34} ${h}H${x + 34}L${x + 42} ${gy + 2}z`, '#17100d') + P(`M${x - 42} ${gy + 2}L${x - 34} ${h}h10L${x - 30} ${gy + 2}z`, '#2b1f19') + `<g class="fade-d">${many(5, (i) => at(x + [-10, 12, 0, -14, 9][i], h + 6, g('a-turn', it[i]), 'a-up', `--y:${-(h - gy * 0.42).toFixed(0)}px;--l:-${i * 2.6}s;--t:13s`))}</g>` + R(x - 50, gy - 2, 100, 5, '#e0a13a') + many(9, (i) => P(`M${x - 50 + i * 11.5} ${gy + 3}l5-5h5.500l-5 5z`, K)) + many(2, (i) => S(`M${x - 47 + i * 94} ${gy - 2}v-20`, '#6b4a35', 4)) + S(`M${x - 47} ${gy - 20}h94`, '#c2412d', 2.500) + man(w * 0.13, gy + 12, { coat: '#fdfbf2', open: '#c2603a', s: 0, a: 62, b: 54, hold: R(-4, -9, 14, 17, '#c9a24a', 1) }) + man(w * 0.88, gy + 12, { f: -1, coat: '#e0702c', hat: 'hard', s: 3, a: 84, ac: 'a-sway', as: '--r:6deg;--t:3s' }) + S(`M${w * 0.88 - 24} ${gy - 24}L${x + 16} ${gy - 34}L${x + 14} ${gy + 26}`, K, 1.800) + g('sn', crate(12, gy + 12, 18, 14))
  },
}
