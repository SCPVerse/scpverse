// SCP-939: what can be seen of the corridor through ten centimetres of glass. A small picture worked out pixel by
// pixel (how far each one is, what it is made of, how the turning lamp reaches it), stretched soft behind the wet
// pane; the damp, the breath and the marks go on top at full size. No outline of the thing is ever shown up close.
export interface View { t: number; lit: number; day: number; who: number; amt: number; high: number; mark: number; back: number }
export interface Glass { v: View; draw(): void; size(): void }

const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
const noise = (a: number, b: number) => {
  const i = Math.floor(a), j = Math.floor(b)
  let u = a - i, v = b - j
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v
}
const fbm = (a: number, b: number, n = 4) => { let s = 0, k = 0.5; for (let i = 0; i < n; i++) { s += k * noise(a, b); a = a * 2.03 + 7.1; b = b * 2.03 + 3.7; k *= 0.5 } return s }
const step = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

const W = 1.42, U = 1.28, D = 1.55, LX = 0.95, LY = 1.1, LZ = 6.6
/** Everything about a pixel that does not change: its steady light, how much of the beam it takes and from where. */
interface Map_ { w: number; h: number; base: Float32Array; beam: Float32Array; ang: Uint8Array; beam2: Float32Array; ang2: Uint8Array; fog: Float32Array; white: Uint8ClampedArray }
function survey(w: number, h: number): Map_ {
  const n = w * h
  const m: Map_ = { w, h, base: new Float32Array(n), beam: new Float32Array(n), ang: new Uint8Array(n), beam2: new Float32Array(n), ang2: new Uint8Array(n), fog: new Float32Array(n), white: new Uint8ClampedArray(n * 3) }
  const turn = (x: number, z: number) => Math.round((Math.atan2(z, x) / (Math.PI * 2)) * 256) & 255
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const dx = ((x + 0.5 - w / 2) / h) * 1.16, dy = (-(y + 0.5 - h / 2) / h) * 1.16 - 0.03
    const tx = W / Math.max(1e-4, Math.abs(dx)), ty = (dy > 0 ? U : D) / Math.max(1e-4, Math.abs(dy)), tz = 24
    const k = Math.min(tx, ty, tz)
    const px = dx * k, py = dy * k, pz = k
    const wall = k === tx, floor = !wall && k === ty && dy < 0, roof = !wall && k === ty && dy > 0
    let a = 0.36 + 0.34 * fbm((wall ? pz : px) * 2.2, (wall ? py : pz) * 2.4)
    if (wall) {
      const seam = Math.abs(((pz / 2.1) % 1) - 0.5) * 2.1
      if (seam < 0.025) a *= 0.4
      a *= py < -0.42 ? 0.6 : py < -0.36 ? 1.5 : 1
      a *= 1 - 0.6 * step(0.5, 0.72, fbm(pz * 1.5, py * 0.4 + 4))
      const door = Math.abs((((pz + (dx > 0 ? 2.6 : 0)) / 6.2) % 1) - 0.5) * 6.2
      if (door < 0.52 && py < 0.62) a *= door > 0.45 || py > 0.55 ? 1.5 : 0.36
    }
    if (roof) { a *= 0.62; const pipe = Math.abs(Math.abs(px) - 0.86); if (pipe < 0.12) a *= 2.1 - pipe * 9 }
    const light = (ax: number, ay: number, az: number, nx: number, ny: number, nz: number) => {
      const lx = ax - LX, ly = ay - LY, lz = az - LZ, q = lx * lx + ly * ly + lz * lz, r = Math.sqrt(q)
      return { q, f: Math.max(0, -(lx * nx + ly * ny + lz * nz) / r) * 0.72 + 0.28, a: turn(lx, lz) }
    }
    const l = wall ? light(px, py, pz, -Math.sign(dx), 0, 0) : light(px, py, pz, 0, floor ? 1 : roof ? -1 : 0, !floor && !roof ? -1 : 0)
    m.base[i] = a * l.f * (3.4 / (l.q + 0.9)) + a * 0.03
    m.beam[i] = a * l.f * (24 / (l.q + 2.2))
    m.ang[i] = l.a
    const puddle = floor ? step(0.42, 0.6, fbm(px * 1.4 + 2, pz * 0.8)) : 0
    if (floor) {
      // the wet floor gives back the wall or the ceiling it points at, shaken a little
      const sx = dx + (noise(px * 11, pz * 7) - 0.5) * 0.07 * (1.2 - puddle), sy = -dy + (noise(px * 7 + 9, pz * 9) - 0.5) * 0.05
      const k2 = Math.min((W - px * Math.sign(sx)) / Math.max(1e-4, Math.abs(sx)), (U + D) / Math.max(1e-4, sy))
      const o = light(px + sx * k2, -D + sy * k2, pz + k2, -Math.sign(sx) * 0.7, -0.4, 0)
      m.beam2[i] = o.f * (7 / (o.q + 2.2)) * (0.16 + 0.62 * puddle)
      m.ang2[i] = o.a
      const gl = Math.max(0, 1 - Math.hypot(px + sx * ((LZ - pz)) - LX, -D + sy * (LZ - pz) - LY) * 0.7)
      m.base[i] += gl * gl * 0.9 * (0.2 + puddle)
    }
    m.fog[i] = 1 - Math.exp(-k * 0.082)
    // the same place under white tubes
    const tube = roof && Math.abs(px) < 0.17 && Math.abs(((pz / 3.4 + 0.3) % 1) - 0.5) * 3.4 < 1.15
    const lum = tube ? 1.5 : a * (floor ? 1.15 + puddle * 0.5 : roof ? 0.9 : 1.2) * (1.15 + 0.35 * Math.cos(pz * 1.848 + 1.9))
    const f = 1 - Math.exp(-k * 0.045)
    m.white[i * 3] = 255 * (lum * 0.84 * (1 - f) + 0.7 * f)
    m.white[i * 3 + 1] = 255 * (lum * 0.95 * (1 - f) + 0.8 * f)
    m.white[i * 3 + 2] = 255 * (lum * 0.92 * (1 - f) + 0.78 * f)
  }
  return m
}
const layer = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(2, Math.round(w))
  c.height = Math.max(2, Math.round(h))
  return [c, c.getContext('2d')!] as const
}

export function glass(cv: HTMLCanvasElement): Glass {
  const v: View = { t: 0, lit: 0, day: 0, who: 0, amt: 0, high: 0, mark: 0, back: 0 }
  const g = cv.getContext('2d')!
  let m: Map_ | null = null
  let pic = layer(2, 2)
  let img = pic[1].createImageData(2, 2)
  let damp = layer(2, 2)[0] // standing damp round the edges
  let puff = layer(2, 2)[0] // one breath
  let hand = layer(2, 2)[0] // damp with the mark of a hand wiped out of it
  let palm = layer(2, 2)[0]
  let drops: [number, number, number, number][] = []
  const lut = Float32Array.from({ length: 256 }, (_, i) => Math.max(0, Math.cos((i / 256) * Math.PI * 2)) ** 9)

  const mist = (w: number, h: number, f: (u: number, w2: number, a: number, b: number) => number) => {
    const [c, q] = layer(w, h)
    const d = q.createImageData(c.width, c.height)
    for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) {
      d.data[i - 3] = d.data[i - 2] = d.data[i - 1] = 255
      d.data[i] = 255 * Math.max(0, Math.min(1, f(x / c.width - 0.5, y / c.height - 0.5, x, y)))
    }
    q.putImageData(d, 0, 0)
    return c
  }
  /** The same damp in the colour of the red lamp. */
  const red = new Map<HTMLCanvasElement, HTMLCanvasElement>()
  const redden = (c: HTMLCanvasElement) => {
    const [o, q] = layer(c.width, c.height)
    q.drawImage(c, 0, 0)
    q.globalCompositeOperation = 'source-in'
    q.fillStyle = '#c4453a'
    q.fillRect(0, 0, o.width, o.height)
    red.set(c, o)
  }
  const size = () => {
    const b = cv.getBoundingClientRect()
    if (!b.width || !b.height) return
    const k = Math.min(1.5, devicePixelRatio || 1)
    const nw = Math.round(b.width * k), nh = Math.round(b.height * k)
    if (cv.width === nw && cv.height === nh && m) return
    cv.width = nw
    cv.height = nh
    const h = 230, w = Math.min(520, Math.round((h * nw) / nh))
    m = survey(w, h)
    pic = layer(w, h)
    img = pic[1].createImageData(w, h)
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255
    damp = mist(260, (260 * nh) / nw, (a, c, x, y) => step(0.3, 0.62, Math.hypot(a, c * 1.04) + (fbm(x * 0.05, y * 0.05) - 0.5) * 0.3) * 0.62 + step(0.52, 0.8, fbm(x * 0.03 + 5, y * 0.03)) * 0.24)
    puff = mist(200, 200, (a, c, x, y) => step(0.5, 0.1, Math.hypot(a, c * 1.12) + (fbm(x * 0.04, y * 0.04) - 0.5) * 0.3) * 0.95)
    const [hc, q] = layer(300, 300)
    q.drawImage(puff, 0, 0, 300, 300)
    const [pc, pq] = layer(300, 300)
    q.globalCompositeOperation = 'destination-out'
    for (const o of [q, pq]) {
      o.lineCap = 'round'
      o.filter = 'blur(2px)'
      o.strokeStyle = o.fillStyle = '#24312f'
      o.translate(150, 178)
      o.rotate(0.2)
      o.beginPath()
      o.ellipse(0, 0, 34, 42, 0, 0, 7)
      o.fill()
      for (const [a, c, e, f, s] of [[-18, -30, -46, -112, 17], [2, -34, 4, -128, 18], [20, -28, 54, -104, 17], [-24, 8, -84, 6, 18]]) {
        // thick at the palm, thin before the tip, swollen at the joint in the middle
        for (let q = 0; q <= 1; q += 0.02) {
          o.beginPath()
          o.arc(a + (e - a) * q + Math.sin(q * 3.1) * (e > 0 ? 5 : -5), c + (f - c) * q, s * (0.66 - q * 0.36 + 0.1 * Math.exp(-((q - 0.5) ** 2) * 60)), 0, 7)
          o.fill()
        }
        // long narrow tips, dragged down the pane
        o.lineWidth = 4
        o.beginPath()
        o.moveTo(e, f)
        o.lineTo(e + (e - a) * 0.3, f + (f - c) * 0.2)
        o.stroke()
      }
    }
    hand = hc
    palm = pc
    red.clear()
    ;[damp, puff, hand].forEach(redden)
    drops = Array.from({ length: Math.round(nw * 0.13) }, () => [Math.random() * nw, Math.random() * nh, (0.7 + Math.random() ** 4 * 3.4) * k, Math.random()])
  }
  /** A person this close is a dark shape with an arm across the eyes. */
  const person = (o: number) => {
    const { width: w, height: h } = cv
    g.save()
    g.globalAlpha = o
    g.filter = `blur(${h * 0.008}px)`
    g.translate(w * 0.53 + Math.sin(v.t * 0.9) * h * 0.005, h * 0.56)
    g.scale(h, h)
    g.fillStyle = '#10181a'
    g.beginPath()
    g.ellipse(0, -0.25, 0.082, 0.108, 0, 0, 7)
    g.fill()
    g.beginPath()
    g.moveTo(-0.035, -0.17)
    g.bezierCurveTo(-0.05, -0.11, -0.19, -0.11, -0.21, -0.02)
    g.bezierCurveTo(-0.24, 0.12, -0.24, 0.3, -0.23, 0.6)
    g.lineTo(0.22, 0.6)
    g.bezierCurveTo(0.22, 0.3, 0.2, 0.1, 0.2, -0.01)
    g.bezierCurveTo(0.18, -0.11, 0.05, -0.11, 0.035, -0.17)
    g.fill()
    g.lineCap = g.lineJoin = 'round'
    g.strokeStyle = '#18272a'
    g.lineWidth = 0.075
    g.beginPath()
    g.moveTo(0.17, 0.02)
    g.quadraticCurveTo(0.29, -0.08, 0.23, -0.19)
    g.lineTo(-0.03, -0.27)
    g.stroke()
    g.restore()
  }
  /** Far off, on its way out of the light, low and large. It never gets clearer than this. */
  const away = (b: number, on: number) => {
    const { width: w, height: h } = cv
    const s = h * (0.34 - b * 0.22)
    g.save()
    g.globalAlpha = on * (1 - step(0.7, 1, b)) * 0.9
    g.filter = `blur(${h * 0.013}px)`
    g.translate(w * (0.4 + b * 0.075), h * (0.62 - b * 0.09))
    g.scale(s, s)
    g.fillStyle = '#231c1e'
    g.beginPath()
    g.ellipse(0, -0.1, 0.42, 0.22, -0.1, 0, 7)
    g.fill()
    g.strokeStyle = '#231c1e'
    g.lineCap = 'round'
    g.lineWidth = 0.1
    const st = Math.sin(b * 22) * 0.12
    for (const [a, c] of [[-0.3, st], [-0.16, -st], [0.2, -st], [0.33, st]]) {
      g.beginPath()
      g.moveTo(a, 0)
      g.lineTo(a + c, 0.42)
      g.stroke()
    }
    g.restore()
  }
  return {
    v, size,
    draw() {
      if (!m) return
      const { width: w, height: h } = cv
      const an = v.t * 0.72
      const off = Math.round((an / (Math.PI * 2)) * 256)
      const on = Math.max(v.lit, v.day)
      const d = img.data
      const sway = 1 + 0.55 * Math.sin(an + 0.8)
      for (let i = 0, j = 0; i < m.base.length; i++, j += 4) {
        const f = m.fog[i]
        let e = (m.base[i] + m.beam[i] * lut[(m.ang[i] - off) & 255] + m.beam2[i] * lut[(m.ang2[i] - off) & 255]) * (1 - f * 0.7)
        e = e / (1 + e * 0.55)
        const r = 14 + e * 300 + f * 34 * sway, a = 5 + e * e * 62 + f * 3, b = 6 + e * e * 34 + f * 4
        if (on > 0.004) {
          d[j] = r + (m.white[i * 3] - r) * on
          d[j + 1] = a + (m.white[i * 3 + 1] - a) * on
          d[j + 2] = b + (m.white[i * 3 + 2] - b) * on
        } else {
          d[j] = r
          d[j + 1] = a
          d[j + 2] = b
        }
      }
      pic[1].putImageData(img, 0, 0)
      g.globalAlpha = 1
      g.imageSmoothingEnabled = true
      g.imageSmoothingQuality = 'high'
      g.drawImage(pic[0], 0, 0, w, h)
      // the lamp itself, turning
      if (on < 0.9) {
        const x = w / 2 + ((LX / LZ) / 1.16) * h, y = h / 2 - ((LY / LZ + 0.03) / 1.16) * h
        const hot = 0.45 + 0.55 * Math.max(0, Math.cos(an + 1.57)) ** 4
        const q = g.createRadialGradient(x, y, 0, x, y, h * 0.17)
        q.addColorStop(0, `rgb(255 196 170 / ${hot * (1 - on)})`)
        q.addColorStop(0.09, `rgb(255 70 44 / ${0.75 * hot * (1 - on)})`)
        q.addColorStop(1, 'rgb(200 20 10 / 0)')
        g.fillStyle = q
        g.fillRect(x - h * 0.2, y - h * 0.2, h * 0.4, h * 0.4)
      }
      if (v.back > 0) away(v.back, on)
      if (v.who > 0) person(v.who * on * 0.94)
      // damp takes the colour of the light behind it
      const glow = on > 0.5 ? 1 : 0.6 + 0.24 * Math.sin(an + 0.8)
      const tint = (c: HTMLCanvasElement, o: number, x: number, y: number, cw: number, ch: number) => {
        if (o < 0.01) return
        g.globalAlpha = Math.min(1, on > 0.5 ? o : o * glow)
        g.drawImage(on > 0.5 ? c : red.get(c) ?? c, x, y, cw, ch)
      }
      tint(damp, on > 0.5 ? 0.5 : 0.36, 0, 0, w, h)
      const by = h * (0.53 - v.high * 0.3), bs = h * (0.62 + v.high * 0.34) * (0.86 + v.amt * 0.2)
      tint(puff, v.amt * 0.9 * (1 - v.mark * on), w * 0.53 - bs / 2, by - bs / 2, bs, bs)
      tint(hand, v.mark * on * 1.4, w * 0.6 - h * 0.33, h * 0.33 - h * 0.33, h * 0.66, h * 0.66)
      if (v.mark * on > 0.05) {
        // the wiped part is clear glass: the corridor shows through it, darker than the damp
        g.globalAlpha = v.mark * on * 0.5
        g.drawImage(palm, w * 0.6 - h * 0.33, 0, h * 0.66, h * 0.66)
      }
      g.globalAlpha = 1
      for (const [x, y, r, s] of drops) {
        // some of them let go and run
        const yy = s > 0.9 ? (y + v.t * (6 + s * 14)) % (h + 20) : y
        g.fillStyle = on > 0.5 ? 'rgb(40 60 58 / 0.22)' : `rgb(255 ${96 + s * 60} ${76 + s * 50} / ${0.12 + s * 0.2 * glow})`
        g.beginPath()
        g.arc(x, yy, r, 0, 7)
        g.fill()
        if (r > 2) {
          g.fillStyle = on > 0.5 ? 'rgb(255 255 255 / 0.6)' : `rgb(255 210 196 / ${0.4 * glow})`
          g.fillRect(x - r * 0.4, yy - r * 0.5, r * 0.5, r * 0.4)
        }
      }
      const q = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62)
      q.addColorStop(0, 'transparent')
      q.addColorStop(1, `rgb(8 2 2 / ${on > 0.5 ? 0.25 : 0.72})`)
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
    },
  }
}
