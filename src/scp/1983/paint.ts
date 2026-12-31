// SCP-1983 in cut paper. Every room is drawn twice with the same strokes: once in its own colours, for where there is light,
// and once in a clear night blue with pale outlines, for where there is none. The dark is never black.
export type G = CanvasRenderingContext2D
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => k * k * (3 - 2 * k)
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
export const SHADE = '#150d22', LINE = '#b2d2fa', CEIL = -600

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const memo = new Map<string, string>()
/** The night version of a colour. */
export function night(h: string): string {
  let c = memo.get(h)
  if (!c) {
    const [r, g, b] = rgb(h), l = (r * 0.3 + g * 0.59 + b * 0.11) / 255, a = [34, 56, 104], z = [78, 122, 188]
    memo.set(h, (c = `rgb(${a.map((v, i) => Math.round(lerp(v, z[i], l))).join(' ')})`))
  }
  return c
}
export class Pen {
  constructor(public g: G, public dark: boolean) { g.lineJoin = 'round'; g.lineCap = 'round' }
  c(h: string) { return this.dark ? night(h) : h }
  private done(fill: string, line: number) {
    const g = this.g
    g.fillStyle = this.c(fill); g.fill()
    if (this.dark && line) { g.strokeStyle = LINE; g.globalAlpha = 0.62; g.lineWidth = line; g.stroke(); g.globalAlpha = 1 }
  }
  poly(p: number[], fill: string, line = 2) { const g = this.g; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); this.done(fill, line) }
  box(x: number, y: number, w: number, h: number, fill: string, line = 2) { const g = this.g; g.beginPath(); g.rect(x, y, w, h); this.done(fill, line) }
  oval(x: number, y: number, a: number, b: number, fill: string, line = 2) { const g = this.g; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); this.done(fill, line) }
  path(d: string, fill: string, line = 2) { const g = this.g, p = new Path2D(d); g.fillStyle = this.c(fill); g.fill(p); if (this.dark && line) { g.strokeStyle = LINE; g.globalAlpha = 0.62; g.lineWidth = line; g.stroke(p); g.globalAlpha = 1 } }
  line(p: number[], col: string, w: number) { const g = this.g; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.strokeStyle = this.dark ? LINE : col; g.globalAlpha = this.dark ? 0.6 : 1; g.lineWidth = this.dark ? Math.min(w, 4) : w; g.stroke(); g.globalAlpha = 1 }
  /** Colour with no outline, for patterns. */
  flat(x: number, y: number, w: number, h: number, fill: string) { this.g.fillStyle = this.c(fill); this.g.fillRect(x, y, w, h) }
}

// ------------------------------------------------ somebody
export type Pose = 'stand' | 'pull' | 'sit' | 'nod' | 'wave'
export interface Body { x: number; y?: number; dir: number; h: number; ph?: number; str?: number; lean?: number; hunch?: number; arm?: [number, number] | null; palm?: number; pose?: Pose; look?: number; t?: number; kind?: number }
type Paint = { suit: string; suit2: string; skin: string; hair: string; shoe: string; rim: string; rimW: number }
const P2 = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l]
/** A person seen from the side, drawn as cut paper. With one colour it is a shadow. */
export function person(g: G, b: Body, p: Paint | string): [number, number] {
  const H = b.h, d = b.dir, t = b.t ?? 0, one = typeof p === 'string', kind = b.kind ?? 0
  const ph = b.ph ?? 0, st = b.str ?? 0, hun = b.hunch ?? 0, sit = b.pose === 'sit'
  const wide = kind === 2 ? 1.22 : kind === 3 ? 0.86 : 1
  const hipY = sit ? -0.09 * H : -0.5 * H + Math.abs(Math.sin(ph)) * 0.012 * H * st, lean = (b.lean ?? 0) * d + hun * 0.2 * d + st * 0.05 * d + (sit ? 0.14 * d : 0)
  const leg = (s: number) => {
    if (sit) { const k: [number, number] = [d * 0.2 * H, hipY - (s ? 0.2 : 0.14) * H], f: [number, number] = [d * (s ? 0.27 : 0.42) * H, -0.02 * H]; return [[0, hipY], k, f] as [number, number][] }
    const a = Math.sin(ph + s * Math.PI) * 0.52 * st + (b.pose === 'pull' ? (s ? 0.34 : -0.12) : s ? -0.06 : 0.07), kn = Math.max(0, Math.cos(ph + s * Math.PI)) * 0.75 * st
    const k = P2(0, hipY, a * d, 0.25 * H), f = P2(k[0], k[1], (a - kn) * d, 0.245 * H)
    return [[0, hipY], k, f] as [number, number][]
  }
  const sh = P2(0, hipY, Math.PI - lean, 0.31 * H), nod = b.pose === 'nod' ? Math.sin(t * 2.6) * 0.09 : 0
  const hd: [number, number] = [sh[0] + (Math.sin(lean) * 0.13 + d * (0.022 + hun * 0.05 + nod + (sit ? 0.05 : 0))) * H, sh[1] - (0.115 - hun * 0.03) * H]
  const L1 = leg(0), L2 = leg(1), W = 0.075 * H * wide
  const limb = (q: [number, number][], w: number, c: string) => { g.beginPath(); q.forEach(([a, e]) => g.lineTo(a, e)); g.lineWidth = w; g.strokeStyle = c; g.stroke() }
  const foot = (q: [number, number][], c: string, o = 0) => { const f = q[2]; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] + d * 0.055 * H, f[1] + 0.006 * H); g.lineWidth = 0.05 * H + o; g.strokeStyle = c; g.stroke() }
  // arms: one is free, the other holds or writes
  const arm = (s: number): [number, number][] => {
    const a0: [number, number] = [sh[0], sh[1] + 0.035 * H]
    if (sit) { const e: [number, number] = [a0[0] + d * 0.1 * H, a0[1] + 0.13 * H]; return [a0, e, [d * (0.235 + (s ? 0 : Math.sin(t * 5.2) * 0.012)) * H, hipY - 0.225 * H + (s ? 0.012 * H : 0)]] }
    if (s && b.arm) { const a = Math.atan2(b.arm[1], b.arm[0]), e: [number, number] = [a0[0] + Math.cos(a) * 0.12 * H + 0.01 * H * d, a0[1] + Math.sin(a) * 0.12 * H + 0.05 * H]; return [a0, e, [a0[0] + Math.cos(a) * 0.27 * H, a0[1] + Math.sin(a) * 0.27 * H]] }
    if (!s && b.palm) { const y = a0[1] + 0.02 * H; return [a0, [a0[0] + d * 0.12 * H, y + 0.05 * H * (1 - b.palm * 0.5)], [a0[0] + d * lerp(0.06, 0.27, b.palm) * H, lerp(a0[1] + 0.26 * H, y, b.palm)]] }
    if (b.pose === 'pull') return [a0, [a0[0] + d * 0.13 * H, a0[1] + (s ? 0.05 : 0.02) * H], [a0[0] + d * 0.27 * H, a0[1] + (s ? 0.05 : -0.06) * H + Math.sin(t * 2 + s) * 0.008 * H]]
    if (b.pose === 'wave' && !s) return [a0, [a0[0] + d * 0.1 * H, a0[1] - 0.06 * H], [a0[0] + d * (0.12 + Math.sin(t * 6) * 0.05) * H, a0[1] - 0.2 * H]]
    const a = Math.sin(ph + (s ? 0 : Math.PI)) * 0.42 * st + 0.04 - hun * 0.5, e = P2(a0[0], a0[1], a * d, 0.145 * H)
    return [a0, e, P2(e[0], e[1], (a + 0.25 + st * 0.2 + hun * 1.2) * d, 0.14 * H)]
  }
  const aF = arm(0), aL = arm(1)
  const draw = (o: number, c: Paint | string) => {
    const k = (n: keyof Paint) => (typeof c === 'string' ? c : (c[n] as string))
    limb(aF, 0.052 * H + o, k('suit2')); limb(L2, W + o, k('suit2')); foot(L2, k('shoe'), o)
    if (!one && !o) { g.beginPath(); g.arc(aF[2][0], aF[2][1], 0.026 * H, 0, 7); g.fillStyle = k('skin'); g.fill() }
    // trunk
    g.beginPath(); g.moveTo(-0.066 * H * wide, hipY); g.lineTo(sh[0] - 0.078 * H * wide, sh[1] + 0.02 * H); g.quadraticCurveTo(sh[0], sh[1] - 0.045 * H, sh[0] + 0.078 * H * wide, sh[1] + 0.02 * H); g.lineTo(0.066 * H * wide, hipY); g.closePath()
    g.fillStyle = k('suit'); g.fill(); g.lineWidth = 0.03 * H + o; g.strokeStyle = k('suit'); g.stroke()
    if (kind === 1 && one) { g.beginPath(); g.moveTo(-0.07 * H, hipY - 0.06 * H); g.lineTo(0.07 * H, hipY - 0.06 * H); g.lineTo(0.13 * H, hipY + 0.24 * H); g.lineTo(-0.13 * H, hipY + 0.24 * H); g.closePath(); g.fill() }
    limb(L1, W + o, k('suit')); foot(L1, k('shoe'), o)
    // head
    g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(hd[0], hd[1]); g.lineWidth = 0.05 * H + o; g.strokeStyle = k('skin'); g.stroke()
    g.beginPath(); g.ellipse(hd[0], hd[1], 0.056 * H + o / 2, 0.066 * H + o / 2, 0, 0, 7); g.fillStyle = k('skin'); g.fill()
    g.beginPath(); g.moveTo(hd[0] + d * 0.05 * H, hd[1]); g.lineTo(hd[0] + d * 0.072 * H, hd[1] + 0.016 * H); g.lineTo(hd[0] + d * 0.04 * H, hd[1] + 0.03 * H); g.fill()
    if (!one || kind === 0) { g.beginPath(); g.arc(hd[0] - d * 0.008 * H, hd[1] - 0.012 * H, 0.066 * H + o / 2, Math.PI, 0); g.lineTo(hd[0] + (d > 0 ? 0.02 : 0.066) * H, hd[1] + 0.01 * H); g.lineTo(hd[0] - (d > 0 ? 0.066 : 0.02) * H, hd[1] + 0.03 * H); g.closePath(); g.fillStyle = k('hair'); g.fill() }
    if (one && kind === 1) { g.beginPath(); g.ellipse(hd[0] - d * 0.05 * H, hd[1] + 0.03 * H, 0.045 * H, 0.09 * H, 0, 0, 7); g.fill() }
    if (one && kind === 2) { g.fillRect(hd[0] - 0.1 * H, hd[1] - 0.05 * H, 0.2 * H, 0.022 * H); g.fillRect(hd[0] - 0.06 * H, hd[1] - 0.115 * H, 0.12 * H, 0.08 * H) }
    if (one && kind === 3) { g.beginPath(); g.arc(hd[0] - d * 0.04 * H, hd[1] - 0.055 * H, 0.034 * H, 0, 7); g.fill() }
  }
  g.save(); g.translate(b.x, b.y ?? 0); g.lineCap = g.lineJoin = 'round'
  if (typeof p === 'string') draw(0, p)
  else {
    draw(p.rimW, { suit: p.rim, suit2: p.rim, skin: p.rim, hair: p.rim, shoe: p.rim, rim: p.rim, rimW: 0 }); draw(0, p)
    // the camera, hanging at the hip
    g.fillStyle = p.hair; g.fillRect(-0.05 * H - d * 0.05 * H, hipY - 0.03 * H, 0.1 * H, 0.062 * H); g.beginPath(); g.arc(-d * 0.05 * H, hipY, 0.02 * H, 0, 7); g.fillStyle = p.rim; g.fill()
  }
  if (sit) { g.save(); g.translate(d * 0.22 * H, hipY - 0.2 * H); g.rotate(d * 0.2); g.fillStyle = typeof p === 'string' ? p : p.rim; g.fillRect(-0.075 * H, -0.012 * H, 0.15 * H, 0.024 * H); g.restore() }
  limb(aL, 0.052 * H, typeof p === 'string' ? p : p.suit)
  const hand = aL[2]
  if (typeof p !== 'string') {
    // the number, on the back
    g.save(); g.translate(sh[0] * 0.55, lerp(sh[1], hipY, 0.36)); g.rotate(lean); g.fillStyle = p.rim; g.font = `800 ${0.085 * H}px Archivo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('14', -d * 0.004 * H, 0); g.restore()
  }
  if (typeof p !== 'string') { g.beginPath(); g.arc(hand[0], hand[1], 0.028 * H, 0, 7); g.fillStyle = p.skin; g.fill() }
  g.restore()
  return [b.x + hand[0], (b.y ?? 0) + hand[1]]
}
export const DAYSUIT: Paint = { suit: '#f07a2c', suit2: '#b9501a', skin: '#c98a63', hair: '#2b1a1e', shoe: '#2b1a1e', rim: '#fff3dc', rimW: 5 }
export const NIGHTSUIT: Paint = { suit: '#6f9ad8', suit2: '#5079b8', skin: '#a9c8f0', hair: '#1d3260', shoe: '#1d3260', rim: '#e4f0ff', rimW: 5 }
export const mixSuit = (k: number): Paint => (k > 0.5 ? DAYSUIT : NIGHTSUIT)

// ------------------------------------------------ the ones that walk
let puff: HTMLCanvasElement | null = null
const soft = (): HTMLCanvasElement => {
  if (puff) return puff
  puff = document.createElement('canvas'); puff.width = puff.height = 96
  const g = puff.getContext('2d')!, r = g.createRadialGradient(48, 48, 4, 48, 48, 48)
  r.addColorStop(0, 'rgb(9 15 38 / 0.95)'); r.addColorStop(0.55, 'rgb(12 20 48 / 0.62)'); r.addColorStop(1, 'rgb(14 24 56 / 0)')
  g.fillStyle = r; g.fillRect(0, 0, 96, 96)
  return puff
}
export interface Shape { x: number; dir: number; k: number; ph: number; reach: number; t: number; seed: number }
/** Edges of cut paper in the light, smoke without it. k says how much of one and of the other. */
export function thing(g: G, s: Shape, what: 'smoke' | 'paper') {
  const d = s.dir
  g.save(); g.translate(s.x, 0)
  if (what === 'smoke' && s.k < 0.98) {
    g.globalAlpha = (1 - s.k) * 0.55
    const im = soft()
    // a column that is almost somebody, and never quite
    for (let i = 0; i < 17; i++) {
      const u = i / 16, body = u > 0.86 ? 58 : u > 0.5 ? lerp(104, 84, (u - 0.5) * 2) : lerp(66, 104, u * 2), w = body * (1 + 0.1 * Math.sin(s.t * 0.9 + i)), dx = Math.sin(s.t * 0.7 + i * 0.55 + s.seed) * lerp(24, 7, u) + (i % 2 ? 9 : -9) * (1 - u), y = -16 - u * 232
      g.drawImage(im, dx - w / 2, y - w * 0.62, w, w * 1.24)
    }
  }
  if (what === 'paper') {
    const a = Math.sin(s.ph) * 26, r = s.reach
    const shape = (ox: number, oy: number, c: string) => {
      g.fillStyle = c
      const q = (p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] * d + ox, p[i + 1] + oy); g.closePath(); g.fill() }
      q([-17, -132, 15, -134, 8 + a * 0.55, -66, 12 + a, 0, -9 + a, 0, -11 + a * 0.45, -70]); q([-13, -132, 17, -130, 13 - a * 0.5, -64, 8 - a, 0, -12 - a, 0, -7 - a * 0.5, -66])
      q([-20, -126, -31, -196, -20, -222, 2, -230, 22, -219, 27, -190, 18, -126]); q([-12, -224, -17, -252, -7, -274, 9, -277, 19, -260, 14, -228])
      // arms down to the knees, and one of them comes up
      q([-27, -212, -15, -216, -22, -150, -27, -92, -34, -74, -33, -94, -40, -78, -38, -98, -35, -150])
      const hx = lerp(30, 108, r), hy = lerp(-84, -186, r), ex = lerp(33, 64, r), ey = lerp(-150, -168, r)
      q([14, -216, 27, -210, ex + 6, ey - 3, hx + 2, hy - 6, hx + 17, hy - 9, hx + 6, hy, hx + 20, hy + 3, hx + 5, hy + 6, hx + 13, hy + 15, hx - 4, hy + 7, ex - 7, ey + 8])
    }
    shape(4, 4, '#8a6aa8'); shape(0, 0, SHADE)
  }
  g.restore()
}

// ------------------------------------------------ shadows as hard as walls
export type Wall = 'chair' | 'rack' | 'stand' | 'grille' | 'black'
export function wall(g: G, kind: Wall, x0: number, x1: number, k: number, t: number) {
  if (k < 0.02) return
  const w = x1 - x0, B = CEIL
  g.save(); g.globalAlpha = Math.min(1, k * 1.15)
  // it goes soft before it goes away
  const wob = (1 - k) * 16
  const q = (p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(x0 + p[i] * w + Math.sin(t * 2 + i) * wob, p[i + 1]); g.closePath(); g.fill() }
  const all = () => {
    if (kind === 'chair') {
      // a kitchen chair, thrown from the floor to the ceiling
      q([-0.02, 0, 0.13, 0, 0.2, B, 0.07, B]); q([0.86, 0, 1.02, 0, 0.94, B, 0.8, B]); q([0.36, -206, 0.46, -206, 0.44, 8, 0.33, 8]); q([0.62, -206, 0.71, -206, 0.76, 8, 0.65, 8])
      q([-0.06, -178, 1.06, -190, 1.04, -236, -0.03, -224]); q([0.03, -318, 0.96, -326, 0.95, -352, 0.05, -344]); q([0.05, -412, 0.94, -420, 0.93, -446, 0.07, -438]); q([0.06, -512, 0.93, -520, 0.92, B, 0.08, B]); q([0.02, -86, 0.97, -92, 0.97, -108, 0.02, -102])
    } else if (kind === 'rack') {
      for (let i = 0; i < 5; i++) q([i * 0.225, 0, i * 0.225 + 0.085, 0, i * 0.225 + 0.1, B, i * 0.225 + 0.02, B])
      q([-0.05, -430, 1.05, -440, 1.05, -470, -0.05, -460]); q([-0.05, -130, 1.05, -134, 1.05, -158, -0.05, -154]); q([0.1, -430, 0.46, -430, 0.52, -200, 0.3, -176, 0.06, -206]); q([0.56, -430, 0.92, -430, 0.98, -226, 0.76, -196, 0.54, -222])
    } else if (kind === 'stand') {
      q([0.4, 0, 0.6, 0, 0.56, B, 0.44, B]); q([0.02, 0, 0.5, -90, 0.98, 0, 0.84, 0, 0.5, -52, 0.16, 0]); q([0.5, -470, -0.06, -560, -0.1, -520, 0.5, -420, 1.1, -520, 1.06, -560]); q([0.5, -350, 0.02, -420, 0, -384, 0.5, -304, 1, -384, 0.98, -420]); q([0.02, -540, 0.3, -500, 0.36, -170, 0.1, -128, -0.1, -168]); q([0.96, -540, 0.7, -500, 0.68, -240, 0.92, -210, 1.08, -250])
    } else if (kind === 'grille') {
      for (let i = 0; i < 6; i++) q([i * 0.186, 0, i * 0.186 + 0.06, 0, i * 0.186 + 0.06, B, i * 0.186, B])
      for (let i = 0; i < 7; i++) q([-0.03, -40 - i * 84, 1.03, -40 - i * 84, 1.03, -62 - i * 84, -0.03, -62 - i * 84])
    } else q([0, 0, 0.1, -160, -0.06, -330, 0.08, B, 0.98, B, 1.06, -400, 0.93, -210, 1.03, 0])
  }
  g.translate(5, 5); g.fillStyle = '#7d5a96'; all(); g.translate(-5, -5); g.fillStyle = SHADE; all()
  g.restore()
}

/** One sole of a shoe, seen from above the floor. */
export function sole(g: G, x: number, y: number, dir: number, a: number) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.globalAlpha = a; g.fillStyle = '#e6f2ff'
  g.beginPath(); g.ellipse(9, 0, 15, 5.4, 0, 0, 7); g.ellipse(-15, 0, 7.5, 4.6, 0, 0, 7); g.fill(); g.restore()
}
