// SCP-6820 on trial: the way down, drawn flat like the rest of our Site (the kit is src/views/rooms/art.ts). The building in daylight,
// two rooms, the hole they dug, and the lift that goes through all of it.
import { C, E, P, R, S, T, box, dk, lamp, lt, man, many, paper, strip, table } from '../../views/rooms/art'

const svg = (w: number, h: number, body: string, cls = '', fit = '') => `<svg class="${cls}"${fit} viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`

/** Site-01 seen from the street, 1000 by 430, with the shaft of the lift at 500. The dark way is 100 wide. */
export const building = (): string => {
  const W = '#f4ead4', side = '#d9c9ab', glass = '#7fb3ad', deep = '#5c918d', win = (x: number, y: number, w: number, h: number, lit = 0) => R(x, y, w, h, glass, 0, `class="win${lit ? ' is-lamp' : ''}"`) + P(`M${x} ${y + h}L${x + w * 0.7} ${y}H${x + w}V${y + h * 0.3}L${x + w * 0.45} ${y + h}z`, '#ffffff', '', 0, 'opacity=".16"')
  const wing = (x: number, w: number, y: number, k: number) => R(x, y, w, 430 - y, W) + P(`M${x} ${y}h${w}v12h-${w}z`, side) + R(x - 10, y - 12, w + 20, 14, '#8a5a44')
    + many(k, (i) => many(Math.floor((430 - y - 30) / 78), (j) => win(x + 18 + (i * (w - 36 + 12)) / k, y + 30 + j * 78, (w - 36 + 12) / k - 12, 48, (i * 5 + j * 3) % 4 === 1 ? 1 : 0)))
  const tree = (x: number, s: number) => R(x - 4 * s, 430 - 50 * s, 8 * s, 50 * s, '#6b4a35') + E(x, 430 - 78 * s, 34 * s, 44 * s, '#5d9271') + P(`M${x} ${430 - 122 * s}Q${x + 34 * s} ${430 - 118 * s} ${x + 34 * s} ${430 - 78 * s}T${x} ${430 - 34 * s}Q${x + 16 * s} ${430 - 78 * s} ${x} ${430 - 122 * s}z`, '#47785c')
  return svg(1000, 430,
    tree(34, 1.1) + tree(958, 1.25) + tree(894, 0.8)
    + wing(96, 290, 196, 4) + wing(614, 270, 158, 4)
    // the tower in the middle, open so that the lift can be seen
    + R(382, 58, 236, 372, lt(W, 0.35)) + P('M382 58h236v372h-52V74H382z', side, '', 0, 'opacity=".55"') + R(370, 44, 260, 16, '#8a5a44')
    + S('M500 44V6', '#5a4034', 5) + P('M502 8h52l-12 14 12 14h-52z', '#a8001c') + R(448, 104, 104, 326, '#2c2524') + many(9, (i) => R(448, 120 + i * 36, 104, 3, '#423835')) + S('M458 104V430M542 104V430', '#5a4d48', 4)
    + R(398, 72, 204, 26, '#8a5a44') + T(500, 91, 'SITE-01', 19, '#f9f1de')
    + R(396, 330, 40, 100, deep) + R(564, 330, 40, 100, deep) + S('M416 330V430M584 330V430', W, 3)
    + man(330, 430, { h: 66, coat: '#2f7f77', s: 1, hr: 1, a: 20, hold: R(-5, 0, 13, 10, '#5a3a2a', 1) }) + man(676, 430, { h: 66, coat: '#f6efe0', open: '#a8001c', s: 2, f: -1, hair: 'bun', a: 58, hold: paper(-4, -9, 10, 13) }) + man(710, 430, { h: 68, coat: '#c98a2e', s: 4, hr: 2, a: 10 }), 'v-house')
}
export const cloud = (cls: string) => svg(160, 60, P('M0 60Q4 34 34 36 44 4 78 8 104 -4 118 26 156 22 160 60z', '#fffaf0'), `v-cloud ${cls}`)

/** The lift: its cage, its light and whoever came down. 100 by 150. */
export const car = (): string => svg(100, 150, R(0, 0, 100, 150, '#e0a13a') + R(7, 9, 86, 134, '#fff1c4') + R(7, 9, 86, 9, '#fffbe6') + P('M7 143V100L30 88H70L93 100V143z', '#e9cf94') + P('M7 143L30 126H70L93 143z', '#c79a52')
  + S('M14 92H86', '#b98537', 4) + man(50, 138, { h: 88, coat: '#2f7f77', s: 1, hr: 0, a: 6, hair: 'bob' }) + R(0, 0, 100, 9, '#b97d25') + R(40, -8, 20, 9, '#5a4d48'))

/** The records: everybody who worked there, looking for a word. */
export const records = (): string => {
  const w = 560, h = 320, tall = 122
  return svg(w, h, box(w, h, '#c8973f', '#7a5429', { dado: '#b58434', tall })
    + many(3, (r) => many(11, (i) => { const x = 26 + i * 47, y = 24 + r * 42, open = (i * 3 + r * 5) % 13 === 4; return R(x, y, 43, 38, open ? '#8f5f26' : '#a87430') + R(x + 11, y + 9, 21, 10, '#f7ead0') + R(x + 16, y + 26, 11, 4, '#5c3b16') + (open ? R(x + 3, y + 28, 37, 20, '#bb8438') + paper(x + 9, y + 12, 24, 18, -4) : '') }))
    + lamp(180, h, { len: 26, r: 18, c: '#a8001c' }) + lamp(410, h, { len: 26, r: 18, c: '#a8001c' })
    + man(66, h - 9, { h: tall, coat: '#2f7f77', s: 2, a: 158, hair: 'curly' })
    + table(150, h - 78, 236, '#6b4423', h) + paper(170, h - 90, 34, 12, -3) + paper(214, h - 88, 34, 10, 2) + paper(300, h - 92, 40, 14, 3)
    + man(268, h - 9, { h: tall, coat: '#f6efe0', open: '#2f6b8d', s: 1, hr: 1, hair: 'bun', a: 70, b: 62, hold: paper(-9, -20, 24, 31, 5) })
    + man(424, h - 9, { h: tall, f: -1, coat: '#8a3c5a', s: 4, hr: 4, a: 76, hold: paper(-8, -22, 24, 31, -6) })
    + man(500, h - 9, { h: tall, f: -1, coat: '#3f5f8d', s: 0, hair: 'bald', a: 128, b: 10 })
    + paper(120, h - 22, 30, 12, 8) + paper(462, h - 20, 26, 11, -7), 'v-room')
}

/** 6 June 2006: four people and a black table. */
export const meeting = (): string => {
  const w = 560, h = 320, tall = 136
  return svg(w, h, box(w, h, '#2d6470', '#1f3f49', { dado: '#275762', tall })
    + R(330, 36, 160, 96, '#e9e4d0') + R(326, 32, 168, 5, '#16343c') + C(410, 84, 32, 'none', 'stroke="#16343c" stroke-width="4"') + S('M410 52V116M378 84H442', '#16343c', 3) + S('M437 60L462 44M437 60l4 -13M437 60l12 -1', '#a8001c', 4)
    + R(66, 46, 92, 44, '#183c45') + many(4, (i) => R(73, 53 + i * 9, 78, 4, '#0c1f25'))
    + lamp(280, h, { len: 40, r: 30, c: '#16343c' })
    + `<g class="v-who" data-at="0">${man(96, h - 14, { h: tall, coat: '#20262b', s: 4, hr: 3, sit: true, a: 62 })}</g>`
    + `<g class="v-who" data-at="1">${man(206, h - 18, { h: tall, coat: '#f6efe0', open: '#16343c', s: 1, hair: 'bald', hr: 3, a: 40, sit: true })}</g>`
    + `<g class="v-who" data-at="2">${man(362, h - 18, { h: tall, f: -1, coat: '#c98a2e', s: 2, hr: 0, hair: 'curly', sit: true, a: 100 })}</g>`
    + `<g class="v-who" data-at="3">${man(476, h - 12, { h: tall * 1.04, f: -1, coat: '#a8001c', s: 0, hr: 1, hair: 'bob', a: 96, b: 20 })}</g>`
    + P(`M72 ${h - 72}H${w - 88}L${w - 62} ${h - 50}H46z`, '#14181a') + R(46, h - 50, w - 108, 10, '#07090a') + R(96, h - 40, 16, 40, '#07090a') + R(w - 142, h - 40, 16, 40, '#07090a')
    + paper(150, h - 68, 44, 10, 0) + paper(250, h - 66, 44, 10, 0) + R(350, h - 78, 11, 13, '#f6efe0', 1), 'v-room')
}

/** The office of Charles Gears, a week after: the papers he has read, and the ones he has not. */
export const gears = (): string => {
  const w = 560, h = 320, tall = 132
  const pile = (x: number, n: number, seed: number) => many(n, (i) => paper(x + ((i * 7 + seed * 5) % 9) - 4, h - 18 - (i + 1) * 8, 58, 7, ((i * 5 + seed) % 5) - 2, i % 5 === 3 ? '#e9d9b0' : '#fdf6e4'))
  return svg(w, h, box(w, h, '#4b5a63', '#2b353b', { dado: '#414f57', tall })
    + R(40, 30, 74, 96, '#22303a') + many(3, (i) => R(46, 38 + i * 29, 62, 23, ['#6d8792', '#5c7681', '#7f98a2'][i]))
    + pile(430, 25, 2) + pile(490, 29, 7) + pile(372, 17, 4) + pile(20, 21, 5) + pile(76, 12, 9)
    + lamp(262, h, { len: 34, r: 24, c: '#a8001c' })
    + man(232, h - 14, { h: tall, coat: '#f6efe0', open: '#16343c', s: 1, hair: 'bald', hr: 3, a: 74, sit: true, hold: paper(-9, -22, 25, 32, 4) })
    + table(166, h - 84, 178, '#6b4423', h) + paper(178, h - 93, 32, 9, -2) + paper(292, h - 96, 36, 12, 3) + R(330, h - 97, 9, 13, '#a8001c', 1)
    + paper(140, h - 20, 30, 12, 8) + paper(330, h - 19, 28, 11, -6), 'v-room')
}

/** The digging of it: a cave with its lamps, and the machines already small. */
export const dig = (): string => {
  const w = 560, h = 360, Y = '#d99a2b'
  const digger = (x: number, y: number, s: number, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${R(-34, -14, 70, 14, '#15191a', 7)}${many(5, (i) => C(-26 + i * 13, -7, 4, '#3c4443'))}${R(-26, -40, 50, 26, Y, 3)}${R(-2, -62, 24, 24, dk(Y, 0.12), 2)}${R(2, -58, 16, 14, '#bfe0d8')}${S('M20 -36L58 -78L88 -44', Y, 9)}${S('M20 -36L58 -78', dk(Y, 0.25), 3)}${P('M80 -46h18l4 24q-14 8 -26 -2z', '#4b4a44')}</g>`
  return svg(w, h, P(`M10 ${h}Q-4 210 46 140 74 56 176 44 260 8 350 34 470 36 508 128 566 210 548 ${h}z`, '#25393a') + P(`M52 ${h}Q46 220 96 166 128 92 214 88 290 58 360 82 452 90 470 170 512 240 500 ${h}z`, '#385251') + P(`M110 ${h}Q108 250 160 206 196 150 280 146 372 144 398 206 440 250 436 ${h}z`, '#56736e')
    + strip(236, 96, h, '#e9fff6') + many(3, (i) => S(`M${150 + i * 124} 58V${90 + (i % 2) * 14}`, '#121b1b', 2) + P(`M${138 + i * 124} ${100 + (i % 2) * 14}q12 -20 24 0z`, '#f58a1f') + P(`M${140 + i * 124} ${100 + (i % 2) * 14}L${100 + i * 124} ${h}h104L${160 + i * 124} ${100 + (i % 2) * 14}z`, '#fff3c9', '', 0, 'opacity=".1"'))
    + P(`M0 ${h}L20 ${h - 44}Q150 ${h - 70} 280 ${h - 48}T548 ${h - 50}L560 ${h}z`, '#1a2a2a') + digger(178, h - 54, 1.15) + digger(432, h - 50, 0.9, -1)
    + P(`M262 ${h - 48}q18 -36 42 -26 22 -14 34 26z`, '#5a4a3d') + man(92, h - 44, { h: 58, hat: 'hard', coat: '#e2691f', s: 0, a: 120 }) + man(334, h - 40, { h: 60, hat: 'hard', coat: '#e2691f', s: 2, f: -1, a: 60 }) + man(520, h - 42, { h: 56, hat: 'hard', coat: '#e2691f', s: 4, f: -1, a: 14 }), 'v-room is-cave')
}

/** One line between two kinds of earth. */
export const seam = (c: string, seed: number) => `<svg class="v-seam" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">${P(`M0 60V${20 + seed * 4}${many(12, (i) => `Q${i * 100 + 50} ${((i * 37 + seed * 53) % 44)} ${(i + 1) * 100} ${16 + ((i * 29 + seed * 31) % 26)}`)}V60z`, c)}</svg>`
export const stones = (seed: number, c: string) => svg(400, 300, many(9, (i) => { const x = (i * 97 + seed * 61) % 360, y = (i * 71 + seed * 37) % 270, r = 8 + ((i * 13 + seed) % 16); return P(`M${x} ${y + r}l${r * 0.6} -${r}h${r}l${r * 0.8} ${r * 0.7}-${r * 0.5} ${r * 0.8}h-${r * 1.4}z`, c) }), 'v-stones')
/** What goes down to the hall, beside the lift: the first things that are not ours. 720 by 1400, the shaft at the left edge. */
export const hoses = (): string => svg(720, 1400, [['M620 -40C600 240 700 420 560 640S420 1040 470 1440', '#070c0c', 46], ['M430 -40C460 200 300 380 350 640S230 1080 280 1440', '#22302f', 34], ['M560 -40C520 260 640 460 480 700S330 1080 372 1440', '#a8001c', 20], ['M250 -40C220 260 330 460 210 720S110 1120 130 1440', '#070c0c', 26], ['M330 -40C300 240 420 500 270 760S150 1140 190 1440', '#22302f', 14]].map(([d, c, w]) => S(d as string, c as string, w as number)).join('')
  + many(6, (i) => R(90 + ((i * 97) % 60), 150 + i * 210, 560 - i * 40, 22, '#2b3b3a', 3) + C(112 + ((i * 97) % 60), 161 + i * 210, 5, '#0c1413') + C(626 + ((i * 97) % 60) - i * 40, 161 + i * 210, 5, '#0c1413')), 'v-hoses', ' preserveAspectRatio="none"')
