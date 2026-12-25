// SCP-1193: the basement as something that lives. It keeps the light, the needles, the line, the dust and the camera; the
// story (pv1193.ts) only says what happens. Nothing here waits for anybody.
import type { Lang } from '../../i18n'
import { reducedMotion } from '../../ui/calm'
import * as A from './pv1193-sound'
import { BOLT, blob, calendar, clamp, DAYS, DR, ease, FLAT, glass, grate, handset, LAYS, lerp, outside, phone, poly, PW, room, rnd, seismo, wire, wirePath, write, writing, WA, WB, type G, type Lay } from './pv1193-paint'
import { bulldog, FULL, CUT, ELBOW, Paper, pencil } from './pv1193-paper'
import { DAYS as WHEN, hour, INK } from './pv1193-words'

export type Rect = [x: number, y: number, w: number, h: number]
export type View = 'title' | 'phone' | 'room' | 'grate' | 'cal' | 'roll' | 'whole' | 'cut' | 'fallen' | 's1' | 's2' | 's3' | 's4' | 's5'
interface Cam { x: number; y: number; s: number }
interface Bit { x: number; y: number; v: number; r: number; w: number }

const HIST = 240
export class Scene {
  l: Lay
  paper: Paper
  pts: number[][]
  g: G
  W = 0
  H = 0
  pad = 58
  dpr = 1
  t = 0
  day = 0
  // the telephone
  off = false
  lift = 0
  hook = 1
  /** Held down by the visitor. */
  press = false
  ring = 0
  fall = 0
  // what goes along the line
  voc = 0
  breath = 0
  fill = 0
  /** The visitor's word: 0 to 1, and how much of it is still to be seen. */
  word = 0
  wordA = 0
  ghost = false
  dots = 0
  dotsA = 0
  turn_ = 0
  amp = [0.6, 0.6, 0.7]
  want = [0.6, 0.6, 0.7]
  // the room
  shake = 0
  dust = 0
  dusty = 0
  spilled = false
  rip = 0
  trucks = 0
  motor = false
  still = 0
  stillTo = 0
  dusk = 0
  leaf = 0
  // the grate
  turn = [0, 0, 0, 0]
  bolt = 4
  wrench = 0
  near = 0
  nearTo = 0
  pen = false
  penDown = false
  clipFloor = false
  onTick: (dt: number) => void = () => {}

  private cam: Cam = { x: 0, y: 0, s: 1 }
  private from: Cam | null = null
  private to: View = 'phone'
  private k = 1
  private secs = 1
  private bg = document.createElement('canvas')
  private key = ''
  private tr = [0, 1, 2].map(() => new Float32Array(HIST))
  private head = 0
  private acc = 0
  private nowN = [0, 0, 0]
  private his = new Float32Array(HIST)
  private mine = new Float32Array(HIST)
  private hh = 0
  private hacc = 0
  private bits: Bit[] = []
  private raf = 0
  private last = 0
  private seen = true
  private io: IntersectionObserver
  calm = reducedMotion()

  constructor(public cv: HTMLCanvasElement, public host: HTMLElement, public L: Lang) {
    this.g = cv.getContext('2d', { alpha: false })!
    this.l = LAYS[host.clientWidth / Math.max(1, host.clientHeight) < 1 ? 'tall' : 'wide']
    this.paper = new Paper(this.l, L)
    this.pts = wirePath(this.l)
    this.io = new IntersectionObserver((e) => (this.seen = e[e.length - 1].isIntersecting))
    this.io.observe(host)
    this.size()
    const step = (now: number) => {
      this.raf = requestAnimationFrame(step)
      const dt = Math.min(0.06, (now - this.last) / 1000 || 0)
      this.last = now
      if (!this.seen) return
      this.tick(dt)
    }
    this.raf = requestAnimationFrame(step)
  }
  stop() { cancelAnimationFrame(this.raf); this.io.disconnect() }

  size() {
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    this.W = w; this.H = h; this.pad = w < 720 ? 58 : 62
    this.dpr = Math.min(w * h > 900000 ? 1.35 : 2, devicePixelRatio || 1)
    this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr)
    const l = LAYS[w / h < 1 ? 'tall' : 'wide']
    if (l !== this.l) {
      this.l = l; this.pts = wirePath(l)
      const full = this.paper.len >= FULL
      this.paper.l = l; this.paper.wl = l.fy - l.paper.y; this.paper.len = full ? FULL : this.paper.wl
    }
    this.cam = this.fit(this.to); this.from = null; this.k = 1; this.key = ''
    this.paint()
  }

  // ---- the camera
  rect(v: View): Rect {
    const l = this.l, T = l.tall, room = (this.H - this.pad) / this.W, px = l.paper.x
    const Y = (p: number) => this.paper.at(0, p)[1]
    if (v === 'phone') return T ? (room < 1.9 ? [0, -408, 640, 1010] : [0, -566, 640, 1290]) : [384, -132, 1430, 812]
    if (v === 'title') return T ? [0, 140, 640, 1290] : [1236, -150, 1430, 836]
    if (v === 'cal') return T ? [0, -580, 640, 900] : [384, -132, 1430, 812]
    if (v === 'room') return T ? [-300, -200, 980, 1300] : [-180, -180, 2010, 1180]
    if (v === 'grate') return [l.drain.x - 262, l.drain.y - (T ? 300 : 262), 524, T ? 600 : 494]
    if (v === 'fallen') return T ? [-20, -10, 700, 1080] : [860, 250, 960, 800]
    if (v === 'whole') return [px - 46, Y(-46), PW + 92, Y(FULL + 60) - Y(-46)]
    if (v === 'roll') return [px - 44, Y(650), PW + 88, Y(FULL + 70) - Y(650)]
    if (v === 'cut') return [px - 100, Y(CUT - 190), PW + 150, Y(FULL + 76) - Y(CUT - 190)]
    const i = Number(v[1]), a = Y(ELBOW(i)[1]) - 90, b = Y(ELBOW(i + 1)[1]) + 84
    return [px - 36, a, PW + 72, b - a]
  }
  private fit(v: View): Cam {
    const [x, y, w, h] = this.rect(v)
    // the drawing needs room above it for what he is saying
    const strip = this.strip(v) && v !== 'whole' && v !== 'cut' ? (this.W < 720 ? 128 : 116) : 0, top = this.pad + strip, H = this.H - top - (strip ? 12 : 0)
    const s = Math.min(this.W / w, H / h)
    return { s, x: x + w / 2, y: y + h / 2 - (top + H / 2 - this.H / 2) / s }
  }
  /** Views where the words come on a strip of paper instead of on the wall. */
  strip = (v: View = this.to) => v !== 'phone' && v !== 'cal' && v !== 'title'
  get view() { return this.to }
  /** Tests turn the pages of the story faster (?fast=). */
  rush = 1
  look(v: View, secs = 1.6) {
    secs /= this.rush
    if (v === this.to && this.k >= 1) return
    this.to = v
    if (this.calm) secs = 0
    this.from = secs ? { ...this.cam } : null
    this.k = secs ? 0 : 1; this.secs = secs || 1
    if (!secs) this.cam = this.fit(v)
  }
  px(x: number, y: number): [number, number] { return [(x - this.cam.x) * this.cam.s + this.W / 2, (y - this.cam.y) * this.cam.s + this.H / 2] }
  world(cx: number, cy: number): [number, number] { const r = this.cv.getBoundingClientRect(); return [(cx - r.left - this.W / 2) / this.cam.s + this.cam.x, (cy - r.top - this.H / 2) / this.cam.s + this.cam.y] }
  get scale() { return this.cam.s }

  // ---- time
  /** A word of his going along the line. */
  private wave(dt: number) {
    this.hacc += dt * 60
    while (this.hacc >= 1) {
      this.hacc--; this.hh = (this.hh + 1) % HIST
      this.his[this.hh] = lerp(this.his[(this.hh + HIST - 1) % HIST], this.voc, 0.16)
      const m = this.press ? 0.35 + 0.65 * this.word : 0
      this.mine[this.hh] = lerp(this.mine[(this.hh + HIST - 1) % HIST], m, this.press ? 0.3 : 0.1)
    }
  }
  private past(b: Float32Array, s: number) { return b[(this.hh - Math.min(HIST - 1, Math.round(s * 60)) + HIST) % HIST] }
  private disp = (i: number) => {
    const n = this.pts.length - 1, u = i / n, k = clamp((i - WA) / 5) * clamp((WB - i) / 5), flat = k > 0 ? 1 : 0.35, t = this.t
    const q = this.calm ? 0.45 : 1
    const h = this.past(this.his, u * 0.7) * Math.sin(t * (this.calm ? 6 : 27) - i * 0.95) * 8 * (0.62 + 0.38 * Math.sin(t * 7.3 + i * 0.13))
    const m = this.past(this.mine, (1 - u) * 0.75) * 15 * Math.sin(i * 0.62 + t * (this.calm ? 3 : 13))
    const b = this.breath * Math.sin(Math.PI * clamp((i - WA) / (WB - WA))) * 9
    return (h * flat + m * flat) * q + b
  }
  private quake(dt: number) {
    for (let i = 0; i < 3; i++) this.amp[i] += (this.want[i] - this.amp[i]) * Math.min(1, dt * (this.want[i] > this.amp[i] ? 4 : 1.5))
    this.acc += dt * 24
    while (this.acc >= 1) {
      this.acc--; this.head = (this.head + 1) % HIST
      const t = this.head * 0.041 + Math.floor(this.t) * 9.1
      this.tr.forEach((b, i) => {
        const a = this.amp[i], w = Math.sin(t * 23 + i * 2) + 0.7 * Math.sin(t * 41 + i) + (rnd(this.t * 31 + i) - 0.5) * 1.8
        b[this.head] = clamp((a * w) / 1.9, -44, 44)
      })
      const loud = Math.max(...this.amp)
      A.mix.needle(loud > 1.4 ? clamp(loud / 40) : 0.02)
    }
    this.nowN = this.nowN.map((v, i) => lerp(v, this.tr[i][this.head], Math.min(1, dt * 30)))
  }
  private tick(dt: number) {
    this.t += dt
    this.onTick(dt)
    if (this.k < 1) {
      this.k = Math.min(1, this.k + dt / this.secs)
      const e = ease(this.k), a = this.from ?? this.cam, b = this.fit(this.to)
      this.cam = this.k >= 1 ? b : { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), e)) }
    }
    const up = (v: number, to: number, r: number) => (Math.abs(to - v) < 0.004 ? to : v + (to - v) * Math.min(1, dt * r))
    this.hook = this.press ? 1 : up(this.hook, this.off || this.lift > 0.2 ? 0 : 1, 26)
    this.lift = this.off ? Math.min(1, this.lift + dt / (this.calm ? 0.01 : 0.55)) : Math.max(0, this.lift - dt / (this.calm ? 0.01 : 0.45))
    this.near = up(this.near, this.nearTo, 7)
    this.still = up(this.still, this.stillTo, 1.1)
    this.shake = up(this.shake, 0, 0.9)
    this.rip = up(this.rip, 0, 0.55)
    if (this.wordA > 0 && !this.press) this.wordA = Math.max(0, this.wordA - dt * (this.word >= 1 ? 0.55 : 3))
    if (this.dotsA > 0) { this.dots = Math.min(1, this.dots + dt * 2.6); this.dotsA = Math.max(0, this.dotsA - dt * 0.5) }
    this.wave(dt); this.quake(dt)
    this.fallDust(dt)
    this.paint()
  }
  private fallDust(dt: number) {
    if (this.dust > 0) {
      this.dust = Math.max(0, this.dust - dt * 0.24)
      if (!this.calm) {
        const [x0, y0] = this.world(this.cv.getBoundingClientRect().left, this.cv.getBoundingClientRect().top), w = this.W / this.cam.s
        const n = this.dust * dt * 150
        for (let i = 0; i < n || Math.random() < n - i; i++) { const c = x0 + (Math.floor(Math.random() * 7) + 0.3 + Math.random() * 0.3) * (w / 7); this.bits.push({ x: Math.random() < 0.6 ? c : x0 + Math.random() * w, y: y0 - 10, v: 60 + Math.random() * 160, r: 0.8 + Math.random() ** 3 * 5, w: Math.random() * 6 }); if (this.bits.length > 260) break }
      }
    }
    const end = this.l.fy + 200
    this.bits = this.bits.filter((b) => { b.v += dt * 240; b.y += b.v * dt; b.x += Math.sin(this.t * 3 + b.w) * dt * 16; return b.y < end })
  }

  // ---- the picture
  private back() {
    const move = this.k < 1, q = move ? 0.62 : 1, c = this.bg, d = Math.round(this.dusty * 8) / 8
    const key = `${this.cam.x.toFixed(1)},${this.cam.y.toFixed(1)},${this.cam.s.toFixed(4)},${this.day},${d},${this.cv.width},${this.cv.height},${this.l.tall},${q}`
    if (key === this.key) return
    this.key = key
    c.width = Math.round(this.cv.width * q); c.height = Math.round(this.cv.height * q)
    const g = c.getContext('2d', { alpha: false })!, s = this.cam.s * this.dpr * q
    g.setTransform(s, 0, 0, s, c.width / 2 - this.cam.x * s, c.height / 2 - this.cam.y * s)
    room(g, this.l, this.day, { dusty: d })
  }
  paint() {
    this.back()
    const { g, l, cv, cam, t } = this, s = cam.s * this.dpr, D = DAYS[this.day]
    const j = this.calm ? 0 : this.shake, jx = Math.sin(t * 47) * 5 * j, jy = Math.sin(t * 61 + 1) * 4 * j
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1
    g.fillStyle = D.low; g.fillRect(0, 0, cv.width, cv.height)
    // when it shakes, the wall itself is behind the wall, never an empty edge
    if (j) g.drawImage(this.bg, 0, 0, cv.width, cv.height)
    g.drawImage(this.bg, jx * this.dpr, jy * this.dpr, cv.width, cv.height)
    g.setTransform(s, 0, 0, s, cv.width / 2 - cam.x * s + jx * this.dpr, cv.height / 2 - cam.y * s + jy * this.dpr)
    outside(g, l, this.day, { trucks: this.trucks, motor: this.motor, t, calm: this.calm })
    this.beam(g, D.sun, D.sunK)
    // the block of days
    const nx = WHEN[Math.min(5, this.day + 1)], nw = WHEN[this.day], pt = this.L === 'pt-BR', face = (d: (typeof WHEN)[number]) => ({ sm: d.sm[this.L], h: hour(d.h, pt) })
    g.save(); g.translate(l.cal.x, l.cal.y); calendar(g, face(nw), face(nx), this.leaf); g.restore()
    this.paper.draw(g, D)
    if (this.clipFloor) { const [x, y] = this.paper.at(-66, FULL - 60); g.save(); g.translate(x, y); g.rotate(0.6); g.scale(1.25, 1.1); bulldog(g); g.restore() }
    wire(g, l, this.pts, this.disp, this.fill, cam.x - this.W / 2 / cam.s + 4)
    grate(g, l, { turn: this.turn, at: this.bolt, wrench: this.wrench, near: this.near })
    g.save(); g.translate(l.seis.x, l.seis.y); g.scale(l.seis.s, l.seis.s); seismo(g, { trace: this.tr, head: this.head, now: this.nowN, step: 1.36, shake: 0 }); g.restore()
    g.save(); g.translate(l.glass.x, l.glass.y); g.scale(l.tall ? 1.1 : 1, l.tall ? 1.1 : 1); glass(g, { rip: this.rip, t, spilled: this.spilled, calm: this.calm }); g.restore()
    this.tel(g)
    this.marks(g)
    if (this.pen && this.paper.tip) { const [x, y] = this.paper.at(...this.paper.tip); pencil(g, x, y, this.penDown) }
    if (this.bits.length) { g.fillStyle = 'rgba(247,232,205,0.92)'; for (const b of this.bits) { g.beginPath(); g.ellipse(b.x, b.y, b.r * 0.8, b.r + b.v * 0.006, 0, 0, 7); g.fill() } }
    this.air(g, D.veil)
  }
  private beam(g: G, sun: string, k: number) {
    const l = this.l, w = l.win, p = l.patch
    if (k < 0.2) return
    const q = g.createLinearGradient(w.x + w.w / 2, w.y + w.h, p.x + 160, l.fy)
    q.addColorStop(0, sun); q.addColorStop(1, `${sun}00`)
    g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = k * 0.5; g.fillStyle = q
    poly(g, [[w.x, w.y + w.h], [w.x + w.w, w.y + w.h], [p.x + 340, l.fy - 40], [p.x - 70, l.fy]]); g.fill(); g.restore()
    if (this.calm) return
    // motes, slow, only where the light is
    g.fillStyle = '#fffbea'
    for (let i = 0; i < 44; i++) {
      const a = (rnd(i) + this.t * (0.004 + rnd(i + 9) * 0.008)) % 1, b = rnd(i + 20), x0 = lerp(w.x, w.x + w.w, b), x1 = lerp(p.x - 60, p.x + 330, b), x = lerp(x0, x1, a) + Math.sin(this.t * 0.4 + i) * 14, y = lerp(w.y + w.h, l.fy - 20, a) + Math.cos(this.t * 0.31 + i * 2) * 12
      g.globalAlpha = 0.6 * Math.sin(a * Math.PI) * (0.5 + 0.5 * Math.sin(this.t * 0.5 + i * 1.7)); g.beginPath(); g.arc(x, y, 1 + rnd(i + 30) * 1.6, 0, 7); g.fill()
    }
    g.globalAlpha = 1
  }
  /** Where the telephone is now: on the table, falling, or on the floor. */
  private tel(g: G) {
    const l = this.l, p = l.phone, k = this.fall, drop = l.desk.foot + 44 - p.y
    const sl = ease(k / 0.35), dn = clamp((k - 0.3) / 0.5) ** 2, b = k > 0.8 ? Math.sin((k - 0.8) * 5 * Math.PI) * 26 : 0
    const at = (dx: number, dy: number, r: number) => { g.save(); g.translate(p.x + dx, p.y + dy); g.scale(p.s, p.s); g.rotate(r) }
    if (k > 0) { blob(g, p.x - 120 * dn, p.y + drop + 8, 220 * dn + 1, 26, '20,12,36', 0.55 * dn) }
    // the halo when it is the visitor's turn
    if (this.turn_ > 0.01 && k <= 0) { g.save(); g.globalCompositeOperation = 'soft-light'; blob(g, p.x, p.y - 176 * p.s, 210 * p.s, 150 * p.s, '255,250,220', this.turn_ * 0.95); g.restore() }
    at(-34 * sl - 90 * dn, -10 * Math.sin(sl * Math.PI) + drop * dn - b, -0.1 * sl - 0.12 * dn)
    phone(g, { hook: this.hook, off: this.lift > 0, ring: this.ringA(), L: this.L, tape: INK.tape[this.L], fall: k, t: this.t, calm: this.calm, hang: false })
    if (this.lift > 0 && this.lift < 1 && k <= 0) { const e = ease(this.lift); g.globalAlpha = 1 - clamp((e - 0.7) / 0.3); g.translate(e * 210, -8 - Math.sin(e * 2.2) * 70 + e * e * 240); g.rotate(e * 0.9); g.scale(1 + e * 0.5, 1 + e * 0.5); handset(g) }
    g.restore()
    if (this.ring > 0 && k <= 0) this.rings(g)
  }
  private ringA() { return this.ring > 0 && !this.calm ? Math.sin(this.t * 58) * 0.014 * this.ring : 0 }
  private rings(g: G) {
    const p = this.l.phone, y = p.y - 205 * p.s
    g.lineCap = 'round'; g.lineWidth = 5
    for (const m of [-1, 1]) for (let i = 0; i < 3; i++) {
      const k = this.calm ? 1 : clamp(1.4 - Math.abs(((this.t * 2.6) % 3.4) - i))
      g.globalAlpha = this.ring * k * 0.9; g.strokeStyle = '#c4452b'
      const r = (186 + i * 20) * p.s; g.beginPath(); g.arc(p.x, y + 40, r, m > 0 ? -0.42 : Math.PI + 0.14, m > 0 ? -0.14 : Math.PI + 0.42); g.stroke()
    }
    g.globalAlpha = 1
  }
  private marks(g: G) {
    const m = this.l.mark, w = this.L === 'en' ? 'mm-hm' : 'aham', p = writing(w), W = p[p.length - 1][0], s = Math.min(1.04, 252 / W)
    if (this.press && this.ghost) write(g, w, m.x, m.y, s, 1, '#263a78', 0.17)
    if (this.wordA > 0) write(g, w, m.x, m.y, s, this.word, '#263a78', clamp(this.wordA * 1.6))
    if (this.dotsA > 0) write(g, '...', m.x + 70, m.y, 1.35, this.dots, '#263a78', clamp(this.dotsA * 1.6))
  }
  private air(g: G, veil: string) {
    const W = this.cv.width, H = this.cv.height
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = veil; g.fillRect(0, 0, W, H)
    const v = 0.16 + this.still * 0.34, q = g.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.42, W / 2, H * 0.52, Math.hypot(W, H) * 0.6)
    q.addColorStop(0, 'rgba(38,18,54,0)'); q.addColorStop(1, `rgba(38,18,54,${v})`); g.fillStyle = q; g.fillRect(0, 0, W, H)
    if (this.calm && this.dust > 0) { g.fillStyle = `rgba(247,232,205,${this.dust * 0.3})`; g.fillRect(0, 0, W, H) }
    if (this.dusk > 0) { g.fillStyle = `rgba(28,16,44,${this.dusk})`; g.fillRect(0, 0, W, H) }
  }
  /** Things a hand can take, in units of the room. */
  hot(what: 'phone' | 'grate' | 'cal' | 'paper' | 'roll' | 'low' | 'clip'): Rect {
    const l = this.l, p = l.phone, px = l.paper.x, Y = (q: number) => this.paper.at(0, q)[1]
    if (what === 'phone') return [p.x - 200 * p.s, p.y - 252 * p.s, 400 * p.s, 292 * p.s]
    if (what === 'grate') return [l.drain.x - 250, l.drain.y - 236, 500, 472]
    if (what === 'cal') return [l.cal.x - 22, l.cal.y - 14, 144, 170]
    if (what === 'roll') { const y = Y(this.paper.len); return [px - 40, y - 90, PW + 80, 170] }
    if (what === 'low') return [px + 96, Y(CUT + 4), PW - 60, Y(FULL + 30) - Y(CUT + 4)]
    if (what === 'clip') return [px - 128, Y(FULL - 130), 124, 118]
    return [px - 30, Y(0), PW + 60, Y(FULL) - Y(0)]
  }
}
export { BOLT, DR, FLAT }
