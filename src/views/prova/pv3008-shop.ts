// SCP-3008, rebuilt: the shop itself. Departments of 10 m between walkways of 4 m, without end, built from the
// address of each one. What has a name (your room, the town, the pile, the way out) stays where the day put it;
// everything else changes places every night, because the number the shop is built from changes.
import * as THREE from 'three'
import { arrow, haloPaint, keep, model, paint, P, shadePaint, SIGN, signPaint, signs, type Kind, type RGB } from './pv3008-kit'

export const CH = 14
export const HALF = 2
export type Dept = 'salas' | 'quartos' | 'estantes' | 'roupeiros' | 'cozinhas' | 'luminarias' | 'estoque' | 'mesas' | 'plantas'
const DEPTS: Dept[] = ['salas', 'quartos', 'estantes', 'roupeiros', 'cozinhas', 'luminarias', 'estoque', 'mesas', 'plantas', 'estantes', 'estoque', 'salas']
export interface Piece { k: Kind; x: number; z: number; y: number; ry: number; c: RGB; x0: number; x1: number; z0: number; z1: number; gone?: boolean }
/** Something you put down, or a piece of a town's wall: it can be pushed in. */
export interface Block extends Piece {
  push: number // 0 where you left it, 1 falling
  nx: number // the way it is being pushed
  nz: number
  down: number // 0 standing, grows to 1 as it falls
  shake: number
  grip: number
  hits: number // how many are pushing right now
  town?: string // one of the walls of the town
  mesh?: THREE.Mesh
}
export interface Rect { x0: number; x1: number; z0: number; z1: number }
export interface Plan { seed: number; dept: Record<string, Dept | null>; clear: Rect[]; add: [Kind, number, number, number, RGB?, number?][]; boards: { id: string; x: number; y: number; z: number; ry: number; w?: number }[]; clocks?: [number, number, number, number, number][]; /** Heaps: made of many small things, solid as one. */ heaps?: Rect[] }

const rng = (a: number) => () => {
  a |= 0
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const SOFT: RGB[] = [P.coral, P.teal, P.sage, P.mustard, P.plum, P.rose, P.cream, P.bottle]
const PANEL: RGB[] = [P.rose, P.sage, P.cream, P.teal, [0.82, 0.6, 0.42], P.plum]
export const piece = (k: Kind, x: number, z: number, ry = 0, c: RGB = P.coral, y = 0): Piece => {
  const m = model(k)
  const side = Math.abs(Math.sin(ry)) > 0.7
  const w = (side ? m.d : m.w) / 2
  const d = (side ? m.w : m.d) / 2
  return { k, x, z, y, ry, c, x0: x - w, x1: x + w, z0: z - d, z1: z + d }
}
export const solid = (p: Piece) => model(p.k).solid !== false && !p.gone && p.y < 1.4
const Q = Math.PI / 2

/** Furnishes one department. Local metres, 0 to 10. */
function furnish(d: Dept, R: () => number, put: (k: Kind, x: number, z: number, ry?: number, c?: RGB) => void) {
  const one = <A>(a: A[]) => a[Math.floor(R() * a.length)]
  if (d === 'salas' || d === 'quartos') {
    // four rooms back to back, each one open to the walkways
    const wall = one(PANEL)
    for (let i = 0; i < 8; i++) {
      put('divisa', 5, 1.5 + i, Q, wall)
      if (i !== 3 && i !== 4) put('divisa', 1.5 + i, 5, 0, wall)
    }
    for (const [sx, sz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const X = (v: number) => (sx ? 10 - v : v)
      const Z = (v: number) => (sz ? 10 - v : v)
      const face = sz ? 0 : Math.PI
      if (R() < 0.08) continue
      if (d === 'salas') {
        put('tapete', X(2.5), Z(2.4), 0, one(SOFT))
        put('sofa', X(2.6), Z(4.1), face, one(SOFT))
        if (R() < 0.75) put('mesa', X(2.5), Z(2.5), 0)
        put(R() < 0.6 ? 'poltrona' : 'comoda', X(0.9), Z(2.6), sx ? -Q : Q, one(SOFT))
        put('luminaria', X(4.2), Z(4.1))
        if (R() < 0.6) put('planta', X(0.8), Z(4.2))
      } else {
        put('cama', X(2.4), Z(3.6), face, one(SOFT))
        put('criado', X(3.6), Z(4.3), face)
        put('luminaria', X(4.3), Z(3.2))
        put(R() < 0.5 ? 'comoda' : 'roupeiro', X(0.8), Z(4.2), face, one(SOFT))
        if (R() < 0.6) put('tapete', X(2.4), Z(1.7), 0, one(SOFT))
      }
    }
  }
  if (d === 'estantes') {
    const k: Kind = R() < 0.5 ? 'estante' : 'estante2'
    for (const x of [0.4, 3.4, 6.6, 9.6]) {
      const gap = 1 + Math.floor(R() * 6)
      for (let i = 0; i < 8; i++) if (i !== gap) put(R() < 0.85 ? k : 'estante2', x, 0.65 + i * 1.25, x < 5 ? -Q : Q)
    }
    put('poltrona', 5, 2 + R() * 6, R() < 0.5 ? 0 : Math.PI, one(SOFT))
  }
  if (d === 'roupeiros') for (const z of [0.6, 4.3, 5.7, 9.4]) for (let i = 0; i < 7; i++) if (R() < 0.8 && !(i === 3 && z > 1 && z < 9)) put('roupeiro', 0.9 + i * 1.36, z, z < 1 || (z > 5 && z < 6) ? Math.PI : 0, one([P.cream, P.sage, P.plum, P.teal, P.cream, P.rose]))
  if (d === 'cozinhas') {
    const c = one([P.teal, P.cream, P.persimmon, P.sage])
    const c2 = one([P.plum, P.bottle, P.coral, P.cream])
    for (const x of [1.6, 4.3]) put('cozinha', x, 4.6, Math.PI, c)
    for (const x of [5.8, 8.4]) put('cozinha', x, 5.5, 0, c2)
    for (const z of [1.6, 8.3]) {
      const x = 2.6 + R() * 4.4
      put('mesa', x, z)
      for (const dx of [-0.45, 0.45]) {
        put('cadeira', x + dx, z - 0.75, 0, c)
        put('cadeira', x + dx, z + 0.75, Math.PI, c)
      }
      put('pendente', x, z, 0, one(SOFT))
    }
    put('planta', 9.4, 1)
  }
  if (d === 'luminarias') for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const x = 0.9 + i * 2.05
    const z = 0.9 + j * 2.05
    if (R() < 0.52) put('luminaria', x, z)
    else if (R() < 0.8) put('pendente', x, z, 0, one(SOFT))
    if (R() < 0.16) put('criado', x + 0.6, z)
  }
  if (d === 'estoque') {
    for (const x of [0.62, 5, 9.38]) for (const z of [1.5, 4.9, 8.4]) if (x !== 5 || R() < 0.7) put('torre', x, z, x < 5 ? -Q : Q)
    if (R() < 0.6) put('caixas', 3, 2 + R() * 6)
    if (R() < 0.5) put('carrinho', 7.2, 2 + R() * 6)
  }
  if (d === 'mesas') for (const x of [1.8, 5, 8.2]) for (const z of [1.5, 5, 8.5]) {
    if (R() < 0.12) continue
    const c = one(SOFT)
    put('mesa', x, z)
    put('cadeira', x - 0.4, z - 0.74, 0, c)
    put('cadeira', x + 0.4, z + 0.74, Math.PI, c)
    if (R() < 0.4) put('pendente', x, z, 0, c)
  }
  if (d === 'plantas') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = 1.1 + i * 2.6
    const z = 1.1 + j * 2.6
    put(R() < 0.72 ? 'planta' : 'criado', x, z)
    if (R() < 0.5) put('planta', x + 0.8, z + 0.5)
  }
}

export interface Look { x: number; z: number; yaw: number; wide: number }
const CELL = 0.5
export class Shop {
  plan!: Plan
  chunks = new Map<string, Piece[]>()
  loose: Block[] = []
  scene: THREE.Scene
  private kinds = new Map<Kind, THREE.InstancedMesh>()
  private shade: THREE.InstancedMesh
  private shade2: THREE.InstancedMesh
  private halo: THREE.Points
  private boards: THREE.InstancedMesh
  private clocks: THREE.InstancedMesh
  private clockTex: THREE.CanvasTexture
  private uvs: Record<string, [number, number, number, number]>
  private paints = new Map<string, THREE.ShaderMaterial>()
  private seen = ''
  private m = new THREE.Matrix4()
  private q = new THREE.Quaternion()
  private e = new THREE.Euler()
  private geos = new Map<Kind, THREE.BufferGeometry>()
  /** Extra halos: lamps lit by people, in world places. rgb is the strength. */
  glow: { x: number; y: number; z: number; r: number; c: RGB }[] = []
  arrows: THREE.InstancedMesh
  chalk: THREE.InstancedMesh

  constructor(scene: THREE.Scene, geoOf: (k: Kind) => THREE.BufferGeometry, names: Record<string, string>) {
    this.scene = scene
    this.geoOf = geoOf
    const main = paint([1, 1, 1])
    this.main = main
    const flat = keep(new THREE.PlaneGeometry(1, 1).rotateX(-Q))
    const inst = (g: THREE.BufferGeometry, mt: THREE.Material, n: number, order = 0) => {
      const o = new THREE.InstancedMesh(g, mt, n)
      o.count = 0
      o.frustumCulled = false
      o.renderOrder = order
      keep(o)
      scene.add(o)
      return o
    }
    this.inst = inst
    const sp = shadePaint()
    this.shade = inst(flat, sp, 1600, 1)
    this.shade2 = inst(flat, sp, 80, 1)
    const { tex, at } = signs(Object.entries(names).flatMap(([id, t]) => {
      const big = id.startsWith('!')
      const o = big ? { bg: P.cream, fg: P.persimmon } : id.startsWith('~') ? { bg: P.walnut, fg: P.cream } : { bg: P.bottle, fg: P.cream }
      return big || id.startsWith('~') ? [{ id, t, ...o }] : [{ id: `${id}<`, t, arrow: -1 as const, ...o }, { id: `${id}>`, t, arrow: 1 as const, ...o }]
    }))
    this.uvs = at
    const face = (n: number, k = 0) => {
      const g = keep(new THREE.PlaneGeometry(1, 1))
      const c = g.attributes.position.count
      g.setAttribute('aC', new THREE.Float32BufferAttribute(new Array(c * 3).fill(1), 3))
      g.setAttribute('aK', new THREE.Float32BufferAttribute(new Array(c).fill(k), 1))
      g.setAttribute('aUv', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4))
      return g
    }
    this.boards = inst(face(420), signPaint(tex), 420)
    const cv = document.createElement('canvas')
    cv.width = 256
    cv.height = 96
    this.clockTex = keep(new THREE.CanvasTexture(cv))
    const cg = face(200, 3)
    ;(cg.attributes.aUv.array as Float32Array).set(Array.from({ length: 200 }, () => [0, 0, 1, 1]).flat())
    this.clocks = inst(cg, signPaint(this.clockTex), 200)
    const hg = keep(new THREE.BufferGeometry())
    hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 160), 3))
    hg.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(4 * 160), 4))
    this.haloMat = haloPaint()
    this.halo = new THREE.Points(hg, this.haloMat)
    this.halo.frustumCulled = false
    this.halo.renderOrder = 9
    scene.add(this.halo)
    this.arrows = inst(arrow(P.persimmon), paint([1, 1, 1], { ao: 0 }), 24)
    this.chalk = inst(arrow([1, 0.98, 0.92]), paint([1, 1, 1], { ao: 0 }), 40)
  }
  haloMat: THREE.ShaderMaterial
  main: THREE.ShaderMaterial
  private geoOf: (k: Kind) => THREE.BufferGeometry
  private inst: (g: THREE.BufferGeometry, mt: THREE.Material, n: number, order?: number) => THREE.InstancedMesh

  geo(k: Kind) {
    let g = this.geos.get(k)
    if (!g) this.geos.set(k, (g = this.geoOf(k)))
    return g
  }
  tinted(c: RGB, o: Parameters<typeof paint>[1] = {}) {
    const id = c.map((v) => v.toFixed(3)).join() + JSON.stringify(o)
    let m = this.paints.get(id)
    if (!m) this.paints.set(id, (m = paint(c, o)))
    return m
  }
  /** Everything moves: a new day, or a turn too many while nobody was looking. Placed furniture stays if asked. */
  build(plan: Plan, keepLoose = false) {
    this.plan = plan
    this.chunks.clear()
    this.seen = ''
    if (!keepLoose) [...this.loose].forEach((b) => this.drop(b))
  }
  chunk(i: number, j: number): Piece[] {
    const id = `${i},${j}`
    let list = this.chunks.get(id)
    if (list) return list
    list = []
    const { plan } = this
    const R = rng(plan.seed * 7919 + i * 73856093 + j * 19349663)
    const ox = i * CH + HALF
    const oz = j * CH + HALF
    const hit = (p: Piece) => plan.clear.some((r) => p.x1 > r.x0 && p.x0 < r.x1 && p.z1 > r.z0 && p.z0 < r.z1)
    const d = plan.dept[id] === undefined ? DEPTS[Math.floor(R() * DEPTS.length)] : plan.dept[id]
    if (d) furnish(d, R, (k, x, z, ry = 0, c = SOFT[Math.floor(R() * SOFT.length)]) => {
      const p = piece(k, ox + x, oz + z, ry, c)
      if (!hit(p)) list!.push(p)
    })
    // pillars where the walkways meet
    if ((i + j) % 2 === 0) {
      const p = piece('coluna', i * CH + 2.35, j * CH + 2.35)
      if (!hit(p) && !list.some((q) => solid(q) && q.x1 > p.x0 && q.x0 < p.x1 && q.z1 > p.z0 && q.z0 < p.z1)) list.push(p)
    }
    for (const [k, x, z, ry, c, y] of plan.add) if (Math.floor(x / CH) === i && Math.floor(z / CH) === j) list.push(piece(k, x, z, ry, c, y ?? 0))
    this.chunks.set(id, list)
    return list
  }
  dept(i: number, j: number): Dept | null {
    const id = `${i},${j}`
    return this.plan.dept[id] === undefined ? DEPTS[Math.floor(rng(this.plan.seed * 7919 + i * 73856093 + j * 19349663)() * DEPTS.length)] : this.plan.dept[id]
  }
  *near(x: number, z: number, r: number): Generator<Piece> {
    for (let i = Math.floor((x - r - 2) / CH); i <= Math.floor((x + r + 2) / CH); i++) for (let j = Math.floor((z - r - 2) / CH); j <= Math.floor((z + r + 2) / CH); j++) for (const p of this.chunk(i, j)) if (!p.gone && p.x1 > x - r && p.x0 < x + r && p.z1 > z - r && p.z0 < z + r) yield p
  }
  // ---- things that can be moved
  add(p: Piece, o: Partial<Block> = {}): Block {
    const b: Block = { ...p, push: 0, nx: 0, nz: 1, down: 0, shake: 0, grip: model(p.k).grip ?? 1, hits: 0, ...o }
    b.mesh = new THREE.Mesh(this.geo(b.k), this.tinted(b.c))
    this.scene.add(b.mesh)
    this.loose.push(b)
    return b
  }
  drop(b: Block) {
    b.mesh?.removeFromParent()
    this.loose = this.loose.filter((q) => q !== b)
  }
  take(p: Piece) {
    p.gone = true
    this.seen = ''
  }
  /** Where a pushed piece really is, once it has slid. */
  reach = 100 // metres of shop that are drawn
  slid(b: Block): Rect {
    const s = b.push * 0.55
    return { x0: b.x0 + b.nx * s, x1: b.x1 + b.nx * s, z0: b.z0 + b.nz * s, z1: b.z1 + b.nz * s }
  }
  /** Pushes a round body out of the furniture. Returns a loose piece it is leaning on, if any. */
  collide(o: { x: number; z: number }, r: number, skip?: Block): Block | null {
    let on: Block | null = null
    const out = (q: Rect) => {
      const nx = Math.max(q.x0, Math.min(o.x, q.x1))
      const nz = Math.max(q.z0, Math.min(o.z, q.z1))
      const dx = o.x - nx
      const dz = o.z - nz
      const d = Math.hypot(dx, dz)
      if (d >= r) return false
      if (d > 1e-4) {
        o.x = nx + (dx / d) * r
        o.z = nz + (dz / d) * r
      } else {
        const g = [o.x - q.x0, q.x1 - o.x, o.z - q.z0, q.z1 - o.z]
        const i = g.indexOf(Math.min(...g))
        if (i === 0) o.x = q.x0 - r
        else if (i === 1) o.x = q.x1 + r
        else if (i === 2) o.z = q.z0 - r
        else o.z = q.z1 + r
      }
      return true
    }
    for (const p of this.near(o.x, o.z, r)) if (solid(p)) out(p)
    this.plan.heaps?.forEach(out)
    for (const b of this.loose) if (b !== skip && b.down < 0.5 && model(b.k).solid !== false && out(this.slid(b))) on = b
    return on
  }
  /** True where a person of that size overlaps nothing. */
  clear(x: number, z: number, r: number) {
    for (const q of this.on(x, z, r - 0.02)) return void q, false
    return true
  }
  /** Everything solid that a person of that size would be touching there. Each thing by itself: two that push from
   *  opposite sides do not cancel out. */
  *on(x: number, z: number, r: number): Generator<Rect> {
    const hit = (q: Rect) => {
      const dx = x - Math.max(q.x0, Math.min(x, q.x1))
      const dz = z - Math.max(q.z0, Math.min(z, q.z1))
      return dx * dx + dz * dz < r * r
    }
    for (const p of this.near(x, z, r)) if (solid(p) && hit(p)) yield p
    for (const p of this.plan.heaps ?? []) if (hit(p)) yield p
    for (const b of this.loose) if (b.down < 0.5 && model(b.k).solid !== false) { const q = this.slid(b); if (hit(q)) yield q }
  }
  free(q: Rect): boolean {
    for (const p of this.near((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, Math.max(q.x1 - q.x0, q.z1 - q.z0) / 2)) if (solid(p) && p.x1 > q.x0 + 0.04 && p.x0 < q.x1 - 0.04 && p.z1 > q.z0 + 0.04 && p.z0 < q.z1 - 0.04) return false
    if (this.plan.heaps?.some((p) => p.x1 > q.x0 && p.x0 < q.x1 && p.z1 > q.z0 && p.z0 < q.z1)) return false
    return !this.loose.some((p) => p.down < 0.5 && p.x1 > q.x0 + 0.04 && p.x0 < q.x1 - 0.04 && p.z1 > q.z0 + 0.04 && p.z0 < q.z1 - 0.04)
  }

  // ---- finding the way: distance from a place to everywhere around it
  field(tx: number, tz: number, span: number, cell = CELL, r = 0.32): Field {
    const n = Math.ceil(span / cell)
    const ox = Math.floor(tx / cell) * cell - (n * cell) / 2
    const oz = Math.floor(tz / cell) * cell - (n * cell) / 2
    const cost = new Uint8Array(n * n).fill(1)
    const who = new Int16Array(n * n).fill(-1)
    const mark = (q: Rect, c: number, id = -1) => {
      const a = Math.max(0, Math.ceil((q.x0 - r - ox) / cell - 0.5))
      const b = Math.min(n - 1, Math.floor((q.x1 + r - ox) / cell - 0.5))
      const e = Math.max(0, Math.ceil((q.z0 - r - oz) / cell - 0.5))
      const f = Math.min(n - 1, Math.floor((q.z1 + r - oz) / cell - 0.5))
      for (let j = e; j <= f; j++) for (let i = a; i <= b; i++) {
        const k = j * n + i
        if (cost[k] < c) cost[k] = c
        if (id >= 0) who[k] = id
      }
    }
    for (const p of this.near(tx, tz, span / 2)) if (solid(p)) mark(p, 255)
    this.plan.heaps?.forEach((p) => mark(p, 255))
    this.loose.forEach((b, i) => b.down < 0.5 && model(b.k).solid !== false && mark(b, b.town ? 60 : Math.round(20 + b.grip * 8), i))
    const d = new Uint16Array(n * n).fill(65535)
    const B: number[][] = Array.from({ length: 256 }, () => [])
    const s = Math.floor((tz - oz) / cell) * n + Math.floor((tx - ox) / cell)
    d[s] = 0
    B[0].push(s)
    let left = 1
    for (let v = 0; left > 0 && v < 60000; v++) {
      const b = B[v & 255]
      while (b.length) {
        const k = b.pop()!
        left--
        if (d[k] !== v) continue
        const i = k % n
        const j = (k / n) | 0
        for (let e = 0; e < 8; e++) {
          const a = i + DX[e]
          const c = j + DZ[e]
          if (a < 0 || c < 0 || a >= n || c >= n) continue
          const t = c * n + a
          if (cost[t] === 255 || (e > 3 && (cost[j * n + a] === 255 || cost[c * n + i] === 255))) continue
          const w = v + (e > 3 ? 3 : 2) + (cost[t] - 1) * 2
          if (w < d[t]) {
            d[t] = w
            B[w & 255].push(t)
            left++
          }
        }
      }
    }
    return { n, ox, oz, cell, d, cost, who }
  }
  /** Corners to walk through, from one place to the other. Placed furniture counts as open, at a price. */
  route(ax: number, az: number, bx: number, bz: number): [number, number][] {
    const far = Math.hypot(bx - ax, bz - az)
    const cell = far < 30 ? 0.5 : 0.75
    const f = this.field(bx, bz, far * 2 + 16, cell, 0.36)
    let i = Math.floor((ax - f.ox) / cell)
    let j = Math.floor((az - f.oz) / cell)
    const P2: [number, number][] = [[ax, az]]
    for (let n = 0; n < 400; n++) {
      const k = j * f.n + i
      if (f.d[k] === 0) break
      let best = f.d[k] === 65535 ? 65536 : f.d[k]
      let e = -1
      for (let q = 0; q < 8; q++) {
        const a = i + DX[q]
        const c = j + DZ[q]
        if (a < 0 || c < 0 || a >= f.n || c >= f.n) continue
        if (q > 3 && (f.cost[j * f.n + a] === 255 || f.cost[c * f.n + i] === 255)) continue
        if (f.d[c * f.n + a] < best) {
          best = f.d[c * f.n + a]
          e = q
        }
      }
      if (e < 0) break
      i += DX[e]
      j += DZ[e]
      P2.push([f.ox + (i + 0.5) * cell, f.oz + (j + 0.5) * cell])
    }
    P2.push([bx, bz])
    // pull the string tight
    const see = (a: [number, number], b: [number, number]) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      for (let t = 0; t <= l; t += cell * 0.4) {
        const x = Math.floor((a[0] + ((b[0] - a[0]) * t) / (l || 1) - f.ox) / cell)
        const z = Math.floor((a[1] + ((b[1] - a[1]) * t) / (l || 1) - f.oz) / cell)
        if ((f.cost[z * f.n + x] ?? 255) > 1) return false
      }
      return true
    }
    const o: [number, number][] = [P2[0]]
    let a = 0
    while (a < P2.length - 1) {
      let b = Math.min(P2.length - 1, a + 60)
      while (b > a + 1 && !see(P2[a], P2[b])) b--
      o.push(P2[b])
      a = b
    }
    return o
  }

  // ---- drawing
  clock(t: string, warn: boolean) {
    const cv = this.clockTex.image as HTMLCanvasElement
    const g = cv.getContext('2d')!
    g.fillStyle = '#1c2526'
    g.fillRect(0, 0, 256, 96)
    g.fillStyle = warn ? '#ff8a5c' : '#f8e7c4'
    g.font = "800 78px Archivo, sans-serif"
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(t, 128, 53)
    this.clockTex.needsUpdate = true
  }
  private put(o: THREE.InstancedMesh, n: number, x: number, y: number, z: number, ry: number, sx = 1, sy = 1, sz = 1) {
    this.m.compose(V.set(x, y, z), this.q.setFromEuler(this.e.set(0, ry, 0)), S.set(sx, sy, sz))
    o.setMatrixAt(n, this.m)
  }
  /** Lists what the camera may see. Only does the work when that changed. */
  look(c: Look) {
    const id = `${Math.round(c.x / 2)},${Math.round(c.z / 2)},${Math.round(c.yaw * 6)},${this.loose.length}`
    if (id !== this.seen) {
      this.seen = id
      const count = new Map<Kind, number>()
      let sh = 0
      let bn = 0
      let cn = 0
      const fx = -Math.sin(c.yaw)
      const fz = -Math.cos(c.yaw)
      const ci = Math.floor(c.x / CH)
      const cj = Math.floor(c.z / CH)
      const uv = this.boards.geometry.attributes.aUv as THREE.InstancedBufferAttribute
      const sign = (name: string, x: number, y: number, z: number, ry: number, w = 3, h = w * SIGN) => {
        const a = this.uvs[name]
        if (!a || bn >= 420) return
        this.put(this.boards, bn, x, y, z, ry, w, h)
        uv.setXYZW(bn++, a[0], a[1], a[2], a[3])
      }
      for (let i = ci - 7; i <= ci + 7; i++) for (let j = cj - 7; j <= cj + 7; j++) {
        const dx = (i + 0.5) * CH - c.x
        const dz = (j + 0.5) * CH - c.z
        const l = Math.hypot(dx, dz)
        if (l > this.reach || (l > 16 && dx * fx + dz * fz < Math.cos(c.wide) * l - 11)) continue
        for (const p of this.chunk(i, j)) {
          if (p.gone) continue
          let o = this.kinds.get(p.k)
          if (!o) {
            o = this.inst(this.geo(p.k), this.main, p.k === 'divisa' ? 1500 : 700)
            o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array((p.k === 'divisa' ? 1500 : 700) * 3), 3)
            this.kinds.set(p.k, o)
          }
          const n = count.get(p.k) ?? 0
          if (n >= o.instanceMatrix.count) continue
          this.put(o, n, p.x, p.y, p.z, p.ry)
          o.instanceColor!.setXYZ(n, ...p.c)
          count.set(p.k, n + 1)
          if (l < 45 && sh < 1600 && p.k !== 'tapete' && p.k !== 'pendente' && p.y < 0.1) this.put(this.shade, sh++, (p.x0 + p.x1) / 2, 0.02, (p.z0 + p.z1) / 2, 0, p.x1 - p.x0 + 0.62, 1, p.z1 - p.z0 + 0.62)
        }
        // signs over the crossings
        const X = i * CH
        const Z = j * CH
        const tidy = !this.plan.boards.some((b) => Math.hypot(b.x - X, b.z - Z) < 7)
        if (tidy) {
          const nm = (a: number, b: number) => this.dept(a, b)
          const [ne, nw, se, sw] = [nm(i, j - 1), nm(i - 1, j - 1), nm(i, j), nm(i - 1, j)]
          if (ne) sign(`${ne}>`, X, 4.72, Z + 2.6, 0)
          if (nw) sign(`${nw}<`, X, 4.24, Z + 2.6, 0)
          if (sw) sign(`${sw}>`, X, 4.72, Z - 2.6, Math.PI)
          if (se) sign(`${se}<`, X, 4.24, Z - 2.6, Math.PI)
          if (se) sign(`${se}>`, X - 2.6, 4.72, Z, -Q)
          if (ne) sign(`${ne}<`, X - 2.6, 4.24, Z, -Q)
          if (nw) sign(`${nw}>`, X + 2.6, 4.72, Z, Q)
          if (sw) sign(`${sw}<`, X + 2.6, 4.24, Z, Q)
          if ((i + j) % 2 && cn < 196) for (const [ry, ax, az] of [[0, 0, 2.6], [Math.PI, 0, -2.6], [Q, 2.6, 0], [-Q, -2.6, 0]]) this.put(this.clocks, cn++, X + ax, 5.26, Z + az, ry, 1.4, 0.525)
        }
      }
      for (const [x, y, z, ry, w] of this.plan.clocks ?? []) if (cn < 200) this.put(this.clocks, cn++, x, y, z, ry, w, w * 0.375)
      for (const b of this.plan.boards) {
        const w = b.w ?? 3.4
        sign(b.id, b.x + Math.sin(b.ry) * 0.05, b.y, b.z + Math.cos(b.ry) * 0.05, b.ry, w)
        sign(b.id, b.x - Math.sin(b.ry) * 0.05, b.y, b.z - Math.cos(b.ry) * 0.05, b.ry + Math.PI, w)
      }
      for (const [k, o] of this.kinds) {
        o.count = count.get(k) ?? 0
        o.instanceMatrix.needsUpdate = true
        o.instanceColor!.needsUpdate = true
      }
      this.shade.count = sh
      this.boards.count = bn
      this.clocks.count = cn
      this.shade.instanceMatrix.needsUpdate = this.boards.instanceMatrix.needsUpdate = this.clocks.instanceMatrix.needsUpdate = uv.needsUpdate = true
    }
    // what moves
    let n = 0
    for (const b of this.loose) {
      const s = b.push * 0.55
      const m = b.mesh!
      const dn = b.down
      const f = dn * dn * (dn > 0.99 ? 1 : 1)
      m.position.set(b.x + b.nx * s + b.shake * b.nx * 0.05, b.y, b.z + b.nz * s + b.shake * b.nz * 0.05)
      // tips over the edge it is being pushed towards
      const tip = b.push * 0.13 + b.shake * 0.035 + f * (Q - 0.13 - 0.02)
      m.quaternion.setFromAxisAngle(V.set(b.nz, 0, -b.nx), tip).multiply(this.q.setFromEuler(this.e.set(0, b.ry, 0)))
      if (f > 0) m.position.y = Math.sin(tip) * 0.16
      if (n < 60) this.put(this.shade2, n++, m.position.x + b.nx * f, 0.021, m.position.z + b.nz * f, 0, b.x1 - b.x0 + 0.62 + Math.abs(b.nx) * f * 1.6, 1, b.z1 - b.z0 + 0.62 + Math.abs(b.nz) * f * 1.6)
    }
    this.moving = n
  }
  moving = 0
  /** A soft patch under somebody. Call between look() and flush(). */
  under(x: number, z: number, r: number) {
    if (this.moving < 80) this.put(this.shade2, this.moving++, x, 0.022, z, 0, r, 1, r)
  }
  flush() {
    this.shade2.count = this.moving
    this.shade2.instanceMatrix.needsUpdate = true
    const g = this.halo.geometry
    const p = g.attributes.position as THREE.BufferAttribute
    const c = g.attributes.aG as THREE.BufferAttribute
    const n = Math.min(160, this.glow.length)
    for (let i = 0; i < n; i++) {
      const q = this.glow[i]
      p.setXYZ(i, q.x, q.y, q.z)
      c.setXYZW(i, q.c[0], q.c[1], q.c[2], q.r)
    }
    g.setDrawRange(0, n)
    p.needsUpdate = c.needsUpdate = true
  }
}
const V = new THREE.Vector3()
const S = new THREE.Vector3()
const DX = [1, -1, 0, 0, 1, 1, -1, -1]
const DZ = [0, 0, 1, -1, 1, -1, 1, -1]
export interface Field { n: number; ox: number; oz: number; cell: number; d: Uint16Array; cost: Uint8Array; who: Int16Array }
