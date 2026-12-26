// SCP-1296: everything drawn, as a cheap two-colour leaflet would print it: flat ink, one line around things, and a red
// that never lands where it should. Strings of SVG, no ids except the closet's door.
import type { Word } from './scp1296-herd'

export const INK = '#23262c'
export const YEL = '#f6dc4a'
export const PALE = '#fdf3c0'
export const BLU = '#6fa6c6'
export const RED = '#dc4a33'
export const GRASS = '#a9c05c'
const n = (v: number) => Math.round(v * 10) / 10
const P = (d: string, f = 'none', s = '', w = 0, more = '') => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${more ? ` ${more}` : ''}/>`
const R = (x: number, y: number, w: number, h: number, f: string, r = 0, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" fill="${f}"${r ? ` rx="${r}"` : ''}${more ? ` ${more}` : ''}/>`
const C = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${more ? ` ${more}` : ''}/>`
const E = (x: number, y: number, a: number, b: number, f: string, more = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${more ? ` ${more}` : ''}/>`
const S = (d: string, s = INK, w = 3, more = '') => P(d, 'none', s, w, more)
const at = (x: number, y: number, s: string, k = 1, more = '') => `<g transform="translate(${n(x)} ${n(y)})${k === 1 ? '' : ` scale(${n(k * 100) / 100})`}"${more ? ` ${more}` : ''}>${s}</g>`
const many = (k: number, f: (i: number) => string) => Array.from({ length: Math.max(0, Math.floor(k)) }, (_, i) => f(i)).join('')
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v) }

/** A closed curl of wool. */
const wool = (cx: number, cy: number, rx: number, ry: number, k: number, turn = 0) => {
  const pt = (i: number) => [cx + Math.cos(turn + (i / k) * Math.PI * 2) * rx, cy + Math.sin(turn + (i / k) * Math.PI * 2) * ry]
  let d = `M${pt(0).map(n).join(' ')}`
  for (let i = 1; i <= k; i++) {
    const [a, b] = [pt(i - 1), pt(i)]
    const r = n(Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.56)
    d += `A${r} ${r} 0 0 1 ${n(b[0])} ${n(b[1])}`
  }
  return d + 'z'
}
const COATS = ['#a9aeb0', '#f6ecd4', '#d9a066', '#fffaf0', '#99694a', '#c9bfb0', '#6b5850']
const coat = (s: number) => COATS[s ? 1 + (s % 6) : 0]

export interface Look { w?: readonly Word[]; s?: number }
/** The neck and the head turn around this point. */
export const NECK = '32px -88px'
const EAR = (x: number, back: boolean) => (back ? `M${x} -158Q${x - 20} -162 ${x - 24} -154Q${x - 14} -149 ${x + 2} -152z` : `M${x} -160Q${x - 8} -182 ${x + 3} -187Q${x + 11} -175 ${x + 8} -161z`)

/** One llama, facing right, feet on y = 0. About 150 wide and 187 tall. */
export function llama({ w = [], s = 0 }: Look): string {
  const has = (k: Word) => w.includes(k)
  if (has('fast')) return dust(has('blue') ? BLU : '#fffaf0')
  const own = coat(s)
  const f = has('robot') ? '#b9c6cb' : has('blue') ? BLU : own
  const bot = has('robot')
  const fake = has('alpaca') && !bot
  const mad = has('grumpy')
  const legs = [-37, -22, 20, 34]
  const leg = (x: number) => `M${x - 6} -48h12v46h-12z`
  const body = bot ? 'M-52 -88q0 -12 12 -12H36q12 0 12 12v30q0 12 -12 12H-40q-12 0 -12 -12z' : wool(-3, -70, fake ? 52 : 47, fake ? 32 : 27, fake ? 9 : 13) + wool(-50, -80, 9, 9, 6)
  const neck = bot ? [0, 1, 2, 3].map((i) => `M${26 + i * 4} ${-96 - i * 13}h24v-12h-24z`).join('') : [[36, -92, 16], [40, -108, 14], [44, -123, 13], [48, -138, 13]].map(([a, b, r]) => wool(a, b, fake && b < -100 ? r + 3 : r, r, 7)).join('')
  const head = bot ? 'M38 -166h34v28h-34zM70 -158h18v18h-18z' : `M36 -150a19 14 0 1 1 38 0a19 14 0 1 1 -38 0zM60 -145a13 9.500 0 1 1 26 0a13 9.500 0 1 1 -26 0z${wool(50, -163, 9, 7, 6)}`
  const ears = bot ? 'M44 -166l3 -15 6 15zM56 -166l3 -15 6 15z' : EAR(42, mad) + EAR(54, mad)
  const all = legs.map(leg).join('') + body
  const up = neck + head + ears
  const N = (c: string) => `<g class="lh-neck">${c}</g>`
  // ------------------------------- what the order asked for
  const tie = has('elegant') ? P('M37 -128l24 -3 1 8 -24 3z', RED, INK, 2.2) + P('M45 -121l9 -1 9 32 -8 12 -11 -10z', RED, INK, 2.2) + S('M48 -108l11 -3M49 -98l13 -3', '#fff6dc', 2.4) : ''
  const lens = has('lawyer') ? C(60, -152, 8, '#fffdf2', `stroke="${INK}" stroke-width="2.6"`) + C(77, -152, 6.5, '#fffdf2', `stroke="${INK}" stroke-width="2.6"`) + S('M52 -153L40 -157M68 -152h3', INK, 2.6) + C(62, -151, 2.6, INK) + C(78, -151, 2.2, INK) + (mad ? S('M50 -165l14 5', INK, 3.6) : '') : ''
  const bag = has('lawyer') ? S('M-26 -96Q-4 -112 22 -96', INK, 3.4) + P('M-26 -84H14V-54H-26z', '#8c4f2c', INK, 2.6) + S('M-14 -84v-7h16v7M-26 -71H14', INK, 2.6) + R(-9, -75, 6, 7, YEL) + P('M-20 -84l2 -9 12 2 0 7z', '#fffdf2', INK, 1.6) : ''
  // a halter: a band round the muzzle, a strap under the cheek and up behind the ears, and the rope from the ring at the jaw. The eye stays free
  const rope = S('M72 -155Q68 -145 71 -136M70 -141Q55 -132 42 -141Q36 -151 41 -163', RED, 3.2) + C(70, -138, 3.4, RED) + S('M70 -136Q82 -108 74 -84Q66 -62 82 -48', RED, 3)
  if (has('invisible')) {
    return E(6, 0, 40, 5, INK, 'opacity=".13"') + bag + `<g class="lh-neck">${E(74, -147, 13, 11, 'none', `stroke="${RED}" stroke-width="3.6"`)}${rope}${P('M60 -142l10 -4 2 9 -9 3z', RED, INK, 1.6)}${tie}${lens}</g>`
  }
  const knit = (d: string, c: string) => P(d, 'none', c, 2.2)
  const over = (bot ? S('M-28 -100v54M22 -100v54', '#7e8f96', 2) + many(6, (i) => C(-44 + i * 17, -52, 1.8, INK)) + R(-20, -88, 32, 20, PALE, 2, `stroke="${INK}" stroke-width="2"`) + C(-12, -78, 3, RED) + C(-3, -78, 3, YEL) + S('M5 -84v12', INK, 2) + many(4, (i) => C(legs[i], -24, 4, '#7e8f96', `stroke="${INK}" stroke-width="2"`)) : '')
    + (fake ? knit(many(4, (r) => many(8, (c) => `M${-46 + c * 11} ${-92 + r * 12}l5.500 6 5.500 -6`)), '#c9a877') + P('M-56 -99l-36 -11 -5 15 36 11z', '#fffdf2', INK, 2) + `<g transform="translate(-90 -98.500) rotate(17)"><text class="lh-lab" font-family="Sofia Sans Extra Condensed, Arial Narrow, sans-serif" font-weight="900" font-size="11" fill="${INK}">ALPACA</text></g>` : '')
    + (has('blue') && !bot ? P('M-40 -48q2 10 5 0M-10 -44q3 14 6 0M16 -47q2 9 5 0', BLU, BLU, 5) + S('M-30 -86q10 -8 22 -4M4 -92q10 -3 18 4', '#a9cfe2', 4) : '')
    + (has('used') ? P('M-36 -84l22 -4 3 20 -22 4z', '#e9b44c', INK, 2) + S('M-38 -78l6 -1M-26 -89l1 6M-13 -78l-6 1M-24 -62l-1 -6', INK, 2) + P('M6 -70l18 3 -3 17 -18 -3z', '#c96f5a', INK, 2) : '')
    + (!w.length && s % 3 === 1 ? P(wool(-16, -76, 14, 10, 7), coat(s + 2)) : '')
    + bag
  const face = bot
    ? C(58, -153, 5.5, YEL, `stroke="${INK}" stroke-width="2.4"`) + C(59, -153, 2, INK) + S('M74 -146h12M74 -142h12', INK, 1.8) + S('M54 -181v-14', INK, 2.6) + C(54, -198, 4.5, RED, `stroke="${INK}" stroke-width="2"`)
    : `<g class="lh-jaw">${E(74, -139, 9, 4.5, f)}${S('M66 -140Q76 -134 83 -141', INK, 2.2)}</g>` + S('M80 -149l3 1', INK, 2.4) + (lens ? '' : C(60, -151, 3.4, INK) + S(mad ? 'M53 -160l14 6' : 'M54 -156h12', INK, 3.2) + S('M55 -146q5 3 10 0', INK, 1.4))
  const cap = fake ? P('M34 -152Q34 -176 52 -177Q71 -176 70 -157Q52 -164 34 -152z', '#ead2a4', INK, 2.6) + knit('M42 -163l4 5 4 -5M52 -167l4 5 4 -5', '#b98f58') + P(wool(52, -181, 8, 7, 6), RED, INK, 2) : ''
  const F = fake ? '#ead2a4' : f
  const skin = own
  return E(4, 1, 52, 6, INK, 'opacity=".16"')
    // the red plate, out of register
    + `<g transform="translate(4 -3)" fill="${RED}" opacity=".75">${P(all, RED)}${N(P(up, RED))}</g>`
    + `<g>${P(all, INK, INK, 6)}${N(P(up, INK, INK, 6))}</g>`
    + P(legs.map(leg).join(''), skin) + many(4, (i) => R(legs[i] - 6, -8, 12, 7, INK)) + P(body, F) + over
    + N(P(neck, F) + P(ears, bot ? RED : skin) + P(head, bot ? f : fake || !has('blue') ? skin : f) + (fake ? knit('M32 -96l5 5 5 -5M37 -110l5 5 5 -5M42 -124l5 5 5 -5', '#c9a877') : '') + face + cap + (has('used') ? P('M38 -166l-14 3 2 11 14 -3z', YEL, INK, 2) + S('M27 -160l9 5M28 -154l8 -7', INK, 1.6) : '') + rope + tie + (bot ? '' : lens))
}
/** Where a fast one was. */
const dust = (c: string) => E(0, 1, 60, 5, INK, 'opacity=".12"')
  + `<g class="lh-dust">${[[-54, -14, 17], [-26, -24, 23], [6, -18, 20], [34, -10, 12]].map(([a, b, r]) => P(wool(a, b, r, r * 0.8, 7), c, INK, 3)).join('')}</g>` + S('M56 -20h42M50 -46h66M62 -72h38', INK, 4) + S('M-70 -58h26M-60 -76h34', INK, 3) + S('M44 -4q16 -12 30 -2t26 -4', RED, 3)
/** Neck and head only, out of a window; the neck starts at 0, 0. */
const bust = (s: number, k: number, i: number) => {
  const f = coat(s)
  const up = [[36, -92, 16], [40, -108, 14], [44, -123, 13], [48, -138, 13]].map(([a, b, r]) => wool(a, b, r, r, 7)).join('') + `M36 -150a19 14 0 1 1 38 0a19 14 0 1 1 -38 0zM60 -145a13 9.500 0 1 1 26 0a13 9.500 0 1 1 -26 0z` + wool(50, -163, 9, 7, 6)
  const ears = EAR(42, i % 5 === 3) + EAR(54, i % 5 === 3)
  return `<g transform="scale(${-k} ${k}) translate(-36 84)"><g class="lh-nod" style="--i:${i}">${P(up + ears, INK, INK, 6)}${P(ears, f)}${P(up, f)}<g class="lh-jaw">${E(74, -139, 9, 4.500, f)}${S('M66 -140Q76 -134 83 -141', INK, 2.2)}</g>${S('M80 -149l3 1', INK, 2.4)}${C(60, -151, 3.4, INK)}${S(i % 3 === 1 ? 'M53 -159l14 5' : 'M54 -156h12', INK, 3.2)}</g></g>`
}
/** Lying on the roof, legs folded under. */
const loaf = (s: number, i: number) => P(wool(0, -16, 27, 16, 11), INK, INK, 5) + P(wool(0, -16, 27, 16, 11), coat(s)) + at(-17, -20, bust(s, 0.56, i))

const HAIR = ['#c9c4bb', '#5a3422', '#2b2523', '#a33a22']
/** The driver at the wheel, from the waist up, at 0, 0 of the window sill. One orange vest and one pen, always. */
const driver = (d: number) => {
  const skin = ['#e8b996', '#8d5a3b', '#f0cba8', '#c98a62'][d]
  const h = HAIR[d]
  return P('M-19 6Q-20 -14 -8 -16H9Q20 -14 20 6z', '#f08a2c', INK, 3) + S('M-6 -15L-3 4M8 -15L6 4', '#fff6dc', 2.4)
    + (d === 3 ? P('M-13 -22Q-19 -46 0 -48Q20 -46 16 -10Q8 -8 6 -20z', h, INK, 2.6) : '') + C(0, -28, 13, skin, `stroke="${INK}" stroke-width="3"`)
    + (d === 0 ? P(wool(3, -38, 15, 9, 8), h, INK, 2.6) + C(-7, -28, 5, '#fffdf2', `stroke="${INK}" stroke-width="2"`) + C(-7, -28, 1.6, INK) : '')
    + (d === 1 ? P('M-13 -32Q-12 -44 1 -44Q14 -43 14 -30z', RED, INK, 2.6) + S('M12 -32h13', INK, 4) + C(-6, -27, 2, INK) : '')
    + (d === 2 ? P('M-13 -25Q-13 -9 1 -9Q14 -12 13 -28Q2 -20 -13 -25z', h, INK, 2) + P('M-14 -33h15v5q-7 5 -14 0z', INK) : '')
    + (d === 3 ? P('M-13 -33Q-10 -46 3 -45Q14 -42 14 -31Q2 -38 -13 -33z', '#3f8f86', INK, 2.6) + C(-6, -28, 2, INK) + S('M-9 -21q3 2 6 0', RED, 2.6) : '')
    + S(d === 2 ? 'M7 -36l12 -6' : 'M5 -32l14 -6', YEL, 3.4) + S('M-10 -21h3', INK, 1.8)
}
/** The car, facing left, wheels on y = 0, 360 wide; the necks reach about -215. */
export function car(o: { d: number; n: number; brand: string; ad: string; /** 1: the grey one is in the back. 2: she got off. */ grey?: 0 | 1 | 2 }): string {
  const shell = 'M8 -34Q4 -60 28 -67L104 -76L138 -119Q144 -127 158 -127H246Q258 -127 266 -117L292 -78L340 -71Q354 -67 354 -46L352 -24H10z'
  const spots: ((i: number) => string)[] = [
    (i) => at(262, -80, bust(i * 5 + 2, 0.62, i)), (i) => at(196, -132, loaf(i * 3 + 1, i)), (i) => at(228, -80, bust(i * 7 + 1, 0.6, i)), (i) => at(326, -72, bust(o.grey ? 0 : i * 5 + 4, 0.58, i)),
    (i) => at(246, -132, loaf(i * 3 + 2, i)), (i) => at(196, -80, bust(i * 4 + 3, 0.5, i)), (i) => at(302, -74, bust(i * 9 + 3, 0.5, i)), (i) => at(158, -132, loaf(i * 5, i)),
  ]
  const put = (k: number[]) => k.filter((i) => i < o.n && !(i === 3 && o.grey === 2)).map((i) => spots[i](i)).join('')
  const wheel = (x: number) => C(x, -23, 23, INK) + C(x, -23, 12, '#cfd6d8') + C(x, -23, 4, INK) + `<g class="lh-whl" style="transform-origin:${x}px -23px">${S(`M${x - 9} -23h18M${x} -32v18`, '#7c868b', 2.4)}</g>`
  return E(182, 1, 186, 9, INK, 'opacity=".2"') + put([3, 6])
    + P(shell, RED, '', 0, 'transform="translate(6 -4)" opacity=".75"') + P(shell, BLU, INK, 5)
    + S('M30 -58H120M250 -58H340', '#a9cfe2', 5) + P('M112 -79L143 -114H196V-79z', '#dfeef0', INK, 3.5) + P('M204 -79V-114H248Q254 -114 258 -108L280 -79z', '#3a4650', INK, 3.5)
    + at(160, -79, driver(o.d)) + P('M108 -79H290V-68H104z', BLU) + S('M106 -78H288', INK, 3.5)
    + S('M144 -132H266M150 -127v-5M206 -127v-5M260 -127v-5', INK, 4) + put([7, 1, 4]) + put([5, 2, 0])
    + S('M200 -76V-26M108 -72L104 -26', INK, 2.4) + S('M182 -62h11M268 -62h11', INK, 4)
    + `<g font-family="Sofia Sans Extra Condensed, Arial Narrow, Arial, sans-serif" font-weight="900" text-anchor="middle"><text x="181" y="-41" font-size="25" fill="${INK}" textLength="140" lengthAdjust="spacingAndGlyphs">${o.brand}</text><text x="181" y="-27" font-size="13" fill="#fffbe6" textLength="136" lengthAdjust="spacingAndGlyphs">${o.ad}</text></g>`
    // the name of the maker, which is not its maker's
    + `<g transform="translate(330 -50) rotate(-7)">${R(-15, -6, 30, 12, '#fffdf2', 0, `stroke="${INK}" stroke-width="1.8"`)}${S('M-10 0h20', INK, 3, 'stroke-dasharray="4 4"')}${P('M-20 -8l9 3 -2 5 -9 -3zM12 3l9 3 -2 5 -9 -3z', '#ead9a0')}</g>`
    + C(19, -52, 9, PALE, `stroke="${INK}" stroke-width="3"`) + R(2, -36, 24, 8, '#cfd6d8', 3, `stroke="${INK}" stroke-width="2.4"`) + R(338, -36, 22, 8, '#cfd6d8', 3, `stroke="${INK}" stroke-width="2.4"`) + R(349, -58, 6, 12, RED, 1) + wheel(70) + wheel(292)
}

/** The telephone of the booth. `off`: the receiver is up, its mouth towards the leaflet. */
export const phone = (off: boolean) => `<svg viewBox="0 0 230 190" style="overflow:visible" aria-hidden="true">${E(108, 176, 92, 9, INK, 'opacity=".25"')}<g transform="translate(6 -4)" opacity=".7">${P('M30 172L48 98Q52 88 64 88H152Q164 88 168 98L186 172z', RED)}</g>${P('M30 172L48 98Q52 88 64 88H152Q164 88 168 98L186 172z', YEL, INK, 5)}${C(108, 132, 31, '#fffdf2', `stroke="${INK}" stroke-width="4"`)}${many(10, (i) => C(108 + Math.cos(0.7 + i * 0.52) * 21, 132 + Math.sin(0.7 + i * 0.52) * 21, 4.4, INK))}${C(108, 132, 8, RED, `stroke="${INK}" stroke-width="3"`)}${P('M58 88V74h18v14M140 88V74h18v14', YEL, INK, 4.5)}${off
  ? `<path d="M178 150C214 176 226 140 206 112S176 88 184 74" fill="none" stroke="${INK}" stroke-width="4.500" stroke-dasharray="6 4"/><g class="lh-rec"><g transform="translate(110 40) rotate(-14)">${hand}</g></g>`
  : `<path d="M42 150C14 160 8 120 24 96S30 70 36 62" fill="none" stroke="${INK}" stroke-width="4.500" stroke-dasharray="6 4"/><g class="lh-rec"><g transform="translate(108 62)">${hand}</g></g>`}</svg>`
const hand = P('M-84 -20Q-84 -28 -74 -28H74Q84 -28 84 -20V4Q84 14 72 14H54Q44 14 44 4V0Q0 -14 -44 0V4Q-44 14 -54 14H-72Q-84 14 -84 4z', YEL, INK, 5) + many(3, (i) => C(-72 + i * 8, 5, 1.8, INK) + C(56 + i * 8, 5, 1.8, INK))

// ------------------------------------------------------------------ places
/** What the salesman's car can reach. `g` is the line where the wheels stand. */
export type Place = 'booth' | 'roof' | 'base' | 'closet'
const cloud = (x: number, y: number, k = 1) => at(x, y, P('M-46 0Q-48 -18 -28 -18Q-22 -36 0 -30Q20 -38 28 -20Q48 -20 46 0z', '#fffdf2'), k)
const trees = (w: number, y: number, r: number, c: string) => many(w / (r * 1.3) + 2, (i) => C(i * r * 1.3, y + rnd(i + 3) * r * 0.5, r * (0.8 + rnd(i) * 0.4), c))
const fence = (w: number, y: number, h: number, from = 0) => many((w - from) / 74 + 1, (i) => R(from + i * 74, y - h, 9, h, '#fffaf0', 1, `stroke="${INK}" stroke-width="2.4"`)) + [0.8, 0.42].map((k) => R(from, y - h * k, w - from, 8, '#fffaf0', 0, `stroke="${INK}" stroke-width="2.4"`)).join('')

/** The booth from outside, seen by whoever waits beside it. */
const lot = (w: number, h: number, g: number) => {
  const far = g - Math.min(150, h * 0.2)
  const bw = Math.min(190, w * 0.3)
  return R(0, 0, w, far, YEL) + cloud(w * 0.7, h * 0.2) + cloud(w * 0.34, h * 0.13, 0.7) + trees(w, far - 6, 38, '#7f9c46') + R(0, far, w, h, GRASS) + fence(w, far + 40, 44)
    + R(0, far + 40, w, h, '#8d979c') + many(w / 210 + 2, (i) => P(`M${i * 210 - 40} ${far + 52}h9L${i * 210 - 78} ${g + 46}h-14z`, PALE)) + R(0, g + 62, w, 8, PALE, 0, 'opacity=".5"')
    + (w > 760 ? R(w * 0.04, g - 190, bw, 196, '#fffaf0', 0, `stroke="${INK}" stroke-width="5"`) + R(w * 0.04 - 12, g - 204, bw + 24, 18, RED, 0, `stroke="${INK}" stroke-width="4"`) + R(w * 0.04 + 18, g - 164, bw - 36, 70, '#dfeef0', 0, `stroke="${INK}" stroke-width="4"`) + R(w * 0.04 + 12, g - 94, bw - 24, 9, INK) : '')
}
const roof = (w: number, h: number, g: number) => {
  const p = g - Math.min(86, h * 0.12)
  return R(0, 0, w, h, '#f9e67a') + cloud(w * 0.2, h * 0.2, 1.2) + cloud(w * 0.78, h * 0.14) + trees(w, p - 4, 26, '#7f9c46') + trees(w * 0.4, p + 6, 34, '#93ad4f')
    + R(0, p, w, 22, '#fffaf0', 0, `stroke="${INK}" stroke-width="4"`) + R(0, p + 20, w, h, '#b7bdb9') + many(60, (i) => R(rnd(i) * w, p + 34 + rnd(i + 80) * (h - p), 9, 3, '#8f9896'))
    // a water tank, an aerial, and no way up here for a car
    + at(w > 760 ? w * 0.13 : w * 0.14, p + 26, S('M-34 0V-34M34 0V-34M0 4V-34', INK, 7) + P('M-44 -34H44V-104H-44z', BLU, INK, 5) + P('M-50 -104H50L0 -128z', RED, INK, 5) + S('M-44 -58H44M-44 -80H44', '#4f86a6', 4), w > 760 ? 1.25 : 0.7)
    + at(w * 0.9, p + 24, S('M0 0V-150M-28 -128H28M-22 -112H22M-16 -96H16M0 -150l-34 150M0 -150l34 150', INK, 4) + C(0, -154, 5, RED), w > 760 ? 1.2 : 0.8) + R(w * 0.7, p - 10, 54, 46, '#dfe5df', 0, `stroke="${INK}" stroke-width="4"`) + S(`M${w * 0.7 + 10} ${p + 4}h34M${w * 0.7 + 10} ${p + 14}h34`, INK, 4)
}
const base = (w: number, h: number, g: number, L: string) => {
  const c = Math.max(70, h * 0.1)
  const f = g - Math.min(60, h * 0.08)
  const u = Math.max(116, w / 9)
  return R(0, 0, w, h, '#d9c9a2') + R(0, 0, w, c, '#b7a57c') + many(w / u + 1, (i) => {
    const rows = 4
    const rh = (f - c - 14) / rows
    return R(i * u + 6, c + 10, u - 12, f - c - 6, '#8d979c') + many(rows, (r) => R(i * u + 6, c + 10 + (r + 1) * rh - 5, u - 12, 6, INK) + many(3, (b) => (rnd(i * 13 + r * 5 + b) > 0.16 ? R(i * u + 11 + (b * (u - 20)) / 3, c + 10 + (r + 1) * rh - 5 - rh * (0.5 + rnd(i + r + b) * 0.28), (u - 20) / 3 - 4, rh * (0.5 + rnd(i + r + b) * 0.28), ['#c99a5f', '#e4c48c', '#b5834c', BLU][Math.floor(rnd(i * 7 + r + b * 3) * 4)], 0, `stroke="${INK}" stroke-width="2.4"`) : ''))) + S(`M${i * u + 6} ${c + 10}V${f}M${i * u + u - 6} ${c + 10}V${f}`, INK, 5)
  }) + R(0, f, w, h, '#a39a86') + R(0, f, w, 5, INK) + S(`M0 ${c * 0.62}H${w}`, INK, 13) + S(`M0 ${c * 0.62}H${w}`, RED, 7)
    + many(w / 420 + 1, (i) => S(`M${200 + i * 420 - (w < 760 ? 5 : 0)} 0V${c + 6}`, INK, 3.500) + P(`M${170 + i * 420 - (w < 760 ? 5 : 0)} ${c + 24}l14 -20h32l14 20z`, YEL, INK, 4))
    // the only door, and what it measures
    + (w > 760 ? R(w * 0.03, f - 176, 84, 178, '#fffaf0', 0, `stroke="${INK}" stroke-width="5"`) + C(w * 0.03 + 72, f - 84, 5, INK) + `<g transform="translate(${n(w * 0.03 + 42)} ${n(f - 122)})">${R(-33, -17, 66, 28, YEL, 0, `stroke="${INK}" stroke-width="2.5"`)}<text y="3" text-anchor="middle" font-family="Sofia Sans Extra Condensed" font-weight="800" font-size="17" fill="${INK}">${L}</text></g>` : '')
}
/** Everything but the door, which opens: brooms, a bucket, a shelf, and nowhere to turn round. */
export const doorBox = (w: number, h: number, g: number) => {
  const dw = Math.min(w > 760 ? 430 : 270, w * 0.7)
  const top = Math.max(150, h * 0.17)
  return { x: w > 760 ? w * 0.54 - dw / 2 : (w - dw) / 2, y: top, w: dw, h: g + 10 - top }
}
const closet = (w: number, h: number, g: number) => {
  const d = doorBox(w, h, g)
  const broom = (x: number, t: number, c: string) => `<g transform="translate(${n(x)} ${n(g)}) rotate(${t})">${S('M0 -24V-250', INK, 11)}${S('M0 -24V-250', '#d9a066', 6)}${P('M-20 -34H20L28 6H-28z', c, INK, 4)}${S('M-12 -20L-16 4M0 -20V4M12 -20L16 4', INK, 2.500)}</g>`
  return R(0, 0, w, h, '#c7d6cf') + R(0, g + 10, w, h, '#8f7a63') + R(0, g + 4, w, 9, INK) + many(w / 90 + 1, (i) => S(`M${i * 90} ${g + 14}L${i * 90 - 60} ${h}`, '#786450', 3))
    + (w > 760 ? R(0, h * 0.32, d.x - 60, 14, '#d9a066', 0, `stroke="${INK}" stroke-width="4"`) + many(5, (i) => R(24 + i * ((d.x - 120) / 5), h * 0.32 - 62 + (i % 3) * 10, 40, 62 - (i % 3) * 10, [RED, BLU, '#fffaf0', YEL, '#7f9c46'][i], 4, `stroke="${INK}" stroke-width="4"`)) : '')
    + broom(d.x - (w > 760 ? 120 : 26), -7, YEL) + (w > 760 ? broom(d.x - 230, 5, RED) : '') + at(d.x + d.w + (w > 760 ? 120 : 26), g + 8, P('M-36 -56H36L28 0H-28z', BLU, INK, 5) + S('M-34 -56Q0 -110 34 -56', INK, 4) + S('M6 -56L26 -210', INK, 10) + S('M6 -56L26 -210', '#d9a066', 5), w > 760 ? 1.2 : 0.8)
    + R(d.x - 18, d.y - 18, d.w + 36, d.h + 18, '#fffaf0', 0, `stroke="${INK}" stroke-width="5"`)
}
export const scene = (p: Place, w: number, h: number, g: number, narrow: string) => (p === 'roof' ? roof(w, h, g) : p === 'base' ? base(w, h, g, narrow) : p === 'closet' ? closet(w, h, g) : lot(w, h, g))

/** The field behind the parking lot. `g`: where the grass begins. */
export const field = (w: number, h: number, g: number, slips: number) => R(0, 0, w, g + 4, YEL) + cloud(w * 0.18, h * 0.17, 1.1) + cloud(w * 0.6, h * 0.12, 0.8) + cloud(w * 0.88, h * 0.22) + E(w * 0.75, g + 40, w * 0.5, 100, '#93ad4f') + trees(w, g - 4, 26, '#7f9c46') + R(0, g + 4, w, h, GRASS)
  + many(70, (i) => S(`M${n(rnd(i) * w)} ${n(g + 30 + rnd(i + 200) * (h - g))}l-4 -11m4 11l1 -13m-1 13l6 -9`, '#7f9c46', 2.6)) + fence(w, g + 34, 56)
  + many(slips, (i) => `<g transform="translate(${n(Math.min(w - 40, 34 + i * Math.min(74, (w - 60) / Math.max(1, slips))))} ${n(g + 2)}) rotate(${(i % 3) * 5 - 5})">${R(-13, -8, 26, 34, '#fffdf2', 0, `stroke="${INK}" stroke-width="2"`)}${S('M-8 0h16M-8 6h12M-8 17q5 -6 8 0t8 -2', INK, 1.8)}${C(0, -7, 3, RED)}</g>`)
/** The biologist, with a clipboard and no patience left. Feet on y = 0, 190 tall, facing left. */
export const vet = E(0, 1, 40, 6, INK, 'opacity=".18"') + P('M-20 -62h16v60h-16zM4 -62h16v60H4z', '#4d5a66', INK, 4) + P('M-26 -6h22v8h-22zM0 -6h22v8H0z', INK) + P('M-28 -48Q-30 -132 -12 -138H14Q30 -132 28 -48z', '#fffdf2', INK, 4) + S('M0 -136V-52', INK, 2.6) + P('M-7 -138h14l-6 22z', BLU, INK, 2) + C(0, -160, 20, '#8d5a3b', `stroke="${INK}" stroke-width="4"`) + P('M-20 -164Q-20 -186 2 -186Q24 -184 20 -156Q12 -172 -20 -164z', INK) + C(-8, -160, 6, '#fffdf2', `stroke="${INK}" stroke-width="2.6"`) + C(-9, -160, 2, INK) + S('M-13 -148h8', INK, 2.6)
  + `<g transform="translate(-34 -104) rotate(-10)">${R(-20, -26, 34, 44, '#d9a066', 2, `stroke="${INK}" stroke-width="3"`)}${R(-16, -20, 26, 34, '#fffdf2')}${S('M-12 -13h18M-12 -6h18M-12 1h11', INK, 2.2)}</g>` + S('M18 -122Q12 -92 -22 -96', INK, 17) + S('M18 -122Q12 -92 -22 -96', '#fffdf2', 10) + C(-24, -97, 7, '#8d5a3b', `stroke="${INK}" stroke-width="3"`)

/** Inside the booth: the wall, the window on the lot and the field, the counter. */
export function booth(w: number, h: number, win: { x: number; y: number; w: number; h: number }, top: number, beasts: string): string {
  const { x, y, w: a, h: b } = win
  const g = y + b * 0.6
  const desk = R(0, top, w, 16, '#e4a763', 0, `stroke="${INK}" stroke-width="4"`) + R(0, top + 16, w, h, '#c98749') + many(w / 240 + 1, (i) => S(`M${i * 240 + 40} ${top + 20}V${h}`, '#a96c35', 4))
  const wall = R(0, 0, w, h, '#cfdcd8') + many(w / 64 + 1, (i) => R(i * 64, 0, 3, h, '#bfcfca'))
  if (b < 40) return wall + desk
  return wall + R(x - 14, y - 14, a + 28, b + 28, '#fffaf0', 0, `stroke="${INK}" stroke-width="5"`)
    + `<svg x="${n(x)}" y="${n(y)}" width="${n(a)}" height="${n(b)}" viewBox="${n(x)} ${n(y)} ${n(a)} ${n(b)}">${R(x, y, a, b, YEL)}${cloud(x + a * 0.24, y + b * 0.24, b / 380)}${cloud(x + a * 0.76, y + b * 0.17, b / 460)}<g transform="translate(${n(x)} 0)">${trees(a, g - 4, b * 0.06, '#7f9c46')}</g>${R(x, g, a, b, GRASS)}${beasts}<g transform="translate(${n(x)} 0)">${fence(a, y + b * 0.8, b * 0.12)}</g>${R(x, y + b * 0.8, a, b, '#8d979c')}${many(a / 120 + 1, (i) => P(`M${n(x + i * 120)} ${n(y + b * 0.83)}h6l-26 ${n(b * 0.2)}h-9z`, PALE))}</svg>`
    + R(x, y, a, b, 'none', 0, `stroke="${INK}" stroke-width="5"`) + S(`M${n(x + a / 2)} ${n(y)}V${n(y + b)}`, INK, 9) + S(`M${n(x + a / 2)} ${n(y)}V${n(y + b)}`, '#fffaf0', 4)
    + desk
}
