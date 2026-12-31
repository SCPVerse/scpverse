// SCP-6820 on trial: the hall under Site-01, in three dimensions, seen from the lift. Everything is built from numbers: the shape of
// the machine (a ball of plates hanging from a disc, dishes on towers, the ring round the pit) follows the picture by syuzhet on the
// wiki page, CC BY-SA 3.0. In metres: the lift is on +z, the core in the middle, its centre four metres above the gallery.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { cage, leaf, makeRide } from './lift'
import { CY, dice, ease, Kit, mix, R, TAU, v3 } from './mesh'
import { START, type Hall, type Pose } from './pose'
import { round, thrown } from './sign'

const COLD = { fog: 0x26373c, haze: 0xa8c6c8, key: 0xd3e4ee, sky: 0x6d8b92, low: 0x10191b }
/** The alloy that cannot exist: all the light in there is white. */
const PALE = { fog: 0xb9c4c6, haze: 0xffffff, key: 0xffffff, sky: 0xe9f0f2, low: 0x8d999b }
const RED = { fog: 0x2a0509, haze: 0xb0202c, key: 0xff9a86, sky: 0x8a1a24, low: 0x140204 }
/** The eighty sides of the core: an icosahedron with every side cut in four. */
function sides(): THREE.Vector3[][] {
  const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position, out: THREE.Vector3[][] = []
  const turn = new THREE.Matrix4().makeRotationY(0.31).multiply(new THREE.Matrix4().makeRotationX(0.18))
  for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((q) => new THREE.Vector3().fromBufferAttribute(p, i + q).applyMatrix4(turn).normalize())
    const m = (s: THREE.Vector3, t: THREE.Vector3) => s.clone().add(t).normalize(), ab = m(a, b), bc = m(b, c), ca = m(c, a)
    out.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca])
  }
  g.dispose()
  return out
}

/** Where the pointer is aimed: the sides turn over from here on. */
/** Where the emblem is welded on. */
const SEAL = v3(-0.33, 0.46, 0.82).normalize()
const AIM = v3(-0.62, 0.2, 0.76).normalize()
function core(k: Kit): void {
  const r = dice(68), back = dice(2719), edge = new Map<string, [THREE.Vector3, THREE.Vector3]>()
  const name = (p: THREE.Vector3) => p.toArray().map((q) => q.toFixed(3)).join()
  const up = v3(0, CY, 0)
  sides().forEach((t) => {
    k.who = t[0].y + t[1].y + t[2].y > 0 ? 1 : -1
    t.forEach((a, q) => { const b = t[(q + 1) % 3]; edge.set([name(a), name(b)].sort().join('|'), [a, b]) })
    const [a, b, c] = t.map((p) => p.clone().multiplyScalar(R)), mid = a.clone().add(b).add(c).divideScalar(3)
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    if (n.dot(mid) < 0) n.negate()
    // the plates in front go out and to the side, so that whatever is behind them can be seen
    const front = Math.max(0, n.z - 0.62) / 0.38, away = v3(n.x, n.y, 0).normalize().multiplyScalar(front * 1.5).add(n)
    const push = new THREE.Vector4(away.x, away.y, away.z, 0.35 + r() * 0.7 + front * 1.1)
    k.side = { mid, nor: n, lag: (1 - n.dot(AIM)) / 2 }
    /** A flat three-sided plate with a slope round it. s: how much of the side it fills. */
    const plate = (s0: number, h0: number, s1: number, h1: number, color: number, shade = 1) => {
      const at = (p: THREE.Vector3, s: number, h: number) => p.clone().sub(mid).multiplyScalar(s).add(mid).addScaledVector(n, h).add(up)
      const lo = [a, b, c].map((p) => at(p, s0, h0)), hi = [a, b, c].map((p) => at(p, s1, h1)), out: THREE.Vector3[] = []
      out.push(hi[0], hi[1], hi[2])
      for (let q = 0; q < 3; q++) { const w = (q + 1) % 3; out.push(lo[q], lo[w], hi[w], lo[q], hi[w], hi[q]) }
      // whichever way the side was wound, its face looks out
      if (hi[1].clone().sub(hi[0]).cross(hi[2].clone().sub(hi[0])).dot(n) < 0) for (let q = 0; q < out.length; q += 3) [out[q + 1], out[q + 2]] = [out[q + 2], out[q + 1]]
      k.add(new THREE.BufferGeometry().setFromPoints(out), color, undefined, 'body', push, shade)
    }
    const dark = mid.y > -0.2, kind = r(), tone = 0.86 + r() * 0.24
    const u = b.clone().sub(a).normalize(), w = n.clone().cross(u)
    const inside = (s: number, q: number, r_ = r) => { let x = r_(), y = r_(); if (x + y > 1) { x = 1 - x; y = 1 - y } return a.clone().multiplyScalar(1 - x - y).addScaledVector(b, x).addScaledVector(c, y).sub(mid).multiplyScalar(s).add(mid).addScaledVector(n, q).add(up) }
    if (kind < 0.13) {
      // lamps in rows
      plate(0.93, -0.3, 0.9, 0.02, 0x1d2a29)
      const N = 6
      for (let y = 1; y < N; y++) for (let x = 1; x < N - y; x++) {
        const p = a.clone().multiplyScalar(1 - (x + y) / N).addScaledVector(b, x / N).addScaledVector(c, y / N).sub(mid).multiplyScalar(0.95).add(mid).addScaledVector(n, 0.05).add(up)
        const g = new THREE.CylinderGeometry(0.07, 0.085, 0.09, 14), m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), n), v3(1, 1, 1))
        k.add(g, 0xbfe0ff, m, 'glow', push)
      }
    } else if (kind < 0.36) {
      // no cover: the works show
      plate(0.93, -0.5, 0.92, -0.32, 0x1a2423)
      for (let q = 0; q < 20; q++) {
        const p = inside(0.78, -0.22), s = 0.12 + r() * 0.42, m = new THREE.Matrix4().makeBasis(u, w, n).setPosition(p)
        k.add(new THREE.BoxGeometry(s, 0.1 + r() * 0.3, 0.12 + r() * 0.36), [0x33443f, 0x52665f, 0x22302d][q % 3], m, 'body', push)
      }
      for (let q = 0; q < 3; q++) { const p = inside(0.7, 0.05), z = inside(0.7, 0.05); const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, p.clone().add(z).multiplyScalar(0.5).addScaledVector(n, 0.22), z]), 8, 0.06, 6); k.add(g, q ? 0x18211f : 0x9d2028, undefined, 'body', push) }
    } else {
      const color = dark ? (kind < 0.8 ? 0x4a615b : 0x3a4d49) : kind < 0.74 ? 0x8fae9f : 0xb9ccc0
      plate(0.94, -0.3, 0.9, 0, color, tone * 0.62)
      plate(0.86, 0, 0.82, 0.07, color, tone)
      if (kind > 0.6) { const L = a.distanceTo(b), tip = c.clone().sub(mid), tall = tip.dot(w) * 1.5, m = new THREE.Matrix4().makeBasis(u, w, n).setPosition(mid.clone().addScaledVector(n, 0.075).add(up)); for (let q = -2; q < 3; q++) k.add(new THREE.BoxGeometry(L * 0.56 * (2 / 3 - (q * 0.17) / tall), 0.035, 0.03), 0x2a3835, m.clone().multiply(new THREE.Matrix4().makeTranslation((tip.dot(u) * q * 0.17) / tip.dot(w), q * 0.17, 0)), 'body', push) }
    }
    // the other side of it, which nobody was meant to see: pale, ribbed, and full of what kept it alive
    const under = (s: number, h: number) => [a, b, c].map((p) => p.clone().sub(mid).multiplyScalar(s).add(mid).addScaledVector(n, h).add(up)), tray = under(0.93, -0.34), skin = under(0.8, -0.4)
    k.add(new THREE.BufferGeometry().setFromPoints(tray), 0x3a1216, undefined, 'body', push).add(new THREE.BufferGeometry().setFromPoints(skin), [0xdac3b0, 0xc9a99a, 0xe4d4c2][Math.floor(back() * 3)], undefined, 'body', push)
    const bare = n.dot(SEAL) > 0.9, spine = mid.clone().addScaledVector(n, -0.42).add(up)
    if (!bare) for (const p of skin) k.add(new THREE.CylinderGeometry(0.05, 0.1, p.distanceTo(spine) * 0.86, 5), 0x541a1e, new THREE.Matrix4().compose(p.clone().lerp(spine, 0.5), new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), p.clone().sub(spine).normalize()), v3(1, 1, 1)), 'body', push)
    if (!bare) k.add(new THREE.IcosahedronGeometry(0.2 + back() * 0.1, 0), 0x7d1a20, new THREE.Matrix4().makeTranslation(spine.x, spine.y, spine.z), 'body', push)
    // near the waist they lie flat, to let the gear go by
    const reach = Math.abs(mid.y) < 1.5 ? 0.16 : 0.3 + back() * 0.5
    const many = back() < 0.45 ? 2 : 1
    for (let q = 0; q < (bare ? 0 : many); q++) { const p = inside(0.72, -0.4, back), z = inside(0.72, -0.4, back); k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, p.clone().addScaledVector(n, -reach), z.clone().addScaledVector(n, -reach * 0.8), z]), 9, 0.055, 5), q ? 0x1a0b0d : 0xa31520, undefined, 'body', push) }
    k.side = null
  })
  /** The frame comes apart with the plates: each bar and each joint is a piece of its own. */
  const piece = (p: THREE.Vector3) => { const n = p.clone().normalize(); k.side = { mid: p, nor: n, lag: (1 - n.dot(AIM)) / 2 } }
  for (const [a, b] of edge.values()) { k.who = a.y + b.y > 0 ? 1 : -1; piece(a.clone().add(b).multiplyScalar(R / 2)); k.bar(a.clone().multiplyScalar(R * 0.995).add(up), b.clone().multiplyScalar(R * 0.995).add(up), 0.085, 0x222e2b, 5) }
  for (const [a] of edge.values()) { k.who = a.y > 0 ? 1 : -1; piece(a.clone().multiplyScalar(R)); k.add(new THREE.IcosahedronGeometry(0.17, 0), 0x2f3f3b, new THREE.Matrix4().makeTranslation(a.x * R, a.y * R + CY, a.z * R)) }
  k.who = 0; k.side = null
}
/** Where a piece of the core floats once the core has come out: a wide loose shell, flat enough for the disc above and the foot below.
 *  The same sum is in the shader, for the plates. */
const drift = (n: THREE.Vector3) => { const h = Math.hypot(n.x, n.z) || 1e-4, w = 7.6 * Math.max(h, 0.5) / h; return v3(n.x * w, n.y * 4.2, n.z * w) }
/** What was inside and now hangs in the open: cords and works round the bare core, never between it and the lift. */
function guts(): Kit {
  const k = new Kit(), r = dice(2719)
  const way = () => { for (;;) { const a = r() * TAU, y = r() * 1.7 - 0.85, c = Math.sqrt(1 - y * y), p = v3(Math.cos(a) * c, y, Math.sin(a) * c); if (p.z < 0.12) return p } }
  for (let i = 0; i < 30; i++) {
    const d = way(), s = v3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.5), long = 3.7 + r() * 1.2, e = d.clone().multiplyScalar(long).add(s.clone().multiplyScalar(0.6))
    k.hose([d.clone().multiplyScalar(2.2), d.clone().multiplyScalar(2.9).add(s.clone().multiplyScalar(0.5)), d.clone().multiplyScalar(3.4).sub(s.clone().multiplyScalar(0.3)), e], 0.06 + r() * 0.1, [0xa31520, 0x541a1e, 0x1a0b0d, 0x7d1a20][i % 4], 16)
    k.add(new THREE.IcosahedronGeometry(0.16 + r() * 0.16, 0), i % 3 ? 0x7d1a20 : 0xdac3b0, new THREE.Matrix4().setPosition(e))
  }
  for (let i = 0; i < 70; i++) { const p = way().multiplyScalar(3.2 + r() * 1.7), s = 0.14 + r() * 0.42; k.box(s, 0.12 + r() * 0.34, 0.12 + r() * 0.4, p.x, p.y, p.z, [0x33443f, 0x52665f, 0x6d837b, 0x22302d][i % 4], { ry: r() * 3, rx: r() * 3 }) }
  return k
}

function hung(k: Kit): void {
  const r = dice(11)
  // the disc it hangs from, with its ribs, and the pipes that go into the top of the core
  const y = CY + R + 0.4
  k.lathe([[0.8, y - 0.9], [1.9, y - 0.75], [2.1, y - 0.2], [3.4, y], [3.6, y + 0.35], [5.4, y + 0.42], [5.7, y + 0.15], [8.3, y + 0.9], [9.1, y + 1.7], [9.2, y + 2.5], [7.6, y + 3.3], [3, y + 3.6]], 0x6d837b, 56)
  k.lathe([[3.45, y - 0.12], [3.75, y - 0.12], [3.75, y + 0.3], [3.45, y + 0.3], [3.45, y - 0.12]], 0x2a3835, 56).lathe([[8.6, y + 0.98], [8.86, y + 0.94], [9.02, y + 1.3]], 0xa9bdb3, 56)
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU, c = Math.cos(a), s = Math.sin(a)
    k.bar(v3(c * 5.8, y + 0.08, s * 5.8), v3(c * 8.4, y + 0.86, s * 8.4), i % 3 ? 0.07 : 0.15, i % 3 ? 0x33443f : 0x1d2826, 6)
    if (i % 2) k.box(0.7, 0.16, 0.9, c * 4.5, y + 0.33, s * 4.5, 0x3c504a, { ry: -a })
    if (i % 4 === 1) k.box(0.5, 0.06, 0.16, c * 7.2, y + 0.5, s * 7.2, 0xe8f6ee, { ry: Math.PI / 2 - a, mat: 'glow' })
  }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2, c = Math.cos(a), s = Math.sin(a); k.hose([v3(c * 5, y + 0.4, s * 5), v3(c * 4.6, y - 0.8, s * 4.6), v3(c * 3.3, y - 1.1, s * 3.3), v3(c * 2.6, y - 1.35, s * 2.6)], 0.13, 0x202b29) }
  k.lathe([[2.2, y + 3.5], [2.2, 40]], 0x5a6f68, 20).lathe([[3, y + 7], [3, y + 8]], 0x33443f, 20)
  // what holds it from below, and the hoses that feed it
  const b = CY - R
  k.lathe([[2.3, b + 0.55], [1.7, b - 0.1], [1.55, b - 0.5], [1.05, b - 0.7], [1.05, b - 1.6], [1.4, b - 1.75], [1.4, b - 2.1], [1, b - 2.3], [1.1, b - 3.2], [2.6, b - 4.4], [2.6, b - 8]], 0x60756e, 26)
  for (let i = 0; i < 5; i++) k.lathe([[1.12, b - 0.8 - i * 0.18], [1.2, b - 0.86 - i * 0.18], [1.12, b - 0.92 - i * 0.18]], 0x9fb5aa, 26)
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35, c = Math.cos(a), s = Math.sin(a), q = 0.6 + r() * 0.6, red = i % 4 === 1
    k.hose([v3(c * 2.9, b + 0.95, s * 2.9), v3(c * 3.7, b - 0.5, s * 3.7), v3(c * (4.4 + q), b - 2 - q, s * (4.4 + q)), v3(Math.cos(a + 0.12) * 10, b - 3.4, Math.sin(a + 0.12) * 10)], red ? 0.17 : 0.24, red ? 0xb3202a : 0x18211f, 34)
  }
}

/** The four that go down, by their place in the list. */
const HELD = [6, 7, 10, 11]
/** Gives back where the four stand. */
function hall(all: Kit, four: Kit[], tips: THREE.Vector3[]): THREE.Vector3[] {
  const k = all, held: THREE.Vector3[] = []
  const r = dice(1968)
  const ring = (rad: number, y: number, n: number, f: (a: THREE.Vector3, b: THREE.Vector3, i: number) => void) => { for (let i = 0; i < n; i++) { const p = (j: number) => v3(Math.cos((j / n) * TAU) * rad, y, Math.sin((j / n) * TAU) * rad); f(p(i), p(i + 1), i) } }
  // the ring round the pit: two rails with a cross between them, lit from below
  k.lathe([[11, -1.5], [12.6, -1.5], [12.6, -1.9], [12.3, -2.1], [11, -2.1], [11, -1.5]], 0x4c615a, 72).lathe([[12.2, -3.5], [12.6, -3.5], [12.6, -4.1], [11, -4.1], [11, -3.6]], 0x3a4d47, 72)
  const down = v3(0, -1.45, 0)
  ring(12.4, -2.1, 44, (a, b, i) => { k.bar(a, i % 2 ? b.clone().add(down) : a.clone().add(down), 0.075, 0x2b3935, 5).bar(i % 2 ? b : a, i % 2 ? a.clone().add(down) : b.clone().add(down), 0.075, 0x2b3935, 5) })
  // the towers with their dishes: none in front of the lift
  const towers = [27, 44, 63, 117, 136, 153, 200, 222, 250, 290, 318, 340, 177]
  towers.forEach((d, i) => {
    const k = HELD.includes(i) ? four[HELD.indexOf(i)] : all
    const a = (d / 360) * TAU, c = Math.cos(a), s = Math.sin(a), rad = 13.6 + (i % 3) * 1.1, h = -0.4 + (i % 2) * 0.9, x = c * rad, z = s * rad
    if (HELD.includes(i)) held.push(v3(x, h, z))
    if (HELD.includes(i)) k.who = 0
    k.lathe([[0.95, -9], [0.95, h - 1.4], [0.8, h - 1.3], [0.8, h], [0.95, h + 0.05], [0.95, h + 0.35], [0.5, h + 0.45], [0.32, h + 0.9]], 0x7f958c, 16, new THREE.Matrix4().makeTranslation(x, 0, z))
    for (let q = 0; q < 7; q++) k.box(0.1, 0.07, 0.8, x - c * 0.8, h - 0.35 - q * 0.13, z - s * 0.8, 0x1c2624, { ry: -a })
    const o = v3(x, h + 1.75, z), to = v3(0, CY + 1.2, 0).sub(o).normalize(), m = new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), to), v3(1, 1, 1))
    k.lathe([[0.12, 0], [0.7, 0.12], [1.2, 0.36], [1.5, 0.66], [1.56, 0.66], [1.22, 0.26], [0.7, 0.02], [0.1, -0.1]], 0xb6c8be, 22, m)
    for (let q = 0; q < 8; q++) { const g = (q / 8) * TAU, e = (t: number, y: number) => v3(Math.cos(g) * t, y, Math.sin(g) * t).applyMatrix4(m); k.bar(e(0.15, -0.06), e(1.45, 0.56), 0.035, 0x41544e, 4) }
    k.bar(o, o.clone().addScaledVector(to, 1.25), 0.05, 0x26332f, 5).add(new THREE.IcosahedronGeometry(0.13, 1), 0x26332f, new THREE.Matrix4().makeTranslation(...o.clone().addScaledVector(to, 1.25).toArray()))
    tips.push(o.clone().addScaledVector(to, 1.3))
    k.box(0.55, 0.6, 0.55, x + c * 0.25, h + 1.25, z + s * 0.25, 0x33443f, { ry: -a })
    for (let q = 0; q < 3; q++) {
      const w = q * 0.5 - 0.5, t = (l: number, y: number) => v3(x + c * l - s * w, y, z + s * l + c * w)
      k.hose([t(0.5, h + 0.9), t(1.6 + q * 0.3, h + 0.7), t(2 + q * 0.4, h - 1.6), t(1.4 + q * 0.2, -6)], 0.13 + q * 0.03, 0x141c1a, 20)
    }
  })
  // the wall: blocks that stand out more or less, pipes, and walkways with their lamps
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU
    let y = -10
    while (y < 34) {
      const h = 2.4 + r() * 6.5, rad = 31 + r() * 3.4, w = 3.2 + r() * 1.7, c = [0x5d726b, 0x6f857d, 0x50645d, 0x82978e][Math.floor(r() * 4)]
      k.box(w, h - 0.25, 3, Math.cos(a) * rad, y + h / 2, Math.sin(a) * rad, c, { ry: Math.PI / 2 - a })
      if (r() < 0.3) for (let q = 0; q < h * 2.2 - 1; q++) k.box(w * 0.82, 0.1, 0.24, Math.cos(a) * (rad - 1.55), y + 0.5 + q * 0.44, Math.sin(a) * (rad - 1.55), 0x3b4d47, { ry: Math.PI / 2 - a })
      y += h
    }
    if (i % 5 === 2) for (const q of [-0.03, 0.03]) k.bar(v3(Math.cos(a + q) * 28.6, -10, Math.sin(a + q) * 28.6), v3(Math.cos(a + q) * 28.6, 34, Math.sin(a + q) * 28.6), 0.55, 0x4a5d57, 12)
  }
  for (const y of [2.5, 13]) {
    k.lathe([[27, y], [29.4, y], [29.4, y - 0.4], [27, y - 0.4], [27, y]], 0x33443f, 60)
    ring(27.1, y + 1, 60, (a, b, i) => { k.bar(a, b, 0.06, 0x2a3834).bar(a, v3(a.x, y, a.z), 0.05, 0x2a3834); if (i % 6 === 0) k.box(0.7, 0.14, 0.2, a.x * 0.997, y - 0.55, a.z * 0.997, 0xf4fff8, { ry: Math.PI / 2 - (i / 60) * TAU, mat: 'glow' }) })
  }
  // two cranes left over from the building of it
  const truss = (a: THREE.Vector3, b: THREE.Vector3, w: number, n: number, c: number) => {
    const d = b.clone().sub(a), u = Math.abs(d.y) > d.length() * 0.8 ? v3(1, 0, 0) : v3(0, 1, 0), s = d.clone().cross(u).normalize().multiplyScalar(w / 2)
    u.copy(s.clone().cross(d).normalize().multiplyScalar(w / 2))
    const q = (t: number, i: number) => a.clone().addScaledVector(d, t).addScaledVector(s, i & 1 ? 1 : -1).addScaledVector(u, i & 2 ? 1 : -1)
    for (let i = 0; i < 4; i++) k.bar(q(0, i), q(1, i), 0.09, c)
    for (let j = 0; j < n; j++) for (const [e, f] of [[0, 1], [1, 3], [3, 2], [2, 0]]) k.bar(q(j / n, j % 2 ? e : f), q((j + 1) / n, j % 2 ? f : e), 0.05, c)
  }
  const Y = 0xa98d4d
  for (const [x, z, h, tx, tz] of [[-17.5, -12, 7.5, -25.5, -9], [17, -13.5, 13, 9.5, -7], [21, -7.5, 5.5, 14, -4.5]]) {
    truss(v3(x, -9, z), v3(x, h, z), 1.3, 14, 0x7d7a5c)
    const e = v3(tx, h + 1.4, tz), o = v3(x, h + 0.7, z), back = o.clone().add(o.clone().sub(e).multiplyScalar(0.3))
    truss(back, e, 1.05, 10, Y)
    k.box(1.7, 1.7, 1.7, x, h, z, 0x26332f).box(1.7, 1.9, 1.7, back.x, back.y - 0.1, back.z, 0x2f3f3a).box(1.25, 1.25, 1.25, e.x, e.y, e.z, Y)
    k.bar(e, v3(tx, h - 2.6, tz), 0.045, 0x111816).box(0.42, 0.5, 0.42, tx, h - 2.8, tz, 0x26332f).add(new THREE.TorusGeometry(0.26, 0.07, 5, 10, 4.4), 0x26332f, new THREE.Matrix4().makeRotationZ(2.6).setPosition(tx, h - 3.3, tz))
  }
  // the gallery outside the lift, with its rail
  k.box(9, 0.35, 4.8, 0, -0.18, 18.6, 0x3a4b46).box(9, 0.5, 0.2, 0, -0.25, 16.2, 0x81968d)
  for (let i = 0; i < 10; i++) k.bar(v3(-4.4 + i * 0.978, 0, 16.3), v3(-4.4 + i * 0.978, 1.05, 16.3), 0.035, 0x1b2523, 6)
  for (const y of [0.55, 1.05]) k.bar(v3(-4.4, y, 16.3), v3(4.4, y, 16.3), y > 1 ? 0.05 : 0.025, 0x1b2523, 8)
  for (let i = 0; i < 16; i++) k.box(8.6, 0.02, 0.05, 0, 0.005, 16.6 + i * 0.27, 0x25322f)
  // the reactor: the only other thing that never goes dark
  k.box(4.2, 7, 3, 15.5, -1.2, -15.5, 0x3a4d47, { ry: 0.75 })
  k.who = 3
  for (const [q, y] of [[-1.05, 0.9], [1.05, 0.9], [0, -0.7]]) k.add(new THREE.CylinderGeometry(0.62, 0.62, 0.2, 20), 0xffa24d, new THREE.Matrix4().makeTranslation(15.5, y, -15.5).multiply(new THREE.Matrix4().makeRotationY(-0.75)).multiply(new THREE.Matrix4().makeTranslation(q, 0, 1.55)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), 'glow')
  k.who = 0
  return held
}

/** One of the tall ones: too tall, too pale, in orange, each wrong in its own way. */
function tallOne(i: number): Kit {
  const k = new Kit(), r = dice(977 + i * 131), S = 0xe2641a, D = 0xb9480c, P = 0xf4f1e8, h = 1.5 + r() * 0.65, lean = (r() - 0.5) * 0.5, w = 0.2 + r() * 0.07
  k.who = 2
  const hip = v3(0, h * 0.62, 0), neck = v3(lean * 0.4, h * 1.42, lean), long = 0.12 + r() * 0.2, step = 0.2 + r() * 0.22
  for (const s of [-1, 1]) {
    k.bar(v3(s * step, 0.1, s * 0.07), hip.clone().add(v3(s * 0.05, 0.05, s * 0.08)), 0.11, s > 0 ? S : D, 6).box(0.32, 0.1, 0.16, s * step + 0.07, 0.05, s * 0.07, P)
    const sh = neck.clone().add(v3(0, -0.08, s * w)), el = sh.clone().add(v3(0.18 * s + 0.1, -0.5 - r() * 0.2, s * 0.14)), hand = el.clone().add(v3(0.32, -0.42 - r() * 0.35, 0))
    k.bar(sh, el, 0.075, s > 0 ? S : D, 6).bar(el, hand, 0.06, s > 0 ? S : D, 6).add(new THREE.IcosahedronGeometry(0.09, 0), P, new THREE.Matrix4().makeTranslation(hand.x, hand.y, hand.z))
    if (s > 0) { if (i % 3 === 0) k.bar(hand.clone().add(v3(-0.1, -0.3, 0)), hand.clone().add(v3(0.25, 0.75, 0)), 0.04, 0x1b2523).box(0.3, 0.12, 0.12, hand.x + 0.25, hand.y + 0.78, hand.z, 0x33443f); else if (i % 3 === 1) k.box(0.5, 0.32, 0.18, hand.x, hand.y - 0.25, hand.z, 0x1b2523) }
  }
  k.add(new THREE.CylinderGeometry(w * 1.15, w, neck.y - hip.y, 7), S, new THREE.Matrix4().compose(neck.clone().add(hip).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), neck.clone().sub(hip).normalize()), v3(1, 1, 1)))
  const top = neck.clone().add(v3(0.06 + r() * 0.12, long, (r() - 0.5) * 0.2))
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, (r() - 0.5) * 0.7)), at = top.clone().add(v3(0.04, 0.15, 0)), on = (g: THREE.BufferGeometry, c: number, x: number, y: number, z: number, a: number, b: number, d: number) => k.add(g, c, new THREE.Matrix4().compose(at.clone().add(v3(x, y, z).applyQuaternion(tilt)), tilt, v3(a, b, d))), tall = 0.2 + r() * 0.08
  // a skull, a jaw that hangs, and holes for eyes
  k.bar(neck.clone().add(v3(0, -0.06, 0)), top.clone().add(v3(0, 0.06, 0)), 0.085, P, 7)
  on(new THREE.IcosahedronGeometry(1, 1), P, 0, 0.05, 0, 0.18, tall, 0.165); on(new THREE.IcosahedronGeometry(1, 1), 0xd9d3c4, 0.07, -0.13, 0, 0.115, 0.12 + r() * 0.07, 0.11)
  for (const s of [-1, 1]) on(new THREE.IcosahedronGeometry(1, 0), 0x14110f, 0.115, 0.03, s * 0.088, 0.055, 0.045, 0.05)
  return k
}

/** A point of a flat drawing, laid on the core. h: how far it stands out. */
const bent = (x: number, y: number, h: number) => { const d = Math.hypot(x, y) || 1e-6, a = d / R, w = (R + h) * Math.sin(a) / d; return v3(x * w, y * w, (R + h) * Math.cos(a)) }
const RIM = 12
function emblem(): Kit {
  const k = new Kit()
  k.who = 0.4
  const quad = (o: THREE.Vector3[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => o.push(a, b, c, a, c, d)
  const ring = (d: number, h: number) => Array.from({ length: RIM }, (_, i) => { const a = ((i + 0.5) / RIM) * TAU; return bent(Math.cos(a) * d, Math.sin(a) * d, h) })
  // the plate, with a slope round it and a side that goes down into the core
  const steps = [ring(0.02, 0.17), ring(0.62, 0.17), ring(1.18, 0.17), ring(1.62, 0.17), ring(1.76, 0.04), ring(1.76, -0.42)]
  for (let q = 1; q < steps.length; q++) for (let i = 0; i < RIM; i++) { const o: THREE.Vector3[] = [], j = (i + 1) % RIM; quad(o, steps[q - 1][i], steps[q][i], steps[q][j], steps[q - 1][j]); k.add(new THREE.BufferGeometry().setFromPoints(o), q > 3 ? 0x3b504a : 0x263733, undefined, 'body', undefined, 0.92 + ((i * 7 + q * 3) % 5) * 0.045) }
  /** A raised line of the drawing: wide below, narrower on top. */
  const line = (p: [number, number][], w: number, color = 0x86a398, shut = false, top = 0.31) => {
    const o: THREE.Vector3[] = [], n = p.length, cut = p.map(([x, y], i) => {
      const a = p[shut ? (i + n - 1) % n : Math.max(0, i - 1)], b = p[shut ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / l, v = (b[0] - a[0]) / l
      return [[-w, 0.16], [-w * 0.66, top], [w * 0.66, top], [w, 0.16]].map(([s, h]) => bent(x + u * s, y + v * s, h))
    })
    for (let i = 0; i < (shut ? n : n - 1); i++) for (let q = 0; q < 3; q++) quad(o, cut[i][q], cut[i][q + 1], cut[(i + 1) % n][q + 1], cut[(i + 1) % n][q])
    if (!shut) for (const c of [cut[0], cut[n - 1]]) quad(o, c[0], c[1], c[2], c[3])
    k.add(new THREE.BufferGeometry().setFromPoints(o), color)
  }
  const arc = (d: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * d, Math.sin((i / n) * TAU) * d])
  const lid = (s: number): [number, number][] => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [-0.62 + 1.24 * t, 2 * t * (1 - t) * 0.72 * s] })
  // the old letters of the first emblem between two rings, and an eye where the sign of the Foundation was: "one who sees"
  line(arc(1.5, 36), 0.06, 0x86a398, true); line(arc(0.76, 28), 0.05, 0x86a398, true)
  for (const p of round(1.13, 0.265)) line(p, 0.047, 0x9db8ad, false, 0.29)
  line(lid(1), 0.065); line(lid(-1), 0.065)
  line(arc(0.2, 14), 0.05, 0xa9c2b7, true, 0.36)
  k.add(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 14).rotateX(Math.PI / 2), 0x0b1110, new THREE.Matrix4().setPosition(0, 0, R + 0.16))
  // from behind it is a bare plate
  const under = ring(1.7, -0.3), low = bent(0, 0, -0.3)
  for (let i = 0; i < RIM; i++) k.add(new THREE.BufferGeometry().setFromPoints([low, under[(i + 1) % RIM], under[i]]), 0x1d2926)
  // four clamps over the side of it, and the bolts
  for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.125) * TAU, m = new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeRotationY(1.72 / R)).multiply(new THREE.Matrix4().setPosition(0, 0, R - 0.06)); k.add(new THREE.BoxGeometry(0.42, 0.44, 0.62), 0x4d635c, m); k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 6).rotateX(Math.PI / 2), 0x9fb7ad, m.clone().multiply(new THREE.Matrix4().setPosition(0, 0, 0.35))) }
  return k
}
/** The welds round it. */
function beads(): THREE.BufferGeometry {
  const all: THREE.BufferGeometry[] = []
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, w = 1.79 * (1 - 0.034 * Math.abs(((i % 5) - 2.5) / 2.5 - 1) * 0.6), p = bent(Math.cos(a) * w, Math.sin(a) * w, 0.03); all.push(new THREE.IcosahedronGeometry(0.05 + (i % 3) * 0.012, 0).translate(p.x, p.y, p.z)) }
  const g = mergeGeometries(all)!
  all.forEach((e) => e.dispose())
  return g
}

/** Lets the page answer before the next part of the hall is built. */
const breath = () => new Promise<void>((ok) => setTimeout(ok))

export async function makeHall(cv: HTMLCanvasElement, reduced: boolean): Promise<Hall | null> {
  const context = cv.getContext('webgl2', { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'low-power' })
  if (!context) return null
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, context })
  } catch {
    return null
  }
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.15
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  gl.shadowMap.autoUpdate = false
  gl.shadowMap.needsUpdate = true
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 0.1, 90)
  const fog = new THREE.FogExp2(COLD.fog, 0.025)
  scene.fog = fog
  const bin: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(d: T) => { bin.push(d); return d }

  // what the metal mirrors: a dark hall with two long lamps
  {
    const e = new THREE.Scene(), g = new THREE.BoxGeometry(1, 1, 1), put = (c: number, s: number[], p: number[], i = 1) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.scale.set(s[0], s[1], s[2]); m.position.set(p[0], p[1], p[2]); e.add(m) }
    put(0x1b2a27, [40, 40, 40], [0, 0, 0]); put(0xe6fff4, [10, 0.6, 5], [-8, 15, 4], 6); put(0xbfe0d2, [2, 14, 9], [16, 4, -9], 3); put(0x8fb8a8, [26, 6, 0.5], [0, -2, -17], 2.4)
    const p = new THREE.PMREMGenerator(gl), t = keep(p.fromScene(e, 0.05))
    scene.environment = t.texture
    p.dispose(); g.dispose()
  }

  const open = { value: 0 }, flip = { value: 0 }, poke = { value: 0 }, pokeAt = { value: v3(0, 0, 0) }, white = { value: 0 }, dead = { value: 0 }, spin = { value: new THREE.Vector2() }, beatAt = { value: 0 }, part = { value: 0 }, toCam = { value: v3(0, 0, 1) }
  const glow_ = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
  const loose = (m: THREE.Material, own = false) => {
    m.customProgramCacheKey = () => `6820${own}`
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uOpen: open, uFlip: flip, uPoke: poke, uPokeAt: pokeAt, uWhite: white, uDead: dead, uSpin: spin, uBeat: beatAt, uPart: part, uCam: toCam })
      // the core: the plates come loose, then every piece of it floats off, and each half of it turns on its own
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 push;attribute float who;uniform float uOpen,uFlip,uWhite,uDead,uBeat,uPart,uPoke;uniform vec2 uSpin;uniform vec3 uPokeAt,uCam;${own ? 'attribute vec3 mid;attribute vec4 nor;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
        bool inCore=abs(who)>.5&&who<1.5;
        if(inCore){vec3 q=transformed-vec3(0.,${CY}.,0.);
          vec3 at_=vec3(0.);float off_=0.;
          ${own ? `if(dot(nor.xyz,nor.xyz)>.5){float f=smoothstep(0.,1.,clamp(uFlip*2.3-nor.w*1.3,0.,1.)),me=step(distance(nor.xyz,uPokeAt),.02)*uPoke,h=fract(sin(dot(nor.xyz,vec3(12.9,78.2,37.7)))*4375.85),h2=fract(h*71.3),sway=sin(uBeat*(.35+h*.4)+h2*6.28);
            float b=f*((h-.5)*1.5+.1*sway)+me*.6,cb=cos(b),sb=sin(b);
            vec3 ax=normalize(cross(nor.xyz,vec3(h2-.5,1.,h-.5))),d_=q-mid;d_=d_*cb+cross(ax,d_)*sb+ax*dot(ax,d_)*(1.-cb);
            float l=max(length(nor.xz),1e-4);vec2 w=nor.xz/l*max(l,.5)*(6.9+h2*1.7);
            at_=mix(mid,vec3(w.x,nor.y*4.2+f*sway*.12,w.y),f);off_=f;
            q=at_+d_+nor.xyz*me*1.15;}` : ''}
          q+=push.xyz*push.w*uOpen*(1.-off_*.6);
          float a=who>0.?uSpin.x:uSpin.y;q.xz=vec2(cos(a)*q.x+sin(a)*q.z,cos(a)*q.z-sin(a)*q.x);
          // whatever floats between the bare core and the reader makes way
          if(off_>0.){vec3 d=normalize(at_);d.xz=vec2(cos(a)*d.x+sin(a)*d.z,cos(a)*d.z-sin(a)*d.x);float t_=dot(d,uCam);vec3 s=d-t_*uCam;float l=length(s);q+=(l>.01?s/l:vec3(1.,0.,0.))*max(0.,.62-l)*smoothstep(.0,.4,t_)*7.5*uPart*off_;}
          transformed=q+vec3(0.,${CY}.,0.);
          }
        if(who<1.5){float g=dot(vColor.rgb,vec3(.33));vColor.rgb=mix(vColor.rgb,vec3(.5+g*.75),uWhite);}
        ${m === glow_ ? 'if(!inCore&&who<2.5)vColor.rgb*=1.-uDead;if(who>2.5)vColor.rgb*=.02+.98*uDead;' : ''}`)
    }
    return keep(m)
  }
  const body = loose(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, metalness: 0.32, roughness: 0.58, envMapIntensity: 0.42, side: THREE.DoubleSide })) as THREE.MeshStandardMaterial
  const glow = loose(glow_) as THREE.MeshBasicMaterial
  const skin = loose(body.clone(), true) as THREE.MeshStandardMaterial, lamps = loose(glow_.clone(), true) as THREE.MeshBasicMaterial
  const k = new Kit(), ball = new Kit(true), four = HELD.map(() => new Kit()), tips: THREE.Vector3[] = []
  await breath()
  core(ball); hung(k)
  await breath()
  const held = hall(k, four, tips)
  cage(k)
  await breath()
  for (const [g, m] of [[ball.done('body'), skin], [ball.done('glow'), lamps]] as const) { const q = new THREE.Mesh(keep(g), m); q.frustumCulled = false; q.castShadow = q.receiveShadow = m === skin; scene.add(q) }
  // the plate that moves by itself is the one that looks at the reader
  { let best = -1; const to = v3(0.24, -0.12, 0.96).normalize(); for (const t of sides()) { const n = t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).normalize(); if (n.dot(t[0]) < 0) n.negate(); if (n.dot(to) > best) { best = n.dot(to); pokeAt.value.copy(n) } } }
  const solid = new THREE.Mesh(keep(k.done('body')), body), lit = new THREE.Mesh(keep(k.done('glow')), glow)
  solid.castShadow = solid.receiveShadow = true
  solid.frustumCulled = lit.frustumCulled = false
  scene.add(solid, lit)

  // the doors
  const doors = [-1, 1].map((q) => { const m = new THREE.Mesh(keep(leaf(q).done('body')), body); m.position.set(q * 0.595, 0, 20.95); m.castShadow = true; scene.add(m); return m })
  // the light of the hall is seen between the two of them before they open
  const chink = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.022, 2.24)), keep(new THREE.MeshBasicMaterial({ fog: false })))
  chink.position.set(0, 1.14, 21.0)
  scene.add(chink)

  // ---- what the attempts leave. Everything that moves here is told to by the pose, in marks()
  const put = (g: THREE.BufferGeometry, m: THREE.Material = body) => { const q = new THREE.Mesh(keep(g), m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; scene.add(q); return q }
  const down = four.map((q, i) => put(q.done('body').translate(-held[i].x, 6, -held[i].z)))
  await breath()
  // what was in it: it grows out of the bare core while the plates leave
  const loose_ = put(guts().done('body'))
  loose_.position.y = CY
  // the limbs: they come out of the poles of the core, go over the hall, and wind down each tower
  const pitch = keep(new THREE.MeshStandardMaterial({ color: 0x020203, roughness: 0.3, metalness: 0.1, side: THREE.DoubleSide, fog: false }))
  const LONG = 190
  const limbs = held.map((o, i) => {
    const s = i % 2 ? -1 : 1, out = Math.atan2(o.z, o.x), top = o.y + 2.6
    const pts = [v3(0, CY + s * 3.6, 0), v3(o.x * 0.12, CY + s * 5.5, o.z * 0.12), v3(o.x * 0.42, CY + (s > 0 ? 6.6 : -5.2), o.z * 0.42), v3(o.x * 0.78, s > 0 ? top + 2.6 : -3.4, o.z * 0.78)]
    for (let q = 0; q <= 22; q++) { const t = q / 22, a = out + Math.PI + (i % 2 ? -1 : 1) * t * TAU * 2.1, w = 1.28 + Math.sin(q * 1.9 + i) * 0.1; pts.push(v3(o.x + Math.cos(a) * w, s > 0 ? mix(top, o.y - 4.4, t) : mix(o.y - 4.4, top, t), o.z + Math.sin(a) * w)) }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), LONG, 0.62, 8), p = g.attributes.position
    // thinner towards the end of it
    for (let q = 0; q <= LONG; q++) { const c = v3(0, 0, 0); for (let e = 0; e < 8; e++) c.add(v3(p.getX(q * 9 + e), p.getY(q * 9 + e), p.getZ(q * 9 + e))); c.multiplyScalar(1 / 8); const w = 1 - (q / LONG) * 0.72; for (let e = 0; e < 9; e++) { const n = q * 9 + e; p.setXYZ(n, mix(c.x, p.getX(n), w), mix(c.y, p.getY(n), w), mix(c.z, p.getZ(n), w)) } }
    g.computeVertexNormals()
    return put(g, pitch)
  })
  const cloud = keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { a: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 n,e,w;uniform float t;void main(){w=position;vec3 p=position*(1.+.06*sin(position.x*1.4+t)*sin(position.y*1.7-t*.8)+.04*sin(position.z*2.3+t*1.3));vec4 q=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying vec3 n,e,w;uniform float a,t;void main(){float f=max(0.,dot(normalize(n),normalize(e)));float k=.5+.5*sin(w.x*1.9+t)*sin(w.y*2.3-t*.7)*sin(w.z*1.6+t*.5);gl_FragColor=vec4(.004,.004,.006,a*smoothstep(.16+k*.34,.62+k*.34,f));}',
  }))
  // three skins of it, each at its own pace, so that it has no edge
  const murk = [6.9, 6.2, 5.6].map((w, i) => { const m = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(w, 5)), i ? keep(cloud.clone()) : cloud); m.position.y = CY; m.rotation.set(i * 1.3, i * 2.1, 0); m.renderOrder = 5 - i; scene.add(m); return m })
  await breath()
  // the tall ones and the narrow bridge they come along
  const bridge = new Kit()
  bridge.box(30, 0.14, 1.1, 0, -0.07, 0, 0x33443f).box(30, 0.06, 0.06, 0, 0.7, -0.52, 0x1b2523)
  for (let i = 0; i < 26; i++) bridge.box(0.05, 0.7, 0.05, -14.6 + i * 1.17, 0.35, -0.52, 0x1b2523)
  const deck = put(bridge.done('body')), line = Array.from({ length: 9 }, (_, i) => put(tallOne(i).done('body')))
  await breath()
  // the emblem: another copy of the first one, with the eye open. It is a plate of the machine's own metal, bent to the core and welded on
  const seal = put(emblem().done('body'))
  const seams = keep(new THREE.MeshBasicMaterial({ color: 0xff7a2a, fog: false, transparent: true })), sewn = new THREE.Mesh(keep(beads()), seams)
  seal.add(sewn)
  // the first one, thrown on the far wall for the machine to see
  const slide = keep(new THREE.CanvasTexture(thrown(1024)))
  slide.colorSpace = THREE.SRGBColorSpace
  const beam_ = keep(new THREE.MeshBasicMaterial({ map: slide, color: 0xcfe6ff, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })), cast = new THREE.Mesh(keep(new THREE.PlaneGeometry(17, 14.6)), beam_)
  scene.add(cast)
  await breath()
  // the gear: thousands of small bright things that find their places, and then it is one piece
  const gk = new Kit(), TEETH = 40
  gk.who = 2
  gk.lathe([[5.1, -0.5], [5.95, -0.5], [5.95, 0.5], [5.1, 0.5], [5.1, -0.5]], 0x9a6f1d, 80).lathe([[5.96, -0.16], [6.03, -0.16], [6.03, 0.16], [5.96, 0.16]], 0x7a5a1e, 80)
  for (let i = 0; i < TEETH; i++) { const a = (i / TEETH) * TAU; gk.box(0.8, 0.78, 0.42, Math.cos(a) * 6.25, 0, Math.sin(a) * 6.25, i % 5 ? 0x9a6f1d : 0xc4922f, { ry: -a }) }
  const gear = put(gk.done('body'))
  gear.position.y = CY
  const SHARDS = 760, shard = keep(new THREE.BoxGeometry(1, 1, 1)), brass = keep(new THREE.MeshStandardMaterial({ color: 0xc4922f, metalness: 0.75, roughness: 0.36, envMapIntensity: 1.1, flatShading: true }))
  const swarm = new THREE.InstancedMesh(shard, brass, SHARDS), flock = (() => {
    const rnd = dice(217)
    return Array.from({ length: SHARDS }, () => {
      const a = rnd() * TAU, y = rnd() * 2 - 1, w = 5.4 + rnd() * 4.6, c = Math.sqrt(1 - y * y), e = rnd() * TAU, f = 5.5 + rnd() * 1.1, big = rnd()
      return { from: v3(Math.cos(a) * c * w, y * w * 0.9, Math.sin(a) * c * w), to: v3(Math.cos(e) * f, (rnd() - 0.5) * 0.85, Math.sin(e) * f), size: v3(0.07 + big * 0.2, 0.05 + rnd() * 0.12, 0.07 + big * 0.34), axis: v3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), late: rnd(), rest: -e }
    })
  })()
  swarm.position.y = CY; swarm.frustumCulled = false; bin.push(swarm)
  scene.add(swarm)
  const fly = (k_: number, some: number) => {
    const m = new THREE.Matrix4(), p = v3(0, 0, 0), r = new THREE.Quaternion(), end = new THREE.Quaternion(), s = v3(0, 0, 0), y = v3(0, 1, 0)
    flock.forEach((o, i) => {
      const u = ease(Math.min(1, Math.max(0, (k_ - o.late * 0.5) / 0.44))), w = 1 - u
      p.copy(o.from).lerp(o.to, u); p.x += Math.sin(t + o.late * 40) * 0.45 * w; p.y += Math.cos(t * 0.8 + o.late * 30) * 0.45 * w; p.z += Math.sin(t * 0.7 + o.late * 50) * 0.45 * w
      r.setFromAxisAngle(o.axis, t * (0.6 + o.late) + o.late * 9).slerp(end.setFromAxisAngle(y, o.rest), u)
      swarm.setMatrixAt(i, m.compose(p, r, s.copy(o.size).multiplyScalar(Math.min(1, Math.max(0, some * 1.6 - o.late * 0.6)))))
    })
    swarm.instanceMatrix.needsUpdate = true
  }
  // the earth: it comes up to the edge of the core and no further
  const soil = (() => {
    const g = new THREE.RingGeometry(3.2, 30.5, 110, 40).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), rnd = dice(46)
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), z = p.getZ(i), w = Math.hypot(px, z), bump = Math.sin(px * 0.7 + z * 0.4) * 0.5 + Math.sin(z * 1.1 - px * 0.5) * 0.35 + Math.sin(px * 2.3) * Math.sin(z * 2.1) * 0.22 + (rnd() - 0.5) * 0.24
      const rim_ = THREE.MathUtils.smoothstep(w, 7.4, 11.4), slope = THREE.MathUtils.smoothstep(w, 14, 29)
      p.setY(i, mix(-7, 0, rim_) + bump * rim_ + slope * 4.6 * (0.7 + 0.3 * Math.sin(Math.atan2(z, px) * 5)))
      c.set([0x5a3f2c, 0x4a3324, 0x674933, 0x3f2c20][Math.floor(rnd() * 4)]); col.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return put(g.toNonIndexed(), keep(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 })))
  })()
  await breath()
  // the six in the lift, and what comes for two of them
  const ride = makeRide(scene, keep)
  await breath()
  // a lamp on the tip of each dish: they hold the machine, and they can fail
  const bulb = keep(new THREE.IcosahedronGeometry(0.19, 1)), beam = keep(new THREE.CylinderGeometry(0.03, 0.16, 1, 8, 1, true).translate(0, 0.5, 0))
  const warm = keep(new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false })), ray = keep(new THREE.MeshBasicMaterial({ color: 0xffd98a, fog: false, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending }))
  const sinks = tips.map((o) => { const g = new THREE.Group(), a = new THREE.Mesh(bulb, warm), b = new THREE.Mesh(beam, ray), d = v3(0, CY, 0).sub(o); b.scale.y = d.length() - R - 0.1; b.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); g.position.copy(o); g.add(a, b); scene.add(g); return g })
  /** The order they light up in is not the order they stand in. */
  const TURN = tips.map((_, i) => (i * 5) % 13)
  // the acid: it stops under the gallery
  const acid = keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, w: { value: 0 } },
    vertexShader: 'varying vec3 p;varying float z;void main(){p=(modelMatrix*vec4(position,1.)).xyz;vec4 q=viewMatrix*vec4(p,1.);z=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec3 p;varying float z;uniform float t,a,w;
      void main(){float r=length(p.xz),n=sin(p.x*1.3+t*.7+sin(p.z*.9))*sin(p.z*1.7-t*.5+sin(p.x*.7)),s=smoothstep(.55,.95,n)*.5;
      float at=smoothstep(3.6,1.2,abs(r-1.2))*.5;
      vec3 c=mix(vec3(.10,.15,.012),vec3(.34,.42,.05),.22+.4*s+at);c=mix(c,vec3(.5,.06,.03),w*.35);
      c=mix(c,vec3(.10,.16,.10),1.-exp(-z*z*.0011));
      gl_FragColor=vec4(c,a*.93);
      #include <colorspace_fragment>
      }`,
  }))
  const pool = new THREE.Mesh(keep(new THREE.CircleGeometry(31, 48).rotateX(-Math.PI / 2)), acid)
  pool.renderOrder = 2
  scene.add(pool)
  // what the pointer does: a needle from the gallery, and the frames of "inside", one in the other
  const line_ = keep(new THREE.MeshStandardMaterial({ color: 0xc3d0c9, emissive: 0x4a5a54, roughness: 0.42, metalness: 0.35, fog: false })), last_ = keep(new THREE.MeshBasicMaterial({ color: 0xff5a4a, fog: false }))
  const frames = Array.from({ length: 6 }, (_, i) => { const g = new Kit(), w = 4.6 - i * 0.66, b = 0.024 + i * 0.006; for (const s of [-1, 1]) g.box(w * 2 + b * 2, b * 2, b * 7, 0, s * w, 0, 0xffffff).box(b * 2, w * 2, b * 7, s * w, 0, 0, 0xffffff); const m = new THREE.Mesh(keep(g.done('body')), i === 5 ? last_ : line_); m.frustumCulled = false; scene.add(m); return m })
  const nk = new Kit()
  nk.add(new THREE.CylinderGeometry(0.004, 0.11, 7.4, 6).translate(0, -3.7, 0), 0xc8d4cd).add(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 6).translate(0, -7.2, 0), 0x2f3f3b).add(new THREE.TorusGeometry(0.42, 0.05, 6, 24).rotateX(Math.PI / 2).translate(0, -5.6, 0), 0xc98f2e)
  const needle = put(nk.done('body'))
  needle.quaternion.setFromUnitVectors(v3(0, 1, 0), AIM.clone().negate())
  // the old computer they asked: it stands on a trolley, on the gallery
  const ok_ = new Kit(), OLD = 0xa89f86
  ok_.box(0.62, 0.5, 0.5, 0, 1.12, 0, OLD).box(0.5, 0.38, 0.04, 0, 1.14, 0.25, 0x1a1c18).box(0.66, 0.1, 0.36, 0, 0.83, 0.2, OLD).box(0.56, 0.03, 0.2, 0, 0.89, 0.24, 0x3b382f).box(0.72, 0.04, 0.62, 0, 0.76, 0.08, 0x26332f)
  for (const [x_, z_] of [[-0.32, -0.18], [0.32, -0.18], [-0.32, 0.34], [0.32, 0.34]]) ok_.bar(v3(x_, 0, z_), v3(x_, 0.76, z_), 0.022, 0x26332f, 6)
  for (let i = 0; i < 4; i++) ok_.box(0.03, 0.3, 0.012, -0.314, 1.13, -0.16 + i * 0.09, 0x6f6854)
  ok_.hose([v3(0.1, 0.95, -0.26), v3(0.3, 0.4, -0.5), v3(0.7, 0.03, -0.3), v3(2.4, 0.03, 0.2)], 0.025, 0x111816, 20)
  const old = put(ok_.done('body')), cs = document.createElement('canvas'), pen = ((cs.width = 256), (cs.height = 192), cs.getContext('2d')!), page_ = keep(new THREE.CanvasTexture(cs))
  page_.colorSpace = THREE.SRGBColorSpace
  const tube = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.45, 0.34)), keep(new THREE.MeshBasicMaterial({ map: page_, fog: false, toneMapped: false })))
  tube.position.set(0, 1.14, 0.272)
  old.add(tube)
  let typed = -1
  /** It writes, line after line, and nobody can read it from here. */
  const type = () => {
    const n = Math.floor(t * 14)
    if (n === typed) return
    typed = n
    pen.fillStyle = '#071008'; pen.fillRect(0, 0, 256, 192)
    pen.fillStyle = '#8dffa0'
    const rows = Math.floor(n / 26)
    for (let y = 0; y < 13; y++) { const row = rows - 12 + y, r = dice(row * 7 + 900); if (row < 0) continue; const w = y === 12 ? n % 26 : 26; let x_ = 0; const pad = Math.floor(r() * 4); for (let i = 0; i < w; i++) { const on_ = r() > 0.24; if (on_ && i >= pad) pen.fillRect(14 + x_, 14 + y * 13, 6, 8); x_ += 9 } if (y === 12 && n % 8 < 5) pen.fillRect(14 + x_, 14 + y * 13, 8, 9) }
    page_.needsUpdate = true
  }
  const marks = () => {
    const p = now, q = (k_: number, a: number, b: number) => Math.min(1, Math.max(0, (k_ - a) / (b - a)))
    // the crew: the bridge comes in, they stop in front of the machine while they weld, and they go on
    const on_ = p.crew > 0.001 && p.crew < 0.999, go = 0.5 * ease(q(p.crew, 0.04, 0.36)) + 0.5 * ease(q(p.crew, 0.7, 0.97))
    deck.visible = on_; deck.position.set(mix(-32, 0, ease(q(p.crew, 0, 0.12))) + mix(0, 32, ease(q(p.crew, 0.92, 1))), -0.62, 7.4)
    line.forEach((m, i) => { m.visible = on_; const px = mix(-12 - i * 1.75, 28 - i * 1.75, go); m.position.set(px, -0.62 + Math.abs(Math.sin(px * 1.9 + i)) * 0.09, 7.4 + Math.sin(i * 2.4) * 0.16); m.rotation.z = Math.sin(px * 1.9 + i) * 0.03; if (px < -13.6 || px > 14.4) m.visible = false })
    // the emblem turns with the half it is on. When the core comes out it floats off with the rest, and makes way as the plates do
    const at_ = SEAL.clone().applyAxisAngle(v3(0, 1, 0), spin.value.x), on = ease(q(p.seal, 0, 0.55)), over = ease(q(p.flip, 0.2, 0.62))
    seal.visible = p.seal > 0.01
    // it comes down from the dark above, the welds burn, and then they go cold
    seal.position.copy(at_).multiplyScalar(open.value * 1.1 + (1 - on) * 2.2).add(v3(0, CY + (1 - on) * 5, 0)); seal.lookAt(at_.clone().multiplyScalar(40).add(seal.position))
    if (over > 0) {
      const to = drift(at_), d = to.clone().normalize(), c = toCam.value, f = d.dot(c), s = d.sub(c.clone().multiplyScalar(f)), l = s.length()
      to.add(s.normalize().multiplyScalar(Math.max(0, 0.62 - l) * Math.min(1, Math.max(0, f / 0.4)) * 7.5 * part.value))
      seal.rotateX(over * (0.16 + 0.03 * Math.sin(beatAt.value * 0.5))); seal.rotateZ(over * 0.2)
      seal.position.lerp(to.add(v3(0, CY, 0)).sub(v3(0, 0, R).applyQuaternion(seal.quaternion)), over)
    }
    loose_.visible = p.flip > 0.12; loose_.scale.setScalar(0.35 + 0.65 * ease(q(p.flip, 0.12, 0.8))); loose_.rotation.y = Math.sin(beatAt.value * 0.13) * 0.05
    seams.opacity = q(p.seal, 0.5, 0.62) * (1 - 0.94 * q(p.seal, 0.8, 1)); sewn.visible = seams.opacity > 0.07
    beam_.opacity = 0.85 * q(p.dim, 0.35, 0.9) * (1 - q(p.crew, 0.8, 0.95)); cast.visible = beam_.opacity > 0.01
    // no wall to be seen on a tall screen: there it falls on the machine itself
    if (W < H) { cast.position.set(0, 3.7, 7.2); cast.rotation.y = 0; cast.scale.setScalar(0.33) } else { cast.position.set(-12.6, 8.4, -9.6); cast.rotation.y = 0.45; cast.scale.setScalar(0.53) }
    // the limbs: cloud, hold, pull, and nothing. What they pulled stays down, and bent
    const grip = q(p.limbs, 0.1, 0.46), pull = ease(q(p.limbs, 0.46, 0.8)), gone = q(p.limbs, 0.82, 0.97)
    limbs.forEach((m, i) => { m.visible = grip > 0 && gone < 1; m.geometry.setDrawRange(Math.floor(LONG * gone * 0.98) * 48, Math.floor(LONG * (grip - gone * 0.98)) * 48); m.position.y = -pull * (3.4 - (i % 2) * 0.7) })
    down.forEach((m, i) => { const o = held[i], lean = pull * (0.2 + (i % 3) * 0.06), a = Math.atan2(o.z, o.x) + (i - 1.5) * 0.7; m.position.set(o.x, -6 - pull * (3.4 - (i % 2) * 0.7), o.z); m.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean) })
    const thick_ = Math.min(q(p.limbs, 0, 0.14), 1 - q(p.limbs, 0.74, 0.96)); murk.forEach((m, i) => { const u = (m.material as THREE.ShaderMaterial).uniforms; u.a.value = thick_ * (i ? 0.85 : 0.7); u.t.value = t * (1 + i * 0.45) + i * 9; m.visible = thick_ > 0 })
    // the gear
    gear.visible = p.gear > 0.55; swarm.visible = p.gear > 0.001 && p.gear < 0.9
    if (swarm.visible) fly(q(p.gear, 0.1, 0.72), Math.min(q(p.gear, 0, 0.12), 1 - q(p.gear, 0.74, 0.9)))
    const thick = q(p.gear, 0.55, 0.85); gear.scale.set(1, thick || 0.001, 1)
    // the earth
    soil.visible = p.soil > 0.005; soil.position.y = mix(-11, 0.95, ease(p.soil))
    // the thirteen: one after the other, and in the end only four
    const buried = p.soil > 0.2 && p.soil < 0.99 && p.car < 0.4
    sinks.forEach((g, i) => { const h = HELD.indexOf(i); g.visible = !buried && p.ring * 13.5 > TURN[i] + 0.5 && !(TURN[i] < 9 && p.fail * 9.5 > TURN[i] + 0.4) && (h < 0 || p.limbs < 0.4); g.children[1].visible = p.ring < 0.999 || p.acid > 0.01 || (p.far > 0.02 && p.old < 0.02) })
    // the acid
    pool.visible = p.acid > 0.01; pool.position.y = mix(-9.5, -0.34, ease(p.acid)); acid.uniforms.t.value = t; acid.uniforms.a.value = q(p.acid, 0, 0.12); acid.uniforms.w.value = p.wake
    // the pointer: the frames come one for each line of the paper, and in the end they close on the core
    const shut = ease(q(p.flip, 0.02, 0.34)), show = 1 - q(p.flip, 0.26, 0.36)
    frames.forEach((m, i) => { const k_ = ease(q(p.nest, i, i + 0.8)); m.visible = k_ > 0.01 && show > 0.01; m.position.copy(cam.position).sub(v3(0, CY, 0)).setLength(5.6 - i * 0.1).add(v3(0, CY, 0)); m.quaternion.copy(cam.quaternion); m.scale.setScalar(mix(1.5, 1, k_) * mix(1, 0.12, shut)) })
    needle.visible = p.nest > 0.02 && p.flip < 0.7; needle.position.copy(AIM).multiplyScalar(R + 0.3 + (1 - ease(q(p.nest, 0, 1))) * 9 - 0.7 * ease(q(p.flip, 0.02, 0.2)) + 9 * ease(q(p.flip, 0.42, 0.7))).add(v3(0, CY, 0))
    // the old computer
    old.visible = p.old > 0.02 && p.white < 0.3; old.position.set(W / H > 1.1 ? 0.5 : 0.3, -1.6 * (1 - ease(p.old)), 16.75); old.rotation.y = 0.12; tube.visible = p.dead < 0.3
    if (old.visible && tube.visible) type()
    // the lift
    ride.move(p, t, W < H)
  }

  // what is kept inside: only seen when the plates come loose. The first time it is a light, and the second time it looks back
  const heart = keep(new THREE.ShaderMaterial({
    uniforms: { on: { value: 0 }, beat: { value: 0 } },
    vertexShader: 'varying vec3 n,e;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec3 n,e;uniform float on,beat;
      void main(){float f=max(0.,dot(normalize(n),normalize(e)));
      vec3 c=mix(vec3(.2,.0,.012),vec3(.62,.006,.012),smoothstep(.1,.72,f));
      c=mix(c,vec3(1.,.045,.025),smoothstep(.68,.95,f+beat*.02));
      c=mix(c,vec3(1.,.3,.16),smoothstep(.93,1.,f+beat*.012));
      gl_FragColor=vec4(c*on,1.);
      #include <colorspace_fragment>
      }`,
  }))
  const ember = new THREE.PointLight(0xff1a14, 0, 16, 1.4)
  ember.position.set(0, CY, 0)
  scene.add(ember)
  const inner = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(R * 0.84, 4)), heart)
  inner.position.y = CY
  // the eye is round, wet, and has two lids of the same stuff as the frame, which close now and then
  const iris = keep(new THREE.ShaderMaterial({
    uniforms: { slit: { value: 0.2 }, on: { value: 0 } },
    vertexShader: 'varying vec3 o,n,e;void main(){o=normalize(position);vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec3 o,n,e;uniform float slit,on;
      void main(){vec2 v=o.xy/.74;float r=length(v),a=atan(v.y,v.x);
      float f=.5+.5*sin(a*46.+sin(a*9.)*3.+r*5.);
      vec3 c=mix(vec3(1.,.72,.3),vec3(.86,.1,.07),smoothstep(.12,.82,r+f*.16));
      c=mix(c,vec3(.16,.0,.016),smoothstep(.76,.97,r));
      float vein=smoothstep(.93,1.,sin(a*17.+sin(r*13.)*1.6));c=mix(c,vec3(.3,.012,.02)+vein*vec3(.25,.02,.02),smoothstep(.98,1.06,r));
      float w=slit*sqrt(max(0.,1.-v.y*v.y/.72)),p=smoothstep(w+.03,w-.01,abs(v.x));
      c=mix(c,vec3(.02,.0,.008),p*step(abs(v.y),.86)*step(r,1.));
      float lit=.35+.65*max(0.,dot(n,normalize(vec3(-.35,.75,.7))));c*=mix(.5,1.1,lit)*on;
      vec3 h=normalize(normalize(vec3(-.5,.8,.9))+e);c+=vec3(1.,.86,.78)*pow(max(0.,dot(n,h)),220.)*on+vec3(.5,.2,.15)*pow(max(0.,dot(n,h)),18.)*.16*on;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
  }))
  const lens = new THREE.Group(), eye = new THREE.Mesh(keep(new THREE.SphereGeometry(1.72, 48, 32)), iris)
  const flesh = keep(new THREE.MeshStandardMaterial({ color: 0x4a1015, roughness: 0.42, metalness: 0.2, flatShading: true, side: THREE.DoubleSide, fog: false }))
  const lids = [1, -1].map((q) => { const m = new THREE.Mesh(keep(new THREE.SphereGeometry(1.9, 15, 5, 0, TAU, 0, Math.PI / 2)), flesh), g = new THREE.Group(); if (q < 0) m.rotation.x = Math.PI; g.add(m); lens.add(g); return g })
  const socket = new THREE.Mesh(keep(new THREE.TorusGeometry(2.02, 0.24, 5, 15)), flesh)
  lens.position.y = CY
  // the bare core is the eye: it has the same middle and the same size
  lens.scale.setScalar(1.5)
  lens.add(eye, socket)
  scene.add(inner, lens)

  // light in the air: behind the core, and up from the pit
  const hazeC = new THREE.Color(COLD.haze), air = (w: number, h: number, x: number, y: number, z: number, a: number, rot = 0) => {
    const m = keep(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { c: { value: hazeC }, a: { value: a } },
      vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float a;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(c,a*d*d*(3.-2.*d));\n#include <colorspace_fragment>\n}',
    }))
    const p = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), m)
    p.position.set(x, y, z); p.rotation.x = rot
    scene.add(p)
    return m
  }
  const back = air(52, 34, 0, 3, -10.5, 0.62), pit = air(40, 15, 0, -3.4, -6, 0.75), rise = air(34, 12, 0, -5.2, 9.5, 0.55)

  const key = new THREE.DirectionalLight(COLD.key, 1.9), sky = new THREE.HemisphereLight(COLD.sky, COLD.low, 0.8), rim = new THREE.DirectionalLight(0x9fc4ff, 2.2), lamp = new THREE.PointLight(0xffd9a0, 5, 7, 1.6), under = new THREE.PointLight(COLD.haze, 420, 30, 1.7)
  key.position.set(-13, 19, 15); key.target.position.set(0, 2, 0)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05
  Object.assign(key.shadow.camera, { left: -19, right: 19, top: 17, bottom: -15, near: 2, far: 60 })
  rim.position.set(14, 9, -16); lamp.position.set(0, 2.4, 22.2); under.position.set(0, -5, 4)
  scene.add(key, key.target, sky, rim, lamp, under)

  const ACID = new THREE.Color(0x7f9320)
  const cold = Object.fromEntries(Object.entries(COLD).map(([n, c]) => [n, new THREE.Color(c)])) as Record<keyof typeof COLD, THREE.Color>
  const pale = Object.fromEntries(Object.entries(PALE).map(([n, c]) => [n, new THREE.Color(c)])) as Record<keyof typeof COLD, THREE.Color>
  const glint = new THREE.PointLight(0xffa24d, 0, 14, 1.6)
  glint.position.set(13, 1, -12.5)
  scene.add(glint)
  // one lamp for the things that make their own light, wherever that is: the weld, the old computer, the pictures in the lift
  const spot = new THREE.PointLight(0xffffff, 0, 24, 1.5)
  scene.add(spot)
  const red = Object.fromEntries(Object.entries(RED).map(([n, c]) => [n, new THREE.Color(c)])) as Record<keyof typeof COLD, THREE.Color>

  let want: Pose = { ...START }, shot = 0
  const now: Pose = { ...want }
  const see = { x: 0, y: 0, tx: 0, ty: 0 }
  let orbit = 0, orbitTo = 0, W = 0, H = 0, on = false, raf = 0, t = 0, last = 0, quiet = 0, turned = 0
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight
    if (!w || (w === W && h === H)) return
    W = w; H = h
    gl.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.6 : 1.75))
    gl.setSize(w, h, false)
  }
  const at = v3(0, 0, 0), eyeAt = v3(0, 0, 0)
  const draw = () => {
    size()
    if (!W) return
    const wide = W / H, o = ease(now.out), n = ease(now.near)
    // a tall screen opens the angle until the core fits its width
    cam.aspect = wide
    cam.fov = wide > 1.25 ? 46 : Math.min(74, (2 * Math.atan(Math.tan((23 * Math.PI) / 180) * (1.25 / wide) ** 0.72) * 180) / Math.PI)
    const f_ = ease(now.far) * (1 - n), z = mix(mix(23.1, 17.3 + f_ * 2.3, o), 11.6, n), y = mix(mix(1.62, 1.95 + f_ * 0.35, o), 3.3, n), a = orbit * o + see.x * 0.05 * (0.3 + o)
    cam.position.set(Math.sin(a) * z, y - see.y * 0.35 * o, Math.cos(a) * z)
    if (o < 0.6) cam.position.set(see.x * 0.12, y, z)
    at.set(0, mix(mix(1.75, 3.55, o), 3.8, n), 0)
    // a tall screen steps back while the limbs hold the towers
    if (wide < 1) { const b_ = ease(Math.max(0, Math.min(1, (now.limbs - 0.04) / 0.26, (1 - now.limbs) / 0.14))); cam.position.x *= 1 + b_ * 0.13; cam.position.z *= 1 + b_ * 0.13 }
    // back from the rail, to have the old computer in the picture
    const c_ = ease(now.old) * f_
    cam.position.y -= c_ * 0.35; at.y -= c_ * 1.35
    // down at the foot of it, looking up
    const l_ = ease(now.low)
    if (l_) { cam.position.lerp(eyeAt.set(Math.sin(a) * 12.4 + 1.9, -0.55, Math.cos(a) * 12.4), l_); at.lerp(eyeAt.set(0, 4.7, 0), l_) }
    // the camera in the lift: high up in the corner behind them
    const c = ease(now.car)
    if (c) { cam.position.lerp(eyeAt.set(0.35 + see.x * 0.1, 2.2, 25.55), c); at.lerp(eyeAt.set(-0.02, 1.16, 21.4), c) }
    if (c && wide < 1) at.y += c * 0.25
    // the doors open: the camera comes to the middle, low, with the three of them on the sides and the core between them
    const m_ = c * ease(now.leave)
    if (m_) { cam.position.lerp(eyeAt.set(see.x * 0.06, 1.26, wide < 1 ? 25.4 : 24.7), m_); at.lerp(eyeAt.set(0, 1.5, 21), m_) }
    cam.lookAt(at)
    const side = ease(now.read) * (wide > 1.1 ? 0.23 : 0), lift_ = ease(now.read) * (wide > 1.1 ? 0 : mix(0.16, 0.285, now.high))
    if (side || lift_) cam.setViewOffset(W, H, -side * W, lift_ * H, W, H); else cam.clearViewOffset()
    cam.updateProjectionMatrix()
    const d = ease(now.doors)
    doors[0].position.x = -0.595 - d * 1.2; doors[1].position.x = 0.595 + d * 1.2
    chink.visible = d < 0.01 && now.car < 0.4; (chink.material as THREE.MeshBasicMaterial).color.copy(cold.haze)
    // awake
    const w = now.wake, beat = reduced ? 0 : Math.sin(t * 1.15), wh = now.white, dk = now.dead, so = ease(now.soil)
    flip.value = now.flip; poke.value = ease(now.poke); white.value = wh; dead.value = dk; beatAt.value = reduced ? 0 : t
    const g_ = now.gear * now.gear
    spin.value.set(g_ * (0.35 + turned * 0.11), -g_ * (0.2 + turned * 0.075))
    // the gear leans out of the way of the eye, towards whoever is looking
    const lean_ = 0.5 * ease(Math.min(1, now.eye * now.wake * 3)), side_ = Math.atan2(cam.position.x, cam.position.z)
    gear.quaternion.setFromEuler(new THREE.Euler(lean_, side_, 0, 'YXZ')).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), turned * 0.05 - side_))
    toCam.value.copy(cam.position).sub(v3(0, CY, 0)).normalize()
    marks()
    open.value = w * (0.42 + beat * 0.06)
    fog.color.copy(cold.fog).lerp(pale.fog, wh).lerp(red.fog, w).multiplyScalar(1 - dk * 0.96); hazeC.copy(cold.haze).lerp(pale.haze, wh).lerp(red.haze, w)
    // awake for the last time, what is far away sinks into the dark and the core stands out
    fog.density = mix(mix(0.025, 0.019, wh), 0.042, w * wh); fog.color.multiplyScalar(1 - 0.45 * w * wh); hazeC.multiplyScalar(1 - 0.5 * w * wh)
    gl.setClearColor(fog.color)
    key.color.copy(cold.key).lerp(pale.key, wh).lerp(red.key, w); sky.color.copy(cold.sky).lerp(pale.sky, wh).lerp(red.sky, w); sky.groundColor.copy(cold.low).lerp(pale.low, wh).lerp(red.low, w)
    // while they work on it the hall is dark; the acid gives its own colour to what is over it
    const lit_ = (1 - dk * 0.955) * (1 - 0.8 * now.dim) * (1 - 0.6 * w * wh), sour = now.acid * (1 - w * 0.6)
    fog.color.lerp(ACID, sour * 0.22).multiplyScalar(1 - now.dim * 0.55); hazeC.lerp(ACID, sour * 0.5); gl.setClearColor(fog.color)
    under.color.copy(hazeC)
    const s_ = now.car > 0.4 ? ride.spot : null
    if (s_) { spot.position.copy(s_.at); spot.color.setHex(s_.color); spot.intensity = s_.power }
    else if (now.dim > 0.01 && now.crew > 0) { spot.position.copy(SEAL).multiplyScalar(R + 1.7).add(v3(0.4, CY - 1.5, 0)); spot.color.setHex(0xcfe4ff); spot.intensity = Math.min(1, seams.opacity * 1.3) * 90 * (reduced ? 1 : 1 + 0.16 * Math.sin(t * 9) * Math.sin(t * 5.3)) }
    else if (now.old > 0.02 && dk < 0.3) { spot.position.set(0.4, 1.35, 17.9); spot.color.setHex(0x8dffa0); spot.intensity = now.old * 2.2 }
    else spot.intensity = 0
    key.intensity = mix(mix(1.9, 2.1, wh), 1.3, w) * lit_; sky.intensity = mix(0.8, 1.7, wh * (1 - w)) * lit_; rim.intensity = mix(2.2, 0.3, w) * lit_; under.intensity = mix(420, 160, so) * lit_; body.envMapIntensity = skin.envMapIntensity = 0.42 * lit_ * (1 - 0.6 * now.car)
    back.uniforms.a.value = mix(0.62, 0.8, w) * lit_; pit.uniforms.a.value = mix(0.75, 0.6, w) * lit_ * (1 - so); rise.uniforms.a.value = mix(0.55, 0.4, w) * lit_ * (1 - so)
    lamp.color.setHex(0xffd9a0).lerp(red.haze, now.car * w * 0.45); lamp.intensity = mix(5, 5.5 * (1 - 0.45 * Math.min(1, now.feed)) * (now.stab > 0.6 ? 0.35 : 1) * (1 - 0.88 * now.leave), now.car)
    glint.intensity = dk * (60 + beat * 8)
    const bare = ease(flip.value); inner.scale.setScalar(mix(1, 0.62, bare)); heart.uniforms.on.value = Math.max(w, bare * 0.85, dk * 0.6, poke.value * 0.8); heart.uniforms.beat.value = beat; ember.intensity = Math.max(w, poke.value * 0.5, bare * 0.4 * (1 - wh * 0.8)) * (260 + beat * 50) * (1 - now.eye * 0.5); part.value = Math.max(w * now.eye, bare * 0.6)
    glow.color.setRGB(1, mix(1, 0.34, w), mix(1, 0.3, w)).multiplyScalar(1 - 0.72 * now.leave * now.car)
    lamps.color.copy(glow.color)
    // the eye follows whoever is reading, and the pointer
    const wide_ = Math.min(1, w * 1.3) * now.eye, nap = reduced ? 0 : Math.max(0, 1 - Math.abs(((t + 2) % 7.3) - 0.16) / 0.16)
    lens.visible = now.eye > 0.0005; inner.visible = !lens.visible
    lens.lookAt(eyeAt.copy(cam.position).lerp(at, 0.12))
    eye.rotation.set(see.y * 0.16, see.x * 0.3, 0)
    const lift__ = (0.5 + now.last * 0.34) * ease(wide_) * (1 - nap)
    lids[0].rotation.x = -lift__; lids[1].rotation.x = lift__ * 0.8
    iris.uniforms.on.value = Math.min(1, w * 1.4); iris.uniforms.slit.value = mix(0.5, 0.15 + beat * 0.015 + now.last * 0.3, w)
    gl.render(scene, cam)
  }
  const settle = (k_: number) => {
    let far = 0
    for (const q of Object.keys(now) as (keyof Pose)[]) { const s = want[q] - now[q]; far += Math.abs(s); now[q] += s * k_ }
    see.x += (see.tx - see.x) * k_ * 0.6; see.y += (see.ty - see.y) * k_ * 0.6; orbit += (orbitTo - orbit) * k_
    return far
  }
  const tick = (ms: number) => {
    // awake, turned inside out, or with a gear on it, the machine moves by itself; if not, nothing is drawn until something changes
    const alive = want.wake > 0 || now.wake > 0.01 || ((now.gear > 0 || now.flip > 0.02 || (now.limbs > 0 && now.limbs < 1) || (now.crew > 0 && now.crew < 1) || now.acid > 0.01 || now.old > 0.02) && now.car < 0.5)
    const dt = Math.min(0.05, (ms - last) / 1000)
    last = ms; t += dt; turned += dt
    const far = settle(1 - Math.exp(-dt * 7)) + Math.abs(see.tx - see.x) + Math.abs(see.ty - see.y) + Math.abs(orbitTo - orbit)
    quiet = alive || far > 0.002 ? 0 : quiet + 1
    draw()
    raf = on && quiet < 4 ? requestAnimationFrame(tick) : 0
  }
  const stir = () => { quiet = 0; if (on && !raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(tick) } }
  const still = () => { settle(1); draw() }
  // the programs are made while the page answers
  await gl.compileAsync(scene, cam).catch(() => 0)
  const ro = new ResizeObserver(() => { if (!raf) draw() })
  ro.observe(cv)
  return {
    pose(p) { want = p; if (reduced || p.cut !== shot) { shot = p.cut; still() } if (!reduced) stir() },
    look(x, y) { if (!reduced) { see.tx = x; see.ty = y; stir() } },
    turn(dx) { orbitTo = Math.max(-0.95, Math.min(0.95, orbitTo + dx)); if (reduced) still(); else stir() },
    run(v) { if (reduced) { if (v) still(); return } if (v === on) return; on = v; stir() },
    snap: () => { if (!reduced) still() },
    still,
    cost: () => gl.info.render.triangles,
    end() { on = false; cancelAnimationFrame(raf); ro.disconnect(); bin.forEach((d) => d.dispose()); gl.dispose(); gl.forceContextLoss() },
  }
}
