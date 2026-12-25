// SCP-131: the two of them. A drop, a wheel and one eye that never shuts, drawn as something round that can turn: the eye
// travels over the body, the marks on the skin go with it, and the drop leans, stretches and wobbles over the wheel.
// Lengths are centimetres, with the floor at y = 0.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
export const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}
export const sheet = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}
export const oval = (g: G, f: string | CanvasGradient, x: number, y: number, rx: number, ry = rx, r = 0) => {
  g.fillStyle = f
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r, 0, 7)
  g.fill()
}

/** Burnt orange and mustard: light, middle, shade, deep. */
export const SKIN = [['#f0905a', '#d2602a', '#a33f15', '#5f2109'], ['#f6d06a', '#dda62c', '#a87414', '#5f3f07']] as const
export const BLUE = '#2f86de'
/** Radius of the wheel. */
export const WR = 5.3
const EYE = 6.3
const EY = -16.4

export interface Pose {
  who: 0 | 1
  /** 0 looks at us, positive to the right, π is its back. */
  yaw: number
  lean: number
  /** The point of the drop trails behind the rest. */
  tip: number
  /** Positive flattens, negative stretches. */
  sq: number
  /** Size of the eye, 1 at rest. */
  eye: number
  /** Width of the pupil, 0 to 1. */
  pupil: number
  /** Where the iris points, on top of the yaw. */
  gx: number
  gy: number
  wheel: number
}
export const still = (who: 0 | 1, o: Partial<Pose> = {}): Pose => ({ who, yaw: 0, lean: 0, tip: 0, sq: 0, eye: 1, pupil: 0.5, gx: 0, gy: 0, wheel: 0, ...o })

const MARKS = [[0.95, -23.5, 0.8], [1.5, -10.4, 1.2], [2.2, -18.6, 1.5], [2.75, -24.6, 0.9], [3.2, -13.2, 1.3], [3.75, -20.4, 1], [4.3, -9.8, 1.1], [4.7, -22, 0.7], [5.3, -25, 0.8]]
/** Half the width of the drop at a height. */
const girth = (y: number) => (y < -15.4 ? 10.9 * Math.sqrt(lim(1 - ((-15.4 - y) / 16.6) ** 1.35)) : 10.9 * Math.sqrt(lim(1 - ((y + 15.4) / 10.6) ** 2)))

const drop = (g: G, t: number, up: number) => {
  const y = -32.4 - up
  g.beginPath()
  g.moveTo(t - 1, y + 1.1)
  g.quadraticCurveTo(t, y - 0.9, t + 1, y + 1.1)
  g.bezierCurveTo(t * 0.5 + 2.7, -27.4, 10.9, -23.4, 10.9, -15.4)
  g.bezierCurveTo(10.9, -8.8, 6.4, -5, 0, -5)
  g.bezierCurveTo(-6.4, -5, -10.9, -8.8, -10.9, -15.4)
  g.bezierCurveTo(-10.9, -23.4, t * 0.5 - 2.7, -27.4, t - 1, y + 1.1)
  g.closePath()
}
/** The part of a ball that shows out of its socket, from in front (a disc) to the side (half a disc). */
const cap = (g: G, x: number, y: number, r: number, co: number, left: boolean) => {
  g.beginPath()
  g.arc(x, y, r, -Math.PI / 2, Math.PI / 2, left)
  g.ellipse(x, y, r * Math.abs(co), r, 0, Math.PI / 2, -Math.PI / 2, co > 0 ? left : !left)
  g.closePath()
}
const wheel = (g: G, p: Pose, c: readonly string[]) => {
  const [co, si] = [Math.cos(p.yaw), Math.sin(p.yaw)]
  const hw = 2.9 * Math.abs(co)
  const rx = Math.max(0.8, WR * Math.abs(si))
  // a fat little tyre: a disc from the side, a pill from in front
  const full = rx + hw
  g.fillStyle = c[3]
  g.beginPath()
  g.roundRect(-full, -WR * 2, full * 2, WR * 2, Math.min(WR, Math.max(rx, 2.3)))
  g.fill()
  // the tread, seen from in front
  if (hw > 0.8) {
    g.strokeStyle = c[2]
    g.lineWidth = 0.8
    for (let i = 0; i < 8; i++) {
      const a = p.wheel * Math.sign(co || 1) + (i * Math.PI) / 4
      if (Math.cos(a) < 0.1) continue
      g.beginPath()
      g.moveTo(-hw * 0.9, -WR + Math.sin(a) * WR * 0.96)
      g.lineTo(hw * 0.9, -WR + Math.sin(a) * WR * 0.96)
      g.stroke()
    }
  }
  // the side of it, with three dimples that go round
  if (rx > 1.4) {
    const fx = -Math.sign(si * co) * hw
    oval(g, c[2], fx, -WR, rx * 0.8, WR * 0.8)
    oval(g, c[1], fx, -WR, rx * 0.34, WR * 0.34)
    for (let i = 0; i < 3; i++) {
      const a = p.wheel + (i * Math.PI * 2) / 3
      oval(g, c[3], fx + Math.cos(a) * rx * 0.56, -WR + Math.sin(a) * WR * 0.56, rx * 0.14, WR * 0.14)
    }
  }
}
const ball = (g: G, p: Pose, c: readonly string[]) => {
  const A0 = g.globalAlpha
  const [co, si] = [Math.cos(p.yaw), Math.sin(p.yaw)]
  const r = EYE * p.eye
  const x = si * 6.4
  const y = EY - (p.eye - 1) * 2
  const left = si < 0
  // the rim it sits in
  g.fillStyle = c[2]
  cap(g, x - si * 0.5, y, r + 1.25, co, left)
  g.fill()
  g.save()
  cap(g, x, y, r, co, left)
  const w = g.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.1, x, y, r * 1.05)
  w.addColorStop(0, '#fffefa')
  w.addColorStop(0.62, '#f6eee0')
  w.addColorStop(1, '#c9b79d')
  g.fillStyle = w
  g.fill()
  g.clip()
  const ya = p.yaw + p.gx
  const [dx, dy, dz] = [Math.sin(ya) * Math.cos(p.gy), -Math.sin(p.gy), Math.cos(ya) * Math.cos(p.gy)]
  if (dz > -0.25) {
    const [ix, iy, ir] = [x + dx * r * 0.7, y + dy * r * 0.7, r * 0.7]
    const flat = Math.max(0.16, dz * 0.9 + 0.1)
    g.save()
    g.translate(ix, iy)
    g.rotate(Math.atan2(dy, dx))
    g.scale(flat, 1)
    const b = g.createRadialGradient(0, 0, ir * 0.15, 0, 0, ir)
    b.addColorStop(0, '#9bdcff')
    b.addColorStop(0.5, '#46a2ee')
    b.addColorStop(0.86, '#1f6cc2')
    b.addColorStop(1, '#123f7a')
    oval(g, b, 0, 0, ir)
    g.strokeStyle = 'rgb(214 241 255 / 0.32)'
    g.lineWidth = ir * 0.05
    g.beginPath()
    for (let i = 0; i < 18; i++) {
      const a = i * 0.349 + 0.1
      const o = 0.72 + rnd(i) * 0.2
      g.moveTo(Math.cos(a) * ir * 0.42, Math.sin(a) * ir * 0.42)
      g.lineTo(Math.cos(a) * ir * o, Math.sin(a) * ir * o)
    }
    g.stroke()
    oval(g, '#0c1322', 0, 0, ir * mix(0.24, 0.8, lim(p.pupil)))
    g.restore()
    // the strip light of the ceiling, always in the same place
    g.globalAlpha = A0 * 0.92 * lim(dz * 2 + 0.3)
    g.fillStyle = '#fff'
    g.beginPath()
    g.roundRect(mix(ix, x, 0.5) - r * 0.44, mix(iy, y, 0.5) - r * 0.5, r * 0.46, r * 0.17, r * 0.08)
    g.fill()
    g.globalAlpha *= 0.55
    oval(g, '#fff', mix(ix, x, 0.4) + r * 0.26, mix(iy, y, 0.4) + r * 0.32, r * 0.09)
  }
  // the shade of the rim
  g.globalAlpha = A0 * 0.2
  g.strokeStyle = c[3]
  g.lineWidth = r * 0.3
  g.beginPath()
  g.arc(x, y + r * 0.12, r * 1.06, Math.PI * 1.08, Math.PI * 1.92)
  g.stroke()
  g.restore()
}
/** One of them, standing at the origin. `part` leaves only the eye, for floors that give back little else. */
export function pod(g: G, p: Pose, part: 'all' | 'eye' = 'all'): void {
  const c = SKIN[p.who]
  const co = Math.cos(p.yaw)
  const A0 = g.globalAlpha
  g.save()
  g.scale(1 + p.sq * 0.55, 1 - p.sq)
  if (part === 'all') wheel(g, p, c)
  g.translate(0, -WR)
  g.rotate(p.lean)
  g.translate(0, WR)
  if (part === 'eye') {
    if (co > -0.35) ball(g, p, c)
    g.restore()
    return
  }
  if (co < 0) ball(g, p, c)
  drop(g, p.tip * 5, Math.max(0, -p.sq) * 3)
  const b = g.createRadialGradient(-4.4, -21, 1, -0.5, -14.6, 17)
  b.addColorStop(0, c[0])
  b.addColorStop(0.45, c[1])
  b.addColorStop(0.92, c[2])
  b.addColorStop(1, c[2])
  g.fillStyle = b
  g.fill()
  g.save()
  g.clip()
  for (const [a, y, r] of MARKS) {
    const q = Math.cos(p.yaw + a)
    if (q > 0.05) (g.globalAlpha = A0 * 0.3 * lim(q * 2)), oval(g, c[2], Math.sin(p.yaw + a) * girth(y) * 0.96, y, r * q, r)
  }
  // light that comes back up from the polished floor
  g.globalAlpha = A0 * 0.5
  const f = g.createRadialGradient(3, -2, 1, 3, -3, 12)
  f.addColorStop(0, '#ffe9c4')
  f.addColorStop(1, 'rgb(255 233 196 / 0)')
  g.fillStyle = f
  g.fillRect(-12, -16, 24, 14)
  g.restore()
  if (co >= 0) ball(g, p, c)
  g.restore()
}

// ------------------------------------------------------------------ how they move
interface Sp { v: number; s: number }
const sp = (v = 0): Sp => ({ v, s: 0 })
const go = (q: Sp, to: number, k: number, c: number, dt: number) => {
  q.s += ((to - q.v) * k - q.s * c) * dt
  q.v += q.s * dt
}
/** One of the two, with a body that is always a little late and a wheel that cannot brake. */
export class Pod {
  x = 0
  /** Towards us, in centimetres of floor; below zero it is behind things. */
  d = 0
  /** Off the floor: on a wall, on a door, on its friend. */
  h = 0
  vx = 0
  vh = 0
  /** Where it would like to be, and in how much of a hurry. */
  goal: { x: number; d: number; h: number; v: number } = { x: 0, d: 0, h: 0, v: 90 }
  /** What it looks at. Without one it looks where it goes. */
  look: { x: number; y: number; z: number } | null = null
  /** Runs free: no goal, only the floor slowing it down. */
  free = false
  /** 0 to 1, each on its own spring. */
  wide = 0
  fear = 0
  pupil = 0.5
  /** Turns it makes on the spot, in radians still to go. */
  spin = 0
  tilt = 0
  back = false
  /** Rolls back with its eye on what it left. */
  hold: number | null = null
  talk = 0
  loud = 0
  marks: { a: number; t: number; k: number }[] = []
  private yaw = sp()
  private lean = sp()
  private tip = sp()
  private sq = sp()
  private eye = sp(1)
  private pu = sp(0.5)
  private gx = sp()
  private gy = sp()
  private wheel = 0
  private t = 0
  private ax = 0
  constructor(readonly who: 0 | 1, x = 0, d = 0) {
    this.x = this.goal.x = x
    this.d = this.goal.d = d
    this.t = who * 3.7
  }
  /** One syllable: it jumps through the body, and marks fly off the point of the drop. */
  chirp(k: number) {
    this.sq.s -= 1.5 + k * 1.6
    this.tip.s += (Math.random() - 0.5) * 22
    this.talk = 0.2
    this.loud = k
    for (let i = 0; i < 3; i++) this.marks.push({ a: (i - 1) * 0.62 + (Math.random() - 0.5) * 0.3, t: 0, k })
    if (this.marks.length > 18) this.marks.splice(0, 3)
  }
  bump(v: number) {
    this.sq.s += v
  }
  /** Straight to a place, with nothing left over from before. */
  put(x: number, d = this.d, h = 0) {
    Object.assign(this, { x, d, h, vx: 0, vh: 0 })
    Object.assign(this.goal, { x, d, h })
  }
  step(dt: number, calm: boolean) {
    this.t += dt
    const g = this.goal
    const was = this.vx
    if (this.free) this.vx *= Math.exp(-0.22 * dt)
    else if (calm) {
      // short, even steps, and it stops where it meant to
      const to = lim((g.x - this.x) * 3.2, -g.v * 0.7, g.v * 0.7)
      this.vx += (to - this.vx) * Math.min(1, dt * 9)
    } else {
      // it pushes until it is nearly there, and then has to lean the other way
      const push = lim((g.x - this.x) * 26 - this.vx * 5.4, -g.v * 5.5, g.v * 5.5)
      this.vx = lim(this.vx + push * dt, -g.v, g.v)
    }
    this.x += this.vx * dt
    this.d += (g.d - this.d) * Math.min(1, dt * 5)
    if (calm) this.h += (g.h - this.h) * Math.min(1, dt * 5)
    else {
      this.vh += (lim((g.h - this.h) * 60, -900, 900) - this.vh * 11) * dt
      this.h += this.vh * dt
      if (this.h < 0 && g.h <= 0) (this.h = 0), this.vh < -20 && this.bump(-this.vh * 0.02), (this.vh = 0)
    }
    this.wheel += ((this.vx + this.vh * 0.6) * dt) / WR
    this.ax += (((this.vx - was) / Math.max(dt, 0.001)) - this.ax) * Math.min(1, dt * 12)
    const m = calm ? 0.25 : 1
    const breath = Math.sin(this.t * 2.3)
    go(this.lean, lim(this.ax * 0.0011, -0.62, 0.62) * m + this.tilt * (calm ? 0.6 : 1) + (Math.abs(this.vx) < 6 ? breath * 0.02 * m : 0), 95, calm ? 18 : 7.5, dt)
    go(this.tip, (lim(-this.vx * 0.004, -0.8, 0.8) - this.lean.v * 0.8) * m, 130, calm ? 20 : 6.5, dt)
    go(this.sq, (this.fear * 0.05 + breath * 0.012) * m - this.wide * 0.05, 210, 13, dt)
    // the body turns after the eye does
    let yaw = lim(this.vx * 0.03, -1.12, 1.12)
    let gx = 0
    let gy = 0
    if (this.look) {
      const [lx, ly] = [this.look.x - this.x, this.look.y - (this.h + 16)]
      const to = Math.atan2(lx, Math.max(8, this.look.z))
      if (Math.abs(this.vx) < 45 || this.hold !== null) yaw = lim(to, -1.25, 1.25)
      gx = lim(to - this.yaw.v, -0.75, 0.75)
      gy = lim(Math.atan2(ly, Math.hypot(lx, this.look.z)), -0.62, 0.72)
    } else gx = lim(yaw - this.yaw.v, -0.6, 0.6)
    if (this.hold !== null) yaw = this.hold
    if (this.back) yaw = Math.PI * (this.yaw.v < 0 ? -1 : 1)
    if (this.spin) {
      const d = Math.sign(this.spin) * Math.min(Math.abs(this.spin), dt * (calm ? 4 : 11))
      this.spin -= d
      this.yaw.v += d
      this.yaw.s = 0
    } else {
      // the short way round
      const turn = Math.round((yaw - this.yaw.v) / (Math.PI * 2)) * Math.PI * 2
      if (!this.back) this.yaw.v += turn
      go(this.yaw, yaw, calm ? 60 : 85, calm ? 16 : 12, dt)
    }
    // small quick jumps: an eye that never shuts still looks about
    const dart = this.look || calm ? 0 : Math.sin(Math.floor(this.t * 1.1) * 12.9) * 0.22
    go(this.gx, gx + dart, 320, 28, dt)
    go(this.gy, gy, 320, 28, dt)
    go(this.eye, 1 + this.wide * 0.3 + this.fear * 0.12, 150, calm ? 22 : 11, dt)
    go(this.pu, this.pupil + this.wide * 0.34, 90, 15, dt)
    this.talk = Math.max(0, this.talk - dt)
    for (const q of this.marks) q.t += dt * 2.7
    this.marks = this.marks.filter((q) => q.t < 1)
  }
  pose(): Pose {
    return { who: this.who, yaw: this.yaw.v, lean: this.lean.v, tip: this.tip.v, sq: lim(this.sq.v, -0.32, 0.42), eye: this.eye.v, pupil: this.pu.v, gx: this.gx.v, gy: this.gy.v, wheel: this.wheel }
  }
  /** Fear shows as a shiver, fast and small. */
  shiver(calm: boolean) {
    return calm ? 0 : Math.sin(this.t * 58 + this.who) * 0.35 * lim(this.fear * 1.6 - 0.5)
  }
  draw(g: G, calm = false, part: 'all' | 'eye' = 'all') {
    g.save()
    g.translate(this.x + this.shiver(calm), -this.h)
    pod(g, this.pose(), part)
    g.restore()
  }
  /** What the ears miss: short strokes off the point of the drop, thicker and closer together as it gets worse. */
  chat(g: G) {
    if (!this.marks.length) return
    const p = this.pose()
    g.save()
    g.translate(this.x, -this.h - WR)
    g.rotate(p.lean)
    g.translate(p.tip * 5, -28)
    g.strokeStyle = SKIN[this.who][2]
    g.lineCap = 'round'
    for (const q of this.marks) {
      const r = 3.6 + q.t * (5 + q.k * 5)
      const l = (1.6 + q.k * 2.6) * (1 - q.t * 0.5)
      g.globalAlpha = 1 - q.t * q.t
      g.lineWidth = 0.75 + q.k * 0.6
      g.beginPath()
      g.moveTo(Math.sin(q.a) * r, -Math.cos(q.a) * r)
      g.lineTo(Math.sin(q.a) * (r + l), -Math.cos(q.a) * (r + l))
      g.stroke()
    }
    g.restore()
  }
}
