// Achados e perdidos: the snow globe, the can of worms, the hockey puck and the puzzle ball.
import { clamp, ease, el, fill, hsl, lin, line, mix, out, poly, rad, rnd, rr, shade, sheet, TAU, type G } from './pvachados-draw'
import { Thing, type Zone } from './pvachados-base'
import * as S from './pvachados-sound'
import { HAPPENS } from './pvachados-words'
import type { Pose } from './pvachados-hand'

// ------------------------------------------------------------------ snow globe
type Puff = { a: number; u: number; r: number; k: number; stem: boolean; lvl: number }
interface Blast { t: number; kind: number; hue: number; puffs: Puff[]; tall: number; wide: number; rain: boolean; x: number }
const balls = new Map<string, HTMLCanvasElement>()
/** One round puff of smoke or fire, painted once. */
function puff(id: string, c: [number, string][]): HTMLCanvasElement {
  let s = balls.get(id)
  if (!s) { const [cv, g] = sheet(64, 64); g.fillStyle = rad(g, 32, 32, 0, 31, c, 25, 23); g.fillRect(0, 0, 64, 64); balls.set(id, (s = cv)) }
  return s
}
const FLAKES = Array.from({ length: 64 }, (_, i) => ({ a: rnd(i) * TAU, d: Math.sqrt(rnd(i + 90)) * 0.94, r: 1 + rnd(i + 200) * 1.9, v: 0.5 + rnd(i + 300) }))

export class Globe extends Thing {
  id = 'globe' as const
  w = 236; h = 290
  grip: [number, number] = [84, -52]
  foot: [number, number] = [104, 26]
  private v = 0
  private heat = 0
  private swirl = 0
  private slosh = 0
  private sloshV = 0
  private b: Blast | null = null
  private n = 0
  private wait = 0
  private spin = 0
  private prop = 1
  private key0 = 0
  zone(): Zone { return 'carry' }
  carried(dx: number, _dy: number, dt: number) {
    const v = dx / Math.max(dt, 0.008), a = v - this.v
    this.v = v
    this.stir(Math.min(5000, Math.abs(a)) * 0.00023, dx)
  }
  private stir(e: number, dx: number) {
    this.heat += e; this.swirl = Math.min(1.6, this.swirl + e * 1.4); this.sloshV += dx * 0.02
    if (e > 0.25) S.slosh(Math.min(1, e), this.e.pan(this))
    if (this.heat > 2.2 && this.wait <= 0) this.boom()
  }
  bump(force: number, dir: number) { this.sloshV += (dir || 0.6) * -2.2 * force; this.swirl = Math.min(1.4, this.swirl + 0.8 * force); S.glass(0.5 * force, this.e.pan(this)); if (this.wait <= 0 && force > 0.5) this.boom() }
  key(k: string, down: boolean) {
    if (k !== 'ArrowLeft' && k !== 'ArrowRight') return false
    if (down) { const d = k === 'ArrowLeft' ? -1 : 1; if (d !== this.key0) { this.key0 = d; this.rot = d * 0.12; this.stir(0.85, d * 60) } }
    return true
  }
  private boom() {
    const n = this.n++, s = n * 17.3 + this.e.t
    this.heat = 0; this.wait = 1.7
    const kind = n === 0 ? 0 : (Math.floor(rnd(s) * 4) + 1 + ((this.b?.kind ?? 0) % 5)) % 5
    const puffs: Puff[] = []
    const two = kind === 2
    for (let i = 0; i < 26; i++) puffs.push({ a: rnd(s + i) * TAU, u: i / 26, r: 0.7 + rnd(s + i * 3) * 0.6, k: rnd(s + i * 5), stem: true, lvl: 0 })
    for (let i = 0; i < (two ? 48 : 34); i++) puffs.push({ a: (i * 2.399) % TAU, u: rnd(s + i * 7), r: 0.75 + rnd(s + i * 9) * 0.55, k: rnd(s + i * 11), stem: false, lvl: two && i % 2 ? 1 : 0 })
    this.b = { t: 0, kind, hue: [28, 338, 44, 200, 285][n === 0 ? 0 : Math.floor(rnd(s + 2) * 5)], puffs, tall: [78, 62, 92, 98, 40][kind], wide: [40, 54, 34, 30, 58][kind], rain: rnd(s + 4) > 0.55, x: (rnd(s + 6) - 0.5) * 34 }
    this.prop = n === 0 ? 1 : Math.floor(rnd(s + 8) * 3)
    S.dull()
    this.e.log('globe'); this.e.tell(HAPPENS.globe[this.e.L]); this.e.reveal(this)
  }
  tick(dt: number) {
    this.wait -= dt
    this.heat = Math.max(0, this.heat - dt * 1.1)
    this.v *= 1 - Math.min(1, dt * 6)
    this.swirl = Math.max(0, this.swirl - dt * 0.34)
    this.spin += this.swirl * dt * 3.4
    this.sloshV += (-this.slosh * 60 - this.sloshV * 3.2) * dt
    this.slosh = clamp(this.slosh + this.sloshV * dt, -0.32, 0.32)
    if (this.b) { this.b.t += dt * (this.e.calm ? 0.62 : 1); if (this.b.t > 16) this.b = null }
    if (this.where !== 'hand') this.rot *= 1 - Math.min(1, dt * 7)
  }
  light() {
    const b = this.b
    if (!b || b.t > 4.2) return null
    // it swells and dies slowly: never a flash
    const k = ease(b.t / 0.8) * (1 - ease((b.t - 1.1) / 3.1))
    return { k: k * (this.e.calm ? 0.45 : 1), c: hsl(b.hue + 8, 92, 66), y: -170 }
  }
  private scene(g: G) {
    const b = this.b, t = b?.t ?? 99, glow = this.light()?.k ?? 0, hue = b?.hue ?? 28, sky = clamp(1 - t / 9) * ease(t / 0.7)
    g.fillStyle = lin(g, 0, -285, 0, -110, [0, '#2f5f73'], [0.55, '#86b4b2'], [1, '#e9d9b8'])
    g.fillRect(-120, -290, 240, 240)
    if (sky > 0) { g.globalAlpha = sky * 0.9; g.fillStyle = rad(g, b!.x, -128, 4, 170, [[0, hsl(hue + 20, 100, 82)], [0.35, hsl(hue, 92, 58)], [0.8, hsl(hue - 24, 70, 28)], [1, hsl(hue - 40, 60, 16)]]); g.fillRect(-120, -290, 240, 240); g.globalAlpha = 1 }
    // hills, then the blast between them and the village
    g.beginPath(); g.moveTo(-120, -124); g.quadraticCurveTo(-70, -156, -22, -128); g.quadraticCurveTo(34, -160, 120, -122); g.lineTo(120, -60); g.lineTo(-120, -60); g.closePath(); fill(g, mix(0, 1, glow) > 0.5 ? hsl(hue, 40, 40) : '#a9bfb8')
    if (b) this.blast(g, b)
    const lit = glow
    g.beginPath(); g.moveTo(-120, -112); g.quadraticCurveTo(-30, -130, 30, -116); g.quadraticCurveTo(80, -108, 120, -118); g.lineTo(120, -50); g.lineTo(-120, -50); g.closePath()
    fill(g, lin(g, 0, -126, 0, -60, [0, lit > 0.05 ? hsl(hue + 14, 90 * lit + 10, 90) : '#f8fbf6'], [1, '#bccfcb']))
    // pines
    for (const [X, Y, q] of [[-88, -104, 1], [-72, -96, 1.3], [84, -100, 1.25], [66, -108, 0.9], [96, -92, 1.4]]) {
      const lean = b && t > 0.5 ? Math.sin(Math.min(1, (t - 0.5) * 1.6) * Math.PI) * 0.3 * Math.sign(X) : 0
      g.save(); g.translate(X, Y); g.rotate(lean + this.slosh * 0.2); g.scale(q, q)
      g.fillStyle = '#5b4030'; g.fillRect(-1.6, -4, 3.2, 6)
      for (let i = 0; i < 3; i++) { poly(g, -11 + i * 2.4, -2 - i * 8, 0, -17 - i * 8, 11 - i * 2.4, -2 - i * 8); fill(g, i === 1 ? '#2b6a52' : '#22563f') }
      poly(g, -4, -27, 0, -33, 4, -27); fill(g, '#f5faf5')
      g.restore()
    }
    const hit = b && t > 0.55 ? t - 0.55 : -1
    if (this.prop === 1) { // shed
      const jolt = hit >= 0 ? Math.sin(hit * 13) * Math.exp(-hit * 2.1) : 0, up = hit >= 0 && hit < 1.5 ? Math.sin((hit / 1.5) * Math.PI) * 30 : 0
      g.save(); g.translate(-36, -92); g.rotate(-jolt * 0.16)
      g.fillStyle = lin(g, -17, 0, 17, 0, [0, '#c4573e'], [1, '#8d3529']); g.fillRect(-17, -24, 34, 24)
      g.fillStyle = '#5d2119'; g.fillRect(-1, -17, 12, 17)
      if (hit >= 0) { g.fillStyle = '#e8c98e'; g.fillRect(-1, -17, 12 * Math.abs(Math.cos(Math.min(hit * 7, 9) + jolt)), 17) }
      g.translate(0, -up); g.rotate(up * 0.012)
      poly(g, -22, -23, 0, -40, 22, -23); fill(g, '#f7faf4'); poly(g, -22, -23, 0, -34, 22, -23); fill(g, '#5a3a30')
      g.restore()
    } else if (this.prop === 2) { // car
      const hop = hit >= 0 ? Math.abs(Math.sin(hit * 9)) * Math.exp(-hit * 1.5) * 11 : 0
      g.save(); g.translate(-34, -88 - hop); g.rotate(hop * 0.016)
      rr(g, -22, -13, 44, 11, 4); fill(g, '#e0b23a'); rr(g, -13, -22, 25, 12, [6, 6, 0, 0]); fill(g, '#c99423'); rr(g, -10, -19, 9, 7, 2); fill(g, '#cfe6ea'); rr(g, 1, -19, 9, 7, 2); fill(g, '#cfe6ea')
      for (const X of [-13, 12]) { g.beginPath(); g.arc(X, -2, 5, 0, TAU); fill(g, '#26241f') }
      // its alarm: under two blinks a second
      if (hit >= 0 && hit < 6 && Math.sin(hit * 10) > 0) { g.beginPath(); g.arc(22, -8, 4, 0, TAU); fill(g, '#ff8a2a'); g.globalAlpha = 0.35; g.beginPath(); g.arc(24, -8, 11, 0, TAU); fill(g, '#ffb14a'); g.globalAlpha = 1 }
      g.restore()
    }
    this.fall(g, t, b?.rain ?? false, hue)
  }
  private blast(g: G, b: Blast) {
    const t = b.t, live = clamp(1 - (t - 6.5) / 4)
    if (live <= 0) return
    const rise = out(t / 3.1), top = -124 - b.tall * rise, wide = b.wide * out(t / 2.6) * (1 + Math.max(0, t - 3) * 0.045)
    const HOT = puff(`h${b.hue}`, [[0, '#fffdf0'], [0.35, hsl(b.hue + 22, 100, 78)], [0.75, hsl(b.hue + 4, 96, 58, 0.85)], [1, hsl(b.hue - 8, 90, 46, 0)]])
    const FIRE = puff(`f${b.hue}`, [[0, hsl(b.hue + 14, 96, 66)], [0.55, hsl(b.hue - 4, 84, 44, 0.94)], [1, hsl(b.hue - 16, 70, 28, 0)]])
    const ASH = puff(`a${b.hue}`, [[0, hsl(b.hue + 10, 24, 80)], [0.55, hsl(b.hue - 10, 20, 52, 0.94)], [1, hsl(b.hue - 20, 22, 30, 0)]])
    const put = (im: HTMLCanvasElement, X: number, Y: number, r: number, a: number) => { if (a <= 0.01) return; g.globalAlpha = Math.min(1, a) * live; g.drawImage(im, X - r, Y - r, r * 2, r * 2) }
    const each = (p: Puff, X: number, Y: number, r: number, low: number) => {
      const h = clamp(1.25 - t / (2.6 + p.k * 1.8) + low * 0.35)
      put(ASH, X, Y, r, 1 - h * 0.9); put(FIRE, X, Y, r, h * 1.3); put(HOT, X, Y, r * 0.86, h * 1.7 - 0.85)
    }
    g.save()
    // the ring of dust along the ground
    if (b.kind !== 3) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, R = 12 + 62 * out(t / 3.4); put(i % 2 ? ASH : FIRE, b.x + Math.cos(a) * R, -119 + Math.sin(a) * R * 0.14, 9 + t * 1.2, (1 - t / 4.6) * 0.75) }
    const thin = b.kind === 3 ? 0.6 : b.kind === 4 ? 1.7 : 1
    for (const p of b.puffs) if (p.stem) { const Y = mix(-120, top, p.u), X = b.x + Math.sin(p.a + t * 0.6) * (5 + 7 * (1 - p.u) ** 2) * thin; if (p.u < rise + 0.1) each(p, X, Y, (8 + p.r * 4) * thin * (0.5 + 0.5 * out(t * 1.4)), 1 - p.u) }
    const cap = b.puffs.filter((p) => !p.stem).sort((p, q) => Math.sin(p.a) - Math.sin(q.a))
    for (const p of cap) {
      const z = Math.sin(p.a), roll = p.u * TAU + t * (this.e.calm ? 0.5 : 1.2), R = wide * (p.lvl ? 0.62 : 1), Y = p.lvl ? mix(-120, top, 0.52) : top
      each(p, b.x + Math.cos(p.a) * R * (0.72 + 0.28 * Math.cos(roll)), Y + Math.sin(roll) * R * 0.26 + z * R * 0.16 - R * 0.2 * (1 - Math.abs(Math.cos(p.a))), (R * 0.36 + 4) * p.r, 0.5 + z * 0.3)
    }
    if (b.kind === 3 || b.kind === 1) { // the white collar of a cloud that forms around it
      g.globalAlpha = live * clamp(t / 1.4) * clamp(1 - (t - 3) / 3) * 0.85
      for (const [q, w] of b.kind === 3 ? [[0.42, 34], [0.7, 24]] : [[0.5, 46]]) { el(g, b.x, mix(-120, top, q), w * out(t / 2), 5 + t, 0); line(g, '#fff8ee', 5) }
    }
    g.restore(); g.globalAlpha = 1
  }
  private fall(g: G, t: number, rain: boolean, hue: number) {
    const after = clamp((t - 1.8) / 2) * clamp((16 - t) / 3), many = Math.max(after, Math.min(1, this.swirl * 1.3))
    if (many <= 0.01) return
    g.save(); g.translate(0, -170)
    for (const [i, f] of FLAKES.entries()) {
      if (i / FLAKES.length > many) break
      const a = f.a + this.spin * f.v, R = f.d * 108, drop = ((this.e.t * (rain ? 60 : 13) * f.v + i * 23) % 216) - 108
      const k = clamp(this.swirl * 1.4), X = mix(Math.cos(f.a) * R + Math.sin(this.e.t * 0.9 + i) * 5, Math.cos(a) * R, k), Y = mix(drop, Math.sin(a) * R, k)
      if (X * X + Y * Y > 11600 || Y > 76) continue
      if (rain && after > 0.05 && k < 0.5) { g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X - 0.6, Y + 3); line(g, 'rgba(24,18,30,.7)', 1.5) } else {
        if (after > 0.1) { g.beginPath(); g.arc(X, Y, f.r * 2.6, 0, TAU); fill(g, hsl(hue + 62, 90, 70, 0.2)) }
        g.beginPath(); g.arc(X, Y, f.r, 0, TAU); fill(g, after > 0.1 ? '#fbffdf' : '#ffffff')
      }
    }
    g.restore()
  }
  draw(g: G) {
    const lt = this.light(), k = lt?.k ?? 0
    // turned walnut base with a brass plate
    g.beginPath(); g.moveTo(-104, -6); g.quadraticCurveTo(-104, 0, 0, 4); g.quadraticCurveTo(104, 0, 104, -6); g.lineTo(98, -24); g.quadraticCurveTo(84, -32, 80, -44); g.lineTo(76, -72); g.lineTo(-76, -72); g.lineTo(-80, -44); g.quadraticCurveTo(-84, -32, -98, -24); g.closePath()
    fill(g, lin(g, -104, 0, 104, 0, [0, '#6a3c22'], [0.22, '#a86b3c'], [0.5, '#7a4526'], [1, '#2f170c'])); line(g, '#23110a', 2)
    for (const [Y, w] of [[-25, 97], [-45, 80], [-64, 77]]) { g.beginPath(); g.moveTo(-w, Y); g.quadraticCurveTo(0, Y + 7, w, Y); line(g, 'rgba(28,12,6,.6)', 2.4); g.beginPath(); g.moveTo(-w, Y + 2.6); g.quadraticCurveTo(0, Y + 9.6, w * 0.5, Y + 5); line(g, 'rgba(255,206,150,.35)', 1.6) }
    rr(g, -71, -48, 142, 28, 3); fill(g, lin(g, -71, -48, 71, -20, [0, '#f0d28a'], [0.45, '#caa045'], [1, '#8a6423'])); line(g, '#4a3110', 1.4)
    if (this.where === 'shelf') { g.beginPath(); for (let i = 0; i < 10; i++) { g.moveTo(-52 + i * 11.5, -40); g.lineTo(-52 + i * 11.5, -28) } line(g, '#4a3110', 4) } else { g.save(); g.fillStyle = '#4a3110'; g.font = '700 19px "Sofia Sans", sans-serif'; g.textAlign = 'center'; g.letterSpacing = '0.5px'; g.fillText('СОКРОВЕННО', 0.4, -27.4, 128); g.letterSpacing = '0px'; g.restore() }
    // the ball of glass
    g.save(); g.beginPath(); g.arc(0, -170, 112, 0, TAU); g.clip()
    g.translate(0, -170); g.rotate(this.slosh * 0.16); g.translate(0, 170)
    this.scene(g)
    g.restore()
    g.beginPath(); g.arc(0, -170, 112, 0, TAU); fill(g, rad(g, 0, -170, 66, 113, [[0, 'rgba(12,34,40,0)'], [0.7, 'rgba(12,34,40,.1)'], [0.93, 'rgba(8,24,30,.44)'], [1, 'rgba(214,240,240,.6)']], -14, -186))
    line(g, 'rgba(14,30,34,.75)', 2)
    if (k > 0.02) { g.globalAlpha = k * 0.5; g.beginPath(); g.arc(0, -170, 111, 0, TAU); line(g, lt!.c, 5); g.globalAlpha = 1 }
    // window light on the glass
    g.save(); g.translate(-46, -222); g.rotate(-0.5)
    g.beginPath(); g.ellipse(0, 0, 32, 19, 0, 0, TAU); fill(g, rad(g, 0, 0, 0, 30, [[0, 'rgba(255,255,255,.78)'], [0.6, 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,0)']]))
    g.restore()
    g.beginPath(); g.arc(0, -170, 100, 0.35, 1.15); g.lineCap = 'round'; line(g, 'rgba(255,255,255,.34)', 5)
    g.beginPath(); g.arc(0, -170, 101, 3.5, 3.95); line(g, 'rgba(255,255,255,.4)', 4)
    g.lineCap = 'butt'
    el(g, 0, -72, 77, 9, 0, 0, Math.PI); line(g, 'rgba(30,14,6,.6)', 3)
  }
}

// ------------------------------------------------------------------ can of worms
interface Lid { x: number; y: number; vx: number; vy: number; a: number; va: number; rest: number; tone: number }
const RX = 84, RY = 22, TOP = -214
export class Can extends Thing {
  id = 'can' as const
  w = 190; h = 250
  grip: [number, number] = [78, -78]
  foot: [number, number] = [92, 24]
  private p = 0
  private grab: number | null = null
  private lids: Lid[] = []
  private n = 0
  private jig = 0
  zone(x: number, y: number): Zone { return y < TOP + 34 && y > TOP - 90 && Math.abs(x) < RX + 14 ? 'use' : 'carry' }
  pose(x: number, y: number): Pose { return this.zone(x, y) === 'use' ? 'pinch' : 'open' }
  down(_x: number, y: number) { this.grab = y + this.p * 120; S.ring(this.e.pan(this)) }
  move(_x: number, y: number) {
    if (this.grab === null) return
    const was = this.p
    this.p = clamp((this.grab - y) / 120)
    if (Math.floor(this.p * 9) !== Math.floor(was * 9)) S.peel(this.p, this.e.pan(this))
    if (this.p >= 1) { this.off(1); this.grab = this.where === 'shelf' ? null : y }
  }
  up() { this.grab = null }
  key(k: string, down: boolean) { if (k !== 'Enter' && k !== 'ArrowUp' && k !== ' ') return false; if (down && !this.auto) this.auto = 0.01; return true }
  private auto = 0
  bump(force: number, dir: number) { this.jig = force; S.tin(force, this.e.pan(this)); if (dir && force > 0.5) this.off(-dir) }
  private off(dir: number) {
    this.p = 0; this.n++
    this.lids.push({ x: 0, y: TOP - 26, vx: (dir > 0 ? 1 : -1) * (120 + rnd(this.n) * 90) * (this.n % 2 ? 1 : -1), vy: -330, a: 0, va: (rnd(this.n + 5) - 0.5) * 14, rest: rnd(this.n + 9) * 26, tone: this.n % 3 })
    if (this.lids.length > (this.where === 'shelf' ? 1 : 9)) this.lids.shift()
    S.pop(this.e.pan(this))
    this.e.log('can'); this.e.tell(HAPPENS.can[this.e.L]); this.e.reveal(this)
  }
  carried() { this.lids = [] }
  tick(dt: number) {
    this.jig = Math.max(0, this.jig - dt * 2.4)
    if (this.auto) { this.auto += dt * 2.2; this.p = clamp(this.auto); if (this.auto >= 1) { this.auto = 0; this.off(1) } } else if (this.grab === null) this.p = Math.max(0, this.p - dt * 3)
    for (const l of this.lids) {
      if (l.vx === 0 && l.vy === 0) continue
      l.vy += 1500 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.va * dt
      if (l.y > l.rest) { l.y = l.rest; if (l.vy > 160) { l.vy *= -0.34; l.vx *= 0.6; l.va *= 0.5; S.tink(this.e.pan(this)) } else { l.vx = l.vy = 0 } }
      if (l.vx === 0) l.a *= 0
    }
  }
  private lidTop(g: G, y: number, tone: number, clip?: number) {
    g.save()
    if (clip !== undefined) { g.beginPath(); g.rect(-120, y + clip, 240, 60); g.clip() }
    el(g, 0, y, RX, RY); fill(g, lin(g, -RX, y - RY, RX, y + RY, [0, ['#f3f5f1', '#f4ead0', '#e8eef2'][tone]], [0.4, ['#b9c0bd', '#c9b98d', '#aebbc4'][tone]], [0.62, '#e9edea'], [1, '#7d8683'])); line(g, '#59615e', 2)
    el(g, 0, y + 1, RX - 11, RY - 4); line(g, 'rgba(70,78,76,.55)', 2); el(g, 0, y + 2.4, RX - 11, RY - 4); line(g, 'rgba(255,255,255,.6)', 1.2)
    el(g, 0, y + 1, RX - 26, RY - 8.5); line(g, 'rgba(70,78,76,.3)', 1.4)
    g.restore()
  }
  /** The ring, hanging from its rivet, k is how far it stands up. */
  private ring(g: G, x: number, y: number, k: number) {
    const h = mix(5.5, 24, k)
    g.save(); g.translate(x, y)
    el(g, 0, 0, 7, 4.500); fill(g, '#dfe4e1'); line(g, '#59615e', 1.4)
    g.beginPath(); g.ellipse(0, k > 0.1 ? -h - 1 : h + 1, 17, h, 0, 0, TAU); line(g, '#4d5552', 8); g.beginPath(); g.ellipse(0, k > 0.1 ? -h - 1 : h + 1, 17, h, 0, 0, TAU); line(g, lin(g, -17, 0, 17, 0, [0, '#ffffff'], [0.5, '#b4bcb9'], [1, '#7f8885']), 5)
    g.restore()
  }
  draw(g: G) {
    g.save()
    if (this.jig > 0) g.rotate(Math.sin(this.e.t * 34) * 0.02 * this.jig)
    // body: bare tin with ribs
    g.beginPath(); g.moveTo(-RX, TOP); g.lineTo(-RX, -10); g.ellipse(0, -10, RX, RY, 0, Math.PI, 0, true); g.lineTo(RX, TOP); g.closePath()
    fill(g, lin(g, -RX, 0, RX, 0, [0, '#6e7673'], [0.1, '#a7afac'], [0.24, '#f7faf7'], [0.36, '#c1c8c5'], [0.62, '#8b9390'], [0.84, '#4e5653'], [0.95, '#737b78'], [1, '#474e4b'])); line(g, '#343a38', 2.2)
    for (const Y of [-196, -186, -176, -58, -48, -38, -28]) { el(g, 0, Y, RX - 1, RY - 1, 0, 0, Math.PI); line(g, 'rgba(36,42,40,.38)', 2.6); el(g, 0, Y + 3, RX - 1, RY - 1, 0, 0, Math.PI); line(g, 'rgba(255,255,255,.4)', 1.6) }
    // rust where it stood in the wet
    g.save(); g.beginPath(); g.moveTo(-RX, -40); g.lineTo(-RX, -10); g.ellipse(0, -10, RX, RY, 0, Math.PI, 0, true); g.lineTo(RX, -40); g.closePath(); g.clip()
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI; g.beginPath(); g.arc(Math.cos(a) * RX, -8 + Math.sin(a) * RY - rnd(i) * 9, 3 + rnd(i + 4) * 7, 0, TAU); fill(g, `rgba(${150 + rnd(i) * 40},74,30,${0.12 + rnd(i + 8) * 0.2})`) }
    g.restore()
    // WORMS, by brush, following the round of the tin
    g.save(); g.lineCap = g.lineJoin = 'round'
    const L: number[][][] = [[[0, 0, 5, 38, 11, 12, 17, 38, 22, 0]], [[10, 0, 1, 9, 1, 28, 10, 38, 19, 28, 19, 9, 10, 0]], [[1, 38, 1, 0, 15, 2, 16, 15, 2, 19, 18, 38]], [[0, 38, 3, 0, 11, 22, 19, 0, 22, 38]], [[17, 5, 8, 0, 1, 8, 9, 17, 17, 26, 10, 38, 0, 33]]]
    for (const [i, s] of L.entries()) {
      const u = (i - 2) / 2, X = Math.sin(u * 0.98) * RX * 0.86, sq = Math.cos(u * 0.98)
      g.save(); g.translate(X, -142 + Math.cos(u * 0.98) * RY * 0.95 + (rnd(i) - 0.5) * 7); g.scale(sq, 1); g.rotate((rnd(i + 3) - 0.5) * 0.12)
      for (const p of s) { g.beginPath(); for (let k = 0; k < p.length; k += 2) k ? g.lineTo(p[k] - 10, p[k + 1]) : g.moveTo(p[k] - 10, p[k + 1]); line(g, 'rgba(40,46,44,.35)', 9.5); line(g, '#fffdf2', 7.6) }
      g.restore()
    }
    for (const [X, a, b] of [[-44, -108, -92], [3, -100, -74], [39, -104, -90]]) { g.beginPath(); g.moveTo(X, a); g.lineTo(X, b); line(g, '#fffdf2', 3.4); g.beginPath(); g.arc(X, b, 2.6, 0, TAU); fill(g, '#fffdf2') }
    g.restore()
    // rim, the lid under, and the lid that is coming off
    el(g, 0, TOP, RX + 4, RY + 3); fill(g, lin(g, -RX, 0, RX, 0, [0, '#8a928f'], [0.25, '#fdfefc'], [0.6, '#9aa29f'], [1, '#5a625f'])); line(g, '#3d4442', 2)
    const cut = mix(RY - 1, -RY + 2, this.p), tone = this.n % 3
    if (this.p > 0) {
      this.lidTop(g, TOP + 1.5, (this.n + 1) % 3)
      this.ring(g, 0, TOP + 9, 0)
      el(g, 0, TOP + 1, RX, RY); g.save(); g.clip(); g.fillStyle = 'rgba(20,24,22,.34)'; g.fillRect(-RX, TOP + cut, RX * 2, 7 + this.p * 6); g.restore()
      g.save(); g.beginPath(); g.rect(-RX - 6, TOP - RY - 6, RX * 2 + 12, cut + RY + 6); g.clip(); this.lidTop(g, TOP - 1, tone); g.restore()
      const half = RX * Math.sqrt(Math.max(0.04, 1 - (cut / RY) ** 2)), r = 6 + this.p * 11
      rr(g, -half, TOP + cut - r * 1.7, half * 2, r * 1.9, r * 0.9); fill(g, lin(g, 0, TOP + cut - r * 1.7, 0, TOP + cut + r * 0.3, [0, '#8f9794'], [0.3, '#ffffff'], [0.65, '#aab2af'], [1, '#555d5a'])); line(g, '#444b49', 1.8)
      this.ring(g, 0, TOP + cut - r * 1.5, Math.min(1, this.p * 3))
    } else { this.lidTop(g, TOP - 1, tone); this.ring(g, 0, TOP + 7, 0) }
    g.restore()
    for (const l of this.lids) { const lie = l.vx === 0 && l.vy === 0; if (this.where === 'shelf' && lie) continue
      g.save(); g.translate(l.x, l.y); g.rotate(lie ? 0 : l.a)
      if (lie) shade(g, 0, 0, 40, 9, 0.3)
      g.beginPath(); g.moveTo(-44, -5); g.bezierCurveTo(-34, -30, 30, -34, 44, -6); g.bezierCurveTo(26, 8, -26, 9, -44, -5); g.closePath(); fill(g, lin(g, -44, -30, 44, 6, [0, '#ffffff'], [0.35, ['#aeb6b3', '#c4b48a', '#a3b1ba'][l.tone]], [0.6, '#eef1ee'], [1, '#69716e'])); line(g, '#4a514f', 2)
      g.beginPath(); g.moveTo(-36, -7); g.bezierCurveTo(-24, -22, 24, -24, 36, -8); line(g, 'rgba(60,68,66,.5)', 2)
      g.beginPath(); g.ellipse(4, -28, 13, 7, -0.2, 0, TAU); line(g, '#4d5552', 6); g.beginPath(); g.ellipse(4, -28, 13, 7, -0.2, 0, TAU); line(g, '#d8dedb', 3.4)
      g.restore() }
  }
}

// ------------------------------------------------------------------ hockey puck
export class Puck extends Thing {
  id = 'puck' as const
  w = 160; h = 76
  grip: [number, number] = [62, -20]
  foot: [number, number] = [78, 24]
  vx = 0; vy = 0
  turn = 0
  /** Set while it is sliding by itself. */
  told = false
  key(k: string, down: boolean) {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[k]
    if (!d) return false
    if (down) { this.vx = clamp(this.vx + d[0] * 230, -900, 900); this.vy = clamp(this.vy + d[1] * 120, -420, 420); S.shove(this.e.pan(this)); this.moved() }
    return true
  }
  moved() { if (this.told) return; this.told = true; this.e.log('puck'); this.e.tell(HAPPENS.puck[this.e.L]); this.e.reveal(this) }
  tick(dt: number) { this.turn += this.vx * dt * 0.0032 }
  draw(g: G) {
    const R = 76, r = 27, H = 36
    g.beginPath(); g.moveTo(-R, -H); g.lineTo(-R, -2); g.ellipse(0, -2, R, r, 0, Math.PI, 0, true); g.lineTo(R, -H); g.closePath()
    fill(g, lin(g, -R, 0, R, 0, [0, '#3a3d42'], [0.25, '#5a5f66'], [0.55, '#25272b'], [1, '#0b0c0e'])); line(g, '#08090a', 2)
    // the knurled edge
    g.save(); g.clip(); g.beginPath()
    for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI + (this.turn % (Math.PI / 32)), X = Math.cos(a) * R, Y = Math.sin(a) * r; g.moveTo(X, Y - H + 8); g.lineTo(X, Y - 8) }
    line(g, 'rgba(190,200,210,.2)', 1.6)
    g.restore()
    el(g, 0, -H, R, r); fill(g, lin(g, -R, -H - r, R, -H + r, [0, '#7b8189'], [0.35, '#43474d'], [1, '#1d1f22'])); line(g, '#0d0e10', 1.8)
    el(g, 0, -H + 0.5, R - 5, r - 2.500); line(g, 'rgba(210,220,230,.28)', 1.6)
    // worn print, turning with it
    g.save(); g.translate(0, -H); g.scale(1, r / R); g.rotate(this.turn)
    g.beginPath(); g.arc(0, 0, 56, 0, TAU); line(g, 'rgba(232,196,92,.75)', 3)
    g.fillStyle = 'rgba(240,206,104,.9)'; g.font = '800 21px "Sofia Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = '800 26px "Sofia Sans", sans-serif'; g.fillText('DARWIN', 0, -24)
    g.beginPath(); g.moveTo(-36, 6); g.lineTo(20, -8); g.lineTo(32, -4); g.lineTo(-20, 12); g.closePath(); fill(g, 'rgba(240,206,104,.85)')
    g.restore()
    g.textBaseline = 'alphabetic'
  }
}

// ------------------------------------------------------------------ puzzle ball
interface Piece { p: number[][]; c: string; left: boolean; o: number; cx: number; cy: number }
const R0 = 88
const PIECES: Piece[] = (() => {
  // eight pieces around, five bands from pole to pole; only the half that faces us is drawn
  const la = [-90, -54, -18, 18, 54, 90].map((q) => (q * Math.PI) / 180), lo = Array.from({ length: 5 }, (_, i) => ((i - 2) * Math.PI) / 4)
  const at = (a: number, b: number) => [Math.sin(b) * Math.cos(a) * R0, -Math.sin(a) * R0]
  /** An edge from one corner to the other, with the knob of a jigsaw in the middle. */
  const edge = (a0: number, b0: number, a1: number, b1: number, d: number) => {
    const o: number[][] = [], da = a1 - a0, db = b1 - b0, bump = d * 0.24, KN: [number, number][] = [[0, 0], [0.2, 0.02], [0.36, -0.03], [0.42, 0.06], [0.37, 0.16], [0.41, 0.25], [0.5, 0.29], [0.59, 0.25], [0.63, 0.16], [0.58, 0.06], [0.64, -0.03], [0.8, 0.02], [1, 0]]
    for (const [t, h] of KN) o.push(at(a0 + da * t + (db ? h * (bump / 0.24) * 0.72 : 0), b0 + db * t + (da ? h * (bump / 0.24) * 0.86 : 0)))
    return o
  }
  const sg = (i: number, j: number) => (rnd(i * 7 + j * 13) > 0.5 ? 1 : -1)
  const out: Piece[] = [], C = ['#d2573a', '#f0dcae', '#1f7672', '#e2a52f', '#7a3553']
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    const a0 = la[i], a1 = la[i + 1], b0 = lo[j], b1 = lo[j + 1], flatN = i === 4, flatS = i === 0
    const pts = [
      ...edge(a0, b0, a0, b1, flatS ? 0 : sg(i, j)),
      ...edge(a0, b1, a1, b1, j === 3 ? 0 : sg(i + 30, j + 1)),
      ...edge(a1, b0, a1, b1, flatN ? 0 : sg(i + 1, j)).reverse(),
      ...edge(a0, b0, a1, b0, j === 0 ? 0 : sg(i + 30, j)).reverse(),
    ]
    const m = at((a0 + a1) / 2, (b0 + b1) / 2)
    out.push({ p: pts, c: C[(i * 2 + j * 3 + (i > 2 ? 1 : 0)) % 5], left: j < 2, o: rnd(i * 5 + j), cx: m[0], cy: m[1] })
  }
  return out
})()
const paint = (g: G, q: Piece) => { g.beginPath(); q.p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); fill(g, q.c); g.lineJoin = 'round'; line(g, 'rgba(44,20,16,.75)', 2.2) }
let WHOLE: HTMLCanvasElement | null = null
const whole = () => {
  if (!WHOLE) { const [c, g] = sheet(400, 400); g.translate(200, 200); g.scale(2, 2); for (const q of PIECES) paint(g, q); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(-100, -90 + i * 4.6 + rnd(i) * 4); g.bezierCurveTo(-30, -96 + i * 4.6, 30, -80 + i * 4.6, 100, -90 + i * 4.6 + rnd(i + 5) * 5); line(g, 'rgba(60,26,14,.1)', 1.2) } WHOLE = c }
  return WHOLE
}
/** The round of it: the same light on every ball, whichever way it has rolled. */
function gloss(g: G) {
  g.beginPath(); g.arc(0, 0, R0 + 0.8, 0, TAU)
  fill(g, rad(g, 0, 0, 10, R0 + 1, [[0, 'rgba(255,250,230,.42)'], [0.3, 'rgba(255,250,230,.06)'], [0.62, 'rgba(40,14,20,.1)'], [0.9, 'rgba(30,10,20,.52)'], [1, 'rgba(30,10,20,.66)']], -32, -36))
  el(g, -34, -42, 15, 8, -0.7); fill(g, 'rgba(255,255,255,.55)')
}
interface One { x: number; y: number; vx: number; a: number; z: number; grow: number; side: 0 | -1 | 1; gone?: boolean }
export class Ball extends Thing {
  id = 'ball' as const
  w = 180; h = 180
  grip: [number, number] = [66, -58]
  foot: [number, number] = [64, 17]
  private all: One[] = [{ x: 0, y: 0, vx: 0, a: 0, z: 0, grow: 1, side: 0 }]
  private on = 0
  private x0 = 0
  private off = 0
  private held: One | null = null
  /** Off the counter they stand in a little heap, each at half size. */
  private sm = 1
  /** Where the string is tied: always the ball nearest the tag, so that it crosses none of the others. */
  knot = 0
  private wob = 0
  /** How far balls may roll, in its own units: set by the counter. */
  room: [number, number] = [-300, 300]
  max = 4
  private hit(x: number, y: number) { for (let i = this.all.length - 1; i >= 0; i--) { const b = this.all[i]; if (!b.gone && Math.hypot(x - b.x, y - (b.y + b.z - R0)) < R0 + 8) return i } return -1 }
  zone(x: number, y: number): Zone { const i = this.hit(x, y); if (i < 0) return null; return 'ask' }
  spotSeen(): [number, number] { const b = this.all.filter((o) => !o.gone).sort((p, q) => Math.abs(p.x) - Math.abs(q.x))[0]; return [b?.x ?? 0, this.h] }
  covers(x: number, y: number) { return this.hit(x, y) >= 0 }
  decide(dx: number, dy: number) { return Math.abs(dx) > Math.abs(dy) * 0.9 ? ('use' as const) : ('carry' as const) }
  down(x: number, y: number) { this.on = Math.max(0, this.hit(x, y)); this.x0 = x; this.off = x - this.all[this.on].x; this.held = null }
  /** The one the finger is on is the one that is carried; the others roll off the counter. */
  lift(x: number, y: number) {
    const i = Math.max(0, this.hit(x, y)), b = this.all[i], dx = b.x
    this.all.splice(i, 1); this.all.push(b)
    this.x += dx * this.s
    for (const o of this.all) { o.x -= dx; if (o !== b) { o.gone = true; o.vx = (o.x < 0 ? -1 : 1) * 760 } }
    b.x = 0; b.y = 0; b.z = 0; b.vx = 0
  }
  move(x: number, y: number) {
    if (this.held) { this.held.x = clamp(x - this.off, this.room[0], this.room[1]); this.held.y = Math.min(0, y - (this.held.z - R0) - 20); return }
    const b = this.all[this.on], d = x - this.x0
    if (!b || b.grow < 0.6) { this.x0 = x; return }
    b.side = d < 0 ? -1 : 1
    this.wob = clamp(Math.abs(d) / 74)
    if (this.wob >= 1) this.split(b, x)
    else if (Math.floor(Math.abs(d) / 12) !== Math.floor(Math.abs(this.last) / 12)) S.wood(0.3 + this.wob * 0.4, this.e.pan(this))
    this.last = d
  }
  private last = 0
  private split(b: One, x: number | null) {
    const side = b.side || 1
    this.wob = 0
    const n: One = { x: b.x + side * 40, y: 0, vx: 0, a: 0, z: (b.z + 17) % 40, grow: 0, side: side as 1 | -1 }
    b.grow = 0; b.side = -side as 1 | -1; b.vx = -side * 60; b.a = 0
    this.all.push(n)
    if (x !== null) { this.held = n; this.off = x - n.x } else n.vx = side * 170
    const live = this.all.filter((o) => !o.gone)
    if (live.length > this.max) { const o = live.filter((q) => q !== n && q !== b).sort((p, q) => Math.abs(q.x) - Math.abs(p.x))[0] ?? b; o.gone = true; o.vx = (o.x < 0 ? -1 : 1) * 620 }
    S.apart(this.e.pan(this))
    this.e.log('ball'); this.e.tell(HAPPENS.ball[this.e.L]); this.e.reveal(this)
  }
  up() { if (this.held) { this.held.vx = 0; this.held = null } this.wob = 0; const b = this.all[this.on]; if (b && b.grow >= 1) b.side = 0 }
  key(k: string, down: boolean) {
    if (k !== 'ArrowLeft' && k !== 'ArrowRight') return false
    if (down) { const b = this.all.filter((o) => !o.gone && o.grow > 0.9).pop(); if (b) { b.side = k === 'ArrowLeft' ? -1 : 1; this.split(b, null) } }
    return true
  }
  bump(force: number, dir: number) { const live = this.all.filter((o) => !o.gone); if (force > 0.5 && live.length < 3 && live[0].grow >= 1) { live[0].side = dir < 0 ? 1 : -1; this.split(live[0], null) } else S.wood(0.5, this.e.pan(this)) }
  tick(dt: number) {
    const heap = this.where !== 'counter', live = this.all.filter((b) => !b.gone), k = 1 - Math.exp(-dt * 13)
    this.sm = mix(this.sm, heap && live.length > 1 ? 0.5 : 1, k)
    for (const b of this.all) {
      if (b.grow < 1) { const was = b.grow; b.grow = Math.min(1, b.grow + dt * 1.25); if (Math.floor(was * 9) !== Math.floor(b.grow * 9)) S.wood(0.35 + b.grow * 0.3, this.e.pan(this)); if (b.grow >= 1) b.side = 0 }
      if (b === this.held) continue
      b.x += b.vx * dt; b.a += (b.vx * dt) / R0
      if (b.gone) { if (b.y < 0) b.y = Math.min(0, b.y + dt * 900); continue }
      b.vx *= Math.exp(-dt * 2.2)
      if (!heap && b.y < 0) b.y = Math.min(0, b.y + dt * 900)
    }
    if (heap) {
      const row = [...live].sort((p, q) => p.x - q.x), top = row.length > 2 ? row.splice(1, 1)[0] : null, half = R0 * this.sm
      row.forEach((b, i) => { const to = row.length > 1 ? (i ? half : -half) : 0; b.a += ((to - b.x) * k) / half; b.x = mix(b.x, to, k); b.y = mix(b.y, 0, k); b.vx = 0 })
      if (top) { top.x = mix(top.x, 0, k); top.y = mix(top.y, -half * 1.72, k); top.vx = 0 }
    } else for (let n = 0; n < 3; n++) {
      // two balls never share a place: whoever is in the way rolls aside, and the finger's own ball stays under the finger
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
        const [b, o] = [live[i], live[j]], d = o.x - b.x, way = d < 0 ? -1 : 1, need = mix(44, R0 * 2 + 6, clamp(Math.min(b.grow, o.grow) * 2.4)), lack = need - Math.abs(d)
        if (lack <= 0 || Math.abs(b.y - o.y) > R0 * 2) continue
        const q = lack * way * k, mb = b === this.held ? 0 : o === this.held ? 1 : 0.5
        b.x -= q * mb; b.a -= (q * mb) / R0; o.x += q * (1 - mb); o.a += (q * (1 - mb)) / R0
      }
      for (const b of live) if (b !== this.held) { if (b.x < this.room[0]) { b.x = this.room[0]; b.vx = Math.abs(b.vx) * 0.4 } if (b.x > this.room[1]) { b.x = this.room[1]; b.vx = -Math.abs(b.vx) * 0.4 } }
    }
    this.knot = mix(this.knot, live.length ? Math.max(...live.map((b) => b.x)) : 0, k)
    this.all = this.all.filter((b) => !b.gone || Math.abs(b.x) < 2400)
    if (!this.all.some((b) => !b.gone)) this.all = [{ x: 0, y: 0, vx: 0, a: 0, z: 0, grow: 1, side: 0 }]
  }
  shadow(g: G, a = 0.42) { const heap = this.where !== 'counter'; for (const b of this.all) if (!heap || b.y > -20) shade(g, b.x, heap ? 0 : b.z, this.foot[0] * this.sm, this.foot[1] * this.sm, a * clamp(1 + b.y / 300)) }
  draw(g: G) {
    const heap = this.where !== 'counter'
    for (const b of [...this.all].sort((p, q) => p.z - q.z)) {
      g.save(); g.translate(b.x, b.y + (heap ? 0 : b.z)); g.scale(this.sm, this.sm); g.translate(0, -R0)
      const pull = b === this.all[this.on] && !this.held ? this.wob : 0
      if (b.grow >= 1 && !pull) { g.save(); g.rotate(b.a); g.drawImage(whole(), -100, -100, 200, 200); g.restore(); gloss(g); g.restore(); continue }
      if (pull) {
        // the two halves giving way
        const d = b.side * pull * 40
        for (const s of [-1, 1]) { g.save(); g.translate(s === b.side ? d : -d * 0.14, 0); for (const q of PIECES) if (q.left === s < 0) paint(g, q); g.beginPath(); g.arc(0, 0, R0 + 0.8, Math.PI / 2, -Math.PI / 2, s > 0); g.clip(); gloss(g); g.restore() }
      } else {
        // half of it is here; the other half comes out of it, piece by piece
        const keep = b.side < 0
        for (const q of PIECES) {
          if (q.left === keep) { paint(g, q); continue }
          const k = out((b.grow - q.o * 0.62) / 0.38)
          if (k <= 0) continue
          g.save(); g.translate(q.cx * (k - 1) * 0.9 + (keep ? -20 : 20) * (1 - k), q.cy * (k - 1) * 0.5 - Math.sin(k * Math.PI) * 22); g.translate(q.cx, q.cy); g.rotate((1 - k) * 2.4 * (q.o - 0.5)); g.scale(k, k); g.translate(-q.cx, -q.cy); paint(g, q); g.restore()
        }
        g.save(); if (b.grow < 0.95) { g.beginPath(); for (const q of PIECES) if (q.left === keep || b.grow > q.o * 0.62 + 0.38) q.p.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.clip() } gloss(g); g.restore()
      }
      g.restore()
    }
  }
}
