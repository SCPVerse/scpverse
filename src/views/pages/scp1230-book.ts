// SCP-1230: the book itself. A cover, two pages and whatever stands up on them, in real CSS perspective.
import { gsap } from 'gsap'
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { Art } from './scp1230-art'

export interface Piece {
  id: string
  /** Middle of its foot, across the spread (0–1200) and from the back (0) to the front (640). */
  x: number
  z: number
  art: Art
  k?: number
  /** Arrives late, in seconds, and how: up from the page, down on a string, or running in from the side. */
  late?: number
  from?: 'up' | 'drop' | 'left' | 'right'
  /** Height above the page. */
  up?: number
  /** What it is called when it can be touched. */
  hot?: string
  /** Hangs from the top: no fold in the page, no shadow. */
  hang?: boolean
}
export interface Book {
  el: HTMLElement
  open(): void
  shut(quick?: boolean): void
  /** Turns the page and stands a new set of pieces on it. */
  spread(p: Piece[], turn?: boolean): void
  add(p: Piece): HTMLElement
  get(id: string): HTMLElement | null
  /** Swaps the drawing without moving the piece. */
  redraw(id: string, a: Art): void
  drop(id: string): void
  fold(ids?: string[], gap?: number): void
  move(id: string, x: number, z: number, secs?: number, up?: number): void
  tilt(deg: number): void
  /** What is painted on the two pages. */
  ground(svg: string): void
  size(): void
  end(): void
}

const STAND = -76
interface Entry { p: Piece; el: HTMLElement; o: { a: number; dx: number; dy: number } }
export function makeBook(host: HTMLElement, reduced: boolean): Book {
  const slow = reduced ? 0 : 1
  host.innerHTML = `<div class="hb-plane"><div class="hb-page is-l"></div><div class="hb-page is-r"></div><div class="hb-ground"></div><div class="hb-leaf" hidden></div><div class="hb-set"></div><div class="hb-cover"><i></i></div></div>`
  const plane = host.querySelector<HTMLElement>('.hb-plane')!
  const set = host.querySelector<HTMLElement>('.hb-set')!
  const leaf = host.querySelector<HTMLElement>('.hb-leaf')!
  const cover = host.querySelector<HTMLElement>('.hb-cover')!
  const at = new Map<string, Entry>()
  // a phone is narrower than the spread: everything moves a little closer together
  let sq = 1
  const pop = (i: number) => {
    sfx('papel', { vol: 0.35, rate: 0.9 + (i % 4) * 0.12 })
    hush({ f: 1400 + (i % 5) * 260, to: 2600, q: 1.2, dur: 0.1, vol: 0.06 })
    note({ f: [392, 440, 523, 587, 659][i % 5], dur: 0.16, vol: 0.025, type: 'triangle' })
  }
  const paint = (e: Entry | undefined) => {
    if (!e) return
    const { p, o } = e
    e.el.style.transform = `translate3d(${600 + (p.x - 600) * sq - (p.art.w * (p.k ?? 1)) / 2 + o.dx}px, ${p.z - p.art.h * (p.k ?? 1)}px, 0) rotateX(${o.a}deg) translateY(${-(p.up ?? 0) + o.dy}px)`
  }
  const build = (p: Piece, i: number, wait = 0) => {
    const k = p.k ?? 1
    const el = document.createElement(p.hot ? 'button' : 'div')
    el.className = `hb-p${p.hot ? ' is-hot' : ''}${p.hang ? ' is-hang' : ''}`
    el.dataset.id = p.id
    if (p.hot) (el as HTMLButtonElement).type = 'button', el.setAttribute('aria-label', p.hot)
    el.style.cssText = `width:${p.art.w * k}px;height:${p.art.h * k}px`
    el.innerHTML = p.art.s
    set.append(el)
    const o = { a: STAND, dx: 0, dy: 0 }
    const me: Entry = { p, el, o }
    at.set(p.id, me)
    const from = p.from ?? 'up'
    const d = wait + (p.late ?? 0) + i * 0.09
    if (!reduced) {
      if (from === 'up') o.a = 0
      if (from === 'drop') o.dy = -900
      if (from === 'left') o.dx = -1300
      if (from === 'right') o.dx = 1300
      el.style.visibility = 'hidden'
      gsap.to(o, { a: STAND, dx: 0, dy: 0, delay: d, duration: from === 'up' ? 0.75 : from === 'drop' ? 1.1 : 1.3, ease: from === 'up' ? 'back.out(1.7)' : from === 'drop' ? 'bounce.out' : 'back.out(1.1)', onStart: () => { el.style.visibility = ''; pop(i) }, onUpdate: () => paint(me) })
    }
    paint(me)
    return el
  }
  const clear = () => {
    at.forEach((e) => gsap.killTweensOf([e.o, e.p, e.el, ...e.el.querySelectorAll('*')]))
    at.clear()
    set.replaceChildren()
  }
  const b: Book = {
    el: host,
    open() {
      sfx('livro')
      hush({ f: 500, to: 900, q: 0.7, dur: 0.6, vol: 0.12, attack: 0.2 })
      host.classList.add('is-open')
    },
    shut(quick) {
      clear()
      host.classList.remove('is-open')
      if (!quick) sfx('livro'), hush({ f: 260, to: 120, q: 0.8, dur: 0.25, vol: 0.35, at: 0.75 * slow })
    },
    spread(p, turn = true) {
      // what is nearer the reader is built last, so that it is also read last and touched first
      const go = (wait = 0) => [...p].sort((m, n) => m.z - n.z).forEach((q, i) => build(q, i, wait))
      if (reduced || !turn) return clear(), void go()
      const old = [...at.values()]
      at.clear()
      old.forEach((e) => {
        gsap.killTweensOf([e.p, e.el, ...e.el.querySelectorAll('*')])
        e.el.style.pointerEvents = 'none'
        gsap.to(e.o, { a: 0, dx: 0, dy: e.p.hang ? -900 : 0, duration: 0.32, ease: 'power2.in', overwrite: true, onUpdate: () => paint(e), onComplete: () => e.el.remove() })
      })
      leaf.hidden = false
      sfx('papel-grande', { vol: 0.5 })
      hush({ f: 900, to: 2400, q: 0.7, dur: 0.55, vol: 0.1, attack: 0.25, at: 0.25 })
      gsap.fromTo(leaf, { rotationY: 0 }, { rotationY: -180, duration: 0.8, delay: 0.24, ease: 'power1.inOut', onComplete: () => (leaf.hidden = true) })
      go(0.62)
    },
    add: (p) => build(p, 0),
    get: (id) => at.get(id)?.el ?? null,
    redraw(id, a) {
      const e = at.get(id)
      if (e) e.el.innerHTML = a.s
    },
    drop(id) {
      const e = at.get(id)
      if (!e) return
      const off = () => { e.el.remove(); if (at.get(id) === e) at.delete(id) }
      if (reduced) return off()
      gsap.to(e.o, { a: 0, duration: 0.35, ease: 'power2.in', overwrite: true, onUpdate: () => paint(e), onComplete: off })
    },
    fold(ids = [...at.keys()], gap = 0.25) {
      ids.forEach((id, i) => {
        const e = at.get(id)
        if (!e) return
        gsap.to(e.o, { a: 0, dy: e.p.hang ? -900 : 0, delay: i * gap * slow, duration: 0.4 * slow, ease: 'power2.in', onStart: () => pop(i), onUpdate: () => paint(e), onComplete: () => { paint(e); e.el.style.visibility = 'hidden' } })
      })
    },
    move(id, x, z, secs = 1, up) {
      const e = at.get(id)
      if (!e) return
      e.p.up ??= 0
      gsap.to(e.p, { x, z, ...(up === undefined ? {} : { up }), duration: secs * slow, ease: 'power1.inOut', onUpdate: () => paint(e), onComplete: () => paint(e) })
      // paper people walk by rocking
      if (slow && secs > 0.7) gsap.fromTo(e.el.firstElementChild, { rotation: -4 }, { rotation: 4, transformOrigin: '50% 100%', duration: 0.16, yoyo: true, repeat: Math.round(secs / 0.16) | 1, onComplete: () => gsap.set(e.el.firstElementChild, { rotation: 0 }) })
    },
    tilt: (deg) => plane.style.setProperty('--tilt', `${deg}deg`),
    size() {
      const w = host.clientWidth
      const h = host.clientHeight
      // on a phone the sides of the spread run off the screen; what matters is in the middle
      const slim = w < 700
      sq = slim ? 0.8 : 1
      host.style.setProperty('--k', Math.min(w / (slim ? 690 : 1330), h / 640).toFixed(4))
      host.style.setProperty('--sq', String(sq))
      at.forEach(paint)
    },
    ground: (s) => void (host.querySelector('.hb-ground')!.innerHTML = s),
    end() {
      clear()
      gsap.killTweensOf([plane, leaf, cover])
    },
  }
  b.size()
  return b
}
