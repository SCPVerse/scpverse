// SCP-458: a cardboard box that makes the pizza you like best, without being told. So nobody asks anything here: the visitor
// pushes a tray along a counter, and the box goes by how long it stood still in front of each tub. Asking does nothing.
// Then the box goes round a table, where what comes out is not what people say about themselves.
import './scp458.css'
import { scpPage, esc, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere, stuck, type Stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx as play1, voice, type Line } from '../../audio/samples'
import { Time } from '../scene-time'
import { drawBox, lidTip, spot, steam, type Pose } from './scp458-box'
import { blob, forgetTubs, lay, piece, pizza, print, react, rnd, sizeOf, tubOf } from './scp458-food'
import { FILE, FOOD, HERE, NAME, OURS, PIZZA, said, T, WHO, type Food, type Key, type Mate, type Who } from './scp458-lines'
import { mine, Person } from './scp458-people'
import { chair, counter as counterArt, forgetWalls, hung, plan, plate, steel, table as tableArt, tray, wall, type Rail } from './scp458-place'
import { bake, counter, learn, MOST, PASSING, type Recipe, type Times } from './scp458-taste'

type Stage = 'rail' | 'near' | 'table' | 'end'
type St = 'rail' | 'empty' | 'shut' | 'open' | 'pass' | 'has' | 'shown' | 'end'
type How = 'out' | 'turn'
interface Mark { d: string; r: Recipe }
const LID = '458.lid'
const TASTE = '458.taste'
const VISITS = '458.visits'
const MATES: Mate[] = ['dalva', 'ivo', 'nestor']
const THEIRS: Record<Mate, Recipe> = {
  dalva: { top: [{ id: 'cheese', k: 1 }], thick: true, kind: 'one', seed: 5 },
  ivo: { top: [{ id: 'pineapple', k: 1 }], thick: false, kind: 'one', seed: 14 },
  nestor: { top: [{ id: 'tomato', k: 0.5 }, { id: 'basil', k: 0.4 }, { id: 'corn', k: 0.1 }], ring: 'corn', thick: false, kind: 'one', seed: 4 },
}
/** The sound of the box settling in each pair of hands. */
const TONE: Record<Mate | 'you', number> = { you: 98, dalva: 147, ivo: 73, nestor: 110 }
const marks = (): Mark[] => { const v = getNote<unknown>(LID, []); return Array.isArray(v) ? (v as Mark[]).filter((m) => m && typeof m.d === 'string' && Array.isArray(m.r?.top) && m.r.top.length && m.r.top.every((t) => FOOD.includes(t.id))).slice(-5) : [] }
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k

/** What outlives a change of language: how far this visit went. */
interface Kept { stage: Stage; visit: number; order: Food[]; times: Times; recipe: Recipe | null; done: Partial<Record<Mate, How>> }
const fresh = (): Kept => { const visit = Math.max(0, Number(getNote(VISITS, 0)) || 0); return { stage: 'rail', visit, order: counter(visit), times: {}, recipe: null, done: {} } }

function mount(ctx: PageCtx, kept: Kept) {
  const { main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const pz = $('.pz')
  const cv = $<HTMLCanvasElement>('.pz-cv')
  const g = cv.getContext('2d')!
  const strip = $('.pz-strip')
  const band = $('.pz-band')
  const knob = $<HTMLButtonElement>('.pz-tray')
  const boxB = $<HTMLButtonElement>('.pz-box')
  const cakeB = $<HTMLButtonElement>('.pz-cake')
  const sayP = $('.pz-say')
  const sr = $('.pz-sr')
  const act = $('.pz-act')
  const pad = $<HTMLFormElement>('.pz-pad')
  const ink = pad.querySelector('input')!
  const mates = $('.pz-mates')
  const endD = $('.pz-end')
  let rings: (() => void)[] = []
  const sfx = (...a: Parameters<typeof play1>) => { rings = [...rings.slice(-9), play1(...a)] }
  const time = new Time()
  let shut = false

  const cida = new Person('cida', reduced)
  const them = Object.fromEntries(MATES.map((m) => [m, new Person(m, reduced)])) as Record<Mate, Person>
  const people: Person[] = [cida, ...Object.values(them)]
  const lidMarks = () => marks().map((m) => m.r)
  let old = lidMarks()

  // ------------------------------------------------ the size of things
  let W = 1
  let H = 1
  let dpr = 1
  let p: Rail = plan(1000, 800)
  let scene: 'rail' | 'near' | 'table' = kept.stage === 'rail' ? 'rail' : kept.stage === 'near' ? 'near' : 'table'
  const tile = () => (p.tall ? 34 : 54)
  const size = () => {
    const r = pz.getBoundingClientRect()
    if (Math.round(r.width) === W && Math.round(r.height) === H) return
    const where = xOf(s)
    W = Math.round(r.width)
    H = Math.round(r.height)
    dpr = Math.min(2, devicePixelRatio || 1)
    cv.width = W * dpr
    cv.height = H * dpr
    p = plan(W, H)
    forgetTubs()
    forgetWalls()
    pz.classList.toggle('is-tall', p.tall)
    pz.style.setProperty('--top', `${p.top}px`)
    pz.style.setProperty('--name', `${p.top + p.tubH + 14}px`)
    strip.style.width = `${p.world}px`
    strip.querySelectorAll<HTMLElement>('.pz-tub').forEach((e, i) => { e.style.cssText = `left:${p.lead + i * (p.tub + p.gap)}px;top:${p.top - 10}px;width:${p.tub}px;height:${p.tubH + (p.tall ? 60 : 68)}px` })
    band.style.cssText = `top:${p.rail - 48}px;height:${Math.min(108, H - p.rail + 48)}px`
    knob.style.width = `${p.tray}px`
    s = sOf(where) || sMin()
    s = clamp(s, sMin(), sMax())
    seats()
    lens = { ...lensTo() }
    if (scene === 'table' && !who) [tb.x, tb.y] = middle()
    else if (who) [tb.x, tb.y] = before(who)
    paint()
    words()
    if (kept.stage === 'end') ending(false)
  }

  // ------------------------------------------------ the tray. On the screen it stays under the finger; the counter comes to meet it.
  let s = 0
  let goTo: number | null = null
  let speed = 0
  let sway = 0
  const sMin = () => p.tray / 2 + 10
  const sMax = () => W - p.tray / 2 - 10
  const ratio = () => (p.world - W) / (sMax() - sMin())
  const cam = () => (s - sMin()) * ratio()
  const xOf = (v: number) => (v - sMin()) * ratio() + v
  const sOf = (x: number) => (x + sMin() * ratio()) / (1 + ratio())
  const tubX = (i: number) => p.lead + i * (p.tub + p.gap) + p.tub / 2
  /** -1: before the first tub. 9: at the box. */
  const under = () => { const i = Math.floor((xOf(s) - p.lead + p.gap / 2) / (p.tub + p.gap)); return i < 0 ? -1 : Math.min(9, i) }
  let at = -1
  let since = 0
  let moved = false
  let atEnd = 0
  const heat = kept.order.map(() => 0)
  const spoke = new Set<Food>()
  let hold: { x: number; s: number; id: number } | null = null
  const push = (i: number) => {
    goTo = i > 8 ? sMax() : i < 0 ? sMin() : sOf(tubX(i))
    moved = true
    help?.ok()
    pz.classList.add('is-moved')
  }
  band.addEventListener('pointerdown', (e) => {
    if (st !== 'rail' || e.button || hold) return
    hold = { x: e.clientX, s, id: e.pointerId }
    goTo = null
    band.setPointerCapture(e.pointerId)
    pz.classList.add('is-hand')
  })
  band.addEventListener('pointermove', (e) => {
    if (!hold || hold.id !== e.pointerId) return
    const to = clamp(hold.s + e.clientX - hold.x, sMin(), sMax())
    if (Math.abs(to - s) > 0.5) { moved = true; pz.classList.add('is-moved') }
    s = to
  })
  const loose = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) return
    hold = null
    pz.classList.remove('is-hand')
    help?.ok()
  }
  band.addEventListener('pointerup', loose)
  band.addEventListener('pointercancel', loose)
  strip.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('.pz-tub'); if (b && st === 'rail') push(Number(b.dataset.i)) })
  knob.addEventListener('keydown', (e) => {
    const now = goTo === null ? under() : goTo >= sMax() ? 9 : under2(goTo)
    const to = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: -1, End: 9 }[e.key]
    if (to === undefined || st !== 'rail') return
    e.preventDefault()
    push(clamp(to, -1, 9))
  })
  const under2 = (v: number) => { const q = s; s = v; const i = under(); s = q; return i }

  // ------------------------------------------------ voices
  let line: Line | null = null
  let turn = 0
  let talker: Who = 'cida'
  let font = 24
  const say = (k: Key): void => {
    const me = ++turn
    const q = said(k)
    line?.stop()
    people.forEach((a) => (a.talking = false))
    talker = q.who
    const a = q.who === 'cida' ? cida : them[q.who]
    sayP.dataset.who = q.who
    sayP.textContent = q.t[L]
    sayP.classList.toggle('is-low', q.how.startsWith('whispered'))
    sr.textContent = `${WHO[q.who][L]}: ${q.t[L]}`
    a.talking = true
    fit()
    time.also((async () => {
      const v = await voice(`458.${k}`)
      if (me !== turn) return v.stop()
      line = v
      if (v.on) await v.done
      else await time.wait(Math.min(3600, 500 + q.t[L].length * 42))
      if (me === turn) a.talking = false
    })())
  }
  const silence = () => { turn++; line?.stop(); people.forEach((a) => (a.talking = false)); sayP.textContent = '' }
  /** Where the head of whoever is speaking is now: its middle and its top. */
  const head = (): [number, number] => {
    if (scene === 'rail') return [cidaX - cam(), cidaY() - 92 * p.u]
    if (scene === 'near') { const c = nearCida(); return p.tall ? [W / 2, H - 80 - nearPose().s * 1.79] : [c.x, c.y - 92 * c.u] }
    const a = seat[talker as Mate] ?? seat.ivo
    const [x, y] = view(a.x, a.y)
    return [x, y - (talker === 'dalva' ? 116 : 92) * a.u * lens.z]
  }
  const room = () => {
    const [x, y] = head()
    const top = scene === 'rail' && p.tall ? 146 : p.tall ? 70 : 82
    const wide = p.tall ? W - 28 : scene === 'near' ? Math.min(430, nearPose().x - nearPose().s / 2 - 60) : 540
    return { x: p.tall ? W / 2 : clamp(x, wide / 2 + (scene === 'rail' ? Math.max(20, 372 - cam()) : 28), W - wide / 2 - 24), top, bottom: Math.max(top + 44, y - 8), wide }
  }
  const fit = () => {
    if (!sayP.textContent) return
    const r = room()
    sayP.style.maxWidth = `${r.wide}px`
    for (font = p.tall ? 23 : 34; font > (p.tall ? 17 : 21); font -= 1) {
      sayP.style.fontSize = `${font}px`
      if (sayP.offsetHeight <= r.bottom - r.top) break
    }
    words()
  }
  let wordsAt = ''
  const words = () => {
    if (!sayP.textContent) return
    const r = room()
    const w = sayP.offsetWidth
    const y = Math.max(r.top, r.bottom - sayP.offsetHeight)
    const t = `translate(${clamp(r.x - w / 2, 10, W - w - 10).toFixed(1)}px, ${y.toFixed(1)}px)`
    if (t !== wordsAt) sayP.style.transform = wordsAt = t
  }

  // ------------------------------------------------ the box
  const bx = { lid: 1, yaw: 0, warm: 0, dip: 0, hands: 0 }
  let cake: Recipe | null = null
  let gone: number[] = []
  let fly: { i: number; k: number } | null = null
  let slip = ''
  let vapour = 0
  const glide = <Q extends object>(o: Q, to: Partial<Record<keyof Q, number>>, ms: number) => {
    const from = { ...o } as Record<keyof Q, number>
    let k = 0
    return time.frames((dt) => {
      k = reduced ? 1 : Math.min(1, k + (dt * 1000) / ms)
      const e = k * k * (3 - 2 * k)
      for (const q in to) (o as Record<string, number>)[q] = mix(from[q], to[q]!, e)
      return k >= 1
    })
  }
  const thump = (whose: Mate | 'you') => {
    const f = TONE[whose]
    sfx('impacto', { vol: 0.22, rate: f / 98 })
    note({ f, to: f * 0.62, type: 'triangle', dur: 0.22, vol: 0.12, attack: 0.005 })
    note({ f: f * 3, to: f * 2.2, type: 'sine', dur: 0.09, vol: 0.035, attack: 0.005 })
    cap({ en: 'something lands inside the box', 'pt-BR': 'alguma coisa cai dentro da caixa' })
    if (!reduced) time.also(glide(bx, { dip: 1 }, 90).then(() => glide(bx, { dip: 0 }, 260)))
    bx.warm = 1
  }
  const flap = (open: boolean) => { sfx('papel-grande', { vol: open ? 0.45 : 0.3, rate: open ? 0.85 : 1.1 }); if (open) { hush({ f: 900, to: 2400, q: 0.5, dur: 0.7, vol: 0.05, attack: 0.1 }); vapour = 1 } }
  let busy = false
  /** One thing at a time: what is asked in the middle of a movement is dropped. */
  const run = (f: () => Promise<void>) => {
    if (busy) return
    busy = true
    pz.classList.add('is-busy')
    time.also(f().finally(() => { busy = false; pz.classList.remove('is-busy'); if (!time.dead) gate() }))
  }
  const describe = (r: Recipe) => {
    const names = r.top.map((t) => NAME[t.id][L].toLowerCase())
    const [a, ...b] = names
    const and = L === 'en' ? ' and ' : ' e '
    return `${T.pizza[L]}: ${a}${b.length ? `, ${b.length > 1 ? `${b.slice(0, -1).join(', ')}${and}${b[b.length - 1]}` : b[0]}` : ''}, ${(r.thick ? T.thick : T.thin)[L]}.`
  }
  const nearPose = (): Pose => {
    const side = p.tall ? Math.min(W * 0.72, (H - 232) / 1.79, 420) : Math.min(H * 0.43, W * 0.36)
    const base = side * Math.sin(0.9)
    return { x: W / 2, y: H - (p.tall ? 82 : 98) - side * 0.066 - base / 2 + bx.dip * 9, s: side, pitch: 0.9, yaw: 0, lid: bx.lid, warm: bx.warm, pizza: cake && pizza(cake), gone, fly, marks: old, note: slip, t: clock, calm: reduced }
  }
  const nearCida = () => { const q = nearPose(); const top = q.y - q.s * 0.39; return p.tall ? { x: W * 0.5, y: Math.max(168, top - 104), u: 0.62, top } : { x: Math.max(150, (q.x - q.s / 2) * 0.5), y: top - 176 * Math.min(1.12, (top - 150) / 268), u: Math.min(1.12, (top - 150) / 268), top } }

  // ------------------------------------------------ table three
  const seat: Record<Who, { x: number; y: number; u: number }> = { cida: { x: 0, y: 0, u: 1 }, dalva: { x: 0, y: 0, u: 1 }, ivo: { x: 0, y: 0, u: 1 }, nestor: { x: 0, y: 0, u: 1 } }
  let ty = 0
  const tb = { x: 0, y: 0 }
  let who: Mate | null = null
  let near: Mate | null = null
  const sideT = () => (p.tall ? Math.min(94, W * 0.24) : Math.min(180, H * 0.192))
  const seats = () => {
    ty = p.tall ? H * 0.6 : H * 0.62
    const u = p.tall ? Math.min(0.5, W / 800) : Math.min(0.98, H / 920, W / 1240)
    MATES.forEach((m, i) => (seat[m] = { x: W * (p.tall ? [0.175, 0.5, 0.825] : [0.23, 0.5, 0.77])[i], y: ty - 236 * u, u }))
    mates.querySelectorAll<HTMLElement>('button').forEach((b) => {
      const a = seat[b.dataset.m as Mate]
      const w = Math.max(p.tall ? W * 0.3 : 0, 236 * a.u)
      b.style.cssText = `left:${a.x - w / 2}px;top:${a.y - 96 * a.u}px;width:${w}px;height:${ty - a.y + 96 * a.u + (p.tall ? 38 : 46)}px`
    })
  }
  const middle = (): [number, number] => [W / 2, ty + (H - ty) * (p.tall ? 0.54 : 0.55)]
  const before = (m: Mate): [number, number] => [seat[m].x, ty + sideT() * 0.5]
  let lens = { x: 0, y: 0, z: 1, fy: 0 }
  const lensTo = () => (who && zoom ? { x: seat[who].x, y: ty, z: p.tall ? Math.min(1.75, (W * 0.94) / (236 * seat[who].u)) : 1.3, fy: H * (p.tall ? 0.655 : 0.665) } : { x: W / 2, y: ty, z: 1, fy: ty })
  let zoom = false
  /** From the scene to the screen. */
  const view = (x: number, y: number): [number, number] => [(x - lens.x) * lens.z + W / 2, (y - lens.y) * lens.z + lens.fy]
  const tablePose = (): Pose => {
    const [x, y] = view(tb.x, tb.y)
    return { x, y: y + bx.dip * 7, s: sideT() * lens.z, pitch: 0.66, yaw: bx.yaw, lid: bx.lid, warm: bx.warm, pizza: cake && pizza(cake), gone: [], marks: old, note: slip, t: clock, calm: reduced }
  }
  const pose = () => (scene === 'near' ? nearPose() : tablePose())

  // ------------------------------------------------ what may be touched now
  let st: St = 'rail'
  let keys = false
  let opened = false
  let help: Stuck | null = null
  const guide = (f: ((n: number) => void) | null, after = 11) => { help?.stop(); help = f ? stuck(f, { after, times: 3, when: () => !busy && !hold && !grab && scrollY < innerHeight * 0.5 }) : null }
  interface But { t: string; low?: boolean; k: string; f(): void }
  const buttons = (): But[] => {
    const eat: But = { t: T.eat[L], k: 'eat', low: true, f: () => bite() }
    const close: But = { t: T.shut[L], k: 'shut', f: () => run(close1) }
    const order: But[] = p.tall ? [{ t: T.pad[L], k: 'pad', low: true, f: () => { pz.classList.toggle('is-pad'); if (pz.classList.contains('is-pad')) ink.focus({ preventScroll: true }) } }] : []
    const go1: But = { t: T.go[L], k: 'go', f: () => run(toTable) }
    if (st === 'empty') return [{ t: T.hold[L], k: 'hold', f: grabIt }]
    if (st === 'shut') return opened ? [{ t: T.open[L], k: 'open', f: () => run(open1) }, ...order, { ...go1, low: true }] : [{ t: T.open[L], k: 'open', f: () => run(open1) }]
    if (st === 'open') return gone.length ? [close, ...(gone.length < 8 ? [eat] : []), { ...go1, low: true }] : [eat, ...order, go1]
    if (st === 'pass') { const n = Object.keys(kept.done).length; return n ? [{ t: T.back[L], k: 'back', low: n < 3, f: () => run(finish) }] : [] }
    if (st === 'has') return [{ t: T.here[L], k: 'here', f: () => run(here1) }, { t: `${T.turn[L]} ${WHO[who!][L]}`, k: 'turn', f: () => run(() => turn1(1)) }]
    if (st === 'shown') return [{ t: T.shut[L], k: 'shut', f: () => run(put) }]
    return []
  }
  let had = ''
  const gate = () => {
    pz.dataset.st = st
    const bs = buttons()
    const now = `${st}|${bs.map((b) => b.t + (b.low ? 1 : 0)).join('|')}`
    if (now !== had) {
      had = now
      const hot = act.contains(document.activeElement)
      act.dataset.n = String(bs.length)
      act.replaceChildren(...bs.map((b) => { const e = document.createElement('button'); e.type = 'button'; e.className = `pz-b${b.low ? ' is-low' : ''}`; e.dataset.k = b.k; e.textContent = b.t; e.addEventListener('click', () => !busy && b.f()); return e }))
      if ((hot || keys) && bs.length && st !== 'end' && (st !== 'pass' || MATES.every((m) => kept.done[m])) && !pad.contains(document.activeElement)) act.querySelector<HTMLElement>('button')!.focus({ preventScroll: true })
    }
    strip.hidden = band.hidden = scene !== 'rail'
    boxB.hidden = !['empty', 'shut', 'open', 'pass', 'has', 'shown'].includes(st)
    cakeB.hidden = st !== 'open'
    pad.hidden = scene !== 'near' || !opened || st === 'end'
    mates.hidden = st !== 'pass'
    mates.querySelectorAll('button').forEach((b) => b.classList.toggle('is-had', !!kept.done[b.dataset.m as Mate]))
    boxB.setAttribute('aria-label', st === 'empty' ? T.hold[L] : st === 'shut' || st === 'has' ? T.open[L] : st === 'pass' ? T.pizza[L] : T.shut[L])
    boxB.tabIndex = -1
    paint()
    if (st === 'pass' && keys && !act.contains(document.activeElement)) (mates.querySelector<HTMLElement>('button:not(.is-had)') ?? mates.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true })
  }
  pz.addEventListener('keydown', () => (keys = true))
  pz.addEventListener('pointerdown', () => (keys = false))
  pz.addEventListener('contextmenu', (e) => e.preventDefault())
  pz.addEventListener('focusin', (e) => { if (scrollY > 0 && (e.target as HTMLElement).matches(':focus-visible')) scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }) })
  /** The areas that answer lie exactly over what is drawn. */
  let boxAt = ''
  const paint = () => {
    if (boxB.hidden) return
    const q = pose()
    const around = (v: [number, number][]) => { const x = v.map((a) => a[0]); const y = v.map((a) => a[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }
    const base = [spot(q, [-0.5, -0.5, 0.1]), spot(q, [0.5, -0.5, 0.1]), spot(q, [0.5, 0.5, 0]), spot(q, [-0.5, 0.5, 0])]
    const r = st === 'open' ? around([lidTip(q, -0.5), lidTip(q, 0.5), base[0], base[1]]) : around([...base, ...(q.lid > 0.1 ? [lidTip(q, -0.5), lidTip(q, 0.5)] : [])])
    const css = `left:${r[0].toFixed(0)}px;top:${r[1].toFixed(0)}px;width:${(r[2] - r[0]).toFixed(0)}px;height:${(r[3] - r[1]).toFixed(0)}px`
    if (css !== boxAt) boxB.style.cssText = boxAt = css
    if (!cakeB.hidden) { const c = around(base); cakeB.style.cssText = `left:${c[0].toFixed(0)}px;top:${c[1].toFixed(0)}px;width:${(c[2] - c[0]).toFixed(0)}px;height:${(c[3] - c[1]).toFixed(0)}px` }
  }

  // ------------------------------------------------ from one place to the next
  let veil = 0
  const cut = async (f: () => void) => {
    if (reduced) return f()
    const v = { k: 0 }
    const up = glide(v, { k: 1 }, 190)
    time.also(time.frames(() => { veil = v.k; return v.k >= 1 }))
    await up
    f()
    const w = { k: 1 }
    time.also(time.frames(() => { veil = w.k; return w.k <= 0 }))
    time.also(glide(w, { k: 0 }, 260))
  }
  const arrive = async () => {
    await cut(() => {
      scene = 'near'
      kept.stage = 'near'
      Object.assign(bx, { lid: 1, yaw: 0, warm: 0, hands: 0 })
      cake = null
      gone = []
      slip = ''
      opened = false
      cida.be('smile')
      cida.look = [0.7, 0.9]
      silence()
      st = 'empty'
      gate()
    })
    say('box')
    guide(() => say('hintHold'))
  }
  const grabIt = () => {
    if (st !== 'empty' || busy) return
    run(async () => {
      guide(null)
      kept.recipe ??= bake(kept.times, getNote<Times>(TASTE, {}))
      time.also(glide(bx, { hands: 1 }, 200))
      await glide(bx, { lid: 0 }, 210)
      cake = kept.recipe
      flap(false)
      thump('you')
      cida.be('smile')
      st = 'shut'
      say('heavy')
      guide(() => say('hintOpen'))
    })
  }
  const open1 = async () => {
    guide(null)
    const back = gone.length > 0 || (opened && !!slip)
    gone = []
    flap(true)
    await glide(bx, { lid: 1 }, 520)
    const r = kept.recipe!
    if (!opened) { cida.be('wow'); say(r.kind === 'rush' ? 'rush' : r.kind === 'all' ? 'all' : `top.${r.top[0].id}`); ctx.later(1400, () => scene === 'near' && cida.be('smile')) } else if (slip) { say('padAfter'); cida.be('sure') } else if (back || eaten) say('whole')
    sr.textContent += ` ${describe(r)}`
    if (slip) ctx.later(1600, () => (slip = ''))
    eaten = false
    opened = true
    st = 'open'
  }
  /** Something was eaten since the lid was last shut. */
  let eaten = false
  const close1 = async () => {
    const empty = gone.length > 0
    await glide(bx, { lid: 0 }, 300)
    flap(false)
    if (empty || slip) { eaten = empty; gone = []; thump('you') }
    st = 'shut'
  }
  let bites = 0
  const bite = (i?: number) => {
    if (busy || st !== 'open') return
    const left = [2, 1, 3, 0, 4, 7, 5, 6].filter((q) => !gone.includes(q))
    const n = i !== undefined && left.includes(i) ? i : left[0]
    if (n === undefined) return
    run(async () => {
      gone = [...gone, n]
      fly = { i: n, k: 0 }
      sfx('papel', { vol: 0.2, rate: 1.3 })
      await glide(fly, { k: 1 }, 380)
      fly = null
      hush({ f: 1500, to: 700, q: 1.2, dur: 0.12, vol: 0.09 })
      sr.textContent = `${gone.length} ${T.missing[L]}.`
      if (!bites++ || gone.length === 8) say('slice')
    })
  }
  cakeB.addEventListener('click', (e) => {
    const q = nearPose()
    const r = cv.getBoundingClientRect()
    const a = Math.atan2((e.clientY - r.top - q.y) / Math.sin(q.pitch), e.clientX - r.left - q.x)
    bite(e.detail ? Math.floor(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) : undefined)
  })
  let told = false
  ink.addEventListener('blur', () => ctx.later(160, () => { if (!pad.contains(document.activeElement)) pz.classList.remove('is-pad') }))
  ink.addEventListener('focus', () => { if (!told) say('pad'); told = true })
  pad.addEventListener('submit', (e) => {
    e.preventDefault()
    const t = ink.value.trim()
    if (!t || busy || (st !== 'open' && st !== 'shut')) return
    ink.blur()
    pz.classList.remove('is-pad')
    ink.value = ''
    run(async () => {
      if (bx.lid > 0.1) await glide(bx, { lid: 0 }, 300)
      sfx('papel', { vol: 0.4 })
      slip = t
      gone = []
      thump('you')
      st = 'shut'
      if (!told) say('pad')
      told = true
      guide(() => say('hintOpen'))
      await time.wait(reduced ? 60 : 250)
      if (!keys) act.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    })
  })
  const toTable = async () => {
    guide(null)
    kept.stage = 'table'
    if (bx.lid > 0.1) await glide(bx, { lid: 0 }, 240)
    flap(false)
    await cut(() => atTable())
    say('table')
  }
  const atTable = () => {
    scene = 'table'
    Object.assign(bx, { lid: 0, yaw: 0, warm: 0.3, hands: 0 })
    slip = ''
    gone = []
    who = near = null
    zoom = false
    lens = { ...lensTo() }
    ;[tb.x, tb.y] = middle()
    MATES.forEach((m) => { them[m].be('rest'); them[m].holdTo = 0 })
    silence()
    st = 'pass'
    gate()
    sfx('cadeira', { vol: 0.25 })
    guide(() => say('hintPass'))
  }
  const give = async (m: Mate) => {
    guide(null)
    near = null
    who = m
    zoom = true
    silence()
    sfx('papel-grande', { vol: 0.25, rate: 0.7 })
    const [x, y] = before(m)
    MATES.forEach((q) => { them[q].be(q === m ? 'smile' : 'look'); them[q].holdTo = q === m ? 1 : 0 })
    await glide(tb, { x, y }, 420)
    cake = THEIRS[m]
    thump(m)
    st = 'has'
    gate()
    them[m].be(m === 'nestor' ? 'rest' : 'sure')
    say(`${m}Say`)
    guide(() => say(`${m}Say`), 16)
  }
  const here1 = async () => {
    guide(null)
    const m = who!
    silence()
    flap(true)
    await glide(bx, { lid: 1 }, 460)
    them[m].be('caught')
    await time.wait(reduced ? 300 : 900)
    zoom = false
    MATES.forEach((q) => q !== m && them[q].be('laugh'))
    laughs()
    sr.textContent = `${PIZZA[m][L]} ${T.laugh[L]}`
    kept.done[m] = 'out'
    await time.wait(reduced ? 500 : 1500)
    say(`${m}Out`)
    st = 'shown'
    ctx.later(2600, () => { if (st === 'shown') MATES.forEach((q) => them[q].be('smile')) })
  }
  const turn1 = async (dir: number) => {
    guide(null)
    const m = who!
    silence()
    sfx('papel-grande', { vol: 0.25, rate: 0.75 })
    await glide(bx, { yaw: dir * Math.PI }, 560)
    flap(true)
    them[m].look = [0, 1]
    await glide(bx, { lid: 0.6 }, 420)
    them[m].be('wow')
    await time.wait(reduced ? 300 : 1000)
    them[m].be('soft')
    kept.done[m] = 'turn'
    say(`${m}Turn`)
    await time.wait(reduced ? 900 : 2600)
    // and then they show it, only to whoever turned the box
    them[m].look = [0, 0.3]
    await glide(bx, { lid: 0.85 }, 200)
    await glide(bx, { yaw: 0, lid: 1 }, 620)
    them[m].be('smile')
    sr.textContent = PIZZA[m][L]
    st = 'shown'
  }
  const put = async () => {
    guide(null)
    silence()
    await glide(bx, { lid: 0 }, 280)
    flap(false)
    const m = who!
    them[m].holdTo = 0
    MATES.forEach((q) => them[q].be('smile'))
    who = null
    zoom = false
    bx.warm = 0.3
    const [x, y] = middle()
    await glide(tb, { x, y }, 420)
    st = 'pass'
    if (MATES.every((q) => kept.done[q])) say('tableEnd')
    else guide(() => say('hintPass'), 9)
  }
  const laughs = () => {
    cap({ en: 'the table laughs', 'pt-BR': 'a mesa ri' })
    for (let i = 0; i < 9; i++) { const f = 190 + 70 * (i % 3); note({ f: f * 1.25, to: f, type: 'triangle', dur: 0.11, vol: 0.03, at: i * 0.13, pan: (i % 3) - 1 }) }
    hush({ f: 900, to: 600, q: 0.7, dur: 1.2, vol: 0.04, attack: 0.1 })
  }
  const finish = async () => {
    guide(null)
    silence()
    // the box keeps this visit: the mark in the lid, and a taste that moves slowly
    const now = new Date()
    setNote(LID, [...marks(), { d: `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`, r: kept.recipe! }].slice(-5))
    setNote(TASTE, learn(kept.times, getNote<Times>(TASTE, {})))
    setNote(VISITS, kept.visit + 1)
    record('scp-458', marks().length, 'marks')
    kept.stage = 'end'
    await cut(() => ending(true))
  }

  // ------------------------------------------------ inside the lid
  const ending = (first: boolean) => {
    const rec = kept.recipe ?? { top: [{ id: 'cheese' as Food, k: 1 }], thick: false, kind: 'rush' as const, seed: 3 }
    const all = marks()
    const q = said(rec.kind === 'rush' ? 'endRush' : 'end')
    const day = (d: string) => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n).toLocaleDateString(L === 'en' ? 'en-US' : 'pt-BR', { day: 'numeric', month: 'short' }).replace('.', '') }
    const long = kept.order.map((id) => ({ id, t: kept.times[id] ?? 0 })).filter((e) => e.t > 150).sort((a, b) => b.t - a.t)
    endD.innerHTML = `<div class="pz-in"><figure class="pz-lid"><canvas aria-hidden="true"></canvas><figcaption>${all.slice(-3).map((m) => `<span>${esc(day(m.d))}, ${esc(NAME[m.r.top[0].id][L].toLowerCase())}</span>`).join('')}</figcaption></figure>
      <div class="pz-tell"><h2 tabindex="-1">${esc(q.t[L])}</h2><p class="pz-by">${WHO.cida[L]}</p><p class="pz-cap">${T.strip[L]}</p><canvas class="pz-stains" role="img" aria-label="${esc(`${T.strip[L]}: ${long.length ? long.map((e) => NAME[e.id][L].toLowerCase()).join(', ') : T.begin[L]}`)}"></canvas><p>${esc(T.yours[L])}</p><button type="button" class="pz-b">${T.again[L]}</button></div></div>`
    endD.hidden = false
    st = 'end'
    gate()
    pz.dataset.st = 'end'
    drawEnd(rec, all.map((m) => m.r))
    endD.querySelector('.pz-b')!.addEventListener('click', again)
    if (first) {
      sr.textContent = `${WHO.cida[L]}: ${q.t[L]}`
      const me = ++turn
      time.also(voice(`458.${rec.kind === 'rush' ? 'endRush' : 'end'}`).then((v) => { if (me === turn) line = v; else v.stop() }))
      sfx('papel-grande', { vol: 0.35, rate: 0.8 })
      focusEnd(endD.querySelector('h2')!)
    }
  }
  const drawEnd = (r: Recipe, all: Recipe[]) => {
    const c = endD.querySelector<HTMLCanvasElement>('.pz-lid canvas')!
    const w = c.clientWidth || 300
    c.width = c.height = w * dpr
    const k = c.getContext('2d')!
    k.scale(dpr, dpr)
    const q = k.createLinearGradient(0, 0, w * 0.3, w); q.addColorStop(0, '#d9ae74'); q.addColorStop(1, '#e6c48f'); k.fillStyle = q; k.fillRect(0, 0, w, w)
    k.fillStyle = 'rgb(109 63 22 / 0.09)'; for (let i = 0; i < 40; i++) k.fillRect(0, (i * w) / 40, w, 2)
    for (let i = 0; i < 150; i++) { k.fillStyle = i % 2 ? 'rgb(143 93 43 / 0.25)' : 'rgb(255 240 210 / 0.4)'; k.fillRect(rnd(i) * w, rnd(i + 70) * w, 4 + rnd(i + 5) * 10, 1.4) }
    k.strokeStyle = 'rgb(122 74 30 / 0.5)'; k.lineWidth = 2; k.strokeRect(w * 0.04, w * 0.04, w * 0.92, w * 0.92)
    all.slice(0, -1).forEach((m, i) => { k.save(); k.translate(w * (0.5 + (rnd(i + 3) - 0.5) * 0.09), w * (0.49 + (rnd(i + 9) - 0.5) * 0.09)); print(k, m, w * 0.385, 0.32); k.restore() })
    k.save(); k.translate(w * 0.5, w * 0.49); print(k, r, w * 0.39); k.restore()
    // the rail, with the mark the wet tray left wherever it stood
    const e = endD.querySelector<HTMLCanvasElement>('.pz-stains')!
    const sw = e.clientWidth || 340
    const sh = e.clientHeight || 110
    e.width = sw * dpr; e.height = sh * dpr
    const n = e.getContext('2d')!
    n.scale(dpr, dpr)
    const step = sw / 9
    const y = sh * 0.7
    const f = n.createLinearGradient(0, y - sh * 0.2, 0, y + sh * 0.26); f.addColorStop(0, '#dfe7e2'); f.addColorStop(1, '#a9b6b1'); n.fillStyle = f; n.beginPath(); n.roundRect(0, y - sh * 0.2, sw, sh * 0.46, 6); n.fill()
    n.fillStyle = 'rgb(255 255 255 / 0.7)'; n.fillRect(4, y - sh * 0.17, sw - 8, 2)
    kept.order.forEach((id, i) => {
      const x = (i + 0.5) * step
      const v = (kept.times[id] ?? 0) / MOST
      const on = v > 0.03
      const z = Math.min(step * 0.34, sh * 0.16) * sizeOf(id) * (on ? 0.86 + 0.3 * v : 0.72)
      n.save(); n.globalAlpha = on ? 1 : 0.42; n.translate(x, sh * 0.24); piece(n, id, z, 4); n.restore()
      if (!on) return
      const a = step * (0.17 + 0.42 * Math.sqrt(v))
      n.save(); n.translate(x, y + 3); n.scale(1, 0.62)
      n.fillStyle = 'rgb(58 100 108 / 0.3)'; blob(n, a, i * 5 + 3, 0.12, 12); n.fill()
      n.strokeStyle = 'rgb(38 72 80 / 0.55)'; n.lineWidth = 1.5; n.stroke()
      n.strokeStyle = 'rgb(255 255 255 / 0.85)'; n.lineWidth = 2; n.lineCap = 'round'; n.beginPath(); n.arc(0, 0, a * 0.7, 3.5, 4.6); n.stroke()
      n.restore()
      for (let d = 0; d < 1 + v * 4; d++) { n.fillStyle = 'rgb(58 100 108 / 0.42)'; n.beginPath(); n.ellipse(x + (rnd(i * 9 + d) - 0.5) * a * 2.3, y + 3 + (rnd(i * 7 + d + 4) > 0.5 ? 1 : -1) * a * 0.7, 1.8, 1.3, 0, 0, 7); n.fill() }
    })
  }
  const again = () => {
    Object.assign(kept, fresh())
    old = lidMarks()
    ctx.later(0, () => { redo(); })
  }
  /** The counter as it stands on this visit. */
  const redo = () => {
    endD.hidden = true
    endD.innerHTML = ''
    strip.querySelectorAll<HTMLElement>('.pz-tub').forEach((e, i) => { e.querySelector('span')!.textContent = NAME[kept.order[i]][L] })
    scene = 'rail'
    s = sMin()
    goTo = null
    cidaX = homeX()
    at = -1
    since = atEnd = 0
    moved = false
    heat.fill(0)
    spoke.clear()
    bites = 0
    told = false
    opened = false
    pz.classList.remove('is-moved')
    cake = null
    Object.assign(bx, { lid: 1, yaw: 0, warm: 0, hands: 0 })
    begin()
    if (keys) knob.focus({ preventScroll: true })
  }
  const begin = () => {
    st = 'rail'
    gate()
    cida.be('smile')
    say(kept.visit ? 'startBack' : 'start')
    guide(() => say('hintRail'))
  }

  // ------------------------------------------------ the hand on the box
  let grab: { id: number; x: number; y: number; bx: number; by: number; lid: number; axis: '' | 'lid' | 'turn' | 'slide'; far: boolean } | null = null
  let dragged = -1e4
  boxB.addEventListener('pointerdown', (e) => {
    if (e.button || grab || busy) return
    if (st === 'empty') return grabIt()
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, bx: tb.x, by: tb.y, lid: bx.lid, axis: '', far: false }
    boxB.setPointerCapture(e.pointerId)
    pz.classList.add('is-hand')
  })
  boxB.addEventListener('pointermove', (e) => {
    if (!grab || grab.id !== e.pointerId || busy) return
    const dx = e.clientX - grab.x
    const dy = e.clientY - grab.y
    if (!grab.far) {
      if (Math.hypot(dx, dy) < 7) return
      grab.far = true
      grab.axis = st === 'pass' ? 'slide' : st === 'has' && Math.abs(dx) > Math.abs(dy) ? 'turn' : 'lid'
    }
    const q = pose()
    if (grab.axis === 'slide') {
      tb.x = clamp(grab.bx + dx, sideT() / 2, W - sideT() / 2)
      tb.y = clamp(grab.by + dy, ty + sideT() * 0.32, H - sideT() * 0.4)
      near = tb.y < ty + (H - ty) * 0.42 ? MATES.reduce((a, b) => (Math.abs(seat[a].x - tb.x) < Math.abs(seat[b].x - tb.x) ? a : b)) : null
      MATES.forEach((m) => { them[m].holdTo = m === near ? 0.5 : 0; them[m].be(m === near ? 'smile' : 'look') })
    } else if (grab.axis === 'turn') bx.yaw = clamp(dx / (q.s * 1.1), -1, 1) * Math.PI * 0.9
    // the edge of the lid goes with the finger
    else bx.lid = clamp(grab.lid - dy / (q.s * 1.5))
  })
  const dropped = (e: PointerEvent) => {
    if (!grab || grab.id !== e.pointerId) return
    const h = grab
    grab = null
    pz.classList.remove('is-hand')
    if (!h.far || busy) return
    dragged = performance.now()
    if (h.axis === 'slide') {
      const m = near
      near = null
      if (m && e.type === 'pointerup') return run(() => give(m))
      const [x, y] = middle()
      MATES.forEach((q) => { them[q].holdTo = 0 })
      return run(() => glide(tb, { x, y }, 260))
    }
    if (h.axis === 'turn') return Math.abs(bx.yaw) > 0.9 && e.type === 'pointerup' ? run(() => turn1(Math.sign(bx.yaw))) : run(() => glide(bx, { yaw: 0 }, 240))
    const wasOpen = h.lid > 0.5
    const isOpen = wasOpen ? bx.lid > 0.72 : bx.lid > 0.26
    if (isOpen === wasOpen) return run(() => glide(bx, { lid: wasOpen ? 1 : 0 }, 200))
    run(st === 'shut' ? open1 : st === 'open' ? close1 : st === 'has' ? here1 : st === 'shown' ? put : () => glide(bx, { lid: h.lid }, 200))
  }
  boxB.addEventListener('pointerup', dropped)
  boxB.addEventListener('pointercancel', dropped)
  boxB.addEventListener('click', () => {
    if (performance.now() - dragged < 260 || busy) return
    if (st === 'empty') grabIt()
    else if (st === 'shut') run(open1)
    else if (st === 'open') run(close1)
    else if (st === 'shown') run(put)
    else if (st === 'has') run(here1)
  })
  mates.addEventListener('click', (e) => { const m = (e.target as HTMLElement).closest<HTMLElement>('[data-m]')?.dataset.m as Mate | undefined; if (m && st === 'pass') run(() => give(m)) })

  // ------------------------------------------------ one loop for everything
  const hum = loop('escritorio', 0.1)
  const rub = loop('maquina', 0, { rate: 0.6 })
  let rubbed = 0
  let raf = 0
  let then = performance.now()
  let clock = 0
  let cidaX = 0
  const homeX = () => (p.tall ? W * 0.68 : Math.min(W - 160, 700))
  const cidaY = () => p.top - (p.tall ? 118 : 190) * (p.tall ? 1 : p.u)
  const frame = (now: number) => {
    if (shut) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    if (scrollY > H * 1.05 || document.hidden || !endD.hidden) return
    clock += dt
    if (scene === 'rail') rail(dt)
    vapour = Math.max(bx.lid > 0.5 && cake && !gone.length ? 0.55 : 0, vapour - dt * 0.5)
    const to = lensTo()
    const e = reduced ? 1 : 1 - Math.exp(-dt * 6)
    let still = true
    for (const k of ['x', 'y', 'z', 'fy'] as const) { const d = to[k] - lens[k]; if (Math.abs(d) > (k === 'z' ? 0.002 : 0.3)) { lens[k] += d * e; still = false } else lens[k] = to[k] }
    if (scene === 'table') {
      if (!still) fit()
      const b: [number, number] = [tb.x, tb.y]
      if (st !== 'shown' && !(who && Math.abs(bx.yaw) > 1.5)) for (const m of MATES) them[m].look = [clamp((b[0] - seat[m].x) / 240, -1, 1), 0.8]
      else if (who) for (const m of MATES) if (m !== who) them[m].look = [clamp((seat[who].x - seat[m].x) / 200, -1, 1), 0.3]
    }
    people.forEach((a) => a.step(dt))
    if (scene !== 'rail') paint()
    draw()
    words()
  }
  const rail = (dt: number) => {
    const was = s
    if (goTo !== null && !hold) {
      const d = goTo - s
      const most = (reduced ? 9e9 : (p.tall ? 330 : 760) * dt)
      s += clamp(d * (reduced ? 1 : Math.min(1, dt * 9)), -most, most)
      if (Math.abs(goTo - s) < 0.6) { s = goTo; goTo = null }
    }
    speed += ((s - was) / Math.max(dt, 0.001) - speed) * Math.min(1, dt * 14)
    sway += (-speed * 0.018 - sway) * Math.min(1, dt * 7)
    const v = Math.min(0.12, Math.abs(speed) / 5200)
    if (Math.abs(v - rubbed) > 0.012 || (!v && rubbed)) rub.set((rubbed = v < 0.004 ? 0 : v), 0.15)
    const i = under()
    if (i !== at) {
      at = i
      since = 0
      strip.querySelectorAll('.pz-tub').forEach((e, k) => e.classList.toggle('is-on', k === i))
      knob.setAttribute('aria-valuenow', String(i + 1))
      knob.setAttribute('aria-valuetext', i < 0 ? T.begin[L] : i > 8 ? T.finish[L] : NAME[kept.order[i]][L])
    } else since += dt
    if (i >= 0 && i < 9 && moved && st === 'rail') {
      const id = kept.order[i]
      if (since * 1000 > PASSING) kept.times[id] = Math.min(MOST, (kept.times[id] ?? 0) + dt * 1000)
      if (since > 0.9 && !spoke.has(id)) { spoke.add(id); say(`tub.${id}`); if (id === 'onion' || id === 'chili') hush({ f: 1800, to: 900, q: 0.6, dur: 0.5, vol: 0.05, attack: 0.1 }); else sfx(id === 'corn' || id === 'olive' || id === 'anchovy' ? 'moeda' : id === 'sausage' ? 'vapor' : 'papel', { vol: 0.12, rate: 1.3 }) }
    }
    heat.forEach((h, k) => (heat[k] = h + ((k === i && moved ? clamp(since * 2 - 0.2) : 0) - h) * (reduced ? 1 : Math.min(1, dt * 7))))
    // she walks along on her side
    const x = clamp(clamp(xOf(s), homeX(), p.world - p.tail - 10), cam() + 74, cam() + W - 74)
    const d = x - cidaX
    cidaX += reduced ? d : d * Math.min(1, dt * 3.4)
    cidaX = clamp(cidaX, cam() + 60, cam() + W - 60)
    cida.look = [clamp((xOf(s) - cidaX) / 160, -1, 1), 1]
    strip.style.transform = `translateX(${(-cam()).toFixed(1)}px)`
    knob.style.transform = `translateX(${(s - p.tray / 2).toFixed(1)}px)`
    atEnd = s >= sMax() - 3 && moved ? atEnd + dt : 0
    if (st === 'rail' && !busy && atEnd > (hold ? 0.3 : 0.05)) {
      hold = null
      pz.classList.remove('is-hand')
      guide(null)
      rub.set(0, 0.1)
      rubbed = 0
      run(arrive)
    }
  }
  const draw = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (scene === 'rail') drawRail()
    else if (scene === 'near') drawNear()
    else drawTable()
    if (veil > 0) { g.fillStyle = `rgb(246 236 214 / ${veil})`; g.fillRect(0, 0, W, H) }
  }
  const drawRail = () => {
    const c = cam()
    const back = wall(p.world, p.top, tile(), p.tall ? 2 : 2, Math.min(dpr, 1.5))
    g.drawImage(back, -c, 0, p.world, p.top)
    g.drawImage(hung(p, dpr, L === 'en' ? ['Employee of the month', 'The box'] : ['Destaque do mês', 'A caixa']), -c, 0, p.world, p.top)
    const step = reduced ? 0 : Math.abs(Math.sin(cidaX / 26)) * Math.min(1, Math.abs(speed) / 200) * 5
    cida.draw(g, cidaX - c, cidaY() - step, p.u, { w: 200 * p.u, y: 330 * p.u })
    g.drawImage(counterArt(p, dpr), -c, 0, p.world, H)
    kept.order.forEach((id, i) => {
      const x = p.lead + i * (p.tub + p.gap) - c
      if (x > W + 20 || x + p.tub < -20) return
      const up = p.tubH * 0.35
      const h = heat[i]
      g.fillStyle = 'rgb(60 50 30 / 0.16)'; g.fillRect(x + 3, p.top + p.tubH, p.tub - 6, 6)
      g.drawImage(tubOf(id, p.tub, p.tubH, dpr), x, p.top - up, p.tub, p.tubH + up)
      if (h > 0.02) {
        if (reduced) { g.fillStyle = `rgb(255 246 214 / ${0.24 * h})`; g.fillRect(x, p.top - up * 0.5, p.tub, p.tubH + up * 0.5) } else { g.save(); g.translate(x, p.top); react(g, id, p.tub, p.tubH, clock, h); g.restore() }
      }
    })
    const q: Pose = { x: p.world - p.tail / 2 - c, y: p.top + p.tubH * 0.56, s: p.tall ? 122 : 180, pitch: 0.72, yaw: 0, lid: 1, warm: 0, marks: old, t: clock, calm: reduced }
    if (q.x - q.s < W) drawBox(g, q)
    tray(g, s, p.rail, p.tray, reduced ? 0 : sway)
  }
  const drawNear = () => {
    const c = nearCida()
    g.drawImage(wall(W, Math.ceil(c.top + 6), tile() * 1.25, p.tall ? 2 : 2, Math.min(dpr, 1.5)), 0, 0, W, Math.ceil(c.top + 6))
    cida.draw(g, c.x, c.y, c.u, { w: 150 * c.u, y: (c.top - c.y) + 26 })
    steel(g, W, c.top, H)
    const q = nearPose()
    drawBox(g, q)
    if (cake && bx.lid > 0.4) steam(g, q.x, q.y - q.s * 0.1, q.s * 0.7, q.s * 0.75, clock, vapour, reduced)
    if (cake && bx.lid < 0.1) for (const v of [-0.38, 0.38]) { const [x, y] = spot(q, [v, -0.36, 0.11]); steam(g, x, y, q.s * 0.12, q.s * 0.34, clock + v, 0.7 * bx.warm, reduced) }
    const [, hy] = spot(q, [0, 0.42, 0.05])
    mine(g, q.x, hy, q.s * 0.5 + (p.tall ? 2 : 6), bx.hands * (p.tall ? 0.96 : 1), p.tall ? 0.62 : 0.92)
  }
  const drawTable = () => {
    const back = wall(W, Math.ceil(ty) + 2, tile(), 1, Math.min(2, dpr * 1.3))
    const cam1 = () => { g.translate(W / 2, lens.fy); g.scale(lens.z, lens.z); g.translate(-lens.x, -lens.y) }
    g.save()
    cam1()
    for (const k of [-1, 0, 1]) g.drawImage(back, k * W, 0, W, Math.ceil(ty) + 2)
    if (lens.fy - ty * lens.z > 0) { g.fillStyle = '#f4e9d0'; g.fillRect(-W, -H, W * 3, H + 1) }
    for (const m of MATES) { const a = seat[m]; chair(g, a.x, a.y, a.u) }
    const arm = (m: Mate) => ({ w: sideT() + 6, y: ty + sideT() * 0.46 - seat[m].y })
    for (const m of MATES) { const a = seat[m]; them[m].draw(g, a.x, a.y, a.u, arm(m), 'body') }
    // the warm light of an open box on the face behind it
    if (who && Math.abs(bx.yaw) > 1.5 && bx.lid > 0.1) { const a = seat[who]; const r = g.createRadialGradient(a.x, ty, 0, a.x, ty, 300 * a.u); r.addColorStop(0, `rgb(255 190 80 / ${0.55 * bx.lid})`); r.addColorStop(1, 'rgb(255 190 80 / 0)'); g.fillStyle = r; g.fillRect(a.x - 300 * a.u, ty - 300 * a.u, 600 * a.u, 300 * a.u) }
    tableArt(g, W, ty, H, p.tall)
    for (const m of MATES) {
      const a = seat[m]
      if (kept.done[m] && m !== who) { const y = ty + (p.tall ? 62 : 86); plate(g, a.x, y, 58 * a.u, 0.55); g.save(); g.translate(a.x - 26 * a.u, y - 5 * a.u); g.scale(1, 0.58); g.rotate(-0.4); lay(g, pizza(THEIRS[m]), 66 * a.u, [1, 2, 3, 4, 5, 6, 7]); g.restore() }
    }
    for (const m of MATES) { const a = seat[m]; them[m].draw(g, a.x, a.y, a.u, arm(m), 'arms') }
    g.restore()
    const q = tablePose()
    drawBox(g, q)
    const heated = bx.warm > 0.5 && !!cake
    if (heated && bx.lid > 0.4) steam(g, q.x, q.y - q.s * 0.1, q.s * 0.7, q.s * 0.7, clock, vapour, reduced)
  }

  // ------------------------------------------------ begin
  const refit = () => size()
  addEventListener('resize', refit)
  size()
  cidaX = homeX()
  s = sMin()
  if (kept.stage === 'near') {
    // the language changed with the box already here: it stays as it was
    if (kept.recipe) { cake = kept.recipe; opened = true; bx.hands = 1; bx.warm = 1; st = 'open' } else st = 'empty'
    cida.be('smile')
    cida.look = [0.7, 0.9]
  } else if (kept.stage === 'table') atTable()
  else if (kept.stage === 'rail') { kept.times = {} }
  gate()
  if (kept.stage === 'end') ending(false)
  rail(0)
  draw()
  raf = requestAnimationFrame(frame)
  void document.fonts?.ready.then(() => { if (shut) return; forgetWalls(); fit() })
  void ctx.entered.then(() => {
    if (shut) return
    if (kept.stage === 'rail') begin()
    else if (kept.stage === 'near') say(kept.recipe ? (kept.recipe.kind === 'one' ? `top.${kept.recipe.top[0].id}` : kept.recipe.kind) : 'box')
    else if (kept.stage === 'table') say('table')
  })
  ctx.onEnd(() => {
    shut = true
    time.stop()
    turn++
    line?.stop()
    help?.stop()
    cancelAnimationFrame(raf)
    removeEventListener('resize', refit)
    hum.stop(0.25)
    rub.stop(0.1)
    rings.forEach((f) => f())
  })
}

const ARROW = '<svg viewBox="0 0 40 20" width="40" height="20" aria-hidden="true"><path d="M2 10h33M26 2l9 8-9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

export const view = () => {
  setHere(...HERE)
  const kept = fresh()
  return scpPage({
    id: '458',
    body: (L) => `<section class="pz" data-st="rail" aria-labelledby="pz-h">
      <canvas class="pz-cv" aria-hidden="true"></canvas>
      <div class="pz-strip"><div class="pz-board"><p>${T.today[L]}</p><ul>${[T.rice, T.fish, T.soup].map((f) => `<li><span>${f[L]}</span><i>${T.out[L]}</i></li>`).join('')}</ul><h1 id="pz-h">SCP-458<small>${T.name[L]}</small></h1></div>
        ${kept.order.map((id, i) => `<button type="button" class="pz-tub" data-i="${i}" tabindex="-1" aria-hidden="true"><span>${NAME[id][L]}</span></button>`).join('')}</div>
      <div class="pz-band"><button type="button" class="pz-tray" role="slider" aria-label="${T.tray[L]}" aria-valuemin="0" aria-valuemax="10" aria-valuenow="0" aria-valuetext="${T.begin[L]}"><span>${T.push[L]}${ARROW}</span></button></div>
      <p class="pz-say" aria-hidden="true"></p>
      <p class="pz-sr sr-only" aria-live="polite"></p>
      <div class="pz-mates" hidden>${MATES.map((m) => `<button type="button" data-m="${m}" aria-label="${T.give[L]} ${WHO[m][L]}"><span>${WHO[m][L]}</span></button>`).join('')}</div>
      <button type="button" class="pz-box" hidden></button>
      <button type="button" class="pz-cake" tabindex="-1" aria-label="${T.eat[L]}" hidden></button>
      <form class="pz-pad" hidden autocomplete="off"><label for="pz-ink">${T.pad[L]}</label><input id="pz-ink" type="text" maxlength="26" placeholder="${T.padHint[L]}" aria-label="${T.padSay[L]}" enterkeyhint="done" spellcheck="false"><button type="submit" class="pz-b is-low">${T.padGo[L]}</button></form>
      <div class="pz-act"></div>
      <div class="pz-end" hidden></div>
    </section>`,
    mount: (ctx) => mount(ctx, kept),
    file: FILE,
    ours: OURS,
  })
}
