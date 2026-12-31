// What is seen past the radio of SCP-1281: the dark beyond the planets, a star called Sol, the probe and the dish of the
// post. Everything eases: no light here can go up and down more than once a second.
import { ease, mix, rnd } from '../../views/tapes/kit'
import { CAPS, LAMPS, lights, shell, TH, TW, type Shell } from './shell'

/** off · hear: our radio reaches it · idle: it listens · talk · gather: everything runs to the bulge · tip: one light */
export type Glow = 'off' | 'hear' | 'idle' | 'talk' | 'gather' | 'tip' | 'last'
export interface Scene {
  glow: Glow
  /** For 'gather' and 'last': how far it went, 0..1. */
  k: number
  /** The seven lozenges, as they should be. */
  caps: number[]
  temp: number
  scar: number
  /** How much there is to see, 0..1. */
  light: number
  /** 0 the dish looks at the probe, 1 it looks outwards. */
  dish: number
  /** The star, when somebody asks for its name. */
  star: number
  /** Kept at Outpost 120-09, not in space any more. */
  kept: boolean
  /** Seconds since the signal left, or -1. */
  sent: number
  fit(box: DOMRect, desk: number): void
  draw(dt: number): void
  /** For the tests: the highest level among the lights. */
  peak(): number
}
const cut = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const wave = (x: number) => (0.5 + 0.5 * Math.cos(x * 6.2832)) ** 3

export function makeScene(cv: HTMLCanvasElement, calm: boolean): Scene {
  const g = cv.getContext('2d')!
  const small = Math.min(innerWidth, innerHeight) < 560
  // the page is shown first, and the shell is worked out right after
  let sh: Shell | null = null
  setTimeout(() => (sh = shell(small ? 0.66 : 1)))
  const lv = new Float32Array(LAMPS.length)
  const cp = new Float32Array(CAPS.length)
  let dishLv = 0
  let W = 0
  let H = 0
  let D = 1
  let at = { x: 0, y: 0, s: 1, a: 0 }
  let mast = { x: 0, y: 0, r: 40 }
  let sky: HTMLCanvasElement | null = null
  let t = 0
  let hot = 50
  let sinceIce = 9
  const motes: { x: number; y: number; vx: number; vy: number; l: number; m: number }[] = []

  const paintSky = (kept: boolean) => {
    sky = document.createElement('canvas')
    sky.width = cv.width
    sky.height = cv.height
    const q = sky.getContext('2d')!
    q.scale(D, D)
    const v = q.createLinearGradient(0, 0, 0, H)
    if (kept) {
      // a cold store: ribs on the wall, a floor with frost on it, one lamp above
      v.addColorStop(0, '#0d1c2c')
      v.addColorStop(1, '#1b3246')
      q.fillStyle = v
      q.fillRect(0, 0, W, H)
      for (let x = -20; x < W; x += 84) {
        q.fillStyle = 'rgb(150 190 214 / 0.07)'
        q.fillRect(x, 0, 14, H)
        q.fillStyle = 'rgb(2 8 16 / 0.32)'
        q.fillRect(x + 14, 0, 7, H)
      }
      const l = q.createRadialGradient(at.x, 0, 10, at.x, 0, Math.max(W, H) * 0.7)
      l.addColorStop(0, 'rgb(196 226 240 / 0.34)')
      l.addColorStop(1, 'rgb(120 170 200 / 0)')
      q.fillStyle = l
      q.fillRect(0, 0, W, H)
      return
    }
    v.addColorStop(0, '#040a16')
    v.addColorStop(1, '#0a1a2e')
    q.fillStyle = v
    q.fillRect(0, 0, W, H)
    const n = Math.round((W * H) / 5200)
    for (let i = 0; i < n; i++) {
      const b = rnd(i + 11) ** 5
      q.fillStyle = `rgb(${190 + rnd(i) * 50} ${212 + rnd(i + 2) * 30} 240 / ${0.16 + b * 0.7})`
      q.beginPath()
      q.arc(rnd(i * 2 + 5) * W, rnd(i * 2 + 6) * H, 0.5 + b * 0.9, 0, 7)
      q.fill()
    }
  }
  const level = (i: number, m: Glow): number => {
    const l = LAMPS[i]
    if (m === 'hear') return 0.12 + 0.72 * wave(Math.abs(l.u - 0.605) * 1.5 + t / 1.7) * (l.hump ? 0.3 : 1)
    if (m === 'idle') return 0.24 + 0.1 * Math.sin(t * 0.9 + l.u * 5 + i)
    if (m === 'talk') return 0.3 + 0.62 * wave(l.u * 1.25 + t / 2.1 + (l.hump ? i * 0.09 : 0))
    if (m === 'gather') {
      if (l.hump) return 0.35 + it.k * (0.4 + 0.25 * Math.sin((t * 6.2832) / 1.5 + i * 1.4))
      return cut(1.15 - it.k * 1.5 + (0.5 - Math.abs(l.u - 0.3)) * 0.9) * (0.35 + 0.5 * wave(Math.abs(l.u - 0.3) * 1.5 + t / 1.6))
    }
    if (m === 'last') return cut((l.hump ? 0.12 : l.u) * 8 + 1 - it.k * 9.4) * 0.4
    return 0
  }
  const probe = () => {
    g.save()
    g.translate(at.x, at.y + (calm || it.kept ? 0 : Math.sin(t * 0.33) * 4))
    g.rotate(at.a + (calm || it.kept ? 0 : Math.sin(t * 0.21) * 0.007))
    g.scale(at.s, at.s)
    g.translate(-TW / 2, -TH / 2 - 14)
    if (it.kept) {
      // two slings to the ceiling
      g.strokeStyle = '#7f98a8'
      g.lineWidth = 9
      g.lineCap = 'round'
      for (const x of [250, 760]) {
        g.beginPath()
        g.moveTo(x, 330)
        // straight up on the screen, whatever way it hangs
        g.lineTo(x - Math.sin(at.a) * 2400, 330 - Math.cos(at.a) * 2400)
        g.stroke()
      }
    }
    g.imageSmoothingQuality = 'high'
    if (sh) g.drawImage(sh.pic, 0, 0, TW, TH)
    if (it.kept) {
      g.strokeStyle = 'rgb(38 58 74 / 0.92)'
      g.lineWidth = 26
      for (const [x, a, b] of [[250, 176, 460], [760, 214, 446]]) {
        g.beginPath()
        g.moveTo(x, a)
        g.quadraticCurveTo(x + 34, (a + b) / 2, x, b)
        g.stroke()
      }
    }
    lights(g, lv, cp, dishLv)
    for (const m of motes) {
      g.globalAlpha = Math.min(1, m.l) * 0.7
      g.fillStyle = '#d6ecf6'
      g.fillRect(m.x, m.y, m.m, m.m)
    }
    g.restore()
  }
  const antenna = () => {
    const { x, y, r } = mast
    const to = Math.atan2(at.y - y, at.x - x)
    // outwards is away from Sol
    const a = mix(to, small ? -1.42 : -1.12, ease(it.dish))
    g.save()
    g.translate(x, y)
    g.lineCap = 'round'
    g.strokeStyle = '#2c4358'
    g.lineWidth = r * 0.14
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(0, r * 3)
    g.moveTo(0, r * 0.9)
    g.lineTo(-r * 0.55, r * 3)
    g.moveTo(0, r * 0.9)
    g.lineTo(r * 0.55, r * 3)
    g.stroke()
    g.rotate(a)
    // the bowl, from the side, open towards where it listens
    const b = g.createLinearGradient(0, -r, 0, r)
    b.addColorStop(0, '#8fb0c4')
    b.addColorStop(1, '#31495f')
    g.fillStyle = b
    g.beginPath()
    g.moveTo(r * 0.42, -r)
    g.quadraticCurveTo(-r * 0.5, 0, r * 0.42, r)
    g.quadraticCurveTo(r * 0.16, 0, r * 0.42, -r)
    g.fill()
    g.strokeStyle = '#8fb0c4'
    g.lineWidth = r * 0.06
    g.beginPath()
    g.moveTo(r * 0.3, -r * 0.7)
    g.lineTo(r * 0.95, 0)
    g.lineTo(r * 0.3, r * 0.7)
    g.stroke()
    g.fillStyle = '#d6ecf6'
    g.beginPath()
    g.arc(r * 0.95, 0, r * 0.11, 0, 7)
    g.fill()
    g.restore()
    if (it.sent >= 0) {
      const dx = Math.cos(a)
      const dy = Math.sin(a)
      const far = Math.hypot(W, H)
      for (let i = 0; i < 4; i++) {
        const k = (it.sent - i * 0.7) / 6.5
        if (k <= 0 || k >= 1) continue
        g.strokeStyle = `rgb(176 250 226 / ${(1 - k) * 0.85})`
        g.lineWidth = 2.6
        g.beginPath()
        g.arc(x + dx * r, y + dy * r, r * 0.4 + k * far * 0.62, a - 0.3, a + 0.3)
        g.stroke()
      }
      // and a point of light that goes on after them, slower
      const q = it.sent / 15
      if (q > 0.04 && q < 1) {
        const d = r + ease(q * 0.5) * far * 1.2
        const l = 9 + 5 * (1 - q)
        const X = x + dx * d
        const Y = y + dy * d
        const p = g.createRadialGradient(X, Y, 0, X, Y, l)
        p.addColorStop(0, `rgb(226 255 246 / ${Math.min(1, (1 - q) * 2.4)})`)
        p.addColorStop(1, 'rgb(143 233 207 / 0)')
        g.fillStyle = p
        g.fillRect(X - l, Y - l, l * 2, l * 2)
      }
    }
  }
  const it: Scene = {
    glow: 'off', k: 0, caps: [0, 0, 0, 0, 0, 0, 0], temp: 50, scar: 0, light: 0.4, dish: 0, star: 0, kept: false, sent: -1,
    fit(box, desk) {
      W = cv.clientWidth
      H = cv.clientHeight
      D = Math.min(devicePixelRatio || 1, small ? 2 : 1.5)
      cv.width = Math.round(W * D)
      cv.height = Math.round(H * D)
      // the whole of it in the space there is: lying down in a wide window, standing on its tip in a tall one
      let best = { s: 0, a: 0, v: 0 }
      for (let a = 0; a <= 1.2; a += 0.06) {
        const c = Math.cos(a)
        const n = Math.sin(a)
        const s = Math.min(box.width / (1180 * c + 400 * n), box.height / (1180 * n + 400 * c))
        // where it could lie or stand, it leans: there is more of it to see and the hump stays on top
        const v = s * (box.height > box.width * 0.62 ? 1 + 0.32 * Math.min(a, 0.9) : 1)
        if (v > best.v * 1.004) best = { s, a, v }
      }
      const s = Math.min(best.s, 0.86)
      at = { x: box.left + box.width / 2, y: box.top + box.height / 2, s, a: best.a || -0.035 }
      const r = small ? 21 : 34
      mast = { x: W - (small ? 44 : Math.max(96, W * 0.13)), y: desk - r * 1.7, r }
      paintSky(it.kept)
      sinceIce = 9
    },
    peak: () => Math.max(...lv, ...cp),
    draw(dt) {
      if (!W) return
      t += dt
      sinceIce += dt
      // lights take a third of a second to come up and longer to go down
      const up = 1 - Math.exp(-dt * 4.2)
      const down = 1 - Math.exp(-dt * 2.4)
      for (let i = 0; i < lv.length; i++) {
        const v = level(i, it.glow)
        lv[i] += (v - lv[i]) * (v > lv[i] ? up : down)
      }
      for (let i = 0; i < cp.length; i++) cp[i] += (it.caps[i] - cp[i]) * (it.caps[i] > cp[i] ? up * 0.5 : down * 0.5)
      dishLv += ((it.glow === 'hear' ? 0.75 : 0) - dishLv) * (it.glow === 'hear' ? up : down)
      if (sh && sinceIce > (small ? 0.12 : 0.07)) {
        sinceIce = 0
        sh.set(it.temp, it.scar, it.light)
      }
      // ice that leaves as dust when the bulge warms up
      if (!calm && it.temp > hot + 0.02 && it.temp > 51 && motes.length < 70 && Math.random() < dt * 46) {
        const a = Math.PI * (1 + Math.random())
        motes.push({ x: 404 + Math.cos(a) * 150, y: 240 + Math.sin(a) * 110, vx: Math.cos(a) * (14 + Math.random() * 26), vy: Math.sin(a) * (14 + Math.random() * 26), l: 2 + Math.random() * 2.6, m: 2 + Math.random() * 3.4 })
      }
      hot = it.temp
      for (const m of motes) {
        m.x += m.vx * dt
        m.y += m.vy * dt
        m.l -= dt
      }
      while (motes.length && motes[0].l <= 0) motes.shift()
      if (it.sent >= 0) it.sent += dt

      g.setTransform(1, 0, 0, 1, 0, 0)
      if (sky) g.drawImage(sky, 0, 0)
      g.setTransform(D, 0, 0, D, 0, 0)
      if (!it.kept) {
        // Sol, from out here: only the brightest of the stars
        const x = W * (small ? 0.86 : 0.1)
        const y = H * (small ? 0.13 : 0.3)
        const r = (small ? 15 : 22) * (1 + it.star * 1.5)
        const q = g.createRadialGradient(x, y, 0, x, y, r)
        q.addColorStop(0, 'rgb(255 255 250 / 1)')
        q.addColorStop(0.12, 'rgb(240 248 255 / 0.8)')
        q.addColorStop(0.35, 'rgb(170 206 240 / 0.18)')
        q.addColorStop(1, 'rgb(120 170 220 / 0)')
        g.fillStyle = q
        g.fillRect(x - r, y - r, r * 2, r * 2)
      }
      antenna()
      probe()
    },
  }
  return it
}
