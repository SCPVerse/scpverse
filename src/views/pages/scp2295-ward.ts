// SCP-2295: four people sleep behind the curtain, and somebody embroidered them on it. A loose thread hangs
// from whatever is wrong with each one. The bear at your feet gets up for people: the youngest first, with
// the cloth from the basket, and then with what it is made of. What it cuts from itself does not grow back.
// ?pace=6 runs the bear faster (tests).
import './scp2295.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { basket, bed, border, chocolate, curtain, drawBear, drawPatch, drawTear, edgeAt, lengthOf, OWN, paw, scarf, sheet, stitchText, stitchWidth, type Bear, type Fab, type Patch, type Pt, type Wound } from './scp2295-art'
import { COLS, drawFace, drawIll, drawPerson, LOOSE, patchesFor, PEOPLE, spotOf, who, type Ill, type Place } from './scp2295-people'
import { T } from './scp2295-text'

const PACE = Number(new URLSearchParams(location.search).get('pace')) || 1
const FULL: Fab[] = ['coal', 'red', 'yarn']
const SCARF = 6
/** The threads that can be pulled, in the order they come loose. The first one runs through two people. */
type Knot = 'heart' | 'skin' | 'head'
const KNOTS: Record<Knot, Ill[]> = { heart: ['lungs', 'heart'], skin: ['skin'], head: ['head'] }
/** Youngest first: that is how it chooses. */
const ORDER: Ill[] = ['head', 'skin', 'lungs', 'heart']
interface Kept { open: Ill[]; well: Partial<Record<Ill, Fab[]>>; tears: { p: Pt[]; seed: number }[]; basket: Fab[]; own: (Fab | null)[]; scarf: number; end?: 'sewn' | 'choc' }
const fresh = (): Kept => ({ open: [], well: {}, tears: [], basket: [...FULL], own: [...OWN], scarf: SCARF })

const rip = (k = 1) => {
  if (hasSfx('tecido')) return void sfx('tecido', { vol: 0.5 * k })
  for (let i = 0; i < 7; i++) hush({ f: 1500 + Math.random() * 1700, q: 1.4, dur: 0.05, vol: 0.13 * k, at: i * 0.033 })
}
const snip = () => {
  if (hasSfx('tesoura')) return void sfx('tesoura', { vol: 0.5 })
  hush({ f: 5200, to: 3800, q: 4, dur: 0.07, vol: 0.14 })
  note({ f: 2900, to: 2500, dur: 0.05, vol: 0.03, type: 'triangle', at: 0.06 })
}
const pat = () => { note({ f: 150, to: 92, dur: 0.12, vol: 0.14 }); hush({ f: 420, type: 'lowpass', dur: 0.09, vol: 0.12 }) }
const stitchS = (i: number) => { hush({ f: 1900 + (i % 3) * 300, q: 3, dur: 0.035, vol: 0.06 }); if (i % 4 === 0) note({ f: [392, 440, 523, 587, 659][(i / 4) % 5], dur: 0.5, vol: 0.022, type: 'triangle', attack: 0.01 }) }
const lull = (n: number[], v = 0.04) => n.forEach((k, i) => note({ f: 261.6 * 2 ** (k / 12), dur: 1.3, vol: v, at: i * 0.24, type: 'triangle', attack: 0.02 }))

function mount(ctx: PageCtx) {
  const { main, L, reduced, root } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.b-stage')
  const g = $<HTMLCanvasElement>('.b-cv').getContext('2d')!
  let dead = false
  const live = new Set<gsap.core.Tween>()
  ctx.onEnd(() => { dead = true; live.forEach((t) => t.kill()) })
  /** One movement. Never resolves once the page is gone, so whatever was going on simply stops. */
  const tw = (o: object, v: gsap.TweenVars, d: number) => new Promise<void>((done) => {
    const t = gsap.to(o, { ...v, duration: reduced ? Math.min(0.12, d) / PACE : d / PACE, onComplete: () => { live.delete(t); if (!dead) done() } })
    live.add(t)
  })
  const wait = (ms: number) => new Promise<void>((r) => ctx.later(ms / PACE, r))
  const later = (ms: number, fn: () => void) => ctx.later(ms / PACE, fn)

  // ------------------------------------------------------------- what is kept
  const kept = getNote<Kept>('2295.ala', fresh())
  const st: Kept = { ...kept, open: [...kept.open], well: { ...kept.well }, basket: [...kept.basket], own: [...kept.own] }
  let W = 0, H = 0, phone = false, dpr = 1
  const wounds: Wound[] = [] // tears in the cloth itself, which nobody needs mended
  /** How much of each ill part was pulled out, and the piece being sewn on right now. */
  const gone: Record<Ill, number> = { heart: 0, lungs: 0, skin: 0, head: 0 }
  st.open.forEach((k) => (gone[k] = 1))
  if (st.end === 'choc') gone.head = 1
  let sewing: { ill: Ill; w: Wound[]; q: Patch[]; sink: number; beat: number } | null = null
  const asleep = new Set<Ill>()
  const spots: Place[] = PEOPLE.map(() => ({ x: 0, y: 0, u: 1 }))
  const save = () => {
    st.tears = wounds.map((w) => ({ p: w.p.map(([x, y]) => [+(x / W).toFixed(4), +(y / H).toFixed(4)] as Pt), seed: w.seed }))
    setNote('2295.ala', st)
  }

  // ------------------------------------------------------------- the ward
  let ground = 0, bs = 1, kx = 0, ks = 1, sx = 0, sy = 0, home = 0, bedY = 0
  let cloth: HTMLCanvasElement
  let morning: HTMLCanvasElement | null = null // the same curtain by day, made only when the day comes
  let flatMorning: HTMLCanvasElement | null = null
  let blanket: HTMLCanvasElement
  let flatCloth: HTMLCanvasElement // with every finished patch on it
  const words = { bottom: 0 }
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1)
    const [w0, h0] = [W, H]
    W = stage.clientWidth
    H = stage.clientHeight
    phone = W < 820
    if (w0) wounds.forEach((w) => { w.p = w.p.map(([x, y]) => [(x / w0) * W, (y / h0) * H] as Pt) })
    const cv = $<HTMLCanvasElement>('.b-cv')
    cv.width = W * dpr
    cv.height = H * dpr
    bs = phone ? 0.62 : Math.min(1.12, H / 830)
    bedY = H - (phone ? 118 : 128)
    ground = bedY + (phone ? 40 : 50)
    home = phone ? W * 0.62 : W * 0.7
    kx = phone ? W * 0.86 : W * 0.7 + 190 * bs
    ks = phone ? 0.62 : 1.05 * bs
    sx = phone ? -6 : W * 0.03
    sy = H - (phone ? 42 : 52)
    // four figures side by side, above the bear
    const u = phone ? Math.min((W - 24) / 4 / (COLS + 1.4), (bedY - 116 - 350) / 53) : Math.min((W * 0.55) / 4 / (COLS + 3), (bedY - 220 * bs * 0.75 - H * 0.115) / 53)
    const step = phone ? (W - 16) / 4 : (W * 0.53) / 4
    PEOPLE.forEach((_, i) => (spots[i] = { x: (phone ? 8 : W * 0.445) + step * i + (step - COLS * u) / 2, y: phone ? 350 : H * 0.115, u }))
    cloth = hang(false)
    morning = st.end ? hang(true) : null
    const [b, bg] = sheet(W * dpr, 190 * dpr)
    bg.scale(dpr, dpr)
    bg.translate(0, -(H - 190))
    bed(bg, W, H, bedY)
    blanket = b
    flatten()
    Object.assign($('.b-words').style, { top: `${words.bottom + (phone ? 4 : 18)}px`, left: `${phone ? 18 : W * 0.045}px` })
    place()
  }
  /** The curtain with its light and its letters. */
  function hang(day: boolean): HTMLCanvasElement {
    const [c, k] = sheet(W * dpr, H * dpr)
    k.scale(dpr, dpr)
    const m = (u: number, v: number): Pt => [W * (phone ? 0.36 : 0.5) + u * W * (phone ? 0.5 : 0.36) - v * W * 0.07, H * 0.08 + v * H * 0.66 + u * H * 0.05]
    const pane = (a: number, b: number): Pt[] => [m(a, b), m(a + 0.44, b), m(a + 0.44, b + 0.44), m(a, b + 0.44)]
    k.drawImage(curtain(W, H, [pane(0, 0), pane(0.5, 0), pane(0, 0.5), pane(0.5, 0.5)], day), 0, 0)
    // the sampler
    const u = phone ? Math.min(4.1, (W - 36) / 71) : Math.min(8, W * 0.0052)
    const x = phone ? 18 : W * 0.045
    let y = phone ? 76 : H * 0.135
    stitchText(k, 'SCP-2295', x, y, u * 0.62, '#ffe9c9', '#d9b88a')
    y += u * 9.500
    s.sewn.forEach((q, i) => {
      stitchText(k, q, x, y, u, i === 1 ? (day ? '#ffd76e' : '#ff8f7d') : '#fff3de', i === 1 ? (day ? '#d99a2b' : '#c94b45') : day ? '#e8c3a6' : '#cdb596')
      y += u * 11
    })
    if (!phone) (border(k, x, y + u * 1.5, Math.round(stitchWidth(s.sewn.reduce((a, b) => (a.length > b.length ? a : b)), u) / (u * 0.62)), u * 0.62, day)), (y += u * 10.500)
    words.bottom = y
    PEOPLE.forEach((q, i) => drawPerson(k, q, spots[i]))
    // one running stitch from the heart of the first to the lungs of the second
    if (!st.well.heart && !gone.heart) running(k, 0)
    return c
  }
  const running = (k: CanvasRenderingContext2D, _: number) => {
    const [a, b] = [spotOf(spots[0], [12, 17]), spotOf(spots[1], [4, 17])]
    k.save()
    k.lineCap = 'round'
    k.strokeStyle = '#fff3de'
    k.lineWidth = Math.max(1.6, spots[0].u * 0.32)
    k.setLineDash([spots[0].u * 0.9, spots[0].u * 0.8])
    k.beginPath()
    k.moveTo(...a)
    k.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + spots[0].u * 3, ...b)
    k.stroke()
    k.restore()
  }
  /** Is this part changing right now? Then it is drawn on every frame, and not on the cloth. */
  let pulling: Ill[] = []
  const moving = (k: Ill) => pulling.includes(k) || sewing?.ill === k
  const flatten = () => {
    const all = (on: HTMLCanvasElement) => {
      const [c, k] = sheet(on.width, on.height)
      k.drawImage(on, 0, 0)
      k.scale(dpr, dpr)
      PEOPLE.forEach((q, i) => moving(q.ill) || drawIll(k, q, spots[i], gone[q.ill], st.well[q.ill]))
      return c
    }
    flatCloth = all(cloth)
    flatMorning = morning && all(morning)
    dirty = true
  }

  // ------------------------------------------------------------- words
  const sayEl = $('.b-say')
  let sayN = 0
  const say = (t: string) => { sayEl.textContent = t; sayN++ }
  const thenSay = (ms: number, t: string) => { const n = sayN; later(ms, () => n === sayN && say(t)) }

  // ------------------------------------------------------------- the bear
  const B: Bear = { x: 0, y: 0, sit: 1, tilt: 0.22, nod: 1.4, eye: 0, mouth: 0, armL: 0.3, armR: 0.3, lean: 0.05, step: 0, walk: 0, climb: 0, sag: 1, cry: 0, own: st.own, tool: '', cloth: 'coal', snip: 0 }
  let reach: Pt | null = null
  let needle: Pt | null = null
  let threadFrom: Pt | null = null
  const sky = { dawn: st.end ? 1 : 0, thread: 1 }
  let busy = false
  let awake = false
  let dirty = true
  const open = () => ORDER.filter((k) => st.open.includes(k))
  const holes = () => st.own.map((o, i) => (o ? -1 : i)).filter((i) => i >= 0)
  const slow = () => 1 + holes().length * 0.22

  const go = async (x: number, y: number) => {
    const speed = (phone ? 210 : 330) / slow()
    const leg = async (a: number, b: number, up: boolean) => {
      const d = Math.hypot(a - B.x, b - B.y)
      if (d < 3) return
      void tw(B, { walk: 1, climb: up ? 1 : 0 }, 0.16)
      await tw(B, { x: a, y: b, step: `+=${(d / (up ? 24 : 20)).toFixed(2)}`, ease: 'none' }, d / (up ? speed * 0.8 : speed))
    }
    if (B.y < ground - 4) await leg(B.x, Math.abs(y - B.y) < 90 && y < ground - 4 ? y : ground, true)
    await leg(x, B.y < ground - 4 ? B.y : ground, B.y < ground - 4)
    await leg(x, y, y < ground - 4)
    await tw(B, { walk: 0, climb: 0 }, 0.16)
  }
  const up = async () => {
    if (awake) return
    awake = true
    await tw(B, { eye: 1, nod: 0, sag: 0, tilt: 0, lean: 0 }, 0.7)
    say(s.wake)
    note({ f: 330, to: 392, dur: 0.3, vol: 0.04, type: 'triangle' })
    await tw(B, { tilt: -0.24 }, 0.3)
    await wait(1500)
    await tw(B, { tilt: 0, sit: 0, y: ground }, 0.45)
    pat()
  }
  const fromMouth = async (tool: Bear['tool']) => {
    await tw(B, { mouth: 1, armR: 2.5 }, 0.28)
    B.tool = tool
    hush({ f: 1700, to: 900, dur: 0.12, vol: 0.08 })
    await tw(B, { mouth: 0, armR: 1.2 }, 0.3)
  }
  let first = !Object.keys(st.well).length
  /** One piece of cloth: from the basket, or else from itself. Says whether there was any. */
  const cut = async (ill: Ill): Promise<Fab | null> => {
    await go(kx - 84 * bs, ground)
    const k = ill === 'heart' ? st.basket.indexOf('yarn') : st.basket.findIndex((f) => f !== 'yarn')
    if (k >= 0) {
      await fromMouth('scissors')
      B.cloth = st.basket.splice(k, 1)[0]
    } else {
      const own = st.own.findIndex((o) => o)
      await tw(B, { tilt: 0.3, nod: 1.2 }, 0.4)
      say(s.empty)
      await wait(1500)
      await tw(B, { tilt: -0.3, nod: 0 }, 0.4)
      await wait(700)
      if (own < 0) return null
      await tw(B, { nod: 2, tilt: 0.05 }, 0.5)
      await wait(700)
      await fromMouth('scissors')
      B.cloth = st.own[own]!
      st.own[own] = null
      rip(0.4)
      say(s.self[Math.min(2, own)])
    }
    for (let i = 0; i < 3; i++) {
      snip()
      await tw(B, { snip: 1 }, 0.09)
      await tw(B, { snip: 0 }, 0.11)
    }
    B.tool = 'cloth'
    save()
    await tw(B, { nod: 0, armR: 1.9 }, 0.3)
    await wait(400)
    return B.cloth
  }
  /** Where it stands to reach a point without covering it: to the left, or below when there is no room there. */
  const under = ([x, y]: Pt): Pt => (x - 96 * bs > 62 * bs ? [x - 96 * bs, Math.min(ground, y + 186 * bs)] : [62 * bs, Math.min(ground, y + 268 * bs)])
  /** It goes up to them, puts the cloth where it hurts, and sews. */
  const sew = async (w: Wound, q: Patch, hook: boolean) => {
    const k = q.k ?? 1
    await go(...under(q.mid))
    await tw(B, { armR: 2.7 }, 0.15)
    B.tool = ''
    if (!hook) {
      pat()
      await tw(w, { put: 1 }, 0.35)
    } else w.put = 1
    await fromMouth(hook ? 'hook' : 'needle')
    threadFrom = edgeAt(q, 0)
    const p = { t: 0 }
    let n = -1
    const N = q.edge.length
    await tw(p, { t: 1, ease: 'none', onUpdate: () => {
      const i = Math.floor(p.t * N)
      const e = edgeAt(q, p.t)
      const f = (p.t * N) % 1
      // in and out: the paw dips at every stitch
      needle = [e[0] + Math.cos(p.t * 6.28) * 2, e[1] - Math.sin(f * Math.PI) * 13 * k]
      reach = needle
      w.sewn = Math.min(0.999, p.t)
      if (i !== n) (n = i), (threadFrom = e), i % 2 || stitchS(i)
      const [tx, ty] = under(e)
      B.x += (tx - B.x) * 0.14
      B.y += (ty - B.y) * 0.14
      B.climb += ((B.y < ground - 6 ? 0.25 : 0) - B.climb) * 0.2
      B.step += 0.09
    } }, (1.1 + N * 0.075) * slow())
    w.sewn = 1
    needle = threadFrom = reach = null
    B.tool = ''
    save()
  }
  const mend = async (ill: Ill) => {
    const i = who(ill)
    asleep.add(ill)
    const qs = patchesFor(ill, spots[i])
    const both = st.open.includes('lungs') && st.open.includes('heart')
    if (both) {
      // two at once: it looks at one, then at the other
      await tw(B, { tilt: -0.3 }, 0.4)
      await wait(700)
      await tw(B, { tilt: 0.1 }, 0.4)
      say(s.younger)
      await wait(2600)
    } else say(s.sleeps[ill as 'heart' | 'skin'])
    if (first) (first = false), thenSay(3200, s.tools)
    await wait(both ? 200 : 1800)
    const made: Fab[] = []
    sewing = { ill, w: [], q: [], sink: 0, beat: 0 }
    flatten()
    for (let n = 0; n < qs.length; n++) {
      let f = await cut(ill)
      while (!f) {
        await hold(qs[n])
        f = await cut(ill)
      }
      if (ill === 'heart') say(s.crochet)
      const w: Wound = { p: [], fab: f, seed: 3 + n, open: 0, sewn: 0, put: 0 }
      sewing.w.push(w)
      sewing.q.push(qs[n])
      made.push(f)
      await sew(w, qs[n], ill === 'heart')
      if (ill === 'skin' && !n) say(s.layer)
    }
    if (ill === 'heart') {
      say(s.beat)
      for (let k = 0; k < 4; k++) {
        note({ f: 62, to: 44, dur: 0.16, vol: 0.2 })
        await tw(sewing, { beat: 1 }, 0.12)
        await tw(sewing, { beat: 0 }, 0.3)
        await wait(k % 2 ? 420 : 60)
      }
    }
    // the copy goes in, and is what they have from now on
    st.well[ill] = made
    st.open = st.open.filter((q) => q !== ill)
    await tw(sewing, { sink: 1, ease: 'sine.inOut' }, 1.1)
    sewing = null
    flatten()
    save()
    for (let k = 0; k < 2; k++) {
      pat()
      await tw(B, { armR: 2.6 }, 0.1)
      await tw(B, { armR: 2.1 }, 0.12)
    }
    await tw(B, { armR: 0.3, tilt: -0.12 }, 0.2)
    // down again, so that the one it mended can be seen
    await go(home, ground)
    say(s.done[ill as 'heart' | 'lungs' | 'skin'])
    lull([0, 4, 7])
    await wait(2400)
    if (holes().length) say(s.after)
  }
  /** Nothing to sew with at all: it covers the place with its own body until there is cloth. */
  const hold = async (q: Patch) => {
    await go(q.mid[0], Math.min(ground, q.mid[1] + 84 * bs))
    say(s.thin)
    await tw(B, { armL: 1.8, armR: 1.8, tilt: 0.1 }, 0.4)
    thenSay(5200, s.hint.own)
    while (!st.basket.some((f) => f !== 'yarn')) await wait(400)
    await tw(B, { armL: 0.3, armR: 0.3, tilt: 0 }, 0.3)
  }
  const selfMend = async () => {
    const i = holes()[0]
    await go(kx - 84 * bs, ground)
    const k = st.basket.indexOf('scarf')
    B.cloth = st.basket.splice(k, 1)[0]
    B.tool = 'cloth'
    say(s.hug)
    await tw(B, { armR: 2.3, armL: 2, tilt: 0.24, eye: 0.42 }, 0.5)
    lull([7, 4, 0, 4], 0.03)
    await wait(1700)
    B.tool = ''
    await tw(B, { armL: 0.3, tilt: 0, eye: 1, sit: 1 }, 0.4)
    st.own[i] = B.cloth
    await fromMouth('needle')
    for (let n = 0; n < 9; n++) {
      stitchS(n)
      reach = [B.x + (i === 0 ? -8 : i === 1 ? -34 : -46) * bs + (n % 3) * 6, B.y - (i === 0 ? 40 : i === 1 ? 24 : 78) * bs + Math.floor(n / 3) * 9]
      await wait(130)
    }
    reach = null
    B.tool = ''
    save()
    pat()
    say(s.whole)
    await tw(B, { armR: 0.3, sit: 0 }, 0.35)
    await wait(500)
  }
  /** What the file says it does when it cannot mend somebody. */
  const grieve = async () => {
    needle = threadFrom = reach = null
    const h = spots[who('head')]
    await go(Math.min(W - 70 * bs, h.x + (COLS / 2) * h.u), ground)
    await tw(B, { tilt: -0.26, armR: 2.4 }, 0.4)
    say(s.many)
    await wait(1800)
    // close to a minute of looking for something that is not there
    for (let k = 0; k < 2; k++) {
      await go(kx - 84 * bs, ground)
      for (let i = 0; i < 4; i++) {
        hush({ f: 700 + i * 160, q: 1, dur: 0.08, vol: 0.07 })
        await tw(B, { tilt: i % 2 ? -0.26 : 0.26, armL: i % 2 ? 1.6 : 0.6, armR: i % 2 ? 0.6 : 1.6 }, 0.22)
      }
      await tw(B, { armL: 0.3, armR: 0.3, tilt: 0 }, 0.3)
      if (!k) await go(Math.min(W - 60 * bs, kx - 10 * bs), ground), await tw(B, { nod: 1.6 }, 0.4), await wait(500), await tw(B, { nod: 0 }, 0.3)
    }
    await go(phone ? W * 0.44 : W * 0.4, ground)
    await fromMouth('choc')
    await tw(B, { armR: 1.5, tilt: 0.12 }, 0.3)
    say(s.choc)
    lull([0, 3, 7], 0.035)
    btn('.b-take', true)
    offered = true
    place()
  }
  let offered = false
  /** Beside the right leg of the one it could not mend. */
  const beside = (): Pt => { const h = spots[who('head')]; return [Math.max(60 * bs, h.x + 6 * h.u - 34 * bs), Math.min(ground, h.y + 43 * h.u + (phone ? 26 : 40) * bs)] }
  let bar: { x: number; y: number; k: number } | null = null
  const accept = async () => {
    if (!offered) return
    offered = false
    btn('.b-take', false)
    B.tool = ''
    bar = { x: B.x + 60 * bs, y: B.y - 110 * bs, k: 1 }
    crisp()
    const h = spots[who('head')]
    say(s.took)
    await tw(bar, { x: h.x + 14.5 * h.u, y: h.y + 27 * h.u, k: phone ? 0.55 : 0.8, ease: 'power2.inOut' }, 1)
    await tw(B, { armR: 0.4 }, 0.3)
    await go(...beside())
    await tw(B, { sit: 1, armL: 1.3, armR: 1.5, tilt: 0.34, eye: 0.3, cry: 1, lean: 0.1 }, 0.8)
    lull([0, 7, 3, 0, -5], 0.03)
    await wait(3400)
    st.end = 'choc'
    save()
    await dawn()
  }
  const crisp = () => { for (let i = 0; i < 5; i++) hush({ f: 3800 + i * 300, q: 3, dur: 0.04, vol: 0.1, at: i * 0.05 }) }

  let looping = false
  const work = async () => {
    if (looping || st.end) return
    looping = true
    busy = true
    await up()
    for (;;) {
      const k = open()[0]
      if (k === 'head') return void (await grieve())
      if (k) await mend(k)
      else if (holes().length && st.basket.includes('scarf')) await selfMend()
      else if (st.well.skin && !holes().length) {
        st.end = 'sewn'
        save()
        await wait(1200)
        return void (await dawn())
      } else break
    }
    await go(home, ground)
    pat()
    await tw(B, { sit: 1, y: ground }, 0.35)
    looping = busy = false
    // cloth may have been left while it was walking back
    if (open().length || (holes().length && st.basket.includes('scarf'))) return void work()
    regrow()
  }

  // ------------------------------------------------------------- morning
  const dawn = async () => {
    morning ??= hang(true)
    flatten()
    root.classList.add('is-dawn')
    if (st.end === 'sewn') {
      await go(phone ? W * 0.6 : W * 0.58, ground + 6)
      await tw(B, { sit: 1, armL: 0.5, armR: 0.5, tilt: 0.14 }, 0.5)
    }
    lull([0, 4, 7, 12, 11, 7], 0.045)
    await tw(sky, { dawn: 1, ease: 'sine.inOut' }, 3.2)
    showEnd(true)
  }
  const showEnd = (focus: boolean) => {
    root.classList.add('is-dawn')
    const n = st.own.filter((o) => o === 'scarf').length
    const well = Object.values(st.well)
    const e = $('.b-end')
    e.querySelector('.b-e1')!.textContent = st.end === 'choc' ? s.endM : n ? s.endOf(n) : s.endS
    e.querySelector('.b-e2')!.textContent = [well.length ? s.endC(well.length) : '', st.end === 'sewn' ? s.end18 : ''].join(' ').trim()
    // the one who is 18 is still there for another night; after that night there is only a new ward
    $('.b-night').hidden = st.end === 'choc'
    e.hidden = false
    say(s.end)
    setNote('rec.scp-2295.best', Math.max(getNote('rec.scp-2295.best', 0), well.flat().length))
    if (focus) focusEnd($('.b-words'))
    busy = looping = false
    place()
  }
  const again = async (clean: boolean) => {
    if ($('.b-end').contains(document.activeElement)) stage.focus({ preventScroll: true })
    $('.b-end').hidden = true
    wounds.length = 0
    if (clean) {
      rip(0.3)
      st.well = {}
      st.open = []
      st.basket = [...FULL]
      st.scarf = SCARF
      for (const k of ORDER) gone[k] = 0
      pulled.clear()
    }
    asleep.clear()
    bar = null
    first = clean
    st.end = undefined
    // the cloth it lost does not grow back in a night: what is missing stays missing, and what it has of yours it keeps
    save()
    root.classList.remove('is-dawn')
    say(clean ? s.start : s.hint.head)
    await tw(sky, { dawn: 0 }, 1.6)
    awake = false
    morning = flatMorning = null
    cloth = hang(false)
    flatten()
    B.cry = 0
    await go(home, ground)
    await tw(B, { sit: 1, eye: 0, tilt: 0.22, nod: 1.4, sag: 1, armL: 0.3, armR: 0.3, lean: 0.05 }, 0.6)
    regrow()
    if (document.activeElement === stage || document.activeElement === document.body) main.querySelector<HTMLElement>('.b-pull:not([hidden])')?.focus({ preventScroll: true })
  }

  // ------------------------------------------------------------- tearing
  const pulled = new Set<Knot>((Object.keys(KNOTS) as Knot[]).filter((k) => KNOTS[k].some((i) => st.open.includes(i) || st.well[i]) || (k === 'head' && st.end === 'choc')))
  /** Threads that hang loose now. The first one comes alone; the other two after it. */
  const threads = (): Knot[] => (st.end || offered ? [] : !pulled.has('heart') ? (busy ? [] : ['heart']) : busy ? [] : (['skin', 'head'] as Knot[]).filter((k) => !pulled.has(k)))
  const rootOf = (k: Knot): Pt => spotOf(spots[k === 'heart' ? 0 : who(k)], LOOSE[k])
  const need = () => (phone ? 105 : 210)
  /** The thread under the hand, and how far it had come when it was taken. */
  let knot: Knot | null = null
  let g0 = 0
  const amount = (k: Knot) => (k === 'heart' ? (gone.heart + gone.lungs) / 2 : gone[k])
  const draw = (k: Knot, v: number) => {
    const old = amount(k)
    if (k === 'heart') (gone.heart = Math.min(1, v * 2)), (gone.lungs = Math.max(0, v * 2 - 1))
    else gone[k] = v
    if (Math.floor(v * 24) !== Math.floor(old * 24)) stitchS(Math.floor(v * 24)), hush({ f: 2400, q: 2, dur: 0.05, vol: 0.05 })
    dirty = true
  }
  const loosen = (k: Knot) => { pulling = [...KNOTS[k]]; flatten() }
  const finishPull = (k: Knot) => {
    knot = null
    pulled.add(k)
    st.open.push(...KNOTS[k])
    for (const i of KNOTS[k]) gone[i] = 1
    pulling = []
    if (k === 'heart') cloth = hang(false)
    flatten()
    save()
    rip(0.5)
    cap({ en: 'a thread runs out', 'pt-BR': 'um fio corre' })
    say(s.found[k])
    st7.ok()
    busy = true
    place()
    later(2600, () => void work())
  }
  const autoPull = async (k: Knot) => {
    if (knot || busy || !threads().includes(k)) return
    loosen(k)
    knot = k
    const o = { v: amount(k) }
    at = [rootOf(k)[0] + (phone ? 50 : 90), rootOf(k)[1] + (phone ? 70 : 120)]
    await tw(o, { v: 1, ease: 'none', onUpdate: () => draw(k, o.v) }, 1.4 * (1 - o.v) + 0.1)
    finishPull(k)
  }
  const nextHint = () => (!pulled.has('heart') ? s.hint.first : !pulled.has('skin') ? s.hint.next : s.hint.head)
  const regrow = () => {
    sky.thread = 0
    void tw(sky, { thread: 1 }, 0.8)
    place()
    if (pulled.has('heart') && !st.end && !looping) thenSay(6000, holes().length ? s.hint.own : nextHint())
  }
  let cur: Wound | null = null
  let from: Pt | null = null
  let at: Pt = [0, 0]
  const MOST = 3
  const maxLen = () => (phone ? 110 : 190)
  const begin = (p: Pt[]) => {
    cur = { p, seed: 1 + Math.floor(Math.random() * 9999), open: 0.35, sewn: 0, put: 0 }
    wounds.push(cur)
    rip()
    cap({ en: 'cloth tears', 'pt-BR': 'pano rasga' })
  }
  const finishTear = () => {
    const w = cur!
    cur = null
    void tw(w, { open: 1, ease: 'elastic.out(1, 0.5)' }, 0.9)
    save()
    say(s.tore)
    if (!looping && !st.end && !reduced) void tw(B, { tilt: awake ? -0.2 : 0.3 }, 0.3).then(() => wait(500)).then(() => looping ? undefined : tw(B, { tilt: awake ? 0 : 0.22 }, 0.4))
  }

  // ------------------------------------------------------------- your scarf
  let piece: { x: number; y: number } | null = null
  const tip = (): Pt => [sx + (60 + st.scarf * 46 + 12) * ks, sy]
  const canGive = () => st.scarf > 1 && !st.end && !offered
  const giveAt = async (x: number, y: number) => {
    if (!canGive()) return
    st.scarf--
    piece = { x, y }
    rip(0.35)
    await tw(piece, { x: kx, y: ground - 60 * ks, ease: 'power2.inOut' }, 0.6)
    piece = null
    st.basket.push('scarf')
    pat()
    save()
    if (!st.end) say(s.gave)
    if (holes().length) void work()
    place()
  }

  // ------------------------------------------------------------- hands on it
  const btn = (q: string, on: boolean) => {
    const b = $(q)
    // what goes away under the focus leaves it on the ward, one Tab from whatever hangs loose next
    if (!on && b === document.activeElement) stage.focus({ preventScroll: true })
    b.hidden = !on
  }
  function place() {
    const put = (q: string, x: number, y: number, w: number, h: number) => Object.assign($(q).style, { left: `${x - w / 2}px`, top: `${y - h / 2}px`, width: `${w}px`, height: `${h}px` })
    for (const k of Object.keys(KNOTS) as Knot[]) {
      const [x, y] = rootOf(k)
      put(`.b-pull[data-k=${k}]`, x + 4, y + 26, phone ? 64 : 76, 88)
      btn(`.b-pull[data-k=${k}]`, threads().includes(k))
    }
    put('.b-give', Math.max(80, (sx + tip()[0]) / 2), sy, Math.max(90, tip()[0] - sx + 30), 90 * ks + 14)
    put('.b-card', kx + 4, ground - 80 * ks, 96 * ks + 20, 70 * ks + 20)
    put('.b-bear', home, ground - 100 * bs, 130 * bs, 200 * bs)
    put('.b-take', B.x + 60 * bs, B.y - 130 * bs, 110, 130)
    btn('.b-give', canGive())
    btn('.b-bear', !awake && !st.end)
  }
  const pos = (e: PointerEvent): Pt => { const q = stage.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top] }
  const onScarf = ([x, y]: Pt) => x < tip()[0] + 24 && Math.abs(y - sy) < 52 * ks + 8 && x > sx - 30
  let mode: '' | 'cloth' | 'scarf' | 'thread' = ''
  stage.addEventListener('pointerdown', (e) => {
    const hit = (e.target as HTMLElement).closest('a, button')
    if (e.button || (hit && !hit.matches('.b-pull, .b-give'))) return
    const p = pos(e)
    at = from = p
    if (onScarf(p) && canGive()) mode = 'scarf'
    else if (hit?.matches('.b-pull') && !busy && !knot) {
      mode = 'thread'
      knot = (hit as HTMLElement).dataset.k as Knot
      g0 = amount(knot)
      loosen(knot)
      hush({ f: 900, dur: 0.06, vol: 0.06 })
    } else if (p[1] < bedY - 6 && !st.end && !offered) {
      mode = 'cloth'
      hush({ f: 900, dur: 0.06, vol: 0.06 })
    } else return
    try { stage.setPointerCapture(e.pointerId) } catch { /* gone */ }
    e.preventDefault()
  })
  stage.addEventListener('pointermove', (e) => {
    if (!mode) return
    const p = pos(e)
    at = p
    dirty = true
    if (mode === 'scarf') {
      if (Math.hypot(p[0] - from![0], p[1] - from![1]) > 30) piece = { x: p[0], y: p[1] }
      return
    }
    if (mode === 'thread') {
      const v = Math.min(1, g0 + Math.max(0, Math.hypot(p[0] - from![0], p[1] - from![1]) - 6) / need())
      if (v > amount(knot!)) draw(knot!, v)
      if (v >= 1) {
        const k = knot!
        mode = ''
          finishPull(k)
      }
      return
    }
    p[1] = Math.min(p[1], bedY - 14)
    const d = Math.hypot(p[0] - from![0], p[1] - from![1])
    if (!cur) {
      if (d > 34 && wounds.length < MOST) begin([from!, p])
      return
    }
    const last = cur.p.at(-1)!
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 11 && lengthOf(cur.p) < maxLen()) {
      cur.p.push(p)
      cur.open = Math.min(0.85, cur.open + 0.05)
      if (cur.p.length % 3 === 0) rip(0.7)
    }
  })
  const release = () => {
    if (!mode) return
    const m = mode
    mode = ''
    if (m === 'thread') {
      const k = knot!
      knot = null
      pulling = []
      flatten()
      // a touch without a pull, or most of the way out: it runs by itself
      if (amount(k) <= g0 + 0.02 || amount(k) > 0.6) void autoPull(k)
      return
    }
    if (m === 'scarf') {
      const p = piece
      if (p) void giveAt(p.x, p.y)
      else void giveAt(...tip())
    } else if (cur) finishTear()
    else if (!busy) say(s.snag), hush({ f: 1400, dur: 0.05, vol: 0.08 })
  }
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', () => { if (cur) finishTear(); if (mode === 'thread') (knot = null), (pulling = []), flatten(); mode = ''; piece = null })
  main.querySelectorAll<HTMLElement>('.b-pull').forEach((b) => b.addEventListener('click', (e) => { if (!e.detail) void autoPull(b.dataset.k as Knot) }))
  $('.b-give').addEventListener('click', (e) => { if (!e.detail) void giveAt(...tip()) })
  $('.b-card').addEventListener('click', () => { crisp(); say(s.card) })
  $('.b-bear').addEventListener('click', () => { pat(); say(s.limp); if (!reduced) void tw(B, { lean: 0.12 }, 0.12).then(() => tw(B, { lean: 0.05 }, 0.5)) })
  $('.b-take').addEventListener('click', () => void accept())
  $('.b-night').addEventListener('click', () => void again(false))
  $('.b-clean').addEventListener('click', () => void again(true))
  const st7 = stuck((n) => {
    say(holes().length ? s.hint.own : nextHint())
    void tw(sky, { thread: 1.7 }, 0.3).then(() => tw(sky, { thread: 1 }, 0.8))
    if (n < 0) return
  }, { after: 14, times: 4, when: () => !busy && !st.end })
  ctx.onEnd(() => st7.stop())

  // ------------------------------------------------------------- drawing
  let raf = 0
  let seen = true
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting })
  io.observe(stage)
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!seen || document.hidden) return
    if (reduced && !dirty && !busy && !live.size && !mode) return
    dirty = false
    paint(now)
  }
  const paint = (now: number) => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    if (sky.dawn < 1 || !flatMorning) g.drawImage(flatCloth, 0, 0)
    if (sky.dawn > 0 && flatMorning) {
      g.globalAlpha = sky.dawn
      g.drawImage(flatMorning, 0, 0)
      g.globalAlpha = 1
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    // the air moves the curtain a little
    if (!reduced) {
      const x = ((now / 26) % (W * 1.8)) - W * 0.4
      const f = g.createLinearGradient(x - W * 0.2, 0, x + W * 0.2, 0)
      f.addColorStop(0, 'rgb(210 222 255 / 0)')
      f.addColorStop(0.5, 'rgb(210 222 255 / 0.075)')
      f.addColorStop(1, 'rgb(210 222 255 / 0)')
      g.fillStyle = f
      g.fillRect(0, 0, W, H)
    }
    for (const w of wounds) {
      if (w.sewn >= 1) continue
      drawTear(g, w, now, reduced)
    }
    // whoever is changing right now
    PEOPLE.forEach((q, i) => {
      if (moving(q.ill)) drawIll(g, q, spots[i], gone[q.ill], undefined, sewing?.ill === q.ill ? 1 - sewing.sink : 1)
      const well = !!st.well[q.ill] || (q.ill === 'head' && st.end !== undefined && !gone.head)
      drawFace(g, spots[i], sky.dawn > 0.5 && !(q.ill === 'head' && st.end === 'choc') ? 'well' : asleep.has(q.ill) || well ? 'asleep' : 'awake')
    })
    if (sewing) {
      const { ill, w, q, sink, beat } = sewing
      const p = PEOPLE[who(ill)]
      if (sink > 0) drawIll(g, p, spots[who(ill)], 1, st.well[ill], sink)
      w.forEach((a, i) => {
        const o = q[i]
        g.save()
        g.globalAlpha = 1 - sink
        const z = 1 + beat * 0.14 - sink * 0.12
        g.translate(...o.mid)
        g.scale(z, z)
        g.translate(-o.mid[0], -o.mid[1])
        if (ill === 'heart') {
          // crochet grows from below, row by row
          g.beginPath()
          g.rect(o.mid[0] - o.w, o.mid[1] + o.h * 0.62 - o.h * 1.24 * a.sewn, o.w * 2, o.h * 1.24)
          g.clip()
        }
        if (a.put > 0) drawPatch(g, a, o)
        g.restore()
      })
    }
    if (mode === 'cloth' && !cur && from) {
      // it stretches before it goes
      g.strokeStyle = 'rgb(224 234 255 / 0.4)'
      g.lineWidth = 2.5
      for (let i = -2; i <= 2; i++) {
        const a = Math.atan2(at[1] - from[1], at[0] - from[0]) + Math.PI / 2
        g.beginPath()
        g.moveTo(from[0] + Math.cos(a) * i * 15, from[1] + Math.sin(a) * i * 15)
        g.quadraticCurveTo((from[0] + at[0]) / 2 + Math.cos(a) * i * 5, (from[1] + at[1]) / 2 + Math.sin(a) * i * 5, ...at)
        g.stroke()
      }
    }
    // the loose threads
    for (const k of new Set([...threads(), ...(knot ? [knot] : [])])) {
      const f = Math.min(1, sky.thread)
      const big = Math.max(0, sky.thread - 1)
      const [x, y] = rootOf(k)
      const w = reduced ? 0 : Math.sin(now / 640) * 5 + Math.sin(now / 240) * 1.5
      const held = knot === k
      const more = amount(k) * (phone ? 34 : 60)
      g.lineCap = 'round'
      for (const [c, l, o] of [['rgb(16 18 66 / 0.5)', 4, 2], ['#fff3de', 2.8 + big * 2, 0]] as const) {
        g.strokeStyle = c
        g.lineWidth = l
        g.beginPath()
        g.moveTo(x + o, y + o)
        if (held) g.quadraticCurveTo((x + at[0]) / 2 + o, (y + at[1]) / 2 + 14 + o, at[0] + o, at[1] + o)
        else g.bezierCurveTo(x + 15 + o, y + 6 * f + o, x - 12 + w + o, y + 30 * f + o, x + 9 + w * 1.6 + o, y + (56 + more) * f + o)
        g.stroke()
      }
      g.fillStyle = 'rgb(13 15 54 / 0.8)'
      g.beginPath()
      g.arc(x, y, 3.4, 0, 7)
      g.fill()
    }
    // everything at the foot of the bed
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(blanket, 0, (H - 190) * dpr)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    // the card
    g.save()
    g.translate(kx + 44 * ks, ground - 66 * ks)
    g.rotate(0.16)
    g.scale(ks, ks)
    g.shadowColor = 'rgb(8 8 46 / 0.5)'
    g.shadowBlur = 10
    g.fillStyle = '#d6263c'
    g.fillRect(-22, -38, 46, 62)
    g.shadowColor = 'transparent'
    g.fillStyle = '#ffd9a0'
    g.fill(new Path2D('M1-8C-15-20-10-34-2-31Q1-30 1-26 1-30 4-31C12-34 17-20 1-8z'))
    g.restore()
    basket(g, kx, ground + 4, ks, st.basket)
    scarf(g, sx, sy, ks, st.scarf, now, mode === 'scarf' && from ? Math.max(0, Math.min(60, at[0] - from[0])) : 0, reduced)
    if (needle && threadFrom) {
      g.strokeStyle = '#fffdf4'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(...threadFrom)
      g.quadraticCurveTo((threadFrom[0] + needle[0]) / 2, Math.max(threadFrom[1], needle[1]) + 22, ...needle)
      g.stroke()
    }
    drawBear(g, B, bs, 1 - sky.dawn, reach, now, reduced)
    if (needle) {
      // the tail of the thread, from the needle down past its elbow
      const [px, py] = [B.x + paw.r[0] * bs, B.y + paw.r[1] * bs]
      g.strokeStyle = '#fffdf4'
      g.lineWidth = 1.8
      g.beginPath()
      g.moveTo(px, py)
      g.bezierCurveTo(px + 34, py + 26, px + 6, py + 60, px + 22, py + 92)
      g.stroke()
    }
    if (bar || st.end === 'choc') {
      const h = spots[who('head')]
      const b = bar ?? { x: h.x + 14.5 * h.u, y: h.y + 27 * h.u, k: phone ? 0.55 : 0.8 }
      g.save()
      g.translate(b.x, b.y)
      g.rotate(0.12)
      g.scale(b.k * bs, b.k * bs)
      chocolate(g)
      g.restore()
    }
    if (piece) {
      g.save()
      g.translate(piece.x, piece.y)
      g.rotate(0.12)
      g.scale(ks * 1.2, ks * 1.2)
      scarf(g, -14, 0, 0.8, 0, now, 0, reduced)
      g.restore()
    }
    if (sky.dawn > 0) {
      // the sun gets as far as the bed
      g.save()
      g.globalCompositeOperation = 'soft-light'
      g.globalAlpha = sky.dawn
      const f = g.createLinearGradient(0, bedY - 40, 0, H)
      f.addColorStop(0, 'rgb(255 214 150 / 0)')
      f.addColorStop(0.3, 'rgb(255 214 150 / 1)')
      f.addColorStop(1, 'rgb(255 176 140 / 1)')
      g.fillStyle = f
      g.fillRect(0, bedY - 40, W, H - bedY + 40)
      g.restore()
    }
  }

  // ------------------------------------------------------------- begin
  W = stage.clientWidth
  H = stage.clientHeight
  st.tears.forEach((w) => wounds.push({ p: w.p.map(([x, y]) => [x * W, y * H] as Pt), seed: w.seed, open: 1, sewn: 0, put: 0 }))
  size()
  B.x = home
  B.y = ground
  const ro = new ResizeObserver(() => {
    if (stage.clientWidth === W && stage.clientHeight === H) return
    size()
    if (!busy) (B.x = home), (B.y = ground)
    regrow()
    paint(performance.now())
  })
  ro.observe(stage)
  ctx.onEnd(() => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() })
  regrow()
  raf = requestAnimationFrame(frame)
  if (st.end) {
    awake = true
    Object.assign(B, { eye: 1, nod: 0, sag: 0, tilt: 0.14, lean: 0, x: phone ? W * 0.6 : W * 0.58 }, st.end === 'choc' ? { x: beside()[0], y: beside()[1], tilt: 0.34, armL: 1.3, armR: 1.5, eye: 0.6 } : {})
    showEnd(false)
  } else {
    say(s.start)
    if (open().length || (holes().length && st.basket.includes('scarf'))) later(1200, () => void work())
    else if (pulled.size) Object.assign(B, { eye: 1, nod: 0, sag: 0, tilt: 0, lean: 0 }), (awake = true)
  }
  place()
}

const HERE = [
  { en: 'Pull the loose thread on one of the people embroidered on the curtain, and see who gets up to help.', 'pt-BR': 'Puxe o fio solto de uma das pessoas bordadas na cortina e veja quem se levanta para ajudar.' },
  { en: 'Drag a piece of your scarf to the basket to leave cloth for the bear.', 'pt-BR': 'Arraste um pedaço do seu cachecol até a cesta para deixar pano para o urso.' },
  { en: 'By keyboard: Tab goes to the loose threads, the scarf, the card and the bear. Enter uses them.', 'pt-BR': 'No teclado: Tab passa pelos fios soltos, pelo cachecol, pelo cartão e pelo urso. Enter usa.' },
]
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '2295',
    body: (L) => {
      const s = T[L]
      return `<section class="b-stage" tabindex="-1" aria-labelledby="b-h"><canvas class="b-cv" aria-hidden="true"></canvas>
        <h1 id="b-h" class="sr-only">SCP-2295. ${s.title}</h1>
        <p class="sr-only">${s.people}</p>
        ${(['heart', 'skin', 'head'] as const).map((k) => `<button type="button" class="b-hot b-pull" data-k="${k}" aria-label="${s.pull[k]}" hidden></button>`).join('')}
        <button type="button" class="b-hot b-give" aria-label="${s.give}"></button>
        <button type="button" class="b-hot b-bear" aria-label="${s.bear}"></button>
        <button type="button" class="b-hot b-card" aria-label="${s.read}"></button>
        <button type="button" class="b-hot b-take" aria-label="${s.take}" hidden></button>
        <div class="b-words"><p class="b-say" role="status"></p>
          <div class="b-end" hidden><p class="b-e1"></p><p class="b-e2"></p><p class="b-ways"><button type="button" class="b-night">${s.night}</button><button type="button" class="b-clean">${s.clean}</button></p></div></div>
      </section>`
    },
    mount,
    scene: (c, out, noise) => {
      // a sleeping ward: the building breathes, and a music box far away forgets its tune
      const n = noise()
      const f = c.createBiquadFilter()
      const v = c.createGain()
      const o = c.createOscillator()
      const d = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 340
      v.gain.value = 0.035
      o.frequency.value = 0.12
      d.gain.value = 0.018
      o.connect(d).connect(v.gain)
      n.connect(f).connect(v).connect(out)
      n.start()
      o.start()
      const tune = [0, 7, 4, 9, 7, -1, 4, 5, 2, -1, -1, 0]
      let i = 0
      const t = window.setInterval(() => {
        const k = tune[i++ % tune.length]
        if (k >= 0 && Math.random() > 0.25) note({ f: 523.25 * 2 ** (k / 12), dur: 2.4, vol: 0.012, type: 'sine', attack: 0.005, pan: -0.5 })
      }, 1300)
      return { nodes: [n, o], end: () => clearInterval(t) }
    },
    file: {
      about: [
        { en: 'A stuffed bear about 46 centimetres tall, sewn from patches that do not match, with a bow at its neck and a small pin in the shape of a real heart on the left of its chest.', 'pt-BR': 'Um urso de pelúcia de uns 46 centímetros, costurado com retalhos que não combinam, com um laço no pescoço e um broche em forma de coração de verdade do lado esquerdo do peito.' },
        { en: 'When somebody within two metres has a badly hurt organ, it moves. It takes scissors, white thread and a needle or crochet hook from its mouth and makes a cloth copy of the organ. The person falls asleep, and the copy takes the place of the hurt one. It works. If there is more than one person, it goes to the youngest.', 'pt-BR': 'Quando alguém a até dois metros tem um órgão muito ferido, ele se mexe. Tira da boca tesoura, linha branca e agulha comum ou de crochê, e faz uma cópia do órgão em pano. A pessoa dorme, e a cópia toma o lugar do órgão ferido. Funciona. Se houver mais de uma pessoa, ele vai até a mais nova.' },
        { en: 'With no cloth near, it uses its own. The stuffing grows back one gram a day. The cloth does not. Once it could not help a patient, so it brought chocolate, held on to the patient’s leg and cried.', 'pt-BR': 'Sem pano por perto, usa o próprio. O enchimento volta, um grama por dia. O pano não. Uma vez não conseguiu ajudar uma pessoa: deu chocolate, abraçou a perna da pessoa e chorou.' },
      ],
      contain: [
        { en: 'A standard locker in Storage Wing 25, at Site-37. Staff with level 3 clearance can ask to test it.', 'pt-BR': 'Um armário comum na Ala de Depósito 25, no Sítio-37. Quem tem nível 3 pode pedir para testar.' },
        { en: 'It was found in a crashed mail van with a red card from a grandmother to a boy called Tommy.', 'pt-BR': 'Foi achado num carro dos correios acidentado, com um cartão vermelho de uma avó para um menino chamado Tommy.' },
      ],
    },
    ours: { en: 'The ward, the curtain with its embroidered people, the basket, your scarf and the ages on it are arranged by SCPVerse. In the file these were separate tests: two cloth lungs at 38, a crocheted heart at 50, two layers of patchwork on burns at 24, and the one at 18 it could not mend.', 'pt-BR': 'A enfermaria, a cortina com as pessoas bordadas, a cesta e o seu cachecol são criação do SCPVerse. Na ficha foram testes separados: dois pulmões de pano aos 38 anos, um coração de crochê aos 50, duas camadas de retalho sobre queimaduras aos 24, e a pessoa de 18 que ele não conseguiu remendar.' },
  })
}
