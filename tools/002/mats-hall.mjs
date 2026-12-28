// The warehouse, the thing in it, the people and the field in Portugal.
import { noise, fbm, hash, cells, st, mod } from './noise.mjs'
import { fold } from './lump.mjs'

export default (mat, { H, set, mix, mul, bump, weave }) => {
  mat('flesh', (S) => {
    const t = (S.u - 0.5) * Math.PI * 2, p = S.v * Math.PI, sp = Math.sin(p), x = Math.sin(t) * sp, y = -Math.cos(p), z = Math.cos(t) * sp, f = fold(x, y, z)
    set(S, H.flesh); const big = fbm(x * 2.1, y * 2.1, z * 2.1, 4), mid = fbm(x * 9, y * 9, z * 9, 4)
    mix(S, H.flesh3, st(-0.05, 0.4, big) * 0.75); mix(S, H.flesh2, st(0.05, 0.45, -big) * 0.7); mix(S, H.deep, f * 0.62); mul(S, 0.94 + 0.3 * mid)
    // the foot is dusty
    const q = st(0.55, 0, S.y); if (q) { const g = S.r * 0.3 + S.g * 0.4 + S.b * 0.3; S.r += (g - S.r) * q * 0.45; S.g += (g - S.g) * q * 0.45; S.b += (g - S.b) * q * 0.4; mul(S, 1 - 0.3 * q) }
    S.rough = 0.5 + 0.2 * mid; S.f0 = 0.034; S.sss = 0.045
    const X = x * 2.4, Y = y * 2.4, Z = z * 2.4, e = 0.004
    // fine creases run across the folds, and pores
    const h = (a, b, c) => { const w = noise(a * 2.2, b * 2.2, c * 2.2) * 2, k = cells(a * 21, b * 34 + w, c * 21); return 0.0052 * st(0.0, 0.4, k[1] - k[0]) + 0.006 * noise(a * 13, b * 20, c * 13) + 0.0012 * noise(a * 60, b * 60, c * 60) }
    const h0 = h(X, Y, Z); S.nx -= (h(X + e, Y, Z) - h0) / e; S.ny -= (h(X, Y + e, Z) - h0) / e; S.nz -= (h(X, Y, Z + e) - h0) / e
  })
  mat('concrete', (S) => {
    const x = S.x, z = S.z, a = fbm(x * 0.55, z * 0.55, 1, 5), b = fbm(x * 3, z * 3, 6, 4), wet = st(0.02, 0.3, fbm(x * 0.4 + 7, z * 0.55, 3, 4))
    set(S, H.conc); mix(S, H.conc2, 0.5 + a); mul(S, 0.86 + 0.3 * b)
    const jx = Math.abs(mod(x + 1.35, 3) - 1.5), jz = Math.abs(mod(z + 0.4, 3) - 1.5), j = Math.min(jx, jz); mul(S, 1 - 0.55 * (1 - st(0.004, 0.012, j)))
    // the line nobody crosses alone
    const ln = 3.75, d = Math.abs(z - ln); if (d < 0.075 + 0.006 * noise(x * 14, z * 14, 2)) { const worn = st(-0.28, 0.1, fbm(x * 4, z * 9, 8, 4)); mix(S, H.yellow, 0.88 * worn) }
    mul(S, 1 - 0.28 * wet); S.rough = 0.62 - 0.27 * wet + 0.12 * b; S.f0 = 0.045
    bump(S, (p, q, r) => 0.0022 * noise(p * 22, 0, r * 22) * (1 - wet * 0.7) + 0.0009 * noise(p * 90, 0, r * 90), 0.003)
  })
  mat('corrug', (S) => { const a = Math.abs(S.nz) > 0.5 ? S.x : S.z; set(S, H.wall); mix(S, H.conc2, 0.4 + 0.8 * fbm(a * 0.5, S.y * 0.3, 2, 4)); mix(S, H.rust, 0.6 * st(0.12, 0.36, fbm(a * 2.2, S.y * 0.35, 4, 4)) * st(5, 0.5, S.y)); mul(S, 0.9 + 0.2 * noise(a * 30, S.y * 1.2, 1)); S.rough = 0.5; S.f0 = 0.08 })
  mat('tunnel', (S) => { const r = fbm(S.x * 5, S.y * 5, S.z * 5, 4); set(S, H.iron2, 0.75); mul(S, 0.85 + 0.6 * r); mix(S, H.rust, st(0.16, 0.44, fbm(S.x * 9 + 3, S.y * 9, S.z * 9, 5)) * 0.35); S.rough = 0.62; S.f0 = 0.04; bump(S, (x, y, z) => 0.0012 * noise(x * 50, y * 50, z * 50)) })
  mat('beam', (S) => { set(S, H.iron2); mul(S, 1 + 0.5 * fbm(S.x * 3, S.y * 3, S.z * 3, 3)); S.rough = 0.6 })
  mat('rim', (S) => { set(S, H.iron2, 0.7); mul(S, 0.8 + 0.5 * fbm(S.x * 6, S.y * 6, S.z * 6, 4)); S.rough = 0.85; S.f0 = 0.02; S.spec = 0.3 })
  mat('hatchd', (S) => { const r = fbm(S.x * 6, S.y * 6, S.z * 6, 4); set(S, H.paint); mix(S, H.iron2, st(0.0, 0.34, r) * 0.7); mix(S, H.rust, st(0.1, 0.32, fbm(S.x * 4 + 6, S.y * 4, S.z * 4, 5)) * 0.8); S.rough = 0.45 + 0.3 * r; S.f0 = 0.09; bump(S, (x, y, z) => 0.0016 * noise(x * 50, y * 50, z * 50), 0.002) })
  mat('wheel', (S) => { set(S, H.red, 0.75); mix(S, H.iron2, st(0.05, 0.3, fbm(S.x * 16, S.y * 16, S.z * 16, 3)) * 0.8); S.rough = 0.36; S.f0 = 0.06 })
  mat('cable', (S) => { set(S, H.cable); mul(S, 1 + 0.5 * fbm(S.x * 9, S.y * 9, S.z * 9, 2)); S.rough = 0.45; S.f0 = 0.05 })
  mat('steel', (S) => { set(S, H.steel); S.metal = 1; S.rough = 0.3 })
  mat('steelm', (S) => { set(S, H.steel, 0.8); mul(S, 0.9 + 0.2 * fbm(S.x * 20, S.y * 20, S.z * 20, 2)); S.rough = 0.4; S.f0 = 0.3 })
  mat('box', (S) => { set(S, H.paint); mul(S, 0.9 + 0.2 * fbm(S.x * 9, S.y * 9, S.z * 9, 3)); S.rough = 0.45 })
  mat('pilot', (S) => { S.er = 0.5; S.eg = 5; S.eb = 1.6; S.r = S.g = S.b = 0 })
  mat('tubel', (S) => { S.er = 5; S.eg = 6; S.eb = 6.6; S.r = S.g = S.b = 0 })
  /** Through the hatch: the first photograph of the room itself, lit. */
  mat('inside', (S) => { const t = S.tex; if (!t) { S.er = 1.5; S.eg = 1.0; S.eb = 0.45; S.r = S.g = S.b = 0; return } const x = Math.min(t.w - 1, Math.max(0, (S.u * t.w) | 0)), y = Math.min(t.h - 1, Math.max(0, ((1 - S.v) * t.h) | 0)), i = (y * t.w + x) * 3; S.er = t.p[i] * 2.3; S.eg = t.p[i + 1] * 2.15; S.eb = t.p[i + 2] * 1.9; S.r = S.g = S.b = 0 })
  mat('sheetm', (S) => { set(S, H.sheet); weave(S, S.x, S.z + S.y, 500); mul(S, 1.02); S.rough = 0.92; S.f0 = 0.02; S.trans = 0.08 })
  mat('rubber', (S) => { set(S, H.rubber); S.rough = 0.6 })
  mat('mattress', (S) => { set(S, H.conc2); S.rough = 0.8 })
  mat('overall', (S) => { set(S, H.overall); const f = fbm(S.x * 8, S.y * 5, S.z * 8, 3); mul(S, 0.86 + 0.4 * f); weave(S, S.x + S.z, S.y, 420); S.rough = 0.9; S.f0 = 0.02; bump(S, (x, y, z) => 0.0095 * noise(x * 9, y * 13, z * 9) + 0.004 * noise(x * 24, y * 30, z * 24), 0.003) })
  mat('boot', (S) => { set(S, H.boot); S.rough = 0.4 })
  mat('helmet', (S) => { set(S, H.helmet); S.rough = 0.24; S.f0 = 0.05 })
  mat('skinm', (S) => { set(S, H.skin); S.rough = 0.5; S.sss = 0.006 })
  mat('strapm', (S) => { set(S, H.strap); weave(S, S.x + S.z, S.y, 500); S.rough = 0.85 })
  mat('beltm', (S) => { set(S, H.orange); weave(S, S.u * 0.9, S.v * 0.05, 330); mul(S, 0.95); if (Math.abs(S.v - 0.5) > 0.4) mix(S, H.strap, 0.7); S.rough = 0.8; S.f0 = 0.03 })
  mat('ropem', (S) => { set(S, H.rope); const t = S.u * 260 + S.v * 6.2831853, w = 0.5 + 0.5 * Math.cos(t * 1); mul(S, 0.45 + 0.7 * w); mul(S, 0.9 + 0.25 * noise(S.u * 900, S.v * 20, 1)); S.rough = 0.9 })
  mat('fur', (S) => { set(S, H.fur); mix(S, H.furl, 0.35 + 0.8 * noise(S.x * 90, S.y * 34, S.z * 90)); mul(S, 0.85 + 0.5 * noise(S.x * 260, S.y * 80, S.z * 260)); S.rough = 0.75; bump(S, (x, y, z) => 0.0024 * noise(x * 240, y * 70, z * 240), 0.0012) })
  mat('furface', (S) => { set(S, H.furl); mul(S, 1.15); S.rough = 0.6; S.sss = 0.004 })
  mat('fruit', (S) => { set(S, H.fruit); mix(S, H.duck, 0.4 * st(0, 0.4, noise(S.x * 40, S.y * 40, S.z * 40))); S.rough = 0.24; S.f0 = 0.05 })
  // ---- the field
  mat('grass', (S) => { const x = S.x, z = S.z, a = fbm(x * 0.5, z * 0.5, 2, 5), d = Math.hypot(x - 0.2, z + 0.2), bare = st(4.9, 3.1, d + 0.9 * fbm(x * 0.9, z * 0.9, 5, 3)); set(S, H.grass); mul(S, 0.8 + 0.9 * a); mix(S, H.earth, bare); mul(S, 0.75 + 0.5 * noise(x * 26, z * 40, 1) + 0.2 * noise(x * 90, z * 90, 4)); S.rough = 1; S.f0 = 0.02; bump(S, (p, q, r) => 0.03 * noise(p * 5, 0, r * 5) + 0.012 * noise(p * 20, 0, r * 20) + 0.004 * noise(p * 70, 0, r * 70), 0.006) })
  mat('rock', (S) => { set(S, H.rock); mix(S, H.earth, 0.3 + 0.7 * fbm(S.x * 3, S.y * 3, S.z * 3, 4)); mul(S, 0.8 + 0.5 * noise(S.x * 20, S.y * 20, S.z * 20)); S.rough = 0.95; bump(S, (x, y, z) => 0.02 * noise(x * 14, y * 14, z * 14) + 0.007 * noise(x * 50, y * 50, z * 50), 0.004) })
  mat('crate', (S) => { set(S, H.crate); const a = Math.abs(S.ny) > 0.5 || S.v < 0 ? S.x : S.y; void a; mul(S, 0.75 + 0.5 * noise(S.x * 3, S.y * 60, S.z * 3) + 0.25 * noise(S.x * 0.9, S.y * 7, S.z)); S.rough = 0.9; bump(S, (x, y, z) => 0.002 * noise(x * 6, y * 160, z * 6), 0.002) })
  mat('stone', (S) => { set(S, H.stone); const c = cells(S.x * 1.1, S.y * 1.9, S.z * 1.1); mul(S, 0.65 + 0.5 * st(0.02, 0.2, c[1] - c[0]) + 0.3 * noise(S.x * 4, S.y * 4, S.z * 4)); S.rough = 1 })
  mat('roof', (S) => { set(S, H.roof); mul(S, 0.75 + 0.3 * Math.sin(S.x * 26 + S.z * 26) + 0.2 * noise(S.x * 3, S.y * 3, S.z * 3)); S.rough = 1 })
  mat('hill', (S) => { const k = st(12, 90, Math.hypot(S.x, S.z)); set(S, H.grass, 0.8); mul(S, 0.75 + 0.7 * fbm(S.x * 0.16, S.z * 0.2, 3, 5)); const f = [0.42, 0.46, 0.48]; mix(S, f, k * 0.78); S.rough = 1; S.f0 = 0 })
  mat('uniform', (S) => { set(S, H.tarp); mul(S, 0.85 + 0.4 * fbm(S.x * 8, S.y * 5, S.z * 8, 3)); S.rough = 0.95; bump(S, (x, y, z) => 0.01 * noise(x * 9, y * 13, z * 9) + 0.004 * noise(x * 24, y * 30, z * 24), 0.003) })
  mat('tree', (S) => { set(S, H.leafg, 0.55); mul(S, 0.6 + 0.9 * noise(S.x * 3, S.y * 3, S.z * 3) + 0.3 * hash(S.x * 40, S.y * 40, S.z * 40)); S.rough = 1; S.f0 = 0 })
}
