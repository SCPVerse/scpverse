// SCP-105: the rule of the page, with nothing drawn. She reaches what a person would reach from the spot where the
// photo was taken: so a photo is a place to stand, and everything below follows from where the lens was.
// Metres. y is up, the window of the visiting room is in the wall at z = 2, and yaw 0 looks at the far wall (z = -2).
export type V = [number, number, number]
export type Id = 'frame' | 'clock' | 'knight' | 'plant' | 'radio' | 'lamp'
/** Where the lens was and how it was turned. `half`: tangent of half the angle of the square picture. */
export interface Pose { at: V; yaw: number; pitch: number; half: number }
export interface Box { id: string; at: V; /** half sizes */ s: V; yaw?: number }

export const ROOM = { x: 2.4, z: 2, y: 2.6 }
/** An arm, and a little leaning. */
export const REACH = 0.95
export const STAND = 1.5
export const LOW = 0.3
export const HALF = Math.tan((27 * Math.PI) / 180)

export const FRAME = { at: [-1.2, 1.5, -1.965] as V, w: 0.62, h: 0.46, tilt: -0.17 }
export const TABLE = { x: 0.35, z: -0.15, r: 0.36, y: 0.74 }
export const CLOCK = { at: [0.35, 0.74, -0.15] as V, w: 0.3, h: 0.33, d: 0.14, yaw: 0.32 }
export const BOARD = { x0: -2.4, x1: -1.98, z0: -0.55, z1: 0.95, y0: 0.2, y1: 0.78 }
export const KNIGHT: V = [-2.15, 0, 0.3]
export const POT: V = [-2.0, 0.78, -0.3]
export const RADIO: V = [-2.2, 0.78, 0.66]
export const LAMP: V = [2.08, 0, -0.5]
export const CHAIR = { x: 1.45, z: -1.25, yaw: -0.62 }

export const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub = (a: V, b: V): V => add(a, b, -1)
export const len = (a: V) => Math.hypot(...a)
/** A point given in the clock's own frame: its face looks along +z. */
export const ofClock = (p: V): V => {
  const [s, c] = [Math.sin(CLOCK.yaw), Math.cos(CLOCK.yaw)]
  return add(CLOCK.at, [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c])
}

/** What a finger has to touch. */
export const SPOT: Record<Id, V> = {
  frame: [FRAME.at[0] + 0.3, FRAME.at[1] - 0.24, FRAME.at[2] + 0.02],
  clock: ofClock([0, 0.13, -CLOCK.d / 2 - 0.045]),
  knight: [KNIGHT[0], 0.045, KNIGHT[2]],
  plant: [POT[0] + 0.05, POT[1] + 0.1, POT[2] + 0.02],
  radio: [RADIO[0] + 0.115, RADIO[1] + 0.075, RADIO[2] - 0.12],
  lamp: [LAMP[0] - 0.13, 1.24, LAMP[2] + 0.04],
}
export const SOLID: Box[] = [
  { id: 'clock', at: [CLOCK.at[0], CLOCK.at[1] + CLOCK.h / 2, CLOCK.at[2]], s: [CLOCK.w / 2, CLOCK.h / 2, CLOCK.d / 2], yaw: CLOCK.yaw },
  { id: 'table', at: [TABLE.x, TABLE.y - 0.02, TABLE.z], s: [TABLE.r * 0.88, 0.018, TABLE.r * 0.88] },
  { id: 'board', at: [(BOARD.x0 + BOARD.x1) / 2, (BOARD.y0 + BOARD.y1) / 2, (BOARD.z0 + BOARD.z1) / 2], s: [(BOARD.x1 - BOARD.x0) / 2, (BOARD.y1 - BOARD.y0) / 2 - 0.004, (BOARD.z1 - BOARD.z0) / 2] },
  { id: 'chair', at: [CHAIR.x, 0.42, CHAIR.z], s: [0.36, 0.4, 0.34], yaw: CHAIR.yaw },
]

export const ahead = (p: Pick<Pose, 'yaw' | 'pitch'>): V => [-Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw) * Math.cos(p.pitch)]
export const right = (p: Pick<Pose, 'yaw'>): V => [Math.cos(p.yaw), 0, -Math.sin(p.yaw)]
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const above = (p: Pick<Pose, 'yaw' | 'pitch'>): V => {
  const [r, f] = [right(p), ahead(p)]
  return [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
}
/** Where a point falls in the square picture, -1 to 1 from side to side; null when it is behind the lens. */
export function inPhoto(p: Pose, v: V): [number, number] | null {
  const d = sub(v, p.at)
  const z = dot(d, ahead(p))
  return z < 0.05 ? null : [dot(d, right(p)) / z / p.half, dot(d, above(p)) / z / p.half]
}
/** How far along the way from a to b a box is met, 0 to 1, or null. */
export function meets(a: V, b: V, o: Box): number | null {
  const [s, c] = [Math.sin(o.yaw ?? 0), Math.cos(o.yaw ?? 0)]
  const own = (v: V): V => {
    const d = sub(v, o.at)
    return [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c]
  }
  const [p, q] = [own(a), own(b)]
  let lo = 0
  let hi = 1
  for (let i = 0; i < 3; i++) {
    const d = q[i] - p[i]
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(p[i]) > o.s[i]) return null
      continue
    }
    const [u, v] = [(-o.s[i] - p[i]) / d, (o.s[i] - p[i]) / d]
    lo = Math.max(lo, Math.min(u, v))
    hi = Math.min(hi, Math.max(u, v))
  }
  return lo <= hi ? lo : null
}
/** Reached · a hand short · far away · something solid between, and which · not in the picture. */
export type How = 'ok' | 'short' | 'far' | 'behind' | 'out'
export interface Verdict { id: Id; how: How; by?: string; /** her knuckles get as far as what is in the way */ knock?: boolean; /** where the hand ends up */ to: V }
export function judge(p: Pose, id: Id, spot: V = SPOT[id]): Verdict {
  const q = inPhoto(p, spot)
  if (!q || Math.max(Math.abs(q[0]), Math.abs(q[1])) > 0.95) return { id, how: 'out', to: spot }
  const d = sub(spot, p.at)
  const l = len(d)
  let hit = 2
  let by = ''
  for (const o of SOLID) {
    const k = meets(p.at, spot, o)
    if (k !== null && k < hit) (hit = k), (by = o.id)
  }
  const knock = hit * l <= REACH
  // from far away what is in the way does not matter yet, unless it hides the thing altogether
  if (by && (knock || by !== id)) return { id, how: 'behind', by, knock, to: add(p.at, d, (knock ? hit * l - 0.02 : REACH) / l) }
  return l <= REACH ? { id, how: 'ok', to: spot } : { id, how: l < REACH + 0.4 ? 'short' : 'far', to: add(p.at, d, REACH / l) }
}
/** What she does with a photo: what was asked if it is there at all, or else whatever else she can touch in it. */
export function choose(p: Pose, want: Id | null, spots: Record<Id, V>, more: Id[]): Verdict {
  const w = want && judge(p, want, spots[want])
  if (w && w.how !== 'out') return w
  const near = more.map((id) => judge(p, id, spots[id])).filter((v) => v.how === 'ok').sort((a, b) => Math.hypot(...inPhoto(p, a.to)!) - Math.hypot(...inPhoto(p, b.to)!))
  return near[0] ?? w ?? { id: more[0], how: 'out', to: p.at }
}

/** Where a pair of feet may stand. */
export function stand(x: number, z: number): [number, number] {
  const B = 0.25
  const round = (cx: number, cz: number, r: number) => {
    const d = Math.hypot(x - cx, z - cz)
    if (d < r + B) (x = cx + ((x - cx) / (d || 1)) * (r + B)), (z = cz + ((z - cz) / (d || 1)) * (r + B))
  }
  for (let n = 0; n < 3; n++) {
    round(TABLE.x, TABLE.z, TABLE.r)
    round(CHAIR.x, CHAIR.z, 0.42)
    round(LAMP[0], LAMP[2], 0.14)
    if (x < BOARD.x1 + B && z > BOARD.z0 - B && z < BOARD.z1 + B) {
      const [a, b, c] = [BOARD.x1 + B - x, z - BOARD.z0 + B, BOARD.z1 + B - z]
      if (a <= b && a <= c) x = BOARD.x1 + B
      else if (b < c) z = BOARD.z0 - B
      else z = BOARD.z1 + B
    }
    x = Math.max(-ROOM.x + 0.3, Math.min(ROOM.x - 0.3, x))
    z = Math.max(-ROOM.z + 0.3, Math.min(ROOM.z - 0.3, z))
  }
  return [x, z]
}
