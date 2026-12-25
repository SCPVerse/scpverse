// SCP-120: the floor of its building, the pool and the eleven marks around it, seen by somebody looking down at their
// own boots. Sizes come from the window; the light inside is made of plain elements, so that it costs little to move.
import { cup } from './scp120-things'
import { RING } from './scp120-lines'

export interface Geo { W: number; H: number; tall: boolean; cx: number; cy: number; R: number; r: number; bw: number; bh: number; by: number; dial: number; ask: number; shelf: number }
export function geo(W: number, H: number): Geo {
  const tall = W < 900 || W < H * 1.15
  if (tall) {
    const big = Math.min(1.5, Math.max(1, H / 760))
    const shelf = H - 71 - 82 * big
    const ask = shelf - 46
    const bh = 92 * big
    const by = ask - bh - 4
    const top = 157 + (big - 1) * 40
    const R = Math.min((by + 14 - top) / 2, W * 0.385)
    return { W, H, tall, cx: W / 2, cy: by + 14 - R, R, r: R * 0.865, bw: (bh * 60) / 124, bh, by, dial: Math.min(84 * big, W / 2 - (bh * 60) / 124 - 16), ask, shelf }
  }
  const R = Math.min(H * 0.325, W * 0.215)
  const bh = Math.min(200, H * 0.225)
  const cy = 62 + R + 36
  return { W, H, tall, cx: W / 2, cy, R, r: R * 0.865, bw: (bh * 60) / 124, bh, by: Math.min(H - bh - 14, cy + R - 22), dial: Math.min(150, W * 0.1), ask: 0, shelf: 0 }
}
export const COLOUR: Record<string, string> = { blue: '#2f8fe4', white: '#ffffff', black: '#0a0810', yellow: '#fbd12e', brown: '#9b6030', grey: '#a3abb0' }
export const mark = (o: Geo, i: number, out = 0): [number, number] => {
  const a = ((123 + i * 29.4) * Math.PI) / 180
  const q = o.R + (o.tall ? 21 : 30) + out
  return [o.cx + Math.cos(a) * q, o.cy + Math.sin(a) * q]
}
/** `now`: which of the eleven, from 0. `cups`: how many were left at the edge. */
export function floor(o: Geo, now: number, cups: number): string {
  const { W, H, cx, cy, R, r } = o
  const m = o.tall ? 12 : 16
  const discs = RING.map((k, i) => {
    const [x, y] = mark(o, i)
    const f = COLOUR[k]
    const ink = k === 'white' || k === 'yellow' || k === 'grey' ? '#2c2630' : '#fff'
    return `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${m}" fill="${f}" stroke="#7d8179" stroke-width="1.500"/><text x="${x.toFixed(1)}" y="${(y + (o.tall ? 5 : 6)).toFixed(1)}" text-anchor="middle" font-size="${o.tall ? 14.5 : 18}" fill="${ink}">${i + 1}</text></g>`
  }).join('')
  const [px, py] = mark(o, now)
  const pr = m + 5
  const cupAt = [[232, 48], [219, 60], [322, 52]].slice(0, cups).map(([a, d]) => { const t = (a * Math.PI) / 180; const q = R + d * (o.tall ? 1 : 1.5); return cup(cx + Math.cos(t) * q, cy + Math.sin(t) * q, o.tall ? 0.92 : 1.5) }).join('')
  const seam = Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12 + 0.13; return `M${(cx + Math.cos(a) * r * 1.012).toFixed(1)} ${(cy + Math.sin(a) * r * 1.012).toFixed(1)}L${(cx + Math.cos(a) * R * 0.99).toFixed(1)} ${(cy + Math.sin(a) * R * 0.99).toFixed(1)}` }).join('')
  const grid = o.tall ? 130 : 240
  let slabs = ''
  for (let x = cx - Math.ceil(cx / grid) * grid - grid / 2; x < W; x += grid) slabs += `M${x} 0V${H}`
  for (let y = cy % grid; y < H; y += grid) slabs += `M0 ${y}H${W}`
  const mid = (R + r) / 2
  return `<defs>
    <radialGradient id="pdw" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R}"><stop offset="${r / R - 0.03}" stop-color="#c9708f"/><stop offset="${(r / R) * 1.012}" stop-color="#f08fb0"/><stop offset="0.915" stop-color="#ffc9d9"/><stop offset="0.955" stop-color="#fbaec6"/><stop offset="1" stop-color="#d97a9a"/></radialGradient>
    <radialGradient id="pdf" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${Math.max(W, H) * 0.72}"><stop offset="0" stop-color="#d9dbd1"/><stop offset="0.6" stop-color="#c3c6bc"/><stop offset="1" stop-color="#9ea39b"/></radialGradient>
    <radialGradient id="pds" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R * 1.9}"><stop offset="0.5" stop-color="var(--c)"/><stop offset="0.66" stop-color="var(--c)" stop-opacity="0.55"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#pdf)"/><path d="${slabs}" stroke="#a7aba1" stroke-width="2"/><path d="${slabs}" stroke="#e4e6dd" stroke-width="1" transform="translate(1.500 1.500)"/>
  <circle class="pd-shine" cx="${cx}" cy="${cy}" r="${R * 1.9}" fill="url(#pds)"/>
  ${discs}<g class="pd-pin"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${pr}" fill="none" stroke="#5d4410" stroke-width="6"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${pr}" fill="none" stroke="#e6b93c" stroke-width="3.6"/></g>
  <circle cx="${cx + R * 0.02}" cy="${cy + R * 0.045}" r="${R * 1.015}" fill="rgb(52 40 58 / 0.34)"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#pdw)"/><path d="${seam}" stroke="#d97a9a" stroke-width="1.400" opacity="0.55"/>
  <path d="M${cx - mid * 0.94} ${cy - mid * 0.34}A${mid} ${mid} 0 0 1 ${cx - mid * 0.34} ${cy - mid * 0.94}" fill="none" stroke="#fff" stroke-width="${R * 0.026}" stroke-linecap="round" opacity="0.85"/><path d="M${cx + mid * 0.3} ${cy + mid * 0.954}A${mid} ${mid} 0 0 0 ${cx + mid * 0.8} ${cy + mid * 0.6}" fill="none" stroke="#fff" stroke-width="${R * 0.014}" stroke-linecap="round" opacity="0.5"/>
  <path id="pdt" d="M${cx - mid + R * 0.026} ${cy}A${mid - R * 0.026} ${mid - R * 0.026} 0 0 1 ${cx + mid - R * 0.026} ${cy}" fill="none"/><text class="pd-name" font-size="${R * 0.092}"><textPath href="#pdt" startOffset="50%" text-anchor="middle">SCP-120</textPath></text>
  ${cupAt}`
}
