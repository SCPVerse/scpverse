// SCP-015: the pipes themselves. Each one is a line with square turns, drawn as a tube of whatever it is made of (steel,
// wood, bone, granite, ash, glass). A wall is drawn once and kept; it is only drawn again when something on it grew.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export type Mat = 'steel' | 'wood' | 'bone' | 'granite' | 'ash' | 'glass'
export type What = 'sea' | 'rats' | 'dust' | 'iron' | 'mercury' | 'insects' | 'oil' | 'knock' | 'fog'
export interface Def { m: Mat; w: number; p: Pt[]; has?: What; tall?: Pt[]; j?: number[]; jt?: number[] }
export interface Run { m: Mat; w: number; has?: What; x: number[]; y: number[]; n: number; len: number; j?: number[] }
export const STEP = 4
export const INK = '#1c2a27'
export const RED = '#d8452f'
export const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => ((k = lim(k)), k * k * (3 - 2 * k))
export const seed = (s: number) => () => ((s = (s * 16807) % 2147483647), s / 2147483647)

/** Turns a line in fractions of the stage into points every STEP px, with round elbows. */
export function lay(d: Def, W: number, H: number, u: number): Run {
  const w = d.w * u
  const p = (W < H && d.tall ? d.tall : d.p).map(([a, b]): Pt => [a * W, b * H])
  const x: number[] = []
  const y: number[] = []
  const put = (a: number, b: number) => (x.push(a), y.push(b))
  const line = (a: Pt, b: Pt) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP))
    for (let i = x.length ? 1 : 0; i <= n; i++) put(mix(a[0], b[0], i / n), mix(a[1], b[1], i / n))
  }
  let from = p[0]
  for (let i = 1; i < p.length; i++) {
    const c = p[i]
    const nx = p[i + 1]
    if (!nx) { line(from, c); break }
    const l1 = Math.hypot(c[0] - from[0], c[1] - from[1]) || 1
    const l2 = Math.hypot(nx[0] - c[0], nx[1] - c[1]) || 1
    const r = Math.min(w * 0.95 + 8, l1 * 0.98, l2 * 0.49)
    const a: Pt = [c[0] + ((from[0] - c[0]) / l1) * r, c[1] + ((from[1] - c[1]) / l1) * r]
    const b: Pt = [c[0] + ((nx[0] - c[0]) / l2) * r, c[1] + ((nx[1] - c[1]) / l2) * r]
    line(from, a)
    const n = Math.max(3, Math.round((r * 1.57) / STEP))
    for (let k = 1; k <= n; k++) {
      const t = k / n
      const q = 1 - t
      put(q * q * a[0] + 2 * q * t * c[0] + t * t * b[0], q * q * a[1] + 2 * q * t * c[1] + t * t * b[1])
    }
    from = b
  }
  const j = (W < H && d.jt) || d.j
  return { m: d.m, w, has: d.has, x, y, n: x.length, len: (x.length - 1) * STEP, j: j?.map((q) => near({ x, y, n: x.length } as Run, q * W, y[0])[0]) }
}
/** Where the pipe is at `s` px along it, and which way it goes. */
export function at(r: Run, s: number): [number, number, number, number] {
  const i = lim(s / STEP, 0, r.n - 1.001)
  const a = Math.floor(i)
  const f = i - a
  const [p, q] = [Math.max(0, a - 1), Math.min(r.n - 1, a + 2)]
  const dx = r.x[q] - r.x[p]
  const dy = r.y[q] - r.y[p]
  const l = Math.hypot(dx, dy) || 1
  return [mix(r.x[a], r.x[a + 1], f), mix(r.y[a], r.y[a + 1], f), dx / l, dy / l]
}
/** The point of the pipe nearest to x, y: how far along it, and how far away. */
export function near(r: Run, x: number, y: number): [number, number] {
  let b = 1e9
  let s = 0
  for (let i = 0; i < r.n; i++) {
    const d = (r.x[i] - x) ** 2 + (r.y[i] - y) ** 2
    if (d < b) (b = d), (s = i * STEP)
  }
  return [s, Math.sqrt(b)]
}
export function trace(g: G, r: Run, a = 0, b = r.len, ox = 0, oy = 0) {
  const i0 = Math.max(0, Math.round(a / STEP))
  const i1 = Math.min(r.n - 1, Math.round(b / STEP))
  g.beginPath()
  g.moveTo(r.x[i0] + ox, r.y[i0] + oy)
  for (let i = i0 + 1; i <= i1; i++) g.lineTo(r.x[i] + ox, r.y[i] + oy)
}

// dark side, body, light side, glint
export const TONE: Record<Mat, [string, string, string, string]> = {
  steel: ['#48616d', '#7c98a2', '#adc3c8', '#e9f2f0'],
  wood: ['#643719', '#96592b', '#bb8248', '#deb27a'],
  bone: ['#a88b62', '#dcc79d', '#f3e8cc', '#fffbf1'],
  granite: ['#6b4c58', '#96747f', '#b8989f', '#dbc6c8'],
  ash: ['#2a2c32', '#45484f', '#62666c', '#8f9397'],
  glass: ['#4f8f88', '#a9d3c9', '#d3ebe3', '#ffffff'],
}
const oval = (g: G, x: number, y: number, a: number, b: number, r = 0) => (g.beginPath(), g.ellipse(x, y, a, b, r, 0, 7), g.fill())

/** A pipe from `a` to `b` px along it. `open`: its end is a mouth, still going somewhere. */
export function tube(g: G, r: Run, a = 0, b = r.len, o: { open?: boolean; bare?: boolean; n?: number } = {}) {
  if (b - a < 6) return
  const { w } = r
  const [dark, body, light, glint] = TONE[r.m]
  const rnd = seed(977 + Math.round((o.n ?? 0) * 131 + w * 7 + r.x[0]))
  const k = Math.max(0.55, w / 74)
  g.save()
  g.lineJoin = 'round'
  g.lineCap = 'butt'
  const stroke = (c: string, wd: number, off = 0) => (trace(g, r, a, b, off, off), (g.strokeStyle = c), (g.lineWidth = wd), g.stroke())
  g.globalAlpha = o.bare ? 0 : 0.3
  trace(g, r, a, b, w * 0.1 + 3, w * 0.16 + 5)
  g.strokeStyle = '#173a33'
  g.lineWidth = w + 6
  g.stroke()
  g.globalAlpha = 1
  stroke(INK, w + 5)
  stroke(dark, w)
  stroke(body, w * 0.8, -w * 0.05)
  stroke(light, w * 0.4, -w * 0.13)
  if (r.m !== 'ash' && r.m !== 'wood') stroke(glint, Math.max(1.5, w * 0.075), -w * 0.21)
  /** Runs f along the pipe, turned so that x goes along it and y across, from -0.5 to 0.5 of its width. */
  const each = (gap: number, f: (i: number, s: number) => void, from = gap * 0.5) => {
    for (let s = a + from, i = 0; s < b - 4; s += gap, i++) {
      const [x, y, tx, ty] = at(r, s)
      g.save()
      g.translate(x, y)
      g.rotate(Math.atan2(ty, tx))
      f(i, s)
      g.restore()
    }
  }
  const band = (len: number, wide: number, c: [string, string, string]) => {
    g.fillStyle = INK
    g.beginPath(); g.roundRect(-len / 2 - 2.5, -w * wide - 2.5, len + 5, w * wide * 2 + 5, 4); g.fill()
    g.fillStyle = c[0]
    g.fillRect(-len / 2, -w * wide, len, w * wide * 2)
    g.fillStyle = c[1]
    g.fillRect(-len / 2, -w * wide * 0.72, len, w * wide * 1.3)
    g.fillStyle = c[2]
    g.fillRect(-len / 2, -w * wide * 0.5, len, w * wide * 0.5)
  }
  if (r.m === 'steel') {
    // rust under the joints, and bolts round them
    each(23, () => {
      // none under the stencilled name
      if (rnd() > 0.24 || r.j) return
      const [q, z] = [(rnd() - 0.32) * w * 0.7, 0.6 + rnd() * 0.9]
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 3 ? 'rgb(150 78 42 / 0.5)' : 'rgb(106 50 28 / 0.55)'
        oval(g, (rnd() - 0.5) * 26 * z * k, lim(q + (rnd() - 0.5) * 12 * z * k, -w * 0.4, w * 0.4), (2 + rnd() * 6) * z * k, (1.4 + rnd() * 2.6) * z * k)
      }
    })
    const joint = (f: () => void) => (r.j ? r.j.forEach((q) => each(1e6, f, q - a)) : each(Math.max(150, w * 2.7), f, Math.max(70, w * 1.1)))
    joint(() => {
      for (const d of [-1, 1]) {
        g.save(); g.translate(d * w * 0.13, 0)
        band(w * 0.18, 0.64, ['#3c525d', '#6b8791', '#9db5bb'])
        g.restore()
      }
      g.fillStyle = INK
      for (const q of [-0.5, -0.18, 0.18, 0.5]) (g.beginPath(), g.roundRect(-w * 0.31, q * w - w * 0.055, w * 0.62, w * 0.11, 2), g.fill())
      g.fillStyle = '#d5e2e1'
      for (const q of [-0.5, -0.18, 0.18, 0.5]) (g.beginPath(), g.roundRect(-w * 0.28, q * w - w * 0.03, w * 0.07, w * 0.06, 1), g.fill())
    })
  } else if (r.m === 'wood') {
    // the grain runs along it, round the knots
    g.lineCap = 'round'
    for (let j = 0; j < 7; j++) {
      const q = (j - 3) * 0.13
      g.strokeStyle = j % 3 ? 'rgb(78 40 16 / 0.6)' : 'rgb(255 220 170 / 0.45)'
      g.lineWidth = Math.max(1.2, 2 * k)
      let s = a + rnd() * 30
      while (s < b - 12) {
        const e = Math.min(b - 6, s + 36 + rnd() * 120)
        g.beginPath()
        for (let t = s; t <= e; t += STEP * 2) {
          const [x, y, tx, ty] = at(r, t)
          const v = q * w + Math.sin(t * 0.021 + j) * w * 0.035
          if (t === s) g.moveTo(x - ty * v, y + tx * v)
          else g.lineTo(x - ty * v, y + tx * v)
        }
        g.stroke()
        s = e + 10 + rnd() * 24
      }
    }
    each(168, () => {
      g.fillStyle = '#5a2f14'; oval(g, 0, w * 0.1, 12 * k, 7 * k)
      g.strokeStyle = '#d9a768'; g.lineWidth = 1.8 * k; g.beginPath(); g.ellipse(0, w * 0.1, 16 * k, 10 * k, 0, 0, 7); g.stroke()
    }, 110)
    // lashed together with twine: there is no metal in it
    each(224, () => {
      for (let i = -3; i <= 3; i++) {
        g.strokeStyle = INK; g.lineWidth = 8.5 * k; g.beginPath(); g.moveTo(i * 7 * k - 2, -w * 0.54); g.lineTo(i * 7 * k + 2, w * 0.54); g.stroke()
        g.strokeStyle = i % 2 ? '#e7d5a6' : '#cdb67f'; g.lineWidth = 5.4 * k; g.stroke()
      }
    }, 60)
  } else if (r.m === 'bone') {
    // long bones end to end
    each(Math.max(118, w * 2.5), (_, s) => {
      if (o.bare && s > b - w) return
      const lobes = (rr: number, c: string, off = 0) => {
        g.fillStyle = c
        for (const d of [-1, 1]) for (const e of [-1, 1]) oval(g, d * w * 0.34 + off, e * w * 0.27 + off, rr * 1.06, rr)
      }
      lobes(w * 0.4 + 2.5, INK)
      lobes(w * 0.4, '#c9b083')
      lobes(w * 0.33, '#ecdcb7', -w * 0.03)
      lobes(w * 0.17, '#fffaf0', -w * 0.08)
      g.strokeStyle = INK; g.lineWidth = 3.4 * k; g.lineCap = 'round'
      g.beginPath(); g.moveTo(-1, -w * 0.6); g.quadraticCurveTo(w * 0.06, 0, -1, w * 0.6); g.stroke()
    }, 62)
    g.strokeStyle = 'rgb(120 92 52 / 0.5)'; g.lineWidth = 1.5; g.lineCap = 'round'
    each(41, () => { const q = (rnd() - 0.4) * w * 0.7; g.beginPath(); g.moveTo(-9, q); g.lineTo(5 + rnd() * 9, q + 2); g.stroke() })
  } else if (r.m === 'granite') {
    for (const [c, z, gap] of [['#3f2a34', 1.9, 5], ['#e9dbda', 1.6, 6], ['#7d5563', 2.6, 9]] as const) {
      g.fillStyle = c
      each(gap, () => { for (let i = 0; i < Math.max(1, w / 34); i++) oval(g, rnd() * gap, (rnd() - 0.5) * w * 0.9, z * (0.6 + rnd()) * k, z * (0.6 + rnd() * 0.5) * k) }, 0)
    }
    each(Math.max(128, w * 1.7), () => {
      band(w * 0.34, 0.58, ['#5d404c', '#86646f', '#a98991'])
      g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -w * 0.58); g.lineTo(0, w * 0.58); g.stroke()
    }, 84)
  } else if (r.m === 'ash') {
    // pressed in layers that crumble at the edge
    each(9, () => {
      const q = (rnd() - 0.5) * w * 0.92
      g.fillStyle = rnd() > 0.5 ? '#75797f' : '#2b2d33'
      g.beginPath(); g.moveTo(-6 * k, q); g.lineTo(2 * k, q - 4 * k * rnd()); g.lineTo(12 * k, q + 2); g.lineTo(3 * k, q + 3.4 * k); g.fill()
    }, 4)
    each(12, () => {
      const e = rnd() > 0.5 ? 1 : -1
      g.fillStyle = INK; oval(g, 0, e * (w / 2 + 1), 5 + rnd() * 5, 3 + rnd() * 2)
      if (rnd() > 0.55) (g.fillStyle = '#c9bfb0'), oval(g, rnd() * 9, (rnd() - 0.6) * w * 0.7, 2.2 * k, 1.3 * k)
    }, 6)
    each(Math.max(132, w * 2.3), () => band(w * 0.26, 0.56, ['#24262b', '#3d4047', '#5d6167']), 90)
  }
  if (o.open) {
    const [x, y, tx, ty] = at(r, b)
    g.translate(x, y)
    g.rotate(Math.atan2(ty, tx))
    g.fillStyle = INK; oval(g, 0, 0, w * 0.27 + 3, w * 0.57 + 3)
    g.fillStyle = light; oval(g, 0, 0, w * 0.27, w * 0.57)
    g.fillStyle = body; oval(g, w * 0.02, w * 0.02, w * 0.22, w * 0.49)
    g.fillStyle = '#0d1a18'; oval(g, w * 0.02, 0, w * 0.18, w * 0.42)
  }
  g.restore()
}
/** The team’s red tape, round a pipe. */
export function tape(g: G, r: Run, s: number) {
  const [x, y, tx, ty] = at(r, s)
  const h = r.w * 0.56
  g.save()
  g.translate(x, y)
  // the loose end always hangs down
  g.rotate(tx < -0.01 ? Math.atan2(-ty, -tx) : Math.atan2(ty, tx))
  g.fillStyle = INK; g.fillRect(-9, -h - 2, 18, h * 2 + 4)
  g.fillStyle = '#a92f1d'; g.fillRect(-6.5, -h, 13, h * 2)
  g.fillStyle = RED; g.fillRect(-6.5, -h, 13, h * 1.35)
  g.fillStyle = '#ff8a6e'; g.fillRect(-6.5, -h * 0.6, 13, h * 0.24)
  // a loose end
  g.fillStyle = INK; g.beginPath(); g.moveTo(-8, h - 2); g.lineTo(8, h - 2); g.lineTo(13, h + 19); g.lineTo(3, h + 15); g.lineTo(-4, h + 21); g.fill()
  g.fillStyle = RED; g.beginPath(); g.moveTo(-5, h - 2); g.lineTo(5.500, h - 2); g.lineTo(9, h + 14); g.lineTo(3, h + 11); g.lineTo(-2, h + 16); g.fill()
  g.restore()
}

/** Everything behind: pipes behind pipes behind pipes, paler the farther they are. */
export function heap(g: G, W: number, H: number, u: number, s: number) {
  const rnd = seed(s)
  g.fillStyle = '#c9d8c6'
  g.fillRect(0, 0, W, H)
  const tiers = [['#b3c8b6', '#a4bcab', '#c3d4c3', 20, 26], ['#93b0a0', '#7b9c8b', '#aac3b2', 17, 34], ['#6d9181', '#4c7262', '#8aab9a', 13, 40]] as const
  for (const [body, edge, light, n, wide] of tiers) {
    for (let i = 0; i < n; i++) {
      const w = wide * (0.45 + rnd() * 1.1)
      const flat = rnd() > 0.5
      const p: Pt[] = [flat ? [-0.05, rnd()] : [rnd(), -0.05]]
      let h = flat
      for (let k = 0; k < 4; k++) {
        const [a, b] = p[p.length - 1]
        p.push(h ? [k === 3 ? 1.1 : a + (rnd() - 0.2) * 0.5, b] : [a, k === 3 ? 1.1 : b + (rnd() - 0.2) * 0.55])
        h = !h
      }
      const r = lay({ m: 'steel', w, p }, W, H, u)
      g.lineJoin = 'round'
      for (const [c, wd, off] of [[edge, r.w + 4, 0], [body, r.w, 0], [light, r.w * 0.26, -r.w * 0.16]] as const) (trace(g, r, 0, r.len, off, off), (g.strokeStyle = c), (g.lineWidth = wd), g.stroke())
      for (let q = 60 + rnd() * 90; q < r.len; q += 150 + rnd() * 160) {
        const [x, y, tx, ty] = at(r, q)
        g.save(); g.translate(x, y); g.rotate(Math.atan2(ty, tx))
        g.fillStyle = edge; g.fillRect(-r.w * 0.2, -r.w * 0.68, r.w * 0.4, r.w * 1.36)
        g.fillStyle = body; g.fillRect(-r.w * 0.1, -r.w * 0.6, r.w * 0.2, r.w * 1.2)
        g.restore()
      }
    }
    if (n === 17) {
      // two old boilers, stuck where they are
      for (let i = 0; i < 2; i++) {
        const [x, y] = [W * (0.24 + i * 0.5 + rnd() * 0.08), H * (0.34 + rnd() * 0.36)]
        const [a, b] = [120 * u, 86 * u]
        g.fillStyle = '#5f8474'; g.beginPath(); g.roundRect(x - a - 4, y - b - 4, a * 2 + 8, b * 2 + 8, b); g.fill()
        g.fillStyle = '#86a797'; g.beginPath(); g.roundRect(x - a, y - b, a * 2, b * 2, b); g.fill()
        g.fillStyle = '#a3bfae'; g.beginPath(); g.roundRect(x - a * 0.8, y - b * 0.78, a * 1.5, b * 0.5, b * 0.25); g.fill()
        g.fillStyle = '#5f8474'
        for (let k = 0; k < 9; k++) oval(g, x - a * 0.4, y - b * 0.88 + k * b * 0.22, 3 * u, 3 * u), oval(g, x + a * 0.4, y - b * 0.88 + k * b * 0.22, 3 * u, 3 * u)
        g.fillStyle = '#4c7262'; oval(g, x, y, 25 * u, 25 * u)
        g.fillStyle = '#d6e3d3'; oval(g, x, y, 20 * u, 20 * u)
        g.strokeStyle = '#4c7262'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11 * u, y - 10 * u); g.stroke()
      }
    }
    g.fillStyle = 'rgb(201 216 198 / 0.2)'
    g.fillRect(0, 0, W, H)
  }
}
/** The gap a person can just squeeze through. */
export function gap(g: G, x: number, y: number, u: number) {
  const [a, b] = [88 * u, 138 * u]
  g.fillStyle = INK
  g.beginPath(); g.roundRect(x - a - 5, y - b - 5, a * 2 + 10, b * 2 + 10, 60 * u); g.fill()
  g.save()
  g.beginPath(); g.roundRect(x - a, y - b, a * 2, b * 2, 56 * u); g.clip()
  const l = g.createLinearGradient(0, y - b, 0, y + b)
  l.addColorStop(0, '#0e211d'); l.addColorStop(0.6, '#16342d'); l.addColorStop(1, '#23483e')
  g.fillStyle = l
  g.fillRect(x - a, y - b, a * 2, b * 2)
  g.lineJoin = 'round'
  for (const [c, wd] of [['#091714', 26], ['#285145', 20], ['#3b6a5b', 6]] as const) {
    g.strokeStyle = c; g.lineWidth = wd * u
    g.beginPath(); g.moveTo(x - a * 1.2, y - b * 0.52); g.lineTo(x + a * 0.36, y - b * 0.52); g.lineTo(x + a * 0.36, y + b * 1.2); g.moveTo(x - a * 0.5, y - b * 1.2); g.lineTo(x - a * 0.5, y + b * 0.3); g.lineTo(x + a * 1.3, y + b * 0.3); g.stroke()
  }
  g.restore()
}
/** The line the three of them are tied to. */
export function rope(g: G, p: Pt[], u: number, lit = 0) {
  const go = () => {
    g.beginPath()
    g.moveTo(...p[0])
    for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2)
    g.lineTo(...p[p.length - 1])
  }
  const w = Math.max(8, 13 * u)
  g.save()
  g.lineCap = 'butt'
  g.lineJoin = 'round'
  if (lit) (go(), (g.strokeStyle = `rgb(255 246 214 / ${0.55 * lit})`), (g.lineWidth = w + 16), g.stroke())
  go(); g.strokeStyle = INK; g.lineWidth = w + 4; g.stroke()
  g.strokeStyle = '#fbf0d6'; g.lineWidth = w; g.stroke()
  g.setLineDash([w * 0.7, w * 1.1]); g.strokeStyle = RED; g.stroke()
  g.restore()
}
