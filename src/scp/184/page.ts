// SCP-184: a shoebox, three miniatures, the piece and a lid. The visitor lets time pass by hand and pushes a cable with a
// lens and a magnet at its tip into a box that is thirty centimetres long outside and, inside, does not end. The hand that
// measures is the one that gets lost. Taking the piece out stops it, and the box stays that size for good.
import './style.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer, type Line, type SfxOpt } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { HERE, PLACE, SAY, T, THING, x, type Say } from './lines'
import { route, areas, DOORS, fit, HOUR, holeZ, LAST, nodes, openOf, STOPS, TIP, WALLS, type Node, type Pt, type RoomId } from './plan'
import { PIECE, REACH, THINGS, type ThingId } from './things'
import { makeLens, proj, type Lens, type Placed, type View } from './lens'
import { body, OLD } from './yard'
import { rnd } from '../../views/tapes/kit'

type St = 'fill' | 'lid' | 'play' | 'name' | 'shelf' | 'again'
interface Now { items: Placed[]; piece: Pt | null; seed: number; t: number; shut: boolean; /** The piece came out, and the box has no name yet. */ out?: boolean; at: number }
interface Kept { items: Placed[]; piece: Pt; seed: number; t: number; name: string }
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (k: number) => k * k * (3 - 2 * k)
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const TOP: View = { el: 1.18, yaw: 0, ppc: 10 }
const SIDE = { el: 0.44, yaw: 0.72 }
const CABLE = 1200
/** What the tip was doing when the page was built again in another language. */
let left: { at: number; trail: [number, number, number][]; yaw: number; clock: number; held: boolean; st: St; said: Say[]; open: number } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.ar')
  const lensEl = $('.ar-lens')
  const eyeEl = $('.ar-eye')
  const fade = $<HTMLCanvasElement>('.ar-fade')
  const cm = $('.ar-cm')
  const marks = $('.ar-marks')
  const boxEl = $('.ar-box')
  const [backC, frontC] = [$<HTMLCanvasElement>('.ar-box .is-back'), $<HTMLCanvasElement>('.ar-box .is-front')]
  const standC = $<HTMLCanvasElement>('.ar-stand')
  const ring = $('.ar-ring')
  const thingsEl = $('.ar-things')
  const pieceB = $<HTMLButtonElement>('.ar-piece')
  const lidB = $<HTMLButtonElement>('.ar-lid')
  const cable = $<SVGSVGElement>('.ar-cable')
  const path = $<SVGPathElement>('.ar-cable .c0')
  const clockB = $<HTMLButtonElement>('.ar-clock')
  const doEl = $('.ar-do')
  const magB = $<HTMLButtonElement>('.ar-mag')
  const pullB = $<HTMLButtonElement>('.ar-pull')
  const nameF = $<HTMLFormElement>('.ar-name')
  const shelfEl = $('.ar-shelf')
  const sayEl = $('.ar-say')
  const sr = $('.ar-sr')

  let alive = true
  let run = 0
  let lens: Lens
  try {
    lens = makeLens($<HTMLCanvasElement>('.ar-gl'), L, reduced)
  } catch {
    root.dataset.st = 'none'
    sayEl.hidden = false
    sayEl.querySelector('b')!.textContent = T.who[L]
    sayEl.querySelector('span')!.textContent = T.nogl[L]
    return
  }
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => alive && r === run && ok()))
  }

  /** Only whoever is on the keyboard has the focus moved for them. */
  let byKey = false
  const onAny = (e: Event) => void (byKey = e.type === 'keydown')
  addEventListener('keydown', onAny, true)
  addEventListener('pointerdown', onAny, true)
  const hand0 = (el: HTMLElement) => byKey && el.focus({ preventScroll: true })

  // ------------------------------------------------ sound. Whatever starts here can be stopped here
  const stops = new Set<() => void>()
  const fx = (n: string, o: SfxOpt = {}) => {
    const s = sfx(n, o)
    stops.add(s)
    later(6000, () => stops.delete(s))
  }
  let air: Layer[] = []
  const place = (...a: [string, number][]) => {
    air.forEach((l) => l.stop())
    air = a.map(([n, v]) => loop(n, v))
  }
  /** Something knocks in there, and the walls answer. The bigger it got, the later they do. */
  const knock = (f: number, vol: number, type: OscillatorType = 'triangle', size = span()) => {
    const gap = 40 + size * 0.36
    for (let i = 0; i < 4; i++) later(i * gap, () => note({ f: f * (1 - i * 0.03), to: f * 0.8, type, dur: 0.07 + i * 0.05, vol: vol * 0.46 ** i }))
  }
  const HIT: Record<string, () => void> = {
    glass: () => { knock(2100, 0.05, 'sine'); note({ f: 3170, dur: 0.5, vol: 0.02, type: 'sine' }) },
    wood: () => knock(330, 0.1),
    brick: () => { hush({ f: 900, q: 0.8, dur: 0.05, vol: 0.12 }); knock(120, 0.09) },
    card: () => { hush({ f: 500, q: 0.7, dur: 0.07, vol: 0.12 }); knock(150, 0.06) },
    metal: () => { fx('metal', { vol: 0.2 }); knock(880, 0.03, 'sine') },
    real: () => { fx('metal', { vol: 0.35 }); knock(640, 0.05, 'sine') },
  }
  const HOME: Record<ThingId, string> = { chair: 'wood', book: 'card', cup: 'glass', clock: 'metal', lamp: 'metal', plant: 'brick' }
  let hum: (() => void) | null = null
  let humOff: (() => void) | null = null
  const buzz = (on: boolean) => {
    // a switch goes off at once; the site's own fade would carry the hum into the next page
    hum?.()
    humOff?.()
    humOff = null
    hum = on ? bed((c, out) => {
      const g = c.createGain()
      g.gain.value = 0.03
      const list = [100, 200, 300].map((f, i) => { const o = c.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; const v = c.createGain(); v.gain.value = 1 / (i + 1); o.connect(v).connect(g); o.start(); return o })
      g.connect(out)
      humOff = () => { g.gain.setTargetAtTime(0, c.currentTime, 0.03); list.forEach((o) => o.stop(c.currentTime + 0.25)) }
      return { nodes: list }
    }) : null
  }

  // ------------------------------------------------ the caretaker
  let queue: Say[] = []
  let talking = false
  let line: Line | null = null
  const said = new Set<Say>()
  const next = async () => {
    const k = queue.shift()
    if (!k) return
    talking = true
    const r = run
    const phone = k === 'couple'
    sayEl.hidden = false
    sayEl.classList.toggle('is-phone', phone)
    sayEl.querySelector('b')!.textContent = (phone ? T.phone : T.who)[L]
    sayEl.querySelector('span')!.textContent = SAY[k][L]
    root.dataset.say = k
    const v = await voice(`184.${k}`, { through: phone ? 'phone' : 'dry', pan: phone ? 0.2 : -0.25 })
    if (!alive) return v.stop()
    line = v
    if (!v.on) for (let i = 0; i < Math.min(9, SAY[k][L].length / 9); i++) later(i * 150, () => r === run && note({ f: (phone ? 150 : 205) + Math.sin(i * 2.3) * 18, to: 180 + Math.sin(i * 1.7) * 14, type: 'triangle', dur: 0.1, vol: 0.035, attack: 0.02 }))
    const over = () => {
      if (!alive || r !== run) return
      talking = false
      if (queue.length) void next()
      else sayEl.hidden = true
    }
    later(v.on ? v.seconds * 1000 + 700 : 1700 + SAY[k][L].length * 52, over)
  }
  const say = (k: Say, again = false) => {
    if (said.has(k) && !again) return
    said.add(k)
    if (queue.includes(k)) return
    queue.push(k)
    if (!talking) void next()
  }
  /** What she says now matters more than what she was saying. */
  const tell = (k: Say, again = false) => {
    if (said.has(k) && !again) return
    quiet()
    say(k, true)
  }
  const quiet = () => {
    run++
    line?.stop()
    line = null
    // what she did not get to say may still be said
    for (const k of queue) said.delete(k)
    queue = []
    talking = false
    sayEl.hidden = true
  }

  // ------------------------------------------------ what is kept
  const fresh = (): Now => ({ items: [], piece: null, seed: Math.floor(Math.random() * 9000) + 1, t: 0, shut: false, at: Date.now() })
  let cur: Now = { ...fresh(), ...getNote<Partial<Now>>('184.now', {}) }
  const boxes = () => getNote<Kept[]>('184.box', [])
  const save = () => setNote('184.now', { ...cur, at: Date.now() })
  const forget = () => ((cur = fresh()), setNote('184.now', {}))
  let open = -1 // the box of the shelf that is open

  // ------------------------------------------------ where everything stands
  let st: St = 'fill'
  let [W, H, small] = [1, 1, false]
  let view: View = TOP
  let O: Pt = [0, 0] // the floor of the box, its middle, on the screen
  let [D, lx, ly] = [300, 0, 0]
  const topView = (): View => ({ ...TOP, ppc: small ? Math.min((W - 22) / 32.5, (H - 250) / 45) : Math.min(21, (H - 270) / 31) })
  const sideView = (): View => ({ ...SIDE, ppc: small ? Math.min(W * 0.6 / 34, H * 0.0105) : Math.min(12.5, (W * 0.27) / 34) })
  const topAt = (): Pt => { const p = topView().ppc; return [W / 2, (small ? 104 : 132) + 12.6 * p] }
  const sideAt = (): Pt => (small ? [W * 0.33, H - (H < 720 ? 150 : 204)] : [W * 0.185, H - 118])
  const home = (i: number): Pt => {
    const p = topView().ppc
    const step = small ? (W - 8) / 6 : 6.4 * p
    return [W / 2 + (i - 2.5) * step, topAt()[1] + 8.6 * p + 7 * p]
  }
  const standAt = (): Pt => { const p = topView().ppc; return small ? [W / 2, topAt()[1] + 28 * p] : [W / 2 - 25.5 * p, topAt()[1] + 9 * p] }
  const lidHome = (): Pt => { const p = topView().ppc; return small ? [W / 2, topAt()[1] + 27 * p] : [W / 2 + 4 * p, Math.min(topAt()[1] + 23.5 * p, H - 14 - 10.3 * p + 10 * Math.cos(topView().el) * p)] }
  /** Puts a picture so that the point (0,0,0) of the object falls on the screen at p. */
  const pin = (el: HTMLElement, w: number, h: number, mid: number, v: View, p: Pt) => {
    el.style.width = `${w}px`
    el.style.height = `${h}px`
    el.style.transform = `translate(${(p[0] - w / 2).toFixed(1)}px, ${(p[1] - h / 2 - mid * Math.cos(v.el) * v.ppc).toFixed(1)}px)`
  }
  const boxShot = (shut: boolean) => {
    const [w, h] = [Math.ceil(66 * view.ppc), Math.ceil(46 * view.ppc)]
    if (shut) {
      lens.shoot(backC, lens.box('shut'), view, w, h, 5)
      frontC.hidden = true
    } else {
      lens.shoot(backC, lens.box('back'), view, w, h, 5)
      lens.shoot(frontC, lens.box('front'), view, w, h, 5, false)
      frontC.hidden = false
    }
    for (const c of [backC, frontC]) pin(c, w, h, 5, view, O)
  }
  /** The button is as big as the thing; the picture around it also carries the shadow. */
  const picture = (b: HTMLElement, w: number, h: number, big: number, mid: number, v: View, p: Pt) => {
    pin(b, w, h, mid, v, p)
    const c = b.firstElementChild as HTMLElement
    Object.assign(c.style, { width: `${big}px`, height: `${big}px`, left: `${(w - big) / 2}px`, top: `${(h - big) / 2}px` })
  }
  const thingAt = (b: HTMLElement, p: Pt) => picture(b, 6.2 * view.ppc, 8 * view.ppc, 15 * view.ppc, 2.6, view, p)
  const pieceAt = (p: Pt) => picture(pieceB, 11 * view.ppc, 11 * view.ppc, 19 * view.ppc, 4, view, p)
  /** Its top is 11.4 cm above the bench, so the button sits where the eye sees it. */
  const lidAt = (p: Pt) => { const h = 20.6 * view.ppc; picture(lidB, 31.6 * view.ppc, h, 40 * view.ppc, 10, view, p) }
  const thingB = new Map<ThingId, HTMLButtonElement>()
  const where = (id: ThingId): Pt => {
    const p = cur.items.find((q) => q.id === id)
    // from the hole's side to the bench's side: what is deep in the box is to the left
    if (p) { const [a, b] = proj(view, p.z, 0.4, -p.x); return [O[0] + a, O[1] + b] }
    return home(THINGS.indexOf(id))
  }
  const layThings = () => {
    for (const [id, b] of thingB) {
      thingAt(b, where(id))
      const inside = cur.items.find((q) => q.id === id)
      b.style.zIndex = String(inside ? 12 - Math.round(inside.x) : 30)
      b.classList.toggle('is-in', !!inside)
      b.setAttribute('aria-label', `${THING[id][L]}. ${(inside ? T.inbox : T.put)[L]}`)
      b.hidden = st === 'lid' ? !inside : st !== 'fill'
      b.classList.toggle('is-off', st === 'fill' && !inside && cur.items.length >= 3)
    }
    pieceB.hidden = !(st === 'fill' || (st === 'lid' && cur.piece))
    if (!pieceB.hidden) {
      let p: Pt
      if (cur.piece) { const [a, b] = proj(view, cur.piece[1], 0.4, -cur.piece[0]); p = [O[0] + a, O[1] + b] } else { const q = standAt(); p = [q[0], q[1] - 3.05 * Math.cos(view.el) * view.ppc] }
      pieceAt(p)
      pieceB.style.zIndex = String(cur.piece ? 12 - Math.round(cur.piece[0]) : 26)
    }
    pieceB.disabled = !(st === 'fill' && cur.items.length === 3 && !cur.piece)
  }
  const shots = () => {
    const v = topView()
    for (const [id, b] of thingB) lens.shoot(b.firstElementChild as HTMLCanvasElement, lens.thing(id), v, 15 * v.ppc, 15 * v.ppc, 2.6)
    lens.shoot(pieceB.firstElementChild as HTMLCanvasElement, lens.realPiece(), v, 19 * v.ppc, 19 * v.ppc, 4)
    lens.shoot(standC, lens.onStand(false), v, 24 * v.ppc, 24 * v.ppc, 2)
    lens.shoot(lidB.firstElementChild as HTMLCanvasElement, lens.box('lid'), v, 40 * v.ppc, 40 * v.ppc, 10, false)
  }
  /** The places on the bench. Nothing is photographed here, so it can be done before the pictures are ready. */
  const bench = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    small = W < 900 || W / H < 0.95
    root.classList.toggle('is-small', small)
    const playing = st === 'play' || st === 'again'
    if (!moving) (view = playing ? sideView() : topView()), (O = playing ? sideAt() : topAt())
    D = Math.round(small ? Math.min(W - 18, H * 0.435) : Math.min(H - 178, W * 0.48, 700))
    ;[lx, ly] = small ? [W / 2, (H < 720 ? 92 : 102) + D / 2] : [W * 0.62, 74 + D / 2]
    lensEl.style.width = lensEl.style.height = `${D}px`
    lensEl.style.left = `${lx - D / 2}px`
    lensEl.style.top = `${ly - D / 2}px`
    stage.style.setProperty('--edge', `${Math.round(playing ? (small ? H * 0.62 : O[1] - 13.5 * view.ppc) : O[1] - 13.4 * view.ppc)}px`)
    lens.size(D)
    return playing
  }
  const measure = () => {
    const playing = bench()
    if (st === 'shelf') return
    if (!moving) {
      if (!playing) shots(), pin(standC, 24 * view.ppc, 24 * view.ppc, 2, view, standAt()), lidAt(lidPos())
      boxShot(playing || st === 'name')
      layThings()
    }
    ruler()
    wire()
    drawCable()
    if (st === 'name') pinName()
  }
  const lidPos = (): Pt => lidHome()
  const ruler = () => {
    const r = $('.ar-ruler')
    r.hidden = !(st === 'play' || st === 'again' || st === 'fill' || st === 'lid') || moving
    if (r.hidden) return
    // on the bench, along the box: thirty, before and after
    const [a, b] = [proj(view, -15, 0, 9.9), proj(view, 15, 0, 9.9)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    r.style.width = `${l}px`
    r.style.setProperty('--u', `${view.ppc}px`)
    r.style.transform = `translate(${O[0] + a[0]}px, ${O[1] + a[1]}px) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0])}rad)`
  }

  // ------------------------------------------------ the box is furnished by hand
  const FLOOR: Pt = [14.3, 7.2]
  /** From the screen to the floor of the box, seen from the hole. */
  const floorAt = (px: number, py: number): Pt => [-(py - O[1] + 0.4 * Math.cos(view.el) * view.ppc) / (view.ppc * Math.sin(view.el)), (px - O[0]) / view.ppc]
  /** The free spot nearest to p for something this wide. */
  const spot = (p: Pt, r: number, but: string): Pt | null => {
    const near = [...cur.items.filter((q) => q.id !== but).map((q) => ({ x: q.x, z: q.z, r: REACH[q.id] })), ...(cur.piece && but !== 'piece' ? [{ x: cur.piece[0], z: cur.piece[1], r: PIECE }] : [])]
    let [px, pz] = p
    for (let i = 0; i < 40; i++) {
      px = lim(px, -(but === 'piece' ? 3.6 : FLOOR[1] - r + 1), but === 'piece' ? 3.6 : FLOOR[1] - r + 1.4)
      pz = lim(pz, -FLOOR[0] + r, FLOOR[0] - r)
      const hit = near.find((q) => Math.hypot(px - q.x, pz - q.z) < q.r + r - 0.35)
      if (!hit) return [px, pz]
      const d = Math.hypot(px - hit.x, pz - hit.z) || 0.01
      px = hit.x + ((px - hit.x) / d || 0.3) * (hit.r + r)
      pz = hit.z + ((pz - hit.z) / d || 1) * (hit.r + r) + (i > 12 ? (i % 2 ? 1 : -1) * i * 0.2 : 0)
    }
    return null
  }
  /** Three things leave room for the piece: the middle stays free. */
  const spotFor = (p: Pt, id: ThingId) => {
    const r = REACH[id]
    let [a, b] = p
    const d = Math.hypot(a, b)
    const need = PIECE + r - 0.5
    if (!cur.piece && d < need) { const s = Math.abs(b) < 0.4 ? (b < 0 ? -1 : 1) : Math.sign(b); b = s * Math.sqrt(Math.max(0, need * need - a * a)) }
    const q = spot([a, b], r, id)
    return q && (cur.piece || Math.hypot(...q) >= need - 0.8) ? q : spot([p[0] < 0 ? -4 : 4, Math.sign(b || 1) * 10.5], r, id)
  }
  const drop = (id: ThingId, p: Pt | null) => {
    const had = cur.items.some((q) => q.id === id)
    cur.items = cur.items.filter((q) => q.id !== id)
    const q = p && cur.items.length < 3 ? spotFor(p, id) : null
    if (q) cur.items.push({ id, x: q[0], z: q[1] })
    if (q) HIT[HOME[id]](), hush({ f: 260, q: 0.8, dur: 0.09, vol: 0.12 })
    else if (had) hush({ f: 420, q: 0.8, dur: 0.05, vol: 0.06 })
    layThings()
    help.ok()
    save()
    if (cur.items.length === 1 && q) say('three')
    if (cur.items.length === 3) freeIt()
    else standC.classList.remove('is-free')
  }
  /** Three are in: she lets the piece go. */
  const freeIt = () => {
    if (standC.classList.contains('is-free')) return
    standC.classList.add('is-free')
    fx('alavanca', { vol: 0.3 })
    note({ f: 100, to: 62, type: 'triangle', dur: 0.5, vol: 0.09 })
    layThings()
    tell('ready', true)
  }
  const pieceIn = (p: Pt) => {
    const q = spot(p, PIECE - 0.4, 'piece')
    if (!q) return layThings()
    cur.piece = q
    HIT.real()
    fx('impacto', { vol: 0.2, rate: 1.4 })
    save()
    go('lid')
    lidAt(lidPos())
    layThings()
    tell('lid')
    hand0(lidB)
  }
  const inBox = (px: number, py: number, m = 3) => {
    const [a, b] = floorAt(px, py)
    return Math.abs(a) < 9 + m && Math.abs(b) < 15 + m
  }
  interface Hold { id: number; el: HTMLElement; dx: number; dy: number; far: number; end(x: number, y: number, tap: boolean): void; move(x: number, y: number): void }
  let hold: Hold | null = null
  const grab = (e: PointerEvent, el: HTMLElement, foot: Pt, o: Pick<Hold, 'move' | 'end'>) => {
    if (e.button || hold || moving) return
    const r = stage.getBoundingClientRect()
    hold = { id: e.pointerId, el, dx: e.clientX - r.left - foot[0], dy: e.clientY - r.top - foot[1], far: 0, ...o }
    el.setPointerCapture(e.pointerId)
    el.classList.add('is-held')
  }
  const onMove = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return
    const r = stage.getBoundingClientRect()
    hold.far += Math.abs(e.movementX) + Math.abs(e.movementY)
    hold.move(e.clientX - r.left - hold.dx, e.clientY - r.top - hold.dy)
  }
  const onUp = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return
    const h = hold
    hold = null
    h.el.classList.remove('is-held')
    ring.classList.remove('is-on')
    const r = stage.getBoundingClientRect()
    h.end(e.clientX - r.left - h.dx, e.clientY - r.top - h.dy, h.far < 7 && e.type !== 'pointercancel')
  }
  const showRing = (q: Pt | null, r: number) => {
    ring.classList.toggle('is-on', !!q)
    if (!q) return
    const [a, b] = proj(view, q[1], 0.4, -q[0])
    ring.style.width = `${r * 2 * view.ppc}px`
    ring.style.height = `${r * 2 * view.ppc * Math.sin(view.el)}px`
    ring.style.transform = `translate(${O[0] + a}px, ${O[1] + b}px) translate(-50%, -50%)`
  }
  const FREE: Pt[] = [[-3.6, -10], [3.8, 10], [-3.6, 10], [3.8, -10]]
  const tapIn = (id: ThingId) => {
    if (cur.items.some((q) => q.id === id)) return drop(id, null)
    if (cur.items.length >= 3) return void hush({ f: 300, dur: 0.05, vol: 0.05 })
    drop(id, FREE.find((f) => !cur.items.some((q) => Math.hypot(q.x - f[0], q.z - f[1]) < 5)) ?? FREE[3])
  }
  for (const id of THINGS) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'ar-thing'
    b.dataset.id = id
    b.innerHTML = '<canvas aria-hidden="true"></canvas>'
    thingsEl.append(b)
    thingB.set(id, b)
    b.addEventListener('pointerdown', (e) => {
      if (st !== 'fill') return
      grab(e, b, where(id), {
        move(px, py) {
          b.style.zIndex = '60'
          thingAt(b, [px, py])
          const ok = inBox(px, py) && (cur.items.length < 3 || cur.items.some((q) => q.id === id))
          showRing(ok ? (() => { const keep = cur.items; cur.items = keep.filter((q) => q.id !== id); const q = spotFor(floorAt(px, py), id); cur.items = keep; return q })() : null, REACH[id])
        },
        end: (px, py, tap) => (tap ? tapIn(id) : drop(id, inBox(px, py) ? floorAt(px, py) : null)),
      })
    })
    b.addEventListener('click', (e) => !e.detail && st === 'fill' && tapIn(id))
    b.addEventListener('keydown', (e) => {
      const p = cur.items.find((q) => q.id === id)
      const d = ({ ArrowLeft: [0, -1.5], ArrowRight: [0, 1.5], ArrowUp: [1.5, 0], ArrowDown: [-1.5, 0] } as Record<string, Pt>)[e.key]
      if (!d || !p || st !== 'fill') return
      e.preventDefault()
      drop(id, [p.x + d[0], p.z + d[1]])
    })
  }
  pieceB.addEventListener('pointerdown', (e) => {
    if (pieceB.disabled) return
    const q = standAt()
    grab(e, pieceB, [q[0], q[1] - 3.05 * Math.cos(view.el) * view.ppc], {
      move(px, py) {
        pieceB.style.zIndex = '60'
        pieceAt([px, py])
        showRing(inBox(px, py) ? spot(floorAt(px, py), PIECE - 0.4, 'piece') : null, PIECE)
      },
      end(px, py, tap) {
        if (tap) return pieceIn([0, 0])
        if (inBox(px, py)) return pieceIn(floorAt(px, py))
        // let go anywhere else, it goes back to the magnet by itself
        layThings()
        HIT.real()
      },
    })
  })
  pieceB.addEventListener('click', (e) => !e.detail && !pieceB.disabled && pieceIn([0, 0]))
  // still on the magnet: whoever reaches for it first hears what comes before
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || st !== 'fill' || !pieceB.disabled || cur.items.length > 2 || (e.target as Element).closest('button, a')) return
    const r = pieceB.getBoundingClientRect()
    if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && (sayEl.hidden || root.dataset.say !== 'drag')) tell('drag', true)
  })
  lidB.addEventListener('pointerdown', (e) => {
    if (st !== 'lid') return
    grab(e, lidB, lidPos(), {
      move: (px, py) => lidAt([px, py]),
      end(px, py, tap) {
        if (tap || Math.hypot(px - O[0], py - O[1]) < 11 * view.ppc) return void shut()
        lidAt(lidPos())
      },
    })
  })
  lidB.addEventListener('click', (e) => !e.detail && st === 'lid' && void shut())
  addEventListener('pointermove', onMove)
  addEventListener('pointerup', onUp)
  addEventListener('pointercancel', onUp)

  // ------------------------------------------------ moving the eye of the visitor around the box
  let moving = false
  const tween = (ms: number, f: (k: number) => void) => new Promise<void>((ok) => {
    if (reduced) return f(1), ok()
    const t0 = performance.now()
    tweens.push((t) => {
      const k = lim((t - t0) / ms, 0, 1)
      f(smooth(k))
      if (k === 1) ok()
      return k < 1
    })
  })
  let tweens: ((t: number) => boolean)[] = []
  const swing = async (to: 'top' | 'side', shutBox = true) => {
    moving = true
    ruler()
    const [v0, p0] = [view, O]
    const [v1, p1] = to === 'side' ? [sideView(), sideAt()] : [topView(), topAt()]
    const e0 = parseFloat(getComputedStyle(stage).getPropertyValue('--edge')) || 100
    const e1 = to === 'side' ? (small ? H * 0.62 : p1[1] - 13.5 * v1.ppc) : p1[1] - 13.4 * v1.ppc
    await tween(1050, (k) => {
      view = { el: mix(v0.el, v1.el, k), yaw: mix(v0.yaw, v1.yaw, k), ppc: mix(v0.ppc, v1.ppc, k) }
      O = [mix(p0[0], p1[0], k), mix(p0[1], p1[1], k)]
      stage.style.setProperty('--edge', `${mix(e0, e1, k)}px`)
      boxShot(shutBox)
    })
    moving = false
  }
  const shut = async () => {
    if (st !== 'lid' || moving) return
    moving = true
    const s = lidB.style.transform
    lidAt(O)
    const to = lidB.style.transform
    if (!reduced) lidB.animate([{ transform: s }, { transform: to }], { duration: 240, easing: 'ease-in' })
    await new Promise<void>((ok) => later(reduced ? 0 : 230, ok))
    hush({ f: 190, q: 0.7, dur: 0.16, vol: 0.26 })
    note({ f: 92, to: 60, type: 'triangle', dur: 0.12, vol: 0.13 })
    cur.shut = true
    cur.t = 0
    save()
    quiet()
    go('play')
    fill()
    layThings()
    boxShot(true)
    await swing('side')
    measure()
    peep(true)
    tell('wait')
    hand0(clockB)
  }
  const go = (s: St) => {
    st = s
    root.dataset.st = s
    const playing = s === 'play' || s === 'again'
    lidB.hidden = s !== 'lid'
    standC.hidden = !(s === 'fill' || s === 'lid' || s === 'name')
    if (!playing) (lensEl.hidden = true), (doEl.hidden = true), (clockB.hidden = true), cable.classList.remove('is-on')
    nameF.hidden = s !== 'name'
    shelfEl.hidden = s !== 'shelf'
    boxEl.hidden = s === 'shelf'
    ring.classList.remove('is-on')
    if (s === 'shelf') place(['escritorio', 0.04])
    else if (!playing) place(['vento', 0.1])
  }

  // ------------------------------------------------ inside
  let trail: [number, number, number][] = [] // every centimetre of cable: where it lies and which way the tip was looking
  let pos: Pt = [0, 14]
  let yaw = 0
  let clock = 0 // what the clock says. The box follows it only while the piece is in there
  let held = false
  let mag = false
  let auto: null | { way: Pt[]; face: number | null; slow: number } = null
  let reel = 0 // 1: the cable is coming back by itself
  let aim: number | null = null
  let place0: RoomId = 'box'
  let zone = areas(0)
  const grown = () => cur.t
  /** How much inside there is, in centimetres: for the echo. */
  const span = () => (grown() < WALLS[0] ? 30 : grown() < 80 ? 180 : 320 + Math.max(0, grown() - 112) * 4)
  const start = (): Pt => [0, holeZ(grown()) - 0.8]
  const fill = () => {
    const k = st === 'again' ? boxes()[open] : cur
    lens.furnish(k.items, k.piece ?? [0, 0], k.seed, st !== 'again' && !held)
    lens.time(grown())
    zone = areas(grown())
  }
  const see = () => {
    lens.eye(pos[0], pos[1], yaw)
    marksOn()
  }
  const peep = (first = false) => {
    lensEl.hidden = clockB.hidden = doEl.hidden = false
    cable.classList.add('is-on')
    place(['vento', 0.05], ['ventilacao', 0.05])
    magLabel()
    if (!trail.length) (pos = start()), (yaw = 0)
    if (first && !reduced) {
      // the hole comes up to the eye
      const v = view
      const [a, b] = proj(v, 15, 5.5, 0)
      lensEl.animate([{ transform: `translate(${O[0] + a - lx}px, ${O[1] + b - ly}px) scale(${(3.4 * v.ppc) / D})` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3,0,.2,1)' })
    }
    wire()
    lens.lay(trail.map((p) => [p[0], p[1]]), 0)
    dayAt()
    see()
    drawCable()
  }
  const magLabel = () => {
    magB.hidden = st === 'again' || held
    magB.textContent = (mag ? T.off : T.on)[L]
    magB.setAttribute('aria-pressed', String(mag))
    pullB.textContent = (st === 'again' && !trail.length ? T.keep : T.pull)[L]
    pullB.hidden = st !== 'again' && !trail.length
    pullB.classList.toggle('is-loud', held)
  }
  const dissolve = (f: () => void) => {
    if (!reduced) return f()
    lens.still(fade)
    fade.getAnimations().forEach((a) => a.cancel())
    f()
    fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' })
  }
  let rub = 0
  let bumped = 0
  /** Pushes the tip d centimetres ahead. False when something is in the way. */
  const push = (d: number): boolean => {
    if (held || trail.length >= CABLE) return false
    const blocks = lens.blocks()
    let went = 0
    const was = trail.length
    for (let left0 = d; left0 > 0; left0 -= 0.9) {
      const s = Math.min(0.9, left0)
      let to: Pt = [pos[0] - Math.sin(yaw) * s, pos[1] - Math.cos(yaw) * s]
      let f = fit(to, zone, blocks)
      if (f.wall && !f.hit) {
        // a doorway pulls the tip in when it is almost there
        const n = nodes(lens.room, grown()).find((q) => q.to && Math.hypot(q.mark[0] - pos[0], q.mark[1] - pos[1]) < 9 && (q.mark[0] - pos[0]) * -Math.sin(yaw) + (q.mark[1] - pos[1]) * -Math.cos(yaw) > 1)
        if (n) {
          const l = Math.hypot(n.mark[0] - pos[0], n.mark[1] - pos[1])
          to = [pos[0] + ((n.mark[0] - pos[0]) / l) * s, pos[1] + ((n.mark[1] - pos[1]) / l) * s]
          const g = fit(to, zone, blocks)
          if (Math.hypot(g.p[0] - pos[0], g.p[1] - pos[1]) > s * 0.5) f = g
        }
      }
      if (f.hit) {
        const c = lens.touched(f.hit)
        if (c) {
          HIT[c.stuff === 'ok' ? HOME[c.what as ThingId] : c.stuff]()
          if (c.what === 'piece' && mag) tell('not')
          if (c.what === 'real' && !mag && said.has('own')) say('near')
        }
      }
      const m = Math.hypot(f.p[0] - pos[0], f.p[1] - pos[1])
      if (m < s * 0.16) {
        if (!went && performance.now() - bumped > 500 && !f.hit) (bumped = performance.now()), HIT.card(), wall()
        break
      }
      pos = f.p
      went += m
      if (!trail.length) trail.push([start()[0], start()[1], 0])
      const t = trail[trail.length - 1]
      if (Math.hypot(t[0] - pos[0], t[1] - pos[1]) >= 0.98) trail.push([pos[0], pos[1], yaw])
    }
    if (!went) return false
    if (trail.length !== was) lens.lay(trail.slice(0).map((p) => [p[0], p[1]]), Math.max(0, was - 1))
    friction(went)
    after()
    return true
  }
  /** Pulls d centimetres of it back out, along the way it went in. */
  const pull = (d: number): boolean => {
    if (!trail.length) return false
    const n = Math.max(1, Math.round(d))
    let last = trail[trail.length - 1]
    for (let i = 0; i < n && trail.length; i++) last = trail.pop()!
    pos = trail.length ? [last[0], last[1]] : start()
    yaw += turn(last[2] - yaw) * lim(n * 0.12, 0, 1)
    if (!trail.length) yaw = 0
    lens.lay(trail.map((p) => [p[0], p[1]]), 1e9)
    friction(n)
    after()
    if (!trail.length) {
      reel = 0
      if (held) void out()
      else magLabel()
    }
    return true
  }
  const friction = (d: number) => {
    rub += d
    if (rub > 5) (rub = 0), hush({ f: 1500 + Math.random() * 500, q: 1.6, dur: 0.05, vol: 0.022 })
  }
  let hits = 0
  const wall = () => {
    if (st === 'play' && !held && !nodes(lens.room, grown()).some((n) => n.to && n.to !== before(lens.room)) && ++hits > 1) (hits = 0), later(300, () => tell('more', !said.has('more') || !talking)), call(clockB)
  }
  const before = (r: RoomId): RoomId | null => ({ box: null, a: 'box', b: 'a', c: 'b', k: 'c', d: 'k' } as const)[r]
  const call = (el: HTMLElement) => {
    el.classList.remove('is-call')
    void el.offsetWidth
    el.classList.add('is-call')
  }
  /** Whatever follows from the tip being where it is. */
  const after = () => {
    see()
    drawCable()
    const r = lens.room
    if (r !== place0) {
      place0 = r
      root.dataset.room = r
      sr.textContent = PLACE[r][L]
      if (st === 'play' && !held && !reel) entered(r)
    }
    magnet()
    if ((pullB.hidden && trail.length) || !trail.length) magLabel()
  }
  const wrongOne = (): ThingId => { const k = st === 'again' ? boxes()[open] : cur; return k.items[Math.floor(rnd(k.seed) * 3)].id }
  const entered = (r: RoomId) => {
    help.ok()
    hits = 0
    if (r === 'a') tell('copy'), say('roof'), grown() < 84 && (say('more'), later(9000, () => alive && call(clockB)))
    if (r === 'b') tell(`w-${wrongOne()}`), say('fake')
    if (r === 'c' && grown() >= 116) tell('odd')
    else if (r === 'c') later(2600, () => alive && lens.room === 'c' && grown() < 116 && (say('more', true), call(clockB)))
    if (r === 'k') tell('cable')
    // the last one: either the way back is already open, or it needs its half hour
    if (r === 'd') tell('built'), grown() < 140 ? later(2600, () => alive && lens.room === 'd' && grown() < 140 && (say('more', true), call(clockB))) : say('round')
    if (r === 'box' && trail.length > 330) tell('own'), say('near'), call(magB)
  }
  const magnet = () => {
    const p = lens.piece()
    if (!mag || held || !p || st !== 'play') return
    if (Math.hypot(p.x - pos[0], p.z - pos[1]) > PIECE + TIP + 6) return
    held = true
    auto = null
    reel = 0
    later(60, () => {
      HIT.real()
      fx('impacto', { vol: 0.42, rate: 1.2 })
      note({ f: 240, to: 70, type: 'triangle', dur: 0.22, vol: 0.2 })
      cap(x('a hard metal clack', 'um estalo forte de metal'))
    })
    dissolve(() => { lens.take(); see() })
    root.dataset.held = '1'
    sr.textContent = SAY.got[L]
    magLabel()
    tell('got')
    pullB.hidden = false
    save()
  }
  magB.addEventListener('click', () => {
    mag = !mag
    buzz(mag)
    fx('botao', { vol: 0.3 })
    note({ f: mag ? 70 : 110, to: mag ? 100 : 60, type: 'triangle', dur: 0.25, vol: 0.08 })
    magLabel()
    lensEl.classList.toggle('is-mag', mag)
    magnet()
  })
  pullB.addEventListener('click', () => {
    if (st === 'again' && !trail.length) return void toShelf()
    auto = null
    if (reduced) return dissolve(() => { while (trail.length > 1) trail.pop(); pull(1) })
    reel = reel ? 0 : 1
  })

  // ------------------------------------------------ the doorways on the picture
  let shown: Node[] = []
  const marksOn = () => {
    const list = held ? [] : nodes(lens.room, grown())
    const here = trail.length ? list : list
    const key = here.map((n) => n.id).join()
    if (key !== shown.map((n) => n.id).join()) {
      const had = document.activeElement?.closest('.ar-marks')
      marks.innerHTML = here.map((n, i) => `<button type="button" data-i="${i}" aria-label="${(n.to === null ? T.fake : n.to === lens.room ? T.bend : T.door)[L]}: ${n.to && n.to !== lens.room ? esc(PLACE[n.to][L]) : ''}"><i></i></button>`).join('')
      shown = here
      // back to the picture, and not to a doorway: focus on a doorway turns the tip away from what was just reached
      if (had) eyeEl.focus({ preventScroll: true })
    }
    lens.look(shown).forEach((s, i) => {
      const b = marks.children[i] as HTMLElement
      const on = s.ahead && s.clear && !auto && !reel
      b.classList.toggle('is-on', on)
      b.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -50%)`
      if (!s.ahead) b.style.transform = `translate(${D / 2}px, ${D / 2}px) translate(-50%, -50%)`
    })
  }
  const travel = (n: Node) => {
    help.ok()
    if (held || moving) return
    const way = [...route(pos, n.at, zone, lens.blocks()), ...n.way]
    const to = way[way.length - 1]
    const from = way.length > 1 ? way[way.length - 2] : pos
    let face: number | null = Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]))
    if (!n.to) face = Math.atan2(-(n.mark[0] - n.at[0]), -(n.mark[1] - n.at[1]))
    if (n.to === 'k' && n.room === 'k') {
      // at a bend, look along the leg that has not been walked yet
      const o = nodes('k', grown()).filter((q) => q !== n && Math.hypot(q.at[0] - n.at[0], q.at[1] - n.at[1]) > 1 && (Math.abs(q.at[0] - n.at[0]) < 5 || Math.abs(q.at[1] - n.at[1]) < 5))
      const ahead = o.sort((a, b) => Math.hypot(b.at[0] - pos[0], b.at[1] - pos[1]) - Math.hypot(a.at[0] - pos[0], a.at[1] - pos[1]))[0]
      if (ahead) face = Math.atan2(-(ahead.at[0] - n.at[0]), -(ahead.at[1] - n.at[1]))
    }
    reel = 0
    aim = null
    auto = { way: [...way], face, slow: 0 }
    if (reduced) {
      const a = auto
      dissolve(() => { for (let i = 0; i < 900 && auto === a; i++) ride(1 / 30) })
      auto = null
      marksOn()
    }
  }
  const ride = (dt: number) => {
    const a = auto!
    const to = a.way[0]
    if (!to) {
      const d = turn((a.face ?? yaw) - yaw)
      yaw += lim(d, -3 * dt, 3 * dt)
      if (Math.abs(d) < 0.02) auto = null
      see()
      return
    }
    const [dx, dz] = [to[0] - pos[0], to[1] - pos[1]]
    const l = Math.hypot(dx, dz)
    if (l < 1.3) return void a.way.shift()
    const d = turn(Math.atan2(-dx, -dz) - yaw)
    yaw += lim(d, -3.4 * dt, 3.4 * dt)
    if (Math.abs(d) > 0.5) return see()
    const [px, pz] = pos
    const ok = push(Math.min(l, 40 * dt))
    const gain = l - Math.hypot(to[0] - pos[0], to[1] - pos[1])
    // round whatever stands in between
    if (!ok || gain < 9 * dt) {
      a.slow += dt
      const s = a.slow < 1.6 ? 1 : -1
      const f = fit([pos[0] - Math.cos(yaw) * -s * 22 * dt, pos[1] + Math.sin(yaw) * -s * 22 * dt], zone, lens.blocks())
      pos = f.p
      if (Math.hypot(px - pos[0], pz - pos[1]) > 0.05) { if (Math.hypot(trail[trail.length - 1]?.[0] - pos[0], trail[trail.length - 1]?.[1] - pos[1]) > 0.98) trail.push([pos[0], pos[1], yaw]), lens.lay(trail.map((p) => [p[0], p[1]]), trail.length - 1); after() }
      if (a.slow > 3.4) auto = null
    }
  }
  marks.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    if (b) travel(shown[Number(b.dataset.i)])
  })
  // whoever tabs to a doorway behind the lens turns to it
  marks.addEventListener('focusin', (e) => {
    const b = (e.target as Element).closest('button')
    if (!b || !b.matches(':focus-visible')) return
    const n = shown[Number(b.dataset.i)]
    aim = Math.atan2(-(n.mark[0] - pos[0]), -(n.mark[1] - pos[1]))
  })

  // ------------------------------------------------ the hand on the cable
  let drag: null | { id: number; x: number; y: number; far: number; t: number; mark: HTMLElement | null } = null
  const keys = new Set<string>()
  const GAIN = () => (small ? 0.2 : 0.15)
  lensEl.addEventListener('pointerdown', (e) => {
    if (e.button || drag || moving) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, t: performance.now(), mark: (e.target as Element).closest('.ar-marks button') }
    lensEl.setPointerCapture(e.pointerId)
    lensEl.classList.add('is-held')
  })
  lensEl.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y]
    drag.x = e.clientX
    drag.y = e.clientY
    drag.far += Math.hypot(dx, dy)
    if (drag.far < 5) return
    if (auto || reel) (auto = null), (reel = 0)
    aim = null
    help.ok()
    // the stronger of the two wins, so that pushing does not make the tip wander
    const [ax, ay] = [Math.abs(dx), Math.abs(dy)]
    if (dx && !held) yaw -= dx * (small ? 0.0066 : 0.0046) * (ax / (ax + ay * 0.6))
    if (dy < 0 && ay > ax * 0.45) push(-dy * GAIN())
    else if (dy > 0 && ay > ax * 0.45) pull(dy * GAIN() * (held ? 2.4 : 1.3))
    see()
  })
  const letGo = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const d = drag
    drag = null
    lensEl.classList.remove('is-held')
    if (d.mark && d.far < 9 && e.type === 'pointerup') travel(shown[Number(d.mark.dataset.i)])
    marksOn()
  }
  lensEl.addEventListener('pointerup', letGo)
  lensEl.addEventListener('pointercancel', letGo)
  // the capture turns the click of a mark into a click of the lens; keys still click the mark itself
  marks.addEventListener('click', (e) => e.detail && e.stopImmediatePropagation(), true)
  const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
  const onKey = (e: KeyboardEvent) => {
    if (!(st === 'play' || st === 'again') || e.ctrlKey || e.metaKey || e.altKey) return
    const el = e.target as Element
    if (el.closest('input, dialog, .mn, .sp-top, .sp-file, .sp-next')) return
    if (e.key.toLowerCase() === 'm' && !magB.hidden && !e.repeat) return magB.click()
    if (!KEYS.includes(e.key) || el.closest('.ar-clock')) return
    if (stage.getBoundingClientRect().bottom < innerHeight * 0.4) return
    e.preventDefault()
    auto = null
    aim = null
    reel = 0
    keys.add(e.key)
  }
  const offKey = (e: KeyboardEvent) => keys.delete(e.key)
  const blur = () => keys.clear()
  addEventListener('keydown', onKey)
  addEventListener('keyup', offKey)
  addEventListener('blur', blur)

  // ------------------------------------------------ time, by hand
  const dayAt = () => {
    const k = clock / LAST
    stage.style.setProperty('--dusk', String(lim((k - 0.2) / 0.8, 0, 1).toFixed(3)))
    root.classList.toggle('is-dusk', k > 0.62)
    const c = k < 0.5 ? '#ffe9c4' : k < 0.8 ? '#ffc489' : '#a9b4e0'
    lens.sky(c, k < 0.5 ? 1 : 1 - (k - 0.5) * 1.5)
    clockB.querySelector('.ar-m')!.setAttribute('transform', `rotate(${(clock * 6).toFixed(1)})`)
    clockB.querySelector('.ar-h')!.setAttribute('transform', `rotate(${(90 + clock * 0.5).toFixed(1)})`)
    clockB.setAttribute('aria-valuenow', String(Math.round(clock)))
    const m = Math.round(clock)
    clockB.setAttribute('aria-valuetext', L === 'en' ? `${3 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} pm` : `${15 + Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`)
  }
  let heard = 0
  const wind = (min: number, cap0: number) => {
    const to = Math.min(cap0, clock + min)
    if (to <= clock) return
    if (Math.floor(to / 5) !== Math.floor(clock / 5)) note({ f: 1500, type: 'square', dur: 0.012, vol: 0.02 }), hush({ f: 2600, q: 1.4, dur: 0.016, vol: 0.03 })
    clock = to
    dayAt()
    if (st !== 'play' || held) {
      if (clock > 60) say('again')
      return
    }
    const was = cur.t
    const z0 = holeZ(was)
    cur.t = Math.max(cur.t, clock)
    lens.time(cur.t)
    zone = areas(cur.t)
    // the end of the box went away and took the hole with it: that much more cable is in there now
    const dz = holeZ(cur.t) - z0
    if (dz > 0 && trail.length) {
      const n = Math.round(holeZ(cur.t) - 0.8 - trail[0][1])
      for (let i = 0; i < n; i++) trail.unshift([trail[0][0], trail[0][1] + 1, 0])
      lens.lay(trail.map((p) => [p[0], p[1]]), 0)
    }
    if (!trail.length) pos = start()
    else pos = fit(pos, zone, lens.blocks()).p
    // the tip turns to whatever is being made in front of it
    const d = DOORS.find((q) => q.room === lens.room && q.to && was < q.till + 14 && cur.t >= q.from - 1 && was >= q.from - 32)
    if (d && trail.length) {
      const w = Math.atan2(-(d.x - pos[0]), -(d.z - pos[1]))
      yaw += turn(w - yaw) * lim(min * 0.16, 0, 1)
    }
    const busy = (cur.t > WALLS[0] && cur.t < 81) || (cur.t > 81 && cur.t < 141)
    if (busy && performance.now() - heard > 90) {
      heard = performance.now()
      hush({ f: 130 + Math.random() * 60, q: 0.9, dur: 0.2, vol: 0.12 })
      note({ f: 58 + Math.random() * 8, to: 44, type: 'sawtooth', dur: 0.16, vol: 0.02 })
    }
    if (was <= WALLS[0] && cur.t > WALLS[0]) cap(x('cardboard creaking, further and further away', 'papelão rangendo, cada vez mais longe'))
    for (const q of DOORS) if (openOf(q, was) < 0.2 && openOf(q, cur.t) >= 0.2) fx('porta-madeira', { vol: 0.12, rate: 1.7 })
    see()
    drawCable()
  }
  const stopAt = () => STOPS.find((s) => s > clock + 0.5) ?? LAST
  const landed = () => {
    if (st !== 'play') return
    save()
    if (held) return
    if (cur.t >= 68) tell('grew')
    if (lens.room === 'c' && cur.t >= 122) tell('odd')
    if (lens.room === 'd' && cur.t >= 140) tell('round')
    if (clock >= LAST) say('dark', !talking)
  }
  let hand: null | { id: number; a: number; cap: number; back: number } = null
  const angle = (e: PointerEvent) => {
    const r = clockB.getBoundingClientRect()
    return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height * 0.523))
  }
  clockB.addEventListener('pointerdown', (e) => {
    if (e.button || moving) return
    hand = { id: e.pointerId, a: angle(e), cap: stopAt(), back: 0 }
    clockB.setPointerCapture(e.pointerId)
    clockB.classList.add('is-held')
    clockB.classList.remove('is-call')
    auto = null
    reel = 0
    aim = null
    help.ok()
    e.preventDefault()
  })
  clockB.addEventListener('pointermove', (e) => {
    if (!hand || hand.id !== e.pointerId) return
    const a = angle(e)
    const d = turn(a - hand.a)
    hand.a = a
    // it only goes one way, and going back does not have to be paid for
    if (d > 0) wind((d / (Math.PI * 2)) * 60, hand.cap)
    else if ((hand.back -= d) > 1.6 && !said.has('back')) tell('back')
  })
  const offClock = (e: PointerEvent) => {
    if (!hand || hand.id !== e.pointerId) return
    hand = null
    clockB.classList.remove('is-held')
    landed()
  }
  clockB.addEventListener('pointerup', offClock)
  clockB.addEventListener('pointercancel', offClock)
  clockB.addEventListener('keydown', (e) => {
    const f = ({ ArrowRight: 2, ArrowUp: 2, PageUp: 15, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key]
    if (!f) return
    e.preventDefault()
    if (f < 0) return tell('back')
    const c = stopAt()
    // through what matters, two minutes at a time; through the empty hour, five
    dissolve(() => wind(clock < HOUR - 5 ? Math.max(5, f) : f, c))
    if (clock >= c) landed()
  })

  // ------------------------------------------------ the cable outside: it runs into the box as fast as the hand goes
  let len = 1
  const wire = () => {
    cable.setAttribute('viewBox', `0 0 ${W} ${H}`)
    const v = view
    const [a, b] = proj(v, 15, 5.5, 0)
    const hole: Pt = [O[0] + a, O[1] + b]
    const s = D / 2 + 6
    const from: Pt = small ? [lx + s * 0.62, ly + s * 0.785] : [lx - s * 0.62, ly + s * 0.785]
    // from the hole to the lens, so that the numbers stand the right way up
    const d = small ? `M${hole}C${hole[0] + 130} ${hole[1] + 50} ${from[0] + 30} ${from[1] + 70} ${from}` : `M${hole}C${hole[0] + 210} ${hole[1] + 100} ${from[0] - 60} ${from[1] + 130} ${from}`
    cable.querySelectorAll('path').forEach((p) => p.setAttribute('d', d))
    len = path.getTotalLength()
  }
  const numbers = cable.querySelector('g')!
  const drawCable = () => {
    if (!cable.classList.contains('is-on')) return
    const u = 1 / GAIN() // one centimetre under the finger is one on the cable
    const fed = trail.length
    let s = ''
    for (let m = Math.ceil((fed + 1) / 5) * 5; m < fed + len / u - 2; m += 5) {
      const o = (m - fed) * u
      if (o > len - 14) break
      if (m % 10) s += `<text class="t"><textPath href="#ar-c" startOffset="${o.toFixed(1)}">|</textPath></text>`
      else s += `<text><textPath href="#ar-c" startOffset="${o.toFixed(1)}">${m}</textPath></text>`
    }
    numbers.innerHTML = s
    cm.textContent = `${fed} cm`
    root.dataset.fed = String(fed)
  }

  // ------------------------------------------------ out, a name, and the shelf
  const out = async () => {
    moving = true
    buzz(false)
    mag = false
    lensEl.classList.remove('is-mag')
    const [a, b] = proj(view, 15, 5.5, 0)
    if (!reduced) await lensEl.animate([{ transform: 'none' }, { transform: `translate(${O[0] + a - lx}px, ${O[1] + b - ly}px) scale(${(3.4 * view.ppc) / D})` }], { duration: 620, easing: 'cubic-bezier(.5,0,.7,0)' }).finished.catch(() => {})
    if (!alive) return
    fx('metal', { vol: 0.4 })
    note({ f: 300, to: 90, type: 'triangle', dur: 0.2, vol: 0.16 })
    lens.empty()
    cur.out = true
    save()
    moving = false
    // no place for the label until the box is seen from above
    nameF.style.removeProperty('left')
    go('name')
    await swing('top')
    if (!alive) return
    lens.shoot(standC, lens.onStand(true), view, 24 * view.ppc, 24 * view.ppc, 2)
    measure()
    lens.shoot(standC, lens.onStand(true), view, 24 * view.ppc, 24 * view.ppc, 2)
    tell('end', true)
    if (!small || byKey) nameF.querySelector('input')!.focus({ preventScroll: true })
  }
  const pinName = () => {
    const [, b] = proj(view, 0, 11.6, 0)
    nameF.style.left = `${O[0]}px`
    nameF.style.top = `${O[1] + b}px`
    nameF.style.width = `${Math.min(W - 36, 27 * view.ppc)}px`
  }
  nameF.addEventListener('submit', (e) => {
    e.preventDefault()
    if (st !== 'name' || moving) return
    const name = nameF.querySelector('input')!.value.trim() || T.hint[L]
    const list = boxes()
    list.push({ items: cur.items, piece: cur.piece ?? [0, 0], seed: cur.seed, t: cur.t, name })
    // six fit within reach; the oldest goes up
    if (list.length > 6) setNote('184.up', [...getNote<string[]>('184.up', []), list.shift()!.name].slice(-2))
    setNote('184.box', list)
    const all = getNote('184.n', 0) + 1
    setNote('184.n', all)
    record('scp-184', all)
    fx('caneta', { vol: 0.4 })
    forget()
    held = false
    delete root.dataset.held
    later(reduced ? 0 : 420, () => void toShelf())
  })
  let boxPic = ''
  const toShelf = async () => {
    quiet()
    buzz(false)
    mag = false
    open = -1
    trail = []
    clock = 0
    stage.style.setProperty('--dusk', '0')
    root.classList.remove('is-dusk')
    const c = document.createElement('canvas')
    lens.shoot(c, lens.box('shut'), { el: 0.2, yaw: 0.3, ppc: 5 }, 190, 100, 5, false)
    boxPic = c.toDataURL()
    go('shelf')
    const mine = boxes().map((b, i) => `<li><button type="button" data-box="${i}" aria-label="${T.open[L]}: ${esc(b.name)}"><img src="${boxPic}" alt=""><span>${esc(b.name)}</span></button></li>`).reverse()
    const up = getNote<string[]>('184.up', []).map((n) => `<li class="is-up"><img src="${boxPic}" alt=""><span>${esc(n)}</span></li>`)
    shelfEl.innerHTML = `<h2 tabindex="-1">${T.shelf[L]}</h2><ul class="ar-old">${OLD.map((o) => `<li><button type="button" data-old="${o.id}" aria-label="${T.knock[L]}: ${T[o.id][L]}">${o.art}<span>${T[o.id][L]}</span></button></li>`).join('')}${up.join('')}</ul><ul class="ar-mine">${mine.join('')}</ul>
      <p class="ar-go"><button type="button" class="ar-other">${T.other[L]}</button><button type="button" class="ar-tel" hidden>${T.ring[L]}</button></p>`
    shelfEl.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
    if (!getNote('184.call', false)) {
      await wait(2600)
      const t = shelfEl.querySelector<HTMLElement>('.ar-tel')
      if (!t || st !== 'shelf') return
      t.hidden = false
      fx('telefone', { vol: 0.14 })
      cap(x('a telephone, not very loud', 'um telefone, baixinho'))
    }
  }
  shelfEl.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    if (!b) return
    if (b.classList.contains('ar-other')) return anew()
    if (b.classList.contains('ar-tel')) {
      setNote('184.call', true)
      if (byKey) shelfEl.querySelector<HTMLElement>('.ar-other')!.focus({ preventScroll: true })
      b.hidden = true
      fx('telefone-tira', { vol: 0.3 })
      say('couple', true)
      return say('never', true)
    }
    if (b.dataset.old) {
      // the echo says how much there is behind the tin
      const n = { tin: 260, bag: 460, dog: 900 }[b.dataset.old as 'tin']
      return knock({ tin: 520, bag: 170, dog: 230 }[b.dataset.old as 'tin'], 0.13, 'triangle', n)
    }
    if (b.dataset.box) void reopen(Number(b.dataset.box))
  })
  /** The bench is taller than the shelf was: whoever had scrolled down goes back up to it. */
  const upTop = () => scrollY > 20 && scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  const anew = () => {
    quiet()
    upTop()
    forget()
    held = false
    trail = []
    clock = 0
    delete root.dataset.held
    nameF.reset()
    standC.classList.remove('is-free')
    go('fill')
    measure()
    dayAt()
    hand0(thingB.get('chair')!)
  }
  const reopen = async (i: number) => {
    quiet()
    open = i
    const k = boxes()[i]
    if (!k) return
    upTop()
    cur = { ...fresh(), t: k.t, shut: true }
    held = false
    trail = []
    clock = 0
    place0 = 'box'
    go('again')
    fill()
    measure()
    peep(true)
    hand0(eyeEl)
  }

  // ------------------------------------------------ help
  let hint = 0
  const help = stuck(() => {
    if (st === 'fill') return void say(cur.items.length === 3 ? 'ready' : 'drag', true)
    if (st === 'lid') return void (say('lid', true), call(lidB))
    if (st !== 'play') return
    if (held) return void (say('got', true), call(pullB))
    if (cur.t < 80) return void (say('wait', true), call(clockB))
    if (!trail.length) return void say('push', true)
    if (!nodes(lens.room, grown()).some((n) => n.to && n.to !== before(lens.room))) return void (say('more', true), call(clockB))
    if (lens.room === 'd') return void say('round', true)
    say(hint++ % 2 && said.has('own') ? 'near' : 'lost', true)
  }, { after: 16, times: 12, when: () => !talking && !moving && !auto && !reel && scrollY < innerHeight * 0.5 && st !== 'shelf' && st !== 'name' && st !== 'again' })

  // ------------------------------------------------ one frame
  let raf = 0
  let last = performance.now()
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[e.length - 1].isIntersecting))
  io.observe(stage)
  const step = (t: number) => {
    raf = requestAnimationFrame(step)
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    if (document.hidden || !seen) return
    if (tweens.length) tweens = tweens.filter((f) => f(t))
    if (!(st === 'play' || st === 'again') || moving) return
    if (keys.size) {
      const r = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)
      if (r && !held) (yaw -= r * dt * 1.9), see()
      if (keys.has('ArrowUp')) push(38 * dt)
      else if (keys.has('ArrowDown')) (back += (held ? 130 : 60) * dt), back >= 1 && (pull(Math.floor(back)), (back %= 1))
    } else if (auto) ride(dt)
    else if (reel) (back += (held ? 150 : 190) * dt), back >= 1 && (pull(Math.floor(back)), (back %= 1))
    else if (aim !== null) {
      const d = turn(aim - yaw)
      yaw = reduced || Math.abs(d) < 0.01 ? aim : yaw + d * (1 - Math.exp(-dt * 7))
      if (yaw === aim) aim = null
      see()
    }
    lens.frame(dt)
  }
  let back = 0

  // ------------------------------------------------ coming in
  const same = left && performance.now() - left.at < 1500 ? left : null
  left = null
  same?.said.forEach((k) => said.add(k))
  const resume = (s: 'play' | 'again') => {
    if (same) (trail = same.trail), (yaw = same.yaw), (clock = same.clock), (held = same.held)
    else clock = Math.min(LAST, cur.t)
    if (trail.length) (pos = [trail[trail.length - 1][0], trail[trail.length - 1][1]])
    go(s)
    fill()
    if (held) lens.take(), (root.dataset.held = '1')
    measure()
    peep()
    place0 = lens.room
    root.dataset.room = place0
  }
  const ready = () => {
    if (same?.st === 'again' && boxes()[same.open]) {
      open = same.open
      cur = { ...fresh(), t: boxes()[open].t, shut: true }
      return resume('again')
    }
    if (cur.shut && cur.items.length === 3 && cur.piece) {
      if (cur.out) return (clock = Math.min(LAST, cur.t)), go('name'), measure(), lens.shoot(standC, lens.onStand(true), view, 24 * view.ppc, 24 * view.ppc, 2)
      const gone = same ? 0 : (Date.now() - cur.at) / 60000
      const more = gone > 15
      if (more) cur.t = Math.min(LAST, cur.t + gone)
      resume('play')
      if (more) void ctx.entered.then(() => alive && say('away'))
      return
    }
    if (boxes().length && !cur.items.length && same?.st !== 'fill') return measure(), void toShelf()
    if (cur.piece && cur.items.length === 3) go('lid')
    else (cur.piece = null), go('fill')
    measure()
    if (cur.items.length === 3) standC.classList.add('is-free')
    if (!same) void ctx.entered.then(() => alive && later(900, () => say('hello')))
  }
  // the first word on the box is drawn with the page's own letters
  let up = false
  const begin = () => {
    if (!alive || up) return
    up = true
    ready()
    dayAt()
    root.dataset.up = '1'
  }
  const ro = new ResizeObserver(() => up && !moving && (stage.clientWidth !== W || Math.abs(stage.clientHeight - H) > 2) && measure())
  ro.observe(stage)
  bench()
  void lens.warm().then(begin)
  raf = requestAnimationFrame(step)

  ctx.onEnd(() => {
    if (st !== 'shelf' && st !== 'again' && (cur.items.length || cur.shut)) save()
    left = { at: performance.now(), trail, yaw, clock, held, st, said: [...said], open }
    alive = false
    run++
    line?.stop()
    cancelAnimationFrame(raf)
    tweens = []
    io.disconnect()
    ro.disconnect()
    help.stop()
    buzz(false)
    air.forEach((l) => l.stop(0.4))
    stops.forEach((s) => s())
    removeEventListener('pointermove', onMove)
    removeEventListener('pointerup', onUp)
    removeEventListener('pointercancel', onUp)
    removeEventListener('keydown', onAny, true)
    removeEventListener('pointerdown', onAny, true)
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', offKey)
    removeEventListener('blur', blur)
    stage.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    lens.drop()
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '184',
    body,
    mount,
    file: {
      about: [
        x('A small, smooth metal object, 10 centimetres across, with twelve faces. There is a round hole in the middle of each face and a little sphere on every corner. Nobody knows the alloy. It is about as hard as brass, and very magnetic.', 'Um objeto pequeno e liso de metal, de 10 centímetros, com doze faces. Cada face tem um furo redondo no meio, e cada ponta tem uma esferinha. A liga é desconhecida: dura como latão e muito magnética.'),
        x('Put inside anything closed, it makes the inside bigger and leaves the outside as it was. It starts after an hour. First the walls move apart, without the ceiling going up, until the room is three times what it was.', 'Dentro de qualquer coisa fechada, ele aumenta o lado de dentro e deixa o de fora como estava. Começa depois de uma hora. Primeiro as paredes se afastam, sem o teto subir, até o cômodo ficar três vezes maior.'),
        x('Then it makes new rooms, furnished with copies of whatever it found there, some hundreds of metres a day. With time the copies go wrong: a book made of glass, a microwave made of wood, doors that open onto a wall, corridors that are tiny or fold back on themselves. A house shows it best, and a cardboard box is enough.', 'Depois faz cômodos novos, mobiliados com cópias do que encontrou ali, algumas centenas de metros por dia. Com o tempo as cópias desandam: livro de vidro, micro-ondas de madeira, porta que abre para uma parede, corredor minúsculo ou que se dobra sobre si mesmo. Numa casa se vê melhor, e uma caixa de papelão já basta.'),
      ],
      contain: [
        x('It must never be kept inside a building. It stays in the open, held by a powerful electromagnet that is never switched off, in a place made to look like a park. The magnet and the object pass for a sculpture, and every visitor is watched.', 'Ele nunca pode ficar dentro de uma construção. Fica ao ar livre, preso a um eletroímã potente que não se desliga, num lugar arrumado para parecer um parque. O ímã e o objeto passam por escultura, e todo visitante é observado.'),
        x('Taking it out stops the growth and undoes nothing. Whatever it changed is reviewed and then torn down, and nobody goes in to explore without approval and a rescue team waiting.', 'Tirar o objeto para o crescimento e não desfaz nada. O que ele mudou passa por uma avaliação e depois é demolido, e ninguém entra para explorar sem aprovação e uma equipe de resgate de prontidão.'),
      ],
    },
    ours: x('The caretaker who switches the magnet off for a moment, the shoebox, the three miniatures, the clock that takes time along, the cable with a lens, the plan of these rooms, the copies of the piece itself and the shelf are SCPVerse creations. In the file the object is never lent, and what it changed ends up demolished. This browser keeps your boxes as you left them.', 'A zeladora que desliga o ímã por um instante, a caixa de sapato, as três miniaturas, o relógio que leva o tempo junto, o cabo com lente, a planta destes cômodos, as cópias da própria peça e a estante são criação do SCPVerse. Na ficha, o objeto nunca é emprestado, e o que ele mudou acaba demolido. Este navegador guarda as suas caixas como você deixou.'),
  })
}
