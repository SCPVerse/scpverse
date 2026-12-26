// The red string, the investigation: what the endings share. Wool on a canvas over the scene, a thing that can be held, and small waits.
import type { Stage } from './pvfio-types'
import { lay, paintAll, swing, wool, type Pt, type Wool } from './pvfio-wool'

export interface Rig {
  ropes: Wool[]
  add: (a: () => Pt, b: () => Pt, slack?: number) => Wool
  wake: (ms?: number) => void
  /** The middle of a thing, in the coordinates of the scene. */
  at: (el: Element, fx?: number, fy?: number) => Pt
}
export function rig(g: Stage): Rig {
  const cv = document.createElement('canvas')
  cv.className = 'pf-wool'
  cv.setAttribute('aria-hidden', 'true')
  g.box.append(cv)
  const ctx = cv.getContext('2d')!
  let raf = 0
  let until = 0
  const paint = () => paintAll(ctx, g.box, me.ropes, innerWidth < 700 ? 3.6 : 4.6)
  const frame = () => {
    raf = 0
    let move = 0
    for (const r of me.ropes) if (g.calm) lay(r); else move = Math.max(move, swing(r))
    paint()
    if (g.box.isConnected && (move > 0.14 || performance.now() < until)) raf = requestAnimationFrame(frame)
  }
  const me: Rig = {
    ropes: [],
    add: (a, b, slack = 0.5) => { const w = wool(a, b, slack); me.ropes.push(w); me.wake(); return w },
    wake: (ms = 900) => { until = Math.max(until, performance.now() + ms); raf ||= requestAnimationFrame(frame) },
    at: (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(), b = g.box.getBoundingClientRect(); return { x: r.left + r.width * fx - b.left, y: r.top + r.height * fy - b.top } },
  }
  const again = () => { me.ropes.forEach(lay); me.wake() }
  addEventListener('resize', again)
  g.end(() => { cancelAnimationFrame(raf); removeEventListener('resize', again) })
  return me
}

/** A wait that dies with the scene. In calm mode the pauses that only serve movement are short. */
export function clock(g: Stage): (ms: number) => Promise<void> {
  const ids = new Set<number>()
  g.end(() => ids.forEach(clearTimeout))
  return (ms) => new Promise((ok) => { const id = window.setTimeout(() => { ids.delete(id); ok() }, g.calm ? Math.min(ms, 60) : ms); ids.add(id) })
}

/** Holds a thing one to one with the finger. `tap` is a press that went nowhere; the keyboard arrives by click. */
export function grab(g: Stage, el: HTMLElement, o: { move: (dx: number, dy: number, e: PointerEvent) => void; drop: (e: PointerEvent) => void; can?: () => boolean }): void {
  let went = -1e9
  el.style.touchAction = 'none'
  el.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary || o.can?.() === false) return
    let far = false
    const off = new AbortController()
    const mine = (f: (v: PointerEvent) => void) => (v: PointerEvent) => v.pointerId === e.pointerId && f(v)
    addEventListener('pointermove', mine((v) => {
      const dx = v.clientX - e.clientX, dy = v.clientY - e.clientY
      if (!far && Math.hypot(dx, dy) > 6) { far = true; el.classList.add('is-held') }
      if (far) o.move(dx, dy, v)
    }), { signal: off.signal })
    const up = mine((v) => {
      off.abort()
      el.classList.remove('is-held')
      if (far) { went = performance.now(); o.drop(v) }
    })
    addEventListener('pointerup', up, { signal: off.signal })
    addEventListener('pointercancel', up, { signal: off.signal })
    g.end(() => off.abort())
  })
  // the click that a drag leaves behind is not a tap
  el.addEventListener('click', (e) => { if (performance.now() - went < 80) { e.stopImmediatePropagation(); e.preventDefault() } }, true)
}
/** What had the keyboard is about to leave: the scene itself keeps it until the next thing to do arrives. */
export const hold = (g: Stage, el?: Element | null) => { if (el && !el.contains(document.activeElement)) return; g.box.tabIndex = -1; g.box.focus({ preventScroll: true }) }
export const near = (a: DOMRect, b: DOMRect, by = 0) => a.left < b.right + by && a.right > b.left - by && a.top < b.bottom + by && a.bottom > b.top - by
export const node = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement }
/** Leaves its place and arrives at another, both inside the scene. */
export const fly = (g: Stage, el: Element, k: Keyframe[], ms: number, easing = 'cubic-bezier(0.3, 0.7, 0.3, 1)') => el.animate(k, { duration: g.calm ? 1 : ms, easing, fill: 'both' }).finished.catch(() => undefined)
