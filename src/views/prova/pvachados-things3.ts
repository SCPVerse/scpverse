// Achados e perdidos: the paper that takes notes, and the notebook that reviews whatever is written in it.
import { clamp, ease, fill, lin, line, poly, rnd, rr, type G } from './pvachados-draw'
import { Thing, type Zone } from './pvachados-base'
import { far, hand, wrap } from './pvachados-pen'
import * as S from './pvachados-sound'
import { CRIT, GOSSIP, READ } from './pvachados-words'
import type { Pose } from './pvachados-hand'
import { read, type Stroke } from '../../ui/finger'

// ------------------------------------------------------------------ message paper
const PW = 336, HALF = 222, K = 0.8, ROWH = 23.4, ROWS = 9
export class Letter extends Thing {
  id = 'letter' as const
  w = PW; h = HALF * 2
  wide = true
  flat = true
  grip: [number, number] = [156, -70]
  foot: [number, number] = [150, 16]
  private f = 0
  private to = 0
  private hold = false
  private off = 0
  private rows: string[] = []
  private part = 0
  private known = -1
  zone(x: number, y: number): Zone { if (Math.abs(x) > PW / 2 + 10) return 'carry'; return this.f < 0.5 ? (y < -HALF * 1.1 ? 'use' : 'carry') : y > -78 ? 'use' : 'carry' }
  pose(x: number, y: number): Pose { return this.zone(x, y) === 'use' ? 'pinch' : 'open' }
  spotSeen(): [number, number] { return [0, this.f > 0.5 ? HALF : HALF * 2] }
  private edge() { return -HALF - HALF * Math.cos(this.f * Math.PI) }
  down(_x: number, y: number) { this.hold = true; this.off = y - this.edge(); S.paper(0.4, this.e.pan(this)) }
  move(_x: number, y: number) {
    if (!this.hold) return
    this.off *= 0.94
    const was = this.f
    this.f = Math.acos(clamp((-HALF - (y - this.off)) / HALF, -1, 1)) / Math.PI
    if (Math.floor(this.f * 7) !== Math.floor(was * 7)) S.paper(0.25, this.e.pan(this))
  }
  up() { if (!this.hold) return; this.hold = false; this.to = this.f > 0.42 ? 1 : 0 }
  key(k: string, down: boolean) { if (k !== 'Enter' && k !== ' ' && k !== 'ArrowDown' && k !== 'ArrowUp') return false; if (down) { this.to = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? 0 : this.to ? 0 : 1; S.paper(0.5, this.e.pan(this)) } return true }
  private compose() {
    const l = this.e.lore(), W = PW - 34, L = this.e.L
    const head = [...wrap(l.at[L], W, K), ...wrap(GOSSIP.who[L], W, K)]
    let acts: string[] = []
    for (let i = l.lines.length - 1; i >= 0; i--) { const q = wrap(l.lines[i], W, K); if (head.length + acts.length + q.length > ROWS) break; acts = [...q, ...acts] }
    if (!l.lines.length) acts = wrap(GOSSIP.none[L], W, K)
    const rows = [...head, ...acts], same = rows.filter((r, i) => r === this.rows[i]).length
    this.known = l.lines.length
    const done = this.part >= 1
    this.rows = rows
    this.part = done && same ? same / rows.length : 0
    if (this.where !== 'shelf') this.e.tell(rows.join(' '))
  }
  tick(dt: number) {
    if (!this.hold && this.f !== this.to) {
      const was = this.f
      this.f = this.to > this.f ? Math.min(1, this.f + dt * 3.2) : Math.max(0, this.f - dt * 3.2)
      if (this.f === 1 && was < 1) { S.crease(this.e.pan(this)); this.e.log('letter'); this.part = 0; this.rows = []; this.compose(); this.e.reveal(this) }
      if (this.f === 0) { this.rows = []; this.part = 0; this.known = -1 }
    }
    if (this.f === 1) {
      if (this.e.lore().lines.length !== this.known) this.compose()
      if (this.part < 1) { const was = this.part; this.part = Math.min(1, this.part + (dt * 1.5) / Math.max(1, this.rows.length)); if (this.e.calm) this.part = 1; if (Math.floor(this.part * this.rows.length * 9) !== Math.floor(was * this.rows.length * 9)) S.nib(this.e.pan(this)) }
    }
  }
  shadow(g: G, a = 0.42) {
    const top = this.f < 0.5 ? this.edge() : -HALF
    g.save(); g.fillStyle = `rgba(18,20,16,${a * 0.3})`
    for (const q of [2, 9, 16]) { rr(g, -PW / 2 + q * 0.7, top + q, PW + q * 0.4, -top + q * 0.3, 4); g.fill() }
    g.restore()
  }
  private inside(g: G, top: boolean) {
    // laid paper, engraved head
    fill(g, lin(g, -PW / 2, -HALF * 2, PW / 2, 0, [0, '#fbf6e6'], [1, '#eee3c6']))
    g.save(); g.clip()
    for (let y = -HALF * 2 + 6; y < 0; y += 5) { g.fillStyle = 'rgba(140,116,70,.05)'; g.fillRect(-PW / 2, y, PW, 1.4) }
    if (top) {
      const t = GOSSIP.head[this.e.L], i = t.indexOf(' Bertrand')
      if (this.where === 'shelf') { far(g, t.slice(0, i), 0, -HALF * 2 + 44, 0.95, '#6d1f2a', true); far(g, 'Bertrand Bartleby', 0, -HALF * 2 + 84, 1.62, '#6d1f2a', true) } else { hand(g, t.slice(0, i), 0, -HALF * 2 + 44, 0.95, { align: 'center', ink: '#6d1f2a', w: 1.3, seed: 4 }); hand(g, 'Bertrand Bartleby', 0, -HALF * 2 + 84, 1.62, { align: 'center', ink: '#6d1f2a', w: 1.35, seed: 9 }) }
      g.beginPath(); g.moveTo(-104, -HALF * 2 + 104); g.quadraticCurveTo(-52, -HALF * 2 + 97, -9, -HALF * 2 + 104); g.moveTo(104, -HALF * 2 + 104); g.quadraticCurveTo(52, -HALF * 2 + 97, 9, -HALF * 2 + 104); line(g, '#6d1f2a', 1.5); poly(g, 0, -HALF * 2 + 98, 5, -HALF * 2 + 104, 0, -HALF * 2 + 110, -5, -HALF * 2 + 104); fill(g, '#6d1f2a')
    }
    g.strokeStyle = 'rgba(94,70,60,.3)'; g.lineWidth = 1.2; for (let y = -HALF * 2 + 146; y < -30; y += 32) { g.beginPath(); g.moveTo(-PW / 2 + 22, y); g.lineTo(PW / 2 - 22, y); g.stroke() }
    if (!top && this.where !== 'shelf') { g.fillStyle = 'rgba(109,31,42,.85)'; g.font = '500 18px "Sofia Sans", sans-serif'; g.textAlign = 'center'; g.fillText('412 Missionary Street, London', 0, -12) }
    g.restore()
  }
  draw(g: G) {
    const c = Math.cos(this.f * Math.PI)
    // lower half
    rr(g, -PW / 2, -HALF, PW, HALF, [0, 0, 3, 3]); this.inside(g, false); line(g, 'rgba(90,70,40,.35)', 1.2)
    if (this.f < 0.5) {
      g.save(); g.translate(0, -HALF); g.scale(1, Math.max(0.001, c)); g.translate(0, HALF)
      // the corner that asks to be pulled
      g.beginPath(); g.moveTo(-PW / 2, -HALF); g.lineTo(-PW / 2, -HALF * 2); g.lineTo(PW / 2 - 40, -HALF * 2); g.lineTo(PW / 2, -HALF * 2 + 40); g.lineTo(PW / 2, -HALF); g.closePath(); this.inside(g, true); line(g, 'rgba(90,70,40,.35)', 1.2)
      g.beginPath(); g.moveTo(PW / 2 - 40, -HALF * 2); g.quadraticCurveTo(PW / 2 - 34, -HALF * 2 + 30, PW / 2 - 42, -HALF * 2 + 44); g.quadraticCurveTo(PW / 2 - 20, -HALF * 2 + 33, PW / 2, -HALF * 2 + 40); g.closePath(); fill(g, lin(g, PW / 2 - 42, -HALF * 2 + 44, PW / 2 - 14, -HALF * 2 + 16, [0, '#fffdf4'], [0.6, '#e2d4b0'], [1, '#c9b88f'])); line(g, 'rgba(90,70,40,.4)', 1.2)
      g.beginPath(); g.rect(-PW / 2, -HALF * 2, PW, HALF); fill(g, `rgba(40,30,20,${this.f * 0.34})`)
      g.restore()
      if (this.f > 0) { g.fillStyle = `rgba(40,30,20,${this.f * 0.4})`; g.fillRect(-PW / 2, -HALF, PW, HALF) }
    } else {
      const k = -c
      g.save(); g.translate(0, -HALF); g.scale(1, Math.max(0.001, k)); g.translate(0, HALF)
      rr(g, -PW / 2, -HALF, PW, HALF, [2, 2, 3, 3]); fill(g, lin(g, -PW / 2, -HALF, PW / 2, 0, [0, '#fffaec'], [0.5, '#f5ecd3'], [1, '#e6d9b8'])); line(g, 'rgba(90,70,40,.45)', 1.3)
      g.fillStyle = lin(g, 0, -HALF, 0, -HALF + 16, [0, 'rgba(80,58,26,.26)'], [0.3, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']); g.fillRect(-PW / 2, -HALF, PW, 16)
      if (this.f < 1) { g.fillStyle = `rgba(40,30,20,${(1 - this.f) * 0.5})`; g.fillRect(-PW / 2, -HALF, PW, HALF) }
      const n = this.rows.length
      this.rows.forEach((r, i) => this.where === 'shelf' ? this.part * n > i && far(g, r, -PW / 2 + 16, -HALF + 27 + i * ROWH, K, '#2b2440') : hand(g, r, -PW / 2 + 16, -HALF + 27 + i * ROWH, K, { ink: '#2b2440', w: 1.5, seed: 3 + i, part: clamp(this.part * n - i) }))
      // the edge to pull back up
      if (this.f === 1) { g.beginPath(); g.moveTo(PW / 2 - 34, 0); g.quadraticCurveTo(PW / 2 - 26, -20, PW / 2 - 36, -34); g.quadraticCurveTo(PW / 2 - 16, -28, PW / 2, -34); g.lineTo(PW / 2, 0); g.closePath(); g.save(); g.globalAlpha = 0.55; fill(g, lin(g, PW / 2 - 36, -34, PW / 2, 0, [0, '#fffdf4'], [1, '#cdbb90'])); g.restore() }
      g.restore()
    }
  }
}

// ------------------------------------------------------------------ notebook
const NW = 324, NH = 420, PT = -NH + 46
interface Ink { s: number[][]; }
export class Notebook extends Thing {
  id = 'notebook' as const
  w = NW + 16; h = NH
  wide = true
  flat = true
  grip: [number, number] = [160, -40]
  foot: [number, number] = [150, 16]
  private ink: Ink[] = []
  private cur: number[][] | null = null
  private t0 = 0
  private idle = 0
  private rows: string[] = []
  private part = 0
  private typed = ''
  private flip = 0
  private old: { ink: Ink[]; rows: string[]; typed: string } | null = null
  private used = new Set<string>()
  private pages = 0
  zone(x: number, y: number): Zone { return Math.abs(x) < NW / 2 - 6 && y > PT && y < -8 ? 'use' : 'carry' }
  pose(x: number, y: number): Pose { return this.zone(x, y) === 'use' ? 'pinch' : 'open' }
  pen(x: number, y: number) { return this.zone(x, y) === 'use' }
  private fresh() {
    if (!this.rows.length) return
    this.old = { ink: this.ink, rows: this.rows, typed: this.typed }
    this.ink = []; this.rows = []; this.typed = ''; this.part = 0; this.flip = 0.001; this.pages++
    S.page(this.e.pan(this))
  }
  down(x: number, y: number) { this.fresh(); if (!this.ink.length) this.t0 = this.e.t; this.cur = [[x, y]]; this.ink.push({ s: this.cur }); this.idle = 0 }
  move(x: number, y: number) {
    if (!this.cur) return
    const [a, b] = this.cur[this.cur.length - 1], X = clamp(x, -NW / 2 + 8, NW / 2 - 8), Y = clamp(y, PT + 6, -12), d = Math.hypot(X - a, Y - b)
    if (d < 1.6) return
    this.cur.push([X, Y]); this.idle = 0
    if (rnd(this.cur.length) > 0.62) S.scratch(clamp(d / 14, 0.2, 1), this.e.pan(this))
  }
  up() { this.cur = null; this.idle = 0 }
  key(k: string, down: boolean) {
    if (k === 'Enter') { if (down && this.typed.trim()) this.review(); return !!this.typed.trim() }
    if (k === 'Backspace') { if (down) this.typed = this.typed.slice(0, -1); return true }
    if (k.length !== 1) return false
    if (!down) return true
    this.fresh()
    if (this.typed.length < 92) { this.typed += k; S.scratch(0.5, this.e.pan(this)) }
    return true
  }
  private one(kind: string, o: Record<string, string | number> = {}): string {
    const list = CRIT[kind], L = this.e.L
    const i = Math.max(0, list.findIndex((_, n) => !this.used.has(kind + n)))
    if (list.every((_, n) => this.used.has(kind + n))) list.forEach((_, n) => this.used.delete(kind + n))
    this.used.add(kind + i)
    return list[i][L].replace(/\{(\w)\}/g, (_, k: string) => String(o[k] ?? ''))
  }
  private judge(): string {
    const L = this.e.L, t = this.typed.trim()
    if (t) {
      const m = /^(\d{1,4})\s*([+\-*x×])\s*(\d{1,4})\s*=\s*(-?\d{1,8})$/.exec(t)
      if (m) { const a = +m[1], b = +m[3], r = m[2] === '+' ? a + b : m[2] === '-' ? a - b : a * b; return r === +m[4] ? this.one('sumok') : this.one('sum', { a: r }) }
      if (t.endsWith('?')) return this.one('ask')
      const all = t.split(/\s+/).map((k) => k.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean)
      // it quotes back the longest word, cut where the page would end
      const w = (all.sort((a, b) => b.length - a.length)[0] ?? t).slice(0, 18)
      return all.length < 2 ? this.one('word', { w }) : this.one('words', { n: all.length, w })
    }
    const S0 = this.ink.map((q) => q.s), len = S0.reduce((n, s) => n + s.reduce((m, p, i) => m + (i ? Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0), 0)
    const xs = S0.flat().map((p) => p[0]), ys = S0.flat().map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), sz = Math.max(w, h), n = S0.length, sec = Math.max(1, Math.round(this.e.t - this.idle - this.t0))
    if (len < 10) return this.one('dot')
    const word = n < 16 ? read(S0 as Stroke[], Object.keys(READ[L])) : null
    if (word) return READ[L][word]
    const f = S0[0], a = f[0], b = f[f.length - 1], gap = Math.hypot(a[0] - b[0], a[1] - b[1])
    if (n === 1 && gap > len * 0.93) return this.one('line')
    if (n === 1 && gap < sz * 0.3 && len < sz * 4.2) return this.one('zero')
    if (len > sz * 13) return this.one('mess')
    if (sz < 46) return this.one('tiny')
    if (sz > 250) return this.one('huge')
    if (n > 11) return this.one('many', { n })
    if (sec > 14 && !this.used.has('slow0')) return this.one('slow', { n: sec })
    if (sec < 4 && !this.used.has('fast0')) return this.one('fast', { n: sec })
    return this.one('few')
  }
  private review() {
    const t = this.judge()
    this.rows = wrap(t, NW - 70, 1); this.part = 0
    this.e.tell(t); this.e.log('notebook')
  }
  tick(dt: number) {
    if (this.flip) { this.flip = Math.min(1, this.flip + dt * 2.6); if (this.flip >= 1) { this.flip = 0; this.old = null } }
    if (this.ink.length && !this.cur && !this.rows.length) { this.idle += dt; if (this.idle > 1.25) this.review() }
    if (this.rows.length && this.part < 1) {
      const was = this.part, n = this.rows.join('').length
      this.part = this.e.calm ? 1 : Math.min(1, this.part + (dt * 24) / n)
      if (Math.floor(this.part * n * 0.6) !== Math.floor(was * n * 0.6)) S.nib(this.e.pan(this))
      if (this.part >= 1) this.e.reveal(this)
    }
  }
  shadow(g: G, a = 0.42) { g.save(); g.fillStyle = `rgba(18,20,16,${a * 0.34})`; for (const q of [4, 12, 20]) { rr(g, -NW / 2 - 6 + q * 0.7, -NH + q, NW + 14 + q * 0.4, NH + q * 0.2, 10); g.fill() } g.restore() }
  private leaf(g: G, ink: Ink[], rows: string[], typed: string, part: number) {
    rr(g, -NW / 2, -NH + 22, NW, NH - 30, [2, 2, 8, 8]); fill(g, lin(g, -NW / 2, -NH, NW / 2, 0, [0, '#fdfbf0'], [1, '#efe8d2'])); line(g, 'rgba(70,60,50,.4)', 1.2)
    g.save(); g.clip()
    g.strokeStyle = 'rgba(70,120,170,.32)'; g.lineWidth = 1.1; for (let y = PT + 40; y < -14; y += 30) { g.beginPath(); g.moveTo(-NW / 2, y); g.lineTo(NW / 2, y); g.stroke() }
    g.strokeStyle = 'rgba(206,74,74,.4)'; g.beginPath(); g.moveTo(-NW / 2 + 26, -NH); g.lineTo(-NW / 2 + 26, 0); g.stroke()
    if (typed) wrap(typed, NW - 60, 1.05).forEach((r, i) => this.where === 'shelf' ? far(g, r, -NW / 2 + 34, PT + 36 + i * 30, 1.05, '#1f3a8a') : hand(g, r, -NW / 2 + 34, PT + 36 + i * 30, 1.05, { ink: '#1f3a8a', w: 1.7, seed: 11 + i }))
    g.lineCap = g.lineJoin = 'round'
    for (const { s } of ink) { g.beginPath(); if (s.length === 1) { g.arc(s[0][0], s[0][1], 2, 0, 7); fill(g, '#1f3a8a'); continue } s.forEach(([X, Y], i) => { if (!i) g.moveTo(X, Y); else { const p = s[i - 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + X) / 2, (p[1] + Y) / 2) } }); g.lineTo(s[s.length - 1][0], s[s.length - 1][1]); line(g, '#1f3a8a', 3) }
    if (rows.length) {
      const y0 = -26 - (rows.length - 1) * 28, n = rows.join('').length
      // a slip of clean paper under the red ink, so it can be read over a drawing
      g.save(); g.filter = 'none'; g.fillStyle = 'rgba(250,246,232,.9)'; g.fillRect(-NW / 2, y0 - 31, NW, rows.length * 28 + 30); g.fillStyle = 'rgba(196,40,40,.8)'; g.fillRect(-NW / 2 + 34, y0 - 30, Math.min(1, part * 6) * 120, 2); g.restore()
      let q = part * n
      rows.forEach((r, i) => { if (this.where === 'shelf') return far(g, r, -NW / 2 + 34, y0 + i * 28, 1, '#c0272d'); hand(g, r, -NW / 2 + 34, y0 + i * 28, 1, { ink: '#c0272d', w: 1.7, seed: 31 + i, part: clamp(q / r.length) }); q -= r.length })
    }
    g.restore()
  }
  draw(g: G) {
    // marbled cover
    rr(g, -NW / 2 - 9, -NH + 12, NW + 18, NH - 12, 9); fill(g, '#1f2226'); line(g, '#0c0d0f', 2)
    g.save(); g.clip(); for (let i = 0; i < 90; i++) { const e = i % 4, a = rnd(i) * (e < 2 ? NW : NH), X = e === 0 || e === 1 ? -NW / 2 + a : e === 2 ? -NW / 2 - 6 : NW / 2 + 5, Y = e === 0 ? -NH + 16 : e === 1 ? -3 : -NH + a; g.beginPath(); g.ellipse(X, Y, 4 + rnd(i + 3) * 7, 2 + rnd(i + 5) * 3, rnd(i) * 3, 0, 7); fill(g, 'rgba(236,240,240,.8)') } g.restore()
    rr(g, -NW / 2 + 3, -NH + 26, NW, NH - 30, [2, 2, 8, 8]); fill(g, '#d9d0b6')
    this.leaf(g, this.ink, this.rows, this.typed, this.part)
    if (this.flip && this.old) { const k = ease(this.flip); g.save(); g.translate(0, -NH + 22); g.scale(1, Math.max(0.01, Math.cos(k * Math.PI * 0.5))); g.translate(0, NH - 22); this.leaf(g, this.old.ink, this.old.rows, this.old.typed, 1); g.fillStyle = `rgba(30,24,18,${k * 0.4})`; g.fillRect(-NW / 2, -NH + 22, NW, NH - 30); g.restore() }
    // spiral
    for (let i = 0; i < 15; i++) { const X = -NW / 2 + 22 + i * 20; g.beginPath(); g.arc(X, -NH + 32, 3.6, 0, 7); fill(g, '#2b2620'); g.beginPath(); g.moveTo(X, -NH + 32); g.bezierCurveTo(X - 9, -NH + 26, X - 8, -NH - 2, X + 1, -NH + 1); g.bezierCurveTo(X + 7, -NH + 4, X + 5, -NH + 14, X + 3, -NH + 20); line(g, '#3b4144', 5); g.beginPath(); g.moveTo(X, -NH + 32); g.bezierCurveTo(X - 9, -NH + 26, X - 8, -NH - 2, X + 1, -NH + 1); g.bezierCurveTo(X + 7, -NH + 4, X + 5, -NH + 14, X + 3, -NH + 20); line(g, '#dfe5e4', 2.6) }
  }
  /** A ballpoint, its tip at (0, 0). */
  static ballpoint(g: G) {
    g.save(); g.rotate(0.42)
    poly(g, -1.4, 0, 1.4, 0, 6, -20, -6, -20); fill(g, lin(g, -6, 0, 6, 0, [0, '#fff3c4'], [0.5, '#d8ab46'], [1, '#7a5718']))
    rr(g, -6.5, -122, 13, 104, 4); fill(g, lin(g, -7, 0, 7, 0, [0, '#5b8fd6'], [0.3, '#b7d4f7'], [0.45, '#2f62b0'], [1, '#13305f'])); line(g, '#0c2145', 1.4)
    rr(g, -5, -132, 10, 12, 3); fill(g, '#143363'); g.fillStyle = '#e8eef6'; g.fillRect(4, -118, 3, 38)
    g.restore()
  }
}
