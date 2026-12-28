// The outside of SCP-002: a closed lump of flesh the size of a room (about 60 cubic metres), heavy, folded, breathing.
// Everything is a distance from its middle in each direction, so that the folds, the colour and the breath agree.
import { noise, fbm, st } from './noise.mjs'
export const MID = [0, 1.5, 0]
/** Where the hatch goes in: turned a little to the left of whoever looks. */
export const HATCH = { az: -0.3, y: 1.14, r: 0.66 }
const LOBES = [[0.15, 0.95, -0.1, 0.75, 0.2], [-0.8, 0.55, 0.35, 0.5, 0.26], [0.75, 0.4, 0.55, 0.48, 0.32], [0.95, -0.25, 0.2, 0.42, 0.22], [-0.95, -0.2, 0.25, 0.42, 0.26], [0.35, 0.62, 0.75, 0.34, 0.16], [-0.25, 0.75, 0.62, 0.36, 0.17], [0.45, -0.42, 0.8, 0.33, 0.14], [-0.6, 0.1, -0.85, 0.6, 0.2], [0.9, 0.2, -0.6, 0.6, 0.2]].map(([x, y, z, w, a]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, w, a] })
const HD = (() => { const x = Math.sin(HATCH.az), z = Math.cos(HATCH.az); return [x, z] })()
/** The folds: narrow valleys that wander, with fuller skin on both sides. 0 on the skin, 1 in the valley. */
export function fold(x, y, z) {
  const wx = 0.5 * noise(x * 1.2, y * 1.2, z * 1.2 + 7), wy = 0.45 * noise(x * 1.2 + 9, y * 1.2, z * 1.2), wz = 0.5 * noise(x * 1.2, y * 1.2 + 5, z * 1.2)
  const a = Math.abs(noise((x + wx) * 1.25, (y + wy) * 2.1 + 3, (z + wz) * 1.25)), b = Math.abs(noise((x + wy) * 2.4 + 5, (y + wx) * 3.4, (z + wx) * 2.4)), c = st(-0.25, 0.25, noise(x * 1.1 + 2, y * 1.1, z * 1.1))
  return Math.max(Math.exp(-((a / 0.055) ** 2)), 0.55 * c * Math.exp(-((b / 0.05) ** 2)))
}
const nearHatch = (x, y, z) => { // distance on the skin from the hatch's middle, in metres, roughly
  const f = x * HD[0] + z * HD[1]; if (f < 0) return 9; const s = (x * HD[1] - z * HD[0]) * 2.6, v = y * 2.3 + MID[1] - HATCH.y; return Math.hypot(s, v) }
export function radius(x, y, z, breath = 0) {
  let r = 1 / Math.sqrt((x / 2.72) ** 2 + (y / 2.2) ** 2 + (z / 2.55) ** 2)
  for (const l of LOBES) { const d = Math.acos(Math.min(1, Math.max(-1, x * l[0] + y * l[1] + z * l[2]))); r += l[4] * Math.exp(-((d / l[3]) ** 2)) }
  const h = nearHatch(x, y, z), calm = st(0.62, 1.25, h), f = fold(x, y, z)
  r += calm * (-0.17 * f + 0.09 * fbm(x * 2.2, y * 2.8, z * 2.2, 3) + 0.03 * noise(x * 7, y * 10, z * 7))
  // the skin has grown up round the iron and is pulled into it
  if (h < 1.5) { const an = Math.atan2(y * 2.3 + MID[1] - HATCH.y, x * HD[1] - z * HD[0]); r += 0.13 * Math.exp(-(((h - 0.98) / 0.15) ** 2)) * (1 + 0.28 * noise(Math.cos(an) * 3, Math.sin(an) * 3, 4)) - 0.028 * Math.exp(-(((h - 0.95) / 0.24) ** 2)) * Math.max(0, Math.sin(an * 17 + 3 * noise(Math.cos(an) * 2, Math.sin(an) * 2, 1))) }
  // breath: the top and the sides fill, the foot and the iron stay
  const m = st(-0.75, 0.35, y) * st(0.9, 2.1, h); r += breath * m * (0.085 + 0.05 * Math.max(0, y) + 0.03 * noise(x * 1.5, y * 1.5, z * 1.5)) * (1 + 0.5 * (1 - f) * 0.4)
  return r
}
export function skin(u, v, breath) {
  const t = (u - 0.5) * Math.PI * 2, p = v * Math.PI, sp = Math.sin(p), x = Math.sin(t) * sp, y = -Math.cos(p), z = Math.cos(t) * sp, r = radius(x, y, z, breath)
  // its own weight: cut flat where it meets the floor, and swollen just above it
  const lim = y < -0.05 ? (MID[1] + 0.02) / -y : 99, k = 0.34, h = Math.max(0, k - Math.abs(r - lim)) / k, q = Math.min(r, lim) - h * h * k * 0.25
  let X = x * q, Z = z * q; const Y = y * q + MID[1], b = 1 + 0.085 * Math.exp(-(((Y - 0.42) / 0.42) ** 2)) * st(0.9, 1.6, nearHatch(x, y, z)); X *= b; Z *= b
  return [X, Y, Z]
}
/** The hatch's frame: its middle, and which way it looks. */
export function mouth() { const x = HD[0], z = HD[1], y = (HATCH.y - MID[1]) / 2.4, l = Math.hypot(1, y); const r = radius(x / l, y / l, z / l, 0) + 0.1; return { at: [x * r / l, HATCH.y, z * r / l], az: HATCH.az } }
