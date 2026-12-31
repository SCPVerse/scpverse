// SCP-860: the wood, printed in blue and seen from straight above. Everything is in metres, y grows along the trail, and
// the trail is 80 centimetres wide because the file says so. What lives there is never drawn: the crowns lean away from it
// and the earth takes its marks. Nothing is worked out or painted while nothing moves.
export type Ev = 'first' | 'shut' | 'wide' | 'howl' | 'cam' | 'call' | 'fog' | 'howl2' | 'roar' | 'steps' | 'stop' | 'off' | 'back' | 'knock' | 'lost' | 'near' | 'door' | 'murmur' | 'who2' | 'fork' | 'quiet' | 'stones'
export interface Pos { x: number; y: number; s: number; done: Ev[]; knocks: number; a: number; it: number; marks: Mark[] }
export interface Wood {
  size(): void
  /** Where the visitor points, in pixels of the canvas; null when they let go. A tap walks there and stops. */
  point(p: { x: number; y: number } | null, tap?: boolean): void
  aim(x: number, y: number): void
  keys(dx: number, dy: number): void
  stand(): void
  hold(on: boolean): void
  /** Whoever wants to hear the steps. */
  feet(f: Feet): void
  pos(): Pos
  free(): void
}
type V = [number, number]
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ease = (k: number) => ((k = lim(k, 0, 1)), k * k * (3 - 2 * k))
const dice = (s: number) => () => ((s = (s * 1664525 + 1013904223) % 4294967296), s / 4294967296)
const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
const rgb = (c: number[], a = 1) => `rgb(${c.map(Math.round).join(' ')} / ${a})`
const tint = (a: number[], b: number[], k: number) => a.map((v, i) => mix(v, b[i], k))

const PAPER = '#f4f1e4', EARTH = '#f1eee0', GROUND = '#3b7dab', DEEP = '#0c2f5a'
const STEP = 0.5
export const LONG = 175
const FORK = 123, SIDE = 94

interface Trail { p: V[]; a: number[]; half: number; l: number[]; r: number[] }
function lay(from: V, len: number, half: number, turn: (s: number) => number, seed: number): Trail {
  const t: Trail = { p: [], a: [], half, l: [], r: [] }
  const d = dice(seed)
  let [x, y] = from
  for (let s = 0; s <= len + 0.01; s += STEP) {
    const a = turn(s)
    t.p.push([x, y])
    t.a.push(a)
    t.l.push(half + (d() - 0.5) * 0.13)
    t.r.push(half + (d() - 0.5) * 0.13)
    x += Math.sin(a) * STEP
    y += Math.cos(a) * STEP
  }
  return t
}

const sheet = (w: number, h = w) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')!] as const }
/** One leaf of fern lying flat: a bowed stem and leaflets that get smaller. From 0, 0 along x. */
function frond(g: CanvasRenderingContext2D, len: number, bow: number, wide: number, c: string) {
  g.strokeStyle = g.fillStyle = c
  g.lineCap = 'round'
  g.lineWidth = Math.max(0.9, len * 0.02)
  g.beginPath()
  g.moveTo(0, 0)
  g.quadraticCurveTo(len * 0.5, 0, len, bow)
  g.stroke()
  const n = 12
  for (let k = 1; k <= n; k++) {
    const q = k / n, x = 2 * (1 - q) * q * len * 0.5 + q * q * len, y = q * q * bow, a = Math.atan2(2 * q * bow, len)
    const l = wide * (1.05 - q) * Math.min(1, 0.45 + q * 2.4)
    for (const s of [-1, 1]) {
      g.beginPath()
      g.ellipse(x + Math.cos(a + s * 1.15) * l * 0.5, y + Math.sin(a + s * 1.15) * l * 0.5, l * 0.54, Math.max(0.8, len * 0.026), a + s * 1.15, 0, 7)
      g.fill()
    }
  }
}
/** What a tree keeps from the light. It goes under every crown, so that no crown darkens another. */
function shade(R: number): HTMLCanvasElement {
  const [c, g] = sheet(R * 2)
  const q = g.createRadialGradient(R, R, R * 0.3, R, R, R)
  q.addColorStop(0, 'rgb(10 44 88 / 0.8)')
  q.addColorStop(0.72, 'rgb(10 44 88 / 0.5)')
  q.addColorStop(1, 'rgb(10 44 88 / 0)')
  g.fillStyle = q
  g.fillRect(0, 0, R * 2, R * 2)
  return c
}
/** A tree from above, as the sun prints it. Some are heaps of leaves, some are tree ferns with a dark heart. */
function crown(kind: number, R: number): HTMLCanvasElement {
  const [c, g] = sheet(R * 2)
  const d = dice(kind * 977 + 31)
  d()
  g.translate(R, R)
  if (kind % 5 > 2) {
    for (let q = 0; q < 2; q++) {
      const n = q ? 6 : 9
      for (let i = 0; i < n; i++) {
        g.save()
        g.rotate((i / n) * Math.PI * 2 + (d() - 0.5) * 0.5 + q * 0.4)
        const len = R * (q ? 0.62 : 0.93) * (0.72 + d() * 0.28)
        g.translate(R * 0.05, 0)
        frond(g, len, len * (0.28 + d() * 0.2) * (kind % 2 ? 1 : -1), len * 0.27, q ? '#c2dde6' : i % 2 ? '#6fa8c8' : '#8dbfd6')
        g.restore()
      }
    }
    g.fillStyle = '#0f3f73'
    g.beginPath()
    g.arc(0, 0, R * 0.08, 0, 7)
    g.fill()
    return c
  }
  // boughs first: uneven lumps, and every lump has its own leaves, the lit ones last
  const lumps = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + d(), q = i ? 0.24 + d() * 0.32 : 0; return { x: Math.cos(a) * q * R, y: Math.sin(a) * q * R, r: R * (0.3 + d() * 0.13) } })
  lumps.sort((a, b) => b.r - a.r)
  for (const m of lumps) {
    g.fillStyle = '#1f5f92'
    g.beginPath()
    g.arc(m.x, m.y, m.r * 0.9, 0, 7)
    g.fill()
    for (let i = 0; i < 46; i++) {
      const lit = i / 46, a = d() * 7, q = Math.sqrt(d()) * m.r * (1.02 - lit * 0.45)
      const x = m.x + Math.cos(a) * q - lit * m.r * 0.16, y = m.y + Math.sin(a) * q - lit * m.r * 0.16, l = R * (0.062 + d() * 0.034)
      g.fillStyle = ['#2f73a5', '#4b8fb8', '#6fa8c8', '#97c5d9', '#c2dde6'][Math.min(4, Math.floor(lit * 5))]
      g.save()
      g.translate(x, y)
      g.rotate(a + (d() - 0.5) * 1.1)
      g.beginPath()
      g.moveTo(-l, 0)
      g.quadraticCurveTo(0, -l * 0.78, l * 1.1, 0)
      g.quadraticCurveTo(0, l * 0.78, -l, 0)
      g.fill()
      g.restore()
    }
  }
  return c
}
/** What lies on the ground, in a square that repeats. */
function litter(U: number): HTMLCanvasElement {
  const N = 9 * U
  const [c, g] = sheet(N)
  const d = dice(4411)
  g.fillStyle = GROUND
  g.fillRect(0, 0, c.width, c.height)
  const wrap = (x: number, y: number, r: number, f: () => void) => {
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      if (x + ox < -r || x + ox > N + r || y + oy < -r || y + oy > N + r) continue
      g.save(); g.translate(x + ox, y + oy); f(); g.restore()
    }
  }
  for (let i = 0; i < 26; i++) {
    const r = U * (0.7 + d() * 1.4), dark = d() > 0.45
    wrap(d() * N, d() * N, r, () => {
      const q = g.createRadialGradient(0, 0, 0, 0, 0, r)
      q.addColorStop(0, dark ? 'rgb(24 78 128 / 0.42)' : 'rgb(120 176 206 / 0.26)')
      q.addColorStop(1, dark ? 'rgb(24 78 128 / 0)' : 'rgb(120 176 206 / 0)')
      g.fillStyle = q
      g.fillRect(-r, -r, r * 2, r * 2)
    })
  }
  for (let i = 0; i < 120; i++) {
    const l = U * (0.07 + d() * 0.1), a = d() * 7, o = 0.2 + d() * 0.4
    wrap(d() * N, d() * N, l, () => { g.rotate(a); g.fillStyle = `rgb(178 214 228 / ${o})`; g.beginPath(); g.ellipse(0, 0, l, l * 0.34, 0, 0, 7); g.fill() })
  }
  for (let i = 0; i < 24; i++) {
    const l = U * (0.42 + d() * 0.42), a = d() * 7, b = (d() - 0.5) * 0.7 * l, o = d() > 0.4
    wrap(d() * N, d() * N, l * 1.1, () => { g.rotate(a); g.globalAlpha = 0.75; frond(g, l, b, l * 0.24, o ? '#7fb3cd' : '#25679a'); g.globalAlpha = 1 })
  }
  return c
}

interface Tree { x: number; y: number; r: number; k: number; a: number }
interface Wave { x: number; y: number; t: number; amp: number; far: number }
export interface Mark { x: number; y: number; a: number; big: boolean; side: number }

export function wood(canvas: HTMLCanvasElement, o: { reduced: boolean; split: boolean; seed: number; from?: Pos; on(e: Ev, pan: number): void }): Wood {
  const g = canvas.getContext('2d', { alpha: false })!
  let W = 1, H = 1, R = 1, U = 60
  // ---- the trail: it bends, but it never turns back
  const f1 = 8 + (o.seed % 3), f2 = 3.7 + (o.seed % 4) * 0.3, ph = o.seed * 1.9
  const bend = (s: number) => {
    const calm = ease((s - 3) / 9) * ease((LONG - 3 - s) / 9)
    const split = o.split ? -0.62 * ease((s - FORK + 0.5) / 2) * ease((FORK + 13 - s) / 6) : 0
    return (0.62 * Math.sin(s / f1 + ph) + 0.3 * Math.sin(s / f2 + ph * 2)) * calm * (o.split ? 1 - 0.75 * ease((s - FORK + 9) / 5) * ease((FORK + 16 - s) / 5) : 1) + split
  }
  const main = lay([0, 0], LONG, 0.4, bend, 9 + o.seed)
  const iS = Math.round(SIDE / STEP), iF = Math.round(FORK / STEP)
  const side = o.split ? null : lay(main.p[iS], 13, 1.15, (s) => main.a[iS] - 1.25 + s * 0.02, 77)
  const stones = o.split ? lay(main.p[iF], 34, 0.66, (s) => mix(main.a[iF], 0.78, ease(s / 2.5)) - 0.5 * ease((s - 8) / 10) + 0.2 * Math.sin(s / 5), 78) : null
  const clear: V = side ? side.p[side.p.length - 1] : [999, 999]
  const end = main.p[main.p.length - 1]
  const cam = side ? { x: side.p[3][0] - 0.1, y: side.p[3][1] - 0.75, a: main.a[iS] - 1.25 } : null

  // ---- who walks
  const me = { x: o.from?.x ?? 0, y: o.from?.y ?? 0.75, a: o.from?.a ?? 0, v: 0, s: o.from?.s ?? 0 }
  const done = new Set<Ev>(o.from?.done ?? [])
  let knocks = o.from?.knocks ?? 0
  let pushT = 0, still = 0, paused = false, live = true
  let want: V | null = null, held: { x: number; y: number } | null = null, key: V = [0, 0]
  const eye = { x: me.x, y: me.y }
  let leaf = done.has('shut') ? 0 : 1
  let marks: Mark[] = o.from ? [...o.from.marks] : [], myStep = 0, foot = 1
  /** Where the other one is, along the trail, once it is on it; and before that, under the trees. */
  let it = o.from?.it ?? -99, itStep = 0, stopped = false
  const hid = { x: 0, y: 0, on: 0 }
  let waves: Wave[] = []
  let clock = 0, away = 0, far = 0, onSide = false, onStone = 0
  const pan = (x: number) => lim((x - me.x) / 8, -0.8, 0.8)
  const tell = (e: Ev, p = 0) => { if (done.has(e)) return false; done.add(e); o.on(e, p); return true }

  const near = (t: Trail, hint = -1) => {
    let b = 1e9, i0 = 0
    const a = hint < 0 ? 0 : Math.max(0, hint - 14), z = hint < 0 ? t.p.length : Math.min(t.p.length, hint + 15)
    for (let i = a; i < z; i++) { const q = (t.p[i][0] - me.x) ** 2 + (t.p[i][1] - me.y) ** 2; if (q < b) (b = q), (i0 = i) }
    const [nx, ny] = [Math.cos(t.a[i0]), -Math.sin(t.a[i0])]
    const dx = me.x - t.p[i0][0], dy = me.y - t.p[i0][1]
    const lat = dx * nx + dy * ny
    const along = dx * Math.sin(t.a[i0]) + dy * Math.cos(t.a[i0])
    const over = i0 === t.p.length - 1 ? Math.max(0, along) : i0 === 0 ? Math.max(0, -along) : 0
    return { i: i0, s: i0 * STEP + lim(along, -STEP, STEP), lat, d: Math.hypot(lat, over), a: t.a[i0] }
  }
  let at = near(main)

  // ---- the trees: one try per square of the ground, the same every time
  const cells = new Map<string, Tree | null>()
  const gap = (x: number, y: number, t: Trail | null) => { let b = 1e9; if (t) for (const p of t.p) b = Math.min(b, (p[0] - x) ** 2 + (p[1] - y) ** 2); return Math.sqrt(b) - (t?.half ?? 0) }
  const tree = (i: number, j: number): Tree | null => {
    const id = `${i},${j}`
    let t = cells.get(id)
    if (t === undefined) {
      const r = 0.95 + hash(i + 3, j) * 1.05
      const x = (i + 0.15 + hash(i, j + o.seed) * 0.7) * 2.05, y = (j + 0.15 + hash(i + 9, j * 3) * 0.7) * 2.05
      const free = Math.min(gap(x, y, main), gap(x, y, side), gap(x, y, stones), Math.hypot(x - clear[0], y - clear[1]) - 2.6)
      t = free > r * 0.86 && y - r * 0.6 > 0.2 && y + r * 0.6 < end[1] - 0.1 ? { x, y, r, k: Math.floor(hash(i, j + 5) * 5), a: hash(j, i) * 7 } : null
      cells.set(id, t)
    }
    return t
  }

  // ---- the plates
  let pics: HTMLCanvasElement[] = [], under = sheet(2)[0], floor: CanvasPattern | null = null
  let mist = sheet(2), wisp = sheet(2)[0]
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const r = Math.min(window.devicePixelRatio || 1, w < 760 ? 1.6 : 1.25)
    if (w === W && h === H && r === R && pics.length) return
    ;[W, H, R] = [w, h, r]
    canvas.width = Math.round(W * R)
    canvas.height = Math.round(H * R)
    U = Math.round(lim(Math.min(W / 7.4, H / 8.6), 46, 78))
    pics = [0, 1, 2, 3, 4].map((k) => crown(k, U * R * 1.75))
    under = shade(U * R * 1.3)
    floor = g.createPattern(litter(U * R), 'repeat')
    mist = sheet(W / 5, H / 5)
    const [c, q] = sheet(160)
    const d = dice(12)
    for (let i = 0; i < 26; i++) {
      const rr = 14 + d() * 26, cx = 40 + d() * 80, cy = 40 + d() * 80
      const l = q.createRadialGradient(cx, cy, 0, cx, cy, rr)
      l.addColorStop(0, 'rgb(0 0 0 / 0.16)')
      l.addColorStop(1, 'rgb(0 0 0 / 0)')
      q.fillStyle = l
      q.fillRect(0, 0, 160, 160)
    }
    wisp = c
    draw()
  }
  const midY = () => H * 0.61
  const sx = (x: number) => W / 2 + (x - eye.x) * U
  const sy = (y: number) => midY() - (y - eye.y) * U
  const back = (p: { x: number; y: number }): V => [eye.x + (p.x - W / 2) / U, eye.y - (p.y - midY()) / U]
  /** How thick the mist is here, 0 to 1. */
  const thick = () => o.split ? mix(0.34, 0.9, ease((me.s - 90) / 34)) + (onStone > 3 ? 0.1 * ease((onStone - 3) / 16) : 0) : mix(0.24, 0.93, ease((me.s - 101) / 22))

  const strip = (t: Trail, from: number, to: number, fill: string) => {
    const a = Math.max(0, from), z = Math.min(t.p.length - 1, to)
    if (z <= a) return
    const e = (i: number, k: number): V => { const w = k < 0 ? -t.l[i] : t.r[i]; return [sx(t.p[i][0] + Math.cos(t.a[i]) * w), sy(t.p[i][1] - Math.sin(t.a[i]) * w)] }
    g.beginPath()
    for (let i = a; i <= z; i++) g.lineTo(...e(i, -1))
    for (let i = z; i >= a; i--) g.lineTo(...e(i, 1))
    g.closePath()
    g.fillStyle = fill
    g.strokeStyle = 'rgb(18 66 112 / 0.5)'
    g.lineWidth = 0.09 * U
    g.stroke()
    g.fill()
  }
  const oval = (x: number, y: number, a: number, b: number, r: number, f: string) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill() }
  const wall = (y: number, x: number, dir: 1 | -1, open: number) => {
    // beyond the concrete nothing was printed
    const y0 = sy(y), t = 0.42 * U
    if ((dir < 0 && y0 > H + 4) || (dir > 0 && y0 < -4 - t)) return
    const top = dir < 0 ? y0 : y0 - t
    g.fillStyle = PAPER
    if (dir < 0) g.fillRect(0, top, W, H - top)
    else g.fillRect(0, 0, W, top + t)
    g.fillStyle = '#c3cfd2'
    g.fillRect(0, top, W, t)
    g.fillStyle = 'rgb(18 66 112 / 0.75)'
    g.fillRect(0, top - 1.5, W, 3)
    g.fillRect(0, top + t - 1.5, W, 3)
    const w0 = Math.floor((eye.x - W / U) / 1.2) * 1.2
    g.fillStyle = 'rgb(18 66 112 / 0.3)'
    for (let k = w0; k < eye.x + W / U; k += 1.2) g.fillRect(sx(k), top, 1.5, t)
    for (let k = 0; k < 60; k++) oval(((hash(k, 2) * 40 - eye.x) * U) % (W + 20) + (hash(k, 2) * 40 < eye.x ? W + 10 : 0), top + t * (0.15 + hash(k, 7) * 0.7), 1.6, 1.2, 0, 'rgb(18 66 112 / 0.35)')
    // the door in plan: a gap, a leaf on its hinge
    const dx = sx(x - 0.47), dw = 0.94 * U
    g.fillStyle = PAPER
    g.fillRect(dx, top, dw, t)
    g.save()
    g.translate(dx, dir < 0 ? top + 0.06 * U : top + t - 0.06 * U)
    g.rotate((dir < 0 ? -1 : 1) * open * 1.35)
    g.fillStyle = DEEP
    g.fillRect(0, -0.06 * U, dw, 0.12 * U)
    oval(dw * 0.88, dir * -0.1 * U, 0.05 * U, 0.05 * U, 0, DEEP)
    g.restore()
  }
  const walker = () => {
    const z = U * 1.22
    g.save()
    g.translate(sx(me.x), sy(me.y))
    g.rotate(me.a)
    oval(z * 0.05, z * 0.08, z * 0.33, z * 0.24, 0, 'rgb(12 47 90 / 0.32)')
    const st = Math.sin(myStep * Math.PI / 0.7) * (me.v > 0.1 ? 0.13 : 0)
    for (const s of [-1, 1]) oval(s * z * 0.1, -z * st * s, z * 0.055, z * 0.12, 0, '#071f3e')
    g.lineWidth = z * 0.045
    g.strokeStyle = '#eef4f0'
    g.fillStyle = '#0b2c55'
    g.beginPath()
    g.ellipse(0, 0, z * 0.27, z * 0.14, 0, 0, 7)
    g.stroke()
    g.fill()
    // both arms, out to the torch
    g.lineCap = 'round'
    for (const [w, c] of [[0.13, '#eef4f0'], [0.09, '#0b2c55']] as const) {
      g.strokeStyle = c
      g.lineWidth = z * w
      g.beginPath()
      g.moveTo(-z * 0.2, -z * 0.02)
      g.lineTo(-z * 0.02, -z * 0.26)
      g.moveTo(z * 0.2, -z * 0.02)
      g.lineTo(z * 0.03, -z * 0.26)
      g.stroke()
    }
    g.fillStyle = '#071f3e'
    g.fillRect(-z * 0.035, -z * 0.42, z * 0.08, z * 0.18)
    g.fillStyle = '#ffffff'
    g.fillRect(-z * 0.045, -z * 0.45, z * 0.1, z * 0.045)
    oval(0, z * 0.01, z * 0.125, z * 0.135, 0, '#eef4f0')
    oval(0, z * 0.01, z * 0.1, z * 0.11, 0, '#123f70')
    g.restore()
  }
  const beam = (q: CanvasRenderingContext2D, k: number, len: number, c: string, a: number) => {
    q.save()
    q.translate(sx(me.x) * k, sy(me.y) * k)
    q.rotate(me.a)
    const l = len * U * k
    const f = q.createRadialGradient(0, -0.35 * U * k, 0, 0, -0.35 * U * k, l)
    f.addColorStop(0, c.replace('A', String(a)))
    f.addColorStop(0.6, c.replace('A', String(a * 0.8)))
    f.addColorStop(1, c.replace('A', '0'))
    q.fillStyle = f
    for (const w of [0.44, 0.39, 0.34, 0.29, 0.24, 0.19]) {
      q.beginPath()
      q.moveTo(0, -0.3 * U * k)
      q.arc(0, -0.3 * U * k, l, -Math.PI / 2 - w, -Math.PI / 2 + w)
      q.closePath()
      q.fill()
    }
    q.restore()
  }

  let drawn = 0
  function draw() {
    if (!floor) return
    drawn++
    ;(canvas as HTMLCanvasElement & { drawn?: number }).drawn = drawn
    g.setTransform(R, 0, 0, R, 0, 0)
    const f = thick()
    // the ground goes by under the lens
    g.save()
    const ox = sx(0), oy = sy(0)
    g.setTransform(1, 0, 0, 1, Math.round(ox * R), Math.round(oy * R))
    g.fillStyle = floor
    g.fillRect(-Math.round(ox * R), -Math.round(oy * R), canvas.width, canvas.height)
    g.restore()
    const span = Math.ceil(Math.max(H / U, W / U) * 1.3 / STEP)
    const lost = 1 - ease((far - 1.8) / 2.4)
    const i0 = at.i
    const cut = done.has('fork') ? iF - 4 : 0
    g.globalAlpha = lost
    if (stones) {
      const q = near(stones)
      strip(stones, q.i - span, q.i + span, '#8fb4c6')
      for (let i = Math.max(0, q.i - span); i < Math.min(stones.p.length, q.i + span); i++) for (let k = 0; k < 4; k++) for (const h of [0, 0.25]) {
        const lat = (k - 1.5) * 0.31 + (h ? 0.1 : -0.05), al = h + (hash(i, k) - 0.5) * 0.05
        const [px, py, a] = [stones.p[i][0], stones.p[i][1], stones.a[i]]
        const X = sx(px + Math.cos(a) * lat + Math.sin(a) * al), Y = sy(py - Math.sin(a) * lat + Math.cos(a) * al)
        if (X > -20 && X < W + 20 && Y > -20 && Y < H + 20) oval(X, Y, U * 0.135, U * 0.105, a, hash(i + k, h) > 0.5 ? '#e4ecea' : '#cfdfe3')
      }
    }
    if (side) {
      g.globalAlpha = 1
      strip(side, 0, side.p.length - 1, '#dbe8e6')
      oval(sx(clear[0]), sy(clear[1]), 2.7 * U, 2.5 * U, 0, '#dbe8e6')
      oval(sx(clear[0]), sy(clear[1]), 1.9 * U, 1.7 * U, 0, '#e9f1ec')
      g.globalAlpha = lost
    }
    strip(main, Math.max(cut, i0 - span), i0 + span, EARTH)
    // pebbles, and grass that leans over the edge
    g.lineCap = 'round'
    for (let i = Math.max(cut, i0 - span); i < Math.min(main.p.length - 1, i0 + span); i++) {
      const [px, py] = main.p[i], a = main.a[i]
      const X = sx(px), Y = sy(py)
      if (Y < -30 || Y > H + 30) continue
      const l = (hash(i, 3) - 0.5) * 0.6
      oval(X + Math.cos(a) * l * U, Y + Math.sin(a) * l * U, U * (0.018 + hash(i, 4) * 0.028), U * 0.02, a, 'rgb(59 125 171 / 0.55)')
      if (i < 3) continue
      g.strokeStyle = i % 2 ? '#7fb3cd' : '#1f5b8d'
      g.lineWidth = U * 0.03
      g.beginPath()
      for (const s of [-1, 1]) for (let b = 0; b < 3; b++) {
        const w = s * (0.47 + hash(i, b) * 0.08), h = (hash(i + 5, b) - 0.5) * 0.5
        const gx = px + Math.cos(a) * w + Math.sin(a) * h, gy = py - Math.sin(a) * w + Math.cos(a) * h
        const e = a - s * (1.1 + hash(b, i) * 0.7), gl = 0.13 + hash(i, b + 7) * 0.09
        g.moveTo(sx(gx), sy(gy))
        g.lineTo(sx(gx + Math.sin(e) * gl), sy(gy + Math.cos(e) * gl))
      }
      g.stroke()
    }
    for (const m of marks) {
      const X = sx(m.x), Y = sy(m.y)
      if (Y < -20 || Y > H + 20) continue
      if (m.big) {
        oval(X, Y, U * 0.155, U * 0.225, m.a, 'rgb(12 47 90 / 0.86)')
        oval(X + U * 0.03, Y + U * 0.035, U * 0.1, U * 0.155, m.a, 'rgb(40 96 146 / 0.9)')
      } else {
        const c = Math.cos(m.a), s = Math.sin(m.a)
        oval(X, Y, U * 0.042, U * 0.07, m.a, 'rgb(59 125 171 / 0.6)')
        oval(X - s * U * 0.12, Y + c * U * 0.12, U * 0.034, U * 0.034, m.a, 'rgb(59 125 171 / 0.6)')
      }
    }
    g.globalAlpha = 1
    if (cam && done.has('wide')) {
      g.save()
      g.translate(sx(cam.x), sy(cam.y))
      g.rotate(cam.a)
      oval(U * 0.05, U * 0.07, U * 0.26, U * 0.32, 0, 'rgb(12 47 90 / 0.4)')
      g.fillStyle = '#eef4f0'
      g.fillRect(-U * 0.19, -U * 0.27, U * 0.38, U * 0.56)
      g.fillStyle = DEEP
      g.fillRect(-U * 0.155, -U * 0.235, U * 0.31, U * 0.49)
      g.fillRect(-U * 0.1, -U * 0.42, U * 0.2, U * 0.2)
      oval(0, -U * 0.42, U * 0.1, U * 0.04, 0, '#a9cfdf')
      g.fillStyle = '#6ba6c6'
      g.fillRect(-U * 0.22, -U * 0.1, U * 0.07, U * 0.3)
      g.restore()
    }
    beam(g, 1, mix(5.2, 3.6, f), 'rgb(255 255 246 / A)', 0.06)
    walker()
    // crowns, above everybody's head
    const x0 = Math.floor((eye.x - W / 2 / U - 2) / 2.05), x1 = Math.ceil((eye.x + W / 2 / U + 2) / 2.05)
    const y0 = Math.floor((eye.y - (H - midY()) / U - 2) / 2.05), y1 = Math.ceil((eye.y + midY() / U + 2) / 2.05)
    for (const low of [true, false]) for (let j = y1; j >= y0; j--) for (let i = x0; i <= x1; i++) {
      const t = tree(i, j)
      if (!t) continue
      if (low) {
        const r = t.r * U * 1.28, X = sx(t.x) + U * 0.12, Y = sy(t.y) + U * 0.16
        if (X > -r && X < W + r && Y > -r && Y < H + r) g.drawImage(under, X - r, Y - r, r * 2, r * 2)
        continue
      }
      let mx = 0, my = 0
      for (const w of waves) {
        const q = Math.hypot(t.x - w.x, t.y - w.y) || 1
        const k = w.t - q / 11
        if (k <= 0 || k > 2.6) continue
        const e = w.amp * Math.exp(-k * 1.1) * lim(1 - q / w.far, 0, 1) * (o.reduced ? Math.sin(Math.min(1, k / 2.6) * Math.PI) * 0.5 : Math.sin(k * 5.2))
        mx += ((t.x - w.x) / q) * e
        my += ((t.y - w.y) / q) * e
      }
      if (hid.on) {
        const dx = t.x - hid.x, dy = t.y - hid.y, q = Math.hypot(dx, dy) || 1
        const e = 0.6 * hid.on * lim(1 - q / 2.7, 0, 1)
        mx += (dx / q) * e
        my += (dy / q) * e
      }
      if (far > 0.8 && !onSide) { const dx = me.x - t.x, dy = me.y - t.y, q = Math.hypot(dx, dy) || 1, e = 0.3 * lim((far - 0.8) / 2, 0, 1) * lim(1.4 - q / 4, 0, 1); mx += (dx / q) * e; my += (dy / q) * e }
      const close = Math.hypot(t.x - me.x, t.y - me.y) / t.r
      const X = sx(t.x + mx) + (t.x - eye.x) * U * 0.06, Y = sy(t.y + my) - (t.y - eye.y) * U * 0.06
      const r = t.r * U * 1.16
      if (X < -r || X > W + r || Y < -r || Y > H + r) continue
      g.globalAlpha = close < 1.25 ? mix(0.3, 1, ease((close - 0.7) / 0.55)) : 1
      g.translate(X, Y)
      g.rotate(t.a + (mx - my) * 0.25)
      g.drawImage(pics[t.k], -r, -r, r * 2, r * 2)
      g.setTransform(R, 0, 0, R, 0, 0)
    }
    g.globalAlpha = 1
    // the mist, on a small plate: the torch and the feet keep their own hole in it
    const [mc, q] = mist
    const k = mc.width / W
    const red = o.split ? 0.55 : 0
    const pale = tint([186, 214, 228], [206, 176, 200], red), full = tint([22, 74, 158], [92, 58, 142], red)
    const c = tint(pale, full, ease(f * 1.15))
    q.globalCompositeOperation = 'source-over'
    q.clearRect(0, 0, mc.width, mc.height)
    q.fillStyle = rgb(c, mix(0.2, 0.985, f))
    q.fillRect(0, 0, mc.width, mc.height)
    q.globalCompositeOperation = 'destination-out'
    const drift = o.reduced ? 0 : clock * 0.22
    q.globalAlpha = mix(1, 0.3, f)
    for (let i = 0; i < 7; i++) {
      const wx = (((hash(i, 1) * 14 + drift * (0.6 + hash(i, 5)) - eye.x) % 14) + 14) % 14 - 3, wy = (((hash(i, 2) * 14 + eye.y) % 14) + 14) % 14 - 3
      const z = (3.4 + hash(i, 3) * 2.6) * U * k
      q.drawImage(wisp, wx * (W / 10) * k * 1.1, wy * (H / 10) * k * 1.1, z * 1.5, z)
    }
    q.globalAlpha = 1
    const pit = mix(4.6, 1.7, f) * U * k
    const X = sx(me.x) * k, Y = sy(me.y) * k
    const h = q.createRadialGradient(X, Y, 0, X, Y, pit)
    h.addColorStop(0, 'rgb(0 0 0 / 0.95)')
    h.addColorStop(0.45, 'rgb(0 0 0 / 0.72)')
    h.addColorStop(1, 'rgb(0 0 0 / 0)')
    q.fillStyle = h
    q.fillRect(0, 0, mc.width, mc.height)
    beam(q, k, mix(5.6, 4.1, f), 'rgb(0 0 0 / A)', 0.42)
    if (side && me.s > 86) {
      // the way that is too wide is also the way that is easy to see
      const cx = sx(mix(side.p[8][0], clear[0], 0.55)) * k, cy = sy(mix(side.p[8][1], clear[1], 0.55)) * k, rr = 7 * U * k
      const l = q.createRadialGradient(cx, cy, 0, cx, cy, rr)
      l.addColorStop(0, 'rgb(0 0 0 / 0.9)')
      l.addColorStop(1, 'rgb(0 0 0 / 0)')
      q.fillStyle = l
      q.fillRect(0, 0, mc.width, mc.height)
    }
    if (marks.some((m) => m.big)) {
      // the earth just behind shows, as far as the marks go
      const b = near(main, at.i), p = main.p[Math.max(0, b.i - 5)]
      const l = q.createRadialGradient(sx(p[0]) * k, sy(p[1]) * k, 0, sx(p[0]) * k, sy(p[1]) * k, 3.1 * U * k)
      l.addColorStop(0, 'rgb(0 0 0 / 0.8)')
      l.addColorStop(1, 'rgb(0 0 0 / 0)')
      q.fillStyle = l
      q.fillRect(0, 0, mc.width, mc.height)
    }
    g.imageSmoothingEnabled = true
    g.drawImage(mc, 0, 0, W, H)
    wall(0, 0, -1, leaf)
    wall(end[1] + 0.1, end[0], 1, 0)
    if (me.y < 0.6 || end[1] - me.y < 0.6) walker()
  }

  // ---- one frame of walking
  const wave = (dx: number, dy: number, amp: number, reach: number) => waves.push({ x: me.x + dx, y: me.y + dy, t: 0, amp, far: reach })
  const step = (dt: number): boolean => {
    clock += dt
    let busy = false
    const ax = held ? back(held) : want
    let dx = 0, dy = 0, pull = 0
    at = near(main, at.i)
    if (Math.abs(at.d) > 6) at = near(main)
    const byKey = !!(key[0] || key[1])
    const qS = side ? near(side) : null, qT = stones ? near(stones) : null
    const inSide = !!qS && at.d > 0.45 && (qS.d < 1.2 || Math.hypot(me.x - clear[0], me.y - clear[1]) < 2.8) && qS.s > 0.4
    const inStone = !!qT && qT.d < 1.3 && qT.s > 0.7 && qT.d - 0.66 < at.d - 0.4
    const ref = inStone ? qT! : at
    if (!paused && byKey) {
      const base = ref.d < 1.1 ? ref.a : 0
      const a = Math.atan2(key[0], key[1]) * (key[1] ? 1 : 0.86) + base
      dx = Math.sin(a); dy = Math.cos(a); pull = 2.3
    } else if (!paused && ax) {
      dx = ax[0] - me.x; dy = ax[1] - me.y
      const q = Math.hypot(dx, dy)
      if (q < 0.22) { if (!held) want = null } else { dx /= q; dy /= q; pull = lim(q * 1.5, 0.8, 2.6) }
    }
    // feet find the trail by themselves when the hand agrees with it
    if (pull && ref.d < 0.95 && !inSide) {
      const [tx, ty] = [Math.sin(ref.a), Math.cos(ref.a)]
      const dot = dx * tx + dy * ty, sgn = Math.sign(dot)
      const split = o.split && at.s > FORK - 1.5 && at.s < FORK + 3.5
      // a key has only eight ways to point, so it follows; a finger has to look where the trail goes
      if (Math.abs(dot) > (split ? 0.93 : byKey ? 0.5 : 0.72)) {
        const k = split ? 0.4 : byKey ? 0.8 : 0.42
        dx = mix(dx, tx * sgn - Math.cos(ref.a) * ref.lat * 1.6, k)
        dy = mix(dy, ty * sgn + Math.sin(ref.a) * ref.lat * 1.6, k)
        const q = Math.hypot(dx, dy) || 1
        dx /= q; dy /= q
      }
    }
    const rough = far > 0.35 && !inSide ? mix(0.55, 0.24, ease(far / 3.5)) : 1
    me.v += (pull * rough - me.v) * Math.min(1, dt * 7)
    if (me.v < 0.04) me.v = 0
    if (pull) {
      const a = Math.atan2(dx, dy)
      me.a += Math.atan2(Math.sin(a - me.a), Math.cos(a - me.a)) * Math.min(1, dt * 9)
      busy = true
      if (tell('first')) leaf = 1
    }
    const lx = me.x, ly = me.y
    if (me.v && pull) { me.x += dx * me.v * dt; me.y += dy * me.v * dt }
    // concrete, on both sides of the wood
    const low = 0.62, top = end[1] - 0.34
    if (me.y < low) {
      if (pull && dy < -0.5 && Math.abs(me.x) < 0.65 && done.has('shut')) {
        pushT += dt
        if (pushT > 0.5) { pushT = -4.6; knocks++; wave(0, 6, 0.1 + knocks * 0.12, 16); if (knocks > 1) (hid.x = me.x + 3.4 - knocks * 0.6), (hid.y = 3.2), (hid.on = 1); o.on('knock', 0) }
      }
      me.y = low
    }
    if (me.y > top) me.y = top
    const went = Math.hypot(me.x - lx, me.y - ly)
    if (!pull) pushT = Math.min(pushT, 0)
    if (pushT < 0) pushT = Math.min(0, pushT + dt)
    if (me.v && !pull) me.v = 0
    at = near(main, at.i)
    me.s = at.s
    far = inSide ? 0 : Math.max(0, Math.min(at.d - 0.4, qT && qT.s > 0.7 ? qT.d - 0.66 : 99, qS && qS.s > 0.7 ? qS.d - 1.15 : 99))
    onSide = inSide
    onStone = inStone ? qT!.s : 0
    if (went > 0.0005) {
      busy = true
      still = 0
      myStep += went
      if (myStep > 0.7) {
        myStep -= 0.7
        foot = -foot
        marks.push({ x: me.x + Math.cos(me.a) * 0.11 * foot, y: me.y - Math.sin(me.a) * 0.11 * foot, a: me.a, big: false, side: foot })
        footfall(far > 0.35 ? 'leaf' : inStone ? 'stone' : 'earth', foot)
      }
    } else still += dt

    if (paused) return busy
    // ---- what the file says happens, and where
    if (!done.has('shut') && me.y > 1.9) tell('shut')
    if (done.has('shut') && leaf > 0) { leaf = Math.max(0, leaf - dt * (o.reduced ? 9 : 2.6)); busy = true }
    const s = at.s
    if (s > 21) tell('wide')
    if (!o.split) {
      if (s > 64 && tell('howl', 0.7)) wave(15, 9, 0.62, 34)
      if (s > SIDE - 4.5) tell('cam')
      if (s > SIDE + 1.2 || inSide) tell('call', pan(clear[0]))
      if (s > 104) tell('fog')
      if (s > 110 && tell('howl2', -0.6)) wave(-7, -5, 0.62, 24)
      if (s > 124 && tell('roar', -0.5)) { wave(-6, 3, 0.8, 20); hid.x = me.x - 7; hid.y = me.y + 1; hid.on = 1 }
      if (s > 132 && tell('steps')) it = s - 9
    } else {
      if (s > 30) tell('murmur')
      if (s > 74) tell('who2')
      if (s > FORK - 5 && tell('fork')) wave(0, -3, 0.5, 20)
      if (inStone && qT!.s > 9) tell('quiet')
      if (inStone && qT!.s > 30) tell('stones')
    }
    if (s > LONG - 9 && !inStone) tell('near')
    if (s > LONG - 0.9 && Math.abs(me.x - end[0]) < 0.6 && me.y > end[1] - 0.6) tell('door')
    // off the trail
    if (far > 0.3 || inSide) { away += went; if (away > 1.1 && !awayTold) (awayTold = true), o.on('off', inSide ? 1 : 0) } else { if (away) away = 0; awayTold = false }
    if ((far > 4.4 && me.y > 1) || (inSide && (qS!.s > 7.5 || Math.hypot(me.x - clear[0], me.y - clear[1]) < 2.6))) tell('lost')
    // it goes as far as you go, and it stops when you stop, one pace behind
    if (hid.on) {
      const p = it > -50 ? main.p[lim(Math.round(it / STEP), 0, main.p.length - 1)] : null
      if (p) { hid.on = Math.max(0, hid.on - dt * 0.7); hid.x += (p[0] - hid.x) * dt; hid.y += (p[1] - hid.y) * dt; busy = busy || hid.on > 0 }
      else if (went > 0) { hid.x += (me.x - 5 - hid.x) * dt * 0.7; hid.y += (me.y - 4 - hid.y) * dt * 0.9 }
      if (knocks && s < 5) { hid.on = Math.max(0, hid.on - dt * 0.25); busy = busy || hid.on > 0 }
    }
    if (it > -50) {
      const goal = s - mix(8, 0.95, ease((s - 132) / 20))
      const close = s - 0.95
      const to = went > 0.0005 ? goal : o.reduced ? it : close
      if (to > it) {
        const mv = Math.min(to - it, dt * (went > 0.0005 ? 3.4 : 1.5))
        it += mv
        itStep += mv
        busy = true
        if (itStep > 0.92) {
          itStep = 0
          const i = lim(Math.round(it / STEP), 0, main.p.length - 1), k = (marks.length % 2 ? 1 : -1) * 0.17
          marks.push({ x: main.p[i][0] + Math.cos(main.a[i]) * k, y: main.p[i][1] - Math.sin(main.a[i]) * k, a: main.a[i], big: true, side: k })
          footfall('it', 0, lim(1 - (s - it) / 9, 0.15, 1))
          stopped = false
        }
      } else if (!stopped && close - it < 0.05 && still > 0.2) { stopped = true; o.on('stop', 0) }
    }
    if (marks.length > 90) marks = marks.slice(-80)
    if (waves.length) { waves.forEach((w) => (w.t += dt)); waves = waves.filter((w) => w.t < 5.4); busy = true }
    const ex = me.x - eye.x, ey = Math.max(me.y, 1.1) - eye.y
    if (Math.hypot(ex, ey) > 0.004) { const k = Math.min(1, dt * (o.reduced ? 12 : 5)); eye.x += ex * k; eye.y += ey * k; busy = true }
    return busy
  }
  let awayTold = false
  let footfall: Feet = () => {}
  let raf = 0, then = 0
  const run = (now: number) => {
    raf = 0
    if (!live) return
    const dt = Math.min(0.05, (now - then) / 1000 || 0.016)
    then = now
    const busy = step(dt)
    draw()
    if (busy || held || want || key[0] || key[1]) raf = requestAnimationFrame(run)
  }
  const kick = () => { if (!raf && live) { then = performance.now(); raf = requestAnimationFrame(run) } }
  const w: Wood = {
    size,
    point(p, tap) {
      if (p) held = p
      else { want = tap && held ? back(held) : null; held = null }
      kick()
    },
    aim(px, py) {
      if (held || want || key[0] || key[1] || paused) return
      const [ax, ay] = back({ x: px, y: py })
      const a = Math.atan2(ax - me.x, ay - me.y)
      if (Math.abs(Math.atan2(Math.sin(a - me.a), Math.cos(a - me.a))) < 0.04) return
      me.a = a
      kick()
    },
    keys(kx, ky) { key = [kx, ky]; want = null; kick() },
    stand() { held = want = null; key = [0, 0] },
    hold(on) { paused = on; if (on) held = want = null },
    pos: () => ({ x: me.x, y: me.y, s: me.s, done: [...done], knocks, a: me.a, it, marks }),
    feet(f) { footfall = f },
    free() { live = false; cancelAnimationFrame(raf); pics.forEach((c) => (c.width = c.height = 0)); canvas.width = canvas.height = 0 },
  }
  // the tests put the walker somewhere along the trail through this; it is not in the published site
  if (import.meta.env.DEV) Object.assign(canvas, { me, trail: main, jump: (s: number) => { const i = Math.round(s / STEP); [me.x, me.y] = main.p[i]; me.s = s; at = near(main); eye.x = me.x; eye.y = me.y; kick() }, seen: done, info: () => ({ far, onSide, onStone, it, s: me.s }) })
  return w
}
export type Feet = (what: 'earth' | 'leaf' | 'stone' | 'it', side: number, vol?: number) => void
