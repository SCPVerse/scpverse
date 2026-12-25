// The swarm of SCP-408 in one canvas: a few hundred butterflies that carry a piece of a picture on their wings, let it go,
// fly, write a word at a time and drink. Lengths are corridor units, y goes up from the line where the wall meets the floor.
import { canvas, dots, zebra } from './event-408-art'

type G = CanvasRenderingContext2D
/** Where the canvas stands in the corridor. `v` pixels for one unit; the left edge is at `ox`, the floor line at `gy`. */
export interface View { v: number; ox: number; w: number; h: number; gy: number; dpr: number; /** What the screen shows, in units. */ a: number; z: number }
/** free: round and round over the feeder; dot: a letter; perch: drinks; out: goes away; hide: sits down and is the wall again. */
type Mode = 'free' | 'dot' | 'perch' | 'out' | 'hide' | 'join'
export interface Fly {
  x: number; y: number; vx: number; vy: number; tx: number; ty: number
  mode: Mode; t: number; wait: number; life: number
  size: number; to: number; ang: number; ph: number; rate: number; seed: number; alpha: number
  /** The piece of the picture it was, and how much of it still shows. */
  skin: HTMLCanvasElement | null; sk: number; flip: number
  /** Joins something that walks. */ goal?: () => [number, number] | null
  /** Carries a sachet of sugar. */ load?: boolean
}
const TAU = Math.PI * 2
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

export class Swarm {
  flies: Fly[] = []
  private big!: HTMLCanvasElement
  private small!: HTMLCanvasElement
  private k = 0
  time = 0
  /** Where the ones with nothing to do go round. */
  mid: [number, number] = [0, 300]
  /** How wide that ring is, and how flat. */
  ring: [number, number] = [180, 0.42]
  constructor(readonly calm: boolean, public cap: number) {}
  sprites(v: View) {
    const k = v.v * v.dpr
    if (Math.abs(k - this.k) < 0.02) return
    this.k = k
    this.big = zebra(clamp(26 * k, 40, 110))
    this.small = zebra(clamp(18 * k, 20, 70), true)
  }
  add(x: number, y: number, o: Partial<Fly> = {}): Fly | null {
    if (this.flies.length >= this.cap) return null
    const seed = Math.random()
    const f: Fly = { x, y, vx: 0, vy: 0, tx: x, ty: y, mode: 'free', t: 0, wait: 0, life: 0, size: 22, to: 22, ang: (seed - 0.5) * 0.8, ph: seed * TAU, rate: 0.85 + Math.random() * 0.4, seed, alpha: this.calm ? 0 : 1, skin: null, sk: 0, flip: 1, ...o }
    this.flies.push(f)
    return f
  }
  set(f: Fly, mode: Mode, tx = f.tx, ty = f.ty, to = 22) { f.mode = mode; f.t = 0; f.tx = tx; f.ty = ty; f.to = to; f.goal = undefined }
  /** Writes a word: whoever is close enough takes a place in it; the others keep flying round. `d`: from dot to dot. */
  write(word: string, x: number, y: number, d: number) {
    const spots = dots(word).map(([i, j]) => [x + i * d, y + j * d] as const).sort((a, b) => a[0] - b[0])
    while (this.flies.length < Math.min(this.cap, spots.length)) this.add(x + (Math.random() - 0.5) * 60 * d, y + 60 + Math.random() * 80)
    const free = this.flies.filter((f) => f.mode !== 'perch' && f.mode !== 'out' && !f.load)
    // the ones that do not fit in this word come back for the next
    free.sort((a, b) => a.seed - b.seed)
    const mine = free.slice(0, spots.length).sort((a, b) => a.x - b.x)
    mine.forEach((f, i) => { this.set(f, 'dot', spots[i][0], spots[i][1], d * 1.5); f.wait = this.calm ? 0 : f.seed * 0.35 })
    free.slice(spots.length).forEach((f) => f.mode !== 'free' && this.set(f, 'free'))
  }
  /** The letters come apart. */
  scatter() { this.flies.forEach((f) => { if (f.mode === 'dot') { this.set(f, 'free'); f.vx = (f.seed - 0.5) * 130; f.vy = 20 + f.seed * 60 } }) }
  /** Off they go, over the edge of what can be seen. */
  leave(v: View, keep: (f: Fly) => boolean = () => false) {
    this.flies.forEach((f) => { if (f.mode === 'perch' || keep(f)) return; const left = f.seed < 0.5; this.set(f, 'out', left ? v.a - 90 - f.seed * 120 : v.z + 30 + f.seed * 120, 250 + ((f.seed * 7) % 1) * 190); f.wait = this.calm ? 0 : ((f.seed * 13) % 1) * 0.9 })
  }
  get busy() { return this.flies.reduce((n, f) => n + (f.mode === 'perch' || f.alpha < 0.1 ? 0 : 1), 0) }

  step(dt: number, v: View) {
    this.time += dt
    const T = this.time
    this.flies = this.flies.filter((f) => {
      f.t += dt
      f.sk = Math.max(0, f.sk - (f.wait > 0 ? 0 : dt * 2.1))
      f.size += (f.to - f.size) * Math.min(1, dt * 5)
      if (f.life && f.t > f.life && f.mode !== 'hide') { f.mode = 'hide'; f.t = 0 }
      if (f.goal) { const g = f.goal(); if (!g) { f.goal = undefined; f.mode = 'hide'; f.t = 0 } else [f.tx, f.ty] = g }
      if (this.calm) {
        // no flight: it goes out here and comes in there
        const far = Math.hypot(f.tx - f.x, f.ty - f.y) > 2
        const gone = f.mode === 'hide' || f.mode === 'out' || f.mode === 'free'
        f.alpha = clamp(f.alpha + (far || gone ? -dt * 2.6 : dt * 2), 0, 1)
        if (!f.alpha && !gone) { f.x = f.tx; f.y = f.ty; f.size = f.to }
        f.ang += (0 - f.ang) * Math.min(1, dt * 4)
        return f.alpha > 0 || !(f.mode === 'hide' || f.mode === 'out')
      }
      if (f.wait > 0) { f.wait -= dt; return true }
      if (f.mode === 'hide') { f.alpha -= dt * 1.6; f.vx *= 0.9; f.vy *= 0.9; f.x += f.vx * dt; f.y += f.vy * dt; return f.alpha > 0 }
      let [tx, ty, pull, drag] = [f.tx, f.ty, 13, 5.6]
      if (f.mode === 'free') {
        // each one has its own ring, and the rings lean
        const a = T * (0.5 + f.seed * 0.5) * (f.seed > 0.5 ? 1 : -1) + f.seed * 40
        const r = this.ring[0] * (0.4 + ((f.seed * 17) % 1) * 0.6)
        tx = this.mid[0] + Math.cos(a) * r
        ty = this.mid[1] + Math.sin(a) * r * this.ring[1] + Math.sin(T * 1.7 + f.seed * 30) * 10
        pull = 4; drag = 2.6
      } else if (f.mode === 'out') { pull = 2.2; drag = 2 }
      const dx = tx - f.x, dy = ty - f.y
      const d = Math.hypot(dx, dy)
      const near = f.mode === 'dot' || f.mode === 'perch' || f.mode === 'join' ? clamp(d / 40, 0, 1) : 1
      // a butterfly never flies straight
      const w = near * 190
      f.vx += (dx * pull - f.vx * drag + Math.sin(T * 5.3 * f.rate + f.seed * 50) * w) * dt
      f.vy += (dy * pull - f.vy * drag + Math.cos(T * 6.1 * f.rate + f.seed * 90) * w) * dt
      const sp = Math.hypot(f.vx, f.vy)
      const most = f.mode === 'join' ? 620 : 430
      if (sp > most) { f.vx *= most / sp; f.vy *= most / sp }
      f.x += f.vx * dt
      f.y += f.vy * dt
      const want = sp > 26 ? Math.atan2(f.vx, f.vy) * 0.8 : f.mode === 'perch' ? (f.seed - 0.5) * 1.5 : (f.seed - 0.5) * 0.35
      let da = want - f.ang
      da -= Math.round(da / TAU) * TAU
      f.ang += da * Math.min(1, dt * 6)
      f.ph += dt * TAU * f.rate * (sp > 26 ? 2.5 : f.mode === 'perch' ? 0.28 : 0.5)
      return !(f.mode === 'out' && (f.x < v.a - 40 || f.x > v.z + 40 || f.t > 7))
    })
  }
  /** One that sits still opens its wings for a moment. */
  peep(g: G, x: number, y: number, k: number, unit: number, size = 17) {
    if (k < 0.06) return
    const q = (size * unit) / this.big.width
    g.setTransform(q * k, 0, 0, q, x, y)
    g.drawImage(this.big, -this.big.width / 2, -this.big.height * 0.52)
    g.setTransform(1, 0, 0, 1, 0, 0)
  }
  draw(g: G, v: View) {
    const k = v.v * v.dpr
    const [ox, gy] = [v.ox * v.dpr, v.gy * v.dpr]
    for (const f of this.flies) {
      if (f.x < v.a - 30 || f.x > v.z + 30) continue
      const fast = Math.abs(f.vx) + Math.abs(f.vy) > 30
      // open and shut; sitting, mostly open
      const open = this.calm || f.wait > 0 ? 0.94 : fast ? 0.56 + 0.42 * Math.cos(f.ph) : 0.78 + 0.2 * Math.cos(f.ph)
      const c = Math.cos(f.ang), s = Math.sin(f.ang)
      const X = f.x * k - ox, Y = gy - f.y * k
      if (f.load) { g.globalAlpha = f.alpha; g.setTransform(k, 0, 0, k, X, Y); g.fillStyle = '#fffdf6'; g.fillRect(-4, 4, 8, 5); g.fillStyle = '#e8879a'; g.fillRect(-4, 4, 2.2, 5) }
      if (f.sk < 1) {
        const pic = f.mode === 'dot' ? this.small : this.big
        const q = (f.size * k) / pic.width
        g.globalAlpha = f.alpha * (1 - f.sk)
        g.setTransform(c * q * open, s * q * open, -s * q, c * q, X, Y)
        g.drawImage(pic, -pic.width / 2, -pic.height * 0.52)
      }
      if (f.skin && f.sk > 0) {
        g.globalAlpha = f.alpha * f.sk
        const e = f.wait > 0 ? 1 : open
        const [c1, s1] = f.wait > 0 ? [1, 0] : [c, s]
        g.setTransform(c1 * e * f.flip, s1 * e * f.flip, -s1, c1, X, Y)
        g.drawImage(f.skin, -f.skin.width / 2, -f.skin.height * 0.52)
      }
    }
    g.globalAlpha = 1
    g.setTransform(1, 0, 0, 1, 0, 0)
  }
}
/** Bottom layer: a blank canvas the size of the screen that goes along with the corridor. */
export function sheet(world: HTMLElement): { el: HTMLCanvasElement; g: G } {
  const [el, g] = canvas(1, 1)
  el.className = 'e4-cv'
  el.setAttribute('aria-hidden', 'true')
  world.append(el)
  return { el, g }
}
