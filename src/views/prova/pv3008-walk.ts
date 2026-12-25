// SCP-3008, rebuilt: how everybody who is not you gets about. One rule for the staff, the people of the town and the
// ones who come at night: nobody ever stands inside a wall, a shelf or a piece of furniture, and nobody walks on the spot.
import { CH, type Shop } from './pv3008-shop'

/** Shoulders, near enough. */
export const GIRTH = 0.28
export interface Walker {
  x: number
  z: number
  yaw: number
  /** Seconds spent getting nowhere. */
  held: number
  /** Where it was going, and the nearest it has been to there. */
  best?: { x: number; z: number; d: number }
  /** Corners still to go round. */
  trail: [number, number][]
  /** Not before this moment is another way looked for. */
  again: number
}
export const walker = (x = 0, z = 0, yaw = 0): Walker => ({ x, z, yaw, held: 0, trail: [], again: 0 })
const TAU = Math.PI * 2
const turn = (a: number, b: number) => ((((b - a) % TAU) + TAU * 1.5) % TAU) - Math.PI

export class Feet {
  constructor(private shop: Shop) {}
  clear(x: number, z: number, r = GIRTH) {
    return this.shop.clear(x, z, r)
  }
  /** The free place nearest to this one. */
  nearest(x: number, z: number, ok: (x: number, z: number) => boolean = () => true, r = GIRTH + 0.02): [number, number] | null {
    if (this.clear(x, z, r) && ok(x, z)) return [x, z]
    for (let d = 0.2; d < 9; d += 0.2) {
      const n = Math.ceil((TAU * d) / 0.3)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU
        const [u, v] = [x + Math.sin(a) * d, z + Math.cos(a) * d]
        if (this.clear(u, v, r) && ok(u, v)) return [u, v]
      }
    }
    return null
  }
  /** Something was put, pushed or built where this one stands: out of it, by the shortest way. */
  free(q: Walker) {
    if (this.clear(q.x, q.z)) return
    const o = { x: q.x, z: q.z }
    for (let i = 0; i < 4 && !this.clear(o.x, o.z); i++) this.shop.collide(o, GIRTH + 0.005)
    // never out through a wall that was there before: only through what is on top of them now
    const now = new Set([...this.shop.on(q.x, q.z, GIRTH)].map((e) => `${e.x0.toFixed(2)},${e.z0.toFixed(2)}`))
    const same = (x: number, z: number) => {
      const n = Math.ceil(Math.hypot(x - q.x, z - q.z) / 0.08)
      for (let i = 1; i < n; i++) for (const e of this.shop.on(q.x + ((x - q.x) * i) / n, q.z + ((z - q.z) * i) / n, 0.04)) if (!now.has(`${e.x0.toFixed(2)},${e.z0.toFixed(2)}`)) return false
      return true
    }
    const p = this.clear(o.x, o.z) && Math.hypot(o.x - q.x, o.z - q.z) < 0.5 && same(o.x, o.z) ? ([o.x, o.z] as [number, number]) : (this.nearest(q.x, q.z, same) ?? this.nearest(q.x, q.z))
    if (p) [q.x, q.z] = p
  }
  /** One step that way, sliding along what is in the way. Short strides however late the picture is. Returns what is left. */
  tread(q: Walker, tx: number, tz: number, v: number, dt: number, face = true): number {
    const d = Math.hypot(tx - q.x, tz - q.z)
    const s = Math.min(d, v * dt)
    if (s <= 1e-5) return d
    if (face && d > 0.05 && q.held < 0.5) q.yaw += turn(q.yaw, Math.atan2(tx - q.x, tz - q.z)) * Math.min(1, dt * 4)
    const n = Math.ceil(s / 0.1)
    for (let i = 0; i < n; i++) {
      const [ax, az] = [q.x, q.z]
      const e = Math.hypot(tx - ax, tz - az) || 1
      const l = Math.min(e, s / n)
      q.x += ((tx - ax) / e) * l
      q.z += ((tz - az) / e) * l
      for (let k = 0; k < 4 && !this.clear(q.x, q.z); k++) this.shop.collide(q, GIRTH + 0.002)
      if (!this.clear(q.x, q.z)) {
        q.x = ax
        q.z = az
        break
      }
    }
    // what counts is getting nearer than ever, not sliding about nor two steps on and two back
    const left = Math.hypot(tx - q.x, tz - q.z)
    if (!q.best || Math.hypot(q.best.x - tx, q.best.z - tz) > 0.05) q.best = { x: tx, z: tz, d }
    if (q.best.d - left > s * 0.3) (q.held = Math.max(0, q.held - dt * 2)), (q.best.d = left)
    else q.held += dt
    return left
  }
  /** Nothing in the way, all along the line. */
  open(ax: number, az: number, bx: number, bz: number) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.22)
    for (let i = 1; i <= n; i++) if (!this.clear(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, GIRTH + 0.03)) return false
    return true
  }
  /** Goes round the corners of a way worked out before. True when it is over. */
  along(q: Walker, v: number, dt: number): boolean {
    if (!q.trail.length) return true
    const [x, z] = q.trail[0]
    if (this.tread(q, x, z, v, dt) < (q.trail.length > 1 ? 0.3 : 0.12)) q.trail.shift(), (q.held = 0)
    return !q.trail.length
  }
  way(q: Walker, x: number, z: number) {
    q.trail = this.shop.route(q.x, q.z, x, z).slice(1)
    q.held = 0
    q.best = undefined
  }
  /** From one meeting of walkways to the next, as somebody who works there would. Only ways with nothing on them. */
  next(q: Walker, ok: (x: number, z: number) => boolean, from?: { x: number; z: number }): boolean {
    const lane = () => (Math.random() - 0.5) * 1.7
    const i = Math.round(q.x / CH)
    const j = Math.round(q.z / CH)
    // first off whatever the shoulder is rubbing against
    const s = this.nearest(q.x, q.z, undefined, 0.38) ?? [q.x, q.z]
    const c: [number, number][] = []
    if (Math.abs(q.x - i * CH) < 1.75) for (const e of [-1, 0, 1]) c.push([i, j + e])
    if (Math.abs(q.z - j * CH) < 1.75) for (const e of [-1, 1]) c.push([i + e, j])
    const o = c.map(([a, b]) => ({ x: a * CH + lane(), z: b * CH + lane() })).filter((p) => Math.hypot(p.x - q.x, p.z - q.z) > 2.6).map((p) => {
      const a = Math.atan2(p.x - q.x, p.z - q.z)
      const away = from ? (Math.hypot(p.x - from.x, p.z - from.z) - Math.hypot(q.x - from.x, q.z - from.z)) / 7 : 0
      return { ...p, s: Math.cos(turn(q.yaw, a)) + Math.random() * 0.9 + away }
    }).sort((a, b) => b.s - a.s)
    for (const p of o) if (ok(p.x, p.z) && ok((p.x + q.x) / 2, (p.z + q.z) / 2) && this.open(s[0], s[1], p.x, p.z)) {
      q.trail = [s, [p.x, p.z]]
      q.held = 0
      return true
    }
    return false
  }
  /** Out of a corner: the way to any meeting of walkways near here that can really be reached. */
  escape(q: Walker, ok: (x: number, z: number) => boolean): boolean {
    const i = Math.round(q.x / CH)
    const j = Math.round(q.z / CH)
    const c = [[i, j], [i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].map(([a, b]): [number, number] => [a * CH, b * CH]).sort((a, b) => Math.hypot(a[0] - q.x, a[1] - q.z) - Math.hypot(b[0] - q.x, b[1] - q.z))
    for (const [x, z] of c.slice(0, 3)) {
      if (!ok(x, z) || Math.hypot(x - q.x, z - q.z) < 1) continue
      const r = this.shop.route(q.x, q.z, x, z)
      if (r.every((p, n) => !n || this.open(r[n - 1][0], r[n - 1][1], p[0], p[1]))) {
        q.trail = r.slice(1)
        q.held = 0
        return true
      }
    }
    return false
  }
}
