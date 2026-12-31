// SCP-5031: the shadow theatre. A cell with lamps at the back and a cloth in front: only shadows reach the cloth.
// The creature is drawn from the article: a small head with no neck, a long body, elbows that branch into three
// forearms each, a blade in the shape of a crescent instead of legs, half a metre above the floor.
export const W = 1000
export const H = 600
export const FLOOR = 556

export type Mood = 'scream' | 'low' | 'calm' | 'happy'
export type Kind = 'radio' | 'softball' | 'half' | 'basketball' | 'flat' | 'bowling' | 'raw' | 'pig' | 'roast' | 'bone' | 'plate' | 'block' | 'card' | 'pic' | 'cat' | 'shaker' | 'pan' | 'pot' | 'table' | 'counter' | 'piano' | 'chair' | 'crayon' | 'food' | 'spoon' | 'peanut' | 'bowl' | 'you' | 'yourhand' | 'candle' | 'cake'
export interface Prop { k: Kind; x: number; y: number; r?: number; s?: number; t?: string; vx?: number; vy?: number; vr?: number; roll?: boolean; tag?: string; on?: boolean; a?: number }
type Pt = { x: number; y: number }
/** Where the six hands want to be; null leaves a hand to the idle pose. Order: left 0 1 2, right 3 4 5. */
export interface Pose { hands: (Pt | null)[]; look?: Pt | null; lean?: number; tail?: number }

export class Theatre {
  props: Prop[] = []
  x = 520
  goal = 520
  mood: Mood = 'scream'
  /** 1 = there, 0 = gone because somebody looks. */
  here = 1
  /** Any script may set the pose for a frame. */
  pose: ((t: number) => Pose) | null = null
  /** A strike of the tail: seconds left. */
  hit = 0
  light = 1
  /** Calm mode: no trembling. */
  still = false
  private hands: (Pt & { vx: number; vy: number })[] = Array.from({ length: 6 }, (_, i) => ({ x: 420 + i * 40, y: 380, vx: 0, vy: 0 }))
  private g: CanvasRenderingContext2D
  private curl = 1
  private jit = 1
  private tilt = 0
  private look: Pt = { x: 800, y: 300 }
  private tailA = 0
  private vx = 0
  constructor(cv: HTMLCanvasElement) {
    this.g = cv.getContext('2d')!
    cv.width = W * 1.5
    cv.height = H * 1.5
  }
  /** How much it trembles, for the pen on the paper strip. */
  get cry() { return this.here > 0.5 ? this.jit : 0 }
  get speed() { return this.vx }
  hand(i: number): Pt { return this.hands[i] }
  /** Draws everything where it should end up, for people who asked for no movement. */
  settle(now: number) {
    for (let i = 0; i < 90; i++) this.step(1 / 30, now + i / 30)
    this.draw(now)
  }
  step(dt: number, now: number) {
    const k = Math.min(1, dt * 60)
    const d = this.goal - this.x
    this.vx += (Math.max(-190, Math.min(190, d * 2.2)) - this.vx) * 0.08 * k
    this.x += this.vx * dt
    const want = { scream: 1, low: 0.6, calm: 0.2, happy: 0 }[this.mood]
    this.curl += (want - this.curl) * 0.03 * k
    this.jit += ((this.mood === 'scream' ? 1 : this.mood === 'low' ? 0.22 : 0) - this.jit) * 0.06 * k
    this.hit = Math.max(0, this.hit - dt)
    const p = this.pose?.(now)
    const lk = p?.look ?? { x: this.x + Math.sin(now * 0.5) * 200, y: 300 }
    this.look.x += (lk.x - this.look.x) * 0.07 * k
    this.look.y += (lk.y - this.look.y) * 0.07 * k
    this.tilt += ((p?.lean ?? 0) - this.tilt) * 0.06 * k
    const swing = this.hit > 0 ? Math.sin((0.55 - this.hit) * 11.5) * 1.15 : (p?.tail ?? Math.sin(now * 1.3) * 0.08 - this.vx * 0.0014)
    this.tailA += (swing - this.tailA) * 0.3 * k
    const S = this.shoulder(now)
    for (let i = 0; i < 6; i++) {
      const side = i < 3 ? -1 : 1
      const n = i % 3
      const h = this.hands[i]
      let to = p?.hands[i] ?? null
      if (!to) {
        // idle: folded low and near when calm, over the head when it screams
        const up = this.jit > 0.5
        to = up
          ? { x: S.x + side * (26 + n * 20), y: S.y - 46 + n * 26 }
          : { x: S.x + side * (52 + n * 26 - this.curl * 18) + Math.sin(now * 0.9 + n + side) * 7, y: S.y + 96 + n * 30 - this.curl * 34 + Math.cos(now * 1.1 + n * 2) * 6 }
      }
      h.vx = (h.vx + (to.x - h.x) * 0.075 * k) * 0.72
      h.vy = (h.vy + (to.y - h.y) * 0.075 * k) * 0.72
      h.x += h.vx * k
      h.y += h.vy * k
    }
    for (const o of this.props) {
      if (o.vx) {
        o.x += o.vx * dt
        if (o.roll) o.r = (o.r ?? 0) + (o.vx * dt) / 26
        o.vx *= 1 - 0.22 * dt
        if (Math.abs(o.vx) < 7) o.vx = 0
      }
      if (o.vy !== undefined) {
        o.vy += 1500 * dt
        o.y += o.vy * dt
        if (o.vr) o.r = (o.r ?? 0) + o.vr * dt
        if (o.y >= FLOOR && o.vy > 0) {
          o.y = FLOOR
          if (Math.abs(o.vy) > 170 && !['raw', 'pig', 'roast', 'half', 'flat'].includes(o.k)) o.vy *= -0.42
          else o.vy = undefined, o.vr = 0
        }
      }
    }
  }
  private hip(now: number): Pt {
    return { x: this.x + (this.jit > 0.05 ? Math.sin(now * 13) * (this.still ? 0 : 2.4) * this.jit : 0), y: 404 + Math.sin(now * 1.5) * 4 + this.curl * 16 }
  }
  private shoulder(now: number): Pt {
    const h = this.hip(now)
    return { x: h.x + this.tilt * 90 + this.vx * 0.12 + Math.sin(now * 0.8) * 5 + (this.jit > 0.05 ? Math.sin(now * 17) * (this.still ? 0 : 3) * this.jit : 0), y: h.y - 214 + this.curl * 46 + Math.abs(this.tilt) * 26 }
  }
  draw(now: number) {
    const g = this.g
    g.setTransform(1.5, 0, 0, 1.5, 0, 0)
    g.clearRect(0, 0, W, H)
    g.fillStyle = g.strokeStyle = '#1c0f16'
    g.lineCap = g.lineJoin = 'round'
    for (const o of this.props) if (!o.on) prop(g, o, now)
    if (this.here > 0.01) {
      g.save()
      g.globalAlpha = this.here
      this.body(g, now)
      g.restore()
    }
    for (const o of this.props) if (o.on) prop(g, o, now)
  }
  private body(g: CanvasRenderingContext2D, now: number) {
    const h = this.hip(now)
    const s = this.shoulder(now)
    const mx = (h.x + s.x) / 2 - this.curl * 34 * (this.look.x > s.x ? 1 : -1)
    const my = (h.y + s.y) / 2
    // the body, narrow at the waist
    const side = (d: number) => {
      const a = [s.x + d * 34, s.y + 4]
      const b = [mx + d * 25, my]
      const c = [h.x + d * 13, h.y]
      return [a, b, c]
    }
    const l = side(-1)
    const r = side(1)
    g.beginPath()
    g.moveTo(l[0][0], l[0][1])
    g.bezierCurveTo(l[0][0] - 4, l[0][1] + 60, l[1][0] - 2, l[1][1], l[2][0], l[2][1])
    g.lineTo(r[2][0], r[2][1])
    g.bezierCurveTo(r[1][0] + 2, r[1][1], r[0][0] + 4, r[0][1] + 60, r[0][0], r[0][1])
    g.quadraticCurveTo(s.x, s.y - 20, l[0][0], l[0][1])
    g.fill()
    // the crescent
    g.save()
    g.translate(h.x, h.y - 6)
    g.rotate(this.tailA)
    g.beginPath()
    g.moveTo(-13, 0)
    g.quadraticCurveTo(-11, 34, -20, 44)
    g.quadraticCurveTo(-46, 42, -66, 22)
    g.quadraticCurveTo(-56, 84, 0, 90)
    g.quadraticCurveTo(56, 84, 66, 22)
    g.quadraticCurveTo(46, 42, 20, 44)
    g.quadraticCurveTo(11, 34, 13, 0)
    g.fill()
    g.restore()
    // the head sits on the shoulders
    const a = Math.atan2(this.look.y - s.y, this.look.x - s.x)
    const tx = Math.cos(a) * 9
    g.save()
    g.translate(s.x + tx, s.y - 20 + Math.max(-5, Math.min(8, Math.sin(a) * 9)))
    g.rotate(tx * 0.022 - (this.jit > 0.5 ? 0.5 * Math.sign(tx || 1) : 0))
    g.beginPath()
    g.ellipse(0, 0, 14, 18, 0, 0, 7)
    g.fill()
    if (this.jit > 0.35) {
      // it screams: the jaw opens, and light passes
      g.globalCompositeOperation = 'destination-out'
      g.beginPath()
      g.ellipse(7 * Math.sign(tx || 1), 4, 5, 8 * this.jit * (0.75 + 0.25 * Math.sin(now * 21)), 0, 0, 7)
      g.fill()
      g.globalCompositeOperation = 'source-over'
    }
    g.restore()
    // two arms, six forearms
    for (const d of [0, 1]) {
      const q = this.hands.slice(d * 3, d * 3 + 3)
      const sx = s.x + (d ? 30 : -30)
      const sy = s.y + 8
      const cx = (q[0].x + q[1].x + q[2].x) / 3
      const cy = (q[0].y + q[1].y + q[2].y) / 3
      const dist = Math.hypot(cx - sx, cy - sy) || 1
      const reach = Math.min(96, 46 + dist * 0.34)
      const bend = Math.max(0, 1 - dist / 230) * 58
      const ex = sx + ((cx - sx) / dist) * reach + (d ? bend : -bend)
      const ey = sy + ((cy - sy) / dist) * reach + bend * 0.25
      limb(g, sx, sy, ex, ey, 21, 14, d ? 5 : -5)
      g.beginPath()
      g.arc(ex, ey, 10, 0, 7)
      g.fill()
      q.forEach((h, i) => {
        limb(g, ex, ey, h.x, h.y, 11, 6, (i - 1) * 12)
        const an = Math.atan2(h.y - ey, h.x - ex)
        g.lineWidth = 4
        for (const f of [-0.75, -0.25, 0.25, 0.75]) {
          g.beginPath()
          g.moveTo(h.x, h.y)
          g.lineTo(h.x + Math.cos(an + f) * 17, h.y + Math.sin(an + f) * 17)
          g.stroke()
        }
        g.beginPath()
        g.arc(h.x, h.y, 7, 0, 7)
        g.fill()
      })
    }
  }
}
function limb(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, bow: number) {
  const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2
  const c = Math.cos(a)
  const s = Math.sin(a)
  const mx = (x0 + x1) / 2 + c * bow
  const my = (y0 + y1) / 2 + s * bow
  const m = (w0 + w1) / 4
  g.beginPath()
  g.moveTo(x0 + (c * w0) / 2, y0 + (s * w0) / 2)
  g.quadraticCurveTo(mx + c * m, my + s * m, x1 + (c * w1) / 2, y1 + (s * w1) / 2)
  g.lineTo(x1 - (c * w1) / 2, y1 - (s * w1) / 2)
  g.quadraticCurveTo(mx - c * m, my - s * m, x0 - (c * w0) / 2, y0 - (s * w0) / 2)
  g.fill()
}

/** Every shadow a thing can cast. Base line at y, middle at x. */
function prop(g: CanvasRenderingContext2D, o: Prop, now: number) {
  g.save()
  g.globalAlpha = o.a ?? 1
  g.translate(o.x, o.y)
  const s = o.s ?? 1
  g.scale(s, s)
  const hole = (f: () => void) => {
    g.globalCompositeOperation = 'destination-out'
    f()
    g.globalCompositeOperation = 'source-over'
  }
  const P = (d: string) => g.fill(new Path2D(d))
  const L = (d: string, w = 3) => ((g.lineWidth = w), g.stroke(new Path2D(d)))
  const ball = (r: number, cut: () => void) => {
    g.translate(0, -r)
    g.rotate(o.r ?? 0)
    g.beginPath()
    g.arc(0, 0, r, 0, 7)
    g.fill()
    hole(cut)
  }
  switch (o.k) {
    case 'softball': ball(17, () => L('M-9-13q8 13 0 26M9-13q-8 13 0 26', 2)); break
    case 'half': g.rotate(o.r ?? 0); P('M-17 0a17 17 0 0 1 34 0z'); break
    case 'basketball': ball(29, () => L('M-29 0h58M0-29v58M-20-20q16 20 0 40M20-20q-16 20 0 40', 2.6)); break
    case 'flat': P('M-34 0c-4-16 14-20 20-14 6-8 20-8 26 0 10-4 26 0 22 14z'); break
    case 'bowling': ball(27, () => { for (const [x, y] of [[-6, -14], [5, -15], [0, -5]]) g.beginPath(), g.arc(x, y, 3.6, 0, 7), g.fill() }); break
    case 'radio': P('M-52-4v-58q0-8 8-8h88q8 0 8 8v58zM-44-4h10V4h-10zM34-4h10V4H34z'); L('M28-70l34-62', 3.4); hole(() => { g.beginPath(); g.arc(-22, -36, 19, 0, 7); g.fill(); P('M10-54h30v10H10z') }); L('M-36-46h28M-40-36h36M-36-26h28', 3); break
    case 'raw': P('M-34-4q-8-30 18-34 26-6 44 12 12 14 4 22zM22-28l22-14 6 8-20 18z'); break
    case 'pig': P('M-60-4q-10-44 30-46 44-6 74 10 22 14 14 36zM52-30l34-10 4 12-34 16zM-62-26l-16-8 2 12z'); break
    case 'roast': P('M-46-4h92v4h-92z'); P('M-36-4q-8-34 20-40 30-6 48 12 12 18 2 28zM26-28q20-22 30-14t-20 26z'); L(`M-14-54q-6-9 0-18t0-16M8-56q-6-9 0-18t0-16`, 2.6); break
    case 'bone': P('M-46-4h92v4h-92z'); L('M-24-9h34', 5); g.beginPath(); g.arc(-26, -12, 5, 0, 7); g.arc(12, -7, 5, 0, 7); g.fill(); break
    case 'plate': P('M-46-5h92l-14 5h-64z'); break
    case 'food': P('M-50-5h100l-14 5h-72zM-34-5q4-26 34-26t34 26z'); L('M-10-38q-6-9 0-18t0-16M10-38q-6-9 0-18t0-16', 2.6); break
    case 'cake': P('M-46-4h92v4h-92zM-30-4v-30h60v30z'); hole(() => L('M-30-20h60', 3)); break
    case 'block': g.rotate(o.r ?? 0); P('M-20-40h40v40h-40z'); hole(() => { g.font = '800 31px Archivo, sans-serif'; g.textAlign = 'center'; g.fillText(o.t ?? '', 0, -9) }); break
    case 'card': case 'pic': P('M-92-70h184v70h-184z'); hole(() => {
      g.textAlign = 'center'
      if (o.k === 'card') g.font = '800 34px Archivo, sans-serif', g.fillText(o.t ?? '', 0, -23)
      else [...(o.t ?? '')].forEach((c, i, a) => { const w = 168 / a.length; const x = -84 + w * (i + 0.5); g.fillRect(x - w / 2 + 2, -52, w - 4, w - 2) ; g.globalCompositeOperation = 'source-over'; g.font = `800 ${w * 0.76}px Archivo, sans-serif`; g.fillText(c, x, -52 + w * 0.76); g.globalCompositeOperation = 'destination-out' })
    }); break
    case 'cat': { const w = Math.sin(now * 2.4) * 7; const st = o.vx ? Math.sin(now * 14) * 7 : 0; P('M-34-10q-4-26 20-28h20q20 0 20 26V0H18v-14H-20V0h-10zM16-34q-2-24 4-34l9 10h9l9-10q6 14 2 28-6 12-18 12t-15-6z'); L(`M-30-26q-26-6-22-${32 + w}`, 6); if (st) L(`M-26-6l${st}6M22-6l${-st} 6`, 6); break }
    case 'shaker': g.rotate(o.r ?? 0); P('M-11 0h22l-4-32H-7zM-8-34h16q0-11-8-11t-8 11z'); break
    case 'spoon': g.rotate(o.r ?? 0); L('M0 0v-44', 5); g.beginPath(); g.ellipse(0, -50, 8, 11, 0, 0, 7); g.fill(); break
    case 'pan': g.rotate(o.r ?? 0); P('M-40-12h80l-8 12h-64zM40-12h48v6H40z'); break
    case 'pot': P('M-36-42h72v36q0 6-6 6h-60q-6 0-6-6zM-46-34h10v8h-10zM36-34h10v8H36zM-40-48h80v5h-80z'); L(`M-10-58q-8-11 0-22t0-20M12-58q-8-11 0-22t0-20`, 3); break
    case 'bowl': P('M-40-26h80q0 26-24 26h-32q-24 0-24-26z'); L('M-8-36q-6-9 0-18M8-36q-6-9 0-18', 2.6); break
    case 'peanut': P('M-22-4q-6-16 6-18 6 0 9 4 5-8 14-6 14 4 8 18-6 10-16 4-10 8-21-2z'); break
    case 'counter': P('M-190-96h380v12h-12V0h-14v-84h-308V0h-14v-84h-32z'); break
    case 'table': P('M-250-118h500v12q-10 26-20 0-10 26-20 0-10 26-20 0h-370q-10 26-20 0-10 26-20 0-10 26-20 0h-10zM-206-106h12V0h-12zM194-106h12V0h-12z'); break
    case 'piano': P('M-120-120h240v16h-14V0H94v-70H-94V0h-12v-104h-14zM-104-190h208v70h-208z'); hole(() => { for (let i = 0; i < 15; i++) g.fillRect(-100 + i * 13.4, -119, 9.5, 9) }); break
    case 'chair': P('M-32-150h10v66h52V0H20v-72h-42V0h-10z'); break
    case 'crayon': g.rotate(o.r ?? 0); P('M-4 0h8v-24l-4-8-4 8z'); break
    case 'candle': P('M-3-30h6v30h-6zM-14-4h28v4h-28z'); P(`M0-32c-7-7-4-12 ${Math.sin(now * 5) * 1.6}-20 5 8 8 14 0 20z`); break
    case 'you': { const b = Math.sin(now * 1.2) * 1.5; g.translate(0, b); P('M-60 0q-6-104 24-128 18-12 36-12t36 12Q66-104 60 0z'); g.beginPath(); g.ellipse(0, -172, 27, 33, 0, 0, 7); g.fill(); P('M-10-146h20v14h-20z'); break }
    case 'yourhand': P('M-24 60q-6-30-8-52-14-14-20-26 6-10 16-2l12 12-6-56q8-8 13 0l7 44 1-54q8-8 14 0l1 54 9-46q8-7 13 1l-6 52 10-22q9-4 11 6-8 34-18 50-2 20-6 40z'); break
  }
  g.restore()
}
