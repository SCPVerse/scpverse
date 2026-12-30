// SCP-1000: a cutting room where real evidence is spoiled until it is funny. The visitor puts a trainer on a footprint and
// a zip down somebody's back, and the television laughs. Then comes a photograph of somebody who looks back, and nothing
// that used to be silly is silly on it. A letter says why. The room is cut paper; only the evidence is photography.
import './scp1000.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx as play1, voice, type Layer, type Line } from '../../audio/samples'
import { Time } from '../scene-time'
import { clearing, PALM, photo, PH, PW, ROWS, show, SPINE, SW, type Shot } from './scp1000-photo'
import { advert, crowd, drawerArt, envelope, glued, hen, intern, item, knob, mark, name, pane, recorder, scraps, SPOT, stampArt, thing, tvCase, VIEW } from './scp1000-art'
import { CLEAR, FILE, HERE, LINES, OURS, PROP, SAID, SHEET, T, WITH, x, type Prop, type Say } from './scp1000-lines'

type St = 'cast' | 'photo' | 'tape' | 'hand' | 'letter' | 'choose' | 'sticks' | 'end' | 'again'
type Fake = Partial<Record<Shot, Prop[]>>
/** Where the visitor stopped, and what is stuck on the print in front of them. */
interface At { st: St; list: Prop[]; tried: boolean }
const SHOTS: Partial<Record<St, Shot>> = { cast: 'cast', photo: 'back', hand: 'front', choose: 'front', end: 'front' }
const TRAY: Partial<Record<St, Prop[]>> = { cast: ['shoe', 'tag'], photo: ['zip', 'tag', 'watch', 'plug', 'sign'], hand: ['zip', 'tag', 'watch', 'plug', 'sign'], choose: ['zip', 'tag', 'watch', 'plug', 'sign'] }
/** The strips do not come in order: until the last one, nobody can guess the letters. */
const ORDER = [2, 0, 4, 1, 3]
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** What outlives a change of language. */
let kept: { t: number; done: boolean; again: boolean; given: boolean } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const cr = $('.cr')
  const sayP = $('.cr-say')
  const sr = $('.cr-sr')
  const print = $('.cr-print')
  const cv = $<HTMLCanvasElement>('.cr-print .cr-pos')
  const neg = $<HTMLCanvasElement>('.cr-print .cr-neg')
  const over = $<SVGSVGElement>('.cr-over')
  const ghost = $<SVGSVGElement>('.cr-ghost')
  const inkS = $('.cr-mark')
  const pullB = $<HTMLButtonElement>('.cr-pullb')
  const palmB = $<HTMLButtonElement>('.cr-palm')
  const tray = $('.cr-tray')
  const stampB = $<HTMLButtonElement>('.cr-stamp')
  const deck = $('.cr-deck')
  const knobB = $<HTMLButtonElement>('.cr-knob')
  const drawB = $<HTMLButtonElement>('.cr-drawer')
  const mailB = $<HTMLButtonElement>('.cr-mail')
  const file = $('.cr-file')
  const letter = $('.cr-letter')
  const foldB = $<HTMLButtonElement>('.cr-fold')
  const slip = $('.cr-slip')
  const slipB = $<HTMLButtonElement>('.cr-slip button')
  const label = $('.cr-end')
  const board = $('.cr-board')
  const newB = $<HTMLButtonElement>('.cr-new')
  const redoB = $<HTMLButtonElement>('.cr-redo')
  const tv = $('.cr-tv')

  let time = new Time()
  const wait = (ms: number) => time.wait(ms)
  let rings: (() => void)[] = []
  const sfx = (...a: Parameters<typeof play1>) => { rings = [...rings.slice(-9), play1(...a)] }
  const tell = (t: string) => (sr.textContent = t)

  // ------------------------------------------------ what this browser remembers
  let fake = getNote<Fake>('1000.fake', {})
  let rows = lim(getNote('1000.rows', 0), 0, 5)
  let read = getNote('1000.read', 0) > 0
  let st: St = 'cast'
  let list: Prop[] = []
  let tried = false
  /** This visit has had its envelope. */
  let given = false
  let done = false
  const save = () => setNote('1000.at', { st, list, tried } satisfies At)

  // ------------------------------------------------ sizes
  let W = 1
  let H = 1
  const at = { x: 0, y: 0, w: 1, h: 1 }
  const measure = () => {
    W = cr.clientWidth
    H = cr.clientHeight
    const tall = W < 760 || W < H * 0.9
    cr.classList.toggle('is-tall', tall)
    let tt: number, l: number, r: number, gap: number
    if (tall) {
      const big = W >= 600
      tt = big ? 300 : lim(H * 0.225, 142, 190)
      const top = tt + (big ? 92 : 56)
      const low = big ? 240 : 170
      at.w = Math.min(W - 20, (H - top - low) / 0.75)
      at.x = (W - at.w) / 2
      at.y = top
      l = r = gap = 10
    } else {
      l = lim(W * 0.145, 140, 220)
      r = lim(W * 0.25, 240, 380)
      gap = lim(W * 0.028, 16, 44)
      tt = lim(H * 0.35, 262, 352)
      at.y = tt + 24
      at.w = Math.min((H - at.y - 32) / 0.75, W - l - r - gap * 4)
      at.x = gap * 2 + l + (W - l - r - gap * 4 - at.w) / 2
    }
    at.h = at.w * 0.75
    const set = (k: string, v: number) => cr.style.setProperty(k, `${v.toFixed(1)}px`)
    set('--tt', tt); set('--px', at.x); set('--py', at.y); set('--pw', at.w); set('--ph', at.h); set('--l', l); set('--r', r); set('--gap', gap)
    pullAt()
  }
  const inPrint = (a: number, b: number) => a > at.x - 14 && a < at.x + at.w + 14 && b > at.y - 14 && b < at.y + at.h + 14

  // ------------------------------------------------ the intern
  let talk = 0
  let line: Line | null = null
  let talking = false
  const say = async (...keys: Say[]) => {
    const me = ++talk
    line?.stop()
    for (const k of keys) {
      const l = LINES[k]
      sayP.dataset.k = k
      sayP.innerHTML = `<span>${esc(l[L])}</span>`
      sayP.classList.remove('is-on')
      void sayP.offsetWidth
      sayP.classList.add('is-on')
      sr.textContent = `${L === 'en' ? 'Intern' : 'Estagiário'}: ${l[L]}`
      cr.classList.add('is-talk')
      talking = true
      const v = await voice(`1000.${k}`, { through: 'dry' })
      if (me !== talk) return v.stop()
      line = v.on ? v : null
      const stay = v.on ? v.seconds * 1000 + 200 : 700 + l[L].length * 42
      later(Math.min(stay, 400 + l[L].length * 34), () => me === talk && cr.classList.remove('is-talk'))
      await wait(stay)
      if (me !== talk) return
      talking = false
    }
  }
  // while the envelope is on the table its notice stays: nothing done meanwhile gets a remark over it
  const speak = (...k: Say[]) => { if (mailB.hidden) time.also(say(...k)) }
  const eye = (on: boolean) => cr.classList.toggle('is-eye', on && !read)

  // ------------------------------------------------ the television
  const laugh = () => {
    tv.classList.add('is-laugh')
    later(3000, () => tv.classList.remove('is-laugh'))
    cap(x('an audience laughs, on a small loudspeaker', 'uma plateia ri, num alto-falante pequeno'))
    for (let v = 0; v < 9; v++) {
      const f = 190 + ((v * 67) % 210)
      const s = 0.13 + (v % 4) * 0.022
      for (let i = 0; i < 7 + (v % 5); i++) {
        const t = 0.1 + v * 0.07 + i * s
        const a = 0.016 * (1 - i / 14)
        note({ f: f * (1 - i * 0.018), to: f * 0.84, type: 'triangle', dur: s * 0.6, vol: a, at: t, pan: -0.3 })
        hush({ f: 950 + (v % 3) * 240, q: 2.4, dur: s * 0.62, vol: a * 1.4, at: t, pan: -0.3 })
      }
    }
    hush({ f: 1700, to: 1300, q: 0.5, dur: 2.2, vol: 0.03, at: 0.5, attack: 0.5, pan: -0.3 })
  }
  const onTv = (s: Shot | 'ad' | 'off' | 'hen', l: Prop[] = []) => {
    tv.dataset.on = s
    if (s === 'ad' || s === 'off' || s === 'hen') return
    show($<HTMLCanvasElement>('.cr-scr canvas'), s, 400, 300)
    $('.cr-scr-o').innerHTML = glued(s, l, L)
  }
  const lastFake = (): [Shot | 'ad', Prop[]] => {
    const s = (['front', 'back', 'cast'] as const).find((k) => fake[k]?.length)
    return s ? [s, fake[s]!] : ['ad', []]
  }

  // ------------------------------------------------ the hand
  let keys = false
  /** Until when an arrow key is still the hand that was closing the zip, and must not scroll the page. */
  let still = 0
  const byKey = (e: KeyboardEvent) => { if (e.key.startsWith('Arrow') && performance.now() < still) e.preventDefault(), (still = performance.now() + 500)
    if (!e.metaKey && !e.ctrlKey) (keys = true), cr.classList.remove('by-hand') }
  const byHand = () => { keys = false; cr.classList.add('by-hand') }
  addEventListener('keydown', byKey, true)
  addEventListener('pointerdown', byHand, true)
  const lead = (e: HTMLElement | null) => { if (keys && e) e.focus({ preventScroll: true }) }
  const now = (...e: (Element | null)[]) => {
    cr.querySelectorAll('.is-now').forEach((o) => o.classList.remove('is-now'))
    e.forEach((o) => o?.classList.add('is-now'))
  }
  interface Grab { art(): string; can(): boolean; size(): [number, number]; over(on: boolean | null): void; drop(on: boolean): boolean; tap(): void; inside?: (a: number, b: number) => boolean }
  /** Drag it, or press it: both do the same thing in the end. */
  const grab = (b: HTMLElement, o: Grab) => {
    let id = -1
    let held: HTMLElement | null = null
    let p0 = [0, 0]
    let off = [0, 0]
    let lift = 0
    let c = [0, 0]
    const inside = o.inside ?? inPrint
    const move = (e: PointerEvent) => {
      const r = cr.getBoundingClientRect()
      const [a, d] = [e.clientX - r.left, e.clientY - r.top]
      if (!held) {
        if (Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6) return
        const q = (b.querySelector('svg, canvas') ?? b).getBoundingClientRect()
        off = [q.left + q.width / 2 - r.left - (p0[0] - r.left), q.top + q.height / 2 - r.top - (p0[1] - r.top)]
        held = document.createElement('div')
        held.className = 'cr-held'
        const [w, h] = o.size()
        held.style.width = `${w}px`
        held.style.height = `${h}px`
        held.innerHTML = o.art()
        cr.append(held)
        b.classList.add('is-held')
        lift = e.pointerType === 'touch' ? 34 : 0
        sfx('papel', { vol: 0.25 })
        o.over(false)
        help.ok()
      }
      c = [a + off[0], d + off[1] - lift]
      held.style.transform = `translate(${c[0].toFixed(1)}px, ${c[1].toFixed(1)}px) translate(-50%, -50%)`
      const on = inside(a, d) || inside(c[0], c[1])
      held.classList.toggle('is-over', on)
      o.over(on)
    }
    b.addEventListener('pointerdown', (e) => {
      if (e.button || id >= 0 || !o.can()) return
      id = e.pointerId
      p0 = [e.clientX, e.clientY]
      b.setPointerCapture(id)
    })
    b.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e) })
    const up = (e: PointerEvent, lost = false) => {
      if (e.pointerId !== id) return
      id = -1
      const h = held
      held = null
      if (!h) return void (!lost && o.tap())
      o.over(null)
      b.classList.remove('is-held')
      const on = !lost && h.classList.contains('is-over')
      if (on && o.drop(true)) return h.remove()
      if (!on) help.miss()
      // back to where it came from
      const r = cr.getBoundingClientRect()
      const q = b.getBoundingClientRect()
      h.classList.add('is-back')
      h.style.transform = `translate(${q.left + q.width / 2 - r.left}px, ${q.top + q.height / 2 - r.top}px) translate(-50%, -50%) scale(.6)`
      later(reduced ? 0 : 260, () => h.remove())
    }
    b.addEventListener('pointerup', (e) => up(e))
    b.addEventListener('pointercancel', (e) => up(e, true))
    b.addEventListener('lostpointercapture', (e) => up(e, true))
    // Enter and Space arrive as a click that no finger made
    b.addEventListener('click', (e) => { if (e.detail === 0 && o.can()) o.tap() })
  }

  // ------------------------------------------------ sticking things on
  let shot: Shot = 'cast'
  let zipK = 1
  let busy = true
  let next: ((v: 'stamp' | 'drawer') => void) | null = null
  const choice = () => new Promise<'stamp' | 'drawer'>((ok) => (next = ok))
  const draw = () => {
    over.innerHTML = glued(shot, list, L, zipK)
    tray.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      const k = b.dataset.p as Prop
      const on = list.includes(k)
      b.setAttribute('aria-pressed', String(on))
      b.setAttribute('aria-label', (on ? T.off : T.put)[L].replace('{p}', PROP[k][L]))
    })
    pullB.hidden = !(shot === 'back' && list.includes('zip') && zipK < 1)
    pullAt()
  }
  function pullAt() {
    const [a, b] = SPINE(zipK >= 1 ? 0.03 : zipK)
    const m = Math.max(52, at.w * 0.1)
    pullB.style.cssText = `left:${((a / PW) * 100).toFixed(2)}%;top:${((b / PH) * 100 + 4).toFixed(2)}%;width:${m}px;height:${m}px`
  }
  const REACT: Record<Shot, Partial<Record<Prop, Say>>> = {
    cast: { shoe: 'castShoe', tag: 'castTag' },
    back: { zip: 'zip', tag: 'tag', watch: 'watch', plug: 'plug', sign: 'sign' },
    front: { zip: 'hZip', tag: 'hTag', watch: 'hWatch', plug: 'hPlug', sign: 'hSign' },
  }
  let lastTouch = 0
  const place = (k: Prop) => {
    if (busy) return
    lastTouch = performance.now()
    help.ok()
    tray.querySelector('.is-now')?.classList.remove('is-now')
    if (list.includes(k)) {
      list = list.filter((p) => p !== k)
      sfx('papel', { vol: 0.4 })
      if (k === 'zip') zipK = 1
      draw()
      save()
      if (!list.length) now()
      return
    }
    if (shot === 'front' && k === 'zip') return slides()
    list = [...list, k]
    if (k === 'zip') zipK = 0.09
    draw()
    if (shot === 'cast' && k === 'shoe') sfx('impacto', { vol: 0.35, rate: 1.3 }), hush({ f: 500, to: 180, q: 0.7, dur: 0.3, vol: 0.12 })
    else sfx('papel', { vol: 0.5 }), note({ f: 160, to: 90, dur: 0.07, vol: 0.09 })
    over.classList.remove('is-hit')
    void over.getBoundingClientRect()
    over.classList.add('is-hit')
    if (k === 'zip' && shot === 'back') {
      now(pullB)
      tell(T.pull[L])
      lead(pullB)
    } else react(k)
    save()
  }
  const react = (k: Prop) => {
    tried = true
    speak(REACT[shot][k]!)
    if (shot === 'cast' && k === 'shoe') tell(T.srShoe[L])
    if (st === 'cast' || st === 'photo') now(stampB), lead(stampB)
  }
  /** There is no back on this photograph. Every time, in the same way. */
  const slides = () => {
    tried = true
    const d = document.createElement('div')
    d.className = 'cr-fall'
    d.innerHTML = `<svg viewBox="${VIEW.zip}" aria-hidden="true">${item('zip', L)}</svg>`
    const p = SPOT.front.zip!
    d.style.cssText = `left:${(p[0] / PW) * 100}%;top:${(p[1] / PH) * 100}%;width:${(300 / PW) * 100}%`
    print.append(d)
    sfx('tecido', { vol: 0.4, at: 0.45 })
    hush({ f: 900, to: 260, q: 0.8, dur: 0.5, vol: 0.06, at: 0.5 })
    later(1500, () => d.remove())
    speak('hZip')
    save()
  }
  const props = (l: Prop[]) => {
    tray.innerHTML = l.map((k) => `<button type="button" data-p="${k}" aria-pressed="false">${thing(k, L, shot)}<span>${PROP[k][L]}</span></button>`).join('')
    tray.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      const k = b.dataset.p as Prop
      grab(b, {
        art: () => thing(k, L, shot),
        can: () => !busy && (st === 'hand' || st === 'choose' || st === 'cast' || st === 'photo'),
        size: () => {
          const [, , w, h] = (b.querySelector('svg')!.getAttribute('viewBox') ?? '0 0 1 1').split(' ').map(Number)
          const u = Math.max((at.w / PW) * 1.06, 0.36)
          return [w * u, h * u]
        },
        over(on) {
          ghost.classList.toggle('is-over', !!on)
          if (on === null || list.includes(k)) return void (ghost.innerHTML = '')
          if (!ghost.innerHTML) ghost.innerHTML = k === 'zip' && shot === 'front' ? `<g transform="translate(716 560)">${item('zip', L)}</g>` : glued(shot, [k], L)
        },
        drop: () => (list.includes(k) || place(k), true),
        tap: () => place(k),
      })
      b.addEventListener('keydown', (e) => { if ((e.key === 'Backspace' || e.key === 'Delete') && list.includes(k)) e.preventDefault(), place(k) })
    })
  }

  // the zip: it follows the back, not the hand
  const zipTo = (k: number) => {
    if (k <= zipK) return
    if (Math.floor(k * 26) !== Math.floor(zipK * 26)) hush({ f: 1500 + k * 1500, q: 3, dur: 0.05, vol: 0.09 })
    zipK = Math.min(1, k)
    over.innerHTML = glued(shot, list, L, zipK)
    pullAt()
  }
  let zipping = false
  const sewn = () => {
    zipK = 1
    still = performance.now() + 900
    draw()
    hush({ f: 1200, to: 3600, q: 2.5, dur: 0.34, vol: 0.14 })
    note({ f: 1100, to: 1500, dur: 0.05, vol: 0.05, at: 0.34 })
    cap(x('a zip closing', 'um zíper fechando'))
    tell(T.srZip[L])
    react('zip')
    lead(stampB)
    save()
  }
  const zipRun = async () => {
    if (zipping || zipK >= 1) return
    zipping = true
    if (!reduced) await time.frames((dt) => (zipTo(zipK + dt * 1.25), zipK >= 0.99))
    zipping = false
    if (list.includes('zip')) sewn()
  }
  {
    let id = -1
    let moved = false
    pullB.addEventListener('pointerdown', (e) => {
      if (e.button || busy || zipping) return
      e.preventDefault()
      id = e.pointerId
      moved = false
      pullB.setPointerCapture(id)
      help.ok()
    })
    pullB.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id || !list.includes('zip')) return
      const r = print.getBoundingClientRect()
      const a = ((e.clientX - r.left) / r.width) * PW
      const b = ((e.clientY - r.top) / r.height) * PH - 40
      // the nearest point a little further down the back
      let best = zipK
      let d0 = 1e9
      for (let k = zipK; k <= Math.min(1, zipK + 0.3); k += 0.01) {
        const s = SPINE(k)
        const d = Math.hypot((s[0] - a) * 0.35, s[1] - b)
        if (d < d0) (d0 = d), (best = k)
      }
      if (best > zipK) (moved = true), zipTo(best)
      if (zipK >= 0.95) (id = -1), sewn()
    })
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      if (!moved) time.also(zipRun())
    }
    pullB.addEventListener('pointerup', up)
    pullB.addEventListener('pointercancel', () => (id = -1))
    pullB.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowRight') return
      e.preventDefault()
      zipTo(zipK + 0.12)
      if (zipK >= 0.95) sewn()
    })
    pullB.addEventListener('click', (e) => { if (e.detail === 0) time.also(zipRun()) })
  }

  // ------------------------------------------------ the stamp and the drawer
  const press = () => {
    if (busy || !next || stampB.disabled) return
    help.ok()
    if (st === 'tape') return void (silly ? next('stamp') : (speak('tape'), now(knobB)))
    if (!list.length) {
      if (st === 'choose') return void (speak('bare'), now(...tray.querySelectorAll('button')))
      if (st === 'hand') return void next('stamp')
      return void (now(...tray.querySelectorAll('button')), speak(st === 'cast' ? 'cast' : 'photo'))
    }
    if (zipK < 1) (zipK = 1), draw()
    next('stamp')
  }
  grab(stampB, {
    art: () => stampArt,
    can: () => !busy && !!next && !stampB.disabled,
    size: () => [Math.max(84, at.w * 0.2), Math.max(99, at.w * 0.235)],
    over: () => {},
    drop: () => (press(), true),
    tap: press,
  })
  drawB.addEventListener('click', () => { if (!busy && st === 'choose') help.ok(), next?.('drawer') })
  const inked = async () => {
    busy = true
    now()
    inkS.classList.add('is-on')
    sfx('carimbo', { vol: 0.7 })
    note({ f: 110, to: 50, dur: 0.12, vol: 0.18 })
    await wait(750)
  }
  /** Off the table and on the air. */
  const air = async () => {
    talk++
    sayP.classList.remove('is-on')
    await inked()
    fake = { ...fake, [shot]: list }
    setNote('1000.fake', fake)
    print.classList.add('is-up')
    sfx('papel-grande', { vol: 0.4 })
    await wait(reduced ? 200 : 620)
    onTv(shot, list)
    sfx('botao', { vol: 0.3 })
    await wait(320)
    laugh()
    tell(T.srTv[L])
  }

  // ------------------------------------------------ the scenes
  const go = (s: St) => {
    st = s
    cr.dataset.st = s
  }
  /** A print arrives on the light table. */
  const lay = async (s: Shot) => {
    shot = s
    zipK = 1
    print.classList.add('is-off')
    print.classList.remove('is-up', 'is-in-drawer', 'is-neg')
    inkS.classList.remove('is-on')
    palmB.hidden = true
    await wait(30)
    show(cv, s)
    draw()
    void print.offsetWidth
    sfx('papel-grande', { vol: 0.35 })
    print.classList.remove('is-off')
    await wait(reduced ? 60 : 520)
  }
  const work = async (s: 'cast' | 'photo') => {
    go(s)
    save()
    const k = SHOTS[s]!
    shot = k
    props(TRAY[s]!)
    stampB.disabled = false
    eye(s === 'photo')
    await lay(k)
    busy = false
    const first = tray.querySelector<HTMLElement>('button')
    if (list.length) now(stampB), lead(stampB)
    else now(first), lead(first)
    tell((s === 'cast' ? T.srCast : T.srBack)[L])
    await wait(500)
    if (!list.length) speak(...(s === 'cast' ? ['cast' as const] : read ? ['photo' as const] : ['photo' as const, 'eye' as const]))
    await choice()
    next = null
    await air()
    await wait(2300)
    list = []
    tried = false
  }
  // ------------------------------------------------ a call in the woods, at any speed
  /** Syllables: when, how high, how long. Two turns, and after each one a silence in which to be answered. */
  const CALL: [number, number, number][] = [[0, 104, 0.34], [0.42, 124, 0.26], [0.74, 98, 0.5], [2.3, 112, 0.24], [2.62, 138, 0.3], [3, 132, 0.22], [3.3, 156, 0.62]]
  const TURN = 5.6
  let silly = false
  let turn = 0.05
  const rate = () => 0.35 * 2 ** (turn * 3.6)
  const zone = () => (turn < 0.28 ? 0 : turn < 0.55 ? 1 : turn < 0.85 ? 2 : 3)
  const heard = $('.cr-heard')
  let zoned = -1
  const setTurn = (v: number) => {
    turn = lim(v, 0, 1)
    knobB.style.setProperty('--turn', `${-135 + turn * 270}deg`)
    const z = zone()
    if (z === zoned) return
    zoned = z
    heard.textContent = T.heard[z][L]
    knobB.setAttribute('aria-valuenow', String(Math.round(turn * 100)))
    knobB.setAttribute('aria-valuetext', T.heard[z][L])
  }
  {
    let id = -1
    let a0 = 0
    let moved = false
    const angle = (e: PointerEvent) => {
      const r = knobB.getBoundingClientRect()
      return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2)
    }
    knobB.addEventListener('pointerdown', (e) => {
      if (e.button || busy) return
      e.preventDefault()
      id = e.pointerId
      a0 = angle(e)
      moved = false
      knobB.setPointerCapture(id)
      knobB.classList.remove('is-now')
      help.ok()
    })
    knobB.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return
      const a = angle(e)
      let d = a - a0
      if (d > Math.PI) d -= Math.PI * 2
      if (d < -Math.PI) d += Math.PI * 2
      a0 = a
      if (Math.abs(d) > 0.02) moved = true
      // across the middle the angle jumps: the knob does not
      if (Math.abs(d) < 1) setTurn(turn + d / 4.712)
    })
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      if (!moved) setTurn(turn > 0.96 ? 0.05 : turn + 0.1), sfx('botao', { vol: 0.3 })
    }
    knobB.addEventListener('pointerup', up)
    knobB.addEventListener('pointercancel', () => (id = -1))
    knobB.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key]
      if (!d) return
      e.preventDefault()
      if (busy) return
      knobB.classList.remove('is-now')
      setTurn(turn + d)
    })
    knobB.addEventListener('click', (e) => { if (e.detail === 0 && !busy) knobB.classList.remove('is-now'), setTurn(turn > 0.96 ? 0.05 : turn + 0.1) })
  }
  const syllable = (f: number, d: number, k: number) => {
    const q = k > 2.6
    note({ f: f * k, to: f * k * (q ? 1.5 : 0.86), type: q ? 'square' : 'sawtooth', dur: d / k, vol: q ? 0.028 : 0.035, attack: 0.03 / k })
    note({ f: f * k * 0.5, to: f * k * 0.46, dur: (d / k) * 1.2, vol: 0.09, attack: 0.04 / k })
    hush({ f: f * k * 5, to: f * k * 3.4, q: 3, dur: d / k, vol: 0.05, attack: 0.02 })
  }
  const recording = async () => {
    go('tape')
    save()
    busy = true
    print.classList.add('is-up')
    stampB.disabled = false
    eye(false)
    silly = false
    zoned = -1
    setTurn(0.05)
    deck.classList.remove('is-out', 'is-inked')
    deck.hidden = false
    sfx('fita-entra', { vol: 0.5 })
    await wait(reduced ? 100 : 600)
    busy = false
    speak('tape')
    tell(T.srTape[L])
    now(knobB)
    lead(knobB)
    let end = false
    void choice().then(() => (end = true))
    const c = $<HTMLCanvasElement>('.cr-trace')
    const g = c.getContext('2d')!
    let t = 0
    let mid = 0
    let top = 0
    let told = false
    let spin = 0
    const reels = [...deck.querySelectorAll<SVGGElement>('.cr-reel')]
    const level = (s: number) => {
      const q = ((s % TURN) + TURN) % TURN
      for (const [a, f, d] of CALL) if (q >= a && q <= a + d) return Math.sin(((q - a) / d) * Math.PI) ** 0.6 * (0.55 + (f - 98) / 130)
      return 0
    }
    await time.frames((dt) => {
      const k = rate()
      const was = t
      t += dt * k
      for (const [a, f, d] of CALL) {
        const n = Math.floor((was - a) / TURN)
        if (Math.floor((t - a) / TURN) > n) syllable(f, d, k)
      }
      if (!reduced) spin += dt * k * 95, reels.forEach((r, i) => r.setAttribute('transform', `rotate(${spin * (i ? 1 : 0.86)})`))
      // the pen: the same seconds of paper, more or less of the call
      const w = 1080, h = 172
      g.fillStyle = '#dfe9ee'
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'rgb(60 90 120 / 0.16)'
      for (let i = 0; i < 28; i++) g.fillRect(i * 40, 0, 1.5, h)
      g.fillRect(0, h / 2 - 1, w, 2)
      g.fillStyle = '#16293f'
      for (let px = 0; px < w; px += 5) {
        const at = (reduced ? Math.floor(t / TURN) * TURN + TURN : t) - (w - px) / 180 * k
        const v = level(at)
        const y = 2 + v * 74 * (0.62 + 0.38 * Math.abs(Math.sin(at * 57 + px)))
        g.fillRect(px, h / 2 - y, 3.4, y * 2)
      }
      const z = zone()
      mid = z === 1 ? mid + dt : 0
      top = z === 3 ? top + dt : 0
      if (mid > 1.5 && !told && !talking) (told = true), speak('tapeMid')
      if (top > 0.5 && !silly) (silly = true), speak('hen'), now(stampB), lead(stampB)
      if (z < 3 && silly) (silly = false), now()
      return end
    })
    next = null
    busy = true
    now()
    deck.classList.add('is-inked')
    sfx('carimbo', { vol: 0.7 })
    note({ f: 110, to: 50, dur: 0.12, vol: 0.18 })
    await wait(750)
    sfx('fita-sai', { vol: 0.5 })
    deck.classList.add('is-out')
    await wait(reduced ? 150 : 500)
    deck.hidden = true
    onTv('hen')
    laugh()
    for (let i = 0; i < 5; i++) syllable(110 + i * 9, 0.3, 4)
    tell(T.srTv[L])
    await wait(2500)
  }
  const portrait = async () => {
    go('hand')
    save()
    shot = 'front'
    props(TRAY.hand!)
    stampB.disabled = false
    eye(true)
    sayP.classList.remove('is-on')
    await lay('front')
    tell(T.srHand[L])
    // the television goes on laughing at the last one, more and more quietly
    await wait(1100)
    busy = false
    lastTouch = performance.now()
    lead(tray.querySelector('button'))
    if (!tried) speak('hand')
    let hurry = false
    void choice().then(() => (hurry = true))
    // the letter comes once the visitor has tried something and stopped, or has only looked for a while
    await time.frames(() => hurry || (tried && !talking && performance.now() - lastTouch > 5200) || performance.now() - lastTouch > 36000)
    next = null
    busy = true
    stampB.disabled = true
    now()
    speak('mail')
    sfx('papel', { vol: 0.6 })
    mailB.hidden = false
    now(mailB)
    lead(mailB)
    busy = false
    await new Promise<void>((ok) => mailB.addEventListener('click', () => ok(), { once: true }))
    busy = true
    sfx('papel-grande', { vol: 0.6 })
    mailB.hidden = true
  }
  let night: Layer | null = null
  const dusk = (on: boolean) => {
    cr.classList.toggle('is-night', on)
    if (on && !night) night = loop('noite', 0.22)
    if (!on) night?.stop(1), (night = null)
  }
  const post = async () => {
    go('letter')
    save()
    talk++
    line?.stop()
    sayP.classList.remove('is-on')
    cr.classList.remove('is-talk')
    print.classList.add('is-up')
    onTv('off')
    dusk(true)
    now()
    const li = [...file.querySelectorAll('li')]
    li.forEach((e) => e.classList.remove('is-cut'))
    letter.querySelectorAll('p').forEach((p) => p.classList.remove('is-on', 'is-last'))
    foldB.hidden = true
    letter.hidden = false
    const open = async (i: number) => {
      const p = letter.querySelector<HTMLElement>(`[data-i="${i}"]`)!
      letter.querySelector('.is-last')?.classList.remove('is-last')
      p.classList.add('is-on', 'is-last')
      p.parentElement!.scrollTo({ top: p.parentElement!.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
      tell(p.textContent!)
      const v = await voice(`1000.dir${i}`, { through: 'dry' })
      line = v.on ? v : null
    }
    await wait(reduced ? 100 : 700)
    for (let i = 0; i < 4; i++) {
      void open(i + 1)
      const b = li[i].querySelector('button')!
      await wait(reduced ? 100 : 500)
      b.disabled = false
      now(b)
      lead(b)
      await new Promise<void>((ok) => b.addEventListener('click', () => ok(), { once: true }))
      help.ok()
      b.disabled = true
      now()
      li[i].classList.add('is-cut')
      b.setAttribute('aria-label', T.struck[L].replace('{l}', SHEET[i].l[L]).replace('{f}', SHEET[i].fix[L]))
      sfx('caneta', { vol: 0.6 })
      if (i === 0) cr.classList.remove('is-eye')
      if (!read && i === 0) (read = true), setNote('1000.read', 1)
      if (i === 3) root.classList.add('is-read')
      await wait(reduced ? 150 : 650)
    }
    void open(5)
    foldB.hidden = false
    now(foldB)
    lead(foldB)
    await new Promise<void>((ok) => foldB.addEventListener('click', () => ok(), { once: true }))
    sfx('papel', { vol: 0.6 })
    line?.stop()
    letter.hidden = true
    now()
    // with the letter out of the way: the one other thing in the room that remembers
    if (!getNote('1000.bloom', 0)) {
      setNote('1000.bloom', 1)
      await wait(reduced ? 100 : 500)
      cr.classList.add('is-bloom')
      tell(T.srFlower[L])
      await wait(reduced ? 700 : 2200)
    }
  }
  const choose = async () => {
    go('choose')
    save()
    shot = 'front'
    dusk(true)
    onTv('off')
    props(TRAY.choose!)
    stampB.disabled = false
    await lay('front')
    busy = false
    speak('every', 'this')
    now(stampB, drawB)
    lead(drawB)
    const c = await choice()
    next = null
    busy = true
    now()
    setNote('1000.kept', c === 'drawer')
    if (c === 'drawer') {
      cr.classList.add('is-drawer')
      sfx('gaveta', { vol: 0.6 })
      speak('drawer')
      await wait(reduced ? 1500 : 2200)
      print.classList.add('is-in-drawer')
      sfx('papel', { vol: 0.4 })
      await wait(reduced ? 200 : 900)
      fake = { ...fake, front: undefined }
      setNote('1000.fake', { ...fake, front: [] })
      cr.classList.remove('is-drawer')
      sfx('gaveta', { vol: 0.5, rate: 0.9 })
      await wait(1900)
    } else {
      dusk(false)
      await air()
      await wait(2600)
      speak('laughed')
      await wait(3400)
      dusk(true)
    }
  }
  const twigs = async () => {
    go('sticks')
    save()
    dusk(true)
    print.classList.add('is-up')
    busy = true
    speak('twigs')
    show(slip.querySelector('canvas')!, 'front', 1040, 480, [16, 640, 520, 240])
    const ps = [...slip.querySelectorAll<HTMLElement>('ol li')]
    const marks = [...slip.querySelectorAll<HTMLElement>('.cr-band')]
    ps.forEach((p) => (p.textContent = ''))
    marks.forEach((m) => m.classList.remove('is-on'))
    slipB.hidden = true
    slip.hidden = false
    sfx('papel-grande', { vol: 0.5 })
    await wait(reduced ? 500 : 1700)
    for (let i = 0; i < 3; i++) {
      marks.forEach((m, k) => m.classList.toggle('is-on', k === i))
      const t = SAID[i][L]
      if (reduced) ps[i].textContent = t
      else for (let c = 1; c <= t.length; c++) {
        ps[i].textContent = t.slice(0, c)
        if (t[c - 1] !== ' ') hush({ f: 2600 + (c % 3) * 300, q: 2, dur: 0.02, vol: 0.05 }), note({ f: 190, to: 120, dur: 0.025, vol: 0.03 })
        await wait(46)
      }
      tell(t)
      await wait(reduced ? 400 : 900)
    }
    slipB.hidden = false
    now(slipB)
    lead(slipB)
    await new Promise<void>((ok) => slipB.addEventListener('click', () => ok(), { once: true }))
    now()
    slip.hidden = true
    sfx('papel', { vol: 0.5 })
  }
  let warm = 0
  const paint = () => {
    print.style.setProperty('--warm', warm.toFixed(3))
    cv.style.clipPath = warm >= 1 ? '' : `circle(${(warm ** 1.4 * 104).toFixed(1)}% at ${((PALM[0] / PW) * 100).toFixed(1)}% ${((PALM[1] / PH) * 100).toFixed(1)}%)`
  }
  const fill = () => {
    const aired = !getNote('1000.kept', true)
    const names = list.map((k) => WITH[k][L])
    const p = names.length > 2 ? T.many[L].replace('{n}', (L === 'en' ? ['three', 'four'] : ['três', 'quatro'])[names.length - 3]) : names.join(L === 'en' ? ' and ' : ' e ')
    label.querySelector('.cr-what')!.textContent = (aired && p ? T.aired : p ? T.keptW : T.kept)[L].replace('{p}', p ?? '')
  }
  const last = async (already: boolean) => {
    go('end')
    if (!already) save()
    dusk(true)
    busy = true
    warm = already ? 1 : 0
    const mine = list
    list = []
    await lay('front')
    list = mine
    show(neg, 'front')
    print.classList.add('is-neg')
    paint()
    fill()
    if (!already) {
      speak('neg')
      tell(T.srNeg[L])
      palmB.hidden = false
      now(palmB)
      lead(palmB)
      await time.frames((dt) => {
        if (touching || auto) warm = Math.min(1, warm + dt / (reduced ? 0.25 : 2.2)), paint()
        if (touching && !reduced && Math.random() < 0.1) note({ f: 98 + warm * 60, dur: 0.5, vol: 0.02, attack: 0.2 })
        return warm >= 1
      })
      palmB.hidden = true
      touching = auto = false
      tell(T.srWarm[L])
      note({ f: 147, dur: 2.4, vol: 0.05, attack: 0.5 })
      note({ f: 220, dur: 2.6, vol: 0.035, attack: 0.8 })
      setNote('1000.n', getNote('1000.n', 0) + 1)
      setNote('1000.at', null)
      await wait(reduced ? 200 : 900)
    }
    done = true
    paint()
    now()
    sayP.classList.remove('is-on')
    label.hidden = false
    if (!already) focusEnd(label.querySelector('h2')!)
    await new Promise<void>((ok) => label.querySelector('button')!.addEventListener('click', () => ok(), { once: true }))
    label.hidden = true
    done = false
  }
  let touching = false
  let auto = false
  palmB.addEventListener('pointerdown', (e) => {
    if (e.button) return
    e.preventDefault()
    palmB.setPointerCapture(e.pointerId)
    touching = true
    help.ok()
  })
  const letGo = () => {
    touching = false
    // a tap is a hand too: it is asked to stay
    if (warm > 0 && warm < 1) palmB.querySelector('span')!.textContent = T.hold[L], reduced && (auto = true)
  }
  palmB.addEventListener('pointerup', letGo)
  palmB.addEventListener('pointercancel', letGo)
  palmB.addEventListener('click', (e) => { if (e.detail === 0) auto = true })
  palmB.addEventListener('contextmenu', (e) => e.preventDefault())

  // ------------------------------------------------ afterwards: envelopes with twigs in them
  const slots = () => {
    const all = clearing(CLEAR[L])
    board.innerHTML = ''
    for (let i = 0; i < 5; i++) {
      const s = document.createElement('div')
      const n = ORDER.indexOf(i)
      s.className = `cr-slot${n < rows ? ' is-in' : ''}`
      s.dataset.n = String(n)
      if (n < rows) s.append(piece(all, i))
      board.append(s)
    }
    board.setAttribute('aria-label', rows >= 5 ? T.srRead[L].replace('{t}', CLEAR[L].join(' ')) : T.srStrip[L].replace('{n}', String(rows)))
  }
  const piece = (all: HTMLCanvasElement, i: number) => {
    const c = document.createElement('canvas')
    c.width = SW
    c.height = 140
    c.getContext('2d')!.drawImage(all, 0, i * 140, SW, 140, 0, 0, SW, 140)
    return c
  }
  let putDone: (() => void) | null = null
  const put = () => {
    if (newB.hidden || !putDone) return
    newB.hidden = true
    rows++
    setNote('1000.rows', rows)
    record('scp-1000', rows, 'rows')
    sfx('papel', { vol: 0.6 })
    slots()
    board.querySelector(`[data-n="${rows - 1}"]`)?.classList.add('is-fresh')
    tell(board.getAttribute('aria-label')!)
    putDone()
  }
  const onBoard = (a: number, b: number) => {
    const r = cr.getBoundingClientRect()
    const q = board.getBoundingClientRect()
    return a > q.left - r.left - 20 && a < q.right - r.left + 20 && b > q.top - r.top - 20 && b < q.bottom - r.top + 20
  }
  grab(newB, {
    art: () => '',
    can: () => !newB.hidden && !!putDone,
    size: () => [board.clientWidth, (board.clientWidth * 140) / SW],
    over(on) {
      const h = cr.querySelector('.cr-held')
      if (h && !h.firstChild) h.append(piece(clearing(CLEAR[L]), ORDER[rows]))
      board.querySelector(`[data-n="${rows}"]`)?.classList.toggle('is-over', !!on)
    },
    drop: () => (put(), true),
    tap: put,
    inside: onBoard,
  })
  const envelopes = async () => {
    go('again')
    setNote('1000.at', null)
    dusk(false)
    eye(false)
    busy = true
    print.classList.add('is-up')
    onTv(...lastFake())
    slots()
    board.hidden = false
    redoB.hidden = false
    newB.hidden = true
    const redo = new Promise<void>((ok) => redoB.addEventListener('click', () => ok(), { once: true }))
    const mail = async () => {
      if (rows >= 5) return void speak('read')
      if (given) return void speak('againNo')
      await wait(600)
      speak('again')
      mailB.hidden = false
      now(mailB)
      lead(mailB)
      await new Promise<void>((ok) => mailB.addEventListener('click', () => ok(), { once: true }))
      mailB.hidden = true
      sfx('papel-grande', { vol: 0.6 })
      newB.innerHTML = ''
      newB.append(piece(clearing(CLEAR[L]), ORDER[rows]))
      newB.setAttribute('aria-label', T.place[L].replace('{n}', String(rows + 1)))
      newB.hidden = false
      board.querySelector(`[data-n="${rows}"]`)?.classList.add('is-next')
      now(newB)
      lead(newB)
      await new Promise<void>((ok) => (putDone = ok))
      putDone = null
      given = true
      now()
      await wait(500)
      if (rows >= 5) speak('read')
      else if (rows > 1) speak('fits', 'againNo')
      else speak('againNo')
      lead(redoB)
    }
    time.also(mail())
    await redo
    help.ok()
    talk++
    board.hidden = redoB.hidden = newB.hidden = mailB.hidden = true
    putDone = null
    now()
    list = []
    tried = false
    onTv('ad')
  }

  // ------------------------------------------------ from the beginning to the end
  const help = stuck(() => {
    const k: Partial<Record<St, Say>> = { cast: 'cast', photo: 'photo', tape: 'tape', hand: 'up', choose: 'this', end: 'neg' }
    if (k[st]) speak(k[st]!)
  }, { after: 24, times: 3, when: () => !talking && (!busy || st === 'end') })
  const run = async (from: St) => {
    const all: St[] = ['cast', 'photo', 'tape', 'hand', 'letter', 'choose', 'sticks', 'end', 'again']
    let i = all.indexOf(from)
    for (;;) {
      const s = all[i]
      if (s === 'cast') await work('cast')
      else if (s === 'photo') await work('photo')
      else if (s === 'tape') await recording()
      else if (s === 'hand') await portrait()
      else if (s === 'letter') await post()
      else if (s === 'choose') await choose()
      else if (s === 'sticks') await twigs()
      else if (s === 'end') await last(done)
      else await envelopes()
      i = (i + 1) % all.length
    }
  }

  measure()
  root.classList.toggle('is-read', read)
  if (getNote('1000.bloom', 0)) cr.classList.add('is-bloom')
  // the photographs take a moment to develop: not all at once
  later(400, () => photo('cast'))
  const words = kept && performance.now() - kept.t < 500 ? kept : null
  kept = null
  const old = getNote<At | null>('1000.at', null)
  given = words?.given ?? false
  let from: St = getNote('1000.n', 0) > 0 ? 'again' : 'cast'
  if (words?.done) (from = 'end'), (done = true)
  else if (words?.again) from = 'again'
  else if (old && SHOTS[old.st] !== undefined || old?.st === 'tape' || old?.st === 'letter' || old?.st === 'sticks') {
    from = old!.st
    list = (old!.list ?? []).filter((k) => k in PROP)
    tried = !!old!.tried
  }
  if (['letter', 'choose', 'sticks', 'end'].includes(from)) onTv('off')
  else if (from === 'cast') onTv('ad')
  else onTv(...lastFake())
  if (from === 'end' && done) list = getNote<Prop[]>('1000.last', [])
  go(from)
  const lamp = { l: null as Layer | null }
  void ctx.entered.then(() => {
    if (time.dead) return
    lamp.l = loop('lampada', 0.1)
    time.also((async () => {
      if (!words && old && from !== 'cast') { speak('half'); await wait(1600) }
      await run(from)
    })())
  })
  const ro = new ResizeObserver(measure)
  ro.observe(cr)

  ctx.onEnd(() => {
    kept = { t: performance.now(), done, again: st === 'again', given }
    if (done) setNote('1000.last', list)
    talk++
    line?.stop()
    rings.forEach((f) => f())
    night?.stop(0.2)
    lamp.l?.stop(0.2)
    time.stop()
    help.stop()
    ro.disconnect()
    removeEventListener('keydown', byKey, true)
    removeEventListener('pointerdown', byHand, true)
    root.classList.remove('is-read')
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1000',
    body: (L) => `<section class="cr" data-st="cast" aria-labelledby="cr-h">
      <div class="cr-wall" aria-hidden="true"></div>
      <h1 id="cr-h" class="cr-h"><small>SCP-1000<span> · ${T.sub[L]}</span></small><span class="sr-only">${T.h[L]}</span><span class="cr-name" aria-hidden="true">${name(T.h[L])}</span></h1>
      <div class="cr-win">${pane}</div>
      <div class="cr-clips" aria-hidden="true"><p>${T.clip[0][L]}</p><p>${T.clip[1][L]}</p></div>
      <div class="cr-tv" data-on="ad">${tvCase}<div class="cr-scr"><svg class="cr-ad" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">${advert(L)}</svg><svg class="cr-hen" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">${hen}</svg><canvas width="4" height="3" aria-hidden="true"></canvas><svg class="cr-scr-o" viewBox="0 0 1200 900" aria-hidden="true"></svg><svg class="cr-scr-c" viewBox="0 0 1200 900" aria-hidden="true">${crowd}</svg></div></div>
      <div class="cr-boy" aria-hidden="true">${intern}</div>
      <div class="cr-table" aria-hidden="true"><i></i></div>
      <div class="cr-night" aria-hidden="true"></div>
      <p class="cr-say" aria-hidden="true"></p>
      <p class="cr-sr sr-only" role="status"></p>
      <div class="cr-print is-off">
        <canvas class="cr-neg" width="4" height="3" aria-hidden="true"></canvas><canvas class="cr-pos" width="4" height="3" aria-hidden="true"></canvas>
        <svg class="cr-over" viewBox="0 0 1200 900" aria-hidden="true"></svg><svg class="cr-ghost" viewBox="0 0 1200 900" aria-hidden="true"></svg>
        <div class="cr-mark" aria-hidden="true">${mark(T.ink[L])}</div>
        <button type="button" class="cr-pullb" aria-label="${T.pullA[L]}" hidden><i></i></button>
        <button type="button" class="cr-palm" hidden><i></i><span>${T.palm[L]}</span></button>
      </div>
      <div class="cr-deck" hidden>${recorder(L)}<canvas class="cr-trace" width="1080" height="172" aria-hidden="true"></canvas><p class="cr-heard"></p><button type="button" class="cr-knob" role="slider" aria-label="${T.knob[L]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="5">${knob}</button><div class="cr-mark" aria-hidden="true">${mark(T.ink[L])}</div></div>
      <div class="cr-scrap" aria-hidden="true">${scraps}</div>
      <div class="cr-board" role="img" hidden></div>
      <div class="cr-tray" role="group" aria-label="${T.tray[L]}"></div>
      <button type="button" class="cr-stamp" aria-label="${T.stampA[L]}">${stampArt}<span>${T.stamp[L]}</span></button>
      <button type="button" class="cr-drawer" aria-label="${T.drawerA[L]}">${drawerArt}<span>${T.drawer[L]}</span></button>
      <button type="button" class="cr-mail" aria-label="${T.letter[L]}" hidden>${envelope(T.to[L])}</button>
      <button type="button" class="cr-new" hidden></button>
      <button type="button" class="cr-redo cr-b" hidden>${T.redo[L]}</button>
      <div class="cr-letter" hidden><div class="cr-let">${[1, 2, 3, 4].map((i) => `<p data-i="${i}">${LINES[`dir${i}` as 'dir1'][L]}</p>`).join('')}<p data-i="5">${LINES.dir5[L]}<b>${T.sign[L]}</b></p></div><button type="button" class="cr-fold cr-b" hidden>${T.fold[L]}</button></div>
      <div class="cr-file"><h2>${T.sheet[L]}</h2><p class="cr-cross">${T.cross[L]}</p><ol>${SHEET.map((s) => `<li><button type="button" disabled aria-label="${T.strike[L].replace('{l}', s.l[L])}"><b><span>${s.l[L]}</span></b></button><em>${s.fix[L]}</em></li>`).join('')}</ol></div>
      <div class="cr-slip" hidden><div class="cr-zoom"><canvas width="4" height="3" aria-hidden="true"></canvas>${ROWS.map(([, , y]) => `<i class="cr-band" style="top:${(((y - 640) / 240) * 100).toFixed(1)}%"></i>`).join('')}</div><div><h2>${T.trans[L]}</h2><ol><li></li><li></li><li></li></ol><button type="button" class="cr-b" hidden>${T.next[L]}</button></div></div>
      <div class="cr-end" hidden><h2>${T.lab[L]}</h2><p class="cr-what"></p><p>${T.warm[L]}</p><button type="button" class="cr-b">${T.open[L]}</button></div>
    </section><p class="cr-lock">${T.lock[L]}</p>`,
    mount,
    file: FILE,
    ours: OURS,
  })
}
