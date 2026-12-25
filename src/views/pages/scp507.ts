// SCP-507: a man who falls into other worlds, usually in the middle of a word, with whatever is fastened to him.
// Two shifts never come less than two weeks apart. So lunch has two halves: up to day 14 the visitor may fasten things
// to him by hand and he stays; past it nobody touches him, things slide over the table, and any word may be the last.
// Where he comes back depends on what he did there: with the right thing he sat still, without it he wandered off.
import './scp507.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Line as Spoken, type Through } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { best, record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { arms, board, chair, door, EDGE, elsewhere, freezer, him, phone, pudding, reach, sign, SLOT, spoon, table, tape, TAPE_Y, thing, tray, wall } from './scp507-art'
import { ALWAYS, ASK, BACK, BOTH, CHAT, COLD, CUTS, DONE, FAR, FIRST, FIVE, GOT, HAS, HEARD, HELLO, HINT, HOW, HUG, ITEMS, KNOCK, KNOWN, LIMIT, NAME, NAMED, NERVES, NO, NUMBER, ON, ONE, PA, POKE, PUD, RIDE, SIGN_HERE, STAYED, TAPE, TAPE2, TRIPS, UI, WANT_HUG, WANT_SIGN, WARN, YES, type From, type Item, type Line, type Want, type World } from './scp507-lines'
import { napkin } from './scp507-napkin'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const HERE = [
  x('Have lunch with 507. Fasten things to him before he vanishes: only what is on his body goes along.', 'Almoce com o 507. Prenda coisas nele antes que ele suma: só vai junto o que está no corpo dele.'),
  x('Look at the board on the wall. Up to 14 days you may touch him. After that, slide things as far as the tape.', 'Olhe o quadro na parede. Até 14 dias, pode encostar nele. Depois disso, deslize as coisas até a fita.'),
  x('Drag a thing, or just press it. With the keyboard: Tab and Enter.', 'Arraste uma coisa, ou só aperte nela. No teclado: Tab e Enter.'),
]
interface Kept { nick: string; owned: Item[]; fixed: Item[]; seen: string[]; naps: [World | 'both', boolean, string][]; refused: Item | null; hug: boolean; sign: boolean; visits: number; cut: number; last: boolean }
const FRESH: Kept = { nick: '', owned: [...FIRST], fixed: [], seen: [], naps: [], refused: null, hug: false, sign: false, visits: 0, cut: 0, last: true }
type Phase = 'label' | 'hand' | 'slide' | 'gone' | 'back' | 'tale' | 'form' | 'five' | 'end'
type Ev = { item: Item } | { both: true } | { idle: true }
const SHIRTS = [['#2f8a86', '#23706d'], ['#b8574a', '#96423a'], ['#4d6cb0', '#3c5690'], ['#6f8f3f', '#587331'], ['#8a5a9c', '#6f4680']]
const MOUTHS = [1, 2, 1, 0, 2, 1]
const rand = (n: number) => Math.floor(Math.random() * n)

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.k-stage')
  const svg = $<SVGSVGElement>('.k-svg')
  const man = $<SVGGElement>('.k-him')
  const front = $<SVGGElement>('.k-front')
  const things = $<SVGGElement>('.k-things')
  const say = $('.k-say')
  const live = $('.k-live')
  const K: Kept = { ...FRESH, ...getNote<Partial<Kept>>('507', {}) }
  const keep = () => setNote('507', K)
  /** Tests may fix what chance decides. */
  const force: { world?: World; fate?: number; cut?: number } = {}

  let ph: Phase = 'label'
  let day = 13
  let fate = 16
  let on = new Set<Item>(K.fixed)
  let touched = 0
  let ate = false
  let busy = false
  let run = 0
  let u = 1
  let vis = 620
  let camX = 0
  let narrow = false
  const at = (ms: number, fn: () => void) => {
    const r = run
    return later(ms, () => r === run && fn())
  }
  const wait = (ms: number) => new Promise<void>((ok) => at(ms, ok))
  const set = (p: Phase) => {
    ph = p
    root.dataset.ph = p
  }

  // ------------------------------------------------ the picture
  const DOOR = -600
  const FREEZER = 600
  const boardX = () => -Math.min(vis / 2 - 102, 372)
  const phoneX = () => Math.min(vis / 2 - 66, 400)
  const view = () => {
    svg.setAttribute('viewBox', `${camX - vis / 2} ${900 - stage.clientHeight / u} ${vis} ${stage.clientHeight / u}`)
  }
  const size = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    u = Math.min(h / 900, w / 620)
    vis = w / u
    narrow = vis < 1330
    root.classList.toggle('is-tall', vis < 1000)
    stage.style.setProperty('--u', `${u}px`)
    // on a short phone the words would run into the top bar, so they come down a little
    const up = Math.max(u * 704, Math.min(u * 794, h - 192))
    stage.style.setProperty('--say', `${up}px`)
    $('.k-lamps').setAttribute('transform', `translate(0 ${Math.min(0, 900 - h / u)})`)
    $('.k-board').setAttribute('transform', `translate(${boardX()} ${vis < 1000 ? Math.max(226, Math.min(262, 990 - up / u)) : 226})`)
    $('.k-phone').setAttribute('transform', `translate(${phoneX()} ${vis < 800 ? 292 : 410})`)
    view()
    lay(true)
  }
  /** The camera only moves when what matters is outside the picture. */
  const look = (to: number) => {
    const most = Math.max(0, 730 - vis / 2)
    const x1 = Math.max(-most, Math.min(most, to))
    if (Math.abs(x1 - camX) < 1) return Promise.resolve()
    const o = { v: camX }
    return new Promise<void>((ok) => {
      const step = () => ((camX = o.v), view())
      if (reduced) return (o.v = x1), step(), ok()
      gsap.to(o, { v: x1, duration: 0.9, ease: 'power2.inOut', onUpdate: step, onComplete: ok })
    })
  }

  // ------------------------------------------------ the table
  const home = new Map<Item, [number, number]>()
  const moving = new Set<Item>()
  const el = (i: Item) => things.querySelector<SVGGElement>(`[data-i="${i}"]`)
  const pos = (g: Element, a: number, b: number, s = 1) => {
    ;(g as SVGGElement).dataset.x = String(a)
    ;(g as SVGGElement).dataset.y = String(b)
    g.setAttribute('transform', `translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${s.toFixed(3)})`)
  }
  const free = () => K.owned.filter((i) => !on.has(i))
  const lay = (still = false) => {
    const list = K.owned.filter((i) => !K.fixed.includes(i))
    const tight = vis < 860 && list.length > 4
    const rows = tight ? [list.slice(0, 3), list.slice(3)] : [list]
    rows.forEach((r, j) => {
      const gap = Math.min(178, (Math.min(vis, 1000) - 20) / r.length)
      r.forEach((i, n) => {
        const p: [number, number] = [(n - (r.length - 1) / 2) * gap, tight ? 776 + j * 78 : 800 + (n % 2) * 22]
        home.set(i, p)
        const g = el(i)
        if (g && !moving.has(i) && still) pos(g, p[0], p[1])
      })
    })
  }
  const deal = () => {
    things.innerHTML = K.owned.filter((i) => !on.has(i)).map((i) => thing(i, `${NAME[i][L]}, ${UI.fasten[L]}`)).join('')
    lay(true)
  }
  const names = () => things.querySelectorAll<SVGGElement>('[data-i]').forEach((g) => g.setAttribute('aria-label', `${NAME[g.dataset.i as Item][L]}, ${(day > 14 ? UI.slide : UI.fasten)[L]}`))
  const wear = () => ITEMS.forEach((i) => root.classList.toggle(`w-${i}`, on.has(i)))
  const dress = () => {
    const nick = esc(K.nick)
    man.innerHTML = him(UI.label[L], nick)
    $('.k-peek').innerHTML = $('.k-ghost').innerHTML = him(UI.label[L], nick)
    root.classList.toggle('w-label', !!K.nick)
  }
  const mood = (m: string) => (root.dataset.mood = m)

  // ------------------------------------------------ the board
  const counts = (n: number, away = false) => {
    const t = (away ? UI.away : UI.board)[L]
    const i = t.lastIndexOf(' ', Math.ceil(t.length * 0.62))
    const g = $('.k-board')
    const s = g.querySelectorAll('.k-bt tspan')
    s[0].textContent = i > 0 ? t.slice(0, i) : t
    if (i > 9) s[0].setAttribute('textLength', '150'), s[0].setAttribute('lengthAdjust', 'spacingAndGlyphs')
    else s[0].removeAttribute('textLength')
    s[1].textContent = i > 0 ? t.slice(i + 1) : ''
    const d = String(n).padStart(2, '0')
    g.querySelectorAll('.k-dg').forEach((e, k) => {
      if (e.textContent === d[k]) return
      e.textContent = d[k]
      if (!reduced) gsap.fromTo(e.parentElement!.firstElementChild!.nextElementSibling!, { scaleY: 0.1, transformOrigin: '50% 50%' }, { scaleY: 1, duration: 0.24, ease: 'power2.out' })
    })
    hush({ f: 1700, to: 900, q: 2, dur: 0.05, vol: 0.09 })
    root.classList.toggle('is-over', !away && n > 14)
    root.classList.toggle('is-away', away)
  }

  // ------------------------------------------------ words
  let now: Spoken | null = null
  let tick = 0
  let said = 0
  const quiet = () => {
    clearInterval(tick)
    now?.stop()
    now = null
    root.dataset.mouth = '0'
  }
  /** Types a line in the balloon and waits for the voice, or for the eyes. `hold` leaves no pause at the end. */
  const talk = async (o: Line, how: { through?: Through; hold?: boolean; after?: string; from?: 'him' | 'pa' | 'door' | 'freezer' | 'phone'; pan?: number } = {}) => {
    const mine = ++said
    const r = run
    const ok = () => mine === said && r === run
    quiet()
    const t = o.t[L]
    const from = how.from ?? 'him'
    say.className = `k-say is-${from}${t === t.toUpperCase() && t.length > 20 ? ' is-loud' : ''}`
    say.hidden = false
    const pre = how.after ?? ''
    say.innerHTML = `<p aria-hidden="true">${esc(pre)}<span></span><i></i></p>`
    live.textContent = (from === 'him' || from === 'pa' ? '' : `${UI[from][L]}: `) + pre + t
    const a = say.querySelector('span')!
    const b = say.querySelector('i')!
    b.textContent = how.hold ? '' : t
    if (!reduced && !pre) gsap.fromTo(say.firstElementChild, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22 })
    const v = await voice(`507.${o.k}`, { through: how.through ?? (from === 'pa' ? 'pa' : from === 'phone' ? 'phone' : from === 'him' ? 'dry' : 'far'), pan: how.pan })
    if (!ok()) return v.stop()
    now = v
    const step = v.on ? Math.max(16, (v.seconds * 1000 - 120) / t.length) : reduced ? 12 : 34
    let i = 0
    await new Promise<void>((end) => {
      tick = window.setInterval(() => {
        if (!ok()) return end()
        i++
        a.textContent = t.slice(0, i)
        b.textContent = how.hold ? '' : t.slice(i)
        if (from === 'him') {
          root.dataset.mouth = /[\s.,…!?]/.test(t[i - 1] ?? ' ') ? '0' : String(MOUTHS[i % 6])
          // no recording yet: a low murmur keeps the pace of his voice
          if (!v.on && i % 3 === 1 && /\p{L}/u.test(t[i - 1] ?? '')) note({ f: 118 + ((i * 29) % 34), to: 108 + ((i * 17) % 30), type: 'triangle', dur: 0.07, vol: 0.022 })
        }
        if (i >= t.length) {
          clearInterval(tick)
          end()
        }
      }, step)
      ctx.onEnd(() => clearInterval(tick))
      at(t.length * step + 4000, end)
    })
    if (!ok()) return
    root.dataset.mouth = '0'
    if (how.hold) return
    if (v.on) await Promise.race([v.done, wait(2500)])
    // the end of a broken word is short, and it is the best part: it stays long enough to be read
    await wait(Math.max(pre ? 1700 : 0, v.on ? 420 : 620 + t.length * 24))
  }
  const shush = () => {
    said++
    quiet()
    say.hidden = true
  }

  // ------------------------------------------------ what the visitor does
  let heard: ((e: Ev) => void) | null = null
  let queue: Ev | null = null
  const tell = (e: Ev) => {
    if (heard) {
      const f = heard
      heard = null
      f(e)
    } else queue = e
  }
  const next = () => new Promise<Ev>((ok) => {
    if (queue) {
      const e = queue
      queue = null
      return ok(e)
    }
    heard = ok
  })
  /** He talks, and stops when something is done to him. */
  const during = async (l: Line): Promise<Ev | null> => {
    const p = next()
    const e = await Promise.race([talk(l).then(() => null), p])
    if (!e) heard = null
    return e
  }
  const give = async (i: Item) => {
    const g = el(i)
    if (!g || on.has(i) || moving.has(i) || busy) return
    if (ph === 'hand') {
      moving.add(i)
      const [a, b, s] = SLOT[i]
      const gone = () => {
        moving.delete(i)
        g.remove()
        on.add(i)
        wear()
        glow('')
        sfx(i === 'torch' || i === 'glass' ? 'trinco' : i === 'lunch' ? 'papel' : 'tecido', { vol: 0.5 })
        note({ f: 520, to: 660, dur: 0.09, vol: 0.03 })
        tell({ item: i })
      }
      busy = true
      if (reduced) return gone()
      const o = { x: +g.dataset.x!, y: +g.dataset.y!, s: 1 }
      gsap.to(o, { x: a, y: EDGE + b, s, duration: 0.34, ease: 'power2.inOut', onUpdate: () => pos(g, o.x, o.y, o.s), onComplete: gone })
    } else if (ph === 'slide') {
      moving.add(i)
      busy = true
      const o = { x: +g.dataset.x!, y: +g.dataset.y! }
      const to = Math.max(-130, Math.min(130, o.x))
      hush({ f: 900, to: 420, q: 0.8, dur: 0.34, vol: 0.09 })
      const reached = () => {
        // he pulls it over and fastens it himself
        const q = { x: to, y: TAPE_Y - 6, s: 1 }
        const done = () => {
          moving.delete(i)
          // he may be gone by now, and then it stays where it stopped
          if (ph !== 'slide') return
          g.remove()
          on.add(i)
          wear()
          sfx(i === 'lunch' ? 'papel' : 'tecido', { vol: 0.45 })
          tell({ item: i })
        }
        if (reduced) return done()
        gsap.to(q, { x: SLOT[i][0], y: EDGE + SLOT[i][1], s: SLOT[i][2], duration: 0.5, delay: 0.12, ease: 'power2.inOut', onUpdate: () => ph === 'slide' && pos(g, q.x, q.y, q.s), onComplete: done })
      }
      if (reduced) return reached()
      gsap.to(o, { x: to, y: TAPE_Y - 6, duration: 0.42, ease: 'power3.out', onUpdate: () => pos(g, o.x, o.y), onComplete: reached })
    }
  }
  /** Somebody's hand is on him. */
  const touch = () => {
    if (ph === 'five') return clap()
    if (busy || ph === 'label' || ph === 'gone' || ph === 'back' || ph === 'tale' || ph === 'form' || ph === 'end') return
    if (ph === 'hand') {
      if (!poked) poked = true, void talk(POKE)
      if (!reduced) gsap.fromTo(man, { x: 0 }, { x: 5, duration: 0.07, repeat: 5, yoyo: true })
      return
    }
    if (cutting) return
    help.miss()
    if (touched++) return tell({ both: true })
    busy = true
    mood('stop')
    sfx('cadeira', { vol: 0.5 })
    if (!reduced) gsap.fromTo([man, front], { x: 0 }, { x: -16, duration: 0.12, yoyo: true, repeat: 1 })
    void talk(WARN).then(() => {
      if (ph === 'slide') mood('')
      busy = false
    })
  }
  let poked = false
  let cutting = false

  const glow = (i: Item | '') => {
    const s = $('.k-slot')
    s.classList.toggle('is-on', !!i)
    if (i) s.setAttribute('transform', `translate(${SLOT[i][0]} ${EDGE + SLOT[i][1]})`), s.querySelector('circle')!.setAttribute('r', i === 'blanket' ? '120' : '46')
  }
  let grab: { i: Item; g: SVGGElement; id: number; dx: number; dy: number; far: number; sx: number; sy: number; over: number; vy: number; ly: number; lt: number } | null = null
  const world = (e: PointerEvent): [number, number] => {
    const r = stage.getBoundingClientRect()
    return [(e.clientX - r.left) / u + camX - vis / 2, 900 - (r.bottom - e.clientY) / u]
  }
  const over = (a: number, b: number) => Math.abs(a) < 196 && b < EDGE + 34 && b > 200
  things.addEventListener('pointerdown', (e) => {
    const g = (e.target as Element).closest<SVGGElement>('[data-i]')
    if (!g || grab || busy || moving.has(g.dataset.i as Item)) return
    e.preventDefault()
    const [a, b] = world(e)
    gsap.killTweensOf(g)
    grab = { i: g.dataset.i as Item, g, id: e.pointerId, dx: +g.dataset.x! - a, dy: +g.dataset.y! - b, far: 0, sx: e.clientX, sy: e.clientY, over: 0, vy: 0, ly: b, lt: performance.now() }
    try { stage.setPointerCapture(e.pointerId) } catch { /* it is gone already */ }
    things.append(g)
    g.classList.add('is-held')
    hush({ f: 700, to: 420, q: 1, dur: 0.05, vol: 0.06 })
  })
  const back = (g: SVGGElement, i: Item, fall = false) => {
    const p = home.get(i)!
    const o = { x: +g.dataset.x!, y: +g.dataset.y! }
    const land = () => (sfx(i === 'blanket' || i === 'lunch' ? 'tecido' : i === 'plugs' ? 'botao' : 'metal', { vol: fall ? 0.5 : 0.18 }), hush({ f: 300, to: 130, q: 0.8, dur: 0.1, vol: fall ? 0.13 : 0.05 }))
    if (reduced) return pos(g, p[0], p[1]), land()
    if (fall) {
      land()
      gsap.to(o, { x: o.x, y: Math.max(740, Math.min(846, o.y + 90)), duration: 0.42, ease: 'bounce.out', onUpdate: () => pos(g, o.x, o.y) })
      gsap.fromTo(g.querySelector('.k-in'), { rotate: 0 }, { rotate: 14, duration: 0.42, transformOrigin: '50% 50%', ease: 'bounce.out' })
    } else gsap.to(o, { x: p[0], y: p[1], duration: 0.34, ease: 'power2.out', onUpdate: () => pos(g, o.x, o.y), onComplete: land })
  }
  const move = (e: PointerEvent) => {
    if (!reduced && ph !== 'gone') {
      const [a, b] = world(e)
      const k = root.querySelector<SVGGElement>('.k-him .k-pup')
      if (k) k.style.transform = `translate(${Math.max(-4, Math.min(4, a / 90)).toFixed(1)}px, ${Math.max(-2, Math.min(4, (b - 290) / 120)).toFixed(1)}px)`
    }
    if (!grab || e.pointerId !== grab.id) return
    const [a, b] = world(e)
    grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy))
    if (grab.far < 5) return
    const t = performance.now()
    if (t > grab.lt) grab.vy = grab.vy * 0.6 + ((b - grab.ly) / (t - grab.lt)) * 0.4
    grab.ly = b
    grab.lt = t
    const h = stage.clientHeight / u
    pos(grab.g, Math.max(camX - vis / 2 + 40, Math.min(camX + vis / 2 - 40, a + grab.dx)), Math.max(900 - h + 60, Math.min(872, b + grab.dy)), 1.06)
    if (ph === 'hand') return glow(grab.i)
    if (ph !== 'slide') return
    // past the tape is his side. Passing by on a push is fine; staying on him is touching him.
    if (!over(a, b)) return void (grab.over = 0)
    if (!grab.over) grab.over = t
    const id = grab.id
    at(190, () => {
      if (!grab || grab.id !== id || !grab.over || performance.now() - grab.over < 180 || ph !== 'slide') return
      const q = grab
      grab = null
      q.g.classList.remove('is-held')
      back(q.g, q.i)
      touch()
    })
  }
  const drop = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return
    const q = grab
    grab = null
    q.g.classList.remove('is-held')
    glow('')
    const [a, b] = world(e)
    if (e.type === 'pointercancel') return back(q.g, q.i)
    pos(q.g, +q.g.dataset.x!, +q.g.dataset.y!)
    if (q.far < 6) return void give(q.i)
    if (ph === 'hand' && over(a, b)) return void give(q.i)
    if (ph === 'slide' && (b < TAPE_Y + 60 || q.vy < -0.5)) return void give(q.i)
    if (ph === 'hand' || ph === 'slide') help.miss()
    back(q.g, q.i)
  }
  // a finger that holds a thing must not scroll the page
  stage.addEventListener('touchmove', (e) => { if (grab && e.cancelable) e.preventDefault() }, { passive: false })
  stage.addEventListener('pointermove', move)
  stage.addEventListener('pointerup', drop)
  stage.addEventListener('pointercancel', drop)
  const act = (t: Element, key = false) => {
    if (t.closest('.k-form, .k-tag, .k-end')) return
    const g = t.closest<SVGGElement>('[data-i]')
    if (g && key) return void give(g.dataset.i as Item)
    if (t.closest('.k-puds')) return eat()
    const p = t.closest<HTMLElement>('[data-p]')
    if (p) return opened(p.dataset.p as From)
    if (t.closest('.k-hand5')) return clap()
    if (t.closest('.k-him, .k-front')) touch()
  }
  stage.addEventListener('click', (e) => act(e.target as Element, e.detail === 0))
  stage.addEventListener('keydown', (e) => {
    const t = e.target as Element
    if ((e.key === 'Enter' || e.key === ' ') && t.closest('svg [role="button"]')) e.preventDefault(), act(t, true)
  })
  const eat = () => {
    if (ph !== 'gone' && ph !== 'back') return
    if (ate) return
    ate = true
    root.classList.add('is-ate')
    sfx('copo', { vol: 0.3 })
    note({ f: 240, to: 170, dur: 0.12, vol: 0.05 })
  }

  // ------------------------------------------------ gone, in the middle of a word
  const pop = () => {
    // the air closes over the place where he was: dry and low, never a bang
    hush({ f: 520, to: 90, q: 0.7, type: 'lowpass', dur: 0.13, vol: 0.2, attack: 0.012 })
    note({ f: 96, to: 52, dur: 0.12, vol: 0.09 })
    cap(HEARD.gone)
    if (reduced) return
    gsap.fromTo('.k-air ellipse', { scale: 1, opacity: 0.75, transformOrigin: '50% 50%' }, { scale: 0.06, opacity: 0, duration: 0.4, ease: 'power3.in', stagger: 0.05 })
    gsap.fromTo('.k-chair', { rotate: 0, transformOrigin: '50% 100%' }, { rotate: 2.4, duration: 0.12, repeat: 5, yoyo: true, ease: 'sine.inOut' })
  }
  /** Where the balloon hangs: beside whoever is talking, on the side that has room. */
  const beside = (a: number) => {
    root.style.setProperty('--at', String(Math.round(a - camX)))
    root.classList.toggle('say-l', a - camX > 120)
  }
  const absent = (y: boolean) => root.classList.toggle('no-him', y)
  const cut = async () => {
    cutting = true
    const n = force.cut ?? (K.visits ? (K.cut % CUTS.length) : 0)
    K.cut = n + 1
    const [a, b] = CUTS[n]
    await talk(a, { hold: true })
    // from here to the next line nothing waits
    set('gone')
    cutting = false
    quiet()
    absent(true)
    say.classList.add('is-cut')
    pop()
    glow('')
    if (grab) {
      const q = grab
      grab = null
      q.g.classList.remove('is-held')
      back(q.g, q.i, true)
      cap(HEARD.drop)
    }
    moving.forEach((i) => el(i) && back(el(i)!, i, true))
    moving.clear()
    busy = false
    queue = null
    return [a.t[L], b] as const
  }
  const pick = (): [World, boolean] => {
    const has = (w: World) => !TRIPS[w].need || on.has(TRIPS[w].need!)
    if (force.world) return [force.world, has(force.world)]
    const all = Object.keys(TRIPS) as World[]
    const fresh = all.filter((w) => !K.seen.some((s) => s.startsWith(w)))
    // the first trip shows that what was fastened mattered; the second, that what was left behind did too
    if (!K.visits) {
      const good = fresh.filter((w) => TRIPS[w].need && has(w))
      const w = (good.length ? good : fresh)[rand((good.length ? good : fresh).length)]
      return [w, has(w)]
    }
    const owe = K.refused && fresh.find((w) => TRIPS[w].need === K.refused && !has(w))
    if (owe) return [owe, false]
    const other = all.filter((w) => !K.seen.includes(w + (has(w) ? '+' : '-')))
    const from = fresh.length ? fresh : other.length ? other : all
    const turn = from.filter((w) => has(w) !== K.last)
    const list = turn.length ? turn : from
    const w = list[rand(list.length)]
    return [w, has(w)]
  }

  /** Something in the room has to be answered: a door, or the phone. */
  let waiting: { p: From; ok: () => void } | null = null
  const opened = (p: From) => {
    if (waiting?.p !== p) return
    const f = waiting.ok
    waiting = null
    root.classList.remove(`at-${p}`)
    main.querySelectorAll('[data-p]').forEach((e) => (e.removeAttribute('role'), e.removeAttribute('tabindex')))
    f()
  }
  const answer = (p: From, noise: () => void) => new Promise<void>((ok) => {
    waiting = { p, ok }
    root.classList.add(`at-${p}`)
    const e = main.querySelector<SVGGElement>(`[data-p="${p}"]`)!
    e.setAttribute('role', 'button')
    e.setAttribute('tabindex', '0')
    if (e.contains(document.activeElement) || document.activeElement === document.body) e.focus({ preventScroll: true })
    noise()
    const id = window.setInterval(() => (waiting?.p === p ? noise() : clearInterval(id)), 4200)
    ctx.onEnd(() => clearInterval(id))
  })
  /** He walks from a door to his chair. The table hides his legs. */
  const place = (a: number, b: number, s: number, up: boolean) => {
    root.classList.toggle('is-up', up)
    man.setAttribute('transform', `translate(${a} ${b}) scale(${s})`)
  }
  const seat = () => place(0, EDGE, 1, false)
  const walk = async (from: number) => {
    const o = { k: 0 }
    ;[0, 0.36, 0.72, 1.08].forEach((d) => sfx('passo-concreto', { vol: 0.35, at: d, pan: Math.sign(from) * (0.6 - d * 0.5) }))
    void look(0)
    if (!reduced) {
      await new Promise<void>((ok) => {
        gsap.to(o, { k: 1, duration: 1.4, ease: 'power1.inOut', onUpdate: () => place(from * (1 - o.k), 451 + (EDGE - 451) * o.k - Math.abs(Math.sin(o.k * 12)) * 7, 0.62 + 0.38 * o.k, true), onComplete: ok })
      })
    }
    sfx('cadeira', { vol: 0.5 })
    seat()
  }
  const knocks = (pan: number, low = false) => () => {
    ;[0, 0.2, 0.4].forEach((d) => (hush({ f: low ? 190 : 460, to: low ? 110 : 240, q: 1.4, dur: 0.08, vol: 0.16, at: d, pan }), note({ f: low ? 74 : 150, to: low ? 52 : 90, dur: 0.09, vol: 0.09, at: d, pan })))
    if (!reduced) gsap.fromTo(low ? '.k-freezer .k-leaf' : '.k-door .k-leaf', { x: 0 }, { x: 3, duration: 0.05, repeat: 5, yoyo: true })
  }
  const comeBack = async (from: From, first: string, b: Line) => {
    set('back')
    if (from === 'chair') {
      absent(false)
      pop()
      seat()
      return void (await talk(b, { after: first }))
    }
    if (from === 'phone') {
      cap(HEARD.ring)
      await look(phoneX())
      beside(phoneX())
      await answer('phone', () => (sfx('telefone', { vol: 0.4, pan: 0.5 }), !reduced && gsap.fromTo('.k-hs', { rotate: 0, transformOrigin: '50% 50%' }, { rotate: 3, duration: 0.05, repeat: 15, yoyo: true })))
      root.classList.add('is-call')
      sfx('telefone-tira', { vol: 0.5 })
      const wind = loop('vento', 0.14)
      ctx.onEnd(() => wind.stop())
      await talk(b, { after: first, from: 'phone' })
      await talk(FAR, { from: 'phone' })
      wind.stop()
      root.classList.remove('is-call')
      sfx('telefone-poe', { vol: 0.5 })
      shush()
      await wait(900)
      from = 'door'
    } else {
      const cold = from === 'freezer'
      cap(cold ? HEARD.cold : HEARD.knock, cold ? 0.6 : -0.6)
      root.classList.add('is-there')
      await look(cold ? FREEZER : DOOR)
      beside(cold ? FREEZER : DOOR)
      const p = answer(from, knocks(cold ? 0.5 : -0.5, cold))
      void talk(cold ? COLD : KNOCK, { from: cold ? 'freezer' : 'door', pan: cold ? 0.4 : -0.4 })
      await p
    }
    const x0 = from === 'freezer' ? FREEZER : DOOR
    await look(x0)
    beside(x0)
    if (from === 'freezer') sfx('gelo', { vol: 0.3 }), sfx('porta-metal', { vol: 0.5, pan: 0.4 })
    else sfx('porta-madeira', { vol: 0.5, pan: -0.4 })
    root.classList.remove('is-there')
    root.classList.add(`open-${from}`)
    place(x0, 451, 0.62, true)
    absent(false)
    if (first && !callDone) await talk(b, { after: first })
    else await wait(500)
    shush()
    beside(0)
    await walk(x0)
    root.classList.remove(`open-${from}`)
    if (callDone) await talk(RIDE)
  }
  let callDone = false

  // ------------------------------------------------ telling it
  const draw = (layer: string) => {
    const g = $(`.k-nap .${layer}`)
    g.classList.add('is-on')
    if (reduced) return
    const all = [...g.querySelectorAll<SVGElement>('path, text')]
    const each = 1.9 / Math.max(6, all.length)
    all.forEach((e, i) => gsap.fromTo(e, e.tagName === 'path' ? { strokeDashoffset: 1 } : { opacity: 0 }, e.tagName === 'path' ? { strokeDashoffset: 0, duration: Math.max(0.35, each * 2), delay: i * each, ease: 'none' } : { opacity: 1, duration: 0.25, delay: i * each }))
    for (let i = 0; i < 4; i++) sfx('caneta', { vol: 0.22, at: i * 0.5 })
  }
  const paper = (w: World | 'both', yes: boolean) => {
    const n = $('.k-nap')
    n.innerHTML = `<svg viewBox="0 0 300 210" role="img" aria-label="${UI.napkin[L]}">${napkin(w, yes, L, esc(K.nick))}</svg>`
    n.hidden = false
    sfx('papel', { vol: 0.4 })
    if (!reduced) gsap.fromTo(n, { y: 60, rotate: 3, opacity: 0 }, { y: 0, rotate: -1.6, opacity: 1, duration: 0.45, ease: 'power3.out' })
  }
  const tale = async (w: World, yes: boolean) => {
    set('tale')
    const o = TRIPS[w]
    const [a, b] = yes ? o.yes : o.no
    paper(w, yes)
    draw('n-a')
    await talk(o.where)
    draw('n-b')
    await talk(a)
    await talk(b)
    if (ate) mood('sad'), await talk(PUD), mood('')
  }

  // ------------------------------------------------ the yellow form
  const wish = (w: World | 'both', yes: boolean): Want => {
    if (w === 'both') return { kind: 'sign' }
    const need = TRIPS[w].need
    if (!yes && need && K.owned.includes(need) && !K.fixed.includes(need)) return { kind: 'always', item: need }
    if (!yes && need && !K.owned.includes(need)) return { kind: 'item', item: need }
    if (w === 'void' && !K.hug) return { kind: 'hug' }
    const more = ITEMS.find((i) => !K.owned.includes(i))
    if (more) return { kind: 'item', item: more }
    const loose = K.owned.find((i) => !K.fixed.includes(i))
    return loose && !K.hug ? { kind: 'hug' } : loose ? { kind: 'always', item: loose } : { kind: 'hug' }
  }
  const words = (q: Want): [Text, Text] => (q.kind === 'item' ? ASK[q.item] : q.kind === 'always' ? [ALWAYS[q.item], STAYED] : q.kind === 'hug' ? WANT_HUG : WANT_SIGN)
  const form = (q: Want) => new Promise<boolean>((ok) => {
    set('form')
    const [what, why] = words(q)
    const f = $('.k-form')
    f.innerHTML = `<div class="k-pap"><h2>${UI.formH[L]}</h2><p><span>${UI.what[L]}</span><b>${esc(what[L])}</b></p><p><span>${UI.why[L]}</span><b>${esc(why[L])}</b></p><p class="k-sig">${esc(K.nick)}</p><i class="k-mark" hidden></i></div>
      <div class="k-stamps"><button type="button" class="is-y" data-s="1" aria-label="${UI.stampY[L]}"><span aria-hidden="true"></span>${UI.yes[L]}</button><button type="button" class="is-n" data-s="" aria-label="${UI.stampN[L]}"><span aria-hidden="true"></span>${UI.no[L]}</button></div>`
    f.hidden = false
    sfx('papel', { vol: 0.45 })
    if (!reduced) gsap.fromTo(f, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' })
    void talk(SIGN_HERE)
    focusEnd(f.querySelector('h2')!)
    f.onclick = (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-s]')
      if (!b) return
      f.onclick = null
      const y = !!b.dataset.s
      const m = f.querySelector<HTMLElement>('.k-mark')!
      f.querySelectorAll('button').forEach((k) => (k.disabled = true))
      const hit = () => {
        m.textContent = (y ? UI.yes : UI.no)[L]
        m.className = `k-mark ${y ? 'is-y' : 'is-n'}`
        m.hidden = false
        sfx('carimbo', { vol: 0.7 })
        hush({ f: 260, to: 120, q: 0.8, dur: 0.09, vol: 0.16 })
        if (!reduced) gsap.fromTo('.k-pap', { y: 0 }, { y: 4, duration: 0.06, yoyo: true, repeat: 1 })
        at(700, () => ok(y))
      }
      if (reduced) return hit()
      // the stamp goes to the paper and back
      const r = b.getBoundingClientRect()
      const t = f.querySelector('.k-pap')!.getBoundingClientRect()
      gsap.timeline().to(b, { x: t.right - 96 - (r.left + r.width / 2), y: t.bottom - 66 - (r.top + r.height / 2), rotate: -8, duration: 0.3, ease: 'power2.in', onComplete: hit }).to(b, { x: 0, y: 0, rotate: 0, duration: 0.35, delay: 0.12, ease: 'power2.out' })
    }
  })
  const settle = (q: Want, y: boolean) => {
    if (q.kind === 'item') y ? (K.owned.push(q.item), (K.refused = null)) : (K.refused = q.item)
    else if (q.kind === 'always') y && K.fixed.push(q.item)
    else if (q.kind === 'sign') K.sign = y
    else if (y) K.hug = true
  }

  // ------------------------------------------------ zero days: now you may
  let clapped: (() => void) | null = null
  const clap = () => {
    if (!clapped) return
    const f = clapped
    clapped = null
    hush({ f: 1500, to: 700, q: 0.7, dur: 0.05, vol: 0.2, attack: 0.002 })
    cap(HEARD.clap)
    if (!reduced) gsap.fromTo('.k-star', { scale: 0.3, opacity: 1, transformOrigin: '50% 50%' }, { scale: 1.5, opacity: 0, duration: 0.5, ease: 'power2.out' })
    f()
  }
  const five = async (hug: boolean) => {
    set('five')
    mood(hug ? 'hug' : 'five')
    const h = $('.k-hand5')
    h.setAttribute('aria-label', (hug ? UI.hug : UI.five)[L])
    h.setAttribute('transform', hug ? `translate(0 ${EDGE - 150})` : `translate(172 ${EDGE - 154})`)
    h.querySelector('.k-ring')!.setAttribute('r', hug ? '150' : '64')
    void talk(hug ? HUG : FIVE)
    later(100, () => matchMedia('(pointer: fine)').matches && $<HTMLElement>('.k-hand5')?.focus({ preventScroll: true }))
    const did = await Promise.race([new Promise<boolean>((ok) => (clapped = () => ok(true))), wait(16000).then(() => false)])
    clapped = null
    if (did && hug) {
      sfx('tecido', { vol: 0.6 })
      mood('held')
      if (!reduced) gsap.to(man, { attr: { transform: `translate(0 ${EDGE + 40}) scale(1.16)` }, duration: 0.7, ease: 'power2.out' })
      await wait(2200)
      seat()
    }
    mood('glad')
    if (did) await talk(DONE)
  }

  const finish = async (w: World | 'both', yes: boolean) => {
    set('end')
    K.visits++
    const key = w === 'both' ? w : w + (yes ? '+' : '-')
    if (!K.seen.includes(key)) K.seen.push(key)
    K.naps = [...K.naps.filter((n) => n[0] !== w || n[1] !== yes), [w, yes, K.nick] as Kept['naps'][number]].slice(-8)
    if (w !== 'both') K.last = yes
    keep()
    record('scp-507', (best('scp-507', 'trips') ?? 0) + 1, 'trips')
    shush()
    // the drawing goes to the freezer door, with the others
    await look(FREEZER)
    fridge(true)
    sfx('papel', { vol: 0.4, pan: 0.5 })
    note({ f: 880, dur: 0.06, vol: 0.03, pan: 0.5 })
    await wait(narrow ? 1700 : 600)
    await look(0)
    const e = $('.k-end')
    e.innerHTML = `<button type="button" data-a="again">${esc(UI.again[L].replace('{n}', K.nick))}</button><button type="button" class="is-q" data-a="other">${UI.other[L]}</button>`
    e.hidden = false
    if (!reduced) gsap.fromTo(e, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
    focusEnd(e.querySelector('button')!)
  }
  const fridge = (fresh = false) => {
    const g = $('.k-fridge')
    g.innerHTML = K.naps.map(([w, yes, nick], i) => `<g transform="translate(${-8 + (i % 2) * 58} ${-350 + Math.floor(i / 2) * 78 + (i % 2) * 10}) rotate(${[-4, 3, 2, -3][i % 4]})"><g class="k-fn"><rect x="-32" y="-24" width="64" height="46" fill="#fffdf6" stroke="#c9ced8" stroke-width="1.500"/><g class="k-ink" transform="translate(-30 -21) scale(.2)">${napkin(w, yes, L, esc(nick))}</g><circle cy="-23" r="5" fill="${['#e8743b', '#2f63b8', '#c43a4b', '#f6cf4b'][i % 4]}"/></g></g>`).join('')
    if (fresh && !reduced) gsap.from(g.lastElementChild!.firstElementChild, { scale: 1.8, opacity: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'power2.out' })
  }

  // ------------------------------------------------ one lunch after another
  const tomorrow = async (over: boolean) => {
    shush()
    day++
    if (!reduced) {
      gsap.fromTo('.k-dusk', { opacity: 0 }, { opacity: 0.55, duration: 0.32, yoyo: true, repeat: 1, ease: 'sine.inOut' })
      await wait(340)
    }
    const s = SHIRTS[(day + K.visits) % SHIRTS.length]
    root.style.setProperty('--shirt', s[0])
    root.style.setProperty('--shirt2', s[1])
    counts(day)
    if (over) {
      root.classList.add('is-far')
      sfx('cadeira', { vol: 0.5 })
      hush({ f: 2600, to: 1500, q: 2, dur: 0.4, vol: 0.08, at: 0.35 })
      names()
    }
    await wait(reduced ? 200 : 380)
  }
  const visit = async () => {
    run++
    const r0 = run
    const live1 = () => r0 === run
    // the slate
    on = new Set(K.fixed)
    touched = 0
    ate = poked = busy = cutting = callDone = false
    queue = heard = clapped = waiting = null
    day = 13
    fate = force.fate ?? (K.visits ? 15 + rand(3) : 16)
    root.classList.remove('is-far', 'is-ate', 'is-there', 'is-call', 'open-door', 'open-freezer', 'has-snow', 'has-frost', 'at-door', 'at-freezer', 'at-phone')
    root.classList.toggle('has-sign', K.sign)
    absent(false)
    seat()
    mood('')
    dress()
    deal()
    wear()
    fridge()
    counts(13)
    $('.k-nap').hidden = $('.k-form').hidden = $('.k-end').hidden = true
    camX = 0
    view()
    beside(0)
    if (!K.nick) {
      await tagHim()
      if (!live1()) return
    }
    set('hand')
    names()
    let e: Ev | null = null
    if (!K.visits) e = await during(HOW)
    else e = await during(BACK[K.visits % 3])
    // days 13 and 14: by hand
    for (; day <= 14; ) {
      if (free().length || e) {
        if (!e) e = await next()
        if (!live1()) return
        if ('item' in e) {
          await talk(ON[e.item])
          if (day === 13 && !K.visits) await talk(ONE)
        }
        busy = false
      } else await wait(400)
      if (!live1()) return
      e = null
      await tomorrow(day === 14)
      if (day === 14) e = await during(CHAT[K.visits % CHAT.length])
    }
    // from here on he can go
    set('slide')
    queue = null
    busy = false
    if (!K.visits) {
      // this has to be read: the table waits
      busy = true
      await talk(LIMIT)
      await talk(TAPE)
      busy = false
    } else if (day < fate) await talk(TAPE2)
    let k = 0
    while (day < fate) {
      const ev = await Promise.race([free().length ? next() : new Promise<Ev>(() => {}), wait(free().length ? 15000 : 600).then((): Ev => ({ idle: true }))])
      heard = null
      if (!live1()) return
      if ('both' in ev) return void both()
      if ('item' in ev) await talk(GOT[k++ % 2])
      else if (free().length) await talk(NERVES[k++ % 2])
      busy = false
      if (!live1()) return
      if (queue && 'both' in (queue as Ev)) return void both()
      await tomorrow(false)
    }
    help.ok()
    if (K.visits > 0 && day === fate && fate > 15) await talk(NERVES[(K.visits + 1) % 2])
    const [first, b] = await cut()
    if (!live1()) return
    const [w, yes] = pick()
    const o = TRIPS[w]
    // he is away. Somebody says so on the loudspeaker, and the board counts
    await wait(1500)
    counts(0, true)
    const pa = talk2(PA)
    for (let i = 1; i <= o.days; i++) {
      await wait(reduced ? 120 : 620)
      counts(i, true)
      if (!reduced) gsap.fromTo('.k-dusk', { opacity: 0 }, { opacity: 0.2, duration: 0.28, yoyo: true, repeat: 1, ease: 'sine.inOut' })
    }
    await pa
    await wait(700)
    if (!live1()) return
    const from = o.from[yes ? 0 : 1]
    callDone = from === 'phone'
    if (w === 'snow') root.classList.add('has-snow')
    if (from === 'freezer') root.classList.add('has-frost')
    if (yes && o.need === 'lunch') on.delete('lunch')
    wear()
    await comeBack(from, first, b)
    if (!live1()) return
    root.classList.remove('is-far')
    counts(0)
    await wait(300)
    await tale(w, yes)
    if (!live1()) return
    await after(w, yes)
  }
  /** The loudspeaker leaves his broken sentence hanging where it is. */
  const talk2 = async (o: Line) => {
    const p = $('.k-pa')
    p.textContent = o.t[L]
    p.hidden = false
    note({ f: 660, dur: 0.22, vol: 0.04 })
    note({ f: 520, dur: 0.3, vol: 0.04, at: 0.24 })
    await wait(500)
    const v = await voice(`507.${o.k}`, { through: 'pa' })
    await (v.on ? Promise.race([v.done, wait(9000)]) : wait(3600))
    p.hidden = true
  }
  const after = async (w: World | 'both', yes: boolean) => {
    const q = wish(w, yes)
    $('.k-nap').hidden = true
    const y = await form(q)
    settle(q, y)
    keep()
    await wait(300)
    $('.k-form').hidden = true
    if (q.kind === 'hug' && y) await five(true)
    else {
      mood(y ? 'glad' : 'sad')
      await talk(y ? YES : NO)
      await five(false)
    }
    await finish(w, yes)
  }
  /** Two people, one second. Then the count is back at zero, and he does not have to tell it. */
  const both = async () => {
    set('gone')
    busy = true
    shush()
    grab = null
    mood('stop')
    root.classList.add('is-else', 'has-snow')
    pop()
    const w = loop('vento', 0.3)
    ctx.onEnd(() => w.stop())
    cap(HEARD.other)
    await wait(1500)
    w.stop(0.4)
    root.classList.remove('is-else')
    pop()
    set('back')
    counts(0)
    sfx('cadeira', { vol: 0.6 })
    await talk(BOTH[0])
    mood('')
    root.classList.remove('is-far')
    await talk(BOTH[1])
    set('tale')
    paper('both', true)
    draw('n-a')
    draw('n-b')
    await talk(BOTH[2])
    await after('both', true)
  }

  const tagHim = () => new Promise<void>((ok) => {
    set('label')
    const f = $<HTMLFormElement>('.k-tag')
    const i = f.querySelector('input')!
    f.hidden = false
    i.value = ''
    void talk(HELLO)
    if (matchMedia('(pointer: fine)').matches) later(400, () => ph === 'label' && i.focus({ preventScroll: true }))
    f.onsubmit = (e) => {
      e.preventDefault()
      const v = i.value.replace(/\s+/g, ' ').trim().slice(0, 16)
      if (!v) return i.focus()
      f.onsubmit = null
      K.nick = v
      keep()
      const go = async () => {
        f.hidden = true
        gsap.set(f, { clearProps: 'transform,opacity' })
        dress()
        sfx('papel', { vol: 0.5 })
        hush({ f: 420, to: 200, q: 0.9, dur: 0.07, vol: 0.12 })
        const low = v.toLowerCase()
        await talk(/^(scp[- ]?)?507$/.test(low) ? NUMBER : HAS.includes(low) ? KNOWN : NAMED)
        ok()
      }
      if (reduced) return void go()
      // the label goes to his chest, 1:1 with where it will stay
      const r = f.querySelector('.k-lab')!.getBoundingClientRect()
      const s = stage.getBoundingClientRect()
      gsap.to(f, { x: s.left + (-86 - camX + vis / 2) * u - (r.left + r.width / 2), y: s.bottom - (900 - (EDGE - 172)) * u - (r.top + r.height / 2), scale: (113 * u) / r.width, transformOrigin: `${r.left + r.width / 2 - f.getBoundingClientRect().left}px ${r.top + r.height / 2 - f.getBoundingClientRect().top}px`, duration: 0.5, ease: 'power2.inOut', onComplete: () => void go() })
    }
  })

  main.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (!a) return
    if (a === 'other') K.nick = '', keep(), root.classList.remove('w-label')
    scrollTo({ top: 0 })
    void visit()
    stage.focus({ preventScroll: true })
  })
  const help = stuck((n) => {
    if (ph === 'hand' && !busy) void talk(HINT.hand)
    else if (ph === 'slide' && !busy && !cutting) void talk(HINT.slide)
    if (n > 3) help.stop()
  }, { after: 16, times: 4, when: () => (ph === 'hand' || ph === 'slide') && !busy && !cutting && !grab })

  // ------------------------------------------------ the room itself
  const hum = [loop('escritorio', 0.1), loop('lampada', 0.05), loop('relogio', 0.05)]
  // he blinks, never at a steady pace
  const blink = () => {
    root.classList.add('is-blink')
    later(130, () => root.classList.remove('is-blink'))
    later(2200 + rand(3800), blink)
  }
  if (!reduced) later(1800, blink)
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  size()
  ctx.onEnd(() => {
    run++
    said++
    quiet()
    help.stop()
    ro.disconnect()
    hum.forEach((h) => h.stop())
    gsap.killTweensOf([man, front, '.k-dusk', '.k-chair', '.k-air ellipse'])
  })
  setHere(...HERE)
  if (location.hostname === 'localhost') Object.assign(window, { __507: { force, K, get ph() { return ph }, get day() { return day }, get on() { return [...on] }, get busy() { return busy }, get waiting() { return waiting?.p ?? '' }, visit, at: (i: Item) => el(i)?.getBoundingClientRect() } })
  void visit()
}

export function view() {
  return scpPage({
    id: '507',
    body: (L) => `<section class="k" aria-label="SCP-507">
      <div class="k-stage" tabindex="-1">
        <svg class="k-svg" viewBox="-720 0 1440 900" aria-hidden="false">
          <g aria-hidden="true">${wall}</g>
          <g class="k-door" data-p="door" transform="translate(-600 602)" aria-label="${UI.door[L]}">${door}</g>
          <g class="k-freezer" data-p="freezer" transform="translate(600 602)" aria-label="${UI.freezer[L]}">${freezer}</g>
          <g class="k-board" aria-hidden="true">${board('|', UI.may[L], UI.mayNot[L])}</g>
          <g class="k-phone" data-p="phone" aria-label="${UI.phone[L]}">${phone}</g>
          <g transform="translate(0 ${EDGE})" aria-hidden="true">${chair}</g>
          <g class="k-far"><g class="k-him" role="button" tabindex="0" aria-label="${UI.him[L]}"></g></g>
          <g class="k-air" transform="translate(0 420)" fill="none" stroke="#fff" stroke-width="5" aria-hidden="true"><ellipse rx="190" ry="230" opacity="0"/><ellipse rx="150" ry="180" opacity="0"/></g>
          <g aria-hidden="true">${table}</g>
          <g class="k-sign" transform="translate(-262 ${EDGE + 58}) scale(.86)" aria-hidden="true">${sign(UI.signP[L])}</g>
          <g class="k-tray" transform="translate(178 ${EDGE + 76})"><g aria-hidden="true">${tray}</g><g class="k-puds" transform="translate(-34 -4)" role="button" tabindex="0" aria-label="${UI.pudding[L]}">${pudding}<rect class="k-hit" x="-44" y="-48" width="88" height="66" rx="14"/></g><g transform="translate(44 0)" aria-hidden="true">${spoon}</g></g>
          <g class="k-far"><g class="k-front" transform="translate(0 ${EDGE})" aria-hidden="true">${arms}</g></g>
          <g class="k-tape" transform="translate(0 ${TAPE_Y})" aria-hidden="true">${tape}</g>
          <g class="k-slot" aria-hidden="true"><circle r="46"/></g>
          <g class="k-things" role="group" aria-label="${UI.table[L]}"></g>
          <g class="k-hand5" role="button" tabindex="0"><circle class="k-ring" r="64"/><g class="k-star" stroke="#fffbe0" stroke-width="9" stroke-linecap="round" opacity="0"><path d="M0-62v-34M44-44l24-24M62 0h34M44 44l24 24M-44-44l-24-24M-62 0h-34M-44 44l-24 24"/></g></g>
          <g class="k-else" aria-hidden="true">${elsewhere}<g class="k-ghost" transform="translate(0 ${EDGE})"></g><g transform="translate(0 ${EDGE})">${reach}</g></g>
          <path class="k-dusk" d="M-1500-900h3000v1900h-3000z" fill="#1b1f45" opacity="0" aria-hidden="true"/>
        </svg>
        <h1 class="k-h"><span>SCP-507</span> ${UI.name[L]}</h1>
        <div class="k-say" hidden></div>
        <p class="k-pa" role="status" hidden></p>
        <p class="k-live sr-only" aria-live="polite"></p>
        <form class="k-tag" autocomplete="off" hidden><div class="k-lab"><label for="k-n">${UI.label[L]}</label><input id="k-n" maxlength="16" spellcheck="false" enterkeyhint="done" aria-label="${UI.field[L]}"></div><button type="submit">${UI.stick[L]}</button></form>
        <div class="k-nap" hidden></div>
        <div class="k-form" hidden></div>
        <div class="k-end" hidden></div>
      </div></section>`,
    mount,
    file: {
      about: [
        x('A fair-haired, green-eyed man with an accent nobody can place. He will not give his name: he makes each person invent one, and answers to all of them.', 'Um homem loiro, de olhos verdes, com um sotaque que ninguém sabe de onde é. Ele não diz o próprio nome: faz cada pessoa inventar um, e responde por todos.'),
        x('From time to time he is pulled into another version of the world. He does not choose when, where or for how long. It has happened in his sleep, in the bathroom and in the middle of a sentence.', 'De vez em quando ele é puxado para outra versão do mundo. Não escolhe quando, nem para onde, nem por quanto tempo. Já aconteceu dormindo, no banheiro e no meio de uma frase.'),
        x('Only what he has on him goes along. If he walks over there, he comes back that far from where he left. That is why he was first taken for a teleporter.', 'Só vai junto o que está com ele. Se andar por lá, volta à mesma distância de onde saiu. Por isso, no começo, acharam que ele se teletransportava.'),
        x('He is no explorer. When it is dark and something is breathing, he curls up in a corner and waits. After each trip he may ask for something, and that is how he got his flashlight.', 'Ele não é explorador. Quando está escuro e alguma coisa respira, ele se encolhe num canto e espera. Depois de cada viagem pode fazer um pedido, e foi assim que ganhou a lanterna.'),
      ],
      contain: [
        x('He walks freely around the Site, with an agent beside him, and carries an implanted tracker that is checked every day.', 'Anda livre pelo Sítio, com um agente ao lado, e tem um rastreador implantado que é conferido todo dia.'),
        x('There have always been at least two weeks between one trip and the next. Once they have passed, nobody may touch him: an agent who had a hand on his shoulder went along, and was not found.', 'Entre uma viagem e outra sempre houve pelo menos duas semanas. Passado esse prazo, ninguém pode encostar nele: um agente que estava com a mão no ombro dele foi junto, e não foi encontrado.'),
        x('If he comes back far away, three agents in plain clothes go and fetch him.', 'Se ele volta longe, três agentes à paisana vão buscá-lo.'),
      ],
    },
    ours: x('The cafeteria, the board, what he says and the places he tells about are SCPVerse creations. The dark with somebody breathing comes from the article; the trip to nowhere, the ticking watch and the shift that lasts an instant come from “Document 507-3B”, by the same author. That a second shift with company would end well is our kindness.', 'O refeitório, o quadro, as falas e os lugares que ele conta são criação do SCPVerse. O escuro com alguém respirando vem da ficha; a viagem a lugar nenhum, o relógio que faz tique e a viagem que dura um instante vêm do “Document 507-3B”, do mesmo autor. Uma viagem acompanhada que acaba bem é gentileza nossa.'),
  })
}
