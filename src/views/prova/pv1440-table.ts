// SCP-1440: the counter as something that lives. It keeps the cards, the four hands, the things that were bet, the rain and
// the roof. The story (pv1440.ts) only says what happens. Nothing is drawn while nothing moves.
import { reducedMotion } from '../../ui/calm'
import { asleep, CLOTH, counter, hall, lamp, layout, man, shine, stool, type Lay, type Man } from './pv1440-room'
import * as T from './pv1440-things'
import { INK, rnd } from './pv1440-things'
import { clamp, ease, hand, lerp, mix, POSE, type G, type Pose, type PoseKey } from './pv1440-hand'
import type { Face } from './pv1440-deal'

export type Rect = [x: number, y: number, w: number, h: number]
export interface Card { f: Face; x: number; y: number; r: number; s: number; turn: number; bent: boolean; z: number; on: 'hand' | 'table' | 'air'; dim: number }
export type Kind = 'sugar' | 'gloves' | 'coat' | 'flask' | 'brolly' | 'glass' | 'blanket' | 'till' | 'spoon'
export interface Prop { id: string; kind: Kind; x: number; y: number; s: number; r: number; k: number; a: number; z: number }
export interface Arm { side: 0 | 1; x: number; y: number; r: number; pose: Pose; glove: number; up: number; /** Holds something small. */ got: null | 'spoon' | 'glass' }
interface Tween { o: object; t: number; d: number; f: (k: number) => void; ok: () => void }

const RAD = Math.PI / 180
export class Table {
  l: Lay
  g: G
  W = 0
  H = 0
  dpr = 1
  t = 0
  calm = reducedMotion()
  fast = 1
  // the room
  man: Man = { here: 1, coat: false, wool: -1, low: 0, asleep: 0 }
  near = 0
  crack = 0
  fallen = 0
  dawn = 0
  swing = 0
  glow = 1
  shake = 0
  dark = 0
  bend = 0
  myBend = 0
  showDeck = 1
  /** The title is up: nothing lies under its words. */
  lobby = false
  /** His mug, 0 where it was, 1 in front of him. */
  sip = 0
  deckAt = 0
  /** Shuffling: 1 is the pack in front of him, and how far apart its halves are. */
  mixAt = 0
  split = 0
  // the hands
  arms: [Arm, Arm]
  /** Yours. */
  me = { on: 0, x: 0, y: 0, r: 0, pose: POSE.rest as Pose, glove: 1, over: false }
  /** He has you by the sleeve: his hand is the one on top. */
  taken = false
  /** The square of a card under the cloth. */
  felt = 0
  /** The card, on its way out of the sleeve. */
  peek = 0
  cards: Card[] = []
  props: Prop[] = []
  /** The place where your card goes. */
  slot = -1
  slotA = 0
  onTick: (dt: number) => void = () => {}
  onPlace: () => void = () => {}

  private bg: HTMLCanvasElement
  private top = document.createElement('canvas')
  private key = ''
  private ckey = ''
  private tw: Tween[] = []
  private bits: { x: number; y: number; v: number; r: number }[] = []
  private raf = 0
  private last = 0
  private live = 0
  private dirty = true
  private seen = true
  private io: IntersectionObserver
  frames = 0

  constructor(back: HTMLCanvasElement, public cv: HTMLCanvasElement, public host: HTMLElement) {
    this.bg = back
    this.g = cv.getContext('2d')!
    this.l = layout(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight))
    this.arms = [0, 1].map((side) => ({ side, x: 0, y: 0, r: 0, pose: POSE.rest as Pose, glove: 0, up: 0, got: null })) as unknown as [Arm, Arm]
    for (const a of this.arms) Object.assign(a, this.rest(a.side))
    this.io = new IntersectionObserver((e) => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake() })
    this.io.observe(host)
    this.size()
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.io.disconnect(); this.tw = []; this.seen = false; T.forget() }

  // ---- time
  /** Somebody is moving something: keep drawing for a little while. */
  wake(secs = 0.05) {
    this.dirty = true
    this.live = Math.max(this.live, secs)
    if (!this.raf && this.seen) { this.last = performance.now(); this.raf = requestAnimationFrame(this.step) }
  }
  private step = (now: number) => {
    this.raf = 0
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016)
    this.last = now
    this.t += dt; this.live -= dt
    this.tw = this.tw.filter((w) => { w.t += dt; if (w.t <= 0) return true; const k = w.d <= 0 ? 1 : Math.min(1, w.t / w.d); w.f(k); if (k >= 1) w.ok(); return k < 1 })
    if (this.bits.length) { this.bits.forEach((b) => { b.v += dt * 500; b.y += b.v * dt }); this.bits = this.bits.filter((b) => b.y < this.H + 20) }
    this.shake = this.shake > 0.01 ? this.shake * Math.pow(0.12, dt) : 0
    this.onTick(dt)
    this.paint(); this.dirty = false; this.frames++
    if (this.tw.length || this.bits.length || this.shake > 0 || this.live > 0 || this.dirty) this.raf = requestAnimationFrame(this.step)
  }
  /** Changes something over time. A new wish for the same thing replaces the old one. */
  run(o: object, secs: number, f: (k: number) => void, delay = 0): Promise<void> {
    this.tw.filter((w) => w.o === o).forEach((w) => w.ok())
    this.tw = this.tw.filter((w) => w.o !== o)
    if (this.calm) { secs = Math.min(secs, 0.01); delay = Math.min(delay, 0.05) }
    return new Promise((ok) => { this.tw.push({ o, t: -delay / this.fast, d: secs / this.fast, f, ok }); this.wake() })
  }
  /** The room has many things that change at once, so each of them is a wish of its own. */
  private own: Record<string, object> = {}
  go<K extends object>(o: K, to: Partial<Record<keyof K, number>>, secs = 0.4, delay = 0, curve = ease): Promise<void> {
    const ks = Object.keys(to) as (keyof K)[]
    if ((o as object) === this && ks.length > 1) return Promise.all(ks.map((q) => this.go(o, { [q]: to[q] } as Partial<Record<keyof K, number>>, secs, delay, curve))).then(() => {})
    let from: number[] | null = null
    return this.run((o as object) === this ? (this.own[ks[0] as string] ??= {}) : o, secs, (k) => { from ??= ks.map((q) => o[q] as number); ks.forEach((q, i) => ((o[q] as number) = lerp(from![i], to[q]!, curve(k)))) }, delay)
  }
  /** Everything stops where it is, and whoever was waiting for it goes on waiting. */
  halt() { this.tw = []; this.wake() }
  forget() { T.forget() }
  cw_() { return this.l.cw / 100 }
  clear() { this.tw = []; this.bits = []; this.cards = []; this.props = []; this.slot = -1; this.felt = this.peek = this.mixAt = this.split = 0; this.me.on = 0; this.taken = false; this.shake = 0; this.wake() }

  // ---- places
  size() {
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    const was = this.l, same = w === this.W && h === this.H
    this.W = w; this.H = h
    this.dpr = Math.min(w * h > 900000 ? 1.4 : 2, devicePixelRatio || 1)
    for (const c of [this.cv, this.bg]) { c.width = Math.round(w * this.dpr); c.height = Math.round(h * this.dpr) }
    this.l = layout(w, h); this.key = this.ckey = ''
    if (!same && was.W > 1) { this.tw.forEach((q) => { q.f(1); q.ok() }); this.tw = []; for (const a of this.arms) Object.assign(a, this.rest(a.side)); this.onPlace() }
    this.wake()
  }
  /** Where the pack is now. */
  pack(): [number, number] { const l = this.l, k = this.mixAt; return [lerp(l.deck[0], l.cx + 6 * l.hs, k), lerp(l.deck[1], l.edge + 168 * l.hs, k)] }
  /** His arms folded on the counter. */
  rest(side: 0 | 1) {
    const l = this.l, d = side ? 1 : -1, k = l.kind === 'wide' ? 200 : 150
    return { x: l.cx + d * k * l.hs, y: l.edge + (side ? 26 : 40) * l.hs, r: -73 - side * 4 }
  }
  /** Where the wrist has to be for the fingers to be there. */
  at(side: 0 | 1, x: number, y: number, r: number, reach = 172) {
    const a = r * RAD, d = side ? -1 : 1, q = reach * this.l.hs
    return { x: x + d * Math.sin(a) * q, y: y - Math.cos(a) * q, r }
  }
  arm(side: 0 | 1, to: { x: number; y: number; r: number }, pose: PoseKey, secs = 0.4, delay = 0): Promise<void> {
    const a = this.arms[side], from = { x: a.x, y: a.y, r: a.r, p: a.pose }
    let set = false
    return this.run(a, secs, (k) => { if (!set) { Object.assign(from, { x: a.x, y: a.y, r: a.r, p: a.pose }); set = true } const e = ease(k); a.x = lerp(from.x, to.x, e); a.y = lerp(from.y, to.y, e); a.r = lerp(from.r, to.r, e); a.pose = mix(from.p, POSE[pose], ease(clamp(k * 1.25))); a.up = Math.sin(k * Math.PI) }, delay)
  }
  back(side: 0 | 1, secs = 0.45, pose: PoseKey = 'rest') { return this.arm(side, this.rest(side), pose, secs) }
  /** Where a card of his, one of yours on the table, or one in your hand lies. */
  place(who: 'his' | 'mine' | 'hand', i: number): { x: number; y: number; r: number; s: number } {
    const l = this.l
    if (who === 'hand') return { x: l.hx[i], y: l.hy + Math.abs(i - 1) * (l.kind === 'flat' ? 0 : 5), r: (i - 1) * (l.kind === 'flat' ? 1.5 : 3) * RAD, s: l.hw / 100 }
    return { x: l.col[i], y: who === 'his' ? l.ry : l.my, r: (rnd(i * 7 + (who === 'his' ? 1 : 4)) - 0.5) * 3.4 * RAD, s: l.cw / 100 }
  }
  card(f: Face, turn = 0): Card { const l = this.l; const c: Card = { f, x: l.deck[0], y: l.deck[1], r: 0, s: l.cw / 100, turn, bent: false, z: this.cards.length, on: 'table', dim: 0 }; this.cards.push(c); return c }
  prop(id: string, kind: Kind, x: number, y: number, s = this.l.ps, o: Partial<Prop> = {}): Prop { this.props = this.props.filter((p) => p.id !== id); const p: Prop = { id, kind, x, y, s, r: 0, k: 0, a: 1, z: 0, ...o }; this.props.push(p); this.wake(); return p }
  find(id: string) { return this.props.find((p) => p.id === id) }
  drop(id: string) { this.props = this.props.filter((p) => p.id !== id); this.wake() }

  dust(n: number) {
    if (this.calm) return
    for (let i = 0; i < n; i++) this.bits.push({ x: (Math.floor(Math.random() * 5) + 0.3 + Math.random() * 0.4) * (this.W / 5), y: -10 - Math.random() * 90, v: 40 + Math.random() * 160, r: 0.8 + Math.random() ** 2 * 3.4 })
    this.wake()
  }

  // ---- the picture
  private rooms() {
    const l = this.l, d = Math.round(this.dawn * 12) / 12, f = Math.round(this.fallen * 10) / 10, k = `${d},${f},${this.cv.width},${this.cv.height}`
    if (k !== this.key) { this.key = k; const g = this.bg.getContext('2d')!; g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); hall(g, l, d, f) }
    const c = Math.round(this.crack * 24) / 24, ck = `${c},${d},${this.cv.width},${this.cv.height}`
    if (ck !== this.ckey) {
      this.ckey = ck
      const o = 12, t = this.top; t.width = this.cv.width; t.height = Math.max(1, Math.round((l.H - l.edge + o) * this.dpr))
      const g = t.getContext('2d')!; g.setTransform(this.dpr, 0, 0, this.dpr, 0, -(l.edge - o) * this.dpr); counter(g, l, c, d)
    }
  }
  paint() {
    this.rooms()
    const { g, l, cv, dpr } = this, sh = this.calm ? 0 : this.shake, u = l.hs
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height)
    g.setTransform(dpr, 0, 0, dpr, Math.sin(this.t * 41) * 3 * sh * dpr, Math.sin(this.t * 53 + 1) * 3 * sh * dpr)
    if (!this.lobby || l.kind !== 'wide') for (const s of [-1, 1] as const) stool(g, l, s, this.near)
    man(g, l, this.man, 0)
    lamp(g, l, this.swing, this.glow)
    g.drawImage(this.top, 0, l.edge - 12, l.W, l.H - l.edge + 12)
    if (this.man.wool >= 0.96 && this.find('rest') === undefined && !(this.lobby && l.kind === 'wide')) this.threads(g)
    if (l.mug && !this.lobby) { g.save(); g.translate(...l.mug); g.scale(u * 1.05, u * 1.05); this.shadow(g, 4, 30, 40, 14); T.mug(g, '#f3e3c0'); g.restore() }
    // his coffee, which he pulls to himself when he wants it
    if (this.sip > 0 || (l.his && !this.lobby)) { const k = ease(this.sip), a = l.his ?? [l.cx - 260 * u, l.edge + 40 * u], x = lerp(a[0], l.cx - 62 * u, k), y = lerp(a[1], l.edge + 118 * u, k); g.save(); g.globalAlpha = l.his ? 1 : clamp(k * 1.6); g.translate(x, y); g.scale(-u * lerp(1, 1.25, k), u * lerp(1, 1.25, k)); this.shadow(g, 4, 30, 40, 14); T.mug(g, '#7fb0d6'); g.restore() }
    if (this.slotA > 0 && this.slot >= 0) { const p = this.place('mine', this.slot); g.save(); g.translate(p.x, p.y); g.scale(p.s, p.s); g.globalAlpha = this.slotA; g.setLineDash([13, 9]); g.strokeStyle = '#fff3cf'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.roundRect(-48, -73, 96, 146, 9); g.stroke(); g.fillStyle = 'rgba(255,243,207,.14)'; g.fill(); g.restore() }
    const low = this.props.filter((p) => p.z < 5).sort((a, b) => a.z - b.z), high = this.props.filter((p) => p.z >= 5)
    if (this.showDeck > 0 && !(this.lobby && l.kind === 'flat')) { const [x, y] = this.pack(); g.save(); g.globalAlpha = this.showDeck; g.translate(x, y + this.deckAt); g.scale(l.cw / 100, l.cw / 100); this.shadow(g, 4, 70, 56, 16); if (this.split > 0) { g.save(); g.translate(-this.split * 34, 0); g.rotate(-this.split * 0.07); T.deck(g); g.restore(); g.translate(this.split * 40, -this.split * 12); g.rotate(this.split * 0.1) } T.deck(g); g.restore() }
    low.forEach((p) => this.thing(g, p))
    const down = this.cards.filter((c) => c.on === 'table').sort((a, b) => a.z - b.z), mineUp = this.cards.filter((c) => c.on === 'hand').sort((a, b) => a.z - b.z), air = this.cards.filter((c) => c.on === 'air')
    down.forEach((c) => this.oneCard(g, c))
    if (this.man.asleep > 0) asleep(g, l, this.man.asleep)
    if (this.man.here > 0.02) { this.sleeve(g, this.arms[1]); if (this.taken) this.mine(g, 'all'); this.sleeve(g, this.arms[0]) }
    if (this.man.asleep > 0.6) asleep(g, l, this.man.asleep)
    high.forEach((p) => this.thing(g, p))
    mineUp.forEach((c) => this.oneCard(g, c))
    if (this.me.on > 0 && this.me.over) this.mine(g, 'rest')
    air.forEach((c) => this.oneCard(g, c))
    if (this.me.on > 0 && !this.taken) this.mine(g, this.me.over ? 'thumb' : 'all')
    this.air(g)
  }
  private shadow(g: G, x: number, y: number, w: number, h: number, a = 0.3) { g.save(); g.fillStyle = `rgba(12,36,44,${a})`; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); g.restore() }
  private oneCard(g: G, c: Card) {
    const up = c.on === 'air' ? 1 : c.on === 'hand' ? 0.5 : 0.12
    g.save(); g.translate(c.x, c.y); g.rotate(c.r); g.scale(c.s, c.s)
    g.fillStyle = `rgba(12,34,42,${c.on === 'air' ? 0.3 : 0.34})`; g.beginPath(); const sx = Math.max(0.05, Math.abs(Math.cos(c.turn * Math.PI))); const q = -50 * sx + 3 + up * 9, v = -73 + up * 14; if (c.bent) { g.moveTo(q, v + 4); g.lineTo(q + 74, v + 4); g.lineTo(q + 100, v + 32); g.lineTo(q + 100, v + 150); g.lineTo(q, v + 150) } else g.roundRect(q, v, 100 * sx, 150, 9); g.fill()
    T.card(g, c.f, c.turn, c.bent)
    if (c.dim > 0) { g.globalAlpha = c.dim * 0.42; g.fillStyle = '#143a3c'; g.beginPath(); g.roundRect(-51, -76, 102, 152, 9); g.fill() }
    g.restore()
  }
  private thing(g: G, p: Prop) {
    if (p.a <= 0) return
    g.save(); g.globalAlpha = p.a; g.translate(p.x, p.y); g.rotate(p.r); g.scale(p.s, p.s)
    if (p.kind === 'glass') { this.shadow(g, 5, 27, 24, 8); T.glass(g) }
    else if (p.kind === 'blanket') { this.shadow(g, 3, 30, 60 * (0.55 + 0.45 * p.k), 13); T.blanket(g, p.k) }
    else if (p.kind === 'till') T.till(g, p.k)
    else if (p.kind === 'spoon') T.spoon(g, p.k)
    else { if (p.kind === 'flask') this.shadow(g, 5, 58, 30, 9); else if (p.k < 0.5 && p.kind !== 'brolly') this.shadow(g, 4, p.kind === 'sugar' ? 6 : 8, p.kind === 'sugar' ? 27 : 62, p.kind === 'sugar' ? 15 : 44, 0.24); T.THINGS[p.kind](g, p.k) }
    g.restore()
  }
  /** What is left of the blanket, on the floor of the counter. */
  private threads(g: G) {
    const l = this.l, u = l.hs, x = l.kind === 'wide' ? l.cx - 392 * u : l.kind === 'flat' ? 40 : 34, y = l.kind === 'flat' ? l.H - 40 : l.edge + 60 * u
    g.lineCap = 'round'
    for (let i = 0; i < 16; i++) for (const [c, w] of [[INK, 4], [i % 3 ? '#d8485c' : '#f5d58c', 2]] as const) { g.strokeStyle = c; g.lineWidth = w * u; const a = rnd(i) * 80 * u - 40 * u, b = rnd(i + 4) * 34 * u; g.beginPath(); g.moveTo(x + a, y + b); g.bezierCurveTo(x + a + 40 * u, y + b - 22 * u, x + a - 36 * u, y + b + 26 * u, x + a + (rnd(i + 8) - 0.5) * 70 * u, y + b + 12 * u); g.stroke() }
  }
  /** Points of an arm: shoulder, elbow, cuff, and which way the hand goes. */
  private bones(a: Arm) {
    const l = this.l, u = l.hs, d = a.side ? 1 : -1, r = a.r * RAD, dx = -Math.sin(r) * -d, dy = Math.cos(r)
    const cx = a.x - dx * 4 * u, cy = a.y - dy * 4 * u, sx = l.cx + d * 128 * u, sy = l.edge - 62 * u + this.man.low * 9 * u + this.man.asleep * 14 * u
    const far = Math.hypot(cx - sx, cy - sy), out = Math.max(0, 215 * u - far) * 0.85
    let ex = lerp(sx, cx, 0.42) + d * (54 * u + out), ey = lerp(sy, cy, 0.5) + 34 * u
    ex = d > 0 ? Math.max(ex, cx + 40 * u) : Math.min(ex, cx - 40 * u)
    ey = Math.max(ey, l.edge + 12 * u)
    return { sx, sy, ex, ey, cx, cy, dx, dy, d }
  }
  private sleeve(g: G, a: Arm) {
    const u = this.l.hs, q = this.bones(a), c = this.man.coat ? CLOTH.new : CLOTH.old, S = this.man.asleep
    g.save(); g.globalAlpha = clamp(this.man.here * 1.6)
    if (this.man.here < 1) g.translate((1 - this.man.here) * 130 * u, (1 - this.man.here) * -90 * u)
    // shadow on the counter
    g.save(); g.globalAlpha *= 0.25; g.strokeStyle = '#0c2430'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 62 * u; const lift = (9 + a.up * 14) * u
    g.beginPath(); g.moveTo(q.ex, q.ey + lift); g.lineTo(q.cx, q.cy + lift); g.lineTo(q.cx + q.dx * 120 * u, q.cy + q.dy * 120 * u + lift); g.stroke(); g.restore()
    // the opening, the hand, and the cloth over the wrist
    const nx = -q.dy, ny = q.dx, w = 41 * u
    g.save(); g.translate(q.cx, q.cy); g.rotate(Math.atan2(q.dy, q.dx)); g.fillStyle = '#2a1020'; g.beginPath(); g.ellipse(4 * u, 0, 15 * u, w, 0, 0, 7); g.fill(); g.restore()
    const draw = (part: 'all' | 'thumb' | 'rest') => { g.save(); g.translate(a.x, a.y); g.scale(a.side ? -u : u, u); g.rotate(a.r * RAD); g.translate(0, 8); hand(g, a.pose, { glove: a.glove, part }); g.restore() }
    g.save(); g.save(); g.translate(q.cx, q.cy); g.rotate(Math.atan2(q.dy, q.dx)); g.beginPath(); g.rect(-8 * u, -400 * u, 900 * u, 800 * u); g.restore(); g.clip(); draw('all'); g.restore()
    if (a.got) { const x = a.x + q.dx * 142 * u, y = a.y + q.dy * 142 * u; g.save(); g.translate(x, y); g.scale(u * 1.1, u * 1.1); if (a.got === 'spoon') { const e = T.spoonEnd(this.bend); g.rotate(a.side ? Math.PI - 0.62 + this.bend * 0.5 : 0.62); g.translate(-e[0] * 0.84, -e[1] * 0.84); T.spoon(g, this.bend); if (this.sip > 0.5 && this.bend < 0.35) { g.rotate(0.62 - Math.PI); g.fillStyle = '#5b3322'; g.beginPath(); g.ellipse(2, 5, 21, 9.5, 0, 0, 7); g.fill() } } else T.glass(g); g.restore(); draw('thumb') }
    if (this.peek > 0 && a.side === 0) { g.save(); g.translate(q.cx + q.dx * (-46 + 84 * this.peek) * u, q.cy + q.dy * (-46 + 84 * this.peek) * u - 6 * u); g.rotate(Math.atan2(q.dy, q.dx) + Math.PI / 2 + 0.12); g.scale(this.l.cw / 128, this.l.cw / 128); T.card(g, { n: 12, s: 'c' }, 0); g.restore() }
    // cloth: shoulder, elbow, cuff
    const side = (x: number, y: number, tx: number, ty: number, r: number, s: number): [number, number] => { const m = Math.hypot(tx, ty) || 1; return [x - (ty / m) * r * s, y + (tx / m) * r * s] }
    const ax = q.ex - q.sx, ay = q.ey - q.sy, bx = q.cx - q.ex, by = q.cy - q.ey, mx = ax / (Math.hypot(ax, ay) || 1) + bx / (Math.hypot(bx, by) || 1), my = ay / (Math.hypot(ax, ay) || 1) + by / (Math.hypot(bx, by) || 1)
    const L = (s: number) => [side(q.sx, q.sy, ax, ay, 46 * u, s), side(q.ex, q.ey, mx, my, 45 * u, s), [q.cx + nx * w * s, q.cy + ny * w * s] as [number, number]]
    const A = L(1), B = L(-1), p = new Path2D()
    p.moveTo(...A[0]); p.quadraticCurveTo(A[1][0] - ax * 0.12, A[1][1] - ay * 0.12, ...A[1]); p.quadraticCurveTo(lerp(A[1][0], A[2][0], 0.5) + nx * 5 * u, lerp(A[1][1], A[2][1], 0.5) + ny * 5 * u, ...A[2])
    p.quadraticCurveTo(q.cx + q.dx * 13 * u, q.cy + q.dy * 13 * u, ...B[2]); p.quadraticCurveTo(lerp(B[1][0], B[2][0], 0.5) - nx * 5 * u, lerp(B[1][1], B[2][1], 0.5) - ny * 5 * u, ...B[1]); p.quadraticCurveTo(B[1][0] - ax * 0.12, B[1][1] - ay * 0.12, ...B[0]); const am = Math.hypot(ax, ay) || 1; p.quadraticCurveTo(q.sx - (ax / am) * 30 * u, q.sy - (ay / am) * 30 * u, ...A[0]); p.closePath()
    g.fillStyle = c[0]; g.fill(p); g.save(); g.clip(p)
    g.strokeStyle = c[2]; g.globalAlpha *= 0.55; g.lineWidth = 30 * u; g.beginPath(); const lo = A[1][1] > B[1][1] ? A : B; g.moveTo(...lo[0]); g.lineTo(...lo[1]); g.lineTo(...lo[2]); g.stroke()
    g.globalAlpha = clamp(this.man.here * 1.6) * 0.6; g.strokeStyle = c[1]; g.lineWidth = 15 * u; const hi = lo === A ? B : A; g.beginPath(); g.moveTo(lerp(hi[1][0], q.ex, 0.4), lerp(hi[1][1], q.ey, 0.4)); g.lineTo(lerp(hi[2][0], q.cx, 0.45), lerp(hi[2][1], q.cy, 0.45)); g.stroke()
    g.globalAlpha = clamp(this.man.here * 1.6)
    if (this.man.coat) { const k = 0.62, x = lerp(q.ex, q.cx, k), y = lerp(q.ey, q.cy, k); g.strokeStyle = INK; g.lineWidth = 19 * u; g.beginPath(); g.moveTo(x - nx * 60 * u, y - ny * 60 * u); g.lineTo(x + nx * 60 * u, y + ny * 60 * u); g.stroke(); g.strokeStyle = '#e8ecd0'; g.lineWidth = 14 * u; g.stroke() }
    // folds, by the elbow and by the cuff
    g.strokeStyle = c[2]; g.lineWidth = 3 * u; g.lineCap = 'round'
    for (const [k, b] of [[0.06, 16], [0.2, -12], [0.36, 14], [0.7, 9]]) { const x = lerp(q.ex, q.cx, k), y = lerp(q.ey, q.cy, k); g.beginPath(); g.moveTo(x + nx * 34 * u, y + ny * 34 * u); g.quadraticCurveTo(x + q.dx * b * u, y + q.dy * b * u, x - nx * 12 * u, y - ny * 12 * u); g.stroke() }
    if (this.felt > 0 && a.side === 0) this.under(g, q, nx, ny, u, c)
    // the hem of the cuff
    g.restore()
    g.strokeStyle = INK; g.lineWidth = 3.6 * u; g.lineJoin = 'round'; g.stroke(p)
    g.strokeStyle = c[2]; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(q.cx + nx * (w - 3) - q.dx * 11 * u, q.cy + ny * (w - 3) - q.dy * 11 * u); g.quadraticCurveTo(q.cx + q.dx * 2 * u, q.cy + q.dy * 2 * u, q.cx - nx * (w - 3) - q.dx * 11 * u, q.cy - ny * (w - 3) - q.dy * 11 * u); g.stroke()
    void S
    g.restore()
  }
  /** Something flat and square, that is not an arm. */
  private under(g: G, q: { cx: number; cy: number; dx: number; dy: number }, nx: number, ny: number, u: number, c: readonly string[]) {
    const x = q.cx - q.dx * 22 * u, y = q.cy - q.dy * 22 * u
    g.save(); g.globalAlpha = this.felt; g.translate(x, y); g.rotate(Math.atan2(ny, nx)); g.scale(u, u)
    g.fillStyle = c[1]; g.beginPath(); g.roundRect(-25, -30, 50, 60, 6); g.fill()
    g.strokeStyle = '#ffd9b0'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-25, 26); g.lineTo(-25, -24); g.quadraticCurveTo(-25, -30, -19, -30); g.lineTo(21, -30); g.stroke()
    g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); g.moveTo(25, -25); g.lineTo(25, 24); g.quadraticCurveTo(25, 30, 19, 30); g.lineTo(-20, 30); g.stroke()
    g.restore()
  }
  /** Your arm comes from your side of the counter. */
  private mine(g: G, part: 'all' | 'thumb' | 'rest') {
    const m = this.me, u = this.l.hs * (this.l.kind === 'flat' ? 1.1 : 1), a = (180 + m.r) * RAD, dx = -Math.sin(a), dy = Math.cos(a), off = (1 - ease(m.on)) * 260 * u
    const x = m.x - dx * 6 * u, y = m.y + off, bx = lerp(x, this.l.cx + 70 * u, 0.45) - dx * 40 * u, by = Math.max(this.H + 90 * u, y + 170 * u), w = 40 * u
    const paw = () => { g.save(); g.translate(m.x, m.y + off); g.rotate(a); g.scale(u, u); hand(g, m.pose, { mine: true, glove: m.glove, part }); g.restore() }
    if (part === 'thumb') return paw()
    if (part === 'rest' || part === 'all') {
      paw()
      const nx = -dy, ny = dx, p = new Path2D(), cx = x - dx * 14 * u, cy = y - dy * 14 * u
      p.moveTo(cx + nx * w, cy + ny * w); p.quadraticCurveTo(cx + dx * 12 * u, cy + dy * 12 * u, cx - nx * w, cy - ny * w); p.quadraticCurveTo(lerp(cx, bx, 0.4) - nx * w * 1.2, lerp(cy, by, 0.4), bx - nx * w * 1.5, by); p.lineTo(bx + nx * w * 1.5, by); p.quadraticCurveTo(lerp(cx, bx, 0.4) + nx * w * 1.2, lerp(cy, by, 0.4), cx + nx * w, cy + ny * w); p.closePath()
      g.fillStyle = '#dfe9f2'; g.fill(p); g.save(); g.clip(p); g.strokeStyle = '#8fb0cf'; g.lineWidth = 30 * u; g.beginPath(); g.moveTo(cx - w, cy); g.lineTo(bx - w * 1.5, by); g.stroke()
      g.strokeStyle = '#6e8fb4'; g.lineWidth = 2.6 * u; for (const k of [0.14, 0.3, 0.5]) { const q = lerp(cx, bx, k), r = lerp(cy, by, k); g.beginPath(); g.moveTo(q + w, r - 6 * u); g.quadraticCurveTo(q, r + 12 * u, q - w * 0.3, r); g.stroke() } g.restore()
      g.strokeStyle = INK; g.lineWidth = 3.6 * u; g.lineJoin = 'round'; g.stroke(p)
      g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(cx + nx * w * 1.02 - dx * 24 * u, cy + ny * w * 1.02 - dy * 24 * u); g.quadraticCurveTo(cx - dx * 10 * u, cy - dy * 10 * u, cx - nx * w * 1.02 - dx * 24 * u, cy - ny * w * 1.02 - dy * 24 * u); g.stroke()
      g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + nx * w * 0.55 - dx * 10 * u, cy + ny * w * 0.55 - dy * 10 * u, 4.4 * u, 0, 7); g.fill(); g.lineWidth = 1.6 * u; g.stroke()
    }
  }
  private air(g: G) {
    const { W, H, l } = this
    if (this.bits.length) { g.fillStyle = 'rgba(250,240,220,.9)'; for (const b of this.bits) { g.beginPath(); g.ellipse(b.x, b.y, b.r * 0.8, b.r * 1.2, 0, 0, 7); g.fill() } }
    // light falls from the lamp, and the corners belong to the night
    const q = g.createRadialGradient(l.kind === 'flat' ? W / 2 : l.cx, l.edge + (H - l.edge) * 0.34, Math.min(W, H) * (l.kind === 'flat' ? 0.8 : 0.34), l.kind === 'flat' ? W / 2 : l.cx, l.edge + (H - l.edge) * 0.34, Math.hypot(W, H) * 0.66)
    q.addColorStop(0, 'rgba(24,14,54,0)'); q.addColorStop(1, `rgba(24,14,54,${0.62 * (1 - this.dawn * 0.7) + (1 - this.glow) * 0.25})`); g.fillStyle = q; g.fillRect(-9, -9, W + 18, H + 18)
    if (this.glow < 1) { g.fillStyle = `rgba(20,14,50,${(1 - this.glow) * 0.5})`; g.fillRect(-9, -9, W + 18, H + 18) }
    if (this.dark > 0) { g.fillStyle = `rgba(18,12,40,${this.dark})`; g.fillRect(-9, -9, W + 18, H + 18) }
    void shine
  }

  // ---- what a finger can take
  cuff(): Rect {
    const l = this.l, q = this.bones(this.arms[0]), u = l.hs, x0 = Math.min(q.ex, q.cx) - 26 * u, x1 = Math.max(q.ex, q.cx) + 24 * u, y0 = Math.min(q.ey, q.cy) - 46 * u, y1 = Math.max(q.ey, q.cy) + 44 * u
    return [x0, y0, x1 - x0, y1 - y0]
  }
  /** Where your hand goes to hold it. */
  hold(): { x: number; y: number } { const q = this.bones(this.arms[0]), u = this.l.hs; return { x: q.cx - q.dx * 74 * u + 6 * u, y: q.cy - q.dy * 74 * u + 128 * u } }
  rectOf(o: { x: number; y: number; s: number }, w = 100, h = 150): Rect { return [o.x - (w * o.s) / 2, o.y - (h * o.s) / 2, w * o.s, h * o.s] }
  local(cx: number, cy: number): [number, number] { const r = this.cv.getBoundingClientRect(); return [cx - r.left, cy - r.top] }
}
