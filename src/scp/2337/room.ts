// SCP-2337 for the rest of the site: a padded room full of dry grass, with the smallest tenant of the corridor, and the
// cover, where his voice does not fit.
import { at, box, C, E, many, P, R, S, shade, type Draw } from '../../views/rooms/art'
import { C as Co, E as El, G, P as Pa, S as St, X, type Emblem } from '../../ui/cover-ink'
import type { Text } from '../../ui/scp-page'

export const ink2337: [string, string] = ['#efe0bf', '#ee7d22']
export const hear2337 = 'ventilacao'
export const note2337: Text = {
  en: 'Ear muffs on, both hands. He will say good morning. It is only good morning.',
  'pt-BR': 'Abafadores nos ouvidos, com as duas mãos. Ele vai dar bom dia. É só um bom dia.',
}
/** The corncrake, feet at 0, 0, about 40 tall, looking right with his beak open. */
const bird = S('M-3 -10V0M4 -10V0M-3 0h5M4 0h5', '#bd9168', 1.8) + P('M-24 -17L-30 -14L-21 -13z', '#33211a')
  + P('M-24 -17Q-14 -27 2 -28L8 -34L15 -26Q17 -10 0 -8Q-14 -8 -24 -17z', '#d2a66c') + P('M8 -34L15 -26Q17 -15 8 -11Q2 -18 2 -28z', '#a9aba2')
  + P('M3 -23Q-10 -27 -21 -16Q-8 -10 3 -17z', '#ad5229') + S('M-15 -18l5 1.500M-8 -20l5 1.500M-9 -15l5 1', '#5e2e1b', 1.800) + S('M-12 -11l1 3M-7 -11l1 3M-2 -11l1 3', '#a55c36', 1.600)
  + at(10, -35, E(0, 0, 6.5, 5.4, '#a9aba2') + P('M-6.300 -1Q-5 -6 1 -5.500Q5 -5 5.500 -2Q0 -4 -6.300 -1z', '#6b4729') + C(2.2, -1.2, 1.5, '#1c100b') + P('M5 -2L13 -7L7 0z', '#dd9b7a') + P('M5 1L12 3L6 3.500z', '#c17d5e'), 'ht', '--hy:-1.500px;--hr:-9deg')

const pad = (x: number, y: number, w: number, h: number, s: number) => R(x, y, w, h, '#eddcb9') + many(h / s + 1, (r) => many(w / s + 1, (i) => {
  const cx = x + (i + (r % 2) / 2) * s
  const cy = y + r * s
  return (cx + s / 2 < x + w && cy + s < y + h ? S(`M${cx.toFixed(1)} ${cy.toFixed(1)}l${s / 2} ${s}` + (cx - s / 2 >= x ? `M${cx.toFixed(1)} ${cy.toFixed(1)}l${-s / 2} ${s}` : ''), '#cfae86', 1.2) : '') + (cx < x + w - 2 && cy < y + h ? C(cx, cy, 1.5, '#fffaf0') : '')
}))
/** Blades that lean away from him. */
const grass = (x0: number, x1: number, y: number, h: number, cx: number, step: number, seed: number) => many((x1 - x0) / step, (i) => {
  const x = x0 + i * step + ((i * 7 + seed) % 5)
  const d = x - cx
  const l = h * (0.7 + ((i * 5 + seed) % 7) / 14)
  const a = Math.sign(d || 1) * Math.exp(-Math.abs(d) / 60) * 0.95 + (((i * 3 + seed) % 5) - 2) * 0.08
  return P(`M${(x - 1.4).toFixed(1)} ${y}L${(x + Math.sin(a) * l).toFixed(1)} ${(y - Math.cos(a) * l).toFixed(1)}L${(x + 1.4).toFixed(1)} ${y}z`, ['#e2bd62', '#c18f37', '#eccf83', '#a9792c'][(i + seed) % 4])
})
export const room2337: Draw = (w, h) => {
  const f = h - 9
  const cx = w * (w > 170 ? 0.4 : 0.45)
  const u = Math.min(1.5, h / 105)
  const kx = Math.min(w - 26, cx + (w > 170 ? 92 : 50) * Math.min(1, u))
  const k = Math.min(1, h / 130)
  return box(w, h, '#eddcb9', '#8a6638') + pad(11, 7, w - 22, h - 28, Math.max(15, h * 0.13))
    + grass(13, w - 13, f - 4, h * 0.44, cx, 4.4, 1) + shade(cx, f, 20 * u)
    + `<g transform="translate(${cx.toFixed(1)} ${f}) scale(${u.toFixed(2)})">${bird}</g>`
    // the keeper, both hands on her ears, and what his voice does to her hair
    + (w > 105 ? at(kx, f, `<g transform="scale(${k.toFixed(2)})">${R(-8, -26, 6, 26, '#2b3a36') + R(2, -26, 6, 26, '#2b3a36') + P('M-11 -24L-9 -54Q0 -59 9 -54L11 -24z', '#fffaf0') + C(0, -66, 9, '#d9a27c') + P('M-8 -66Q-8 -77 2 -77L22 -84L12 -75L26 -73L11 -69Q4 -73 -8 -66z', '#4a2b1c') + S('M-9 -68Q-8 -79 0 -79Q8 -79 9 -68', '#234a41', 2.6) + R(-13, -71, 6, 11, '#ee7d22', 3) + R(7, -71, 6, 11, '#ee7d22', 3) + S('M-9 -52L-19 -57L-12 -65M9 -52L19 -57L12 -65', '#fffaf0', 5) + C(-3.5, -66, 1.2, '#1d1512') + C(2, -66, 1.2, '#1d1512')}</g>`, 'a-sway', '--r:1.500deg;--t:3s') : '')
    + grass(13, w - 13, f + 3, h * 0.17, cx, 5.6, 3)
}

/** The cover: a very small bird in the corner, and a word that bends the frame. */
export const emblem2337: Emblem = ['w', 'l', ({ w, d, l, a, m }) => {
  const word = (c: string, z: number, t = '') => G(t, St('M128 78Q96 48 66 68Q40 88 44 128Q50 170 84 172Q114 172 130 146', c, z) + St('M160 180L200 52L252 168M176 136L236 128', c, z) + St('M356 40Q318 6 284 32Q258 56 266 96Q276 134 310 134Q340 132 354 106', c, z))
  const big = (c: string, z: number, t = '') => G(t, St('M214 196L230 346M340 176L226 278M262 250L364 322', c, z))
  return Pa('M0 0h400v600H0z', w)
    // the padding gives way around the voice
    + X(9, (r) => X(9, (i) => { const x = i * 52 + (r % 2) * 26; const y = r * 52 + 10; return y > 440 ? '' : Co(x, y, 4.5, l) + St(`M${x} ${y}l26 52M${x} ${y}l-26 52`, m, 2.5) }))
    + word(d, 58, 'translate(5 7)') + word(l, 58) + word(a, 40) + big(d, 58, 'translate(5 7)') + big(l, 58) + big(a, 40)
    + X(17, (i) => { const x = 6 + i * 25; const s = x < 108 ? -1 : 1; const q = Math.exp(-Math.abs(x - 108) / 130) * 74; return Pa(`M${x - 6} 440L${x + s * q + ((i * 5) % 7) - 3} ${372 - ((i * 7) % 5) * 9 + q * 0.42}L${x + 6} 440z`, i % 3 ? '#d9b257' : '#b98a35') })
    // him
    + G('translate(104 436) scale(2.350)', St('M-6 -14V2M6 -14V2M-6 2h8M6 2h8', '#e0b48a', 3) + Pa('M-34 -25L-47 -20L-30 -17z', d) + Pa('M-35 -25Q-18 -39 4 -41L13 -52L24 -40Q28 -14 0 -11Q-20 -11 -35 -25z', '#d9ae74') + Pa('M13 -52L24 -40Q28 -22 12 -16Q3 -26 4 -41z', '#b4b6ac') + Pa('M5 -34Q-15 -40 -30 -23Q-12 -14 5 -25z', '#ad5229') + St('M-21 -26l7 2M-11 -29l7 2M-13 -22l7 1.500', '#5e2e1b', 2.8) + St('M-18 -16l2 4M-10 -15l2 4M-2 -15l2 4', '#a55c36', 2.4)
      + G('rotate(-24 16 -54)', El(16, -54, 11, 9, '#b4b6ac') + Pa('M5 -55Q8 -64 17 -63Q25 -62 26 -57Q16 -60 5 -55z', '#6b4729') + Co(20, -56, 3.2, l) + Co(20.500, -56, 2, d) + Pa('M25 -58L42 -66L28 -53z', '#e2a07e') + Pa('M25 -51L38 -44L25 -47z', '#c17d5e')))
}]
