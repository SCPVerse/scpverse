// Somebody from a file turns up on another page and says why. One frame for all of them: who it is, one line, what can be done
// about it, and a way to send them off. They stand on the page and scroll with it, in a corner with nothing to read, press or
// look at. When there is none (a phone, nearly always) they wait after the last line of the page, on a strip of their own.
import { pageAt } from '../address'
import './visitor.css'
import { getLang, onLang } from '../i18n'
import type { Text } from './scp-page'
import { esc } from './scp-page'
import { isCalm, onCalm, reducedMotion } from './calm'

export type Mood = 'in' | 'stay' | 'out'
export interface Scene { t: number; dt: number; mood: Mood; /** Seconds in this mood. */ since: number; /** Where the drawing stands, and the size of the stage, in px. */ x: number; w: number; h: number; side: 1 | -1; /** The stage touches the side of the window; if not, both ends of it are soft. */ edge: boolean; still: boolean; talking: boolean }
export interface Host {
  L: 'en' | 'pt-BR'
  say(t: string): void
  /** Which buttons are left. */
  acts(a: [id: string, label: string][]): void
  leave(last?: string, seconds?: number): void
  el: HTMLElement
}
export interface Guest {
  id: string
  name: Text
  /** Width and height of the drawing. */
  size: [number, number]
  only?: 'left' | 'right'
  /** Something they hold for the visitor to read. */
  card?: { head: Text; body: string; /** Written there before, and crossed out. */ was?: string }
  first(h: Host): void
  /** They are in front of the visitor: only now has the first line been heard. */
  seen?(): void
  act(id: string, h: Host): void
  /** The visit is over and they are out of sight: only here may the page change. */
  gone?(): void
  /** Pressing the drawing itself. */
  touch?: { label: Text; go(h: Host): void }
  /** Nobody answered. */
  idle(h: Host): void
  sent?(h: Host): void
  /** Draws on a canvas and says when the way in, or out, is over. */
  draw?(g: CanvasRenderingContext2D, s: Scene): boolean
  /** Or a drawing that stays put. */
  art?: () => string
}

const USED = 'a[href],button,input,select,textarea,summary,label,iframe,[role=button],[role=slider],[role=link],[role=tab],[tabindex]:not([tabindex="-1"]),[draggable=true],[contenteditable=true]'
/** Nothing to read, press, drag or look at in this part of the window. */
export function empty(q: DOMRect, me: Element): boolean {
  if (q.left < 0 || q.top < 0) return false
  const hits = (r: DOMRect) => r.width > 1 && r.height > 1 && r.right > q.left - 6 && r.left < q.right + 6 && r.bottom > q.top - 6 && r.top < q.bottom + 6
  const shown = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  for (const e of document.body.querySelectorAll(USED)) if (!me.contains(e) && hits(e.getBoundingClientRect()) && shown(e)) return false
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 7; j++) for (const e of document.elementsFromPoint(Math.min(q.right - 1, q.left + (q.width * i) / 6), Math.min(q.bottom - 1, q.top + (q.height * j) / 7))) {
    if (!me.contains(e) && (e.matches('img, canvas, video, svg, svg *') || /(pointer|grab|grabbing|move|resize|crosshair|none)$/.test(getComputedStyle(e).cursor))) return false
  }
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const r = document.createRange()
  for (let n = words.nextNode(); n; n = words.nextNode()) {
    const e = n.parentElement
    if (!e || !n.nodeValue?.trim() || me.contains(e) || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue
    r.selectNodeContents(n)
    if (hits(r.getBoundingClientRect()) && [...r.getClientRects()].some(hits) && shown(e)) return false
  }
  return true
}
/** On a phone the row of tabs is the ground. */
const ground = () => { const r = document.querySelector('.tabs')?.getBoundingClientRect(); return r && r.height && r.top > innerHeight / 2 ? Math.floor(r.top) : innerHeight }
const later = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

const WAIT = 16
let out: (() => void) | null = null

/** `met`: they are in front of the visitor. `sent`: the visitor said not now. */
export async function arrive(guest: Guest, tell: { met?: () => void; sent?: () => void } = {}): Promise<void> {
  out?.()
  const page = pageAt()
  const L = getLang()
  const still = reducedMotion()
  const el = document.createElement('aside')
  el.dataset.trace = guest.id
  el.className = 'vst'
  el.setAttribute('aria-label', guest.name[L])
  el.innerHTML = `${guest.draw ? '<canvas aria-hidden="true"></canvas>' : ''}<div class="vst-m" style="width:${guest.size[0]}px;height:${guest.size[1]}px">${guest.art ? guest.art() : ''}</div>
    <div class="vst-b">${guest.card ? `<p class="vst-p"><small>${guest.card.head[L]}</small> ${guest.card.was ? `<s>${esc(guest.card.was)}</s> ` : ''}<b>${esc(guest.card.body)}</b></p>` : ''}<p class="vst-s" role="status"></p><div class="vst-a"></div>
    <p class="vst-n"><a href="/scp/${guest.id}">${guest.name[L]}</a><button type="button" class="vst-x">${L === 'en' ? 'Not now' : 'Agora não'}</button></p></div>`
  const $ = <E extends HTMLElement>(s: string) => el.querySelector<E>(s)!
  const says = $('.vst-s')
  if (guest.touch) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'vst-t'
    b.setAttribute('aria-label', guest.touch.label[L])
    $('.vst-m').append(b)
  }
  // measured with the longest thing it will have to hold, before anybody sees it
  let mood: Mood = 'in'
  let spoke = 0
  let leaving = 0
  let quiet = 0
  const host: Host = {
    L, el,
    say(t) { says.textContent = t; spoke = now(); quiet = 0 },
    acts(a) { $('.vst-a').innerHTML = a.map(([id, t]) => `<button type="button" data-v="${id}">${t}</button>`).join('') },
    leave(last, seconds = 3.2) {
      if (leaving) return
      if (last) host.say(last)
      // the focus must not be on a button that goes away
      if ($('.vst-a').contains(document.activeElement)) $('.vst-x').focus({ preventScroll: true })
      host.acts([])
      leaving = window.setTimeout(() => turn('out'), last ? seconds * 1000 : 0)
    },
  }
  const t0 = performance.now()
  const now = () => (performance.now() - t0) / 1000
  guest.first(host)
  document.body.append(el)

  // ---------------------------------------------------------------- a place to stand
  type Spot = { r: DOMRect; left: boolean; tall: boolean; edge: boolean }
  const find = (): Spot | null => {
    const [W, H] = [document.documentElement.clientWidth, ground()]
    for (const tall of [false, true]) {
      el.classList.toggle('is-tall', tall)
      const [w, h] = [el.offsetWidth, el.offsetHeight + 6]
      for (const left of guest.only ? [guest.only === 'left'] : [false, true]) {
        const r = new DOMRect(left ? 0 : W - w, H - h, w, h)
        if (r.top > 60 && empty(r, el)) return { r, left, tall, edge: true }
      }
      for (let a = W - w - 24; !guest.only && a > 24; a -= 56) {
        const r = new DOMRect(a, H - h, w, h)
        if (r.top > 60 && empty(r, el)) return { r, left: a + w / 2 < W / 2, tall, edge: false }
      }
    }
    return null
  }
  let spot = find()
  for (let i = 0; i < 4 && !spot; i++) {
    await later(500)
    if (pageAt() !== page || !el.isConnected) return el.remove()
    spot = find()
  }
  let strip = false
  let left = true
  const put = (at: Spot | null) => {
    strip = !at
    left = at ? at.left : true
    if (at) {
      if (el.parentElement !== document.body) document.body.append(el)
      // the feet stay where they are when the words get shorter
      Object.assign(el.style, { left: `${at.r.left}px`, top: `${at.r.top + scrollY}px`, height: `${at.r.height}px` })
    } else {
      const main = document.querySelector('#app main')
      if (!main) return false
      main.after(el)
      // the ground of the page goes on under them
      const c = getComputedStyle(document.querySelector('#app footer') ?? main).backgroundColor
      if (/^rgb\(/.test(c)) el.style.background = c
    }
    el.classList.toggle('is-tall', !!at?.tall)
    el.classList.toggle('is-strip', strip)
    el.classList.toggle('is-left', left)
    el.dataset.how = strip ? 'strip' : `${left ? 'left' : 'right'}${at!.tall ? '-tall' : ''}${at!.edge ? '' : '-mid'}`
    if (strip) el.style.minHeight = `${el.offsetHeight}px`
    return true
  }
  if (isCalm() || !put(spot)) return el.remove()

  // ---------------------------------------------------------------- the visit
  const cv = el.querySelector('canvas')
  const g = cv?.getContext('2d')
  const dpr = Math.min(2, devicePixelRatio || 1)
  let [w, h, x] = [0, 0, 0]
  const size = () => {
    if (strip) el.style.minHeight = `${el.offsetHeight}px`
    const [a, b] = [el.getBoundingClientRect(), $('.vst-m').getBoundingClientRect()]
    ;[w, h, x] = [a.width, a.height, b.left + b.width / 2 - a.left]
    if (cv) { cv.width = w * dpr; cv.height = h * dpr }
  }
  let raf = 0
  let since = 0
  let last = 0
  const turn = (m: Mood) => { mood = m; since = now(); el.dataset.mood = m; if (m === 'out' && !guest.draw) window.setTimeout(close, still ? 0 : 450) }
  const frame = () => {
    raf = requestAnimationFrame(frame)
    const t = now()
    const dt = Math.min(0.1, t - last)
    last = t
    if (g && w) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, w, h)
      const done = guest.draw!(g, { t, dt, mood, since: t - since, x, w, h, side: left ? -1 : 1, edge: strip || !!spot?.edge, still, talking: t - spoke < 1.8 })
      if (done && mood === 'in') turn('stay')
      else if (done && mood === 'out') return close()
    } else if (mood === 'in' && t - since > (still ? 0 : 0.4)) turn('stay')
    // whoever is reading, pointing or using the keyboard there is not hurried
    if (mood === 'stay' && !leaving && !el.matches(':hover, :focus-within') && (quiet += dt) > WAIT) guest.idle(host)
  }
  const stop = () => {
    const over = mood === 'out' && pageAt() === page && el.isConnected
    cancelAnimationFrame(raf)
    clearInterval(beat)
    clearTimeout(leaving)
    lang()
    calm()
    el.remove()
    removeEventListener('scpverse:trace', stop)
    removeEventListener('scpverse:go', stop)
    removeEventListener('resize', sized)
    removeEventListener('scroll', moved)
    clearTimeout(idle)
    eye?.disconnect()
    if (out === stop) out = null
    if (over) guest.gone?.()
  }
  // with nobody on it the strip closes; if it is above what is being read, the page does not move
  function close(): void {
    cancelAnimationFrame(raf)
    if (!strip || still) return stop()
    el.style.height = `${el.offsetHeight}px`
    void el.offsetHeight
    el.style.minHeight = ''
    el.classList.add('is-shut')
    window.setTimeout(stop, 440)
  }
  // the page filled up under them: the place is given back at once
  const beat = window.setInterval(() => {
    if (strip || !el.isConnected) return void (el.isConnected || stop())
    const r = el.getBoundingClientRect()
    if (r.top > 60 && r.bottom < innerHeight + 2 && !empty(r, el)) stop()
  }, 900)
  const wide = innerWidth
  const sized = () => { if (innerWidth !== wide) stop() }
  let eye: IntersectionObserver | null = null
  let idle = 0
  function moved(): void {
    clearTimeout(idle)
    idle = window.setTimeout(() => {
      if (!strip || el.classList.contains('is-here') || el.getBoundingClientRect().top < innerHeight + 200) return
      const twin = [el.className, el.style.cssText] as const
      document.body.append(el)
      el.classList.remove('is-strip', 'is-left')
      el.style.cssText = ''
      spot = find()
      if (!spot) { [el.className, el.style.cssText] = twin; put(null); return }
      eye?.disconnect()
      put(spot)
      go()
    }, 450)
  }
  const lang = onLang(stop)
  // calm mode, or the folder wiped the traces: gone at once
  const calm = onCalm(() => isCalm() && stop())
  addEventListener('scpverse:trace', stop)
  out = stop
  addEventListener('scpverse:go', stop)
  addEventListener('resize', sized)
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (!b || leaving || mood === 'out') return
    quiet = 0
    if (b.dataset.v) {
      guest.act(b.dataset.v, host)
      if (!b.isConnected && !leaving) $('.vst-a button, .vst-x').focus({ preventScroll: true })
    } else if (b.matches('.vst-t')) guest.touch!.go(host)
    else {
      tell.sent?.()
      guest.sent ? guest.sent(host) : host.leave()
    }
  })
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('.vst-x').click() })
  const go = () => { size(); removeEventListener('scroll', moved); since = last = now(); el.classList.add('is-here'); guest.seen?.(); tell.met?.(); turn('in'); frame() }
  if (!strip) return go()
  eye = new IntersectionObserver((s) => { if (s.some((i) => i.isIntersecting)) { eye!.disconnect(); if (el.isConnected) go() } }, { threshold: 0.45 })
  eye.observe(el)
  // while they wait down there, a corner may open somewhere above
  addEventListener('scroll', moved, { passive: true })
}
