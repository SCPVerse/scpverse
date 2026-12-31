// The day somebody forgot the sugar of SCP-408, in the corridor of the floor where people may come close. Doors look
// broken open, the wall changes colour and a line of cats like Josie goes by. The doors are the real ones and open the
// whole time: this only paints over them. Whoever fills the feeder sees everything that was a lie fly away. Whoever does
// not, goes on with their day: the swarm finds the sugar for Nilo's coffee and settles down by itself.
// events.ts lends the corridor. The words are in event-408-lines.ts, the drawings in event-408-art.ts.
import './event-408.css'
import { getNote, getMine, setNote } from '../../store'
import { yuleNow } from '../../data/yule'
import { bed, isMuted, isStarted } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { stuck } from '../../ui/here'
import { Time } from '../../ui/scene-time'
import { man } from '../rooms/art'
import { call, makePurr, type Purr } from '../../scp/529/sound'
import { canvas, CAT, catPic, COFFEE, dots, flower, sachets, TROLLEY, wingCut, WRECKS } from './event-408-art'
import { SAY, UI, type Key } from './event-408-lines'
import { sheet, Swarm, type Fly, type View } from './event-408-swarm'
import type { Corridor } from './events'

const query = new URLSearchParams(location.search)
const DAY = 864e5
const day = (t = yuleNow()) => t.toLocaleDateString('sv')
/** d: the day it happened; t: when it began; r: how it ended; s: the sheet is signed. */
interface Today { d: string; t: number; r: '' | 'fed' | 'sugar'; s: boolean }
const today = (): Today => { const k = getNote<Today | null>('408.day', null); return k && k.d === day() ? k : { d: '', t: 0, r: '', s: false } }
const keep = (o: Partial<Today>) => setNote('408.day', { ...today(), d: day(), ...o })
/** Whole days since somebody filled the feeder; -1 when nobody ever did. */
const since = () => { const t = getNote('408.fed', 0); return t ? Math.max(0, Math.floor((yuleNow().getTime() - t) / DAY)) : -1 }
/** The same draw for everybody on the same day: about one day in five. */
const drawn = (d: string) => { let h = 2166136261; for (const c of `408 ${d}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32 < 0.2 }
/** ?event=408 plays it from the start, once for each time the page is loaded. */
let forced = query.get('event') === '408'

/** Is this the day? Only for somebody who has met Josie, and never within a week of a full feeder. */
export function due408(): boolean {
  if (forced || today().d) return true
  return !!getMine().seen['529'] && (since() < 0 || since() >= 7) && drawn(day())
}
/** What is left of it for a week, on the days when something else happens on the floor. */
export const left408 = () => !today().d && since() >= 0 && since() < 7

/** If nobody fills the feeder, how long until the swarm settles down by itself, in seconds. ?rest=9 shortens it, for tests. */
const REST = Number(query.get('rest')) || 105
const ease = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x) }
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

/** A picture that lies on something: a door, a poster. x is its middle and y its foot, over the floor line. */
interface Panel { x: number; y: number; w: number; h: number; paint: (g: CanvasRenderingContext2D) => void; hole?: [number, number, number, number]; thin: number; out: number; made: Made | null }
interface Made { pic: HTMLCanvasElement; bits: { x: number; y: number; c: HTMLCanvasElement; h: number }[] }
interface Cat { side: 1 | -1; i: number; on: boolean; x: number; a: number; gone: number; free: boolean }

/** How far apart the cats walk, how fast, and where they stop being cats. */
const GAP = 98
const PACE = 44
const SHY = 66
/** From one flower of the wallpaper to the next, as in event-408.css. */
const FLOWER = 86
/** The trolley stands a little to the right, and whoever fills the glass stands to the left of it. */
const CART = 12

class Night extends Time {
  private layer = document.createElement('div')
  private live = document.createElement('p')
  private off: (() => void)[] = []
  private t
  private cv
  private swarm: Swarm
  private view: View = { v: 1, ox: 0, w: 1, h: 1, gy: 1, dpr: 1, a: 0, z: 1 }
  /** on: everything lies; wave: it is coming undone; after: a corridor again. */
  private phase: 'on' | 'wave' | 'after' = 'on'
  /** The feeder stands on the free wall after the fifth door. */
  private fx: number
  private panels: Panel[] = []
  private cats: Cat[] = []
  private frames12: HTMLCanvasElement[] = []
  private josie: Record<string, HTMLCanvasElement> = {}
  private make: (() => void)[] = []
  private catK = 0
  private skins: HTMLElement[][] = []
  private front = Infinity
  /** What is left of the coat on the wall, and on the band under it. */
  private edges = ['', '']
  private roll = [NaN, 0]
  private mid = 0
  private zones: { a: number; b: number; el: Element; dim: number }[]
  private dark = 'rgb(16 11 14 / 0.52)'
  private trolley!: HTMLElement
  private coffee!: HTMLElement
  private page!: HTMLElement
  private level = 0
  private sugar = 8
  private asked: string | null = null
  private pets = 0
  private real: { x: number; to: number; a: number; walk: number; pet: number; asleep: boolean; t: number } | null = null
  private pouring = false
  private purr: Purr | null = null
  private hum: { set(k: number): void; stop(): void } | null = null
  private quietUntil = 0
  private clock = 0
  private few: boolean
  private talk: Promise<void> = Promise.resolve()
  private ended = false

  constructor(readonly w: Corridor, private alone: boolean) {
    super()
    this.t = UI[w.L]
    this.few = getNote('408.n', 0) > 0
    this.fx = (w.doors[4] ?? w.doors[w.doors.length - 1]) + 165
    this.layer.className = 'we e4'
    this.live.className = 'sr-only'
    this.live.setAttribute('role', 'status')
    w.world.append(this.layer)
    w.stage.append(this.live)
    this.cv = sheet(w.world)
    this.zones = [...w.world.querySelectorAll<HTMLElement>('.wa-zone')].map((el) => ({ a: +el.dataset.a!, b: +el.dataset.b!, el, dim: el.classList.contains('is-on') ? 0 : 1 }))
    if (this.zones[0]) this.dark = getComputedStyle(this.zones[0].el).getPropertyValue('--dk').trim() || this.dark
    this.swarm = new Swarm(w.calm, w.stage.clientWidth < 760 ? 130 : 260)
    this.off.push(() => this.layer.remove(), () => this.live.remove(), () => this.cv.el.remove(), () => this.hum?.stop(), () => this.purr?.stop())
    this.things()
    this.look()
    const ro = new ResizeObserver(() => this.look())
    ro.observe(w.stage)
    this.off.push(() => ro.disconnect())
    this.measure()
  }

  // ---------------------------------------------------------------- the things that are really there
  private put(svg: string, x: number, y: number, w: number, h: number, cls: string) {
    const e = document.createElement('span')
    e.className = `we-d ${cls}`
    e.setAttribute('aria-hidden', 'true')
    Object.assign(e.style, { width: `calc(${w} * var(--v))`, height: `calc(${h} * var(--v))`, left: `calc(${x} * var(--v))`, bottom: `calc(${y} * var(--v))` })
    e.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${svg}</svg>`
    this.layer.append(e)
    return e
  }
  private things() {
    const { t, fx, w } = this
    this.trolley = this.put(TROLLEY, fx + CART, 22, 130, 140, 'e4-cart')
    this.coffee = this.put(COFFEE, w.guardX + 60, 26, 46, 76, 'e4-coffee')
    this.page = document.createElement('div')
    this.page.className = 'e4-sheet'
    this.page.style.left = `calc(${fx} * var(--v))`
    this.page.innerHTML = `<p>${t.sheet.join('<br>')}</p><ul></ul>`
    this.layer.append(this.page)
    const n = since()
    this.water(n < 0 || n >= 7 ? 0 : 1 - n * 0.13)
    this.pot(n >= 0 && n < 7 || today().r ? 0 : 8)
    this.visits()
  }
  /** The last signatures: one a week, and then nobody. */
  private visits(fresh = false) {
    const f = (t: number) => new Date(t).toLocaleDateString(this.w.L === 'en' ? 'en-GB' : 'pt-BR', { day: '2-digit', month: '2-digit' })
    const now = yuleNow().getTime()
    const fed = getNote('408.fed', 0)
    const n = since()
    const old = (n < 0 ? [24, 17, 10] : n < 7 ? [24, 17, 10].map((d) => d + n) : [n + 14, n + 7, n]).map((d) => f(now - d * DAY))
    const mine = fed && getNote('408.sign', 0) === fed ? f(fed) : ''
    this.page.querySelector('ul')!.innerHTML = old.map((d) => `<li>${d}</li>`).join('') + `<li class="is-me${fresh ? ' is-new' : ''}">${mine || '&nbsp;'}</li>`
  }
  private water(k: number) { this.level = k; this.trolley.querySelector('.e4-water')!.setAttribute('transform', `translate(0 ${(73 - 43 * k).toFixed(1)})`) }
  private pot(n: number) { this.sugar = n; this.coffee.querySelector('.e4-sachets')!.innerHTML = sachets(n) }

  // ---------------------------------------------------------------- the pictures of the swarm
  private lie(again: boolean) {
    const { w } = this
    w.doors.forEach((x, i) => {
      // nine doors in ten, as the file has it; the second time around, only one in three
      if (this.few ? i % 3 !== 0 : i % 10 === 7) return
      const pl = w.world.querySelectorAll<HTMLElement>('.wa-d .wa-pl')[i]
      const wide = Math.max(112, (pl?.offsetWidth ?? 0) / this.view.v + 4)
      const high = Math.max(24, (pl && !pl.closest('.is-on') ? pl.offsetHeight : 30) / this.view.v)
      this.panels.push({ x, y: 0, w: 150, h: 246, paint: WRECKS[(i * 2 + Math.floor(i / 3)) % 3], hole: [75 - wide / 2, 246 - 28 - high, wide, high + 4], thin: this.nearness(x), out: 0, made: null })
    })
    const post = w.world.querySelector<HTMLElement>('.wa-post')
    if (again && post) {
      const [pw, ph] = [post.offsetWidth / this.view.v, post.offsetHeight / this.view.v]
      this.panels.push({ x: w.doors[0] - 175, y: 196, w: pw, h: ph, paint: (g) => flower(g, pw, ph), thin: 0, out: 0, made: null })
    }
    // the wall: two coats over the real one, so there is nothing to put back
    const back = w.world.querySelector('.wa-back')
    for (const c of this.few ? ['is-green'] : ['is-green', 'is-flower']) {
      const pair = ['e4-wall', 'e4-dado'].map((k) => { const i = document.createElement('i'); i.className = `${k} ${c}`; i.style.opacity = '0'; return i })
      // each coat over the last one, under the pipes and the floor
      back?.querySelector('.wa-pipe')?.before(pair[0])
      back?.querySelector('.wa-ground')?.before(pair[1])
      this.skins.push(pair)
      this.off.push(() => pair.forEach((i) => i.remove()))
    }
    const step = this.few ? GAP * 1.8 : GAP
    for (const side of [-1, 1] as const) {
      const room = (side < 0 ? this.fx - w.lift : w.W - 150 - this.fx) - SHY
      const n = Math.max(1, Math.ceil(room / step))
      for (let i = 0; i < n; i++) this.cats.push({ side, i, on: false, x: 0, a: 1, gone: 0, free: true })
    }
    this.step = step
  }
  private step = GAP
  /** The line they walk on, under the wall. On a phone the big buttons stand lower down, so they keep closer to it. */
  private get lane() { return this.size.w < 760 ? -17 : -40 }
  private nearness(x: number) { return clamp((172 - Math.abs(this.w.pos() - x)) / 92, 0, 1) * 0.9 }
  /** A picture, and the same picture in pieces that have wings. */
  private cut(paint: (g: CanvasRenderingContext2D) => void, w: number, h: number, wing: number, gap: number, hole?: Panel['hole']): Made {
    const k = this.view.v * this.view.dpr
    const [pic, g] = canvas(w * k, h * k)
    g.setTransform(k, 0, 0, k, 0, 0)
    paint(g)
    if (hole) g.clearRect(...hole)
    return this.bits(pic, k, wing, gap)
  }
  private bits(pic: HTMLCanvasElement, k: number, wing: number, gap: number): Made {
    // read from a copy, so that the picture itself stays where it is drawn fast
    const copy = Object.assign(document.createElement('canvas'), { width: pic.width, height: pic.height })
    const g = copy.getContext('2d', { willReadFrequently: true })!
    g.drawImage(pic, 0, 0)
    const data = g.getImageData(0, 0, pic.width, pic.height).data
    const out: Made['bits'] = []
    const [w, h] = [pic.width / k, pic.height / k]
    let row = 0
    for (let y = gap * 0.4; y < h; y += gap * 0.8, row++) for (let x = (row % 2 ? 0.9 : 0.4) * gap; x < w; x += gap) {
      const px = clamp(x + (Math.random() - 0.5) * gap * 0.4, 2, w - 2), py = clamp(y + (Math.random() - 0.5) * gap * 0.3, 2, h - 2)
      if (data[(Math.floor(py * k) * pic.width + Math.floor(px * k)) * 4 + 3] < 120) continue
      out.push({ x: px, y: py, c: wingCut(pic, px * k, py * k, wing * k), h: 0.04 + Math.random() * 0.9 })
    }
    return { pic, bits: out }
  }
  /** Josie is drawn hair by hair once for each step of her walk, one picture for each frame of the screen. */
  private async paintCats() {
    const m = await import('../../scp/529/cat')
    if (this.dead) return
    const k = CAT * this.view.v * this.view.dpr
    this.catK = k
    this.make = []
    const walk = { ...m.STAND, yaw: -0.8, gx: -0.5 }
    const f: HTMLCanvasElement[] = []
    if (this.phase === 'on') for (let i = 0; i < (this.w.calm ? 1 : 12); i++) this.make.push(() => { f[i] = catPic(m, this.w.calm ? m.STAND : m.gait(walk, i / 12), k); if (f.filter(Boolean).length === (this.w.calm ? 1 : 12)) { this.frames12 = f; this.catBits = this.bits(f[0], k / CAT, 26, 13) } })
    const sit = { ...m.SIT, pupil: 0.6 }
    const j: [string, typeof sit][] = [['left', { ...sit, yaw: -0.75, gx: -0.4 }], ['front', { ...sit, yaw: 0 }], ['right', { ...sit, yaw: 0.65, gx: 0.4 }], ['blink', { ...sit, yaw: 0, lid: 1 }], ['lick', { ...sit, yaw: -0.35, pitch: 0.55, hx: -40, hy: -76, nx: -52, ny: -62, lid: 0.8, mouth: 0.2 }], ['lick2', { ...sit, yaw: -0.35, pitch: 0.3, hx: -42, hy: -84, nx: -54, ny: -68, lid: 0.8, mouth: 0.35 }], ['stand', { ...walk, nx: 0, fx: 26 }], ['sleep', m.SLEEP]]
    for (const [n, p] of j) this.make.push(() => (this.josie[n] = catPic(m, p, k)))
  }
  private catBits: Made | null = null

  // ---------------------------------------------------------------- where everything is
  private shown = NaN
  /** The size of the stage and the floor line: read again only when the stage changes, never in the middle of a frame. */
  private size = { w: 0, h: 0, ground: 0 }
  private look() { const { stage, world } = this.w; this.size = { w: stage.clientWidth, h: stage.clientHeight, ground: world.querySelector<HTMLElement>('.wa-ground')?.offsetHeight ?? 0 } }
  private measure() {
    const { stage } = this.w
    const { w, h, ground } = this.size
    const v = parseFloat(stage.style.getPropertyValue('--v')) || 1
    const dpr = Math.min(this.fine ? (w < 760 ? 2 : 1.5) : 1, devicePixelRatio || 1)
    const [a, z] = this.w.seen()
    const V = this.view
    // wider than the screen: when the corridor moves later in the same frame, the picture goes with it and no edge shows
    const M = 60
    const cw = w + M * 2
    if (V.w !== cw || V.h !== h || V.dpr !== dpr || V.v !== v) {
      const old = V.v * V.dpr
      Object.assign(V, { w: cw, h, dpr, v })
      this.cv.el.width = Math.round(cw * dpr)
      this.cv.el.height = Math.round(h * dpr)
      Object.assign(this.cv.el.style, { width: `${cw}px`, height: `${h}px` })
      this.swarm.sprites(V)
      if (Math.abs(old - v * dpr) > 0.02) { this.panels.forEach((p) => (p.made = null)); if (this.catK) void this.paintCats() }
    }
    V.gy = h - ground
    // cam in real pixels: seen() is in exact units, and the style only keeps three decimals of --v
    const exact = w / Math.max(1, z - a)
    V.ox = Math.round(a * exact) - M
    V.a = (V.ox + M) / v
    V.z = (V.ox + M + w) / v
    if (this.shown !== V.ox) { this.shown = V.ox; this.cv.el.style.transform = `translate3d(${V.ox}px,0,0)` }
  }

  /** A tired phone gets fewer pixels, once, before anything is in the air. */
  private fine = true
  private pace = 0.016
  // ---------------------------------------------------------------- one frame
  private tick(t: number) {
    // the first frame may be a hair older than the moment it was asked for
    const dt = Math.max(0, t)
    if (!this.w.stage.isConnected) return this.end()
    this.clock += dt
    this.pace += (dt - this.pace) * 0.03
    if (this.fine && this.phase === 'on' && !this.pouring && !this.make.length && this.clock > 3 && this.pace > 0.0205 && !this.swarm.flies.some((f) => f.skin)) this.fine = false
    this.measure()
    this.make.shift()?.()
    const V = this.view
    const pos = this.w.pos()
    this.paper()
    for (const p of this.panels) {
      const on = p.x + p.w / 2 > V.a - 60 && p.x - p.w / 2 < V.z + 60
      if (p.out) { p.out += dt; continue }
      const to = p.hole ? this.nearness(p.x) : 0
      p.thin += clamp(to - p.thin, -dt * 0.9, dt * 1.3)
      if (on && !p.made) p.made = this.cut(p.paint, p.w, p.h, 42, 24, p.hole)
      if (this.phase === 'wave' && Math.abs(p.x - this.mid) > this.front) this.burst(p)
    }
    this.march(dt, pos)
    if (this.real) this.sit(dt)
    this.swarm.step(dt, V)
    this.sound()
    this.offer(pos)
    this.paint()
  }
  /** The coats of paint: green, then flowers, then green again, some five seconds each. */
  private paper() {
    if (!this.skins.length || this.phase === 'after') return
    // only as much paper as the screen shows; it moves on by whole flowers, so nobody sees it move
    const V = this.view
    const roll = Math.floor((V.a - 20) / FLOWER) * FLOWER
    const wide = Math.ceil((V.z - V.a + 40) / FLOWER + 1) * FLOWER
    if (roll !== this.roll[0] || wide !== this.roll[1]) { this.roll = [roll, wide]; this.skins.flat().forEach((e) => { e.style.left = `calc(${roll} * var(--v))`; e.style.width = `calc(${wide} * var(--v))` }) }
    const T = this.clock - 1.4
    // calm: it changes once and stays
    const c = this.w.calm ? Math.min(T, 10) : T % 20
    const green = T >= 20 && !this.few && !this.w.calm ? 1 : ease(c / 3.6) * (this.few && !this.w.calm ? 1 - ease((c - 11) / 3.6) : 1)
    const flowers = ease((c - 6) / 3.6) * (this.w.calm ? 1 : 1 - ease((c - 15.5) / 3.6))
    const fade = this.phase === 'wave' && this.w.calm ? clamp(this.front / 400, 0, 1) : 1
    if (this.phase === 'wave' && !this.w.calm) {
      // what is left of the coat, with an edge of wings
      const cut = (n: number) => {
        const side = (s: 1 | -1) => Array.from({ length: n + 1 }, (_, j) => `${((this.mid - roll + s * Math.max(0, this.front + Math.sin(j * 0.9 + s + this.clock * 4) * 11 + Math.sin(j * 2.1 - this.clock * 6) * 6)) * this.view.v).toFixed(0)}px ${((j / n) * 100).toFixed(1)}%`)
        return `polygon(${[...side(-1), ...side(1).reverse()].join()})`
      }
      this.edges = [cut(48), cut(9)]
    }
    this.skins.forEach((p, i) => p.forEach((e, j) => {
      const o = ((i ? flowers : green) * fade).toFixed(2)
      if (e.style.opacity !== o) e.style.opacity = o
      if (this.phase === 'wave' && !this.w.calm) e.style.clipPath = this.edges[j]
    }))
  }
  /** From both ends of the corridor the cats walk towards the empty feeder. */
  private march(dt: number, pos: number) {
    if (this.phase === 'after') return
    const V = this.view
    const walked = this.w.calm ? 40 : this.clock * PACE
    for (const c of this.cats) {
      const n = Math.ceil(((c.side < 0 ? this.fx - this.w.lift : this.w.W - 150 - this.fx) - SHY) / this.step)
      const d = SHY + ((((c.i * this.step - walked) % (n * this.step)) + n * this.step) % (n * this.step))
      const x = this.fx + c.side * d
      const old = Math.abs(c.x - this.fx)
      const seen = x > V.a - 40 && x < V.z + 40
      if (c.gone) {
        c.gone += dt
        // together again, three steps ahead
        if (c.free && this.phase === 'on' && c.gone > 1.9) { c.gone = 0; c.a = 0 }
      } else c.a = Math.min(1, c.a + dt * 2.6)
      // it came to the glass, and the glass is empty
      if (c.x && old < SHY + 12 && d > old + 30) { if (this.phase === 'on' && c.on && !c.gone && !this.w.calm) this.thirst(c.x); c.on = true; c.gone = 0; c.free = true }
      c.x = x
      // nobody appears out of nothing: a cat joins the line where it cannot be seen, or comes out of the lift
      if (!c.on && this.phase === 'on' && this.frames12.length && (!seen || (c.side < 0 && x < this.w.lift + 34) || this.w.calm)) { c.on = true; if (this.w.calm) c.a = 0 }
      if (!c.on || c.gone || !this.frames12.length) continue
      if (this.phase === 'wave') { if (Math.abs(x - this.mid) > this.front && c !== this.last) this.fly(c, false) }
      else if (this.phase === 'on' && this.pets >= 3 && seen && Math.abs(x - pos) < 44 && this.w.you.classList.contains('is-walk')) this.fly(c, true)
    }
  }
  private last: Cat | null = null
  /** Solid in the middle of the way, and gone at both ends of it. */
  private inks(c: Cat): number { const edge = c.side < 0 ? this.w.lift : this.w.W - 150; return c.a * clamp((Math.abs(c.x - edge) - 4) / 30, 0, 1) * (c.side * (edge - c.x) > 0 ? 1 : 0) * clamp((Math.abs(c.x - this.fx) - SHY + 4) / 8, 0, 1) }
  /** All of them with the same step. */
  private frame() { return this.w.calm ? 0 : Math.floor((((this.clock * PACE) / CAT) * (0.6 / 78) * 12) % 12) }
  /** A cat comes apart. `back`: the same butterflies are a cat again further on. */
  private fly(c: Cat, back: boolean) {
    c.gone = 0.001
    c.free = back
    const seen = c.x > this.view.a - 40 && c.x < this.view.z + 40
    if (!seen || !this.catBits) return
    const bits = this.catBits.bits
    const every = Math.max(1, Math.ceil(bits.length / (back ? 16 : 12)))
    bits.forEach((b, i) => {
      if (i % every) return
      // her picture faces left; whoever walks to the right is its mirror
      const dx = (b.x - 150 * CAT) * (c.side < 0 ? -1 : 1), dy = 300 * CAT - b.y
      const f = this.swarm.add(c.x + dx, this.lane + dy, { skin: b.c, sk: 1, flip: c.side < 0 ? -1 : 1, size: 20, to: 19, vx: (Math.random() - 0.5) * 240, vy: 60 + Math.random() * 150, wait: this.w.calm ? 0 : Math.random() * 0.18 })
      if (!f) return
      if (this.w.calm) { f.skin = null; f.sk = 0; this.swarm.set(f, back ? 'join' : 'hide', c.x + dx * 1.5, this.lane + dy * 1.6 + 8, 19); f.life = 1.5; return }
      if (back) { const born = this.clock; f.mode = 'join'; f.goal = () => (this.clock - born > 2.05 || this.phase !== 'on' ? null : this.clock - born < 0.7 ? [c.x + dx * 2.6, this.lane + 62 + dy * 1.3] : [c.x + dx, this.lane + dy]) }
    })
    sfx('asas-papel', { vol: 0.16, rate: 1.25 })
  }
  /** What was a cat goes round the empty glass for a while, and sits down on the wall, where nobody can see it. */
  private thirst(x: number) {
    if (this.fx < this.view.a - 120 || this.fx > this.view.z + 120) return
    for (let i = 0; i < 6; i++) {
      const f = this.swarm.add(x + (Math.random() - 0.5) * 34, this.lane + 8 + Math.random() * 44, { vx: (Math.random() - 0.5) * 120, vy: 90 })
      if (!f) return
      const a = Math.random() * 6.28
      const r = 0.8 + Math.random() * 0.6
      f.life = 2.6 + Math.random() * 2
      f.mode = 'join'
      f.goal = () => [this.fx + CART + 21 + Math.cos(this.clock * r + a) * 40 * r, 68 + Math.sin(this.clock * r * 1.3 + a * 3) * 27]
    }
  }
  /** A picture comes undone: each piece opens its wings. */
  private burst(p: Panel) {
    p.out = 0.001
    if (!p.made || p.x < this.view.a - 80 || p.x > this.view.z + 80 || this.w.calm) return
    const here = p.made.bits.filter((b) => b.h > p.thin)
    const every = Math.max(1, Math.ceil(here.length / (this.swarm.cap > 200 ? 44 : 40)))
    here.forEach((b, i) => {
      if (i % every) return
      this.swarm.add(p.x - p.w / 2 + b.x, p.y + p.h - b.y, { skin: b.c, sk: 1, size: 34, to: 22, wait: Math.random() * 0.45, vx: (Math.random() - 0.5) * 120, vy: 40 + Math.random() * 90 })
    })
  }

  // ---------------------------------------------------------------- the picture
  private paint() {
    const { g, el } = this.cv
    const V = this.view
    const k = V.v * V.dpr
    const X = (x: number) => x * k - V.ox * V.dpr
    const Y = (y: number) => (V.gy * V.dpr) - y * k
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = 1
    g.clearRect(0, 0, el.width, el.height)
    const calm = this.w.calm
    this.panels.forEach((p, n) => {
      if (!p.made || p.out > 0.6 || p.x + p.w / 2 < V.a - 60 || p.x - p.w / 2 > V.z + 60) return
      const [x0, y0] = [p.x - p.w / 2, p.y + p.h]
      if (p.out) {
        const a = 1 - p.out / (calm ? 0.6 : 0.4)
        if (a <= 0 || p.thin > 0.2) return
        g.globalAlpha = a
        g.drawImage(p.made.pic, X(x0), Y(y0))
        g.globalAlpha = 1
        return
      }
      const full = 1 - ease(p.thin / 0.2)
      if (full > 0) { g.globalAlpha = full; g.drawImage(p.made.pic, X(x0), Y(y0)) }
      if (full < 1) for (const b of p.made.bits) {
        const q = clamp((p.thin - b.h) / 0.14, 0, 1)
        if (q >= 1) continue
        g.globalAlpha = (1 - q) * Math.min(1, (1 - full) * 2)
        // the ones that stay breathe: now it looks like wings
        const flap = calm ? 1 : 0.86 + 0.14 * Math.cos(this.clock * 1.6 + b.h * 40) - Math.sin(q * 3.14) * 0.6
        const up = calm ? 0 : q * 30
        g.setTransform(flap, 0, 0, 1, X(x0 + b.x), Y(y0 - b.y + up))
        g.drawImage(b.c, -b.c.width / 2, -b.c.height * 0.52)
      }
      // and from very close, some of them are plainly what they are
      const close = ease((p.thin - 0.35) / 0.3)
      if (close > 0) p.made.bits.forEach((b, i) => { if (b.h > p.thin && i % 2) { g.globalAlpha = close; this.swarm.peep(g, X(x0 + b.x), Y(y0 - b.y), calm ? 0.9 : 0.72 + 0.26 * Math.cos(this.clock * 1.5 + i), k, 25) } })
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.globalAlpha = 1
      // now and then one of them forgets, and shows its own colours
      if (!calm && p.thin < 0.1 && p.made.bits.length) {
        const s = this.clock / 1.9 + n * 0.37
        const b = p.made.bits[(Math.floor(s) * 7 + n * 5) % p.made.bits.length]
        this.swarm.peep(g, X(x0 + b.x), Y(y0 - b.y), Math.sin(Math.min(1, (s % 1) * 1.6) * 3.14), k)
      }
    })
    const pic = this.frames12[this.frame()]
    if (pic) for (const c of this.cats) {
      if (!c.on || c === this.last || c.x < V.a - 50 || c.x > V.z + 50) continue
      const a = c.gone ? (c.gone < 0.22 ? 1 - c.gone / 0.22 : 0) : this.phase === 'after' ? 0 : this.inks(c)
      if (a > 0) this.cat(pic, c.x, this.lane, c.side < 0, a)
    }
    if (this.real) {
      const r = this.real
      const p = this.josie[this.pose()] ?? pic
      if (p) this.cat(r.walk && this.frames12.length ? this.frames12[Math.floor(r.walk * 12) % this.frames12.length] : p, r.x, r.asleep ? -33 : this.lane, r.asleep ? false : r.walk ? r.to > r.x : this.side < 0, r.a)
    }
    this.swarm.draw(g, V)
    // the lights of the corridor fall on all this too
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = this.dark
    for (const z of this.zones) {
      z.dim += clamp((z.el.classList.contains('is-on') ? 0 : 1) - z.dim, -0.035, 0.035)
      if (z.dim <= 0 || z.b < V.a - 60 || z.a > V.z + 60) continue
      g.globalAlpha = z.dim
      g.fillRect(X(z.a), 0, (z.b - z.a) * k, el.height)
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }
  private cat(p: HTMLCanvasElement, x: number, y: number, flip: boolean, a: number) {
    const { g } = this.cv
    const V = this.view
    const k = V.v * V.dpr
    g.globalAlpha = a
    g.setTransform(flip ? -1 : 1, 0, 0, 1, Math.round(x * k - V.ox * V.dpr), Math.round(V.gy * V.dpr - y * k))
    const q = Math.round(350 * CAT * k), r = Math.round(310 * CAT * k)
    g.drawImage(p, Math.round((-150 / 350) * q), Math.round((-300 / 310) * r), q, r)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = 1
  }

  // ---------------------------------------------------------------- the one that is a cat
  private side: 1 | -1 = 1
  private pose(): string {
    const r = this.real!
    if (r.asleep) return 'sleep'
    if (r.walk) return 'stand'
    if (r.pet > 0) return 'blink'
    if (this.w.calm) return 'front'
    const T = (this.clock - r.t) % 15
    return T < 1.6 ? 'front' : T < 3 ? 'left' : T < 4.6 ? 'right' : T < 5.2 ? 'front' : T < 9 ? (T % 0.8 < 0.4 ? 'lick' : 'lick2') : T < 11.4 ? 'front' : T < 11.6 ? 'blink' : T < 13.4 ? 'right' : 'front'
  }
  private sit(dt: number) {
    const r = this.real!
    r.a = Math.min(1, r.a + dt * 3)
    r.pet = Math.max(0, r.pet - dt)
    if (!r.pet && this.purr) { this.purr.stop(); this.purr = null }
    const d = r.to - r.x
    if (Math.abs(d) < 1 || this.w.calm) { if (r.walk) r.t = this.clock; r.x = r.to; r.walk = 0; return }
    r.x += Math.sign(d) * Math.min(Math.abs(d), 95 * dt)
    r.walk = r.walk + (95 * dt / CAT) * (0.6 / 78) + 1e-4
  }

  // ---------------------------------------------------------------- the button in the middle
  /** Never at a door: there the button is always the door's own. */
  private offer(pos: number) {
    const door = this.w.doors.some((d) => Math.abs(d - pos) < 80)
    let want: 'fill' | 'sign' | 'pet' | 'real' | null = null
    if (!door && !this.pouring && this.phase !== 'wave') {
      const by = Math.abs(pos - this.fx) < 84
      if (by && this.level < 0.05) want = 'fill'
      else if (by && this.ended && getNote('408.fed', 0) !== getNote('408.sign', 0)) want = 'sign'
      else if (this.ended && this.real && !this.real.walk && !this.real.pet && Math.abs(this.real.x - pos) < 112) want = 'real'
      else if (this.phase === 'on' && this.pets < 3 && this.pick(pos)) want = 'pet'
    }
    if (want === this.asked) return
    this.asked = want
    const { t } = this
    if (!want) return this.w.act(null)
    this.w.act({ fill: t.fill, sign: t.sign, pet: t.pet, real: t.pet }[want], () => {
      this.asked = null
      this.w.act(null)
      if (want === 'fill') this.also(this.fill())
      else if (want === 'sign') this.sign()
      else if (want === 'real') this.stroke()
      else {
        const c = this.pick(this.w.pos())
        if (!c) return
        this.fly(c, true)
        this.pets++
        this.live.textContent = t.flew
        cap({ en: 'small wings', 'pt-BR': 'asas pequenas' })
        if (this.pets === 1) this.also(this.wait(900).then(() => this.say('flew', () => this.phase === 'on')))
      }
    })
  }
  private pick(pos: number): Cat | null {
    let best: Cat | null = null
    for (const c of this.cats) if (c.on && !c.gone && c.a > 0.8 && this.inks(c) > 0.7 && Math.abs(c.x - pos) < 74 && (!best || Math.abs(c.x - pos) < Math.abs(best.x - pos))) best = c
    return best
  }
  private stroke() {
    this.real!.pet = 3.4
    call('trill')
    this.purr ??= makePurr()
    this.purr?.set(0.8)
    this.also(this.say('ours'))
  }
  private sign() {
    setNote('408.sign', getNote('408.fed', 0))
    if (today().d) keep({ s: true })
    sfx('caneta', { vol: 0.4 })
    this.visits(true)
  }

  // ---------------------------------------------------------------- Nilo
  private balloon: HTMLElement | null = null
  /** One line after the other; a line nobody needs any more is not said. */
  private say(key: Key, still: () => boolean = () => true): Promise<void> {
    const go = async () => {
      this.guard()
      if (!still()) return
      const text = SAY[key][this.w.L === 'en' ? 0 : 1]
      const b = (this.balloon = document.createElement('p'))
      b.className = 'wa-say we-say is-up'
      b.setAttribute('role', 'status')
      const n = document.createElement('b')
      n.textContent = 'Nilo'
      b.append(n, ` ${text}`)
      this.layer.append(b)
      const x = this.w.guardX
      const fit = () => {
        const v = this.view.v
        const [a, z] = this.w.seen()
        const half = b.offsetWidth / 2 / v
        const on = clamp(x, a + half + 9, z - half - 9)
        b.style.left = `calc(${on.toFixed(1)} * var(--v))`
        // on a phone, whoever speaks from off the screen speaks above what is happening here
        b.style.bottom = `calc(${z - a < 500 && (x < a || x > z) ? 352 : 262} * var(--v))`
        b.style.setProperty('--tail', `${(clamp(x - on + half, 14 / v, half * 2 - 14 / v) * v).toFixed(0)}px`)
      }
      fit()
      const off = this.w.onStep(fit)
      const t = this.wait(1000 + text.length * 52)
      t.catch(() => {})
      try {
        const v = await voice(`408.${key}`, { through: 'dry' })
        this.guard()
        if (v.on) { this.ends.add(v.stop); await v.done; this.ends.delete(v.stop); await this.wait(500) } else await t
      } finally { off(); b.classList.remove('is-up'); window.setTimeout(() => b.remove(), 240) }
      await this.wait(260)
    }
    const p = this.talk.then(go)
    this.talk = p.catch(() => {})
    return p
  }
  /** His back flat against the wall. */
  private afraid(on: boolean) {
    const svg = this.w.world.querySelector('.wa-g svg')
    if (!svg) return
    this.calmBack ??= svg.innerHTML
    svg.innerHTML = on ? man(0, 0, { h: 100, coat: '#e0702c', hat: 'none', s: 3, hr: 3, hair: 'curly', a: 74, b: -74, f: -1 }) : this.calmBack
  }
  private calmBack: string | null = null

  // ---------------------------------------------------------------- sound
  /** Paper wings, many and soft: noise that opens and shuts at the pace of several of them. */
  private sound() {
    if (!this.hum) {
      if (!isStarted() || isMuted()) return
      let gain: GainNode | null = null
      let ctx: AudioContext | null = null
      const stop = bed((c, out, noise) => {
        ctx = c
        const n = noise()
        const f = c.createBiquadFilter()
        f.type = 'bandpass'
        f.frequency.value = 1500
        f.Q.value = 0.5
        gain = c.createGain()
        gain.gain.value = 0
        const beat = c.createGain()
        beat.gain.value = 0.5
        const all = [[6.3, 0.22], [8.9, 0.17], [11.7, 0.11]].map(([hz, d]) => { const o = c.createOscillator(); const k = c.createGain(); o.frequency.value = hz; k.gain.value = d; o.connect(k).connect(beat.gain); o.start(); return o })
        n.connect(f).connect(beat).connect(gain).connect(out)
        n.start()
        return { nodes: [n, ...all] }
      })
      this.hum = { set: (k) => { if (gain && ctx) gain.gain.setTargetAtTime(k, ctx.currentTime, 0.25) }, stop }
    }
    const quiet = this.clock < this.quietUntil
    this.hum.set(quiet ? 0 : Math.min(1, this.swarm.busy / 110) * 0.34 + (this.phase === 'on' ? 0.02 : 0))
  }

  // ---------------------------------------------------------------- the night
  async run() {
    const { w } = this
    const k = today()
    if (!this.alone || k.r) return this.rest()
    // it began, and nobody was here when it ended: they found the sugar
    if (k.t && Date.now() - k.t > REST * 1000) { keep({ r: 'sugar' }); return this.rest() }
    const again = !!k.t
    if (!again) keep({ t: Date.now() })
    const start = again ? k.t : Date.now()
    w.stage.classList.add('is-ev', 'e4-on')
    this.off.push(() => w.stage.classList.remove('is-ev', 'e4-on'))
    this.lie(again)
    this.afraid(true)
    this.off.push(() => this.afraid(false))
    if (again) { this.clock = 6; this.pot(Math.max(1, 8 - Math.floor(((Date.now() - start) / 1000 / REST) * 8))) }
    this.also(this.paintCats())
    this.also(this.frames((dt) => this.tick(dt)))
    // whoever talks to him now gets no small talk
    const ask = (e: Event) => {
      const g = (e.target as Element).closest?.('.wa-g')
      if (!g || this.phase === 'after') return
      e.stopPropagation()
      e.preventDefault()
      w.go(w.guardX + (w.pos() < w.guardX ? -84 : 84))
      if (!this.balloon?.isConnected) this.also(this.say('hint', () => this.phase === 'on'))
    }
    w.world.addEventListener('click', ask, true)
    this.off.push(() => w.world.removeEventListener('click', ask, true))
    await this.wait(700)
    this.live.textContent = again ? this.t.again : this.t.start
    const on = () => this.phase === 'on' && !this.pouring
    if (!again) {
      this.also(this.say('open', on))
      this.also((async () => {
        await this.frames(() => this.cats.filter((c) => c.on && !c.gone && c.x > this.view.a && c.x < this.view.z).length > 1)
        await this.wait(1400)
        await this.say('line', () => on() && !this.pets)
      })())
    }
    let told = again
    const slow = stuck(() => { told = true; this.also(this.say('hint', on)) }, { after: 24, times: 2, when: on })
    this.off.push(() => slow.stop())
    let took = 0
    await this.frames((dt) => {
      if (this.phase !== 'on' || this.pouring) return true
      // whoever is walking is never idle, and may have gone past the trolley without seeing what it was for
      if (!told && took > 26) { told = true; this.also(this.say('hint', on)) }
      // sachet by sachet, they eat what they found
      took += dt
      const left = Date.now() - start < REST * 1000 ? Math.max(1, 8 - Math.floor(((Date.now() - start) / 1000 / REST) * 8)) : 0
      if (left < this.sugar) { this.pot(left); this.carry() }
      // somebody with the can in the hand is not hurried
      return left === 0 && took > 6 && Math.abs(w.pos() - this.fx) > 150
    })
    slow.stop()
    if (this.pouring || this.phase !== 'on') return
    keep({ r: 'sugar' })
    await this.undo(clamp(w.pos(), w.lift, w.W), false)
  }
  /** One of them flies off with a sachet. */
  private carry() {
    const x = this.w.guardX + 72
    if (x < this.view.a || x > this.view.z || this.w.calm) return
    const f = this.swarm.add(x, 24, { load: true, vy: 90, to: 20 })
    if (f) this.swarm.set(f, 'out', x + 500, 330, 20)
  }

  /** The can tips, the water climbs in the glass, and the first one lands. */
  private async fill() {
    if (this.pouring) return
    this.pouring = true
    const { w, trolley } = this
    // beside the glass, so that it can be seen filling up
    if (Math.abs(w.pos() - this.fx) < 84) w.go(this.fx - 60)
    const was = this.phase
    const can = trolley.querySelector<SVGGElement>('.e4-can')!
    const jet = trolley.querySelector<SVGPathElement>('.e4-jet')!
    setNote('408.fed', yuleNow().getTime())
    setNote('408.n', getNote('408.n', 0) + 1)
    if (today().d) keep({ r: 'fed' })
    const tip = (k: number) => can.setAttribute('transform', `translate(${(14 * k).toFixed(1)} ${(-46 * k).toFixed(1)}) rotate(${(34 * k).toFixed(1)} 33 66)`)
    await this.frames(((a) => (dt: number) => { a = w.calm ? 1 : Math.min(1, a + dt * 2.4); tip(ease(a)); return a >= 1 })(0))
    sfx('despeja', { vol: 0.5 })
    let one = false
    await this.frames((dt) => {
      const k = Math.min(1, this.level + dt * (w.calm ? 0.9 : 0.56))
      this.water(k)
      jet.setAttribute('d', k < 0.97 ? `M80 27V${(73 - 43 * k).toFixed(0)}` : 'M0 0')
      if (k > 0.55 && !one) { one = true; const f = this.swarm.add(this.fx - 70, 170, { vx: 40 }); if (f) this.perch(f, 0) }
      return k >= 1
    })
    sfx('agua', { vol: 0.2 })
    await this.frames(((a) => (dt: number) => { a = w.calm ? 0 : Math.max(0, a - dt * 2.4); tip(ease(a)); return a <= 0 })(1))
    sfx('copo', { vol: 0.25 })
    if (was === 'on') { await this.wait(500); this.pouring = false; return this.undo(this.fx, true) }
    // the corridor was already itself: they only come to drink
    for (let i = 1; i < 11; i++) { const f = this.swarm.add(i % 2 ? this.view.a - 20 : this.view.z + 20, 190 + Math.random() * 140); if (f) { this.perch(f, i); f.wait = Math.random() * 1.2 } }
    this.live.textContent = this.t.quiet
    await this.wait(2200)
    this.pouring = false
    this.ended = true
    this.also(this.say('after'))
    this.credit(this.fx)
  }
  private static SPOTS = [[62, 76], [110, 76], [86, 74], [74, 78], [98, 78], [70, 23], [102, 24], [118, 79], [12, 79], [64, 52], [108, 46]]
  private perch(f: Fly, i: number) {
    const [x, y] = Night.SPOTS[i % Night.SPOTS.length]
    this.swarm.set(f, 'perch', this.fx + CART + x - 65, 112 - y, 13)
  }

  /** Everything that was a lie flies away, from the far doors to here. */
  private async undo(x: number, fed: boolean) {
    const { w, swarm, t } = this
    const V = this.view
    this.phase = 'wave'
    this.mid = x
    const far = Math.max(x - V.a, V.z - x) + 170
    this.front = far
    // one of the cats in the line does not come undone
    const free = clamp(this.clear(w.pos()), V.a + 40, V.z - 40)
    const home = fed ? x + 46 : Math.abs(free - w.pos()) < 60 ? free + 78 : free
    this.side = home > w.pos() ? 1 : -1
    let one: Cat | null = null
    if (!w.calm) for (const c of this.cats) if (c.on && !c.gone && c.x > V.a && c.x < V.z && (!one || Math.abs(c.x - home) < Math.abs(one.x - home))) one = c
    this.last = one
    this.real = one ? { x: one.x, to: home, a: 1, walk: 0.001, pet: 0, asleep: false, t: this.clock } : { x: w.calm ? home : home > x ? V.z + 40 : V.a - 40, to: home, a: w.calm ? 0 : 1, walk: w.calm ? 0 : 0.001, pet: 0, asleep: false, t: this.clock }
    swarm.mid = [clamp(x, V.a + 60, V.z - 60), 290]
    // whoever was round the glass goes up with the rest
    swarm.flies.forEach((f) => { if (f.mode === 'join' || f.mode === 'hide') { swarm.set(f, 'free'); f.life = 0; f.alpha = Math.max(f.alpha, 0.6) } })
    cap({ en: 'hundreds of paper wings', 'pt-BR': 'centenas de asas de papel' })
    sfx('asas-papel', { vol: 0.34 })
    const secs = V.z - V.a < 500 ? 1.5 : 2.4
    let owed = 0
    await this.frames((dt) => {
      this.front -= (far / secs) * dt
      // the colour of the wall was wings too: they let go along the edge
      if (!w.calm && this.skins.length) for (owed += dt * (swarm.cap > 200 ? 34 : 24); owed > 1; owed--) for (const s of [-1, 1]) {
        const at = x + s * this.front
        if (at > V.a - 10 && at < V.z + 10) swarm.add(at, 20 + Math.random() * 380, { size: 26, to: 20, vx: -s * 60, vy: 40 + Math.random() * 60 })
      }
      return this.front <= 0
    })
    this.front = 0
    if (w.calm) await this.wait(600)
    this.phase = 'after'
    this.pot(0)
    this.skins.flat().forEach((e) => (e.style.opacity = '0'))
    this.afraid(false)
    w.stage.classList.remove('e4-on')
    this.live.textContent = fed ? t.end : t.calmed
    // a second of silence
    this.quietUntil = this.clock + 1.1
    await this.wait(1100)
    // ---- one word at a time
    const words = fed ? t.words : [t.words[1]]
    for (const [i, s] of words.entries()) {
      const cat = i === 2
      let spot = this.blank()
      // an open room fills the wall of a small screen: they wait a little for the visitor to walk on, and let it be
      if (!spot) { let t = 0; await this.frames((dt) => (t += dt) > 7 || !!(spot = this.blank())) }
      if (!spot) continue
      const [a, z, low, top] = spot
      const d = Math.min((z - a - 16) / (s.length * 6 - 1), 620 / V.v / (s.length * 6 - 1), 13, (top - low) / 7.6)
      const half = (s.length * 6 - 1) * d * 0.5
      const cx = clamp(cat && this.real ? this.real.x : (a + z) / 2, a + half + 8, z - half - 8)
      const cy = Math.min(Math.max(292, low + d * 0.7) + d * 3, top - d * 3.9)
      // whoever has no place in the word keeps out of it
      swarm.mid = [clamp(cx, a + 60, z - 60), cy + d * 3 + 40]
      swarm.ring = [Math.max(120, half * 1.1), 0.09]
      if (!i) { const need = Math.max(...words.map((q) => dots(q).length)) + 14; let n = 0; swarm.leave(V, () => n++ < need); if (!fed && !w.calm) await this.wait(1300) }
      swarm.write(s, cx, cy, d)
      this.live.textContent = t.wrote.replace('{w}', s)
      await this.wait(w.calm ? 3000 : 3100)
      swarm.scatter()
      await this.wait(w.calm ? 450 : 380)
    }
    // some stay to drink
    if (fed) { const free = swarm.flies.filter((f) => f.mode !== 'perch').sort((a, b) => Math.abs(a.x - this.fx) - Math.abs(b.x - this.fx)); for (let i = 1; i < 11 && free[i]; i++) this.perch(free[i], i) }
    swarm.leave(V)
    if (w.calm) swarm.flies.forEach((f) => f.mode === 'free' && (f.mode = 'hide'))
    this.ended = true
    await this.wait(700)
    w.stage.classList.remove('is-ev')
    await this.say(fed ? 'after' : 'sugar')
    if (fed) await this.say('coffee')
    const spot = this.blank()
    const beside = spot && (w.pos() < spot[0] || w.pos() > spot[1])
    this.credit(fed ? this.fx : beside ? (spot[0] + spot[1]) / 2 : this.clear(w.pos(), true))
  }
  /** The closest place with no door behind it. `wall`: and no poster either. */
  private clear(x: number, wall = false) {
    const all = this.w.doors.map((d) => d + 165).filter((_, i) => !wall || i % 2 === 0)
    return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))
  }
  /** Where a word can be read: [from, to, low, top]. Never over a room that stands open, nor over its name. */
  private blank(): [number, number, number, number] | null {
    let [a, z] = this.w.seen()
    const [low, top] = this.room()
    const { v, gy } = this.view
    // dark wings do not show on a dark wall: under the lamps that are on, if there is width for it
    const lit = this.zones.filter((o) => o.el.classList.contains('is-on') && o.b > a && o.a < z)
    const [la, lz] = [Math.max(a, ...(lit.length ? [Math.min(...lit.map((o) => o.a))] : [])), Math.min(z, ...(lit.length ? [Math.max(...lit.map((o) => o.b))] : []))]
    if ((lz - la) * v > 330) [a, z] = [la, lz]
    const at = [...this.w.world.querySelectorAll('.wa-d')].findIndex((e) => e.classList.contains('is-on'))
    if (at < 0) return [a, z, low, top]
    const x = this.w.doors[at]
    const [p, q] = x - a > z - x ? [a, x - 162] : [x + 162, z]
    if ((q - p) * v > 300) return [p, q, low, top]
    const name = this.w.world.querySelector('.wa-d.is-on .wa-pl')!.getBoundingClientRect().top - this.w.stage.getBoundingClientRect().top
    const over = (gy - name) / v
    return (top - over) * v > 44 ? [a, z, over, top] : null
  }
  /** The free piece of wall over the sheet, in units over the floor line. */
  private room(): [number, number] {
    const { v, gy } = this.view
    const s = this.page
    const up = this.w.stage.querySelector<HTMLElement>('.wa-h')?.offsetHeight ?? 60
    return [(gy - (s.offsetParent ? s.getBoundingClientRect().top - this.w.stage.getBoundingClientRect().top : gy - 246 * v)) / v, (gy - up) / v]
  }
  /** Whose story this is, on paper, on the wall. */
  private credit(x: number) {
    if (this.layer.querySelector('.e4-end')) return
    const e = document.createElement('section')
    e.className = 'e4-end'
    e.style.left = `calc(${x} * var(--v))`
    e.innerHTML = `<p>${this.t.credit}</p><a href="/scp/408">${this.t.file}</a>`
    e.querySelector('a')!.addEventListener('focus', (ev) => { this.w.stage.scrollLeft = 0; if ((ev.target as Element).matches(':focus-visible')) this.w.go(x, true) })
    this.layer.append(e)
    // it starts where all of it can be read, unless a room is open there
    const [a, z] = this.w.seen()
    const half = (e.offsetWidth / 2 + 6) / this.view.v
    if (z - a >= half * 2 && !this.w.world.querySelector('.wa-d.is-on')) x = clamp(x, a + half, z - half)
    // on a phone it moves aside a little, so that all of it can be read from where the visitor stands
    const fit = () => { const [a, z] = this.w.seen(); const half = (e.offsetWidth / 2 + 6) / this.view.v; e.style.left = `calc(${(z - a < half * 2 ? x : clamp(clamp(x, a + half, z - half), x - 90, x + 90)).toFixed(1)} * var(--v))` }
    fit()
    const [low, top] = this.room()
    // the floor line is 50 units over the line people walk on
    e.style.bottom = `calc(${Math.min(Math.max(low, 246) + 54, top + 50 - e.offsetHeight / this.view.v).toFixed(1)} * var(--v))`
    this.off.push(this.w.onStep(fit))
  }

  /** The same day later, and the days after: the trolley, less water every day, and whoever is still thirsty. */
  private async rest() {
    this.phase = 'after'
    const n = since()
    const fresh = today().r === 'fed'
    this.ended = n >= 0 && n < 7
    if (fresh) {
      this.real = { x: this.fx, to: this.fx, a: 1, walk: 0, pet: 0, asleep: true, t: 0 }
      this.also(this.paintCats())
    }
    if (this.ended) {
      for (let i = 0; i < Math.max(2, 10 - n * 2); i++) { const f = this.swarm.add(this.fx, 60, { size: 13, alpha: 1 }); if (f) { this.perch(f, i); f.x = f.tx; f.y = f.ty } }
      this.live.textContent = this.t.quiet
    }
    if (today().r) this.credit(fresh ? this.fx : this.clear(this.fx, true))
    await this.frames((dt) => this.tick(dt))
  }
  end() {
    if (this.dead) return
    this.stop()
    this.off.forEach((f) => f())
    if (this.asked) this.w.act(null)
    this.asked = null
  }
}

function start(w: Corridor, alone: boolean): () => void {
  const n = new Night(w, alone)
  n.also(n.run())
  return () => n.end()
}
/** The whole thing, on the day of it; and for the rest of that day, what is left. Returns how to take it away. */
export function play408(host: Corridor): () => void {
  if (forced) { forced = false; setNote('408.day', null); setNote('408.fed', 0) }
  return start(host, true)
}
/** Only what is left, beside what happens on another day. */
export const stay408 = (host: Corridor) => start(host, false)
