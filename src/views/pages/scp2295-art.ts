// SCP-2295, sewn: cloth, cross-stitch letters, tears that fray, patches, and the bear.
export type G2 = CanvasRenderingContext2D
export type Pt = [number, number]
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const sheet = (w: number, h: number): [HTMLCanvasElement, G2] => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')!]
}

// ------------------------------------------------------------------ fabrics
export type Fab = 'tartan' | 'calico' | 'gingham' | 'scarf' | 'fawn' | 'plum' | 'teal' | 'cream' | 'rust' | 'ticking' | 'moss' | 'coal' | 'red' | 'yarn'
/** The two threads of a cross that is made from each cloth. */
export const STITCH: Record<Fab, [string, string]> = {
  coal: ['#474557', '#22202c'], red: ['#e0394a', '#98202f'], yarn: ['#ff86a4', '#c9486b'], scarf: ['#ff9a47', '#c96418'], plum: ['#cf74a5', '#8b3a67'], teal: ['#4cbabb', '#236f74'], moss: ['#c6d07e', '#74853a'],
  tartan: ['#c32f3b', '#8a1f2a'], calico: ['#f3c343', '#b98a1f'], gingham: ['#7cc7a9', '#3f8d70'], fawn: ['#d9a673', '#a87848'], cream: ['#f2dfc0', '#c5ac84'], rust: ['#b8603a', '#823f22'], ticking: ['#efe6d5', '#4c6296'],
}
export const OWN: Fab[] = ['plum', 'teal', 'moss']
const tiles = new Map<Fab, HTMLCanvasElement>()
const weave = (g: G2, n: number, k = 0.12) => {
  for (let i = 0; i < n; i += 3) {
    g.fillStyle = `rgb(255 255 255 / ${k})`
    g.fillRect(0, i, n, 1)
    g.fillStyle = `rgb(20 10 40 / ${k})`
    g.fillRect(i, 0, 1, n)
  }
}
export function fabric(k: Fab): HTMLCanvasElement {
  const old = tiles.get(k)
  if (old) return old
  const N = 72
  const [c, g] = sheet(N, N)
  const r = rng(k.length * 97 + k.charCodeAt(0))
  const base = (q: string) => { g.fillStyle = q; g.fillRect(0, 0, N, N) }
  const flower = (x: number, y: number, s: number, p: string, m: string) => {
    for (const [ox, oy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) {
      g.fillStyle = p
      for (let i = 0; i < 5; i++) {
        g.beginPath()
        g.arc(x + ox + Math.cos(i * 1.257) * s, y + oy + Math.sin(i * 1.257) * s, s * 0.72, 0, 7)
        g.fill()
      }
      g.fillStyle = m
      g.beginPath()
      g.arc(x + ox, y + oy, s * 0.6, 0, 7)
      g.fill()
    }
  }
  if (k === 'tartan') {
    base('#c32f3b')
    g.fillStyle = 'rgb(30 24 66 / 0.72)'
    g.fillRect(8, 0, 20, N)
    g.fillRect(0, 8, N, 20)
    g.fillStyle = 'rgb(250 226 180 / 0.9)'
    for (const q of [48, 56]) g.fillRect(q, 0, 2.500, N), g.fillRect(0, q, N, 2.500)
  } else if (k === 'calico') {
    base('#f3c343')
    flower(16, 18, 6, '#fff7e6', '#d8462f')
    flower(52, 50, 6, '#fff7e6', '#d8462f')
    flower(50, 12, 4, '#d8462f', '#fff7e6')
    flower(14, 54, 4, '#3a7c62', '#fff7e6')
  } else if (k === 'gingham' || k === 'moss') {
    base(k === 'moss' ? '#dfe3b0' : '#f6fbf4')
    g.fillStyle = k === 'moss' ? 'rgb(94 116 42 / 0.62)' : 'rgb(38 140 110 / 0.62)'
    for (let i = 0; i < N; i += 24) g.fillRect(i, 0, 12, N), g.fillRect(0, i, N, 12)
  } else if (k === 'scarf') {
    base('#ef7f2b')
    for (let y = 0; y < N; y += 9) for (let x = 0; x < N; x += 12) {
      const pale = y >= 36 && y < 54
      for (const d of [-1, 1]) {
        g.strokeStyle = pale ? '#fff0d3' : d < 0 ? '#ff9a47' : '#dd6a1c'
        g.lineWidth = 5
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(x + 6 + d * 4.500, y - 1)
        g.lineTo(x + 6 + d * 1.200, y + 7)
        g.stroke()
      }
    }
    tiles.set(k, c)
    return c
  } else if (k === 'yarn') {
    base('#d9527a')
    for (let y = 0; y < N; y += 9) for (let x = 0; x < N; x += 12) for (const d of [-1, 1]) {
      g.strokeStyle = d < 0 ? '#ff8dab' : '#e8658a'
      g.lineWidth = 4.6
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(x + 6 + d * 4.5, y - 1)
      g.lineTo(x + 6 + d * 1.2, y + 7)
      g.stroke()
    }
    tiles.set(k, c)
    return c
  } else if (k === 'coal') {
    base('#34323f')
    g.fillStyle = 'rgb(255 255 255 / 0.12)'
    for (let i = 0; i < N; i += 9) g.fillRect(i, 0, 1.5, N)
  } else if (k === 'red') {
    base('#cf2f3e')
    g.fillStyle = 'rgb(255 214 200 / 0.16)'
    for (let i = 0; i < N; i += 12) g.fillRect(0, i, N, 4)
  } else if (k === 'fawn') base('#d9a673')
  else if (k === 'cream') base('#f2dfc0')
  else if (k === 'rust') {
    base('#b8603a')
    g.fillStyle = 'rgb(255 220 180 / 0.28)'
    for (let i = 0; i < N; i += 6) g.fillRect(i, 0, 3, N)
  } else if (k === 'ticking') {
    base('#efe6d5')
    g.fillStyle = '#4c6296'
    for (let i = 0; i < N; i += 18) g.fillRect(i, 0, 5, N), g.fillRect(i + 8, 0, 1.500, N)
  } else if (k === 'plum') {
    base('#a34d7c')
    g.fillStyle = '#ffe3ee'
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.beginPath()
      g.arc(i * 18 + (j % 2) * 9 + 5, j * 18 + 6, 3.200, 0, 7)
      g.fill()
    }
  } else if (k === 'teal') {
    base('#2f8d92')
    flower(18, 20, 5, '#d9fff2', '#f3c343')
    flower(54, 56, 5, '#d9fff2', '#f3c343')
  }
  weave(g, N)
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgb(255 255 255 / ${r() * 0.16})`
    g.fillRect(r() * N, r() * N, 1 + r() * 5, 1)
  }
  tiles.set(k, c)
  return c
}
export const paint = (g: G2, k: Fab, scale = 1): CanvasPattern => {
  const p = g.createPattern(fabric(k), 'repeat')!
  p.setTransform(new DOMMatrix().scale(scale))
  return p
}

// ------------------------------------------------------------------ cross-stitch
const F: Record<string, string> = {
  A: '0E1111 1F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', K: '11121418141211', L: '1010101010101F',
  M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', W: '11111115151B11', '-': '0000001F000000', '0': '0E11111111110E', '1': '040C040404040E', '3': '1E01010E01011E', '4': '02060A121F0202', '8': '0E11110E11110E', '2': '0E11010608101F', '5': '1F101E0101110E', '9': '0E11110F01010E',
}
const rowsOf = (ch: string): [number, number][] => {
  const plain = ch.normalize('NFD')
  const hex = (F[plain[0]] ?? '').replace(/ /g, '')
  const out: [number, number][] = []
  for (let i = 0; i < 7 && hex; i++) out.push([i, parseInt(hex.slice(i * 2, i * 2 + 2), 16)])
  if (plain[1] === '\u0303') out.push([-3, 0x0d], [-2, 0x16])
  if (plain[1] === '\u0327') out.push([7, 0x04], [8, 0x0c])
  return out
}
/** One small cross: the thread below, then the thread above. */
export function cross(g: G2, x: number, y: number, u: number, c: string, c2: string) {
  const a = u * 0.16
  const b = u * 0.84
  g.lineCap = 'round'
  g.lineWidth = u * 0.34
  g.strokeStyle = 'rgb(16 18 56 / 0.4)'
  g.beginPath()
  g.moveTo(x + a, y + b + u * 0.14)
  g.lineTo(x + b, y + a + u * 0.14)
  g.stroke()
  g.strokeStyle = c2
  g.beginPath()
  g.moveTo(x + b, y + b)
  g.lineTo(x + a, y + a)
  g.stroke()
  g.strokeStyle = c
  g.beginPath()
  g.moveTo(x + a, y + b)
  g.lineTo(x + b, y + a)
  g.stroke()
}
export const stitchWidth = (s: string, u: number) => (s.length * 6 - 1) * u
export function stitchText(g: G2, s: string, x: number, y: number, u: number, c: string, c2: string) {
  ;[...s].forEach((ch, i) => rowsOf(ch).forEach(([r, bits]) => {
    for (let k = 0; k < 5; k++) if (bits & (16 >> k)) cross(g, x + (i * 6 + k) * u, y + r * u, u, c, c2)
  }))
}
/** A sampler border: hearts and a zigzag. */
export function border(g: G2, x: number, y: number, n: number, u: number, day = false) {
  const heart = [0b0110110, 0b1111111, 0b1111111, 0b0111110, 0b0011100, 0b0001000]
  for (let i = 0; i < n; i++) {
    const z = i % 6
    cross(g, x + i * u, y + (z < 3 ? z : 6 - z) * u, u, '#ffe9c9', '#d9b88a')
    if (i % 24 === 8 && i + 7 < n) heart.forEach((b, r) => { for (let k = 0; k < 7; k++) if (b & (64 >> k)) cross(g, x + (i + k) * u, y + (r + 6) * u, u, day ? '#ffd76e' : '#ff7d6b', day ? '#d99a2b' : '#c2443c') })
    else if (i % 24 === 20) for (const [a, b] of [[0, 7], [1, 8], [-1, 8], [0, 9]]) cross(g, x + (i + a) * u, y + b * u, u, '#ffe9c9', '#d9b88a')
  }
}

// ------------------------------------------------------------------ the curtain
export function curtain(w: number, h: number, moon: Pt[][], day: boolean): HTMLCanvasElement {
  const deep = day ? '92 24 62' : '14 16 62'
  const [c, g] = sheet(w, h)
  const r = rng(3)
  g.fillStyle = day ? '#c9707a' : '#5c6ca6'
  g.fillRect(0, 0, w, h)
  // folds
  for (let x = 0; x < w; x += 2) {
    const q = Math.sin(x * 0.021 + Math.sin(x * 0.004) * 3) * 0.6 + Math.sin(x * 0.052 + 1.4) * 0.28 + Math.sin(x * 0.009) * 0.4
    g.fillStyle = q > 0 ? `rgb(${day ? '255 214 170' : '196 212 255'} / ${(q * (day ? 0.2 : 0.13)).toFixed(3)})` : `rgb(${deep} / ${(-q * 0.26).toFixed(3)})`
    g.fillRect(x, 0, 2, h)
  }
  // the threads themselves
  const [t, k] = sheet(120, 120)
  for (let i = 0; i < 120; i += 2) {
    k.fillStyle = `rgb(255 255 255 / ${0.03 + r() * 0.06})`
    k.fillRect(0, i, 120, 1)
    k.fillStyle = `rgb(12 14 50 / ${0.05 + r() * 0.09})`
    k.fillRect(i, 0, 1, 120)
  }
  for (let i = 0; i < 70; i++) {
    k.fillStyle = `rgb(255 255 255 / ${r() * 0.12})`
    if (r() > 0.5) k.fillRect(r() * 120, r() * 120, 6 + r() * 16, 1)
    else k.fillRect(r() * 120, r() * 120, 1, 6 + r() * 16)
  }
  g.fillStyle = g.createPattern(t, 'repeat')!
  g.fillRect(0, 0, w, h)
  // moonlight through a window with four panes
  g.save()
  g.globalCompositeOperation = 'soft-light'
  g.filter = `blur(${Math.max(3, w * 0.004)}px)`
  for (const q of moon) {
    g.fillStyle = day ? 'rgb(255 236 170 / 1)' : 'rgb(226 238 255 / 0.95)'
    g.beginPath()
    q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)))
    g.fill()
  }
  g.restore()
  const d = g.createLinearGradient(0, 0, 0, h)
  d.addColorStop(0, `rgb(${deep} / ${day ? 0.34 : 0.42})`)
  d.addColorStop(0.4, `rgb(${deep} / 0.1)`)
  d.addColorStop(1, `rgb(${deep} / ${day ? 0.12 : 0.5})`)
  g.fillStyle = d
  g.fillRect(0, 0, w, h)
  return c
}
/** The bed: a cotton blanket with a waffle weave, and your scarf lying on it. */
export function bed(g: G2, w: number, h: number, y: number) {
  const top = (x: number) => y + Math.sin(x * 0.006 + 1) * 7 + Math.sin(x * 0.017) * 3
  const p = new Path2D()
  p.moveTo(0, h)
  p.lineTo(0, top(0))
  for (let x = 0; x <= w + 20; x += 20) p.lineTo(x, top(x))
  p.lineTo(w, h)
  p.closePath()
  g.save()
  g.shadowColor = 'rgb(10 10 46 / 0.7)'
  g.shadowBlur = 30
  g.shadowOffsetY = -8
  g.fillStyle = '#b9bfe0'
  g.fill(p)
  g.restore()
  g.save()
  g.clip(p)
  const [t, k] = sheet(16, 16)
  k.fillStyle = 'rgb(255 255 255 / 0.32)'
  k.fillRect(0, 0, 16, 3)
  k.fillRect(0, 0, 3, 16)
  k.fillStyle = 'rgb(40 44 110 / 0.26)'
  k.fillRect(4, 4, 11, 4)
  k.fillRect(4, 4, 4, 11)
  g.fillStyle = g.createPattern(t, 'repeat')!
  g.fillRect(0, y - 20, w, h)
  const f = g.createLinearGradient(0, y - 10, 0, h)
  f.addColorStop(0, 'rgb(255 255 255 / 0.36)')
  f.addColorStop(0.25, 'rgb(255 255 255 / 0)')
  f.addColorStop(1, 'rgb(22 24 82 / 0.66)')
  g.fillStyle = f
  g.fillRect(0, y - 20, w, h)
  g.restore()
}

// ------------------------------------------------------------------ tears and patches
export interface Wound { p: Pt[]; fab?: Fab; seed: number; open: number; sewn: number; put: number }
const along = (p: Pt[]) => {
  const d = [0]
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  return d
}
/** Points at even steps, with the direction across. */
function walk(p: Pt[], step: number): { x: number; y: number; nx: number; ny: number; t: number }[] {
  const d = along(p)
  const L = d.at(-1)!
  const n = Math.max(3, Math.round(L / step))
  const out = []
  let j = 1
  for (let i = 0; i <= n; i++) {
    const at = (i / n) * L
    while (j < p.length - 1 && d[j] < at) j++
    const k = (at - d[j - 1]) / (d[j] - d[j - 1] || 1)
    const [ax, ay] = p[j - 1]
    const [bx, by] = p[j]
    const l = Math.hypot(bx - ax, by - ay) || 1
    out.push({ x: ax + (bx - ax) * k, y: ay + (by - ay) * k, nx: -(by - ay) / l, ny: (bx - ax) / l, t: i / n })
  }
  return out
}
export const lengthOf = (p: Pt[]) => along(p).at(-1)!
export function drawTear(g: G2, w: Wound, now: number, calm: boolean) {
  const r = rng(w.seed)
  const q = walk(w.p, 7)
  const L = lengthOf(w.p)
  const wide = Math.min(38, 9 + L * 0.12) * w.open
  const up: Pt[] = []
  const lo: Pt[] = []
  q.forEach((a) => {
    const b = Math.pow(Math.sin(Math.PI * a.t), 0.62) * wide
    const j = () => (r() - 0.5) * Math.min(9, wide * 0.6)
    up.push([a.x + a.nx * (b * 0.5) + j(), a.y + a.ny * (b * 0.5) + j()])
    lo.push([a.x - a.nx * (b * 0.5) + j(), a.y - a.ny * (b * 0.5) + j()])
  })
  const hole = new Path2D()
  up.forEach((p, i) => (i ? hole.lineTo(...p) : hole.moveTo(...p)))
  lo.reverse().forEach((p) => hole.lineTo(...p))
  hole.closePath()
  lo.reverse()
  // the cloth lifts at the edge and pulls at the ends
  g.save()
  g.strokeStyle = 'rgb(214 226 255 / 0.5)'
  g.lineWidth = 7
  g.lineJoin = 'round'
  g.stroke(hole)
  for (const [e, s] of [[q[0], -1], [q.at(-1)!, 1]] as const) for (let i = -2; i <= 2; i++) {
    const a = Math.atan2(-e.nx, e.ny) + (s > 0 ? 0 : Math.PI) + i * 0.32
    g.strokeStyle = i % 2 ? 'rgb(16 18 66 / 0.3)' : 'rgb(224 234 255 / 0.26)'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(e.x + Math.cos(a) * 6, e.y + Math.sin(a) * 6)
    g.lineTo(e.x + Math.cos(a) * (24 + L * 0.1), e.y + Math.sin(a) * (24 + L * 0.1))
    g.stroke()
  }
  g.fillStyle = '#0d0f36'
  g.fill(hole)
  g.clip(hole)
  // a night lamp on the other side of the curtain
  const m = q[Math.floor(q.length / 2)]
  const f = g.createRadialGradient(m.x + 10, m.y + 14, 2, m.x, m.y, 90)
  f.addColorStop(0, 'rgb(255 176 96 / 0.5)')
  f.addColorStop(1, 'rgb(255 176 96 / 0)')
  g.fillStyle = f
  g.fillRect(m.x - 100, m.y - 100, 200, 200)
  g.strokeStyle = 'rgb(4 5 26 / 0.8)'
  g.lineWidth = 9
  g.stroke(hole)
  g.restore()
  // frayed ends
  g.save()
  g.lineCap = 'round'
  const sway = calm ? 0 : Math.sin(now / 700 + w.seed) * 2
  q.forEach((a, i) => {
    for (const [e, d] of [[up[i], -1], [lo[i], 1]] as const) {
      if (r() < 0.25) continue
      const l = (5 + r() * 15) * Math.min(1, wide / 12)
      const c = r()
      g.strokeStyle = c > 0.6 ? '#c3d0f6' : c > 0.3 ? '#8d9cd2' : '#6a79b2'
      g.lineWidth = 1 + r() * 0.9
      g.beginPath()
      g.moveTo(...e)
      g.quadraticCurveTo(e[0] + a.nx * d * l * 0.6 + (r() - 0.5) * 9, e[1] + a.ny * d * l * 0.6 + 2, e[0] + a.nx * d * l + (r() - 0.5) * 12 + sway, e[1] + a.ny * d * l + 5)
      g.stroke()
    }
    // here and there a thread still holds
    if (i % 5 === 2 && r() > 0.35) {
      g.strokeStyle = '#aebbe8'
      g.lineWidth = 1.2
      g.beginPath()
      g.moveTo(...up[i])
      g.quadraticCurveTo(a.x + (r() - 0.5) * 14 + sway, a.y + 5, ...lo[Math.min(lo.length - 1, i + 1)])
      g.stroke()
    }
  })
  g.restore()
}
export interface Patch { c: Pt[]; edge: { x: number; y: number; nx: number; ny: number; t: number }[]; path: Path2D; mid: Pt; a: number; w: number; h: number; /** Size of the stitches; 1 on a wide screen. */ k?: number }
/** The piece of cloth that would cover this tear. */
export function patchOf(w: Wound): Patch {
  const r = rng(w.seed + 5)
  const [a, b] = [w.p[0], w.p.at(-1)!]
  let ang = Math.atan2(b[1] - a[1], b[0] - a[0])
  if (Math.abs(ang) > Math.PI / 2) ang += Math.PI
  const c = Math.cos(ang)
  const s = Math.sin(ang)
  let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9]
  for (const [x, y] of w.p) {
    const u = x * c + y * s
    const v = -x * s + y * c
    ;[x0, x1, y0, y1] = [Math.min(x0, u), Math.max(x1, u), Math.min(y0, v), Math.max(y1, v)]
  }
  const pad = 26
  const hh = Math.max((y1 - y0) / 2 + pad, 38)
  const my = (y0 + y1) / 2
  const j = () => (r() - 0.5) * 16
  const cor: Pt[] = [[x0 - pad, my - hh], [x1 + pad, my - hh], [x1 + pad, my + hh], [x0 - pad, my + hh]].map(([u, v]) => { const [p, q] = [u + j(), v + j()]; return [p * c - q * s, p * s + q * c] as Pt })
  const path = new Path2D()
  const edge = walk([...cor, cor[0]], 15)
  // pinking shears: a small tooth on every step
  const teeth = walk([...cor, cor[0]], 6)
  teeth.forEach((e, i) => { const o = i % 2 ? 3 : -2; if (i) path.lineTo(e.x - e.nx * o, e.y - e.ny * o); else path.moveTo(e.x - e.nx * o, e.y - e.ny * o) })
  path.closePath()
  const mid: Pt = [cor.reduce((n, p) => n + p[0], 0) / 4, cor.reduce((n, p) => n + p[1], 0) / 4]
  return { c: cor, edge, path, mid, a: ang, w: x1 - x0 + pad * 2, h: hh * 2 }
}
/** A piece of cloth cut to a shape. */
export function patchFrom(o: Pt[], k: number): Patch {
  const ring = [...o, o[0]]
  const edge = walk(ring, 13 * k)
  const path = new Path2D()
  walk(ring, 5 * k).forEach((e, i) => { const d = (i % 2 ? 2 : -1.5) * k; if (i) path.lineTo(e.x - e.nx * d, e.y - e.ny * d); else path.moveTo(e.x - e.nx * d, e.y - e.ny * d) })
  path.closePath()
  const [xs, ys] = [o.map((p) => p[0]), o.map((p) => p[1])]
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  return { c: o, edge, path, mid: [(x0 + x1) / 2, (y0 + y1) / 2], a: 0, w: x1 - x0, h: y1 - y0, k }
}
export function drawPatch(g: G2, w: Wound, q: Patch) {
  const k = q.k ?? 1
  g.save()
  g.globalAlpha = Math.min(1, w.put * 1.4)
  if (w.put < 1) {
    g.translate(q.mid[0], q.mid[1])
    g.rotate((1 - w.put) * 0.2)
    g.scale(0.9 + w.put * 0.1, 0.9 + w.put * 0.1)
    g.translate(-q.mid[0], -q.mid[1])
  }
  g.save()
  g.shadowColor = 'rgb(10 10 50 / 0.6)'
  g.shadowBlur = (8 + (1 - w.sewn) * 14) * k
  g.shadowOffsetY = (3 + (1 - w.sewn) * 6) * k
  g.fillStyle = '#888'
  g.fill(q.path)
  g.restore()
  g.save()
  g.clip(q.path)
  g.translate(q.mid[0], q.mid[1])
  g.rotate(q.a + ((w.seed % 7) - 3) * 0.05)
  g.fillStyle = paint(g, w.fab!, (w.fab === 'scarf' ? 1 : 0.9) * (q.k ? 0.6 * k : 1))
  g.fillRect(-q.w, -q.h * 2, q.w * 2, q.h * 4)
  const f = g.createLinearGradient(0, -q.h / 2, 0, q.h / 2)
  f.addColorStop(0, 'rgb(255 255 255 / 0.3)')
  f.addColorStop(0.3, 'rgb(255 255 255 / 0)')
  f.addColorStop(1, 'rgb(20 16 70 / 0.42)')
  g.fillStyle = f
  g.fillRect(-q.w, -q.h * 2, q.w * 2, q.h * 4)
  g.restore()
  // white thread, over and over the edge
  g.lineCap = 'round'
  q.edge.forEach((e) => {
    if (e.t > w.sewn || !w.sewn) return
    const [ix, iy] = [e.nx, e.ny]
    g.strokeStyle = 'rgb(16 16 60 / 0.5)'
    g.lineWidth = 3 * k
    g.beginPath()
    g.moveTo(e.x - ix * 6 * k + 1, e.y - iy * 6 * k + 2 * k)
    g.lineTo(e.x + (ix * 9 + 4) * k, e.y + (iy * 9 + 2) * k)
    g.stroke()
    g.strokeStyle = '#fffdf4'
    g.lineWidth = Math.max(1.5, 2.6 * k)
    g.beginPath()
    g.moveTo(e.x - ix * 6 * k, e.y - iy * 6 * k)
    g.lineTo(e.x + (ix * 9 + 3) * k, e.y + iy * 9 * k)
    g.stroke()
  })
  g.restore()
}
export const edgeAt = (q: Patch, t: number): Pt => { const e = q.edge[Math.min(q.edge.length - 1, Math.floor(t * q.edge.length))]; return [e.x, e.y] }

// ------------------------------------------------------------------ the bear
export interface Bear {
  x: number; y: number; sit: number; tilt: number; nod: number; eye: number; mouth: number; armL: number; armR: number; lean: number
  step: number; walk: number; climb: number; sag: number; cry: number
  /** belly, leg, arm: what is there now. null is stuffing. */
  own: (Fab | null)[]
  tool: '' | 'scissors' | 'needle' | 'hook' | 'choc' | 'cloth'
  cloth: Fab
  snip: number
}
const BS = 420
export function chocolate(h: G2) {
  h.fillStyle = '#5a2c1a'
  h.beginPath()
  h.roundRect(-20, -66, 40, 76, 5)
  h.fill()
  h.strokeStyle = '#8c4c2c'
  h.lineWidth = 2
  h.stroke(new Path2D('M0-64V-34M-18-49H18'))
  h.fillStyle = '#f2ead8'
  h.fill(new Path2D('M-23-36-14-31-6-37 3-31 12-37 23-32V12H-23z'))
  h.fillStyle = '#e2283f'
  h.fill(new Path2D('M0 2C-14-8-10-20-3-18Q0-17 0-14 0-17 3-18C10-20 14-8 0 2z'))
}
let layer: [HTMLCanvasElement, G2] | null = null
/** Paws, in bear units from its feet: filled in by drawBear, used for tools and thread. */
export const paw: { l: Pt; r: Pt } = { l: [0, 0], r: [0, 0] }
export function drawBear(g: G2, b: Bear, s: number, night: number, reach: Pt | null, now: number, calm: boolean) {
  layer ??= sheet(BS * 2, BS * 2)
  const [c, h] = layer
  h.setTransform(1, 0, 0, 1, 0, 0)
  h.clearRect(0, 0, c.width, c.height)
  h.setTransform(2, 0, 0, 2, BS, BS * 2 - 60)
  h.lineCap = h.lineJoin = 'round'
  const sw = b.walk * Math.sin(b.step)
  const up = -62 * (1 - b.sit) - 10 + Math.abs(sw) * -5 + (calm ? 0 : Math.sin(now / 900) * 0.8)
  h.rotate(b.lean + sw * 0.06)
  const fill = (p: Path2D, f: Fab | null, sc = 0.62) => {
    h.save()
    h.clip(p)
    if (f) {
      h.fillStyle = paint(h, f, sc)
      h.fill(p)
    } else {
      // where cloth was: stuffing
      h.fillStyle = '#eef0fb'
      h.fill(p)
      const r = rng(8)
      for (let i = 0; i < 60; i++) {
        h.fillStyle = r() > 0.5 ? 'rgb(255 255 255 / 0.95)' : 'rgb(188 196 228 / 0.75)'
        h.beginPath()
        h.arc(-90 + r() * 180, -190 + r() * 210, 4 + r() * 7, 0, 7)
        h.fill()
      }
    }
    h.restore()
  }
  const seam = (p: Path2D, c2 = '#fff6e4', w = 2) => {
    h.setLineDash([5, 5])
    h.lineWidth = w
    h.strokeStyle = c2
    h.stroke(p)
    h.setLineDash([])
  }
  const round = (p: Path2D, x: number, y: number, r: number) => {
    h.save()
    h.clip(p)
    const f = h.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.12)
    f.addColorStop(0, 'rgb(255 248 230 / 0.36)')
    f.addColorStop(0.45, 'rgb(255 248 230 / 0)')
    f.addColorStop(1, 'rgb(40 10 50 / 0.5)')
    h.fillStyle = f
    h.fillRect(x - r * 2, y - r * 2, r * 4, r * 4)
    h.restore()
  }
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    const a = Math.atan2(y1 - y0, x1 - x0)
    const p = new Path2D()
    p.arc(x0, y0, w * 0.46, a + Math.PI / 2, a - Math.PI / 2)
    p.arc(x1, y1, w * 0.54, a - Math.PI / 2, a + Math.PI / 2)
    p.closePath()
    return p
  }
  // legs
  const legs = [-1, 1].map((d) => {
    const lift = Math.max(0, d * sw) * 16 * b.walk
    const x1 = d * (38 + b.sit * 14)
    const y1 = -22 - lift - b.climb * (d * Math.sin(b.step) + 1) * 12
    return { d, x1, y1, p: limb(d * 30, up - 4, x1, y1, 46) }
  })
  const drawLegs = () => legs.forEach(({ d, x1, y1, p }) => {
    fill(p, d < 0 ? b.own[1] : 'ticking')
    round(p, x1, y1, 34)
    const foot = new Path2D()
    foot.ellipse(x1 + d * 2, y1 + 4 - b.sit * 2, 25 + b.sit * 3, 17 + b.sit * 11, d * 0.2, 0, 7)
    fill(foot, 'cream', 0.5)
    round(foot, x1, y1, 30)
    seam(foot, '#a34d2e', 1.6)
  })
  if (b.sit < 0.5) drawLegs()
  // body
  const body = new Path2D()
  body.ellipse(0, up - 50, 60, 66, 0, 0, 7)
  fill(body, 'fawn')
  h.save()
  h.clip(body)
  const side = new Path2D(`M4 ${up - 124}C-6 ${up - 80} 10 ${up - 40} 0 ${up + 24}H80V${up - 124}z`)
  fill(side, 'rust')
  const belly = new Path2D(`M-64 ${up - 60}C-40 ${up - 72} -8 ${up - 68} 14 ${up - 56}C24 ${up - 32} 18 ${up - 4} 4 ${up + 22}H-70z`)
  fill(belly, b.own[0])
  seam(side)
  seam(belly, b.own[0] ? '#fff6e4' : '#8fa0d8', b.own[0] ? 2 : 2.6)
  h.restore()
  round(body, 0, up - 50, 68)
  // the pin, on its own left
  h.save()
  h.translate(29, up - 76)
  h.scale(1.25, 1.25)
  h.lineWidth = 1.6
  h.fillStyle = '#c3cbe6'
  h.fill(new Path2D('M-3-15h5v8h-5zM4-13l5-3 2 4-5 4z'))
  h.fillStyle = '#e2283f'
  h.strokeStyle = '#ffd9a0'
  const pin = new Path2D('M-8-6C-12 0-8 9 3 15 10 9 12 0 8-6 5-10-3-11-8-6z')
  h.fill(pin)
  h.stroke(pin)
  h.strokeStyle = '#7c0f28'
  h.lineWidth = 1.2
  h.stroke(new Path2D('M-2-6C2 0-2 5 3 11M1-1 6-3M0 4-5 1'))
  h.fillStyle = 'rgb(255 255 255 / 0.8)'
  h.fillRect(-6, -4, 2.5, 4)
  h.restore()
  // sitting, the feet come towards you
  if (b.sit >= 0.5) drawLegs()
  // arms
  const sh: Pt[] = [[-48, up - 92], [48, up - 92]]
  const arms = [b.armL, b.armR].map((a, i) => {
    const d = i ? 1 : -1
    const cl = b.climb * (0.5 + 0.5 * Math.sin(b.step + (i ? Math.PI : 0)))
    let ang = Math.PI / 2 - d * (a + b.climb * (1.9 + cl * 0.7) + b.walk * (1 - b.climb) * Math.sin(b.step + (i ? 0 : Math.PI)) * 0.35)
    let L = 66
    if (i && reach) {
      const x = (reach[0] - b.x) / s - sh[1][0]
      const y = (reach[1] - b.y) / s - sh[1][1]
      ang = Math.atan2(y, x)
      L = Math.max(50, Math.min(116, Math.hypot(x, y)))
    }
    const e: Pt = [sh[i][0] + Math.cos(ang) * L, sh[i][1] + Math.sin(ang) * L]
    paw[i ? 'r' : 'l'] = e
    return { i, e, p: limb(sh[i][0], sh[i][1], e[0], e[1], 37) }
  })
  const drawArm = (k: number) => {
    const { i, e, p } = arms[k]
    fill(p, i ? 'fawn' : b.own[2])
    round(p, (sh[i][0] + e[0]) / 2, (sh[i][1] + e[1]) / 2, 46)
    if (!i && !b.own[2]) seam(p, '#8fa0d8', 2.4)
    const pad = new Path2D()
    pad.ellipse(e[0], e[1], 13, 12, 0, 0, 7)
    fill(pad, 'cream', 0.5)
    seam(pad, '#a34d2e', 1.4)
  }
  drawArm(0)
  const front = b.climb > 0.4 || !!reach || b.armR > 1.4
  if (!front) drawArm(1)
  // head
  h.save()
  const hy = up - 146 + b.sag * 10 + b.nod * 6
  h.translate(0, hy + 44)
  h.rotate(b.tilt)
  h.translate(0, -44)
  for (const d of [-1, 1]) {
    const ear = new Path2D()
    ear.arc(d * 45, -41, 24, 0, 7)
    fill(ear, d < 0 ? 'calico' : 'fawn')
    round(ear, d * 45, -41, 25)
    const inn = new Path2D()
    inn.arc(d * 44, -38, 13, 0, 7)
    fill(inn, 'cream')
  }
  const head = new Path2D()
  head.ellipse(0, 0, 65, 55, 0, 0, 7)
  fill(head, 'fawn')
  h.save()
  h.clip(head)
  const brow = new Path2D('M-70-60H-6C-14-30-22-10-70 2z')
  fill(brow, 'gingham')
  seam(brow)
  const cheek = new Path2D('M30 60C28 34 44 14 70 8V60z')
  fill(cheek, 'plum')
  seam(cheek)
  h.restore()
  round(head, 0, 0, 68)
  const muz = new Path2D()
  muz.ellipse(0, 19, 30, 23 + b.mouth * 4, 0, 0, 7)
  fill(muz, 'cream', 0.5)
  round(muz, 0, 19, 32)
  h.strokeStyle = '#3d2320'
  h.lineWidth = 2.6
  if (b.mouth > 0.05) {
    h.fillStyle = '#3a1022'
    h.beginPath()
    h.ellipse(0, 30, 11, 11 * b.mouth, 0, 0, 7)
    h.fill()
    h.stroke()
  } else h.stroke(new Path2D(b.cry > 0.1 ? 'M0 16V26M-10 33Q0 25 10 33' : 'M0 16V26M-11 27Q-6 33 0 26 6 33 11 27'))
  h.fillStyle = '#3d2320'
  h.fill(new Path2D('M-10 6H10Q11 15 0 18-11 15-10 6z'))
  h.fillStyle = 'rgb(255 255 255 / 0.5)'
  h.fillRect(-6, 8, 7, 2.5)
  for (const d of [-1, 1]) {
    const x = d * 26
    h.save()
    h.translate(x, -9)
    if (b.eye < 0.4) {
      h.lineWidth = 3
      h.stroke(new Path2D('M-9 0Q0 7 9 0M-7 4-9 8M0 5V9M7 4 9 8'))
    } else {
      h.scale(1, b.eye)
      h.fillStyle = d < 0 ? '#241a2c' : '#5a2f1c'
      h.beginPath()
      h.arc(0, 0, 10, 0, 7)
      h.fill()
      h.strokeStyle = 'rgb(255 255 255 / 0.3)'
      h.lineWidth = 1.5
      h.beginPath()
      h.arc(0, 0, 7, 0, 7)
      h.stroke()
      h.fillStyle = '#fff6e4'
      for (const [u, v] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) h.fillRect(u - 0.9, v - 0.9, 1.8, 1.8)
      h.fillStyle = '#fff'
      h.beginPath()
      h.arc(-4, -5, 2.2, 0, 7)
      h.fill()
    }
    h.restore()
    if (b.cry > 0.05) {
      const t = calm ? 0.5 : (now / 900 + (d > 0 ? 0.5 : 0)) % 1
      h.fillStyle = `rgb(170 220 255 / ${b.cry * (1 - t * 0.6)})`
      h.beginPath()
      h.ellipse(x + d * 3, 4 + t * 34, 4, 5.5, 0, 0, 7)
      h.fill()
    }
  }
  h.restore()
  // bow
  h.save()
  h.translate(0, up - 100 + b.sag * 4)
  h.fillStyle = '#d6334a'
  h.strokeStyle = '#8c1430'
  h.lineWidth = 2
  const bow = new Path2D('M-4 0C-16-18-34-16-34-2-34 14-16 14-4 4zM4 0C16-18 34-16 34-2 34 14 16 14 4 4zM-4 6-16 30-6 27 0 10 7 28 16 30 4 6z')
  h.fill(bow)
  h.stroke(bow)
  h.beginPath()
  h.roundRect(-8, -6, 16, 15, 5)
  h.fill()
  h.stroke()
  h.restore()
  if (front) drawArm(1)
  // what it holds
  h.save()
  const [px, py] = paw.r
  h.translate(px, py)
  if (b.tool === 'scissors') {
    h.rotate(-0.5)
    for (const d of [-1, 1]) {
      h.save()
      h.rotate(d * (0.12 + b.snip * 0.4))
      h.fillStyle = '#dfe6f7'
      h.strokeStyle = '#59658f'
      h.lineWidth = 1.6
      const bl = new Path2D('M-4-8 0-52 5-8z')
      h.fill(bl)
      h.stroke(bl)
      h.strokeStyle = '#d6334a'
      h.lineWidth = 5
      h.beginPath()
      h.ellipse(d * 7, 8, 7, 10, 0, 0, 7)
      h.stroke()
      h.restore()
    }
  } else if (b.tool === 'hook') {
    h.rotate(-0.7)
    h.strokeStyle = '#f0c95a'
    h.lineWidth = 4.5
    h.stroke(new Path2D('M0 12V-30Q0-37-6-34'))
  } else if (b.tool === 'needle') {
    h.rotate(-0.7)
    h.strokeStyle = '#f4f7ff'
    h.lineWidth = 3
    h.stroke(new Path2D('M0 8V-30'))
    h.strokeStyle = '#7280ac'
    h.lineWidth = 1
    h.stroke(new Path2D('M1.500 8V-28'))
  } else if (b.tool === 'cloth') {
    const p = new Path2D('M-24-26 22-30 27 22-20 27z')
    fill(p, b.cloth, 0.6)
    seam(p)
  } else if (b.tool === 'choc') {
    h.rotate(-0.12)
    chocolate(h)
  }
  h.restore()
  // the light of the room falls on all of it at once
  h.save()
  h.setTransform(1, 0, 0, 1, 0, 0)
  h.globalCompositeOperation = 'source-atop'
  const l = h.createLinearGradient(0, 0, c.width, c.height)
  l.addColorStop(0, `rgb(38 44 130 / ${0.24 * night})`)
  l.addColorStop(1, `rgb(20 22 84 / ${0.42 * night})`)
  h.fillStyle = l
  h.fillRect(0, 0, c.width, c.height)
  h.restore()
  g.save()
  g.translate(b.x, b.y)
  g.scale(s, s)
  g.shadowColor = 'rgb(8 8 46 / 0.55)'
  g.shadowBlur = 20
  g.shadowOffsetX = -10
  g.shadowOffsetY = 8
  g.drawImage(c, -BS / 2, -BS + 30, BS, BS)
  g.restore()
}
export function basket(g: G2, x: number, y: number, s: number, cloth: Fab[]) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  cloth.slice(0, 5).forEach((f, i) => {
    g.save()
    g.translate(-34 + i * 22, -46 - (i % 2) * 8)
    if (f === 'yarn') {
      g.fillStyle = '#d9527a'
      g.beginPath()
      g.arc(0, -4, 25, 0, 7)
      g.fill()
      g.clip()
      g.lineWidth = 2.6
      for (let q = -5; q < 6; q++) {
        g.strokeStyle = q % 2 ? '#ff9ab4' : '#b8385f'
        g.beginPath()
        g.ellipse(q * 5, -4 + q * 2, 11, 30, 0.7, 0, 7)
        g.stroke()
      }
      g.restore()
      return
    }
    g.rotate((i - 1.5) * 0.2)
    const p = new Path2D('M-16-22Q0-34 16-22L18 34H-18z')
    g.save()
    g.clip(p)
    g.fillStyle = paint(g, f, 0.7)
    g.fill(p)
    g.fillStyle = 'rgb(20 16 70 / 0.26)'
    g.fillRect(6, -40, 20, 90)
    g.restore()
    g.restore()
  })
  const b = new Path2D('M-62-44H62L50 0Q0 8-50 0z')
  g.shadowColor = 'rgb(8 8 46 / 0.6)'
  g.shadowBlur = 16
  g.shadowOffsetY = 6
  g.fillStyle = '#a8794a'
  g.fill(b)
  g.shadowColor = 'transparent'
  g.save()
  g.clip(b)
  for (let r = 0; r < 4; r++) for (let i = -6; i < 7; i++) {
    g.fillStyle = (r + i) % 2 ? '#c2935d' : '#8b5f36'
    g.beginPath()
    g.roundRect(i * 11 - 5, -42 + r * 12, 12, 10, 4)
    g.fill()
  }
  const f = g.createLinearGradient(-60, 0, 60, 0)
  f.addColorStop(0, 'rgb(255 240 210 / 0.24)')
  f.addColorStop(1, 'rgb(22 18 80 / 0.6)')
  g.fillStyle = f
  g.fillRect(-70, -50, 140, 70)
  g.restore()
  g.fillStyle = '#b98a55'
  g.beginPath()
  g.roundRect(-66, -51, 132, 11, 5)
  g.fill()
  g.restore()
}
/** Your scarf, lying over the blanket from the left. n is how many squares are left of it. */
export function scarf(g: G2, x: number, y: number, s: number, n: number, now: number, pull: number, calm: boolean) {
  const L = 60 + n * 46
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.rotate(-0.07)
  const w = calm ? 0 : Math.sin(now / 1100) * 2
  const p = new Path2D(`M-40-34C${L * 0.3}-46 ${L * 0.6}-22 ${L}-36L${L + 4 + pull * 0.3} ${36 + w}C${L * 0.6} 50 ${L * 0.3} 26-40 42z`)
  g.save()
  g.shadowColor = 'rgb(8 8 46 / 0.6)'
  g.shadowBlur = 16
  g.shadowOffsetY = 8
  g.fillStyle = '#ef7f2b'
  g.fill(p)
  g.restore()
  g.save()
  g.clip(p)
  g.rotate(Math.PI / 2)
  g.fillStyle = paint(g, 'scarf', 0.95)
  g.fillRect(-60, -L - 40, 130, L + 120)
  g.rotate(-Math.PI / 2)
  const f = g.createLinearGradient(0, -40, 0, 46)
  f.addColorStop(0, 'rgb(255 255 255 / 0.22)')
  f.addColorStop(0.4, 'rgb(20 16 70 / 0)')
  f.addColorStop(1, 'rgb(20 16 70 / 0.5)')
  g.fillStyle = f
  g.fillRect(-60, -60, L + 100, 130)
  g.restore()
  g.lineCap = 'round'
  for (let i = 0; i < 8; i++) {
    const yy = -30 + i * 9.3
    g.strokeStyle = i % 2 ? '#fff0d3' : '#ef7f2b'
    g.lineWidth = 4.4
    g.beginPath()
    g.moveTo(L + 2 + pull * 0.3, yy)
    g.quadraticCurveTo(L + 16 + pull * 0.6, yy + w * 1.6, L + 28 + pull * (0.7 + (i % 3) * 0.1), yy + 5 + (i % 3) * 3 + w * 2)
    g.stroke()
  }
  g.restore()
  return x + (L + 10) * s
}
