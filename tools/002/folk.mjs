// A worker in overalls, always from behind or far away, four guards, and a small monkey: soft shapes joined and turned into one skin.
import { THREE, V, at } from './geo.mjs'
import { noise } from './noise.mjs'
import { carve, ball, limb, tube } from '../../src/views/pages/sdf.ts'

const mesh = (prims, cell, bump) => {
  const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of prims) if (!p.cut) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.b[k] - p.b[3] - 0.03); hi[k] = Math.max(hi[k], p.b[k] + p.b[3] + 0.03) }
  const s = carve({ prims, min: lo, max: hi, cell, bump }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); g.setIndex(new THREE.BufferAttribute(s.idx, 1)); g.computeVertexNormals(); return g
}
/** Joints per pose. z is forward. [hipL, kneeL, footL, hipR, kneeR, footR, elbowL, handL, elbowR, handR], and how far the trunk leans. */
const POSE = {
  stand: { L: [[-0.1, 0.92, 0], [-0.115, 0.5, 0.015], [-0.13, 0.09, -0.02]], R: [[0.1, 0.92, 0], [0.12, 0.5, 0.035], [0.15, 0.09, 0.03]], l: [[-0.275, 1.15, -0.03], [-0.255, 0.9, 0.05]], r: [[0.275, 1.15, -0.02], [0.25, 0.9, 0.06]], lean: 0 },
  walk: { L: [[-0.09, 0.91, 0.01], [-0.1, 0.52, 0.17], [-0.1, 0.1, 0.27]], R: [[0.09, 0.91, -0.01], [0.105, 0.5, -0.06], [0.11, 0.14, -0.34]], l: [[-0.27, 1.14, -0.12], [-0.25, 0.92, -0.16]], r: [[0.27, 1.14, 0.05], [0.24, 0.96, 0.2]], lean: 0.05 },
  step: { L: [[-0.1, 0.9, 0.0], [-0.12, 0.72, 0.3], [-0.12, 0.42, 0.24]], R: [[0.1, 0.9, 0], [0.11, 0.49, -0.03], [0.11, 0.09, -0.12]], l: [[-0.37, 1.25, 0.1], [-0.55, 1.36, 0.3]], r: [[0.37, 1.22, 0.12], [0.53, 1.26, 0.32]], lean: 0.2 },
  hold: { L: [[-0.11, 0.9, 0], [-0.17, 0.5, 0.12], [-0.2, 0.09, 0.16]], R: [[0.11, 0.9, 0], [0.18, 0.49, -0.08], [0.22, 0.09, -0.2]], l: [[-0.2, 1.12, 0.17], [-0.06, 1.06, 0.38]], r: [[0.22, 1.1, 0.12], [0.08, 1.02, 0.3]], lean: -0.13 },
}
export function person(add, m, pose = 'stand', o = {}) {
  const P = POSE[pose], g = o.group || 'person', le = P.lean, up = (x, y, z) => [x, 0.92 + (y - 0.92) * Math.cos(le), z + (y - 0.92) * Math.sin(le)], cl = o.cloth || 'overall'
  const sh = (s) => up(s * 0.185, 1.44, -0.01), leg = (j) => [limb(j[0], j[1], 0.098, 0.074, 0.05), limb(j[1], [j[2][0], j[2][1] + 0.05, j[2][2]], 0.076, 0.07, 0.04)]
  const arm = (s, a) => [limb(sh(s), a[0], 0.068, 0.056, 0.05), limb(a[0], a[1], 0.056, 0.047, 0.03)]
  add(mesh([ball(up(0, 1.32, 0), [0.205, 0.2, 0.135], 0.09), ball(up(0, 1.1, 0.0), [0.165, 0.2, 0.12], 0.09), ball([0, 0.93, -0.012], [0.178, 0.14, 0.14], 0.08), ball(up(-0.12, 1.42, -0.02), [0.1, 0.07, 0.09], 0.06), ball(up(0.12, 1.42, -0.02), [0.1, 0.07, 0.09], 0.06), ...leg(P.L), ...leg(P.R), ...arm(-1, P.l), ...arm(1, P.r)], 0.0125, (x, y, z) => 0.007 * noise(x * 11, y * 16, z * 11)), m, cl, g)
  add(mesh([limb(up(0, 1.45, -0.01), up(0, 1.6, 0.01), 0.055, 0.052, 0.03), ball(up(0, 1.665, 0.02), [0.078, 0.108, 0.095], 0.03), ...[P.l, P.r].map((a, i) => { const d = V(a[1][0] - a[0][0], a[1][1] - a[0][1], a[1][2] - a[0][2]).normalize(), c = [a[1][0] + d.x * 0.055, a[1][1] + d.y * 0.055, a[1][2] + d.z * 0.055]; return ball(c, [0.034, 0.055, 0.045], 0.02, i ? 0 : 0) })], 0.0095), m, o.glove || 'skinm', g)
  // helmet with a short peak
  const h = up(0, 1.7, 0.012); add(new THREE.SphereGeometry(0.122, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.53), at(h, [le, 0, 0], [0.95, 0.98, 1.14], m), o.hat || 'helmet', g); add(new THREE.TorusGeometry(0.122, 0.008, 10, 50), at([h[0], h[1] - 0.008, h[2]], [Math.PI / 2 + le, 0, 0], [0.98, 1.17, 1], m), o.hat || 'helmet', g)
  for (const j of [P.L, P.R]) { const f = j[2]; add(mesh([limb([f[0], f[1] + 0.13, f[2]], [f[0], f[1], f[2]], 0.082, 0.07, 0.03), ball([f[0], f[1] - 0.035, f[2] + 0.075], [0.05, 0.048, 0.125], 0.05), ball([f[0], f[1] - 0.04, f[2] - 0.02], [0.046, 0.047, 0.06], 0.04)], 0.0105), m, 'boot', g) }
  // the belt, over the overalls
  if (o.belt !== false) { const b = up(0, 1.0, 0); add(new THREE.TorusGeometry(0.158, 0.026, 10, 60), at(b, [Math.PI / 2 + le, 0, 0], [1.06, 0.82, 0.95], m), o.beltm || 'beltm', g); add(new THREE.TorusGeometry(0.03, 0.006, 10, 24), at([0.0, b[1] - 0.02, b[2] - 0.16], [0.3, 0, 0], 1, m), 'steelm', g) }
}
/** Sitting, looking out between the bars. eat: 0 hands down, 1 fruit held, 2 fruit at the mouth. */
export function monkey(add, m, eat = 0) {
  const g = 'cage', hand = eat === 2 ? [-0.022, 0.285, 0.128] : eat === 1 ? [-0.05, 0.2, 0.15] : [-0.085, 0.06, 0.15]
  add(mesh([ball([0, 0.12, 0], [0.088, 0.115, 0.082], 0.05), ball([0, 0.21, 0.012], [0.07, 0.075, 0.062], 0.05), ball([0, 0.325, 0.03], [0.066, 0.062, 0.062], 0.03), ball([-0.066, 0.33, 0.012], [0.02, 0.025, 0.012], 0.01), ball([0.066, 0.33, 0.012], [0.02, 0.025, 0.012], 0.01),
    limb([-0.055, 0.07, 0.03], [-0.095, 0.15, 0.11], 0.043, 0.03, 0.03), limb([-0.095, 0.15, 0.11], [-0.085, 0.025, 0.13], 0.029, 0.02, 0.02), limb([0.055, 0.07, 0.03], [0.095, 0.15, 0.11], 0.043, 0.03, 0.03), limb([0.095, 0.15, 0.11], [0.085, 0.025, 0.13], 0.029, 0.02, 0.02),
    limb([-0.06, 0.235, 0.02], [-0.115, 0.17, 0.075], 0.03, 0.023, 0.03), limb([-0.115, 0.17, 0.075], hand, 0.022, 0.017, 0.02), limb([0.06, 0.235, 0.02], [0.11, 0.15, 0.08], 0.03, 0.023, 0.03), limb([0.11, 0.15, 0.08], [0.06, 0.09, 0.15], 0.022, 0.017, 0.02),
    ...tube([[0.03, 0.04, -0.07], [0.12, 0.03, -0.11], [0.2, 0.035, -0.05], [0.23, 0.05, 0.05]], [0.018, 0.015, 0.013, 0.011], 0.02)], 0.0062, (x, y, z) => 0.0022 * noise(x * 60, y * 40, z * 60)), m, 'fur', g)
  add(mesh([ball([0, 0.312, 0.077], [0.042, 0.04, 0.028], 0.02), ball([0, 0.295, 0.1], [0.026, 0.02, 0.02], 0.02), ball([-0.022, 0.336, 0.08], [0.021, 0.016, 0.016], 0.01), ball([0.022, 0.336, 0.08], [0.021, 0.016, 0.016], 0.01)], 0.0048), m, 'furface', g)
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.0078, 14, 10), at([s * 0.021, 0.331, 0.0955], [0, 0, 0], 1, m), 'dark', g)
  if (eat) add(new THREE.SphereGeometry(0.03, 22, 16), at([hand[0] + 0.004, hand[1] + 0.022, hand[2] + 0.016], [0, 0, 0], eat === 2 ? 0.85 : 1, m), 'fruit', g)
}
