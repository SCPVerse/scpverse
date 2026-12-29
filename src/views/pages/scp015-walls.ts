// SCP-015: the three walls a visitor meets inside, what grows on each while the eyes are shut, and the yard outside.
import { gap, heap, INK, lay, lim, RED, seed, tape, tube, type Def, type G, type Pt, type Run, type What } from './scp015-pipes'

interface Wall { seed: number; hole: Pt; holeTall?: Pt; front: Def[]; /** which of them knocks */ knock: number; grow: { d: Def; /** how much of it was already there, in px of a full-size wall */ had: number; /** goes behind the big one, which carries the name */ under?: true }[] }
export const WALLS: Wall[] = [
  {
    seed: 4021, hole: [0.86, 0.6], holeTall: [0.8, 0.6], knock: 4,
    front: [
      { m: 'ash', w: 62, has: 'insects', p: [[0.955, -0.05], [0.955, 1.05]], tall: [[0.95, -0.05], [0.95, 1.05]] },
      { m: 'wood', w: 88, has: 'rats', p: [[0.115, 1.05], [0.115, 0.5], [0.47, 0.5], [0.47, 1.05]], tall: [[0.13, 1.05], [0.13, 0.42], [0.52, 0.42], [0.52, 1.05]] },
      { m: 'granite', w: 104, has: 'dust', p: [[0.62, -0.05], [0.62, 0.42], [1.05, 0.42]], tall: [[0.42, -0.05], [0.42, 0.335], [1.05, 0.335]] },
      { m: 'steel', w: 158, has: 'sea', p: [[-0.05, 0.22], [1.05, 0.22]], tall: [[-0.05, 0.21], [1.05, 0.21]], j: [0.075, 0.545, 0.8], jt: [0.045, 0.8] },
      { m: 'bone', w: 66, has: 'knock', p: [[-0.05, 0.74], [0.3, 0.74], [0.3, 0.36], [0.72, 0.36], [0.72, 0.62], [0.85, 0.62]], tall: [[-0.05, 0.75], [0.32, 0.75], [0.32, 0.52], [0.79, 0.52], [0.79, 0.62]] },
    ],
    grow: [
      { had: 190, d: { m: 'steel', w: 50, p: [[1.05, 0.8], [0.62, 0.8], [0.62, 0.62], [0.38, 0.62], [0.38, 0.88]], tall: [[1.05, 0.83], [0.66, 0.83], [0.66, 0.67], [0.2, 0.67], [0.2, 0.9]] } },
      { had: 0, d: { m: 'wood', w: 34, p: [[0.2, -0.05], [0.2, 0.42], [0.4, 0.42], [0.4, 0.57], [0.56, 0.57]], tall: [[0.62, -0.05], [0.62, 0.4], [0.42, 0.4], [0.42, 0.6]] }, under: true },
      { had: 0, d: { m: 'bone', w: 40, p: [[0.79, -0.05], [0.79, 0.5], [0.94, 0.5], [0.94, 0.72], [0.8, 0.72]], tall: [[0.88, -0.05], [0.88, 0.46], [0.66, 0.46], [0.66, 0.6]] } },
      { had: 0, d: { m: 'ash', w: 46, p: [[-0.05, 0.4], [0.24, 0.4], [0.24, 0.86], [0.56, 0.86]], tall: [[-0.05, 0.36], [0.24, 0.36], [0.24, 0.84], [0.6, 0.84]] } },
    ],
  },
  {
    seed: 881, hole: [0.16, 0.62], holeTall: [0.22, 0.6], knock: 4,
    front: [
      { m: 'granite', w: 122, has: 'iron', p: [[-0.05, 0.25], [0.36, 0.25], [0.36, 1.05]], tall: [[-0.05, 0.22], [0.42, 0.22], [0.42, 1.05]] },
      { m: 'steel', w: 74, has: 'mercury', p: [[0.47, -0.05], [0.47, 0.6], [1.05, 0.6]], tall: [[0.62, -0.05], [0.62, 0.42], [1.05, 0.42]] },
      { m: 'ash', w: 96, has: 'insects', p: [[0.6, 1.05], [0.6, 0.38], [0.86, 0.38], [0.86, 1.05]], tall: [[0.62, 1.05], [0.62, 0.53], [0.9, 0.53], [0.9, 1.05]] },
      { m: 'bone', w: 54, has: 'oil', p: [[0.24, -0.05], [0.24, 0.42], [-0.05, 0.42]], tall: [[0.2, -0.05], [0.2, 0.36], [-0.05, 0.36]] },
      { m: 'wood', w: 70, has: 'knock', p: [[1.05, 0.21], [0.72, 0.21], [0.72, 0.79], [0.25, 0.79], [0.25, 0.63], [0.17, 0.63]], tall: [[1.05, 0.3], [0.78, 0.3], [0.78, 0.76], [0.21, 0.76], [0.21, 0.62]] },
    ],
    grow: [
      { had: 170, d: { m: 'bone', w: 44, p: [[0.93, 1.05], [0.93, 0.7], [0.52, 0.7], [0.52, 0.44], [0.29, 0.44]], tall: [[0.95, 1.05], [0.95, 0.68], [0.5, 0.68], [0.5, 0.45], [0.3, 0.45]] } },
      { had: 0, d: { m: 'steel', w: 58, p: [[-0.05, 0.86], [0.18, 0.86], [0.18, 0.72], [0.46, 0.72]], tall: [[-0.05, 0.84], [0.32, 0.84], [0.32, 0.6], [0.52, 0.6]] } },
      { had: 0, d: { m: 'granite', w: 48, p: [[0.8, -0.05], [0.8, 0.3], [0.54, 0.3], [0.54, 0.52], [0.44, 0.52]], tall: [[0.86, -0.05], [0.86, 0.37], [0.5, 0.37], [0.5, 0.5]] } },
      { had: 0, d: { m: 'wood', w: 32, p: [[0.08, 1.05], [0.08, 0.52], [0.22, 0.52], [0.22, 0.34]], tall: [[0.1, 1.05], [0.1, 0.5], [0.32, 0.5]] } },
    ],
  },
  {
    seed: 3307, hole: [2, 2], knock: -1,
    front: [
      { m: 'wood', w: 78, has: 'rats', p: [[0.1, -0.05], [0.1, 1.05]], tall: [[0.12, -0.05], [0.12, 1.05]] },
      { m: 'steel', w: 92, has: 'mercury', p: [[0.9, 1.05], [0.9, 0.2], [0.56, 0.2], [0.56, -0.05]], tall: [[0.88, 1.05], [0.88, 0.17], [0.6, 0.17], [0.6, -0.05]] },
      { m: 'granite', w: 100, has: 'oil', p: [[0.24, 1.05], [0.24, 0.17], [-0.05, 0.17]], tall: [[0.33, 1.05], [0.33, 0.19], [-0.05, 0.19]] },
      { m: 'bone', w: 58, has: 'oil', p: [[0.7, -0.05], [0.7, 0.86], [1.05, 0.86]], tall: [[0.7, -0.05], [0.7, 0.86], [1.05, 0.86]] },
      { m: 'glass', w: 330, has: 'fog', p: [[-0.05, 0.5], [1.05, 0.5]] },
    ],
    grow: [
      { had: 0, d: { m: 'ash', w: 54, p: [[0.42, 1.05], [0.42, 0.84], [0.62, 0.84]], tall: [[0.52, 1.05], [0.52, 0.8], [0.7, 0.8]] } },
    ],
  },
]
/** What runs in the new ones. */
const NEW: Record<Def['m'], What> = { steel: 'mercury', wood: 'rats', bone: 'oil', granite: 'dust', ash: 'insects', glass: 'fog' }
export const GLASS = 4
export const boxAt = (W: number, H: number): Pt => (W < H ? [W * 0.235, H * 0.9] : [W * 0.29, H * 0.88])
export const scale = (W: number, H: number) => lim(Math.sqrt(W * H) / 1090, 0.55, 1.3)
export interface Laid { runs: Run[]; grow: Run[]; hole: Pt }
export function layWall(i: number, W: number, H: number, u: number): Laid {
  const w = WALLS[i]
  const [a, b] = W < H && w.holeTall ? w.holeTall : w.hole
  return { runs: w.front.map((d) => lay(d, W, H, u)), grow: w.grow.map((q) => lay({ ...q.d, has: NEW[q.d.m] }, W, H, u)), hole: [a * W, b * H] }
}
/** How far each new pipe has come after `t` seconds of nobody looking. */
export const reach = (i: number, l: Laid, t: number, u: number) => l.grow.map((r, n) => Math.min(r.len, WALLS[i].grow[n].had * u + Math.max(0, t - n * 2.1) * 150 * u))
export const MOST = 14

export function paintWall(g: G, i: number, l: Laid, W: number, H: number, u: number, grown: number, name?: (g: G) => void, under?: (g: G) => void) {
  heap(g, W, H, u, WALLS[i].seed)
  if (WALLS[i].knock >= 0) gap(g, l.hole[0], l.hole[1], u)
  const glass = l.runs.findIndex((r) => r.m === 'glass')
  l.runs.forEach((r, n) => {
    if (n !== glass) tube(g, r, 0, r.len, { n })
    if (r.j) name?.(g)
  })
  if (WALLS[i].knock >= 0) {
    // its far end is lost in the dark of the gap
    const [x, y] = l.hole
    const r = l.runs[WALLS[i].knock]
    const [ex, ey] = [r.x[r.n - 1], r.y[r.n - 1]]
    g.save()
    g.beginPath(); g.roundRect(x - 88 * u, y - 138 * u, 176 * u, 276 * u, 56 * u); g.clip()
    const d = g.createRadialGradient(ex, ey, 4, ex, ey, 66 * u)
    d.addColorStop(0, '#0e211d'); d.addColorStop(0.5, 'rgb(14 33 29 / 0.9)'); d.addColorStop(1, 'rgb(14 33 29 / 0)')
    g.fillStyle = d
    g.fillRect(ex - 80 * u, ey - 80 * u, 160 * u, 160 * u)
    g.restore()
  }
  if (glass >= 0) pane(g, l.runs[glass], W, u)
  if (!i) {
    // the end of the floor, where the box for the tools stands
    const y = boxAt(W, H)[1] + 26 * u + 12
    g.fillStyle = 'rgb(23 58 51 / 0.3)'; g.fillRect(0, y - 8, W, 8)
    g.fillStyle = INK; g.fillRect(0, y - 3, W, H)
    g.fillStyle = '#b9bfa6'; g.fillRect(0, y, W, H)
    g.fillStyle = '#d3d8bf'; g.fillRect(0, y, W, 7 * u)
    g.fillStyle = '#8f9a83'
    for (let q = 0; q < W; q += 34 * u) (g.beginPath(), g.moveTo(q, y + 14 * u), g.lineTo(q + 18 * u, y + 14 * u), g.lineTo(q + 12 * u, y + 21 * u), g.lineTo(q - 6 * u, y + 21 * u), g.fill())
  }
  // what was there before the new ones came: they lie over it
  under?.(g)
  reach(i, l, grown, u).forEach((b, n) => {
    if (b < 8) return
    const big = WALLS[i].grow[n].under && l.runs.find((r) => r.j)
    g.save()
    if (big) (g.beginPath(), g.rect(0, 0, W, big.y[0] - big.w / 2 - 1), g.rect(0, big.y[0] + big.w / 2 + 1, W, H), g.clip())
    tube(g, l.grow[n], 0, b, { open: true, n: n + 20 })
    g.restore()
    const had = WALLS[i].grow[n].had * u
    if (had) tape(g, l.grow[n], had - 13)
  })
  // the light on the helmet falls off towards the corners
  const v = g.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.42, W / 2, H * 0.52, Math.hypot(W, H) * 0.62)
  v.addColorStop(0, 'rgb(23 58 51 / 0)'); v.addColorStop(1, 'rgb(23 58 51 / 0.5)')
  g.fillStyle = v
  g.fillRect(0, 0, W, H)
}
/** The big glass one: fog inside, held by rings of bone. */
function pane(g: G, r: Run, W: number, u: number) {
  const y = r.y[0]
  const h = r.w / 2
  g.fillStyle = 'rgb(23 58 51 / 0.3)'; g.fillRect(0, y + h, W, 20 * u)
  g.fillStyle = INK; g.fillRect(0, y - h - 4, W, h * 2 + 8)
  const l = g.createLinearGradient(0, y - h, 0, y + h)
  l.addColorStop(0, '#5b8f88'); l.addColorStop(0.12, '#a9cfc5'); l.addColorStop(0.5, '#c6e0d6'); l.addColorStop(0.84, '#93bdb3'); l.addColorStop(1, '#4d7f79')
  g.fillStyle = l
  g.fillRect(0, y - h, W, h * 2)
  const rnd = seed(65)
  g.save()
  g.beginPath(); g.rect(0, y - h, W, h * 2); g.clip()
  for (let i = 0; i < 22; i++) {
    const [a, b, q] = [rnd() * W, y + (rnd() - 0.5) * h * 1.7, (60 + rnd() * 130) * u]
    const c = g.createRadialGradient(a, b, 4, a, b, q)
    const k = i % 3 ? '232 246 240' : '92 146 137'
    c.addColorStop(0, `rgb(${k} / 0.3)`); c.addColorStop(1, `rgb(${k} / 0)`)
    g.fillStyle = c
    g.fillRect(a - q, b - q, q * 2, q * 2)
  }
  // it has rained in there: beads on the inside
  for (let i = 0; i < W / 7; i++) {
    const [a, b, q] = [rnd() * W, y + (rnd() - 0.5) * h * 1.9, (0.8 + rnd() * 2.6) * u + 0.5]
    g.fillStyle = 'rgb(76 126 119 / 0.45)'; g.beginPath(); g.ellipse(a, b, q, q * 1.3, 0, 0, 7); g.fill()
    g.fillStyle = 'rgb(255 255 255 / 0.7)'; g.beginPath(); g.ellipse(a - q * 0.3, b - q * 0.3, q * 0.4, q * 0.4, 0, 0, 7); g.fill()
  }
  g.fillStyle = 'rgb(255 255 255 / 0.55)'; g.fillRect(0, y - h * 0.8, W, h * 0.05)
  g.fillStyle = 'rgb(255 255 255 / 0.28)'; g.fillRect(0, y - h * 0.71, W, h * 0.12)
  g.fillStyle = 'rgb(255 255 255 / 0.3)'; g.fillRect(0, y + h * 0.86, W, h * 0.03)
  g.restore()
  for (const q of W > 700 ? [0.045, 0.955] : [0.02, 0.98]) {
    const x = q * W
    // a backbone, bent round it
    const n = 6
    const q1 = (h * 2.16) / n
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
      const cy = y - h * 1.08 + q1 * (i + 0.5)
      const o = Math.cos(((i + 0.5) / n - 0.5) * 2.4) * 9 * u - 6 * u
      const blob = (c: string, dx: number, dy: number, a: number, b: number) => ((g.fillStyle = c), g.beginPath(), g.roundRect(x + o + dx - a, cy + dy - b, a * 2, b * 2, Math.min(a, b) * 0.8), g.fill())
      if (!pass) blob(INK, 0, 0, 27 * u + 3, q1 * 0.5 + 2), blob(INK, 0, 0, 40 * u + 3, q1 * 0.2 + 3)
      else blob('#c9b083', 0, 0, 40 * u, q1 * 0.2), blob('#c9b083', 0, 0, 27 * u, q1 * 0.5 - 1), blob('#ecdcb7', -3 * u, -q1 * 0.05, 21 * u, q1 * 0.36), blob('#fffaf0', -9 * u, -q1 * 0.13, 7 * u, q1 * 0.13)
    }
  }
}

/** Outside: the wall of the warehouse, the yellow line two metres off, and the building it was going for. */
export function yard(W: number, H: number) {
  const tall = W < H
  const u = scale(W, H)
  const f = H * (tall ? 0.56 : 0.8)
  const wall = W * (tall ? 0.15 : 0.2)
  const y = H * (tall ? 0.33 : 0.42)
  const tip = W * (tall ? 0.7 : 0.55)
  return { tall, u, f, wall, line: W * (tall ? 0.36 : 0.37), y, tip, pipe: lay({ m: 'bone', w: tall ? 104 : 96, p: [[-0.02, y / H], [tip / W, y / H]] }, W, H, u) }
}
export function paintYard(g: G, W: number, H: number) {
  const { u, f, wall, line, y, tip, pipe, tall } = yard(W, H)
  const s = g.createLinearGradient(0, 0, 0, f)
  s.addColorStop(0, '#a9c9c2'); s.addColorStop(1, '#eef0dc')
  g.fillStyle = s
  g.fillRect(0, 0, W, f)
  // next door, early, with one light on
  const [bx, bw, by] = [W * (tall ? 0.62 : 0.68), W * 0.5, f - H * (tall ? 0.42 : 0.56)]
  g.fillStyle = '#8fb3a6'; g.fillRect(bx, by, bw, f - by)
  g.fillStyle = '#7ea497'; g.fillRect(bx, by, bw, 10 * u); g.fillRect(bx, by, 12 * u, f - by)
  const cols = tall ? 2 : 4
  for (let i = 0; i < cols; i++) for (let k = 0; k < 4; k++) {
    g.fillStyle = i === 1 && k === 1 ? '#ffe9a8' : '#6d9486'
    g.fillRect(bx + (34 + i * 88) * u, by + (34 + k * 92) * u, 52 * u, 54 * u)
  }
  g.fillStyle = '#c4c9b4'; g.fillRect(0, f, W, H - f)
  g.fillStyle = '#aab29c'; g.fillRect(0, f, W, 5 * u)
  // the yellow line, seen a little from above
  g.fillStyle = '#e3b322'
  g.beginPath(); g.moveTo(line, f + 5 * u); g.lineTo(line + 24 * u, f + 5 * u); g.lineTo(line + 4 * u, H); g.lineTo(line - 48 * u, H); g.fill()
  // the wall, in sheets
  g.fillStyle = INK; g.fillRect(0, 0, wall + 5, f + 12 * u)
  for (let x = 0, i = 0; x < wall; x += 22 * u, i++) {
    g.fillStyle = i % 2 ? '#4f8f7d' : '#3c7565'
    g.fillRect(x, 0, Math.min(22 * u, wall - x), f + 9 * u)
    g.fillStyle = 'rgb(214 236 222 / 0.3)'
    g.fillRect(x, 0, 4 * u, f + 9 * u)
  }
  // the hole it made, sheet bent outwards
  g.fillStyle = INK
  g.beginPath()
  for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2; const q = pipe.w * (i % 2 ? 0.98 : 0.7); g.lineTo(wall - 24 * u + Math.cos(a) * q * 0.7, y + Math.sin(a) * q) }
  g.fill()
  g.fillStyle = '#7fb3a2'
  for (const e of [-1, 1]) (g.beginPath(), g.moveTo(wall - 6, y + e * pipe.w * 0.96), g.lineTo(wall + 30 * u, y + e * pipe.w * 0.78), g.lineTo(wall - 4, y + e * pipe.w * 0.56), g.fill())
  g.fillStyle = 'rgb(28 42 39 / 0.2)'
  g.beginPath(); g.ellipse((wall + tip) / 2, f + 24 * u, (tip - wall) / 2 + 20 * u, 11 * u, 0, 0, 7); g.fill()
  g.save()
  g.beginPath(); g.rect(wall - 30 * u, 0, W, H); g.clip()
  tube(g, pipe, 0, pipe.len, { n: 3, bare: true })
  g.restore()
  // the cap, bolted from outside, and its seal
  const h = pipe.w
  const r = (a: number, b: number, c: number, d: number, k: string, q = 0) => ((g.fillStyle = k), g.beginPath(), g.roundRect(a, b, c, d, q), g.fill())
  r(tip - 34 * u, y - h * 0.68 - 3, 62 * u, h * 1.36 + 6, INK, 9)
  r(tip - 31 * u, y - h * 0.68, 56 * u, h * 1.36, '#a92f1d', 7)
  r(tip - 31 * u, y - h * 0.68, 56 * u, h * 1.02, RED, 7)
  r(tip - 31 * u, y - h * 0.5, 56 * u, h * 0.18, '#ff8a6e', 3)
  for (const e of [-0.52, 0.52]) r(tip - 10 * u, y + h * e - 7 * u, 14 * u, 14 * u, INK, 4)
}
