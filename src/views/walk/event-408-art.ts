// What the swarm of SCP-408 pretends to be, and what it is: zebra butterflies, black with pale yellow stripes. Doors that
// look broken open, a poster, Josie, and the things that are really there: a trolley with a feeder, and Nilo's coffee.
import { C, E, K, P, R, S, dk } from '../rooms/art'
import type { Pose } from '../../scp/529/cat'

type G = CanvasRenderingContext2D
export const canvas = (w: number, h: number): [HTMLCanvasElement, G] => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')!]
}
/** Half a butterfly seen from above, head up; the other half is its mirror. 64 wide in all. */
const FORE = 'M0 -5C8 -17 23 -21 31 -16C32 -9 18 0 1 2z'
const HIND = 'M0 0C12 -2 22 3 21 10C17 17 6 15 0 7z'
const BANDS = 'M3 -2.500C10 -4 16 -7 21 -12M16.500 -16.500L23 -9.500M24.500 -17L28.500 -12M3.500 5C9 4.500 14 6 18 9'
/** `little`: for the letters. From far away each one has to be a dark mark, so it gets fewer stripes. */
export function zebra(px: number, little = false): HTMLCanvasElement {
  const [c, g] = canvas(px, px * 0.72)
  const k = px / 66
  for (const m of [1, -1]) {
    g.setTransform(k * m, 0, 0, k, px / 2, px * 0.38)
    g.fillStyle = '#17130f'
    g.fill(new Path2D(FORE))
    g.fill(new Path2D(HIND))
    g.strokeStyle = '#f3e58a'
    g.lineWidth = little ? 2.8 : 3
    g.lineCap = 'round'
    g.stroke(new Path2D(little ? 'M6 -3.500C11 -5 16 -8 20 -12M6 5C10 5 14 6.500 17 9' : BANDS))
  }
  g.setTransform(k, 0, 0, k, px / 2, px * 0.38)
  g.fillStyle = '#17130f'
  g.beginPath()
  g.ellipse(0, 1, 2.4, 10, 0, 0, 7)
  g.fill()
  g.strokeStyle = '#17130f'
  g.lineWidth = little ? 1.8 : 1.2
  g.stroke(new Path2D('M-1 -8L-5 -16M1 -8L5 -16'))
  return c
}
/** A piece of a picture in the shape of open wings: what one butterfly was pretending to be. */
const WING = new Path2D(`${FORE}${HIND}`)
export function wingCut(src: HTMLCanvasElement, x: number, y: number, w: number): HTMLCanvasElement {
  const h = w * 0.72
  const [c, g] = canvas(w, h)
  const k = w / 62
  g.lineJoin = 'round'
  g.lineWidth = 7
  for (const m of [1, -1]) {
    g.setTransform(k * m, 0, 0, k, w / 2, h * 0.52)
    g.fill(WING)
    g.stroke(WING)
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.drawImage(src, Math.round(w / 2 - x), Math.round(h * 0.52 - y))
  return c
}

// ------------------------------------------------------------------ doors, 150 by 246, y down
const STEEL = '#aab4b2'
const DARK = '#1b1513'
const f = (g: G, d: string, c: string) => { g.fillStyle = c; g.fill(new Path2D(d)) }
const l = (g: G, d: string, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(d)) }
const slab = (g: G) => {
  f(g, 'M0 0H134V230H0z', STEEL)
  f(g, 'M0 142H134V147H0zM0 218H134V230H0z', dk(STEEL, 0.2))
  l(g, 'M14 162L44 192M38 162L68 192M62 162L92 192M86 162L116 192', '#ffcf5a', 9)
  f(g, 'M112 128h12v26h-12z', dk(STEEL, 0.5))
}
export const WRECKS: ((g: G) => void)[] = [
  // a hole with the metal bent outwards
  (g) => {
    f(g, 'M24 44L46 28L62 34L84 20L98 34L126 40L122 66L134 88L118 108L124 134L96 130L82 146L66 130L40 140L38 116L16 104L30 82L18 62z', DARK)
    f(g, 'M44 100Q75 82 106 100V122H44z', '#2c2320')
    for (const [d, c] of [
      ['M46 28L62 34L50 52z', '#d3dbd8'], ['M84 20L98 34L82 46z', '#8d9896'], ['M126 40L122 66L104 58z', '#d3dbd8'], ['M134 88L118 108L108 90z', '#8d9896'],
      ['M124 134L96 130L104 112z', '#c3ccca'], ['M82 146L66 130L80 118z', '#d3dbd8'], ['M40 140L38 116L56 118z', '#8d9896'], ['M16 104L30 82L42 98z', '#d3dbd8'], ['M18 62L24 44L42 60z', '#c3ccca'],
    ]) f(g, d, c)
    l(g, 'M126 40L138 28M16 104L10 112M124 134L134 144M24 44L14 34', dk(STEEL, 0.5), 2.5)
  },
  // off its top hinge
  (g) => {
    f(g, 'M8 8H142V238H8z', DARK)
    f(g, 'M8 176Q75 160 142 176V238H8z', '#2c2320')
    g.save()
    g.translate(22, 20)
    g.rotate(0.105)
    g.scale(0.96, 0.95)
    slab(g)
    f(g, 'M67 23A47 47 0 1 1 66.900 23z', dk(STEEL, 0.45))
    f(g, 'M67 28A42 42 0 1 1 66.900 28z', DARK)
    l(g, 'M38 52L62 72L54 96M62 72L92 60M62 72L84 98', '#c9d6d4', 2.2)
    g.restore()
    f(g, 'M4 26h12v18H4z', '#6a7472')
    l(g, 'M14 30L24 38M14 40L22 46', '#6a7472', 3)
  },
  // peeled from a corner, and two dents
  (g) => {
    f(g, 'M75 31A48 48 0 1 1 74.900 31z', DARK)
    f(g, 'M142 8V132Q112 122 98 84T36 8z', DARK)
    f(g, 'M36 8Q92 32 98 84Q70 82 52 60Q38 40 36 8z', '#d3dbd8')
    f(g, 'M36 8Q92 32 98 84Q90 50 70 34Q52 18 36 8z', '#8d9896')
    f(g, 'M28 79A47 47 0 0 0 98 118Q112 108 106 94Q98 88 98 84Q70 82 52 60Q40 44 38 50Q28 62 28 79z', dk(STEEL, 0.08))
    l(g, 'M44 86L58 100L52 116M58 100L78 104', dk(STEEL, 0.45), 2.4)
    for (const [x, y, r] of [[40, 146, 20], [104, 154, 16]]) {
      g.fillStyle = dk(STEEL, 0.3)
      g.beginPath(); g.ellipse(x, y, r, r * 0.62, -0.3, 0, 7); g.fill()
      g.fillStyle = dk(STEEL, 0.12)
      g.beginPath(); g.ellipse(x + 3, y + 3, r * 0.72, r * 0.42, -0.3, 0, 7); g.fill()
    }
  },
]
/** The poster beside the lift, taken over by a picture of a flower: nothing on it can be read. */
export const flower = (g: G, w: number, h: number) => {
  g.fillStyle = '#f7d774'
  g.fillRect(0, 0, w, h)
  const [x, y, r] = [w / 2, h * 0.46, Math.min(w, h) * 0.2]
  l(g, `M${x} ${y}V${h}M${x} ${h * 0.86}q${r} ${-r * 0.4} ${r * 1.3} ${-r}`, '#3b6e5a', 6)
  for (let i = 0; i < 9; i++) { g.save(); g.translate(x, y); g.rotate((i / 9) * 6.283); g.fillStyle = i % 2 ? '#d8542f' : '#e8743f'; g.beginPath(); g.ellipse(0, -r * 1.05, r * 0.42, r * 0.72, 0, 0, 7); g.fill(); g.restore() }
  g.fillStyle = '#4a2c1a'
  g.beginPath(); g.arc(x, y, r * 0.62, 0, 7); g.fill()
}

// ------------------------------------------------------------------ Josie
/** Corridor units for each unit of her own drawing: her ears come up to a person's thigh. */
export const CAT = 0.2
/** The picture of one pose: 350 by 310 of her units, standing at 150, 300. */
export function catPic(m: typeof import('../../scp/529/cat'), p: Pose, k: number): HTMLCanvasElement {
  const [c, g] = canvas(350 * k, 310 * k)
  g.setTransform(k, 0, 0, k, 150 * k, 300 * k)
  m.drawShade(g, p, 'rgb(29 16 10 / 0.32)')
  m.drawCat(g, p, { calm: true })
  return c
}

// ------------------------------------------------------------------ what is really there
/** Trolley, feeder and watering can. 130 by 140, wheels at 138. `.e4-water` is as high as there is water. */
export const TROLLEY = E(65, 138, 58, 4, '#0d0806', 'opacity=".28"') +
  S('M20 88V128M110 88V128', '#4c5a5e', 5) + S('M20 108H110', '#4c5a5e', 3) + C(20, 131, 6.5, K) + C(110, 131, 6.5, K) + C(20, 131, 2.4, '#8d99a3') + C(110, 131, 2.4, '#8d99a3') +
  S('M10 84V66Q10 60 4 60', '#4c5a5e', 4) + R(8, 80, 114, 9, '#5f8f86', 2) + R(8, 86, 114, 3, dk('#5f8f86', 0.3)) +
  // the dish they drink from, with flowers to land on
  E(86, 77, 27, 5.5, '#c2412d') + E(86, 75.4, 23, 3.6, '#e8674a') +
  R(70, 22, 32, 53, '#cfe4e6', 5, 'opacity=".5"') +
  '<g clip-path="url(#e4-jar)"><g class="e4-water"><rect x="70" y="0" width="32" height="80" fill="#f0c56a"/><rect x="70" y="0" width="32" height="2.600" fill="#fbe6b0"/></g></g><clipPath id="e4-jar"><rect x="72" y="26" width="28" height="47" rx="3"/></clipPath>' +
  S('M71 26V71Q71 74 74 74H98Q101 74 101 71V26', '#7fa3a8', 2.4) + S('M68 24H104', '#7fa3a8', 4) + S('M77 32V62', '#ffffff', 3, 'opacity=".65"') +
  [62, 86, 110].map((x) => [0, 1, 2, 3, 4].map((i) => C(x + Math.cos(i * 1.257) * 4, 77 + Math.sin(i * 1.257) * 2.6, 2.6, '#ffd23c')).join('') + C(x, 77, 1.9, '#7a4a2c')).join('') +
  `<g class="e4-can">${S('M47 62L61 47', '#2f7f77', 5)}${S('M57 43L66 51', '#2f7f77', 6)}${P('M20 53H46L49 80H17z', '#3a958b')}${P('M20 53H27L25 80H17z', '#2f7f77')}${E(33, 53, 13, 3, '#1f5a54')}${S('M22 55Q2 60 18 74', '#2f7f77', 4)}${S('M24 52Q33 38 43 52', '#2f7f77', 3.5)}</g><path class="e4-jet" d="M0 0" fill="none" stroke="#f0c56a" stroke-width="3" stroke-linecap="round"/>`
/** Nilo's coffee: a flask, two cups and a pot for the sugar. 46 by 76. */
export const COFFEE = E(23, 75, 21, 3, '#0d0806', 'opacity=".28"') + S('M8 34V68M38 34V68M8 56H38', '#4c5a5e', 3.5) + C(8, 70, 4, K) + C(38, 70, 4, K) + R(2, 30, 42, 6, '#8a5638', 1.5) +
  R(5, 6, 11, 24, '#c2412d', 3) + R(6.500, 1, 8, 6, '#1d1512', 2) + R(5, 14, 11, 3, '#fdf6e4') +
  R(19, 23, 8, 7, '#fdf6e4', 1.5) + S('M27 24.500q3 2 0 4', '#fdf6e4', 1.6) +
  '<g class="e4-sachets"></g>' + S('M31 15V28Q31 29.500 32.500 29.500H40.500Q42 29.500 42 28V15', '#7fa3a8', 1.8) + S('M30 14.500H43', '#7fa3a8', 2.4)
export const sachets = (n: number) => Array.from({ length: n }, (_, i) => `<g transform="translate(${33.5 + (i % 2) * 5} ${27.5 - Math.floor(i / 2) * 3.6}) rotate(${[-14, 10, 6, -9, -4, 16, 12, -12][i]})">${R(-3.2, -1.6, 6.4, 3.4, '#fffdf6')}${R(-3.2, -1.6, 1.8, 3.4, '#e8879a')}</g>`).join('') +
  (n ? '' : `<g transform="translate(23 29) rotate(-8)">${P('M-5 0l2-2 2 1 2-2 1 3z', '#fffdf6')}</g>${P('M34 28.500l3-2 3 2z', '#fffdf6')}${P('M35 28.500l1-1.500 1 1.500z', '#e8879a')}`)

/** Dots for the words, five by seven, rows from the top. */
const FONT: Record<string, string> = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
  G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110',
  P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', Y: '10001100010101000100001000010000100',
}
/** Every dot of a word, from its middle; one unit is the distance between two dots, y up. */
export function dots(word: string): [number, number][] {
  const out: [number, number][] = []
  const w = word.length * 6 - 1
  ;[...word].forEach((ch, n) => [...(FONT[ch] ?? '')].forEach((b, i) => b === '1' && out.push([n * 6 + (i % 5) - (w - 1) / 2, 3 - Math.floor(i / 5)])))
  return out
}
