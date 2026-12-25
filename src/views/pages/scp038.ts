// SCP-038: a tree that grows another of whatever touches its bark. One gesture, always the same: hold a thing against
// the trunk. What changes is what comes back: a perfect key, a daisy that will not last, a piece of a piano that ends in
// bark, and, because the mister is broken and somebody has to water by hand, the glove that kept the visitor from being next.
import './scp038.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { telexTick } from '../../audio/sound'
import { GONE, Time } from '../scene-time'
import { crown, draw, drawer, glove, half, piano, plan, SHARE, SIZE, sprayer, timer, trolley, trunk, wall, type Kind, type Plan } from './scp038-art'
import { ABOUT, BAN, CONTAIN, HERE, OURS, SAY, T, WHO, type Banned, type SayId } from './scp038-lines'

type Small = 'choc' | 'key' | 'daisy'
type End = 'low' | 'high'
type Stage = 'desk' | 'piano' | 'water' | 'glove' | 'end'
const SMALL: Small[] = ['choc', 'key', 'daisy']
const DAYS = 14
interface State { stage: Stage; copied: Small[]; drawer: boolean; day: number; ends: End[]; wet: number[]; ban: Banned[] }
interface Thing { kind: Small; copy: boolean; x: number; y: number; el: HTMLButtonElement; hand: number; busy: boolean }
interface Fruit { kind: Kind | End; side: -1 | 1; at: number; k: number; x: number; y: number; cx: number; cy: number; el?: HTMLButtonElement; early?: boolean; nod: number }
const fresh = (): State => ({ stage: 'desk', copied: [], drawer: false, day: 1, ends: [], wet: [0, 0, 0, 0, 0, 0], ban: [] })
/** What the page was doing: for a change of language or of calm mode, which build it again, and for whoever left half way. */
let left: { at: number; s: State } | null = null

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ease = (k: number) => k * k * (3 - 2 * k)
const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) })

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.tv')
  const cv = $<HTMLCanvasElement>('.tv-cv')
  const g = cv.getContext('2d')!
  const sayP = $('.tv-say')
  const sr = $('.tv-sr')
  const memo = $('.tv-memo')
  const list = $('.tv-memo ul')
  const againB = $<HTMLButtonElement>('.tv-again')
  const trunkB = $<HTMLButtonElement>('.tv-trunk')
  const lightB = $<HTMLButtonElement>('.tv-light')
  const pianoB = $<HTMLButtonElement>('.tv-piano')
  const sprayB = $<HTMLButtonElement>('.tv-spray')
  const tm = new Time()
  const S: State = left && (left.s.stage !== 'end' || performance.now() - left.at < 500) ? left.s : fresh()
  const again = !S.copied.length && S.stage === 'desk' && getNote<Banned[]>('038.memo', []).length > 0
  left = null
  const FONT = "'Sofia Sans', system-ui, sans-serif"

  // ------------------------------------------------ measures and layers
  let P: Plan = plan(innerWidth, innerHeight)
  let dpr = 1
  let back = canvas(1, 1)
  let dry = canvas(1, 1)
  let lush = canvas(1, 1)
  let mask = canvas(1, 1)
  let shine = canvas(1, 1)
  const cloth = new Map<string, HTMLCanvasElement>()
  /** A thing drawn once. `green`: before it ripens. */
  const sprite = (k: Kind | End, green: boolean) => {
    const id = k + (green ? '-g' : '')
    let c = cloth.get(id)
    if (c) return c
    const z = (k === 'low' || k === 'high' ? P.pu : P.u) * dpr
    const [w, h] = SIZE[k]
    c = canvas((w + 24) * z, (h + 24) * z)
    const q = c.getContext('2d')!
    q.setTransform(z, 0, 0, z, c.width / 2, c.height / 2)
    draw(q, k)
    if (green) {
      q.globalCompositeOperation = 'source-atop'
      q.fillStyle = 'rgb(122 166 74 / 0.9)'
      q.fillRect(-w, -h, w * 2, h * 2)
    }
    cloth.set(id, c)
    return c
  }
  const things: Thing[] = []
  const fruits: Fruit[] = []
  let shift = 0 // the trolley, on its way out
  let open = S.drawer ? 1 : 0
  let lid = 1
  let shake = 0
  let dusk = 0
  let broken = 0
  const pia = { on: false, x: 0, y: 0, up: 0, held: false }
  const spr = { on: false, x: 0, y: 0, held: false, f: -1, run: false, back: 0 }
  let hand: { x: number; y: number; k: number } | null = null
  let lushAll = 0
  const drops: { x: number; y: number; u: number; v: number; t: number }[] = []
  const falling: { x: number; y: number; t: number; s: number }[] = []
  const lit: { f: Fruit; i: number; t: number }[] = []

  const desk = (t: Thing): [number, number] => {
    const i = SMALL.indexOf(t.kind)
    const cell = (P.R - P.L - 24) / 6
    return [P.L + 12 + cell * (i * 2 + 0.5 + (t.copy ? 0.94 : 0.06)), P.desk + 1 - (SIZE[t.kind][1] / 2) * P.u]
  }
  const pianoHome = (): [number, number] => [P.W >= 1360 && !P.tall ? P.W - 306 : P.W - (P.tall ? 6 : Math.max(28, P.W * 0.035)) - (SIZE.piano[0] / 2) * P.pu, P.floor - (SIZE.piano[1] / 2) * P.pu + (P.tall ? 4 : 18)]
  const sprayHome = (): [number, number] => (P.tall ? [44, P.floor - 42] : [Math.max(96, P.W * 0.13), P.floor - 210])
  const wide = (f: Fruit) => SIZE[f.kind].map((v) => v * (f.kind === 'low' || f.kind === 'high' ? P.pu : P.u)) as [number, number]
  /** Where a fruit hangs, from where the thing touched. */
  const seat = (f: Fruit) => {
    const [w, h] = wide(f)
    f.cy = mix(P.top, P.foot, f.at)
    f.cx = P.cx + f.side * (half(P, f.cy) - 5)
    if (f.kind === 'low' || f.kind === 'high') {
      // on a narrow screen the whole piano stands right below, so the piece has to hang clear of it
      const roof = pianoHome()[1] - (SIZE.piano[1] / 2) * P.pu - 16
      f.y = P.tall ? Math.min(P.top + h * 0.95, roof - h / 2) : P.foot - h / 2 - 136 * P.u // the glove will want the bark below it
      f.cy = f.y
      f.x = P.cx + f.side * (half(P, f.y) + w / 2 - 7)
      return
    }
    f.x = clamp(P.cx + f.side * (half(P, f.cy) + w / 2 + (P.tall ? 10 : 26)), w / 2 + 6, P.W - w / 2 - 6)
    f.y = f.cy + h * 0.42
  }
  const patches = (): [number, number, number][] => {
    const c = P.crown
    const r = Math.max(70, c.a * 0.4)
    const s = P.tall ? P.W * 0.25 : P.tw * 1.05
    return [[c.x - c.a * 0.58, c.y, r], [c.x, c.y - c.b * 0.1, r], [c.x + c.a * 0.58, c.y, r], [c.x, c.y + c.b * 0.62, r], [P.cx - s, P.foot + 4, 74], [P.cx + s, P.foot + 4, 74]]
  }
  const size = () => {
    const b = stage.getBoundingClientRect()
    P = plan(b.width, b.height)
    root.classList.toggle('is-tall', P.tall)
    dpr = Math.min(devicePixelRatio || 1, P.tall ? 2 : 1.5)
    cv.width = Math.round(P.W * dpr)
    cv.height = Math.round(P.H * dpr)
    cloth.clear()
    back = canvas(cv.width, cv.height)
    const q = back.getContext('2d')!
    q.setTransform(dpr, 0, 0, dpr, 0, 0)
    wall(q, P)
    trunk(q, P)
    const ch = P.crown.y + P.crown.b * 1.35 + 40
    const layer = (wet: boolean) => {
      const c = canvas(cv.width, ch * dpr)
      const z = c.getContext('2d')!
      z.setTransform(dpr, 0, 0, dpr, 0, 0)
      crown(z, P, wet)
      return c
    }
    dry = layer(false)
    lush = layer(true)
    mask = canvas(P.W / 2, ch / 2)
    shine = canvas(cv.width / 2, (ch * dpr) / 2)
    S.wet.slice(0, 4).forEach((w, i) => w >= 1 && soak(patches()[i][0], patches()[i][1], patches()[i][2] * 1.1, 1))
    things.forEach((t) => !t.hand && ([t.x, t.y] = desk(t)))
    fruits.forEach(seat)
    if (!pia.held) [pia.x, pia.y] = pianoHome()
    if (!spr.held) [spr.x, spr.y] = sprayHome()
    stage.style.setProperty('--floor', `${P.floor}px`)
    place()
    paint()
  }
  const soak = (x: number, y: number, r: number, a: number) => {
    const q = mask.getContext('2d')!
    const b = q.createRadialGradient(x / 2, y / 2, 0, x / 2, y / 2, r / 2)
    b.addColorStop(0, `rgb(0 0 0 / ${a})`)
    b.addColorStop(0.6, `rgb(0 0 0 / ${a * 0.8})`)
    b.addColorStop(1, 'rgb(0 0 0 / 0)')
    q.fillStyle = b
    q.fillRect(0, 0, mask.width, mask.height)
    const z = shine.getContext('2d')!
    z.globalCompositeOperation = 'copy'
    z.drawImage(mask, 0, 0, shine.width, shine.height)
    z.globalCompositeOperation = 'source-in'
    z.drawImage(lush, 0, 0, shine.width, shine.height)
  }

  // ------------------------------------------------ the picture, only when something changed
  let asked = 0
  const paint = () => {
    if (!asked && !tm.dead) asked = requestAnimationFrame(() => ((asked = 0), show()))
  }
  const put = (c: HTMLCanvasElement, x: number, y: number, z = 1) => g.drawImage(c, x - (c.width / dpr / 2) * z, y - (c.height / dpr / 2) * z, (c.width / dpr) * z, (c.height / dpr) * z)
  const fruit = (f: Fruit) => {
    const [w, h] = wide(f)
    const big = f.kind === 'low' || f.kind === 'high'
    if (big) {
      const k = ease(f.k)
      const x0 = f.side > 0 ? f.x - w / 2 - 12 : f.x + w / 2 + 12
      const cut = (q: number) => (g.beginPath(), g.rect(x0, f.y - h, f.side * (w + 24) * q, h * 2), g.clip())
      g.save()
      cut(k)
      put(sprite(f.kind, true), f.x, f.y)
      g.restore()
      g.save()
      cut(clamp(k * 1.3 - 0.3, 0, 1))
      put(sprite(f.kind, false), f.x, f.y)
      g.restore()
      // it holds on by a few fingers of wood
      g.lineCap = 'round'
      for (let i = 0; i < 4; i++) {
        const y = f.y - h * 0.36 + (i * h) / 4.6
        g.strokeStyle = i % 2 ? '#6d4335' : '#54302a'
        g.lineWidth = 7 * P.pu + 2
        g.beginPath()
        g.moveTo(P.cx + f.side * (half(P, y) - 12), y - 6)
        g.quadraticCurveTo(P.cx + f.side * (half(P, y) + 4), y - 4, P.cx + f.side * (half(P, y) + (10 + (i % 2) * 9) * k), y + 3)
        g.stroke()
      }
      for (const l of lit) if (l.f === f) {
        const k0 = (SIZE.piano[0] - 20) / 35
        const px = (-SIZE.piano[0] / 2 + 10 + (l.i + 0.5) * k0 + (f.kind === 'low' ? 1 : -1) * (SIZE.piano[0] - SIZE.low[0]) / 2) * P.pu
        g.fillStyle = '#ffd46b'
        g.fillRect(f.x + px - (k0 * P.pu) / 2, f.y + (-SIZE.piano[1] / 2 + 100) * P.pu, k0 * P.pu, 11 * P.pu)
      }
      return
    }
    const s = 0.1 + 0.9 * ease(clamp(f.k / 0.8, 0, 1))
    const hx = f.x
    const hy = f.y - h / 2
    g.strokeStyle = '#54302a'
    g.lineCap = 'round'
    g.lineWidth = 4.5 * P.u + 1
    const kx = mix(f.cx, hx, Math.min(1, f.k * 2.2))
    const ky = mix(f.cy, hy + 4, Math.min(1, f.k * 2.2))
    g.beginPath()
    g.moveTo(f.cx - f.side * 6, f.cy + 4)
    g.quadraticCurveTo(mix(f.cx, kx, 0.6), f.cy - 16 * P.u * Math.min(1, f.k * 3), kx, ky)
    g.stroke()
    g.save()
    g.translate(kx, ky - 4)
    g.rotate(f.nod)
    g.save()
    g.scale(s, s)
    put(sprite(f.kind, true), 0, h / 2)
    g.restore()
    const r = clamp((f.k - 0.42) / 0.58, 0, 1) * Math.hypot(w, h) * 1.1
    if (r > 0) {
      g.beginPath()
      g.arc(0, 0, r, 0, 7)
      g.clip()
      g.scale(s, s)
      put(sprite(f.kind, false), 0, h / 2)
    }
    g.restore()
    g.fillStyle = '#4c8f4f'
    g.beginPath()
    g.ellipse(kx - f.side * 7, ky - 8, 10 * P.u * Math.min(1, f.k * 2), 4.4 * P.u, f.side * -0.5, 0, 7)
    g.fill()
  }
  /** The visitor's arm, always from below the picture. */
  const arm = (x: number, y: number, part: 'back' | 'thumb', z: number) => {
    const ox = mix(x, P.cx, 0.35)
    g.save()
    g.translate(x, y)
    g.rotate(clamp(Math.atan2(x - ox, P.H + 260 - y), -0.5, 0.5))
    g.scale(z, z)
    glove(g, { part, sleeve: part === 'back' })
    g.restore()
  }
  const thing = (t: Thing) => {
    g.save()
    const [, h] = SIZE[t.kind]
    if (t.hand) arm(t.x, t.y + h * 0.4 * P.u, 'back', P.u * 0.95)
    g.translate(t.x + (t.hand ? 0 : shift), t.y)
    g.scale(P.u, P.u)
    const k = (S.day - 1) / (DAYS - 1)
    if (t.kind === 'daisy') draw(g, 'daisy', t.copy ? k : k * 0.12)
    else draw(g, t.kind)
    g.restore()
    if (t.hand) arm(t.x, t.y + h * 0.4 * P.u, 'thumb', P.u * 0.95)
  }
  const show = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.drawImage(back, 0, 0, P.W, P.H)
    S.wet.slice(4).forEach((w, i) => {
      if (w <= 0) return
      const [x, y] = patches()[4 + i]
      g.fillStyle = `rgb(66 32 26 / ${0.75 * Math.min(1, w)})`
      g.beginPath()
      g.ellipse(x, y + 1, (P.tall ? 62 : 104), 7, 0, 0, 7)
      g.fill()
    })
    // the pipe of the mister runs across the ceiling and comes down into the leaves
    g.fillStyle = '#3f8f87'
    g.fillRect(0, 22, P.W, 9)
    g.fillStyle = '#7cc0b6'
    g.fillRect(0, 23, P.W, 2.5)
    for (const i of [-0.6, 0, 0.6]) {
      g.fillStyle = '#2d6f6b'
      g.fillRect(P.cx + i * P.crown.a - 7, 28, 14, 13)
      g.fillRect(P.cx + i * P.crown.a - 11, 38, 22, 5)
    }
    g.save()
    g.translate(P.cx, P.top)
    g.rotate(shake)
    g.translate(-P.cx, -P.top)
    const lh = dry.height / dpr
    g.drawImage(dry, 0, 0, P.W, lh)
    if (S.stage !== 'desk' && S.stage !== 'piano') g.drawImage(shine, 0, 0, P.W, lh)
    if (lushAll > 0) (g.globalAlpha = lushAll), g.drawImage(lush, 0, 0, P.W, lh), (g.globalAlpha = 1)
    g.restore()
    if (broken > 0) {
      g.fillStyle = '#e9fbff'
      for (const [i, d] of [[-0.6, 0.2], [0, 0.7], [0.6, 0.45]]) if (broken < 1) (g.beginPath(), g.ellipse(P.cx + i * P.crown.a, 44 + ((broken * 3 + d) % 1) * 46, 2.4, 4, 0, 0, 7), g.fill())
    }
    fruits.forEach(fruit)
    if (shift > -P.W) {
      g.save()
      g.translate(shift, 0)
      trolley(g, P, { open, day: S.day, cap: lid, word: T.day[L].replace('{n}', String(Math.round(S.day))), font: FONT })
      g.restore()
      things.filter((t) => !t.hand).forEach(thing)
    }
    if (spr.on && !spr.held) {
      // on a shelf when there is a wall for one, on the floor when there is not
      if (!P.tall) {
        g.fillStyle = '#8c4555'
        g.fillRect(spr.x - 34, spr.y + 71, 8, 26)
        g.fillRect(spr.x + 26, spr.y + 71, 8, 26)
        g.fillStyle = '#fffaf5'
        g.fillRect(spr.x - 52, spr.y + 70, 104, 9)
      }
      g.save()
      g.translate(spr.x, spr.y)
      g.scale(P.tall ? 0.95 : 1.2, P.tall ? 0.95 : 1.2)
      sprayer(g, -1)
      g.restore()
    }
    if (pia.on) {
      const w = SIZE.piano[0] * P.pu
      const top = pia.y - (SIZE.piano[1] / 2) * P.pu
      g.strokeStyle = '#5b6468'
      g.lineWidth = 4
      g.setLineDash([7, 4])
      g.beginPath()
      for (const s of [-1, 1]) (g.moveTo(pia.x + s * w * 0.36, top + 4), g.lineTo(pia.x, top - 62 * P.pu - 16))
      g.moveTo(pia.x, top - 62 * P.pu - 16)
      g.lineTo(pia.x, -10)
      g.stroke()
      g.setLineDash([])
      g.fillStyle = '#e0b02e'
      g.beginPath()
      g.arc(pia.x, top - 62 * P.pu - 16, 8, 0, 7)
      g.fill()
      g.save()
      g.translate(pia.x, pia.y)
      g.scale(P.pu, P.pu)
      piano(g)
      g.restore()
    }
    things.filter((t) => t.hand).forEach(thing)
    if (spr.held) {
      const z = P.tall ? 0.95 : 1.2
      arm(spr.x, spr.y + 44 * z, 'back', z * 0.86)
      g.save()
      g.translate(spr.x, spr.y)
      g.scale(z, z)
      sprayer(g, spr.f)
      g.restore()
      arm(spr.x, spr.y + 44 * z, 'thumb', z * 0.86)
    }
    if (hand) arm(hand.x, hand.y, 'back', P.u), arm(hand.x, hand.y, 'thumb', P.u)
    g.fillStyle = 'rgb(232 251 255 / 0.9)'
    for (const d of drops) (g.beginPath(), g.arc(d.x, d.y, 1.3 + d.t * 1.8, 0, 7), g.fill())
    for (const l of falling) {
      g.save()
      g.translate(l.x + Math.sin(l.t * 7 + l.s) * 16, l.y + l.t * 190)
      g.rotate(l.t * 4 + l.s)
      g.fillStyle = `rgb(74 122 85 / ${clamp(2.4 - l.t * 1.5, 0, 1)})`
      g.beginPath()
      g.ellipse(0, 0, 5, 11, 0, 0, 7)
      g.fill()
      g.restore()
    }
    if (dusk > 0) (g.fillStyle = `rgb(58 16 44 / ${dusk * 0.62})`), g.fillRect(0, 0, P.W, P.H)
  }
  const go = (ms: number, f: (k: number) => void) => {
    let t = 0
    const all = reduced ? Math.min(ms, 260) : ms
    return tm.frames((dt) => {
      t += dt * 1000
      f(clamp(t / all, 0, 1))
      paint()
      return t >= all
    })
  }

  // ------------------------------------------------ the buttons lie over the picture
  const sit = (b: HTMLElement, x: number, y: number, w: number, h: number) => {
    const [a, c] = [Math.max(44, w), Math.max(44, h)]
    b.style.width = `${a}px`
    b.style.height = `${c}px`
    b.style.transform = `translate(${x - a / 2}px, ${y - c / 2}px)`
  }
  function place() {
    for (const t of things) sit(t.el, t.x, t.y, SIZE[t.kind][0] * P.u, SIZE[t.kind][1] * P.u)
    for (const f of fruits) if (f.el) sit(f.el, f.x, f.y, ...wide(f))
    const m = P.tall ? P.desk - 90 * P.u : P.foot
    const t0 = mix(P.top, P.foot, bare() * 0.8)
    sit(trunkB, P.cx, (t0 + m) / 2, half(P, P.top + 60) * 2, m - t0)
    const t = timer(P)
    sit(lightB, t.x + t.w / 2, t.y + t.h / 2, t.w, t.h)
    sit(pianoB, pia.x, pia.y, SIZE.piano[0] * P.pu, SIZE.piano[1] * P.pu)
    sit(sprayB, spr.x, spr.y, 64, 84)
  }
  let keyed = false
  /** One hand for all: follows from where it took hold; a touch without moving is a tap; Enter is a tap too. */
  const grab = (b: HTMLElement, o: { tap(x: number, y: number): void; start?(): boolean; move?(x: number, y: number): void; end?(): void }) => {
    let id = -1
    let from = [0, 0]
    let far = false
    let quiet = 0
    b.addEventListener('pointerdown', (e) => {
      if (id >= 0 || e.button) return
      id = e.pointerId
      from = [e.clientX, e.clientY]
      far = false
      keyed = false
      if (o.move) b.setPointerCapture(id)
    })
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id || !o.move) return
      const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]]
      if (!far) {
        if (Math.hypot(dx, dy) < 6) return
        if (o.start && !o.start()) return void (id = -1)
        far = true
        stage.classList.add('is-held')
      }
      o.move(dx, dy)
    })
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      quiet = performance.now()
      stage.classList.remove('is-held')
      if (far) o.end?.()
      else if (e.type === 'pointerup') {
        const r = stage.getBoundingClientRect()
        o.tap(e.clientX - r.left, e.clientY - r.top)
      }
    }
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', up)
    b.addEventListener('click', (e) => {
      if (performance.now() - quiet < 500) return
      keyed = e.detail === 0
      const r = b.getBoundingClientRect()
      const s = stage.getBoundingClientRect()
      o.tap(r.left - s.left + r.width / 2, r.top - s.top + r.height / 2)
    })
  }
  const button = (label: string, cls: string) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = `tv-b ${cls}`
    b.setAttribute('aria-label', label)
    return b
  }

  // ------------------------------------------------ Dr. Klein
  let speaking: Promise<void> = Promise.resolve()
  let turn = 0
  let next = ''
  const say = (id: SayId): Promise<void> => {
    // whoever is quick does not have to hear everything that was waiting
    next = id
    speaking = speaking.then(async () => {
      if (next !== id && (id.startsWith('h-') || id === 'choc' || id === 'key')) return
      const me = ++turn
      sayP.innerHTML = `<b>${esc(WHO[L])}</b> <span>${esc(SAY[id][L])}</span>`
      sayP.classList.add('is-on')
      root.classList.add('has-said')
      hush({ f: 1500, q: 0.7, dur: 0.12, vol: 0.02 })
      const v = await voice(`038.${id}`, { through: 'pa', pan: 0.3 })
      if (tm.dead) return v.stop()
      await tm.wait(v.on ? v.seconds * 1000 + 200 : 900 + SAY[id][L].length * 42)
      tm.also(tm.wait(5200).then(() => void (me === turn && sayP.classList.remove('is-on'))))
    })
    tm.also(speaking)
    return speaking.catch((e) => { if (e !== GONE) throw e })
  }
  const tell = (t: string) => (sr.textContent = t)

  // ------------------------------------------------ the memo grows a line for everything copied
  const forbid = (b: Banned, quiet = false) => {
    if (S.ban.includes(b) && !quiet) return
    if (!S.ban.includes(b)) S.ban.push(b)
    memo.hidden = false
    root.classList.add('has-grown')
    if ([...list.children].some((o) => o.textContent === BAN[b][L])) return
    const li = document.createElement('li')
    list.append(li)
    const t = BAN[b][L]
    if (quiet || reduced) return void (li.textContent = t)
    li.innerHTML = `<span aria-hidden="true"></span><span class="sr-only">${esc(t)}</span>`
    let i = 0
    const type = async () => {
      while (i < t.length) {
        await tm.wait(46)
        i++
        ;(li.firstElementChild as HTMLElement).textContent = t.slice(0, i)
        if (i % 2 && !P.tall) telexTick()
      }
      li.textContent = t
    }
    tm.also(type())
  }

  // ------------------------------------------------ bark
  const thud = (hard = 1) => {
    note({ f: 96 * (1 / hard + 0.4), to: 58, dur: 0.16, vol: 0.09 * hard, type: 'sine' })
    hush({ f: 520, to: 260, q: 1.2, dur: 0.12, vol: 0.05 * hard })
    if (reduced) return
    for (let i = 0; i < 2 + hard * 2; i++) falling.push({ x: P.cx + (Math.random() - 0.5) * P.crown.a * 1.2, y: P.top - 40 - Math.random() * 60, t: 0, s: Math.random() * 6 })
    tm.also(go(1700, (k) => {
      shake = Math.sin(k * Math.PI * 5) * 0.0065 * hard * (1 - k) ** 2
      falling.forEach((l) => (l.t += 1 / 60))
      if (k === 1) (shake = 0), falling.splice(0, 99)
    }))
  }
  const creak = (side: number, long: number) => {
    for (let i = 0; i < 9; i++) hush({ f: 240 + i * 46, to: 300 + i * 60, q: 9, dur: 0.16, vol: 0.05, at: (i * long) / 9000 + Math.random() * 0.08, pan: side * 0.3 })
    note({ f: 130, to: 261, dur: long / 1000, vol: 0.022, type: 'triangle', attack: 0.4, pan: side * 0.3 })
    cap(T.capGrow, side * 0.4)
  }
  /** The first stretch of bark that the leaves do not cover. */
  const bare = () => (P.tall ? 0.16 : 0.32)
  const free = (kind: Kind | End, side: -1 | 1, at: number) => {
    const f: Fruit = { kind, side, at: clamp(at, bare(), 0.9), k: 0, x: 0, y: 0, cx: 0, cy: 0, nod: 0 }
    const [w, h] = wide(f)
    const low = P.tall && S.stage === 'desk' ? P.desk - 8 : P.floor - 14
    const ok = () => (seat(f), f.y + h / 2 < low && fruits.every((o) => o.side !== side || Math.abs(o.x - f.x) > (w + wide(o)[0]) / 2 || Math.abs(o.y - f.y) > (h + wide(o)[1]) / 2 + 4))
    const a = f.at
    for (let i = 0; i < 40 && !ok(); i++) f.at = clamp(a + ((i % 2 ? 1 : -1) * Math.ceil((i + 1) / 2)) / 22, bare() - 0.04, 0.92)
    seat(f)
    return f
  }
  const grow = async (f: Fruit, to = 1) => {
    if (!fruits.includes(f)) fruits.push(f)
    const big = f.kind === 'low' || f.kind === 'high'
    const ms = big ? 3600 : 2500
    const k0 = f.k
    creak(f.side, ms * (to - k0))
    await go(ms * (to - k0), (k) => (f.k = mix(k0, to, k)))
  }
  const swing = (f: Fruit) => reduced || tm.also(go(900, (k) => (f.nod = Math.sin(k * Math.PI * 4) * 0.1 * (1 - k) ** 2)))

  const ripe = (f: Fruit) => {
    const kind = f.kind as Kind
    const b = button(T.pick[kind][L], 'is-fruit')
    f.el = b
    if (kind === 'glove') grab(b, { tap: () => tm.also(shakeHands(f)) })
    else {
      let t: Thing | null = null
      let at = [0, 0]
      grab(b, {
        tap: () => tm.also(pick(f)),
        start: () => {
          t = unhook(f)
          at = [t.x, t.y]
          armed = false
          return true
        },
        move: (dx, dy) => t && carry(t, at[0] + dx, at[1] + dy),
        end: () => t && tm.also(drop(t).then(() => got(t!))),
      })
    }
    $('.tv-fruits').append(b)
    place()
    tell(T.grew[kind][L])
    if (keyed) b.focus({ preventScroll: true })
    help.ok()
  }
  /** Off the branch, and into the hand. */
  const unhook = (f: Fruit): Thing => {
    fruits.splice(fruits.indexOf(f), 1)
    const kind = f.kind as Small
    let t = things.find((o) => o.kind === kind && o.copy)
    if (!t) things.push((t = make(kind, true)))
    t.x = f.x
    t.y = f.y
    t.hand = 1
    note({ f: 420, to: 180, dur: 0.07, vol: 0.05, type: 'square' })
    hush({ f: 2600, to: 900, q: 1, dur: 0.1, vol: 0.05 })
    const el = f.el
    if (el) {
      el.style.opacity = '0'
      f.el = undefined
      // it is under the finger until the finger goes up
      tm.also(tm.wait(0).then(() => (document.activeElement === el && keyed ? t!.el.focus({ preventScroll: true }) : 0)))
      window.addEventListener('pointerup', () => setTimeout(() => el.remove()), { once: true })
      if (keyed) setTimeout(() => el.remove(), 60)
    }
    paint()
    return t
  }
  const home = async (t: Thing) => {
    const [x0, y0] = [t.x, t.y]
    const [x1, y1] = desk(t)
    await go(clamp(Math.hypot(x1 - x0, y1 - y0) * 1.1, 220, 620), (k) => {
      const e = ease(k)
      t.x = mix(x0, x1, e)
      t.y = mix(y0, y1, e) - Math.sin(e * Math.PI) * 26
    })
    t.hand = 0
    ;[t.x, t.y] = desk(t)
    note({ f: t.kind === 'key' ? 1900 : 300, to: t.kind === 'key' ? 1500 : 210, dur: 0.06, vol: 0.03 })
    place()
    paint()
  }
  const pick = async (f: Fruit) => {
    const t = unhook(f)
    t.busy = true
    await home(t)
    t.busy = false
    got(t)
  }
  const got = (t: Thing) => {
    if (t.kind === 'daisy' && lid === 1) {
      void say('daisy')
      sfx('trinco', { vol: 0.35 })
      tm.also(go(520, (k) => (lid = 1 - ease(k))).then(() => {
        lightB.disabled = false
        if (keyed) lightB.focus({ preventScroll: true })
      }))
    }
    if (t.kind === 'key' && !S.drawer) t.el.setAttribute('aria-label', T.copy.key[L])
    onward()
  }

  // ------------------------------------------------ holding a thing against it
  let armed = true
  const near = (t: Thing) => {
    const [w, h] = SIZE[t.kind]
    const low = P.tall ? P.desk - h * 0.72 * P.u : P.foot + 10
    return t.y > P.top - 10 && t.y < low && Math.abs(t.x - P.cx) < half(P, clamp(t.y, P.top, P.foot)) + w * 0.34 * P.u
  }
  const touch = (t: Thing) => {
    const f = free(t.kind, t.x < P.cx ? -1 : 1, (t.y - P.top) / (P.foot - P.top) - 0.05)
    thud(0.8)
    root.classList.add('has-grown')
    help.ok()
    tm.also(grow(f).then(() => {
      swing(f)
      ripe(f)
      if (S.copied.includes(t.kind)) return
      S.copied.push(t.kind)
      forbid(t.kind)
      if (t.kind !== 'daisy') void say(t.kind)
    }))
  }
  const carry = (t: Thing, x: number, y: number) => {
    t.hand = 1
    t.x = clamp(x, 10, P.W - 10)
    t.y = clamp(y, 40, P.H - 20)
    const n = near(t)
    if (n && armed && fruits.length < 6) touch(t)
    armed = !n
    place()
    paint()
  }
  const inDrawer = (t: Thing) => {
    const d = drawer(P)
    return t.x > d.x - 24 && t.x < d.x + d.w + 24 && t.y + SIZE.key[1] * 0.4 * P.u > d.y - 6 && t.y < d.y + d.h + 20
  }
  const drop = async (t: Thing) => {
    t.busy = true
    if (t.kind === 'key' && !S.drawer && inDrawer(t)) await unlock(t)
    await home(t)
    t.busy = false
  }
  const reach = async (t: Thing) => {
    // without dragging: the hand takes it there and back
    t.busy = true
    t.hand = 1
    const [x0, y0] = [t.x, t.y]
    const side = P.tall ? (fruits.filter((f) => f.side < 0).length <= fruits.filter((f) => f.side > 0).length ? -1 : 1) : -1
    const y1 = mix(P.top, P.foot, P.tall ? 0.2 + 0.1 * SMALL.indexOf(t.kind) : 0.36 + 0.13 * SMALL.indexOf(t.kind))
    const x1 = P.cx + side * (half(P, y1) + SIZE[t.kind][0] * 0.3 * P.u)
    await go(560, (k) => ((t.x = mix(x0, x1, ease(k))), (t.y = mix(y0, y1, ease(k)) - Math.sin(k * Math.PI) * 20)))
    if (fruits.length < 6) touch(t)
    await tm.wait(reduced ? 80 : 240)
    await home(t)
    t.busy = false
  }
  const unlock = async (t: Thing) => {
    S.drawer = true
    t.hand = 1
    const d = drawer(P)
    const [x0, y0] = [t.x, t.y]
    const [x1, y1] = [d.x + d.w / 2 - 4 * P.u, d.y + d.h * 0.32 - 40 * P.u]
    await go(360, (k) => ((t.x = mix(x0, x1, ease(k))), (t.y = mix(y0, y1, ease(k)))))
    sfx('chave', { vol: 0.5, pan: -0.3 })
    await tm.wait(420)
    sfx('gaveta', { vol: 0.5, pan: -0.3 })
    tell(T.open[L])
    tm.also(go(560, (k) => (open = ease(k))))
    things.forEach((o) => o.kind === 'key' && o.copy && o.el.setAttribute('aria-label', T.thing.key[L]))
    help.ok()
    void say('drawer').then(onward)
  }
  function make(kind: Small, copy: boolean): Thing {
    const el = button((copy ? T.copy : T.thing)[kind][L], 'is-thing')
    const t: Thing = { kind, copy, x: 0, y: 0, el, hand: 0, busy: false }
    ;[t.x, t.y] = desk(t)
    let at = [0, 0]
    grab(el, {
      tap: () => {
        if (t.busy || shift) return
        if (kind === 'key' && copy && !S.drawer) {
          t.busy = true
          tm.also(unlock(t).then(() => home(t)).then(() => void (t.busy = false)))
        } else tm.also(reach(t))
      },
      start: () => {
        if (t.busy || shift) return false
        at = [t.x, t.y]
        armed = !near(t)
        return true
      },
      move: (dx, dy) => carry(t, at[0] + dx, at[1] + dy),
      end: () => tm.also(drop(t)),
    })
    $('.tv-things').append(el)
    return t
  }

  // ------------------------------------------------ two weeks on a rail
  const setDay = (d: number) => {
    // days do not come back
    if (lid > 0 || d <= S.day) return
    const was = Math.round(S.day)
    // when it reads the last day, it is the last day
    S.day = d >= DAYS - 0.5 ? DAYS : d
    const n = Math.round(S.day)
    if (n !== was) {
      note({ f: 520 + n * 18, dur: 0.04, vol: 0.03, type: 'triangle' })
      lightB.setAttribute('aria-valuenow', String(n))
      lightB.setAttribute('aria-valuetext', T.day[L].replace('{n}', String(n)))
      help.ok()
    }
    paint()
    if (S.day >= DAYS) {
      lightB.disabled = true
      for (let i = 0; i < 7; i++) note({ f: 700 + Math.random() * 500, to: 1100, dur: 0.05, vol: 0.016, at: 0.2 + i * 0.16 })
      void say('days').then(onward)
    }
  }
  const dayAt = (cx: number) => {
    const t = timer(P)
    return 1 + ((cx - stage.getBoundingClientRect().left - t.a) / (t.b - t.a)) * 13
  }
  let pulling = false
  let off = 0
  lightB.addEventListener('pointerdown', (e) => {
    if (lightB.disabled) return
    lightB.setPointerCapture(e.pointerId)
    pulling = true
    // the knob stays under the finger that took it
    const d = dayAt(e.clientX)
    off = Math.abs(d - S.day) < 2.4 ? S.day - d : 0
    setDay(d + off)
  })
  lightB.addEventListener('pointermove', (e) => { if (pulling) setDay(dayAt(e.clientX) + off) })
  for (const n of ['pointerup', 'pointercancel']) lightB.addEventListener(n, () => (pulling = false))
  lightB.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, PageUp: 7, End: 13 }[e.key]
    if (!d) return
    e.preventDefault()
    setDay(Math.round(S.day) + d)
  })
  lightB.addEventListener('click', (e) => { if (e.detail === 0) setDay(Math.round(S.day) + 1) })

  let moving = false
  function onward() {
    if (moving || S.stage !== 'desk' || S.copied.length < 3 || !S.drawer || S.day < DAYS) return
    moving = true
    tm.also(speaking.then(() => tm.wait(700)).then(toPiano))
  }

  // ------------------------------------------------ the piano
  const toPiano = async () => {
    S.stage = 'piano'
    root.dataset.st = 'piano'
    lightB.disabled = true
    // what is still hanging goes with the trolley
    for (const f of [...fruits]) f.el?.remove(), fruits.splice(fruits.indexOf(f), 1)
    things.forEach((t) => (t.el.hidden = true))
    lightB.hidden = true
    sfx('metal', { vol: 0.2, pan: -0.5 })
    hush({ f: 300, to: 200, q: 2, dur: 1.1, vol: 0.05, pan: -0.5 })
    await go(1100, (k) => (shift = -(P.R + 40) * k * k))
    shift = -P.W * 2
    await arrive()
    void say('piano')
  }
  const arrive = async () => {
    pia.on = true
    const [x1, y1] = pianoHome()
    sfx('corrente', { vol: 0.45, pan: 0.5 })
    await go(1500, (k) => {
      const e = 1 - (1 - k) ** 3
      pia.x = x1 + (1 - e) * (P.W * 0.45)
      pia.y = y1 - Math.sin(e * Math.PI) * 24
    })
    pianoB.hidden = false
    ;[pia.x, pia.y] = [x1, y1]
    place()
    paint()
    if (keyed) pianoB.focus({ preventScroll: true })
  }
  const span = () => half(P, clamp(pia.y, P.top, P.foot)) + (SIZE.piano[0] / 2) * P.pu
  let pArmed = true
  const knock = (side: -1 | 1) => {
    // the end that touches is the end that grows
    const kind: End = side > 0 ? 'low' : 'high'
    thud(1.6)
    for (const i of side > 0 ? [0, 3, 5] : [30, 32, 34]) key(i, 0.03)
    const had = fruits.find((f) => f.kind === kind)
    if (had) return
    help.ok()
    const f = free(kind, side, clamp((pia.y - 40 - P.top) / (P.foot - P.top), 0.1, 0.7))
    tm.also(grow(f).then(async () => {
      S.ends.push(kind)
      crack(side)
      tell((kind === 'low' ? T.grewLow : T.grewHigh)[L])
      forbid('piano')
      keysOf(f)
      if (S.ends.length === 1) {
        await say('cut')
        await tm.wait(7000)
        await fail()
      } else await say('both').then(fail)
    }))
  }
  const crack = (side: number) => {
    hush({ f: 1900, to: 300, q: 0.8, dur: 0.14, vol: 0.12, pan: side * 0.3 })
    note({ f: 170, to: 70, dur: 0.12, vol: 0.08, type: 'square', pan: side * 0.3 })
    cap(T.capStop, side * 0.4)
  }
  const swingTo = async (x: number, y: number, ms: number) => {
    const [x0, y0] = [pia.x, pia.y]
    await go(ms, (k) => ((pia.x = mix(x0, x, ease(k))), (pia.y = mix(y0, y, ease(k)))))
  }
  let pBusy = false
  const lift = (): number => pianoHome()[1] - 20
  const tapPiano = async () => {
    if (pBusy) return
    pBusy = true
    pia.held = true
    const side: -1 | 1 = S.ends.includes('low') || fruits.some((f) => f.kind === 'low') ? -1 : 1
    sfx('corrente', { vol: 0.3, pan: side * 0.4 })
    if (side < 0) await swingTo(P.cx - span() - 14, lift(), 1300)
    await swingTo(P.cx + side * (span() - 3), lift(), 620)
    knock(side)
    await tm.wait(260)
    await swingTo(P.cx + side * (span() + 12), lift(), 300)
    await swingTo(...pianoHome(), side < 0 ? 1300 : 600)
    pia.held = false
    pBusy = false
    place()
  }
  let pAt = [0, 0]
  grab(pianoB, {
    tap: () => tm.also(tapPiano()),
    start: () => {
      if (pBusy) return false
      pAt = [pia.x, pia.y]
      pArmed = true
      pia.held = true
      sfx('corrente', { vol: 0.35, pan: 0.4 })
      return true
    },
    move: (dx, dy) => {
      const w = (SIZE.piano[0] / 2) * P.pu
      pia.x = clamp(pAt[0] + dx, P.tall ? w * 0.3 : w + 8, P.W - (P.tall ? w * 0.3 : w + 8))
      pia.y = clamp(pAt[1] + dy, P.top + 20, pianoHome()[1])
      const d = Math.abs(pia.x - P.cx) - span()
      if (d < 0 && pArmed) (pArmed = false), knock(pia.x < P.cx ? -1 : 1)
      else if (d > 3) pArmed = true
      place()
      paint()
    },
    end: () => {
      pBusy = true
      tm.also(swingTo(...pianoHome(), 520).then(() => {
        pia.held = pBusy = false
        thudFloor()
        place()
      }))
    },
  })
  const thudFloor = () => note({ f: 80, to: 48, dur: 0.18, vol: 0.09 })
  const WHITE = [0, 2, 4, 5, 7, 9, 11]
  function key(i: number, vol = 0.07) {
    const f = 32.7 * 2 ** (Math.floor(i / 7) + 1 + WHITE[i % 7] / 12)
    note({ f, dur: 1.1, vol, type: 'triangle', attack: 0.004, pan: (i - 17) / 40 })
    note({ f: f * 2.004, dur: 0.5, vol: vol * 0.35, type: 'sine', attack: 0.003, pan: (i - 17) / 40 })
  }
  const keysOf = (f: Fruit) => {
    const low = f.kind === 'low'
    const n = Math.floor(35 * SHARE) - 1
    const first = low ? 0 : 35 - n
    const b = button((low ? T.playLow : T.playHigh)[L], 'is-keys')
    f.el = b
    let last = -1
    const press = (i: number) => {
      if (i === last) return
      last = i
      key(i)
      const l = { f, i, t: 0 }
      lit.push(l)
      paint()
      tm.also(tm.wait(200).then(() => (lit.splice(lit.indexOf(l), 1), paint())))
    }
    const at = (e: PointerEvent) => {
      const r = b.getBoundingClientRect()
      press(first + clamp(Math.floor(((e.clientX - r.left) / r.width) * n), 0, n - 1))
    }
    let on = false
    b.addEventListener('pointerdown', (e) => ((on = true), (last = -1), b.setPointerCapture(e.pointerId), at(e)))
    b.addEventListener('pointermove', (e) => on && at(e))
    for (const q of ['pointerup', 'pointercancel']) b.addEventListener(q, () => (on = false))
    let k = first - 1
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (!d) return
      e.preventDefault()
      k = clamp(k + d, first, first + n - 1)
      last = -1
      press(k)
    })
    b.addEventListener('click', (e) => {
      if (e.detail) return
      k = k >= first + n - 1 ? first : k + 1
      last = -1
      press(k)
    })
    $('.tv-fruits').append(b)
    place()
  }

  // ------------------------------------------------ watering by hand
  const fail = async () => {
    if (spr.on) return
    spr.on = true
    sfx('vapor', { vol: 0.25 })
    tm.also(go(2600, (k) => (broken = k)))
    ;[spr.x, spr.y] = sprayHome()
    sprayB.hidden = false
    place()
    paint()
    await say('mister')
  }
  const toWater = () => {
    if (S.stage === 'water') return
    S.stage = 'water'
    root.dataset.st = 'water'
    pianoB.hidden = true
    if (!pia.on) return
    sfx('corrente', { vol: 0.35, pan: 0.5 })
    const y0 = pia.y
    tm.also(go(1300, (k) => (pia.y = y0 - (P.H + 100) * k * k)).then(() => ((pia.on = false), paint())))
  }
  let seed: Fruit | null = null
  let done = false
  const wetAt = (dt: number) => {
    const f = spr.x > P.cx + 20 ? 1 : spr.x < P.cx - 20 ? -1 : spr.f
    spr.f = f
    const z = P.tall ? 0.95 : 1.2
    const [nx, ny] = [spr.x - f * 38 * z, spr.y - 15 * z]
    const [ax, ay] = [nx - f * 58, ny - 10]
    // near the soil it runs down
    const low = spr.y > P.foot - 90
    if (!reduced || drops.length < 14) for (let i = 0; i < 3; i++) drops.push({ x: nx, y: ny, u: -f * (120 + Math.random() * 130), v: -70 + Math.random() * 90, t: 0 })
    if (ay < P.crown.y + P.crown.b * 1.4) soak(ax, ay, Math.max(80, P.crown.a * 0.3), 0.16)
    patches().forEach(([x, y, r], i) => {
      if (S.wet[i] >= 1) return
      if (i < 4 ? Math.hypot(ax - x, ay - y) > r : !low || Math.abs(ax - x) > r) return
      S.wet[i] += dt * 1.9
      if (S.wet[i] >= 1) {
        S.wet[i] = 1
        help.ok()
        note({ f: 620 + i * 70, to: 760 + i * 70, dur: 0.16, vol: 0.03, type: 'sine' })
      }
    })
    if (!seed && spr.y > P.top + 10 && spr.y < P.foot && Math.abs(spr.x - P.cx) < half(P, spr.y) + 8) lean(spr.x < P.cx ? -1 : 1, spr.y + 30)
    if (!done && S.wet.every((w) => w >= 1)) {
      done = true
      tm.also(watered())
    }
  }
  /** The glove brushed the bark. A bud, for now. */
  const lean = (side: -1 | 1, y: number) => {
    seed = free('glove', side, (y - P.top) / (P.foot - P.top) - 0.25)
    thud(0.5)
    tm.also(grow(seed, 0.16))
  }
  const run = async () => {
    if (spr.run) return
    spr.run = true
    let hiss = 0
    await tm.frames((dt) => {
      if (spr.held && !done) {
        wetAt(dt)
        if ((hiss -= dt) < 0) (hiss = 0.16), hush({ f: 5200, to: 3600, q: 0.6, dur: 0.18, vol: 0.022, pan: clamp((spr.x - P.cx) / P.W, -0.5, 0.5) })
      }
      for (const d of drops) (d.t += dt * 1.6), (d.x += d.u * dt), (d.y += d.v * dt), (d.v += 320 * dt)
      for (let i = drops.length; i--; ) if (drops[i].t > 1) drops.splice(i, 1)
      paint()
      return !spr.held && !drops.length
    })
    spr.run = false
  }
  const putBack = async () => {
    const [x0, y0] = [spr.x, spr.y]
    const [x1, y1] = sprayHome()
    await go(420, (k) => ((spr.x = mix(x0, x1, ease(k))), (spr.y = mix(y0, y1, ease(k)))))
    spr.held = false
    place()
    paint()
  }
  let sBusy = false
  let sAt = [0, 0]
  const moveSpray = (x: number, y: number) => {
    spr.x = clamp(x, 24, P.W - 24)
    spr.y = clamp(y, 60, P.floor + 10)
    place()
    paint()
  }
  const aim = (i: number): [number, number] => {
    const [x, y] = patches()[i]
    const z = P.tall ? 0.95 : 1.2
    // stand on the outer side of the patch, the way an arm would
    const f = i === 0 || i === 4 ? -1 : i === 1 || i === 3 ? (i === 1 ? -1 : 1) : 1
    return [clamp(x + f * (38 * z + 58), 30, P.W - 30), i < 4 ? y + 10 + 15 * z : P.foot - 20]
  }
  const auto = async () => {
    // one patch for each Enter, or for each tap on the sprayer
    if (sBusy || done) return
    const i = S.wet.findIndex((w) => w < 1)
    if (i < 0) return
    sBusy = true
    toWater()
    spr.held = true
    tm.also(run())
    const [x0, y0] = [spr.x, spr.y]
    const [x1, y1] = aim(i)
    await go(520, (k) => moveSpray(mix(x0, x1, ease(k)), mix(y0, y1, ease(k))))
    let t = 0
    await tm.frames((dt) => {
      // the last word belongs to the patch: narrow screens cannot always stand far enough
      if ((t += dt) > 0.9) S.wet[i] = Math.max(S.wet[i], 1), soak(patches()[i][0], patches()[i][1], patches()[i][2], 1)
      return S.wet[i] >= 1
    })
    tell(T.wet[L])
    if (!done && S.wet.every((w) => w >= 1)) (done = true), tm.also(watered())
    sBusy = false
    if (!done) tm.also(tm.wait(1500).then(() => (sBusy || done || dragging ? undefined : putBack())))
  }
  let dragging = false
  grab(sprayB, {
    tap: () => tm.also(auto()),
    start: () => {
      if (sBusy || done) return false
      toWater()
      sAt = [spr.x, spr.y]
      dragging = spr.held = true
      tm.also(run())
      return true
    },
    move: (dx, dy) => done || moveSpray(sAt[0] + dx, sAt[1] + dy),
    end: () => {
      dragging = false
      if (!done) tm.also(putBack())
    },
  })
  sprayB.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-34, 0], ArrowRight: [34, 0], ArrowUp: [0, -34], ArrowDown: [0, 34] }[e.key]
    if (!d || sBusy || done) return
    e.preventDefault()
    toWater()
    spr.held = true
    tm.also(run())
    moveSpray(spr.x + d[0], spr.y + d[1])
  })
  const watered = async () => {
    sprayB.hidden = true
    if (!seed) {
      // the last drops are on the far side, and the arm goes along the trunk to get there
      const [x0, y0] = [spr.x, spr.y]
      const y1 = mix(P.top, P.foot, 0.42)
      await go(600, (k) => moveSpray(mix(x0, P.cx + spr.f * (half(P, y1) + 4), ease(k)), mix(y0, y1, ease(k))))
      lean(spr.f as -1 | 1, y1)
      await tm.wait(300)
    }
    S.stage = 'glove'
    root.dataset.st = 'glove'
    tm.also(putBack().then(() => ((spr.on = false), paint())))
    tm.also(go(900, (k) => (lushAll = k)))
    await tm.wait(900)
    void say('glove')
    // the pieces of piano give it room
    const f = seed!
    await grow(f)
    swing(f)
    forbid('glove')
    ripe(f)
  }

  // ------------------------------------------------ the glove, and the end of the shift
  let shaking = false
  const shakeHands = async (f: Fruit) => {
    if (shaking) return
    shaking = true
    f.el?.remove()
    f.el = undefined
    const [, h] = wide(f)
    const [hx, hy] = [f.x + 4, f.y + h * 0.62]
    hand = { x: hx, y: P.H + 80, k: 0 }
    const me = hand
    await go(700, (k) => (me.y = mix(P.H + 80, hy, 1 - (1 - k) ** 3)))
    sfx('tecido', { vol: 0.4 })
    if (!reduced) await go(1300, (k) => {
      const d = Math.sin(k * Math.PI * 6) * 9 * (1 - k * 0.6)
      me.y = hy + d
      f.nod = d * 0.006
    })
    hush({ f: 2600, to: 900, q: 1, dur: 0.1, vol: 0.05 })
    const [fx, fy, cx, cy] = [f.x, f.y, f.cx, f.cy]
    await go(760, (k) => {
      const d = k * k * (P.H - hy + 140)
      me.y = hy + d
      f.y = fy + d
      f.x = fx
      f.cx = mix(cx, fx, k)
      f.cy = cy + d
    })
    fruits.splice(fruits.indexOf(f), 1)
    hand = null
    void say('held')
    await tm.wait(3600)
    await end()
  }
  const end = async () => {
    S.stage = 'end'
    fruits.forEach((f) => f.el?.remove())
    setNote('038.memo', [...S.ban])
    trunkB.hidden = true
    hush({ f: 300, to: 90, q: 1, dur: 0.6, vol: 0.05 })
    tm.also(go(1600, (k) => (dusk = ease(k))))
    await tm.wait(500)
    root.dataset.st = 'end'
    againB.hidden = false
    sfx('papel', { vol: 0.4 })
    focusEnd($('.tv-memo h2'))
  }
  againB.addEventListener('click', () => {
    const b = root.querySelector<HTMLElement>('#main')
    restart()
    b?.focus({ preventScroll: true })
  })

  // ------------------------------------------------ the bare trunk
  grab(trunkB, {
    tap: (x, y) => {
      if (fruits.some((f) => f.early) || hand || S.stage === 'glove') return void thud(0.4)
      tm.also((async () => {
        const side: -1 | 1 = x < P.cx ? -1 : 1
        const me = (hand = { x: x || P.cx, y: P.H + 60, k: 0 })
        const y1 = y + 30 * P.u
        await go(420, (k) => (me.y = mix(P.H + 60, y1, ease(k))))
        thud(0.6)
        const f = free('glove', side, (y - P.top) / (P.foot - P.top))
        f.early = true
        tm.also(grow(f).then(() => (swing(f), forbid('glove'), tell(T.grew.glove[L]), void say('early'))))
        await tm.wait(200)
        await go(420, (k) => (me.y = mix(y1, P.H + 60, ease(k))))
        hand = null
        paint()
      })())
    },
  })

  // ------------------------------------------------ help, sound, and the way in
  const hint = (): SayId | null => {
    if (S.stage === 'desk') {
      if (fruits.some((f) => f.el)) return 'h-pick'
      if (things.some((t) => t.copy && t.kind === 'key') && !S.drawer) return 'h-lock'
      if (lid === 0 && S.day < DAYS) return 'h-days'
      return S.copied.length < 3 ? 'h-touch' : null
    }
    if (S.stage === 'piano') return spr.on ? 'h-spray' : S.ends.length ? null : 'h-piano'
    if (S.stage === 'water') return 'h-water'
    return S.stage === 'glove' && fruits.some((f) => f.el && f.kind === 'glove') ? 'h-hand' : null
  }
  const help = stuck(() => { const h = hint(); if (h) void say(h) }, { after: 16, times: 12, when: () => !!hint() })
  const air: Layer[] = []
  void ctx.entered.then(() => {
    if (tm.dead) return
    air.push(loop('ventilacao', 0.12), loop('lampada', 0.05))
    if (S.stage === 'desk' && !S.copied.length && !S.ban.length) void say(again ? 'back' : 'start')
  })

  root.dataset.st = S.stage
  root.classList.remove('has-said', 'has-grown')
  S.ban.forEach((b) => forbid(b, true))
  if (again && !S.ban.length) {
    // the memo of last time is still on the wall
    getNote<Banned[]>('038.memo', []).filter((b) => BAN[b]).forEach((b) => {
      memo.hidden = false
      list.append(Object.assign(document.createElement('li'), { textContent: BAN[b][L] }))
    })
  }
  // what was already on the trolley, on the tree and on the wall, for a page built again half way
  SMALL.forEach((k) => things.push(make(k, false)))
  S.copied.forEach((k) => things.push(make(k, true)))
  if (S.copied.includes('daisy')) lid = 0
  lightB.disabled = lid > 0 || S.day >= DAYS
  lightB.setAttribute('aria-valuenow', String(Math.round(S.day)))
  lightB.setAttribute('aria-valuetext', T.day[L].replace('{n}', String(Math.round(S.day))))
  size()
  if (S.stage !== 'desk') {
    shift = -P.W * 2
    things.forEach((t) => (t.el.hidden = true))
    lightB.hidden = true
    if (S.stage === 'piano') tm.also(arrive())
    S.ends.forEach((k) => {
      const f = free(k, k === 'low' ? 1 : -1, 0.4)
      f.k = 1
      fruits.push(f)
      keysOf(f)
    })
    if (S.stage === 'piano' && S.ends.length) tm.also(tm.wait(1800).then(fail))
    if (S.stage === 'water') (spr.on = true), (sprayB.hidden = false)
    if (S.stage === 'water' && S.wet.every((w) => w >= 1)) (done = true), tm.also(watered())
    if (S.stage === 'glove') (done = true), tm.also(watered())
    if (S.stage === 'end') (lushAll = 1), tm.also(end())
    place()
  } else onward()
  const ro = new ResizeObserver(() => {
    const b = stage.getBoundingClientRect()
    if (Math.abs(b.width - P.W) > 1 || Math.abs(b.height - P.H) > 1) size()
  })
  ro.observe(stage)
  void document.fonts?.ready.then(() => !tm.dead && paint())

  let restarting = false
  const stop = () => {
    if (!restarting) left = { at: performance.now(), s: S }
    tm.stop()
    help.stop()
    ro.disconnect()
    cancelAnimationFrame(asked)
    air.forEach((l) => l.stop(0.4))
  }
  const restart = () => {
    restarting = true
    stop()
    ends.forEach((f) => f())
    main.querySelector('.tv')!.outerHTML = body(L)
    mount({ ...ctx, onEnd: (f) => ends.push(f) })
  }
  const ends: (() => void)[] = []
  ctx.onEnd(() => (restarting ? ends.forEach((f) => f()) : stop()))
}

const body = (L: PageCtx['L']) => `<section class="tv" aria-label="${esc(T.h[L])}">
  <canvas class="tv-cv" role="img" aria-label="${esc(T.stage[L])}"></canvas>
  <h1 class="tv-h">${esc(T.h[L])}</h1>
  <p class="tv-say" aria-live="polite"></p>
  <button type="button" class="tv-b tv-trunk" aria-label="${esc(T.trunk[L])}"></button>
  <div class="tv-fruits"></div>
  <div class="tv-things"></div>
  <button type="button" class="tv-b tv-light" role="slider" aria-label="${esc(T.timer[L])}" aria-valuemin="1" aria-valuemax="14" disabled></button>
  <button type="button" class="tv-b tv-piano" aria-label="${esc(T.piano[L])}" hidden></button>
  <button type="button" class="tv-b tv-spray" aria-label="${esc(T.spray[L])}" hidden></button>
  <aside class="tv-memo" hidden><h2>${esc(T.memo[L])}</h2><p>${esc(T.ban[L])}</p><ul></ul><p class="tv-sign">${esc(T.sign[L])}</p><button type="button" class="tv-again" hidden>${esc(T.again[L])}</button></aside>
  <p class="sr-only tv-sr" role="status"></p>
</section>`

export const view = () => {
  setHere(...HERE)
  return scpPage({ id: '038', body, mount, file: { about: ABOUT, contain: CONTAIN }, ours: OURS })
}
