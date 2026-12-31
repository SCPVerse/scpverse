// The one gesture of the table: press, move or keep pressed, let go. Mouse, finger, pen, Space and Enter all come
// through here, and whatever happens (a call, a menu, another tab) the hand is always let go exactly once.
export type By = 'hand' | 'key'
export interface Grab {
  /** Same event, before anything else: the thing must answer here. */
  on(by: By, x: number, y: number): void
  to?(x: number, y: number): void
  /** `lost`: the hold was taken away (another window, a system gesture), not let go. */
  off(by: By, lost: boolean): void
  /** Screen readers click without pressing. */
  click?(): void
}
export interface Bound { press(): void; release(): void; off(): void }

export function bindGrab(el: HTMLElement, g: Grab): Bound {
  let by: By | null = null
  let id = -1
  let quiet = 0
  const start = (b: By, x: number, y: number) => {
    if (by) return
    by = b
    el.classList.add('is-held')
    g.on(b, x, y)
  }
  const stop = (lost: boolean) => {
    if (!by) return
    const b = by
    by = null
    const p = id
    id = -1
    quiet = performance.now()
    el.classList.remove('is-held')
    if (p >= 0 && el.hasPointerCapture?.(p)) try { el.releasePointerCapture(p) } catch { /* already gone */ }
    g.off(b, lost)
  }
  const down = (e: PointerEvent) => {
    if (by || (e.pointerType === 'mouse' && e.button !== 0)) return
    // keeps the browser from selecting, dragging or scrolling with this finger
    e.preventDefault()
    id = e.pointerId
    try { el.setPointerCapture(id) } catch { /* a made-up pointer in a test */ }
    el.focus({ preventScroll: true })
    start('hand', e.clientX, e.clientY)
  }
  const move = (e: PointerEvent) => { if (by === 'hand' && e.pointerId === id) g.to?.(e.clientX, e.clientY) }
  const up = (e: PointerEvent) => { if (by === 'hand' && e.pointerId === id) stop(e.type === 'pointercancel') }
  const isKey = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter'
  const kd = (e: KeyboardEvent) => {
    if (!isKey(e)) return
    e.preventDefault()
    if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) start('key', 0, 0)
  }
  // a key let go anywhere counts: the focus may have moved while it was down
  const ku = (e: KeyboardEvent) => { if (isKey(e) && by === 'key') { e.preventDefault(); stop(false) } }
  const away = () => stop(true)
  const hid = () => document.hidden && stop(true)
  const no = (e: Event) => e.preventDefault()
  const click = (e: MouseEvent) => {
    e.preventDefault()
    if (e.detail === 0 && !by && performance.now() - quiet > 120) g.click?.()
  }
  el.addEventListener('pointerdown', down)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
  el.addEventListener('lostpointercapture', up)
  el.addEventListener('keydown', kd)
  el.addEventListener('contextmenu', no)
  // a long press on a phone opens a menu unless the touch itself is refused
  el.addEventListener('touchstart', no, { passive: false })
  el.addEventListener('dragstart', no)
  el.addEventListener('click', click)
  window.addEventListener('keyup', ku)
  window.addEventListener('blur', away)
  document.addEventListener('visibilitychange', hid)
  return {
    press: () => start('key', 0, 0),
    release: () => by === 'key' && stop(false),
    off() {
      stop(true)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('blur', away)
      document.removeEventListener('visibilitychange', hid)
    },
  }
}
