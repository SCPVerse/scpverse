// SCP-003: the table, the stone, the board of nail and hair, what grows out of it, the fly, and the dust. All drawn from above.
import { ease, flat, flyMarks, lim, mix, seed, sheet, type G, type Pt } from './scp003-hand'

/** Where everything stands. x, y: the middle of the board; k: size of a hand. */
export interface Lay { W: number; H: number; x: number; y: number; bw: number; bh: number; m: number; k: number; top: number; tall: boolean; turn: number }
export function lay(W: number, H: number): Lay {
  const tall = W < 820 || W < H * 1.1
  if (tall) {
    const m = lim(W * 0.066, 24, 44)
    const top = H < 720 ? 281 : 300
    const bw = Math.min(W - m * 2 - 20, 620)
    const bh = Math.min(bw * 0.94, H - top - m * 2 - 92)
    return { W, H, x: W / 2, y: top + m + bh / 2 + 14, bw, bh, m, k: Math.min(bh / 325, bw / 350), top, tall, turn: -0.2 }
  }
  const m = lim(W * 0.034, 36, 56)
  const bw = Math.min(W * 0.48, H * 0.84)
  const bh = bw * 0.7
  return { W, H, x: W * 0.635, y: H * 0.535, bw, bh, m, k: bh / 345, top: 90, tall, turn: -0.3 }
}
export const NAIL = '#efd6c0'
const DARK = '#2f130d'
const CHI = '#7a4128'
const GLOSS = '#f2bf92'

// ------------------------------------------------------------------ the stone and its runes
const RUNES = ['M-5 -8Q7 -5 -1 0Q-8 5 5 8', 'M0 -9V9M-6 -5Q0 1 6 -5', 'M-5 6Q-7 -7 1 -8Q8 -6 3 0Q-1 3 -1 8', 'M-6 -7H4Q7 -1 0 1V9', 'M0 -9Q-8 0 0 9M0 -2H6', 'M-6 8Q0 -14 6 8M-1 2V9', 'M-6 -3Q0 -11 6 -3M-6 5Q0 -3 6 5', 'M5 -8Q-7 -6 -4 1Q0 6 5 1M-1 8H3', 'M-5 -8V3Q0 11 5 3M0 -8V0']
export interface Rune { x: number; y: number; d: Path2D }
export function runes(l: Lay): Rune[] {
  const out: Rune[] = []
  const rnd = seed(303)
  const hw = l.bw / 2 + l.m * 0.5, hh = l.bh / 2 + l.m * 0.5
  const step = l.m * 1.36
  const nx = Math.floor((hw * 2 - 10) / step), ny = Math.floor((hh * 2 - 20) / step)
  const add = (x: number, y: number) => out.push({ x: l.x + x, y: l.y + y, d: new Path2D(RUNES[Math.floor(rnd() * RUNES.length)]) })
  for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) add((i / nx - 0.5) * 2 * (hw - 6), s * hh)
  for (let i = 1; i < ny; i++) for (const s of [-1, 1]) add(s * hw, (i / ny - 0.5) * 2 * (hh - 4))
  return out
}
export function drawRunes(g: G, l: Lay, r: Rune[], t: number, on: number, bright: number, grey: number, calm: boolean) {
  const z = (l.m / 34) * 1.02
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'
  r.forEach((q, i) => {
    const beat = calm ? 0.72 : 0.6 + 0.24 * Math.sin(t * 1.7 + i * 1.9) + 0.12 * Math.sin(t * 2.9 + i * 0.7)
    const a = i === bright ? 1 : beat * on
    g.save(); g.translate(q.x, q.y)
    if (a > 0.05 && grey < 1) {
      const R = l.m * (i === bright ? 3.1 : 0.95)
      const f = g.createRadialGradient(0, 0, 0, 0, 0, R)
      f.addColorStop(0, `rgb(226 220 255 / ${(i === bright ? (calm ? 0.95 : 0.84 + 0.14 * Math.sin(t * 3)) : 0.3 * a) * (1 - grey)})`); f.addColorStop(1, 'rgb(226 220 255 / 0)')
      g.fillStyle = f; g.fillRect(-R, -R, R * 2, R * 2)
    }
    g.scale(z, z)
    g.strokeStyle = '#1c1519'; g.lineWidth = 4.4; g.stroke(q.d)
    g.strokeStyle = `rgb(${Math.round(mix(236, 150, grey))} ${Math.round(mix(230, 146, grey))} ${Math.round(mix(255, 146, grey))} / ${mix(0.24 + 0.76 * a, 0.8, grey).toFixed(2)})`; g.lineWidth = i === bright ? 3.6 : 2.1; if (i === bright) g.strokeStyle = '#ffffff'; g.stroke(q.d)
    g.restore()
  })
  g.restore()
}

// ------------------------------------------------------------------ what lies on the table
type Obj = { x: number; y: number; r: number; k: 'screw' | 'rule' | 'tweezers' | 'nut'; z: number }
export function things(l: Lay): Obj[] {
  const hw = l.bw / 2 + l.m, hh = l.bh / 2 + l.m
  const s = l.tall ? 0.8 : 1.15
  const o: Obj[] = l.tall
    ? [{ x: -hw * 0.5, y: hh + 40, r: 0.4, k: 'screw', z: s }, { x: -hw * 0.28, y: hh + 24, r: 1.9, k: 'nut', z: s }, { x: hw * 0.1, y: hh + 34, r: 1.2, k: 'screw', z: s }]
    : [{ x: hw * 0.24, y: hh + 56, r: 0.5, k: 'screw', z: s }, { x: hw + 44, y: hh * 0.86, r: 2.2, k: 'screw', z: s }, { x: hw + 82, y: hh * 0.5, r: 0, k: 'nut', z: s }, { x: -hw * 0.46, y: hh + 50, r: 0.06, k: 'rule', z: s }, { x: hw + 74, y: -hh * 0.46, r: 1.35, k: 'tweezers', z: s }, { x: hw + 50, y: -hh * 0.9, r: 0.8, k: 'screw', z: s }]
  return o.map((q) => ({ ...q, x: l.x + q.x, y: l.y + q.y }))
}
/** `turned`: how much of it is board already. */
function thing(g: G, o: Obj, turned: number, lit: number) {
  const one = (a: string, b: string, c: string, al: number) => {
    if (al <= 0) return
    g.save(); g.globalAlpha = al; g.translate(o.x, o.y); g.rotate(o.r); g.scale(o.z, o.z); g.lineCap = 'round'; g.lineJoin = 'round'
    if (o.k === 'screw') {
      g.fillStyle = b; g.beginPath(); g.moveTo(0, -4); g.lineTo(34, -3); g.lineTo(40, 0); g.lineTo(34, 3); g.lineTo(0, 4); g.fill()
      g.strokeStyle = c; g.lineWidth = 1.4; for (let i = 0; i < 7; i++) (g.beginPath(), g.moveTo(7 + i * 4.2, -4), g.lineTo(9.5 + i * 4.2, 4), g.stroke())
      g.fillStyle = a; g.beginPath(); g.ellipse(-2, 0, 6, 10, 0, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -6); g.lineTo(-2, 6); g.stroke()
    } else if (o.k === 'nut') {
      g.fillStyle = a; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * 1.047) * 13, Math.sin(i * 1.047) * 13); g.closePath(); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.strokeStyle = b; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.stroke()
    } else if (o.k === 'rule') {
      g.fillStyle = a; g.beginPath(); g.roundRect(-150, -15, 300, 30, 2); g.fill(); g.strokeStyle = c; g.lineWidth = 1.3; for (let i = 0; i <= 28; i++) (g.beginPath(), g.moveTo(-141 + i * 10, -14), g.lineTo(-141 + i * 10, i % 5 ? -7 : -1), g.stroke()); g.fillStyle = b; g.fillRect(-150, 11, 300, 4)
    } else {
      g.strokeStyle = b; g.lineWidth = 8; g.beginPath(); g.moveTo(-60, -3); g.quadraticCurveTo(0, -17, 62, -1.5); g.moveTo(-60, 3); g.quadraticCurveTo(0, 17, 62, 1.5); g.stroke()
      g.strokeStyle = a; g.lineWidth = 4; g.beginPath(); g.moveTo(-60, -4); g.quadraticCurveTo(0, -18, 62, -2); g.moveTo(-60, 2); g.quadraticCurveTo(0, 16, 62, 1); g.stroke()
    }
    g.restore()
  }
  if (lit > 0.5) one('#a99a96', '#6d5f5d', '#352a2b', 1 - turned * 0.95); else one('#5e5558', '#3f373b', '#1b1417', 1 - turned * 0.95)
  one('#a4633f', CHI, DARK, turned)
}

/** Table, stone and board, without anything that moves. Drawn twice, in the dark and with the heating on. */
export function room(l: Lay, dpr: number, lit: boolean): HTMLCanvasElement {
  const [c, g] = sheet(l.W * dpr, l.H * dpr)
  g.scale(dpr, dpr)
  const rnd = seed(77)
  g.fillStyle = lit ? '#4c3432' : '#181113'; g.fillRect(0, 0, l.W, l.H)
  // light falls from the stone, or from the coil above it
  const R = Math.max(l.bw, l.bh) * 1.25
  const f = g.createRadialGradient(l.x, l.y - (lit ? l.bh * 0.5 : 0), l.bh * 0.3, l.x, l.y, R)
  if (lit) (f.addColorStop(0, '#a8694c'), f.addColorStop(0.5, 'rgb(122 74 60 / 0.8)'), f.addColorStop(1, 'rgb(76 52 50 / 0)'))
  else (f.addColorStop(0, '#4a3a42'), f.addColorStop(0.5, 'rgb(48 36 42 / 0.75)'), f.addColorStop(1, 'rgb(24 17 19 / 0)'))
  g.fillStyle = f; g.fillRect(0, 0, l.W, l.H)
  // wear on the table top
  g.lineCap = 'round'
  for (let i = 0; i < 70; i++) { const x = rnd() * l.W, y = rnd() * l.H, w = 20 + rnd() * 120; g.strokeStyle = i % 3 ? 'rgb(0 0 0 / 0.16)' : lit ? 'rgb(255 214 190 / 0.07)' : 'rgb(240 220 230 / 0.035)'; g.lineWidth = 0.8 + rnd(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + rnd() * 8 - 4, x + w, y + rnd() * 12 - 6); g.stroke() }
  // the stone
  const hw = l.bw / 2 + l.m, hh = l.bh / 2 + l.m
  const edge = (o: number, n = 9) => { const r2 = seed(12); const p = new Path2D(); const pts: Pt[] = []; const side = (a: Pt, b: Pt) => { for (let i = 0; i < n; i++) { const t = i / n; const j = (r2() - 0.5) * 7; pts.push([mix(a[0], b[0], t) + (a[0] === b[0] ? j : 0), mix(a[1], b[1], t) + (a[1] === b[1] ? j : 0)]) } }; const [w, h] = [hw + o, hh + o]; const q = 15; side([-w + q, -h], [w - q, -h]); side([w, -h + q], [w, h - q]); side([w - q, h], [-w + q, h]); side([-w, h - q], [-w, -h + q]); pts.forEach(([x, y], i) => (i ? p.lineTo(l.x + x, l.y + y) : p.moveTo(l.x + x, l.y + y))); p.closePath(); return p }
  for (let j = 0; j < 7; j++) (g.save(), g.translate(5, 9), (g.fillStyle = 'rgb(6 2 4 / 0.13)'), g.fill(edge(12 - j * 2.4)), g.restore())
  const s = g.createLinearGradient(l.x - hw, l.y - hh, l.x + hw, l.y + hh)
  if (lit) (s.addColorStop(0, '#a08d88'), s.addColorStop(1, '#6b5a58')); else (s.addColorStop(0, '#5b5057'), s.addColorStop(1, '#3b3339'))
  g.fillStyle = s; g.fill(edge(0))
  g.save(); g.clip(edge(0))
  for (let i = 0; i < 520; i++) { const x = l.x + (rnd() - 0.5) * hw * 2, y = l.y + (rnd() - 0.5) * hh * 2; g.fillStyle = rnd() < 0.5 ? 'rgb(255 244 240 / 0.09)' : 'rgb(12 6 10 / 0.2)'; g.beginPath(); g.ellipse(x, y, 0.6 + rnd() * 2.4, 0.5 + rnd() * 1.6, rnd() * 3, 0, 7); g.fill() }
  g.strokeStyle = 'rgb(255 240 232 / 0.22)'; g.lineWidth = 2.5; g.save(); g.translate(1.5, 1.8); g.stroke(edge(0)); g.restore()
  g.strokeStyle = 'rgb(10 4 8 / 0.5)'; g.lineWidth = 1.6
  for (const [a, b, u, v] of [[-1, -0.62, -0.86, -0.5], [1, 0.3, 0.9, 0.42], [0.42, 1, 0.36, 0.9]]) (g.beginPath(), g.moveTo(l.x + a * hw, l.y + b * hh), g.lineTo(l.x + mix(a, u, 0.5) * hw, l.y + (mix(b, v, 0.5) + 0.02) * hh), g.lineTo(l.x + u * hw, l.y + v * hh), g.stroke())
  g.restore()
  g.save(); g.translate(l.x, l.y); board(g, l, lit); g.restore()
  return c
}

/** The board itself: one great nail, tracks of chitin, wires of hair, and shells where the chips would be. */
function board(g: G, l: Lay, lit: boolean) {
  const rnd = seed(1959)
  const [w, h] = [l.bw / 2, l.bh / 2]
  const u = l.k * (l.tall ? 1.02 : 0.92)
  const plate = (o = 0) => { const p = new Path2D(); p.moveTo(-w + 38 - o, -h - o); p.bezierCurveTo(-w * 0.3, -h - 5 - o, w * 0.4, -h + 4 - o, w - 40 + o, -h - o); p.quadraticCurveTo(w + o, -h - o, w + o, -h + 40 - o); p.bezierCurveTo(w + 5 + o, -h * 0.2, w - 4 + o, h * 0.4, w + o, h - 48 + o); p.quadraticCurveTo(w - 2 + o, h + o, w - 50 + o, h + o); p.bezierCurveTo(w * 0.3, h + 5 + o, -w * 0.3, h - 4 + o, -w + 50 - o, h + o); p.quadraticCurveTo(-w - o, h + o, -w - o, h - 48 + o); p.bezierCurveTo(-w - 4 - o, h * 0.3, -w + 4 - o, -h * 0.3, -w - o, -h + 38 - o); p.quadraticCurveTo(-w - o, -h - o, -w + 38 - o, -h - o); p.closePath(); return p }
  g.save(); g.translate(4, 7); g.fillStyle = 'rgb(20 8 8 / 0.24)'; for (const o of [5, 2.5, 0]) g.fill(plate(o)); g.restore()
  g.fillStyle = lit ? '#b98a68' : '#a27c69'; g.save(); g.translate(1.5, 3.5); g.fill(plate()); g.restore()
  const f = g.createRadialGradient(-w * 0.2, -h * 0.2, 10, 0, 0, w * 1.35)
  f.addColorStop(0, lit ? '#ffe6d8' : '#f7ded2'); f.addColorStop(0.6, lit ? '#f3c6b2' : '#e3bfb2'); f.addColorStop(1, lit ? '#d3937e' : '#b28880')
  g.fillStyle = f; g.fill(plate())
  g.save(); g.clip(plate())
  // one great nail: faint ridges, the white half-moon it grows from, the free edge, and its shine
  for (let i = 0; i < w * 2; i += 11 + rnd() * 16) { g.strokeStyle = rnd() < 0.55 ? 'rgb(255 250 246 / 0.17)' : 'rgb(160 88 80 / 0.08)'; g.lineWidth = 3 + rnd() * 6; g.beginPath(); g.moveTo(-w + i, -h - 6); g.bezierCurveTo(-w + i + 7, -h * 0.3, -w + i + 7, h * 0.3, -w + i, h + 6); g.stroke() }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgb(255 249 243 / 0.13)'; g.beginPath(); g.ellipse(0, h * 1.1, w * (0.86 - i * 0.025), h * (0.72 - i * 0.03), 0, 0, 7); g.fill() }
  g.fillStyle = 'rgb(255 250 242 / 0.6)'; g.beginPath(); g.moveTo(-w - 9, -h - 9); g.lineTo(w + 9, -h - 9); g.lineTo(w + 9, -h + 15 * u); g.quadraticCurveTo(0, -h + 38 * u, -w - 9, -h + 15 * u); g.fill()
  g.strokeStyle = 'rgb(190 120 104 / 0.42)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-w - 9, -h + 15 * u); g.quadraticCurveTo(0, -h + 38 * u, w + 9, -h + 15 * u); g.stroke()
  for (const [q, a] of [[-0.34, 0.2], [-0.12, 0.13]]) { g.save(); g.translate(w * q, 0); g.rotate(0.2); const z = g.createLinearGradient(-w * 0.09, 0, w * 0.09, 0); z.addColorStop(0, 'rgb(255 255 252 / 0)'); z.addColorStop(0.5, `rgb(255 255 252 / ${a * 1.7})`); z.addColorStop(1, 'rgb(255 255 252 / 0)'); g.fillStyle = z; g.fillRect(-w * 0.09, -h * 1.3, w * 0.18, h * 2.6); g.restore() }
  g.restore()
  g.strokeStyle = 'rgb(255 250 244 / 0.7)'; g.lineWidth = 1.6; g.save(); g.scale((w - 3) / w, (h - 3) / h); g.stroke(plate()); g.restore()
  g.lineJoin = 'round'; g.lineCap = 'round'

  const line = (pts: Pt[], a: number) => {
    const d = new Path2D(); pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y)))
    g.save(); g.translate(0.8, 1.6); g.strokeStyle = 'rgb(90 40 28 / 0.28)'; g.lineWidth = a + 1.6; g.stroke(d); g.restore()
    g.strokeStyle = CHI; g.lineWidth = a; g.stroke(d); g.save(); g.translate(-a * 0.16, -a * 0.2); g.strokeStyle = 'rgb(246 200 158 / 0.62)'; g.lineWidth = a * 0.26; g.stroke(d); g.restore()
  }
  const pore = (x: number, y: number, r: number) => { g.fillStyle = CHI; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = DARK; g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); g.strokeStyle = 'rgb(255 220 186 / 0.6)'; g.lineWidth = 0.9; g.beginPath(); g.arc(x, y, r * 0.86, 2.6, 4.6); g.stroke() }
  // bundles of tracks: parallel, turning together at 45 degrees
  const run = (x: number, y: number, legs: [number, number, number][], n: number, gap: number, a: number) => { for (let i = 0; i < n; i++) { let [px, py] = [x + (legs[0][1] ? i * gap : 0), y + (legs[0][0] && !legs[0][1] ? i * gap : 0)]; const pts: Pt[] = [[px, py]]; for (const [dx, dy, m] of legs) { const q = Math.max(4, m + (dx && dy ? 0 : (legs.length > 1 ? (i - n / 2) * gap * 0.4 : 0))); px += dx * q; py += dy * q; pts.push([px, py]) } line(pts, a); pore(...pts[0], a * 1.25); pore(...pts[pts.length - 1], a * 1.25) } }
  const S = Math.min(w, h)
  run(-w * 0.9, -h * 0.62, [[1, 0, S * 0.34], [1, 1, S * 0.16], [0, 1, S * 0.3]], 4, 7 * u, 2.7 * u)
  run(w * 0.3, -h * 0.86, [[0, 1, S * 0.3], [-1, 1, S * 0.18], [0, 1, S * 0.2]], 5, 7 * u, 2.7 * u)
  run(-w * 0.86, h * 0.36, [[1, 0, S * 0.3], [1, -1, S * 0.2], [1, 0, S * 0.24]], 4, 7 * u, 2.7 * u)
  run(w * 0.12, h * 0.88, [[0, -1, S * 0.24], [1, -1, S * 0.2], [1, 0, S * 0.22]], 4, 7 * u, 2.7 * u)
  run(w * 0.88, -h * 0.3, [[-1, 0, S * 0.22], [-1, 1, S * 0.12], [-1, 0, S * 0.16]], 3, 7 * u, 2.7 * u)
  run(-w * 0.34, -h * 0.9, [[0, 1, S * 0.18], [1, 1, S * 0.14], [1, 0, S * 0.2]], 3, 7 * u, 2.7 * u)
  run(-w * 0.44, h * 0.92, [[0, -1, S * 0.14], [1, -1, S * 0.1], [0, -1, S * 0.12]], 3, 7 * u, 2.7 * u)

  // the chips are the backs of beetles, with slivers of nail for pins
  const shell = (x: number, y: number, a: number, b: number, turn: number, hue: number) => {
    g.save(); g.translate(x, y); g.rotate(turn)
    const n = Math.max(3, Math.round(b / (7 * u)))
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const yy = ((i + 0.5) / n - 0.5) * b * 1.5; g.fillStyle = '#8a5a42'; g.beginPath(); g.roundRect(s > 0 ? a * 0.86 : -a * 0.86 - 13 * u, yy - 1 * u, 13 * u, 4.6 * u, 2); g.fill(); g.fillStyle = '#fff1e0'; g.beginPath(); g.roundRect(s > 0 ? a * 0.86 : -a * 0.86 - 13 * u, yy - 2 * u, 13 * u, 4 * u, 2); g.fill() }
    g.fillStyle = 'rgb(60 20 14 / 0.4)'; g.beginPath(); g.ellipse(3, 5, a * 1.02, b * 1.02, 0, 0, 7); g.fill()
    const q = g.createRadialGradient(-a * 0.35, -b * 0.4, 2, 0, 0, b * 1.1)
    q.addColorStop(0, ['#b2603f', '#8c4638', '#a5713c'][hue]); q.addColorStop(0.5, ['#5e2618', '#4b1b1b', '#5a3517'][hue]); q.addColorStop(1, '#200b09')
    g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); g.fill()
    g.strokeStyle = 'rgb(14 4 4 / 0.8)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, -b * 0.6); g.lineTo(0, b * 0.98); g.moveTo(-a * 0.86, -b * 0.5); g.quadraticCurveTo(0, -b * 0.72, a * 0.86, -b * 0.5); g.stroke()
    g.strokeStyle = 'rgb(255 214 180 / 0.13)'; g.lineWidth = 1; for (let i = 1; i < 4; i++) for (const s of [-1, 1]) (g.beginPath(), g.ellipse(0, b * 0.1, a * (i / 4), b * 0.84, 0, s > 0 ? -1.2 : 1.94, s > 0 ? 1.2 : 4.34), g.stroke())
    g.strokeStyle = 'rgb(255 236 214 / 0.72)'; g.lineWidth = 2.6 * u; g.beginPath(); g.ellipse(-a * 0.42, -b * 0.12, a * 0.22, b * 0.4, 0.1, 2.5, 4.1); g.stroke()
    g.restore()
  }
  shell(w * 0.62, -h * 0.56, 30 * u, 42 * u, 0, 0)
  shell(-w * 0.66, -h * 0.1, 24 * u, 34 * u, Math.PI / 2, 1)
  shell(w * 0.7, h * 0.5, 22 * u, 30 * u, 0, 2)
  shell(-w * 0.64, h * 0.7, 18 * u, 26 * u, Math.PI / 2, 0)
  shell(-w * 0.12, -h * 0.72, 15 * u, 21 * u, Math.PI / 2, 2)
  // hair, in locks, from one thing to another
  for (const [a, b, c, d, q, z] of [[-0.52, -0.1, 0.5, -0.4, -0.16, 9], [0.62, -0.24, 0.66, 0.24, 0.94, 7], [-0.5, 0.72, 0.5, 0.6, 0.9, 8], [-0.02, -0.7, 0.36, -0.62, -0.96, 6]]) for (let i = 0; i < z; i++) { const o = (i - z / 2) * 2.1 * u; g.strokeStyle = i % 3 ? 'rgb(52 24 18 / 0.72)' : 'rgb(120 70 48 / 0.8)'; g.lineWidth = 0.9; const vert = Math.abs(a - c) < 0.2; g.beginPath(); g.moveTo(a * w + (vert ? o * 0.4 : 0), b * h + (vert ? 0 : o * 0.4)); g.quadraticCurveTo(vert ? q * w + o : ((a + c) / 2) * w + o, vert ? ((b + d) / 2) * h : q * h * 0.5 + o * 1.6, c * w + (vert ? o * 0.4 : 0), d * h + (vert ? 0 : o * 0.4)); g.stroke() }
  // the row of contacts along the bottom: nails, side by side
  const n = Math.floor((w * 1.1) / (15 * u))
  for (let i = 0; i < n; i++) { const x = -w * 0.55 + (i + 0.5) * ((w * 1.1) / n), y = h - 4, a = (w * 1.1) / n * 0.4; g.fillStyle = 'rgb(70 28 20 / 0.55)'; g.beginPath(); g.roundRect(x - a - 1, y - 21 * u, a * 2 + 2, 25 * u, a); g.fill(); g.fillStyle = i % 4 === 2 ? '#e0b494' : '#fff0df'; g.beginPath(); g.roundRect(x - a, y - 19 * u, a * 2, 22 * u, a); g.fill(); g.fillStyle = 'rgb(255 255 250 / 0.8)'; g.beginPath(); g.ellipse(x, y - 1, a * 0.8, 6 * u, 0, Math.PI, 0); g.fill() }
}

/** The heating coil along the top of the stone. */
export function coil(g: G, l: Lay, on: number, more = 0) {
  const y = l.y - l.bh / 2 - l.m - (l.tall ? 10 : 24), w = l.bw * 0.46
  const d = new Path2D()
  const n = Math.round((w * 2) / 13)
  d.moveTo(l.x - w, y)
  for (let i = 0; i < n; i++) d.quadraticCurveTo(l.x - w + (i + 0.5) * ((w * 2) / n), y + (i % 2 ? 11 : -11), l.x - w + (i + 1) * ((w * 2) / n), y)
  g.save(); g.lineCap = 'round'; g.lineWidth = 4.5; g.strokeStyle = '#100a0c'; g.save(); g.translate(1, 3); g.stroke(d); g.restore()
  g.strokeStyle = '#4b4145'; g.stroke(d)
  if (on > 0) {
    const f = g.createRadialGradient(l.x, y, 4, l.x, y, w * 1.15); f.addColorStop(0, `rgb(255 138 62 / ${0.5 * on + 0.3 * more})`); f.addColorStop(1, 'rgb(255 120 50 / 0)')
    g.save(); g.translate(l.x, y); g.scale(1, 0.34); g.translate(-l.x, -y); g.fillStyle = f; g.fillRect(l.x - w * 1.2, y - w * 1.2, w * 2.4, w * 2.4); g.restore()
    g.globalAlpha = on; g.strokeStyle = '#ff7a2f'; g.lineWidth = 5; g.stroke(d); g.strokeStyle = '#ffdcae'; g.lineWidth = 1.8; g.stroke(d)
  }
  g.restore()
}

// ------------------------------------------------------------------ what grows
export interface Arm { p: Pt[]; w: number }
/** The first shape is always the same: a brittle star, all thin arms. */
export function arms(l: Lay): Arm[] {
  const rnd = seed(8)
  const hw = l.bw / 2 + l.m * 0.8, hh = l.bh / 2 + l.m * 0.8
  return Array.from({ length: 13 }, (_, i) => {
    const a = (i / 13) * 6.283 + 0.24
    const c = Math.cos(a), s = Math.sin(a)
    const q = Math.min(hw / Math.abs(c || 1e-6), hh / Math.abs(s || 1e-6))
    let x = l.x + c * q, y = l.y + s * q, d = a, bend = (rnd() - 0.5) * 0.1
    const p: Pt[] = [[x, y]]
    const step = 11 * Math.max(0.8, l.k)
    for (let j = 0; j < 46; j++) {
      bend = lim(bend + (rnd() - 0.5) * 0.13, -0.2, 0.2)
      d += bend
      x += Math.cos(d) * step; y += Math.sin(d) * step
      if (y < l.top - 14) break
      p.push([x, y])
    }
    return { p, w: (6.4 + rnd() * 2.6) * Math.max(0.72, l.k) }
  })
}
/** `n`: how far they have come, 0 to 1. `ash`: how much of it is already dust. */
export function drawArms(g: G, all: Arm[], n: number, ash: number, sway: number) {
  if (ash >= 1) return
  g.save(); g.globalAlpha = 1 - ash; g.lineCap = 'round'; g.lineJoin = 'round'
  all.forEach((a, i) => {
    const end = Math.min(a.p.length - 1, n * 46 * (0.62 + ((i * 7) % 5) * 0.095))
    if (end < 0.4) return
    const pt = (j: number): Pt => { const k = Math.min(a.p.length - 1, Math.floor(j)), m = Math.min(a.p.length - 1, k + 1), t = j - k; const o = sway * Math.sin(j * 0.4 + i) * (j / 14); return [mix(a.p[k][0], a.p[m][0], t) + o, mix(a.p[k][1], a.p[m][1], t) + o] }
    const w = (j: number) => a.w * (0.24 + 0.76 * (1 - j / Math.max(3, end)))
    const c = ash > 0 ? '#8d8078' : CHI
    for (const [col, more, off] of [[DARK, 2.4, 0], [c, 0, 0], [GLOSS, -100, -0.2]] as const) {
      g.strokeStyle = col
      for (let j = 0; j < end; j++) {
        const e = Math.min(end, j + 1), [x, y] = pt(j), [u, v] = pt(e), q = w(j)
        g.lineWidth = more < 0 ? q * 0.2 : q + more
        g.beginPath(); g.moveTo(x + off * q, y + off * q); g.lineTo(u + off * q, v + off * q); g.stroke()
        if (!more && j % 2 && j < end - 1) { const an = Math.atan2(v - y, u - x); g.lineWidth = 1.2; for (const s of [-1, 1]) (g.beginPath(), g.moveTo(x, y), g.lineTo(x + Math.cos(an + s * 1.05) * (q * 0.5 + 6), y + Math.sin(an + s * 1.05) * (q * 0.5 + 6)), g.stroke()) }
      }
    }
  })
  g.restore()
}
/** Things near the end of an arm turn into board. */
export function drawThings(g: G, o: Obj[], n: number, lit: number) { o.forEach((q, i) => thing(g, q, ease(lim((n - 0.1 - i * 0.07) / 0.14)), lit)) }

/** Short branches inside the board. They lean towards whatever it is reading. */
export interface Feeler { x: number; y: number; tx: number; ty: number; len: number; w: number; bow: number }
export function feelers(l: Lay): Feeler[] {
  const rnd = seed(21)
  return Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * 6.283
    const x = l.x + Math.cos(a) * l.bw * 0.46 * (0.9 + rnd() * 0.12), y = l.y + Math.sin(a) * l.bh * 0.46 * (0.9 + rnd() * 0.12)
    return { x, y, tx: x, ty: y, len: 0, w: (3.6 + rnd() * 2) * Math.max(0.8, l.k), bow: (rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.4) }
  })
}
export function drawFeelers(g: G, all: Feeler[], stone: number, ash: number) {
  if (ash >= 1) return
  g.save(); g.globalAlpha = 1 - ash; g.lineCap = 'round'
  for (const f of all) {
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1
    if (f.len < 3) continue
    const e: Pt = [f.x + (dx / d) * f.len, f.y + (dy / d) * f.len]
    const m: Pt = [(f.x + e[0]) / 2 - (dy / d) * f.len * f.bow * 0.5, (f.y + e[1]) / 2 + (dx / d) * f.len * f.bow * 0.5]
    const N = 9
    const at = (t: number): Pt => { const q = 1 - t; return [q * q * f.x + 2 * q * t * m[0] + t * t * e[0], q * q * f.y + 2 * q * t * m[1] + t * t * e[1]] }
    for (const [c, more, o] of [[stone > 0.5 ? '#3f383c' : DARK, 2, 0], [stone > 0.5 ? '#9d9297' : '#8d4d2f', 0, 0], [stone > 0.5 ? '#d9d2d6' : GLOSS, -50, -0.22]] as const) {
      g.strokeStyle = c
      for (let j = 0; j < N; j++) { const [x, y] = at(j / N), [u, v] = at((j + 1) / N), w = f.w * (1 - (j / N) * 0.72); g.lineWidth = more < 0 ? w * 0.26 : w + more; g.beginPath(); g.moveTo(x + o * w, y + o * w); g.lineTo(u + o * w, v + o * w); g.stroke() }
    }
    // a split tip, like the end of a hair
    const [px, py] = at(0.9), an = Math.atan2(e[1] - py, e[0] - px)
    g.strokeStyle = stone > 0.5 ? '#9d9297' : '#8d4d2f'; g.lineWidth = 1.3
    for (const s of [-0.5, 0.5]) (g.beginPath(), g.moveTo(e[0], e[1]), g.lineTo(e[0] + Math.cos(an + s) * 7, e[1] + Math.sin(an + s) * 7), g.stroke())
  }
  g.restore()
}
/** The thread between a finger and its copy. `pull`: 0 at rest, 1 about to break. */
export function thread(g: G, a: Pt, b: Pt, pull: number, t: number) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const sag = (1 - pull) * Math.min(26, d * 0.16) + Math.sin(t * 38) * pull * 1.4
  const c: Pt = [(a[0] + b[0]) / 2 + sag * 0.4, (a[1] + b[1]) / 2 + sag]
  g.save(); g.lineCap = 'round'
  for (const [col, w] of [[`rgb(47 19 13 / ${mix(0.85, 0.5, pull)})`, mix(4.2, 2, pull)], [pull > 0.4 ? '#fffaf2' : '#c17a4e', mix(2.2, 1, pull)]] as const) (g.strokeStyle = col), (g.lineWidth = w), g.beginPath(), g.moveTo(...a), g.quadraticCurveTo(...c, ...b), g.stroke()
  g.restore()
}

// ------------------------------------------------------------------ the fly
/** `up`: height above the board, for the size and the shadow. `rub`: it stands and rubs its front legs. */
export function fly(g: G, x: number, y: number, z: number, turn: number, up: number, t: number, al: number, calm: boolean) {
  if (al <= 0) return
  g.save(); g.globalAlpha = al
  if (up > 0.01) { g.fillStyle = `rgb(30 8 6 / ${mix(0.5, 0.2, lim(up))})`; g.beginPath(); g.ellipse(x + up * 14, y + up * 30, z * mix(8, 5, up), z * mix(6, 3.5, up), 0, 0, 7); g.fill() }
  g.translate(x, y); g.rotate(turn); const s = z * (1 + up * 0.28); g.scale(s, s); g.lineCap = 'round'
  g.strokeStyle = '#120709'; g.lineWidth = 1.1
  const rub = !calm && up < 0.05 ? Math.sin(t * 9) * 1.2 : 0
  for (const s2 of [-1, 1]) for (const [a, b, c, d] of [[-3, 4, -8 + rub, 7], [0, 4.5, 1, 10], [3, 4, 9, 9]]) (g.beginPath(), g.moveTo(a, b * s2 * 0.6), g.lineTo((a + c) / 2, d * 0.75 * s2), g.lineTo(c, d * s2 * (c < -5 ? 0.6 : 1)), g.stroke())
  g.fillStyle = '#23161b'; g.beginPath(); g.ellipse(5.5, 0, 6, 4.2, 0, 0, 7); g.fill()
  g.strokeStyle = '#5a4550'; g.lineWidth = 0.8; for (const q of [3, 6, 9]) (g.beginPath(), g.moveTo(q, -3.2), g.quadraticCurveTo(q + 1, 0, q, 3.2), g.stroke())
  g.fillStyle = '#33232a'; g.beginPath(); g.ellipse(-1.5, 0, 4.6, 4.3, 0, 0, 7); g.fill()
  g.fillStyle = '#2a1a1e'; g.beginPath(); g.ellipse(-7, 0, 2.6, 3.4, 0, 0, 7); g.fill()
  g.fillStyle = '#a5432f'; for (const s2 of [-1, 1]) (g.beginPath(), g.ellipse(-7.4, 2.5 * s2, 2, 1.7, 0.3 * s2, 0, 7), g.fill())
  const open = up > 0.05 ? (calm ? 0.75 : 0.62 + 0.2 * Math.sin(t * 60)) : 0.24
  for (const s2 of [-1, 1]) (g.save(), g.translate(-1, 2 * s2), g.rotate(open * s2), (g.fillStyle = 'rgb(236 226 236 / 0.42)'), (g.strokeStyle = 'rgb(255 248 250 / 0.6)'), (g.lineWidth = 0.5), g.beginPath(), g.ellipse(8, 0, 9, 3.3, 0, 0, 7), g.fill(), g.stroke(), g.beginPath(), g.moveTo(0, 0), g.lineTo(15, 0.6 * s2), g.moveTo(2, 0), g.lineTo(13, 2 * s2), g.stroke(), g.restore())
  g.restore()
}

// ------------------------------------------------------------------ the dust
export interface Print { fly: number; path: Pt[] }
/** A layer of dust over w × h with a hand left out of it at x, y. `path`: where the palm slid, from there, in hands. */
export function dust(g: G, w: number, h: number, x: number, y: number, k: number, turn: number, pr: Print, tone: [string, string], R: number, mid: Pt = [x, y]) {
  const rnd = seed(4242)
  const [c, q] = sheet(g.canvas.width, g.canvas.height)
  q.setTransform(g.getTransform())
  { const f = q.createRadialGradient(...mid, 0, ...mid, R); f.addColorStop(0, tone[0]); f.addColorStop(0.46, tone[0]); f.addColorStop(0.72, `${tone[0]}bb`); f.addColorStop(0.88, `${tone[0]}44`); f.addColorStop(1, `${tone[0]}00`); q.fillStyle = f; q.fillRect(0, 0, w, h) }
  const grain = Math.min(9000, (w * h) / 60)
  for (let i = 0; i < grain; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * R * 0.97, px = mid[0] + Math.cos(a) * d, py = mid[1] + Math.sin(a) * d; q.globalAlpha = 0.18 + rnd() * 0.5; q.fillStyle = i % 3 ? tone[1] : i % 2 ? '#fffaf4' : '#8c7f79'; q.fillRect(px, py, 0.7 + rnd() * 1.5, 0.7 + rnd() * 1.3) }
  q.globalAlpha = 1
  // paler where the fingers pushed it aside
  q.save(); q.translate(x, y); q.rotate(turn); q.scale(k, k)
  q.globalAlpha = 0.085; for (let m = 13; m > 2; m--) flat(q, '#fffaf2', m)
  q.globalAlpha = 0.16; for (const m of [2.6, 1.8, 1]) flat(q, '#2a0f0c', m)
  q.restore(); q.globalAlpha = 1
  q.globalCompositeOperation = 'destination-out'
  // streaks where the palm slid
  q.lineCap = 'round'; q.lineJoin = 'round'
  const way = pr.path.slice(-12)
  if (way.length > 1) for (const [o, m] of [[-26, 7], [-9, 9], [9, 9], [25, 7]]) { q.globalAlpha = 0.12; q.strokeStyle = '#000'; for (const s of [1, 0.55]) { q.lineWidth = m * k * s; q.beginPath(); way.forEach(([a, b], i) => { const u = x + (a + o * Math.cos(turn) / 100) * 100 * k, v = y + (b + o * Math.sin(turn) / 100) * 100 * k; i ? q.lineTo(u, v) : q.moveTo(u, v) }); q.stroke() } }
  q.save(); q.translate(x, y); q.rotate(turn); q.scale(k, k)
  q.globalAlpha = 0.3; for (const m of [0.6, -0.4]) flat(q, '#000', m)
  q.globalAlpha = 1; flat(q, '#000', -1.4)
  q.globalCompositeOperation = 'source-over'
  // the little dust that went back in: creases of a hand, or a wing
  q.globalAlpha = 0.5; q.strokeStyle = tone[0]; q.lineWidth = 1.3; q.lineCap = 'round'
  for (const d of ['M-31 6Q-8 0 4 -18', 'M-32 14Q0 12 30 -6', 'M-22 60Q-14 20 -32 12']) q.stroke(new Path2D(d))
  q.globalAlpha = 0.95
  flyMarks(q, pr.fly, tone[0], 2.1)
  q.restore()
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore()
}
