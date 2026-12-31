// SCP-033: how the room is drawn. An old school room, seen by whoever sits at the table: green wall, window light, walnut,
// and one thing that is perfectly straight, which is the edge of the page itself.
import { mix } from '../../views/tapes/kit'
import { rnd, type Pt } from './sheet'
import { DADO, type G, INK, type Plan, PLUM, type Rect, WALL } from './plan'
import { line, poly, signs, stamp } from './signs'
export { type G, INK, PAGE, plan, type Plan, type Rect } from './plan'
export { KINDS, signs, stamp } from './signs'
export { paint, type Painted, ripping, tool } from './paper'
export { coal, frameOf, homes, keepIn, margin, morph, scale, widen } from './edge'

// ---------------------------------------------------------------- the room that does not move
export function back(P: Plan, dpr: number): HTMLCanvasElement {
  const { W, H, f, ty, tall } = P
  const c = document.createElement('canvas')
  c.width = W * dpr
  c.height = H * dpr
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  const b = f.y + f.h
  const wall = ty - f.y
  g.fillStyle = WALL
  g.fillRect(0, 0, W, H)
  // plaster, brushed on by hand
  for (let i = 0; i < 90; i++) {
    g.fillStyle = i % 2 ? 'rgb(222 231 200 / 0.2)' : 'rgb(126 146 104 / 0.13)'
    g.save()
    g.translate(f.x + rnd(i) * f.w, f.y + rnd(i + 99) * wall)
    g.rotate((rnd(i + 40) - 0.5) * 0.7)
    g.fillRect(-60, -7, 60 + rnd(i + 7) * 130, 7 + rnd(i + 3) * 15)
    g.restore()
  }
  const da = ty - (P.tall ? (ty - P.say.y - P.say.h) * 0.42 : wall * 0.36)
  poly(g, [[0, da + 5], [W, da - 7], [W, ty + 9], [0, ty + 9]])
  g.fillStyle = DADO
  g.fill()
  line(g, '#5d7553', 4, 0, da + 5, W, da - 7)
  // window light: one leaning shape across wall and table
  const sun = (a: number) => {
    const x = f.x + f.w * (tall ? 0.3 : 0.34)
    const w = f.w * (tall ? 0.24 : 0.15)
    for (const k of [0, 1]) {
      poly(g, [[x + k * w * 1.12, f.y - 10], [x + w + k * w * 1.12, f.y - 10], [x + w * 0.62 + k * w * 1.2 - f.h * 0.3, b + 10], [x - w * 0.55 + k * w * 1.2 - f.h * 0.3, b + 10]])
      g.fillStyle = `rgb(255 238 176 / ${a})`
      g.fill()
    }
  }
  sun(0.36)
  // the table: walnut boards that were never cut straight
  g.fillStyle = '#6d3526'
  poly(g, [[0, ty + 3], [W, ty - 3], [W, H], [0, H]])
  g.fill()
  const rows = Math.max(4, Math.round((b - ty) / 92))
  for (let i = 0; i < rows; i++) {
    const y0 = ty + ((b - ty) * i) / rows
    const y1 = ty + ((b - ty) * (i + 1)) / rows
    const s = (k: number) => (rnd(i * 5 + k) - 0.5) * 16
    poly(g, [[0, y0 + (i ? s(1) : 3)], [W, y0 + (i ? s(2) : -3)], [W, y1 + 20], [0, y1 + 20]])
    g.fillStyle = ['#6d3526', '#78402d', '#643022', '#733a29'][i % 4]
    g.fill()
    if (i) line(g, '#431c13', 2.5, 0, y0 + s(1), W, y0 + s(2))
    for (let j = 0; j < 9; j++) {
      const x = rnd(i * 13 + j) * W
      const y = mix(y0 + 12, y1 - 6, rnd(i * 7 + j + 3))
      const l = 80 + rnd(j + i) * 260
      g.strokeStyle = j % 3 ? 'rgb(58 22 14 / 0.3)' : 'rgb(176 104 72 / 0.32)'
      g.lineWidth = 1 + rnd(j) * 1.6
      g.beginPath()
      g.moveTo(x, y)
      g.bezierCurveTo(x + l * 0.3, y + (rnd(j + 1) - 0.5) * 12, x + l * 0.6, y + (rnd(j + 2) - 0.5) * 12, x + l, y + (rnd(j + 5) - 0.5) * 8)
      g.stroke()
    }
  }
  line(g, '#9a5a3f', 5, 0, ty + 5, W, ty - 1)
  line(g, '#3b170f', 2, 0, ty + 9, W, ty + 3)
  g.save()
  poly(g, [[0, ty + 3], [W, ty - 3], [W, H], [0, H]])
  g.clip()
  sun(0.2)
  g.restore()
  // the board
  const B = P.board
  const m = tall ? 5 : 10
  g.lineJoin = 'round'
  poly(g, [[B[0][0] - m, B[0][1] - m], [B[1][0] + m, B[1][1] - m * 1.2], [B[2][0] + m * 1.1, B[2][1] + m], [B[3][0] - m, B[3][1] + m]])
  g.fillStyle = '#8c5a34'
  g.fill()
  g.strokeStyle = '#4a2814'
  g.lineWidth = 2
  g.stroke()
  // the vault: a key, no dial, and a leaf where other vaults have a number
  const V = P.vault
  g.save()
  g.translate(V.x, V.y)
  g.scale(V.u, V.u)
  g.rotate(-0.02)
  poly(g, [[-66, -58], [64, -63], [68, 60], [-63, 64]])
  g.fillStyle = '#47606a'
  g.fill()
  g.strokeStyle = '#1d2c33'
  g.lineWidth = 4
  g.stroke()
  poly(g, [[-50, -43], [48, -47], [51, 45], [-48, 48]])
  g.fillStyle = '#5f7b86'
  g.fill()
  g.lineWidth = 3
  g.stroke()
  g.fillStyle = '#1d2c33'
  g.beginPath()
  g.arc(31, -2, 7, 0, 7)
  g.fill()
  g.fillRect(28, 0, 6, 19)
  g.fillStyle = '#e6d9a8'
  g.beginPath()
  g.moveTo(-14, 26)
  g.bezierCurveTo(-46, 8, -34, -26, -8, -32)
  g.bezierCurveTo(10, -10, 8, 16, -14, 26)
  g.fill()
  line(g, '#5f7b86', 3, -10, -22, -13, 24)
  line(g, '#5f7b86', 2, -12, 6, -24, -4)
  line(g, '#5f7b86', 2, -12, 10, 0, 0)
  g.restore()
  if (P.clock) {
    const { x, y, r: R } = P.clock
    g.save()
    g.translate(x, y)
    g.rotate(0.05)
    g.fillStyle = '#8c5a34'
    g.beginPath()
    g.ellipse(0, 0, R * 1.14, R * 1.06, 0.3, 0, 7)
    g.fill()
    g.strokeStyle = '#4a2814'
    g.lineWidth = 2
    g.stroke()
    g.fillStyle = '#f7efd8'
    g.beginPath()
    g.ellipse(0, 0, R * 0.9, R * 0.85, 0.3, 0, 7)
    g.fill()
    g.restore()
  }
  // the stove and its pipe
  const S = P.stove
  g.save()
  g.translate(S.x, S.y)
  g.scale(S.u, S.u)
  g.fillStyle = '#2b2524'
  const pipe = tall ? -210 : -262
  poly(g, [[-13, pipe], [15, pipe], [17, -150], [-16, -150]])
  g.fill()
  line(g, '#4c4341', 4, -6, pipe, -8, -152)
  g.beginPath()
  g.moveTo(-52, -150)
  g.lineTo(55, -154)
  g.bezierCurveTo(78, -100, 74, -40, 56, -8)
  g.lineTo(-54, -5)
  g.bezierCurveTo(-76, -40, -76, -104, -52, -150)
  g.fill()
  g.strokeStyle = '#120d0c'
  g.lineWidth = 3
  g.stroke()
  poly(g, [[-62, -160], [64, -165], [62, -148], [-60, -144]])
  g.fillStyle = '#443b39'
  g.fill()
  g.stroke()
  line(g, '#4c4341', 4, -58, -110, -60, -50)
  g.restore()
  return c
}

// ---------------------------------------------------------------- what moves
/** The fire in the stove. `k`: how high it is. */
export function fire(g: G, P: Plan, t: number, k: number, calm: boolean) {
  const S = P.stove
  g.save()
  g.translate(S.x, S.y)
  g.scale(S.u, S.u)
  const q = g.createRadialGradient(0, -66, 8, 0, -66, 150 + k * 60)
  q.addColorStop(0, `rgb(255 150 50 / ${0.34 + k * 0.22})`)
  q.addColorStop(1, 'rgb(255 150 50 / 0)')
  g.fillStyle = q
  g.fillRect(-230, -290, 460, 450)
  g.beginPath()
  g.moveTo(-34, -34)
  g.lineTo(-33, -72)
  g.bezierCurveTo(-28, -112, 30, -114, 35, -74)
  g.lineTo(37, -36)
  g.closePath()
  g.fillStyle = '#5a1a0a'
  g.fill()
  g.save()
  g.clip()
  for (const [w, h, c, o] of [[34, 62, '#e2531c', 0], [23, 44, '#ff9a2e', 1.7], [12, 26, '#ffe08a', 3.1]] as const) {
    for (const z of [-1, 0, 1]) {
      const s = calm ? 0.94 : 0.86 + 0.14 * Math.sin(t * 2.6 + o + z * 2)
      const x = z * w * 0.72
      g.fillStyle = c
      g.beginPath()
      g.moveTo(x - w * 0.6, -32)
      g.quadraticCurveTo(x - w * 0.5, -32 - h * 0.6 * s, x + (calm ? 0 : Math.sin(t * 1.9 + z + o) * 4), -32 - h * s * (1 + k * 0.4) * (z ? 0.72 : 1))
      g.quadraticCurveTo(x + w * 0.5, -32 - h * 0.6 * s, x + w * 0.6, -32)
      g.fill()
    }
  }
  g.restore()
  g.strokeStyle = '#120d0c'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(-34, -34)
  g.lineTo(-33, -72)
  g.bezierCurveTo(-28, -112, 30, -114, 35, -74)
  g.lineTo(37, -36)
  g.closePath()
  g.stroke()
  g.restore()
}
/** Sand without a scale: how much is left, and nothing else. */
export function glass(g: G, P: Plan, left: number, t: number, calm: boolean) {
  const { x, y, u } = P.glass
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.rotate(0.03)
  g.fillStyle = 'rgb(24 8 4 / 0.32)'
  g.beginPath()
  g.ellipse(9, 3, 42, 8, 0, 0, 7)
  g.fill()
  const half = (d: number) => {
    g.beginPath()
    g.moveTo(-26, d * 56)
    g.bezierCurveTo(-28, d * 26, -4, d * 10, -3, 0)
    g.lineTo(3, 0)
    g.bezierCurveTo(4, d * 10, 28, d * 26, 26, d * 56)
    g.closePath()
  }
  g.translate(0, -62)
  for (const d of [-1, 1]) {
    half(d)
    g.fillStyle = 'rgb(226 240 232 / 0.62)'
    g.fill()
    g.save()
    g.clip()
    g.fillStyle = '#d9a445'
    if (d < 0) g.fillRect(-30, -50 * left, 60, 60)
    else {
      g.beginPath()
      g.moveTo(-30, 60)
      g.lineTo(-30, 56 - (1 - left) * 24)
      g.quadraticCurveTo(0, 50 - (1 - left) * 52, 30, 56 - (1 - left) * 24)
      g.lineTo(30, 60)
      g.fill()
      if (left > 0.01) { g.globalAlpha = calm ? 0.7 : 0.6 + 0.2 * Math.sin(t * 5); g.fillRect(-1.2, 0, 2.4, 54) }
    }
    g.restore()
    half(d)
    g.strokeStyle = 'rgb(60 80 76 / 0.75)'
    g.lineWidth = 2
    g.stroke()
  }
  g.fillStyle = '#8c5a34'
  g.strokeStyle = '#4a2814'
  for (const p of [[[-36, -66], [35, -69], [36, -57], [-35, -55]], [[-37, 55], [37, 57], [38, 69], [-36, 67]]] as Pt[][]) { poly(g, p); g.fill(); g.stroke() }
  line(g, '#8c5a34', 4.5, -32, -56, -33, 57)
  line(g, '#8c5a34', 4.5, 32, -58, 33, 57)
  g.restore()
}

export interface Sign { x: number; y: number; vx: number; vy: number; hx: number; hy: number; n: number; r: number; s: number; on: number; z: number }
/** The field on the board. It is seen from the side, and it is never the same field twice. */
export function chalk(g: G, P: Plan, list: Sign[], t: number, a: number, calm: boolean) {
  const [p, q, r, s] = P.board
  poly(g, P.board)
  g.fillStyle = '#26352f'
  g.fill()
  g.save()
  g.clip()
  g.fillStyle = 'rgb(220 236 220 / 0.07)'
  for (let i = 0; i < 7; i++) g.fillRect(mix(p[0], q[0], rnd(i)), mix(p[1], s[1], rnd(i + 9)), 70, 9)
  if (a > 0.01) {
    const art = signs('#f4f2e2', 2)
    const z = (q[0] - p[0]) * 0.135
    for (const o of list) {
      const w = calm ? 0 : t
      const u = 0.5 + (o.hx - 0.5) * 0.86 + Math.sin(w * 0.5 + o.z * 9) * 0.02
      const v = 0.5 + (o.hy - 0.5) * 0.84 + Math.cos(w * 0.4 + o.z * 7) * 0.03
      const x = mix(mix(p[0], q[0], u), mix(s[0], r[0], u), v)
      const y = mix(mix(p[1], s[1], v), mix(q[1], r[1], v), u)
      for (const [d, k] of [[-3.5, 0.24], [3, 0.24], [0, 0.6]]) stamp(g, art, o.n, x + d, y + d * 0.3, z * o.s, o.r * 0.5, k * a * o.on)
    }
  }
  g.restore()
}

export interface Her { face: number; talk: number; look: [number, number]; write: number }
/** The assistant. With her back turned she writes; when she turns round, it is because of us. */
export function her(g: G, P: Plan, h: Her, t: number, calm: boolean) {
  const { x, u } = P.me
  const y = P.ty + 2
  const m = calm ? 0 : t
  const br = Math.sin(m * 1.3) * 1.2
  const f = h.face > 0.5
  g.save()
  g.translate(x, y)
  g.scale(u * (1 - 0.14 * Math.sin(Math.min(1, h.face) * Math.PI)), u)
  g.lineJoin = g.lineCap = 'round'
  g.strokeStyle = INK
  const skin = '#b0714f'
  const shade = '#935a3e'
  const hair = '#33231f'
  // the arm at the board
  if (h.face < 0.5) {
    const w = calm ? 0 : Math.sin(t * 5.2) * 5 * h.write
    const v = calm ? 0 : Math.sin(t * 2.1) * 9 * h.write
    g.lineWidth = 30
    g.strokeStyle = INK
    g.beginPath(); g.moveTo(-44, -58); g.quadraticCurveTo(-96, -54, -92 + w, -104 + v); g.stroke()
    g.lineWidth = 25
    g.strokeStyle = '#8f3a58'
    g.beginPath(); g.moveTo(-44, -58); g.quadraticCurveTo(-96, -54, -92 + w, -104 + v); g.stroke()
    g.fillStyle = skin
    g.strokeStyle = INK
    g.lineWidth = 2.5
    g.beginPath(); g.ellipse(-93 + w, -121 + v, 10, 13, 0.2, 0, 7); g.fill(); g.stroke()
    line(g, '#fbf8ea', 5, -98 + w, -132 + v, -106 + w, -146 + v)
    g.strokeStyle = INK
    g.lineWidth = 2.5
  } else g.lineWidth = 2.5
  // cardigan
  g.beginPath()
  g.moveTo(-72, 4)
  g.bezierCurveTo(-74, -50, -62, -78 + br, -24, -88 + br)
  g.lineTo(24, -88 + br)
  g.bezierCurveTo(62, -78 + br, 74, -50, 72, 4)
  g.closePath()
  g.fillStyle = PLUM
  g.fill()
  g.stroke()
  g.save()
  g.clip()
  g.fillStyle = 'rgb(255 214 190 / 0.16)'
  g.fillRect(-80, -90, 44, 100)
  if (f) {
    poly(g, [[-20, -90 + br], [20, -90 + br], [3, -26], [-3, -26]])
    g.fillStyle = '#f4ead2'
    g.fill()
    g.stroke()
    line(g, INK, 2, 0, -26, 1, 6)
    for (const k of [-16, -1]) { g.fillStyle = '#e9b64a'; g.beginPath(); g.arc(8, k, 3.4, 0, 7); g.fill() }
  } else line(g, 'rgb(42 29 24 / 0.5)', 2, 0, -74, 1, 4)
  g.restore()
  // neck
  poly(g, [[-13, -84 + br], [13, -84 + br], [11, -108 + br], [-11, -108 + br]])
  g.fillStyle = shade
  g.fill()
  // the bun, with the chalk she always loses in it
  const hy = -134 + br * 1.3
  line(g, INK, 9, -23, hy - 34, 24, hy - 53)
  line(g, '#fbf8ea', 5.5, -23, hy - 34, 24, hy - 53)
  g.strokeStyle = INK
  g.lineWidth = 2.5
  g.fillStyle = hair
  g.beginPath(); g.ellipse(1, hy - 43, 17, 14, 0.1, 0, 7); g.fill(); g.stroke()
  g.beginPath(); g.ellipse(-30, hy + 5, 5.5, 9, 0, 0, 7); g.fillStyle = skin; g.fill(); g.stroke()
  g.beginPath(); g.ellipse(30, hy + 5, 5.5, 9, 0, 0, 7); g.fill(); g.stroke()
  if (!f) {
    g.beginPath(); g.ellipse(0, hy, 31, 37, 0, 0, 7); g.fillStyle = hair; g.fill(); g.stroke()
    for (const k of [-15, -5, 6, 16]) { g.strokeStyle = k === 6 ? '#b9ada2' : 'rgb(120 92 80 / 0.7)'; g.lineWidth = k === 6 ? 3 : 1.8; g.beginPath(); g.moveTo(k * 1.4, hy + 29 - Math.abs(k) * 0.5); g.quadraticCurveTo(k * 1.7, hy - 8, k * 0.3, hy - 33); g.stroke() }
  } else {
    g.beginPath()
    g.moveTo(-29, hy - 8)
    g.bezierCurveTo(-31, hy + 26, -14, hy + 39, 0, hy + 39)
    g.bezierCurveTo(14, hy + 39, 31, hy + 26, 29, hy - 8)
    g.bezierCurveTo(26, hy - 42, -26, hy - 42, -29, hy - 8)
    g.fillStyle = skin
    g.fill()
    g.stroke()
    g.fillStyle = 'rgb(214 120 88 / 0.4)'
    for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 18, hy + 15, 7, 4.5, 0, 0, 7); g.fill() }
    // hair parted to one side
    g.beginPath()
    g.moveTo(-32, hy + 2)
    g.bezierCurveTo(-37, hy - 48, 37, hy - 48, 32, hy + 2)
    g.bezierCurveTo(29, hy - 14, 18, hy - 22, -8, hy - 25)
    g.bezierCurveTo(-22, hy - 22, -28, hy - 12, -32, hy + 2)
    g.fillStyle = hair
    g.fill()
    g.stroke()
    g.strokeStyle = '#b9ada2'
    g.lineWidth = 3
    g.beginPath(); g.moveTo(-7, hy - 27); g.quadraticCurveTo(14, hy - 30, 25, hy - 13); g.stroke()
    const [lx, ly] = h.look
    const bl = !calm && Math.sin(t * 0.9) > 0.985 ? 0.12 : 1
    for (const k of [-1, 1]) {
      g.fillStyle = '#fbf5e8'
      g.beginPath(); g.ellipse(k * 12, hy + 3, 6.4, 5 * bl, 0, 0, 7); g.fill()
      g.fillStyle = INK
      g.beginPath(); g.ellipse(k * 12 + lx * 2.6, hy + 3 + ly * 2, 3.3, 3.6 * bl, 0, 0, 7); g.fill()
      g.strokeStyle = INK
      g.lineWidth = 2.2
      g.beginPath(); g.arc(k * 12, hy + 3, 10.5, 0, 7); g.stroke()
      g.lineWidth = 2.8
      g.beginPath(); g.moveTo(k * 5, hy - 12); g.quadraticCurveTo(k * 12, hy - 15.5, k * 20, hy - 11); g.stroke()
    }
    g.lineWidth = 2.2
    g.beginPath(); g.moveTo(-1.500, hy + 2); g.lineTo(1.5, hy + 2); g.stroke()
    g.strokeStyle = shade
    g.beginPath(); g.moveTo(1, hy + 8); g.quadraticCurveTo(5, hy + 17, -2, hy + 17); g.stroke()
    const o = h.talk > 0 ? (calm ? 2.5 : 1.4 + Math.abs(Math.sin(t * 9)) * 4) : 0
    g.strokeStyle = INK
    g.lineWidth = 2.4
    g.fillStyle = '#6b2420'
    g.beginPath(); g.moveTo(-8, hy + 25); g.quadraticCurveTo(1, hy + 28 + o, 9, hy + 24)
    if (o) { g.quadraticCurveTo(1, hy + 25, -8, hy + 25); g.fill() }
    g.stroke()
  }
  g.restore()
}

/** A sheet from the office: cold, smooth, straight. `n` signs came out on it, and then it looks wet. */
export function office(g: G, r: Rect, n: number, wet: number, scale = 1, turn = 0) {
  g.save()
  g.translate(r.x + r.w / 2, r.y + r.h / 2)
  g.rotate(turn)
  g.scale(scale, scale)
  const { w, h } = r
  g.shadowColor = 'rgb(14 6 10 / 0.5)'
  g.shadowBlur = 9
  g.shadowOffsetY = 4
  g.fillStyle = '#f5f9ff'
  g.fillRect(-w / 2, -h / 2, w, h)
  g.shadowColor = 'transparent'
  g.strokeStyle = '#b9c8dc'
  g.lineWidth = 1
  g.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1)
  const art = signs('#27324a', 2.4)
  const cols = 5
  for (let i = 0; i < 15; i++) {
    const a = Math.max(0, Math.min(1, n * 15 - i))
    if (!a) break
    const k = (i * 7) % 15
    stamp(g, art, i * 5 + 1, -w / 2 + ((k % cols) + 0.5) * (w / cols) + (rnd(i) - 0.5) * 7, -h / 2 + (Math.floor(k / cols) + 0.5) * (h / 3) + (rnd(i + 5) - 0.5) * 6, w * 0.17, (rnd(i + 9) - 0.5) * 0.7, a * 0.85)
  }
  if (wet > 0) {
    g.fillStyle = `rgb(92 132 168 / ${0.26 * wet})`
    g.fillRect(-w / 2, -h / 2, w, h)
    g.fillStyle = `rgb(255 255 255 / ${0.8 * wet})`
    for (const [x, y, z] of [[-0.3, -0.24, 0.17], [0.12, -0.32, 0.1], [0.28, 0.16, 0.14], [-0.14, 0.3, 0.12]]) { g.beginPath(); g.ellipse(x * w, y * h, z * w, z * h * 0.2, -0.3, 0, 7); g.fill() }
  }
  g.restore()
}

/** The only ruler in the room. It has marks and no figures. `k`: one mark more has squeezed in, at place `at` (0..1). */
export function ruler(g: G, P: Plan, k: number, at: number) {
  const r = P.rule
  g.save()
  g.translate(r.x, r.y)
  g.fillStyle = 'rgb(24 8 4 / 0.36)'
  g.fillRect(3, 5, r.w, r.h)
  g.fillStyle = '#e2bd6c'
  g.fillRect(0, 0, r.w, r.h)
  g.fillStyle = '#f0d592'
  g.fillRect(0, 0, r.w, 3)
  const n = P.tall ? 17 : 41
  const gap = (r.w - 20) / (n - 1)
  const c = at * (n - 1)
  for (let i = 0; i < n; i++) {
    // near the guest the others crowd up; far from it nothing moved
    const d = i - c
    const push = k * Math.sign(d || 1) * 0.42 * Math.exp(-Math.abs(d) / 3.2)
    const long = i % 5 === 0
    line(g, '#4a2814', 1.8, 10 + (i + push) * gap, 0, 10 + (i + push) * gap, r.h * (long ? 0.66 : 0.42))
  }
  if (k > 0.02) line(g, `rgb(123 47 74 / ${k})`, 3, 10 + c * gap, 0, 10 + c * gap, r.h * 0.95 * k)
  g.restore()
}
export function clock(g: G, P: Plan, t: number) {
  if (!P.clock) return
  const { x, y, r } = P.clock
  g.save()
  g.translate(x, y)
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283 + (rnd(i) - 0.5) * 0.1
    line(g, INK, 2, Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.66, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.75)
  }
  const s = Math.floor(t) * 0.1047 - 1.57
  line(g, INK, 3.4, 0, 0, r * 0.34, -r * 0.2)
  line(g, INK, 2.6, 0, 0, -r * 0.16, -r * 0.56)
  line(g, '#c8402a', 1.6, -Math.cos(s) * r * 0.14, -Math.sin(s) * r * 0.14, Math.cos(s) * r * 0.62, Math.sin(s) * r * 0.6)
  g.restore()
}
