// What the hall of SCP-6820 is built with: a box of pieces that end up as one mesh, and the sums they all use.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const R = 5, CY = 4, TAU = Math.PI * 2
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
export const ease = (k: number) => k * k * (3 - 2 * k)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k

/** Always the same chance, so the hall is the same for everybody. */
export function dice(seed: number) {
  let s = seed
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

export type Mat = 'body' | 'glow'
export class Kit {
  private all: Record<Mat, THREE.BufferGeometry[]> = { body: [], glow: [] }
  private c = new THREE.Color()
  /** Who the pieces belong to: 0 the hall, 0.4 the emblem, 1 and -1 the halves of the core, 2 the lift (nothing reaches it), 3 the reactor. */
  who = 0
  /** The side of the core the pieces are fixed to: its middle, the way it faces, and how late it turns over (0 first, 1 last). Null: the frame. */
  side: { mid: THREE.Vector3; nor: THREE.Vector3; lag: number } | null = null
  /** core: the pieces also carry the side they are fixed to. */
  constructor(private core = false) {}
  /** at: where it goes. push: the way a plate moves when it comes loose (its normal, and how much of it). */
  add(g: THREE.BufferGeometry, color: number, at?: THREE.Matrix4, mat: Mat = 'body', push?: THREE.Vector4, shade = 1, who = this.who): this {
    const k = g.index ? g.toNonIndexed() : g.clone()
    if (at) k.applyMatrix4(at)
    for (const n of Object.keys(k.attributes)) if (n !== 'position') k.deleteAttribute(n)
    const n = k.attributes.position.count, col = new Float32Array(n * 3), pu = new Float32Array(n * 4)
    this.c.set(color).multiplyScalar(shade)
    for (let i = 0; i < n; i++) {
      col.set([this.c.r, this.c.g, this.c.b], i * 3)
      if (push) pu.set([push.x, push.y, push.z, push.w], i * 4)
    }
    k.setAttribute('color', new THREE.BufferAttribute(col, 3))
    k.setAttribute('push', new THREE.BufferAttribute(pu, 4))
    k.setAttribute('who', new THREE.BufferAttribute(new Float32Array(n).fill(who), 1))
    if (this.core) {
      const m = new Float32Array(n * 3), f = new Float32Array(n * 4), o = this.side
      if (o) for (let i = 0; i < n; i++) { m.set([o.mid.x, o.mid.y, o.mid.z], i * 3); f.set([o.nor.x, o.nor.y, o.nor.z, o.lag], i * 4) }
      k.setAttribute('mid', new THREE.BufferAttribute(m, 3)); k.setAttribute('nor', new THREE.BufferAttribute(f, 4))
    }
    k.computeVertexNormals()
    this.all[mat].push(k)
    return this
  }
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: number, o: { ry?: number; rx?: number; rz?: number; mat?: Mat; shade?: number } = {}): this {
    const m = new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ')), v3(1, 1, 1))
    return this.add(new THREE.BoxGeometry(w, h, d), color, m, o.mat, undefined, o.shade)
  }
  /** A bar from one point to another. */
  bar(a: THREE.Vector3, b: THREE.Vector3, w: number, color: number, seg = 4, mat: Mat = 'body'): this {
    const d = b.clone().sub(a), m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()), v3(1, 1, 1))
    return this.add(new THREE.CylinderGeometry(w, w, d.length(), seg, 1), color, m, mat)
  }
  hose(p: THREE.Vector3[], w: number, color: number, n = 26): this {
    return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), n, w, 7), color)
  }
  /** A line of points (radius, height) turned round the upright axis. */
  lathe(p: [number, number][], color: number, seg = 40, at?: THREE.Matrix4, shade = 1): this {
    return this.add(new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), seg), color, at, 'body', undefined, shade)
  }
  done(mat: Mat): THREE.BufferGeometry {
    const g = mergeGeometries(this.all[mat])!
    this.all[mat].forEach((k) => k.dispose())
    return g
  }
}

