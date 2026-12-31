// SCP-3125: one figure, drawn once, and everything else on these pages is made out of it. Five strokes leave one point, each has five,
// five times over: 3,125 tips, the number of the file. Seen the right way up it is a street in late November: two kerbs, two rows of
// eaves and the tram wire run to the same point, and trees, walls, window bars and cracks grow out of them. The sheets carry the same
// strokes in ink, turned on their heads. The street is painted under the strokes and never the other way round.
export type Kind = 'kerb' | 'eave' | 'wire' | 'pipe' | 'vine' | 'tree'
export interface Seg { a: number; b: number; c: number; d: number; lvl: number; arm: number; kind: Kind; z: number }
type P2 = [number, number]

const seeded = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
/** Metres to the picture: the eye is at a window on the second floor, looking along the street. One unit is a tenth of the height of a wide window. */
const at = (X: number, Y: number, Z: number): P2 => [(X * 8) / Z, (Y * 8) / Z]
export const GROUND = 6.5
export const L = { wall: -7.2, kerb: -4.6, eave: -6.4 }, R = { wall: 8.6, kerb: 5.6, eave: -5 }
export const LZ = [74, 44, 27, 17, 10.5, 4.4], RZ = [66, 40, 24, 14.5, 9, 4.2]
/** Sills of the five floors of windows, from the top down; each window is 1.75 m tall. */
const FLOORS = (eave: number) => [0, 1, 2, 3, 4].map((i) => eave + 2.3 + i * 2.55)
export const TALL = 1.75

const segs: Seg[] = []
const put = (p: P2, q: P2, lvl: number, arm: number, kind: Kind, z = 0) => { segs.push({ a: p[0], b: p[1], c: q[0], d: q[1], lvl, arm, kind, z }) }
const mid = (p: P2, q: P2, t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
const out = (p: P2, ang: number, len: number): P2 => [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len]
/** Five from one, down to the last: a bough, a crack, a stain of frost on the wire. */
function grow(r: () => number, p: P2, q: P2, lvl: number, arm: number, kind: Kind, z: number, spread: number, k: number, from = 0.3): void {
  put(p, q, lvl, arm, kind, z)
  if (lvl === 5) return
  const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), len = Math.hypot(q[0] - p[0], q[1] - p[1])
  for (let i = 0; i < 5; i++) {
    const t = from + (1 - from) * ((i + 0.4 + r() * 0.6) / 5), side = i === 4 ? r() - 0.5 : i % 2 ? 1 : -1
    const s = mid(p, q, Math.min(1, t)), l = len * k * (0.72 + r() * 0.5) * (1.15 - t * 0.35)
    grow(r, s, out(s, ang + side * spread * (0.55 + r() * 0.6), l), lvl + 1, arm, kind, z, spread * 0.92, k * 1.04, 0.28)
  }
}
/** A window of the houses. It is only paint: it does not belong to the figure. */
export interface Win { p: P2[]; side: 0 | 1; z: number }
export const wins: Win[] = []
/** Under the eaves, five pipes come down the wall, and what climbs a wall grew on them: bare stems by November. */
function walls(r: () => number, arm: number, side: 0 | 1, s: { wall: number; eave: number }, Z: number[]): void {
  put([0, 0], at(s.wall, s.eave, 4), 1, arm, 'eave')
  // the stems spread flat on the wall, so they are drawn in metres along it and up it
  const climb = (p: P2, q: P2, lvl: number, spread: number, k: number, from: number): void => {
    put(at(s.wall, p[1], p[0]), at(s.wall, q[1], q[0]), lvl, arm, lvl === 2 ? 'pipe' : 'vine', p[0])
    if (lvl === 5) return
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), len = Math.hypot(q[0] - p[0], q[1] - p[1])
    for (let i = 0; i < 5; i++) {
      const t = from + (1 - from) * ((i + 0.3 + r() * 0.7) / 5), side = i === 4 ? r() - 0.5 : i % 2 ? 1 : -1, m = mid(p, q, Math.min(1, t)), l = len * k * (0.7 + r() * 0.55)
      const e = out(m, ang + Math.PI * (lvl === 2 ? 1 : 0) + side * spread * (0.6 + r() * 0.6), l)
      climb(m, [Math.max(3.6, e[0]), Math.max(s.eave + 0.2, Math.min(GROUND, e[1]))], lvl + 1, spread * 0.95, k * (lvl === 2 ? 1.5 : 1), 0.25)
    }
  }
  for (let h = 0; h < 5; h++) {
    const z0 = Z[h], z1 = Z[h + 1]
    climb([z0, s.eave], [z0, GROUND], 2, 0.8, 0.36, 0.3)
    FLOORS(s.eave).forEach((y) => {
      const n = Math.max(3, Math.min(8, Math.round((z0 - z1) / 2.4)))
      for (let j = 0; j < n; j++) { const u = (m: number) => z0 + ((z1 - z0) * (j + m)) / n, w0 = u(0.24), w1 = u(0.74); wins.push({ p: [at(s.wall, y, w0), at(s.wall, y - TALL, w0), at(s.wall, y - TALL, w1), at(s.wall, y, w1)], side, z: w0 }) }
    })
  }
}
export const TREES: { x: number; z: number }[] = []
function build(): void {
  const r = seeded(3125)
  const tree = (arm: number, X: number, Z: number, tall: number) => {
    TREES.push({ x: X, z: Z })
    const base = at(X, GROUND, Z), top = at(X + (r() - 0.5) * 0.9, GROUND - tall, Z)
    grow(r, base, top, 2, arm, 'tree', Z, 0.92, 0.5, 0.42)
  }
  // the two kerbs, and what grows beside them
  put([0, 0], at(L.kerb, GROUND, 4), 1, 0, 'kerb')
  ;[[58, 8], [36, 8.6], [22, 8], [14.5, 9.2], [9.4, 8.4]].forEach(([z, h]) => tree(0, L.kerb - 0.5, z, h))
  put([0, 0], at(R.kerb, GROUND, 4), 1, 1, 'kerb')
  ;[[52, 8], [31, 8.4], [20, 7.6], [15, 8.2], [10.8, 8.8]].forEach(([z, h]) => tree(1, R.kerb + 0.5, z, h))
  walls(r, 2, 0, L, LZ)
  walls(r, 3, 1, R, RZ)
  // the tram wire and the cables that hold it, from wall to wall
  put([0, 0], at(0.7, -3, 3.2), 1, 4, 'wire')
  ;[48, 29, 18.5, 12, 7.6].forEach((z, i) => { const s = i % 2 ? L : R; grow(r, at(0.7, -3, z), at(s.wall, -4.4, z), 2, 4, 'wire', z, 1.25, 0.13, 0.12) })
}
build()
export const SEGS: readonly Seg[] = segs

// ---------------------------------------------------------------- the street
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
export const mix = (p: string, q: string, k: number) => { const a = hex(p), b = hex(q); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})` }
const HAZE = '#f4c48d'
interface Paint { sky: [string, string, string]; left: string[]; right: string[]; road: string; path: string; cars: [number, number, string][]; seed: number; tree: string; leaf: string }
export const PAINT: Record<'lab' | 'desk', Paint> = {
  desk: { sky: ['#56719f', '#b9a3a6', '#f8c983'], left: ['#8d7f92', '#76809c', '#93798a', '#6d7896', '#806f86', '#707a99'], right: ['#d9a877', '#c98d6a', '#dcb489', '#bd7f63', '#cf9c74', '#c08a70'], road: '#666882', path: '#a79aa3', cars: [[13, 1, '#b5493c'], [25, 1, '#e4dccd'], [21, 0, '#3f5f7f']], seed: 7, tree: '#33283a', leaf: '#d98a3c' },
  lab: { sky: ['#4a7391', '#a4b0ab', '#f7d49a'], left: ['#7f9088', '#8f8d80', '#71858c', '#93907c', '#6d8086', '#7f8f8f'], right: ['#e0c08c', '#d49a72', '#cfae88', '#c98767', '#ddb98f', '#b98a6c'], road: '#5f6b77', path: '#a3a299', cars: [[16.5, 1, '#3f7a70'], [31, 1, '#c98a2e'], [12.5, 0, '#d8d3c4']], seed: 23, tree: '#2f2a30', leaf: '#c97a2e' },
}
export interface View { cx: number; cy: number; s: number; flip?: boolean }
/** Which part of the figure a window shows. The middle of the street never sits in the middle of the glass. */
export const viewOf = (w: number, h: number, kind: 'lab' | 'desk'): View => {
  const s = Math.max(h / 9.4, w / 13.4)
  return kind === 'lab' ? { cx: w * (w > h ? 0.64 : 0.6), cy: h * 0.42, s: s * 1.24, flip: true } : { cx: w * 0.44, cy: h * 0.49, s }
}
const WIDE = [0, 0.05, 0.038, 0.024, 0.016, 0.011]
/** How thick a stroke of the street is, in units: a trunk near the window is a trunk. */
export const wideOf = (s: Seg) => (s.kind === 'tree' ? [0, 0, 2.3, 0.95, 0.42, 0.2][s.lvl] * Math.min(1.5, 1.6 / s.z + 0.02) : s.kind === 'vine' ? [0, 0, 0, 0.55, 0.3, 0.17][s.lvl] / s.z : s.kind === 'pipe' ? 0.8 / s.z : WIDE[s.lvl] * (s.kind === 'wire' ? 0.8 : 1))

/** `lit`: which windows are on. By chance, as on any afternoon, or all of them, or none (walk.ts shows only some of the ones that are on). */
export function street(g: CanvasRenderingContext2D, w: number, h: number, kind: 'lab' | 'desk', lit: 'chance' | 'all' | 'none' = 'chance', v = viewOf(w, h, kind)): void {
  const p = PAINT[kind], r = seeded(p.seed), k = v.s, X = v.flip ? -1 : 1
  g.save()
  const sky = g.createLinearGradient(0, 0, 0, v.cy + k * 0.5)
  sky.addColorStop(0, p.sky[0]); sky.addColorStop(0.55, p.sky[1]); sky.addColorStop(1, p.sky[2])
  g.fillStyle = sky; g.fillRect(0, 0, w, h)
  g.translate(v.cx, v.cy); g.scale(k * X, k)
  const poly = (q: P2[], c: string | CanvasGradient) => { g.fillStyle = c; g.beginPath(); q.forEach((o, i) => (i ? g.lineTo(o[0], o[1]) : g.moveTo(o[0], o[1]))); g.closePath(); g.fill() }
  const far = (z: number) => Math.min(0.82, Math.max(0, (z - 7) / 62))
  // clouds, long and flat, lit from below
  for (let i = 0; i < 9; i++) { const y = -0.7 - i * 0.52 - r() * 0.3, x = (r() - 0.5) * 11, l = 1.4 + r() * 3; g.fillStyle = `rgb(255 ${215 - i * 5} ${180 + i * 3} / ${0.3 - i * 0.018})`; g.beginPath(); g.ellipse(x, y, l, 0.05 + r() * 0.1, -0.02, 0, 7); g.ellipse(x + l * 0.3, y - 0.07, l * 0.5, 0.09, -0.02, 0, 7); g.fill() }
  // the low sun at the end of the street
  const sun = g.createRadialGradient(0.15, -0.25, 0, 0.15, -0.25, 3.4)
  sun.addColorStop(0, 'rgb(255 244 205 / 0.98)'); sun.addColorStop(0.08, 'rgb(255 232 170 / 0.85)'); sun.addColorStop(0.35, 'rgb(255 205 130 / 0.32)'); sun.addColorStop(1, 'rgb(255 190 120 / 0)')
  g.fillStyle = sun; g.fillRect(-9, -9, 18, 18)
  // the roofs of the next streets
  poly([[-1.4, 0.4], [-1.4, -0.42], [-0.9, -0.5], [-0.62, -0.36], [-0.3, -0.42], [-0.18, -0.3], [0.05, -0.33], [0.12, -0.62], [0.19, -0.33], [0.5, -0.3], [0.8, -0.44], [1.3, -0.4], [1.3, 0.4]], mix(HAZE, '#a07f86', 0.5))
  // road and pavements
  const road = g.createLinearGradient(0, 0, 0, 7); road.addColorStop(0, '#ffdca4'); road.addColorStop(0.12, mix(p.road, HAZE, 0.45)); road.addColorStop(0.5, p.road); road.addColorStop(1, mix(p.road, '#2b2c40', 0.4))
  const path = g.createLinearGradient(0, 0, 0, 7); path.addColorStop(0, HAZE); path.addColorStop(0.3, p.path); path.addColorStop(1, mix(p.path, '#3a3548', 0.35))
  poly([[0, 0], at(L.wall, GROUND, 3.4), at(R.wall, GROUND, 3.4)], path)
  poly([[0, 0], at(L.kerb, GROUND, 3.4), at(R.kerb, GROUND, 3.4)], road)
  const shine = g.createLinearGradient(0, 0.1, 0, 4); shine.addColorStop(0, 'rgb(255 228 170 / 0.75)'); shine.addColorStop(1, 'rgb(255 205 140 / 0)')
  for (let i = 0; i < 9; i++) { g.globalAlpha = 0.17; poly([[0, 0], at(-0.4 - i * 0.42, GROUND, 3.4), at(1 + i * 0.42, GROUND, 3.4)], shine) }
  g.globalAlpha = 1
  for (let i = 0; i < 5; i++) { const x = R.kerb - 1.3 - i * 1.9; poly([at(x, GROUND, 17.5), at(x - 0.95, GROUND, 17.5), at(x - 0.95, GROUND, 13.9), at(x, GROUND, 13.9)], 'rgb(240 226 214 / 0.62)') }
  // the two rows of houses
  const row = (s: typeof L, Z: number[], c: string[], lit: boolean) => {
    const zs = [200, ...Z, 3]
    for (let i = 0; i < 7; i++) {
      const z0 = zs[i], z1 = zs[i + 1]; if (z1 >= z0) continue
      const base = mix(c[i % c.length], HAZE, far((z0 + z1) / 2)), e = s.eave
      const [ax, ay] = at(s.wall, e, z0), [bx] = at(s.wall, e, z1), sh = g.createLinearGradient(ax, ay, bx, ay)
      sh.addColorStop(0, base); sh.addColorStop(1, mix(c[i % c.length], lit ? '#6b4a52' : '#343a5c', lit ? 0.24 : 0.34))
      poly([at(s.wall, e, z0), at(s.wall, e, z1), at(s.wall, GROUND, z1), at(s.wall, GROUND, z0)], i === 0 ? base : sh)
      // chimneys, the band under the eaves, the shops
      if (i) { const zc = z0 - (z0 - z1) * 0.12; poly([at(s.wall * 1.04, e - 1.6, zc), at(s.wall * 1.04, e - 1.6, zc - (z0 - z1) * 0.1), at(s.wall * 1.04, e, zc - (z0 - z1) * 0.1), at(s.wall * 1.04, e, zc)], mix('#7a5a5c', HAZE, far(zc))) }
      poly([at(s.wall, e, z0), at(s.wall, e, z1), at(s.wall, e + 0.38, z1), at(s.wall, e + 0.38, z0)], mix(c[(i + 2) % c.length], lit ? '#fff0d0' : '#c9c4d6', 0.4))
      poly([at(s.wall, 4.1, z0), at(s.wall, 4.1, z1), at(s.wall, GROUND, z1), at(s.wall, GROUND, z0)], 'rgb(60 40 60 / 0.2)')
    }
  }
  row(L, LZ, p.left, false); row(R, RZ, p.right, true)
  // which windows are on is chance, and differs from one street to the other
  for (const o of wins) { const by = r() < (o.side ? 0.2 : 0.34), on = lit === 'chance' ? by : lit === 'all', f = far(o.z); poly(o.p, on ? mix('#ffce6a', '#ffe0a0', f) : mix(o.side ? '#8a6f74' : '#56648c', HAZE, f * 0.9)); if (on && o.z < 30) { g.fillStyle = 'rgb(255 200 100 / 0.1)'; const [cx, cy] = o.p[0]; g.beginPath(); g.arc((cx + o.p[2][0]) / 2, (cy + o.p[2][1]) / 2, 7 / o.z, 0, 7); g.fill() }
    const q = (a: P2, b: P2) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke() }
    g.strokeStyle = mix(o.side ? '#f3dcb8' : '#b9b6c6', HAZE, f * 0.9); g.lineWidth = 0.42 / o.z; q(o.p[0], o.p[1]); q(o.p[1], o.p[2]); q(o.p[2], o.p[3]); q(o.p[3], o.p[0]); q(mid(o.p[0], o.p[3], 0.5), mid(o.p[1], o.p[2], 0.5)); q(mid(o.p[0], o.p[1], 0.62), mid(o.p[3], o.p[2], 0.62)) }
  // cars by the kerb
  const car = (z: number, side: number, c: string) => {
    const x = side ? R.kerb - 1.2 : L.kerb + 1.2, w2 = 0.86, y = GROUND, f = far(z), b = mix(c, HAZE, f), dark = mix('#2b2a3a', HAZE, f)
    g.fillStyle = 'rgb(35 30 55 / 0.35)'; g.beginPath(); const [sx, sy] = at(x, y, z - 2); g.ellipse(sx, sy, 10 / z, 1.7 / z, 0, 0, 7); g.fill()
    const inner = side ? -1 : 1
    poly([at(x + inner * w2, y - 0.25, z), at(x + inner * w2, y - 0.9, z), at(x + inner * w2, y - 0.9, z - 4), at(x + inner * w2, y - 0.25, z - 4)], mix(c, '#20182c', 0.3 + f * 0.1))
    poly([at(x + inner * w2 * 0.86, y - 0.9, z - 0.6), at(x + inner * w2 * 0.74, y - 1.42, z - 1.2), at(x + inner * w2 * 0.74, y - 1.42, z - 3), at(x + inner * w2 * 0.86, y - 0.9, z - 3.7)], dark)
    poly([at(x - w2, y - 0.2, z - 4), at(x - w2, y - 0.92, z - 4), at(x + w2, y - 0.92, z - 4), at(x + w2, y - 0.2, z - 4)], b)
    poly([at(x - w2, y - 0.92, z - 4), at(x + w2, y - 0.92, z - 4), at(x + w2, y - 0.92, z), at(x - w2, y - 0.92, z)], mix(c, '#fff0d8', 0.25))
    poly([at(x - w2 * 0.74, y - 1.42, z - 3), at(x + w2 * 0.74, y - 1.42, z - 3), at(x + w2 * 0.88, y - 0.92, z - 3.7), at(x - w2 * 0.88, y - 0.92, z - 3.7)], dark)
    poly([at(x - w2 * 0.74, y - 1.42, z - 3), at(x + w2 * 0.74, y - 1.42, z - 3), at(x + w2 * 0.74, y - 1.42, z - 1.2), at(x - w2 * 0.74, y - 1.42, z - 1.2)], mix(c, '#fff0d8', 0.38))
    for (const q of [-1, 1]) { const [lx, ly] = at(x + q * w2 * 0.8, y - 0.68, z - 4); g.fillStyle = '#e8523c'; g.beginPath(); g.ellipse(lx, ly, 1.2 / z, 0.8 / z, 0, 0, 7); g.fill(); const [tx, ty] = at(x + q * w2 * 0.72, y - 0.12, z - 4); g.fillStyle = '#201c2a'; g.fillRect(tx - 1.1 / z, ty - 1.2 / z, 2.2 / z, 2.6 / z) }
  }
  // and over the paint, the strokes: from the far end to the near one
  const ink: Record<Kind, (s: Seg) => string> = {
    kerb: () => mix(p.path, '#fff2dc', 0.55), eave: () => mix('#54485c', HAZE, 0.12), wire: () => 'rgb(46 40 60 / 0.86)',
    pipe: (s) => mix(s.arm === 2 ? '#4a4c6c' : '#7a5250', HAZE, far(s.z) * 0.9), vine: (s) => mix(s.arm === 2 ? '#4c3a4c' : '#6d3f38', HAZE, far(s.z) * 0.9),
    tree: (s) => mix(p.tree, HAZE, far(s.z) * 0.9),
  }
  g.lineCap = 'round'
  const order = [...SEGS].filter((s) => !(s.kind === 'tree' || s.kind === 'wire')).sort((a, b) => b.z - a.z), front = SEGS.filter((s) => s.kind === 'tree').sort((a, b) => b.z - a.z), wire = SEGS.filter((s) => s.kind === 'wire')
  const draw = (l: readonly Seg[]) => { for (const s of l) { g.strokeStyle = ink[s.kind](s); g.lineWidth = wideOf(s); g.beginPath(); g.moveTo(s.a, s.b); g.lineTo(s.c, s.d); g.stroke() } }
  draw(order)
  p.cars.slice().sort((a, b) => b[0] - a[0]).forEach(([z, s, c]) => car(z, s, c))
  draw(front); draw(wire)
  // the last leaves
  const ends = SEGS.filter((s) => (s.kind === 'tree' || s.kind === 'vine') && s.lvl === 5)
  for (let i = 0; i < 620; i++) { const s = ends[Math.floor(r() * ends.length)]; g.fillStyle = mix(r() < 0.5 ? p.leaf : '#b9582c', HAZE, far(s.z)); g.beginPath(); g.ellipse(s.c, s.d, 0.95 / s.z, 0.6 / s.z, r() * 3, 0, 7); g.fill() }
  g.restore()
}

// ---------------------------------------------------------------- the same strokes, in ink
export const INK = '#2a2f6b'
/** The sheets carry the figure turned, a third of the way round: what stands in the street leans on them. */
export const TURN = 2.06
const HEAVY = [0, 3.1, 2.1, 1.35, 0.95, 0.7]
export const heavy = (l: number) => HEAVY[l]
/** From a point of the figure to a point of the picture on the sheets: (0, 0) is where the five strokes meet. */
export function inkFigure(g: CanvasRenderingContext2D, k: number, o: { arms?: number[]; colour?: string; upto?: number; thick?: number; turn?: number } = {}): void {
  g.save(); g.rotate(o.turn ?? TURN); g.strokeStyle = o.colour ?? INK; g.lineCap = 'round'
  for (let l = 5; l >= 1; l--) {
    if (l > (o.upto ?? 5)) continue
    g.lineWidth = heavy(l) * (o.thick ?? 1); g.beginPath()
    for (const s of SEGS) if (s.lvl === l && (!o.arms || o.arms.includes(s.arm))) { g.moveTo(s.a * k, s.b * k); g.lineTo(s.c * k, s.d * k) }
    g.stroke()
  }
  g.restore()
}
