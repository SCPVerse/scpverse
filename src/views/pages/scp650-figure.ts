// The body of SCP-650: one skeleton with no face and no hands, limbs that end in rounded points. The statue, the wooden
// doll on the desk, the shadow on the wall, the sheet of the night and the tape are all this same skeleton in another skin.
export type Pt = [number, number]
type G = CanvasRenderingContext2D
/** Angles in degrees, as seen: 0 points down, 90 to the right, 180 up. Each limb is [upper half, lower half]. */
/** `low`: 0 to 1, how far it bends towards whoever looks: the head comes down in front of the chest. */
export interface Pose { lean: number; bend?: number; low?: number; head: number; al: Pt; ar: Pt; ll: Pt; lr: Pt }

export const STAND: Pose = { lean: 0, head: 0, al: [-14, -5], ar: [14, 5], ll: [-13, -7], lr: [13, 7] }
/** How it stands while somebody watches: reaching up, with its head tilted to the sky. */
export const SKY: Pose = { lean: -4, bend: -8, head: -27, al: [-166, -179], ar: [160, 172], ll: [-3, -1], lr: [9, 12] }
export const BOO: Pose = { lean: 6, bend: 6, head: 18, al: [-120, -172], ar: [114, 168], ll: [-22, -6], lr: [22, 5] }
/** Right behind somebody: bent over them, head low between the shoulders, arms coming down on both sides. */
export const LOOM: Pose = { lean: 3, bend: 4, low: 0.7, head: 12, al: [-138, -12], ar: [133, 16], ll: [-11, -3], lr: [13, 4] }
/** The same for whoever takes long to turn: lower, and the arms nearly meet. */
export const CLOSER: Pose = { lean: 5, bend: 7, low: 0.95, head: 20, al: [-131, 20], ar: [126, -15], ll: [-12, -2], lr: [14, 3] }
/** On a narrow screen the arms come in, so that both are still there. */
export const tight = (p: Pose): Pose => ({ ...p, al: [p.al[0] - 13, Math.min(p.al[1] + 13, 8)], ar: [p.ar[0] + 14, Math.max(p.ar[1] - 14, -5)] })
export const PEEK: Pose = { lean: -30, bend: -14, head: -52, al: [-122, -172], ar: [16, -8], ll: [-8, 2], lr: [16, 34] }
export const SUNDAY: Pose = { lean: -66, bend: 24, head: -14, al: [-24, -152], ar: [62, 100], ll: [84, 92], lr: [128, 44] }
export const VISIT: Pose = { lean: 9, bend: -4, head: -12, al: [-28, -72], ar: [20, -58], ll: [-76, -4], lr: [-92, -40] }
export const CURLED: Pose = { lean: 14, bend: 26, head: 66, al: [46, 70], ar: [34, 84], ll: [146, 10], lr: [136, 16] }
/** The doll on its head, bent over the visitor just the same. */
export const RIDE: Pose = { lean: 4, bend: 7, low: 0.9, head: 18, al: [-131, 14], ar: [127, -10], ll: [-66, -14], lr: [66, 14] }

const rad = Math.PI / 180
const go = (p: Pt, a: number, d: number): Pt => [p[0] + Math.sin(a * rad) * d, p[1] + Math.cos(a * rad) * d]
export const ARM: Pt = [30, 31]
export const LEG: Pt = [42, 43]
export interface Body { hip: Pt; chest: Pt; neck: Pt; head: Pt; tilt: number; al: Pt[]; ar: Pt[]; ll: Pt[]; lr: Pt[]; top: number; box: [number, number] }
/** Where everything is, with 0,0 between the feet (or at the hip) and one unit to the centimetre, near enough. */
export function solve(p: Pose, by: 'ground' | 'hip' = 'ground'): Body {
  const hip: Pt = [0, 0]
  const up = 180 - p.lean
  const chest = go(hip, up, 47)
  const up2 = up - (p.bend ?? 0)
  const near = 1 - (p.low ?? 0)
  const neck = go(chest, up2, 12 * near)
  const head = go(neck, 180 - p.head, 19 * near)
  const limb = (from: Pt, side: number, wide: number, tilt: number, a: Pt, l: Pt): Pt[] => {
    const s: Pt = [from[0] + side * wide * Math.cos(tilt * rad), from[1] + side * wide * Math.sin(tilt * rad)]
    const m = go(s, a[0], l[0])
    return [s, m, go(m, a[1], l[1])]
  }
  // a body on its side shows less of its width
  const slim = 1 - 0.72 * Math.min(1, Math.abs(Math.sin(p.lean * rad)))
  const t = -p.lean - (p.bend ?? 0)
  const b: Body = {
    hip, chest, neck, head, tilt: -p.head,
    al: limb(chest, -1, 17 * slim, t, p.al, ARM), ar: limb(chest, 1, 17 * slim, t, p.ar, ARM),
    ll: limb(hip, -1, 8.5 * slim, 0, p.ll, LEG), lr: limb(hip, 1, 8.5 * slim, 0, p.lr, LEG), top: 0, box: [0, 0],
  }
  const all: [Pt, number][] = [[hip, 11], [chest, 11], [head, 13], ...[b.al, b.ar].flatMap((q) => [[q[1], 5.4], [q[2], 2.6]] as [Pt, number][]), ...[b.ll, b.lr].flatMap((q) => [[q[1], 6.6], [q[2], 3]] as [Pt, number][])]
  if (by === 'ground') {
    const low = Math.max(...all.map(([q, r]) => q[1] + r))
    const seen = new Set<Pt>()
    for (const q of [hip, chest, neck, head, ...b.al, ...b.ar, ...b.ll, ...b.lr]) if (!seen.has(q)) seen.add(q), (q[1] -= low)
  }
  b.top = Math.min(...all.map(([q, r]) => q[1] - r))
  b.box = [Math.min(...all.map(([q, r]) => q[0] - r)), Math.max(...all.map(([q, r]) => q[0] + r))]
  return b
}

const f = (v: number) => (Math.round(v * 100) / 100).toString()
/** Two circles and the skin stretched over them. */
export function taper(a: Pt, ra: number, b: Pt, rb: number): string {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (d <= Math.abs(ra - rb) + 0.01) { const [c, r] = ra > rb ? [a, ra] : [b, rb]; return `M${f(c[0] - r)} ${f(c[1])}a${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2 * r)} 0z` }
  const q = Math.atan2(b[1] - a[1], b[0] - a[0])
  const o = Math.acos((ra - rb) / d)
  const at = (c: Pt, r: number, t: number) => `${f(c[0] + Math.cos(t) * r)} ${f(c[1] + Math.sin(t) * r)}`
  return `M${at(a, ra, q + o)}A${f(ra)} ${f(ra)} 0 ${o < Math.PI / 2 ? 1 : 0} 1 ${at(a, ra, q - o)}L${at(b, rb, q - o)}A${f(rb)} ${f(rb)} 0 ${o > Math.PI / 2 ? 1 : 0} 1 ${at(b, rb, q + o)}z`
}
const egg = (c: Pt, a: number, b: number, tilt: number) => {
  const [x, y] = [Math.sin(-tilt * rad) * b, Math.cos(tilt * rad) * b]
  return `M${f(c[0] - x)} ${f(c[1] - y)}A${f(a)} ${f(b)} ${f(tilt)} 1 1 ${f(c[0] + x)} ${f(c[1] + y)}A${f(a)} ${f(b)} ${f(tilt)} 1 1 ${f(c[0] - x)} ${f(c[1] - y)}z`
}
type Part = [Pt, number, Pt, number]
/** `big`: how much nearer the ends of the arms are than the rest. */
const parts = (b: Body, big = 1): Record<'trunk' | 'll' | 'lr' | 'al' | 'ar', Part[]> => {
  const mid: Pt = [b.hip[0] + (b.chest[0] - b.hip[0]) * 0.42, b.hip[1] + (b.chest[1] - b.hip[1]) * 0.42]
  const m = (1 + big) / 2
  return {
    trunk: [[b.neck, 4.6, b.head, 4.4], [b.al[0], 6.4, b.ar[0], 6.4], [b.al[0], 6.4, mid, 8.6], [b.ar[0], 6.4, mid, 8.6], [b.chest, 9, b.neck, 4.6], [b.chest, 10, mid, 9], [mid, 8.8, b.hip, 10.4], [b.ll[0], 9.4, b.lr[0], 9.4]],
    ll: [[b.ll[0], 9.4, b.ll[1], 6.4], [b.ll[1], 6.4, b.ll[2], 2.8]],
    lr: [[b.lr[0], 9.4, b.lr[1], 6.4], [b.lr[1], 6.4, b.lr[2], 2.8]],
    al: [[b.al[0], 6.4, b.al[1], 5.2 * m], [b.al[1], 5.2 * m, b.al[2], 2.5 * big]],
    ar: [[b.ar[0], 6.4, b.ar[1], 5.2 * m], [b.ar[1], 5.2 * m, b.ar[2], 2.5 * big]],
  }
}
/** The whole outline as one path, for a flat drawing. */
export function flat(p: Pose, by?: 'hip', big = 1): string {
  const b = solve(p, by)
  const q = parts(b, big)
  return [...q.trunk, ...q.ll, ...q.lr, ...q.al, ...q.ar].map((t) => taper(...t)).join('') + egg(b.head, 10.6, 13.6, b.tilt)
}

const EDGE: [string, number][] = [['#ffdcc8', 0], ['#d3a3a6', 0.7], ['#8f647f', 1.15], ['#5e4260', 1.7], ['#3c2a42', 2.4], ['#261b2d', 3.3], ['#17121c', 4.3]]
/** Polished black. The lamp of the room draws one soft edge round it, on the side it comes from. No shine on the head: any
    spot there reads as an eye, and it has none. */
export function statue(g: G, p: Pose, by?: 'hip', big = 1) {
  const b = solve(p, by)
  const q = parts(b, big)
  const head = egg(b.head, 10.6, 13.6, b.tilt)
  // bent over somebody it is seen from very near, and there the edge has to be finer
  const rim = p.low ? 0.55 : 1
  /** The same outline again and again, each a little further from the lamp and darker. `from`, `r`: where a limb is still one piece with the body. */
  const skin = (d: string, from?: Pt, r = 0) => {
    const path = new Path2D(d)
    g.save()
    if (from) {
      const hole = new Path2D()
      hole.rect(-400, -400, 800, 800)
      hole.arc(from[0], from[1], r, 0, 7)
      g.clip(hole, 'evenodd')
    }
    g.clip(path)
    for (const [c, o] of EDGE) {
      g.save()
      g.translate(o * 0.68 * rim, o * 0.74 * rim)
      g.fillStyle = c
      g.fill(path)
      g.restore()
    }
    g.restore()
  }
  const all = [...q.trunk, ...q.lr, ...q.ll, ...q.ar, ...q.al].map((t) => taper(...t)).join('')
  skin(all + head)
  for (const [l, from] of [[q.lr, b.lr[0]], [q.ll, b.ll[0]]] as const) skin(l.map((t) => taper(...t)).join(''), from, 24)
  skin(head)
  for (const [l, from] of [[q.ar, b.ar[0]], [q.al, b.al[0]]] as const) skin(l.map((t) => taper(...t)).join(''), from, 12)
}

/** The jointed doll: turned wood, a ball at every joint. */
export function doll(g: G, p: Pose, by?: 'hip', lift: string | null = null) {
  const b = solve(p, by)
  g.lineJoin = 'round'
  const wood = (s: string, c = '#e8ac68') => { g.fillStyle = c; const d = new Path2D(s); g.fill(d); g.strokeStyle = '#8a4b2c'; g.lineWidth = 1.5; g.stroke(d) }
  const ball = (c: Pt, r: number) => { g.fillStyle = '#b9723f'; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); g.strokeStyle = '#8a4b2c'; g.lineWidth = 1.3; g.stroke() }
  const shine = (A: Pt, B: Pt, r: number) => { g.strokeStyle = 'rgb(255 240 208 / 0.75)'; g.lineWidth = r * 0.42; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[0] + (B[0] - A[0]) * 0.24 - r * 0.36, A[1] + (B[1] - A[1]) * 0.24 - r * 0.1); g.lineTo(A[0] + (B[0] - A[0]) * 0.72 - r * 0.3, A[1] + (B[1] - A[1]) * 0.72 - r * 0.1); g.stroke() }
  const lerp = (A: Pt, B: Pt, k: number): Pt => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]
  const limb = (q: Pt[], r: number, on: boolean) => {
    ball(q[0], r + 0.4)
    wood(taper(lerp(q[0], q[1], 0.2), r, lerp(q[0], q[1], 0.86), r * 0.78), on ? '#f6c98c' : undefined)
    shine(q[0], q[1], r)
    ball(q[1], r * 0.82)
    wood(taper(lerp(q[1], q[2], 0.16), r * 0.8, q[2], r * 0.42), on ? '#f6c98c' : undefined)
    shine(q[1], q[2], r * 0.8)
  }
  limb(b.lr, 7, lift === 'lr')
  limb(b.ll, 7, lift === 'll')
  const m = lerp(b.hip, b.chest, 0.4)
  ball(m, 7)
  wood(taper(lerp(b.hip, b.chest, 0.14), 9.6, b.hip, 10.6))
  const top = lerp(b.hip, b.chest, 0.98)
  wood(taper(b.al[0], 6, b.ar[0], 6) + taper(b.al[0], 6, lerp(b.hip, b.chest, 0.56), 8.4) + taper(b.ar[0], 6, lerp(b.hip, b.chest, 0.56), 8.4))
  g.fillStyle = '#e8ac68'
  g.fill(new Path2D(taper(top, 9, lerp(b.hip, b.chest, 0.6), 7.6)))
  shine(b.al[0], lerp(b.hip, b.chest, 0.5), 8)
  ball(b.neck, 4.6)
  wood(egg(b.head, 10, 12.8, b.tilt), lift === 'head' ? '#f6c98c' : undefined)
  g.fillStyle = 'rgb(255 240 208 / 0.75)'
  g.beginPath()
  g.ellipse(b.head[0] - 3.6, b.head[1] - 5, 2, 3.6, 0.5, 0, 7)
  g.fill()
  limb(b.ar, 5.2, lift === 'ar')
  limb(b.al, 5.2, lift === 'al')
}

export type Grip = 'al' | 'ar' | 'll' | 'lr' | 'head'
export const GRIPS: Grip[] = ['al', 'ar', 'head', 'll', 'lr']
export const gripAt = (p: Pose, k: Grip): Pt => { const b = solve(p, 'hip'); return k === 'head' ? b.head : b[k][2] }
const deg = (dx: number, dy: number) => Math.atan2(dx, dy) / rad
const keep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
/** The doll with one end pulled to a place. The joint goes to whichever side it is already on, so nothing ever flips. */
export function pull(p: Pose, k: Grip, to: Pt): Pose {
  if (k === 'head') {
    const a = keep(deg(to[0], -to[1]), -58, 58)
    return { ...p, lean: a * 0.72, bend: a * 0.2, head: a * 1.15 }
  }
  const b = solve(p, 'hip')
  const [s, m] = b[k]
  const [l1, l2] = k[0] === 'a' ? ARM : LEG
  const d = keep(Math.hypot(to[0] - s[0], to[1] - s[1]), 14, l1 + l2 - 0.05)
  const q = deg(to[0] - s[0], to[1] - s[1])
  const o = Math.acos(keep((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) / rad
  const end = go(s, q, d)
  const [e1, e2] = [go(s, q + o, l1), go(s, q - o, l1)]
  const far = (e: Pt) => Math.hypot(e[0] - m[0], e[1] - m[1])
  // elbows hang out and down, knees out and up, as they do on people; a little of where it was keeps it from dithering
  const out = k[1] === 'l' ? -1 : 1
  const like = (e: Pt) => out * (e[0] - s[0]) + (k[0] === 'a' ? 1 : -1) * (e[1] - s[1]) - 0.35 * far(e)
  const e = like(e1) >= like(e2) ? e1 : e2
  return { ...p, [k]: [deg(e[0] - s[0], e[1] - s[1]), deg(end[0] - e[0], end[1] - e[1])] as Pt }
}
const turnTo = (a: number, b: number, k: number) => a + ((((b - a) % 360) + 540) % 360 - 180) * k
/** A pose on its way to another, each joint by the shorter side. */
export const between = (a: Pose, b: Pose, k: number): Pose => {
  const two = (q: Pt, w: Pt): Pt => [turnTo(q[0], w[0], k), turnTo(q[1], w[1], k)]
  return { lean: turnTo(a.lean, b.lean, k), bend: turnTo(a.bend ?? 0, b.bend ?? 0, k), head: turnTo(a.head, b.head, k), al: two(a.al, b.al), ar: two(a.ar, b.ar), ll: two(a.ll, b.ll), lr: two(a.lr, b.lr) }
}
/** The biggest turn any joint has to make between the two. */
export const apart = (a: Pose, b: Pose) => Math.max(...(['al', 'ar', 'll', 'lr'] as const).flatMap((k) => [0, 1].map((i) => Math.abs(turnTo(a[k][i], b[k][i], 1) - a[k][i]))), Math.abs(a.head - b.head))
/** What was kept from another night may have been written by anybody. */
export const sane = (v: unknown): Pose | null => {
  const p = v as Pose
  const ok = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 720
  const two = (n: unknown) => Array.isArray(n) && n.length === 2 && n.every(ok)
  return p && typeof p === 'object' && ok(p.lean) && ok(p.head) && ok(p.bend ?? 0) && two(p.al) && two(p.ar) && two(p.ll) && two(p.lr) ? p : null
}
