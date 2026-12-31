// SCP-143: how its things are drawn. Flat layers of colour, early light from the right. Everything here is ours.
type G = CanvasRenderingContext2D
export const INK = '#2b2036'
export const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))

const sheet = (w: number, h: number): [HTMLCanvasElement, G] => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')!]
}

// ------------------------------------------------ one tree
/** The sheet is wider than the tree on it, so that no bough is cut. */
export const WIDE = 1.35
const TW = 700, TH = 540
/** Grey limbs that spread low and wide, and blossom in four tones with sky between the masses. */
function tree(seed: number): HTMLCanvasElement {
  const [c, g] = sheet(TW, TH)
  const r = (i: number) => rnd(seed * 131 + i)
  const tips: [number, number, number][] = []
  g.lineCap = 'round'
  const limbs: [number, number, number, number, number, number, number][] = []
  const grow = (x: number, y: number, a: number, len: number, wd: number, n: number, k: number) => {
    const bend = (r(k) - 0.5) * 0.5
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len * 0.86
    limbs.push([x, y, x + Math.cos(a - bend) * len * 0.5, y + Math.sin(a - bend) * len * 0.5, x2, y2, wd])
    if (n < 2) tips.push([x2, y2, n])
    if (!n) return
    const m = n > 2 ? 3 : 2
    for (let i = 0; i < m; i++) {
      const s = m === 3 ? (i - 1) * 0.72 : (i - 0.5) * 0.86
      // the outer boughs level off, as old cherry trees do
      const b = a + s + (r(k * 7 + i) - 0.5) * 0.34
      grow(x2, y2, mix(b, b < -Math.PI / 2 ? -Math.PI + 0.2 : -0.2, 0.18), len * mix(0.66, 0.84, r(k * 3 + i + 9)), wd * 0.6, n - 1, k * 3 + i + 1)
    }
  }
  const base = TW / 2 + (r(1) - 0.5) * 40
  grow(base, TH - 6, -Math.PI / 2 + (r(2) - 0.5) * 0.3, 118, 25, 4, 1)
  const puff = (x: number, y: number, z: number, col: string, k: number, n = 22) => {
    g.fillStyle = col
    g.beginPath()
    for (let i = 0; i < n; i++) {
      const a = r(k * 41 + i) * 6.28, d = Math.sqrt(r(k * 17 + i * 3)) * z
      const q = mix(5, 13, r(k * 5 + i * 7)) * (z / 40)
      const px = x + Math.cos(a) * d * 1.25, py = y + Math.sin(a) * d * 0.72
      g.moveTo(px + q, py)
      g.arc(px, py, q, 0, 6.3)
    }
    g.fill()
  }
  const lim = (f: number, col: string, dx = 0) => {
    g.strokeStyle = col
    for (const l of limbs) { g.lineWidth = Math.max(1.6, l[6] * f); g.beginPath(); g.moveTo(l[0] + dx, l[1]); g.quadraticCurveTo(l[2] + dx, l[3], l[4] + dx, l[5]); g.stroke() }
  }
  tips.forEach((t, i) => i % 2 === 0 && puff(t[0], t[1] + 14, 48, '#cf93a8', i + 300))
  lim(1, '#7f7b8b'); lim(0.62, '#a7a4b0', 2); lim(0.24, '#cfccd3', 5)
  // rings in the bark
  g.strokeStyle = 'rgb(107 102 120 / 0.6)'
  g.lineWidth = 2
  for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(base - 9, TH - 22 - i * 13); g.lineTo(base - 9 + 6 + r(i) * 9, TH - 23 - i * 13); g.stroke() }
  tips.forEach((t, i) => puff(t[0], t[1] + 4, 42, i % 3 ? '#e7aebf' : '#dfa0b4', i + 20))
  tips.forEach((t, i) => i % 5 !== 1 && puff(t[0] + 4, t[1] - 7, 36, '#f5cbd4', i + 90, 20))
  tips.forEach((t, i) => i % 3 !== 1 && puff(t[0] + 10, t[1] - 15, 27, '#fce3e4', i + 160, 15))
  tips.forEach((t, i) => i % 4 === 0 && puff(t[0] + 15, t[1] - 21, 16, '#fff6f1', i + 230, 10))
  return c
}

// ------------------------------------------------ a petal
/** Outline along +x: narrow foot at 0, notch at `l`. */
export function outline(g: G, l: number, w: number) {
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(l * 0.12, -w * 0.34, l * 0.42, -w * 0.62, l * 0.78, -w * 0.45)
  g.quadraticCurveTo(l * 0.95, -w * 0.34, l, -w * 0.13)
  g.quadraticCurveTo(l * 0.955, -w * 0.05, l * 0.925, 0)
  g.quadraticCurveTo(l * 0.955, w * 0.05, l, w * 0.13)
  g.quadraticCurveTo(l * 0.95, w * 0.34, l * 0.78, w * 0.45)
  g.bezierCurveTo(l * 0.42, w * 0.62, l * 0.12, w * 0.34, 0, 0)
  g.closePath()
}
/** A petal large enough to handle: pink glass, a hard white rim, a streak of light. Centre of the petal at 0, 0. */
export function glass(g: G, l: number, w: number, o: { a?: number; hot?: number; seam?: number; rim?: number } = {}) {
  const hot = o.hot ?? 0
  g.save()
  g.translate(-l / 2, 0)
  outline(g, l, w)
  const f = g.createLinearGradient(0, -w / 2, l, w / 2)
  f.addColorStop(0, `rgb(228 142 166 / ${0.86 * (o.a ?? 1)})`)
  f.addColorStop(0.45, `rgb(246 190 204 / ${0.74 * (o.a ?? 1)})`)
  f.addColorStop(1, `rgb(255 232 232 / ${0.7 * (o.a ?? 1)})`)
  g.fillStyle = f
  g.fill()
  g.save()
  g.clip()
  g.lineCap = 'round'
  g.strokeStyle = 'rgb(208 112 142 / 0.32)'
  g.lineWidth = Math.max(0.8, w * 0.016)
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(l * 0.05, 0); g.quadraticCurveTo(l * 0.45, i * w * 0.18, l * 0.86, i * w * 0.15); g.stroke() }
  g.strokeStyle = 'rgb(255 255 255 / 0.8)'
  g.lineWidth = w * 0.075
  g.beginPath(); g.moveTo(l * 0.3, -w * 0.27); g.quadraticCurveTo(l * 0.52, -w * 0.38, l * 0.74, -w * 0.28); g.stroke()
  if (hot) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = heat(hot, 0.92 * ease(hot * 2.4)); g.fillRect(0, -w, l, w * 2) }
  g.restore()
  const seam = o.seam ?? 1
  if (seam > 0) {
    outline(g, l, w)
    g.strokeStyle = `rgb(178 78 112 / ${0.5 * seam})`
    g.lineWidth = Math.max(1, w * 0.03)
    g.stroke()
    // the edge catches the light
    g.beginPath(); g.moveTo(l * 0.12, -w * 0.2); g.bezierCurveTo(l * 0.24, -w * 0.42, l * 0.5, -w * 0.58, l * 0.78, -w * 0.45); g.quadraticCurveTo(l * 0.95, -w * 0.34, l, -w * 0.13)
    g.strokeStyle = `rgb(255 255 255 / ${(o.rim ?? 0.95) * seam})`
    g.lineWidth = Math.max(1.2, w * 0.045)
    g.stroke()
  }
  g.restore()
}
/** Colour of something heated: dull red, orange, yellow, white. */
export function heat(k: number, a = 1): string {
  const s: number[][] = [[92, 26, 34], [186, 48, 30], [240, 118, 40], [255, 204, 106], [255, 250, 232]]
  const i = Math.min(3, Math.floor(clamp(k) * 4)), q = clamp(k) * 4 - i
  return `rgb(${[0, 1, 2].map((j) => Math.round(mix(s[i][j], s[i + 1][j], q))).join(' ')} / ${a})`
}
/** One in the air, small. `t` is how much of its face shows, -1 to 1. */
export function fleck(g: G, x: number, y: number, z: number, a: number, t: number, al: number, shade = '') {
  const f = Math.abs(t)
  g.save()
  g.translate(x, y)
  g.rotate(a)
  if (f < 0.16 && !shade) { g.strokeStyle = `rgb(255 255 255 / ${al})`; g.lineWidth = Math.max(1, z * 0.09); g.beginPath(); g.moveTo(-z / 2, 0); g.lineTo(z / 2, 0); g.stroke() } else {
    g.scale(1, Math.max(0.1, f))
    g.translate(-z / 2, 0)
    outline(g, z, z * 0.86)
    g.fillStyle = shade || (t > 0 ? `rgb(255 240 240 / ${al})` : `rgb(218 116 148 / ${al})`)
    g.fill()
  }
  g.restore()
}

// ------------------------------------------------ the place
export interface Lay { W: number; H: number; top: number; sill: number; oh: number; hor: number; x0: number; x1: number; small: boolean; frame: { x: number; y: number; w: number; h: number }; pl: number; slats: number; gap: number; paper: [number, number, number] }
export function lay(W: number, H: number): Lay {
  const small = W < 721
  const top = small ? 68 : 74
  const sill = H - (small ? (H < 720 ? 252 : 276) : Math.min(250, Math.max(212, H * 0.26)))
  const oh = sill - top
  const x0 = small ? 9 : Math.max(26, W * 0.028)
  const fw = Math.min(W - 32, small ? 420 : 640), fh = small ? 62 : 82
  const slats = small ? 7 : 9
  return { W, H, top, sill, oh, hor: top + oh * 0.45, x0, x1: W - x0, small, frame: { x: (W - fw) / 2, y: sill + (small ? 15 : 20), w: fw, h: fh }, pl: small ? 52 : clamp(W * 0.052, 58, 76), slats, gap: Math.floor(slats / 2), paper: [small ? W - 46 : W * 0.86, top - 2, small ? 118 : Math.min(230, oh * 0.44)] }
}

interface Row { z: number; y: number; k: number; trees: { x: number; v: number; f: number }[]; art: HTMLCanvasElement[] }
export interface Place { back: HTMLCanvasElement; rows: Row[] }
let made: HTMLCanvasElement[] | null = null

export function place(l: Lay, dpr: number): Place {
  made ??= [1, 2, 3, 5].map(tree)
  const { W, top, sill, oh, hor } = l
  const [back, g] = sheet(W * dpr, (sill - top) * dpr)
  g.scale(dpr, dpr)
  g.translate(0, -top)
  const v = (a: string, b: string, y0: number, y1: number, m?: string) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); if (m) q.addColorStop(0.55, m); q.addColorStop(1, b); return q }
  g.fillStyle = v('#a9cfd0', '#fdeadb', top, hor, '#dbe8dd')
  g.fillRect(0, top, W, oh)
  // the sun has just cleared the hills
  const sx = W * 0.7, sy = hor - oh * 0.2
  const q = g.createRadialGradient(sx, sy, 0, sx, sy, oh * 0.62)
  q.addColorStop(0, 'rgb(255 247 224 / 0.95)'); q.addColorStop(0.16, 'rgb(255 241 214 / 0.72)'); q.addColorStop(1, 'rgb(255 238 214 / 0)')
  g.fillStyle = q
  g.fillRect(0, top, W, oh)
  const hill = (y: number, a: number, seed: number, c0: string, c1: string) => {
    g.beginPath(); g.moveTo(0, sill)
    for (let x = 0; x <= W + 12; x += 12) { const t = x / Math.max(W, 700); g.lineTo(x, y - a * (0.5 + 0.34 * Math.sin(t * 4.1 + seed) + 0.2 * Math.sin(t * 9.7 + seed * 2.3) + 0.05 * Math.sin(t * 31 + seed)) - a * 0.8 * Math.pow(Math.abs(x / W - 0.5) * 2, 1.6)) }
    g.lineTo(W, sill); g.closePath(); g.fillStyle = v(c0, c1, y - a * 1.7, y); g.fill()
  }
  hill(hor, oh * 0.17, 1.2, '#a6c6c8', '#dbe5da')
  hill(hor + oh * 0.01, oh * 0.1, 4.4, '#84aeb0', '#c4d8cc')
  hill(hor + oh * 0.02, oh * 0.045, 2.7, '#6b9a97', '#a9c6b4')
  g.fillStyle = v('#b9c9a4', '#55755a', hor, sill, '#8bab7f')
  g.fillRect(0, hor, W, sill - hor)
  // what fell yesterday, lying in drifts
  const vx = W / 2
  for (let i = 0; i < 260; i++) {
    const z = rnd(i * 3 + 1), y = hor + oh * 0.012 + Math.pow(z, 1.7) * oh * 0.53
    const s = mix(0.06, 1, z)
    const x = vx + (rnd(i * 5 + 2) - 0.5) * mix(1.15, 1.5, z) * W
    g.fillStyle = ['rgb(246 200 210 / 0.5)', 'rgb(255 228 230 / 0.46)', 'rgb(224 158 178 / 0.34)'][i % 3]
    g.beginPath(); g.ellipse(x, y, mix(0.05, 0.13, rnd(i)) * W * s + 10, 1.6 + s * oh * 0.014, 0, 0, 7); g.fill()
  }
  for (let i = 0; i < 1500; i++) {
    const z = Math.pow(rnd(i * 7 + 3), 0.7), y = hor + oh * 0.02 + Math.pow(z, 1.7) * oh * 0.53
    const s = mix(1.2, l.small ? 6 : 9, z * z)
    g.fillStyle = ['#ffeef0', '#f3bccb', '#e39fb5', '#fff9f5'][i % 4]
    g.beginPath(); g.ellipse(rnd(i * 11 + 5) * W, y, s, s * 0.42, (rnd(i) - 0.5) * 0.9, 0, 7); g.fill()
  }
  const at: [number, number][] = [[0.02, 0.3], [0.14, 0.38], [0.32, 0.54], [0.56, 0.86], [0.9, 1.42]]
  // a picture taller than it is wide shows fewer trees, not a wall of them
  const tall = W < oh * 1.35
  const rows = at.map(([z, k], n): Row => {
    const y = hor + oh * mix(0.03, 0.31, Math.pow(z, 1.25)), size = oh * k * (tall ? mix(0.92, 0.72, z) : 0.9)
    // an avenue: the nearer the row, the wider the middle it leaves
    const open = (tall ? [0, 0, 0.18, 0.36, 0.5] : [0, 0, 0.13, 0.25, 0.38])[n] * Math.max(W, oh * 0.9)
    const step = size * [0.52, 0.56, 0.7, 0.78, 0.8][n]
    const trees: Row['trees'] = []
    const many = Math.ceil((W / 2 + size * 0.4 - open) / step) + 1
    for (let i = 0; i < many; i++) for (const s of [-1, 1]) {
      const x = vx + s * (open + (n < 2 ? step / 2 : size * 0.2) + i * step) + (rnd(n * 40 + i * 2 + (s + 1)) - 0.5) * step * 0.3
      if (x > -size * 0.5 && x < W + size * 0.5) trees.push({ x, v: (i * 3 + n + (s > 0 ? 1 : 0)) % 4, f: s })
    }
    const w = Math.min(TW, size * WIDE * dpr), hh = (w * TH) / TW
    const art = made!.map((t) => {
      const [c, q2] = sheet(w, hh)
      q2.drawImage(t, 0, 0, w, hh)
      const far = [0.62, 0.46, 0.27, 0.1, 0][n]
      if (far) { q2.globalCompositeOperation = 'source-atop'; q2.fillStyle = `rgb(240 231 222 / ${far})`; q2.fillRect(0, 0, w, hh) }
      return c
    })
    // long soft shadows, falling towards us and to the left
    for (const t of trees) { g.fillStyle = `rgb(96 92 128 / ${mix(0.12, 0.3, z)})`; g.beginPath(); g.ellipse(t.x - size * 0.1, y + size * 0.012, size * 0.42, size * 0.05, -0.03, 0, 7); g.fill() }
    return { z, y, k: size, trees, art }
  })
  return { back, rows }
}

// ------------------------------------------------ what the shelter is made of
/** Planks of a pale wood, with light from above. */
export function wood(g: G, x: number, y: number, w: number, h: number, c: string, seed = 1) {
  g.fillStyle = c
  g.fillRect(x, y, w, h)
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  for (let i = 0; i < h / 5; i++) {
    const yy = y + rnd(seed * 9 + i) * h
    g.strokeStyle = i % 3 ? 'rgb(150 112 78 / 0.13)' : 'rgb(255 250 238 / 0.3)'
    g.lineWidth = 1 + rnd(i + seed) * 1.6
    g.beginPath(); g.moveTo(x, yy)
    for (let q = 1; q <= 6; q++) g.lineTo(x + (w * q) / 6, yy + (rnd(seed + i * 3 + q) - 0.5) * Math.min(7, w * 0.02))
    g.stroke()
  }
  g.restore()
}
/** A slat: petals fused into one sheet, in a grey rim. `mine` is one the visitor made. */
export function slat(w: number, h: number, dpr: number, mine: boolean, seed: number): HTMLCanvasElement {
  const [c, g] = sheet(w * dpr, h * dpr)
  g.scale(dpr, dpr)
  const f = g.createLinearGradient(0, 0, 0, h)
  f.addColorStop(0, mine ? 'rgb(255 208 218 / 0.92)' : 'rgb(250 230 228 / 0.86)')
  f.addColorStop(1, mine ? 'rgb(236 148 174 / 0.88)' : 'rgb(232 196 204 / 0.84)')
  g.fillStyle = f
  g.fillRect(0, 0, w, h)
  const l = h * 1.7
  for (let i = -1; i < w / (l * 0.5); i++) {
    g.save(); g.translate(i * l * 0.5 + rnd(seed + i) * 8, h * (0.5 + (rnd(seed * 3 + i) - 0.5) * 0.2)); g.rotate((rnd(seed * 5 + i) - 0.5) * 0.24)
    outline(g, l, h * 1.05)
    g.fillStyle = i % 2 ? 'rgb(255 255 255 / 0.12)' : `rgb(214 120 150 / ${mine ? 0.13 : 0.07})`
    g.fill()
    g.strokeStyle = 'rgb(255 255 255 / 0.5)'; g.lineWidth = 1.2; g.stroke()
    g.restore()
  }
  g.fillStyle = 'rgb(255 255 255 / 0.75)'; g.fillRect(0, 1, w, 2)
  g.fillStyle = '#a19dab'; g.fillRect(0, h - 5, w, 5)
  g.fillStyle = '#c9c6cf'; g.fillRect(0, h - 5, w, 1.6)
  return c
}
/** The paddle the petal travels on: a flat tongue of the same grey wood, the handle towards the hand. */
export function paddle(g: G, x: number, y: number, z: number, lean: number) {
  g.save()
  g.translate(x, y)
  g.rotate(lean)
  g.fillStyle = 'rgb(43 32 54 / 0.16)'
  g.beginPath(); g.ellipse(4, z * 0.32, z * 0.72, z * 0.3, 0, 0, 7); g.fill()
  g.lineCap = 'round'
  g.strokeStyle = '#7f7b8b'; g.lineWidth = z * 0.2
  g.beginPath(); g.moveTo(z * 0.1, z * 0.3); g.lineTo(z * 0.5, z * 1.7); g.stroke()
  g.strokeStyle = '#b9b6c0'; g.lineWidth = z * 0.13
  g.beginPath(); g.moveTo(z * 0.09, z * 0.3); g.lineTo(z * 0.49, z * 1.68); g.stroke()
  g.fillStyle = '#8b8797'
  g.beginPath(); g.roundRect(-z * 0.68, -z * 0.31, z * 1.36, z * 0.72, z * 0.3); g.fill()
  g.fillStyle = '#c4c1ca'
  g.beginPath(); g.roundRect(-z * 0.68, -z * 0.36, z * 1.36, z * 0.7, z * 0.3); g.fill()
  g.strokeStyle = 'rgb(255 255 255 / 0.5)'; g.lineWidth = 1.4
  g.beginPath(); g.moveTo(-z * 0.4, -z * 0.18); g.quadraticCurveTo(0, -z * 0.24, z * 0.45, -z * 0.16); g.moveTo(-z * 0.5, z * 0.14); g.quadraticCurveTo(0, z * 0.08, z * 0.5, z * 0.15); g.stroke()
  g.restore()
}
/** The forge, seen from in front: clay, charcoal, the seven petals in their mould. h: 0 cold, 1 white. join: 0 seven, 1 one. */
export function forge(g: G, l: Lay, h: number, join: number, puff: number, t: number, calm: boolean, one: HTMLCanvasElement) {
  const { x0, x1, top, sill, oh, W } = l
  const cx = W / 2, w = Math.min(x1 - x0 - 30, oh * 1.5), y = top + oh * 0.52
  const bg = g.createLinearGradient(0, top, 0, sill)
  bg.addColorStop(0, '#2a1d30'); bg.addColorStop(1, '#3b2632')
  g.fillStyle = bg
  g.fillRect(x0, top, x1 - x0, oh)
  // the clay mouth
  const lit = 0.25 + h * 0.75
  const arch = (k: number, up: number, c: string | CanvasGradient) => { const a = w * k, y0 = top + oh * up, r = Math.min(a, oh * 0.62); g.fillStyle = c; g.beginPath(); g.moveTo(cx - a, sill); g.lineTo(cx - a, y0 + r); g.bezierCurveTo(cx - a, y0 + r * 0.3, cx - a * 0.6, y0, cx, y0); g.bezierCurveTo(cx + a * 0.6, y0, cx + a, y0 + r * 0.3, cx + a, y0 + r); g.lineTo(cx + a, sill); g.closePath(); g.fill() }
  arch(0.63, 0.045, '#7b5560'); arch(0.62, 0.065, '#573b4a')
  g.strokeStyle = 'rgb(43 29 48 / 0.5)'; g.lineWidth = 2
  for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) * (Math.PI / 7); g.beginPath(); g.moveTo(cx + Math.cos(a) * w * 0.53, y + Math.sin(a) * oh * 0.36); g.lineTo(cx + Math.cos(a) * w * 0.6, y + Math.sin(a) * oh * 0.43); g.stroke() }
  const m = g.createRadialGradient(cx, y + oh * 0.12, 0, cx, y, w * 0.6)
  m.addColorStop(0, heat(h * 0.86 + 0.06)); m.addColorStop(0.5, heat(h * 0.55)); m.addColorStop(1, '#2a1723')
  arch(0.53, 0.13, m)
  const tm = calm ? 0 : t
  for (let i = 0; i < 15; i++) {
    const back = i % 2, fx = cx + (i - 7) * w * 0.062 + (rnd(i) - 0.5) * w * 0.03
    const fh = oh * (0.16 + 0.2 * lit + puff * 0.08) * (0.72 + 0.28 * Math.sin(tm * 2.6 + i * 2.1)) * (1 - Math.abs(i - 7) * 0.07), fw = w * (0.05 + 0.02 * rnd(i * 5)), by = y + oh * 0.3
    const tip = fx + Math.sin(tm * 1.9 + i * 1.3) * w * 0.022
    const f = g.createLinearGradient(0, by, 0, y - fh)
    f.addColorStop(0, heat(0.5 + h * 0.45, 0.1)); f.addColorStop(0.45, heat(0.36 + h * 0.5, back ? 0.3 : 0.42)); f.addColorStop(1, heat(0.26 + h * 0.4, 0.12))
    g.fillStyle = f
    g.beginPath(); g.moveTo(fx, by); g.bezierCurveTo(fx - fw * 1.9, by - oh * 0.1, fx - fw * 1.1, y - fh * 0.2, tip, y - fh); g.bezierCurveTo(fx + fw * 0.7, y - fh * 0.3, fx + fw * 2, by - oh * 0.12, fx, by); g.fill()
  }
  // charcoal, three deep
  g.save(); g.beginPath(); g.rect(cx - w * 0.53, top, w * 1.06, oh); g.clip()
  for (let i = 0; i < 81; i++) {
    const deep = Math.floor(i / 27), a = ((i % 27) + (deep % 2) * 0.5) / 26
    const px = cx + (a - 0.5) * w * 1.08, py = y + oh * (0.2 + deep * 0.1) + (rnd(i) - 0.5) * oh * 0.05, z = w * mix(0.028, 0.044, rnd(i * 3)) * (1 + deep * 0.16)
    const warm = clamp(1.12 - Math.abs(a - 0.5) * 1.6 - deep * 0.16)
    g.save(); g.translate(px, py); g.rotate((rnd(i * 7) - 0.5) * 1.5)
    g.fillStyle = rnd(i * 5) < 0.42 ? '#33202c' : heat(h * warm * 0.72 + 0.05)
    g.beginPath(); g.roundRect(-z, -z * 0.62, z * 2, z * 1.24, z * 0.34); g.fill()
    g.fillStyle = heat(h * warm * 0.95 + 0.12, 0.55 * warm)
    g.beginPath(); g.roundRect(-z * 0.8, -z * 0.56, z * 1.6, z * 0.26, z * 0.13); g.fill()
    g.restore()
  }
  g.restore()
  // the seven
  const fw = w * 0.86, fh = Math.min(fw * 0.15, oh * 0.17)
  g.fillStyle = '#1f141d'
  g.beginPath(); g.roundRect(cx - fw / 2 - 9, y - fh / 2 - 9, fw + 18, fh + 18, 6); g.fill()
  g.save(); g.beginPath(); g.rect(cx - fw / 2, y - fh / 2, fw, fh); g.clip()
  if (join < 1) {
    if (join > 0) { g.fillStyle = heat(h, ease(join * 2)); g.fillRect(cx - fw / 2, y - fh / 2, fw * ease(join * 1.4), fh) }
    for (let i = 0; i < 7; i++) { const s = seat(i, cx - fw / 2, y, fw, fh); g.save(); g.translate(s[0], s[1]); g.rotate(s[2]); glass(g, s[3], s[4], { hot: h, seam: clamp(1 - (join * 7.4 - i)), rim: 0.7 }); g.restore() }
  } else {
    // one piece, going from white back to pink
    g.drawImage(one, cx - fw / 2, y - fh / 2, fw, fh)
    g.fillStyle = heat(h, ease(h * 1.6)); g.fillRect(cx - fw / 2, y - fh / 2, fw, fh)
  }
  g.restore()
  const gl = g.createRadialGradient(cx, y, 0, cx, y, w * 0.75)
  gl.addColorStop(0, heat(h, 0.34 * h)); gl.addColorStop(1, heat(h, 0))
  g.fillStyle = gl
  g.fillRect(x0, top, x1 - x0, oh)
}
/** Where petal i lies in the frame: x, y, turn, length, width. */
export const seat = (i: number, x: number, yMid: number, w: number, h: number): [number, number, number, number, number] => {
  const l = w / 5.3
  return [x + l * 0.52 + (i * (w - l * 1.04)) / 6, yMid + (i % 2 ? 1 : -1) * h * 0.05, (i % 2 ? 1 : -1) * 0.07, l, h * 0.84]
}
/** Where the petals of yesterday lie: across, and down the strip of ground nearest the shelter. */
const BIG: [number, number][] = [[0.3, 0.2], [0.62, 0.62], [0.1, 0.72], [0.82, 0.26], [0.45, 0.9], [0.18, 0.08], [0.92, 0.86], [0.5, 0.12], [0.28, 0.76], [0.74, 0.98]]
const SMALL: [number, number][] = [[0.26, 0.12], [0.62, 1], [0.12, 0.94], [0.76, 0.16], [0.37, 0.88], [0, 0.04], [0.88, 0.96], [0.51, 0], [1, 0.1]]
export const PETALS = 10
export const spot = (l: Lay, i: number): [number, number] | null => {
  const s = (l.small ? SMALL : BIG)[i]
  return s ? [mix(l.x0 + l.pl * 0.9, l.x1 - l.pl * 0.9, s[0]), mix(l.top + l.oh * (l.small ? 0.71 : 0.79), l.sill - l.pl * (l.small ? 0.68 : 0.46), s[1])] : null
}
