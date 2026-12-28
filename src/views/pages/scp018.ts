// SCP-018: a red rubber ball that gives back twice what it gets. Whoever puts a hand still in front of it sends it away
// harder; whoever goes along with it never hits it, and then it has nothing to give back. The same gesture is quick with a
// glove, in the air, and slow with a clamp, in ten metres of goo.
import './scp018.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { GONE, Time } from '../scene-time'
import { DEEP, HALF, makeBall, R, STEP, TOP, type Hand, type Side } from './scp018-ball'
import { paint, type Dent, type Look } from './scp018-art'
import { ABOUT, CAPS, CONTAIN, HERE, OURS, SAY, T, WHO, type Say } from './scp018-lines'

type Step = 'drop' | 'catch' | 'boot' | 'loose' | 'goo' | 'end'
const ORDER: Step[] = ['drop', 'catch', 'boot', 'loose', 'goo', 'end']
interface Kept { kmh: number; dents: Dent[] }
interface State { step: Step; kmh: number; dents: Dent[]; marks: { x: number; h: number }[] }
/** What was happening, for a change of language or of calm mode, which build the page again. */
let left: { at: number; s: State } | null = null
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.bl')
  const cv = $<HTMLCanvasElement>('.bl-cv')
  const g = cv.getContext('2d')!
  const zone = $<HTMLButtonElement>('.bl-zone')
  const tip = $('.bl-tip')
  const sayP = $('.bl-say')
  const doorB = $<HTMLButtonElement>('.bl-door')
  const leverB = $<HTMLButtonElement>('.bl-lever')
  const tag = $('.bl-tag')
  const moreB = $<HTMLButtonElement>('.bl-more')
  const sr = $('.bl-sr')
  const tm = new Time()
  const kept = getNote<Kept | null>('018.shaft', null)
  const fresh = (): State => ({ step: 'drop', kmh: 0, dents: [], marks: [] })
  const okDents = (a: unknown): Dent[] => (Array.isArray(a) ? a.filter((d) => d && 'lrtf'.includes(d.s) && Number.isFinite(d.at) && Number.isFinite(d.k)).slice(0, 40) : [])
  const same = left && performance.now() - left.at < 500 ? left.s : null
  const S: State = same ? same : kept && Number.isFinite(kept.kmh) ? { step: 'end', kmh: kept.kmh, dents: okDents(kept.dents), marks: [1, 2, 4, 8, 16].map((h) => ({ x: 0, h })) } : fresh()
  let back0 = !!kept && !same
  left = null

  // ------------------------------------------------ the stage
  let [W, H, FY, S0] = [1, 1, 1, 200]
  const k: Look = {
    W: 1, H: 1, fy: 1, cam: { x: 0, y: 0, s: 200 },
    ball: { x: 0, y: 1 + R, vx: 0, vy: 0, show: true, squash: 0, nx: 0, ny: 1 }, trail: [],
    hand: { x: 0, y: 1 + R, a: 0, show: 1, ghost: false, closed: 1, spin: 0 }, demo: null,
    claw: { x: 0, y: 4, open: 0, show: false }, boot: { x: 0, y: 4, a: 0, show: false, full: 0 }, box: 0,
    gap: 0, door: 0, dark: 0, lamp: 0, wave: 0, t: 0, blobs: [], marks: S.marks, dents: S.dents, still: reduced,
  }
  /** How far the picture has to reach up. It only ever grows while the ball is in the air. */
  let reach = 2.3
  let view: 'near' | 'shaft' | 'goo' | 'tank' | 'all' = 'near'
  const goal = () => {
    if (view === 'near') {
      const s = Math.min(S0, (FY - 132) / Math.max(2.25, reach * 1.07))
      return { x: 0, y: 0, s }
    }
    // through the window of the door the floor has to be in sight
    if (view === 'shaft') return { x: 0, y: 0, s: 0, fit: [TOP + 0.4, 132, H - 172] }
    if (view === 'tank') return { x: 0, y: 0, s: 0, fit: [1.2, 132, H - 20, DEEP - 0.3] }
    if (view === 'all') return { x: 0, y: 0, s: 0, fit: [TOP + 0.4, 70, H - 14, DEEP - 0.4] }
    const s = S0 * 0.86
    const side = Math.max(0, HALF + 0.5 - W / 2 / s)
    return { x: lim(k.ball.x, -side, side), y: lim((k.ball.y + k.claw.y) / 2, k.ball.y - 0.4, k.ball.y + 0.5) - (FY - H * 0.56) / s, s }
  }
  const aim = () => {
    const a = goal() as { x: number; y: number; s: number; fit?: number[] }
    if (a.fit) {
      const [y1, p1, p0, y0 = 0] = a.fit
      a.s = (p0 - p1) / (y1 - y0)
      a.y = y0 + (p0 - FY) / a.s
      if (view === 'all' && W > 760) a.x = 6.5
    }
    return a
  }
  const cut = () => Object.assign(k.cam, aim())
  const [px, py] = [(x: number) => W / 2 + (x - k.cam.x) * k.cam.s, (y: number) => FY - (y - k.cam.y) * k.cam.s]

  // ------------------------------------------------ sounds
  let rung = 0
  let thud = 0
  const boing = (v: number, side: Side, quiet = 1) => {
    const now = performance.now()
    if (now - thud < 95) return
    thud = now
    const f = 150 * 2 ** (Math.min(rung, 9) * 0.34)
    const pan = side === 'left' ? -0.6 : side === 'right' ? 0.6 : 0
    note({ f: f * 0.8, to: f * 1.7, type: 'triangle', dur: 0.16, vol: 0.13 * quiet, pan })
    hush({ f: 300 + v * 22, q: 0.8, dur: 0.05, vol: Math.min(0.12, 0.05 + v * 0.003) * quiet, pan })
  }

  // ------------------------------------------------ the ball
  let mode: 'fly' | 'catch' | 'loose' | 'goo' | '' = ''
  let hits = 0
  let handHits = 0
  let onApex: ((h: number) => void) | null = null
  let onGoo: (() => void) | null = null
  let onCaught: (() => void) | null = null
  let onHand: ((v: number) => void) | null = null
  const ball = makeBall({
    hit(side, v) {
      const b = ball.b
      hits++
      k.ball.squash = lim(v / 9, 0.25, 1)
      ;[k.ball.nx, k.ball.ny] = side === 'left' || side === 'right' ? [1, 0] : side === 'hand' ? [b.x - hand.x, b.y - hand.y] : [0, 1]
      if (mode === 'loose') {
        rung = Math.min(9, rung + 0.6)
        S.kmh = Math.max(S.kmh, Math.round(ball.speed() * 3.6))
        const s = ({ left: 'l', right: 'r', top: 't', floor: 'f' } as Record<string, Dent['s']>)[side]
        if (s && v > 7 && S.dents.length < 40) S.dents.push({ s, at: Math.round((s === 'l' || s === 'r' ? b.y : b.x) * 100) / 100, k: Math.round(lim(v / 40, 0, 1) * 100) / 100 })
        b.cap = Math.min(44, b.cap + 0.35)
        boing(v, side, k.door >= H ? 0.4 : 0.8)
      } else if (b.wet) note({ f: 70, to: 48, type: 'sine', dur: 0.4, vol: 0.2 })
      else rung++, boing(v, side)
      if (side === 'hand') handHits++, onHand?.(v)
      // a ball that goes from the floor to the ceiling and back never stops at the top on its own
      if (side === 'top') onApex?.(TOP)
    },
    apex(h) {
      if (mode === 'fly') S.marks.push({ x: ball.b.x, h })
      onApex?.(h)
    },
    caught: () => onCaught?.(),
    goo(v) {
      hush({ f: 420, to: 90, q: 0.9, dur: 0.7, vol: lim(v / 60, 0.08, 0.2) })
      note({ f: 130, to: 42, type: 'sine', dur: 0.5, vol: 0.2 })
      cap(CAPS.goo)
      k.wave = reduced ? 0 : 1
      if (!reduced) k.blobs = Array.from({ length: 12 }, (_, i) => ({ x: ball.b.x + (i - 6) * 0.06, y: 0.1, r: 0.05 + (i % 4) * 0.03, vx: (i - 5.5) * 0.34, vy: 2.4 + ((i * 7) % 5) * 0.7 }))
      onGoo?.()
    },
  })
  const hand: Hand = { x: 0, y: 1 + R, mx: 0, my: 0, vx: 0, vy: 0, r: 0.21, thr: 1.9, on: false }
  /** Where the hand is asked to be. `box`: where it may go. */
  const want = { x: 0, y: 1 + R }
  let box = [-1, 1, 0.55, 1.15]
  let tool: 'glove' | 'claw' | '' = 'glove'
  let holds: 'ball' | 'boot' | '' = 'ball'
  let ready = false // the hand may let go now
  let grip = 0
  let gripping = false
  let demo = false

  // ------------------------------------------------ time
  let raf = 0
  let then = 0
  let acc = 0
  let hold = 0 // something else is moving: keep drawing
  let dirty = true
  const rate = () => (mode === 'loose' ? (reduced ? 0.3 : 0.5) : mode === 'goo' || ball.b.wet ? 1 : 0.6 + 0.4 * ease((Math.max(reach, ball.b.y) - 2.4) / 4))
  const wake = () => {
    dirty = true
    if (raf || tm.dead) return
    then = performance.now()
    raf = requestAnimationFrame(frame)
  }
  function frame(now: number) {
    raf = 0
    if (tm.dead) return
    const dt = lim((now - then) / 1000, 0.001, 0.05)
    then = now
    dirty = false
    const b = ball.b
    // the hand first: it is always exactly where it was asked to be
    const auto = keyed && tool
    if (auto) {
      const v = tool === 'claw' ? 0.42 : 2
      // down is slower than up: it is the way that goes along with the ball
      for (const a of ['x', 'y'] as const) kv[a] += (keys[a] * (a === 'y' && keys.y < 0 && tool === 'glove' ? 1.2 : v) - kv[a]) * Math.min(1, dt * 14)
      const near = tool === 'claw' && b.free && Math.hypot(b.x - hand.x, b.y - hand.y) < 0.3
      want.x += (kv.x + (near ? b.vx : 0)) * dt
      want.y += (kv.y + (near ? b.vy : 0)) * dt
      if (tool === 'glove' && b.free && mode === 'catch') want.x += lim(b.x - want.x, -2 * dt, 2 * dt)
      if (keys.x || keys.y || Math.hypot(kv.x, kv.y) > 0.01) dirty = true
    }
    want.x = lim(want.x, box[0], box[1])
    want.y = lim(want.y, box[2], box[3])
    acc = Math.min(acc + dt * rate(), 0.05)
    const n = Math.floor(acc / STEP)
    acc -= n * STEP
    if (n) {
      const sim = n * STEP
      hand.mx = (want.x - hand.x) / sim
      hand.my = (want.y - hand.y) / sim
      const q = Math.min(1, dt * 16)
      hand.vx += (hand.mx - hand.vx) * q
      hand.vy += (hand.my - hand.vy) * q
      if (Math.hypot(hand.mx, hand.my) > 1e-3) dirty = true
      // while the ball is held or resting, the hand still has to arrive
      if (!b.free) (hand.x = want.x), (hand.y = want.y)
      else {
        for (let i = 0; i < n; i++) {
          if (!b.free) break
          ball.step(STEP, tool ? hand : undefined)
        }
        hand.x = tool ? want.x : hand.x
        hand.y = tool ? want.y : hand.y
      }
    }
    if (holds === 'ball' && !b.free) (b.x = hand.x), (b.y = hand.y)
    if (mode === 'catch' && b.free) {
      // it only counts from the first time the ball is over the hand: letting go is not a hit
      if (!hand.on && (pointer || keyed) && hits && (b.y > hand.y + 0.24 || (Math.abs(b.vy) < 1.6 && b.y > hand.y - 0.15))) hand.on = true
      reach = Math.max(reach, b.y)
    } else if (mode === 'fly' && b.free) reach = Math.max(reach, reduced ? (hits > 1 ? TOP : 2.3) : b.y + (b.vy > 0 ? (b.vy * b.vy) / 19.6 : 0) * 0.5)
    if (gripping) squeeze(dt)
    // what is drawn
    const h = k.hand
    if (tool === 'glove') {
      h.x = hand.x
      h.y = hand.y
      const free = b.free && mode === 'catch'
      const a = free ? Math.atan2(b.x - hand.x, b.y - hand.y) : 0
      // a boot is held from above; a ball is waited for from wherever it comes
      const to = holds === 'boot' ? Math.PI : free && Math.hypot(b.x - hand.x, b.y - hand.y) < 2 ? lim(a, -2.4, 2.4) : 0
      h.a += (to - h.a) * Math.min(1, dt * 9)
      h.closed += ((holds ? 1 : 0) - h.closed) * Math.min(1, dt * 16)
      h.ghost = free && !hand.on
      if (Math.abs(h.closed - (holds ? 1 : 0)) > 0.01 || Math.abs(to - h.a) > 0.01) dirty = true
    } else if (tool === 'claw') (k.claw.x = hand.x), (k.claw.y = hand.y)
    Object.assign(k.ball, { x: b.x, y: b.y, vx: b.vx, vy: b.vy })
    if (holds === 'boot') (k.boot.x = hand.x), (k.boot.y = hand.y - 0.09)
    k.ball.squash *= Math.exp(-dt * 13)
    k.demo = demo && mode === 'catch' && b.free && b.y > 1.45 && Math.abs(b.vy) < 3.4 && b.y < 2.6 ? { x: b.x, y: b.y - 0.02 } : null
    if (b.free && !b.wet) {
      k.trail.push(b.x, b.y)
      if (k.trail.length > (mode === 'loose' ? 18 : 26)) k.trail.splice(0, 2)
    } else if (k.trail.length) k.trail.splice(0, 2), (dirty = true)
    k.wave *= Math.exp(-dt * 1.6)
    if (k.wave < 0.01) k.wave = 0
    for (const o of k.blobs as { x: number; y: number; r: number; vx: number; vy: number }[]) (o.x += o.vx * dt), (o.y += o.vy * dt), (o.vy -= 9 * dt)
    if (k.blobs.length) k.blobs = k.blobs.filter((o) => o.y > -0.1)
    k.t += dt
    const to = aim()
    const c = k.cam
    const f = reduced ? 1 : 1 - Math.exp(-dt * (view === 'near' && b.free ? 7 : 3.2))
    const far = Math.abs(to.s - c.s) / c.s + Math.abs(to.y - c.y) * 0.4 + Math.abs(to.x - c.x) * 0.4
    if (far > 0.002) {
      const s = c.s * (to.s / c.s) ** f
      // the point of the floor line moves so that what is in the middle stays there
      c.x = mix(c.x, to.x, f)
      c.y = mix(c.y, to.y, f)
      c.s = s
      dirty = true
    } else Object.assign(c, { x: to.x, y: to.y, s: to.s })
    place()
    paint(g, k, dpr)
    if (dirty || hold || b.free || k.blobs.length || k.wave || k.ball.squash > 0.02) wake()
  }
  let dpr = 1
  const tween = async (sec: number, f: (q: number) => void) => {
    hold++
    let q = 0
    wake()
    try {
      await tm.frames((dt) => {
        q = Math.min(1, q + dt / (reduced ? Math.min(sec, 0.25) : sec))
        f(ease(q))
        dirty = true
        return q >= 1
      })
    } finally {
      hold--
      wake()
    }
  }
  const got = <V = void>(set: (ok: (v: V) => void) => void) => new Promise<V>((ok) => set(ok))
  /** Waits on the clock of the picture, which stops while the tab is hidden. */
  const until = (f: () => boolean) => tm.frames(() => f())

  // ------------------------------------------------ who speaks
  let talk = 0
  const hushUp = () => (talk++, sayP.classList.remove('is-on'))
  const say = async (id: Say) => {
    const me = ++talk
    const [who, t] = SAY[id]
    sayP.innerHTML = `<b>${esc(WHO[who][L])}</b><span>${esc(t[L])}</span>`
    sayP.classList.add('is-on')
    const v = await voice(`018.${id}`, { through: who === 'doc' ? 'pa' : 'radio', pan: who === 'doc' ? 0.25 : -0.2 })
    if (tm.dead) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 250 : 900 + t[L].length * 42)
    if (me === talk) tm.also(tm.wait(6000).then(() => void (me === talk && hushUp())))
  }
  const aside = (id: Say) => tm.also(say(id))

  // ------------------------------------------------ parts of the work
  let wait: '' | 'drop' | 'catch' | 'door' | 'lever' | 'goo' = ''
  let letGo: (() => void) | null = null
  const zoneOn = (t: keyof typeof T | '') => {
    zone.disabled = !t
    if (t) {
      zone.setAttribute('aria-label', T[t][L])
      if (keyed) zone.focus({ preventScroll: true })
    }
  }
  const label = (t: keyof typeof T | '') => {
    tip.classList.toggle('is-on', !!t)
    if (t) tip.textContent = T[t][L]
    place()
  }
  /** The hand holds something at one metre until whoever plays opens it. */
  const release = async (tipKey: 'drop' | 'dropBoot', z: 'zDrop' | 'zBoot') => {
    box = [-Math.min(1.2, W / S0 / 2 - 0.45), Math.min(1.2, W / S0 / 2 - 0.45), 0.6 + R, 1.08 + R]
    ready = true
    wait = 'drop'
    label(tipKey)
    zoneOn(z)
    await got((ok) => (letGo = ok))
    letGo = null
    ready = false
    wait = ''
    label('')
    help.ok()
  }
  const freeBall = () => {
    holds = ''
    hits = rung = 0
    hand.on = false
    ball.put(hand.x, hand.y)
    ball.b.free = true
    ball.b.cap = 99
    note({ f: 520, to: 380, type: 'triangle', dur: 0.05, vol: 0.05 })
    wake()
  }
  const hatch = async (open: boolean) => {
    sfx('porta-metal', { vol: 0.35, rate: open ? 1 : 0.9 })
    if (open) cap(CAPS.floor)
    await tween(0.55, (q) => (ball.b.gap = k.gap = open ? q : 1 - q))
  }
  /** Goes up out of reach, comes down through the floor and is brought back by the clamp. */
  const swallow = async () => {
    const down = got((ok) => (onGoo = ok))
    tm.also(hatch(true))
    await down
    onGoo = null
    await until(() => ball.speed() < 1.6)
    await tm.wait(reduced ? 200 : 350)
    ball.b.free = false
    k.ball.show = false
  }
  const nearAgain = () => {
    view = 'near'
    reach = 2.3
    k.trail.length = 0
    if (reduced) cut()
    wake()
  }
  /** The clamp comes down with what is asked for and leaves it in the glove. */
  const serve = async (what: 'ball' | 'boot') => {
    Object.assign(want, { x: 0, y: 1 + R })
    Object.assign(hand, want)
    tool = ''
    holds = ''
    ball.b.free = false
    k.hand = { x: 0, y: 1 + R, a: 0, show: 1, ghost: false, closed: what === 'boot' ? 1 : 0, spin: 0 }
    k.claw = { x: 0, y: 4, open: 0, show: true }
    if (what === 'ball') k.ball.show = true
    else k.boot = { x: 0, y: 4, a: 0, show: true, full: 0 }
    sfx('corrente', { vol: 0.25 })
    const end = 1 + R
    await tween(1, (q) => {
      k.claw.y = mix(4, end, q) + (what === 'boot' ? 0.02 : 0)
      if (what === 'ball') ball.put(0, k.claw.y)
      else k.boot.y = k.claw.y
    })
    if (what === 'ball') holds = 'ball'
    tool = 'glove'
    sfx('trinco', { vol: 0.25 })
    tm.also((async () => {
      await tween(0.25, (q) => (k.claw.open = q))
      await tween(0.6, (q) => (k.claw.y = mix(end, 4.4, q)))
      k.claw.show = false
    })())
    wake()
  }

  // ------------------------------------------------ in the goo: the jaws only shut on what they are going along with
  let onGrip: (() => void) | null = null
  let slipped = 0
  let calmFor = 0
  const squeeze = (dt: number) => {
    const b = ball.b
    const d = Math.hypot(b.x - hand.x, b.y - hand.y)
    const v = Math.hypot(b.vx - hand.vx, b.vy - hand.vy)
    calmFor = ball.speed() < 0.5 ? calmFor + dt : 0
    const was = grip
    if (d < 0.17 && v < hand.thr) grip = Math.min(1, grip + dt / 1.7)
    else grip = Math.max(0, grip - dt * (d > 0.24 ? 2.6 : 0.8))
    if (was === 0 && grip > 0) sr.textContent = T.sHold[L]
    if (Math.floor(grip * 6) > Math.floor(was * 6)) sfx('trinco', { vol: 0.16 + grip * 0.16, rate: 0.8 + grip * 0.4 }), help.ok()
    if (was > 0.35 && grip < was && d > 0.2 && slipped++ % 3 === 0) aside('slip')
    k.claw.open = 1 - ease(grip)
    if (grip >= 1) (gripping = false), onGrip?.()
  }

  const DO: Record<Step, () => Promise<void>> = {
    async drop() {
      // the second time round, the glove must not be held back by where the clamp was allowed to go
      box = [-1, 1, 0.55, 1.15]
      mode = ''
      tool = 'glove'
      holds = 'ball'
      Object.assign(want, { x: 0, y: 1 + R })
      Object.assign(hand, want)
      k.ball.show = true
      nearAgain()
      await ctx.entered
      await tm.wait(400)
      aside('start')
      await release('drop', 'zDrop')
      mode = 'fly'
      hushUp()
      let told = false
      let most = 0
      const high = got((ok) => (onApex = (h) => {
        most = Math.max(most, h)
        if (h > 3 && !told) (told = true), aside('up')
        if (h * 2 > TOP - 0.4) ok()
      }))
      freeBall()
      tm.also(tween(0.5, (q) => (k.hand.show = 1 - q)))
      await high
      onApex = null
      sr.textContent = T.rose[L].replace('{n}', String(Math.round(most)))
      aside('floor')
      await swallow()
      nearAgain()
      await hatch(false)
      mode = ''
    },
    async catch() {
      let tries = 0
      let moved = false
      aside('ask')
      for (;;) {
        await serve('ball')
        // whoever only taps never finds out that the glove moves: after two balls lost it goes a palm down and back by itself
        if (tries > 1 && !moved) {
          aside('hit2')
          for (const to of [0.7, 1]) {
            const from = want.y
            await tween(0.7, (q) => (want.y = mix(from, to + R, q)))
          }
        }
        await release('drop', 'zDrop')
        mode = 'catch'
        zoneOn('zCatch')
        wait = 'catch'
        const w = Math.min(1.7, W / S0 / 2 - 0.2)
        box = [-w, w, 0.4, 2.35]
        // after a few tries it is enough to be going down at all; a still hand never catches it
        hand.thr = 1.9 * (tries > 4 ? 2.4 : tries > 2 ? 1.8 : tries > 0 ? 1.35 : 1) * (keyed ? 1.15 : 1)
        handHits = 0
        demo = tries > 0
        const done = got<boolean>((ok) => {
          onCaught = () => {
            const b = ball.b
            b.free = false
            holds = 'ball'
            ok(true)
          }
          onHand = () => {
            if (handHits > 1) return
            sr.textContent = T.sBack[L]
            aside(tries ? 'hit2' : 'hit')
          }
          onApex = (h) => h > 2.6 && ok(false)
        })
        freeBall()
        const won = await done
        moved ||= Math.hypot(want.x, want.y - 1 - R) > 0.1
        onCaught = onHand = onApex = null
        wait = ''
        zoneOn('')
        if (won) break
        tries++
        hand.on = false
        if (!handHits) aside('miss')
        tool = ''
        tm.also(tween(0.4, (q) => (k.hand.show = 1 - q)))
        await swallow()
        nearAgain()
        mode = ''
        await hatch(false)
      }
      mode = ''
      demo = false
      k.demo = null
      sfx('tecido', { vol: 0.5 })
      note({ f: 196, to: 185, type: 'sine', dur: 0.4, vol: 0.09 })
      nearAgain()
      await say('got')
    },
    async boot() {
      // the ball goes from the glove into the heel
      if (!k.ball.show || holds !== 'ball') (k.ball.show = true), (holds = 'ball'), Object.assign(want, { x: 0, y: 1 + R })
      tool = 'glove'
      box = [-1, 1, 0.6, 2.35]
      aside('boot')
      const [x0, y0] = [hand.x, hand.y]
      await tween(0.7, (q) => Object.assign(want, { x: mix(x0, -0.03, q), y: mix(y0, 0.61 + R, q) }))
      k.boot = { x: 0, y: 4, a: 0, show: true, full: 0 }
      k.claw = { x: 0, y: 4, open: 0, show: true }
      sfx('corrente', { vol: 0.25 })
      await tween(1.1, (q) => (k.boot.y = k.claw.y = mix(4, 1.17 + R, q)))
      sfx('trinco', { vol: 0.4 })
      holds = ''
      k.ball.show = false
      k.boot.full = 1
      const y1 = hand.y
      await tween(0.5, (q) => Object.assign(want, { x: mix(-0.03, 0, q), y: mix(y1, 1 + R, q) }))
      await tween(0.25, (q) => ((k.claw.open = q), (k.boot.y = mix(1.17 + R, 0.91 + R, q))))
      holds = 'boot'
      tm.also(tween(0.6, (q) => (k.claw.y = mix(1.17 + R, 4.4, q))).then(() => void (k.claw.show = false)))
      await say('who')
      aside('none')
      await release('dropBoot', 'zBoot')
      hushUp()
      holds = ''
      let v = 0
      const floor = 0.485
      hold++
      wake()
      await tm.frames((dt) => ((dirty = true), (v += 9.8 * dt * 0.6), (k.boot.y -= v * dt * 0.6 * 1.4), k.boot.y <= floor))
      k.boot.y = floor
      // it squats for a moment, and then it is not there any more
      note({ f: 90, to: 60, type: 'triangle', dur: 0.18, vol: 0.2 })
      await tm.wait(reduced ? 60 : 130)
      note({ f: 120, to: 900, type: 'triangle', dur: 0.5, vol: 0.14 })
      tm.also(tween(0.4, (q) => (k.hand.show = 1 - q)))
      view = 'shaft'
      if (reduced) cut()
      await tm.frames((dt) => ((dirty = true), (k.boot.y += (reduced ? 14 : 22) * dt), (k.boot.a += dt * 1.2), k.boot.y >= TOP - 0.6))
      k.boot.full = 0
      sfx('impacto', { vol: 0.4 })
      sfx('vidro-quebra', { vol: 0.25, at: 0.05 })
      cap(CAPS.crash)
      S.dents.push({ s: 't', at: 0.2, k: 1 })
      let sw = 0
      tm.also(tween(0.9, (q) => (k.dark = q)))
      v = 0
      const a0 = k.boot.a
      await tm.frames((dt) => {
        dirty = true
        sw += dt
        k.lamp = reduced ? 0.12 : Math.sin(sw * 3.2) * 0.32 * Math.exp(-sw * 0.5)
        v += 9.8 * dt * 0.62
        k.boot.x = Math.min(2.7, k.boot.x + dt * 1.6)
        k.boot.y = Math.max(0.3, k.boot.y - v * dt * 0.62)
        k.boot.a = mix(a0, Math.PI * 2, ease(sw / 2.4))
        if (k.boot.y <= 0.3 && sw > 1.6) k.boot.rest = true
        return k.boot.y <= 0.3 && sw > 2.4
      })
      k.lamp = reduced ? 0.12 : k.lamp
      hold--
      sfx('batida-porta', { vol: 0.3 })
      tm.also(tween(1.4, (() => { const l0 = k.lamp; return (q) => (k.lamp = mix(l0, 0.12, q)) })()))
      await say('back')
    },
    async loose() {
      holds = ''
      view = 'shaft'
      k.dark = 1
      k.lamp = 0.12
      k.boot = { x: 2.7, y: 0.3, a: 0, show: true, full: 0, rest: true }
      if (reduced) cut()
      k.ball.show = true
      hits = rung = 0
      ball.put(0.2, TOP - 0.3, 6.4, -7)
      ball.b.free = true
      ball.b.cap = reduced ? 29 : 31
      mode = 'loose'
      wake()
      tool = 'glove'
      hand.on = false
      // the glove is drawn larger than the shaft here, so it waits well clear of the floor
      const hy = Math.max(1.6, 70 / aim().s)
      Object.assign(want, { x: -1.2, y: hy })
      Object.assign(hand, want)
      k.hand = { x: -1.2, y: hy, a: 0, show: 1, ghost: false, closed: 0, spin: 0 }
      const [side, low] = [Math.max(0.6, 38 / aim().s), hy]
      box = [-HALF + side, HALF - side, low, 11]
      hand.r = 0.9
      hand.thr = 0
      sr.textContent = T.sGone[L]
      cap(CAPS.hits)
      zone.disabled = false
      zone.tabIndex = -1
      // whoever still puts a hand in front of it loses the glove, which has nobody's hand in it by then
      hand.on = true
      onHand = () => {
        onHand = null
        hand.on = false
        tool = ''
        const [gx, gy] = [hand.x, hand.y]
        const m = ball.b.vx > 0 ? -1 : 1
        sfx('tecido', { vol: 0.5 })
        aside('glove')
        tm.also(tween(0.9, (q) => ((k.hand.x = gx + m * q * 3.4), (k.hand.y = gy + q * 2 - q * q * 5), (k.hand.spin = reduced ? 0 : m * q * 7), (k.hand.show = 1 - q * q))))
      }
      doorB.hidden = false
      zoneOn('')
      zone.disabled = false
      wait = 'door'
      k.door = doorAt(0)
      place()
      if (keyed) doorB.focus({ preventScroll: true })
      aside('loose')
      await got((ok) => (onShut = ok))
      onShut = null
      zone.disabled = true
      zone.tabIndex = 0
      wait = ''
      doorB.hidden = true
      hand.on = false
      tool = ''
      k.hand.show = 0
      onHand = null
      sfx('porta-pesada', { vol: 0.5 })
      help.ok()
      wait = 'lever'
      leverB.hidden = false
      if (keyed) leverB.focus({ preventScroll: true })
      aside('shut')
      await got((ok) => (onLever = ok))
      onLever = null
      wait = ''
      help.ok()
      hushUp()
      sfx('alavanca', { vol: 0.5 })
      await tween(0.3, (q) => leverB.style.setProperty('--p', String(Math.max(q, pull))))
      const down = got((ok) => (onGoo = ok))
      tm.also(hatch(true))
      // the boot goes down with the floor it was standing on
      tm.also(tm.wait(260).then(async () => {
        k.boot.rest = false
        await tween(0.7, (q) => ((k.boot.y = mix(0.5, -1.4, q * q)), (k.boot.a = q * 0.5)))
        k.boot.show = false
      }))
      await down
      onGoo = null
      mode = 'goo'
      await tm.wait(500)
      leverB.hidden = true
      leverB.style.removeProperty('--p')
      pull = 0
      view = 'tank'
      if (reduced) cut()
      sfx('porta-pesada', { vol: 0.25, rate: 0.9 })
      const d0 = k.door
      await tween(1, (q) => (k.door = d0 * (1 - q)))
    },
    async goo() {
      // whoever comes in here straight from a change of language still had the first glove, with the ball tied to it
      holds = ''
      k.hand.show = 0
      mode = 'goo'
      k.dark = 1
      k.gap = ball.b.gap = 1
      k.lamp = 0.12
      k.ball.show = true
      k.boot.show = false
      if (!ball.b.wet) ball.put(0.4, -4), (view = 'tank'), cut()
      ball.b.free = true
      aside('goo')
      await until(() => ball.speed() < 0.7)
      root.classList.add('is-deep')
      const air = setInterval(breath, 4200)
      tm.also(new Promise<void>((ok) => (endAir = ok)).then(() => clearInterval(air)))
      view = 'goo'
      k.claw = { x: ball.b.x * 0.6, y: 0.5, open: 1, show: true }
      Object.assign(want, { x: ball.b.x * 0.6, y: 0.5 })
      Object.assign(hand, want)
      tool = ''
      if (reduced) cut()
      sfx('corrente', { vol: 0.3, rate: 0.8 })
      const cy0 = 0.5
      await tween(2, (q) => {
        k.claw.y = mix(cy0, ball.b.y + 0.95, q)
        k.claw.x = mix(ball.b.x * 0.6, ball.b.x - 0.25, q)
      })
      Object.assign(want, { x: k.claw.x, y: k.claw.y })
      Object.assign(hand, want, { vx: 0, vy: 0, mx: 0, my: 0 })
      const room = () => {
        const w = W / k.cam.s / 2 - 0.3
        box = [Math.max(-HALF + 0.3, k.cam.x - w), Math.min(HALF - 0.3, k.cam.x + w), Math.max(DEEP + 0.12, ball.b.y - 1), Math.min(-0.3, ball.b.y + 1.5)]
      }
      room()
      tool = 'claw'
      hand.r = 0.2
      hand.thr = 0.62
      hand.on = false
      grip = 0
      slipped = 0
      gripping = true
      wait = 'goo'
      sr.textContent = T.sSink[L]
      zoneOn('zGoo')
      let kicks = 0
      /** Coming in too fast is a hit, and hits are the one thing it is good at. */
      const watch = () => {
        const b = ball.b
        const v = Math.hypot(b.vx - hand.vx, b.vy - hand.vy)
        const near = Math.hypot(b.x - hand.x, b.y - hand.y) < 0.2
        hand.on = near && v > hand.thr && calmFor > 0.25
      }
      onHand = () => {
        grip = 0
        k.claw.open = 1
        calmFor = 0
        hand.on = false
        const b = ball.b
        const s = lim(ball.speed(), 2.6, 8)
        const q = s / Math.max(0.01, ball.speed())
        b.vx *= q
        b.vy *= q
        note({ f: 82, to: 44, type: 'triangle', dur: 0.5, vol: 0.24 })
        help.miss()
        if (kicks++ % 2 === 0) aside('kick')
        hand.thr = Math.min(1.3, hand.thr * 1.14)
      }
      onCaught = () => {}
      aside('slow')
      const shut = got((ok) => (onGrip = ok))
      let on = true
      tm.also(tm.frames(() => {
        room()
        watch()
        return !on
      }))
      await shut
      on = false
      onHand = onCaught = onGrip = null
      hand.on = false
      wait = ''
      zoneOn('')
      endAir()
      ball.b.free = false
      sfx('metal', { vol: 0.4 })
      hush({ f: 500, to: 260, q: 0.6, dur: 1.6, vol: 0.05, attack: 0.3 })
      tool = ''
      mode = ''
      view = 'tank'
      if (reduced) cut()
      const [x0, y0] = [k.claw.x, k.claw.y]
      await tween(1.8, (q) => {
        k.claw.x = mix(x0, 0, q)
        k.claw.y = mix(y0, -5, q)
        ball.put(k.claw.x, k.claw.y)
      })
      await tween(0.9, (q) => (k.box = q))
      sfx('batida-porta', { vol: 0.35, rate: 0.8 })
      root.classList.remove('is-deep')
      setNote('018.shaft', { kmh: S.kmh, dents: S.dents.slice(0, 40) } satisfies Kept)
      if (S.kmh) record('scp-018', S.kmh)
      await say('held')
    },
    async end() {
      mode = ''
      tool = ''
      holds = ''
      ball.b.free = false
      ball.put(0, -5)
      k.hand.show = 0
      k.claw = { x: 0, y: -5, open: 0, show: true }
      k.box = 1
      k.dark = 1
      k.lamp = 0.12
      view = 'all'
      if (back0 || reduced) cut()
      if (k.gap) tm.also(hatch(false))
      else ball.b.gap = 0
      wake()
      $('.bl-tag-v').textContent = S.kmh ? T.tagV[L].replace('{n}', String(S.kmh)) : ''
      await tm.wait(back0 || reduced ? 50 : 1300)
      tag.hidden = false
      if (keyed) moreB.focus({ preventScroll: true })
      if (back0) await ctx.entered, await tm.wait(500)
      aside(back0 ? 'again' : 'end')
      back0 = false
      await got((ok) => (moreB.onclick = () => ok()))
      moreB.onclick = null
      tag.hidden = true
      hushUp()
      Object.assign(S, fresh())
      k.marks = S.marks
      k.dents = S.dents
      k.box = 0
      k.claw.show = false
      k.boot.show = false
      k.hand = { x: 0, y: 1 + R, a: 0, show: 1, ghost: false, closed: 1, spin: 0 }
      hand.r = 0.21
      tm.also(tween(0.8, (q) => ((k.dark = 1 - q), (k.lamp = 0.12 * (1 - q)))))
      sfx('botao', { vol: 0.4 })
    },
  }
  const breath = () => {
    hush({ f: 700, q: 0.7, dur: 1.3, vol: 0.03, attack: 0.5 })
    hush({ f: 420, q: 0.6, dur: 1.6, vol: 0.034, attack: 0.4, at: 1.7 })
  }
  let endAir = () => {}

  // ------------------------------------------------ hands
  let keyed = false
  let pointer = false
  const keys = { x: 0, y: 0 }
  const kv = { x: 0, y: 0 }
  const off: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement | Window, n: K, f: (e: HTMLElementEventMap[K]) => void) => {
    e.addEventListener(n, f as EventListener)
    off.push(() => e.removeEventListener(n, f as EventListener))
  }
  let grab: { id: number; x: number; y: number; wx: number; wy: number } | null = null
  let byHand = 0
  const at = (e: PointerEvent): [number, number] => {
    const r = cv.getBoundingClientRect()
    return [(e.clientX - r.left - W / 2) / k.cam.s + k.cam.x, (FY - (e.clientY - r.top)) / k.cam.s + k.cam.y]
  }
  const move = (e: PointerEvent) => {
    if (!tool || zone.disabled) return
    const [x, y] = at(e)
    if (e.pointerType === 'touch') {
      if (!grab || grab.id !== e.pointerId) return
      // from where it was picked up, and never under the finger
      Object.assign(want, { x: lim(grab.wx + x - grab.x, box[0], box[1]), y: lim(grab.wy + y - grab.y, box[2], box[3]) })
    } else {
      // the first time, the glove goes to the mouse instead of jumping there
      if (!pointer) (from = { x: want.x, y: want.y, q: 0 }), (pointer = true)
      from.q = Math.min(1, from.q + 0.12)
      Object.assign(want, { x: lim(mix(from.x, x, from.q), box[0], box[1]), y: lim(mix(from.y, y, from.q), box[2], box[3]) })
    }
    keyed = false
    wake()
  }
  let from = { x: 0, y: 0, q: 1 }
  const freshHand = () => ((from = { x: want.x, y: want.y, q: 0 }), 0)
  on(zone, 'pointerdown', (e) => {
    if (e.button || zone.disabled) return
    keyed = false
    byHand = performance.now()
    zone.setPointerCapture(e.pointerId)
    const [x, y] = at(e)
    grab = { id: e.pointerId, x, y, wx: want.x, wy: want.y }
    if (e.pointerType === 'touch') pointer = true
    move(e)
  })
  on(zone, 'pointermove', move)
  const up = (e: PointerEvent) => {
    if (!grab || grab.id !== e.pointerId) return
    grab = null
    byHand = performance.now()
    if (e.pointerType === 'touch') pointer = false
    if (ready && e.type === 'pointerup') letGo?.()
  }
  on(zone, 'pointerup', up)
  on(zone, 'pointercancel', up)
  on(zone, 'click', () => {
    // Enter, the space bar or a screen reader
    if (performance.now() - byHand > 400 && ready) letGo?.()
  })

  /** The door: its lower edge in pixels, by how far it was pulled. */
  const doorAt = (q: number) => mix(150, H, q)
  let onShut: (() => void) | null = null
  let onLever: (() => void) | null = null
  let pull = 0
  let drag: { id: number; y: number; from: number; far: number } | null = null
  const settle = (to: number) => {
    const d0 = k.door
    tm.also(tween(0.35, (q) => !drag && (k.door = mix(d0, to, q))).then(() => void (to === H && !drag && ((k.door = H), onShut?.()))))
  }
  on(doorB, 'pointerdown', (e) => {
    if (e.button) return
    byHand = performance.now()
    drag = { id: e.pointerId, y: e.clientY, from: k.door, far: 0 }
    doorB.setPointerCapture(e.pointerId)
  })
  on(doorB, 'pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    k.door = lim(drag.from + e.clientY - drag.y, doorAt(0), H)
    drag.far = Math.max(drag.far, Math.abs(e.clientY - drag.y))
    if (Math.random() < 0.12) hush({ f: 260, q: 2, dur: 0.12, vol: 0.05 })
    wake()
  })
  const dropDoor = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const far = drag.far
    drag = null
    byHand = performance.now()
    // a touch pulls it too; a pull that stops early lets it roll up again
    settle(far < 8 || k.door > doorAt(0.4) ? H : doorAt(0))
  }
  on(doorB, 'pointerup', dropDoor)
  on(doorB, 'pointercancel', dropDoor)
  on(doorB, 'click', () => performance.now() - byHand > 400 && settle(H))
  let lev: { id: number; y: number; far: number } | null = null
  on(leverB, 'pointerdown', (e) => {
    if (e.button) return
    byHand = performance.now()
    lev = { id: e.pointerId, y: e.clientY, far: 0 }
    leverB.setPointerCapture(e.pointerId)
  })
  on(leverB, 'pointermove', (e) => {
    if (!lev || lev.id !== e.pointerId || !onLever) return
    lev.far = Math.max(lev.far, Math.abs(e.clientY - lev.y))
    pull = lim((e.clientY - lev.y) / 50, 0, 1)
    leverB.style.setProperty('--p', String(pull))
    if (pull >= 1) (lev = null), onLever()
  })
  const upLever = (e: PointerEvent) => {
    if (!lev || lev.id !== e.pointerId) return
    const far = lev.far
    lev = null
    byHand = performance.now()
    if (far < 8) onLever?.()
    else (pull = 0), leverB.style.setProperty('--p', '0')
  }
  on(leverB, 'pointerup', upLever)
  on(leverB, 'pointercancel', upLever)
  on(leverB, 'click', () => performance.now() - byHand > 400 && onLever?.())

  const ARROW: Record<string, ['x' | 'y', number]> = { ArrowUp: ['y', 1], ArrowDown: ['y', -1], ArrowLeft: ['x', -1], ArrowRight: ['x', 1] }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') keyed = true
    if (e.ctrlKey || e.metaKey || e.altKey || scrollY > stage.clientHeight * 0.6) return
    if (document.querySelector('dialog[open], .mn-p:not([hidden]), .gate:not([hidden])') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return
    const a = ARROW[e.key]
    if (a && tool && !zone.disabled) {
      keyed = true
      keys[a[0]] = a[1]
      e.preventDefault()
      wake()
    } else if ((a || e.key === ' ') && keyed && S.step !== 'end' && (e.target === document.body || e.target === main || e.target === zone) && !(ready && e.target === zone)) e.preventDefault() // between two turns the page stays where it is
    if (e.key === ' ' && ready && (e.target === document.body || e.target === main)) e.preventDefault(), letGo?.()
  }
  const offKey = (e: KeyboardEvent) => {
    const a = ARROW[e.key]
    if (a && keys[a[0]] === a[1]) keys[a[0]] = 0
  }
  on(window, 'keydown', onKey)
  on(window, 'keyup', offKey)
  on(window, 'blur', () => void (keys.x = keys.y = 0))

  const HINT = { drop: 'h-drop', catch: 'hit2', door: 'h-door', lever: 'h-lever', goo: 'h-goo' } as const
  const help = stuck(() => wait && aside(HINT[wait]), { after: 14, times: 9, when: () => !!wait })

  // ------------------------------------------------ where everything is
  function place() {
    // with the shaft cut open, the bar on top lies on the dark ground beside it
    root.classList.toggle('is-cut', W / 2 - (HALF + k.cam.x) * k.cam.s > W * 0.08 && root.dataset.step !== 'loose')
    if (tip.classList.contains('is-on')) tip.style.transform = `translate(${Math.round(px(hand.x) + S0 * 0.27)}px, ${Math.round(py(hand.y) - 22)}px)`
    if (!doorB.hidden) doorB.style.transform = `translateY(${Math.round(Math.min(k.door - 8, H - 76))}px)`
  }
  const fit = () => {
    W = k.W = stage.clientWidth
    H = k.H = stage.clientHeight
    FY = k.fy = H - (W < 760 ? 92 : 104)
    S0 = (FY - 132) / 2.36
    dpr = Math.min(2, devicePixelRatio || 1)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    if (S.step === 'loose' && !doorB.hidden) k.door = Math.min(k.door, H)
    if (!leverB.hidden) k.door = H
    cut()
    wake()
  }
  fit()
  const ro = new ResizeObserver(() => (stage.clientWidth !== W || stage.clientHeight !== H) && fit())
  ro.observe(stage)
  void document.fonts?.load("900 80px 'Big Shoulders Stencil'").then(() => wake(), () => {})
  // the tests measure the ball through this; it is not in the published site
  if (import.meta.env.DEV) Object.assign(stage, { bl: { k, ball, hand, want, S, make: makeBall, px, py, get wait() { return wait }, get grip() { return grip }, get idle() { return !raf } } })
  const air = loop('ventilacao', 0.06)

  // ------------------------------------------------ one step after another
  root.classList.remove('is-deep')
  doorB.hidden = leverB.hidden = tag.hidden = true
  zone.disabled = true
  const run = async () => {
    for (;;) {
      const s = S.step
      root.dataset.step = s
      freshHand()
      await DO[s]()
      S.step = s === 'end' ? 'drop' : ORDER[ORDER.indexOf(s) + 1]
    }
  }
  run().catch((e) => { if (e !== GONE) console.error(e) })

  ctx.onEnd(() => {
    // in the goo there is no ball to find again without the hit that sent it there: the shaft is where that part starts
    left = { at: performance.now(), s: S }
    endAir()
    tm.stop()
    talk++
    cancelAnimationFrame(raf)
    help.stop()
    ro.disconnect()
    air.stop()
    off.forEach((f) => f())
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '018',
    body: (L) => `<section class="bl" aria-labelledby="bl-h">
      <h1 id="bl-h" class="sr-only">SCP-018. ${esc(T.h[L])}</h1>
      <canvas class="bl-cv" aria-hidden="true"></canvas>
      <button type="button" class="bl-zone" disabled></button>
      <span class="bl-tip" aria-hidden="true"></span>
      <button type="button" class="bl-door" hidden><i aria-hidden="true"></i>${T.door[L]}</button>
      <button type="button" class="bl-lever" hidden><svg viewBox="0 0 60 84" aria-hidden="true"><rect x="22" y="6" width="16" height="72" rx="8" fill="#1a2a6c"/><g class="bl-arm"><rect x="27" y="10" width="6" height="26" fill="#c9d5ea"/><rect x="6" y="6" width="48" height="16" rx="8" fill="#f7c948" stroke="#1a2a6c" stroke-width="3"/></g></svg><span>${T.lever[L]}</span></button>
      <p class="bl-say" role="status"></p>
      <div class="bl-tag" hidden><h2>${esc(T.tagH[L]).replace('. ', '.<br>')}</h2><p>${esc(T.tag[L])}</p><p class="bl-tag-v"></p><button type="button" class="bl-more">${T.more[L]}</button></div>
      <p class="bl-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, o, noise) => {
      // a tall empty shaft: air going down it, and the pump of the tank far below
      const n = noise(), f = c.createBiquadFilter(), v = c.createGain()
      f.type = 'bandpass'
      f.frequency.value = 210
      f.Q.value = 0.5
      v.gain.value = 0.028
      n.connect(f).connect(v).connect(o)
      const h = c.createOscillator(), hv = c.createGain()
      h.frequency.value = 49
      hv.gain.value = 0.02
      h.connect(hv).connect(o)
      n.start()
      h.start()
      return { nodes: [n, h] }
    },
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
