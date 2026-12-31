// SCP-1440: hands, drawn in ink and flat colour. They are the faces of this chapter. Bones first (a palm, four fingers of
// three joints, a thumb), then a skin over them, so that every gesture is the same hand going from one shape to another.
// Rest: wrist at the origin, fingers along +y, back of the hand towards us, thumb on the +x side.
export type G = CanvasRenderingContext2D
type P = [number, number]
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => k * k * (3 - 2 * k)
const DEG = Math.PI / 180

/** Per finger, index to little: how far it leans (degrees, + towards the thumb) and how much it is closed. Thumb last. */
export type Pose = [number, number][]
export const POSE = {
  /** Laid on the counter, at ease. */
  rest: [[9, 0.3], [2, 0.33], [-6, 0.38], [-16, 0.44], [34, 0.25]],
  flat: [[8, 0.06], [1, 0.05], [-6, 0.07], [-15, 0.1], [44, 0.05]],
  open: [[15, 0.1], [3, 0.06], [-9, 0.09], [-25, 0.12], [58, 0]],
  /** Fingertips on a card. */
  touch: [[6, 0.42], [1, 0.4], [-4, 0.46], [-11, 0.55], [22, 0.4]],
  point: [[2, 0.05], [-1, 0.86], [-6, 0.9], [-13, 0.92], [14, 0.7]],
  tap: [[8, 0.56], [2, 0.36], [-6, 0.4], [-16, 0.44], [34, 0.25]],
  /** Closed around something: a wrist, a spoon. */
  grip: [[3, 0.68], [0, 0.7], [-4, 0.73], [-9, 0.78], [18, 0.35]],
  pinch: [[-2, 0.55], [-1, 0.7], [-6, 0.78], [-13, 0.84], [6, 0.3]],
  /** Underneath a card, with the thumb on top. */
  hold: [[8, 0.12], [2, 0.12], [-5, 0.18], [-13, 0.3], [-6, 0.1]],
  sleep: [[8, 0.5], [2, 0.54], [-5, 0.58], [-13, 0.62], [28, 0.45]],
} satisfies Record<string, Pose>
export type PoseKey = keyof typeof POSE
export const mix = (a: Pose, b: Pose, k: number): Pose => a.map((v, i) => [lerp(v[0], b[i][0], k), lerp(v[1], b[i][1], k)] as [number, number])

interface Finger { at: P; l: [number, number, number]; r: number }
interface Build { f: Finger[]; wide: number; knob: number; lean: number }
/** His: long, thin, all joints. Yours: shorter, fuller. */
const HIS: Build = {
  f: [{ at: [30, 84], l: [43, 28, 22], r: 11.4 }, { at: [10, 92], l: [48, 31, 23], r: 11.8 }, { at: [-11, 88], l: [44, 29, 22], r: 11.1 }, { at: [-30, 75], l: [33, 21, 18], r: 9.4 }, { at: [22, 24], l: [40, 34, 25], r: 13 }],
  wide: 1, knob: 0.17, lean: 1,
}
const MINE: Build = {
  f: [{ at: [31, 82], l: [38, 23, 19], r: 13.6 }, { at: [10, 89], l: [42, 26, 20], r: 14 }, { at: [-12, 86], l: [38, 24, 19], r: 13.4 }, { at: [-32, 74], l: [29, 17, 15], r: 11.4 }, { at: [24, 24], l: [38, 30, 22], r: 15.4 }],
  wide: 1.1, knob: 0.05, lean: 0,
}

export interface Tone { skin: string; light: string; shade: string; line: string; nail: string; deep: string }
export const OLD: Tone = { skin: '#dba67b', light: '#f8d9ae', shade: '#a45a4c', line: '#3a1a2a', nail: '#efcfab', deep: '#8a4346' }
export const YOU: Tone = { skin: '#9c5f42', light: '#c98a5f', shade: '#5c2b33', line: '#2e1423', nail: '#d3a07d', deep: '#5a2a30' }
export const WOOL: Tone = { skin: '#f0b32c', light: '#ffd86b', shade: '#b4651c', line: '#4a2210', nail: '#f0b32c', deep: '#a65a16' }

interface Bone { p: P[]; r: number; ang: number[]; cos: number[] }
function bone(b: Build, pose: Pose, i: number): Bone {
  const F = b.f[i], [a, c] = pose[i], thumb = i === 4
  const pitch = thumb ? [c * 0.5, c * 1.2, c * 2] : [c * 0.95, c * 2.05, c * 2.75]
  const p: P[] = [], ang: number[] = [], cos: number[] = []
  let x = F.at[0] * b.wide, y = F.at[1], an = a * DEG
  p.push([x, y])
  for (let k = 0; k < 3; k++) {
    // a thumb turns in the plane of the palm, the fingers fold under it
    if (thumb && k) an -= (0.16 + c * 0.55) * (k === 1 ? 1 : 0.7)
    else if (k) an -= a * DEG * 0.22 * c
    const q = Math.max(k === 2 ? 0.3 : 0.2, Math.cos(pitch[k])), L = F.l[k] * q
    x += Math.sin(an) * L; y += Math.cos(an) * L
    p.push([x, y]); ang.push(an); cos.push(q)
  }
  return { p, r: F.r, ang, cos }
}
/** A line through the joints, with how thick the finger is at each place. */
function spine(b: Build, q: Bone, thumb: boolean, fat: number) {
  const [A, B, C, D] = q.p, dx = Math.sin(q.ang[0]), dy = Math.cos(q.ang[0]), back = thumb ? 4 : 17
  const pts: P[] = [[A[0] - dx * back, A[1] - dy * back], A, B, C, D]
  const out: { x: number; y: number; r: number }[] = [], K = b.knob
  const R = thumb ? [1.14, 1.12, 1 + K * 0.4, 0.96 + K * 0.3, 0.72] : [1.05, 1.04, 0.97 + K, 0.87 + K * 0.7, 0.72]
  for (let i = 0; i < 4; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(4, i + 2)], n = 7
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n, u = t * t, v = u * t, c = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * v)
      // plain blend near the joints keeps short bones from curling over themselves
      const lx = lerp(p1[0], p2[0], t), ly = lerp(p1[1], p2[1], t)
      const waist = i > 0 ? Math.sin(t * Math.PI) * (0.05 + K * 0.42) : 0
      out.push({ x: lerp(lx, c(0), 0.7), y: lerp(ly, c(1), 0.7), r: q.r * fat * (lerp(R[i], R[i + 1], t) - waist) })
    }
  }
  return out
}
type Sp = ReturnType<typeof spine>
const normal = (s: Sp, i: number): P => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l] }
function skin(s: Sp): Path2D {
  const p = new Path2D(), n = s.length
  for (let i = 0; i < n; i++) { const [a, b] = normal(s, i), q = s[i]; if (i) p.lineTo(q.x + a * q.r, q.y + b * q.r); else p.moveTo(q.x + a * q.r, q.y + b * q.r) }
  const e = s[n - 1], [a, b] = normal(s, n - 1), t = Math.atan2(b, a)
  p.arc(e.x, e.y, e.r, t, t + Math.PI, false)
  for (let i = n - 1; i >= 0; i--) { const [c, d] = normal(s, i), q = s[i]; p.lineTo(q.x - c * q.r, q.y - d * q.r) }
  const o = s[0], [u, v] = normal(s, 0), w = Math.atan2(-v, -u)
  p.arc(o.x, o.y, o.r, w, w + Math.PI, false)
  p.closePath()
  return p
}
/** A line along the finger, off its middle by `off` radii. */
function along(g: G, s: Sp, off: number, from = 0, to = s.length - 1) {
  g.beginPath()
  for (let i = from; i <= to; i++) { const [a, b] = normal(s, i), q = s[i], x = q.x + a * q.r * off, y = q.y + b * q.r * off; if (i > from) g.lineTo(x, y); else g.moveTo(x, y) }
  g.stroke()
}
function across(g: G, s: Sp, i: number, bow: number, w: number) {
  const q = s[clamp(Math.round(i), 0, s.length - 1)], [a, b] = normal(s, clamp(Math.round(i), 0, s.length - 1)), r = q.r * w
  g.beginPath(); g.moveTo(q.x + a * r, q.y + b * r); g.quadraticCurveTo(q.x - b * bow, q.y + a * bow, q.x - a * r, q.y - b * r); g.stroke()
}
function soft(g: G, x: number, y: number, rx: number, ry: number, c: string, a: number, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx, ry)
  const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, c); q.addColorStop(1, `${c}00`)
  g.globalAlpha *= a; g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore()
}

function finger(g: G, b: Build, q: Bone, i: number, t: Tone, wool: boolean, old: boolean) {
  const thumb = i === 4, s = spine(b, q, thumb, wool ? 1.17 : 1), path = skin(s), n = s.length, A = g.globalAlpha
  g.lineJoin = g.lineCap = 'round'
  g.strokeStyle = t.line; g.lineWidth = 5; g.stroke(path)
  g.fillStyle = t.skin; g.fill(path)
  g.save(); g.clip(path)
  // the side away from the lamp
  g.strokeStyle = t.shade
  g.globalAlpha = A * 0.2; g.lineWidth = q.r * 1.5; along(g, s, thumb ? 0.95 : -0.95)
  g.globalAlpha = A * 0.3; g.lineWidth = q.r * 0.75; along(g, s, thumb ? 1.02 : -1.02)
  g.strokeStyle = t.light
  g.globalAlpha = A * 0.34; g.lineWidth = q.r * 0.95; along(g, s, thumb ? -0.3 : 0.3, 4)
  g.globalAlpha = A * 0.5; g.lineWidth = q.r * 0.36; along(g, s, thumb ? -0.42 : 0.42, 5)
  g.globalAlpha = A
  if (wool) {
    g.strokeStyle = t.deep; g.lineWidth = 1.5; g.globalAlpha = A * 0.62
    let far = 0
    for (let k = 1; k < n; k++) {
      far += Math.hypot(s[k].x - s[k - 1].x, s[k].y - s[k - 1].y)
      if (far < 4.6) continue
      far = 0
      const [a, c] = normal(s, k), p = s[k]
      for (const o of [-0.62, 0, 0.62]) { const x = p.x + a * p.r * o, y = p.y + c * p.r * o, w = p.r * 0.25; g.beginPath(); g.moveTo(x + a * w + c * 2.6, y + c * w - a * 2.6); g.lineTo(x, y); g.lineTo(x - a * w + c * 2.6, y - c * w - a * 2.6); g.stroke() }
    }
  } else {
    // skin gathers where it bends
    const j1 = 14, j2 = 21
    g.strokeStyle = t.shade; g.lineWidth = 1.35
    for (const [j, w] of thumb ? [[14, 0.7], [21, 0.62]] as const : [[j1, 0.74], [j2, 0.62]] as const) {
      const near = q.cos[j === j1 ? 1 : 2]
      if (near < 0.35) continue
      if (old) { soft(g, s[j].x, s[j].y, q.r * 0.9, q.r * 0.75, t.light, 0.55); g.globalAlpha = A * 0.75; across(g, s, j - 1, 4, w); across(g, s, j, 1.2, w * 0.86); across(g, s, j + 1, -3, w * 0.94) }
      else { g.globalAlpha = A * 0.5; across(g, s, j, 1.5, w * 0.8); across(g, s, j + 1, -2, w * 0.6) }
      g.globalAlpha = A
    }
    // the nail
    const c = q.cos[2], e = s[n - 1], an = q.ang[2], W = q.r * (thumb ? 0.62 : 0.56), H = q.r * 0.86 * clamp(c * 1.15, 0.3, 1)
    g.save(); g.translate(e.x + Math.sin(an) * e.r * (0.32 + (1 - c) * 0.3), e.y + Math.cos(an) * e.r * (0.32 + (1 - c) * 0.3)); g.rotate(-an)
    g.beginPath(); g.moveTo(-W * 0.86, -H * 0.62); g.quadraticCurveTo(0, -H * 1.2, W * 0.86, -H * 0.62); g.quadraticCurveTo(W * 1.08, H * 0.25, W * 0.78, H * 0.62); g.quadraticCurveTo(0, H * 1.05, -W * 0.78, H * 0.62); g.quadraticCurveTo(-W * 1.08, H * 0.25, -W * 0.86, -H * 0.62); g.closePath()
    g.fillStyle = t.nail; g.fill(); g.strokeStyle = t.shade; g.lineWidth = 1.3; g.globalAlpha = A * 0.8; g.stroke()
    g.globalAlpha = A * 0.7; g.fillStyle = '#fff4df'; g.beginPath(); g.ellipse(W * 0.3, -H * 0.05, W * 0.2, H * 0.45, 0, 0, 7); g.fill()
    if (old) { g.strokeStyle = t.shade; g.globalAlpha = A * 0.35; g.lineWidth = 0.9; for (const k of [-0.3, 0.05]) { g.beginPath(); g.moveTo(W * k, -H * 0.6); g.lineTo(W * k, H * 0.6); g.stroke() } }
    g.restore()
  }
  g.restore()
}
/** Back of the hand. The outline stays open over the fingers, so that they grow out of it. */
function back(b: Build): { fill: Path2D; pinky: Path2D; index: Path2D } {
  const w = b.wide, th = b.lean ? 0 : 3
  const fill = new Path2D()
  fill.moveTo(-23 * w - th, -46)
  fill.bezierCurveTo(-24 * w - th, -14, -30 * w - th, 6, -38 * w - th, 32)
  fill.bezierCurveTo(-43 * w - th, 50, -43 * w - th, 64, -40.5 * w - th, 79)
  fill.quadraticCurveTo(-32 * w, 90, -21 * w, 88); fill.quadraticCurveTo(-13 * w, 103, 0, 101)
  fill.quadraticCurveTo(12 * w, 108, 21 * w, 99); fill.quadraticCurveTo(33 * w, 102, 42 * w + th, 88)
  fill.bezierCurveTo(44 * w + th, 72, 40 * w + th, 62, 39 * w + th, 54)
  fill.bezierCurveTo(36 * w + th, 30, 25 * w + th, 8, 23 * w + th, -46)
  fill.closePath()
  const pinky = new Path2D()
  pinky.moveTo(-23 * w - th, -46); pinky.bezierCurveTo(-24 * w - th, -14, -30 * w - th, 6, -38 * w - th, 32); pinky.bezierCurveTo(-43 * w - th, 50, -43 * w - th, 62, -40.5 * w - th, 76)
  const index = new Path2D()
  index.moveTo(42.5 * w + th, 84); index.bezierCurveTo(43.5 * w + th, 72, 40 * w + th, 62, 39 * w + th, 55)
  // the wrist, as far as where the thumb begins
  index.moveTo(23 * w + th, -46); index.bezierCurveTo(23.6 * w + th, -20, 25.6 * w + th, -4, 29.5 * w + th, 12)
  return { fill, pinky, index }
}

export interface HandOpt { mine?: boolean; tone?: Tone; /** 0 bare, 1 gloved: it comes on from the fingertips. */ glove?: number; /** Only the thumb: what is held goes between two calls. */ part?: 'all' | 'thumb' | 'rest' }
/** Draws a hand at the origin of the current transform. Mirror with scale(-1, 1) for the other one. */
export function hand(g: G, pose: Pose, o: HandOpt = {}) {
  const gl = o.glove ?? 0
  if (gl <= 0) return bare(g, pose, o, o.tone ?? (o.mine ? YOU : OLD), false)
  if (gl >= 1) return bare(g, pose, o, WOOL, true)
  bare(g, pose, o, o.tone ?? (o.mine ? YOU : OLD), false)
  const y = lerp(215, -30, gl)
  g.save(); g.beginPath(); g.rect(-160, y, 320, 400); g.clip(); bare(g, pose, o, WOOL, true)
  // the open edge of the wool, being pulled
  g.restore()
  if (y < 60 && y > -26) { g.strokeStyle = WOOL.line; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-36, y); g.quadraticCurveTo(0, y + 7, 36, y); g.stroke(); g.strokeStyle = WOOL.light; g.lineWidth = 6; g.stroke() }
}
function bare(g: G, pose: Pose, o: HandOpt, t: Tone, wool: boolean) {
  const b = o.mine ? MINE : HIS, old = !o.mine && !wool, A = g.globalAlpha, part = o.part ?? 'all'
  const bones = pose.map((_, i) => bone(b, pose, i))
  if (part === 'thumb') { finger(g, b, bones[4], 4, t, wool, old); return }
  g.lineJoin = g.lineCap = 'round'
  finger(g, b, bones[4], 4, t, wool, old)
  for (const i of [3, 0, 2, 1]) finger(g, b, bones[i], i, t, wool, old)
  const m = back(b), w = b.wide
  if (wool) { g.save(); g.translate(0, 20); g.scale(1.08, 1.04); g.translate(0, -20) }
  g.strokeStyle = t.line; g.lineWidth = 5; g.stroke(m.pinky); g.stroke(m.index)
  g.fillStyle = t.skin; g.fill(m.fill)
  // the ball of the thumb runs into the back of the hand
  g.save(); g.clip(m.fill)
  soft(g, -40 * w, 40, 34, 78, t.shade, 0.6, 0.12); soft(g, 34 * w, 20, 26, 40, t.shade, 0.24, -0.3)
  soft(g, 9 * w, 58, 34, 54, t.light, 0.55, -0.06)
  soft(g, 0, -40, 46, 38, t.shade, 0.6)
  if (wool) {
    g.strokeStyle = t.deep; g.lineWidth = 1.5; g.globalAlpha = A * 0.55
    for (let y = 8; y < 104; y += 6.2) for (let x = -48; x < 50; x += 8.4) { g.beginPath(); g.moveTo(x - 3.2, y - 2.7); g.lineTo(x, y); g.lineTo(x + 3.2, y - 2.7); g.stroke() }
    g.globalAlpha = A; g.fillStyle = '#f7ead0'; g.beginPath(); g.moveTo(-60, -28); g.quadraticCurveTo(0, -18, 60, -28); g.lineTo(60, -2); g.quadraticCurveTo(0, 8, -60, -2); g.fill()
    g.strokeStyle = '#a98a63'; g.lineWidth = 2; for (let x = -40; x <= 40; x += 7) { g.beginPath(); g.moveTo(x, -26); g.lineTo(x * 1.04, 4); g.stroke() }
    g.strokeStyle = t.line; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-60, -2); g.quadraticCurveTo(0, 8, 60, -2); g.stroke()
  } else {
    // sinews fan out from the wrist; between them the skin sinks
    bones.slice(0, 4).forEach((q, i) => {
      const [x, y] = q.p[0], bx = x * 0.34, k = old ? 1 : 0.35
      g.strokeStyle = t.shade; g.globalAlpha = A * 0.26 * k; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 7, 8); g.quadraticCurveTo(x * 0.7 - 8, 44, x - 8.5, y - 12); g.stroke()
      g.strokeStyle = t.light; g.globalAlpha = A * 0.7 * k; g.lineWidth = 3.6; g.beginPath(); g.moveTo(bx, 12); g.quadraticCurveTo(x * 0.72, 46, x + 0.5, y - 9); g.stroke()
      soft(g, x + 1, y - 1, 11, 9.5, t.light, old ? 0.95 : 0.6)
      g.strokeStyle = t.shade; g.lineWidth = 1.5; g.globalAlpha = A * (old ? 0.75 : 0.4)
      for (const v of old ? [-6, -2, 3] : [-1]) { g.beginPath(); g.moveTo(x - 6.4, y + v + 1); g.quadraticCurveTo(x, y + v + 4, x + 6.6, y + v + 0.5); g.stroke() }
      if (i < 3) { const [x2, y2] = bones[i + 1].p[0], mx = (x + x2) / 2, my = Math.min(y, y2); soft(g, mx, my + 3, 5.5, 15, t.shade, old ? 0.75 : 0.5) }
    })
    if (old) {
      g.strokeStyle = '#6d6a86'; g.globalAlpha = A * 0.42; g.lineWidth = 3
      for (const v of [[-18, 2, -29, 26, -19, 44, -25, 66], [-22, 34, -10, 42, -4, 58, 0, 74], [12, 0, 21, 22, 15, 40, 21, 62]]) { g.beginPath(); g.moveTo(v[0], v[1]); g.bezierCurveTo(v[2], v[3], v[4], v[5], v[6], v[7]); g.stroke() }
      g.strokeStyle = t.light; g.globalAlpha = A * 0.4; g.lineWidth = 1.1
      for (const v of [[-17, 1, -28, 25, -18, 43, -24, 65], [13, -1, 22, 21, 16, 39, 22, 61]]) { g.beginPath(); g.moveTo(v[0], v[1]); g.bezierCurveTo(v[2], v[3], v[4], v[5], v[6], v[7]); g.stroke() }
      g.fillStyle = t.deep
      for (const [x, y, r, r2] of [[-29, 52, 3.4, 2.5], [-22, 24, 2.3, 2], [2, 34, 2.9, 2.2], [27, 44, 2.6, 3.1], [9, 18, 1.9, 1.6], [-33, 38, 1.6, 1.6], [-6, 62, 1.8, 1.4], [24, 66, 1.7, 1.5]]) { g.globalAlpha = A * 0.42; g.beginPath(); g.ellipse(x, y, r, r2, x, 0, 7); g.fill() }
    }
  }
  g.restore()
  if (wool) g.restore()
  g.globalAlpha = A
}

/** Where the tip of a finger is, in the space of the hand. */
export function tip(pose: Pose, i: number, mine = false): P { const q = bone(mine ? MINE : HIS, pose, i); return q.p[3] }
