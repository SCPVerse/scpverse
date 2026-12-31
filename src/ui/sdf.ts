// Clay for the two hand-made bodies (SCP-049 and SCP-682): soft shapes are joined as a distance
// field and turned into one smooth mesh with naive surface nets. Nothing is loaded from a file.
// No imports here: SCP-682 runs this in a worker while the old body dissolves.

export type V3 = [number, number, number]
export interface Prim {
  /** Signed distance at a point. */
  d(x: number, y: number, z: number): number
  /** Bounding sphere: x, y, z, r. */
  b: [number, number, number, number]
  /** How softly it melts into the rest. */
  k: number
  /** Which material it paints. */
  m: number
  /** Takes away instead of adding. */
  cut?: boolean
  /** Free weight for the page's shader (a jaw, a wing). */
  w?: number
}
const { min, max, abs, sqrt } = Math
/** Math.hypot takes many times longer, and carving asks for it millions of times. */
const hypot = (x: number, y: number, z: number) => sqrt(x * x + y * y + z * z)

/** A limb: a segment with a radius at each end. `flat` squashes it along one axis. */
export function limb(a: V3, b: V3, ra: number, rb: number, k = 0.1, m = 0, o: Partial<Prim> = {}): Prim {
  const [ax, ay, az] = a
  const bx = b[0] - ax
  const by = b[1] - ay
  const bz = b[2] - az
  const l2 = bx * bx + by * by + bz * bz || 1e-9
  return {
    d: (x, y, z) => {
      const px = x - ax
      const py = y - ay
      const pz = z - az
      const t = max(0, min(1, (px * bx + py * by + pz * bz) / l2))
      return hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t)
    },
    b: [ax + bx / 2, ay + by / 2, az + bz / 2, sqrt(l2) / 2 + max(ra, rb)],
    k,
    m,
    ...o,
  }
}
/** An ellipsoid, optionally turned around z then y. */
export function ball(c: V3, r: V3, k = 0.1, m = 0, o: Partial<Prim> & { rz?: number; ry?: number } = {}): Prim {
  const cz = Math.cos(o.rz ?? 0)
  const sz = Math.sin(o.rz ?? 0)
  const cy = Math.cos(o.ry ?? 0)
  const sy = Math.sin(o.ry ?? 0)
  return {
    d: (x, y, z) => {
      const x0 = x - c[0]
      const y0 = y - c[1]
      const z0 = z - c[2]
      const x1 = x0 * cy - z0 * sy
      const z1 = x0 * sy + z0 * cy
      const x2 = x1 * cz + y0 * sz
      const y2 = -x1 * sz + y0 * cz
      const k0 = hypot(x2 / r[0], y2 / r[1], z1 / r[2])
      const k1 = hypot(x2 / (r[0] * r[0]), y2 / (r[1] * r[1]), z1 / (r[2] * r[2]))
      return k0 < 1e-4 ? -min(...r) : (k0 * (k0 - 1)) / k1
    },
    b: [c[0], c[1], c[2], max(...r)],
    k,
    m,
    ...o,
  }
}
/** A smooth path of limbs through several points. */
export function tube(pts: V3[], rs: number[], k = 0.1, m = 0, o: Partial<Prim> = {}): Prim[] {
  return pts.slice(1).map((p, i) => limb(pts[i], p, rs[i], rs[i + 1], k, m, o))
}

export interface Clay {
  prims: Prim[]
  min: V3
  max: V3
  cell: number
  /** Extra displacement added to the field (bumps, folds). */
  bump?: (x: number, y: number, z: number) => number
}

function field(prims: Prim[], x: number, y: number, z: number, bump?: Clay['bump']): number {
  let d = 9
  for (const p of prims) {
    const b = p.b
    const far = hypot(x - b[0], y - b[1], z - b[2]) - b[3]
    if (p.cut) {
      if (far > p.k) continue
      const e = -p.d(x, y, z)
      const h = max(p.k - abs(d - e), 0) / p.k
      d = max(d, e) + h * h * p.k * 0.25
    } else {
      if (far > d + p.k) continue
      const e = p.d(x, y, z)
      const h = max(p.k - abs(d - e), 0) / p.k
      d = min(d, e) - h * h * p.k * 0.25
    }
  }
  return bump && d < 0.3 ? d + bump(x, y, z) : d
}

export interface Skin {
  pos: Float32Array
  idx: Uint32Array
  /** The two nearest materials and how much of the second shows. */
  ma: Float32Array
  mb: Float32Array
  mx: Float32Array
  w: Float32Array
}
/** Surface nets. */
export function carve(c: Clay): Skin {
  const { cell, prims } = c
  const nx = Math.ceil((c.max[0] - c.min[0]) / cell) + 1
  const ny = Math.ceil((c.max[1] - c.min[1]) / cell) + 1
  const nz = Math.ceil((c.max[2] - c.min[2]) / cell) + 1
  const f = new Float32Array(nx * ny * nz).fill(1)
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  // coarse pass first: blocks that are far from the surface are skipped
  const B = 5
  const half = cell * B * 0.87
  const bx = Math.ceil(nx / B)
  const by = Math.ceil(ny / B)
  /** Only the shapes that can matter inside each block. */
  const near: Prim[][] = []
  const block = (i: number, j: number, k: number) => ((i / B) | 0) + bx * (((j / B) | 0) + by * ((k / B) | 0))
  for (let k0 = 0; k0 < nz; k0 += B)
    for (let j0 = 0; j0 < ny; j0 += B)
      for (let i0 = 0; i0 < nx; i0 += B) {
        const h = (B / 2) * cell
        const x = c.min[0] + i0 * cell + h
        const y = c.min[1] + j0 * cell + h
        const z = c.min[2] + k0 * cell + h
        const list = prims.filter((p) => hypot(x - p.b[0], y - p.b[1], z - p.b[2]) - p.b[3] < half + p.k + cell * 3)
        near[block(i0, j0, k0)] = list
        if (!list.length) continue
        const d = field(list, x, y, z)
        const i1 = min(nx, i0 + B)
        const j1 = min(ny, j0 + B)
        const k1 = min(nz, k0 + B)
        const flat = abs(d) > half * 1.5 + (c.bump ? 0.05 : 0)
        for (let k = k0; k < k1; k++)
          for (let j = j0; j < j1; j++)
            for (let i = i0; i < i1; i++) f[at(i, j, k)] = flat ? d : field(list, c.min[0] + i * cell, c.min[1] + j * cell, c.min[2] + k * cell, c.bump)
      }
  const pos: number[] = []
  const idx: number[] = []
  const home: number[] = []
  const id = new Int32Array(f.length).fill(-1)
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let n = 0
        let sx = 0
        let sy = 0
        let sz = 0
        for (let e = 0; e < 12; e++) {
          const a = EDGE[e * 2]
          const b = EDGE[e * 2 + 1]
          const va = f[at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))]
          const vb = f[at(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2))]
          if (va < 0 === vb < 0) continue
          const t = va / (va - vb)
          sx += (a & 1) + ((b & 1) - (a & 1)) * t
          sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t
          sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t
          n++
        }
        if (!n) continue
        id[at(i, j, k)] = pos.length / 3
        home.push(block(i, j, k))
        pos.push(c.min[0] + (i + sx / n) * cell, c.min[1] + (j + sy / n) * cell, c.min[2] + (k + sz / n) * cell)
      }
  const quad = (a: number, b: number, d: number, e: number, flip: boolean) => {
    if (a < 0 || b < 0 || d < 0 || e < 0) return
    if (flip) idx.push(a, d, b, a, e, d)
    else idx.push(a, b, d, a, d, e)
  }
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const v = f[at(i, j, k)] < 0
        if (v !== f[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !v)
        if (v !== f[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !v)
        if (v !== f[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !v)
      }
  // materials: whoever is closest paints the vertex, with a short blend
  const nv = pos.length / 3
  const ma = new Float32Array(nv)
  const mb = new Float32Array(nv)
  const mix = new Float32Array(nv)
  const w = new Float32Array(nv)
  for (let v = 0; v < nv; v++) {
    const x = pos[v * 3]
    const y = pos[v * 3 + 1]
    const z = pos[v * 3 + 2]
    let d1 = 9
    let d2 = 9
    let m1 = 0
    let m2 = 0
    let w1 = 0
    let ws = 0
    let wt = 0
    for (const p of near[home[v]]) {
      const e = p.cut ? abs(p.d(x, y, z)) + (p.m < 0 ? 9 : 0) : abs(p.d(x, y, z))
      if (!p.cut) {
        const q = Math.exp(-e * 22)
        ws += q * (p.w ?? 0)
        wt += q
      }
      if (e < d1) {
        if (m1 !== p.m) {
          d2 = d1
          m2 = m1
        }
        d1 = e
        m1 = p.m
        w1 = p.w ?? 0
      } else if (p.m !== m1 && e < d2) {
        d2 = e
        m2 = p.m
      }
    }
    ma[v] = m1
    mb[v] = m2
    mix[v] = d2 > 1 ? 0 : max(0, 0.5 - (d2 - d1) / (cell * 3))
    w[v] = wt > 1e-6 ? ws / wt : w1
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx), ma, mb, mx: mix, w }
}
const EDGE = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7]
