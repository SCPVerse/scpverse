// SCP-3740 drawn: Ashur, a young bearded god who believes everything, and his face does all the talking. One canvas
// puppet: every number of the body is a spring, a mood is a set of targets. The moon god and the guard are here too.
// Units: the middle of his head is 0,0 and a head is about 100 across the temples; `u` is pixels per unit.
type G = CanvasRenderingContext2D
export const INK = '#1a1030'
const SKIN = '#f1c4a0'
const SKIN2 = '#d8946f'
const HAIR = '#211a3d'
const HAIR2 = '#5247a0'
const GOLD = '#f2b632'
const GOLD2 = '#b9741c'
const LAPIS = '#2453c4'
const LAPIS2 = '#173a94'
const TAU = Math.PI * 2
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

// ------------------------------------------------------------------ pieces
/** The skin around two circles: arms, fingers, sleeves. */
const hull = (g: G, x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
  const d = Math.hypot(x1 - x0, y1 - y0) || 0.01
  const th = Math.atan2(y1 - y0, x1 - x0)
  const a = Math.acos(clamp((r0 - r1) / d, -1, 1))
  g.moveTo(x0 + Math.cos(th + a) * r0, y0 + Math.sin(th + a) * r0)
  g.arc(x0, y0, r0, th + a, th - a + TAU)
  g.arc(x1, y1, r1, th - a, th + a)
  g.closePath()
}
type Limb = [number, number, number, number, number, number]
/** Several limbs with one outline around all of them. */
const limbs = (g: G, ls: Limb[], fill: string, line = 9) => {
  g.lineJoin = 'round'
  g.strokeStyle = INK
  g.lineWidth = line
  g.beginPath()
  ls.forEach((l) => hull(g, ...l))
  g.stroke()
  g.fillStyle = fill
  for (const l of ls) {
    g.beginPath()
    hull(g, ...l)
    g.fill()
  }
}
export const disc = (g: G, x: number, y: number, r: number, c: string, ry = r, rot = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), rot, 0, TAU)
  g.fill()
}
export const shape = (g: G, d: string, fill: string, line = 0, ink = INK) => {
  const p = path(d)
  if (line) {
    g.lineJoin = g.lineCap = 'round'
    g.strokeStyle = ink
    g.lineWidth = line
    g.stroke(p)
  }
  if (fill) {
    g.fillStyle = fill
    g.fill(p)
  }
}
const kept = new Map<string, Path2D>()
const path = (d: string) => {
  let p = kept.get(d)
  if (!p) kept.set(d, (p = new Path2D(d)))
  return p
}
const stroke = (g: G, c: string, w: number, f: () => void) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  f()
  g.stroke()
}
/** Eight petals, the flower that is everywhere in that art. */
export const rosette = (g: G, x: number, y: number, r: number, a = '#fff3d2', b = GOLD, back = '') => {
  if (back) disc(g, x, y, r * 1.18, back)
  for (let i = 0; i < 8; i++) {
    const q = (i * Math.PI) / 4
    disc(g, x + Math.cos(q) * r * 0.58, y + Math.sin(q) * r * 0.58, r * 0.4, a, r * 0.2, q)
  }
  disc(g, x, y, r * 0.27, b)
}
/** One tight curl of beard or hair. */
const curl = (g: G, x: number, y: number, r: number, dir = 1) => {
  disc(g, x, y, r, HAIR)
  stroke(g, HAIR2, r * 0.24, () => {
    for (let k = 0; k <= 10; k++) {
      const q = (k / 10) * 4.6 * dir + (dir > 0 ? 2.4 : 0.7)
      const e = r * 0.72 * (1 - k / 13)
      g.lineTo(x + Math.cos(q) * e, y + Math.sin(q) * e)
    }
  })
}

/** A hand with a palm, four fingers and a thumb. It points along +x; `side` says where the thumb is. */
const hand = (g: G, x: number, y: number, a: number, side: number, fist: number, skin = SKIN, dark = SKIN2, s = 1) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(s, s * side)
  const fs: Limb[] = [0, 1, 2, 3].map((i) => {
    const q = (i - 1.5) * 0.16 * (1 - fist)
    const l = mix([44, 50, 47, 36][i], 9, fist)
    const by = -23 + i * 15.4
    const bx = mix(44, 40, fist)
    return [bx, by, 10, bx + Math.cos(q) * l, by + Math.sin(q) * l, 8.8]
  })
  const th: Limb = [12, -24, 12, mix(34, 40, fist), mix(-54, -30, fist), 9.5]
  limbs(g, [[8, 0, 27, 34, 0, 31], ...fs, th], skin)
  g.globalAlpha = 0.5
  if (fist > 0.5) stroke(g, dark, 3.4, () => [0, 1, 2].forEach((i) => { g.moveTo(36, -15.4 + i * 15.4); g.lineTo(56, -15.4 + i * 15.4) }))
  else stroke(g, dark, 3.6, () => { g.moveTo(18, 12); g.quadraticCurveTo(26, -4, 44, -8); g.moveTo(10, 2); g.quadraticCurveTo(22, -14, 38, -18) })
  g.restore()
}

// ------------------------------------------------------------------ the puppet
/** smile -1…1 · open 0…1 · eye 0…1.4 · brow -1…1 · sad -1…1 · cheek, tear 0…1 · tilt, crown in radians · up, lean in units
 *  hands: where the wrist goes, how it turns, and how closed it is. */
export interface Mood {
  smile: number; open: number; eye: number; brow: number; sad: number; cheek: number; tear: number; tilt: number; crown: number; up: number; lean: number; pelt: number
  lx: number; ly: number; la: number; lf: number; rx: number; ry: number; ra: number; rf: number
}
const UP = -Math.PI / 2
const base: Mood = { smile: 0.95, open: 0, eye: 1, brow: 0.1, sad: 0, cheek: 0.5, tear: 0, tilt: 0, crown: 0.05, up: 0, lean: 0, pelt: 0, lx: -150, ly: 1, la: 0.25, lf: 0.55, rx: 150, ry: 1, ra: Math.PI - 0.25, rf: 0.55 }
/** Where ly or ry is 1 the hand rests on the table, wherever the table is. */
export const MOODS = {
  rest: {},
  hail: { smile: 1, open: 0.95, eye: 1.2, brow: 0.9, cheek: 1, up: -14, lx: -330, ly: -70, la: UP - 0.35, lf: 0, rx: 330, ry: -70, ra: UP + 0.35, rf: 0, crown: 0.13 },
  wait: { smile: 0.9, open: 0.12, eye: 1.18, brow: 0.6, cheek: 0.8, up: 22, tilt: 0.05, lx: -92, rx: 92, la: 0.05, ra: Math.PI - 0.05, lf: 1, rf: 1 },
  see: { smile: 0.2, open: 0.34, eye: 1.42, brow: 1, cheek: 0.4, up: 16, lx: -58, ly: 262, la: UP + 0.75, lf: 0.7, rx: 58, ry: 262, ra: UP - 0.75, rf: 0.7 },
  awe: { smile: 0.75, open: 1, eye: 1.45, brow: 1.1, cheek: 1, up: -20, lx: -122, ly: 96, la: UP + 0.2, lf: 0, rx: 122, ry: 96, ra: UP - 0.2, rf: 0, crown: -0.16 },
  dread: { smile: -0.7, open: 0.55, eye: 1.45, brow: 0.7, sad: 1, cheek: 0, up: 6, lx: -210, ly: 120, la: UP + 0.25, lf: 0, rx: 210, ry: 120, ra: UP - 0.25, rf: 0 },
  laugh: { smile: 1, open: 0.9, eye: 0.06, brow: 0.7, cheek: 1, up: -10, tilt: -0.12, lx: -60, ly: 285, la: 0.3, lf: 0.2, rx: 150, ry: 1, rf: 1, crown: 0.16 },
  tell: { smile: 0.8, open: 0.45, eye: 0.95, brow: 0.35, cheek: 0.7, tilt: -0.1, lean: -14, lx: -150, ly: 1, lf: 1, rx: 268, ry: 60, ra: UP + 0.2, rf: 0.1 },
  tell2: { smile: 0.7, open: 0.5, eye: 1.1, brow: 0.7, cheek: 0.7, tilt: 0.09, lean: 12, lx: -268, ly: 90, la: UP - 0.3, lf: 0.1, rx: 200, ry: 170, ra: UP + 0.6, rf: 0.9 },
  flick: { smile: 0.85, open: 0.1, eye: 0.8, brow: 0.2, cheek: 0.7, tilt: -0.05, lx: -150, lf: 1, rx: 96, ry: 236, ra: 2.2, rf: 0.3 },
  hug: { smile: 1, open: 0.75, eye: 0.06, brow: 0.8, cheek: 1, up: -6, tilt: 0.1, lx: 52, ly: 262, la: -0.5, lf: 0.1, rx: -52, ry: 292, ra: Math.PI + 0.5, rf: 0.1, crown: -0.12 },
  ouch: { smile: -0.35, open: 0.06, eye: 1.05, brow: 0.3, sad: 0.8, cheek: 0.2, up: 8, lx: -110, rx: 110, lf: 0.4, rf: 0.4 },
  mourn: { smile: -1, open: 0.05, eye: 0.42, brow: -0.1, sad: 1.1, cheek: 0, tear: 1, up: 74, tilt: 0.12, pelt: 1, lx: -104, la: 0.1, lf: 0.7, rx: 104, ra: Math.PI - 0.1, rf: 0.7, crown: 0.24 },
  solemn: { smile: 0.25, open: 0.2, eye: 0.9, brow: 0.25, sad: 0.1, cheek: 0.4, up: -26, lx: -60, ly: 262, la: 0.35, lf: 0, rx: 180, ry: 1, rf: 1 },
  whisper: { smile: 0.95, open: 0.22, eye: 0.75, brow: 0.75, cheek: 0.8, tilt: 0.13, lean: 16, up: 18, lx: -150, lf: 1, rx: 118, ry: 118, ra: UP - 0.35, rf: 0 },
} satisfies Record<string, Partial<Mood>>
export type MoodName = keyof typeof MOODS
const KEYS = Object.keys(base) as (keyof Mood)[]

export class Ashur {
  now: Mood = { ...base, ly: 380, ry: 380 }
  private v = Object.fromEntries(KEYS.map((k) => [k, 0])) as unknown as Mood
  private to: Mood = { ...base }
  mood: MoodName = 'rest'
  /** Units from his head down to the table. */
  table = 400
  /** What he looks at, from his own head, in units. */
  look: [number, number] = [0, 120]
  private at: [number, number] = [0, 60]
  /** Opens and shuts the mouth while he speaks. */
  talking = 0
  private blink = 0
  private nextBlink = 2
  /** Half of what the screen shows of him, in units: hands stay inside. */
  half = 700
  constructor(public calm = false) {}
  be(m: MoodName, over: Partial<Mood> = {}) {
    this.mood = m
    this.to = { ...base, ...MOODS[m], ...over }
    if (this.calm) this.step(9)
  }
  step(dt: number) {
    const snap = dt > 1
    for (const k of KEYS) {
      let t = this.to[k]
      if ((k === 'ly' || k === 'ry') && t === 1) t = this.table - 16
      if (snap) {
        this.now[k] = t
        this.v[k] = 0
        continue
      }
      const hands = k[0] === 'l' && k !== 'lean' ? true : k[0] === 'r'
      const stiff = hands ? 95 : k === 'eye' ? 260 : 130
      const damp = hands ? 14 : 15
      const n = Math.max(1, Math.ceil(dt / 0.012))
      for (let i = 0; i < n; i++) {
        this.v[k] += ((t - this.now[k]) * stiff - this.v[k] * damp) * (dt / n)
        this.now[k] += this.v[k] * (dt / n)
      }
    }
    const f = snap ? 1 : 1 - Math.exp(-dt * 11)
    this.at[0] += (this.look[0] - this.at[0]) * f
    this.at[1] += (this.look[1] - this.at[1]) * f
    if (this.calm) return
    this.nextBlink -= dt
    if (this.nextBlink < 0) {
      this.blink = 1
      this.nextBlink = 1.8 + Math.random() * 3.2
    }
    this.blink = Math.max(0, this.blink - dt * 6.5)
  }
  /** Where the coin comes from: his left ear, on our right. */
  ear(x: number, y: number, u: number): [number, number] {
    return [x + (this.now.lean + 94) * u, y + (this.now.up + 6) * u]
  }

  draw(g: G, x: number, y: number, u: number, t: number, wind: number) {
    const m = this.now
    const still = this.calm ? 0 : 1
    const breath = Math.sin(t * 1.7) * 3 * still
    const jaw = clamp(m.open + (this.talking > 0 ? (0.16 + 0.3 * Math.abs(Math.sin(t * 9.3) * Math.sin(t * 5.1))) * still + (still ? 0 : 0.25) : 0), 0, 1.05)
    g.save()
    g.translate(x, y)
    g.scale(u, u)
    // ---- behind
    const hx = m.lean
    const hy = m.up + breath * 0.6
    this.locks(g, hx, hy, t, wind)
    this.body(g, breath, t, wind)
    // ---- head
    g.save()
    g.translate(hx, hy + 70)
    g.rotate(m.tilt)
    g.translate(0, -70)
    this.head(g, jaw, t, wind)
    g.restore()
    if (m.pelt > 0.02) this.shroud(g, hx, hy, m.pelt)
    // ---- arms, always in front
    for (const s of [-1, 1]) {
      const wx = clamp(s < 0 ? m.lx : m.rx, -this.half + 34, this.half - 34)
      const wy = (s < 0 ? m.ly : m.ry) + breath * 0.4
      this.arm(g, s, wx, wy, s < 0 ? m.la : m.ra, s < 0 ? m.lf : m.rf)
      // the bear sleeps on the shoulder, over the arm, and out of the way of a hand on his cheek
      if (s < 0) this.bearHead(g, breath, t, wind)
    }
    g.restore()
  }

  private locks(g: G, hx: number, hy: number, t: number, wind: number) {
    for (const s of [-1, 1]) for (let c = 2; c >= 0; c--) {
      const pts: [number, number, number][] = []
      for (let i = 0; i < 8; i++) {
        const k = i / 7
        const sway = this.calm ? 0 : Math.sin(t * 2.1 + c + i * 0.5) * 5 * k
        pts.push([hx + s * (70 + c * 17 + k * 14) + sway + wind * 130 * Math.pow(k, 1.4), hy - 66 + c * 8 + i * 28 - Math.abs(wind) * 70 * k * k, 24 - k * 7])
      }
      for (const p of pts) disc(g, p[0], p[1], p[2] + 5, INK)
      pts.forEach((p, i) => curl(g, p[0], p[1], p[2], i % 2 ? 1 : -1))
    }
  }

  private body(g: G, b: number, t: number, wind: number) {
    const y = b
    // neck
    limbs(g, [[0, 80, 50, 0, 190, 62]], SKIN2)
    // chest: a blue tunic with a gold hem, one shoulder bare
    const d = 'M-222 214Q-206 168 -120 158Q0 196 120 158Q206 168 222 214Q236 320 188 420L176 700H-176L-188 420Q-236 320 -222 214z'
    g.save()
    g.translate(0, y)
    shape(g, d, SKIN, 11)
    g.save()
    g.clip(path(d))
    g.globalAlpha = 0.55
    stroke(g, SKIN2, 9, () => { g.moveTo(24, 262); g.quadraticCurveTo(96, 306, 176, 268) })
    g.globalAlpha = 1
    shape(g, 'M-260 120L-96 140Q40 330 236 366V760H-260z', LAPIS, 0)
    shape(g, 'M-260 420Q-20 470 240 420V760H-260z', LAPIS2, 0)
    stroke(g, INK, 44, () => { g.moveTo(-104, 130); g.quadraticCurveTo(40, 322, 250, 360) })
    stroke(g, GOLD, 33, () => { g.moveTo(-104, 130); g.quadraticCurveTo(40, 322, 250, 360) })
    for (let i = 0; i < 9; i++) {
      const k = 0.1 + i * 0.1
      const px = (1 - k) ** 2 * -104 + 2 * k * (1 - k) * 40 + k * k * 250
      const py = (1 - k) ** 2 * 130 + 2 * k * (1 - k) * 322 + k * k * 360
      rosette(g, px, py, 13, '#fff6dc', '#c8372d')
    }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
      const px = -200 + i * 50 + (r % 2) * 25
      const py = 372 + r * 46 - i * 3
      if (py > 250 + px * 0.36) rosette(g, px, py, 9, '#8fb4ff', '#8fb4ff')
    }
    g.restore()
    // the bear: it kept its face, and it hangs from his shoulder
    this.bear(g, t, wind)
    g.restore()
  }
  private bear(g: G, t: number, wind: number) {
    const fur = '#8a4f2a'
    const dark = '#5e3218'
    const w = this.calm ? 0 : Math.sin(t * 1.9) * 4 + wind * 26
    shape(g, `M-268 420Q-300 250 -236 176Q-170 128 -92 150Q-130 220 -150 300Q-160 370 -${(196 - w * 0.3).toFixed(0)} 450Q-230 430 -268 420z`, fur, 11)
    stroke(g, dark, 6, () => { for (let i = 0; i < 6; i++) { g.moveTo(-250 + i * 17, 250 + i * 16); g.lineTo(-244 + i * 17 + w * 0.5, 282 + i * 14) } })
  }
  private bearHead(g: G, b: number, t: number, wind: number) {
    const fur = '#8a4f2a'
    const w = this.calm ? 0 : Math.sin(t * 1.9) * 4 + wind * 26
    g.save()
    g.translate(-212, 186 + b)
    g.rotate(-0.24 + w * 0.004)
    for (const s of [-1, 1]) {
      disc(g, s * 42, -34, 23, INK)
      disc(g, s * 42, -34, 17.5, fur)
      disc(g, s * 42, -34, 9, '#d99a77')
    }
    disc(g, 0, 0, 60, INK, 53)
    disc(g, 0, 0, 54.5, fur, 47.5)
    disc(g, 0, 20, 34, '#c78a57', 24)
    disc(g, 0, 8, 12, INK, 8.500)
    stroke(g, INK, 5, () => { g.moveTo(0, 16); g.lineTo(0, 26); g.moveTo(-13, 31); g.quadraticCurveTo(-6, 34, 0, 26); g.quadraticCurveTo(6, 34, 13, 31) })
    // it gave up a long time ago
    stroke(g, INK, 5.5, () => { for (const s of [-1, 1]) { g.moveTo(s * 32, -13); g.quadraticCurveTo(s * 23, -6, s * 14, -12) } })
    g.restore()
  }

  private arm(g: G, s: number, wx: number, wy: number, a: number, fist: number) {
    const sx = s * 200
    const sy = 226
    const A = 172
    const B = 168
    let dx = wx - sx
    let dy = wy - sy
    let d = Math.hypot(dx, dy)
    if (d > A + B - 4) {
      const k = (A + B - 4) / d
      dx *= k
      dy *= k
      d = A + B - 4
    }
    const th = Math.atan2(dy, dx)
    const q = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * Math.max(d, 30)), -1, 1))
    // elbows go out and down, never through his chest
    const pick = [th + q, th - q].map((r) => [sx + Math.cos(r) * A, sy + Math.sin(r) * A])
    const e = pick[0][0] * s * 0.8 + pick[0][1] > pick[1][0] * s * 0.8 + pick[1][1] ? pick[0] : pick[1]
    const hx = sx + dx
    const hy = sy + dy
    limbs(g, [[sx, sy, 58, e[0], e[1], 43], [e[0], e[1], 43, hx, hy, 27]], SKIN, 11)
    // the shade of the arm muscle
    g.globalAlpha = 0.4
    stroke(g, SKIN2, 8, () => { g.moveTo(mix(sx, e[0], 0.3), mix(sy, e[1], 0.3) + 26); g.quadraticCurveTo(mix(sx, e[0], 0.6), mix(sy, e[1], 0.6) + 34, mix(sx, e[0], 0.86), mix(sy, e[1], 0.86) + 20) })
    g.globalAlpha = 1
    const ring = (x0: number, y0: number, x1: number, y1: number, k: number, r: number, flower: boolean) => {
      const x = mix(x0, x1, k)
      const y = mix(y0, y1, k)
      const n = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2
      const c = Math.cos(n) * r
      const z = Math.sin(n) * r
      stroke(g, INK, 29, () => { g.moveTo(x - c, y - z); g.lineTo(x + c, y + z) })
      stroke(g, GOLD, 19, () => { g.moveTo(x - c, y - z); g.lineTo(x + c, y + z) })
      if (flower) rosette(g, x, y, 17, '#fff6dc', '#c8372d', GOLD2)
    }
    ring(sx, sy, e[0], e[1], 0.52, 48, false)
    hand(g, hx, hy, a, s < 0 ? -1 : 1, clamp(fist))
    ring(e[0], e[1], hx, hy, 0.9, 27, true)
  }

  private head(g: G, jaw: number, t: number, wind: number) {
    const m = this.now
    // ears, with their rings
    for (const s of [-1, 1]) {
      disc(g, s * 88, 4, 25, INK, 32, s * 0.15)
      disc(g, s * 88, 4, 19.5, SKIN, 26.5, s * 0.15)
      stroke(g, SKIN2, 5, () => { g.moveTo(s * 84, -10); g.quadraticCurveTo(s * 100, -4, s * 91, 14) })
      const sw = this.calm ? 0 : Math.sin(t * 3 + s) * 0.08 + wind * 0.7
      g.save()
      g.translate(s * 92, 30)
      g.rotate(-sw)
      stroke(g, INK, 10, () => g.arc(0, 15, 13, 0, TAU))
      stroke(g, GOLD, 5, () => g.arc(0, 15, 13, 0, TAU))
      g.restore()
    }
    // skull and face
    const drop = jaw * 26
    shape(g, 'M-86 -30Q-92 -112 0 -118Q92 -112 86 -30L78 44Q60 108 0 112Q-60 108 -78 44z', SKIN, 11)
    shape(g, 'M-86 -30Q-90 -80 -66 -98Q-62 0 -40 104Q-66 88 -78 44z', '#e2ab86', 0)
    disc(g, 50, 40, 21, `rgb(232 96 78 / ${0.12 + 0.36 * clamp(m.cheek)})`, 14)
    disc(g, -50, 40, 21, `rgb(232 96 78 / ${0.12 + 0.36 * clamp(m.cheek)})`, 14)
    this.beard(g, drop, t, wind)
    this.mouth(g, jaw, drop)
    // nose
    shape(g, 'M-9 -22Q-13 18 -21 34Q-22 49 -6 47Q0 53 6 47Q22 49 21 34Q13 18 9 -22z', SKIN, 0)
    stroke(g, SKIN2, 6, () => { g.moveTo(-10, -14); g.quadraticCurveTo(-13, 16, -21, 32); g.quadraticCurveTo(-24, 48, -9, 47) })
    stroke(g, INK, 5.5, () => { g.moveTo(-14, 47); g.quadraticCurveTo(-6, 43, 0, 51); g.quadraticCurveTo(6, 43, 14, 47); g.moveTo(21, 33); g.quadraticCurveTo(25, 43, 18, 47) })
    // moustache, over the lip, curling with the smile
    const up = m.smile * 12
    for (const s of [-1, 1]) shape(g, `M0 55Q${s * 24} 48 ${s * 50} ${(64 - up * 0.5).toFixed(1)}Q${s * 68} ${(66 - up).toFixed(1)} ${s * 70} ${(48 - up).toFixed(1)}Q${s * 84} ${(66 - up).toFixed(1)} ${s * 64} ${(80 - up).toFixed(1)}Q${s * 34} ${(82 - up * 0.3).toFixed(1)} 0 66z`, HAIR, 7)
    this.eyes(g)
    this.crown(g, t, wind)
    // tears
    if (m.tear > 0.05) for (const s of [-1, 1]) {
      const k = this.calm ? 0.45 : (t * 0.35 + (s > 0 ? 0.5 : 0)) % 1
      g.globalAlpha = clamp(m.tear) * Math.sin(k * Math.PI)
      const ty = 12 + k * 60
      disc(g, s * 46, ty, 8.5, INK, 11)
      disc(g, s * 46, ty, 5.5, '#8fd4f4', 8)
      g.globalAlpha = 1
    }
  }

  private beard(g: G, drop: number, t: number, wind: number) {
    const sway = (y: number) => (this.calm ? 0 : Math.sin(t * 1.8 + y * 0.02) * 1.5 + wind * 46) * clamp((y - 70) / 130) ** 1.5
    const b = 186 + drop - Math.abs(wind) * 26
    const w = sway(190)
    shape(g, `M-88 -6Q-98 60 -86 ${108 + drop * 0.6}Q${(-86 + w * 0.6).toFixed(0)} ${b - 22} ${(-72 + w).toFixed(0)} ${b}H${(72 + w).toFixed(0)}Q${(86 + w * 0.6).toFixed(0)} ${b - 22} 86 ${108 + drop * 0.6}Q98 60 88 -6Q74 40 58 62Q0 40 -58 62Q-74 40 -88 -6z`, HAIR, 11)
    // three rows of curls, a gold cord, one more row
    for (let r = 0; r < 4; r++) {
      const y = [112, 134, 162, 180][r] + drop * (0.7 + r * 0.1) - Math.abs(wind) * r * 7
      const n = r % 2 ? 7 : 6
      if (r === 2) {
        stroke(g, GOLD2, 13, () => { g.moveTo(-76 + sway(y), y - 13); g.quadraticCurveTo(sway(y), y - 7, 76 + sway(y), y - 13) })
        stroke(g, GOLD, 7, () => { g.moveTo(-74 + sway(y), y - 14); g.quadraticCurveTo(sway(y), y - 8, 74 + sway(y), y - 14) })
      }
      for (let i = 0; i < n; i++) curl(g, (i - (n - 1) / 2) * 24 + sway(y), y + (r === 3 ? 3 : 0), 12.5, (i + r) % 2 ? 1 : -1)
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) curl(g, s * (83 - i * 1.5), 14 + i * 23 + drop * 0.18 * i, 11.5, s)
  }

  private mouth(g: G, jaw: number, drop: number) {
    const m = this.now
    const w = 34 + m.smile * 11 + jaw * 7
    const y = 76
    const lift = m.smile * 13
    const lip = '#c0503f'
    if (jaw < 0.09) {
      stroke(g, INK, 13, () => { g.moveTo(-w, y - lift * 0.6); g.quadraticCurveTo(0, y + lift * 1.3, w, y - lift * 0.6) })
      stroke(g, lip, 6, () => { g.moveTo(-w + 2, y - lift * 0.6); g.quadraticCurveTo(0, y + lift * 1.3, w - 2, y - lift * 0.6) })
      return
    }
    const h = 10 + drop * 2.2
    const d = `M${-w} ${(y - lift * 0.55).toFixed(1)}Q0 ${(y + lift * 0.5).toFixed(1)} ${w} ${(y - lift * 0.55).toFixed(1)}Q${(w * 0.96).toFixed(1)} ${(y + h).toFixed(1)} 0 ${(y + h + 3).toFixed(1)}Q${(-w * 0.96).toFixed(1)} ${(y + h).toFixed(1)} ${-w} ${(y - lift * 0.55).toFixed(1)}z`
    const p = new Path2D(d)
    g.lineJoin = 'round'
    g.strokeStyle = lip
    g.lineWidth = 12
    g.stroke(p)
    g.fillStyle = '#4c0f1c'
    g.fill(p)
    g.save()
    g.clip(p)
    disc(g, 0, y + h + 6, w * 0.72, '#e2685f', h * 0.52)
    g.fillStyle = '#fffaf0'
    g.beginPath()
    g.moveTo(-w, y - lift - 8)
    g.lineTo(w, y - lift - 8)
    g.lineTo(w * 0.86, y - lift * 0.2 + 8)
    g.quadraticCurveTo(0, y + lift * 0.3 + 15, -w * 0.86, y - lift * 0.2 + 8)
    g.fill()
    g.restore()
  }

  private eyes(g: G) {
    const m = this.now
    const n = Math.hypot(this.at[0], this.at[1]) || 1
    const far = Math.min(1, n / 260)
    const px = (this.at[0] / n) * far
    const py = (this.at[1] / n) * far
    for (const s of [-1, 1]) {
      const x = s * 38
      const y = -10
      const o = clamp(m.eye * (1 - this.blink), 0, 1.45)
      g.save()
      g.translate(x, y)
      if (o < 0.16) {
        // shut, or laughing
        stroke(g, INK, 9, () => { g.moveTo(-26, 4 + m.sad * 2); g.quadraticCurveTo(0, m.smile > 0 ? -13 : 10, 26, 4) })
      } else {
        const h = 21 * o
        const almond = new Path2D(`M${-s * 26} ${5 + m.sad * 2}Q${-s * 10} ${-h} ${s * 8} ${(-h * 0.92).toFixed(1)}Q${s * 24} ${(-h * 0.5).toFixed(1)} ${s * 31} ${-2 + m.sad * 5}Q${s * 16} ${(h * 0.72).toFixed(1)} 0 ${(h * 0.72).toFixed(1)}Q${-s * 16} ${(h * 0.66).toFixed(1)} ${-s * 26} ${5 + m.sad * 2}z`)
        g.lineJoin = 'round'
        g.strokeStyle = INK
        g.lineWidth = 11
        g.stroke(almond)
        // the painted line that runs out to the temple
        stroke(g, INK, 8, () => { g.moveTo(s * 30, -2 + m.sad * 5); g.lineTo(s * 45, -9 + m.sad * 9) })
        g.fillStyle = '#fffdf6'
        g.fill(almond)
        g.save()
        g.clip(almond)
        const ix = px * 12
        const iy = py * 9 * Math.min(1, o)
        const r = o > 1.3 ? 11.5 : 13.5
        disc(g, ix, iy, r + 2.6, INK)
        disc(g, ix, iy, r, '#2f7de0')
        disc(g, ix, iy, r * (o > 1.3 ? 0.44 : 0.56), INK)
        disc(g, ix - 4.500, iy - 5, r * 0.3, '#fff')
        disc(g, ix + 4, iy + 4, r * 0.15, '#fff')
        // the shade of the lid
        g.globalAlpha = 0.16
        g.fillStyle = INK
        g.fillRect(-34, -h - 6, 68, h * 0.5 + 6)
        g.restore()
      }
      g.restore()
      // brows: thick, and never still for long
      const by = -44 - m.brow * 15
      const inn = m.sad * 15
      shape(g, `M${s * 11} ${(by + 8 - inn).toFixed(1)}Q${s * 30} ${(by - 13 - m.brow * 5).toFixed(1)} ${s * 70} ${(by + 4 + m.sad * 13).toFixed(1)}Q${s * 74} ${(by + 11 + m.sad * 13).toFixed(1)} ${s * 64} ${(by + 11 + m.sad * 12).toFixed(1)}Q${s * 34} ${(by + 3).toFixed(1)} ${s * 14} ${(by + 22 - inn).toFixed(1)}Q${s * 6} ${(by + 17 - inn).toFixed(1)} ${s * 11} ${(by + 8 - inn).toFixed(1)}z`, HAIR, 4)
    }
  }

  private crown(g: G, t: number, wind: number) {
    // the fringe
    disc(g, 0, -100, 92, INK, 42)
    disc(g, 0, -100, 87, HAIR, 37)
    for (let i = 0; i < 9; i++) {
      const k = (i - 4) / 4
      curl(g, k * 82 + (this.calm ? 0 : wind * 8), -84 + k * k * 24, 15.5, i % 2 ? 1 : -1)
    }
    g.save()
    g.translate(0, -100)
    g.rotate(this.now.crown + (this.calm ? 0 : Math.sin(t * 1.3) * 0.008))
    for (const s of [-1, 1]) shape(g, `M${s * 58} -18Q${s * 104} -34 ${s * 84} -84Q${s * 74} -50 ${s * 36} -34z`, GOLD, 9)
    for (const s of [-1, 1]) stroke(g, GOLD2, 5, () => { g.moveTo(s * 64, -27); g.lineTo(s * 74, -33); g.moveTo(s * 73, -38); g.lineTo(s * 82, -47) })
    shape(g, 'M-93 8Q0 -30 93 8L90 -24Q0 -62 -90 -24z', GOLD, 9)
    stroke(g, GOLD2, 5, () => { g.moveTo(-88, 0); g.quadraticCurveTo(0, -38, 88, 0) })
    for (let i = 0; i < 5; i++) {
      const k = (i - 2) / 2
      rosette(g, k * 66, -27 + k * k * 14, i === 2 ? 17 : 12, '#fff6dc', '#c8372d', LAPIS)
    }
    g.restore()
  }

  /** What he pulls over his head when he has lost. */
  private shroud(g: G, hx: number, hy: number, k: number) {
    g.save()
    g.translate(hx, hy - (1 - k) * 320)
    g.globalAlpha = clamp(k * 1.4)
    shape(g, 'M-104 -66Q-112 -172 0 -178Q112 -172 104 -66Q128 60 178 190Q150 206 122 190Q112 60 92 -30Q78 -86 0 -88Q-78 -86 -92 -30Q-112 60 -122 190Q-150 206 -178 190Q-128 60 -104 -66z', '#4a4560', 11)
    stroke(g, '#6d6788', 6, () => { g.moveTo(-60, -140); g.quadraticCurveTo(0, -160, 58, -142); g.moveTo(-118, 20); g.quadraticCurveTo(-130, 90, -146, 160); g.moveTo(118, 20); g.quadraticCurveTo(130, 90, 146, 160) })
    g.restore()
  }
}

// ------------------------------------------------------------------ the one who came to fetch him
export interface Moon { open: number; tired: number; look: [number, number]; hush: number; smile: number }
/** Suen: older, in pale armour, with a crescent on the helm. Same units as Ashur. */
export function suen(g: G, x: number, y: number, u: number, m: Moon, t: number, calm: boolean) {
  const still = calm ? 0 : 1
  const skin = '#c98f68'
  const skin2 = '#a56a47'
  const steel = '#dfe7f2'
  const steel2 = '#9fb0ca'
  const b = Math.sin(t * 1.4) * 2.500 * still
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  // spear, behind
  stroke(g, INK, 21, () => { g.moveTo(-206, -250); g.lineTo(-190, 640) })
  stroke(g, '#9a6a3b', 11, () => { g.moveTo(-206, -250); g.lineTo(-190, 640) })
  shape(g, 'M-207 -352Q-172 -296 -194 -240H-218Q-240 -296 -207 -352z', steel, 10)
  // a cape the colour of the night
  shape(g, 'M-150 160Q-230 320 -224 700H224Q230 320 150 160z', '#2b2a5c', 11)
  limbs(g, [[0, 76, 40, 0, 170, 50]], skin2)
  g.save()
  g.translate(0, b)
  shape(g, 'M-176 204Q-160 158 -84 150Q0 190 84 150Q160 158 176 204Q184 320 146 420V700H-146V420Q-184 320 -176 204z', steel, 11)
  shape(g, 'M-176 204Q-184 320 -146 420V700H-60V420Q-90 300 -96 160Q-160 166 -176 204z', steel2, 0)
  stroke(g, INK, 6, () => { g.moveTo(-120, 300); g.quadraticCurveTo(0, 350, 120, 300); g.moveTo(0, 186); g.lineTo(0, 420); g.moveTo(-146, 420); g.lineTo(146, 420) })
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) disc(g, q * (130 - i * 6), 230 + i * 58, 6, INK)
  g.restore()
  // his left arm holds the spear, the right one comes up when he whispers
  limbs(g, [[-168, 220, 46, -226, 330, 36], [-226, 330, 36, -200, 236, 26]], skin, 11)
  hand(g, -200, 236, -Math.PI / 2 - 0.1, -1, 1, skin, skin2)
  const hx = mix(196, 104, m.hush)
  const hy = mix(410, 128, m.hush)
  const ex = mix(216, 232, m.hush)
  const ey = mix(330, 296, m.hush)
  limbs(g, [[168, 220, 46, ex, ey, 36], [ex, ey, 36, hx, hy, 26]], skin, 11)
  for (const q of [-1, 1]) {
    disc(g, q * 170, 200 + b, 63, INK, 50, q * 0.35)
    disc(g, q * 170, 200 + b, 57, steel, 44, q * 0.35)
    disc(g, q * 170, 206 + b, 38, steel2, 27, q * 0.35)
  }
  // head
  g.save()
  g.translate(0, b * 1.3)
  shape(g, 'M-70 -40Q-74 -110 0 -112Q74 -110 70 -40L64 48Q48 104 0 108Q-48 104 -64 48z', skin, 11)
  shape(g, 'M-70 -40Q-72 -84 -52 -98Q-48 0 -30 100Q-54 84 -64 48z', skin2, 0)
  // grey beard, cut short
  shape(g, `M-68 14Q-62 46 -42 58Q0 44 42 58Q62 46 68 14Q74 84 44 ${116 + m.open * 16}Q0 ${142 + m.open * 18} -44 ${116 + m.open * 16}Q-74 84 -68 14z`, '#c9ccd8', 10)
  stroke(g, '#8d93a8', 5, () => { for (let i = -3; i <= 3; i++) { g.moveTo(i * 13, 96); g.lineTo(i * 12, 114 + m.open * 14) } })
  const my = 78
  if (m.open < 0.08) stroke(g, INK, 7, () => { g.moveTo(-22, my - m.smile * 5); g.quadraticCurveTo(0, my + m.smile * 7, 22, my - m.smile * 5) })
  else {
    disc(g, 0, my + 5, 25, INK, 6 + m.open * 17)
    disc(g, 0, my + 5, 20, '#5a1620', 2 + m.open * 15)
  }
  shape(g, 'M0 54Q-22 50 -44 72Q-20 74 0 66Q20 74 44 72Q22 50 0 54z', '#dfe1ea', 6)
  stroke(g, INK, 6, () => { g.moveTo(-6, -14); g.quadraticCurveTo(-20, 28, -14, 38); g.quadraticCurveTo(0, 46, 12, 38) })
  for (const q of [-1, 1]) {
    const o = 1 - m.tired * 0.42
    g.save()
    g.translate(q * 30, -12)
    g.beginPath()
    g.ellipse(0, 0, 20, 14 * o, 0, 0, TAU)
    g.strokeStyle = INK
    g.lineWidth = 9
    g.stroke()
    g.fillStyle = '#fffdf6'
    g.fill()
    g.save()
    g.clip()
    disc(g, m.look[0] * 9, m.look[1] * 6, 9, INK)
    disc(g, m.look[0] * 9 - 3, m.look[1] * 6 - 3, 2.8, '#fff')
    g.restore()
    // centuries of short nights
    stroke(g, skin2, 5, () => { g.moveTo(-17, 21); g.quadraticCurveTo(0, 30, 17, 20) })
    stroke(g, '#c9ccd8', 12, () => { g.moveTo(-q * 19, -29 - m.tired * 3); g.lineTo(q * 22, -26 + m.tired * 6) })
    g.restore()
  }
  shape(g, 'M-80 -34Q-90 -150 0 -190Q90 -150 80 -34Q58 -66 34 -70Q0 -60 -34 -70Q-58 -66 -80 -34z', steel, 11)
  shape(g, 'M-80 -34Q-90 -150 0 -190Q-50 -140 -48 -72Q-62 -64 -80 -34z', steel2, 0)
  shape(g, 'M-30 -152A33 33 0 1 0 30 -152A25 25 0 1 1 -30 -152z', '#ffe9a0', 8)
  g.restore()
  hand(g, hx, hy, mix(Math.PI * 0.62, -Math.PI / 2 - 0.35, m.hush), 1, mix(0.6, 0, m.hush), skin, skin2)
  g.restore()
}

// ------------------------------------------------------------------ the guard at the door
export interface Guard { helmet: boolean; look: [number, number]; tip: number; lips: number }
/** Feet at x, y; h tall. A Site uniform under a bronze costume that was made for somebody wider. */
export function guard(g: G, x: number, y: number, h: number, m: Guard, t: number, calm: boolean) {
  const u = h / 640
  const b = calm ? 0 : Math.sin(t * 1.5) * 1.6
  const skin = '#b9774c'
  const skin2 = '#935a36'
  const cloth = '#38414f'
  const cloth2 = '#262d39'
  const bronze = '#d08a3c'
  const bronze2 = '#96571f'
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  disc(g, 0, 0, 110, 'rgb(10 6 24 / 0.35)', 16)
  const lift = m.tip * 14
  for (const s of [-1, 1]) {
    limbs(g, [[s * 34, -270, 38, s * 40, -130, 30], [s * 40, -130, 30, s * 40, -40 - lift, 25]], s < 0 ? cloth2 : cloth, 11)
    shape(g, `M${s * 40 - 30} ${-46 - lift}H${s * 40 + 28}L${s * 40 + (s > 0 ? 44 : 30)} ${-6 - lift * 0.4}Q${s * 40} ${4 - lift * 0.2} ${s * 40 - (s > 0 ? 30 : 44)} ${-6 - lift * 0.4}z`, '#17141f', 9)
  }
  g.translate(0, b - lift)
  // the spear is a broom handle with a point on it
  stroke(g, INK, 19, () => { g.moveTo(120, 20 + lift); g.lineTo(120, -590) })
  stroke(g, '#c9a067', 10, () => { g.moveTo(120, 20 + lift); g.lineTo(120, -590) })
  shape(g, 'M120 -668Q146 -628 128 -580H112Q94 -628 120 -668z', bronze, 9)
  shape(g, 'M-86 -250Q-104 -430 -70 -462Q0 -486 70 -462Q104 -430 86 -250Q0 -226 -86 -250z', cloth, 11)
  // scales over the uniform, the badge still showing
  shape(g, 'M-74 -300Q-88 -420 -58 -452Q0 -432 58 -452Q88 -420 74 -300Q0 -276 -74 -300z', bronze, 9)
  g.save()
  g.beginPath()
  g.rect(-74, -430, 148, 140)
  g.clip()
  for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) stroke(g, bronze2, 5, () => g.arc(-72 + i * 25 + (r % 2) * 12, -432 + r * 28, 13, 0.2, Math.PI - 0.2))
  g.restore()
  shape(g, 'M-90 -262Q0 -236 90 -262V-240Q0 -212 -90 -240z', '#17141f', 7)
  shape(g, 'M-14 -254H14V-228H-14z', '#d7dde6', 6)
  shape(g, 'M22 -412H58V-388H22z', '#fffaf0', 5)
  limbs(g, [[-88, -428, 33, -112, -330, 27], [-112, -330, 27, -78, -266, 21]], cloth, 11)
  disc(g, -72, -258, 23, INK)
  disc(g, -72, -258, 18, skin)
  limbs(g, [[88, -428, 33, 128, -350, 27], [128, -350, 27, 122, -420, 21]], cloth, 11)
  disc(g, 120, -430, 25, INK)
  disc(g, 120, -430, 20, skin)
  // head
  limbs(g, [[0, -470, 24, 0, -494, 24]], skin2, 9)
  g.save()
  g.translate(0, -548)
  shape(g, 'M-50 -20Q-52 -66 0 -68Q52 -66 50 -20L46 24Q34 58 0 60Q-34 58 -46 24z', skin, 10)
  shape(g, 'M-47 12Q-36 34 0 30Q36 34 47 12Q40 60 0 60Q-40 60 -47 12z', skin2, 0)
  for (const s of [-1, 1]) {
    disc(g, s * 52, 0, 12, INK, 16)
    disc(g, s * 52, 0, 7.500, skin, 11)
    g.beginPath()
    g.ellipse(s * 20, -8, 13, 7.500, 0, 0, TAU)
    g.strokeStyle = INK
    g.lineWidth = 6
    g.stroke()
    g.fillStyle = '#fffdf6'
    g.fill()
    disc(g, s * 20 + m.look[0] * 6, -8 + m.look[1] * 3, 5.8, INK)
    stroke(g, skin2, 4.5, () => { g.moveTo(s * 9, 8); g.quadraticCurveTo(s * 20, 14, s * 32, 7) })
    stroke(g, '#2a1a14', 8, () => { g.moveTo(s * 8, -25); g.lineTo(s * 33, -21) })
  }
  stroke(g, INK, 5, () => { g.moveTo(-2, -4); g.lineTo(-7, 16); g.lineTo(4, 17) })
  // he speaks without moving his mouth, or nearly
  stroke(g, INK, 6, () => { g.moveTo(-15, 34); g.quadraticCurveTo(0, 34 + m.lips * 3, 17, 32) })
  if (m.helmet) helmet(g, 0, -30, 1, 0.13)
  else shape(g, 'M-53 -14Q-62 -70 -26 -82Q-20 -98 -8 -84Q6 -102 14 -84Q32 -94 34 -78Q62 -66 53 -14Q44 -46 20 -48Q-10 -40 -30 -48Q-46 -40 -53 -14z', '#2a1a14', 7)
  g.restore()
  g.restore()
}
/** Bronze, pointed, one size too big. 0,0 is the brow. */
export const helmet = (g: G, x: number, y: number, s: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(s, s)
  shape(g, 'M-64 14Q-66 -52 -26 -84Q-10 -98 -4 -134H4Q10 -98 26 -84Q66 -52 64 14Q0 -8 -64 14z', '#d08a3c', 10)
  shape(g, 'M-64 14Q-66 -52 -26 -84Q-10 -98 -4 -134Q-6 -80 -26 -50Q-40 -26 -38 6Q-52 8 -64 14z', '#96571f', 0)
  stroke(g, '#ffd58a', 5, () => { g.moveTo(24, -62); g.quadraticCurveTo(44, -44, 46, -16) })
  shape(g, 'M-68 16Q0 -10 68 16V30Q0 4 -68 30z', '#f2b632', 7)
  g.restore()
}
