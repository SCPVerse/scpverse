// Forty-seven capsules loose in a can. Each is two little spheres held at a distance; the spheres push one another and the
// wall. Made by hand, in the can's own space: whoever turns the can only turns the gravity.
import * as THREE from 'three'
import { V } from './pvbancada-mat'

export const N = 47
const R = 0.1, HALF = 0.065
const WALL = 0.835 - R, LOW = -1.135 + R, HIGH = 0.95 - R

export class Pills {
  private p = new Float32Array(N * 6)
  private q = new Float32Array(N * 6)
  private still = 0
  private age = 0
  private g0 = V()
  constructor(old?: THREE.InstancedMesh) {
    const m = new THREE.Matrix4(), a = V(), s = V(), r = new THREE.Quaternion()
    for (let i = 0; i < N; i++) {
      if (old) { old.getMatrixAt(i, m); m.decompose(a, r, s) } else a.set(Math.sin(i * 2.4) * 0.5, -1 + (i / N) * 0.8, Math.cos(i * 2.4) * 0.5)
      const d = V(0, HALF, 0).applyQuaternion(r)
      this.p.set([a.x + d.x, a.y + d.y, a.z + d.z, a.x - d.x, a.y - d.y, a.z - d.z], i * 6)
    }
    this.q.set(this.p)
  }
  at(i: number): THREE.Vector3 {
    const { p } = this, k = i * 6
    return V((p[k] + p[k + 3]) / 2, (p[k + 1] + p[k + 4]) / 2, (p[k + 2] + p[k + 5]) / 2)
  }
  /** Moves the pile. Returns how lively it is; 0 when it has settled. */
  step(dt: number, g: THREE.Vector3, times = 1): number {
    if (g.distanceToSquared(this.g0) > 1e-6) { this.still = 0; this.age = 0; this.g0.copy(g) }
    this.age += dt * times
    if (this.still > 24) return 0
    const { p, q } = this
    const M = N * 2
    let live = 0
    // a pile left alone comes to rest: spheres made by hand would tremble for ever
    const calm = 0.985 - Math.min(1, Math.max(0, this.age - 1.6)) * 0.5
    const h = Math.min(dt, 0.034) / 3
    for (let n = 0; n < 3 * times; n++) {
      live = 0
      for (let i = 0; i < M * 3; i++) {
        const v = (p[i] - q[i]) * calm
        q[i] = p[i]
        p[i] += v + [g.x, g.y, g.z][i % 3] * 7 * h * h
      }
      for (let it = 0; it < 5; it++) {
        for (let a = 0; a < M; a++) for (let b = a + 1; b < M; b++) {
          const i = a * 3, j = b * 3
          const dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2]
          const d2 = dx * dx + dy * dy + dz * dz
          const mate = a >> 1 === b >> 1
          if (!mate && d2 >= 4 * R * R) continue
          const d = Math.sqrt(d2) || 1e-4
          const k = ((mate ? 2 * HALF : 2 * R) - d) / d / 2
          p[i] -= dx * k; p[i + 1] -= dy * k; p[i + 2] -= dz * k
          p[j] += dx * k; p[j + 1] += dy * k; p[j + 2] += dz * k
          if (!mate) this.rub(i, 0.08), this.rub(j, 0.08)
        }
        for (let i = 0; i < M * 3; i += 3) {
          const r = Math.hypot(p[i], p[i + 2])
          if (r > WALL) { p[i] *= WALL / r; p[i + 2] *= WALL / r; this.rub(i, 0.22) }
          if (p[i + 1] < LOW) { p[i + 1] = LOW; this.rub(i, 0.22) }
          if (p[i + 1] > HIGH) { p[i + 1] = HIGH; this.rub(i, 0.22) }
        }
      }
      for (let i = 0; i < M * 3; i++) live = Math.max(live, Math.abs(p[i] - q[i]) / h)
    }
    this.still = this.age > 3.2 ? 25 : live < 0.09 ? this.still + 1 : Math.max(0, this.still - 1)
    if (this.still > 24) { q.set(p); return 0 }
    return Math.max(live, 0.001)
  }
  private rub(i: number, k: number): void {
    for (let a = i; a < i + 3; a++) this.q[a] += (this.p[a] - this.q[a]) * k
  }
  write(m: THREE.InstancedMesh): void {
    const o = new THREE.Object3D(), up = V(0, 1, 0), d = V()
    for (let i = 0; i < N; i++) {
      const k = i * 6
      d.set(this.p[k] - this.p[k + 3], this.p[k + 1] - this.p[k + 4], this.p[k + 2] - this.p[k + 5]).normalize()
      o.position.copy(this.at(i))
      o.quaternion.setFromUnitVectors(up, d)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }
  /** Whether an eye at `from` (in the can's space) sees this pill: not under others, not behind the label. */
  clear(i: number, from: THREE.Vector3): boolean {
    const a = this.at(i)
    const d = from.clone().sub(a).normalize()
    let hid = 0
    for (const s of [0, 1]) {
      const k = i * 6 + s * 3
      const e = V(this.p[k], this.p[k + 1], this.p[k + 2])
      for (let j = 0; j < N * 2; j++) {
        if (j >> 1 === i) continue
        const w = V(this.p[j * 3], this.p[j * 3 + 1], this.p[j * 3 + 2]).sub(e)
        const t = w.dot(d)
        if (t > 0.02 && w.addScaledVector(d, -t).lengthSq() < 0.0036) { hid++; break }
      }
    }
    if (hid > 1) return false
    // the paper label goes a quarter of the way round
    const A = d.x * d.x + d.z * d.z, B = a.x * d.x + a.z * d.z, C = a.x * a.x + a.z * a.z - 0.76
    const t = (-B + Math.sqrt(Math.max(0, B * B - A * C))) / (A || 1e-6)
    const x = a.x + d.x * t, y = a.y + d.y * t, z = a.z + d.z * t
    const th = Math.atan2(x, z)
    return !(y > -0.355 && y < 0.595 && th > -0.85 && th < 0.85)
  }
}
