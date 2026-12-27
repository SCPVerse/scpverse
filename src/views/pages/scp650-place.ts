// The room of SCP-650 and the desk that faces the other way. All of it is one strip painted once, as long as a whole
// turn: the room, the wall with the door, the desk, the wall with the three chairs, and the room again.
import type { Lang } from '../../i18n'
import { T } from './scp650-lines'
import type { Pt } from './scp650-figure'

type G = CanvasRenderingContext2D
export interface Spot { x: number; y: number; k: number }
export interface Lay {
  W: number; H: number; tall: boolean
  /** Half a turn, in pixels. */
  D: number
  /** Eye level, and where the far wall meets the floor in the middle of it. */
  hz: number; base: number
  stand: Spot; near: Spot; peek: Spot; table: Spot; chair: Spot; corner: Spot; behind: Spot; hand: Spot
  desk: { edge: number; y: number; k: number; hip: number; w: number }
  paper: { x: number; y: number; w: number; h: number; on: boolean }
}
export function lay(W: number, H: number): Lay {
  const tall = W < 820 || W < H
  const D = Math.max(W * 1.25, 470)
  const hz = H * 0.4
  const base = H * (tall ? 0.6 : 0.64)
  const k = tall ? Math.min((H * 0.43) / 167, (W * 0.84) / 167) : Math.min((H * 0.5) / 167, 3.4)
  const y = H * (tall ? 0.7 : 0.82)
  const c = D * 0.25
  const near = tall ? Math.min(W * 0.0096, H * 0.0072) : H * 0.0078
  // bent over, it is shorter and wider, so it can be nearer
  const over = tall ? Math.min(W * 0.0137, H * 0.0125) : Math.min(H * 0.0148, W * 0.0137)
  const dk = tall ? Math.min((H * 0.5) / 215, (W * 0.8) / 190) : (H * 0.58) / 215
  const by = H * (tall ? 0.688 : 0.8)
  return {
    W, H, tall, D, hz, base,
    stand: { x: tall ? W * 0.03 : 0, y, k },
    near: { x: 0, y: H * (tall ? 0.17 : 0.13) + 162 * over, k: over },
    peek: { x: W * (tall ? 0.3 : 0.24), y: H * (tall ? 0.27 : 0.2) + 172 * near, k: near },
    table: { x: tall ? -W * 0.04 : -W * 0.02, y: base + (y - base) * 0.42 - (tall ? 62 : 66) * k * 0.72, k: k * (tall ? 0.76 : 0.8) },
    chair: { x: tall ? W * 0.27 : W * 0.255, y: base + (y - base) * 0.66, k: k * 0.86 },
    corner: { x: -c + (tall ? 6 : 14), y: base + (base - hz) * 0.02, k: k * (tall ? 0.72 : 0.74) },
    behind: { x: tall ? W * 0.285 : Math.min(W * 0.13, 210), y: y - (y - base) * 0.34, k: k * 0.4 },
    hand: { x: tall ? -W * 0.27 : -Math.min(W * 0.14, 210), y: H * (tall ? 0.725 : 0.88), k: dk * (tall ? 0.62 : 0.6) },
    desk: { edge: H * (tall ? 0.55 : 0.63), y: by, k: dk, hip: by - 98 * dk, w: tall ? W * 0.62 : Math.min(W * 0.5, H * 0.95) },
    paper: tall ? { x: 0, y: 0, w: 0, h: 0, on: false } : { x: Math.min(W * 0.27, 400), y: H * 0.82, w: Math.min(W * 0.24, 330), h: H * 0.17, on: true },
  }
}
const C = { wall: '#f2a897', side: '#e08d80', ceil: '#ffe9d6', floor: '#6f2f45', floor2: '#7d3850', rug: '#ffd37a', rug2: '#f1b04e', skirt: '#fff1de', green: '#1f7a6c', green2: '#155e54', wood: '#a7553a', wood2: '#8a412d', ink: '#2c1524' }

const pic = (g: G, c: string, f: () => void) => { g.fillStyle = c; g.beginPath(); f(); g.fill() }
const oval = (g: G, c: string, x: number, y: number, a: number, b: number, r = 0) => pic(g, c, () => g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7))
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r: number | number[] = 0) => pic(g, c, () => g.roundRect(x, y, w, h, r))
const line = (g: G, c: string, w: number, p: Pt[]) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke() }

/** Paints the strip. x = 0 is the middle of the room; the canvas starts at the corner to its left. `more`: only the things,
    for what hangs over the two ends of the strip. */
export function strip(g: G, l: Lay, L: Lang, more = false) {
  const { D, H, hz, base, tall } = l
  const at = (th: number) => Math.cos(th * Math.PI)
  const wallY = (x: number) => { const t = x / D; const c = Math.round(t * 2) / 2; return hz + (base - hz) * at(t - c) }
  const topY = (x: number) => { const t = x / D; const c = Math.round(t * 2) / 2; return hz - H * 0.47 * at(t - c) }
  const x0 = -D * 0.25
  const run = (f: (x: number) => number, up: boolean) => { g.moveTo(x0 - 2, up ? -2 : H + 2); g.lineTo(x0 - 2, f(x0)); for (let i = 0; i <= 240; i++) g.lineTo(x0 + (2 * D * i) / 240, f(x0 + (2 * D * i) / 240)); g.lineTo(x0 + 2 * D + 2, f(x0)); g.lineTo(x0 + 2 * D + 2, up ? -2 : H + 2); g.closePath() }
  const warm = (x: number, y: number, r: number, a: number) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgb(255 236 190 / ${a})`); q.addColorStop(0.55, `rgb(255 226 180 / ${a * 0.4})`); q.addColorStop(1, 'rgb(255 226 180 / 0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2) }
  if (!more) {
  // four walls, the ones at the sides a little further from the lamp
  for (let i = 0; i < 4; i++) box(g, i % 2 ? C.side : C.wall, x0 + (i * D) / 2 - (i ? 0 : 2), 0, D / 2 + 3, H)
  // a tall stripe of paint, so that the wall has a hand in it
  g.save()
  g.beginPath()
  g.moveTo(x0 - 2, wallY(x0))
  g.lineTo(x0 - 2, hz + (wallY(x0) - hz) * 0.42)
  for (let i = 0; i <= 240; i++) { const x = x0 + (2 * D * i) / 240; g.lineTo(x, hz + (wallY(x) - hz) * 0.42) }
  g.lineTo(x0 + 2 * D + 2, hz + (wallY(x0) - hz) * 0.42)
  g.lineTo(x0 + 2 * D + 2, wallY(x0))
  for (let i = 240; i >= 0; i--) { const x = x0 + (2 * D * i) / 240; g.lineTo(x, wallY(x)) }
  g.closePath()
  g.fillStyle = 'rgb(176 66 82 / 0.32)'
  g.fill()
  g.restore()
  for (let i = 0; i < 5; i++) { const x = x0 + (i * D) / 2; const q = g.createLinearGradient(x - D * 0.07, 0, x + D * 0.07, 0); q.addColorStop(0, 'rgb(120 30 60 / 0)'); q.addColorStop(0.5, 'rgb(120 30 60 / 0.2)'); q.addColorStop(1, 'rgb(120 30 60 / 0)'); g.fillStyle = q; g.fillRect(x - D * 0.07, 0, D * 0.14, H) }
  pic(g, C.ceil, () => run(topY, true))
  pic(g, C.floor, () => run(wallY, false))
  // boards, following the bend of the walls
  g.lineWidth = Math.max(1, H * 0.0022)
  g.strokeStyle = 'rgb(255 190 170 / 0.13)'
  for (const m of [1.16, 1.4, 1.75, 2.3]) { g.beginPath(); for (let i = 0; i <= 160; i++) { const x = x0 + (2 * D * i) / 160; g.lineTo(x, hz + (wallY(x) - hz) * m) } g.stroke() }
  g.strokeStyle = C.skirt
  g.lineWidth = H * 0.014
  g.beginPath()
  for (let i = 0; i <= 240; i++) { const x = x0 + (2 * D * i) / 240; g.lineTo(x, wallY(x) - H * 0.006) }
  g.stroke()
  }

  // ---- the room: a rug, a table, an armchair and its lamp
  const s = l.stand
  const rw = tall ? l.W * 0.47 : Math.min(l.W * 0.3, H * 0.52)
  const rh = (s.y - base) * 0.62
  oval(g, 'rgb(40 12 28 / 0.32)', 0, s.y + rh * 0.08, rw * 1.02, rh * 1.04)
  oval(g, C.rug2, 0, s.y, rw, rh)
  oval(g, C.rug, 0, s.y, rw * 0.9, rh * 0.88)
  g.strokeStyle = '#e8743f'
  g.lineWidth = H * 0.007
  g.beginPath()
  g.ellipse(0, s.y, rw * 0.74, rh * 0.7, 0, 0, 7)
  g.stroke()
  const t = l.table
  const tw = 104 * t.k
  const tl = 60 * t.k
  oval(g, 'rgb(40 12 28 / 0.34)', t.x, t.y + tl, tw * 1.02, tl * 0.2)
  for (const q of [-1, 1]) line(g, C.wood2, t.k * 6, [[t.x + q * tw * 0.8, t.y + 4 * t.k], [t.x + q * tw * 0.88, t.y + tl]])
  for (const q of [-1, 1]) line(g, '#74331f', t.k * 5, [[t.x + q * tw * 0.66, t.y + 4 * t.k], [t.x + q * tw * 0.7, t.y + tl * 0.84]])
  box(g, C.wood2, t.x - tw * 0.9, t.y + 5 * t.k, tw * 1.8, 10 * t.k, 2 * t.k)
  box(g, C.wood, t.x - tw, t.y - 1 * t.k, tw * 2, 8 * t.k, 4 * t.k)
  box(g, '#c9704c', t.x - tw, t.y - 1 * t.k, tw * 2, 2.6 * t.k, 3 * t.k)
  const c = l.chair
  const u = c.k
  const lx = c.x + (tall ? 25 : 62) * u
  // the lamp stands behind the armchair: it is the light everything here is drawn by
  warm(lx, c.y - 158 * u, 150 * u, 0.8)
  line(g, '#fff1de', 3.4 * u, [[lx, c.y - 6 * u], [lx, c.y - 150 * u]])
  pic(g, '#fff7e2', () => { g.moveTo(lx - 15 * u, c.y - 176 * u); g.lineTo(lx + 15 * u, c.y - 176 * u); g.lineTo(lx + 29 * u, c.y - 140 * u); g.lineTo(lx - 29 * u, c.y - 140 * u) })
  box(g, '#ffcf6b', lx - 29 * u, c.y - 143 * u, 58 * u, 4 * u, 2 * u)
  oval(g, 'rgb(40 12 28 / 0.4)', c.x, c.y, 47 * u, 8 * u)
  for (const q of [-1, 1]) line(g, '#5c2718', 5 * u, [[c.x + q * 31 * u, c.y - 12 * u], [c.x + q * 34 * u, c.y - 1 * u]])
  box(g, C.green2, c.x - 34 * u, c.y - 104 * u, 68 * u, 88 * u, [24 * u, 24 * u, 6 * u, 6 * u])
  box(g, C.green, c.x - 28 * u, c.y - 98 * u, 56 * u, 62 * u, [19 * u, 19 * u, 6 * u, 6 * u])
  box(g, '#2c9a87', c.x - 31 * u, c.y - 45 * u, 62 * u, 17 * u, 7 * u)
  for (const q of [-1, 1]) box(g, C.green2, c.x + q * 36 * u - 8 * u, c.y - 60 * u, 16 * u, 48 * u, 8 * u)
  for (const q of [-1, 1]) box(g, '#2c9a87', c.x + q * 36 * u - 8 * u, c.y - 60 * u, 16 * u, 11 * u, 7 * u)

  // ---- the door, half a turn away from the chairs
  const m = D * 0.5
  const dh = H * 0.5
  const dw = dh * 0.47
  const dy = wallY(m) - H * 0.002
  box(g, C.skirt, m - dw * 0.58, dy - dh * 1.05, dw * 1.16, dh * 1.05, [dw * 0.05, dw * 0.05, 0, 0])
  box(g, '#23506b', m - dw / 2, dy - dh, dw, dh)
  box(g, '#2d6382', m - dw * 0.36, dy - dh * 0.92, dw * 0.72, dh * 0.3, 6)
  box(g, '#2d6382', m - dw * 0.36, dy - dh * 0.5, dw * 0.72, dh * 0.38, 6)
  box(g, '#ffd9a0', m - dw * 0.15, dy - dh * 0.85, dw * 0.3, dh * 0.16, 5)
  box(g, '#ffcf6b', m + dw * 0.3, dy - dh * 0.5, dw * 0.09, dh * 0.1, 3)
  oval(g, '#fff1de', m + dw * 0.345, dy - dh * 0.44, dw * 0.055, dw * 0.055)

  // ---- three chairs for three watchers, and nobody in them. Two have a jacket on the back
  const n = D * 1.5
  const cu = H * 0.0022
  for (let i = -1; i < 2; i++) {
    const x = n + i * Math.min(D * 0.145, 78 * cu)
    const y = wallY(x) + H * 0.045
    oval(g, 'rgb(40 12 28 / 0.32)', x, y, 26 * cu, 5 * cu)
    for (const q of [-1, 1]) line(g, '#5c2718', 4 * cu, [[x + q * 17 * cu, y - 38 * cu], [x + q * 20 * cu, y]])
    line(g, '#fff1de', 4 * cu, [[x - 17 * cu, y - 40 * cu], [x - 17 * cu, y - 88 * cu], [x + 17 * cu, y - 88 * cu], [x + 17 * cu, y - 40 * cu]])
    box(g, '#fff1de', x - 19 * cu, y - 92 * cu, 38 * cu, 22 * cu, 8 * cu)
    box(g, '#ffcf6b', x - 22 * cu, y - 44 * cu, 44 * cu, 9 * cu, 4 * cu)
    if (i < 1) {
      const j = i ? '#23506b' : '#1f7a6c'
      pic(g, j, () => { g.moveTo(x - 20 * cu, y - 94 * cu); g.quadraticCurveTo(x, y - 101 * cu, x + 20 * cu, y - 94 * cu); g.lineTo(x + 27 * cu, y - 48 * cu); g.lineTo(x + 18 * cu, y - 46 * cu); g.lineTo(x + 17 * cu, y - 30 * cu); g.lineTo(x - 17 * cu, y - 30 * cu); g.lineTo(x - 18 * cu, y - 46 * cu); g.lineTo(x - 27 * cu, y - 48 * cu) })
      line(g, 'rgb(255 255 255 / 0.28)', 1.6 * cu, [[x, y - 90 * cu], [x, y - 32 * cu]])
    } else box(g, '#e8743f', x - 15 * cu, y - 50 * cu, 30 * cu, 6 * cu, 3 * cu)
  }

  // over the chairs, the only rule that matters here
  const pw = Math.min(D * 0.2, H * 0.36)
  const py = hz - H * 0.17
  box(g, '#fff7e6', n - pw / 2, py, pw, pw * 0.3, 6)
  g.fillStyle = '#a3253f'
  g.textAlign = 'center'
  let fs = pw * 0.17
  g.font = `800 ${fs}px 'Sofia Sans', sans-serif`
  const wide = g.measureText(T.rule[L]).width
  if (wide > pw * 0.86) (fs *= (pw * 0.86) / wide), (g.font = `800 ${fs}px 'Sofia Sans', sans-serif`)
  g.fillText(T.rule[L], n, py + pw * 0.15 + fs * 0.34)

  // ---- the desk
  const d = l.desk
  const e = d.edge
  const deep = H - e
  pic(g, C.wood2, () => { g.moveTo(D - d.w, e); g.lineTo(D + d.w, e); g.lineTo(D + d.w * 1.24, e + deep + 4); g.lineTo(D - d.w * 1.24, e + deep + 4) })
  pic(g, '#c1694a', () => { g.moveTo(D - d.w * 0.985, e + 4); g.lineTo(D + d.w * 0.985, e + 4); g.lineTo(D + d.w * 1.22, e + deep + 4); g.lineTo(D - d.w * 1.22, e + deep + 4) })
  g.save()
  g.clip()
  for (let i = 0; i < 5; i++) line(g, 'rgb(122 52 34 / 0.24)', H * 0.003, [[D - d.w * 1.3, e + deep * (0.16 + i * 0.2)], [D - d.w * 0.2, e + deep * (0.15 + i * 0.205)], [D + d.w * 1.3, e + deep * (0.17 + i * 0.195)]])
  const q = g.createLinearGradient(0, e, 0, H)
  q.addColorStop(0, 'rgb(70 18 34 / 0.34)')
  q.addColorStop(0.3, 'rgb(70 18 34 / 0)')
  g.fillStyle = q
  g.fillRect(D - d.w * 1.3, e, d.w * 2.6, deep)
  g.restore()
  // the radio Rui talks through
  const ru = tall ? H * 0.00125 : H * 0.0016
  const rx = tall ? D + l.W * 0.36 : D + d.w * 0.82
  const ry = e + (tall ? 30 : 60) * ru
  oval(g, 'rgb(60 14 28 / 0.35)', rx, ry, 44 * ru, 8 * ru)
  line(g, C.ink, 3.4 * ru, [[rx + 24 * ru, ry - 80 * ru], [rx + 36 * ru, ry - 142 * ru]])
  box(g, '#23506b', rx - 38 * ru, ry - 86 * ru, 76 * ru, 86 * ru, 10 * ru)
  box(g, '#2d6382', rx - 32 * ru, ry - 80 * ru, 64 * ru, 40 * ru, 7 * ru)
  for (let i = 0; i < 4; i++) box(g, '#163a50', rx - 25 * ru, ry - (73 - i * 8.6) * ru, 50 * ru, 4 * ru, 2 * ru)
  oval(g, '#ffcf6b', rx - 18 * ru, ry - 20 * ru, 9 * ru, 9 * ru)
  oval(g, '#e8743f', rx + 16 * ru, ry - 20 * ru, 6 * ru, 6 * ru)
  if (l.paper.on) {
    const p = l.paper
    g.save()
    g.translate(D + p.x, p.y)
    g.rotate(-0.05)
    box(g, 'rgb(60 14 28 / 0.3)', -p.w / 2 + 5, -p.h / 2 + 8, p.w, p.h, 4)
    box(g, '#fff9ea', -p.w / 2, -p.h / 2, p.w, p.h, 4)
    g.restore()
    line(g, '#1f7a6c', H * 0.01, [[D + p.x + p.w * 0.57, p.y + p.h * 0.36], [D + p.x + p.w * 0.66, p.y - p.h * 0.26]])
  }
  // the foot of the doll and the rod that holds it
  oval(g, 'rgb(60 14 28 / 0.34)', D + 8, d.y + 9 * d.k, 47 * d.k, 9 * d.k)
  oval(g, '#8a4b2c', D, d.y + 5 * d.k, 44 * d.k, 9 * d.k)
  oval(g, '#d9975a', D, d.y, 44 * d.k, 9 * d.k)
  line(g, '#b7a9a6', 2.6 * d.k, [[D, d.y], [D, d.hip]])
}
