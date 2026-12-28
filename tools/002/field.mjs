// Northern Portugal, the day it was taken away: a small crater, the thing in a big timber crate, and four guards on the straps.
import { Scene } from './trace.mjs'
import { THREE, V, at, ball, noise, fbm, quad, rbox, sheet, swell, tube, turn } from './geo.mjs'
import { HATCH, mouth, skin } from './lump.mjs'
import { person } from './folk.mjs'
import { st, hash } from './noise.mjs'

const I = [0, 0, 0], PI = Math.PI
/** The ground: a shallow bowl with a raised lip, then a meadow and hills. */
const land = (x, z) => { const d = Math.hypot(x - 0.2, (z + 0.2) * 1.05), n = 0.12 * noise(x * 0.7, z * 0.7, 3); return 0.62 * Math.exp(-(((d - 7.4 - n * 4) / 1.3) ** 2)) * (0.75 + 0.6 * noise(x * 0.5, z * 0.5, 9)) * st(9, 1, z) + n * st(3, 6, d) + 0.03 * noise(x * 3, z * 3, 1) }
export function field({ guards = true } = {}) {
  const s = new Scene(), add = (g, m, mat, grp = 'field') => s.add(g, m, mat, grp)
  s.env = { low: [0.62, 0.64, 0.64], high: [1.0, 1.05, 1.12], sun: V(-0.55, 0.62, 0.56).normalize().toArray(), patch: 3.4, tight: 10, tint: [1, 0.97, 0.9] }
  add(sheet((u, v) => { const x = (u - 0.5) * 60, z = 16 - v * 60; return [x, land(x, z), z] }, 700, 700), null, 'grass')
  add(sheet((u, v) => { const x = (u - 0.5) * 420, z = -44 - v * 150, k = v; return [x, -0.4 + k * 34 * (0.55 + 0.75 * fbm(x * 0.012 + 3, z * 0.012, 4, 5)) , z] }, 260, 90), null, 'hill')
  // the village, on the rise
  const house = (x, y, z, w, h, d, r) => { const m = at([x, y, z], [0, r, 0]); add(rbox(w, h, d, 0.03, 1), at([0, h / 2, 0], I, 1, m), 'stone'); const e = 0.3, rf = d * 0.34; for (const k of [-1, 1]) add(quad([-w / 2 - e, h - 0.1, k * (d / 2 + e)], [w / 2 + e, h - 0.1, k * (d / 2 + e)], [w / 2 + e, h + rf, 0], [-w / 2 - e, h + rf, 0]), m, 'roof'); for (const k of [-1, 1]) add(quad([k * w / 2, h - 0.02, -d / 2], [k * w / 2, h - 0.02, d / 2], [k * w / 2, h + rf, 0], [k * w / 2, h + rf, 0]), m, 'stone'); for (const q of [-0.28, 0.24]) add(rbox(0.7, 1.0, 0.1, 0.01, 1), at([q * w, h * 0.55, d / 2], I, 1, m), 'black') }
  house(-17, 1.6, -40, 8, 4.2, 6, 0.3); house(-7.5, 2.0, -46, 7, 3.6, 5.5, -0.2); house(9.5, 1.8, -42, 9, 4, 6, 0.12); house(20, 2.4, -46, 7, 4.4, 6, -0.35); house(-26, 2.4, -47, 7, 4, 5, 0.1); house(1.5, 4.4, -56, 6, 7.5, 5, 0)
  for (const [x, z, r] of [[-12, -36, 2.4], [15, -37, 2.8], [28, -39, 3], [-33, -40, 3.2], [4, -41, 1.9], [-21.5, -35, 2]]) { add(tube([[x, 0, z], [x + 0.1, 3.4, z]], 0.2, 4, 8), null, 'tree'); for (let i = 0; i < 9; i++) add(swell(ball(r * (0.45 + 0.3 * hash(i, x)), 28, 18), (a, b, c) => 0.34 * noise(a * 1.6 + i, b * 1.6, c * 1.6) + 0.2 * noise(a * 5, b * 5, c * 5)), at([x + (hash(i, x, 2) - 0.5) * r * 1.5, 3.9 + (hash(i, x, 3) - 0.4) * r * 1.2, z + (hash(i, x, 4) - 0.5) * r]), 'tree') }
  // the shell of rock it came in, in pieces
  for (let i = 0; i < 26; i++) { const t = hash(i, 1) * 2 * PI, d = 4.6 + hash(i, 2) * 3.4, x = 0.2 + Math.cos(t) * d, z = -0.2 + Math.sin(t) * d, r = 0.14 + 0.5 * hash(i, 3) ** 2; if (z > 1.2 && Math.abs(x + 0.3) < 3.6) continue; add(swell(new THREE.IcosahedronGeometry(r, 9), (a, b, c) => r * (0.6 * noise(a * 2.6 / r * 0.6 + i, b * 1.6 / r, c * 1.6 / r) + 0.18 * noise(a * 5 / r, b * 5 / r, c * 5 / r))), at([x, land(x, z) + r * 0.32, z], [t, i, 0], [1.25, 0.72, 1]), 'rock') }

  // the thing, and the crate round it: posts, planks at the sides, the back and the top, the front still open
  const mo = mouth(), nx = Math.sin(mo.az), nz = Math.cos(mo.az), g = sheet((u, v) => skin(u, v, 0.2), 640, 320); { const P = g.attributes.position, ix = g.index.array, out = []; for (let i = 0; i < ix.length; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += P.getX(ix[i + k]) / 3; y += P.getY(ix[i + k]) / 3; z += P.getZ(ix[i + k]) / 3 } if (x * nx + z * nz < 0 || Math.hypot(x * nz - z * nx, y - HATCH.y) > HATCH.r + 0.02) out.push(ix[i], ix[i + 1], ix[i + 2]) } g.setIndex(out) }
  add(g, at([0, 0.12, 0]), 'flesh', 'lump')
  const m = at([mo.at[0], mo.at[1] + 0.12, mo.at[2]], [0, mo.az, 0]), X90 = [PI / 2, 0, 0], R = HATCH.r, p = (q, r = I) => at(q, r, 1, m)
  add(turn([[R, -1.1], [R, 0.05]], 70, false), p(I, X90), 'iron'); add(turn([[R - 0.03, 0.02], [R - 0.03, 0.09], [R - 0.015, 0.105], [R + 0.05, 0.105], [R + 0.06, 0.06], [R + 0.2, 0.05], [R + 0.215, 0.035], [R + 0.215, -0.4]], 90, false), p(I, X90), 'iron'); add(quad([-1, -1, -1.05], [1, -1, -1.05], [1, 1, -1.05], [-1, 1, -1.05]), m, 'black')
  for (let i = 0; i < 18; i++) { const t = ((i + 0.5) / 18) * 2 * PI; add(new THREE.CylinderGeometry(0.023, 0.023, 0.03, 6), p([Math.cos(t) * (R + 0.13), Math.sin(t) * (R + 0.13), 0.066], X90), 'steelm') }
  const D = at([-R - 0.12, 0, 0.13], [0, -1.55, 0], 1, m), d = (q, r = I) => at(q, r, 1, D), cx = R + 0.12
  add(turn([[0.001, 0.115], [0.2, 0.112], [0.42, 0.095], [0.6, 0.06], [R + 0.035, 0.04], [R + 0.045, 0.02], [R + 0.045, -0.02], [R + 0.03, -0.035], [0.001, -0.035]], 90, true, 5), d([cx, 0, 0.02], X90), 'hatchd'); add(new THREE.TorusGeometry(0.265, 0.021, 12, 60), d([cx, 0, 0.2]), 'iron'); for (let i = 0; i < 5; i++) { const t = (i / 5) * 2 * PI; add(tube([[0, 0, 0], [Math.cos(t) * 0.262, Math.sin(t) * 0.262, 0]], 0.0135, 4, 10), d([cx, 0, 0.2]), 'iron') } add(turn([[0.001, 0.03], [0.05, 0.028], [0.034, -0.1]], 20), d([cx, 0, 0.2], X90), 'iron')
  const W = 3.15, H = 4.1, B = -2.95, F = 2.75, beam = (a, b, c, x, y, z) => add(rbox(a, b, c, 0.015, 2), at([x, y, z]), 'crate')
  for (const x of [-W, W]) { for (const z of [B, F]) beam(0.24, H, 0.24, x, H / 2, z); beam(0.2, 0.2, F - B, x, H - 0.1, (F + B) / 2); beam(0.2, 0.2, F - B, x, 0.12, (F + B) / 2); for (let i = 0; i < 13; i++) beam(0.05, 0.25, F - B, x + Math.sign(x) * 0.06, 0.35 + i * 0.3, (F + B) / 2) }
  beam(2 * W, 0.24, 0.24, 0, H - 0.1, F); beam(2 * W, 0.2, 0.3, 0, 0.1, F); for (let i = 0; i < 14; i++) beam(2 * W, 0.25, 0.05, 0, 0.3 + i * 0.29, B); for (let i = 0; i < 17; i++) beam(2 * W + 0.3, 0.05, 0.28, 0, H + 0.04, B + 0.1 + i * 0.35)

  // straps: over the top beam, down to four pairs of hands. Afterwards, on the grass
  const ribbon = (pts, w = 0.075) => { const c = new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), n = 160; return sheet((u, v) => { const q = c.getPoint(u), t = c.getTangent(u), up = Math.abs(t.y) > 0.8 ? V(0, 0, 1) : V(0, 1, 0), sd = V().crossVectors(t, up).normalize(), o = (v - 0.5) * w; return [q.x + sd.x * o, q.y + sd.y * o, q.z + sd.z * o] }, n, 2) }
  const men = [[-2.85, 4.5, 2.72, 0.35], [-1.3, 6.1, 2.95, -0.75], [1.55, 6.25, 3.5, 0.65], [2.75, 5.0, 3.62, 1.55]]
  men.forEach(([x, z, face, bx], i) => {
    const y = land(x, z), sx = [-2.35, -1.25, 1.35, 2.45][i], top = [[sx, H + 0.1, F - 1.6], [sx, H + 0.1, F - 0.1], [sx, H + 0.08, F + 0.14]]; void bx
    if (guards) {
      const f = Math.atan2(sx - x, F - z), m1 = at([x, y, z], [0, f, 0]), h = V(0.01, 1.06, 0.36).applyMatrix4(m1), b = V(0.12, 1.02, 0.16).applyMatrix4(m1); void face
      person(add, m1, 'hold', { cloth: 'uniform', group: 'guard', hat: 'iron', belt: false, glove: 'boot' }); void b
      add(ribbon([...top, [sx + (h.x - sx) * 0.3, H - (H - h.y) * 0.34, F + 0.14 + (h.z - F - 0.14) * 0.3], [sx + (h.x - sx) * 0.7, H - (H - h.y) * 0.74, F + 0.14 + (h.z - F - 0.14) * 0.7], h.toArray()]), null, 'strapm', 'strap')
      const q = V(-0.1, 1.0, 0.24).applyMatrix4(m1); add(ribbon([h.toArray(), q.toArray(), [q.x - 0.1, y + 0.45, q.z + 0.05], [q.x - 0.16, y + 0.05, q.z + 0.12], [q.x + 0.2, y + 0.04, q.z + 0.5]]), null, 'strapm', 'strap')
    } else {
      const P = [...top, [sx, 2.6, F + 0.2], [sx + 0.03, 1.1, F + 0.22], [sx - 0.02, land(sx, F + 0.4) + 0.12, F + 0.32]]; let a = sx, b = F + 0.5; const n = 9; for (let k = 1; k <= n; k++) { const t = k / n; a = sx + (x - sx) * t + 0.34 * Math.sin(k * 1.9 + i * 2) * (1 - 0.2 * t); b = F + 0.5 + (z - F - 0.5) * t + 0.12 * Math.cos(k * 2.3 + i); P.push([a, land(a, b) + 0.045 + 0.02 * (k % 2), b]) } add(ribbon(P), null, 'strapm', 'strap')
    }
  })
  return s
}
export const FIELD = { at: [0.6, 1.85, 13.6], to: [0, 1.85, 0], fov: 39, lens: 0.01, focus: 10, barrel: 0.02 }
