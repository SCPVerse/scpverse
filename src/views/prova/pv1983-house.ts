// SCP-1983: the house as something that lives. It keeps the light, what the light holds up, who walks and who is walked
// after; the story (pv1983.ts) only listens. One rule everywhere: light gives a shadow its edges.
import type { Lang } from '../../i18n'
import * as A from './pv1983-sound'
import { CEIL, clamp, ease, lerp, mixSuit, Pen, person, SHADE, sole, thing, wall, type G } from './pv1983-paint'
import { ROOMS, type FolkDef, type GateDef, type LightDef, type RoomDef, type RoomId } from './pv1983-rooms'
import { WALL } from './pv1983-words'

export interface Light extends LightDef { on: boolean; lum: number; dead: boolean; way?: number; since?: number }
export interface Folk extends FolkDef { gone: boolean; free: number; a: number; hold?: boolean }
export interface Thing { x: number; dir: number; k: number; ph: number; reach: number; a: number; b: number; home: number; to: number; seed: number; hunt: boolean; lost: number; carry: Light | null; dark: number; leave: boolean; still: boolean; hidden: boolean; visit?: boolean }
interface Walk { x: number; y: number; dir: number; next: number; squeak: boolean; side: number; until: number; back: boolean; near: boolean; end?: () => void }
interface Print { x: number; y: number; dir: number; t: number }
export interface Events { bump(g: GateDef): void; pass(g: GateDef & { k: number }): void; caught(l: Light | null): void; steps(w: Walk): void; turned(): void; seen(): void; arrive?(): void }

const SPEED = 330, TALL = 236
export class House {
  g: G
  L: Lang
  id: RoomId = 'out'
  def: RoomDef = ROOMS.out
  W = 0; H = 0; s = 1; ox = 0; fy = 0; pad = 58
  dpr = 1
  t = 0
  camX = 0
  /** The story may hold the picture somewhere. */
  look: number | null = null
  lights: Light[] = []
  gates: (GateDef & { k: number; in: boolean })[] = []
  folk: Folk[] = []
  things: Thing[] = []
  walks: Walk[] = []
  prints: Print[] = []
  me = { x: 200, dir: 1, ph: 0, str: 0, goal: null as number | null, lamp: true, lum: 1, hunch: 0, hunchTo: 0, palm: 0, sit: 0, sitTo: 0, ax: 420, ay: -190, tx: 420, ty: -190, wx: 420, wy: -190, power: 0.62, hidden: false, safe: 200, way: 0, since: -9 }
  /** The front door: 0 is wide open, 1 is shut. */
  leaf = 0
  fade = 0; fadeTo = 0
  /** Nobody hunts while something is being read or shown. */
  calmly = false
  frozen = false
  waves = false
  slit = 0
  dusk = 0
  rise = 0
  rush = 1
  /** Things lying about: a sheet, his flashlight on the hook, the cut cable, five sheets on a floor in the morning. */
  paper: [number, number] | null = null
  hook = false
  cable = false
  floor5 = false
  /** The last light, and how far it reaches. */
  glare = 0
  after: (() => void) | null = null
  on: Events
  paints = 0
  frame: (dt: number) => void = () => {}
  private then: (() => void) | null = null
  private art: Record<'lit' | 'dark', HTMLCanvasElement> = { lit: document.createElement('canvas'), dark: document.createElement('canvas') }
  private lay = document.createElement('canvas')
  private ax0 = 0
  private raf = 0
  private last = 0
  private dirty = true
  private seen = true
  private io: IntersectionObserver
  private glow = new Map<string, HTMLCanvasElement>()

  constructor(public cv: HTMLCanvasElement, public host: HTMLElement, L: Lang, public calm: boolean, on: Events) {
    this.L = L; this.on = on
    this.g = cv.getContext('2d', { alpha: false })!
    this.io = new IntersectionObserver((e) => (this.seen = e[e.length - 1].isIntersecting))
    this.io.observe(host)
    const step = (now: number) => {
      this.raf = requestAnimationFrame(step)
      const dt = Math.min(0.15, (now - this.last) / 1000 || 0), n = Math.ceil(dt / 0.05) * this.rush
      this.last = now
      if (!this.seen || document.hidden) return
      // a slow telephone sees fewer pictures of the same walk, at the same pace
      for (let i = 0; i < n; i++) this.tick((dt * this.rush) / n)
      this.frame(dt)
      if (this.dirty) { this.dirty = false; this.paint() }
    }
    this.raf = requestAnimationFrame(step)
  }
  stop() { cancelAnimationFrame(this.raf); this.io.disconnect() }
  wake() { this.dirty = true }

  // ---- where things are
  size() {
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    this.W = w; this.H = h; this.pad = 58
    const room = h - this.pad, low = h < 480
    this.s = this.id === 'out' ? Math.min(w / (w < h ? 560 : 1900), (room * 0.8) / 640) : Math.min((room * (low ? 0.9 : w < h ? 0.73 : 0.82)) / 640, w / (w < h ? 455 : 900))
    this.dpr = Math.min(w * h > 900000 ? 1.25 : 1.5, devicePixelRatio || 1)
    // in a tall screen the floor goes up, and the hand has room under it
    this.fy = low ? h - 26 : w < h ? this.pad + room * (this.id === 'out' ? 0.52 : 0.81) : h - Math.max(70, room * 0.12)
    this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr)
    this.lay.width = this.cv.width; this.lay.height = this.cv.height
    this.bake(); this.camX = this.aimCam(); this.dirty = true
  }
  private bake() {
    const k = this.s * this.dpr, view = this.W / this.s
    let a = Math.min(0, (this.def.w - view) / 2) - 28, b = Math.max(this.def.w, (this.def.w + view) / 2) + 28
    this.ax0 = a
    if (this.id === 'out') { this.ax0 = a = this.aimCam() - view / 2 - 20; b = a + view + 40 }
    for (const n of ['lit', 'dark'] as const) {
      const c = this.art[n], g = c.getContext('2d')!
      c.width = Math.ceil((b - a) * k); c.height = this.cv.height
      g.setTransform(k, 0, 0, k, -a * k, this.fy * this.dpr)
      this.def.art(new Pen(g, n === 'dark'), this.def.w)
    }
  }
  enter(id: RoomId, x = 120) {
    this.id = id; this.def = ROOMS[id]
    this.lights = this.def.lights.map((l) => ({ ...l, on: !!l.on, lum: l.on ? 1 : 0, dead: false }))
    this.gates = this.def.gates.map((g) => ({ ...g, k: 0, in: false }))
    this.folk = this.def.folk.map((f) => ({ ...f, gone: false, free: 0, a: 1 }))
    this.things = this.def.things.map((q, i) => this.make(q.x, q.a, q.b, i))
    this.walks = []; this.prints = []; this.look = null; this.slit = 0; this.calmly = this.frozen = false
    Object.assign(this.me, { x, dir: 1, goal: null, str: 0, palm: 0, sit: 0, sitTo: 0, hunch: 0, hunchTo: 0, hidden: false, safe: x, tx: x + 240, ty: -190, wx: x + 240, wy: -190, ax: x + 240, ay: -190 })
    this.then = null
    this.size()
  }
  make(x: number, a: number, b: number, seed = 0): Thing { return { x, dir: -1, k: 0, ph: seed, reach: 0, a, b, home: x, to: a, seed: seed * 2.3, hunt: false, lost: 0, carry: null, dark: 0, leave: false, still: false, hidden: false } }
  private aimCam() {
    const half = this.W / this.s / 2, w = this.def.w
    if (this.id === 'out') return this.W < this.H ? 750 : 1140
    if (w <= half * 2) return w / 2
    const m = this.me, ahead = m.dir * Math.min(150, half * 0.36)
    return clamp(this.look ?? m.x + ahead, half - 24, w - half + 24)
  }
  px(x: number, y: number): [number, number] { return [(x - this.camX) * this.s + this.W / 2, y * this.s + this.fy] }
  world(cx: number, cy: number): [number, number] { const r = this.cv.getBoundingClientRect(); return [(cx - r.left - this.W / 2) / this.s + this.camX, (cy - r.top - this.fy) / this.s] }
  light(id: string) { return this.lights.find((l) => l.id === id) }

  // ---- light
  private spot(l: Light, x: number) { return l.lum * clamp((l.r + 12 - Math.abs(x - l.x)) / 34) }
  /** How lit a place on the floor is, without the flashlight. */
  lit(x: number) { let v = 0; for (const l of this.lights) v = Math.max(v, this.spot(l, x)); return v }
  /** How much of the flashlight falls there. */
  beam(x: number, y = -150) { const m = this.me; return m.lum * clamp(1.25 - Math.hypot(x - m.ax, (y - m.ay) * 0.7) / (this.id === 'nest' || this.id === 'last' ? 210 : 170)) }
  src(id: string) { return id === 'me' ? this.me.lum : (this.light(id)?.lum ?? 0) }

  /** From the moment the light is told to go, the way is open. */
  private solid(g: GateDef & { k: number }) { return g.k > 0.4 && (g.src === 'me' ? this.me.lamp : !!this.light(g.src)?.on) }

  // ---- walking
  go(x: number, then: (() => void) | null = null) { this.me.goal = clamp(x, 40, this.def.w - 40); this.then = then; this.dirty = true }
  halt() { this.me.goal = null; this.then = null }
  private walk(dt: number): boolean {
    const m = this.me
    let busy = false
    if (m.goal !== null && !this.frozen) {
      const d = m.goal - m.x, step = SPEED * dt
      if (Math.abs(d) > 3) m.dir = Math.sign(d)
      let nx = Math.abs(d) <= step ? m.goal : m.x + Math.sign(d) * step
      for (const g of this.gates) {
        const a = g.x0 - 30, b = g.x1 + 30, was = m.x > a && m.x < b, will = nx > a && nx < b
        if (!was && will && this.solid(g)) { nx = m.x < (a + b) / 2 ? a : b; m.goal = null; this.then = null; m.palm = 1; A.thud(); this.on.bump(g); break }
        if (!was && will) this.on.pass(g)
      }
      const moved = Math.abs(nx - m.x)
      m.x = nx; m.ph += moved * 0.0215
      if (moved && Math.floor((m.ph - moved * 0.0215) / Math.PI) !== Math.floor(m.ph / Math.PI)) A.mine()
      if (m.goal !== null && Math.abs(m.goal - m.x) < 1) { m.goal = null; const f = this.then; this.then = null; f?.() }
      busy = true
    } else for (const g of this.gates) {
      // a wall that comes back with somebody in it lets them out on the nearest side
      if (this.solid(g) && m.x > g.x0 - 30 && m.x < g.x1 + 30) { m.x += (m.x < (g.x0 + g.x1) / 2 ? -1 : 1) * 220 * dt; busy = true }
    }
    const st = m.goal !== null ? 1 : 0
    if (Math.abs(st - m.str) > 0.01) { m.str = lerp(m.str, st, Math.min(1, dt * 12)); busy = true } else m.str = st
    for (const [k, to, r] of [['hunch', m.hunchTo, 3], ['sit', m.sitTo, 3]] as const) { if (Math.abs(m[k] - to) > 0.005) { m[k] = lerp(m[k], to, Math.min(1, dt * r)); busy = true } else m[k] = to }
    if (m.palm > 0 && (m.goal !== null || m.palm < 1)) { m.palm = Math.max(0, m.palm - dt * 3); busy = true }
    // the light follows the hand at once
    this.reach()
    if (Math.abs(m.tx - m.ax) + Math.abs(m.ty - m.ay) > 0.6) { const k = this.calm ? 1 : Math.min(1, dt * 26); m.ax = lerp(m.ax, m.tx, k); m.ay = lerp(m.ay, m.ty, k); busy = true }
    if (m.hunchTo && !this.walks.some((w) => Math.abs(w.x - m.x) < 130)) m.hunchTo = 0
    return busy
  }
  aim(x: number, y: number) {
    const m = this.me
    m.wx = x; m.wy = y; this.reach()
    if (m.goal === null && Math.abs(x - m.x) > 30 && !m.sitTo) m.dir = Math.sign(x - m.x)
    this.dirty = true
  }
  /** The light goes only so far, and further as the feet do. */
  private reach() {
    const m = this.me, sy = -178, d = Math.hypot(m.wx - m.x, m.wy - sy), k = Math.min(1, 640 / (d || 1))
    m.tx = m.x + (m.wx - m.x) * k; m.ty = clamp(sy + (m.wy - sy) * k, CEIL + 20, 30)
  }

  // ---- those who leave
  /** Somebody gets up and goes to the front door. */
  leaveFrom(x: number, o: { squeak?: boolean; back?: number; wait?: number; end?: () => void } = {}) {
    const w: Walk = { x, y: 26 + (this.walks.length % 3) * 13, dir: -1, next: o.wait ?? 0.35, squeak: !!o.squeak, side: 0, until: o.back ?? -80, back: false, near: false, end: o.end }
    this.walks.push(w)
    return w
  }
  private step(dt: number): boolean {
    for (const w of this.walks) {
      w.next -= dt
      if (w.next > 0) continue
      const to = w.x + w.dir * 54
      w.x = to; w.side ^= 1; w.next = 0.36
      this.prints.push({ x: w.x, y: w.y + (w.side ? 9 : -4), dir: w.dir, t: 0 })
      const d = (w.x - this.me.x) / 520
      A.step(clamp(d, -0.9, 0.9), clamp(1.15 - Math.abs(d) * 0.55, 0.16, 1), w.squeak && !!w.side)
      if (!w.near && Math.abs(w.x - this.me.x) < 120) { w.near = true; this.me.hunchTo = this.waves ? 0 : 1; A.cold(); this.on.steps(w) }
      if (w.dir < 0 && w.x <= w.until) {
        if (w.until > 0 && !w.back) { w.back = true; w.dir = 1; w.next = 1.5; w.until = this.def.w + 80; this.on.turned() }
      }
      if (w.x < -70 || w.x > this.def.w + 70) { w.next = 1e9; w.end?.() }
    }
    this.walks = this.walks.filter((w) => w.next < 1e8)
    const had = this.prints.length
    this.prints.forEach((p) => (p.t += dt)); this.prints = this.prints.filter((p) => p.t < 7)
    return had > 0
  }

  // ---- the ones that walk
  private stalk(dt: number): boolean {
    const m = this.me, calm = this.calm
    for (const v of this.things) {
      if (v.hidden) continue
      const here = Math.max(this.lit(v.x), v.carry ? 0.85 : 0, this.beam(v.x), this.id === 'last' ? this.me.lum * this.glare * clamp((560 - Math.abs(v.x - 1040)) / 220) : 0), mine = this.lit(m.x)
      v.k = lerp(v.k, clamp(here), Math.min(1, dt * 7))
      const dx = m.x - v.x, near = Math.abs(dx)
      let speed = v.k > 0.5 ? 92 : 46, tx = v.to
      const stop = this.calmly || this.frozen || v.still
      // it sees by the shadow you make: you are in the light, or you are the light
      const sees = !stop && !v.leave && !m.hidden && ((mine > 0.5 && near < (calm ? 420 : 640)) || (m.lamp && near < (calm ? 160 : 300)))
      if (sees && !calm) { if (!v.hunt) { v.hunt = true; this.on.seen() } v.lost = 1.6; v.to = tx = m.x; speed = v.k > 0.5 ? (near < 170 ? 118 : 196) : 74 }
      else if (sees) { tx = v.x; speed = 0; v.dir = Math.sign(dx) || v.dir }
      else if (v.hunt) { v.lost -= dt; tx = v.to; speed = 60; if (v.lost <= 0) { v.hunt = false; v.to = v.home } }
      if (v.carry) { speed = calm ? 70 : 104; tx = v.to }
      if (!stop) {
        const d = tx - v.x
        if (Math.abs(d) > 5) { v.dir = Math.sign(d); const st = Math.min(Math.abs(d), speed * dt); v.x += v.dir * st; v.ph += st * 0.034 }
        else if (!v.hunt && !v.carry) v.to = Math.abs(v.to - v.a) < 8 ? v.b : v.a
      }
      const r = !stop && v.hunt && near < 250 ? clamp((250 - near) / 170) : 0
      v.reach = lerp(v.reach, v.carry ? 0.75 : r, Math.min(1, dt * 5))
      if (!stop && !calm && !v.leave && near < 50 && v.k > 0.5 && (mine > 0.45 || m.lamp)) { this.on.caught(this.nearest(m.x)); break }
    }
    if (this.things.some((v) => v.visit && v.leave && v.x > this.def.w + 80)) this.things = this.things.filter((v) => !(v.visit && v.leave && v.x > this.def.w + 80))
    return this.things.some((v) => !v.hidden && !(this.calmly || this.frozen || v.still))
  }
  nearest(x: number) { return this.lights.filter((l) => l.on).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] ?? null }
  /** The closest any of them is, with edges on it. 1 is at arm's length. */
  get threat() { let k = 0; for (const v of this.things) if (v.hunt && !v.hidden) k = Math.max(k, clamp(1 - Math.abs(v.x - this.me.x) / 520) * v.k); return k }

  /** Going up and coming down take a while, and cannot turn round more than three times a second. */
  private ramp(l: { lum: number; way?: number; since?: number }, to: number, dt: number, secs: number) {
    const way = Math.sign(to - l.lum)
    if (way !== l.way && this.t - (l.since ?? -9) > 0.19 * this.rush) { l.way = way; l.since = this.t }
    l.lum = clamp(l.lum + (l.way ?? way) * (dt / secs))
  }
  private tick(dt: number) {
    this.t += dt
    let live = false
    for (const l of this.lights) {
      // never quicker than this, whatever the hand does: a light here cannot be made to flicker
      const to = l.on ? 1 : 0
      if (l.lum !== to) { this.ramp(l, to, dt, 0.42); live = true }
    }
    if (this.me.lum !== (this.me.lamp ? 1 : 0)) { this.ramp(this.me, this.me.lamp ? 1 : 0, dt, 0.24); live = true }
    live = this.walk(dt) || live
    live = this.step(dt) || live
    live = this.stalk(dt) || live
    for (const g of this.gates) { const m = this.me, near = g.src === 'me' ? clamp((760 - Math.abs(m.x - (g.x0 + g.x1) / 2)) / 160) : 1, k = this.src(g.src) * near; if (Math.abs(k - g.k) > 0.003) { g.k = k; live = true } }
    for (const f of this.folk) {
      const k = f.src === 'me' ? clamp(this.beam(f.x, -130) * 1.3) : this.src(f.src)
      if (Math.abs(k - f.a) > 0.004) { f.a = k; live = true }
      if (f.free > 0) { f.free += dt; live = true; if (f.free > 3.4) { f.free = 0; f.gone = true } }
      if (!f.gone && f.a > 0.05 && !this.calm && !this.frozen) live = true
    }
    if (this.fade !== this.fadeTo) { this.fade = this.fadeTo > this.fade ? Math.min(this.fadeTo, this.fade + dt * 2.6) : Math.max(this.fadeTo, this.fade - dt * 2); live = true }
    const c = this.aimCam()
    if (Math.abs(c - this.camX) > 0.4) { this.camX = this.calm && Math.abs(c - this.camX) > 500 ? c : lerp(this.camX, c, Math.min(1, dt * (this.look === null ? 3.2 : 1.7))); live = true } else this.camX = c
    if (live) this.dirty = true
  }

  // ------------------------------------------------ the picture
  private halo(c: string) {
    let im = this.glow.get(c)
    if (!im) {
      im = document.createElement('canvas'); im.width = im.height = 128
      const g = im.getContext('2d')!, r = g.createRadialGradient(64, 64, 2, 64, 64, 64)
      r.addColorStop(0, c); r.addColorStop(1, `${c}00`); g.fillStyle = r; g.fillRect(0, 0, 128, 128)
      this.glow.set(c, im)
    }
    return im
  }
  private mask(g: G) {
    const m = this.me
    for (const l of this.lights) {
      if (l.lum < 0.01) continue
      const R = l.r * 1.36, day = l.kind === 'day'
      const open = day ? 1 - this.leaf : 1
      if (open < 0.01) continue
      // tall like the room, as wide as the ground it holds
      g.save(); g.translate(l.x, Math.max(l.y, -300)); g.scale(day ? open : 1, l.r > 300 ? 1 : 1.6)
      const q = g.createRadialGradient(0, 0, R * 0.1, 0, 0, R)
      q.addColorStop(0, `rgb(0 0 0 / ${l.lum})`); q.addColorStop(0.62, `rgb(0 0 0 / ${l.lum * 0.94})`); q.addColorStop(0.76, `rgb(0 0 0 / ${l.lum * 0.5})`); q.addColorStop(1, 'rgb(0 0 0 / 0)')
      g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2); g.restore()
    }
    if (m.lum > 0.01 && !m.hidden) {
      const [hx, hy] = this.hand, a = Math.atan2(m.ay - hy, m.ax - hx), d = Math.hypot(m.ax - hx, m.ay - hy), R = this.pool, w = Math.min(0.5, Math.atan2(R * 0.86, Math.max(60, d)))
      const f = m.lum * (0.5 + 0.5 * m.power)
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a - w) * d, hy + Math.sin(a - w) * d); g.lineTo(hx + Math.cos(a + w) * d, hy + Math.sin(a + w) * d); g.closePath(); g.fillStyle = `rgb(0 0 0 / ${0.34 * f})`; g.fill()
      const q = g.createRadialGradient(m.ax, m.ay, R * 0.2, m.ax, m.ay, R); q.addColorStop(0, `rgb(0 0 0 / ${f})`); q.addColorStop(0.8, `rgb(0 0 0 / ${f * 0.9})`); q.addColorStop(1, 'rgb(0 0 0 / 0)')
      g.fillStyle = q; g.beginPath(); g.arc(m.ax, m.ay, R, 0, 7); g.fill()
    }
  }
  private one = document.createElement('canvas')
  /** A silhouette is one piece of paper: drawn whole, and only then made faint. */
  private ghost(g: G, x: number, y: number, a: number, f: (g: G) => void) {
    if (a < 0.02) return
    if (a > 0.985) { f(g); return }
    const k = this.s * this.dpr, w = Math.ceil(420 * k), h = Math.ceil(390 * k), c = this.one
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
    const o = c.getContext('2d')!
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, w, h); o.setTransform(k, 0, 0, k, (210 - x) * k, (345 - y) * k)
    f(o)
    g.save(); g.globalAlpha = a; g.drawImage(c, x - 210, y - 345, w / k, h / k); g.restore()
  }
  private hand: [number, number] = [0, 0]
  private get pool() { return 96 + 52 * this.me.power }

  paint() {
    if (!this.W) return
    this.paints++
    const { g, dpr, s, me: m } = this, k = s * dpr
    const cam = () => g.setTransform(k, 0, 0, k, (this.W / 2 - this.camX * s) * dpr, this.fy * dpr)
    const at = Math.round((this.W / 2 + (this.ax0 - this.camX) * s) * dpr)
    if (this.id === 'out') { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.art[this.dusk ? 'dark' : 'lit'], at, 0); cam(); this.porch(g); return }
    const y = Math.max(this.lit(m.x), 0)
    // where the hand is, before anything is lit by it
    const aim: [number, number] = [m.ax - m.x, m.ay + 0.8 * TALL * (1 - m.sit * 0.45)], arm = Math.atan2(aim[1], aim[0])
    this.hand = [m.x + Math.cos(arm) * 0.3 * TALL, -(0.78 - m.sit * 0.41) * TALL + Math.sin(arm) * 0.3 * TALL]
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1
    g.drawImage(this.art.dark, at, 0)
    const l = this.lay.getContext('2d')!
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, this.lay.width, this.lay.height)
    l.setTransform(k, 0, 0, k, (this.W / 2 - this.camX * s) * dpr, this.fy * dpr); this.mask(l)
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-in'; l.drawImage(this.art.lit, at, 0)
    g.drawImage(this.lay, 0, 0)
    cam()
    if (this.id === 'door') {
      this.entrance(g)
      if (m.lum > 0.05 && !m.hidden) { g.save(); g.beginPath(); g.arc(m.ax, m.ay, this.pool * 0.86, 0, 7); g.clip(); g.globalAlpha = m.lum; this.entrance(g, true); g.restore() }
    }
    for (const l of this.lights) if (l.lum > 0.02 && l.kind !== 'day' && l.kind !== 'buried') { const win = l.kind === 'window', R = l.kind === 'ceiling' ? 150 : 100; g.globalAlpha = l.lum * (win ? 0.4 : 0.6); if (win) g.drawImage(this.halo('#ffffff'), l.x - 130, -440, 260, 170); else g.drawImage(this.halo('#fff0b8'), l.x - R, l.y - R, R * 2, R * 2) }
    g.globalAlpha = 1
    this.pencil(g)
    this.shadows(g, y)
    this.fixtures(g)
    this.lying(g)
    for (const p of this.prints) sole(g, p.x, p.y, p.dir, Math.min(1, (7 - p.t) / 3) * 0.86)
    for (const v of this.things) if (!v.hidden) { if (v.carry) this.lampOf(g, v); const q = { x: v.x, dir: v.dir, k: v.k, ph: v.ph, reach: v.reach, t: this.calm ? v.seed : this.t, seed: v.seed }; thing(g, q, 'smoke'); this.ghost(g, v.x, 0, v.k, (o) => thing(o, q, 'paper')) }
    if (!m.hidden) {
      const suit = mixSuit(Math.max(y, this.id === 'door' && this.leaf < 0.6 && m.x < 660 ? 1 : 0))
      person(g, { x: m.x, dir: m.dir, h: TALL, ph: m.ph, str: m.str, hunch: Math.max(m.hunch, this.threat * 0.7), arm: m.palm > 0.3 ? null : [Math.cos(arm), Math.sin(arm)], palm: m.palm, pose: m.sit > 0.5 ? 'sit' : 'stand', t: 0 }, suit)
      const [hx, hy] = this.hand
      if (m.palm < 0.3) { g.save(); g.translate(hx, hy); g.rotate(arm); g.fillStyle = '#fff3dc'; g.fillRect(-20, -8, 34, 16); g.fillStyle = m.power > 0.9 ? '#c4473a' : '#3f78a8'; g.fillRect(-18, -6, 24, 12); g.fillStyle = m.lum > 0.3 ? '#fff6c8' : '#5a78b8'; g.beginPath(); g.moveTo(6, -7); g.lineTo(20, -12); g.lineTo(20, 12); g.lineTo(6, 7); g.fill(); g.restore() }
      if (m.lum > 0.02) { g.globalAlpha = m.lum * 0.5; g.drawImage(this.halo('#fff0b8'), hx - 60, hy - 60, 120, 120); g.globalAlpha = 1 }
    }
    if (this.rise > 0) { g.globalAlpha = this.rise * 0.9; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.art.lit, at, 0); g.globalAlpha = 1; cam() }
    if (this.fade > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = ease(this.fade); g.fillStyle = '#1c3157'; g.fillRect(0, 0, this.cv.width, this.cv.height); g.globalAlpha = 1 }
  }
  /** The day behind the open door, and the leaf that shuts it out. */
  private entrance(g: G, day = false) {
    const k = this.leaf, a = (1 - k) * 1.75, fx = 340 - Math.cos(a) * 180, dy = Math.sin(a) * 34
    if (k < 1) {
      g.save(); g.beginPath(); g.rect(160, -430, 180, 430); g.clip()
      g.fillStyle = '#c6eefb'; g.fillRect(160, -430, 180, 430); g.fillStyle = '#fbe9a4'; g.fillRect(160, -150, 180, 150); g.fillStyle = '#e3bd55'; g.beginPath(); g.moveTo(160, -120); g.quadraticCurveTo(250, -170, 340, -128); g.lineTo(340, 0); g.lineTo(160, 0); g.fill()
      g.strokeStyle = '#a5452f'; g.lineWidth = 6; g.beginPath(); g.moveTo(170, -120); g.lineTo(335, -104); g.stroke(); g.restore()
      // the day on the floor
      const w = Math.max(0, fx - 160)
      g.globalAlpha = 0.6 * Math.min(1, (1 - k) * 3); g.fillStyle = '#fff3c0'; g.beginPath(); g.moveTo(160, 0); g.lineTo(160 + Math.min(180, w), 0); g.lineTo(160 + Math.min(180, w) * 1.9 + 90 * (1 - k), 94); g.lineTo(180, 94); g.fill(); g.globalAlpha = 1
    }
    const c = (d: string, n: string) => (day || this.lit(250) * (1 - k * 0.98) > 0.4 ? d : n)
    g.fillStyle = c('#4f9a94', '#4a7cb4'); g.beginPath(); g.moveTo(340, -430); g.lineTo(fx, -430 - dy); g.lineTo(fx, dy); g.lineTo(340, 0); g.closePath(); g.fill(); g.strokeStyle = c('#2c6a66', '#b7d5fb'); g.lineWidth = 3; g.stroke()
    const u = (n: number) => lerp(340, fx, n), v = (n: number, y: number) => y + (y < -215 ? -1 : 1) * dy * n * (Math.abs(y + 215) / 215)
    if (Math.abs(fx - 340) > 26) for (const [y0, y1] of [[-396, -240], [-206, -36]]) { g.beginPath(); g.moveTo(u(0.14), v(0.14, y0)); g.lineTo(u(0.84), v(0.84, y0)); g.lineTo(u(0.84), v(0.84, y1)); g.lineTo(u(0.14), v(0.14, y1)); g.closePath(); g.stroke() }
    g.fillStyle = '#f7c23c'; g.beginPath(); g.arc(u(0.92), v(0.92, -196), 9, 0, 7); g.fill()
  }
  /** The house from the road, afterwards. */
  private porch(g: G) {
    const w = (c: string) => { g.fillStyle = c; for (const x of [354, 424]) for (const y of [-386, -300]) g.fillRect(x, y, 62, 74) }
    if (this.waves) { g.fillStyle = '#a5452f'; g.fillRect(664, -412, 172, 388); g.strokeStyle = '#7c2f1e'; g.lineWidth = 3; g.strokeRect(682, -394, 136, 160); g.strokeRect(682, -210, 136, 168); g.fillStyle = '#f7c23c'; g.beginPath(); g.arc(816, -196, 8, 0, 7); g.fill() }
    if (this.end === 'dark') { g.save(); g.translate(600, -40); g.fillStyle = '#fff6e6'; g.fillRect(-34, -14, 60, 26); g.fillStyle = '#c4473a'; g.fillRect(-52, -9, 20, 16); g.beginPath(); g.moveTo(26, -10); g.lineTo(44, -16); g.lineTo(44, 14); g.lineTo(26, 8); g.fillStyle = '#4a3240'; g.fill(); g.strokeStyle = '#4a5a9a'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-28 + i * 13, -9); g.lineTo(-24 + i * 13, 8); g.stroke() } g.restore() }
    if (this.end === 'lamp') { w('#ffe9a0'); g.fillStyle = '#5a3246'; g.beginPath(); g.ellipse(430, -290, 24, 30, 0, 0, 7); g.fill(); g.fillRect(398, -262, 66, 36) }
    if (this.end === 'halls') { g.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 0.9); w('#ffe9a0'); g.globalAlpha = 1; if (!this.calm) this.dirty = true }
  }
  end: string | null = null
  private lying(g: G) {
    const leaf = (x: number, y: number, r: number, w = 34, h = 44) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#fff6e6'; g.strokeStyle = '#1b2c4e'; g.lineWidth = 2; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.fill(); g.stroke(); g.strokeStyle = '#34438c'; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(-w * 0.34, -h * 0.28 + i * h * 0.18); g.lineTo(w * (0.34 - (i === 3 ? 0.3 : 0)), -h * 0.3 + i * h * 0.18) } g.stroke(); g.restore() }
    if (this.paper) leaf(this.paper[0], this.paper[1], -0.07)
    if (this.floor5) for (const [x, y, r] of [[430, 34, 0.5], [520, 58, -0.3], [596, 30, 0.12], [676, 62, 0.8], [752, 38, -0.5]]) { g.save(); g.translate(x, y); g.scale(1, 0.55); leaf(0, 0, r, 46, 58); g.restore() }
    if (this.id === 'door' && this.cable) { g.strokeStyle = '#1b1430'; g.lineWidth = 5; g.beginPath(); g.moveTo(this.me.hidden ? 350 : this.me.x - 12, this.me.hidden ? 20 : -112); g.bezierCurveTo(this.me.x + 20, 30, this.me.x + 60, 10, this.me.x + 96, 40); g.stroke(); g.fillStyle = '#f0a040'; g.fillRect(this.me.x + 93, 35, 11, 9) }
    if (this.hook) { g.save(); g.translate(566, -372); g.rotate(1.35); g.fillStyle = '#fff6e6'; g.fillRect(-36, -14, 76, 28); g.fillStyle = '#c4473a'; g.fillRect(-33, -10, 50, 20); g.fillStyle = '#fff6c8'; g.beginPath(); g.moveTo(18, -11); g.lineTo(38, -19); g.lineTo(38, 19); g.lineTo(18, 11); g.fill(); g.restore() }
  }
  private pencil(g: G) {
    if (this.me.lum < 0.05) return
    for (const n of this.def.notes) {
      const a = clamp(1.3 - Math.hypot(n.x - this.me.ax, (n.y - this.me.ay) * 0.8) / 150) * this.me.lum
      if (a < 0.02) continue
      g.save(); g.translate(n.x, n.y); g.rotate(-0.05); g.transform(1, 0, 0.16, 1, 0, 0); g.globalAlpha = clamp(a); g.fillStyle = '#3a2350'; g.textAlign = 'center'; g.font = "700 27px 'Segoe Print','Patrick Hand','Bradley Hand','Noteworthy',cursive"
      WALL[n.k][1][this.L].split('\n').forEach((q, i) => g.fillText(q, 0, i * 34)); g.restore()
    }
  }
  private shadows(g: G, y: number) {
    const m = this.me
    // your own, on the wall: this is what they see
    if (y > 0.1 && !m.hidden) { const l = this.lights.filter((q) => q.lum > 0.1).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0]; if (l) { const d = clamp((m.x - l.x) * 0.3, -90, 90) || 40; this.ghost(g, m.x + d, -26, 0.5 * y, (q) => person(q, { x: m.x + d, y: -26, dir: m.dir, h: TALL * 1.1, ph: m.ph, str: m.str, pose: m.sit > 0.5 ? 'sit' : 'stand' }, SHADE)) } }
    for (const f of this.folk) {
      if (f.gone) continue
      const t = this.calm || this.frozen ? 1 : this.t + f.x, win = this.id === 'mall', by = win ? -84 : f.pose === 'sit' ? -4 : -24
      if (f.free > 0) {
        // straightens, comes off the wall, goes
        const q = f.free, up = clamp(q / 1.1), go = clamp((q - 1.5) / 1.9)
        const lift = ease(clamp((q - 1.1) / 0.5))
        const o = { x: f.x + f.dir * go * 190, y: lerp(by, 6, lift), dir: f.dir, h: f.h, str: go > 0 ? 1 : 0, ph: q * 7, lean: lerp(0.26, 0, up), t: 0, kind: f.kind }
        this.ghost(g, o.x, o.y, 1 - ease(go), (c) => { person(c, { ...o, x: o.x + 7 * lift, y: o.y + 5 * lift }, '#dcecff'); person(c, o, '#2a2148') })
        continue
      }
      if (f.a < 0.03) continue
      this.ghost(g, f.x, by, clamp(f.a * 1.02), (g) => {
      const pull = f.pose === 'pull' ? 0.2 + 0.07 * Math.sin(t * 1.5) : 0
      // the line at its feet: it is held there
      if (f.pose === 'pull') { g.fillStyle = SHADE; g.beginPath(); g.moveTo(f.x - f.dir * 14, by); g.lineTo(f.x - f.dir * 118, by + 17); g.lineTo(f.x - f.dir * 118, by + 23); g.lineTo(f.x + f.dir * 22, by + 7); g.fill() }
      person(g, { x: f.x + (f.pose === 'pull' ? f.dir * 5 * Math.sin(t * 1.5) : 0), y: by, dir: f.dir, h: f.h, lean: pull, pose: this.waves && win ? 'wave' : f.pose, t, kind: f.kind }, SHADE) })
    }
    for (const q of this.gates) wall(g, q.kind, q.x0, q.x1, q.k, this.calm ? 0 : this.t)
    if (this.slit > 0) { g.save(); g.beginPath(); g.rect(78, -420, 154, 420); g.clip(); const c = lerp(290, 20, this.slit), k = this.lit(155); g.globalAlpha = 1; for (let i = 0; i < 13; i++) { g.fillStyle = '#f2e3b0'; g.fillRect(82, -404 + i * 31, 146, 7); } g.fillStyle = SHADE; g.globalAlpha = 0.6 + 0.4 * k; g.beginPath(); g.moveTo(c - 40, 0); g.lineTo(c - 46, -250); g.lineTo(c - 22, -300); g.lineTo(c - 14, -356); g.lineTo(c + 16, -356); g.lineTo(c + 24, -300); g.lineTo(c + 46, -246); g.lineTo(c + 38, 0); g.fill(); g.restore() }
    else if (this.id === 'closet') { g.save(); g.globalAlpha = 0.9; g.fillStyle = '#f2e3b0'; for (let i = 0; i < 13; i++) g.fillRect(82, -404 + i * 31, 146, 7); g.restore() }
  }
  private fixtures(g: G) {
    for (const l of this.lights) {
      if (l.kind === 'day') continue
      const k = l.lum, put = l.kind === 'put'
      if (put && !l.on && k < 0.02) continue
      const lit = (a: string, b = '#5a86c4') => (g.fillStyle = k > 0.5 ? a : b), ring = () => { if (k <= 0.5) { g.strokeStyle = '#cfe4ff'; g.lineWidth = 3; g.stroke() } }
      if (l.kind === 'ceiling' || l.kind === 'bulb') { g.beginPath(); g.arc(l.x, l.y + 10, 22, 0, 7); lit('#fff6cf'); g.fill(); ring() }
      else if (l.kind === 'floor') { g.beginPath(); g.rect(l.x - 40, l.y + 28, 80, 9); lit('#fff6cf'); g.fill() }
      else if (l.kind === 'candle') { g.beginPath(); g.moveTo(l.x, l.y + 16); g.quadraticCurveTo(l.x - 15, l.y - 4, l.x, l.y - 30); g.quadraticCurveTo(l.x + 15, l.y - 4, l.x, l.y + 16); if (k > 0.1) { g.globalAlpha = k; g.fillStyle = '#ff9a3c'; g.fill(); g.beginPath(); g.ellipse(l.x, l.y + 4, 5, 12, 0, 0, 7); g.fillStyle = '#fff6cf'; g.fill(); g.globalAlpha = 1 } else { g.beginPath(); g.moveTo(l.x, l.y + 18); g.lineTo(l.x + 3, l.y + 5); g.strokeStyle = '#cfe4ff'; g.lineWidth = 3; g.stroke() } }
      else if (l.kind === 'shade' || put) {
        if (put) { g.fillStyle = k > 0.4 ? '#4f9a94' : '#4a7cb4'; g.fillRect(l.x - 12, l.y + 38, 24, 40) }
        g.beginPath(); g.moveTo(l.x - 34, l.y - 34); g.lineTo(l.x + 34, l.y - 34); g.lineTo(l.x + 58, l.y + 40); g.lineTo(l.x - 58, l.y + 40); g.closePath(); lit(put ? '#ffb35c' : '#ff86ac'); g.fill(); ring()
      } else if (l.kind === 'bike') { g.beginPath(); g.ellipse(l.x + 6, l.y, 13, 21, 0, 0, 7); lit('#fff6cf'); g.fill(); ring(); g.fillStyle = k > 0.5 ? '#5a3246' : '#8fb4e8'; g.fillRect(l.x - 26, l.y - 13, 24, 26) }
      else if (l.kind === 'sign') { g.font = '900 46px Archivo, sans-serif'; g.textAlign = 'center'; g.fillStyle = k > 0.5 ? '#7df5ea' : '#8fb4e8'; g.fillText(this.L === 'en' ? 'OPEN' : 'ABERTO', l.x, l.y + 16, 160) }
      else if (l.kind === 'desk') { g.beginPath(); g.moveTo(l.x - 6, l.y - 34); g.lineTo(l.x + 28, l.y - 20); g.lineTo(l.x + 20, l.y + 32); g.lineTo(l.x - 44, l.y + 8); g.closePath(); lit('#ffd25c'); g.fill(); ring() }
      else if (l.kind === 'string') { const p = [[1966, -438], [1998, -398], [2034, -386], [2070, -380], [2106, -386], [2142, -398], [2176, -438]]; p.forEach(([a, b], i) => { g.beginPath(); g.arc(a, b + 12, 12, 0, 7); lit(['#ff6f5c', '#ffd25c', '#7df5ea', '#ff86ac'][i % 4]); g.fill(); ring() }) }
      else if (l.kind === 'window') { g.beginPath(); g.arc(l.ctl![0], l.ctl![1] - (l.on ? 6 : -8), 6, 0, 7); g.fillStyle = l.on ? '#fff6cf' : '#1d3260'; g.fill() }
      else if (l.kind === 'buried' && l.on) {
        // under the sheet: a seam of light, and rings where the hum is
        g.strokeStyle = '#ffe08a'; g.lineWidth = 5; g.beginPath(); g.moveTo(l.x - 44, l.y + 34); g.quadraticCurveTo(l.x - 6, l.y - 6, l.x + 40, l.y + 26); g.stroke()
        const alone = this.lights.filter((q) => q.on).length < 2
        if (alone) for (let i = 0; i < 3; i++) { const q = this.calm ? (i + 1) / 4 : (this.t * 0.5 + i / 3) % 1; g.globalAlpha = (1 - q) * 0.8; g.lineWidth = 3; g.strokeStyle = '#fff3dc'; g.beginPath(); g.arc(l.x, l.y + 14, 30 + q * 80, 0, 7); g.stroke() }
        g.globalAlpha = 1
      }
    }
  }
  private lampOf(g: G, v: Thing) {
    const x = v.x + v.dir * 88, y = -196
    g.globalAlpha = 0.6; g.drawImage(this.halo('#fff0b8'), x - 120, y - 120, 240, 240); g.globalAlpha = 1
    g.fillStyle = '#ffb35c'; g.beginPath(); g.moveTo(x - 24, y - 30); g.lineTo(x + 24, y - 30); g.lineTo(x + 40, y + 20); g.lineTo(x - 40, y + 20); g.fill(); g.fillStyle = '#4f9a94'; g.fillRect(x - 9, y + 20, 18, 34)
  }
}
