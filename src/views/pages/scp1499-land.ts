// SCP-1499, the other side: black rock under a sky the colour of bone, with no lamp and no sun anywhere. Everything that
// stands still is one mesh, so an old telephone draws it in a few calls. Measured in metres on a plan: x to the right, y
// ahead. The same numbers draw the doctor's paper and the little map in the newspaper (scp1499-art.ts).
import * as THREE from 'three'

export interface Eye { x: number; y: number; yaw: number; pitch: number }
export interface Box { x0: number; y0: number; x1: number; y1: number; /** too low to hide behind */ low?: boolean }
/** Every length of the plan that more than one file needs. */
export const PLAN = {
  room: [-6, 0, 4, 9], up: 3.6, stair: [-1.4, 9, 1.4, 19], street: [-11, 19, 11, 53], blades: [53, 54.9],
  pit: [57, 69], bridge: 2, yard: [69, 76], side: [7, 9.4, 76, 82], hall: [-17, 82, 17, 98], track: [98, 104],
  towers: [24, 31, 38, 45].flatMap((y) => [[-5, y], [5, y]]),
  cubes: [[-1, 27.5], [1.1, 34.5], [-1.1, 41.5], [1.2, 47.2], [-9.6, 29], [9.7, 36], [9.6, 25.5], [-9.7, 43]],
  boxes: [[-4.7, 1.5, 1.5], [-4.6, 4.3, 1.7], [-2.4, 1.2, 1.2], [2.7, 1.6, 1.5], [2.8, 5.9, 1.4], [-4.8, 7.3, 1.2]],
} as const
/** What can be told to the doctor. */
export type Tell = 'cubes' | 'towers' | 'dots' | 'two' | 'blades' | 'bridge' | 'pit' | 'great' | 'crowd'

const SKY = [0.815, 0.8, 0.655]
const SKYUP = [0.63, 0.655, 0.53]
const DENSE = 0.0168
/** Metres between the eyes and a tall thing right ahead: more on an upright phone, which sees less to the sides. */
const FACE = [1.7, 2.4]
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

/** Fog and grain, shared by everything that is drawn. */
export const FOG = `vec3 fogged(vec3 c, float d){ float f = 1. - exp(-pow(d*${DENSE}, 2.)); return mix(c, vec3(${SKY.join(',')}), f); }`

/** The feet: a floor upstairs, eighteen steps, and level ground after them. */
export function floorAt(x: number, y: number): number {
  if (y < 9) return PLAN.up
  if (y < 19 && Math.abs(x) < 1.6) return PLAN.up * (1 - (y - 9) / 10)
  return 0
}

class Rock {
  p: number[] = []
  c: number[] = []
  /** For each corner, the way to the four sides of its face: the edges are worn paler there. */
  e: number[] = []
  tri(a: number[], b: number[], c: number[], t: number, tint = 0, edge?: number[]) {
    this.p.push(...a, ...b, ...c)
    this.e.push(...(edge ?? [9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9]))
    // light with no source: tops are paler, and each side has a tone of its own
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = Math.hypot(n[0], n[1], n[2]) || 1
    const k = t * (0.66 + 0.74 * Math.max(0, n[1] / l) + 0.36 * (n[0] / l) + 0.2 * (n[2] / l) + 0.1 * (rnd(this.p.length) - 0.5))
    for (const q of [a, b, c]) {
      // paler where the haze comes in, high up; darkest near the ground
      const m = k * (0.86 + Math.min(0.5, Math.max(0, q[1]) * 0.012))
      this.c.push(m * (0.98 + tint), m * (1 + tint * 0.8), m * (0.86 + tint * 0.4))
    }
  }
  quad(a: number[], b: number[], c: number[], d: number[], t: number, tint = 0) { this.tri(a, b, c, t, tint); this.tri(a, c, d, t, tint) }
  /** The same with four worn edges. */
  face(a: number[], b: number[], c: number[], d: number[], t: number, tint = 0) {
    const far = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
    const [w0, w1, h] = [far(a, b), far(d, c), (far(a, d) + far(b, c)) / 2]
    const A = [0, w0, 0, h], B = [w0, 0, 0, h], C = [w1, 0, h, 0], D = [0, w1, h, 0]
    this.tri(a, b, c, t, tint, [...A, ...B, ...C]); this.tri(a, c, d, t, tint, [...A, ...C, ...D])
  }
  /** A block with a narrower or leaning top. Plan coordinates, then heights. */
  block(x: number, y: number, rx: number, ry: number, h0: number, h1: number, t: number, o: { tx?: number; ty?: number; dx?: number; dy?: number; a?: number; tint?: number } = {}) {
    const { tx = rx, ty = ry, dx = 0, dy = 0, a = 0, tint = 0 } = o
    const at = (sx: number, sy: number, h: number, ex: number, ey: number, ox: number, oy: number) => {
      const px = sx * ex, py = sy * ey
      return [x + ox + px * Math.cos(a) - py * Math.sin(a), h, -(y + oy + px * Math.sin(a) + py * Math.cos(a))]
    }
    const S: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    const lo = S.map(([i, j]) => at(i, j, h0, rx, ry, 0, 0))
    const hi = S.map(([i, j]) => at(i, j, h1, tx, ty, dx, dy))
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.face(lo[i], lo[j], hi[j], hi[i], t, tint) }
    this.face(hi[0], hi[1], hi[2], hi[3], t, tint)
    this.quad(lo[3], lo[2], lo[1], lo[0], t * 0.7, tint)
  }
  wall(x0: number, y0: number, x1: number, y1: number, h0: number, h1: number, t: number) { this.block((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, h0, h1, t) }
  spike(x: number, y: number, r: number, h0: number, h1: number, t: number, lean = 0) { this.block(x, y, r, r, h0, h1, t, { tx: r * 0.06, ty: r * 0.06, dx: lean, a: 0.6 }) }
  /** A tower in stages, each one off its axis, with ledges and thorns. */
  tower(x: number, y: number, r: number, H: number, seed: number, t = 0.13, h0 = 0) {
    const n = 4 + Math.floor(rnd(seed) * 3)
    let h = h0
    let q = r
    let [ox, oy] = [0, 0]
    for (let i = 0; i < n; i++) {
      const h2 = h + ((H - h0) * (i ? 1 : 1.25)) / (n + 0.25) * (0.86 + rnd(seed + i) * 0.28)
      const q2 = q * (0.76 + rnd(seed * 3 + i) * 0.14)
      const [dx, dy] = [(rnd(seed + i * 7) - 0.5) * r * 0.3, (rnd(seed + i * 11) - 0.5) * r * 0.3]
      this.block(x + ox, y + oy, q, q, h, h2, t * (0.9 + rnd(seed + i * 5) * 0.25), { tx: q2, ty: q2, dx, dy, a: (rnd(seed + i) - 0.5) * 0.14 })
      ox += dx; oy += dy
      if (i && i < n - 1) this.block(x + ox, y + oy, q2 * 1.34, q2 * 1.34, h2 - 0.35, h2 + 0.1, t * 1.25)
      for (let k = 0; k < 3; k++) {
        const a = rnd(seed + i * 13 + k) * 6.28
        if (i > 0) this.spike(x + ox + Math.cos(a) * q2 * 1.15, y + oy + Math.sin(a) * q2 * 1.15, q2 * 0.22, h2, h2 + q2 * (1.6 + rnd(k + i) * 1.6), t, Math.cos(a) * q2 * 0.4)
      }
      h = h2; q = q2
    }
    this.spike(x + ox, y + oy, q, h, h + q * 5, t)
  }
  mesh(mat: THREE.Material) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    g.setAttribute('tone', new THREE.Float32BufferAttribute(this.c, 3))
    g.setAttribute('edge', new THREE.Float32BufferAttribute(this.e, 4))
    return new THREE.Mesh(g, mat)
  }
}

export interface Land {
  readonly solids: Box[]
  readonly scene: THREE.Scene
  fit(w: number, h: number): void
  view(e: Eye): void
  chalk(at: { x: number; y: number; yaw: number } | null): void
  /** Where the long thing is: its head on x, or null while it is not there. `glow` 0..1. */
  long(x: number | null, glow: number): void
  draw(): void
  readonly draws: number
  hits(x: number, y: number, r: number): [number, number]
  /** Walking straight at something tall: how far to stay from it, so that the picture is never only its face. */
  room(x: number, y: number, yaw: number): [number, number]
  /** Nothing taller than a person between the two. */
  sees(ax: number, ay: number, bx: number, by: number): boolean
  aim(e: Eye, two: boolean): Tell | null
  slower(): boolean
  end(): void
}

export function makeLand(cv: HTMLCanvasElement): Land | null {
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' })
  } catch {
    return null
  }
  // every colour here is already the one on the screen
  gl.outputColorSpace = THREE.LinearSRGBColorSpace
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(72, 1, 0.08, 220)
  cam.rotation.order = 'YXZ'
  const solids: Box[] = []
  const trash: { dispose(): void }[] = []
  const keep = <A extends { dispose(): void }>(o: A) => (trash.push(o), o)

  const stone = keep(new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: 'attribute vec3 tone; attribute vec4 edge; varying vec4 vE; varying vec3 vT; varying vec3 vP; varying float vD; void main(){ vT = tone; vE = edge; vP = position; vec4 m = modelViewMatrix * vec4(position, 1.); vD = length(m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: `precision highp float; varying vec4 vE; varying vec3 vT; varying vec3 vP; varying float vD; ${FOG}
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
      float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y), mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ float g = n(vP * vec3(2.6, .55, 2.6)) * .6 + n(vP * vec3(9., 5., 9.)) * .4; float close = 1. - smoothstep(3., 11., vD); if (close > 0.) g += (n(vP * vec3(41., 23., 41.)) - .5) * .34 * close; float q = min(min(vE.x, vE.y), min(vE.z, vE.w)); float w = .022 + vD * .0022; float worn = (1. - smoothstep(w * .35, w, q)) * (.35 + .9 * g) * (1. - smoothstep(9., 34., vD)); vec3 c = vT * (.62 + .8 * g) * 1.12 + vec3(.15, .15, .124) * worn; gl_FragColor = vec4(fogged(c, vD), 1.); }`,
  }))

  // ---------------------------------------------------------------- what stands there
  const r = new Rock()
  const solid = (x0: number, y0: number, x1: number, y1: number, low = false) => void solids.push({ x0, y0, x1, y1, low })
  const wall = (x0: number, y0: number, x1: number, y1: number, h0: number, h1: number, t = 0.125, low = false) => { r.wall(x0, y0, x1, y1, h0, h1, t); solid(x0, y0, x1, y1, low) }
  /** A hollow cube: four thick sides, and one of them missing. */
  const cube = (x: number, y: number, s: number, h: number, open: number, tall = s) => {
    const q = s / 2, d = 0.13
    const side = [[-q, -q, q, -q + d], [q - d, -q, q, q], [-q, q - d, q, q], [-q, -q, -q + d, q]]
    side.forEach(([a, b, c, e], i) => i !== open && r.wall(x + a, y + b, x + c, y + e, h, h + tall, 0.19))
    r.wall(x - q, y - q, x + q, y + q, h + tall - d, h + tall, 0.21)
    r.wall(x - q + d, y - q + d, x + q - d, y + q - d, h + 0.01, h + 0.05, 0.05)
    solid(x - q, y - q, x + q, y + q, tall < 1.5)
  }
  const [ax, ay, bx, by] = PLAN.room
  const U = PLAN.up
  // the room upstairs, with the roof broken open
  r.wall(ax, ay, bx, by, U - 0.3, U, 0.17)
  wall(ax - 0.5, ay - 0.5, bx + 0.5, ay, 0, U + 4.2)
  // slits on the left, a wide gap on the right
  for (const [a, b] of [[0, 1.9], [2.5, 5.1], [5.7, 9]]) r.wall(ax - 0.5, a, ax, b, 0, U + 4.4, 0.125)
  r.wall(ax - 0.5, 0, ax, 9, 0, U + 0.9, 0.125); r.wall(ax - 0.5, 0, ax, 9, U + 3.4, U + 4.4, 0.125)
  solid(ax - 0.5, 0, ax, 9)
  r.wall(bx, 0, bx + 0.5, 3.2, 0, U + 4.6, 0.125); r.wall(bx, 5.4, bx + 0.5, 9, 0, U + 3.6, 0.125); r.wall(bx, 3.2, bx + 0.5, 5.4, 0, U + 1.1, 0.125)
  solid(bx, 0, bx + 0.5, 9)
  wall(ax - 0.5, 9, -1.4, 9.5, 0, U + 3.9); wall(1.4, 9, bx + 0.5, 9.5, 0, U + 3.9); r.wall(-1.4, 9, 1.4, 9.5, U + 2.7, U + 3.9, 0.125)
  for (let i = 0; i < 5; i++) r.block(-5 + i * 2.1, 3 + rnd(i) * 3, 0.28, 5.2, U + 3.6, U + 4, 0.12, { a: (rnd(i + 3) - 0.5) * 0.4 })
  for (const [x, y, s] of PLAN.boxes) cube(x, y, s, U, y > 5 ? 0 : 2, s)
  cube(-4.6, 4.2, 1.1, U + 1.7, 1)
  solids.pop()
  // eighteen steps
  for (let i = 0; i < 18; i++) r.wall(-1.4, 9 + (i * 10) / 18, 1.4, 9 + ((i + 1) * 10) / 18, 0, U - (i + 1) * 0.2 + 0.1, 0.17 + (i % 2) * 0.02)
  wall(-1.9, 9.5, -1.4, 19, 0, 7.4); wall(1.4, 9.5, 1.9, 19, 0, 7.4)
  r.wall(-1.9, 18.5, 1.9, 19, 3.4, 7.4, 0.125)
  // the front of that building, towards the street
  wall(-12, 18.4, -1.9, 19, 0, 8.6); wall(1.9, 18.4, 12, 19, 0, 7.8)
  for (let i = 0; i < 9; i++) r.tower(-11 + i * 2.75 + (rnd(i) - 0.5), 16 + rnd(i + 5) * 2, 0.9 + rnd(i) * 0.5, 13 + rnd(i * 3) * 13, i + 60, 0.12, 5)

  // ground, in strips so that the haze falls evenly
  const slab = (x0: number, y0: number, x1: number, y1: number, h: number, t: number, st = 6) => {
    for (let x = x0; x < x1 - 0.01; x += st) for (let y = y0; y < y1 - 0.01; y += st) { const [e, f] = [Math.min(x1, x + st), Math.min(y1, y + st)]; r.quad([x, h, -y], [e, h, -y], [e, h, -f], [x, h, -f], t) }
  }
  slab(-110, 19, 110, PLAN.pit[0], 0, 0.215)
  slab(-110, PLAN.pit[1], 110, PLAN.track[0], 0, 0.215)
  slab(-110, PLAN.track[1], 110, 190, 0, 0.2, 12)
  slab(-110, -60, 110, 19, -0.02, 0.2, 12)

  // the street of towers
  PLAN.towers.forEach(([x, y], i) => { r.tower(x, y, 1, 27 + rnd(i + 2) * 19, i + 1, 0.12); r.block(x, y, 1.25, 1.25, 0, 0.45, 0.16); solid(x - 1.1, y - 1.1, x + 1.1, y + 1.1) })
  PLAN.cubes.forEach(([x, y], i) => cube(x, y, 2, 0, [0, 1, 0, 3][i % 4], 2.05))
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const y = 21 + i * 4.6
    r.tower(s * (12.7 + rnd(i) * 0.6), y, 1.5 + rnd(i + s) * 0.5, 16 + rnd(i * 7 + s) * 26, i * 5 + s + 20, 0.12)
    r.wall(s > 0 ? 11 : -12.4, y, s > 0 ? 12.4 : -11, y + 4.6, 0, 3 + rnd(i * 3 + s) * 4.5, 0.115)
  }
  solid(-14, 19, -11, 56.6); solid(11, 19, 14, 56.6)
  // thin blades in a row, with room for one person between them
  for (let x = -10.4; x < 11; x += 1.6) { wall(x - 0.14, PLAN.blades[0], x + 0.14, PLAN.blades[1], 0, 1.1, 0.2, true); r.block(x, PLAN.blades[0] + 0.3, 0.2, 0.3, 1.1, 1.35, 0.26) }
  // the pit, with two pairs of ridges at the bottom, and the way across
  const [p0, p1] = PLAN.pit
  for (let x = -110; x < 110; x += 10) {
    r.quad([x, 0, -p0], [x + 10, 0, -p0], [x + 10, -6, -p0], [x, -6, -p0], 0.1)
    r.quad([x, 0, -p1], [x, -6, -p1], [x + 10, -6, -p1], [x + 10, 0, -p1], 0.15)
    r.quad([x, -6, -p0], [x + 10, -6, -p0], [x + 10, -6, -p1], [x, -6, -p1], 0.12)
    for (const y of [59.6, 61.2, 64.6, 66.2]) r.wall(x, y - 0.09, x + 10, y + 0.09, -6, -5.72, 0.62)
    for (let i = 0; i < 10; i++) for (const y of [60.4, 65.4]) r.wall(x + i, y - 1.35, x + i + 0.32, y + 1.35, -6, -5.88, 0.17)
  }
  const b = PLAN.bridge
  r.wall(-b - 0.3, p0 - 0.4, b + 0.3, p1 + 0.4, -0.7, 0.02, 0.2)
  for (let y = p0; y < p1; y += 0.75) r.wall(-b, y, b, y + 0.06, 0.02, 0.035, 0.1)
  for (const s of [-1, 1]) {
    wall(s > 0 ? b : -b - 0.3, p0 - 0.4, s > 0 ? b + 0.3 : -b, p1 + 0.4, -0.7, 0.95, 0.17, true)
    for (let y = p0; y <= p1; y += 2) { r.block(s * (b + 0.15), y, 0.2, 0.2, 0.9, 1.5, 0.15, { tx: 0.03, ty: 0.03 }); r.block(s * (b + 0.15), y, 0.28, 0.28, -6, -0.6, 0.13, { tx: 0.2, ty: 0.2 }) }
    solid(s > 0 ? b + 0.3 : -14, p0 - 0.35, s > 0 ? 14 : -b - 0.3, p1 + 0.35, true)
    r.wall(s > 0 ? b + 0.3 : -60, p0 - 0.35, s > 0 ? 60 : -b - 0.3, p0, 0, 0.5, 0.16)
    r.wall(s > 0 ? b + 0.3 : -60, p1, s > 0 ? 60 : -b - 0.3, p1 + 0.35, 0, 0.5, 0.16)
  }
  // the great one: a front as wide as the street, thorns on every edge, and a small door at its side
  const [q0, q1, q2, q3] = PLAN.side
  const F = PLAN.yard[1]
  solid(-18, 69, -14, F); solid(14, 69, 18, F)
  wall(-19, F, -3.4, F + 1.6, 0, 13, 0.115); wall(3.4, F, q0, F + 1.6, 0, 13, 0.115); wall(q1, F, 19, F + 1.6, 0, 11, 0.115)
  r.wall(-3.4, F, 3.4, F + 1.6, 7.6, 15, 0.115); r.wall(q0, F, q1, F + 1.6, 2.9, 11, 0.115)
  wall(-3.4, F + 1, 3.4, F + 1.6, 0, 7.6, 0.03)
  for (let i = 0; i < 4; i++) { r.wall(-3.4 - i * 0.28, F - 0.5 + i * 0.12, -3.1 - i * 0.28, F + 0.4, 0, 8.4 - i * 0.6, 0.17); r.wall(3.1 + i * 0.28, F - 0.5 + i * 0.12, 3.4 + i * 0.28, F + 0.4, 0, 8.4 - i * 0.6, 0.17) }
  r.wall(q0 - 0.35, F - 0.3, q0, F, 0, 3.2, 0.2); r.wall(q1, F - 0.3, q1 + 0.35, F, 0, 3.2, 0.2); r.wall(q0 - 0.35, F - 0.3, q1 + 0.35, F, 2.9, 3.3, 0.2)
  for (let i = 0; i < 15; i++) {
    const x = -18.5 + i * 2.65
    const mid = 1 - Math.abs(x) / 24
    if (Math.abs(x - 8.2) > 1.7) r.tower(x, F + 0.2 + (i % 2) * 0.7, 0.8 + mid * 0.7, 15 + mid * 34 + rnd(i) * 7, i + 100, 0.115, Math.abs(x) < 3.8 ? 8.4 : 0)
    else r.tower(x, F + 0.8, 0.9, 27, i + 100, 0.115, 6)
  }
  // a round opening high in the middle, with the sky in it
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; r.block(Math.cos(a) * 1.75, F - 0.5, 0.52, 0.3, 11.2 + Math.sin(a) * 1.75 - 0.4, 11.2 + Math.sin(a) * 1.75 + 0.4, 0.2) }
  wall(q0 - 0.6, q2 + 1.6, q0, q3, 0, 5, 0.11); wall(q1, q2 + 1.6, q1 + 0.6, q3, 0, 5, 0.11); r.wall(q0, q2 + 1.6, q1, q3, 2.9, 5, 0.09)
  // the hall: ribs overhead, the sky between them, and tall openings behind the second pit
  const [h0, h1, h2] = PLAN.hall
  wall(h0, h1 - 0.6, q0 - 0.6, h1, 0, 14, 0.1); wall(q1 + 0.6, h1 - 0.6, h2, h1, 0, 14, 0.1); r.wall(q0 - 0.6, h1 - 0.6, q1 + 0.6, h1, 2.9, 14, 0.1)
  r.wall(h0 - 0.6, h1, h0, PLAN.track[0] - 0.4, 0, 14, 0.1); r.wall(h2, h1, h2 + 0.6, PLAN.track[0] - 0.4, 0, 14, 0.1)
  solid(h0 - 0.6, h1, h0, 105); solid(h2, h1, h2 + 0.6, 105)
  const T1 = PLAN.track[1]
  for (let i = 0; i <= 8; i++) {
    const x = h0 + ((h2 - h0) * i) / 8
    r.block(x, T1 + 0.7, 0.75, 0.6, 0, 13, 0.1, { tx: 0.4 })
    for (let k = 0; k < 10; k++) {
      const p = (a: number): [number, number] => [93 - Math.cos((a * Math.PI) / 10) * 11.2, 12 + Math.sin((a * Math.PI) / 10) * 6.5]
      const [ya, ha] = p(k), [yb, hb] = p(k + 1)
      for (const [e, t] of [[-0.18, 0.1], [0.18, 0.13]]) r.quad([x + e, ha, -ya], [x + e, hb, -yb], [x + e, hb + 0.55, -yb], [x + e, ha + 0.55, -ya], t)
      r.quad([x - 0.18, ha, -ya], [x + 0.18, ha, -ya], [x + 0.18, hb, -yb], [x - 0.18, hb, -yb], 0.08)
    }
  }
  r.wall(h0, T1, h2, T1 + 1.2, 0, 2.2, 0.09); r.wall(h0, T1 + 0.2, h2, T1 + 1, 12.6, 14, 0.1)
  const [t0] = PLAN.track
  for (let x = -110; x < 110; x += 10) {
    r.quad([x, 0, -t0], [x + 10, 0, -t0], [x + 10, -1.4, -t0], [x, -1.4, -t0], 0.1)
    r.quad([x, -1.4, -t0], [x + 10, -1.4, -t0], [x + 10, -1.4, -T1], [x, -1.4, -T1], 0.11)
    r.quad([x, 0, -T1], [x, -1.4, -T1], [x + 10, -1.4, -T1], [x + 10, 0, -T1], 0.13)
    for (const y of [100.2, 101.8]) r.wall(x, y - 0.08, x + 10, y + 0.08, -1.4, -1.15, 0.6)
  }
  // low blocks by the door: as far as anybody goes in
  for (const x of [1.4, 4.4, 7.4, 10.4, 13.4]) r.wall(x, 86.2, x + 2.2, 86.9, 0, 0.46, 0.17)
  solid(-17, 86.2, 17, 87); solid(-17, 82, 2.5, 87, true)
  // and the rest of the country, as far as the haze lets go of it
  for (let i = 0; i < 74; i++) {
    const s = i % 2 ? 1 : -1
    const x = s * (18 + rnd(i) * 78)
    const y = -45 + rnd(i + 200) * 210
    if (y > 55 && y < 71) continue
    if (y > 94 && y < 107) continue
    r.tower(x, y, 1.6 + rnd(i + 9) * 2.6, 16 + rnd(i + 40) * 44, i + 300, 0.12)
  }
  for (let i = 0; i < 16; i++) r.tower(-30 + i * 4, 116 + rnd(i) * 34, 2 + rnd(i) * 2, 24 + rnd(i + 9) * 40, i + 500, 0.12)
  scene.add(r.mesh(stone))

  // small round studs in lines, all along the ground
  const studs: [number, number][] = []
  for (let y = 19.6; y < 52.6; y += 0.34) for (const x of [2.75, 3.02]) studs.push([x, y])
  for (let x = -10.6; x < 10.8; x += 0.34) for (const y of [52.1, 52.37]) studs.push([x, y])
  for (let x = -16.6; x < 16.8; x += 0.34) for (const y of [97, 97.3]) studs.push([x, y])
  for (let y = 70; y < 75.8; y += 0.34) for (const x of [2.75, 3.02]) studs.push([x, y])
  const stud = new Rock()
  for (const [x, y] of studs) stud.block(x, y, 0.085, 0.085, 0, 0.05, 0.6, { tx: 0.05, ty: 0.05, a: 0.78, tint: 0.06 })
  scene.add(stud.mesh(stone))

  // the sky: no sun in it
  const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(200, 24, 12)), keep(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying float vH; void main(){ vH = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; varying float vH; void main(){ float k = smoothstep(.12, .85, vH); vec3 c = mix(vec3(${SKY.join(',')}), vec3(${SKYUP.join(',')}), k); gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - .5) / 160., 1.); }`,
  })))
  scene.add(dome)

  // the mark that whoever takes the mask off leaves on the ground
  const c2 = document.createElement('canvas')
  c2.width = c2.height = 256
  const g2 = c2.getContext('2d')!
  g2.lineCap = 'round'
  for (let k = 0; k < 5; k++) {
    g2.strokeStyle = `rgba(255,255,255,${0.35 + k * 0.05})`
    g2.lineWidth = 7 - k
    g2.beginPath()
    for (let i = 0; i <= 50; i++) { const a = (i / 48) * 6.283 + k; const q = 98 + Math.sin(a * 3 + k) * 5 + (rnd(i + k * 60) - 0.5) * 5; g2.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q) }
    g2.stroke()
    g2.beginPath(); g2.moveTo(128 + k, 196); g2.lineTo(128 - k, 66); g2.moveTo(98, 98 + k); g2.lineTo(128, 64); g2.lineTo(159, 99 - k); g2.stroke()
  }
  const chalkT = keep(new THREE.CanvasTexture(c2))
  const chalkM = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.25, 1.25)), keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { t: { value: chalkT } },
    vertexShader: 'varying vec2 v; varying float vD; void main(){ v = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vD = length(m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: `precision highp float; uniform sampler2D t; varying vec2 v; varying float vD; ${FOG} void main(){ float a = texture2D(t, v).a; gl_FragColor = vec4(fogged(vec3(.95, .95, .9), vD), a); }`,
  })))
  chalkM.visible = false
  chalkM.renderOrder = 2
  scene.add(chalkM)

  // the long thing that comes in at the end of the hall
  const long = new THREE.Group()
  const w = new Rock()
  for (let i = 0; i < 26; i++) {
    const x = -i * 2.05
    const s = i ? 1 : 0.72
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.283, a2 = ((k + 1) / 8) * 6.283
      const ring = (q: number, ang: number, xx: number): number[] => [xx, 2.1 + Math.sin(ang) * 1.95 * q, -(101 + Math.cos(ang) * 1.8 * q)]
      w.quad(ring(s, a, x), ring(s, a2, x), ring(1.04, a2, x - 0.9), ring(1.04, a, x - 0.9), 0.1)
      w.quad(ring(1.04, a, x - 0.9), ring(1.04, a2, x - 0.9), ring(0.93, a2, x - 2.05), ring(0.93, a, x - 2.05), 0.13)
      if (!i) w.tri(ring(0.72, a, 0), ring(0.72, a2, 0), [0.8, 2.1, -101], 0.14)
    }
  }
  long.add(w.mesh(stone))
  const lampMat = keep(new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { k: { value: 1 } }, vertexShader: 'varying float vD; varying vec2 v; void main(){ v = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vD = length(m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: `precision highp float; varying float vD; varying vec2 v; ${FOG} void main(){ float q = length(v - .5) * 2.; vec3 c = mix(vec3(1., .97, .8), vec3(.86, .8, .5), q); gl_FragColor = vec4(fogged(c, vD * .5), 1.); }` }))
  const port = keep(new THREE.CircleGeometry(0.52, 14))
  for (let i = 1; i < 26; i++) { const m = new THREE.Mesh(port, lampMat); m.position.set(-i * 2.05 + 0.55, 2.5, -(101 - 1.93)); long.add(m) }
  const face = new THREE.Mesh(keep(new THREE.CircleGeometry(0.62, 18)), lampMat)
  face.rotation.y = Math.PI / 2
  face.position.set(0.72, 2.1, -101)
  long.add(face)
  long.visible = false
  scene.add(long)
  const haloU = { k: { value: 0 } }
  const halo = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: haloU,
    vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); c.xy += position.xy * 46.; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'precision highp float; varying vec2 v; uniform float k; void main(){ float q = 1. - min(1., length(v - .5) * 2.); gl_FragColor = vec4(1., .97, .82, q * q * k); }',
  })))
  halo.visible = false
  halo.renderOrder = 5
  scene.add(halo)

  // ---------------------------------------------------------------- the picture
  let W = 0, H = 0, ratio = 1, draws = 0
  const fit = (w2: number, h: number) => {
    if (!w2 || !h) return
    W = w2; H = h
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, w2 < 700 ? 1.5 : 1.6) * ratio)
    gl.setSize(w2, h, false)
    cam.aspect = w2 / h
    cam.fov = w2 >= h ? 66 : Math.min(84, 68 + (1 - w2 / h) * 26)
    cam.updateProjectionMatrix()
  }

  const within = (q: Box, x: number, y: number, e = 0) => x > q.x0 - e && x < q.x1 + e && y > q.y0 - e && y < q.y1 + e
  const sees = (ax2: number, ay2: number, bx2: number, by2: number) => {
    const [dx, dy] = [bx2 - ax2, by2 - ay2]
    for (const q of solids) {
      if (q.low) continue
      let a = 0, z = 1
      for (const [o, d, lo, hi] of [[ax2, dx, q.x0, q.x1], [ay2, dy, q.y0, q.y1]]) {
        if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { a = 2; break } continue }
        const [u, v] = [(lo - o) / d, (hi - o) / d]
        a = Math.max(a, Math.min(u, v)); z = Math.min(z, Math.max(u, v))
      }
      if (a < z && a < 1 && z > 0) return false
    }
    return true
  }
  /** With the arrows nobody looks up or down, so what is on the ground also counts a little above it.
   *  Things with a name, the points where each one is, how far it can be told apart, and how wide it is. */
  const marks: [Tell, [number, number, number][], number, number][] = [
    ['cubes', [...PLAN.boxes.map(([x, y, s]) => [x, y, U + s / 2] as [number, number, number]), ...PLAN.cubes.map(([x, y]) => [x, y, 1] as [number, number, number])], 9, 0.95],
    ['two', [[0.2, 50.6, 1.9]], 16, 1.1],
    ['blades', [-7.2, -4, -0.8, 0.8, 4, 7.2].map((x) => [x, 54, 0.6]), 10, 1.1],
    ['great', [[0, 77, 11], [0, 77, 5], [8.2, 77, 4], [-9, 77, 9]], 30, 5.2],
    ['pit', [[-9, 63, -5], [9, 63, -5], [-20, 63, -4], [20, 63, -4], [-9, 63, -1], [9, 63, -1]], 26, 4.2],
    ['bridge', [[0, 58.5, 0.4], [0, 62, 0.4]], 9, 1.5],
    ['dots', [22, 25, 28, 31, 34, 37, 40, 43, 46, 49].flatMap((y) => [[2.9, y, 0], [2.9, y, 0.95]] as [number, number, number][]), 7, 0.9],
    ['towers', PLAN.towers.flatMap(([x, y]) => [[x, y, 2], [x, y, 5]] as [number, number, number][]), 17, 1.7],
    ['crowd', [[-9, 92, 2], [-4, 92, 2], [1, 92, 2], [6, 92, 2], [11, 92, 2]], 30, 3],
  ]
  return {
    solids, scene, fit, sees,
    view(e) {
      const f = floorAt(e.x, e.y) + 1.66
      cam.position.set(e.x, f, -e.y)
      cam.rotation.set(e.pitch, e.yaw, 0)
      dome.position.copy(cam.position)
    },
    chalk(at) {
      chalkM.visible = !!at
      if (!at) return
      // a step ahead, where the eyes fall on it; nearer when there is a wall
      const ahead = (d: number): [number, number] => [at.x - Math.sin(at.yaw) * d, at.y + Math.cos(at.yaw) * d]
      const clear = ([x, y]: [number, number]) => solids.every((q) => !within(q, x, y, 0.5))
      const [fx, fy] = ahead([1.7, 1.2, 0.8].find((d) => clear(ahead(d))) ?? 0.4)
      const st = at.y > 9 && at.y < 19
      chalkM.position.set(fx, floorAt(fx, fy) + 0.03, -fy)
      chalkM.scale.setScalar(st ? 0.6 : 1)
      chalkM.rotation.set(-Math.PI / 2 + (st ? -0.345 : 0), 0, st ? 0 : at.yaw)
    },
    long(x, k) {
      long.visible = x !== null
      halo.visible = k > 0.01
      haloU.k.value = k
      const hx = x ?? -46
      long.position.x = hx
      halo.position.set(Math.max(hx + 1, -30), 2.4, -101)
    },
    draw() { if (W) gl.render(scene, cam), draws++ },
    get draws() { return draws },
    hits(x, y, q) {
      for (let n = 0; n < 2; n++) for (const b2 of solids) {
        if (!within(b2, x, y, q)) continue
        const nx = Math.max(b2.x0, Math.min(b2.x1, x)), ny = Math.max(b2.y0, Math.min(b2.y1, y))
        const d = Math.hypot(x - nx, y - ny)
        if (d > q) continue
        if (d > 1e-4) { x = nx + ((x - nx) / d) * q; y = ny + ((y - ny) / d) * q } else {
          const o = [[x - b2.x0, -1, 0], [b2.x1 - x, 1, 0], [y - b2.y0, 0, -1], [b2.y1 - y, 0, 1]].sort((i, j) => i[0] - j[0])[0]
          x += o[1] * (o[0] + q); y += o[2] * (o[0] + q)
        }
      }
      return [x, y]
    },
    room(x, y, yaw) {
      const [fx, fy] = [-Math.sin(yaw), Math.cos(yaw)]
      const far = FACE[cam.aspect < 1 ? 1 : 0]
      for (const b2 of solids) {
        if (b2.low || !within(b2, x, y, far)) continue
        const dx = x - Math.max(b2.x0, Math.min(b2.x1, x)), dy = y - Math.max(b2.y0, Math.min(b2.y1, y))
        const d = Math.hypot(dx, dy)
        if (d < 1e-4) continue
        // what is passed by the side is let near; only what is ahead keeps its distance
        const front = Math.max(0, -(dx * fx + dy * fy) / d)
        const keep = 0.36 + (far - 0.36) * front ** 6
        if (d < keep) { x += (dx / d) * (keep - d); y += (dy / d) * (keep - d) }
      }
      return [x, y]
    },
    aim(e, two) {
      const f = floorAt(e.x, e.y) + 1.66
      const d = [-Math.sin(e.yaw) * Math.cos(e.pitch), Math.cos(e.yaw) * Math.cos(e.pitch), Math.sin(e.pitch)]
      let best: Tell | null = null
      let least = 1
      for (const [id, pts, far, wide] of marks) {
        if (id === 'two' && !two) continue
        if ((id === 'crowd') !== (e.y > 80)) continue
        for (const [x, y, h] of pts) {
          const v = [x - e.x, y - e.y, h - f]
          const l = Math.hypot(v[0], v[1], v[2])
          if (l > far || l < 0.3) continue
          const along = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2])
          if (along < 0) continue
          const off = Math.sqrt(Math.max(0, l * l - along * along)) / wide
          if (off >= least) continue
          if ((id === 'towers' || id === 'two' || id === 'blades' || id === 'great') && !sees(e.x, e.y, x + (e.x - x) * (1.7 / l), y + (e.y - y) * (1.7 / l))) continue
          if (e.y < 19 !== y < 19) continue
          least = off; best = id
        }
      }
      return best
    },
    slower() { if (ratio < 0.6) return false; ratio *= 0.75; fit(W, H); return true },
    end() {
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose())
      trash.forEach((o) => o.dispose())
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}
