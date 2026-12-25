// P10. Rooms of the people: operations, records, teams, and the library next door.
import { at, books, box, C, clock, crate, dk, E, g, height, K, lamp, lt, man, many, mug, P, paper, plant, R, S, shade, steam, strip, T, table, vent, type Draw } from './site-art'

const pt = (L: string) => L !== 'en'
export const OPS: Record<string, Draw> = {
  // ------------------------------------------------------------ floor 0
  // the control room: the globe under the dome, consoles, people who do not look away from it
  monitor: (w, h) => {
    const r = Math.min(w * 0.27, h * 0.29)
    const x = w / 2
    const y = h * 0.45
    const f = h - 9
    const desk = (dx: number, dw: number) => P(`M${dx} ${f - 34}H${dx + dw}L${dx + dw + 4} ${f}H${dx - 4}z`, '#4a3424') + P(`M${dx - 4} ${f - 40}H${dx + dw + 4}V${f - 33}H${dx - 4}z`, '#7a563a') + many(Math.floor(dw / 15), (i) => C(dx + 9 + i * 15, f - 24, 2.600, ['#ff5a3c', '#ffcf5a', '#7fd6a8'][i % 3], `class="a-blink" style="--l:-${(i * 0.7).toFixed(1)}s"`)) + many(Math.floor(dw / 30), (i) => R(dx + 6 + i * 30, f - 17, 22, 9, '#2b1d13', 1))
    return box(w, h, '#2a2019', '#1a120d', { tall: Math.min(84, h * 0.27) }) + many(7, (i) => S(`M${x} ${h * 0.02}Q${(i / 6) * w} ${h * 0.1} ${(i / 6) * w} ${h * 0.44}`, '#3d2f24', 5)) + R(0, h * 0.44, w, 7, '#3d2f24')
      + many(2, (i) => R(i ? w - 60 : 18, h * 0.5, 42, 32, '#0f1a1c', 2) + S(i ? `M${w - 56} ${h * 0.5 + 22}l8-10 7 6 8-12 11 9` : `M22 ${h * 0.5 + 18}h8l4-9 5 15 5-11h12`, '#7fd6a8', 1.800))
      + C(x, y, r * 1.45, '#ffb547', 'class="a-pulse" style="--o:.05;--p:.12;--t:6s"') + C(x, y, r * 1.18, '#ffb547', 'opacity=".1"') + C(x, y, r, '#4a3113') + `<clipPath id="gl"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#gl)">${g('a-map', [0, 1].map((k) => `<g transform="translate(${x - r + k * r * 4} ${y - r}) scale(${r / 60})">${P('M10 30q14-14 34-10l10 8-8 12 6 12-14 16-10 24-10-16 2-16-12-10zM92 22l28-8 34 6 26-2 22 14-14 14-18 2-10 14-14-12-16 4-6 26-16 14-12-26-14-14zM176 78l20-4 12 12-12 12-20-6zM128 44l14 4', '#e39a35')}</g>`).join(''), `--x:${-r * 4}px`)}</g>`
      + many(3, (i) => E(x, y, r * [0.36, 0.72, 1][i], r, 'none', 'stroke="#ffcf7a" stroke-width="1.200" opacity=".5"')) + S(`M${x - r} ${y}H${x + r}M${x - r * 0.87} ${y - r / 2}H${x + r * 0.87}M${x - r * 0.87} ${y + r / 2}H${x + r * 0.87}`, '#ffcf7a', 1.200, 'opacity=".5"') + P(`M${x - r * 0.7} ${y - r * 0.55}Q${x - r * 0.3} ${y - r * 0.95} ${x + r * 0.1} ${y - r * 0.9}Q${x - r * 0.4} ${y - r * 0.7} ${x - r * 0.7} ${y - r * 0.55}z`, '#fff', '', 0, 'opacity=".2"')
      + at(x + r * 0.42, y - r * 0.28, C(0, 0, 9, '#ff4a33', 'opacity=".35" class="a-ping"') + C(0, 0, 4.500, '#ff4a33')) + at(x - r * 0.35, y + r * 0.36, g('hv', C(0, 0, 11, '#ff4a33', 'opacity=".35" class="a-ping"') + C(0, 0, 5, '#ff4a33')))
      + P(`M${x - 26} ${f}L${x - 14} ${y + r + 4}H${x + 14}L${x + 26} ${f}z`, '#3d2a1b') + R(x - 20, y + r - 2, 40, 8, '#7a563a', 2) + g('lit', P(`M${x - r} ${y + r * 0.6}L${x - r * 1.700} ${f}H${x + r * 1.700}L${x + r} ${y + r * 0.6}z`, '#ffb547', '', 0, 'opacity=".12"'))
      + man(x - r * 0.66, f + 2, { f: 1, coat: '#f3e6cb', open: '#c2412d', s: 0, hair: 'curly', a: 105, ac: 'ht', as: '--hr:-24deg' }) + man(x + r * 0.68, f + 2, { f: -1, coat: '#3f6d8c', s: 1, hr: 1, hair: 'bun', a: 40, b: 30, hold: R(-4, -8, 13, 16, '#fdf6e4', 1) })
      + desk(16, w * 0.23) + desk(w - 16 - w * 0.23, w * 0.23) + man(26 + w * 0.09, f + 2, { sit: true, back: true, coat: '#e0a13a', s: 2, a: 60, b: 50, noshade: true }) + man(w - 30 - w * 0.08, f + 2, { sit: true, back: true, coat: '#2f7f77', s: 4, hr: 2, hair: 'bob', a: 60, b: 40, noshade: true })
  },
  // orientation: a lectern, a slide on the wall, new people on chairs
  first: (w, h) => {
    const f = h - 9
    return box(w, h, '#e9d9b8', '#b98a55', { dado: '#d9b98a' }) + R(w * 0.34, 14, w * 0.52, h * 0.42, '#fffdf2') + S(`M${w * 0.34} 14h${w * 0.52}`, K, 3) + C(w * 0.6, 14 + h * 0.21, h * 0.13, '#c2412d') + P(`M${w * 0.6 - 5} ${14 + h * 0.15}l13 ${h * 0.06}-13 ${h * 0.06}z`, '#fffdf2') + g('hv', R(w * 0.34 + 4, 18, w * 0.52 - 8, h * 0.42 - 8, '#fffdf2') + T(w * 0.6, 14 + h * 0.3, '?', h * 0.32, '#1f6d68'))
      + man(w * 0.2, f - 2, { coat: '#1f6d68', s: 1, hr: 2, hair: 'bob', a: 118, ac: 'a-sway', as: '--r:7deg;--t:3s', hold: S('M0 0L13 -14', '#7a4a26', 2.500) }) + P(`M${w * 0.2 - 22} ${f - 28}h20l-4 26h-12z`, '#7a4a26')
      + [0.52, 0.68, 0.84].map((k, i) => R(w * k - 11, f - 24, 20, 4, '#5a3a22') + R(w * k - 11, f - 40, 3.500, 38, '#5a3a22') + man(w * k, f + 3, { sit: true, back: true, h: height() * 0.94, coat: ['#e0702c', '#7a5a9a', '#f3e6cb'][i], s: [2, 4, 3][i], hr: [0, 1, 4][i], f: -1, a: i === 1 ? 20 : 30, ac: i === 1 ? 'ht' : '', as: '--hr:130deg', noshade: true })).join('')
  },
  // dispatch: the switchboard and a phone that jumps on its cradle
  dispatch: (w, h) => {
    const f = h - 9
    const ty = f - 36
    return box(w, h, '#6d7a3c', '#3f4824', { dado: '#5a6631' }) + R(w * 0.3, 14, w * 0.4, h * 0.38, '#3c4622', 3) + many(12, (i) => { const x = w * 0.34 + (i % 4) * w * 0.095; const y = 25 + Math.floor(i / 4) * h * 0.115; return C(x, y, 4.200, i === 6 ? '#ff5a3c' : '#c99a3d', i === 6 ? 'class="a-blink"' : '') + C(x, y, 1.700, '#23290f') }) + S(`M${w * 0.34} 25q20 40 ${w * 0.19} ${h * 0.115}M${w * 0.53} 25q12 46 ${w * 0.095} ${h * 0.23}`, '#e4b04a', 2)
      + R(14, 16, w * 0.2, h * 0.34, '#efe4c2') + S(`M18 ${h * 0.3}l12-14 8 6 11-16`, '#7f9a5a', 4) + C(33, h * 0.24, 3, '#c2412d') + S(`M${w * 0.8} 20h${w * 0.13}M${w * 0.8} 32h${w * 0.1}M${w * 0.8} 44h${w * 0.12}`, '#dfe3b8', 3)
      + lamp(w * 0.4, h, { c: '#dfe3b8', len: 10 })
      + table(w * 0.14, ty, w * 0.62, '#5b3a1e', h) + at(w * 0.4, ty, g('a-ring', P('M-19 0q2-15 19-15t19 15z', '#c2281a') + C(0, -6, 5.500, '#f3e6cb') + C(0, -6, 2, '#c2281a') + P('M-24 -13q24-14 48 0l-5 7q-19-9-38 0z', '#e23f2a')) + g('ringing', S('M-29 -24l-7-7M29 -24l7-7M0 -29v-9', '#fff3c4', 3.500))) + S(`M${w * 0.4 + 18} ${ty - 3}q10 8 16 2t14 4`, '#8a1c12', 2) + mug(w * 0.62, ty) + paper(w * 0.18, ty - 3, 20, 3)
      + man(w * 0.87, f - 1, { f: -1, coat: '#f3e6cb', open: '#6d7a3c', s: 2, a: 66, ac: 'ht', as: '--hr:-34deg' })
  },
  // the camera wall
  cameras: (w, h) => {
    const cw = (w - 40) / 3
    const ch = Math.min(38, h * 0.27)
    const inner = [C(0, 6, 5, '#93b0a4') + R(-4, 8, 8, 10, '#93b0a4'), S('M-14 12h28M-10 4h8M2 4h10', '#93b0a4', 3), P('M-14 14q2-12 14-12t14 12z', '#c98a52'), S('M-14 -8L14 14M-14 2L2 14', '#93b0a4', 2.500), R(-8, -4, 16, 18, '#2a3f3a'), S('M-16 6q8-10 16 0t16 0', '#93b0a4', 3)]
    return box(w, h, '#17212a', '#0c1116') + many(6, (i) => { const x = 14 + (i % 3) * (cw + 6); const y = 14 + Math.floor(i / 3) * (ch + 8); return R(x - 2, y - 2, cw + 4, ch + 4, '#05080a', 3) + R(x, y, cw, ch, i === 4 ? '#e9f3e6' : '#4d6b62', 2) + at(x + cw / 2, y + ch / 2 - 3, inner[i]) + (i === 4 ? g('a-flick', R(x, y, cw, ch, '#4d6b62', 2)) + g('hv', T(x + cw / 2, y + ch - 7, '!', ch * 0.8, '#c2281a')) : '') + at(x, y, R(0, 0, cw, 2, '#fff', 0, 'opacity=".25"'), 'a-scan', `--y:${ch - 2}px;--l:-${i * 0.9}s`) })
      + g('lit', P(`M20 ${22 + ch * 2}L0 ${h - 9}H${w}L${w - 20} ${22 + ch * 2}z`, '#9fd8c4', '', 0, 'opacity=".12"')) + P(`M${w * 0.14} ${h - 30}H${w * 0.86}L${w * 0.92} ${h - 8}H${w * 0.08}z`, '#26343d') + many(8, (i) => C(w * 0.2 + i * w * 0.085, h - 22, 2, ['#ff5a3c', '#7fd6a8', '#ffcf5a'][i % 3])) + man(w * 0.5, h - 5, { sit: true, back: true, coat: '#33549c', hat: 'cap', s: 3, hr: 2, a: 74, b: 64, ac: 'ht', as: '--hr:-22deg', noshade: true }) + mug(w * 0.72, h - 30)
  },
  // the night shift: one desk, one lamp, the clock, the windows of the building on a board
  shift: (w, h) => {
    const f = h - 9
    const ty = f - 34
    const now = new Date()
    return box(w, h, '#2b3a63', '#1a2341', { dado: '#223056' }) + R(w * 0.32, 13, w * 0.42, h * 0.42, '#141d38', 2) + many(18, (i) => R(w * 0.35 + (i % 6) * w * 0.062, 19 + Math.floor(i / 6) * h * 0.125, w * 0.045, h * 0.085, (i * 7 + now.getHours()) % 5 ? '#ffcf5a' : '#33426e', 1, (i * 7) % 5 === 1 ? 'class="a-flick"' : ''))
      + clock(w * 0.17, 14 + h * 0.13, Math.min(15, h * 0.12), '#fdf6e4', now) + S(`M${w * 0.82} 12v${h * 0.4}M${w * 0.82} 26h14M${w * 0.82} 40h14`, '#4c5f95', 3) + P(`M${w * 0.84} 28h11v12h-11z`, '#ffcf5a')
      + table(w * 0.2, ty, w * 0.62, '#7a4a2a', h) + S(`M${w * 0.28} ${ty}v-16l12-7`, '#ffcf5a', 3) + P(`M${w * 0.28 + 8} ${ty - 28}l12 4-4 8-12-4z`, '#ffcf5a') + g('lit', P(`M${w * 0.28 + 12} ${ty - 20}L${w * 0.26} ${ty}H${w * 0.6}z`, '#fff0b8', '', 0, 'opacity=".5"')) + paper(w * 0.4, ty - 3, 22, 3) + mug(w * 0.64, ty, '#c2412d') + steam(w * 0.655, ty - 10)
      + man(w * 0.62, f, { sit: true, f: -1, coat: '#4f6aa8', hat: 'cap', s: 1, a: 62, cls: 'a-nod', noshade: true })
  },
  // the case desk: one sealed envelope under the lamp
  daily: (w, h) => {
    const f = h - 9
    const ty = f - 34
    return box(w, h, '#1c5a53', '#113a35', { dado: '#174b45' }) + many(3, (i) => paper(14 + i * 17, 16 + (i % 2) * 7, 13, 17, i * 5 - 5)) + S(`M20 24L${w * 0.2 + 14} 28`, '#c2412d', 1.600) + lamp(w / 2, h, { len: 20, c: '#e0a13a', r: 15 }) + table(w * 0.16, ty, w * 0.68, '#6a4424', h)
      + at(w / 2, ty, g('ht', P('M-27 0V-24H27V0z', '#e8c17e') + P('M-27 -24L0 -8L27 -24z', '#d3a45a') + S('M-27 -24L0 -8L27 -24', '#8a5a2b', 2) + C(0, -9, 5.500, '#c2281a') + C(0, -9, 2.500, '#e2543f'), '--hy:-9px;--hr:-4deg')) + man(w * 0.12 + 6, f - 1, { coat: '#7a5a9a', s: 1, hr: 2, a: 58, hair: 'bob' }) + g('sn', paper(w * 0.72, ty - 3, 16, 3))
  },
  // the bench: a turntable, a loupe on an arm
  bench: (w, h) => {
    const f = h - 9
    const ty = f - 32
    const x = w * 0.42
    return box(w, h, '#c9d4cf', '#76877f', { dado: '#a9b9b2' }) + strip(w * 0.25, w * 0.5, h) + R(w * 0.62, 20, w * 0.28, 5, '#5f7068') + many(3, (i) => R(w * 0.64 + i * w * 0.085, 20 - [12, 9, 13][i] + 0, w * 0.06, [12, 9, 13][i], ['#c2412d', '#1f6d68', '#e0a13a'][i], 1)) + table(w * 0.12, ty, w * 0.62, '#eef2ec', h) + E(x, ty - 1, 20, 4, '#5f7068') + at(x, ty - 3, g('a-turn', P('M-10 0q-6-13 2-20h16q8 7 2 20z', '#c2603a') + R(-7, -26, 14, 6, '#8a3f24', 2) + S('M-9 -9q9 5 19 0', '#ffcf5a', 2.500))) + S(`M${w * 0.68} ${ty}V${ty - 40}L${x + 22} ${ty - 46}`, K, 3) + g('ht', C(x + 10, ty - 40, 13, '#dff4f0', 'opacity=".75"') + C(x + 10, ty - 40, 13, 'none', `stroke="${K}" stroke-width="3.500"`), '--hx:-9px;--hy:20px') + man(w * 0.86, f - 1, { f: -1, coat: '#fdfbf2', open: '#5a8fa8', s: 3, a: 78, hair: 'bun', hr: 0 })
  },
  // the interview room: two chairs, a table, and glass somebody stands behind
  taste: (w, h) => {
    const f = h - 9
    return box(w, h, '#a64b58', '#5e2530', { dado: '#8d3b48' }) + R(w * 0.24, 15, w * 0.52, h * 0.36, K, 3) + R(w * 0.24 + 4, 19, w * 0.52 - 8, h * 0.36 - 8, '#5b7f8a', 2) + g('hv', at(w * 0.42, 15 + h * 0.36 - 4, P('M-11 0q0-16 11-16t11 16z', '#33505a') + C(0, -21, 7, '#33505a')) + at(w * 0.58, 15 + h * 0.36 - 4, P('M-11 0q0-16 11-16t11 16z', '#33505a') + C(0, -21, 7, '#33505a'))) + P(`M${w * 0.27} 19h16l-13 ${h * 0.36 - 8}h-10z`, '#fff', '', 0, 'opacity=".16"') + lamp(w / 2, h, { len: 8, c: '#f3e6cb', r: 10 }) + table(w * 0.33, f - 28, w * 0.34, '#d9b98a', h) + R(w * 0.45, f - 36, 9, 8, '#fdf6e4') + R(w * 0.45 + 12, f - 36, 9, 8, '#ffcf5a') + man(w * 0.2, f, { sit: true, coat: '#f3e6cb', s: 4, hr: 1, a: 52, open: '#1f6d68' }) + man(w * 0.8, f, { sit: true, f: -1, coat: '#e0a13a', s: 0, a: 24, hair: 'bob', ac: 'ht', as: '--hr:-46deg' })
  },

  // ------------------------------------------------------------ floor -1
  // all files: cabinets to the ceiling and a ladder that rolls
  files: (w, h) => {
    const f = h - 9
    const cw = 34
    const cols = Math.floor((w - 30) / cw)
    const x0 = (w - cols * cw) / 2
    const rows = Math.max(3, Math.floor((h - 40) / 25))
    const y0 = f - 13 - rows * 25
    return box(w, h, '#d99a34', '#8a5122', { tall: Math.min(78, h * 0.42) }) + R(x0 - 3, y0 - 6, cols * cw + 6, rows * 25 + 8, '#6b3d1c') + many(cols, (i) => many(rows, (r) => { const x = x0 + i * cw; const y = y0 + r * 25; const c = (i * 5 + r * 3) % 7 === 0 ? '#c96a3a' : (i + r) % 2 ? '#a86a34' : '#b3753b'; return R(x + 1, y + 1, cw - 2, 23, c, 1) + R(x + 9, y + 5, cw - 18, 6, '#fdf6e4') + R(x + 12, y + 15, cw - 24, 3, '#3d2412', 1) }))
      + at(x0 + cw * Math.floor(cols * 0.32), y0 + 25 * Math.floor(rows * 0.45), g('a-draw', R(1, 1, cw - 2, 23, '#5a3216') + many(5, (i) => R(4 + i * 5, -5 - (i % 3) * 2, 4, 12, '#fdf6e4')) + R(-2, 7, cw + 4, 22, '#c98a48', 1) + R(8, 12, cw - 16, 6, '#fdf6e4') + R(11, 22, cw - 22, 3, '#3d2412', 1)))
      + S(`M${x0} ${y0 - 4}H${w - x0}`, '#e8c48a', 3) + g('a-x', at(w * 0.66, 0, S(`M0 ${f}L14 ${y0 - 4}M26 ${f}L40 ${y0 - 4}`, '#4a2a12', 5) + many(Math.floor((f - y0) / 18), (i) => S(`M${1.5 + i * 1.800 * (14 / ((f - y0) / 9))} ${f - 12 - i * 18}h25`, '#4a2a12', 3.500)) + man(24, f - (f - y0) * 0.36, { f: -1, coat: '#f3e6cb', s: 0, hair: 'curly', a: 128, b: 60, noshade: true, open: '#1f6d68' })), '--x:26px;--t:14s') + man(w * 0.17, f - 1, { coat: '#1f6d68', s: 1, hr: 3, hair: 'bun', a: 46, b: 40, hold: R(-6, -14, 20, 14, '#fdf6e4', 1) + R(-6, -18, 20, 4, '#c2412d') }) + lamp(w * 0.32, h, { len: 8, c: '#1f6d68' }) + (w > 260 ? lamp(w * 0.8, h, { len: 8, c: '#1f6d68' }) : '')
  },
  // recovered tapes: a small cinema; the beam crosses the room
  tapes: (w, h, L) => {
    const f = h - 9
    const sx = w * 0.56
    const sw = w * 0.36
    const sh = h * 0.52
    const by = f - h * 0.42
    return box(w, h, '#5a2338', '#2c0f1c', { dado: '#46192b', tall: Math.min(70, h * 0.42) }) + P(`M${sx - 16} 8q12 ${sh * 0.6} 0 ${sh + 14}h12V8zM${sx + sw + 16} 8q-12 ${sh * 0.6} 0 ${sh + 14}h-12V8z`, '#c2412d') + R(sx - 5, 13, sw + 10, sh + 10, K, 3) + R(sx, 18, sw, sh, '#f6ecd0')
      + `<clipPath id="tpc"><rect x="${sx}" y="18" width="${sw}" height="${sh}"/></clipPath><g clip-path="url(#tpc)">${R(sx, 18 + sh * 0.7, sw, sh * 0.3, '#c9b58a')}${g('a-x', P(`M${sx + sw * 0.2} ${18 + sh * 0.7}l${sw * 0.16}-${sh * 0.3} ${sw * 0.16} ${sh * 0.3}z`, '#8a7a56') + C(sx + sw * 0.7, 18 + sh * 0.3, sh * 0.1, '#8a7a56'), `--x:${sw * 0.12}px;--t:7s`)}${g('hv', R(sx, 18, sw, sh, '#f6ecd0') + C(sx + sw / 2, 18 + sh / 2, sh * 0.32, 'none', 'stroke="#5a2338" stroke-width="2.500"') + T(sx + sw / 2, 18 + sh * 0.64, '3', sh * 0.42, '#5a2338'))}${g('a-film', R(sx, 18, sw, sh, '#fff', 0, 'opacity=".25"'))}</g>`
      + g('beam', P(`M${w * 0.2} ${by}L${sx} 18V${18 + sh}z`, '#fff3c4', '', 0, 'opacity=".3"')) + many(4, (i) => at(w * (0.28 + i * 0.07), by - 6 + (i % 2) * 14, C(0, 0, 1.500, '#fff3c4'), 'a-bob', `--y:-6px;--t:${3 + i}s`))
      + R(w * 0.06, by + 15, w * 0.15, f - by - 15, '#3a1524') + R(w * 0.08, by - 9, w * 0.11, 24, '#8d99a3', 3) + R(w * 0.19, by - 4, 9, 11, K, 2) + at(w * 0.1, by - 20, C(0, 0, 12, K) + C(0, 0, 9, '#c9b58a') + many(3, (i) => C(Math.sin(i * 2.090) * 5, Math.cos(i * 2.090) * 5, 2.300, K)), 'a-spin', '--t:4s') + at(w * 0.17, by - 18, C(0, 0, 10, K) + C(0, 0, 7.500, '#c9b58a') + many(3, (i) => C(Math.sin(i * 2.090) * 4, Math.cos(i * 2.090) * 4, 2, K)), 'a-spin', '--t:4s')
      + many(3, (i) => { const x = w * (0.33 + i * 0.1); return man(x, f + 5, { sit: true, back: true, h: height() * 0.94, coat: ['#e0a13a', '#f3e6cb', '#5a8fa8'][i], s: [1, 0, 3][i], hr: [1, 0, 2][i], noshade: true, hair: 'bob' }) + P(`M${x - 13} ${f + 5}v-24q0-6 6-6h14q6 0 6 6v24z`, '#a02a34') + P(`M${x - 13} ${f + 5}v-24q0-6 6-6h3v30z`, '#7d1f28') }) + many(Math.floor(w * 0.36 / 13), (i) => R(sx + 2 + i * 13, f - 14 - (i % 2 ? 0 : 0), 11, 13, ['#2c0f1c', '#c2412d', '#e0a13a'][i % 3], 1) + R(sx + 4 + i * 13, f - 11, 7, 3, '#fdf6e4')) + (w > 240 ? T(w * 0.24, 22, pt(L) ? 'FITAS' : 'TAPES', 14, '#ffcf5a') : '')
  },
  // the red string
  board: (w, h) => {
    const f = h - 9
    const pins = [[0.16, 0.2], [0.42, 0.13], [0.72, 0.18], [0.26, 0.42], [0.56, 0.38], [0.84, 0.44]].map(([a, b]) => [14 + a * (w - 28), 14 + b * h])
    return box(w, h, '#7a4a2c', '#4a2a18') + R(12, 12, w - 24, h * 0.52, '#4a2a18', 2) + R(16, 16, w - 32, h * 0.52 - 8, '#c98f53') + pins.map(([x, y], i) => paper(x - 11, y - 4, 22, 24, [-5, 4, -3, 6, -4, 3][i], ['#fdf6e4', '#ffeb8a', '#fdf6e4', '#f6c9b8', '#fdf6e4', '#cfe3d8'][i])).join('') + S(pins.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), '#d32a1e', 2.200, 'class="string" pathLength="1"') + S(`M${pins[0]}L${pins[3]}M${pins[1]}L${pins[4]}L${pins[2]}`, '#d32a1e', 1.600) + pins.map(([x, y]) => C(x, y, 3.200, '#d32a1e') + C(x - 1, y - 1, 1, '#ff9d8c')).join('') + man(w * 0.34, f - 1, { back: true, coat: '#1f6d68', s: 1, hr: 1, a: 140, ac: 'a-sway', as: '--r:10deg;--t:4s' }) + man(w * 0.72, f - 1, { f: -1, coat: '#f3e6cb', s: 2, a: 20, b: 60, hold: mug(-3, 4, '#c2412d') }) + C(w * 0.52, f - 5, 6, '#d32a1e') + S(`M${w * 0.52 + 5} ${f - 4}q14 6 22 1`, '#d32a1e', 1.800)
  },
  // reading trails: an armchair, a standard lamp, footprints of books
  trails: (w, h) => {
    const f = h - 9
    return box(w, h, '#3b6e6a', '#7a4a2a', { dado: '#2f5a57' }) + R(w * 0.06, h * 0.32, w * 0.4, 4, '#4a2a18') + books(w * 0.07, h * 0.32, w * 0.38, h * 0.2, 2) + R(w * 0.06, h * 0.62, w * 0.3, 4, '#4a2a18') + books(w * 0.07, h * 0.62, w * 0.27, h * 0.2, 5) + E(w * 0.66, f, w * 0.26, 5, '#c2603a') + S(`M${w * 0.88} ${f}V${h * 0.32}`, K, 3) + g('lit', P(`M${w * 0.88 - 13} ${h * 0.34}L${w * 0.5} ${f}H${w - 4}L${w * 0.88 + 13} ${h * 0.34}z`, '#fff0b8', '', 0, 'opacity=".28"')) + P(`M${w * 0.88 - 15} ${h * 0.35}l5-17h20l5 17z`, '#ffcf5a')
      + P(`M${w * 0.55} ${f}v-34q0-13 12-13h13v47z`, '#b3392f') + man(w * 0.68, f, { sit: true, coat: '#f3e6cb', s: 0, hair: 'curly', a: 70, b: 60, hold: P('M-7 -12h9v13h-9zM2 -12h9v13h-9z', '#fdf6e4') + S('M2 -12v13', K, 1.500) }) + P(`M${w * 0.55} ${f}v-18h31q6 0 6 6v12z`, '#c94a3c') + many(3, (i) => at(w * (0.12 + i * 0.12), f - 2 - i, R(-8, -4, 17, 4, ['#e0a13a', '#c2412d', '#5a8fa8'][i], 1) + g('hv', S('M0 -8v-10m-4 5l4-5 4 5', '#ffcf5a', 2.500))))
  },
  // the second account: a witness and a tape recorder
  second: (w, h) => {
    const f = h - 9
    const ty = f - 30
    return box(w, h, '#7d8f9c', '#46545f', { dado: '#6a7c89' }) + many(Math.floor(w / 22), (i) => many(2, (r) => P(`M${14 + i * 21} ${14 + r * 21}h17v17h-17z`, r + i & 1 ? '#6a7c89' : '#728492'))) + lamp(w * 0.5, h, { len: 8, c: '#e0702c', r: 10 }) + table(w * 0.3, ty, w * 0.4, '#e9dcc0', h) + R(w * 0.5 - 21, ty - 20, 42, 20, '#2a2430', 3) + [-10, 10].map((d) => at(w * 0.5 + d, ty - 11, C(0, 0, 7, '#d9cdb0') + S('M-5 0h10M0 -5v10', K, 1.800), 'a-spin', '--t:3s')).join('') + C(w * 0.5, ty - 3.500, 1.800, '#ff5a3c', 'class="a-blink"') + man(w * 0.17, f, { sit: true, coat: '#c2412d', s: 4, hr: 3, hair: 'bun', a: 74, ac: 'a-sway', as: '--r:9deg;--t:2.400s' }) + man(w * 0.83, f, { sit: true, f: -1, coat: '#2a3f5a', s: 0, a: 50, hold: R(-6, -8, 12, 10, '#fdf6e4') }) + at(w * 0.3, h * 0.3, g('hv', P('M-16 -12h34v18h-18l-8 8v-8h-8z', '#fdf6e4') + S('M-9 -6h20M-9 0h12', '#8a94a0', 2)))
  },
  // side by side: two files on a pair of scales
  compare: (w, h) => {
    const f = h - 9
    const x = w * 0.5
    const y = h * 0.3
    return box(w, h, '#e3c9a0', '#a06a3c', { dado: '#d3ae7a' }) + many(4, (i) => R(16 + i * (w - 32) / 4, 14, (w - 60) / 4, 5, '#c79b63')) + shade(x, f, 26) + P(`M${x - 20} ${f}h40l-9-9h-22z`, '#6b4a2a') + S(`M${x} ${f - 8}V${y}`, '#6b4a2a', 5) + at(x, y, g('a-sway', S(`M${-w * 0.24} 0H${w * 0.24}`, '#8a5f36', 5) + [-1, 1].map((k) => at(k * w * 0.24, 0, S('M0 0L-19 30M0 0L19 30', '#6b4a2a', 1.500) + P('M-24 30h48q-4 10-24 10t-24-10z', '#c9a24a') + (k < 0 ? R(-14, 12, 26, 18, '#c2412d', 1) + R(-10, 16, 18, 4, '#fdf6e4') : R(-14, 9, 26, 21, '#1f6d68', 1) + R(-10, 13, 18, 4, '#fdf6e4')))).join(''), '--r:4deg;--t:5s')) + C(x, y, 5, '#ffcf5a') + man(w * 0.1 + 6, f - 1, { coat: '#fdfbf2', open: '#7a5a9a', s: 3, a: 88, hr: 0 }) + man(w * 0.9 - 6, f - 1, { f: -1, coat: '#7a5a9a', s: 1, hr: 2, hair: 'bun', a: 96, b: 30 })
  },
  // make your own: a printer that rolls out a file
  create: (w, h) => {
    const f = h - 9
    const x = w * 0.42
    return box(w, h, '#7a5a9a', '#3f2c56', { dado: '#6a4c88' }) + many(3, (i) => paper(16 + i * 22, 15 + (i % 2) * 4, 16, 20, i * 6 - 6, ['#ffeb8a', '#fdf6e4', '#f6c9b8'][i])) + shade(x, f, 40) + R(x - 36, f - 40, 72, 40, '#d9cfc0', 4) + R(x - 36, f - 40, 72, 9, '#f3ecdf', 4) + R(x - 27, f - 26, 54, 5, '#2a1d3a') + C(x + 24, f - 11, 3.500, '#ff5a3c', 'class="a-blink"') + C(x + 13, f - 11, 3.500, '#7fd6a8') + `<clipPath id="crp"><rect x="${x - 30}" y="${f - 24}" width="60" height="30"/></clipPath><g clip-path="url(#crp)">${g('a-print', paper(x - 21, f - 25, 42, 24))}</g>` + R(x - 25, f - 58, 50, 18, '#fdf6e4') + S(`M${x - 18} ${f - 52}h30M${x - 18} ${f - 47}h20`, '#b8a7cc', 2) + man(w * 0.86, f - 1, { f: -1, coat: '#ffcf5a', s: 2, hair: 'curly', a: 74, ac: 'ht', as: '--hr:-30deg' }) + S(`M${w * 0.68} ${h * 0.2}l3 8 8 3-8 3-3 8-3-8-8-3 8-3z`, '#ffcf5a', 0, 'class="hv" style="fill:#ffcf5a"')
  },

  // ------------------------------------------------------------ floor -2
  // the archive at night: six drawers, a lamp, the yellow raincoat, a telephone nobody has picked up yet
  night: (w, h) => {
    const f = h - 9, cx = w * 0.5, cw = Math.min(96, w * 0.4), top = h * 0.36, dh = (f - top) / 3
    return box(w, h, '#e8d8b0', '#6e1f16', { dado: '#2c6a94', tall: Math.min(70, h * 0.42) }) + R(cx - cw * 0.4, 12, cw * 0.8, h * 0.18, '#1b2f6b') + many(5, (i) => R(cx - cw * 0.34 + i * cw * 0.15, 16 + (i % 3) * 5, 3, 4, '#ffcf5a')) + S(`M${cx} 12v${h * 0.18}`, '#fbf4e0', 3)
      + R(cx - cw / 2 - 3, top - 6, cw + 6, 7, '#8a4f24') + many(6, (i) => { const x = cx - cw / 2 + (i % 2) * (cw / 2), y = top + Math.floor(i / 2) * dh; return R(x, y, cw / 2 - 2, dh - 2, i === 5 ? '#7a4520' : '#a5602c', 1) + R(x + cw * 0.14, y + dh * 0.2, cw * 0.2, dh * 0.24, '#f3e6c4') + S(`M${x + cw * 0.18} ${y + dh * 0.66}q${cw * 0.06} ${dh * 0.14} ${cw * 0.12} 0`, '#ffcf5a', 2) + (i < 5 ? R(x + 4, y - 4, cw * 0.18, 6, '#e8503a') : '') })
      + g('lit', P(`M${w * 0.17} ${h * 0.26}L4 ${f}h${w * 0.36}z`, '#ffcf5a', '', 0, 'opacity=".22"')) + S(`M${w * 0.17} 0v${h * 0.2}`, K, 2) + P(`M${w * 0.17 - 15} ${h * 0.27}q15 -${h * 0.12} 30 0z`, '#1f6d68') + at(w * 0.17, f - 30, R(-w * 0.13, 0, w * 0.26, 30, '#7a4520') + R(-w * 0.14, -4, w * 0.28, 6, '#a5602c') + g('ht', P('M-10 -4q0 -9 10 -9t10 9z', '#f3ecdf') + S('M-12 -14q12 -7 24 0', '#f3ecdf', 4), '--hr:-8deg'))
      + P(`M${w * 0.8} ${h * 0.34}q14 0 16 12l3 ${h * 0.3}h-38l3 -${h * 0.3}q2 -12 16 -12z`, '#f0b52c') + S(`M${w * 0.8} ${h * 0.36}v${h * 0.28}`, '#a8741a', 1.5)
  },
  // lost and found: a counter, a box somebody wrote on, a shelf where things may stay
  depot: (w, h) => {
    const f = h - 9, c = f - h * 0.3, x = w * 0.46, b = Math.min(74, w * 0.36)
    return box(w, h, '#ead9ae', '#7d8a86', { dado: '#2a6a55', tall: Math.min(80, h * 0.5) }) + R(12, h * 0.3, w - 24, 5, '#8a5a2c') + at(w * 0.2, h * 0.3, C(0, -11, 10, '#cfe6ea', 'opacity=".9"') + P('M-9 -4h18l2 5h-22z', '#a83a26') + g('a-bob', C(2, -13, 2, '#fff'))) + at(w * 0.42, h * 0.3, R(-5, -15, 10, 15, '#c2412d', 1) + R(-5, -10, 10, 4, '#fdf6e4')) + at(w * 0.74, h * 0.3, C(0, -9, 9, '#8a4a2c') + S('M-9 -9h18M0 -18v18', '#5a2c18', 1.5))
      + R(0, c, w, 7, '#c9d2cd') + R(0, c + 7, w, f - c - 7, '#7d8a86') + at(x, c, P(`M${-b / 2} ${-b * 0.46}l-9 12M${b / 2} ${-b * 0.46}l9 12`, 'none', '#a9713c', 6) + R(-b / 2, -b * 0.46, b, b * 0.46, '#c98f52') + many(6, (i) => S(`M${-b / 2 + 6 + i * (b - 12) / 6} ${-b * 0.46}q5 -9 10 0`, ['#f3e2bd', '#cfdcd8'][i % 2], 4)) + S(`M${-b * 0.3} ${-b * 0.28}h${b * 0.6}`, K, 4, 'stroke-dasharray="7 4"') + S(`M${-b * 0.16} ${-b * 0.14}h${b * 0.34}`, '#c2281a', 2.5))
      + at(w * 0.84, c, R(-17, -24, 34, 24, '#efe3c4', 3) + R(-14, -20, 17, 13, '#a83a26', 1) + C(10, -7, 3, '#5a4a30') + S('M10 -24l-14 -14', '#7d8a90', 1.5))
  },
  // Bees: a table under a lamp, a leaf blacked out but for one opening, and what walks out of it
  'tale-bees': (w, h) => {
    const f = h - 9, t = f - h * 0.24, x = w * 0.5, k = Math.min(1.2, w / 200)
    const bee = (s: number) => E(-3 * s, -5 * s, 4 * s, 2.6 * s, '#fffdf2', 'opacity=".85"') + E(3 * s, -5 * s, 4 * s, 2.6 * s, '#fffdf2', 'opacity=".85"') + E(0, 0, 7 * s, 4.4 * s, '#ffcf5a') + S(`M${-2 * s} ${-4 * s}v${8 * s}M${2 * s} ${-4 * s}v${8 * s}`, K, 2 * s)
    return box(w, h, '#d8a63a', '#6b3820', { dado: '#c08a2c' }) + many(9, (i) => P(`M${18 + i * 26} ${14 + (i % 2) * 15}l9 -5 9 5v10l-9 5-9-5z`, i % 3 ? '#e3b654' : '#c99226')) + S(`M${x} 0v${h * 0.16}`, K, 2) + P(`M${x - 20} ${h * 0.25}q20 -${h * 0.15} 40 0z`, '#1d1512') + g('lit', P(`M${x - 18} ${h * 0.25}L${x - w * 0.36} ${t}h${w * 0.72}L${x + 18} ${h * 0.25}z`, '#fff6cf', '', 0, 'opacity=".4"'))
      + R(w * 0.1, t, w * 0.8, 8, '#8a4f24') + R(w * 0.16, t + 8, 8, f - t - 8, '#6b3820') + R(w * 0.84 - 8, t + 8, 8, f - t - 8, '#6b3820') + at(x, t - 24 * k, `<g transform="rotate(-4) scale(${k.toFixed(2)})">${R(-30, -24, 60, 46, '#fdf6e4', 1) + R(-26, -20, 52, 38, '#1d1512') + E(2, -1, 10, 6, '#fdf6e4') + S('M-4 -2h12M-3 2h9', '#5a4a30', 1.2)}</g>`)
      + at(w * 0.24, h * 0.4, bee(1), 'a-bob') + at(w * 0.78, h * 0.33, bee(1.3), 'a-bob', '--t:3.4s') + at(w * 0.86, h * 0.6, bee(0.8), 'a-bob', '--t:2.6s')
  },
  // the task forces: lockers, a bench, somebody lacing a boot
  mtf: (w, h) => {
    const f = h - 9
    const lw = 34
    const k = Math.floor((w * 0.62) / lw)
    const lh = Math.min(h * 0.62, 118)
    return box(w, h, '#7f8d5c', '#4c5636', { dado: '#6d7b4c', tall: Math.min(80, h * 0.46) }) + many(k, (i) => { const x = 16 + i * lw; const y = f - 13 - lh; const c = i === 2 ? '#2a3020' : ['#3f6d5a', '#456f5e'][i % 2]; return R(x, y, lw - 3, lh, c, 1) + (i === 2 ? R(x + 4, y + 6, lw - 11, 5, '#c9a24a') + P(`M${x + 7} ${y + 22}h17l3 34h-23z`, '#1c2417') + C(x + 15, y + 18, 7, '#1c2417') + R(x + 6, y + lh - 16, 9, 12, '#5a3a22') + R(x + 17, y + lh - 16, 9, 12, '#5a3a22') + at(x + lw - 3, y, P(`M0 0l12 5V${lh + 5}l-12 -5z`, '#34584a'), 'ht', '--hx:3px') : many(3, (j) => R(x + 8, y + 8 + j * 5, lw - 19, 2, '#00000044')) + C(x + lw - 9, y + lh * 0.5, 2.400, '#ffcf5a') + P(`M${x + 11} ${y + 32}h9v7l-4.500 5-4.500-5z`, ['#c2412d', '#ffcf5a', '#5a8fa8', '#f3e6cb'][i % 4])) }) + lamp(w * 0.4, h, { c: '#ffcf5a', len: 8 })
      + R(w * 0.64, 16, w * 0.3, h * 0.3, '#efe4c2') + S(`M${w * 0.67} ${h * 0.3}l${w * 0.06}-${h * 0.1} ${w * 0.06} ${h * 0.05} ${w * 0.08}-${h * 0.12}`, '#c2412d', 2.500, 'stroke-dasharray="5 5"') + C(w * 0.87, h * 0.13, 4, '#c2412d') + R(w * 0.12, f - 14, w * 0.42, 5, '#a9713c') + R(w * 0.15, f - 9, 4, 9, '#6b4424') + R(w * 0.5, f - 9, 4, 9, '#6b4424') + man(w * 0.22, f + 2, { sit: true, coat: '#2a3f5a', s: 1, hat: 'cap', a: 34, b: 20, legs: '#1c2417' }) + man(w * 0.42, f + 1, { coat: '#23301f', s: 2, a: 24, f: -1, legs: '#1c2417', hat: 'cap', b: 14 }) + man(w * 0.72, f, { coat: '#23301f', s: 3, hr: 1, hair: 'bun', a: 118, legs: '#1c2417', ac: 'ht', as: '--hr:-20deg' }) + man(w * 0.9, f, { f: -1, coat: '#f3e6cb', s: 0, a: 26, hold: R(-5, -7, 12, 15, '#c9a24a', 1) })
  },
  // ten doors, no two alike
  factions: (w, h) => {
    const f = h - 9
    const c = ['#5b1230', '#12a89b', '#f3c33c', '#9c2f3e', '#fdfbf2', '#c4141f', '#0f3f80', '#3b2213', '#0c3f45', '#e36a9a']
    const two = w < 380
    const k = two ? 5 : 10
    const dw = (w - 34) / k
    const dh = two ? (h - 34) / 2 - 10 : Math.min(h * 0.6, 118)
    const tops = [(a: number) => `v-${a}q0-9 9-9h`, (a: number) => `v-${a}h`]
    const one = (i: number) => { const x = 17 + (i % k) * dw + 3; const y = two ? (i < 5 ? 14 + dh : f - 12) : f - 12; const d = dw - 6; const col = c[i]; const shape = i % 3 === 0 ? `M${x} ${y}V${y - dh + d / 2}A${d / 2} ${d / 2} 0 0 1 ${x + d} ${y - dh + d / 2}V${y}z` : i % 3 === 1 ? `M${x} ${y}V${y - dh}H${x + d}V${y}z` : `M${x} ${y}V${y - dh + 11}L${x + d / 2} ${y - dh - 2}L${x + d} ${y - dh + 11}V${y}z`; void tops
      const mark = [S(`M${x + d * 0.3} ${y - dh * 0.55}h${d * 0.4}M${x + d / 2} ${y - dh * 0.68}v${dh * 0.26}`, '#e6b657', 2), C(x + d / 2, y - dh * 0.55, d * 0.22, '#fff') + C(x + d / 2, y - dh * 0.55, d * 0.1, '#1c2b4a'), C(x + d / 2, y - dh * 0.55, d * 0.23, 'none', 'stroke="#14113b" stroke-width="3" stroke-dasharray="3.500 2.500"'), P(`M${x + d / 2} ${y - dh * 0.7}l${d * 0.2} ${dh * 0.22}h-${d * 0.4}z`, '#ffe9dc'), P(`M${x + d * 0.25} ${y - dh * 0.42}l${d * 0.3}-${dh * 0.22} ${d * 0.2} ${dh * 0.1}z`, '#ff2f7e'), R(x + d * 0.4, y - dh * 0.72, d * 0.2, dh * 0.34, '#fff6ea') + R(x + d * 0.24, y - dh * 0.61, d * 0.52, dh * 0.11, '#fff6ea'), C(x + d / 2, y - dh * 0.55, d * 0.24, '#fff') + S(`M${x + d * 0.3} ${y - dh * 0.55}h${d * 0.4}`, '#d95700', 3), E(x + d / 2, y - dh * 0.55, d * 0.16, d * 0.28, '#ffd58a'), S(`M${x + d * 0.3} ${y - dh * 0.6}q${d * 0.2} -10 ${d * 0.4} 0t-${d * 0.1} 12`, '#ffc93f', 2.500), T(x + d / 2, y - dh * 0.48, '?', dh * 0.26, '#fff')][i]
      return g(i % 2 ? '' : '', P(shape, dk(col === '#fdfbf2' ? '#b9b3a4' : col, 0.45), dk('#5b4d43', 0.3), 5)) + g('hv', P(shape, '#fff0b8')) + at(x, y, g('ht', `<g transform="translate(${-x} ${-y})">${P(shape, col) + mark + C(x + d - 5, y - dh * 0.4, 2.300, '#ffcf5a') + P(`M${x} ${y}V${y - dh * 0.8}h4V${y}z`, '#ffffff', '', 0, 'opacity=".2"')}</g>`, `--hsx:${i % 3 === 1 ? 0.62 : 0.85}`)) }
    return box(w, h, '#e9d6b4', '#8a4a2c', { dado: '#d9bd90', tall: Math.min(74, h * 0.4) }) + many(3, (i) => R(w * (0.17 + i * 0.33) - 14, 4, 28, 5, '#fffbe6', 2)) + (two ? R(11, 14 + dh, w - 22, 5, '#8a4a2c') : '') + many(10, one) + (two ? '' : R(17, f - 13, w - 34, 3, '#6b3820')) + g('lit', many(3, (i) => P(`M${w * (0.17 + i * 0.33) - 14} 9l-20 ${h - 18}h68l-20 -${h - 18}z`, '#fff', '', 0, 'opacity=".12"'))) + man(w * 0.47, f + 3, { back: true, coat: '#2f7f77', s: 3, a: 128, ac: 'a-knock', h: Math.min(64, h * 0.36) })
  },
  // seized papers: the evidence room
  seized: (w, h) => {
    const f = h - 9
    return box(w, h, '#c4b494', '#7d6d50', { dado: '#b3a280', tall: Math.min(76, h * 0.46) }) + many(3, (r) => R(12, h * (0.24 + r * 0.2), w * 0.62, 4, '#5a4a30') + many(Math.floor((w * 0.6) / 24), (i) => { const y = h * (0.24 + r * 0.2); const k = (i * 3 + r) % 4; return R(15 + i * 24, y - 18, 21, 18, ['#a9713c', '#b98a55', '#7a8a9a', '#a9713c'][k], 1) + R(19 + i * 24, y - 12, 13, 5, '#fdf6e4') + (k === 1 ? S(`M${15 + i * 24} ${y - 9}h21`, '#c2281a', 2.500) : '') })) + lamp(w * 0.76, h, { c: '#c2281a', len: 10 }) + table(w * 0.42, f - 30, w * 0.5, '#6b4a2a', h) + at(w * 0.55, f - 31, paper(-10, -2, 24, 3) + paper(-7, -5, 24, 3)) + at(w * 0.62, f - 34, g('ht', R(-5, -15, 10, 8, '#5a2b1e', 3) + R(-7, -7, 14, 6, '#5a2b1e', 1), '--hy:-14px')) + g('hv', T(w * 0.52, f - 40, '✕', 12, '#c2281a')) + man(w * 0.86, f, { f: -1, coat: '#4a5a6a', s: 1, hr: 0, a: 70, b: 56 })
  },
  // one umbrella, ten pairs of eyes
  owners: (w, h) => {
    const f = h - 9
    const x = w / 2
    const y = h * 0.52
    const eyes = many(10, (i) => { const a = Math.PI * (1 + i / 9); const ex = x + Math.cos(a) * w * 0.39; const ey = y - 2 + Math.sin(a) * h * 0.4; return at(ex, ey, g('a-eyes', E(-5, 0, 4, 4.600, '#fff') + E(5, 0, 4, 4.600, '#fff') + g('eye', C(-5, 0, 2, K) + C(5, 0, 2, K)), `--l:-${((i * 1.700) % 6).toFixed(1)}s`)) })
    return box(w, h, '#1f2a3a', '#121924') + g('lit', P(`M${x - 8} 0L${x - 46} ${f}h92L${x + 8} 0z`, '#ffe9a8', '', 0, 'opacity=".22"')) + eyes + P(`M${x - 24} ${f}v-22h48v22z`, '#d9cdb0') + R(x - 28, f - 26, 56, 6, '#f3ecdf') + S(`M${x} ${f - 27}V${y - 12}`, '#6b3820', 3) + at(x, y, g('a-turn', P(`M${-w * 0.2} 4Q0 ${-h * 0.32} ${w * 0.2} 4q-${w * 0.033} -7 -${w * 0.067} 0q-${w * 0.033} -7 -${w * 0.067} 0q-${w * 0.033} -7 -${w * 0.067} 0q-${w * 0.033} -7 -${w * 0.067} 0q-${w * 0.033} -7 -${w * 0.067} 0q-${w * 0.033} -7 -${w * 0.067} 0z`, '#c2281a') + P(`M${-w * 0.067} 4Q${-w * 0.04} ${-h * 0.14} 0 ${-h * 0.158}Q${w * 0.04} ${-h * 0.14} ${w * 0.067} 4q-${w * 0.033} -7 -${w * 0.067} 0q-${w * 0.033} -7 -${w * 0.067} 0z`, '#e2543f') + S(`M0 ${-h * 0.158}v-7`, '#6b3820', 3)))
  },
  // Inside Site-43: a second lift, and one kilometre of rock
  'site-43': (w, h) => {
    const x = w / 2
    const cw = w * 0.5
    return R(0, 0, w, h, '#5b4038') + many(7, (i) => P(`M0 ${h * (i / 7)}Q${w * 0.5} ${h * (i / 7) + (i % 2 ? 14 : -10)} ${w} ${h * (i / 7) + 4}V${h}H0z`, ['#6b4a3e', '#5f4238', '#513930', '#47322b', '#3c2a26', '#312321', '#281d1c'][i])) + many(11, (i) => E(i % 2 ? w * 0.1 : w * 0.9, h * (0.07 + i * 0.085), 5 + (i % 3) * 3, 4, '#8a6a58', 'opacity=".5"')) + R(x - cw / 2 - 5, 0, cw + 10, h, '#1a1210') + S(`M${x - cw / 2} 0V${h}M${x + cw / 2} 0V${h}`, '#8f8579', 2.500) + many(Math.floor(h / 26), (i) => S(`M${x - cw / 2} ${i * 26}h${cw}`, '#3a2c26', 2)) + many(4, (i) => C(x - cw / 2 - 1, h * (0.12 + i * 0.25), 3.500, '#ffcf5a')) + g('a-lift', S(`M${x} ${-h}V0`, '#8f8579', 2) + R(x - cw / 2 + 4, 0, cw - 8, 66, '#e0a13a', 3) + R(x - cw / 2 + 8, 7, cw - 16, 53, '#fff0b8', 1) + man(x - 9, 60, { h: 46, coat: '#1f6f74', s: 1, noshade: true }) + man(x + 11, 60, { h: 43, coat: '#c43c2c', s: 2, hair: 'bun', f: -1, noshade: true }), `--y:${h - 72}px`) + P(`M0 ${h}V${h - 12}Q${w / 2} ${h - 22} ${w} ${h - 10}V${h}z`, '#1a1210')
  },

  // ------------------------------------------------------------ the library
  timeline: (w, h) => {
    const f = h - 9
    const y = h * 0.34
    return box(w, h, '#f0d3a2', '#a8683a', { dado: '#e4bd82' }) + S(`M14 ${y}H${w - 14}`, '#a83a26', 4) + many(6, (i) => { const x = 24 + (i * (w - 48)) / 5; return C(x, y, 5, '#a83a26') + C(x, y, 2.400, '#fff6e0') + (i % 2 ? R(x - 9, y + 9, 18, 13, ['#1f6d68', '#7a5a9a', '#c2603a'][i % 3], 1) : R(x - 9, y - 23, 18, 14, ['#c2603a', '#1f6d68', '#e0a13a'][i % 3], 1)) }) + man(w * 0.3, f, { coat: '#7a3a4a', s: 0, a: 132, hair: 'bob', ac: 'ht', as: '--hr:-14deg' }) + man(w * 0.52, f, { h: height() * 0.94, coat: '#1f6d68', s: 4, hr: 1, a: 10 }) + man(w * 0.68, f, { h: height() * 1.02, coat: '#e0a13a', s: 3, a: 20, f: -1 }) + plant(w * 0.92, f)
  },
  years: (w, h) => {
    const f = h - 9
    const x = w * 0.5
    const cal = (y: string, cls = '', st = '') => at(x, 12, g(cls, R(-26, 0, 52, h * 0.52, '#fffdf2', 2) + R(-26, 0, 52, 13, '#a83a26', 2) + T(0, h * 0.4, y, 21, K), st))
    return box(w, h, '#8fb3a4', '#6b4a2a', { dado: '#7a9f90' }) + cal('07') + cal('14') + cal(String(new Date().getFullYear()).slice(2), 'a-leaf') + many(4, (i) => at(w * (0.3 + i * 0.11), f - 1, R(-8, -2, 16, 2, '#fffdf2'))) + man(w * 0.22, f, { coat: '#a83a26', s: 1, hr: 2, a: 110, ac: 'ht', as: '--hr:-20deg' }) + R(w * 0.76, f - 22, w * 0.14, 5, '#6b4a2a') + books(w * 0.77, f - 22, w * 0.12, 18, 3) + R(w * 0.77, f - 17, 3, 17, '#6b4a2a') + R(w * 0.87, f - 17, 3, 17, '#6b4a2a')
  },
  archive: (w, h) => {
    const f = h - 9
    const seal = (x: number, y: number, c: string, i: number) => C(x, y, 13, dk(c, 0.3)) + C(x, y, 11, c) + [P(`M${x} ${y - 7}l6 11h-12z`, '#fff6e0'), S(`M${x - 5} ${y}h10M${x} ${y - 5}v10`, '#fff6e0', 3), C(x, y, 5, 'none', 'stroke="#fff6e0" stroke-width="2.500"'), P(`M${x - 6} ${y + 4}q6-15 12 0z`, '#fff6e0')][i % 4]
    return box(w, h, '#7d3f4c', '#4a2430', { dado: '#6b3340' }) + many(Math.floor((w * 0.62) / 34), (i) => seal(30 + i * 34, 28, ['#1f6d68', '#c2603a', '#e0a13a', '#5a6a9a'][i % 4], i) + seal(47 + i * 34, 28 + h * 0.27, ['#e0a13a', '#5a6a9a', '#1f6d68', '#c2603a'][i % 4], i + 1)) + P(`M${w * 0.76} ${f}l10-${h * 0.6} 10 ${h * 0.6}M${w * 0.74} ${f - h * 0.24}h26`, 'none', '#d9b98a', 3.500) + R(w * 0.7, f - h * 0.6, w * 0.19, h * 0.34, '#fff6e0', 1) + at(w * 0.795, f - h * 0.43, C(0, 0, 9, '#c2412d') + P('M0 -6l5 9h-10z', '#fff6e0', '', 0, 'class="hv"')) + man(w * 0.6, f, { coat: '#1f6d68', s: 3, hair: 'bun', a: 100, ac: 'a-sway', as: '--r:8deg;--t:2s', hold: S('M0 0L8 -6', '#e0a13a', 2.500) })
  },
}
export { crate, vent, lt }
