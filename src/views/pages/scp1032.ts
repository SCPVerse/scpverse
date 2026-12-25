// SCP-1032: an alarm clock with twenty-six hands, each with a line of text too small to read. A loupe is slid along a hand,
// one piece of the line at a time, and the line says what is about to end. Some of them are about what the visitor left on
// other pages. The hours are true (scp1032-hands.ts); whatever is on a hand about this room, the room does at that minute.
// At the end somebody picks a hand, and a red line on the glass runs from it to the top, and stays there between visits.
import './scp1032.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { setHere, stuck } from '../../ui/here'
import { icons } from '../../ui/icons'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Line } from '../../audio/samples'
import { after, angle, came, clockAt, dial, look, MINE, nextRoom, now, period, phrase, room, saveRoom, setWait, timed, waiting, watched, WAY, when, wiped, type Hand, type Item, type Wait } from './scp1032-hands'
import { blade, face, felt, flips, glass, plate, R, spot, ZOOM, type Blade, type Scene } from './scp1032-dial'
import { CAM, CASE, CUP, GRIP, GUARD, HAND, LAMP, PANE, SW, WALL } from './scp1032-art'
import { FILE, HERE, OURS, SAY, T, type Say } from './scp1032-lines'

const RAD = Math.PI / 180
/** A line of the notebook. It fills in as the pieces go past the lens. */
interface Row extends Item { n: number; seen: boolean[]; full: boolean; over: boolean; red: boolean }
/** Kept while the tab is open: a change of language builds the page again, and she does not start another notebook. */
const mem = { rows: [] as Row[], said: new Set<Say>(), hello: false, wax: false, mode: 'look' as Mode }
/** look: the lens. wax: the red pencil. wait: a hand was marked and the lens is on the table. */
type Mode = 'look' | 'wax' | 'wait'
const same = (a: Item, b: Item) => a.k === b.k && a.to === b.to

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const roomE = $('.pc-room')
  const dialE = $('.pc-dial')
  const lens = $<HTMLButtonElement>('.pc-lens')
  const gripE = $('.pc-grip')
  const rest = $('.pc-rest')
  const guard = $('.pc-guard')
  const rowsE = $('.pc-rows')
  const handE = $('.pc-hand')
  const sayE = $('.pc-say')
  const sr = $('.pc-sr')
  const doE = $('.pc-do')
  const sw = $<HTMLButtonElement>('.pc-sw')
  const lampE = $('.pc-lamp')
  const cupB = $<HTMLButtonElement>('.pc-cup')
  const cv = $<HTMLCanvasElement>('.pc-dial canvas')
  const lv = $<HTMLCanvasElement>('.pc-lens canvas')
  const g = cv.getContext('2d')!
  const lg = lv.getContext('2d')!
  const base = document.createElement('canvas')
  const dpr = Math.min(2, devicePixelRatio || 1)

  let alive = true
  let t = now()
  const cell = room(t)
  const { kept, gone } = look(t)
  let hands: Hand[] = dial(t, cell, kept)
  let blades: Blade[] = hands.map((h) => blade(h, L))
  let deg = hands.map((h) => angle(h, t))
  let red: Wait | null = waiting()
  /** The wax that is being drawn now. */
  let draw: { n: number; a0: number; a1: number } | null = null

  // ------------------------------------------------ what she says: one thing at a time
  let line: Line | null = null
  let turn = 0
  let free = 0
  let queue: Say[] = []
  let timer = 0
  const speak = (k: Say) => {
    const me = ++turn
    mem.said.add(k)
    line?.stop()
    line = null
    sayE.innerHTML = `<p>${esc(SAY[k][L])}</p>`
    sr.textContent = SAY[k][L]
    free = performance.now() + 1500 + SAY[k][L].length * 52
    void voice(`1032.${k}`).then((v) => {
      if (!alive || me !== turn) return v.stop()
      line = v
      if (v.on) free = performance.now() + v.seconds * 1000 + 500
    })
    clearTimeout(timer)
    timer = ctx.later(Math.max(200, free - performance.now()), pump)
  }
  const pump = () => {
    if (performance.now() < free - 20) {
      clearTimeout(timer)
      timer = ctx.later(free - performance.now(), pump)
      return
    }
    const k = queue.shift()
    if (k) speak(k)
  }
  /** What has just happened goes first; a remark waits its turn. */
  const say = (...k: Say[]) => {
    queue = k.slice(1)
    speak(k[0])
  }
  const also = (...k: Say[]) => {
    for (const q of k) if (!mem.said.has(q) && !queue.includes(q)) queue.push(q)
    if (queue.length > 3) queue = queue.slice(-3)
    pump()
  }
  const eye = (to: 'clock' | 'book' | 'lamp' | 'you', ms = 2200) => {
    guard.dataset.eye = to
    clearTimeout(eyeT)
    eyeT = ctx.later(ms, () => (guard.dataset.eye = 'you'))
  }
  let eyeT = 0

  // ------------------------------------------------ the notebook
  /** Turns the page to a line, and only the page of the notebook. */
  const show = (r: Row) => {
    const li = rowsE.children[mem.rows.indexOf(r)] as HTMLElement | undefined
    if (!li) return
    const a = li.getBoundingClientRect()
    const b = rowsE.getBoundingClientRect()
    if (a.bottom > b.bottom) rowsE.scrollTop += a.bottom - b.bottom
    else if (a.top < b.top) rowsE.scrollTop += a.top - b.top
  }
  const words = (r: Row) => blade({ ...r }, L).words.map((w) => w.t)
  const paintRows = (fresh?: Row, piece = -1) => {
    rowsE.innerHTML = mem.rows.map((r) => {
      const w = words(r)
      const line = w.map((q, i) => (r.seen[i] || r.full ? `<span${r === fresh && i === piece ? ' class="is-new"' : ''}>${esc(q)}</span>` : '<u aria-hidden="true">…</u>')).join(' ')
      const hour = !r.full ? '' : r.over ? came(r, t, L) : timed(r.k) || r.k === 'jabber' ? when(r, t, L) : T.noted[L]
      const way = r.full && WAY[r.k]
      return `<li class="${r.over ? 'is-over' : ''}${r.red ? ' is-red' : ''}${way ? ' has-way' : ''}"><b>${line}</b>${hour ? `<i><span${r === fresh && piece < 0 ? ' class="is-new"' : ''}>${esc(hour)}${r.red && !r.over ? `, ${T.mark[L]}` : ''}</span></i>` : ''}${way ? `<a href="${way}" aria-label="${esc(`${T.go[L]}: ${w.join(' ')}`)}">${icons.arrow}</a>` : ''}</li>`
    }).join('') || `<li class="pc-blank">${T.blank[L]}</li>`
    if (fresh) show(fresh)
  }
  const write = () => {
    handE.classList.remove('is-write')
    void handE.offsetWidth
    handE.classList.add('is-write')
    sfx('caneta', { vol: 0.3 })
    eye('book', 1500)
  }
  const rowOf = (h: Item) => mem.rows.find((r) => same(r, h))
  const toRow = (h: Hand): Row => ({ k: h.k, from: h.from, to: h.to, n: h.n, seen: blades[h.n - 1].words.map(() => false), full: false, over: false, red: false })
  const read = () => mem.rows.filter((r) => r.full).length

  /** A piece of the line went past the lens. */
  const see = (h: Hand, i: number) => {
    let r = rowOf(h)
    if (!r) {
      // one started and not finished gives its place to the next
      mem.rows = mem.rows.filter((q) => q.full && !(q.over && q.k === h.k && !q.red))
      mem.rows.push((r = toRow(h)))
    }
    if (r.full || r.seen[i]) return
    r.seen[i] = true
    help.ok()
    if (r.seen.every(Boolean)) return finish(r)
    paintRows(r, i)
    note({ f: 1900 + i * 160, dur: 0.05, vol: 0.008 })
  }
  const finish = (r: Row) => {
    r.full = true
    write()
    paintRows(r)
    const n = read()
    const mine = MINE.has(r.k)
    const k = r.k
    sr.textContent = `${phrase(r, L)} ${timed(k) ? when(r, t, L) : T.noted[L]}`
    if (n === 1) say('first')
    if (mine) {
      if (!mem.said.has('yours')) say('yours')
      also(`m${k}` as Say)
      if (wiped(r)) also('wiped')
    } else {
      const own: Partial<Record<string, Say>> = { lamp: 'lamp', humor: 'humor', said: 'said', contain: 'contain', jabber: 'jabber', minute: 'minute', year: 'year', case: 'case', night: 'night', twelve: 'night', wait: 'wait', ad: 'ad', spin: 'spin' }
      const q = own[k]
      if (q && !mem.said.has(q)) (performance.now() > free || n > 1 ? say(q) : also(q))
      if (k === 'lamp' && !cell.off && cell.lamp.to > t) sw.classList.add('is-idle')
    }
    if (n >= 3 && !hands.some((h) => MINE.has(h.k))) also('none')
    if (n >= 5 || mem.wax || cell.i > 1) offer()
  }

  // ------------------------------------------------ the button under the notebook
  const act = () => {
    root.dataset.mode = mem.mode
    roomE.classList.toggle('is-wax', mem.mode === 'wax')
    roomE.classList.toggle('has-wax', cell.i > 1 || mem.mode !== 'look')
    // built again only when it changes: a button that has the focus keeps it
    const a = mem.mode !== 'look' ? 'lens' : mem.wax && open().length ? 'wax' : ''
    if (a !== doE.dataset.is) doE.innerHTML = a && `<button type="button" class="pc-b${a === 'wax' ? ' is-red' : ''}" data-a="${a}">${T[a === 'wax' ? 'take' : 'again'][L]}</button>`
    if (a !== doE.dataset.is && mem.rows.length) show(mem.rows[mem.rows.length - 1])
    doE.dataset.is = a
    dialE.tabIndex = mem.mode === 'wax' ? 0 : -1
    dialE.setAttribute('role', mem.mode === 'wax' ? 'button' : 'img')
    dialE.setAttribute('aria-label', (mem.mode === 'wax' ? T.waxed : T.clock)[L])
    lens.disabled = mem.mode !== 'look'
  }
  const offer = () => {
    if (mem.mode !== 'look' || !open().length) return
    mem.wax = true
    act()
    also('wax')
  }
  /** Hands that can be marked: read, with an hour, and still on their way. */
  const open = () => mem.rows.filter((r) => r.full && !r.over && timed(r.k) && hands.some((h) => h.n === r.n && same(h, r))).map((r) => r.n)
  doE.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (!a) return
    help.ok()
    if (a === 'wax') {
      mem.mode = 'wax'
      park()
      say(mem.said.has('wax') ? 'drag' : 'wax')
      act()
      pick = open()[0] ?? 0
      ctx.later(60, () => dialE.focus({ preventScroll: true }))
    } else {
      mem.mode = 'look'
      act()
      ctx.later(60, () => lens.focus({ preventScroll: true }))
    }
  })

  // ------------------------------------------------ the lens
  /** on: the hand under it (0: none). s: how far along that hand. p, th: where the ring is, for whoever holds it. */
  const eyeglass = { on: 0, s: 0, want: 0, ex: 0, ey: 0, turn: 0, x: 0, y: 0, lift: 0, grip: 52 }
  let place: 'rest' | 'dial' = 'rest'
  let held: { id: number; dx: number; dy: number; x: number; y: number; sx: number; sy: number; at: number; touch: boolean; moved: boolean; k: number } | null = null
  let u = 1
  let D = 200
  let cx = 0
  let cy = 0
  let W = 0
  let dirty = true
  const small = () => innerWidth < 1000
  const measure = () => {
    const a = roomE.getBoundingClientRect()
    const b = dialE.getBoundingClientRect()
    W = a.width
    u = b.width / (2 * R)
    cx = b.left - a.left + b.width / 2
    cy = b.top - a.top + b.height / 2
    D = Math.round(small() ? Math.max(148, Math.min(196, b.width * 0.68)) : Math.max(170, Math.min(240, b.width * 0.54)))
    roomE.style.setProperty('--D', `${D}px`)
    for (const [c, w] of [[cv, b.width], [lv, D], [base, b.width]] as const) c.width = c.height = Math.round(w * dpr)
    const q = base.getContext('2d')!
    q.setTransform(dpr * u, 0, 0, dpr * u, base.width / 2, base.height / 2)
    plate(q)
    dirty = true
  }
  const dir = (d: number): [number, number] => [Math.cos((d - 90) * RAD), Math.sin((d - 90) * RAD)]
  /** Along a hand the lens is moved half as fast as the finger: at twenty times, a finger is a clumsy thing. */
  const slow = (b: Blade, p: number) => Math.max(5, Math.min(b.L - 1, b.mid + (p - b.mid) * 0.5))
  const fast = (b: Blade, s: number) => Math.max(14, Math.min(R - 4, b.mid + (s - b.mid) * 2))
  /** The lens stops at the first and at the last piece of the line, and does not run off to the bare tip. */
  const keep = (b: Blade, s: number) => (b.tape ? s : Math.max(b.r0 + 2, Math.min(b.r1 - 2, s)))
  /** Which hand is nearest to a point of the dial, in units. */
  const nearest = (x: number, y: number, only?: number[]): [number, number] => {
    const p = Math.hypot(x, y)
    const th = Math.atan2(x, -y) / RAD
    let best = 0
    let cost = 1e9
    // a line that was started keeps the lens for longer, also where another hand lies on top of it
    const row = !only && eyeglass.on ? rowOf(hands[eyeglass.on - 1]) : undefined
    const hold = row && !row.full ? 10 : 5
    for (const b of blades) {
      if (only && !only.includes(b.n)) continue
      const a = (th - deg[b.n - 1]) * RAD
      const c = Math.cos(a)
      if (b.n === 1) {
        // it goes round all the time: it is there for whoever stays by the middle
        if (!only && p < 26 && cost > 8) [best, cost] = [1, 8]
        continue
      }
      const s = only ? Math.min(p, b.L) : slow(b, p)
      const off = c > 0 ? Math.abs(p * Math.sin(a)) : p + 10
      const out = only ? Math.max(0, p - b.L) : Math.max(0, b.r0 - 4 - s, s - b.r1 - 4) * 0.9 + Math.max(0, Math.min(7, p - Math.max(b.L, fast(b, b.r1)))) // past its tip, a longer one right under it takes over
      const v = off + out + (only ? 0 : b.tape ? 11 : b.n === 11 ? 6 : 0) - (b.n === eyeglass.on && !only && !b.tape ? hold : 0)
      if (v < cost) [best, cost] = [b.n, v]
    }
    return [best, cost]
  }
  const attach = (n: number, s: number) => {
    const e = eyeglass
    if (n !== e.on) {
      // the picture travels from one hand to the other instead of jumping
      const [a, b] = n === 1 ? [0, 0] : dir(deg[n - 1])
      const was: [number, number] = e.on ? [e.x, e.y] : [a * s, b * s]
      e.on = n
      e.s = s
      e.ex = was[0] - a * s
      e.ey = was[1] - b * s
      stay = 0
      inside = -1
    }
    e.want = s
  }
  const ring = { x: 0, y: 0 }
  /** Puts the ring somewhere in the room and looks through it. */
  const aim = (x: number, y: number) => {
    ring.x = x
    ring.y = y
    const [n] = nearest((x - cx) / u, (y - cy) / u)
    if (n) attach(n, keep(blades[n - 1], slow(blades[n - 1], Math.hypot(x - cx, y - cy) / u)))
  }
  const park = () => {
    place = 'rest'
    held = null
    eyeglass.on = 0
    lens.classList.remove('is-held')
    dirty = true
  }
  const above = () => -(D / 2 + 50)
  const grab = (e: PointerEvent, from: 'lens' | 'dial') => {
    if (e.button || held || mem.mode !== 'look') return
    e.preventDefault()
    const a = roomE.getBoundingClientRect()
    const x = e.clientX - a.left
    const y = e.clientY - a.top
    const touch = e.pointerType !== 'mouse'
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    held = { id: e.pointerId, dx: from === 'lens' ? lp.x - x : 0, dy: from === 'lens' ? lp.y - y : 0, x, y, sx: x, sy: y, at: performance.now(), touch, moved: false, k: 0 }
    lens.classList.add('is-held')
    if (place === 'rest') {
      sfx('copo', { vol: 0.16, rate: 1.3 })
      ring.x = lp.x
      ring.y = lp.y
    }
    place = 'dial'
    if (from === 'dial') aim(x, y)
    sw.classList.remove('is-idle')
  }
  const drag = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return
    const a = roomE.getBoundingClientRect()
    held.x = e.clientX - a.left
    held.y = e.clientY - a.top
    if (Math.hypot(held.x - held.sx, held.y - held.sy) > 6) held.moved = true
    follow()
  }
  const follow = () => {
    if (!held) return
    // a finger would cover what it wants to read: the lens climbs to stand above it
    const k = held.k
    aim(held.x + held.dx * (1 - k), held.y + (held.touch ? held.dy * (1 - k) + above() * k : held.dy))
  }
  const drop = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return
    const tap = performance.now() - held.at < 260 && !held.moved
    if (tap && e.type === 'pointerup' && e.currentTarget === dialE) aim(held.x, held.y)
    held = null
    lens.classList.remove('is-held')
  }
  for (const el of [lens, dialE]) {
    el.addEventListener('pointermove', drag)
    el.addEventListener('pointerup', drop)
    el.addEventListener('pointercancel', drop)
  }
  lens.addEventListener('pointerdown', (e) => grab(e, 'lens'))
  dialE.addEventListener('pointerdown', (e) => (mem.mode === 'look' ? grab(e, 'dial') : press(e)))

  // by keyboard: hands in the order they are on the dial
  const order = (only?: number[]) => blades.filter((b) => (only ? only.includes(b.n) : true)).map((b) => b.n).sort((a, b) => (a === 1 ? -1 : deg[a - 1]) - (b === 1 ? -1 : deg[b - 1]))
  const step = (from: number, d: number, only?: number[]) => {
    const o = order(only)
    return o[(o.indexOf(from) + d + (from ? 0 : d > 0 ? 0 : 1) + o.length) % o.length] ?? 0
  }
  const tell = (n: number) => {
    const h = hands[n - 1]
    sr.textContent = `${T.hand[L]} ${n}. ${h.tape ? T.taped[L] : `${phrase(h, L)} ${timed(h.k) || h.k === 'jabber' ? when(h, t, L) : T.noted[L]}`}`
  }
  let auto = 0
  const go = (n: number) => {
    place = 'dial'
    const b = blades[n - 1]
    attach(n, b.words.length && n > 1 ? spot(b, 0, deg[n - 1]) : b.mid)
    tell(n)
  }
  const slideTo = (i: number) => {
    const b = blades[eyeglass.on - 1]
    if (b.words[i]) eyeglass.want = spot(b, i, deg[b.n - 1])
  }
  const piece = () => {
    const b = blades[eyeglass.on - 1]
    let best = 0
    b.words.forEach((_, i) => Math.abs(spot(b, i, deg[b.n - 1]) - eyeglass.want) < Math.abs(spot(b, best, deg[b.n - 1]) - eyeglass.want) && (best = i))
    return best
  }
  lens.addEventListener('keydown', (e) => {
    if (mem.mode !== 'look') return
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!d && e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    clearTimeout(auto)
    if (d && e.shiftKey && eyeglass.on > 1 && !hands[eyeglass.on - 1].tape) return slideTo(Math.max(0, Math.min(blades[eyeglass.on - 1].words.length - 1, piece() + d)))
    if (d || !eyeglass.on) return go(step(eyeglass.on, d || 1))
    if (hands[eyeglass.on - 1].tape || eyeglass.on === 1) return
    // to the end of the line, one piece after the other
    const run = (i: number) => {
      if (place !== 'dial' || held || !blades[eyeglass.on - 1]?.words[i]) return
      slideTo(i)
      auto = ctx.later(reduced ? 60 : 620, () => run(i + 1))
    }
    run(0)
  })

  // ------------------------------------------------ what goes past it
  let stay = 0
  let inside = -1
  let passes = 0
  let ghost = 0
  let fresh = 1
  const watch = (dt: number) => {
    const e = eyeglass
    if (place !== 'dial' || !e.on || e.lift < 0.7) return
    const h = hands[e.on - 1]
    const b = blades[e.on - 1]
    if (h.tape) {
      stay += dt
      const k: Say = h.k === 'self' ? 'self' : 'tape'
      if (stay > 1.1 && !mem.said.has(k)) say(k)
      return
    }
    if (h.k === 'spin') {
      if (reduced && (stay += dt) > 0.6) see(h, 0)
      return
    }
    if (reduced) {
      if ((stay += dt) > 0.5) b.words.forEach((_, i) => see(h, i))
      return
    }
    const half = D / 2 / (ZOOM * u)
    const i = b.words.findIndex((_, j) => Math.abs(e.s - spot(b, j, deg[e.on - 1])) < half * 0.75)
    if (i !== inside) (inside = i, stay = 0)
    if (i >= 0 && Math.hypot(e.ex, e.ey) < 1.5 && (stay += dt) > 0.12) see(h, i)
  }

  // ------------------------------------------------ red wax on the glass
  let pick = 0
  let pen: { id: number; n: number; x: number; y: number; far: boolean } | null = null
  const mark = (n: number) => {
    const h = hands[n - 1]
    const r = rowOf(h)
    if (!r) return
    const w: Wait = { k: h.k, from: h.from, to: h.to, n, a0: draw?.a0 ?? deg[n - 1] }
    draw = null
    mem.rows.forEach((q) => (q.red = q === r))
    // the one that is waited for goes to the end of the page
    mem.rows = [...mem.rows.filter((q) => q !== r), r]
    setWait((red = w))
    mem.mode = 'wait'
    act()
    write()
    paintRows(r)
    say(['humor', 'said', 'contain'].includes(h.k) ? 'far' : 'done')
    ctx.later(80, () => doE.querySelector('button')?.focus({ preventScroll: true }))
  }
  const run = (n: number, from = 0) => {
    const a0 = draw?.a0 ?? deg[n - 1]
    draw = { n, a0, a1: a0 + from }
    hush({ f: 2600, to: 1700, q: 1.4, dur: reduced ? 0.2 : 0.7, vol: 0.05, attack: 0.05 })
    gsap.to(draw, { a1: 360, duration: reduced ? 0.01 : 0.35 + (360 - a0 - from) / 420, ease: 'power1.inOut', onComplete: () => alive && mem.mode === 'wax' && mark(n) })
  }
  let nag = 0
  const press = (e: PointerEvent) => {
    if (mem.mode !== 'wax' || e.button || pen || gsap.isTweening(draw ?? {})) return
    e.preventDefault()
    const [x, y] = point(e)
    const ok = open()
    const [n, c] = nearest(x, y, ok)
    if (!n || c > 17) {
      const [m, far] = nearest(x, y, blades.map((b) => b.n))
      if (m && far < 14 && performance.now() - nag > 1500) {
        nag = performance.now()
        note({ f: 220, to: 190, dur: 0.12, vol: 0.02 })
        const h = hands[m - 1]
        say(h.tape || (rowOf(h)?.full && !timed(h.k)) ? 'notime' : 'unread')
      } else if (!m || far >= 14) say('drag')
      return
    }
    dialE.setPointerCapture(e.pointerId)
    pick = n
    pen = { id: e.pointerId, n, x: e.clientX, y: e.clientY, far: false }
    draw = { n, a0: deg[n - 1], a1: deg[n - 1] }
  }
  const point = (e: PointerEvent): [number, number] => {
    const b = dialE.getBoundingClientRect()
    return [(e.clientX - b.left - b.width / 2) / u, (e.clientY - b.top - b.height / 2) / u]
  }
  let scratch = 0
  dialE.addEventListener('pointermove', (e) => {
    if (!pen || e.pointerId !== pen.id || !draw) return
    if (Math.hypot(e.clientX - pen.x, e.clientY - pen.y) > 7) pen.far = true
    const [x, y] = point(e)
    const th = Math.atan2(x, -y) / RAD
    const at = (th - draw.a0 + 720) % 360
    const was = draw.a1 - draw.a0
    // the short way to the top, against the clock: the pencil goes round the way the hand will
    if (pen.far && was < 8 && draw.a0 < 180 && Math.abs(th) < 6) {
      const n = pen.n
      pen = null
      return run(n)
    }
    // clockwise only, and never past the top
    if (at > was && at - was < 120) draw.a1 = Math.min(360, draw.a0 + at)
    if (draw.a1 - draw.a0 > was + 1 && performance.now() - scratch > 130) {
      scratch = performance.now()
      hush({ f: 2300 + Math.random() * 700, q: 1.8, dur: 0.12, vol: 0.045, attack: 0.02 })
    }
    if (draw.a1 > 354) (pen = null, (draw.a1 = 360), mark(draw.n))
  })
  const up = (e: PointerEvent) => {
    if (!pen || e.pointerId !== pen.id || !draw) return
    const { n, far } = pen
    pen = null
    // however far the hand went, and whichever way, the line gets finished
    if (e.type === 'pointerup' && far) return run(n, draw.a1 - draw.a0)
    draw = null
    say('drag')
  }
  dialE.addEventListener('pointerup', up)
  dialE.addEventListener('pointercancel', up)
  dialE.addEventListener('keydown', (e) => {
    if (mem.mode !== 'wax' || draw) return
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!d && e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    const ok = open()
    if (!ok.length) return say('unread')
    if (d) return (pick = step(ok.includes(pick) ? pick : 0, d, ok)), tell(pick)
    run(ok.includes(pick) ? pick : ok[0])
  })

  // ------------------------------------------------ the room keeps its word
  let hushed = 0
  const lampOut = () => cell.off || cell.lamp.to <= t
  const paintRoom = () => {
    roomE.classList.toggle('is-dark', lampOut())
    roomE.classList.toggle('is-cold', cell.i > 0)
    roomE.classList.toggle('is-pocket', cell.off && cell.lamp.to > t)
    lampE.classList.toggle('is-out', cell.off)
  }
  const fall = () => {
    const p = guard.querySelector<SVGGElement>('.pc-pk')!
    p.classList.add('is-fall')
    const end = () => {
      if (!alive) return
      p.classList.remove('is-fall')
      gsap.set(p, { clearProps: 'all' })
      sfx('vidro-quebra', { vol: 0.13, rate: 0.9 })
      hush({ f: 170, to: 90, q: 0.8, dur: 0.18, vol: 0.09 })
      cap(T.cFall)
    }
    if (reduced) return end()
    // it leaves the pocket by itself, without hurry
    gsap.timeline({ onComplete: end }).to(p, { y: -34, duration: 0.5, ease: 'power2.out' }).to(p, { y: 210, x: -26, rotation: -80, transformOrigin: '50% 50%', duration: 0.62, ease: 'power2.in' })
  }
  /** One hand at the top: the thing ends, the line changes, the speed changes. All three, at once. */
  const midnight = (h: Hand, late: boolean) => {
    const small = h.k === 'minute'
    const r = rowOf(h)
    // the infomercial comes round again with the same words
    if (h.k === 'ad') return void (r && Object.assign(r, period('ad', t)))
    if (r) r.over = true
    if (r && !r.full) mem.rows = mem.rows.filter((q) => q !== r)
    if (!late) {
      if (!small || eyeglass.on === h.n) {
        sfx('trinco', { vol: small ? 0.1 : 0.3, rate: 1.25 })
        note({ f: 3100, to: 2500, dur: 0.05, vol: small ? 0.008 : 0.03, type: 'triangle' })
      }
      if (!small) {
        hushed = performance.now() + 1100
        air.set(0, 0.05)
        ctx.later(1100, () => air.set(0.05, 0.4))
        cap(T.cTop)
        record('scp-1032', watched())
      }
      if (eyeglass.on === h.n) (fresh = 0, inside = -1, stay = 0)
    }
    const mineRed = red && red.n === h.n && same(red, h)
    if (mineRed) (red = null, setWait(null))
    if (h.k === cell.a.k && h.n === 6) {
      nextRoom(cell)
      if (h.k === 'coffee') say('coffee'), eye('lamp', 2600)
      if (h.k === 'quiet') {
        if (!late) sfx('elevador-sino', { vol: 0.16, pan: 0.6 }), cap(T.cLift, 0.6)
        if (performance.now() > free) say('quiet')
      }
      if (h.k === 'tip') {
        if (!late) note({ f: 1500, to: 500, dur: 0.05, vol: 0.05, type: 'square' }), cap(T.cSnap)
        write()
        say('tip')
        offer()
      }
      if (h.k === 'page') {
        sfx('livro', { vol: 0.3 })
        mem.rows = mem.rows.filter((q) => q.red || !q.full || (!q.over && MINE.has(q.k)))
        if (performance.now() > free) say('page')
      }
      act()
    } else if (h.k === 'lamp') {
      sw.classList.remove('is-idle')
      if (cell.off) {
        if (!late) fall()
        say('carpet', 'stand')
        eye('book', 2600)
      } else {
        lampE.classList.add('is-last')
        note({ f: 2400, to: 1500, dur: 0.12, vol: 0.03, type: 'triangle' })
        say('burnt')
        eye('lamp', 2600)
      }
    } else if (kept[h.n]) {
      after(h.n, h, kept)
      say(mineRed ? 'arrived' : 'ontime')
      eye('book')
    } else if (mineRed) say('arrived')
    if (r) paintRows(r.full ? r : undefined)
  }
  let clockWas = ''
  const beat = () => {
    t = now()
    const next = hands.filter((h) => !h.tape && h.to > 0 && h.to <= t).sort((a, b) => a.to - b.to)
    for (const h of next) midnight(h, t - h.to > 2500)
    if (next.length) {
      hands = dial(t, cell, kept)
      blades = hands.map((h, i) => (same(h, next.find((q) => q.n === h.n) ?? h) ? blades[i] : blade(h, L)))
      for (const h of next) blades[h.n - 1] = blade(hands[h.n - 1], L)
      deg = hands.map((h) => angle(h, t))
      // the lens stays where it was, over whatever is written there now
      if (eyeglass.on && next.some((h) => h.n === eyeglass.on)) eyeglass.want = Math.min(eyeglass.want, blades[eyeglass.on - 1].L - 1)
      paintRoom()
      // the last one that could be marked has just arrived
      if (mem.mode === 'wax' && !draw && !open().length) (mem.mode = 'look'), say('other')
      if (mem.mode === 'look') act()
    }
    const c = clockAt(t, L)
    if (c !== clockWas) {
      clockWas = c
      $('.pc-now').textContent = c
      $('.pc-day').textContent = new Date(t).toLocaleDateString(L, { weekday: 'long', day: 'numeric', month: 'long' })
      paintRows()
    }
  }
  sw.addEventListener('click', () => {
    help.ok()
    sw.classList.remove('is-idle')
    sfx('botao', { vol: 0.4 })
    if (lampOut()) return say('nobulb')
    cell.off = true
    saveRoom(cell)
    roomE.classList.add('is-dark')
    eye('lamp', 1400)
    ctx.later(reduced ? 200 : 900, () => {
      paintRoom()
      sfx('tecido', { vol: 0.3 })
      say('saved')
    })
  })
  cupB.addEventListener('click', () => {
    say(cell.i > 0 ? 'cold' : 'cup')
    sfx('copo', { vol: 0.25 })
    eye('lamp', 1200)
  })

  // ------------------------------------------------ every frame
  const lp = { x: 0, y: 0 }
  let last = performance.now()
  let raf = 0
  let tickAt = Array.from({ length: 4 }, () => 0)
  let felted = ''
  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame)
    const real = Math.min(0.3, (ms - last) / 1000)
    const dt = Math.min(0.05, real)
    last = ms
    if (scrollY > innerHeight || document.hidden) return
    t = now()
    const was = deg[0]
    deg = hands.map((h) => angle(h, t))
    if (reduced) deg[0] = 34
    const e = eyeglass
    if (held && held.touch && held.k < 1) (held.k = Math.min(1, held.k + dt * 6), follow())
    fresh = Math.min(1, fresh + dt * 1.8)
    // the ring: under the hand that holds it, or carried by the hand it was left on
    let rx = ring.x
    let ry = ring.y
    if (place === 'rest') {
      const a = roomE.getBoundingClientRect()
      const b = rest.getBoundingClientRect()
      rx = b.left - a.left
      ry = b.top - a.top
    } else if (!held && e.on > 1) {
      const [a, b] = dir(deg[e.on - 1])
      const p = fast(blades[e.on - 1], e.want)
      rx = ring.x = cx + a * p * u
      ry = ring.y = cy + b * p * u
    } else if (!held && e.on === 1) (rx = ring.x = cx, ry = ring.y = cy)
    const edge = D / 2 - 22
    rx = Math.max(edge, Math.min(W - edge, rx))
    ry = Math.max(edge, ry)
    const k = reduced ? 1 : 1 - Math.exp(-dt * (held && held.k !== 0 ? 30 : held ? 40 : 9))
    lp.x += (rx - lp.x) * k
    lp.y += (ry - lp.y) * k
    const up = place === 'dial' ? 1 : 0
    e.lift += (up - e.lift) * (reduced ? 1 : 1 - Math.exp(-dt * 10))
    e.grip += ((up ? (held && held.touch ? 4 : small() ? 60 : 24) : small() ? 82 : 58) - e.grip) * (reduced ? 1 : 1 - Math.exp(-dt * 9))
    const size = small() ? 0.6 + 0.4 * e.lift : 0.82 + 0.18 * e.lift
    lens.style.transform = `translate(${lp.x.toFixed(2)}px, ${lp.y.toFixed(2)}px) scale(${size.toFixed(3)})`
    gripE.style.transform = `rotate(${(-e.grip).toFixed(1)}deg)`
    lens.classList.toggle('is-still', place === 'rest' && e.lift < 0.05 && mem.mode === 'look' && !mem.rows.length)

    // the dial
    const lit = mem.mode === 'wax' ? (draw ? [draw.n] : document.activeElement === dialE && pick && !roomE.classList.contains('is-hand') ? [pick] : open()) : []
    const scene: Scene = { blades, deg, on: e.on, wax: draw ?? (red ? { n: red.n, a0: red.a0, a1: 360 } : null), lit }
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(base, 0, 0)
    g.setTransform(dpr * u, 0, 0, dpr * u, cv.width / 2, cv.height / 2)
    face(g, scene)

    // and the lens
    lg.setTransform(dpr, 0, 0, dpr, 0, 0)
    const off = roomE.classList.contains('is-dark')
    if (!e.on || place === 'rest') {
      if (dirty || felted !== String(off)) (felt(lg, D, off), (dirty = false), (felted = String(off)))
    } else {
      dirty = true
      const h = hands[e.on - 1]
      const q = reduced ? 1 : 1 - Math.exp(-dt * 16)
      e.s += (e.want - e.s) * q
      const fade = reduced ? 0 : Math.exp(-dt * 9)
      e.ex *= fade
      e.ey *= fade
      const [a, b] = e.on === 1 ? dir(Math.atan2(ring.x - cx, cy - ring.y) / RAD) : dir(deg[e.on - 1])
      const s = e.on === 1 ? 27 : e.s
      e.x = a * s + e.ex
      e.y = b * s + e.ey
      const d = deg[e.on - 1]
      const al = e.on === 1 ? 0 : (flips(d) ? d + 90 : d - 90) - (flips(d) ? 360 : 0)
      const want = e.on === 1 ? 0 : al - Math.max(-24, Math.min(24, al))
      e.turn += (want - e.turn) * (reduced ? 1 : 1 - Math.exp(-dt * 9))
      if (e.on === 1 && !reduced) {
        // the moment it goes under the lens
        const at = (Math.atan2(ring.x - cx, cy - ring.y) / RAD + 360) % 360
        const crossed = deg[0] >= was ? was < at && deg[0] >= at : at > was || at <= deg[0]
        if (crossed) {
          ghost = 1
          note({ f: 2700, dur: 0.045, vol: 0.02, type: 'triangle' })
          if (++passes > 1) see(h, 0)
        }
      } else ghost = 0
      ghost = Math.max(0, ghost - dt * 1.1)
      glass(lg, scene, { D, u, x: e.x, y: e.y, turn: e.turn * RAD, ghost, fresh, ghostText: phrase(hands[0], L), calm: reduced, off })
      watch(real)
    }
    // three ticks that never agree
    if (ms > hushed && entered) {
      ;[1.13, 0.87, 1.61].forEach((v, i) => {
        if (ms < tickAt[i]) return
        tickAt[i] = ms + v * 1000
        note({ f: [2300, 3050, 1500][i], dur: 0.022, vol: [0.0075, 0.005, 0.009][i] * (1 + e.lift * 0.6), type: 'triangle', pan: [-0.2, 0.1, 0][i] })
      })
    }
  }
  let entered = false
  const air = loop('relogio', 0.05)

  const typed = () => roomE.classList.remove('is-hand')
  roomE.addEventListener('pointerdown', () => roomE.classList.add('is-hand'), true)
  addEventListener('keydown', typed)
  const refit = () => measure()
  addEventListener('resize', refit)
  const shown = () => !document.hidden && beat()
  document.addEventListener('visibilitychange', shown)

  const help = stuck(() => {
    if (mem.mode === 'wax') return say('drag')
    const r = mem.rows[mem.rows.length - 1]
    say(!mem.rows.length ? 'lens' : r && !r.full ? 'slide' : 'other')
  }, { after: 14, times: 30, when: () => mem.mode !== 'wait' && !held && performance.now() > free && scrollY < innerHeight * 0.5 && !(mem.mode === 'look' && read() > 4) })

  // ------------------------------------------------ the door opens
  // what this visitor was waiting for
  let news: Say | null = null
  if (red) {
    const old = red
    const r: Row = rowOf(old) ?? { k: old.k, from: old.from, to: old.to, n: old.n, seen: [], full: true, over: false, red: true }
    if (!mem.rows.includes(r)) mem.rows.push(r)
    r.red = true
    if (old.to <= t) {
      r.over = true
      news = 'arrived'
      setWait((red = null))
    } else if (!hands.some((h) => h.n === old.n && same(h, old))) {
      // the visitor cleared the folder, and the hand with it
      mem.rows = mem.rows.filter((q) => q !== r)
      setWait((red = null))
    } else if (mem.mode === 'look' && !mem.hello) news = 'back'
  }
  for (const i of gone) if (MINE.has(i.k) && !mem.rows.some((r) => same(r, i))) mem.rows.unshift({ ...i, n: 0, seen: [], full: true, over: true, red: false })
  mem.rows = mem.rows.filter((r) => r.full)
  measure()
  act()
  paintRoom()
  paintRows()
  beat()
  {
    const a = roomE.getBoundingClientRect()
    const b = rest.getBoundingClientRect()
    lp.x = b.left - a.left
    lp.y = b.top - a.top
  }
  const heart = window.setInterval(beat, 100)
  raf = requestAnimationFrame(frame)
  // the letters are measured: wait for the face they are written in
  void document.fonts?.load("600 40px 'Archivo'").then(() => alive && (blades = hands.map((h) => blade(h, L))))
  void ctx.entered.then(() => {
    if (!alive) return
    entered = true
    ctx.later(500, () => {
      if (mem.hello && !news) return
      const first = !mem.hello
      mem.hello = true
      if (news) say(news)
      else if (first) say('hi', 'lens')
    })
  })
  ctx.onEnd(() => {
    alive = false
    turn++
    line?.stop()
    help.stop()
    air.stop()
    clearInterval(heart)
    cancelAnimationFrame(raf)
    removeEventListener('resize', refit)
    removeEventListener('keydown', typed)
    document.removeEventListener('visibilitychange', shown)
    if (draw) gsap.killTweensOf(draw)
    if (mem.mode === 'wax') mem.mode = 'look'
    delete root.dataset.mode
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1032',
    body: (L) => `<section class="pc-room" aria-labelledby="pc-h">
      <div class="pc-wall">${WALL}</div><div class="pc-camera">${CAM}</div><div class="pc-felt"></div>
      <div class="pc-guard" data-eye="you">${GUARD}</div>
      <div class="pc-lamp">${LAMP}<button type="button" class="pc-sw" aria-label="${T.sw[L]}">${SW}</button></div>
      <div class="pc-warm"></div>
      <div class="pc-clock">${CASE}<div class="pc-dial" role="img" tabindex="-1"><canvas aria-hidden="true"></canvas>${PANE}</div></div>
      <button type="button" class="pc-cup" aria-label="${T.cup[L]}">${CUP}</button>
      <div class="pc-cold"></div>
      <h1 class="pc-h" id="pc-h">SCP-1032<small>${T.name[L]}</small></h1>
      <div class="pc-say" aria-hidden="true"></div><p class="pc-sr sr-only" role="status"></p>
      <section class="pc-book" aria-label="${T.book[L]}"><p class="pc-bh"><span class="pc-day"></span><span class="pc-now"></span></p><ol class="pc-rows" tabindex="0" aria-label="${T.book[L]}"></ol><div class="pc-do"></div><div class="pc-hand" aria-hidden="true">${HAND}</div></section>
      <i class="pc-rest"></i>
      <button type="button" class="pc-lens" aria-label="${T.lens[L]}"><span class="pc-grip">${GRIP}</span><canvas aria-hidden="true"></canvas></button>
    </section>`,
    mount,
    file: FILE,
    ours: OURS,
  })
}
