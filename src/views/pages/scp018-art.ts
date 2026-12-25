// SCP-018, everything that is drawn: a test shaft cut open like a drawing in a sixties toy catalogue, aqua and cobalt, with
// a tank of lilac goo under it. The only red thing in the world is the ball.
import { DEEP, HALF, R, TOP } from './scp018-ball'

export const INK = '#1a2a6c'
const COBALT = '#2a43a0'
const CREAM = '#fff4dc'
const AQUA = '#8fd3d4'
const RED = '#f0301f'
type G = CanvasRenderingContext2D
export interface Dent { s: 'l' | 'r' | 't' | 'f'; at: number; k: number }
/** What is on the stage now. Everything is in metres; `cam` says where the middle of the floor line is. */
export interface Look {
  W: number; H: number; fy: number
  cam: { x: number; y: number; s: number }
  ball: { x: number; y: number; vx: number; vy: number; show: boolean; squash: number; nx: number; ny: number }
  trail: number[]
  hand: { x: number; y: number; a: number; show: number; ghost: boolean; closed: number; spin: number }
  demo: { x: number; y: number } | null
  claw: { x: number; y: number; open: number; show: boolean }
  boot: { x: number; y: number; a: number; show: boolean; full: number; rest?: boolean }
  box: number
  gap: number
  door: number
  dark: number
  lamp: number
  wave: number
  t: number
  blobs: { x: number; y: number; r: number }[]
  marks: { x: number; h: number }[]
  dents: Dent[]
  still: boolean
}
const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const disc = (g: G, c: string, x: number, y: number, r: number) => {
  g.fillStyle = c
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}
const plate = (g: G, c: string, x: number, y: number, w: number, h: number, r: number) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}

/** A padded work glove seen from the side, palm up, its hollow at 0, 0. `u` px to the metre; `c`: how closed it is. */
export function glove(g: G, u: number, c: number, ghost = false) {
  const a0 = 0.04 - c * 0.42
  const a1 = Math.PI - a0
  const r = u * 0.148
  g.lineCap = 'round'
  if (ghost) {
    g.setLineDash([u * 0.035, u * 0.045])
    g.strokeStyle = CREAM
    g.lineWidth = 3
    g.beginPath()
    g.arc(0, 0, r + u * 0.05, a0, a1)
    g.stroke()
    g.setLineDash([])
    return
  }
  const arc = (col: string, w: number, from: number, to: number, rr = r) => {
    g.strokeStyle = col
    g.lineWidth = u * w
    g.beginPath()
    g.arc(0, 0, rr, from, to)
    g.stroke()
  }
  // the cuff
  plate(g, INK, -u * 0.1, u * 0.16, u * 0.2, u * 0.22, u * 0.03)
  plate(g, COBALT, -u * 0.082, u * 0.18, u * 0.164, u * 0.182, u * 0.02)
  plate(g, CREAM, -u * 0.082, u * 0.275, u * 0.164, u * 0.028, 0)
  // the fingers behind, a little longer, then the ones in front; the thumb is on the other side, short and fat
  arc(INK, 0.112, a0 - 0.3, 1.2, r + u * 0.012)
  arc('#e2cfa6', 0.08, a0 - 0.3, 1.2, r + u * 0.012)
  arc(INK, 0.142, 1.3, a1 - 0.12)
  arc(INK, 0.12, a0, 1.7)
  g.fillStyle = INK
  g.beginPath()
  g.ellipse(0, u * 0.165, u * 0.135, u * 0.088, 0, 0, 7)
  g.fill()
  arc(CREAM, 0.11, 1.3, a1 - 0.12)
  arc(CREAM, 0.088, a0, 1.7)
  g.fillStyle = CREAM
  g.beginPath()
  g.ellipse(0, u * 0.163, u * 0.119, u * 0.072, 0, 0, 7)
  g.fill()
  // the hollow, where the padding is worn
  arc('#efd9ac', 0.03, a0 + 0.12, a1 - 0.3, r - u * 0.028)
  g.lineCap = 'butt'
  for (const a of [a0 + 0.42, a0 + 0.8]) line(g, INK, Math.max(1, u * 0.012), [Math.cos(a) * (r - u * 0.02), Math.sin(a) * (r - u * 0.02), Math.cos(a) * (r + u * 0.044), Math.sin(a) * (r + u * 0.044)])
  g.lineCap = 'round'
  arc('rgb(26 42 108 / 0.55)', 0.012, 1.95, 2.45, r + u * 0.026)
}
/** The metal restraint, hanging: two padded jaws round 0, 0. `o` 1 open, 0 shut. */
export function claw(g: G, u: number, o: number) {
  g.lineCap = 'round'
  const jaw = (m: number) => {
    g.save()
    g.scale(m, 1)
    g.translate(0, -u * 0.23)
    g.rotate(-o * 0.78)
    g.translate(0, u * 0.23)
    for (const [c, w] of [[INK, 0.07], ['#c9d5ea', 0.044]] as const) {
      g.strokeStyle = c
      g.lineWidth = u * w
      g.beginPath()
      g.arc(0, 0, u * 0.185, -1.35, 1.42)
      g.stroke()
    }
    for (const a of [-0.3, 0.5, 1.2]) disc(g, INK, Math.cos(a) * u * 0.185, Math.sin(a) * u * 0.185, u * 0.009)
    g.restore()
  }
  jaw(1)
  jaw(-1)
  plate(g, INK, -u * 0.075, -u * 0.36, u * 0.15, u * 0.15, u * 0.025)
  plate(g, '#c9d5ea', -u * 0.055, -u * 0.34, u * 0.11, u * 0.11, u * 0.015)
  disc(g, INK, 0, -u * 0.232, u * 0.03)
}
/** A boot of the doctor's armour, with nobody in it. The hand holds it at 0, 0. */
export function boot(g: G, u: number, full: number) {
  const p = (s: string) => new Path2D(s)
  g.save()
  g.scale(u, u)
  if (full > 0) {
    g.fillStyle = RED
    g.beginPath()
    g.arc(-0.03, 0.475, 0.075 * full, 0, 7)
    g.fill()
  }
  g.lineJoin = 'round'
  const body = p('M-.12 .02L.1 .02L.115 .25C.13 .3 .3 .3 .32 .42L.32 .44L-.14 .44C-.15 .3 -.12 .16 -.12 .02z')
  g.fillStyle = CREAM
  g.fill(body)
  g.strokeStyle = INK
  g.lineWidth = 0.02
  g.stroke(body)
  g.fillStyle = COBALT
  g.fill(p('M-.125 .1L.105 .1L.108 .16L-.128 .16zM-.13 .26L.125 .26L.16 .3L-.136 .32z'))
  g.fillStyle = INK
  g.fill(p('M-.155 .43H.335V.485H.07L.05 .455H-.11L-.13 .485H-.155z'))
  // the opening: dark, and empty
  g.beginPath()
  g.ellipse(-0.01, 0.02, 0.115, 0.03, 0, 0, 7)
  g.fill()
  g.restore()
}

export function paint(g: G, k: Look, dpr: number) {
  const { W, H, fy, cam } = k
  const s = cam.s
  const X = (x: number) => W / 2 + (x - cam.x) * s
  const Y = (y: number) => fy - (y - cam.y) * s
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  // ------------------------------------------------ the ground the shaft is cut into
  g.fillStyle = COBALT
  g.fillRect(0, 0, W, H)
  const [l, r, top, floor, deep] = [X(-HALF), X(HALF), Y(TOP), Y(0), Y(DEEP)]
  if (l > 0 || r < W) {
    g.strokeStyle = 'rgb(255 244 220 / 0.09)'
    g.lineWidth = 2
    g.beginPath()
    const d = Math.max(22, s * 0.8)
    const o = (fy + cam.y * s) % d
    for (let y = o - W; y < H + W; y += d) g.moveTo(0, y), g.lineTo(W, y + W * 0.42)
    g.stroke()
  }
  // ------------------------------------------------ the shaft
  const w = Math.max(3, s * 0.22)
  g.fillStyle = INK
  g.fillRect(l - w, top - w, r - l + w * 2, deep - top + w * 2)
  if (floor > 0) {
    const y0 = Math.max(0, top)
    const y1 = Math.min(H, floor)
    g.fillStyle = AQUA
    g.fillRect(Math.max(0, l), y0, Math.min(W, r) - Math.max(0, l), y1 - y0)
    // panels, two by two metres, every other one a tone lighter
    g.fillStyle = 'rgb(255 255 255 / 0.15)'
    for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) if ((i + j) % 2) g.fillRect(X(-HALF + i * 2), Y(Math.min(TOP, j * 2 + 2)), 2 * s, (Math.min(TOP, j * 2 + 2) - j * 2) * s)
    g.strokeStyle = 'rgb(26 42 108 / 0.2)'
    g.lineWidth = Math.max(1, s * 0.012)
    g.beginPath()
    for (let j = 1; j < 9; j++) g.moveTo(l, Y(j * 2)), g.lineTo(r, Y(j * 2))
    for (let i = 1; i < 5; i++) g.moveTo(X(-HALF + i * 2), top), g.lineTo(X(-HALF + i * 2), floor)
    g.stroke()
    // the number of the shaft, painted large: nobody sees it until the ball gets that high
    g.fillStyle = COBALT
    g.textAlign = 'center'
    g.textBaseline = 'alphabetic'
    if (s < 160) (g.font = `900 ${s * 3.5}px 'Big Shoulders Stencil', 'Archivo', sans-serif`), g.fillText('018', X(2.05), Y(9.7))
    // the window where they watch from
    if (r < W + s * 2.4) {
      const [wx, wy, ww, wh] = [X(2.1), Y(7.2), 2.3 * s, 1.5 * s]
      plate(g, INK, wx - s * 0.12, wy - s * 0.12, ww + s * 0.24, wh + s * 0.24, s * 0.1)
      g.save()
      g.beginPath()
      g.rect(wx, wy, ww, wh)
      g.clip()
      g.fillStyle = '#ffe6a3'
      g.fillRect(wx, wy, ww, wh)
      // the doctor, in white, with glasses and not much hair; Creusa beside him, with her arms crossed
      const [dx, cx, hy] = [wx + ww * 0.3, wx + ww * 0.7, wy + wh * 0.44]
      plate(g, '#fffaf0', dx - s * 0.36, wy + wh * 0.62, s * 0.72, s, s * 0.22)
      line(g, COBALT, Math.max(1, s * 0.05), [dx, wy + wh * 0.64, dx, wy + wh])
      disc(g, '#d99a72', dx, hy, s * 0.2)
      g.fillStyle = '#efe9e2'
      g.beginPath()
      g.arc(dx, hy + s * 0.02, s * 0.235, 2.7, 3.9)
      g.arc(dx, hy + s * 0.02, s * 0.235, 5.5, 6.75)
      g.fill()
      for (const m of [-1, 1]) g.beginPath(), g.arc(dx + m * s * 0.085, hy, s * 0.07, 0, 7), (g.strokeStyle = INK), (g.lineWidth = Math.max(1, s * 0.025)), g.stroke()
      disc(g, '#2b1a14', cx, hy - s * 0.07, s * 0.25)
      disc(g, '#2b1a14', cx, hy - s * 0.34, s * 0.12)
      disc(g, '#7a4a3a', cx, hy + s * 0.02, s * 0.19)
      plate(g, COBALT, cx - s * 0.36, wy + wh * 0.62, s * 0.72, s, s * 0.22)
      line(g, '#7a4a3a', Math.max(2, s * 0.09), [cx - s * 0.2, wy + wh * 0.9, cx + s * 0.2, wy + wh * 0.84])
      g.restore()
    }
    // the rule: one, two, four, eight, sixteen
    const rx = X(-0.82)
    const rw = Math.max(5, s * 0.055)
    g.fillStyle = COBALT
    g.fillRect(rx, Y(16.4), rw, floor - Y(16.4))
    for (let m = 1; m <= 16; m++) g.fillRect(rx, Y(m) - 1.5, [1, 2, 4, 8, 16].includes(m) ? rw * 3.2 : rw * 1.7, 3)
    g.textAlign = 'right'
    g.textBaseline = 'middle'
    g.font = `800 ${Math.max(17, Math.min(34, s * 0.17))}px 'Sofia Sans', sans-serif`
    for (const m of [1, 2, 4, 8, 16]) g.fillText(`${m}`, rx - 7, Y(m) + 1)
    // where the ball turned round, in chalk
    for (const m of k.marks) line(g, CREAM, 4, [X(m.x) - Math.max(14, s * 0.13), Y(m.h), X(m.x) + Math.max(14, s * 0.13), Y(m.h)])
    // the lamp
    if (top > -s * 2) {
      g.save()
      g.translate(X(-1.9), top)
      g.rotate(k.lamp)
      line(g, INK, Math.max(2, s * 0.05), [0, 0, 0, s * 1.1])
      g.fillStyle = INK
      g.beginPath()
      g.arc(0, s * 1.6, s * 0.55, Math.PI, 0)
      g.fill()
      if (k.dark < 0.5) disc(g, '#fff6cf', 0, s * 1.62, s * 0.2)
      g.restore()
    }
    for (const d of k.dents) {
      const z = Math.max(5, s * (0.16 + d.k * 0.26))
      const [dx, dy, a] = d.s === 'l' ? [l, Y(d.at), 0] : d.s === 'r' ? [r, Y(d.at), Math.PI] : d.s === 't' ? [X(d.at), top, Math.PI / 2] : [X(d.at), floor, -Math.PI / 2]
      if (dy < -40 || dy > H + 40) continue
      g.save()
      g.translate(dx, dy)
      g.rotate(a)
      g.fillStyle = INK
      g.beginPath()
      g.ellipse(-z * 0.1, 0, z * 0.5, z * 0.8, 0, 0, 7)
      g.fill()
      line(g, INK, 1.6, [z * 0.3, -z * 0.5, z * 0.9, -z * 0.9, z * 1.1, -z * 1.5])
      line(g, INK, 1.6, [z * 0.4, z * 0.3, z * 1.2, z * 0.6, z * 1.5, z * 1.2])
      g.restore()
    }
  }
  // the boot, before the goo, which closes over it
  const t = k.boot
  if (t.show) {
    g.save()
    const u = Math.max(s, 80)
    g.translate(X(t.x), t.rest ? floor - u * 0.485 : Y(t.y))
    g.rotate(t.a)
    boot(g, u, t.full)
    g.restore()
  }
  // ------------------------------------------------ the goo
  if (floor < H) {
    const sea = floor + s * 0.12
    const q = g.createLinearGradient(0, sea, 0, deep)
    q.addColorStop(0, '#dccdf5')
    q.addColorStop(0.3, '#a78bdc')
    q.addColorStop(1, '#4a3290')
    g.fillStyle = INK
    g.fillRect(l, floor, r - l, s * 0.4)
    g.fillStyle = q
    g.beginPath()
    g.moveTo(l, deep)
    const n = 26
    for (let i = 0; i <= n; i++) {
      const a = -HALF + (i / n) * HALF * 2
      g.lineTo(X(a), sea + s * 0.05 * Math.sin(a * 1.7 + 1) - s * k.wave * 0.5 * Math.exp(-((a - k.ball.x) ** 2) * 0.7) * Math.cos((a - k.ball.x) * 2.4))
    }
    g.lineTo(r, deep)
    g.fill()
    // slow blobs, hanging in it
    for (let i = 0; i < 26; i++) {
      const a = Math.sin(i * 12.99) * 43758.5
      const u = a - Math.floor(a)
      const [bx, by, br] = [-HALF + ((i * 0.618) % 1) * HALF * 2, -0.7 - u * 9 + (k.still ? 0 : Math.sin(k.t * 0.3 + i) * 0.1), 0.05 + ((i * 7) % 5) * 0.035]
      if (X(bx) > -40 && X(bx) < W + 40 && Y(by) > -40 && Y(by) < H + 40) {
        disc(g, 'rgb(255 255 255 / 0.13)', X(bx), Y(by), br * s)
        disc(g, 'rgb(255 255 255 / 0.2)', X(bx - br * 0.3), Y(by + br * 0.3), br * s * 0.3)
      }
    }
  }
  for (const b of k.blobs) disc(g, '#dccdf5', X(b.x), Y(b.y), b.r * s)
  // ------------------------------------------------ the floor that opens
  if (floor > -40 && floor < H + 40) {
    const t = Math.max(5, s * 0.13)
    const half = ((r - l) / 2) * (1 - k.gap)
    for (const m of [0, 1]) {
      const px = m ? r - half : l
      g.fillStyle = INK
      g.fillRect(px, floor, half, t)
      g.fillStyle = CREAM
      g.fillRect(px, floor, half, Math.max(2, t * 0.26))
    }
  }
  if (k.dark > 0) {
    g.fillStyle = `rgb(16 22 74 / ${0.6 * k.dark})`
    g.fillRect(0, 0, W, H)
  }
  // ------------------------------------------------ the box, the clamp and its cable
  if (k.claw.show) {
    const [cx, cy] = [X(k.claw.x), Y(k.claw.y)]
    const u = Math.max(s, k.box ? s : 110)
    line(g, INK, Math.max(3, u * 0.035), [cx, -10, cx, cy - u * 0.34])
    line(g, '#c9d5ea', Math.max(1, u * 0.01), [cx, -10, cx, cy - u * 0.34])
    if (k.box > 0) {
      const b = s * 0.5
      const o = (1 - k.box) * s * 0.9
      for (const m of [-1, 1]) {
        g.save()
        g.translate(cx + m * o, cy)
        g.fillStyle = INK
        g.fillRect(m < 0 ? -b - s * 0.06 : 0, -b - s * 0.06, b + s * 0.06, b * 2 + s * 0.12)
        g.fillStyle = '#ffd9c2'
        g.fillRect(m < 0 ? -b : 0, -b, b, b * 2)
        g.fillStyle = CREAM
        for (let i = 0; i < 4; i++) g.beginPath(), g.ellipse(m * b * 0.86, -b + (i + 0.5) * b * 0.5, b * 0.2, b * 0.22, 0, 0, 7), g.fill()
        g.restore()
      }
    }
  }
  // ------------------------------------------------ the ball
  if (k.trail.length > 3 && !k.still) {
    const n = k.trail.length / 2
    g.lineCap = 'round'
    for (let i = 1; i < n; i++) line(g, `rgb(255 244 220 / ${(i / n) * 0.62})`, Math.max(4, R * s * 1.2) * (i / n), [X(k.trail[i * 2 - 2]), Y(k.trail[i * 2 - 1]), X(k.trail[i * 2]), Y(k.trail[i * 2 + 1])])
  }
  const { ball: b, hand: h } = k
  if (b.show) {
    // far away it is drawn larger than it is, so it stops where its edge meets the wall, not where its middle would
    const z = Math.max(8, R * s)
    const shut = b.y > 0 && Math.abs(b.x) > HALF * k.gap - 0.01
    const by = Math.max(Y(b.y), top + z)
    g.save()
    g.translate(lim(X(b.x), l + z, r - z), shut ? Math.min(by, floor - z) : b.y < 0 ? Math.min(by, deep - z) : by)
    if (b.squash > 0.02 && !k.still) {
      const a = Math.atan2(-b.ny, b.nx)
      g.rotate(a)
      g.scale(1 - b.squash * 0.34, 1 + b.squash * 0.24)
      g.rotate(-a)
    }
    disc(g, '#8d1510', 0, 0, z)
    disc(g, RED, -z * 0.05, -z * 0.07, z * 0.9)
    g.strokeStyle = 'rgb(141 21 16 / 0.55)'
    g.lineWidth = Math.max(1, z * 0.07)
    g.beginPath()
    g.ellipse(-z * 0.05, -z * 0.05, z * 0.9, z * 0.34, 0.5, 0.1, 3.05)
    g.stroke()
    g.fillStyle = 'rgb(255 255 255 / 0.85)'
    g.beginPath()
    g.ellipse(-z * 0.36, -z * 0.42, z * 0.24, z * 0.14, -0.7, 0, 7)
    g.fill()
    g.restore()
  }
  if (k.claw.show) {
    g.save()
    g.translate(X(k.claw.x), Y(k.claw.y))
    claw(g, Math.max(s, k.box ? s : 110), k.claw.open)
    g.restore()
  }
  if (k.demo) {
    g.save()
    g.translate(X(k.demo.x), Y(k.demo.y))
    glove(g, Math.max(s, 150), 0, true)
    g.restore()
  }
  if (h.show > 0) {
    g.save()
    g.globalAlpha = h.show * (h.ghost ? 0.5 : 1)
    g.translate(X(h.x), Y(h.y))
    g.rotate(h.a + h.spin)
    glove(g, Math.max(s, 150), h.closed)
    g.restore()
  }
  // ------------------------------------------------ the door, seen from the side that is safe
  if (k.door > 0) {
    const y = k.door
    const o = y - H
    const hw = Math.min(W - 28, Math.max(320, (HALF * 2 + 1.4) * s))
    const [hx, hy, hh] = [(W - hw) / 2, 124, H - 124 - 156]
    g.fillStyle = '#efe3c8'
    g.beginPath()
    g.rect(0, o - 40, W, H + 40)
    g.roundRect(hx, o + hy, hw, hh, 22)
    g.fill('evenodd')
    g.fillStyle = INK
    g.beginPath()
    g.roundRect(hx - 9, o + hy - 9, hw + 18, hh + 18, 30)
    g.roundRect(hx, o + hy, hw, hh, 22)
    g.fill('evenodd')
    g.fillStyle = 'rgb(26 42 108 / 0.16)'
    for (let i = 0; i < 3; i++) g.fillRect(0, y - 34 - i * 40, W, 3)
    for (let i = 0; i <= 10; i++) disc(g, INK, 14 + ((W - 28) * i) / 10, y - 14, 3.5)
    g.fillStyle = INK
    g.fillRect(0, y - 4, W, 8)
    if (!k.still) (g.fillStyle = 'rgb(255 255 255 / 0.1)'), g.beginPath(), g.moveTo(hx + hw * 0.1, o + hy), g.lineTo(hx + hw * 0.26, o + hy), g.lineTo(hx + hw * 0.08, o + hy + hh), g.lineTo(hx, o + hy + hh), g.lineTo(hx, o + hy + hh * 0.55), g.fill()
  }
}
