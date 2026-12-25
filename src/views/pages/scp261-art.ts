// SCP-261: the packaging. Eight shapes, six alphabets that do not exist, and the machine itself, all drawn in code.
// The machine has no glass, no name and no screen, because the file says so.
import { C, E, G, P, R, S, X } from '../../ui/cover-ink'
import type { Lang } from '../../i18n'
export { C, E, G, P, R, S, X }

/** A group that moves around its own 0,0. `t` places it. */
export const K = (cls: string, s: string, t = '') => `<g${t ? ` transform="${t}"` : ''}><g class="${cls}">${s}</g></g>`
export const W = (x: number, y: number, t: string, size: number, f: string, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" font-family="'Sofia Sans Extra Condensed',sans-serif" font-weight="900" ${more}>${t}</text>`
export const OUT = '#2a1020'
const rand = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
const mix = (hex: string, to: number, a: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + to * a).toString(16).padStart(2, '0')).join('')}`
export const dk = (c: string, a = 0.2) => mix(c, 20, a)
export const lt = (c: string, a = 0.25) => mix(c, 255, a)

// ------------------------------------------------------------------ writing from places that do not exist
export type Script = 'tide' | 'hour' | 'cloud' | 'inside' | 'yard' | 'else'
/** One letter, in a 20 × 20 box, as strokes and dots. The same letter is always drawn the same way. */
const LETTER: Record<Script, (k: number) => [string, [number, number][]]> = {
  // swells and drops
  tide: (k) => [[`M1 ${12 - (k % 3) * 3}q4.500 -9 9 0t9 0`, k % 4 === 1 ? 'M3 18h14' : k % 4 === 2 ? 'M10 14v5' : 'M4 17q6 4 12 0'].join(''), k % 5 < 2 ? [[10, 2]] : []],
  // every letter is a clock
  hour: (k) => {
    const a = (k * 53 * Math.PI) / 180
    const b = (k * 137 * Math.PI) / 180
    return [`M10 1.500a8.500 8.500 0 1 1 -.01 0M10 10l${(Math.sin(a) * 7).toFixed(1)} ${(-Math.cos(a) * 7).toFixed(1)}M10 10l${(Math.sin(b) * 4.5).toFixed(1)} ${(-Math.cos(b) * 4.5).toFixed(1)}`, []]
  },
  // dots that rise
  cloud: (k) => [k % 3 ? `M3 17q7 -${8 + (k % 4) * 2} 14 0` : 'M3 9q7 -9 14 0M6 17h8', X(1 + (k % 3), (i) => `${4 + i * 6},${3 + ((k + i) % 3) * 3};`).split(';').filter(Boolean).map((p) => p.split(',').map(Number) as [number, number])],
  // everything hangs from a line, like washing
  inside: (k) => [`M0 3h20M${5 + (k % 3) * 3} 3v${9 + (k % 4) * 2}${k % 2 ? 'l6 4' : 'h-5v-5'}${k % 5 === 0 ? 'M15 3v13' : ''}`, k % 4 === 3 ? [[15, 13]] : []],
  // moons and fences
  yard: (k) => [k % 3 === 0 ? 'M13 2a8 8 0 1 0 0 16a6.500 6.500 0 0 1 0 -16' : k % 3 === 1 ? 'M4 2v16M10 5v13M16 2v16M2 11h16' : 'M7 2a8 8 0 1 1 0 16a6.500 6.500 0 0 0 0 -16', k % 4 === 2 ? [[17, 10]] : []],
  // nobody could say
  else: (k) => [[`M4 ${3 + (k % 3) * 2}L16 ${15 - (k % 4) * 3}`, k % 2 ? 'M16 3L5 18' : 'M10 2v16', k % 3 ? 'M3 18h9' : 'M12 4h6'].join(''), k % 5 === 1 ? [[17, 17]] : []],
}
/** A line of writing, centred on 0,0. `h` is the height of a letter. */
export function write(s: Script, seed: number, n: number, h: number, color: string, w = 2.2): string {
  const u = h / 20
  const step = 23.5
  const wide = n * step - 3.5
  return G(`scale(${u.toFixed(3)}) translate(${(-wide / 2).toFixed(1)} -10)`, X(n, (i) => {
    const [d, dot] = LETTER[s](Math.floor(rand(seed * 31 + i * 7) * 60))
    return G(`translate(${(i * step).toFixed(1)} 0)`, S(d, color, w) + dot.map(([x, y]) => C(x, y, w * 0.72, color)).join(''))
  }))
}

// ------------------------------------------------------------------ packages, on 400 × 400
export type Form = 'can' | 'bottle' | 'bag' | 'box' | 'tube' | 'cup' | 'wrap' | 'jar' | 'net'
export interface Pack {
  form: Form
  /** Wall, ink and a second colour. */
  c: [string, string, string]
  /** The picture on the label, around 0,0, about 130 wide. */
  art: string
  /** The name on the label, around 0,0. */
  word: string
  /** You can see through it. */
  clear?: string
}
/** Where the hand goes, which way it pulls, and how the loose part moves with it. */
export const GRIP: Record<Form, { x: number; y: number; to: [number, number]; lid: (p: number) => string }> = {
  can: { x: 200, y: 104, to: [0, -120], lid: (p) => `translate(0 ${-p * 34}) translate(200 116) scale(1 ${1 + p * 1.5}) translate(-200 -116)` },
  bottle: { x: 200, y: 74, to: [130, 0], lid: (p) => `translate(${p * 40} ${-p * 46}) rotate(${p * 34} 200 74)` },
  bag: { x: 124, y: 84, to: [170, 0], lid: (p) => `translate(${p * 26} ${-p * 20}) rotate(${p * 17} 304 104)` },
  box: { x: 200, y: 130, to: [0, -120], lid: (p) => `translate(0 84) scale(1 ${Math.cos(p * 2.6).toFixed(3)}) translate(0 -84)` },
  tube: { x: 200, y: 92, to: [130, 0], lid: (p) => `translate(${p * 34} ${-p * 40}) rotate(${p * 40} 200 92)` },
  cup: { x: 286, y: 158, to: [-150, -30], lid: (p) => `translate(${-p * 20} ${-p * 44}) translate(104 166) rotate(${-p * 38}) scale(${1 - p * 0.3} 1) translate(-104 -166)` },
  wrap: { x: 96, y: 196, to: [190, 0], lid: (p) => `translate(${p * 20} ${-p * 40}) rotate(${p * 26} 330 214)` },
  jar: { x: 200, y: 110, to: [140, 0], lid: (p) => `translate(${p * 46} ${-p * 50}) rotate(${p * 30} 200 110)` },
  net: { x: 200, y: 96, to: [0, -120], lid: (p) => `translate(0 ${-p * 60}) rotate(${p * 60} 200 96)` },
}
const shine = (x: number, y: number, h: number, w = 13, o = 0.5) => R(x, y, w, h, '#ffffff', w / 2).replace('/>', ` opacity="${o}"/>`)
const shadow = (x: number, y: number, w: number, h: number, r = 0) => R(x, y, w, h, '#2a0a1c', r).replace('/>', ' opacity=".2"/>')
const lid = (s: string) => `<g class="k-lid">${s}</g>`
const floor = (rx: number, y = 374) => E(200, y, rx, 13, '#5b1236').replace('/>', ' opacity=".28"/>')
let uid = 0
/** A visitor's hand from above, in the sleeve of a lab coat, fingertips near 0,30. */
export const hand = () => R(-31, -190, 62, 98, '#fffaf0', 6) + R(-35, -108, 70, 20, '#e9dfd0', 7) + P('M-20 -92H20L27 -46Q30 -24 24 -8H-24Q-31 -24 -26 -48z', '#e0a27a') + P('M-22 -52Q-46 -34 -42 -8Q-40 10 -30 8Q-22 6 -26 -10Q-26 -22 -14 -30z', '#d4936a') +
  X(4, (i) => R(-25 + i * 12.6, -26, 11.8, [46, 56, 53, 42][i], '#e0a27a', 5.9) + R(-22.500 + i * 12.6, [12, 22, 19, 8][i], 6.8, 7, '#f3c6a5', 3.2)) + S('M-13 -14V8M-0.400 -14V14M12.200 -14V8', '#c07f58', 2.2)
/** Long names shrink to the width of their own label. */
export const fit = (svg: Element) => svg.querySelectorAll<SVGGElement>('.k-word').forEach((g) => { const b = g.getBBox(); const m = Number(g.dataset.w); if (b.width > m) g.setAttribute('transform', `scale(${(m / b.width).toFixed(3)})`) })
export function pack({ form, c, art, word, clear }: Pack): string {
  const [w, i, a] = c
  const id = `vk${++uid}`
  const label = (x: number, y: number, s = 1, wy = 84) => G(`translate(${x} ${y}) scale(${s})`, art) + G(`translate(${x} ${y + wy})`, `<g class="k-word" data-w="${{ can: 106, bottle: 92, bag: 146, box: 128, tube: 80, cup: 116, wrap: 164, jar: 112, net: 104 }[form]}">${word}</g>`)
  switch (form) {
    case 'can':
      return floor(98) + (clear
        ? P('M122 124Q200 146 278 124V352Q200 376 122 352z', clear) + P('M122 124Q200 146 278 124V146Q200 168 122 146zM122 330Q200 354 278 330V352Q200 376 122 352z', w)
        : P('M122 124Q200 146 278 124V352Q200 376 122 352z', w)) + label(200, 218, 1, 86) + P('M246 134Q262 131 278 124V352Q262 360 246 363z', '#2a0a1c').replace('/>', ' opacity=".18"/>') + shine(134, 146, 204) + P('M122 352Q200 376 278 352L268 366Q200 384 132 366z', '#aeb6c2') +
        E(200, 122, 78, 17, '#d9dfe8') + E(200, 121, 66, 13, '#aab3c0') + `<g class="k-gap" opacity="0">${E(200, 126, 30, 8, OUT)}</g>` + lid(E(200, 113, 21, 9, '#eef2f7') + E(200, 111, 11, 4, '#8f99a8') + R(194, 112, 12, 11, '#eef2f7', 4))
    case 'bottle':
      return floor(84) + P('M172 88H228V126Q230 152 262 176Q272 186 272 204V350Q272 372 250 372H150Q128 372 128 350V204Q128 186 138 176Q170 152 172 126z', clear ?? '#cfe9e6') + P('M128 236H272V330H128z', w) + (clear ? '' : P('M128 330H272V350Q272 372 250 372H150Q128 372 128 350z', a)) + label(200, 268, 0.62, 42) + P('M246 166Q272 184 272 204V350Q272 372 250 372H240z', '#2a0a1c').replace('/>', ' opacity=".14"/>') + shine(141, 192, 160, 11, 0.6) +
        `<g class="k-gap" opacity="0">${E(200, 88, 27, 6, OUT)}</g>` + lid(R(168, 54, 64, 38, i, 6) + X(6, (k) => R(175 + k * 10, 58, 3, 30, lt(i, 0.3), 1)))
    case 'bag':
      return floor(112) + P('M100 104L108 98L292 98L300 104Q318 240 304 368Q200 380 96 368Q82 240 100 104z', w) + P('M96 350Q200 364 304 350V368Q200 380 96 368z', dk(w, 0.22)) + X(13, (k) => R(102 + k * 16, 352 + Math.sin((k / 12) * 3.1) * 7, 2.5, 15, dk(w, 0.4))) + label(200, 216, 1.12, 98) +
        S('M116 128Q132 180 118 240M288 134Q272 176 286 226M120 330Q160 316 176 336', dk(w, 0.16), 4) + P('M118 112Q104 220 116 340L132 342Q120 220 136 112z', '#ffffff').replace('/>', ' opacity=".34"/>') + P('M286 106Q300 240 288 364L304 368Q318 240 300 104z', '#2a0a1c').replace('/>', ' opacity=".16"/>') +
        `<g class="k-gap" opacity="0">${P('M100 104L108 98L292 98L300 104Q200 122 100 104z', OUT)}</g>` + lid(P('M100 106L104 66L112 72L120 66L128 72L136 66L144 72L152 66L160 72L168 66L176 72L184 66L192 72L200 66L208 72L216 66L224 72L232 66L240 72L248 66L256 72L264 66L272 72L280 66L288 72L296 66L300 106z', dk(w, 0.12)) + S('M108 96H292', lt(w, 0.45), 3, 'stroke-dasharray="7 7"') + X(12, (k) => R(108 + k * 16, 76, 2.5, 14, dk(w, 0.34))))
    case 'box':
      return floor(122) + P('M92 126H280V370H92z', w) + P('M280 126L316 84V332L280 370z', dk(w, 0.3)) + label(186, 224, 1.15, 104) + R(92, 126, 188, 12, a) + P('M280 126L316 84V96L280 138z', dk(a, 0.3)) +
        `<g class="k-gap" opacity="0">${P('M92 126L128 84H316L280 126z', OUT)}</g>` + lid(P('M92 126L128 84H316L280 126z', lt(w, 0.22)) + P('M168 126L182 104H226L214 126z', a))
    case 'tube':
      return floor(66) + R(146, 104, 108, 268, w, 12) + R(146, 104, 108, 18, '#cdd5df', 5) + R(146, 350, 108, 22, '#cdd5df', 8) + label(200, 210, 0.78, 78) + shadow(228, 104, 26, 268, 10) + shine(156, 128, 216, 10) +
        `<g class="k-gap" opacity="0">${E(200, 106, 48, 9, OUT)}</g>` + lid(R(140, 68, 120, 42, a, 9) + X(9, (k) => R(149 + k * 12, 73, 4, 32, dk(a, 0.18), 2)))
    case 'cup':
      return floor(88) + P('M100 166H300L274 360Q200 380 126 360z', clear ?? w) + (clear ? P('M107 226H293L281 316H119z', w) : P('M124 344L276 344L274 360Q200 380 126 360z', dk(w, 0.2))) + label(200, clear ? 256 : 240, clear ? 0.62 : 0.98, clear ? 42 : 82) + P('M272 166H300L274 360L252 366z', '#2a0a1c').replace('/>', ' opacity=".16"/>') + P('M112 176H128L148 352L136 354z', '#ffffff').replace('/>', ' opacity=".4"/>') +
        `<g class="k-gap" opacity="0">${E(200, 166, 98, 14, OUT)}</g>` + lid(E(200, 164, 106, 17, '#dfe5ec') + E(200, 161, 96, 13, a) + P('M292 154Q316 146 320 160Q314 174 292 170z', '#eef2f7'))
    case 'wrap':
      return floor(142, 338) + P('M62 206L78 214L62 224L78 234L62 244L78 254L62 264L78 274L62 284L78 294L62 304L78 314L62 326H338L322 314L338 304L322 294L338 284L322 274L338 264L322 254L338 244L322 234L338 224L322 214L338 206z', dk(w, 0.14)) + R(84, 206, 232, 120, w, 6) + label(200, 252, 0.66, 52) + P('M84 214H316V226H84z', '#ffffff').replace('/>', ' opacity=".34"/>') + shadow(84, 304, 232, 22) +
        `<g class="k-gap" opacity="0">${P('M84 206H316L300 216H98z', OUT)}</g>` + lid(P('M62 214L78 206L70 184H330L322 206L338 214z', lt(w, 0.12)) + S('M90 202H312', dk(w, 0.3), 3, 'stroke-dasharray="7 7"'))
    case 'jar':
      return floor(98) + P('M122 142H278Q296 156 296 180V342Q296 372 266 372H134Q104 372 104 342V180Q104 156 122 142z', clear ?? '#d9eef0') + label(200, 256, 0.9, 74) + shadow(270, 176, 26, 180, 12) + shine(114, 176, 164, 12, 0.75) +
        `<g class="k-gap" opacity="0">${E(200, 142, 80, 10, OUT)}</g>` + lid(R(112, 92, 176, 50, a, 8) + X(13, (k) => R(120 + k * 13, 98, 5, 38, dk(a, 0.18), 2)) + R(112, 92, 176, 9, lt(a, 0.35), 5))
    case 'net':
      return `<clipPath id="${id}"><path d="M182 118Q88 176 92 280Q98 372 200 372Q302 372 308 280Q312 176 218 118z"/></clipPath>` + floor(104) + P('M182 118Q88 176 92 280Q98 372 200 372Q302 372 308 280Q312 176 218 118z', clear ?? '#fff0d8') + `<g clip-path="url(#${id})">${G('translate(200 262)', art)}${S(X(15, (k) => `M${40 + k * 24} 100L${k * 24 - 80} 380M${-60 + k * 24} 100L${60 + k * 24} 380`), w, 3.5)}</g>` + G('translate(200 346)', R(-58, -17, 116, 34, a, 4) + word) + P('M180 128Q200 108 220 128L230 92Q200 74 170 92z', w) + lid(S('M200 108C160 60 150 110 200 108C240 60 250 110 200 108M200 108L176 140M200 108L226 138', i, 7))
  }
}

// ------------------------------------------------------------------ money
export type Coin = '1' | '10' | '100' | '500' | '1000' | 'string' | 'other' | '0'
export const YEN: Record<Coin, number> = { '1': 1, '10': 10, '100': 100, '500': 500, '1000': 1000, string: 100, other: 0, '0': 0 }
const round = (r: number, c: string, t: string, size: number, rim = 0.3, extra = '') => C(24, 24, r, dk(c, rim)) + C(24, 23, r - 1, c) + C(24, 23, r - 4, lt(c, 0.16)) + extra + W(24, 24 + size * 0.33, t, size, dk(c, 0.72))
export const coin = (k: Coin, L: Lang): string => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${
  k === '1' ? round(17, '#dfe5ea', '1', 24) :
  k === '10' ? round(20, '#c47a45', '10', 22) :
  k === '100' ? round(20, '#b9c0c9', '100', 19) :
  k === '500' ? round(23, '#d9b650', '500', 21) :
  k === '0' ? round(20, '#9a9484', '0', 26, 0.4, S('M14 32q10 7 20 0', '#5b5546', 2)) :
  k === 'other' ? (L === 'en' ? round(21, '#cdd2d6', '25¢', 18) : C(24, 24, 21, '#8f7a32') + C(24, 23, 20, '#d8bd62') + C(24, 23, 13, '#cfd5da') + W(24, 29, 'R$1', 15, '#3a3a34')) :
  k === '1000' ? R(1, 9, 46, 30, '#6f86a0', 2) + R(2, 9, 44, 28, '#d5e2ea', 1) + C(34, 23, 8, '#a9bfcf') + W(16, 28, '1000', 16, '#24405c') + S('M6 34h14', '#7f9bb3', 2) :
  S('M24 6C20 -4 40 -6 36 4S16 0 24 12', '#fff6e8', 2.5) + C(24, 27, 19, '#7c828a') + C(24, 26, 18, '#b9c0c9') + C(24, 26, 15, '#d2d7dd') + C(24, 13, 2.5, '#5b2038') + W(24, 34, '100', 18, '#33363c')
}</svg>`

// ------------------------------------------------------------------ the machine, on 460 × 760
export const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '']
export const AT = { slot: [404, 196], ret: [334, 196], keys: [298, 248], cup: [366, 496], flap: [38, 556, 248, 122] } as const
export const machine = (): string => {
  const screw = (x: number, y: number, r = 5) => C(x, y, r, '#3c3941') + S(`M${x - r * 0.5} ${y - r * 0.4}L${x + r * 0.5} ${y + r * 0.4}`, '#111014', 1.6)
  return `<svg class="vm-svg" viewBox="0 0 460 760" aria-hidden="true" focusable="false">
  <g class="m-all">${R(24, 742, 60, 18, '#0b0a0d', 3) + R(376, 742, 60, 18, '#0b0a0d', 3)}
  ${R(8, 6, 444, 740, '#0e0d11', 16) + R(12, 8, 436, 734, '#26242b', 14) + R(12, 8, 10, 734, '#4a4652', 5) + R(436, 14, 12, 722, '#141318', 6)}
  ${/* the front door: one blank sheet of steel where other machines have a window */ ''}
  <g class="m-door">${R(30, 34, 252, 500, '#121116', 8) + R(33, 36, 246, 495, '#302d37', 7) + R(33, 36, 246, 5, '#575262', 3)}
  ${/* pressed steel, ribbed from top to bottom: nothing to look through */ ''}
  ${X(13, (k) => R(50, 58 + k * 36, 212, 20, '#201e25', 9) + R(50, 60 + k * 36, 212, 18, '#3a3743', 9) + R(58, 62 + k * 36, 196, 3, '#575262', 2))}
  ${R(256, 270, 16, 30, '#8d929c', 4) + C(264, 281, 4, '#121116') + R(262.5, 281, 3, 11, '#121116')}
  ${S('M66 446l30 -9M72 454l16 -5M196 104q16 6 34 2M206 112l20 2M228 420q9 14 3 30', '#6a6574', 2.500)}
  ${/* what is left of the tape that held a sign, in the alley where it was found */ ''}
  <g class="m-tape">${G('translate(84 214) rotate(-24)', R(-17, -7, 34, 14, '#cdbf93') + S('M-10 -3h16', '#b8a878', 2)) + G('translate(230 210) rotate(19)', R(-16, -7, 32, 14, '#c6b788')) + G('translate(88 398) rotate(16)', R(-12, -7, 24, 14, '#bfb081')) + G('translate(228 402) rotate(-18)', R(-17, -7, 34, 14, '#cdbf93') + S('M-8 2h14', '#b8a878', 2))}</g></g>
  ${X(3, (k) => R(26, 96 + k * 190, 8, 40, '#0e0d11', 3))}
  ${/* the leak: only seen when it is being asked for too much */ ''}
  <g class="m-leak" opacity="0">${S('M30 42V526M282 42V526M38 35H274M38 533H274', '#ff6fae', 5) + S('M30 42V526M282 42V526M38 35H274M38 533H274', '#fff2c4', 2)}</g>
  ${/* money goes in here */ ''}
  ${R(300, 160, 138, 74, '#121116', 8) + R(303, 162, 132, 70, '#8d929c', 7) + R(303, 162, 132, 5, '#d5d9e0', 3) + screw(311, 172, 3.5) + screw(427, 172, 3.5) + screw(311, 224, 3.5) + screw(427, 224, 3.5)}
  <g class="m-slot">${R(386, 170, 36, 52, '#5f6570', 6) + R(400, 176, 8, 40, '#08070a', 3)}</g>${R(352, 214, 30, 4, '#08070a', 1)}
  ${R(292, 242, 150, 206, '#121116', 8) + R(296, 456, 142, 80, '#121116', 8) + P('M306 466H428V512Q428 526 414 526H320Q306 526 306 512z', '#050407') + P('M306 508H428V512Q428 526 414 526H320Q306 526 306 512z', '#3f3d47')}
  ${/* and what it sells comes out here */ ''}
  ${R(28, 546, 268, 142, '#0e0d11', 10) + R(34, 552, 256, 130, '#5a5761', 8) + R(40, 558, 244, 118, '#060508', 6)}
  <g class="m-tray"></g>
  <g class="m-flap">${R(40, 558, 244, 118, '#38353f', 6) + R(40, 558, 244, 8, '#6a6673', 4) + R(48, 640, 228, 28, '#2a2830', 4) + R(112, 650, 100, 8, '#8d929c', 4)}</g>
  ${R(306, 556, 130, 126, '#1c1a20', 6) + X(7, (k) => R(318, 570 + k * 15, 106, 6, '#0a090c', 3))}
  ${R(30, 704, 406, 22, '#1c1a20', 4) + S('M44 716h150M210 712l22 5M250 717h120', '#33303a', 2.5)}
  <g class="m-frost" opacity="0">${P('M12 742V560Q30 610 26 660Q50 640 60 700Q92 676 110 742z', '#e8f7ff') + P('M448 742V600Q424 650 430 690Q396 676 380 742z', '#e8f7ff') + X(14, (k) => S(`M${20 + k * 31} ${732 - rand(k) * 60}l0 10m-4 -5h8`, '#ffffff', 2))}</g>
  <g class="m-honey"></g></g></svg>`
}
/** The sign it was found with: out of order, by hand, in Japanese. */
export const sign = (): string => `<svg viewBox="0 0 220 260" aria-hidden="true" focusable="false">${P('M6 10L212 4L216 250L10 256z', '#fff8e4') + P('M10 256L216 250L215 232L9 240z', '#e8dcb8') + S('M8 88L214 84M108 6L112 254', '#e2d5ae', 2.5)}
  <g fill="#1a1018" text-anchor="middle" font-family="'Klee One','UD Digi Kyokasho N-R','UD Digi Kyokasho N','Yu Kyokasho','YuKyokasho','Yu Mincho','Hiragino Mincho ProN','Noto Serif CJK JP','Noto Serif JP',serif" font-weight="700"><text x="60" y="104" font-size="78" transform="rotate(-5 60 80)">故</text><text x="126" y="160" font-size="74" transform="rotate(4 126 140)">障</text><text x="172" y="232" font-size="76" transform="rotate(-3 172 210)">中</text></g>${S('M20 214q22 -10 26 2t28 -4M24 232q14 8 50 -2', '#1a1018', 4)}</svg>`
