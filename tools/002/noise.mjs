// Noise and small helpers shared by the shapes and the materials.
const P = new Uint8Array(512); { let s = 20021; const r = () => ((s = Math.imul(s ^ (s >>> 13), 0x5bd1e995) + 0x3c6ef35f | 0) >>> 0) / 4294967296; const a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]] } for (let i = 0; i < 512; i++) P[i] = a[i & 255] }
const GX = [1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0, 1, -1, 0, 0], GY = [1, 1, -1, -1, 0, 0, 0, 0, 1, -1, 1, -1, 1, 1, -1, -1], GZ = [0, 0, 0, 0, 1, 1, -1, -1, 1, 1, -1, -1, 0, 0, 1, -1]
const gr = (h, x, y, z) => { h &= 15; return GX[h] * x + GY[h] * y + GZ[h] * z }
/** Gradient noise, about -1..1. */
export function noise(x, y, z) {
  const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z), X = fx & 255, Y = fy & 255, Z = fz & 255
  x -= fx; y -= fy; z -= fz
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10)
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z
  const l = (t, a, b) => a + t * (b - a)
  return l(w, l(v, l(u, gr(P[AA], x, y, z), gr(P[BA], x - 1, y, z)), l(u, gr(P[AB], x, y - 1, z), gr(P[BB], x - 1, y - 1, z))), l(v, l(u, gr(P[AA + 1], x, y, z - 1), gr(P[BA + 1], x - 1, y, z - 1)), l(u, gr(P[AB + 1], x, y - 1, z - 1), gr(P[BB + 1], x - 1, y - 1, z - 1))))
}
export const fbm = (x, y, z, n = 4) => { let a = 0.5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; z = z * 2.03 + 7.9; a *= 0.5 } return s }
/** Folds: sharp valleys, round tops. */
export const ridge = (x, y, z, n = 3) => { let a = 0.6, s = 0; for (let i = 0; i < n; i++) { s += a * (1 - Math.abs(noise(x, y, z)) * 2); x = x * 1.9 + 3.1; y = y * 1.9 + 9.2; z = z * 1.9 + 1.7; a *= 0.45 } return s }
export const hash = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
/** Cells: distance to the nearest point, and to the second one. */
const W = [0, 0]
export function cells(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = X + i, v = Y + j, w = Z + k, d = (u + hash(u, v, w) - x) ** 2 + (v + hash(v, w, u + 9) - y) ** 2 + (w + hash(w, u, v + 5) - z) ** 2; if (d < a) { b = a; a = d } else if (d < b) b = d }
  W[0] = Math.sqrt(a); W[1] = Math.sqrt(b); return W
}
export const lin = (c) => { const v = parseInt(c.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255].map((q) => { q /= 255; return q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4 }) }
export const st = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x) }
export const mod = (x, m) => x - Math.floor(x / m) * m
