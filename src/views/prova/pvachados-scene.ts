// Achados e perdidos: the depot. A wall in two paints, like every public office, a shelf, a zinc counter, the box and
// the radio. What never moves is painted once.
import { clamp, el, fill, lin, line, mix, poly, rad, rnd, rr, shade, sheet, TAU, type G } from './pvachados-draw'
import { hand, measure } from './pvachados-pen'
import { UI } from './pvachados-words'
import type { Lang } from '../../i18n'

export interface Row { y: number; x0: number; x1: number; h: number }
export interface Lay { W: number; H: number; tall: boolean; S: number; top: number; rows: Row[]; per: number; spot: [number, number]; radio: [number, number, number]; hand: number }
export const SLOTS = 10
export function layout(W: number, H: number): Lay {
  const tall = W < 760 && H > W
  if (tall) {
    const S = Math.min((W / 390) * 0.8, (H / 728) * 0.86), h = H * 0.118
    return { W, H, tall, S, top: H * 0.455, per: 5, rows: [{ y: H * 0.142, x0: 6, x1: W - 6, h }, { y: H * 0.284, x0: 6, x1: W - 6, h }], spot: [W * 0.43, H * 0.735], radio: [W - 52 * (W / 390), H * 0.455 + 7, W / 390 * 0.44], hand: 0.58 * Math.min(1.15, W / 390) }
  }
  const S = Math.min(H / 842, W / 1080)
  return { W, H, tall, S, top: H * 0.505, per: 10, rows: [{ y: H * 0.29, x0: W * 0.035, x1: W * 0.965, h: H * 0.235 }], spot: [W * 0.575, H * 0.9], radio: [W * 0.885, H * 0.505 + 16 * S, S], hand: 0.8 * S }
}
export const slot = (l: Lay, i: number): { x: number; y: number; w: number; h: number } => { const r = l.rows[Math.floor(i / l.per)], w = (r.x1 - r.x0) / l.per; return { x: r.x0 + w * ((i % l.per) + 0.5), y: r.y, w, h: r.h } }

/** The box: a is 0 while it is what one looks at, 1 when it has stepped aside for a thing. */
export interface Box { x: number; w: number; rim: number; back: number; bot: number; k: number }
export function boxAt(l: Lay, a: number): Box {
  const q = clamp(a)
  if (l.tall) { const w = mix(300, 214, q) * (l.W / 390), rim = mix(l.H * 0.735, l.H * 0.888, q); return { x: mix(l.W * 0.5, l.W * 0.295, q), w, rim, back: rim - w * 0.235, bot: rim + w * 0.66, k: w / 440 } }
  const w = mix(500, 372, q) * l.S, rim = mix(l.H * 0.705, l.H * 0.735, q)
  return { x: mix(l.W * 0.5, l.W * 0.185, q), w, rim, back: rim - w * 0.215, bot: rim + w * 0.53, k: w / 440 }
}
export const mouth = (g: G, b: Box) => poly(g, b.x - b.w / 2 + b.w * 0.012, b.rim, b.x - b.w * 0.432, b.back, b.x + b.w * 0.432, b.back, b.x + b.w / 2 - b.w * 0.012, b.rim)

export function wall(l: Lay, L: Lang, dpr: number): HTMLCanvasElement {
  const [c, g] = sheet(l.W * dpr, l.H * dpr), { W, H, top } = l
  g.scale(dpr, dpr)
  const band = l.rows[l.rows.length - 1].y + (l.tall ? 26 : 34)
  g.fillStyle = lin(g, 0, 0, 0, band, [0, '#e2d3a8'], [1, '#f1e5c4']); g.fillRect(0, 0, W, band)
  g.fillStyle = lin(g, 0, band, 0, top, [0, '#35705a'], [0.5, '#2c6350'], [1, '#1d4639']); g.fillRect(0, band, W, top - band)
  // the brush never quite followed the line
  g.beginPath(); g.moveTo(0, band - 2); for (let x = 0; x <= W; x += 22) g.lineTo(x, band - 2 + Math.sin(x * 0.05) * 1.1 + rnd(x) * 1.6); g.lineTo(W, band + 6); g.lineTo(0, band + 6); g.closePath(); fill(g, '#35705a')
  g.fillStyle = '#b8352c'; g.fillRect(0, band + 9, W, l.tall ? 4 : 6)
  for (let i = 0; i < 16; i++) { const X = rnd(i + 2) * W, Y = band + 30 + rnd(i + 7) * (top - band - 40), w = 20 + rnd(i) * 90; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + w, Y + (rnd(i + 5) - 0.5) * 10); line(g, rnd(i + 3) > 0.5 ? 'rgba(190,226,200,.1)' : 'rgba(8,30,22,.18)', 1 + rnd(i) * 2) }
  // gloss paint takes the light in long streaks
  g.save(); g.beginPath(); g.rect(0, band + 16, W, top - band - 16); g.clip()
  for (const [x, w, a] of [[0.12, 0.05, 0.1], [0.19, 0.016, 0.08], [0.62, 0.07, 0.07], [0.7, 0.014, 0.06]]) { poly(g, W * x, band, W * (x + w), band, W * (x + w - 0.05), top, W * (x - 0.05), top); fill(g, `rgba(214,244,222,${a})`) }
  g.restore()
  if (!l.tall) {
    // the sign, painted through a stencil
    const fs = Math.min(64 * l.S, (top - band) * 0.5), y = band + 38 * l.S + fs * 0.72
    g.save(); g.font = `800 ${fs}px "Big Shoulders Stencil", sans-serif`; g.fillStyle = 'rgba(241,229,196,.92)'; g.fillText(UI.h[L].toUpperCase(), W * 0.045, y)
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(44,99,80,.55)'; g.beginPath(); g.ellipse(W * 0.045 + rnd(i) * 620 * l.S, y - rnd(i + 30) * fs * 0.72, 1 + rnd(i + 4) * 5, 1 + rnd(i + 6) * 1.6, rnd(i) * 3, 0, TAU); g.fill() }
    g.restore()
  }
  // shelf
  for (const [i, r] of l.rows.entries()) {
    const th = l.tall ? 9 : 15
    g.fillStyle = lin(g, 0, r.y + th, 0, r.y + th + 46, [0, 'rgba(40,30,14,.42)'], [1, 'rgba(40,30,14,0)']); g.fillRect(r.x0 + 12, r.y + th, r.x1 - r.x0 - 8, 46)
    g.fillStyle = lin(g, 0, r.y - 5, 0, r.y + 3, [0, '#d9a765'], [1, '#e9bf80']); g.fillRect(r.x0, r.y - 5, r.x1 - r.x0, 8)
    g.fillStyle = lin(g, 0, r.y + 2, 0, r.y + th, [0, '#c58c4b'], [0.25, '#b0773a'], [1, '#7d4e20']); g.fillRect(r.x0, r.y + 2, r.x1 - r.x0, th - 2)
    g.save(); g.beginPath(); g.rect(r.x0, r.y + 2, r.x1 - r.x0, th - 2); g.clip(); for (let k = 0; k < 40; k++) { const X = rnd(k + i) * W, Y = r.y + 3 + rnd(k + 9) * (th - 4); g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(X + 40, Y - 1.5, X + 80, Y + 2, X + 90 + rnd(k) * 120, Y); line(g, 'rgba(70,36,10,.32)', 1) } g.restore()
    g.fillStyle = 'rgba(255,240,206,.7)'; g.fillRect(r.x0, r.y - 5, r.x1 - r.x0, 1.4)
    const bx = l.tall ? [r.x0 + 18, r.x1 - 18] : [r.x0 + W * 0.06, r.x1 - W * 0.06]
    for (const X of bx) { const q = l.tall ? 0.62 : 1; g.beginPath(); g.moveTo(X - 5 * q, r.y + th); g.lineTo(X + 5 * q, r.y + th); g.lineTo(X + 5 * q, r.y + th + 34 * q); g.lineTo(X - 5 * q, r.y + th + 34 * q); g.closePath(); fill(g, lin(g, X - 5, 0, X + 5, 0, [0, '#7b8682'], [0.4, '#cfd8d4'], [1, '#4a534f'])); g.beginPath(); g.arc(X, r.y + th + 26 * q, 2.4 * q, 0, TAU); fill(g, '#2c332f') }
  }
  // the strip of tape that says what the shelf is for
  const r0 = l.rows[l.rows.length - 1], k = l.tall ? 0.78 : 1.02, t = UI.shelf[L], tx = l.tall ? W * 0.5 : W * 0.5, tw = (t.length * 8.6 + 26) * k
  g.save(); g.translate(tx, r0.y + (l.tall ? 4 : 8)); g.rotate(-0.008); rr(g, -tw / 2, -9 * k - 1, tw, 22 * k + 1, 1); fill(g, '#f6ecca'); line(g, 'rgba(90,70,30,.35)', 1); hand(g, t, 0, 8 * k, 0.86 * k, { align: 'center', ink: '#26415f', w: 1.7, seed: 5 }); g.restore()
  // zinc
  g.fillStyle = lin(g, 0, top - 10, 0, top, [0, 'rgba(8,24,18,0)'], [1, 'rgba(8,24,18,.5)']); g.fillRect(0, top - 26, W, 26)
  g.fillStyle = lin(g, 0, top, 0, H, [0, '#8f9a95'], [0.1, '#b9c2bd'], [0.42, '#cfd6d0'], [1, '#a3aca7']); g.fillRect(0, top, W, H - top)
  g.save(); g.beginPath(); g.rect(0, top, W, H - top); g.clip()
  for (let i = 0; i < 260; i++) { const Y = top + rnd(i) ** 1.3 * (H - top), X = rnd(i + 400) * W, w = 60 + rnd(i + 70) * 340; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + w, Y + (rnd(i + 5) - 0.5) * 2); line(g, rnd(i + 8) > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(60,72,68,.09)', 1) }
  for (let i = 0; i < 22; i++) { const X = rnd(i + 50) * W, Y = top + 20 + rnd(i + 90) * (H - top), a = rnd(i) * 3; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * 24, Y + Math.sin(a) * 6, X + Math.cos(a) * 60, Y + Math.sin(a) * 22); line(g, 'rgba(50,60,56,.24)', 1.2) }
  for (const [x, y, q] of l.tall ? [[0.86, 0.78, 0.55]] : [[0.42, 0.72, 1], [0.94, 0.93, 0.9]]) { el(g, W * x, H * y, 40 * q, 15 * q); line(g, 'rgba(90,66,40,.2)', 4 * q) }
  const sun = rad(g, W * 0.36, top + (H - top) * 0.2, 10, W * 0.62, [[0, 'rgba(255,246,216,.5)'], [1, 'rgba(255,246,216,0)']]); g.fillStyle = sun; g.fillRect(0, top, W, H - top)
  g.restore()
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, top, W, 2); g.fillStyle = 'rgba(60,72,68,.5)'; g.fillRect(0, top + 5, W, 1.4)
  // corners fall away
  g.fillStyle = rad(g, W * 0.45, H * 0.45, Math.min(W, H) * 0.42, Math.max(W, H) * 0.78, [[0, 'rgba(20,16,30,0)'], [1, 'rgba(20,16,30,.3)']]); g.fillRect(0, 0, W, H)
  // the radio stands at the back of the counter, with a note on the wall beside it
  const [rx, ry, rs] = l.radio
  shade(g, rx + 8 * rs, ry - 2, 104 * rs, 13 * rs, 0.5)
  if (!l.tall) { const t = UI.radioNote[L], q = Math.max(0.86, 0.96 * rs), nw = measure(t) * q + 26, X = rx - 100 * rs - nw / 2 - 10, Y = ry - 74 * rs; g.save(); g.translate(X, Y); g.rotate(-0.03); g.fillStyle = 'rgba(6,26,18,.4)'; g.fillRect(-nw / 2 + 3, -15, nw, 38); g.fillStyle = lin(g, 0, -18, 0, 20, [0, '#fffaea'], [1, '#efdfb4']); g.fillRect(-nw / 2, -18, nw, 38); g.fillStyle = 'rgba(214,196,140,.8)'; g.fillRect(-16, -25, 32, 13); hand(g, t, 0, 9, q, { align: 'center', ink: '#26415f', w: 1.7, seed: 2 }); g.restore() }
  return c
}

/** Strips of old paper in the box. Whatever goes in sinks between them. */
interface Strip { x: number; y: number; a: number; l: number; c: number; b: number }
const STRIPS: Strip[] = Array.from({ length: 104 }, (_, i) => ({ x: rnd(i * 3) * 2 - 1, y: rnd(i * 7 + 1), a: (rnd(i * 5) - 0.5) * 2.2, l: 0.1 + rnd(i + 77) * 0.13, c: Math.floor(rnd(i + 31) * 5), b: (rnd(i + 13) - 0.5) * 1.6 })).sort((p, q) => p.y - q.y)
const PAPER = [['#f1e3bd', '#b99f6c'], ['#e4d0a0', '#a4864f'], ['#fbf2d8', '#c8b17d'], ['#d9e0d6', '#93a093'], ['#e9c9a0', '#ad8250']]
/** Draws the strips whose depth is between from and to. px, py is what pushes them aside. */
export function strips(g: G, b: Box, from: number, to: number, px: number, py: number, push: number, t: number, lump = 0) {
  g.save()
  g.beginPath(); g.rect(b.x - b.w * 0.49, b.back - b.w * 0.09, b.w * 0.98, b.rim - b.back + b.w * 0.09); g.clip()
  g.lineCap = 'round'
  for (const s of STRIPS) {
    if (s.y < from || s.y >= to) continue
    const wide = mix(0.42, 0.475, s.y) * b.w
    let X = b.x + s.x * wide * 0.94, Y = mix(b.back + b.w * 0.03, b.rim + b.w * 0.012, s.y)
    const dx = X - px, dy = (Y - py) * 2.4, d = Math.hypot(dx, dy), R = b.w * 0.19
    if (push > 0 && d < R) { const k = (1 - d / R) * push; X += Math.sign(dx || 1) * k * b.w * 0.055; Y -= k * b.w * 0.016 }
    if (lump) Y -= Math.max(0, 1 - Math.abs(dx) / R) * lump * b.w * 0.035 * Math.sin(t * 20)
    const a = s.a + (push > 0 && d < R ? (1 - d / R) * push * 0.5 * Math.sign(dx) : 0), L = s.l * b.w, cx = Math.cos(a) * L, cy = Math.sin(a) * L * 0.34, w = b.w * 0.027, [hi, lo] = PAPER[s.c]
    const path = () => { g.beginPath(); g.moveTo(X - cx, Y - cy); g.bezierCurveTo(X - cx * 0.4, Y - cy - L * 0.4 * s.b, X + cx * 0.4, Y + cy + L * 0.34 * s.b, X + cx, Y + cy) }
    path(); line(g, 'rgba(46,28,10,.55)', w + 2.4); path(); line(g, lo, w); g.save(); g.translate(0, -w * 0.18); path(); line(g, hi, w * 0.62); g.restore()
  }
  g.restore()
}
export function boxBack(g: G, b: Box) {
  const { x, w, rim, back } = b
  shade(g, x + w * 0.03, b.bot, w * 0.52, w * 0.09, 0.55)
  // flaps: the back one stands, the side ones fall open
  poly(g, x - w * 0.432, back, x - w * 0.4, back - w * 0.15, x + w * 0.41, back - w * 0.163, x + w * 0.432, back); fill(g, lin(g, 0, back - w * 0.18, 0, back, [0, '#d2a267'], [1, '#a8763f'])); line(g, '#5d3a18', 1.8)
  g.fillStyle = 'rgba(255,232,190,.4)'; g.fillRect(x - w * 0.395, back - w * 0.15, w * 0.6, 1.4)
  mouth(g, b); fill(g, lin(g, 0, back, 0, rim, [0, '#4a2f16'], [1, '#1d1108'])); line(g, '#3a230d', 2)

}
export function boxFront(g: G, b: Box, L: Lang, tall: boolean) {
  const { x, w, rim, back, bot, k } = b
  // side flaps
  poly(g, x - w * 0.432, back, x - w * 0.5, rim, x - w * 0.625, rim + w * 0.075, x - w * 0.545, back + w * 0.05); fill(g, lin(g, x - w * 0.62, 0, x - w * 0.44, 0, [0, '#dcae74'], [1, '#b98a4f'])); line(g, '#5d3a18', 1.8)
  poly(g, x + w * 0.432, back, x + w * 0.5, rim, x + w * 0.63, rim + w * 0.06, x + w * 0.55, back + w * 0.04); fill(g, lin(g, x + w * 0.44, 0, x + w * 0.62, 0, [0, '#b07e44'], [1, '#c99860'])); line(g, '#5d3a18', 1.8)
  // face
  poly(g, x - w / 2, rim, x + w / 2, rim, x + w * 0.488, bot, x - w * 0.488, bot); fill(g, lin(g, x - w / 2, rim, x + w * 0.4, bot, [0, '#d9aa6e'], [0.5, '#c39156'], [1, '#9d6f39'])); line(g, '#5d3a18', 2)
  g.save(); g.clip()
  g.strokeStyle = 'rgba(96,58,22,.13)'; g.lineWidth = 1; for (let i = 0; i < 40; i++) { const X = x - w / 2 + (i / 40) * w; g.beginPath(); g.moveTo(X, rim); g.lineTo(X, bot); g.stroke() }
  g.fillStyle = lin(g, 0, rim, 0, rim + w * 0.05, [0, 'rgba(255,236,196,.65)'], [0.14, 'rgba(90,52,18,.28)'], [1, 'rgba(90,52,18,0)']); g.fillRect(x - w / 2, rim, w, w * 0.05)
  // brown tape, one corner lifting, and a damp mark
  g.fillStyle = 'rgba(122,76,30,.5)'; g.fillRect(x - w * 0.06, bot - w * 0.2, w * 0.12, w * 0.2); g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(x - w * 0.05, bot - w * 0.2, w * 0.02, w * 0.2)
  el(g, x + w * 0.34, bot, w * 0.17, w * 0.1); fill(g, 'rgba(84,48,16,.22)')
  g.restore()
  const one = UI.box1[L], u = Math.min(1.72, (w * 0.86) / (one.length * 11.6)) * 1, y1 = rim + w * (tall ? 0.115 : 0.135)
  hand(g, one, x, y1, Math.min(1.95 * k, u), { align: 'center', ink: 'rgba(34,24,30,.92)', w: 3.1, seed: 7 })
  hand(g, UI.box2[L], x + w * 0.05, y1 + w * 0.095, Math.max(0.78, 1.18 * k), { align: 'center', ink: '#a3241d', w: 1.9, seed: 21 })
}

/** The radio of the depot: 110 high, standing on (0, 0). beat is null while it is off. */
export function radio(g: G, l: Lay, beat: number | null, calm: boolean, t: number) {
  const [x, y, s] = l.radio, on = beat !== null, hop = on && !calm ? Math.max(0, 1 - (beat! % 1) * 4) * 1.6 : 0
  g.save(); g.translate(x, y - hop); g.scale(s, s)
  g.beginPath(); g.moveTo(58, -104); g.lineTo(-20, -150); line(g, '#5d6865', 4); g.beginPath(); g.moveTo(58, -104); g.lineTo(-20, -150); line(g, '#e9efec', 2); g.beginPath(); g.arc(-20, -150, 4, 0, TAU); fill(g, '#c9d2ce')
  rr(g, -84, -106, 168, 106, 14); fill(g, lin(g, -84, -106, 84, 0, [0, '#fff3d8'], [0.4, '#eed9ab'], [1, '#b89a63'])); line(g, '#4d3714', 2.4)
  rr(g, -74, -96, 148, 60, 7); fill(g, lin(g, 0, -96, 0, -36, [0, '#a5382e'], [1, '#7c211d'])); line(g, '#40100d', 1.8)
  for (let r = 0; r < 6; r++) for (let c = 0; c < 11; c++) { g.beginPath(); g.arc(-64 + c * 8.4, -88 + r * 8.8, 2.3, 0, TAU); fill(g, on ? '#2a0806' : '#3b0f0c') }
  rr(g, 32, -88, 36, 44, 4); fill(g, on ? '#ffe7a0' : '#cfc19a'); line(g, '#40100d', 1.4)
  if (on) { g.globalAlpha = 0.35; el(g, 50, -66, 46, 40); fill(g, rad(g, 50, -66, 4, 44, [[0, '#ffdf8a'], [1, 'rgba(255,223,138,0)']])); g.globalAlpha = 1 }
  g.strokeStyle = '#6b4a1c'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(38 + i * 5, -82); g.lineTo(38 + i * 5, i % 2 ? -76 : -71) } g.stroke()
  const nx = on ? 57 : 41; g.beginPath(); g.moveTo(nx, -84); g.lineTo(nx, -48); line(g, '#c4241c', 2.2)
  for (const [X, a] of [[-52, 0.4], [54, on ? 2.6 : -0.6]]) { g.beginPath(); g.arc(X, -18, 13, 0, TAU); fill(g, rad(g, X, -18, 1, 14, [[0, '#8a7a5b'], [0.6, '#4d3f28'], [1, '#241b0d']], X - 4, -23)); line(g, '#1c1408', 1.6); g.beginPath(); g.moveTo(X, -18); g.lineTo(X + Math.cos(a) * 10, -18 + Math.sin(a) * 10); line(g, '#ffefc4', 2.6) }
  for (let i = 0; i < 3; i++) { rr(g, -26 + i * 18, -23, 14, 10, 2.5); fill(g, i === 1 && on ? '#c4241c' : '#8a7a5b'); line(g, '#1c1408', 1.2) }
  if (on) for (let i = 0; i < 2; i++) { const q = (beat! / 2 + i / 2) % 1; g.globalAlpha = Math.sin(q * Math.PI) * 0.85; g.save(); g.translate(-40 - q * 46 + i * 26, -118 - q * 44); g.rotate(Math.sin(t * 2 + i) * 0.2); el(g, 0, 0, 7, 5, -0.4); fill(g, '#fff3d0'); g.beginPath(); g.moveTo(6, -1); g.lineTo(6, -24); g.quadraticCurveTo(15, -20, 14, -10); line(g, '#fff3d0', 2.6); g.restore(); g.globalAlpha = 1 }
  g.restore()
}
