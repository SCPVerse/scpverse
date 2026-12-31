// SCP-701: feet. From the prompter's box people are boots and hems, so each pair is a small solid made of thin slices,
// drawn from any side: it can walk, turn and point its toes at whoever is watching. Metres; toes at +x, the outside of
// the foot at +side. A foot is drawn once per angle and kept.
export type C3 = [number, number, number]
export const hex = (s: string): C3 => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as C3
export const css = (c: C3, k = 1, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v * k)))).join(',')},${a})`
/** Height of the eye above the boards. */
export const EYE = 0.2
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

interface Foot {
  F: number; W: number; toe?: number; th?: number; ah?: number; top: number; r: number; rt: number; heel?: number; gloss?: number; point?: number; bare?: boolean; wrinkle?: number
  cuff?: { h: number; r: number; c: string }
  /** From this height up, this colour. The first starts at 0. */
  c: [number, string][]
  laces?: string; buckle?: string
}
export interface Kind {
  foot: Foot; gap: number; step: number; speed: number
  leg?: { c: string; hem: number; r: number; rt: number }
  robe?: { c: string; in: string; hem: number; r: number; rt: number; n: number; amp: number; trim?: string; trimH?: number }
  /** Colour of what they say: the leather, in a stronger light. */
  say: string
}
export const KINDS: Record<string, Kind> = {
  // Zulmira: yellow bucket boots, a size too big, and a wine robe that stops at the knee
  z: { gap: 0.1, step: 0.3, speed: 0.62, say: '#ffcf5c', foot: { F: 0.2, W: 0.115, top: 0.4, r: 0.054, rt: 0.072, wrinkle: 1, gloss: 0.25, cuff: { h: 0.29, r: 0.026, c: '#f3bd4c' }, c: [[0, '#4a2a16'], [0.022, '#d8932a']] }, robe: { c: '#8e2036', in: '#3a0c18', hem: 0.47, r: 0.27, rt: 0.2, n: 9, amp: 0.09, trim: '#e2b659', trimH: 0.05 } },
  // Breno: narrow green boots with a silver strap and a sharp toe, planted
  b: { gap: 0.085, step: 0.42, speed: 1, say: '#8fe3b4', foot: { F: 0.235, W: 0.09, top: 0.46, r: 0.044, rt: 0.062, point: 0.62, heel: 0.026, gloss: 0.6, buckle: '#eef2f4', c: [[0, '#14201c'], [0.02, '#1f7a56'], [0.112, '#c8d2d6'], [0.136, '#1f7a56']] }, leg: { c: '#39406f', hem: 0.45, r: 0.067, rt: 0.09 } },
  // Heitor: the only street shoes on the stage. Loafers, blue socks, corduroy
  h: { gap: 0.09, step: 0.34, speed: 1.25, say: '#ffb98a', foot: { F: 0.2, W: 0.1, top: 0.2, th: 0.045, ah: 0.085, r: 0.042, rt: 0.044, gloss: 0.4, c: [[0, '#3a2016'], [0.014, '#b0683a'], [0.062, '#64b5dc']] }, leg: { c: '#c0a87c', hem: 0.125, r: 0.082, rt: 0.1 } },
  // Nestor: white tennis shoes with a red stripe, under a servant's tunic
  n: { gap: 0.1, step: 0.32, speed: 0.85, say: '#ffffff', foot: { F: 0.21, W: 0.11, top: 0.62, th: 0.055, ah: 0.11, r: 0.045, rt: 0.072, laces: '#c33a2c', c: [[0, '#fffdf6'], [0.013, '#d43a2c'], [0.021, '#fffdf6'], [0.03, '#efeadd'], [0.118, '#5a5272']] }, robe: { c: '#a86a34', in: '#3b2210', hem: 0.6, r: 0.23, rt: 0.2, n: 7, amp: 0.07 } },
  // Dalva: red heels and a long ivory skirt
  d: { gap: 0.07, step: 0.24, speed: 0.75, say: '#ffb3a6', foot: { F: 0.2, W: 0.082, top: 0.3, th: 0.04, ah: 0.09, r: 0.036, rt: 0.045, heel: 0.062, point: 0.5, gloss: 0.7, c: [[0, '#d3362b'], [0.05, '#e9c7a8']] }, robe: { c: '#ece1c8', in: '#7d715c', hem: 0.17, r: 0.32, rt: 0.2, n: 11, amp: 0.1, trim: '#cdb98c', trimH: 0.022 } },
  // the man from the last row: black shoes, polished by himself
  m: { gap: 0.085, step: 0.36, speed: 0.8, say: '#d5deea', foot: { F: 0.22, W: 0.098, top: 0.18, th: 0.05, ah: 0.095, r: 0.044, rt: 0.046, gloss: 1, laces: '#0d0d12', c: [[0, '#0e0e13'], [0.016, '#2a2932'], [0.075, '#33333d']] }, leg: { c: '#5d6675', hem: 0.075, r: 0.088, rt: 0.1 } },
  // nobody's: bare
  f: { gap: 0.075, step: 0.3, speed: 0.62, say: '#c9c2b0', foot: { F: 0.19, W: 0.09, top: 0.62, th: 0.032, ah: 0.1, r: 0.033, rt: 0.05, bare: true, c: [[0, '#b7ad98']] }, robe: { c: '#1d1a1c', in: '#0a090a', hem: 0.36, r: 0.21, rt: 0.17, n: 13, amp: 0.16 } },
}

type P2 = [number, number]
/** The outline at a height: a rounded box that is a sole below and an ankle above. */
function ring(f: Foot, h: number, side: number): P2[] {
  const th = f.th ?? 0.055, ah = f.ah ?? 0.12, F = f.F
  let front: number, back: number, b: number, p: number, pt = 0
  const wob = f.wrinkle && h > ah * 0.7 && h < 0.26 ? 1 + 0.05 * Math.sin(h * 170) : 1
  if (h < ah) {
    const u = cl((h - th) / (ah - th))
    front = h < th ? F * (1 - 0.12 * (h / th) ** 3) : lerp(F * 0.88, f.r + 0.012, u ** 0.62)
    back = -lerp(0.066, f.r + 0.008, h / ah)
    b = lerp(f.W / 2, f.r, u ** 0.8)
    p = lerp(2.7, 2.1, h / ah)
    pt = (f.point ?? 0.15) * (1 - u)
  } else {
    const u = cl((h - ah) / Math.max(0.01, f.top - ah)), r = lerp(f.r, f.rt, Math.sin(u * Math.PI * 0.62) / Math.sin(Math.PI * 0.62)) * wob
    front = r + 0.012 * (1 - u); back = -(r + 0.008); b = r; p = 2
  }
  if (f.cuff && h > f.cuff.h) { const u = (h - f.cuff.h) / (f.top - f.cuff.h), k = f.cuff.r * (0.75 + 0.6 * u); front += k; back -= k; b += k }
  if (f.bare && h < 0.036) front = F * 0.86
  const c = (front + back) / 2, a = (front - back) / 2, o: P2[] = [], N = 26
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t)
    const u = Math.sign(ct) * Math.abs(ct) ** (2 / p), v = Math.sign(st) * Math.abs(st) ** (2 / p), n = (u + 1) / 2
    o.push([c + a * u, b * v * (1 - pt * n * n) * (0.84 + 0.16 * Math.sin(Math.min(1, n * 1.7) * Math.PI * 0.5)) - side * 0.016 * n * n * cl(1 - h / ah)])
  }
  return o
}
const tone = (f: Foot, h: number) => { let c = f.c[0][1]; for (const [q, v] of f.c) if (h >= q) c = v; if (f.cuff && h > f.cuff.h) c = f.cuff.c; return hex(c) }

export interface Sprite { c: HTMLCanvasElement; ox: number; oy: number; s: number }
const cache = new Map<string, Sprite>()
export const forget = () => cache.clear()
export const ANGLES = 64
/** A foot from one side, s pixels to a metre, seen from `dist` metres. oy is the height of the eye. */
export function foot(id: string, side: number, turn: number, s: number, dist: number): Sprite {
  const q = ((Math.round((turn / (Math.PI * 2)) * ANGLES) % ANGLES) + ANGLES) % ANGLES
  const key = `${id}${side}|${q}|${Math.round(s)}`
  const had = cache.get(key)
  if (had) return had
  if (cache.size > 900) cache.clear()
  const f = KINDS[id].foot, yaw = (q / ANGLES) * Math.PI * 2, sy = Math.sin(yaw), cy = Math.cos(yaw)
  const c = document.createElement('canvas'), pad = 0.32
  c.width = Math.ceil(pad * 2 * s); c.height = Math.ceil((f.top + 0.16) * s)
  const g = c.getContext('2d')!, ox = c.width / 2, oy = (f.top - EYE + 0.05) * s
  const heel = f.heel ?? 0, dh = Math.max(0.0032, 2.1 / s)
  const lift = (x: number) => heel * (1 - cl((x + 0.02) / (f.F * 0.62)) ** 1.1)
  const at = (x: number, l: number, h: number): P2 => { const wx = x * sy + l * cy, wz = -x * cy + l * sy, k = dist / (dist + wz); return [ox + wx * s * k, oy - (h - EYE) * s * k] }
  const fill = (pts: P2[], col: C3, h: number, gloss: number) => {
    let a = 1e9, b = -1e9, ya = 0, yb = 0
    for (const [px, py] of pts) { if (px < a) { a = px; ya = py } if (px > b) { b = px; yb = py } }
    const v = lerp(1.16, 0.84, cl(h / 0.5)), G = g.createLinearGradient(a, 0, b, 0)
    G.addColorStop(0, css(col, 0.4 * v)); G.addColorStop(0.2, css(col, 0.86 * v)); G.addColorStop(0.5, css(col, 1.04 * v))
    if (gloss) { const w = col.map((q2) => q2 + (255 - q2) * 0.6 * gloss) as C3; G.addColorStop(0.37, css(col, 1.02 * v)); G.addColorStop(0.42, css(w, v)); G.addColorStop(0.47, css(col, 1.05 * v)) }
    G.addColorStop(0.8, css(col, 0.78 * v)); G.addColorStop(1, css(col, 0.34 * v))
    g.fillStyle = G
    g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill()
    // seen edge on, a slice has no thickness: give it one
    if (Math.abs(h - EYE) < 0.13) { const u = dh * s + 0.9; g.beginPath(); g.moveTo(a, ya + 0.4); g.lineTo(b, yb + 0.4); g.lineTo(b, yb - u); g.lineTo(a, ya - u); g.fill() }
  }
  const slice = (h: number) => {
    const a = ring(f, h, side)
    fill(a.map(([px, l]) => at(px, l, h + lift(px))), tone(f, h), h, h < 0.012 ? 0 : (f.gloss ?? 0) * (h < (f.ah ?? 0.12) ? 1 : 0.6))
    if (f.bare && h < 0.03) for (let i = 0; i < 5; i++) {
      const r = [0.0155, 0.0115, 0.011, 0.0105, 0.0095][i], tx = f.F * (1.0 - [0, 0.005, 0.03, 0.075, 0.13][i]) - r * 0.6, tl = -side * (0.036 - [0, 0.0265, 0.047, 0.066, 0.083][i]) - side * 0.012
      const rr = r * Math.sqrt(Math.max(0, 1 - ((h - 0.011) / 0.02) ** 2)); if (rr < 0.002) continue
      const o: P2[] = []; for (let k = 0; k < 10; k++) { const t = (k / 10) * Math.PI * 2; o.push(at(tx + Math.cos(t) * rr * 1.5, tl + Math.sin(t) * rr, h)) }
      fill(o, hex(f.c[0][1]), h, 0)
    }
  }
  for (let h = f.top; h > EYE; h -= dh) slice(h)
  if (heel) for (let h = 0; h < heel; h += dh) { const o: P2[] = [], w = heel > 0.04 ? lerp(0.011, 0.026, h / heel) : 0.032; for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; o.push(at(-0.036 + Math.cos(t) * w, Math.sin(t) * w, h)) } fill(o, hex(f.c[0][1]), h, 0) }
  for (let h = 0.001; h <= Math.min(EYE, f.top); h += dh) slice(h)
  if (f.laces && cy > -0.15) {
    g.strokeStyle = f.laces; g.lineCap = 'round'; g.lineWidth = Math.max(1, 0.0068 * s)
    const th = f.th ?? 0.055, ah = f.ah ?? 0.12
    for (let i = 0; i < 4; i++) { const h = lerp(th + 0.012, ah - 0.004, i / 3), r = ring(f, h, side), fx = Math.max(...r.map((q2) => q2[0])), a = at(fx - 0.004, 0.022, h + 0.004), b = at(fx - 0.004, -0.022, h + 0.004), m = at(fx + 0.004, 0, h + 0.004); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke() }
  }
  if (f.buckle) for (const [bx, bl, vis] of [[f.r + 0.016, 0, cy], [0.004, side * (f.r + 0.006), -side * sy]] as const) if (vis > 0.25) {
    const [px, py] = at(bx, bl, 0.126); g.strokeStyle = f.buckle; g.lineWidth = Math.max(1.2, 0.007 * s); g.strokeRect(px - 0.017 * s * vis, py - 0.018 * s, 0.034 * s * vis, 0.034 * s)
  }
  // the light stands low in front of them: the ankles get it, the knees do not
  const sp = { c, ox, oy, s }
  cache.set(key, sp)
  return sp
}
