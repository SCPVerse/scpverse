// SCP-1733: the people. One way of drawing everybody, from a dot in the stand to a face through the magnifier, always
// from numbers alone: the same moment gives the same picture, whichever way the wheel is turning.
export type G = CanvasRenderingContext2D
export type Arm = 'lap' | 'clap' | 'cheer' | 'boo' | 'phone' | 'sign' | 'cross' | 'wave' | 'head' | 'push' | 'open' | 'cup' | 'shoot' | 'guard' | 'drib' | 'hug' | 'hand' | 'run' | 'mic'
export type Hair = 'short' | 'bob' | 'bun' | 'curly' | 'long' | 'bald' | 'cap' | 'beanie' | 'braid'
interface Tone { skin: string; hair: string; top: string; top2: string; legs: string; hat: string; dark: string }
export interface Look {
  h: number; w: number; kind: Hair; beard: boolean; glasses: boolean; scarf: boolean; team: 0 | 1 | null; num: number; head: number
  /** The same colours four times, from the shade of the top rows to the light of the floor. */
  tone: Tone[]
  /** For the words: which colour, which hat. */
  c: number
}
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))
export const mix = (a: string, b: string, k: number) => {
  const p = hex(a), q = hex(b)
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`
}
const SHADE = [0.5, 0.36, 0.2, 0]
const NIGHT = '#141b33'
export function look(o: { skin: string; hair: string; top: string; top2?: string; legs: string; hat?: string } & Partial<Omit<Look, 'tone'>>): Look {
  const { skin, hair, top, legs } = o
  const top2 = o.top2 ?? mix(top, '#ffffff', 0.5), hat = o.hat ?? top
  return {
    h: o.h ?? 1, w: o.w ?? 1, kind: o.kind ?? 'short', beard: !!o.beard, glasses: !!o.glasses, scarf: !!o.scarf, team: o.team ?? null, num: o.num ?? 0, head: o.head ?? 1, c: o.c ?? 0,
    tone: SHADE.map((k) => ({ skin: mix(skin, NIGHT, k * 0.72), hair: mix(hair, NIGHT, k * 0.8), top: mix(top, NIGHT, k), top2: mix(top2, NIGHT, k), legs: mix(legs, NIGHT, k), hat: mix(hat, NIGHT, k), dark: mix(mix(top, '#0a1024', 0.3), NIGHT, k) })),
  }
}
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const ease = (k: number) => { const c = clamp(k); return c * c * (3 - 2 * c) }
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
/** The same person always gets the same number. */
export const hash = (i: number, k = 0) => {
  let h = Math.imul(i + 11, 374761393) ^ Math.imul(k + 7, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export interface Pose {
  /** Where the feet are, or the seat. */
  x: number; y: number
  /** Pixels in a metre at that distance. */
  m: number
  sit: boolean
  /** Sitting: how far up out of the seat. */
  up: number
  arm: Arm
  amt: number
  /** Which way the eyes go: -1 left, 1 right; -1 up, 1 down. */
  lx: number; ly: number
  mouth: number
  /** On foot: which way the body faces, the step it is in, and how fast. */
  f: number; ph: number; run: number
  jump: number; crouch: number
  tone: number
  /** The beat of the hands. */
  beat: number
  /** What the reaching hand reaches for, in metres from the feet. */
  hx: number; hy: number
  card: string | null
  show: boolean
  lean: number
}
export const pose = (): Pose => ({ x: 0, y: 0, m: 36, sit: true, up: 0, arm: 'lap', amt: 0, lx: 0, ly: 0.3, mouth: 0, f: 0, ph: 0, run: 0, jump: 0, crouch: 0, tone: 1, beat: 0, hx: 0, hy: 0, card: null, show: true, lean: 0 })

const TAU = Math.PI * 2
const oval = (g: G, x: number, y: number, a: number, b: number, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill() }

/** A head of radius r. The face slides over the hair towards where the eyes go. */
export function head(g: G, L: Look, x: number, y: number, r: number, lx: number, ly: number, mouth: number, px: number, k: number) {
  const T = L.tone[k]
  const kind = L.kind
  g.fillStyle = T.hair
  if (kind === 'long') { g.beginPath(); g.roundRect(x - r * 1.08 - lx * r * 0.2, y - r * 0.5, r * 2.16, r * 2.5, r * 0.7); g.fill() }
  else if (kind === 'bob') { g.beginPath(); g.roundRect(x - r * 1.14 - lx * r * 0.14, y - r * 0.6, r * 2.28, r * 1.75, r * 0.5); g.fill() }
  else if (kind === 'bun') oval(g, x - lx * r * 0.5, y - r * 1.28, r * 0.48, r * 0.46)
  if (kind === 'curly') {
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.92 + i * 0.145); oval(g, x + Math.cos(a) * r * 0.92 - lx * r * 0.14, y + Math.sin(a) * r * 0.9 - r * 0.06, r * 0.42, r * 0.42) }
    oval(g, x - lx * r * 0.3, y - r * 0.2, r * 0.95, r * 0.95)
  } else if (kind !== 'bald') oval(g, x - lx * r * 0.14, y - r * 0.1, r * 1.04, r * 1.1)
  // ears, then the face
  g.fillStyle = T.skin
  const fx = x + lx * r * 0.22, fy = y + r * (0.16 + ly * 0.12)
  if (px > 7 && kind !== 'long' && kind !== 'bob') { oval(g, x - r * 0.95 - lx * r * 0.3, y + r * 0.14, r * 0.16, r * 0.24); oval(g, x + r * 0.95 - lx * r * 0.3, y + r * 0.14, r * 0.16, r * 0.24) }
  oval(g, kind === 'bald' ? x : fx, kind === 'bald' ? y : fy, r * (kind === 'bald' ? 0.98 : 0.84), r * (kind === 'bald' ? 1.08 : 0.92))
  if (L.beard) { g.fillStyle = T.hair; g.beginPath(); g.arc(fx, fy + r * 0.12, r * 0.84, 0.18, Math.PI - 0.18); g.quadraticCurveTo(fx, fy + r * 0.34, fx + r * 0.8, fy + r * 0.28); g.fill() }
  if (kind === 'short' || kind === 'bun' || kind === 'braid' || kind === 'long' || kind === 'bob') {
    // a fringe, parted to one side
    g.fillStyle = T.hair
    g.beginPath(); g.ellipse(x - lx * r * 0.1 - r * 0.2, y - r * 0.68 + ly * r * 0.08, r * 0.82, r * 0.42, -0.24, 0, TAU); g.fill()
  }
  if (kind === 'cap' || kind === 'beanie') {
    g.fillStyle = T.hat
    g.beginPath(); g.ellipse(x - lx * r * 0.06, y - r * 0.32, r * 1.1, r * 0.95, 0, Math.PI, TAU); g.fill()
    if (kind === 'cap') { g.beginPath(); g.ellipse(x + lx * r * 0.7, y - r * 0.34 + ly * r * 0.1, r * (1.02 - Math.abs(lx) * 0.2), r * 0.2, 0, 0, TAU); g.fill() }
    else { g.fillStyle = T.top2; g.fillRect(x - r * 1.1 - lx * r * 0.06, y - r * 0.54, r * 2.2, r * 0.32); oval(g, x, y - r * 1.3, r * 0.26, r * 0.26) }
  }
  if (px < 4.6) return
  const ex = fx + lx * r * 0.2, ey = fy - r * 0.08 + ly * r * 0.2, gap = r * 0.33 * (1 - Math.abs(lx) * 0.18)
  g.fillStyle = '#1c1620'
  if (ly > 0.85) { g.fillRect(ex - gap - r * 0.13, ey + r * 0.04, r * 0.26, r * 0.07); g.fillRect(ex + gap - r * 0.13, ey + r * 0.04, r * 0.26, r * 0.07) }
  else { oval(g, ex - gap, ey, r * 0.1, r * 0.13); oval(g, ex + gap, ey, r * 0.1, r * 0.13) }
  if (mouth > 0.15) { g.fillStyle = '#5b1f2a'; oval(g, ex, fy + r * 0.46, r * (0.2 + mouth * 0.08), r * 0.1 + mouth * r * 0.17) }
  if (px < 9) return
  g.lineCap = 'round'
  g.strokeStyle = mix(T.skin, '#3a1420', 0.4)
  g.lineWidth = r * 0.09
  if (mouth <= 0.15) { g.beginPath(); g.moveTo(ex - r * 0.2, fy + r * 0.45); g.quadraticCurveTo(ex, fy + r * (0.45 + (mouth < 0 ? -0.08 : 0.1)), ex + r * 0.2, fy + r * 0.45); g.stroke() }
  g.beginPath(); g.moveTo(ex + lx * r * 0.08, ey + r * 0.1); g.lineTo(ex + lx * r * 0.2 + r * 0.03, ey + r * 0.3); g.stroke()
  g.strokeStyle = T.hair
  g.beginPath(); g.moveTo(ex - gap - r * 0.15, ey - r * 0.25); g.lineTo(ex - gap + r * 0.13, ey - r * 0.29); g.moveTo(ex + gap - r * 0.13, ey - r * 0.29); g.lineTo(ex + gap + r * 0.15, ey - r * 0.25); g.stroke()
  if (L.glasses) { g.strokeStyle = '#20202c'; g.lineWidth = r * 0.07; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(ex + s * gap, ey, r * 0.24, r * 0.22, 0, 0, TAU); g.stroke() } }
}

/** Elbow or knee between two points, bent to one side. */
const bend = (ax: number, ay: number, bx: number, by: number, a: number, b: number, side: number): [number, number] => {
  const dx = bx - ax, dy = by - ay
  const d = clamp(Math.hypot(dx, dy), 0.001, (a + b) * 0.999)
  const u = (a * a - b * b + d * d) / (2 * d)
  const v = Math.sqrt(Math.max(0, a * a - u * u)) * side
  const q = Math.hypot(dx, dy) || 1
  return [ax + (dx / q) * u - (dy / q) * v, ay + (dy / q) * u + (dx / q) * v]
}
/** Where the two hands go, in metres from the point between the shoulders: x outwards, y up. */
function hands(P: Pose, i: number): [number, number] {
  const s = i ? 1 : -1
  const b = P.beat
  switch (P.arm) {
    case 'clap': return [s * (0.03 + 0.1 * Math.abs(Math.sin(b * 9))), -0.12]
    case 'cheer': return [s * (0.28 + 0.05 * Math.sin(b * 7 + i)), 0.5 + 0.08 * Math.sin(b * 8 + i * 2)]
    case 'boo': return [s * 0.13, 0.16]
    case 'phone': return i ? [0.17, 0.25] : [-0.12, -0.36]
    case 'sign': return [s * 0.32, 0.62]
    case 'cross': return [-s * 0.12, -0.24]
    case 'wave': return i ? [0.34 + 0.12 * Math.sin(b * 7), 0.5] : [-0.1, -0.38]
    case 'head': return [s * 0.15, 0.33]
    case 'push': return [P.f * 0.42 + s * 0.12, 0.02]
    case 'open': return [s * 0.52, -0.02]
    case 'cup': return [s * 0.13 + P.f * 0.12, -0.24]
    case 'shoot': return [P.f * 0.12 + s * 0.08, 0.56]
    case 'guard': return [s * 0.46, 0.24 + 0.08 * Math.sin(b * 5 + i * 2)]
    case 'hug': return [P.f * 0.36, -0.08 - i * 0.12]
    case 'hand': return i === (P.hx > 0 ? 1 : 0) ? [P.hx, P.hy] : [s * 0.2, -0.5]
    case 'mic': return i ? [P.hx, P.hy] : [-0.14, -0.34]
    case 'drib': return i ? [P.hx, P.hy] : [-0.26, -0.22]
    case 'run': { const w = Math.cos(P.ph + (i ? 0 : Math.PI)) * (0.18 + 0.2 * P.run); return [s * 0.17 * (1 - Math.abs(P.f) * 0.6) + P.f * w, -0.46 + Math.abs(w) * 0.5] }
    default: return [s * 0.07, -0.4]
  }
}

function arms(g: G, L: Look, P: Pose, sx: number, sy: number, m: number, only: number | null, bare: boolean, scale: number) {
  const T = L.tone[P.tone]
  const rest: Pose['arm'] = P.sit ? 'lap' : 'run'
  g.lineCap = 'round'; g.lineJoin = 'round'
  for (let i = 0; i < 2; i++) {
    if (only !== null && only !== i) continue
    const s = i ? 1 : -1
    let [hx, hy] = hands(P, i)
    if (P.amt < 1 && P.arm !== rest) {
      const [rx, ry] = hands({ ...P, arm: rest }, i)
      hx = lerp(rx, hx, P.amt); hy = lerp(ry, hy, P.amt)
    }
    const ax = sx + s * 0.19 * L.w * m * (1 - Math.abs(P.f) * (P.sit ? 0 : 0.45)), ay = sy
    const bx = sx + hx * m * scale, by = sy - hy * m * scale
    const [ex, ey] = bend(ax, ay, bx, by, 0.29 * m * scale, 0.28 * m * scale, (!P.sit && P.f > 0.3 ? 1 : !P.sit && P.f < -0.3 ? -1 : -s) * (hy > 0.1 ? -1 : 1))
    g.strokeStyle = bare ? T.skin : T.dark
    g.lineWidth = (bare ? 0.085 : 0.115) * m * L.w
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.lineTo(bx, by); g.stroke()
    if (bare) { g.strokeStyle = T.top; g.lineWidth = 0.12 * m; g.beginPath(); g.moveTo(ax, ay); g.lineTo(lerp(ax, ex, 0.18), lerp(ay, ey, 0.18)); g.stroke() }
    g.fillStyle = T.skin
    oval(g, bx, by, 0.056 * m, 0.056 * m)
    if (P.arm === 'phone' && i && P.amt > 0.6) { g.fillStyle = '#c9e2ff'; g.fillRect(bx - 0.03 * m, by - 0.1 * m, 0.06 * m, 0.13 * m) }
    if (P.arm === 'cup' && P.amt > 0.6) cup(g, bx, by, m)
  }
}
export function cup(g: G, x: number, y: number, m: number) {
  g.fillStyle = '#f7f1e2'
  g.beginPath(); g.moveTo(x - 0.05 * m, y - 0.12 * m); g.lineTo(x + 0.05 * m, y - 0.12 * m); g.lineTo(x + 0.036 * m, y + 0.05 * m); g.lineTo(x - 0.036 * m, y + 0.05 * m); g.fill()
  g.fillStyle = '#2456b8'; g.fillRect(x - 0.046 * m, y - 0.07 * m, 0.092 * m, 0.045 * m)
}
/** A sheet of card held up high, its words drawn only when they could be read. */
export function card(g: G, x: number, y: number, m: number, text: string, px: number, size = 1) {
  const w = 1.36 * m * size, h = 0.92 * m * size
  g.fillStyle = 'rgb(10 14 30 / 0.35)'; g.fillRect(x - w / 2 + 0.03 * m, y - h + 0.04 * m, w, h)
  g.fillStyle = '#fbf6e9'; g.fillRect(x - w / 2, y - h, w, h)
  if (!text) return
  const words = text.split(' ')
  const rows: string[] = []
  const most = text.length > 14 ? 9 : 7
  for (const q of words) {
    const last = rows[rows.length - 1]
    if (last !== undefined && last.length + 1 + q.length <= most) rows[rows.length - 1] = `${last} ${q}`
    else rows.push(q)
  }
  const long = Math.max(...rows.map((r) => r.length))
  const fs = Math.min((h * 0.86) / rows.length, (w * 0.93) / (long * 0.67))
  if (fs * px < 3) { g.fillStyle = '#5b6070'; rows.forEach((r, i) => g.fillRect(x - r.length * fs * 0.24, y - h / 2 + (i - rows.length / 2 + 0.3) * fs, r.length * fs * 0.48, fs * 0.34)); return }
  g.fillStyle = '#1b2136'
  g.font = `800 ${fs}px 'Archivo', sans-serif`
  g.textAlign = 'center'; g.textBaseline = 'middle'
  rows.forEach((r, i) => g.fillText(r, x + ((i % 2) - 0.5) * fs * 0.06, y - h / 2 + (i - (rows.length - 1) / 2) * fs * 0.98))
}

/** In a seat, or on the floor with the legs crossed (floor). */
export function seated(g: G, L: Look, P: Pose, px: number, floor = false) {
  const T = L.tone[P.tone], m = P.m * L.h, x = P.x + P.lean * m
  const y = P.y - P.up * 0.4 * m
  const w = L.w
  g.fillStyle = T.legs
  if (floor) { oval(g, x - 0.17 * m, y - 0.06 * m, 0.24 * m, 0.1 * m, 0.16); oval(g, x + 0.17 * m, y - 0.06 * m, 0.24 * m, 0.1 * m, -0.16) }
  else if (P.up > 0.3) { for (const s of [-1, 1]) { g.beginPath(); g.roundRect(x + (s < 0 ? -0.18 : 0.015) * w * m, y - 0.1 * m, 0.165 * w * m, (0.36 + P.up * 0.4) * m, 0.05 * m); g.fill() } g.fillRect(x - 0.17 * w * m, y - 0.05 * m, 0.34 * w * m, 0.16 * m) }
  else { g.beginPath(); g.roundRect(x - 0.19 * w * m, y - 0.1 * m, 0.38 * w * m, 0.36 * m, 0.08 * m); g.fill() }
  const sy = y - 0.5 * m
  if (P.arm === 'cheer' || P.arm === 'sign' || P.arm === 'wave') arms(g, L, P, x, sy + 0.05 * m, m, null, L.team !== null, 1)
  // the back
  g.fillStyle = T.top
  g.beginPath()
  g.moveTo(x - 0.19 * w * m, y + 0.02 * m)
  g.lineTo(x - 0.235 * w * m, sy + 0.1 * m)
  g.quadraticCurveTo(x - 0.23 * w * m, sy - 0.03 * m, x - 0.09 * m, sy - 0.05 * m)
  g.lineTo(x + 0.09 * m, sy - 0.05 * m)
  g.quadraticCurveTo(x + 0.23 * w * m, sy - 0.03 * m, x + 0.235 * w * m, sy + 0.1 * m)
  g.lineTo(x + 0.19 * w * m, y + 0.02 * m)
  g.fill()
  front(g, L, x, sy, m, px, P.tone)
  g.fillStyle = mix(T.skin, '#20101c', 0.2)
  g.fillRect(x - 0.06 * m, sy - 0.12 * m, 0.12 * m, 0.13 * m)
  if (L.scarf) { g.fillStyle = T.top2; g.beginPath(); g.roundRect(x - 0.13 * m, sy - 0.09 * m, 0.26 * m, 0.12 * m, 0.05 * m); g.fill(); g.fillRect(x + 0.02 * m, sy, 0.09 * m, 0.27 * m) }
  const r = 0.158 * m * L.head
  if (L.kind === 'braid') braid(g, T.hair, x, sy, m, P.lx)
  head(g, L, x + P.lx * 0.03 * m, sy - 0.24 * m + P.ly * 0.03 * m, r, P.lx, P.ly, P.mouth, r * px, P.tone)
  if (!(P.arm === 'cheer' || P.arm === 'sign' || P.arm === 'wave')) arms(g, L, P, x, sy + 0.05 * m, m, null, L.team !== null, 1)
  if (P.card !== null) card(g, x, sy - 0.48 * m, m, P.card, px, 0.8)
}
const braid = (g: G, c: string, x: number, sy: number, m: number, lx: number) => {
  g.fillStyle = c
  for (let i = 0; i < 5; i++) oval(g, x - 0.13 * m - lx * 0.02 * m + (i % 2) * 0.012 * m, sy - 0.08 * m + i * 0.085 * m, 0.052 * m, 0.058 * m)
}
/** What is on the chest, seen from close enough. */
function front(g: G, L: Look, x: number, sy: number, m: number, px: number, k: number) {
  const T = L.tone[k]
  if (L.team !== null) {
    if (m * px < 14) return
    g.fillStyle = T.top2
    g.font = `800 ${0.25 * m}px 'Sofia Sans Extra Condensed', sans-serif`
    g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(String(L.num), x, sy + 0.2 * m)
  } else if (m * px > 34) {
    g.strokeStyle = T.dark; g.lineWidth = 0.014 * m
    g.beginPath(); g.moveTo(x, sy + 0.02 * m); g.lineTo(x, sy + 0.46 * m); g.stroke()
  }
}

/** On their feet: walking, running, jumping for the ball. */
export function onFeet(g: G, L: Look, P: Pose, px: number) {
  const T = L.tone[P.tone], m = P.m * L.h, team = L.team !== null
  const x0 = P.x, y0 = P.y
  g.fillStyle = `rgb(8 10 24 / ${0.26 - Math.min(0.14, P.jump * 0.16)})`
  oval(g, x0, y0, 0.3 * m, 0.075 * m)
  const bob = Math.abs(Math.sin(P.ph)) * 0.035 * Math.min(1, P.run + 0.3) * (P.run > 0.02 ? 1 : 0)
  const lift = P.jump
  const hipY = y0 - (0.86 - P.crouch * 0.16 + bob + lift) * m
  const lean = P.f * P.run * 0.13 * m + P.lean * m
  const hipX = x0
  const wide = (0.1 + P.crouch * 0.14) * m
  g.lineCap = 'round'; g.lineJoin = 'round'
  const legs = [P.f >= 0 ? 0 : 1, P.f >= 0 ? 1 : 0]
  const step = P.run > 0.02
  for (const i of legs) {
    const s = i ? 1 : -1
    const c = Math.cos(P.ph + (i ? 0 : Math.PI)), q = Math.sin(P.ph + (i ? 0 : Math.PI))
    const hx = hipX + s * 0.075 * m * (1 - Math.abs(P.f) * 0.5)
    const fx = x0 + s * wide * (1 - Math.abs(P.f) * (step ? 0.75 : 0.2)) + (step ? P.f * c * (0.2 + 0.24 * P.run) * m : 0)
    const fy = y0 - lift * m * 0.97 - (step ? Math.max(0, -q) * (0.07 + 0.2 * P.run) * m : 0) - 0.05 * m
    const [kx, ky] = bend(hx, hipY, fx, fy, 0.43 * m, 0.42 * m, (P.f < -0.25 ? 1 : P.f > 0.25 ? -1 : -s * 0.4))
    g.strokeStyle = team ? T.skin : T.legs
    g.lineWidth = (team ? 0.115 : 0.15) * m
    g.beginPath(); g.moveTo(hx, hipY); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke()
    if (team) {
      g.strokeStyle = T.legs; g.lineWidth = 0.2 * m
      g.beginPath(); g.moveTo(hx, hipY); g.lineTo(lerp(hx, kx, 0.72), lerp(hipY, ky, 0.72)); g.stroke()
      g.strokeStyle = '#f2efe6'; g.lineWidth = 0.1 * m
      g.beginPath(); g.moveTo(lerp(kx, fx, 0.74), lerp(ky, fy, 0.74)); g.lineTo(fx, fy); g.stroke()
    }
    g.fillStyle = team ? (L.team ? '#5a3a8c' : '#16305f') : '#211d28'
    oval(g, fx + P.f * 0.05 * m, fy + 0.025 * m, 0.1 * m, 0.05 * m)
  }
  const sx = hipX + lean, sy = hipY - 0.55 * m
  const back = P.f >= 0 ? 0 : 1
  const high = P.arm === 'sign' || P.arm === 'cheer' || P.arm === 'shoot'
  arms(g, L, P, sx, sy + 0.05 * m, m, back, team, 1)
  if (high) arms(g, L, P, sx, sy + 0.05 * m, m, 1 - back, team, 1)
  const w = L.w * (1 - Math.abs(P.f) * 0.2)
  g.fillStyle = T.top
  g.beginPath()
  g.moveTo(hipX - 0.165 * w * m, hipY + 0.07 * m)
  g.lineTo(sx - 0.225 * w * m, sy + 0.1 * m)
  g.quadraticCurveTo(sx - 0.22 * w * m, sy - 0.03 * m, sx - 0.08 * m, sy - 0.05 * m)
  g.lineTo(sx + 0.08 * m, sy - 0.05 * m)
  g.quadraticCurveTo(sx + 0.22 * w * m, sy - 0.03 * m, sx + 0.225 * w * m, sy + 0.1 * m)
  g.lineTo(hipX + 0.165 * w * m, hipY + 0.07 * m)
  g.fill()
  front(g, L, sx, sy, m, px, P.tone)
  g.fillStyle = mix(T.skin, '#20101c', 0.2)
  g.fillRect(sx - 0.055 * m, sy - 0.12 * m, 0.11 * m, 0.12 * m)
  if (L.scarf) { g.fillStyle = T.top2; g.beginPath(); g.roundRect(sx - 0.13 * m, sy - 0.09 * m, 0.26 * m, 0.12 * m, 0.05 * m); g.fill(); g.fillRect(sx + 0.02 * m, sy, 0.09 * m, 0.27 * m) }
  if (L.kind === 'braid') braid(g, T.hair, sx, sy, m, P.lx)
  const r = (team ? 0.135 : 0.15) * m * L.head
  head(g, L, sx + P.f * 0.03 * m + P.lx * 0.02 * m, sy - 0.23 * m + P.ly * 0.02 * m, r, clamp(P.lx * 0.8 + P.f * 0.4, -1, 1), P.ly, P.mouth, r * px, P.tone)
  if (!high) arms(g, L, P, sx, sy + 0.05 * m, m, 1 - back, team, 1)
  if (P.card !== null) card(g, sx, sy - 0.46 * m, m, P.card, px)
}
