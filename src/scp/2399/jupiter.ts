// The planet of SCP-2399, all in code. The bands are painted once into a sheet, and every frame looks each point of the
// globe up in it: turning costs one table read per pixel. South is up, as in the telescopes that first saw the spot.
export type Pt = [number, number]
const RAD = Math.PI / 180
/** Where the spot is, in degrees of southern latitude, and its half sizes. */
const LAT = 22
const AX = 7.4, AY = 3.7
/** The sheet covers half a turn, and these latitudes. */
const LO = -24, HI = 90
export const lim = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
export const sheet = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v) }

/** One tile of soft noise, -1 to 1, that joins at every edge. The finer grain is this tile again, smaller. */
const N = 256
let tileC: Float32Array | null = null
const noise = () => {
  if (tileC) return tileC
  const t = new Float32Array(N * N)
  let amp = 1
  for (let oct = 0, cells = 8; oct < 3; oct++, cells *= 2, amp *= 0.5) {
    const v = (x: number, y: number) => rnd((x % cells) + (y % cells) * 57 + oct * 977) * 2 - 1
    for (let y = 0; y < N; y++) {
      const fy = (y / N) * cells, y0 = Math.floor(fy), ky = ease(fy - y0)
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * cells, x0 = Math.floor(fx), kx = ease(fx - x0)
        t[y * N + x] += amp * mix(mix(v(x0, y0), v(x0 + 1, y0), kx), mix(v(x0, y0 + 1), v(x0 + 1, y0 + 1), kx), ky)
      }
    }
  }
  return (tileC = t)
}
const at = (t: Float32Array, x: number, y: number) => {
  const x0 = Math.floor(x), y0 = Math.floor(y), kx = x - x0, ky = y - y0
  const a = x0 & 255, b = (x0 + 1) & 255, c = (y0 & 255) * N, d = ((y0 + 1) & 255) * N
  return mix(mix(t[c + a], t[c + b], kx), mix(t[d + a], t[d + b], kx), ky)
}

/** The bands, from the equator to the pole: degrees, colour. */
const BANDS: [number, string][] = [
  [-24, '#c98a56'], [-15, '#a9603a'], [-9, '#b87446'], [-6, '#ecd2a4'], [0, '#f6e6c6'], [5, '#efd6a8'], [7, '#c4814c'], [9.5, '#9c4f2e'], [12, '#b8693c'], [14, '#8f4427'], [17, '#c68a58'], [18.6, '#f0dab2'], [24, '#f4e4c4'],
  [27, '#e6c596'], [28.4, '#b06c40'], [31, '#c78d5c'], [32.4, '#efdcb8'], [36, '#dcb98c'], [38, '#a8704a'], [41, '#cfa67a'], [43, '#e2cba6'], [47, '#b58863'], [51, '#cdb292'], [55, '#9d7f68'], [61, '#ae9580'], [70, '#85706a'], [90, '#6d5c60'],
]
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
let painted: { tw: number; th: number; px: Uint32Array } | null = null
const paint = (tw: number) => {
  if (painted?.tw === tw) return painted
  const t = noise()
  const th = Math.round(((HI - LO) / 180) * tw)
  const px = new Uint32Array(tw * th)
  // colours ready for 16 lights
  const n = 1024
  const lut = new Uint32Array(n * 16)
  for (let i = 0, b = 0; i < n; i++) {
    const deg = LO + ((HI - LO) * i) / (n - 1)
    while (b < BANDS.length - 2 && deg > BANDS[b + 1][0]) b++
    const k = ease((deg - BANDS[b][0]) / (BANDS[b + 1][0] - BANDS[b][0]))
    const p = rgb(BANDS[b][1]), q = rgb(BANDS[b + 1][1])
    for (let l = 0; l < 16; l++) {
      const m = 0.8 + l * 0.0265
      const [r, g, bl] = [0, 1, 2].map((c) => Math.min(255, mix(p[c], q[c], k) * m))
      lut[i * 16 + l] = (255 << 24) | (bl << 16) | (g << 8) | r
    }
  }
  // the tile has to come round exactly after half a turn
  const s1 = (N * 2) / tw, s2 = (N * 6) / tw, s3 = (N * 14) / tw
  const perDeg = tw / 180
  const cosL = Math.cos(LAT * RAD)
  for (let y = 0; y < th; y++) {
    const deg0 = LO + ((HI - LO) * (y + 0.5)) / th
    for (let x = 0; x < tw; x++) {
      const lon = (x + 0.5) / perDeg - 90
      let deg = deg0
      let pale = 0
      const dx = (lon * cosL) / AX, dy = (deg0 - LAT) / AY
      const r2 = dx * dx + dy * dy
      if (r2 < 40) {
        // the bands run round the spot, like water round a stone
        const f = r2 > 1.02 ? 1 - 1 / r2 : 0.02
        deg = LAT + (deg0 - LAT) * mix(f, 1, lim((r2 - 24) / 16))
        pale = lim(1 - Math.abs(Math.sqrt(r2) - 1.12) * 2.6)
      }
      // and leave a wake to one side of it
      const wake = lon > 0 ? Math.exp(-((deg0 - 14) ** 2) / 50) * lim(lon / 9) * lim((66 - lon) / 40) : 0
      const a = at(t, x * s1, y * s1 * 3.1)
      const b = at(t, x * s2 + a * 26, y * s2 * 2.3 + a * 34)
      const c = at(t, x * s3 + b * 22, y * s3 * 1.7 + b * 30 + a * 20)
      deg += a * 1.5 + b * (1 + wake * 2.8) + c * (0.42 + wake * 1.1)
      const i = lim(Math.round(((deg - LO) / (HI - LO)) * (n - 1)), 0, n - 1)
      const l = lim(Math.round(7.5 + c * 4 + b * 2.4 + pale * 6), 0, 15)
      px[y * tw + x] = lut[i * 16 + l]
    }
  }
  return (painted = { tw, th, px })
}

/** The inside of the spot: a round of streaks, squeezed flat when it is drawn, so that turning it is a whirl. */
let eyeC: HTMLCanvasElement | null = null
const eye = () => {
  if (eyeC) return eyeC
  const z = 300
  const c = sheet(z, z)
  const g = c.getContext('2d')!
  const im = g.createImageData(z, z)
  const t = noise()
  const cols = ['#5e1a14', '#8c2a1b', '#b5402a', '#c95a38', '#e08d62', '#efb48a'].map(rgb)
  for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) {
    const dx = (x / z) * 2 - 1, dy = (y / z) * 2 - 1
    const r = Math.hypot(dx, dy)
    if (r >= 1) continue
    const an = (Math.atan2(dy, dx) / Math.PI / 2 + 1) % 1
    const tw = an * 256 + Math.log(r + 0.06) * 118
    const s = at(t, tw, r * 210) * 0.62 + at(t, tw * 2, r * 520 + 60) * 0.4
    const v = lim(0.1 + r * 0.44 + s * 0.42 + Math.exp(-((r - 0.84) ** 2) * 90) * 0.3) * 4.99
    const i = Math.floor(v), k = v - i
    const o = (y * z + x) * 4
    for (let q = 0; q < 3; q++) im.data[o + q] = mix(cols[i][q], cols[i + 1][q], k)
    im.data[o + 3] = 255 * ease((1 - r) / 0.12)
  }
  g.putImageData(im, 0, 0)
  return (eyeC = c)
}

export interface Spot { x: number; y: number; k: number; rx: number; ry: number; turn: number; seen: boolean }
export class Jupiter {
  cx = 0; cy = 0; R = 1; top = 0
  /** Half sizes of the spot when it looks straight at us. */
  rx = 1; ry = 1
  private tilt = 0
  private W = 1; private H = 1
  private z = 1
  private out = sheet(1, 1)
  private img!: ImageData
  private buf!: Uint32Array
  private row!: Int32Array
  private col!: Int16Array
  private shade = sheet(1, 1)
  private last = 1e9
  private tw = 1024

  size(W: number, H: number, tall: boolean) {
    this.W = W
    this.H = H
    this.R = tall ? Math.max(W * 0.95, H * 0.5) : Math.max(W * 0.76, H)
    this.cx = W / 2
    this.top = H * (tall ? 0.315 : 0.225)
    this.cy = this.top + this.R
    // low screens: the spot stays clear of the paper
    const spotY = tall ? H * 0.52 : Math.max(H * 0.45, Math.min(H * 0.56, H - 395))
    this.tilt = Math.asin(lim((this.cy - spotY) / this.R)) - LAT * RAD
    this.rx = this.R * Math.sin(AX * RAD)
    this.ry = this.R * Math.sin(AY * RAD) * 1.04
    this.tw = tall && W < 600 ? 1024 : 2048
    this.z = tall ? (W < 600 ? 1.2 : 0.9) : Math.min(0.75, 1080 / W)
    const w = Math.round(W * this.z), h = Math.round((H - this.top + 2) * this.z)
    this.out = sheet(w, h)
    this.img = this.out.getContext('2d')!.createImageData(w, h)
    this.buf = new Uint32Array(this.img.data.buffer)
    this.row = new Int32Array(w * h)
    this.col = new Int16Array(w * h)
    const t = paint(this.tw)
    const [st, ct] = [Math.sin(this.tilt), Math.cos(this.tilt)]
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = (i / this.z - this.cx) / this.R, Y = (this.cy - (this.top - 1 + j / this.z)) / this.R
      const q = 1 - X * X - Y * Y
      const o = j * w + i
      if (q < 0) { this.row[o] = -1; continue }
      const Z = Math.sqrt(q)
      let lat = Math.asin(lim(Y * ct - Z * st, -1, 1)) / RAD
      // past the last band of the sheet, the same bands again the other way up
      if (lat < LO) lat = LO * 2 - lat
      const lon = Math.atan2(X, Z * ct + Y * st) / RAD
      this.row[o] = lim(Math.floor(((lat - LO) / (HI - LO)) * t.th), 0, t.th - 1) * t.tw
      this.col[o] = Math.floor((lon + 90) * (t.tw / 180)) & (t.tw - 1)
    }
    this.last = 1e9
    // the light comes from the left, where the Sun is, and the edge of the globe goes dark
    this.shade = sheet(W * 0.5, H * 0.5)
    const g = this.shade.getContext('2d')!
    g.scale(0.5, 0.5)
    g.beginPath()
    g.arc(this.cx, this.cy, this.R + 1, 0, 7)
    g.clip()
    let q = g.createRadialGradient(this.cx, this.cy, this.R * 0.6, this.cx, this.cy, this.R)
    q.addColorStop(0, 'rgb(40 12 20 / 0)')
    q.addColorStop(0.62, 'rgb(40 12 20 / 0.1)')
    q.addColorStop(0.9, 'rgb(40 12 20 / 0.42)')
    q.addColorStop(1, 'rgb(36 10 20 / 0.86)')
    g.fillStyle = q
    g.fillRect(0, 0, W, H)
    q = g.createLinearGradient(W * 0.45, H * 0.5, W * 1.05, H * 0.9)
    q.addColorStop(0, 'rgb(34 10 22 / 0)')
    q.addColorStop(0.6, 'rgb(34 10 22 / 0.4)')
    q.addColorStop(1, 'rgb(30 9 20 / 0.86)')
    g.fillStyle = q
    g.fillRect(0, 0, W, H)
    q = g.createLinearGradient(0, H * 0.72, 0, H)
    q.addColorStop(0, 'rgb(34 10 22 / 0)')
    q.addColorStop(1, 'rgb(34 10 22 / 0.42)')
    g.fillStyle = q
    g.fillRect(0, 0, W, H)
  }
  /** Where the spot is when it stands `lon` degrees from the middle. */
  spot(lon: number): Spot {
    const [f, l] = [LAT * RAD, lon * RAD]
    const [st, ct] = [Math.sin(this.tilt), Math.cos(this.tilt)]
    const z0 = Math.cos(f) * Math.cos(l)
    const Z = z0 * ct - Math.sin(f) * st
    return { x: this.cx + this.R * Math.cos(f) * Math.sin(l), y: this.cy - this.R * (Math.sin(f) * ct + z0 * st), k: Math.max(0, Math.cos(l)), rx: this.rx, ry: this.ry, turn: Math.atan2(Math.sin(l) * st, Math.cos(l)), seen: Z > 0.04 && Math.cos(l) > 0 }
  }
  /** The longitude that puts the spot at this x. */
  lonAt(x: number) { return Math.asin(lim((x - this.cx) / (this.R * Math.cos(LAT * RAD)), -0.98, 0.98)) / RAD }

  draw(g: CanvasRenderingContext2D, lon: number, t: number) {
    const p = paint(this.tw)
    const shift = Math.round(-lon * (p.tw / 180))
    if (shift !== this.last) {
      this.last = shift
      const { row, col, buf } = this, m = p.tw - 1, px = p.px
      for (let i = 0; i < buf.length; i++) buf[i] = row[i] < 0 ? 0 : px[row[i] + ((col[i] + shift) & m)]
      this.out.getContext('2d')!.putImageData(this.img, 0, 0)
    }
    g.drawImage(this.out, 0, this.top - 1, this.out.width / this.z, this.out.height / this.z)
    const s = this.spot(lon)
    if (s.seen && s.x > -s.rx * 1.3 && s.x < this.W + s.rx * 1.3) {
      g.save()
      g.translate(s.x, s.y)
      g.rotate(s.turn)
      g.scale(s.k * s.rx, s.ry)
      g.rotate(-t * 0.16)
      g.drawImage(eye(), -1.04, -1.04, 2.08, 2.08)
      g.restore()
    }
  }
  /** The shadow of the globe goes over what floats in its air, too. */
  cover(g: CanvasRenderingContext2D) {
    g.drawImage(this.shade, 0, 0, this.W, this.H)
    g.strokeStyle = 'rgb(255 214 170 / 0.34)'
    g.lineWidth = 1.6
    g.beginPath()
    g.arc(this.cx, this.cy, this.R, -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.2)
    g.stroke()
    g.strokeStyle = '#4a2030'
    g.lineWidth = 2.4
    g.beginPath()
    g.arc(this.cx, this.cy, this.R, -Math.PI / 2 + 0.2, -Math.PI / 2 + 1.1)
    g.stroke()
  }
}
