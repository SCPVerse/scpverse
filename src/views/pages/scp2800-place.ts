// The two rooms of SCP-2800 and where everything stands in them, for any screen. Painted once and kept.
import { blob, clamp, dots, GREEN, INK, line, REACH, ROSE, shape, type G, type V } from './scp2800-art'

export interface Rect { x: number; y: number; w: number; h: number }
export interface Place {
  W: number; H: number; tall: boolean
  /** Pixels for each centimetre. */
  u: number
  /** The panel of the comic. */
  P: Rect
  floor: number
  board: Rect
  counter: V
  rute: V
  pots: [V, V]
  fan: V
  lamp: { x: number; y: number; r: number; hand: V }
  /** A notice, in pixels. */
  note: V
  ask: V
}
/** `near`: the last panel, closer to the board, with everybody cut at the waist. */
export function place(W: number, H: number, where: 'room' | 'copa' | 'near'): Place {
  const tall = W < 760
  const m = tall ? 8 : 14
  const P = { x: m, y: tall ? 66 : 72, w: W - m * 2, h: H - (tall ? 66 : 72) - m }
  const u = Math.min(H * 0.0033, W * (tall ? 0.0062 : 0.0034))
  const near = where === 'near'
  const floor = near ? H + (tall ? 88 : 66) * u : H - (tall ? 26 : 34)
  const top = tall ? 146 : 158
  const high = floor - 147 * u - REACH * u - 12 * u
  const by = near ? top : Math.max(top, high - 30)
  const bh = near ? (tall ? H * 0.46 : H * 0.5) : clamp(floor - 147 * u - by + 26 * u, 180, 400)
  const bw = tall ? P.w - 22 : Math.min(W * (W < 1000 ? 0.54 : 0.46), bh * 2.1)
  const board = { x: tall ? P.x + 11 : W * (W < 1000 ? 0.41 : 0.475) - bw / 2, y: by, w: bw, h: bh }
  const cy = near ? H - (tall ? 146 : 120) : tall ? H * 0.835 : H * 0.78
  const cx = tall ? Math.max(196, W * 0.52) : W * 0.7
  const px = tall ? 28 : 40
  const lr = tall ? Math.min(54, W * 0.135) : Math.min(100, H * 0.11)
  const lx = tall ? W * 0.8 : W * 0.72
  const ly = tall ? P.y + P.h * 0.43 : P.y + P.h * 0.42
  return {
    W, H, tall, u, P, floor, board, counter: [cx, cy],
    // in the last panel of a phone she leans behind the counter, which stands higher to leave room for the button
    rute: [tall ? W * 0.83 : W * 0.86, near && tall ? cy + 36 : cy],
    pots: [[cx + px, cy + 13], [cx + px + (tall ? 50 : 86), cy + (tall ? 20 : 15)]],
    fan: [tall ? P.x + 44 : W * 0.1, floor + 4],
    lamp: { x: lx, y: ly, r: lr, hand: [lx - lr * 0.55, ly + lr + (tall ? 62 : 84)] },
    note: tall ? [90, 62] : [128, 84],
    ask: tall ? [108, 80] : [150, 104],
  }
}

const mixDots = (g: G, r: Rect, c: string, s: number, k = 0.3) => { g.fillStyle = dots(g, c, s, k); g.fillRect(r.x, r.y, r.w, r.h) }
/** Dots that thin out: three bands, each smaller than the last. */
const fade = (g: G, r: Rect, c: string, up = false) => {
  for (let i = 0; i < 5; i++) mixDots(g, { x: r.x, y: r.y + ((up ? 4 - i : i) * r.h) / 5, w: r.w, h: r.h / 5 + 0.5 }, c, 9, 0.1 + i * 0.07)
}

export function paintRoom(g: G, o: Place) {
  const { P, u, floor, lamp, tall } = o
  g.save()
  g.beginPath()
  g.rect(P.x, P.y, P.w, P.h)
  g.clip()
  g.fillStyle = '#ffd257'
  g.fillRect(P.x, P.y, P.w, P.h)
  // the light, as a comic prints it
  g.fillStyle = '#ffe48f'
  const far = Math.hypot(o.W, o.H)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.1
    g.beginPath()
    g.moveTo(lamp.x, lamp.y)
    g.lineTo(lamp.x + Math.cos(a) * far, lamp.y + Math.sin(a) * far)
    g.lineTo(lamp.x + Math.cos(a + 0.22) * far, lamp.y + Math.sin(a + 0.22) * far)
    g.fill()
  }
  const wall = floor - 30 * u
  fade(g, { x: P.x, y: wall - 70 * u, w: P.w, h: 70 * u }, 'rgb(226 104 63 / 0.5)')
  g.fillStyle = '#e2683f'
  g.fillRect(P.x, wall, P.w, o.H)
  mixDots(g, { x: P.x, y: wall, w: P.w, h: 12 * u }, 'rgb(120 34 30 / 0.5)', 8, 0.34)
  line(g, [[P.x, wall], [P.x + P.w, wall]], INK, 3)
  // his own comics, taped up
  const sheets: [number, number, number][] = tall ? [[P.x + 14, floor - 172 * u, -0.05], [P.x + P.w - 68, floor - 108 * u, 0.06]] : [[P.x + P.w * 0.04, floor - 176 * u, -0.05], [P.x + P.w * 0.15, floor - 160 * u, 0.05], [P.x + P.w * 0.55, floor - 150 * u, -0.04], [P.x + P.w * 0.88, floor - 168 * u, 0.05]]
  const sw = tall ? 52 : 38 * u
  for (const [i, [x, y, r]] of sheets.entries()) {
    g.save()
    g.translate(x, y)
    g.rotate(r)
    g.scale(sw / 50, sw / 50)
    shape(g, 'M0 0H50V68H0z', '#fff8e6', 2.4)
    shape(g, 'M5 6H45V32H5zM5 37H23V62H5zM27 37H45V62H27z', '#a9dcd2', 1.6)
    // a small green figure in each square, always arriving
    const man = (mx: number, my: number, k: number, arms: string) => { g.save(); g.translate(mx, my); g.scale(k, k); shape(g, `M0 0V-9M0 -4${arms}M0 0L-4 8M0 0L4 8`, null, 3, GREEN); blob(g, 0, -13, 3.4, 3.8, '#f3c6a3', 1); g.restore() }
    man(i % 2 ? 16 : 32, 21, 0.95, 'L-7 -10M0 -4L7 -10')
    man(14, 53, 0.8, 'L-6 0M0 -4L6 -8')
    man(36, 53, 0.8, 'L-6 -8M0 -4L6 -8')
    shape(g, i % 2 ? 'M28 12h12v8h-7l-3 4v-4h-2z' : 'M9 11h13v8h-5l-3 4v-4h-5z', '#ffffff', 1.2)
    shape(g, 'M18 -4H32V4H18z', 'rgb(255 255 255 / 0.75)', 0)
    g.restore()
  }
  // the bed, made
  const bx = tall ? P.x - 60 : P.x + P.w * 0.05
  const bw = tall ? 190 : P.w * 0.3
  g.save()
  g.translate(bx, floor - 6 * u)
  shape(g, `M0 0V${-62 * u}h${7 * u}V0z`, '#8d4a2b', 3)
  shape(g, `M${4 * u} ${-40 * u}H${bw}V${-6 * u}H${4 * u}z`, '#fff8e6', 3)
  shape(g, `M${26 * u} ${-43 * u}H${bw + 3 * u}V${-12 * u}H${26 * u}z`, GREEN, 3)
  for (let i = 0; i < 9; i++) if (26 * u + i * 16 * u + 6 * u < bw) shape(g, `M${(32 + i * 16) * u} ${-43 * u}V${-12 * u}`, null, 4 * u, '#7cc08d')
  shape(g, `M${26 * u} ${-43 * u}H${bw + 3 * u}V${-12 * u}H${26 * u}z`, null, 3)
  shape(g, `M${8 * u} ${-50 * u}Q${18 * u} ${-54 * u} ${25 * u} ${-49 * u}V${-41 * u}H${8 * u}z`, '#ffffff', 2.6)
  shape(g, `M${bw - 4 * u} ${-12 * u}V0h${5 * u}V${-12 * u}z`, '#8d4a2b', 3)
  g.restore()
  // the lamp on its stand
  const { x, y, r } = lamp
  line(g, [[x, y], [x, floor - 4 * u]], INK, 13)
  line(g, [[x, y], [x, floor - 4 * u]], '#dfe6dc', 8)
  shape(g, `M${x - 20 * u} ${floor}Q${x} ${floor - 12 * u} ${x + 20 * u} ${floor}z`, '#dfe6dc', 3)
  blob(g, x, y, r + 11, r + 11, '#dfe6dc', 3.4)
  g.fillStyle = dots(g, 'rgb(23 48 58 / 0.35)', 7, 0.3)
  g.beginPath()
  g.arc(x, y, r + 9, 0.2, 2.2)
  g.lineTo(x, y)
  g.fill()
  blob(g, x, y, r, r, '#fff6cf', 3)
  for (const k of [0.7, 0.4]) { g.beginPath(); g.arc(x, y, r * k, 0, 7); g.strokeStyle = '#ffc23d'; g.lineWidth = 3; g.stroke() }
  g.restore()
}

export function paintCopa(g: G, o: Place) {
  const { P, u, floor, board: b, tall, fan } = o
  g.save()
  g.beginPath()
  g.rect(P.x, P.y, P.w, P.h)
  g.clip()
  g.fillStyle = '#ffe3b0'
  g.fillRect(P.x, P.y, P.w, P.h)
  fade(g, { x: P.x, y: P.y, w: P.w, h: 90 }, 'rgb(238 150 84 / 0.4)', true)
  // tiles
  const ty = floor - 104 * u
  const f = floor - 16 * u
  g.fillStyle = '#9ed8c8'
  g.fillRect(P.x, ty, P.w, f - ty)
  g.strokeStyle = 'rgb(255 255 255 / 0.75)'
  g.lineWidth = 2
  g.beginPath()
  const s = 17 * u
  for (let y = ty + s, r = 0; y < f; y += s, r++) { g.moveTo(P.x, y); g.lineTo(P.x + P.w, y) }
  for (let y = ty, r = 0; y < f; y += s, r++) for (let x = P.x + (r % 2 ? s : s * 0.2); x < P.x + P.w; x += s * 1.6) { g.moveTo(x, y); g.lineTo(x, Math.min(f, y + s)) }
  g.stroke()
  fade(g, { x: P.x, y: f - 34 * u, w: P.w, h: 34 * u }, 'rgb(23 88 92 / 0.32)')
  g.fillStyle = '#2f8791'
  g.fillRect(P.x, ty - 5, P.w, 9)
  line(g, [[P.x, ty - 6], [P.x + P.w, ty - 6]], INK, 2.4)
  line(g, [[P.x, ty + 4], [P.x + P.w, ty + 4]], INK, 2.4)
  g.fillStyle = '#e88a5a'
  g.fillRect(P.x, f, P.w, o.H)
  mixDots(g, { x: P.x, y: f, w: P.w, h: 7 * u }, 'rgb(120 34 30 / 0.45)', 8, 0.32)
  line(g, [[P.x, f], [P.x + P.w, f]], INK, 3)
  // cork
  g.fillStyle = dots(g, 'rgb(23 48 58 / 0.4)', 7, 0.34)
  g.fillRect(b.x + 3, b.y + 8, b.w + 7, b.h + 8)
  shape(g, `M${b.x - 8} ${b.y - 8}h${b.w + 16}v${b.h + 16}h${-b.w - 16}z`, '#a4552f', 3)
  shape(g, `M${b.x + 3} ${b.y + 3}h${b.w - 6}v${b.h - 6}h${6 - b.w}z`, '#e6b273', 3)
  g.save()
  g.beginPath()
  g.rect(b.x + 4, b.y + 4, b.w - 8, b.h - 8)
  g.clip()
  for (let i = 0; i < (b.w * b.h) / 420; i++) {
    const q = Math.sin(i * 91.7) * 43758.5
    const k = Math.sin(i * 17.3) * 9631.7
    g.fillStyle = i % 3 ? 'rgb(150 86 40 / 0.4)' : 'rgb(255 226 170 / 0.75)'
    g.beginPath()
    g.ellipse(b.x + (q - Math.floor(q)) * b.w, b.y + (k - Math.floor(k)) * b.h, 1.9, 1.2, i, 0, 7)
    g.fill()
  }
  fade(g, { x: b.x, y: b.y + b.h * 0.72, w: b.w, h: b.h * 0.28 }, 'rgb(150 78 30 / 0.34)')
  g.restore()
  if (!tall) {
    // a shelf of mugs, and what the room is
    const x = o.W * 0.755
    const y = b.y + 60
    const w = P.x + P.w - x - 36
    for (let i = 0; i * 54 < w - 50; i++) {
      const c = ['#dc3f6b', '#fff8e6', '#2f8791', '#ffcf3f', '#fff8e6'][i % 5]
      shape(g, `M${x + 14 + i * 54} ${y - 34}h28v34h-24q-4 0 -4 -5z`, c, 2.6)
      shape(g, `M${x + 42 + i * 54} ${y - 28}q13 1 12 11t-12 9`, null, 3)
    }
    shape(g, `M${x} ${y}h${w}v11h${-w}z`, '#a4552f', 3)
    // the doorway he comes in by
    const dw = o.W * 0.115
    shape(g, `M${P.x - 4} ${f}V${floor - 206 * u}H${P.x + dw}V${f}z`, '#2f8791', 3)
    shape(g, `M${P.x - 4} ${f}V${floor - 199 * u}H${P.x + dw - 7 * u}V${f}z`, '#fff3d9', 3)
    fade(g, { x: P.x, y: floor - 110 * u, w: dw - 8 * u, h: 94 * u }, 'rgb(238 150 84 / 0.4)')
  }
  // the fan, whose button broke
  const [fx, fy] = fan
  const r = 27 * u
  const cy = fy - 78 * u
  line(g, [[fx, cy], [fx, fy - 4]], INK, 4.4 * u)
  line(g, [[fx, cy], [fx, fy - 4]], '#dfe6dc', 2.6 * u)
  shape(g, `M${fx - 18 * u} ${fy}Q${fx} ${fy - 11 * u} ${fx + 18 * u} ${fy}z`, '#dfe6dc', 3)
  blob(g, fx, cy, r, r, '#fff8e6', 3.2)
  g.restore()
}
/** Everything that stands in front of people: the counter, drawn over Rute. */
export function paintCounter(g: G, o: Place) {
  const [x, y] = o.counter
  const { P, tall, u } = o
  g.save()
  g.beginPath()
  g.rect(P.x, P.y, P.w, P.h)
  g.clip()
  const r = P.x + P.w + 6
  shape(g, `M${x + 8} ${y + 16}H${r}V${o.H + 8}H${x + 8}z`, '#2f8791', 3)
  g.fillStyle = dots(g, 'rgb(12 40 50 / 0.45)', 8, 0.32)
  g.fillRect(x + 9, y + 24, r, 24 * u)
  const n = tall ? 2 : 3
  const w = (r - x - 8) / n
  for (let i = 0; i < n; i++) {
    shape(g, `M${x + 18 + i * w} ${y + 38}h${w - 22}v${o.H}h${22 - w}z`, null, 2.6)
    shape(g, `M${x + 8 + (i + 0.5) * w - 12} ${y + 50}h24`, null, 5)
  }
  shape(g, `M${x - 4} ${y}H${r}V${y + 24}H${x - 4}z`, '#fff3d9', 3)
  mixDots(g, { x, y: y + 15, w: r - x, h: 8 }, 'rgb(164 85 47 / 0.5)', 7, 0.3)
  if (!tall) {
    // the coffee
    const q = P.x + P.w - 74
    shape(g, `M${q} ${y + 4}v-96h56v18h-34v78z`, '#17303a', 3)
    shape(g, `M${q + 24} ${y + 2}l-3 -44h32l-3 44z`, '#c98a55', 3)
    shape(g, `M${q + 23} ${y - 22}l2 24h24l2 -24z`, '#5a2f1c', 0)
    blob(g, q + 11, y - 78, 4, 4, ROSE, 2)
  }
  g.restore()
}
/** Three blades, seen through their own speed. */
export function drawBlades(g: G, o: Place, a: number) {
  const [fx, fy] = o.fan
  const { u } = o
  const y = fy - 78 * u
  g.save()
  g.beginPath()
  g.rect(o.P.x, o.P.y, o.P.w, o.P.h)
  g.clip()
  g.translate(fx, y)
  g.globalAlpha = 0.85
  for (let i = 0; i < 3; i++) {
    const q = a + (i * Math.PI * 2) / 3
    blob(g, Math.cos(q) * 12 * u, Math.sin(q) * 12 * u, 12.5 * u, 6.5 * u, '#7fc7d6', 0, q + 0.5)
  }
  g.globalAlpha = 1
  g.strokeStyle = INK
  g.lineWidth = 1.5
  g.beginPath()
  for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 8; g.moveTo(Math.cos(q) * 26 * u, Math.sin(q) * 26 * u); g.lineTo(-Math.cos(q) * 26 * u, -Math.sin(q) * 26 * u) }
  g.moveTo(16 * u, 0)
  g.arc(0, 0, 16 * u, 0, 7)
  g.stroke()
  blob(g, 0, 0, 5 * u, 5 * u, ROSE, 2.4)
  g.restore()
}
