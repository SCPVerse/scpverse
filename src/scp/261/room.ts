// For the lists of the site: the emblem of SCP-261 and its room in the Site. The machine has no window on either.
import { B, C as Dot, E as Oval, G, P as Fill, R as Box, S as Line, X, type Emblem } from '../../ui/cover-ink'
import { at, box, C, dk, E, g, many, P, R, S, shade, strip, table, type Draw } from '../../views/rooms/art'

/** Goes in EMBLEMS as '261'. It replaces the red machine with a window in emblems-loved-b.ts: the file says black, and no glass. */
export const emblem261: Emblem = ['w', 'l', ({ w, d, l, a }) =>
  Fill('M0 0h400v440H0z', '#f19ab8') + Box(0, 330, 400, 110, '#f7b9cd') + Box(54, 26, 292, 420, d, 16) + Box(62, 32, 276, 414, '#2b2a30', 12) +
  X(7, (i) => Box(82, 56 + i * 27, 150, 15, '#47444f', 7)) + Box(252, 56, 68, 44, '#a3a9b3', 5) + Box(302, 64, 7, 28, d, 2) + Dot(272, 78, 9, a) +
  X(10, (i) => Box(252 + (i === 9 ? 1 : i % 3) * 24, 114 + Math.floor(i / 3) * 26, 20, 22, i === 6 ? a : l, 3)) + Box(76, 262, 248, 110, '#0b0a0c', 8) + Box(84, 268, 232, 26, '#5a5663', 5) +
  // what fell, still in the tray
  G('translate(146 338) rotate(-13)', Box(-24, -46, 48, 84, '#e8483a', 6) + X(5, (i) => Box(-22 + i * 10, -46, 5, 9, l)) + Dot(0, -2, 14, l) + Line('M-12 22h24', l, 4)) +
  G('translate(214 342) rotate(9)', Box(-20, -40, 40, 78, '#2f9fa8', 9) + Box(-16, -46, 32, 9, l, 4) + Line('M-12 -8q6 -9 12 0t12 0M-12 8q6 -9 12 0t12 0', l, 4)) +
  G('translate(274 350)', Box(-26, -24, 52, 46, '#f3c93f', 3) + Oval(0, 0, 13, 9, '#5b2a80')) +
  Box(76, 352, 248, 20, '#3a3741', 5) + Box(150, 358, 100, 7, '#a3a9b3', 3) + Box(76, 388, 248, 10, '#17161a', 4) + Box(76, 406, 248, 10, '#17161a', 4) + Fill('M0 440h400v160H0z', w) + B('M0 438h400', l, 5)]

/** The break room. Pink, a clock, the machine, a counter of wrappers, and somebody waiting for it to make up its mind. */
export const room261: Draw = (w, h) => {
  const f = h - 9
  const mh = Math.min(h * 0.72, w * 0.62)
  const mw = mh * 0.6
  const x = w * 0.3
  const y = f - mh
  const c = '#26242b'
  const tw = w * 0.34
  const tx = w - 18 - tw
  const ty = f - Math.min(h * 0.27, 34)
  return box(w, h, '#f3a0bd', '#a8d3c6', { dado: '#f7bccf' }) + strip(w * 0.55, w * 0.22, h, '#fff3e0')
    + shade(x, f, mw * 0.62) + g('sn', R(x - mw / 2, y, mw, mh, dk(c, 0.5), 3) + R(x - mw / 2 + 2, y + 1.5, mw - 4, mh - 3, c, 2.5)
      + many(8, (i) => R(x - mw * 0.42, y + mh * (0.07 + i * 0.07), mw * 0.52, mh * 0.036, '#45424e', 2)) + R(x + mw * 0.17, y + mh * 0.09, mw * 0.27, mh * 0.09, '#a3a9b3', 1.5) + R(x + mw * 0.36, y + mh * 0.105, 1.8, mh * 0.06, '#0b0a0d')
      + many(9, (i) => R(x + mw * (0.18 + (i % 3) * 0.09), y + mh * (0.22 + Math.floor(i / 3) * 0.075), mw * 0.07, mh * 0.056, '#e9e4ee', 1)) + R(x - mw * 0.42, y + mh * 0.7, mw * 0.84, mh * 0.18, '#0b0a0d', 2))
    + g('lit', R(x - mw * 0.4, y + mh * 0.655, mw * 0.8, 1.6, '#ffd86b')) + at(x - mw * 0.2, y + mh * 0.86, R(-4, -9, 8, 11, '#e8483a', 1) + C(0, -3.5, 2, '#fff2cf'), 'a-drip', '--y:3px;--l:-1s') + R(x + mw * 0.02, y + mh * 0.79, 9, 8, '#2f9fa8', 1)
    + (w < 200 ? '' : C(w * 0.56, h * 0.27, 8, '#35091f') + C(w * 0.56, h * 0.27, 6.4, '#fffaf0') + S(`M${w * 0.56} ${h * 0.27}v-4.500M${w * 0.56} ${h * 0.27}l3 2`, '#35091f', 1.3))
    + table(tx, ty, tw, '#fff3e2', h) + many(5, (i) => at(tx + 8 + i * ((tw - 16) / 4.4), ty, i % 2 ? R(-3.5, -11, 7, 11, ['#f3c93f', '#8f6be8'][i >> 1] ?? '#f3c93f', 1) + R(-3, -12.5, 6, 2, '#dfe5ec') : P('M-5 -12l2.500 1.500l2.500 -1.500l2.500 1.500l2.500 -1.500L6 0H-6z', ['#e8483a', '#2f9fa8', '#ff8a2a'][i >> 1])))
    + R(tx + tw * 0.2, h * 0.2, tw * 0.5, h * 0.24, '#fffaf0', 0, 'transform="rotate(2)"') + many(4, (i) => R(tx + tw * 0.25, h * (0.25 + i * 0.04), tw * 0.36, 1.2, '#c9708f', 0, 'transform="rotate(2)"')) + E(tx + tw * 0.45, h * 0.2, 5, 2, '#35091f')
}
export const ink261: [string, string] = ['#f3a0bd', '#35091f']
export const note261 = { en: 'Yen only. Write down everything it gives you.', 'pt-BR': 'Só iene. Anote tudo o que ela der.' }
export const hear261 = 'moeda'
