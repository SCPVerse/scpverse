// SCP-2337, everything drawn: a corncrake painted like a plate of a field guide, a meadow that answers to his voice, the
// padded walls, and the four who listen. All of it is a function of numbers, so the tape can use the same bird.
type G = CanvasRenderingContext2D
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
const seed = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
export const INK = '#2b1a12'

/** How he holds himself. Everything goes from 0 to 1, but look and tilt. */
export interface Pose { puff: number; beak: number; call: number; tilt: number; blink: number; hop: number; wing: number; back: number; chew: number; look: number; lean: number }
export const still = (): Pose => ({ puff: 0, beak: 0, call: 0, tilt: 0, blink: 0, hop: 0, wing: 0, back: 0, chew: 0, look: 0, lean: 0 })

const FEATHER = { dark: '#33211a', brown: '#7a5433', buff: '#d2a66c', rust: '#ad5229', grey: '#a9aba2', cream: '#f0e0c0', beak: '#dd9b7a', leg: '#bd9168' }
const body = (g: G, c: number) => {
  g.beginPath()
  g.moveTo(-108, -80)
  g.bezierCurveTo(-86, -110, -54, -127, -16, -133)
  g.bezierCurveTo(8, -138, 26, -146, 38, -152)
  g.bezierCurveTo(62 + 16 * c, -142, 76 + 30 * c, -118 - 6 * c, 72 + 26 * c, -88)
  g.bezierCurveTo(66 + 18 * c, -56, 30, -40 + 3 * c, -6, -40 + 3 * c)
  g.bezierCurveTo(-42, -41, -78, -56, -108, -80)
  g.closePath()
}
const leg = (g: G, x: number, y: number, k: number) => {
  g.strokeStyle = FEATHER.leg
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.lineWidth = 6
  g.beginPath()
  g.moveTo(x, -48)
  g.lineTo(x - 7, -24 + k)
  g.lineTo(x + 1, y)
  g.stroke()
  g.lineWidth = 4.6
  g.beginPath()
  g.moveTo(x + 1, y)
  g.lineTo(x + 25, y + 1)
  g.moveTo(x + 1, y)
  g.lineTo(x + 19, y + 7)
  g.moveTo(x + 1, y)
  g.lineTo(x - 13, y + 3)
  g.stroke()
}
const wing = (g: G, up: number) => {
  g.save()
  g.translate(16, -112)
  g.rotate(0.2 + up * 1.15)
  g.scale(1 + up * 0.12, 1 - up * 0.1)
  g.beginPath()
  g.moveTo(10, -12)
  g.bezierCurveTo(-26, -28, -72, -20, -112, 16)
  g.bezierCurveTo(-78, 38, -24, 42, 6, 24)
  g.bezierCurveTo(22, 16, 24, -6, 10, -12)
  g.closePath()
  g.fillStyle = FEATHER.rust
  g.fill()
  g.save()
  g.clip()
  // three rows of feathers, each with a dark heart and a pale edge
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
    const x = 12 - i * 17 - r * 7
    const y = -12 + r * 15 + i * 2.2
    g.beginPath()
    g.ellipse(x, y, 13, 7.5, 0.35, 0, 7)
    g.fillStyle = r ? '#c1683a' : '#93431f'
    g.fill()
    g.beginPath()
    g.ellipse(x + 2, y, 8, 3.6, 0.35, 0, 7)
    g.fillStyle = r === 2 ? '#7c3c20' : '#5e2e1b'
    g.fill()
  }
  g.restore()
  g.restore()
}
/** The bird. Feet at x, y; u is one unit of the plate, where he stands 200 tall. He looks to the right. */
export function crake(g: G, x: number, y: number, u: number, p: Pose, flip = 1) {
  g.save()
  g.translate(x, y - p.hop * 60 * u)
  // turning is a step on the spot: he gets thin, and it is his back that comes out
  const turn = Math.cos(p.back * Math.PI)
  if (p.back > 0.5) {
    g.scale(u * Math.max(0.12, -turn), u)
    behind(g, p)
    g.restore()
    return
  }
  g.scale(flip * u * Math.max(0.12, turn), u)
  g.rotate(p.lean)
  const c = p.puff
  leg(g, 14, 0, 0)
  leg(g, -16, 2, 2)
  // tail
  g.fillStyle = FEATHER.dark
  g.beginPath()
  g.moveTo(-86, -98)
  g.quadraticCurveTo(-122, -96, -134, -76)
  g.quadraticCurveTo(-112, -70, -86, -76)
  g.fill()
  body(g, c)
  const k = g.createLinearGradient(0, -150, 0, -40)
  k.addColorStop(0, '#8b6340')
  k.addColorStop(0.42, '#b48a5a')
  k.addColorStop(0.7, FEATHER.cream)
  k.addColorStop(1, '#d9bd92')
  g.fillStyle = k
  g.fill()
  g.save()
  g.clip()
  // the grey bib
  const b = g.createRadialGradient(66 + 18 * c, -112, 6, 60 + 18 * c, -108, 56 + 12 * c)
  b.addColorStop(0, '#b9bab0')
  b.addColorStop(0.7, 'rgb(177 174 160 / 0.9)')
  b.addColorStop(1, 'rgb(177 174 160 / 0)')
  g.fillStyle = b
  g.fillRect(-20, -170, 160, 140)
  // barred flanks
  g.strokeStyle = '#a55c36'
  g.lineWidth = 6
  for (let i = 0; i < 8; i++) {
    const q = -62 + i * 14
    g.beginPath()
    g.moveTo(q, -76 + Math.abs(i - 4) * 1.5)
    g.quadraticCurveTo(q + 7, -58, q + 2 + c * 2, -38)
    g.stroke()
  }
  // the streaked back
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
    const q = 22 - i * 15 - (r % 2) * 7
    const w = -138 + r * 11 + i * i * 0.62 + i * 2.4
    g.fillStyle = FEATHER.buff
    g.beginPath()
    g.ellipse(q, w, 11, 6, 0.42, 0, 7)
    g.fill()
    g.fillStyle = FEATHER.dark
    g.beginPath()
    g.ellipse(q + 1, w - 1, 8.5, 3.7, 0.42, 0, 7)
    g.fill()
  }
  g.restore()
  // neck and head
  const hx = 54 + 10 * p.call + 5 * c
  const hy = -180 - 24 * p.call - 4 * c
  g.beginPath()
  g.moveTo(6, -134)
  g.bezierCurveTo(24, -146, hx - 34, hy + 26, hx - 22, hy - 2)
  g.lineTo(hx + 20, hy + 6)
  g.bezierCurveTo(hx + 26, hy + 34, 82 + 26 * c, -132, 74 + 26 * c, -100)
  g.closePath()
  const n = g.createLinearGradient(hx - 26, 0, hx + 28, 0)
  n.addColorStop(0, '#7f5a39')
  n.addColorStop(0.45, '#b69a72')
  n.addColorStop(1, '#bcbdb3')
  g.fillStyle = n
  g.fill()
  for (let i = 0; i < 5; i++) {
    g.fillStyle = FEATHER.dark
    g.beginPath()
    g.ellipse(mix(16, hx - 16, i / 4.6), mix(-136, hy + 14, i / 4.6), 3.4, 7.5, 0.6 - i * 0.12, 0, 7)
    g.fill()
  }
  // the throat runs into the breast with no seam
  g.save()
  body(g, c)
  g.clip()
  const m = g.createRadialGradient(56 + 20 * c, -112, 10, 52 + 20 * c, -108, 50 + 8 * c)
  m.addColorStop(0, '#bcbdb3')
  m.addColorStop(0.6, 'rgb(188 189 179 / 0.92)')
  m.addColorStop(1, 'rgb(188 189 179 / 0)')
  g.fillStyle = m
  g.fillRect(-10, -166, 140, 120)
  g.restore()
  if (p.wing < 0.02) wing(g, 0)
  g.save()
  g.translate(hx, hy)
  g.rotate(-0.62 * p.call + p.tilt)
  head(g, p)
  g.restore()
  if (p.wing >= 0.02) wing(g, p.wing)
  g.restore()
}
function head(g: G, p: Pose) {
  const o = p.beak * 0.62 + (p.chew ? 0.12 * p.chew : 0)
  // beak, lower then upper
  g.save()
  g.translate(18, 4)
  g.save()
  g.rotate(o * 0.75)
  g.fillStyle = '#c17d5e'
  g.beginPath()
  g.moveTo(-4, -2)
  g.lineTo(27, 1)
  g.quadraticCurveTo(14, 11, -4, 10)
  g.fill()
  g.restore()
  if (o > 0.05) {
    g.fillStyle = '#7d2f34'
    g.beginPath()
    g.moveTo(-6, -2)
    g.lineTo(20 * Math.cos(o * 0.4), -20 * Math.sin(o * 0.4))
    g.quadraticCurveTo(10, 2, 20 * Math.cos(o * 0.7), 20 * Math.sin(o * 0.7))
    g.lineTo(-6, 5)
    g.fill()
    g.strokeStyle = '#e98f86'
    g.lineWidth = 3.4
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(-2, 3)
    g.quadraticCurveTo(8, 1 + o * 3, 15, -1 + o * 4)
    g.stroke()
  }
  g.rotate(-o * 0.45)
  g.fillStyle = FEATHER.beak
  g.beginPath()
  g.moveTo(-5, -10)
  g.quadraticCurveTo(16, -10, 32, 1)
  g.lineTo(-5, 3)
  g.fill()
  g.fillStyle = '#8c5140'
  g.beginPath()
  g.ellipse(8, -4, 3, 1.5, 0.2, 0, 7)
  g.fill()
  g.restore()
  // skull: grey face, brown crown, a rust line through the eye
  g.beginPath()
  g.ellipse(0, 0, 27, 22, 0, 0, 7)
  g.fillStyle = '#bdbeb4'
  g.fill()
  g.save()
  g.clip()
  g.fillStyle = '#6b4729'
  g.beginPath()
  g.ellipse(-8, -19, 34, 13, 0.1, 0, 7)
  g.fill()
  g.fillStyle = FEATHER.dark
  for (let i = 0; i < 4; i++) {
    g.beginPath()
    g.ellipse(-20 + i * 9, -17 + (i % 2) * 3, 5, 2, 0.1, 0, 7)
    g.fill()
  }
  g.strokeStyle = '#a4552e'
  g.lineWidth = 7
  g.beginPath()
  g.moveTo(-30, 4)
  g.quadraticCurveTo(-10, -4, 4, -2)
  g.stroke()
  g.fillStyle = '#efe6d0'
  g.beginPath()
  g.ellipse(6, 17, 16, 6, 0, 0, 7)
  g.fill()
  g.restore()
  // the eye
  const open = 1 - p.blink
  g.fillStyle = '#f3ead6'
  g.beginPath()
  g.ellipse(8, -4, 8.6, 8.6 * Math.max(0.12, open), 0, 0, 7)
  g.fill()
  if (open > 0.3) {
    g.fillStyle = '#a45f22'
    g.beginPath()
    g.ellipse(9 + p.look * 1.8, -4, 6.4, 6.4 * open, 0, 0, 7)
    g.fill()
    g.fillStyle = '#1c100b'
    g.beginPath()
    g.ellipse(9.5 + p.look * 2.4, -4, 4, 4 * open, 0, 0, 7)
    g.fill()
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(11 + p.look * 2, -6, 1.6, 0, 7)
    g.fill()
  }
}
/** His back: no face anywhere. */
function behind(g: G, p: Pose) {
  leg(g, 16, 0, 0)
  leg(g, -14, 0, 0)
  g.beginPath()
  g.ellipse(0, -90, 62, 56, 0, 0, 7)
  const k = g.createLinearGradient(0, -150, 0, -34)
  k.addColorStop(0, '#7a5433')
  k.addColorStop(1, '#a47a4c')
  g.fillStyle = k
  g.fill()
  g.save()
  g.clip()
  for (let r = 0; r < 7; r++) for (let i = -4; i < 5; i++) {
    const x = i * 17 + (r % 2) * 8
    const y = -146 + r * 17
    g.fillStyle = FEATHER.buff
    g.beginPath()
    g.ellipse(x, y, 8, 11, 0, 0, 7)
    g.fill()
    g.fillStyle = FEATHER.dark
    g.beginPath()
    g.ellipse(x, y - 2, 5, 8.4, 0, 0, 7)
    g.fill()
  }
  g.restore()
  for (const s of [-1, 1]) {
    g.fillStyle = FEATHER.rust
    g.beginPath()
    g.ellipse(s * 50, -84, 17, 46, s * 0.16, 0, 7)
    g.fill()
    g.fillStyle = '#7c3c20'
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      g.ellipse(s * 52, -112 + i * 18, 6, 8, s * 0.2, 0, 7)
      g.fill()
    }
  }
  g.fillStyle = FEATHER.dark
  g.beginPath()
  g.moveTo(-17, -66)
  g.quadraticCurveTo(0, -20, 17, -66)
  g.fill()
  g.fillStyle = '#7a5433'
  g.beginPath()
  g.moveTo(-46, -122)
  g.bezierCurveTo(-30, -138, -25, -158, -23, -178)
  g.lineTo(23, -178)
  g.bezierCurveTo(25, -158, 30, -138, 46, -122)
  g.quadraticCurveTo(0, -112, -46, -122)
  g.fill()
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? FEATHER.buff : FEATHER.dark
    g.beginPath()
    g.ellipse([-20, -7, 7, 20, -13, 13][i], [-132, -138, -134, -130, -152, -152][i], 3.4, 8, 0, 0, 7)
    g.fill()
  }
  g.beginPath()
  g.ellipse(0, -178 + p.lean * 20, 25, 22, 0, 0, 7)
  g.fillStyle = '#6b4729'
  g.fill()
  g.fillStyle = FEATHER.dark
  for (let i = 0; i < 9; i++) {
    g.beginPath()
    g.ellipse(-14 + (i % 3) * 14, -190 + Math.floor(i / 3) * 13, 3, 6, 0, 0, 7)
    g.fill()
  }
}

/** A gummy worm between two points, one end free. */
export function worm(g: G, x: number, y: number, k: number, t: number, len = 1) {
  g.save()
  g.translate(x, y)
  g.lineCap = 'round'
  g.lineWidth = 9 * k
  const n = 12
  const m = Math.max(2, Math.round(n * len))
  for (let i = 0; i < m; i++) {
    const a = (i / n) * 46 * k
    const b = ((i + 1) / n) * 46 * k
    g.strokeStyle = i < n / 2 ? '#e2413b' : '#f7b52c'
    g.beginPath()
    g.moveTo(Math.sin(i * 0.8 + t * 5) * 4 * k, a)
    g.lineTo(Math.sin((i + 1) * 0.8 + t * 5) * 4 * k, b)
    g.stroke()
  }
  g.restore()
}

// ------------------------------------------------ the meadow
interface Blade { x: number; y: number; h: number; w: number; c: string; a: number; v: number; ph: number; s: number }
interface Wave { t: number; k: number }
const STRAW = ['#e2bd62', '#d0a244', '#c18f37', '#eccf83', '#a9792c', '#d9b257']
export class Meadow {
  far: Blade[] = []
  near: Blade[] = []
  private waves: Wave[] = []
  /** He breathes in and the grass leans to him: 0 to 1. */
  inhale = 0
  /** Nothing moves at all. */
  frozen = 0
  cx = 0
  constructor(private calm: boolean) {}
  lay(W: number, y: number, cx: number, k: number) {
    this.cx = cx
    const make = (n: number, near: boolean) => Array.from({ length: n }, (_, i): Blade => {
      const x = ((i + seed(i + (near ? 900 : 0))) / n) * (W + 80) - 40
      const d = Math.abs(x - cx) / (150 * k)
      // a clearing where he stands, so that all of him is seen
      const open = near ? clamp(d - 0.55, 0.16, 1) : clamp(0.55 + d * 0.4, 0, 1)
      return { x, y: y + (near ? 16 + seed(i + 5) * 26 : -6 + seed(i + 3) * 18) * k, h: (near ? 88 : 178) * (0.6 + seed(i + 71) * 0.62) * open * k, w: (near ? 8 : 6.4) * (0.7 + seed(i + 13) * 0.6) * k, c: STRAW[Math.floor(seed(i + (near ? 41 : 7)) * STRAW.length)], a: 0, v: 0, ph: seed(i + 33) * 7, s: seed(i + 90) - 0.5 }
    })
    this.far = make(Math.round(clamp(W / 5.2, 90, 270)), false)
    this.near = make(Math.round(clamp(W / 8, 56, 180)), true)
  }
  /** His voice crosses the grass from the inside out. */
  blast(k: number) { this.waves.push({ t: 0, k }) }
  step(dt: number, clock: number) {
    for (const w of this.waves) w.t += dt
    this.waves = this.waves.filter((w) => w.t < 1.4)
    if (this.frozen) return
    for (const l of [this.far, this.near]) for (const b of l) {
      const dx = b.x - this.cx
      const side = Math.sign(dx || 1)
      const r = Math.abs(dx)
      let f = 0
      for (const w of this.waves) {
        const front = w.t * 2300
        if (front > r) f += side * w.k * Math.exp(-w.t * 3.4) * Math.exp(-r / 1500)
      }
      const goal = this.calm ? clamp(f * 1.5, -1, 1) : f * 2.1 - side * this.inhale * 0.34 * Math.exp(-r / 420) + Math.sin(clock * 0.8 + b.ph + b.x * 0.006) * 0.05
      b.v += ((goal - b.a) * 46 - b.v * 7.4) * dt
      b.a = clamp(b.a + b.v * dt, -1.42, 1.42)
    }
  }
  draw(g: G, near: boolean) {
    for (const b of near ? this.near : this.far) {
      if (b.h < 4) continue
      const a = b.a + b.s * 0.42
      const tx = b.x + Math.sin(a) * b.h
      const ty = b.y - Math.cos(a) * b.h
      const mx = b.x + Math.sin(a * 0.36) * b.h * 0.55
      const my = b.y - Math.cos(a * 0.36) * b.h * 0.55
      g.fillStyle = b.c
      g.beginPath()
      g.moveTo(b.x - b.w / 2, b.y)
      g.quadraticCurveTo(mx - b.w * 0.42, my, tx, ty)
      g.quadraticCurveTo(mx + b.w * 0.42, my, b.x + b.w / 2, b.y)
      g.fill()
      // every fifth one carries seed
      if (b.ph > 5.6) {
        g.save()
        g.translate(tx, ty)
        g.rotate(a)
        g.fillStyle = '#8f6527'
        for (let i = 0; i < 4; i++) {
          g.beginPath()
          g.ellipse((i % 2 ? 1 : -1) * b.w * 0.42, i * b.w * 0.9, b.w * 0.34, b.w * 0.72, (i % 2 ? 1 : -1) * 0.4, 0, 7)
          g.fill()
        }
        g.restore()
      }
    }
  }
}

// ------------------------------------------------ padding
/** Buttoned cushion, one diamond at a time. Drawn once and kept. */
export function padding(g: G, x: number, y: number, w: number, h: number, s: number, tone: [string, string, string]) {
  const [hi, mid, lo] = tone
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  g.fillStyle = mid
  g.fillRect(x, y, w, h)
  const v = s * 1.16
  for (let r = -1; r * v < h + v; r++) for (let i = -1; i * s < w + s; i++) for (const o of [0, 0.5]) {
    const cx = x + (i + o) * s
    const cy = y + (r + o) * v
    const q = g.createRadialGradient(cx - s * 0.13, cy - v * 0.16, s * 0.04, cx, cy, s * 0.6)
    q.addColorStop(0, hi)
    q.addColorStop(0.55, mid)
    q.addColorStop(1, lo)
    g.fillStyle = q
    g.beginPath()
    g.moveTo(cx, cy - v / 2)
    g.quadraticCurveTo(cx + s * 0.2, cy - v * 0.2, cx + s / 2, cy)
    g.quadraticCurveTo(cx + s * 0.2, cy + v * 0.2, cx, cy + v / 2)
    g.quadraticCurveTo(cx - s * 0.2, cy + v * 0.2, cx - s / 2, cy)
    g.quadraticCurveTo(cx - s * 0.2, cy - v * 0.2, cx, cy - v / 2)
    g.fill()
  }
  for (let r = -1; r * v < h + v; r++) for (let i = -1; i * s < w + s; i++) for (const o of [0, 0.5]) {
    const cx = x + (i + o + 0.5) * s
    const cy = y + (r + o) * v
    g.fillStyle = 'rgb(90 55 35 / 0.35)'
    g.beginPath()
    g.arc(cx + 1.2, cy + 1.8, s * 0.052, 0, 7)
    g.fill()
    g.fillStyle = hi
    g.beginPath()
    g.arc(cx, cy, s * 0.045, 0, 7)
    g.fill()
  }
  g.restore()
}
export const CREAM: [string, string, string] = ['#fbf1d9', '#eddcb9', '#cfae86']

// ------------------------------------------------ letters that got away
interface Bit { ch: string; x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; floor: number; done: boolean }
export class Letters {
  all: Bit[] = []
  clear() { this.all = [] }
  add(ch: string, x: number, y: number, s: number, push: number, floor: number) {
    if (!ch.trim()) return
    this.all.push({ ch, x, y, vx: push * (260 + Math.random() * 420), vy: -120 - Math.random() * 260, a: 0, va: push * (Math.random() * 5 + 1), s, floor: floor + Math.random() * 16, done: false })
    if (this.all.length > 90) this.all.shift()
  }
  step(dt: number, x0: number, x1: number) {
    for (const b of this.all) {
      if (b.done) continue
      b.vy += 1500 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.a += b.va * dt
      if (b.x < x0) (b.x = x0), (b.vx *= -0.3)
      if (b.x > x1) (b.x = x1), (b.vx *= -0.3)
      if (b.y > b.floor) {
        b.y = b.floor
        if (Math.abs(b.vy) < 160) b.done = true
        b.vy *= -0.32
        b.vx *= 0.5
        b.va *= 0.4
      }
    }
  }
  /** The grass throws them a little when he shouts again. */
  shake(k: number, cx: number) {
    for (const b of this.all) if (b.done) (b.done = false), (b.vy = -160 * k - Math.random() * 90), (b.vx = Math.sign(b.x - cx) * 150 * k)
  }
  draw(g: G) {
    g.fillStyle = INK
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    for (const b of this.all) {
      g.save()
      g.translate(b.x, b.y - b.s * 0.3)
      g.rotate(b.a)
      g.font = `900 ${b.s}px Archivo, sans-serif`
      g.fillText(b.ch, 0, b.s * 0.3)
      g.restore()
    }
  }
}

// ------------------------------------------------ the four below
const eye = (g: G, x: number, y: number, r: number, open: number, c = '#f6d58a') => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, r, Math.max(r * 0.14, r * open), 0, 0, 7)
  g.fill()
  if (open > 0.35) {
    g.fillStyle = '#14100d'
    g.beginPath()
    g.ellipse(x, y, r * 0.34, r * 0.8 * open, 0, 0, 7)
    g.fill()
  }
}
/** One cell as its camera sees it, in a box of 200 × 150. a: 1 beside itself, 0 sitting and listening. */
export function cell(g: G, i: number, a: number, t: number, sing: number) {
  const back = ['#86ab9a', '#b3a874', '#9190bd', '#bd948a'][i]
  const k = g.createLinearGradient(0, 0, 0, 150)
  k.addColorStop(0, back)
  k.addColorStop(1, '#5b4f44')
  g.fillStyle = k
  g.fillRect(0, 0, 200, 150)
  g.fillStyle = 'rgb(0 0 0 / 0.22)'
  g.beginPath()
  g.moveTo(0, 150)
  g.lineTo(26, 112)
  g.lineTo(174, 112)
  g.lineTo(200, 150)
  g.fill()
  const sway = Math.sin(t * 2.1) * sing * (1 - a)
  const rush = Math.sin(t * 5.2 + i) * a
  const D = '#15110f'
  g.fillStyle = D
  g.lineCap = 'round'
  g.lineJoin = 'round'
  if (i === 0) {
    // jaws: a block of a head that is mostly mouth
    const x = 100 + rush * 22 + sway * 5
    const y = mix(94, 74 + Math.abs(rush) * 8, a)
    const o = a * (0.5 + 0.5 * Math.abs(Math.sin(t * 4.4)))
    g.beginPath()
    g.ellipse(x - 4, y + 44, 66, 42, 0, 0, 7)
    g.fill()
    for (const s of [-1, 1]) {
      g.save()
      g.translate(x, y + 6)
      g.rotate(s < 0 ? -o * 0.32 + sway * 0.04 : o * 0.36 + sway * 0.04)
      g.fillStyle = D
      g.beginPath()
      if (s < 0) { g.moveTo(-52, 4); g.bezierCurveTo(-54, -44, 20, -50, 66, 4) } else { g.moveTo(-50, -2); g.bezierCurveTo(-40, 32, 20, 32, 62, -2) }
      g.fill()
      g.fillStyle = '#efe2c4'
      for (let n = 0; n < 9; n++) {
        const q = -34 + n * 11
        g.beginPath()
        g.moveTo(q - 5, s < 0 ? 3 : -1)
        g.lineTo(q, s < 0 ? 3 + 9 * (0.35 + 0.65 * o) : -1 - 9 * (0.35 + 0.65 * o))
        g.lineTo(q + 5, s < 0 ? 3 : -1)
        g.fill()
      }
      if (s < 0) eye(g, 4, -20, 6.5, a > 0.4 ? 1 : 0.42)
      g.restore()
    }
  } else if (i === 1) {
    // claws: a dome of plates, and four hooks on the bars
    const x = 100 - rush * 18 + sway * 4
    const y = mix(120, 104 - Math.abs(rush) * 10, a)
    g.beginPath()
    g.moveTo(x - 74, y + 34)
    g.bezierCurveTo(x - 76, y - 62, x + 76, y - 62, x + 74, y + 34)
    g.fill()
    g.strokeStyle = '#6d654c'
    g.lineWidth = 3
    for (let n = 0; n < 5; n++) {
      g.beginPath()
      g.arc(x, y + 40, 28 + n * 12, Math.PI * 1.12, Math.PI * 1.88)
      g.stroke()
    }
    const hx = x + 34 + sway * 4
    const hy = y - 2 + (1 - a) * 6
    g.fillStyle = D
    g.beginPath()
    g.ellipse(hx, hy, 27, 21, 0, 0, 7)
    g.fill()
    eye(g, hx + 9, hy - 5, 5.6, a > 0.4 ? 1 : 0.35)
    eye(g, hx - 8, hy - 5, 5.6, a > 0.4 ? 1 : 0.35)
    for (const s of [-1, 1]) {
      const px = x + s * 58
      const py = mix(134, 70 + rush * s * 16, a)
      g.fillStyle = D
      g.beginPath()
      g.ellipse(px, py + 6, 19, 14, 0, 0, 7)
      g.fill()
      g.strokeStyle = '#e8d8b2'
      g.lineWidth = 5
      for (let n = -1; n < 2; n++) {
        g.beginPath()
        g.moveTo(px + n * 11, py + 4)
        g.quadraticCurveTo(px + n * 13 - 4, py + 15, px + n * 11 + 3, py + 21)
        g.stroke()
      }
    }
  } else if (i === 2) {
    // the long one: all over the place, and then a neat coil
    g.strokeStyle = D
    for (const [w, c] of [[25, D], [9, '#6d6c96']] as const) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      for (let n = 0; n <= 60; n++) {
        const q = n / 60
        const wx = 100 + Math.sin(q * 9 + t * 2.6) * 78
        const wy = 134 - q * 112 + Math.cos(q * 13 + t * 3.1) * 18
        const ang = q * 15
        const rr = mix(66, 20, q)
        const cx = 100 + Math.cos(ang) * rr + (q > 0.86 ? sway * 6 : 0)
        const cy = 130 - q * 58 + Math.sin(ang) * 10
        const X = mix(cx, wx, a)
        const Y = mix(cy, wy, a)
        if (n) g.lineTo(X, Y)
        else g.moveTo(X, Y)
      }
      g.stroke()
    }
    const hx = mix(112 + sway * 7, 100 + Math.sin(9 + t * 2.6) * 78, a)
    const hy = mix(60, 22 + Math.cos(13 + t * 3.1) * 18, a)
    g.fillStyle = D
    g.beginPath()
    g.ellipse(hx, hy, 26, 17, 0.1, 0, 7)
    g.fill()
    eye(g, hx + 11, hy - 3, 5.4, a > 0.4 ? 1 : 0.4)
    eye(g, hx - 6, hy - 3, 5.4, a > 0.4 ? 1 : 0.4)
  } else {
    // the unseen one: only what it throws, and later the dent it leaves in the cushion
    const f = (n: number, w: number) => Math.sin(t * w + n * 2.1)
    g.save()
    g.translate(mix(100, 100 + f(1, 2.3) * 58, a), mix(122, 66 + f(2, 3.1) * 30, a))
    g.rotate(a * f(3, 1.9) * 1.8)
    g.strokeStyle = '#d8bd8c'
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(-20, -36)
    g.lineTo(-20, 18)
    g.moveTo(-20, -8)
    g.lineTo(20, -8)
    g.lineTo(20, 18)
    g.moveTo(-20, -34)
    g.lineTo(-20, -8)
    g.stroke()
    g.fillStyle = '#b4513a'
    const dent = (1 - a) * 6 + sway * 1.5
    g.beginPath()
    g.moveTo(-18, -19)
    g.quadraticCurveTo(0, -19 + dent * 2, 21, -19)
    g.lineTo(21, -9)
    g.lineTo(-18, -9)
    g.fill()
    g.restore()
    for (let n = 0; n < 3; n++) {
      g.save()
      g.translate(mix(48 + n * 52, 100 + f(n + 4, 2.7) * 80, a), mix(136, 72 + f(n + 7, 2.2) * 50, a))
      g.rotate(a * t * (n - 1.4))
      g.fillStyle = ['#e9dcbc', '#8aa79a', '#d6a54a'][n]
      if (n === 1) { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill() } else g.fillRect(-11, -7, 22, 13)
      g.restore()
    }
  }
  // the bars, and how they take it
  g.strokeStyle = '#8d8574'
  g.lineWidth = 6
  for (let n = 0; n < 7; n++) {
    const x = 12 + n * 29.4
    const b = a * Math.sin(t * 13 + n) * 1.6
    g.beginPath()
    g.moveTo(x, -4)
    g.quadraticCurveTo(x + b, 75, x, 154)
    g.stroke()
  }
}
