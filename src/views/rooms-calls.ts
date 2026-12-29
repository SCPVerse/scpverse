// The intercom of the Site. While somebody looks at the building, a floor calls: one small thing is happening there, it
// belongs to one SCP, one gesture settles it, and the end is seen in the building itself. The scenes are in
// rooms-calls-scenes.ts and the words in rooms-calls-lines.ts; this file is the intercom and the tools of a scene.
// ?call=173 rings that one at once, for tests.
import './rooms-calls.css'
import type { Lang } from '../i18n'
import type { Floor } from '../data/rooms'
import { getNote, setNote } from '../store'
import { note } from '../audio/sound'
import { sfx, voice, type Through } from '../audio/samples'
import type { Placed, Plan } from './rooms-plan'
import { man, walker, type Man } from './site-art'
import { LINES, UI, WHO } from './rooms-calls-lines'
import { SCENES } from './rooms-calls-scenes'
import { GONE, Time } from './scene-time'

export type F = Exclude<Floor, 'library'>
export const NUM: Record<F, string> = { ops: '0', files: '−1', teams: '−2', near: '−3', far: '−4', keter: '−5' }

/** The real lift of the building, lent to a scene. */
export interface Car { el: HTMLElement; /** Who rides in it. */ you: HTMLElement; /** While true, scrolling does not move it. */ busy: boolean }
export interface Host { main: HTMLElement; bld: HTMLElement; plan: Plan & { list: Placed[] }; L: Lang; calm: boolean; car: Car; /** Not today: somebody who has never been here has other things to look at. */ quiet: boolean }

export interface Person {
  el: HTMLElement
  x: number
  /** Walks along the floor, in plan units a second. */
  walk(to: number, speed?: number): Promise<void>
  put(x: number, y?: number): void
  face(d: 1 | -1): void
  /** Fades: through a door, or into the lift. */
  leave(): Promise<void>
  remove(): void
}

export class Scene extends Time {
  layer: HTMLElement
  L: Lang
  calm: boolean
  plan: Host['plan']
  wide: boolean
  ui: (typeof UI)[Lang]
  /** Answered from the keyboard: the first thing to press takes the focus. */
  keys = false
  /** The floor's name, its way in on foot and its own people come back. */
  open: () => void
  private undo: (() => void)[] = []
  constructor(readonly host: Host, readonly id: string, readonly floor: F, readonly plate: Plate) {
    super()
    this.L = host.L
    this.calm = host.calm
    this.plan = host.plan
    this.wide = host.plan.kind === 'wide'
    this.ui = UI[this.L]
    this.layer = document.createElement('div')
    this.layer.className = 'ic-layer'
    host.bld.append(this.layer)
    const sec = host.main.querySelector(`.fl[data-f="${floor}"]`)
    const hall = host.main.querySelector(`.hall[data-f="${floor}"]`)
    sec?.classList.add('is-busy')
    hall?.classList.add('is-busy')
    this.open = () => { sec?.classList.remove('is-busy'); hall?.classList.remove('is-busy') }
  }
  /** Pixels in one unit of the plan. */
  get u() { return this.host.bld.clientWidth / this.plan.W }
  get hall() { return this.plan.halls.find((h) => h.floor === this.floor)! }
  hallOf(f: F) { return this.plan.halls.find((h) => h.floor === f)! }
  /** The line people walk on. */
  foot(f: F = this.floor) { const h = this.hallOf(f); return h.y + h.h - 1 }
  slot(k: string) { return this.plan.slots[k] }
  /** The bottom edge of a room's drawing: its floor is 9 above. */
  art(k: string) { const s = this.slot(k); return s.y + s.h - (this.wide ? 25 / this.u : 40) }
  room(k: string) { return this.host.main.querySelector<HTMLAnchorElement>(`a.rm[data-k="${k}"]`) }
  /** The door of the hall that is closest to x. */
  door(x: number, f: F = this.floor) {
    const h = this.hallOf(f)
    const all = this.wide ? [0, 1, 2, 3, 4, 5].map((d) => h.x + h.w * (0.32 + d * 0.125) + 12) : [0, 1].map((d) => h.x + h.w * (0.62 + d * 0.24) + 9)
    return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))
  }
  get lift() { return this.plan.shaft.x + this.plan.shaft.w / 2 }

  // ------------------------------------------------ time
  /** The first press on one of these. */
  press<T extends HTMLElement>(els: T[]): Promise<T> {
    this.guard()
    return new Promise((ok, no) => {
      const off = () => { els.forEach((e) => e.removeEventListener('click', hit)); this.ends.delete(end) }
      const end = () => { off(); no(GONE) }
      const hit = (e: Event) => { e.stopPropagation(); e.preventDefault(); off(); ok(e.currentTarget as T) }
      els.forEach((e) => e.addEventListener('click', hit))
      this.ends.add(end)
    })
  }
  /** Runs when the building goes back to normal. */
  after(f: () => void) { this.undo.push(f) }

  // ------------------------------------------------ words
  /** The text goes on the intercom, then the voice; comes back when there was time to hear or read it. */
  async say(key: string, o: { through?: Through; hold?: boolean } = {}): Promise<void> {
    this.guard()
    const [who, en, pt] = LINES[key]
    const text = this.L === 'en' ? en : pt
    this.plate.text(WHO[who][this.L], text)
    await this.aloud(`rooms.${key}`, text, o.through ?? 'phone', o.hold)
  }
  private async aloud(key: string, text: string, through: Through, hold?: boolean) {
    const t = this.wait(700 + text.length * 46)
    t.catch(() => {})
    const v = await voice(key, { through })
    this.guard()
    if (hold) return
    if (v.on) { this.ends.add(v.stop); await v.done; this.ends.delete(v.stop); this.guard(); await this.wait(250) } else await t
  }
  /** Somebody in the building speaks: a balloon over their head, which goes along when x is a function. `key` of LINES, or a text of its own. */
  async talk(x: number | (() => number), y: number, key: string, o: { text?: string; voice?: string; through?: Through; ms?: number; cls?: string; stay?: boolean } = {}): Promise<HTMLElement> {
    this.guard()
    const l = LINES[key]
    const text = o.text ?? (this.L === 'en' ? l[1] : l[2])
    const b = document.createElement('p')
    b.className = `ic-q ${o.cls ?? ''}`
    b.setAttribute('role', 'status')
    b.textContent = text
    this.layer.append(b)
    // it stays inside the building and its tail stays on whoever speaks
    const half = b.offsetWidth / 2 / this.u
    const get = typeof x === 'number' ? () => x : x
    const fit = () => {
      const on = Math.max(half + 6, Math.min(this.plan.W - half - 6, get()))
      b.style.cssText = `left:calc(${on.toFixed(1)} * var(--u));top:calc(${y.toFixed(1)} * var(--u));--tail:${((get() - on) * this.u).toFixed(0)}px`
    }
    fit()
    if (typeof x !== 'number') this.also(this.frames(() => (fit(), !b.isConnected)))
    b.classList.add('is-up')
    if (o.ms) { if (o.voice) void voice(o.voice, { through: o.through ?? 'dry' }); await this.wait(o.ms) }
    else if (!o.cls?.includes('is-tiny')) await this.aloud(o.voice ?? `rooms.${key}`, text, o.through ?? 'dry')
    if (!o.stay) { b.classList.remove('is-up'); window.setTimeout(() => b.remove(), 260) }
    return b
  }

  // ------------------------------------------------ things
  /** Something drawn over the building, in plan units. */
  draw(svg: string, x: number, y: number, w: number, h: number, cls = ''): HTMLElement {
    const e = document.createElement('span')
    e.className = `ic-d ${cls}`
    e.setAttribute('aria-hidden', 'true')
    e.style.cssText = `left:calc(${x} * var(--u));top:calc(${y} * var(--u));width:calc(${w} * var(--u));height:calc(${h} * var(--u))`
    e.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${svg}</svg>`
    this.layer.append(e)
    return e
  }
  /** Something drawn inside a room, over its own drawing and with the same measures. */
  inside(k: string, svg: (w: number, h: number) => string): SVGSVGElement | null {
    const base = this.room(k)?.querySelector<SVGSVGElement>('.rm-f > svg')
    if (!base) return null
    const e = base.cloneNode(false) as SVGSVGElement
    e.classList.add('ic-in')
    e.innerHTML = svg(base.viewBox.baseVal.width, base.viewBox.baseVal.height)
    base.after(e)
    this.undo.push(() => e.remove())
    return e
  }
  /** A place to press, in plan units; never smaller than a thumb. */
  spot(x: number, y: number, w: number, h: number, label: string, cls = ''): HTMLButtonElement {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = `ic-s ${cls}`
    b.setAttribute('aria-label', label)
    b.style.cssText = `left:calc(${x + w / 2} * var(--u));top:calc(${y + h / 2} * var(--u));width:calc(${w} * var(--u));height:calc(${h} * var(--u))`
    this.layer.append(b)
    this.first(b)
    return b
  }
  private first(b: HTMLElement) { if (this.keys) { this.keys = false; b.focus({ preventScroll: true }) } }
  mark(k: string, ...cls: string[]) {
    const r = this.room(k)
    r?.classList.add('is-call', ...cls)
    this.undo.push(() => r?.classList.remove('is-call', ...cls))
    return r
  }
  /** A person of the house. With a label they can be pressed. */
  person(x: number, y: number, o: Man & { label?: string; size?: number; d?: 1 | -1 } = {}): Person {
    const el = document.createElement(o.label ? 'button' : 'span')
    el.className = 'ic-p'
    if (o.label) { (el as HTMLButtonElement).type = 'button'; el.setAttribute('aria-label', o.label) } else el.setAttribute('aria-hidden', 'true')
    el.style.setProperty('--s', String(o.size ?? (this.wide ? 30 : 25)))
    const still = `<svg viewBox="-32 -106 64 112" aria-hidden="true">${man(0, 0, { ...o, h: 100 })}</svg>`
    el.innerHTML = `<span class="ic-go">${walker(o)}</span><span class="ic-st">${still}</span>`
    this.layer.append(el)
    const p: Person = {
      el, x,
      put: (nx, ny) => { p.x = nx; el.style.left = `calc(${nx.toFixed(2)} * var(--u))`; if (ny !== undefined) el.style.top = `calc(${ny.toFixed(2)} * var(--u))` },
      face: (d) => el.classList.toggle('is-back', d < 0),
      walk: async (to, speed = 52) => {
        if (Math.abs(to - p.x) < 1) return
        p.face(to > p.x ? 1 : -1)
        if (this.calm) { p.put(to); return this.wait(350) }
        el.classList.add('is-walk')
        const d = Math.sign(to - p.x)
        await this.frames((dt) => { const left = Math.abs(to - p.x); p.put(p.x + d * Math.min(left, speed * dt)); return Math.abs(to - p.x) < 0.5 })
        el.classList.remove('is-walk')
      },
      leave: async () => { el.classList.add('is-out'); await this.wait(this.calm ? 0 : 320); el.remove() },
      remove: () => el.remove(),
    }
    p.put(x, y)
    p.face(o.d ?? 1)
    if (o.label) this.first(el)
    return p
  }
  /** Brings a height of the building to the middle of the screen. */
  async look(y: number): Promise<void> {
    const top = this.host.bld.getBoundingClientRect().top + scrollY + y * this.u - innerHeight * 0.44
    if (Math.abs(top - scrollY) < 30) return
    scrollTo({ top, behavior: this.calm ? 'instant' : 'smooth' })
    await this.wait(this.calm ? 80 : Math.min(1300, 420 + Math.abs(top - scrollY) * 0.35))
  }
  /** Puts the lift at a height; the screen goes along until the visitor takes the wheel. */
  carTo(y: number) {
    const { el } = this.host.car
    el.style.setProperty('--y', String(y - this.plan.ground + (this.wide ? 140 : 86)))
  }
  async ride(from: number, to: number, speed: number, o: { follow?: boolean; each?: (y: number) => boolean | void } = {}): Promise<number> {
    const { el } = this.host.car
    el.style.transition = 'none'
    let y = from
    let mine = !!o.follow
    const free = (e: Event) => { if (!(e instanceof KeyboardEvent) || /^(Arrow|Page|Home|End)/.test(e.key)) mine = false }
    const ev = ['wheel', 'touchmove', 'keydown'] as const
    ev.forEach((e) => addEventListener(e, free, { passive: true }))
    try {
      if (this.calm) { y = to; this.carTo(y); if (mine) await this.look(y - 40); o.each?.(y) } else await this.frames((dt) => {
        y += Math.sign(to - y) * Math.min(Math.abs(to - y), speed * dt)
        this.carTo(y)
        if (mine) {
          const want = this.host.bld.getBoundingClientRect().top + y * this.u - innerHeight * 0.46
          scrollBy(0, want * Math.min(1, dt * 5))
        }
        return !!o.each?.(y) || Math.abs(to - y) < 0.5
      })
    } finally { ev.forEach((e) => removeEventListener(e, free)); el.style.transition = '' }
    return y
  }
  /** Everything as it was before the call. */
  clear() {
    this.stop()
    this.open()
    this.undo.forEach((f) => f())
    this.undo = []
    this.layer.remove()
  }
}

/** The intercom itself: a plate on the wall that stays at the foot of the screen. */
export class Plate {
  el = document.createElement('aside')
  btn: HTMLButtonElement
  private p: HTMLElement
  constructor(host: Host, floor: F, readonly off: () => void) {
    const t = UI[host.L]
    this.el.className = 'ic'
    this.el.setAttribute('aria-label', t.ic)
    this.el.innerHTML = `<span class="ic-n"><span class="sr-only">${t.floor} </span><b>${NUM[floor]}</b><i aria-hidden="true"></i></span><p class="ic-t" role="status"></p><button type="button" class="ic-b">${t.answer}</button><button type="button" class="ic-l">${t.later}</button><button type="button" class="ic-x" aria-label="${t.off}"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button>`
    this.p = this.el.querySelector('.ic-t')!
    this.btn = this.el.querySelector('.ic-b')!
    this.el.querySelector('.ic-x')!.addEventListener('click', off)
    host.main.append(this.el)
    // one thing at a time: the balloon of the hour waits
    host.main.querySelector('.st-w')?.classList.add('is-calling')
    void this.el.offsetWidth
    this.el.classList.add('is-up')
  }
  text(who: string, s: string) {
    const b = document.createElement('b')
    b.textContent = who
    this.p.replaceChildren(b, ` ${s}`)
  }
  /** The button takes the words of the scene, or goes away. */
  button(s: string | null) { this.btn.hidden = !s; if (s) this.btn.textContent = s }
  /** Whoever leaves it for later finds it in the mail of their folder (folder-parts.ts). */
  later(kept: () => void) {
    const l = this.el.querySelector<HTMLButtonElement>('.ic-l')!
    l.addEventListener('click', kept)
  }
  close() { this.el.classList.remove('is-up'); window.setTimeout(() => this.el.remove(), 320) }
}

const DAY = 86_400_000
/** Starts the day's calls; returns how to stop everything. */
export function intercom(host: Host): () => void {
  // ?call=2006 comes from the mail of My folder, and from the tests
  const FORCE = new URLSearchParams(location.search).get('call')
  let forced = FORCE
  let id = 0
  let plate: Plate | null = null
  let scene: Scene | null = null
  let over = false
  const busy = () => document.hidden || !!document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')
  const pick = () => {
    if (forced && SCENES[forced]) return forced
    if (host.quiet) return null
    const log = getNote<Record<string, number>>('rooms.calls', {})
    const ids = Object.keys(SCENES).filter((k) => host.plan.slots[k] && Date.now() - (log[k] ?? 0) > DAY * 3)
    if (!ids.length) return null
    const d = new Date()
    return ids[(d.getDate() * 5 + d.getHours() * 3) % ids.length]
  }
  const log = (k: string, at: number) => setNote('rooms.calls', { ...getNote<Record<string, number>>('rooms.calls', {}), [k]: at })
  const later = (ms: number) => { id = window.setTimeout(() => (busy() ? later(1500) : void ring()), ms) }
  const ring = async () => {
    const k = pick()
    if (!k || over) return
    const def = SCENES[k]
    const mine = (plate = new Plate(host, def.floor, () => {
      // not now: that floor does not call again before tomorrow
      if (!(getNote<Record<string, number>>('rooms.calls', {})[k] > Date.now() - 60_000)) log(k, Date.now() - DAY * 2)
      hang(true)
    }))
    const [who, en, pt] = LINES[`${k}.ring`]
    mine.text(WHO[who][host.L], host.L === 'en' ? en : pt)
    mine.later(() => {
      if (scene || plate !== mine) return
      setNote('rooms.later', [...getNote<string[]>('rooms.later', []).filter((o) => o !== k), k].slice(-5))
      log(k, Date.now())
      clearTimeout(id)
      clearTimeout(shy)
      lamp?.classList.remove('is-ring')
      mine.el.classList.add('is-on', 'is-kept')
      mine.button(null)
      mine.text(WHO[who][host.L], UI[host.L].kept)
      sfx('papel', { vol: 0.5 })
      id = window.setTimeout(() => plate === mine && !scene && hang(true), 3200)
    })
    const lamp = host.main.querySelector(`[data-go="${def.floor}"]`)
    lamp?.classList.add('is-ring')
    const buzz = (n: number) => { note({ f: 620, dur: 0.16, vol: 0.03 }); note({ f: 780, dur: 0.22, vol: 0.03, at: 0.2 }); if (n) id = window.setTimeout(() => plate === mine && !scene && buzz(n - 1), 4200) }
    buzz(2)
    // nobody has to answer: after a while the plate shrinks and only its light goes on
    const shy = window.setTimeout(() => mine.el.classList.add('is-small'), 24_000)
    mine.btn.addEventListener('click', async (ev) => {
      clearTimeout(shy)
      clearTimeout(id)
      mine.el.classList.remove('is-small')
      lamp?.classList.remove('is-ring')
      sfx('botao', { vol: 0.35 })
      mine.button(null)
      mine.el.classList.add('is-on')
      const s = (scene = new Scene(host, k, def.floor, mine))
      setNote('rooms.later', getNote<string[]>('rooms.later', []).filter((o) => o !== k))
      s.keys = !ev.detail
      try {
        void voice(`rooms.${k}.ring`, { through: 'phone' }).then((v) => (s.dead ? v.stop() : s.after(v.stop)))
        await def.run(s)
        log(k, Date.now())
        await s.wait(9000)
        hang(false)
      } catch (e) { if (e !== GONE) { console.error(e); hang(false) } }
    }, { once: true })
  }
  /** `now`: the visitor hung up in the middle, so the building goes back to normal. Otherwise what happened stays. */
  const hang = (now: boolean) => {
    clearTimeout(id)
    forced = null
    host.main.querySelector('.btns .is-ring')?.classList.remove('is-ring')
    plate?.close()
    plate = null
    host.main.querySelector('.st-w')?.classList.remove('is-calling')
    const s = scene
    scene = null
    if (s) { if (now) s.clear(); else { s.stop(); s.open(); s.layer.classList.add('is-old') } past.push(s) }
    host.car.busy = false
    host.car.el.classList.remove('is-out')
    host.car.el.style.transition = ''
    if (s) dispatchEvent(new Event('scroll'))
    if (!over) later(now ? 90_000 : 40_000)
  }
  const past: Scene[] = []
  later(FORCE ? 600 : 7000)
  return () => {
    over = true
    clearTimeout(id)
    scene?.clear()
    past.forEach((s) => s.clear())
    plate?.el.remove()
  }
}
