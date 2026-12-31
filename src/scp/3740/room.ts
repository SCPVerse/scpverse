// SCP-3740 for the rest of the site: a torch-lit hall inside a concrete cell, and the face on the cover.
import { at, box, C, dk, E, glow, lt, man, many, P, R, S, shade, strip, type Draw } from '../../views/rooms/art'
import { C as Co, E as El, G, O, P as Pa, S as St, X, type Emblem } from '../../ui/cover-ink'
import type { Text } from '../../ui/scp-page'

export const ink3740: [string, string] = ['#2459bb', '#c03a2c']
export const hear3740 = 'fogo'
export const note3740: Text = {
  en: 'Knock. State your title. If you have none, make one up out here.',
  'pt-BR': 'Bata. Diga o seu título. Se não tem título, invente aqui fora.',
}
const flower = (x: number, y: number, r: number, c = '#fff3d2') => many(8, (i) => C(x + Math.cos(i * 0.785) * r * 0.62, y + Math.sin(i * 0.785) * r * 0.62, r * 0.27, c)) + C(x, y, r * 0.3, '#e9a92e')

/** Ashur, small and whole, arms wide open. Feet at x, y; u is one hundredth of his height. */
const ashur = (x: number, y: number, u: number) => {
  const K = '#1d1512'
  const skin = '#f0c7a4'
  const hair = '#211a3d'
  const arm = (s: number) => at(s * 17, -66, S(`M0 0L${s * 17} -7L${s * 25} -27`, dk(skin, 0.06), 10) + S(`M${s * 19.5} -10L${s * 23} -20`, '#e9a92e', 3.500) + C(s * 26, -31, 6, skin) + many(4, (i) => S(`M${s * 26} -32L${s * 26 + (i - 1.5) * 4.6} -40`, skin, 2.600)), 'ht', `--hr:${-s * 7}deg`)
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${u.toFixed(3)})">${E(0, 0, 27, 4, '#0d0806', 'opacity=".3"')}
    ${arm(-1)}${arm(1)}${S('M-8 -20V-3M8 -20V-3', skin, 9)}${R(-15, -5, 13, 5, '#7a4a22', 2)}${R(2, -5, 13, 5, '#7a4a22', 2)}
    ${P('M-20 -72H20L25 -14Q0 -7 -25 -14z', '#2453c4')}${P('M-24.500 -18Q0 -11 24.500 -18L25 -13Q0 -6 -25 -13z', '#e9a92e')}${S('M-18 -72Q2 -50 22 -46', '#e9a92e', 5)}
    ${P('M-25 -70Q-12 -78 -8 -70L-14 -34Q-24 -30 -30 -36z', '#8a4f2a')}${C(-21, -71, 6.5, '#8a4f2a')}${C(-26, -76, 2.600, '#8a4f2a')}${C(-17, -77, 2.600, '#8a4f2a')}
    <g class="ht" style="--hy:-2px;--hr:3deg">${many(5, (i) => C(-13, -96 + i * 6, 4.5, hair) + C(13, -96 + i * 6, 4.5, hair))}${P('M-11.500 -100Q0 -110 11.500 -100V-86H-11.500z', skin)}${P('M-12 -90Q-6 -86 0 -87Q6 -86 12 -90L10.500 -67H-10.500z', hair)}${E(0, -82, 5.4, 4.2, '#4c0f1c')}${R(-4.4, -85.6, 8.800, 2, '#fffaf0')}${S('M-9.500 -90Q-4 -87 0 -89.500Q4 -87 9.500 -90', hair, 2.600)}${E(-5, -94.5, 3.4, 3, '#fffaf0')}${E(5, -94.5, 3.4, 3, '#fffaf0')}${C(-4.6, -94.3, 1.700, K)}${C(5.4, -94.3, 1.700, K)}${S('M-9 -98.500Q-6 -101.500 -2.500 -99.800M9 -98.500Q6 -101.500 2.500 -99.800', hair, 1.900)}${P('M-12 -101Q0 -108 12 -101V-106Q0 -113 -12 -106z', '#e9a92e')}${S('M-9 -108Q-14 -112 -11 -118M9 -108Q14 -112 11 -118', '#e9a92e', 3)}</g></g>`
}
const torch = (x: number, y: number, k: number) => S(`M${x.toFixed(1)} ${y}v${15 * k}`, '#7a4a22', 4 * k) + P(`M${x - 6 * k} ${y}h${12 * k}l${-3 * k} ${6 * k}h${-6 * k}z`, '#e9a92e') + glow(x, y - 8 * k, 24 * k, '#ffb040') + at(x, y, P(`M${-5 * k} 0Q${-7 * k} ${-9 * k} ${-3 * k} ${-13 * k}Q${-2 * k} ${-9 * k} 0 ${-19 * k}Q${7 * k} ${-10 * k} ${5 * k} 0z`, '#f0632a') + P(`M${-2.5 * k} 0Q${-3 * k} ${-6 * k} 0 ${-10 * k}Q${4 * k} ${-5 * k} ${2.5 * k} 0z`, '#ffd36a'), 'a-x', '--x:1.500px;--t:2.600s')

export const room3740: Draw = (w, h) => {
  const u = Math.min(1.05, h / 150)
  const f = h - 9
  const cx = w * (w > 170 ? 0.46 : 0.42)
  const br = h * 0.17
  const wide = w > 170
  return box(w, h, '#8f979b', '#6b5a50')
    // the painted walls stop before the concrete does
    + R(11, br, w - 22, h - 21 - br, '#2459bb') + many(Math.floor((h - 21 - br) / (11 * u)), (r) => many(Math.floor((w - 22) / 34) + 1, (i) => ((i * 7 + r * 5) % 4 === 0 ? R(Math.min(w - 36, 13 + i * 34 + (r % 2) * 14), br + 2 + r * 11 * u, 21, 8 * u, '#3a74d8') : '')))
    + R(11, br, w - 22, 10 * u, '#14335f') + many(Math.floor((w - 30) / 14), (i) => flower(20 + i * 14, br + 5 * u, 4.4 * u)) + strip(w * 0.32, Math.min(46, w * 0.3), h)
    // his chair
    + P(`M${cx - 27 * u} ${f}V${f - 84 * u}Q${cx} ${f - 128 * u} ${cx + 27 * u} ${f - 84 * u}V${f}z`, '#7b2433') + S(`M${cx - 27 * u} ${f}V${f - 84 * u}M${cx + 27 * u} ${f}V${f - 84 * u}`, '#e9a92e', 4 * u)
    + torch(cx - 47 * u, f - 72 * u, u) + torch(cx + 47 * u, f - 72 * u, u)
    // a panel and the cloth that hides the extinguisher
    + (wide ? R(20, br + 18 * u, 26 * u, 35 * u, '#e9a92e') + R(23, br + 21 * u, 20 * u, 29 * u, '#12306e') + man(20 + 13 * u, br + 49 * u, { h: 27 * u, coat: '#fff3d2', legs: '#fff3d2', a: 160, b: 160, s: 1, noshade: true }) + at(w - 40 * u, br + 14 * u, P(`M0 0h${24 * u}v${50 * u}q${-12 * u} ${7 * u} ${-24 * u} 0z`, '#a8283a') + flower(12 * u, 14 * u, 6 * u, '#ffd98a') + flower(12 * u, 32 * u, 6 * u, '#ffd98a'), 'hv') + R(w - 36 * u, f - 34 * u, 13 * u, 30 * u, '#d5342a', 4) + R(w - 32 * u, f - 38 * u, 5 * u, 5 * u, '#3a3f49') : '')
    + shade(cx, f, 34 * u) + ashur(cx, f, 0.92 * u)
    // everything that was loose
    + many(4, (i) => at(cx + (i % 2 ? 1 : -1) * (32 + i * 9) * u, f - (104 - i * 13) * u, `<g transform="rotate(${i * 37 - 40})">${i % 2 ? R(-5 * u, -6.5 * u, 10 * u, 13 * u, '#fffaf0') + S(`M${-3 * u} ${-3 * u}h${6 * u}M${-3 * u} 0h${6 * u}`, '#9aa0b8', 1) : P(`M${-8 * u} ${2 * u}Q0 ${-6 * u} ${9 * u} ${-2 * u}Q0 ${5 * u} ${-8 * u} ${2 * u}z`, '#fff3d2')}</g>`, 'a-x', `--x:${i % 2 ? 9 : -9}px;--t:${3 + i * 0.8}s`))
    // the guard, keeping hold of his helmet
    + (w > 105 ? man(cx + (wide ? 84 : 58) * u, f, { f: -1, coat: '#38414f', legs: '#262d39', s: 0, hr: 0, a: 26, b: 163, h: 74 * u, hold: '' }) + at(cx + (wide ? 85 : 59) * u, f - 66 * u, P(`M${-8 * u} ${3 * u}Q${-8 * u} ${-7 * u} ${-2 * u} ${-11 * u}L0 ${-19 * u}L${2 * u} ${-11 * u}Q${8 * u} ${-7 * u} ${8 * u} ${3 * u}z`, '#d08a3c') + R(-9 * u, 2 * u, 18 * u, 2.6 * u, lt('#e9a92e', 0.1)), 'ht', '--hy:-3px;--hr:9deg') : '')
}

const curl = (x: number, y: number, r: number, a: string, b: string, s = 1) => Co(x, y, r, a) + St(`M${x - s * r * 0.55} ${y + r * 0.2}a${r * 0.55} ${r * 0.55} 0 1 ${s > 0 ? 1 : 0} ${s * r * 0.75} ${r * 0.28}`, b, r * 0.24)
/** The cover: his face in glazed brick, cheeks full, blowing a coin away. */
export const emblem3740: Emblem = ['w', 'l', ({ w, d, l, a, m }) => {
  const lap = '#2459bb'
  const hair = '#211a3d'
  const hi = '#5247a0'
  const gold = '#f2b632'
  const skin = '#f1c4a0'
  return Pa('M0 0h400v600H0z', w) + Pa('M0 0H400V440H0z', lap) + X(18, (r) => St(`M0 ${r * 25}H400`, '#173a94', 3) + X(6, (i) => St(`M${i * 76 + (r % 2) * 38} ${r * 25}v25`, '#173a94', 3)))
    + Pa('M0 0H400V40H0z', d) + X(9, (i) => X(8, (k) => El(24 + i * 44 + Math.cos(k * 0.785) * 8, 20 + Math.sin(k * 0.785) * 8, 5.5, 3, l, k * 45)) + Co(24 + i * 44, 20, 4, gold))
    // hair behind
    + X(7, (i) => curl(64 + i * 2, 170 + i * 27, 24 - i * 0.8, hair, hi, -1) + curl(258 - i * 2, 170 + i * 27, 24 - i * 0.8, hair, hi))
    + Pa('M84 150Q82 92 162 88Q242 92 238 150L244 214Q256 240 240 256L236 286Q206 306 162 304Q112 302 96 262z', skin) + Pa('M84 150Q84 104 116 94Q112 200 122 296Q104 284 96 262z', '#d8946f')
    // the beard, and the mouth made round
    + Pa('M80 190Q92 236 128 244Q170 224 224 250Q246 232 246 196Q262 270 246 330Q238 400 224 410H98Q80 396 78 330z', hair)
    + X(4, (r) => X(6 - (r % 2), (i) => curl(104 + i * 25 + (r % 2) * 12, 322 + r * 26, 13, hair, hi, i % 2 ? 1 : -1))) + St('M84 352Q162 366 242 352', gold, 9)
    + Co(212, 224, 27, '#ec8f74') + Co(110, 220, 20, '#ec8f74') + El(204, 270, 25, 22, '#c0503f') + El(207, 270, 14, 12, '#4c0f1c')
    + Pa('M182 236Q146 224 116 244Q104 252 96 240Q100 266 128 264Q160 262 184 250Q206 246 232 252Q254 254 262 234Q246 244 230 238Q204 228 182 236z', hair)
    + Pa('M168 158Q168 196 154 212Q152 232 174 230Q196 234 200 216Q196 196 184 158z', skin) + St('M168 164Q166 196 154 212Q152 232 174 230', '#d8946f', 6)
    // eyes crossed on the coin
    + X(2, (i) => G(`translate(${i ? 212 : 130} 168)`, Pa('M-30 4Q-14 -24 6 -20Q26 -16 32 0Q14 16 -4 16Q-20 14 -30 4z', d) + Pa('M-22 3Q-10 -14 6 -12Q20 -9 24 0Q10 9 -4 9Q-14 8 -22 3z', '#fffdf6') + Co(12, -1, 9, '#2f7de0') + Co(13, -1, 4.5, d)) + Pa(i ? 'M186 136Q214 108 252 130L250 142Q216 126 190 148z' : 'M156 136Q126 108 90 130L92 142Q126 126 152 148z', hair))
    // crown
    + X(8, (i) => curl(80 + i * 23.500, 112 - Math.sin((i / 7) * 3.14) * 14, 16, hair, hi, i % 2 ? 1 : -1)) + St('M96 78Q52 62 70 24M228 78Q272 62 254 24', gold, 17) + Pa('M70 104Q162 64 254 104L250 70Q162 30 74 70z', gold) + X(5, (i) => Co(98 + i * 32, 78 - (i % 4 ? 7 : 0) - (i === 2 ? 4 : 0), 11, i % 2 ? a : lap) + Co(98 + i * 32, 78 - (i % 4 ? 7 : 0) - (i === 2 ? 4 : 0), 5, l))
    // breath and coin
    + St('M246 268Q290 250 318 262M250 284Q296 290 322 280', l, 7) + G('rotate(-14 350 268)', El(352, 270, 26, 34, d) + El(348, 268, 24, 32, gold) + O(348, 268, 16, '#b9741c', 4)) + Pa('M0 434H400V600H0z', w) + St('M0 437H400', m, 8)
}]
