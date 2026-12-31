// The cut through both cities. Everything is painted from one state object, and only when that object changes: the page
// decides when to call paint(). The six houses are drawn once into plates; each frame only places them and moves the light.
import { ease, mix, rnd } from '../../views/tapes/kit'
import { above, below, flame, HEAD, horns, lamp, LAMP_DX, pigeon, SHAPE, SITES, TALL, trace, walker } from './city'

export const HATCH = 150
export const HORN = 1236
export interface Look {
  /** how far down the rope, 0..1 */
  d: number
  /** the strip of London coming back at the top, once below */
  strip: number
  cam: number
  wx: number
  dir: number
  step: number
  /** the flame, and how high the hand holds it, 0..1 */
  fx: number
  fy: number
  hand: number
  lit: number[]
  /** seconds since the outline of the house above began to fall; -1: not falling */
  drop: number[]
  talk: boolean
  /** the round: only its lantern is ever seen */
  pat: { x: number; k: number } | null
  /** where the light was left, or 0 */
  left: number
  /** going home without a light */
  home: boolean
  /** 0..1, slow, for the flames */
  breath: number
  calm: boolean
}
export interface Box { W: number; H: number; cutT: number; cutB: number; gy: number; u: number; us: number; G0: number; D: number; tall: boolean }

const W0 = 150
const plate = (s: number) => {
  const c = document.createElement('canvas')
  c.width = Math.ceil(W0 * 2 * s)
  c.height = Math.ceil((TALL + 4) * s)
  const g = c.getContext('2d')!
  g.setTransform(s, 0, 0, s, W0 * s, TALL * s)
  return [c, g] as const
}

export function makeScene(cv: HTMLCanvasElement, bank: string, km: string) {
  const g = cv.getContext('2d')!
  const mask = document.createElement('canvas')
  const mg = mask.getContext('2d')!
  let dpr = 1
  let b: Box = { W: 1, H: 1, cutT: 0, cutB: 0, gy: 1, u: 1, us: 1, G0: 1, D: 1, tall: false }
  let up: HTMLCanvasElement[] = []
  let dim: HTMLCanvasElement[] = []
  let seen: HTMLCanvasElement[] = []
  let full: HTMLCanvasElement[] = []

  function size(): Box {
    const W = cv.clientWidth
    const H = cv.clientHeight
    dpr = Math.min(1.5, window.devicePixelRatio || 1)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    const tall = W < 720
    const cutT = Math.round(H * (tall ? 0.29 : 0.275))
    const cutB = cutT + (tall ? 34 : 44)
    const gy = H - (tall ? 132 : 140)
    const u = (gy - cutB - 10) / TALL
    b = { W, H, tall, cutT, cutB, gy, u, us: (cutT - 62) / TALL, G0: Math.round(H * (tall ? 0.6 : 0.66)), D: Math.max(1700, H * 2.6) }
    const s = u * dpr
    up = []; dim = []; seen = []; full = []
    SITES.forEach((_, i) => {
      const [c0, g0] = plate(s)
      above(g0, i, bank)
      up.push(c0)
      const [c1, g1] = plate(s)
      below(g1, i, false, bank)
      seen.push(c1)
      const [c2, g2] = plate(s)
      g2.save(); g2.setTransform(1, 0, 0, 1, 0, 0); g2.drawImage(c1, 0, 0); g2.restore()
      g2.globalCompositeOperation = 'source-atop'
      const q2 = g2.createLinearGradient(0, -TALL, 0, 0)
      q2.addColorStop(0, 'rgb(17 38 32 / 0.8)')
      q2.addColorStop(1, 'rgb(30 54 44 / 0.74)')
      g2.fillStyle = q2
      g2.fillRect(-W0, -TALL, W0 * 2, TALL + 4)
      dim.push(c2)
      const [c3, g3] = plate(s)
      below(g3, i, true, bank)
      g3.globalCompositeOperation = 'source-atop'
      const q3 = g3.createRadialGradient(LAMP_DX + 40, HEAD + 40, 30, LAMP_DX + 40, HEAD + 40, 330)
      q3.addColorStop(0, 'rgb(255 244 170 / 0.16)')
      q3.addColorStop(0.45, 'rgb(40 60 40 / 0.12)')
      q3.addColorStop(1, 'rgb(20 40 34 / 0.52)')
      g3.fillStyle = q3
      g3.fillRect(-W0, -TALL, W0 * 2, TALL + 4)
      full.push(c3)
    })
    const r = Math.ceil(158 * u * dpr)
    mask.width = mask.height = r * 2
    return b
  }

  const rad = (x: number, y: number, r: number, c: string, a: number, a2 = 0) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r)
    q.addColorStop(0, `rgb(${c} / ${a})`)
    q.addColorStop(0.4, `rgb(${c} / ${a * 0.42 + a2})`)
    q.addColorStop(1, `rgb(${c} / 0)`)
    g.fillStyle = q
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }

  /** London tonight. y: where its ground is. s: its scale. The houses keep their x, whatever the scale. */
  function surface(v: Look, y: number, s: number) {
    if (y < 2) return
    const { W, u } = b
    const X = (wx: number) => W / 2 + (wx - v.cam) * u
    g.save()
    g.beginPath()
    g.rect(0, 0, W, y + 1)
    g.clip()
    const q = g.createLinearGradient(0, y - 430 * Math.max(s, 0.5), 0, y)
    q.addColorStop(0, '#131f4a')
    q.addColorStop(0.55, '#2b4384')
    q.addColorStop(1, '#8a86b4')
    g.fillStyle = q
    g.fillRect(0, 0, W, y)
    // the rest of the skyline, lived in
    for (let i = -6; i < 34; i++) {
      const w = (60 + rnd(i) * 60) * s
      const h = (70 + rnd(i + 50) * 150) * s
      const x = W / 2 + (i * 100 - v.cam * 0.55) * Math.max(s, u * 0.6)
      if (x < -w || x > W) continue
      g.fillStyle = '#263a74'
      g.fillRect(x, y - h, w, h)
      g.fillStyle = '#e8c98a'
      for (let k = 0; k < 9; k++) if (rnd(i * 9 + k) > 0.45) g.fillRect(x + w * (0.12 + (k % 3) * 0.29), y - h + (12 + Math.floor(k / 3) * 22) * s, 7 * s, 9 * s)
    }
    // the park
    for (let i = 0; i < 9; i++) {
      const x = X(-430 + i * 92 - (i % 2) * 14)
      if (x < -90 || x > W + 90 || (i > 5 && i < 8)) continue
      g.fillStyle = '#1d3352'
      g.fillRect(x - 3 * s, y - 70 * s, 6 * s, 70 * s)
      g.fillStyle = i % 2 ? '#23465a' : '#1f3c56'
      for (const [a, c, r] of [[0, -110, 38], [-24, -84, 26], [24, -88, 28]]) { g.beginPath(); g.arc(x + a * s, y + c * s, r * s, 0, 7); g.fill() }
    }
    SITES.forEach((sx, i) => {
      const x = X(sx)
      if (x < -W0 * s || x > W + W0 * s) return
      g.drawImage(up[i], x - W0 * s, y - TALL * s, W0 * 2 * s, (TALL + 4) * s)
    })
    // street lights that nobody has to light
    for (let i = 0; i < 7; i++) {
      const x = X(330 + i * 480)
      if (x < -60 || x > W + 60) continue
      g.strokeStyle = '#1a2b55'
      g.lineWidth = 3.5 * s
      g.beginPath()
      g.moveTo(x, y); g.lineTo(x, y - 128 * s); g.lineTo(x + 24 * s, y - 132 * s)
      g.stroke()
      rad(x + 26 * s, y - 128 * s, 62 * s, '226 238 255', 0.5)
      g.fillStyle = '#fff'
      g.fillRect(x + 16 * s, y - 131 * s, 17 * s, 4 * s)
    }
    // the night bus
    const bx = X(700 + (v.cam - 290) * 0.72)
    if (bx > -200 && bx < W + 60) {
      g.fillStyle = '#c4303f'
      g.beginPath(); g.roundRect(bx, y - 84 * s, 150 * s, 76 * s, 7 * s); g.fill()
      g.fillStyle = '#ffeab4'
      for (let k = 0; k < 6; k++) { g.fillRect(bx + (8 + k * 23) * s, y - 76 * s, 19 * s, 18 * s); g.fillRect(bx + (8 + k * 23) * s, y - 42 * s, 19 * s, 17 * s) }
      g.fillStyle = '#16203c'
      for (const k of [30, 118]) { g.beginPath(); g.arc(bx + k * s, y - 8 * s, 10 * s, 0, 7); g.fill() }
    }
    g.fillStyle = '#1a2440'
    g.fillRect(0, y - 5 * s, W, 6 * s + 2)
    g.restore()
  }

  /** What lies between the two. top and foot are screen positions; deep is how many of its pixels are above the screen. */
  function earth(v: Look, top: number, foot: number) {
    const { W, H, D, u } = b
    if (foot <= 0 || top >= H) return
    const hx = W / 2 + (HATCH - v.cam) * u
    const y0 = Math.max(0, top)
    const y1 = Math.min(H, foot)
    g.save()
    g.beginPath()
    // a ragged ceiling
    g.moveTo(0, y0)
    g.lineTo(W, y0)
    g.lineTo(W, foot)
    for (let x = W; x > -30; x -= 30) g.lineTo(x, foot + (rnd(Math.round((x + v.cam * u) / 30)) - 0.3) * 13)
    g.closePath()
    g.clip()
    const c = ['#5a4636', '#7a5c40', '#8a6a48', '#6a5a52', '#5c5560', '#4c4a58', '#3e4450', '#343c44', '#2c363a', '#26302f']
    const bed = D / c.length
    for (let i = 0; i < c.length; i++) {
      const y = top + i * bed
      if (y > y1 + 30 || y + bed < y0 - 30) continue
      g.fillStyle = c[i]
      g.beginPath()
      g.moveTo(0, y + bed + 30)
      for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, (i ? y : top - 4) + (i ? Math.sin(x * 0.012 + i * 2) * 9 : 0))
      g.lineTo(W + 40, y + bed + 30)
      g.fill()
      g.fillStyle = 'rgb(255 236 200 / 0.09)'
      for (let k = 0; k < 16; k++) { g.beginPath(); g.ellipse(rnd(i * 40 + k) * W, y + 16 + rnd(i * 40 + k + 20) * (bed - 20), 5 + rnd(k) * 12, 3 + rnd(k + 5) * 4, rnd(k) * 3, 0, 7); g.fill() }
    }
    // the hole the rope goes through
    g.fillStyle = '#17150f'
    g.fillRect(hx - 28 * u, y0, 56 * u, y1 - y0 + 20)
    if (v.d < 1) {
      const at = (k: number) => top + D * k
      // two tube tunnels, cut across, with the last train in one of them; much further down, a sea that dried up
      const s = u
      const on = (k: number, r: number) => at(k) > -r && at(k) < H + r
      if (on(0.062, 90)) {
        const y = at(0.062)
        for (const [i, dx] of [[0, 0], [1, -108 * s]] as const) {
          const x = W * (b.tall ? 0.85 : 0.82) + dx
          const o = (r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r * s, 0, 7); g.fill() }
          o(46, '#cfc6b4'); o(40, '#20242c')
          if (i) { g.fillStyle = '#4a505c'; g.fillRect(x - 24 * s, y + 29 * s, 48 * s, 3 * s); continue }
          g.fillStyle = '#e4e8ee'; g.beginPath(); g.roundRect(x - 28 * s, y - 29 * s, 56 * s, 58 * s, [22 * s, 22 * s, 5 * s, 5 * s]); g.fill()
          g.fillStyle = '#c4303f'; g.fillRect(x - 28 * s, y + 6 * s, 56 * s, 17 * s)
          g.fillStyle = '#ffeab4'
          for (const k of [-21, -6, 9]) g.fillRect(x + k * s, y - 17 * s, 12 * s, 19 * s)
          g.fillStyle = '#fff'
          for (const k of [-18, 18]) { g.beginPath(); g.arc(x + k * s, y + 14 * s, 4 * s, 0, 7); g.fill() }
        }
      }
      for (const [k, px, z] of [[0.43, 0.8, 1], [0.56, 0.62, 0.6]]) if (on(k, 90)) {
        const y = at(k)
        g.strokeStyle = '#a8a2a4'; g.lineWidth = 6 * s * z; g.lineCap = 'round'; g.beginPath()
        for (let a = 1; a < 17; a += 0.2) g.lineTo(W * px + Math.cos(a) * a * 2.7 * s * z, y + Math.sin(a) * a * 2.7 * s * z)
        g.stroke()
        g.lineWidth = 1.6 * s * z
        g.beginPath()
        for (let a = 8; a < 16.5; a += 0.42) { const c = Math.cos(a) * s * z; const q = Math.sin(a) * s * z; g.moveTo(W * px + c * a * 2.2, y + q * a * 2.2); g.lineTo(W * px + c * a * 2.7, y + q * a * 2.7) }
        g.stroke()
      }
      g.textAlign = 'left'
      g.font = `700 ${b.tall ? 19 : 23}px 'Sofia Sans', sans-serif`
      for (let k = 1; k < 10; k++) {
        const y = at(k / 10)
        if (y < -20 || y > H + 20) continue
        g.fillStyle = '#f4e6cb'
        const x = W / 2 + (HATCH - v.cam) * u + 52 * u
        g.fillRect(x, y - 1, 16, 2)
        g.fillText(`${k * 100} m`, x + 24, y + 7)
      }
    }
    g.restore()
    if (v.strip > 0) {
      g.globalAlpha = ease(v.strip * 2 - 1)
      g.fillStyle = '#f4e6cb'
      g.textAlign = 'center'
      g.font = `700 ${b.tall ? 15 : 17}px 'Sofia Sans', sans-serif`
      const m = (b.cutT + b.cutB) / 2
      g.fillText(km, W / 2, m + 5)
      const w = g.measureText(km).width / 2 + 16
      g.strokeStyle = '#f4e6cb'
      g.lineWidth = 1.6
      for (const k of [-1, 1]) {
        const x = W / 2 + k * w
        g.beginPath()
        g.moveTo(x, m - 11); g.lineTo(x, m + 11); g.moveTo(x - 4, m - 7); g.lineTo(x, m - 11); g.lineTo(x + 4, m - 7); g.moveTo(x - 4, m + 7); g.lineTo(x, m + 11); g.lineTo(x + 4, m + 7)
        g.stroke()
      }
      g.globalAlpha = 1
    }
  }

  function under(v: Look, off: number) {
    const { W, H, cutB, gy, u } = b
    if (cutB + off > H) return
    const X = (wx: number) => W / 2 + (wx - v.cam) * u
    g.save()
    g.translate(0, off)
    const q = g.createLinearGradient(0, cutB, 0, gy)
    q.addColorStop(0, '#101c19')
    q.addColorStop(0.5, '#22392f')
    q.addColorStop(1, '#57705a')
    g.fillStyle = q
    g.fillRect(0, cutB - 6, W, gy - cutB + 8)
    // Parliament, always far behind, with the one window that was lit before anybody came
    const px = W * (b.tall ? 0.14 : 0.17) - (v.cam - 290) * 0.075 * u
    if (px > -190 * u) {
      g.save()
      g.translate(px, gy - 42 * u)
      g.scale(u, u)
      g.fillStyle = '#1b2e28'
      trace(g, [-120, 60, -120, -74, -112, -74, -112, -96, -106, -110, -100, -96, -100, -74, 44, -74, 44, -196, 40, -200, 46, -214, 59, -252, 72, -214, 78, -200, 74, -196, 74, -74, 120, -74, 120, 60])
      g.fill()
      for (let k = 0; k < 9; k++) g.fillRect(-88 + k * 14, -86, 4, 14)
      g.fillStyle = '#93a878'
      g.beginPath(); g.arc(59, -178, 11, 0, 7); g.fill()
      // four o'clock, back to front
      g.strokeStyle = '#1b2e28'; g.lineWidth = 2; g.beginPath(); g.moveTo(59, -187); g.lineTo(59, -178); g.lineTo(53, -174.500); g.stroke()
      g.fillStyle = '#f3eaa2'; g.fillRect(55.500, -150, 7, 13)
      g.restore()
      rad(px + 59 * u, gy - 185 * u, 36 * u, '243 234 162', 0.36)
    }
    // streets behind the street
    for (let i = -5; i < 36; i++) {
      const w = 74 + rnd(i + 7) * 46
      const h = 74 + rnd(i + 90) * 84
      const x = W / 2 + (i * 92 - v.cam * 0.6) * u
      if (x < -140 * u || x > W + 20) continue
      // the further out, the less upright
      const lean = Math.max(0, i - 8) * 0.004 * (i % 2 ? 1 : -1)
      g.save()
      g.translate(x, gy)
      g.scale(u, u)
      g.rotate(lean)
      g.fillStyle = i % 3 ? '#2a4238' : '#304a3e'
      trace(g, [0, 4, 0, -h, w * 0.18, -h - 18, w * 0.18, -h - 34, w * 0.32, -h - 34, w * 0.32, -h - 26, w * 0.5, -h - 38, w, -h, w, 4])
      g.fill()
      g.restore()
    }
    const haze = g.createLinearGradient(0, gy - 190 * u, 0, gy)
    haze.addColorStop(0, 'rgb(96 122 92 / 0)')
    haze.addColorStop(1, 'rgb(96 122 92 / 0.42)')
    g.fillStyle = haze
    g.fillRect(0, gy - 190 * u, W, 190 * u)

    // the Foundation's fence, where the rope comes down
    if (X(60) > 0) {
      g.save()
      g.translate(X(0), gy)
      g.scale(u, u)
      g.fillStyle = '#3c5a5a'
      trace(g, [-250, 0, -190, -78, -96, -78, -50, 0])
      g.fill()
      g.fillStyle = '#4d7272'
      trace(g, [-190, -78, -96, -78, -50, 0, -132, 0])
      g.fill()
      g.fillStyle = '#dfe9d2'
      trace(g, [-100, 0, -84, -46, -70, -30, -66, 0])
      g.fill()
      g.strokeStyle = '#6f8a7a'
      g.lineWidth = 2.6
      g.beginPath()
      for (let k = -300; k < 60; k += 15) g.moveTo(k, 0), g.lineTo(k, -52)
      g.moveTo(-300, -44); g.lineTo(52, -44); g.moveTo(-300, -10); g.lineTo(52, -10)
      g.stroke()
      g.restore()
      rad(X(-80), gy - 24 * u, 90 * u, '226 236 214', 0.3)
    }

    const place = (list: HTMLCanvasElement[], i: number) => g.drawImage(list[i], X(SITES[i]) - W0 * u, gy - TALL * u, W0 * 2 * u, (TALL + 4) * u)
    const near = SITES.map((sx) => X(sx) > -W0 * u && X(sx) < W + W0 * u)
    SITES.forEach((_, i) => {
      if (!near[i]) return
      place(dim, i)
      if (v.lit[i] > 0) { g.globalAlpha = v.lit[i]; place(full, i); g.globalAlpha = 1 }
    })
    // the pavement, wet
    const st = g.createLinearGradient(0, gy, 0, H)
    st.addColorStop(0, '#2c4037')
    st.addColorStop(0.3, '#16231e')
    st.addColorStop(1, '#0e1714')
    g.fillStyle = st
    g.fillRect(0, gy, W, H - gy + 4)
    g.fillStyle = '#4c6354'
    g.fillRect(0, gy, W, Math.max(2, 4 * u))

    // the light in the hand shows things as they are
    const fx = X(v.fx)
    const fy = gy + v.fy * u
    if (v.hand > 0.01) {
      const r = mask.width / 2 / dpr
      mg.setTransform(1, 0, 0, 1, 0, 0)
      mg.globalCompositeOperation = 'source-over'
      mg.clearRect(0, 0, mask.width, mask.height)
      mg.setTransform(dpr, 0, 0, dpr, (r - fx) * dpr, (r - fy) * dpr)
      let any = false
      SITES.forEach((sx, i) => {
        if (Math.abs(X(sx) - fx) > r + W0 * u) return
        any = true
        mg.drawImage(seen[i], X(sx) - W0 * u, gy - TALL * u, W0 * 2 * u, (TALL + 4) * u)
      })
      if (any) {
        mg.setTransform(1, 0, 0, 1, 0, 0)
        mg.globalCompositeOperation = 'destination-in'
        const m = mg.createRadialGradient(mask.width / 2, mask.width / 2, 0, mask.width / 2, mask.width / 2, mask.width / 2)
        m.addColorStop(0, 'rgb(0 0 0 / 1)')
        m.addColorStop(0.55, 'rgb(0 0 0 / 0.86)')
        m.addColorStop(1, 'rgb(0 0 0 / 0)')
        mg.fillStyle = m
        mg.fillRect(0, 0, mask.width, mask.height)
        g.globalAlpha = v.hand
        g.drawImage(mask, fx - r, fy - r, r * 2, r * 2)
        g.globalAlpha = 1
      }
    }
    // lamps
    const amp = 1 - (v.calm ? 0 : v.breath * 0.09)
    SITES.forEach((sx, i) => {
      const x = X(sx + LAMP_DX)
      if (i > 4 || x < -220 * u || x > W + 220 * u) return
      const k = v.lit[i]
      if (k > 0) {
        g.save()
        g.globalCompositeOperation = 'lighter'
        rad(x, gy + HEAD * u, 210 * u, '186 178 96', 0.62 * k * amp)
        g.translate(x, gy + 10 * u)
        g.scale(1, 0.2)
        rad(0, 0, 170 * u, '190 190 110', 0.6 * k * amp)
        g.restore()
      } else if (i === 4) rad(x, gy + HEAD * u, 60 * u, '220 226 160', 0.3)
      g.save()
      g.translate(x, gy + 3 * u)
      g.scale(u, u)
      lamp(g, i, k)
      g.restore()
    })
    // the horns and the eyes in the sky
    const bird = (wx: number, y: number) => {
      const x = X(wx)
      if (x < -40 || x > W + 40) return
      const d = Math.hypot(v.fx - wx, v.fy - y)
      g.save()
      g.translate(x, gy)
      g.scale(u, u)
      pigeon(g, 0, y, Math.max(-1, Math.min(1, (v.fx - wx) / 60)), v.hand > 0.3 && d < 190 ? 1 : 0)
      g.restore()
    }
    if (X(HORN) > -60 && X(HORN) < W + 60) {
      g.save()
      g.translate(X(HORN), gy)
      g.scale(u, u)
      horns(g, 0, -210, v.talk ? 1 : 0)
      g.restore()
    }
    bird(HORN, -213); bird(980 + 62, -276); bird(1470 + 96, -157); bird(1960 - 58, -186); bird(2430 + 74, -249)

    if (v.pat && v.pat.k > 0) {
      const x = X(v.pat.x)
      const y = gy - 44 * u
      g.save()
      g.globalCompositeOperation = 'lighter'
      rad(x, y, 150 * u, '226 214 150', 0.62 * v.pat.k)
      // it looks where it goes
      const c = g.createLinearGradient(x, 0, x - 210 * u, 0)
      c.addColorStop(0, `rgb(230 220 160 / ${0.42 * v.pat.k})`)
      c.addColorStop(1, 'rgb(230 220 160 / 0)')
      g.fillStyle = c
      g.beginPath(); g.moveTo(x, y - 4 * u); g.lineTo(x - 210 * u, gy - 62 * u); g.lineTo(x - 210 * u, gy + 12 * u); g.lineTo(x, y + 5 * u); g.fill()
      g.restore()
      g.globalAlpha = v.pat.k
      g.fillStyle = '#fffbe0'
      g.beginPath(); g.roundRect(x - 5 * u, y - 8 * u, 10 * u, 15 * u, 3 * u); g.fill()
      g.strokeStyle = '#2c3a30'; g.lineWidth = 2.4 * u
      g.stroke()
      g.beginPath(); g.arc(x, y - 9 * u, 5 * u, Math.PI, 0); g.stroke()
      g.globalAlpha = 1
    }
    if (v.left) {
      const x = X(v.left)
      g.save()
      g.globalCompositeOperation = 'lighter'
      rad(x, gy - 16 * u, 170 * u, '190 180 96', 0.7 * amp)
      g.restore()
      g.save(); g.translate(x, gy + 2 * u); g.scale(u, u); flame(g, 0, 0, 1.2); g.restore()
    }
    // the rope is still there
    if (v.d >= 1) {
      g.strokeStyle = '#c9b78e'
      g.lineWidth = 2.4 * u
      g.beginPath(); g.moveTo(X(HATCH), cutB - 4); g.lineTo(X(HATCH), gy - 14 * u); g.stroke()
      if (v.home) { g.save(); g.translate(X(v.wx), gy + 2 * u); g.scale(u, u); walker(g, 0, v.dir, v.step, 0, 0.2); g.restore() }
      else person(v, X(v.wx), gy, fx, fy)
    }
    // fog in front, in the same place every time
    for (let i = 0; i < 12; i++) {
      const x = W / 2 + (i * 300 - 260 - v.cam * 1.12) * u
      if (x < -260 * u || x > W + 260 * u) continue
      g.save()
      g.translate(x, gy - (8 + rnd(i) * 26) * u)
      g.scale(1, 0.24)
      rad(0, 0, 250 * u, '142 166 124', 0.2, 0.04)
      g.restore()
    }
    g.restore()
  }

  /** The outline of the house above comes down, through the ground, and fits. */
  function outlines(v: Look) {
    const { W, gy, u } = b
    const X = (wx: number) => W / 2 + (wx - v.cam) * u
    SITES.forEach((sx, i) => {
      const t = v.drop[i]
      if (t < 0 || t > 3.4) return
      const k = v.calm ? 1 : ease(t / 1.25)
      g.save()
      g.translate(X(sx), mix(b.cutT, gy, k))
      const s = mix(b.us, u, k)
      g.scale(s, s)
      g.globalAlpha = Math.min(1, t * 4) * (1 - ease((t - 2) / 1.4))
      g.strokeStyle = '#bfe2ff'
      g.lineWidth = 3 / s
      g.lineJoin = 'round'
      trace(g, SHAPE[i])
      g.stroke()
      g.restore()
    })
  }

  /** The visitor, the pole and the flame. */
  function person(v: Look, x: number, y: number, fx: number, fy: number) {
    const { u } = b
    if (v.hand > 0.02) {
      g.save()
      g.globalCompositeOperation = 'lighter'
      rad(fx, fy, 120 * u, '196 176 96', 0.5 * v.hand)
      g.restore()
    }
    g.save()
    g.translate(x, y + 2 * u)
    g.scale(u, u)
    walker(g, 0, v.dir, v.step, 1 - v.hand, v.hand)
    g.restore()
    const low = 1 - v.hand
    const tx = mix(x + v.dir * 30 * u, fx, v.hand)
    const ty = mix(y - 20 * u, fy, v.hand)
    g.strokeStyle = '#a98a56'
    g.lineWidth = 3.4 * u
    g.lineCap = 'round'
    g.beginPath(); g.moveTo(x + v.dir * 4 * u, y - (52 - low * 16) * u); g.lineTo(tx, ty); g.stroke()
    g.save(); g.translate(tx, ty); g.scale(u, u)
    if (v.hand > 0.05) flame(g, 0, 2, 0.35 + v.hand * 0.75, -v.dir * 0.1)
    else { g.fillStyle = '#c4702e'; g.beginPath(); g.arc(0, 0, 2.6, 0, 7); g.fill() }
    g.restore()
  }

  function paint(v: Look) {
    const { W, H, cutT, cutB, gy, u, us, G0, D } = b
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    const yd = v.d * D
    const off = D - yd
    under(v, off)
    if (v.strip > 0) {
      const y = mix(-20, cutT, ease(v.strip))
      earth(v, y, cutB)
      surface(v, y, us)
      // the rope, all the way up to its three legs
      const x = W / 2 + (HATCH - v.cam) * u
      if (x > -60 && x < W + 60) {
        g.strokeStyle = '#c9b78e'
        g.lineWidth = 2.4 * u
        g.beginPath(); g.moveTo(x, y - 82 * us); g.lineTo(x, cutB + 2); g.stroke()
        g.lineWidth = 4 * us
        g.beginPath(); g.moveTo(x - 36 * us, y); g.lineTo(x, y - 86 * us); g.lineTo(x + 36 * us, y); g.stroke()
      }
      outlines(v)
      return
    }
    const top = G0 - yd
    earth(v, top, cutB + off)
    surface(v, top, u * 0.96)
    // whoever is on the rope
    const x = W / 2 + (HATCH - v.cam) * u
    const feet = v.d < 0.85 ? mix(G0 + 62 * u, H * 0.62, ease(v.d * 6)) : mix(H * 0.62, gy, ease((v.d - 0.85) / 0.15))
    if (top > -20) {
      // the hatch, open, on three legs
      g.strokeStyle = '#c9b78e'; g.lineWidth = 4 * u
      g.beginPath(); g.moveTo(x - 36 * u, top); g.lineTo(x, top - 86 * u); g.lineTo(x + 36 * u, top); g.stroke()
    }
    // the lower, the darker, except where the lantern is
    const deep = g.createRadialGradient(x + 24 * u, feet - 40 * u, 40 * u, x + 24 * u, feet - 40 * u, Math.max(W, H) * 0.75)
    const dk = 0.1 + 0.68 * Math.min(1, v.d * 2.2) * (v.d > 0.85 ? (1 - v.d) / 0.15 : 1)
    deep.addColorStop(0, 'rgb(8 14 14 / 0)')
    deep.addColorStop(0.45, `rgb(8 14 14 / ${dk * 0.6})`)
    deep.addColorStop(1, `rgb(8 14 14 / ${dk})`)
    g.fillStyle = deep
    g.fillRect(0, Math.max(0, top), W, H)
    g.save()
    g.globalCompositeOperation = 'lighter'
    rad(x + 24 * u, feet - 40 * u, 190 * u, '170 140 80', 0.55)
    g.restore()
    g.strokeStyle = '#c9b78e'; g.lineWidth = 2.6 * u
    g.beginPath(); g.moveTo(x, Math.max(0, top - 84 * u)); g.lineTo(x, feet - 6 * u); g.stroke()
    g.save()
    g.translate(x - 3 * u, feet)
    g.scale(u, u)
    walker(g, 0, 1, 0, 0, 1)
    // the lantern
    g.strokeStyle = '#4f7a74'; g.lineWidth = 6; g.beginPath(); g.moveTo(4, -58); g.lineTo(24, -50); g.stroke()
    g.fillStyle = '#30463e'; g.fillRect(17, -49, 16, 4); g.fillRect(16, -26, 18, 5)
    g.fillStyle = 'rgb(255 244 180 / 0.6)'; g.fillRect(18, -45, 14, 19)
    flame(g, 25, -27, 0.72)
    g.restore()
  }
  return { size, paint, box: () => b }
}
