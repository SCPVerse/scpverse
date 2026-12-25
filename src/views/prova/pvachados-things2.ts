// Achados e perdidos: the slow mirror, the pencil sharpener, the pan flute and the feather.
import { clamp, ease, el, fill, hsl, lin, line, mix, out, poly, rad, rnd, rr, shade, sheet, TAU, type G } from './pvachados-draw'
import { Thing, type Env, type Where, type Zone } from './pvachados-base'
import * as S from './pvachados-sound'
import { HAPPENS, PUNS } from './pvachados-words'
import { Hand, type Pose } from './pvachados-hand'

// ------------------------------------------------------------------ mirror
const LAG = 3.86
interface Past { t: number; where: Where; x: number; y: number; hx: number; hy: number; on: boolean }
let ROOM: HTMLCanvasElement | null = null
/** What a mirror on this counter faces: the other side of the depot, racks of boxes under a tube. */
function room() {
  if (ROOM) return ROOM
  const [c, g] = sheet(520, 460)
  g.fillStyle = lin(g, 0, 0, 0, 460, [0, '#cfc39c'], [0.44, '#e7dcb8'], [0.45, '#2c5846'], [0.8, '#1f4034']); g.fillRect(0, 0, 520, 460)
  g.fillStyle = 'rgba(255,252,230,.9)'; rr(g, 150, 22, 220, 12, 6); g.fill(); g.fillStyle = rad(g, 260, 28, 10, 240, [[0, 'rgba(255,252,226,.55)'], [1, 'rgba(255,252,226,0)']]); g.fillRect(0, 0, 520, 300)
  for (const X of [26, 288]) {
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { const w = 42 + rnd(r * 5 + q + X) * 18, h = 34 + rnd(r + q * 7 + X) * 26, x = X + 8 + q * 64, y = 124 + r * 70 - h; g.fillStyle = ['#b98a55', '#a5764a', '#c69c68', '#7d8f88'][Math.floor(rnd(r * 3 + q * 11 + X) * 4)]; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(50,28,12,.3)'; g.fillRect(x + w * 0.72, y, w * 0.28, h); g.fillStyle = 'rgba(255,250,230,.75)'; g.fillRect(x + 8, y + h * 0.45, 16, 9) }
    g.fillStyle = '#59645f'; for (let r = 0; r < 4; r++) g.fillRect(X, 124 + r * 70, 206, 7)
    for (const x of [X, X + 200]) g.fillRect(x, 60, 7, 330)
  }
  g.fillStyle = lin(g, 0, 356, 0, 460, [0, '#8d9691'], [1, '#c5cbc5']); g.fillRect(0, 372, 520, 90); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 372, 520, 3)
  // out of focus: it is far behind you
  const [b, q] = sheet(520, 460); q.filter = 'blur(2.6px)'; q.drawImage(c, 0, 0)
  return (ROOM = b)
}
export class Mirror extends Thing {
  id = 'mirror' as const
  w = 236; h = 322
  grip: [number, number] = [92, -26]
  foot: [number, number] = [104, 24]
  private past: Past[] = []
  private ghost = new Hand()
  private shots: { t: number; c: HTMLCanvasElement }[] = []
  private seen = 0
  private far = 0
  private kx = 0; private ky = 0; private kt = -9
  constructor(e: Env) { super(e); this.ghost.pose('open') }
  zone(x: number, y: number): Zone { return Math.abs(x) < 92 && y < -72 && y > -304 ? 'use' : 'carry' }
  pose(): Pose { return 'open' }
  key(k: string, down: boolean) {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[k]
    if (!d) return false
    if (down) { if (this.e.t - this.kt > 6) { this.kx = 0; this.ky = -150 } this.kt = this.e.t; this.kx = clamp(this.kx + d[0] * 34, -76, 76); this.ky = clamp(this.ky + d[1] * 34, -280, -100) }
    return true
  }
  /** The hand the keyboard is waving, for the counter to draw. */
  keyHand(): [number, number] | null { return this.e.t - this.kt < 4 ? [this.kx, this.ky] : null }
  bump(f: number) { S.glass(0.4 * f, this.e.pan(this)) }
  tick(dt: number) {
    const kh = this.keyHand(), h = kh ? { x: kh[0], y: kh[1] } : this.e.hand(this)
    this.past.push({ t: this.e.t, where: this.where, x: this.x, y: this.y, hx: h?.x ?? 0, hy: h?.y ?? 0, on: !!h && this.where !== 'hand' })
    while (this.past.length > 2 && this.past[1].t < this.e.t - LAG) this.past.shift()
    this.ghost.tick(dt)
    if (this.where === 'shelf') {
      const l = this.shots[this.shots.length - 1]
      if (!l || this.e.t - l.t > 0.15) {
        const old = this.shots[0] && this.shots.length > 26 ? this.shots.shift()! : null, c = old?.c ?? sheet(168, 212)[0], g = c.getContext('2d')!
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 168, 212)
        this.e.beside(this, g, 168, 212)
        this.shots.push({ t: this.e.t, c })
      }
    } else this.shots = []
    const p = this.past[0]
    if (p.on && p.where === 'counter' && this.where === 'counter' && this.e.t - p.t >= LAG - 0.2 && Math.abs(p.hx) < 95 && p.hy > -330 && p.hy < -40) {
      if (!this.seen) S.glass(0.7, this.e.pan(this))
      this.seen += dt; this.far += Math.abs((this.past[1]?.hx ?? p.hx) - p.hx)
      if (this.seen > 0.5 && this.far > 26 && this.seen < 1e6) { this.seen = 1e6; S.glass(1, this.e.pan(this)); this.e.log('mirror'); this.e.tell(HAPPENS.mirror[this.e.L]); this.e.reveal(this) }
    }
  }
  private glass(g: G) { g.beginPath(); g.moveTo(-84, -84); g.lineTo(-84, -214); g.bezierCurveTo(-84, -270, -46, -296, 0, -296); g.bezierCurveTo(46, -296, 84, -270, 84, -214); g.lineTo(84, -84); g.closePath() }
  draw(g: G) {
    // stand
    g.beginPath(); g.moveTo(-104, -4); g.quadraticCurveTo(0, 10, 104, -4); g.lineTo(96, -22); g.quadraticCurveTo(0, -12, -96, -22); g.closePath(); fill(g, lin(g, -104, 0, 104, 0, [0, '#7a3a2a'], [0.3, '#a85540'], [1, '#3b150f'])); line(g, '#260c08', 2)
    for (const q of [-1, 1]) {
      g.beginPath(); g.moveTo(q * 100, -14); g.bezierCurveTo(q * 116, -60, q * 98, -110, q * 108, -186); g.lineTo(q * 96, -186); g.bezierCurveTo(q * 88, -110, q * 100, -60, q * 82, -16); g.closePath(); fill(g, lin(g, q * 84, 0, q * 114, 0, [0, q < 0 ? '#5a241a' : '#97493a'], [0.5, '#a85540'], [1, q < 0 ? '#8b4031' : '#3b150f'])); line(g, '#260c08', 1.8)
      g.beginPath(); g.arc(q * 102, -192, 10, 0, TAU); fill(g, rad(g, q * 102, -192, 1, 11, [[0, '#ffeebb'], [0.5, '#d3a443'], [1, '#6d4714']], q * 102 - 3, -196)); line(g, '#3f2708', 1.4)
    }
    // frame
    g.beginPath(); g.moveTo(-98, -70); g.lineTo(-98, -216); g.bezierCurveTo(-98, -284, -52, -312, 0, -312); g.bezierCurveTo(52, -312, 98, -284, 98, -216); g.lineTo(98, -70); g.closePath()
    fill(g, lin(g, -98, -312, 98, -70, [0, '#d17a5e'], [0.35, '#9c4b38'], [1, '#451a12'])); line(g, '#260c08', 2.2)
    this.glass(g); line(g, '#2c0f0a', 8); this.glass(g); line(g, '#e2b867', 3)
    g.save(); this.glass(g); g.clip()
    const p = this.past[0] ?? { where: 'box' as Where, x: this.x, y: this.y, hx: 0, hy: 0, on: false }
    if (p.where === 'box') {
      // it still shows the inside of the box
      g.fillStyle = lin(g, 0, -300, 0, -80, [0, '#6b4a2c'], [0.3, '#2e1d10'], [1, '#120a05']); g.fillRect(-90, -300, 180, 230)
      for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-90, -120 + i * 7); g.bezierCurveTo(-30, -150 + rnd(i) * 40, 20, -90 + rnd(i + 4) * 30, 90, -126 + i * 6); line(g, `rgba(214,190,140,${0.1 + rnd(i) * 0.14})`, 6) }
    } else {
      const ox = clamp((p.x - this.x) / 9, -110, 110), oy = clamp((p.y - this.y) / 12, -60, 60)
      g.drawImage(room(), -260 - ox, -372 - oy)
      if (this.where === 'shelf' && p.where === 'shelf') { const s = this.shots.find((q) => this.e.t - q.t <= LAG + 0.16); if (s) g.drawImage(s.c, -84, -296) }
      if (p.on) { g.save(); g.translate(p.hx, 0); g.scale(-1, 1); g.translate(-p.hx, 0); this.ghost.draw(g, p.hx, p.hy, 0.82, p.hx * 1.6, 60); g.restore() }
    }
    g.fillStyle = 'rgba(150,196,190,.14)'; g.fillRect(-90, -300, 180, 230)
    poly(g, -84, -190, 30, -300, 70, -300, -84, -146); fill(g, 'rgba(255,255,255,.17)'); poly(g, -84, -130, 84, -290, 84, -276, -84, -116); fill(g, 'rgba(255,255,255,.12)')
    g.restore()
    g.save(); this.glass(g); g.clip(); this.glass(g); line(g, 'rgba(10,20,20,.4)', 9); g.restore()
  }
}

// ------------------------------------------------------------------ pencil sharpener
const HUB = -96, CR = 62, MOUTH = -156
interface Curl { x: number; y: number; k: number; s: number }
export class Sharpener extends Thing {
  id = 'sharpener' as const
  w = 200; h = 316
  grip: [number, number] = [70, -24]
  foot: [number, number] = [88, 22]
  private a = 0.7
  private wood = 0
  private hold = false
  private last = 0
  private v = 0
  private done = 0
  private curls: Curl[] = []
  private turned = 0
  zone(x: number, y: number): Zone { return Math.hypot(x, y - HUB) < CR + 34 ? 'use' : 'carry' }
  pose(x: number, y: number): Pose { return this.zone(x, y) === 'use' ? 'pinch' : 'open' }
  /** Where the hand is while it turns: on the knob, wherever the finger went. */
  at(): [number, number] | null { return this.hold ? [Math.cos(this.a) * CR, HUB + Math.sin(this.a) * CR] : null }
  down(x: number, y: number) { this.hold = true; this.last = Math.atan2(y - HUB, x); this.off = Math.atan2(Math.sin(this.a - this.last), Math.cos(this.a - this.last)) }
  private off = 0
  move(x: number, y: number) {
    if (!this.hold) return
    const q = Math.atan2(y - HUB, x), d = Math.atan2(Math.sin(q - this.last), Math.cos(q - this.last))
    this.last = q
    this.off *= 0.86
    const to = q + this.off, by = Math.atan2(Math.sin(to - this.a), Math.cos(to - this.a))
    this.turn(by); this.v = d * 20
  }
  up() { this.hold = false }
  key(k: string, down: boolean) { if (!k.startsWith('Arrow')) return false; if (down) this.v = clamp(this.v + (k === 'ArrowLeft' || k === 'ArrowUp' ? -4 : 4), -14, 14); return true }
  bump(f: number) { S.tin(f * 0.6, this.e.pan(this)); this.v += f * 2 }
  private turn(d: number) {
    const was = this.a
    this.a += d
    if (Math.floor(this.a / 0.42) !== Math.floor(was / 0.42)) S.ratchet(this.wood < 1, this.e.pan(this))
    if (this.done) return
    const w = this.wood
    this.wood = Math.min(1, this.wood + Math.abs(d) / (TAU * 6))
    this.turned += Math.abs(d)
    if (Math.floor(this.wood * 34) !== Math.floor(w * 34)) this.curls.push({ x: (rnd(this.wood * 99) - 0.5) * 76, y: -20, k: 0, s: rnd(this.wood * 77) })
    if (this.turned > 5 && this.turned - Math.abs(d) <= 5) { this.e.log('sharpener'); this.e.tell(HAPPENS.sharpener[this.e.L]); this.e.reveal(this) }
    if (this.wood >= 1) { this.done = 0.001; S.bell(this.e.pan(this)); this.e.tell(HAPPENS.sharpenerEnd[this.e.L]) }
  }
  tick(dt: number) {
    if (!this.hold && Math.abs(this.v) > 0.05) { this.turn(this.v * dt); this.v *= Math.exp(-dt * 2.4) }
    for (const c of this.curls) c.k += dt * 1.9
    this.curls = this.curls.filter((c) => c.k < 1)
    if (this.done && this.done < 1) this.done = Math.min(1, this.done + dt * 0.9)
  }
  /** The pencil from its flat end at (0, 0) up to the rubber. */
  private pencil(g: G, len: number, whole: boolean) {
    const W = 13
    g.fillStyle = lin(g, -W, 0, W, 0, [0, '#c98e17'], [0.3, '#ffd75c'], [0.34, '#f2b62d'], [0.66, '#efad22'], [0.7, '#c88a17'], [1, '#8b5a0b']); g.fillRect(-W, -len, W * 2, len)
    g.strokeStyle = 'rgba(70,40,4,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-4.5, 0); g.lineTo(-4.5, -len); g.moveTo(5, 0); g.lineTo(5, -len); g.stroke()
    g.save(); g.beginPath(); g.rect(-W, -len, W * 2, len); g.clip(); g.translate(0.5, -len + 78); g.rotate(Math.PI / 2); g.fillStyle = 'rgba(42,90,72,.8)'; g.fillRect(-16, -2, 20, 3.4); g.fillRect(8, -2, 7, 3.4); g.restore()
    g.fillStyle = lin(g, -W, 0, W, 0, [0, '#4c7a68'], [0.35, '#cfe5da'], [1, '#26483b']); g.fillRect(-W - 1, -len - 18, W * 2 + 2, 20)
    g.fillStyle = 'rgba(14,40,30,.5)'; for (const q of [-14, -8, -3]) g.fillRect(-W - 1, -len + q, W * 2 + 2, 1.6)
    rr(g, -W + 1, -len - 40, W * 2 - 2, 24, [8, 8, 1, 1]); fill(g, lin(g, -W, 0, W, 0, [0, '#e88d8a'], [0.4, '#ffb9b0'], [1, '#a64c4d'])); line(g, 'rgba(90,24,24,.6)', 1.2)
    if (whole) { el(g, 0, 0, W, 4); fill(g, '#e6c391'); line(g, '#7c5220', 1.2); el(g, 0, 0, 4, 1.6); fill(g, '#3a3c40') }
    g.strokeStyle = 'rgba(60,34,4,.8)'; g.lineWidth = 1.6; g.strokeRect(-W, -len, W * 2, len)
  }
  draw(g: G) {
    const len = mix(20, 122, this.wood), d = this.done
    // pencil behind the mouth of the machine
    if (!d) { g.save(); g.translate(Math.sin(this.a * 3) * (this.hold ? 0.6 : 0), MOUTH + 6); this.pencil(g, len, false); g.restore() }
    // base and glass drawer
    rr(g, -88, -14, 176, 16, 7); fill(g, lin(g, 0, -14, 0, 2, [0, '#66706d'], [0.4, '#39413f'], [1, '#171b1a'])); line(g, '#0f1211', 2)
    rr(g, -64, -56, 128, 44, 8); fill(g, 'rgba(206,224,220,.5)'); line(g, '#4d5a57', 2)
    g.save(); g.clip()
    const pile = mix(34, 3, this.wood)
    for (let i = 0; i < 46; i++) { const X = -58 + rnd(i) * 116, Y = -14 - rnd(i + 60) * pile * (1 - Math.abs(X) / 120); g.beginPath(); g.arc(X, Y, 4 + rnd(i + 9) * 4, rnd(i) * 6, rnd(i) * 6 + 4); line(g, ['#e3bd86', '#f0d3a2', '#c99a5c'][i % 3], 4); g.beginPath(); g.arc(X, Y, 6 + rnd(i + 9) * 4, rnd(i) * 6, rnd(i) * 6 + 3); line(g, '#e0a526', 1.6) }
    g.restore()
    rr(g, -58, -52, 50, 9, 4); fill(g, 'rgba(255,255,255,.55)')
    // red drum
    rr(g, -62, -152, 124, 104, [40, 40, 14, 14]); fill(g, lin(g, -62, -152, 62, -50, [0, '#ff7e63'], [0.28, '#cf3a2c'], [0.7, '#9f2420'], [1, '#5a1012'])); line(g, '#3c0a0b', 2.4)
    rr(g, -48, -143, 44, 13, 7); fill(g, 'rgba(255,236,220,.5)')
    el(g, 0, -152, 30, 8); fill(g, lin(g, -30, 0, 30, 0, [0, '#8f9995'], [0.35, '#fafcfa'], [1, '#59635f'])); line(g, '#37403d', 1.8)
    if (!d) { g.save(); g.beginPath(); g.rect(-40, -200, 80, 46); g.clip(); g.translate(0, MOUTH + 6); this.pencil(g, len, false); g.restore() } else { el(g, 0, -153, 14, 4); fill(g, '#1d1412') }
    g.beginPath(); g.arc(0, HUB, 38, 0, TAU); line(g, 'rgba(255,220,196,.35)', 2)
    for (const c of this.curls) { const k = ease(c.k), X = mix(c.x, 0, k) + Math.sin(k * Math.PI) * (c.x > 0 ? 92 : -92), Y = mix(-26, MOUTH + 2, k); g.save(); g.translate(X, Y); g.rotate(k * 9 + c.s * 6); g.scale(1 - k * 0.4, 1 - k * 0.4); g.beginPath(); g.arc(0, 0, 9, 0, 4.6); line(g, '#c99a5c', 7); g.beginPath(); g.arc(0, 0, 9, 0, 4.6); line(g, '#f3d7a8', 4.6); g.beginPath(); g.arc(0, 0, 12.4, 0, 4.4); line(g, '#e6a91f', 2.2); g.restore() }
    // crank
    const kx = Math.cos(this.a) * CR, ky = HUB + Math.sin(this.a) * CR
    g.lineCap = 'round'
    g.beginPath(); g.moveTo(3, HUB + 5); g.lineTo(kx + 4, ky + 7); line(g, 'rgba(30,6,8,.35)', 15)
    g.beginPath(); g.moveTo(0, HUB); g.lineTo(kx, ky); line(g, '#3a4340', 15); g.beginPath(); g.moveTo(0, HUB); g.lineTo(kx, ky); line(g, '#c3ccc8', 11); g.beginPath(); g.moveTo(-1, HUB - 2); g.lineTo(kx - 1, ky - 2); line(g, '#ffffff', 3)
    g.lineCap = 'butt'
    g.beginPath(); g.arc(0, HUB, 14, 0, TAU); fill(g, rad(g, 0, HUB, 1, 15, [[0, '#ffffff'], [0.5, '#b9c3bf'], [1, '#56605c']], -4, HUB - 5)); line(g, '#2f3835', 1.8); g.save(); g.translate(0, HUB); g.rotate(this.a); g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); line(g, '#39423f', 2.6); g.restore()
    g.beginPath(); g.arc(kx + 3, ky + 5, 19, 0, TAU); fill(g, 'rgba(20,6,6,.35)')
    g.beginPath(); g.arc(kx, ky, 18, 0, TAU); fill(g, rad(g, kx, ky, 2, 20, [[0, '#ffe3b0'], [0.45, '#cf9450'], [1, '#6e401a']], kx - 6, ky - 7)); line(g, '#3d200a', 2)
    g.beginPath(); g.arc(kx, ky, 4, 0, TAU); fill(g, '#59605e')
    if (d) { // out it hops, whole, and lies down in front
      const k = out(d), up = Math.sin(clamp(d * 1.25) * Math.PI) * 74
      g.save(); g.translate(mix(0, -78, k), mix(MOUTH + 6, 30, k) - up); g.rotate(mix(0, Math.PI / 2, k))
      if (k > 0.96) { g.save(); g.rotate(-Math.PI / 2); shade(g, 76, 12, 92, 9, 0.34); g.restore() }
      this.pencil(g, 122, true); g.restore()
    }
  }
}

// ------------------------------------------------------------------ pan flute
const LEN = [214, 192, 172, 156, 140, 126, 112]
export const TUNE = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9]
export class Flute extends Thing {
  id = 'flute' as const
  w = 252; h = 250
  flat = true
  holds = true
  grip: [number, number] = [96, -118]
  foot: [number, number] = [110, 20]
  private i = -1
  private pick = 2
  private air = 0
  private puff = 0
  private stop: (() => void) | null = null
  private times = 0
  zone(x: number, y: number): Zone { return Math.abs(x) < 122 && y < -20 && y > -262 ? 'ask' : 'carry' }
  pose(): Pose { return 'point' }
  private at7(x: number) { return clamp(Math.floor((x + 112) / 32), 0, 6) }
  down(x: number) { this.start(this.at7(x)) }
  move(x: number) { if (this.i < 0 || !this.stop) return; const n = this.at7(x); if (n !== this.i) { this.stop(); this.i = n; this.stop = S.blow(TUNE[n], this.e.pan(this)) } }
  up() { this.end() }
  private start(n: number) { if (this.stop) return; this.e.hush(); this.i = n; this.air = 0.0001; this.stop = S.blow(TUNE[n], this.e.pan(this)) }
  private end() {
    if (!this.stop) return
    this.stop(); this.stop = null
    const n = this.i, ok = this.air > 0.22
    this.air = 0; this.i = -1
    if (!ok) return
    const say = PUNS[this.e.L][n]
    this.voice = say.length * 0.058 + 0.5; this.talk = n
    this.e.say(say, 0, -262); S.mumble(say, this.voice, this.e.pan(this))
    if (this.times++ === 0) this.e.reveal(this)
    this.e.log('flute')
  }
  private voice = 0
  private talk = 0
  key(k: string, down: boolean) {
    if (k === 'ArrowLeft' || k === 'ArrowRight') { if (down) { this.pick = clamp(this.pick + (k === 'ArrowLeft' ? -1 : 1), 0, 6); this.show = 3 } return true }
    if (k === ' ' || k === 'Enter') { if (down) { if (!this.stop && !this.voice) this.start(this.pick) } else this.end(); return true }
    return false
  }
  private show = 0
  bump(f: number) { S.wood(0.6 * f, this.e.pan(this)) }
  gone() { this.stop?.(); this.stop = null }
  tick(dt: number) {
    this.show = Math.max(0, this.show - dt); this.voice = Math.max(0, this.voice - dt)
    if (this.stop) { this.air += dt; this.puff += dt; if (this.air > 1.7) this.end() }
  }
  shadow(g: G, a = 0.42) { g.save(); g.translate(13, 15); g.fillStyle = `rgba(18,20,16,${a * 0.42})`; for (const q of [0, 6]) { for (let i = 0; i < 7; i++) { rr(g, -112 + i * 32 - q / 2, -236 - q / 2, 32 + q, LEN[i] + q, 12); g.fill() } } g.restore() }
  draw(g: G) {
    const live = this.i >= 0 ? this.i : this.voice > 0 ? this.talk : -1
    for (let i = 0; i < 7; i++) {
      const X = -96 + i * 32, on = i === live, sh = on && !this.e.calm ? Math.sin(this.e.t * 60) * 0.9 : 0
      g.save(); g.translate(X + sh, 0)
      rr(g, -15.5, -236, 31, LEN[i], [5, 5, 12, 12]); fill(g, lin(g, -16, 0, 16, 0, [0, '#8d6427'], [0.24, '#f2d48c'], [0.46, '#dbae57'], [0.8, '#a87632'], [1, '#5d3b12'])); line(g, '#3f260a', 2)
      for (const q of [0.4, 0.78]) { const Y = -236 + LEN[i] * q; g.beginPath(); g.moveTo(-15, Y); g.quadraticCurveTo(0, Y + 5, 15, Y); line(g, 'rgba(74,42,10,.7)', 2.6); g.beginPath(); g.moveTo(-14, Y + 3); g.quadraticCurveTo(0, Y + 8, 12, Y + 4); line(g, 'rgba(255,238,190,.5)', 1.6) }
      el(g, 0, -235, 15, 6.500); fill(g, '#f7e2ab'); line(g, '#3f260a', 1.8); el(g, 0, -234, 10.500, 4.300); fill(g, on ? '#7c4a12' : '#24140a')
      if (this.show > 0 && i === this.pick) { rr(g, -19, -244, 38, LEN[i] + 14, 12); line(g, '#1f5fa8', 4) }
      g.restore()
    }
    // red cord
    for (const Y of [-200, -150]) { g.save(); g.beginPath(); g.rect(-116, Y - 14, Y === -150 ? 232 : 232, 34); g.clip()
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-114, Y + k * 6); for (let i = 0; i < 7; i++) g.quadraticCurveTo(-96 + i * 32, Y + k * 6 + 8, -80 + i * 32, Y + k * 6); line(g, '#4d0d12', 7); g.beginPath(); g.moveTo(-114, Y + k * 6 - 1); for (let i = 0; i < 7; i++) g.quadraticCurveTo(-96 + i * 32, Y + k * 6 + 7, -80 + i * 32, Y + k * 6 - 1); line(g, '#c93a3a', 4.4) }
      g.restore() }
    g.beginPath(); g.moveTo(112, -196); g.bezierCurveTo(140, -190, 122, -150, 136, -118); line(g, '#c93a3a', 3.4); for (const q of [-5, 0, 5]) { g.beginPath(); g.moveTo(136, -118); g.lineTo(136 + q, -96); line(g, '#c93a3a', 2.4) }
    if (this.i >= 0) { // breath going down the pipe
      const X = -96 + this.i * 32
      g.lineCap = 'round'
      for (let k = 0; k < 5; k++) { const q = (this.puff * 1.7 + k / 5) % 1; g.globalAlpha = Math.sin(q * Math.PI) * 0.8; g.beginPath(); g.moveTo(X - 34 + k * 17 * (1 - q), -330 + q * 78); g.quadraticCurveTo(X - 12 + k * 6, -300 + q * 60, X - 4 + k * 2, -276 + q * 34); line(g, '#ffffff', 3.4) }
      g.globalAlpha = 1; g.lineCap = 'butt'
    }
    if (this.voice > 0) { const X = -96 + this.talk * 32; for (let k = 0; k < 3; k++) { const q = (this.e.t * 1.3 + k / 3) % 1; g.globalAlpha = (1 - q) * 0.6; el(g, X, -238 - q * 16, 12 + q * 20, 5 + q * 7, 0, Math.PI, TAU); line(g, '#fff6d8', 3) } g.globalAlpha = 1 }
  }
}

// ------------------------------------------------------------------ feather
const HUES = [198, 326, 44, 158, 268, 14, 88, 228, 350, 176]
export class Feather extends Thing {
  id = 'feather' as const
  w = 190; h = 300
  flat = true
  grip: [number, number] = [44, -40]
  foot: [number, number] = [50, 12]
  private at = 0
  private prev = HUES[9]
  private cur = HUES[0]
  private wave = 1
  private left = 2
  private lastBeat = -1
  private bob = 0
  private wind = 0
  glides = true
  carried(dx: number) { this.wind = clamp(this.wind + dx * 0.004, -0.5, 0.5) }
  bump(f: number, d: number) { this.wind -= d * f * 0.4 }
  dropped(h: number) { if (h > 60) { this.e.log('feather'); this.e.tell(HAPPENS.feather[this.e.L]); this.e.reveal(this) } }
  key(k: string, down: boolean) { if (k !== 'ArrowUp' && k !== ' ' && k !== 'Enter') return false; if (down) this.toss = true; return true }
  /** The keyboard asked for it to be lifted and let go. */
  toss = false
  private next() { this.prev = this.cur; this.at = (this.at + 1) % HUES.length; this.cur = HUES[this.at]; this.wave = 0; S.shimmer(this.at, this.e.pan(this), this.where === 'shelf' || this.e.beat() !== null ? 0.35 : 1) }
  tick(dt: number) {
    this.wind += (-this.wind * 5) * dt
    this.wave = Math.min(1, this.wave + dt * (this.e.calm ? 1.2 : 2.6))
    const b = this.e.beat()
    if (b !== null) {
      const n = Math.floor(b)
      if (n !== this.lastBeat) { this.lastBeat = n; if (!this.e.calm || n % 2 === 0) this.next(); this.e.reveal(this) }
      this.bob = Math.sin((b % 2) * Math.PI) * (this.e.calm ? 0.02 : 0.09); this.left = 2
    } else { this.bob *= 1 - Math.min(1, dt * 4); this.left -= dt; if (this.left <= 0) { this.left = 1.8 + rnd(this.e.t) * 0.4; this.next() } }
  }
  /** Along the quill, 0 at the foot, 1 at the tip. */
  private rib(u: number): [number, number, number] {
    const c = 0.34 + this.bob + this.wind, a = -1.98 + (u - 0.2) * c * 1.5
    const L = 300 * u
    return [52 + Math.cos(-1.98 + (u * 0.5 - 0.2) * c * 1.5) * L, -10 + Math.sin(-1.98 + (u * 0.5 - 0.2) * c * 1.5) * L, a]
  }
  private hue(u: number, l: number) { const k = clamp((this.wave * 1.35 - u) * 5); let d = this.cur - this.prev; if (d > 180) d -= 360; if (d < -180) d += 360; return hsl(this.prev + d * k + u * 46, 78, l + (k > 0 && k < 1 ? 16 : 0)) }
  shadow(g: G, a = 0.42) { g.save(); g.translate(14, 14); g.globalAlpha = a * 0.7; g.beginPath(); for (const s of [-1, 1]) for (let i = 0; i <= 20; i++) { const u = s < 0 ? i / 20 : 1 - i / 20, [X, Y, A] = this.rib(0.2 + u * 0.8), w = this.vane(u) * 0.86; g.lineTo(X + Math.cos(A + (Math.PI / 2) * s) * w, Y + Math.sin(A + (Math.PI / 2) * s) * w) } g.closePath(); g.fillStyle = 'rgba(18,20,16,.6)'; g.fill(); g.restore() }
  private vane(u: number) { return 46 * Math.sin(Math.min(1, u * 1.6 + 0.1) * Math.PI * 0.5) * (1 - clamp((u - 0.62) / 0.38) ** 2.2) + 2 }
  draw(g: G) {
    g.lineCap = 'round'
    const N = 46
    for (const s of [-1, 1]) for (let i = 0; i <= N; i++) {
      const u = i / N, [X, Y, A] = this.rib(0.2 + u * 0.8), w = this.vane(u) * (s > 0 ? 0.8 : 1), split = (i === 17 && s > 0) || (i === 31 && s < 0) ? 0.24 : 0, q = A + s * (0.92 - split)
      const tx = X + Math.cos(q) * w * 1.24, ty = Y + Math.sin(q) * w * 1.24, mx = X + Math.cos(q + s * 0.3) * w * 0.66, my = Y + Math.sin(q + s * 0.3) * w * 0.66
      g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(mx, my, tx, ty); line(g, this.hue(u, s > 0 ? 40 : 54), 6.6)
      g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(mx, my, tx, ty); line(g, this.hue(u + 0.04, s > 0 ? 58 : 74), 1.3)
    }
    // down at the foot
    for (let i = 0; i < 16; i++) { const u = 0.13 + i * 0.006, [X, Y, A] = this.rib(u), s = i % 2 ? 1 : -1, q = A + s * (1.2 + rnd(i) * 0.7), w = 22 + rnd(i + 3) * 14, sw = Math.sin(this.e.t * 1.4 + i) * 3; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(q) * w * 0.6, Y + Math.sin(q) * w * 0.6 - 6, X + Math.cos(q) * w + sw, Y + Math.sin(q) * w); line(g, this.hue(0, 84), 2) }
    for (let i = 0; i < 22; i++) { const a = this.rib(i / 22), b = this.rib((i + 1.2) / 22), w = mix(6.6, 1.4, i / 22); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); line(g, 'rgba(60,40,30,.5)', w + 1.6) }
    for (let i = 0; i < 22; i++) { const a = this.rib(i / 22), b = this.rib((i + 1.2) / 22), w = mix(6.6, 1.4, i / 22); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); line(g, '#fff4da', w) }
    g.lineCap = 'butt'
  }
}
