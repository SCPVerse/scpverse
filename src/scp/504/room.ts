// SCP-504 for the rest of the site: its room in the building and its cover.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, g, many, man, P, R, S, shade, type Draw } from '../../views/rooms/art'
import { C as c, E as e, G, O, P as p, R as r, S as s, X, type Emblem } from '../../ui/cover-ink'

const star = (k: number, col = '#4f8f3a') => P(`M0 ${-k * 0.8}L${-k * 0.9} ${-k * 1.1}L${-k * 0.45} ${-k * 0.55}L${-k * 0.75} ${-k * 0.1}L0 ${-k * 0.5}L${k * 0.75} ${-k * 0.1}L${k * 0.45} ${-k * 0.55}L${k * 0.9} ${-k * 1.1}z`, col)
const tom = (x: number, y: number, k: number) => at(x, y, E(0, 0, k * 1.06, k * 0.94, '#d9432c') + E(-k * 0.4, -k * 0.35, k * 0.24, k * 0.14, '#ff9a78') + star(k))
const mess = (x: number, y: number, k: number) => at(x, y, E(0, 0, k * 1.15, k, '#c23620') + many(8, (i) => C(Math.cos(i * 0.83) * k * (0.95 + (i % 3) * 0.32), Math.sin(i * 0.83) * k * (0.9 + (i % 2) * 0.3), k * (0.34 - (i % 3) * 0.09), '#c23620')) + S(`M${-k * 0.4} 0v${k * 2}M${k * 0.5} 0v${k * 1.5}`, '#c23620', k * 0.22) + E(k * 0.05, -k * 0.05, k * 0.78, k * 0.62, '#e4512f') + C(k * 0.2, -k * 0.2, k * 0.14, '#f9e09a') + C(-k * 0.3, k * 0.1, k * 0.14, '#f9e09a'))

/** Padded yellow walls, a plant in a pot, a recorder that has seen better days, and a masked guard being careful. */
export const room504: Draw = (w, h) => {
  const f = h - 9
  const px = w * 0.24
  const tx = w * 0.62
  const ty = f - 30
  const q = 15
  const top = 7
  const cols = Math.floor((w - 24) / q)
  const rows = Math.floor((f - 26 - top) / q)
  const pad = many(cols * rows, (i) => {
    const x = 12 + (i % cols) * ((w - 24) / cols)
    const y = top + Math.floor(i / cols) * q
    const a = (w - 24) / cols
    return (i + Math.floor(i / cols)) % 2 ? S(`M${x + a * 0.3} ${y + 2}v${q - 4}M${x + a * 0.7} ${y + 2}v${q - 4}`, '#b98a34', 2) : S(`M${x + 2} ${y + q * 0.3}h${a - 4}M${x + 2} ${y + q * 0.7}h${a - 4}`, '#b98a34', 2)
  })
  const leaf = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M0 0Q5 -7 12 -3Q17 -5 21 0Q17 5 12 3Q5 7 0 0z', a % 2 ? '#3f7d3a' : '#559043')}</g>`
  return box(w, h, '#e2b652', '#3f6a50', { dado: '#c99a3e' }) + pad
    + mess(tx + 16, ty - 44, 8) + mess(tx - 14, ty - 36, 5) + (w > 180 ? mess(tx + 34, ty - 22, 5) : '')
    + shade(px, f, 14) + S(`M${px} ${f - 14}Q${px - 6} ${f - 40} ${px} ${f - 74}`, '#4c7a36', 2.500) + S(`M${px + 2} ${f - 14}V${f - 80}`, '#b98d54', 1.500)
    + g('a-sway', many(4, (i) => leaf(px, f - 28 - i * 14, i % 2 ? -27 : -13) + leaf(px, f - 34 - i * 13, i % 2 ? 202 : 193)) + tom(px - 9, f - 32, 4.600) + tom(px + 10, f - 42, 4.600) + tom(px - 8, f - 56, 4.600) + tom(px + 8, f - 66, 4), '--r:1.5deg')
    + P(`M${px - 9} ${f - 15}h18l-3 15h-12z`, '#b5552f') + R(px - 10.500, f - 17, 21, 4, '#cc6a3e', 1)
    + shade(tx, f, 20) + R(tx - 21, ty, 42, 4.500, '#ab7d49', 1) + R(tx - 18, ty + 4, 4, f - ty - 4, dk('#ab7d49', 0.3)) + R(tx + 14, ty + 4, 4, f - ty - 4, dk('#ab7d49', 0.3))
    + R(tx - 14, ty - 20, 28, 20, '#2c3431', 2) + C(tx - 7, ty - 11, 5, '#59635d') + C(tx - 7, ty - 11, 2, '#1a201e') + C(tx + 6, ty - 12, 4.500, '#5a3520') + `<g transform="translate(${tx + 6} ${ty - 12})"><g class="a-spin" style="--t:5s">${S('M0 -2v4M-2 0h4', '#efe6cc', 1.200)}</g></g>` + R(tx - 12, ty - 4, 24, 2.500, '#efe6cc')
    + S(`M${tx + 10} ${ty - 20}v5M${tx + 3} ${ty - 20}v3`, '#c23620', 2)
    + (w > 150 ? man(w * 0.87, f, { f: -1, coat: '#5a7a55', s: 1, hat: 'hood', a: 24 }) : '')
}
export const ink504: [string, string] = ['#e2b652', '#d9432c']
export const note504: Text = { en: 'Nobody be funny in here. That includes you, Martin.', 'pt-BR': 'Aqui ninguém faz graça. Isso inclui você, Marcos.' }
export const hear504 = 'botao'

/** The cover: a tomato that has just heard one, and the loudspeaker it is going for. */
export const emblem504: Emblem = ['w', 'l', ({ d, l }) =>
  p('M0 0h400v440H0z', '#e2b652') + X(5, (i) => X(5, (j) => ((i + j) % 2 ? s(`M${j * 80 + 22} ${i * 88 + 10}v68M${j * 80 + 58} ${i * 88 + 10}v68`, '#c08f36', 13) : s(`M${j * 80 + 8} ${i * 88 + 28}h64M${j * 80 + 8} ${i * 88 + 62}h64`, '#c08f36', 13))))
  + r(262, 40, 220, 360, d, 18) + c(392, 220, 118, '#4b5851') + O(392, 220, 92, d, 10) + O(392, 220, 60, d, 10) + c(392, 220, 30, d) + r(284, 58, 60, 22, l, 4)
  + s('M-10 160H84M-10 224H58M-10 288H78', l, 15)
  + G('translate(168 226) rotate(8)', e(0, 0, 108, 78, '#d9432c') + p('M20 -76Q112 -62 108 4Q104 72 12 78Q84 40 72 -14Q62 -56 20 -76z', '#a82c1a') + e(-26, -34, 30, 12, '#ff9a78', -14) + G('translate(-84 -26) rotate(-62)', p('M0 10L-52 -8L-24 -20L-44 -58L-8 -30L6 -70L20 -30L56 -52L32 -14L60 4z', '#4f8f3a') + s('M4 -18Q2 -52 -16 -70', '#7fc27a', 11)))
  + X(6, (i) => c([40, 22, 66, 30, 74, 14][i], [120, 252, 330, 194, 134, 326][i], [9, 7, 11, 6, 6, 9][i], '#d9432c'))]
