// The places the walk with Mr. Lost goes through. Units: a person is 200 tall and stands on y = 0. Everything is a
// function of where the camera is, so a place looks the same whichever way the visitor walks. Green is his alone.
import type { Lang } from '../../i18n'
import { drawMan, type Pose } from '../../views/lost/920-man'
import { SIGN } from './lines'

export type G = CanvasRenderingContext2D
export type Place = 'hall' | 'town' | 'snow' | 'sand' | 'sea'
export type Seam = 'wall' | 'cloud'
export const INK = '#2a2036'
export const RUST = '#c4512f'
/** What the camera sees, in units. */
export interface View { cam: number; w: number; top: number; bot: number; L: Lang; k: number }

const rnd = (i: number) => { const a = Math.sin(i * 91.7 + 47.3) * 43758.5453; return a - Math.floor(a) }
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill() }
const poly = (g: G, c: string, ...p: number[]) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill() }
const oval = (g: G, c: string, x: number, y: number, a: number, b = a, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7); g.fill() }
const line = (g: G, c: string, w: number, ...p: number[]) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke() }
const text = (g: G, t: string, x: number, y: number, s: number, c = INK, a: CanvasTextAlign = 'center', weight = 800) => { g.fillStyle = c; g.font = `${weight} ${s}px Archivo, sans-serif`; g.textAlign = a; t.split('\n').forEach((l, i) => g.fillText(l, x, y + i * s * 1.22)) }
/** Things at a distance: `par` 1 is where the walkers are, 0 never moves. */
const row = (v: View, par: number, gap: number, wide: number, f: (x: number, i: number) => void) => {
  const off = v.cam * (1 - par)
  for (let i = Math.floor((v.cam - v.w / 2 - wide - off) / gap); i * gap + off < v.cam + v.w / 2 + wide; i++) f(i * gap + off, i)
}
const L0 = (v: View) => v.cam - v.w / 2 - 20
const all = (g: G, v: View, c: string, y: number, h: number) => box(g, c, L0(v), y, v.w + 40, h)
/** A ridge that rolls on for ever. */
const ridge = (g: G, v: View, par: number, y: number, amp: number, c: string, seed: number) => {
  g.fillStyle = c
  g.beginPath()
  g.moveTo(L0(v), 0)
  const off = v.cam * (1 - par)
  for (let x = L0(v); x <= v.cam + v.w / 2 + 30; x += 24) { const u = (x - off) / 260 + seed; g.lineTo(x, y - amp * (0.5 + 0.32 * Math.sin(u) + 0.18 * Math.sin(u * 2.3 + seed))) }
  g.lineTo(v.cam + v.w / 2 + 30, 0)
  g.fill()
}

/** The Hall 4 plate: the same one everywhere. */
export const plate = (g: G, L: Lang, x: number, y: number, n: string, s = 1) => {
  box(g, 'rgb(42 32 54 / 0.18)', x - 66 * s, y - 20 * s, 136 * s, 48 * s, 4 * s)
  box(g, '#fffdf7', x - 68 * s, y - 24 * s, 136 * s, 48 * s, 4 * s)
  text(g, `${SIGN.ward[L]} ${n}`, x, y + 11 * s, 31 * s)
}
const arrow = (g: G, x: number, y: number, s: number, a: number, c = INK) => { g.save(); g.translate(x, y); g.rotate(a); line(g, c, 5 * s, -14 * s, 0, 13 * s, 0); line(g, c, 5 * s, 4 * s, -9 * s, 14 * s, 0, 4 * s, 9 * s); g.restore() }

function hall(g: G, v: View) {
  all(g, v, '#f7ecd2', v.top, -v.top)
  all(g, v, '#eeb285', -92, 92)
  all(g, v, '#d98c5c', -97, 6)
  all(g, v, '#7d4f3a', -12, 12)
  all(g, v, '#e3c79d', 0, v.bot)
  row(v, 1, 150, 90, (x) => line(g, 'rgb(125 79 58 / 0.2)', 2, x, 0, x - 60, v.bot))
  all(g, v, 'rgb(125 79 58 / 0.16)', 58, 2)
  row(v, 1, 330, 150, (i) => { const x = i - 30; line(g, '#7d4f3a', 3, x + 40, v.top, x + 40, -470); poly(g, '#7d4f3a', x + 26, -470, x + 54, -470, x + 76, -444, x + 4, -444); box(g, '#fffbe6', x + 8, -444, 64, 6); poly(g, 'rgb(255 251 224 / 0.5)', x + 6, -438, x + 74, -438, x + 150, 0, x - 70, 0) })
}
const wardDoor = (g: G, v: View, x: number, n: string) => {
  box(g, '#7d4f3a', x - 66, -246, 132, 246)
  box(g, '#6886a3', x - 58, -238, 116, 238)
  box(g, '#7d9ab5', x - 58, -238, 116, 10)
  box(g, '#fff3cf', x - 20, -206, 40, 62, 4)
  box(g, '#fffdf7', x + 38, -118, 9, 26, 4)
  box(g, '#59748f', x - 58, -34, 116, 22)
  for (const d of [-46, 46]) line(g, '#7d4f3a', 4, x + d, -330, x + d, -246)
  plate(g, v.L, x, -331, n)
}
function hallProps(g: G, v: View, x0: number, len: number, o: Extra) {
  const n = o.visit % 2 ? ['3', '1', '2'] : ['1', '2', '3']
  n.forEach((d, i) => wardDoor(g, v, x0 + len * [0.37, 0.57, 0.75][i], d))
  // somebody is changing the signs, and is not here to ask
  const x = x0 + len * 0.9
  line(g, '#b98a4e', 7, x - 30, 0, x - 8, -196)
  line(g, '#b98a4e', 7, x + 30, 0, x + 8, -196)
  for (let i = 0; i < 5; i++) { const h = 28 + i * 36, w = 27 - i * 4; line(g, '#d9ab68', 6, x - w, -h, x + w, -h) }
  box(g, '#d9ab68', x - 15, -202, 30, 9, 2)
  box(g, RUST, x - 9, -218, 18, 16, 2)
  g.save()
  g.translate(x - 84, -21)
  g.rotate(-0.13)
  box(g, '#fffdf7', -58, -22, 116, 42, 4)
  text(g, SIGN.exit[v.L], 0, 9, 26, RUST)
  g.restore()
}

function town(g: G, v: View) {
  all(g, v, '#ffd4a6', v.top, -v.top)
  all(g, v, '#ffe2b8', -330, 330)
  oval(g, '#fff4d2', v.cam + v.w * 0.24, -300, 62)
  ridge(g, v, 0.12, -92, 130, '#f1ae84', 1.7)
  row(v, 0.32, 118, 130, (x, i) => { const h = 128 + rnd(i) * 96, w = 118; box(g, ['#d98a78', '#e39d7c', '#cf7f7d'][((i % 3) + 3) % 3], x, -h, w + 1, h); poly(g, '#a95c62', x - 5, -h, x + w / 2, -h - 38, x + w + 5, -h); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) box(g, rnd(i * 7 + a * 3 + b) > 0.45 ? '#ffe9a8' : '#a95c62', x + 24 + a * 48, -h + 24 + b * 50, 22, 28, 2) })
  row(v, 0.62, 236, 240, (x, i) => {
    const h = 196 + rnd(i + 40) * 90, c = ['#fff1dc', '#e8b4a0', '#a9bfd6', '#f3cf86'][((i % 4) + 4) % 4]
    box(g, c, x, -h, 214, h); box(g, '#8a4a50', x - 8, -h - 16, 230, 18, 2); box(g, 'rgb(42 32 54 / 0.08)', x, -40, 214, 40)
    for (let a = 0; a < 3; a++) { box(g, '#8a4a50', x + 22 + a * 62, -h + 26, 44, 58, 3); box(g, rnd(i * 5 + a) > 0.4 ? '#ffe9a8' : '#5f7391', x + 26 + a * 62, -h + 30, 36, 50); box(g, '#fff8ec', x + 43 + a * 62, -h + 30, 3, 50) }
    box(g, '#8a4a50', x + 84, -92, 46, 92, 3); oval(g, '#ffe9a8', x + 120, -46, 3)
  })
  all(g, v, '#d9b596', -8, 34)
  all(g, v, '#b98d78', 24, 8)
  all(g, v, '#94737a', 32, v.bot)
  row(v, 1, 46, 60, (x, i) => { for (let j = 0; j < 7; j++) oval(g, 'rgb(255 226 190 / 0.13)', x + (j % 2) * 23 + rnd(i + j) * 6, 48 + j * 21, 15, 5) })
}
function townProps(g: G, v: View, x0: number, len: number) {
  const s = x0 + len * 0.17
  line(g, INK, 7, s, 6, s, -418)
  line(g, INK, 6, s, -418, s + 34, -432)
  oval(g, '#fffbe6', s + 38, -420, 13, 16)
  box(g, '#fffdf7', s - 82, -386, 164, 70, 4)
  text(g, `${SIGN.ward[v.L]} 4`, s, -358, 27)
  text(g, '300 m', s - 24, -327, 24)
  arrow(g, s + 44, -335, 1, 0)
  // a bakery, which is where the voice says they have arrived
  const b = x0 + len * 0.52
  box(g, '#fbe6c8', b - 160, -278, 320, 282)
  box(g, '#8a4a50', b - 170, -292, 340, 18, 3)
  text(g, SIGN.bakery[v.L], b, -240, 32, '#8a4a50')
  box(g, '#8a4a50', b - 138, -160, 176, 116, 4)
  box(g, '#ffedb4', b - 132, -154, 164, 104, 2)
  for (let i = 0; i < 6; i++) { const [a, c] = [b - 104 + (i % 3) * 54, i < 3 ? -112 : -62]; oval(g, '#c97a37', a, c, 23, 12); for (let j = -1; j < 2; j++) line(g, '#f0b873', 3, a + j * 10 - 3, c - 5, a + j * 10 + 3, c + 3) }
  box(g, '#b98d78', b - 132, -101, 164, 5)
  box(g, '#8a4a50', b + 58, -186, 80, 190, 3)
  box(g, '#ffedb4', b + 66, -178, 64, 110, 2)
  for (let i = 0; i < 10; i++) { const a = b - 156 + i * 31.2; poly(g, i % 2 ? '#fffdf7' : RUST, a, -218, a + 31.2, -218, a + 35, -168, a + 3, -168); oval(g, i % 2 ? '#fffdf7' : RUST, a + 19, -168, 16, 8) }
}

function snow(g: G, v: View) {
  all(g, v, '#d9e4f1', v.top, -v.top)
  all(g, v, '#e8eff7', -260, 260)
  row(v, 0.1, 300, 320, (x, i) => { const h = 150 + rnd(i) * 130; poly(g, '#b9c9df', x - 190, 0, x, -h, x + 190, 0); poly(g, '#f6faff', x - 46, -h + 36 * (h / 150), x, -h, x + 46, -h + 36 * (h / 150), x + 18, -h + 44 * (h / 150), x - 8, -h + 32 * (h / 150)) })
  ridge(g, v, 0.3, -30, 66, '#cfdcec', 4.1)
  ridge(g, v, 0.6, -6, 44, '#e3ecf6', 0.6)
  all(g, v, '#fbfdff', -10, v.bot + 10)
  ridge(g, v, 0.85, 2, 20, '#fbfdff', 2.2)
  row(v, 1, 210, 120, (x, i) => { line(g, '#d5e1ef', 4, x, 86 + rnd(i) * 70, x + 60 + rnd(i + 3) * 50, 84 + rnd(i) * 70) })
}
const print = (g: G, x: number, y: number, d: number, c = '#b7c8de') => { oval(g, c, x, y, 12, 4); oval(g, c, x - 15 * d, y, 6, 3.4) }
function snowProps(g: G, v: View, x0: number, len: number, o: Extra) {
  const s = x0 + len * 0.62
  line(g, '#8b6b58', 9, s, 4, s, -376)
  g.save()
  g.translate(s, -348)
  g.rotate(Math.sin(o.shake * 21) * 0.05 * Math.max(0, 1 - o.spin))
  // the post turns, and with it the way
  const c = Math.cos(o.spin * Math.PI)
  g.scale(Math.abs(c) < 0.06 ? 0.06 : Math.abs(c), 1)
  const d = c < 0 ? -1 : 1
  poly(g, '#fffdf7', -78 * d, -30, 66 * d, -30, 96 * d, 0, 66 * d, 30, -78 * d, 30)
  g.strokeStyle = '#8b6b58'; g.lineWidth = 3; g.stroke()
  text(g, `${SIGN.ward[v.L]} 4`, -4 * d, 11, 31)
  g.restore()
  poly(g, '#ffffff', s - 34, -377, s - 10, -387, s + 16, -385, s + 34, -377)
  poly(g, '#ffffff', s - 40, 6, s - 12, -14, s + 14, -12, s + 44, 6)
  // two people came through here, side by side, not long ago
  for (let a = x0 + len * 0.2, i = 0; a < s - 50; a += 60, i++) { print(g, a, 10 + (i % 2) * 11, 1); print(g, a + 88, 40 + (i % 2) * 11, 1) }
}
/** Snow that hangs in the air: it moves only as they do. */
const flakes = (g: G, v: View) => { for (const [par, s, n] of [[0.8, 2.6, 0], [1.35, 4.4, 50]] as const) row(v, par, 74, 10, (x, i) => { for (let j = 0; j < 3; j++) { const y = v.top + ((rnd(i * 3 + j + n) + v.cam * 0.0004 * (j % 2 ? 1 : -1)) % 1 + 1) % 1 * (v.bot - v.top); oval(g, '#ffffff', x + rnd(i + j * 9 + n) * 70, y, s) } }) }

function sand(g: G, v: View) {
  all(g, v, '#ffe7ad', v.top, -v.top)
  all(g, v, '#ffd98b', -230, 230)
  oval(g, '#fffbe4', v.cam - v.w * 0.2, v.top * 0.6, 50)
  ridge(g, v, 0.14, -40, 118, '#f2bd6c', 3.3)
  ridge(g, v, 0.34, -14, 84, '#e8a656', 0.4)
  ridge(g, v, 0.62, 2, 48, '#efb769', 5.2)
  all(g, v, '#f6ca80', -4, v.bot + 4)
  row(v, 1, 190, 150, (x, i) => { const y = 26 + rnd(i) * 110; g.strokeStyle = '#e4ab5c'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 10, x + 80, y); g.quadraticCurveTo(x + 110, y + 8, x + 140, y); g.stroke() })
}

function sandProps(g: G, v: View, x0: number, len: number) {
  // the wind has been at this one: it points into the ground
  const s = x0 + len * 0.6
  g.save()
  g.translate(s, 8)
  g.rotate(0.13)
  line(g, '#8b6b58', 9, 0, 0, 0, -372)
  g.translate(0, -346)
  g.rotate(1.32)
  poly(g, '#fffdf7', -78, -30, 66, -30, 96, 0, 66, 30, -78, 30)
  g.strokeStyle = '#8b6b58'; g.lineWidth = 3; g.stroke()
  text(g, `${SIGN.ward[v.L]} 4`, -4, 11, 31)
  g.restore()
  poly(g, '#efb769', s - 52, 12, s - 14, -14, s + 18, -12, s + 56, 12)
}

function sea(g: G, v: View) {
  all(g, v, '#f9c8c4', v.top, -v.top)
  all(g, v, '#ffdccb', -300, 300)
  oval(g, '#fff6e2', v.cam + v.w * 0.3, -86, 54)
  row(v, 0.08, 330, 160, (x, i) => { const y = -300 - rnd(i) * 130; box(g, '#fff0e6', x, y, 170, 17, 9); box(g, '#fff0e6', x + 34, y - 13, 84, 20, 10) })
  all(g, v, '#4f8fbd', -84, 84)
  all(g, v, '#6aa7cd', -84, 12)
  row(v, 0.35, 96, 70, (x, i) => { box(g, '#bfe0ee', x, -64 + rnd(i) * 34, 26 + rnd(i + 5) * 34, 3, 2) })
  all(g, v, '#a9d4e4', -26, 12)
  all(g, v, '#fdf3dc', -15, 5)
  all(g, v, '#f3dfb6', -10, 86)
  all(g, v, '#e2c893', 66, 12)
  all(g, v, '#a9d4e4', 78, 14)
  all(g, v, '#5c9ac4', 90, v.bot)
  row(v, 1, 130, 90, (x, i) => { box(g, '#bfe0ee', x + rnd(i) * 40, 112 + rnd(i + 2) * 60, 50, 4, 2); if (i % 2) { oval(g, '#fff8e8', x, 36 + rnd(i) * 18, 6, 4); line(g, '#dcbf87', 2.4, x + 50, 44, x + 82, 42) } })
}
/** Where things are at Site-207, from the start of the place. */
export const BENCH = (len: number) => len * 0.5 + 350
function seaProps(g: G, v: View, x0: number, len: number, o: Extra) {
  const b = x0 + len * 0.5
  // the dish still listens
  line(g, '#6b6470', 7, b + 118, -286, b + 118, -330)
  g.save(); g.translate(b + 118, -340); g.rotate(-0.6); g.fillStyle = '#e9e2da'; g.beginPath(); g.arc(0, 0, 34, 0, Math.PI); g.fill(); line(g, '#6b6470', 4, 0, 0, 0, -26); oval(g, RUST, 0, -28, 5); g.restore()
  box(g, 'rgb(42 32 54 / 0.13)', b - 266, -4, 716, 12, 6)
  box(g, '#ece5dc', b - 250, -268, 500, 272)
  box(g, '#d6ccc2', b - 262, -286, 524, 22, 3)
  box(g, RUST, b - 250, -222, 500, 44)
  text(g, 'SITE-207', b - 4, -189, 34, '#fffdf7')
  box(g, '#5f5a6b', b - 232, -150, 92, 154, 3)
  box(g, '#ffe6a3', b - 224, -142, 60, 146)
  poly(g, '#7d788a', b - 164, -142, b - 144, -150, b - 144, 8, b - 164, 4)
  box(g, '#5f5a6b', b + 158, -152, 70, 66, 3)
  box(g, '#ffe6a3', b + 163, -147, 60, 56)
  // two mugs on the sill, gone cold
  box(g, '#fffdf7', b + 174, -104, 12, 13, 2); box(g, '#fffdf7', b + 194, -104, 12, 13, 2); box(g, '#5f5a6b', b + 158, -91, 70, 5)
  box(g, '#8b6b58', b - 106, -168, 166, 96, 3)
  box(g, '#fffdf7', b - 100, -162, 154, 84, 2)
  text(g, SIGN.please[v.L], b - 23, -134, 17.5, INK, 'center', 700)
  // the bench
  const s = x0 + BENCH(len)
  if (o.glow) oval(g, `rgb(255 250 214 / ${0.75 * o.glow})`, s, -30, 104, 62)
  for (const d of [-50, 50]) line(g, '#5f5a6b', 7, s + d, 4, s + d, -44)
  box(g, '#a86f45', s - 70, -86, 140, 11, 3); box(g, '#a86f45', s - 70, -68, 140, 11, 3); box(g, '#bb8152', s - 74, -50, 148, 13, 3)
}

export interface Extra { visit: number; spin: number; shake: number; glow: number }
export const back = (g: G, v: View, p: Place) => ({ hall, town, snow, sand, sea })[p](g, v)
export const props = (g: G, v: View, p: Place, x0: number, len: number, o: Extra) => {
  if (p === 'hall') hallProps(g, v, x0, len, o)
  if (p === 'town') townProps(g, v, x0, len)
  if (p === 'snow') snowProps(g, v, x0, len, o)
  if (p === 'sand') sandProps(g, v, x0, len)
  if (p === 'sea') seaProps(g, v, x0, len, o)
}
export const air = (g: G, v: View, p: Place) => { if (p === 'snow') flakes(g, v) }

/** The wall at the end of the corridor, cut through. `o`: how far the leaf is open. */
export function doorway(g: G, v: View, x: number, o: number) {
  box(g, '#c8a274', x - 26, v.top, 52, -v.top - 250)
  box(g, '#7d4f3a', x - 26, v.top, 5, -v.top - 250)
  box(g, '#7d4f3a', x + 21, v.top, 5, -v.top - 250)
  box(g, '#7d4f3a', x - 32, -258, 64, 12, 2)
  box(g, '#7d4f3a', x - 26, -3, 52, 6)
  // seen from the side a shut door is a line; open, it swings away from whoever walks in
  const w = 12 + o * 74
  poly(g, '#59748f', x + 8, -246, x + 8 + w, -246 + o * 16, x + 8 + w, -o * 12, x + 8, 0)
  if (o > 0.4) { poly(g, '#fff3cf', x + 8 + w * 0.36, -200, x + 8 + w * 0.7, -196, x + 8 + w * 0.7, -140, x + 8 + w * 0.36, -141); oval(g, '#fffdf7', x + 8 + w * 0.86, -104, 5) }
}
export const doorPlate = (g: G, v: View, x: number) => { for (const d of [-46, 46]) line(g, '#7d4f3a', 4, x + d, -330, x + d, -250); line(g, '#7d4f3a', 8, x - 50, -252, x + 50, -252); plate(g, v.L, x, -333, '4', 1.12) }
/** A cloud that came down to the ground. `a` is how much of it there is. */
export function cloud(g: G, v: View, x: number, a: number, c = '#ffffff', wide = 1) {
  if (a <= 0.01) return
  g.save()
  g.globalAlpha = Math.min(1, a)
  // one body with a scalloped edge, and a little shade inside it
  const n = Math.ceil((v.bot - v.top) / 74)
  box(g, c, x - 78 * wide, v.top, 156 * wide, v.bot - v.top)
  for (let i = 0; i <= n; i++) for (const d of [-1, 1]) { const r = (56 + rnd(i * 2 + d) * 34) * wide; oval(g, c, x + d * (62 + rnd(i + d * 7) * 34) * wide, v.top + i * 74 + d * 16, r, r * 0.82) }
  for (let i = 0; i < n; i++) { g.strokeStyle = 'rgb(120 140 175 / 0.2)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(x + (rnd(i + 3) - 0.5) * 120 * wide, v.top + 40 + i * 74, 26 + rnd(i) * 14, 3.5, 5.7); g.stroke() }
  g.restore()
}

// ------------------------------------------------------------------ whoever is taking him there
const COAT: Record<string, string> = { '#4f9b37': '#c4512f', '#3a7827': '#9c3d22', '#2c5e1d': '#742a16', '#66b04b': '#d96a48', '#468c30': '#b34727', '#dff0d3': '#fbe3cf', '#4a6b94': '#3d3a55', '#385272': '#2d2a42', '#93abc6': '#5b5777', '#dba77d': '#a9714c', '#c48c62': '#8a5836', '#2b2220': '#6e6a72', '#1b1513': '#57535c' }
const same = (c: unknown) => (typeof c === 'string' ? COAT[c] ?? c : c)
/** The same bones as his, in a rust coat with grey hair: whatever `drawMan` paints passes through here. */
export function dyed(g: G): G {
  const own: Record<string | symbol, unknown> = {}
  return new Proxy(g, {
    get(t, k) { if (own[k]) return own[k]; const f = Reflect.get(t, k, t) as unknown; return typeof f === 'function' ? (own[k] = (f as () => unknown).bind(t)) : f },
    set(t, k, c) { Reflect.set(t, k, k === 'fillStyle' || k === 'strokeStyle' ? same(c) : c, t); return true },
  })
}
export const person = (g: G, x: number, y: number, p: Pose, ph: number, flat = true) => {
  if (flat) oval(g, 'rgb(42 32 54 / 0.16)', x, y + 2, 30, 6)
  g.save()
  g.translate(x, y)
  drawMan(g, p, ph)
  g.restore()
}
