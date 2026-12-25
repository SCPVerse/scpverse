// SCP-1733: the hall, as the broadcast camera sees it from the other side. The frame is 1600 by 900 units.
// No real hall, team or mark: the Ferrymen (blue) and the Kites (white and violet) are ours.
import { clamp, hash, lerp, mix, type G } from './pv1733-folk'
import type { Lang } from '../../i18n'

export const W = 1600, H = 900
export const FAR = 488, NEAR = 842
export const LONG = 28.65, WIDE = 15.24
/** From the floor of the court, in metres (along, across, up), to the frame. */
export function at(u: number, v: number, h = 0): [number, number, number] {
  const k = v / WIDE, q = k / (1 + (1 - k) * 0.3), s = 1 + 0.3 * q, m = 42 * s
  return [800 + (u - LONG / 2) * m, lerp(FAR, NEAR, q) - h * m, m]
}
/** And back, from a point of the floor in the frame. */
export function floorAt(x: number, y: number): [number, number] {
  const q = (y - FAR) / (NEAR - FAR), k = (1.3 * q) / (1 + 0.3 * q), m = 42 * (1 + 0.3 * q)
  return [(x - 800) / m + LONG / 2, k * WIDE]
}
export const footM = (y: number) => (y >= FAR ? 42 * (1 + 0.3 * clamp((y - FAR) / (NEAR - FAR), 0, 1.2)) : lerp(33, 39, clamp((y - 134) / 314)))
export const HOOP = [1.6, LONG - 1.6]
export const HOOPV = WIDE / 2

/** The stand. Baseline of every row, from the top; the stairs; the way in. */
export const ROWS = [134, 167, 200, 233, 266, 346, 380, 414, 448]
export const UPPER = 5
export const AISLE = 308
export const STAIRS = [270, 600, 925, 1250]
export const DOOR = { x: 1052, w: 92, top: 206, y: 306 }
const EDGE = [0, ...STAIRS, W]
export interface Seat { x: number; y: number; row: number; block: number }
export const SEATS: Seat[] = []
ROWS.forEach((y, row) => {
  for (let b = 0; b < 5; b++) {
    const a = EDGE[b] + (b ? 19 : -8), z = EDGE[b + 1] - (b < 4 ? 19 : -8)
    const n = Math.floor((z - a) / 32), gap = (z - a) / n
    for (let i = 0; i < n; i++) {
      const x = a + gap * (i + 0.5)
      if (row >= 2 && row < UPPER && Math.abs(x - DOOR.x) < DOOR.w / 2 + 14) continue
      if (row === 8 && x > 470 && x < 1130) continue // the table and the benches
      SEATS.push({ x, y, row, block: b })
    }
  }
})
const seatPath: Path2D[] = ROWS.map((_, r) => {
  const p = new Path2D()
  for (const s of SEATS) if (s.row === r) p.roundRect(s.x - 13.5, s.y - 20, 27, 27, 5)
  return p
})
const seatLit: Path2D[] = ROWS.map((_, r) => {
  const p = new Path2D()
  for (const s of SEATS) if (s.row === r) p.roundRect(s.x - 13.5, s.y + 1, 27, 6, 3)
  return p
})
export function seats(g: G, r: number) {
  const k = r < UPPER ? 0.62 - r * 0.05 : 0.3 - (r - UPPER) * 0.05
  g.fillStyle = mix('#2a4d9c', '#10172c', k)
  g.fill(seatPath[r])
  g.fillStyle = mix('#4a72c8', '#10172c', k)
  g.fill(seatLit[r])
}

const poly = (g: G, p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); g.fill() }
const line = (g: G, pts: [number, number][], close = false) => { g.beginPath(); pts.forEach(([u, v], i) => { const [x, y] = at(u, v); g[i ? 'lineTo' : 'moveTo'](x, y) }); if (close) g.closePath() }
const ring = (g: G, cu: number, cv: number, r: number, a0 = 0, a1 = Math.PI * 2) => {
  const p: [number, number][] = []
  for (let i = 0; i <= 40; i++) { const a = lerp(a0, a1, i / 40); p.push([cu + Math.cos(a) * r, cv + Math.sin(a) * r]) }
  line(g, p)
}

/** Everything that never moves. */
export function hall(g: G, L: Lang) {
  // the dark up there
  const sky = g.createLinearGradient(0, 0, 0, 150)
  sky.addColorStop(0, '#090d1c'); sky.addColorStop(1, '#16203d')
  g.fillStyle = sky; g.fillRect(-40, -40, W + 80, 200)
  // the ring above: too far away to be anybody
  for (let r = 0; r < 5; r++) for (let i = 0; i < 150; i++) {
    const k = hash(i + r * 200, 91)
    if (k < 0.16) continue
    g.fillStyle = ['#2c3658', '#363a5c', '#24304f', '#40415f', '#2b2c49'][Math.floor(k * 5)]
    g.beginPath(); g.arc(i * 10.8 + (r % 2) * 5 + k * 3, 30 + r * 11, 3.6, 0, 7); g.fill()
  }
  // light rigs
  g.fillStyle = '#0c1226'
  g.fillRect(-40, 0, W + 80, 12)
  for (let i = 0; i < 9; i++) if (i !== 4) {
    const x = 60 + i * 185
    g.fillStyle = '#d9e4ff'; g.fillRect(x - 17, 10, 34, 6)
    const c = g.createLinearGradient(0, 16, 0, 120)
    c.addColorStop(0, 'rgb(190 212 255 / 0.13)'); c.addColorStop(1, 'rgb(190 212 255 / 0)')
    g.fillStyle = c; poly(g, [x - 17, 16, x + 17, 16, x + 90, 120, x - 90, 120])
  }
  // the ribbon with the name of the house
  g.fillStyle = '#1a3c8c'; g.fillRect(-40, 88, W + 80, 19)
  g.fillStyle = '#f3ead2'
  g.font = "800 15px 'Archivo', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'
  const name = L === 'en' ? 'FERRYMEN' : 'BALSEIROS'
  for (let i = 0; i < 9; i++) if (i < 3 || i > 5) { g.fillText(name, 90 + i * 178, 98.5); g.beginPath(); g.moveTo(166 + i * 178, 101); g.lineTo(192 + i * 178, 101); g.lineTo(187 + i * 178, 105); g.lineTo(171 + i * 178, 105); g.fill(); g.fillRect(178 + i * 178, 92, 2, 9) }

  // the steps of the stand
  for (let r = 0; r < ROWS.length; r++) {
    const y = ROWS[r], up = r === UPPER ? AISLE + 14 : r ? ROWS[r - 1] + 7 : 107
    const k = r < UPPER ? 0.1 + r * 0.05 : 0.42 + (r - UPPER) * 0.08
    g.fillStyle = mix('#141c36', '#3a4a78', k)
    g.fillRect(-40, up, W + 80, y + 8 - up)
    g.fillStyle = mix('#0b1022', '#2a3763', k); g.fillRect(-40, y + 5, W + 80, 3)
  }
  // the walk between the two halves
  g.fillStyle = '#33426c'; g.fillRect(-40, 273, W + 80, 49)
  g.fillStyle = '#43548a'; g.fillRect(-40, 296, W + 80, 26)
  g.strokeStyle = '#8494bd'; g.lineWidth = 2
  g.beginPath(); g.moveTo(-40, 320); g.lineTo(W + 40, 320); g.stroke()
  for (const x of STAIRS) {
    for (let y = 112; y < 470; y += 11.3) {
      if (y > 268 && y < 318) continue
      const k = clamp((y - 100) / 380)
      g.fillStyle = mix('#2a3760', '#7a8ab8', k * 0.75); g.fillRect(x - 17, y, 34, 7)
      g.fillStyle = mix('#141c36', '#46568a', k * 0.75); g.fillRect(x - 17, y + 7, 34, 4.4)
    }
    g.strokeStyle = 'rgb(214 194 120 / 0.55)'; g.lineWidth = 1.6
    for (const [a, b] of [[128, 262], [340, 462]]) { g.beginPath(); g.moveTo(x, a - 16); g.lineTo(x, b - 16); g.stroke() }
  }

  // the way in
  const d = DOOR
  g.fillStyle = '#5b6a96'; g.fillRect(d.x - d.w / 2 - 9, d.top - 8, d.w + 18, d.y - d.top + 8)
  g.fillStyle = '#070a16'; g.fillRect(d.x - d.w / 2, d.top, d.w, d.y - d.top)
  // the sign of the way out, lit
  g.fillStyle = '#0f7a52'; g.fillRect(d.x - 32, d.top - 25, 64, 18)
  g.fillStyle = '#eafff4'; g.font = "800 13px 'Archivo', sans-serif"
  g.fillText(L === 'en' ? 'EXIT' : 'SAÍDA', d.x, d.top - 15.5)

  // round the court
  g.fillStyle = '#17233f'; g.fillRect(-40, 455, W + 80, 480)
  const fl = g.createLinearGradient(0, 455, 0, 900)
  fl.addColorStop(0, '#1c3b7c'); fl.addColorStop(1, '#2a55a8')
  g.fillStyle = fl; poly(g, [-200, 900, -200, 470, 1800, 470, 1800, 900])
  // the wood
  const wood = g.createLinearGradient(0, FAR, 0, NEAR)
  wood.addColorStop(0, '#d9ab6c'); wood.addColorStop(0.5, '#eac58c'); wood.addColorStop(1, '#dcb074')
  g.fillStyle = wood; line(g, [[0, 0], [LONG, 0], [LONG, WIDE], [0, WIDE]], true); g.fill()
  g.save(); g.clip()
  for (let i = 0; i < 48; i++) {
    const v = (i / 48) * WIDE
    g.strokeStyle = `rgb(120 74 30 / ${0.1 + hash(i, 5) * 0.12})`; g.lineWidth = 1
    line(g, [[0, v], [LONG, v]]); g.stroke()
    for (let j = 0; j < 7; j++) { const u = (j + hash(i, j + 20)) * 4.2; g.fillStyle = `rgb(${hash(i, j) > 0.5 ? '255 232 190' : '130 80 34'} / 0.09)`; line(g, [[u, v], [u + 2.4, v], [u + 2.4, v + 0.32], [u, v + 0.32]], true); g.fill() }
  }
  // the lamps, seen in the varnish
  for (let i = 0; i < 9; i++) { const x = 60 + i * 185; const s = g.createRadialGradient(x, 600, 4, x, 600, 90); s.addColorStop(0, 'rgb(255 250 232 / 0.24)'); s.addColorStop(1, 'rgb(255 250 232 / 0)'); g.fillStyle = s; g.save(); g.translate(0, -180); g.scale(1, 1.32); g.fillRect(x - 90, 500, 180, 200); g.restore() }
  g.restore()
  // paint
  g.fillStyle = '#2456b8'
  for (const s of [0, 1]) { const u = (d2: number) => (s ? LONG - d2 : d2); line(g, [[u(0), HOOPV - 2.45], [u(5.8), HOOPV - 2.45], [u(5.8), HOOPV + 2.45], [u(0), HOOPV + 2.45]], true); g.fill() }
  g.save(); ring(g, LONG / 2, HOOPV, 1.83); g.fillStyle = '#2456b8'; g.fill(); g.restore()
  g.strokeStyle = '#fbf6e9'; g.lineWidth = 3
  line(g, [[0, 0], [LONG, 0], [LONG, WIDE], [0, WIDE]], true); g.stroke()
  line(g, [[LONG / 2, 0], [LONG / 2, WIDE]]); g.stroke()
  ring(g, LONG / 2, HOOPV, 1.83); g.stroke()
  for (const s of [0, 1]) {
    const u = (d2: number) => (s ? LONG - d2 : d2)
    line(g, [[u(0), HOOPV - 2.45], [u(5.8), HOOPV - 2.45], [u(5.8), HOOPV + 2.45], [u(0), HOOPV + 2.45]]); g.stroke()
    ring(g, u(5.8), HOOPV, 1.83, s ? Math.PI / 2 : -Math.PI / 2, s ? (3 * Math.PI) / 2 : Math.PI / 2); g.stroke()
    const a = Math.acos(clamp(2.7 / 7.24)) // the long arc, cut by the straight lines at the corners
    const w = Math.asin(6.7 / 7.24)
    void a
    line(g, [[u(0), HOOPV - 6.7], [u(1.6 + Math.cos(w) * 7.24), HOOPV - 6.7]]); g.stroke()
    line(g, [[u(0), HOOPV + 6.7], [u(1.6 + Math.cos(w) * 7.24), HOOPV + 6.7]]); g.stroke()
    ring(g, u(1.6), HOOPV, 7.24, s ? Math.PI - w : -w, s ? Math.PI + w : w); g.stroke()
  }
  // a ferry in the middle
  g.save()
  const [cx, cy] = at(LONG / 2, HOOPV)
  g.translate(cx, cy + 3); g.scale(1, 0.62)
  g.fillStyle = '#f3ead2'
  poly(g, [-52, 4, 52, 4, 38, 30, -38, 30]); g.fillRect(-26, -20, 46, 20); g.fillRect(-2, -42, 12, 22)
  g.fillStyle = '#2456b8'; for (let i = 0; i < 4; i++) g.fillRect(-20 + i * 11, -14, 7, 8)
  g.restore()
}

/** The leaves of the door: 0 shut, 1 open; push makes them give a little, and never more. */
export function door(g: G, open: number, push: number) {
  const d = DOOR, h = d.y - d.top, w = d.w / 2
  const glow = g.createLinearGradient(0, d.top, 0, d.y)
  glow.addColorStop(0, '#0a0f20'); glow.addColorStop(1, '#4b5474')
  g.fillStyle = glow; g.fillRect(d.x - w, d.top, d.w, h)
  g.fillStyle = 'rgb(255 214 150 / 0.2)'; poly(g, [d.x - 18, d.top + 34, d.x + 18, d.top + 34, d.x + 40, d.y, d.x - 40, d.y])
  for (const s of [-1, 1]) {
    const x0 = d.x + s * w, x1 = d.x + s * (w * open * 0.86 + (1 - open) * (0.6 + push * 0.9)), sk = open * 12
    g.fillStyle = mix('#7f8fb8', '#3a4670', open * 0.6)
    poly(g, [x0, d.top, x1, d.top + sk, x1, d.y - sk * 0.3, x0, d.y])
    if (open < 0.5) {
      g.fillStyle = '#4d5a86'; g.fillRect(Math.min(x0, x1) + 6, d.top + 10, w - 13, 30)
      g.fillStyle = '#c4ccdf'; g.fillRect(Math.min(x0, x1) + 5, d.top + 53, w - 10, 6)
      g.fillStyle = '#6b78a4'; g.fillRect(Math.min(x0, x1) + 5, d.top + 59, w - 10, 2)
    }
  }
  if (open < 0.05) { g.fillStyle = '#12182c'; g.fillRect(d.x - 0.8 - push, d.top, 1.6 + push * 2, h) }
}

/** The table where the two of them talk, and the benches. */
export function table(g: G) {
  g.fillStyle = '#0d1734'; g.fillRect(500, 474, 252, 8)
  g.fillStyle = '#1f4497'; g.fillRect(500, 446, 252, 30)
  g.fillStyle = '#2f5cc0'; g.fillRect(496, 441, 260, 7)
  g.fillStyle = '#f3ead2'; g.fillRect(520, 456, 96, 9)
  g.fillStyle = '#7a8ab8'; g.fillRect(640, 432, 26, 10); g.fillRect(700, 430, 30, 12)
  g.fillStyle = '#d6e2ff'; g.fillRect(642, 434, 22, 6); g.fillRect(702, 432, 26, 8)
}
export function bench(g: G) {
  g.fillStyle = '#0d1734'; g.fillRect(794, 470, 320, 6)
  g.fillStyle = '#37477a'; g.fillRect(790, 458, 330, 12)
}

/** Board, ring and net. sway: how much the net was just moved. */
export function hoop(g: G, side: 0 | 1, shake: number) {
  const s = side ? 1 : -1
  const base = side ? LONG + 1.4 : -1.4
  const [bx, by, m] = at(base, HOOPV)
  const [rx, ry] = at(HOOP[side], HOOPV, 3.05)
  g.lineCap = 'round'
  g.strokeStyle = '#12234f'; g.lineWidth = 0.34 * m
  const top = ry - 0.3 * m
  g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - s * 0.3 * m, by - 2.6 * m); g.lineTo(rx + s * 0.9 * m, top); g.stroke()
  g.fillStyle = '#0e1a3b'; g.fillRect(bx - 0.6 * m, by - 0.3 * m, 1.2 * m, 0.34 * m)
  g.save()
  g.translate(0, shake)
  // the board, seen from the side and a little from the front
  const x0 = rx + s * 0.45 * m
  g.fillStyle = 'rgb(214 230 255 / 0.42)'; g.strokeStyle = '#fbf6e9'; g.lineWidth = 2.4
  g.beginPath(); g.moveTo(x0, ry - 0.95 * m); g.lineTo(x0 + s * 0.42 * m, ry - 1.05 * m); g.lineTo(x0 + s * 0.42 * m, ry + 0.2 * m); g.lineTo(x0, ry + 0.16 * m); g.closePath(); g.fill(); g.stroke()
  g.restore()
}
export function net(g: G, side: 0 | 1, sway: number, shake: number, frontOnly: boolean) {
  const s = side ? 1 : -1
  const [rx, ry, m] = at(HOOP[side], HOOPV, 3.05)
  const y = ry + shake, a = 0.24 * m, b = 0.075 * m
  g.strokeStyle = '#e0612a'; g.lineWidth = 3
  if (!frontOnly) { g.beginPath(); g.moveTo(rx + s * a, y); g.lineTo(rx + s * 0.46 * m, y); g.stroke(); g.beginPath(); g.ellipse(rx, y, a, b, 0, Math.PI, Math.PI * 2); g.stroke(); return }
  g.strokeStyle = 'rgb(250 246 233 / 0.85)'; g.lineWidth = 1.3
  const d = 0.44 * m * (1 + sway * 0.28)
  for (let i = 0; i <= 6; i++) {
    const k = i / 6 - 0.5
    g.beginPath(); g.moveTo(rx + k * 2 * a, y + b * Math.sqrt(1 - 4 * k * k)); g.quadraticCurveTo(rx + k * 1.5 * a + sway * 3, y + d * 0.55, rx + k * 1.05 * a - sway * 2, y + d); g.stroke()
  }
  for (const q of [0.35, 0.68, 1]) { g.beginPath(); g.ellipse(rx, y + d * q, a * (1 - q * 0.45), b * 0.7, 0, 0, Math.PI); g.stroke() }
  g.strokeStyle = '#e0612a'; g.lineWidth = 3
  g.beginPath(); g.ellipse(rx, y, a, b, 0, 0, Math.PI); g.stroke()
}

/** The four sided board that hangs over the middle: names, points, clock, and the stand itself on the screen. */
export function cube(g: G, L: Lang, home: number, away: number, clock: string, quiet: number, mode: 'game' | 'off') {
  g.fillStyle = '#05070f'; g.fillRect(640, -40, 320, 128)
  g.fillStyle = '#121a34'; g.fillRect(648, -30, 304, 112)
  g.strokeStyle = '#2f3f70'; g.lineWidth = 2; g.strokeRect(648, -30, 304, 112)
  const lit = mode === 'off' ? 0.32 : 1
  g.globalAlpha = lit
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillStyle = '#8fb0ff'; g.font = "700 17px 'Sofia Sans Extra Condensed', sans-serif"
  g.fillText(L === 'en' ? 'FERRYMEN' : 'BALSEIROS', 698, 14); g.fillStyle = '#d2b8ff'; g.fillText(L === 'en' ? 'KITES' : 'PIPAS', 902, 14)
  g.fillStyle = '#fff6dc'; g.font = "800 44px 'Sofia Sans Extra Condensed', sans-serif"
  g.fillText(mode === 'off' ? '–' : String(home), 698, 46); g.fillText(mode === 'off' ? '–' : String(away), 902, 46)
  g.fillStyle = '#ffd27a'; g.font = "800 21px 'Sofia Sans Extra Condensed', sans-serif"; g.fillText(clock, 800, 72)
  g.globalAlpha = 1
  // the screen shows three people from the stand, and how they feel
  g.save(); g.beginPath(); g.rect(744, 6, 112, 54); g.clip()
  g.fillStyle = mix('#3b5fb4', '#1a2340', quiet * 0.8); g.fillRect(744, 6, 112, 54)
  ;['#d8a27c', '#8a5a40', '#efc6a4'].forEach((c, i) => {
    const x = 766 + i * 34, y = 38 + (1 - quiet) * -5 * ((i % 2) * 1.4)
    g.fillStyle = ['#e8e2d2', '#4f7a5c', '#7a4a68'][i]; g.beginPath(); g.ellipse(x, y + 26, 16, 16, 0, 0, 7); g.fill()
    if (quiet < 0.5) { g.strokeStyle = c; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 13, y + 14); g.lineTo(x - 15, y - 14); g.moveTo(x + 13, y + 14); g.lineTo(x + 15, y - 14); g.stroke() }
    g.fillStyle = ['#2a2028', '#17131c', '#a8662c'][i]; g.beginPath(); g.ellipse(x, y - 2, 10, 11, 0, 0, 7); g.fill()
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y + 1, 8.4, 9, 0, 0, 7); g.fill()
    g.fillStyle = '#1c1620'; g.fillRect(x - 4, y - 1, 2, 2.4); g.fillRect(x + 2, y - 1, 2, 2.4)
    g.fillStyle = '#5b1f2a'; if (quiet < 0.5) { g.beginPath(); g.ellipse(x, y + 5, 3, 2.6, 0, 0, 7); g.fill() } else g.fillRect(x - 2.5, y + 5, 5, 1.2)
  })
  g.restore()
}

/** What the station writes over the picture. */
export function bug(g: G, L: Lang, home: number, away: number, clock: string) {
  const x = 64, y = 812
  g.fillStyle = 'rgb(9 14 32 / 0.9)'; g.fillRect(x, y, 388, 46)
  g.fillStyle = '#2456b8'; g.fillRect(x, y, 8, 46)
  g.fillStyle = '#8c5fc4'; g.fillRect(x + 146, y, 8, 46)
  g.textBaseline = 'middle'; g.textAlign = 'left'
  g.fillStyle = '#fff'; g.font = "700 30px 'Sofia Sans Extra Condensed', sans-serif"
  g.fillText(L === 'en' ? 'FER' : 'BAL', x + 20, y + 25); g.fillText(L === 'en' ? 'KIT' : 'PIP', x + 166, y + 25)
  g.fillStyle = '#ffd27a'; g.font = "800 36px 'Sofia Sans Extra Condensed', sans-serif"; g.textAlign = 'right'
  g.fillText(String(home), x + 134, y + 25); g.fillText(String(away), x + 278, y + 25)
  g.fillStyle = '#c9d3ee'; g.font = "600 27px 'Sofia Sans Extra Condensed', sans-serif"; g.textAlign = 'left'
  g.fillText(clock, x + 298, y + 25)
}

/** Heads of the near rows, dark against the light. */
export function near(g: G, t: number, up: number) {
  g.fillStyle = '#0a0e1d'
  for (let i = 0; i < 27; i++) {
    const x = -20 + i * 62 + hash(i, 3) * 20, gone = hash(i, 8) < up
    if (gone) { g.beginPath(); g.roundRect(x - 26, 896, 52, 40, 8); g.fill(); continue }
    const y = 902 + hash(i, 4) * 10 + Math.sin(t * 1.3 + i) * 1.1
    g.beginPath(); g.ellipse(x, y - 14, 17, 20, 0, 0, 7); g.fill()
    g.beginPath(); g.ellipse(x, y + 24, 35, 24, 0, 0, 7); g.fill()
  }
}
