// The light of SCP-002's photographs. A small path tracer that runs on the processor (never on the graphics card): the room,
// the warehouse and the field are built in code by room.mjs, hall.mjs and field.mjs, and every picture on the page is made here.
// Main thread: trace(scene, camera, options) → linear pixels, with the first-hit colour, normal and depth for the cleaning pass.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { MATS } from './mats.mjs'

// ------------------------------------------------------------------ bounding boxes
/** Binned SAH. tri: 9 floats per triangle (three corners). Gives the order of the triangles and the flat tree. */
function buildTree(P, n) {
  const cx = new Float32Array(n), cy = new Float32Array(n), cz = new Float32Array(n), B = new Float32Array(n * 6), idx = new Uint32Array(n)
  for (let i = 0; i < n; i++) {
    const o = i * 9
    for (let k = 0; k < 3; k++) { B[i * 6 + k] = Math.min(P[o + k], P[o + 3 + k], P[o + 6 + k]); B[i * 6 + 3 + k] = Math.max(P[o + k], P[o + 3 + k], P[o + 6 + k]) }
    cx[i] = (B[i * 6] + B[i * 6 + 3]) / 2; cy[i] = (B[i * 6 + 1] + B[i * 6 + 4]) / 2; cz[i] = (B[i * 6 + 2] + B[i * 6 + 5]) / 2; idx[i] = i
  }
  const box = new Float32Array(n * 2 * 6 + 12), kid = new Int32Array(n * 2 * 2 + 4)
  let used = 1
  const NB = 16, C = [cx, cy, cz], bb = new Float64Array(NB * 6), bc = new Int32Array(NB), ra = new Float64Array(NB)
  const stack = [[0, 0, n]]
  while (stack.length) {
    const [node, a, b] = stack.pop()
    let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30, c0 = [1e30, 1e30, 1e30], c1 = [-1e30, -1e30, -1e30]
    for (let i = a; i < b; i++) {
      const t = idx[i], o = t * 6
      if (B[o] < x0) x0 = B[o]; if (B[o + 1] < y0) y0 = B[o + 1]; if (B[o + 2] < z0) z0 = B[o + 2]
      if (B[o + 3] > x1) x1 = B[o + 3]; if (B[o + 4] > y1) y1 = B[o + 4]; if (B[o + 5] > z1) z1 = B[o + 5]
      for (let k = 0; k < 3; k++) { const v = C[k][t]; if (v < c0[k]) c0[k] = v; if (v > c1[k]) c1[k] = v }
    }
    box.set([x0, y0, z0, x1, y1, z1], node * 6)
    const m = b - a
    let best = m > 4 ? 1e30 : m * 1.0, ax = -1, cut = 0
    const area = (x1 - x0) * (y1 - y0) + (y1 - y0) * (z1 - z0) + (z1 - z0) * (x1 - x0) || 1e-12
    if (m > 2) for (let k = 0; k < 3; k++) {
      const w = c1[k] - c0[k]; if (w < 1e-7) continue
      for (let q = 0; q < NB; q++) { bc[q] = 0; for (let j = 0; j < 3; j++) { bb[q * 6 + j] = 1e30; bb[q * 6 + 3 + j] = -1e30 } }
      for (let i = a; i < b; i++) { const t = idx[i], q = Math.min(NB - 1, ((C[k][t] - c0[k]) / w * NB) | 0); bc[q]++; for (let j = 0; j < 3; j++) { if (B[t * 6 + j] < bb[q * 6 + j]) bb[q * 6 + j] = B[t * 6 + j]; if (B[t * 6 + 3 + j] > bb[q * 6 + 3 + j]) bb[q * 6 + 3 + j] = B[t * 6 + 3 + j] } }
      const g = [1e30, 1e30, 1e30, -1e30, -1e30, -1e30]; let cnt = 0
      const grow = (q) => { for (let j = 0; j < 3; j++) { g[j] = Math.min(g[j], bb[q * 6 + j]); g[3 + j] = Math.max(g[3 + j], bb[q * 6 + 3 + j]) } }
      const ar = () => { const a1 = g[3] - g[0], b1 = g[4] - g[1], c = g[5] - g[2]; return a1 < 0 ? 0 : a1 * b1 + b1 * c + c * a1 }
      for (let q = NB - 1; q > 0; q--) { if (bc[q]) grow(q); cnt += bc[q]; ra[q] = ar() * cnt }
      g[0] = g[1] = g[2] = 1e30; g[3] = g[4] = g[5] = -1e30; cnt = 0
      for (let q = 0; q < NB - 1; q++) { if (bc[q]) grow(q); cnt += bc[q]; if (!cnt || cnt === m) continue; const cost = 0.6 + (ar() * cnt + ra[q + 1]) / area; if (cost < best) { best = cost; ax = k; cut = q } }
    }
    if (ax < 0) { kid[node * 2] = a; kid[node * 2 + 1] = m; continue }
    let i = a, j = b - 1; const w = c1[ax] - c0[ax]
    while (i <= j) { if (Math.min(NB - 1, ((C[ax][idx[i]] - c0[ax]) / w * NB) | 0) <= cut) i++; else { const t = idx[i]; idx[i] = idx[j]; idx[j--] = t } }
    const l = used; used += 2
    kid[node * 2] = l; kid[node * 2 + 1] = 0
    stack.push([l, a, i], [l + 1, i, b])
  }
  return { idx, box: box.subarray(0, used * 6), kid: kid.subarray(0, used * 2) }
}
const shared = (a) => { const s = new SharedArrayBuffer(a.byteLength), v = new a.constructor(s); v.set(a); return v }

/** What the scene files fill in. */
export class Scene {
  constructor() { this.p = []; this.n = []; this.uv = []; this.m = []; this.g = []; this.lights = []; this.env = 'none'; this.groups = ['']; this.on = null }
  /** A three.js geometry, a matrix, a material name from mats.mjs, and the thing it belongs to. */
  add(geo, matrix, mat, group = '') {
    if (this.on && group && !this.on.has(group)) return
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    if (matrix) g.applyMatrix4(matrix)
    const mi = MATS.findIndex((q) => q.name === mat); if (mi < 0) throw new Error('no material ' + mat)
    let gi = this.groups.indexOf(group); if (gi < 0) gi = this.groups.push(group) - 1
    const c = g.attributes.position.count, flip = matrix && matrix.determinant() < 0
    this.p.push(g.attributes.position.array); this.n.push(g.attributes.normal.array); this.uv.push(g.attributes.uv ? g.attributes.uv.array : new Float32Array(c * 2)); this.m.push([mi, c / 3]); this.g.push([gi, c / 3])
    void flip
    return g
  }
  pack() {
    const cat = (a, C) => { const n = a.reduce((s, q) => s + q.length, 0), r = new C(n); let o = 0; for (const q of a) { r.set(q, o); o += q.length } return r }
    const P = cat(this.p, Float32Array), N = cat(this.n, Float32Array), UV = cat(this.uv, Float32Array), n = P.length / 9
    const M = new Uint16Array(n), G = new Uint16Array(n); let o = 0
    this.m.forEach(([v, c], i) => { M.fill(v, o, o + c); G.fill(this.g[i][0], o, o + c); o += c })
    const t = buildTree(P, n), T = new Float32Array(n * 9), Q = new Float32Array(n * 9), U = new Float32Array(n * 6), MM = new Uint16Array(n), GG = new Uint16Array(n)
    for (let i = 0; i < n; i++) {
      const s = t.idx[i], a = s * 9, b = i * 9
      for (let k = 0; k < 3; k++) { T[b + k] = P[a + k]; T[b + 3 + k] = P[a + 3 + k] - P[a + k]; T[b + 6 + k] = P[a + 6 + k] - P[a + k] }
      for (let k = 0; k < 9; k++) Q[b + k] = N[a + k]
      for (let k = 0; k < 6; k++) U[i * 6 + k] = UV[s * 6 + k]
      MM[i] = M[s]; GG[i] = G[s]
    }
    return { T: shared(T), Q: shared(Q), U: shared(U), M: shared(MM), G: shared(GG), box: shared(t.box), kid: shared(t.kid), n }
  }
}

// ------------------------------------------------------------------ the main thread hands out rows
/**
 * cam: { at, to, fov (vertical, degrees), up?, lens (radius), focus } · o: { w, h, spp, crop: [x0,y0,x1,y1] in 0..1 of the full frame, bounces, clamp, only (group: alpha) }
 */
export async function trace(scene, cam, o) {
  const pk = scene.pack(), { w, h } = o
  const buf = (n) => new Float32Array(new SharedArrayBuffer(w * h * n * 4))
  const out = { rgb: buf(3), alb: buf(3), nrm: buf(3), z: buf(1), a: buf(1), w, h }
  const next = new Int32Array(new SharedArrayBuffer(4))
  const data = { pk, cam, o, out, next, lights: scene.lights, env: scene.env, tex: scene.tex || null, only: o.only ? o.only.map((g) => scene.groups.indexOf(g)) : null, floorOnly: o.floorOnly ? scene.groups.indexOf(o.floorOnly) : -1 }
  const n = +process.env.T || Math.max(2, os.cpus().length - 2), t = Date.now()
  try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL) } catch { /* fine */ }
  await Promise.all(Array.from({ length: n }, () => new Promise((ok, no) => { const k = new Worker(fileURLToPath(import.meta.url), { workerData: data }); k.on('error', no); k.on('exit', ok) })))
  if (!o.quiet) console.log(`  ${pk.n} triangles, ${w}x${h}, ${o.spp} spp, ${((Date.now() - t) / 1000).toFixed(1)} s`)
  return out
}

// ------------------------------------------------------------------ a worker
if (!isMainThread && workerData && workerData.pk) {
  const { pk, cam, o, out, next, lights, env, tex, only, floorOnly } = workerData
  const { T, Q, U, M, G, box, kid } = pk, { w, h, spp } = o, [cx0, cy0, cx1, cy1] = o.crop || [0, 0, 1, 1], maxB = o.bounces || 6, clampAt = o.clamp || 14
  let s0 = 1, s1 = 2
  const seed = (a, b) => { s0 = (Math.imul(a + 1, 0x9e3779b1) ^ 0x5bf03635) | 0; s1 = (Math.imul(b + 7, 0x85ebca6b) ^ 0x1b873593) | 0; for (let i = 0; i < 4; i++) rnd() }
  function rnd() { let a = s0; const b = s1; s0 = b; a ^= a << 23; a ^= a >>> 17; a ^= b ^ (b >>> 26); s1 = a; return ((s0 + s1) >>> 0) / 4294967296 }
  const st = new Int32Array(96), sd = new Float64Array(96)
  let hT = 0, hI = -1, hU = 0, hV = 0
  /** Nearest hit, or any hit when `any`. */
  function hit(ox, oy, oz, dx, dy, dz, tmax, any) {
    const ix = 1 / (dx || 1e-20), iy = 1 / (dy || 1e-20), iz = 1 / (dz || 1e-20)
    let sp = 0, node = 0; hT = tmax; hI = -1
    for (;;) {
      const cnt = kid[node * 2 + 1], first = kid[node * 2]
      if (cnt) {
        for (let i = first, e = first + cnt; i < e; i++) {
          const q = i * 9, e1x = T[q + 3], e1y = T[q + 4], e1z = T[q + 5], e2x = T[q + 6], e2y = T[q + 7], e2z = T[q + 8]
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz
          if (det > -1e-14 && det < 1e-14) continue
          const inv = 1 / det, sx = ox - T[q], sy = oy - T[q + 1], sz = oz - T[q + 2], u = (sx * px + sy * py + sz * pz) * inv
          if (u < 0 || u > 1) continue
          const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) * inv
          if (v < 0 || u + v > 1) continue
          const t = (e2x * qx + e2y * qy + e2z * qz) * inv
          if (t > 1e-5 && t < hT) { if (any) { if (MATS[M[i]].ghost) continue; hI = i; return true } hT = t; hI = i; hU = u; hV = v }
        }
      } else {
        const a = first * 6, b = a + 6
        let t0 = (box[a] - ox) * ix, t1 = (box[a + 3] - ox) * ix, lo = t0 < t1 ? t0 : t1, hi = t0 < t1 ? t1 : t0
        t0 = (box[a + 1] - oy) * iy; t1 = (box[a + 4] - oy) * iy; if (t0 > t1) { const t = t0; t0 = t1; t1 = t } if (t0 > lo) lo = t0; if (t1 < hi) hi = t1
        t0 = (box[a + 2] - oz) * iz; t1 = (box[a + 5] - oz) * iz; if (t0 > t1) { const t = t0; t0 = t1; t1 = t } if (t0 > lo) lo = t0; if (t1 < hi) hi = t1
        const da = hi >= (lo > 0 ? lo : 0) * 0.9999 && lo < hT ? lo : 1e30
        t0 = (box[b] - ox) * ix; t1 = (box[b + 3] - ox) * ix; lo = t0 < t1 ? t0 : t1; hi = t0 < t1 ? t1 : t0
        t0 = (box[b + 1] - oy) * iy; t1 = (box[b + 4] - oy) * iy; if (t0 > t1) { const t = t0; t0 = t1; t1 = t } if (t0 > lo) lo = t0; if (t1 < hi) hi = t1
        t0 = (box[b + 2] - oz) * iz; t1 = (box[b + 5] - oz) * iz; if (t0 > t1) { const t = t0; t0 = t1; t1 = t } if (t0 > lo) lo = t0; if (t1 < hi) hi = t1
        const db = hi >= (lo > 0 ? lo : 0) * 0.9999 && lo < hT ? lo : 1e30
        if (da < 1e30 || db < 1e30) {
          if (da <= db) { if (db < 1e30) { st[sp] = first + 1; sd[sp++] = db } node = first } else { if (da < 1e30) { st[sp] = first; sd[sp++] = da } node = first + 1 }
          continue
        }
      }
      do { if (!sp) return hI >= 0; node = st[--sp] } while (sd[sp] >= hT)
    }
  }
  // the surface that was hit: S is filled here and then by its material
  const S = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, gx: 0, gy: 0, gz: 0, u: 0, v: 0, vx: 0, vy: 0, vz: 0, back: false, r: 0, g: 0, b: 0, rough: 0.6, f0: 0.04, metal: 0, er: 0, eg: 0, eb: 0, trans: 0, sss: 0, depth: 0, tex, group: 0, spec: 1 }
  function surface(ox, oy, oz, dx, dy, dz, depth) {
    const i = hI, q = i * 9, a = 1 - hU - hV
    S.x = ox + dx * hT; S.y = oy + dy * hT; S.z = oz + dz * hT
    let gx = T[q + 4] * T[q + 8] - T[q + 5] * T[q + 7], gy = T[q + 5] * T[q + 6] - T[q + 3] * T[q + 8], gz = T[q + 3] * T[q + 7] - T[q + 4] * T[q + 6]
    let l = 1 / (Math.hypot(gx, gy, gz) || 1); gx *= l; gy *= l; gz *= l
    let nx = Q[q] * a + Q[q + 3] * hU + Q[q + 6] * hV, ny = Q[q + 1] * a + Q[q + 4] * hU + Q[q + 7] * hV, nz = Q[q + 2] * a + Q[q + 5] * hU + Q[q + 8] * hV
    l = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l
    if (gx * nx + gy * ny + gz * nz < 0) { gx = -gx; gy = -gy; gz = -gz }
    S.back = gx * dx + gy * dy + gz * dz > 0
    if (S.back) { gx = -gx; gy = -gy; gz = -gz; nx = -nx; ny = -ny; nz = -nz }
    S.gx = gx; S.gy = gy; S.gz = gz; S.nx = nx; S.ny = ny; S.nz = nz; S.vx = dx; S.vy = dy; S.vz = dz
    const k = i * 6; S.u = U[k] * a + U[k + 2] * hU + U[k + 4] * hV; S.v = U[k + 1] * a + U[k + 3] * hU + U[k + 5] * hV
    S.rough = 0.6; S.f0 = 0.04; S.metal = 0; S.er = S.eg = S.eb = 0; S.trans = 0; S.sss = 0; S.spec = 1; S.depth = depth; S.group = G[i]
    MATS[M[i]].f(S)
    l = 1 / (Math.hypot(S.nx, S.ny, S.nz) || 1); S.nx *= l; S.ny *= l; S.nz *= l
    // a bent normal never looks away from the eye
    const d = S.nx * dx + S.ny * dy + S.nz * dz
    if (d > -0.02) { const f = d + 0.02; S.nx -= dx * f; S.ny -= dy * f; S.nz -= dz * f; l = 1 / Math.hypot(S.nx, S.ny, S.nz); S.nx *= l; S.ny *= l; S.nz *= l }
  }
  const E = [0, 0, 0]
  const sky = (dx, dy, dz) => {
    if (env === 'none') { E[0] = E[1] = E[2] = 0; return }
    if (typeof env === 'object') { // two colours, ground and sky, and a brighter patch
      const t = Math.max(0, dy), d = Math.max(0, dx * env.sun[0] + dy * env.sun[1] + dz * env.sun[2]), k = env.patch * Math.pow(d, env.tight || 8)
      for (let i = 0; i < 3; i++) E[i] = dy < 0 ? env.low[i] : env.low[i] + (env.high[i] - env.low[i]) * Math.pow(t, 0.55) + k * env.tint[i]
    }
  }
  const LP = lights.map((l) => l.power), LS = LP.reduce((a, b) => a + b, 0)
  let bx = 0, by = 0, bz = 0
  const dirIn = (nx, ny, nz, cu, ph) => { // a direction round n: cos = cu
    const su = Math.sqrt(Math.max(0, 1 - cu * cu)), sg = nz >= 0 ? 1 : -1, a = -1 / (sg + nz), b = nx * ny * a, c = Math.cos(ph) * su, s = Math.sin(ph) * su
    bx = (1 + sg * nx * nx * a) * c + b * s + nx * cu; by = sg * b * c + (sg + ny * ny * a) * s + ny * cu; bz = -sg * nx * c - ny * s + nz * cu
  }
  let Lr = 0, Lg = 0, Lb = 0
  /** Light straight from one of the lamps, seen from a matt point. */
  function lamps(px, py, pz, nx, ny, nz, gx, gy, gz, a2 = 0, vx = 0, vy = 0, vz = 0) {
    Lr = Lg = Lb = 0
    if (!LS) return
    let q = rnd() * LS, i = 0; while (i < LP.length - 1 && q >= LP[i]) q -= LP[i++]
    const l = lights[i], pk1 = LS / LP[i]
    let x, y, z, lx = 0, ly = 0, lz = 0, area = 0, two = false
    if (l.kind === 'ball') { // the half that looks this way
      let ax = px - l.at[0], ay = py - l.at[1], az = pz - l.at[2]; const d = Math.hypot(ax, ay, az) || 1; ax /= d; ay /= d; az /= d
      dirIn(ax, ay, az, rnd(), rnd() * 6.2831853); x = l.at[0] + bx * l.r; y = l.at[1] + by * l.r; z = l.at[2] + bz * l.r; lx = bx; ly = by; lz = bz; area = 6.2831853 * l.r * l.r
    } else if (l.kind === 'quad') { const a = rnd(), b = rnd(); x = l.at[0] + l.a[0] * a + l.b[0] * b; y = l.at[1] + l.a[1] * a + l.b[1] * b; z = l.at[2] + l.a[2] * a + l.b[2] * b; lx = l.n[0]; ly = l.n[1]; lz = l.n[2]; area = l.area }
    else { // a shade: the side of a cone, both faces
      const a = rnd() * 6.2831853, v = rnd(), r = l.r0 + (l.r1 - l.r0) * v; x = l.at[0] + Math.cos(a) * r; z = l.at[2] + Math.sin(a) * r; y = l.at[1] + l.h * v; lx = Math.cos(a); lz = Math.sin(a); ly = 0; area = 6.2831853 * r * l.h; two = true
    }
    let dx = x - px, dy = y - py, dz = z - pz; const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); dx /= d; dy /= d; dz /= d
    const c = dx * nx + dy * ny + dz * nz; if (c <= 0 || dx * gx + dy * gy + dz * gz <= 0) return
    let cl = -(dx * lx + dy * ly + dz * lz); if (two) cl = Math.abs(cl); if (cl <= 0) return
    if (hit(px + gx * 1e-4, py + gy * 1e-4, pz + gz * 1e-4, dx, dy, dz, d * (1 - 1e-4) - (l.skip || 2e-3), true)) return
    let f = (c * cl * area * pk1) / (Math.PI * Math.max(d2, 0.0004))
    if (a2) { // a rough shine, asked for the same lamp
      let hx = dx - vx, hy = dy - vy, hz = dz - vz; const hl = 1 / Math.hypot(hx, hy, hz); hx *= hl; hy *= hl; hz *= hl
      const nh = Math.max(0, hx * nx + hy * ny + hz * nz), nv = Math.max(0.02, -(vx * nx + vy * ny + vz * nz)), q = nh * nh * (a2 - 1) + 1, k = Math.sqrt(a2) / 2
      f *= a2 / (q * q) / (4 * (c * (1 - k) + k) * (nv * (1 - k) + k))
    }
    Lr = l.c[0] * f; Lg = l.c[1] * f; Lb = l.c[2] * f
  }

  // camera
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nor = (a) => { const l = Math.hypot(...a); return a.map((q) => q / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const fw = nor(sub(cam.to, cam.at)), rt = nor(cross(fw, cam.up || [0, 1, 0])), up = cross(rt, fw), th = Math.tan((cam.fov * Math.PI) / 360), asp = o.aspect || w / h, focus = cam.focus || 3, lens = cam.lens || 0, bar = cam.barrel || 0, sxh = cam.shift || [0, 0]
  const col = [0, 0, 0]
  function path(ox, oy, oz, dx, dy, dz, px) {
    let tr = 1, tg = 1, tb = 1, R = 0, Gc = 0, B = 0, spec = true, first = true
    for (let k = 0; k < maxB; k++) {
      if (!hit(ox, oy, oz, dx, dy, dz, 1e6, false)) { sky(dx, dy, dz); R += tr * E[0]; Gc += tg * E[1]; B += tb * E[2]; if (first && !only) { px.z += 60; px.ar += 1; px.ag += 1; px.ab += 1; px.miss++ } break }
      surface(ox, oy, oz, dx, dy, dz, k)
      if (first) {
        first = false; if (only && !only.includes(S.group)) return void (col[0] = col[1] = col[2] = 0)
        px.z += hT; px.nx += S.nx; px.ny += S.ny; px.nz += S.nz
        const lit = S.er + S.eg + S.eb > 0; px.ar += lit ? Math.min(1, S.er / 4 + 0.03) : S.r; px.ag += lit ? Math.min(1, S.eg / 4 + 0.03) : S.g; px.ab += lit ? Math.min(1, S.eb / 4 + 0.03) : S.b
        if (only) px.on++
        if (floorOnly >= 0) { if (S.group === floorOnly) px.on++; else return void (col[0] = col[1] = col[2] = 0) }
      }
      if (S.er + S.eg + S.eb > 0) { if (spec || S.always) { const q = k ? Math.min(1, 5 / Math.max(S.er, S.eg, S.eb)) : 1; R += tr * S.er * q; Gc += tg * S.eg * q; B += tb * S.eb * q } if (S.r + S.g + S.b <= 0) break }
      const cosv = Math.min(1, Math.max(0, -(dx * S.nx + dy * S.ny + dz * S.nz))), f = S.f0 + (1 - S.f0) * Math.pow(1 - cosv, 5) * (1 - S.rough * 0.75), ps = S.metal ? 1 : Math.min(0.95, f * S.spec)
      let nx = S.nx, ny = S.ny, nz = S.nz, gx = S.gx, gy = S.gy, gz = S.gz, x = S.x, y = S.y, z = S.z
      if (rnd() < ps) { // shine: reflect round a leaning facet
        const a2 = S.rough * S.rough * S.rough * S.rough, q = rnd(), ch = Math.sqrt((1 - q) / (1 + (a2 - 1) * q)); dirIn(nx, ny, nz, ch, rnd() * 6.2831853)
        const d = dx * bx + dy * by + dz * bz; let rx = dx - 2 * d * bx, ry = dy - 2 * d * by, rz = dz - 2 * d * bz
        const g = rx * gx + ry * gy + rz * gz; if (g <= 0) { rx -= 2 * g * gx; ry -= 2 * g * gy; rz -= 2 * g * gz }
        if (S.metal) { tr *= S.r; tg *= S.g; tb *= S.b }
        if (S.rough > 0.26) { lamps(x, y, z, nx, ny, nz, gx, gy, gz, a2, dx, dy, dz); R += tr * Lr; Gc += tg * Lg; B += tb * Lb; spec = false } else spec = true
        dx = rx; dy = ry; dz = rz
      } else {
        tr *= S.r; tg *= S.g; tb *= S.b
        if (S.trans && rnd() < S.trans) { nx = -nx; ny = -ny; nz = -nz; gx = -gx; gy = -gy; gz = -gz }
        else if (S.sss > 0) { // light that goes in here comes out a little further on
          const rad = -Math.log(1 - rnd() * 0.98) * S.sss, ph = rnd() * 6.2831853, gi = S.group; dirIn(gx, gy, gz, 0, ph)
          const sx = x + bx * rad + gx * rad * 1.2, sy = y + by * rad + gy * rad * 1.2, sz = z + bz * rad + gz * rad * 1.2
          const ax = gx, ay = gy, az = gz
          if (rad > 1e-4 && hit(sx, sy, sz, -ax, -ay, -az, rad * 3.2, false) && G[hI] === gi) {
            const wr = rad / S.sss // red travels furthest
            const sr = S.r, sg2 = S.g, sb = S.b, keep = S.depth
            surface(sx, sy, sz, -ax, -ay, -az, keep); void sr; void sg2; void sb
            nx = S.nx; ny = S.ny; nz = S.nz; gx = S.gx; gy = S.gy; gz = S.gz; x = S.x; y = S.y; z = S.z
            tr *= 0.8 + 0.2 * Math.min(2, wr); tg *= 1.3 * Math.exp(-wr * 0.42); tb *= 1.45 * Math.exp(-wr * 0.62)
          }
        }
        lamps(x, y, z, nx, ny, nz, gx, gy, gz); R += tr * Lr; Gc += tg * Lg; B += tb * Lb
        const u1 = rnd(); dirIn(nx, ny, nz, Math.sqrt(u1), rnd() * 6.2831853); dx = bx; dy = by; dz = bz; spec = false
        if (dx * gx + dy * gy + dz * gz <= 0) break
      }
      ox = x + gx * 1e-4; oy = y + gy * 1e-4; oz = z + gz * 1e-4
      const m = Math.max(tr, tg, tb); if (m < 1e-4) break
      if (k > 2) { const p = Math.min(0.95, m); if (rnd() > p) break; tr /= p; tg /= p; tb /= p }
      if (k === 0) { col[0] = R; col[1] = Gc; col[2] = B }
    }
    // what bounces is held down, what is seen straight is not
    const m = Math.max(R, Gc, B), top = clampAt; if (m > top) { const f = top / m; R *= f; Gc *= f; B *= f }
    col[0] = R; col[1] = Gc; col[2] = B
  }
  const px = { z: 0, nx: 0, ny: 0, nz: 0, ar: 0, ag: 0, ab: 0, on: 0, miss: 0 }, sq = Math.ceil(Math.sqrt(spp))
  for (;;) {
    const y = Atomics.add(next, 0, 1); if (y >= h) break
    for (let x = 0; x < w; x++) {
      seed(x * 7919 + (o.seed || 0), y * 104729)
      let R = 0, Gg = 0, B = 0; px.z = px.nx = px.ny = px.nz = px.ar = px.ag = px.ab = px.on = px.miss = 0
      for (let s = 0; s < spp; s++) {
        const jx = ((s % sq) + rnd()) / sq, jy = (((s / sq) | 0) % sq + rnd()) / sq
        // a soft pixel: a little wider than itself
        const gx1 = (jx - 0.5) * 1.35 + 0.5, gy1 = (jy - 0.5) * 1.35 + 0.5
        let u = (cx0 + ((x + gx1) / w) * (cx1 - cx0)) * 2 - 1 + sxh[0], v = 1 - (cy0 + ((y + gy1) / h) * (cy1 - cy0)) * 2 + sxh[1]
        if (bar) { const r2 = u * u + v * v, k = 1 + bar * r2; u *= k; v *= k }
        const a = u * th * asp, b = v * th
        let dx = fw[0] + rt[0] * a + up[0] * b, dy = fw[1] + rt[1] * a + up[1] * b, dz = fw[2] + rt[2] * a + up[2] * b, ox = cam.at[0], oy = cam.at[1], oz = cam.at[2]
        if (lens) { const r = Math.sqrt(rnd()) * lens, p = rnd() * 6.2831853, lx = Math.cos(p) * r, ly = Math.sin(p) * r, qx = rt[0] * lx + up[0] * ly, qy = rt[1] * lx + up[1] * ly, qz = rt[2] * lx + up[2] * ly; ox += qx; oy += qy; oz += qz; dx = dx * focus - qx; dy = dy * focus - qy; dz = dz * focus - qz }
        const l = 1 / Math.hypot(dx, dy, dz); path(ox, oy, oz, dx * l, dy * l, dz * l, px)
        R += col[0]; Gg += col[1]; B += col[2]
      }
      const i = y * w + x, k = 1 / spp; out.rgb[i * 3] = R * k; out.rgb[i * 3 + 1] = Gg * k; out.rgb[i * 3 + 2] = B * k
      out.alb[i * 3] = px.ar * k; out.alb[i * 3 + 1] = px.ag * k; out.alb[i * 3 + 2] = px.ab * k; out.nrm[i * 3] = px.nx * k; out.nrm[i * 3 + 1] = px.ny * k; out.nrm[i * 3 + 2] = px.nz * k; out.z[i] = px.z * k; out.a[i] = only || floorOnly >= 0 ? px.on * k : 1 - px.miss * k
    }
  }
  parentPort.close()
}
