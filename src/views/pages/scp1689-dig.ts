// SCP-1689 from the inside, cut in half. The place is a grid of armfuls. What is taken from one cell goes into another, so
// the number of empty cells never changes by itself: that is the bubble, and it walks. Only two things change it: a find
// brings a hollow of its own, and standing still gives one back to the potatoes.
import { bicycle, C, ease, lampAt, lim, line, mix, oval, person, rnd, shape, sheet, shoots, Spuds, tree, type G, type Pose, type Pt } from './scp1689-art'

export type Find = 'wall' | 'tree' | 'bike'
export type Phase = 'dig' | 'rest' | 'knock' | 'up' | 'out'
export interface Hooks {
  /** An armful was lifted, or came down. */
  grab(pan: number): void
  land(pan: number, n: number): void
  /** Something that is not potato, or a potato held fast. */
  hard(kind: 'concrete' | 'wood' | 'stuck', pan: number): void
  step(kind: 'wood' | 'concrete' | 'dirt'): void
  reach(what: 'floor' | 'sill' | Find | 'end' | 'old'): void
  bud(pan: number, done: boolean): void
  knock(n: number): void
  climb(): void
  through(): void
  moved(front: boolean): void
}
const HOLE = 0, SPUD = 1, WOOD = 2, CONC = 3, DIRT = 4, DUE = 5
/** The room is behind column 0; the wall with a hole in it; the tree; the bicycle; where the way on closes. */
export const AT = { wall: 6, tree: 10, bike: 13, end: 14 }
const L0 = -5, R0 = 30, B0 = -4, T0 = 14
const COLS = R0 - L0 + 1
const MIN = 7
type Cell = [number, number]
interface Fly { n: number; from: Pt; to: Pt; cell: Cell; t: number; dur: number; seed: number }

export class Dig {
  phase: Phase = 'dig'
  W = 1; H = 1; u = 60; dpr = 1
  cam = { x: 0, y: 0 }
  /** Where the feet are, and the cell they are going to. */
  at: Cell = [-2, 0]
  pos: Pt = [-2, 0]
  pose: Pose = { walk: 0, go: 0, dir: 1, hand: null, sit: 0, look: 0, load: 0 }
  hand: { cells: Cell[]; seeds: number[]; x: number; y: number; sweep: boolean; was: Set<number> } | null = null
  pick: Cell | null = null
  showPick = false
  found = new Set<string>()
  knocks = 0
  glow = 0
  dim = 1
  moves = 0
  private grid = new Uint8Array(COLS * (T0 - B0 + 1))
  private loose = new Set<number>()
  private seed = new Uint16Array(COLS * (T0 - B0 + 1))
  private young = new Map<number, number>()
  private fly: Fly[] = []
  private buds: { cell: Cell; from: Pt; k: number }[] = []
  private rings: { x: number; y: number; t: number; kind: 'full' | 'broken' | 'double'; size: number }[] = []
  private dust: { x: number; y: number; vx: number; vy: number; t: number }[] = []
  private shake = new Map<number, number>()
  private path: Cell[] = []
  private idle = 0
  private clock = 0
  private spuds!: Spuds
  private back: CanvasPattern | null = null
  private backPx = 1
  private burst = 0
  private old: Cell | null = null

  constructor(private calm: boolean, private hooks: Hooks, private sign: string) {
    for (let c = L0; c <= R0; c++) for (let r = B0; r <= T0; r++) {
      const i = this.i(c, r)
      this.seed[i] = Math.floor(rnd(c * 57 + r * 131) * 900)
      this.grid[i] = c <= -4 ? (r >= -1 && r <= 3 && c === -4 ? WOOD : SPUD) : c < 0 ? (r === 3 || r === -1 ? WOOD : r >= 0 && r < 3 ? HOLE : SPUD)
        : c < AT.wall ? (r === -1 ? (c < 1 ? WOOD : CONC) : r === 3 ? (c < 1 ? SPUD : CONC) : SPUD)
          : c === AT.wall ? (r === 1 || r === 2 ? SPUD : CONC) : r <= -1 ? DIRT : SPUD
    }
    // potatoes do not pack well against what is not a potato
    for (const [c, r] of [[4, 2], [AT.tree - 1, 2], [AT.tree, 2], [AT.bike, 0], [AT.bike, 1]] as Cell[]) this.grid[this.i(c, r)] = HOLE
  }
  // ------------------------------------------------ the grid
  private i(c: number, r: number) { return (r - B0) * COLS + (c - L0) }
  private cell(i: number): Cell { return [(i % COLS) + L0, Math.floor(i / COLS) + B0] }
  get(c: number, r: number) { return c < L0 || c > R0 || r < B0 || r > T0 ? SPUD : this.grid[this.i(c, r)] }
  private set(c: number, r: number, v: number) { this.grid[this.i(c, r)] = v }
  private empty(c: number, r: number) { return this.get(c, r) === HOLE }
  private mine(c: number, r: number) { return c === this.at[0] && (r === this.at[1] || r === this.at[1] + 1) }
  /** The cells joined to the person. */
  bubble(): Set<number> {
    const seen = new Set<number>([this.i(...this.at)])
    const q: Cell[] = [this.at]
    for (let n = 0; n < q.length; n++) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [c, r] = [q[n][0] + dc, q[n][1] + dr]
      const i = this.i(c, r)
      if (this.empty(c, r) && !seen.has(i)) seen.add(i), q.push([c, r])
    }
    return seen
  }
  size() { return this.bubble().size + (this.hand?.cells.length ?? 0) }
  private roof() { return this.phase === 'up' ? 9 : 2 }
  /** Can this armful be lifted, and if not, why not? */
  can(c: number, r: number, b = this.bubble()): 'yes' | 'far' | 'stuck' | 'hard' {
    const v = this.get(c, r)
    if (v === CONC || v === WOOD) return 'hard'
    if (v !== SPUD) return 'far'
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => b.has(this.i(c + dc, r + dr)) && this.empty(c + dc, r + dr))) return 'far'
    if (Math.hypot(c - this.at[0], r - this.at[1] - 0.5) > 4.3) return 'far'
    if (c === this.at[0] && r === this.at[1] - 1) return 'stuck'
    if (r < 0 || c < -3) return 'stuck'
    if (r > this.roof() && !this.loose.has(this.i(c, r))) return 'stuck'
    return 'yes'
  }
  /** Where an armful would come to rest: the lowest empty cell of each stretch of each column. */
  rests(b = this.bubble()): Cell[] {
    const out: Cell[] = []
    for (const i of b) {
      const [c, r] = this.cell(i)
      if (!this.empty(c, r) || this.mine(c, r) || this.mine(c, r - 1)) continue
      if (!this.empty(c, r - 1)) out.push([c, r])
    }
    return out
  }
  /** What to take next, best first: what is in the way of the next step. */
  private wish(): Cell | null {
    const b = this.bubble()
    const [c, r] = this.at
    const need: Cell[] = this.phase === 'up' ? [[c + 1, r + 1], [c + 1, r + 2], [c, r + 2], [c + 1, r]]
      : r > 0 ? [[c + 1, r], [c + 1, r - 1], [c + 1, r + 1], [c + 1, r + 2]] : this.empty(c + 1, r) || this.get(c + 1, r) === SPUD ? [[c + 1, r], [c + 1, r + 1], [c + 1, r + 2]] : [[c + 1, r + 1], [c + 1, r + 2], [c, r + 2]]
    for (const n of need) if (this.can(n[0], n[1], b) === 'yes') return n
    // further off, whatever is nearest to where we are going
    let best: Cell | null = null
    let far = -1e9
    for (const i of b) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1]]) {
      const [x, y] = this.cell(i)
      const n: Cell = [x + dc, y + dr]
      if (this.can(n[0], n[1], b) !== 'yes') continue
      const s = n[0] + (this.phase === 'up' ? n[1] * 1.5 : -Math.abs(n[1] - r - 0.4) * 0.6)
      if (s > far) (far = s), (best = n)
    }
    return best
  }
  /** The keyboard: the next one that can be lifted, that way. */
  aim(dx: number, dy: number) {
    const from = this.pick ?? this.wish() ?? this.at
    const b = this.bubble()
    let best: Cell | null = null
    let near = 1e9
    for (let c = this.at[0] - 5; c <= this.at[0] + 5; c++) for (let r = -1; r <= 10; r++) {
      if (c === from[0] && r === from[1]) continue
      if (this.can(c, r, b) !== 'yes') continue
      const [x, y] = [c - from[0], r - from[1]]
      const along = x * dx + y * dy
      if (along <= 0) continue
      const s = along + Math.abs(x * dy + y * dx) * 2.2
      if (s < near) (near = s), (best = [c, r])
    }
    if (best) this.pick = best
    this.showPick = true
    this.idle = 0
  }
  aimed(): Cell | null { return this.pick && this.can(...this.pick) === 'yes' ? this.pick : (this.pick = this.wish()) }

  // ------------------------------------------------ screen and world
  size2(W: number, H: number, dpr: number) {
    const u = Math.round(W < 820 || W / H < 1 ? lim(W / 6.6, 50, 92) : lim(Math.min(W / 13, H / 7.6), 60, 128))
    if (W === this.W && H === this.H && dpr === this.dpr && u === this.u) return
    Object.assign(this, { W, H, dpr, u })
    this.spuds = new Spuds(u * 0.78 * dpr)
    // the potatoes further in, seen through the hollow
    const n = 5
    const px = Math.round(u * n * dpr)
    const t = sheet(px, px)
    const g = t.getContext('2d')!
    g.scale(dpr, dpr)
    g.fillStyle = C.dark
    g.fillRect(0, 0, u * n, u * n)
    for (let i = 0; i < n * n * 5; i++) {
      const [x, y] = [((i % (n * 2)) / 2 + rnd(i) * 0.4) * u, (Math.floor(i / (n * 2)) / 2.5 + rnd(i + 90) * 0.4) * u]
      for (const ox of [0, -n * u, n * u]) for (const oy of [0, -n * u, n * u]) if (x + ox > -u && x + ox < (n + 1) * u && y + oy > -u && y + oy < (n + 1) * u) this.spuds.put(g, i * 5, x + ox, y + oy, u * (0.56 + rnd(i + 4) * 0.12), rnd(i + 8) * 6, true)
    }
    g.fillStyle = 'rgb(36 19 10 / 0.42)'
    g.fillRect(0, 0, u * n, u * n)
    this.back = g.createPattern(t, 'repeat')
    this.backPx = px
    this.look(1)
  }
  x(c: number) { return (c - this.cam.x) * this.u + this.W * (this.W < 820 ? 0.46 : 0.42) }
  y(r: number) { return this.H * this.eye() - (r - this.cam.y) * this.u }
  /** How far down the screen the ground is. */
  private eye() { return this.W < 820 ? 0.67 : 0.7 }
  private world(px: number, py: number): Pt { return [this.cam.x + (px - this.W * (this.W < 820 ? 0.46 : 0.42)) / this.u, this.cam.y + (this.H * this.eye() - py) / this.u] }
  private look(k: number) {
    this.cam.x += (this.pos[0] + 0.5 - this.cam.x) * k
    this.cam.y += (this.pos[1] - this.cam.y) * k
  }
  private pan(c: number) { return lim((this.x(c) / this.W - 0.5) * 1.5, -0.8, 0.8) }

  // ------------------------------------------------ the hand
  busy() { return this.phase === 'rest' || this.phase === 'out' }
  down(px: number, py: number): boolean {
    if (this.busy() || this.hand) return false
    const w = this.world(px, py)
    const c0 = Math.floor(w[0]), r0 = Math.floor(w[1])
    if (this.phase === 'knock') return this.rap(w), false
    const b = this.bubble()
    let hit: Cell | null = null
    let near = 0.95
    const say = this.can(c0, r0, b)
    if (say === 'yes') hit = [c0, r0]
    else if (say !== 'hard') for (let c = c0 - 1; c <= c0 + 1; c++) for (let r = r0 - 1; r <= r0 + 1; r++) {
      if (this.can(c, r, b) !== 'yes') continue
      const d = Math.hypot(Math.max(0, c - w[0], w[0] - c - 1), Math.max(0, r - w[1], w[1] - r - 1))
      if (d < near * 0.55) (near = d / 0.55), (hit = [c, r])
    }
    if (!hit) {
      if (this.empty(c0, r0) && b.has(this.i(c0, r0))) return false
      this.refuse(c0, r0, w)
      return false
    }
    this.idle = 0
    this.hand = { cells: [], seeds: [], x: w[0], y: w[1], sweep: true, was: new Set(b) }
    this.lift(hit)
    return true
  }
  private refuse(c: number, r: number, w: Pt) {
    const v = this.get(c, r)
    const kind = v === CONC ? 'concrete' : v === WOOD ? 'wood' : 'stuck'
    this.shake.set(this.i(lim(c, L0, R0), lim(r, B0, T0)), 1)
    this.rings.push({ x: w[0], y: w[1], t: 0, kind: kind === 'stuck' ? 'full' : 'broken', size: 0.7 })
    this.hooks.hard(kind, this.pan(c))
  }
  private lift(c: Cell) {
    const i = this.i(...c)
    this.hand!.cells.push(c)
    this.hand!.seeds.push(this.seed[i])
    this.set(...c, HOLE)
    this.loose.delete(i)
    this.young.delete(i)
    this.hooks.grab(this.pan(c[0]))
  }
  move(px: number, py: number) {
    const h = this.hand
    if (!h) return
    this.idle = 0
    const w = this.world(px, py)
    h.x = w[0]
    h.y = w[1]
    const c: Cell = [Math.floor(w[0]), Math.floor(w[1])]
    if (h.was.has(this.i(...c)) && this.empty(...c)) h.sweep = false
    // still over the wall: the arm sweeps up to three
    if (h.sweep && h.cells.length < 3 && this.rests().length > h.cells.length && this.can(...c) === 'yes') this.lift(c)
  }
  /** Where the first armful of the hand would go if it were let go now. */
  target(): Cell | null {
    const h = this.hand
    if (!h) return null
    let best: Cell | null = null
    let near = 1e9
    for (const c of this.rests()) {
      const d = Math.hypot(c[0] + 0.5 - h.x, (c[1] + 0.5 - h.y) * (h.y > c[1] ? 0.45 : 1))
      if (d < near) (near = d), (best = c)
    }
    return best
  }
  up() {
    const h = this.hand
    if (!h) return
    const front = h.x > this.at[0] + 0.5
    h.cells.forEach((_, n) => {
      const to = this.target()
      if (to) this.send(h.seeds[n], [h.x + (n % 2 ? 0.25 : -0.2) * n, h.y + n * 0.12], to, n * 60)
      else this.set(...h.cells[n], SPUD)
    })
    this.hand = null
    this.moves++
    this.hooks.moved(front)
  }
  drop() {
    // the finger left the screen: everything goes back where it was
    const h = this.hand
    if (!h) return
    h.cells.forEach((c, n) => this.send(h.seeds[n], [h.x, h.y], c, 0))
    this.hand = null
  }
  /** It was only a tap: the armful is still where it was. */
  untap() {
    const h = this.hand
    if (!h) return
    h.cells.forEach((c, n) => (this.set(...c, SPUD), (this.seed[this.i(...c)] = h.seeds[n])))
    this.hand = null
  }
  private send(seed: number, from: Pt, cell: Cell, wait: number) {
    this.set(...cell, DUE)
    const to: Pt = [cell[0] + 0.5, cell[1] + 0.5]
    this.fly.push({ n: 1, from, to, cell, t: -wait / 1000, dur: this.calm ? 0.01 : lim(0.16 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.075, 0.18, 0.5), seed })
  }
  /** One armful from the front to as far behind as it goes. A tap, or the space bar. */
  pass(c = this.aimed()): boolean {
    if (!c || this.busy() || this.phase === 'knock' || this.hand || this.can(...c) !== 'yes') return false
    this.idle = 0
    const seed = this.seed[this.i(...c)]
    this.set(...c, HOLE)
    let best: Cell | null = null
    let far = 1e9
    for (const q of this.rests()) {
      if (q[0] === c[0] && q[1] === c[1]) continue
      if (q[0] > this.at[0] && q[1] >= this.at[1]) continue
      const s = this.phase === 'up' ? q[1] * 2 + q[0] : q[0] + q[1] * 0.1
      if (s < far) (far = s), (best = q)
    }
    if (!best) return this.set(...c, SPUD), false
    this.loose.delete(this.i(...c))
    this.young.delete(this.i(...c))
    this.hooks.grab(this.pan(c[0]))
    this.send(seed, [c[0] + 0.5, c[1] + 0.5], best, 0)
    this.pick = null
    this.moves++
    this.hooks.moved(false)
    return true
  }
  // ------------------------------------------------ knocking
  rap(w?: Pt) {
    if (this.phase !== 'knock') return
    this.idle = 0
    const p = w ?? [this.at[0] + 1.35, this.at[1] + 1.3]
    this.rings.push({ x: lim(p[0], this.at[0] - 1.6, this.at[0] + 2.4), y: lim(p[1], this.at[1], this.at[1] + 2.4), t: 0, kind: 'full', size: 1 })
    this.pose.hand = [this.pose.dir * 0.95, -1.25]
    this.hooks.knock(++this.knocks)
  }
  /** The answer, from the other side. */
  answer(n: number) {
    const [x, y] = this.far()
    this.rings.push({ x, y, t: 0, kind: 'double', size: 1.5 })
    this.glow = Math.max(this.glow, 0.25 + n * 0.05)
    this.puff(x, y, 7)
  }
  far(): Pt { return [this.at[0] + 2.4, this.at[1] + 3.6] }
  goUp() { this.phase = 'up'; this.pick = null }
  private puff(x: number, y: number, n: number) {
    if (this.calm) return
    for (let i = 0; i < n; i++) this.dust.push({ x: x + (Math.random() - 0.5) * 0.7, y: y + (Math.random() - 0.5) * 0.4, vx: (Math.random() - 0.5) * 0.8, vy: Math.random() * 0.7, t: 0 })
  }

  // ------------------------------------------------ what the potatoes do on their own
  /** One of them swells into the nearest hollow. */
  bud(near?: Cell) {
    const b = this.bubble()
    if (b.size + (this.hand?.cells.length ?? 0) <= MIN || this.buds.length) return false
    const spots = this.rests(b).filter(([c]) => c > this.at[0] - 4)
    const goal = near ?? [this.at[0] + 1, this.at[1]]
    spots.sort((p, q) => Math.hypot(p[0] - goal[0], p[1] - goal[1]) - Math.hypot(q[0] - goal[0], q[1] - goal[1]))
    const cell = spots[0]
    if (!cell) return false
    const from = ([[1, 0], [0, -1], [-1, 0]] as Pt[]).find(([dc, dr]) => this.get(cell[0] + dc, cell[1] + dr) === SPUD) ?? [0, -1]
    this.buds.push({ cell, from, k: 0 })
    this.hooks.bud(this.pan(cell[0]), false)
    return true
  }
  /** A hollow left behind and shut off comes along: the potatoes over there settle, and the ones here give. */
  private gather() {
    if (this.hand || this.fly.length) return
    const b = this.bubble()
    for (let c = -3; c < this.at[0] - 1; c++) for (let r = 0; r <= 9; r++) {
      if (!this.empty(c, r) || b.has(this.i(c, r))) continue
      let best: Cell | null = null
      let near = 1e9
      for (const i of b) for (const [dc, dr] of [[-1, 0], [0, 1]]) {
        const [x, y] = this.cell(i)
        const q: Cell = [x + dc, y + dr]
        if (this.get(...q) !== SPUD || (q[1] > this.roof() && !this.loose.has(this.i(...q))) || q[0] > this.at[0] || q[0] < -3) continue
        const d = Math.hypot(q[0] - c, q[1] - r)
        if (d < near) (near = d), (best = q)
      }
      if (!best) return
      const s = this.seed[this.i(...best)]
      this.set(...best, HOLE)
      this.loose.delete(this.i(...best))
      this.send(s, [best[0] + 0.5, best[1] + 0.5], [c, r], 0)
      return
    }
  }
  private settle() {
    for (const i of [...this.loose].sort((a, b) => a - b)) {
      const [c, r] = this.cell(i)
      if (this.get(c, r) !== SPUD || !this.empty(c, r - 1) || this.mine(c, r - 1)) continue
      let to = r - 1
      while (this.empty(c, to - 1) && !this.mine(c, to - 1)) to--
      this.loose.delete(i)
      this.set(c, r, HOLE)
      this.send(this.seed[i], [c + 0.5, r + 0.5], [c, to], 0)
    }
  }
  // ------------------------------------------------ the feet
  private stand(c: number, r: number) { return this.empty(c, r) && this.empty(c, r + 1) && ![HOLE, DUE].includes(this.get(c, r - 1)) }
  private walkOn() {
    if (this.path.length || this.hand || this.busy() || this.phase === 'knock') return
    const seen = new Map<number, number>([[this.i(...this.at), -1]])
    const q: Cell[] = [this.at]
    const worth = ([c, r]: Cell) => (this.phase === 'up' ? r * 2.2 + c * 0.15 : c - r * 0.1)
    let best = this.at
    for (let n = 0; n < q.length; n++) {
      const [c, r] = q[n]
      if (worth(q[n]) > worth(best) + 0.01) best = q[n]
      for (const d of [1, -1]) {
        let to: Cell | null = null
        if (this.stand(c + d, r)) to = [c + d, r]
        else if (this.stand(c + d, r + 1) && this.empty(c, r + 2)) to = [c + d, r + 1]
        else if (this.empty(c + d, r)) for (let y = r - 1; y >= 0; y--) if (this.stand(c + d, y)) { to = [c + d, y]; break }
        if (to && !seen.has(this.i(...to))) seen.set(this.i(...to), this.i(c, r)), q.push(to)
      }
    }
    if (best === this.at) return
    const way: Cell[] = []
    for (let i = this.i(...best); i !== -1; i = seen.get(i)!) way.unshift(this.cell(i))
    this.path = way.slice(1)
  }
  private arrive() {
    const [c, r] = this.at
    const see = (k: string, f: Parameters<Hooks['reach']>[0]) => { if (!this.found.has(k)) this.found.add(k), this.hooks.reach(f) }
    this.pick = null
    if (c >= 1) see('floor', 'floor')
    if (c >= AT.wall - 1) see('sill', 'sill')
    if (c >= AT.wall) see('wall', 'wall')
    if (c >= AT.tree) see('tree', 'tree')
    if (c >= AT.bike) see('bike', 'bike')
    if (this.old && Math.abs(c - this.old[0]) < 2) see('old', 'old')
    if (c >= AT.end && this.phase === 'dig') { this.phase = 'knock'; see('end', 'end') }
    if (this.phase === 'up') { this.glow = Math.max(this.glow, 0.3 + r * 0.16); if (r >= 3) this.phase = 'out', this.hooks.through(); else this.hooks.climb() }
  }
  /** Sit down against the tree. The lamp dips, one of them swells, and the wall is a step nearer. */
  rest(on: boolean) { this.phase = on ? 'rest' : 'dig'; this.idle = 0 }
  open() { this.burst = 0.001 }
  /** Straight to a place, for a page that is built again. */
  place(at: Cell, n: number, phase: Phase, found: string[]) {
    for (let c = -3; c < 0; c++) for (let r = 0; r < 3; r++) this.set(c, r, SPUD), this.loose.add(this.i(c, r))
    this.at = at
    this.pos = [at[0], at[1]]
    this.found = new Set(found)
    this.phase = phase
    for (let k = 0; k < n; k++) {
      const [c, r] = [at[0] + (k < 6 ? [0, -1, 1][Math.floor(k / 2)] : -2 - Math.floor((k - 6) / 2)), at[1] + (k % 2)]
      if (this.get(c, r) === SPUD) this.set(c, r, HOLE)
    }
    if (phase === 'up' && at[1] > 0) for (let c = at[0] - 3; c <= at[0]; c++) if (this.get(c, at[1] - 1) === HOLE) this.set(c, at[1] - 1, SPUD)
    this.look(1)
  }
  /** The hollow somebody left here last time, with what the potatoes have not had back yet. */
  leftover(c: number, n: number) {
    this.old = [lim(c, 1, AT.end - 1), 0]
    for (let k = 0; k < n; k++) {
      const q: Cell = [this.old[0] + (k >> 1), this.old[1] + (k & 1)]
      if (this.get(...q) === SPUD && q[0] !== AT.wall) this.set(...q, HOLE)
    }
  }

  step(dt: number, wait: boolean) {
    this.clock += dt
    // what is in the air
    for (const f of [...this.fly]) {
      f.t += dt
      if (f.t < f.dur) continue
      this.fly.splice(this.fly.indexOf(f), 1)
      this.set(...f.cell, SPUD)
      const i = this.i(...f.cell)
      this.seed[i] = f.seed
      this.loose.add(i)
      this.hooks.land(this.pan(f.cell[0]), 1)
      this.puff(f.to[0], f.cell[1], 3)
    }
    if (!this.hand && !this.fly.length) this.settle(), this.gather(), this.walkOn()
    // swelling
    for (const b of [...this.buds]) {
      if (this.get(...b.cell) !== HOLE || this.mine(...b.cell)) { this.buds.length = 0; break }
      b.k += dt / (this.calm ? 1.6 : 3.4)
      if (b.k >= 1) {
        const i = this.i(...b.cell)
        this.set(...b.cell, SPUD)
        this.loose.add(i)
        this.young.set(i, 1)
        this.seed[i] = (this.seed[i] + 37) % 900
        this.buds.length = 0
        this.pick = null
        this.hooks.bud(this.pan(b.cell[0]), true)
      }
    }
    if (!wait && this.phase !== 'rest' && this.phase !== 'out' && !this.hand && this.found.has('tree')) {
      this.idle += dt
      if (this.idle > 9) (this.idle = 0), this.bud()
    }
    // feet
    const next = this.path[0]
    const p = this.pose
    if (next) {
      const [dx, dy] = [next[0] - this.at[0], next[1] - this.at[1]]
      if (!this.empty(...next)) this.path = []
      else {
        const v = dt * (this.calm ? 40 : dy > 0 ? 1.7 : 2.3)
        p.dir = dx >= 0 ? 1 : -1
        p.go = 1
        p.walk += dt * 9
        const kx = lim(Math.abs(this.pos[0] - this.at[0]) + v)
        this.pos = [this.at[0] + dx * kx, dy > 0 ? this.at[1] + dy * ease(lim(kx * 2)) : this.at[1] + dy * ease(lim(kx * 2 - 1))]
        if (kx >= 1) {
          this.at = next
          this.pos = [next[0], next[1]]
          this.path.shift()
          this.hooks.step(next[0] < 1 ? 'wood' : next[0] <= AT.wall ? 'concrete' : 'dirt')
          this.arrive()
        }
      }
    } else p.go = Math.max(0, p.go - dt * 6)
    p.sit += ((this.phase === 'rest' ? 1 : 0) - p.sit) * Math.min(1, dt * (this.calm ? 40 : 5))
    const h = this.hand
    if (h) {
      const d: Pt = [h.x - this.pos[0] - 0.5, -(h.y - this.pos[1])]
      if (Math.abs(d[0]) > 0.25) p.dir = d[0] > 0 ? 1 : -1
      p.hand = d
      p.look = lim((d[1] + 1.4) * 0.35, -0.5, 0.45)
    } else {
      if (this.phase !== 'knock' || !this.rings.length) p.hand = null
      if (!next && this.phase !== 'rest') p.dir = 1
      const up = this.phase === 'up' || (this.phase === 'knock' && this.glow > 0)
      p.look += ((up ? -0.42 : this.phase === 'rest' ? 0.25 : 0) - p.look) * Math.min(1, dt * 4)
    }
    if (!h) this.look(this.calm ? 1 : 1 - Math.exp(-dt * 3.4))
    if (this.burst) this.burst = Math.min(1, this.burst + dt / (this.calm ? 0.3 : 1.1))
    for (const r of this.rings) r.t += dt * 1.25
    this.rings = this.rings.filter((r) => r.t < 1)
    for (const d of this.dust) (d.t += dt * 1.6), (d.x += d.vx * dt), (d.vy -= dt * 2.4), (d.y += d.vy * dt)
    this.dust = this.dust.filter((d) => d.t < 1)
    for (const [k, v] of this.shake) v <= dt * 3 ? this.shake.delete(k) : this.shake.set(k, v - dt * 3)
  }

  // ------------------------------------------------ drawing
  /** One armful: four potatoes, each a little out of place. */
  private heap(g: G, seed: number, x: number, y: number, k = 1, tight = 1) {
    const u = this.u
    for (let i = 0; i < 4; i++) {
      const n = seed * 7 + i * 13
      const ox = ((i % 2) - 0.5) * 0.5 * tight + (rnd(n) - 0.5) * 0.16
      const oy = ((i >> 1) - 0.5) * 0.48 * tight + (rnd(n + 1) - 0.5) * 0.16
      this.spuds.put(g, Math.floor(rnd(n + 2) * 99), x + ox * u * k, y + oy * u * k, u * k * (0.62 + rnd(n + 3) * 0.17), rnd(n + 4) * 6.28)
    }
  }
  private solid(g: G, kind: number, c: number, r: number) {
    const u = this.u
    const [x, y] = [this.x(c), this.y(r + 1)]
    if (kind === WOOD) {
      const flat = r === 3 || r === -1
      g.fillStyle = C.ply
      g.fillRect(x - 0.5, y - 0.5, u + 1, u + 1)
      g.save()
      g.beginPath()
      g.rect(x, y, u, u)
      g.clip()
      // the layers show where a sheet has been cut
      for (let i = 0; i < 7; i++) {
        g.fillStyle = i % 2 ? C.plyD : '#e8c793'
        flat ? g.fillRect(x, r === 3 ? y + u - (i + 1) * u * 0.05 : y + i * u * 0.05, u, u * 0.05) : g.fillRect(x + u - (i + 1) * u * 0.05, y, u * 0.05, u)
      }
      line(g, 'rgb(124 90 50 / 0.5)', 1.5, [x, y + u * 0.62], [x + u, y + u * (0.58 + rnd(c) * 0.1)])
      line(g, 'rgb(124 90 50 / 0.4)', 1.5, [x, y + u * 0.8], [x + u, y + u * 0.83])
      g.restore()
    } else {
      const d = kind === DIRT
      g.fillStyle = d ? C.dirt : C.conc
      g.fillRect(x - 0.5, y - 0.5, u + 1, u + 1)
      for (let i = 0; i < 9; i++) {
        const n = c * 77 + r * 13 + i
        oval(g, d ? (i % 2 ? '#7d5432' : '#523219') : i % 3 ? C.concD : C.concL, x + rnd(n) * u, y + rnd(n + 50) * u, u * (d ? 0.05 : 0.026) * (0.6 + rnd(n + 9)), u * (d ? 0.035 : 0.022))
      }
    }
  }
  /** Stones and dead roots, below the grass. */
  private under(g: G) {
    const u = this.u
    for (let c = Math.max(AT.wall + 1, Math.floor(this.cam.x - 9)); c < this.cam.x + 11; c++) for (let i = 0; i < 3; i++) {
      const n = c * 41 + i * 7
      const [x, y] = [this.x(c + rnd(n)), this.y(-0.35 - i * 0.9 - rnd(n + 1) * 0.6)]
      if (rnd(n + 2) > 0.55) {
        const a = u * (0.1 + rnd(n + 3) * 0.16)
        oval(g, '#43270f', x + 2, y + a * 0.2, a * 1.06, a * 0.7, rnd(n) - 0.5)
        oval(g, '#8a7460', x, y, a, a * 0.64, rnd(n) - 0.5)
        oval(g, '#a8937c', x - a * 0.25, y - a * 0.2, a * 0.5, a * 0.24, rnd(n) - 0.5)
      } else line(g, '#8b6844', u * 0.022, [x, y], [x + u * 0.14, y + u * 0.13], [x + u * 0.11, y + u * 0.32], [x + u * 0.24, y + u * 0.46])
    }
    // the roots of the tree go down as evenly as its branches go up
    const root = (x: number, y: number, a: number, len: number, w: number, k: number) => {
      const [ex, ey] = [x + Math.sin(a) * len, y + Math.cos(a) * len]
      line(g, '#3d2718', w, [this.x(x), this.y(-y)], [this.x(ex), this.y(-ey)])
      if (k) root(ex, ey, a - Math.PI / 6, len * 0.72, w * 0.6, k - 1), root(ex, ey, a + Math.PI / 6, len * 0.72, w * 0.6, k - 1)
    }
    for (const q of [-1, 0, 1]) root(AT.tree + 0.62 + q * 0.24, 0, q * 0.6, 0.55, u * 0.12, 2)
  }
  private edges(g: G) {
    const u = this.u
    // where concrete and earth meet the open air
    for (let c = Math.floor(this.cam.x - 9); c < this.cam.x + 11; c++) {
      if (c >= 1 && c <= AT.wall) {
        g.fillStyle = C.concL
        g.fillRect(this.x(c), this.y(c === AT.wall ? 1 : 0), u + 1, u * 0.07)
        g.fillStyle = C.concD
        g.fillRect(this.x(c), this.y(3) - u * 0.06, u + 1, u * 0.06)
      } else if (c > AT.wall) for (let i = 0; i < 5; i++) {
        const n = c * 9 + i
        if (rnd(n) < 0.3) continue
        const x = this.x(c + (i + 0.5) / 5)
        const h = u * (0.1 + rnd(n + 3) * 0.24)
        line(g, i % 2 ? C.grass : '#7c6636', u * 0.026, [x, this.y(0) + 1], [x + (rnd(n + 1) - 0.5) * u * 0.1, this.y(0) - h * 0.6], [x + (rnd(n + 1) - 0.5) * u * 0.3, this.y(0) - h])
      }
    }
  }
  draw(g: G) {
    const { u, W, H, dpr } = this
    const c0 = Math.floor(this.world(0, 0)[0]) - 1, c1 = Math.ceil(this.world(W, 0)[0]) + 1
    const r0 = Math.floor(this.world(0, H)[1]) - 1, r1 = Math.ceil(this.world(0, 0)[1]) + 1
    g.setTransform(1, 0, 0, 1, 0, 0)
    if (this.back) {
      const m = this.backPx
      const [ox, oy] = [((this.x(0) * dpr * 1) % m) - m, ((this.y(0) * dpr) % m) - m]
      g.save()
      g.translate(ox, oy)
      g.fillStyle = this.back
      g.fillRect(-m, -m, W * dpr + m * 3, H * dpr + m * 3)
      g.restore()
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    // the little plywood room, and what is painted on the inside of its wall
    const [rx, ry] = [this.x(-3), this.y(3)]
    if (rx + 3 * u > -20) {
      g.fillStyle = '#b98f58'
      g.fillRect(rx, ry, 3 * u, 3 * u)
      for (let i = 0; i < 3; i++) line(g, 'rgb(92 62 32 / 0.55)', 2, [rx + (i + 1) * u, ry], [rx + (i + 1) * u, ry + 3 * u])
      for (let i = 0; i < 12; i++) line(g, 'rgb(124 90 50 / 0.3)', 1.2, [rx + rnd(i) * 2 * u, ry + (i / 12) * 3 * u + 4], [rx + (2 + rnd(i + 5)) * u, ry + (i / 12) * 3 * u + 4 + rnd(i) * 5])
      for (let i = 0; i < 8; i++) oval(g, '#5e4122', rx + 8 + (i % 4) * u * 0.98, ry + (i < 4 ? 8 : 3 * u - 8), 2.4)
      // the rope, down from the mouth of the sack
      line(g, C.cord, u * 0.06, [rx + u * 0.45, ry], [rx + u * 0.45, this.y(0) - u * 0.4])
      line(g, C.juteD, u * 0.018, [rx + u * 0.45, ry], [rx + u * 0.45, this.y(0) - u * 0.4])
    }
    if (rx + 3 * u > -20) {
      // painted on it by the first people who came through
      const fs = Math.max(15, u * 0.17)
      g.font = `700 ${fs}px 'Sofia Sans', sans-serif`
      g.fillStyle = '#4a2810'
      g.textAlign = 'left'
      g.textBaseline = 'top'
      let row = ''
      let n = 0
      for (const w of [...this.sign.split(' '), '']) {
        if (w && g.measureText(row + w).width < u * 2.2) { row += w + ' '; continue }
        g.fillText(row, rx + u * 0.66, ry + u * 0.2 + n++ * fs * 1.14)
        row = w + ' '
      }
    }
    // the tree and the bicycle stand further in
    g.save()
    g.translate(this.x(AT.tree + 0.62), this.y(0))
    g.scale(u, u)
    tree(g)
    g.restore()
    g.save()
    g.translate(this.x(AT.bike + 0.7), this.y(0))
    g.scale(u * 0.98, u * 0.98)
    bicycle(g)
    g.restore()
    // the light from the other side
    const gl = this.phase === 'up' || this.phase === 'out' || this.glow > 0
    this.edges(g)
    // whoever is in here
    g.save()
    g.translate(this.x(this.pos[0] + 0.5), this.y(this.pos[1]))
    g.scale(u, u)
    oval(g, 'rgb(20 8 2 / 0.4)', 0, 0, 0.46, 0.07)
    person(g, this.pose)
    g.restore()
    // the potatoes this side of the cut
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const v = this.get(c, r)
      if (v === HOLE || v === DUE) continue
      if (v !== SPUD) { this.solid(g, v, c, r); continue }
      const inside = c >= L0 && c <= R0 && r >= B0 && r <= T0
      const i = inside ? this.i(c, r) : 0
      const q = inside ? this.shake.get(i) ?? 0 : 0
      const x = this.x(c + 0.5) + (this.calm ? 0 : Math.sin(q * 26) * q * u * 0.05)
      const seed = inside ? this.seed[i] : Math.abs(c * 57 + r * 131) % 900
      this.heap(g, seed, x, this.y(r + 0.5))
      if (inside && this.young.has(i)) shoots(g, x, this.y(r + 0.5), u, 1, seed)
    }
    // swelling: it pushes out of its neighbour, violet first
    for (const b of this.buds) {
      const k = this.calm ? (b.k > 0.5 ? 1 : 0.4) : ease(b.k)
      const [x, y] = [mix(b.cell[0] + 0.5 + b.from[0] * 0.62, b.cell[0] + 0.5, k), mix(b.cell[1] + 0.5 + b.from[1] * 0.62, b.cell[1] + 0.5, k)]
      const j = this.calm ? 0 : Math.sin(this.clock * 7) * 0.012
      this.heap(g, this.seed[this.i(...b.cell)] + 37, this.x(x + j), this.y(y), 0.24 + 0.76 * k, 0.6 + 0.4 * k)
      shoots(g, this.x(x), this.y(y), u * (0.5 + k * 0.5), lim(b.k * 3), b.cell[0])
    }
    for (const f of this.fly) {
      const k = ease(lim(f.t / f.dur))
      const [x, y] = [mix(f.from[0], f.to[0], k), mix(f.from[1], f.to[1], k * k) + Math.sin(k * Math.PI) * 0.22]
      this.heap(g, f.seed, this.x(x), this.y(y), 0.92, 1.06)
    }
    // the edges of the hollow, in shadow
    this.under(g)
    // light: yellow by the lamp, brown further off, and never quite dark
    const la = lampAt(this.pose)
    const [lx, ly] = [this.x(this.pos[0] + 0.5 + la[0]), this.y(this.pos[1]) + la[1] * u]
    const big = u * (W < 820 ? 5 : 6.2) * mix(0.62, 1, this.dim)
    const q = g.createRadialGradient(lx + this.pose.dir * u * 0.7, ly + u * 0.2, u * 0.5, lx + this.pose.dir * u * 0.7, ly + u * 0.2, big)
    const deep = mix(0.9, 0.8, this.dim)
    q.addColorStop(0, `rgb(36 19 10 / ${(0.32 * (1 - this.dim)).toFixed(3)})`)
    q.addColorStop(0.4, `rgb(40 20 8 / ${mix(0.5, 0.16, this.dim).toFixed(3)})`)
    q.addColorStop(1, `rgb(36 18 9 / ${deep.toFixed(3)})`)
    g.fillStyle = q
    g.fillRect(0, 0, W, H)
    g.globalCompositeOperation = 'lighter'
    const s = g.createRadialGradient(lx, ly, 0, lx + this.pose.dir * u * 0.8, ly + u * 0.1, u * 3)
    s.addColorStop(0, `rgb(255 196 104 / ${(0.2 * this.dim).toFixed(3)})`)
    s.addColorStop(1, 'rgb(255 190 80 / 0)')
    g.fillStyle = s
    g.fillRect(lx - u * 4, ly - u * 4, u * 8, u * 8)
    if (gl) {
      const [fx, fy] = this.phase === 'out' ? this.spot() : this.far()
      const [x, y] = [this.x(fx), this.y(fy)]
      const a = lim(this.glow)
      const rr = u * mix(2.2, 3.6, a)
      const w = g.createRadialGradient(x, y, 0, x, y, rr)
      w.addColorStop(0, `rgb(255 246 214 / ${(0.75 * a).toFixed(3)})`)
      w.addColorStop(1, 'rgb(255 236 180 / 0)')
      g.fillStyle = w
      g.fillRect(x - rr, y - rr, rr * 2, rr * 2)
    }
    g.globalCompositeOperation = 'source-over'
    for (const d of this.dust) oval(g, `rgb(240 205 140 / ${(0.8 * (1 - d.t)).toFixed(2)})`, this.x(d.x), this.y(d.y), u * 0.03 * (1 + d.t))
    // where it will fall
    const h = this.hand
    if (h) {
      const t = this.target()
      if (t) {
        g.strokeStyle = '#ffe9a8'
        g.lineWidth = 3
        g.setLineDash([9, 8])
        g.beginPath()
        g.roundRect(this.x(t[0]) + 4, this.y(t[1] + 1) + 4, u - 8, u - 8, u * 0.32)
        g.stroke()
        g.setLineDash([])
      }
      h.seeds.forEach((n, i) => this.heap(g, n, this.x(h.x + [0, 0.52, -0.5][i]), this.y(h.y + [0, 0.18, 0.2][i]), 0.96, 0.96))
    } else if (this.phase !== 'rest' && this.phase !== 'out' && this.phase !== 'knock') {
      const t = this.aimed()
      // the next one that is in the way catches the light
      if (t && (this.showPick || !this.path.length)) {
        const b = this.calm ? 0.8 : 0.62 + Math.sin(this.clock * 2.6) * 0.26
        g.strokeStyle = `rgb(255 240 190 / ${(this.showPick ? 1 : b).toFixed(2)})`
        g.lineWidth = this.showPick ? 4 : 3
        g.beginPath()
        g.roundRect(this.x(t[0]) + 3, this.y(t[1] + 1) + 3, u - 6, u - 6, u * 0.34)
        g.stroke()
      }
    }
    for (const r of this.rings) this.ring(g, r)
    if (this.burst) this.shovel(g)
  }
  private ring(g: G, r: { x: number; y: number; t: number; kind: string; size: number }) {
    const [x, y] = [this.x(r.x), this.y(r.y)]
    const k = this.calm ? 0.6 : ease(r.t)
    const R = this.u * (0.2 + k * 0.7) * r.size
    g.globalAlpha = this.calm ? (r.t < 0.8 ? 1 : 0) : 1 - r.t
    g.lineWidth = this.u * 0.055
    g.strokeStyle = r.kind === 'broken' ? '#dfe3d6' : r.kind === 'double' ? '#fff6d6' : '#ffd77a'
    g.setLineDash(r.kind === 'broken' ? [R * 0.6, R * 0.45] : [])
    g.lineCap = 'butt'
    for (let i = 0; i < (r.kind === 'double' ? 2 : 1); i++) {
      g.beginPath()
      g.arc(x, y, R * (1 - i * 0.36), 0, 7)
      g.stroke()
    }
    g.setLineDash([])
    g.globalAlpha = 1
  }
  /** Where the other team comes through. */
  private spot(): Pt { return [this.at[0] + 1.7, this.at[1] + 1.9] }
  private shovel(g: G) {
    const u = this.u
    const k = ease(this.burst)
    const [x, y] = this.spot().map((v, i) => (i ? this.y(v) : this.x(v)))
    g.save()
    g.translate(x, y)
    // a ragged gap full of the light of the storeroom
    g.fillStyle = '#fff3cf'
    g.beginPath()
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283
      const R = u * (0.2 + k * 1.15) * (0.82 + rnd(i + 3) * 0.36)
      g.lineTo(Math.cos(a) * R, Math.sin(a) * R)
    }
    g.fill()
    g.rotate(-0.72)
    g.translate((1 - k) * u * 1.6, 0)
    line(g, '#8a5a30', u * 0.11, [u * 0.1, 0], [u * 2.6, 0])
    shape(g, '#7d8a88', [-u * 0.62, 0, -u * 0.44, -u * 0.27, u * 0.12, -u * 0.25, u * 0.2, 0, u * 0.12, u * 0.25, -u * 0.44, u * 0.27])
    shape(g, '#aeb9b4', [-u * 0.62, 0, -u * 0.44, -u * 0.27, u * 0.12, -u * 0.25, u * 0.2, 0])
    // the glove of whoever has been digging this way
    oval(g, '#3f7f6a', u * 1.12, 0, u * 0.19, u * 0.15)
    for (let i = 0; i < 4; i++) oval(g, '#356d5b', u * (0.98 + i * 0.09), u * 0.1, u * 0.05, u * 0.075)
    g.restore()
  }
  /** For the button that the keyboard and the screen reader hold. */
  pickBox(): [number, number, number] | null {
    const t = this.aimed()
    return t && [this.x(t[0]), this.y(t[1] + 1), this.u]
  }
  sprout() { return this.buds[0] ?? null }
}
