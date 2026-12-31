// The map of SCP-5140, drawn once on canvas. North is at the top and the team climbs from the north, so the summit lies at the
// foot of the map and the reader climbs by going down. One height field does everything: the shading, the contour lines, and the
// curve that every line of text sits on. Near the words the ground is smooth and one contour apart is one line of text apart,
// so a contour runs into a line of text and comes out at the other side.
const hash = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const noise = (x: number, y: number, s: number) => {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b)
  const p = hash(i, j, s), q = hash(i + 1, j, s), r = hash(i, j + 1, s), t = hash(i + 1, j + 1, s)
  return p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v
}
const fbm = (x: number, y: number, s: number, n: number) => { let a = 0.5, v = 0; for (let i = 0; i < n; i++) { v += a * noise(x, y, s + i); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; a *= 0.5 } return v }
const ease = (t: number) => { const c = t < 0 ? 0 : t > 1 ? 1 : t; return c * c * (3 - 2 * c) }
export const rnd = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

type P = [number, number]
interface Box { x: number; y: number; r: number; b: number }
interface Line { pts: P[]; size: number }
const ORANGE = '#c2430e'

/** Puts every word of [data-arc] on its contour. `sy` is the height of the summit on the page, `lh` the distance of two contours. */
function bend(map: HTMLElement, cx: number, sy: number, lh: number, c0: number): { lines: Line[]; boxes: Box[] } {
  const o = map.getBoundingClientRect(), c1 = (c0 * 0.55) / sy
  const words = [...map.querySelectorAll<HTMLElement>('.m-w')]
  words.forEach((w) => { w.style.transform = '' })
  const lines: Line[] = [], boxes: Box[] = []
  const todo: [HTMLElement, string][] = []
  map.querySelectorAll<HTMLElement>('[data-arc]').forEach((el) => {
    const b = el.getBoundingClientRect(), xb = b.left - o.left + b.width / 2 - cx, k = 1 + c1 * xb * xb
    let first = NaN, y0 = 0, at = NaN, line: Line | null = null
    const all = [...el.querySelectorAll<HTMLElement>('.m-w')].map((w) => ({ w, r: w.getBoundingClientRect(), size: parseFloat(getComputedStyle(w).fontSize) }))
    for (const { w, r, size } of all) {
      const y = r.top - o.top + r.height / 2 + size * 0.07, x = r.left - o.left + r.width / 2 - cx
      if (Number.isNaN(first)) { y0 = y; first = Math.round((y - c0 * xb * xb) / k / lh) * lh }
      const lev = first + Math.round((y - y0) / lh) * lh
      const c = c0 + c1 * lev, ny = lev + c * x * x
      todo.push([w, `translateY(${(ny - y).toFixed(2)}px) rotate(${Math.atan(2 * c * x).toFixed(4)}rad)`])
      if (lev !== at || !line) { line = { pts: [], size }; lines.push(line); at = lev }
      const h = r.width / 2
      line.pts.push([x + cx - h, lev + c * (x - h) ** 2], [x + cx + h, lev + c * (x + h) ** 2])
    }
    boxes.push({ x: b.left - o.left, y: b.top - o.top, r: b.right - o.left, b: b.bottom - o.top })
  })
  todo.forEach(([w, t]) => { w.style.transform = t })
  return { lines, boxes }
}

/** A smooth line through the points. */
function smooth(p: P[]): Path2D {
  const d = new Path2D()
  if (!p.length) return d
  d.moveTo(...p[0])
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]
    d.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1])
  }
  return d
}

export function paintMap(map: HTMLElement, box: HTMLElement): void {
  const W = map.clientWidth, H = map.clientHeight, o = map.getBoundingClientRect()
  const rel = (e: Element): Box => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top } }
  const top = rel(map.querySelector('[data-top]')!), cx = (top.x + top.r) / 2, sy = (top.y + top.b) / 2
  const lh = parseFloat(getComputedStyle(map).lineHeight), c0 = (W > 1000 ? 0.12 : 0.15) / W, c1 = (c0 * 0.55) / sy
  const { lines, boxes } = bend(map, cx, sy, lh, c0)
  // the height field, one point every S pixels
  const S = 5, nx = Math.ceil(W / S) + 1, ny = Math.ceil(H / S) + 1, e = new Float32Array(nx * ny), calm = new Float32Array(nx * ny), g = new Float32Array(nx * ny)
  const amp = lh * 4.6, wave = Math.min(330, W * 0.5)
  for (let j = 0; j < ny; j++) {
    const y = j * S, yy = Math.abs(y - sy) < 90 ? sy - 45 - (y - sy) ** 2 / 180 : sy - Math.abs(y - sy), // the crest is round, or the shading has an edge
      near = boxes.filter((b) => y > b.y - 170 && y < b.b + 170)
    for (let i = 0; i < nx; i++) {
      const x = i * S, d2 = (x - cx) ** 2, n = j * nx + i
      let far = 1e9
      for (const b of near) far = Math.min(far, Math.hypot(Math.max(b.x - x, 0, x - b.r), Math.max(b.y - y, 0, y - b.b)))
      const q = ease((far - 14) / 120)
      const f = fbm(x / wave, y / wave, 3, 4), ridge = 1 - Math.abs(2 * noise(x / 95 + f * 1.6, y / 120 + f * 1.6, 21) - 1)
      calm[n] = q
      e[n] = (yy - c0 * d2) / (1 + c1 * d2) + (f - 0.47) * 2 * amp * q
      g[n] = e[n] * 0.5 + (ridge * ridge * 34 + fbm(x / 26, y / 26, 40, 2) * 13) * (0.16 + 0.84 * q)
    }
  }
  // the shading: a low sun from the upper left, blue in the shade
  const sh = document.createElement('canvas')
  sh.width = nx; sh.height = ny; sh.className = 'm-shade'
  const im = new ImageData(nx, ny)
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = j * nx + i, a = g[j * nx + Math.min(nx - 1, i + 1)] - g[j * nx + Math.max(0, i - 1)], b = g[Math.min(ny - 1, j + 1) * nx + i] - g[Math.max(0, j - 1) * nx + i]
    const l = Math.max(-1, Math.min(1, (a * 0.75 + (b - S) * 0.65) / (S * 2.1)))
    const k = l > 0 ? 0 : -l, u = l > 0 ? l : 0
    im.data.set([240 - k * 104 + u * 14, 235 - k * 72 + u * 18, 222 - k * 24 + u * 28, 255], n * 4)
  }
  sh.getContext('2d')!.putImageData(im, 0, 0)
  // the contour lines, square by square
  const paths = [new Path2D(), new Path2D(), new Path2D()], half = lh / 2
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const n = j * nx + i, a = e[n], b = e[n + 1], c = e[n + nx + 1], d = e[n + nx], lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d)
    for (let k = Math.ceil(lo / half); k * half < hi; k++) {
      if (k & 1 && calm[n] < 0.55) continue
      const v = k * half, p: P[] = []
      if (a < v !== b < v) p.push([i + (v - a) / (b - a), j])
      if (b < v !== c < v) p.push([i + 1, j + (v - b) / (c - b)])
      if (d < v !== c < v) p.push([i + (v - d) / (c - d), j + 1])
      if (a < v !== d < v) p.push([i, j + (v - a) / (d - a)])
      const to = paths[k & 1 ? 0 : k % 10 === 0 ? 2 : 1]
      for (let q = 0; q + 1 < p.length; q += 2) { to.moveTo(p[q][0] * S, p[q][1] * S); to.lineTo(p[q + 1][0] * S, p[q + 1][1] * S) }
    }
  }
  const way: P[] = [...map.querySelectorAll('[data-way]')].filter((w) => w.getClientRects().length).map((w) => { const r = rel(w); return [(r.x + r.r) / 2, (r.y + r.b) / 2] })
  const route = smooth(way)
  // the bodies: as many as the team found, scattered where it passed
  const dots: [number, number, number][] = []
  map.querySelectorAll<HTMLElement>('[data-dots]').forEach((f, n) => {
    const b = rel(f), r = rnd(n * 97 + 11), many = +f.dataset.dots!, size = +f.dataset.size!, mine: P[] = []
    for (let gap = Math.sqrt(((b.r - b.x) * (b.b - b.y)) / many) * 0.86; mine.length < many; gap *= 0.97) for (let t = 0; t < 60 && mine.length < many; t++) {
      const u = r() * 2 - 1, p: P = [(b.x + b.r) / 2 + (u * (b.r - b.x)) / 2, b.y + r() * (b.b - b.y)]
      if (((p[0] - (b.x + b.r) / 2) / ((b.r - b.x) / 2)) ** 2 + ((p[1] - (b.y + b.b) / 2) / ((b.b - b.y) / 2)) ** 2 < 1 && mine.every((m) => Math.hypot(m[0] - p[0], m[1] - p[1]) > gap)) mine.push(p)
    }
    mine.forEach((p) => dots.push([...p, size]))
  })
  map.dataset.drawn = String(dots.length)
  // in slices: a phone refuses a canvas that is too tall
  const K = Math.min(2, window.devicePixelRatio || 1), T = 1600, out: HTMLCanvasElement[] = [sh]
  for (let y = 0; y < H; y += T) {
    const c = document.createElement('canvas'), h = Math.min(T, H - y)
    c.width = Math.round(W * K); c.height = Math.round(h * K)
    c.style.cssText = `top:${y}px;height:${h}px`
    const x = c.getContext('2d')!
    x.scale(K, K); x.translate(0, -y); x.lineCap = 'round'; x.lineJoin = 'round'
    ;([['#b9c6cf', 0.7], ['#7f9db4', 1], ['#4f7898', 1.9]] as const).forEach(([col, w], i) => { x.strokeStyle = col; x.lineWidth = w; x.stroke(paths[i]) })
    // the map grows out of the foot of the mountain above it
    if (!y) { const f = x.createLinearGradient(0, 0, 0, 170); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = f; x.fillRect(0, 0, W, 170); x.globalCompositeOperation = 'source-over' }
    x.strokeStyle = '#f3eee1'; x.lineWidth = 9; x.stroke(route)
    x.setLineDash([15, 10]); x.lineCap = 'butt'; x.strokeStyle = ORANGE; x.lineWidth = 3.4; x.stroke(route); x.setLineDash([])
    x.lineCap = 'round'
    x.globalCompositeOperation = 'destination-out'
    x.filter = 'none'
    for (const l of lines) { x.lineWidth = Math.max(lh * 0.8, l.size * 0.98); x.beginPath(); l.pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke() }
    x.globalCompositeOperation = 'source-over'
    for (const [a, b, r] of dots) { x.beginPath(); x.arc(a, b, r + 2.6, 0, 7); x.fillStyle = '#f7f3e8'; x.fill(); x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = ORANGE; x.fill() }
    out.push(c)
  }
  box.replaceChildren(...out)
}

/** The mountain seen from below, for the first screen. The words stand inside it (style.css has the same slope: --in is the part
 *  they may use), her dots lie where there are no words, and the route comes down the right flank to meet the map. */
export function paintPeak(sec: HTMLElement): void {
  const c = sec.querySelector('canvas')!, W = sec.clientWidth, H = sec.clientHeight, K = Math.min(2, window.devicePixelRatio || 1), css = getComputedStyle(sec)
  const top = parseFloat(css.getPropertyValue('--top')), slope = parseFloat(css.getPropertyValue('--slope')), cx = W / 2, S = 2, o = sec.getBoundingClientRect()
  const half = (y: number, side: number) => { const d = y - top; return d < 0 ? -1 : d * slope * (1 + 0.09 * Math.sin(d / 118 + side * 1.9)) + (noise(d / 46, side * 3 + 5, 8) - 0.4) * Math.min(46, d * 0.5) + (noise(d / 11, side * 3 + 9, 9) - 0.5) * 9 + 5 }
  const boxes = [...sec.querySelectorAll<HTMLElement>('.m-where, h1 span, .m-in > p')].map((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].map((r) => ({ x: r.left - o.left, y: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top })) }).flat()
  // the faces: ribs of snow that run down from the summit, lit from the left
  const nx = Math.ceil(W / S), ny = Math.ceil(H / S), im = new ImageData(nx, ny), far = new Float32Array(nx * ny)
  for (let j = 0; j < ny; j++) { const y = j * S, near = boxes.filter((b) => y > b.y - 90 && y < b.b + 90); for (let i = 0; i < nx; i++) { let d = 90; for (const b of near) d = Math.min(d, Math.hypot(Math.max(b.x - i * S, 0, i * S - b.r), Math.max(b.y - y, 0, y - b.b))); far[j * nx + i] = d / 90 } }
  const rib = (x: number, y: number) => { const d = y - top + 70, u = (x - cx) / d, w = fbm(x / 150, y / 150, 31, 3), a = 1 - Math.abs(2 * noise(u * 5.4 + w * 2.4, d / 260 + w, 12) - 1), b = 1 - Math.abs(2 * noise(u * 13 + w * 4, d / 120 + w * 2, 15) - 1); return a * a * 1 + b * b * 0.42 + fbm(x / 22, y / 22, 44, 2) * 0.24 }
  for (let j = 0; j < ny; j++) {
    const y = j * S, l = half(y, 0), r = half(y, 1), low = ease((y - (H - 230)) / 210)
    for (let i = 0; i < nx; i++) {
      const x = i * S, n = j * nx + i, edge = x < cx ? x - (cx - l) : cx + r - x
      if (edge < 0) continue
      const q = 0.2 + 0.8 * ease(far[n]), a = rib(x + 5, y) - rib(x - 5, y), side = x > cx + (noise(y / 60, 2, 3) - 0.5) * 70 ? 0.2 : -0.04
      const k = Math.max(0, Math.min(1, (a * 1.9 + side) * q)) * (1 - low * 0.55), u = Math.max(0, -a) * q
      im.data.set([243 - k * 138 + u * 10, 241 - k * 98 + u * 10, 233 - k * 44 + u * 18, 255 * (1 - low) * Math.min(1, edge / 3 + 0.3)], n * 4)
    }
  }
  const t = document.createElement('canvas'); t.width = nx; t.height = ny; t.getContext('2d')!.putImageData(im, 0, 0)
  c.width = Math.round(W * K); c.height = Math.round(H * K)
  const x = c.getContext('2d')!; x.scale(K, K)
  // the wind takes the snow off the summit
  for (let i = 0; i < 46; i++) { const r = rnd(i + 70), a = 40 + r() * Math.min(420, W * 0.42), y = top + 4 + r() * 34; x.strokeStyle = `rgb(255 255 255 / ${0.05 + r() * 0.13})`; x.lineWidth = 2 + r() * 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + r() * 16, y); x.bezierCurveTo(cx + a * 0.3, y - 14 * r(), cx + a * 0.6, y - 20 - 26 * r(), cx + a, y - 14 - 34 * r()); x.stroke() }
  x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, W, H)
  const way: P[] = []; for (let i = 0; i <= 11; i++) { const y = top + 3 + ((H - 70 - top) * i) / 11; way.push([Math.min(W - 9, cx + half(y, 1) * (i < 1 ? 0 : (W < 640 ? 0.9 : 0.84) + (i % 2) * 0.05)), y]) }
  way.push([cx + Math.min(220, W * 0.3), H - 40], [cx, H + 4])
  const route = smooth(way.filter((p, i) => i > way.length - 3 || p[0] < W - 9 || i % 3 === 0))
  x.lineCap = 'butt'; x.strokeStyle = '#f7f3e8'; x.lineWidth = 8; x.stroke(route); x.setLineDash([15, 10]); x.strokeStyle = ORANGE; x.lineWidth = 3.4; x.stroke(route); x.setLineDash([])
  const r = rnd(29), dots: P[] = [], pad = W < 640 ? 14 : 26
  for (let gap = 74, n = 0; dots.length < 67 && n < 90; n++, gap *= 0.95) for (let i = 0; i < 90 && dots.length < 67; i++) {
    const y = top + 60 + r() * (H - top - 100), a = 14 + r() * (W - 28)
    if (a < cx - half(y, 0) + 18 || a > cx + half(y, 1) - 18 || boxes.some((b) => a > b.x - pad && a < b.r + pad && y > b.y - pad && y < b.b + pad) || dots.some((d) => Math.hypot(d[0] - a, d[1] - y) < gap)) continue
    dots.push([a, y])
  }
  for (const [a, b] of dots) { const s = W < 640 ? 3.6 : 4.6; x.beginPath(); x.arc(a, b, s + 2.2, 0, 7); x.fillStyle = '#f7f3e8'; x.fill(); x.beginPath(); x.arc(a, b, s, 0, 7); x.fillStyle = ORANGE; x.fill() }
  sec.dataset.drawn = String(dots.length)
}

/** The scanner sheet: the light covers 45 % of it, made of the same dot she used, and hers are in there, in orange. */
export function paintScan(c: HTMLCanvasElement): void {
  const W = c.clientWidth, H = c.clientHeight, K = Math.min(2, window.devicePixelRatio || 1), x = c.getContext('2d')!, r = rnd(5)
  c.width = Math.round(W * K); c.height = Math.round(H * K); x.scale(K, K)
  const G = W < 600 ? 6.5 : 8, all: [number, number, number][] = [], s = Math.min(W, H) * 0.42
  for (let b = 0; b < H; b += G) for (let a = 0; a < W; a += G) { const f = fbm(a / s + 3, b / s, 9, 5), m = 1 - Math.hypot((a / W - 0.5) * 1.5, (b / H - 0.52) * 1.5); all.push([a + r() * G, b + r() * G, f + m * 0.2]) }
  const cut = all.map((p) => p[2]).sort((p, q) => q - p)[Math.floor(all.length * 0.45)]
  // the same mountain underneath, in lines
  x.strokeStyle = 'rgb(140 180 205 / 0.28)'; x.lineWidth = 1
  for (let k = 1; k < 13; k++) { x.beginPath(); for (let i = 0; i <= 120; i++) { const t = (i / 120) * Math.PI * 2, q = (k / 11) * (0.82 + 0.42 * noise(3 + Math.cos(t) * 1.4, 3 + Math.sin(t) * 1.4 + k * 0.09, 6)), a = W / 2 + Math.cos(t) * q * W * 0.6, b = H * 0.52 + Math.sin(t) * q * H * 0.6; if (i) x.lineTo(a, b); else x.moveTo(a, b) } x.stroke() }
  for (const [a, b, v] of all) if (v >= cut) { const t = Math.min(1, (v - cut) * 7); x.fillStyle = `rgb(${150 + t * 96} ${190 + t * 52} ${208 + t * 18})`; x.beginPath(); x.arc(a, b, G * (0.24 + t * 0.2), 0, 7); x.fill() }
  let n = 0
  for (const [many, y0, y1] of [[34, 0.05, 0.24], [19, 0.27, 0.36], [14, 0.4, 0.47]]) for (let i = 0; i < many; i++) {
    const b = y0 + ((i + 0.5) / many) * (y1 - y0), a = 0.5 + Math.sin(b * 13) * 0.07 + (r() - 0.5) * 0.13
    x.beginPath(); x.arc(a * W, b * H, G * 0.78, 0, 7); x.fillStyle = '#10283b'; x.fill(); x.beginPath(); x.arc(a * W, b * H, G * 0.54, 0, 7); x.fillStyle = '#ff7a2e'; x.fill(); n++
  }
  c.dataset.mine = String(n)
}
