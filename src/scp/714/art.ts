// SCP-714, the picture: a warm room with a sign at the far end, and the hand of whoever is crossing it. Every drawing is a
// function of Look, so nothing has to run when nothing changes. The ring is the only green thing in the room until it is on.
export type G = CanvasRenderingContext2D
export type Pt = [number, number]
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const lim = (k: number, a = 0, b = 1) => Math.min(b, Math.max(a, k))
export const ease = (k: number) => ((k = lim(k)), k * k * (3 - 2 * k))

export interface Look {
  /** 0 at the door, 1 at the cords. */
  z: number
  /** How much of the ring is in the head, 0..1. */
  h: number
  /** How closed the eyes are, 0..1. */
  lid: number
  /** 0 standing, 1 sitting down. */
  sit: number
  sign: string
  /** 0 squiggles, 1 letters. */
  read: number
  /** 0 rolled up, 1 covering the sign. */
  down: number
  /** The three cords from left to right, and how far each is pulled. */
  cords: { c: string; pull: number }[]
  frog: boolean
  blind: number
  /** Evening, once it is over. */
  eve: number
}

// ------------------------------------------------ colours, with the ring laid over them
let shade = 0
const seen = new Map<string, string>()
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
/** The room as the wearer has it: still the same things, with jade over them. */
const j = (c: string, much = 0.8) => {
  const key = c + shade + much
  let v = seen.get(key)
  if (!v) {
    const [r, q, b] = rgb(c)
    const l = (r * 0.3 + q * 0.59 + b * 0.11) / 255
    const k = (shade / 24) * much
    v = `rgb(${Math.round(mix(r, 22 + l * 150, k))} ${Math.round(mix(q, 58 + l * 162, k))} ${Math.round(mix(b, 46 + l * 134, k))})`
    if (seen.size > 900) seen.clear()
    seen.set(key, v)
  }
  return v
}
const poly = (g: G, c: string, ...p: Pt[]) => {
  g.fillStyle = c
  g.beginPath()
  p.forEach(([x, y]) => g.lineTo(x, y))
  g.closePath()
  g.fill()
}
const oval = (g: G, c: string, x: number, y: number, a: number, b = a, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7)
  g.fill()
}
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r: number | number[] = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}

// ------------------------------------------------ where things are
const WALL = 8
const GO = 5.2
const X = 1.9
const TOP = -1.25
const FLOOR = 1.15
export const CORD_X = [0.28, 0.6, 0.92]
const BALL_Y = 0.2
export interface Eye { cx: number; cy: number; f: number; cz: number }
export const eye = (w: number, h: number, z: number, sit = 0): Eye => {
  const tall = w < h * 0.9
  const u = tall ? Math.min(w / 2.35, h * 0.3) : Math.min(w / 2.7, h * 0.47)
  return { cx: w / 2, cy: h * (tall ? 0.43 : 0.42) - sit * h * 0.1, f: u * 2.8, cz: z * GO }
}
const at = (e: Eye, x: number, y: number, z: number): Pt => {
  const k = e.f / Math.max(0.12, z - e.cz)
  return [e.cx + x * k, e.cy + y * k]
}
/** Where the ball of a cord is on the screen, and how big. */
export const ballAt = (e: Eye, i: number, pull = 0): [number, number, number] => {
  const [x, y] = at(e, CORD_X[i], BALL_Y + pull * 0.13, WALL)
  return [x, y, (e.f / (WALL - e.cz)) * 0.085]
}
export const signAt = (e: Eye): Pt => at(e, -0.58, -0.34, WALL)

export function room(g: G, w: number, h: number, L: Look) {
  shade = Math.round(L.h * 24)
  const e = eye(w, h, L.z, L.sit)
  const near = e.cz + 0.12
  const p = (x: number, y: number, z: number) => at(e, x, y, z)
  const k = e.f / (WALL - e.cz)
  // ceiling, floor, sides
  g.fillStyle = j('#f9dfc9')
  g.fillRect(0, 0, w, h)
  poly(g, j('#dda763'), p(-X, FLOOR, WALL), p(X, FLOOR, WALL), p(X, FLOOR, near), p(-X, FLOOR, near))
  g.strokeStyle = j('#bd8445')
  g.lineWidth = Math.max(1, k * 0.012)
  g.beginPath()
  for (let i = -5; i <= 5; i++) {
    const a = p((i / 5.5) * X, FLOOR, WALL)
    const b = p((i / 5.5) * X, FLOOR, near)
    g.moveTo(...a)
    g.lineTo(...b)
  }
  g.stroke()
  for (const s of [-1, 1]) {
    poly(g, j(s < 0 ? '#d56f52' : '#e07d5e'), p(X * s, TOP, WALL), p(X * s, FLOOR, WALL), p(X * s, FLOOR, near), p(X * s, TOP, near))
    poly(g, j(s < 0 ? '#6b2743' : '#7a2f4c'), p(X * s, 0.45, WALL), p(X * s, FLOOR, WALL), p(X * s, FLOOR, near), p(X * s, 0.45, near))
  }
  // the window, on the right, and what it puts on the floor
  const win = (a: number, b: number, c: string, y0 = -0.75, y1 = 0.12) => a > near && poly(g, c, p(X, y0, b), p(X, y1, b), p(X, y1, a), p(X, y0, a))
  const [wa, wb] = [Math.max(4.3, near + 0.01), 6.6]
  if (wb > near + 0.05) {
    const sky = L.eve > 0.5 ? '#e58f7d' : '#a9d8f2'
    win(wa, wb, j('#fff3dc'), -0.82, 0.19)
    win(wa + 0.08, 5.4, j(sky))
    win(Math.max(5.5, near + 0.01), wb - 0.08, j(sky))
    if (L.blind > 0) win(wa + 0.08, wb - 0.08, j('#f3cf9a'), -0.75, -0.75 + 0.87 * L.blind)
    g.globalAlpha = 0.5 * (1 - L.blind) * (1 - L.eve * 0.6)
    poly(g, j('#ffe6ae'), p(1.5, FLOOR, wb), p(0.35, FLOOR, 6), p(0.05, FLOOR, Math.max(3.7, near)), p(1.3, FLOOR, Math.max(4.3, near)))
    g.globalAlpha = 1
  }
  // the far wall
  const [x0, y0] = p(-X, TOP, WALL)
  const [x1, y1] = p(X, FLOOR, WALL)
  g.fillStyle = j('#ee9474')
  g.fillRect(x0, y0, x1 - x0, y1 - y0)
  g.fillStyle = j('#85365a')
  g.fillRect(x0, e.cy + 0.45 * k, x1 - x0, 0.7 * k)
  g.fillStyle = j('#fff3dc')
  g.fillRect(x0, e.cy + 0.42 * k, x1 - x0, 0.05 * k)
  g.fillRect(x0, y1 - 0.09 * k, x1 - x0, 0.09 * k)
  sign(g, e, k, L)
  curtain(g, e, k, L)
  cords(g, e, k, L)
  table(g, e, L)
  chair(g, e, L)
  if (L.eve <= 0) return
  // evening; somebody left a lamp on over the armchair
  g.fillStyle = `rgb(48 12 38 / ${0.68 * L.eve})`
  g.fillRect(0, 0, w, h)
  const [lx, ly] = p(-0.62, 0.72, 7.35)
  const r = (e.f / (7.35 - e.cz)) * 1.15
  const q = g.createRadialGradient(lx, ly, 0, lx, ly, r)
  q.addColorStop(0, `rgb(255 190 110 / ${0.5 * L.eve})`)
  q.addColorStop(1, 'rgb(255 190 110 / 0)')
  g.fillStyle = q
  g.fillRect(lx - r, ly - r, r * 2, r * 2)
  g.globalAlpha = L.eve
  chair(g, e, L)
  g.globalAlpha = 1
}

/** With the ring on, the letters let go and lie in a heap at the bottom of the frame. */
function sign(g: G, e: Eye, k: number, L: Look) {
  const [cx, cy] = signAt(e)
  const fear = L.h * ease((L.z - 0.25) / 0.45) * (1 - L.down)
  if (fear > 0.01) {
    const r = k * mix(0.6, 1.25, fear)
    const q = g.createRadialGradient(cx, cy, k * 0.2, cx, cy, r)
    q.addColorStop(0, `rgb(4 20 16 / ${0.85 * fear})`)
    q.addColorStop(1, 'rgb(4 20 16 / 0)')
    g.fillStyle = q
    g.fillRect(cx - r, cy - r, r * 2, r * 2)
  }
  const s = k * (1 + fear * 0.06)
  const [w, h] = [0.92 * s, 0.52 * s]
  box(g, j('#fff3dc'), cx - w / 2, cy - h / 2, w, h, s * 0.035)
  box(g, '#17110f', cx - w / 2 + s * 0.028, cy - h / 2 + s * 0.028, w - s * 0.056, h - s * 0.056, s * 0.02)
  for (const a of [-1, 1]) oval(g, '#c9b28c', cx + a * (w / 2 - s * 0.065), cy - h / 2 + s * 0.065, s * 0.013)
  if (L.down >= 1) return
  const ink = '#fff3dc'
  // too far to read: marks where the letters are
  if (L.read < 1) {
    g.globalAlpha = 1 - L.read
    g.strokeStyle = ink
    g.lineWidth = 0.05 * s
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    for (let i = 0; i < 13; i++) g.lineTo(cx + (i - 6) * 0.045 * s, cy + [0.03, -0.045, 0.05, -0.02, 0.035, -0.055, 0.02][(i * 3) % 7] * s)
    g.stroke()
    g.globalAlpha = 1
  }
  if (L.read <= 0) return
  g.save()
  g.beginPath()
  g.rect(cx - w / 2, cy - h / 2, w, h - s * 0.03)
  g.clip()
  g.globalAlpha = L.read
  g.fillStyle = ink
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  let size = 0.27 * s
  const font = () => (g.font = `900 ${size}px Archivo, sans-serif`)
  font()
  const all = g.measureText(L.sign).width
  size *= Math.min(1, (0.74 * s) / all)
  font()
  const wide = g.measureText(L.sign).width
  let x = cx - wide / 2
  ;[...L.sign].forEach((c, i) => {
    const cw = g.measureText(c).width
    const a = ease(L.h * 1.7 - ((i * 5) % 7) * 0.1)
    const px = x + cw / 2
    x += cw
    if (c === ' ') return
    g.save()
    g.translate(px + (cx - px) * 0.35 * a + Math.sin(i * 7) * 0.04 * s * a, mix(cy, cy + h / 2 - size * (0.34 + ((i * 3) % 4) * 0.12), a * a))
    g.rotate(a * (((i * 47) % 9) - 4) * 0.55)
    g.fillText(c, 0, 0)
    g.restore()
  })
  g.restore()
}

function curtain(g: G, e: Eye, k: number, L: Look) {
  const [cx, cy] = signAt(e)
  const [w, y] = [1.14 * k, cy - 0.42 * k]
  const len = mix(0.13, 0.76, L.down) * k
  const n = 9
  for (let i = 0; i < n; i++) {
    const [a, b] = [cx - w / 2 + (w / n) * i, w / n]
    g.fillStyle = j(i % 2 ? '#2b3a8c' : '#3a4cab')
    g.beginPath()
    g.moveTo(a, y)
    g.lineTo(a + b + 0.6, y)
    g.lineTo(a + b + 0.6, y + len - b * 0.1)
    g.quadraticCurveTo(a + b / 2, y + len + b * 0.36, a, y + len - b * 0.1)
    g.fill()
  }
  g.fillStyle = j('#f0c25a')
  g.fillRect(cx - w / 2, y + len - 0.045 * k, w, 0.022 * k)
  box(g, j('#6b2743'), cx - w / 2 - 0.05 * k, y - 0.035 * k, w + 0.1 * k, 0.05 * k, 0.025 * k)
}

const BALL: Record<string, string> = { red: '#d8232f', blue: '#2f6fd6', yellow: '#f6c927' }
function cords(g: G, e: Eye, k: number, L: Look) {
  L.cords.forEach((c, i) => {
    const [x, y, r] = ballAt(e, i, c.pull)
    g.strokeStyle = j('#fff3dc')
    g.lineWidth = Math.max(1.5, k * 0.018)
    g.beginPath()
    g.moveTo(x, e.cy + TOP * k)
    g.lineTo(x, y)
    g.stroke()
    // each has its own shape too, for eyes that do not tell these colours apart
    const f = j(BALL[c.c], 0.42)
    if (c.c === 'red') oval(g, f, x, y, r), oval(g, 'rgb(255 255 255 / 0.5)', x - r * 0.3, y - r * 0.35, r * 0.24, r * 0.17, -0.6)
    else if (c.c === 'blue') oval(g, f, x, y, r), box(g, j('#fff3dc'), x - r, y - r * 0.16, r * 2, r * 0.32)
    else oval(g, f, x, y, r), [[-0.4, -0.3], [0.4, -0.3], [0, 0.42]].forEach(([a, b]) => oval(g, j('#6b2743'), x + a * r, y + b * r, r * 0.17))
    box(g, j('#6b2743'), x - r * 0.22, y - r * 1.25, r * 0.44, r * 0.4, 1)
  })
}

function table(g: G, e: Eye, L: Look) {
  if (e.cz > 6.6) return
  const u = e.f / (7.3 - e.cz)
  const [x, f] = at(e, -1.42, FLOOR, 7.3)
  oval(g, 'rgb(60 20 30 / 0.25)', x, f, u * 0.24, u * 0.05)
  g.fillStyle = j('#5b2338')
  g.fillRect(x - u * 0.025, f - u * 0.5, u * 0.05, u * 0.5)
  oval(g, j('#5b2338'), x, f - u * 0.01, u * 0.16, u * 0.035)
  oval(g, j('#fff3dc'), x, f - u * 0.52, u * 0.27, u * 0.06)
  if (!L.frog) return
  // a frog of jade, no bigger than a thumb
  const y = f - u * 0.53
  oval(g, '#2f9e6e', x, y - u * 0.05, u * 0.085, u * 0.06)
  oval(g, '#2f9e6e', x + u * 0.045, y - u * 0.1, u * 0.05, u * 0.036)
  oval(g, '#1c7650', x - u * 0.06, y - u * 0.022, u * 0.045, u * 0.026)
  oval(g, '#bff2d2', x + u * 0.06, y - u * 0.13, u * 0.016)
}

/** The only thing the ring leaves in colour. */
function chair(g: G, e: Eye, L: Look) {
  const u = e.f / (7.35 - e.cz)
  const [x, f] = at(e, -0.62, FLOOR, 7.35)
  const [a, b, c] = ['#f2b52c', '#d8921a', '#ffd062']
  if (L.h > 0.02) {
    const q = g.createRadialGradient(x, f - u * 0.4, 0, x, f - u * 0.4, u * 0.9)
    q.addColorStop(0, `rgb(255 214 120 / ${0.5 * L.h})`)
    q.addColorStop(1, 'rgb(255 214 120 / 0)')
    g.fillStyle = q
    g.fillRect(x - u, f - u * 1.4, u * 2, u * 1.9)
  }
  oval(g, 'rgb(60 20 30 / 0.3)', x, f, u * 0.52, u * 0.07)
  for (const s of [-1, 1]) box(g, '#5b2338', x + s * u * 0.34 - u * 0.03, f - u * 0.1, u * 0.06, u * 0.1)
  box(g, b, x - u * 0.36, f - u * 0.98, u * 0.72, u * 0.8, [u * 0.2, u * 0.2, 0, 0])
  box(g, a, x - u * 0.31, f - u * 0.93, u * 0.62, u * 0.6, [u * 0.17, u * 0.17, u * 0.06, u * 0.06])
  g.fillStyle = b
  for (const [q, w] of [[-0.14, -0.72], [0.14, -0.72], [0, -0.58]]) oval(g, b, x + q * u, f + w * u, u * 0.02)
  box(g, b, x - u * 0.34, f - u * 0.34, u * 0.68, u * 0.25, u * 0.04)
  box(g, c, x - u * 0.31, f - u * 0.44, u * 0.62, u * 0.18, u * 0.08)
  for (const s of [-1, 1]) {
    box(g, a, x + s * u * 0.4 - u * 0.1, f - u * 0.56, u * 0.2, u * 0.48, [u * 0.1, u * 0.1, u * 0.03, u * 0.03])
    oval(g, c, x + s * u * 0.4, f - u * 0.475, u * 0.06, u * 0.055)
  }
}

// ------------------------------------------------ the hand, on 220 × 330, back of the left one
export interface Hold { x: number; y: number; s: number; r: number }
export const hold = (w: number, h: number): Hold => {
  const tall = w < h * 0.9
  const s = (tall ? Math.min(h * 0.4, w * 0.8) : h * 0.46) / 330
  return { x: tall ? w * 0.59 : w * 0.53, y: h - 12 * s, s, r: 0 }
}
/** From the hand to the screen, and back. The wrist (100, 330) is where it turns. */
export const out = (o: Hold, x: number, y: number): Pt => {
  const [a, b, c, s] = [(x - 100) * o.s, (y - 330) * o.s, Math.cos(o.r), Math.sin(o.r)]
  return [o.x + a * c - b * s, o.y + a * s + b * c]
}
export const into = (o: Hold, x: number, y: number): Pt => {
  const [a, b, c, s] = [x - o.x, y - o.y, Math.cos(-o.r), Math.sin(-o.r)]
  return [100 + (a * c - b * s) / o.s, 330 + (a * s + b * c) / o.s]
}
type Finger = [Pt, Pt, number, number]
const F: Finger[] = [[[60, 216], [27, 117], 25, 19], [[83, 212], [69, 66], 28, 22], [[109, 210], [112, 46], 29, 23], [[134, 214], [156, 73], 28, 22]]
/** Where the ring sits: on the finger, and hanging from the thumb. */
export const SEAT: Pt = [139.500, 172]
export const HANG: Pt = [226, 268]
const TILT = Math.atan2(156 - 134, 214 - 73)

function finger(g: G, [a, b, wa, wb]: Finger, skin: string, dk: string, nail: string) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  g.save()
  g.translate(...a)
  g.rotate(Math.atan2(b[0] - a[0], a[1] - b[1]))
  const path = (o = 0) => {
    g.beginPath()
    g.moveTo(-wa / 2 + o, 6)
    g.bezierCurveTo(-wa / 2 + o, -len * 0.3, -wa * 0.43 + o, -len * 0.38, -wa * 0.49 + o, -len * 0.5)
    g.bezierCurveTo(-wb * 0.52 + o, -len * 0.62, -wb * 0.5 + o, -len * 0.8, -wb / 2 + o, -len + wb * 0.42)
    g.bezierCurveTo(-wb * 0.48 + o, -len - wb * 0.2, wb * 0.48 + o, -len - wb * 0.2, wb / 2 + o, -len + wb * 0.42)
    g.bezierCurveTo(wb * 0.5 + o, -len * 0.8, wb * 0.52 + o, -len * 0.62, wa * 0.49 + o, -len * 0.5)
    g.bezierCurveTo(wa * 0.43 + o, -len * 0.38, wa / 2 + o, -len * 0.3, wa / 2 + o, 6)
    g.closePath()
  }
  path()
  g.fillStyle = dk
  g.fill()
  g.save()
  path()
  g.clip()
  path(-wa * 0.2)
  g.fillStyle = skin
  g.fill()
  g.restore()
  box(g, nail, -wb * 0.31, -len - wb * 0.02, wb * 0.62, wb * 0.82, [wb * 0.3, wb * 0.3, wb * 0.22, wb * 0.22])
  g.strokeStyle = dk
  g.lineWidth = 1.7
  g.lineCap = 'round'
  g.beginPath()
  for (const q of [0.47, 0.51, 0.75]) g.moveTo(-wa * 0.2, -len * q), g.quadraticCurveTo(0, -len * q - 2, wa * 0.18, -len * q)
  g.stroke()
  g.restore()
}

/** One half of the ring: `q` is 1 when it faces us and small when a finger goes through it. */
function ring(g: G, x: number, y: number, tilt: number, q: number, front: boolean) {
  g.save()
  g.translate(x, y)
  g.rotate(tilt)
  const arc = (c: string, w: number, r = 15.5, a = front ? -0.04 : Math.PI - 0.04, b = front ? Math.PI + 0.04 : Math.PI * 2 + 0.04, dy = 0) => {
    g.strokeStyle = c
    g.lineWidth = w
    g.beginPath()
    g.ellipse(0, dy, r, Math.max(1, r * q), 0, a, b)
    g.stroke()
  }
  g.lineCap = 'butt'
  arc('#0f5138', 11.5)
  arc(front ? '#2f9e6e' : '#1f7d55', 8.6)
  if (front) {
    g.lineCap = 'round'
    arc('#6fd3a0', 3, 15, 0.5, 2.5, -1.2)
    arc('#e2ffee', 2.4, 15, 1.9, 2.4, -1.8)
  }
  g.restore()
}

export interface Hands {
  /** The ring, in the hand’s own measure, and how far through it the finger is. */
  ring: Pt
  on: number
  held: boolean
  /** It will close on this finger if it is let go here. */
  aim: number
  h: number
  /** Nobody needs the cord any more. */
  bare: boolean
}
export function hand(g: G, o: Hold, a: Hands) {
  shade = Math.round(a.h * 16)
  const skin = j('#c98a62', 0.5)
  const dk = j('#a5653f', 0.5)
  const nail = j('#edc3a3', 0.5)
  const cord = '#fff3dc'
  const q = mix(1, 0.3, a.on)
  const tilt = TILT * a.on
  g.save()
  g.translate(o.x, o.y)
  g.rotate(o.r)
  g.scale(o.s, o.s)
  g.translate(-100, -330)
  const line = (d: () => void) => {
    g.lineCap = 'round'
    g.strokeStyle = '#6b2743'
    g.lineWidth = 5.4
    g.beginPath()
    d()
    g.stroke()
    g.strokeStyle = cord
    g.lineWidth = 2.6
    g.stroke()
  }
  // the end that Neide holds goes behind the wrist
  if (!a.bare) line(() => (g.moveTo(196, 196), g.bezierCurveTo(222, 250, 176, 300, 182, 380)))
  if (!a.bare) ring(g, a.ring[0], a.ring[1], tilt, q, false)
  // sleeve
  g.fillStyle = j('#e4cbae')
  g.beginPath()
  g.moveTo(44, 318)
  g.lineTo(160, 318)
  g.lineTo(176, 420)
  g.lineTo(26, 420)
  g.fill()
  for (const f of F) finger(g, f, skin, dk, nail)
  // thumb
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const thumb = (c: string, w: number, dx = 0) => {
    g.strokeStyle = c
    g.beginPath()
    g.lineWidth = w
    g.moveTo(140 + dx, 276)
    g.quadraticCurveTo(172 + dx, 246, 184 + dx, 214)
    g.stroke()
    g.lineWidth = w * 0.82
    g.beginPath()
    g.moveTo(182 + dx, 220)
    g.quadraticCurveTo(192 + dx, 198, 207 + dx, 166)
    g.stroke()
  }
  thumb(dk, 33)
  // palm
  g.fillStyle = dk
  g.beginPath()
  g.moveTo(47, 212)
  g.bezierCurveTo(44, 250, 54, 286, 60, 330)
  g.lineTo(146, 330)
  g.bezierCurveTo(150, 306, 172, 284, 170, 256)
  g.bezierCurveTo(156, 250, 150, 232, 148.5, 210)
  g.bezierCurveTo(130, 198, 70, 196, 47, 212)
  g.fill()
  thumb(skin, 27, -2.5)
  g.fillStyle = skin
  g.beginPath()
  g.moveTo(47, 212)
  g.bezierCurveTo(44, 250, 54, 286, 60, 330)
  g.lineTo(138, 330)
  g.bezierCurveTo(142, 306, 164, 280, 160, 256)
  g.bezierCurveTo(148, 250, 144, 232, 142, 208)
  g.bezierCurveTo(126, 198, 70, 196, 47, 212)
  g.fill()
  g.save()
  g.translate(209, 162)
  g.rotate(0.44)
  box(g, nail, -9, -9, 17, 21, [9, 9, 6, 6])
  g.restore()
  g.strokeStyle = dk
  g.lineWidth = 2
  g.lineCap = 'round'
  g.beginPath()
  for (const [x, y] of [[60, 214], [84, 207], [109, 205], [132, 210]]) g.moveTo(x - 8, y + 4), g.quadraticCurveTo(x, y - 3, x + 8, y + 4)
  g.moveTo(180, 216)
  g.quadraticCurveTo(187, 211, 194, 217)
  g.stroke()
  // cuff
  box(g, j('#fff3e2'), 42, 314, 122, 26, 7)
  oval(g, j('#c9b28c'), 148, 327, 4)
  if (!a.bare) {
    // where it would land
    if (a.aim > 0) {
      g.save()
      g.translate(...SEAT)
      g.rotate(TILT)
      g.strokeStyle = `rgb(226 255 238 / ${0.95 * a.aim})`
      g.lineWidth = 3
      g.setLineDash([5, 5])
      g.beginPath()
      g.ellipse(0, 0, 17, 6.500, 0, 0, 7)
      g.stroke()
      g.restore()
    }
    // twice round the thumb, then off to the ring
    line(() => {
      g.moveTo(181, 190)
      g.quadraticCurveTo(192, 202, 206, 199)
      g.moveTo(183, 185)
      g.quadraticCurveTo(194, 196, 208, 193)
    })
    const [rx, ry] = a.ring
    const hangs = 1 - Math.max(a.on, a.held ? 0.6 : 0)
    line(() => {
      g.moveTo(207, 196)
      g.bezierCurveTo(mix(206, 222, hangs), mix(236, 214, hangs), mix(rx + 34, rx + 2, hangs), mix(ry + 34, ry - 34, hangs), rx + mix(12, 0, hangs), ry + mix(3, -15, hangs))
    })
    ring(g, rx, ry, tilt, q, true)
  }
  g.restore()
}

/** Two heavy lids of deep jade. */
export function lids(g: G, w: number, h: number, k: number) {
  if (k <= 0.004) return
  const m = h * mix(0, 0.56, k)
  const c = w * 0.5
  const bow = h * 0.13 * (1 - k) * Math.min(1, k * 6)
  g.fillStyle = '#0c2f25'
  g.beginPath()
  g.moveTo(-2, -2)
  g.lineTo(w + 2, -2)
  g.lineTo(w + 2, m + bow)
  g.quadraticCurveTo(c, m - bow, -2, m + bow)
  g.fill()
  // the lower one waits, so that the ring is still in sight
  const b = h - h * 0.46 * k * k * k
  g.beginPath()
  g.moveTo(-2, h + 2)
  g.lineTo(w + 2, h + 2)
  g.lineTo(w + 2, b - bow * 0.8)
  g.quadraticCurveTo(c, b + bow * 0.8, -2, b - bow * 0.8)
  g.fill()
}
