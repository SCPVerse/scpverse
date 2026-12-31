// The body of SCP-1281, worked out pixel by pixel once: a drop twelve metres long, flat below, with a large bulge on its
// back, bone grown over a frame, dishes, seven lozenges nobody can explain and the stumps of what broke off. The ice on it
// is a second picture whose only input is the temperature, so what the paper draws and what the shell shows always agree.
import { ease, mix, rnd } from '../../views/tapes/kit'

/** The drawing is thought out at this size, nose to the left. The body is 1180 long and its axis is at y = 340. */
export const TW = 1280
export const TH = 580
const X0 = 50
const LEN = 1180
const AX = 340
const HUMP = { x: 404, y: 214, a: 176, b: 122 }
const R0 = 172

const rad = (u: number) => {
  if (u <= 0 || u >= 1) return 0
  if (u < 0.3) return R0 * Math.sqrt(1 - ((0.3 - u) / 0.3) ** 2)
  const v = (u - 0.3) / 0.7
  return R0 * (1 - v) ** 1.35 * (1 + 1.35 * v)
}
const belly = (r: number) => (r * 0.98) / (1 + (r / 190) ** 3.2) ** 0.62
const smax = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + (h * h * k) / 4
}
/** The line of the back, bulge and all, measured up from the axis. */
const back = (x: number, r: number) => smax(r, AX - HUMP.y + HUMP.b - 140 * Math.abs((x - HUMP.x) / HUMP.a) ** 2.5, 110)
/** A point of the shell: u from the nose (0) to the tip (1), t from the back (-1) to the belly (1). */
export const on = (u: number, t: number): [number, number] => {
  const r = rad(u)
  return [X0 + u * LEN, AX + (t < 0 ? t * r : t * belly(r))]
}

export interface Lamp { x: number; y: number; u: number; hump: boolean }
/** The small lights: two rows that follow the body, and nine on the bulge. */
export const LAMPS: Lamp[] = [
  ...Array.from({ length: 17 }, (_, i) => ({ u: 0.09 + i * 0.053, t: -0.2 - rnd(i + 3) * 0.05 })).filter((q) => q.u < 0.14 || q.u > 0.47).map(({ u, t }) => ({ x: on(u, t)[0], y: on(u, t)[1], u, hump: false })),
  ...Array.from({ length: 18 }, (_, i) => ({ u: 0.05 + i * 0.05, t: 0.62 + rnd(i + 40) * 0.05 })).map(({ u, t }) => ({ x: on(u, t)[0], y: on(u, t)[1], u, hump: false })),
  ...Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (1.08 + (i / 8) * 0.84)
    return { x: HUMP.x + Math.cos(a) * 128, y: HUMP.y + 18 + Math.sin(a) * 76, u: 0.3, hump: true }
  }),
]
/** The seven lozenges. Six light up with the message; the seventh, at the tip, is always the first to come back. */
export const CAPS = [0.17, 0.3, 0.43, 0.555, 0.67, 0.775, 0.9].map((u, i) => {
  const [x, y] = on(u, i === 6 ? 0.05 : 0.22)
  return { x, y, u, s: [30, 33, 31, 28, 24, 19, 13][i] }
})
/** The dishes: where the radio goes in. */
export const DISHES = [{ u: 0.605, t: -0.42, r: 38 }, { u: 0.735, t: -0.3, r: 23 }, { u: 0.085, t: 0.1, r: 27 }].map((d) => ({ x: on(d.u, d.t)[0], y: on(d.u, d.t)[1], r: d.r }))
const STUMPS = [{ x: on(0.5, -0.84)[0], y: on(0.5, -0.84)[1] + 6, a: 30, b: 17 }, { x: on(0.235, 0.86)[0], y: on(0.235, 0.86)[1], a: 34, b: 15 }, { x: on(0.83, 0.55)[0], y: on(0.83, 0.55)[1], a: 19, b: 9 }]
/** Where the heat marked it for good. */
const SCAR = { x: 505, y: 262 }

/** Math.hypot takes many times longer, and here it is asked sixty times for each pixel. */
const len = (a: number, b: number) => Math.sqrt(a * a + b * b)
const hash = (x: number, y: number) => {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  n = Math.imul(n ^ (n >>> 16), 2246822519)
  return ((n ^ (n >>> 14)) >>> 0) / 4294967296
}
const noise = (x: number, y: number) => {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const a = x - i
  const b = y - j
  const s = a * a * (3 - 2 * a)
  const t = b * b * (3 - 2 * b)
  return (hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t
}
const fbm = (x: number, y: number) => noise(x, y) * 0.5 + noise(x * 2.1 + 7, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3 + 9) * 0.15 + noise(x * 8.9 + 3, y * 8.9) * 0.08
const cut = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const step = (a: number, b: number, v: number) => ease((v - a) / (b - a))

export interface Shell {
  /** Bone, ice and dark together, at TW × TH times q. */
  pic: HTMLCanvasElement
  /** Kelvin at the bulge, 50 to 86; how much of the mark is there, 0..1; how much light there is, 0..1. */
  set(kelvin: number, scar: number, light: number): void
}
const made = new Map<number, Shell>()
export function shell(q = 1): Shell {
  const had = made.get(q)
  if (had) return had
  const W = Math.round(TW * q)
  const H = Math.round(TH * q)
  // ---------------------------------------------------------------- the height of everything
  const z = new Float32Array(W * H)
  const cover = new Float32Array(W * H)
  const tone = new Float32Array(W * H)
  const metal = new Float32Array(W * H)
  // what depends on the column alone is worked out once per column, and the plates once per plate
  const cols = Array.from({ length: W }, (_, i) => {
    const x = i / q
    const r = rad((x - X0) / LEN)
    return { r, up: r > 0 ? back(x, r) : 0, low: belly(r) }
  })
  const plates = new Map<number, Float64Array>()
  /** Three numbers for each of the nine plates around this one: where its middle is, and who it is. */
  const around = (gi: number, gj: number) => {
    const key = gi * 1000 + gj
    let had = plates.get(key)
    if (!had) {
      had = new Float64Array(27)
      let n = 0
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
        had[n++] = gi + a + 0.15 + 0.7 * hash(gi + a, gj + b)
        had[n++] = gj + b + 0.15 + 0.7 * hash(gi + a + 99, gj + b + 7)
        had[n++] = hash(gi + a + 5, gj + b + 51)
      }
      plates.set(key, had)
    }
    return had
  }
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const p = j * W + i
      const x = i / q
      const y = j / q
      const u = (x - X0) / LEN
      const { r, up, low } = cols[i]
      const h = y < AX ? up : low
      const t = h > 0.5 ? Math.abs(y - AX) / h : 9
      const e = len((x - HUMP.x) / HUMP.a, (y - HUMP.y) / HUMP.b)
      const near = h > 0.5 ? (1 - t) * h : -9
      const c = cut(near * q + 0.5)
      if (c <= 0) continue
      cover[p] = c
      const z1 = t < 1 ? Math.max(r, 3) * Math.sqrt(1 - t * t) : 0
      const z2 = e < 1 ? 206 * Math.sqrt(1 - e * e) : 0
      const onHump = z2 > z1 + 4
      let d = smax(z1, z2, 46)
      // plates that grew: cells drawn out along the body, wrapped round the bulge
      const wx = x + (fbm(x / 60, y / 60) - 0.5) * 26
      const wy = y + (fbm(x / 60 + 31, y / 60) - 0.5) * 26
      const cx = onHump ? 58 : 104
      const cy = onHump ? 50 : 44
      const gi = Math.floor(wx / cx)
      const gj = Math.floor(wy / cy)
      let f1 = 9
      let f2 = 9
      let who = 0
      const nine = around(gi, gj)
      for (let n = 0; n < 27; n += 3) {
        const k = len(nine[n] - wx / cx, nine[n + 1] - wy / cy)
        if (k < f1) { f2 = f1; f1 = k; who = nine[n + 2] } else if (k < f2) f2 = k
      }
      const crack = 1 - step(0, 0.075, f2 - f1)
      const grain = fbm(x / 13, y / 9)
      d += (1 - crack) * 2.6 + (1 - step(0, 0.5, f2 - f1)) * -3 + (who - 0.5) * 2 + (grain - 0.5) * 2.6 + (noise(x / 96, y / 62) - 0.5) * 15
      // sinews: long folds that run from the bulge to the tip
      const run = (y - AX) / Math.max(r, 24)
      d += onHump ? Math.sin(len(x - HUMP.x, (y - HUMP.y) * 1.4) / 13 + fbm(x / 80, y / 80) * 7) * 1.5 : Math.sin(run * 10.5 + noise(x / 170, y / 80) * 5) * 3.4 * Math.min(1, r / 90)
      // the frame shows through as ribs
      d += Math.sin(u * 128 + Math.sin(y / 60)) * (onHump ? 0 : 0.9)
      // a few plates are gone, and there is metal under them
      const gone = who > 0.925 && !onHump ? step(0.05, 0.2, f2 - f1) : 0
      if (gone) d -= 9 * gone - Math.sin(x * 0.55) * 1.6 * gone
      let m = gone
      let dim = 1 - crack * 0.42 - gone * 0.35
      for (const s of DISHES) {
        const k = len((x - s.x) / s.r, (y - s.y) / (s.r * 0.86))
        if (k < 1.2) {
          const o = 1 - step(1.02, 1.2, k)
          d = mix(d, z1 + 7, o)
          if (k < 1) d -= Math.sqrt(1 - k * k) * s.r * 0.62
          m = Math.max(m, o * 0.75)
          dim = mix(dim, k < 0.14 ? 1.25 : k < 1 ? 0.62 + 0.2 * Math.cos(k * 21) : 1, o)
        }
      }
      for (const s of STUMPS) {
        const wob = 1 + (noise(Math.atan2(y - s.y, x - s.x) * 2.4 + 9, s.x) - 0.5) * 0.7
        const k = len((x - s.x) / s.a, (y - s.y) / s.b) / wob
        if (k < 1.25) {
          const o = 1 - step(1, 1.25, k)
          d += o * 6 - (k < 1 ? (1 - k * k) * 26 : 0)
          m = Math.max(m, k < 0.95 ? 0.9 : 0)
          dim *= k < 1 ? 0.2 + 0.5 * k * k : 1
        }
      }
      for (const s of CAPS) {
        const k = Math.abs(x - s.x) / (s.s * 1.5) + Math.abs(y - s.y) / (s.s * 0.62)
        if (k < 1.35) {
          d += (1 - step(1.05, 1.35, k)) * 5 - (k < 1 ? 3 : 0)
          m = Math.max(m, k < 1.12 ? 0.9 : 0)
          dim = k < 1 ? 0.42 : mix(1.1, dim, step(1.1, 1.35, k))
        }
      }
      for (const s of LAMPS) {
        if (Math.abs(x - s.x) > 9 || Math.abs(y - s.y) > 9) continue
        const k = len(x - s.x, y - s.y)
        if (k < 9) {
          d -= k < 5 ? 4 : 0
          dim *= k < 5 ? 0.35 : mix(1.15, 1, (k - 5) / 4)
        }
      }
      z[p] = d
      tone[p] = dim * (0.7 + 0.6 * fbm(x / 90 + 5, y / 50)) * (0.86 + 0.28 * grain) * (0.94 + who * 0.12)
      metal[p] = m
    }
  }
  // ---------------------------------------------------------------- one cold sun, far away, up and to the left
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  const im = g.createImageData(W, H)
  const lit = new Float32Array(W * H)
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const p = j * W + i
    if (!cover[p]) continue
    const at = (o: number) => (cover[p + o] ? z[p + o] : z[p] - 6 / q)
    let nx = ((at(-1) - at(1)) * q) / 2
    let ny = ((at(-W) - at(W)) * q) / 2
    const n = 1 / Math.sqrt(nx * nx + ny * ny + 1)
    nx *= n
    ny *= n
    const key = Math.max(0, nx * -0.5 + ny * -0.66 + n * 0.56)
    const low = Math.max(0, nx * 0.62 + ny * 0.62 + n * 0.2)
    const edge = (1 - n) ** 3
    lit[p] = key + low * 0.16
    const M = metal[p]
    const T = tone[p]
    const o = p * 4
    im.data[o] = cut((mix(206, 112, M) * (key * 0.98 + 0.05) + low * 26 + edge * 30) * T, 0, 255)
    im.data[o + 1] = cut((mix(196, 126, M) * (key * 0.98 + 0.06) + low * 40 + edge * 52) * T, 0, 255)
    im.data[o + 2] = cut((mix(166, 138, M) * (key * 0.98 + 0.09) + low * 62 + edge * 78) * T, 0, 255)
    im.data[o + 3] = cover[p] * 255
  }
  g.putImageData(im, 0, 0)

  // ---------------------------------------------------------------- the ice, at half that size
  const w = Math.round(W / 2)
  const h = Math.round(H / 2)
  const s = TW / w
  const shine = new Float32Array(w * h)
  const late = new Float32Array(w * h).fill(1)
  const inside = (i: number, j: number) => i >= 0 && j >= 0 && i < w && j < h && cover[Math.min(H - 1, j * 2) * W + Math.min(W - 1, i * 2)] > 0.9
  const needle = (i: number, j: number, a: number, L: number, from: number, b: number, kids: number) => {
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    for (let k = 0; k < L; k++) {
      const X = Math.round(i + dx * k)
      const Y = Math.round(j + dy * k)
      if (!inside(X, Y)) return
      const p = Y * w + X
      const v = b * (1 - (k / L) * 0.55)
      if (v > shine[p]) shine[p] = v
      late[p] = Math.min(late[p], from + (k / L) * (1 - from))
      if (kids && k > 2 && k % 5 === 0) for (const d of [-1.05, 1.05]) needle(X, Y, a + d, (L - k) * 0.42, from + (k / L) * (1 - from), b * 0.8, kids - 1)
    }
  }
  for (let k = 0; k < 1500; k++) {
    const i = rnd(k * 3 + 1) * w
    const j = rnd(k * 3 + 2) * h
    if (!inside(Math.round(i), Math.round(j))) continue
    const L = ((9 + rnd(k + 900) ** 3 * 52) * q) / 1
    const a = rnd(k + 77) * 6.3
    const arms = 2 + Math.floor(rnd(k + 5) * 3)
    for (let m = 0; m < arms; m++) needle(i, j, a + (m * 6.283) / arms, L, 0, 0.55 + rnd(k + 41) * 0.45, L > 14 * q ? 1 : 0)
  }
  const ic = document.createElement('canvas')
  ic.width = w
  ic.height = h
  const ig = ic.getContext('2d')!
  const ice = ig.createImageData(w, h)
  const melts = new Float32Array(w * h)
  const thick = new Float32Array(w * h)
  const mark = new Float32Array(w * h)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = j * w + i
    const P = Math.min(H - 1, j * 2) * W + Math.min(W - 1, i * 2)
    if (!cover[P]) continue
    const x = i * s
    const y = j * s
    const n = fbm(x / 34, y / 34)
    const far = len((x - HUMP.x) / 1.15, y - HUMP.y + 14)
    melts[p] = Math.max(51.3, 50.5 + 36 * (far / 285) ** 1.35 + (n - 0.5) * 7 - late[p] * 4 * (shine[p] ? 1 : 0.5))
    const matte = 0.3 + 0.5 * step(0.38, 0.66, n) + 0.16 * step(0.4, 1, y < AX ? 1 - (y - 90) / 260 : 0.2)
    thick[p] = cut(Math.max(matte, shine[p] * 0.95)) * cover[P]
    mark[p] = len(x - SCAR.x, (y - SCAR.y) * 1.25) + (n - 0.5) * 60
    const l = 0.13 + lit[P] * 0.9 + shine[p] * 0.2 * (0.3 + lit[P])
    const o = p * 4
    ice.data[o] = cut(186 * l + shine[p] * (14 + 74 * lit[P]), 0, 255)
    ice.data[o + 1] = cut(220 * l + shine[p] * (20 + 66 * lit[P]), 0, 255)
    ice.data[o + 2] = cut(244 * l + 10 + shine[p] * 34, 0, 255)
  }
  const pic = document.createElement('canvas')
  pic.width = W
  pic.height = H
  const o = pic.getContext('2d')!
  let was = ''
  const it: Shell = {
    pic,
    set(kelvin, scar, light) {
      const key = `${kelvin.toFixed(1)} ${scar.toFixed(2)} ${light.toFixed(2)}`
      if (key === was) return
      was = key
      for (let p = 0; p < thick.length; p++) {
        if (!thick[p]) continue
        let a = cut((melts[p] - kelvin) / 1.3)
        if (scar) a *= step(0, 16, mark[p] - scar * 92)
        ice.data[p * 4 + 3] = thick[p] * a * 255
      }
      ig.putImageData(ice, 0, 0)
      o.globalCompositeOperation = 'copy'
      o.drawImage(c, 0, 0)
      o.globalCompositeOperation = 'source-atop'
      o.imageSmoothingQuality = 'high'
      o.drawImage(ic, 0, 0, W, H)
      if (light < 1) {
        o.fillStyle = `rgb(5 12 24 / ${1 - light})`
        o.fillRect(0, 0, W, H)
      }
    },
  }
  made.set(q, it)
  return it
}

let spot: HTMLCanvasElement | null = null
/** One soft light, sea green, made once. */
const halo = () => {
  if (spot) return spot
  spot = document.createElement('canvas')
  spot.width = spot.height = 128
  const g = spot.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgb(196 255 236 / 0.95)')
  r.addColorStop(0.08, 'rgb(130 246 214 / 0.62)')
  r.addColorStop(0.3, 'rgb(66 206 178 / 0.2)')
  r.addColorStop(1, 'rgb(30 130 130 / 0)')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return spot
}
/** The lights, over the shell, in its own coordinates. Levels go from 0 to 1. */
export function lights(g: CanvasRenderingContext2D, lamps: ArrayLike<number>, caps: ArrayLike<number>, dish: number): void {
  const s = halo()
  g.save()
  g.globalCompositeOperation = 'lighter'
  LAMPS.forEach((l, i) => {
    const v = lamps[i]
    if (v < 0.01) return
    const r = 30 + v * 58
    g.globalAlpha = Math.min(1, v * 1.3)
    g.drawImage(s, l.x - r, l.y - r, r * 2, r * 2)
  })
  CAPS.forEach((c, i) => {
    const v = caps[i]
    if (v < 0.01) return
    const r = c.s * (2.6 + v * 2.6)
    g.globalAlpha = Math.min(1, v) * 0.9
    g.drawImage(s, c.x - r, c.y - r, r * 2, r * 2)
  })
  if (dish > 0.01) for (const d of DISHES.slice(0, 1)) {
    const r = d.r * 2.6
    g.globalAlpha = dish * 0.8
    g.drawImage(s, d.x - r, d.y - r, r * 2, r * 2)
  }
  g.restore()
  CAPS.forEach((c, i) => {
    const v = caps[i]
    if (v < 0.01) return
    g.globalAlpha = Math.min(1, v * 1.15)
    g.fillStyle = '#d9fff2'
    g.beginPath()
    g.moveTo(c.x - c.s * 1.28, c.y)
    g.lineTo(c.x, c.y - c.s * 0.5)
    g.lineTo(c.x + c.s * 1.28, c.y)
    g.lineTo(c.x, c.y + c.s * 0.5)
    g.closePath()
    g.fill()
  })
  g.globalAlpha = 1
}
