// SCP-063, drawn in code. Units: the stage is 800 tall, x runs from the middle of the mirror, and the sink starts at 600.
// Everything that can stop existing is painted on layers of its own; what is alive is not on any of them.
import type { Lang } from '../../i18n'
import { T } from './scp063-lines'

export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export const RIM = 600
export const CUP: Pt = [-182, RIM]
/** On a narrow, tall screen that is past the edge: the cup comes in until all of it, brush and all, is in sight. */
export const setCup = (hw: number) => void (CUP[0] = Math.max(-182, 44 - hw))
export const MIRROR = [-132, 186, 264, 322] as const
export const SAFE = [-16, 396, 112, 96] as const
export const DOOR = [-590, 70, 190, 530] as const
export const TOWEL = [286, 330, 104, 178] as const
export const POT = [150, 524, 72, 76] as const
export const TAP = [-46, 512, 92, 88] as const
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }

// ------------------------------------------------ a day without brushing: everything leans towards the cup
export function warp(px: number, py: number): Pt {
  const dx = px - CUP[0]
  const dy = py - (RIM - 70)
  const d = Math.hypot(dx, dy) || 1
  const f = Math.min(34 * Math.exp(-((d / 250) ** 2)), d * 0.3)
  const s = Math.sin(d / 36) * 0.55
  return [px + (-dx / d) * f * 0.62 + (-dy / d) * f * s, py + (-dy / d) * f * 0.5 + (dx / d) * f * s]
}
export function line(g: G, p: Pt[], close = false) {
  g.beginPath()
  const q = close ? [...p, p[0]] : p
  q.forEach(([ax, ay], i) => {
    if (!i) return g.moveTo(...warp(ax, ay))
    const [bx, by] = q[i - 1]
    const n = Math.max(1, Math.ceil(Math.hypot(ax - bx, ay - by) / 14))
    for (let k = 1; k <= n; k++) g.lineTo(...warp(bx + ((ax - bx) * k) / n, by + ((ay - by) * k) / n))
  })
  if (close) g.closePath()
}
export const shape = (g: G, c: string, p: Pt[]) => { line(g, p, true); g.fillStyle = c; g.fill() }
export const box = (g: G, c: string, a: number, b: number, w: number, h: number) => shape(g, c, [[a, b], [a + w, b], [a + w, b + h], [a, b + h]])
const stroke = (g: G, c: string, w: number, p: Pt[], close = false) => { line(g, p, close); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke() }
const oval = (g: G, c: string, a: number, b: number, rx: number, ry = rx, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(a, b, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, 7); g.fill() }
const path = (g: G, d: string, f: string, s = '', w = 0) => { const p = new Path2D(d); if (f) (g.fillStyle = f), g.fill(p); if (s) (g.strokeStyle = s), (g.lineWidth = w), (g.lineCap = 'round'), (g.lineJoin = 'round'), g.stroke(p) }
const arch = (a: number, b: number, w: number, h: number, r: number): Pt[] => {
  const p: Pt[] = []
  for (const [cx, cy, s] of [[a + r, b + r, 180], [a + w - r, b + r, 270], [a + w - r, b + h - r, 0], [a + r, b + h - r, 90]]) for (let i = 0; i <= 5; i++) { const t = ((s + i * 18) * Math.PI) / 180; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]) }
  return p
}

// ------------------------------------------------ the layers, front to back
/** What stands or hangs in front of the wall. */
export function things(g: G, hw: number) {
  // a pot, and the leaves that had already died
  const [px, py, pw, ph] = POT
  shape(g, '#c26a45', [[px, py + 14], [px + pw, py + 14], [px + pw - 10, py + ph], [px + 10, py + ph]])
  shape(g, '#a95636', [[px + pw - 18, py + 14], [px + pw, py + 14], [px + pw - 10, py + ph], [px + pw - 22, py + ph]])
  shape(g, '#d58059', arch(px - 5, py, pw + 10, 19, 4))
  oval(g, '#5a3a2a', px + pw / 2, py + 3, pw / 2 - 4, 5)
  path(g, `M${px + 8} ${py + 2}q-24 6 -30 34q26 -4 30 -34z`, '#b98a4a')
  path(g, `M${px + 7} ${py + 4}q-14 10 -26 30`, '', '#8f6530', 1.6)
  path(g, `M${px + pw - 4} ${py + 1}q18 12 12 38q-18 -12 -12 -38z`, '#a87a3e')
  // the tap leans too
  const m = ['#8fa0a3', '#cfdadb', '#eef4f3']
  for (const [i, w] of [[0, 17], [1, 12], [2, 3.5]] as const) stroke(g, m[i], w, [[0, 598], [0, 552], [-3, 534], [-14, 524], [-26, 528], [-30, 545]])
  for (const s of [-1, 1]) {
    stroke(g, m[0], 9, [[s * 34, 598], [s * 34, 572]])
    stroke(g, m[1], 10, [[s * 34 - 11, 570], [s * 34 + 11, 570]])
  }
  // the cup
  const [cx] = CUP
  shape(g, 'rgb(222 236 238 / 0.9)', [[cx - 27, RIM - 82], [cx + 27, RIM - 82], [cx + 22, RIM], [cx - 22, RIM]])
  shape(g, '#a9c3c8', [[cx - 27, RIM - 82], [cx + 27, RIM - 82], [cx + 26, RIM - 75], [cx - 26, RIM - 75]])
  stroke(g, '#ffffff', 4, [[cx - 14, RIM - 62], [cx - 12, RIM - 14]])
  // further along, where there is room for it
  if (hw > 300) {
    const [tx, ty, tw, th] = TOWEL
    stroke(g, '#8fa0a3', 9, [[tx - 12, ty], [tx + tw + 12, ty]])
    shape(g, '#d9694f', [[tx, ty - 5], [tx + tw, ty - 5], [tx + tw - 3, ty + th], [tx + 4, ty + th - 5]])
    for (const k of [0.72, 0.8]) stroke(g, '#f3d9c4', 6, [[tx + 4, ty + th * k], [tx + tw - 4, ty + th * k + 2]])
    shape(g, 'rgb(90 26 16 / 0.2)', [[tx + tw * 0.56, ty - 5], [tx + tw * 0.7, ty - 5], [tx + tw * 0.66, ty + th], [tx + tw * 0.6, ty + th]])
  }
}

function sheet(g: G, L: Lang) {
  // the sheet where he signs for it, one tick a day, and the last one missing
  g.save()
  g.translate(500, 214)
  g.rotate(0.03)
  g.fillStyle = 'rgb(30 60 60 / 0.18)'
  g.fillRect(-60, 6, 128, 176)
  g.fillStyle = '#fbf8ea'
  g.fillRect(-64, 0, 128, 176)
  g.fillStyle = '#d9694f'
  g.fillRect(-20, -6, 40, 13)
  g.fillStyle = '#1f3f77'
  g.textAlign = 'center'
  g.font = "800 19px 'Archivo', sans-serif"
  g.fillText(T.sheet[0][L], 0, 34)
  g.font = "500 16px 'Sofia Sans', sans-serif"
  g.fillText(T.sheet[1][L], 0, 53)
  for (let i = 0; i < 12; i++) {
    const [a, b] = [-42 + (i % 4) * 28, 76 + Math.floor(i / 4) * 30]
    g.strokeStyle = '#9db0c4'
    g.lineWidth = 1.6
    g.strokeRect(a - 10, b - 10, 20, 20)
    if (i < 11) path(g, `M${a - 6} ${b}l5 6l9 -13`, '', '#1f3f77', 3)
  }
  g.restore()
}

/** Tiles, the mirror, the door, the stencil. `patch`: where last night's holes were filled. */
export function front(g: G, hw: number, L: Lang, patch: Pt[]) {
  g.fillStyle = '#d3e2d6'
  g.fillRect(-hw - 4, -4, hw * 2 + 8, RIM + 8)
  const s = 61
  for (let r = 0; r < 10; r++)
    for (let c = Math.floor(-hw / s) - 1; c * s < hw; c++) {
      const [a, b] = [c * s + 2 - 30, r * s - 10 + 2]
      const n = rnd(r * 57 + c)
      const near = Math.hypot(a + 28 - CUP[0], b + 28 - RIM + 40)
      const top = r < 2 ? '#e7efe2' : ['#9fc7b6', '#a7cdbc', '#99c1b1', '#a3cab6'][Math.floor(n * 4)]
      const cut = near < 200 ? (1 - near / 200) * 24 * n + 4 : 0
      // the nearest ones are already losing their corners
      shape(g, top, [[a + cut, b], [a + s - 4, b], [a + s - 4, b + s - 4 - cut * 0.8], [a + s - 4 - cut, b + s - 4], [a, b + s - 4], [a, b + cut * 0.7]])
      stroke(g, r < 2 ? 'rgb(255 255 255 / 0.9)' : 'rgb(255 255 255 / 0.32)', 2, [[a + cut + 4, b + 4], [a + s - 10, b + 4]])
    }
  box(g, '#6f9f8f', -hw - 60, 2 * s - 14, hw * 2 + 120, 9)
  if (hw > 380) {
    const [a, b, w, h] = DOOR
    box(g, '#e9e4d2', a - 16, b - 16, w + 32, h + 24)
    box(g, '#c9bfa2', a - 4, b - 4, w + 8, h + 10)
    // it does not close and it does not open
    shape(g, '#d9b98c', [[a + 3, b + 9], [a + w - 1, b - 2], [a + w - 11, b + h * 0.5], [a + w + 1, b + h], [a + 10, b + h], [a - 1, b + h * 0.4]])
    for (const [k, q] of [[0.09, 0.34], [0.52, 0.38]]) { box(g, '#c39f6e', a + 26, b + h * k, w - 56, h * q); box(g, '#d2b081', a + 34, b + h * k + 9, w - 72, h * q - 16) }
    oval(g, '#8a6b3e', a + w - 27, b + h * 0.49, 10); oval(g, '#e8cf94', a + w - 29, b + h * 0.485, 7)
  }
  if (hw > 590) sheet(g, L)
  // the mirror
  const [mx, my, mw, mh] = MIRROR
  shape(g, 'rgb(40 80 76 / 0.22)', arch(mx - 6, my + 6, mw + 24, mh + 18, 26))
  shape(g, '#f6f4e8', arch(mx - 14, my - 14, mw + 28, mh + 28, 28))
  shape(g, '#b9c9c2', arch(mx - 3, my - 3, mw + 6, mh + 6, 18))
  line(g, arch(mx, my, mw, mh, 16), true)
  const q = g.createLinearGradient(mx, my, mx + mw, my + mh)
  q.addColorStop(0, '#d9ecee'); q.addColorStop(0.5, '#b9d6db'); q.addColorStop(1, '#93b9c3')
  g.fillStyle = q
  g.fill()
  g.save()
  g.clip()
  for (const [a, w] of [[-60, 44], [6, 16]]) shape(g, 'rgb(255 255 255 / 0.42)', [[a, my - 10], [a + w, my - 10], [a + w - 150, my + mh + 10], [a - 150, my + mh + 10]])
  g.restore()
  // the plaster of last night has the shape of every stroke
  if (patch.length) {
    for (const [c, r, dy] of [['#b7b2a0', 11.5, 2], ['#eeeade', 10.5, 0]] as const) { g.fillStyle = c; g.beginPath(); for (const [a, b] of patch) { g.moveTo(a + r, b + dy); g.arc(a, b + dy, r, 0, 7) } g.fill() }
    g.strokeStyle = 'rgb(160 152 132 / 0.35)'
    g.lineWidth = 1.5
    g.beginPath()
    patch.forEach(([a, b], i) => { if (i % 5 === 0) g.moveTo(a - 9, b + 2), g.quadraticCurveTo(a, b - 4, a + 9, b) })
    g.stroke()
  }
  // the stencil on the tiles, sagging with them
  const t = T.h[L]
  g.fillStyle = '#1f3f77'
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  let z = 46
  const set = (n: number) => (g.font = `800 ${n}px 'Big Shoulders Stencil', 'Archivo', sans-serif`)
  set(z)
  const room = Math.min(hw * 2 - 44, 620)
  z = Math.min(46, (z * room) / g.measureText(t).width)
  set(z)
  let at = -g.measureText(t).width / 2
  for (const ch of t) {
    const w = g.measureText(ch).width
    const [a, b] = warp(at + w / 2, 156)
    g.fillText(ch, a, b)
    at += w
  }
}

const bricks = (g: G, hw: number, mortar: string, tones: string[], w: number, h: number, seed: number) => {
  g.fillStyle = mortar
  g.fillRect(-hw - 4, -4, hw * 2 + 8, RIM + 8)
  for (let r = 0; r * h < RIM + h; r++)
    for (let c = Math.floor(-hw / w) - 1; c * w < hw + w; c++) {
      const n = rnd(r * 91 + c * 7 + seed)
      box(g, tones[Math.floor(n * tones.length)], c * w + (r % 2 ? w / 2 : 0) + 2, r * h + 2, w - 4.5, h - 4.5)
    }
}
/** Behind the tiles: brick, and the inside of his cabinet. */
export function inside(g: G, hw: number) {
  bricks(g, hw, '#dccbb0', ['#bf6f4e', '#c97a57', '#b56546', '#cc8260'], 66, 29, 3)
  if (hw > 380) { const [a, b, w, h] = DOOR; box(g, '#b98f5c', a, b, w, h); for (let i = 1; i < 5; i++) stroke(g, '#a07946', 2.4, [[a + (w * i) / 5, b], [a + (w * i) / 5 + 5, b + h]]) }
  const [mx, my, mw, mh] = MIRROR
  box(g, '#8fa7a4', mx + 1, my + 2, mw - 2, mh - 4)
  box(g, '#e4ebe4', mx + 9, my + 10, mw - 18, mh - 20)
  box(g, '#cdd9d2', mx + 9, my + 10, mw - 18, 18)
  for (const y of [288, 388]) { box(g, '#8fa7a4', mx + 4, y + 7, mw - 8, 4); box(g, '#fbfdf8', mx + 4, y, mw - 8, 8) }
  // bottles
  box(g, '#7a4b2c', -112, 236, 30, 52); box(g, '#7a4b2c', -103, 222, 12, 16); box(g, '#f3ead0', -112, 250, 30, 22); box(g, '#23201c', -105, 216, 16, 9)
  box(g, '#5f94b8', -70, 246, 38, 42); box(g, '#e9f3f6', -70, 256, 38, 18); box(g, '#3d6d8f', -74, 238, 46, 10)
  shape(g, '#f8f6ee', arch(-18, 232, 46, 56, 8)); oval(g, '#ffffff', 5, 234, 21, 12); oval(g, '#e8efe9', 14, 230, 10, 7)
  box(g, '#e2b84a', 48, 254, 58, 34); box(g, '#fdf4d4', 54, 260, 46, 12)
  // what he shaves with
  shape(g, '#efe2bd', [[-104, 348], [-78, 348], [-82, 326], [-100, 326]]); box(g, '#8c2f2a', -102, 348, 22, 40); oval(g, '#efe2bd', -91, 328, 15, 13)
  stroke(g, '#97a6a8', 7, [[-50, 387], [-50, 336]]); box(g, '#c8d3d4', -66, 326, 32, 12)
  shape(g, '#d88f9a', arch(-10, 356, 58, 32, 6)); box(g, '#f7dfe2', -2, 364, 42, 10)
  // the safe
  const [sx, sy, sw, sh] = SAFE
  box(g, '#3e4a4d', sx, sy, sw, sh); box(g, '#5f6f72', sx + 5, sy + 5, sw - 10, sh - 10); stroke(g, '#849598', 2, arch(sx + 11, sy + 11, sw - 22, sh - 22, 5), true)
  oval(g, '#2a3335', sx + 40, sy + 49, 21); oval(g, '#d6dedd', sx + 40, sy + 49, 17); oval(g, '#5f6f72', sx + 40, sy + 49, 8)
  for (let i = 0; i < 12; i++) { const t = (i * Math.PI) / 6; stroke(g, '#2a3335', 1.6, [[sx + 40 + Math.cos(t) * 12.500, sy + 49 + Math.sin(t) * 12.5], [sx + 40 + Math.cos(t) * 16, sy + 49 + Math.sin(t) * 16]]) }
  stroke(g, '#d6dedd', 8, [[sx + 84, sy + 34], [sx + 84, sy + 66]])
  // cotton buds and a comb beside it
  box(g, '#dfeef0', -104, 440, 44, 52); for (let i = 0; i < 6; i++) { stroke(g, '#c6b48c', 2, [[-98 + i * 6.5, 460], [-99 + i * 7, 432]]); oval(g, '#ffffff', -99 + i * 7, 430, 3.6, 5) }
}
/** The last of it: older brick, the board at the back, and what a safe is for. The door has nothing left here. */
export function deep(g: G, hw: number) {
  bricks(g, hw, '#a98f78', ['#8f4d3a', '#9a5843', '#854533'], 74, 33, 40)
  const [mx, my, mw, mh] = MIRROR
  box(g, '#d8b27c', mx + 1, my + 2, mw - 2, mh - 4)
  for (let i = 1; i < 4; i++) stroke(g, '#b58d57', 2.6, [[mx + (mw * i) / 4, my + 3], [mx + (mw * i) / 4 + 3, my + mh - 4]])
  for (const [a, b] of [[-108, 214], [106, 214], [-108, 478]]) oval(g, '#7d6138', a, b, 4)
  const [sx, sy, sw, sh] = SAFE
  box(g, '#20282a', sx, sy, sw, sh); box(g, '#2f3a3d', sx + 8, sy + 8, sw - 16, sh - 16); box(g, '#3d4a4d', sx + 8, sy + sh - 20, sw - 16, 12)
  shape(g, '#f1ece0', [[sx + 26, sy + 44], [sx + 36, sy + 38], [sx + 78, sy + 38], [sx + 88, sy + 44], [sx + 90, sy + 82], [sx + 24, sy + 82]])
  const c = ['#d9694f', '#e2b84a', '#5f94b8', '#6faa7c', '#c96c9b']
  for (let i = 0; i < 9; i++) { const [a, b] = [sx + 35 + (i % 4) * 14 + (i > 3 ? 5 : 0), sy + 40 - Math.floor(i / 4) * 10]; path(g, `M${a - 11} ${b - 4}l6 4l-6 5zM${a + 11} ${b - 4}l-6 4l6 5z`, c[i % 5]); oval(g, c[i % 5], a, b, 7, 5.6) }
  if (hw > 380) { const [a, b, w, h] = DOOR; g.clearRect(a - 2, b - 2, w + 4, h + 6) }
}
/** The other side: a bedroom with the lamp on. */
export function bedroom(g: G, hw: number) {
  const q = g.createLinearGradient(0, 0, 0, RIM)
  q.addColorStop(0, '#e39a55'); q.addColorStop(1, '#f1ba74')
  g.fillStyle = q
  g.fillRect(-hw - 4, -4, hw * 2 + 8, RIM + 8)
  g.fillStyle = 'rgb(176 92 44 / 0.2)'
  for (let a = Math.floor(-hw / 44) * 44; a < hw; a += 44) g.fillRect(a, 0, 15, RIM)
  // a lamp on each side, so there is one behind every hole
  for (const a of [-300, 180, 520]) {
    const l = g.createRadialGradient(a, 300, 10, a, 300, 230)
    l.addColorStop(0, 'rgb(255 244 196 / 0.95)'); l.addColorStop(1, 'rgb(255 236 170 / 0)')
    g.fillStyle = l
    g.fillRect(a - 230, 70, 460, 460)
    path(g, `M${a - 26} 262h52l20 62h-92z`, '#fff2c6')
    g.fillStyle = '#8f4f2a'
    g.fillRect(a - 4, 324, 8, 120)
  }
  g.fillStyle = '#7c4424'
  g.fillRect(-hw - 4, 444, hw * 2 + 8, 14)
  g.fillStyle = '#9c5a33'
  g.fillRect(-hw - 4, 458, hw * 2 + 8, RIM - 450)
  for (const a of [-60, 380]) { g.fillStyle = '#7c4424'; g.fillRect(a - 52, 120, 104, 84); g.fillStyle = '#2f4f77'; g.fillRect(a - 44, 128, 88, 68); oval(g, '#f8ecc0', a + 16, 150, 11) }
}

/** The sink. It is never brushed: below the rim there is only his voice. */
export function sink(g: G, hw: number, h: number) {
  const w = hw + 10
  g.fillStyle = '#fbfcf7'
  g.fillRect(-w, RIM, w * 2, 26)
  g.fillStyle = '#b9cbc6'
  g.fillRect(-w, RIM + 26, w * 2, 6)
  const q = g.createLinearGradient(0, RIM + 30, 0, h)
  q.addColorStop(0, '#dfe8e3'); q.addColorStop(0.25, '#f1f5ef'); q.addColorStop(1, '#d5e0db')
  g.fillStyle = q
  g.fillRect(-w, RIM + 31, w * 2, h - RIM)
  // fine dust round the cup
  for (let i = 0; i < 70; i++) { const a = CUP[0] + (rnd(i) - 0.5) * (rnd(i + 90) * 190); oval(g, ['#8fb5a6', '#a9bdb2', '#c9d6cc'][i % 3], a, RIM + 1 + rnd(i + 200) * 9, 1 + rnd(i + 300) * 2.6, 0.9 + rnd(i + 400) * 1.2) }
  path(g, `M${CUP[0] - 46} ${RIM + 6}q22 -9 46 -9t50 9z`, '#a9c4b6')
}

/** What holds a plant up when the pot is gone. */
export function roots(g: G) {
  const [px, py, pw, ph] = POT
  const c = px + pw / 2
  path(g, `M${c - 27} ${py + 12}q27 -9 54 0q2 34 -9 54q-18 10 -36 0q-11 -20 -9 -54z`, '#6d4a34')
  for (let i = 0; i < 15; i++) { const a = c - 25 + i * 3.6; path(g, `M${a} ${py + 13}q${(rnd(i) - 0.5) * 22} 22 ${(c - a) * 0.3 + (rnd(i + 9) - 0.5) * 16} ${42 + rnd(i + 5) * 24}`, '', i % 3 ? '#e6d3ad' : '#c9b184', 1.9) }
  oval(g, 'rgb(30 50 46 / 0.25)', c, py + ph - 1, 30, 4)
}
const leaf = (a: number, b: number, r: number, l: number, f: string, d: string) => `<g transform="translate(${a} ${b}) rotate(${r})"><path d="M0 0C${l * 0.34} ${-l * 0.36} ${l * 0.8} ${-l * 0.22} ${l} 0C${l * 0.8} ${l * 0.24} ${l * 0.34} ${l * 0.34} 0 0z" fill="${f}"/><path d="M2 0H${l * 0.86}" stroke="${d}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
export const plantSvg = () => `<svg class="tb-plant" viewBox="-60 -170 120 180" aria-hidden="true"><g class="tb-leaves"><path d="M0 6Q-4 -40 -14 -86M0 6Q8 -30 22 -70M0 6Q-14 -14 -30 -34" stroke="#2c6a47" stroke-width="4" fill="none" stroke-linecap="round"/>${leaf(-13, -82, -112, 66, '#3f8f5c', '#256241')}${leaf(-10, -62, -158, 46, '#4ea06b', '#2c6a47')}${leaf(20, -68, -62, 62, '#4ea06b', '#2c6a47')}${leaf(14, -46, -18, 42, '#3f8f5c', '#256241')}${leaf(-28, -32, -170, 32, '#69b67f', '#357a52')}${leaf(-4, -24, -78, 42, '#69b67f', '#357a52')}</g></svg>`

// ------------------------------------------------ the brush
export const BRUSH_UP = 205
const tufts = () => { let s = ''; for (let i = 0; i < 9; i++) for (const k of [-1, 1]) s += `<path d="M0 ${-37 + i * 9.2}h${k * (22 + (i % 2) * 1.5)}" stroke="${i % 2 ? '#ffffff' : '#7fb2d8'}" stroke-width="8.4" stroke-linecap="round"/>`; return s }
export const brushSvg = () => `<svg class="tb-brush" viewBox="-40 -70 80 290" aria-hidden="true"><g class="tb-b">
  <path d="M0 -37V37" stroke="#e9f4fa" stroke-width="40" stroke-linecap="round"/>${tufts()}
  <path d="M-13 -34Q-13 -49 0 -49Q13 -49 13 -34V30Q13 44 7 54Q5 60 6 78Q7 92 11 104Q14 116 14 130V188Q14 205 0 205Q-14 205 -14 188V130Q-14 116 -11 104Q-7 92 -6 78Q-5 60 -7 54Q-13 44 -13 30z" fill="#a9d0ea"/>
  <path d="M-9 -34Q-9 -44 -2 -45V32Q-2 46 -5 54Q-9 44 -9 30zM-9.500 130V188Q-9.500 197 -4 200V122Q-8 122 -9.500 130z" fill="#d3e9f6"/>
  <path d="M11 104Q14 116 14 130V188Q14 205 0 205Q8 200 8 188V128Q8 114 11 104z" fill="#7fb0d2"/>
  <text transform="translate(4.6 119) rotate(90)" font-family="'Sofia Sans Extra Condensed', sans-serif" font-weight="700" font-size="12.500" fill="#1f3f77" textLength="74">The World’s Best</text>
</g></svg>`

// ------------------------------------------------ the doctor, face only. Units from the middle of his face
export interface Face { look: number; up: number; lid: number; talk: number; smile: number; /** Where his sleeve ends, once he has the brush. */ arm: Pt | null }
export const MOUTH = { y: 70, rx: 60, ry: 31 }
const mouthPath = (o: number, k = 1) => { const { y, rx, ry } = MOUTH; const a = rx * k; const b = ry * o; return `M${-a} ${y - 9 * o}Q${-a * 0.5} ${y - b * 0.8} 0 ${y - b * 0.7}Q${a * 0.5} ${y - b * 0.8} ${a} ${y - 9 * o}Q${a * 0.8} ${y + b * 1.05} 0 ${y + b * 1.1}Q${-a * 0.8} ${y + b * 1.05} ${-a} ${y - 9 * o}z` }
export const mouthClip = () => new Path2D(mouthPath(1))
export function face(g: G, f: Face) {
  // the robe is out of the brush's reach, further down
  path(g, 'M-190 330Q-180 190 -78 168L0 214L78 168Q180 190 190 330z', '#3f6f8c')
  path(g, 'M-78 168L-40 330H40L78 168L46 150H-46z', '#f4efe2')
  path(g, 'M-86 164Q-60 210 -34 330M86 164Q60 210 34 330', '', '#2e566e', 15)
  path(g, 'M-44 92V168Q0 204 44 168V92z', '#c98d68')
  for (const s of [-1, 1]) { oval(g, '#d79a73', s * 95, 0, 17, 27); oval(g, '#b97a57', s * 97, 2, 8, 15) }
  path(g, 'M-92 -20Q-98 -132 0 -134Q98 -132 92 -20Q94 46 66 92Q38 128 0 129Q-38 128 -66 92Q-94 46 -92 -20z', '#e6ae86')
  path(g, 'M92 -20Q94 46 66 92Q38 128 0 129Q50 104 62 50Q74 10 70 -50Q84 -60 92 -20z', '#d79a73')
  oval(g, 'rgb(255 236 214 / 0.55)', -26, -92, 34, 20, -0.4)
  // his own hair, what there is of it
  for (const s of [-1, 1]) path(g, `M${s * 97} 4Q${s * 108} -44 ${s * 90} -74Q${s * 78} -58 ${s * 82} -14z`, '#c9c6bd')
  oval(g, 'rgb(214 112 88 / 0.34)', -56, 34, 21, 15); oval(g, 'rgb(214 112 88 / 0.34)', 56, 34, 21, 15)
  // eyes
  for (const s of [-1, 1]) {
    oval(g, '#fffaf0', s * 35, -18, 17, 13)
    oval(g, '#4a3426', s * 35 + f.look * 7, -18 + f.up * 5, 8.2); oval(g, '#17100c', s * 35 + f.look * 7.5, -18 + f.up * 5, 4.4); oval(g, '#ffffff', s * 35 + f.look * 7 - 3, -21 + f.up * 5, 2.2)
    if (f.lid > 0) { g.save(); g.beginPath(); g.ellipse(s * 35, -18, 18, 14, 0, 0, 7); g.clip(); g.fillStyle = '#d99f78'; g.fillRect(s * 35 - 20, -34, 40, 32 * f.lid); g.restore() }
    path(g, `M${s * 35 - 17} -20Q${s * 35} -${34 - f.lid * 14} ${s * 35 + 17} -20`, '', '#8f5b3d', 2.6)
    path(g, `M${s * 14} ${-46 - f.smile * 5}Q${s * 36} ${-60 - f.smile * 6} ${s * 60} ${-44 - f.smile * 3}Q${s * 36} ${-50 - f.smile * 6} ${s * 14} ${-46 - f.smile * 5}z`, '#b5b0a4', '#b5b0a4', 5)
  }
  path(g, 'M-7 -14Q-13 14 -17 24Q-10 36 0 34Q10 36 17 24Q13 14 7 -14z', '#dfa279'); path(g, 'M-16 26Q-8 34 0 32Q8 34 16 26', '', '#b97a57', 3); oval(g, 'rgb(255 236 214 / 0.7)', -3, 17, 5, 6)
  // mouth
  const o = Math.max(f.smile, f.talk * 0.42)
  if (o > 0.04) {
    path(g, mouthPath(o, f.smile > 0.3 ? 0.62 + f.smile * 0.38 : 0.5), '#6d2226')
    if (f.smile > 0.3) {
      const cl = new Path2D(mouthPath(f.smile, 0.62 + f.smile * 0.38))
      g.save(); g.clip(cl)
      teeth(g, '#ffffff', '#cfdce4')
      g.restore()
      g.strokeStyle = '#c0705e'; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(cl)
    }
  } else path(g, 'M-26 68Q0 75 26 68', '', '#a35a48', 4)
  // the moustache, all his
  const u = f.smile * -5
  path(g, `M0 ${38 + u}Q-22 ${32 + u} -46 ${46 + u}Q-60 ${56 + u} -72 ${50 + u}Q-60 ${70 + u} -34 ${66 + u}Q-10 ${64 + u} 0 ${55 + u}Q10 ${64 + u} 34 ${66 + u}Q60 ${70 + u} 72 ${50 + u}Q60 ${56 + u} 46 ${46 + u}Q22 ${32 + u} 0 ${38 + u}z`, '#a9a498')
  if (f.arm) { const [a, b] = f.arm; const q = Math.sign(a) || 1; path(g, `M${q * 40} 330Q${q * 74} 200 ${a} ${b}`, '', '#2e566e', 60); path(g, `M${q * 40} 330Q${q * 74} 198 ${a} ${b}`, '', '#3f6f8c', 52); path(g, `M${a - q * 8} ${b + 20}L${a} ${b}`, '', '#f4efe2', 47); path(g, `M${a - q * 2} ${b + 5}L${a + q * 4} ${b - 14}`, '', '#c98d68', 38) }
  for (let i = -5; i <= 5; i++) if (i) path(g, `M${i * 6} ${43 + u + Math.abs(i)}q${i * 1.4} 8 ${i * 2.6} 14`, '', '#87827a', 2)
}
function teeth(g: G, c: string, gap: string) {
  const { y } = MOUTH
  for (let i = -4; i < 4; i++) { g.fillStyle = c; g.beginPath(); g.roundRect(i * 14.5 + 0.8, y - 26, 13, 27 - Math.abs(i + 0.5) * 1.6, 4); g.roundRect(i * 13 + 0.8, y + 8, 11.6, 25, 4); g.fill() }
  g.fillStyle = gap
  g.fillRect(-58, y - 27, 116, 3)
}
/** Two coats: years of coffee, and what the coffee left under it. */
export function film(g: G) { g.save(); g.clip(mouthClip()); teeth(g, '#ecd9a0', '#dcc588'); g.restore() }
export function stain(g: G) {
  g.save(); g.clip(mouthClip())
  const { y } = MOUTH
  for (let i = -4; i < 4; i++) {
    g.fillStyle = ['#b98a45', '#c39650', '#ad7c39'][(i + 9) % 3]
    g.beginPath(); g.roundRect(i * 14.5 + 0.8, y - 26, 13, 27 - Math.abs(i + 0.5) * 1.6, 4); g.roundRect(i * 13 + 0.8, y + 8, 11.6, 25, 4); g.fill()
    oval(g, '#7c5222', i * 14.5 + 7, y - 21, 6, 4.500); oval(g, '#7c5222', i * 13 + 6, y + 27, 5, 4); oval(g, 'rgb(236 206 140 / 0.5)', i * 14.5 + 6, y - 6, 3, 4)
  }
  g.restore()
}
export const DEAD = ['foam', 'glasses', 'wig'] as const
export type Dead = (typeof DEAD)[number]
/** What is on his face and was never alive. */
export const dead: Record<Dead, (g: G) => void> = {
  foam: (g) => {
    path(g, 'M-90 14Q-84 34 -70 40Q-78 58 -60 76Q-40 104 0 106Q40 104 60 76Q78 58 70 40Q84 34 90 14Q98 60 70 98Q42 136 0 138Q-42 136 -70 98Q-98 60 -90 14z', '#ffffff')
    for (let i = 0; i < 17; i++) { const t = Math.PI * (0.02 + i * 0.06); const [a, b] = [Math.cos(t) * 80, 28 + Math.sin(t) * 94]; oval(g, i % 2 ? '#ffffff' : '#eef4f4', a, b, 17 + rnd(i) * 5, 15 + rnd(i + 4) * 4) }
    for (let i = 0; i < 9; i++) { const t = Math.PI * (0.1 + i * 0.1); path(g, `M${Math.cos(t) * 82 - 8} ${30 + Math.sin(t) * 92}q8 -8 16 0`, '', '#cfdde0', 2.6) }
  },
  glasses: (g) => {
    for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * 36 - 27, -39, 54, 43, 14); g.fillStyle = 'rgb(214 236 242 / 0.34)'; g.fill(); g.strokeStyle = '#2b2a33'; g.lineWidth = 5.5; g.stroke(); path(g, `M${s * 62} -24L${s * 94} -16`, '', '#2b2a33', 5.5); path(g, `M${s * 36 - 14} -30l-6 18`, '', 'rgb(255 255 255 / 0.8)', 4) }
    path(g, 'M-10 -22Q0 -29 10 -22', '', '#2b2a33', 5.5)
  },
  wig: (g) => {
    path(g, 'M-95 -56Q-108 -120 -62 -152Q-10 -182 50 -160Q104 -138 96 -58Q84 -76 78 -96Q40 -84 -4 -104Q-34 -84 -72 -92Q-84 -78 -95 -56z', '#5b3420')
    for (let i = 0; i < 9; i++) path(g, `M${-78 + i * 19} ${-98 - Math.sin(i * 0.4) * 10}Q${-58 + i * 17} ${-152} ${-22 + i * 11} -160`, '', i % 2 ? '#7a4a2e' : '#472716', 4)
  },
}
/** His arm over the edge of the hole, once he has the brush back. The handle goes between the two halves. */
export const armSvg = (part: 'back' | 'front') => `<svg class="tb-arm is-${part}" viewBox="-150 -80 220 210" aria-hidden="true">${
  part === 'back'
    ? '<path d="M-26 -30Q-28 -52 0 -54Q36 -54 36 -8Q36 30 10 38Q-22 38 -26 8z" fill="#c98d68"/>'
    : [0, 1, 2, 3].map((i) => `<rect x="${-26 + i}" y="${-46 + i * 20}" width="${50 - i * 3}" height="19" rx="9" fill="#e6ae86" stroke="#b97a57" stroke-width="2"/>`).join('') + '<path d="M22 -34Q40 -30 36 2Q30 18 18 10Q24 -12 14 -26z" fill="#e6ae86" stroke="#b97a57" stroke-width="2" stroke-linejoin="round"/>'
}</svg>`
/** The front of the cup, over the handle while the brush stands in it. */
export const cupSvg = () => `<svg class="tb-glass" viewBox="0 0 10 10" aria-hidden="true">${cupPaths()}</svg>`
export const cupPaths = () => {
  const q = (p: Pt[]) => 'M' + p.map(([a, b]) => warp(a, b).map((v) => v.toFixed(1)).join(' ')).join('L')
  const [c] = CUP
  return `<path d="${q([[c - 27, RIM - 82], [c, RIM - 82], [c + 27, RIM - 82], [c + 25, RIM - 41], [c + 22, RIM], [c, RIM], [c - 22, RIM], [c - 25, RIM - 41]])}z" fill="rgb(214 232 235 / 0.72)"/><path d="${q([[c - 27, RIM - 80], [c, RIM - 80], [c + 27, RIM - 80]])}" stroke="#a9c3c8" stroke-width="5" fill="none"/><path d="${q([[c - 14, RIM - 62], [c - 13, RIM - 38], [c - 12, RIM - 14]])}" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`
}
