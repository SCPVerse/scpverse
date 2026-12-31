// SCP-871: the days nobody eats it. Each cake that is left makes one more every 24 hours; the camera only steps back.
import { rnd } from '../../views/tapes/kit'
import { COAT, SPONGE, tone } from './bake'

/** 0 to 15 are days; the last stop is the 80 of the file. */
export const STOPS = 16
export const dayOf = (i: number) => (i >= STOPS ? 80 : i)
const S = 96
function stamp(i: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  const disc = (x: number, y: number, r: number, f: string) => ((g.fillStyle = f), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill())
  const m = S / 2
  disc(m + 3, m + 5, 40, 'rgb(40 20 10 / 0.35)')
  disc(m, m, 42, '#c9cdce')
  disc(m, m, 34, tone(COAT[i % 5], -0.16))
  disc(m - 1, m - 2, 32, COAT[i % 5])
  const col = ['#b3182b', '#d3202c', '#37406f', '#ee7f0c', '#4a2215', '#f3b41f', '#b3182b'][i]
  for (let k = 0; k < 8; k++) disc(m - 1 + Math.cos(k * 0.785) * 24, m - 2 + Math.sin(k * 0.785) * 24, 5.6, col)
  if (i % 3 === 1) disc(m - 1, m - 2, 9, SPONGE[(i + 1) % 5])
  return c
}
export interface Sum { to(i: number): void; size(): void }
export function makeSum(cv: HTMLCanvasElement, reduced: boolean, later: (ms: number, fn: () => void) => void): Sum {
  const g = cv.getContext('2d')!
  let W = 1
  let H = 1
  let now = 0
  let goal = 0
  let going = false
  let cakes: HTMLCanvasElement[] | null = null
  let flat: string[] = []
  /** `k` may lie between two days: the table shrinks smoothly while the new ones come in. */
  const draw = (k: number) => {
    cakes ??= [0, 1, 2, 3, 4, 5, 6].map(stamp)
    flat = flat.length ? flat : [0, 1, 2, 3, 4, 5, 6].map((i) => COAT[i % 5])
    g.fillStyle = '#a97a4d'
    g.fillRect(0, 0, W, H)
    const d = Math.min(15, k)
    const n = Math.round(2 ** d)
    // room for 2^d of them in this shape
    const cols = Math.max(1, Math.ceil(Math.sqrt((n * W) / H)))
    const step = Math.min(H * 0.86, W / Math.max(1, Math.sqrt((2 ** d * W) / H)))
    const rows = Math.ceil(n / cols)
    const x0 = W / 2 - (Math.min(cols, n) * step) / 2
    const y0 = H / 2 - (rows * step) / 2
    if (step > 46) {
      g.strokeStyle = 'rgb(70 36 14 / 0.25)'
      g.lineWidth = 2
      for (let y = (H / 2) % 74; y < H; y += 74) g.beginPath(), g.moveTo(0, y), g.lineTo(W, y), g.stroke()
    }
    for (let i = 0; i < n; i++) {
      const X = x0 + (i % cols) * step
      const y = y0 + Math.floor(i / cols) * step
      if (X > W || y > H || X < -step || y < -step) continue
      const q = i === 0 ? 0 : Math.floor(rnd(i) * 7)
      if (step > 7) g.drawImage(cakes[q], X, y, step, step)
      else (g.fillStyle = flat[q]), g.fillRect(X, y, step * 0.86, step * 0.86)
    }
    if (k > 15) {
      // the last stop: a planet with no room left on it
      const e = Math.min(1, k - 15)
      g.fillStyle = `rgb(18 14 20 / ${e})`
      g.fillRect(0, 0, W, H)
      const r = H * (0.9 - 0.48 * e)
      g.save()
      g.globalAlpha = e
      g.beginPath()
      g.arc(W / 2, H / 2, r, 0, 7)
      g.clip()
      g.fillStyle = '#e8cfa8'
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 2600; i++) {
        // points spread evenly over a ball, seen from outside
        const z = 1 - (i + 0.5) / 2600
        const q = Math.sqrt(1 - z * z)
        const a = i * 2.39996
        g.fillStyle = tone(flat[Math.floor(rnd(i) * 7)], -(1 - z) * 0.45)
        g.beginPath()
        g.arc(W / 2 + Math.cos(a) * q * r, H / 2 + Math.sin(a) * q * r, Math.max(1, r * 0.021 * (0.35 + z * 0.65)), 0, 7)
        g.fill()
      }
      const s = g.createRadialGradient(W / 2 - r * 0.4, H / 2 - r * 0.45, r * 0.2, W / 2, H / 2, r)
      s.addColorStop(0, 'rgb(255 246 226 / 0.25)')
      s.addColorStop(0.6, 'rgb(40 16 20 / 0.05)')
      s.addColorStop(1, 'rgb(20 8 20 / 0.7)')
      g.fillStyle = s
      g.fillRect(0, 0, W, H)
      g.restore()
    }
  }
  const run = () => {
    const gap = goal - now
    if (Math.abs(gap) < 0.01 || reduced) {
      now = goal
      going = false
      return draw(now)
    }
    now += gap * 0.2
    draw(now)
    later(33, run)
  }
  return {
    to(i) {
      goal = i
      if (!going) (going = true), run()
    },
    size() {
      const r = Math.min(devicePixelRatio || 1, 2)
      W = cv.clientWidth
      H = cv.clientHeight
      if (!W || !H) return
      cv.width = W * r
      cv.height = H * r
      g.setTransform(r, 0, 0, r, 0, 0)
      draw(now)
    },
  }
}
