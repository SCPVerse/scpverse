// SCP-1193: how the basement looks. Everything is drawn here, in units of the room, on a plain canvas.
import type { Lang } from '../../i18n'

export type G = CanvasRenderingContext2D
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => ((k = clamp(k)), k * k * (3 - 2 * k))
export const HAND = `'Segoe Print', 'Patrick Hand', 'Bradley Hand', 'Noteworthy', 'Ink Free', cursive`
/** Small steady noise: the same number always gives the same crack in the wall. */
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }

// ------------------------------------------------ where things stand
export interface Lay {
  tall: boolean
  /** Where the wall meets the floor. Below it, the floor is seen from above, a little squashed. */
  fy: number
  dado: number
  desk: { x: number; y: number; w: number; foot: number }
  phone: { x: number; y: number; s: number }
  seis: { x: number; y: number; s: number }
  glass: { x: number; y: number }
  paper: { x: number; y: number }
  drain: { x: number; y: number }
  win: { x: number; y: number; w: number; h: number }
  cal: { x: number; y: number }
  mdf: { x: number; y: number }
  say: { x: number; y: number; w: number; h: number }
  mark: { x: number; y: number }
  /** The line on the wall: height, left end, right end. */
  wire: { y: number; a: number; b: number }
  patch: { x: number; y: number }
}
export const FLAT = 0.8
export const PW = 340
export const LAYS: { wide: Lay; tall: Lay } = {
  wide: {
    tall: false, fy: 640, dado: 428,
    desk: { x: 800, y: 572, w: 1000, foot: 890 }, phone: { x: 1500, y: 562, s: 1 }, seis: { x: 846, y: 562, s: 0.95 }, glass: { x: 1284, y: 564 },
    paper: { x: 120, y: -80 }, drain: { x: 640, y: 856 }, win: { x: 1060, y: -128, w: 560, h: 120 }, cal: { x: 1700, y: 60 }, mdf: { x: -170, y: 10 },
    say: { x: 850, y: 22, w: 800, h: 208 }, mark: { x: 1424, y: 306 }, wire: { y: 326, a: 706, b: 1716 }, patch: { x: 512, y: 452 },
  },
  tall: {
    tall: true, fy: 770, dado: 312,
    desk: { x: -36, y: 552, w: 712, foot: 868 }, phone: { x: 366, y: 542, s: 1.12 }, seis: { x: 112, y: -182, s: 1.04 }, glass: { x: 96, y: 544 },
    paper: { x: -650, y: 70 }, drain: { x: -120, y: 970 }, win: { x: 56, y: -548, w: 392, h: 112 }, cal: { x: 494, y: -556 }, mdf: { x: -940, y: 90 },
    say: { x: 28, y: -150, w: 584, h: 238 }, mark: { x: 330, y: 200 }, wire: { y: 214, a: -232, b: 604 }, patch: { x: -236, y: 520 },
  },
}

// ------------------------------------------------ the light of each morning
export interface Day { top: string; low: string; floor: [string, string]; sun: string; sunK: number; sky: [string, string]; ground: string; veil: string; dado: string }
export const DAYS: Day[] = [
  { top: '#ecd9bf', low: '#d3b294', floor: ['#97827c', '#62525e'], sun: '#fff3d2', sunK: 0.62, sky: ['#8fc3d6', '#e4efe4'], ground: '#d9b083', veil: 'rgba(0,0,0,0)', dado: '#5c948c' },
  { top: '#efd4ae', low: '#d5a982', floor: ['#9b7f72', '#654f58'], sun: '#ffe9b4', sunK: 0.72, sky: ['#7fbbd6', '#f2ecd2'], ground: '#dca871', veil: 'rgba(0,0,0,0)', dado: '#5b9088' },
  { top: '#f5dfb9', low: '#dfb68c', floor: ['#a78a76', '#6d565a'], sun: '#fff4cc', sunK: 0.86, sky: ['#64b1d6', '#eef4dc'], ground: '#e6b67a', veil: 'rgba(0,0,0,0)', dado: '#61a096' },
  { top: '#c3bab2', low: '#a0938c', floor: ['#6f666a', '#453f4d'], sun: '#dfe8ec', sunK: 0.1, sky: ['#a9b4ba', '#c9cdca'], ground: '#a08d7c', veil: 'rgba(44,46,72,0.14)', dado: '#4a7472' },
  { top: '#f0cdb4', low: '#cf9a88', floor: ['#8d6f74', '#553f58'], sun: '#ffd0a0', sunK: 0.72, sky: ['#d99aa6', '#ffd9ab'], ground: '#b97f6c', veil: 'rgba(80,30,80,0.05)', dado: '#4f7f82' },
  { top: '#f1e0c8', low: '#d9ba9b', floor: ['#9d8880', '#675663'], sun: '#fff5da', sunK: 0.7, sky: ['#8ec6d8', '#eef3e6'], ground: '#ddb68a', veil: 'rgba(0,0,0,0)', dado: '#60998f' },
]

let grain: HTMLCanvasElement | null = null
/** Pores and stains of old plaster, drawn once. */
function plaster(): HTMLCanvasElement {
  if (grain) return grain
  const c = (grain = document.createElement('canvas'))
  c.width = c.height = 512
  const g = c.getContext('2d')!
  for (let i = 0; i < 2600; i++) {
    const a = rnd(i), b = rnd(i + 0.5), r = 0.35 + rnd(i + 7000) ** 9 * 3.2
    g.fillStyle = rnd(i + 90) < 0.6 ? `rgba(70,40,40,${0.04 + rnd(i + 11) * 0.07})` : `rgba(255,250,235,${0.08 + rnd(i + 12) * 0.12})`
    g.beginPath(); g.ellipse(a * 512, b * 512, r, r * (0.5 + rnd(i + 3)), rnd(i + 4) * 3, 0, 7); g.fill()
  }
  for (let i = 0; i < 26; i++) {
    const X = rnd(i + 40) * 512, Y = rnd(i + 41.5) * 512, r = 40 + rnd(i + 42) * 90
    for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) {
      const q = g.createRadialGradient(X + dx, Y + dy, 0, X + dx, Y + dy, r), ink = rnd(i + 43) < 0.55 ? '96,58,52' : '255,248,226'
      q.addColorStop(0, `rgba(${ink},0.075)`); q.addColorStop(1, `rgba(${ink},0)`)
      g.fillStyle = q; g.fillRect(0, 0, 512, 512)
    }
  }
  return c
}
export const poly = (g: G, p: number[][], close = true) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); if (close) g.closePath() }
export const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
const vgrad = (g: G, y0: number, y1: number, ...c: string[]) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q }
const hgrad = (g: G, x0: number, x1: number, ...c: string[]) => { const q = g.createLinearGradient(x0, 0, x1, 0); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q }
export const blob = (g: G, x: number, y: number, rx: number, ry: number, ink: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(1, ry / rx)
  const q = g.createRadialGradient(0, 0, 0, 0, 0, rx)
  q.addColorStop(0, `rgba(${ink},${a})`); q.addColorStop(0.55, `rgba(${ink},${a * 0.55})`); q.addColorStop(1, `rgba(${ink},0)`)
  g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore()
}
/** A soft-edged shape: the same outline a few times, growing. */
const soft = (g: G, p: number[][], fill: string, a: number, grow = 14) => {
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length
  g.fillStyle = fill
  for (let i = 0; i < 4; i++) {
    const k = i * grow * 0.33 - grow * 0.3
    g.globalAlpha = a * 0.25
    poly(g, p.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1; return [x + ((x - cx) / d) * k, y + ((y - cy) / d) * k] })); g.fill()
  }
  g.globalAlpha = 1
}

/** Four panes of sun, first on the wall and then on the floor. */
function sunlight(g: G, l: Lay, d: Day) {
  const { x, y } = l.patch, fy = l.fy
  g.save(); g.globalCompositeOperation = 'soft-light'
  for (let i = 0; i < 4; i++) {
    const a = x + i * 86, b = a + 74, k = -0.34
    const down = (X: number, Y: number) => X + (Y - y) * k
    soft(g, [[a, y], [b, y + 10], [down(b, fy), fy], [down(a, fy), fy]], d.sun, d.sunK * 1.25)
    const fa = down(a, fy), fb = down(b, fy)
    soft(g, [[fa, fy], [fb, fy], [fb - 96, fy + 178], [fa - 96, fy + 172]], d.sun, d.sunK * 1.4)
  }
  g.globalCompositeOperation = 'screen'
  for (let i = 0; i < 4; i++) {
    const a = x + i * 86, b = a + 74, k = -0.34, fa = a + (fy - y) * k, fb = b + (fy - y) * k
    soft(g, [[a, y], [b, y + 10], [fb, fy], [fa, fy]], d.sun, d.sunK * 0.24)
    soft(g, [[fa, fy], [fb, fy], [fb - 96, fy + 178], [fa - 96, fy + 172]], d.sun, d.sunK * 0.3)
  }
  g.restore()
}

/** Wall, floor, window frame, the exchange's old wires, table, calendar nail. Repainted only when the view changes. */
export function room(g: G, l: Lay, day: number, o: { dusty: number }) {
  const d = DAYS[day], X0 = -2220, X1 = 4540, fy = l.fy
  // wall
  g.fillStyle = vgrad(g, l.tall ? -620 : -200, fy, d.top, d.top, d.low); g.fillRect(X0, -1700, X1 - X0, fy + 1700)
  // painted band, chipped along its edge
  g.fillStyle = d.dado
  g.beginPath(); g.moveTo(X0, l.dado)
  for (let i = 0, x = X0; x < X1; i++) { x += 26 + rnd(i + 500) * 60; g.lineTo(x, l.dado + (rnd(i + 501) < 0.12 ? 5 + rnd(i) * 9 : rnd(i + 502) * 1.6)) }
  g.lineTo(X1, fy); g.lineTo(X0, fy); g.fill()
  g.fillStyle = vgrad(g, l.dado, fy, 'rgba(255,245,220,0.12)', 'rgba(20,20,50,0.26)'); g.fillRect(X0, l.dado, X1 - X0, fy - l.dado)
  g.fillStyle = 'rgba(30,24,50,0.22)'; g.fillRect(X0, l.dado - 1.6, X1 - X0, 1.6)
  const pat = g.createPattern(plaster(), 'repeat')!
  g.fillStyle = pat; g.fillRect(X0, -1700, X1 - X0, fy + 1700)
  // the boards the concrete was poured against
  g.lineWidth = 1.6
  for (let i = -8; i < 4; i++) {
    const y = l.dado - 14 - i * 236
    if (y > l.dado) continue
    g.strokeStyle = 'rgba(84,48,48,0.13)'; g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke()
    g.strokeStyle = 'rgba(255,250,235,0.3)'; g.beginPath(); g.moveTo(X0, y + 2); g.lineTo(X1, y + 2); g.stroke()
    for (let k = 0; k < 13; k++) { const x = X0 + 130 + k * 520; g.fillStyle = 'rgba(80,46,46,0.2)'; g.beginPath(); g.arc(x, y - 116, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,235,0.35)'; g.beginPath(); g.arc(x, y - 114, 5, 0.3, 2.8); g.fill() }
  }
  // floor
  g.fillStyle = vgrad(g, fy, fy + 640, d.floor[0], d.floor[1]); g.fillRect(X0, fy, X1 - X0, 1700)
  g.save(); g.globalAlpha = 0.7; g.fillStyle = pat; g.fillRect(X0, fy, X1 - X0, 1700); g.restore()
  const dr = l.drain
  g.strokeStyle = 'rgba(30,20,40,0.2)'; g.lineWidth = 2.4
  g.save(); g.beginPath(); g.rect(X0, fy, X1 - X0, 1700); g.clip()
  for (const a of [0.42, 2.62, 3.7, 5.74]) { g.beginPath(); g.moveTo(dr.x + Math.cos(a) * 148, dr.y + Math.sin(a) * 148 * FLAT); g.lineTo(dr.x + Math.cos(a) * 1600, dr.y + Math.sin(a) * 1600 * FLAT); g.stroke() }
  // wet around the drain
  blob(g, dr.x + 14, dr.y + 8, 268, 200, '24,18,46', 0.36)
  blob(g, dr.x - 90, dr.y - 66, 90, 34, '255,240,220', 0.16)
  g.restore()
  g.fillStyle = 'rgba(24,16,40,0.32)'; g.fillRect(X0, fy - 3, X1 - X0, 5)
  g.fillStyle = vgrad(g, fy, fy + 60, 'rgba(24,16,40,0.24)', 'rgba(24,16,40,0)'); g.fillRect(X0, fy, X1 - X0, 60)
  crack(g, l.tall ? l.wire.b + 60 : l.say.x - 34, l.tall ? -60 : 40, 6, l.tall ? 0.5 : 1.1)
  sunlight(g, l, d)
  frame(g, l)
  window_(g, l)
  if (l.tall) shelf(g, l)
  desk(g, l, d, o.dusty)
  drain(g, l)
  if (o.dusty > 0) { g.save(); g.globalAlpha = o.dusty * 0.5; g.fillStyle = '#efe0c8'; for (let i = 0; i < 240; i++) { const x = lerp(-850, 2143, rnd(i + 900)), y = fy + 30 + rnd(i + 901) * 520, r = 1 + rnd(i + 902) * 4; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, 7); g.fill() } g.restore() }
}
function crack(g: G, x: number, y: number, n: number, k: number) {
  g.strokeStyle = 'rgba(70,40,46,0.3)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y)
  for (let i = 0; i < n; i++) { x -= 13 * k + rnd(i + 61) * 22 * k; y += 7 + rnd(i + 62) * 20; g.lineTo(x, y); if (i === 2) { g.moveTo(x, y); g.lineTo(x + 20, y + 34); g.moveTo(x, y) } }
  g.stroke()
}

/** The exchange upstairs comes down here in hundreds of thin wires. */
function frame(g: G, l: Lay) {
  const { x, y } = l.mdf, W = 214, H = 440
  g.fillStyle = 'rgba(40,24,50,0.24)'; g.fillRect(x + 10, y + 12, W, H)
  g.fillStyle = '#4a3d4d'; g.fillRect(x, y, W, H)
  g.fillStyle = '#6a5a68'; g.fillRect(x, y, W, 9); g.fillRect(x, y, 9, H)
  g.fillStyle = '#372d3c'; g.fillRect(x + 20, y + 22, W - 40, H - 44)
  const ink = ['#e8714f', '#f3e3bd', '#4fa39b', '#efb52e', '#8f7fc4', '#f0a3a0', '#cfe0dc']
  for (let c = 0; c < 3; c++) for (let r = 0; r < 9; r++) {
    const bx = x + 30 + c * 56, by = y + 34 + r * 42
    g.fillStyle = '#efe3cb'; g.fillRect(bx, by, 40, 28); g.fillStyle = '#c9b999'; g.fillRect(bx, by + 24, 40, 4)
    g.fillStyle = '#4c3b3f'; for (let i = 0; i < 10; i++) g.fillRect(bx + 4 + (i % 5) * 7, by + 6 + (i > 4 ? 10 : 0), 3, 3)
  }
  g.lineCap = 'round'
  for (let i = 0; i < 46; i++) {
    const a = Math.floor(rnd(i) * 3), b = Math.floor(rnd(i + 0.4) * 3), r = Math.floor(rnd(i + 0.7) * 9), q = Math.floor(rnd(i + 0.9) * 9)
    const x0 = x + 34 + a * 56 + rnd(i + 5) * 30, y0 = y + 42 + r * 42, x1 = x + 34 + b * 56 + rnd(i + 6) * 30, y1 = y + 42 + q * 42, sag = 22 + rnd(i + 8) * 40
    g.strokeStyle = 'rgba(20,10,30,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 + 2); g.bezierCurveTo(x0, y0 + sag, x1, y1 + sag, x1, y1 + 2); g.stroke()
    g.strokeStyle = ink[i % ink.length]; g.lineWidth = 1.9; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0, y0 + sag, x1, y1 + sag, x1, y1); g.stroke()
  }
  for (let i = 0; i < 7; i++) { g.strokeStyle = ink[i]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 84 + i * 6, y + 20); g.bezierCurveTo(x + 84 + i * 6, y - 160, x + 60 + i * 9, y - 300, x + 66 + i * 9, y - 1500); g.stroke() }
  g.fillStyle = '#6a5a68'; g.fillRect(x + 70, y - 26, 62, 12)
}

function window_(g: G, l: Lay) {
  const { x, y, w, h } = l.win
  g.fillStyle = 'rgba(70,40,46,0.28)'; g.fillRect(x - 20, y - 18, w + 40, h + 38)
  g.fillStyle = '#efe2cb'; poly(g, [[x - 20, y + h + 20], [x + w + 20, y + h + 20], [x + w, y + h], [x, y + h]]); g.fill()
  g.fillStyle = '#b28f7c'; poly(g, [[x - 20, y - 18], [x + w + 20, y - 18], [x + w, y], [x, y]]); g.fill()
  g.fillStyle = '#c9a78f'; poly(g, [[x - 20, y - 18], [x, y], [x, y + h], [x - 20, y + h + 20]]); g.fill()
  g.fillStyle = '#dcc0a6'; poly(g, [[x + w + 20, y - 18], [x + w, y], [x + w, y + h], [x + w + 20, y + h + 20]]); g.fill()
}

export interface Out { trucks: number; motor: boolean; t: number; calm: boolean }
/** What passes on the street, at the level of the feet. */
export function outside(g: G, l: Lay, day: number, o: Out) {
  const { x, y, w, h } = l.win, d = DAYS[day], ground = y + h - 20
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  g.fillStyle = vgrad(g, y, ground, d.sky[0], d.sky[1]); g.fillRect(x, y, w, h)
  g.fillStyle = 'rgba(150,92,96,0.42)'; poly(g, [[x, ground], [x, ground - 30], [x + w * 0.1, ground - 32], [x + w * 0.16, ground - 52], [x + w * 0.34, ground - 54], [x + w * 0.4, ground - 26], [x + w * 0.62, ground - 22], [x + w * 0.7, ground - 38], [x + w * 0.86, ground - 38], [x + w * 0.93, ground - 18], [x + w, ground - 16], [x + w, ground]]); g.fill()
  g.fillStyle = d.ground; g.fillRect(x, ground, w, 30)
  // one saguaro across the street
  g.strokeStyle = '#4d6b52'; g.lineCap = 'round'; g.lineJoin = 'round'
  const s = x + w * 0.24
  g.lineWidth = 10; g.beginPath(); g.moveTo(s, ground); g.lineTo(s, ground - 70); g.stroke()
  g.lineWidth = 7; g.beginPath(); g.moveTo(s, ground - 26); g.lineTo(s + 17, ground - 28); g.lineTo(s + 17, ground - 52); g.moveTo(s, ground - 36); g.lineTo(s - 15, ground - 37); g.lineTo(s - 15, ground - 56); g.stroke()
  g.fillStyle = 'rgba(70,44,50,0.5)'; for (let i = 0; i < 26; i++) g.fillRect(x + rnd(i + 70) * w, ground + 3 + rnd(i + 71) * 14, 3 + rnd(i) * 4, 2)
  if (o.trucks > 0) for (const [n, at] of [[0, 0.1], [1, 0.56]] as const) {
    const k = clamp(o.trucks * 1.35 - n * 0.35), X = lerp(x + w + 60, x + w * at, 1 - (1 - k) ** 2.4), shake = o.motor && !o.calm ? Math.sin(o.t * 34 + n) * 0.7 : 0
    truck(g, X, ground + 6, shake, X * 0.02 + (o.motor && !o.calm ? o.t * 0.9 : 0), n ? '#d8583a' : '#e9e2d2')
  }
  // steel bars
  g.fillStyle = 'rgba(255,255,255,0.12)'; poly(g, [[x + w * 0.44, y], [x + w * 0.56, y], [x + w * 0.44, y + h], [x + w * 0.32, y + h]]); g.fill()
  g.restore()
  for (let i = 1; i < 4; i++) { const b = x + (w * i) / 4; g.fillStyle = '#39454b'; g.fillRect(b - 4, y, 8, h); g.fillStyle = '#6f8186'; g.fillRect(b - 4, y, 2, h) }
  g.strokeStyle = '#39454b'; g.lineWidth = 7; g.strokeRect(x + 1, y + 1, w - 2, h - 2)
}
function truck(g: G, x: number, y: number, sh: number, turn: number, drum: string) {
  const w = 236
  g.save(); g.translate(x, y + sh)
  // the bottom of a mixing drum, with its spiral
  g.save(); g.beginPath(); g.ellipse(w * 0.55, -118, 108, 58, -0.12, 0, 7); g.clip()
  g.fillStyle = drum; g.fillRect(-20, -200, 320, 160)
  g.strokeStyle = 'rgba(40,40,60,0.55)'; g.lineWidth = 13
  for (let i = -3; i < 9; i++) { const a = (i * 46 + ((turn * 46) % 46)); g.beginPath(); g.moveTo(a, -190); g.quadraticCurveTo(a + 46, -110, a + 10, -40); g.stroke() }
  g.fillStyle = 'rgba(20,16,40,0.35)'; g.fillRect(-20, -78, 320, 40); g.restore()
  g.fillStyle = '#2c3038'; g.fillRect(6, -60, w - 12, 13); g.fillRect(w * 0.42, -56, 40, 26)
  g.fillStyle = '#3f6f8a'; g.fillRect(-4, -104, 44, 56); g.fillStyle = '#23262d'; g.fillRect(-6, -52, 50, 8)
  for (const a of [26, 132, 196]) {
    g.save(); g.translate(a, -28 - sh)
    g.fillStyle = '#1b1a20'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill()
    g.fillStyle = '#8b8f92'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.fillStyle = '#4b4f55'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill()
    g.rotate(x / 30); g.fillStyle = '#2f3136'; for (let i = 0; i < 6; i++) { g.rotate(1.047); g.beginPath(); g.arc(0, 10, 1.9, 0, 7); g.fill() }
    g.restore()
  }
  g.restore()
}

function shelf(g: G, l: Lay) {
  const { x, y, s } = l.seis, w = 400 * s
  g.fillStyle = 'rgba(50,26,50,0.2)'; g.fillRect(x - 18, y + 20, w + 50, 16)
  g.fillStyle = '#6f9d97'; g.fillRect(x - 30, y - 6, w + 60, 10); g.fillStyle = '#24474f'; g.fillRect(x - 30, y + 4, w + 60, 13)
  for (const a of [x + 26, x + w - 26]) { g.fillStyle = '#1b363d'; poly(g, [[a - 5, y + 16], [a + 5, y + 16], [a + 5, y + 54], [a - 5, y + 54]]); g.fill() }
}
function desk(g: G, l: Lay, d: Day, dusty: number) {
  const { x, y, w, foot } = l.desk
  // its shadow on the wall and on the floor
  g.fillStyle = 'rgba(26,18,48,0.34)'; poly(g, [[x + 8, y + 16], [x + w - 8, y + 16], [x + w - 24, l.fy], [x + 24, l.fy]]); g.fill()
  g.fillStyle = 'rgba(26,18,48,0.42)'; poly(g, [[x + 10, l.fy], [x + w - 10, l.fy], [x + w + 14, foot], [x - 46, foot]]); g.fill()
  g.fillStyle = '#1c3a42'; g.fillRect(x + 46, y + 16, w - 92, 128)
  g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x + 46, y + 34, w - 92, 3)
  const leg = (a: number) => { g.fillStyle = '#17313a'; g.fillRect(a, y + 14, 22, foot - y - 14); g.fillStyle = '#3b6470'; g.fillRect(a, y + 14, 5, foot - y - 14); g.fillStyle = '#0f2027'; g.fillRect(a - 3, foot - 8, 28, 8) }
  leg(x + 24)
  // drawers on the right
  const dx = x + w - 262, dw = 238
  g.fillStyle = '#24474f'; g.fillRect(dx, y + 14, dw, foot - y - 22); g.fillStyle = '#3b6a73'; g.fillRect(dx, y + 14, 5, foot - y - 22)
  for (let i = 0; i < 3; i++) {
    const a = y + 24 + i * ((foot - y - 40) / 3), h = (foot - y - 40) / 3 - 9
    g.fillStyle = '#2d5861'; rr(g, dx + 14, a, dw - 28, h, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(dx + 16, a + 1, dw - 32, 2)
    g.fillStyle = '#c4c3b8'; rr(g, dx + dw / 2 - 28, a + h * 0.34, 56, 9, 4); g.fill(); g.fillStyle = 'rgba(10,20,30,0.4)'; g.fillRect(dx + dw / 2 - 26, a + h * 0.34 + 9, 52, 3)
  }
  // top
  g.fillStyle = vgrad(g, y - 28, y, '#68aaa0', '#83c2b5'); poly(g, [[x + 16, y - 28], [x + w - 16, y - 28], [x + w, y], [x, y]]); g.fill()
  g.fillStyle = 'rgba(255,250,225,0.3)'; g.globalAlpha = d.sunK; poly(g, [[x + 16, y - 28], [x + w * 0.4, y - 28], [x + w * 0.34, y], [x, y]]); g.fill(); g.globalAlpha = 1
  g.fillStyle = '#d6d5c8'; g.fillRect(x, y, w, 6); g.fillStyle = '#8f9490'; g.fillRect(x, y + 6, w, 11); g.fillStyle = 'rgba(16,24,40,0.35)'; g.fillRect(x, y + 17, w, 7)
  if (dusty > 0) { g.save(); g.globalAlpha = dusty; g.fillStyle = '#f1e2ca'; for (let i = 0; i < 170; i++) { const a = x + 14 + rnd(i + 300) * (w - 28), b = y - 26 + rnd(i + 301) * 24; g.beginPath(); g.ellipse(a, b, 1.5 + rnd(i) * 3.5, 1 + rnd(i) * 1.2, 0, 0, 7); g.fill() } g.restore() }
}

// ------------------------------------------------ the drain
export const DR = 128
export const BOLT = 104
/** Where each of the four bolts is, on the floor. */
export const boltAt = (l: Lay, i: number): [number, number] => { const a = Math.PI / 4 + (i * Math.PI) / 2; return [l.drain.x + Math.cos(a) * BOLT, l.drain.y + Math.sin(a) * BOLT * FLAT] }
function drain(g: G, l: Lay) {
  g.save(); g.translate(l.drain.x, l.drain.y); g.scale(1, FLAT)
  // the ring of new concrete they poured around it
  g.fillStyle = '#b9a79b'; g.beginPath(); g.arc(0, 0, DR + 24, 0, 7); g.fill()
  g.strokeStyle = 'rgba(40,24,50,0.35)'; g.lineWidth = 3; g.stroke()
  g.fillStyle = 'rgba(40,24,50,0.4)'; g.beginPath(); g.arc(4, 6, DR + 6, 0, 7); g.fill()
  // the pipe, going down
  g.fillStyle = '#130f1c'; g.beginPath(); g.arc(0, 0, DR - 34, 0, 7); g.fill()
  g.save(); g.beginPath(); g.arc(0, 0, DR - 34, 0, 7); g.clip()
  for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(150,130,170,${0.22 - i * 0.04})`; g.lineWidth = 3; g.beginPath(); g.arc(-i * 1.4, i * 6 + 4, DR - 38 - i * 12, 0, 7); g.stroke() }
  hand(g)
  g.restore()
  g.restore()
}
/** Ten centimetres below. It never moves, on any day, and it is only seen through the bars. */
function hand(g: G) {
  const skin = '#8c6a63', lit = '#b38b7c', dark = '#5b4349'
  g.save(); g.translate(4, 26); g.lineCap = 'round'; g.lineJoin = 'round'
  // forearm going into the dark
  const f = g.createLinearGradient(0, 10, 0, 74); f.addColorStop(0, dark); f.addColorStop(1, 'rgba(30,20,34,0)')
  g.strokeStyle = f; g.lineWidth = 34; g.beginPath(); g.moveTo(2, 22); g.lineTo(6, 78); g.stroke()
  g.fillStyle = skin; g.beginPath(); g.moveTo(-26, -4); g.bezierCurveTo(-30, 14, -20, 34, 0, 36); g.bezierCurveTo(18, 36, 27, 18, 25, -6); g.bezierCurveTo(14, -16, -14, -16, -26, -4); g.fill()
  const finger = (x: number, y: number, a: number, len: number, w: number) => {
    g.save(); g.translate(x, y); g.rotate(a)
    g.strokeStyle = dark; g.lineWidth = w + 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len); g.stroke()
    g.strokeStyle = skin; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -len); g.stroke()
    g.strokeStyle = lit; g.lineWidth = w * 0.5; g.beginPath(); g.moveTo(-1, -len * 0.55); g.lineTo(-1, -len); g.stroke()
    g.strokeStyle = 'rgba(60,36,44,0.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-w / 2, -len * 0.48); g.lineTo(w / 2, -len * 0.48); g.stroke()
    g.restore()
  }
  finger(-20, -6, -0.42, 34, 11); finger(-7, -10, -0.13, 43, 12); finger(7, -10, 0.1, 40, 12); finger(19, -5, 0.36, 29, 10.5); finger(-24, 14, -1.12, 27, 12)
  g.strokeStyle = 'rgba(60,36,44,0.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-18, 2); g.quadraticCurveTo(-4, 14, -10, 30); g.moveTo(-14, 0); g.quadraticCurveTo(6, 6, 20, 0); g.stroke()
  g.restore()
}
export interface Grate { turn: number[]; at: number; wrench: number; near: number }
/** Bars, ring, bolts and the wrench: over the hand, and over whatever wire goes in. */
export function grate(g: G, l: Lay, o: Grate) {
  g.save(); g.translate(l.drain.x, l.drain.y); g.scale(1, FLAT)
  const inner = DR - 34
  g.save(); g.beginPath(); g.arc(0, 0, inner + 1, 0, 7); g.clip()
  for (let i = -3; i <= 3; i++) {
    const x = i * 27
    g.fillStyle = 'rgba(8,6,16,0.5)'; g.fillRect(x - 3, -inner, 13, inner * 2)
    g.fillStyle = hgrad(g, x - 6, x + 6, '#c3ccd1', '#8b979e', '#59656d'); g.fillRect(x - 6, -inner, 12, inner * 2)
  }
  g.fillStyle = 'rgba(8,6,16,0.45)'; g.fillRect(-inner, 52, inner * 2, 10); g.fillStyle = '#7b8890'; g.fillRect(-inner, 44, inner * 2, 11); g.fillStyle = '#b5c0c5'; g.fillRect(-inner, 44, inner * 2, 2.5)
  g.restore()
  // the little door for the camera, 2.5 cm, locked
  g.fillStyle = '#93a0a7'; g.beginPath(); g.arc(0, 50, 17, 0, 7); g.fill(); g.strokeStyle = '#56626a'; g.lineWidth = 2; g.stroke()
  g.fillStyle = '#3c464e'; g.beginPath(); g.arc(0, 50, 9.5, 0, 7); g.fill(); g.fillStyle = '#c8973d'; rr(g, 6, 53, 15, 12, 2); g.fill(); g.strokeStyle = '#c8973d'; g.lineWidth = 2.4; g.beginPath(); g.arc(13.5, 53, 5, Math.PI, 0); g.stroke()
  // ring
  g.lineWidth = 36; g.strokeStyle = '#7d8a92'; g.beginPath(); g.arc(0, 0, inner + 18, 0, 7); g.stroke()
  g.lineWidth = 2.5; g.strokeStyle = '#d5dde0'; g.beginPath(); g.arc(0, 0, inner + 35, 3.3, 5.9); g.stroke(); g.strokeStyle = '#4d5961'; g.beginPath(); g.arc(0, 0, inner + 35, 0.2, 2.8); g.stroke(); g.beginPath(); g.arc(0, 0, inner + 1, 3.3, 5.9); g.stroke()
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.26; g.strokeStyle = 'rgba(60,72,82,0.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(Math.cos(a) * (inner + 6), Math.sin(a) * (inner + 6)); g.lineTo(Math.cos(a) * (inner + 30), Math.sin(a) * (inner + 30)); g.stroke() }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2
    g.save(); g.translate(Math.cos(a) * BOLT, Math.sin(a) * BOLT)
    g.fillStyle = 'rgba(20,14,34,0.4)'; g.beginPath(); g.arc(3, 4, 17, 0, 7); g.fill()
    g.fillStyle = '#a7b2b7'; g.beginPath(); g.arc(0, 0, 16.5, 0, 7); g.fill()
    // a line of paint across bolt and ring, so that a half turn can be seen
    g.rotate(a + Math.PI / 2 + o.turn[i])
    g.fillStyle = '#56636b'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(Math.cos((k * Math.PI) / 3) * 13, Math.sin((k * Math.PI) / 3) * 13); g.closePath(); g.fill()
    g.fillStyle = '#cdd6d9'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(Math.cos((k * Math.PI) / 3) * 11 - 0.8, Math.sin((k * Math.PI) / 3) * 11 - 0.8); g.closePath(); g.fill()
    g.fillStyle = '#e2603f'; g.fillRect(-2, -13, 4, 13)
    g.restore()
  }
  if (o.near > 0 && o.at < 4) {
    const a = Math.PI / 4 + (o.at * Math.PI) / 2
    g.save(); g.translate(Math.cos(a) * BOLT, Math.sin(a) * BOLT); g.globalAlpha = o.near; g.rotate(o.wrench)
    g.save(); g.translate(5, 8); g.globalAlpha = o.near * 0.28; key(g, '#140e22', '#140e22', '#140e22'); g.restore()
    key(g, '#d9b25a', '#f4dc98', '#8c6a2a'); g.restore()
  }
  g.restore()
}
/** A brass ring spanner, its ring on 0,0 and its handle along +x. */
function key(g: G, body: string, lit: string, edge: string) {
  g.lineCap = 'round'
  g.strokeStyle = edge; g.lineWidth = 23; g.beginPath(); g.moveTo(27, 0); g.lineTo(126, 0); g.stroke()
  g.strokeStyle = body; g.lineWidth = 19; g.beginPath(); g.moveTo(27, 0); g.lineTo(126, 0); g.stroke()
  g.strokeStyle = lit; g.lineWidth = 4; g.beginPath(); g.moveTo(34, -5); g.lineTo(122, -5); g.stroke()
  g.strokeStyle = edge; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.stroke(); g.strokeStyle = body; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.stroke()
  g.strokeStyle = lit; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 0, 26, 3.4, 5.4); g.stroke()
  g.fillStyle = edge; g.beginPath(); g.arc(123, 0, 4, 0, 7); g.fill()
}

// ------------------------------------------------ on the table
export interface Tel { hook: number; off: boolean; ring: number; L: Lang; tape: string; fall: number; t: number; calm: boolean; hang: boolean }
/** A yellow British telephone of 1971, seen from the front; 0,0 is the middle of its feet. */
export function phone(g: G, o: Tel) {
  const Y = '#f2b526', LIT = '#ffdc72', MID = '#dd9717', DK = '#a8650f', EDGE = '#7a4409'
  if (o.fall <= 0) { blob(g, 8, 4, 214, 20, '20,14,40', 0.5) }
  // the coiled cord, to whoever is holding the handset
  if (o.off) cord(g, o)
  g.fillStyle = '#4b2c10'; for (const a of [-126, 104]) { rr(g, a, -6, 24, 10, 3); g.fill() }
  const body = () => { g.beginPath(); g.moveTo(-156, 0); g.quadraticCurveTo(-174, 0, -171, -18); g.bezierCurveTo(-164, -70, -142, -118, -120, -148); g.quadraticCurveTo(-113, -160, -98, -160); g.lineTo(98, -160); g.quadraticCurveTo(113, -160, 120, -148); g.bezierCurveTo(142, -118, 164, -70, 171, -18); g.quadraticCurveTo(174, 0, 156, 0); g.closePath() }
  body(); g.fillStyle = vgrad(g, -160, 0, LIT, Y, Y, MID); g.fill()
  g.save(); body(); g.clip()
  g.fillStyle = hgrad(g, -171, 171, 'rgba(255,240,170,0.5)', 'rgba(255,240,170,0)', 'rgba(120,60,0,0)', 'rgba(120,60,0,0.42)'); g.fillRect(-180, -170, 360, 180)
  g.fillStyle = 'rgba(122,68,9,0.34)'; g.fillRect(-180, -11, 360, 12)
  g.strokeStyle = 'rgba(255,248,205,0.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-160, -24); g.bezierCurveTo(-152, -72, -132, -116, -110, -146); g.stroke()
  g.restore()
  body(); g.strokeStyle = EDGE; g.lineWidth = 2; g.stroke()
  // cradle: two horns, a slot, and the hook between them
  for (const m of [-1, 1]) {
    g.save(); g.scale(m, 1)
    g.beginPath(); g.moveTo(66, -156); g.lineTo(70, -186); g.quadraticCurveTo(72, -194, 82, -193); g.lineTo(98, -190); g.quadraticCurveTo(108, -186, 110, -176); g.lineTo(116, -152); g.closePath()
    g.fillStyle = vgrad(g, -194, -152, LIT, MID); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 2; g.stroke()
    g.restore()
  }
  g.fillStyle = DK; rr(g, -64, -164, 128, 9, 4); g.fill(); g.fillStyle = '#5a3208'; rr(g, -50, -162, 100, 5, 2); g.fill()
  const hy = -188 + o.hook * 15
  g.fillStyle = '#b9ab8d'; g.fillRect(-36, hy + 10, 9, -160 - hy - 8 + 10); g.fillRect(27, hy + 10, 9, -160 - hy - 8 + 10)
  rr(g, -55, hy, 110, 19, 8); g.fillStyle = vgrad(g, hy, hy + 19, '#fffbee', '#e3d6b6', '#a89570'); g.fill(); g.strokeStyle = '#6d5a38'; g.lineWidth = 1.8; g.stroke()
  g.fillStyle = 'rgba(255,255,255,0.8)'; rr(g, -46, hy + 3, 92, 3.5, 2); g.fill()
  dial(g)
  // Marlene's tape
  g.save(); g.translate(2, -13); g.rotate(-0.018); g.fillStyle = 'rgba(80,40,0,0.3)'; g.fillRect(-73, -9, 150, 23); g.fillStyle = '#f7ecca'
  g.beginPath(); g.moveTo(-75, -12); g.lineTo(74, -12); g.lineTo(77, -5); g.lineTo(73, 1); g.lineTo(76, 11); g.lineTo(-74, 11); g.lineTo(-77, 4); g.lineTo(-73, -3); g.closePath(); g.fill()
  g.fillStyle = '#263a78'; g.font = `700 15px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.tape, 0, 0.5); g.restore()
  if (!o.off) { g.save(); g.translate(0, -8); g.rotate(o.ring); handset(g); g.restore() }
}
function dial(g: G) {
  g.save(); g.translate(0, -84); g.scale(1, 0.95)
  g.fillStyle = 'rgba(110,60,0,0.36)'; g.beginPath(); g.arc(3, 5, 65, 0, 7); g.fill()
  g.fillStyle = '#fbf4e2'; g.beginPath(); g.arc(0, 0, 63, 0, 7); g.fill(); g.strokeStyle = '#8c6a2f'; g.lineWidth = 1.6; g.stroke()
  g.fillStyle = 'rgba(120,128,136,0.5)'; g.beginPath(); g.arc(0, 0, 57, 0, 7); g.fill()
  g.font = "700 14px 'Archivo', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'
  for (let i = 0; i < 10; i++) {
    const a = ((-62 - i * 29.5) * Math.PI) / 180, x = Math.cos(a) * 42, y = Math.sin(a) * 42
    g.fillStyle = 'rgba(40,40,60,0.45)'; g.beginPath(); g.arc(x + 0.8, y - 0.8, 10.8, 0, 7); g.fill()
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.fillStyle = '#2a2438'; g.fillText(String((i + 1) % 10), x, y + 1)
  }
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.fill(); g.strokeStyle = '#8f979c'; g.lineWidth = 3; g.stroke()
  g.strokeStyle = 'rgba(42,36,56,0.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, -4); g.lineTo(12, -4); g.moveTo(-9, 4); g.lineTo(9, 4); g.stroke()
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 53, 3.6, 4.9); g.stroke()
  // somebody made sure that it would never turn again
  g.strokeStyle = '#8b939a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(36, 27); g.lineTo(56, 41); g.stroke()
  g.fillStyle = 'rgba(238,158,38,0.74)'
  g.beginPath(); g.moveTo(18, 26); g.bezierCurveTo(26, 12, 48, 14, 58, 26); g.bezierCurveTo(70, 38, 60, 52, 52, 54); g.bezierCurveTo(51, 64, 50, 76, 45, 76); g.bezierCurveTo(40, 76, 42, 62, 39, 55); g.bezierCurveTo(34, 52, 33, 62, 29, 62); g.bezierCurveTo(24, 62, 28, 50, 24, 45); g.bezierCurveTo(16, 42, 13, 34, 18, 26); g.fill()
  g.strokeStyle = 'rgba(150,80,10,0.55)'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = 'rgba(238,158,38,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 60, 1.2, 2.5); g.stroke()
  g.strokeStyle = 'rgba(255,226,170,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(27, 24); g.quadraticCurveTo(39, 18, 50, 26); g.stroke()
  g.restore()
}
/** Lying across the cradle; 0,0 is the feet of the telephone. */
export function handset(g: G) {
  const cap = (m: number) => { g.save(); g.scale(m, 1); g.beginPath(); g.moveTo(94, -206); g.bezierCurveTo(120, -214, 154, -206, 158, -182); g.lineTo(160, -168); g.quadraticCurveTo(160, -158, 148, -158); g.lineTo(100, -158); g.quadraticCurveTo(90, -158, 90, -170); g.closePath(); g.fillStyle = vgrad(g, -212, -156, '#ffdc72', '#eda91f', '#b87010'); g.fill(); g.strokeStyle = '#7a4409'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(90,44,4,0.5)'; g.fillRect(96, -164, 58, 5); g.restore() }
  g.beginPath(); g.moveTo(-118, -206); g.bezierCurveTo(-84, -238, 84, -238, 118, -206); g.lineTo(100, -184); g.bezierCurveTo(70, -204, -70, -204, -100, -184); g.closePath()
  g.fillStyle = vgrad(g, -232, -186, '#ffe28a', '#f2b526', '#bb7412'); g.fill(); g.strokeStyle = '#7a4409'; g.lineWidth = 2; g.stroke()
  cap(-1); cap(1)
  g.strokeStyle = 'rgba(255,250,215,0.85)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-92, -214); g.bezierCurveTo(-60, -229, 40, -230, 72, -221); g.stroke()
}
function cord(g: G, o: Tel) {
  const sway = o.calm ? 0 : Math.sin(o.t * 0.9) * 6
  // to the ear of whoever is playing, or hanging off the table
  const P = o.hang ? [[150, -20], [214, 30], [206, 120], [196 + sway, 206]] : [[150, -20], [228, 44], [252 + sway, 150], [330 + sway, 330]]
  const at = (k: number) => { const m = 1 - k; return [0, 1].map((i) => m ** 3 * P[0][i] + 3 * m * m * k * P[1][i] + 3 * m * k * k * P[2][i] + k ** 3 * P[3][i]) }
  for (const [ink, w] of [['#8a500c', 6.5], ['#e8a81f', 4]] as const) {
    g.strokeStyle = ink; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath()
    for (let i = 0; i <= 260; i++) { const k = i / 260, [x, y] = at(k), a = k * Math.PI * 2 * 26; const X = x + Math.cos(a) * 11, Y = y + Math.sin(a) * 6; i ? g.lineTo(X, Y) : g.moveTo(X, Y) }
    g.stroke()
  }
  if (o.hang) { const [x, y] = at(1); g.save(); g.translate(x, y); g.rotate(1.45 + sway * 0.012); g.scale(0.92, 0.92); g.translate(-124, 184); handset(g); g.restore() }
}

export const LANE = [-152, -102, -52]
export const TIP = 304
export interface Seis { trace: Float32Array[]; head: number; now: number[]; step: number; shake: number }
/** Three needles in one cream-coloured case; 0,0 is its bottom left corner. */
export function seismo(g: G, o: Seis) {
  blob(g, 206, 2, 230, 15, '20,14,40', 0.45)
  g.fillStyle = '#8d8471'; rr(g, 0, -200, 400, 200, 13); g.fill()
  g.fillStyle = vgrad(g, -200, -6, '#fbf3df', '#e6d9bd'); rr(g, 0, -203, 400, 199, 13); g.fill()
  g.strokeStyle = '#7f745f'; g.lineWidth = 1.8; g.stroke()
  g.fillStyle = '#4a4640'; rr(g, 15, -187, 322, 170, 6); g.fill()
  // paper
  g.save(); rr(g, 19, -183, 314, 162, 3); g.clip()
  g.fillStyle = '#fdfaef'; g.fillRect(15, -190, 330, 180)
  g.strokeStyle = 'rgba(79,163,155,0.3)'; g.lineWidth = 1
  g.beginPath(); for (let y = -177; y < -20; y += 10) { g.moveTo(15, y); g.lineTo(340, y) } g.stroke()
  g.beginPath(); for (let x = 340 - ((o.head * o.step) % 25); x > 10; x -= 25) { g.moveTo(x, -190); g.lineTo(x, -14) } g.stroke()
  g.strokeStyle = 'rgba(79,163,155,0.55)'; g.beginPath(); for (const y of LANE) { g.moveTo(15, y); g.lineTo(340, y) } g.stroke()
  const n = o.trace[0].length
  g.lineJoin = 'round'; g.strokeStyle = '#2b2f63'; g.lineWidth = 2.1
  o.trace.forEach((tr, i) => {
    g.beginPath()
    for (let k = 0; k < n; k++) { const x = TIP - k * o.step; if (x < 12) break; const y = LANE[i] + tr[(((o.head - k) % n) + n) % n]; k ? g.lineTo(x, y) : g.moveTo(x, y) }
    g.stroke()
  })
  g.fillStyle = hgrad(g, 19, 60, 'rgba(60,40,60,0.32)', 'rgba(60,40,60,0)'); g.fillRect(19, -186, 42, 170)
  g.restore()
  // needles
  o.now.forEach((v, i) => {
    const y = LANE[i] + v
    g.strokeStyle = 'rgba(40,20,40,0.24)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(353, LANE[i] + 4); g.lineTo(TIP + 2, y + 5); g.stroke()
    g.strokeStyle = '#5c6a72'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(353, LANE[i]); g.lineTo(TIP, y); g.stroke()
    g.fillStyle = '#d5472c'; g.beginPath(); g.arc(TIP, y, 3.6, 0, 7); g.fill()
    g.fillStyle = '#5c6a72'; g.beginPath(); g.arc(353, LANE[i], 8.5, 0, 7); g.fill(); g.fillStyle = '#b8c3c8'; g.beginPath(); g.arc(351.500, LANE[i] - 1.500, 4.500, 0, 7); g.fill()
    g.fillStyle = '#3a3038'; g.font = "800 20px 'Archivo', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['2', '7', '11'][i], 379, LANE[i] - 4)
    g.font = "600 12.5px 'Archivo', sans-serif"; g.fillText('km', 379, LANE[i] + 12)
  })
}
export interface Cup { rip: number; t: number; spilled: boolean; calm: boolean }
export function glass(g: G, o: Cup) {
  blob(g, 4, 1, 50, 9, '20,14,40', 0.36)
  if (o.spilled) { g.fillStyle = 'rgba(214,238,240,0.62)'; g.beginPath(); g.ellipse(18, 2, 50, 7, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(2, 0, 18, 1.8, 0, 0, 7); g.fill() }
  const top = -74, lv = o.spilled ? -44 : -53
  g.fillStyle = 'rgba(150,205,214,0.5)'; g.beginPath(); g.moveTo(-23.5, lv); g.lineTo(-20, -3); g.quadraticCurveTo(0, 3, 20, -3); g.lineTo(23.5, lv); g.closePath(); g.fill()
  g.save(); g.beginPath(); g.ellipse(0, lv, 23.5, 5.6, 0, 0, 7); g.fillStyle = 'rgba(205,238,240,0.95)'; g.fill(); g.clip()
  if (o.rip > 0.02) for (let i = 0; i < 3; i++) { const k = o.calm ? (i + 1) / 3.4 : (o.t * 1.5 + i / 3) % 1; g.strokeStyle = `rgba(40,110,130,${o.rip * (1 - k) * 0.95})`; g.lineWidth = 1.8; g.beginPath(); g.ellipse(0, lv, 23.500 * k, 5.6 * k, 0, 0, 7); g.stroke() }
  g.restore()
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-25, top); g.lineTo(-21, -2); g.quadraticCurveTo(0, 4, 21, -2); g.lineTo(25, top); g.stroke()
  g.beginPath(); g.ellipse(0, top, 25, 5.8, 0, 0, 7); g.stroke()
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-15, top + 14); g.lineTo(-13, -14); g.stroke()
}

/** The block on the wall. `next` is under `now`; a torn leaf falls by k. */
export function calendar(g: G, now: { sm: string; h: string }, next: { sm: string; h: string } | null, k: number) {
  const leaf = (d: { sm: string; h: string }) => {
    g.fillStyle = '#fdf8ea'; g.fillRect(0, 20, 100, 108); g.fillStyle = '#d5472c'; g.fillRect(0, 20, 100, 12)
    g.fillStyle = '#2a2438'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 40px 'Archivo', sans-serif"; g.fillText(d.sm, 50, 72, 92); g.font = "600 21px 'Archivo', sans-serif"; g.fillText(d.h, 50, 107)
  }
  g.fillStyle = 'rgba(50,26,50,0.26)'; g.fillRect(7, 12, 100, 126)
  g.fillStyle = '#e8dcc0'; g.fillRect(3, 26, 100, 106); g.fillRect(1.500, 24, 100, 106)
  leaf(next && k > 0 ? next : now)
  g.fillStyle = '#3a4a52'; g.fillRect(-3, 6, 106, 18); g.fillStyle = '#8fa0a6'; g.fillRect(-3, 6, 106, 4); g.fillStyle = '#d6d5c8'; g.beginPath(); g.arc(50, 15, 4.500, 0, 7); g.fill()
  if (k > 0 && k < 1) { g.save(); g.globalAlpha = clamp((1 - k) * 3); g.translate(50 - Math.sin(k * 7) * 46 - k * 30, 24 + k * k * 620); g.rotate(Math.sin(k * 6) * 0.6); g.scale(1, 1 - k * 0.25); g.translate(-50, -20); leaf(now); g.restore() }
}

/** The line, over the wall and down to the drain. `d(u)` says how far each point is pushed. */
export function wirePath(l: Lay): number[][] {
  const { y, a, b } = l.wire, dr = l.drain, pts: number[][] = []
  const bez = (p: number[][], n: number) => { for (let i = pts.length ? 1 : 0; i <= n; i++) { const k = i / n, m = 1 - k; pts.push([0, 1].map((j) => m ** 3 * p[0][j] + 3 * m * m * k * p[1][j] + 3 * m * k * k * p[2][j] + k ** 3 * p[3][j])) } }
  const line = (x: number, Y: number, n: number) => { const [x0, y0] = pts[pts.length - 1]; for (let i = 1; i <= n; i++) pts.push([lerp(x0, x, i / n), lerp(y0, Y, i / n)]) }
  bez([[dr.x + 30, dr.y - 60], [dr.x + 60, dr.y - 150], [a - 8, l.fy + 60], [a, l.fy]], 22)
  line(a, y + 24, 14)
  bez([[a, y + 24], [a, y + 6], [a + 6, y], [a + 24, y]], 4)
  line(b - 24, y, 74)
  bez([[b - 24, y], [b - 6, y], [b, y + 6], [b, y + 24]], 4)
  const p = l.phone
  line(b, p.y - 70 * p.s, 8)
  bez([[b, p.y - 70 * p.s], [b, p.y - 10], [p.x + 190 * p.s, p.y - 10], [p.x + 160 * p.s, p.y - 14]], 8)
  return pts
}
/** First and last point of the straight part, the one that shows a voice. */
export const WA = 42, WB = 112
export function wire(g: G, l: Lay, pts: number[][], disp: (i: number) => number, fill: number, left = -1e9) {
  // the silence starts where the wire can be seen, also on a phone
  let W0 = WA
  while (W0 < WB - 8 && pts[W0][0] < left) W0++
  const P = pts.map(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, v = disp(i); return [x + (dy / n) * v, y - (dx / n) * v] })
  const run = (i0: number, i1: number, ox = 0, oy = 0) => { g.beginPath(); for (let i = i0; i <= i1; i++) i === i0 ? g.moveTo(P[i][0] + ox, P[i][1] + oy) : g.lineTo(P[i][0] + ox, P[i][1] + oy); g.stroke() }
  g.lineCap = 'round'; g.lineJoin = 'round'
  g.strokeStyle = 'rgba(60,30,50,0.2)'; g.lineWidth = 6; run(0, P.length - 1, 3, 7)
  g.strokeStyle = '#6b4a3c'; g.lineWidth = 6.4; run(0, P.length - 1)
  // two wires, twisted round each other
  g.strokeStyle = '#f0b429'; g.lineWidth = 3; run(0, P.length - 1)
  g.strokeStyle = 'rgba(60,34,26,0.7)'; g.lineWidth = 1.7
  g.beginPath(); for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7)); for (let k = 0; k < n; k++) { const x = lerp(x0, x1, k / n), y = lerp(y0, y1, k / n), dx = (x1 - x0) / n, dy = (y1 - y0) / n; g.moveTo(x + dy * 0.3, y - dx * 0.3); g.lineTo(x + dx * 0.6 - dy * 0.3, y + dy * 0.6 + dx * 0.3) } } g.stroke()
  // the silence, arriving
  if (fill > 0) { g.strokeStyle = '#2a2438'; g.lineWidth = 7.4; const e = lerp(W0, WB, fill), i1 = Math.floor(e); g.beginPath(); g.moveTo(P[W0][0], P[W0][1]); for (let i = W0 + 1; i <= i1; i++) g.lineTo(P[i][0], P[i][1]); if (i1 < WB) { const k = e - i1; g.lineTo(lerp(P[i1][0], P[i1 + 1][0], k), lerp(P[i1][1], P[i1 + 1][1], k)) } g.stroke() }
  g.fillStyle = '#7d8a92'
  for (let i = WA + 6; i < WB; i += 14) { g.fillRect(pts[i][0] - 2.4, l.wire.y - 7, 4.8, 14) }
}

// ------------------------------------------------ handwriting
const LET: Record<string, [string, number]> = {
  a: ['M36 -33C22 -47 2 -30 3 -12C4 6 27 4 36 -28L34 -9C34 2 43 3 52 -8', 52],
  h: ['M0 -8C14 -26 30 -70 26 -88C23 -99 13 -94 11 -76L6 0C10 -30 24 -44 33 -35C41 -27 30 1 39 2C47 3 52 -5 57 -12', 57],
  m: ['M0 -8C4 -18 8 -30 12 -37L8 0C12 -27 23 -43 33 -36C41 -30 33 -8 32 0C37 -27 50 -43 59 -35C67 -28 56 0 65 2C73 4 79 -6 85 -14', 85],
}
const written = new Map<string, number[][]>()
/** The word as one row of points, NaN where the pen is lifted. x-height 40. */
export function writing(word: string): number[][] {
  const got = written.get(word)
  if (got) return got
  const out: number[][] = []
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  let x = 0
  for (const c of word) {
    if (c === '-') { out.push([NaN, 0]); for (let i = 0; i < 8; i++) out.push([x + 6 + i * 3.2, -18 - i * 0.4]); out.push([NaN, 0]); x += 40; continue }
    if (c === '.') { out.push([NaN, 0]); for (let i = 0; i < 5; i++) out.push([x + 6 + Math.cos(i * 1.4) * 2.6, -4 + Math.sin(i * 1.4) * 2.6]); out.push([NaN, 0]); x += 30; continue }
    const [d, w] = LET[c]
    el.setAttribute('d', d)
    const n = el.getTotalLength(), k = Math.round(n / 4)
    for (let i = 0; i <= k; i++) { const p = el.getPointAtLength((n * i) / k); out.push([p.x + x, p.y]) }
    x += w
  }
  written.set(word, out)
  return out
}
export function write(g: G, word: string, x: number, y: number, s: number, k: number, ink: string, alpha = 1) {
  const p = writing(word), n = Math.ceil(p.length * clamp(k))
  if (n < 2 || alpha <= 0) return
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= alpha; g.lineCap = 'round'; g.lineJoin = 'round'
  for (const [c, w] of [['rgba(255,250,235,0.5)', 11], [ink, 6.2]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); let up = true; for (let i = 0; i < n; i++) { if (Number.isNaN(p[i][0])) { up = true; continue } up ? g.moveTo(p[i][0], p[i][1]) : g.lineTo(p[i][0], p[i][1]); up = false } g.stroke() }
  g.restore()
}
