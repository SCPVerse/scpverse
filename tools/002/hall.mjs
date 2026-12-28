// The warehouse where SCP-002 is kept, and what waits at the yellow line. Metres; x right, y up, z towards us; the lump stands at 0, 0.
import { Scene } from './trace.mjs'
import { THREE, V, at, ball, noise, quad, rbox, sheet, swell, tube, turn } from './geo.mjs'
import { HATCH, mouth, skin } from './lump.mjs'
import { person, monkey } from './folk.mjs'

const I = [0, 0, 0], PI = Math.PI
export const LINE = 3.75
/** o: breath 0..1, door 0..1 (0 shut, 1 wide open), wheel (turns), things: which of cage, bed, person, belt. */
export function hall(o = {}) {
  const S0 = SPOT[o.view || 'wide'], s = new Scene(), mo0 = mouth(), add = (g, m, mat, grp = 'hall', hole) => {
    if (hole) { // no skin inside the ring
      const P = g.attributes.position, ix = g.index.array, nx = Math.sin(mo0.az), nz = Math.cos(mo0.az), out = []
      for (let i = 0; i < ix.length; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += P.getX(ix[i + k]) / 3; y += P.getY(ix[i + k]) / 3; z += P.getZ(ix[i + k]) / 3 } const f = x * nx + z * nz, a = Math.hypot(x * nz - z * nx, y - HATCH.y); if (f < 0 || a > HATCH.r + 0.02) out.push(ix[i], ix[i + 1], ix[i + 2]) }
      g.setIndex(out)
    }
    return s.add(g, m, mat, grp)
  }
  // floor and walls
  add(quad([-16, 0, 14], [16, 0, 14], [16, 0, -8], [-16, 0, -8]), null, 'concrete', 'floor')
  const wall = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.24), ux = (x1 - x0) / L, uz = (z1 - z0) / L; add(sheet((u, v) => { const a = u * L, p = ((a / 0.24) % 1), d = 0.035 * Math.max(-1, Math.min(1, 2.6 * Math.sin(p * 2 * PI))); return [x0 + ux * a - uz * d, v * 9, z0 + uz * a + ux * d] }, n * 8, 1), null, 'corrug', 'hall') }
  wall(-15, -7, 15, -7); wall(-13, 14, -13, -7); wall(13, -7, 13, 14)
  for (const x of [-10, -5, 0, 5, 10]) { add(rbox(0.26, 9, 0.05, 0.01), at([x, 4.5, -6.72]), 'beam'); add(rbox(0.05, 9, 0.22, 0.01), at([x, 4.5, -6.82]), 'beam') }
  for (const y of [3.4, 6.8]) add(rbox(30, 0.16, 0.1, 0.01), at([0, y, -6.86]), 'beam')
  // light: two cold banks behind and above, one softer over the line
  const lamp = (x, y, z, w, d, c, p) => { s.lights.push({ kind: 'quad', at: [x - w / 2, y, z - d / 2], a: [w, 0, 0], b: [0, 0, d], n: [0, -1, 0], area: w * d, c, power: p }); if (o.tubes !== false) add(quad([x - w / 2, y + 0.01, z - d / 2], [x + w / 2, y + 0.01, z - d / 2], [x + w / 2, y + 0.01, z + d / 2], [x - w / 2, y + 0.01, z + d / 2]), null, 'tubel') }
  lamp(-2.6, 7.6, -3.2, 5, 0.9, [15, 19, 22], 9); lamp(4.8, 7.4, -1.2, 1, 5, [10, 13, 15.5], 5); lamp(-3.5, 7.8, 5.2, 4.4, 1, [15, 17, 18], 9)

  if (o.lump !== false) { // the thing
    add(sheet((u, v) => skin(u, v, o.breath || 0), o.fine || 900, (o.fine || 900) / 2), null, 'flesh', 'lump', true)
    // the cable goes in on the right, through an iron collar, down to the floor and up to the socket
    const c0 = V(2.62, 1.35, 0.95), dir = V(0.93, 0.05, 0.34).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), m = new THREE.Matrix4().compose(c0, q, V(1, 1, 1))
    add(turn([[0.001, 0.2], [0.1, 0.2], [0.115, 0.17], [0.115, 0.1], [0.21, 0.08], [0.22, 0.05], [0.22, -0.3]], 40, false), m, 'iron', 'cable')
    for (let i = 0; i < 8; i++) { const t = (i / 8) * 2 * PI; add(new THREE.CylinderGeometry(0.016, 0.016, 0.035, 6), at([Math.cos(t) * 0.17, 0.09, Math.sin(t) * 0.17], I, 1, m), 'steelm', 'cable') }
    add(tube([[2.7, 1.355, 0.98], [3.0, 1.33, 1.1], [3.35, 0.85, 1.25], [3.6, 0.18, 1.45], [4.0, 0.075, 1.5], [4.6, 0.07, 0.95], [5.15, 0.07, 0.1], [5.5, 0.09, -0.75], [5.62, 0.6, -1.15], [5.64, 1.35, -1.22]], 0.068, 220, 16), null, 'cable', 'cable')
  }
  // the post with the socket
  add(rbox(0.34, 9, 0.34, 0.02), at([5.65, 4.5, -1.5]), 'beam'); add(rbox(0.62, 0.86, 0.24, 0.03), at([5.64, 1.75, -1.24]), 'box'); add(rbox(0.5, 0.3, 0.02, 0.01), at([5.64, 1.95, -1.11]), 'beam'); add(ball(0.035), at([5.5, 1.95, -1.09]), 'pilot'); add(turn([[0.001, 0], [0.1, 0], [0.11, 0.02], [0.11, 0.1], [0.09, 0.12]], 30, false), at([5.64, 1.4, -1.22], [PI, 0, 0]), 'iron', 'cable')
  s.lights.push({ kind: 'ball', at: [5.5, 1.95, -1.05], r: 0.04, c: [0.5, 5, 1.6], power: 0.25 })

  if (o.lump !== false) hatch(s, add, o)
  for (const t of o.things || []) ({ cage: () => cage(add, o.cageAt || S0.cage, o.eat), bed: () => bed(add, o.bedAt || S0.bed, o.bedTurn ?? S0.bedTurn), person: () => person(add, at(o.personAt || S0.person, [0, o.face ?? 0.35 + PI, 0]), o.pose || 'stand', {}), belt: () => belt(add, o.beltAt || S0.belt) })[t]()
  return s
}
function hatch(s, add, o) {
  const mo = mouth(), m = at(mo.at, [0, mo.az, 0]), R = HATCH.r, p = (q, r = I, k = 1) => at(q, r, k, m), X90 = [PI / 2, 0, 0]
  // tunnel, flange, bolts
  add(turn([[R, -0.86], [R, 0.05]], 90, false), p([0, 0, 0], X90), 'tunnel', 'hatch')
  add(turn([[R - 0.03, 0.02], [R - 0.03, 0.09], [R - 0.015, 0.105], [R + 0.05, 0.105], [R + 0.06, 0.06], [R + 0.2, 0.05], [R + 0.215, 0.035], [R + 0.215, -0.4]], 100, false), p(I, X90), 'iron', 'hatch')
  for (let i = 0; i < 18; i++) { const t = ((i + 0.5) / 18) * 2 * PI; add(new THREE.CylinderGeometry(0.023, 0.023, 0.03, 6), p([Math.cos(t) * (R + 0.13), Math.sin(t) * (R + 0.13), 0.066], X90), 'steelm', 'hatch') }
  // the room, seen through it. It is as deep as the tunnel; the light that comes out is the room's
  const wd = 1.22, hd = wd * 1.1, ux = o.view === 'tall' ? -0.24 : -0.3, uy = -0.02; add(quad([ux - wd / 2, uy - hd / 2, -0.84], [ux + wd / 2, uy - hd / 2, -0.84], [ux + wd / 2, uy + hd / 2, -0.84], [ux - wd / 2, uy + hd / 2, -0.84]), m, 'inside', 'hatch')
  const on = o.light ?? 1, n = V(0, 0, 1).transformDirection(m), ax = V(0.9, 0, 0).transformDirection(m).multiplyScalar(0.9), b0 = V(-0.45, -0.45, -0.8).applyMatrix4(m); if (on) s.lights.push({ kind: 'quad', at: b0.toArray(), a: ax.toArray(), b: [0, 0.9, 0], n: n.toArray(), area: 0.81, c: [8 * on, 5.2 * on, 2.5 * on], power: 3.7 * on, skip: 0.02 })
  // the door hangs on the left
  const open = (o.door ?? 0.62) * 1.95, D = at([-R - 0.12, 0, 0.13], [0, -open, 0], 1, m), d = (q, r = I) => at(q, r, 1, D), cx = R + 0.12
  add(turn([[0.001, 0.115], [0.2, 0.112], [0.42, 0.095], [0.6, 0.06], [R + 0.035, 0.04], [R + 0.045, 0.02], [R + 0.045, -0.02], [R + 0.03, -0.035], [0.001, -0.035]], 100, true, 5), d([cx, 0, 0.02], X90), 'hatchd', 'hatch')
  add(new THREE.TorusGeometry(R - 0.03, 0.016, 10, 80), d([cx, 0, -0.018]), 'rubber', 'hatch')
  for (const y of [-0.26, 0.26]) { add(rbox(0.3, 0.075, 0.045, 0.012), d([0.12, y, 0.055]), 'iron', 'hatch'); add(new THREE.CylinderGeometry(0.034, 0.034, 0.17, 20), at([-R - 0.12, y, 0.13], I, 1, m), 'steelm', 'hatch') }
  // the wheel
  const w = d([cx, 0, 0.2], [0, 0, (o.wheel || 0) * 2 * PI]); add(new THREE.TorusGeometry(0.265, 0.021, 14, 70), w, 'wheel', 'hatch'); add(turn([[0.001, 0.03], [0.05, 0.028], [0.058, 0], [0.045, -0.02], [0.034, -0.1]], 28), at(I, X90, 1, w), 'wheel', 'hatch')
  for (let i = 0; i < 5; i++) { const t = (i / 5) * 2 * PI; add(tube([[Math.cos(t) * 0.04, Math.sin(t) * 0.04, 0.004], [Math.cos(t) * 0.155, Math.sin(t) * 0.155, -0.012], [Math.cos(t) * 0.262, Math.sin(t) * 0.262, 0]], 0.0135, 10, 10), w, 'wheel', 'hatch') }
  // the camera, on an arm over the ring
  const k = p([0.1, R + 0.34, 0.14]); add(rbox(0.05, 0.3, 0.05, 0.01), p([0.1, R + 0.17, 0.05]), 'iron', 'hatch'); add(rbox(0.17, 0.12, 0.22, 0.018), k, 'box', 'hatch'); add(turn([[0.001, 0.02], [0.034, 0.02], [0.04, 0.06], [0.046, 0.06], [0.046, 0]], 28, false), at([0, 0, 0.1], X90, 1, k), 'rubber', 'hatch'); add(ball(0.009, 10, 8), at([0.06, 0.035, 0.112], I, 1, k), 'pilot', 'hatch')
}
/** A cage with a small monkey in it, and its fruit. */
export function cage(add, p = [-1.3, 0, 4.85], eat = 0) {
  const m = at(p, [0, 0.42, 0]), q = (a, r = I, k = 1) => at(a, r, k, m), g = 'cage', w = 0.66, h = 0.72, d = 0.52
  add(rbox(w + 0.04, 0.05, d + 0.04, 0.012), q([0, 0.035, 0]), 'steelm', g); add(rbox(w - 0.02, 0.012, d - 0.02, 0.004), q([0, 0.066, 0]), 'crate', g)
  for (const x of [-1, 1]) for (const z of [-1, 1]) add(new THREE.CylinderGeometry(0.011, 0.011, h, 12), q([(x * w) / 2, h / 2 + 0.05, (z * d) / 2]), 'steelm', g)
  for (const y of [h + 0.05, h * 0.55]) { for (const z of [-1, 1]) add(rbox(w, 0.014, 0.014, 0.004), q([0, y, (z * d) / 2]), 'steelm', g); for (const x of [-1, 1]) add(rbox(0.014, 0.014, d, 0.004), q([(x * w) / 2, y, 0]), 'steelm', g) }
  const bar = (x, z) => add(new THREE.CylinderGeometry(0.0048, 0.0048, h, 8), q([x, h / 2 + 0.05, z]), 'steelm', g), nx = 12, nz = 9
  for (let i = 1; i < nx; i++) for (const z of [-1, 1]) bar((i / nx - 0.5) * w, (z * d) / 2); for (let i = 1; i < nz; i++) for (const x of [-1, 1]) bar((x * w) / 2, (i / nz - 0.5) * d)
  for (let i = 1; i < nx; i++) add(new THREE.CylinderGeometry(0.0048, 0.0048, d, 8), q([(i / nx - 0.5) * w, h + 0.05, 0], [PI / 2, 0, 0]), 'steelm', g)
  add(tube([[-0.09, h + 0.055, 0], [-0.085, h + 0.12, 0], [0.085, h + 0.12, 0], [0.09, h + 0.055, 0]], 0.009, 30, 10), m, 'steelm', g)
  monkey(add, q([0.02, 0.075, -0.02], [0, -0.12, 0]), eat)
  if (eat !== 2) add(ball(0.03, 22, 16), q([-0.2, 0.1, 0.13]), 'fruit', g)
}
/** A trolley with something the length of a person under a smooth sheet. */
export function bed(add, p, tr = 0.62) {
  const m = at(p, [0, tr, 0]), q = (a, r = I) => at(a, r, 1, m), g = 'bed', L = 1.98, W = 0.66
  add(rbox(L, 0.05, W, 0.02), q([0, 0.68, 0]), 'steelm', g); add(rbox(L - 0.04, 0.08, W - 0.04, 0.035), q([0, 0.74, 0]), 'mattress', g)
  for (const x of [-1, 1]) { for (const z of [-1, 1]) { add(tube([[x * 0.8, 0.66, z * 0.27], [x * 0.8, 0.14, z * 0.27]], 0.017, 4, 12), m, 'steelm', g); add(new THREE.TorusGeometry(0.052, 0.018, 12, 28), q([x * 0.8 + 0.02, 0.07, z * 0.27]), 'rubber', g); add(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 18), q([x * 0.8 + 0.02, 0.07, z * 0.27], [PI / 2, 0, 0]), 'steelm', g) } add(tube([[x * 0.8, 0.3, -0.27], [x * 0.8, 0.3, 0.27]], 0.012, 3, 10), m, 'steelm', g) }
  add(tube([[-0.8, 0.3, 0.27], [0.8, 0.3, 0.27]], 0.012, 3, 10), m, 'steelm', g); add(tube([[-0.8, 0.3, -0.27], [0.8, 0.3, -0.27]], 0.012, 3, 10), m, 'steelm', g)
  // the sheet: a height over the mattress, then straight down the sides
  const bump = (x, z) => { const b = (cx, cz, rx, rz, h, e = 2) => h * Math.exp(-(Math.abs((x - cx) / rx) ** e + Math.abs((z - cz) / rz) ** 2)); return Math.max(b(-0.8, 0, 0.13, 0.115, 0.2), b(-0.4, 0, 0.3, 0.21, 0.22, 3), b(-0.05, 0, 0.42, 0.18, 0.175, 3), b(0.42, 0, 0.5, 0.165, 0.13, 4), b(0.86, 0, 0.09, 0.13, 0.225)) }
  add(sheet((u, v) => {
    const over = 0.34, xx = (u - 0.5) * (L + 0.05), t = (v - 0.5) * 2 * (W / 2 + over), a = Math.abs(t), sg = Math.sign(t), hw = W / 2 + 0.012; let y, z
    if (a <= hw - 0.03) { z = t; y = 0.788 + bump(xx, t) + 0.004 * noise(xx * 5, t * 5, 1) } else { const k = a - (hw - 0.03), r = 0.03, c = Math.min(1, k / (r * PI / 2)) * (PI / 2), dn = Math.max(0, k - (r * PI) / 2), fo = 0.02 * (dn / over) * Math.sin(xx * 21 + 2 * noise(xx * 3, sg, 2)) + 0.012 * (dn / over); z = sg * (hw - 0.03 + r * Math.sin(c) + fo); y = 0.788 + bump(xx, sg * hw) * Math.cos(c) - r * (1 - Math.cos(c)) - dn }
    return [xx, y, z]
  }, 220, 120), m, 'sheetm', g)
}
/** The belt that comes back: still buckled, in a loop, with the snap hook of the rope on it. */
export function belt(add, p = [0, 0, 6]) {
  const m = at(p, [0, 0.5, 0]), g = 'belt', rx = 0.21, rz = 0.155, h = 0.05
  const on = (t) => [Math.cos(t) * rx * (1 + 0.05 * Math.sin(t * 2 + 1)), Math.sin(t) * rz * (1 + 0.07 * Math.cos(t * 3))]
  for (const k of [1, 0.965]) add(sheet((u, v) => { const t = u * 2 * PI, [x, z] = on(t), lie = 0.35 + 0.3 * Math.sin(t + 0.6), o1 = (v - 0.5) * h; return [x * k * (1 + lie * o1 * 2.4), 0.026 + o1 * (1 - lie * 0.25) + 0.006 + 0.008 * Math.sin(t * 2), z * k * (1 + lie * o1 * 2.4)] }, 160, 6), m, 'beltm', g)
  const [bx, bz] = on(PI / 2 - 0.25); add(rbox(0.075, 0.066, 0.016, 0.007), at([bx, 0.034, bz + 0.012], [-0.14, 0.12, 0], 1, m), 'steelm', g); add(rbox(0.046, 0.036, 0.02, 0.005), at([bx, 0.034, bz + 0.014], [-0.14, 0.12, 0], 1, m), 'rubber', g)
  // loops for tools, and the ring the rope is hooked to
  for (const t of [0.3, 2.3, 3.4, 4.3]) { const [x, z] = on(t); add(rbox(0.03, 0.062, 0.012, 0.004), at([x * 1.03, 0.034, z * 1.03], [0, PI / 2 - t, 0], 1, m), 'strapm', g) }
  const [rx1, rz1] = on(PI / 2 + 0.55), r = at([rx1 * 1.12, 0.03, rz1 * 1.25], [PI / 2 - 0.3, 0.3, 0], 1, m); add(new THREE.TorusGeometry(0.028, 0.0055, 12, 40), r, 'steelm', g)
  const c = at([rx1 * 1.15, 0.022, rz1 * 1.25 + 0.062], [PI / 2 - 0.1, 0.25, 0], 1, m); add(tube([[0.016, -0.045, 0], [0.02, 0.02, 0], [0, 0.048, 0], [-0.02, 0.02, 0], [-0.016, -0.045, 0], [0, -0.058, 0]], 0.0062, 70, 10, true), c, 'steel', g)
}
export { swell }
/** The two views of the first screen, fov up and down, and where each thing waits, behind the line. */
export const WIDE = { at: [0.35, 1.85, 11.2], to: [-0.72, 1.62, 0], fov: 33 }
export const TALL = { at: [-0.35, 2.3, 15.5], to: [0.05, 2.35, 0], fov: 40 }
export const SPOT = {
  wide: { cage: [-1.42, 0, 4.55], bed: [-2.95, 0, 4.25], bedTurn: 0.95, person: [1.95, 0, 4.35], belt: [0.1, 0, 5.2] },
  tall: { cage: [0.62, 0, 5.2], bed: [-1.0, 0, 5.75], bedTurn: 0.3, person: [1.62, 0, 4.6], belt: [0, 0, 6.6] },
}
