// SCP-1609: Anselmo, who has looked after the bed for years, from the waist up behind the flowers. Joints and a few
// numbers; whoever draws him moves the numbers. And the gate, with its three hooks.
type G = CanvasRenderingContext2D
export type Pose = 'rest' | 'bow' | 'low' | 'ear' | 'point' | 'away' | 'wave'
interface Man { bow: number; hat: number; turn: number; ex: number; ey: number; hx: number; hy: number; tilt: number; lid: number }
const P: Record<Pose, Man> = {
  rest: { bow: 0, hat: 0, turn: -0.35, ex: -62, ey: -78, hx: -40, hy: -18, tilt: 0, lid: 0.35 },
  bow: { bow: 1, hat: 1, turn: -0.5, ex: -66, ey: -84, hx: -22, hy: -88, tilt: 0.1, lid: 0.8 },
  low: { bow: 0.35, hat: 0, turn: -0.5, ex: -76, ey: -86, hx: -100, hy: -40, tilt: 0.05, lid: 0.45 },
  ear: { bow: 0, hat: 0, turn: 0.75, ex: -64, ey: -80, hx: -42, hy: -20, tilt: 0.1, lid: 0.5 },
  point: { bow: 0.1, hat: 0, turn: -0.75, ex: -82, ey: -112, hx: -124, hy: -142, tilt: -0.04, lid: 0.15 },
  away: { bow: 0.2, hat: 0, turn: 0.95, ex: -58, ey: -78, hx: -30, hy: -30, tilt: 0.08, lid: 0.7 },
  wave: { bow: 0.1, hat: 1, turn: -0.4, ex: -92, ey: -128, hx: -112, hy: -196, tilt: -0.05, lid: 0.4 },
}
export class Anselmo {
  now: Man = { ...P.rest }
  to: Pose = 'rest'
  talk = 0
  private t = 0
  be(p: Pose, atOnce = false) {
    this.to = p
    if (atOnce) this.now = { ...P[p] }
  }
  step(dt: number, calm: boolean) {
    this.t += dt
    const q = calm ? 1 : 1 - Math.exp(-dt * 3.4)
    for (const k of Object.keys(this.now) as (keyof Man)[]) this.now[k] += (P[this.to][k] - this.now[k]) * q
  }
  /** x, y: the middle of his belt. u: 1 is a man 300 pixels tall from the belt to the top of the hat. */
  draw(g: G, x: number, y: number, u: number, calm: boolean) {
    const m = this.now
    const breath = calm ? 0 : Math.sin(this.t * 1.3) * 1.4
    const jaw = this.talk && !calm ? Math.abs(Math.sin(this.t * 9)) * 2.6 : 0
    g.save()
    g.translate(x, y)
    g.scale(u, u)
    g.lineCap = g.lineJoin = 'round'
    const limb = (c: string, w: number, ...p: number[]) => {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.moveTo(p[0], p[1])
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
      g.stroke()
    }
    const blob = (c: string, x: number, y: number, rx: number, ry: number, r = 0) => {
      g.fillStyle = c
      g.beginPath()
      g.ellipse(x, y, rx, ry, r, 0, 7)
      g.fill()
    }
    // the rake he leans on, and the arm that holds it
    limb('#6d4a2a', 7, 84, -176, 78, 60)
    limb('#9a6c3e', 3, 82.5, -176, 76.5, 60)
    const sx = m.bow * -10
    const sy = -146 + m.bow * 9 + breath
    // body
    g.fillStyle = '#d58f3a'
    g.beginPath()
    g.moveTo(-52, 60)
    g.bezierCurveTo(-60, -20, -64 + sx, -90, -58 + sx, sy + 16)
    g.quadraticCurveTo(-50 + sx, sy - 6, -20 + sx, sy - 12)
    g.lineTo(20 + sx, sy - 12)
    g.quadraticCurveTo(52 + sx, sy - 6, 60 + sx, sy + 16)
    g.bezierCurveTo(66 + sx, -90, 60, -20, 54, 60)
    g.fill()
    g.save()
    g.clip()
    g.fillStyle = 'rgb(255 214 130 / 0.5)'
    g.beginPath()
    g.ellipse(-66 + sx, -70, 34, 120, 0.06, 0, 7)
    g.fill()
    g.strokeStyle = 'rgb(122 62 24 / 0.32)'
    g.lineWidth = 3
    g.beginPath()
    for (let i = -4; i < 5; i++) { g.moveTo(i * 15 + sx, sy - 14); g.lineTo(i * 14, 60) }
    for (let i = 0; i < 12; i++) { g.moveTo(-70, -150 + i * 17); g.quadraticCurveTo(0, -143 + i * 17, 70, -150 + i * 17) }
    g.stroke()
    // the apron
    g.fillStyle = '#2d4f3c'
    g.beginPath()
    g.moveTo(-28 + sx * 0.6, -92)
    g.lineTo(30 + sx * 0.6, -92)
    g.quadraticCurveTo(36, -52, 60, -30)
    g.lineTo(62, 64)
    g.lineTo(-60, 64)
    g.lineTo(-56, -30)
    g.quadraticCurveTo(-34, -52, -28 + sx * 0.6, -92)
    g.fill()
    g.fillStyle = 'rgb(255 226 160 / 0.13)'
    g.fillRect(-60, -92, 38, 160)
    g.fillStyle = '#23402f'
    g.fillRect(-22, -46, 46, 34)
    g.restore()
    limb('#2d4f3c', 7, -24 + sx * 0.6, -90, -17 + sx, sy - 8)
    limb('#2d4f3c', 7, 26 + sx * 0.6, -90, 18 + sx, sy - 8)
    limb('#c17f30', 31, 50 + sx, sy + 18, 74, -84, 80, -96)
    limb('#8f5c3b', 19, 78, -92, 82, -112)
    for (let i = 0; i < 4; i++) limb('#8f5c3b', 8.500, 76, -108 - i * 7.500, 90, -110 - i * 7.500)
    // neck and head
    const hx = sx * 1.5 + m.turn * 5
    const hy = sy - 48 + m.bow * 15
    limb('#7f4f31', 28, sx, sy - 4, hx * 0.9, hy + 20)
    g.save()
    g.translate(hx, hy)
    g.rotate(m.tilt + m.bow * -0.16)
    const f = m.turn * 11
    blob('#8a5838', -m.turn * 30, 2, 7, 11)
    blob('#e6dfd0', -m.turn * 13, -6, 33, 33)
    blob('#9f6a45', f * 0.25, 2, 31, 38)
    g.fillStyle = '#b98055'
    g.beginPath()
    g.ellipse(f * 0.25 - 10, 6, 17, 28, 0.1, 0, 7)
    g.fill()
    // eyes, half closed
    for (const q of [-1, 1]) {
      const ex = f + q * 12 * (1 - Math.abs(m.turn) * 0.22)
      const ey = -4 + m.bow * 4
      blob('#2a1a12', ex, ey, 3.2, Math.max(0.9, 4 * (1 - m.lid)))
      limb('#7a4a2e', 2.2, ex - 7, ey - 3 + m.lid * 3, ex, ey - 6 + m.lid * 4, ex + 7, ey - 3 + m.lid * 3)
      limb('#efe9dc', 5, ex - 8, ey - 12, ex + 1, ey - 15, ex + 8, ey - 12)
      limb('#7a4a2e', 1.6, f * 0.4 + q * 25, ey + 2, f * 0.4 + q * 29, ey - 1)
    }
    g.fillStyle = '#87553a'
    g.beginPath()
    g.moveTo(f - 1, -4)
    g.quadraticCurveTo(f + 9 + m.turn * 5, 11, f + m.turn * 5 + 5, 15)
    g.quadraticCurveTo(f + m.turn * 5 - 3, 18, f - 6 + m.turn * 5, 13)
    g.fill()
    blob('#7f4f31', f * 0.85, 27 + jaw, 6, 2 + jaw * 0.6)
    // the moustache
    g.fillStyle = '#f1ebdf'
    g.beginPath()
    g.moveTo(f, 15)
    g.bezierCurveTo(f + 12, 13, f + 20, 21, f + 22, 29)
    g.bezierCurveTo(f + 12, 28, f + 6, 25, f, 24)
    g.bezierCurveTo(f - 6, 25, f - 12, 28, f - 22, 29)
    g.bezierCurveTo(f - 20, 21, f - 12, 13, f, 15)
    g.fill()
    const hat = (a: number) => {
      g.save()
      g.rotate(a)
      blob('#b98a41', 0, 4, 58, 13)
      blob('#e9c878', 0, 0, 58, 12)
      g.fillStyle = '#e2bd69'
      g.beginPath()
      g.moveTo(-31, 0)
      g.bezierCurveTo(-31, -34, -20, -38, 0, -36)
      g.bezierCurveTo(20, -38, 31, -34, 31, 0)
      g.fill()
      g.fillStyle = '#8f3f2c'
      g.beginPath()
      g.moveTo(-31.500, -9)
      g.quadraticCurveTo(0, -1, 31.500, -9)
      g.lineTo(31, 1)
      g.quadraticCurveTo(0, 9, -31, 1)
      g.fill()
      g.fillStyle = 'rgb(255 244 196 / 0.6)'
      g.beginPath()
      g.ellipse(-16, -22, 7, 12, 0.3, 0, 7)
      g.fill()
      g.restore()
    }
    if (m.hat < 0.5) g.translate(m.turn * 3, -23), hat(m.turn * 0.05)
    else blob('#efe9dc', 0, -27, 25, 11)
    g.restore()
    // the arm nearer to us
    const [ex, ey, wx, wy] = [m.ex + sx, m.ey, m.hx, m.hy]
    limb('#a9692a', 34, -48 + sx, sy + 20, ex, ey)
    limb('#e0a04c', 27, -49 + sx, sy + 19, ex - 1, ey)
    limb('#9f6a45', 18, ex, ey, wx, wy)
    limb('#efb562', 25, ex, ey, ex + (wx - ex) * 0.22, ey + (wy - ey) * 0.22)
    if (m.hat >= 0.5) {
      g.save()
      g.translate(wx - 4, wy - 4)
      hat(m.hy < -150 ? -0.5 : -0.12)
      g.restore()
    }
    const an = Math.atan2(wy - ey, wx - ex)
    g.save()
    g.translate(wx, wy)
    g.rotate(an)
    blob('#a8714a', 8, 0, 13, 10.500)
    for (let i = 0; i < 4; i++) limb('#a8714a', 6, 14, -7 + i * 4.600, 27 - Math.abs(i - 1.500) * 2.400, -8.500 + i * 5.600)
    limb('#a8714a', 6.500, 5, 8, 13, 15)
    g.restore()
    g.restore()
  }
}

/** The gate that everybody comes in by. k: 0 closed, 1 open. Returns where the hooks are. */
export const gateBox = (W: number, H: number) => {
  const phone = W < 720
  const w = phone ? W * 0.94 : Math.min(660, W * 0.6)
  const top = phone ? Math.max(66, H * 0.115) : H * 0.115
  return { x: (W - w) / 2, y: top, w, h: H - top + 20, hook: top + (phone ? H * 0.265 : H * 0.275), phone }
}
export function drawGate(g: G, W: number, H: number, k: number, leaves: HTMLCanvasElement) {
  const b = gateBox(W, H)
  const post = b.phone ? 22 : 54
  const half = b.w / 2
  // the hedge on both sides, cut by hand
  if (b.x > 20) {
    g.drawImage(leaves, 0, 0, W, H)
  }
  for (const q of [-1, 1]) {
    const px = q < 0 ? b.x - post * (b.phone ? 0.4 : 1) : b.x + b.w - (b.phone ? post * 0.6 : 0)
    g.fillStyle = '#7b3f2b'
    g.fillRect(px, b.y - 20, post, H)
    for (let r = 0; r * 20 < H; r++) {
      const y = b.y - 20 + r * 20
      for (let i = -1; i < 3; i++) {
        const n = Math.abs(Math.sin(r * 12.9 + i * 78.2 + q) * 43758.5) % 1
        g.fillStyle = ['#a85c3f', '#94492f', '#b86c4a', '#8a452e'][Math.floor(n * 4)]
        const bw = 32
        const bx = Math.max(px, px + i * bw + (r % 2 ? 16 : 0))
        const e = Math.min(px + post, px + (i + 1) * bw + (r % 2 ? 16 : 0) - 2)
        if (e > bx) g.fillRect(bx, y, e - bx, 18)
      }
    }
    g.fillStyle = 'rgb(255 206 130 / 0.22)'
    g.fillRect(px, b.y - 20, post * 0.36, H)
    g.fillStyle = '#e3cfa6'
    g.fillRect(px - 6, b.y - 36, post + 12, 17)
    g.fillStyle = '#b99c6d'
    g.fillRect(px - 6, b.y - 22, post + 12, 5)
  }
  // two leaves of old painted planks
  for (const q of [-1, 1]) {
    g.save()
    g.translate(q < 0 ? b.x + (b.phone ? 13 : 0) : b.x + b.w - (b.phone ? 13 : 0), 0)
    g.scale(Math.max(0.05, 1 - k * 0.94) * -q, 1)
    const w = half - (b.phone ? 13 : 0) - 1.5
    g.transform(1, 0.05 * k, 0, 1, 0, 0)
    const n = b.phone ? 5 : 7
    const pw = w / n
    for (let i = 0; i < n; i++) {
      // the top is a slow arch, higher in the middle
      const top = (z: number) => b.y + 46 * Math.pow(1 - z / w, 2)
      const x0 = i * pw + 1
      const x1 = (i + 1) * pw - 1.5
      g.fillStyle = ['#8fb0a4', '#86a89c', '#98b8ab', '#7fa195'][(i * 3 + (q > 0 ? 1 : 0)) % 4]
      g.beginPath()
      g.moveTo(x0, top(x0))
      g.lineTo(x1, top(x1))
      g.lineTo(x1, H + 20)
      g.lineTo(x0, H + 20)
      g.fill()
      g.fillStyle = 'rgb(255 240 200 / 0.35)'
      g.fillRect(q < 0 ? x0 : x1 - 3, top(x1) + 1, 3, H)
      g.fillStyle = 'rgb(40 66 60 / 0.35)'
      g.fillRect(q < 0 ? x1 - 2 : x0, top(x0), 2.5, H)
      // worn paint
      for (let c = 0; c < 9; c++) {
        const a = Math.abs(Math.sin(i * 31.7 + c * 11.3 + q * 5) * 9301) % 1
        const e = Math.abs(Math.sin(i * 17.3 + c * 29.9 + q * 3) * 4099) % 1
        g.fillStyle = a > 0.6 ? 'rgb(118 88 58 / 0.55)' : 'rgb(196 214 200 / 0.5)'
        g.beginPath()
        g.ellipse(x0 + (0.12 + a * 0.76) * pw, b.y + 60 + e * (H - b.y), 1.4 + a * 2, 7 + e * 26, 0, 0, 7)
        g.fill()
      }
    }
    for (const [yy, hh] of [[b.hook - 15, 30], [H * 0.86, 26]]) {
      g.fillStyle = 'rgb(30 52 46 / 0.4)'
      g.fillRect(0, yy + 4, w, hh)
      g.fillStyle = '#6f9287'
      g.fillRect(0, yy, w, hh)
      g.fillStyle = 'rgb(255 240 200 / 0.3)'
      g.fillRect(0, yy, w, 3)
    }
    g.restore()
  }
}
