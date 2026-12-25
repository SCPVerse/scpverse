// SCP-2264, this side: a stone chamber under a tower in London. Blue stone, iron, one work lamp. The door is the drawing:
// two faces back to back, and four hollows over them that fill with the colours of the work.
import { BONE, ease, INK, lim, mix, RED, rnd, SUN, TAU, type G } from './scp2264-folk'

export interface Place { W: number; H: number; tall: boolean; cx: number; top: number; foot: number; dw: number; table: number; vx: number; vy: number; vr: number; item: [number, number][]; iz: number }
/** Where things stand, for any screen. */
export function place(W: number, H: number): Place {
  const tall = W < 820 || W / H < 1
  const cx = tall ? W / 2 : W * 0.5
  const table = Math.round(H * (tall ? 0.655 : 0.745))
  const top = tall ? Math.round(94 + 1.1 * Math.max(25, Math.min(54, W * 0.073)) + Math.min(70, W * 0.086)) : Math.max(84, H * 0.105)
  const foot = table + 6
  const dw = Math.min((foot - top) * 0.7, tall ? W * 0.66 : 460)
  const vr = tall ? Math.min(44, H * 0.064) : H * 0.082
  const vy = table - vr * 0.92
  const iz = tall ? Math.min(86, (W - 24) / 4) : Math.min(128, H * 0.142)
  const iy = tall ? table + iz * 0.62 : table + iz * 0.42
  const item = [0, 1, 2, 3].map((i): [number, number] => (tall ? [W / 2 + (i - 1.5) * iz, iy] : [cx + (i < 2 ? -1 : 1) * (dw * 0.36 + iz * (i === 0 || i === 3 ? 1.55 : 0.55)), iy]))
  return { W, H, tall, cx, top, foot, dw, table, vx: cx, vy, vr, item, iz }
}

const STONE = '#7d97a4'
const STONE2 = '#6b8594'
const STONE3 = '#5a7484'
const IRON = '#2b3a44'
const IRON2 = '#40535f'
const IRON3 = '#1c272e'
const WOOD = '#6a4a35'
const WOOD2 = '#4d3425'

export function room(g: G, p: Place) {
  const { W, H, cx, top, foot, dw, table } = p
  g.fillStyle = STONE
  g.fillRect(0, 0, W, H)
  const rh = Math.max(34, H * 0.062)
  for (let r = 0; r * rh < table; r++) {
    let x = -rnd(r) * 90
    for (let i = 0; x < W; i++) {
      const w = rh * (1.5 + rnd(r * 31 + i) * 1.3)
      g.fillStyle = [STONE, STONE2, '#8aa3af', STONE][Math.floor(rnd(r * 17 + i * 5) * 4)]
      g.fillRect(x, r * rh, w, rh)
      g.strokeStyle = STONE3
      g.lineWidth = 2
      g.strokeRect(x, r * rh, w, rh)
      x += w
    }
  }
  // the arch it hangs in
  const o = dw * 0.13
  shape(g, cx, top - o, foot, dw + o * 2)
  g.fillStyle = '#a9bcc5'
  g.fill()
  g.strokeStyle = '#42596a'
  g.lineWidth = 2.5
  g.stroke()
  g.beginPath()
  const r1 = dw / 2, cy = top + r1
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI
    g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)
    g.lineTo(cx + Math.cos(a) * (r1 + o), cy + Math.sin(a) * (r1 + o))
  }
  for (let y = cy + rh; y < foot; y += rh) for (const s of [-1, 1]) (g.moveTo(cx + s * r1, y), g.lineTo(cx + s * (r1 + o), y))
  g.lineWidth = 2
  g.stroke()
  shape(g, cx, top, foot, dw)
  g.fillStyle = IRON3
  g.fill()
}
function shape(g: G, cx: number, top: number, foot: number, w: number) {
  g.beginPath()
  g.moveTo(cx - w / 2, foot)
  g.lineTo(cx - w / 2, top + w / 2)
  g.arc(cx, top + w / 2, w / 2, Math.PI, 0)
  g.lineTo(cx + w / 2, foot)
  g.closePath()
}

/** One of the two faces, looking left, on its own leaf. Drawn in a box 100 wide and 200 tall, its back at x = 100. */
function janus(g: G) {
  g.beginPath()
  g.moveTo(100, 52)
  g.bezierCurveTo(80, 40, 52, 46, 42, 66)
  g.bezierCurveTo(37, 76, 38, 84, 36, 90)
  g.quadraticCurveTo(28, 101, 24, 108)
  g.quadraticCurveTo(24, 112, 33, 112)
  g.quadraticCurveTo(29, 119, 34, 121)
  g.quadraticCurveTo(29, 126, 35, 131)
  g.bezierCurveTo(33, 140, 40, 146, 54, 143)
  g.bezierCurveTo(58, 152, 56, 162, 40, 174)
  g.lineTo(100, 174)
  g.closePath()
  g.fillStyle = IRON2
  g.fill()
  g.strokeStyle = '#8fa6b2'
  g.lineWidth = 1.6
  g.stroke()
  g.beginPath()
  // the eye, open; the brow; the ear
  g.moveTo(44, 92)
  g.quadraticCurveTo(51, 85, 59, 91)
  g.quadraticCurveTo(51, 97, 44, 92)
  g.moveTo(40, 82)
  g.quadraticCurveTo(50, 76, 62, 82)
  g.moveTo(80, 90)
  g.bezierCurveTo(90, 84, 92, 104, 81, 108)
  g.bezierCurveTo(78, 100, 84, 98, 80, 90)
  g.moveTo(35, 121)
  g.lineTo(47, 119)
  for (let i = 0; i < 6; i++) (g.moveTo(52 + i * 8, 49 - i * 0.4 + (i ? 0 : 3)), g.bezierCurveTo(58 + i * 7, 60, 60 + i * 7, 66, 57 + i * 8, 76))
  for (let i = 0; i < 5; i++) (g.moveTo(60 + i * 8, 172), g.lineTo(64 + i * 8, 150 + i * 1.5))
  g.lineWidth = 1.5
  g.stroke()
  g.beginPath()
  g.arc(52, 91, 2, 0, TAU)
  g.fillStyle = '#c6d6de'
  g.fill()
}

/** The door, `k` open. `done` is how many of the four hollows are full, and `fill` how far the next one is. */
export function door(g: G, p: Place, done: number, fill: number, k: number, t: number) {
  const { cx, top, foot, dw } = p
  g.save()
  shape(g, cx, top, foot, dw)
  g.clip()
  if (k > 0) {
    // the city: a flat yellow sky and black stars
    g.fillStyle = SUN
    g.fillRect(cx - dw / 2, top, dw, foot - top)
    g.fillStyle = INK
    for (let i = 0; i < 22; i++) {
      const [x, y, r] = [cx + (rnd(i) - 0.5) * dw, top + rnd(i + 30) * (foot - top) * 0.7, dw * (0.007 + rnd(i + 60) * 0.022)]
      g.beginPath()
      for (let j = 0; j < 10; j++) g.lineTo(x + Math.cos(j * 0.628 + i + t * 0.05) * (j % 2 ? r * 0.35 : r), y + Math.sin(j * 0.628 + i + t * 0.05) * (j % 2 ? r * 0.35 : r))
      g.fill()
    }
    const y = mix(top, foot, 0.8)
    g.fillRect(cx - dw / 2, y, dw, foot - y)
    // far off, a palace that is the right way up on all four sides
    const s = dw * 0.13
    g.save()
    g.translate(cx, mix(top, foot, 0.5))
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2)
      g.fillStyle = BONE
      g.strokeStyle = INK
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(-s, -s)
      g.lineTo(-s, -s * 1.7)
      g.lineTo(-s * 0.5, -s * 1.15)
      g.lineTo(0, -s * 2.1)
      g.lineTo(s * 0.5, -s * 1.15)
      g.lineTo(s, -s * 1.7)
      g.lineTo(s, -s)
      g.closePath()
      g.fill()
      g.stroke()
    }
    g.restore()
  }
  const hw = dw / 2
  for (const s of [-1, 1]) {
    g.save()
    g.translate(cx + s * hw, 0)
    // it swings away from the middle
    g.transform(s * -(1 - ease(k) * 0.84), 0, 0, 1, 0, 0)
    const lean = ease(k) * 0.1
    g.transform(1, lean, 0, 1, 0, 0)
    g.fillStyle = IRON
    g.fillRect(0, top - 40, hw, foot - top + 80)
    g.strokeStyle = IRON3
    g.lineWidth = Math.max(2, dw * 0.012)
    g.strokeRect(dw * 0.03, top - 20, hw - dw * 0.045, foot - top + 60)
    const z = (hw * 0.98) / 100
    g.save()
    // the faces look over the glass: their shoulders end where the pipe goes in
    g.translate(hw - 100 * z, p.vy - p.vr * 2.62 - 174 * z)
    g.scale(z, z)
    janus(g)
    g.restore()
    g.fillStyle = IRON3
    for (let i = 0; i < 9; i++) (g.beginPath(), g.arc(dw * 0.034, mix(top + dw * 0.42, foot, i / 8), dw * 0.011, 0, TAU), g.fill())
    g.restore()
  }
  g.restore()
  // the four hollows, on the arch, where the door cannot take them away
  const r = dw / 2 + dw * 0.065
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (1.23 + i * 0.18)
    const [x, y] = [cx + Math.cos(a) * r, top + dw / 2 + Math.sin(a) * r]
    const q = dw * 0.05
    g.beginPath()
    g.arc(x, y, q, 0, TAU)
    g.fillStyle = '#42596a'
    g.fill()
    const f = i < done ? 1 : i === done ? lim(fill) : 0
    if (f) {
      g.save()
      g.clip()
      g.fillStyle = [INK, BONE, SUN, RED][i]
      g.fillRect(x - q, y + q - q * 2 * f, q * 2, q * 2)
      g.restore()
    }
    g.beginPath()
    g.arc(x, y, q, 0, TAU)
    g.strokeStyle = '#2d404c'
    g.lineWidth = Math.max(2, dw * 0.01)
    g.stroke()
  }
}

/** The table, and the light from the open door on it. */
export function table(g: G, p: Place, k: number) {
  const { W, H, cx, dw, table: y } = p
  const d = p.tall ? 26 : p.iz * 0.92
  g.fillStyle = WOOD
  g.fillRect(0, y, W, d + (p.tall ? p.iz * 0.75 : 0))
  const yy = y + d + (p.tall ? p.iz * 0.75 : 0)
  g.fillStyle = WOOD2
  g.fillRect(0, yy, W, H - yy)
  g.fillStyle = '#3b2719'
  g.fillRect(0, yy, W, 5)
  g.strokeStyle = '#5a3d2b'
  g.lineWidth = 2
  g.beginPath()
  for (let i = 0; i < 5; i++) {
    const v = mix(y + 8, yy - 6, i / 4)
    g.moveTo(0, v)
    g.bezierCurveTo(W * 0.3, v + (rnd(i) - 0.5) * 9, W * 0.6, v + (rnd(i + 5) - 0.5) * 9, W, v)
  }
  g.stroke()
  if (k > 0) {
    g.fillStyle = `rgb(240 189 30 / ${(0.55 * ease(k)).toFixed(2)})`
    g.beginPath()
    g.moveTo(cx - dw * 0.4, y)
    g.lineTo(cx + dw * 0.4, y)
    g.lineTo(cx + dw * 0.72, yy)
    g.lineTo(cx - dw * 0.72, yy)
    g.closePath()
    g.fill()
  }
}

/** The glass vessel, its pipe to the door, and what is in it. `mud` clouds it when the order is wrong. */
export function vessel(g: G, p: Place, c: string, c2: string, rise: number, mud: number, heat: number, t: number, hot: boolean) {
  const { vx: x, vy: y, vr: r } = p
  g.lineJoin = g.lineCap = 'round'
  // the pipe leaves the shoulder and goes up into the seam between the two faces
  for (const [w, c] of [[0.34, '#24323b'], [0.2, '#a77b45']] as const) {
    g.strokeStyle = c
    g.lineWidth = r * w
    g.beginPath()
    g.moveTo(x - r * 0.62, y - r * 0.62)
    g.bezierCurveTo(x - r * 1.5, y - r * 1.5, x - r * 1.2, y - r * 2.9, x, y - r * 2.35)
    g.stroke()
  }
  g.fillStyle = '#a77b45'
  g.strokeStyle = '#24323b'
  g.lineWidth = 2
  g.beginPath()
  g.arc(x, y - r * 2.35, r * 0.32, 0, TAU)
  g.fill()
  g.stroke()
  // an iron ring on three feet
  g.strokeStyle = IRON3
  g.lineWidth = r * 0.13
  g.beginPath()
  for (const s of [-1, 0, 1]) (g.moveTo(x + s * r * 0.8, y + r * 0.62), g.lineTo(x + s * r * 1.02, y + r * 1.5))
  g.moveTo(x - r * 1.02, y + r * 0.6)
  g.lineTo(x + r * 1.02, y + r * 0.6)
  g.stroke()
  const glass = () => {
    g.beginPath()
    g.moveTo(x - r * 0.42, y - r * 1.72)
    g.quadraticCurveTo(x - r * 0.24, y - r * 1.6, x - r * 0.24, y - r * 1.4)
    g.lineTo(x - r * 0.24, y - r * 0.92)
    g.arc(x, y, r * 0.96, -Math.PI / 2 - 0.26, -Math.PI / 2 + 0.26, true)
    g.lineTo(x + r * 0.24, y - r * 1.4)
    g.quadraticCurveTo(x + r * 0.24, y - r * 1.6, x + r * 0.42, y - r * 1.72)
    g.closePath()
  }
  glass()
  g.fillStyle = '#c4dbe3'
  g.fill()
  g.save()
  glass()
  g.clip()
  const lv = y - r * 0.36
  g.fillStyle = c
  g.fillRect(x - r, lv, r * 2, r * 2)
  if (rise > 0) {
    // the new colour comes up from the bottom, in one curl
    g.fillStyle = c2
    g.beginPath()
    g.moveTo(x - r, y + r)
    const e = mix(y + r, lv - 1, ease(rise))
    for (let i = 0; i <= 12; i++) g.lineTo(x - r + (i / 12) * r * 2, rise >= 1 ? lv : e + Math.sin(i * 1.1 + t * 3) * r * 0.12 * Math.sin(Math.PI * lim(rise)))
    g.lineTo(x + r, y + r)
    g.fill()
  }
  if (mud > 0) {
    g.fillStyle = '#6f6a5c'
    g.globalAlpha = Math.sin(Math.PI * lim(mud))
    g.fillRect(x - r, lv, r * 2, r * 2)
    g.globalAlpha = 1
  }
  if (heat > 0) {
    g.fillStyle = '#c4dbe3'
    for (let i = 0; i < 6; i++) {
      const q = (t * 0.7 + rnd(i)) % 1
      g.beginPath()
      g.arc(x + (rnd(i + 9) - 0.5) * r * 1.3, mix(y + r * 0.8, lv + 4, q), r * 0.05 * heat * (0.6 + rnd(i + 3)), 0, TAU)
      g.fill()
    }
  }
  g.restore()
  glass()
  g.strokeStyle = hot ? '#fff' : '#24323b'
  g.lineWidth = hot ? 5 : 2.5
  g.stroke()
  g.strokeStyle = '#f2fafc'
  g.lineWidth = r * 0.07
  g.beginPath()
  g.arc(x, y, r * 0.76, Math.PI * 1.08, Math.PI * 1.36)
  g.stroke()
}

/** The four things on the table, `z` tall, standing at x, y (their middle). `on` tips or lights them. */
export function item(g: G, i: number, x: number, y: number, z: number, on: number, t: number, used: boolean) {
  g.save()
  g.translate(x, y)
  g.scale(z / 100, z / 100)
  g.lineJoin = g.lineCap = 'round'
  g.strokeStyle = '#1d2830'
  g.lineWidth = 3
  const flame = (fx: number, fy: number, s: number) => {
    const w = Math.sin(t * 5) * 2.4
    for (const [k, c] of [[1, '#e2682a'], [0.6, '#ffd873']] as const) {
      g.beginPath()
      g.moveTo(fx - 9 * s * k, fy)
      g.bezierCurveTo(fx - 13 * s * k, fy - 14 * s * k, fx - 2 * s, fy - 18 * s * k, fx + w * s, fy - 36 * s * k)
      g.bezierCurveTo(fx + 4 * s, fy - 20 * s * k, fx + 14 * s * k, fy - 12 * s * k, fx + 9 * s * k, fy)
      g.closePath()
      g.fillStyle = c
      g.fill()
    }
  }
  if (i === 0) {
    // a brazier
    if (!used || on) flame(-11, 2, 0.8), flame(12, 2, 0.9), flame(0, 4, 1.2)
    g.beginPath()
    g.moveTo(-32, 0)
    g.lineTo(32, 0)
    g.quadraticCurveTo(28, 26, 12, 28)
    g.lineTo(-12, 28)
    g.quadraticCurveTo(-28, 26, -32, 0)
    g.closePath()
    g.fillStyle = '#a77b45'
    g.fill()
    g.stroke()
    g.beginPath()
    for (const s of [-1, 1]) (g.moveTo(s * 14, 28), g.lineTo(s * 20, 42))
    g.moveTo(-24, 9)
    g.lineTo(24, 9)
    g.stroke()
  } else if (i === 1) {
    // a jug of rain
    g.rotate(on * -0.95)
    g.beginPath()
    g.moveTo(-13, -34)
    g.lineTo(-24, -38)
    g.quadraticCurveTo(-14, -22, -24, 0)
    g.quadraticCurveTo(-34, 30, -16, 42)
    g.lineTo(18, 42)
    g.quadraticCurveTo(34, 28, 22, 0)
    g.quadraticCurveTo(12, -20, 16, -36)
    g.closePath()
    g.fillStyle = '#dfe9ec'
    g.fill()
    g.stroke()
    g.beginPath()
    g.moveTo(17, -26)
    g.bezierCurveTo(42, -30, 44, 8, 26, 12)
    g.lineWidth = 5
    g.stroke()
    g.lineWidth = 3
    g.strokeStyle = '#3f7fa8'
    g.beginPath()
    for (const [a, b] of [[-12, 2], [2, -6], [12, 8], [-4, 18], [8, 24]]) (g.moveTo(a, b), g.lineTo(a - 3, b + 8))
    g.stroke()
  } else if (i === 2) {
    // a lamp with a handle, for the road
    g.beginPath()
    g.arc(0, -28, 17, Math.PI, 0)
    g.lineWidth = 4
    g.stroke()
    g.lineWidth = 3
    g.fillStyle = '#a77b45'
    g.beginPath()
    g.moveTo(-20, -18)
    g.lineTo(0, -34)
    g.lineTo(20, -18)
    g.closePath()
    g.fill()
    g.stroke()
    g.fillStyle = '#ffe9a8'
    g.fillRect(-16, -18, 32, 48)
    g.strokeRect(-16, -18, 32, 48)
    flame(0, 24, 0.95)
    g.beginPath()
    g.moveTo(0, -18)
    g.lineTo(0, 30)
    g.lineWidth = 2
    g.stroke()
    g.lineWidth = 3
    g.fillStyle = '#a77b45'
    g.fillRect(-22, 30, 44, 11)
    g.strokeRect(-22, 30, 44, 11)
  } else {
    // the vial, with its label blacked out
    g.rotate(on * -1.9)
    g.beginPath()
    g.moveTo(-8, -30)
    g.lineTo(-8, -16)
    g.bezierCurveTo(-24, -8, -22, 20, -20, 40)
    g.lineTo(20, 40)
    g.bezierCurveTo(22, 20, 24, -8, 8, -16)
    g.lineTo(8, -30)
    g.closePath()
    g.fillStyle = '#d5e4ea'
    g.fill()
    if (!used) {
      g.save()
      g.clip()
      g.fillStyle = '#8f2430'
      g.fillRect(-26, -4, 52, 50)
      g.restore()
    }
    g.stroke()
    if (!on) {
      g.fillStyle = '#b08454'
      g.fillRect(-7, -41, 14, 14)
      g.strokeRect(-7, -41, 14, 14)
    }
    g.fillStyle = '#f7f3e6'
    g.fillRect(-18, 6, 36, 22)
    g.strokeRect(-18, 6, 36, 22)
    g.fillStyle = '#111'
    g.fillRect(-14, 11, 28, 4.6)
    g.fillRect(-14, 18.4, 20, 4.6)
  }
  g.restore()
}
