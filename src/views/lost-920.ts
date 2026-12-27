// SCP-920, Mr. Lost, at an address that leads nowhere. He is looking for it too. The visitor points one way, he thanks
// them, goes that way and comes out somewhere else: whoever gives him directions stays where they are, he is the one
// who gets lost. Nobody has to answer him, and nothing on the page waits for him.
//   import('./lost-920').then((m) => m.meet(host))   // any page with an empty strip of its own; safe to call again
import { pageAt } from '../address'
import './lost-920.css'
import { getLang } from '../i18n'
import { reducedMotion } from '../ui/calm'
import { cap } from '../ui/captions'
import { sfx, voice } from '../audio/samples'
import { getNote, setNote } from '../store'
import { CREDIT, isNear, LINES, UI, type Dir, type LineId } from './lost-920-lines'
import { drawMan, STAND, STRIDE, type Item, type Pose } from './lost-920-man'

const DIRS: Dir[] = ['left', 'right', 'up', 'down']
const OTHER: Record<Dir, Dir> = { left: 'right', right: 'left', up: 'down', down: 'up' }
const ITEMS: Item[] = ['leaf', 'snow', 'badge', 'weed']
const DAY = 24 * 3_600_000
/** A printer's hand, the kind old books use to point. */
const FIST = '<svg viewBox="0 0 52 34" fill="none" aria-hidden="true"><path d="M2 8h9v18H2z" fill="currentColor"/><path d="M12 9.500C17 9 19 6 24 6h23a3.600 3.600 0 0 1 0 7.200H33M33 13.200a3.500 3.500 0 0 1 0 6.600a3.300 3.300 0 0 1 -1.500 5.800a2.900 2.900 0 0 1 -2.500 4.400H18c-3 0 -4 -2.500 -6 -3M25 13.200h8M25 19.800h8M25 25.600h6.500M24 6c-1 4 -4 6 -7 6" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>'

/** The address as it was typed, short enough for a small piece of paper. */
export const typed = (hash = pageAt()): string => {
  let s = hash
  try { s = decodeURIComponent(hash) } catch { /* a loose %: as it came */ }
  return s.length > 28 ? `${s.slice(0, 27)}…` : s
}

/** One meeting per address and visit: changing the language or calm mode goes on from the same point. */
interface Now { hash: string; n: number; item: Item | null; day: boolean; asleep: boolean; from: Dir; trip: number; dirs: Dir[]; gone: boolean; at: number; chat: number; hello: boolean }
let now: Now | null = null
let live: { host: HTMLElement; el: HTMLElement; key: string; stop(): void } | null = null
addEventListener('scpverse:go', () => { if (now && now.hash !== pageAt()) now = null })

function begin(): Now {
  const n = getNote('920.n', 0) + 1
  const last = getNote('920.at', 0)
  const gap = last ? Date.now() - last : 0
  const paths = getNote<string[]>('920.paths', []).filter((p) => typeof p === 'string' && p !== typed())
  // the address on his own paper is not one the visitor got wrong
  if (!isNear(pageAt())) setNote('920.paths', [...paths, typed()].slice(-3))
  const side = getNote<Dir>('920.side', 'right')
  return { hash: pageAt(), n, item: n > 1 ? ITEMS[(n - 2) % 4] : null, day: gap > 0.75 * DAY, asleep: gap > 7 * DAY, from: OTHER[DIRS.includes(side) ? side : 'right'], trip: 1, dirs: [], gone: false, at: 0.5, chat: 0, hello: false }
}

export interface Place {
  /** Behind this he may look out, when there is room above it. */
  title?: HTMLElement | null
  /** While the stage is further down the page, he walks by along the bottom of this. */
  shelf?: HTMLElement | null
  /** The address the visitor was probably after: somebody has corrected it on his paper. */
  near?: Promise<{ href: string; name: string } | null>
  /** The same man somewhere else, with other things to do (lost-near.ts). */
  scene?: Scene
}
/** What a scene can ask of him. */
export interface Act {
  still: boolean
  say(id: LineId, o?: { stay?: boolean; cut?: boolean }): Promise<void>
  until(sec: number, ok?: () => boolean): Promise<void>
  pose(o: Partial<Pose>): void
  walkTo(x: number): Promise<void>
  leaveBy(d: Dir): Promise<void>
  enterBy(d: Dir, x: number): Promise<void>
  /** There at once, without coming from anywhere. */
  stand(x: number, o?: Partial<Pose>): void
  /** What he brings from the way, and what he walks on. */
  item(i: Item | null, floor?: string): void
  /** He is waiting: he can be pressed, and he looks at whoever points. */
  open(on: boolean): void
  taps(): number
  quiet(): void
}
export interface Scene {
  size(W: number, H: number): { gy: number; size: number; speed: number }
  /** Where his words go: the corner of the box, from its size and his place. */
  words(wide: number, tall: number, me: { x: number; sit: boolean }): [number, number]
  run(a: Act): Promise<void>
}
/** Puts him at the end of `host`. Calling again (a page that draws itself twice) keeps the same man. Returns the way out. */
export function meet(host: HTMLElement, place: Place = {}): () => void {
  // the page may have gone while this file was on its way
  if (!host.isConnected) return () => {}
  const key = `${pageAt()}|${getLang()}|${reducedMotion()}`
  if (live?.key === key) {
    if (live.host !== host || !live.el.isConnected) { host.append(live.el); live.host = host }
    return live.stop
  }
  live?.stop()
  live = { host, key, ...stage(host, place) }
  return live.stop
}

function stage(host: HTMLElement, place: Place): { el: HTMLElement; stop(): void } {
  const L = getLang()
  const still = reducedMotion()
  const me920 = (now ??= begin())
  const el = document.createElement('div')
  el.innerHTML = `<section class="l920" aria-label="${UI.who[L]}"><canvas class="l920-cv" aria-hidden="true"></canvas>
    ${isSite() ? `<p class="sr-only">${UI.sign[L]}</p>` : ''}
    <p class="l920-s" aria-live="polite"></p><div class="l920-c" aria-hidden="true"><b></b></div>
    <button type="button" class="l920-m" aria-label="${UI.man[L]}"></button>
    ${DIRS.map((d) => `<button type="button" class="l920-h" data-d="${d}" aria-label="${UI[d][L]}">${FIST}</button>`).join('')}
    <button type="button" class="l920-j" hidden>${UI.join[L]}</button></section>
    <p class="l920-cr">${CREDIT[L][0]} <a href="/scp/920">${CREDIT[L][1]}</a></p>`
  el.style.display = 'contents'
  host.append(el)
  const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!
  const box = $('.l920')
  const cv = $<HTMLCanvasElement>('.l920-cv')
  const g = cv.getContext('2d')!
  const words = $('.l920-s')
  const card = $('.l920-c')
  const man = $<HTMLButtonElement>('.l920-m')
  const joinB = $<HTMLButtonElement>('.l920-j')
  card.firstElementChild!.textContent = typed()
  if (typed().length > 11) (card.firstElementChild as HTMLElement).style.fontSize = '15px'

  // ---------------------------------------------------------------- the ground
  let W = 0
  let H = 0
  let gy = 0
  let size = 1
  let beside = false
  let speed = 1
  const measure = () => {
    if (!box.clientWidth) return
    const was = W
    W = box.clientWidth
    H = box.clientHeight
    const dpr = Math.min(2, devicePixelRatio || 1)
    cv.width = W * dpr
    cv.height = H * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    // wide: his words go beside his head, so he fits under the buttons on a laptop. Narrow: above it
    beside = W >= 560
    gy = H - (beside ? 56 : 60)
    size = Math.max(0.78, Math.min(1.2, (gy - (beside ? 58 : 148)) / 200))
    if (place.scene) ({ gy, size, speed } = place.scene.size(W, H))
    if (was) me.x *= W / was
    if (me.home) me.y = gy
    hands()
    drop()
    sayAt()
    draw()
  }
  const hands = () => {
    const x = W * 0.5
    const at: Record<Dir, [number, number]> = { left: [Math.max(38, x - 122 * size), gy - 96 * size], right: [Math.min(W - 38, x + 122 * size), gy - 96 * size], up: [x, gy - 200 * size - 29], down: [x, gy + 30] }
    for (const h of el.querySelectorAll<HTMLElement>('.l920-h')) { const [a, b] = at[h.dataset.d as Dir]; h.style.transform = `translate(${Math.round(a - 32)}px, ${Math.round(b - 26)}px)` }
    joinB.style.transform = beside ? `translate(${Math.round(x + 44 * size + 24)}px, ${Math.round(gy - 50)}px)` : `translate(8px, ${Math.round(gy + 8)}px)`
  }

  // ---------------------------------------------------------------- him
  const P: Pose = { ...STAND }
  const T: Pose = { ...STAND }
  const pose = (o: Partial<Pose>) => Object.assign(T, o)
  const me = { x: -200, y: 0, q: 1, sink: 0, crest: 0, in: false, home: true }
  let ph = 0
  let t = 0
  let floor = me920.item === 'snow' ? 'passo-neve' : 'passo-concreto'
  let talkTo = 0
  let blink = 2
  let glance = 3
  let look = 0
  const mouse = { x: 0, y: 0, at: -99 }
  const read = (dir = 1): Partial<Pose> => ({ la: 0.25 * dir, lb: 2.35 * dir, sl: 0, nod: 0.8, pr: 0.1 * dir, front: 0, paper: 1 })
  const hang: Partial<Pose> = { sl: 1, sr: 1, nod: 0, point: 0, brow: 0, tilt: 0, turn: 0, pr: 0.1, front: 0, paper: 1 }

  let note: HTMLButtonElement | null = null

  // ---------------------------------------------------------------- a clock that stops with the tab
  let dead = false
  let raf = 0
  let before = 0
  let mover: ((dt: number) => boolean) | null = null
  let moved = () => {}
  const waits = new Set<{ to: number; ok?: () => boolean; go(): void }>()
  /** Until the seconds are over or `ok` says so. */
  const until = (sec: number, ok?: () => boolean) => new Promise<void>((go) => { if (!dead) waits.add({ to: t + sec, ok, go }) })
  const move = (f: (dt: number) => boolean) => new Promise<void>((r) => { mover = f; moved = r })
  const never = new Promise<never>(() => {})

  function draw() {
    if (!W) return
    g.clearRect(0, 0, W, H)
    if (isSite()) signpost(g, W, gy, size, L)
    if (!me.in) return
    const k = size * me.q
    if (!me.sink) { g.beginPath(); g.ellipse(me.x, me.y + 1, (P.sit > 0.5 ? 40 : 27) * k, 5.5 * k, 0, 0, 7); g.fillStyle = 'rgba(29,26,22,.15)'; g.fill() }
    g.save()
    if (me.sink) { g.beginPath(); g.rect(0, 0, W, me.crest); g.clip() }
    g.translate(me.x, me.y + me.sink)
    g.scale(k, k)
    drawMan(g, P, ph, me920.item)
    g.restore()
  }
  const follow = () => {
    const k = size * me.q
    const w = Math.max(48, 92 * k)
    const h = Math.max(48, (P.sit > 0.5 ? 125 : 206) * k)
    man.style.width = `${Math.round(w)}px`
    man.style.height = `${Math.round(h)}px`
    man.style.transform = `translate(${Math.round(me.x - w / 2)}px, ${Math.round(me.y - h + 3)}px)`
  }
  const step = () => {
    const far = Math.min(1, me.q)
    sfx(floor, { vol: 0.13 * far, pan: Math.max(-0.9, Math.min(0.9, (me.x / W) * 1.8 - 0.9)), rate: 1.05 })
  }
  const frame = (time: number) => {
    if (dead) return
    if (!rest) raf = requestAnimationFrame(frame)
    if (!el.isConnected) return void (lonely += 1, lonely > 90 && stop())
    lonely = 0
    const dt = Math.min(0.12, (time - (before || time)) / 1000)
    before = time
    t += dt
    if (mover?.(dt)) { mover = null; const r = moved; r() }
    for (const w of [...waits]) if (t >= w.to || w.ok?.()) { waits.delete(w); w.go() }
    // small life: blinking, breathing, a look at whoever is pointing
    if (!still) {
      blink -= dt
      if (blink < -0.13) blink = 2 + Math.random() * 3.5
      glance -= dt
      if (glance < 0) { glance = 1.6 + Math.random() * 2.6; look = open ? [-34, 34, 0, 0][Math.floor(Math.random() * 4)] : 0 }
    }
    const goal: Pose = { ...T }
    if (note) goal.paper = 0
    if (open && !still && !T.sit) {
      if (t - mouse.at < 3) { goal.turn += Math.max(-46, Math.min(46, (mouse.x - me.x) * 0.22)); goal.nod += Math.max(-0.7, Math.min(0.9, (mouse.y - (me.y - 178 * size)) / 170)) } else goal.turn += look
    }
    for (const k of Object.keys(P) as (keyof Pose)[]) {
      const rate = k === 'h' ? 9 : k === 'go' || k === 'sit' ? 7 : k === 'turn' ? 7 : 10
      P[k] += (goal[k] - P[k]) * (still ? 1 : 1 - Math.exp(-rate * dt))
    }
    P.lid = Math.max(T.lid, !still && blink < 0 ? 1 : 0)
    P.say = t < talkTo && !still ? Math.abs(Math.sin(t * 9) * 0.6 + Math.sin(t * 15.500) * 0.4) : t < talkTo ? 0.5 : 0
    if (!still && P.go < 0.1) { P.lean = T.lean + Math.sin(t * 0.9) * 0.012; P.la += Math.sin(t * 1.3) * 0.003 }
    if (P.go > 0.4 && !still) { const s = Math.floor(ph * 2); if (s !== lastStep && me.in) { lastStep = s; step() } }
    if (!still || dirty()) draw()
    follow()
    if (T.go > 0 && words.classList.contains('is-on')) sayAt()
  }
  let lonely = 0
  let rest = false
  let lastStep = 0
  let sum = ''
  const dirty = () => { const s = `${me.in}|${me.x | 0}|${me.y | 0}|${me.q}|${me.sink | 0}|${Object.values(P).map((v) => v.toFixed(2)).join()}`; const d = s !== sum; sum = s; return d }

  // ---------------------------------------------------------------- ways to go
  /** Calm mode: he does not walk. He fades out of one place and into another. */
  const fade = async (f: () => void) => {
    cv.style.opacity = '0'
    await until(0.35)
    f()
    cv.style.opacity = ''
    await until(0.35)
  }
  const walkTo = async (x: number, o: Partial<Pose> = {}) => {
    const dir = x < me.x ? -1 : 1
    if (still) { await fade(() => { me.x = x }); return }
    pose({ ...hang, ...o, h: 62 * dir, go: 1 })
    await move((dt) => {
      const facing = Math.max(0, 1 - Math.abs(P.h - 62 * dir) / 60)
      const d = Math.min(Math.abs(x - me.x), 128 * speed * size * me.q * facing * dt)
      me.x += dir * d
      ph += d / (STRIDE * size * me.q * 0.88)
      return Math.abs(x - me.x) < 0.5
    })
    pose({ go: 0 })
  }
  const CREST = 0.2
  const hy = () => gy - 178 * size
  const setQ = (q: number) => { me.q = q; me.y = hy() + (gy - hy()) * q }
  /** Away from us, smaller and smaller, and over the top of a hill that nobody drew. */
  const climb = async (into: boolean) => {
    if (still) return void (await fade(() => { me.in = into; if (into) { me.home = true; setQ(1); me.sink = 0 } }))
    me.home = false
    pose({ ...hang, h: into ? 0 : 180, go: 1 })
    const deep = () => 215 * size * CREST
    if (into) { setQ(CREST); me.crest = me.y; me.sink = deep(); me.in = true; P.h = 0 }
    let f = into ? 0 : 1 // 1 at the visitor's feet, 0 on the crest
    await move((dt) => {
      if (!into && Math.abs(P.h - 180) > 60) return false
      ph += dt * 1.05
      const onHill = me.sink > 0 || (!into && f <= 0)
      if (onHill) {
        me.crest = me.y
        me.sink = Math.max(0, me.sink + (into ? -1 : 1) * dt * deep() * 1.3)
        return !into && me.sink >= deep()
      }
      f = Math.max(0, Math.min(1, f + (into ? 1 : -1) * dt / 3.1))
      setQ(CREST ** (1 - f))
      return into && f >= 1
    })
    pose({ go: 0 })
    if (into) { me.home = true; me.y = gy } else me.in = false
  }
  /** Down the page and out under it, or up from there with his back to us. */
  const descend = async (out: boolean) => {
    if (still) return void (await fade(() => { me.in = !out; if (!out) { me.home = true; setQ(1); me.sink = 0 } }))
    me.home = false
    const end = 284 * size + 80
    let d = out ? 0 : end
    pose({ ...hang, h: out ? 0 : 180, go: 1 })
    if (!out) { P.h = 180; me.in = true; me.sink = 0 }
    const set = () => { me.q = 1 + (d / end) * 0.42; me.y = gy + d }
    set()
    await move((dt) => {
      ph += dt * 1.05
      d += (out ? 1 : -1) * dt * 118 * size
      d = Math.max(0, Math.min(end, d))
      set()
      return out ? d >= end : d <= 0
    })
    pose({ go: 0 })
    if (out) me.in = false
    else me.home = true
  }
  const edge = () => 60 * size
  const leaveBy = async (d: Dir) => {
    if (still) return fade(() => { me.in = false })
    if (d === 'left' || d === 'right') { await walkTo(d === 'left' ? -edge() : W + edge()); me.in = false } else if (d === 'up') await climb(false)
    else await descend(true)
  }
  const enterBy = async (d: Dir, o: Partial<Pose> = {}, x = W * 0.5) => {
    Object.assign(me, { q: 1, sink: 0, y: gy, home: true })
    if (d === 'left' || d === 'right') {
      if (still) return fade(() => { me.x = x; me.in = true })
      me.x = d === 'left' ? -edge() : W + edge()
      P.h = d === 'left' ? 62 : -62
      me.in = true
      await walkTo(x, o)
    } else {
      me.x = W * 0.5
      await (d === 'up' ? climb(true) : descend(false))
    }
  }

  // ---------------------------------------------------------------- what he says
  let want: Dir | 'join' | null = null
  let taps = 0
  let open = false
  let wide = 0
  let tall = 0
  const sayAt = () => {
    if (!wide) return
    const k = size * me.q
    if (place.scene) {
      const [x, y] = place.scene.words(wide, tall, { x: me.x, sit: P.sit > 0.5 || T.sit > 0 })
      words.style.transform = `translate(${Math.round(Math.max(8, Math.min(W - wide - 8, x)))}px, ${Math.round(y)}px)`
      return
    }
    if (beside) {
      const x = Math.min(W - wide - 14, me.x + 44 * k + 34)
      const y = me.y - (P.sit > 0.5 ? 86 : 165) * k - tall
      words.style.transform = `translate(${Math.round(x)}px, ${Math.round(Math.max(4, y))}px)`
      return
    }
    const [x, y] = [me.x, me.y - (P.sit > 0.5 ? 122 : 200) * k - (open || T.point ? 62 : 24)]
    const left = Math.max(14, Math.min(W - wide - 14, x - wide / 2))
    words.style.transform = `translate(${Math.round(left)}px, ${Math.round(Math.max(4, y - tall))}px)`
    words.style.setProperty('--t', `${Math.max(12, Math.min(wide - 12, x - left))}px`)
  }
  const quiet = () => { words.classList.remove('is-on'); talkTo = 0 }
  /** Says a line. It ends when it has been read or heard, or as soon as the visitor does something. */
  let line = 0
  const say = async (id: LineId, o: { stay?: boolean; cut?: boolean } = {}): Promise<void> => {
    const mine = ++line
    const text = LINES[id][L]
    words.textContent = text
    words.classList.toggle('is-low', open && !beside)
    words.classList.toggle('is-side', beside)
    wide = words.offsetWidth
    tall = words.offsetHeight
    sayAt()
    words.classList.add('is-on')
    const had = taps
    const cut = () => o.cut !== false && (want !== null || taps > had)
    talkTo = t + Math.min(3, text.length * 0.055)
    const l = await voice(`920.${id}`, { pan: Math.max(-0.5, Math.min(0.5, me.x / W - 0.5)) })
    if (dead) return never
    if (l.on) {
      let over = false
      void l.done.then(() => (over = true))
      talkTo = t + l.seconds
      await until(l.seconds + 1, () => over || cut())
      if (!over) l.stop()
    } else await until(0.9 + text.length * 0.05, cut)
    if (mine !== line) return
    talkTo = 0
    if (!o.stay) quiet()
  }

  // ---------------------------------------------------------------- the visitor's side
  const setOpen = (on: boolean) => {
    open = on
    box.classList.toggle('is-open', on)
    const f = document.activeElement
    if (!on && f instanceof HTMLElement && (f.matches('.l920-h') || f === joinB) && box.contains(f)) man.focus({ preventScroll: true })
    joinB.hidden = !(on && (me920.chat > 0 || me920.trip > 1))
    man.setAttribute('aria-disabled', String(!on && !asleep))
  }
  let asleep = false
  const point = (d: Dir) => {
    if (me920.gone) return
    // he is already on his way: he says so, once
    if (going) { if (!told && T.go > 0 && me.in && !words.classList.contains('is-on')) { told = true; void say('going', { cut: false }) } return }
    if (!me.in) return
    want = d
  }
  let going = false
  let told = false
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button, a, .l920-b')
    if (b?.matches('.l920-h')) { e.stopPropagation(); return point(b.dataset.d as Dir) }
    if (b === man) return void taps++
    if (place.scene) return
    if (b || me920.gone) return
    const r = box.getBoundingClientRect()
    const dx = e.clientX - r.left - me.x
    const dy = e.clientY - r.top - (me.y - 100 * size)
    if (asleep || (Math.abs(dx) < 34 * size && Math.abs(dy) < 100 * size)) return void taps++
    // his height counts: above the head is up, beside him is a side
    point(Math.abs(dx) > Math.abs(dy) * 0.62 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down')
  })
  box.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = box.getBoundingClientRect(); Object.assign(mouse, { x: e.clientX - r.left, y: e.clientY - r.top, at: t }) })
  box.addEventListener('focusin', (e) => { const d = (e.target as HTMLElement).dataset.d as Dir | undefined; if (d) Object.assign(mouse, { x: me.x + (d === 'left' ? -200 : d === 'right' ? 200 : 0), y: me.y + (d === 'up' ? -330 : d === 'down' ? 20 : -178) * size, at: t }) })
  box.addEventListener('keydown', (e) => {
    const d = ({ ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' } as Record<string, Dir>)[e.key]
    if (e.key === 'Escape') return void shut?.()
    if (!d || place.scene || me920.gone || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    if (asleep) taps++
    else point(d)
  })

  // ---------------------------------------------------------------- the meeting
  const fast = Number(new URLSearchParams(location.search).get('stuck')) || 0
  const pointAt = (d: Dir): Partial<Pose> => ({ left: { h: -38, ra: -1.5, rb: -1.56 }, right: { h: 38, ra: 1.5, rb: 1.56 }, up: { h: 12, ra: 2.86, rb: 3, nod: -0.7 }, down: { h: 12, ra: 0.5, rb: 0.24, nod: 0.9 } })[d]

  /** Resolves with the way the visitor points. Whoever does not answer gets a hint, then a walk, then a man who waits. */
  async function ask(): Promise<Dir | 'join'> {
    const q = (['ask1', 'ask2', 'ask3'] as const)[me920.trip - 1]
    pose({ ...hang, h: 0, brow: 1 })
    setOpen(true)
    let again = true
    for (let idle = 0; ;) {
      const had = taps
      if (want === null && again) await say(q, { stay: true })
      again = false
      pose({ brow: 0 })
      await until(idle > 2 ? 1e9 : fast || [14, 14, 16][idle], () => want !== null || taps > had)
      if (want !== null) { const d = want; want = null; setOpen(false); pose({ sit: 0 }); return d }
      if (taps > had) {
        // a chat: one thing at a time, and then the question again
        const n = (me920.chat++ % 5) + 1
        const seated = T.sit > 0
        pose(n === 4 ? { ra: 2.5, rb: 2.95, sr: 0, nod: -0.6 } : n === 1 ? { nod: 0.9, tilt: 0.06 } : { tilt: 0.07 })
        if (n === 4 && !still) void wave()
        await say(`chat${n}` as LineId)
        pose({ ...hang, ...(seated ? { ...read(), sit: 1 } : {}) })
        setOpen(true)
        again = !seated
        continue
      }
      idle++
      if (idle === 1) {
        pose({ ...pointAt('left'), sr: 0, point: 1 })
        const s = say('point', { stay: true })
        await until(1.5, () => want !== null)
        pose({ ...pointAt('right') })
        await s
        pose({ ...hang, h: 0 })
      } else if (idle === 2) {
        setOpen(false)
        going = true
        await say('stroll', { cut: false })
        const d: Dir = Math.random() < 0.5 ? 'left' : 'right'
        await leaveBy(d)
        await until(2.2)
        await enterBy(OTHER[d])
        going = told = false
        want = null
        pose({ h: 0 })
        await say('round')
        idle = 3
        // he sits down with his paper. He can wait
        pose({ ...read(), h: 48, sit: 1 })
        setOpen(true)
      }
    }
  }
  const wave = async () => { const to = t + 2.2; while (t < to && T.sr === 0) { pose({ rb: 3.3 }); await until(0.22); if (T.sr === 0) pose({ rb: 2.6 }); await until(0.22) } }

  async function leave(d: Dir): Promise<void> {
    going = true
    const trip = me920.trip
    pose({ ...hang, ...pointAt(d), sr: 0, point: 1, brow: 1 })
    await say(trip === 3 ? 'heart' : me920.dirs.includes(d) ? 'same' : d, { cut: false })
    pose({ ...hang })
    me920.dirs.push(d)
    remember()
    if (trip < 3) { await leaveBy(d); return }
    // the last time he sets off just as sure as before, and his legs take him somewhere nobody pointed to
    const free = DIRS.filter((x) => !me920.dirs.includes(x))
    const by = free.find((x) => x === OTHER[d]) ?? free[0]
    if (!still) {
      if (d === 'left' || d === 'right') await walkTo(me.x + (d === 'left' ? -1 : 1) * Math.min(96 * size, W * 0.24))
      else { pose({ h: d === 'up' ? 180 : 0 }); await until(0.8) }
    }
    me920.at = Math.max(0.16, Math.min(0.84, me.x / W))
    pose({ paper: 0 })
    P.paper = 0
    setNote('920.side', by)
    drop(true)
    await leaveBy(by)
    me920.gone = true
  }
  async function comeBack(d: Dir): Promise<void> {
    going = told = false
    want = null
    const side = OTHER[d]
    // he has been walking somewhere else: the steps say on what
    floor = ['passo-madeira', 'passo-metal', 'passo-neve', 'passo-concreto'][(me920.n + me920.trip) % 4]
    const pan = { left: -0.9, right: 0.9, up: 0, down: 0 }[side]
    await until(still ? 0.6 : 1.1)
    if (me920.trip === 1) {
      if (!still) { cap(STEPS[floor], pan); for (let i = 0; i < 3; i++) { sfx(floor, { vol: 0.05 + i * 0.03, pan, rate: 1.05 }); await until(0.42) } }
      await enterBy(side)
      pose({ h: 0, brow: 1 })
      await say(side === 'up' ? 'high' : side === 'down' ? 'low' : 'back')
    } else {
      await peek()
      await until(0.9)
      await enterBy(side)
      pose({ h: 0 })
    }
  }

  /** He did go up the page this time: his head shows behind the title, or far away when the title is out of sight. */
  async function peek(): Promise<void> {
    const r = place.title?.getBoundingClientRect()
    const b = el.parentElement!.getBoundingClientRect()
    const k = 0.92
    const up = 58 * k
    if (r && !still && r.top - Math.max(0, b.top) > up + 4 && r.bottom < innerHeight && r.width > 300) {
      const c = document.createElement('canvas')
      const dpr = Math.min(2, devicePixelRatio || 1)
      const [w, h] = [130, Math.ceil(up + 8)]
      c.className = 'l920-pk'
      c.width = w * dpr
      c.height = h * dpr
      const x = Math.min(r.width - w, 300)
      Object.assign(c.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${Math.round(r.left - b.left + x)}px, ${Math.round(r.top - b.top - h + 7)}px)` })
      c.setAttribute('aria-hidden', 'true')
      host.append(c)
      const q = c.getContext('2d')!
      let f = 0
      const show = () => {
        q.setTransform(dpr, 0, 0, dpr, 0, 0)
        q.clearRect(0, 0, w, h)
        q.save()
        q.translate(w / 2, h + (142 + (1 - f) * 60) * k)
        q.scale(k, k)
        drawMan(q, { ...STAND, h: 0, turn: P.turn, say: P.say, lid: P.lid, brow: 1, nod: 0.3, la: -0.5, ra: 0.5, paper: 0 }, 0, me920.item)
        q.restore()
        // his fingers on the edge
        if (f > 0.6) for (const s of [-1, 1]) {
          const low = (1 - f) * 40
          q.beginPath(); q.roundRect(w / 2 + s * 27 - 11, h - 17 + low, 22, 24, 7); q.fillStyle = '#3a7827'; q.fill()
          for (let i = 0; i < 4; i++) { q.beginPath(); q.roundRect(w / 2 + s * 27 + (i - 2) * 4.8 + 0.2, h - 10 + low, 4.4, 14, 2.2); q.fillStyle = i % 2 ? '#d19d73' : '#dba77d'; q.fill() }
        }
      }
      peeking = c
      await move((dt) => ((f = Math.min(1, f + dt * 2.6)), show(), f >= 1))
      const line = (async () => {
        // beside his head, over nothing
        const p = document.createElement('p')
        p.className = 'l920-s is-side'
        p.setAttribute('aria-hidden', 'true')
        p.textContent = LINES.peek[L]
        host.append(p)
        p.style.maxWidth = `${Math.max(120, r.width - x - w - 24)}px`
        p.style.transform = `translate(${Math.round(r.left - b.left + x + w + 10)}px, ${Math.round(r.top - b.top - p.offsetHeight - 6)}px)`
        requestAnimationFrame(() => p.classList.add('is-on'))
        peekSay = p
        words.classList.add('sr-only')
        await say('peek', { cut: false })
        words.classList.remove('sr-only')
        p.remove()
      })()
      let done = false
      void line.then(() => (done = true))
      T.turn = 26
      await move(() => (show(), (T.turn = Math.sin(t * 1.7) > 0 ? 26 : -26), done))
      T.turn = 0
      await move((dt) => ((f = Math.max(0, f - dt * 3)), show(), f <= 0))
      c.remove()
      return
    }
    // far away, small, waving
    me.x = W * 0.5
    if (still) { setQ(0.4); me.home = false; await fade(() => { me.in = true; pose({ ...hang, h: 0, ra: 2.5, rb: 2.9, sr: 0 }) }); await say('peek', { cut: false }); await fade(() => { me.in = false; me.home = true; setQ(1); pose({ ...hang }) }); return }
    me.home = false
    setQ(0.34)
    me.crest = me.y
    const deep = 215 * size * 0.34
    me.sink = deep
    me.in = true
    pose({ ...hang, h: 0, go: 0, ra: 2.5, rb: 2.9, sr: 0 })
    await move((dt) => ((me.sink = Math.max(0.01, me.sink - dt * deep * 1.8)), me.sink <= 0.01))
    void wave()
    await say('peek', { cut: false })
    pose({ ...hang })
    await move((dt) => ((me.sink += dt * deep * 1.8), me.sink >= deep))
    Object.assign(me, { in: false, sink: 0, q: 1, y: gy, home: true })
  }
  let peeking: HTMLElement | null = null
  let peekSay: HTMLElement | null = null

  // ---------------------------------------------------------------- the paper he leaves
  let shut: (() => void) | null = null
  function drop(fresh = false): void {
    if (!note) {
      if (!fresh) return
      note = document.createElement('button')
      note.type = 'button'
      note.className = 'l920-n'
      note.setAttribute('aria-label', UI.note[L])
      note.setAttribute('aria-expanded', 'false')
      note.innerHTML = '<i></i>'
      note.onclick = pick
      box.append(note)
      sfx('papel', { vol: 0.3 })
      if (!still && !me920.gone) note.firstElementChild!.animate([{ translate: '0 -86px', rotate: '30deg' }, { translate: '26px -56px', rotate: '-24deg' }, { translate: '-16px -26px', rotate: '16deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 1300, easing: 'ease-in-out' })
    }
    note.style.transform = `translate(${Math.round(Math.max(4, Math.min(W - 80, me920.at * W - 38)))}px, ${Math.round(gy - 34)}px)`
  }
  /** The back of the paper: the addresses this visitor got wrong on this device, crossed out. */
  function pick(): void {
    sfx('papel-grande', { vol: 0.4 })
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'l920-b'
    for (const p of getNote<string[]>('920.paths', []).filter((x) => typeof x === 'string').slice(-3)) { const s = document.createElement('s'); s.textContent = p.slice(0, 28); b.append(s) }
    const [near, own] = [document.createElement('span'), document.createElement('small')]
    near.textContent = UI.near[L]
    own.textContent = UI.mine[L]
    b.append(near, own)
    b.title = UI.noteOff[L]
    note!.setAttribute('aria-expanded', 'true')
    box.append(b)
    b.focus({ preventScroll: true })
    b.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
    b.onclick = shut = () => {
      shut = null
      sfx('papel', { vol: 0.3 })
      b.remove()
      note?.setAttribute('aria-expanded', 'false')
      note?.focus({ preventScroll: true })
    }
  }
  /** One meeting counted, once he has been given a way to go. */
  const remember = () => { if (getNote('920.n', 0) < me920.n) setNote('920.n', me920.n); setNote('920.at', Date.now()); setNote('920.walk', Date.now()) }

  // ---------------------------------------------------------------- walking by, for whoever has not scrolled down to him
  const seen = () => { const r = box.getBoundingClientRect(); return r.top + 130 < innerHeight && r.bottom > 90 }
  async function passBy(shelf: HTMLElement): Promise<void> {
    const by = document.createElement('div')
    by.className = 'l920-by'
    const c = document.createElement('canvas')
    const dpr = Math.min(2, devicePixelRatio || 1)
    const w = shelf.clientWidth
    const h = 176
    c.width = w * dpr
    c.height = h * dpr
    Object.assign(c.style, { width: `${w}px`, height: `${h}px`, bottom: `${Math.max(0, Math.ceil(shelf.getBoundingClientRect().bottom - innerHeight))}px` })
    c.setAttribute('aria-hidden', 'true')
    by.append(c)
    shelf.append(by)
    passing = by
    const q = c.getContext('2d')!
    const k = 0.8
    const p: Pose = { ...STAND }
    let x = still ? w * 0.5 : -50
    let u = 0
    let stop = 0
    const show = () => { q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, w, h); q.save(); q.translate(x, h - 5); q.scale(k, k); drawMan(q, p, u, me920.item); q.restore() }
    if (still) { Object.assign(p, read()); show(); await until(1e9, seen) } else {
      Object.assign(p, { ...read(1), h: 62, go: 1 })
      await move((dt) => {
        // half way he looks at the paper, looks at whoever is there, and goes on
        const pause = x > w * 0.5 && stop < 3.6
        if (pause) stop += dt
        const to: Partial<Pose> = pause ? { h: stop < 1.2 ? 40 : 0, go: 0, nod: stop > 1.2 && stop < 2.8 ? 0 : 0.8, brow: stop > 1.2 ? 1 : 0 } : { h: 62, go: 1, nod: 0.8, brow: 0 }
        for (const [a, v] of Object.entries(to) as [keyof Pose, number][]) p[a] += (v - p[a]) * (1 - Math.exp(-8 * dt))
        if (!pause) { x += 104 * k * dt * p.go; u += (104 * dt * p.go) / (STRIDE * 0.88) }
        p.lid = blink < 0 ? 1 : 0
        show()
        return x > w + 50 || (seen() && (x < 0 || x > w))
      })
    }
    by.remove()
    passing = null
  }
  let passing: HTMLElement | null = null

  async function run(): Promise<void> {
    if (place.scene) {
      return place.scene.run({
        still, say, until, pose, walkTo, leaveBy, quiet, open: setOpen, taps: () => taps,
        enterBy: (d, x) => enterBy(d, {}, x),
        stand(x, o = {}) { Object.assign(me, { x, q: 1, sink: 0, y: gy, home: true, in: true }); pose({ ...hang, h: 0, ...o }); Object.assign(P, T) },
        item(i, on = 'passo-concreto') { me920.item = i; floor = on },
      })
    }
    if (me920.gone) { rest = true; man.hidden = true; return drop(true) }
    await until(still ? 0.2 : 0.7)
    // on a phone the stage is under the fold: he crosses the cover first, and starts when somebody gets down here
    if (!seen()) {
      if (place.shelf) await passBy(place.shelf)
      await until(1e9, seen)
    }
    if (me920.hello || me920.trip > 1) {
      // the language or calm mode changed half way
      Object.assign(me, { x: W * 0.5, y: gy, in: true })
      await until(0.1)
    } else {
      if (me920.asleep) {
        Object.assign(me, { x: 41 * size, y: gy, in: true })
        // the paper has slid down to his lap
        pose({ ...hang, la: 0.35, lb: 1.05, sl: 0, pr: 0.7, h: 62, sit: 1, lid: 1, nod: 1, tilt: 0.12 })
        Object.assign(P, T)
        asleep = true
        setOpen(false)
        const had = taps
        await until(fast ? fast * 4 : 45, () => taps > had)
        asleep = false
        pose({ lid: 0, nod: 0, tilt: 0, brow: 1 })
        await say('wake')
        pose({ ...hang, sit: 0, h: 0 })
        await until(0.5)
        await walkTo(W * 0.5)
        pose({ h: 0 })
      } else {
        await enterBy(me920.from === 'up' || me920.from === 'down' ? 'left' : me920.from, read(me920.from === 'right' ? -1 : 1))
        pose({ ...read(), h: 0 })
        await until(0.9, () => want !== null)
        const hi: LineId = isSite() ? 'site207' : me920.n === 1 ? 'first' : me920.day && me920.n % 2 ? 'day' : (me920.item ?? 'first')
        if (hi === 'first') await showPaper()
        else { pose({ ...hang, brow: 1 }); await say(hi) }
      }
      me920.hello = true
      await corrected()
    }
    for (; ;) {
      const d = await ask()
      if (d === 'join') return void (await goTogether())
      await leave(d)
      if (me920.gone) break
      await comeBack(d)
      me920.trip++
    }
    // whoever had the focus on him finds the paper
    const f = document.activeElement === man
    man.hidden = true
    if (f) note?.focus({ preventScroll: true })
    words.textContent = ''
    words.classList.add('sr-only')
    words.textContent = UI.gone[L]
    rest = true
  }
  /** The paper: first upside down, then the right way up. It has the address the visitor typed. */
  async function showPaper(): Promise<void> {
    pose({ ...hang, h: 0, la: -0.95, lb: -1.65, sl: 0, paper: 0, brow: 1 })
    await until(0.35)
    card.style.transform = `translate(${Math.round(Math.max(10, me.x - 52 * size - 132))}px, ${Math.round(gy - 128 * size - 30)}px)`
    card.classList.add('is-on')
    sfx('papel', { vol: 0.3 })
    const s = say('first')
    await until(1, () => want !== null)
    pose({ turn: -40, nod: 0.5, tilt: -0.14 })
    await until(0.7, () => want !== null)
    card.classList.add('is-up')
    sfx('papel', { vol: 0.25 })
    await until(0.7, () => want !== null)
    pose({ turn: 0, nod: 0, tilt: 0 })
    await s
    await until(0.5, () => want !== null)
    card.classList.remove('is-on')
    pose({ ...hang })
  }

  /** The address was almost right, and somebody has corrected it on his paper. He cannot tell, so he asks. */
  async function corrected(): Promise<void> {
    const near = await place.near
    if (!near || dead) return
    const paper = card.firstElementChild as HTMLElement
    paper.replaceChildren(Object.assign(document.createElement('s'), { textContent: typed() }), Object.assign(document.createElement('i'), { textContent: near.href }))
    paper.style.fontSize = ''
    pose({ ...hang, h: 0, la: -0.95, lb: -1.65, sl: 0, paper: 0, brow: 1 })
    await until(0.35)
    card.style.transform = `translate(${Math.round(Math.max(10, me.x - 52 * size - 132))}px, ${Math.round(gy - 128 * size - 44)}px)`
    card.classList.add('is-on', 'is-up', 'is-fixed')
    sfx('caneta', { vol: 0.3 })
    await say('fixed')
    await until(1.2, () => want !== null)
    card.classList.remove('is-on')
    pose({ ...hang })
  }

  /** Whoever goes after him gets lost with him: the page changes to a room that neither of them chose. */
  const goTogether = async () => {
    going = told = true
    pose({ ...hang, h: 0, brow: 1 })
    await say('join', { cut: false })
    pose({ brow: 0 })
    const d: Dir = me920.dirs.length % 2 ? 'left' : 'right'
    await leaveBy(d)
    remember()
    setNote('920.side', d)
    void (await import('./lost-920-walk')).goAlong(me920.item)
  }
  joinB.onclick = () => { if (open) want = 'join' }

  const ro = new ResizeObserver(measure)
  function stop(): void {
    if (dead) return
    dead = true
    cancelAnimationFrame(raf)
    ro.disconnect()
    waits.clear()
    for (const e of [el, passing, peeking, peekSay]) e?.remove()
    if (live?.el === el) live = null
  }
  setOpen(false)
  measure()
  ro.observe(box)
  raf = requestAnimationFrame(frame)
  void run()
  return { el, stop }
}

const STEPS: Record<string, { en: string; 'pt-BR': string }> = {
  'passo-madeira': { en: 'footsteps on wood', 'pt-BR': 'passos na madeira' },
  'passo-metal': { en: 'footsteps on metal', 'pt-BR': 'passos no metal' },
  'passo-neve': { en: 'footsteps in snow', 'pt-BR': 'passos na neve' },
  'passo-concreto': { en: 'footsteps on concrete', 'pt-BR': 'passos no concreto' },
}
/** /site/207: the Site they built around him, and could not find again. */
const isSite = () => /^\/site\/0*207\/?$/.test(pageAt())
function signpost(g: CanvasRenderingContext2D, W: number, gy: number, k: number, L: 'en' | 'pt-BR'): void {
  g.save()
  g.translate(W < 560 ? 74 : W * 0.17, gy - 4)
  const s = W < 560 ? k * 0.9 : k
  // on a phone the plates go up, over the hand that points left
  const up = W < 560 ? 46 : 0
  g.scale(s, s)
  g.fillStyle = 'rgba(29,26,22,.15)'
  g.beginPath(); g.ellipse(8, 2, 46, 5, 0, 0, 7); g.fill()
  g.fillStyle = '#5c5243'
  g.fillRect(-4, -190 - up, 8, 191 + up)
  const plate = (y: number, w: number, dir: -1 | 1, tilt: number, text: string, color: string) => {
    g.save()
    g.translate(0, y - up)
    g.rotate(tilt)
    g.scale(dir, 1)
    g.fillStyle = color
    g.beginPath(); g.moveTo(-w * 0.42, -13); g.lineTo(w * 0.46, -13); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.46, 13); g.lineTo(-w * 0.42, 13); g.closePath(); g.fill()
    g.scale(dir, 1)
    g.fillStyle = '#fffaf0'
    g.font = '800 15px Archivo, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(text, dir * 5, 1)
    g.restore()
  }
  plate(-176, 112, 1, -0.05, UI.site[L], '#1d1a16')
  plate(-143, 96, -1, 0.06, UI.this[L], '#b3261a')
  plate(-110, 96, 1, 0.22, UI.this[L], '#28407f')
  // somebody's lunch, still closed
  g.translate(38, 0)
  g.fillStyle = '#c9ced1'
  g.beginPath(); g.roundRect(-19, -20, 38, 20, 4); g.fill()
  g.fillStyle = '#9aa3a8'
  g.fillRect(-19, -13, 38, 2)
  g.strokeStyle = '#6b7378'
  g.lineWidth = 2.6
  g.beginPath(); g.moveTo(-9, -20); g.quadraticCurveTo(0, -31, 9, -20); g.stroke()
  g.restore()
}
