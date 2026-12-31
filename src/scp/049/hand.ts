// A hand with bones. One skin over a palm, four fingers of three joints and a thumb, so that it can close on itself,
// open one finger at a time, hold a pen and rest on wood. His is longer and thinner than yours.
// Rest: wrist at the origin, fingers along +z, back of the hand up, thumb towards -x (a left hand; a right one is mirrored).
import * as THREE from 'three'
import { ball, limb, sculpt, type Prim, type V3 } from '../../ui/sdf-mesh'

export interface Build { knuckle: { x: number; y: number; z: number; yaw: number; l: V3; r: number }[]; tip: number; wide: number; thumb: { at: V3; l: V3; r: number } }
export const HIS: Build = {
  knuckle: [
    { x: -0.0315, y: 0.004, z: 0.096, yaw: -0.13, l: [0.05, 0.033, 0.028], r: 0.0094 },
    { x: -0.0098, y: 0.007, z: 0.101, yaw: -0.03, l: [0.056, 0.037, 0.029], r: 0.0096 },
    { x: 0.0122, y: 0.005, z: 0.096, yaw: 0.07, l: [0.051, 0.035, 0.028], r: 0.0092 },
    { x: 0.0318, y: 0.0, z: 0.086, yaw: 0.2, l: [0.041, 0.026, 0.024], r: 0.0082 },
  ],
  tip: 0.5, wide: 0.92, thumb: { at: [-0.022, -0.006, 0.022], l: [0.048, 0.039, 0.032], r: 0.0112 },
}
export const YOURS: Build = {
  knuckle: [
    { x: -0.0315, y: 0.004, z: 0.086, yaw: -0.12, l: [0.041, 0.026, 0.023], r: 0.0102 },
    { x: -0.0098, y: 0.007, z: 0.09, yaw: -0.03, l: [0.046, 0.029, 0.024], r: 0.0104 },
    { x: 0.0122, y: 0.005, z: 0.086, yaw: 0.07, l: [0.042, 0.027, 0.023], r: 0.0099 },
    { x: 0.032, y: 0.0, z: 0.077, yaw: 0.19, l: [0.033, 0.021, 0.02], r: 0.0088 },
  ],
  tip: 0.84, wide: 1, thumb: { at: [-0.022, -0.006, 0.02], l: [0.042, 0.032, 0.027], r: 0.0124 },
}
/** Thumb at rest: turned out, and rolled so that it closes across the palm. */
const OUT = -0.72
const ROLL = 0.95

/** Three bends for each finger and how far it leans sideways; for the thumb: turn, dip, two bends and its roll. */
export interface Shape { f: [number, number, number, number][]; t: [number, number, number, number, number] }
export const SHAPES = {
  fist: { f: [[1.2, 1.62, 0.85, 0.02], [1.24, 1.66, 0.85, 0], [1.28, 1.64, 0.85, -0.03], [1.3, 1.6, 0.8, -0.1]], t: [-0.02, 0.16, 0.5, 0.75, 1.0] },
  flat: { f: [[0.14, 0.3, 0.2, 0.02], [0.14, 0.3, 0.2, 0], [0.16, 0.32, 0.2, -0.02], [0.18, 0.34, 0.2, -0.04]], t: [-0.5, 0.1, 0.16, 0.2, 0.9] },
  yours: { f: [[0.06, 0.2, 0.14, 0.02], [0.06, 0.2, 0.14, 0], [0.08, 0.22, 0.14, -0.02], [0.1, 0.22, 0.14, -0.03]], t: [-0.06, 0.1, 0.1, 0.12, 0.9] },
  loose: { f: [[0.34, 0.55, 0.32, 0.03], [0.38, 0.6, 0.34, 0], [0.42, 0.64, 0.36, -0.03], [0.46, 0.66, 0.36, -0.08]], t: [-0.36, 0.2, 0.26, 0.36, 0.95] },
  reach: { f: [[-0.1, 0.22, 0.16, -0.05], [-0.04, 0.24, 0.18, 0], [0.0, 0.28, 0.2, 0.04], [0.02, 0.32, 0.22, 0.1]], t: [-0.95, -0.04, 0.12, 0.2, 0.8] },
  pen: { f: [[0.66, 0.8, 0.34, 0.1], [0.86, 0.98, 0.42, 0.03], [1.12, 1.24, 0.6, -0.02], [1.2, 1.26, 0.6, -0.1]], t: [0.12, 0.42, 0.42, 0.42, 1.35] },
  palm: { f: [[0.1, 0.16, 0.12, -0.02], [0.08, 0.18, 0.12, 0], [0.1, 0.2, 0.13, 0.02], [0.13, 0.22, 0.14, 0.05]], t: [-0.72, 0.02, 0.1, 0.12, 0.7] },
} satisfies Record<string, Shape>
/** A finger laid on the wood keeps these two bends; the first is worked out from the height of the hand. */
const LAID: [number, number][] = [[0.34, 0.22], [0.36, 0.22], [0.36, 0.22], [0.3, 0.2]]
/** The thumb when it is open: out to the side. */
const THUMB_OUT: Shape['t'] = [-0.5, 0.3, 0.04, 0.1, 0.75]

const X = new THREE.Vector3(1, 0, 0)
const q1 = new THREE.Quaternion()
const q2 = new THREE.Quaternion()
const v1 = new THREE.Vector3()
const v2 = new THREE.Vector3()
const eul = new THREE.Euler()
const smooth = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k) }

export class Hand {
  readonly root = new THREE.Group()
  readonly bones: THREE.Bone[] = []
  readonly skeleton: THREE.Skeleton
  private readonly palm = new THREE.Bone()
  private readonly fore = new THREE.Bone()
  private readonly fing: THREE.Bone[][] = []
  /** What each joint is doing now, so that it can be eased towards what is asked. */
  private readonly now: number[][]
  constructor(readonly b: Build, readonly right: boolean) {
    this.root.scale.x = right ? -1 : 1
    this.root.add(this.palm, this.fore)
    this.bones.push(this.palm, this.fore)
    const chain = (at: V3, l: V3) => {
      const c = [new THREE.Bone(), new THREE.Bone(), new THREE.Bone()]
      c[0].position.set(...at)
      c[1].position.z = l[0]
      c[2].position.z = l[1]
      c[0].add(c[1])
      c[1].add(c[2])
      this.palm.add(c[0])
      this.fing.push(c)
      this.bones.push(...c)
    }
    b.knuckle.forEach((k) => chain([k.x * b.wide, k.y, k.z], k.l))
    chain(b.thumb.at, b.thumb.l)
    this.now = [...b.knuckle.map(() => [0, 0, 0, 0]), [0, 0, 0, 0, ROLL]]
    this.apply()
    this.root.scale.x = 1
    this.root.updateMatrixWorld(true)
    this.skeleton = new THREE.Skeleton(this.bones)
    this.root.scale.x = right ? -1 : 1
  }
  private apply() {
    this.now.forEach((n, i) => {
      const c = this.fing[i]
      if (i < 4) {
        c[0].quaternion.setFromEuler(eul.set(0, this.b.knuckle[i].yaw * (i === 3 ? 0.75 : 0.9) + n[3], 0)).multiply(q1.setFromAxisAngle(X, n[0]))
        c[1].quaternion.setFromAxisAngle(X, n[1])
        c[2].quaternion.setFromAxisAngle(X, n[2])
      } else {
        c[0].quaternion.setFromEuler(eul.set(n[1], OUT + n[0] + 0.0, n[4], 'YXZ'))
        eul.order = 'XYZ'
        c[1].quaternion.setFromAxisAngle(X, n[2])
        c[2].quaternion.setFromAxisAngle(X, n[3])
      }
    })
  }
  /** The skin, in the rest pose, and how much each bone carries of each point. */
  skin(m: number): THREE.BufferGeometry {
    this.root.scale.x = 1
    const keep = this.now.map((n) => [...n])
    this.now.forEach((n, i) => n.splice(0, n.length, ...(i < 4 ? [0, 0, 0, 0] : [0, 0, 0, 0, ROLL])))
    this.apply()
    const place = this.root.position.clone()
    const turn = this.root.quaternion.clone()
    this.root.position.set(0, 0, 0)
    this.root.quaternion.identity()
    this.root.updateMatrixWorld(true)
    const at = (o: THREE.Object3D, z = 0): V3 => v1.set(0, 0, z).applyMatrix4(o.matrixWorld).toArray() as V3
    const B = this.b
    const w = B.wide
    const p: Prim[] = [
      limb([-0.006 * w, 0.001, 0.0], [-0.027 * w, 0.004, 0.09], 0.019 * w, 0.0135, 0.02, m), limb([0, 0.002, 0.0], [-0.008 * w, 0.006, 0.094], 0.0195 * w, 0.014, 0.02, m),
      limb([0.004, 0.001, 0.0], [0.012 * w, 0.004, 0.09], 0.019 * w, 0.0135, 0.02, m), limb([0.01 * w, -0.001, 0.004], [0.029 * w, 0.0, 0.08], 0.018 * w, 0.0125, 0.02, m),
      ball([-0.022 * w, -0.011, 0.04], [0.0165, 0.013, 0.03], 0.016, m), ball([0.026 * w, -0.01, 0.036], [0.0135, 0.012, 0.032], 0.014, m),
      limb([0, 0.0, 0.012], [0, 0.0, -0.17], 0.0245 * w, 0.03, 0.016, m),
    ]
    const chains = this.fing.map((c, i) => {
      const l = i < 4 ? B.knuckle[i].l : B.thumb.l
      return { pts: [at(c[0]), at(c[1]), at(c[2]), at(c[2], l[2])], r: i < 4 ? B.knuckle[i].r : B.thumb.r }
    })
    chains.forEach(({ pts: [a, b, c, d], r }, i) => {
      const t = i === 4 ? 1.12 : 1
      p.push(limb(a, b, r * (i === 4 ? 1.3 : 1.12), r, i === 4 ? 0.012 : 0.006, m), limb(b, c, r * 1.0, r * 0.9, 0.003, m), limb(c, d, r * 0.92, r * B.tip * t, 0.003, m))
      p.push(ball(b, [r * 1.14, r * 1.14, r * 1.3], 0.004, m), ball(c, [r * 0.99, r * 1.0, r * 1.15], 0.003, m))
      if (i < 4) p.push(ball([a[0], a[1] + 0.0035, a[2]], [r * 1.18, r * 1.12, r * 1.5], 0.008, m))
    })
    // creases across the joints. Each: the joint, and the way its bone goes, one long
    const joints = chains.flatMap(({ pts }) => [1, 2].map((j) => {
      const e = pts[j]
      const n = pts[j + 1]
      return { e, n, L: Math.sqrt((n[0] - e[0]) ** 2 + (n[1] - e[1]) ** 2 + (n[2] - e[2]) ** 2) }
    }))
    const folds = (x: number, y: number, z: number) => {
      let s = 0
      for (const { e, n, L } of joints) {
        const [dx, dy, dz] = [x - e[0], y - e[1], z - e[2]]
        if (dx * dx + dy * dy + dz * dz >= 0.016 * 0.016) continue
        const u = (dx * (n[0] - e[0]) + dy * (n[1] - e[1]) + dz * (n[2] - e[2])) / L
        s += Math.cos(u * 1500) * 0.0006 * Math.exp(-u * u * 26000)
      }
      return s
    }
    const g = sculpt({ prims: p, min: [-0.125, -0.045, -0.2], max: [0.085, 0.045, 0.24], cell: 0.0031, bump: folds })
    // weights
    const P = g.attributes.position
    const idx = new Uint16Array(P.count * 4)
    const wt = new Float32Array(P.count * 4)
    for (let k = 0; k < P.count; k++) {
      const x = P.getX(k)
      const y = P.getY(k)
      const z = P.getZ(k)
      let best = 0
      let far = 9
      chains.forEach(({ pts, r }, i) => {
        for (let j = 0; j < 3; j++) {
          v1.set(x - pts[j][0], y - pts[j][1], z - pts[j][2])
          v2.set(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1], pts[j + 1][2] - pts[j][2])
          const u = Math.max(0, Math.min(1, v1.dot(v2) / v2.lengthSq()))
          const d = v1.addScaledVector(v2, -u).length() / r
          if (d < far) (far = d, best = i)
        }
      })
      const { pts, r } = chains[best]
      const along = (j: number, b: number) => {
        v2.set(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1], pts[j + 1][2] - pts[j][2]).normalize()
        return smooth(-b, b, v1.set(x - pts[j][0], y - pts[j][1], z - pts[j][2]).dot(v2))
      }
      const near = 1 - smooth(1.7, 3, far)
      const a1 = along(0, best === 4 ? 0.02 : 0.012) * near
      const a2 = along(1, r * 0.85)
      const a3 = along(2, r * 0.8)
      const bone = 2 + best * 3
      if (a1 > 0.001) {
        idx.set([0, bone, bone + 1, bone + 2], k * 4)
        wt.set([1 - a1, a1 * (1 - a2), a1 * a2 * (1 - a3), a1 * a2 * a3], k * 4)
      } else {
        const f = 1 - smooth(-0.034, 0.014, z)
        idx.set([0, 1, 0, 0], k * 4)
        wt.set([1 - f, f, 0, 0], k * 4)
      }
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4))
    g.setAttribute('skinWeight', new THREE.BufferAttribute(wt, 4))
    keep.forEach((n, i) => this.now[i].splice(0, n.length, ...n))
    this.apply()
    this.root.position.copy(place)
    this.root.quaternion.copy(turn)
    this.root.scale.x = this.right ? -1 : 1
    return g
  }
  /** A mesh that wears this skeleton. */
  wear(g: THREE.BufferGeometry, m: THREE.Material): THREE.SkinnedMesh {
    const o = new THREE.SkinnedMesh(g, m)
    o.bind(this.skeleton, new THREE.Matrix4())
    o.frustumCulled = false
    return o
  }
  /** The part under the sleeve follows the forearm, whatever the palm does. `dir` points from the elbow to the wrist. */
  follow(dir: THREE.Vector3) {
    this.root.updateMatrixWorld(true)
    v1.copy(dir).normalize()
    q1.copy(this.root.quaternion).invert()
    v1.applyQuaternion(q1)
    if (this.right) v1.x *= -1
    this.fore.quaternion.setFromUnitVectors(v2.set(0, 0, 1), v1)
  }
  /** Eases every joint towards a shape. `lay` lists how far each finger (thumb first) is laid open on the wood, 0 to 1. */
  bend(to: Shape, k: number, lay?: number[], floor = 0) {
    for (let i = 0; i < 4; i++) {
      const w = [...to.f[i]]
      const o = lay?.[i + 1] ?? 0
      if (o > 0) {
        const L = LAID[i]
        const e = smooth(0, 1, o)
        w[1] += (L[0] - w[1]) * smooth(0, 0.8, o)
        w[2] += (L[1] - w[2]) * smooth(0, 0.8, o)
        w[3] += (0.03 * (i - 1) - w[3]) * e
        // it lifts on the way, comes down on the wood, and never goes into it
        const m = this.land(i, w[1], w[2], floor)
        w[0] = Math.min(m, w[0] + (m - w[0]) * e - Math.sin(Math.PI * o) * 0.3)
      }
      for (let j = 0; j < 4; j++) this.now[i][j] += (w[j] - this.now[i][j]) * (o > 0 ? 1 : k)
    }
    const o = lay?.[0] ?? 0
    for (let j = 0; j < 5; j++) this.now[4][j] += (to.t[j] + (THUMB_OUT[j] - to.t[j]) * smooth(0, 1, o) - (j === 1 ? Math.sin(Math.PI * o) * 0.25 : 0) - this.now[4][j]) * (o > 0 ? 1 : k)
    this.apply()
  }
  /** The first bend that brings a finger down to the wood. */
  private land(i: number, a: number, b: number, floor: number): number {
    const K = this.b.knuckle[i]
    const Q = this.root.quaternion
    const down = v1.set(0, -1, 0).applyQuaternion(Q).y
    const fwd = v2.set(0, 0, 1).applyQuaternion(Q).y
    const y0 = v2.set(K.x * this.b.wide * (this.right ? -1 : 1), K.y, K.z).applyQuaternion(Q).y + this.root.position.y
    const drop = (m: number) => {
      const s = (t: number) => Math.sin(t) * down + Math.cos(t) * fwd
      const p = y0 + K.l[0] * s(m)
      const d = p + K.l[1] * s(m + a)
      return Math.min(p - K.r, d - K.r * 0.95, d + K.l[2] * s(m + a + b) - K.r * this.b.tip) - floor
    }
    let lo = -0.7
    let hi = 1.4
    for (let n = 0; n < 14; n++) {
      const m = (lo + hi) / 2
      if (drop(m) > 0) lo = m
      else hi = m
    }
    return lo
  }
  /** Joints and tip of each finger, wrist and knuckles, in the world: for the pen, the light and the test. */
  joints(): { a: THREE.Vector3; b: THREE.Vector3; r: number; k: string }[] {
    this.root.updateMatrixWorld(true)
    const W = (o: THREE.Object3D, z = 0) => new THREE.Vector3(0, 0, z).applyMatrix4(o.matrixWorld)
    const out: { a: THREE.Vector3; b: THREE.Vector3; r: number; k: string }[] = []
    this.fing.forEach((c, i) => {
      const r = i < 4 ? this.b.knuckle[i].r : this.b.thumb.r
      const l = i < 4 ? this.b.knuckle[i].l : this.b.thumb.l
      const k = i < 4 ? `f${i + 1}` : 'thumb'
      const p = [W(c[0]), W(c[1]), W(c[2]), W(c[2], l[2])]
      out.push({ a: p[0], b: p[1], r, k }, { a: p[1], b: p[2], r: r * 0.95, k }, { a: p[2], b: p[3], r: r * this.b.tip, k })
      if (i < 4) out.push({ a: W(this.palm), b: p[0], r: 0.0135, k: 'palm' })
    })
    out.push({ a: W(this.fore), b: W(this.fore, -0.16), r: 0.026, k: 'fore' })
    return out
  }
  /** Lowest point below the wrist, with the hand turned like this. */
  depth(): number {
    return Math.min(...this.joints().filter((j) => j.k !== 'fore').map((j) => Math.min(j.a.y, j.b.y) - j.r)) - this.root.position.y
  }
  /** Where a pen is held, in the hand's own frame: the pinch, and the way the shaft leans back over the thumb's web. */
  pinch(): { at: THREE.Vector3; dir: THREE.Vector3 } {
    this.root.updateMatrixWorld(true)
    const inv = q2.copy(this.root.quaternion).invert()
    const L = (o: THREE.Object3D, z: number) => new THREE.Vector3(0, 0, z).applyMatrix4(o.matrixWorld).sub(this.root.position).applyQuaternion(inv)
    const i = L(this.fing[0][2], this.b.knuckle[0].l[2] * 0.7)
    const m = L(this.fing[1][2], this.b.knuckle[1].l[2] * 0.4)
    const t = L(this.fing[4][2], this.b.thumb.l[2] * 0.75)
    const at = i.clone().add(t).add(m).multiplyScalar(1 / 3)
    const web = L(this.fing[0][0], 0.012)
    web.x += (this.right ? 1 : -1) * 0.016
    web.y += 0.012
    return { at, dir: web.sub(at).normalize() }
  }
}
