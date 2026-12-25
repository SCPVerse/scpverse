// SCP-1440: the station behind him, the lamp that hides his face, the counter, and what the night does to them.
import { checks, INK, rnd } from './pv1440-things'
import { clamp, lerp, type G } from './pv1440-hand'

export interface Lay {
  kind: 'tall' | 'wide' | 'flat'
  W: number; H: number
  /** Where the counter ends on his side, and the middle of him. */
  edge: number; cx: number
  /** Size of the hands, and of the cards on the table and in your hand. */
  hs: number; cw: number; ch: number; hw: number; hh: number
  col: number[]; ry: number; my: number
  hx: number[]; hy: number
  pot: [number, number]; deck: [number, number]; ps: number
  pileMe: [number, number]; pileHim: [number, number]
  mug: [number, number] | null; his: [number, number] | null
  say: [number, number, number, number]; strip: boolean
  rim: number; pad: number
}
export function layout(W: number, H: number): Lay {
  const pad = W < 720 ? 58 : 62
  if (H < 480 && W > H) {
    const ch = clamp((H - pad) * 0.27, 80, 104), cw = (ch * 2) / 3, cx = clamp(W * 0.31, 200, 330), gap = 10, edge = pad + (H - pad) * 0.2, ry = edge + (H - edge) * 0.42, my = ry + ch * 0.72, hw = clamp((W - cx - cw * 1.5 - gap - 118) / 3 - 12, 62, 96)
    return { kind: 'flat', W, H, edge, cx, hs: 0.5, cw, ch, hw, hh: hw * 1.5, col: [-1, 0, 1].map((i) => cx + i * (cw + gap)), ry, my, hx: [2, 1, 0].map((i) => W - 14 - hw / 2 - i * (hw + 10)), hy: H - hw * 0.75 - 14, pot: [cx + cw * 1.5 + 66, my - 4], deck: [cx + cw * 1.5 + 66, ry - ch * 0.42], ps: 0.72, pileMe: [cx - cw * 1.5 - 52, my + 10], pileHim: [cx - cw * 1.5 - 52, ry - 4], mug: null, his: null, say: [W * 0.52, pad + 4, W * 0.48 - 16, H - hw * 1.5 - 14 - pad - 14], strip: true, rim: pad + 16, pad }
  }
  if (W / H < 0.95) {
    const free = H - pad, cw = clamp(Math.min((W - 14 - 98) / 3 - 8, free * 0.11), 58, 128), ch = cw * 1.5, edge = pad + free * 0.232, hs = clamp(cw / 106, 0.6, 1.15), ry = edge + hs * 100 + ch / 2 + 2, my = ry + ch + 6
    const left = H - (my + ch / 2), hw = clamp(Math.min((W - 34) / 3 - 8, (left - 30) / 1.5), 78, 170), x0 = 14 + cw / 2, end = 14 + cw * 3 + 16
    return { kind: 'tall', W, H, edge, cx: W / 2, hs, cw, ch, hw, hh: hw * 1.5, col: [0, 1, 2].map((i) => x0 + i * (cw + 8)), ry, my, hx: [-1, 0, 1].map((i) => W / 2 + i * (hw + 9)), hy: my + ch / 2 + (left + 6) / 2, pot: [(end + W) / 2, ry + ch * 0.92], deck: [(end + W) / 2, ry - ch * 0.12], ps: clamp(cw / 92, 0.66, 1.1), pileMe: [(end + W) / 2, my + ch * 0.42], pileHim: [(end + W) / 2 + 4, ry - ch * 0.62], mug: null, his: null, say: [12, edge - hs * 158, W - 24, hs * 150], strip: true, rim: edge - hs * 152, pad }
  }
  const free = H - pad, ch = clamp(free * 0.172, 96, 190), cw = (ch * 2) / 3, edge = pad + free * 0.31, hs = ch / 146, cx = clamp(W * 0.555, W - 640 * hs, W * 0.56), gap = cw * 0.3, ry = edge + hs * 104 + ch / 2, my = ry + ch + 6, hw = cw * 1.42, r = cx + cw * 1.5 + gap
  return { kind: 'wide', W, H, edge, cx, hs, cw, ch, hw, hh: hw * 1.5, col: [-1, 0, 1].map((i) => cx + i * (cw + gap)), ry, my, hx: [-1, 0, 1].map((i) => cx + i * (hw + 14)), hy: Math.max(my + ch / 2 + 14 + hw * 0.75, H - hw * 0.72), pot: [cx - cw * 1.5 - gap - 74 * hs, my - ch * 0.02], deck: [r + 112 * hs, ry - ch * 0.12], ps: hs * 1.15, pileMe: [r + 112 * hs, my + ch * 0.66], pileHim: [r + 250 * hs, ry - ch * 0.1], mug: [cx - cw * 1.5 - gap - 190 * hs, my + ch * 0.42], his: [cx - cw * 1.5 - gap - 104 * hs, ry - ch * 0.22], say: [W * 0.045, pad + 12, cx - 225 * hs - W * 0.045, edge - 88 * hs - pad - 12], strip: false, rim: edge - hs * 158, pad }
}

const shine = (g: G, x: number, y: number, r: number, c: string, a: number, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c + Math.round(clamp(a) * 255).toString(16).padStart(2, '0')); q.addColorStop(1, `${c}00`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore() }
export { shine }

const hex = (a: string, b: string, k: number) => { const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), u = p(a), v = p(b); return `rgb(${u.map((q, i) => Math.round(lerp(q, v[i], k))).join()})` }
/** The hall and the platforms. Painted once for each hour. */
export function hall(g: G, l: Lay, dawn: number, fallen: number) {
  const { W, edge } = l, top = 0, h = edge + 6, u = l.hs
  const sky = g.createLinearGradient(0, top, 0, h); sky.addColorStop(0, hex('#191a45', '#6b7fc4', dawn)); sky.addColorStop(0.72, hex('#2c3a7c', '#f0b7a0', dawn)); sky.addColorStop(1, hex('#3f559a', '#ffd9ac', dawn))
  g.fillStyle = sky; g.fillRect(0, 0, W, h)
  // the platforms outside: roof, posts, wet ground with their lamps in it
  const gy = h - 74 * u
  g.fillStyle = hex('#141537', '#4d5a96', dawn); g.fillRect(0, gy, W, h - gy)
  const n = Math.max(3, Math.round(W / (300 * u))), step = W / n
  for (let i = 0; i < n; i++) {
    const x = step * (i + 0.5) + (i % 2 ? 20 : -14) * u
    const down = fallen > 0 && i === 0 ? fallen : 0
    g.save(); g.translate(x, gy - 92 * u); g.rotate(-0.2 * down); g.translate(0, 34 * u * down)
    g.fillStyle = hex('#10122f', '#39457c', dawn); g.beginPath(); g.moveTo(-104 * u, -10 * u); g.lineTo(104 * u, -20 * u); g.lineTo(108 * u, -8 * u); g.lineTo(-104 * u, 4 * u); g.fill(); g.fillRect(-5 * u, -8 * u, 10 * u, 104 * u)
    if (dawn < 0.8) { g.fillStyle = hex('#ffe9a8', '#e9dcc8', dawn); g.fillRect(-52 * u, -4 * u, 38 * u, 5 * u); g.fillRect(24 * u, -9 * u, 38 * u, 5 * u) }
    g.restore()
    if (dawn < 0.9) { const a = (1 - dawn) * (1 - down); shine(g, x - 33 * u, gy - 92 * u, 92 * u, '#ffd98a', 0.34 * a); shine(g, x + 43 * u, gy - 98 * u, 92 * u, '#ffd98a', 0.34 * a); for (const o of [-33, 43]) { g.fillStyle = `rgba(255,217,138,${0.26 * a})`; for (let k = 0; k < 6; k++) g.fillRect(x + (o - 9 + rnd(i * 9 + k + o) * 12) * u, gy + (6 + k * 11) * u, (14 + rnd(k + i) * 12) * u, 3.4 * u) } }
  }
  // the frame of the big window
  g.fillStyle = hex('#0e1030', '#2d3768', dawn)
  const m = Math.max(2, Math.round(W / (360 * u)))
  for (let i = 0; i <= m; i++) { const x = (W * i) / m; g.fillRect(x - 6 * u, 0, 12 * u, h) }
  g.fillRect(0, h - 12 * u, W, 12 * u); g.fillRect(0, l.pad + 6, W, 7 * u)
  g.fillStyle = 'rgba(150,170,240,.22)'; for (let i = 0; i <= m; i++) g.fillRect((W * i) / m + 4 * u, 0, 1.6 * u, h)
  g.save(); g.globalAlpha = 0.07; g.fillStyle = '#cfe0ff'; for (let i = 0; i < m; i++) { const x = (W * i) / m + 40 * u; g.beginPath(); g.moveTo(x + 120 * u, 0); g.lineTo(x + 190 * u, 0); g.lineTo(x + 60 * u, h); g.lineTo(x - 10 * u, h); g.fill() } g.restore()
}

/** An empty stool, on his side. `near` brings it to the counter. */
export function stool(g: G, l: Lay, side: -1 | 1, near: number) {
  const u = l.hs * lerp(0.62, 1.02, near), x = l.cx + side * l.hs * lerp(l.kind === 'wide' ? 330 : 214, l.kind === 'wide' ? 262 : 176, near), y = l.edge - l.hs * lerp(52, 24, near)
  g.save(); g.translate(x, y); g.scale(u, u)
  g.fillStyle = '#7f89a8'; g.fillRect(-8, 10, 16, 160); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(-8, 10, 16, 160)
  g.beginPath(); g.moveTo(-62, -8); g.lineTo(-62, 8); g.bezierCurveTo(-58, 32, 58, 32, 62, 8); g.lineTo(62, -8); g.closePath(); g.fillStyle = '#9b2a3d'; g.fill(); g.lineWidth = 3.4; g.stroke()
  g.beginPath(); g.moveTo(-61, 5); g.bezierCurveTo(-56, 27, 56, 27, 61, 5); g.strokeStyle = '#d5dbe8'; g.lineWidth = 4.4; g.stroke()
  g.beginPath(); g.ellipse(0, -8, 62, 21, 0, 0, 7); g.fillStyle = '#d2475a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke()
  g.beginPath(); g.ellipse(12, -12, 34, 9, 0, 0, 7); g.fillStyle = 'rgba(255,190,180,.45)'; g.fill(); g.beginPath(); g.arc(0, -8, 3.4, 0, 7); g.fillStyle = '#8f2036'; g.fill()
  g.restore()
}

export interface Man { /** 0 not there, 1 sitting. */ here: number; /** Wears your coat. */ coat: boolean; /** -1 no blanket, 0 whole, 1 threads. */ wool: number; /** His stool gave way a little. */ low: number; asleep: number }
export const CLOTH = { old: ['#7a4440', '#a8655a', '#4c2430'], new: ['#2f4a86', '#5874b8', '#1c2c5c'] } as const
/** From the edge of the counter up to where the lamp hides him. */
export function man(g: G, l: Lay, m: Man, breath: number) {
  if (m.here <= 0) return
  const u = l.hs, c = m.coat ? CLOTH.new : CLOTH.old
  g.save(); g.globalAlpha = clamp(m.here * 1.6)
  g.translate(l.cx + (1 - m.here) * 130 * u, l.edge + (1 - m.here) * 40 * u + m.low * 9 * u + m.asleep * 46 * u); g.scale(u, u * (1 + breath * 0.012))
  g.lineJoin = g.lineCap = 'round'
  // head and beard, as far as the shade lets one see
  if (m.asleep < 0.05) {
    g.fillStyle = '#c99570'; g.strokeStyle = INK; g.lineWidth = 3.4
    g.beginPath(); g.moveTo(-26, -196); g.lineTo(-30, -120); g.lineTo(30, -120); g.lineTo(26, -196); g.closePath(); g.fill(); g.stroke()
    g.beginPath(); g.ellipse(0, -186, 44, 46, 0, 0, 7); g.fill(); g.stroke()
  }
  // coat
  const body = new Path2D()
  body.moveTo(-34, -150); body.bezierCurveTo(-70, -140, -128, -134, -148, -96); body.bezierCurveTo(-164, -60, -168, -20, -170, 30); body.lineTo(170, 30); body.bezierCurveTo(168, -20, 164, -60, 148, -96); body.bezierCurveTo(128, -134, 70, -140, 34, -150); body.closePath()
  g.fillStyle = c[0]; g.fill(body); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(body)
  g.save(); g.clip(body)
  g.fillStyle = 'rgba(40,14,44,.3)'; g.beginPath(); g.moveTo(-180, -160); g.lineTo(-104, -160); g.bezierCurveTo(-112, -90, -96, -40, -104, 40); g.lineTo(-180, 40); g.fill(); g.beginPath(); g.moveTo(180, -160); g.lineTo(118, -160); g.bezierCurveTo(118, -90, 108, -40, 114, 40); g.lineTo(180, 40); g.fill()
  shine(g, 0, -150, 150, m.coat ? '#8fb0ff' : '#ffb37a', 0.42)
  g.strokeStyle = c[2]; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 116, -110); g.quadraticCurveTo(s * 96, -50, s * 112, 20); g.moveTo(s * 76, -30); g.quadraticCurveTo(s * 82, 0, s * 74, 30); g.stroke() }
  if (m.coat) { g.fillStyle = '#e8ecd0'; g.fillRect(-180, -44, 360, 17); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(-180, -44, 360, 17) }
  // shirt, scarf, lapels
  g.fillStyle = '#d9c7a2'; g.beginPath(); g.moveTo(-30, -152); g.lineTo(0, -34); g.lineTo(30, -152); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke()
  g.fillStyle = c[1]; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 34, -154); g.lineTo(s * 66, -112); g.lineTo(s * 48, -92); g.lineTo(s * 56, -84); g.lineTo(0, -20); g.lineTo(s * 26, -150); g.closePath(); g.fill(); g.stroke() }
  g.beginPath(); g.moveTo(0, -20); g.lineTo(-3, 40); g.stroke()
  g.fillStyle = m.coat ? '#f0b32c' : '#3a1a2a'; for (const y of [-6, 20]) { g.beginPath(); g.arc(12, y, 5, 0, 7); g.fill(); g.lineWidth = 1.8; g.stroke() }
  g.restore()
  if (m.wool >= 0 && m.wool < 1) wrap(g, m.wool)
  if (m.asleep < 0.05) {
    g.fillStyle = '#b8a7a8'; g.strokeStyle = INK; g.lineWidth = 3.4
    const b = new Path2D(); b.moveTo(-40, -190); b.bezierCurveTo(-46, -148, -30, -126, -17, -112); b.quadraticCurveTo(-11, -106, -8, -114); b.quadraticCurveTo(-3, -96, 3, -99); b.quadraticCurveTo(7, -102, 9, -113); b.quadraticCurveTo(16, -108, 21, -118); b.bezierCurveTo(34, -132, 45, -150, 40, -190); b.closePath()
    g.fillStyle = '#ece4da'; g.fill(b); g.stroke(b)
    g.strokeStyle = '#b3a3a6'; g.lineWidth = 2.4; for (const x of [-24, -12, 1, 13, 25]) { g.beginPath(); g.moveTo(x, -178); g.quadraticCurveTo(x * 1.14, -150, x * 0.6, -122); g.stroke() }
  }
  g.restore()
}
/** The blanket over his shoulders, going thread by thread from the hem up. */
function wrap(g: G, k: number) {
  const low = lerp(34, -138, k), p = new Path2D()
  p.moveTo(-40, -158); p.bezierCurveTo(-96, -152, -150, -136, -164, -92); p.bezierCurveTo(-178, -50, -178, 0, -184, 40); p.lineTo(-62, 40); p.bezierCurveTo(-66, -30, -54, -90, -14, -132); p.lineTo(14, -132); p.bezierCurveTo(54, -90, 66, -30, 62, 40); p.lineTo(184, 40); p.bezierCurveTo(178, 0, 178, -50, 164, -92); p.bezierCurveTo(150, -136, 96, -152, 40, -158); p.closePath()
  g.save(); g.beginPath(); g.moveTo(-220, -190); g.lineTo(220, -190); g.lineTo(220, low); for (let i = 22; i >= 0; i--) g.lineTo(-220 + i * 20, low + (rnd(i + 5) - 0.5) * 26 * Math.min(1, k * 4)); g.closePath(); g.clip()
  g.save(); g.clip(p); checks(g, -200, -170, 400, 230)
  g.fillStyle = 'rgba(50,10,50,.24)'; g.fillRect(-200, -170, 66, 230); g.fillRect(134, -170, 66, 230); g.restore()
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke(p); g.restore()
  if (k > 0.01) { g.lineCap = 'round'; for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, x = s * (66 + rnd(i) * 104), y = low + (rnd(i + 2) - 0.5) * 20, L = 26 + rnd(i + 6) * 64, w = (rnd(i + 11) - 0.5) * 34; for (const [c, t] of [[INK, 4.6], [i % 3 ? '#e2566a' : '#f5d58c', 2.3]] as const) { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w, y + L * 0.35, x - w, y + L * 0.7, x + w * 0.6, y + L); g.stroke() } } }
}
/** He is asleep on his own arms: the top of a head, and white hair. */
export function asleep(g: G, l: Lay, k: number) {
  const u = l.hs
  g.save(); if (k < 1) { g.beginPath(); g.rect(0, l.rim + 9 * u, l.W, l.H); g.clip() } g.translate(l.cx + 6 * u, lerp(l.rim - 14 * u, l.edge + 2 * u, k)); g.scale(u, u); g.rotate(0.1); g.lineJoin = 'round'
  g.beginPath(); g.ellipse(0, 0, 66, 56, 0, 0, 7); g.fillStyle = '#d6a37b'; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke()
  g.beginPath(); g.moveTo(-68, 4); g.bezierCurveTo(-74, -34, -48, -60, -30, -50); g.bezierCurveTo(-40, -20, -46, 14, -34, 46); g.bezierCurveTo(-56, 40, -66, 24, -68, 4); g.closePath(); g.fillStyle = '#ece4da'; g.fill(); g.stroke()
  g.beginPath(); g.moveTo(68, 4); g.bezierCurveTo(74, -34, 48, -60, 30, -50); g.bezierCurveTo(40, -20, 46, 14, 34, 46); g.bezierCurveTo(56, 40, 66, 24, 68, 4); g.closePath(); g.fill(); g.stroke()
  g.strokeStyle = '#b3a3a6'; g.lineWidth = 2.6; for (const s of [-1, 1]) for (const v of [0, 1, 2]) { g.beginPath(); g.moveTo(s * (60 - v * 7), -22 + v * 4); g.quadraticCurveTo(s * (62 - v * 7), 6, s * (50 - v * 6), 32); g.stroke() }
  g.strokeStyle = '#a96a58'; g.lineWidth = 2.4; for (const v of [-10, 0, 10]) { g.beginPath(); g.moveTo(-20, 26 + v); g.quadraticCurveTo(0, 32 + v, 20, 26 + v); g.stroke() }
  shine(g, 8, -18, 34, '#fff0cc', 0.6)
  g.restore()
}
export function lamp(g: G, l: Lay, swing: number, glow: number) {
  const u = l.hs, y = l.rim
  g.save(); g.translate(l.cx, -40); g.rotate(swing); g.translate(0, y + 40); g.scale(u, u); g.lineJoin = 'round'
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -84); g.lineTo(0, -1200); g.stroke()
  const s = new Path2D(); s.moveTo(-20, -88); s.bezierCurveTo(-30, -70, -96, -50, -106, 0); s.quadraticCurveTo(0, 18, 106, 0); s.bezierCurveTo(96, -50, 30, -70, 20, -88); s.closePath()
  const q = g.createLinearGradient(-106, 0, 106, 0); q.addColorStop(0, '#a8261f'); q.addColorStop(0.4, '#ee5a35'); q.addColorStop(0.62, '#ff8a56'); q.addColorStop(1, '#b52f22')
  g.fillStyle = q; g.fill(s); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(s)
  g.beginPath(); g.ellipse(0, 2, 105, 13, 0, 0, 7); g.fillStyle = '#ffe9b0'; g.globalAlpha = 0.45 + 0.55 * glow; g.fill(); g.globalAlpha = 1; g.stroke()
  g.beginPath(); g.moveTo(-68, -34); g.quadraticCurveTo(-46, -58, -20, -70); g.strokeStyle = 'rgba(255,220,190,.7)'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke()
  g.fillStyle = '#d3d8de'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(-17, -104, 34, 20, 5); g.fill(); g.stroke()
  g.restore()
}
/** The line a crack takes: it comes from his side, and goes round where you sit. */
const crackPath = (l: Lay) => {
  const p: [number, number][] = [], n = 30, x0 = l.W * (l.kind === 'tall' ? 0.99 : 0.9), y0 = l.edge, x1 = l.W * (l.kind === 'tall' ? 0.9 : 0.78), y1 = l.H + 10
  for (let i = 0; i <= n; i++) { const t = i / n; p.push([lerp(x0, x1, t) + (rnd(i * 3 + 1) - 0.5) * 34 * l.hs - Math.sin(t * Math.PI) * 26 * l.hs, lerp(y0, y1, t) + (rnd(i + 70) - 0.5) * 10]) }
  return p
}
export function counter(g: G, l: Lay, crack: number, dawn: number) {
  const { W, H, edge, cx } = l, u = l.hs, h = H - edge
  const q = g.createLinearGradient(0, edge, 0, H); q.addColorStop(0, '#2b7a62'); q.addColorStop(0.45, '#3f9a78'); q.addColorStop(1, '#2c7a63'); g.fillStyle = q; g.fillRect(0, edge, W, h)
  for (let i = 0; i < 420; i++) { g.fillStyle = i % 3 ? 'rgba(190,240,205,.16)' : 'rgba(10,50,50,.2)'; g.fillRect(rnd(i) * W, edge + rnd(i + 500) * h, 1 + rnd(i + 9) * 2.4, 1 + rnd(i + 19) * 1.8) }
  g.save(); g.globalCompositeOperation = 'soft-light'; shine(g, cx, edge + h * 0.36, Math.max(W, h) * (l.kind === 'tall' ? 0.72 : 0.46), '#fff3b8', 0.95, 0.72); g.restore()
  shine(g, cx, edge + h * 0.3, 340 * u, '#fff0b0', 0.2, 0.6)
  // rings of other people's coffee, and where elbows have been
  g.lineWidth = 3 * u; for (const [x, y, r, a] of [[0.12, 0.62, 31, 0.24], [0.17, 0.7, 31, 0.15], [0.86, 0.86, 29, 0.2], [0.63, 0.9, 32, 0.1]]) { g.strokeStyle = `rgba(28,50,44,${a})`; g.beginPath(); g.ellipse(x * W, edge + y * h, r * u, r * u * 0.8, 0, 0.3, 6); g.stroke() }
  g.strokeStyle = 'rgba(220,250,225,.17)'; g.lineWidth = 1.3; for (let i = 0; i < 16; i++) { const x = rnd(i + 40) * W, y = edge + rnd(i + 60) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i) - 0.5) * 120 * u, y + (rnd(i + 3) - 0.5) * 34 * u); g.stroke() }
  // the metal edge
  const e = 15 * u; g.fillStyle = '#c4ccd6'; g.fillRect(0, edge - 4 * u, W, e); g.fillStyle = '#f4f7fa'; g.fillRect(0, edge - 2 * u, W, 3 * u); g.fillStyle = '#7c8699'; for (let i = 0; i < 3; i++) g.fillRect(0, edge + (3.4 + i * 2.8) * u, W, 1 * u); g.fillStyle = INK; g.fillRect(0, edge - 6 * u, W, 2.6 * u); g.fillRect(0, edge + e - 4 * u, W, 2.6 * u)
  g.fillStyle = 'rgba(14,40,50,.25)'; g.fillRect(0, edge + e - 1.5 * u, W, 8 * u)
  if (crack > 0) {
    const p = crackPath(l), m = Math.max(1, Math.round(p.length * crack))
    for (const [c, w, dx] of [['rgba(220,255,230,.4)', 3, 2], ['#132f33', 3.4, 0], ['#071b22', 1.6, 0]] as const) {
      g.strokeStyle = c; g.lineWidth = w * u; g.lineJoin = 'miter'; g.beginPath(); p.slice(0, m).forEach(([x, y], i) => (i ? g.lineTo(x + dx, y) : g.moveTo(x + dx, y))); g.stroke()
      p.slice(0, m).forEach(([x, y], i) => { if (i % 4 !== 2) return; g.lineWidth = w * 0.6 * u; g.beginPath(); g.moveTo(x + dx, y); const s = i % 8 === 2 ? 1 : -0.8; g.lineTo(x + dx + s * (14 + rnd(i) * 30) * u, y + (10 + rnd(i + 5) * 16) * u); g.lineTo(x + dx + s * (24 + rnd(i) * 46) * u, y + (12 + rnd(i + 5) * 40) * u); g.stroke() })
    }
  }
  if (dawn > 0) { g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = `rgba(255,205,170,${0.5 * dawn})`; g.fillRect(0, edge, W, h); g.restore() }
}
