// SCP-3740, the place: a concrete cell that the maintenance crew dressed up as a castle, and one wind for everything in
// it. Torches, cloth, paper, fur, his hair: all of them read the same number, `wind`. What is loose flies to one corner
// and stays there. One canvas, one loop, no timers.
import { clamp, disc, helmet, INK, mix, rosette, shape } from './scp3740-ashur'
type G = CanvasRenderingContext2D
const line = (g: G, c: string, w: number, f: () => void) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  f()
  g.stroke()
}
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}

export interface Plan {
  W: number; H: number; tall: boolean
  /** Ashur: his head, and pixels per unit. */
  ax: number; ay: number; u: number
  /** The far edge of the table. */
  ty: number
  /** Where the loose things end up. */
  pile: [number, number]
}
/** Where everything is. `game` leaves room for the board, `aside` for a second god. */
export function plan(W: number, H: number, game: boolean, boardTop: number): Plan {
  const tall = W < 760 || W < H * 0.9
  let u: number, ty: number
  if (game) {
    ty = boardTop - (tall ? 10 : 6)
    u = Math.min((ty - (tall ? 58 : 66)) / 452, tall ? W / 500 : 1)
  } else {
    ty = Math.round(H * (tall ? 0.665 : 0.7))
    u = Math.min((ty - 66) / 560, tall ? W / 500 : 1.2)
  }
  const drop = game ? 296 : 400
  return { W, H, tall, ax: W / 2, ay: ty - drop * u, u, ty, pile: tall ? [46, ty + 4] : [Math.max(120, W * 0.13), H - 74] }
}

type Kind = 'paper' | 'feather' | 'cup' | 'cushion' | 'helmet' | 'scroll' | 'fig'
interface Loose { k: Kind; x: number; y: number; r: number; s: number; home: [number, number]; to: [number, number]; from: [number, number]; at: number; wait: number; dur: number; spin: number; gone: boolean; hop: number }
/** A place on the wall the visitor can touch, in pixels. */
export interface Spot { k: string; x: number; y: number; w: number; h: number }

export class Hall {
  /** −1…1 and a bit more: the only wind there is. */
  wind = 0
  private push = 0
  private dir = 1
  /** How bright: the strip light of the Site, the torches, and how much mourning cloth hangs. */
  strip = 1
  stripTo = 1
  fire = 1
  fireTo = 1
  grief = 0
  griefTo = 0
  rain = 0
  lift = 0
  liftTo = 0
  lamp = 0
  lampTo = 0
  throne = 0
  throneTo = 0
  walk = 0
  private flare = [0, 0]
  private things: Loose[] = []
  private back = document.createElement('canvas')
  private key = ''
  constructor(public calm: boolean) {}

  gust(k = 1, dir = -1) {
    this.push = Math.min(1.7, this.push + k)
    this.dir = dir
    if (k > 0.75) this.sweep()
  }
  /** Everything that is not nailed down goes to the corner. */
  private sweep() {
    let i = 0
    for (const o of this.things) {
      if (o.k === 'helmet' && !o.gone) continue
      if (o.gone) {
        o.hop = 1
        continue
      }
      this.throw(o, i++)
    }
  }
  private throw(o: Loose, i: number) {
    o.gone = true
    o.from = [o.x, o.y]
    o.at = this.calm ? 9 : 0
    o.wait = (i % 5) * 0.09
    o.dur = 1.15 + rnd(i + 3) * 0.6
    o.spin = (rnd(i) - 0.5) * 16
  }
  /** The guard loses his helmet at x, y. */
  loseHelmet(x: number, y: number, s: number) {
    const o = this.things.find((q) => q.k === 'helmet')
    if (!o || o.gone) return
    o.x = x
    o.y = y
    o.s = s
    this.throw(o, 2)
  }
  flareTorch(i: number) { this.flare[i] = 1 }

  lay(p: Plan, blown: boolean) {
    const kinds: [Kind, number, number][] = p.tall
      ? [['paper', 0.12, -0.02], ['paper', 0.86, -0.02], ['feather', 0.24, 0], ['cup', 0.06, 0], ['scroll', 0.93, 0], ['helmet', 1.2, -0.1]]
      : [['paper', 0.24, 0.01], ['paper', 0.28, 0.05], ['paper', 0.7, 0.03], ['feather', 0.2, 0.05], ['feather', 0.76, 0.02], ['cup', 0.17, 0.02], ['cushion', 0.09, 0.03], ['scroll', 0.8, 0.05], ['fig', 0.225, 0.02], ['fig', 0.215, 0.035], ['helmet', 1.2, -0.1], ['paper', 0.83, 0.02]]
    this.things = kinds.map(([k, x, y], i) => {
      const home: [number, number] = [x * p.W, p.ty + y * p.H + (p.tall ? 6 : 14)]
      const to: [number, number] = [p.pile[0] + (rnd(i) - 0.5) * (p.tall ? 74 : 190), p.pile[1] + (rnd(i + 20) - 0.3) * (p.tall ? 14 : 46)]
      return { k, home, to, from: home, x: blown ? to[0] : home[0], y: blown ? to[1] : home[1], r: (rnd(i + 7) - 0.5) * (blown ? 3 : 0.9), s: p.tall ? 0.62 : 1, at: 9, wait: 0, dur: 1, spin: 0, gone: blown && k !== 'helmet', hop: 0 }
    })
  }
  /** The view changed: things keep their state and take their new places. */
  move(p: Plan) {
    const old = this.things
    this.lay(p, false)
    old.forEach((o, i) => {
      const n = this.things[i]
      if (n && n.k === o.k && o.gone) Object.assign(n, { gone: true, x: n.to[0], y: n.to[1], r: o.r })
    })
  }

  step(dt: number) {
    const near = (a: number, b: number, k: number) => a + (b - a) * (this.calm ? 1 : 1 - Math.exp(-dt * k))
    this.push = Math.max(0, this.push - dt * (0.35 + this.push * 0.55))
    this.wind = this.calm ? 0 : near(this.wind, this.push * this.dir, 5)
    this.strip = near(this.strip, this.stripTo, 4)
    this.fire = near(this.fire, this.fireTo, 1.6)
    this.grief = near(this.grief, this.griefTo, 1.7)
    this.lift = near(this.lift, this.liftTo, 5)
    this.lamp = near(this.lamp, this.lampTo, 7)
    this.throne = near(this.throne, this.throneTo, 2.4)
    this.rain = Math.max(0, this.rain - dt)
    this.flare = this.flare.map((f) => Math.max(0, f - dt * 0.7))
    for (const o of this.things) {
      if (o.hop > 0) o.hop = Math.max(0, o.hop - dt * 1.6)
      if (o.at >= 1) continue
      if ((o.wait -= dt) > 0) continue
      o.at = Math.min(1, o.at + dt / o.dur)
      const k = o.at
      const e = k * k * (3 - 2 * k)
      const loop = Math.sin(k * Math.PI)
      o.x = mix(o.from[0], o.to[0], e) + Math.sin(k * 7 + o.spin) * 70 * o.s * loop
      o.y = mix(o.from[1], o.to[1], e) - loop * (240 + o.spin * 9) * o.s + Math.cos(k * 8) * 30 * loop
      o.r += o.spin * dt * loop
    }
  }
  snap() { this.step(this.calm ? 1 : 0.001); this.strip = this.stripTo; this.fire = this.fireTo; this.grief = this.griefTo }

  // ------------------------------------------------ what can be touched on the wall
  spots(p: Plan): Spot[] {
    const { W, ty, tall } = p
    if (tall) {
      const y = Math.max(76, ty * 0.3)
      return [
        { k: 'torch0', x: 2, y: y - 10, w: 48, h: 92 },
        { k: 'torch1', x: W - 50, y: y - 10, w: 48, h: 92 },
      ]
    }
    const c = this.cols(p)
    return [
      { k: 'ulmar', ...c.art[0] }, { k: 'eleanora', ...c.art[1] }, { k: 'maltheus', ...c.art[2] },
      { k: 'torch0', x: c.torch[0] - 28, y: c.ty0 - 66, w: 56, h: 150 }, { k: 'torch1', x: c.torch[1] - 28, y: c.ty0 - 66, w: 56, h: 150 },
      { k: 'idol', ...c.cloth },
    ]
  }
  /** The columns of the wide hall. */
  private cols(p: Plan) {
    const { W, ty } = p
    const top = Math.max(92, ty * 0.2)
    const w = Math.min(132, W * 0.088, (ty - top - 86) / 2.64)
    const h = w * 1.32
    const x0 = W * 0.032
    return {
      art: [0, 1, 2].map((i) => ({ x: x0 + (i % 2) * (w + 18), y: top + (i > 1 ? h + 18 : 0), w, h })),
      torch: [W / 2 - W * 0.21, W / 2 + W * 0.21], ty0: ty * 0.42,
      cloth: { x: W * 0.772, y: top - 6, w: Math.min(138, W * 0.092), h: ty * 0.56 },
      sw: [W * 0.746, ty * 0.5],
    }
  }
  /** Where the light switch is: a real one, for a real button. */
  sw(p: Plan): [number, number] {
    if (p.tall) return [p.W - 26, Math.max(76, p.ty * 0.3) + 122]
    const c = this.cols(p)
    return [c.sw[0], c.sw[1]]
  }

  // ------------------------------------------------ the still part, painted once
  private paint(p: Plan, dpr: number) {
    const { W, ty, tall } = p
    const key = [W, p.H, Math.round(ty), dpr].join()
    if (key === this.key) return
    this.key = key
    this.back.width = Math.ceil(W * dpr)
    this.back.height = Math.ceil((ty + 30) * dpr)
    const g = this.back.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const top = tall ? 56 : 64
    // glazed bricks
    g.fillStyle = '#1b469f'
    g.fillRect(0, 0, W, ty + 30)
    const bw = tall ? 34 : 54
    const bh = tall ? 15 : 24
    for (let r = 0; top + r * bh < ty + 30; r++) for (let i = -1; i < W / bw + 1; i++) {
      const n = rnd(r * 71 + i)
      g.fillStyle = n > 0.86 ? '#2f6bd0' : n > 0.6 ? '#2459bb' : n > 0.2 ? '#1f4fae' : '#1a4498'
      g.fillRect(i * bw + (r % 2) * bw * 0.5 + 1, top + r * bh + 1, bw - 2, bh - 2)
      if (n > 0.9) {
        g.fillStyle = 'rgb(190 220 255 / 0.28)'
        g.fillRect(i * bw + (r % 2) * bw * 0.5 + 5, top + r * bh + 4, bw * 0.4, 2)
      }
    }
    // friezes of flowers
    const frieze = (y: number, s: number) => {
      g.fillStyle = INK
      g.fillRect(0, y - s * 0.95, W, s * 1.9)
      g.fillStyle = '#e9a92e'
      g.fillRect(0, y - s * 0.86, W, s * 0.2)
      g.fillRect(0, y + s * 0.66, W, s * 0.2)
      g.fillStyle = '#14335f'
      g.fillRect(0, y - s * 0.62, W, s * 1.24)
      const st = s * 1.7
      for (let x = (W / 2) % st - st; x < W + st; x += st) rosette(g, x, y, s * 0.5, '#fff3d2', '#e9a92e')
    }
    frieze(top + (tall ? 12 : 17), tall ? 15 : 22)
    if (!tall) frieze(ty - 34, 26)
    // what is under the paint: concrete, a pipe, the strip lights of the Site
    g.fillStyle = '#8d9296'
    g.fillRect(0, 0, W, top)
    g.fillStyle = '#7c8185'
    for (let x = W / 6; x < W; x += W / 6) g.fillRect(x, 0, 2, top)
    for (let i = 0; i < W / 40; i++) disc(g, rnd(i) * W, rnd(i + 90) * top, 1.6, '#6c7175')
    g.fillStyle = '#5d6266'
    g.fillRect(0, top - 5, W, 5)
    if (!tall) {
      g.fillStyle = '#b9bfc2'
      g.fillRect(0, top - 19, W, 8)
      for (let x = 60; x < W; x += 210) { g.fillStyle = '#6c7175'; g.fillRect(x, top - 22, 8, 14) }
    }
    // the corner where the bricks were never glued
    if (!tall) {
      const c = this.cols(p)
      const x = W - 58
      g.fillStyle = '#9a9fa2'
      g.beginPath()
      ;[[x + 8, top], [W, top], [W, ty + 30], [x - 6, ty + 30], [x + 14, ty * 0.8], [x - 2, ty * 0.62], [x + 12, ty * 0.4]].forEach((q) => g.lineTo(q[0], q[1]))
      g.fill()
      line(g, INK, 4, () => { g.moveTo(x + 8, top); g.lineTo(x + 12, ty * 0.4); g.lineTo(x - 2, ty * 0.62); g.lineTo(x + 14, ty * 0.8); g.lineTo(x - 6, ty + 30) })
      g.save()
      g.translate(W - 14, ty * 0.6)
      g.rotate(-Math.PI / 2)
      g.fillStyle = '#5d6266'
      g.font = "800 26px 'Big Shoulders Stencil', sans-serif"
      g.fillText('SITE-81', 0, 0)
      g.restore()
      // the painted panels: other people who proved it
      c.art.forEach((a, i) => this.panel(g, a, i))
      // the extinguisher, behind its cloth
      const e = c.cloth
      const ex = e.x + e.w / 2
      const ey = e.y + e.h * 0.62
      disc(g, ex, ey - 62, 17, INK)
      shape(g, `M${ex - 27} ${ey - 34}Q${ex - 27} ${ey - 60} ${ex} ${ey - 60}Q${ex + 27} ${ey - 60} ${ex + 27} ${ey - 34}V${ey + 60}H${ex - 27}z`, '#d5342a', 7)
      shape(g, `M${ex - 27} ${ey - 4}H${ex + 27}V${ey + 26}H${ex - 27}z`, '#fff4df', 0)
      line(g, INK, 6, () => { g.moveTo(ex, ey - 62); g.quadraticCurveTo(ex + 46, ey - 60, ex + 40, ey + 14) })
      shape(g, `M${ex - 20} ${ey - 84}H${ex + 16}V${ey - 72}H${ex - 20}z`, '#3a3f49', 5)
    }
    // the switch plate
    const s = this.sw(p)
    shape(g, `M${s[0] - 17} ${s[1] - 24}h34v48h-34z`, '#e8ebe6', 5)
  }
  private panel(g: G, a: { x: number; y: number; w: number; h: number }, i: number) {
    g.save()
    g.translate(a.x, a.y)
    g.scale(a.w / 100, a.w / 100)
    shape(g, 'M0 0H100V132H0z', '#e9a92e', 7)
    shape(g, 'M7 7H93V125H7z', '#12306e', 3)
    hero(g, ['elbow', 'rain', 'light'][i])
    g.restore()
  }

  // ------------------------------------------------ every frame
  draw(g: G, p: Plan, dpr: number, t: number) {
    this.paint(p, dpr)
    const { W, ty, tall } = p
    g.drawImage(this.back, 0, 0, W, ty + 30)
    const c = this.cols(p)
    // the strip lights
    const on = this.strip
    for (const x of tall ? [W * 0.3, W * 0.7] : [W * 0.2, W * 0.5, W * 0.8]) {
      const w = tall ? 62 : 170
      g.fillStyle = INK
      g.fillRect(x - w / 2 - 3, tall ? 40 : 30, w + 6, tall ? 9 : 15)
      g.fillStyle = `rgb(${mix(80, 255, on)} ${mix(88, 255, on)} ${mix(96, 246, on)})`
      g.fillRect(x - w / 2, tall ? 42 : 33, w, tall ? 5 : 9)
    }
    // sprinklers
    for (const x of [W * 0.35, W * 0.65]) {
      g.fillStyle = '#b8791f'
      g.fillRect(x - 4, tall ? 50 : 60, 8, 10)
      g.fillRect(x - 9, tall ? 58 : 69, 18, 4)
    }
    // the cloth over the red idol
    if (!tall) {
      const e = c.cloth
      const w = this.wind * 40 + (this.calm ? 0 : Math.sin(t * 1.2) * 3)
      const up = this.lift
      const b = mix(e.h, e.h * 0.2, up)
      shape(g, `M${e.x} ${e.y}H${e.x + e.w}Q${e.x + e.w + w * 0.3} ${e.y + b * 0.5} ${e.x + e.w + w} ${e.y + b}Q${e.x + e.w / 2 + w} ${e.y + b + 16 - up * 30} ${e.x + w} ${e.y + b}Q${e.x + w * 0.3} ${e.y + b * 0.5} ${e.x} ${e.y}z`.replace(/(\.\d)\d+/g, '$1'), '#a8283a', 7)
      g.save()
      g.globalAlpha = 1 - up
      for (let r = 0; r < 4; r++) rosette(g, e.x + e.w / 2 + w * (r / 4) ** 2, e.y + 40 + r * (e.h / 4.6), 17, '#ffd98a', '#fff3d2')
      line(g, '#ffd98a', 5, () => { g.moveTo(e.x + 10 + w * 0.94, e.y + b - 13); g.quadraticCurveTo(e.x + e.w / 2 + w, e.y + b + 2, e.x + e.w - 10 + w * 0.94, e.y + b - 13) })
      g.restore()
      line(g, INK, 13, () => { g.moveTo(e.x - 14, e.y); g.lineTo(e.x + e.w + 14, e.y) })
      line(g, '#e9a92e', 6, () => { g.moveTo(e.x - 14, e.y); g.lineTo(e.x + e.w + 14, e.y) })
    }
    // his chair, and in time a smaller one
    const cx = p.ax
    if (!tall) {
      const u = p.u
      shape(g, `M${cx - 235 * u} ${ty + 20}V${p.ay - 40 * u}Q${cx - 230 * u} ${p.ay - 128 * u} ${cx} ${p.ay - 176 * u}Q${cx + 230 * u} ${p.ay - 128 * u} ${cx + 235 * u} ${p.ay - 40 * u}V${ty + 20}z`.replace(/(\.\d)\d+/g, '$1'), '#7b2433', 9)
      line(g, INK, 26 * u, () => { g.moveTo(cx - 235 * u, ty); g.lineTo(cx - 235 * u, p.ay - 60 * u); g.moveTo(cx + 235 * u, ty); g.lineTo(cx + 235 * u, p.ay - 60 * u) })
      line(g, '#e9a92e', 15 * u, () => { g.moveTo(cx - 235 * u, ty); g.lineTo(cx - 235 * u, p.ay - 60 * u); g.moveTo(cx + 235 * u, ty); g.lineTo(cx + 235 * u, p.ay - 60 * u) })
      for (const s of [-1, 1]) rosette(g, cx + s * 235 * u, p.ay - 70 * u, 27 * u, '#fff3d2', '#c8372d', '#e9a92e')
    }
    if (this.throne > 0.01) {
      const s = tall ? 0.5 : 0.95
      const x = tall ? W - 38 : W * 0.79 + (1 - this.throne) * 300
      const y = ty + 6 + (tall ? (1 - this.throne) * 120 : 0)
      shape(g, `M${x - 52 * s} ${y}V${y - 120 * s}Q${x} ${y - 190 * s} ${x + 52 * s} ${y - 120 * s}V${y}z`, '#e9a92e', 6)
      shape(g, `M${x - 34 * s} ${y - 8 * s}V${y - 112 * s}Q${x} ${y - 158 * s} ${x + 34 * s} ${y - 112 * s}V${y - 8 * s}z`, '#7b2433', 4)
      rosette(g, x, y - 96 * s, 19 * s, '#fff3d2', '#c8372d')
    }
    this.torches(g, p, t)
  }

  private torches(g: G, p: Plan, t: number) {
    const { W, ty, tall } = p
    const c = this.cols(p)
    const xs = tall ? [26, W - 26] : c.torch
    const y = tall ? Math.max(76, ty * 0.3) + 30 : c.ty0
    const s = tall ? 0.62 : 1.15
    xs.forEach((x, i) => {
      const f = Math.max(0.05, this.fire * (1 + this.flare[i] * 0.7))
      line(g, INK, 21 * s, () => { g.moveTo(x, y + 12 * s); g.lineTo(x, y + 78 * s) })
      line(g, '#7a4a22', 12 * s, () => { g.moveTo(x, y + 12 * s); g.lineTo(x, y + 78 * s) })
      const lean = this.wind * 74 * s
      const wob = (k: number) => (this.calm ? 0 : (Math.sin(t * 5.3 + i * 2 + k) + Math.sin(t * 8.1 + k * 3)) * 4.5 * s)
      const flame = (w: number, h: number, col: string, ink = 0) => {
        const hh = h * f * s * (1 - Math.min(0.45, Math.abs(this.wind) * 0.35))
        const ww = w * s * (0.5 + 0.5 * f)
        const q = `M${x - ww} ${y + 4 * s}Q${x - ww * 1.25 + lean * 0.3} ${y - hh * 0.45} ${x - ww * 0.2 + lean * 0.7 + wob(1)} ${y - hh * 0.66}Q${x + lean + wob(0)} ${y - hh * 0.9} ${x + lean * 1.25 + wob(0)} ${y - hh}Q${x + ww * 0.55 + lean} ${y - hh * 0.66} ${x + ww * 0.7 + lean * 0.5 + wob(2)} ${y - hh * 0.5}Q${x + ww * 1.2} ${y - hh * 0.2} ${x + ww} ${y + 4 * s}z`
        const d = new Path2D(q)
        if (ink) { g.strokeStyle = INK; g.lineWidth = ink; g.lineJoin = 'round'; g.stroke(d) }
        g.fillStyle = col
        g.fill(d)
      }
      flame(22, 84, '#f0632a', 8 * s)
      flame(14, 56, '#ffb52e')
      flame(7, 32, '#fff0b0')
      shape(g, `M${x - 26 * s} ${y}H${x + 26 * s}L${x + 16 * s} ${y + 26 * s}H${x - 16 * s}z`, '#e9a92e', 6 * s)
    })
  }

  /** In front of him: the table, what lies on it, the light of the whole room. */
  table(g: G, p: Plan, t: number) {
    const { W, H, ty, tall } = p
    g.fillStyle = INK
    g.fillRect(0, ty - 5, W, H - ty + 5)
    const deep = H - ty
    const wood = ['#9a5a2c', '#a4622f', '#8f5228', '#a96833']
    const n = tall ? 5 : 7
    let y = ty
    for (let i = 0; i < n; i++) {
      const h = (deep * (i + 1.4)) / ((n * (n - 1)) / 2 + 1.4 * n)
      g.fillStyle = wood[i % 4]
      g.fillRect(0, y, W, h - 2)
      g.fillStyle = 'rgb(60 24 8 / 0.22)'
      for (let k = 0; k < (tall ? 4 : 9); k++) g.fillRect(rnd(i * 9 + k) * W, y + h * (0.2 + 0.6 * rnd(k + i * 31)), 60 + rnd(k) * 130, 2)
      y += h
    }
    g.fillStyle = 'rgb(255 214 140 / 0.3)'
    g.fillRect(0, ty, W, 3)
    // the runner
    const rw = tall ? W * 0.94 : Math.min(W * 0.62, 960)
    const x0 = W / 2 - rw * 0.43
    const x1 = W / 2 + rw * 0.43
    const b = H + 10
    shape(g, `M${x0} ${ty + 3}H${x1}L${W / 2 + rw * 0.52} ${b}H${W / 2 - rw * 0.52}z`, '#c03a2c', 5)
    line(g, '#f2b632', tall ? 5 : 8, () => { g.moveTo(x0 + (tall ? 9 : 16), ty + 3); g.lineTo(W / 2 - rw * 0.52 + (tall ? 10 : 20), b); g.moveTo(x1 - (tall ? 9 : 16), ty + 3); g.lineTo(W / 2 + rw * 0.52 - (tall ? 10 : 20), b) })
    // the lamp Ulmar gave him
    const l = this.lampAt(p)
    const s = tall ? 0.62 : 1
    disc(g, l[0], l[1] + 2, 30 * s, 'rgb(20 6 20 / 0.35)', 8 * s)
    shape(g, `M${l[0] - 23 * s} ${l[1]}H${l[0] + 23 * s}L${l[0] + 9 * s} ${l[1] - 15 * s}H${l[0] - 9 * s}z`, '#e8ebe6', 5 * s)
    line(g, INK, 11 * s, () => { g.moveTo(l[0], l[1] - 14 * s); g.lineTo(l[0], l[1] - 46 * s) })
    const lit = `rgb(${mix(196, 255, this.lamp)} ${mix(196, 238, this.lamp)} ${mix(180, 160, this.lamp)})`
    shape(g, `M${l[0] - 34 * s} ${l[1] - 42 * s}L${l[0] - 19 * s} ${l[1] - 88 * s}H${l[0] + 19 * s}L${l[0] + 34 * s} ${l[1] - 42 * s}z`, lit, 6 * s)
    this.loose(g, t)
  }
  lampAt(p: Plan): [number, number] { return p.tall ? [p.W - 88, p.ty + 12] : [p.W * 0.685, p.ty + 26] }

  private loose(g: G, t: number) {
    for (const o of this.things) {
      if (o.k === 'helmet' && !o.gone) continue
      const hop = o.hop ? Math.abs(Math.sin(o.hop * Math.PI * 1.5)) * 26 * o.hop : 0
      const fr = !o.gone && !this.calm ? Math.sin(t * 2 + o.home[0]) * 0.02 + this.wind * 0.2 : 0
      g.save()
      g.translate(o.x, o.y - hop * o.s)
      g.rotate(o.r + fr)
      g.scale(o.s, o.s)
      if (o.k === 'paper') {
        shape(g, 'M-27 -35H27V35H-27z', '#fffaf0', 5)
        line(g, '#9aa0b8', 3.500, () => [-20, -9, 2, 13].forEach((y, i) => { g.moveTo(-17, y); g.lineTo(i === 3 ? 4 : 17, y) }))
      } else if (o.k === 'feather') {
        shape(g, 'M-34 10Q-12 -22 36 -10Q12 20 -34 10z', '#fff3d2', 5)
        line(g, '#c98a3c', 3, () => { g.moveTo(-42, 13); g.quadraticCurveTo(-8, 4, 30, -8) })
      } else if (o.k === 'cup') {
        shape(g, 'M-20 -30H20Q22 6 6 10V22H18V30H-18V22H-6V10Q-22 6 -20 -30z', '#f2b632', 5)
        disc(g, 0, -10, 5, '#c8372d')
      } else if (o.k === 'cushion') {
        shape(g, 'M-50 -24Q0 -38 50 -24Q60 0 50 26Q0 38 -50 26Q-60 0 -50 -24z', '#2453c4', 6)
        rosette(g, 0, 0, 18)
      } else if (o.k === 'scroll') {
        shape(g, 'M-44 -10H44V12H-44z', '#f5e3b8', 5)
        disc(g, -44, 1, 13, INK)
        disc(g, -44, 1, 8, '#d9b878')
        disc(g, 44, 1, 13, INK)
        disc(g, 44, 1, 8, '#d9b878')
      } else if (o.k === 'fig') {
        disc(g, 0, 0, 15, INK)
        disc(g, 0, 0, 11, '#7a3b7e')
        line(g, '#4c8a3c', 5, () => { g.moveTo(0, -12); g.lineTo(5, -20) })
      } else helmet(g, 0, 0, 0.74, 2.2)
      g.restore()
    }
  }

  /** Light and dark over everything, then what falls from the ceiling. */
  light(g: G, p: Plan, t: number) {
    const { W, H, ty, tall } = p
    const c = this.cols(p)
    const dim = (1 - this.strip) * 0.52 + (1 - this.fire) * 0.3
    if (dim > 0.01) {
      g.fillStyle = `rgb(12 8 46 / ${clamp(dim, 0, 0.78)})`
      g.fillRect(0, 0, W, H)
    }
    g.save()
    g.globalCompositeOperation = 'screen'
    const pool = (x: number, y: number, r: number, a: number, col = '255 158 62') => {
      if (a < 0.01) return
      const q = g.createRadialGradient(x, y, 0, x, y, r)
      q.addColorStop(0, `rgb(${col} / ${a})`)
      q.addColorStop(1, `rgb(${col} / 0)`)
      g.fillStyle = q
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    const y = tall ? Math.max(76, ty * 0.3) + 10 : c.ty0 - 30
    ;(tall ? [26, W - 26] : c.torch).forEach((x, i) => pool(x + this.wind * 30, y, tall ? 190 : 420, (0.2 + (1 - this.strip) * 0.3 + this.flare[i] * 0.15) * this.fire))
    const l = this.lampAt(p)
    pool(l[0], l[1] - (tall ? 40 : 66), tall ? 120 : 250, this.lamp * 0.5, '255 226 150')
    g.restore()
    // cloth of mourning, let down over the walls
    if (this.grief > 0.01) {
      const n = tall ? 3 : 7
      for (let i = 0; i < n; i++) {
        const w = W / n
        const x = i * w
        const h = (ty * (0.6 + 0.24 * ((i * 5) % 3) * 0.5)) * clamp(this.grief * 1.25 - (i % 3) * 0.1)
        if (Math.abs(x + w / 2 - W / 2) < w * 0.6) continue
        const s = this.calm ? 0 : Math.sin(t * 0.9 + i) * 5
        shape(g, `M${x - 6} -10H${x + w + 6}V${h * 0.8}Q${x + w * 0.75 + s} ${h * 1.1} ${x + w / 2 + s} ${h}Q${x + w * 0.25 + s} ${h * 1.12} ${x - 6} ${h * 0.84}z`.replace(/(\.\d)\d+/g, '$1'), '#2d2745', 6)
        line(g, '#433a63', 4, () => [0.25, 0.5, 0.75].forEach((k) => { g.moveTo(x + w * k, 0); g.lineTo(x + w * k + s * 0.6, h * 0.86) }))
      }
    }
    if (this.rain > 0) {
      g.save()
      g.globalAlpha = clamp(this.rain, 0, 0.8)
      line(g, '#cfeaff', tall ? 2 : 3, () => {
        for (let i = 0; i < (tall ? 40 : 90); i++) {
          const k = this.calm ? rnd(i + 5) : (rnd(i + 5) + t * (1.1 + rnd(i) * 0.5)) % 1
          const x = rnd(i * 3) * W + this.wind * 80 * k
          g.moveTo(x, 60 + k * H)
          g.lineTo(x + this.wind * 14, 84 + k * H)
        }
      })
      g.restore()
    }
    // the wind itself: a few long strokes, only while it blows
    const v = Math.min(1, Math.abs(this.wind))
    if (v > 0.12) {
      g.save()
      g.globalAlpha = (v - 0.12) * 0.75
      const d = Math.sign(this.wind)
      for (let i = 0; i < (tall ? 6 : 11); i++) {
        const k = (rnd(i) + t * (0.5 + rnd(i + 40) * 0.35)) % 1
        const x = d > 0 ? mix(-0.3, 1.1, k) * W : mix(1.3, -0.1, k) * W
        const yy = 70 + rnd(i + 9) * (H - 150)
        const len = (tall ? 90 : 230) * (0.6 + rnd(i + 2))
        line(g, '#f4fbff', tall ? 3 : 4.500, () => {
          g.moveTo(x - d * len, yy)
          g.bezierCurveTo(x - d * len * 0.6, yy - 16, x - d * len * 0.3, yy + 16, x, yy)
          g.bezierCurveTo(x + d * 34, yy - 12, x + d * 30, yy - 38, x + d * 8, yy - 32)
        })
      }
      g.restore()
    }
  }
}

/** A figure on a glazed panel of 100 by 132, in the flat profile of the old reliefs. The page reuses it as SVG text. */
export function heroPaths(act: string): [string, string, number][] {
  const G = '#f2b632'
  const C = '#fff3d2'
  const body: [string, string, number][] = [
    ['M36 118L41 70Q40 54 52 52Q64 54 63 70L70 118z', C, 3],
    ['M38 104L69 104L70 111L37 111z', G, 0],
    ['M41 74L64 74L64 79L41 79z', '#c8372d', 0],
    ['M42 32Q42 20 54 20Q65 21 64 33L67 38L63 40Q62 49 53 49Q42 48 42 32z', '#e0a878', 3],
    ['M40 38Q36 17 54 16Q67 17 65 27Q54 24 49 32Q48 40 45 45z', '#211a3d', 2],
  ]
  const more: Record<string, [string, string, number][]> = {
    elbow: [['M58 58L76 50L64 40L68 35L84 49L82 55L62 67z', '#e0a878', 3]],
    rain: [['M60 58L74 46L72 42L79 38L83 44L64 66z', '#e0a878', 3], ['M46 58L30 46L32 42L25 38L21 44L44 66z', '#e0a878', 3], ['M20 14v9M32 10v9M70 12v9M82 16v9M14 30v8M88 30v8', '', 4]],
    light: [['M60 58L80 52L81 58L62 68z', '#e0a878', 3], ['M80 46H88V64H80z', '#e8ebe6', 3], ['M76 22A9 9 0 1 0 76.100 22z', G, 3]],
    coin: [['M60 58L78 40L83 44L64 66z', '#e0a878', 3], ['M82 24A8 8 0 1 0 82.100 24z', G, 3]],
    thumb: [['M60 58L74 50L76 56L62 68z', '#e0a878', 3], ['M80 34Q87 34 87 42V52H79V42Q79 34 80 34z', '#e0a878', 3], ['M76 66h14M77 28l-4 -5M90 28l4 -5', '', 3]],
    pencil: [['M60 58L72 44L68 39L73 35L80 44L64 66z', '#e0a878', 3], ['M66 36L90 26L92 31L68 41z', G, 2.500], ['M90 26L98 25.500L92 31z', C, 2]],
    switch: [['M60 58L80 52L81 58L62 68z', '#e0a878', 3], ['M80 46H88V64H80z', '#e8ebe6', 3], ['M70 14A12 12 0 1 0 84 26A9 9 0 0 1 70 14z', C, 3]],
    won: [['M60 58L74 34L79 37L64 66z', '#e0a878', 3], ['M46 58L30 34L25 37L44 66z', '#e0a878', 3], ['M70 22H88L84 33H74z', G, 3]],
  }
  return [...body, ...(more[act] ?? [])]
}
const hero = (g: G, act: string) => heroPaths(act).forEach(([d, f, w]) => (f ? shape(g, d, f, w) : shape(g, d, '', w, '#8fd4f4')))
