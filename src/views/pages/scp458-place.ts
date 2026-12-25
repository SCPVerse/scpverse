// SCP-458: the canteen of Site-17. The wall, the counter with its tubs, the tray and table three.
import { rnd } from './scp458-food'
type G = CanvasRenderingContext2D
const oval = (g: G, c: string, x: number, y: number, a: number, b = a, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill() }
const cache = new Map<string, HTMLCanvasElement>()
const keep = (key: string, w: number, h: number, dpr: number, f: (g: G) => void) => {
  let c = cache.get(key)
  if (!c) {
    c = document.createElement('canvas')
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr)
    const g = c.getContext('2d')!
    g.scale(dpr, dpr); f(g)
    if (cache.size > 6) cache.delete(cache.keys().next().value!)
    cache.set(key, c)
  }
  return c
}
export const forgetWalls = () => cache.clear()

/** Cream tiles that were not all bought on the same day, and one row of basil green. */
export function wall(w: number, h: number, tile: number, green: number, dpr: number) {
  return keep(`w${w}|${h}|${tile}|${green}`, w, h, dpr, (g) => {
    g.fillStyle = '#e2d3b2'; g.fillRect(0, 0, w, h)
    const rows = Math.ceil(h / tile) + 1
    const cols = Math.ceil(w / tile) + 1
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const n = rnd(r * 53 + i * 3)
      const y = h - (r + 1) * tile
      const band = r === green
      g.fillStyle = band ? (i % 2 ? '#3f7d4b' : '#34703f') : n > 0.86 ? '#f8efda' : n > 0.4 ? '#f4e9d0' : '#f1e4c8'
      g.beginPath(); g.roundRect(i * tile + 1, y + 1, tile - 2, tile - 2, 3); g.fill()
      g.fillStyle = 'rgb(255 255 255 / 0.4)'; g.fillRect(i * tile + 4, y + 3, tile - 8, 2)
      if (band && !(i % 2)) { oval(g, '#8fbf6f', (i + 0.5) * tile, y + tile / 2, tile * 0.24, tile * 0.1, -0.7) ; oval(g, '#8fbf6f', (i + 0.62) * tile, y + tile * 0.56, tile * 0.16, tile * 0.07, 0.6) }
    }
    const s = g.createLinearGradient(0, h * 0.55, 0, h); s.addColorStop(0, 'rgb(120 70 20 / 0)'); s.addColorStop(1, 'rgb(120 70 20 / 0.16)'); g.fillStyle = s; g.fillRect(0, 0, w, h)
  })
}

export interface Rail { W: number; H: number; tall: boolean; world: number; lead: number; tail: number; tub: number; gap: number; tubH: number; top: number; rail: number; tray: number; u: number }
export function plan(W: number, H: number): Rail {
  const tall = W < 760 || W < H * 0.9
  const tray = tall ? 122 : 178
  const lead = tall ? 136 : 236
  const tail = tall ? 236 : 440
  const gap = tall ? 7 : 12
  const tub = Math.round(Math.max(tall ? Math.min(150, Math.max(104, W * 0.295)) : Math.min(196, Math.max(150, W * 0.128)), (W - lead - tail) / 9 - gap))
  const top = Math.round(tall ? H * 0.585 : H * 0.54)
  return { W, H, tall, world: Math.max(W, lead + 9 * (tub + gap) + tail), lead, tail, tub, gap, tubH: Math.round(tall ? Math.min(96, H * 0.125) : Math.min(140, H * 0.155)), top, rail: Math.round(tall ? H - Math.max(66, H * 0.105) : H * 0.865), tray, u: tall ? 0.62 : Math.min(1.05, H / 860) }
}

/** What hangs on the wall behind her: ladles, and the employee of the month over the box. A hand's screen has no room for it. */
export function hung(p: Rail, dpr: number, best: [string, string]) {
  return keep(`h${p.world}|${p.H}|${best[1]}`, p.world, p.top, Math.min(dpr, 1.5), (g) => {
    const { top, world } = p
    if (p.tall) return
    // the wall above the box: the employee of the month
    const fx = world - p.tail / 2
    const fh = p.tall ? 104 : 168
    const fw = p.tall ? 128 : 190
    const fy = Math.max(84, top - 372)
    g.fillStyle = 'rgb(90 50 10 / 0.18)'; g.fillRect(fx - fw / 2 + 5, fy + 7, fw, fh)
    g.fillStyle = '#7a3f22'; g.fillRect(fx - fw / 2, fy, fw, fh); g.fillStyle = '#fffaf0'; g.fillRect(fx - fw / 2 + 7, fy + 7, fw - 14, fh - 14)
    g.fillStyle = '#d9e6d2'; const ph = fh - (p.tall ? 58 : 82); g.fillRect(fx - fw / 2 + 16, fy + 14, fw - 32, ph)
    const bw = ph * 0.86
    g.save(); g.translate(fx, fy + 14 + ph * 0.56); g.fillStyle = '#b07c44'; g.fillRect(-bw / 2, bw * 0.12, bw, bw * 0.14); g.fillStyle = '#d3a469'; g.beginPath(); g.moveTo(-bw / 2, bw * 0.12); g.lineTo(-bw * 0.42, -bw * 0.26); g.lineTo(bw * 0.42, -bw * 0.26); g.lineTo(bw / 2, bw * 0.12); g.fill(); g.restore()
    g.fillStyle = '#4b2a16'; g.textAlign = 'center'; g.font = `600 ${p.tall ? 14 : 17}px 'Sofia Sans', sans-serif`; g.fillText(best[0], fx, fy + fh - (p.tall ? 30 : 42), fw - 18); g.font = `800 ${p.tall ? 16 : 21}px 'Sofia Sans', sans-serif`; g.fillText(best[1], fx, fy + fh - (p.tall ? 13 : 19), fw - 18)
    // ladles and strainers on a bar
    const by = top - 248 * p.u
    const x0 = p.tall ? p.W + 40 : 860
    const x1 = fx - fw / 2 - 60
    if (x1 > x0 + 90) {
      g.strokeStyle = '#8d9998'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, by); g.lineTo(x1, by); g.stroke()
      const n = Math.floor((x1 - x0) / (p.tall ? 62 : 92))
      for (let i = 0; i < n; i++) {
        const x = x0 + 30 + i * (p.tall ? 62 : 92)
        const L = (p.tall ? 44 : 72) * (0.8 + 0.4 * rnd(i))
        g.strokeStyle = 'rgb(110 70 20 / 0.16)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 5, by + 6); g.lineTo(x + 5, by + L + 5); g.stroke()
        g.strokeStyle = i % 3 ? '#9aa6a5' : '#7a3f22'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, by); g.lineTo(x, by + L); g.stroke()
        const r = p.tall ? 11 : 17
        if (i % 3 === 0) { g.fillStyle = '#a5633a'; g.beginPath(); g.roundRect(x - r * 0.6, by + L, r * 1.2, r * 2.6, r * 0.5); g.fill() } else { oval(g, '#c3cdca', x, by + L + r, r, r * (i % 3 === 1 ? 1 : 1.25)); oval(g, '#8d9998', x, by + L + r * 1.1, r * 0.7, r * 0.7); if (i % 3 === 2) for (let k = 0; k < 7; k++) oval(g, '#e9efec', x + (rnd(k) - 0.5) * r, by + L + r * 1.1 + (rnd(k + 9) - 0.5) * r, 1.6) }
      }
    }
  })
}
/** Everything of the counter that never moves: the steel and the rail. World coordinates. */
export function counter(p: Rail, dpr: number) {
  return keep(`c${p.world}|${p.H}`, p.world, p.H, Math.min(dpr, 1.5), (g) => {
    const { top, H, world } = p
    // the steel top
    const bot = top + p.tubH + 14
    const s = g.createLinearGradient(0, top - 16, 0, bot); s.addColorStop(0, '#f3f7f3'); s.addColorStop(0.2, '#cdd7d3'); s.addColorStop(1, '#dfe7e2')
    g.fillStyle = s; g.fillRect(0, top - 16, world, bot - top + 16); g.fillStyle = '#fbfdf9'; g.fillRect(0, top - 18, world, 4)
    // its front, with the names, then red panels
    const f = g.createLinearGradient(0, bot, 0, bot + 44); f.addColorStop(0, '#b7c3bf'); f.addColorStop(1, '#a3b0ac'); g.fillStyle = '#fbfdf9'; g.fillRect(0, bot, world, 3); g.fillStyle = f; g.fillRect(0, bot + 3, world, p.tall ? 36 : 44)
    const y = bot + (p.tall ? 39 : 47)
    g.fillStyle = '#b33a28'; g.fillRect(0, y, world, H - y)
    const pw = p.tall ? 150 : 230
    for (let i = 0; i * pw < world; i++) { g.fillStyle = '#c2432f'; g.beginPath(); g.roundRect(i * pw + 7, y + 9, pw - 14, H - y - 26, 8); g.fill(); g.fillStyle = 'rgb(255 220 190 / 0.13)'; g.fillRect(i * pw + 14, y + 14, pw - 28, 3) }
    const d = g.createLinearGradient(0, y, 0, y + 46); d.addColorStop(0, 'rgb(60 10 4 / 0.4)'); d.addColorStop(1, 'rgb(60 10 4 / 0)'); g.fillStyle = d; g.fillRect(0, y, world, 46)
    g.fillStyle = '#6d1f14'; g.fillRect(0, H - 14, world, 14)
    // three steel tubes and their arms
    for (let i = 0; i * pw < world; i++) { g.fillStyle = '#7d8a87'; g.beginPath(); g.moveTo(i * pw - 9, p.rail - 30); g.lineTo(i * pw + 9, p.rail - 30); g.lineTo(i * pw + 14, p.rail + 34); g.lineTo(i * pw - 14, p.rail + 34); g.fill() }
    for (const k of [-16, 4, 26]) { const q = g.createLinearGradient(0, p.rail + k, 0, p.rail + k + 11); q.addColorStop(0, '#8d9998'); q.addColorStop(0.35, '#ffffff'); q.addColorStop(1, '#7d8a87'); g.fillStyle = q; g.fillRect(0, p.rail + k, world, 11) }
  })
}

/** The tray, seen by whoever pushes it. `sway` moves what lies on it a moment later. */
export function tray(g: G, x: number, y: number, w: number, sway: number) {
  const k = w / 178
  g.save()
  g.translate(x, y); g.scale(k, k)
  g.fillStyle = 'rgb(40 8 2 / 0.35)'; g.beginPath(); g.roundRect(-84, -14, 176, 58, 16); g.fill()
  g.fillStyle = '#1f4a2c'; g.beginPath(); g.moveTo(-70, -34); g.lineTo(70, -34); g.quadraticCurveTo(80, -34, 82, -26); g.lineTo(91, 26); g.quadraticCurveTo(92, 40, 80, 40); g.lineTo(-80, 40); g.quadraticCurveTo(-92, 40, -91, 26); g.lineTo(-82, -26); g.quadraticCurveTo(-80, -34, -70, -34); g.fill()
  g.fillStyle = '#2f6b3c'; g.beginPath(); g.moveTo(-70, -34); g.lineTo(70, -34); g.quadraticCurveTo(80, -34, 82, -26); g.lineTo(90, 20); g.quadraticCurveTo(91, 32, 80, 32); g.lineTo(-80, 32); g.quadraticCurveTo(-91, 32, -90, 20); g.lineTo(-82, -26); g.quadraticCurveTo(-80, -34, -70, -34); g.fill()
  g.fillStyle = '#3c8049'; g.beginPath(); g.moveTo(-66, -27); g.lineTo(66, -27); g.lineTo(77, 22); g.lineTo(-77, 22); g.closePath(); g.fill()
  const s = Math.max(-9, Math.min(9, sway))
  // a folded napkin and a fork
  g.save(); g.translate(s + 57, 0); g.rotate(0.05 + s * 0.012); g.fillStyle = 'rgb(16 40 22 / 0.35)'; g.fillRect(-15, -15, 34, 32); g.fillStyle = '#fffaf0'; g.fillRect(-18, -18, 34, 32); g.fillStyle = '#c8452e'; g.fillRect(-18, 6, 34, 3); g.restore()
  g.save(); g.translate(s * 1.3 + 28, 0); g.rotate(-0.06 + s * 0.02); g.strokeStyle = '#dfe7e4'; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 15); g.stroke(); g.lineWidth = 2; g.beginPath(); for (const q of [-4, 0, 4]) { g.moveTo(q, -17); g.lineTo(q, -9) } g.moveTo(-4, -9); g.quadraticCurveTo(0, -2, 4, -9); g.stroke(); g.restore()
  g.restore()
}

/** The end of the counter from close by: steel from edge to edge. */
export function steel(g: G, W: number, y: number, H: number) {
  const s = g.createLinearGradient(0, y, 0, H); s.addColorStop(0, '#f1f5f0'); s.addColorStop(0.12, '#cfd9d4'); s.addColorStop(1, '#b4c1bb')
  g.fillStyle = s; g.fillRect(0, y, W, H - y)
  g.fillStyle = 'rgb(255 255 255 / 0.16)'
  for (let i = 0; i < 16; i++) g.fillRect(0, y + ((H - y) * (i + rnd(i))) / 16, W, 1.500)
  g.fillStyle = '#fbfdf9'; g.fillRect(0, y - 3, W, 5)
}
/** Table three: warm yellow laminate with a steel edge, and what every canteen table has. */
export function table(g: G, W: number, y: number, H: number, tall: boolean) {
  const s = g.createLinearGradient(0, y, 0, H); s.addColorStop(0, '#3f8a55'); s.addColorStop(1, '#2c6b40')
  g.fillStyle = 'rgb(60 30 8 / 0.2)'; g.fillRect(-W, y - 9, W * 3, 9)
  g.fillStyle = s; g.fillRect(-W, y, W * 3, H * 2)
  g.fillStyle = '#dfe8e2'; g.fillRect(-W, y - 1, W * 3, tall ? 3 : 5)
  for (let i = 0; i < 90; i++) oval(g, i % 2 ? 'rgb(255 255 255 / 0.1)' : 'rgb(10 40 20 / 0.13)', (rnd(i) * 1.4 - 0.2) * W, y + 12 + rnd(i + 40) * (H - y), 2 + rnd(i + 7) * 3, 1.5)
}
export function chair(g: G, x: number, y: number, u: number) {
  g.save(); g.translate(x, y); g.scale(u, u)
  g.fillStyle = '#8d2c1e'; g.beginPath(); g.roundRect(-104, 60, 208, 270, 40); g.fill(); g.fillStyle = '#c8452e'; g.beginPath(); g.roundRect(-104, 54, 208, 262, 40); g.fill(); g.fillStyle = '#8d2c1e'; g.beginPath(); g.roundRect(-44, 82, 88, 24, 12); g.fill()
  g.restore()
}
export function plate(g: G, x: number, y: number, r: number, squash: number) { oval(g, 'rgb(8 30 14 / 0.35)', x + r * 0.08, y + r * 0.1, r * 1.03, r * squash * 1.05); oval(g, '#d8d2c0', x, y + r * 0.03, r, r * squash); oval(g, '#fffdf6', x, y, r, r * squash); oval(g, '#ece6d6', x, y, r * 0.68, r * squash * 0.68) }
