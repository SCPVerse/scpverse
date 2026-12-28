// Shapes, on top of three.js geometries (only its arithmetic: nothing is drawn by it).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { noise, fbm } from './noise.mjs'
export { THREE }
export const V = (x, y, z) => new THREE.Vector3(x, y, z)
/** Place: position, turn (radians, XYZ), size. */
export const at = (p = [0, 0, 0], r = [0, 0, 0], s = 1, parent = null) => { const m = new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), typeof s === 'number' ? V(s, s, s) : V(...s)); return parent ? parent.clone().multiply(m) : m }
export const rbox = (w, h, d, r = 0.01, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4))
export const quad = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); return g }
/** A turned shape from [radius, height] pairs, rounded between them. u goes round, v goes up by height. */
export const turn = (pts, n = 48, smooth = true, per = 8) => {
  const v = pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), p = smooth ? new THREE.SplineCurve(v).getPoints(per * (pts.length - 1)).map((q) => new THREE.Vector2(Math.max(q.x, 1e-4), q.y)) : v
  const g = new THREE.LatheGeometry(p, n); g.computeVertexNormals(); seam(g, n + 1, p.length)
  const y0 = Math.min(...p.map((q) => q.y)), y1 = Math.max(...p.map((q) => q.y)), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setY(i, (P.getY(i) - y0) / (y1 - y0 || 1))
  return g
}
/** The first and the last column of a turned shape are the same line: they share a normal. */
function seam(g, cols, rows) { const N = g.attributes.normal; if (N.count !== cols * rows) return; for (let j = 0; j < rows; j++) { const a = j, b = (cols - 1) * rows + j, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l) } }
export const tube = (pts, r, n = 60, k = 10, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => (Array.isArray(p) ? V(...p) : p)), closed), n, r, k, closed)
export const ball = (r, a = 32, b = 20) => new THREE.SphereGeometry(r, a, b)
/** A surface from f(u, v) → [x, y, z], both 0..1. */
export const sheet = (f, a, b, uv = (u, v) => [u, v]) => {
  const P = [], U = [], I = []
  for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { P.push(...f(i / a, j / b)); U.push(...uv(i / a, j / b)) }
  for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; I.push(k, k + 1, k + a + 2, k, k + a + 2, k + a + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g
}
/** Pushes every point along its normal by f(x, y, z). */
export const swell = (g, f) => { const q = g, P = q.attributes.position, N = q.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = f(x, y, z); P.setXYZ(i, x + N.getX(i) * d, y + N.getY(i) * d, z + N.getZ(i) * d) } q.computeVertexNormals(); return q }
/** A stuffed cushion: a box that has gone round, soft at the edges, sat on. */
export const cushion = (w, h, d, e = 0.32, sat = 0.02, seed = 1) => {
  const P = [], U = [], I = [], a = 72, b = 40, sg = (x, p) => Math.sign(x) * Math.abs(x) ** p
  for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) {
    const t = (i / a) * Math.PI * 2, f = (j / b - 0.5) * Math.PI, cf = sg(Math.cos(f), 0.62), sf = sg(Math.sin(f), 0.62)
    let x = (cf * sg(Math.cos(t), e) * w) / 2, z = (cf * sg(Math.sin(t), e) * d) / 2, y = (sf * h) / 2
    const n = noise(x * 5 + seed * 7, y * 5, z * 5) * 0.012 + noise(x * 16, y * 16 + seed, z * 16) * 0.004; y += n + (sf > 0 ? -sat * Math.exp(-((x / (w * 0.3)) ** 2 + (z / (d * 0.3)) ** 2)) : 0); x += n * 0.5
    P.push(x, y, z); U.push(i / a, j / b)
  }
  for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; I.push(k, k + a + 1, k + a + 2, k, k + a + 2, k + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g
}
export { noise, fbm }
