// The water of SCP-109, on one small canvas. The stream is the real path of what left the mouth: every step lets go of a
// parcel with the speed it had, so the ribbon bends when the hand turns and its tail falls after the mouth is up.
// Nothing here runs by itself: the page calls step() and draw() only while something moves.
import { BACK, LIP } from './scp109-art'

export type Kind = 'mug' | 'bucket' | 'tub' | 'stand'
interface Shape { a: number; b: number; ry: number; fy: number; el: number; cap: number; c: [string, string, string]; in: string; rim: string }
const SHAPE: Record<Kind, Shape> = {
  mug: { a: 27, b: 23, ry: 196, fy: 250, el: 0.24, cap: 1.7, c: ['#fdf3dc', '#ffffff', '#d9c7a4'], in: '#8d8272', rim: '#3f6fa0' },
  bucket: { a: 64, b: 45, ry: 292, fy: 402, el: 0.2, cap: 5, c: ['#e0a63a', '#f3c867', '#a97a25'], in: '#6d4d18', rim: '#f7d98c' },
  tub: { a: 122, b: 103, ry: 306, fy: 408, el: 0.17, cap: 7, c: ['#4d8f7c', '#74b39d', '#2f6457'], in: '#23463d', rim: '#a5d3c0' },
  stand: { a: 56, b: 62, ry: 58, fy: 410, el: 0.16, cap: 1, c: ['#f3e3c2', '#fff6df', '#c7a878'], in: '#2f4a41', rim: '#fff6df' },
}
interface Vessel { k: Kind; x: number; level: number; from: number; to: number | null; t: number }
interface Parcel { x: number; y: number; vx: number; vy: number; q: number; dt: number; age: number; v0: number; near: boolean }
interface Drop { x: number; y: number; vx: number; vy: number; r: number; floor: number }
export interface View { z: number; top: number; yt: number; W: number; H: number; dpr: number }
const G = 1500
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** Degrees away from standing up, 0 to 180. */
export const tilt = (a: number) => Math.abs((((a % 360) + 540) % 360) - 180)
/** It is nearly full, always: it starts to pour as soon as it leans this much. */
export const flow = (a: number) => ease((tilt(a) - 44) / 56)

export class Water {
  /** Degrees, clockwise. */
  a = 0
  open = false
  now = 0
  /** Everything that has come out, in moments of full flow. */
  out = 0
  /** What is on the floor, and how deep that is. */
  flood = 0
  depth = 0
  drain = false
  night = 0
  half = 400
  main: Vessel = { k: 'mug', x: 34, level: 0, from: 34, to: null, t: 1 }
  gone: Vessel[] = []
  falling = false
  private parcels: Parcel[] = []
  private drops: Drop[] = []
  private landX = 34
  private land = 0
  private spill = 0
  private calmDown = 0
  private beat = 0
  constructor(private calm: boolean, private on: { full(k: Kind): void; glug(): void }) {}

  bring(k: Kind, now = false) {
    const side = this.half + 190
    if (!now) this.gone.push({ ...this.main, from: this.main.x, to: k === 'stand' ? side : -side, t: 0 })
    this.main = { k, x: now ? 0 : side * (k === 'stand' ? -1 : 1), level: 0, from: side * (k === 'stand' ? -1 : 1), to: null, t: now ? 1 : 0 }
    this.spill = 0
  }
  get busy() {
    return this.falling || this.parcels.length > 0 || this.drops.length > 0 || this.gone.length > 0 || this.main.t < 1 || (this.drain && this.flood > 0) || this.calmDown > 0
  }
  /** Where water stops, under a given x. */
  private bed(x: number): { y: number; v: Vessel | null } {
    const v = this.main
    const s = SHAPE[v.k]
    if (v.k !== 'stand' && Math.abs(x - v.x) < s.a * 0.95) return { y: Math.min(this.top(v), s.ry + s.a * s.el * 0.5), v }
    return { y: 412 - this.depth, v: null }
  }
  private top(v: Vessel) {
    const s = SHAPE[v.k]
    return s.ry + (1 - Math.min(1, v.level)) * (s.fy - s.ry) * 0.62
  }

  step(dt: number) {
    this.now += dt
    const t = tilt(this.a)
    let q = this.open ? flow(this.a) : 0
    // upside down it has to breathe in: the water comes in gulps
    if (q > 0.02 && t > 118) {
      const f = (this.now * 2.35) % 1
      if (f < this.beat) this.on.glug()
      this.beat = f
      if (!this.calm) q *= 0.8 + 0.2 * Math.sin(f * Math.PI * 2)
    }
    this.falling = q > 0.02
    const r = (this.a * Math.PI) / 180
    const [dx, dy] = [Math.sin(r), -Math.cos(r)]
    for (const p of this.parcels) {
      p.vy += G * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.age += dt
    }
    if (this.falling || (this.parcels.length && this.parcels[this.parcels.length - 1].q > 0)) {
      const v0 = 38 + 42 * q
      this.parcels.push({ x: dx * LIP, y: dy * LIP, vx: dx * v0, vy: dy * v0 * 0.8 + 16, q: this.falling ? q : 0, dt, age: 0, v0, near: false })
    }
    this.land *= Math.exp(-dt * 9)
    while (this.parcels.length) {
      const p = this.parcels[0]
      const b = this.bed(p.x)
      if (p.y < b.y) break
      this.parcels.shift()
      if (this.parcels[0]) this.parcels[0].near = p.q > 0
      if (p.q <= 0) continue
      this.land = Math.max(this.land, p.q)
      this.landX += (p.x - this.landX) * 0.35
      this.out += p.q * p.dt
      const m = this.main
      if (b.v && m.t >= 1) {
        m.level += (p.q * p.dt) / SHAPE[m.k].cap
        if (m.level > 1) {
          this.spill += p.q * p.dt
          if (m.k === 'tub') this.flood += p.q * p.dt
          else this.flood = Math.min(0.12, this.flood + p.q * p.dt * 0.12)
          if (this.spill > 0.5) this.spill = -1e9, this.on.full(m.k)
        }
      } else this.flood += p.q * p.dt * (m.k === 'tub' && m.t >= 1 ? 1 : 0.06)
      if (!this.calm && this.drops.length < 26 && Math.random() < 0.55 * p.q) {
        const s = Math.random()
        this.drops.push({ x: p.x + (s - 0.5) * 14, y: b.y - 2, vx: (s - 0.5) * 230, vy: -110 - Math.random() * 190, r: 1.6 + Math.random() * 2.4, floor: b.v && Math.abs(s - 0.5) < 0.24 ? b.y : 412 - this.depth })
      }
    }
    for (const d of this.drops) d.vy += G * 0.72 * dt, d.x += d.vx * dt, d.y += d.vy * dt
    this.drops = this.drops.filter((d) => d.y < d.floor)
    // whoever is on duty pushes the thing under the water
    const m = this.main
    if (m.t < 1) {
      m.t = Math.min(1, m.t + dt / 0.85)
      m.x = mix(m.from, m.k === 'stand' ? 0 : this.aim(m.k), 1 - (1 - m.t) ** 3)
    } else if (this.land > 0.05 && m.k !== 'stand') m.x += (this.aim(m.k) - m.x) * (1 - Math.exp(-dt * 6))
    for (const v of this.gone) v.t = Math.min(1, v.t + dt / 0.85), v.x = mix(v.from, v.to!, v.t * v.t)
    this.gone = this.gone.filter((v) => v.t < 1)
    if (this.drain && this.flood > 0) this.flood = Math.max(0, this.flood - dt * (0.5 + this.flood * 1.1))
    const want = this.flood > 2 ? 33 * (1 - Math.exp(-(this.flood - 2) / 6)) : 0
    this.depth = want
    // the surface goes on moving for a little while
    if (this.falling || this.parcels.length) this.calmDown = this.calm ? 0 : 1.6
    else this.calmDown = Math.max(0, this.calmDown - dt)
  }
  private aim(k: Kind) {
    const l = Math.max(12, Math.min(150, this.half - SHAPE[k].a - 8))
    return lim(this.landX, -l, l)
  }

  // ------------------------------------------------------------------ the picture
  private c(r: number, g: number, b: number, a: number) {
    const k = this.night * 0.33
    return `rgba(${Math.round(mix(r, 26, k))},${Math.round(mix(g, 36, k))},${Math.round(mix(b, 74, k))},${a})`
  }
  draw(g: CanvasRenderingContext2D, v: View) {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, g.canvas.width, g.canvas.height)
    const s = v.z * v.dpr
    g.setTransform(s, 0, 0, s, (v.W / 2) * v.dpr, (v.top - v.yt * v.z) * v.dpr)
    const low = v.yt + (v.H - v.top) / v.z + 4
    g.lineCap = 'round'
    g.lineJoin = 'round'
    if (this.flood > 0.01) this.pool(g, low)
    for (const o of this.gone) this.vessel(g, o)
    this.vessel(g, this.main)
    if (this.depth > 7) this.floats(g)
    this.stream(g)
    g.fillStyle = this.c(214, 229, 236, 0.92)
    for (const d of this.drops) {
      g.beginPath()
      g.ellipse(d.x, d.y, d.r * 0.8, d.r * 1.2, 0, 0, 7)
      g.fill()
    }
  }
  private pool(g: CanvasRenderingContext2D, low: number) {
    const D = this.depth
    const w = this.half + 160
    const k = Math.min(1, Math.sqrt(this.flood / 2.3))
    const q = g.createLinearGradient(0, BACK - D, 0, low)
    q.addColorStop(0, this.c(178, 200, 211, 0.93))
    q.addColorStop(0.45, this.c(148, 177, 192, 0.9))
    q.addColorStop(1, this.c(110, 143, 161, 0.92))
    g.fillStyle = q
    g.beginPath()
    if (k < 1) {
      const [rx, ry] = [w * 1.25 * k, 74 * k + 6]
      g.save()
      g.rect(-w, BACK, w * 2, low - BACK)
      g.clip()
      g.beginPath()
      g.ellipse(this.main.x * (1 - k), 408, rx, ry, 0, 0, 7)
      g.fill()
      g.restore()
    } else g.rect(-w, BACK - D, w * 2, low - BACK + D), g.fill()
    if (k < 0.6) return
    const a = (k - 0.6) * 2.5
    // a line of light where it meets the wall, and slow light on top
    if (D > 0) (g.fillStyle = this.c(236, 244, 246, 0.75)), g.fillRect(-w, BACK - D - 1, w * 2, 2.2)
    g.strokeStyle = this.c(238, 246, 248, 0.5 * a)
    g.lineWidth = 2
    g.beginPath()
    for (let i = 0; i < 13; i++) {
      const y = BACK + 10 + ((i * 37) % 100) - D * 0.9
      const x = ((((i * 211) % 997) / 997) * 2 - 1) * this.half + Math.sin(this.now * 0.7 + i * 1.7) * 10
      const l = 16 + (i % 4) * 11 + Math.sin(this.now * 1.1 + i) * 6
      g.moveTo(x - l, y)
      g.quadraticCurveTo(x, y + 2.4, x + l, y)
    }
    g.stroke()
    if (this.land > 0.05) this.rings(g, this.main.k === 'tub' && this.main.level >= 1 ? this.main.x : this.landX, 412 - D, this.main.level >= 1 ? 210 : 90, 0.16, 0.45)
  }
  private rings(g: CanvasRenderingContext2D, x: number, y: number, r: number, el: number, a: number) {
    g.lineWidth = 2
    for (let i = 0; i < 3; i++) {
      const k = this.calm ? 0.25 + i * 0.3 : (this.now * 0.9 + i / 3) % 1
      g.strokeStyle = this.c(240, 247, 249, a * (1 - k) * Math.min(1, this.land * 2))
      g.beginPath()
      g.ellipse(x, y, Math.max(1, k * r), Math.max(1, k * r * el), 0, 0, 7)
      g.stroke()
    }
  }
  private vessel(g: CanvasRenderingContext2D, v: Vessel) {
    const s = SHAPE[v.k]
    const { x } = v
    const at = (f: number, up: boolean): [number, number] => {
      const w = up ? s.a : s.b
      const e = f * 2 - 1
      return [x + w * e, (up ? s.ry : s.fy) + w * s.el * Math.sqrt(Math.max(0, 1 - e * e))]
    }
    const slice = (c: string, f0: number, f1: number) => {
      g.fillStyle = c
      g.beginPath()
      g.moveTo(...at(f0, true))
      for (let i = 0; i <= 8; i++) g.lineTo(...at(mix(f0, f1, i / 8), false))
      for (let i = 8; i >= 0; i--) g.lineTo(...at(mix(f0, f1, i / 8), true))
      g.fill()
    }
    const oval = (c: string, y: number, w: number, line = 0) => {
      g.beginPath()
      g.ellipse(x, y, w, w * s.el, 0, 0, 7)
      if (line) (g.strokeStyle = c), (g.lineWidth = line), g.stroke()
      else (g.fillStyle = c), g.fill()
    }
    if (v.k === 'mug') {
      // the stool under it
      g.fillStyle = '#8d5b2b'
      for (const f of [-1, 1]) g.fillRect(x + f * 34 - 5, 258, 10, 146)
      g.fillRect(x - 34, 338, 68, 8)
      g.fillStyle = '#c98f54'
      g.beginPath()
      g.ellipse(x, 256, 54, 12, 0, 0, 7)
      g.fill()
      g.fillStyle = '#e0ab70'
      g.beginPath()
      g.ellipse(x, 252, 54, 12, 0, 0, 7)
      g.fill()
      g.strokeStyle = s.rim
      g.lineWidth = 7
      g.beginPath()
      g.arc(x + 28, 220, 13, -1.5, 1.6)
      g.stroke()
    } else {
      g.fillStyle = 'rgba(40,10,10,.28)'
      g.beginPath()
      g.ellipse(x, s.fy + 4, s.b * 1.16, s.b * 0.2, 0, 0, 7)
      g.fill()
    }
    slice(s.c[0], 0, 1)
    slice(s.c[1], 0.1, 0.26)
    slice(s.c[2], 0.76, 1)
    if (v.k === 'tub' || v.k === 'bucket') {
      g.strokeStyle = s.c[2]
      g.lineWidth = 3.4
      for (const f of v.k === 'tub' ? [0.34, 0.76] : [0.3]) {
        g.beginPath()
        g.ellipse(x, mix(s.ry, s.fy, f), mix(s.a, s.b, f), mix(s.a, s.b, f) * s.el, 0, 0.06, Math.PI - 0.06)
        g.stroke()
      }
    }
    if (v.k === 'tub') for (const f of [-1, 1]) (g.strokeStyle = s.c[2]), (g.lineWidth = 8), g.beginPath(), g.arc(x + f * (s.a + 1), s.ry + 22, 13, f > 0 ? -1.4 : 1.7, f > 0 ? 1.4 : 4.5), g.stroke()
    if (v.k === 'stand') {
      // a hollow the exact shape of the bottom of the canteen
      oval(s.rim, s.ry - 6, s.a)
      oval(s.in, s.ry - 6, s.a * 0.82)
      g.fillStyle = s.c[2]
      g.fillRect(x - 40, 150, 80, 34)
      g.fillStyle = '#2b1a1c'
      g.font = "800 24px 'Big Shoulders Stencil', sans-serif"
      g.textAlign = 'center'
      g.fillText('SCP-109', x, 176)
      return
    }
    oval(s.in, s.ry, s.a)
    if (v.level > 0.01) {
      g.save()
      g.beginPath()
      g.ellipse(x, s.ry, s.a, s.a * s.el, 0, 0, 7)
      g.clip()
      const y = this.top(v)
      const w = mix(s.b, s.a, Math.min(1, v.level) * 0.7 + 0.3)
      oval(this.c(150, 177, 191, 1), y, w)
      g.fillStyle = this.c(196, 214, 222, 0.85)
      g.beginPath()
      g.ellipse(x - w * 0.18, y - w * s.el * 0.3, w * 0.62, w * s.el * 0.42, 0, 0, 7)
      g.fill()
      if (v === this.main && this.land > 0.05) this.rings(g, this.landX, y, s.a * 0.9, s.el, 0.9)
      g.restore()
    }
    oval(s.rim, s.ry, s.a, v.k === 'mug' ? 3.6 : 4.6)
    // over the brim
    if (v.level >= 1 && v === this.main && (this.land > 0.04 || this.calmDown > 0.9)) {
      for (let i = 0; i < 3; i++) {
        const f = [0.27, 0.55, 0.8][i]
        const [tx, ty] = at(f, true)
        const [bx, by] = at(f, false)
        const w = s.a * [0.07, 0.11, 0.06][i] * (1 + Math.sin(this.now * 5 + i * 2) * 0.14)
        g.fillStyle = this.c(172, 196, 208, 0.78)
        g.beginPath()
        g.moveTo(tx - w * 1.5, ty - 2)
        g.quadraticCurveTo(tx - w * 0.8, ty + 9, bx - w * 0.6, by)
        g.lineTo(bx + w * 0.6, by)
        g.quadraticCurveTo(tx + w * 0.8, ty + 9, tx + w * 1.5, ty - 2)
        g.fill()
        g.strokeStyle = this.c(242, 248, 250, 0.7)
        g.lineWidth = 1.8
        g.setLineDash([16, 12, 8, 20])
        g.lineDashOffset = this.calm ? 0 : -this.now * 190 + i * 9
        g.beginPath()
        g.moveTo(tx - w * 0.3, ty + 4)
        g.lineTo(bx - w * 0.2, by - 4)
        g.stroke()
        g.setLineDash([])
      }
    }
    // the part of it that is under water
    if (this.depth > 1 && v.k !== 'mug') {
      const y = s.fy - this.depth
      const w = mix(s.a, s.b, (y - s.ry) / (s.fy - s.ry)) + 3
      g.fillStyle = this.c(140, 168, 183, 0.72)
      g.beginPath()
      g.ellipse(x, y, w, w * s.el, 0, Math.PI, 0, true)
      g.lineTo(x + s.b + 2, s.fy)
      g.ellipse(x, s.fy, s.b + 2, s.b * s.el + 2, 0, 0, Math.PI)
      g.fill()
      g.strokeStyle = this.c(238, 246, 248, 0.8)
      g.lineWidth = 2
      g.beginPath()
      g.ellipse(x, y, w + 2, w * s.el + 1, 0, 0.05, Math.PI - 0.05)
      g.stroke()
    }
  }
  /** Two notes folded into boats, and a boot that nobody tied up. */
  private floats(g: CanvasRenderingContext2D) {
    g.save()
    g.globalAlpha = lim((this.depth - 7) / 6, 0, 1)
    const L = this.half
    const go = (i: number, x: number, y: number, f: () => void) => {
      g.save()
      g.translate(x + Math.sin(this.now * 0.35 + i * 2) * 16, y - this.depth + Math.sin(this.now * 1.7 + i) * 1.8)
      g.rotate(Math.sin(this.now * 1.2 + i * 1.3) * 0.05)
      f()
      g.restore()
    }
    const wake = (w: number) => {
      g.fillStyle = this.c(120, 150, 166, 0.55)
      g.beginPath()
      g.ellipse(0, 3, w, w * 0.18, 0, 0, 7)
      g.fill()
    }
    const boat = (d: number) => {
      wake(36)
      g.fillStyle = this.c(255, 250, 240, 1)
      g.beginPath()
      g.moveTo(-15, -12)
      g.lineTo(d * 3, -42)
      g.lineTo(17, -12)
      g.fill()
      g.fillStyle = this.c(222, 208, 184, 1)
      g.beginPath()
      g.moveTo(d * 3, -42)
      g.lineTo(17, -12)
      g.lineTo(2, -12)
      g.fill()
      g.fillStyle = this.c(246, 236, 216, 1)
      g.beginPath()
      g.moveTo(-34, -17)
      g.lineTo(34, -17)
      g.lineTo(20, 3)
      g.lineTo(-20, 3)
      g.fill()
      g.strokeStyle = this.c(150, 132, 116, 1)
      g.lineWidth = 1.8
      g.beginPath()
      g.moveTo(-22, -10)
      g.lineTo(18, -10)
      g.moveTo(-18, -4)
      g.lineTo(8, -4)
      g.stroke()
    }
    go(0, -Math.min(230, L * 0.72), 424, () => boat(1))
    if (this.depth > 17) go(1, Math.min(300, L * 0.78), 444, () => boat(-1))
    if (this.depth > 13) go(2, Math.min(190, L * 0.6), 418, () => {
      wake(30)
      g.fillStyle = this.c(43, 26, 28, 1)
      g.beginPath()
      g.moveTo(-12, 2)
      g.lineTo(-14, -30)
      g.lineTo(6, -32)
      g.lineTo(9, -14)
      g.quadraticCurveTo(26, -13, 28, 2)
      g.fill()
      g.fillStyle = this.c(110, 84, 78, 1)
      g.beginPath()
      g.ellipse(-4, -31, 10, 3, -0.08, 0, 7)
      g.fill()
    })
    g.restore()
  }
  private stream(g: CanvasRenderingContext2D) {
    const all = this.parcels
    if (all.length < 2) return
    // cut into the pieces between one stop and the next, newest last
    let run: Parcel[] = []
    const runs: Parcel[][] = []
    for (const p of all) if (p.q > 0) run.push(p)
    else if (run.length) runs.push(run), (run = [])
    if (run.length) runs.push(run)
    for (const r of runs) {
      if (r.length < 2) continue
      const pt = r.map((p) => {
        const v = Math.hypot(p.vx, p.vy) || 1
        const w = Math.max(2.4, (3.5 + 18 * p.q) * Math.sqrt(p.v0 / Math.max(p.v0, v))) * (this.calm ? 1 : 1 + Math.sin(p.age * 34 - this.now * 9) * 0.1 * Math.min(1, p.age * 3))
        return [p.x, p.y, -p.vy / v, p.vx / v, w]
      })
      // the foot of it always reaches what it is falling on
      if (r[0].near) {
        const p = r[0]
        const y = this.bed(p.x).y
        if (y > p.y) pt.unshift([p.x + (p.vx * (y - p.y)) / Math.max(60, p.vy), y, pt[0][2], pt[0][3], pt[0][4] * 1.05])
      }
      const q = g.createLinearGradient(0, -LIP, 0, 400)
      q.addColorStop(0, this.c(186, 206, 215, 0.8))
      q.addColorStop(0.5, this.c(164, 189, 202, 0.88))
      q.addColorStop(1, this.c(150, 178, 192, 0.92))
      g.fillStyle = q
      g.beginPath()
      for (const p of pt) g.lineTo(p[0] + (p[2] * p[4]) / 2, p[1] + (p[3] * p[4]) / 2)
      for (let i = pt.length - 1; i >= 0; i--) g.lineTo(pt[i][0] - (pt[i][2] * pt[i][4]) / 2, pt[i][1] - (pt[i][3] * pt[i][4]) / 2)
      g.fill()
      const line = (k: number, c: string, w: number, dash: number[], off: number) => {
        g.strokeStyle = c
        g.lineWidth = w
        g.setLineDash(dash)
        g.lineDashOffset = off
        g.beginPath()
        for (let i = pt.length - 1; i >= 0; i--) g.lineTo(pt[i][0] + pt[i][2] * pt[i][4] * k, pt[i][1] + pt[i][3] * pt[i][4] * k)
        g.stroke()
      }
      const t = this.calm ? 0 : this.now
      line(-0.4, this.c(96, 128, 146, 0.6), 1.7, [], 0)
      line(0.2, this.c(248, 252, 253, 0.85), 2.2, [46, 26, 14, 34], -t * 520)
      line(-0.08, this.c(228, 239, 243, 0.55), 1.4, [22, 52], -t * 640)
      g.setLineDash([])
      if (r[0].near && this.land > 0.05) {
        // white where it lands
        const [x, y] = pt[0]
        g.fillStyle = this.c(246, 251, 252, 0.8)
        for (let i = 0; i < 4; i++) {
          const j = this.calm ? 0.5 : 0.5 + 0.5 * Math.sin(this.now * 17 + i * 2.1)
          g.beginPath()
          g.ellipse(x + (i - 1.5) * 6.5, y + ((i % 2) - 0.5) * 3, 5 + j * 4, 2.2 + j * 1.6, 0, 0, 7)
          g.fill()
        }
      }
    }
  }
}
