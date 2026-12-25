// His right flank from a hand's breadth away: hair that lies where the fingers leave it, lamps that go by underneath, and
// a door the size of a matchbox. In December 2016 nobody can see who comes out. The low sun can: it throws their shadows
// on his side. (In January they are in full colour, for whoever works here.)
import { clamp, mix, rnd, ss, type G } from './pv2952-dog'

export type Kind = 'hat' | 'pair' | 'trunk' | 'gran' | 'brolly' | 'pie' | 'mouse' | 'tall' | 'flute' | 'last'
export interface Rider { kind: Kind; x: number; dir: -1 | 1; v: number; step: number; wait: number; hue: number; back?: boolean; gone?: boolean; stop?: number }

const COLS = [['#f8b264', '#e88d3a', '#c96a27'], ['#fffaf0', '#f8e4c8', '#dcb893']]
const COAT = ['#b3375f', '#2f6f8f', '#5c8f3f', '#7d4fa0', '#c4622d', '#39406b', '#a88a1f']

export class Fur {
  w = 0; h = 0
  /** The floor line, the door (middle and size) and how tall three centimetres are. */
  floor = 0; dx = 0; dw = 0; dh = 0; tall3 = 0
  /** 0 to 1: how much of the hair over the door has been drawn aside, and how open it stands. */
  part = 0; open = 0
  lamp = 0; quake = 0; sun = 0; night = 0; seen = false
  /** The train under the hair: where it is (0 standing here, negative still to come), and its lamps. */
  train = -3; lights = 0; lean = 0
  riders: Rider[] = []
  /** The old lady behind her lamp. */
  gran = 0
  breath = 0
  private n = 0
  private x = new Float32Array(0); private y = new Float32Array(0); private len = new Float32Array(0)
  private lx = new Float32Array(0); private ly = new Float32Array(0); private p = new Float32Array(0)
  private near = new Uint8Array(0); private col = new Uint8Array(0)
  private rows: number[] = []
  private t = 0

  size(w: number, h: number): void {
    if (w === this.w && h === this.h) return
    this.w = w; this.h = h
    this.floor = h * (w < h ? 0.7 : 0.76); this.dh = Math.min(h * 0.27, w * 0.46); this.dw = this.dh * 0.7
    this.dx = w * (w < h ? 0.5 : 0.52); this.tall3 = this.dh * 0.6
    const q = clamp(Math.min(w, h * 1.1) / 900, 0.62, 1.15), gx = 12.5 * q, gy = 11.5 * q, L = 56 * q
    const xs: number[] = [], ys: number[] = [], ls: number[] = [], co: number[] = [], ne: number[] = []
    this.rows = []
    let i = 0
    for (let y = this.floor - L * 0.42; y > -L; y -= gy) {
      this.rows.push(xs.length)
      for (let x = -L; x < w + L; x += gx, i++) {
        const px = x + (rnd(i) - 0.5) * gx * 1.5, py = y + (rnd(i + 7000) - 0.5) * gy, pale = ss(0.46, 0.8, py / this.floor + (rnd(i + 90) - 0.5) * 0.2 + Math.sin(px / w * 5) * 0.04)
        xs.push(px); ys.push(py); ls.push(L * (0.72 + rnd(i + 3) * 0.5)); co.push((pale > 0.5 ? 3 : 0) + Math.floor(rnd(i + 31) * 3))
        ne.push(Math.abs(px - this.dx) < this.dw * 0.72 && py > this.floor - this.dh * 1.16 ? 1 : 0)
      }
    }
    this.rows.push(xs.length)
    this.n = xs.length
    this.x = Float32Array.from(xs); this.y = Float32Array.from(ys); this.len = Float32Array.from(ls); this.col = Uint8Array.from(co); this.near = Uint8Array.from(ne)
    this.lx = new Float32Array(this.n); this.ly = new Float32Array(this.n); this.p = new Float32Array(this.n).fill(this.part > 0.8 ? 1 : 0)
  }
  /** The hand goes over him: from (x, y), by (dx, dy). Answers how much door it uncovered. */
  comb(x: number, y: number, dx: number, dy: number): void {
    const R = Math.max(54, this.dw * 0.62), m = Math.hypot(dx, dy)
    let all = 0, sum = 0
    for (let i = 0; i < this.n; i++) {
      const ax = this.x[i] - x, ay = this.y[i] + this.len[i] * 0.4 - y, d = Math.hypot(ax, ay)
      if (d < R) {
        const f = 1 - (d / R) * (d / R), l = this.len[i]
        this.lx[i] = clamp(this.lx[i] + dx * f * 0.5, -l * 0.9, l * 0.9); this.ly[i] = clamp(this.ly[i] + dy * f * 0.5, -l * 0.9, l * 0.35)
        if (this.near[i] && this.lamp > 0.2) this.p[i] = Math.min(1, this.p[i] + (m * f * (dy > 0 ? 1.15 : 0.6)) / (this.dh * 0.9))
      }
      if (this.near[i]) { all++; sum += this.p[i] }
    }
    if (all) this.part = Math.max(this.part, clamp((sum / all) * 1.28))
  }
  shut(): void { this.part = 0; this.p.fill(0) }
  bare(k = 1): void { this.part = Math.max(this.part, k); for (let i = 0; i < this.n; i++) if (this.near[i]) this.p[i] = Math.max(this.p[i], k) }
  send(kind: Kind, wait = 0, dir: -1 | 1 = rnd(this.riders.length + wait * 3) > 0.5 ? 1 : -1, back = false): Rider {
    const r: Rider = { kind, x: back ? dir * -1 * (this.w * 0.6) : 0, dir, v: 0.95 + rnd(this.riders.length * 5 + 2) * 0.35, step: rnd(this.riders.length) * 3, wait, hue: Math.floor(rnd(this.riders.length * 3 + 1) * COAT.length), back }
    this.riders.push(r)
    return r
  }
  get busy(): number { return this.riders.filter((r) => !r.gone).length }

  tick(dt: number): void {
    this.t += dt
    const k = Math.exp(-dt / 3.2)
    for (let i = 0; i < this.n; i++) { this.lx[i] *= k; this.ly[i] *= k }
    for (const r of this.riders) {
      if (r.gone) continue
      if (r.wait > 0) { r.wait -= dt; continue }
      if (r.stop && r.stop > 0) { r.stop -= dt; continue }
      const v = r.v * this.tall3 * (r.kind === 'gran' ? 0.7 : 1) * (1 - 0.92 * clamp(this.quake * 1.2))
      r.x += r.dir * v * dt; r.step += (v * dt) / this.tall3 * 1.3
      if (r.back ? r.dir * r.x >= 0 : Math.abs(r.x) > Math.max(this.w - this.dx, this.dx) + this.tall3) r.gone = true
    }
    this.riders = this.riders.filter((r) => !r.gone)
  }

  // ------------------------------------------------ the picture
  draw(c: G): void {
    const { w, h, floor, t } = this
    const g = c.createLinearGradient(0, 0, 0, floor)
    g.addColorStop(0, '#c4652a'); g.addColorStop(0.45, '#cf7430'); g.addColorStop(0.72, '#d9a56f'); g.addColorStop(1, '#cfa883')
    c.fillStyle = g; c.fillRect(0, 0, w, floor + 2)
    this.lamps(c, 1)
    if (this.part > 0.04 || this.open > 0) this.door(c)
    this.hair(c)
    // and once more over the hair, fainter: he glows through
    c.save(); c.globalAlpha = 0.62; this.lamps(c, 0.62); c.restore()
    if (this.lamp > 0.02 && this.open < 1) {
      c.save(); c.globalCompositeOperation = 'screen'
      const y = floor - this.dh * 0.5, r = this.dh * (0.95 + 0.06 * Math.sin(t * 2.2)), q = c.createRadialGradient(this.dx, y, 0, this.dx, y, r), a = this.lamp * (1 - this.open * 0.8)
      q.addColorStop(0, `rgb(255 214 110 / ${0.62 * a})`); q.addColorStop(0.5, `rgb(255 170 60 / ${0.26 * a})`); q.addColorStop(1, 'rgb(255 150 40 / 0)')
      c.fillStyle = q; c.fillRect(this.dx - r, y - r, r * 2, r * 2); c.restore()
    }
    this.ground(c)
    this.walkers(c)
    if (this.sun > 0) { c.save(); c.globalCompositeOperation = 'soft-light'; const s = c.createLinearGradient(w, 0, 0, h); s.addColorStop(0, `rgb(255 214 120 / ${0.6 * this.sun})`); s.addColorStop(1, `rgb(255 130 90 / ${0.34 * this.sun})`); c.fillStyle = s; c.fillRect(0, 0, w, h); c.restore() }
    if (this.night > 0) { c.fillStyle = `rgb(44 38 104 / ${0.3 * this.night})`; c.fillRect(0, 0, w, h) }
  }
  /** Carriage lamps, seen through him. */
  private lamps(c: G, k: number): void {
    if (this.lights <= 0.01) return
    const { w, floor, t } = this, n = 9, gap = Math.max(118, w * 0.13), y0 = floor - this.dh * 1.55, s = Math.min(1, this.dh / 200)
    for (let i = -n; i <= n; i++) {
      const x = this.dx + i * gap + this.train * w
      if (x < -120 || x > w + 120) continue
      const sw = this.quake * Math.sin(t * 5 + i * 1.3) * 15 * s, y = y0 + this.quake * Math.cos(t * 6 + i) * 8 * s, a = this.lights * (0.9 - this.quake * 0.3 * (1 + Math.sin(t * 6 + i * 2)))
      c.save(); c.translate(x, y); c.rotate((sw / 100) * 0.8); c.translate(sw, 0)
      const q = c.createRadialGradient(0, 0, 6, 0, 0, 78 * s); q.addColorStop(0, `rgb(255 226 128 / ${a})`); q.addColorStop(1, 'rgb(255 190 70 / 0)'); c.fillStyle = q; c.fillRect(-80 * s, -80 * s, 160 * s, 160 * s)
      c.fillStyle = `rgb(255 238 170 / ${a})`; c.beginPath(); c.roundRect(-40 * s, -31 * s, 80 * s, 62 * s, 22 * s); c.fill()
      c.fillStyle = `rgb(92 44 44 / ${0.75 * a})`
      if (i === 0 && this.gran > 0) { this.knits(c, 58 * s * 1.05, this.gran * k) } else for (let p = 0; p < 1 + (Math.abs(i) % 2); p++) { const hx = (p ? 17 : -10) * s + Math.sin(t + i) * 1.5; c.beginPath(); c.arc(hx, 3 * s, 9 * s, 0, 7); c.fill(); c.beginPath(); c.ellipse(hx, 28 * s, 15 * s, 17 * s, 0, Math.PI, 0); c.fill() }
      c.restore()
    }
  }
  private knits(c: G, s: number, a: number): void {
    const n = Math.sin(this.t * 6) * 0.09
    c.save(); c.globalAlpha = a
    c.beginPath(); c.arc(-0.06 * s, -0.1 * s, 0.19 * s, 0, 7); c.fill(); c.beginPath(); c.arc(-0.12 * s, -0.31 * s, 0.1 * s, 0, 7); c.fill()
    c.beginPath(); c.ellipse(-0.04 * s, 0.52 * s, 0.34 * s, 0.46 * s, 0, Math.PI, 0); c.fill()
    c.strokeStyle = c.fillStyle; c.lineWidth = 0.045 * s; c.lineCap = 'round'
    c.beginPath(); c.moveTo(0.1 * s, (0.33 + n) * s); c.lineTo(0.42 * s, (0.1 - n) * s); c.moveTo(0.4 * s, (0.36 - n) * s); c.lineTo(0.16 * s, (0.08 + n) * s); c.stroke()
    c.fillRect(0.2 * s, 0.26 * s, 0.18 * s, 0.26 * s); c.restore()
  }
  /** Birch bark over thin twigs, benches of petals. */
  private door(c: G): void {
    const { dx, dw, dh, floor } = this, x = dx - dw / 2, y = floor - dh, r = dw * 0.42
    const frame = (k: number) => { c.beginPath(); c.moveTo(x - k, floor); c.lineTo(x - k, y + r); c.bezierCurveTo(x - k, y - k * 1.1, x + dw + k, y - k * 1.1, x + dw + k, y + r); c.lineTo(x + dw + k, floor); c.closePath() }
    c.fillStyle = '#6b3b2a'; frame(dw * 0.12); c.fill(); c.fillStyle = '#e9dcc3'; frame(dw * 0.09); c.fill()
    c.fillStyle = '#5b4a3f'; for (let i = 0; i < 16; i++) { const s = i % 2 ? -1 : 1, q = y + r + rnd(i) * (dh - r); c.fillRect(s < 0 ? x - dw * 0.08 : x + dw * 1.02, q, dw * 0.055, 2.2) }
    c.save(); frame(0); c.clip()
    // inside
    const g = c.createLinearGradient(0, y, 0, floor); g.addColorStop(0, '#ffe9a6'); g.addColorStop(1, '#f2bd62'); c.fillStyle = g; c.fillRect(x, y, dw, dh)
    c.strokeStyle = 'rgb(122 74 44 / 0.5)'; c.lineWidth = Math.max(2, dw * 0.022); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + (i + 0.5) * dw / 6, y); c.quadraticCurveTo(x + (i + 0.5) * dw / 6 + 4, y + dh * 0.4, x + (i + 0.5) * dw / 6 - 2, y + dh * 0.62); c.stroke() }
    c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(dx, y + dh * 0.17, dw * 0.09, 0, 7); c.fill()
    for (let i = 0; i < 5; i++) { const px = x + dw * (0.1 + i * 0.2); c.fillStyle = ['#e77a9b', '#f2b0c2', '#c96aa7', '#f5cf5a', '#e77a9b'][i]; for (let q = 0; q < 4; q++) { c.beginPath(); c.ellipse(px + (q - 1.5) * dw * 0.045, floor - dh * 0.31 + (q % 2) * 4, dw * 0.055, dh * 0.055, (q - 1.5) * 0.4, 0, 7); c.fill() } }
    c.fillStyle = '#9a6238'; c.fillRect(x, floor - dh * 0.27, dw, dh * 0.045); c.fillStyle = 'rgb(80 40 30 / 0.3)'; c.fillRect(x, floor - dh * 0.225, dw, dh * 0.23)
    // the leaves
    const o = ss(0, 1, this.open) * dw * 0.5
    for (const s of [-1, 1]) {
      const lx = s < 0 ? x - o : dx + o
      c.fillStyle = '#efe4cd'; c.fillRect(lx, y, dw / 2, dh); c.fillStyle = '#6b564a'
      for (let i = 0; i < 13; i++) { const q = y + rnd(i + (s > 0 ? 40 : 0)) * dh; c.fillRect(lx + rnd(i + 11) * dw * 0.3, q, dw * (0.05 + rnd(i + 5) * 0.13), 2.4) }
      c.fillStyle = 'rgb(255 226 140 / 0.95)'; c.beginPath(); c.roundRect(lx + dw * 0.12, y + dh * 0.24, dw * 0.26, dh * 0.24, dw * 0.1); c.fill()
      c.strokeStyle = '#8a5a3a'; c.lineWidth = 3; c.strokeRect(lx, y, dw / 2, dh + 4)
      c.fillStyle = '#c98a2b'; c.beginPath(); c.arc(s < 0 ? lx + dw * 0.43 : lx + dw * 0.07, floor - dh * 0.4, dw * 0.034, 0, 7); c.fill()
    }
    c.restore()
    c.strokeStyle = '#8a5a3a'; c.lineWidth = 3; frame(0); c.stroke()
  }
  private hair(c: G): void {
    const { t, quake } = this, b = Math.sin(t * 1.1) * 1.6 * (1 - this.breath) + Math.sin(t * 2.6) * 1.8 * this.breath
    c.lineCap = 'round'; c.lineWidth = clamp(this.w / 260, 2.7, 4.4)
    for (let r = 0; r < this.rows.length - 1; r++) {
      for (let k = 0; k < 6; k++) {
        let any = false
        for (let i = this.rows[r]; i < this.rows[r + 1]; i++) {
          if (this.col[i] !== k) continue
          if (!any) { c.beginPath(); any = true }
          const p = this.p[i] * this.p[i], l = this.len[i] * (1 - p * 0.66), side = this.x[i] < this.dx ? -1 : 1
          const wv = quake * Math.sin(t * 9 + this.x[i] * 0.012 + this.y[i] * 0.009) * l * 0.34
          const tx = -l * 0.42 + this.lx[i] + b + wv + p * side * this.dw * 0.42 + (p * side > 0 ? l * 0.42 : 0) * p, ty = l * 0.86 + this.ly[i] - p * l * 0.3
          const x = this.x[i] + p * side * this.dw * 0.34, y = this.y[i]
          c.moveTo(x, y); c.quadraticCurveTo(x + tx * 0.28, y + ty * 0.55, x + tx, y + ty)
        }
        if (any) { c.strokeStyle = COLS[k > 2 ? 1 : 0][k % 3]; c.stroke() }
      }
    }
  }
  private ground(c: G): void {
    const { w, h, floor } = this
    const f = c.createLinearGradient(0, floor, 0, h); f.addColorStop(0, '#7d77a6'); f.addColorStop(0.2, '#a19cc2'); f.addColorStop(1, '#c0bbd8')
    c.fillStyle = f; c.fillRect(0, floor, w, h - floor)
    for (let i = 0; i < 260; i++) { const y = floor + rnd(i) * (h - floor), s = 1 + ((y - floor) / (h - floor)) * 3.4; c.fillStyle = i % 2 ? 'rgb(70 62 116 / 0.2)' : 'rgb(255 255 255 / 0.26)'; c.beginPath(); c.ellipse(rnd(i + 300) * w, y, s, s * 0.4, 0, 0, 7); c.fill() }
    c.fillStyle = 'rgb(44 34 74 / 0.34)'; c.fillRect(0, floor, w, 7)
    if (this.open > 0) {
      const a = this.open, d = this.dw
      const g = c.createLinearGradient(0, floor, 0, floor + this.dh * 0.7); g.addColorStop(0, `rgb(255 226 140 / ${0.8 * a})`); g.addColorStop(1, 'rgb(255 214 110 / 0)')
      c.fillStyle = g; c.beginPath(); c.moveTo(this.dx - d * 0.5 * a, floor); c.lineTo(this.dx + d * 0.5 * a, floor); c.lineTo(this.dx + d * 0.95 * a, floor + this.dh * 0.7); c.lineTo(this.dx - d * 0.95 * a, floor + this.dh * 0.7); c.fill()
    }
  }
  /** One of them as a single flat shape, so that no limb shows through another. */
  private pad: HTMLCanvasElement | null = null
  private flat(r: Rider, s: number): HTMLCanvasElement {
    const p = (this.pad ??= document.createElement('canvas')), z = s * 2.4, q = Math.min(2, devicePixelRatio || 1), n = Math.ceil(z * q)
    if (p.width !== n) p.width = p.height = n
    const g = p.getContext('2d')!
    g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, z, z); g.translate(z / 2, z * 0.9); g.fillStyle = g.strokeStyle = '#4a2350'
    figure(g, r, s, null)
    return p
  }
  private walkers(c: G): void {
    for (const r of this.riders) {
      if (r.wait > 0) continue
      const x = this.dx + r.x, s = this.tall3, out = clamp(Math.abs(r.x) / (this.dw * 0.4))
      if (!this.seen) {
        // only the shadow: on his side, and a paler one along the floor
        const p = this.flat(r, s), z = s * 2.4
        c.save(); c.translate(x, this.floor + 3); c.globalAlpha = mix(0.35, 0.74, out); c.drawImage(p, -z / 2, -z * 0.9, z, z); c.restore()
        c.save(); c.translate(x, this.floor + 4); c.transform(1, 0, -0.25, -0.34, 0, 0); c.globalAlpha = 0.24; c.drawImage(p, -z / 2, -z * 0.9, z, z); c.restore()
      } else {
        c.save(); c.translate(x, this.floor + s * 0.16); c.fillStyle = 'rgb(44 34 74 / 0.3)'; c.beginPath(); c.ellipse(0, 0, s * 0.24, s * 0.05, 0, 0, 7); c.fill(); figure(c, r, s, COAT[r.hue]); c.restore()
      }
    }
  }
}

/** One of them, three centimetres of commuter, feet at 0. `coat` null: one flat shape. */
export function figure(c: G, r: Pick<Rider, 'kind' | 'dir' | 'step' | 'hue'>, s: number, coat: string | null): void {
  const { kind } = r, a = r.step * 6.283, bob = Math.abs(Math.sin(a)) * 0.025
  const ink = (v: string) => { if (coat) c.fillStyle = c.strokeStyle = v }
  c.scale(r.dir * s, s); c.lineCap = 'round'
  const legs = (h: number, x = 0, w = 0.075) => { ink('#3a3350'); c.lineWidth = w; for (const p of [0, Math.PI]) { const q = Math.sin(a + p), lift = Math.max(0, Math.cos(a + p)) * 0.05; c.beginPath(); c.moveTo(x, -h); c.quadraticCurveTo(x + q * 0.07 + 0.03, -h * 0.5, x + q * 0.13, -lift); c.lineTo(x + q * 0.13 + 0.05, -lift); c.stroke() } }
  const torso = (x: number, foot: number, top: number, wd: number, col = coat) => { if (col) ink(col); c.beginPath(); c.moveTo(x - wd, -foot); c.quadraticCurveTo(x - wd * 0.9, -top, x, -top - 0.02); c.quadraticCurveTo(x + wd * 0.9, -top, x + wd, -foot); c.closePath(); c.fill() }
  const head = (x: number, y: number, q = 0.085) => { ink('#d99a70'); c.beginPath(); c.arc(x, -y, q, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - q * 0.5, -y - q * 0.1); c.lineTo(x - q * 1.7, -y - q * 1.05); c.lineTo(x - q * 0.1, -y - q * 0.85); c.fill(); c.beginPath(); c.moveTo(x + q * 0.8, -y - q * 0.3); c.lineTo(x + q * 1.42, -y + q * 0.2); c.lineTo(x + q * 0.7, -y + q * 0.35); c.fill() }
  const arm = (x: number, y: number, x2: number, y2: number) => { if (coat) ink(coat); c.lineWidth = 0.07; c.beginPath(); c.moveTo(x, -y); c.quadraticCurveTo(mix(x, x2, 0.6), -mix(y, y2, 0.4) + 0.03, x2, -y2); c.stroke() }
  const bag = (x: number, y: number, w: number, h: number, col = '#8a5434') => { ink(col); c.beginPath(); c.roundRect(x, -y, w, h, 0.025); c.fill(); c.lineWidth = 0.022; c.beginPath(); c.arc(x + w / 2, -y, w * 0.2, Math.PI, 0); c.stroke() }
  c.translate(0, -bob)
  if (kind === 'hat') { legs(0.34); torso(0, 0.26, 0.74, 0.15); arm(0.04, 0.64, 0.17, 0.36); bag(0.08, 0.34, 0.24, 0.2); head(0.02, 0.83); ink('#2f2a48'); c.fillRect(-0.13, -0.92, 0.28, 0.03); c.beginPath(); c.moveTo(-0.075, -0.91); c.lineTo(-0.06, -1.1); c.lineTo(0.09, -1.09); c.lineTo(0.1, -0.91); c.fill() }
  else if (kind === 'pair') { legs(0.32, -0.16); legs(0.34, 0.17); torso(-0.16, 0.2, 0.68, 0.16, coat && '#7d4fa0'); torso(0.17, 0.28, 0.74, 0.14); arm(-0.1, 0.6, 0.12, 0.5); head(-0.15, 0.77); head(0.19, 0.84); ink('#5a2f1f'); c.beginPath(); c.arc(-0.21, -0.84, 0.055, 0, 7); c.fill(); c.beginPath(); c.arc(-0.16, -0.79, 0.085, Math.PI * 0.95, Math.PI * 1.85); c.fill(); c.beginPath(); c.arc(0.18, -0.86, 0.085, Math.PI * 0.9, Math.PI * 1.85); c.fill() }
  else if (kind === 'trunk') { legs(0.34, 0.1); torso(0.1, 0.28, 0.72, 0.14); arm(0.06, 0.62, -0.2, 0.4); head(0.14, 0.81); ink('#6d4630'); c.beginPath(); c.roundRect(-0.68, -0.38, 0.42, 0.3, 0.03); c.fill(); c.lineWidth = 0.026; c.beginPath(); c.moveTo(-0.3, -0.34); c.lineTo(-0.19, -0.41); c.stroke(); for (const x of [-0.6, -0.34]) { ink('#2f2a48'); c.beginPath(); c.arc(x, -0.045, 0.045, 0, 7); c.fill() } ink('#4f8f5a'); c.beginPath(); c.moveTo(0.05, -0.87); c.quadraticCurveTo(0.13, -1.02, 0.25, -0.86); c.fill() }
  else if (kind === 'gran') { c.translate(0, 0); legs(0.2, 0, 0.06); torso(0, 0.1, 0.58, 0.19); arm(0.06, 0.46, 0.2, 0.34); head(0.09, 0.65); ink('#efe6da'); c.beginPath(); c.arc(0.02, -0.72, 0.07, 0, 7); c.fill(); bag(0.13, 0.34, 0.19, 0.16, '#2f6f8f'); ink('#8a5434'); c.lineWidth = 0.02; c.beginPath(); c.moveTo(0.2, -0.36); c.lineTo(0.3, -0.52); c.moveTo(0.26, -0.36); c.lineTo(0.18, -0.52); c.stroke() }
  else if (kind === 'brolly' || kind === 'last') { legs(0.36); torso(0, 0.28, 0.78, 0.13); head(0.02, 0.87); ink('#2f2a48'); c.beginPath(); c.ellipse(0, -0.94, 0.13, 0.05, 0, Math.PI, 0); c.fill(); if (kind === 'brolly') { arm(0.03, 0.66, 0.18, 0.5); ink('#d94f5c'); c.lineWidth = 0.045; c.beginPath(); c.moveTo(0.18, -0.52); c.lineTo(0.24, -0.06); c.stroke(); c.lineWidth = 0.025; c.beginPath(); c.arc(0.14, -0.55, 0.045, Math.PI, 0.2); c.stroke() } else { arm(0.03, 0.66, 0.15, 0.4); bag(0.05, 0.36, 0.2, 0.17) } }
  else if (kind === 'pie') { legs(0.34); torso(0, 0.26, 0.72, 0.15); arm(0.02, 0.6, 0.26, 0.5); head(0.02, 0.81); ink('#e2b25a'); c.beginPath(); c.moveTo(0.14, -0.54); c.lineTo(0.46, -0.54); c.lineTo(0.41, -0.46); c.lineTo(0.19, -0.46); c.fill(); c.beginPath(); c.ellipse(0.3, -0.54, 0.16, 0.06, 0, Math.PI, 0); c.fill(); ink('#f3e6c8'); c.beginPath(); c.arc(0.03, -0.92, 0.07, 0, 7); c.arc(-0.03, -0.9, 0.06, 0, 7); c.arc(0.09, -0.9, 0.06, 0, 7); c.fill() }
  else if (kind === 'mouse') { legs(0.3); torso(0, 0.16, 0.7, 0.25); head(0.02, 0.79); ink('#b9a9b4'); c.lineWidth = 0.028; c.beginPath(); c.moveTo(-0.2, -0.22); c.bezierCurveTo(-0.36, -0.2 + Math.sin(a) * 0.05, -0.34, -0.4, -0.46, -0.3 - Math.sin(a) * 0.05); c.stroke(); c.beginPath(); c.arc(0.2, -0.56, 0.055, 0, 7); c.fill(); ink('#2f2a48'); c.beginPath(); c.ellipse(0.02, -0.86, 0.12, 0.045, 0, Math.PI, 0); c.fill() }
  else if (kind === 'tall') { legs(0.46); torso(0, 0.36, 0.96, 0.12); arm(0.03, 0.84, 0.15, 0.56); bag(0.06, 0.55, 0.2, 0.16); head(0.03, 1.05) }
  else { legs(0.33); torso(0, 0.26, 0.7, 0.14); head(0.02, 0.79); arm(0.03, 0.62, 0.2, 0.7); ink('#c98a2b'); c.lineWidth = 0.034; c.beginPath(); c.moveTo(0.1, -0.76); c.lineTo(0.4, -0.67); c.stroke() }
}
