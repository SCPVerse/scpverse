// The garage in Portland where Grady's head comes out of the wall: sea-green boards, a lilac floor, a yellow tape. The
// camera that films his other end hangs in a corner; whatever Nando has to say from there, he writes on cardboard.
import { clamp, mix, rnd, ss, X, Y, type Eye, type G, type Pt } from './pv2952-dog'

/** The line on the floor, five metres from where he was found. His paws stop at LINE + 0.06. */
export const LINE = 3
export interface Lay { e: Eye; tall: boolean; hole: Pt; home: Pt; tv: Box; map: Box; win: Box | null; boss: Pt }
export interface Box { x: number; y: number; w: number; h: number }
export function lay(w: number, h: number): Lay {
  const tall = w / h < 0.95, s3 = Math.min(h * 0.66, w * (tall ? 1.16 : 0.6)), cam = 0.8
  const foot = h * (tall ? 0.735 : 0.77), e: Eye = { w, h, cx: w * (tall ? 0.52 : 0.5), hor: foot - cam * s3, f: s3 * 3, cam }
  const wide = w / (e.f / 9.6), hx = tall ? -wide * 0.27 : -Math.min(1.9, wide * 0.26)
  const base = Y(e, 0, 9.6), top = 64
  const th = tall ? Math.min(124, (base - top) * 0.48) : Math.min(196, (base - top) * 0.74), tw = th * 1.34
  const tv: Box = { w: tw, h: th, x: tall ? w - tw - 12 : Math.min(w - tw - 24, e.cx + w * 0.17), y: tall ? top + 10 : top + 22 }
  const mw = tall ? Math.min(w - tw - 40, 188) : Math.min(290, w * 0.21), map: Box = { w: mw, h: mw * 0.56, x: tall ? 14 : e.cx - mw * 0.54, y: tall ? top + 14 : top + 26 }
  return { e, tall, hole: [hx, 9.6], home: [hx * 0.62, 7.6], tv, map, win: tall ? null : { x: Math.max(18, w * 0.05), y: top + 20, w: Math.min(210, w * 0.15), h: Math.min(170, (base - top) * 0.62) }, boss: [tall ? wide * 0.33 : Math.min(2.5, wide * 0.36), 9.1] }
}

export const INK = '#2a2342'
const ROUTE: Pt[] = [[14, 33], [17, 41], [22, 47], [27, 52], [31, 62], [35, 72], [38, 62], [40, 50], [46, 40], [51, 31], [56, 34], [62, 36], [66, 43], [70, 47], [75, 42], [80, 38], [84, 35], [88, 36]]
/** A point of him on the map: 0 is Portland, 1 is Japan. */
export const route = (k: number): Pt => { const q = clamp(k) * (ROUTE.length - 1), i = Math.min(ROUTE.length - 2, Math.floor(q)), m = q - i; return [mix(ROUTE[i][0], ROUTE[i + 1][0], m), mix(ROUTE[i][1], ROUTE[i + 1][1], m)] }
const LAND: Pt[][] = [
  [[5, 20], [14, 14], [27, 12], [36, 16], [33, 26], [29, 31], [27, 40], [22, 42], [26, 50], [29, 54], [22, 50], [15, 40], [12, 32], [5, 28]],
  [[28, 54], [35, 54], [40, 62], [37, 72], [33, 86], [30, 80], [28, 66]],
  [[45, 25], [52, 18], [66, 13], [84, 14], [95, 20], [90, 28], [84, 30], [82, 40], [76, 46], [77, 54], [73, 52], [70, 46], [67, 54], [63, 46], [58, 42], [52, 38], [46, 38], [44, 32]],
  [[45, 42], [55, 42], [62, 52], [58, 62], [54, 76], [49, 70], [48, 58], [42, 52]],
  [[80, 64], [89, 62], [94, 72], [88, 79], [80, 75]], [[87, 32], [90, 30], [89, 38], [86, 40]], [[37, 9], [43, 7], [42, 15], [38, 16]],
]

export interface Thing { id: string; x: number; z: number; lift: number; spin: number; on: boolean; /** Smaller on a narrow screen, where three of them share the floor. */ k?: number }
export interface World {
  sun: number; night: number
  /** Nando, on the television. */
  sign: string; signUp: number; seat: 'him' | 'bag' | 'empty' | 'card'; wag: number; clock: string; rub: number
  /** The television or the map, brought near. */
  lean: number; what: 'tv' | 'map'
  /** How much of the line has gone dark, from Japan to here. */
  dark: number; stone: number
  tape: number; tapeUp: number
  things: Thing[]
  plate: { x: number; z: number; food: number; on: boolean; lift: number }
  prints: number
  boss: number; suit: boolean
  nando: { in: number; low: number; reach: number; turn: number; near: number; x: number }
  bird: number; paper: Pt | null
  slipper: boolean
}
export const world = (): World => ({ sun: 0, night: 0, sign: '', signUp: 0, seat: 'him', wag: 0, clock: '', rub: 0, lean: 0, what: 'tv', dark: 0, stone: 0, tape: LINE, tapeUp: 0, things: [], plate: { x: 0, z: 0, food: 1, on: false, lift: 0 }, prints: 0, boss: 0, suit: false, nando: { in: 0, low: 0, reach: 0, turn: 0, near: 0, x: 0 }, bird: 0, paper: null, slipper: false })

const rr = (c: G, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))) }
const poly = (c: G, p: Pt[]) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath() }

// ------------------------------------------------ what never moves
export function still(l: Lay, dpr: number): HTMLCanvasElement {
  const { e } = l, cv = document.createElement('canvas')
  cv.width = Math.round(e.w * dpr); cv.height = Math.round(e.h * dpr)
  const c = cv.getContext('2d')!
  c.scale(dpr, dpr)
  const base = Y(e, 0, 9.6), m = e.f / 9.6
  // wall: boards of painted wood
  const g = c.createLinearGradient(0, 40, 0, base)
  g.addColorStop(0, '#9cc9bd'); g.addColorStop(1, '#c2e0d3')
  c.fillStyle = g; c.fillRect(0, 0, e.w, base + 2)
  const bw = m * 0.3
  for (let x = (e.cx % bw) - bw, i = 0; x < e.w; x += bw, i++) {
    c.fillStyle = `rgb(${rnd(i) > 0.5 ? '255 255 255' : '40 90 96'} / ${0.03 + rnd(i + 5) * 0.06})`; c.fillRect(x, 0, bw, base)
    c.fillStyle = 'rgb(34 84 92 / 0.24)'; c.fillRect(x, 0, 1.6, base); c.fillStyle = 'rgb(255 255 255 / 0.26)'; c.fillRect(x + 1.6, 0, 1.2, base)
    c.strokeStyle = 'rgb(38 90 98 / 0.12)'; c.lineWidth = 1
    for (let q = 0; q < 3; q++) { const y = rnd(i * 9 + q) * base, px = x + 5 + rnd(i * 5 + q) * (bw - 12); c.beginPath(); c.moveTo(px, y); c.bezierCurveTo(px + 3, y + 30, px - 3, y + 60, px + 1, y + 96); c.stroke() }
  }
  // skirting
  c.fillStyle = '#f4efe2'; c.fillRect(0, base - m * 0.1, e.w, m * 0.1); c.fillStyle = 'rgb(42 35 66 / 0.24)'; c.fillRect(0, base - 2, e.w, 3); c.fillStyle = 'rgb(42 35 66 / 0.14)'; c.fillRect(0, base - m * 0.1 - 2, e.w, 2)
  // floor
  const f = c.createLinearGradient(0, base, 0, e.h)
  f.addColorStop(0, '#8f8cb4'); f.addColorStop(0.35, '#a7a3c6'); f.addColorStop(1, '#bdb8d6')
  c.fillStyle = f; c.fillRect(0, base, e.w, e.h - base)
  for (let i = 0; i < 900; i++) {
    const z = 1.6 + rnd(i) * 8, x = (rnd(i + 400) - 0.5) * 9, s = (e.f / z) * 0.012 * (0.4 + rnd(i + 9)), px = X(e, x, z), py = Y(e, 0, z)
    if (py > e.h || px < 0 || px > e.w) continue
    c.fillStyle = i % 2 ? 'rgb(70 62 116 / 0.16)' : 'rgb(255 255 255 / 0.2)'; c.beginPath(); c.ellipse(px, py, s, s * 0.35, 0, 0, 7); c.fill()
  }
  c.strokeStyle = 'rgb(72 62 116 / 0.36)'
  for (const x of [-4.5, -1.5, 1.5, 4.5]) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(X(e, x, 9.6), base); c.lineTo(X(e, x, 1.4), Y(e, 0, 1.4)); c.stroke() }
  for (const z of [8.3, 5.4, 2.36]) { c.lineWidth = 14 / z; c.beginPath(); c.moveTo(0, Y(e, 0, z)); c.lineTo(e.w, Y(e, 0, z)); c.stroke() }
  // an old stain of oil
  for (const [x, z, r] of [[1.25, 5.8, 0.34], [1.5, 5.5, 0.16]]) { c.fillStyle = 'rgb(58 50 98 / 0.18)'; c.beginPath(); c.ellipse(X(e, x, z), Y(e, 0, z), (r * e.f) / z, (r * e.f * 0.24) / z, 0.05, 0, 7); c.fill() }

  // the hole: far too well finished for a garage
  const hx = X(e, l.hole[0], 9.6), R = m * 0.31, hy = base - R * 0.92
  c.fillStyle = 'rgb(42 35 66 / 0.24)'; c.beginPath(); c.arc(hx + 4, hy + 6, R * 1.24, 0, 7); c.fill()
  c.save(); c.beginPath(); c.rect(0, 0, e.w, base + 1); c.clip()
  c.fillStyle = '#7a3d2c'; c.beginPath(); c.arc(hx, hy, R * 1.24, 0, 7); c.fill()
  c.strokeStyle = '#b2664a'; c.lineWidth = R * 0.09; c.beginPath(); c.arc(hx, hy, R * 1.15, 0, 7); c.stroke()
  c.strokeStyle = '#5b2a22'; c.lineWidth = R * 0.05; c.beginPath(); c.arc(hx, hy, R * 1.03, 0, 7); c.stroke()
  c.fillStyle = '#2b1c30'; c.beginPath(); c.arc(hx, hy, R, 0, 7); c.fill()
  c.restore()
  c.fillStyle = '#f2c14b'; rr(c, hx - R * 0.62, hy - R * 1.24 - R * 0.24, R * 1.24, R * 0.36, 3); c.fill()
  c.fillStyle = INK; c.font = `800 ${Math.max(9, R * 0.25)}px Archivo, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SCP-2952', hx, hy - R * 1.29)

  if (l.win) window_(c, l.win)
  if (!l.tall) tools(c, l, m)
  return cv
}
function window_(c: G, b: Box): void {
  c.fillStyle = 'rgb(42 35 66 / 0.2)'; c.fillRect(b.x - 6, b.y - 2, b.w + 18, b.h + 18)
  c.fillStyle = '#f4efe2'; c.fillRect(b.x - 9, b.y - 9, b.w + 18, b.h + 18)
  const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, '#b9d3e6'); g.addColorStop(1, '#e8eef0')
  c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h)
  c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip()
  // firs, and a street that goes down
  for (let i = 0; i < 9; i++) { const x = b.x + (i / 8) * b.w, h = b.h * (0.34 + rnd(i + 2) * 0.32); c.fillStyle = i % 2 ? '#6f9b97' : '#4f8084'; for (let q = 0; q < 4; q++) poly(c, [[x, b.y + b.h - h + q * h * 0.19], [x - 8 - q * 5, b.y + b.h - h + (q + 1.35) * h * 0.21], [x + 8 + q * 5, b.y + b.h - h + (q + 1.35) * h * 0.21]]), c.fill(); c.fillRect(x - 2, b.y + b.h - 20, 4, 20) }
  c.fillStyle = '#89aaa0'; c.fillRect(b.x, b.y + b.h * 0.86, b.w, b.h * 0.2)
  c.restore()
  c.fillStyle = '#f4efe2'; c.fillRect(b.x + b.w / 2 - 4, b.y, 8, b.h); c.fillRect(b.x, b.y + b.h * 0.46, b.w, 7)
  c.fillStyle = '#dcd4c0'; c.fillRect(b.x - 15, b.y + b.h + 9, b.w + 30, 9)
}
function tools(c: G, l: Lay, m: number): void {
  const { e } = l, base = Y(e, 0, 9.6), x = Math.min(e.w - 40, l.tv.x + l.tv.w + 60)
  // whatever the family left: skis and a rake, on the far right
  if (e.w - x < 60) return
  c.lineCap = 'round'
  for (const [dx, col] of [[0, '#d94f5c'], [18, '#d94f5c']] as const) { c.strokeStyle = 'rgb(42 35 66 / 0.18)'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + dx + 7, base - 6); c.lineTo(x + dx + 21, base - m * 1.36); c.stroke(); c.strokeStyle = col; c.beginPath(); c.moveTo(x + dx, base - 6); c.lineTo(x + dx + 14, base - m * 1.34); c.quadraticCurveTo(x + dx + 17, base - m * 1.44, x + dx + 28, base - m * 1.44); c.stroke(); c.strokeStyle = '#fff3df'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + dx + 4, base - m * 0.4); c.lineTo(x + dx + 9, base - m * 0.85); c.stroke() }
}

// ------------------------------------------------ the television
const HIM = { skin: '#b8744f', dark: '#9a5b3f', hair: '#33202a', coat: '#b3375f', coat2: '#8f2549' }
export function television(c: G, b: Box, w: World, t: number): void {
  const k = b.w / 320
  c.save(); c.translate(b.x, b.y); c.scale(k, k)
  // 320 × 239, with the box around it
  c.fillStyle = 'rgb(42 35 66 / 0.26)'; rr(c, -4, 6, 336, 246, 22); c.fill()
  c.fillStyle = '#e9e1cf'; rr(c, -10, -10, 340, 252, 20); c.fill(); c.fillStyle = '#cfc4ab'; rr(c, -10, 216, 340, 26, 12); c.fill()
  c.fillStyle = INK; rr(c, 2, 2, 316, 206, 26); c.fill()
  c.fillStyle = '#d94f5c'; c.beginPath(); c.arc(300, 227, 5, 0, 7); c.fill()
  c.save(); rr(c, 8, 8, 304, 194, 22); c.clip()
  far(c, w, t)
  c.restore()
  c.fillStyle = 'rgb(255 255 255 / 0.1)'; c.beginPath(); c.moveTo(30, 8); c.lineTo(110, 8); c.lineTo(60, 202); c.lineTo(8, 202); c.lineTo(8, 30); c.fill()
  c.fillStyle = INK; c.font = '700 19px Archivo, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(w.clock, 8, 229)
  c.restore()
}
/** Kariwa, seen by a camera the size of a thumb. */
function far(c: G, w: World, t: number): void {
  c.fillStyle = '#f0dcb8'; c.fillRect(0, 0, 320, 150)
  c.fillStyle = '#d8bb8c'; for (const x of [0, 104, 208, 312]) c.fillRect(x - 3, 0, 6, 150)
  // a window with a paddy in it: when it is day here, it is night there
  c.fillStyle = w.night > 0.5 ? '#bfe0ec' : '#2c3a68'; c.fillRect(118, 18, 78, 58); c.fillStyle = w.night > 0.5 ? '#8fbf86' : '#25305a'; c.fillRect(118, 56, 78, 20)
  if (w.night <= 0.5) { c.fillStyle = '#fff3c9'; c.beginPath(); c.arc(178, 32, 7, 0, 7); c.fill() }
  c.strokeStyle = '#a87f4d'; c.lineWidth = 5; c.strokeRect(118, 18, 78, 58)
  c.fillStyle = '#c8a06a'; c.fillRect(0, 148, 320, 60); c.fillStyle = 'rgb(120 74 40 / 0.25)'; for (const y of [160, 178]) c.fillRect(0, y, 320, 3)
  // his other end: it goes into the wall on the left
  const wag = Math.sin(t * 17) * w.wag * 13, bx = 92 + wag
  c.fillStyle = 'rgb(80 44 40 / 0.3)'; c.beginPath(); c.ellipse(92, 196, 84, 10, 0, 0, 7); c.fill()
  for (const q of [-1, 1]) { c.fillStyle = '#d0732b'; rr(c, 92 + q * 38 - 18 + wag * 0.3, 128, 36, 50, 14); c.fill(); c.fillStyle = '#fff3df'; rr(c, 92 + q * 40 - 17, 164, 34, 33, 13); c.fill(); c.strokeStyle = '#c79f7e'; c.lineWidth = 2.4; for (const p of [-6, 4]) { c.beginPath(); c.moveTo(92 + q * 40 + p, 187); c.lineTo(92 + q * 40 + p, 196); c.stroke() } }
  c.fillStyle = '#e88d3a'; c.beginPath(); c.ellipse(bx, 106, 76, 62, wag * 0.006, 0, 7); c.fill()
  for (let i = 0; i < 60; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i + 70)) * 0.92; c.strokeStyle = i % 2 ? '#f9b165' : '#c96d29'; c.globalAlpha = 0.6; c.lineWidth = 2.6; c.beginPath(); c.moveTo(bx + Math.cos(a) * r * 76, 106 + Math.sin(a) * r * 60); c.lineTo(bx + Math.cos(a) * r * 82, 116 + Math.sin(a) * r * 60); c.stroke() }
  c.globalAlpha = 1
  c.fillStyle = '#fff3df'
  for (const q of [-1, 1]) { c.beginPath(); c.ellipse(bx + q * 27, 130, 33, 36, q * 0.24, 0, 7); c.fill() }
  c.strokeStyle = '#d9b795'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, 104); c.quadraticCurveTo(bx + 3, 128, bx, 154); c.stroke()
  // hardly a tail, but it does what it can
  c.save(); c.translate(bx, 82); c.rotate(Math.sin(t * 17) * w.wag * 0.7); c.fillStyle = '#f6ab58'; c.beginPath(); c.moveTo(-17, 12); c.quadraticCurveTo(-13, -22, 0, -26); c.quadraticCurveTo(13, -22, 17, 12); c.fill(); c.strokeStyle = '#c96d29'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-4, 4); c.lineTo(-2, -14); c.moveTo(6, 4); c.lineTo(4, -12); c.stroke(); c.restore()
  // the chair
  c.strokeStyle = '#6a4a78'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(208, 92); c.lineTo(208, 196); c.moveTo(280, 92); c.lineTo(280, 196); c.moveTo(208, 150); c.lineTo(280, 150); c.moveTo(208, 104); c.lineTo(280, 104); c.stroke()
  if (w.seat === 'bag') { c.fillStyle = '#4b6fa8'; rr(c, 288, 142, 40, 56, 6); c.fill(); c.strokeStyle = '#2c4676'; c.lineWidth = 4; c.strokeRect(300, 130, 18, 12) }
  if (w.seat === 'him' || w.seat === 'bag') him(c, w, t)
  if (w.seat === 'card') { c.save(); c.translate(244, 118); c.rotate(-0.06); cardboard(c, w.sign, 118, 74); c.restore() }
}
function him(c: G, w: World, t: number): void {
  const b = Math.sin(t * 1.7) * 1.4
  c.fillStyle = '#39406b'; rr(c, 204, 146, 34, 50, 10); c.fill(); rr(c, 250, 146, 34, 50, 10); c.fill()
  c.fillStyle = HIM.coat; c.beginPath(); c.moveTo(204, 156); c.bezierCurveTo(198, 112 + b, 214, 96 + b, 244, 96 + b); c.bezierCurveTo(274, 96 + b, 290, 112 + b, 284, 156); c.fill()
  c.strokeStyle = HIM.coat2; c.lineWidth = 3; c.beginPath(); c.moveTo(244, 100 + b); c.lineTo(244, 154); c.stroke()
  // the arm that scratches him, when it does
  if (w.rub > 0.05) { c.strokeStyle = HIM.coat; c.lineWidth = 19; const a = Math.sin(t * 7) * 8 * w.rub; c.beginPath(); c.moveTo(212, 118 + b); c.quadraticCurveTo(190, 112, mix(204, 156, w.rub), mix(150, 74, w.rub) + a * 0.4); c.stroke(); c.fillStyle = HIM.skin; c.beginPath(); c.arc(mix(204, 146, w.rub) + a, mix(150, 72, w.rub), 11, 0, 7); c.fill() }
  c.save(); c.translate(244, 66 + b); c.rotate(-0.05 + Math.sin(t * 0.9) * 0.03)
  c.fillStyle = HIM.dark; c.fillRect(-9, 20, 18, 14)
  c.fillStyle = HIM.hair; for (let i = 0; i < 15; i++) { const a = Math.PI * (0.82 + (i / 14) * 1.36); c.beginPath(); c.arc(Math.cos(a) * 27, Math.sin(a) * 27 - 3, 11, 0, 7); c.fill() }
  c.fillStyle = HIM.skin; c.beginPath(); c.ellipse(0, 3, 23, 26, 0, 0, 7); c.fill(); c.beginPath(); c.arc(-23, 5, 6, 0, 7); c.arc(23, 5, 6, 0, 7); c.fill()
  c.fillStyle = HIM.hair; c.beginPath(); c.arc(0, -20, 20, Math.PI, 0); c.fill()
  c.strokeStyle = INK; c.lineWidth = 2.4; for (const q of [-10, 10]) { c.fillStyle = 'rgb(255 255 255 / 0.5)'; c.beginPath(); c.arc(q, 2, 8, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(q - 1, 3, 2.6, 0, 7); c.fill() }
  c.strokeStyle = HIM.dark; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 5); c.lineTo(-2, 11); c.stroke(); c.strokeStyle = '#6d2a2a'; c.beginPath(); c.arc(0, 11, 9, 0.35, Math.PI - 0.35); c.stroke()
  c.restore()
  if (w.signUp > 0.01) {
    const y = mix(262, 128, ss(0, 1, w.signUp))
    c.save(); c.translate(184, y); c.rotate(-0.035 + Math.sin(t * 2.1) * 0.012)
    cardboard(c, w.sign, 238, 124)
    c.fillStyle = HIM.skin; for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { rr(c, q * 119 - 9, -22 + i * 11, 18, 10, 5); c.fill() }
    c.restore()
  }
}
/** Brown cardboard and a pen that is nearly dry. */
function cardboard(c: G, text: string, w: number, h: number): void {
  c.fillStyle = 'rgb(42 35 66 / 0.3)'; c.fillRect(-w / 2 + 3, -h / 2 + 5, w, h)
  c.fillStyle = '#dcb27c'; c.beginPath(); c.moveTo(-w / 2, -h / 2 + 3); c.lineTo(w / 2 - 3, -h / 2); c.lineTo(w / 2, h / 2 - 2); c.lineTo(-w / 2 + 4, h / 2); c.fill()
  c.strokeStyle = 'rgb(140 92 46 / 0.35)'; c.lineWidth = 1.4; for (let y = -h / 2 + 9; y < h / 2; y += 9) { c.beginPath(); c.moveTo(-w / 2 + 3, y); c.lineTo(w / 2 - 3, y); c.stroke() }
  if (!text) return
  let size = 40, rows: string[] = []
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'
  for (; size > 11; size--) {
    c.font = `800 ${size}px Archivo, sans-serif`
    rows = []; let row = ''
    for (const word of text.split(' ')) { if (word === '/') { rows.push(row); row = ''; continue } const next = row ? `${row} ${word}` : word; if (row && c.measureText(next).width * 1.03 > w - 22) { rows.push(row); row = word } else row = next }
    rows.push(row)
    if (rows.length * size * 1.04 <= h - 14 && rows.every((r) => c.measureText(r).width * 1.03 <= w - 18)) break
  }
  c.fillStyle = INK
  rows.forEach((r, i) => {
    let x = (-c.measureText(r).width * 1.03) / 2
    const y = (i - (rows.length - 1) / 2) * size * 1.04 + size * 0.36
    for (const [q, ch] of [...r].entries()) { const n = i * 31 + q; c.save(); c.translate(x, y + (rnd(n) - 0.5) * size * 0.1); c.rotate((rnd(n + 50) - 0.5) * 0.11); c.fillText(ch, 0, 0); c.restore(); x += c.measureText(ch).width * 1.03 }
  })
}

// ------------------------------------------------ the map
export function chart(c: G, b: Box, w: World, t: number): void {
  const k = b.w / 100, hgt = b.h / k
  c.save(); c.translate(b.x, b.y); c.scale(k, k)
  c.fillStyle = 'rgb(42 35 66 / 0.22)'; c.fillRect(1, 1.6, 101, hgt + 1); c.fillStyle = '#8a4a34'; c.fillRect(-2, -2, 104, hgt + 4); c.fillStyle = '#3f7f9e'; c.fillRect(0, 0, 100, hgt)
  const sy = hgt / 92
  c.fillStyle = '#f0dfb6'
  for (const p of LAND) { poly(c, p.map(([x, y]) => [x, y * sy] as Pt)); c.fill() }
  c.lineCap = c.lineJoin = 'round'
  const line = (from: number, to: number, col: string, wd: number) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = route(mix(from, to, i / 60)); if (i) c.lineTo(x, y * sy); else c.moveTo(x, y * sy) } c.stroke() }
  const on = 1 - w.dark
  line(0, 1, '#7a4a3c', 2.6); if (on > 0.005) line(0, on, '#f28a35', 2.6)
  const n = 30
  for (let i = 0; i <= n; i++) { const q = i / n, [x, y] = route(q), lit = q <= on - 0.001; c.fillStyle = lit ? '#fff2b0' : '#4b3038'; c.beginPath(); c.arc(x, y * sy, lit ? 0.95 : 0.7, 0, 7); c.fill(); if (lit && Math.abs(q - on) < 0.04 && w.dark > 0) { c.fillStyle = `rgb(255 240 170 / ${0.35 + 0.2 * Math.sin(t * 5)})`; c.beginPath(); c.arc(x, y * sy, 2.6, 0, 7); c.fill() } }
  if (w.stone > 0) for (const q of [0.69, 0.75]) { const [x, y] = route(q); c.strokeStyle = '#d6264a'; c.lineWidth = 0.9; c.globalAlpha = w.stone; c.beginPath(); c.arc(x, y * sy, 2.9 + Math.sin(t * 3 + q * 40) * 0.4, 0, 7); c.stroke(); c.globalAlpha = 1 }
  // the face at one end, and the rest at the other
  const [hx, hy] = route(0)
  c.fillStyle = '#f28a35'; c.beginPath(); c.moveTo(hx - 3.4, hy * sy - 1); c.lineTo(hx - 3, hy * sy - 5.4); c.lineTo(hx - 0.6, hy * sy - 3); c.lineTo(hx + 0.6, hy * sy - 3); c.lineTo(hx + 3, hy * sy - 5.4); c.lineTo(hx + 3.4, hy * sy - 1); c.closePath(); c.fill(); c.beginPath(); c.arc(hx, hy * sy, 3.4, 0, 7); c.fill(); c.fillStyle = '#fff3df'; c.beginPath(); c.arc(hx, hy * sy + 1.2, 1.9, 0, 7); c.fill(); c.fillStyle = INK; for (const [q, y] of [[-1.3, -0.6], [1.3, -0.6], [0, 0.7]]) { c.beginPath(); c.arc(hx + q, hy * sy + y, 0.55, 0, 7); c.fill() }
  c.restore()
}

// ------------------------------------------------ on the floor
export function tape(c: G, e: Eye, w: World, five: string): void {
  const z = w.tape, a = Y(e, 0, z + 0.055), b = Y(e, 0, z - 0.055), up = w.tapeUp * 26
  c.fillStyle = 'rgb(44 34 74 / 0.2)'; c.fillRect(-4, a + 4 + up * 0.4, e.w + 8, b - a)
  c.fillStyle = '#f7ca18'; c.beginPath(); c.moveTo(-4, a); c.quadraticCurveTo(e.w * 0.4, a - up * 0.2, e.w + 4, a - up); c.lineTo(e.w + 4, b - up); c.quadraticCurveTo(e.w * 0.4, b - up * 0.2, -4, b); c.fill()
  c.fillStyle = 'rgb(255 255 255 / 0.35)'; c.fillRect(-4, a, e.w * 0.55, 1.6); c.fillStyle = 'rgb(150 96 0 / 0.4)'; c.fillRect(-4, b - 1.4, e.w * 0.6, 1.4)
  const h = b - a
  c.fillStyle = INK; c.font = `800 ${h * 0.74}px Archivo, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
  for (const x of [-0.95, 0.95]) { c.save(); c.translate(X(e, x, z), (a + b) / 2 + 0.5 - (x > 0 ? up * 0.6 : 0)); c.scale(1.24, 1); c.fillText(five, 0, 0); c.restore() }
}
export function bed(c: G, l: Lay): void {
  const { e } = l, [x, z] = [l.home[0], l.home[1] + 0.25], s = e.f / z, px = X(e, x, z), py = Y(e, 0, z)
  c.fillStyle = 'rgb(44 34 74 / 0.25)'; c.beginPath(); c.ellipse(px, py + 0.03 * s, 0.6 * s, 0.17 * s, 0, 0, 7); c.fill()
  c.fillStyle = '#7d3f77'; c.beginPath(); c.ellipse(px, py - 0.02 * s, 0.56 * s, 0.16 * s, 0, 0, 7); c.fill()
  c.fillStyle = '#a55c98'; c.beginPath(); c.ellipse(px, py - 0.05 * s, 0.53 * s, 0.14 * s, 0, 0, 7); c.fill(); c.fillStyle = '#8a4882'; c.beginPath(); c.ellipse(px, py - 0.035 * s, 0.4 * s, 0.09 * s, 0, 0, 7); c.fill()
}
export function thing(c: G, e: Eye, q: Thing): void {
  const s = e.f / q.z, x = X(e, q.x, q.z), y = Y(e, 0, q.z), up = q.lift * s
  c.fillStyle = `rgb(44 34 74 / ${0.28 - Math.min(0.12, q.lift * 0.4)})`; c.beginPath(); c.ellipse(x, y + 0.01 * s, 0.12 * s * (q.k ?? 1), 0.035 * s * (q.k ?? 1), 0, 0, 7); c.fill()
  c.save(); c.translate(x, y - up); c.scale(s * (q.k ?? 1), s * (q.k ?? 1))
  if (q.id === 'ball') {
    c.translate(0, -0.075); c.rotate(q.spin); c.fillStyle = '#16a3a3'; c.beginPath(); c.arc(0, 0, 0.078, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#f5f0e2'; c.fillRect(-0.1, -0.02, 0.2, 0.04); c.fillStyle = '#d94f5c'; c.beginPath(); c.arc(0.02, 0, 0.012, 0, 7); c.fill(); c.restore()
    c.rotate(-q.spin); c.fillStyle = 'rgb(255 255 255 / 0.4)'; c.beginPath(); c.ellipse(-0.028, -0.036, 0.022, 0.012, -0.6, 0, 7); c.fill(); c.strokeStyle = 'rgb(10 70 80 / 0.5)'; c.lineWidth = 0.007; c.beginPath(); c.arc(0, 0, 0.075, 0.3, 2.4); c.stroke()
  } else if (q.id === 'bacon') {
    c.fillStyle = '#f7f3ea'; c.beginPath(); c.ellipse(0, -0.012, 0.13, 0.042, 0, 0, 7); c.fill(); c.fillStyle = '#d9d2c4'; c.beginPath(); c.ellipse(0, -0.012, 0.095, 0.027, 0, 0, 7); c.fill()
    if (q.on) for (const [dy, off] of [[-0.03, 0], [-0.052, 0.022]]) for (const [wd, col] of [[0.034, '#b8353c'], [0.012, '#f7c9b2']] as const) { c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 12; i++) { const p = i / 12; c.lineTo(-0.085 + p * 0.17 + off * 0.4, dy + Math.sin(p * 9 + off * 40) * 0.011) } c.stroke() }
  } else if (q.id === 'slipper') {
    c.rotate(q.spin * 0.2); c.fillStyle = '#5a3a2e'; c.beginPath(); c.ellipse(0, -0.012, 0.15, 0.034, 0, 0, 7); c.fill()
    c.fillStyle = '#e8d6b8'; c.beginPath(); c.ellipse(-0.035, -0.03, 0.1, 0.028, 0, 0, 7); c.fill()
    c.fillStyle = '#35589b'; c.beginPath(); c.moveTo(-0.03, -0.03); c.bezierCurveTo(-0.02, -0.12, 0.08, -0.125, 0.135, -0.06); c.quadraticCurveTo(0.165, -0.02, 0.13, -0.008); c.lineTo(-0.01, -0.006); c.fill()
    c.save(); c.clip(); c.strokeStyle = '#d94f5c'; c.lineWidth = 0.011; for (const p of [0.02, 0.07, 0.12]) { c.beginPath(); c.moveTo(p, -0.13); c.lineTo(p + 0.012, 0); c.stroke() } c.strokeStyle = '#f5d04a'; c.lineWidth = 0.007; for (const p of [-0.085, -0.045]) { c.beginPath(); c.moveTo(-0.05, p); c.lineTo(0.17, p + 0.012); c.stroke() } c.restore()
    c.strokeStyle = '#f3e7cf'; c.lineWidth = 0.022; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.03, -0.028); c.bezierCurveTo(-0.02, -0.07, 0, -0.1, 0.03, -0.105); c.stroke()
  }
  c.restore()
}
export function dish(c: G, e: Eye, w: World): void {
  const p = w.plate; if (!p.on) return
  const s = e.f / p.z, x = X(e, p.x, p.z), y = Y(e, 0, p.z) - p.lift * s
  c.fillStyle = 'rgb(44 34 74 / 0.26)'; c.beginPath(); c.ellipse(x, Y(e, 0, p.z) + 0.014 * s, 0.17 * s, 0.05 * s, 0, 0, 7); c.fill()
  c.save(); c.translate(x, y); c.scale(s, s)
  c.fillStyle = '#2d63a8'; c.beginPath(); c.ellipse(0, -0.012, 0.165, 0.055, 0, 0, 7); c.fill(); c.fillStyle = '#fbf9f2'; c.beginPath(); c.ellipse(0, -0.016, 0.153, 0.048, 0, 0, 7); c.fill(); c.fillStyle = '#e4e0d4'; c.beginPath(); c.ellipse(0, -0.012, 0.11, 0.031, 0, 0, 7); c.fill()
  if (p.food > 0.02) {
    c.globalAlpha = p.food
    c.fillStyle = '#f0a41e'; c.beginPath(); c.ellipse(-0.03, -0.017, 0.062, 0.02, 0, 0, 7); c.fill(); c.fillStyle = 'rgb(255 248 200 / 0.8)'; c.beginPath(); c.ellipse(-0.05, -0.023, 0.02, 0.005, 0, 0, 7); c.fill()
    c.fillStyle = '#8b5a34'; for (const [a, b] of [[0.05, -0.02], [0.075, -0.012], [0.062, -0.034], [0.03, -0.034]]) { c.beginPath(); c.ellipse(a, b, 0.017, 0.013, 0, 0, 7); c.fill() }
    c.fillStyle = '#c3324f'; for (const [a, b] of [[-0.09, -0.02], [-0.075, -0.034]]) { c.beginPath(); c.arc(a, b, 0.013, 0, 7); c.fill() }
    for (const [a, b, q] of [[0.1, -0.04, '#fff'], [0.115, -0.03, '#f2d64b']] as const) { c.fillStyle = q; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(a + Math.cos(i * 1.256) * 0.011, b + Math.sin(i * 1.256) * 0.008, 0.008, 0, 7); c.fill() } }
    c.globalAlpha = 1
  }
  // the little sheet nobody in this sector can read
  c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(0.14, -0.005); c.lineTo(0.17, -0.13); c.lineTo(0.27, -0.12); c.lineTo(0.25, 0.008); c.fill(); c.strokeStyle = '#4c4a80'; c.lineWidth = 0.006; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0.176 - i * 0.004, -0.106 + i * 0.024); c.lineTo(0.25 - i * 0.004 - (i % 2) * 0.02, -0.1 + i * 0.024); c.stroke() }
  c.restore()
}
/** Flour, in steps a grain of rice long, from the plate to his side. */
export function prints(c: G, e: Eye, from: Pt, to: Pt, k: number): void {
  c.fillStyle = 'rgb(255 253 246 / 0.95)'
  const n = 34
  for (let q = 0; q < 3; q++) for (let i = 0; i < n * k; i++) {
    const p = i / n, x = mix(from[0], to[0], p) + Math.sin(p * 9 + q * 2) * 0.05 + (i % 2 ? 0.012 : -0.012) + q * 0.035, z = mix(from[1], to[1], p) + q * 0.05, s = e.f / z
    c.beginPath(); c.ellipse(X(e, x, z), Y(e, 0, z), Math.max(1, 0.0085 * s), Math.max(0.7, 0.004 * s), 0, 0, 7); c.fill()
  }
}
/** The director, in earth, with his badge. */
export function director(c: G, l: Lay, w: World, t: number): void {
  const { e } = l, [x, z] = l.boss, s = e.f / z, px = X(e, x, z), py = Y(e, 0, z)
  c.save(); c.translate(px, py); c.scale(s, s)
  c.fillStyle = 'rgb(44 34 74 / 0.3)'; c.fillRect(-0.24, -0.02, 0.5, 0.05)
  if (w.suit) { c.fillStyle = '#4b5570'; c.beginPath(); c.moveTo(-0.17, -0.2); c.quadraticCurveTo(-0.06, -0.31, 0.05, -0.27); c.quadraticCurveTo(0.17, -0.29, 0.2, -0.18); c.lineTo(-0.18, -0.16); c.fill(); c.fillStyle = '#d94f5c'; c.beginPath(); c.moveTo(0.02, -0.26); c.lineTo(0.045, -0.13); c.lineTo(0.075, -0.255); c.fill() } else {
    c.fillStyle = '#5b3b33'; c.beginPath(); c.moveTo(-0.21, -0.18); c.quadraticCurveTo(-0.08, -0.25, 0.02, -0.215); c.quadraticCurveTo(0.12, -0.25, 0.21, -0.18); c.fill()
    const u = ss(0, 1, w.boss)
    if (u > 0.01) { c.save(); c.beginPath(); c.rect(-0.3, -0.7, 0.6, 0.5); c.clip(); c.translate(0.02, mix(-0.06, -0.24, u)); c.rotate(Math.sin(t * 2.4) * 0.05); c.fillStyle = '#463c56'; c.beginPath(); c.ellipse(0, 0, 0.085, 0.11, 0, 0, 7); c.fill(); c.fillStyle = '#ef9aa0'; c.beginPath(); c.ellipse(0, -0.055, 0.026, 0.02, 0, 0, 7); c.fill(); c.fillStyle = INK; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 0.032, -0.074, 0.006, 0, 7); c.fill() } c.fillStyle = '#ef9aa0'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 0.082, 0.02, 0.028, 0.018, q * 0.7, 0, 7); c.fill() } c.restore() }
  }
  c.fillStyle = '#c98f57'; c.fillRect(-0.23, -0.19, 0.46, 0.19); c.fillStyle = '#a9713f'; c.fillRect(-0.23, -0.1, 0.46, 0.012); c.fillRect(-0.23, -0.19, 0.46, 0.014)
  c.fillStyle = '#fff'; c.fillRect(-0.07, -0.155, 0.14, 0.1); c.fillStyle = '#2d63a8'; c.fillRect(-0.07, -0.155, 0.14, 0.026); c.fillStyle = '#463c56'; c.beginPath(); c.arc(-0.038, -0.095, 0.02, 0, 7); c.fill(); c.fillRect(0, -0.11, 0.055, 0.009); c.fillRect(0, -0.088, 0.04, 0.009)
  c.restore()
}
/** The starling, along its way: 0 the door behind us, 0.5 over the floor, 1 gone. */
export function bird(c: G, e: Eye, k: number, t: number): void {
  if (k <= 0 || k >= 1) return
  const x = mix(e.w * 1.06, e.w * -0.06, k), y = e.h * (0.62 - Math.sin(k * Math.PI) * 0.18) + Math.sin(k * 14) * 12, s = mix(1.5, 0.8, k) * Math.min(1, e.w / 700), f = Math.sin(t * 26)
  c.save(); c.translate(x, y); c.scale(-s, s)
  c.fillStyle = '#2f2c52'; c.beginPath(); c.moveTo(-6, -2); c.quadraticCurveTo(-20, -30 * f, 2, -44 * f); c.quadraticCurveTo(14, -16 * f, 14, 0); c.fill()
  c.beginPath(); c.ellipse(4, 0, 22, 9, -0.08, 0, 7); c.fill(); c.beginPath(); c.arc(26, -5, 8, 0, 7); c.fill(); c.beginPath(); c.moveTo(-16, 0); c.lineTo(-36, 5); c.lineTo(-34, -4); c.fill()
  c.fillStyle = '#f2c14b'; c.beginPath(); c.moveTo(33, -7); c.lineTo(44, -3); c.lineTo(33, -2); c.fill(); c.fillStyle = '#bfe3d3'; for (let i = 0; i < 9; i++) c.fillRect(-10 + i * 4, -3 + (i % 3) * 3, 1.8, 1.8)
  c.restore()
}
export function folded(c: G, e: Eye, p: Pt, t: number): void {
  const s = e.f / p[1], x = X(e, p[0], p[1]), y = Y(e, 0, p[1])
  c.fillStyle = 'rgb(44 34 74 / 0.28)'; c.beginPath(); c.ellipse(x, y + 0.01 * s, 0.07 * s, 0.02 * s, 0, 0, 7); c.fill()
  c.fillStyle = '#fffaf0'; poly(c, [[x - 0.06 * s, y], [x - 0.035 * s, y - 0.06 * s], [x, y - 0.012 * s], [x + 0.04 * s, y - (0.06 + 0.006 * Math.sin(t * 2)) * s], [x + 0.065 * s, y + 0.004 * s], [x, y + 0.02 * s]]); c.fill()
  c.strokeStyle = '#cbbf9f'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 0.012 * s); c.lineTo(x, y + 0.02 * s); c.stroke()
}

// ------------------------------------------------ the light of a December morning, and the two of us in front of it
export function sun(c: G, e: Eye, k: number, him: number, night: number): void {
  if (night > 0.01) { c.fillStyle = `rgb(44 38 104 / ${0.4 * night})`; c.fillRect(0, 0, e.w, e.h) }
  if (k <= 0.01) return
  c.save(); c.globalCompositeOperation = 'soft-light'
  const g = c.createLinearGradient(0, e.h, 0, e.h * 0.1); g.addColorStop(0, `rgb(255 196 74 / ${0.95 * k})`); g.addColorStop(1, `rgb(255 150 90 / ${0.5 * k})`)
  c.fillStyle = g; c.fillRect(0, 0, e.w, e.h); c.restore()
  // the shadows come in before anybody does
  c.fillStyle = `rgb(74 38 92 / ${0.3 * k})`
  const man = (x: number, len: number, wd: number) => {
    const p = (q: number, z: number): Pt => [X(e, x + q * wd * (1 + (z - 1.8) * 0.06), z), Y(e, 0, z)], n = 1.7, m = n + len
    const at = (k: number) => mix(n, m, k), P = [p(-0.42, n), p(-0.5, at(0.42)), p(-0.46, at(0.56)), p(-0.16, at(0.63)), p(-0.14, at(0.67)), p(0.14, at(0.67)), p(0.16, at(0.63)), p(0.46, at(0.56)), p(0.5, at(0.42)), p(0.42, n)]
    c.beginPath(); c.moveTo(...P[0]); c.lineTo(...P[1]); c.quadraticCurveTo(...p(-0.52, at(0.52)), ...P[2]); c.quadraticCurveTo(...p(-0.2, at(0.6)), ...P[3]); c.lineTo(...P[4])
    const h = p(0, at(0.82)), top = p(0, m), l2 = p(-0.29, at(0.8)), r2 = p(0.29, at(0.8))
    c.bezierCurveTo(l2[0], p(0, at(0.7))[1], l2[0], top[1] + (h[1] - top[1]) * 0.2, top[0], top[1]); c.bezierCurveTo(r2[0], top[1] + (h[1] - top[1]) * 0.2, r2[0], p(0, at(0.7))[1], P[5][0], P[5][1])
    c.lineTo(...P[6]); c.quadraticCurveTo(...p(0.2, at(0.6)), ...P[7]); c.quadraticCurveTo(...p(0.52, at(0.52)), ...P[8]); c.lineTo(...P[9]); c.closePath(); c.fill()
  }
  man(-0.5, 2.6, 0.42)
  if (him > 0.02) man(mix(1.9, 0.62, him), 3, 0.42)
}

// ------------------------------------------------ Nando, from behind: he is on our side of the line
export function nando(c: G, l: Lay, w: World, t: number): void {
  const n = w.nando; if (n.in <= 0.01) return
  const { e } = l, u = (Math.min(e.h * 0.5, e.w * (l.tall ? 0.72 : 0.42)) / 400) * mix(1, 0.94, n.low)
  const x = mix(e.w + 230 * u, l.tall ? e.w - 78 * u : e.cx + e.w * 0.262, ss(0, 1, n.in)) - n.near * (l.tall ? 0.16 : 0.13) * e.w + n.x, y = e.h + mix(0, 78, n.low) * u + 6, b = Math.sin(t * 1.5) * 2
  c.save(); c.translate(x, y); c.scale(u, u)
  // the suitcase, let go of
  c.fillStyle = 'rgb(44 34 74 / 0.3)'; c.beginPath(); c.ellipse(170, -4, 80, 14, 0, 0, 7); c.fill(); c.fillStyle = '#4b6fa8'; rr(c, 118, -178, 104, 172, 14); c.fill(); c.fillStyle = '#3b5a8d'; for (const q of [140, 166, 192]) c.fillRect(q, -168, 5, 152); c.strokeStyle = '#2c3a5c'; c.lineWidth = 9; c.beginPath(); c.moveTo(146, -178); c.lineTo(146, -218); c.lineTo(194, -218); c.lineTo(194, -178); c.stroke()
  c.fillStyle = 'rgb(44 34 74 / 0.3)'; c.beginPath(); c.ellipse(0, -6, 170, 22, 0, 0, 7); c.fill()
  // legs, folded under him
  c.fillStyle = '#39406b'; c.beginPath(); c.moveTo(-128, -4); c.bezierCurveTo(-142, -62, -70, -78, 0, -74); c.bezierCurveTo(70, -78, 142, -62, 128, -4); c.fill()
  c.fillStyle = '#f0e4cc'; rr(c, -86, -26, 62, 26, 12); c.fill(); rr(c, 24, -26, 62, 26, 12); c.fill()
  // the arm he holds out
  const ax = mix(-112, -196, n.reach), ay = mix(-92, -168, n.reach)
  c.strokeStyle = HIM.coat2; c.lineCap = 'round'; c.lineWidth = 50; c.beginPath(); c.moveTo(-74, -204 + b); c.quadraticCurveTo(-130, -170, ax, ay); c.stroke()
  c.fillStyle = HIM.skin; c.beginPath(); c.ellipse(ax - 20, ay - 10 * n.reach - 2, 25, 18, 0.5 * n.reach, 0, 7); c.fill(); c.strokeStyle = HIM.skin; c.lineWidth = 11; for (const q of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(ax - 28, ay - 10 * n.reach + q * 16); c.lineTo(ax - 52, ay - 18 * n.reach + q * 22); c.stroke() }
  c.fillStyle = HIM.coat; c.beginPath(); c.moveTo(-104, -40); c.bezierCurveTo(-124, -150, -106, -232 + b, -46, -248 + b); c.lineTo(46, -248 + b); c.bezierCurveTo(106, -232 + b, 124, -150, 104, -40); c.quadraticCurveTo(0, -18, -104, -40); c.fill()
  c.strokeStyle = HIM.coat2; c.lineWidth = 5; for (const q of [-150, -104]) { c.beginPath(); c.moveTo(-108, q); c.quadraticCurveTo(0, q + 18, 108, q); c.stroke() }
  c.strokeStyle = HIM.coat; c.lineWidth = 48; c.beginPath(); c.moveTo(78, -200 + b); c.quadraticCurveTo(122, -140, 92, -76); c.stroke(); c.fillStyle = HIM.skin; c.beginPath(); c.ellipse(84, -66, 20, 17, 0, 0, 7); c.fill()
  // hood, neck, head
  c.fillStyle = HIM.coat2; c.beginPath(); c.ellipse(0, -240 + b, 66, 34, 0, 0, 7); c.fill(); c.fillStyle = HIM.dark; c.fillRect(-20, -276 + b, 40, 40)
  c.save(); c.translate(0, -312 + b + n.low * 22); c.rotate(-n.turn * 0.09 + n.low * 0.1)
  const tr = n.turn * 16
  c.fillStyle = HIM.skin; c.beginPath(); c.ellipse(-tr * 0.9, 4, 53, 60, 0, 0, 7); c.fill()
  c.beginPath(); c.arc(-54 - tr * 0.3, 10, 13, 0, 7); c.arc(54 - tr, 10, 13 * (1 - n.turn * 0.4), 0, 7); c.fill()
  if (n.turn > 0.1) { c.fillStyle = HIM.skin; c.beginPath(); c.moveTo(-50 - tr, 0); c.quadraticCurveTo(-60 - tr * 1.4, 14, -48 - tr, 20); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-44, 0); c.lineTo(-56 - tr, -2); c.stroke() }
  c.fillStyle = HIM.hair; c.beginPath(); c.ellipse(4, -10, 56, 57, 0, 0, 7); c.fill()
  for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.283, r = 34 + rnd(i + 60) * 26; if (Math.sin(a) > 0.72) continue; c.beginPath(); c.arc(4 + Math.cos(a) * r, -12 + Math.sin(a) * r, 11 + rnd(i + 9) * 7, 0, 7); c.fill() }
  c.strokeStyle = '#6a4350'; c.lineWidth = 3; for (let i = 0; i < 22; i++) { const a = rnd(i + 200) * 6.283, r = rnd(i + 230) * 52; c.beginPath(); c.arc(4 + Math.cos(a) * r, -14 + Math.sin(a) * r, 8, a, a + 2.4); c.stroke() }
  c.restore(); c.restore()
}
