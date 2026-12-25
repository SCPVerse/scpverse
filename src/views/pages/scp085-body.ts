// Cassy in motion: a pose is never set, only wished for. Every part follows its wish on a spring of its own, feet stay
// planted where they land, the hips drop to reach the lower foot, and the ponytail arrives last.
import { bones, clamp, drawCassy, hash, LEG, mix, rest, smooth, type Bones, type G2, type Pose, type Pt } from './scp085-cassy'

/** Hands and feet are wished for around the body: l to her sides, f to where she faces, y from the hips or the floor. */
export interface Wish {
  yaw: number; twist: number; tilt: number; nod: number; lean: number; bend: number; shrug: number; hx: number; hh: number
  f0l: number; f0f: number; f0y: number; f1l: number; f1f: number; f1y: number; t0: number; t1: number
  h0l: number; h0f: number; h0y: number; h1l: number; h1f: number; h1y: number; p0: number; p1: number
  brow: number; sad: number; smile: number; open: number; lid: number; head: number; look: number
}
const REST: Wish = {
  yaw: 0.6, twist: 0, tilt: 0, nod: 0, lean: 0, bend: 0, shrug: 0, hx: 0, hh: 53.2,
  f0l: -3.2, f0f: 0.4, f0y: 0, f1l: 3.4, f1f: -0.4, f1y: 0, t0: 0, t1: 0,
  h0l: -9, h0f: 1, h0y: 2, h1l: 9, h1f: 1, h1y: 2, p0: 0, p1: 0,
  brow: 0, sad: 0, smile: 0.35, open: 0, lid: 1, head: 0, look: 1,
}
type Key = keyof Wish
const KEYS = Object.keys(REST) as Key[]
/** How fast and how loosely each part follows. */
const FEEL: Partial<Record<Key, [number, number]>> = {
  yaw: [9, 0.95], twist: [10, 0.7], tilt: [9, 0.62], nod: [11, 0.75], lean: [9, 0.66], bend: [6, 0.8], shrug: [13, 0.55], hx: [7, 0.8], hh: [13, 0.68],
  brow: [16, 0.8], sad: [8, 1], smile: [9, 0.9], open: [18, 0.8], lid: [30, 1], look: [6, 1],
}
const LIMB: [number, number] = [11.5, 0.72]
const FOOT: [number, number] = [18, 0.9]
const N = 9

export class Body {
  x = 0
  /** The floor under the middle of her, already smoothed. */
  y = 0
  /** World units for each of hers. */
  S = 2.4
  dir: 1 | -1 = 1
  /** What she is doing, asked again on every frame. */
  act: (t: number, w: Wish) => void = () => {}
  /** Where she looks, in the world. */
  look: { x: number; y: number } | null = null
  /** A hand held at a point of the world. */
  pin: [Pt | null, Pt | null] = [null, null]
  grip: [number, number] = [0, 0]
  over: [boolean, boolean] = [false, false]
  elbow: [number, number] = [0, 0]
  floor: (x: number) => number = () => 0
  calm = false
  /** Off the ground, in her units. */
  lift = 0
  pace = 1
  B: Bones = bones(rest())
  t = 0
  private c: Wish = { ...REST }
  private v = Object.fromEntries(KEYS.map((k) => [k, 0])) as unknown as Wish
  private w: Wish = { ...REST }
  private to: number | null = null
  private ok: (() => void) | null = null
  private vx = 0
  private gone = 0
  private walk = 0
  private lastPin: [Pt, Pt] = [[0, 0], [0, 0]]
  private hop: { t: number; d: number; h: number; a: number; b: number; ok: () => void } | null = null
  private pts: Pt[] = []
  private old: Pt[] = []
  private blink = 2
  private px = 0
  private lag = 0
  private vl = 0
  private vy = 0
  private toes: Pt = [0, 0]

  get walking() { return this.to !== null }
  get jumping() { return !!this.hop }
  head(): Pt { return [this.x + this.B.head[0] * this.S, this.y + this.B.head[1] * this.S] }
  hand(i: 0 | 1): Pt { return [this.x + this.B.wrist[i][0] * this.S, this.y + this.B.wrist[i][1] * this.S] }

  /** Walks there. Resolves on arrival, or straight away in calm mode, where she is simply there. */
  walkTo(x: number, pace = 1): Promise<void> {
    this.pace = pace
    this.ok?.()
    this.ok = null
    if (this.calm) {
      if (Math.abs(x - this.x) > 4) this.dir = x > this.x ? 1 : -1
      this.x = x
      this.y = this.floor(x)
      this.settle()
      return Promise.resolve()
    }
    if (Math.abs(x - this.x) < 5) return (this.to = null), Promise.resolve()
    this.to = x
    return new Promise((ok) => (this.ok = ok))
  }
  /** Keeps going towards a moving point, without promising to arrive. */
  lead(x: number) {
    if (this.calm) return
    this.pace = 1
    if (Math.abs(x - this.x) > 9 * this.S) this.to = x
  }
  stop() {
    this.to = null
    const f = this.ok
    this.ok = null
    f?.()
  }
  /** Bends, jumps, lands. */
  jump(h: number, to = this.x, d = 0.5): Promise<void> {
    if (this.calm) return this.walkTo(to)
    return new Promise((ok) => (this.hop = { t: 0, d, h, a: this.x, b: to, ok }))
  }
  /** Skips the springs: used on the first frame, and in calm mode. */
  settle() {
    this.wish()
    Object.assign(this.c, this.w)
    KEYS.forEach((k) => (this.v[k] = 0))
    this.y = this.floor(this.x)
    this.pts = []
    this.vx = this.walk = 0
    this.B = bones(this.pose())
  }
  private wish() {
    Object.assign(this.w, REST)
    const w = this.w
    w.yaw = this.dir * 0.62
    // the weight goes from one leg to the other now and then
    const a = this.calm ? 0.6 : Math.sin(this.t * 0.55) * 1.4
    const s = clamp(a, -1, 1)
    w.hx = s * 1.5
    w.tilt = -s * 0.035
    w.h0l -= s * 0.6
    w.shrug = this.calm ? 0 : Math.sin(this.t * 1.7) * 0.07
    this.act(this.t, w)
    if (this.walk > 0.02 || this.to !== null) {
      const k = this.to !== null ? 1 : this.walk
      w.yaw = mix(w.yaw, this.dir * 1.14, k)
      w.lean += this.dir * 0.05 * k * this.pace
      w.hx *= 1 - k
    }
  }
  private pose(): Pose {
    const { c, S } = this
    const P = rest()
    const s = Math.sin(c.yaw)
    const k = Math.cos(c.yaw)
    const local = (x: number) => (this.floor(this.x + x * S) - this.y) / S
    // the steps: each foot stays in the world for six tenths of the way, then swings past
    const ph = this.gone / 62
    const foot = (i: 0 | 1): { p: Pt; toe: number; down: boolean } => {
      const l = i ? c.f1l : c.f0l
      const f = i ? c.f1f : c.f0f
      const y = i ? c.f1y : c.f0y
      const sx = l * k + f * s
      let x = sx
      let up = y
      let toe = i ? c.t1 : c.t0
      let down = y < 0.5
      if (this.walk > 0.001) {
        const q = (((ph + i * 0.5) % 1) + 1) % 1
        const W = this.walk
        const st = 62 * 0.3 * Math.min(1, 0.55 + this.pace * 0.45)
        let gx: number
        let gy = 0
        let ga: number
        if (q < 0.6) {
          gx = st - (q / 0.6) * 2 * st
          ga = q < 0.1 ? -0.34 * (1 - q / 0.1) : q > 0.42 ? ((q - 0.42) / 0.18) * 0.62 : 0
          down = true
          if (q > 0.42) gy = ((q - 0.42) / 0.18) * 2.2
        } else {
          const g = (q - 0.6) / 0.4
          gx = -st + smooth(g) * 2 * st
          gy = Math.sin(g * Math.PI) * 6.2 * this.pace + 2.2 * (1 - g)
          ga = mix(0.62, -0.34, smooth(g))
          down = false
        }
        x = mix(sx, l * k * 0.6 + gx * this.dir, W)
        up = mix(y, gy, W) + Math.sin(W * Math.PI) * (this.to === null ? 1.6 : 0)
        toe = mix(toe, ga, W)
      }
      return { p: [x, local(x) - up - this.lift], toe: toe + this.toes[i], down }
    }
    const a = foot(0)
    const b = foot(1)
    P.feet = [a.p, b.p]
    P.toe = [a.toe, b.toe]
    P.yaw = c.yaw
    P.lean = c.lean
    P.bend = c.bend
    P.shrug = c.shrug
    P.hx = c.hx * k + (1 - Math.abs(k)) * 0
    const bob = -1.5 * Math.cos(4 * Math.PI * (ph - 0.05)) - 0.9
    P.hh = c.hh + (this.walk ? bob * this.walk : 0) + this.lift
    // on a slope the hips come down until the lower foot arrives
    for (const q of [a, b]) if (q.down && !this.hop) {
      const d = q.p[0] - P.hx
      P.hh = Math.min(P.hh, 1.6 + Math.sqrt(Math.max(200, (LEG * 0.996) ** 2 - d * d)) - (q.p[1] - 3.4))
    }
    const sw = Math.cos(ph * Math.PI * 2) * this.walk
    P.twist = c.twist + sw * 0.2 * this.dir
    const hands = [0, 1].map((i): Pt => {
      const l = i ? c.h1l : c.h0l
      const f = (i ? c.h1f : c.h0f) + (i ? sw : -sw) * 12.5 * (0.6 + this.pace * 0.4)
      const y = (i ? c.h1y : c.h0y) - Math.abs(sw) * 1.8
      const q: Pt = [P.hx + l * k + f * s + (c.lean * 22), -P.hh + y]
      const w = smooth(i ? c.p1 : c.p0)
      const pn = this.lastPin[i]
      return [mix(q[0], (pn[0] - this.x) / S, w), mix(q[1], (pn[1] - this.y) / S, w)]
    }) as [Pt, Pt]
    P.hands = hands
    P.grip = this.grip
    P.over = this.over
    P.elbow = this.elbow
    P.head = c.head
    P.tilt = c.tilt
    P.nod = c.nod
    P.brow = c.brow
    P.sad = c.sad
    P.smile = c.smile
    P.open = Math.max(0, c.open)
    P.lid = this.blink < 0 ? 0.05 : c.lid
    P.lag = clamp(this.lag, -7, 7)
    if (this.look) {
      const [hx, hy] = this.head()
      P.gx = clamp((this.look.x - hx) / S / 34, -1, 1) * c.look
      P.gy = clamp((this.look.y - hy) / S / 34, -1, 1) * c.look
    }
    if (this.pts.length) P.tail = this.pts.map(([x, y]) => [(x - this.x) / S, (y - this.y) / S])
    return P
  }

  update(dt: number) {
    dt = Math.min(dt, 0.05)
    this.t += dt
    const { S } = this
    // ---- the way there
    if (this.to !== null && !this.hop) {
      const d = this.to - this.x
      if (Math.abs(d) > 2) this.dir = d > 0 ? 1 : -1
      const top = 108 * S * this.pace
      const brake = Math.sqrt(2 * 230 * S * this.pace * Math.max(0, Math.abs(d) - 0.5))
      // she turns before she leaves
      const turned = Math.sin(this.c.yaw) * this.dir > 0.25 ? 1 : 0
      const want = Math.min(top, brake) * this.dir * turned
      this.vx += clamp(want - this.vx, -520 * S * dt, 520 * S * dt)
      if (Math.abs(d) < 1.6) {
        this.x = this.to
        this.vx = 0
        this.stop()
      }
    } else this.vx *= Math.exp(-dt * 16)
    if (!this.hop) {
      this.x += this.vx * dt
      this.gone += (Math.abs(this.vx) * dt) / S / Math.min(1, 0.55 + this.pace * 0.45)
    }
    this.walk += clamp((Math.abs(this.vx) > 9 * S ? 1 : 0) - this.walk, -dt * 5, dt * 6)
    // ---- the jump
    this.toes = [0, 0]
    let squash = 0
    if (this.hop) {
      const h = this.hop
      h.t += dt
      const pre = 0.17
      const post = 0.2
      if (h.t < pre) squash = smooth(h.t / pre) * 15
      else if (h.t < pre + h.d) {
        const k = (h.t - pre) / h.d
        this.lift = Math.sin(k * Math.PI) * h.h
        this.x = mix(h.a, h.b, k)
        this.toes = [0.75 * Math.sin(k * Math.PI), 0.9 * Math.sin(k * Math.PI)]
        squash = k > 0.8 ? 0 : 4 * Math.sin(k * Math.PI)
      } else {
        this.lift = 0
        this.x = h.b
        squash = Math.sin(((h.t - pre - h.d) / post) * Math.PI) * 13
        if (h.t > pre + h.d + post) {
          this.hop = null
          h.ok()
        }
      }
    }
    // ---- the floor under her
    const fy = this.floor(this.x)
    if (this.calm) this.y = fy
    else {
      const m = Math.max(1, Math.ceil(dt * 120))
      for (let i = 0; i < m; i++) {
        this.vy += ((900 * (fy - this.y) - 52 * this.vy) * dt) / m
        this.y += (this.vy * dt) / m
      }
    }
    // ---- wishes and springs
    this.wish()
    const w = this.w
    w.hh -= squash
    if (squash > 3 && this.hop && this.hop.t < 0.17) (w.h0f = w.h1f = -11), (w.h0y = w.h1y = 0), (w.lean += this.dir * 0.14)
    else if (this.lift > 3 && !this.pin[0] && !this.pin[1]) (w.h0l = -21), (w.h1l = 21), (w.h0y = w.h1y = -13), (w.h0f = w.h1f = 4)
    for (const i of [0, 1] as const) {
      const p = this.pin[i]
      if (p) this.lastPin[i] = p
      w[i ? 'p1' : 'p0'] = p ? 1 : 0
    }
    if (this.look && w.look > 0.05) {
      const [hx, hy] = this.head()
      const dx = (this.look.x - hx) / S
      const dy = (this.look.y - hy) / S
      const a = clamp(Math.atan2(dx, 46), w.yaw - 1.25, w.yaw + 1.25)
      w.head += mix(w.yaw, a, w.look)
      w.nod += clamp(dy / 95, -0.75, 0.85) * w.look
      w.tilt += clamp(dx / 400, -0.06, 0.06)
    } else w.head += w.yaw
    const n = Math.max(1, Math.ceil(dt * 120))
    const q = dt / n
    for (const k of KEYS) {
      const [f, z] = k === 'head' ? [10, 0.82] : k === 'p0' || k === 'p1' ? [12, 1] : FEEL[k] ?? (k[0] === 'h' ? LIMB : FOOT)
      if (this.calm) this.c[k] = w[k]
      else for (let i = 0; i < n; i++) {
        this.v[k] += (f * f * 1.6 * (w[k] - this.c[k]) - 2 * z * f * 1.265 * this.v[k]) * q
        this.c[k] += this.v[k] * q
      }
    }
    // ---- blinking
    this.blink -= dt
    if (this.blink < -0.11 || (this.calm && this.blink < 0)) this.blink = 1.8 + hash(this.t) * 3.6
    // ---- what hangs from her
    const hv = (this.x - this.px) / S / dt
    this.px = this.x
    this.vl += (-hv * 0.045 * 190 - this.lag * 190 - this.vl * 17) * dt
    this.lag = this.calm ? 0 : this.lag + this.vl * dt
    this.B = bones(this.pose())
    this.hair(dt)
  }
  private hair(dt: number) {
    const { S } = this
    const at: Pt = [this.x + this.B.band[0] * S, this.y + this.B.band[1] * S]
    const out = -Math.sin(this.c.head)
    const seg = 4 * S
    if (!this.pts.length) {
      this.pts = Array.from({ length: N }, (_, i): Pt => [at[0] + (out * Math.min(i, 2) * 1.2 + Math.cos(this.c.head) * Math.min(i, 2) * 1.1) * S, at[1] + i * seg])
      this.old = this.pts.map((p) => [...p] as Pt)
    }
    const { pts, old } = this
    if (this.calm) {
      this.pts = []
      return void (this.pts = Array.from({ length: N }, (_, i): Pt => [at[0] + (out * Math.min(i, 2) * 1.6 + Math.cos(this.c.head) * Math.min(i, 2) * 1.3) * S, at[1] + i * seg]))
    }
    const n = Math.max(1, Math.ceil(dt * 120))
    const q = dt / n
    for (let j = 0; j < n; j++) {
      for (let i = 1; i < N; i++) {
        const [x, y] = pts[i]
        const damp = 0.982
        const vx = (x - old[i][0]) * damp
        const vy = (y - old[i][1]) * damp
        old[i] = [x, y]
        pts[i] = [x + vx + Math.sin(this.t * 1.3 + i * 0.5) * 9 * S * q * q * i, y + vy + 1150 * S * q * q]
      }
      pts[0] = at
      // it leaves the band away from the head before it falls
      const w: Pt = [at[0] + (out * 3 + Math.cos(this.c.head) * 2.4) * S, at[1] - 0.6 * S]
      pts[1] = [mix(pts[1][0], w[0], 0.32), mix(pts[1][1], w[1], 0.32)]
      for (let m = 0; m < 5; m++) for (let i = 1; i < N; i++) {
        const a = pts[i - 1]
        const b = pts[i]
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
        const e = (d - seg) / d
        const k = i === 1 ? 1 : 0.5
        const dx = (b[0] - a[0]) * e
        const dy = (b[1] - a[1]) * e
        pts[i] = [b[0] - dx * k, b[1] - dy * k]
        if (i > 1) pts[i - 1] = [a[0] + dx * 0.5, a[1] + dy * 0.5]
      }
    }
  }
  /** Draws her where she stands, `t` picks which of the drawings of the moment. */
  draw(g: G2, o: { boil?: number; alpha?: number } = {}) {
    g.save()
    g.globalAlpha *= o.alpha ?? 1
    g.translate(this.x, this.y)
    g.scale(this.S, this.S)
    this.B = drawCassy(g, this.pose(), { seed: this.calm ? 1 : Math.floor(this.t * 8), boil: this.calm ? 0 : o.boil ?? 0.17 })
    g.restore()
  }
}
