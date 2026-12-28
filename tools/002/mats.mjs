// What everything is made of. Each material reads where it was hit (S) and says its colour, its shine, its light and its small relief.
import { noise, fbm, ridge, hash, cells, lin, st, mod } from './noise.mjs'

const set = (S, c, k = 1) => { S.r = c[0] * k; S.g = c[1] * k; S.b = c[2] * k }
const mix = (S, c, t) => { S.r += (c[0] - S.r) * t; S.g += (c[1] - S.g) * t; S.b += (c[2] - S.b) * t }
const mul = (S, k) => { S.r *= k; S.g *= k; S.b *= k }
/** Leans the normal by the slope of a height field h(x, y, z), in metres. */
const bump = (S, h, e = 0.0012) => {
  const a = h(S.x, S.y, S.z), x = (h(S.x + e, S.y, S.z) - a) / e, y = (h(S.x, S.y + e, S.z) - a) / e, z = (h(S.x, S.y, S.z + e) - a) / e
  S.nx -= x; S.ny -= y; S.nz -= z
}
const H = Object.fromEntries(Object.entries({
  paper1: '#d6b878', paper2: '#cda968', line: '#a9803f', leaf: '#9d6f3a', ceil: '#d9cdb4', trim: '#d8c9a4', taco1: '#a0683e', taco2: '#b67d4a', taco3: '#8f5b38', gap: '#2a160c',
  sofa: '#7f8765', sofa2: '#9aa07a', wood: '#7c4a28', wood2: '#5a3218', wood3: '#a9743f', curt: '#d9a441', curt2: '#c98a35', frame: '#e8dfc8', shade: '#f1dcae', shadeb: '#e7c98f', brass: '#b98e48',
  clay: '#c96a48', clay2: '#b0553a', tvw: '#6b3f22', dark: '#17130f', knob: '#cdbb93', radio: '#8f2f24', cloth: '#c9b184', pot: '#a85a38', leafg: '#3f6b34', leafg2: '#5d8a45', soil: '#2a1c12',
  bookA: '#7a2b2b', bookB: '#2f4b57', bookC: '#8b7336', page: '#e2d5b2', gold: '#c9a24a', duck: '#d9a93a', red: '#b2382a', blue: '#2f6a86', green: '#4c8048', cream: '#e9dfc3', tomato: '#c04a34', ceram: '#4f7d78',
  bone: '#e6d8b6', bone2: '#bda274', bone3: '#8a6a40', hair1: '#7a4f2e', hair2: '#b18450', hair3: '#40281a', hair4: '#d8b27a',
  iron: '#4b5257', iron2: '#2e3438', rust: '#6e3f28', paint: '#6b7f86', conc: '#7d8487', conc2: '#5d6468', wall: '#5e6d76', yellow: '#c99a2a', rubber: '#15171a', cable: '#1c2023', orange: '#c4622a', steel: '#9ba3a6', sheet: '#c9d2d4', overall: '#5f7f93', boot: '#1d1c1b', helmet: '#d7d2c4', skin: '#a06c4e', strap: '#8a7a52', rope: '#b79a63', fur: '#5a4030', furl: '#a4805f', fruit: '#d8472f', leaft: '#5f8f3c',
  flesh: '#d6a393', flesh2: '#c48a7c', flesh3: '#e4bfae', deep: '#9c6057', rock: '#55534e', grass: '#5c6a3c', earth: '#5a4632', crate: '#8d7147', stone: '#8f8a7e', roof: '#8a4c34', white: '#d8d4c6', tarp: '#4d5340',
}).map(([k, v]) => [k, lin(v)]))

/** Wood along one axis: a = along, b and c = across, metres. */
const grain = (S, a, b, c, base, dark, k = 1) => {
  const w = noise(a * 1.3, b * 6, c * 6) * 0.9, r = Math.sin((b * 55 + c * 38 + w * 5 + noise(a * 5, b * 30, c * 30) * 0.8) * k), f = noise(a * 9, b * 260, c * 260)
  set(S, base); mix(S, dark, st(0.1, 1, r) * 0.55 + 0.12 * f + 0.1)
}
const weave = (S, u, v, n, amp) => { // threads over and under
  const a = u * n, b = v * n, i = Math.floor(a), j = Math.floor(b), fa = a - i - 0.5, fb = b - j - 0.5, over = (i + j) & 1
  mul(S, 0.82 + 0.3 * (over ? 1 - 4 * fa * fa * 0.6 : 1 - 4 * fb * fb * 0.6) + 0.1 * noise(i * 0.7, j * 0.7, 3))
  void amp
}
import hall from './mats-hall.mjs'
const M = []
const mat = (name, f, o = {}) => M.push({ name, f, ...o })

// ------------------------------------------------------------------ the room
mat('paper', (S) => {
  const a = Math.abs(S.nx) > 0.5 ? S.z + 7.03 : S.x + 3.01, y = S.y, s = mod(a, 0.18)
  set(S, H.paper1); mix(S, H.paper2, st(0.086, 0.09, s) - st(0.176, 0.18, s))
  mix(S, H.line, 0.5 * (1 - st(0.0012, 0.0026, Math.abs(s - 0.088))) + 0.5 * (1 - st(0.0012, 0.0026, Math.min(s, 0.18 - s))))
  // a small sprig, every other stripe set half a step lower
  const col = Math.floor(a / 0.09), yy = mod(y + (col & 1) * 0.11, 0.22) - 0.11, xx = mod(a, 0.09) - 0.045
  let d = 9
  for (const [px, py, ra, rb, t] of [[0, 0.026, 0.008, 0.014, 0], [-0.014, 0.008, 0.006, 0.015, 0.9], [0.014, 0.008, 0.006, 0.015, -0.9], [-0.011, -0.014, 0.005, 0.012, 1.1], [0.011, -0.014, 0.005, 0.012, -1.1]]) { const c = Math.cos(t), z = Math.sin(t), u = (xx - px) * c + (yy - py) * z, v = -(xx - px) * z + (yy - py) * c; d = Math.min(d, Math.hypot(u / ra, v / rb)) }
  mix(S, H.leaf, (1 - st(0.8, 1.05, d)) * 0.62); if (Math.abs(xx) < 0.0012 && yy > -0.034 && yy < 0.014) mix(S, H.leaf, 0.6)
  // years of it: darker near the ceiling, a seam at each roll, damp in the corners
  const old = fbm(a * 1.1, y * 1.1, 2, 4); mul(S, 0.95 + 0.16 * old - 0.13 * st(1.9, 2.5, y) - 0.12 * (1 - st(0, 0.5, y)) - 0.1 * (1 - st(0.0008, 0.0018, Math.abs(mod(a, 0.54) - 0.27))))
  S.rough = 0.62; S.f0 = 0.03
  bump(S, (x, q, z) => 0.0006 * noise(x * 60, q * 60, z * 60) + 0.004 * noise(x * 2, q * 2, z * 2))
})
mat('ceil', (S) => { set(S, H.ceil); const o = fbm(S.x * 0.9, S.z * 0.9, 5, 5); mul(S, 0.93 + 0.18 * o); mix(S, H.taco2, st(0.24, 0.42, fbm(S.x * 0.7 + 4, S.z * 0.7, 9, 4)) * 0.16); S.rough = 0.9; bump(S, (x, y, z) => 0.0012 * noise(x * 45, y, z * 45)) })
mat('trim', (S) => { set(S, H.trim); mul(S, 0.95 + 0.12 * fbm(S.x * 3, S.y * 14, S.z * 3, 3)); S.rough = 0.38 })
mat('floor', (S) => { // parquet blocks in squares, three by three, the cheap flat's floor
  const q = 0.216, i = Math.floor(S.x / q), j = Math.floor(S.z / q), fx = S.x - i * q, fz = S.z - j * q, o = (i + j) & 1, a = o ? fx : fz, b = o ? fz : fx, k = Math.floor(b / (q / 3)), id = hash(i * 7 + k, j * 13 + o, 3)
  grain(S, a + id * 9, b + id * 3, id * 5, id > 0.66 ? H.taco1 : id > 0.3 ? H.taco2 : H.wood, H.taco3, 0.9); mul(S, 0.84 + id * 0.3)
  const e = Math.min(b - (k * q) / 3, ((k + 1) * q) / 3 - b, a, q - a); mix(S, H.gap, (1 - st(0.0004, 0.0016, e)) * 0.85)
  const wear = fbm(S.x * 1.3, S.z * 1.3, 1, 4); S.rough = 0.27 + 0.26 * st(-0.1, 0.35, wear) + 0.1 * id; S.f0 = 0.05; mul(S, 0.96 + 0.2 * wear)
  const tx = (id - 0.5) * 0.012, tz = (hash(j, i, k) - 0.5) * 0.012, g = 1 - st(0.0004, 0.0024, e); S.nx += tx; S.nz += tz; S.nx += noise(S.x * 5, 0, S.z * 5) * 0.006; void g
})
mat('fog', (S) => { // what is outside the window: nothing, evenly lit
  const g = 0.92 + 0.16 * fbm(S.x * 1.2, S.y * 1.2, 4, 3); S.er = 3.6 * g; S.eg = 3.9 * g; S.eb = 4.05 * g; if (!S.depth) { const v = 0.26 + 0.05 * S.v; S.er *= v; S.eg *= v; S.eb *= v } S.r = S.g = S.b = 0 })
mat('frame', (S) => { set(S, H.frame); mul(S, 0.92 + 0.14 * fbm(S.x * 6, S.y * 6, S.z * 6, 3)); S.rough = 0.4 })
mat('curtain', (S) => { set(S, H.curt); const b = mod(S.u * 40, 1); mix(S, H.curt2, st(0.3, 0.5, b) - st(0.8, 1, b)); mul(S, 0.92 + 0.12 * noise(S.x * 500, S.y * 60, S.z * 500)); S.trans = 0.42; S.rough = 0.9; S.f0 = 0.02 })
mat('sofa', (S) => { set(S, H.sofa); const a = Math.abs(S.nx) > Math.abs(S.nz) ? S.z : S.x, b = Math.abs(S.ny) > 0.7 ? S.z : S.y; mix(S, H.sofa2, 0.5 + 0.5 * Math.sin(a * 2 * Math.PI / 0.042) > 0.72 ? 0.55 : 0); weave(S, a, b, 330, 1); mul(S, 0.86 + 0.22 * fbm(S.x * 4, S.y * 4, S.z * 4, 3)); S.rough = 0.95; S.f0 = 0.02; bump(S, (x, y, z) => 0.0045 * noise(x * 13, y * 13, z * 13) + 0.0004 * noise(x * 400, y * 400, z * 400)) })
mat('welt', (S) => { set(S, H.sofa); mul(S, 0.72 + 0.12 * Math.sin(S.u * 900)); S.rough = 0.9; S.f0 = 0.02 })
mat('woodx', (S) => { grain(S, S.x, S.y, S.z, H.wood, H.wood2); S.rough = 0.36; S.f0 = 0.045 })
mat('woody', (S) => { grain(S, S.y, S.x, S.z, H.wood, H.wood2); S.rough = 0.36; S.f0 = 0.045 })
mat('woodz', (S) => { grain(S, S.z, S.x, S.y, H.wood3, H.wood); S.rough = 0.3; S.f0 = 0.045 })
mat('tvw', (S) => { grain(S, S.x, S.y, S.z, H.tvw, H.wood2, 0.8); S.rough = 0.28; S.f0 = 0.05 })
/** The lamp's column, seen from the hatch: turned wood, pale, varnished. */
mat('turned', (S) => { grain(S, S.y * 1.2, S.x, S.z, H.bone, H.bone2, 0.7); const k = S.u; mix(S, H.bone3, 0.18 * st(0.2, 0.9, noise(k * 9, S.y * 7, 2))); S.rough = 0.34; S.f0 = 0.045 })
/** The same column with the eye close to it: carved bone. Pores, fine cracks, the marks of a knife. */
mat('bone', (S) => {
  set(S, H.bone); const x = S.x, y = S.y, z = S.z, big = fbm(x * 14, y * 9, z * 14, 4)
  mix(S, H.bone2, 0.12 + 0.75 * big); mix(S, H.cream, 0.35)
  const c = cells(x * 330, y * 170, z * 330), pore = 1 - st(0.14, 0.38, c[0]), here = st(-0.16, 0.2, fbm(x * 30, y * 12, z * 30, 3))
  mix(S, H.bone3, pore * 0.75 * here)
  const cr = Math.abs(noise(x * 46, y * 7, z * 46) + 0.35 * noise(x * 120, y * 22, z * 120)), crack = 1 - st(0.006, 0.03, cr); mix(S, H.bone3, crack * 0.8 * st(-0.05, 0.2, fbm(x * 9, y * 5, z * 9 + 4, 2)))
  S.rough = 0.42; S.f0 = 0.05; S.sss = 0.004
  bump(S, (a, b, d) => { const q = cells(a * 330, b * 170, d * 330); return -0.0011 * (1 - st(0.1, 0.36, q[0])) * here + 0.00007 * Math.sin(b * 1900 + 14 * noise(a * 60, b * 20, d * 60)) + 0.0016 * noise(a * 90, b * 24, d * 90) - 0.0009 * crack }, 0.0004)
})
mat('shade', (S) => { // pleated cloth with the lamp behind it: brightest at the bulb's height
  const p = 0.5 + 0.5 * Math.sin(S.u * 2 * Math.PI * 46), v = S.v, k = 0.35 + 1.05 * Math.exp(-(((v - 0.42) / 0.33) ** 2)); set(S, H.shade); mul(S, 0.55 + 0.2 * p)
  const e = (S.group && S.glow !== undefined ? 1 : 1) * 3.1 * k * (0.78 + 0.3 * p); S.er = e * 1.0; S.eg = e * 0.63; S.eb = e * 0.27; S.always = false; S.rough = 0.9; S.f0 = 0.02 })
mat('shadeb', (S) => { const v = S.v, k = 0.4 + 0.95 * Math.exp(-(((v - 0.4) / 0.34) ** 2)); set(S, H.shadeb); mul(S, 0.6); weave(S, S.u * 0.7, S.v * 0.16, 260); const e = 2.7 * k * (0.86 + 0.16 * noise(S.u * 60, S.v * 9, 1)); S.er = e; S.eg = e * 0.6; S.eb = e * 0.24; S.rough = 0.9; S.f0 = 0.02 })
mat('trimcloth', (S) => { set(S, H.brass); mul(S, 0.55 + 0.3 * Math.sin(S.u * 700)); S.rough = 0.8 })
mat('brass', (S) => { set(S, H.brass); S.metal = 1; S.rough = 0.36 })
mat('bulb', (S) => { S.er = 60; S.eg = 40; S.eb = 18; S.r = S.g = S.b = 0 }, { ghost: true })
/** The braided rug. S.u runs along the braid (metres), S.v round one strand, and the strand's number is in the whole part of v. */
const HAIR = [H.hair1, H.hair2, H.hair3, H.hair4]
const strand = (S, fine) => {
  const id = Math.floor(S.v), v = S.v - id, ring = Math.floor(id / 3), c = HAIR[[0, 1, 0, 3, 2, 1, 0, 1, 3, 0, 2, 1, 0, 3, 1, 0][ring % 16]], d = HAIR[(ring * 7 + id) % 4]
  set(S, c); mix(S, d, id % 3 === 1 ? 0.5 : 0.12)
  const lean = S.u * 26, n = noise(v * 34 + lean * 0.6, S.u * 5, id * 3.1)
  let k = n; if (fine) { const a = noise(v * 130 + lean * 1.2, S.u * 7, id * 1.7), b = noise(v * 420 + lean * 3, S.u * 11, id * 2.3), q = noise(v * 900 + lean * 5, S.u * 14, id); k = 0.45 * a + 0.5 * b + 0.35 * q; mul(S, 0.86 + 0.35 * n + 0.75 * k); mix(S, H.hair4, 0.5 * st(0.25, 0.5, b)) } else mul(S, 0.72 + 0.55 * n)
  S.rough = 0.5; S.f0 = 0.05; return k
}
mat('rug', (S) => { strand(S, false); S.rough = 0.8; S.f0 = 0.03 })
mat('hair', (S) => { // the same rug, close: single hairs
  const h = strand(S, true); S.nx += 0.32 * h; S.nz += 0.22 * h; S.rough = 0.46; S.f0 = 0.05; S.spec = 1.3 })
mat('stray', (S) => { set(S, HAIR[Math.floor(S.v * 0.999 + S.u) % 4]); S.rough = 0.4; S.f0 = 0.05 })
mat('tvscreen', (S) => { // on, showing nothing but snow
  const a = S.u, b = S.v, d = Math.hypot((a - 0.5) * 1.05, b - 0.5), n = hash(Math.floor(a * 210), Math.floor(b * 160), 5), l = 0.8 + 0.2 * Math.sin(b * 520), k = 1.25 * (1 - 1.05 * d * d) * (0.35 + 0.9 * n * n) * l * (0.9 + 0.35 * Math.exp(-(((b - 0.62) / 0.07) ** 2)))
  S.r = S.g = S.b = 0.02; S.er = k * 0.72; S.eg = k * 0.98; S.eb = k * 1.18; S.rough = 0.1; S.f0 = 0.05 })
mat('dark', (S) => { set(S, H.dark); S.rough = 0.4 })
mat('grille', (S) => { set(S, H.cloth); weave(S, S.x + S.z, S.y, 420); mul(S, 0.9); S.rough = 0.9 })
mat('dial', (S) => { const l = 1 - st(0.02, 0.05, Math.abs(mod(S.u * 9, 1) - 0.5)); S.r = S.g = S.b = 0.2; S.er = 1.5 - l; S.eg = 0.95 - 0.7 * l; S.eb = 0.4 - 0.3 * l; S.rough = 0.2 })
mat('knob', (S) => { set(S, H.knob); S.rough = 0.35 })
mat('radio', (S) => { set(S, H.radio); mul(S, 0.94 + 0.12 * fbm(S.x * 20, S.y * 20, S.z * 20, 3)); S.rough = 0.24; S.f0 = 0.05 })
mat('chrome', (S) => { S.r = 0.72; S.g = 0.7; S.b = 0.66; S.metal = 1; S.rough = 0.24 })
mat('bean', (S) => { set(S, H.clay); mix(S, H.clay2, 0.5 + 0.7 * fbm(S.x * 9, S.y * 9, S.z * 9, 3)); const cord = 0.5 + 0.5 * Math.sin(S.u * 2 * Math.PI * 88); mul(S, 0.78 + 0.32 * cord); S.rough = 0.8; S.f0 = 0.03 })
mat('page', (S) => { set(S, H.page); mul(S, 0.75 + 0.3 * noise(1, S.y * 2400, 2)); S.rough = 0.9 })
for (const [k, c] of [['bookA', H.bookA], ['bookB', H.bookB], ['bookC', H.bookC]]) mat(k, (S) => {
  set(S, c); weave(S, S.x + S.y, S.z, 700); S.rough = 0.7
  // a language nobody has read: strokes and dots on the cover and the spine
  if (S.u >= 0 && S.v >= 0) { const side = Math.abs(S.ny) > 0.6, X = side ? S.u * 9 : S.u * 13, Y = side ? S.v * 7 : S.v * 3, i = Math.floor(X), j = Math.floor(Y), h = hash(i, j, k.charCodeAt(4)); if ((side ? j > 1 && j < 5 && i > 1 && i < 7 : j === 1 && i > 1 && i < 11) && h > 0.18) { const x = X - i - 0.5, y = Y - j - 0.5, r = Math.hypot(x, y); let d = Math.abs(r - 0.24 - 0.08 * h); if (h > 0.4) d = Math.min(d, Math.abs(x + (h - 0.7) * 0.6) + Math.max(0, Math.abs(y) - 0.38)); if (h > 0.62) d = Math.min(d, Math.hypot(x - 0.34, y + 0.3) - 0.03); if (h > 0.3 && h < 0.6 && y > 0 && x > 0) d = 9; mix(S, H.gold, 1 - st(0.045, 0.085, d)) } }
})
for (const k of ['duck', 'red', 'blue', 'green', 'cream', 'tomato']) mat(k, (S) => { set(S, H[k]); mul(S, 0.93 + 0.14 * fbm(S.x * 25, S.y * 25, S.z * 25, 3)); S.rough = 0.3; S.f0 = 0.05 })
mat('ballm', (S) => { const a = mod(S.u * 6, 1), k = Math.floor(mod(S.u * 6, 6)); set(S, k % 2 ? H.cream : k === 0 ? H.red : k === 2 ? H.blue : H.duck); void a; if (S.v < 0.07 || S.v > 0.93) set(S, H.cream); S.rough = 0.25; S.f0 = 0.05 })
mat('ceram', (S) => { set(S, H.ceram); mix(S, H.cream, 0.7 * (st(0.62, 0.64, S.v) - st(0.7, 0.72, S.v)) + 0.7 * (st(0.3, 0.32, S.v) - st(0.36, 0.38, S.v))); mul(S, 0.9 + 0.2 * fbm(S.x * 18, S.y * 18, S.z * 18, 3)); S.rough = 0.14; S.f0 = 0.055 })
mat('pot', (S) => { set(S, H.pot); mul(S, 0.88 + 0.24 * fbm(S.x * 30, S.y * 12, S.z * 30, 4)); S.rough = 0.8 })
mat('soil', (S) => { set(S, H.soil); S.rough = 1; bump(S, (x, y, z) => 0.006 * noise(x * 120, y, z * 120)) })
mat('leaf', (S) => { set(S, H.leafg); const m = Math.abs(S.u - 0.5); mix(S, H.leafg2, (1 - st(0.02, 0.06, m)) * 0.8 + 0.4 * noise(S.x * 30, S.y * 30, S.z * 30)); S.trans = 0.28; S.rough = 0.42; S.f0 = 0.045 })
mat('iron', (S) => { const r = fbm(S.x * 7, S.y * 7, S.z * 7, 4); set(S, H.iron); mix(S, H.iron2, 0.5 + r); mix(S, H.rust, st(0.12, 0.34, fbm(S.x * 5 + 3, S.y * 5, S.z * 5, 4)) * 0.75); S.rough = 0.42 + 0.3 * r; S.f0 = 0.22; bump(S, (x, y, z) => 0.0016 * noise(x * 60, y * 60, z * 60)) })
mat('black', (S) => { S.r = S.g = S.b = 0.012; S.rough = 0.9 })

export const MATS = M
export { H, set, mix, mul, bump, grain, weave, mat }
hall(mat, { H, set, mix, mul, bump, grain, weave })
