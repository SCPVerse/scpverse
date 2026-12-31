// SCP-1437: the desert at night seen from straight above, and the hole. Worked out once per size, pixel by pixel:
// wind ripples lit by a work lamp, four walls of rock going down until the light gives up. Then the loose sand,
// which falls up out of the hole like everything else.
const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
// Neighbouring pixels ask for the same corners again and again, and a sine is dear: the last ones are kept.
const N = 4096, KI = new Int32Array(N).fill(1e9), KJ = new Int32Array(N), KV = new Float64Array(N)
const corner = (i: number, j: number) => {
  const p = (i & 63) | ((j & 63) << 6)
  if (KI[p] !== i || KJ[p] !== j) (KI[p] = i), (KJ[p] = j), (KV[p] = hash(i, j))
  return KV[p]
}
const noise = (a: number, b: number) => {
  const i = Math.floor(a), j = Math.floor(b)
  let u = a - i, v = b - j
  u = u * u * (3 - 2 * u)
  v = v * v * (3 - 2 * v)
  return (corner(i, j) * (1 - u) + corner(i + 1, j) * u) * (1 - v) + (corner(i, j + 1) * (1 - u) + corner(i + 1, j + 1) * u) * v
}
const fbm = (a: number, b: number, n = 4) => { let s = 0, k = 0.5; for (let i = 0; i < n; i++) { s += k * noise(a, b); a = a * 2.03 + 7.1; b = b * 2.03 + 3.7; k *= 0.5 } return s }
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Where the hole is, in the pixels of the scene: its middle and half its side. */
export interface Hole { x: number; y: number; s: number }
export function paint(cv: HTMLCanvasElement, w: number, h: number, hole: Hole, day: boolean): void {
  const q = Math.min(1, 760 / Math.max(w, h))
  const W = (cv.width = Math.max(2, Math.round(w * q))), H = (cv.height = Math.max(2, Math.round(h * q)))
  const g = cv.getContext('2d')!
  const img = g.createImageData(W, H)
  const d = img.data
  const S = hole.s
  // the lamp stands up and to the left of the hole; the sun, later, comes in low from the right
  const lx = hole.x - S * 1.5, ly = hole.y - S * 1.35
  const height = (x: number, y: number) => {
    const wob = fbm(x * 0.006, y * 0.006, 3) * 9
    return Math.sin((x * 0.32 + y * 0.95) * 0.17 + wob) * 0.5 + fbm(x * 0.012 + 9, y * 0.012, 3) * 5 + noise(x * 0.5, y * 0.5) * 0.35
  }
  for (let j = 0, i = 0; j < H; j++) for (let c = 0; c < W; c++, i += 4) {
    const x = (c + 0.5) / q, y = (j + 0.5) / q
    // the edge is broken rock, never a ruled line
    const rough = (fbm(x * 0.05, y * 0.05, 3) - 0.45) * S * 0.05
    const px = x - hole.x, py = y - hole.y
    const m = Math.max(Math.abs(px), Math.abs(py))
    let r: number, a: number, b: number
    if (m < S + rough) {
      const z = 1.35 * (S / Math.max(m, 1) - 1) // in sides of the hole
      const side = Math.abs(px) > Math.abs(py)
      const along = ((side ? py : px) / S) * (1 + z / 1.35)
      const bed = fbm(z * 3.2 + (side ? 4 : 0), along * 0.7 + Math.sign(side ? px : py) * 7, 4)
      const chip = noise(z * 16, along * 9)
      const lit = side ? (px > 0 ? 1 : 0.3) : py > 0 ? 0.82 : 0.24
      const e = (day ? 0.95 : 0.85) * lit * Math.exp(-z * (day ? 0.95 : 1.25)) * (0.35 + bed * 1.05 + (chip - 0.5) * 0.25)
      r = e * 236 + 3
      a = e * 158 + 5 + (1 - lit) * 7 * Math.exp(-z * 1.6)
      b = e * 96 + 8 + (1 - lit) * 14 * Math.exp(-z * 1.6)
    } else {
      const k = height(x, y)
      const nx = k - height(x + 3, y), ny = k - height(x, y + 3)
      const dx = lx - x, dy = ly - y, r2 = (dx * dx + dy * dy) / (S * S)
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + S * S * 0.5)
      const grain = 0.9 + hash(c, j) * 0.2
      const lip = smooth(S * 1.16, S * 1.0, m) // trodden and swept bare near the edge
      if (day) {
        const s = Math.max(0.05, 0.6 + (nx * 0.5 - ny) * 0.62) * grain * (1 - lip * 0.13)
        r = 84 + s * 190
        a = 74 + s * 140
        b = 82 + s * 72
      } else {
        const s = Math.max(0, 0.42 + (nx * dx + ny * dy) * inv * 0.85) * (5.4 / (r2 + 3.1)) * grain * (1 - lip * 0.18)
        const amb = (0.8 + nx * 0.3) * grain
        r = 8 + amb * 11 + s * 205
        a = 26 + amb * 26 + s * 134
        b = 36 + amb * 33 + s * 62
      }
      // the fence, only as the shadow it throws on the sand
      const fx = x + (day ? -y * 0.2 : 0), out = smooth(S * 2.1, S * 3, Math.max(Math.abs(px), Math.abs(py) * 1.2))
      const u = Math.abs((((fx + y) / 34) % 1 + 1) % 1 - 0.5), v = Math.abs((((fx - y) / 34) % 1 + 1) % 1 - 0.5)
      const net = Math.max(smooth(0.44, 0.49, u), smooth(0.44, 0.49, v)) * out * 0.2
      r *= 1 - net
      a *= 1 - net
      b *= 1 - net * 0.7
    }
    d[i] = r
    d[i + 1] = a
    d[i + 2] = b
    d[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
}

interface Grain { x: number; y: number; z: number; v: number; r: number }
/** Loose sand that comes up out of the hole. `rain` turns it into the answer to somebody's request. */
export function grains(cv: HTMLCanvasElement) {
  const g = cv.getContext('2d')!
  let w = 2, h = 2, k = 1
  let hole: Hole = { x: 0, y: 0, s: 1 }
  let all: Grain[] = []
  /** Stones: sent up by whoever is filling the hole on the other side. Some of them stay on the sand. */
  let rocks: { x: number; y: number; z: number; v: number; r: number; a: number; end: number }[] = []
  const born = (z = 0): Grain => ({ x: (Math.random() - 0.5) * 1.7, y: (Math.random() - 0.5) * 1.7, z, v: 0.25 + Math.random() * 0.5, r: 0.6 + Math.random() * 1.5 })
  return {
    size(nw: number, nh: number, at: Hole) {
      k = Math.min(2, devicePixelRatio || 1)
      w = nw
      h = nh
      hole = at
      cv.width = Math.round(w * k)
      cv.height = Math.round(h * k)
    },
    heave(still: boolean) {
      if (still && rocks.length) return
      for (let i = 0; i < 64; i++) {
        const side = Math.random() * Math.PI * 2
        const far = i % 3 === 0
        const m = 0.3 + Math.random() * 0.5
        const x = Math.cos(side) * m
        const y = Math.sin(side) * m
        // those that stay come down outside the edge
        const past = (2.1 / Math.max(Math.abs(x), Math.abs(y)) - 1) / 1.5
        rocks.push({ x, y, z: -0.6 - Math.random() * 3, v: 1.5 + Math.random() * 0.9, r: 0.012 + Math.random() ** 2 * 0.05, a: Math.random() * 6, end: far ? past + Math.random() * 1.1 : 99 })
      }
      if (still) rocks = rocks.filter((p) => p.end < 99).map((p) => ({ ...p, z: p.end }))
    },
    clear() {
      rocks = []
    },
    /** dt in seconds; rain 0…1; gust: how hard something is coming up. */
    draw(dt: number, rain: number, gust: number) {
      const n = Math.round(36 + gust * 90 + rain * 620)
      while (all.length < n) all.push(born(-2.2 * Math.random()))
      g.setTransform(k, 0, 0, k, 0, 0)
      g.clearRect(0, 0, w, h)
      g.lineCap = 'round'
      const at = (p: Grain, z: number) => { const f = z < 0 ? 1 / (1 - z / 1.35) : 1 + z * 1.5; return [hole.x + p.x * hole.s * f * 0.56, hole.y + p.y * hole.s * f * 0.56, f] }
      all = all.filter((p) => {
        const was = p.z
        p.z += p.v * dt * (rain > 0.02 ? 3.2 : 0.55 + gust * 2)
        const [x, y, f] = at(p, p.z)
        if (p.z > 2.4 || x < -20 || y < -20 || x > w + 20 || y > h + 20) return false
        const o = Math.max(0, Math.min(1, (p.z + 2) * 0.7)) * Math.max(0, 1 - p.z / 2.4)
        if (rain > 0.02) {
          const [ox, oy] = at(p, was - 0.09)
          g.strokeStyle = `rgb(190 232 240 / ${o * 0.75})`
          g.lineWidth = p.r * f * 0.8
          g.beginPath()
          g.moveTo(ox, oy)
          g.lineTo(x, y)
          g.stroke()
        } else {
          g.fillStyle = `rgb(255 214 150 / ${o * 0.6})`
          g.beginPath()
          g.arc(x, y, p.r * Math.min(2.4, f), 0, 7)
          g.fill()
        }
        return true
      })
      rocks = rocks.filter((p) => {
        const down = p.z >= p.end
        if (!down) (p.z = Math.min(p.end, p.z + p.v * dt)), (p.a += dt * 3 * (p.r < 0.03 ? 1 : -0.6))
        const f = p.z < 0 ? 1 / (1 - p.z / 1.35) : 1 + p.z * 1.5
        const px = hole.x + p.x * hole.s * f * 0.56
        const py = hole.y + p.y * hole.s * f * 0.56
        if (px < -40 || py < -40 || px > w + 40 || py > h + 40) return false
        const r = p.r * hole.s * (down ? 1.5 : Math.min(2, f))
        g.globalAlpha = Math.max(0, Math.min(1, (p.z + 2) * 0.8))
        for (const [ox, oy, c] of [[r * 0.5, r * 0.7, 'rgb(20 14 8 / 0.45)'], [0, 0, '#6d4b30'], [-r * 0.16, -r * 0.2, '#a87c52']] as [number, number, string][]) {
          const q = c === '#a87c52' ? r * 0.66 : r
          g.fillStyle = c
          g.beginPath()
          for (let i = 0; i < 6; i++) g.lineTo(px + ox + Math.cos(p.a + i * 1.05) * q * (0.8 + ((i * 37 + Math.round(p.r * 9e3)) % 5) * 0.07), py + oy + Math.sin(p.a + i * 1.05) * q * 0.86)
          g.fill()
        }
        g.globalAlpha = 1
        return true
      })
    },
  }
}
