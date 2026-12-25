// SCP-3740: a real god of the wind who believes everything. The visitor knocks, passes for a god with whatever is in the
// pocket (it cannot fail: what changes is the name he gives), and then has to lose at checkers to the worst player alive,
// because winning costs ten days of mourning. His joy is one wind that moves everything in the room.
import './scp3740.css'
import { scpPage, esc, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere, stuck, type Stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx as play1, voice, type Line } from '../../audio/samples'
import { GONE, Time } from '../scene-time'
import { Ashur, clamp, guard, helmet, mix, suen, type Guard, type Moon } from './scp3740-ashur'
import { Hall, heroPaths, plan, type Plan } from './scp3740-hall'
import { coin, corridor, hands, pencil, type Door } from './scp3740-props'
import { at, his, lay, moves, over, play, TABLES, wayOut, type Board, type Move } from './scp3740-board'
import { FILE, HERE, MORE, nameOf, NAMES, OURS, SAY, SPOT, T, type Key, type Named, type Trick, type Way } from './scp3740-lines'

type Stage = 'door' | 'proof' | 'named' | 'game' | 'suen' | 'mourn' | 'wall'
/** One panel on the wall: what was done, and the name as it was that day. */
interface Panel { t: Trick; k: Named; won?: boolean }
const NAME = '3740.name'
const WALL = '3740.wall'
const WON = '3740.won'
const TRICKS: Trick[] = ['coin', 'thumb', 'pencil', 'switch']

/** What outlives a change of language: how far this visit went. */
interface Kept { stage: Stage; t: Trick; lost: boolean }

function mount(ctx: PageCtx, kept: Kept) {
  /** Every recorded sound of this visit, so that a long bell stops at the door too. */
  let rings: (() => void)[] = []
  const sfx = (...a: Parameters<typeof play1>) => { rings = [...rings.slice(-11), play1(...a)] }
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const wd = $('.wd')
  const cv = $<HTMLCanvasElement>('.wd-cv')
  const g = cv.getContext('2d')!
  const sayP = $('.wd-say')
  const psstP = $('.wd-psst')
  const sr = $('.wd-sr')
  const act = $('.wd-act')
  const skip = $<HTMLButtonElement>('.wd-skip')
  const doorB = $<HTMLButtonElement>('.wd-knock')
  const paper = $('.wd-paper')
  const himB = $<HTMLButtonElement>('.wd-him')
  const lampB = $<HTMLButtonElement>('.wd-lamp')
  const swB = $<HTMLButtonElement>('.wd-sw')
  const guardB = $<HTMLButtonElement>('.wd-guard')
  const spotsD = $('.wd-spots')
  const bd = $('.wd-bd')
  const grid = $('.wd-grid')
  const cal = $('.wd-cal')
  const wallD = $('.wd-wall')
  const prop = Object.fromEntries((['coin', 'pencil', 'thumb'] as const).map((k) => [k, $<HTMLButtonElement>(`.wd-p[data-k=${k}]`)])) as Record<'coin' | 'pencil' | 'thumb', HTMLButtonElement>

  const time = new Time()
  const wait = (ms: number) => time.wait(ms)
  const him = new Ashur(reduced)
  const hall = new Hall(reduced)
  const moon: Moon = { open: 0, tired: 0.8, look: [0, 0], hush: 0, smile: 0 }
  const man: Guard = { helmet: true, look: [-1, 0], tip: 0, lips: 0 }
  let name = getNote<Named | null>(NAME, null)
  if (name && !NAMES[name.t]?.[name.w]?.[name.n]) name = null
  let wall = getNote<Panel[]>(WALL, []).filter((p) => p && TRICKS.includes(p.t) && p.k && NAMES[p.k.t]?.[p.k.w]?.[p.k.n])

  // ------------------------------------------------ the size of things
  /** He stands where his spear still fits. */
  const manAt = (q: Plan) => q.W - Math.max(q.W * 0.055, q.ty * 0.152)
  let W = 0
  let H = 0
  let dpr = 1
  let inHall = false
  let game = false
  /** 0: Ashur alone in the middle. 1: somebody stands beside him. */
  let aside = 0
  let asideTo = 0
  let p: Plan = plan(1000, 800, false, 0)
  let goal: Plan = p
  let boardTop = 400
  let door: Door = { x: 0, y: 0, w: 1, h: 1 }
  let opened = 0
  /** The step through the door: the picture grows into its light. */
  let enter = 0
  const target = (): Plan => {
    const q = plan(W, H, game, boardTop)
    if (asideTo && !game) {
      const u = q.u * (q.tall ? 0.8 : 0.94)
      return { ...q, u, ax: W * (q.tall ? 0.69 : 0.665), ay: q.ty - 400 * u }
    }
    return q
  }
  const size = () => {
    const r = wd.getBoundingClientRect()
    W = Math.round(r.width)
    H = Math.round(r.height)
    dpr = Math.min(2, devicePixelRatio || 1)
    cv.width = W * dpr
    cv.height = H * dpr
    const tall = W < 760 || W < H * 0.9
    wd.classList.toggle('is-tall', tall)
    // the board first: the room is arranged around it
    const sq = tall ? Math.min(44, Math.floor((W - 6) / 8)) : clamp(Math.floor((H * 0.6 - 60) / 8), 40, 64)
    wd.style.setProperty('--sq', `${sq}px`)
    const lean = tall ? 0 : 1
    const full = sq * 8 + (tall ? 44 : 60)
    boardTop = H - (tall ? 8 : 20) - full * (lean ? 0.89 : 1)
    const dw = tall ? Math.min(W * 0.4, 190) : Math.min(250, W * 0.18)
    const dh = tall ? clamp(H - 512, 164, dw * 1.9) : Math.min(H * 0.56, dw * 1.95)
    door = { x: (tall ? W * 0.4 : W * 0.49) - dw / 2, y: tall ? 206 : H * 0.8 - dh, w: dw, h: dh }
    wd.style.setProperty('--post', `${door.x + dw * 1.8 + dh * 0.17}px`)
    doorB.style.cssText = `left:${door.x}px;top:${door.y}px;width:${dw}px;height:${dh}px`
    wd.style.setProperty('--floor', `${door.y + door.h}px`)
    goal = target()
    p = { ...goal }
    hall.move(p)
    place()
    if (sayP.textContent) fit()
  }
  /** Everything that can be touched sits over what is drawn. */
  const place = () => {
    const box = (e: HTMLElement, x: number, y: number, w: number, h: number) => { e.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px` }
    const q = goal
    box(himB, q.ax - 118 * q.u, q.ay - 150 * q.u, 236 * q.u, 340 * q.u)
    const l = hall.lampAt(q)
    const k = q.tall ? 0.7 : 1
    box(lampB, l[0] - 40 * k, l[1] - 94 * k, 80 * k, 104 * k)
    const s = hall.sw(q)
    box(swB, s[0] - 24, s[1] - 30, 48, 60)
    box(guardB, manAt(q) - 62, q.ty - q.ty * 0.66, 124, q.ty * 0.64)
    spotsD.innerHTML = hall.spots(q).map((o) => `<button type="button" data-spot="${o.k}" aria-label="${SPOT[o.k][L]}" style="left:${o.x.toFixed(0)}px;top:${o.y.toFixed(0)}px;width:${o.w.toFixed(0)}px;height:${o.h.toFixed(0)}px"></button>`).join('')
    wd.style.setProperty('--ty', `${q.ty}px`)
    homes()
    gate()
  }

  // ------------------------------------------------ what is in the pocket
  const pocket = { coin: { x: 0, y: 0, e: 1 }, pencil: { x: 0, y: 0, a: -0.12 }, thumb: { x: 0, y: 0 } }
  const home = { coin: [0, 0], pencil: [0, 0], thumb: [0, 0] } as Record<'coin' | 'pencil' | 'thumb', [number, number]>
  let ps = 1
  /** Which props lie on the table now. */
  let shown: Trick[] = []
  let used = false
  const homes = () => {
    const q = goal
    const deep = H - q.ty
    ps = q.tall ? 0.64 : clamp(deep / 270, 0.7, 1)
    home.coin = q.tall ? [Math.max(74, W * 0.17), q.ty + 58] : [W / 2 - 330 * ps, q.ty + deep * 0.42]
    home.pencil = q.tall ? [W * 0.8, q.ty + 74] : [W / 2 + 330 * ps, q.ty + deep * 0.42]
    home.thumb = q.tall ? [W * 0.5, q.ty + deep * 0.5] : [W / 2 + 6, q.ty + deep * 0.36]
    if (shown.length === 1) for (const k of ['coin', 'pencil', 'thumb'] as const) home[k][0] = W / 2 + (k === 'thumb' ? 6 : 0)
    if (!hold) for (const k of ['coin', 'pencil', 'thumb'] as const) {
      if (used && shown.length > 1) continue
      const o = pocket[k]
      if (k === 'thumb') o.x = o.y = 0
      else [o.x, o.y] = home[k]
    }
    const b = (k: 'coin' | 'pencil' | 'thumb', w: number, h: number, dy = 0) => {
      const [x, y] = home[k]
      prop[k].style.cssText = `left:${(x - w / 2).toFixed(1)}px;top:${(y - h / 2 + dy).toFixed(1)}px;width:${w}px;height:${h}px`
    }
    b('coin', 84, 76)
    b('pencil', q.tall ? 132 : 200, 64)
    b('thumb', 230 * ps + 20, 150 * ps + 12, 20 * ps)
  }

  // ------------------------------------------------ his voice, the guard's, and what is read
  let line: Line | null = null
  const hushed = () => {
    line?.stop()
    line = null
  }
  let turn = 0
  /** Somebody is speaking and the table waits. */
  let busy = false
  let next: (() => void) | null = null
  const fit = () => {
    const loud = sayP.classList.contains('is-loud') || sayP.classList.contains('is-name')
    const moonly = sayP.dataset.who === 'suen'
    const q = goal
    const two = asideTo > 0
    const top = q.ay + (q.tall ? 128 : 150) * q.u
    const room = q.ty - 6 - top
    const mx = Math.min(W - (q.tall ? 20 : 60), two && !q.tall ? W * 0.52 : loud ? 1240 : 920)
    const cx = two && !q.tall ? clamp(moonly ? sx() : q.ax, mx / 2 + 24, W - mx / 2 - 24) : W / 2
    const hi = loud ? Math.min(q.tall ? 58 : 118, room * 0.94) : q.tall ? 25 : 36
    const lo = q.tall ? 17 : 22
    sayP.style.maxWidth = `${mx}px`
    let f = hi
    for (; f > lo; f -= 1.5) {
      sayP.style.fontSize = `${f}px`
      if (sayP.offsetHeight <= room && sayP.scrollWidth <= mx + 1) break
    }
    sayP.style.left = `${cx}px`
    sayP.style.bottom = `${H - q.ty + 6}px`
  }
  const quiet = () => {
    sayP.textContent = ''
    sayP.className = 'wd-say'
    delete sayP.dataset.who
  }
  const write = (t: string, cls: string, who: string) => {
    sayP.className = `wd-say ${cls}`
    sayP.dataset.who = who
    // two words never part in the middle of a shout
    // a name has a head, and then everything he added to it
    const cut = cls === 'is-name' ? t.indexOf(', ') : -1
    sayP.innerHTML = cut < 0 ? `<span>${esc(t)}</span>` : `<span>${esc(t.slice(0, cut))},</span> <small>${esc(t.slice(cut + 2))}</small>`
    fit()
  }
  let mouth: 'ashur' | 'guard' | 'suen' | null = null
  /** Shows a line and speaks it. Resolves when it was heard, read, or passed over. */
  const say = async (k: Key, o: { free?: boolean } = {}): Promise<void> => {
    const me = ++turn
    const s = SAY[k]
    const t = s.t[L]
    hushed()
    next?.()
    mouth = s.who
    if (s.who === 'guard') {
      if (goal.tall && game) quiet()
      psstP.querySelector('p')!.textContent = t
      psstP.querySelector('.wd-back')?.remove()
      psstP.hidden = false
    } else {
      if (!psstP.querySelector('button') || !o.free) psstP.hidden = true
      write(t, 'loud' in s ? 'is-loud' : '', s.who)
    }
    sr.textContent = `${s.who === 'ashur' ? T.ashur[L] : s.who === 'suen' ? T.suen[L] : T.guard[L]}: ${t}`
    if (!o.free) {
      busy = true
      gate()
    }
    const heard = new Promise<void>((ok) => (next = ok))
    const read = 900 + t.length * ('loud' in s ? 46 : 54)
    const spoken = (async () => {
      const v = await voice(`3740.${k}`)
      if (me !== turn) return v.stop()
      line = v
      if (!v.on) return wait(read)
      await v.done
      if (me === turn) await wait(260)
    })()
    try {
      await Promise.race([heard, spoken])
    } finally {
      spoken.catch(() => {})
      if (me === turn) {
        hushed()
        mouth = null
        next = null
        if (!o.free) busy = false
        if (!time.dead) gate()
      }
    }
    if (time.dead) throw GONE
  }
  const psst = (k: Key, button?: { t: string; bare?: boolean; f(): void }) => {
    time.also(say(k, { free: true }))
    if (button) {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'wd-b wd-back'
      b.innerHTML = `${button.bare ? '' : '<i aria-hidden="true"></i>'}${esc(button.t)}`
      b.addEventListener('click', button.f)
      psstP.append(b)
    }
  }
  skip.addEventListener('click', () => next?.())
  sayP.addEventListener('click', () => next?.())

  // ------------------------------------------------ the wind
  const fire = loop('fogo', 0)
  const air = loop('vento', 0)
  const room = loop('ventilacao', 0.12)
  let airNow = 0
  let mourning = 0
  const gust = (k: number, dir = -1) => {
    hall.gust(k, dir)
    if (k > 0.5) cap({ en: 'a gust of wind', 'pt-BR': 'uma rajada de vento' }, dir * 0.4)
    hush({ f: 300, to: 1100, q: 0.5, dur: 0.5, vol: 0.05 + 0.06 * k, attack: 0.12, pan: -dir * 0.4 })
    if (k > 0.9) sfx('tecido', { vol: 0.4, pan: dir * 0.4 })
    if (k > 0.9 && man.helmet && inHall) {
      man.helmet = false
      hall.loseHelmet(goal.tall ? W - 30 : manAt(goal), goal.tall ? goal.ty - 40 : goal.ty * 0.2, goal.tall ? 0.6 : 0.8)
      psstP.classList.add('is-bare')
      ctx.later(900, () => { sfx('metal', { vol: 0.35, pan: -0.5 }); cap({ en: 'a helmet lands in the corner', 'pt-BR': 'um capacete cai no canto' }, -0.6) })
    }
  }

  // ------------------------------------------------ who may be touched now
  let free = false
  const gate = () => {
    const st = wd.dataset.st
    const idle = free && !busy
    const hallway = inHall && st !== 'wall'
    for (const e of [himB, lampB, swB, guardB]) e.hidden = !hallway
    guardB.hidden ||= goal.tall
    spotsD.hidden = !hallway || st === 'mourn'
    himB.disabled = !(idle || st === 'mourn')
    lampB.disabled = !idle || st === 'mourn'
    swB.disabled = !idle || !['proof', 'named', 'show'].includes(st ?? '')
    guardB.disabled = !idle
    spotsD.querySelectorAll('button').forEach((b) => (b.disabled = !idle))
    for (const k of ['coin', 'pencil', 'thumb'] as const) {
      prop[k].hidden = !shown.includes(k)
      prop[k].disabled = !(idle && (st === 'proof' || st === 'show')) || (used && !(k === 'thumb' && apart))
    }
    prop.thumb.classList.toggle('is-off', apart)
    wd.classList.toggle('is-free', idle)
    skip.hidden = !busy
    if (keys) follow()
  }
  // ------------------------------------------------ whoever plays with the keyboard is never left without a place
  let keys = false
  let following = 0
  const follow = () => {
    clearTimeout(following)
    following = ctx.later(90, () => {
      const a = document.activeElement as HTMLButtonElement | null
      if (scrollY > H * 0.6 || (a && a !== document.body && !(wd.contains(a) && (a.disabled || a.closest('[hidden]') || a.getAttribute('aria-disabled') === 'true')))) return
      const st = wd.dataset.st
      const e = busy ? skip : st === 'proof' || st === 'show' ? [prop.coin, prop.pencil, prop.thumb].find((b) => !b.hidden && !b.disabled) : st === 'named' ? act.querySelector<HTMLElement>('.wd-b') : st === 'play' ? grid.querySelector<HTMLElement>('.is-can') : st === 'mourn' ? cal.querySelector<HTMLElement>('button') : null
      if (e && !e.closest('[hidden]')) e.focus({ preventScroll: true })
    })
  }
  wd.addEventListener('keydown', () => (keys = true))
  wd.addEventListener('pointerdown', () => (keys = false))
  // coming back from the file by Tab: the whole scene, not its last strip
  wd.addEventListener('focusin', (e) => {
    if (scrollY > 0 && (e.target as HTMLElement).matches(':focus-visible')) scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  })
  const go = (s: string) => {
    wd.dataset.st = s
    gate()
  }
  let help: Stuck | null = null
  const guide = (f: ((n: number) => void) | null, after = 11, times = 3) => {
    help?.stop()
    help = f ? stuck(f, { after, times, when: () => free && !busy && !hold && scrollY < innerHeight * 0.5 }) : null
  }

  // ------------------------------------------------ dragging, one to one
  let hold: { k: string; x: number; y: number; ox: number; oy: number; id: number; far: boolean } | null = null
  let dragged = -1e4
  const real = () => performance.now() - dragged > 260
  const where = (e: PointerEvent): [number, number] => {
    const r = cv.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const drag = (el: HTMLElement, k: string, o: { from(): [number, number]; move(x: number, y: number): void; drop(x: number, y: number): void }) => {
    el.addEventListener('pointerdown', (e) => {
      if (e.button || hold || (el as HTMLButtonElement).disabled) return
      const [x, y] = where(e)
      const [ox, oy] = o.from()
      hold = { k, x, y, ox, oy, id: e.pointerId, far: false }
      el.setPointerCapture(e.pointerId)
      wd.classList.add('is-hand')
    })
    el.addEventListener('pointermove', (e) => {
      if (!hold || hold.id !== e.pointerId || hold.k !== k) return
      const [x, y] = where(e)
      if (Math.hypot(x - hold.x, y - hold.y) > 6) hold.far = true
      if (hold.far) o.move(hold.ox + x - hold.x, hold.oy + y - hold.y)
    })
    const end = (e: PointerEvent) => {
      if (!hold || hold.id !== e.pointerId || hold.k !== k) return
      const h = hold
      hold = null
      wd.classList.remove('is-hand')
      if (!h.far) return
      dragged = performance.now()
      const [x, y] = where(e)
      o.drop(h.ox + x - h.x, h.oy + y - h.y)
    }
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
  }
  /** Moves numbers of an object, softly, and dies with the scene. */
  const glide = <O extends object>(o: O, to: Partial<Record<keyof O, number>>, ms: number) => {
    const from = { ...o } as Record<keyof O, number>
    let k = 0
    return time.frames((dt) => {
      k = reduced ? 1 : Math.min(1, k + (dt * 1000) / ms)
      const e = k * k * (3 - 2 * k)
      for (const q in to) (o as Record<string, number>)[q] = mix(from[q], to[q]!, e)
      return k >= 1
    })
  }

  // ------------------------------------------------ the tricks. None of them can fail.
  let tell: ((r: [Trick, Way]) => void) | null = null
  const done = (t: Trick, w: Way) => {
    if (!tell) return
    const f = tell
    tell = null
    guide(null)
    f([t, w])
  }
  const eager = () => { him.be('see'); help?.ok() }
  let nudged = false
  /** Barely moved: he thinks he blinked. */
  const nearly = () => {
    him.be('wait')
    if (nudged) return
    nudged = true
    time.also(say('almost', { free: true }))
  }
  // the coin
  let inEar = false
  const toEar = (x: number, y: number) => {
    const e = him.ear(p.ax, p.ay, p.u)
    return Math.hypot(x - e[0], y - e[1]) < Math.max(46, 74 * p.u)
  }
  const coinAt = (x: number, y: number) => {
    const c = pocket.coin
    c.x = x
    c.y = y
    if (him.mood !== 'see') eager()
    if (!inEar && toEar(x, y)) {
      inEar = true
      sfx('moeda', { vol: 0.35, rate: 1.25, pan: 0.2 })
    }
  }
  const coinFalls = async () => {
    const c = pocket.coin
    const floor = clamp(c.y, goal.ty + 46 * ps, H - 54 * ps)
    let vy = -60
    let bounces = 0
    used = true
    gate()
    await time.frames((dt) => {
      if (reduced) { c.y = floor; return true }
      vy += 2600 * dt
      c.y += vy * dt
      c.x += (W * 0.5 - c.x) * dt * 0.25
      c.e = Math.cos(performance.now() / 60)
      if (c.y < floor) return false
      c.y = floor
      vy *= -0.36
      sfx('moeda', { vol: 0.4 / (bounces + 1) })
      return ++bounces > 3
    })
    c.e = 1
  }
  drag(prop.coin, 'coin', {
    from: () => [pocket.coin.x, pocket.coin.y],
    move: coinAt,
    drop: (x, y) => {
      if (inEar) return finishEar()
      if (Math.hypot(x - home.coin[0], y - home.coin[1]) < 60) {
        time.also(glide(pocket.coin, { x: home.coin[0], y: home.coin[1] }, 260))
        return nearly()
      }
      time.also(coinFalls())
      done('coin', 1)
    },
  })
  const finishEar = () => {
    used = true
    gate()
    time.also(glide(pocket.coin, { x: goal.ax + (goal.tall ? 0 : 120) * goal.u, y: goal.ty + 50 * ps }, 520))
    done('coin', 0)
  }
  prop.coin.addEventListener('click', () => {
    if (!real() || used) return
    used = true
    eager()
    gate()
    time.also((async () => {
      const e = him.ear(goal.ax, goal.ay, goal.u)
      await glide(pocket.coin, { x: e[0], y: e[1] }, 620)
      sfx('moeda', { vol: 0.35, rate: 1.25 })
      await wait(260)
      finishEar()
    })())
  })
  // the pencil
  const pencilAt = (x: number, y: number) => {
    const o = pocket.pencil
    o.x = x
    o.y = y
    const k = clamp((y - home.pencil[1]) / (H - home.pencil[1]))
    o.a = mix(-0.12, Math.PI / 2, clamp(k * 1.9))
    if (him.mood !== 'see') eager()
  }
  const eat = async (way: Way) => {
    used = true
    gate()
    const o = pocket.pencil
    sfx('papel', { vol: 0.2, rate: 1.4 })
    // half of it always shows; he is looking at the visitor's face
    await glide(o, { y: way ? H - 34 * ps : H + 130, a: Math.PI / 2 }, 420)
    hush({ f: 700, to: 260, q: 2, dur: 0.16, vol: 0.07 })
    done('pencil', way)
  }
  drag(prop.pencil, 'pencil', {
    from: () => [pocket.pencil.x, pocket.pencil.y],
    move: pencilAt,
    drop: (_x, y) => {
      if (y > H - 24) return time.also(eat(0))
      if (y > home.pencil[1] + 34) return time.also(eat(1))
      time.also(glide(pocket.pencil, { x: home.pencil[0], y: home.pencil[1], a: -0.12 }, 280))
      nearly()
    },
  })
  prop.pencil.addEventListener('click', () => {
    if (!real() || used) return
    eager()
    time.also(eat(0))
  })
  // the thumb
  let apart = false
  let apartAt = 0
  let pulls = 0
  const off = () => {
    if (apart) return
    apart = true
    used = true
    pulls++
    apartAt = performance.now()
    him.be('dread')
    sfx('tecido', { vol: 0.25, rate: 1.4 })
    prop.thumb.setAttribute('aria-label', T.thumbBack[L])
    time.also(say('thumbOff', { free: true }))
    const mine = pulls
    ctx.later(5200, () => apart && mine === pulls && !busy && psst('hintThumb'))
    gate()
  }
  const on = () => {
    if (!apart) return
    apart = false
    sfx('botao', { vol: 0.35, rate: 0.8 })
    prop.thumb.setAttribute('aria-label', T.thumbSay[L])
    const late = performance.now() - apartAt > 4200
    done('thumb', late ? 1 : 0)
    gate()
  }
  const thumbAt = (x: number, y: number) => {
    const r = Math.hypot(x, y)
    const m = 190
    const k = r > m ? m / r : 1
    pocket.thumb.x = x * k
    pocket.thumb.y = y * k
    if (!apart && him.mood !== 'see') eager()
    if (r > 44) off()
    else if (apart && r < 16) {
      pocket.thumb.x = pocket.thumb.y = 0
      hold = null
      dragged = performance.now()
      wd.classList.remove('is-hand')
      on()
    }
  }
  drag(prop.thumb, 'thumb', {
    from: () => [pocket.thumb.x, pocket.thumb.y],
    move: thumbAt,
    // close to its place it fits by itself; far away it waits in the hand
    drop: (x, y) => {
      if (Math.hypot(x, y) < 40) {
        time.also(glide(pocket.thumb, { x: 0, y: 0 }, 160))
        if (apart) on()
        else nearly()
      }
    },
  })
  prop.thumb.addEventListener('click', () => {
    if (!real()) return
    if (!apart) {
      eager()
      time.also(glide(pocket.thumb, { x: 128, y: -26 }, 420).then(off))
    } else time.also(glide(pocket.thumb, { x: 0, y: 0 }, 320).then(on))
  })
  // the switch
  let swLock = 0
  let swTimer = 0
  swB.addEventListener('click', () => {
    if (performance.now() < swLock) return
    swLock = performance.now() + 1000
    const dark = hall.stripTo > 0.5
    hall.stripTo = dark ? 0 : 1
    sfx('botao', { vol: 0.5 })
    cap(dark ? { en: 'the light goes out', 'pt-BR': 'a luz se apaga' } : { en: 'the light comes on', 'pt-BR': 'a luz se acende' })
    swB.setAttribute('aria-pressed', String(!dark))
    if (!tell) return void him.be(dark ? 'awe' : 'laugh')
    help?.ok()
    clearTimeout(swTimer)
    if (dark) {
      him.be('see')
      swTimer = ctx.later(2600, () => done('switch', 0))
    } else done('switch', 1)
  })

  // ------------------------------------------------ everything else in the room answers too
  let pokes = getNote('3740.poke', 0)
  const chat = (k: Key, mood: Parameters<Ashur['be']>[0] = 'tell') => {
    help?.ok()
    him.be(mood)
    time.also(say(k, { free: true }).then(() => him.mood === mood && free && him.be(wd.dataset.st === 'proof' ? 'wait' : 'rest')))
  }
  let sighs = 0
  himB.addEventListener('click', () => {
    if (wd.dataset.st === 'mourn') {
      if (busy || mouth) return
      hall.gust(0.5)
      return time.also(say((['sigh1', 'sigh2', 'sigh3'] as const)[sighs++ % 3], { free: true }))
    }
    gust(0.45, pokes % 2 ? 1 : -1)
    chat((['poke2', 'poke1', 'poke3'] as const)[pokes++ % 3], pokes % 2 ? 'whisper' : 'laugh')
    setNote('3740.poke', pokes % 3)
  })
  let claps = 0
  const clap = () => {
    him.be('laugh', { lx: -30, ly: 232, la: -0.7, lf: 0, rx: 30, ry: 232, ra: Math.PI + 0.7, rf: 0, open: 0.6 })
    ctx.later(200, () => {
      hush({ f: 1500, to: 900, q: 0.8, dur: 0.07, vol: 0.2 })
      hall.lampTo = hall.lampTo ? 0 : 1
      sfx('botao', { vol: 0.2, rate: 1.4 })
    })
  }
  let lampLock = 0
  lampB.addEventListener('click', () => {
    if (performance.now() < lampLock) return
    lampLock = performance.now() + 1000
    clap()
    chat(wall.length || claps++ ? 'lampAgain' : 'lampOn', him.mood)
  })
  guardB.addEventListener('click', () => {
    help?.ok()
    man.look = [-0.4, 0.3]
    psst('guardHi')
  })
  let clothTimer = 0
  spotsD.addEventListener('click', (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>('[data-spot]')?.dataset.spot
    if (!k) return
    if (k.startsWith('torch')) {
      hall.flareTorch(k === 'torch0' ? 0 : 1)
      hush({ f: 500, to: 1400, q: 0.6, dur: 0.35, vol: 0.1, attack: 0.08 })
      return chat('torch', 'ouch')
    }
    if (k === 'idol') {
      hall.liftTo = 1
      gust(0.4, 1)
      clearTimeout(clothTimer)
      clothTimer = ctx.later(4600, () => (hall.liftTo = 0))
      sfx('tecido', { vol: 0.4, pan: 0.6 })
      return chat('idol', 'whisper')
    }
    if (k === 'eleanora') {
      ;[0, 230, 460].forEach((ms) => ctx.later(ms, () => hush({ f: 1500, to: 900, q: 0.8, dur: 0.07, vol: 0.16 })))
      ctx.later(700, () => {
        hall.rain = 2.6
        sfx('agua', { vol: 0.3 })
        cap({ en: 'the sprinklers come on', 'pt-BR': 'os borrifadores do teto ligam' })
      })
    }
    chat(k as 'ulmar' | 'eleanora' | 'maltheus', k === 'eleanora' ? 'awe' : 'tell')
  })

  // ------------------------------------------------ the board
  interface Stone { id: number; you: boolean; sq: string | null; el: HTMLElement }
  let stones: Stone[] = []
  let board: Board = {}
  let sel: Stone | null = null
  let legal: Move[] = []
  let answer: ((m: Move | 'back') => void) | null = null
  let dead = 0
  const put = (s: Stone) => {
    if (!s.sq) return
    const [x, y] = at(s.sq)
    s.el.style.setProperty('--x', String(x))
    s.el.style.setProperty('--y', String(7 - y))
    s.el.setAttribute('aria-label', `${s.you ? T.mine[L] : T.his[L]} ${s.sq}`)
  }
  const setTable = (t: (typeof TABLES)[number]) => {
    board = lay(t)
    grid.querySelectorAll('.wd-stone, .wd-to').forEach((e) => e.remove())
    dead = 0
    stones = Object.entries(board).map(([sq, who], id) => {
      const you = who === 'you'
      const el = document.createElement(you ? 'button' : 'span')
      el.className = `wd-stone ${you ? 'is-you' : 'is-he'}`
      if (you) (el as HTMLButtonElement).type = 'button'
      else el.setAttribute('role', 'img')
      el.innerHTML = '<i></i>'
      grid.append(el)
      const s: Stone = { id, you, sq, el }
      put(s)
      if (you) bindStone(s)
      return s
    })
  }
  const on2 = (sq: string) => stones.find((s) => s.sq === sq)!
  const lights = () => {
    grid.querySelectorAll('.wd-to').forEach((e) => e.remove())
    for (const s of stones) if (s.you) {
      const can = !!answer && !!s.sq && legal.some((m) => m.from === s.sq)
      s.el.classList.toggle('is-can', can)
      s.el.classList.toggle('is-sel', s === sel)
      s.el.setAttribute('aria-disabled', String(!can))
      ;(s.el as HTMLButtonElement).tabIndex = s.sq && answer ? 0 : -1
    }
    if (!sel || !answer) return
    for (const m of legal.filter((q) => q.from === sel!.sq)) {
      const to = m.path[m.path.length - 1]
      const [x, y] = at(to)
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'wd-to'
      b.dataset.to = to
      b.style.setProperty('--x', String(x))
      b.style.setProperty('--y', String(7 - y))
      b.setAttribute('aria-label', `${T.to[L]} ${to}${m.took.length ? `, ${T.takes[L]} ${m.took.join(', ')}` : ''}`)
      b.addEventListener('click', () => choose(m))
      b.addEventListener('keydown', (e) => {
        const all = [...grid.querySelectorAll<HTMLElement>('.wd-to')]
        if (e.key.startsWith('Arrow')) {
          e.preventDefault()
          all[(all.indexOf(b) + 1) % all.length].focus({ preventScroll: true })
        }
        if (e.key === 'Escape') sel?.el.focus({ preventScroll: true })
      })
      grid.append(b)
    }
  }
  const choose = (m: Move) => {
    if (!answer || busy) return
    const f = answer
    answer = null
    sel = null
    help?.ok()
    f(m)
  }
  /** A stone that cannot go: the edge of the board says why. */
  const refuse = (s: Stone) => {
    if (!answer) return
    help?.miss()
    s.el.classList.remove('is-no')
    void s.el.offsetWidth
    s.el.classList.add('is-no')
    if (legal[0]?.took.length) {
      const e = $('.wd-e2')
      e.classList.remove('is-lit')
      void e.offsetWidth
      e.classList.add('is-lit')
    }
  }
  const pick = (s: Stone) => {
    if (!answer || busy || !s.sq) return false
    if (!legal.some((m) => m.from === s.sq)) {
      refuse(s)
      return false
    }
    sel = s
    sfx('botao', { vol: 0.18, rate: 0.7 })
    lights()
    return true
  }
  function bindStone(s: Stone) {
    const el = s.el
    let got: { x: number; y: number; id: number; ghost: HTMLElement | null; far: boolean } | null = null
    el.addEventListener('pointerdown', (e) => {
      if (e.button || got || !pick(s)) return
      got = { x: e.clientX, y: e.clientY, id: e.pointerId, ghost: null, far: false }
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (!got || got.id !== e.pointerId) return
      const x = e.clientX - got.x
      const y = e.clientY - got.y
      if (!got.far && Math.hypot(x, y) < 6) return
      got.far = true
      if (!got.ghost) {
        const r = el.getBoundingClientRect()
        const o = wd.getBoundingClientRect()
        got.ghost = document.createElement('span')
        got.ghost.className = 'wd-ghost'
        got.ghost.style.cssText = `left:${r.left - o.left}px;top:${r.top - o.top}px;width:${r.width}px;height:${r.height}px`
        got.ghost.innerHTML = '<i></i>'
        wd.append(got.ghost)
        el.classList.add('is-up')
      }
      got.ghost.style.transform = `translate(${x}px, ${y}px)`
      const n = nearest(got.ghost)
      grid.querySelectorAll('.wd-to').forEach((q) => q.classList.toggle('is-over', q === n))
    })
    const nearest = (gh: HTMLElement) => {
      const r = gh.getBoundingClientRect()
      let best: HTMLElement | null = null
      let d = r.width * 0.85
      grid.querySelectorAll<HTMLElement>('.wd-to').forEach((q) => {
        const a = q.getBoundingClientRect()
        const k = Math.hypot(a.left + a.width / 2 - r.left - r.width / 2, a.top + a.height / 2 - r.top - r.height / 2)
        if (k < d) { d = k; best = q }
      })
      return best as HTMLElement | null
    }
    const end = (e: PointerEvent) => {
      if (!got || got.id !== e.pointerId) return
      const was = got
      got = null
      if (!was.ghost) return
      dragged = performance.now()
      const n = e.type === 'pointerup' ? nearest(was.ghost) : null
      was.ghost.remove()
      if (n) {
        const m = legal.find((q) => q.from === s.sq && q.path[q.path.length - 1] === n.dataset.to)
        if (m) {
          // it is already there: no second trip
          el.classList.add('is-now')
          ctx.later(60, () => el.classList.remove('is-now', 'is-up'))
          s.el.style.setProperty('--x', String(at(n.dataset.to!)[0]))
          s.el.style.setProperty('--y', String(7 - at(n.dataset.to!)[1]))
          return choose(m)
        }
      }
      el.classList.remove('is-up')
      help?.miss()
    }
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    el.addEventListener('click', (e) => {
      if (!real()) return
      // from the keyboard there was no pointerdown, so it is picked here and the focus goes to the first lit square
      if (e.detail === 0 && pick(s)) grid.querySelector<HTMLElement>('.wd-to')?.focus({ preventScroll: true })
    })
  }
  const move = async (m: Move) => {
    const s = on2(m.from)
    s.sq = null
    board = play(board, m)
    for (let i = 0; i < m.path.length; i++) {
      s.sq = m.path[i]
      put(s)
      if (!s.you) {
        gust(0.34, i % 2 ? 1 : -1)
        s.el.classList.add('is-blown')
      }
      await wait(reduced ? 60 : 330)
      s.el.classList.remove('is-blown')
      sfx('botao', { vol: 0.35, rate: 0.62 })
      if (m.took[i]) {
        const t = on2(m.took[i])
        t.sq = null
        t.el.classList.add(t.you ? 'is-away' : 'is-out')
        if (!t.you) t.el.style.setProperty('--n', String(dead++))
        sfx('moeda', { vol: 0.25, rate: 0.6 })
        await wait(reduced ? 60 : 220)
      }
    }
    sr.textContent = `${s.you ? T.you[L] : T.he[L]}: ${T.moved[L]} ${s.sq}${m.took.length ? `, ${T.took[L]} ${m.took.join(', ')}` : ''}`
  }
  let tale = 0
  const TALES = ['tale1', 'tale2', 'tale3', 'tale4', 'tale5'] as const
  /** One table. True when he won, which is what everybody needs. */
  const table = async (t: (typeof TABLES)[number]): Promise<boolean> => {
    setTable(t)
    bd.hidden = false
    lights()
    let safe: { board: Board; sq: (string | null)[] } | null = null
    let warned = false
    let taken = 0
    for (;;) {
      if (over(board, 'you')) return true
      legal = moves(board, 'you')
      const out = wayOut(board)
      if (out) safe = { board, sq: stones.map((s) => s.sq) }
      go('play')
      free = true
      let said = 0
      const m = await new Promise<Move | 'back'>((ok) => {
        answer = ok
        lights()
        gate()
        guide((n) => {
          if (n === 0) psst('hintLose')
          else if (out) {
            psst('hintThis')
            on2(out.m.from)?.el.classList.add('is-hint')
          }
        }, 13, 3)
        if (!out && safe && !(warned && said++)) {
          warned = true
          // it is almost never one of his that is missing, so the guard only says so when it is
          const gone = Object.values(safe.board).filter((q) => q === 'he').length > Object.values(board).filter((q) => q === 'he').length
          psst(gone ? 'hintWin' : 'hintBack', { t: T[gone ? 'back' : 'undo'][L], bare: !gone, f: () => { const f = answer; answer = null; f?.('back') } })
        }
      })
      guide(null)
      free = false
      sel = null
      psstP.hidden = true
      stones.forEach((s) => s.el.classList.remove('is-hint'))
      go('his')
      lights()
      if (m === 'back' && safe) {
        // the stones simply walk back, in front of him. He sees a resurrection.
        board = safe.board
        const was = safe.sq
        stones.forEach((s, i) => { s.sq = was[i]; s.el.classList.remove('is-out', 'is-away'); put(s) })
        dead = stones.filter((s) => !s.you && !s.sq).length
        taken = 0
        hall.fireTo = 1
        him.be('awe')
        gust(0.8)
        note({ f: 392, to: 784, type: 'triangle', dur: 0.5, vol: 0.05, attack: 0.05 })
        await say('risen')
        him.be('tell')
        continue
      }
      if (m === 'back') continue
      him.look = [0, 280]
      await move(m)
      if (m.took.length) {
        taken += m.took.length
        hall.fireTo = Math.max(0.45, 1 - taken * 0.22)
        him.be('ouch')
        note({ f: 220, to: 185, type: 'triangle', dur: 0.5, vol: 0.05 })
        if (Object.values(board).includes('he')) await say(taken > 1 ? 'lost2' : 'lost1')
      }
      const h = his(board)
      if (!h) return false
      him.look = [-170, -40]
      him.be(tale % 2 ? 'tell2' : 'tell')
      // he plays in the middle of the story, without looking: “there, I played” is true when he says it
      const story = say(TALES[tale++ % TALES.length])
      story.catch(() => {})
      await Promise.race([story, wait(2300)])
      him.be('flick')
      await wait(reduced ? 80 : 240)
      await move(h)
      if (!h.took.length) him.be(tale % 2 ? 'tell' : 'tell2')
      await story
      if (h.took.length) {
        him.be('awe')
        gust(0.7)
        await say(h.took.length > 1 ? 'ate2' : 'ate')
        him.be(tale % 2 ? 'tell' : 'tell2')
      } else him.be('rest')
    }
  }

  // ------------------------------------------------ the visit, from the door to the wall
  const buttons = (bs: { t: string; low?: boolean; f(): void }[]) => {
    act.replaceChildren(...bs.map((b) => {
      const e = document.createElement('button')
      e.type = 'button'
      e.className = `wd-b${b.low ? ' is-low' : ''}`
      e.textContent = b.t
      e.addEventListener('click', b.f)
      return e
    }))
    if (keys) follow()
  }
  const atDoor = async () => {
    kept.stage = 'door'
    inHall = false
    opened = enter = 0
    man.helmet = true
    psstP.classList.remove('is-bare')
    shown = []
    quiet()
    him.be('rest')
    Object.assign(hall, { wind: 0, throne: 0, throneTo: 0, lampTo: 0, stripTo: 1, fireTo: 1, griefTo: 0 })
    free = false
    fire.set(0.05)
    room.set(0.12)
    go('door')
    doorB.disabled = false
    paper.hidden = false
    time.also(say(name ? 'doorBack' : 'door', { free: true }))
    await new Promise<void>((ok) => {
      const knock = () => {
        doorB.disabled = true
        doorB.removeEventListener('click', knock)
        ok()
      }
      doorB.addEventListener('click', knock)
    })
    next?.()
    psstP.hidden = true
    for (let i = 0; i < 3; i++) {
      sfx('batida-porta', { vol: 0.4 })
      knocks = 1
      await wait(reduced ? 120 : 300)
    }
    go('opens')
    // he shouts the name before the door is even open
    if (name) {
      write(nameOf(name)[L], 'is-name', 'ashur')
      sayP.style.bottom = `${H * 0.5}px`
      voice('3740.you', { through: 'far' }).then((v) => { if (shut || wd.dataset.st !== 'opens') v.stop(); else line = v }, () => {})
      sr.textContent = `${T.ashur[L]}: ${nameOf(name)[L]}!`
      await wait(1100)
    } else await wait(300)
    sfx('porta-pesada', { vol: 0.5 })
    cap({ en: 'a heavy door', 'pt-BR': 'uma porta pesada' })
    const o = { a: 0 }
    time.also(time.frames(() => { opened = o.a; return o.a >= 1 }))
    await glide(o, { a: 1 }, 700)
    const e = { b: 0 }
    time.also(time.frames(() => { enter = e.b; return e.b >= 1 }))
    await glide(e, { b: 1 }, 650)
    await wait(30)
    paper.hidden = true
  }
  let knocks = 0
  /** Fades from the light of the door into the hall. */
  let veil = 0
  const intoHall = () => {
    inHall = true
    game = false
    asideTo = aside = 0
    goal = target()
    p = { ...goal }
    hall.lay(p, false)
    hall.snap()
    him.table = 400
    him.step(9)
    fire.set(0.2)
    room.set(0.05)
    place()
  }
  const showProps = (ts: Trick[]) => {
    shown = ts
    used = apart = inEar = false
    pulls = 0
    nudged = false
    pocket.thumb.x = pocket.thumb.y = 0
    pocket.pencil.a = -0.12
    pocket.coin.e = 1
    homes()
    gate()
  }
  /** Waits for a trick, any trick, done in any way. */
  const trick = async (): Promise<[Trick, Way]> => {
    free = true
    him.be('wait')
    const r = await new Promise<[Trick, Way]>((ok) => {
      tell = ok
      gate()
      guide((n) => psst(n % 2 ? 'hintCoin' : 'hintTrick'), 12, 4)
    })
    free = false
    used = true
    psstP.hidden = true
    gate()
    return r
  }
  const marvel = async ([t, w]: [Trick, Way]) => {
    him.be('awe')
    gust(1.35)
    note({ f: 196, to: 392, type: 'triangle', dur: 0.35, vol: 0.05, attack: 0.04 })
    await say(({ coin: ['coinEar', 'coinDrop'], thumb: ['thumbOn', 'thumbLate'], pencil: ['pencilGone', 'pencilPeek'], switch: ['switchOff', 'switchTwice'] } as const)[t][w])
    him.be('laugh')
    gust(0.6, 1)
    await wait(reduced ? 200 : 700)
  }
  const christen = ([t, w]: [Trick, Way]) => {
    if (!name) {
      const last = getNote('3740.last', -1)
      const n = (last + 1 + Math.floor(Math.random() * 4)) % 5
      setNote('3740.last', n)
      name = { t, w, n, more: [] }
    } else if (name.more.length < 3) {
      const i = name.more.filter((m) => m[0] === t).length
      name = { ...name, more: [...name.more, [t, Math.min(i, MORE[t].length - 1)]] }
    }
    setNote(NAME, name)
    record('scp-3740', 1 + name.more.length, 'names')
  }
  const proclaim = async () => {
    him.be('hail')
    await say('you')
    write(nameOf(name!)[L], 'is-name', 'ashur')
    sr.textContent = `${T.ashur[L]}: ${nameOf(name!)[L]}`
    gust(1.1)
    sfx('sino-grande', { vol: 0.22 })
    him.talking = 1
    busy = true
    gate()
    await Promise.race([wait(1700 + nameOf(name!)[L].length * 40), new Promise<void>((ok) => (next = ok))])
    next = null
    busy = false
    him.talking = 0
    gate()
  }

  const visit = async () => {
    if (kept.stage === 'door') await atDoor()
    intoHall()
    veil = 1
    const first = !wall.length
    if (kept.stage === 'door' || kept.stage === 'proof') {
      const from = kept.stage
      kept.stage = 'proof'
      go('hello')
      quiet()
      if (from === 'door') {
        him.be('hail')
        gust(name ? 1.35 : 0.8)
        if (name) await proclaim()
        else await say('hi')
      }
      him.be('wait')
      if (name) {
        clap()
        await wait(reduced ? 200 : 620)
        him.be('wait')
      }
      time.also(say(name ? 'hiBack' : 'proof', { free: true }))
      go('proof')
      showProps([...TRICKS])
      const r = await trick()
      kept.t = r[0]
      quiet()
      go('awe')
      await marvel(r)
      christen(r)
      await proclaim()
      await say('named')
      kept.stage = 'named'
    }
    if (kept.stage === 'named') {
      shown = []
      go('named')
      him.be('rest')
      write(nameOf(name!)[L], 'is-name', 'ashur')
      free = true
      gate()
      if (!man.helmet && first) psst('helmet')
      let telling = false
      await new Promise<void>((ok) => {
        const seat = { t: T.sit[L], f: () => !busy && !telling && ok() }
        const truth = {
          t: T.truth[L], low: true, f: () => {
            if (busy || telling) return
            telling = true
            buttons([seat])
            time.also((async () => {
              him.be('laugh')
              gust(0.9, 1)
              await say('truth')
              name = { ...name!, modest: true }
              setNote(NAME, name)
              await proclaim()
              him.be('rest')
              telling = false
            })())
          },
        }
        buttons(name!.modest ? [seat] : [seat, truth])
      })
      act.replaceChildren()
      free = false
      next?.()
      kept.stage = 'game'
    }
    if (kept.stage === 'game') {
      shown = []
      psstP.hidden = true
      quiet()
      game = true
      hall.stripTo = 1
      bd.hidden = false
      setTable(TABLES[0])
      goal = target()
      him.table = 296
      place()
      go('set')
      sfx('cadeira', { vol: 0.35 })
      him.be('tell')
      if (first) {
        await say('game')
        await say('rule')
      }
      const n = wall.length
      const sets = first ? [TABLES[0], TABLES[1]] : [TABLES[[2, 1, 0][(n - 1) % 3]]]
      let lost = false
      for (let i = 0; i < sets.length && !lost; i++) {
        if (i) {
          go('set')
          him.be('tell')
          setTable(sets[i])
          await say('more')
        }
        lost = !(await table(sets[i]))
        free = false
        psstP.hidden = true
        if (lost) break
        // the table goes up with the wind, and he embraces the air
        go('won')
        hall.fireTo = 1.45
        him.be('hug')
        gust(1.6)
        bd.classList.add('is-up')
        sfx('impacto', { vol: 0.16 })
        await say(i ? 'win2' : 'win')
        him.be('hail')
        await wait(reduced ? 200 : 500)
        bd.classList.remove('is-up')
        hall.fireTo = 1
      }
      bd.hidden = true
      game = false
      him.table = 400
      goal = target()
      place()
      kept.lost = lost
      kept.stage = lost ? 'mourn' : 'suen'
    }
    if (kept.stage === 'mourn') await mourn()
    if (kept.stage === 'suen') await fetched()
    await onWall()
    kept.stage = 'door'
  }

  // ------------------------------------------------ ten days
  const mourn = async () => {
    go('mourn')
    shown = []
    quiet()
    free = false
    him.look = [0, 300]
    him.be('mourn')
    hall.fireTo = 0.14
    hall.stripTo = 0.45
    hall.griefTo = 1
    hall.lampTo = 0
    mourning = 1
    man.tip = 1
    await say('lose')
    cal.hidden = false
    if (keys) follow()
    const num = cal.querySelector('b')!
    const tear = cal.querySelector('button')!
    for (let d = 1; d <= 10; d++) {
      num.textContent = String(d)
      sr.textContent = T.days[L].replace('{n}', String(d))
      cal.classList.remove('is-torn')
      void cal.offsetWidth
      if (d > 1) cal.classList.add('is-torn')
      sfx('papel', { vol: 0.4 })
      if (d === 2) psst('tiptoe')
      if (d === 4) psstP.hidden = true
      if (d === 5 || d === 8) {
        hall.gust(0.45)
        time.also(say(d === 5 ? 'sigh1' : 'sigh3', { free: true }))
        sighs = d === 5 ? 1 : 0
      }
      let undo = () => {}
      await Promise.race([wait(d === 2 || d === 5 || d === 8 ? 3600 : 1900), new Promise<void>((ok) => {
        const f = () => ok()
        tear.addEventListener('click', f, { once: true })
        undo = () => tear.removeEventListener('click', f)
      })])
      undo()
    }
    cal.hidden = true
    psstP.hidden = true
    quiet()
    mourning = 0
    man.tip = 0
    hall.griefTo = 0
    hall.stripTo = 1
    hall.fireTo = 1.5
    go('back')
    him.look = [0, 60]
    him.be('solemn')
    await wait(reduced ? 100 : 500)
    him.be('hail')
    gust(1.5)
    sfx('sino-grande', { vol: 0.25 })
    await say('title')
    hall.fireTo = 1
    if (name && !name.more.some((m) => m[0] === 'won')) name = { ...name, more: [...name.more.slice(0, 2), ['won', 0]] }
    setNote(NAME, name)
    setNote(WON, true)
    record('scp-3740', 1 + (name?.more.length ?? 0), 'names')
    hall.throneTo = 1
    sfx('cadeira', { vol: 0.4, pan: 0.5 })
    him.be('solemn')
    him.look = [240, 200]
    await say('throne')
  }

  // ------------------------------------------------ the one who came to fetch him
  let suenIn = 0
  let suenTo = 0
  const sx = () => W * (goal.tall ? mix(0.25, 0.4, moon.hush) : mix(0.27, 0.36, moon.hush))
  const fetched = async () => {
    go('suen')
    quiet()
    asideTo = 1
    goal = target()
    place()
    him.be('rest')
    him.look = [0, 200]
    await wait(reduced ? 200 : 900)
    // a crack in the air, like ice, and there he stands
    sfx('gelo', { vol: 0.3, pan: -0.4 })
    note({ f: 1320, to: 660, type: 'triangle', dur: 0.6, vol: 0.04, attack: 0.02 })
    cap({ en: 'the air cracks', 'pt-BR': 'um estalo no ar' }, -0.5)
    suenTo = 1
    him.look = [-420, 0]
    him.be('see')
    await wait(reduced ? 200 : 700)
    moon.look = [0.9, 0]
    moon.tired = 0.7
    await say('suen1')
    him.be('hail')
    gust(0.8)
    await say('suenHi')
    go('show')
    const t = kept.t
    showProps([t])
    moon.look = [0.2, 0.9]
    const r = await trick()
    void r
    him.be('laugh')
    gust(0.8, 1)
    await say('suenSee')
    // he looks at how it was done, then at the guard, then at Ashur
    moon.look = t === 'switch' ? [1, -0.6] : [0.7, 1]
    await wait(reduced ? 200 : 800)
    moon.look = [1, 0]
    await wait(reduced ? 200 : 700)
    moon.tired = 0.25
    moon.smile = 0.6
    await say('suen2')
    him.be('tell2')
    him.look = [160, -120]
    const h = { h: 0 }
    time.also(time.frames(() => { moon.hush = h.h; return h.h >= 1 }))
    await glide(h, { h: 1 }, 600)
    moon.look = [0, 0.1]
    fitNow()
    await say('suen3')
    await say('suen4')
    shown = []
    quiet()
    gate()
    suenTo = 0
    sfx('gelo', { vol: 0.2, pan: -0.4 })
    asideTo = 0
    goal = target()
    place()
    him.look = [-300, 0]
    him.be('whisper')
    await wait(reduced ? 200 : 700)
    moon.hush = 0
    moon.smile = 0
    moon.tired = 0.8
    him.look = [0, 60]
    await say('moon')
  }
  const fitNow = () => sayP.textContent && fit()

  // ------------------------------------------------ the wall of those who proved it
  /** One panel alone carries the whole name. Side by side, each one carries what it won. */
  const earned = (q: Panel) => {
    const last = q.k.more[q.k.more.length - 1]
    return wall.length > 1 && last ? MORE[last[0]][last[1]]?.[L] ?? nameOf(q.k)[L] : nameOf(q.k)[L]
  }
  const panel = (q: Panel, fresh: boolean) => `<li class="wd-pn${fresh ? ' is-new' : ''}"><svg viewBox="0 0 100 132" aria-hidden="true"><path d="M0 0H100V132H0z" fill="#e9a92e"/><path d="M6 6H94V126H6z" fill="#12306e"/>${heroPaths(q.won ? 'won' : q.t).map(([d, f, w]) => `<path d="${d}" fill="${f || 'none'}" stroke="${f ? '#1a1030' : '#8fd4f4'}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${f && w ? ' paint-order="stroke"' : ''}/>`).join('')}<path d="M10 100q10 -8 18 0t16 -4M60 24q8 -8 14 0" fill="none" stroke="#8fb4ff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/></svg><p>${esc(earned(q))}</p></li>`
  const onWall = async () => {
    if (kept.stage !== 'wall') {
      wall = [...wall, { t: kept.t, k: name!, ...(kept.lost ? { won: true } : {}) }].slice(-6)
      setNote(WALL, wall)
      kept.stage = 'wall'
    }
    quiet()
    psstP.hidden = true
    wallD.innerHTML = `<div class="wd-wi"><h2 tabindex="-1">${T.wall[L]}</h2><ul data-n="${wall.length}">${wall.map((q, i) => panel(q, i === wall.length - 1)).join('')}</ul>
      <div class="wd-pin"><i aria-hidden="true"></i><p><small>${T.pin[L]}</small>${kept.lost ? T.pinWon[L] : T.keep[L]}</p></div><button type="button" class="wd-b">${T.again[L]}</button></div>`
    wallD.hidden = false
    go('wall')
    sfx('vassoura', { vol: 0.3 })
    ctx.later(1500, () => sfx('papel-grande', { vol: 0.4 }))
    focusEnd(wallD.querySelector('h2')!)
    await new Promise<void>((ok) => wallD.querySelector('.wd-b')!.addEventListener('click', () => ok(), { once: true }))
    wallD.hidden = true
    hall.throneTo = 0
    // back to the top of the door, and nothing of the last visit lies around
    doorB.disabled = false
    ctx.later(80, () => doorB.focus({ preventScroll: true }))
  }

  // ------------------------------------------------ one loop for everything
  let raf = 0
  let then = performance.now()
  let clock = 0
  let shut = false
  const mouse: [number, number] = [0, 0]
  let seen = 0
  const onMove = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    mouse[0] = e.clientX - r.left
    mouse[1] = e.clientY - r.top
    seen = performance.now()
  }
  addEventListener('pointermove', onMove, { passive: true })
  const frame = (now: number) => {
    if (shut) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    if (scrollY > H * 1.05 || document.hidden) return
    clock += dt
    const e = reduced ? 1 : 1 - Math.exp(-dt * 7)
    let settled = true
    for (const k of ['ax', 'ay', 'u', 'ty'] as const) {
      const d = goal[k] - p[k]
      if (Math.abs(d) < (k === 'u' ? 0.002 : 0.4)) p[k] = goal[k]
      else {
        p[k] += d * e
        settled = false
      }
    }
    p.pile = goal.pile
    if (!settled && !busy) fitNow()
    aside += (asideTo - aside) * e
    suenIn += (suenTo - suenIn) * (reduced ? 1 : 1 - Math.exp(-dt * 12))
    knocks = Math.max(0, knocks - dt * 5)
    veil = Math.max(0, veil - dt * (reduced ? 9 : 1.9))
    hall.step(dt)
    // what he looks at: the thing in the hand, or the visitor's pointer, or whatever the scene told him
    him.talking = mouth === 'ashur' ? 1 : him.talking && busy && !mouth ? him.talking : 0
    moon.open += ((mouth === 'suen' ? 0.25 + 0.6 * Math.abs(Math.sin(clock * 9)) : 0) - moon.open) * (reduced ? 0.3 : 0.4)
    man.lips = mouth === 'guard' ? Math.abs(Math.sin(clock * 8)) : 0
    const st = wd.dataset.st
    if (st === 'proof' || st === 'show' || st === 'awe' || st === 'named' || st === 'play') {
      let q: [number, number] = [W / 2, goal.ty + 90]
      if (hold?.k === 'coin' || (used && shown.includes('coin') && kept.t === 'coin')) q = [pocket.coin.x, pocket.coin.y]
      else if (hold?.k === 'pencil') q = [pocket.pencil.x, Math.min(H - 60, pocket.pencil.y)]
      else if (hold?.k === 'thumb' || apart) q = [home.thumb[0] + pocket.thumb.x * ps, home.thumb[1] + pocket.thumb.y * ps]
      else if (performance.now() - seen < 2500) q = [mouse[0], mouse[1]]
      // the coin is on the table. He looks everywhere else.
      if (st === 'awe' && used && pocket.coin.y > goal.ty && shown.includes('coin')) q = [W * (0.5 + 0.4 * Math.sin(clock * 2.2)), H * 0.1]
      him.look = [(q[0] - p.ax) / p.u, (q[1] - p.ay) / p.u]
    }
    him.half = Math.max(120, Math.min(p.ax, W - p.ax) / p.u)
    him.step(dt)
    const v = Math.min(1, Math.abs(hall.wind)) * 0.42 + mourning * 0.2 + (inHall ? 0.03 : 0.02)
    if (Math.abs(v - airNow) > 0.025) air.set((airNow = v), 0.35)
    draw()
  }
  const draw = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (!inHall) {
      g.save()
      const cx = door.x + door.w / 2
      const cy = door.y + door.h * 0.5
      const z = 1 + enter * enter * 5
      g.translate(cx, cy)
      g.scale(z, z)
      g.translate(-cx, -cy)
      corridor(g, W, H, door, opened, clock, reduced)
      const gh = door.h * (p.tall ? 0.98 : 0.94)
      man.look = [mouse[0] && performance.now() - seen < 3000 ? clamp((W * 0.7 - mouse[0]) / 300, -1, 1) : 1, 0]
      g.translate(p.tall ? Math.min(W - 44, door.x + door.w * 1.7) : door.x + door.w * 1.8, 0)
      g.scale(-1, 1)
      guard(g, 0, door.y + door.h + (p.tall ? 16 : 30), gh, man, clock, reduced)
      g.restore()
      if (enter > 0) {
        g.fillStyle = `rgb(255 190 92 / ${enter})`
        g.fillRect(0, 0, W, H)
      }
      return
    }
    hall.draw(g, p, dpr, clock)
    // the lever of the switch
    const s = hall.sw(p)
    const up = hall.stripTo > 0.5
    g.fillStyle = '#1a1030'
    g.fillRect(s[0] - 7, s[1] - 14, 14, 28)
    g.fillStyle = '#fffdf6'
    g.fillRect(s[0] - 4.5, up ? s[1] - 12 : s[1] + 1, 9, 11)
    if (!p.tall) guard(g, manAt(p), p.ty + 12, p.ty * 0.68, man, clock, reduced)
    him.draw(g, p.ax, p.ay, p.u, clock, hall.wind)
    if (suenIn > 0.01) {
      if (moon.hush > 0.01) {
        g.fillStyle = `rgb(16 12 48 / ${0.5 * moon.hush})`
        g.fillRect(0, 0, W, H)
      }
      const u = p.u * mix(p.tall ? 0.84 : 0.88, p.tall ? 1.02 : 1.06, moon.hush)
      g.save()
      g.globalAlpha = suenIn
      suen(g, sx(), p.ty - 372 * u - (1 - suenIn) * 24, u, moon, clock, reduced)
      g.restore()
      if (suenIn < 0.98) {
        const r = g.createRadialGradient(sx(), p.ay + 60, 0, sx(), p.ay + 60, 360 * p.u)
        r.addColorStop(0, `rgb(226 236 255 / ${0.5 * (1 - suenIn) * suenIn * 4})`)
        r.addColorStop(1, 'rgb(226 236 255 / 0)')
        g.fillStyle = r
        g.fillRect(0, 0, W, p.ty)
      }
    }
    hall.table(g, p, clock)
    if (p.tall && man.helmet && !game && aside < 0.1) helmet(g, W - 26, p.ty - 6, 0.5, 0.2)
    if (shown.includes('thumb')) hands(g, home.thumb[0] + 20 * ps, home.thumb[1], ps, pocket.thumb.x / ps, pocket.thumb.y / ps)
    if (shown.includes('pencil')) pencil(g, pocket.pencil.x, pocket.pencil.y, ps, pocket.pencil.a)
    if (shown.includes('coin')) coin(g, pocket.coin.x, pocket.coin.y, ps * (hold?.k === 'coin' ? 1.08 : 1), pocket.coin.e)
    hall.light(g, p, clock)
    if (veil > 0) {
      g.fillStyle = `rgb(255 190 92 / ${veil})`
      g.fillRect(0, 0, W, H)
    }
  }

  // ------------------------------------------------ begin
  const refit = () => size()
  addEventListener('resize', refit)
  size()
  hall.lay(p, false)
  const start = async () => {
    for (;;) {
      await visit()
      if (time.dead) return
    }
  }
  raf = requestAnimationFrame(frame)
  void document.fonts?.ready.then(() => !shut && fitNow())
  void ctx.entered.then(() => {
    if (!shut) time.also(start())
  })
  if (kept.stage === 'door') go('door')
  ctx.onEnd(() => {
    shut = true
    time.stop()
    turn++
    line?.stop()
    next = null
    help?.stop()
    cancelAnimationFrame(raf)
    removeEventListener('resize', refit)
    removeEventListener('pointermove', onMove)
    for (const l of [fire, air, room]) l.stop(0.25)
    rings.forEach((f) => f())
    root.querySelector('.wd-ghost')?.remove()
  })
}

const HELM = '<svg class="wd-hm" viewBox="-70 -140 140 190" aria-hidden="true"><path d="M-40 6Q-42 46 0 48Q42 46 40 6z" fill="#b9774c" stroke="#1a1030" stroke-width="9"/><path class="is-hat" d="M-64 14Q-66 -52 -26 -84Q-10 -98 -4 -134H4Q10 -98 26 -84Q66 -52 64 14Q0 -8 -64 14z" fill="#d08a3c" stroke="#1a1030" stroke-width="9" stroke-linejoin="round"/><path class="is-hair" d="M-46 14Q-54 -44 -20 -50Q0 -66 20 -50Q54 -44 46 14Q30 -20 0 -18Q-30 -20 -46 14z" fill="#2a1a14" stroke="#1a1030" stroke-width="9" stroke-linejoin="round"/><path d="M-22 18h10M12 18h10" stroke="#1a1030" stroke-width="8" stroke-linecap="round"/></svg>'

export const view = () => {
  setHere(...HERE)
  const kept: Kept = { stage: 'door', t: 'thumb', lost: false }
  return scpPage({
    id: '3740',
    body: (L) => `<section class="wd" data-st="door" aria-labelledby="wd-h">
      <canvas class="wd-cv" aria-hidden="true"></canvas>
      <h1 class="wd-h" id="wd-h">SCP-3740<small>${T.h1[L]}</small></h1>
      <button type="button" class="wd-knock"><span>${T.knock[L]}</span></button>
      <div class="wd-paper"><p>${T.paper[L]}</p><p>${T.paper2[L]}</p><small>${T.paperBy[L]}</small></div>
      <div class="wd-spots" hidden></div>
      <button type="button" class="wd-hit wd-guard" aria-label="${T.guard[L]}" hidden></button>
      <button type="button" class="wd-hit wd-him" aria-label="Ashur" hidden></button>
      <button type="button" class="wd-hit wd-lamp" aria-label="${T.lamp[L]}" hidden></button>
      <button type="button" class="wd-hit wd-sw" aria-label="${T.sw[L]}" aria-pressed="true" hidden></button>
      <button type="button" class="wd-p" data-k="coin" aria-label="${T.coinSay[L]}" hidden><span><b>${T.coin[L]}</b>${T.coinTag[L]}</span></button>
      <button type="button" class="wd-p" data-k="thumb" aria-label="${T.thumbSay[L]}" hidden><span><b>${T.thumb[L]}</b>${T.thumbTag[L]}</span></button>
      <button type="button" class="wd-p" data-k="pencil" aria-label="${T.pencilSay[L]}" hidden><span><b>${T.pencil[L]}</b>${T.pencilTag[L]}</span></button>
      <div class="wd-bd" role="group" aria-label="${T.board[L]} ${T.edge1[L]}. ${T.edge2[L]}." hidden><div class="wd-frame"><span class="wd-e1">${T.edge1[L]}</span><div class="wd-grid"></div><span class="wd-e2">${T.edge2[L]}</span></div></div>
      <div class="wd-cal" hidden><p aria-hidden="true"><small>${T.day[L]}</small><b>1</b></p><button type="button" class="wd-b is-low">${T.tear[L]}</button></div>
      <p class="wd-say" aria-hidden="true"></p>
      <div class="wd-act"></div>
      <div class="wd-psst" hidden>${HELM}<p></p></div>
      <button type="button" class="wd-skip" aria-label="${T.skip[L]}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l9 7-9 7zM17 5v14" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg></button>
      <div class="wd-wall" hidden></div>
      <p class="wd-sr sr-only" role="status"></p>
    </section>`,
    mount: (ctx) => mount(ctx, kept),
    file: FILE,
    ours: OURS,
  })
}
