// SCP-2256, the animals: a kilometre of legs and neck, four tonnes at the most, feet like dishes on the open sea.
// Each one lifts one foot, sets it down, and waits. They are drawn only while something in them is changing.
export const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
export const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}
/** Seconds between the steps of one animal, and how long a foot is off the water. */
export const PACE = 10
const LIFT = 3.6
const STRIDE = 0.085
/** Where each leg leaves the body and how far from the middle its foot stands, in heights of the animal. */
const HIP = [0.02, 0.026, -0.027, -0.021]
const FOOT = [0.044, 0.02, -0.026, -0.05]
const ORDER = [3, 1, 2, 0]

export interface Beast {
  /** middle of the body, in pixels */
  x: number
  /** height in pixels */
  h: number
  feet: number[]
  leg: number
  /** seconds inside the step of now; past LIFT it stands still */
  t: number
  from: number
  /** 0..1: how much of it can be seen, and what it is going to */
  vis: number
  want: number
  /** a stare that lasts bends it */
  bow: number
  bowTo: number
  /** the stumble */
  trip: number
  rings: { x: number; t: number }[]
  /** Past this line it only stands. */
  stop: number
  seed: number
}
export const beast = (x: number, h: number, seed: number, stop: number, vis = 0): Beast => ({ x, h, feet: FOOT.map((f) => x + f * h), leg: seed % 4, t: LIFT + rnd(seed + 5) * (PACE - LIFT), from: 0, vis, want: 1, bow: 0, bowTo: 0, trip: 0, rings: [], stop, seed })
export const setX = (b: Beast, x: number) => { const d = x - b.x; b.x = x; b.feet = b.feet.map((f) => f + d); b.from += d; b.rings = [] }

/** One moment. `down` is called when a foot meets the water. True while there is something to draw. */
export function walk(b: Beast, dt: number, o: { halt: boolean; calm: boolean; down(b: Beast, x: number): void }): boolean {
  let on = false
  const near = (v: number, to: number, s: number) => (Math.abs(to - v) < 0.004 ? to : v + (to - v) * (1 - Math.exp(-dt / s)))
  if (b.vis !== b.want) (b.vis = near(b.vis, b.want, b.want < b.vis ? 0.32 : 0.75)), (on = true)
  if (b.bow !== b.bowTo) (b.bow = near(b.bow, b.bowTo, 0.9)), (on = true)
  if (b.rings.length) {
    b.rings.forEach((r) => (r.t += dt / 4.6))
    b.rings = b.rings.filter((r) => r.t < 1)
    on = true
  }
  if (o.halt && b.t >= LIFT) return on
  const was = b.t
  b.t += dt
  if (was < LIFT) {
    const i = ORDER[b.leg]
    const to = b.from + STRIDE * b.h
    b.feet[i] = mix(b.from, to, ease(b.t / LIFT))
    b.x = b.feet.reduce((a, f, j) => a + f - FOOT[j] * b.h, 0) / 4
    on = true
    if (b.t >= LIFT) {
      b.feet[i] = to
      if (!o.calm) b.rings.push({ x: to, t: 0 }, { x: to, t: -0.16 })
      b.leg = (b.leg + 1) % 4
      o.down(b, to)
    }
  } else if (b.t >= PACE) {
    if (b.x > b.stop) b.t = LIFT
    else (b.t = 0), (b.from = b.feet[ORDER[b.leg]]), (on = true)
  }
  return on
}
/** Seconds until this one moves again by itself. */
export const rest = (b: Beast) => Math.max(0.02, PACE - b.t)

function shape(g: CanvasRenderingContext2D, b: Beast, y: number) {
  const h = b.h
  const lw = Math.max(1, h * 0.0046)
  const lean = b.trip * 0.075
  const bx = b.x + lean * h * 0.62
  const hipY = y - h * (0.6 - b.bow * 0.03 - b.trip * 0.02)
  const step = b.t < LIFT ? ORDER[b.leg] : -1
  const k = step < 0 ? 0 : Math.sin(Math.PI * lim(b.t / LIFT, 0, 1))
  g.lineCap = 'round'
  // legs: the far pair is thinner
  for (const i of [0, 2, 1, 3]) {
    const up = (i === step ? k * 0.05 : 0) + (i === 1 ? b.trip * 0.1 : 0)
    const [fx, fy] = [b.feet[i] + (i === 1 ? b.trip * h * 0.1 : 0), y - up * h]
    const hx = bx + HIP[i] * h
    const hy = hipY + (i < 2 ? -h * 0.012 : 0)
    const bend = (i < 2 ? -1 : 1) * h * (0.012 + up * 0.55)
    g.lineWidth = lw * (i % 2 ? 1 : 0.72)
    g.beginPath()
    g.moveTo(hx, hy)
    g.quadraticCurveTo(mix(hx, fx, 0.25) + bend * 0.3, mix(hy, fy, 0.3), mix(hx, fx, 0.55) + bend, mix(hy, fy, 0.52))
    g.quadraticCurveTo(mix(hx, fx, 0.85) + bend * 0.7, mix(hy, fy, 0.8), fx, fy)
    g.stroke()
    // the knee and the dish of the foot
    g.beginPath()
    g.ellipse(mix(hx, fx, 0.55) + bend, mix(hy, fy, 0.52), lw * 0.8, lw * 2.6, 0, 0, 7)
    g.fill()
    g.beginPath()
    g.moveTo(fx - lw * 0.6, fy - h * 0.012)
    g.quadraticCurveTo(fx - lw, fy - h * 0.004, fx - h * 0.02, fy)
    g.ellipse(fx, fy, h * 0.02, h * 0.0036, 0, Math.PI, 0, true)
    g.quadraticCurveTo(fx + lw, fy - h * 0.004, fx + lw * 0.6, fy - h * 0.012)
    g.fill()
  }
  // the body, small for all that height
  const u0 = h * 0.74
  const sx = bx + u0 * 0.034
  const sy = hipY - u0 * 0.02
  g.beginPath()
  g.moveTo(bx - u0 * 0.046, hipY + u0 * 0.004)
  g.bezierCurveTo(bx - u0 * 0.05, hipY - u0 * 0.024, bx - u0 * 0.012, hipY - u0 * 0.026, sx - u0 * 0.004, sy - u0 * 0.018)
  g.bezierCurveTo(sx + u0 * 0.022, sy - u0 * 0.004, sx + u0 * 0.012, hipY + u0 * 0.02, bx + u0 * 0.008, hipY + u0 * 0.016)
  g.bezierCurveTo(bx - u0 * 0.02, hipY + u0 * 0.024, bx - u0 * 0.042, hipY + u0 * 0.026, bx - u0 * 0.046, hipY + u0 * 0.004)
  g.fill()
  // the neck gets thinner on its way up, and sways a little behind the step
  const sway = (step < 0 ? 0 : Math.sin((b.t / LIFT) * Math.PI * 2) * 0.006) + lean * 0.7
  const top = [sx + h * (0.035 + sway + b.bow * 0.09), y - h * (0.985 - b.bow * 0.26 - b.trip * 0.02)]
  const c1 = [sx + h * 0.018, mix(sy, top[1], 0.35 + b.bow * 0.5)]
  const c2 = [sx + h * (sway - 0.012 + b.bow * 0.06), mix(sy, top[1], 0.72 + b.bow * 0.72)]
  const N = 22
  const at = (u: number) => {
    const v = 1 - u
    return [v * v * v * sx + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * top[0], v * v * v * sy + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * top[1]]
  }
  const L: number[][] = []
  const R: number[][] = []
  for (let i = 0; i <= N; i++) {
    const u = i / N
    const [p, q, o] = [at(u), at(Math.min(1, u + 0.02)), at(Math.max(0, u - 0.02))]
    const d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1
    const w = lw * (0.62 + 1.9 * (1 - u) ** 4)
    const n = [(-(q[1] - o[1]) / d) * w, ((q[0] - o[0]) / d) * w]
    L.push([p[0] - n[0], p[1] - n[1]])
    R.unshift([p[0] + n[0], p[1] + n[1]])
  }
  g.beginPath()
  for (const p of [...L, ...R]) g.lineTo(p[0], p[1])
  g.fill()
  // the head looks where it is going
  g.save()
  g.translate(top[0], top[1])
  g.rotate(0.3 + b.bow * 0.7)
  g.beginPath()
  g.moveTo(-h * 0.005, -h * 0.002)
  g.quadraticCurveTo(h * 0.003, -h * 0.009, h * 0.022, 0)
  g.quadraticCurveTo(h * 0.022, h * 0.005, h * 0.012, h * 0.005)
  g.quadraticCurveTo(0, h * 0.007, -h * 0.005, h * 0.005)
  g.fill()
  g.restore()
  // the tail
  g.lineWidth = lw * 0.6
  g.beginPath()
  g.moveTo(bx - h * 0.033, hipY)
  g.quadraticCurveTo(bx - h * 0.046, hipY + h * 0.05, bx - h * 0.04, hipY + h * 0.11)
  g.stroke()
}

/** The animal, its rings and its reflection. `y` is the water under its feet. */
export function draw(g: CanvasRenderingContext2D, b: Beast, y: number) {
  const h = b.h
  if (b.rings.length) {
    g.lineWidth = 1.2
    for (const r of b.rings) {
      if (r.t < 0) continue
      const w = h * (0.02 + ease(r.t) * 0.12)
      g.strokeStyle = `rgb(238 242 242 / ${(0.75 * (1 - r.t) * (0.35 + b.vis * 0.65)).toFixed(3)})`
      g.beginPath()
      g.ellipse(r.x, y + 1, w, w * 0.13, 0, 0, 7)
      g.stroke()
    }
  }
  if (b.vis < 0.01) return
  // the top of it is further away than the clouds
  const q = g.createLinearGradient(0, y - h, 0, y)
  const c = (a: number) => `rgb(49 62 74 / ${(a * b.vis).toFixed(3)})`
  q.addColorStop(0, c(0.62))
  q.addColorStop(0.4, c(0.86))
  q.addColorStop(0.86, c(0.8))
  q.addColorStop(1, c(0.62))
  g.fillStyle = g.strokeStyle = q
  shape(g, b, y)
  g.save()
  g.beginPath()
  g.rect(b.x - h, y + 1.5, h * 2, h * 0.2)
  g.clip()
  g.translate(0, y * 1.34 + 1)
  g.scale(1, -0.34)
  const m = g.createLinearGradient(0, y, 0, y - h * 0.55)
  m.addColorStop(0, `rgb(49 62 74 / ${(0.36 * b.vis).toFixed(3)})`)
  m.addColorStop(1, 'rgb(49 62 74 / 0)')
  g.fillStyle = g.strokeStyle = m
  shape(g, b, y)
  g.restore()
}

/** A square of grey dust: the grain of the paper, and what keeps the sky from showing steps. */
let dust: HTMLCanvasElement | null = null
export const grain = () => {
  if (dust) return dust
  dust = document.createElement('canvas')
  dust.width = dust.height = 160
  const g = dust.getContext('2d')!
  const d = g.createImageData(160, 160)
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random()
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0
    d.data[i + 3] = Math.random() ** 2 * 70
  }
  g.putImageData(d, 0, 0)
  return dust
}
const band = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string, a: number) => {
  g.save()
  g.translate(x, y)
  g.scale(w, h)
  const q = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  q.addColorStop(0, `rgb(${c} / ${a})`)
  q.addColorStop(1, `rgb(${c} / 0)`)
  g.fillStyle = q
  g.fillRect(-1, -1, 2, 2)
  g.restore()
}
/** The sky, once. Its last line is the horizon. */
export function paintSky(cv: HTMLCanvasElement, w: number, h: number) {
  cv.width = w
  cv.height = h
  const g = cv.getContext('2d')!
  const q = g.createLinearGradient(0, 0, 0, h)
  for (const [k, c] of [[0, '#8a9caa'], [0.34, '#a9b7c0'], [0.66, '#cbd0d2'], [0.84, '#e2d3cd'], [0.915, '#e9bfb9'], [0.965, '#eedbd0'], [1, '#e9e6de']] as const) q.addColorStop(k, c)
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  // long clouds, lit from under
  for (let i = 0; i < 26; i++) {
    const y = h * (0.1 + rnd(i) * 0.72)
    const x = w * rnd(i + 40)
    const l = w * (0.16 + rnd(i + 80) * 0.36)
    band(g, x, y, l, 3 + rnd(i + 7) * h * 0.016, y > h * 0.62 ? '240 200 194' : '226 230 231', 0.18 + rnd(i + 3) * 0.24)
    band(g, x + l * 0.1, y - h * 0.013, l * 0.8, 2 + rnd(i + 9) * h * 0.011, '112 130 145', 0.13)
  }
  band(g, w * 0.3, h * 0.99, w * 0.42, h * 0.12, '255 240 226', 0.6)
  g.globalAlpha = 0.11
  g.fillStyle = g.createPattern(grain(), 'repeat')!
  g.fillRect(0, 0, w, h)
}
/** The sea with no wave in it, and the sand. `y` is the horizon, `sand` where the beach starts. */
export function paintSea(cv: HTMLCanvasElement, w: number, h: number, sand: number, boat: [number, number]) {
  cv.width = w
  cv.height = h
  const g = cv.getContext('2d')!
  const q = g.createLinearGradient(0, 0, 0, h)
  for (const [k, c] of [[0, '#c7cccc'], [0.05, '#b9c3c7'], [0.3, '#a6b6bf'], [1, '#98abb6']] as const) q.addColorStop(k, c)
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 46; i++) {
    const y = h * (0.015 + rnd(i + 11) ** 2 * 0.9)
    band(g, w * rnd(i + 21), y, w * (0.05 + rnd(i) * 0.2), 0.7 + (y / h) * 3.4, i % 3 ? '230 235 235' : '118 137 150', 0.42)
  }
  band(g, w * 0.3, 0, w * 0.34, h * 0.1, '244 214 206', 0.5)
  if (sand < h) {
    // wet sand holds the sky for a while
    const s = g.createLinearGradient(0, sand - 8, 0, h)
    for (const [k, c] of [[0, 'rgb(170 172 165 / 0)'], [0.12, '#b3b0a5'], [0.4, '#c2b59d'], [1, '#cdbfa3']] as const) s.addColorStop(k, c)
    g.fillStyle = s
    g.beginPath()
    g.moveTo(0, h)
    for (let i = 0; i <= 24; i++) g.lineTo((w * i) / 24, sand + Math.sin(i * 0.62) * 5 + Math.sin(i * 0.21 + 1) * 9)
    g.lineTo(w, h)
    g.fill()
    g.strokeStyle = 'rgb(236 240 238 / .7)'
    g.lineWidth = 1.6
    g.beginPath()
    for (let i = 0; i <= 24; i++) g.lineTo((w * i) / 24, sand + Math.sin(i * 0.62) * 5 + Math.sin(i * 0.21 + 1) * 9)
    g.stroke()
  }
  g.globalAlpha = 0.11
  g.fillStyle = g.createPattern(grain(), 'repeat')!
  g.fillRect(0, 0, w, h)
  g.globalAlpha = 1
  // a fishing boat of eight metres, on the same scale as them
  const [bx, u] = boat
  g.fillStyle = '#2b3740'
  g.beginPath()
  g.moveTo(bx - u / 2, 4)
  g.lineTo(bx + u / 2, 4)
  g.lineTo(bx + u * 0.34, 4 + u * 0.24)
  g.lineTo(bx - u * 0.38, 4 + u * 0.24)
  g.fill()
  g.fillRect(bx - u * 0.06, 4 - u * 0.3, u * 0.2, u * 0.3)
}
