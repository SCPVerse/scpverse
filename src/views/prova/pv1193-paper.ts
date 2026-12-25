// SCP-1193: the paper on the wall. A drawing that starts as somebody's hand and gains an elbow every four kilometres.
// The line is the one the visitor drew: on Thursday the tracing paper follows that same line, wobble by wobble.
import type { Lang } from '../../i18n'
import { blob, clamp, ease, FLAT, HAND, lerp, PW, rnd, type G, type Lay } from './pv1193-paint'
import { INK } from './pv1193-words'

/** Wrist, five elbows, and where the pencil gives up. */
const N: [number, number][] = [[168, 116], [116, 300], [226, 490], [114, 680], [228, 870], [118, 1060], [196, 1236]]
export const ELBOW = (i: number) => N[i]
export const FULL = 1290
/** Where somebody drew a straight line. */
export const CUT = 1114
const M = 24
/** Stretches 1 to 4 belong to the visitor. */
export const OWN = 4
const wob = (i: number, k: number) => Math.sin(k * 0.55 + i * 2.1) * 2.6 + Math.sin(k * 1.3 + i) * 1.1
const plainArm = (i: number) => Array.from({ length: M + 1 }, (_, k) => wob(i, k) * Math.min(1, k / 3, (M - k) / 3))

export interface Vellum { on: boolean; x: number; y: number; set: boolean; glow: number }
export class Paper {
  wl: number
  len: number
  /** Side steps of the visitor's hand, 25 for each stretch. */
  own: number[][] = []
  /** The stretch being drawn (1 to 4) and how far along; 0 when nobody is drawing. */
  seg = 0
  t = 0
  tail = 0
  notes = 0
  tip: [number, number] | null = null
  vel: Vellum = { on: false, x: 0, y: 0, set: false, glow: 0 }
  /** 0 whole … 1 the lower part is off. */
  tear = 0
  gone = 0
  /** -1 there is no clip, 0 it lies on the floor beside the paper, 1 it holds the corner. */
  clip = -1
  dirty = true
  constructor(public l: Lay, public L: Lang) {
    this.wl = l.fy - l.paper.y
    this.len = this.wl
  }
  /** Paper to room. */
  at(x: number, p: number): [number, number] { return [this.l.paper.x + x, p <= this.wl ? this.l.paper.y + p : this.l.fy + (p - this.wl) * FLAT] }
  /** Room to paper. */
  from(x: number, y: number): [number, number] { return [x - this.l.paper.x, y <= this.l.fy ? y - this.l.paper.y : this.wl + (y - this.l.fy) / FLAT] }
  done() { return this.own.length }
  fill() { while (this.own.length < OWN) this.own.push(plainArm(this.own.length + 1)); this.len = FULL; this.tail = 1; this.notes = 5 }

  point(i: number, t: number, o: number): [number, number] {
    const [ax, ay] = N[i], [bx, by] = N[i + 1], d = Math.hypot(bx - ax, by - ay)
    return [lerp(ax, bx, t) + ((by - ay) / d) * o, lerp(ay, by, t) - ((bx - ax) / d) * o]
  }
  begin(i: number) { this.seg = i; this.t = 0; this.cur = [0]; this.tip = [...N[i]] }
  private cur: number[] = [0]
  private lat = 0
  /** The pencil is asked to be at x, p. Returns how far it went, 0 to 1 of the stretch. */
  drawTo(x: number, p: number): number {
    const i = this.seg
    if (!i) return 0
    const [ax, ay] = N[i], [bx, by] = N[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, d = Math.sqrt(L2)
    const t = clamp(((x - ax) * dx + (p - ay) * dy) / L2), raw = ((x - ax) * dy - (p - ay) * dx) / d
    // the hand is free near the line and gently brought back further out
    const o = Math.sign(raw) * (Math.abs(raw) < 18 ? Math.abs(raw) : 18 + (Math.abs(raw) - 18) * 0.16)
    return this.go(t, clamp(o, -30, 30))
  }
  go(t: number, o: number): number {
    const from = this.t
    const k0 = Math.floor(from * M), ends = (u: number) => Math.min(1, u / 0.1, (1 - u) / 0.12)
    if (t > from) {
      const k1 = Math.floor(t * M)
      for (let k = k0 + 1; k <= k1; k++) this.cur[k] = lerp(this.lat, o, (k / M - from) / (t - from || 1)) * ends(k / M)
      this.t = t
    }
    this.lat = o
    this.tip = this.point(this.seg, this.t, o * ends(this.t))
    return Math.max(0, this.t - from)
  }
  /** Close enough to the elbow: the stretch is his now. */
  finish() {
    while (this.cur.length <= M) this.cur.push(0)
    this.cur[M] = 0
    this.own[this.seg - 1] = this.cur.map((v) => Math.round((v || 0) * 10) / 10)
    this.seg = 0; this.t = 0; this.tip = null
  }

  /** The middle of the arm as far as it is known. */
  private spine(all: boolean): number[][] {
    const out: number[][] = []
    const add = (i: number, o: number[], t = 1) => { for (let k = i ? 1 : 0; k <= M; k++) { if (k / M > t) break; out.push(this.point(i, k / M, o[k] ?? 0)) } }
    add(0, plainArm(0))
    this.own.forEach((o, i) => o && add(i + 1, o))
    if (this.seg && !all) { add(this.seg, this.cur, this.t); if (this.tip) out.push(this.tip) }
    if (this.own.length === OWN && this.tail > 0) add(5, plainArm(5), this.tail)
    // a pencil rounds its corners
    for (let r = 0; r < 2; r++) for (let i = 1; i < out.length - 1; i++) out[i] = [(out[i - 1][0] + out[i][0] * 2 + out[i + 1][0]) / 4, (out[i - 1][1] + out[i][1] * 2 + out[i + 1][1]) / 4]
    return out
  }
  private sides(s: number[][]): [number[][], number[][]] {
    const a: number[][] = [], b: number[][] = []
    s.forEach(([x, y], i) => {
      const p = s[Math.max(0, i - 2)], q = s[Math.min(s.length - 1, i + 2)], dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1, u = (i % M) / M
      // a forearm swells and narrows; a bent elbow has a point on the outside
      const w = 17.5 + 8.5 * Math.sin(Math.PI * u ** 0.8) ** 1.2, near = i > 6 ? Math.max(0, 1 - Math.min(i % M, M - (i % M)) / 2.6) : 0, side = Math.floor((i + M / 2) / M) % 2 ? 1 : -1
      const wa = w + (side < 0 ? near * 9 : near * 1), wb = w + (side > 0 ? near * 9 : near * 1)
      a.push([x + (dy / n) * wa, y - (dx / n) * wa]); b.push([x - (dy / n) * wb, y + (dx / n) * wb])
    })
    return [a, b]
  }

  draw(g: G, day: { sunK: number }) {
    const { l } = this, wx = l.paper.x, wy = l.paper.y
    const pass = (floor: boolean) => {
      g.save()
      if (floor) { g.translate(wx, l.fy); g.scale(1, FLAT); g.translate(0, -this.wl); g.beginPath(); g.rect(-300, this.wl, PW + 600, 2000); g.clip() }
      else { g.translate(wx, wy); g.beginPath(); g.rect(-300, -400, PW + 600, 400 + this.wl); g.clip() }
      this.sheet(g, floor)
      g.restore()
    }
    // its shadow, then the sheet
    g.fillStyle = 'rgba(50,26,50,0.2)'; g.fillRect(wx + 9, wy + 8, PW, Math.min(this.len, this.wl) - 8)
    pass(false)
    if (this.len > this.wl) pass(true)
    // the fold where wall meets floor
    if (this.len > this.wl + 4) { const q = g.createLinearGradient(0, l.fy - 26, 0, l.fy + 26); q.addColorStop(0, 'rgba(60,30,50,0)'); q.addColorStop(0.5, 'rgba(60,30,50,0.24)'); q.addColorStop(1, 'rgba(60,30,50,0)'); g.fillStyle = q; g.fillRect(wx, l.fy - 26, PW, 52) }
    if (this.tear <= 0) { const f = this.len > this.wl + 2; this.roll(g, ...this.at(0, this.len), f, f ? 25 : 30) }
    // rail and clips at the top
    g.fillStyle = 'rgba(50,26,50,0.24)'; g.fillRect(wx - 18, wy - 8, PW + 42, 20)
    g.fillStyle = '#24474f'; g.fillRect(wx - 20, wy - 16, PW + 40, 19); g.fillStyle = '#5e8a8c'; g.fillRect(wx - 20, wy - 16, PW + 40, 4)
    for (const a of [44, PW - 44]) { g.fillStyle = '#d6d5c8'; g.beginPath(); g.arc(wx + a, wy - 6, 5, 0, 7); g.fill(); g.fillStyle = '#7d8a92'; g.beginPath(); g.arc(wx + a + 1, wy - 5, 2.4, 0, 7); g.fill() }
    void day
  }
  private roll(g: G, x: number, y: number, floor: boolean, h: number) {
    if (floor) { g.fillStyle = 'rgba(24,14,36,0.34)'; g.fillRect(x - 6, y - 2, PW + 22, h + 11) }
    const q = g.createLinearGradient(0, y - 6, 0, y + h); q.addColorStop(0, '#cdbd9d'); q.addColorStop(0.3, '#fffaf0'); q.addColorStop(0.65, '#e9dcc2'); q.addColorStop(1, '#a18d72')
    g.fillStyle = q; g.beginPath(); g.roundRect(x - 5, y - 5, PW + 10, h, 8); g.fill()
    for (const a of [x - 5, x + PW + 5]) { g.fillStyle = '#c9b592'; g.beginPath(); g.ellipse(a, y - 5 + h / 2, 5, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = '#7d694f'; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.ellipse(a, y - 5 + h / 2, 2, h / 4, 0, 0, 7); g.stroke() }
  }

  /** The torn edge, the same every time. */
  private edge(): number[][] { return Array.from({ length: 35 }, (_, i) => [i * 10, CUT + (i ? (rnd(i + 210) - 0.5) * 9 + Math.sin(i * 0.5) * 3 : 0)]) }
  private sheet(g: G, floor: boolean) {
    const k = this.tear
    if (k <= 0) return this.face(g, floor)
    const e = this.edge(), X = PW * (1 - k)
    g.save(); g.beginPath(); g.moveTo(-60, -100); g.lineTo(PW + 60, -100); g.lineTo(PW + 60, CUT); for (let i = e.length - 1; i >= 0; i--) g.lineTo(e[i][0], e[i][1]); g.lineTo(-60, CUT); g.closePath(); g.clip()
    this.face(g, floor); g.restore()
    if (floor) {
      if (k >= 1 && this.gone >= 1) return
      g.save()
      g.translate(X + this.gone * 90, CUT + this.gone * 260); g.rotate(k * 0.24 + this.gone * 0.5); g.translate(-X, -CUT); g.globalAlpha = 1 - ease(this.gone)
      g.beginPath(); e.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(PW + 60, CUT); g.lineTo(PW + 60, FULL + 80); g.lineTo(-60, FULL + 80); g.lineTo(-60, CUT); g.closePath(); g.clip()
      this.face(g, floor); this.roll(g, 0, FULL, true, 31)
      g.restore()
      g.strokeStyle = '#fffdf6'; g.lineWidth = 3; g.beginPath(); let on = false; for (const [x, y] of e) if (x >= X) { on ? g.lineTo(x, y - 1) : g.moveTo(x, y - 1); on = true } g.stroke()
    }
  }

  private face(g: G, floor: boolean) {
    const end = this.len, L = this.L
    g.fillStyle = floor ? '#efe4cd' : '#f8efdc'; g.fillRect(0, 0, PW, end)
    // brown paper, faint squares, and the light on it
    g.strokeStyle = 'rgba(79,140,150,0.17)'; g.lineWidth = 1; g.beginPath()
    for (let x = 20; x < PW; x += 20) { g.moveTo(x, 0); g.lineTo(x, end) } for (let y = 20; y < end; y += 20) { g.moveTo(0, y); g.lineTo(PW, y) } g.stroke()
    const q = g.createLinearGradient(0, 0, PW, 0); q.addColorStop(0, 'rgba(90,50,60,0.16)'); q.addColorStop(0.1, 'rgba(90,50,60,0)'); q.addColorStop(0.86, 'rgba(90,50,60,0)'); q.addColorStop(1, 'rgba(90,50,60,0.12)'); g.fillStyle = q; g.fillRect(0, 0, PW, end)
    blob(g, 250, 420, 60, 40, '150,100,60', 0.07)
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'
    this.fingers(g, 'rgba(58,54,72,0.82)', 2.6)
    const s = this.spine(false), [a, b] = this.sides(s)
    this.arm(g, s, a, b, 'pencil')
    g.fillStyle = '#4a4660'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'
    text(g, INK.hand[L], 262, 66, 80, 19)
    g.save(); g.fillStyle = '#7c5a4c'; text(g, INK.mine[L], 14, 356, 104, 14.5); g.restore()
    const n = [INK.n1, INK.n2, INK.n3, INK.n4, INK.n5], put: [number, number, number][] = [[196, 346, 138], [14, 540, 124], [198, 730, 130], [14, 924, 124], [230, 1172, 106]]
    for (let i = 0; i < Math.min(this.notes, 5); i++) text(g, n[i][L], ...put[i], 17.5)
    // where the needles are, and the elbows, counted
    for (const [km, p, side] of [['2 km', 208, 1], ['7 km', 442, 0], ['11 km', 632, 1]] as const) { g.fillStyle = '#c4452b'; g.font = "800 16px 'Archivo', sans-serif"; g.textAlign = side ? 'right' : 'left'; g.fillText(km, side ? PW - 10 : 10, p - 5); g.fillRect(side ? PW - 48 : 0, p, 48, 2.6) }
    const known = 1 + this.own.length
    for (let i = 1; i <= Math.min(known, 5); i++) { const [x, y] = N[i], o = i % 2 ? x - 54 : x + 54; g.strokeStyle = '#4a4660'; g.lineWidth = 2; g.beginPath(); g.arc(o, y, 14, 0.4, 6.5); g.stroke(); g.fillStyle = '#4a4660'; g.font = `700 18px ${HAND}`; g.textAlign = 'center'; g.fillText(String(i), o, y + 6) }
    if (this.seg) { const [x, y] = N[this.seg + 1]; g.strokeStyle = '#c4452b'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke(); g.setLineDash([2, 13]); g.strokeStyle = 'rgba(74,70,96,0.4)'; g.beginPath(); g.moveTo(...(this.tip ?? N[this.seg])); g.lineTo(x, y); g.stroke(); g.setLineDash([]) }
    g.restore()
    if (this.clip >= 0) { g.save(); g.translate(lerp(-70, 50, ease(this.clip)), FULL - 12); g.rotate(Math.PI * (1 - ease(this.clip)) * 0.4 + Math.PI); bulldog(g); g.restore() }
    if (this.vel.on) this.vellum(g, floor)
  }
  private fingers(g: G, ink: string, w: number) {
    g.strokeStyle = ink; g.lineWidth = w; g.beginPath()
    g.moveTo(147, 124); g.bezierCurveTo(138, 104, 132, 96, 118, 84); g.bezierCurveTo(108, 74, 118, 66, 128, 74); g.lineTo(140, 84)
    g.bezierCurveTo(136, 62, 134, 48, 134, 38); g.bezierCurveTo(135, 28, 146, 28, 148, 38); g.lineTo(153, 66)
    g.bezierCurveTo(153, 48, 154, 36, 156, 26); g.bezierCurveTo(159, 17, 169, 18, 170, 28); g.lineTo(170, 64)
    g.bezierCurveTo(173, 48, 176, 38, 179, 31); g.bezierCurveTo(184, 23, 193, 27, 192, 37); g.lineTo(186, 70)
    g.bezierCurveTo(191, 58, 196, 50, 200, 46); g.bezierCurveTo(207, 41, 214, 47, 211, 56); g.bezierCurveTo(204, 76, 196, 92, 193, 122)
    g.stroke()
    g.lineWidth = w * 0.55; g.beginPath(); g.moveTo(146, 92); g.quadraticCurveTo(164, 100, 184, 88); g.moveTo(150, 104); g.quadraticCurveTo(160, 112, 156, 122); g.stroke()
    // the bars above it
    g.lineWidth = w * 0.7; g.beginPath(); for (let x = 96; x < 246; x += 14) { g.moveTo(x, 12); g.lineTo(x + 9, 5) } g.moveTo(90, 12); g.lineTo(250, 12); g.stroke()
  }
  private arm(g: G, s: number[][], a: number[][], b: number[][], how: 'pencil' | 'ink') {
    const run = (p: number[][], ox = 0, oy = 0) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + ox, y + oy) : g.moveTo(x + ox, y + oy))); g.stroke() }
    if (how === 'ink') { g.strokeStyle = 'rgba(30,70,190,0.92)'; g.lineWidth = 2.3; run(a); run(b); g.setLineDash([16, 6, 2, 6]); g.lineWidth = 1.9; run(s); g.setLineDash([]); return }
    // shaded side
    g.strokeStyle = 'rgba(74,70,96,0.16)'; g.lineWidth = 1.6; g.beginPath(); for (let i = 1; i < b.length; i += 1) { const [x, y] = b[i], [u, v] = s[i]; g.moveTo(x, y); g.lineTo(lerp(x, u, 0.55), lerp(y, v, 0.55) - 5) } g.stroke()
    g.strokeStyle = 'rgba(58,54,72,0.82)'; g.lineWidth = 2.5; run(a); run(b)
    g.strokeStyle = 'rgba(58,54,72,0.28)'; g.lineWidth = 1.5; run(a, 1.8, 2.2); run(b, -1.4, 1.8)
    g.strokeStyle = 'rgba(58,54,72,0.34)'; g.lineWidth = 1.7; run(s)
    this.creases(g, s, 'rgba(58,54,72,0.6)')
  }
  /** Two folds of skin on the inside of every elbow, and a small knob on the outside. */
  private creases(g: G, s: number[][], ink: string) {
    g.strokeStyle = ink; g.lineWidth = 1.7; g.beginPath()
    for (let e = 1; e * M < s.length - 4; e++) { const [x, y] = s[e * M], o = e % 2 ? 1 : -1; for (const d of [-6, 5]) { g.moveTo(x + o * 21, y + d * 0.4); g.quadraticCurveTo(x + o * 8, y + d, x + o * 1, y + d * 2.4) } g.moveTo(x - o * 21, y - 7); g.quadraticCurveTo(x - o * 13, y, x - o * 21, y + 8) }
    g.stroke()
  }
  private vellum(g: G, floor: boolean) {
    const v = this.vel
    g.save(); g.translate(v.x, v.y); g.translate(PW / 2, 0); g.rotate(v.x * 0.0007); g.translate(-PW / 2, 0)
    if (!v.set) { g.fillStyle = 'rgba(40,24,60,0.13)'; g.fillRect(7, 8, PW, FULL - 6) }
    g.fillStyle = v.set ? 'rgba(222,236,240,0.3)' : 'rgba(222,236,240,0.46)'; g.fillRect(0, -6, PW, FULL - 2)
    g.strokeStyle = 'rgba(110,140,160,0.6)'; g.lineWidth = 1.4; g.strokeRect(0, -6, PW, FULL - 2)
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.moveTo(30, -6); g.lineTo(96, -6); g.lineTo(20, FULL); g.lineTo(-0, FULL); g.lineTo(0, 200); g.fill()
    g.lineCap = 'round'; g.lineJoin = 'round'
    this.fingers(g, 'rgba(30,70,190,0.92)', 2.3)
    const s = this.spine(true), [a, b] = this.sides(s)
    this.arm(g, s, a, b, 'ink')
    g.fillStyle = '#1e46be'; g.font = "700 15px 'Archivo', sans-serif"; g.textAlign = 'center'
    for (let i = 1; i <= 5; i++) { const [x, y] = N[i], o = i % 2 ? -1 : 1; g.strokeStyle = 'rgba(30,70,190,0.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + o * 26, y); g.lineTo(x + o * 100, y); g.stroke(); g.fillText(`${i * 4} km`, x + o * 84, y + 28) }
    // the one line that is not in the drawing underneath
    const red = v.set ? 1 : 0.8
    g.strokeStyle = `rgba(206,40,24,${red})`; g.lineWidth = 4.6 + v.glow * 2; g.beginPath(); g.moveTo(16, CUT); g.lineTo(PW - 16, CUT); g.stroke()
    g.lineWidth = 3; g.beginPath(); g.moveTo(16, CUT - 10); g.lineTo(16, CUT + 10); g.moveTo(PW - 16, CUT - 10); g.lineTo(PW - 16, CUT + 10); g.stroke()
    g.fillStyle = `rgba(190,34,20,${red})`; g.textAlign = 'left'; text(g, INK.plan[this.L], 168, 1068, 168, 16.5)
    for (const a2 of [70, PW - 70]) { g.save(); g.translate(a2, 2); bulldog(g); g.restore() }
    g.restore()
    void floor
  }
}
export function bulldog(g: G) {
  g.fillStyle = 'rgba(40,24,50,0.3)'; g.fillRect(-15, -8, 34, 26)
  g.fillStyle = '#39454b'; g.beginPath(); g.moveTo(-17, 12); g.lineTo(17, 12); g.lineTo(13, -10); g.lineTo(-13, -10); g.fill(); g.fillStyle = '#6f8186'; g.fillRect(-13, -10, 26, 3)
  g.strokeStyle = '#a7b2b7'; g.lineWidth = 2.6; g.beginPath(); g.arc(0, -13, 7, 0, 7); g.stroke()
}
/** Handwriting that breaks its own lines. */
function text(g: G, t: string, x: number, y: number, w: number, size: number) {
  g.font = `400 ${size}px ${HAND}`; g.textAlign = 'left'
  let line = ''
  for (const word of t.split(' ')) { const n = line ? `${line} ${word}` : word; if (line && g.measureText(n).width > w) { g.fillText(line, x, y); y += size * 1.3; line = word } else line = n }
  g.fillText(line, x, y)
}
export function pencil(g: G, x: number, y: number, down: boolean) {
  g.save(); g.translate(x, y); if (!down) g.translate(6, -10); g.rotate(-0.72)
  g.fillStyle = 'rgba(40,24,50,0.2)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(26, 6); g.lineTo(150, 26); g.lineTo(150, 40); g.lineTo(26, 18); g.fill()
  g.fillStyle = '#f3d9b0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(26, -9); g.lineTo(26, 9); g.fill(); g.fillStyle = '#2a2438'; g.beginPath(); g.moveTo(0, 0); g.lineTo(9, -3.2); g.lineTo(9, 3.2); g.fill()
  g.fillStyle = '#e2603f'; g.fillRect(26, -9, 118, 18); g.fillStyle = '#f58a6b'; g.fillRect(26, -9, 118, 5); g.fillStyle = '#b8432a'; g.fillRect(26, 4, 118, 5)
  g.fillStyle = '#d6d5c8'; g.fillRect(144, -9, 12, 18); g.fillStyle = '#f0a3a0'; g.beginPath(); g.roundRect(156, -8, 13, 16, 4); g.fill()
  g.restore()
}
