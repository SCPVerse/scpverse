// SCP-1689 from outside: the storeroom, the sack on its scale and the kitchen's crate. And the way in, which is an arm.
import { C, ease, lim, line, mix, oval, rnd, shape, sheet, Spuds, type G, type Pt } from './scp1689-art'

/** Everything in the storeroom is measured from the sack: `s` is its width, the floor is `fy`. */
export interface Lay { W: number; H: number; s: number; sx: number; fy: number; cx: number; cy: number; cw: number; tall: boolean }
export const lay = (W: number, H: number): Lay => {
  const tall = W < 820 || W / H < 1
  const s = tall ? Math.min(W * 0.58, H * 0.36) : Math.min(W * 0.27, H * 0.47)
  const fy = tall ? H * 0.7 : H * 0.8
  const cw = tall ? Math.min(W * 0.52, H * 0.34) : s * 0.86
  return { W, H, s, tall, fy, sx: tall ? W * 0.44 : W * 0.4, cx: tall ? W * 0.67 : W * 0.4 + s * 1.34, cy: tall ? H * 0.965 : H * 0.88, cw }
}
/** The potato each place in the mouth shows, and where: x and y in sack widths from the middle of the mouth. */
export const MOUTH: Pt[] = [[-0.23, -0.02], [0.22, -0.03], [0, -0.075], [-0.1, 0.05], [0.12, 0.05]]
export const mouthY = (l: Lay) => l.fy - l.s * 1.16
export const CRATE: Pt[] = [[-0.3, 0], [0.02, 0.01], [0.32, 0], [-0.15, -0.1], [0.18, -0.1], [-0.33, -0.12], [0.02, -0.17]]
export const crateY = (l: Lay) => l.cy - l.cw * 0.62

let weave: CanvasPattern | null = null
const jute = (g: G) => {
  if (weave) return weave
  const c = sheet(24, 24)
  const q = c.getContext('2d')!
  q.fillStyle = C.jute
  q.fillRect(0, 0, 24, 24)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const over = (i + j) % 2
    q.fillStyle = over ? '#dcb87c' : '#b98d50'
    over ? q.fillRect(i * 6 + 0.5, j * 6 + 1, 5.4, 4) : q.fillRect(i * 6 + 1, j * 6 + 0.5, 4, 5.4)
    q.fillStyle = 'rgb(96 62 26 / 0.5)'
    q.fillRect(i * 6 + 5.4, j * 6 + 5.2, 1.2, 1.4)
  }
  return (weave = g.createPattern(c, 'repeat'))
}
/** `open` 0: gathered and tied. 1: the mouth wide, its edge turned down. */
export const sack = (g: G, l: Lay, open: number, bow: number, puff: number, spuds: Spuds, seeds: number[], hollow: number, lift: number[], skip: number) => {
  const { s, sx, fy } = l
  const o = ease(open)
  const base = fy - s * 0.13
  g.save()
  g.translate(sx, base)
  g.scale(s, s)
  const nw = mix(0.1, 0.4, o), ny = mix(-0.93, -0.98, o), tw = mix(0.25, 0.46, o), ty = mix(-1.13, -1.03, o)
  const b = 0.56 + puff * 0.012
  const body = () => {
    g.beginPath()
    g.moveTo(-0.43, 0)
    g.bezierCurveTo(-0.62, -0.04, -b - 0.05, -0.36, -0.53, -0.62)
    g.bezierCurveTo(-0.5, -0.8, -nw - 0.06, ny + 0.1, -nw, ny)
    g.lineTo(nw, ny)
    g.bezierCurveTo(nw + 0.06, ny + 0.1, 0.5, -0.8, 0.53, -0.62)
    g.bezierCurveTo(b + 0.05, -0.36, 0.62, -0.04, 0.43, 0)
    g.quadraticCurveTo(0, 0.05, -0.43, 0)
  }
  const cloth = (path: () => void) => {
    path()
    g.save()
    g.clip()
    g.save()
    g.scale(1 / s, 1 / s)
    g.fillStyle = jute(g)!
    g.fillRect(-s, -s * 1.4, s * 2, s * 1.6)
    g.restore()
  }
  if (o > 0.04) {
    // looking into it
    oval(g, C.deep, 0, ty, tw * 0.98, 0.115 * o)
    g.save()
    g.beginPath()
    g.ellipse(0, ty, tw * 0.97, 0.112 * o, 0, 0, Math.PI)
    g.lineTo(-tw, ty - 0.5)
    g.lineTo(tw, ty - 0.5)
    g.closePath()
    g.clip()
    MOUTH.forEach(([x, y], i) => {
      if (i === skip) return
      const k = lim(lift[i])
      const pull = hollow * (i === 2 ? 0 : 1)
      if (i === 2 && hollow > 0.5) return
      spuds.put(g, seeds[i], x * (1 + pull * 0.34) * mix(0.4, 1, o), ty + y + 0.02 + (1 - ease(k)) * 0.2, 0.27, seeds[i] * 1.7)
    })
    if (hollow > 0) {
      oval(g, '#24130a', 0, ty - 0.005, 0.15 * hollow, 0.062 * hollow)
      oval(g, 'rgb(255 210 110 / 0.5)', 0, ty + 0.008, 0.07 * hollow, 0.026 * hollow)
    }
    g.restore()
  }
  cloth(body)
  // what is in it shows through
  for (let i = 0; i < 15; i++) {
    const [px, py] = [(rnd(i) - 0.5) * 1, -0.08 - rnd(i + 30) * 0.72]
    const r = 0.085 + rnd(i + 9) * 0.04
    oval(g, 'rgb(255 228 170 / 0.2)', px - 0.015, py - 0.02, r, r * 0.76, rnd(i) * 3)
    g.strokeStyle = 'rgb(98 62 26 / 0.17)'
    g.lineWidth = 0.02
    g.beginPath()
    g.ellipse(px, py, r, r * 0.76, rnd(i) * 3, 0.4, 2.6)
    g.stroke()
  }
  const sh = g.createLinearGradient(-0.6, 0, 0.62, 0)
  sh.addColorStop(0, 'rgb(74 42 14 / 0.42)')
  sh.addColorStop(0.3, 'rgb(255 236 190 / 0.16)')
  sh.addColorStop(0.62, 'rgb(74 42 14 / 0.05)')
  sh.addColorStop(1, 'rgb(74 42 14 / 0.55)')
  g.fillStyle = sh
  g.fillRect(-0.8, -1.3, 1.6, 1.5)
  const lo = g.createLinearGradient(0, -0.3, 0, 0.05)
  lo.addColorStop(0, 'rgb(74 42 14 / 0)')
  lo.addColorStop(1, 'rgb(60 32 10 / 0.5)')
  g.fillStyle = lo
  g.fillRect(-0.8, -0.3, 1.6, 0.4)
  // folds, all of them running to the neck
  for (let i = -3; i <= 3; i++) line(g, `rgb(86 52 20 / ${mix(0.42, 0.16, o)})`, 0.012, [i * nw * 0.28, ny], [i * mix(0.1, nw * 0.3, o), ny + 0.12 + Math.abs(i) * 0.03])
  g.restore()
  // the frill above the cord, or the edge turned down
  if (o < 0.96) {
    cloth(() => {
      g.beginPath()
      g.moveTo(-nw, ny)
      for (let i = 0; i <= 8; i++) g.lineTo(mix(-tw, tw, i / 8), ty - (i % 2 ? 0.05 : 0) * (1 - o) - Math.sin((i / 8) * Math.PI) * 0.03 * (1 - o))
      g.lineTo(nw, ny)
      g.closePath()
    })
    for (let i = -3; i <= 3; i++) line(g, 'rgb(86 52 20 / 0.4)', 0.012, [i * nw * 0.25, ny], [i * tw * 0.28, ty])
    g.restore()
  }
  if (o > 0.04) {
    cloth(() => {
      g.beginPath()
      g.ellipse(0, ty, tw, 0.12 * o, 0, 0, Math.PI)
      g.lineTo(-tw - 0.015, ty + 0.09 * o)
      g.ellipse(0, ty + 0.09 * o, tw + 0.015, 0.12 * o, 0, Math.PI, 0, true)
      g.closePath()
    })
    g.fillStyle = 'rgb(255 236 190 / 0.18)'
    g.fillRect(-1, -1.4, 2, 1)
    g.restore()
    line(g, C.juteD, 0.01, [-tw, ty], [-tw - 0.015, ty + 0.09 * o])
  }
  // the cord
  const k = ease(bow)
  if (k > 0.02) {
    for (const d of [0, 0.028]) line(g, d ? C.cord : '#b89c66', 0.026, [-nw - 0.015, ny + d], [0, ny + 0.03 + d], [nw + 0.015, ny + d])
    g.strokeStyle = C.cord
    g.lineWidth = 0.026
    for (const d of [-1, 1]) {
      g.beginPath()
      g.moveTo(0, ny + 0.03)
      g.bezierCurveTo(d * 0.2 * k, ny - 0.1 * k, d * 0.26 * k, ny + 0.1 * k, 0, ny + 0.04)
      g.stroke()
      g.beginPath()
      g.moveTo(0, ny + 0.04)
      g.quadraticCurveTo(d * 0.06, ny + 0.16, d * (0.12 + 0.03 * (1 - k)), ny + mix(0.36, 0.24, k))
      g.stroke()
    }
    oval(g, '#d8c390', 0, ny + 0.04, 0.034, 0.028)
  } else {
    // undone, over the edge, and down the side
    g.strokeStyle = C.cord
    g.lineWidth = 0.026
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(0.33, ty + 0.06)
    g.bezierCurveTo(0.5, ty + 0.12, 0.44, ty + 0.3, 0.56, ty + 0.42)
    g.bezierCurveTo(0.62, ty + 0.5, 0.5, ty + 0.56, 0.55, ty + 0.66)
    g.stroke()
  }
  g.restore()
}
/** Where the cord is held: tied, or hanging. */
export const cordAt = (l: Lay, open: number): Pt => open < 0.5 ? [l.sx, l.fy - l.s * 0.98] : [l.sx + l.s * 0.54, l.fy - l.s * 0.72]

const shelf = (g: G, x: number, y: number, w: number, seed: number, s: number) => {
  shape(g, '#4d3b5c', [x, y, x + w, y, x + w, y + s * 0.045, x, y + s * 0.045])
  shape(g, 'rgb(38 22 48 / 0.25)', [x, y + s * 0.045, x + w, y + s * 0.045, x + w, y + s * 0.1, x, y + s * 0.1])
  let at = x + s * 0.04
  for (let i = 0; at < x + w - s * 0.12; i++) {
    const bw = Math.min(s * (0.14 + rnd(seed + i) * 0.2), x + w - at - s * 0.03)
    const bh = s * (0.12 + rnd(seed + i + 9) * 0.17)
    const kind = Math.floor(rnd(seed + i + 20) * 4)
    if (kind === 3) {
      // jars
      g.fillStyle = '#c7b6cf'
      g.beginPath()
      g.roundRect(at, y - bh * 0.8, bw * 0.6, bh * 0.8, 5)
      g.fill()
      g.fillStyle = '#4d3b5c'
      g.fillRect(at + 2, y - bh * 0.8 - 5, bw * 0.6 - 4, 7)
      at += bw * 0.6 + s * 0.03
      continue
    }
    g.fillStyle = ['#a78cb0', '#7d6590', '#8f76a0'][kind]
    g.fillRect(at, y - bh, bw, bh)
    g.fillStyle = 'rgb(38 22 48 / 0.16)'
    g.fillRect(at, y - bh, bw, bh * 0.16)
    g.fillStyle = '#efe4ea'
    g.fillRect(at + bw * 0.28, y - bh * 0.56, bw * 0.44, bh * 0.26)
    at += bw + s * (0.02 + rnd(seed + i + 40) * 0.05)
  }
}
export type Stroke = number[]
export const strokes = (g: G, all: Stroke[], x: number, y: number, w: number, h: number, c: string, lw: number) => {
  g.strokeStyle = c
  g.lineWidth = lw
  g.lineCap = g.lineJoin = 'round'
  for (const s of all) {
    g.beginPath()
    for (let i = 0; i < s.length; i += 2) g.lineTo(x + (s[i] / 100) * w, y + (s[i + 1] / 100) * h)
    if (s.length === 2) g.lineTo(x + (s[0] / 100) * w + 0.1, y + (s[1] / 100) * h)
    g.stroke()
  }
}
/** The room itself, which does not move: drawn once. */
export const backdrop = (l: Lay, dpr: number, drawing: Stroke[], milk: boolean): HTMLCanvasElement => {
  const { W, H, s, fy, tall } = l
  const c = sheet(W * dpr, H * dpr)
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  const wy = tall ? H * 0.585 : H * 0.68
  g.fillStyle = '#c9b5d2'
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < Math.ceil(W / (s * 0.5)); i++) line(g, 'rgb(84 58 104 / 0.13)', 2, [i * s * 0.5 + 12, 0], [i * s * 0.5 + 12, wy])
  // the lamp is right above the sack
  const q = g.createRadialGradient(l.sx, wy * 0.5, s * 0.1, l.sx, wy * 0.55, s * 2.3)
  q.addColorStop(0, '#fff1cf')
  q.addColorStop(0.4, 'rgb(250 226 196 / 0.6)')
  q.addColorStop(1, 'rgb(122 92 146 / 0.42)')
  g.fillStyle = q
  g.fillRect(0, 0, W, wy)
  g.fillStyle = '#8d7599'
  g.fillRect(0, wy, W, H - wy)
  const f = g.createRadialGradient(l.sx, fy, s * 0.2, l.sx, fy, s * 2.2)
  f.addColorStop(0, 'rgb(255 228 176 / 0.6)')
  f.addColorStop(1, 'rgb(62 40 78 / 0.35)')
  g.fillStyle = f
  g.fillRect(0, wy, W, H - wy)
  g.fillStyle = '#5f4a6e'
  g.fillRect(0, wy - s * 0.05, W, s * 0.05)
  for (let i = 0; i < 26; i++) oval(g, 'rgb(62 40 78 / 0.13)', rnd(i) * W, wy + rnd(i + 60) * (H - wy), 2 + rnd(i + 9) * 9, 1 + rnd(i) * 2)
  // shelves
  if (tall) {
    shelf(g, -10, wy - s * 0.72, l.sx - s * 0.52, 3, s * 1.1)
    shelf(g, -10, wy - s * 0.2, l.sx - s * 0.6, 21, s * 1.1)
    shelf(g, l.sx + s * 0.62, wy - s * 0.62, W, 41, s * 1.1)
  } else {
    for (let i = 0; i < 3; i++) shelf(g, -20, wy - s * (0.28 + i * 0.44), l.sx - s * 0.86, 3 + i * 20, s)
    for (let i = 0; i < 3; i++) shelf(g, l.cx + l.cw * 0.7, wy - s * (0.28 + i * 0.44), W, 63 + i * 20, s)
    shelf(g, l.sx + s * 0.8, wy - s * 0.95, l.cx + l.cw * 0.66 - l.sx - s * 0.8, 91, s)
  }
  // what somebody drew here last time
  if (drawing.length) {
    const w = s * (tall ? 0.42 : 0.46)
    const [x, y] = tall ? [W - w - 14, wy - s * 0.42] : [l.sx + s * 0.95, wy - s * 0.74]
    g.save()
    g.translate(x + w / 2, y + w * 0.38)
    g.rotate(0.045)
    g.fillStyle = 'rgb(38 22 48 / 0.3)'
    g.fillRect(-w / 2 + 3, -w * 0.38 + 5, w, w * 0.76)
    g.fillStyle = '#fffaf0'
    g.fillRect(-w / 2, -w * 0.38, w, w * 0.76)
    strokes(g, drawing, -w * 0.45, -w * 0.33, w * 0.9, w * 0.66, '#3a2010', Math.max(1.6, w / 60))
    g.fillStyle = '#e3c26a'
    g.fillRect(-w * 0.13, -w * 0.43, w * 0.26, w * 0.1)
    g.restore()
  }
  if (milk) {
    // calcium, and iron
    const [x, y, z] = tall ? [W * 0.2, H * 0.95, s * 0.3] : [l.sx - s * 1.1, H * 0.9, s * 0.28]
    shape(g, '#5f4a6e', [x - z * 1.1, y - z * 0.5, x + z * 1.1, y - z * 0.5, x + z * 1.1, y - z * 0.36, x - z * 1.1, y - z * 0.36])
    line(g, '#5f4a6e', z * 0.1, [x - z * 0.9, y - z * 0.4], [x - z * 0.95, y + z * 0.1])
    line(g, '#5f4a6e', z * 0.1, [x + z * 0.9, y - z * 0.4], [x + z * 0.95, y + z * 0.1])
    oval(g, '#fffaf0', x + z * 0.36, y - z * 0.56, z * 0.6, z * 0.13)
    oval(g, '#e4d9e2', x + z * 0.36, y - z * 0.57, z * 0.42, z * 0.08)
    shape(g, '#7a3626', [x + z * 0.02, y - z * 0.6, x + z * 0.16, y - z * 0.76, x + z * 0.56, y - z * 0.76, x + z * 0.72, y - z * 0.6])
    line(g, '#d8a27c', z * 0.05, [x + z * 0.16, y - z * 0.75], [x + z * 0.55, y - z * 0.75])
    g.fillStyle = '#fffdf6'
    g.fillRect(x - z * 0.72, y - z * 1.1, z * 0.38, z * 0.6)
    g.fillStyle = 'rgb(255 255 255 / 0.5)'
    g.fillRect(x - z * 0.74, y - z * 1.26, z * 0.42, z * 0.76)
  }
  return c
}
const dial = (g: G, x: number, y: number, w: number, h: number, t: string) => {
  g.fillStyle = '#2f2238'
  g.beginPath()
  g.roundRect(x - w / 2, y - h / 2, w, h, h * 0.22)
  g.fill()
  g.fillStyle = '#ffe9a8'
  g.font = `800 ${Math.round(h * 0.74)}px 'Archivo', sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(t, x, y + h * 0.05)
}
/** Under the sack: a platform with its number on the front. */
export const platform = (g: G, l: Lay, txt: string) => {
  const { s, sx, fy } = l
  oval(g, 'rgb(38 22 48 / 0.4)', sx, fy + s * 0.05, s * 0.78, s * 0.07)
  shape(g, '#f4e6d2', [sx - s * 0.62, fy - s * 0.17, sx + s * 0.62, fy - s * 0.17, sx + s * 0.68, fy - s * 0.1, sx - s * 0.68, fy - s * 0.1])
  shape(g, '#d9bfa6', [sx - s * 0.68, fy - s * 0.1, sx + s * 0.68, fy - s * 0.1, sx + s * 0.66, fy + s * 0.05, sx - s * 0.66, fy + s * 0.05])
  // on a phone the crate stands in front of the other half
  dial(g, l.tall ? sx - s * 0.38 : sx, fy - s * 0.026, s * 0.36, s * 0.105, txt)
}
export const crate = (g: G, l: Lay, spuds: Spuds, seeds: number[], skip: number, txt: string) => {
  const { cx, cy, cw } = l
  g.save()
  g.translate(cx, cy)
  oval(g, 'rgb(38 22 48 / 0.4)', 0, 0, cw * 0.6, cw * 0.055)
  shape(g, '#f4e6d2', [-cw * 0.42, -cw * 0.15, cw * 0.42, -cw * 0.15, cw * 0.46, 0, -cw * 0.46, 0])
  dial(g, 0, -cw * 0.075, cw * 0.36, cw * 0.115, txt)
  shape(g, '#5e3f1e', [-cw * 0.48, -cw * 0.62, cw * 0.48, -cw * 0.62, cw * 0.45, -cw * 0.2, -cw * 0.45, -cw * 0.2])
  seeds.forEach((n, i) => i !== skip && spuds.put(g, n, CRATE[i][0] * cw, -cw * 0.62 + CRATE[i][1] * cw, l.s * 0.27, n * 2.3))
  for (let i = 0; i < 3; i++) {
    const y = -cw * (0.52 - i * 0.135)
    shape(g, i % 2 ? '#c99657' : '#d9ab6b', [-cw * 0.5, y, cw * 0.5, y, cw * 0.495, y + cw * 0.12, -cw * 0.495, y + cw * 0.12])
    line(g, 'rgb(96 58 22 / 0.35)', 1.4, [-cw * 0.44, y + cw * 0.05], [cw * 0.1, y + cw * 0.06], [cw * 0.44, y + cw * 0.045])
  }
  for (const d of [-1, 1]) {
    shape(g, '#a97440', [d * cw * 0.5, -cw * 0.6, d * cw * 0.42, -cw * 0.6, d * cw * 0.42, -cw * 0.13, d * cw * 0.5, -cw * 0.13])
    for (let i = 0; i < 3; i++) oval(g, '#4a3018', d * cw * 0.46, -cw * (0.46 - i * 0.135), 2.4)
  }
  g.restore()
}

// ------------------------------------------------ an arm in a sack
/** `d` is how far down the hand is, in units of `u`; the sack, from outside, is 1.5 deep. */
export const SEAM = 1.7, DEEP = 6
export const shaft = (g: G, W: number, H: number, u: number, d: number, dpr: number, spuds: Spuds, label: string, t: number, calm: boolean) => {
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const hy = H * 0.56
  const Y = (v: number) => hy + (v - d) * u
  const mx = W / 2
  g.fillStyle = '#472a13'
  g.fillRect(0, 0, W, H)
  const st = u * 0.36
  const from = Math.floor((d - hy / u) * (u / st)) - 1, to = Math.ceil((d + (H - hy) / u) * (u / st)) + 1
  const put = (dim: boolean) => {
    for (let r = Math.max(0, from); r <= to; r++) for (let c = -Math.ceil(mx / st) - 1; c <= mx / st + 1; c++) {
      const n = Math.abs(c * 71 + r * 197 + (dim ? 5 : 0)) % 990
      const v = (r * st) / u + (rnd(n) - 0.5) * 0.12 + (dim ? 0.18 : 0)
      let px = (c + (r % 2) / 2 + (rnd(n + 1) - 0.5) * 0.3) * st
      const [half] = [u * 0.3]
      // it goes round the arm, and closes in front of the hand
      const past = lim((d + 0.12 - v) * 2.4)
      const side = px >= 0 ? 1 : -1
      const near = Math.abs(px)
      if (!dim && past > 0 && near < u * 0.95) px = side * mix(near, half + st * 0.42 + near * 0.62, ease(past))
      if (!dim && v > DEEP - 0.12) continue
      if (dim && v > DEEP) continue
      spuds.put(g, n, mx + px, Y(v), u * (0.44 + rnd(n + 3) * 0.1), rnd(n + 2) * 6.28, dim)
    }
  }
  put(true)
  put(false)
  // the roof of the plywood room
  if (Y(DEEP) < H + 20) {
    g.fillStyle = C.ply
    g.fillRect(0, Y(DEEP), W, u * 0.2)
    for (let i = 0; i < 3; i++) (g.fillStyle = i % 2 ? '#e8c793' : C.plyD), g.fillRect(0, Y(DEEP) + u * (0.2 + i * 0.03), W, u * 0.03)
    g.fillStyle = '#5e4122'
    g.fillRect(0, Y(DEEP) + u * 0.29, W, H)
    line(g, C.plyE, 3, [mx - u * 0.75, Y(DEEP)], [mx - u * 0.75, Y(DEEP) + u * 0.2])
    line(g, C.plyE, 3, [mx + u * 0.75, Y(DEEP)], [mx + u * 0.75, Y(DEEP) + u * 0.2])
  }
  // the sack, as far as the sack goes
  const w = Math.min(W * 0.46, u * 2.3)
  if (Y(SEAM) > -40) {
    const top = Math.min(-60, Y(-1.2))
    const outside = () => {
      g.beginPath()
      g.rect(0, top, W, Y(SEAM) - top)
      g.moveTo(mx - w, top)
      g.lineTo(mx - w, Y(SEAM - 0.75))
      g.quadraticCurveTo(mx - w, Y(SEAM - 0.02), mx - w * 0.7, Y(SEAM))
      g.lineTo(mx + w * 0.7, Y(SEAM))
      g.quadraticCurveTo(mx + w, Y(SEAM - 0.02), mx + w, Y(SEAM - 0.75))
      g.lineTo(mx + w, top)
      g.closePath()
    }
    outside()
    g.fillStyle = '#c9b5d2'
    g.fill('evenodd')
    for (const q of [-1, 1]) {
      g.strokeStyle = jute(g)!
      g.lineWidth = u * 0.13
      g.lineCap = 'butt'
      g.beginPath()
      g.moveTo(mx + q * w, top)
      g.lineTo(mx + q * w, Y(SEAM - 0.75))
      g.quadraticCurveTo(mx + q * w, Y(SEAM - 0.02), mx + q * w * 0.7, Y(SEAM))
      g.lineTo(mx + q * u * 0.42, Y(SEAM))
      g.stroke()
      g.strokeStyle = 'rgb(92 56 22 / 0.8)'
      g.lineWidth = 2.5
      g.setLineDash([10, 7])
      g.beginPath()
      g.moveTo(mx + q * w * 0.7, Y(SEAM))
      g.lineTo(mx + q * u * 0.46, Y(SEAM))
      g.stroke()
      g.setLineDash([])
    }
  }
  // the arm
  const sway = calm ? 0 : Math.sin(t * 1.3) * u * 0.02
  const g1 = g.createLinearGradient(mx - u * 0.3, 0, mx + u * 0.3, 0)
  g1.addColorStop(0, C.suitD)
  g1.addColorStop(0.45, C.suitL)
  g1.addColorStop(1, C.suitD)
  const top = Math.min(-20, Y(-1))
  shape(g, g1, [mx - u * 0.29, top, mx + u * 0.29, top, mx + u * 0.2 + sway, hy - u * 0.42, mx - u * 0.2 + sway, hy - u * 0.42])
  for (let v = Math.ceil(d - hy / u); v < d - 0.5; v += 0.5) line(g, 'rgb(52 30 74 / 0.55)', u * 0.025, [mx - u * 0.24, Y(v)], [mx, Y(v) + u * 0.07], [mx + u * 0.24, Y(v) - u * 0.02])
  const X = mx + sway
  // the lamp on the wrist
  g.fillStyle = '#3a2a20'
  g.fillRect(X - u * 0.235, hy - u * 0.5, u * 0.47, u * 0.12)
  g.fillStyle = C.helm
  g.beginPath()
  g.roundRect(X - u * 0.1, hy - u * 0.6, u * 0.2, u * 0.3, u * 0.05)
  g.fill()
  oval(g, '#fff9e2', X, hy - u * 0.31, u * 0.085, u * 0.04)
  // four fingers and a thumb, feeling about
  const q = (i: number) => (calm ? 0 : Math.sin(t * 3 + i * 1.3) * u * 0.03)
  line(g, '#b9a883', u * 0.13, [X + u * 0.14, hy - u * 0.22], [X + u * 0.29, hy - u * 0.02 + q(5)])
  oval(g, C.glove, X, hy - u * 0.17, u * 0.2, u * 0.2)
  for (let i = 0; i < 4; i++) line(g, i % 2 ? C.glove : '#ddcfae', u * 0.108, [X + (i - 1.5) * u * 0.1, hy - u * 0.08], [X + (i - 1.5) * u * 0.12, hy + u * (0.08 + (i === 1 || i === 2 ? 0.05 : 0)) + q(i)])
  // its light
  const lg = g.createRadialGradient(X, hy, u * 0.4, X, hy, Math.max(W * 0.34, u * 3))
  lg.addColorStop(0, 'rgb(36 18 9 / 0)')
  lg.addColorStop(1, `rgb(36 18 9 / ${0.74 * lim((d - 0.6) / 2)})`)
  g.fillStyle = lg
  g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'lighter'
  const l2 = g.createRadialGradient(X, hy, 0, X, hy + u * 0.3, u * 1.7)
  l2.addColorStop(0, 'rgb(255 196 104 / 0.17)')
  l2.addColorStop(1, 'rgb(255 190 80 / 0)')
  g.fillStyle = l2
  g.fillRect(0, hy - u * 2, W, u * 4)
  g.globalCompositeOperation = 'source-over'
  if (Y(SEAM) > 90 && Y(SEAM) < H - 40 && d > SEAM - 1.3) {
    const fs = W < 820 ? 17 : 21
    g.font = `700 ${fs}px 'Sofia Sans', sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const tw = g.measureText(label).width
    const [lx, ly] = [W < 820 ? mx : mx + w * 0.7 + u * 0.2 + tw / 2, W < 820 ? Y(SEAM) + u * 0.34 : Y(SEAM) + u * 0.42]
    g.fillStyle = '#f0e2c0'
    g.fillRect(lx - tw / 2 - 12, ly - fs * 0.85, tw + 24, fs * 1.7)
    g.fillStyle = '#2c1a10'
    g.fillText(label, lx, ly + 1)
  }
}
