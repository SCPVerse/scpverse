// SCP-330, painted: sweets in their wrappers, the steel bowl, the desk, and hands in gloves.
export type G2 = CanvasRenderingContext2D
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const sheet = (w: number, h: number): [HTMLCanvasElement, G2] => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!]
}

// ------------------------------------------------------------------ sweets
export type Stuff = 'stripe' | 'foil' | 'clear' | 'dots' | 'check' | 'holo' | 'night' | 'ember'
export interface Look { a: string; b: string; gem: string; stuff: Stuff; shape: 0 | 1 | 2 }
export interface Sweet { whole: HTMLCanvasElement; left: HTMLCanvasElement; body: HTMLCanvasElement; right: HTMLCanvasElement; flat: HTMLCanvasElement; gem: HTMLCanvasElement }
/** Sprites are 280 by 160, the middle of the sweet at 140, 80. */
export const SW = 280
export const SH = 160

const bodyPath = (shape: number): Path2D => {
  const p = new Path2D()
  if (shape === 0) p.ellipse(140, 80, 56, 46, 0, 0, 7)
  else if (shape === 1) p.roundRect(82, 44, 116, 72, 26)
  else p.roundRect(90, 34, 100, 92, 18)
  return p
}
/** Crumpled light: folds in the paper. */
function creases(g: G2, r: () => number, n: number, k: number, box = [40, 20, 200, 120]) {
  for (let i = 0; i < n; i++) {
    const x = box[0] + r() * box[2]
    const y = box[1] + r() * box[3]
    const s = 10 + r() * 34
    const a = r() * 7
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s)
    g.lineTo(x + Math.cos(a + 0.5 + r()) * s, y + Math.sin(a + 0.5 + r()) * s)
    g.closePath()
    g.fillStyle = r() > 0.46 ? `rgb(255 255 255 / ${(r() * k).toFixed(3)})` : `rgb(20 0 30 / ${(r() * k * 0.8).toFixed(3)})`
    g.fill()
  }
}
function paint(g: G2, l: Look, r: () => number, x0: number, w: number, along: boolean) {
  g.fillStyle = l.a
  g.fillRect(x0, 0, w, SH)
  if (l.stuff === 'stripe') {
    g.fillStyle = l.b
    for (let i = -6; i < 16; i++) {
      g.beginPath()
      const x = x0 + i * 26
      g.moveTo(x, 0)
      g.quadraticCurveTo(x + (along ? 34 : 18), 80, x + 40, SH)
      g.lineTo(x + 53, SH)
      g.quadraticCurveTo(x + (along ? 47 : 31), 80, x + 13, 0)
      g.fill()
    }
  } else if (l.stuff === 'dots') {
    g.fillStyle = l.b
    for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) {
      g.beginPath()
      g.arc(x0 + i * 22 + (j % 2) * 11, j * 22 + 4, 5.4, 0, 7)
      g.fill()
    }
  } else if (l.stuff === 'check') {
    g.fillStyle = l.b
    g.globalAlpha = 0.55
    for (let i = 0; i < 20; i++) g.fillRect(x0 + i * 26, 0, 13, SH), g.fillRect(x0, i * 26 + 2, w, 13)
    g.globalAlpha = 1
  } else if (l.stuff === 'holo') {
    const c = g.createConicGradient(0.6, 140, 80)
    ;['#ffb3dc', '#fff3b0', '#a8f5d0', '#9ad8ff', '#d3b4ff', '#ffb3dc', '#ffe9a8', '#a6ffe6', '#b7c8ff', '#ffb3dc'].forEach((q, i, a) => c.addColorStop(i / (a.length - 1), q))
    g.fillStyle = c
    g.fillRect(x0, 0, w, SH)
  } else if (l.stuff === 'night') {
    const c = g.createRadialGradient(130, 74, 6, 140, 80, 90)
    c.addColorStop(0, '#6b63ff')
    c.addColorStop(0.45, '#2b2a96')
    c.addColorStop(1, '#11104a')
    g.fillStyle = c
    g.fillRect(x0, 0, w, SH)
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgb(255 ${220 + r() * 35} ${200 + r() * 55} / ${0.3 + r() * 0.7})`
      const s = r() ** 5 * 4 + 0.8
      g.fillRect(r() * SW, r() * SH, s, s)
    }
  } else if (l.stuff === 'ember') {
    const c = g.createRadialGradient(140, 80, 4, 140, 80, 84)
    c.addColorStop(0, '#fff6c8')
    c.addColorStop(0.35, l.b)
    c.addColorStop(1, l.a)
    g.fillStyle = c
    g.fillRect(x0, 0, w, SH)
  }
}
/** Side of the wrapper, pleated where it was twisted. dir -1 left, 1 right. */
function fan(l: Look, r: () => number, dir: number, x: number): HTMLCanvasElement {
  const [c, g] = sheet(SW, SH)
  const p = new Path2D()
  const at = (u: number, v: number): [number, number] => [x + dir * u, 80 + v]
  p.moveTo(...at(-10, -13))
  p.quadraticCurveTo(...at(6, -9), ...at(12, -11))
  const n = 7
  for (let i = 0; i <= n; i++) {
    const v = -44 + (i / n) * 88
    p.lineTo(...at(56 + r() * 9 - Math.abs(v) * 0.16, v + (r() - 0.5) * 5))
    if (i < n) p.lineTo(...at(46 + r() * 5, v + 44 / n))
  }
  p.lineTo(...at(12, 11))
  p.quadraticCurveTo(...at(6, 9), ...at(-10, 13))
  p.closePath()
  g.save()
  g.clip(p)
  if (l.stuff === 'clear') g.globalAlpha = 0.5
  paint(g, l, r, 0, SW, false)
  g.globalAlpha = 1
  for (let i = 0; i < 13; i++) {
    const v0 = -46 + (i / 13) * 92
    g.beginPath()
    g.moveTo(...at(0, 0))
    g.lineTo(...at(74, v0))
    g.lineTo(...at(74, v0 + 5 + r() * 4))
    g.closePath()
    g.fillStyle = i % 2 ? `rgb(255 255 255 / ${0.2 + r() * 0.4})` : `rgb(25 0 30 / ${0.16 + r() * 0.24})`
    g.fill()
  }
  const s = g.createLinearGradient(x, 0, x + dir * 30, 0)
  s.addColorStop(0, 'rgb(20 0 24 / 0.55)')
  s.addColorStop(1, 'rgb(20 0 24 / 0)')
  g.fillStyle = s
  g.fillRect(0, 0, SW, SH)
  g.restore()
  g.lineWidth = 1.2
  g.strokeStyle = 'rgb(255 255 255 / 0.55)'
  g.stroke(p)
  return c
}
function gemArt(l: Look): HTMLCanvasElement {
  const [c, g] = sheet(SW, SH)
  const p = bodyPath(l.shape)
  g.save()
  g.translate(140, 80)
  g.scale(0.82, 0.82)
  g.translate(-140, -80)
  const f = g.createRadialGradient(124, 58, 4, 140, 84, 74)
  f.addColorStop(0, `color-mix(in oklab, ${l.gem} 45%, white)`)
  f.addColorStop(0.42, l.gem)
  f.addColorStop(1, `color-mix(in oklab, ${l.gem} 58%, black)`)
  g.fillStyle = f
  g.fill(p)
  g.clip(p)
  // light comes out at the far side, as it does in boiled sugar
  const q = g.createRadialGradient(156, 108, 2, 156, 104, 44)
  q.addColorStop(0, `color-mix(in oklab, ${l.gem} 20%, rgb(255 250 220 / 0.85))`)
  q.addColorStop(1, 'rgb(255 250 220 / 0)')
  g.fillStyle = q
  g.fillRect(0, 0, SW, SH)
  g.fillStyle = 'rgb(255 255 255 / 0.85)'
  g.beginPath()
  g.ellipse(118, 58, 15, 6, -0.5, 0, 7)
  g.fill()
  g.beginPath()
  g.arc(140, 50, 3, 0, 7)
  g.fill()
  g.restore()
  return c
}
export function makeSweet(l: Look, seed: number): Sweet {
  const r = rng(seed)
  const gem = gemArt(l)
  const [body, g] = sheet(SW, SH)
  const p = bodyPath(l.shape)
  const edge = l.shape === 0 ? 54 : l.shape === 1 ? 56 : 48
  g.save()
  g.clip(p)
  if (l.stuff === 'clear') {
    g.fillStyle = `color-mix(in oklab, ${l.a} 55%, transparent)`
    g.fillRect(0, 0, SW, SH)
    g.drawImage(gem, 0, 0)
    creases(g, r, 26, 0.34)
  } else {
    paint(g, l, r, 0, SW, true)
    creases(g, r, l.stuff === 'foil' ? 90 : l.stuff === 'holo' ? 46 : 20, l.stuff === 'foil' ? 0.42 : l.stuff === 'holo' ? 0.3 : 0.16)
  }
  // pulled tight at the two necks
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) {
    const v = -34 + i * 8.5
    g.beginPath()
    g.moveTo(140 + d * (edge + 6), 80 + v * 0.25)
    g.lineTo(140 + d * (edge - 24 - r() * 12), 80 + v)
    g.lineTo(140 + d * (edge + 4), 80 + v * 0.25 + 3)
    g.fillStyle = i % 2 ? 'rgb(255 255 255 / 0.4)' : 'rgb(20 0 30 / 0.26)'
    g.fill()
  }
  const sh = g.createRadialGradient(122, 52, 8, 140, 80, 74)
  sh.addColorStop(0, 'rgb(255 255 255 / 0.42)')
  sh.addColorStop(0.3, 'rgb(255 255 255 / 0)')
  sh.addColorStop(0.62, 'rgb(20 0 30 / 0)')
  sh.addColorStop(1, 'rgb(20 0 30 / 0.56)')
  g.fillStyle = sh
  g.fillRect(0, 0, SW, SH)
  g.strokeStyle = 'rgb(255 255 255 / 0.9)'
  g.lineCap = 'round'
  g.lineWidth = 6
  g.beginPath()
  g.ellipse(140, 80, edge - 16, l.shape === 2 ? 36 : 30, 0, 3.7, 4.55)
  g.stroke()
  g.lineWidth = 2
  g.beginPath()
  g.ellipse(140, 80, edge - 10, 38, 0, 0.6, 1.3)
  g.stroke()
  g.restore()
  const left = fan(l, r, -1, 140 - edge)
  const right = fan(l, r, 1, 140 + edge)
  const [whole, w] = sheet(SW, SH)
  w.drawImage(left, 0, 0)
  w.drawImage(right, 0, 0)
  w.drawImage(body, 0, 0)
  return { whole, left, body, right, flat: flatArt(l, r), gem }
}
/** The wrapper opened out: the printed side at the corners, the silver side up. */
function flatArt(l: Look, r: () => number): HTMLCanvasElement {
  const [c, g] = sheet(SW, SH)
  const p = new Path2D()
  const pts: [number, number][] = []
  const side = (x0: number, y0: number, x1: number, y1: number) => {
    for (let i = 0; i < 6; i++) pts.push([x0 + ((x1 - x0) * i) / 6 + (r() - 0.5) * 5, y0 + ((y1 - y0) * i) / 6 + (r() - 0.5) * 5])
  }
  side(66, 14, 214, 10)
  side(214, 10, 218, 146)
  side(218, 146, 64, 150)
  side(64, 150, 66, 14)
  pts.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q)))
  p.closePath()
  g.save()
  g.clip(p)
  g.fillStyle = `color-mix(in oklab, ${l.stuff === 'night' ? '#6b63ff' : l.a} 62%, #f4f6f8)`
  g.fillRect(0, 0, SW, SH)
  creases(g, r, 80, 0.3, [50, 0, 180, 160])
  // where the sweet sat
  g.strokeStyle = 'rgb(40 20 60 / 0.16)'
  g.lineWidth = 2
  for (let i = 0; i < 9; i++) {
    g.beginPath()
    g.moveTo(140, 80)
    g.lineTo(140 + Math.cos(i * 0.7) * 110, 80 + Math.sin(i * 0.7) * 110)
    g.stroke()
  }
  // the corners fold back, print side up
  g.clip(new Path2D('M214 10 170 12 216 58zM66 14 100 12 65 44zM64 150 65 112 104 149zM218 146 216 118 186 148z'))
  paint(g, l, r, 0, SW, true)
  creases(g, r, 24, 0.3, [50, 0, 180, 160])
  g.restore()
  g.fillStyle = 'rgb(30 10 40 / 0.2)'
  g.fill(new Path2D('M170 12 216 58 206 60 166 18z'))
  return c
}

/** A soft dark shape of the same outline, made once: a live blur on thirty sweets is too slow. */
const shades = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>()
export function shadeOf(c: HTMLCanvasElement): HTMLCanvasElement {
  const old = shades.get(c)
  if (old) return old
  const [s, g] = sheet((SW + 40) / 2, (SH + 40) / 2)
  g.shadowColor = 'rgb(0 14 12 / 0.75)'
  g.shadowBlur = 9
  g.shadowOffsetX = 1000
  g.drawImage(c, 10 - 1000, 10, SW / 2, SH / 2)
  shades.set(c, s)
  return s
}

// ------------------------------------------------------------------ the bowl
export function drawBowl(g: G2, R: number, tints: string[]) {
  g.save()
  // shadow on the desk
  g.save()
  g.shadowColor = 'rgb(2 14 10 / 0.8)'
  g.shadowBlur = R * 0.3
  g.shadowOffsetX = R * 0.12
  g.shadowOffsetY = R * 0.16
  g.fillStyle = '#4b5557'
  g.beginPath()
  g.arc(0, 0, R * 0.99, 0, 7)
  g.fill()
  g.restore()
  const steel = (a: number, tone: [string, string, string]) => {
    const c = g.createConicGradient(a, 0, 0)
    const [d, m, l] = tone
    ;[[0, m], [0.06, l], [0.12, m], [0.2, d], [0.3, m], [0.36, l], [0.41, m], [0.52, d], [0.6, m], [0.66, l], [0.7, l], [0.75, m], [0.86, d], [0.94, m], [1, m]].forEach(([q, s]) => c.addColorStop(q as number, s as string))
    return c
  }
  // rolled rim
  g.fillStyle = steel(-2.3, ['#59666a', '#aab7ba', '#fbffff'])
  g.beginPath()
  g.arc(0, 0, R, 0, 7)
  g.fill()
  g.lineWidth = R * 0.012
  g.strokeStyle = 'rgb(20 34 34 / 0.55)'
  g.beginPath()
  g.arc(0, 0, R * 0.935, 0, 7)
  g.stroke()
  g.strokeStyle = 'rgb(255 255 255 / 0.75)'
  g.beginPath()
  g.arc(0, 0, R * 0.966, 3.4, 5.1)
  g.stroke()
  // inner wall
  g.beginPath()
  g.arc(0, 0, R * 0.925, 0, 7)
  g.clip()
  g.fillStyle = steel(0.5, ['#2f3b3d', '#7a888b', '#dfe8ea'])
  g.fillRect(-R, -R, R * 2, R * 2)
  // the sweets seen again in the steel
  g.save()
  g.filter = `blur(${Math.max(3, R * 0.03)}px)`
  g.globalAlpha = 0.72
  tints.forEach((t, i) => {
    const a = (i / tints.length) * Math.PI * 2
    g.fillStyle = t
    g.beginPath()
    g.ellipse(Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84, R * 0.045, R * 0.15, a, 0, 7)
    g.fill()
  })
  g.restore()
  const f = g.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 0.95)
  f.addColorStop(0, 'rgb(6 16 16 / 0.92)')
  f.addColorStop(0.72, 'rgb(6 16 16 / 0.7)')
  f.addColorStop(0.9, 'rgb(6 16 16 / 0.12)')
  f.addColorStop(1, 'rgb(6 16 16 / 0.42)')
  g.fillStyle = f
  g.fillRect(-R, -R, R * 2, R * 2)
  g.restore()
}

// ------------------------------------------------------------------ the desk
export function desk(w: number, h: number, seed = 5): HTMLCanvasElement {
  const [c, g] = sheet(w, h)
  const r = rng(seed)
  g.fillStyle = '#17503f'
  g.fillRect(0, 0, w, h)
  // grain of the leather: a small tile, laid at random angles
  const [t, k] = sheet(220, 220)
  for (let i = 0; i < 2600; i++) {
    const x = r() * 220
    const y = r() * 220
    k.strokeStyle = r() > 0.5 ? `rgb(190 255 220 / ${r() * 0.1})` : `rgb(0 18 12 / ${r() * 0.3})`
    k.lineWidth = 0.6 + r()
    k.beginPath()
    k.arc(x, y, 1.5 + r() * 3, r() * 6, r() * 6 + 2)
    k.stroke()
  }
  g.fillStyle = g.createPattern(t, 'repeat')!
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9; i++) {
    const x = r() * w
    const y = r() * h
    const s = (0.15 + r() * 0.3) * w
    const q = g.createRadialGradient(x, y, 0, x, y, s)
    q.addColorStop(0, r() > 0.5 ? 'rgb(120 220 170 / 0.09)' : 'rgb(0 20 14 / 0.22)')
    q.addColorStop(1, 'rgb(0 0 0 / 0)')
    g.fillStyle = q
    g.fillRect(0, 0, w, h)
  }
  return c
}
/** A paper napkin with a scalloped edge. */
export function napkin(g: G2, s: number) {
  const p = new Path2D()
  const n = 9
  const a = s / n
  for (const [ox, oy, dx, dy] of [[-s / 2, -s / 2, 1, 0], [s / 2, -s / 2, 0, 1], [s / 2, s / 2, -1, 0], [-s / 2, s / 2, 0, -1]]) for (let i = 0; i < n; i++) {
    const x = ox + dx * a * (i + 0.5)
    const y = oy + dy * a * (i + 0.5)
    p.moveTo(x + a * 0.56, y)
    p.arc(x, y, a * 0.56, 0, 7)
  }
  p.rect(-s / 2, -s / 2, s, s)
  g.save()
  g.shadowColor = 'rgb(0 20 14 / 0.6)'
  g.shadowBlur = 18
  g.shadowOffsetY = 6
  g.fillStyle = '#efe9dc'
  g.fill(p)
  g.restore()
  g.save()
  g.fillStyle = '#efe9dc'
  g.fill(p)
  g.lineWidth = 1.4
  for (const [x, y, w] of [[0, 1, 0], [1, 0, 1]]) {
    g.strokeStyle = 'rgb(90 70 60 / 0.2)'
    g.beginPath()
    g.moveTo(-s / 2 * y, -s / 2 * x)
    g.lineTo(s / 2 * y, s / 2 * x)
    g.stroke()
    g.strokeStyle = 'rgb(255 255 255 / 0.9)'
    g.beginPath()
    g.moveTo(-s / 2 * y + (w ? 1.6 : 0), -s / 2 * x + (w ? 0 : 1.6))
    g.lineTo(s / 2 * y + (w ? 1.6 : 0), s / 2 * x + (w ? 0 : 1.6))
    g.stroke()
  }
  g.strokeStyle = 'rgb(190 60 80 / 0.5)'
  g.lineWidth = 2
  g.strokeRect(-s / 2 + 9, -s / 2 + 9, s - 18, s - 18)
  g.restore()
}

// ------------------------------------------------------------------ hands
export interface Dress { glove: string; shade: string; line: string; coat: string; coat2: string; darts?: boolean; band?: string; joints?: boolean }
export const YOU: Dress = { glove: '#f6f3ea', shade: '#a9a7b4', line: '#77758a', coat: '#dfe7e6', coat2: '#8fa5a6', darts: true }
/** The hand that was made afterwards: turned wood, brass pins at the joints. */
export const FAKE: Dress = { glove: '#d8a262', shade: '#7d4c22', line: '#53310f', coat: YOU.coat, coat2: YOU.coat2, joints: true }
export const OTHERS: Dress[] = [
  { glove: '#5f86d9', shade: '#263f86', line: '#1c2f66', coat: '#c65a3c', coat2: '#6e2717', band: '#e07a55' },
  { glove: '#3b2a26', shade: '#120b0a', line: '#0b0605', coat: '#d6b14a', coat2: '#7d5c17', band: '#efd07a' },
  { glove: '#d98aa6', shade: '#8a3f5c', line: '#6b2b45', coat: '#5a4b8c', coat2: '#2a2150', band: '#8374bd' },
]
type P = [number, number]
// base, bend, tip. The point where thumb and first finger meet is 0,0.
const OPEN: P[][] = [[[50, 64], [64, 36], [70, 8]], [[36, 54], [44, 14], [46, -20]], [[20, 50], [20, 4], [18, -32]], [[4, 56], [-2, 14], [-8, -18]], [[-2, 92], [-34, 70], [-46, 34]]]
const PINCH: P[][] = [[[50, 64], [62, 44], [50, 32]], [[36, 54], [48, 22], [36, 12]], [[20, 50], [28, 8], [20, 0]], [[4, 56], [2, 18], [4, -2]], [[-2, 92], [-32, 58], [-10, 10]]]
const WIDE = [17, 20, 21, 20, 22]
const HS = 300
let layer: [HTMLCanvasElement, G2] | null = null
/** One hand seen from above, fingers up. p 0 open, 1 closed on something. */
export function drawHand(g: G2, d: Dress, p: number, s: number) {
  layer ??= sheet(HS * 2, HS * 2)
  const [c, h] = layer
  h.setTransform(1, 0, 0, 1, 0, 0)
  h.clearRect(0, 0, c.width, c.height)
  h.setTransform(2, 0, 0, 2, 230, 150)
  h.lineCap = h.lineJoin = 'round'
  const at = (i: number): P[] => [0, 1, 2].map((j) => [0, 1].map((x) => OPEN[i][j][x] + (PINCH[i][j][x] - OPEN[i][j][x]) * p) as P)
  const palm = new Path2D('M-8 104C-16 84-12 60 2 50 16 42 38 44 50 54 62 64 64 88 58 104 54 118 54 122 54 132H2C2 122-4 114-8 104z')
  h.lineWidth = 4
  h.strokeStyle = d.line
  h.stroke(palm)
  const finger = (i: number) => {
    const [a, b, e] = at(i)
    const q = new Path2D(`M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${e[0]} ${e[1]}`)
    h.lineWidth = WIDE[i] + 3.4
    h.strokeStyle = d.line
    h.stroke(q)
    h.lineWidth = WIDE[i]
    h.strokeStyle = d.glove
    h.stroke(q)
    // the far side of each finger is in shade
    h.save()
    h.strokeStyle = d.shade
    for (const [w, o] of [[0.62, 0.17], [0.55, 0.23], [0.42, 0.29], [0.26, 0.35]]) {
      h.lineWidth = WIDE[i] * w
      h.globalAlpha = 0.17
      h.save()
      h.translate(WIDE[i] * o, 1)
      h.stroke(q)
      h.restore()
    }
    h.restore()
  }
  finger(0)
  finger(1)
  finger(2)
  finger(3)
  h.fillStyle = d.glove
  h.fill(palm)
  h.save()
  h.clip(palm)
  const f = h.createLinearGradient(-10, 60, 66, 120)
  f.addColorStop(0, 'rgb(255 255 255 / 0.3)')
  f.addColorStop(0.45, 'rgb(255 255 255 / 0)')
  f.addColorStop(1, d.shade)
  h.fillStyle = f
  h.globalAlpha = 0.8
  h.fillRect(-20, 30, 100, 110)
  h.restore()
  finger(4)
  // thumb root melts into the palm
  h.fillStyle = d.glove
  h.beginPath()
  h.ellipse(4, 92, 12, 15, 0.4, 0, 7)
  h.fill()
  if (d.darts) {
    for (const [x0, x1] of [[9, 12], [23, 24], [37, 36]]) {
      h.lineWidth = 2.6
      h.strokeStyle = d.shade
      h.globalAlpha = 0.75
      h.beginPath()
      h.moveTo(x0, 62)
      h.lineTo(x1, 94)
      h.stroke()
      h.globalAlpha = 1
      h.lineWidth = 1.2
      h.strokeStyle = '#fff'
      h.beginPath()
      h.moveTo(x0 - 2, 62)
      h.lineTo(x1 - 2, 94)
      h.stroke()
    }
  }
  if (d.joints) {
    for (let i = 0; i < 5; i++) {
      const [a, b, e] = at(i)
      for (const t of i < 4 ? [0.04, 0.42, 0.74] : [0.3, 0.68]) {
        const q = (j: number) => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * b[j] + t * t * e[j]
        const v = (j: number) => 2 * (1 - t) * (b[j] - a[j]) + 2 * t * (e[j] - b[j])
        const n = Math.hypot(v(0), v(1)) || 1
        const w = WIDE[i] / 2 + 0.6
        h.strokeStyle = d.line
        h.lineWidth = 3
        h.beginPath()
        h.moveTo(q(0) - (v(1) / n) * w, q(1) + (v(0) / n) * w)
        h.lineTo(q(0) + (v(1) / n) * w, q(1) - (v(0) / n) * w)
        h.stroke()
        h.fillStyle = '#f0c95a'
        h.beginPath()
        h.arc(q(0), q(1), 3, 0, 7)
        h.fill()
      }
    }
  }
  // hem
  h.fillStyle = d.joints ? '#8a959c' : d.glove
  h.strokeStyle = d.line
  h.lineWidth = 2
  h.beginPath()
  h.roundRect(-1, 122, 58, 13, 3)
  h.fill()
  h.stroke()
  g.save()
  g.scale(s, s)
  g.shadowColor = 'rgb(0 18 12 / 0.55)'
  g.shadowBlur = 16
  g.shadowOffsetX = 8
  g.shadowOffsetY = 12
  g.drawImage(c, -115, -75, HS, HS)
  g.restore()
}
/** The sleeve, from the wrist (0,0, arm going down) for `len`. Hollow when there is no hand in it. */
export function drawSleeve(g: G2, d: Dress, len: number, s: number, hollow: boolean) {
  g.save()
  g.scale(s, s)
  const L = len / s
  const w = 41
  const p = new Path2D(`M${-w} 0C${-w - 6} ${L * 0.3} ${-w - 26} ${L * 0.7} ${-w - 34} ${L}H${w + 34}C${w + 26} ${L * 0.7} ${w + 6} ${L * 0.3} ${w} 0Q0 ${hollow ? 16 : 9} ${-w} 0z`)
  g.save()
  g.shadowColor = 'rgb(0 18 12 / 0.6)'
  g.shadowBlur = 24
  g.shadowOffsetX = 14
  g.shadowOffsetY = 16
  g.fillStyle = d.coat
  g.fill(p)
  g.restore()
  const f = g.createLinearGradient(-w - 20, 0, w + 24, 0)
  f.addColorStop(0, d.coat2)
  f.addColorStop(0.22, d.coat)
  f.addColorStop(0.55, d.coat)
  f.addColorStop(1, d.coat2)
  g.fillStyle = f
  g.fill(p)
  g.save()
  g.clip(p)
  g.lineCap = 'round'
  for (let i = 0; i < 7; i++) {
    const y = 46 + i * 58 + (i % 2) * 16
    g.strokeStyle = d.coat2
    g.globalAlpha = 0.28
    g.lineWidth = 9
    g.beginPath()
    g.moveTo(i % 2 ? w + 40 : -w - 40, y - 12)
    g.quadraticCurveTo(i % 2 ? 24 : -24, y + 14, i % 2 ? -8 : 8, y + 6)
    g.stroke()
    g.globalAlpha = 0.22
    g.strokeStyle = '#fff'
    g.lineWidth = 3
    g.stroke()
  }
  g.restore()
  // cuff
  g.fillStyle = d.band ?? d.coat
  g.strokeStyle = d.coat2
  g.lineWidth = 2
  const c = new Path2D(`M${-w - 2} -2Q0 ${hollow ? 14 : 8} ${w + 2} -2L${w + 4} 28Q0 40 ${-w - 4} 28z`)
  g.fill(c)
  g.stroke(c)
  g.setLineDash([5, 4])
  g.lineWidth = 1.3
  g.beginPath()
  g.moveTo(-w, 22)
  g.quadraticCurveTo(0, 34, w, 22)
  g.stroke()
  g.setLineDash([])
  if (hollow) {
    g.fillStyle = d.band ?? d.coat
    g.beginPath()
    g.ellipse(0, -1, w + 2, 13, 0, 0, 7)
    g.fill()
    g.stroke()
    const q = g.createLinearGradient(0, -12, 0, 12)
    q.addColorStop(0, '#1d2b2c')
    q.addColorStop(1, '#0a1212')
    g.fillStyle = q
    g.beginPath()
    g.ellipse(0, -0.5, w - 3, 9.5, 0, 0, 7)
    g.fill()
  }
  g.restore()
}
