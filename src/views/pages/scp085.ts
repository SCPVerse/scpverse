// SCP-085: a woman who is a drawing, alone on a white sheet. The visitor has a red pencil. What they draw is real for
// her: she walks along their crooked floor, throws a ball that stops the moment it leaves her hand, opens a door that
// leads to the same sheet, and strokes a dog that will never move. In the end she finds out what a door is for.
import './scp085.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { clamp, mix, smooth, type Pt } from './scp085-cassy'
import { Body, type Wish } from './scp085-body'
import { along, bake, boxOf, closed, drawThing, drawWords, nearest, now, pencil, profile, RED, RUTH, thing, topOf, words, type Kind, type Stroke, type Thing, type Words } from './scp085-ink'
import { CASSY, FILE, HERE, OURS, RUTHS, SEEN, T, x, type RuthKey } from './scp085-lines'

interface Save { v: 1; W: number; H: number; step: number; x: number; name: string; t: [Kind, Stroke[]][] }
const KEY = '085.sheet'
const LAST = 8
const back = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const cv = $<HTMLCanvasElement>('.cy-cv')
  const lv = $<HTMLCanvasElement>('.cy-live')
  const g = cv.getContext('2d')!
  const lg = lv.getContext('2d')!
  const place = $('.cy-place')
  const sheet = $('.cy-sheet')
  const form = $<HTMLFormElement>('.cy-name')
  const btn = (a: string) => $<HTMLButtonElement>(`[data-a="${a}"]`)

  // ------------------------------------------------ the sheet: its size is decided once and kept with the drawing
  let had = getNote<Save | null>(KEY, null)
  if (had && (had.v !== 1 || !Array.isArray(had.t))) had = null
  let W = 1000
  let H = 620
  let k = 1
  const measure = () => ({ w: Math.max(200, place.clientWidth), h: Math.max(200, place.clientHeight) })
  const cut = () => {
    const { w, h } = measure()
    if (w / h > 1) (W = 1000), (H = Math.round(clamp((1000 * h) / w, 560, 700)))
    else (W = 600), (H = Math.round(clamp((600 * h) / w, 600, 900)))
  }
  if (had) (W = had.W), (H = had.H)
  else cut()
  const narrow = () => W < 800
  const fit = () => {
    const { w, h } = measure()
    k = Math.min(w / W, h / H)
    const q = Math.min(2, devicePixelRatio || 1)
    sheet.style.width = `${W * k}px`
    sheet.style.height = `${H * k}px`
    for (const c of [cv, lv]) {
      c.width = Math.round(W * k * q)
      c.height = Math.round(H * k * q)
    }
    g.setTransform(k * q, 0, 0, k * q, 0, 0)
    lg.setTransform(k * q, 0, 0, k * q, 0, 0)
    paint()
    line()
  }
  const lead = () => (narrow() ? 4.4 : 3.6)
  const S0 = () => Math.min(H * 0.42, 286) / 100
  const base = () => H * (narrow() ? 0.8 : 0.84)

  // ------------------------------------------------ time: everything she does waits on this clock, and it stops when the page is hidden
  let clock = 0
  let ws: { f: () => boolean; ok: () => void }[] = []
  const until = (f: () => boolean) => new Promise<void>((ok) => ws.push({ f, ok }))
  const wait = (s: number) => {
    const e = clock + s * (reduced ? 0.7 : 1)
    return until(() => clock >= e)
  }
  const tween = (d: number, fn: (k: number) => void, ez = smooth) => {
    if (reduced) return fn(1), wait(0.05)
    const a = clock
    return until(() => {
      const q = Math.min(1, (clock - a) / d)
      fn(ez(q))
      return q >= 1
    })
  }

  // ------------------------------------------------ what is on the sheet
  const me = new Body()
  me.calm = reduced
  let things: Thing[] = []
  let pending: Stroke[] = []
  let stroke: Stroke | null = null
  let lifted = -9
  let step = 0
  let name = ''
  let ground: Float32Array | null = null
  let hidden = false
  /** She is on the far side of this one. */
  let behind: Thing | null = null
  let held: Thing | null = null
  let worn: { t: Thing; dx: number; dy: number; S: number } | null = null
  let guide = 0
  let text: Words | null = null
  let gone: Words | null = null
  let mine: Words | null = null
  /** The way into the distance, when what was drawn is small because it is far. */
  let far: { x0: number; y0: number; s0: number; x1: number; y1: number; s1: number } | null = null
  let rope: ((x: number) => number) | null = null
  const plain = (q: number) => (ground ? along(ground)(q) : base())
  me.floor = (q) => (far ? mix(far.y0, far.y1, clamp((q - far.x0) / (far.x1 - far.x0 || 1), 0, 1)) : rope ? rope(q) : plain(q))
  const find = (q: Kind) => things.find((t) => t.k === q)
  const save = () => setNote(KEY, { v: 1, W, H, step, x: Math.round(me.x), name, t: things.map((t) => [t.k, t.s.map((q) => q.map((v, i) => Math.round((v + (i % 2 ? t.y : t.x)) * 10) / 10))]) } satisfies Save)

  // ------------------------------------------------ the visitor's pencil
  const pen = { x: 0, y: 0, over: false, down: false, seen: false, touch: false, auto: false }
  let mode: 'draw' | 'stay' | 'door' | 'off' = 'draw'
  const setMode = (m: typeof mode) => {
    mode = m
    root.dataset.pen = m
    tools()
  }
  const at = (e: PointerEvent): Pt => {
    const r = lv.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]
  }
  /** The stroke under the finger is painted here, inside the event itself: it never waits for her. */
  const line = () => {
    lg.clearRect(0, 0, W, H)
    if (!stroke) return
    lg.strokeStyle = lg.fillStyle = RED
    pencil(lg, stroke, lead())
  }
  let scratch = 0
  const move = (e: PointerEvent) => {
    const [px, py] = at(e)
    pen.x = px
    pen.y = py
    pen.over = px > 0 && py > 0 && px < W && py < H
    pen.seen = true
    pen.touch = e.pointerType !== 'mouse'
    if (!stroke) return
    const all = e.getCoalescedEvents?.() ?? []
    for (const q of all.length ? all : [e]) {
      const [a, b] = at(q)
      const n = stroke.length
      if (Math.hypot(a - stroke[n - 2], b - stroke[n - 1]) > 0.9) stroke.push(clamp(a, 2, W - 2), clamp(b, 2, H - 2))
    }
    line()
    if (clock - scratch > 0.07) {
      scratch = clock
      hush({ f: 3300 + Math.random() * 900, to: 2400, q: 1.6, dur: 0.09, vol: 0.05, pan: px / W - 0.5 })
    }
  }
  lv.addEventListener('pointerdown', (e) => {
    if (e.button || pen.auto) return
    const [px, py] = at(e)
    Object.assign(pen, { x: px, y: py, over: true, down: true, seen: true, touch: e.pointerType !== 'mouse' })
    help.ok()
    if (mode === 'off') return
    e.preventDefault()
    lv.setPointerCapture(e.pointerId)
    if (mode === 'door') return void (onDoor(px, py) && knock())
    if (mode === 'stay') return
    stroke = [px, py]
    line()
  })
  lv.addEventListener('pointermove', move)
  const lift = (e: PointerEvent) => {
    pen.down = false
    if (pen.touch) pen.over = false
    if (!stroke) return
    const q = stroke
    stroke = null
    lifted = clock
    const b = boxOf([q])
    // a tap on her is a hello, not a dot
    const onHer = !hidden && Math.abs(q[0] - me.x) < 13 * me.S && q[1] > me.head()[1] - 11 * me.S && q[1] < me.y
    if (e.type === 'pointercancel' && q.length < 6) return line()
    if (Math.max(b.w, b.h) < 5) {
      if (onHer && !pending.length) return line(), void palm(q[0], q[1])
      pending.push([q[0], q[1]])
    } else pending.push(thin(q))
    paint()
    line()
    tools()
  }
  /** Fewer points, the same line. */
  const thin = (q: Stroke): Stroke => {
    const o: Stroke = [q[0], q[1]]
    for (let i = 2; i < q.length; i += 2) if (i === q.length - 2 || Math.hypot(q[i] - o[o.length - 2], q[i + 1] - o[o.length - 1]) > 2.6) o.push(q[i], q[i + 1])
    return o
  }
  lv.addEventListener('pointerup', lift)
  lv.addEventListener('pointercancel', lift)
  lv.addEventListener('pointerleave', () => !pen.down && (pen.over = false))
  lv.addEventListener('contextmenu', (e) => e.preventDefault())

  // ------------------------------------------------ who speaks and who writes
  const hear = $('.cy-sr')
  const say = (t: Text | string) => (hear.textContent = typeof t === 'string' ? t : t[L])
  let lastRuth: RuthKey = 'intro'
  const ruth = async (q: RuthKey) => {
    lastRuth = q
    const p = $('.cy-ruth p')
    p.textContent = RUTHS[q][L]
    if (!reduced) gsap.fromTo(p, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.45, overwrite: true })
    const l = await voice(`085.${q}`)
    if (l.on) {
      let over = false
      void l.done.then(() => (over = true))
      await until(() => over)
    } else await wait(0.8 + RUTHS[q][L].length * 0.042)
  }
  const letter = () => (narrow() ? 27 : 22)
  const near = (): 0 | 1 => (me.dir > 0 ? 0 : 1)
  const wipe = () => {
    gone = text
    text = null
    if (!gone) return
    const q = gone
    void tween(0.35, (a) => (q.alpha = 1 - a)).then(() => gone === q && (gone = null))
  }
  /** She writes above her head with a finger, walking along with the words. */
  const writes = async (t: Text, n = '', o: { seat?: boolean } = {}) => {
    const s = t[L].replace('{n}', n.toUpperCase())
    const h = letter()
    const wide = Math.min(W - 60, h * 0.883 * (narrow() ? 19 : 22))
    const size = words(s, 0, 0, wide, h).box
    const [hx, hy] = me.head()
    const x0 = clamp(hx - size.w / 2 - (o.seat ? 0 : 20), 24, W - 24 - size.w)
    const y0 = Math.max(18, hy - 17 * me.S - size.h)
    wipe()
    const look = me.look
    if (!o.seat) await me.walkTo(inside(reduced ? x0 + size.w / 2 : x0 - 4 * me.S))
    const w = words(s, x0, y0, wide, h)
    if (reduced) w.shown = w.len
    text = w
    say(T.writes[L].replace('{t}', s.charAt(0) + s.slice(1).toLowerCase()))
    if (!reduced) {
      if (!o.seat) me.dir = 1
      const i = near()
      const was = me.act
      me.act = (t, q) => (was(t, q), o.seat || ((q.yaw = 1.05), (q.smile = 0.2)))
      me.grip[i] = 2
      me.over[i] = true
      await until(() => {
        w.shown = Math.min(w.len, w.shown + dt * (w.len / s.length) * 13.5)
        const tip = drawnAt
        me.pin[i] = tip
        me.look = { x: tip[0], y: tip[1] }
        if (!o.seat) me.lead(inside(tip[0] - 9 * me.S))
        if (Math.random() < dt * 11) hush({ f: 5200, to: 3600, q: 2.4, dur: 0.05, vol: 0.04, pan: tip[0] / W - 0.5 })
        return w.shown >= w.len
      })
      me.pin[i] = null
      me.grip[i] = 0
      me.over[i] = false
      me.stop()
      me.act = was
    }
    me.look = look
    await wait(0.25)
  }
  let drawnAt: Pt = [0, 0]

  // ------------------------------------------------ poses
  type Act = (t: number, w: Wish) => void
  const idle: Act = () => {}
  const hug: Act = (t, w) => {
    w.yaw = me.dir * 0.95
    w.hh = 5.6
    w.hx = 0
    w.f0f = 17
    w.f1f = 21
    w.f0l = -2
    w.f1l = 2
    w.bend = 0.42
    w.nod = 0.75
    w.look = 0
    w.h0f = 19
    w.h1f = 21
    w.h0l = w.h1l = 0
    w.h0y = -13.5
    w.h1y = -12
    w.smile = -0.25
    w.sad = 0.8
    w.lid = 0.55
    w.shrug = 0.25 + Math.sin(t * 1.5) * 0.1
  }
  const wave: Act = (t, w) => {
    const i = near() ? 0 : 1
    w.yaw = me.dir * 0.35
    w[i ? 'h1l' : 'h0l'] = (i ? 1 : -1) * (15 + Math.sin(t * 9) * 5.5)
    w[i ? 'h1y' : 'h0y'] = -43
    w.smile = 0.9
    w.open = 0.25
    w.tilt = 0.08
    w.brow = 0.6
  }
  /** Bends down until the hands get to a height, in her units. */
  const stoop = (u: number, w: Wish) => {
    const d = clamp((46 - u) / 46, 0, 1)
    w.yaw = me.dir * 1.05
    w.hh -= d * 25
    w.lean += me.dir * d * 0.42
    w.bend = d * 0.35
    w.f0f = 9 * d
    w.f1f = -10 * d
    w.t1 = d * 0.5
  }
  const laugh: Act = (t, w) => {
    const i = near()
    w.yaw = me.dir * 0.5
    w[i ? 'h1l' : 'h0l'] = 0
    w[i ? 'h1f' : 'h0f'] = 7
    w[i ? 'h1y' : 'h0y'] = -34
    w.smile = 1
    w.open = 0.2
    w.lid = 0.1
    w.bend = 0.16
    w.shrug = 0.35 + Math.abs(Math.sin(t * 11)) * 0.35
    w.nod = 0.2
  }
  const shrug: Act = (_t, w) => {
    w.yaw = me.dir * 0.25
    w.shrug = 1
    w.h0l = -17
    w.h1l = 17
    w.h0f = w.h1f = 7
    w.h0y = w.h1y = -14
    w.brow = 1
    w.sad = 0.5
    w.smile = 0.25
    w.tilt = 0.14
  }
  const kneel = (u: number): Act => (t, w) => {
    w.yaw = me.dir * 1.1
    w.hh = clamp(u - 18, 22, 53)
    const d = (53 - w.hh) / 31
    w.f0f = 13 * d
    w.f1f = -11 * d
    w.t1 = d * 0.75
    w.lean = me.dir * 0.14 * d
    w.bend = 0.22 * d
    w.smile = 0.45
    w.shrug = Math.sin(t * 1.6) * 0.08
  }
  const pat = (i: 0 | 1, p: Pt | null, grip = 0) => ((me.pin[i] = p), (me.grip[i] = p ? grip : 0))
  const free2 = () => (pat(0, null), pat(1, null), (me.over = [false, false]))
  let onFrame: (() => void) | null = null

  // ------------------------------------------------ life and stillness: the one rule of this place
  const wakeUp = (t: Thing) => {
    if (t.wake) return
    t.wake = 1
    note({ f: 392, to: 587, type: 'triangle', dur: 0.22, vol: 0.05, attack: 0.02, pan: now(t).cx / W - 0.5 })
    hush({ f: 2600, to: 3800, q: 1.2, dur: 0.18, vol: 0.05 })
  }
  const sleep = (t: Thing) => {
    if (!t.wake) return
    t.wake = 0
    t.r = 0
    note({ f: 196, dur: 0.05, vol: 0.06, type: 'triangle', pan: now(t).cx / W - 0.5 })
    hush({ f: 900, q: 3, dur: 0.035, vol: 0.1 })
  }
  const put = (t: Thing, cx: number, cy: number) => ((t.x = cx - t.box.cx), (t.y = cy - t.box.cy))
  const inside = (q: number) => clamp(q, 20 * me.S, W - 20 * me.S)
  const rad = (t: Thing) => Math.min(t.box.w, t.box.h) / 2
  const grab = (t: Thing) => {
    const b = now(t)
    const r = Math.min(b.w / 2, 13 * me.S)
    pat(0, [b.cx - r * 0.8, b.cy + r * 0.45], 0)
    pat(1, [b.cx + r * 0.8, b.cy + r * 0.45], 0)
    me.over[near()] = true
  }
  const chest = (t: Thing): Pt => [me.x + me.dir * (10 * me.S + Math.min(rad(t), 15 * me.S)), me.y - 63 * me.S]
  /** Goes to it, takes it with both hands and holds it against her chest. */
  const pick = async (t: Thing) => {
    let b = now(t)
    const side = me.x < b.cx ? -1 : 1
    let to = b.cx + side * (Math.min(b.w / 2, 15 * me.S) + 11 * me.S)
    if (to < 20 * me.S || to > W - 20 * me.S) to = b.cx - side * (Math.min(b.w / 2, 15 * me.S) + 11 * me.S)
    me.look = { x: b.cx, y: b.cy }
    await me.walkTo(inside(to))
    me.dir = b.cx > me.x ? 1 : -1
    const u = (me.y - b.cy) / me.S
    const high = u > 100
    me.act = (_t, w) => stoop(u, w)
    if (high) {
      // out of reach: she jumps for it
      grab(t)
      await jumpTo(u - 88)
    } else {
      await wait(0.22)
      grab(t)
      await wait(0.32)
    }
    wakeUp(t)
    held = t
    const from: Pt = [b.cx, b.cy]
    const up = me.lift
    me.act = idle
    await tween(high ? 0.42 : 0.5, (q) => {
      const c = chest(t)
      me.lift = up * (1 - q)
      put(t, mix(from[0], c[0], q), mix(from[1], c[1], q))
      grab(t)
    })
    me.lift = 0
    if (high) land()
    onFrame = () => {
      const c = chest(t)
      b = now(t)
      put(t, mix(b.cx, c[0], reduced ? 1 : 0.35), mix(b.cy, c[1], reduced ? 1 : 0.35))
      grab(t)
      me.look = { x: me.x + me.dir * 200, y: me.y - 60 * me.S }
    }
  }
  const letGo = (t: Thing) => {
    onFrame = null
    held = null
    sleep(t)
    bake(t)
    free2()
  }
  /** Straight up, for as high as it takes; the hands are already on their way. */
  const jumpTo = async (h: number) => {
    const a = me.act
    me.act = (_t, w) => (w.hh -= 13)
    await wait(0.17)
    me.act = a
    hush({ f: 700, to: 1600, q: 0.8, dur: 0.16, vol: 0.06 })
    await tween(0.26, (q) => (me.lift = h * q), (q) => 1 - (1 - q) ** 2)
  }
  const land = () => {
    hush({ f: 420, to: 140, q: 0.8, dur: 0.12, vol: 0.14 })
    note({ f: 105, to: 62, dur: 0.12, vol: 0.09 })
    const a = me.act
    me.act = (t, w) => (a(t, w), (w.hh -= 12))
    void wait(0.13).then(() => (me.act = a))
  }
  /** What was drawn in the air, or under the floor, goes where it belongs: she pulls and it comes. */
  const align = async (t: Thing) => {
    const b = now(t)
    const dy = plain(b.cx) - b.y1
    if (Math.abs(dy) < 5) return bake(t)
    const u = (me.floor(b.cx) - (dy > 0 ? b.y1 - Math.min(b.h, 8 * me.S) : b.y1 - Math.min(b.h, 60 * me.S))) / me.S
    await me.walkTo(inside(b.cx - me.dir * Math.min(b.w * 0.3, 12 * me.S)))
    me.dir = b.cx >= me.x ? 1 : -1
    const hold = (q: number) => {
      const y = me.floor(b.cx) - u * me.S + q * dy
      pat(0, [me.x + (me.dir > 0 ? 3 : -11) * me.S, y])
      pat(1, [me.x + (me.dir > 0 ? 11 : -3) * me.S, y])
    }
    me.look = { x: b.cx, y: b.cy }
    hold(0)
    if (u > 100) await jumpTo(u - 92)
    else (me.act = (_t, w) => stoop(u, w)), await wait(0.45)
    wakeUp(t)
    const h = me.lift
    await tween(0.5, (q) => {
      t.y = dy * q
      me.lift = h * Math.max(0, 1 - q * (h ? (dy / me.S) / h : 1))
      hold(q)
    }, (q) => q * q * (2.2 - 1.2 * q))
    me.lift = 0
    land()
    free2()
    sleep(t)
    bake(t)
    me.act = idle
    await wait(0.4)
  }
  const goFar = async (tx: number, ty: number, s1: number) => {
    // she needs some way to go before she gets small
    if (Math.abs(tx - me.x) < 26 * me.S) await me.walkTo(inside(me.x + (tx > W / 2 ? -1 : 1) * 46 * me.S))
    far = { x0: me.x, y0: me.y, s0: me.S, x1: tx, y1: ty, s1 }
    await me.walkTo(tx)
    me.S = s1
  }
  const comeNear = async () => {
    if (!far) return
    const f = far
    const to = inside(f.x1 + (f.x1 > W / 2 ? -1 : 1) * 40 * S0())
    far = { x0: me.x, y0: me.y, s0: me.S, x1: to, y1: plain(to), s1: S0() }
    await me.walkTo(to)
    far = null
    me.S = S0()
  }

  // ------------------------------------------------ waiting for a drawing
  const shy = () => {
    // the pencil comes down where she stands: she makes room
    if (!pen.down || !stroke || me.jumping || rope) return
    const b = boxOf([stroke])
    if (pen.x > me.x - 17 * me.S && pen.x < me.x + 17 * me.S && pen.y > me.head()[1] + 4 * me.S && b.h + b.w > 8) {
      const a = pen.x > me.x ? -1 : 1
      const to = me.x + a * 40 * me.S
      me.lead(inside(to < 20 * me.S ? pen.x + 40 * me.S : to > W - 20 * me.S ? pen.x - 40 * me.S : to))
    }
  }
  const watch = () => (me.look = pen.over || pen.down || pen.auto ? pen : { x: W / 2 + (me.x > W / 2 ? -1 : 1) * 120, y: H * 0.42 })
  const flush = () => {
    if (!pending.length) return
    const o = find('ink')
    if (o) (o.s = [...o.s, ...pending].slice(-60)), (o.box = boxOf(o.s))
    else things.push(thing('ink', pending))
    pending = []
    tools()
  }
  const big = () => {
    if (!pending.length) return false
    const b = boxOf(pending)
    return Math.max(b.w, b.h) > 22
  }
  const quiet = (s: number) => !pen.down && !stroke && !pen.auto && clock - lifted > s
  let asked: Kind | 'any' | null = null
  /** Resolves with what was drawn, once the pencil has rested and she has walked up to it. */
  const given = async (kind: Kind, mime: Act = idle): Promise<Thing> => {
    asked = kind
    tools()
    for (;;) {
      me.act = mime
      onFrame = () => (watch(), shy())
      let lost = 0
      await until(() => {
        if (pending.length && !big() && quiet(5)) return (lost = 1), true
        return big() && quiet(pending.length > 1 ? 1.5 : 1.15)
      })
      onFrame = null
      if (lost) {
        // a dot: she looks at it, and it is not a door
        flush()
        continue
      }
      const n = pending.length
      const b = boxOf(pending)
      me.act = idle
      me.look = { x: b.cx, y: b.cy }
      const side = Math.abs(b.x0 - me.x) < Math.abs(b.x1 - me.x) ? b.x0 - 14 * me.S : b.x1 + 14 * me.S
      const inn = side < 20 * me.S ? b.x1 + 14 * me.S : side > W - 20 * me.S ? b.x0 - 14 * me.S : side
      let there = false
      void me.walkTo(inside(inn)).then(() => (there = true))
      await until(() => there || pen.down)
      if (!pen.down) await wait(0.45)
      if (pen.down || pending.length !== n || stroke) {
        me.stop()
        continue
      }
      const t = thing(kind, pending)
      pending = []
      asked = null
      // the floor and the loose ink stay underneath
      things.push(t)
      wipe()
      tools()
      return t
    }
  }
  const once = (q: Kind) => (things = things.filter((t) => t.k !== q))

  // ------------------------------------------------ the evening, step by step
  const air: Act = (t, w) => {
    // feeling for a floor that is not there
    w.f1f = 9
    w.f1y = 3 + Math.sin(t * 5) * 3
    w.nod = 0.5
    w.look = 0.35
    w.h0l = -13
    w.h1l = 13
    w.brow = 0.5
    w.smile = 0.1
  }
  const beats: (() => Promise<void>)[] = [
    // 0 · a floor
    async () => {
      me.x = W * (narrow() ? 0.46 : 0.42)
      me.dir = 1
      me.act = hug
      me.look = null
      me.settle()
      say(SEEN.open)
      const t0 = clock
      await until(() => (pen.seen && clock - t0 > 0.9) || clock - t0 > 4)
      watch()
      me.act = (t, w) => (hug(t, w), (w.look = 1), (w.nod = 0), (w.bend = 0.2), (w.smile = 0), (w.lid = 1.1), (w.brow = 0.9), (w.sad = 0.3))
      note({ f: 523, dur: 0.5, vol: 0.03, type: 'triangle', attack: 0.05 })
      onFrame = watch
      await wait(1.3)
      me.act = (_t, w) => ((w.hh = 34), (w.lean = me.dir * 0.3), (w.f0f = 8), (w.f1f = -7), (w.h0y = w.h1y = -4), (w.h0f = w.h1f = 10))
      await wait(0.42)
      me.act = idle
      await wait(0.6)
      say(SEEN.wave)
      me.act = wave
      await wait(1.5)
      me.act = idle
      onFrame = null
      void ruth('intro')
      await writes(CASSY.hi)
      onFrame = watch
      await wait(1.5)
      onFrame = null
      me.act = air
      await wait(1.3)
      me.act = idle
      await writes(CASSY.floor)
      await askFloor()
    },
    // 1 · a ball: things only move in her hands
    async () => {
      await writes(CASSY.ball)
      once('ball')
      const t = await given('ball', (tt, w) => {
        const o = Math.sin(tt * 2.2) * 1.5
        ;(w.h0l = -8 - o), (w.h1l = 8 + o), (w.h0f = w.h1f = 14), (w.h0y = w.h1y = -20), (w.yaw = me.dir * 0.4)
      })
      say(SEEN.ball)
      if (rad(t) > 26 * me.S) await shove(t)
      else {
        await pick(t)
        await wait(0.5)
        await toss(t)
      }
      me.act = (_t, w) => ((w.brow = 1), (w.smile = 0.1), (w.h0l = -11), (w.h1l = 11))
      me.look = { x: now(t).cx, y: now(t).cy }
      await wait(1.5)
      me.act = laugh
      for (let i = 0; i < 4; i++) hush({ f: 1500, to: 1900, q: 3, dur: 0.06, vol: 0.025, at: i * 0.16 })
      await wait(1.5)
      me.act = idle
      void ruth('touch')
      await writes(CASSY.forgot)
      // she pokes it to make sure
      const b = now(t)
      if ((me.y - b.cy) / me.S < 105) {
        await me.walkTo(inside(b.cx - (me.x < b.cx ? 1 : -1) * (rad(t) + 17 * me.S)))
        me.dir = b.cx > me.x ? 1 : -1
        const i = near()
        me.look = { x: b.cx, y: b.cy }
        const u = (me.y - b.cy) / me.S
        me.act = (_t, w) => stoop(u + 8, w)
        for (let n = 0; n < 2; n++) {
          pat(i, [b.cx - me.dir * (rad(t) + 5 * me.S), b.cy], 2)
          await wait(0.36)
          wakeUp(t)
          const a = t.x
          await tween(0.2, (q) => {
            t.x = a + me.dir * 9 * me.S * q
            pat(i, [now(t).cx - me.dir * rad(t), b.cy], 2)
          })
          sleep(t)
          pat(i, [now(t).cx - me.dir * (rad(t) + 7 * me.S), b.cy], 2)
          await wait(0.3)
          t.box = boxOf(t.s)
          b.cx = now(t).cx
        }
        bake(t)
        free2()
        me.act = idle
      }
      await wait(0.3)
    },
    // 2 · a door, and what is on the other side
    async () => {
      await writes(CASSY.door)
      once('door')
      const t = await given('door', (tt, w) => {
        // she draws its height in the air
        const o = (Math.sin(tt * 1.5) + 1) / 2
        ;(w.h0l = -9), (w.h1l = 9), (w.h0f = w.h1f = 15), (w.h0y = w.h1y = mix(-46, -4, o)), (w.yaw = me.dir * 0.35)
      })
      say(SEEN.door)
      await upTo(t)
      const side = me.x < now(t).cx ? -1 : 1
      await raps(t, side)
      await wait(0.25)
      // an ear to the wood
      me.act = (_t, w) => ((w.yaw = -side * 0.9), (w.tilt = -side * 0.3), (w.lean = -side * 0.12), (w.look = 0), (w.lid = 0.1), (w.smile = 0))
      await wait(1.3)
      await swing(t, side, 0.2)
      me.act = (_t, w) => ((w.lean = -side * 0.28), (w.yaw = -side * 1.1), (w.brow = 0.9), (w.smile = 0.2), (w.f0f = 5), (w.f1f = -5))
      me.look = { x: now(t).cx - side * 200, y: me.y - 70 * me.S }
      await wait(1.2)
      me.act = idle
      behind = t
      const b = now(t)
      await me.walkTo(clamp(b.cx - side * (b.w / 2 + 24 * me.S), 24 * me.S, W - 24 * me.S), 0.8)
      behind = null
      me.act = (_t, w) => ((w.brow = 0.4), (w.smile = -0.1), (w.look = 1))
      me.look = { x: me.x - side * 300, y: me.y - 80 * me.S }
      await wait(0.9)
      me.dir = side as 1 | -1
      me.look = { x: b.cx + side * 260, y: me.y - 60 * me.S }
      await wait(1.1)
      me.look = pen.over ? pen : { x: me.x, y: me.y - 90 * me.S }
      me.act = shrug
      await wait(1.6)
      me.act = idle
      // politely, she shuts it again
      await swing(t, -side, 1)
      await comeNear()
      void ruth('file')
      await writes(CASSY.same)
      await wait(1)
    },
    // 3 · a dog
    async () => {
      await writes(CASSY.dog)
      once('dog')
      const t = await given('dog', (tt, w) => {
        // the size of him, and a hand on a head that is not there
        w.yaw = me.dir * 0.8
        w[near() ? 'h1f' : 'h0f'] = 14 + Math.sin(tt * 3) * 3
        w[near() ? 'h1y' : 'h0y'] = 4
        w[near() ? 'h1l' : 'h0l'] = 0
        w.nod = 0.15
      })
      await fuss(t, true)
      const ball = find('ball')
      if (ball && rad(ball) < 26 * me.S) {
        const b = now(t)
        await pick(ball)
        await wait(0.2)
        const s = me.x < b.cx ? -1 : 1
        const px = clamp(b.cx + s * (b.w / 2 + rad(ball) + 5), rad(ball) + 4, W - rad(ball) - 4)
        const py = Math.min(b.y1, plain(px)) - rad(ball)
        await me.walkTo(inside(px + s * (rad(ball) + 11 * me.S)))
        me.dir = px > me.x ? 1 : -1
        onFrame = null
        const u = (me.y - py) / me.S
        me.act = (_t, w) => stoop(u, w)
        const from = now(ball)
        me.look = { x: px, y: py }
        await tween(0.6, (q) => (put(ball, mix(from.cx, px, q), mix(from.cy, py, q)), grab(ball)))
        letGo(ball)
        await wait(0.5)
        me.act = idle
        me.look = { x: b.cx, y: b.cy }
        await wait(0.6)
      }
      await writes(CASSY.good)
      await wait(1.2)
    },
    // 4 · a bench, longer than she needs
    async () => {
      await writes(CASSY.bench)
      once('bench')
      const t = await given('bench', (tt, w) => {
        const o = (Math.sin(tt * 1.8) + 1) / 2
        ;(w.h0l = -10 - o * 13), (w.h1l = 10 + o * 13), (w.h0f = w.h1f = 6), (w.h0y = w.h1y = -10), (w.yaw = me.dir * 0.2)
      })
      const b = now(t)
      if (b.h > 96 * me.S && b.h > b.w * 1.3) {
        // too tall to sit on: she tips it over
        await me.walkTo(inside(b.cx - me.dir * (b.w / 2 + 14 * me.S)))
        me.dir = b.cx > me.x ? 1 : -1
        pat(0, [b.cx - me.dir * b.w * 0.45, me.y - 80 * me.S], 4)
        pat(1, [b.cx - me.dir * b.w * 0.45, me.y - 70 * me.S], 4)
        await wait(0.4)
        wakeUp(t)
        const d = me.dir
        await tween(0.7, (q) => (t.r = d * q * Math.PI / 2), (q) => q * q)
        free2()
        t.r = 0
        bake(t, d)
        t.x = clamp(0, 6 - t.box.x0, W - 6 - t.box.x1)
        bake(t)
        sleep(t)
        land()
        await wait(0.4)
      }
      await align(t)
      await seat(t)
      say(SEEN.bench)
      await wait(1)
    },
    // 5 · a name
    async () => {
      const t = find('bench')
      if (t && !sitting) await seat(t, true)
      await writes(CASSY.name, '', { seat: true })
      onFrame = watch
      name = await askName()
      if (name) {
        const h = letter() * 1.15
        const size = words(name.toUpperCase(), 0, 0, W, h, RED).box
        const [hx, hy] = me.head()
        const y = Math.max(16, (text ? text.box.y0 : hy - 40 * me.S) - size.h - 22)
        mine = words(name.toUpperCase(), clamp(hx - size.w / 2, 24, Math.max(24, W - 24 - size.w)), y, W, h, RED)
        const m = mine
        me.look = { x: m.box.cx, y: m.box.cy }
        onFrame = null
        await tween(0.3 + name.length * 0.1, (q) => (m.shown = m.len * q), (q) => q)
        sat = (_t, w) => ((w.smile = 0.9), (w.brow = 0.6))
        await wait(1.3)
        await writes(CASSY.hello, name, { seat: true })
      } else await writes(CASSY.noname, '', { seat: true })
      await wait(1.2)
      if (mine) {
        const m = mine
        void tween(0.6, (q) => (m.alpha = 1 - q)).then(() => (mine = null))
      }
      sat = null
    },
    // 6 · somebody beside her
    async () => {
      const t = find('bench')
      if (t && !sitting) await seat(t, true)
      const i: 0 | 1 = me.dir > 0 ? 1 : 0
      const spot = beside()
      let tap = 0
      const patting = () => {
        // the free half of the bench wakes up under her hand
        tap += dt
        const u = Math.abs(Math.sin(tap * 5))
        const [sx] = me.hand(i)
        pat(i, [me.x + me.dir * 23 * me.S, sitting!.y - u * 5 * me.S], 0)
        if (t) t.wake = u < 0.25 ? 1 : 0
        if (u < 0.12 && Math.random() < dt * 24) hush({ f: 700, q: 1.4, dur: 0.05, vol: 0.06, pan: sx / W - 0.5 })
      }
      await writes(CASSY.sit, '', { seat: true })
      say(SEEN.pat)
      setMode('stay')
      let held2 = 0
      let told = 0
      sat = (_t, w) => ((w.smile = 0.6), (w.brow = 0.5))
      const here = () => pen.auto || ((pen.over || pen.down) && (!pen.touch || pen.down) && Math.hypot(pen.x - spot[0], (pen.y - spot[1]) * 0.8) < 78 * (narrow() ? 1.3 : 1))
      onFrame = () => {
        if (here()) {
          held2 += dt
          if (t) t.wake = 0
          const p: Pt = pen.auto ? spot : [pen.x, pen.y]
          me.look = { x: p[0], y: p[1] }
          const close = smooth((held2 - 1.4) / 1.6)
          // her palm against the paper, where the tip is
          pat(i, held2 > 0.7 ? [mix(me.x + me.dir * 20 * me.S, p[0] - me.dir * 5 * me.S, 0.8), clamp(p[1], me.y - 100 * me.S, me.y - 20 * me.S)] : null, 4)
          sat = (tt, w) => {
            w.lean = me.dir * 0.17 * close
            w.tilt = me.dir * 0.3 * close
            w.smile = 0.55 + close * 0.3
            w.look = 1 - close * 0.6
            w.lid = held2 > 4.4 && held2 < 8 ? 0.1 : 1
            w.shrug = Math.sin(tt * 1.4) * 0.1
          }
          if (Math.floor(held2 / 0.85) !== Math.floor((held2 - dt) / 0.85)) note({ f: [262, 330, 392, 440, 392, 523, 440, 392, 330, 294, 330][Math.floor(held2 / 0.85) % 11], type: 'triangle', dur: 1.9, vol: 0.04, attack: 0.08 })
        } else {
          held2 = Math.max(0, held2 - dt * 0.5)
          sat = (_t, w) => ((w.smile = 0.5), (w.brow = 0.5))
          me.look = pen.over ? pen : { x: spot[0], y: spot[1] }
          patting()
        }
        root.classList.toggle('is-by', here())
      }
      await until(() => held2 > 1.6)
      say(SEEN.lean)
      void ruth('stay').then(() => (told = 1))
      await until(() => held2 > 9.5 && !!told)
      onFrame = null
      if (t) t.wake = 0
      free2()
      root.classList.remove('is-by')
      setMode('off')
      sat = null
    },
    // 7 · what a door is for
    async () => {
      const t0 = find('bench')
      if (t0 && !sitting) await seat(t0, true)
      setMode('off')
      sat = (_t, w) => ((w.brow = 0.5), (w.smile = 0))
      me.look = { x: W / 2, y: -200 }
      await ruth('time')
      sat = (_t, w) => ((w.nod = 0.3), (w.smile = 0.1), (w.sad = 0.5))
      await wait(1)
      const t = find('door')!
      const b = now(t)
      sat = null
      me.look = { x: b.cx, y: b.cy }
      await wait(1.3)
      sat = (_t, w) => ((w.brow = 1.1), (w.smile = 0.8))
      note({ f: 523, dur: 0.5, vol: 0.035, type: 'triangle' })
      note({ f: 784, dur: 0.8, vol: 0.035, type: 'triangle', at: 0.16 })
      await wait(1)
      await rise()
      await writes(name ? CASSY.soon : CASSY.soon0, name)
      me.look = { x: W / 2, y: H * 0.3 }
      say(SEEN.shut)
      me.act = wave
      await wait(1.6)
      me.act = idle
      await goIn(t)
      record('scp-085', 1, 'door')
      record('scp-085', things.reduce((n, q) => n + q.s.length, 0), 'strokes')
      step = LAST
      save()
      await wait(1.8)
      void ruth('shut')
      setMode('door')
      focusEnd($('.cy-ruth'))
    },
  ]

  // ------------------------------------------------ pieces of those evenings
  const askFloor = async () => {
    asked = 'floor'
    tools()
    // her finger shows where: a dotted line that is only an idea
    say(SEEN.wave)
    void tween(1.6, (q) => (guide = q), (q) => q)
    let long = false
    for (;;) {
      me.act = (t, w) => {
        w.nod = 0.1
        w.h1l = 14 + Math.sin(t * 2) * 7
        w.h1y = -4
        w.h1f = 6
      }
      onFrame = watch
      await until(() => big() && quiet(0.45))
      onFrame = null
      const p = profile(pending, W)
      if (p.cover >= 0.42) break
      if (!long) {
        long = true
        const b = boxOf(pending)
        me.look = { x: b.cx, y: b.cy }
        me.act = idle
        await writes(CASSY.longer)
      }
      const n = pending.length
      await until(() => pending.length !== n || pen.down)
    }
    asked = null
    guide = 0
    wipe()
    const t = thing('floor', pending)
    pending = []
    once('floor')
    things.unshift(t)
    tools()
    const p = profile(t.s, W)
    const mean = p.y.reduce((n, v) => n + v, 0) / p.y.length
    me.look = { x: me.x, y: me.y }
    me.act = idle
    say(SEEN.floor)
    const lowest = H * 0.95
    const highest = 100 * me.S * 0.72 + letter() * 2.4
    const want = clamp(mean, highest, H * 0.9)
    const top = Math.max(...p.y)
    const dy = Math.min(want - mean, lowest - top)
    if (Math.abs(dy) > 6) {
      // it is up there, or down there: she takes it in her hands and brings it to where a floor should be
      const y = along(p.y)(me.x)
      const u = (me.y - y) / me.S
      const grip = (d: number) => (pat(0, [me.x - 9 * me.S, y + d]), pat(1, [me.x + 9 * me.S, y + d]))
      grip(0)
      if (u > 100) await jumpTo(u - 92)
      else (me.act = (_t, w) => stoop(u, w)), await wait(0.4)
      wakeUp(t)
      const h = me.lift
      await tween(0.7, (q) => ((t.y = dy * q), (me.lift = Math.max(0, h - (dy * q) / me.S)), grip(dy * q)))
      me.lift = 0
      free2()
      sleep(t)
      bake(t)
      me.act = idle
      await wait(0.3)
    }
    const y = profile(t.s, W).y
    // the jump onto it
    const gap = Math.abs(along(y)(me.x) - me.y) / me.S
    me.look = { x: me.x, y: me.y }
    const up = me.jump(18 + Math.min(60, gap))
    await wait(reduced ? 0 : 0.17 + 0.25)
    ground = y
    if (reduced) me.settle()
    await up
    hush({ f: 420, to: 140, q: 0.8, dur: 0.12, vol: 0.14 })
    note({ f: 392, dur: 0.4, vol: 0.04, type: 'triangle' })
    note({ f: 587, dur: 0.6, vol: 0.04, type: 'triangle', at: 0.12 })
    // and the walk, arms out where it is steep
    let rough = 0
    for (let i = 1; i < y.length; i++) rough += Math.abs(y[i] - y[i - 1])
    const wild = clamp(rough / W / 0.35, 0, 1)
    me.act = (_t, w) => ((w.smile = 0.8), (w.look = 0.7), wild > 0.25 && ((w.h0l = -10 - wild * 14), (w.h1l = 10 + wild * 14), (w.h0y = w.h1y = 2 - wild * 22)))
    onFrame = () => (me.look = { x: me.x + me.dir * 60, y: me.y })
    await me.walkTo(W * 0.8, 0.85)
    await wait(0.15)
    await me.walkTo(W * 0.3, 0.85)
    onFrame = null
    me.act = (_t, w) => ((w.smile = 1), (w.open = 0.2))
    watch()
    await me.jump(14)
    me.act = idle
  }

  const toss = async (t: Thing) => {
    const d = (me.x < W / 2 ? 1 : -1) as 1 | -1
    onFrame = null
    me.dir = d
    me.look = pen.over ? pen : { x: me.x + d * 300, y: me.y - 90 * me.S }
    const r = Math.min(rad(t), 15 * me.S)
    const P = (u: number, v: number): Pt => [me.x + d * u * me.S + d * r * 0.6, me.y - v * me.S]
    const c0 = now(t)
    me.act = (_t, w) => ((w.yaw = d * 1.0), (w.smile = 0.8), (w.f0f = -8), (w.f1f = 9))
    await tween(0.25, (q) => (put(t, mix(c0.cx, P(8, 63)[0], q), mix(c0.cy, P(8, 63)[1], q)), grab(t)))
    // back, over the shoulder
    me.act = (_t, w) => ((w.yaw = d * 0.8), (w.twist = -d * 0.5), (w.lean = -d * 0.16), (w.hh -= 4), (w.smile = 0.7), (w.f0f = -9), (w.f1f = 9), (w.brow = 0.6))
    const one = near()
    const a = now(t)
    await tween(0.42, (q) => {
      const z = P(-12, 92)
      put(t, mix(a.cx, z[0], q), mix(a.cy, z[1], q) - Math.sin(q * Math.PI) * 6 * me.S)
      grab(t)
    })
    await wait(0.12)
    me.act = (_t, w) => ((w.yaw = d * 1.15), (w.twist = d * 0.4), (w.lean = d * 0.26), (w.smile = 0.9), (w.f0f = -12), (w.f1f = 13), (w.t0 = 0.6))
    hush({ f: 700, to: 2400, q: 0.9, dur: 0.24, vol: 0.09 })
    note({ f: 300, to: 760, dur: 0.24, vol: 0.05, type: 'triangle' })
    const z = now(t)
    await tween(0.17, (q) => {
      const e = P(24, 90)
      put(t, mix(z.cx, e[0], q), mix(z.cy, e[1], q) - Math.sin(q * Math.PI) * 7 * me.S)
      grab(t)
    }, (q) => q)
    // it leaves her hands, and that is that
    letGo(t)
    cap(x('a throw, cut short', 'um arremesso, cortado no meio'))
    pat(one, [me.x + d * 38 * me.S, me.y - 58 * me.S], 0)
    me.look = { x: me.x + d * 420, y: me.y - 40 * me.S }
    await wait(0.42)
    free2()
    me.act = (_t, w) => ((w.lean = d * 0.1), (w.brow = 0.8), (w.smile = 0.4))
    await wait(0.55)
  }
  /** Too big to lift: she leans on it, and it rolls for exactly as long as she pushes. */
  const shove = async (t: Thing) => {
    const b = now(t)
    const d = (b.cx < W / 2 ? 1 : -1) as 1 | -1
    await me.walkTo(inside(b.cx - d * (b.w / 2 + 12 * me.S)))
    me.dir = d
    const edge = () => now(t).cx - d * (b.w / 2)
    me.act = (_t, w) => ((w.lean = d * 0.3), (w.yaw = d * 1.15), (w.f0f = -10), (w.f1f = 6))
    pat(0, [edge(), me.y - 72 * me.S], 4)
    pat(1, [edge(), me.y - 64 * me.S], 4)
    await wait(0.5)
    wakeUp(t)
    const a = t.x
    const m0 = me.x
    const way = Math.max(0, Math.min(60 * me.S, d > 0 ? W - b.x1 : b.x0))
    await tween(0.8, (q) => {
      t.x = a + d * way * q
      me.x = m0 + d * way * q
      pat(0, [edge(), me.y - 72 * me.S], 4)
      pat(1, [edge(), me.y - 64 * me.S], 4)
    }, (q) => q * q)
    letGo(t)
    me.act = (_t, w) => ((w.lean = d * 0.06), (w.brow = 0.8))
    me.look = { x: d > 0 ? W : 0, y: me.y - 60 * me.S }
    await wait(0.8)
  }

  // ---- the door
  const upTo = async (t: Thing) => {
    const b = now(t)
    const tall = b.h / S0() / 100
    if (tall < 0.8) {
      // a small door is a door far away
      bake(t)
      const s = clamp(b.h / 108, S0() * 0.24, S0())
      const side = me.x < b.cx ? -1 : 1
      const to = b.cx + side * (b.w / 2 + 13 * s)
      await goFar(to < 8 ? b.cx + b.w / 2 + 13 * s : to > W - 8 ? b.cx - b.w / 2 - 13 * s : to, b.y1, s)
      far = { x0: me.x, y0: b.y1, s0: s, x1: me.x + 1, y1: b.y1, s1: s }
      me.S = s
    } else {
      await align(t)
      const side = me.x < b.cx ? -1 : 1
      const to = b.cx + side * (b.w / 2 + 13 * me.S)
      await me.walkTo(to < 20 * me.S || to > W - 20 * me.S ? b.cx - side * (b.w / 2 + 13 * me.S) : to)
    }
    me.dir = b.cx > me.x ? 1 : -1
  }
  const raps = async (t: Thing, side: number) => {
    const b = now(t)
    const i = near()
    const h: Pt = [b.cx + side * b.w * 0.36, me.y - Math.min(74 * me.S, b.h * 0.7)]
    me.look = { x: h[0], y: h[1] }
    for (let n = 0; n < 2; n++) {
      pat(i, [h[0] + side * 6 * me.S, h[1]], 1)
      await wait(0.2)
      pat(i, h, 1)
      await wait(0.09)
      t.wake = 1
      sfx('batida-porta', { vol: 0.3 })
      note({ f: 210, to: 150, dur: 0.07, vol: 0.1, type: 'triangle' })
      hush({ f: 900, q: 1.6, dur: 0.05, vol: 0.12 })
      await wait(0.09)
      t.wake = 0
    }
    cap(x('two knocks', 'duas batidas'))
    pat(i, null)
  }
  /** Opens or closes with a hand on the free edge. `side` is where she stands. */
  const swing = async (t: Thing, side: number, to: number) => {
    const b = t.box
    if (to < 1) t.hinge = side < 0 ? b.x1 : b.x0
    const free = t.hinge === b.x0 ? b.x1 : b.x0
    me.dir = side < 0 ? 1 : -1
    const y = me.y - Math.min(52 * me.S, b.h * 0.5)
    const edge = (): Pt => [t.x + t.hinge + (free - t.hinge) * t.sx * 0.9, y]
    if (Math.abs(edge()[0] - me.x) > 25 * me.S) await me.walkTo(edge()[0] + side * 14 * me.S)
    me.dir = side < 0 ? 1 : -1
    const i = near()
    me.look = { x: edge()[0], y }
    pat(i, edge(), 1)
    await wait(0.4)
    wakeUp(t)
    sfx(to < 1 ? 'porta-madeira' : 'trinco', { vol: 0.35 })
    hush({ f: to < 1 ? 500 : 900, to: to < 1 ? 1100 : 300, q: 3, dur: 0.6, vol: 0.05 })
    const a = t.sx
    await tween(0.75, (q) => {
      t.sx = mix(a, to, q)
      const e = edge()
      pat(i, Math.hypot(e[0] - me.x, e[1] - me.y) > 200 * me.S ? null : e, 1)
    })
    free2()
    sleep(t)
    if (to === 1) note({ f: 130, to: 90, dur: 0.1, vol: 0.1 })
  }
  const goIn = async (t: Thing) => {
    await upTo(t)
    const b = now(t)
    const side = me.x < b.cx ? -1 : 1
    await swing(t, side, 0.2)
    behind = t
    await me.walkTo(b.cx, 0.7)
    // from the inside: a last look, and she pulls it to
    me.dir = side < 0 ? -1 : 1
    me.look = pen.over ? pen : { x: b.cx, y: me.y - 90 * me.S }
    me.act = (_t, w) => ((w.yaw = me.dir * 0.3), (w.smile = 0.8))
    await wait(1.1)
    const u = 100 * me.S > b.h * 0.97 ? 1 - (b.h * 0.94) / (100 * me.S) : 0
    if (u) (me.act = (_t, w) => stoop(46 - u * 120, w)), await wait(0.3)
    wakeUp(t)
    sfx('porta-madeira', { vol: 0.3 })
    await tween(1, (q) => (t.sx = mix(0.2, 1, q)))
    sfx('trinco', { vol: 0.5 })
    note({ f: 140, to: 95, dur: 0.12, vol: 0.12 })
    cap(x('a door closes, and a latch', 'uma porta se fecha, e um trinco'))
    sleep(t)
    hidden = true
    if (text) {
      const q = text
      void wait(5).then(() => tween(1, (a) => (q.alpha = 1 - a * 0.999)))
    }
  }

  // ---- the dog, or anybody else who will not wake up
  const fuss = async (t: Thing, long: boolean) => {
    bake(t)
    const b = now(t)
    const l = b.x0 - 13 * me.S
    const r = b.x1 + 13 * me.S
    const left = l > 20 * me.S && (Math.abs(me.x - l) <= Math.abs(me.x - r) || r > W - 20 * me.S)
    await me.walkTo(inside(left ? l : r))
    me.dir = left ? 1 : -1
    say(long ? SEEN.dog : SEEN.still)
    const i = near()
    const ex = left ? b.x0 : b.x1
    const run = Math.min(b.w * 0.45, 20 * me.S)
    const top = (q: number) => topOf(t, q - 7, q + 7)
    const px = (q: number) => ex + me.dir * (3 * me.S + run * q)
    const u = (me.y - top(px(0.5))) / me.S
    me.look = { x: b.cx, y: b.y0 + b.h * 0.25 }
    me.act = kneel(u)
    await wait(0.7)
    // the hand stops just short of him, and then does not
    const h0 = nearest(t, [px(0), top(px(0))])
    pat(i, [h0[0] - me.dir * 5 * me.S, h0[1] - 6 * me.S], 0)
    await wait(0.8)
    let q = 0
    onFrame = () => {
      q += dt
      const a = (1 - Math.cos(q * 2.1)) / 2
      const p = px(a)
      pat(i, [p, Math.max(top(p), me.y - 104 * me.S) - 1.2 * me.S], 4)
    }
    await wait(long ? 3.1 : 2.2)
    // nothing in him answers
    me.act = (tt, w) => (kneel(u)(tt, w), (w.smile = 0.15), (w.sad = 0.7), (w.brow = 0.2))
    await wait(1.3)
    onFrame = null
    if (!long) return free2(), void (me.act = idle)
    void ruth('still')
    free2()
    // so she sits down with her back against him
    me.dir = left ? -1 : 1
    const back0 = me.x
    await tween(0.5, (a) => (me.x = mix(back0, ex + (left ? -1 : 1) * 8.5 * me.S, a)))
    me.act = (tt, w) => {
      hug(tt, w)
      w.bend = 0.12
      w.nod = -0.15
      w.lean = -me.dir * 0.16
      w.tilt = -me.dir * 0.16
      w.smile = 0.3
      w.sad = 0.5
      w.lid = Math.sin(tt * 0.7) > 0.1 ? 0.1 : 0.9
      w.f0f = 22
      w.f1f = 17
      w.h0y = w.h1y = -7
      w.h0f = w.h1f = 12
    }
    me.look = null
    await wait(5.2)
    me.act = (_t, w) => ((w.hh = 34), (w.lean = me.dir * 0.3), (w.f0f = 8), (w.f1f = -7))
    await wait(0.4)
    me.act = idle
    await wait(0.5)
  }

  // ---- sitting
  let sitting: { t: Thing; y: number; u: number } | null = null
  let sat: Act | null = null
  const beside = (): Pt => {
    const t = sitting?.t
    const b = t ? now(t) : null
    const q = me.x + me.dir * 46 * me.S
    return [b ? clamp(q, Math.min(b.x0, me.x) - 10, Math.max(b.x1, me.x) + 10) : q, (sitting?.y ?? me.y) - 34 * me.S]
  }
  const seat = async (t: Thing, quick = false) => {
    const b = now(t)
    // the end that leaves the free place towards the middle of the sheet
    const d = (b.cx < W / 2 ? 1 : -1) as 1 | -1
    const sx = b.w > 60 * me.S ? b.cx - d * (b.w / 2 - 17 * me.S) : b.cx - d * b.w * 0.12
    const px = inside(sx)
    const y = topOf(t, px - 9 * me.S, px + 9 * me.S)
    const u = (plain(px) - y) / me.S
    if (quick) me.x = px
    else await me.walkTo(px)
    me.dir = d
    const s = { t, y, u: clamp(u, 6, 400) }
    const pose: Act = (tt, w) => {
      const hh = s.u + 4.4
      w.yaw = me.dir * 0.86
      w.hx = 0
      w.hh = hh
      const hang = clamp((hh - 41) / 12, 0, 1)
      const a = Math.sin(tt * 2.1) * 5
      const c = Math.sin(tt * 2.1 + 2.1) * 5
      w.f0f = mix(29, 25 + a, hang) - (hh < 24 ? (24 - hh) * 0.5 : 0)
      w.f1f = mix(25, 26 + c, hang) - (hh < 24 ? (24 - hh) * 0.5 : 0)
      w.f0y = hang * Math.max(0, hh - 27 + Math.abs(a) * 0.3)
      w.f1y = hang * Math.max(0, hh - 27 + Math.abs(c) * 0.3)
      w.t0 = w.t1 = hang * 0.4
      w.h0l = -8
      w.h1l = 8
      w.h0f = w.h1f = 8
      w.h0y = w.h1y = -4
      w.smile = 0.5
      sat?.(tt, w)
    }
    if (!quick) {
      // tries it with a hand first
      const i = near()
      pat(i, [px + d * 14 * me.S, Math.max(y, me.y - 100 * me.S)], 4)
      me.look = { x: px + d * 14 * me.S, y }
      await wait(0.45)
      wakeUp(t)
      await wait(0.25)
      free2()
      if (u > 48) {
        me.act = (_t, w) => (w.hh -= 13)
        await wait(0.17)
        await tween(0.4, (q) => (me.lift = Math.sin(q * Math.PI * 0.62) * (u - 30)), (q) => q)
      }
    }
    sitting = s
    me.act = pose
    const l0 = me.lift
    void tween(0.25, (q) => (me.lift = l0 * (1 - q)))
    if (quick) me.settle()
    else {
      hush({ f: 380, to: 160, q: 0.8, dur: 0.12, vol: 0.1 })
      await wait(0.7)
    }
    sleep(t)
    watch()
  }
  const rise = async () => {
    if (!sitting) return
    const u = sitting.u
    sitting = null
    sat = null
    if (u > 48) {
      me.act = (_t, w) => ((w.h0l = -14), (w.h1l = 14))
      me.lift = u - 44
      await tween(0.28, (q) => (me.lift = (u - 44) * (1 - q)), (q) => q * q)
      land()
    } else me.act = (_t, w) => ((w.lean = me.dir * 0.3), (w.hh = 40)), await wait(0.3)
    me.act = idle
    await wait(0.45)
  }

  // ---- the name
  const askName = () => new Promise<string>((ok) => {
    form.hidden = false
    const i = form.querySelector('input')!
    i.value = name || ''
    const b = text!.box
    const w = Math.min(W * 0.92, 470)
    form.style.width = narrow() ? '92%' : `${w * k}px`
    form.style.left = narrow() ? '4%' : `${clamp(b.cx - w / 2, 16, W - w - 16) * k}px`
    form.style.top = `${Math.max(8, b.y0 * k - 128)}px`
    if (!reduced) gsap.from(form, { opacity: 0, duration: 0.4 })
    if (matchMedia('(pointer: fine)').matches) i.focus({ preventScroll: true })
    const end = (v: string) => {
      form.hidden = true
      form.onsubmit = null
      ok(v.normalize('NFC').replace(/[^\p{L}\p{N} '.-]/gu, '').trim().slice(0, 14))
    }
    form.onsubmit = (e) => (e.preventDefault(), sfx('caneta', { vol: 0.3 }), end(i.value))
    btn('noname').onclick = () => end('')
  })

  // ---- a hello through the paper
  let busy5 = false
  const palm = async (px: number, py: number) => {
    if (busy5 || me.walking || me.jumping || sitting || held || onFrame === null) return
    busy5 = true
    const f = onFrame
    const a = me.act
    const i = px >= me.x ? 1 : 0
    say(SEEN.touch)
    onFrame = () => {
      me.look = pen
      pat(i, [clamp(pen.x, me.x - 24 * me.S, me.x + 24 * me.S), clamp(pen.y, me.y - 104 * me.S, me.y - 48 * me.S)], 3)
    }
    pen.x = px
    pen.y = py
    me.over[i] = true
    me.act = (_t, w) => ((w.smile = 0.9), (w.brow = 0.6), (w.yaw = me.dir * 0.2))
    note({ f: 659, dur: 0.5, vol: 0.04, type: 'triangle', at: 0.15 })
    await wait(1.5)
    pat(i, null)
    me.over[i] = false
    me.act = a
    onFrame = f
    busy5 = false
  }

  // ------------------------------------------------ afterwards: the sheet is theirs
  const onDoor = (px: number, py: number) => {
    const t = find('door')
    if (!t) return false
    const b = now(t)
    return px > b.x0 - 14 && px < b.x1 + 14 && py > b.y0 - 14 && py < b.y1 + 14
  }
  let knocked = false
  const knock = async () => {
    const t = find('door')
    if (!t || !hidden || knocked) return
    knocked = true
    setMode('off')
    for (let i = 0; i < 3; i++) {
      sfx('batida-porta', { vol: 0.4 })
      note({ f: 200, to: 140, dur: 0.08, vol: 0.12, type: 'triangle' })
      hush({ f: 900, q: 1.6, dur: 0.05, vol: 0.14 })
      await wait(0.2)
    }
    await wait(1.2)
    const b = now(t)
    t.hinge = b.cx < W / 2 ? t.box.x0 : t.box.x1
    const out = b.cx < W / 2 ? 1 : -1
    me.x = b.cx
    me.dir = out as 1 | -1
    const small = b.h / S0() / 100 < 0.8
    me.S = small ? clamp(b.h / 108, S0() * 0.24, S0()) : S0()
    far = small ? { x0: b.cx, y0: b.y1, s0: me.S, x1: b.cx + 1, y1: b.y1, s1: me.S } : null
    me.act = (_t, w) => ((w.brow = 0.8), (w.smile = 0.7), (w.yaw = out * 0.4))
    me.look = null
    me.settle()
    hidden = false
    behind = t
    say(SEEN.out)
    wakeUp(t)
    sfx('porta-madeira', { vol: 0.35 })
    await tween(0.9, (q) => (t.sx = mix(1, 0.2, q)), back)
    onFrame = watch
    await wait(1)
    onFrame = null
    me.act = idle
    await me.walkTo(b.cx + out * (b.w / 2 + 20 * me.S))
    behind = null
    await swing(t, out, 1)
    if (far) {
      far = { ...far, x1: me.x }
      await comeNear()
    }
    watch()
    me.act = wave
    await wait(1.4)
    me.act = idle
    await writes(came ? (name ? CASSY.back : CASSY.back0) : CASSY.more, name)
    came = false
    void ruth('free')
    setMode('draw')
    await roam()
  }
  let came = false
  let asBeing = false
  /** Free time: she lives there, and whatever appears gets used the way it looks. */
  const roam = async () => {
    asked = 'any'
    tools()
    for (;;) {
      const n = clock
      let next = 5 + Math.random() * 4
      onFrame = () => (watch(), shy())
      await until(() => (big() && quiet(1.4)) || (!pending.length && clock - n > next && quiet(4)))
      onFrame = null
      if (!pending.length) {
        await pastime()
        next = 5
        continue
      }
      if (things.length > 26) {
        void ruth('full')
        await until(() => !pending.length || things.length <= 26)
        continue
      }
      const m = pending.length
      await wait(0.2)
      if (pending.length !== m || pen.down) continue
      const t = thing(asBeing ? 'still' : kindOf(), pending)
      asBeing = false
      pending = []
      things.push(t)
      wipe()
      tools()
      me.look = { x: t.box.cx, y: t.box.cy }
      await wait(0.3)
      await use(t)
      free2()
      onFrame = null
      me.act = idle
      save()
      record('scp-085', things.reduce((q, z) => q + z.s.length, 0), 'strokes')
    }
  }
  const kindOf = (): Kind => {
    const b = boxOf(pending)
    const u = me.S
    const [hx, hy] = me.head()
    if (Math.abs(b.cx - hx) < 12 * u && b.y1 > hy - 24 * u && b.y1 < hy + 3 * u && b.w < 60 * u && b.h < 50 * u) return 'hat'
    if (b.w > W * 0.42 && b.h < b.w * 0.45) return 'rope'
    if (Math.max(b.w, b.h) < 40 * u) return 'small'
    if (b.h > 70 * u && b.w > 22 * u && b.w < 90 * u && closed(thing('ink', pending)) && boxy()) return 'door'
    if (b.h < 78 * u && b.w > 24 * u) return 'seat'
    return 'tall'
  }
  /** Straight sides, or nearly: how much of the outline runs along its own box. */
  const boxy = () => {
    const q = pending.reduce((a, c) => (boxOf([c]).w * boxOf([c]).h > boxOf([a]).w * boxOf([a]).h ? c : a))
    const b = boxOf([q])
    let on = 0
    for (let i = 0; i < q.length; i += 2) if (Math.min(q[i] - b.x0, b.x1 - q[i]) < b.w * 0.07 || Math.min(q[i + 1] - b.y0, b.y1 - q[i + 1]) < b.h * 0.05) on++
    return b.h > boxOf(pending).h * 0.75 && on / (q.length / 2) > 0.68
  }
  const use = async (t: Thing) => {
    const b = now(t)
    if (t.k === 'still') return fuss(t, false)
    if (t.k === 'hat') {
      say(SEEN.hat)
      const i = near()
      me.act = (_t, w) => ((w.smile = 0.9), (w.brow = 0.6), (w.yaw = me.dir * 0.3))
      pat(0, [b.x0, b.y1 - 3], 0)
      pat(1, [b.x1, b.y1 - 3], 0)
      await wait(0.5)
      wakeUp(t)
      if (worn) bake(worn.t), (worn = null)
      const [hx, hy] = me.head()
      const a: Pt = [b.cx, b.y1]
      await tween(0.35, (q) => {
        t.x = mix(0, hx - a[0], q)
        t.y = mix(0, hy - 4.5 * me.S - a[1], q)
      })
      worn = { t, dx: 0, dy: -4.5, S: me.S }
      free2()
      me.pin[i] = null
      await wait(0.5)
      me.act = idle
      await writes(CASSY.hat)
      return
    }
    if (t.k === 'small') {
      await pick(t)
      say(SEEN.small)
      onFrame = null
      const h = me.head()
      const c = now(t)
      me.look = { x: h[0] + me.dir * 16 * me.S, y: h[1] + 6 * me.S }
      me.act = (_t, w) => ((w.smile = 0.7), (w.brow = 0.5), (w.nod = 0.1))
      await tween(0.5, (q) => (put(t, mix(c.cx, h[0] + me.dir * (9 * me.S + rad(t)), q), mix(c.cy, h[1] + 7 * me.S, q)), grab(t)))
      await wait(1.1)
      const to = inside(me.x + (me.x < W / 2 ? 1 : -1) * 70 * me.S)
      const f0 = () => (put(t, me.x + me.dir * (10 * me.S + rad(t)), me.y - 66 * me.S), grab(t))
      onFrame = f0
      await me.walkTo(to)
      await wait(0.2)
      letGo(t)
      await wait(0.7)
      return
    }
    if (t.k === 'door') {
      await upTo(t)
      const side = me.x < now(t).cx ? -1 : 1
      await raps(t, side)
      await swing(t, side, 0.2)
      behind = t
      await me.walkTo(inside(now(t).cx - side * (now(t).w / 2 + 24 * me.S)))
      behind = null
      await swing(t, -side, 1)
      return comeNear()
    }
    if (t.k === 'seat') {
      await align(t)
      await seat(t)
      say(SEEN.seat)
      onFrame = watch
      const s = clock
      await until(() => clock - s > 7 || big())
      onFrame = null
      return rise()
    }
    if (t.k === 'rope') {
      say(SEEN.rope)
      const p = profile(t.s, W).y
      const y = along(p)
      const [a, z] = Math.abs(b.x0 - me.x) < Math.abs(b.x1 - me.x) ? [b.x0 + 8, b.x1 - 8] : [b.x1 - 8, b.x0 + 8]
      await me.walkTo(inside(a))
      const h = (me.y - y(me.x)) / me.S
      me.look = { x: me.x, y: y(me.x) }
      const j = me.jump(Math.max(14, h + 14), me.x, 0.55 + clamp(h / 300, 0, 0.3))
      await wait(0.17 + 0.3)
      rope = y
      if (reduced) me.settle()
      await j
      wakeUp(t)
      onFrame = () => (me.look = { x: me.x + me.dir * 70, y: y(me.x) })
      me.act = (tt, w) => ((w.h0l = -25), (w.h1l = 25), (w.h0y = -22 + Math.sin(tt * 3) * 5), (w.h1y = -22 - Math.sin(tt * 3) * 5), (w.smile = 0.6), (w.tilt = Math.sin(tt * 3) * 0.07), (w.h0f = w.h1f = 0))
      await me.walkTo(inside(z), 0.6)
      onFrame = null
      const d = me.jump(12, me.x, 0.5)
      await wait(0.17 + 0.2)
      rope = null
      sleep(t)
      if (reduced) me.settle()
      await d
      land()
      return
    }
    // tall: something to lean on, and it sways
    await align(t)
    const c = now(t)
    const s = me.x < c.cx ? -1 : 1
    const to = c.cx + s * (Math.min(c.w / 2, 12 * me.S) + 10 * me.S)
    await me.walkTo(inside(to))
    me.dir = c.cx > me.x ? 1 : -1
    say(SEEN.tall)
    const i = near()
    const q = nearest(t, [me.x + me.dir * 14 * me.S, me.y - 72 * me.S])
    pat(i, q, 4)
    me.look = { x: c.cx, y: c.y0 }
    await wait(0.5)
    wakeUp(t)
    const t0 = clock
    onFrame = () => (t.r = Math.sin((clock - t0) * 1.9) * 0.035 * smooth((clock - t0) / 0.6))
    for (let n = 0; n < 5; n++) hush({ f: 1500 + n * 120, q: 0.7, dur: 0.8, vol: 0.03, attack: 0.3, at: n * 0.6 })
    await wait(3.4)
    onFrame = null
    sleep(t)
  }
  let last = ''
  const pastime = async () => {
    const o: [string, () => Promise<void>][] = []
    const bench = find('bench')
    const dog = find('dog')
    const ball = find('ball')
    if (bench) o.push(['bench', async () => {
      await seat(bench)
      onFrame = watch
      const s = clock
      await until(() => clock - s > 9 || big())
      onFrame = null
      await rise()
    }])
    if (dog) o.push(['dog', () => fuss(dog, false)])
    if (ball && rad(ball) < 26 * me.S) o.push(['ball', async () => (await pick(ball), await toss(ball), (me.act = laugh), await wait(1.2))])
    o.push(['walk', () => me.walkTo(inside(W * (0.15 + Math.random() * 0.7)), 0.7)])
    const p = o.filter((q) => q[0] !== last)
    const [n, f] = p[Math.floor(Math.random() * p.length)] ?? o[0]
    last = n
    await f()
    free2()
    me.act = idle
    save()
  }

  // ------------------------------------------------ the desk
  const tools = () => {
    const d = mode === 'draw'
    btn('rub').hidden = !d
    btn('rub').disabled = !pending.length && !find('ink') && !(step >= LAST && things.some((t) => !['floor', 'door'].includes(t.k)))
    btn('ruth').hidden = !(d && asked)
    btn('ruth').disabled = pen.auto || pending.length > 0
    btn('being').hidden = !(d && asked === 'any' && pending.length > 0)
    btn('being').setAttribute('aria-pressed', String(asBeing))
    btn('sit').hidden = mode !== 'stay'
    btn('knock').hidden = mode !== 'door' || burning
    btn('fresh').hidden = !(step >= LAST && mode !== 'off' && !burning)
    btn('burn').hidden = btn('keep').hidden = !burning
  }
  const rub = () => {
    if (pending.length) pending.pop()
    else {
      const o = find('ink')
      if (o) {
        o.s.pop()
        if (!o.s.length) things = things.filter((t) => t !== o)
      } else if (step >= LAST && !held && !sitting && !behind) {
        const t = [...things].reverse().find((q) => !['floor', 'door'].includes(q.k) && q !== worn?.t)
        if (t) things = things.filter((q) => q !== t)
      }
    }
    lifted = clock
    hush({ f: 1300, to: 700, q: 0.8, dur: 0.22, vol: 0.1 })
    paint()
    tools()
  }
  /** Ruth takes the pencil: the drawing comes stroke by stroke, where there is room. */
  const ruthDraws = async () => {
    if (pen.auto || !asked) return
    const kind = asked
    pen.auto = true
    tools()
    const u = S0()
    const half = ({ ball: 11, door: 25, dog: 36, bench: 53 } as Record<string, number>)[kind] ?? 25
    let bx = W / 2
    let low = 1e9
    for (let q = half * u + 10; q <= W - half * u - 10; q += 20) {
      // the door to one side and the dog to the other: the bench will want the middle
      let c = (kind === 'door' ? q : kind === 'dog' ? W - q : Math.abs(q - W / 2) * 0.04) + Math.max(0, half * u + 20 * u - Math.abs(q - me.x)) * 1.5
      for (const t of things) if (t.k !== 'floor') c += Math.max(0, Math.min(q + half * u, now(t).x1) - Math.max(q - half * u, now(t).x0))
      if (c < low) (low = c), (bx = q)
    }
    const pool = ['tree', 'flower', 'stool', 'hat']
    const what = kind === 'any' ? pool[Math.floor(Math.random() * pool.length)] : kind
    const strokes = RUTH[what](what === 'hat' ? me.head()[0] : bx, what === 'floor' ? base() : what === 'hat' ? me.head()[1] + 21 * me.S : plain(bx), what === 'hat' ? me.S : u, W)
    for (const q of strokes) {
      if (reduced) pending.push(q)
      else {
        const d: Stroke = []
        pending.push(d)
        let i = 0
        await until(() => {
          const n = Math.min(q.length, i + Math.max(2, Math.round((dt * 95) / 1) * 2))
          for (; i < n; i += 2) d.push(q[i], q[i + 1])
          pen.x = d[d.length - 2]
          pen.y = d[d.length - 1]
          if (Math.random() < dt * 12) hush({ f: 3300, to: 2400, q: 1.6, dur: 0.09, vol: 0.04 })
          return i >= q.length
        })
        await wait(0.08)
      }
    }
    pen.auto = false
    lifted = clock - 0.6
    tools()
  }
  let burning = false
  main.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (!a) return
    help.ok()
    if (a === 'rub') rub()
    if (a === 'ruth') void ruthDraws()
    if (a === 'being') (asBeing = !asBeing), tools()
    if (a === 'sit') (pen.auto = !pen.auto), btn('sit').setAttribute('aria-pressed', String(pen.auto))
    if (a === 'knock') void knock()
    if (a === 'fresh') (burning = true), void ruth('burn'), tools(), btn('keep').focus({ preventScroll: true })
    if (a === 'keep') (burning = false), void ruth(hidden ? 'knock' : 'free'), tools()
    if (a === 'burn') fresh()
  })
  const fresh = () => {
    sfx('papel-grande', { vol: 0.5 })
    sfx('fogo', { vol: 0.3 })
    burning = false
    ws = []
    onFrame = null
    const go = () => {
      things = []
      pending = []
      stroke = text = gone = mine = held = behind = worn = far = rope = null
      ground = null
      sitting = null
      sat = null
      hidden = knocked = busy5 = false
      pen.auto = false
      step = 0
      guide = 0
      asked = null
      free2()
      setNote(KEY, null)
      cut()
      me.stop()
      me.S = S0()
      setMode('draw')
      fit()
      void play()
    }
    if (reduced) return go()
    gsap.timeline().to(sheet, { yPercent: -115, rotate: -6, duration: 0.5, ease: 'power2.in', onComplete: go }).set(sheet, { yPercent: 0, rotate: 0 }).fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.3 })
  }

  // ------------------------------------------------ painting
  let dt = 0
  let ghost = 1
  let gx = 0
  const paint = () => {
    g.clearRect(0, 0, W, H)
    const seed = reduced ? 0 : Math.floor(clock * 9)
    const w = lead()
    if (guide > 0) {
      g.fillStyle = '#8d8a80'
      const n = narrow() ? 26 : 44
      for (let i = 0; i < n * guide; i++) {
        g.beginPath()
        g.arc(W * 0.05 + (i / (n - 1)) * W * 0.9, base() + Math.sin(i * 0.5) * 3, narrow() ? 3.2 : 2.6, 0, 7)
        g.fill()
      }
    }
    const hx = me.x
    const hy = me.y
    const under = hidden || far || me.lift > 2 || me.jumping || sitting ? 0 : 1
    for (const t of things) {
      if (t === held || t === behind || t === worn?.t) continue
      drawThing(g, t, w, seed, { near: (t.k === 'floor' && under && !rope) || (t.k === 'rope' && rope) ? (a, b) => (reduced ? 0 : smooth(1.25 - Math.hypot(a - hx, (b - hy) * 1.4) / (21 * me.S)) * 0.8) : undefined, amp: narrow() ? 2.4 : 2 })
    }
    if (!hidden) {
      if (reduced) {
        if (Math.abs(me.x - gx) > 30) ghost = 0
        ghost = Math.min(1, ghost + dt * 2.6)
      }
      gx = me.x
      if (behind) {
        me.draw(g, { alpha: ghost })
        drawThing(g, behind, w, seed, { solid: true })
      } else me.draw(g, { alpha: ghost })
      if (worn) {
        const [a, b] = me.head()
        worn.t.x = a - worn.t.box.cx
        worn.t.y = b + worn.dy * me.S - worn.t.box.y1
        drawThing(g, { ...worn.t, wake: reduced ? 0 : 0.6 }, w, seed, { fill: true })
      }
    } else if (behind) drawThing(g, behind, w, seed)
    if (held) drawThing(g, held, w, seed, { fill: true })
    if (gone) drawWords(g, gone)
    if (text) drawnAt = drawWords(g, text)
    if (mine) drawWords(g, mine)
    g.strokeStyle = g.fillStyle = RED
    for (const q of pending) if (q.length) pencil(g, q, w)
    if (pen.auto && mode === 'draw' && !reduced) tip(pen.x, pen.y)
  }
  /** Ruth's pencil, when it is hers. */
  const tip = (a: number, b: number) => {
    g.save()
    g.translate(a, b)
    g.rotate(0.62)
    g.fillStyle = '#f2d3a4'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(6, -16)
    g.lineTo(-6, -16)
    g.fill()
    g.fillStyle = RED
    g.fillRect(-6, -78, 12, 62)
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(2.2, -6)
    g.lineTo(-2.2, -6)
    g.fill()
    g.restore()
  }
  let before = performance.now()
  let raf = 0
  let seenSheet = true
  const io = new IntersectionObserver((q) => (seenSheet = q[0].isIntersecting))
  io.observe(sheet)
  const frame = (n: number) => {
    raf = requestAnimationFrame(frame)
    turn(n)
  }
  const turn = (n: number) => {
    dt = Math.min(0.05, (n - before) / 1000)
    before = n
    if (!seenSheet || dt <= 0) return
    clock += dt
    if (far) {
      const q = clamp((me.x - far.x0) / (far.x1 - far.x0 || 1), 0, 1)
      me.S = mix(far.s0, far.s1, q)
    }
    onFrame?.()
    if (!hidden) me.update(dt)
    const due = ws
    ws = []
    const keep = due.filter((q) => {
      if (!q.f()) return true
      q.ok()
      return false
    })
    ws = [...keep, ...ws]
    paint()
  }

  // ------------------------------------------------ the room
  let air0: (() => void) | null = null
  const vent = loop('ventilacao', 0.1)
  const clockS = loop('relogio', 0.05)
  void ctx.entered.then(() => {
    air0 = bed((c, out, noise) => {
      const n = noise()
      const f = c.createBiquadFilter()
      const v = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 260
      v.gain.value = 0.05
      n.connect(f).connect(v).connect(out)
      n.start()
      return { nodes: [n] }
    })
  })

  const play = async () => {
    for (let i = step; i < LAST; i++) {
      flush()
      await beats[i]()
      step = i + 1
      if (step < LAST) save()
    }
  }
  const help = stuck(() => {
    if (mode === 'draw' && asked) void ruth('help'), btn('ruth').classList.add('is-hint')
    else if (mode === 'door') void ruth('knock')
  }, { after: 26, times: 3, when: () => (mode === 'draw' && !!asked && asked !== 'any' && !pending.length && !pen.auto) || mode === 'door' })

  // ------------------------------------------------ opening the pad
  me.S = S0()
  if (had) {
    step = Math.min(LAST, had.step)
    name = had.name ?? ''
    things = had.t.map(([q, s]) => thing(q, s))
    const f = find('floor')
    if (f) ground = profile(f.s, W).y
    me.x = clamp(had.x, 40, W - 40)
    me.settle()
  }
  const ro = new ResizeObserver(fit)
  ro.observe(place)
  fit()
  setMode('draw')
  if (step >= LAST && find('door')) {
    hidden = true
    came = true
    behind = null
    setMode('door')
    void ruth('knock')
  } else {
    if (step) void ruth('intro')
    void ctx.entered.then(play)
  }
  raf = requestAnimationFrame(frame)
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__cassy = { me, state: () => ({ step, asked, mode, pending: pending.length, hidden, things: things.map((t) => ({ k: t.k, ...now(t), wake: t.wake, sx: t.sx })), W, H, k, last: lastRuth, sitting: !!sitting, spot: sitting ? beside() : null, text: text?.box ?? null }), fast: async (sec: number, stop?: () => boolean) => { for (let i = 0; i < sec * 30 && !stop?.(); i++) (seenSheet = true), turn(before + 33.3), await null, await null; before = performance.now() } }
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    ws = []
    io.disconnect()
    ro.disconnect()
    help.stop()
    vent.stop()
    clockS.stop()
    air0?.()
    // she keeps what she was given, even in the middle of something
    if (step > 0) save()
  })
}

const I = {
  rub: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M14 4h26l-8 20H6z" fill="#f7f3ea" stroke="#1d1c12" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 4h12l-8 20H6z" fill="#e58d86" stroke="#1d1c12" stroke-width="2.4" stroke-linejoin="round"/></svg>',
  ruth: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M4 28l5-9L36 3l7 6-28 17z" fill="#d23a26" stroke="#1d1c12" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 28l5-9 6 7z" fill="#f2d3a4" stroke="#1d1c12" stroke-width="2.4" stroke-linejoin="round"/></svg>',
}
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '085',
    title: 'SCP-085 · Cassy · SCPVerse',
    body: (L) => `<section class="cy">
      <h1 class="cy-h"><s aria-hidden="true">${T.was[L]}</s>${T.h1[L]}</h1>
      <div class="cy-place"><div class="cy-sheet"><canvas class="cy-cv" role="img" aria-label="${esc(T.sheet[L])}"></canvas><canvas class="cy-live" aria-hidden="true"></canvas>
        <form class="cy-name" hidden autocomplete="off"><label><span class="sr-only">${T.nameL[L]}</span><input type="text" maxlength="14" spellcheck="false" autocomplete="off" enterkeyhint="done"></label><div><button type="submit">${T.nameOk[L]}</button><button type="button" class="is-q" data-a="noname">${T.nameNo[L]}</button></div></form></div></div>
      <div class="cy-desk"><div class="cy-ruth" aria-live="polite"><b>${T.who[L]}</b><p></p></div>
        <div class="cy-tools"><button type="button" data-a="rub" class="is-tool">${I.rub}<span>${T.rub[L]}</span></button><button type="button" data-a="ruth" class="is-tool">${I.ruth}<span>${T.ask[L]}</span></button><button type="button" data-a="being" hidden aria-pressed="false">${T.alive[L]}</button><button type="button" data-a="sit" class="is-main" hidden aria-pressed="false">${T.sit[L]}</button><button type="button" data-a="knock" class="is-main" hidden>${T.knock[L]}</button><button type="button" data-a="fresh" hidden>${T.fresh[L]}</button><button type="button" data-a="burn" hidden>${T.burn[L]}</button><button type="button" data-a="keep" class="is-main" hidden>${T.keep[L]}</button></div></div>
      <p class="sr-only cy-sr" aria-live="polite"></p>
    </section>`,
    mount,
    file: FILE,
    ours: OURS,
  })
}
