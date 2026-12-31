// SCP-033: the sheet, how it rips, and what she lays on it.
import { mix } from '../../views/tapes/kit'
import { type Pt, rnd, type Sheet, sideLen, STEP, box, dist, type Fault, middle } from './sheet'
import { line, poly } from './signs'
import { type G } from './plan'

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
