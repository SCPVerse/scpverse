// SCP-701: what is seen through the slot. Boards, a wall, a curtain on its rail, a table, chairs, and feet.
// Metres again: x to the right, z away from the box. The curtain hangs at RAIL; whoever stands nearer is out of the play.
import { css, EYE, foot, forget, hex, KINDS, type C3, type Kind } from './pv701-boots'
export const RAIL = 1.95, WALL = 7
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (t: number) => { t = cl(t); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const rnd = (n: number) => { const v = Math.sin(n * 91.7 + 11.3) * 43758.5453; return v - Math.floor(v) }
const turnTo = (a: number, b: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d }
/** Toes towards the box. */
export const boxward = (px: number, z: number) => Math.atan2(-px, z)

interface Leg { x: number; z: number; yaw: number; up: number; from?: P5; to?: P5; t: number; dur: number; lift: number; loud: number }
type P5 = { x: number; z: number; yaw: number }
export class Person {
  x = 0; z = 3; yaw = 0; on = false; alpha = 1
  goal: P5 | null = null
  legs: Leg[]; next = 0; sway = 0; bob = 0; bobTo = 0; pace = 1; pat = 0; patN = 0; dance: { cx: number; cz: number; r: number; a: number } | null = null
  constructor(readonly id: string, readonly k: Kind, readonly st: { xk: number }) { this.legs = [-1, 1].map(() => ({ x: 0, z: 0, yaw: 0, up: 0, t: 1, dur: 0.3, lift: 0.04, loud: 0.6 })) }
  rest(i: number, p: P5 = this): P5 { const s = i ? 1 : -1, g = this.k.gap; return { x: p.x + Math.cos(p.yaw) * g * s + Math.sin(p.yaw) * (i ? 0.03 : -0.02), z: p.z + Math.sin(p.yaw) * g * s - Math.cos(p.yaw) * (i ? 0.03 : -0.02), yaw: p.yaw + s * 0.2 } }
  /** Places are given for a wide stage; on a narrow one everybody stands closer. */
  put(x: number, z: number, yaw = boxward(x, z)) { x *= this.st.xk; Object.assign(this, { x, z, yaw, on: true, goal: null, dance: null }); this.legs.forEach((l, i) => Object.assign(l, this.rest(i), { t: 1, up: 0 })); return this }
  get still() { return !this.goal && !this.dance && this.legs.every((l) => l.t >= 1) }
  move(i: number, to: P5, dur: number, lift: number, loud: number) { const l = this.legs[i]; l.from = { x: l.x, z: l.z, yaw: l.yaw }; l.to = to; l.t = 0; l.dur = dur; l.lift = lift; l.loud = loud }
}
export interface Chair { x: number; z: number; yaw: number; sx?: number; t?: number; c?: string }

export class Stage {
  g: CanvasRenderingContext2D
  W = 0; H = 0; D = 1; f = 800; hy = 200; xk = 1
  who = new Map<string, Person>()
  chairs: Chair[] = []
  table = true
  curtain = 1; curtainTo = 1; curtainV = 0
  light = 1; lightTo = 1; warm = 1
  shadowOnly = 0; shadowTo = 0; shX = 2.4
  feather: { t: number; x: number; z: number } | null = null
  flock = -1
  dead = false
  onStep: (p: Person, pan: number, loud: number) => void = () => {}
  onLand: () => void = () => {}
  private bg: HTMLCanvasElement | null = null
  private cur: HTMLCanvasElement | null = null
  private blob: HTMLCanvasElement
  private T = 0
  constructor(readonly cv: HTMLCanvasElement, readonly calm: boolean) {
    this.g = cv.getContext('2d', { alpha: false })!
    for (const id of Object.keys(KINDS)) this.who.set(id, new Person(id, KINDS[id], this))
    this.blob = document.createElement('canvas'); this.blob.width = this.blob.height = 64
    const b = this.blob.getContext('2d')!, r = b.createRadialGradient(32, 32, 0, 32, 32, 32)
    r.addColorStop(0, 'rgba(10,4,6,1)'); r.addColorStop(0.45, 'rgba(10,4,6,.72)'); r.addColorStop(1, 'rgba(10,4,6,0)')
    b.fillStyle = r; b.fillRect(0, 0, 64, 64)
  }
  p(id: string) { return this.who.get(id)! }
  size(w: number, h: number) {
    if (w < 20 || h < 20) return
    this.D = Math.min(1.5, devicePixelRatio || 1); this.W = w; this.H = h
    this.cv.width = Math.round(w * this.D); this.cv.height = Math.round(h * this.D)
    this.hy = h * 0.56; this.f = h * 2.06; this.xk = cl(w / (h * 2.7), 0.44, 1.1)
    forget(); this.bg = this.cur = null
  }
  sx(x: number, z: number) { return this.W / 2 + (x * this.f) / z }
  sy(h: number, z: number) { return this.hy - ((h - EYE) * this.f) / z }
  pan(p: { x: number; z: number }) { return cl((this.sx(p.x, p.z) - this.W / 2) / (this.W / 2), -0.8, 0.8) }

  // ---- moving
  walk(id: string, x: number, z: number, yaw = boxward(x, z), pace = 1) { const p = this.p(id); p.dance = null; p.on = true; p.goal = { x: x * this.xk, z, yaw }; p.pace = pace }
  turn(id: string, yaw: number, dur = 0.34) { const p = this.p(id); if (p.goal) { p.goal.yaw = yaw; return } p.yaw = yaw; p.move(0, p.rest(0), dur, 0.03, 0.35); p.move(1, p.rest(1), dur * 1.25, 0.03, 0.3) }
  /** Everybody's toes, at once, without lifting: a pivot. */
  allTurn(dur = 0.3) { for (const p of this.who.values()) if (p.on) { p.goal = null; p.dance = null; p.yaw = boxward(p.x, p.z); [0, 1].forEach((i) => { const r = p.rest(i); r.yaw = boxward(r.x, r.z); p.move(i, r, dur, 0.012, 1) }) } }
  stamp(id: string, loud = 1) { const p = this.p(id); if (!p.on) return; const i = p.next ^= 1; p.move(i, { x: p.legs[i].x, z: p.legs[i].z, yaw: p.legs[i].yaw }, 0.28, 0.07, loud) }
  /** The toe that gives her away. */
  tap(id: string, n = 2) { const p = this.p(id); p.patN = n; p.pat = 0 }
  update(dt: number) {
    this.T += dt
    this.light += (this.lightTo - this.light) * Math.min(1, dt * 2.4)
    this.shadowOnly += (this.shadowTo - this.shadowOnly) * Math.min(1, dt * 1.6)
    if (this.curtain !== this.curtainTo) {
      const down = this.curtainTo > this.curtain
      this.curtainV = down ? this.curtainV + dt * 3.6 : -0.62
      this.curtain = down ? Math.min(this.curtainTo, this.curtain + this.curtainV * dt) : Math.max(this.curtainTo, this.curtain + this.curtainV * dt)
      if (this.curtain === this.curtainTo) { this.curtainV = 0; if (down) this.onLand() }
    }
    for (const c of this.chairs) if (c.t !== undefined && c.t < 1) c.t = Math.min(1, c.t + dt / 1.5)
    if (this.feather) this.feather.t += dt
    if (this.flock >= 0) { this.flock += dt; if (this.flock > 3.4) this.flock = -1 }
    for (const p of this.who.values()) if (p.on) this.step(p, dt)
  }
  private step(p: Person, dt: number) {
    const [a, b] = p.legs
    p.bob += (p.bobTo - p.bob) * Math.min(1, dt * 9)
    if (p.dance) {
      p.dance.a += dt * 1.5
      const d = p.dance, ox = p.x, oz = p.z
      p.x = d.cx + Math.cos(d.a) * d.r; p.z = d.cz + Math.sin(d.a) * d.r * 0.8; p.yaw = d.a * 1.6 + d.r * 9
      p.sway = (p.x - ox) / Math.max(dt, 0.001)
      if (a.t >= 1 && b.t >= 1) { const i = (p.next ^= 1); p.move(i, p.rest(i, { x: p.x + (p.x - ox) * 6, z: p.z + (p.z - oz) * 6, yaw: p.yaw }), 0.3, 0.05, 0.5) }
    } else if (p.goal) {
      const q = p.goal, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), v = p.k.speed * p.pace
      if (d < 0.012) { Object.assign(p, q); p.goal = null; if (Math.hypot(a.x - p.rest(0).x, a.z - p.rest(0).z) > 0.02 || Math.abs(turnTo(a.yaw, p.rest(0).yaw)) > 0.1) p.move(0, p.rest(0), 0.3, 0.04, 0.5); p.move(1, p.rest(1), 0.46, 0.04, 0.45); p.sway = 0 }
      else {
        const m = Math.min(d, v * dt), face = Math.atan2(dx, -dz), back = Math.abs(turnTo(face, q.yaw)) > 2.4 && d < 0.8
        p.x += (dx / d) * m; p.z += (dz / d) * m
        const want = d < 0.35 || back ? q.yaw : face
        p.yaw += turnTo(p.yaw, want) * Math.min(1, dt * 6)
        p.sway = (dx / d) * v
        if (a.t >= 1 && b.t >= 1) { const i = (p.next ^= 1), k = Math.min(d, p.k.step * 0.62); const r = p.rest(i, { x: p.x + (dx / d) * k, z: p.z + (dz / d) * k, yaw: p.yaw }); p.move(i, r, (p.k.step / v) * 0.98, 0.055, 0.7) }
      }
    } else p.sway *= 1 - Math.min(1, dt * 5)
    if (p.patN && p.still) { p.pat += dt; const q = p.pat / 0.3; b.up = 0.022 * Math.max(0, Math.sin(cl(q % 1.3) * Math.PI)); if (q >= p.patN * 1.3) { p.patN = 0; b.up = 0 } else if (Math.floor(q / 1.3 + 0.24) > Math.floor((p.pat - dt) / 0.3 / 1.3 + 0.24)) this.onStep(p, this.pan(p), 0.22) }
    for (const l of p.legs) if (l.t < 1 && l.from && l.to) {
      l.t = Math.min(1, l.t + dt / l.dur)
      const e = ease(l.t)
      l.x = lerp(l.from.x, l.to.x, e); l.z = lerp(l.from.z, l.to.z, e); l.yaw = l.from.yaw + turnTo(l.from.yaw, l.to.yaw) * e; l.up = l.lift * Math.sin(Math.PI * l.t)
      if (l.t >= 1) { l.up = 0; this.onStep(p, this.pan(l), l.loud) }
    }
  }

  // ---- drawing
  draw() {
    if (!this.W) return
    const { g, D, W } = this
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1
    this.bg ??= this.back()
    g.drawImage(this.bg, 0, 0)
    g.setTransform(D, 0, 0, D, 0, 0)
    if (this.curtain < 0.999) {
      this.shadows()
      const list: [number, () => void][] = []
      if (this.table) list.push([5.3, () => this.cloth()])
      for (const c of this.chairs) list.push([c.z, () => this.chair(c)])
      for (const p of this.who.values()) if (p.on && p.z >= RAIL) list.push([p.z, () => this.person(p)])
      if (this.feather) { const v = this.plume(); list.push([v.z, v.go]) }
      list.sort((a, b) => b[0] - a[0]).forEach(([, go]) => go())
      const dark = 1 - this.light
      if (dark > 0.01) { g.fillStyle = `rgba(14,6,14,${(dark * 0.86).toFixed(3)})`; g.fillRect(0, 0, W, this.sy(0, RAIL)) }
    }
    if (this.curtain > 0.001) {
      this.cur ??= this.drape()
      const h = this.cur.height / D, y = -(1 - this.curtain) * h, sw = this.calm ? 0 : Math.sin(this.T * 0.7) * 1.2
      const fy = this.sy(0, RAIL)
      g.drawImage(this.blob, 0, 0, 64, 64, -W * 0.1, fy - 14 + (1 - this.curtain) * -8, W * 1.2, 26)
      g.drawImage(this.cur, sw - 4, y, W + 8, h)
    }
    for (const p of [...this.who.values()].filter((q) => q.on && q.z < RAIL).sort((a, b) => b.z - a.z)) this.person(p)
    this.front()
  }
  private back() {
    const { W, H, D } = this, c = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height
    const g = c.getContext('2d')!; g.scale(D, D)
    const wy = this.sy(0, WALL)
    // a painted wall: panels, a skirting, somebody's idea of a palace
    const w = g.createLinearGradient(0, 0, 0, wy); w.addColorStop(0, '#173a40'); w.addColorStop(1, '#3f8780'); g.fillStyle = w; g.fillRect(0, 0, W, wy)
    const px = (v: number) => this.sx(v, WALL), u = this.f / WALL
    for (let i = -6; i <= 6; i++) { const a = px(i * 1.1 - 0.42), b = px(i * 1.1 + 0.42), t = wy - u * 1.6; g.fillStyle = 'rgba(10,40,44,.36)'; g.fillRect(a, t, b - a, u * 1.42); g.fillStyle = 'rgba(190,230,205,.16)'; g.fillRect(a, wy - u * 0.2, b - a, 2); g.fillRect(b - 2, t, 2, u * 1.42) }
    g.fillStyle = '#d3ab62'; g.fillRect(0, wy - u * 0.12, W, u * 0.035); g.fillStyle = '#20525a'; g.fillRect(0, wy - u * 0.085, W, u * 0.085)
    // boards, each running away from the box
    const n = 34, bw = 0.17
    for (let i = -n; i < n; i++) {
      const a = i * bw, b = a + bw, near = 0.62, k = 0.82 + rnd(i) * 0.36, base: C3 = [168, 104, 56]
      const q = g.createLinearGradient(0, wy, 0, H); q.addColorStop(0, css(base, k * 0.62)); q.addColorStop(0.3, css(base, k * 0.95)); q.addColorStop(1, css([196, 128, 70], k * 1.04))
      g.fillStyle = q; g.beginPath(); g.moveTo(this.sx(a, WALL), wy); g.lineTo(this.sx(b, WALL), wy); g.lineTo(this.sx(b, near), this.sy(0, near)); g.lineTo(this.sx(a, near), this.sy(0, near)); g.fill()
      g.strokeStyle = 'rgba(48,20,10,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(this.sx(a, WALL), wy); g.lineTo(this.sx(a, near), this.sy(0, near)); g.stroke()
      for (let m = 0; m < 3; m++) {
        const z = 1.05 + rnd(i * 7 + m) * 5; g.strokeStyle = 'rgba(48,20,10,.5)'; g.lineWidth = cl(3 / z, 0.6, 2.4)
        g.beginPath(); g.moveTo(this.sx(a, z), this.sy(0, z)); g.lineTo(this.sx(b, z), this.sy(0, z)); g.stroke()
        const zz = 1 + rnd(i * 3 + m * 5) * 3; g.strokeStyle = `rgba(255,214,150,${0.05 + rnd(i + m) * 0.08})`; g.lineWidth = 1; g.beginPath(); g.moveTo(this.sx(a + bw * rnd(i + m * 9), zz), this.sy(0, zz)); g.lineTo(this.sx(a + bw * rnd(i + m * 9), zz * 1.5), this.sy(0, zz * 1.5)); g.stroke()
      }
    }
    // her mark, in yellow tape
    g.strokeStyle = '#f2d06a'; g.lineCap = 'butt'
    for (const s of [-1, 1]) { g.lineWidth = this.f * 0.007; g.beginPath(); g.moveTo(this.sx(-0.11, 3.2 + s * 0.17), this.sy(0, 3.2 + s * 0.17)); g.lineTo(this.sx(0.11, 3.2 - s * 0.17), this.sy(0, 3.2 - s * 0.17)); g.stroke() }
    // the rail of the curtain
    const ry = this.sy(0, RAIL); g.fillStyle = '#2b130b'; g.fillRect(0, ry - 2, W, 7); g.fillStyle = '#d8b25c'; g.fillRect(0, ry - 3, W, 1.6); g.fillRect(0, ry + 4, W, 1.6)
    // light that comes from the edge
    const l = g.createLinearGradient(0, H, 0, wy); l.addColorStop(0, 'rgba(255,196,110,.34)'); l.addColorStop(0.7, 'rgba(255,170,90,.05)'); l.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = l; g.fillRect(0, wy, W, H - wy)
    return c
  }
  private drape() {
    const { W, D } = this, h = this.sy(0, RAIL) + 1, c = document.createElement('canvas'); c.width = Math.round(W * D); c.height = Math.round(h * D)
    const g = c.getContext('2d')!; g.scale(D, D)
    const fold = Math.max(38, W / 26)
    for (let q = -fold, i = 0; q < W + fold; i++) {
      const w = fold * (0.75 + rnd(i) * 0.6), l = g.createLinearGradient(q, 0, q + w, 0)
      l.addColorStop(0, '#4a0a18'); l.addColorStop(0.3, '#a81f34'); l.addColorStop(0.52, '#cf3a48'); l.addColorStop(0.72, '#94182c'); l.addColorStop(1, '#3f0813')
      g.fillStyle = l; g.fillRect(q, 0, w + 1, h); q += w
    }
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(20,3,10,.82)'); s.addColorStop(0.5, 'rgba(20,3,10,.34)'); s.addColorStop(1, 'rgba(255,170,90,.12)'); g.fillStyle = s; g.fillRect(0, 0, W, h)
    g.fillStyle = '#e0b457'; g.fillRect(0, h - 30, W, 4)
    for (let i = 0; i < W; i += 4) { g.fillStyle = i % 8 ? '#c8973c' : '#efc970'; g.fillRect(i, h - 22, 2.6, 19 + rnd(i) * 3) }
    return c
  }
  private shadows() {
    const g = this.g, wy = this.sy(0, WALL), u = this.f / WALL
    const cast = (x: number, z: number, wide: number, a: number, tall = 2.4) => { const k = (WALL - 0.55) / Math.max(0.5, z - 0.55), X = this.W / 2 + x * k * u, w = wide * k * u; g.globalAlpha = cl(a) * this.light; g.drawImage(this.blob, X - w / 2, wy - u * tall, w, u * (tall + 0.5)) }
    g.save(); g.beginPath(); g.rect(0, 0, this.W, wy); g.clip()
    for (const p of this.who.values()) if (p.on && p.z > 2.2 && p.id !== 'f') {
      const r = p.k.robe
      if (r && r.hem < 0.3) cast(p.x, p.z, r.r * 1.9, 0.5)
      else for (const l of p.legs) cast(l.x, p.z, 0.16, 0.42)
      if (r && r.hem >= 0.3) cast(p.x, p.z, r.r * 1.6, 0.34, 3)
    }
    const f = this.p('f'); if (f.on || this.shadowOnly > 0.02) { const X = f.on ? f.x : this.shX * this.xk, z = f.on ? f.z : 4; for (const s of [-0.09, 0.09]) cast(X + s, z, 0.2, 0.75 * (f.on ? f.alpha : this.shadowOnly), 3.6); cast(X, z, 0.5, 0.5 * (f.on ? f.alpha : this.shadowOnly), 4.4) }
    if (this.flock >= 0) for (let i = 0; i < 16; i++) { const q = this.flock / 3.4 + rnd(i) * 0.3 - 0.2; if (q < 0 || q > 1) continue; const X = this.W * (rnd(i * 3) * 0.7 + 0.15 + (q - 0.5) * (rnd(i * 5) - 0.4) * 1.4), Y = wy * (1 - q * 1.1), s = 12 + rnd(i) * 20, fl = this.calm ? 0.5 : Math.abs(Math.sin(this.T * 9 + i)); g.globalAlpha = 0.3; g.fillStyle = '#0a1618'; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X - s, Y - s * fl, X - s * 1.7, Y + 4); g.quadraticCurveTo(X - s * 0.6, Y + 2, X, Y + s * 0.3); g.quadraticCurveTo(X + s * 0.6, Y + 2, X + s * 1.7, Y + 4); g.quadraticCurveTo(X + s, Y - s * fl, X, Y); g.fill() }
    g.restore(); g.globalAlpha = 1
  }
  private person(p: Person) {
    const g = this.g, k = this.f / p.z, spr = Math.round(((p.z < 2 ? this.f / 1.45 : this.f / 2.7) * this.D) / 8) * 8, dist = p.z < 2 ? 1.45 : 2.7
    g.save(); g.globalAlpha = p.alpha
    const X = this.sx(p.x, p.z), robe = p.k.robe, sw = this.calm ? p.sway * 0.4 : p.sway
    // under them
    for (const l of p.legs) { const kk = this.f / l.z, lx = this.sx(l.x, l.z), ly = this.sy(0, l.z); g.globalAlpha = p.alpha * 0.55 * (1 - l.up * 5); g.drawImage(this.blob, lx - 0.17 * kk, ly - 0.035 * kk, 0.34 * kk, 0.07 * kk); g.globalAlpha = p.alpha * 0.2; g.drawImage(this.blob, lx - 0.09 * kk, this.sy(0, l.z + 1.5), 0.18 * kk, ly - this.sy(0, l.z + 1.5) + 0.02 * kk) }
    g.globalAlpha = p.alpha
    if (robe) this.cone(p, X, k, sw, true)
    const legs = [...p.legs.keys()].sort((a, b) => p.legs[b].z - p.legs[a].z)
    for (const i of legs) {
      const l = p.legs[i], lx = this.sx(l.x, l.z), z = l.z, kk = this.f / z
      const s = foot(p.id, i ? 1 : -1, l.yaw + Math.atan2(l.x, z), spr, dist), q = (kk * this.D) / s.s / this.D
      g.drawImage(s.c, lx - s.ox * q, this.hy - s.oy * q - (l.up + p.bob * 0.5) * kk, s.c.width * q, s.c.height * q)
      if (p.k.leg) { const L = p.k.leg, hx = lerp(lx, X, 0.55); this.tube(lx, hx, kk, L.hem + l.up, L.r, L.rt, hex(L.c), z) }
    }
    if (robe) this.cone(p, X, k, sw, false)
    g.restore()
  }
  /** A trouser leg: a tube, open below. */
  private tube(x0: number, x1: number, k: number, hem: number, r: number, rt: number, c: C3, z: number) {
    const g = this.g, top = 1.25, y0 = this.hy - (hem - EYE) * k, y1 = this.hy - (top - EYE) * k, dr = r * k, d2 = rt * k, el = ((hem - EYE) / z) * r * k
    g.fillStyle = css(c, 0.22); g.beginPath(); g.ellipse(x0, y0, dr, Math.max(1, Math.abs(el)), 0, 0, 7); g.fill()
    const l = g.createLinearGradient(x0 - dr, 0, x0 + dr, 0); l.addColorStop(0, css(c, 0.36)); l.addColorStop(0.24, css(c, 0.84)); l.addColorStop(0.47, css(c, 1.08)); l.addColorStop(0.53, css(c, 0.92)); l.addColorStop(0.8, css(c, 0.7)); l.addColorStop(1, css(c, 0.3))
    g.fillStyle = l; g.beginPath(); g.moveTo(x0 - dr, y0); g.quadraticCurveTo(x0, y0 - el * 1.4, x0 + dr, y0); g.lineTo(x1 + d2, y1); g.lineTo(x1 - d2, y1); g.fill()
    g.strokeStyle = css(c, 0.45, 0.8); g.lineWidth = Math.max(1, 0.004 * k); g.beginPath(); g.moveTo(x0 - dr, y0 - 0.03 * k); g.quadraticCurveTo(x0, y0 - el * 1.4 - 0.03 * k, x0 + dr, y0 - 0.03 * k); g.stroke()
  }
  /** Cloth around both legs, in folds. First the far inside, then the front. */
  private cone(p: Person, X: number, k: number, sway: number, inside: boolean) {
    const R = p.k.robe!, g = this.g, N = 54, top = 1.15, c = hex(R.c), ci = hex(R.in), hem = R.hem + p.bob * 0.6
    const lag = -sway * 0.05, wind = this.calm ? 0 : Math.sin(this.T * 1.3 + p.x * 3) * 0.004
    const at = (i: number, h: number): [number, number, number] => {
      const t = (i / N) * Math.PI * 2 + p.yaw * 0.6, u = (h - hem) / (top - hem), r = lerp(R.r, R.rt, u) * (1 + R.amp * (1 - u * 0.7) * Math.sin(t * R.n + Math.sin(t * 2) * 0.8) + wind)
      const wx = Math.sin(t) * r + (lag + wind) * (1 - u), wz = -Math.cos(t) * r * 0.8, q = p.z / (p.z + wz)
      return [X + wx * k * q, this.hy - (h - EYE) * k * q, wz]
    }
    const pts = Array.from({ length: N + 1 }, (_, i) => ({ a: at(i, hem), b: at(i, top) }))
    const trim = R.trim ? hex(R.trim) : null
    for (let i = 0; i < N; i++) {
      const { a, b } = pts[i], n = pts[i + 1], front = (a[2] + n.a[2]) / 2 < 0.0
      if (front === inside) continue
      if (inside) { g.fillStyle = css(ci, 0.8); quad(g, a, n.a, [n.a[0], a[1] - 0.2 * k], [a[0], a[1] - 0.2 * k]); continue }
      const dx = n.a[0] - a[0], slope = (n.a[1] - a[1]) / Math.max(1, Math.abs(dx)), lit = cl(0.62 + 0.5 * (-a[2] / R.r) + cl(dx / (k * 0.034), 0, 1.2) * 0.26 - 0.2 + slope * 0.02, 0.2, 1.16)
      if (dx <= 0) continue
      const m = (h: number): [number, number] => { const u = (h - hem) / (top - hem); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)] }, m2 = (h: number): [number, number] => { const u = (h - hem) / (top - hem); return [lerp(n.a[0], n.b[0], u), lerp(n.a[1], n.b[1], u)] }
      g.fillStyle = css(c, lit); quad(g, a, n.a, n.b, b, 0.7)
      if (trim) { g.fillStyle = css(trim, lit * 1.05); quad(g, m(hem + 0.012), m2(hem + 0.012), m2(hem + 0.012 + R.trimH!), m(hem + 0.012 + R.trimH!), 0.5) }
    }
  }
  private cloth() {
    const g = this.g, z = 5.3, a = this.sx(-1.5 * this.xk, z), b = this.sx(1.5 * this.xk, z), t = this.sy(0.74, z), y = this.sy(0.06, z), n = 22
    g.globalAlpha = 0.5; g.drawImage(this.blob, a - 20, y - 6, b - a + 40, 24); g.globalAlpha = 1
    for (let i = 0; i < n; i++) { const q = a + ((b - a) * i) / n, k = 0.62 + 0.3 * Math.sin(i * 1.7) ** 2; g.fillStyle = css([236, 224, 198], k); g.fillRect(q, t, (b - a) / n + 1, y - t + Math.sin(i * 2.1) * 2) }
    g.fillStyle = 'rgba(255,246,222,.9)'; g.fillRect(a - 3, t - 3, b - a + 6, 5)
  }
  private chair(c: Chair) {
    const g = this.g, x = c.sx !== undefined && c.t !== undefined ? lerp(c.sx, c.x * this.xk, ease(c.t)) : c.x * this.xk, col = hex(c.c ?? '#7a4322')
    const P = (l: number, d: number, h: number): [number, number] => { const wx = x + l * Math.cos(c.yaw) + d * Math.sin(c.yaw), wz = c.z + l * Math.sin(c.yaw) - d * Math.cos(c.yaw); return [this.sx(wx, wz), this.sy(h, wz)] }
    const k = this.f / c.z, line = (a: [number, number], b: [number, number], w: number, q: number) => { g.strokeStyle = css(col, q); g.lineWidth = w * k; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke() }
    g.lineCap = 'butt'; g.globalAlpha = 0.45; const [bx, by] = P(0, 0, 0); g.drawImage(this.blob, bx - 0.3 * k, by - 0.05 * k, 0.6 * k, 0.1 * k); g.globalAlpha = 1
    const corners = [[-0.19, -0.19], [0.19, -0.19], [0.19, 0.19], [-0.19, 0.19]].map(([l, d]) => ({ l, d, z: l * Math.sin(c.yaw) - d * Math.cos(c.yaw) })).sort((a, b) => b.z - a.z)
    corners.forEach((q, i) => { line(P(q.l, q.d, 0), P(q.l, q.d, q.d < 0 ? 1.05 : 0.45), 0.044, i < 2 ? 0.62 : 1.02); if (q.d < 0) line(P(q.l, q.d, 0.55), P(-q.l, q.d, 0.55), 0.03, 0.8) })
    line(P(-0.19, 0.19, 0.2), P(0.19, 0.19, 0.2), 0.026, 0.8)
    const s = [P(-0.22, -0.22, 0.45), P(0.22, -0.22, 0.45), P(0.22, 0.22, 0.45), P(-0.22, 0.22, 0.45)]
    g.strokeStyle = css(col, 1.1); g.lineJoin = 'round'; g.lineWidth = 0.05 * k; g.fillStyle = css(col, 0.5); g.beginPath(); s.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); g.stroke()
  }
  private plume() {
    const F = this.feather!, d = 5.2, t = Math.min(1, F.t / d), sw = this.calm ? 0 : 1 - t, h = lerp(1.05, 0.012, t ** 0.9), x = F.x + Math.sin(F.t * 2.1) * 0.24 * sw, rot = t >= 1 ? 0.12 : Math.cos(F.t * 2.1) * 0.7
    return { z: F.z, go: () => { const g = this.g, k = this.f / F.z; g.save(); g.translate(this.sx(x, F.z), this.sy(h, F.z)); g.rotate(rot); g.scale(k, k * (t >= 1 ? 0.45 : 1)); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(-0.11, 0.012); g.quadraticCurveTo(-0.04, -0.045, 0.1, -0.012); g.quadraticCurveTo(0.02, 0.026, -0.11, 0.012); g.fill(); g.strokeStyle = '#b9ad98'; g.lineWidth = 0.005; g.beginPath(); g.moveTo(-0.14, 0.018); g.quadraticCurveTo(-0.02, -0.012, 0.09, -0.01); g.stroke(); g.restore() } }
  }
  /** The slot: a lip of wood, dark above, and the lamps on either side. */
  private front() {
    const { g, W, H } = this
    const t = g.createLinearGradient(0, 0, 0, H * 0.62); t.addColorStop(0, 'rgba(15,7,8,1)'); t.addColorStop(0.24, 'rgba(15,7,8,.9)'); t.addColorStop(0.5, 'rgba(15,7,8,.46)'); t.addColorStop(1, 'rgba(15,7,8,0)'); g.fillStyle = t; g.fillRect(0, 0, W, H * 0.62)
    const e = Math.min(150, W * 0.13), s = g.createLinearGradient(0, 0, W, 0); s.addColorStop(0, 'rgba(15,7,8,.96)'); s.addColorStop(e / W, 'rgba(15,7,8,0)'); s.addColorStop(1 - e / W, 'rgba(15,7,8,0)'); s.addColorStop(1, 'rgba(15,7,8,.96)'); g.fillStyle = s; g.fillRect(0, 0, W, H)
    const n = W > 700 ? 3 : 1, on = this.warm * (0.35 + 0.65 * this.light)
    for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
      const X = W / 2 + side * (W * 0.5 - (n > 1 ? 70 + i * 96 : 30)), y = H - 4, r = n > 1 ? 26 : 18
      const q = g.createRadialGradient(X, y - r * 0.5, 2, X, y - r * 0.5, r * 5.5); q.addColorStop(0, `rgba(255,214,130,${0.62 * on})`); q.addColorStop(0.25, `rgba(255,170,80,${0.2 * on})`); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(X - r * 6, y - r * 6, r * 12, r * 7)
      g.fillStyle = '#2a1812'; g.beginPath(); g.moveTo(X - r, H); g.quadraticCurveTo(X - r, y - r * 0.95, X, y - r * 0.95); g.quadraticCurveTo(X + r, y - r * 0.95, X + r, H); g.fill()
      g.strokeStyle = `rgba(255,206,120,${0.35 + 0.6 * on})`; g.lineWidth = 2; g.beginPath(); g.moveTo(X - r, H); g.quadraticCurveTo(X - r, y - r * 0.95, X, y - r * 0.95); g.quadraticCurveTo(X + r, y - r * 0.95, X + r, H); g.stroke()
    }
  }
}
function quad(g: CanvasRenderingContext2D, a: number[], b: number[], c: number[], d: number[], over = 0) { g.beginPath(); g.moveTo(a[0] - over, a[1]); g.lineTo(b[0] + over, b[1]); g.lineTo(c[0] + over, c[1]); g.lineTo(d[0] - over, d[1]); g.fill() }
