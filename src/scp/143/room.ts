// SCP-143 for the rest of the site: its room in the building, and its cover. A window onto the valley, a blind of pink
// slats half way down, and the paper that says when the wind is over.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, many, P, R, S, shade, type Draw, type Shape } from '../../views/rooms/art'
import { C as c, G, P as p, S as s, X, type Emblem } from '../../ui/cover-ink'

const n = (v: number) => Math.round(v * 10) / 10
const PLUM = '#2b2036', GREY = '#a19dab', BLUE = '#34467f'
/** A petal along +x from its foot, with the notch at the tip. */
const petal = (l: number, w: number) => `M0 0C${n(l * 0.12)} ${n(-w * 0.34)} ${n(l * 0.42)} ${n(-w * 0.62)} ${n(l * 0.78)} ${n(-w * 0.45)}Q${n(l * 0.95)} ${n(-w * 0.34)} ${n(l)} ${n(-w * 0.13)}Q${n(l * 0.955)} ${n(-w * 0.05)} ${n(l * 0.925)} 0Q${n(l * 0.955)} ${n(w * 0.05)} ${n(l)} ${n(w * 0.13)}Q${n(l * 0.95)} ${n(w * 0.34)} ${n(l * 0.78)} ${n(w * 0.45)}C${n(l * 0.42)} ${n(w * 0.62)} ${n(l * 0.12)} ${n(w * 0.34)} 0 0z`

export const room143: Draw = (w, h) => {
  const f = h - 9
  const x = w * 0.16, ww = w * 0.68, y = h * 0.16, hh = h * 0.5, g = y + hh * 0.72
  const q = Math.min(1.05, ww / 165)
  const tree = (tx: number, k: number) => S(`M${n(tx)} ${n(g + 5)}V${n(g - 13 * k)}M${n(tx)} ${n(g - 9 * k)}l${n(-8 * k)} ${n(-9 * k)}M${n(tx)} ${n(g - 11 * k)}l${n(8 * k)} ${n(-9 * k)}`, GREY, 2.6 * k) + E(tx - 8 * k, g - 21 * k, 12 * k, 8 * k, '#e7aebf') + E(tx + 9 * k, g - 22 * k, 12 * k, 8 * k, '#f0bccb') + E(tx, g - 28 * k, 13 * k, 8 * k, '#fbdfe2')
  const sh = (hh * 0.42) / 4
  return box(w, h, '#f1e2cb', '#cfae8c', { dado: '#e3cba9' })
    + R(x - 5, y - 5, ww + 10, hh + 10, '#b08a6b', 1) + R(x, y, ww, hh, '#cfe3da') + R(x, g, ww, y + hh - g, '#7fa577')
    + tree(x + ww * 0.17, q) + tree(x + ww * 0.42, q * 0.66) + tree(x + ww * 0.61, q * 0.68) + tree(x + ww * 0.83, q)
    + many(9, (i) => E(x + ww * (0.06 + i * 0.11), g + 5 + (i % 3) * ((y + hh - g) / 4), 5, 1.5, i % 2 ? '#fbdfe2' : '#efb3c4'))
    // the blind, half way: pink slats, and one patched with paper
    + many(4, (i) => R(x, y + i * sh, ww, sh, i === 2 ? '#fffaf0' : i % 2 ? '#f0c3cf' : '#f6d5da', 0, i === 2 ? '' : 'opacity=".88"') + R(x, y + (i + 1) * sh - 1.6, ww, 1.6, GREY)) + R(x, y + sh * 4 - 1, ww, 4, '#8d6c55') + R(x + ww / 2 - 11, y + sh * 4 - 1.5, 22, 6, '#d9b592', 3)
    // the paper
    + at(x + ww * 0.86, y - 2, R(-3, 0, 6, hh * 0.62, '#fffdf8') + R(-3, hh * 0.16, 6, 4, BLUE) + R(-3, hh * 0.31, 6, 4, BLUE), 'a-sway')
    // the bench with the frame, three petals in it
    + shade(w * 0.5, f, w * 0.2) + R(w * 0.27, f - 24, w * 0.46, 5, '#a97f60', 1) + R(w * 0.27, f - 19, w * 0.46, 2, dk('#a97f60', 0.3)) + R(w * 0.3, f - 17, 4, 17, dk('#a97f60', 0.2)) + R(w * 0.7 - 4, f - 17, 4, 17, dk('#a97f60', 0.2))
    + R(w * 0.37, f - 33, w * 0.26, 9, GREY, 1) + R(w * 0.37 + 2, f - 31.5, w * 0.26 - 4, 6, '#5f5265') + many(3, (i) => at(w * 0.37 + 3 + i * 7, f - 28.5, P(petal(10, 6), i % 2 ? '#fbdfe2' : '#f0b3c4')))
    + C(x + 3, y + hh * 0.42 + 9, 1.8, BLUE)
}
export const ink143: [string, string] = ['#f1e2cb', PLUM]
export const shape143: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note143: Text = { en: 'Before you go in, look at the paper by the window. If it moves, sit down and wait with the rest of us.', 'pt-BR': 'Antes de entrar, olhe o papel da janela. Se ele estiver mexendo, sente e espere com a gente.' }
export const hear143 = 'vento'

/** The cover: one petal in the air has gone through the paper, and the two halves are coming apart. */
export const emblem143: Emblem = ['w', 'l', ({ w }) => {
  const bough = (x: number, y: number, k: number) => X(7, (i) => c(x + Math.cos(i * 0.9) * 30 * k, y + Math.sin(i * 0.9) * 20 * k, 21 * k, '#d995ac')) + X(6, (i) => c(x + Math.cos(i * 1.05 + 0.4) * 24 * k, y - 7 * k + Math.sin(i * 1.05) * 15 * k, 17 * k, '#f0b9c8')) + X(5, (i) => c(x + 5 * k + Math.cos(i * 1.3) * 16 * k, y - 14 * k + Math.sin(i * 1.3) * 9 * k, 11 * k, '#fde3e4'))
  return p('M0 0h400v440H0z', '#bcd9d6') + p('M0 210Q90 176 190 200T400 184V440H0z', '#9fc4c0') + p('M0 300Q120 268 230 290T400 280V440H0z', '#7ba79c')
    + s('M-10 92Q70 96 118 62T214 40M92 80Q120 104 150 108M34 94Q48 58 82 34', '#7f7b8b', 13) + s('M-10 88Q70 92 118 58T214 36', '#b9b6c0', 4)
    + bough(38, 40, 1.25) + bough(112, 34, 1.1) + bough(160, 108, 0.86) + bough(212, 34, 0.94) + bough(20, 116, 0.9)
    // the paper, cut on the slant
    + p('M262 0h62v190l-62 38z', '#c9a9b0') + p('M254 0h62v184l-62 38z', '#fffdf8') + p('M254 62h62v26h-62zM254 118h62v26h-62z', BLUE)
    + G('rotate(13 280 330)', p('M262 268l62 -38v176h-62z', '#6b968c') + p('M254 262l62 -38v176h-62z', '#fffdf8') + p('M254 318h62v26h-62z', BLUE))
    // the petal
    + G('translate(66 330) rotate(-31)', G('translate(6 12)', p(petal(214, 150), '#5d8a80')) + p(petal(214, 150), '#e896ae') + p('M26 -14C54 -62 98 -80 160 -60Q196 -48 204 -18L186 0Q96 -34 26 -14z', '#f7c3cf') + s('M30 0Q100 -4 176 0M32 7Q96 30 160 34M32 -8Q92 -30 158 -36', '#cf7391', 3) + s('M60 -44Q104 -66 152 -48', '#ffffff', 9) + `<path d="${petal(214, 150)}" fill="none" stroke="#fffdf8" stroke-width="6" stroke-linejoin="round"/>`)
    + X(5, (i) => G(`translate(${[30, 96, 352, 206, 366][i]} ${[212, 402, 250, 400, 402][i]}) rotate(${[20, -40, 70, 14, -24][i]})`, p(petal(30, 22), i % 2 ? '#fde3e4' : '#f0b9c8')))
    + p('M0 440h400v160H0z', w)
}]
