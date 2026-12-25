// SCP-2000: the pine. One trunk seen on end, a ring for every year, close enough to choose one or far enough to see them all.
const rnd = (i: number) => {
  const v = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return v - Math.floor(v)
}
export const AGE = 160
export const BARK = 2.6
/** From the camera to the wood: the centre of the trunk, and pixels per unit of radius. */
export interface Cam { cx: number; cy: number; s: number }
export interface Trunk { end: number; now: number; heart: number; r(year: number): number; year(r: number): number; full: number }

export function trunk(end: number): Trunk {
  const now = end + 21
  const heart = now - AGE
  const cum = [0]
  // dry years are narrow; with nobody left to cut or burn, the last twenty-one are wide and alike
  for (let i = 1; i <= AGE; i++) cum.push(cum[i - 1] + (heart + i > end ? 1.12 + rnd(heart + i) * 0.14 : 0.5 + rnd(heart + i) * 0.86))
  const r = (y: number) => cum[Math.max(0, Math.min(AGE, Math.round(y - heart)))]
  return { end, now, heart, r, full: cum[AGE], year: (q) => { let b = 0; for (let i = 1; i <= AGE; i++) if (Math.abs(cum[i] - q) < Math.abs(cum[b] - q)) b = i; return heart + b } }
}
/** No trunk is round. The same bend goes through every ring. */
export const bend = (a: number) => 1 + 0.011 * Math.sin(3 * a + 0.6) + 0.006 * Math.sin(7 * a + 2.1) + 0.002 * Math.sin(17 * a)
export const point = (c: Cam, r: number, a: number): [number, number] => { const q = r * c.s * bend(a); return [c.cx + q * Math.sin(a), c.cy - q * Math.cos(a)] }
/** Where a point of the screen falls in the wood. */
export const locate = (c: Cam, x: number, y: number): { r: number; a: number } => { const a = Math.atan2(x - c.cx, c.cy - y); return { a, r: Math.hypot(x - c.cx, y - c.cy) / c.s / bend(a) } }
/** How much of the turn the screen can see. */
export const span = (c: Cam, w: number, t: Trunk) => { const k = (w / 2 + 80) / (t.full * c.s * 0.72); return k >= 0.95 ? Math.PI : Math.asin(k) }

function ring(g: CanvasRenderingContext2D, c: Cam, r: number, A: number, n: number) {
  g.beginPath()
  for (let i = 0; i <= n; i++) {
    const p = point(c, r, -A + (2 * A * i) / n)
    if (i) g.lineTo(p[0], p[1])
    else g.moveTo(p[0], p[1])
  }
}
/** The whole trunk, bark and all. */
export function wood(g: CanvasRenderingContext2D, c: Cam, t: Trunk, w: number, h: number, bark = true) {
  const A = span(c, w, t)
  const round = A === Math.PI
  const n = round ? 110 : 90
  const close = () => { if (!round) { g.lineTo(w + 200, h + 400); g.lineTo(-200, h + 400) } g.closePath() }
  if (bark) {
    ring(g, c, t.full + BARK, A, n * 2)
    close()
    g.fillStyle = '#6d4230'
    g.fill()
    // plates of bark, with the deep cracks between them
    const plates = Math.round((A * (t.full + BARK) * c.s) / 15)
    g.lineCap = 'round'
    for (let i = 0; i < plates; i++) {
      const a = -A + (2 * A * (i + rnd(i) * 0.7)) / plates
      const q = rnd(i + 40)
      const [x0, y0] = point(c, t.full + BARK * (0.3 + q * 0.3), a)
      const [x1, y1] = point(c, t.full + BARK * 1.04, a + (q - 0.5) * 0.004)
      g.strokeStyle = i % 3 ? '#472a20' : '#9a6348'
      g.lineWidth = Math.max(1, c.s * BARK * (i % 3 ? 0.1 : 0.16))
      g.beginPath()
      g.moveTo(x0, y0)
      g.lineTo(x1, y1)
      g.stroke()
    }
    ring(g, c, t.full + BARK * 0.22, A, n)
    g.strokeStyle = '#3b221a'
    g.lineWidth = Math.max(1, c.s * 0.4)
    g.stroke()
  }
  ring(g, c, t.full, A, n)
  close()
  const f = g.createRadialGradient(c.cx, c.cy, 0, c.cx, c.cy, t.full * c.s)
  f.addColorStop(0, '#b9713c')
  f.addColorStop(0.42, '#d69a58')
  f.addColorStop(0.62, '#edc58a')
  f.addColorStop(1, '#f7deb0')
  g.fillStyle = f
  g.fill()
  // every ring: a soft late side and a hard edge
  for (let i = 1; i <= AGE; i++) {
    const y = t.heart + i
    const R = t.r(y)
    if (!round && c.cy - R * c.s > h + 30) continue
    const wide = (R - t.r(y - 1)) * c.s
    if (wide > 3) {
      ring(g, c, R - (wide * 0.17) / c.s, A, n)
      g.strokeStyle = 'rgb(190 118 58 / 0.3)'
      g.lineWidth = wide * 0.34
      g.stroke()
    }
    ring(g, c, R, A, n)
    const dead = y === t.end
    g.strokeStyle = dead ? '#3a2018' : `rgb(146 82 40 / ${wide > 3 ? 0.72 : 0.5})`
    g.lineWidth = dead ? Math.max(1.6, Math.min(4.5, wide * 0.6)) : Math.max(0.6, Math.min(1.7, wide * 0.24))
    g.stroke()
  }
  // drying cracks run out from the heart
  g.strokeStyle = 'rgb(96 50 26 / 0.55)'
  for (const [a, k, q] of [[-2.2, 0.5, 2.4], [2.5, 0.34, 1.8], [1.2, 0.22, 1.4]] as const) {
    if (!round) break
    const [x1, y1] = point(c, t.full * k, a)
    g.lineWidth = q
    g.beginPath()
    g.moveTo(c.cx, c.cy)
    g.quadraticCurveTo((c.cx + x1) / 2 + 5, (c.cy + y1) / 2 - 4, x1, y1)
    g.stroke()
  }
}
export { ring }

/** The room above: boards, a hat on a peg, and a window with the valley in it. `lights`: somebody lives there again. */
export function room(g: CanvasRenderingContext2D, w: number, h: number, lights: boolean) {
  g.fillStyle = '#a9bfa6'
  g.fillRect(0, 0, w, h)
  const b = w < 700 ? 62 : 92
  for (let i = 0; i * b < w; i++) {
    g.fillStyle = `rgb(${i % 2 ? '255 255 240' : '60 90 74'} / ${0.04 + rnd(i) * 0.05})`
    g.fillRect(i * b, 0, b, h)
    g.fillStyle = 'rgb(60 88 74 / 0.35)'
    g.fillRect(i * b, 0, 2, h)
  }
  if (w < 900) return
  const W = Math.min(380, w * 0.25)
  const H = W * 0.56
  const X = w - W - 70
  const Y = 86
  g.fillStyle = '#5d7a69'
  g.fillRect(X - 14, Y - 14, W + 28, H + 28)
  g.save()
  g.beginPath()
  g.rect(X, Y, W, H)
  g.clip()
  valley(g, X, Y, W, H, lights)
  g.restore()
  g.fillStyle = '#5d7a69'
  g.fillRect(X + W / 2 - 4, Y, 8, H)
  g.fillRect(X - 22, Y + H + 12, W + 44, 9)
}
export function valley(g: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number, lights: boolean) {
  const s = g.createLinearGradient(0, Y, 0, Y + H)
  s.addColorStop(0, '#9fc3c4')
  s.addColorStop(0.7, '#f4d9b4')
  g.fillStyle = s
  g.fillRect(X, Y, W, H)
  const hill = (base: number, amp: number, c: string, k: number) => {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(X, Y + H)
    for (let i = 0; i <= 40; i++) g.lineTo(X + (W * i) / 40, Y + H * (base - amp * (0.5 * Math.sin(i * 0.22 * k + k) + 0.32 * Math.sin(i * 0.61 * k) + 0.18 * rnd(i + k * 50))))
    g.lineTo(X + W, Y + H)
    g.fill()
  }
  hill(0.56, 0.2, '#86a5a6', 1)
  hill(0.7, 0.12, '#5d8580', 1.7)
  hill(0.86, 0.06, '#3f675c', 2.3)
  if (!lights) return
  for (let i = 0; i < 46; i++) {
    const a = rnd(i + 7)
    const q = 0.74 + rnd(i + 90) * 0.2
    g.fillStyle = i % 4 ? '#ffe7a6' : '#ffffff'
    g.fillRect(X + W * (0.12 + a * 0.76), Y + H * q, 2.6, 2.6)
  }
}

/** A drawing knife lying along the wood. */
export function knife(g: CanvasRenderingContext2D, c: Cam, r: number, a: number, half: number) {
  const [x, y] = point(c, r, a)
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.lineJoin = 'round'
  g.fillStyle = 'rgb(40 24 14 / 0.22)'
  g.fillRect(-half, 2, half * 2, 7)
  g.fillStyle = '#e4ecea'
  g.beginPath()
  g.moveTo(-half, 0)
  g.lineTo(half, 0)
  g.lineTo(half + 4, -15)
  g.lineTo(-half - 4, -15)
  g.closePath()
  g.fill()
  g.fillStyle = '#8fa39f'
  g.fillRect(-half - 4, -17, half * 2 + 8, 6)
  g.fillStyle = '#ffffff'
  g.fillRect(-half, -2.5, half * 2, 2.5)
  for (const d of [-1, 1]) {
    g.strokeStyle = '#7d918d'
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(d * (half + 1), -13)
    g.quadraticCurveTo(d * (half + 15), -16, d * (half + 15), -28)
    g.stroke()
    g.strokeStyle = '#a5381f'
    g.lineWidth = 14
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(d * (half + 15), -32)
    g.lineTo(d * (half + 16), -62)
    g.stroke()
    g.lineCap = 'butt'
  }
  g.restore()
}
