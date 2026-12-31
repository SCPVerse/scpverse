// SCP-2295: the bear, its basket and its scarf.
import { type Fab, type G2, paint, type Pt, rng, sheet } from './cloth'

// ------------------------------------------------------------------ the bear
export interface Bear {
  x: number; y: number; sit: number; tilt: number; nod: number; eye: number; mouth: number; armL: number; armR: number; lean: number
  step: number; walk: number; climb: number; sag: number; cry: number
  /** belly, leg, arm: what is there now. null is stuffing. */
  own: (Fab | null)[]
  tool: '' | 'scissors' | 'needle' | 'hook' | 'choc' | 'cloth'
  cloth: Fab
  snip: number
}
const BS = 420
export function chocolate(h: G2) {
  h.fillStyle = '#5a2c1a'
  h.beginPath()
  h.roundRect(-20, -66, 40, 76, 5)
  h.fill()
  h.strokeStyle = '#8c4c2c'
  h.lineWidth = 2
  h.stroke(new Path2D('M0-64V-34M-18-49H18'))
  h.fillStyle = '#f2ead8'
  h.fill(new Path2D('M-23-36-14-31-6-37 3-31 12-37 23-32V12H-23z'))
  h.fillStyle = '#e2283f'
  h.fill(new Path2D('M0 2C-14-8-10-20-3-18Q0-17 0-14 0-17 3-18C10-20 14-8 0 2z'))
}
let layer: [HTMLCanvasElement, G2] | null = null
/** Paws, in bear units from its feet: filled in by drawBear, used for tools and thread. */
export const paw: { l: Pt; r: Pt } = { l: [0, 0], r: [0, 0] }
export function drawBear(g: G2, b: Bear, s: number, night: number, reach: Pt | null, now: number, calm: boolean) {
  layer ??= sheet(BS * 2, BS * 2)
  const [c, h] = layer
  h.setTransform(1, 0, 0, 1, 0, 0)
  h.clearRect(0, 0, c.width, c.height)
  h.setTransform(2, 0, 0, 2, BS, BS * 2 - 60)
  h.lineCap = h.lineJoin = 'round'
  const sw = b.walk * Math.sin(b.step)
  const up = -62 * (1 - b.sit) - 10 + Math.abs(sw) * -5 + (calm ? 0 : Math.sin(now / 900) * 0.8)
  h.rotate(b.lean + sw * 0.06)
  const fill = (p: Path2D, f: Fab | null, sc = 0.62) => {
    h.save()
    h.clip(p)
    if (f) {
      h.fillStyle = paint(h, f, sc)
      h.fill(p)
    } else {
      // where cloth was: stuffing
      h.fillStyle = '#eef0fb'
      h.fill(p)
      const r = rng(8)
      for (let i = 0; i < 60; i++) {
        h.fillStyle = r() > 0.5 ? 'rgb(255 255 255 / 0.95)' : 'rgb(188 196 228 / 0.75)'
        h.beginPath()
        h.arc(-90 + r() * 180, -190 + r() * 210, 4 + r() * 7, 0, 7)
        h.fill()
      }
    }
    h.restore()
  }
  const seam = (p: Path2D, c2 = '#fff6e4', w = 2) => {
    h.setLineDash([5, 5])
    h.lineWidth = w
    h.strokeStyle = c2
    h.stroke(p)
    h.setLineDash([])
  }
  const round = (p: Path2D, x: number, y: number, r: number) => {
    h.save()
    h.clip(p)
    const f = h.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.12)
    f.addColorStop(0, 'rgb(255 248 230 / 0.36)')
    f.addColorStop(0.45, 'rgb(255 248 230 / 0)')
    f.addColorStop(1, 'rgb(40 10 50 / 0.5)')
    h.fillStyle = f
    h.fillRect(x - r * 2, y - r * 2, r * 4, r * 4)
    h.restore()
  }
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number) => {
    const a = Math.atan2(y1 - y0, x1 - x0)
    const p = new Path2D()
    p.arc(x0, y0, w * 0.46, a + Math.PI / 2, a - Math.PI / 2)
    p.arc(x1, y1, w * 0.54, a - Math.PI / 2, a + Math.PI / 2)
    p.closePath()
    return p
  }
  // legs
  const legs = [-1, 1].map((d) => {
    const lift = Math.max(0, d * sw) * 16 * b.walk
    const x1 = d * (38 + b.sit * 14)
    const y1 = -22 - lift - b.climb * (d * Math.sin(b.step) + 1) * 12
    return { d, x1, y1, p: limb(d * 30, up - 4, x1, y1, 46) }
  })
  const drawLegs = () => legs.forEach(({ d, x1, y1, p }) => {
    fill(p, d < 0 ? b.own[1] : 'ticking')
    round(p, x1, y1, 34)
    const foot = new Path2D()
    foot.ellipse(x1 + d * 2, y1 + 4 - b.sit * 2, 25 + b.sit * 3, 17 + b.sit * 11, d * 0.2, 0, 7)
    fill(foot, 'cream', 0.5)
    round(foot, x1, y1, 30)
    seam(foot, '#a34d2e', 1.6)
  })
  if (b.sit < 0.5) drawLegs()
  // body
  const body = new Path2D()
  body.ellipse(0, up - 50, 60, 66, 0, 0, 7)
  fill(body, 'fawn')
  h.save()
  h.clip(body)
  const side = new Path2D(`M4 ${up - 124}C-6 ${up - 80} 10 ${up - 40} 0 ${up + 24}H80V${up - 124}z`)
  fill(side, 'rust')
  const belly = new Path2D(`M-64 ${up - 60}C-40 ${up - 72} -8 ${up - 68} 14 ${up - 56}C24 ${up - 32} 18 ${up - 4} 4 ${up + 22}H-70z`)
  fill(belly, b.own[0])
  seam(side)
  seam(belly, b.own[0] ? '#fff6e4' : '#8fa0d8', b.own[0] ? 2 : 2.6)
  h.restore()
  round(body, 0, up - 50, 68)
  // the pin, on its own left
  h.save()
  h.translate(29, up - 76)
  h.scale(1.25, 1.25)
  h.lineWidth = 1.6
  h.fillStyle = '#c3cbe6'
  h.fill(new Path2D('M-3-15h5v8h-5zM4-13l5-3 2 4-5 4z'))
  h.fillStyle = '#e2283f'
  h.strokeStyle = '#ffd9a0'
  const pin = new Path2D('M-8-6C-12 0-8 9 3 15 10 9 12 0 8-6 5-10-3-11-8-6z')
  h.fill(pin)
  h.stroke(pin)
  h.strokeStyle = '#7c0f28'
  h.lineWidth = 1.2
  h.stroke(new Path2D('M-2-6C2 0-2 5 3 11M1-1 6-3M0 4-5 1'))
  h.fillStyle = 'rgb(255 255 255 / 0.8)'
  h.fillRect(-6, -4, 2.5, 4)
  h.restore()
  // sitting, the feet come towards you
  if (b.sit >= 0.5) drawLegs()
  // arms
  const sh: Pt[] = [[-48, up - 92], [48, up - 92]]
  const arms = [b.armL, b.armR].map((a, i) => {
    const d = i ? 1 : -1
    const cl = b.climb * (0.5 + 0.5 * Math.sin(b.step + (i ? Math.PI : 0)))
    let ang = Math.PI / 2 - d * (a + b.climb * (1.9 + cl * 0.7) + b.walk * (1 - b.climb) * Math.sin(b.step + (i ? 0 : Math.PI)) * 0.35)
    let L = 66
    if (i && reach) {
      const x = (reach[0] - b.x) / s - sh[1][0]
      const y = (reach[1] - b.y) / s - sh[1][1]
      ang = Math.atan2(y, x)
      L = Math.max(50, Math.min(116, Math.hypot(x, y)))
    }
    const e: Pt = [sh[i][0] + Math.cos(ang) * L, sh[i][1] + Math.sin(ang) * L]
    paw[i ? 'r' : 'l'] = e
    return { i, e, p: limb(sh[i][0], sh[i][1], e[0], e[1], 37) }
  })
  const drawArm = (k: number) => {
    const { i, e, p } = arms[k]
    fill(p, i ? 'fawn' : b.own[2])
    round(p, (sh[i][0] + e[0]) / 2, (sh[i][1] + e[1]) / 2, 46)
    if (!i && !b.own[2]) seam(p, '#8fa0d8', 2.4)
    const pad = new Path2D()
    pad.ellipse(e[0], e[1], 13, 12, 0, 0, 7)
    fill(pad, 'cream', 0.5)
    seam(pad, '#a34d2e', 1.4)
  }
  drawArm(0)
  const front = b.climb > 0.4 || !!reach || b.armR > 1.4
  if (!front) drawArm(1)
  // head
  h.save()
  const hy = up - 146 + b.sag * 10 + b.nod * 6
  h.translate(0, hy + 44)
  h.rotate(b.tilt)
  h.translate(0, -44)
  for (const d of [-1, 1]) {
    const ear = new Path2D()
    ear.arc(d * 45, -41, 24, 0, 7)
    fill(ear, d < 0 ? 'calico' : 'fawn')
    round(ear, d * 45, -41, 25)
    const inn = new Path2D()
    inn.arc(d * 44, -38, 13, 0, 7)
    fill(inn, 'cream')
  }
  const head = new Path2D()
  head.ellipse(0, 0, 65, 55, 0, 0, 7)
  fill(head, 'fawn')
  h.save()
  h.clip(head)
  const brow = new Path2D('M-70-60H-6C-14-30-22-10-70 2z')
  fill(brow, 'gingham')
  seam(brow)
  const cheek = new Path2D('M30 60C28 34 44 14 70 8V60z')
  fill(cheek, 'plum')
  seam(cheek)
  h.restore()
  round(head, 0, 0, 68)
  const muz = new Path2D()
  muz.ellipse(0, 19, 30, 23 + b.mouth * 4, 0, 0, 7)
  fill(muz, 'cream', 0.5)
  round(muz, 0, 19, 32)
  h.strokeStyle = '#3d2320'
  h.lineWidth = 2.6
  if (b.mouth > 0.05) {
    h.fillStyle = '#3a1022'
    h.beginPath()
    h.ellipse(0, 30, 11, 11 * b.mouth, 0, 0, 7)
    h.fill()
    h.stroke()
  } else h.stroke(new Path2D(b.cry > 0.1 ? 'M0 16V26M-10 33Q0 25 10 33' : 'M0 16V26M-11 27Q-6 33 0 26 6 33 11 27'))
  h.fillStyle = '#3d2320'
  h.fill(new Path2D('M-10 6H10Q11 15 0 18-11 15-10 6z'))
  h.fillStyle = 'rgb(255 255 255 / 0.5)'
  h.fillRect(-6, 8, 7, 2.5)
  for (const d of [-1, 1]) {
    const x = d * 26
    h.save()
    h.translate(x, -9)
    if (b.eye < 0.4) {
      h.lineWidth = 3
      h.stroke(new Path2D('M-9 0Q0 7 9 0M-7 4-9 8M0 5V9M7 4 9 8'))
    } else {
      h.scale(1, b.eye)
      h.fillStyle = d < 0 ? '#241a2c' : '#5a2f1c'
      h.beginPath()
      h.arc(0, 0, 10, 0, 7)
      h.fill()
      h.strokeStyle = 'rgb(255 255 255 / 0.3)'
      h.lineWidth = 1.5
      h.beginPath()
      h.arc(0, 0, 7, 0, 7)
      h.stroke()
      h.fillStyle = '#fff6e4'
      for (const [u, v] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) h.fillRect(u - 0.9, v - 0.9, 1.8, 1.8)
      h.fillStyle = '#fff'
      h.beginPath()
      h.arc(-4, -5, 2.2, 0, 7)
      h.fill()
    }
    h.restore()
    if (b.cry > 0.05) {
      const t = calm ? 0.5 : (now / 900 + (d > 0 ? 0.5 : 0)) % 1
      h.fillStyle = `rgb(170 220 255 / ${b.cry * (1 - t * 0.6)})`
      h.beginPath()
      h.ellipse(x + d * 3, 4 + t * 34, 4, 5.5, 0, 0, 7)
      h.fill()
    }
  }
  h.restore()
  // bow
  h.save()
  h.translate(0, up - 100 + b.sag * 4)
  h.fillStyle = '#d6334a'
  h.strokeStyle = '#8c1430'
  h.lineWidth = 2
  const bow = new Path2D('M-4 0C-16-18-34-16-34-2-34 14-16 14-4 4zM4 0C16-18 34-16 34-2 34 14 16 14 4 4zM-4 6-16 30-6 27 0 10 7 28 16 30 4 6z')
  h.fill(bow)
  h.stroke(bow)
  h.beginPath()
  h.roundRect(-8, -6, 16, 15, 5)
  h.fill()
  h.stroke()
  h.restore()
  if (front) drawArm(1)
  // what it holds
  h.save()
  const [px, py] = paw.r
  h.translate(px, py)
  if (b.tool === 'scissors') {
    h.rotate(-0.5)
    for (const d of [-1, 1]) {
      h.save()
      h.rotate(d * (0.12 + b.snip * 0.4))
      h.fillStyle = '#dfe6f7'
      h.strokeStyle = '#59658f'
      h.lineWidth = 1.6
      const bl = new Path2D('M-4-8 0-52 5-8z')
      h.fill(bl)
      h.stroke(bl)
      h.strokeStyle = '#d6334a'
      h.lineWidth = 5
      h.beginPath()
      h.ellipse(d * 7, 8, 7, 10, 0, 0, 7)
      h.stroke()
      h.restore()
    }
  } else if (b.tool === 'hook') {
    h.rotate(-0.7)
    h.strokeStyle = '#f0c95a'
    h.lineWidth = 4.5
    h.stroke(new Path2D('M0 12V-30Q0-37-6-34'))
  } else if (b.tool === 'needle') {
    h.rotate(-0.7)
    h.strokeStyle = '#f4f7ff'
    h.lineWidth = 3
    h.stroke(new Path2D('M0 8V-30'))
    h.strokeStyle = '#7280ac'
    h.lineWidth = 1
    h.stroke(new Path2D('M1.500 8V-28'))
  } else if (b.tool === 'cloth') {
    const p = new Path2D('M-24-26 22-30 27 22-20 27z')
    fill(p, b.cloth, 0.6)
    seam(p)
  } else if (b.tool === 'choc') {
    h.rotate(-0.12)
    chocolate(h)
  }
  h.restore()
  // the light of the room falls on all of it at once
  h.save()
  h.setTransform(1, 0, 0, 1, 0, 0)
  h.globalCompositeOperation = 'source-atop'
  const l = h.createLinearGradient(0, 0, c.width, c.height)
  l.addColorStop(0, `rgb(38 44 130 / ${0.24 * night})`)
  l.addColorStop(1, `rgb(20 22 84 / ${0.42 * night})`)
  h.fillStyle = l
  h.fillRect(0, 0, c.width, c.height)
  h.restore()
  g.save()
  g.translate(b.x, b.y)
  g.scale(s, s)
  g.shadowColor = 'rgb(8 8 46 / 0.55)'
  g.shadowBlur = 20
  g.shadowOffsetX = -10
  g.shadowOffsetY = 8
  g.drawImage(c, -BS / 2, -BS + 30, BS, BS)
  g.restore()
}
export function basket(g: G2, x: number, y: number, s: number, cloth: Fab[]) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  cloth.slice(0, 5).forEach((f, i) => {
    g.save()
    g.translate(-34 + i * 22, -46 - (i % 2) * 8)
    if (f === 'yarn') {
      g.fillStyle = '#d9527a'
      g.beginPath()
      g.arc(0, -4, 25, 0, 7)
      g.fill()
      g.clip()
      g.lineWidth = 2.6
      for (let q = -5; q < 6; q++) {
        g.strokeStyle = q % 2 ? '#ff9ab4' : '#b8385f'
        g.beginPath()
        g.ellipse(q * 5, -4 + q * 2, 11, 30, 0.7, 0, 7)
        g.stroke()
      }
      g.restore()
      return
    }
    g.rotate((i - 1.5) * 0.2)
    const p = new Path2D('M-16-22Q0-34 16-22L18 34H-18z')
    g.save()
    g.clip(p)
    g.fillStyle = paint(g, f, 0.7)
    g.fill(p)
    g.fillStyle = 'rgb(20 16 70 / 0.26)'
    g.fillRect(6, -40, 20, 90)
    g.restore()
    g.restore()
  })
  const b = new Path2D('M-62-44H62L50 0Q0 8-50 0z')
  g.shadowColor = 'rgb(8 8 46 / 0.6)'
  g.shadowBlur = 16
  g.shadowOffsetY = 6
  g.fillStyle = '#a8794a'
  g.fill(b)
  g.shadowColor = 'transparent'
  g.save()
  g.clip(b)
  for (let r = 0; r < 4; r++) for (let i = -6; i < 7; i++) {
    g.fillStyle = (r + i) % 2 ? '#c2935d' : '#8b5f36'
    g.beginPath()
    g.roundRect(i * 11 - 5, -42 + r * 12, 12, 10, 4)
    g.fill()
  }
  const f = g.createLinearGradient(-60, 0, 60, 0)
  f.addColorStop(0, 'rgb(255 240 210 / 0.24)')
  f.addColorStop(1, 'rgb(22 18 80 / 0.6)')
  g.fillStyle = f
  g.fillRect(-70, -50, 140, 70)
  g.restore()
  g.fillStyle = '#b98a55'
  g.beginPath()
  g.roundRect(-66, -51, 132, 11, 5)
  g.fill()
  g.restore()
}
/** Your scarf, lying over the blanket from the left. n is how many squares are left of it. */
export function scarf(g: G2, x: number, y: number, s: number, n: number, now: number, pull: number, calm: boolean) {
  const L = 60 + n * 46
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.rotate(-0.07)
  const w = calm ? 0 : Math.sin(now / 1100) * 2
  const p = new Path2D(`M-40-34C${L * 0.3}-46 ${L * 0.6}-22 ${L}-36L${L + 4 + pull * 0.3} ${36 + w}C${L * 0.6} 50 ${L * 0.3} 26-40 42z`)
  g.save()
  g.shadowColor = 'rgb(8 8 46 / 0.6)'
  g.shadowBlur = 16
  g.shadowOffsetY = 8
  g.fillStyle = '#ef7f2b'
  g.fill(p)
  g.restore()
  g.save()
  g.clip(p)
  g.rotate(Math.PI / 2)
  g.fillStyle = paint(g, 'scarf', 0.95)
  g.fillRect(-60, -L - 40, 130, L + 120)
  g.rotate(-Math.PI / 2)
  const f = g.createLinearGradient(0, -40, 0, 46)
  f.addColorStop(0, 'rgb(255 255 255 / 0.22)')
  f.addColorStop(0.4, 'rgb(20 16 70 / 0)')
  f.addColorStop(1, 'rgb(20 16 70 / 0.5)')
  g.fillStyle = f
  g.fillRect(-60, -60, L + 100, 130)
  g.restore()
  g.lineCap = 'round'
  for (let i = 0; i < 8; i++) {
    const yy = -30 + i * 9.3
    g.strokeStyle = i % 2 ? '#fff0d3' : '#ef7f2b'
    g.lineWidth = 4.4
    g.beginPath()
    g.moveTo(L + 2 + pull * 0.3, yy)
    g.quadraticCurveTo(L + 16 + pull * 0.6, yy + w * 1.6, L + 28 + pull * (0.7 + (i % 3) * 0.1), yy + 5 + (i % 3) * 3 + w * 2)
    g.stroke()
  }
  g.restore()
  return x + (L + 10) * s
}
