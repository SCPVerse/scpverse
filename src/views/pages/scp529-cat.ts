// SCP-529: Josie, drawn hair by hair from a pose. She faces left; the ground is y = 0 and up is negative.
// She ends where her ribs end. There is nothing past that to draw: no tail, no back legs, no shadow of them.
// Every picture is a function of the pose alone (the page moves it with springs, the tape with time).
type G = CanvasRenderingContext2D
export type Pt = [number, number]

export interface Pose {
  /** Chest (between the shoulders) and the middle of the place where she ends. */
  cx: number; cy: number; ex: number; ey: number
  /** How much the middle of the back rises. */
  arch: number
  /** The head, from the chest. */
  hx: number; hy: number
  /** Tilt; -1 looks where she walks, 0 looks at us, 1 looks back along herself; -1 up, 1 down. */
  roll: number; yaw: number; pitch: number
  /** 0 open, 1 closed. */
  lid: number
  pupil: number; gx: number; gy: number
  /** 1 forward, 0 at rest, -1 flat. Left and right on the screen. */
  earL: number; earR: number
  mouth: number
  whisk: number
  /** Near paw and far paw, on the ground at y = 0. */
  nx: number; ny: number; fx: number; fy: number
  /** 1: the forearms lie folded under the chest. */
  fold: number
  claw: number
  /** Chest filled with air, 0 to 1. */
  air: number
}
export const STAND: Pose = { cx: 0, cy: -146, ex: 168, ey: -150, arch: 4, hx: -60, hy: -74, roll: 0, yaw: -0.25, pitch: 0, lid: 0.12, pupil: 0.5, gx: 0, gy: 0, earL: 0.2, earR: 0.2, mouth: 0, whisk: 0, nx: -6, ny: 0, fx: 22, fy: -3, fold: 0, claw: 0, air: 0 }
export const SIT: Pose = { ...STAND, cx: 6, cy: -150, ex: 104, ey: -76, arch: 13, hx: -34, hy: -88, nx: -10, fx: 14 }
export const LOAF: Pose = { ...STAND, cx: 0, cy: -66, ex: 156, ey: -62, arch: 13, hx: -56, hy: -62, nx: -52, ny: 0, fx: -30, fy: -4, fold: 1 }
export const SLEEP: Pose = { ...LOAF, cy: -60, ey: -58, arch: 11, hx: -76, hy: 4, roll: -0.12, yaw: -0.2, pitch: 0.34, lid: 1, earL: -0.1, earR: -0.1, nx: -70, fx: -44 }
export const STRETCH: Pose = { ...STAND, cx: -10, cy: -74, ex: 142, ey: -168, arch: -10, hx: -62, hy: -36, pitch: -0.4, lid: 0.9, nx: -108, fx: -84, fy: -3 }

const STEP = 78
/** Her legs and the sway of her back while she walks: two feet on the floor, and the time of four. */
export const gait = (p: Pose, phase: number): Pose => {
  const foot = (o: number): Pt => {
    const k = phase + o - Math.floor(phase + o)
    if (k < 0.6) return [4 - STEP / 2 + (STEP * k) / 0.6, 0]
    const m = (k - 0.6) / 0.4
    return [4 + STEP / 2 - STEP * (m * m * (3 - 2 * m)), -Math.sin(m * Math.PI) * 26]
  }
  const [a, b] = [foot(0), foot(0.5)]
  const sway = phase * Math.PI * 4
  return { ...p, nx: a[0], ny: a[1], fx: b[0] + 14, fy: b[1] - 3, cy: p.cy + Math.sin(sway) * 4, ey: p.ey + Math.sin(sway + 1.9) * 5, hy: p.hy - Math.sin(sway) * 3 }
}
/** How far the phase goes for each unit walked, so that the feet do not slide. */
export const PER = 0.6 / STEP
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ss = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }

/** Greys, from the darkest stripe to the chin. */
const N = 15
const RAMP = [[43, 43, 49], [90, 92, 99], [139, 141, 146], [184, 184, 184], [238, 234, 226]]
const tone = (k: number, m = 1) => {
  const q = clamp(k) * (RAMP.length - 1)
  const i = Math.min(RAMP.length - 2, Math.floor(q))
  return `rgb(${RAMP[i].map((c, j) => Math.round(mix(c, RAMP[i + 1][j], q - i) * m)).join(' ')})`
}
const INK = Array.from({ length: N }, (_, i) => tone(i / (N - 1)))
const FAR = Array.from({ length: N }, (_, i) => tone(i / (N - 1), 0.72))
const bucket = (k: number) => Math.round(clamp(k) * (N - 1))

// ------------------------------------------------------------------ the coat
/** One hair: where it grows (a, b, c mean something else on each part), how long, its grey, and how ruffled it is now. */
interface Hair { a: number; b: number; c: number; l: number; k: number; r: number; w: number }
const bodyTone = (s: number, v: number) => {
  // mackerel stripes run down from the back and break up before the belly
  const wob = Math.sin(v * 2.3 + s * 5) * 0.1 + Math.sin(s * 23) * 0.03
  const st = Math.sin((s * 4.3 + wob) * Math.PI * 2)
  const broken = ss(0.94, 0.3, v) * (0.75 + 0.25 * Math.sin(v * 9 + Math.floor(s * 4.3 + wob) * 2.4))
  const dark = ss(0.12, 0.6, st) * broken
  const back = ss(-0.72, -0.96, v)
  const base = mix(0.6, 0.88, ss(0.42, 0.95, v))
  return mix(base, 0.06, Math.max(dark * 0.95, back * 0.7)) - ss(0.55, 1, v) * 0.16 + ss(-0.1, -0.8, v) * 0.05
}
const COAT: Hair[] = Array.from({ length: 2500 }, (_, i) => {
  const a = -0.12 + rnd(i) * 1.12
  const b = Math.sin((rnd(i + 5000) - 0.5) * Math.PI)
  return { a, b, c: 0, l: 9 + rnd(i + 7000) * 8, k: bucket(bodyTone(a, b) + (rnd(i + 3000) - 0.5) * 0.17), r: 0, w: (rnd(i + 2000) - 0.5) * 0.5 }
})
/** Face, at rest: x and y from -1 to 1, y down. */
const faceTone = (x: number, y: number, z: number) => {
  const ax = Math.abs(x)
  if (z < 0) return 0.5 + 0.12 * Math.sin(y * 12)
  let k = 0.55
  // the M over the eyes, and the lines that climb from it
  if (y < -0.2) k = mix(k, 0.1, ss(0.1, 0.55, Math.cos(ax * 15.5 + (y + 0.2) * 1.6)) * ss(-0.18, -0.34, y) * ss(0.82, 0.5, ax))
  // pale round the eyes
  const e = Math.hypot((ax - 0.4) / 1.25, y + 0.05)
  k = mix(k, 0.86, ss(0.36, 0.24, e) * 0.85)
  // two lines back from the corner of each eye
  if (ax > 0.5) k = mix(k, 0.12, ss(0.35, 0.8, Math.sin((y - ax * 0.34 + 0.12) * 15)) * ss(0.52, 0.68, ax) * ss(-0.24, -0.1, y) * ss(0.72, 0.5, y))
  // muzzle and chin
  k = mix(k, 0.97, ss(0.56, 0.3, Math.hypot(ax * 1.05, y - 0.46)))
  // the bridge of the nose
  if (ax < 0.17 && y > -0.28 && y < 0.24) k = mix(k, 0.5, ss(0.17, 0.08, ax) * 0.8)
  return k - ss(0.55, 1, y) * 0.1
}
const FACE: Hair[] = Array.from({ length: 1500 }, (_, i) => {
  // points spread evenly over the front three quarters of a ball
  const z = 1 - ((i + 0.5) / 1500) * 1.5
  const t = i * 2.39996
  const r = Math.sqrt(1 - z * z)
  const [x, y] = [Math.cos(t) * r, Math.sin(t) * r]
  return { a: x, b: y, c: z, l: 0.1 + rnd(i + 800) * 0.09 + ss(0.75, 0, z) * 0.07, k: bucket(faceTone(x, y, z) + (rnd(i + 300) - 0.5) * 0.14), r: 0, w: (rnd(i + 2600) - 0.5) * 0.5 }
})
const NECK: Hair[] = Array.from({ length: 620 }, (_, i) => {
  const a = rnd(i + 11)
  const b = Math.sin((rnd(i + 611) - 0.5) * Math.PI)
  // collar lines on the side, a pale bib in front (b = 1 is the throat)
  const k = mix(mix(0.58, 0.14, ss(0.3, 0.8, Math.sin(a * 13 + b * 2)) * ss(0.5, 0.1, b) * 0.8), 0.92, ss(0.2, 0.75, b))
  return { a, b, c: 0, l: 16 + rnd(i + 911) * 14, k: bucket(k + (rnd(i + 77) - 0.5) * 0.16), r: 0, w: (rnd(i + 1200) - 0.5) * 0.7 }
})
const LEG: Hair[] = Array.from({ length: 300 }, (_, i) => {
  const a = rnd(i + 21)
  const b = Math.sin((rnd(i + 821) - 0.5) * Math.PI)
  const k = mix(mix(0.6, 0.94, ss(0.7, 0.96, a)), 0.14, ss(0.25, 0.75, Math.sin(a * 21 + b * 0.8)) * ss(0.86, 0.72, a) * 0.85)
  return { a, b, c: 0, l: 9 + rnd(i + 41) * 7, k: bucket(k + (rnd(i + 97) - 0.5) * 0.15 - Math.abs(b) * 0.05), r: 0, w: (rnd(i + 1300) - 0.5) * 0.5 }
})
/** Strokes of one part, sorted by grey: one path for each. */
const paths = () => Array.from({ length: N }, () => [] as number[])
const comb = (g: G, q: number[][], ink: string[], w: number, darkOnTop = true) => {
  g.lineCap = 'round'
  g.lineWidth = w
  for (let n = 0; n < N; n++) {
    const i = darkOnTop ? N - 1 - n : n
    const p = q[i]
    if (!p.length) continue
    g.strokeStyle = ink[i]
    g.beginPath()
    for (let j = 0; j < p.length; j += 4) g.moveTo(p[j], p[j + 1]), g.lineTo(p[j + 2], p[j + 3])
    g.stroke()
  }
}

// ------------------------------------------------------------------ her shape
const HEAD = 60
const radius = (s: number, air: number) => (s < 0 ? 60 : mix(60, 53, ss(0.1, 0.85, s))) * (1 + air * 0.035 * Math.sin(clamp(s + 0.1) * Math.PI))
/** The thin side of the dark disc: she is seen a little from behind. */
const DISC = 0.27
const endR = (p: Pose) => radius(1, p.air)
const spine = (p: Pose, s: number): [number, number, number, number] => {
  const mx = (p.cx + p.ex) / 2 - (p.ey - p.cy) * 0.1
  const my = (p.cy + p.ey) / 2 - p.arch * 2
  const x = (1 - s) ** 2 * p.cx + 2 * s * (1 - s) * mx + s * s * p.ex
  const y = (1 - s) ** 2 * p.cy + 2 * s * (1 - s) * my + s * s * p.ey
  const dx = 2 * (1 - s) * (mx - p.cx) + 2 * s * (p.ex - mx)
  const dy = 2 * (1 - s) * (my - p.cy) + 2 * s * (p.ey - my)
  const d = Math.hypot(dx, dy) || 1
  return [x, y, dx / d, dy / d]
}
/** A point of the flank: s from the chest (0) to the end (1), v from the back (-1) to the belly (1). */
export const skin = (p: Pose, s: number, v: number): Pt => {
  const [x, y, tx, ty] = spine(p, s)
  const r = radius(s, p.air)
  return [x - ty * r * v, y + tx * r * v]
}
/** Where a point falls along her: s past 1 is where a whole cat would go on. */
export const along = (p: Pose, x: number, y: number): { s: number; v: number } => {
  const [ex, ey, tx, ty] = spine(p, 1)
  const past = (x - ex) * tx + (y - ey) * ty
  if (past > 0) return { s: 1 + past / 168, v: ((x - ex) * -ty + (y - ey) * tx) / radius(1, 0) }
  let best = { s: 0, v: 9, d: 1e9 }
  for (let i = 0; i <= 24; i++) {
    const [sx, sy, ux, uy] = spine(p, i / 24)
    const d = Math.hypot(x - sx, y - sy)
    if (d < best.d) best = { s: i / 24, v: ((x - sx) * -uy + (y - sy) * ux) / radius(i / 24, 0), d }
  }
  return best
}
export const headAt = (p: Pose): Pt => [p.cx + p.hx, p.cy + p.hy]

/** The hand on her, in her own measures: where it is and how fast it goes. */
export interface Touch { x: number; y: number; vx: number; vy: number; on: number }
export interface Look { touch?: Touch | null; /** Seconds, for the shiver of a purr. */ t?: number; purr?: number; calm?: boolean; dt?: number; /** Only the shape, in one colour. */ flat?: string }

const RUB = 44
/** The hair under a hand goes with the hand, and takes a moment to lie down again. */
const lay = (h: Hair, x: number, y: number, dx: number, dy: number, o: Look, id: number): Pt => {
  const q = o.touch
  if (q && q.on > 0) {
    const d = (x - q.x) ** 2 + (y - q.y) ** 2
    if (d < RUB * RUB) {
      const sp = Math.hypot(q.vx, q.vy)
      if (sp > 24) {
        const want = Math.atan2(dx * q.vy - dy * q.vx, dx * q.vx + dy * q.vy)
        const k = (1 - Math.sqrt(d) / RUB) * Math.min(1, sp / 160) * 0.4 * q.on
        h.r += (clamp(want, -2.1, 2.1) - h.r) * k
      }
    }
  }
  if (o.dt) h.r *= Math.exp(-o.dt * 1.5)
  const a = (o.dt ? h.r : 0) + h.w * 0.5 + (o.purr ? Math.sin((o.t ?? 0) * 158 + id) * 0.07 * o.purr : 0)
  const [c, s] = [Math.cos(a), Math.sin(a)]
  return [dx * c - dy * s, dx * s + dy * c]
}

/** A soft tapered tube through some points. Leaves the path open for a fill. */
const tube = (g: G, pts: Pt[], rs: number[]) => {
  const n = pts.length
  const nor = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] as Pt })
  g.beginPath()
  for (let i = 0; i < n; i++) g.lineTo(pts[i][0] + nor[i][0] * rs[i], pts[i][1] + nor[i][1] * rs[i])
  for (let i = n - 1; i >= 0; i--) g.lineTo(pts[i][0] - nor[i][0] * rs[i], pts[i][1] - nor[i][1] * rs[i])
  g.closePath()
  return nor
}

function leg(g: G, p: Pose, far: boolean, o: Look) {
  const [px, py] = far ? [p.fx, p.fy] : [p.nx, p.ny]
  const sh: Pt = [p.cx + (far ? 16 : 2), p.cy + mix(14, 22, p.fold)]
  const wrist: Pt = [px + 5, py - 15]
  // two bones; the elbow points back, or lies on the ground
  const [A, B] = [66, 66]
  const dx = wrist[0] - sh[0], dy = wrist[1] - sh[1]
  const d = Math.min(A + B - 0.5, Math.hypot(dx, dy) || 1)
  const a = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1))
  const base = Math.atan2(dy, dx)
  let el: Pt = [sh[0] + Math.cos(base - a) * A, sh[1] + Math.sin(base - a) * A]
  el = [mix(el[0], p.cx + (far ? 26 : 20), p.fold), mix(el[1], -20, p.fold)]
  /** Through the elbow, rounded. */
  const bez = (t: number): Pt => {
    const q = (u: number, b: number, c: number) => { const m = (u + c) / 2; return (1 - t) ** 2 * u + 2 * t * (1 - t) * ((2 * b - m) * 0.72 + m * 0.28) + t * t * c }
    return [q(sh[0], el[0], wrist[0]), q(sh[1], el[1], wrist[1])]
  }
  const K = 14
  const pts = Array.from({ length: K + 1 }, (_, i) => bez(i / K))
  const rs = pts.map((_, i) => { const t = i / K; return mix(mix(31, 19, ss(0, 0.5, t)), 14.5, ss(0.45, 0.95, t)) })
  const ink = far ? FAR : INK
  const nor = tube(g, pts, rs)
  g.fillStyle = o.flat ?? ink[8]
  g.fill()
  g.fillStyle = o.flat ?? ink[12]
  g.beginPath()
  g.ellipse(px - 5, py - 11, 23, 12.5, 0, 0, 7)
  g.fill()
  g.beginPath()
  g.ellipse(px + 4, py - 15, 16, 14, 0, 0, 7)
  g.fill()
  if (o.flat) return
  const q = paths()
  LEG.forEach((h, i) => {
    const t = h.a * K
    const j = Math.min(K - 1, Math.floor(t))
    const f = t - j
    const x = mix(pts[j][0], pts[j + 1][0], f), y = mix(pts[j][1], pts[j + 1][1], f)
    const r = mix(rs[j], rs[j + 1], f)
    const [u, v] = nor[j]
    const e = lay(h, x + u * r * h.b, y + v * r * h.b, v, -u, o, i)
    q[h.k].push(x + u * r * h.b, y + v * r * h.b, x + u * r * h.b + e[0] * h.l, y + v * r * h.b + e[1] * h.l)
  })
  comb(g, q, ink, 2.2)
  // the paw over the end of the hairs, pale, with its toes
  g.fillStyle = ink[13]
  g.beginPath()
  g.ellipse(px - 6, py - 10.5, 22, 11.5, 0, 0, 7)
  g.fill()
  g.strokeStyle = ink[6]
  g.lineWidth = 2
  g.beginPath()
  for (const k of [-17, -8]) g.moveTo(px + k + 1, py - 12), g.quadraticCurveTo(px + k - 2, py - 6, px + k, py - 1.5)
  g.stroke()
  if (p.claw > 0.05 && !far) {
    g.strokeStyle = '#fffaf0'
    g.lineWidth = 2.6
    g.beginPath()
    for (const k of [-25, -18, -10, -2]) g.moveTo(px + k, py - 8), g.quadraticCurveTo(px + k - 8 * p.claw, py - 7, px + k - 9 * p.claw, py + 2 * p.claw)
    g.stroke()
  }
}

function body(g: G, p: Pose, o: Look) {
  const K = 22
  g.beginPath()
  for (let i = K; i >= 0; i--) g.lineTo(...skin(p, i / K, -1))
  const [cx, cy, tx, ty] = spine(p, 0)
  const a = Math.atan2(ty, tx)
  g.arc(cx, cy, radius(0, p.air), a - Math.PI / 2, a + Math.PI / 2, true)
  for (let i = 0; i <= K; i++) g.lineTo(...skin(p, i / K, 1))
  g.closePath()
  if (o.flat) return void ((g.fillStyle = o.flat), g.fill())
  const top = skin(p, 0.5, -1), low = skin(p, 0.5, 1)
  const f = g.createLinearGradient(top[0], top[1], low[0], low[1])
  f.addColorStop(0, '#5d5f66')
  f.addColorStop(0.35, '#85878d')
  f.addColorStop(0.8, '#b1b0ae')
  f.addColorStop(1, '#8f8e8e')
  g.fillStyle = f
  g.fill()
  const q = paths()
  const [ex, ey, ex1, ey1] = spine(p, 1)
  const rim = DISC * endR(p)
  COAT.forEach((h, i) => {
    let x: number, y: number, dx: number, dy: number
    if (h.a < 0) {
      // the round of the chest, in front of the shoulder
      const r = 60 * Math.sqrt(Math.max(0, 1 - h.b * h.b)) * (-h.a / 0.12)
      x = cx - tx * r - ty * 60 * h.b
      y = cy - ty * r + tx * 60 * h.b
      ;[dx, dy] = [tx, ty]
    } else {
      ;[x, y] = skin(p, h.a, h.b)
      const [, , ux, uy] = spine(p, h.a)
      ;[dx, dy] = [ux, uy]
    }
    // the coat falls a little towards the belly
    const sag = 0.2 + h.b * 0.12
    const e = lay(h, x, y, dx - dy * sag, dy + dx * sag, o, i)
    let l = h.l
    if (h.a > 0.8) {
      // it stops clean at the edge, all the way round
      const room = (ex - x) * ex1 + (ey - y) * ey1 - rim * Math.sqrt(Math.max(0, 1 - h.b * h.b))
      const go = e[0] * ex1 + e[1] * ey1
      if (room <= 0) return
      if (go > 0) l = Math.min(l, room / go)
    }
    q[h.k].push(x, y, x + e[0] * l, y + e[1] * l)
  })
  comb(g, q, INK, 2.5)
}
/** Where she ends. Black, and no light comes back: one flat colour with nothing on it. */
function dark(g: G, p: Pose, press: number) {
  const [x, y, tx, ty] = spine(p, 1)
  const r = endR(p)
  g.fillStyle = '#000'
  g.beginPath()
  g.ellipse(x - tx * press * 5, y - ty * press * 5, r * DISC * (1 - press * 0.16), r + 0.6, Math.atan2(ty, tx), 0, 7)
  g.fill()
}

function neck(g: G, p: Pose, o: Look) {
  const [hx, hy] = headAt(p)
  const [ax, ay] = [p.cx - 6, p.cy + 6]
  const d = Math.hypot(hx - ax, hy - ay) || 1
  const [ux, uy] = [(ax - hx) / d, (ay - hy) / d]
  const pts: Pt[] = [0, 0.25, 0.5, 0.75, 1].map((t) => [mix(hx, ax, t * 0.72), mix(hy, ay, t * 0.72)])
  tube(g, pts, [42, 43, 45, 47, 49])
  g.fillStyle = o.flat ?? '#8b8d92'
  g.fill()
  if (o.flat) return
  const q = paths()
  NECK.forEach((h, i) => {
    const r = mix(42, 56, h.a) * (1 - ss(0.62, 1, h.a) * ss(0.1, 0.8, h.b) * 0.5)
    // the throat is on the side she faces
    const x = mix(hx, ax, h.a * 1.18) - uy * r * h.b
    const y = mix(hy, ay, h.a * 1.18) + ux * r * h.b
    const e = lay(h, x, y, ux, uy, o, i)
    q[h.k].push(x, y, x + e[0] * h.l, y + e[1] * h.l)
  })
  comb(g, q, INK, 2.4)
}

function head(g: G, p: Pose, o: Look) {
  const [hx, hy] = headAt(p)
  const [cy, sy] = [Math.cos(p.yaw * 1.02), Math.sin(p.yaw * 1.02)]
  const [cp, sp] = [Math.cos(p.pitch * 0.62), Math.sin(p.pitch * 0.62)]
  /** From the head at rest (x right, y down, z to us) to the picture; third value: how much it faces us. */
  const at = (x: number, y: number, z: number): [number, number, number] => {
    const y1 = y * cp + z * sp
    const z1 = z * cp - y * sp
    return [(x * cy + z1 * sy) * HEAD * 1.06, y1 * HEAD * 0.93, z1 * cy - x * sy]
  }
  g.save()
  g.translate(hx, hy)
  g.rotate(p.roll)
  // ---- ears, behind the head
  for (const side of [-1, 1]) {
    const e = side < 0 ? p.earL : p.earR
    const back = clamp(-e), fwd = clamp(e)
    const tip = at(side * mix(mix(0.74, 0.66, fwd), 1.36, back), mix(mix(-1.5, -1.56, fwd), -0.62, back), mix(0.02, -0.35, back))
    const inn = at(side * 0.16, mix(-0.86, -0.8, back), 0.18)
    const out = at(side * 0.93, mix(-0.32, -0.12, back), 0.02)
    const m: Pt = [(inn[0] + out[0]) / 2, (inn[1] + out[1]) / 2]
    const ear = (k: number, c: string) => {
      const f = (q: number[]): Pt => [mix(m[0], q[0], k), mix(m[1] + (1 - k) * 4, q[1], k)]
      const [a, b, t] = [f(inn), f(out), f(tip)]
      g.fillStyle = c
      g.beginPath()
      g.moveTo(...a)
      g.quadraticCurveTo(mix(a[0], t[0], 0.36) - side * 4, mix(a[1], t[1], 0.62) - 3, t[0], t[1])
      g.quadraticCurveTo(mix(b[0], t[0], 0.62) + side * 9 * k, mix(b[1], t[1], 0.5) - 5, b[0], b[1])
      g.closePath()
      g.fill()
    }
    ear(1, o.flat ?? '#4b4c53')
    if (o.flat) continue
    ear(0.86, '#8f8b8e')
    if (back < 0.85) {
      ear(0.7, '#d99a92')
      // pale tufts that grow from the inner edge
      g.strokeStyle = '#eae5db'
      g.lineWidth = 2
      g.beginPath()
      for (let i = 0; i < 9; i++) {
        const k = i / 8
        const x = mix(inn[0], tip[0], k * 0.5) + side * 3, y = mix(inn[1], tip[1], k * 0.5) + 5
        g.moveTo(x, y)
        g.quadraticCurveTo(x + side * 9, y - 6, x + side * (17 - k * 6), y - 5 - k * 5)
      }
      g.stroke()
    }
  }
  // ---- the ball of the head, with cheeks
  g.fillStyle = o.flat ?? '#8b8d92'
  g.beginPath()
  g.ellipse(0, 0, HEAD * 1.05, HEAD * 0.93, 0, 0, 7)
  g.fill()
  for (const side of [-1, 1]) {
    const c = at(side * 0.6, 0.34, 0.5)
    g.beginPath()
    g.ellipse(c[0] * 0.93, c[1], 24, 22, 0, 0, 7)
    g.fill()
  }
  if (o.flat) return void g.restore()
  const q = paths()
  let touch: Touch | null = null
  if (o.touch && o.touch.on > 0) {
    const [c, s] = [Math.cos(-p.roll), Math.sin(-p.roll)]
    const [x, y, u, v] = [o.touch.x - hx, o.touch.y - hy, o.touch.vx, o.touch.vy]
    touch = { on: o.touch.on, x: x * c - y * s, y: x * s + y * c, vx: u * c - v * s, vy: u * s + v * c }
  }
  const lo = { ...o, touch }
  // hair grows away from the nose
  FACE.forEach((h, i) => {
    const r = at(h.a, h.b, h.c)
    if (r[2] < -0.12) return
    const d = h.b * 0.26 + h.c * 0.966
    let [tx, ty, tz] = [h.a * d, h.b * d - 0.26, h.c * d - 0.966]
    const m = Math.hypot(tx, ty, tz) || 1
    ;[tx, ty, tz] = [tx / m, ty / m, tz / m]
    const b = at(h.a + tx * h.l, h.b + ty * h.l, h.c + tz * h.l)
    const [dx, dy] = [b[0] - r[0], b[1] - r[1]]
    const l = Math.hypot(dx, dy) || 1
    const e = lay(h, r[0], r[1], dx / l, dy / l, lo, i)
    q[h.k].push(r[0], r[1], r[0] + e[0] * l, r[1] + e[1] * l)
  })
  comb(g, q, INK, 2.3, false)

  // ---- muzzle
  const nose = at(0, 0.24, 1.12)
  const lip = at(0, 0.44, 1.1)
  const squash = 0.72 + 0.28 * cy
  for (const side of [-1, 1]) {
    const c = at(side * 0.17, 0.42, 1.0)
    const f = g.createRadialGradient(c[0] - 3, c[1] - 6, 2, c[0], c[1], 21)
    f.addColorStop(0, '#fdfaf4')
    f.addColorStop(0.7, 'rgb(240 236 228 / 0.92)')
    f.addColorStop(1, 'rgb(232 228 220 / 0)')
    g.fillStyle = f
    g.beginPath()
    g.ellipse(c[0], c[1], 21 * squash, 16, 0, 0, 7)
    g.fill()
  }
  if (p.mouth > 0.03) {
    g.fillStyle = '#5e2327'
    g.beginPath()
    g.moveTo(lip[0] - 11 * squash, lip[1])
    g.quadraticCurveTo(lip[0], lip[1] - 4, lip[0] + 11 * squash, lip[1])
    g.quadraticCurveTo(lip[0] + 9, lip[1] + 24 * p.mouth, lip[0], lip[1] + 25 * p.mouth)
    g.quadraticCurveTo(lip[0] - 9, lip[1] + 24 * p.mouth, lip[0] - 11 * squash, lip[1])
    g.fill()
    g.fillStyle = '#e08f8a'
    g.beginPath()
    g.ellipse(lip[0], lip[1] + 18 * p.mouth, 6 * squash, 6 * p.mouth, 0, 0, 7)
    g.fill()
  }
  g.strokeStyle = '#4a4246'
  g.lineWidth = 2.3
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(nose[0], nose[1] + 5)
  g.lineTo(lip[0], lip[1] - 1)
  g.moveTo(lip[0] - 14 * squash, lip[1] + 1)
  g.quadraticCurveTo(lip[0] - 7 * squash, lip[1] + 7, lip[0], lip[1] - 1)
  g.quadraticCurveTo(lip[0] + 7 * squash, lip[1] + 7, lip[0] + 14 * squash, lip[1] + 1)
  g.stroke()
  // the nose
  g.fillStyle = '#c26f66'
  g.beginPath()
  g.moveTo(nose[0] - 9 * squash, nose[1] - 5)
  g.quadraticCurveTo(nose[0], nose[1] - 9, nose[0] + 9 * squash, nose[1] - 5)
  g.quadraticCurveTo(nose[0] + 7 * squash, nose[1] + 3, nose[0], nose[1] + 7)
  g.quadraticCurveTo(nose[0] - 7 * squash, nose[1] + 3, nose[0] - 9 * squash, nose[1] - 5)
  g.fill()
  g.strokeStyle = '#7d3f3c'
  g.lineWidth = 1.4
  g.stroke()
  g.fillStyle = 'rgb(255 255 255 / 0.5)'
  g.beginPath()
  g.ellipse(nose[0] - 2, nose[1] - 4.5, 3, 1.4, 0, 0, 7)
  g.fill()

  // ---- eyes
  for (const side of [-1, 1]) {
    const c = at(side * 0.4, -0.05, 0.9)
    if (c[2] < 0.12) continue
    const w = 17.5 * clamp(0.35 + c[2] * 0.78, 0.3, 1)
    const open = 1 - p.lid
    g.save()
    g.translate(c[0], c[1])
    g.rotate(side * 0.13)
    const up = -19 * open + 5 * p.lid, low = mix(5, 14, open)
    const shape = () => {
      g.beginPath()
      g.moveTo(-w, 2)
      g.bezierCurveTo(-w * 0.62, up, w * 0.62, up, w, 2)
      g.bezierCurveTo(w * 0.6, low, -w * 0.6, low, -w, 2)
      g.closePath()
    }
    if (open > 0.1) {
      shape()
      g.fillStyle = g.strokeStyle = '#1b1b1f'
      g.lineWidth = 5
      g.stroke()
      g.fill()
      g.save()
      shape()
      g.clip()
      const f = g.createRadialGradient(0, 2, 1, 0, 0, 19)
      f.addColorStop(0, '#dfe08a')
      f.addColorStop(0.6, '#a9bf52')
      f.addColorStop(1, '#5f7d35')
      g.fillStyle = f
      g.fillRect(-24, -24, 48, 48)
      const [ix, iy] = [p.gx * 4.5, p.gy * 3.5 - 1]
      g.fillStyle = '#0c0b0e'
      g.beginPath()
      g.ellipse(ix, iy, mix(2.6, 12.5, clamp(p.pupil)) * (w / 17.5), mix(12.5, 13.2, clamp(p.pupil)), 0, 0, 7)
      g.fill()
      // the lid throws a little shade
      g.fillStyle = 'rgb(10 14 10 / 0.26)'
      g.fillRect(-24, up * 0.75 - 9, 48, 9)
      g.fillStyle = '#fffef8'
      g.beginPath()
      g.arc(ix - 4, iy - 5, 3.6, 0, 7)
      g.arc(ix + 4.5, iy + 4, 1.6, 0, 7)
      g.fill()
      g.restore()
    } else {
      g.strokeStyle = '#26262b'
      g.lineWidth = 3.6
      g.beginPath()
      g.moveTo(-w, 0)
      g.quadraticCurveTo(0, 13, w, 0)
      g.stroke()
    }
    g.restore()
  }
  // ---- whiskers
  g.strokeStyle = 'rgb(255 253 246 / 0.95)'
  g.lineWidth = 1.5
  g.beginPath()
  for (const side of [-1, 1]) {
    const c = at(side * 0.24, 0.42, 1.0)
    const reach = 74 * clamp(0.62 + side * p.yaw * 0.5, 0.25, 1)
    for (let i = 0; i < 4; i++) {
      const a = (i - 1.4) * 0.19 - p.whisk * 0.26
      const y = c[1] + (i - 1.5) * 4
      g.moveTo(c[0] + side * 4, y)
      g.quadraticCurveTo(c[0] + side * reach * 0.5, y + Math.sin(a) * reach * 0.36 - 3, c[0] + side * reach * Math.cos(a), y + Math.sin(a) * reach + 7 + i * 2)
    }
  }
  g.stroke()
  g.restore()
}

/** Josie. The caller has already moved the picture to the ground under her chest, and set the size. */
export function drawCat(g: G, p: Pose, o: Look = {}, press = 0): void {
  g.save()
  g.lineJoin = 'round'
  if (o.purr && !o.calm) g.translate(Math.sin((o.t ?? 0) * 157) * 0.35 * o.purr, 0)
  leg(g, p, true, o)
  body(g, p, o)
  dark(g, p, press)
  neck(g, p, o)
  leg(g, p, false, o)
  head(g, p, o)
  g.restore()
}
/** Shade on the floor: under the paws and under her, and it stops where she stops. */
export function drawShade(g: G, p: Pose, c = 'rgb(40 22 10 / 0.3)'): void {
  g.save()
  g.fillStyle = c
  const low = clamp(1 - (-p.cy - 60) / 150, 0, 1)
  g.beginPath()
  g.ellipse((p.cx + p.ex) / 2 - 20, 0, (p.ex - p.cx) / 2 + 20 + low * 10, 7 + low * 5, 0, 0, 7)
  g.fill()
  g.beginPath()
  if (p.ny > -12) g.ellipse(p.nx - 1, -1, 27, 6, 0, 0, 7)
  if (p.fy > -14) g.ellipse(p.fx - 1, -3, 25, 5, 0, 0, 7)
  g.fill()
  g.restore()
}
/** Is this point on the dark place where she ends? */
export const onDark = (p: Pose, x: number, y: number, more = 3): boolean => {
  const [ex, ey, tx, ty] = spine(p, 1)
  const a = (x - ex) * tx + (y - ey) * ty, b = -(x - ex) * ty + (y - ey) * tx
  const r = endR(p)
  return (a / (r * DISC + more)) ** 2 + (b / (r + more)) ** 2 < 1
}
