// SCP-1867: the slug and its aquarium. Nembrotha kubaryana as the species is: black, raised green stripes, an orange edge,
// orange horns and gills. The file says there is nothing different about this one, so nothing here is dressed or made to
// look human. It is seen from above, crawling over a pale rock, and it measures itself: 11.7 cm, nose to tail.
import type { Act } from './scp1867-lines'
type G = CanvasRenderingContext2D
export type Pt = [number, number]

export const CM = 11.7
const N = 36
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 31.7) * 43758.5453
  return v - Math.floor(v)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = (k: number) => clamp(k) * clamp(k) * (3 - 2 * clamp(k))

// half the width of the body along its length, as a share of the length
const PROF: Pt[] = [[0, 0.056], [0.05, 0.078], [0.14, 0.083], [0.34, 0.104], [0.56, 0.1], [0.74, 0.071], [0.9, 0.031], [1, 0.004]]
const half = (s: number) => {
  let i = 1
  while (i < PROF.length - 1 && PROF[i][0] < s) i++
  const [a, b] = [PROF[i - 1], PROF[i]]
  return mix(a[1], b[1], smooth((s - a[0]) / (b[0] - a[0])))
}

export interface Pose {
  t: number
  /** 0 pulled in, 1 as usual, 1.4 wide open. */
  gill: number
  /** 0..1, how far the head is off the rock. */
  lift: number
  /** 0..1, how fast it crawls: it shows on the edge of the foot. */
  go: number
  /** Where the horns lean, -1..1 each. */
  look: Pt
  still?: boolean
}
/** The slug, nose first, over a line of points as long as its body. */
export function paintSlug(g: G, pts: Pt[], p: Pose) {
  const n = pts.length
  let L = 0
  for (let i = 1; i < n; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
  const q: Pt[] = pts.map(([x, y], i) => {
    const up = p.lift * Math.max(0, 1 - i / (n * 0.34))
    return [x, y - up * up * L * 0.075]
  })
  const nor = (a: Pt[]): Pt[] => a.map((_, i) => {
    const u = a[Math.max(0, i - 1)]
    const v = a[Math.min(n - 1, i + 1)]
    const d = Math.hypot(u[0] - v[0], u[1] - v[1]) || 1
    return [-(u[1] - v[1]) / d, (u[0] - v[0]) / d]
  })
  const wide = (i: number) => half(i / (n - 1)) * L * (1 + 0.13 * p.lift * Math.max(0, 1 - i / (n * 0.34)))
  const body = (a: Pt[], m: Pt[], k: number, c: string, dx = 0, dy = 0, wave = 0) => {
    g.fillStyle = c
    g.beginPath()
    for (const side of [1, -1]) {
      for (let j = 0; j < n; j++) {
        const i = side > 0 ? j : n - 1 - j
        const w = wide(i) * k + wave * L * Math.sin(i * 1.35 - p.t * 5 * (p.still ? 0 : p.go) + side) * Math.min(1, i / 3) * (1 - i / n)
        g.lineTo(a[i][0] + m[i][0] * w * side + dx, a[i][1] + m[i][1] * w * side + dy)
      }
    }
    g.closePath()
    g.fill()
    g.beginPath()
    g.arc(a[0][0] + dx, a[0][1] + dy, wide(0) * k, 0, 7)
    g.fill()
  }
  const m0 = nor(pts)
  const m = nor(q)
  g.save()
  g.lineCap = g.lineJoin = 'round'
  // it stands a few millimetres off the rock
  body(pts, m0, 1.3, 'rgb(74 48 40 / 0.13)', L * 0.018, L * 0.036)
  body(pts, m0, 1.1, 'rgb(60 38 36 / 0.24)', L * 0.012, L * 0.024)
  // the edge of the foot
  body(q, m, 1.17, '#d8441a', 0, L * 0.004, 0.0062)
  body(q, m, 1.1, '#ff7434', -L * 0.002, -L * 0.003, 0.0062)
  body(q, m, 0.97, '#0b1216')
  // its back, lit from the upper left
  const S = 9
  for (let j = 0; j < S; j++) {
    const a = ((j / S) * 2 - 1) * 1.45
    const b = (((j + 1) / S) * 2 - 1) * 1.45
    const c = (a + b) / 2
    for (let i = 0; i < n - 1; i++) {
      const side = Math.sin(c) * (m[i][0] * -0.55 + m[i][1] * -0.83)
      const k = clamp(0.5 + 0.62 * side * 1 + 0.12 * Math.cos(c)) ** 2.2
      g.fillStyle = g.strokeStyle = `rgb(${Math.round(9 + k * 50)} ${Math.round(15 + k * 74)} ${Math.round(20 + k * 82)})`
      g.lineWidth = 0.7
      g.beginPath()
      for (const [ii, u] of [[i, a], [i, b], [i + 1, b], [i + 1, a]]) {
        const w = wide(ii) * 0.95 * (Math.sin(u) / Math.sin(1.45))
        g.lineTo(q[ii][0] + m[ii][0] * w, q[ii][1] + m[ii][1] * w)
      }
      g.closePath()
      g.fill()
      g.stroke()
    }
  }
  // ridges, broken here and there
  const ridge = (u: number, j: number, c: string, k: number, off: number) => {
    g.strokeStyle = c
    let on = false
    for (let i = 3; i < n - 2; i++) {
      const w = wide(i) * u
      const X = q[i][0] + m[i][0] * w - L * 0.004 * off
      const Y = q[i][1] + m[i][1] * w - L * 0.005 * off
      const gap = rnd(j * 41 + i) < 0.2
      if (!on) g.beginPath(), g.moveTo(X, Y), (on = true)
      else g.lineTo(X, Y)
      if (gap || i === n - 3) {
        g.lineWidth = Math.max(0.6, L * k * (0.45 + half(i / n) * 7.5) * (0.85 + rnd(j * 7 + i) * 0.4))
        g.stroke()
        on = false
      }
    }
  }
  for (const [j, u] of [-0.7, -0.36, 0, 0.36, 0.7].entries()) {
    ridge(u, j, '#128a55', 0.0165, -0.5)
    ridge(u, j, '#2fd584', 0.0135, 0)
    ridge(u, j, '#c2ffd9', 0.0036, 1)
  }
  const at = (s: number, u: number): { x: number; y: number; hx: number; hy: number; nx: number; ny: number } => {
    const f = s * (n - 1)
    const i = Math.min(n - 2, Math.floor(f))
    const k = f - i
    const nx = mix(m[i][0], m[i + 1][0], k)
    const ny = mix(m[i][1], m[i + 1][1], k)
    const w = mix(wide(i), wide(i + 1), k) * u
    return { x: mix(q[i][0], q[i + 1][0], k) + nx * w, y: mix(q[i][1], q[i + 1][1], k) + ny * w, hx: ny, hy: -nx, nx, ny }
  }
  // mouth and the two short feelers
  const o = at(0, 0)
  for (const d of [-1, 1]) {
    const b = at(0, d * 0.72)
    const sw = p.still ? 0 : Math.sin(p.t * 1.7 + d) * 0.12
    const ax = o.hx * 0.8 + b.nx * d * (0.62 + sw)
    const ay = o.hy * 0.8 + b.ny * d * (0.62 + sw)
    g.strokeStyle = '#d8441a'
    g.lineWidth = L * 0.03
    g.beginPath()
    g.moveTo(b.x, b.y)
    g.lineTo(b.x + ax * L * 0.036, b.y + ay * L * 0.036)
    g.stroke()
    g.strokeStyle = '#ff8a4a'
    g.lineWidth = L * 0.016
    g.stroke()
  }
  // gills: a flower of small feathers, a little behind the middle
  const c = at(0.62, 0)
  const open = clamp(p.gill, 0.1, 1.5)
  g.fillStyle = '#0a1013'
  g.beginPath()
  g.arc(c.x, c.y, L * 0.034, 0, 7)
  g.fill()
  const base = Math.atan2(c.hy, c.hx)
  const PL = 7
  for (const pass of [0, 1]) {
    for (let i = 0; i < PL; i++) {
      const a0 = base + Math.PI + ((i - (PL - 1) / 2) / PL) * 5.4
      const sw = p.still ? 0 : Math.sin(p.t * 1.3 + i * 1.9) * 0.1
      const len = L * (0.115 + 0.022 * rnd(i + 3)) * open
      const tip: Pt = [c.x + Math.cos(a0 + sw) * len, c.y + Math.sin(a0 + sw) * len - L * 0.022 * open]
      const mid: Pt = [c.x + Math.cos(a0 - sw) * len * 0.5, c.y + Math.sin(a0 - sw) * len * 0.5 - L * 0.026 * open]
      const on = (k: number): Pt => [(1 - k) ** 2 * c.x + 2 * k * (1 - k) * mid[0] + k * k * tip[0], (1 - k) ** 2 * c.y + 2 * k * (1 - k) * mid[1] + k * k * tip[1]]
      if (!pass) {
        g.strokeStyle = 'rgb(20 10 10 / 0.3)'
        g.lineWidth = L * 0.03 * open
        g.beginPath()
        g.moveTo(c.x + L * 0.008, c.y + L * 0.012)
        g.quadraticCurveTo(mid[0] + L * 0.01, mid[1] + L * 0.024, tip[0] + L * 0.012, tip[1] + L * 0.03)
        g.stroke()
        continue
      }
      for (let k = 1; k <= 8; k++) {
        const f = 0.16 + k * 0.1
        const [X, Y] = on(f)
        const [X2, Y2] = on(f + 0.05)
        const d = Math.hypot(X2 - X, Y2 - Y) || 1
        const ex = (X2 - X) / d
        const ey = (Y2 - Y) / d
        const r = L * 0.03 * open * Math.sin(Math.min(1, f + 0.12) * 2.75)
        g.strokeStyle = k > 5 ? '#ff7a36' : k > 2 ? '#e2501f' : '#2aa568'
        g.lineWidth = L * 0.0085
        g.beginPath()
        g.moveTo(X - ey * r + ex * r * 0.7, Y + ex * r + ey * r * 0.7)
        g.lineTo(X, Y)
        g.lineTo(X + ey * r + ex * r * 0.7, Y - ex * r + ey * r * 0.7)
        g.stroke()
      }
      g.strokeStyle = '#10241f'
      g.lineWidth = L * 0.011
      g.beginPath()
      g.moveTo(c.x, c.y)
      g.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1])
      g.stroke()
    }
  }
  // the two horns it smells with
  for (const d of [-1, 1]) {
    const b = at(0.105, d * 0.47)
    const sw = p.still ? 0 : Math.sin(p.t * 0.9 + d * 1.4) * 0.09
    let ax = b.hx * 0.62 + b.nx * d * (0.52 + sw) + p.look[0] * 0.5
    let ay = b.hy * 0.62 + b.ny * d * (0.52 + sw) + p.look[1] * 0.5 - 0.3
    const l = Math.hypot(ax, ay) || 1
    ax /= l
    ay /= l
    const R = L * 0.092
    g.strokeStyle = 'rgb(20 10 10 / 0.3)'
    g.lineWidth = L * 0.026
    g.beginPath()
    g.moveTo(b.x + L * 0.01, b.y + L * 0.016)
    g.lineTo(b.x + ax * R + L * 0.02, b.y + ay * R + L * 0.045)
    g.stroke()
    g.strokeStyle = '#148a56'
    g.lineWidth = L * 0.036
    g.beginPath()
    g.moveTo(b.x, b.y)
    g.lineTo(b.x + ax * R * 0.2, b.y + ay * R * 0.2)
    g.stroke()
    // a club, wider above the middle
    g.fillStyle = '#d23c17'
    g.beginPath()
    for (const [k, w] of [[0.18, 0.011], [0.5, 0.0185], [0.72, 0.018], [0.94, 0.009], [1.02, 0.001]]) g.lineTo(b.x + ax * R * k - ay * L * w, b.y + ay * R * k + ax * L * w)
    for (const [k, w] of [[0.94, 0.009], [0.72, 0.018], [0.5, 0.0185], [0.18, 0.011]]) g.lineTo(b.x + ax * R * k + ay * L * w, b.y + ay * R * k - ax * L * w)
    g.closePath()
    g.fill()
    g.strokeStyle = '#ff9254'
    g.lineWidth = L * 0.0055
    for (let k = 0; k < 6; k++) {
      const f = 0.36 + k * 0.1
      const w = L * 0.0155 * Math.sin((0.35 + k * 0.1) * 3.1)
      const X = b.x + ax * R * f
      const Y = b.y + ay * R * f
      g.beginPath()
      g.moveTo(X - ay * w, Y + ax * w)
      g.quadraticCurveTo(X + ax * L * 0.007, Y + ay * L * 0.007, X + ay * w, Y - ax * w)
      g.stroke()
    }
  }
  g.restore()
}

/** Sea squirts, which is what the species eats. */
function squirts(g: G, x: number, y: number, u: number, seed: number) {
  for (let i = 0; i < 7; i++) {
    const px = x + (rnd(seed + i) - 0.5) * u * 2.3
    const py = y + (i / 7 - 0.5) * u * 1.1
    const r = u * (0.26 + rnd(seed + i + 9) * 0.14)
    g.fillStyle = 'rgb(60 38 36 / 0.22)'
    g.beginPath()
    g.ellipse(px + r * 0.3, py + r * 0.9, r * 1.1, r * 0.5, 0, 0, 7)
    g.fill()
    const q = g.createLinearGradient(px - r, 0, px + r, 0)
    q.addColorStop(0, '#8fd4f0')
    q.addColorStop(1, '#2c6fae')
    g.fillStyle = q
    g.beginPath()
    g.moveTo(px - r * 0.62, py + r * 0.9)
    g.bezierCurveTo(px - r * 1.35, py - r * 0.3, px - r * 0.8, py - r * 1.25, px - r * 0.36, py - r * 1.3)
    g.lineTo(px + r * 0.36, py - r * 1.3)
    g.bezierCurveTo(px + r * 0.8, py - r * 1.25, px + r * 1.35, py - r * 0.3, px + r * 0.62, py + r * 0.9)
    g.fill()
    g.fillStyle = '#f3dc7c'
    g.beginPath()
    g.ellipse(px, py - r * 1.3, r * 0.42, r * 0.2, 0, 0, 7)
    g.fill()
    g.fillStyle = '#1c3f66'
    g.beginPath()
    g.ellipse(px, py - r * 1.29, r * 0.25, r * 0.1, 0, 0, 7)
    g.fill()
  }
}
/** Everything that does not move: water, sand, a rock that catches the light. */
export function paintWater(g: G, w: number, h: number) {
  const q = g.createLinearGradient(0, 0, 0, h)
  q.addColorStop(0, '#c9f1e8')
  q.addColorStop(0.45, '#7dd1cb')
  q.addColorStop(1, '#3c9da4')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgb(28 110 122 / 0.28)'
  g.beginPath()
  g.moveTo(0, h * 0.5)
  g.bezierCurveTo(w * 0.1, h * 0.12, w * 0.2, h * 0.3, w * 0.34, h * 0.1)
  g.bezierCurveTo(w * 0.6, h * -0.02, w * 0.8, h * 0.24, w, h * 0.14)
  g.lineTo(w, h)
  g.lineTo(0, h)
  g.fill()
  // the rock
  const rock = () => {
    g.beginPath()
    g.moveTo(w * 0.045, h * 0.97)
    g.bezierCurveTo(w * -0.01, h * 0.6, w * 0.05, h * 0.25, w * 0.17, h * 0.2)
    g.bezierCurveTo(w * 0.3, h * 0.11, w * 0.4, h * 0.19, w * 0.52, h * 0.15)
    g.bezierCurveTo(w * 0.7, h * 0.09, w * 0.87, h * 0.13, w * 0.92, h * 0.32)
    g.bezierCurveTo(w * 0.985, h * 0.52, w * 0.97, h * 0.8, w * 0.955, h * 0.97)
    g.closePath()
  }
  g.save()
  g.translate(w * 0.008, h * 0.02)
  g.fillStyle = 'rgb(16 74 84 / 0.4)'
  rock()
  g.fill()
  g.restore()
  g.save()
  rock()
  const r = g.createRadialGradient(w * 0.4, h * 0.38, h * 0.1, w * 0.5, h * 0.55, w * 0.62)
  r.addColorStop(0, '#fbeed2')
  r.addColorStop(0.55, '#efd6ae')
  r.addColorStop(1, '#c79f78')
  g.fillStyle = r
  g.fill()
  g.clip()
  for (let i = 0; i < 46; i++) {
    const X = rnd(i) * w
    const Y = h * (0.12 + rnd(i + 60) * 0.85)
    const z = h * (0.02 + rnd(i + 120) ** 2 * 0.13)
    g.fillStyle = i % 3 === 0 ? 'rgb(226 128 126 / 0.22)' : i % 3 === 1 ? 'rgb(255 250 232 / 0.4)' : 'rgb(170 122 88 / 0.13)'
    g.beginPath()
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * 6.283
      const d = z * (0.7 + rnd(i * 13 + k) * 0.6)
      g.lineTo(X + Math.cos(a) * d * 1.5, Y + Math.sin(a) * d)
    }
    g.fill()
  }
  g.lineCap = 'round'
  for (let i = 0; i < 9; i++) {
    let X = rnd(i + 300) * w
    let Y = h * (0.2 + rnd(i + 310) * 0.6)
    g.strokeStyle = 'rgb(150 100 72 / 0.32)'
    g.lineWidth = Math.max(1, h * 0.005)
    g.beginPath()
    g.moveTo(X, Y)
    for (let k = 0; k < 5; k++) g.lineTo((X += (rnd(i * 9 + k) - 0.35) * w * 0.045), (Y += (rnd(i * 5 + k + 40) - 0.35) * h * 0.07))
    g.stroke()
  }
  for (let i = 0; i < 240; i++) {
    g.fillStyle = i % 2 ? 'rgb(140 96 70 / 0.3)' : 'rgb(255 255 246 / 0.6)'
    g.fillRect(rnd(i + 500) * w, h * (0.12 + rnd(i + 800) * 0.88), Math.max(1, h * 0.006), Math.max(1, h * 0.006))
  }
  g.restore()
  // sand
  g.fillStyle = '#e9cf98'
  g.beginPath()
  g.moveTo(0, h * 0.9)
  g.bezierCurveTo(w * 0.2, h * 0.84, w * 0.36, h * 0.95, w * 0.55, h * 0.9)
  g.bezierCurveTo(w * 0.74, h * 0.86, w * 0.86, h * 0.93, w, h * 0.86)
  g.lineTo(w, h)
  g.lineTo(0, h)
  g.fill()
  for (let i = 0; i < 90; i++) {
    g.fillStyle = ['#c9a268', '#fff3d2', '#b98a63'][i % 3]
    g.beginPath()
    g.ellipse(rnd(i + 40) * w, h * (0.925 + rnd(i + 90) * 0.07), h * 0.008, h * 0.005, 0, 0, 7)
    g.fill()
  }
}
/** Where the food grows, as shares of the glass. */
const FOOD: Pt[] = [[0.13, 0.36], [0.885, 0.42], [0.72, 0.86]]

export interface Tank {
  size(): void
  act(a: Act): void
  /** Opens the gills wide for a moment, or shuts them until told otherwise. */
  gills(k: 'wide' | 'shut' | 'calm'): void
  /** What it has been seen doing since the last act, and by how many millimetres. */
  seen(): [Act | 'gills', number]
  /** Centimetres since the visit started. */
  walked(): number
  fresh(): void
  look(x: number, y: number): void
  lens(on: boolean): void
  steam(on: boolean): void
  stop(): void
}
export function makeTank(cv: HTMLCanvasElement, reduced: boolean): Tank {
  const g = cv.getContext('2d')!
  const still = document.createElement('canvas')
  let w = 1
  let h = 1
  let dpr = 1
  let A = 0.54 // height of the glass, its width being 1
  let L = 0.39
  let pts: Pt[] = []
  let dir = -0.25
  let to: Pt | null = null
  let act: Act = 'still'
  let fed = false
  let speed = 0
  let part = 0
  let total = 0
  let lift = 0
  let gill = 1
  let gillTo = 1
  let wide = 0
  let glance: Pt = [0, 0]
  let glanceTo: Pt = [0, 0]
  let glass = false
  let warm = false
  let t = 0
  let raf = 0
  let shown = true
  let before = performance.now()

  const inside = (): [number, number, number, number] => [0.17, 0.83, A * 0.3, A * 0.74]
  const lay = () => {
    const [x0, , y0, y1] = inside()
    const hx = x0 + 0.3
    const hy = mix(y0, y1, 0.55)
    pts = Array.from({ length: N }, (_, i) => [hx - Math.cos(dir) * ((i * L) / (N - 1)), hy - Math.sin(dir) * ((i * L) / (N - 1)) + Math.sin(i * 0.2) * L * 0.02])
  }
  const mm = (d: number) => (d / L) * CM * 10

  const step = (dt: number) => {
    t += dt
    const head = pts[0]
    const [x0, x1, y0, y1] = inside()
    const v = act === 'away' || act === 'turn' ? 0.034 : 0.021
    if (to) {
      const dx = to[0] - head[0]
      const dy = to[1] - head[1]
      const far = Math.hypot(dx, dy)
      let turn = Math.atan2(dy, dx) - dir
      turn = Math.atan2(Math.sin(turn), Math.cos(turn))
      const most = (speed / (L * 0.24)) * dt
      dir += clamp(turn, -most, most)
      if (far < 0.02 || (far < L * 0.26 && Math.abs(turn) > 1.2)) {
        to = null
        if (act === 'munch') fed = true
      }
      speed += ((to ? v : 0) - speed) * Math.min(1, dt * 1.6)
    } else speed += (0 - speed) * Math.min(1, dt * 2.4)
    // a slug goes in small waves
    const d = speed * dt * (0.8 + 0.35 * Math.sin(t * 2.6))
    if (d > 1e-7) {
      head[0] = clamp(head[0] + Math.cos(dir) * d, x0 - 0.07, x1 + 0.07)
      head[1] = clamp(head[1] + Math.sin(dir) * d, y0 - A * 0.07, y1 + A * 0.09)
      const gap = L / (N - 1)
      for (let i = 1; i < N; i++) {
        const a = pts[i - 1]
        const b = pts[i]
        const k = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1
        if (k > gap) (b[0] = a[0] + ((b[0] - a[0]) / k) * gap), (b[1] = a[1] + ((b[1] - a[1]) / k) * gap)
      }
      part += d
      total += d
    }
    const up = act === 'lift' ? 1 : 0
    lift += (up - lift) * Math.min(1, dt * 1.4)
    wide = Math.max(0, wide - dt)
    gill += ((wide > 0 ? 1.5 : gillTo) - gill) * Math.min(1, dt * (wide > 0 ? 5 : 2.2))
    glance = [mix(glance[0], glanceTo[0], Math.min(1, dt * 2)), mix(glance[1], glanceTo[1], Math.min(1, dt * 2))]
  }
  const weeds = (x: number, seed: number, k: number) => {
    for (let i = 0; i < 4; i++) {
      const b = x + (i - 1.5) * w * 0.017
      const tall = h * (0.42 + rnd(seed + i) * 0.34)
      const s = reduced ? 0.2 : Math.sin(t * 0.7 + i * 1.3 + seed)
      g.strokeStyle = ['#1f7a52', '#2f9d63', '#176546', '#46b873'][i]
      g.lineWidth = w * 0.011 * k
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(b, h * 0.95)
      g.bezierCurveTo(b + s * w * 0.012, h * 0.95 - tall * 0.4, b - s * w * 0.02, h * 0.95 - tall * 0.7, b + s * w * 0.026, h * 0.95 - tall)
      g.stroke()
    }
  }
  const draw = () => {
    if (w < 2) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.drawImage(still, 0, 0, w, h)
    const px: Pt[] = pts.map(([x, y]) => [x * w, y * w])
    if (act === 'munch' && fed && !reduced) {
      const k = Math.sin(t * 3.4) * L * w * 0.012
      for (let i = 0; i < 5; i++) (px[i][0] += Math.cos(dir) * k * (1 - i / 5)), (px[i][1] += Math.sin(dir) * k * (1 - i / 5))
    }
    paintSlug(g, px, { t, gill, lift, go: clamp(speed / 0.02), look: glance, still: reduced })
    // light through the surface, crossing whatever is below
    g.save()
    g.globalCompositeOperation = 'soft-light'
    g.strokeStyle = 'rgb(255 255 255 / 0.55)'
    for (let i = 0; i < 6; i++) {
      g.lineWidth = h * (0.012 + 0.016 * rnd(i))
      g.beginPath()
      for (let k = 0; k <= 14; k++) {
        const X = (k / 14) * w
        const Y = h * (0.16 + i * 0.14) + Math.sin(k * 0.9 + t * 0.5 + i * 2) * h * 0.045 + Math.sin(k * 0.37 - t * 0.31 + i) * h * 0.05
        if (k) g.lineTo(X, Y)
        else g.moveTo(X, Y)
      }
      g.stroke()
    }
    g.restore()
    weeds(w * 0.045, 3, 1)
    weeds(w * 0.955, 11, 0.9)
    // air
    for (let i = 0; i < 9; i++) {
      const k = (rnd(i + 7) + (reduced ? 0 : t * (0.11 + rnd(i) * 0.05))) % 1
      const X = w * 0.905 + Math.sin(k * 14 + i) * w * 0.006 + (rnd(i + 20) - 0.5) * w * 0.02
      const Y = mix(h * 0.9, h * 0.1, k)
      const r = h * (0.007 + rnd(i + 31) * 0.012)
      g.fillStyle = 'rgb(255 255 255 / 0.32)'
      g.strokeStyle = 'rgb(255 255 255 / 0.85)'
      g.lineWidth = 1
      g.beginPath()
      g.arc(X, Y, r, 0, 7)
      g.fill()
      g.stroke()
    }
    // above the water
    const sy = (X: number) => h * 0.075 + (reduced ? 0 : Math.sin(X * 0.02 + t * 1.1) * h * 0.005)
    g.fillStyle = 'rgb(246 236 210 / 0.86)'
    g.beginPath()
    g.moveTo(0, 0)
    for (let X = 0; X <= w + 12; X += 12) g.lineTo(X, sy(X))
    g.lineTo(w, 0)
    g.fill()
    g.strokeStyle = 'rgb(255 255 255 / 0.95)'
    g.lineWidth = Math.max(1.5, h * 0.008)
    g.beginPath()
    for (let X = 0; X <= w + 12; X += 12) g.lineTo(X, sy(X))
    g.stroke()
    if (warm) {
      // a warm patch of mist, where the cup stands
      const q = g.createRadialGradient(w * 0.1, h * 0.86, 0, w * 0.1, h * 0.86, h * 0.42)
      q.addColorStop(0, 'rgb(255 250 240 / 0.5)')
      q.addColorStop(1, 'rgb(255 250 240 / 0)')
      g.fillStyle = q
      g.fillRect(0, h * 0.4, w * 0.4, h * 0.6)
    }
    if (glass) {
      const X = LENS[0] * w
      const Y = LENS[1] * h
      const r = LENS[2] * h
      const z = 1.75
      g.save()
      g.beginPath()
      g.arc(X, Y, r, 0, 7)
      g.clip()
      g.drawImage(cv, (X - r / z) * dpr, (Y - r / z) * dpr, ((2 * r) / z) * dpr, ((2 * r) / z) * dpr, X - r, Y - r, 2 * r, 2 * r)
      g.restore()
    }
    // the glass itself
    g.fillStyle = 'rgb(255 255 255 / 0.13)'
    for (const [a, b] of [[0.1, 0.17], [0.185, 0.2]]) {
      g.beginPath()
      g.moveTo(w * a, 0)
      g.lineTo(w * b, 0)
      g.lineTo(w * (b - 0.11), h)
      g.lineTo(w * (a - 0.11), h)
      g.fill()
    }
  }
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    if (!shown || document.hidden) return
    step(dt)
    draw()
  }
  /** In calm mode nothing glides: it is simply somewhere else. */
  const settle = (s: number) => {
    for (let k = 0; k < s * 30; k++) step(1 / 30)
    draw()
  }
  const size = () => {
    // the scene around it is scaled, so the box is read from the layout and not from the screen
    const cw = cv.clientWidth
    const ch = cv.clientHeight
    if (!cw || !ch) return
    const was = A
    w = cw
    h = ch
    A = h / w
    L = Math.min(0.39, A * 0.74)
    dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = still.width = Math.round(w * dpr)
    cv.height = still.height = Math.round(h * dpr)
    if (!pts.length || Math.abs(was - A) > 0.02) lay()
    const s = still.getContext('2d')!
    s.setTransform(dpr, 0, 0, dpr, 0, 0)
    paintWater(s, w, h)
    FOOD.forEach(([X, Y], i) => squirts(s, X * w, Y * h, h * 0.095, i * 30 + 5))
    draw()
  }
  const io = new IntersectionObserver((e) => (shown = e[e.length - 1].isIntersecting))
  io.observe(cv)
  const ro = new ResizeObserver(size)
  ro.observe(cv)
  if (!reduced) raf = requestAnimationFrame(tick)

  return {
    size,
    act(a) {
      const [x0, x1, y0, y1] = inside()
      const head = pts[0] ?? [0.5, 0.3]
      act = a
      part = 0
      fed = false
      to = null
      if (a === 'go' || a === 'turn') {
        let top = -9
        for (let i = 0; i < 24; i++) {
          const c: Pt = [mix(x0, x1, Math.random()), mix(y0, y1, Math.random())]
          const d = Math.hypot(c[0] - head[0], c[1] - head[1])
          const along = Math.cos(Math.atan2(c[1] - head[1], c[0] - head[0]) - dir)
          const s = (a === 'go' ? along : -along * 1.4) + Math.min(0.4, d) * 2 - (d < L * 0.5 ? 2 : 0)
          if (s > top) (top = s), (to = c)
        }
      } else if (a === 'near') to = [0.5, y1]
      else if (a === 'warm') to = [x0, y1 + A * 0.03]
      else if (a === 'away') to = [head[0] < 0.5 ? x1 : x0, y0 - A * 0.03]
      else if (a === 'munch') {
        const f = FOOD.map(([X, Y]): Pt => [X, Y * A]).sort((p, q) => Math.hypot(p[0] - head[0], p[1] - head[1]) - Math.hypot(q[0] - head[0], q[1] - head[1]))[0]
        const k = Math.hypot(f[0] - head[0], f[1] - head[1]) || 1
        const near = Math.max(0, 1 - 0.05 / k)
        to = [head[0] + (f[0] - head[0]) * near, head[1] + (f[1] - head[1]) * near]
      }
      if (reduced) settle(a === 'still' || a === 'lift' ? 2 : 6)
    },
    gills(k) {
      if (k === 'wide') wide = 3.4
      gillTo = k === 'shut' ? 0.16 : 1
      if (reduced) settle(1)
    },
    seen() {
      const d = Math.round(mm(part))
      if (wide > 0) return ['gills', d]
      if (act === 'munch') return fed ? ['munch', d] : ['go', d]
      if (act === 'near') return ['go', d]
      return [act, d]
    },
    walked: () => mm(total) / 10,
    fresh() {
      total = part = 0
    },
    look(X, Y) {
      glanceTo = [clamp(X, -1, 1), clamp(Y, -1, 1)]
    },
    lens(on) {
      glass = on
      if (reduced) draw()
    },
    steam(on) {
      warm = on
      if (reduced) draw()
    },
    stop() {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    },
  }
}
/** Middle and radius of the lens that leans on the glass: shares of the width, of the height, of the height. */
export const LENS: [number, number, number] = [0.7, 0.55, 0.29]
