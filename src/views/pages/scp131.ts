// SCP-131, the "Eye Pods". A night round with the cleaning trolley. The visitor pushes it, the two of them come rolling and
// cannot stop, and whoever shows them something new has company from then on. They warn at the doors, from the floor. Whoever
// opens the last one mops with their back to what is in there and has two blue points in the wet floor to go by.
import './scp131.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { ease, lim, mix, oval, Pod, sheet, type G, type Pt } from './scp131-pods'
import * as A from './scp131-art'
import { BAY, C, CART, DOOR, DW, SHELF, slot, TRAY, type Kind, type Thing } from './scp131-art'
import { floorOf, liftView, type Floor } from './scp131-floor'
import { HERE, SAY, T, WHO, x, type SayId } from './scp131-lines'

type St = 'peek' | 'hide' | 'run' | 'show' | 'walk' | 'open' | 'cell' | 'side' | 'leave' | 'shut' | 'lift' | 'end'
type View = 'hall' | 'floor' | 'out' | 'lift'
/** The first pillar stands here; one more every bay. */
const OX = 94
const DAY = 86_400_000
const THINGS = [0, 1, 2, 3] as const

/** A change of language or of calm builds the page again: this is where the visitor was. */
let keep = { at: -1e9, st: 'peek' as St, cart: 0, base: 0, seen: [] as number[], last: -1, how: '' as '' | 'cell' | 'side', wrote: [0, 0], part: 0, warned: false }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.ep')
  const cv = $<HTMLCanvasElement>('.ep-cv')
  const g = cv.getContext('2d')!
  const title = $('.ep-head'), sayEl = $('.ep-say'), sr = $('.ep-sr'), veil = $('.ep-veil'), sheetEl = $('.ep-sheet')
  const push = $<HTMLButtonElement>('.ep-push')
  const itemB = [...main.querySelectorAll<HTMLButtonElement>('.ep-item')]
  const ragB = $<HTMLButtonElement>('.ep-rags')
  const levB = { cell: $<HTMLButtonElement>('.ep-lev-cell'), side: $<HTMLButtonElement>('.ep-lev-side') }
  const rows = [...main.querySelectorAll<HTMLButtonElement>('.ep-row')]

  // ------------------------------------------------ the screen
  let W = 1, H = 1, tall = false, dpr = 1, u = 3, fy = 1, scr = 1
  let mirror = sheet(1, 1)
  const measure = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    if (w === W && h === H) return
    W = w
    H = h
    tall = W < 820 || W / H < 1
    dpr = Math.min(tall ? 2 : 1.6, devicePixelRatio || 1)
    fy = Math.round(H * (tall ? 0.66 : 0.72))
    u = tall ? W / 150 : Math.min(W / 262, fy / 131)
    scr = W / u
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    mirror = sheet(W * 0.6, (H - fy) * 0.6)
    tiles.clear()
    cellC = null
    floor?.size(W, H, dpr)
    const [lu, ly] = liftAt()
    stage.style.setProperty('--ly', `${(ly + 12 * lu).toFixed(0)}px`)
  }
  const liftAt = (): Pt => (tall ? [Math.min(W / 74, H / 118), H * 0.42] : [Math.min(W / 150, H / 86), H * 0.72])

  // ------------------------------------------------ time and words
  let run = 0
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  let clock = 0
  let st: St = 'peek'
  let view: View = 'hall'
  let how: '' | 'cell' | 'side' = ''
  const go = (s: St) => {
    st = s
    root.dataset.st = s
    push.setAttribute('aria-label', (view === 'floor' ? T.mop : T.push)[L])
    stage.classList.toggle('is-floor', view === 'floor')
    main.querySelector<HTMLElement>('.ep-tray')!.hidden = view === 'floor' || view === 'lift'
    push.hidden = view === 'lift'
  }
  const tell = (t: { en: string; 'pt-BR': string }) => (sr.textContent = t[L])
  let talk = 0
  let speaking = false
  const say = async (id: SayId) => {
    const me = ++talk
    const t = SAY[id][L]
    speaking = true
    sayEl.hidden = false
    sayEl.innerHTML = `<b>${WHO[L]}</b><span>${t}</span>`
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    const v = await voice(`131.${id}`, { through: 'radio' })
    if (me !== talk) return
    if (v.on) await Promise.race([v.done, wait(12000)])
    else hush({ f: 2100, q: 0.6, dur: 0.12, vol: 0.02 }), await wait(1500 + t.length * 52)
    if (me !== talk) return
    speaking = false
    later(1600, () => me === talk && (sayEl.hidden = true))
  }
  const unsay = () => {
    talk++
    speaking = false
    sayEl.hidden = true
  }

  // ------------------------------------------------ the two of them, and their voices
  const a = new Pod(0, 0, 0)
  const b = new Pod(1, 0, 0)
  const pods: [Pod, Pod] = [a, b]
  let cam = 0
  const panOf = (px: number) => lim(((px - cam) / scr - 0.5) * 1.4, -0.8, 0.8)
  /** One syllable. `k` is how frightened: higher, shorter, and in the end the two of them as one. */
  const chirp = (p: Pod, k: number, vol = 1, at = 0) => {
    p.chirp(k)
    const f = (p.who ? 1180 : 900) * (1 + k * 1.05) * (0.86 + Math.random() * 0.34)
    const to = f * (k > 0.7 ? 1.04 + Math.random() * 0.1 : 0.72 + Math.random() * 0.7)
    const o = { dur: mix(0.1, 0.055, k), pan: view === 'hall' ? panOf(p.x) : p.who ? 0.2 : -0.2, at }
    note({ ...o, f, to, type: 'triangle', vol: (0.016 + k * 0.012) * vol, attack: 0.012 })
    note({ ...o, f: f * 2.01, to: to * 2.01, type: 'sine', vol: (0.004 + k * 0.004) * vol, attack: 0.012 })
  }
  const burst = (k: number, n = 5) => {
    for (let i = 0; i < n; i++) later(i * mix(130, 80, k), () => chirp(pods[i % 2], k))
  }
  let nextTalk = 2
  let level = -1
  let capAt = -9
  const babble = (dt: number, k: number, rate = 1) => {
    if (k < 0) return
    nextTalk -= dt * rate
    if (nextTalk > 0) return
    chirp(pods[Math.random() < 0.5 ? 0 : 1], k)
    // near the worst of it they stop taking turns
    if (Math.random() < k) chirp(pods[Math.random() < 0.5 ? 0 : 1], k, 0.8, 0.02)
    nextTalk = k > 0.12 ? mix(0.55, 0.1, k) * (0.6 + Math.random() * 0.8) : Math.random() < 0.6 ? 0.13 : 1.6 + Math.random() * 2.6
    const l = k > 0.72 ? 2 : k > 0.25 ? 1 : 0
    if (clock - capAt > 4.5 || l > level) (capAt = clock), cap(T.babble[l], view === 'hall' ? panOf((a.x + b.x) / 2) : 0)
    if (l !== level) (level = l), l && tell(T.babble[l])
  }

  // ------------------------------------------------ the corridor
  let base = 1e9
  const kindOf = (k: number): Kind => {
    if (k < 0) return k === -1 ? 'lift' : 'pipe'
    if (k === base) return 'safe'
    if (k === base + 1) return 'euclid'
    if (k === base + 2) return 'side'
    if (k === base + 3) return 'cell'
    if (k > base + 3) return 'end'
    return (['plain', 'vent', 'pipe', 'board'] as const)[k % 4]
  }
  const tiles = new Map<string, HTMLCanvasElement>()
  const tile = (k: Kind) => {
    let c = tiles.get(k)
    if (!c) {
      if (tiles.size > 6) tiles.delete(tiles.keys().next().value!)
      tiles.set(k, (c = A.bay(k, L, u, fy / u, (H - fy) / u, dpr)))
    }
    return c
  }
  let cellC: HTMLCanvasElement | null = null
  const doorX = (n: number) => OX + BAY * (base + n) + DOOR
  /** Where the trolley stops for a door: the person is beside it, the lever within reach. */
  const at = (n: number) => doorX(n) - 22
  const opened = { cell: 0, side: 0 }
  const pull = { cell: 0, side: 0 }

  // ------------------------------------------------ the trolley
  const cart = { x: 0, v: 0, walk: 0, stride: 0, turn: 0 }
  let kv = 0
  const held = { l: false, r: false, u: false, d: false }
  let grab: { id: number; off: number; px: number } | null = null
  const limits = (): Pt => (view === 'out' ? [-176, Math.min(128, Math.max(-176, Math.min(a.x, b.x) - CART - 8))] : [0, base > 1e8 ? 1e9 : at(3)])
  let near = 0
  const rest = () => (view === 'out' ? (tall ? 16 : scr * 0.3) : mix(tall ? 6 : scr * 0.27, tall ? 50 : scr * 0.36, near))
  let step0 = 0
  let rattle = 0
  const moveCart = (dt: number) => {
    const was = cart.x
    const [lo, hi] = limits()
    const free = view === 'hall' ? st !== 'open' : st === 'leave'
    // the hand has the trolley: it is wherever the hand is, at once
    if (free) {
      if (grab) cart.x = lim(cam + grab.px / u - grab.off, lo, hi)
      const want = grab ? 0 : (held.r ? 1 : 0) - (held.l ? 1 : 0)
      kv += (want * (view === 'out' ? 62 : 105) - kv) * Math.min(1, dt * 11)
      if (Math.abs(kv) > 0.5) cart.x = lim(cart.x + kv * dt, lo, hi)
    }
    const d = cart.x - was
    cart.v += (d / Math.max(dt, 0.001) - cart.v) * Math.min(1, dt * 14)
    cart.walk += d
    cart.turn += d / 5.4
    cart.stride += ((Math.abs(cart.v) > 5 ? 1 : 0) - cart.stride) * Math.min(1, dt * 7)
    step0 += Math.abs(d)
    rattle += Math.abs(d)
    if (step0 > 42) (step0 = 0), sfx('passo-concreto', { vol: 0.1, rate: 1.1 })
    if (rattle > 17) (rattle = 0), hush({ f: 1500 + Math.random() * 900, q: 3, dur: 0.03, vol: 0.012 })
    // the picture goes after the trolley. With somebody between the shoes it takes more pushing to get anywhere
    const slow = view === 'hall' ? 1 - fear * 0.5 : 1
    let to = cart.x - rest()
    // on the way out it waits for whoever is slower: the two of them stay in it, even left behind
    if (st === 'leave') to = Math.max(to, Math.min(Math.max(a.x, b.x) + (tall ? 12 : 26) - scr, cart.x + 6))
    // and the door stays in it while it comes down
    if (st === 'shut') to = Math.max(to, 24 - scr)
    const off = to - cam
    cam += lim(off * (grab ? 2.3 : 3.4) * slow, -210, 210) * dt
  }

  // ------------------------------------------------ what is on it
  let seen = new Set<number>()
  /** Seconds each thing has been looked at. */
  let watched = [0, 0, 0, 0]
  let last = -1
  let bond = false
  let warned = false
  const hop = [0, 0, 0, 0]
  let hand: { i: Thing; x: number; y: number; id: number; dx: number; dy: number; lift: number; until: number; told: boolean } | null = null
  /** Things on their way back to the tray. */
  let home: { i: Thing; x: number; y: number }[] = []
  const rag = { on: 'cart' as 'cart' | 'hand' | 'floor', x: 0, y: 0, v: 0, sink: 0, id: 0, dx: 0, dy: 0, lift: 0 }
  /** While the radio talks about the rags, the pile slides out of its shelf. */
  let ragOut = 0
  let hat = 0
  let bubbles: { x: number; y: number; vx: number; vy: number; r: number; t: number; pop: number }[] = []
  let bubbleAt = 0
  const spotX = () => (hand ? hand.x + 42 : 0)

  const local = (e: PointerEvent): Pt => {
    const r = stage.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  /** From the screen to the corridor: along it, and up from the floor. */
  const world = (p: Pt): Pt => [cam + p[0] / u, (fy - p[1]) / u]
  const canShow = () => (view === 'hall' && ['show', 'walk'].includes(st)) || st === 'leave'

  const showing = (dt: number): boolean => {
    if (!hand) return false
    const h = hand
    const mid = (a.x + b.x) / 2
    const close = Math.abs(h.x - mid) < (tall ? 95 : 120) && h.y > -4 && h.y < 120
    if (st === 'leave' || !close) return false
    const w = (watched[h.i] += dt)
    const fresh = w < 6.5
    const to = h.i === 3 ? spotX() : h.x
    const wideTo = fresh ? (h.i === 3 ? 0.4 : 1) : 0
    for (const p of pods) {
      p.goal.v = 150
      p.goal.d = p.who ? 6 : 13
      p.goal.x = to + (p.who ? 17 : -17)
      p.wide = wideTo
      p.pupil = h.i === 3 && fresh ? 0.02 : 0.5
      p.look = { x: to, y: h.i === 3 ? 0 : h.y, z: 26 }
      p.tilt = 0
    }
    if (h.i === 0) {
      // one each, and neither lets go of its own
      if (clock > bubbleAt && fresh) {
        bubbleAt = clock + (calm ? 0.9 : 0.42)
        bubbles.push({ x: h.x, y: h.y, vx: (Math.random() - 0.4) * 34, vy: 13 + Math.random() * 12, r: 2.6 + Math.random() * 3.6, t: 0, pop: 0 })
        if (bubbles.length > 14) bubbles.shift()
        hush({ f: 900, to: 1700, q: 2, dur: 0.12, vol: 0.012, attack: 0.04 })
      }
      pods.forEach((p) => {
        const q = bubbles.filter((z) => !z.pop)[p.who]
        if (q) p.look = { x: q.x, y: q.y, z: 26 }
      })
    } else if (h.i === 1 && !calm) pods.forEach((p) => (p.tilt = Math.sin(clock * 2.4) * 0.3))
    else if (h.i === 2) {
      // one looks through, the other wants a turn
      const first = pods[Math.floor(clock / 2.2) % 2]
      first.goal.x = h.x - 6
      first.goal.d = 4
      first.look = { x: h.x + 1, y: 17, z: 60 }
    }
    if (!fresh) {
      for (const p of pods) {
        p.look = { x: cart.x + slot(others()[p.who % Math.max(1, others().length)] ?? 0), y: -TRAY + 8, z: 24 }
        p.tilt = p.who ? 0.16 : -0.16
      }
      if (!h.told && w > 7.4) (h.told = true), tell(T.bored), !speaking && say('old')
    }
    if (w > 1.1 && !seen.has(h.i)) novelty(h.i)
    return true
  }
  const others = () => THINGS.filter((i) => i !== hand?.i && watched[i] < 6.5)
  const novelty = (i: Thing) => {
    seen.add(i)
    last = i
    setNote('131.last', i)
    setNote('131.at', Date.now())
    help.ok()
    tell(T.react[i])
    burst(0.12, 6)
    if (!calm) a.goal.h = 7, later(150, () => (b.goal.h = 7)), later(230, () => (a.goal.h = 0)), later(380, () => (b.goal.h = 0))
    if (seen.size >= 3 && !bond) later(1700, () => void befriend())
  }
  let party = 0
  const befriend = async () => {
    if (bond) return
    bond = true
    party = calm ? 0.01 : 3.1
    base = Math.max(1, Math.ceil((cam + scr + 30 - OX) / BAY))
    tell(T.mine)
    burst(0.2, 9)
    go('walk')
    await wait(700)
    void say('mine')
  }

  const take = (i: Thing, p: Pt, id: number, touch: boolean) => {
    const w = world(p)
    const from: Pt = [cart.x + slot(i), -TRAY + 7]
    hand = { i, x: from[0], y: from[1], id, dx: from[0] - w[0], dy: from[1] - w[1], lift: touch ? 1 : 0, until: 0, told: false }
    home = home.filter((q) => q.i !== i)
    // the one they had kept is picked up again
    if (i === last) gift = false
    if (watched[i] >= 6.5 && !speaking && (a.x - cart.x) < 260 && st !== 'leave') hand.told = true, later(900, () => hand?.i === i && void say('old'))
    sfx(i === 0 ? 'copo' : i === 2 ? 'tecido' : 'botao', { vol: 0.14, rate: 1.2 })
    help.ok()
    stage.classList.add('is-held')
  }
  const letGo = () => {
    if (!hand) return
    home.push({ i: hand.i, x: hand.x, y: hand.y })
    hand = null
    for (const p of pods) (p.wide = 0), (p.pupil = 0.5), (p.tilt = 0)
    stage.classList.remove('is-held')
  }
  itemB.forEach((el, n) => {
    const i = n as Thing
    el.addEventListener('pointerdown', (e) => {
      if (e.button || hand) return
      e.stopPropagation()
      if (!canShow() && st !== 'peek') return
      el.setPointerCapture(e.pointerId)
      ptr = local(e)
      take(i, ptr, e.pointerId, e.pointerType === 'touch')
    })
    el.addEventListener('pointermove', (e) => hand?.id === e.pointerId && (ptr = local(e)))
    const up = (e: PointerEvent) => hand && hand.id === e.pointerId && letGo()
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('click', (e) => !e.detail && offer(i))
  })
  /** From the keyboard: held up in front of them for as long as it is news. */
  const offer = (i: Thing) => {
    if (!canShow() || (hand && hand.id >= 0)) return
    if (hand) letGo()
    take(i, [(cart.x + slot(i) - cam) * u, fy + (TRAY - 7) * u], -1, false)
    hand!.until = clock + (st === 'leave' ? 9 : 5)
  }
  const carry = (dt: number) => {
    if (hand) {
      if (hand.id >= 0) {
        const w = world(ptr)
        hand.lift *= Math.exp(-dt * 12)
        // a finger hides what it holds: on a touch screen the thing slides out from under it
        const up = hand.dy + (touchy ? (1 - hand.lift) * (34 / u) : 0)
        hand.x = w[0] + hand.dx
        hand.y = Math.max(5, w[1] + up)
      } else {
        const to: Pt = st === 'leave' ? [Math.min(a.x, b.x) - 46, 34] : [cart.x + CART + (tall ? 26 : 46), hand.i === 2 ? 18 : 40]
        hand.x += (to[0] - hand.x) * Math.min(1, dt * 7)
        hand.y += (to[1] - hand.y) * Math.min(1, dt * 7)
        if (clock > hand.until) letGo()
      }
    }
    for (const q of home) {
      q.x += (cart.x + slot(q.i) - q.x) * Math.min(1, dt * 11)
      q.y += (-TRAY + 7 - q.y) * Math.min(1, dt * 11)
    }
    home = home.filter((q) => Math.hypot(q.x - cart.x - slot(q.i), q.y + TRAY - 7) > 1)
    if (rag.on === 'hand') {
      const w = world(ptr)
      rag.lift *= Math.exp(-dt * 12)
      rag.x = w[0] + rag.dx
      rag.y = Math.max(0, w[1] + rag.dy + (touchy ? (1 - rag.lift) * (30 / u) : 0))
    } else if (rag.on === 'floor') {
      rag.v -= 900 * dt
      rag.y += rag.v * dt
      if (rag.y < 0) {
        if (rag.v < -120) sfx('tecido', { vol: 0.2 })
        rag.y = 0
        rag.v = 0
      }
      // left behind, it is back on its shelf by the time anybody looks
      if (rag.x < cam - 30 || rag.x > cam + scr + 60) rag.on = 'cart'
    }
    rag.sink *= Math.exp(-dt * 1.4)
    ragOut += ((st === 'hide' || st === 'run' ? 1 : 0) - ragOut) * Math.min(1, dt * 5)
    hat = Math.max(0, hat - dt * 0.7)
    for (const q of bubbles) {
      q.t += dt
      q.x += (q.vx + Math.sin(q.t * 3 + q.r) * 8) * dt
      q.vx *= Math.exp(-dt * 0.8)
      q.y += q.vy * dt
      if (q.pop) q.pop += dt * 5
      // on an eye that does not shut
      for (const p of pods) if (!q.pop && q.t > 0.8 && Math.hypot(q.x - p.x, q.y - p.h - 17) < q.r + 6) (q.pop = 0.01), p.bump(-2.4), chirp(p, 0.3)
      if (!q.pop && (q.y > 128 || q.t > 6)) q.pop = 0.01
    }
    bubbles = bubbles.filter((q) => q.pop < 1)
  }
  ragB.addEventListener('pointerdown', (e) => {
    if (e.button || rag.on === 'hand') return
    e.stopPropagation()
    if (view !== 'hall') return
    ragB.setPointerCapture(e.pointerId)
    ptr = local(e)
    const w = world(ptr)
    if (rag.on === 'cart') (rag.x = cart.x + 52 + ragOut * 15), (rag.y = -SHELF)
    Object.assign(rag, { on: 'hand', id: e.pointerId, dx: rag.x - w[0], dy: rag.y - w[1], v: 0, lift: 1 })
    sfx('tecido', { vol: 0.2 })
    help.ok()
    stage.classList.add('is-held')
  })
  ragB.addEventListener('pointermove', (e) => rag.on === 'hand' && rag.id === e.pointerId && (ptr = local(e)))
  const dropRag = (e: PointerEvent) => {
    if (rag.on !== 'hand' || rag.id !== e.pointerId) return
    stage.classList.remove('is-held')
    const over = rag.x > cart.x - 4 && rag.x < cart.x + CART - 4 && rag.y > 16
    rag.on = over ? 'cart' : 'floor'
    rag.v = 0
  }
  ragB.addEventListener('pointerup', dropRag)
  ragB.addEventListener('pointercancel', dropRag)
  const putRag = () => {
    if (view !== 'hall') return
    if (rag.on === 'floor') return void (rag.on = 'cart')
    Object.assign(rag, { on: 'floor', x: cart.x + CART + (tall ? 24 : 40), y: 30, v: 0 })
    help.ok()
  }
  ragB.addEventListener('click', (e) => !e.detail && putRag())

  // ------------------------------------------------ the hands on everything else
  let ptr: Pt = [0, 0]
  let touchy = false
  /** Whoever got here by keyboard keeps a focus when the scene changes under it. */
  let byKey = false
  let over = false
  stage.addEventListener('pointerdown', (e) => {
    touchy = e.pointerType === 'touch'
    byKey = false
    if (e.button || (e.target as Element).closest('button:not(.ep-push), .ep-sheet')) return
    ptr = local(e)
    if (view === 'lift' || grab) return
    stage.setPointerCapture(e.pointerId)
    grab = { id: e.pointerId, off: ptr[0] / u + cam - cart.x, px: ptr[0] }
    if (view === 'floor' && floor) (mopOff = [floor.mop.x - ptr[0], floor.mop.y - ptr[1]]), (mopping = true)
    stage.classList.add('is-push')
  }, true)
  stage.addEventListener('pointermove', (e) => {
    over = e.pointerType !== 'touch'
    if (hand?.id === e.pointerId || (rag.on === 'hand' && rag.id === e.pointerId)) return
    if (!grab || grab.id === e.pointerId) ptr = local(e)
    if (grab?.id !== e.pointerId) return
    grab.px = ptr[0]
    if (view === 'floor') mopTo()
    else if (st !== 'open') cart.x = lim(cam + grab.px / u - grab.off, ...limits())
  })
  const drop = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return
    grab = null
    mopping = false
    stage.classList.remove('is-push')
  }
  stage.addEventListener('pointerup', drop)
  stage.addEventListener('pointercancel', drop)
  stage.addEventListener('pointerleave', () => (over = false))
  const onKey = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (e.ctrlKey || e.metaKey || e.altKey || scrollY > H * 0.5 || el.closest?.('input, textarea, select, dialog, .sp-top, .sp-file, .sp-next, .mn-p')) return
    const dn = e.type === 'keydown'
    if (dn) byKey = true
    const k = ({ ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' } as const)[e.key as 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown']
    if (k && view !== 'lift') {
      if (view === 'floor' || k === 'l' || k === 'r') e.preventDefault()
      held[k] = dn
      if (dn) help.ok()
      // one tap of the key is one shove
      if (dn && !e.repeat && (k === 'l' || k === 'r')) kv += k === 'r' ? 60 : -60
      if (dn && !e.repeat && view === 'floor') nudge = k
      return
    }
    if (!dn || e.repeat) return
    if (/^[1-4]$/.test(e.key) && view !== 'floor') return offer((Number(e.key) - 1) as Thing)
    if (e.key === ' ' && !el.closest?.('button:not(.ep-push), a') && view === 'hall') e.preventDefault(), putRag()
  }
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKey)
  const letKeys = () => Object.assign(held, { l: false, r: false, u: false, d: false })
  addEventListener('blur', letKeys)

  // the levers: pulled with the hand that found them, or with one press
  for (const w of ['cell', 'side'] as const) {
    const el = levB[w]
    let from = 0
    let id = -1
    el.addEventListener('pointerdown', (e) => {
      if (e.button || st === 'open') return
      e.stopPropagation()
      el.setPointerCapture(e.pointerId)
      id = e.pointerId
      from = e.clientY - pull[w] * 20 * u
    })
    el.addEventListener('pointermove', (e) => {
      if (id !== e.pointerId || st === 'open') return
      pull[w] = lim((e.clientY - from) / (20 * u))
      if (pull[w] > 0.92) void open(w)
    })
    const up = (e: PointerEvent) => id === e.pointerId && (id = -1)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('click', () => void open(w))
  }
  const open = async (w: 'cell' | 'side') => {
    if (st === 'open' || view !== 'hall') return
    const r = run
    go('open')
    grab = null
    letGo()
    unsay()
    pull[w] = Math.max(pull[w], 0.5)
    sfx('alavanca', { vol: 0.4 })
    await wait(420)
    sfx('porta-metal', { vol: w === 'cell' ? 0.3 : 0.2, rate: 0.85 })
    opening = w
    const c = doorX(w === 'cell' ? 3 : 2)
    if (w === 'cell' && bond) {
      // no use telling them to wait outside
      await wait(650)
      for (const p of pods) Object.assign(p.goal, { x: c + (p.who ? 10 : -10), d: p.who ? -9 : -5, h: 0, v: 170 }), (p.look = null)
      burst(0.8, 6)
      await wait(900)
    } else {
      for (const p of pods) Object.assign(p.goal, { x: c + (p.who ? 12 : -12), d: -6, h: 0, v: 130 })
      await wait(1100)
    }
    veil.classList.add('is-on')
    await wait(calm ? 900 : 700)
    if (r === run) enter(w)
  }
  let opening: '' | 'cell' | 'side' = ''

  // ------------------------------------------------ a floor
  let floor: Floor | null = null
  let mopOff: Pt = [0, 0]
  let mopping = false
  let nudge: '' | 'l' | 'r' | 'u' | 'd' = ''
  let mopSnd = 0
  let calmFor = 0
  let lamp = 1, lampTo = 1
  let clear = 0
  let beats = 0
  let doneFloor = false
  const enter = (w: 'cell' | 'side', part = 0) => {
    how = w
    setNote('131.at', Date.now())
    view = 'floor'
    floor = floorOf(w)
    floor.size(W, H, dpr)
    lamp = lampTo = 1
    clear = 0
    beats = 0
    doneFloor = false
    opened[w] = pull[w] = 0
    opening = ''
    bubbles = []
    hand = null
    rag.on = 'cart'
    grab = null
    mopping = false
    const wide = W / floor.u
    for (const p of pods) {
      Object.assign(p, { free: false, back: false, spin: 0, fear: 0, wide: 0, tilt: 0, pupil: 0.5, look: null, hold: null, marks: [] })
      if (w === 'cell') p.put(wide * (tall ? (p.who ? 0.63 : 0.42) : p.who ? 0.6 : 0.49), p.who ? 0 : 5), (p.hold = 0.86), (p.pupil = 0.34), (p.wide = 0.5)
      else p.put(wide * (p.who ? 0.5 : 0.3), p.who ? 0 : 4)
    }
    if (part) for (let y = floor.top; y < floor.top + (H - floor.top) * part; y += floor.mop.r * 0.6) floor.wipe([0, y], [W, y])
    go(w)
    // what the corridor sounds like stays outside
    air.set(w === 'cell' ? 0 : 0.05, 0.6)
    hum.set(w === 'cell' ? 0 : 0.03, 0.6)
    later(120, () => veil.classList.remove('is-on'))
    tell(w === 'cell' ? T.inside : SAY.side)
    later(900, () => void say(w === 'cell' ? 'back' : 'side'))
    push.setAttribute('aria-label', T.mop[L])
    if (keys()) push.focus({ preventScroll: true })
  }
  const keys = () => byKey && scrollY < H * 0.5
  const mopTo = () => {
    const f = floor
    if (!f || !mopping || doneFloor) return
    const was: Pt = [f.mop.x, f.mop.y]
    f.mop.x = lim(ptr[0] + mopOff[0], 0, W)
    f.mop.y = lim(ptr[1] + mopOff[1], f.top + f.mop.r * 0.3, H - 8)
    rub(was)
  }
  const rub = (was: Pt) => {
    const f = floor!
    const d = Math.hypot(f.mop.x - was[0], f.mop.y - was[1])
    if (d < 0.5) return
    f.wipe(was, [f.mop.x, f.mop.y])
    f.stir(f.mop.y, lim(d / 34, 0.12, 1))
    calmFor = 0
    mopSnd += d
    if (mopSnd > 150) {
      mopSnd = 0
      sfx('vassoura', { vol: 0.2, rate: 0.72, pan: lim((f.mop.x / W - 0.5) * 1.2, -0.7, 0.7) })
      if (Math.random() < 0.3) hush({ f: 700, to: 380, q: 1.2, dur: 0.22, vol: 0.03, attack: 0.05 })
    }
    help.ok()
  }
  const floorStep = (dt: number) => {
    const f = floor!
    const was: Pt = [f.mop.x, f.mop.y]
    if (mopping && !doneFloor) {
      // from wherever it was picked up, the mop comes to lie just above the finger
      const to = touchy ? -46 : 0
      const k = Math.min(1, dt * 13)
      mopOff[0] -= mopOff[0] * k
      mopOff[1] += (to - mopOff[1]) * k
      f.mop.x = lim(ptr[0] + mopOff[0], 0, W)
      f.mop.y = lim(ptr[1] + mopOff[1], f.top + f.mop.r * 0.3, H - 8)
      rub(was)
    }
    const [kx, ky] = [(held.r ? 1 : 0) - (held.l ? 1 : 0), (held.d ? 1 : 0) - (held.u ? 1 : 0)]
    if (nudge && !kx && !ky && !doneFloor) {
      // a key let go before the picture moved still moves the mop
      f.mop.x = lim(f.mop.x + (nudge === 'r' ? 40 : nudge === 'l' ? -40 : 0), 0, W)
      f.mop.y = lim(f.mop.y + (nudge === 'd' ? 32 : nudge === 'u' ? -32 : 0), f.top + f.mop.r * 0.3, H - 8)
      rub(was)
    }
    nudge = ''
    if ((kx || ky) && !doneFloor) {
      const v = Math.max(420, W * 0.6) * dt
      f.mop.x = lim(f.mop.x + kx * v, 0, W)
      f.mop.y = lim(f.mop.y + ky * v * 0.8, f.top + f.mop.r * 0.3, H - 8)
      rub(was)
    }
    f.mop.vx += ((f.mop.x - was[0]) / dt - f.mop.vx) * Math.min(1, dt * 12)
    f.mop.vy += ((f.mop.y - was[1]) / dt - f.mop.vy) * Math.min(1, dt * 12)
    calmFor += dt
    const p = f.done()
    lamp += lim(lampTo - lamp, -dt * 0.45, dt * 0.45)
    if (doneFloor) clear = Math.min(1, clear + dt * 0.75)
    if (st === 'cell') {
      // nothing in here makes a sound. Three things happen, slowly, and the two of them do not move for any of it
      if (beats === 0 && p > 0.28) (beats = 1), (lampTo = 0.18), tell(T.dim), later(3600, () => (lampTo = 1))
      if (beats === 1 && p > 0.52) {
        beats = 2
        const x0 = (a.x + b.x) * 0.5 * f.u
        const y0 = H * 0.125 + 18 * f.u
        f.drip(x0, y0)
        later(260, () => f.stir(y0, 1))
        later(700, () => f.stir(y0, 0.7))
        tell(T.drip)
      }
      if (beats === 2 && p > 0.74) (beats = 3), Object.assign(a.goal, { x: a.x - 7, v: 14 }), later(2600, () => (a.goal.x = a.x + 7)), tell(T.still)
    } else if (st === 'side') {
      // wet floor, no brakes
      for (const q of pods) {
        const wide = W / f.u
        if (clock > skate[q.who]) {
          skate[q.who] = clock + 1.3 + Math.random() * 1.8
          q.goal.x = wide * (0.1 + Math.random() * 0.8)
          q.goal.v = calm ? 50 : 120 + p * 120
          q.goal.d = Math.random() * 5
          if (!calm && Math.random() < p) q.spin = (Math.random() < 0.5 ? 1 : -1) * Math.PI * 2
          if (Math.random() < 0.7) burst(0.1, 3)
        }
        // one of them always has an eye on the window
        q.look = Math.abs(q.vx) < 30 ? (Math.floor(clock / 4) % 2 === q.who && p > 0.5 ? { x: wide * 0.68, y: 120, z: 12 } : { x: f.mop.x / f.u, y: 0, z: 40 }) : null
      }
      if (beats === 0 && p > 0.3) (beats = 1), tell(T.skate)
    }
    if (!doneFloor && p > 0.9) void floorDone()
  }
  const skate = [0, 0.6]
  const floorDone = async () => {
    doneFloor = true
    mopping = false
    const r = run
    tell(st === 'cell' ? T.clean : T.window)
    help.ok()
    if (st === 'side') {
      await wait(1500)
      await say('window')
      await wait(500)
    } else await wait(3400)
    if (r !== run) return
    veil.classList.add('is-on')
    await wait(750)
    if (r !== run) return
    if (how === 'cell') leave()
    else lift()
  }

  // ------------------------------------------------ out, backwards
  let slab = 0
  let lost = 0
  let lostSaid = 0
  const leave = () => {
    view = 'out'
    unsay()
    Object.assign(cart, { x: tall ? 104 : 112, v: 0 })
    cam = cart.x - rest()
    slab = 0
    lost = lostSaid = 0
    grab = null
    for (const p of pods) {
      p.put(cart.x + CART + behind(p), p.who ? 3 : 11)
      Object.assign(p, { hold: 1.12, look: null, fear: 0.2, wide: 0.35, pupil: 0.36, tilt: 0 })
    }
    go('leave')
    later(120, () => veil.classList.remove('is-on'))
    tell(T.leaving)
    later(800, () => void say('leave'))
  }
  /** How far from the trolley each of them likes to be on the way out. */
  const behind = (p: Pod) => (tall ? (p.who ? 33 : 13) : p.who ? 46 : 22)
  const leaving = (dt: number) => {
    const lit = hand?.i === 3 ? spotX() : null
    let far = false
    for (const p of pods) {
      const to = cart.x + CART + behind(p)
      const gap = p.x - to
      // they notice whoever is close, or a light that comes in from the side
      const called = lit !== null && Math.abs(lit - p.x) < 80
      p.goal.d = p.who ? 3 : 11
      p.goal.v = 42
      if (called) p.goal.x = Math.min(p.x, Math.max(lit! - 6 + (p.who ? 24 : 0), to))
      else if (gap > 78) (p.goal.x = p.x), (far = true)
      else p.goal.x = gap > 0 ? Math.max(to, p.x - 30) : p.x
    }
    if (far) lost += dt
    else lost = 0
    if (lost > 1.4 && lostSaid === 0 && !speaking) (lostSaid = 1), tell(T.lost), void say('leave')
    if (lost > 5 && lostSaid === 1 && !speaking) (lostSaid = 2), void say('lamp')
    if (a.x < -30 && b.x < -24 && cart.x + CART < -26) void shutDoor()
  }
  const shutDoor = async () => {
    const r = run
    go('shut')
    grab = null
    letGo()
    unsay()
    sfx('porta-pesada', { vol: 0.24, rate: 0.9 })
    slabTo = 1
    await wait(1300)
    note({ f: 88, to: 52, dur: 0.3, vol: 0.09, attack: 0.02 })
    air.set(0.1)
    hum.set(0.05)
    await wait(500)
    if (r !== run) return
    tell(T.shut)
    for (const p of pods) {
      Object.assign(p, { hold: null, fear: 0, wide: 0.7, pupil: 0.6, look: { x: cart.x - 20, y: 120, z: 40 } })
      if (!calm) p.spin = (p.who ? 1 : -1) * Math.PI * 2
    }
    burst(0.15, 10)
    await wait(2300)
    veil.classList.add('is-on')
    await wait(750)
    if (r === run) lift()
  }
  let slabTo = 0

  // ------------------------------------------------ the lift, and the sheet of the hour
  let shut = 0
  let shutGo = false
  const wrote = [0, 0]
  const lift = () => {
    view = 'lift'
    unsay()
    shut = 0
    shutGo = false
    floor = null
    for (const p of pods) {
      p.put(p.who ? 15 : -15, p.who ? 1 : 5)
      Object.assign(p, { hold: null, back: false, free: false, spin: 0, fear: 0, wide: 0.25, pupil: 0.55, tilt: 0, look: { x: 0, y: 42, z: 60 } })
    }
    const txt = how === 'side' ? T.wet : T.cell
    rows.forEach((q, i) => {
      q.querySelector('.ep-ink')!.textContent = txt[i][L]
      q.setAttribute('aria-label', `${T.write[L]}: ${T.row[i][L]}`)
      ink(i, wrote[i])
    })
    sheetEl.hidden = false
    sheetEl.classList.remove('is-end')
    go('lift')
    air.set(0.07)
    later(120, () => veil.classList.remove('is-on'))
    if (keys()) later(200, () => rows[0].focus({ preventScroll: true }))
    if (wrote[0] < 1) later(1000, () => void say('sheet'))
    else if (wrote[1] >= 1) void close()
  }
  const ink = (i: number, k: number) => {
    const old = wrote[i]
    wrote[i] = Math.max(old, lim(k))
    rows[i].style.setProperty('--k', wrote[i].toFixed(3))
    rows[i].classList.toggle('is-done', wrote[i] >= 1)
    if (wrote[i] >= 1) rows[i].setAttribute('aria-label', `${T.row[i][L]}: ${(how === 'side' ? T.wet : T.cell)[i][L]}`)
    if (old < 1 && wrote[i] >= 1 && view === 'lift') {
      burst(0.1, 3)
      tell((how === 'side' ? T.wet : T.cell)[i])
      if (wrote[0] >= 1 && wrote[1] >= 1) void close()
      else if (keys()) rows[1 - i].focus({ preventScroll: true })
    }
  }
  rows.forEach((q, i) => {
    let id = -1
    let said = 0
    q.addEventListener('pointerdown', (e) => {
      if (e.button || wrote[i] >= 1) return
      id = e.pointerId
      q.setPointerCapture(id)
      sfx('caneta', { vol: 0.25 })
    })
    q.addEventListener('pointermove', (e) => {
      if (id !== e.pointerId) return
      const r = q.querySelector('.ep-line')!.getBoundingClientRect()
      const k = (e.clientX - r.left) / r.width
      // the pen writes where it goes, from what is already written
      if (k > wrote[i] && k < wrote[i] + 0.35) ink(i, k > 0.93 ? 1 : k)
      if (Math.abs(k - said) > 0.12) (said = k), hush({ f: 2700, q: 1.6, dur: 0.06, vol: 0.03 })
    })
    const up = () => (id = -1)
    q.addEventListener('pointerup', up)
    q.addEventListener('pointercancel', up)
    q.addEventListener('click', () => {
      if (wrote[i] >= 1 || wrote[i] > 0.5) return void ink(i, 1)
      // one press: the hand writes it
      sfx('caneta', { vol: 0.25 })
      const r = run
      const go1 = () => {
        if (r !== run || wrote[i] >= 1) return
        ink(i, wrote[i] + (calm ? 0.2 : 0.045))
        later(28, go1)
      }
      go1()
    })
  })
  const close = async () => {
    const r = run
    await wait(1100)
    if (r !== run) return
    unsay()
    sheetEl.classList.add('is-down')
    sfx('elevador-sino', { vol: 0.16 })
    await wait(900)
    sfx('elevador-porta', { vol: 0.24 })
    shutGo = true
    for (const p of pods) Object.assign(p.goal, { x: p.who ? 9 : -9, v: 30 })
    await wait(calm ? 4600 : 5200)
    if (r !== run) return
    end()
  }
  const end = () => {
    shut = 1
    go('end')
    setNote('131.at', Date.now())
    sheetEl.classList.remove('is-down')
    sheetEl.classList.add('is-end')
    focusEnd($('.ep-sheet h2'))
  }
  $('.ep-again').addEventListener('click', () => {
    run++
    how = ''
    wrote[0] = wrote[1] = 0
    sheetEl.hidden = true
    sheetEl.classList.remove('is-end')
    greet()
    push.focus({ preventScroll: true })
  })

  // ------------------------------------------------ how it starts
  /** They were waiting by the lift, with the last thing that was shown to them. */
  let gift = false
  const reset = () => {
    view = 'hall'
    Object.assign(cart, { x: 0, v: 0 })
    near = fear = 0
    grab = null
    hand = null
    home = []
    bubbles = []
    rag.on = 'cart'
    warned = climbed = false
    climb = 0
    bold = 0
    miss = 0
    party = 0
    Object.assign(opened, { cell: 0, side: 0 })
    Object.assign(pull, { cell: 0, side: 0 })
    seen = new Set()
    watched = [0, 0, 0, 0]
    cam = cart.x - rest()
    for (const p of pods) Object.assign(p, { hold: null, back: false, free: false, spin: 0, fear: 0, wide: 0, pupil: 0.5, tilt: 0, look: null, marks: [] })
    title.hidden = false
  }
  const greet = () => {
    reset()
    bond = true
    gift = last >= 0
    base = 1
    if (last >= 0) watched[last] = 9, seen.add(last)
    a.put(cart.x + CART + 24, 12)
    b.put(cart.x + CART + 62, 7)
    for (const p of pods) p.wide = 0.8
    go('walk')
    tell(T.mine)
    later(600, () => burst(0.15, 8))
    later(1500, () => pods.forEach((p) => (p.wide = 0)))
  }
  const strangers = () => {
    reset()
    bond = false
    base = 1e9
    go('peek')
    const o = pillar()
    a.put(o + 16, -8)
    b.put(o + 19, -9, 29)
    tell(T.peek)
  }

  // ------------------------------------------------ what they do in the corridor
  const pillar = () => OX + BAY * Math.ceil((cart.x + CART + 12 - OX) / BAY)
  let bold = 0
  let miss = 0
  let caught = 0
  let climb = 0
  let climbed = false
  let fear = 0
  let runAt = 0
  const hide = async () => {
    const r = run
    go('hide')
    for (const p of pods) Object.assign(p.goal, { x: cart.x + scr + 160, d: -8, h: 0, v: 260 }), (p.look = null)
    burst(0.15, 4)
    await wait(500)
    void say('roll')
    await wait(3400)
    if (r !== run) return
    tell(T.coming)
    charge(1)
  }
  const charge = (k: number) => {
    go('run')
    caught = 0
    runAt = clock
    for (const p of pods) {
      p.put(cam + scr + 170 + p.who * 46, p.who ? 9 : 14)
      p.free = true
      p.vx = -(calm ? 120 : 340) * k
      p.look = null
    }
    cap(T.coming, 0.7)
    for (let i = 0; i < 7; i++) hush({ f: 300 + i * 90, q: 2, dur: 0.16, vol: 0.012 + i * 0.004, at: i * 0.12, pan: 0.6 - i * 0.05, attack: 0.05 })
  }
  const running = async () => {
    const [rx, ry] = [rag.x, rag.y]
    for (const p of pods) {
      if (p.free && rag.on !== 'cart' && ry < 24 && Math.abs(p.x - rx) < 19) {
        // into the rags, up to the eye
        p.free = false
        p.vx *= 0.12
        p.bump(calm ? 1.2 : 5.4)
        Object.assign(p.goal, { x: rx + (p.who ? 11 : -3), h: 0, v: 80 })
        rag.sink = 1
        caught++
        sfx('tecido', { vol: 0.4 })
        hush({ f: 240, to: 120, q: 0.8, dur: 0.16, vol: 0.1 })
        if (caught === 1) hat = 1
        if (caught === 2) arrive(T.soft)
      }
    }
    // the first one is in the way of the second
    if (caught === 1 && clock - runAt > 6) arrive(T.soft)
    if (!caught && a.x < cam - 60 && b.x < cam - 60 && a.free) {
      a.free = b.free = false
      a.vx = b.vx = 0
      const r = run
      miss++
      tell(T.passed)
      for (const p of pods) Object.assign(p.goal, { x: p.x, d: p.d })
      await wait(500)
      // a long way off, something soft
      hush({ f: 190, to: 90, q: 0.7, dur: 0.24, vol: 0.05, pan: -0.8 })
      sfx('papel-grande', { vol: 0.08, pan: -0.8 })
      await wait(1100)
      if (r !== run || st !== 'run') return
      if (miss < 2) {
        for (const p of pods) p.put(cam - 50 - p.who * 40, p.who ? 7 : 14), Object.assign(p.goal, { x: cam + scr + 200, v: 190 })
        burst(0.2, 5)
        await wait(calm ? 3600 : 2300)
        if (r === run && st === 'run' && !caught) charge(0.8)
      } else {
        // nothing soft anywhere: they turn round and round until it wears off
        for (const p of pods) {
          p.put(cam - 40 - p.who * 40, p.who ? 7 : 14)
          Object.assign(p.goal, { x: cart.x + CART + (p.who ? 50 : 24), v: 150 })
          if (!calm) p.spin = Math.PI * 6
        }
        await wait(1500)
        if (r === run && st === 'run') arrive(T.stop)
      }
    }
  }
  const arrive = (t: { en: string; 'pt-BR': string }) => {
    go('show')
    tell(t)
    for (const p of pods) p.wide = 1
    later(900, () => burst(0.1, 6))
    later(1900, () => !hand && pods.forEach((p) => (p.wide = 0)))
    idle = 0
  }
  let idle = 0
  const gaze = [0, 0]
  const face = () => ({ x: cart.x - 22, y: 132, z: 34 })
  const company = (dt: number) => {
    const moving = Math.abs(cart.v) > 14
    idle = moving ? 0 : idle + dt
    const front = cart.x + CART
    const reach = tall ? 54 : 100
    if (showing(dt)) return void babble(dt, 0.08, 0.7)
    for (const p of pods) {
      p.fear = 0
      p.back = false
      p.goal.h = 0
      p.wide = Math.max(0, p.wide - dt * 0.8)
    }
    if (party > 0) {
      // round and round the trolley
      party -= dt
      pods.forEach((p) => {
        const t = clock * 4.6 + p.who * Math.PI
        Object.assign(p.goal, { x: cart.x + 34 + Math.cos(t) * (tall ? 62 : 84), d: 4 + Math.sin(t) * 13, v: 300 })
        p.look = null
        p.wide = 0.6
      })
      return void babble(dt, 0.2, 2)
    }
    // the first door is only something to look into
    if (bond && !climbed && cart.x + CART > doorX(0) - 74 && cart.x < doorX(0) + 30) {
      if (!climb) tell(T.climb), burst(0.1, 5)
      climb += dt
      for (const p of pods) {
        const t = climb - p.who * 0.35
        Object.assign(p.goal, { x: doorX(0) + (p.who ? 12 : -12), d: -2, v: 190, h: t > 0.55 && climb < 5 ? 82 : 0 })
        p.back = t > 0.35 && !(climb > 3.4 && climb < 4.3 && p.who === 0)
        p.look = p.back ? null : { x: cart.x - 22, y: 130, z: 40 }
        p.wide = 0.6
      }
      if (climb > 5.8) climbed = true
      return void babble(dt, 0.06, 1.4)
    }
    const f2 = bond ? lim(1 - (Math.abs(cart.x - at(1)) - 50) / 110) * 0.55 : 0
    const f3 = bond ? ease(lim((cart.x - at(3) + 250) / 235)) : 0
    const to = Math.max(f2, f3)
    fear += (to - fear) * Math.min(1, dt * 4)
    near += ((f2 > 0.2 || f3 > 0.3 ? 1 : 0) - near) * Math.min(1, dt * 1.8)
    if (fear > 0.2) {
      const px = cart.x - 34
      const pile = f3 > 0.86
      pods.forEach((p) => {
        p.fear = fear
        p.look = p.who ? { x: px + 6, y: 128, z: 40 } : { x: doorX(f3 ? 3 : 1), y: 60, z: 60 }
        if (pile) {
          // one on top of the other, on top of a shoe
          Object.assign(p.goal, { x: px + 15 + (p.who ? 1 : 0), d: 12, h: p.who ? 27 : 0, v: 170 })
          p.wide = 0.4
        } else {
          const t = clock * mix(2.4, 4.4, fear) + p.who * Math.PI
          Object.assign(p.goal, { x: px + Math.cos(t) * 25 + (cart.v > 0 ? 7 : 0), d: 5 + Math.sin(t) * 10, v: 260 })
        }
      })
      babble(dt, fear, 1 + fear * 0.8)
      if (f3 > 0.94 && !warned) {
        warned = true
        tell(T.pile)
        const r = run
        void say('door').then(async () => {
          await wait(500)
          if (r === run && st === 'walk') void say('either')
        })
      }
      return
    }
    // nothing to fear: they roll ahead, stop too late, and come back to see what is keeping you
    pods.forEach((p) => {
      const t = clock * 0.6 + p.who * 2.4
      Object.assign(p.goal, { x: front + (p.who ? reach * 0.62 : reach * 0.24) + Math.sin(t) * (tall ? 7 : 15) + (moving ? cart.v * 0.12 : 0), d: p.who ? 5 : 13, v: 190 })
      if (clock > gaze[p.who]) (gaze[p.who] = clock + 1.4 + Math.random() * 2.4), (want[p.who] = Math.random())
      const w = want[p.who]
      const left = others()
      const i = left[Math.floor(w * 97) % Math.max(1, left.length)]
      p.tilt = !moving && w > 0.6 ? (w > 0.8 ? 0.22 : -0.22) : 0
      // where they look is all the advice there is
      p.look = moving && w > 0.5 ? null : over && w < 0.22 ? { x: cam + ptr[0] / u, y: (fy - ptr[1]) / u, z: 40 } : st === 'show' && i !== undefined && w < 0.72 ? { x: cart.x + slot(i), y: -TRAY + 8, z: 22 } : w < 0.86 ? face() : { x: p.who ? a.x : b.x, y: 16, z: 6 }
      if (st === 'show' && idle > 2.5 && i !== undefined && w < 0.72 && hop[i] <= 0 && Math.random() < dt * 0.5) hop[i] = 1
    })
    babble(dt, 0.04, 0.8)
  }
  const want = [0.3, 0.6]
  const peeking = (dt: number) => {
    const o = pillar()
    const moving = Math.abs(cart.v) > 22
    bold = lim(bold + (moving ? -dt * 1.8 : dt * 0.3), 0, 1.6)
    const k = ease(lim(bold * 1.35))
    const out = lim((bold - 1) * 2)
    Object.assign(a.goal, { x: o + 17 - k * 17 - out * 13, d: -8, v: 90 })
    Object.assign(b.goal, { x: o + 19 - k * 18 - out * 4, d: -9, h: 29, v: 90 })
    for (const p of pods) (p.look = { x: cart.x + 30, y: 60, z: 34 }), (p.wide = k * 0.5)
    if (bold > 0.8) babble(dt, 0.02, 0.8)
    if (bold >= 1.6 || (cart.x + CART > o - 26 && moving)) void hide()
  }

  // ------------------------------------------------ somebody seems lost
  const help = stuck(() => {
    if (st === 'show') return void say('show')
    if (st === 'run' && !miss) return void say('roll')
    if (st === 'walk' && warned) return void say('either')
    if (st === 'cell') return void say('back')
    if (st === 'leave') return void say(lost ? 'lamp' : 'leave')
    if (st === 'lift') return void say('sheet')
  }, { after: 14, times: 9, when: () => !speaking && !hand && !grab && scrollY < H * 0.4 })

  // ------------------------------------------------ every frame
  const px = (v: number) => (v - cam) * u
  const away = () => document.hidden || scrollY > H
  let raf = 0
  let lastT = performance.now()
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    const dt = lim((t - lastT) / 1000, 0.001, 0.04)
    lastT = t
    if (away()) return
    clock += dt
    if (view === 'hall') {
      moveCart(dt)
      if (st === 'peek') peeking(dt)
      else if (st === 'run') void running()
      else if (st === 'show' || st === 'walk') company(dt)
      else if (st === 'open' && opening) opened[opening] = Math.min(1, opened[opening] + dt * 1.1)
      for (const w of ['cell', 'side'] as const) if (st === 'open' && w === opening) pull[w] += (1 - pull[w]) * Math.min(1, dt * 9)
      for (let i = 0; i < 4; i++) hop[i] = Math.max(0, hop[i] - dt * 2.2)
      carry(dt)
    } else if (view === 'out') {
      moveCart(dt)
      if (st === 'leave') leaving(dt)
      slab += lim(slabTo - slab, -dt, dt * 0.8)
      if (st !== 'shut') slabTo = slab = 0
      carry(dt)
    } else if (view === 'floor') floorStep(dt)
    else if (shutGo) shut = Math.min(1, shut + dt / (calm ? 4.2 : 4.8))
    if (view === 'lift' && shut > 0.3) for (const p of pods) (p.tilt = (p.who ? -1 : 1) * 0.2 * lim((shut - 0.3) * 2)), (p.wide = 0.25 + shut * 0.5)
    for (const p of pods) p.step(dt, calm)
    paint(dt)
    overlay()
  }

  // ------------------------------------------------ drawing
  const cat = (q: G, k: number) => {
    // somebody lives in there, and is going past the window
    q.save()
    q.beginPath()
    q.rect(-20, -115, 40, 32)
    q.clip()
    q.translate(mix(-34, 40, k), -83 + Math.abs(Math.sin(k * 22)) * -1)
    q.fillStyle = '#8f7040'
    q.beginPath()
    q.moveTo(-30, 4)
    q.quadraticCurveTo(-26, -9, -8, -9)
    q.lineTo(-6, -15)
    q.lineTo(-4, -23)
    q.lineTo(0, -17.5)
    q.lineTo(5, -17.5)
    q.lineTo(9, -23)
    q.lineTo(11, -14)
    q.quadraticCurveTo(13, -7, 5, -4)
    q.lineTo(4, 4)
    q.fill()
    q.restore()
  }
  const inHand = (q: G) => {
    if (!hand) return
    q.save()
    q.translate(hand.x, -hand.y)
    if (hand.i === 0 && !calm) q.rotate(Math.sin(clock * 5) * 0.12)
    const who = Math.abs(a.x - hand.x) < Math.abs(b.x - hand.x) ? a : b
    A.thing(q, hand.i, true, hand.i === 1 ? (z) => {
      z.fillStyle = '#efe4cc'
      z.fillRect(-8, -8, 16, 16)
      z.save()
      z.translate(0, 13)
      z.scale(-0.74, 0.74)
      z.translate(-who.x, who.h)
      who.draw(z, true)
      z.restore()
    } : undefined, true)
    q.restore()
  }
  /** Everything that stands on the floor, drawn once for real and once for the wax. */
  const things = (q: G, real: boolean) => {
    const behind = pods.filter((p) => p.d < 0).sort((m, n) => m.d - n.d)
    const inside = st === 'open' && opening === 'cell'
    for (const p of behind) {
      if (view === 'hall' && !inside && (st === 'peek' || st === 'hide') && real) {
        // the pillar is in front of them
        q.save()
        q.beginPath()
        const o = pillar()
        q.rect(cam - 20, -400, o - cam + 20, 460)
        q.rect(o + 36, -400, 900, 460)
        q.clip()
        lay(q, p, real)
        q.restore()
      } else lay(q, p, real)
    }
    const hand1: Pt = [cart.x - 6 - (cart.x - 34), -91]
    const body = { walk: cart.walk, stride: cart.stride, hand: hand1, hand2: [hand1[0] + 2, -90] as Pt, lean: lim(cart.v * 0.03, -4, 6) }
    if (real) for (const [sx, sw] of [[cart.x + 38, 42], [cart.x - 34, 20]]) oval(q, view === 'out' ? 'rgb(0 0 0 / 0.3)' : 'rgb(80 58 24 / 0.26)', sx, 1.5, sw, 3.4)
    q.save()
    q.translate(cart.x - 34, 0)
    A.person(q, body, 'back')
    q.restore()
    q.save()
    q.translate(cart.x, 0)
    A.cart(q, cart.turn, Math.min(6, u * dpr), speaking)
    if (rag.on === 'cart') {
      const nod = (st === 'hide' || st === 'run') && !calm ? Math.max(0, Math.sin(clock * 5)) * 9 : 0
      q.save()
      q.translate(52 + ragOut * 15, SHELF - 0.5 - nod)
      q.rotate(nod * 0.012)
      A.rags(q)
      q.restore()
    }
    THINGS.forEach((i) => {
      if (hand?.i === i || home.some((h) => h.i === i) || (gift && last === i)) return
      q.save()
      q.translate(slot(i), TRAY - 7 - Math.sin(hop[i] * Math.PI) * (calm ? 1 : 5) + (i === 2 ? 1 : 0))
      if (i === 1) q.translate(0, -1), q.rotate(2.2)
      if (i === 3) q.rotate(-0.05)
      A.thing(q, i, false)
      q.restore()
    })
    q.restore()
    q.save()
    q.translate(cart.x - 34, 0)
    A.person(q, body, 'front')
    q.restore()
    for (const h of home) {
      q.save()
      q.translate(h.x, -h.y)
      A.thing(q, h.i, h.i === 1)
      q.restore()
    }
    if (gift && last >= 0) {
      q.save()
      q.translate(CART + (tall ? 50 : 92), last === 1 ? -9 : last === 0 ? -8 : -6)
      if (last === 1) q.rotate(1.9)
      A.thing(q, last as Thing, false)
      q.restore()
    }
    const inFront = pods.filter((p) => p.d >= 0).sort((m, n) => m.d - n.d || m.h - n.h)
    if (hand?.i === 3 && real) A.beam(q, hand.x + 9, -hand.y, spotX())
    const ragFirst = rag.on !== 'cart'
    for (const p of inFront) lay(q, p, real)
    if (ragFirst) {
      // in front of them, so that they go into it
      q.save()
      q.translate(rag.x, -rag.y + (real ? 7 : 0))
      if (real) oval(q, 'rgb(80 58 24 / 0.22)', 0, rag.y, 17, 3)
      A.rags(q, rag.sink, -1)
      q.restore()
    }
    inHand(q)
  }
  const lay = (q: G, p: Pod, real: boolean) => {
    if (p.x < cam - 40 || p.x > cam + scr + 40) return
    q.save()
    q.translate(0, real ? p.d * 0.62 : -p.d * 0.62)
    if (real && p.h < 40) oval(q, view === 'out' ? 'rgb(0 0 0 / 0.3)' : 'rgb(80 58 24 / 0.3)', p.x, 0.6, 9.5 - p.h * 0.1, 2.4)
    p.draw(q, calm)
    if (p.who === 0 && hat > 0 && p.d >= 0) {
      q.save()
      const k = 1 - hat
      q.translate(p.x + (k > 0.55 ? (k - 0.55) * 60 : 0), -p.h - 30 + (k > 0.55 ? ((k - 0.55) * 11) ** 2 : 0))
      q.rotate(0.1 + (k > 0.55 ? (k - 0.55) * 3 : 0))
      A.rag(q, lim(hat * 5))
      q.restore()
    }
    if (real) p.chat(q)
    q.restore()
  }
  const paint = (dt: number) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.globalAlpha = 1
    if (view === 'floor' && floor) return void floor.draw(g, { t: clock, dt, pods, calm, lamp, up: mopping ? 0 : 0, clear: ease(clear) })
    if (view === 'lift') {
      const [lu, ly] = liftAt()
      return void liftView(g, W, H, pods, ease(shut), calm, lu, ly)
    }
    // the walls
    if (view === 'hall') {
      for (let k = Math.floor((cam - OX) / BAY); OX + k * BAY < cam + scr; k++) g.drawImage(tile(kindOf(k)), Math.round(px(OX + k * BAY) * dpr) / dpr, 0, BAY * u + 1, H)
    } else {
      cellC ??= A.cellBack(L, u, fy / u, (H - fy) / u, dpr)
      g.fillStyle = '#100d0b'
      g.fillRect(0, 0, W, H)
      g.drawImage(cellC, px(0), 0, 430 * u, H)
      for (let k = -2; k < 0; k++) g.drawImage(tile(k === -1 ? 'plain' : 'pipe'), px(k * BAY - 14), 0, BAY * u + 1, H)
    }
    g.save()
    g.translate(-cam * u, fy)
    g.scale(u, u)
    if (view === 'hall' && base < 1e8) {
      const names: Kind[] = ['safe', 'euclid', 'side', 'cell']
      names.forEach((k, n) => {
        const o = doorX(n) - DOOR
        if (o > cam + scr || o + BAY < cam) return
        g.save()
        g.translate(o, 0)
        A.leaf(g, k, k === 'cell' ? ease(opened.cell) : k === 'side' ? ease(opened.side) : 0)
        if (k === 'safe' && climb > 1.2 && climb < 5) g.save(), g.translate(DOOR, 0), cat(g, (climb - 1.2) / 3.6), g.restore()
        if (k === 'side' || k === 'cell') A.lever(g, A.LEVER, pull[k], k === 'side')
        g.restore()
      })
    }
    g.restore()
    // the wax gives everything back, a little less with every step away
    const m = mirror.getContext('2d')!
    m.setTransform(1, 0, 0, 1, 0, 0)
    m.globalCompositeOperation = 'source-over'
    m.clearRect(0, 0, mirror.width, mirror.height)
    m.setTransform(0.6 * u, 0, 0, -0.6 * u, -cam * u * 0.6, 0)
    things(m, false)
    m.setTransform(1, 0, 0, 1, 0, 0)
    m.globalCompositeOperation = 'destination-out'
    const fade = m.createLinearGradient(0, 0, 0, mirror.height)
    fade.addColorStop(0, 'rgb(0 0 0 / 0.55)')
    fade.addColorStop(1, 'rgb(0 0 0 / 0.97)')
    m.fillStyle = fade
    m.fillRect(0, 0, mirror.width, mirror.height)
    g.drawImage(mirror, 0, fy, W, H - fy)
    if (view === 'out') {
      // two blue points in the dark floor, from here to the lift
      g.globalCompositeOperation = 'lighter'
      for (const p of pods) {
        const [gx, gy] = [px(p.x + 6), fy + (16 + p.d * 0.6) * u]
        const q = g.createRadialGradient(gx, gy, 0, gx, gy, 22 * u)
        q.addColorStop(0, `rgb(40 110 190 / ${(0.4 * lim(p.x / 90 + 0.15)).toFixed(3)})`)
        q.addColorStop(1, 'rgb(40 110 190 / 0)')
        g.fillStyle = q
        g.fillRect(gx - 22 * u, gy - 22 * u, 44 * u, 44 * u)
      }
      g.globalCompositeOperation = 'source-over'
    }
    g.save()
    g.translate(-cam * u, fy)
    g.scale(u, u)
    things(g, true)
    for (const q of bubbles) {
      if (q.pop) {
        g.strokeStyle = `rgb(216 120 70 / ${(1 - q.pop).toFixed(2)})`
        g.lineWidth = 0.6
        for (let i = 0; i < 6; i++) {
          const w = i * 1.05
          g.beginPath()
          g.moveTo(q.x + Math.cos(w) * q.r * (1 + q.pop * 0.6), -q.y + Math.sin(w) * q.r * (1 + q.pop * 0.6))
          g.lineTo(q.x + Math.cos(w) * q.r * (1.3 + q.pop), -q.y + Math.sin(w) * q.r * (1.3 + q.pop))
          g.stroke()
        }
      } else A.bubble(g, q.x, -q.y, q.r * lim(q.t * 5))
    }
    if (view === 'out') {
      // the wall in section, and the slab that comes down between the two rooms
      const up = fy / u
      g.fillStyle = '#6d6051'
      g.fillRect(-14, -up, 14, Math.max(0, up - 128))
      const y = mix(-128 - 128, -128, ease(lim(slab)))
      g.fillStyle = '#8b7f6c'
      g.fillRect(-12, Math.max(-up, y), 10, Math.max(0, y + 128 - Math.max(-up, y)))
      g.fillStyle = 'rgb(0 0 0 / 0.25)'
      g.fillRect(-2.4, Math.max(-up, y), 1.4, Math.max(0, y + 128 - Math.max(-up, y)))
      g.fillStyle = C.brick
      if (y + 128 > -up) g.fillRect(-12, y + 124, 10, 4)
      g.fillStyle = '#5a4e41'
      g.fillRect(-15, -130, 16, 4)
    }
    g.restore()
    void DW
  }
  /** The buttons sit where the drawings are. */
  const put1 = (el: HTMLElement, wx: number, wy: number, w: number, h: number) => {
    const [bw, bh] = [Math.max(44, w * u), Math.max(44, h * u)]
    el.style.width = `${bw.toFixed(1)}px`
    el.style.height = `${bh.toFixed(1)}px`
    el.style.transform = `translate(${(px(wx) - bw / 2).toFixed(1)}px, ${(fy + wy * u - bh / 2).toFixed(1)}px)`
  }
  const overlay = () => {
    title.style.transform = `translateX(${(-(cam + rest()) * u).toFixed(1)}px)`
    if (view === 'floor' && floor) {
      push.style.transform = `translate(${(floor.mop.x - 50).toFixed(1)}px, ${(floor.mop.y - 36).toFixed(1)}px)`
      push.style.width = '100px'
      push.style.height = '72px'
    } else if (view !== 'lift') {
      put1(push, cart.x - 2, -90, 26, 18)
      itemB.forEach((el, i) => put1(el, cart.x + slot(i), TRAY - 8, 18.6, 21))
      if (rag.on === 'cart') put1(ragB, cart.x + 52 + ragOut * 15, SHELF - 8, 36, 19)
      else put1(ragB, rag.x, -rag.y - 5, 34, 22)
    }
    for (const [w, n] of [['cell', 3], ['side', 2]] as const) {
      const el = levB[w]
      const ok = view === 'hall' && st === 'walk' && base < 1e8 && Math.abs(cart.x - at(n)) < 78
      if (el.hidden === ok) el.hidden = !ok
      if (ok) put1(el, doorX(n) - DOOR + A.LEVER, -88, 24, 46)
    }
    if (st === 'walk' && gift && cart.x > 60) gift = false
  }

  // ------------------------------------------------ coming in
  const air = loop('ventilacao', 0.1)
  const hum = loop('lampada', 0.05)
  measure()
  last = getNote<number>('131.last', -1)
  const been = getNote<number>('131.at', 0)
  const same = performance.now() - keep.at < 500
  if (same && keep.st !== 'peek') {
    // only the language, or the calm, has changed
    last = keep.last
    how = keep.how
    Object.assign(wrote, keep.wrote)
    if (['leave', 'shut'].includes(keep.st)) (reset(), (bond = true), (base = 1), leave())
    else if (keep.st === 'cell' || keep.st === 'side') (reset(), (bond = true), (base = 1), enter(keep.st, keep.part))
    else if (keep.st === 'lift') lift()
    else if (keep.st === 'end') lift(), end()
    else {
      reset()
      seen = new Set(keep.seen)
      keep.seen.forEach((i) => (watched[i] = 5))
      bond = keep.base < 1e8
      base = keep.base
      cart.x = keep.cart
      cam = cart.x - rest()
      warned = keep.warned
      climbed = bond && cart.x > doorX(0) - 60
      a.put(cart.x + CART + 20, 12)
      b.put(cart.x + CART + 44, 6)
      go(bond ? 'walk' : 'show')
    }
  } else if (been && last >= 0 && Date.now() - been < 14 * DAY) greet()
  else {
    strangers()
    void ctx.entered.then(() => (bold = 0))
  }
  // the entry screen covers the first look: nobody is bold before it is gone
  let inYet = false
  void ctx.entered.then(() => (inYet = true))
  const hold1 = window.setInterval(() => (inYet ? clearInterval(hold1) : (bold = 0)), 100)
  const ro = new ResizeObserver(measure)
  ro.observe(stage)
  raf = requestAnimationFrame(frame)
  ctx.onEnd(() => {
    keep = { at: performance.now(), st: st === 'open' ? 'walk' : st, cart: view === 'hall' ? cart.x : 0, base, seen: [...seen], last, how, wrote: [...wrote], part: floor?.done() ?? 0, warned }
    run++
    talk++
    cancelAnimationFrame(raf)
    clearInterval(hold1)
    ro.disconnect()
    help.stop()
    air.stop()
    hum.stop()
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', onKey)
    removeEventListener('blur', letKeys)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '131',
    body: (L) => `<section class="ep" aria-labelledby="ep-h">
      <canvas class="ep-cv" role="img" aria-label="${T.stage[L]}"></canvas>
      <div class="ep-head"><p>SCP-131</p><h1 id="ep-h">${T.h[L]}</h1></div>
      <button type="button" class="ep-push" aria-label="${T.push[L]}"></button>
      <div class="ep-tray" role="group" aria-label="${T.things[L]}">
        ${T.thing.map((t) => `<button type="button" class="ep-b ep-item" aria-label="${t[L]}"></button>`).join('')}
        <button type="button" class="ep-b ep-rags" aria-label="${T.rags[L]}"></button>
      </div>
      <button type="button" class="ep-b ep-lev-side" aria-label="${T.side[L]}" hidden></button>
      <button type="button" class="ep-b ep-lev-cell" aria-label="${T.open[L]}" hidden></button>
      <p class="ep-say" role="status" hidden></p>
      <p class="ep-sr sr-only" role="status"></p>
      <div class="ep-sheet" hidden>
        <h2><span>${T.sheet[L]}</span><b>${T.hour[L]}</b></h2>
        ${T.row.map((r, i) => `<button type="button" class="ep-row is-${i ? 'b' : 'a'}"><b>${r[L]}</b><span class="ep-line"><span class="ep-ink"></span></span></button>`).join('')}
        <p class="ep-print">${T.print[L]}</p>
        <div class="ep-out"><p>${T.shutP[L]}</p><button type="button" class="ep-again">${T.again[L]}</button></div>
      </div>
      <div class="ep-veil" aria-hidden="true"></div>
    </section>`,
    mount,
    file: {
      about: [
        x('Two creatures shaped like a drop, about 30 cm tall, with one blue eye in the middle and something like a wheel underneath. A is burnt orange and B is mustard. The staff call them the Eye Pods. They are about as clever as a house cat, and curious about everything.', 'Duas criaturas em forma de gota, com uns 30 cm, um olho azul no meio e uma espécie de roda embaixo. A é laranja queimado e B é mostarda. A equipe chama os dois de Eye Pods. São espertos como um gato doméstico e curiosos com tudo.'),
        x('They cover 60 metres in a few seconds and have no brakes, and that has ended in some memorable crashes. They roll up walls and have got lost in the air ducts more than once. They talk to each other in a high babble that has not been translated.', 'Passam de 60 metros em poucos segundos e não têm freio, o que já rendeu batidas memoráveis. Sobem parede lisa e mais de uma vez se perderam nos dutos de ar. Conversam num tagarelar agudo que não foi traduzido.'),
        x('They have never been seen to blink, even on camera for more than 18 hours in a row. They do not eat or sleep, and looking at things seems to be all they live on.', 'Nunca foram vistos piscando, nem em mais de 18 horas seguidas de filmagem. Não comem e não dormem, e parecem viver só de olhar.'),
        x('Whoever is kind to them gets followed everywhere. When that person comes close to something dangerous, the two crowd round their feet, babbling in a panic. Ignored for long enough, they lose interest and go back to their rounds.', 'Quem trata bem os dois passa a ser seguido por toda parte. Quando essa pessoa chega perto de algo perigoso, eles se amontoam nos pés dela e tagarelam em pânico. Ignorados por bastante tempo, perdem o interesse e voltam a passear.'),
        x('Once a cleaner ignored the warning and went into the cell of SCP-173. The two rushed in first, sat down in front of the statue and watched it until the cleaning was done. They left rolling slowly backwards, without taking their eyes off it.', 'Uma vez, um faxineiro ignorou o aviso e entrou na cela do SCP-173. Os dois passaram na frente, sentaram diante da estátua e a vigiaram até o fim da limpeza. Saíram de ré, devagar, sem tirar o olho dela.'),
      ],
      contain: [
        x('They come and go as they like inside Site-19, as long as they keep out of restricted areas and do not leave. Somebody checks where they are every hour, and if they cannot be found the Site goes into a level one lockdown.', 'Andam à vontade dentro do Site-19, desde que não entrem em área restrita nem saiam de lá. A cada hora, um funcionário confere onde eles estão, e se não aparecerem o Sítio entra em bloqueio de nível um.'),
        x('Saying hello is allowed, but the staff are asked not to let them grow attached: they distract people during delicate work, and they walk into danger too. Anyone who mistreats them is severely reprimanded.', 'Pode cumprimentar, mas a equipe é orientada a não deixar que se apeguem: eles distraem quem faz um trabalho delicado e também entram no perigo. Quem maltrata os dois leva uma repreensão severa.'),
        x('Using them to watch SCP-173, and other things that must be kept in sight, is being considered.', 'A ideia de usar os dois para vigiar o SCP-173, e outros que precisam de olhos em cima, está em estudo.'),
      ],
    },
    ours: x('Célia, the trolley and what is on it, the bond after three new things, the doors, the room next door, mopping by the reflection, the torch, the hourly sheet as you see it and the wait at the lift are SCPVerse creations. In the file the cleaner went in with two colleagues and nobody trusted the pair to do the watching; here they do, and the shape in the dark is our own drawing.', 'Célia, o carrinho e o que vai nele, o apego depois de três novidades, as portas, a sala ao lado, a faxina guiada pelo reflexo, a lanterna, a folha da hora como aparece aqui e a espera no elevador são criação do SCPVerse. Na ficha, o faxineiro entrou com mais dois colegas e não contou com a dupla para vigiar; aqui conta, e o vulto no escuro é desenho nosso.'),
  })
}
