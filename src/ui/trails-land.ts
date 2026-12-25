// The ground under the reading trails: a small seeded height field drawn like a printed topographic map.
export type Hill = [x: number, y: number, r: number, h: number]
export interface Land {
  hills: Hill[]
  seed: number
  /** low → high */
  tints: [number, number, number][]
  line: [number, number, number]
  /** strength of the contour lines and of the relief shading, 0 to 1 */
  ink: number
  shade: number
  water?: [number, number, number]
  /** height between two lines */
  step?: number
}
const hash = (x: number, y: number, s: number) => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
const sm = (t: number) => t * t * (3 - 2 * t)
function noise(x: number, y: number, s: number): number {
  const a = Math.floor(x)
  const b = Math.floor(y)
  const u = sm(x - a)
  const v = sm(y - b)
  return (hash(a, b, s) * (1 - u) + hash(a + 1, b, s) * u) * (1 - v) + (hash(a, b + 1, s) * (1 - u) + hash(a + 1, b + 1, s) * u) * v
}

/** Draws the land for a w × h map onto the canvas, `res` canvas pixels per map unit. */
export function drawLand(cv: HTMLCanvasElement, w: number, h: number, res: number, o: Land): void {
  const W = Math.round(w * res)
  const H = Math.round(h * res)
  cv.width = W
  cv.height = H
  const c = cv.getContext('2d')
  if (!c) return
  const G = 10 // map units per grid cell
  const gw = Math.ceil(w / G) + 3
  const gh = Math.ceil(h / G) + 3
  const f = new Float32Array(gw * gh)
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const x = i * G
      const y = j * G
      let v = noise(x / 210, y / 210, o.seed) * 0.42 + noise(x / 90, y / 90, o.seed + 7) * 0.16 + noise(x / 38, y / 38, o.seed + 13) * 0.045
      for (const [hx, hy, r, k] of o.hills) {
        const d = ((x - hx) ** 2 + (y - hy) ** 2) / (r * r)
        if (d < 9) v += k * Math.exp(-d)
      }
      f[j * gw + i] = v
    }
  // slopes at the nodes, so that the shading does not show the grid
  const gx = new Float32Array(gw * gh)
  const gy = new Float32Array(gw * gh)
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const k = j * gw + i
      gx[k] = (f[j * gw + Math.min(gw - 1, i + 1)] - f[j * gw + Math.max(0, i - 1)]) / 2
      gy[k] = (f[Math.min(gh - 1, j + 1) * gw + i] - f[Math.max(0, j - 1) * gw + i]) / 2
    }
  const img = c.createImageData(W, H)
  const px = new Uint32Array(img.data.buffer)
  const step = o.step ?? 0.075
  const top = o.tints.length - 1
  for (let j = 0; j < H; j++) {
    const y = j / res / G
    const b = Math.floor(y)
    const v = y - b
    for (let i = 0; i < W; i++) {
      const x = i / res / G
      const a = Math.floor(x)
      const u = x - a
      const k = b * gw + a
      const p = f[k]
      const q = f[k + 1]
      const r = f[k + gw]
      const s = f[k + gw + 1]
      const z = (p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + s * u) * v
      const w0 = (1 - u) * (1 - v)
      const w1 = u * (1 - v)
      const w2 = (1 - u) * v
      const w3 = u * v
      const dx = gx[k] * w0 + gx[k + 1] * w1 + gx[k + gw] * w2 + gx[k + gw + 1] * w3
      const dy = gy[k] * w0 + gy[k + 1] * w1 + gy[k + gw] * w2 + gy[k + gw + 1] * w3
      const n = z / step
      const wet = o.water && z < 0.17
      const t = Math.min(0.999, Math.max(0, (Math.floor(n) * step - 0.12) / 1.15)) * top
      const lo = o.tints[Math.floor(t)]
      const hi = o.tints[Math.floor(t) + 1]
      const m = t - Math.floor(t)
      const lit = 1 + (dx + dy) * -o.shade * 2.6
      // distance to the nearest line, in canvas pixels
      const g = (Math.hypot(dx, dy) / step) / (G * res) + 1e-5
      const near = Math.abs(n - Math.round(n)) / g
      const fifth = Math.round(n) % 5 === 0
      const line = Math.max(0, Math.min(1, (fifth ? 1.35 : 0.85) * Math.max(1, res) - near + 0.5)) * o.ink * (fifth ? 1 : 0.6)
      let R = (wet ? o.water![0] : lo[0] + (hi[0] - lo[0]) * m) * (wet ? 1 : lit)
      let Gr = (wet ? o.water![1] : lo[1] + (hi[1] - lo[1]) * m) * (wet ? 1 : lit)
      let B = (wet ? o.water![2] : lo[2] + (hi[2] - lo[2]) * m) * (wet ? 1 : lit)
      if (!wet) {
        R += (o.line[0] - R) * line
        Gr += (o.line[1] - Gr) * line
        B += (o.line[2] - B) * line
      }
      px[j * W + i] = 0xff000000 | (Math.max(0, Math.min(255, B)) << 16) | (Math.max(0, Math.min(255, Gr)) << 8) | Math.max(0, Math.min(255, R))
    }
  }
  c.putImageData(img, 0, 0)
}

/** A soft line through the points (Catmull-Rom as Béziers). */
export function through(p: [number, number][], k = 6): string {
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i]
    const b = p[i]
    const c = p[i + 1]
    const e = p[i + 2] ?? c
    d += `C${(b[0] + (c[0] - a[0]) / k).toFixed(1)} ${(b[1] + (c[1] - a[1]) / k).toFixed(1)} ${(c[0] - (e[0] - b[0]) / k).toFixed(1)} ${(c[1] - (e[1] - b[1]) / k).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`
  }
  return d
}
