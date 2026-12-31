// First the way out of the cube, then what the plane sees, in one shot: the land he runs over, built as he gets there. One minute of the hunt is 40 metres of
// ground, so the picture moves at the speed of the clock. The plane keeps above and behind him: only his back is ever in the
// picture. Nobody films the inside of the cube, so what shows there is what the floor feels.
import * as THREE from 'three'
import { DOOR, ROAD, SLOW, TOWNS } from '../../ui/chase'
import { BREAK, END, HITS, STOP, paceAt, placeAt } from './out'
import { doorway, type Doorway, type Room } from './door'

const U = 40
const L = 80
const smooth = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const noise = (x: number, y: number) => {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const a = (x - i) ** 2 * (3 - 2 * (x - i))
  const b = (y - j) ** 2 * (3 - 2 * (y - j))
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b
}
/** Snow, dry grass, fields, moor; and how much of the coast. */
const land = (t: number) => {
  const snow = 1 - smooth(76, 98, t)
  const field = smooth(126, 148, t) * (1 - smooth(212, 238, t))
  const moor = smooth(212, 238, t)
  return { snow, field, moor, dry: Math.max(0, 1 - snow - field - moor), coast: t < 305 ? smooth(270, 284, t) : 0 }
}
const FLAT: [number, number][] = [[0, 1.1], [64, 1.5], [ROAD, 0.5], [172, 1.8], [226, 1.5], [DOOR, 1.3]]
const RIVER = 169.2
const GULLY = 283.3
const RIM = 5
/** The height of the ground. */
function ground(x: number, z: number): number {
  const t = -z / U
  const l = land(t)
  let flat = 1
  for (const [c, r] of FLAT) flat = Math.min(flat, smooth(r, r + 1.4, Math.abs(t - c)))
  const far = Math.abs(x)
  const e = smooth(8, 120, far)
  const f = Math.max(flat, smooth(90, 150, far) * 0.8)
  const amp = 34 * l.snow + 10 * l.dry + 5 * l.field + 18 * l.moor
  let h = (noise(x * 0.013 + 4, z * 0.013) - 0.42) * 2 * amp * (0.12 + 0.88 * e) * f
  h += (noise(x * 0.045, z * 0.045 + 9) - 0.5) * (3.4 * l.snow + 1.6) * f
  h += (noise(7.5, z * 0.011) - 0.5) * 7 * flat
  const river = Math.abs(t - RIVER + Math.sin(x * 0.02) * 0.12) * U
  if (river < 13) h = mix(-3.2, h, smooth(5, 13, river))
  const gully = Math.abs(t - GULLY + Math.sin(x * 0.05) * 0.08) * U
  if (gully < 9 && t > 200) h -= 7 * (1 - smooth(2.5, 9, gully))
  if (l.coast > 0) {
    // the headland: the sea on both sides, and beyond the house
    const wide = mix(260, 34, smooth(272, 288, t)) + Math.sin(z * 0.09) * RIM + Math.sin(z * 0.23) * 2
    h = mix(h, -11, smooth(wide, wide + 16, far))
    h = mix(h, -11, smooth(291.4, 291.9, t + Math.sin(x * 0.2) * 0.05) * (t < 305 ? 1 : 0))
  }
  return h
}
/** Several plain shapes as one. */
function merge(all: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(all.flatMap((a) => Array.from(a.attributes[k].array))), 3))
  return g
}
const col = (h: string) => new THREE.Color(h)
const C = { snow: col('#e8eef2'), snow2: col('#c3d0dc'), rock: col('#6d747b'), dry: col('#9a8b5c'), dry2: col('#7c7a4c'), moor: col('#5d6b48'), moor2: col('#77704f'), sand: col('#b9a981'), f: ['#8c9a4f', '#a99a55', '#6c8443', '#7a6847', '#97a45d'].map(col) }

interface Sky { t: number; fog: string; sun: string; sunI: number; up: string; down: string; hemi: number }
const SKY: Sky[] = [
  { t: 0, fog: '#d9c9c4', sun: '#ffc196', sunI: 2.5, up: '#c3d3e6', down: '#a99f9d', hemi: 1.55 },
  { t: 70, fog: '#b9a096', sun: '#ffb884', sunI: 2.2, up: '#9db2d2', down: '#807674', hemi: 1.4 },
  { t: 108, fog: '#5a5f7a', sun: '#c98a7a', sunI: 1.3, up: '#6a80b0', down: '#4f4d59', hemi: 1.5 },
  { t: 140, fog: '#1d2a40', sun: '#9db7e6', sunI: 1.35, up: '#4a659c', down: '#262d3d', hemi: 1.5 },
  { t: 200, fog: '#141d2c', sun: '#93add8', sunI: 1.05, up: '#40598a', down: '#20263a', hemi: 1.45 },
  { t: 262, fog: '#172338', sun: '#b4c9ee', sunI: 1.4, up: '#4a679d', down: '#242d3f', hemi: 1.5 },
]

export interface Seen {
  t: number
  e: number
  /** calm: he is in the cube and walks by the wall. out: he is breaking out of it, `e` seconds in. */
  mode: 'calm' | 'out' | 'her' | 'you' | 'lost' | 'sat'
  /** 0 full … 1 empty, for each town. */
  empty: number[]
  post: string
  /** Seconds at the door. */
  d: number
  bag: boolean
  /** When it went wrong: at the house, not in a town. */
  house: boolean
  /** He got to somebody: the door from inside, `e` seconds in. */
  in?: Room
  /** The telephone is down: one photograph, and nothing moves in it. */
  hold?: boolean
}
type Pose = 'run' | 'stoop' | 'sit'

function figure() {
  const skin = new THREE.MeshLambertMaterial({ color: '#efeae0' })
  const limb = (r: number, len: number) => {
    const g = new THREE.CapsuleGeometry(r, len - r, 3, 7)
    g.translate(0, -len / 2, 0)
    return new THREE.Mesh(g, skin)
  }
  const root = new THREE.Group()
  const hips = new THREE.Group()
  root.add(hips)
  const trunk = new THREE.Group()
  hips.add(trunk)
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.52, 4, 9), skin)
  chest.position.y = 0.38
  chest.scale.set(1.15, 1, 0.75)
  trunk.add(chest)
  const neck = new THREE.Group()
  neck.position.y = 0.78
  trunk.add(neck)
  // there is only the back of a skull here: no face was ever made
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), skin)
  skull.position.y = 0.26
  skull.scale.set(0.9, 1.25, 1)
  neck.add(skull)
  const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.62, 9), new THREE.MeshLambertMaterial({ color: '#8a6a43' }))
  bag.position.y = 0.2
  bag.visible = false
  neck.add(bag)
  const joint = (parent: THREE.Object3D, x: number, y: number, r: number, a: number, b: number) => {
    const top = new THREE.Group()
    top.position.set(x, y, 0)
    top.add(limb(r, a))
    const low = new THREE.Group()
    low.position.y = -a
    low.add(limb(r * 0.85, b))
    top.add(low)
    parent.add(top)
    return { top, low }
  }
  const arms = [joint(trunk, -0.24, 0.68, 0.055, 0.75, 0.75), joint(trunk, 0.24, 0.68, 0.055, 0.75, 0.75)]
  const legs = [joint(hips, -0.12, 0, 0.075, 0.58, 0.6), joint(hips, 0.12, 0, 0.075, 0.58, 0.6)]
  return {
    root, bag,
    /** hands: 0 … 1, both hands over the face while he runs. */
    pose(p: Pose, ph: number, k = 1, hands = 0) {
      const s = Math.sin(ph)
      arms[0].low.rotation.z = arms[1].low.rotation.z = 0
      const c = Math.cos(ph)
      if (p === 'run') {
        hips.position.y = 1.08 + Math.abs(c) * 0.12
        trunk.rotation.x = -0.62
        neck.rotation.x = 0.3
        legs[0].top.rotation.x = s * 1.05 + 0.2
        legs[1].top.rotation.x = -s * 1.05 + 0.2
        legs[0].low.rotation.x = -(0.35 + Math.max(0, -c) * 1.4)
        legs[1].low.rotation.x = -(0.35 + Math.max(0, c) * 1.4)
        arms[0].top.rotation.set(0.75 - s * 1.15, 0, -0.18)
        arms[1].top.rotation.set(0.75 + s * 1.15, 0, 0.18)
        arms[0].low.rotation.x = 0.5 + Math.max(0, -s) * 0.6
        arms[1].low.rotation.x = 0.5 + Math.max(0, s) * 0.6
        if (hands > 0) {
          trunk.rotation.x = mix(-0.62, -0.3, hands)
          neck.rotation.x = mix(0.3, -0.35, hands)
          for (const [i, a] of arms.entries()) {
            const f = i ? -1 : 1
            a.top.rotation.set(mix(a.top.rotation.x, 1.25 + s * 0.05, hands), 0, mix(a.top.rotation.z, 0.04 * f, hands))
            a.low.rotation.set(mix(a.low.rotation.x, 2.6, hands), 0, 0.26 * f * hands)
          }
        }
      } else if (p === 'stoop') {
        hips.position.y = 1.1
        trunk.rotation.x = mix(-0.15, -1.0, k)
        neck.rotation.x = 0.25
        legs[0].top.rotation.x = 0.16
        legs[1].top.rotation.x = -0.1
        legs[0].low.rotation.x = legs[1].low.rotation.x = -0.12
        arms[0].top.rotation.set(mix(0.2, 2.3, k), 0, -0.25)
        arms[1].top.rotation.set(mix(0.2, 0.9, k), 0, 0.12)
        arms[0].low.rotation.x = 0.25
        arms[1].low.rotation.x = 0.2
      } else {
        hips.position.y = 0.16
        trunk.rotation.x = -0.42 + Math.sin(ph * 0.3) * 0.015
        neck.rotation.x = -0.3
        legs[0].top.rotation.x = legs[1].top.rotation.x = 2.35
        legs[0].low.rotation.x = legs[1].low.rotation.x = -2.2
        // hands resting on the knees
        arms[0].top.rotation.set(0.95, 0, -0.1)
        arms[1].top.rotation.set(0.95, 0, 0.1)
        arms[0].low.rotation.x = arms[1].low.rotation.x = 0.5
      }
    },
  }
}

export interface Plane { stop(): void; frame(): void }
/** Throws when there is no WebGL. `still`: one photograph every few seconds instead of moving pictures. */
export function aerial(host: HTMLElement, get: () => Seen, still: boolean): Plane {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  r.setPixelRatio(Math.min(innerWidth < 700 ? 1.6 : 1.75, devicePixelRatio || 1))
  // only the lamps of the doorway cast shadows
  r.shadowMap.enabled = true
  r.shadowMap.type = THREE.PCFShadowMap
  r.domElement.className = 'q-gl'
  r.domElement.setAttribute('aria-hidden', 'true')
  host.prepend(r.domElement)
  const sc = new THREE.Scene()
  const fog = new THREE.Fog('#ccc', 90, 330)
  sc.fog = fog
  sc.background = new THREE.Color('#ccc')
  const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 700)
  const sun = new THREE.DirectionalLight('#fff', 2)
  sc.add(sun, sun.target)
  const hemi = new THREE.HemisphereLight('#fff', '#888', 1)
  sc.add(hemi)
  const lamp = new THREE.SpotLight('#f1f3ff', 0, 0, 0.12, 0.55, 0)
  sc.add(lamp, lamp.target)
  const M = new THREE.MeshLambertMaterial({ vertexColors: true })
  const lit = (c: string) => new THREE.MeshLambertMaterial({ color: c })
  const glow = (c: string) => new THREE.MeshBasicMaterial({ color: c })
  const trash: (() => void)[] = []

  // ---------------------------------------------------------------- the land, in pieces
  const tint = (g: THREE.BufferGeometry, c: string) => {
    const k = col(c)
    const n = g.attributes.position.count
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n }, () => [k.r, k.g, k.b]).flat()), 3))
    return g
  }
  const cone = (rr: number, h: number, y: number, c: string) => tint(new THREE.ConeGeometry(rr, h, 7).translate(0, y, 0).toNonIndexed(), c)
  const pine = merge([cone(1.9, 3.2, 2.1, '#2f4640'), cone(1.45, 2.7, 3.7, '#3a544b'), cone(0.95, 2.3, 5.2, '#e3eaee')])
  const bush = merge([tint(new THREE.IcosahedronGeometry(1.5, 1).translate(0, 1.6, 0), '#4d6336'), tint(new THREE.IcosahedronGeometry(1.1, 1).translate(1.1, 1.3, 0.4), '#5c7340')])
  const COLS = 46
  const ROWS = 20
  const xs = Array.from({ length: COLS + 1 }, (_, i) => {
    const k = (i / COLS) * 2 - 1
    return Math.sign(k) * Math.abs(k) ** 1.7 * 230
  })
  const mat = new THREE.Matrix4()
  const quat = new THREE.Quaternion()
  const UPV = new THREE.Vector3(0, 1, 0)
  interface Fall { o: THREE.Object3D; z: number; side: number }
  interface Piece { g: THREE.Group; falls: Fall[] }
  const piece = (n: number): Piece => {
    const g = new THREE.Group()
    const count = (COLS + 1) * (ROWS + 1)
    const pos = new Float32Array(count * 3)
    const nor = new Float32Array(count * 3)
    const co = new Float32Array(count * 3)
    const idx: number[] = []
    const c = new THREE.Color()
    const c2 = new THREE.Color()
    let p = 0
    for (let j = 0; j <= ROWS; j++) {
      const z = -(n * L) - (j / ROWS) * L
      const l = land(-z / U)
      for (let i = 0; i <= COLS; i++, p++) {
        const x = xs[i]
        const h = ground(x, z)
        const dx = ground(x - 1, z) - ground(x + 1, z)
        const dz = ground(x, z - 1) - ground(x, z + 1)
        const len = Math.hypot(dx, 2, dz)
        pos.set([x, h, z], p * 3)
        nor.set([dx / len, 2 / len, dz / len], p * 3)
        const v = noise(x * 0.06, z * 0.06)
        const steep = smooth(0.24, 0.62, 1 - 2 / len + (v - 0.5) * 0.12)
        c.set(0)
        const add = (k: number, a: THREE.Color, b: THREE.Color) => { if (k > 0) c.add(c2.copy(a).lerp(b, v).multiplyScalar(k)) }
        add(l.snow, C.snow, C.snow2)
        add(l.dry, C.dry, C.dry2)
        add(l.moor, C.moor, C.moor2)
        if (l.field > 0) c.add(c2.copy(C.f[Math.floor(hash(Math.floor((x + z * 0.12) / 38), Math.floor(z / 52)) * 5)]).multiplyScalar(l.field * (0.86 + v * 0.28)))
        c.lerp(C.rock, steep * (0.55 + l.snow * 0.35))
        if (l.coast > 0 && h < -1.5) c.lerp(C.sand, l.coast * 0.8)
        co.set([c.r, c.g, c.b], p * 3)
        if (i < COLS && j < ROWS) idx.push(p, p + 1, p + COLS + 1, p + 1, p + COLS + 2, p + COLS + 1)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(co, 3))
    geo.setIndex(idx)
    g.add(new THREE.Mesh(geo, M))
    // what grows on it
    const mid = (n + 0.5) * (L / U)
    const ld = land(mid)
    const wood = ld.snow > 0.4
    const want = Math.round(wood ? 95 : ld.field > 0.5 ? 34 : ld.coast > 0.2 ? 0 : 26)
    const spots: number[][] = []
    for (let i = 0; i < want; i++) {
      const x = (hash(n * 3.1, i) - 0.5) * 2 * 150
      const z = -(n + hash(n * 5.7, i + 40)) * L
      const t = -z / U
      if (Math.abs(x) < 4.5 || FLAT.some(([c0]) => Math.abs(t - c0) * U < (c0 === ROAD ? 14 : 62) && Math.abs(x) < 95) || Math.abs(t - RIVER) * U < 16) continue
      if (wood && noise(x * 0.02 + 30, z * 0.02) < 0.42) continue
      const y = ground(x, z)
      if (ld.coast > 0 && y < -1) continue
      spots.push([x, y - 0.2, z, 0.7 + hash(i, n) * 0.75])
    }
    const inst = new THREE.InstancedMesh(wood ? pine : bush, M, spots.length)
    spots.forEach(([x, y, z, s], i) => inst.setMatrixAt(i, mat.compose(new THREE.Vector3(x, y, z), quat.setFromAxisAngle(UPV, x), new THREE.Vector3(s, s * (0.85 + hash(x, z) * 0.3), s))))
    inst.computeBoundingSphere()
    g.add(inst)
    // a few things stand right on the line, and do not stay up
    const falls: Fall[] = []
    for (let i = 0; i < 2; i++) {
      const z = -(n + 0.2 + i * 0.5 + hash(n, i) * 0.2) * L
      const t = -z / U
      if (FLAT.some(([c0]) => Math.abs(t - c0) * U < 60) || Math.abs(t - RIVER) * U < 16 || ld.coast > 0.5) continue
      const o = new THREE.Mesh(wood ? pine : bush, M)
      const x = (hash(n, i + 7) - 0.5) * 2
      o.position.set(x, ground(x, z) - 0.1, z)
      o.scale.setScalar(0.75 + hash(i, n) * 0.4)
      g.add(o)
      falls.push({ o, z, side: x > 0 ? -1 : 1 })
    }
    sc.add(g)
    return { g, falls }
  }
  const pieces = new Map<number, Piece>()
  const drop = (n: number) => {
    const p = pieces.get(n)!
    sc.remove(p.g)
    p.g.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose()
      else if (o instanceof THREE.Mesh && o.geometry !== pine && o.geometry !== bush) o.geometry.dispose()
    })
    pieces.delete(n)
  }
  const around = (z: number, all: boolean) => {
    const n = Math.floor(-z / L)
    for (const k of pieces.keys()) if (k < n - 3 || k > n + 6) drop(k)
    for (let k = n; k <= n + 5; k++) if (!pieces.has(k)) { pieces.set(k, piece(k)); if (!all) return }
    for (let k = n - 1; k >= n - 2; k--) if (!pieces.has(k)) { pieces.set(k, piece(k)); if (!all) return }
  }

  // ---------------------------------------------------------------- things he meets
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  // a gable roof, ridge along the depth of the house
  const roof = new THREE.BufferGeometry()
  {
    const a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0, 0.5, 0.5], d = [-0.5, 0, -0.5], e = [0.5, 0, -0.5], f = [0, 0.5, -0.5]
    roof.setAttribute('position', new THREE.BufferAttribute(new Float32Array([a, b, c, e, d, f, b, e, f, b, f, c, d, a, c, d, c, f].flat()), 3))
    roof.computeVertexNormals()
  }
  const pool = document.createElement('canvas')
  pool.width = pool.height = 64
  {
    const g = pool.getContext('2d')!
    const f = g.createRadialGradient(32, 32, 1, 32, 32, 31)
    f.addColorStop(0, 'rgba(255,255,255,1)')
    f.addColorStop(0.3, 'rgba(255,255,255,.35)')
    f.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = f
    g.fillRect(0, 0, 64, 64)
  }
  const poolTx = new THREE.CanvasTexture(pool)
  const halo = (c: string, o = 0.8) => new THREE.MeshBasicMaterial({ color: c, map: poolTx, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  const disc = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const inst = (g: THREE.BufferGeometry, m: THREE.Material, list: { p: number[]; s: number[]; ry?: number }[], to: THREE.Object3D) => {
    const o = new THREE.InstancedMesh(g, m, Math.max(1, list.length))
    list.forEach((a, i) => o.setMatrixAt(i, mat.compose(new THREE.Vector3(...(a.p as [number, number, number])), quat.setFromAxisAngle(UPV, a.ry ?? 0), new THREE.Vector3(...(a.s as [number, number, number])))))
    o.count = list.length
    o.computeBoundingSphere()
    to.add(o)
    return o
  }
  interface Town { g: THREE.Group; t: number; win: THREE.InstancedMesh; pools: THREE.InstancedMesh; n: number; hit: { o: THREE.Group; z: number; side: number }[] }
  const towns: Town[] = TOWNS.map((w, k) => {
    const g = new THREE.Group()
    const z0 = -w.at * U
    const many = [24, 46, 26][k]
    const walls = [['#c9c3b8', '#b7aea2'], ['#cdbfa8', '#bba78f'], ['#c2b7a6', '#a99c8c']][k]
    const body: { p: number[]; s: number[]; ry?: number }[] = []
    const tops: typeof body = []
    const win: typeof body = []
    const pools: typeof body = []
    const hit: Town['hit'] = []
    const rows = [3, 4, 3][k]
    for (let i = 0; i < many; i++) {
      const lane = i % rows
      const px = (Math.floor(i / rows) - many / rows / 2 + 0.5) * 13 + (hash(i, k) - 0.5) * 4
      const pz = z0 + (lane - (rows - 1) / 2) * 21 + (hash(i, k + 5) - 0.5) * 6
      if (Math.abs(pz - z0) < 5 && lane === 9) continue
      const y = ground(px, pz) - 0.3
      const s = [6 + hash(i, 1 + k) * 4, 3.4 + hash(i, 2 + k) * 2.6, 6 + hash(i, 3 + k) * 3]
      const ry = (hash(i, 8) - 0.5) * 0.24
      const onLine = Math.abs(px) < 6
      const wins: typeof body = [[-0.26, 1], [0.24, 1], [-0.2, -1], [0.27, -1]].filter((_, m) => hash(i, m + 20) > 0.2).map(([a, f]) => ({ p: [px + a * s[0], y + 1.5, pz + (f * s[2]) / 2 + f * 0.06], s: [1.15, 1.2, 0.1], ry: 0 }))
      if (onLine) {
        // the ones in his way: they come down
        const o = new THREE.Group()
        const a = new THREE.Mesh(box, lit(walls[0]))
        a.scale.set(s[0], s[1], s[2])
        const b = new THREE.Mesh(roof, lit(k === 0 ? '#e6ecef' : '#7b4a3c'))
        b.scale.set(s[0] * 1.12, 4.2, s[2] * 1.12)
        b.position.y = s[1]
        o.add(a, b)
        o.position.set(px, y, pz)
        g.add(o)
        hit.push({ o, z: pz, side: px > 0 ? -1 : 1 })
      } else {
        body.push({ p: [px, y, pz], s, ry })
        tops.push({ p: [px, y + s[1], pz], s: [s[0] * 1.12, 4.2, s[2] * 1.12], ry })
      }
      win.push(...wins)
      pools.push({ p: [px, y + 0.55, pz + s[2] * 0.75], s: [15, 1, 13] })
    }
    inst(box, lit(walls[1]), body, g)
    inst(roof, lit(k === 0 ? '#dfe7ec' : k === 1 ? '#80503f' : '#6a5a50'), tops, g)
    if (k !== 2) {
      // the church
      const y = ground(-22, z0) - 0.3
      inst(box, lit('#d8d2c5'), [{ p: [-22, y, z0 + 11], s: [7, 6, 13] }, { p: [-22, y, z0 + 2.5], s: [4, 13, 4] }], g)
      inst(roof, lit(k === 0 ? '#e6ecef' : '#6e4234'), [{ p: [-22, y + 6, z0 + 11], s: [8, 5, 14] }, { p: [-22, y + 13, z0 + 2.5], s: [4.6, 9, 4.6] }], g)
    } else {
      // the old mill, on the line
      const o = new THREE.Group()
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.4, 10, 9).translate(0, 5, 0), lit('#cfc6b4'))
      const cp = new THREE.Mesh(new THREE.ConeGeometry(2.7, 3, 9).translate(0, 11.5, 0), lit('#5c4a40'))
      o.add(tw, cp)
      for (let i = 0; i < 4; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.4, 0.12).translate(0, 4, 0), lit('#a99b82'))
        b.position.set(0, 9.4, 3.1)
        b.rotation.z = 0.4 + (i * Math.PI) / 2
        o.add(b)
      }
      const mz = z0 + 34
      o.position.set(1.4, ground(0, mz) - 0.3, mz)
      g.add(o)
      hit.push({ o, z: mz, side: -1 })
    }
    // shuffled, so the lights go out here and there
    const sh = win.map((a, i) => ({ a, k: hash(i, 77) })).sort((a, b) => a.k - b.k).map((a) => a.a)
    const wm = inst(box, glow('#ffd691'), sh, g)
    const pm = inst(disc, halo('#ffb45e', 0.5), pools, g)
    sc.add(g)
    return { g, t: w.at, win: wm, pools: pm, n: sh.length, hit }
  })

  // the cube and its yard
  const yard = new THREE.Group()
  const Y0 = ground(0, 0)
  const slab = new THREE.Mesh(box, lit('#aab1b5'))
  slab.scale.set(25, 0.5, 27)
  slab.position.set(0, Y0 - 0.12, 5)
  yard.add(slab)
  const steel = lit('#aab4ba')
  const cube = new THREE.Group()
  for (const [px, pz, sx, sz] of [[-2.6, 0, 0.22, 5.4], [2.6, 0, 0.22, 5.4], [0, 2.6, 5.4, 0.22]]) {
    const w = new THREE.Mesh(box, steel)
    w.scale.set(sx, 5.2, sz)
    w.position.set(px, 0, pz)
    cube.add(w)
  }
  // the north wall is two sheets that meet in a crooked seam. It swells with each blow, tears, and curls outwards
  const NX = 14
  const NY = 26
  const seam = (y: number) => 0.3 * Math.sin(y * 2.3 + 0.6) + 0.2 * Math.sin(y * 6.1) + 0.12 * Math.sin(y * 13.7 + 2)
  const BLOWS = [[-0.8, 1.8, 0.95, 0.4], [0.9, 2.7, 1, 0.5], [0.05, 2.2, 1.35, 0.85]]
  const sheets = [-1, 1].map((sd) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NX + 1) * (NY + 1) * 3), 3))
    const idx: number[] = []
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i; idx.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1) }
    g.setIndex(idx)
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#a7b2b9', side: THREE.DoubleSide }))
    m.frustumCulled = false
    cube.add(m)
    return { sd, g }
  })
  let bentAt = -9
  /** The steel, e seconds into the shot: whole at 0, open at the end. */
  const bend = (e: number) => {
    const live = e > HITS[0] && e < BREAK + 1
    const key = live ? e : e <= HITS[0] ? 0 : 99
    if (key === bentAt) return
    bentAt = key
    const amp = BLOWS.map((b, i) => { const d = e - HITS[i]; return d <= 0 ? 0 : b[3] * (1 - Math.exp(-d * 20)) * (1 + (still ? 0 : 0.2 * Math.exp(-d * 7) * Math.cos(d * 26))) })
    const o = Math.max(0, Math.min(1, (e - BREAK) / 0.6))
    const open = 1 - (1 - o) ** 3
    for (const { sd, g } of sheets) {
      const p = g.attributes.position as THREE.BufferAttribute
      let n = 0
      for (let j = 0; j <= NY; j++) {
        const y = (j / NY) * 5.2
        const w = 2.6 + seam(y) * -sd
        const K = open * (1 - 0.86 * smooth(3.1, 5.1, y)) * 2.2
        for (let i = 0; i <= NX; i++, n++) {
          const u = i / NX
          const x0 = sd * (2.6 - u * w)
          let d = 0
          for (const [k, b] of BLOWS.entries()) d += amp[k] * Math.exp(-((x0 - b[0]) ** 2 + (y - b[1]) ** 2) / (b[2] * b[2]))
          const edge = Math.min(1, Math.min(2.6 - Math.abs(x0), y, 5.2 - y) / 0.5)
          const run = K < 0.01 ? u * w : (w * Math.sin(K * u)) / K
          const off = K < 0.01 ? 0 : (w * (1 - Math.cos(K * u))) / K
          p.setXYZ(n, sd * (2.6 - run), y, -2.6 - off - d * edge * (1 - open * 0.7))
        }
      }
      p.needsUpdate = true
      g.computeVertexNormals()
    }
  }
  const dark = new THREE.Mesh(new THREE.BoxGeometry(5.1, 5.1, 5.1).translate(0, 2.56, 0.02), new THREE.MeshBasicMaterial({ color: '#12171b', side: THREE.BackSide }))
  cube.add(dark)
  const lid = new THREE.Mesh(box, lit('#c6ced2'))
  lid.scale.set(5.4, 0.2, 5.4)
  lid.position.y = 5.2
  cube.add(lid)
  cube.position.set(0, Y0 + 0.38, 6)
  // a painted square nobody crosses
  const mark = lit('#d8b23c')
  for (const [px, pz, sx, sz] of [[0, -5, 10.2, 0.22], [0, 5, 10.2, 0.22], [-5, 0, 0.22, 10], [5, 0, 0.22, 10]]) {
    const m = new THREE.Mesh(box, mark)
    m.scale.set(sx, 0.03, sz)
    m.position.set(px, Y0 + 0.38, 6 + pz)
    yard.add(m)
  }
  // the pressure sensors of the floor, drawn on the lid: ten by ten plates, lit by whatever stands on them
  const PN = 10
  const pads = new Float32Array(PN * PN)
  const pc = document.createElement('canvas')
  pc.width = pc.height = 400
  const pt = new THREE.CanvasTexture(pc)
  pt.colorSpace = THREE.SRGBColorSpace
  pt.anisotropy = 4
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 4.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: pt, fog: false }))
  panel.position.y = 5.42
  cube.add(panel)
  let felt = -1
  /** walk: up and down by the east wall. corner: all the weight in one place, trembling. blow: he runs at the
   *  north wall, `at` 0 far … 1 against it. off: nobody on it. */
  const floor = (what: 'walk' | 'corner' | 'blow' | 'off', now: number, at = 0) => {
    const n = still ? 0 : Math.floor(now / (what === 'blow' ? 70 : 260))
    if (felt === n && what !== 'off' && !still) return
    if (what === 'off' && felt === -2) return
    felt = what === 'off' ? -2 : n
    for (let i = 0; i < pads.length; i++) pads[i] *= what === 'corner' ? 0.97 : what === 'blow' ? 0.86 : 0.8
    const put = (x: number, y: number, v: number) => (pads[y * PN + x] = Math.max(pads[y * PN + x], v))
    if (what === 'off') pads.fill(0)
    else if (what === 'walk') {
      const row = (k: number) => { const u = ((k % 16) + 16) % 16; return 1 + (u < 8 ? u : 15 - u) }
      if (still) for (let k = 0; k < 7; k++) put(8 - (k % 2), row(k), 0.25 + k * 0.12)
      else { const k = Math.floor(n / 2); put(8 - (k % 2), row(k), 1); put(8 - ((k + 1) % 2), row(k - 1), 0.6) }
    } else if (what === 'blow') {
      const y = Math.round(mix(6, 0, at))
      for (const [px, py, v] of [[4, y, 1], [5, y, 1], [4, y + 1, 0.6], [5, y + 1, 0.6]]) put(px, py, v)
      if (at > 0.9) for (const px of [2, 3, 6, 7]) put(px, 0, 0.45)
    } else {
      for (let k = 0; k < 8; k++) put(8 - (k % 2), 1 + k, 0.16)
      const sh = () => (still ? 0 : (Math.random() - 0.5) * 0.12)
      for (const [x, y, v] of [[8, 2, 0.95], [7, 2, 0.8], [8, 3, 0.8], [9, 2, 0.5], [8, 1, 0.5], [7, 3, 0.4]]) pads[y * PN + x] = v + sh()
    }
    const g = pc.getContext('2d')!
    g.fillStyle = '#1d2429'
    g.fillRect(0, 0, 400, 400)
    for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) {
      const v = Math.min(1, pads[y * PN + x])
      g.fillStyle = v < 0.02 ? '#36424a' : `rgb(${mix(54, 255, v)} ${mix(66, 206, v)} ${mix(74, 150, v)})`
      g.fillRect(x * 40 + 3, y * 40 + 3, 34, 34)
    }
    pt.needsUpdate = true
  }
  yard.add(cube)
  for (const [px, pz, s0, s1, s2] of [[-26, 10, 14, 5, 30], [24, 20, 12, 7, 18], [22, -4, 9, 4, 12]]) {
    const b = new THREE.Mesh(box, lit('#7e868b'))
    b.scale.set(s0, s1, s2)
    b.position.set(px, ground(px, pz) - 0.4, pz)
    const tp = new THREE.Mesh(box, lit('#e3e9ec'))
    tp.scale.set(s0 + 0.5, 0.5, s2 + 0.5)
    tp.position.set(px, b.position.y + s1, pz)
    yard.add(b, tp)
  }
  const lamps: { g: THREE.Group; d: THREE.Object3D; x: number; k: number }[] = []
  for (const [px, pz] of [[-12, -8], [-12, 18], [12, 18]]) {
    const m = new THREE.Mesh(box, lit('#4c5459'))
    m.scale.set(0.3, 9, 0.3)
    m.position.set(px, Y0, pz)
    const arm = new THREE.Mesh(box, lit('#4c5459'))
    arm.scale.set(1.9, 0.22, 0.22)
    arm.position.set(px - Math.sign(px) * 0.8, Y0 + 9, pz)
    const h = new THREE.Group()
    h.position.set(px - Math.sign(px) * 1.5, Y0 + 9, pz)
    const rod = new THREE.Mesh(box, lit('#4c5459'))
    rod.scale.set(0.1, 0.8, 0.1)
    rod.position.y = -0.8
    const bulb = new THREE.Mesh(box, glow('#fff1d0'))
    bulb.scale.set(1.1, 0.42, 0.7)
    bulb.position.y = -1.2
    h.add(rod, bulb)
    const d = new THREE.Mesh(disc, halo('#ffe0ac', 0.4))
    d.scale.setScalar(15)
    d.position.set(px * 0.85, Y0 + 0.5, pz * 0.9)
    yard.add(m, arm, h, d)
    lamps.push({ g: h, d, x: px * 0.85, k: 1 - lamps.length * 0.13 })
  }
  sc.add(yard)

  const person = (coat: string, legs: string, head: string, big = 1) => {
    const g = new THREE.Group()
    const cap3 = (rr: number, len: number) => new THREE.CapsuleGeometry(rr, len, 3, 7)
    const add = (geo: THREE.BufferGeometry, c: string, px: number, py: number, name = '') => {
      const m = new THREE.Mesh(geo, lit(c))
      m.position.set(px, py, 0)
      m.name = name
      g.add(m)
      return m
    }
    add(cap3(0.09, 0.62), legs, -0.12, 0.42)
    add(cap3(0.09, 0.62), legs, 0.12, 0.42)
    add(cap3(0.2, 0.4), coat, 0, 1.18).scale.set(1.15, 1, 0.8)
    add(cap3(0.065, 0.5).translate(0, -0.25, 0), coat, -0.3, 1.45).rotation.z = -0.12
    add(cap3(0.065, 0.5).translate(0, -0.25, 0), coat, 0.3, 1.45, 'arm').rotation.z = 0.12
    add(new THREE.SphereGeometry(0.16 * big, 10, 8), head, 0, 1.72 - (big - 1) * 0.12)
    return g
  }
  // the highway, the cars, the truck
  const way = new THREE.Group()
  const wz = -ROAD * U
  const WY = ground(0, wz)
  const strip = new THREE.PlaneGeometry(460, 13, 60, 1).rotateX(-Math.PI / 2)
  strip.translate(0, 0, wz)
  {
    const p = strip.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, Math.max(ground(p.getX(i), p.getZ(i)), ground(p.getX(i), wz)) + 0.32)
    strip.computeVertexNormals()
  }
  way.add(new THREE.Mesh(strip, lit('#3c4046')))
  inst(box, glow('#c9c8bd'), Array.from({ length: 44 }, (_, i) => ({ p: [(i - 22) * 6 + 3, WY + 0.34, wz], s: [2.6, 0.05, 0.22] })), way)
  const cars: { p: number[]; s: number[] }[] = []
  const heads: typeof cars = []
  const tails: typeof cars = []
  const pools: typeof cars = []
  for (let i = 0; i < 26; i++) {
    const left = i % 2 === 0
    const dir = left ? 1 : -1
    const px = dir * (-(13 + Math.floor(i / 2) * 8.4) + hash(i, 4) * 2)
    const pz = wz + (left ? 3 : -3)
    const y = ground(px, wz) + 0.4
    cars.push({ p: [px, y, pz], s: [4.1, 0.9, 1.8] }, { p: [px - dir * 0.3, y + 0.8, pz], s: [2.2, 0.7, 1.6] })
    heads.push({ p: [px + dir * 2.1, y + 0.4, pz - 0.6], s: [0.15, 0.3, 0.35] }, { p: [px + dir * 2.1, y + 0.4, pz + 0.6], s: [0.15, 0.3, 0.35] })
    tails.push({ p: [px - dir * 2.1, y + 0.4, pz - 0.6], s: [0.15, 0.25, 0.35] }, { p: [px - dir * 2.1, y + 0.4, pz + 0.6], s: [0.15, 0.25, 0.35] })
    pools.push({ p: [px + dir * 5.6, y + 0.25, pz], s: [9, 1, 4.4] })
  }
  const paint = inst(box, new THREE.MeshLambertMaterial({ color: '#fff' }), cars, way)
  cars.forEach((_, i) => paint.setColorAt(i, col(['#7d2f28', '#d9dadb', '#35506e', '#20262b', '#b9b08f'][Math.floor(hash(Math.floor(i / 2), 6) * 5)])))
  inst(box, glow('#fff4d2'), heads, way)
  inst(box, glow('#e23b2a'), tails, way)
  inst(disc, halo('#ffe9b8', 0.5), pools, way)
  const truck = new THREE.Group()
  {
    const add = (sx: number, sy: number, sz: number, px: number, py: number, c: string) => {
      const m = new THREE.Mesh(box, lit(c))
      m.scale.set(sx, sy, sz)
      m.position.set(px, py, 0)
      truck.add(m)
    }
    add(9, 2.9, 2.5, 1, 0.9, '#b4babd')
    add(2.4, 2.4, 2.4, -5.2, 0.5, '#24557a')
    add(12, 0.7, 1.9, -0.4, 0.3, '#23272b')
  }
  truck.position.set(0, WY + 0.4, wz + 3)
  way.add(truck)
  // the driver, with his coat over his head
  const man = person('#c86b2c', '#2d3640', '#d87a38', 1.7)
  man.position.set(-4.5, WY + 0.3, wz + 8.6)
  way.add(man)
  sc.add(way)

  // the river
  const water = new THREE.Mesh(new THREE.PlaneGeometry(520, 26).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#31506e', emissive: '#16263a' }))
  water.position.set(0, -1.7, -RIVER * U)
  sc.add(water)

  // the end of the line: the bridge, the road, the house, the lighthouse, the sea
  const cape = new THREE.Group()
  const hz = -DOOR * U
  const HY = ground(0, hz)
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#25405c', emissive: '#0f1d2e' }))
  sea.position.set(0, -8, hz - 120)
  cape.add(sea)
  const bz = -GULLY * U
  const by = Math.max(ground(0, bz + 11), ground(0, bz - 11))
  inst(box, lit('#8a7355'), Array.from({ length: 24 }, (_, i) => ({ p: [0, by + 0.05, bz + 11 - i * 0.95], s: [3.6, 0.16, 0.8] })), cape)
  inst(box, lit('#6b5840'), [-1.8, 1.8].flatMap((px) => [{ p: [px, by + 1, bz], s: [0.14, 0.14, 23] }, ...Array.from({ length: 7 }, (_, i) => ({ p: [px, by - 0.2, bz + 11 - i * 3.7], s: [0.16, 1.35, 0.16] }))]), cape)
  const road = new THREE.PlaneGeometry(2.8, 300, 1, 100).rotateX(-Math.PI / 2)
  road.translate(0, 0, hz + 148.6)
  {
    const p = road.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)) + 0.14)
    road.computeVertexNormals()
  }
  cape.add(new THREE.Mesh(road, lit('#a8987a')))
  const home = new THREE.Group()
  home.position.set(0, HY, hz)
  const wall = lit('#e6e1d6')
  const part = (sx: number, sy: number, sz: number, px: number, py: number, pz: number, m: THREE.Material) => {
    const o = new THREE.Mesh(box, m)
    o.scale.set(sx, sy, sz)
    o.position.set(px, py, pz)
    home.add(o)
    return o
  }
  // the front has a hole of one metre by two, for the door
  part(4.1, 3.1, 0.3, -2.55, 0, 0, wall)
  part(4.1, 3.1, 0.3, 2.55, 0, 0, wall)
  part(1.05, 1.1, 0.3, 0, 2, 0, wall)
  part(0.3, 3.1, 7, -4.45, 0, -3.5, wall)
  part(0.3, 3.1, 7, 4.45, 0, -3.5, wall)
  part(9.2, 3.1, 0.3, 0, 0, -7, wall)
  part(9.2, 0.1, 7, 0, 0, -3.5, lit('#6e5a44'))
  const top = new THREE.Mesh(roof, lit('#8d4a38'))
  top.scale.set(9.9, 4.6, 8.4)
  top.position.set(0, 3.1, -3.5)
  home.add(top)
  part(1.1, 1.1, 0.08, -2.6, 1.1, 0.18, glow('#ffce82'))
  part(1.1, 1.1, 0.08, 2.6, 1.1, 0.18, glow('#ffce82'))
  const hinge = new THREE.Group()
  hinge.position.set(-0.5, 0.05, 0.1)
  const leaf = new THREE.Mesh(box, lit('#2f5a6c'))
  leaf.scale.set(1, 1.95, 0.08)
  leaf.position.set(0.5, 0, 0)
  hinge.add(leaf)
  home.add(hinge)
  const inside = part(1.0, 1.95, 0.05, 0, 0.05, -0.3, glow('#e9a24c'))
  const spill = new THREE.Mesh(disc, halo('#ffbf6b', 0.55))
  spill.scale.set(5, 1, 7)
  spill.position.set(0, 0.22, 3)
  home.add(spill)
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.3, 15, 16).translate(0, 7.5, 0), wall)
  tower.position.set(-9.5, -0.3, -9)
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 2.05, 3, 16).translate(0, 7.5, 0), lit('#a33a2c'))
  band.position.copy(tower.position)
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.7, 10).translate(0, 15.6, 0), glow('#fff0c4'))
  lantern.position.copy(tower.position)
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.4, 12).translate(0, 17.2, 0), lit('#a33a2c'))
  cap.position.copy(tower.position)
  const beam = new THREE.Group()
  beam.position.set(-9.5, 16.1, -9)
  for (const s of [1, -1]) {
    const b = new THREE.Mesh(new THREE.ConeGeometry(6, 90, 16, 1, true).rotateZ(Math.PI / 2).translate(-45, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))
    b.rotation.y = s > 0 ? 0 : Math.PI
    beam.add(b)
  }
  home.add(tower, band, lantern, cap, beam)
  cape.add(home)
  // three people with a bag
  const crew = new THREE.Group()
  for (let i = 0; i < 3; i++) {
    const p = person('#26343f', '#1b242c', '#3c4a54')
    p.position.set(0, 0, i * 0.85)
    crew.add(p)
  }
  const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.55, 8), lit('#8a6a43'))
  sack.position.set(-0.4, 1.05, 0)
  crew.add(sack)
  cape.add(crew)
  const torch = new THREE.Mesh(disc, halo('#fff0c0', 0.9))
  torch.scale.setScalar(5)
  cape.add(torch)
  sc.add(cape)

  // ---------------------------------------------------------------- him, his trail, the weather
  const he = figure()
  sc.add(he.root)
  const N = 90
  const tg = new THREE.BufferGeometry()
  const tp = new Float32Array(N * 2 * 3)
  tg.setAttribute('position', new THREE.BufferAttribute(tp, 3))
  tg.setIndex(Array.from({ length: N - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat())
  const tm = new THREE.MeshBasicMaterial({ color: '#4c5a68', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
  const trail = new THREE.Mesh(tg, tm)
  trail.frustumCulled = false
  sc.add(trail)
  const P = 150
  const pp = new Float32Array(P * 3).fill(-999)
  const pa = new Float32Array(P)
  const pv = Array.from({ length: P }, () => [0, 0, 0])
  const pg = new THREE.BufferGeometry()
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3))
  pg.setAttribute('a', new THREE.BufferAttribute(pa, 1))
  const pm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { c: { value: col('#fff') }, k: { value: 1 } },
    vertexShader: 'attribute float a; varying float v; uniform float k; void main(){ v = a; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = k * (2.6 - a * 1.6) / -p.z; }',
    fragmentShader: 'uniform vec3 c; varying float v; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c, v * .5 * smoothstep(1., .1, d)); }',
  })
  const puffs = new THREE.Points(pg, pm)
  puffs.frustumCulled = false
  sc.add(puffs)
  let pn = 0
  const puff = (x: number, y: number, z: number, big = 1) => {
    const i = pn++ % P
    pp.set([x, y, z], i * 3)
    pa[i] = 1
    pv[i] = [(Math.random() - 0.5) * 5 * big, (1 + Math.random() * 3) * big, (Math.random() - 0.2) * 5 * big]
  }
  const DN = 420
  const dp = new Float32Array(DN * 6)
  const drops = Array.from({ length: DN }, () => [(Math.random() - 0.5) * 80, Math.random() * 46, (Math.random() - 0.5) * 90])
  const dg = new THREE.BufferGeometry()
  dg.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  const dm = new THREE.LineBasicMaterial({ color: '#c8d8ee', transparent: true, opacity: 0, fog: false })
  const wet = new THREE.LineSegments(dg, dm)
  wet.frustumCulled = false
  sc.add(wet)

  // ---------------------------------------------------------------- the camera and the clock
  let dead = false
  let door: { room: Room; d: Doorway } | null = null
  let held = false
  let vt = -1
  let last = performance.now()
  let phase = 0
  let waited = false
  let shot = 0
  let raf = 0
  let shaken = 0
  let began: { eye: THREE.Vector3; aim: THREE.Vector3 } | null = null
  const eye = new THREE.Vector3()
  const aim = new THREE.Vector3()
  const want = new THREE.Vector3()
  const wantAim = new THREE.Vector3()
  let cut = true
  let side = 0
  let rise = 0
  const a1 = new THREE.Color()
  // the map slides up over the foot of the picture. The canvas keeps the height of the whole stage and only the
  // part that is drawn changes: taking a new canvas at every frame of that slide stopped the run for half a second
  let W = 0
  let H = 0
  const size = () => {
    const w = Math.max(1, host.clientWidth)
    const h = Math.max(1, host.clientHeight)
    const full = Math.max(h, host.parentElement?.clientHeight ?? 0)
    if (w !== W || full !== H) {
      W = w
      H = full
      r.setSize(W, H, false)
      r.domElement.style.height = `${H}px`
    }
    r.setViewport(0, H - h, w, h)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    pm.uniforms.k.value = h * r.getPixelRatio() * 1.5
  }
  let looked = false
  // a resized canvas is empty until it is drawn again, and that would show as a blink
  const ro = new ResizeObserver(() => { size(); render(still) })
  ro.observe(host)
  size()

  function light(t: number) {
    let i = 0
    while (i < SKY.length - 2 && t > SKY[i + 1].t) i++
    const a = SKY[i]
    const b = SKY[i + 1]
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))
    const lerp = (o: THREE.Color, x: string, y: string) => o.set(x).lerp(a1.set(y), k)
    lerp(fog.color, a.fog, b.fog)
    ;(sc.background as THREE.Color).copy(fog.color)
    lerp(sun.color, a.sun, b.sun)
    lerp(hemi.color, a.up, b.up)
    lerp(hemi.groundColor, a.down, b.down)
    sun.intensity = mix(a.sunI, b.sunI, k) * 1.75
    hemi.intensity = mix(a.hemi, b.hemi, k) * 1.75
    const rain = smooth(196, 206, t) * (1 - smooth(250, 260, t))
    fog.near = mix(120, 70, rain)
    fog.far = mix(430, 250, rain)
    dm.opacity = rain * 0.5
    wet.visible = rain > 0.02
    lamp.intensity = mix(5.2, 3.6, t < 300 ? smooth(DOOR - 1, DOOR, t) : 0) * smooth(97, 100, t)
    lerp(tm.color, land(t).snow > 0.5 ? '#6f8298' : '#2d2a20', '#15181a')
  }
  function render(jump = false) {
    if (dead) return
    const now = performance.now()
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    const s = get()
    if (s.in) {
      if (door?.room !== s.in) {
        door?.d.stop()
        door = { room: s.in, d: doorway(r, s.in) }
      }
      cut = true
      return door.d.render(s.e, host.clientWidth, host.clientHeight, still)
    }
    held = !!s.hold
    if (held) cut = true
    const out = s.mode === 'out'
    const e = out ? s.e : s.mode === 'calm' ? 0 : 99
    if (out) vt = Math.max(0, -placeAt(e) / U)
    else if (vt < 0 || Math.abs(s.t - vt) > 3 || still) {
      if (Math.abs(s.t - vt) > 3) cut = true
      vt = s.t
    } else vt += (s.t - vt) * Math.min(1, dt * 9)
    const atDoor = s.t >= DOOR
    const wait = s.mode === 'calm' || (out && e <= BREAK)
    if (s.mode === 'calm' && !waited) cut = true
    waited = s.mode === 'calm'
    if (!out) began = null
    const t = wait ? 0 : vt
    const z = wait ? 4.5 : out ? placeAt(e) : -(t * U) + (atDoor ? 1.0 : smooth(0, 1, 1 - t) * 4.5 + (t > DOOR - 0.5 && t < 300 ? (t - DOOR + 0.5) * 2 : 0))
    // once he is over the highway the plane looks back for a moment: the truck, the driver, the hole he left
    const back = s.mode === 'her' && t > ROAD + 0.8 && t < ROAD + 12
    if (back !== looked) { looked = back; cut = true }
    const fz = back ? wz - 2 : z
    around(fz, cut || still || jump)
    light(t)
    const speed = t >= SLOW && t < 300 ? 9 : 17
    phase += dt * (wait ? 5 : out ? 4 + 13 * Math.min(1, paceAt(e) / 30) : speed)
    const y = wait || t < 0.21 ? Y0 + 0.4 : t < 0.3 ? mix(Y0 + 0.4, ground(0, z), (t - 0.21) / 0.09) : Math.abs(t - GULLY) * U < 11 ? by + 0.2 : ground(0, z) + (t > DOOR - 1 ? 0.05 : 0)
    he.root.position.set(0, y, z)
    he.root.visible = s.mode !== 'lost' && !wait
    if (s.mode === 'sat') he.pose('sit', phase * 0.2)
    else if (atDoor) he.pose('stoop', 0, smooth(0.2, 1.2, s.d))
    else he.pose('run', phase, 1, out ? 1 - smooth(BREAK + 1.5, BREAK + 2.7, e) : 0)
    he.root.rotation.y = s.mode === 'sat' ? 0.5 : 0
    if (s.mode === 'sat') he.root.position.z = z + 0.9
    he.bag.visible = s.mode === 'sat'

    // the cube
    if (t < 9) {
      bend(e)
      if (s.mode === 'calm' || (out && e < STOP)) floor('walk', now)
      else if (!out || e > BREAK) floor('off', now)
      else if (e < HITS[0] - 0.5) floor('corner', now)
      else {
        // back a few steps, then at the wall again
        const hit = HITS.concat(BREAK).find((h) => e < h + 0.12) ?? BREAK
        floor('blow', now, 1 - Math.min(1, Math.max(0, hit - e) / 0.5))
      }
      for (const l of lamps) {
        let a = 0
        if (!still && e < 99) for (const [i, h] of [...HITS, BREAK].entries()) if (e > h) a += (0.12 + i * 0.05) * l.k * Math.exp(-(e - h) * 1.1) * Math.sin((e - h) * 5.2)
        l.g.rotation.z = a
        l.d.position.x = l.x + a * 9
      }
      // dust and old snow come off the roof with each blow
      if (out && !still) for (const [i, h] of [...HITS, BREAK].entries()) if (e >= h && shaken < h) {
        shaken = h
        for (let n = 0; n < 10 + i * 8; n++) puff((Math.random() - 0.5) * 5.6, Y0 + 5.7, 3.3 + Math.random() * 0.6, 0.5 + i * 0.1)
        if (i === 3) for (let n = 0; n < 24; n++) puff((Math.random() - 0.5) * 3, Y0 + 0.8 + Math.random() * 3, 3, 1.2)
      }
      if (!out) shaken = 0
    }
    yard.visible = t < 9
    way.visible = Math.abs(t - ROAD) < 13
    water.visible = Math.abs(t - RIVER) < 11
    cape.visible = t > 266 && t < 300
    for (const [i, w] of towns.entries()) {
      w.g.visible = Math.abs(t - w.t) < 11
      if (!w.g.visible) continue
      const e = s.mode === 'lost' ? 1 : s.empty[i]
      w.win.count = Math.max(e >= 1 ? 3 : 8, Math.round(w.n * (1 - e)))
      w.pools.count = Math.max(e >= 1 ? 1 : 3, Math.round(w.pools.instanceMatrix.count * (1 - e)))
      for (const h of w.hit) {
        const k = smooth(0, 9, h.z - z)
        if (k > 0 && k < 0.4 && !still) for (let n = 0; n < 2; n++) puff((Math.random() - 0.5) * 9, h.o.position.y + Math.random() * 4, h.z + (Math.random() - 0.5) * 6, 1.7)
        h.o.scale.y = 1 - k * 0.72
        h.o.rotation.set(-k * 0.16, k * 0.2, h.side * k * 0.24)
      }
    }
    for (const p of pieces.values()) for (const f of p.falls) {
      const k = smooth(-0.5, 9, f.z - z)
      f.o.rotation.set(-k * 1.25, 0, f.side * k * 0.7)
    }
    if (way.visible) {
      const k = smooth(-1, 11, truck.position.z - z)
      truck.rotation.set(-k * (Math.PI / 2), k * 0.42, 0)
      truck.position.y = WY + 0.4 + Math.sin(k * Math.PI) * 1.2 + k * 1.2
      truck.position.z = wz + 3 - k * 6
      if (k > 0 && k < 0.7 && !still) puff((Math.random() - 0.5) * 6, WY + 1, wz, 1.4)
      man.position.x = cam.aspect < 0.9 ? 4 : -3.5 // in the picture on a phone too
      man.getObjectByName('arm')!.rotation.z = 2.7 + Math.sin(now / 260) * 0.7
    }
    if (cape.visible) {
      const lost = s.mode === 'lost'
      const posts: Record<string, [number, number]> = { bridge: [0, bz - 6], road: [3.4, hz + 92], door: [1.75, hz + 0.75], '': [40, hz + 40] }
      const [cx, cz] = posts[s.post] ?? posts['']
      crew.visible = !lost && !!s.post
      const beside = s.post === 'door'
      crew.position.set(cx + (s.mode === 'sat' ? 0.5 : 0), s.post === 'bridge' ? by + 0.2 : ground(cx, cz), cz + (s.mode === 'sat' ? 1.2 : 0))
      crew.rotation.y = beside ? Math.PI / 2 : s.post === 'bridge' ? Math.PI / 2 : 0
      if (s.post === 'bridge') crew.position.x = -0.85
      sack.visible = s.bag && s.mode !== 'sat'
      torch.visible = lost && s.post !== ''
      torch.position.set(cx + 1, crew.position.y + 0.3, cz + 1)
      // Ivone leaves the door open: that is why he bends down instead of coming through the wall
      hinge.rotation.y = 1.9
      inside.visible = true
      ;(spill.material as THREE.MeshBasicMaterial).opacity = lost ? 0.62 + (still ? 0 : Math.sin(now / 700) * 0.14) : 0.6
      beam.rotation.y = still ? 0.6 : now / 2600
    }

    // the furrow behind him, following the ground
    const head = back ? Math.max(z, wz - 44) : z
    const from = Math.min(3, head + N * 2)
    for (let i = 0; i < N; i++) {
      const tz = Math.min(from, head + i * 2 + 0.6)
      const w = (0.85 + hash(Math.round(tz / 2), 3) * 0.35) * (i < 2 ? 0.5 : 1)
      const ty = (Math.abs(-tz / U - GULLY) * U < 11 ? by + 0.24 : ground(0, tz)) + 0.13
      tp.set([-w, ty, tz, w, ty, tz], i * 6)
    }
    tg.attributes.position.needsUpdate = true
    trail.visible = !wait && (t < DOOR - 1 || t > 300)
    const l = land(t)
    pm.uniforms.c.value.set(l.snow > 0.4 ? '#f4f8fb' : '#cfc4a8').multiplyScalar(t > 130 ? 0.85 : 1)
    if (!wait && !atDoor && (s.mode === 'her' || s.mode === 'you' || (out && e > BREAK + 0.7)) && !still) for (let i = 0; i < (Math.abs(t - RIVER) * U < 8 ? 6 : 2); i++) puff((Math.random() - 0.5) * 0.9, y + 0.15, z + Math.random() * 1.4, Math.abs(t - RIVER) * U < 8 ? 1.8 : 0.8)
    for (let i = 0; i < P; i++) {
      if (pa[i] <= 0) continue
      pa[i] = Math.max(0, pa[i] - dt * 0.95)
      const v = pv[i]
      v[1] -= dt * 3
      for (let k = 0; k < 3; k++) pp[i * 3 + k] += v[k] * dt
      if (pa[i] === 0) pp[i * 3 + 1] = -999
    }
    pg.attributes.position.needsUpdate = pg.attributes.a.needsUpdate = true

    // a plane circles: slowly, and closer when there is something to see
    const tall = cam.aspect < 0.9
    const by0 = Math.min(...TOWNS.map((w) => Math.abs(t - w.at)), Math.abs(t - ROAD) + 1)
    let D = mix(96, 48, smooth(1.2, 5, by0)) * 0.9
    let el = 0.66
    let az = 0.42 + (still ? 0 : Math.sin(now / 17000) * 0.22) // he runs to -z: this is always behind him
    let lead = tall ? 5 : 9
    const cape1 = t < 300 // past that he is on his way to the visitor
    if (t > 276 && cape1) { D = mix(D, 46, smooth(276, 286, t)); az = mix(az, 0.42, smooth(276, 284, t)); lead = 7 }
    if (t > DOOR - 1.5 && cape1) { D = mix(46, 17, smooth(DOOR - 1.5, DOOR, t)); el = mix(0.66, 0.36, smooth(DOOR - 1.5, DOOR, t)); lead = mix(7, 0.5, smooth(DOOR - 1.5, DOOR, t)) }
    if (s.mode === 'sat') { D = 15; el = 0.34; lead = 0.3; az = 0.62 }
    if (s.mode === 'lost' && s.house) { D = 22; el = 0.3; lead = 0; az = 0.5 }
    if (!wait && t < 2.5) { D = mix(34, D, smooth(0.2, 2.5, t)); el = mix(0.6, 0.66, t / 2.5) }
    if (back) { D = tall ? 50 : 40; lead = 0; el = 0.62; az = 0.5 + (still ? 0 : Math.sin(now / 17000) * 0.2) }
    if (tall && s.mode !== 'calm' && !out) D *= (s.mode === 'sat' || (s.mode === 'lost' && s.house)) ? 1.5 : 1.16
    let ty = (back ? WY : y) + 1.2
    let tz = fz - lead
    let tx = 0
    if (s.mode === 'lost' && s.house) {
      // what is left: the place where they waited, or the open door
      const on = s.post === 'bridge'
      ty = on ? by + 0.6 : HY + 1.5
      tz = on ? bz - 5 : hz
      if (!on && s.post === '') tx = 0
    }
    wantAim.set(tx, ty, tz)
    want.set(tx + Math.sin(az) * Math.cos(el) * D, ty + Math.sin(el) * D, tz + Math.cos(az) * Math.cos(el) * D)
    want.y = Math.max(want.y, ground(want.x, want.z) + 5)
    let k0 = 1
    if (s.mode === 'calm' || out) {
      // the cube from the north-east, with the wall that will give way in the light. Then the camera swings round
      // behind him as he goes, up to where the plane is: by END it is exactly where the hunt wants it
      k0 = out ? smooth(BREAK - 0.5, END, e) : 0
      const low = out ? smooth(1.2, HITS[0], e) : 0
      const cd = mix(37, 27, low) * (tall ? 1.5 : 1)
      const ce = mix(0.86, 0.46, low)
      const ca = 2.45 + (still || out ? 0 : Math.sin(now / 9000) * 0.05)
      const a = mix(ca, az, k0)
      const l = mix(ce, el, k0)
      const d = mix(cd, D * (tall ? 1.16 : 1), k0)
      const f = out ? smooth(BREAK, BREAK + 1.5, e) : 0
      // seen from the side he stays in the middle; the look ahead comes with the plane
      wantAim.set(0, mix(Y0 + 2.7, ty, f), mix(6, tz + lead * (1 - k0 * k0), f))
      want.set(Math.sin(a) * Math.cos(l) * d, wantAim.y + Math.sin(l) * d, wantAim.z + Math.cos(a) * Math.cos(l) * d)
      want.y = Math.max(want.y, ground(want.x, want.z) + 5)
      if (out && !still) {
        // from wherever the picture was
        if (!began) began = cut ? { eye: new THREE.Vector3(), aim: new THREE.Vector3() } : { eye: eye.clone().sub(want), aim: aim.clone().sub(wantAim) }
        const q = Math.max(0, 1 - e / 2) ** 2
        want.addScaledVector(began.eye, q)
        wantAim.addScaledVector(began.aim, q)
      }
    }
    if (cut || still || out) { eye.copy(want); aim.copy(wantAim); cut = false }
    else {
      // along the line it never lags; sideways and up it drifts like an aircraft
      const k = Math.min(1, dt * 1.6)
      eye.z += want.z - eye.z
      eye.x += (want.x - eye.x) * k
      eye.y += (want.y - eye.y) * k
      aim.z = wantAim.z
      aim.x += (wantAim.x - aim.x) * k
      aim.y += (wantAim.y - aim.y) * Math.min(1, dt * 3)
    }
    cam.position.copy(eye)
    if (!still) cam.position.y += Math.sin(now / 900) * 0.12
    cam.lookAt(aim)
    // he is kept clear of the words: higher up, and to one side when something lies on the table
    const vw = host.clientWidth
    const vh = host.clientHeight
    const sheet = !!host.parentElement?.classList.contains('has-sheet')
    const noted = s.mode === 'sat' || s.mode === 'lost' || (tall && s.mode === 'you' && sheet)
    side += ((tall ? 0 : sheet ? 0.24 : noted ? -0.03 : -0.17) - side) * (still ? 1 : Math.min(1, dt * 4))
    rise += ((k0 < 0.5 ? (tall ? 0.12 : 0) : tall ? (noted ? 0.24 : 0.06) : 0.1) - rise) * (still ? 1 : Math.min(1, dt * 4))
    cam.setViewOffset(vw, vh, vw * side, vh * rise, vw, vh)
    sun.position.set(-90, mix(34, 90, smooth(90, 150, t)), fz - 60)
    sun.target.position.set(0, 0, fz)
    lamp.position.set(eye.x * 0.8, eye.y + 14, eye.z)
    lamp.target.position.set(0, back ? WY : y, fz - 2)
    if (k0 < 1 && t < 9) { lamp.intensity = 3.2 * (1 - k0); lamp.position.set(2, Y0 + 40, 9.5); lamp.target.position.set(0, Y0, 6) }
    lamp.angle = k0 < 1 && t < 9 ? 0.075 : Math.atan((s.mode === 'lost' && s.house ? 7 : 11) / Math.max(20, lamp.position.distanceTo(lamp.target.position)))
    if (wet.visible) {
      for (let i = 0; i < DN; i++) {
        const q = drops[i]
        q[1] -= dt * 60
        if (q[1] < 0) q[1] += 46
        const wx = q[0] + aim.x
        const wz2 = q[2] + fz + 10
        dp.set([wx, y + q[1], wz2, wx + 0.35, y + q[1] + 1.9, wz2], i * 6)
      }
      dg.attributes.position.needsUpdate = true
    }
    r.render(sc, cam)
  }
  const loop = () => {
    if (dead) return
    raf = requestAnimationFrame(loop)
    if (document.hidden || (held && get().hold)) return void (last = performance.now())
    if (still) {
      const now = performance.now()
      if (now - shot < 4000) return
      shot = now
      host.classList.remove('is-shot')
      void host.offsetWidth
      host.classList.add('is-shot')
    }
    render()
  }
  // everything he meets on the way is got ready now, so nothing stops the picture later
  r.compile(sc, cam)
  render(true)
  shot = performance.now()
  loop()
  trash.push(() => {
    door?.d.stop()
    sc.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose())
    })
    r.dispose()
    r.forceContextLoss()
    r.domElement.remove()
  })
  return {
    frame() { cut = true; render(true) },
    stop() {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      trash.forEach((f) => f())
    },
  }
}
