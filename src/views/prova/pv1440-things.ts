// SCP-1440: the deck, drawn card by card, and the things that change hands on the counter. Every drawing has its middle at
// the origin of the current transform. A card is 100 by 150.
import { SUIT } from './pv1440-words'
import type { Face, Suit } from './pv1440-deal'
import { clamp, hand, lerp, POSE, type G } from './pv1440-hand'

export const INK = '#33172b'
const CREAM = '#f8eed6'
const HUE: Record<Suit, [string, string]> = { o: ['#e2a11f', '#a4470f'], c: ['#cf3b2e', '#7c1722'], e: ['#3c6fae', '#1f3565'], p: ['#4d8a3f', '#23502c'] }
const box = (g: G, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
const line = (g: G, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke() }
export const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

/** One suit, about 24 across. */
function pip(g: G, s: Suit) {
  const [a, b] = HUE[s]
  if (s === 'o') {
    g.beginPath(); g.arc(0, 0, 11.5, 0, 7); g.fillStyle = a; g.fill(); line(g, b, 2.2)
    g.beginPath(); g.arc(0, 0, 6.6, 0, 7); line(g, b, 1.6)
    g.fillStyle = b; for (let i = 0; i < 4; i++) { g.save(); g.rotate((i * Math.PI) / 2); g.beginPath(); g.ellipse(0, -3, 1.5, 3, 0, 0, 7); g.fill(); g.restore() }
  } else if (s === 'c') {
    g.beginPath(); g.moveTo(-10, -11); g.lineTo(10, -11); g.bezierCurveTo(10, 2, 5, 4, 2.4, 5); g.lineTo(2.4, 8); g.lineTo(7, 12); g.lineTo(-7, 12); g.lineTo(-2.4, 8); g.lineTo(-2.4, 5); g.bezierCurveTo(-5, 4, -10, 2, -10, -11); g.closePath(); g.fillStyle = a; g.fill(); line(g, b, 2)
    g.beginPath(); g.moveTo(-8, -5.5); g.lineTo(8, -5.5); line(g, '#f6c98e', 1.8)
  } else if (s === 'e') {
    g.save(); g.rotate(0.35); g.beginPath(); g.moveTo(0, -14); g.lineTo(3, -9); g.lineTo(2.6, 5); g.lineTo(-2.6, 5); g.lineTo(-3, -9); g.closePath(); g.fillStyle = a; g.fill(); line(g, b, 1.8)
    g.beginPath(); g.moveTo(-6.5, 5.5); g.lineTo(6.5, 5.5); line(g, b, 3.4); g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 12.5); line(g, '#b8862b', 3.6); g.restore()
  } else {
    g.save(); g.rotate(0.3); g.beginPath(); g.moveTo(-3, 13); g.lineTo(3, 13); g.bezierCurveTo(4, 4, 7, -4, 5.6, -11); g.quadraticCurveTo(0, -16, -5.6, -11); g.bezierCurveTo(-7, -4, -4, 4, -3, 13); g.closePath(); g.fillStyle = a; g.fill(); line(g, b, 2)
    g.fillStyle = '#f0d493'; for (const [x, y] of [[-2.6, -7], [2.8, -3], [-1, 2]]) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill() } g.restore()
  }
}
const SPOTS: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[0, -30], [0, 30]], 3: [[0, -36], [0, 0], [0, 36]], 4: [[-16, -28], [16, -28], [-16, 28], [16, 28]], 5: [[-16, -32], [16, -32], [0, 0], [-16, 32], [16, 32]],
  6: [[-16, -34], [16, -34], [-16, 0], [16, 0], [-16, 34], [16, 34]], 7: [[-16, -34], [16, -34], [0, -17], [-16, 2], [16, 2], [-16, 36], [16, 36]], 8: [[-16, -36], [16, -36], [-16, -12], [16, -12], [-16, 12], [16, 12], [-16, 36], [16, 36]],
  9: [[-16, -37], [16, -37], [-16, -13], [16, -13], [0, 0], [-16, 13], [16, 13], [-16, 37], [16, 37]],
}
/** The three that have somebody on them: a page, a horse, a king. */
function court(g: G, n: number, s: Suit) {
  const [a, b] = HUE[s]
  g.save(); g.translate(2, 6)
  if (n === 11) {
    g.beginPath(); g.moveTo(-24, 44); g.bezierCurveTo(-22, 16, -26, 4, -14, -14); g.bezierCurveTo(-8, -24, -2, -30, 4, -40); g.lineTo(9, -28); g.bezierCurveTo(20, -20, 24, -6, 29, 4); g.bezierCurveTo(28, 13, 20, 15, 14, 9); g.bezierCurveTo(8, 6, 4, 6, 2, 8); g.bezierCurveTo(10, 20, 14, 30, 14, 44); g.closePath(); g.fillStyle = '#efe0c2'; g.fill(); line(g, INK, 2.8)
    g.beginPath(); g.moveTo(1, -36); g.bezierCurveTo(-14, -24, -28, -8, -30, 24); g.bezierCurveTo(-20, 12, -18, 2, -8, -12); g.closePath(); g.fillStyle = a; g.fill(); line(g, INK, 2.2)
    g.beginPath(); g.moveTo(6, -14); g.lineTo(24, 2); g.moveTo(-2, 6); g.quadraticCurveTo(8, -2, 13, -8); line(g, b, 2.6)
    g.fillStyle = INK; g.beginPath(); g.arc(8, -14, 2.4, 0, 7); g.fill(); g.beginPath(); g.arc(24, 5, 1.5, 0, 7); g.fill()
  } else {
    const king = n === 12
    // shoulders, face, hair
    g.beginPath(); g.moveTo(-30, 46); g.bezierCurveTo(-30, 24, -20, 16, 0, 16); g.bezierCurveTo(20, 16, 30, 24, 30, 46); g.closePath(); g.fillStyle = a; g.fill(); line(g, INK, 2.8)
    g.beginPath(); g.moveTo(-10, 18); g.lineTo(0, 34); g.lineTo(10, 18); g.closePath(); g.fillStyle = CREAM; g.fill(); line(g, INK, 2)
    g.beginPath(); g.ellipse(0, -4, 14, 18, 0, 0, 7); g.fillStyle = '#efcfa6'; g.fill(); line(g, INK, 2.6)
    if (king) { g.beginPath(); g.moveTo(-14, -4); g.quadraticCurveTo(-18, 30, 0, 34); g.quadraticCurveTo(18, 30, 14, -4); g.quadraticCurveTo(8, 6, 0, 4); g.quadraticCurveTo(-8, 6, -14, -4); g.closePath(); g.fillStyle = '#e8dcc4'; g.fill(); line(g, INK, 2.4) } else { g.beginPath(); g.moveTo(-14, -6); g.quadraticCurveTo(-22, 12, -13, 16); g.moveTo(14, -6); g.quadraticCurveTo(22, 12, 13, 16); line(g, b, 6) }
    g.fillStyle = INK; for (const x of [-5.4, 5.4]) { g.beginPath(); g.arc(x, -6, 1.9, 0, 7); g.fill() }
    g.beginPath(); g.moveTo(0, -5); g.lineTo(-1.6, 2); g.moveTo(-4, 9); g.lineTo(4, 9); line(g, INK, 1.7)
    if (king) { g.beginPath(); g.moveTo(-19, -18); g.lineTo(-23, -42); g.lineTo(-10, -30); g.lineTo(0, -47); g.lineTo(10, -30); g.lineTo(23, -42); g.lineTo(19, -18); g.closePath(); g.fillStyle = '#eeb12d'; g.fill(); line(g, INK, 2.8); g.fillStyle = a; for (const x of [-11, 0, 11]) { g.beginPath(); g.arc(x, -23, 2.8, 0, 7); g.fill() } }
    else { g.beginPath(); g.moveTo(-20, -17); g.quadraticCurveTo(-16, -40, 6, -34); g.quadraticCurveTo(20, -30, 20, -17); g.closePath(); g.fillStyle = b; g.fill(); line(g, INK, 2.8); g.beginPath(); g.moveTo(8, -32); g.quadraticCurveTo(24, -50, 32, -38); g.quadraticCurveTo(24, -36, 13, -28); g.closePath(); g.fillStyle = CREAM; g.fill(); line(g, INK, 2) }
  }
  g.restore()
}
function paper(g: G, seed: number) {
  g.save(); g.clip()
  for (let i = 0; i < 9; i++) { g.globalAlpha = 0.07 + rnd(seed + i) * 0.07; g.fillStyle = '#9a6a35'; g.beginPath(); g.ellipse((rnd(seed + i * 3) - 0.5) * 110, (rnd(seed + i * 5) - 0.5) * 160, 6 + rnd(i + seed) * 24, 4 + rnd(i * 7 + seed) * 16, rnd(i) * 3, 0, 7); g.fill() }
  g.globalAlpha = 0.3; g.strokeStyle = '#a57b46'; g.lineWidth = 5; g.strokeRect(-49, -74, 98, 148)
  g.globalAlpha = 0.35; g.lineWidth = 0.9
  for (let i = 0; i < 4; i++) { g.beginPath(); const x = (rnd(seed + i * 11) - 0.5) * 90, y = (rnd(seed + i * 13) - 0.5) * 140; g.moveTo(x, y); g.lineTo(x + (rnd(seed + i) - 0.5) * 40, y + (rnd(seed + i + 40) - 0.5) * 40); g.stroke() }
  g.globalAlpha = 1; g.restore()
}
function drawFace(g: G, f: Face, bent: boolean) {
  const seed = f.n * 7 + f.s.charCodeAt(0)
  g.beginPath()
  if (bent) { g.moveTo(-42, -75); g.lineTo(26, -75); g.lineTo(50, -51); g.lineTo(50, 67); g.quadraticCurveTo(50, 75, 42, 75); g.lineTo(-42, 75); g.quadraticCurveTo(-50, 75, -50, 67); g.lineTo(-50, -67); g.quadraticCurveTo(-50, -75, -42, -75); g.closePath() } else g.roundRect(-50, -75, 100, 150, 8)
  g.fillStyle = CREAM; g.fill(); line(g, INK, 2.6)
  g.beginPath(); g.roundRect(-49, -74, 98, 148, 8); if (!bent) paper(g, seed)
  const [, b] = HUE[f.s]
  g.fillStyle = f.s === 'o' ? '#9a3f0d' : b; g.font = "800 40px 'Archivo', sans-serif"; g.textAlign = 'left'; g.textBaseline = 'alphabetic'
  const num = String(f.n)
  g.fillText(num, -45, -39)
  if (f.n < 10) { g.save(); g.rotate(Math.PI); g.fillText(num, -45, -39); g.restore() }
  if (f.n > 9) {
    court(g, f.n, f.s)
    if (!bent) { g.save(); g.translate(33, -56); g.scale(0.92, 0.92); pip(g, f.s); g.restore() }
    g.save(); g.translate(-33, 56); g.rotate(Math.PI); g.scale(0.92, 0.92); pip(g, f.s); g.restore()
  } else {
    // room for the numbers in the corners: the pips lean to the other two
    const k = f.n < 3 ? 1.7 : f.n < 4 ? 1.35 : f.n < 7 ? 1.05 : 0.9
    for (const [x, y] of SPOTS[f.n]) { g.save(); g.translate(x * 1.02 + (f.n > 3 && Math.abs(y) > 25 ? (y < 0 ? 9 : -9) : 0), y * 1.12); if (y > 0) g.rotate(Math.PI); g.scale(k, k); pip(g, f.s); g.restore() }
  }
  if (bent) { g.beginPath(); g.moveTo(26, -75); g.lineTo(50, -51); g.lineTo(28, -49); g.closePath(); g.fillStyle = '#d9c59b'; g.fill(); line(g, INK, 2.2) }
}
function drawBack(g: G) {
  box(g, -50, -75, 100, 150, 8); g.fillStyle = CREAM; g.fill(); line(g, INK, 2.6)
  box(g, -43, -68, 86, 136, 4); g.fillStyle = '#334a8f'; g.fill()
  g.save(); g.clip(); g.strokeStyle = '#8fa4d8'; g.lineWidth = 1.7
  for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(i * 13 - 80, -80); g.lineTo(i * 13 + 80, 80); g.moveTo(i * 13 + 80, -80); g.lineTo(i * 13 - 80, 80); g.stroke() }
  g.fillStyle = '#f0c25a'; for (let a = -5; a < 6; a++) for (let b = -8; b < 9; b++) { g.beginPath(); g.arc(a * 13, b * 13, 1.7, 0, 7); g.fill() }
  g.globalAlpha = 0.24; g.fillStyle = CREAM; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse((rnd(i) - 0.5) * 90, (rnd(i + 9) - 0.5) * 140, 3 + rnd(i + 3) * 13, 1.5 + rnd(i + 5) * 5, rnd(i) * 3, 0, 7); g.fill() }
  g.restore()
}
const sprites = new Map<string, HTMLCanvasElement>()
/** A card is painted once and then stamped. */
function sprite(k: string, f: Face | null, bent: boolean) {
  let c = sprites.get(k)
  if (!c) {
    c = document.createElement('canvas'); c.width = 324; c.height = 474
    const g = c.getContext('2d')!; g.scale(3, 3); g.translate(54, 79)
    if (f) drawFace(g, f, bent); else drawBack(g)
    sprites.set(k, c)
  }
  return c
}
export const forget = () => sprites.clear()
/** `turn`: 0 face down, 1 face up. */
export function card(g: G, f: Face, turn = 1, bent = false) {
  const up = turn > 0.5, sx = Math.abs(Math.cos(turn * Math.PI))
  g.save(); g.scale(Math.max(0.03, sx), 1 + (1 - sx) * 0.06)
  g.drawImage(up ? sprite(`${f.n}${f.s}${bent ? 'b' : ''}`, f, bent) : sprite('back', null, false), -54, -79, 108, 158)
  if (sx < 0.98) { g.globalAlpha *= (1 - sx) * 0.35; g.fillStyle = INK; box(g, -50, -75, 100, 150, 8); g.fill() }
  g.restore()
}
export const nameOf = (f: Face, L: 'en' | 'pt-BR') => (L === 'en' ? `${f.n} of ${SUIT[f.s].en}` : `${f.n} de ${SUIT[f.s]['pt-BR']}`)

export function deck(g: G, n = 1) {
  for (let i = 5; i >= 0; i--) { g.save(); g.translate(-i * 1.1 * n, i * 2.6 * n); g.rotate((rnd(i + 2) - 0.5) * 0.05); if (i) { box(g, -50, -75, 100, 150, 8); g.fillStyle = i % 2 ? '#e9dabb' : CREAM; g.fill(); line(g, INK, 1.7) } else card(g, { n: 1, s: 'o' }, 0); g.restore() }
}

// ---------------------------------------------------------------- the things
export function sachet(g: G) {
  g.beginPath(); g.moveTo(-26, -15); for (let i = 0; i <= 8; i++) g.lineTo(-26 + i * 6.5, -15 + (i % 2) * 2); g.lineTo(26, 15); for (let i = 8; i >= 0; i--) g.lineTo(-26 + i * 6.5, 15 - (i % 2) * 2); g.closePath()
  g.fillStyle = '#fffaf0'; g.fill(); line(g, INK, 2.2)
  g.fillStyle = '#d9402f'; g.fillRect(-25, -4, 50, 9); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, 0.5, 6.5, 0, 7); g.fill(); g.fillStyle = '#3f74b5'; g.fillRect(-3, -2.4, 6, 6)
  g.beginPath(); g.moveTo(-20, 9); g.lineTo(20, 9); line(g, 'rgba(51,23,43,.2)', 1.5)
}
/** The bowl is the origin; the handle goes away along -x. `bend` 0 straight, 1 hanging its head. */
export function spoon(g: G, bend = 0) {
  const pts: [number, number][] = []
  let x = -12, y = 0, a = Math.PI
  for (let i = 0; i <= 18; i++) { pts.push([x, y]); a += bend * (i > 3 && i < 12 ? 0.19 : 0.012); x += Math.cos(a) * 5.6; y -= Math.sin(a) * 5.6 }
  const run = () => { g.beginPath(); pts.forEach(([p, q], i) => (i ? g.lineTo(p, q) : g.moveTo(p, q))) }
  run(); line(g, INK, 9); run(); line(g, '#c9d1da', 5); run(); g.save(); g.translate(0, -1.2); line(g, '#fbfdff', 1.6); g.restore()
  g.beginPath(); g.ellipse(0, 0, 17, 11.5, 0, 0, 7); g.fillStyle = '#c9d1da'; g.fill(); line(g, INK, 2.4)
  g.beginPath(); g.ellipse(1, 1, 11.5, 7, 0, 0, 7); g.fillStyle = '#93a0b0'; g.fill(); g.beginPath(); g.ellipse(-3, -2, 5, 2.4, -0.4, 0, 7); g.fillStyle = '#fbfdff'; g.fill()
}
/** Where the handle of the spoon ends, counted from the bowl. */
export function spoonEnd(bend: number): [number, number] { let x = -12, y = 0, a = Math.PI; for (let i = 0; i <= 18; i++) { a += bend * (i > 3 && i < 12 ? 0.19 : 0.012); x += Math.cos(a) * 5.6; y -= Math.sin(a) * 5.6 } return [x, y] }
/** A mug seen from above and in front. */
export function mug(g: G, c: string, full = 1) {
  g.save()
  g.beginPath(); g.ellipse(33, 6, 13, 12, 0.2, 0, 7); line(g, INK, 11); g.beginPath(); g.ellipse(33, 6, 13, 12, 0.2, 0, 7); line(g, c, 6.4)
  g.beginPath(); g.moveTo(-31, -16); g.bezierCurveTo(-31, 14, -27, 32, -18, 35); g.quadraticCurveTo(0, 41, 18, 35); g.bezierCurveTo(27, 32, 31, 14, 31, -16); g.closePath(); g.fillStyle = c; g.fill(); line(g, INK, 2.6)
  g.save(); g.clip(); g.fillStyle = 'rgba(51,23,43,.22)'; g.beginPath(); g.ellipse(-30, 14, 17, 42, 0.1, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(17, 10, 4, 18, 0.06, 0, 7); g.fill(); g.restore()
  g.beginPath(); g.ellipse(0, -16, 31, 14, 0, 0, 7); g.fillStyle = '#fff6e4'; g.fill(); line(g, INK, 2.6)
  g.beginPath(); g.ellipse(0, -14, 25, 10, 0, 0, 7); g.fillStyle = '#4b2518'; g.fill(); if (full > 0) { g.beginPath(); g.ellipse(6, -17, 9, 2.6, 0, 0, 7); g.fillStyle = 'rgba(255,214,160,.5)'; g.fill() }
  g.restore()
}
/** His glass: small, thick at the bottom, older than the counter. */
export function glass(g: G) {
  const w = g.createLinearGradient(-22, 0, 22, 0); w.addColorStop(0, 'rgba(235,250,246,.75)'); w.addColorStop(0.3, 'rgba(210,238,232,.3)'); w.addColorStop(0.75, 'rgba(235,250,246,.28)'); w.addColorStop(1, 'rgba(255,255,255,.8)')
  g.beginPath(); g.moveTo(-22, -28); g.lineTo(-16, 24); g.quadraticCurveTo(0, 33, 16, 24); g.lineTo(22, -28); g.closePath(); g.fillStyle = w; g.fill(); line(g, INK, 2.4)
  g.beginPath(); g.moveTo(-16.8, 14); g.quadraticCurveTo(0, 22, 16.8, 14); g.lineTo(15.6, 24); g.quadraticCurveTo(0, 32, -15.6, 24); g.closePath(); g.fillStyle = 'rgba(255,255,255,.65)'; g.fill()
  g.beginPath(); g.ellipse(0, -28, 22, 7.4, 0, 0, 7); g.fillStyle = 'rgba(244,255,251,.5)'; g.fill(); line(g, INK, 2.4)
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -17); g.lineTo(-11, 10); g.stroke()
  g.strokeStyle = 'rgba(51,23,43,.35)'; g.lineWidth = 1.4; for (const k of [-0.42, 0, 0.42]) { g.beginPath(); g.moveTo(22 * k, -12); g.lineTo(16 * k, 13); g.stroke() }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(13, -21, 2.3, 0, 7); g.fill()
}
/** Whatever was given to him comes undone from the bottom up, a row of threads at a time. */
export function undone(g: G, k: number, b: [number, number, number, number], colour: string, draw: () => void) {
  if (k <= 0) return draw()
  const [x, y, w, h] = b, end = y + h * (1 - k), n = 11
  g.save(); g.beginPath(); g.moveTo(x - 40, y - 60); g.lineTo(x + w + 40, y - 60); g.lineTo(x + w + 40, end)
  for (let i = n; i >= 0; i--) g.lineTo(x + (w * i) / n, end + (rnd(i + 3) - 0.5) * h * 0.16)
  g.lineTo(x - 40, end); g.closePath(); g.clip(); draw(); g.restore()
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const px = x + w * (0.05 + 0.9 * rnd(i + 21)), py = end + (rnd(i + 4) - 0.5) * h * 0.14, L = h * (0.14 + 0.5 * k * rnd(i + 8)), s = (rnd(i + 31) - 0.5) * 26
    for (const [c, t] of [[INK, 4], [colour, 2]] as const) { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); g.moveTo(px, py - 4); g.bezierCurveTo(px + s, py + L * 0.4, px - s * 1.3, py + L * 0.6, px + s * 0.8, py + L); g.stroke() }
  }
}
export function gloves(g: G, k = 0) {
  undone(g, k, [-62, -62, 124, 124], '#f0b32c', () => {
    g.save(); g.translate(20, -52); g.rotate(-0.16); g.scale(-0.56, 0.56); hand(g, POSE.flat, { glove: 1 }); g.restore()
    g.save(); g.translate(-18, -50); g.rotate(0.2); g.scale(0.56, 0.56); hand(g, POSE.flat, { glove: 1 }); g.restore()
  })
}
export function coat(g: G, k = 0) {
  undone(g, k, [-64, -44, 128, 88], '#4766a8', () => {
    box(g, -62, -42, 124, 84, 14); g.fillStyle = '#2f4a86'; g.fill(); line(g, INK, 2.8)
    g.beginPath(); g.moveTo(-62, 14); g.quadraticCurveTo(0, 25, 62, 12); g.lineTo(62, 25); g.quadraticCurveTo(0, 38, -62, 27); g.closePath(); g.fillStyle = '#e8ecd0'; g.fill(); line(g, INK, 1.6)
    g.beginPath(); g.moveTo(-30, -42); g.lineTo(-2, 2); g.lineTo(24, -42); g.closePath(); g.fillStyle = '#1f3365'; g.fill(); line(g, INK, 2.4)
    g.beginPath(); g.moveTo(-34, -42); g.lineTo(-44, -20); g.lineTo(-4, 4); g.moveTo(28, -42); g.lineTo(40, -20); g.lineTo(0, 4); line(g, INK, 2.4)
    g.fillStyle = '#f0b32c'; for (const y of [10, 34]) { g.beginPath(); g.arc(3, y, 3.6, 0, 7); g.fill(); line(g, INK, 1.4) }
    g.beginPath(); g.moveTo(-54, -34); g.quadraticCurveTo(-50, 0, -56, 34); line(g, 'rgba(160,190,240,.45)', 4)
    box(g, 28, -12, 24, 14, 2); g.fillStyle = '#f8eed6'; g.fill(); line(g, INK, 1.6)
  })
}
/** Standing up. It does not come undone: it dents, and it leaks. */
export function flask(g: G, k = 0) {
  if (k > 0) { g.beginPath(); g.ellipse(6 + 20 * k, 60, 30 + 44 * k, 7 + 9 * k, 0, 0, 7); g.fillStyle = 'rgba(75,37,24,.75)'; g.fill() }
  g.save(); g.rotate(k * 0.16); g.scale(1 + k * 0.07, 1 - k * 0.1)
  g.beginPath(); g.moveTo(-23, -34); g.bezierCurveTo(-23, -10, -23 + 13 * k, 8, -23, 24); g.lineTo(-23, 56); g.quadraticCurveTo(0, 65, 23, 56); g.lineTo(23, 30); g.bezierCurveTo(23 - 14 * k, 16, 23, -4, 23, -34); g.closePath(); g.fillStyle = '#d8482f'; g.fill(); line(g, INK, 2.8)
  g.save(); g.clip(); g.fillStyle = 'rgba(80,16,36,.34)'; g.fillRect(-26, -40, 14, 110); g.fillStyle = 'rgba(255,220,190,.6)'; g.fillRect(9, -40, 5, 110); g.fillStyle = '#f8eed6'; g.fillRect(-26, 4, 56, 9); g.fillRect(-26, 17, 56, 3.6)
  g.globalAlpha = k; g.fillStyle = '#7d3a1c'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((rnd(i) - 0.5) * 44, -28 + rnd(i + 5) * 84, 3 + rnd(i + 2) * 8, 2 + rnd(i + 7) * 5, i, 0, 7); g.fill() } g.restore()
  g.save(); g.translate(0, -34); g.rotate(-k * 0.35); g.translate(k * 7, -k * 5)
  g.beginPath(); g.moveTo(-21, 0); g.lineTo(-18, -26); g.quadraticCurveTo(0, -33, 18, -26); g.lineTo(21, 0); g.quadraticCurveTo(0, 7, -21, 0); g.closePath(); g.fillStyle = '#d3d8de'; g.fill(); line(g, INK, 2.8)
  g.beginPath(); g.moveTo(9, -22); g.lineTo(11, -3); line(g, '#fff', 3); g.beginPath(); g.moveTo(-14, -22); g.lineTo(-16, -3); line(g, '#949cab', 4); g.restore()
  g.restore()
}
/** Closed and lying down. */
export function brolly(g: G, k = 0) {
  g.save(); g.rotate(-0.5)
  g.beginPath(); g.moveTo(-70, 0); g.lineTo(56, 0); line(g, INK, 7); g.beginPath(); g.moveTo(-70, 0); g.lineTo(56, 0); line(g, '#c7cdd6', 3)
  if (k > 0) for (const a of [-0.3, -0.14, 0.12, 0.3]) { g.beginPath(); g.moveTo(-56, 0); g.quadraticCurveTo(-10, a * 150, 38, a * 92); line(g, INK, 3); }
  undone(g, k, [-58, -18, 104, 36], '#9a7fd1', () => {
    g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(-20, -9, 40, -17); g.lineTo(46, -8); g.lineTo(42, 0); g.lineTo(46, 8); g.lineTo(40, 17); g.quadraticCurveTo(-20, 9, -58, 0); g.closePath(); g.fillStyle = '#7a5cc0'; g.fill(); line(g, INK, 2.8)
    g.beginPath(); g.moveTo(-54, 0); g.lineTo(42, 0); g.moveTo(-50, -1); g.quadraticCurveTo(0, -5, 44, -8); g.moveTo(-50, 1); g.quadraticCurveTo(0, 5, 44, 8); line(g, '#4b3291', 1.8)
    box(g, -4, -14, 9, 28, 3); g.fillStyle = '#f8eed6'; g.fill(); line(g, INK, 1.8)
  })
  g.beginPath(); g.moveTo(52, 0); g.lineTo(76, 0); g.bezierCurveTo(98, 0, 98, 24, 80, 24); line(g, INK, 12); g.beginPath(); g.moveTo(53, 0); g.lineTo(76, 0); g.bezierCurveTo(98, 0, 98, 24, 80, 24); line(g, '#c1803e', 7)
  g.restore()
}
/** Checks of a wool blanket, inside whatever path is current. */
export function checks(g: G, x: number, y: number, w: number, h: number) {
  g.fillStyle = '#c8394a'; g.fillRect(x, y, w, h)
  g.globalAlpha = 0.55; g.fillStyle = '#7c1f45'; for (let i = 0; i < w; i += 44) g.fillRect(x + i, y, 17, h); for (let i = 0; i < h; i += 44) g.fillRect(x, y + i, w, 17)
  g.globalAlpha = 0.9; g.fillStyle = '#f5d58c'; for (let i = 29; i < w; i += 44) g.fillRect(x + i, y, 3, h); for (let i = 29; i < h; i += 44) g.fillRect(x, y + i, w, 3); g.globalAlpha = 1
}
export function blanket(g: G, rest = 1) {
  const h = lerp(16, 34, rest)
  for (const o of [1, 0]) { box(g, -58 * (0.55 + 0.45 * rest), -h + o * 12, 116 * (0.55 + 0.45 * rest), h * 1.7, 12); g.save(); g.save(); g.clip(); checks(g, -60, -h + o * 12, 120, h * 2); g.restore(); line(g, INK, 2.8); g.restore() }
  g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = -50 * (0.55 + 0.45 * rest) + i * 12.5 * (0.55 + 0.45 * rest); g.beginPath(); g.moveTo(x, h * 0.7 + 10); g.lineTo(x + (rest < 1 ? (rnd(i) - 0.5) * 16 : 0), h * 0.7 + (rest < 1 ? 26 : 18)); line(g, '#f5d58c', 2.6) }
}
/** The corner of the till, with something under it. */
export function till(g: G, out: number) {
  g.save(); g.translate(-64, -4 - out * 34); g.rotate(-0.14 - out * 0.05); box(g, -58, -36, 116, 78, 2); g.fillStyle = '#fdf8ea'; g.fill(); line(g, INK, 2.4)
  g.strokeStyle = '#8d93b5'; g.lineWidth = 3; for (const [y, w] of [[-20, 60], [-8, 44], [4, 54], [16, 30]]) { g.beginPath(); g.moveTo(-46, y); g.lineTo(-46 + w, y); g.stroke() }
  g.restore()
  box(g, -62, -58, 260, 170, 12); g.fillStyle = '#b9c3cc'; g.fill(); line(g, INK, 3)
  box(g, -62, -58, 260, 26, 12); g.fillStyle = '#dfe6ea'; g.fill(); line(g, INK, 2.4)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { box(g, -44 + c * 36, -20 + r * 30, 27, 21, 5); g.fillStyle = c === 4 ? '#d9402f' : r === 2 && c === 0 ? '#f0b32c' : '#fff6e4'; g.fill(); line(g, INK, 2) }
}
export const THINGS = { coat, flask, brolly, sugar: (g: G) => sachet(g), gloves }
export { clamp }
