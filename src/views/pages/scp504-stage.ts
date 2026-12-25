// SCP-504: what there is on the other side of the glass. The room is 100 units high and as wide as the window allows.
// A plant, a claw on a rail, a stand with a mark, a tape recorder, and a wall that keeps everything.
import { gsap } from 'gsap'

type G = CanvasRenderingContext2D
export const rnd = (i: number) => {
  const v = Math.sin(i * 78.233 + 12.9898) * 43758.5453
  return v - Math.floor(v)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const oval = (g: G, c: string, x: number, y: number, rx: number, ry = rx, rot = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7)
  g.fill()
}
const rect = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}

/** The little green star on top. `lean` lifts it, the way an ear would. */
const crown = (g: G, r: number, lean: number) => {
  g.save()
  g.translate(0, -r * 0.78)
  g.rotate(lean * 0.42)
  for (let i = 0; i < 6; i++) {
    const a = -2.9 + i * 0.53
    const l = r * (0.72 + (i % 2) * 0.16)
    const ex = Math.cos(a) * l
    const ey = Math.sin(a) * l * (0.35 + lean * 0.55) + r * 0.16 * (1 - lean)
    g.fillStyle = i % 2 ? '#4f8f3a' : '#3c7a33'
    g.beginPath()
    g.moveTo(-r * 0.12, 0)
    g.quadraticCurveTo(ex * 0.5 - r * 0.1, ey * 0.6 - r * 0.14, ex, ey)
    g.quadraticCurveTo(ex * 0.5 + r * 0.1, ey * 0.6 + r * 0.12, r * 0.12, r * 0.04)
    g.fill()
  }
  line(g, '#5d9a45', r * 0.17, 0, 0, r * 0.05, -r * 0.4)
  g.restore()
}
const body = (g: G, r: number, green: boolean) => {
  const q = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.15)
  const c = green ? ['#c9da86', '#8fb552', '#5c8138'] : ['#ff7a52', '#e03a22', '#9f1f14']
  c.forEach((v, i) => q.addColorStop([0, 0.45, 1][i], v))
  g.fillStyle = q
  g.beginPath()
  g.moveTo(0, -r * 0.8)
  g.bezierCurveTo(r * 0.45, -r * 1.05, r * 1.08, -r * 0.65, r * 1.06, r * 0.06)
  g.bezierCurveTo(r * 1.02, r * 0.72, r * 0.5, r * 0.96, 0, r * 0.93)
  g.bezierCurveTo(-r * 0.5, r * 0.96, -r * 1.02, r * 0.72, -r * 1.06, r * 0.06)
  g.bezierCurveTo(-r * 1.08, -r * 0.65, -r * 0.45, -r * 1.05, 0, -r * 0.8)
  g.fill()
  g.save()
  g.globalAlpha = green ? 0.4 : 0.6
  oval(g, '#fff', -r * 0.42, -r * 0.36, r * 0.2, r * 0.11, -0.7)
  g.restore()
}
/** A quarter: skin outside, flesh and seeds inside. */
const wedge = (g: G, r: number) => {
  g.fillStyle = '#c12c1a'
  g.beginPath()
  g.arc(0, -r * 0.5, r * 1.06, 0.3, Math.PI - 0.3)
  g.closePath()
  g.fill()
  g.fillStyle = '#f0644a'
  g.beginPath()
  g.arc(0, -r * 0.5, r * 0.9, 0.36, Math.PI - 0.36)
  g.closePath()
  g.fill()
  for (let i = 0; i < 4; i++) oval(g, '#f7d98a', (i - 1.5) * r * 0.32, r * (0.06 + (i % 3 ? 0.1 : 0)), r * 0.08, r * 0.13, (i - 1.5) * 0.4)
}

/** A tomato that got there. `grow` 0..1 is how far it has run down the wall. */
export function splat(g: G, x: number, y: number, r: number, seed: number, grow = 1) {
  const R = (i: number) => rnd(seed * 31 + i)
  g.save()
  g.translate(x, y)
  // runs
  for (let i = 0; i < 6; i++) {
    const dx = (R(i) - 0.5) * r * 1.3
    const l = r * (0.7 + R(i + 9) * 1.3) * grow
    const w = r * (0.07 + R(i + 5) * 0.09)
    line(g, '#c23620', w, dx, 0, dx, l)
    oval(g, '#c23620', dx, l, w * 0.85, w * 1.25)
  }
  const blob = (k: number, c: string, o: number) => {
    const n = 31
    const p = Array.from({ length: n }, (_, i) => {
      const a = ((i + R(i + o + 4) * 0.7) / n) * Math.PI * 2
      const v = R(i + o)
      const q = r * k * (0.62 + v * 0.22 + (v > 0.72 ? 0.12 + R(i + o + 9) * 0.38 : 0))
      return [Math.cos(a) * q, Math.sin(a) * q * 0.92]
    })
    g.fillStyle = c
    g.beginPath()
    p.forEach((v, i) => {
      const w = p[(i + 1) % n]
      const mx = (v[0] + w[0]) / 2
      const my = (v[1] + w[1]) / 2
      if (i) g.quadraticCurveTo(v[0], v[1], mx, my)
      else g.moveTo(mx, my)
    })
    g.quadraticCurveTo(p[0][0], p[0][1], (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2)
    g.fill()
  }
  blob(1, '#c23620', 20)
  for (let i = 0; i < 13; i++) {
    const a = R(i + 60) * 6.3
    const d = r * (1 + R(i + 80) * 0.75)
    oval(g, '#cf3d25', Math.cos(a) * d, Math.sin(a) * d * 0.9, r * (0.03 + R(i + 90) * 0.07))
  }
  blob(0.74, '#e4512f', 50)
  blob(0.42, '#f27a4e', 70)
  for (let i = 0; i < 15; i++) {
    const a = R(i + 110) * 6.3
    const d = r * Math.sqrt(R(i + 130)) * 0.62
    oval(g, '#f9e09a', Math.cos(a) * d, Math.sin(a) * d, r * 0.036, r * 0.062, a)
  }
  // two bits of skin, and the green star, which always comes off
  for (const i of [0, 1]) {
    g.save()
    g.translate((R(i + 160) - 0.5) * r * 0.9, (R(i + 170) - 0.5) * r * 0.7)
    g.rotate(R(i + 180) * 6)
    g.fillStyle = '#9d2214'
    g.beginPath()
    g.arc(0, 0, r * 0.26, 0, Math.PI)
    g.quadraticCurveTo(0, r * 0.12, r * 0.26, 0)
    g.fill()
    g.restore()
  }
  g.translate(r * (R(190) - 0.5) * 0.6, r * 0.2 + r * 0.55 * grow)
  g.rotate((R(191) - 0.5) * 2)
  crown(g, r * 0.42, 1)
  g.restore()
}

interface Tom { k: number; dx: number; y: number; green: boolean; at: 'vine' | 'held' | 'mark' | 'gone' }
interface Stain { ax: number; y: number; r: number; seed: number; grow: number; say: string }
interface Bit { x: number; y: number; vx: number; vy: number; r: number; c: string; life: number; spin: number; box?: boolean }
export type Aim = 'rec' | 'glass'
const VINE: [number, number, boolean][] = [[-9, 36, false], [8, 30, false], [1, 46, false], [12, 48, false], [-12, 57, false], [6, 62, false], [-1, 26, true]]
/** Where on the wall each one opens: share of the width, height, size. */
const SPOTS: [number, number, number][] = [[0.79, 29, 9.5], [0.62, 21, 9], [0.92, 21, 9], [0.63, 43, 8], [0.91, 46, 8.5], [0.77, 11, 8]]
const TR = 5

export interface Stage {
  /** Centre of a tomato on the vine, in pixels. */
  where(k: number): [number, number]
  mark(): [number, number, number]
  nearest(px: number, py: number): number | null
  grab(k: number): void
  drag(px: number, py: number): void
  /** The claw takes what it holds to the mark. */
  seat(): Promise<void>
  toss(): Promise<void>
  cut(): Promise<void>
  talk(on: boolean): void
  /** 0 calm to 1 about to go. */
  nerve(v: number, s?: number): void
  fly(kmh: number, aim: Aim, label: string): Promise<void>
  lost(label: string): Promise<void>
  twitch(): Promise<void>
  burst(label: string): Promise<void>
  /** Stands the recorder up again, or brings the next one. */
  right(): Promise<void>
  wipe(): void
  reset(): void
  drop(): void
}

export function makeStage(cv: HTMLCanvasElement, box: HTMLElement, reduced: boolean, hit: (what: 'rec' | 'glass' | 'plop' | 'burst' | 'boom', kmh: number) => void, laid: () => void): Stage {
  const g = cv.getContext('2d')!
  const back = document.createElement('canvas')
  let u = 5
  let W = 180
  let dirty = true
  let live = 0
  let t = 0
  let dead = false
  let toms: Tom[] = []
  let stains: Stain[] = []
  let bits: Bit[] = []
  let shots = 0
  const mk = { x: 0, y: 0 }
  const rail = { x: 0.32, y: 16, shut: 0 }
  /** The tomato that is off the vine. */
  const o = { x: 0, y: 0, k: 1, sx: 1, sy: 1, rot: 0, lean: 0, nerve: 0, cut: 0, q: 0, on: false, green: false, aim: 'rec' as Aim, fan: 0 }
  const rec = { dx: 0, rot: 0, n: 1, gone: false, dirt: 0, spin: 0, talk: 0 }
  const cam = { z: 1, x: 0, y: 0, s: 0 }
  const wire = { a: 1 }
  const ring = { r: 0, a: 0, x: 0, y: 0 }
  const pane = { a: 0, grow: 0, seed: 1 }
  const poke = () => void (dirty = true)

  const px = () => W * 0.17
  const rx = () => W * 0.77
  const rk = () => Math.min(1, (W * 0.24) / 26)
  const mouth = () => ({ x: rx() - 8 * rk() + rec.dx, y: 72 - 9 * rk() })
  const goal = () => (o.aim === 'rec' ? mouth() : { x: W * 0.52, y: 30 })

  // ------------------------------------------------ what never moves
  const leaf = (c: G, x: number, y: number, l: number, a: number, col: string) => {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    line(c, '#4c7a36', 0.5, 0, 0, l, 0)
    for (let i = 0; i < 7; i++) {
      const at = i === 6 ? l : l * (0.28 + Math.floor(i / 2) * 0.24)
      const s = i === 6 ? 0 : i % 2 ? 1 : -1
      const m = l * (i === 6 ? 0.42 : 0.36)
      c.save()
      c.translate(at, 0)
      c.rotate(s * 0.95)
      c.fillStyle = col
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(m * 0.35, -m * 0.42, m * 0.55, -m * 0.2)
      c.quadraticCurveTo(m * 0.8, -m * 0.26, m, 0)
      c.quadraticCurveTo(m * 0.75, m * 0.3, m * 0.5, m * 0.2)
      c.quadraticCurveTo(m * 0.3, m * 0.4, 0, 0)
      c.fill()
      line(c, 'rgb(20 50 24 / 0.35)', 0.22, 0, 0, m * 0.85, 0)
      c.restore()
    }
    c.restore()
  }
  const room = () => {
    back.width = cv.width
    back.height = cv.height
    const c = back.getContext('2d')!
    c.setTransform(cv.width / W, 0, 0, cv.height / 100, 0, 0)
    // glass wool behind pale cloth, folded into wedges
    rect(c, '#d9ab45', 0, 0, W, 66)
    const s = 11
    for (let i = 0; i * s < W; i++)
      for (let j = 0; j < 6; j++) {
        const flip = (i + j) % 2
        for (let k = 0; k < 3; k++) {
          const a = k * (s / 3)
          const [x0, y0, w, h] = flip ? [i * s + a, j * s, s / 3, s] : [i * s, j * s + a, s, s / 3]
          const q = flip ? c.createLinearGradient(x0, 0, x0 + w, 0) : c.createLinearGradient(0, y0, 0, y0 + h)
          q.addColorStop(0, '#f3d27a')
          q.addColorStop(0.5, '#e2b652')
          q.addColorStop(1, '#a87a28')
          c.fillStyle = q
          c.fillRect(x0, y0, w + 0.05, h + 0.05)
        }
        c.strokeStyle = 'rgb(90 58 16 / 0.35)'
        c.lineWidth = 0.35
        c.strokeRect(i * s, j * s, s, s)
      }
    const lit = c.createRadialGradient(W * 0.55, 18, 6, W * 0.55, 30, W * 0.62)
    lit.addColorStop(0, 'rgb(255 246 206 / 0.4)')
    lit.addColorStop(0.55, 'rgb(255 236 180 / 0)')
    lit.addColorStop(1, 'rgb(60 34 6 / 0.42)')
    c.fillStyle = lit
    c.fillRect(0, 0, W, 66)
    // rubber floor
    const f = c.createLinearGradient(0, 66, 0, 100)
    f.addColorStop(0, '#2b4a3a')
    f.addColorStop(1, '#3f6a50')
    c.fillStyle = f
    c.fillRect(0, 66, W, 34)
    rect(c, 'rgb(12 26 18 / 0.5)', 0, 66, W, 1.2)
    for (let i = -8; i < 9; i++) line(c, 'rgb(14 32 22 / 0.3)', 0.3, W / 2 + i * W * 0.09, 66, W / 2 + i * W * 0.17, 100)
    for (const y of [70, 76, 85]) line(c, 'rgb(14 32 22 / 0.3)', 0.3, 0, y, W, y)
    // the rail
    rect(c, '#36403a', 0, 2.6, W, 2.4)
    rect(c, '#5d6b61', 0, 2.6, W, 0.7)
    // plant
    const x = px()
    oval(c, 'rgb(8 20 12 / 0.45)', x + 1, 94, 13, 2.6)
    line(c, '#b98d54', 0.9, x + 1, 80, x + 1, 15)
    c.strokeStyle = '#4c7a36'
    c.lineWidth = 1.3
    c.beginPath()
    c.moveTo(x, 82)
    c.bezierCurveTo(x - 5, 66, x + 7, 52, x, 38)
    c.bezierCurveTo(x - 4, 30, x + 3, 24, x + 1, 17)
    c.stroke()
    const L: [number, number, number, number][] = [[0, 20, 13, -2.6], [1, 19, 12, -0.5], [-1, 31, 16, 2.75], [2, 28, 15, -0.15], [-2, 40, 15, 3.5], [1, 42, 16, 0.35], [2, 54, 15, 2.8], [2, 56, 14, 0.2], [0, 68, 14, 3.3], [0, 68, 14, -0.2], [0, 17, 10, -1.6]]
    L.forEach(([dx, y, l, a], i) => leaf(c, x + dx, y, l * Math.min(1, px() / 24 + 0.12), a, ['#3f7d3a', '#2f6a35', '#559043'][i % 3]))
    for (const [dx, y] of VINE) line(c, '#4c7a36', 0.6, x + dx * 0.25, y - 9, x + dx, y - TR)
    c.fillStyle = '#b5552f'
    c.beginPath()
    c.moveTo(x - 10, 79)
    c.lineTo(x + 10, 79)
    c.lineTo(x + 7.6, 95)
    c.lineTo(x - 7.6, 95)
    c.fill()
    rect(c, '#cc6a3e', x - 11, 77.4, 22, 3.6, 0.6)
    oval(c, '#3a2618', x, 78, 9.6, 1)
    // stand
    const m = W * 0.44
    oval(c, 'rgb(8 20 12 / 0.45)', m + 1, 95, 11, 2.2)
    rect(c, '#c9c6b4', m - 2, 72, 4, 21)
    rect(c, '#99967f', m + 0.6, 72, 1.4, 21)
    rect(c, '#b6b3a0', m - 8, 92.4, 16, 2.6, 0.8)
    rect(c, '#e9e6d6', m - 10, 70.4, 20, 2.6, 0.7)
    line(c, '#c23620', 0.7, m - 6.4, 71.4, m + 6.4, 71.4)
    // table
    const k = rk()
    const r = rx()
    oval(c, 'rgb(8 20 12 / 0.4)', r + 4 * k, 95, 23 * k, 2.4)
    for (const d of [-15, 21.4]) rect(c, '#6b4a2c', r + d * k, 74, 1.8, 21)
    rect(c, '#8f6538', r - 17 * k, 72, 42 * k, 3, 0.4)
    rect(c, '#ab7d49', r - 17 * k, 72, 42 * k, 1, 0.4)
  }

  // ------------------------------------------------ what does
  const recorder = () => {
    if (rec.gone) return
    const k = rk()
    g.save()
    // it falls over its right corner
    g.translate(rx() + rec.dx + 13 * k, 72)
    g.rotate(rec.rot)
    g.scale(k, k)
    g.translate(-13, 0)
    rect(g, '#2c3431', -13, -19, 26, 19, 1.4)
    rect(g, '#3f4b46', -12.3, -18.4, 24.6, 17.4, 1)
    rect(g, '#efe6cc', -12.3, -4.6, 24.6, 3.6, 0.5)
    line(g, '#1f2624', 1.2, -6, -19, -5, -21.4, 5, -21.4, 6, -19)
    // speaker, on the side of the tomato
    oval(g, '#1a201e', -7.6, -11.4, 4.7)
    for (const q of [3.7, 2.5, 1.3]) {
      g.strokeStyle = '#6c7a72'
      g.lineWidth = 0.45
      g.beginPath()
      g.arc(-7.6, -11.4, q + rec.talk * 0.35 * Math.sin(t * 40 + q), 0, 7)
      g.stroke()
    }
    for (const [x, a] of [[1.6, 0], [8.6, 1]]) {
      oval(g, '#5a3520', x, -12.2, 3.4 - a * 0.7)
      oval(g, '#d6d2c0', x, -12.2, 1.7)
      for (let i = 0; i < 3; i++) oval(g, '#3f4b46', x + Math.cos(rec.spin + i * 2.1 + a) * 1, -12.2 + Math.sin(rec.spin + i * 2.1 + a) * 1, 0.36)
    }
    line(g, '#5a3520', 0.4, 0.4, -9, 3.4, -7.2, 7, -7.2, 9.6, -9.6)
    rect(g, '#99a39b', 3.6, -8.2, 3.2, 1.7, 0.3)
    for (let i = 0; i < 4; i++) rect(g, i === 1 ? '#c23620' : '#59635d', -1 + i * 3, -3.8, 2.2, 2, 0.3)
    g.fillStyle = '#4a3a22'
    g.font = "700 2.9px 'Archivo', sans-serif"
    g.textAlign = 'left'
    g.fillText(`Nº ${rec.n}`, -11.2, -1.8)
    for (let i = 0; i < rec.dirt * 7; i++) {
      const x = -12 + rnd(i + 3) * 20
      const y = -18 + rnd(i + 40) * 11
      const w = 0.6 + rnd(i + 70) * 1.5
      oval(g, i % 3 ? '#c23620' : '#e4512f', x, y, w, w * 0.85)
      if (i % 3 === 0) line(g, '#c23620', 0.5, x, y, x, y + 2 + rnd(i) * 4)
    }
    if (rec.talk > 0.02) {
      g.globalAlpha = rec.talk * 0.7
      for (let i = 0; i < 3; i++) {
        const q = (t * 1.6 + i / 3) % 1
        g.strokeStyle = `rgb(255 250 226 / ${1 - q})`
        g.lineWidth = 0.55
        g.beginPath()
        g.arc(-7.6, -11.4, 6 + q * 9, 2.5, 3.8)
        g.stroke()
      }
    }
    g.restore()
  }
  const claw = () => {
    const x = rail.x * W
    line(g, '#8b978e', 1, x, 4, x, rail.y - 3)
    line(g, '#c6cec6', 0.35, x - 0.2, 4, x - 0.2, rail.y - 3)
    rect(g, '#2c3431', x - 4, 1.6, 8, 4.4, 0.8)
    rect(g, '#4b5851', x - 2.6, rail.y - 4.4, 5.2, 2.6, 0.6)
    const w = mix(5.6, 4.5, rail.shut)
    for (const d of [-1, 1]) line(g, '#4b5851', 0.95, x + d * 2, rail.y - 2.2, x + d * w, rail.y + 0.6, x + d * (w - 0.2), rail.y + 4, x + d * mix(4.4, 2.8, rail.shut), rail.y + 7)
  }
  const spot = (q: number) => {
    const to = goal()
    return { x: mix(mk.x, to.x, q), y: mix(mk.y, to.y, q) - Math.sin(clamp(q) * Math.PI) * 3 }
  }
  const tomato = () => {
    if (!o.on) return
    const shake = reduced ? 0 : o.nerve * 0.34
    const x = o.x + Math.sin(t * 61) * shake
    const y = o.y + Math.sin(t * 47) * shake * 0.4
    const one = (ox: number, oy: number, piece: boolean, i = 0) => {
      const k = piece ? 0.8 : 1
      g.save()
      g.translate(x + ox, y + oy)
      if (o.q > 0.02 && o.q < 1 && o.aim === 'rec' && o.sx > 1.05) {
        // what it leaves behind
        const q = g.createLinearGradient(-26 * o.sx * o.q, 0, 0, 0)
        q.addColorStop(0, 'rgb(224 58 34 / 0)')
        q.addColorStop(1, 'rgb(224 58 34 / 0.5)')
        g.fillStyle = q
        g.beginPath()
        g.moveTo(0, -TR * 0.7 * k)
        g.lineTo(-24 * o.sx * o.q, 0)
        g.lineTo(0, TR * 0.7 * k)
        g.fill()
      }
      g.rotate(o.rot + (piece ? (i - 1.5) * 0.2 : 0))
      g.scale(o.sx * o.k, o.sy * o.k)
      if (piece) wedge(g, TR * 0.78)
      else {
        body(g, TR, o.green)
        crown(g, TR, o.lean)
      }
      g.restore()
    }
    if (o.cut) for (let i = 0; i < 4; i++) one((i - 1.5) * mix(1.4, 4.6, o.cut), 1.6 + o.fan * (i - 1.5) * 1.5, true, i)
    else one(0, 0, false)
  }
  const slicer = () => {
    const m = W * 0.44
    g.save()
    g.translate(m + 8.6, 70)
    g.rotate(wire.a * 1.15)
    line(g, '#8b978e', 1, 0, 0, -16.5, 0)
    for (let i = 0; i < 3; i++) line(g, '#dfe4da', 0.3, -5 - i * 3.6, 0, -5 - i * 3.6, 1.6)
    line(g, '#c23620', 1.5, -16.5, 0, -19, 0)
    g.restore()
  }
  const paint = () => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    const sh = cam.s ? [Math.sin(t * 90) * cam.s, Math.cos(t * 77) * cam.s * 0.7] : [0, 0]
    const d = cv.height / 100
    g.setTransform(d * cam.z, 0, 0, d * cam.z, -cam.x * (cam.z - 1) * d + sh[0] * d, -cam.y * (cam.z - 1) * d + sh[1] * d)
    g.drawImage(back, 0, 0, W, 100)
    for (const s of stains) {
      splat(g, s.ax * W, s.y, s.r, s.seed, s.grow)
      if (W * u > 620 && s.say && s.grow > 0.12) {
        g.save()
        g.globalAlpha = clamp((s.grow - 0.12) * 5)
        g.font = `italic 700 ${Math.max(3.4, 16 / u)}px 'Sofia Sans', sans-serif`
        g.textAlign = 'center'
        const w = g.measureText(s.say).width
        // a paper tag, under what it is about
        const lx = Math.min(s.ax * W, W - w / 2 - 3)
        const ly = s.y + Math.max(s.r, 6) * 0.95
        rect(g, '#fdf6e0', lx - w / 2 - 1.4, ly - 2.9, w + 2.8, 4.7, 0.3)
        g.fillStyle = '#3a2b16'
        g.fillText(s.say, lx, ly + 0.7)
        g.restore()
      }
    }
    for (const v of toms) {
      if (v.at !== 'vine') continue
      g.save()
      g.translate(px() + v.dx, v.y - TR)
      g.rotate(reduced ? 0 : Math.sin(t * 0.9 + v.k * 1.7) * 0.03)
      g.translate(0, TR)
      body(g, v.green ? TR * 0.8 : TR, v.green)
      crown(g, v.green ? TR * 0.8 : TR, 0)
      g.restore()
    }
    slicer()
    recorder()
    claw()
    if (o.aim === 'rec' || !o.q) tomato()
    if (ring.a > 0) {
      g.strokeStyle = `rgb(255 253 240 / ${ring.a})`
      g.lineWidth = 1.2
      g.beginPath()
      g.ellipse(ring.x, ring.y, ring.r * 0.4, ring.r, 0, 0, 7)
      g.stroke()
    }
    for (const b of bits) {
      g.save()
      g.globalAlpha = clamp(b.life * 2)
      g.translate(b.x, b.y)
      g.rotate(b.spin)
      if (b.box) rect(g, b.c, -b.r, -b.r * 0.6, b.r * 2, b.r * 1.2, 0.2)
      else oval(g, b.c, 0, 0, b.r)
      g.restore()
    }
    // on this side: the intercom, and the pane itself
    g.setTransform(d, 0, 0, d, 0, 0)
    if (o.aim === 'glass' && o.q) tomato()
    if (pane.a > 0) {
      g.save()
      g.globalAlpha = pane.a
      splat(g, W * 0.52, 30, Math.min(23, W * 0.15), pane.seed, pane.grow)
      g.restore()
    }
    const ix = W * 0.52
    rect(g, '#23402e', ix - 5.6, 24.8, 11.2, 10.4, 1.6)
    rect(g, '#dcd7c2', ix - 4.8, 25.6, 9.6, 8.8, 1.1)
    for (let i = 0; i < 9; i++) oval(g, '#2c3431', ix - 2.6 + (i % 3) * 2.6, 27.5 + Math.floor(i / 3) * 2.5, 0.62)
    g.fillStyle = 'rgb(255 255 255 / 0.07)'
    for (const [a, w] of [[0.08, 0.1], [0.21, 0.03]]) {
      g.beginPath()
      g.moveTo(W * a + 30, 0)
      g.lineTo(W * (a + w) + 30, 0)
      g.lineTo(W * (a + w) - 16, 100)
      g.lineTo(W * a - 16, 100)
      g.fill()
    }
  }

  let raf = 0
  let before = performance.now()
  let skipped = 0
  let seen = true
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    if (!seen || document.hidden) return
    t += dt
    if (rec.talk > 0.02) {
      rec.spin += dt * 3
      dirty = !reduced || dirty
    }
    if (bits.length) {
      for (const b of bits) {
        b.vy += 130 * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.spin += b.vx * dt * 0.1
        b.life -= dt
        if (b.y > 96) (b.y = 96), (b.vy *= -0.2), (b.vx *= 0.5)
      }
      bits = bits.filter((b) => b.life > 0)
      dirty = true
    }
    // leaves and fruit hardly move: a slower clock is enough for them
    if (!dirty && !live && !(o.nerve > 0) && (reduced || ++skipped < 4)) return
    skipped = 0
    dirty = false
    paint()
  }
  const size = () => {
    const w = box.clientWidth
    const h = box.clientHeight
    if (!w || !h) return
    const r = Math.min(devicePixelRatio || 1, 2)
    u = h / 100
    W = w / u
    cv.width = Math.round(w * r)
    cv.height = Math.round(h * r)
    mk.x = W * 0.44
    mk.y = 70.4 - TR * 0.93
    if (o.on && !o.q) (o.x = mk.x), (o.y = mk.y)
    room()
    laid()
    dirty = true
  }
  const ro = new ResizeObserver(size)
  ro.observe(box)
  const io = new IntersectionObserver((e) => (seen = e[e.length - 1].isIntersecting))
  io.observe(box)

  /** A tween that ends as a promise, and that a page being left cuts short. */
  const run = (what: object, to: gsap.TweenVars, d: number, ease = 'power2.inOut') =>
    new Promise<void>((ok) => {
      live++
      gsap.to(what, { ...to, duration: d, ease, onUpdate: () => (to.onUpdate?.(), poke()), onComplete: () => { live--; poke(); if (!dead) ok() } })
    })
  const wait = (s: number) => run({ v: 0 }, { v: 1 }, s, 'none')
  const place = (q: number) => {
    o.q = q
    const p = spot(q)
    o.x = p.x
    o.y = p.y
    if (o.aim === 'glass') o.k = 1 + q * 1.9
  }
  const go = async (from: number, to: number, d: number, ease = 'none') => {
    const s = { q: from }
    live++
    await new Promise<void>((ok) => gsap.to(s, { q: to, duration: d, ease, onUpdate: () => (place(s.q), poke()), onComplete: () => { live--; if (!dead) ok() } }))
  }
  const spray = (x: number, y: number, n: number, v: number, way = -1) => {
    if (reduced) return
    for (let i = 0; i < n; i++) bits.push({ x, y, vx: (way ? way * Math.random() * 0.9 + 0.2 : Math.random() * 2 - 1) * v, vy: -Math.random() * v * 0.9 + 10, r: 0.3 + Math.random() * 0.9, c: ['#e4512f', '#c23620', '#f9e09a', '#f27a4e'][i % 4], life: 0.7 + Math.random() * 0.7, spin: 0 })
  }
  const stain = (say: string, k: number, i = shots) => {
    const [ax, y, r] = SPOTS[i % SPOTS.length]
    const n = o.cut ? 4 : 1
    for (let j = 0; j < n; j++) {
      const s: Stain = { ax: ax + (n > 1 ? [-0.035, 0.03, -0.01, 0.045][j] : 0), y: y + (n > 1 ? [-5, -3, 5, 6][j] : 0), r: r * k * (n > 1 ? 0.52 : 1), seed: i * 7 + j + 3, grow: reduced ? 1 : 0.02, say: j === n - 1 ? say : '' }
      stains.push(s)
      if (!reduced) gsap.to(s, { grow: 1, duration: 6, ease: 'power2.out', onUpdate: poke })
    }
    shots++
  }
  const rock = () => void gsap.to(rec, { rot: 0, duration: 0.5, delay: 0.36, ease: 'bounce.out', onUpdate: poke })
  const gone = () => {
    Object.assign(o, { on: false, q: 0, k: 1, sx: 1, sy: 1, rot: 0, lean: 0, nerve: 0, cut: 0, fan: 0, aim: 'rec' })
    toms.forEach((v) => v.at !== 'vine' && (v.at = 'gone'))
    poke()
  }
  const fill = () => {
    toms = VINE.map(([dx, y, green], k) => ({ k, dx, y, green, at: 'vine' }))
  }
  fill()
  size()
  raf = requestAnimationFrame(tick)

  let held: Tom | null = null
  return {
    where: (k) => [(px() + toms[k].dx) * u, toms[k].y * u],
    mark: () => [mk.x * u, mk.y * u, u],
    nearest(x, y) {
      let k: number | null = null
      let d = Math.max(34, 9 * u)
      for (const v of toms) {
        const n = Math.hypot((px() + v.dx) * u - x, v.y * u - y)
        if (v.at === 'vine' && n < d) (d = n), (k = v.k)
      }
      return k
    },
    grab(k) {
      held = toms[k]
      held.at = 'held'
      gsap.killTweensOf(rail)
      Object.assign(o, { on: true, q: 0, green: held.green, k: held.green ? 0.8 : 1, x: px() + held.dx, y: held.y })
      rail.x = o.x / W
      rail.y = o.y
      rail.shut = 1
      poke()
    },
    drag(x, y) {
      if (!held) return
      o.x = clamp(x / u, 6, W - 6)
      o.y = clamp(y / u, 14, 65)
      rail.x = o.x / W
      rail.y = o.y
      poke()
    },
    async seat() {
      if (!held) return
      held.at = 'mark'
      held = null
      const s = { x: o.x, y: o.y }
      const both = () => ((o.x = s.x), (o.y = s.y), (rail.x = s.x / W), (rail.y = s.y), poke())
      const step = (to: gsap.TweenVars, d: number, e: string) => run(s, { ...to, onUpdate: both }, reduced ? 0.01 : d, e)
      if (Math.abs(s.x - mk.x) > 3) await step({ y: Math.min(s.y, 40) }, 0.28, 'power2.out')
      await step({ x: mk.x }, clamp(Math.abs(s.x - mk.x) / 90, 0.12, 0.6), 'power2.inOut')
      await step({ y: mk.y }, 0.32, 'power2.in')
      both()
      rail.shut = 0
      void run(rail, { y: 16 }, reduced ? 0.01 : 0.6)
      if (!reduced) {
        o.sy = 0.88
        o.sx = 1.08
        await run(o, { sx: 1, sy: 1 }, 0.3, 'back.out(3)')
      }
    },
    async toss() {
      rail.x = mk.x / W
      await run(rail, { y: o.y }, reduced ? 0.01 : 0.35)
      rail.shut = 1
      const s = { y: o.y }
      await run(s, { y: -14, onUpdate: () => ((o.y = rail.y = s.y), poke()) }, reduced ? 0.01 : 0.6, 'power2.in')
      gone()
      rail.shut = 0
      void run(rail, { y: 16 }, reduced ? 0.01 : 0.5)
    },
    async cut() {
      await run(wire, { a: 0.02 }, reduced ? 0.01 : 0.22, 'power3.in')
      o.cut = 0.01
      hit('plop', 0)
      await run(o, { cut: 1 }, reduced ? 0.01 : 0.3, 'back.out(2)')
      await run(wire, { a: 1 }, reduced ? 0.01 : 0.5)
    },
    talk(on) {
      gsap.to(rec, { talk: on ? 1 : 0, duration: 0.2, onUpdate: poke })
    },
    nerve(v, s = 0.6) {
      gsap.to(o, { nerve: v, lean: v, duration: reduced ? 0 : s, overwrite: 'auto', onUpdate: poke, onComplete: poke })
    },
    async fly(kmh, aim, label) {
      gsap.killTweensOf(o)
      o.aim = aim
      const f = clamp((kmh - 160) / 520)
      if (reduced) {
        await wait(0.5)
        place(0.5)
        await wait(0.7)
      } else {
        o.nerve = 0
        await run(o, { sx: 0.86, sy: 1.12, x: mk.x - (aim === 'rec' ? 1.6 : 0) }, 0.13, 'power2.out')
        const mid = spot(0.4)
        cam.x = mid.x
        cam.y = mid.y
        if (aim === 'rec') void run(cam, { z: 1.16 }, 0.4, 'power2.out')
        gsap.to(o, { sx: aim === 'rec' ? 1.3 : 1, sy: aim === 'rec' ? 0.78 : 1, rot: 0.25, fan: 1, duration: 0.25 })
        await go(0, 0.3, mix(0.8, 0.34, f), 'power1.out')
        if (kmh > 1235) {
          Object.assign(ring, { x: o.x, y: o.y, r: 3, a: 0.9 })
          void run(ring, { r: 46, a: 0 }, 0.7, 'power2.out')
          hit('boom', kmh)
        }
        await go(0.3, 1, mix(0.1, 0.05, f))
      }
      if (aim === 'glass') {
        gone()
        shots++
        Object.assign(pane, { a: 1, grow: reduced ? 1 : 0, seed: shots + 40 })
        hit('glass', kmh)
        await run(pane, { grow: 1 }, reduced ? 0.01 : 2.4, 'power2.out')
        return
      }
      const at = mouth()
      stain(label, 0.85 + f * 0.35)
      gone()
      hit('rec', kmh)
      spray(at.x, at.y, 26 + f * 30, 50 + f * 60)
      rec.dirt++
      if (kmh >= 600) {
        rec.gone = true
        if (!reduced) for (let i = 0; i < 16; i++) bits.push({ x: rx() + (rnd(i) - 0.5) * 20, y: 62 + rnd(i + 9) * 8, vx: 20 + rnd(i + 20) * 90, vy: -20 - rnd(i + 30) * 80, r: 0.8 + rnd(i + 40) * 1.7, c: ['#2c3431', '#efe6cc', '#5a3520', '#59635d'][i % 4], life: 1.6, spin: i, box: true })
      } else void run(rec, { dx: kmh > 230 ? -8 * rk() : 1 + f * 4, rot: kmh > 230 ? Math.PI / 2 : 0.1 + f }, reduced ? 0.01 : 0.34, kmh > 230 ? 'bounce.out' : 'power3.out')
      if (!reduced) {
        // not hard enough to knock it over: it rocks back onto its feet
        if (kmh <= 230) rock()
        cam.s = 0.35 + f * 0.6
        void run(cam, { s: 0 }, 0.4, 'power2.out')
        await run(cam, { z: 1 }, 0.6)
      }
      await wait(0.5)
    },
    async lost(label) {
      gsap.killTweensOf(o)
      o.nerve = 0
      if (reduced) {
        for (const q of [0.55, 0.3, 0.8]) {
          place(q)
          await wait(0.8)
        }
      } else {
        const look = (rot: number, d = 0.3) => run(o, { rot }, d)
        void run(o, { sx: 1.2, sy: 0.85 }, 0.1)
        await go(0, 0.42, 0.13)
        void run(o, { sx: 1, sy: 1 }, 0.25, 'back.out(3)')
        await go(0.42, 0.47, 0.5, 'power2.out')
        await look(-0.5)
        await look(0.35, 0.4)
        await go(0.47, 0.68, 0.09)
        await go(0.68, 0.7, 0.45, 'power2.out')
        // second thoughts
        await look(-0.9, 0.35)
        await go(0.7, 0.36, 0.7, 'power2.inOut')
        await wait(0.45)
        await look(0.2, 0.25)
        await go(0.36, 0.8, 0.1)
        await wait(0.3)
      }
      await go(0.8, 1, reduced ? 0.01 : 0.4, 'power1.in')
      stain(label, 0.55)
      gone()
      rec.dirt += 0.6
      hit('plop', 0)
      spray(mouth().x, mouth().y, 10, 24)
      await wait(0.5)
    },
    async twitch() {
      gsap.killTweensOf(o)
      o.nerve = 0
      if (!reduced) {
        for (const r of [0.2, -0.16, 0.12, -0.06, 0]) await run(o, { rot: r, lean: Math.abs(r) * 4 }, 0.09, 'sine.inOut')
      } else await wait(0.4)
      o.lean = o.rot = 0
      poke()
    },
    async burst(label) {
      gsap.killTweensOf(o)
      o.nerve = 0
      if (!reduced) for (let i = 0; i < 7; i++) await run(o, i % 2 ? { sx: 1 + i * 0.03, sy: 1 + i * 0.03, rot: 0.08 } : { sx: 1.12 + i * 0.05, sy: 0.96 + i * 0.05, rot: -0.08 }, 0.12, 'sine.inOut')
      const { x, y } = o
      shots++
      const s: Stain = { ax: x / W, y: 50, r: 12.5, seed: 77, grow: reduced ? 1 : 0.02, say: label }
      stains.push(s)
      if (!reduced) gsap.to(s, { grow: 0.8, duration: 6, ease: 'power2.out', onUpdate: poke })
      gone()
      rec.dirt += 1.4
      hit('burst', 0)
      spray(x, y, 70, 80, 0)
      await wait(0.9)
    },
    async right() {
      if (rec.gone) {
        Object.assign(rec, { gone: false, rot: 0, dirt: 0, n: rec.n + 1, dx: W * 0.4 })
        return run(rec, { dx: 0 }, reduced ? 0.01 : 0.7, 'power3.out')
      }
      if (rec.rot || rec.dx) await run(rec, { dx: 0, rot: 0 }, reduced ? 0.01 : 0.45)
    },
    wipe: () => void run(pane, { a: 0 }, reduced ? 0.01 : 1.4),
    reset() {
      fill()
      gone()
      stains = []
      shots = 0
      pane.a = 0
      Object.assign(rec, { dx: 0, rot: 0, n: 1, gone: false, dirt: 0 })
      size()
    },
    drop() {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      gsap.killTweensOf([o, rec, rail, cam, wire, ring, pane, ...stains])
    },
  }
}
