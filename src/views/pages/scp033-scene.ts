// SCP-033: how the room is drawn. An old school room, seen by whoever sits at the table: green wall, window light, walnut,
// and one thing that is perfectly straight, which is the edge of the page itself.
import { mix } from '../tapes/kit'
import { area, box, dist, edge, faults, from, inside, middle, rnd, sideLen, STEP, type Fault, type Pt, type Sheet } from './scp033-sheet'

export type G = CanvasRenderingContext2D
export interface Rect { x: number; y: number; w: number; h: number }
export interface Plan {
  W: number; H: number; tall: boolean
  /** The opening in the page, and the line where the wall meets the table. */
  f: Rect; ty: number
  s: Rect
  board: Pt[]
  me: { x: number; u: number }
  say: Rect
  stove: { x: number; y: number; u: number }
  vault: { x: number; y: number; u: number }
  clock: { x: number; y: number; r: number } | null
  glass: { x: number; y: number; u: number }
  off: Rect
  rule: Rect
  note: Rect | null
}
export const INK = '#2a1d18'
export const PAGE = '#f3ead4'
const WALL = '#bccaa4'
const DADO = '#7f9a72'
const PLUM = '#7b2f4a'

export function plan(W: number, H: number): Plan {
  const tall = (W < 760 && W < H * 1.2) || W < H * 0.9
  const f: Rect = tall ? { x: 12, y: 60, w: W - 24, h: H - 72 } : { x: 28, y: 72, w: W - 56, h: H - 100 }
  const r = f.x + f.w
  const b = f.y + f.h
  if (tall) {
    const big = Math.min(1.5, Math.max(1, W / 390))
    const sayH = 77 * (W > 500 ? 1.1 : 1)
    const wall = Math.max(96, Math.min(190, (H - 480) * 0.42))
    const ty = f.y + 6 + sayH + wall
    const top = ty + 58
    const w = f.w - 44
    const h = Math.min(b - 38 - top, w * 1.02)
    const u = wall / 205
    return {
      W, H, tall, f, ty,
      s: { x: f.x + 22, y: top + (b - 34 - top - h) / 2, w, h },
      board: [[f.x + 10, ty - wall + 12], [f.x + f.w * 0.36, ty - wall + 4], [f.x + f.w * 0.375, ty - 12], [f.x + 15, ty - 6]],
      me: { x: f.x + f.w * 0.49, u }, say: { x: f.x + 14, y: f.y + 8, w: f.w - 28, h: sayH },
      stove: { x: r - Math.min(42, u * 84) * big, y: ty + 4, u: Math.min(u * 0.92, 0.55 * big) }, vault: { x: f.x + f.w * 0.715, y: ty - Math.min(wall * 0.34, 38 * big), u: Math.min(u * 0.74, 0.44 * big) },
      clock: null, glass: { x: f.x + 34, y: ty + 50, u: 0.41 },
      off: { x: r - 84, y: ty + 6, w: 66, h: 48 }, rule: { x: f.x + 26, y: b - 27, w: f.w - 52, h: 17 }, note: null,
    }
  }
  const ty = f.y + Math.max(190, Math.min(330, f.h * 0.37))
  const wall = ty - f.y
  const h = Math.min(b - 44 - ty - 22, 520)
  const w = Math.min(h * 1.34, f.w * 0.46)
  const c = f.x + f.w * 0.5
  const free = r - c - w / 2
  const ow = Math.min(142, free - 56)
  return {
    W, H, tall, f, ty,
    s: { x: c - w / 2, y: ty + 22 + (b - 44 - ty - 22 - h) / 2, w, h },
    board: [[f.x + f.w * 0.035, f.y + wall * 0.15], [f.x + f.w * 0.235, f.y + wall * 0.09], [f.x + f.w * 0.243, ty - wall * 0.12], [f.x + f.w * 0.042, ty - wall * 0.17]],
    me: { x: f.x + f.w * 0.312, u: (wall * 0.87) / 200 },
    say: { x: f.x + f.w * 0.385, y: f.y + 18, w: f.w * 0.325, h: wall - 36 },
    stove: { x: r - f.w * 0.075, y: ty + 12, u: wall / 250 }, vault: { x: r - f.w * 0.208, y: ty - wall * 0.3, u: wall / 265 },
    clock: { x: r - f.w * 0.2, y: f.y + wall * 0.2, r: wall * 0.115 }, glass: { x: f.x + Math.max(44, f.w * 0.06), y: ty + 74 * Math.max(0.6, Math.min(1, wall / 290)), u: Math.max(0.6, Math.min(1, wall / 290)) },
    off: { x: free < 340 ? r - free / 2 - ow / 2 : r - f.w * 0.135, y: ty + h * 0.32, w: ow, h: ow * 0.775 }, rule: { x: c - f.w * 0.3, y: b - 34, w: f.w * 0.6, h: 21 },
    note: { x: f.x + f.w * 0.035, y: ty + h * 0.36, w: Math.min(250, c - w / 2 - f.x - f.w * 0.035 - 34), h: 190 },
  }
}

// ---------------------------------------------------------------- signs. Never a digit, nor anything that could pass for one
const SIGNS = ['M16 3c-5-3-6 2-6 6v6c0 5-2 8-6 6', 'M19 6V4H6l7 8-7 8h13v-2', 'M2 13l4-1 4 9L15 4h7', 'M4 5h16l-8 15z', 'M5 7h14M5 12h14M5 17h14', 'M4 4l8 16 8-16M7 11h10', 'M12 3v11M6 8.500h12M6 19h12', 'M3 12h17M14 6l6 6-6 6', 'M12 4v16M4 20h16', 'M19 5L5 19h15', 'M3 9q4-5 9 0t9 0M3 16q4-5 9 0t9 0', 'M19 5h-6a7 7 0 0 0 0 14h6M6 12h12', 'M15 3c-5 0-4 3-4 5s0 4-4 4c4 0 4 2 4 4s-1 5 4 5', 'M5 20v-8a7 7 0 0 1 14 0v8', 'M5 5l14 14M19 5L5 19', 'M3 20L12 4l9 16M8 13h8']
export const KINDS = SIGNS.length
const sheets = new Map<string, HTMLCanvasElement[]>()
/** The signs in chalk, in charcoal or in thin ink: rubbed, never crisp. */
export function signs(ink: string, wide = 2.4): HTMLCanvasElement[] {
  const k = ink + wide
  let a = sheets.get(k)
  if (!a) {
    a = SIGNS.map((d, n) => {
      const c = document.createElement('canvas')
      c.width = c.height = 72
      const g = c.getContext('2d')!
      g.scale(2.4, 2.4)
      g.translate(3, 3)
      g.lineCap = g.lineJoin = 'round'
      const p = new Path2D(d)
      g.strokeStyle = ink
      for (let i = 0; i < 6; i++) {
        g.save()
        g.translate((rnd(n * 9 + i) - 0.5) * 1.5, (rnd(n * 5 + i + 50) - 0.5) * 1.5)
        g.globalAlpha = i ? 0.24 : 0.62
        g.lineWidth = i ? wide * (0.5 + rnd(i) * 0.9) : wide
        g.stroke(p)
        g.restore()
      }
      // the grain of the stick
      g.globalCompositeOperation = 'destination-out'
      for (let i = 0; i < 90; i++) { g.globalAlpha = 0.5; g.fillRect(rnd(i + n) * 24, rnd(i * 3 + n) * 24, 0.7, 0.7) }
      return c
    })
    sheets.set(k, a)
  }
  return a
}
export const stamp = (g: G, a: HTMLCanvasElement[], n: number, x: number, y: number, s: number, rot: number, alpha: number) => {
  if (alpha <= 0.01) return
  g.save()
  g.globalAlpha = Math.min(1, alpha)
  g.translate(x, y)
  g.rotate(rot)
  g.drawImage(a[((n % KINDS) + KINDS) % KINDS], -s / 2, -s / 2, s, s)
  g.restore()
}

const poly = (g: G, p: Pt[]) => {
  g.beginPath()
  p.forEach((q) => g.lineTo(q[0], q[1]))
  g.closePath()
}
const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}

// ---------------------------------------------------------------- the paper
let pulp: HTMLCanvasElement | null = null
const WRAP: Pt[] = [0, -512, 512].flatMap((a) => [0, -512, 512].map((b) => [a, b] as Pt))
/** One piece of handmade paper, seen close: fibres every way, and none of them straight. */
const texture = () => {
  if (pulp) return pulp
  pulp = document.createElement('canvas')
  pulp.width = pulp.height = 512
  const g = pulp.getContext('2d')!
  g.fillStyle = '#efdfb8'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 130; i++) {
    const x = rnd(i) * 512
    const y = rnd(i + 200) * 512
    const r = 30 + rnd(i + 400) * 60
    const q = g.createRadialGradient(x, y, 0, x, y, r)
    const c = i % 2 ? '255 247 222' : '214 190 138'
    q.addColorStop(0, `rgb(${c} / 0.24)`)
    q.addColorStop(1, `rgb(${c} / 0)`)
    g.fillStyle = q
    for (const [a, b] of WRAP) { g.save(); g.translate(a, b); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore() }
  }
  g.lineCap = 'round'
  for (let i = 0; i < 620; i++) {
    const x = rnd(i * 2.1) * 512
    const y = rnd(i * 3.7) * 512
    const a = rnd(i * 5.3) * 6.28
    const l = 6 + rnd(i * 1.3) * 26
    const k = (rnd(i * 7.9) - 0.5) * 18
    g.strokeStyle = i % 9 === 0 ? 'rgb(122 88 46 / 0.42)' : i % 3 ? 'rgb(255 251 234 / 0.6)' : 'rgb(188 158 104 / 0.42)'
    g.lineWidth = 0.6 + rnd(i) * 1.1
    g.beginPath()
    for (const [u, v] of WRAP) { g.moveTo(x + u, y + v); g.quadraticCurveTo(x + u + Math.cos(a) * l * 0.5 - Math.sin(a) * k, y + v + Math.sin(a) * l * 0.5 + Math.cos(a) * k, x + u + Math.cos(a) * l, y + v + Math.sin(a) * l) }
    g.stroke()
  }
  return pulp
}
const slow = (s: number, seed: number) => {
  const i = Math.floor(s)
  const k = s - i
  const e = k * k * (3 - 2 * k)
  return mix(rnd(i + seed), rnd(i + 1 + seed), e) - 0.5
}
/** One border as it is seen: what the hand did, plus the fibre. */
const run = (s: Sheet, i: number): Pt[] => {
  const e = s.e[i]
  const a = s.v[i]
  const l = sideLen(s, i)
  const s0 = (a[0] - e.o[0]) * e.d[0] + (a[1] - e.o[1]) * e.d[1]
  const out: Pt[] = []
  for (let t = 0; t < l; t += 2.5) {
    const at = s0 + t
    const ends = Math.min(1, Math.min(t, l - t) / 16)
    const w = e.wob ? e.wob[Math.max(0, Math.min(e.wob.length - 1, Math.round(Math.abs(at) / STEP)))] : 0
    const fine = e.torn ? (rnd(Math.floor(at / 2.5) + e.seed * 3) - 0.5) * 2.8 + slow(at / 13, e.seed) * 5 : (rnd(Math.floor(at / 2.5) + e.seed) - 0.5) * 1 + slow(at / 22, e.seed) * 1.8
    const o = (w * 0.85 + fine) * ends
    out.push([a[0] + e.d[0] * t - e.d[1] * o, a[1] + e.d[1] * t + e.d[0] * o])
  }
  return out
}
export interface Painted { c: HTMLCanvasElement; x: number; y: number; w: number; h: number }
/** The sheet, painted once for every tear. */
export function paint(s: Sheet, dpr: number): Painted {
  const pad = 34
  const b = box(s.v)
  const w = Math.ceil(b.w + pad * 2)
  const h = Math.ceil(b.h + pad * 2)
  const c = document.createElement('canvas')
  c.width = w * dpr
  c.height = h * dpr
  const g = c.getContext('2d')!
  const x = b.l - pad
  const y = b.t - pad
  g.scale(dpr, dpr)
  g.translate(-x, -y)
  const runs = s.v.map((_, i) => run(s, i))
  const p = new Path2D()
  runs.flat().forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])))
  p.closePath()
  g.save()
  g.shadowColor = 'rgb(24 8 4 / 0.5)'
  g.shadowBlur = 20 * dpr
  g.shadowOffsetX = 5 * dpr
  g.shadowOffsetY = 11 * dpr
  g.fillStyle = '#efdfb8'
  g.fill(p)
  g.restore()
  g.save()
  g.clip(p)
  const tx = texture()
  for (let i = Math.floor(b.l / 512) * 512; i < b.l + b.w + 20; i += 512) for (let j = Math.floor(b.t / 512) * 512; j < b.t + b.h + 20; j += 512) g.drawImage(tx, i, j)
  const q = g.createLinearGradient(b.l, b.t, b.l + b.w, b.t + b.h)
  q.addColorStop(0, 'rgb(255 250 226 / 0.5)')
  q.addColorStop(1, 'rgb(150 106 58 / 0.2)')
  g.fillStyle = q
  g.fillRect(b.l - 20, b.t - 20, b.w + 40, b.h + 40)
  g.lineJoin = 'round'
  // where it was torn the paper shows its inside: thick, pale, uneven
  runs.forEach((r, i) => {
    if (!s.e[i].torn) return line(g, 'rgb(170 136 82 / 0.4)', 3, ...r.flat())
    line(g, 'rgb(150 112 62 / 0.3)', 21, ...r.flat())
    line(g, '#f7ebcb', 16, ...r.flat())
    line(g, '#fffaea', 8, ...r.flat())
  })
  g.restore()
  g.lineCap = 'round'
  runs.forEach((r, i) => {
    if (!s.e[i].torn) return
    const e = s.e[i]
    for (let k = 2; k < r.length; k += 2) {
      const z = rnd(k * 3.3 + e.seed)
      if (z < 0.36) continue
      const l = 2 + z * z * 9
      const a = (rnd(k + e.seed) - 0.5) * 1.9
      const nx = e.d[1] * Math.cos(a) + e.d[0] * Math.sin(a)
      const ny = -e.d[0] * Math.cos(a) + e.d[1] * Math.sin(a)
      line(g, 'rgb(255 249 230 / 0.85)', 0.9, r[k][0] - nx * 2, r[k][1] - ny * 2, r[k][0] + nx * l, r[k][1] + ny * l)
    }
  })
  return { c, x, y, w, h }
}
/** The tear while it is being made: open behind the finger, closed in front of it. */
export function ripping(g: G, p: Pt[], seed: number) {
  if (p.length < 2) return
  let total = 0
  for (let i = 1; i < p.length; i++) total += dist(p[i - 1], p[i])
  const up: Pt[] = []
  const dn: Pt[] = []
  let l = 0
  for (let i = 0; i < p.length; i++) {
    if (i) l += dist(p[i - 1], p[i])
    const a = p[Math.max(0, i - 1)]
    const b = p[Math.min(p.length - 1, i + 1)]
    const n = dist(a, b) || 1
    const w = Math.min(6.5, (total - l) * 0.05) + 0.4
    const j = (rnd(i + seed) - 0.5) * 2.2
    const nx = -(b[1] - a[1]) / n
    const ny = (b[0] - a[0]) / n
    up.push([p[i][0] + nx * (w + j), p[i][1] + ny * (w + j)])
    dn.push([p[i][0] - nx * (w - j), p[i][1] - ny * (w - j)])
  }
  g.lineJoin = g.lineCap = 'round'
  poly(g, [...up, ...dn.reverse()])
  g.fillStyle = '#4a241c'
  g.fill()
  line(g, '#fffaea', 3.5, ...up.flat())
  line(g, '#fffaea', 3.5, ...dn.flat())
}

// ---------------------------------------------------------------- what she lays on the sheet: a square, two laths, a string
export function tool(g: G, s: Sheet, f: Fault, k: number) {
  const n = s.v.length
  g.save()
  g.globalAlpha = Math.min(1, k * 1.6)
  g.lineJoin = g.lineCap = 'round'
  const out = 1 + (1 - k) * 0.5
  if (f.k === 'square') {
    const c = s.v[f.a]
    const a = s.v[(f.a + 1) % n]
    const b = s.v[(f.a + n - 1) % n]
    const la = dist(a, c)
    const lb = dist(b, c)
    const z = Math.max(46, Math.min(96, Math.min(la, lb) * 0.3))
    const da: Pt = [(a[0] - c[0]) / la, (a[1] - c[1]) / la]
    const db: Pt = [(b[0] - c[0]) / lb, (b[1] - c[1]) / lb]
    const at = (i: number, j: number): Pt => [c[0] + (da[0] * i + db[0] * j) * z * out + (da[0] + db[0]) * 5, c[1] + (da[1] * i + db[1] * j) * z * out + (da[1] + db[1]) * 5]
    // the light that gets through where paper and square agree
    line(g, 'rgb(255 255 255 / 0.95)', 6, ...at(1.12, -0.03), ...at(-0.03, -0.03), ...at(-0.03, 1.12))
    g.beginPath()
    for (const q of [at(0, 0), at(1, 0), at(0, 1)]) g.lineTo(q[0], q[1])
    g.closePath()
    for (const q of [at(0.2, 0.2), at(0.2, 0.52), at(0.52, 0.2)]) g.lineTo(q[0], q[1])
    g.closePath()
    g.fillStyle = '#e0912c'
    g.shadowColor = 'rgb(40 16 4 / 0.45)'
    g.shadowBlur = 8
    g.shadowOffsetY = 3
    g.fill('evenodd')
    g.shadowColor = 'transparent'
    g.strokeStyle = '#7c420e'
    g.lineWidth = 2
    g.stroke()
  } else {
    const c = middle(s.v)
    for (const i of [f.a, f.b]) {
      const a = s.v[i]
      const b = s.v[(i + 1) % n]
      const l = dist(a, b)
      const d: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      let nn: Pt = [-d[1], d[0]]
      if ((c[0] - a[0]) * nn[0] + (c[1] - a[1]) * nn[1] > 0) nn = [-nn[0], -nn[1]]
      const m = (f.k === 'along' ? 9 : 8) * out
      const at = (t: number, o: number): Pt => [a[0] + d[0] * t + nn[0] * o, a[1] + d[1] * t + nn[1] * o]
      if (f.k === 'along') {
        const mid = l / 2
        const half = Math.min(l * 0.46, 170)
        g.shadowColor = 'rgb(40 16 4 / 0.5)'
        g.shadowBlur = 7
        g.shadowOffsetY = 3
        line(g, '#123a52', 13, ...at(mid - half, m), ...at(mid + half, m))
        g.shadowColor = 'transparent'
        line(g, '#4f9cc4', 9, ...at(mid - half, m), ...at(mid + half, m))
        line(g, 'rgb(230 247 255 / 0.7)', 2, ...at(mid - half, m + 2), ...at(mid + half, m + 2))
      } else {
        g.beginPath()
        for (let t = 0; t <= l; t += 6) { const q = at(t, m + Math.sin(t * 0.09 + i) * 1.4); g.lineTo(q[0], q[1]) }
        g.strokeStyle = '#6f1410'
        g.lineWidth = 6
        g.stroke()
        g.strokeStyle = '#e4442f'
        g.lineWidth = 3.6
        g.stroke()
        for (const t of [0, l]) {
          const q = at(t, m)
          g.fillStyle = '#6f1410'
          g.beginPath()
          g.arc(q[0], q[1], 7.5, 0, 7)
          g.fill()
          g.fillStyle = '#ff7a5e'
          g.beginPath()
          g.arc(q[0], q[1], 4.6, 0, 7)
          g.fill()
        }
      }
    }
  }
  g.restore()
}

// ---------------------------------------------------------------- the room that does not move
export function back(P: Plan, dpr: number): HTMLCanvasElement {
  const { W, H, f, ty, tall } = P
  const c = document.createElement('canvas')
  c.width = W * dpr
  c.height = H * dpr
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  const b = f.y + f.h
  const wall = ty - f.y
  g.fillStyle = WALL
  g.fillRect(0, 0, W, H)
  // plaster, brushed on by hand
  for (let i = 0; i < 90; i++) {
    g.fillStyle = i % 2 ? 'rgb(222 231 200 / 0.2)' : 'rgb(126 146 104 / 0.13)'
    g.save()
    g.translate(f.x + rnd(i) * f.w, f.y + rnd(i + 99) * wall)
    g.rotate((rnd(i + 40) - 0.5) * 0.7)
    g.fillRect(-60, -7, 60 + rnd(i + 7) * 130, 7 + rnd(i + 3) * 15)
    g.restore()
  }
  const da = ty - (P.tall ? (ty - P.say.y - P.say.h) * 0.42 : wall * 0.36)
  poly(g, [[0, da + 5], [W, da - 7], [W, ty + 9], [0, ty + 9]])
  g.fillStyle = DADO
  g.fill()
  line(g, '#5d7553', 4, 0, da + 5, W, da - 7)
  // window light: one leaning shape across wall and table
  const sun = (a: number) => {
    const x = f.x + f.w * (tall ? 0.3 : 0.34)
    const w = f.w * (tall ? 0.24 : 0.15)
    for (const k of [0, 1]) {
      poly(g, [[x + k * w * 1.12, f.y - 10], [x + w + k * w * 1.12, f.y - 10], [x + w * 0.62 + k * w * 1.2 - f.h * 0.3, b + 10], [x - w * 0.55 + k * w * 1.2 - f.h * 0.3, b + 10]])
      g.fillStyle = `rgb(255 238 176 / ${a})`
      g.fill()
    }
  }
  sun(0.36)
  // the table: walnut boards that were never cut straight
  g.fillStyle = '#6d3526'
  poly(g, [[0, ty + 3], [W, ty - 3], [W, H], [0, H]])
  g.fill()
  const rows = Math.max(4, Math.round((b - ty) / 92))
  for (let i = 0; i < rows; i++) {
    const y0 = ty + ((b - ty) * i) / rows
    const y1 = ty + ((b - ty) * (i + 1)) / rows
    const s = (k: number) => (rnd(i * 5 + k) - 0.5) * 16
    poly(g, [[0, y0 + (i ? s(1) : 3)], [W, y0 + (i ? s(2) : -3)], [W, y1 + 20], [0, y1 + 20]])
    g.fillStyle = ['#6d3526', '#78402d', '#643022', '#733a29'][i % 4]
    g.fill()
    if (i) line(g, '#431c13', 2.5, 0, y0 + s(1), W, y0 + s(2))
    for (let j = 0; j < 9; j++) {
      const x = rnd(i * 13 + j) * W
      const y = mix(y0 + 12, y1 - 6, rnd(i * 7 + j + 3))
      const l = 80 + rnd(j + i) * 260
      g.strokeStyle = j % 3 ? 'rgb(58 22 14 / 0.3)' : 'rgb(176 104 72 / 0.32)'
      g.lineWidth = 1 + rnd(j) * 1.6
      g.beginPath()
      g.moveTo(x, y)
      g.bezierCurveTo(x + l * 0.3, y + (rnd(j + 1) - 0.5) * 12, x + l * 0.6, y + (rnd(j + 2) - 0.5) * 12, x + l, y + (rnd(j + 5) - 0.5) * 8)
      g.stroke()
    }
  }
  line(g, '#9a5a3f', 5, 0, ty + 5, W, ty - 1)
  line(g, '#3b170f', 2, 0, ty + 9, W, ty + 3)
  g.save()
  poly(g, [[0, ty + 3], [W, ty - 3], [W, H], [0, H]])
  g.clip()
  sun(0.2)
  g.restore()
  // the board
  const B = P.board
  const m = tall ? 5 : 10
  g.lineJoin = 'round'
  poly(g, [[B[0][0] - m, B[0][1] - m], [B[1][0] + m, B[1][1] - m * 1.2], [B[2][0] + m * 1.1, B[2][1] + m], [B[3][0] - m, B[3][1] + m]])
  g.fillStyle = '#8c5a34'
  g.fill()
  g.strokeStyle = '#4a2814'
  g.lineWidth = 2
  g.stroke()
  // the vault: a key, no dial, and a leaf where other vaults have a number
  const V = P.vault
  g.save()
  g.translate(V.x, V.y)
  g.scale(V.u, V.u)
  g.rotate(-0.02)
  poly(g, [[-66, -58], [64, -63], [68, 60], [-63, 64]])
  g.fillStyle = '#47606a'
  g.fill()
  g.strokeStyle = '#1d2c33'
  g.lineWidth = 4
  g.stroke()
  poly(g, [[-50, -43], [48, -47], [51, 45], [-48, 48]])
  g.fillStyle = '#5f7b86'
  g.fill()
  g.lineWidth = 3
  g.stroke()
  g.fillStyle = '#1d2c33'
  g.beginPath()
  g.arc(31, -2, 7, 0, 7)
  g.fill()
  g.fillRect(28, 0, 6, 19)
  g.fillStyle = '#e6d9a8'
  g.beginPath()
  g.moveTo(-14, 26)
  g.bezierCurveTo(-46, 8, -34, -26, -8, -32)
  g.bezierCurveTo(10, -10, 8, 16, -14, 26)
  g.fill()
  line(g, '#5f7b86', 3, -10, -22, -13, 24)
  line(g, '#5f7b86', 2, -12, 6, -24, -4)
  line(g, '#5f7b86', 2, -12, 10, 0, 0)
  g.restore()
  if (P.clock) {
    const { x, y, r: R } = P.clock
    g.save()
    g.translate(x, y)
    g.rotate(0.05)
    g.fillStyle = '#8c5a34'
    g.beginPath()
    g.ellipse(0, 0, R * 1.14, R * 1.06, 0.3, 0, 7)
    g.fill()
    g.strokeStyle = '#4a2814'
    g.lineWidth = 2
    g.stroke()
    g.fillStyle = '#f7efd8'
    g.beginPath()
    g.ellipse(0, 0, R * 0.9, R * 0.85, 0.3, 0, 7)
    g.fill()
    g.restore()
  }
  // the stove and its pipe
  const S = P.stove
  g.save()
  g.translate(S.x, S.y)
  g.scale(S.u, S.u)
  g.fillStyle = '#2b2524'
  const pipe = tall ? -210 : -262
  poly(g, [[-13, pipe], [15, pipe], [17, -150], [-16, -150]])
  g.fill()
  line(g, '#4c4341', 4, -6, pipe, -8, -152)
  g.beginPath()
  g.moveTo(-52, -150)
  g.lineTo(55, -154)
  g.bezierCurveTo(78, -100, 74, -40, 56, -8)
  g.lineTo(-54, -5)
  g.bezierCurveTo(-76, -40, -76, -104, -52, -150)
  g.fill()
  g.strokeStyle = '#120d0c'
  g.lineWidth = 3
  g.stroke()
  poly(g, [[-62, -160], [64, -165], [62, -148], [-60, -144]])
  g.fillStyle = '#443b39'
  g.fill()
  g.stroke()
  line(g, '#4c4341', 4, -58, -110, -60, -50)
  g.restore()
  return c
}

// ---------------------------------------------------------------- what moves
/** The fire in the stove. `k`: how high it is. */
export function fire(g: G, P: Plan, t: number, k: number, calm: boolean) {
  const S = P.stove
  g.save()
  g.translate(S.x, S.y)
  g.scale(S.u, S.u)
  const q = g.createRadialGradient(0, -66, 8, 0, -66, 150 + k * 60)
  q.addColorStop(0, `rgb(255 150 50 / ${0.34 + k * 0.22})`)
  q.addColorStop(1, 'rgb(255 150 50 / 0)')
  g.fillStyle = q
  g.fillRect(-230, -290, 460, 450)
  g.beginPath()
  g.moveTo(-34, -34)
  g.lineTo(-33, -72)
  g.bezierCurveTo(-28, -112, 30, -114, 35, -74)
  g.lineTo(37, -36)
  g.closePath()
  g.fillStyle = '#5a1a0a'
  g.fill()
  g.save()
  g.clip()
  for (const [w, h, c, o] of [[34, 62, '#e2531c', 0], [23, 44, '#ff9a2e', 1.7], [12, 26, '#ffe08a', 3.1]] as const) {
    for (const z of [-1, 0, 1]) {
      const s = calm ? 0.94 : 0.86 + 0.14 * Math.sin(t * 2.6 + o + z * 2)
      const x = z * w * 0.72
      g.fillStyle = c
      g.beginPath()
      g.moveTo(x - w * 0.6, -32)
      g.quadraticCurveTo(x - w * 0.5, -32 - h * 0.6 * s, x + (calm ? 0 : Math.sin(t * 1.9 + z + o) * 4), -32 - h * s * (1 + k * 0.4) * (z ? 0.72 : 1))
      g.quadraticCurveTo(x + w * 0.5, -32 - h * 0.6 * s, x + w * 0.6, -32)
      g.fill()
    }
  }
  g.restore()
  g.strokeStyle = '#120d0c'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(-34, -34)
  g.lineTo(-33, -72)
  g.bezierCurveTo(-28, -112, 30, -114, 35, -74)
  g.lineTo(37, -36)
  g.closePath()
  g.stroke()
  g.restore()
}
/** Sand without a scale: how much is left, and nothing else. */
export function glass(g: G, P: Plan, left: number, t: number, calm: boolean) {
  const { x, y, u } = P.glass
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.rotate(0.03)
  g.fillStyle = 'rgb(24 8 4 / 0.32)'
  g.beginPath()
  g.ellipse(9, 3, 42, 8, 0, 0, 7)
  g.fill()
  const half = (d: number) => {
    g.beginPath()
    g.moveTo(-26, d * 56)
    g.bezierCurveTo(-28, d * 26, -4, d * 10, -3, 0)
    g.lineTo(3, 0)
    g.bezierCurveTo(4, d * 10, 28, d * 26, 26, d * 56)
    g.closePath()
  }
  g.translate(0, -62)
  for (const d of [-1, 1]) {
    half(d)
    g.fillStyle = 'rgb(226 240 232 / 0.62)'
    g.fill()
    g.save()
    g.clip()
    g.fillStyle = '#d9a445'
    if (d < 0) g.fillRect(-30, -50 * left, 60, 60)
    else {
      g.beginPath()
      g.moveTo(-30, 60)
      g.lineTo(-30, 56 - (1 - left) * 24)
      g.quadraticCurveTo(0, 50 - (1 - left) * 52, 30, 56 - (1 - left) * 24)
      g.lineTo(30, 60)
      g.fill()
      if (left > 0.01) { g.globalAlpha = calm ? 0.7 : 0.6 + 0.2 * Math.sin(t * 5); g.fillRect(-1.2, 0, 2.4, 54) }
    }
    g.restore()
    half(d)
    g.strokeStyle = 'rgb(60 80 76 / 0.75)'
    g.lineWidth = 2
    g.stroke()
  }
  g.fillStyle = '#8c5a34'
  g.strokeStyle = '#4a2814'
  for (const p of [[[-36, -66], [35, -69], [36, -57], [-35, -55]], [[-37, 55], [37, 57], [38, 69], [-36, 67]]] as Pt[][]) { poly(g, p); g.fill(); g.stroke() }
  line(g, '#8c5a34', 4.5, -32, -56, -33, 57)
  line(g, '#8c5a34', 4.5, 32, -58, 33, 57)
  g.restore()
}

export interface Sign { x: number; y: number; vx: number; vy: number; hx: number; hy: number; n: number; r: number; s: number; on: number; z: number }
/** The field on the board. It is seen from the side, and it is never the same field twice. */
export function chalk(g: G, P: Plan, list: Sign[], t: number, a: number, calm: boolean) {
  const [p, q, r, s] = P.board
  poly(g, P.board)
  g.fillStyle = '#26352f'
  g.fill()
  g.save()
  g.clip()
  g.fillStyle = 'rgb(220 236 220 / 0.07)'
  for (let i = 0; i < 7; i++) g.fillRect(mix(p[0], q[0], rnd(i)), mix(p[1], s[1], rnd(i + 9)), 70, 9)
  if (a > 0.01) {
    const art = signs('#f4f2e2', 2)
    const z = (q[0] - p[0]) * 0.135
    for (const o of list) {
      const w = calm ? 0 : t
      const u = 0.5 + (o.hx - 0.5) * 0.86 + Math.sin(w * 0.5 + o.z * 9) * 0.02
      const v = 0.5 + (o.hy - 0.5) * 0.84 + Math.cos(w * 0.4 + o.z * 7) * 0.03
      const x = mix(mix(p[0], q[0], u), mix(s[0], r[0], u), v)
      const y = mix(mix(p[1], s[1], v), mix(q[1], r[1], v), u)
      for (const [d, k] of [[-3.5, 0.24], [3, 0.24], [0, 0.6]]) stamp(g, art, o.n, x + d, y + d * 0.3, z * o.s, o.r * 0.5, k * a * o.on)
    }
  }
  g.restore()
}

export interface Her { face: number; talk: number; look: [number, number]; write: number }
/** The assistant. With her back turned she writes; when she turns round, it is because of us. */
export function her(g: G, P: Plan, h: Her, t: number, calm: boolean) {
  const { x, u } = P.me
  const y = P.ty + 2
  const m = calm ? 0 : t
  const br = Math.sin(m * 1.3) * 1.2
  const f = h.face > 0.5
  g.save()
  g.translate(x, y)
  g.scale(u * (1 - 0.14 * Math.sin(Math.min(1, h.face) * Math.PI)), u)
  g.lineJoin = g.lineCap = 'round'
  g.strokeStyle = INK
  const skin = '#b0714f'
  const shade = '#935a3e'
  const hair = '#33231f'
  // the arm at the board
  if (h.face < 0.5) {
    const w = calm ? 0 : Math.sin(t * 5.2) * 5 * h.write
    const v = calm ? 0 : Math.sin(t * 2.1) * 9 * h.write
    g.lineWidth = 30
    g.strokeStyle = INK
    g.beginPath(); g.moveTo(-44, -58); g.quadraticCurveTo(-96, -54, -92 + w, -104 + v); g.stroke()
    g.lineWidth = 25
    g.strokeStyle = '#8f3a58'
    g.beginPath(); g.moveTo(-44, -58); g.quadraticCurveTo(-96, -54, -92 + w, -104 + v); g.stroke()
    g.fillStyle = skin
    g.strokeStyle = INK
    g.lineWidth = 2.5
    g.beginPath(); g.ellipse(-93 + w, -121 + v, 10, 13, 0.2, 0, 7); g.fill(); g.stroke()
    line(g, '#fbf8ea', 5, -98 + w, -132 + v, -106 + w, -146 + v)
    g.strokeStyle = INK
    g.lineWidth = 2.5
  } else g.lineWidth = 2.5
  // cardigan
  g.beginPath()
  g.moveTo(-72, 4)
  g.bezierCurveTo(-74, -50, -62, -78 + br, -24, -88 + br)
  g.lineTo(24, -88 + br)
  g.bezierCurveTo(62, -78 + br, 74, -50, 72, 4)
  g.closePath()
  g.fillStyle = PLUM
  g.fill()
  g.stroke()
  g.save()
  g.clip()
  g.fillStyle = 'rgb(255 214 190 / 0.16)'
  g.fillRect(-80, -90, 44, 100)
  if (f) {
    poly(g, [[-20, -90 + br], [20, -90 + br], [3, -26], [-3, -26]])
    g.fillStyle = '#f4ead2'
    g.fill()
    g.stroke()
    line(g, INK, 2, 0, -26, 1, 6)
    for (const k of [-16, -1]) { g.fillStyle = '#e9b64a'; g.beginPath(); g.arc(8, k, 3.4, 0, 7); g.fill() }
  } else line(g, 'rgb(42 29 24 / 0.5)', 2, 0, -74, 1, 4)
  g.restore()
  // neck
  poly(g, [[-13, -84 + br], [13, -84 + br], [11, -108 + br], [-11, -108 + br]])
  g.fillStyle = shade
  g.fill()
  // the bun, with the chalk she always loses in it
  const hy = -134 + br * 1.3
  line(g, INK, 9, -23, hy - 34, 24, hy - 53)
  line(g, '#fbf8ea', 5.5, -23, hy - 34, 24, hy - 53)
  g.strokeStyle = INK
  g.lineWidth = 2.5
  g.fillStyle = hair
  g.beginPath(); g.ellipse(1, hy - 43, 17, 14, 0.1, 0, 7); g.fill(); g.stroke()
  g.beginPath(); g.ellipse(-30, hy + 5, 5.5, 9, 0, 0, 7); g.fillStyle = skin; g.fill(); g.stroke()
  g.beginPath(); g.ellipse(30, hy + 5, 5.5, 9, 0, 0, 7); g.fill(); g.stroke()
  if (!f) {
    g.beginPath(); g.ellipse(0, hy, 31, 37, 0, 0, 7); g.fillStyle = hair; g.fill(); g.stroke()
    for (const k of [-15, -5, 6, 16]) { g.strokeStyle = k === 6 ? '#b9ada2' : 'rgb(120 92 80 / 0.7)'; g.lineWidth = k === 6 ? 3 : 1.8; g.beginPath(); g.moveTo(k * 1.4, hy + 29 - Math.abs(k) * 0.5); g.quadraticCurveTo(k * 1.7, hy - 8, k * 0.3, hy - 33); g.stroke() }
  } else {
    g.beginPath()
    g.moveTo(-29, hy - 8)
    g.bezierCurveTo(-31, hy + 26, -14, hy + 39, 0, hy + 39)
    g.bezierCurveTo(14, hy + 39, 31, hy + 26, 29, hy - 8)
    g.bezierCurveTo(26, hy - 42, -26, hy - 42, -29, hy - 8)
    g.fillStyle = skin
    g.fill()
    g.stroke()
    g.fillStyle = 'rgb(214 120 88 / 0.4)'
    for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 18, hy + 15, 7, 4.5, 0, 0, 7); g.fill() }
    // hair parted to one side
    g.beginPath()
    g.moveTo(-32, hy + 2)
    g.bezierCurveTo(-37, hy - 48, 37, hy - 48, 32, hy + 2)
    g.bezierCurveTo(29, hy - 14, 18, hy - 22, -8, hy - 25)
    g.bezierCurveTo(-22, hy - 22, -28, hy - 12, -32, hy + 2)
    g.fillStyle = hair
    g.fill()
    g.stroke()
    g.strokeStyle = '#b9ada2'
    g.lineWidth = 3
    g.beginPath(); g.moveTo(-7, hy - 27); g.quadraticCurveTo(14, hy - 30, 25, hy - 13); g.stroke()
    const [lx, ly] = h.look
    const bl = !calm && Math.sin(t * 0.9) > 0.985 ? 0.12 : 1
    for (const k of [-1, 1]) {
      g.fillStyle = '#fbf5e8'
      g.beginPath(); g.ellipse(k * 12, hy + 3, 6.4, 5 * bl, 0, 0, 7); g.fill()
      g.fillStyle = INK
      g.beginPath(); g.ellipse(k * 12 + lx * 2.6, hy + 3 + ly * 2, 3.3, 3.6 * bl, 0, 0, 7); g.fill()
      g.strokeStyle = INK
      g.lineWidth = 2.2
      g.beginPath(); g.arc(k * 12, hy + 3, 10.5, 0, 7); g.stroke()
      g.lineWidth = 2.8
      g.beginPath(); g.moveTo(k * 5, hy - 12); g.quadraticCurveTo(k * 12, hy - 15.5, k * 20, hy - 11); g.stroke()
    }
    g.lineWidth = 2.2
    g.beginPath(); g.moveTo(-1.500, hy + 2); g.lineTo(1.5, hy + 2); g.stroke()
    g.strokeStyle = shade
    g.beginPath(); g.moveTo(1, hy + 8); g.quadraticCurveTo(5, hy + 17, -2, hy + 17); g.stroke()
    const o = h.talk > 0 ? (calm ? 2.5 : 1.4 + Math.abs(Math.sin(t * 9)) * 4) : 0
    g.strokeStyle = INK
    g.lineWidth = 2.4
    g.fillStyle = '#6b2420'
    g.beginPath(); g.moveTo(-8, hy + 25); g.quadraticCurveTo(1, hy + 28 + o, 9, hy + 24)
    if (o) { g.quadraticCurveTo(1, hy + 25, -8, hy + 25); g.fill() }
    g.stroke()
  }
  g.restore()
}

/** A sheet from the office: cold, smooth, straight. `n` signs came out on it, and then it looks wet. */
export function office(g: G, r: Rect, n: number, wet: number, scale = 1, turn = 0) {
  g.save()
  g.translate(r.x + r.w / 2, r.y + r.h / 2)
  g.rotate(turn)
  g.scale(scale, scale)
  const { w, h } = r
  g.shadowColor = 'rgb(14 6 10 / 0.5)'
  g.shadowBlur = 9
  g.shadowOffsetY = 4
  g.fillStyle = '#f5f9ff'
  g.fillRect(-w / 2, -h / 2, w, h)
  g.shadowColor = 'transparent'
  g.strokeStyle = '#b9c8dc'
  g.lineWidth = 1
  g.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1)
  const art = signs('#27324a', 2.4)
  const cols = 5
  for (let i = 0; i < 15; i++) {
    const a = Math.max(0, Math.min(1, n * 15 - i))
    if (!a) break
    const k = (i * 7) % 15
    stamp(g, art, i * 5 + 1, -w / 2 + ((k % cols) + 0.5) * (w / cols) + (rnd(i) - 0.5) * 7, -h / 2 + (Math.floor(k / cols) + 0.5) * (h / 3) + (rnd(i + 5) - 0.5) * 6, w * 0.17, (rnd(i + 9) - 0.5) * 0.7, a * 0.85)
  }
  if (wet > 0) {
    g.fillStyle = `rgb(92 132 168 / ${0.26 * wet})`
    g.fillRect(-w / 2, -h / 2, w, h)
    g.fillStyle = `rgb(255 255 255 / ${0.8 * wet})`
    for (const [x, y, z] of [[-0.3, -0.24, 0.17], [0.12, -0.32, 0.1], [0.28, 0.16, 0.14], [-0.14, 0.3, 0.12]]) { g.beginPath(); g.ellipse(x * w, y * h, z * w, z * h * 0.2, -0.3, 0, 7); g.fill() }
  }
  g.restore()
}

/** The only ruler in the room. It has marks and no figures. `k`: one mark more has squeezed in, at place `at` (0..1). */
export function ruler(g: G, P: Plan, k: number, at: number) {
  const r = P.rule
  g.save()
  g.translate(r.x, r.y)
  g.fillStyle = 'rgb(24 8 4 / 0.36)'
  g.fillRect(3, 5, r.w, r.h)
  g.fillStyle = '#e2bd6c'
  g.fillRect(0, 0, r.w, r.h)
  g.fillStyle = '#f0d592'
  g.fillRect(0, 0, r.w, 3)
  const n = P.tall ? 17 : 41
  const gap = (r.w - 20) / (n - 1)
  const c = at * (n - 1)
  for (let i = 0; i < n; i++) {
    // near the guest the others crowd up; far from it nothing moved
    const d = i - c
    const push = k * Math.sign(d || 1) * 0.42 * Math.exp(-Math.abs(d) / 3.2)
    const long = i % 5 === 0
    line(g, '#4a2814', 1.8, 10 + (i + push) * gap, 0, 10 + (i + push) * gap, r.h * (long ? 0.66 : 0.42))
  }
  if (k > 0.02) line(g, `rgb(123 47 74 / ${k})`, 3, 10 + c * gap, 0, 10 + c * gap, r.h * 0.95 * k)
  g.restore()
}
export function clock(g: G, P: Plan, t: number) {
  if (!P.clock) return
  const { x, y, r } = P.clock
  g.save()
  g.translate(x, y)
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283 + (rnd(i) - 0.5) * 0.1
    line(g, INK, 2, Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.66, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.75)
  }
  const s = Math.floor(t) * 0.1047 - 1.57
  line(g, INK, 3.4, 0, 0, r * 0.34, -r * 0.2)
  line(g, INK, 2.6, 0, 0, -r * 0.16, -r * 0.56)
  line(g, '#c8402a', 1.6, -Math.cos(s) * r * 0.14, -Math.sin(s) * r * 0.14, Math.cos(s) * r * 0.62, Math.sin(s) * r * 0.6)
  g.restore()
}

// ---------------------------------------------------------------- the edge of the page
export const frameOf = (P: Plan): Pt[] => { const { x, y, w, h } = P.f; return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] }
/**
 * The outline of the sheet, as large as the opening of the page. Four of its corners go near the four of the page, so the
 * room and whoever is in it stay in sight whatever the sheet looks like. The page has to obey the note on the table too:
 * the corners are nudged, always in the same way for the same sheet, until nothing in the outline matches.
 */
export function widen(v: Pt[], P: Plan): Pt[] {
  const b = box(v)
  const { x, y, w, h } = P.f
  const out = v.map((p) => {
    const u = ((p[0] - b.l) / b.w) * 2 - 1
    const q = ((p[1] - b.t) / b.h) * 2 - 1
    const m = Math.max(Math.abs(u), Math.abs(q)) || 1
    return [u / m, q / m] as Pt
  })
  const page: Pt[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  const n = out.length
  let best: number[] = []
  let least = Infinity
  // which four, in the order they come, are the nearest to the corners of the page
  const pick = (got: number[], sum: number, first: number) => {
    if (sum >= least) return
    if (got.length === 4) { least = sum; best = got; return }
    const c = page[got.length]
    for (let k = got.length ? got[got.length - 1] - first + 1 : 0; k <= n - 4 + got.length; k++) {
      const p = out[(first + k) % n]
      pick([...got, first + k], sum + Math.hypot(p[0] - c[0], p[1] - c[1]), first)
    }
  }
  for (let f = 0; f < n; f++) pick([], 0, f)
  const soft = (d: number, cap: number) => Math.sign(d) * cap * (1 - Math.exp(-Math.abs(d) * 0.6 / cap))
  best.forEach((i, c) => {
    const p = out[i % n]
    out[i % n] = [page[c][0] + soft(p[0] - page[c][0], P.tall ? 0.42 : 0.36), page[c][1] + soft(p[1] - page[c][1], P.tall ? 0.24 : 0.42)]
  })
  const four = new Set(best.map((i) => i % n))
  let bestOut: Pt[] = []
  let few = Infinity
  const hash = (k: number) => { const q = Math.sin(k * 127.1 + 31.7) * 43758.5453; return q - Math.floor(q) }
  for (let k = 0; k < 900 && few; k++) {
    const reach = Math.min(0.26, 0.06 + k * 0.0008)
    const o = out.map((p, i) => {
      const far = four.has(i) ? reach : reach * 0.3
      const a = hash(k * 14 + i * 2) * far
      const c = hash(k * 14 + i * 2 + 1) * far
      const u = p[0] - Math.sign(p[0]) * a
      const q = p[1] - Math.sign(p[1]) * c * (P.tall ? 0.6 : 1)
      return [x + ((u + 1) / 2) * w, y + ((q + 1) / 2) * h] as Pt
    })
    const bent = o.some((p, i) => { const m = o[(i + 1) % n]; const e = o[(i + 2) % n]; return (m[0] - p[0]) * (e[1] - m[1]) - (m[1] - p[1]) * (e[0] - m[0]) <= 0 })
    const bad = faults(from(o)).length + (bent ? 50 : 0) + (area(o) < w * h * 0.7 ? 20 : 0)
    if (bad < few) { few = bad; bestOut = o }
  }
  return bestOut
}
const ray = (v: Pt[], c: Pt, a: number): Pt => {
  const d: Pt = [Math.cos(a), Math.sin(a)]
  let far = 0
  v.forEach((m, i) => {
    const n = v[(i + 1) % v.length]
    const ex = n[0] - m[0]
    const ey = n[1] - m[1]
    const k = d[0] * ey - d[1] * ex
    if (Math.abs(k) < 1e-9) return
    const t = ((m[0] - c[0]) * ey - (m[1] - c[1]) * ex) / k
    const u = ((m[0] - c[0]) * d[1] - (m[1] - c[1]) * d[0]) / k
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) far = Math.max(far, t)
  })
  return [c[0] + d[0] * far, c[1] + d[1] * far]
}
/** From one outline to another: every point goes straight out or in from the middle. */
export function morph(a: Pt[], b: Pt[], k: number): Pt[] {
  if (k <= 0) return a
  if (k >= 1) return b
  const c = middle(a)
  const turns = [...a, ...b].map((p) => Math.atan2(p[1] - c[1], p[0] - c[0])).concat(Array.from({ length: 60 }, (_, i) => (i / 60) * 6.2832 - 3.1416)).sort((x, y) => x - y)
  return turns.map((r) => { const p = ray(a, c, r); const q = ray(b, c, r); return [mix(p[0], q[0], k), mix(p[1], q[1], k)] as Pt })
}
/** Everything outside the opening is page. `wet`: how far the edge has begun to give. */
export function margin(g: G, P: Plan, v: Pt[], wet: number, t: number, calm: boolean, glow: number) {
  const { W, H, tall } = P
  const w = calm ? 0 : t
  const p = new Path2D()
  p.rect(-2, -2, W + 4, H + 4)
  const hole = new Path2D()
  const pts: Pt[] = []
  if (wet > 0.01) {
    v.forEach((a, i) => {
      const b = v[(i + 1) % v.length]
      const l = dist(a, b)
      const n = Math.max(1, Math.round(l / 14))
      for (let k = 0; k < n; k++) {
        const s = (k / n) * l
        const o = Math.sin(s * 0.031 + w * 0.8 + i) * 3.2 * wet + Math.sin(s * 0.013 - w * 0.5) * 2.4 * wet
        pts.push([a[0] + ((b[0] - a[0]) * s) / l - ((b[1] - a[1]) / l) * o, a[1] + ((b[1] - a[1]) * s) / l + ((b[0] - a[0]) / l) * o])
      }
    })
  } else pts.push(...v)
  pts.forEach((q, i) => (i ? hole.lineTo(q[0], q[1]) : hole.moveTo(q[0], q[1])))
  hole.closePath()
  p.addPath(hole)
  g.save()
  g.shadowColor = 'rgb(30 14 6 / 0.45)'
  g.shadowBlur = 14
  g.shadowOffsetY = 3
  g.fillStyle = PAGE
  g.fill(p, 'evenodd')
  g.restore()
  if (wet > 0.01) {
    const c = middle(v)
    const many = tall ? 9 : 22
    const b = box(v)
    for (let i = 0; i < many; i++) {
      const x = b.l + ((i + 0.3 + rnd(i) * 0.5) / many) * b.w
      const top = ray(v, [x, c[1]], -Math.PI / 2)
      const z = (tall ? 5 : 8) * (0.6 + rnd(i + 30) * 0.7)
      const l = (tall ? 26 : 46) * (0.25 + rnd(i + 60)) * wet * (calm ? 1 : 0.86 + 0.14 * Math.sin(w * 0.9 + i * 1.7))
      const y = top[1] - 5
      g.beginPath()
      g.moveTo(x - z * 2.4, y)
      g.bezierCurveTo(x - z * 0.7, y + 4, x - z * 0.8, y + l * 0.5, x - z * 0.8, y + l)
      g.bezierCurveTo(x - z, y + l + z * 1.9, x + z, y + l + z * 1.9, x + z * 0.8, y + l)
      g.bezierCurveTo(x + z * 0.8, y + l * 0.5, x + z * 0.7, y + 4, x + z * 2.4, y)
      g.closePath()
      g.fillStyle = PAGE
      g.fill()
      g.strokeStyle = 'rgb(88 122 140 / 0.45)'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(x + z * 0.8, y + l * 0.55)
      g.lineTo(x + z * 0.8, y + l)
      g.bezierCurveTo(x + z, y + l + z * 1.9, x - z, y + l + z * 1.9, x - z * 0.8, y + l)
      g.stroke()
      if (!calm && i % 3 === 0) {
        const f = (w * 0.34 + rnd(i + 11)) % 1
        g.globalAlpha = wet * (1 - f)
        g.fillStyle = '#dfe3d8'
        g.beginPath()
        g.ellipse(x, y + l + z * 2 + f * f * 120, z * 0.42, z * 0.7, 0, 0, 7)
        g.fill()
        g.globalAlpha = 1
      }
    }
    g.strokeStyle = `rgb(104 142 158 / ${0.42 * wet})`
    g.lineWidth = tall ? 6 : 9
    g.stroke(hole)
  }
  g.strokeStyle = wet > 0.01 ? 'rgb(58 78 84 / 0.5)' : 'rgb(42 29 24 / 0.55)'
  g.lineWidth = 1.5
  g.stroke(hole)
  if (glow > 0.01) {
    g.strokeStyle = `rgb(123 47 74 / ${0.85 * glow})`
    g.lineWidth = 5
    g.setLineDash([16, 12])
    g.stroke(hole)
    g.setLineDash([])
  }
}

// ---------------------------------------------------------------- the signs on the paper
/** Places for `n` signs, well inside the sheet and not on top of each other. */
export function homes(v: Pt[], n: number, seed: number): Pt[] {
  const b = box(v)
  const pad = Math.min(b.w, b.h) * 0.085
  const out: Pt[] = []
  let gap = Math.sqrt(area(v) / n) * 0.86
  for (let i = 0; out.length < n && i < 4000; i++) {
    const p: Pt = [b.l + rnd(i * 1.7 + seed) * b.w, b.t + rnd(i * 2.9 + seed + 7) * b.h]
    if (i % 200 === 199) gap *= 0.88
    if (inside(v, p, pad) && out.every((q) => dist(p, q) > gap)) out.push(p)
  }
  while (out.length < n) out.push(middle(v))
  return out
}
/** Pushes a point back in when it is past a border. */
export function keepIn(v: Pt[], p: Pt, pad: number): Pt {
  let [x, y] = p
  for (let k = 0; k < 2; k++) v.forEach((a, i) => {
    const b = v[(i + 1) % v.length]
    const l = dist(a, b) || 1
    const d = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / l
    if (d < pad) { x += (-(b[1] - a[1]) / l) * (pad - d); y += ((b[0] - a[0]) / l) * (pad - d) }
  })
  return [x, y]
}
/** A stick of charcoal, its tip at x, y. */
export function coal(g: G, x: number, y: number, u: number) {
  g.save()
  g.translate(x, y)
  g.rotate(-0.86)
  g.scale(u, u)
  g.fillStyle = 'rgb(24 8 4 / 0.3)'
  g.fillRect(6, 6, 78, 11)
  poly(g, [[0, 0], [9, -8], [86, -6], [89, 5], [10, 8]])
  g.fillStyle = '#241f1f'
  g.fill()
  line(g, '#5b5250', 3, 12, -4, 82, -2)
  g.restore()
}
export const scale = (s: Sheet, a: Rect, b: Rect): Sheet => {
  const k = Math.min(b.w / a.w, b.h / a.h)
  const ox = b.x + (b.w - a.w * k) / 2
  const oy = b.y + (b.h - a.h * k) / 2
  const v = s.v.map((p) => [ox + (p[0] - a.x) * k, oy + (p[1] - a.y) * k] as Pt)
  return { v, e: v.map((p, i) => { const o = s.e[i]; const q = edge(p, v[(i + 1) % v.length], o.seed, o.torn, o.wob); return q }) }
}
