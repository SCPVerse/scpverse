// SCP-1689: what everything is made of. Potatoes, jute, plywood, concrete, one dead tree and one bent bicycle. Violet is
// kept for whoever goes in and for whatever is growing.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export const C = {
  dark: '#24130a', deep: '#3a2010', earth: '#5b3a20', skin: '#d9a95e', pale: '#f3d596', rim: '#6d431f', eye: '#8a5a2a',
  jute: '#c99f62', juteD: '#9c7440', juteL: '#e2c48c', cord: '#f0e2c0', ply: '#d9b27a', plyD: '#a87f4b', plyE: '#7c5a32',
  conc: '#9b9f94', concD: '#6f746b', concL: '#c0c3b6', dirt: '#6a4326', grass: '#a08a4c',
  suit: '#6b4a8f', suitD: '#4a3068', suitL: '#8c69b0', helm: '#ffd23e', helmD: '#d99a14', glove: '#e9dcc0', boot: '#2e1c14', face: '#a86f48',
  lamp: '#ffe9a8', sprout: '#8c4fb0', sproutL: '#d7a8ec',
}
export const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
export const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return v - Math.floor(v)
}
export const sheet = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}
export const oval = (g: G, f: string | CanvasGradient, x: number, y: number, rx: number, ry = rx, a = 0) => {
  g.fillStyle = f
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, 7)
  g.fill()
}
export const shape = (g: G, f: string | CanvasGradient | CanvasPattern, p: number[]) => {
  g.fillStyle = f
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.closePath()
  g.fill()
}
export const line = (g: G, s: string, w: number, ...p: Pt[]) => {
  g.strokeStyle = s
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
}

// ------------------------------------------------ potatoes
export const KINDS = 12
/** One potato, centred, about 1 unit long. */
export const spud = (g: G, n: number, tone = 0) => {
  const a = 0.44 + rnd(n) * 0.06
  const b = 0.32 + rnd(n + 40) * 0.07
  const w1 = rnd(n + 7) * 6
  const blob = (k: number) => {
    g.beginPath()
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2
      const q = 1 + 0.055 * Math.sin(2 * t + w1) + 0.045 * Math.sin(3 * t + w1 * 2)
      g.lineTo(Math.cos(t) * a * q * k, Math.sin(t) * b * q * k)
    }
    g.closePath()
  }
  const warm = rnd(n + 19)
  const pal = tone ? ['#8a6034', '#6a4522', '#472a13'] : warm > 0.72 ? ['#f0c27e', '#cf8f4c', '#925a2a'] : warm > 0.34 ? ['#f7dba0', '#dcae64', '#a06e34'] : ['#efd190', '#cd9c50', '#8d5f2b']
  const q = g.createRadialGradient(-a * 0.3, -b * 0.45, 0.02, 0, 0, a * 1.08)
  q.addColorStop(0, pal[0])
  q.addColorStop(0.5, pal[1])
  q.addColorStop(1, pal[2])
  blob(1)
  g.fillStyle = q
  g.fill()
  g.lineWidth = 0.022
  g.strokeStyle = tone ? '#33190b' : '#5e3818'
  g.stroke()
  g.save()
  blob(0.97)
  g.clip()
  for (let i = 0; i < 16; i++) oval(g, tone ? 'rgb(40 20 8 / 0.35)' : 'rgb(110 64 26 / 0.34)', (rnd(n * 31 + i) - 0.5) * a * 2, (rnd(n * 17 + i + 5) - 0.5) * b * 2, 0.006 + rnd(i + n) * 0.012)
  // the eyes: a dent, and the lip of skin over it
  for (let i = 0; i < 4; i++) {
    const x = (rnd(n * 13 + i * 3) - 0.5) * a * 1.5
    const y = (rnd(n * 23 + i * 5) - 0.5) * b * 1.4
    oval(g, tone ? '#3c210f' : '#8c5b2a', x, y, 0.034, 0.017, rnd(i + n) - 0.5)
    g.strokeStyle = tone ? '#7d5630' : '#fbe7bb'
    g.lineWidth = 0.013
    g.beginPath()
    g.arc(x, y + 0.026, 0.05, Math.PI * 1.18, Math.PI * 1.82)
    g.stroke()
  }
  // a little earth still on it
  if (rnd(n + 3) > 0.5) oval(g, 'rgb(84 50 24 / 0.32)', a * 0.36, b * 0.55, a * 0.42, b * 0.24, -0.3)
  g.restore()
}
/** Every potato there is, drawn once at the size of the screen. */
export class Spuds {
  readonly px: number
  private bright: HTMLCanvasElement[]
  private dim: HTMLCanvasElement[]
  constructor(size: number) {
    this.px = Math.max(16, Math.ceil(size))
    const make = (tone: number) => Array.from({ length: KINDS }, (_, i) => {
      const c = sheet(this.px, this.px)
      const g = c.getContext('2d')!
      g.translate(this.px / 2, this.px / 2)
      g.scale(this.px / 1.06, this.px / 1.06)
      spud(g, i, tone)
      return c
    })
    this.bright = make(0)
    this.dim = make(1)
  }
  put(g: G, n: number, x: number, y: number, s: number, a: number, dim = false) {
    const c = (dim ? this.dim : this.bright)[((n % KINDS) + KINDS) % KINDS]
    g.save()
    g.translate(x, y)
    g.rotate(a)
    g.drawImage(c, -s / 2, -s / 2, s, s)
    g.restore()
  }
}
/** What is new on a potato: violet shoots. `k` 0..1. */
export const shoots = (g: G, x: number, y: number, s: number, k: number, seed: number) => {
  if (k <= 0) return
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  for (let i = 0; i < 3; i++) {
    const a = seed * 5 + i * 2.1
    const [px, py] = [Math.cos(a) * 0.26, Math.sin(a) * 0.2]
    const h = 0.17 * k * (0.7 + rnd(seed + i) * 0.5)
    line(g, C.sprout, 0.07, [px, py], [px + Math.cos(a) * h, py + Math.sin(a) * h - h * 0.4])
    oval(g, C.sproutL, px + Math.cos(a) * h, py + Math.sin(a) * h - h * 0.4, 0.045)
  }
  g.restore()
}

// ------------------------------------------------ whoever goes in. One unit is one armful; the feet are at 0,0.
export interface Pose { walk: number; go: number; dir: 1 | -1; hand: Pt | null; sit: number; look: number; load: number }
const limb = (g: G, f: string, w: number, a: Pt, b: Pt, bend: number) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const d = Math.hypot(dx, dy) || 0.01
  const m: Pt = [(a[0] + b[0]) / 2 - (dy / d) * bend, (a[1] + b[1]) / 2 + (dx / d) * bend]
  g.strokeStyle = f
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  g.moveTo(...a)
  g.quadraticCurveTo(m[0] + (m[0] - (a[0] + b[0]) / 2) * 0.6, m[1] + (m[1] - (a[1] + b[1]) / 2) * 0.6, ...b)
  g.stroke()
}
export const person = (g: G, p: Pose) => {
  g.save()
  g.scale(p.dir, 1)
  const st = Math.sin(p.walk) * 0.2 * p.go
  const lift = Math.max(0, Math.cos(p.walk)) * 0.09 * p.go
  const lift2 = Math.max(0, -Math.cos(p.walk)) * 0.09 * p.go
  const s = ease(p.sit)
  const hip: Pt = [mix(-0.06, -0.12, s), mix(-0.72, -0.24, s)]
  const neck: Pt = [mix(0.06, 0.02, s), hip[1] - 0.6]
  // the leg behind, the leg in front
  const foot1: Pt = [mix(-0.1 - st, 0.44, s), mix(-0.07 - lift2, -0.07, s)]
  const foot2: Pt = [mix(0.12 + st, 0.56, s), mix(-0.07 - lift, -0.07, s)]
  limb(g, C.suitD, 0.24, hip, [foot1[0], foot1[1] - 0.06], mix(-0.06, -0.24, s))
  oval(g, C.boot, foot1[0] + 0.05, foot1[1], 0.16, 0.075)
  limb(g, C.suit, 0.25, hip, [foot2[0], foot2[1] - 0.06], mix(-0.07, -0.32, s))
  oval(g, C.boot, foot2[0] + 0.05, foot2[1], 0.17, 0.08)
  // both hands go to what is being carried
  const to = (dx: number, dy: number): Pt => {
    if (!p.hand) return [mix(0.24 + dx + st * 0.3, 0.34 + dx, s), mix(hip[1] - 0.04 + dy, -0.36 + dy, s)]
    const [hx, hy] = [p.hand[0] * p.dir + dx, p.hand[1] + dy]
    const [ox, oy] = [neck[0], neck[1] + 0.14]
    const d = Math.hypot(hx - ox, hy - oy)
    const k = Math.min(1, 1.15 / (d || 1))
    return [ox + (hx - ox) * k, oy + (hy - oy) * k]
  }
  const h1 = to(-0.07, 0.03)
  limb(g, C.suitD, 0.16, [neck[0] - 0.02, neck[1] + 0.15], h1, 0.12)
  oval(g, C.glove, h1[0], h1[1], 0.085)
  // the body, a bit round, with the cord about the waist
  g.fillStyle = C.suit
  g.beginPath()
  g.moveTo(neck[0] - 0.17, neck[1] + 0.06)
  g.quadraticCurveTo(neck[0] - 0.36, neck[1] + 0.34, hip[0] - 0.21, hip[1] + 0.07)
  g.quadraticCurveTo(hip[0], hip[1] + 0.17, hip[0] + 0.23, hip[1] + 0.06)
  g.quadraticCurveTo(neck[0] + 0.3, neck[1] + 0.34, neck[0] + 0.17, neck[1] + 0.05)
  g.quadraticCurveTo(neck[0], neck[1] - 0.06, neck[0] - 0.17, neck[1] + 0.06)
  g.fill()
  oval(g, C.suitL, neck[0] + 0.13, neck[1] + 0.25, 0.05, 0.12, -0.2)
  line(g, C.cord, 0.055, [hip[0] - 0.24, hip[1] - 0.02], [hip[0] + 0.01, hip[1] + 0.05], [hip[0] + 0.25, hip[1] - 0.04])
  // the radio, clipped high
  g.fillStyle = '#2b1d18'
  g.fillRect(neck[0] - 0.13, neck[1] + 0.12, 0.13, 0.19)
  line(g, '#2b1d18', 0.025, [neck[0] - 0.11, neck[1] + 0.12], [neck[0] - 0.13, neck[1] - 0.08])
  g.fillStyle = C.helm
  g.fillRect(neck[0] - 0.105, neck[1] + 0.15, 0.08, 0.03)
  // the head: a face in profile, enough to know where it looks
  g.save()
  g.translate(neck[0] + 0.05, neck[1] - 0.15)
  g.rotate(lim(p.look, -0.6, 0.5))
  oval(g, C.face, 0.02, 0.01, 0.175, 0.19)
  oval(g, C.face, 0.2, 0.03, 0.045, 0.035)
  oval(g, '#2b1d18', 0.115, -0.005, 0.02, 0.028)
  line(g, '#6b3c24', 0.022, [0.1, 0.105], [0.155, 0.1])
  oval(g, '#8f5b38', -0.05, 0.03, 0.04, 0.05)
  g.fillStyle = C.helm
  g.beginPath()
  g.arc(0, -0.05, 0.215, Math.PI, Math.PI * 2)
  g.closePath()
  g.fill()
  g.fillStyle = C.helmD
  g.fillRect(-0.23, -0.07, 0.52, 0.045)
  g.fillStyle = '#3a2a20'
  g.fillRect(0.15, -0.185, 0.1, 0.11)
  oval(g, '#fff7d8', 0.262, -0.13, 0.032, 0.055)
  g.restore()
  const h2 = to(0.09, 0.02)
  limb(g, C.suitL, 0.17, [neck[0] + 0.03, neck[1] + 0.17], h2, 0.13)
  oval(g, C.glove, h2[0], h2[1], 0.09)
  g.restore()
}
/** Where the lamp is, from the feet. */
export const lampAt = (p: Pose): Pt => [0.3 * p.dir, mix(-1.6, -1.12, ease(p.sit))]

// ------------------------------------------------ what is in there besides potatoes. One unit is one armful; y goes down.
/** A dead tree. Every branch leaves at the same angle. */
export const tree = (g: G) => {
  const go = (x: number, y: number, a: number, len: number, w: number, n: number) => {
    const [ex, ey] = [x + Math.sin(a) * len, y - Math.cos(a) * len]
    line(g, '#3d2718', w, [x, y], [ex, ey])
    line(g, '#7b5a3d', w * 0.34, [x - w * 0.22, y], [ex - w * 0.16, ey])
    if (n) go(ex, ey, a - Math.PI / 6, len * 0.74, w * 0.62, n - 1), go(ex, ey, a + Math.PI / 6, len * 0.74, w * 0.62, n - 1)
  }
  g.fillStyle = '#3d2718'
  g.beginPath()
  g.moveTo(-0.5, 0.04)
  g.quadraticCurveTo(-0.2, -0.1, -0.17, -0.5)
  g.lineTo(0.17, -0.5)
  g.quadraticCurveTo(0.2, -0.1, 0.55, 0.04)
  g.fill()
  go(0, -0.2, 0, 1.95, 0.34, 4)
}
/** A bicycle, bent as if somebody had wrung it. */
export const bicycle = (g: G) => {
  const wheel = (x: number, y: number, a: number, b: number, t: number) => {
    g.strokeStyle = '#2f3a38'
    g.lineWidth = 0.09
    g.beginPath()
    g.ellipse(x, y, a, b, t, 0, 7)
    g.stroke()
    g.lineWidth = 0.018
    g.strokeStyle = '#d6d9cc'
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * Math.PI
      const [cx, cy] = [Math.cos(q) * a, Math.sin(q) * b]
      const [rx, ry] = [cx * Math.cos(t) - cy * Math.sin(t), cx * Math.sin(t) + cy * Math.cos(t)]
      g.beginPath()
      g.moveTo(x - rx, y - ry)
      g.lineTo(x + rx, y + ry)
      g.stroke()
    }
    oval(g, '#d6d9cc', x, y, 0.05)
  }
  wheel(-0.62, -0.46, 0.44, 0.4, 0.2)
  wheel(0.66, -0.6, 0.24, 0.47, 0.62)
  const red = '#c23b2a'
  line(g, red, 0.085, [-0.62, -0.46], [-0.16, -0.5], [0.28, -1.12], [-0.36, -1.06], [-0.16, -0.5])
  line(g, red, 0.07, [-0.62, -0.46], [-0.36, -1.06])
  line(g, red, 0.085, [0.28, -1.12], [0.5, -0.92], [0.66, -0.6])
  line(g, '#d6d9cc', 0.06, [0.28, -1.12], [0.24, -1.36])
  line(g, '#d6d9cc', 0.06, [0.02, -1.5], [0.24, -1.36], [0.52, -1.44], [0.6, -1.26])
  line(g, '#2b1d18', 0.1, [0.02, -1.5], [-0.08, -1.46])
  line(g, '#d6d9cc', 0.05, [-0.36, -1.06], [-0.42, -1.24])
  shape(g, '#2b1d18', [-0.64, -1.3, -0.24, -1.28, -0.22, -1.2, -0.5, -1.2])
  line(g, '#d6d9cc', 0.045, [-0.16, -0.5], [-0.04, -0.34], [0.08, -0.34])
}
