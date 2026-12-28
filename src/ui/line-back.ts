// The browser's Back, or a reload, comes back to where the reader was; a link still opens at the top. Each entry of the
// history keeps its own place, in history.state.read. A page to read keeps a height (read-page.ts). A page with a game
// keeps a block of what there is to read under it, because a game that starts again changes the height (scp-page.ts).
import { pageAt } from '../address'

// The calm switch has the router write the page again: one ends and the next starts at the same address, in one go,
// which a reload or the browser's Back never does.
let ended = ''

/** `place` says what to keep; `was` is what this entry had kept for this file. */
export function lineBack<P extends object>(root: HTMLElement, id: string, place: () => P) {
  const read = (history.state as { read?: { id: string } & P } | null)?.read
  const at = pageAt()
  let on = false
  let wait = 0
  const keep = () => {
    clearTimeout(wait)
    wait = 0
    if (on) history.replaceState({ ...history.state, read: { id, ...place() } }, '')
  }
  // a link takes a moment to leave, and writing in the history meanwhile would cancel it
  let quiet = 0
  const onScroll = () => { if (!wait && performance.now() > quiet) wait = window.setTimeout(keep, 300) }
  const onLeave = (e: Event) => {
    if (!(e.target as HTMLElement).closest('a[href]')) return
    keep()
    quiet = performance.now() + 2000
  }
  return {
    was: read?.id === id ? read : undefined,
    /** Asked on mount: the page is only being written again, and the router keeps the height itself. */
    rewritten: () => ended === at,
    start() {
      on = true
      addEventListener('scroll', onScroll, { passive: true })
      root.addEventListener('click', onLeave, true)
    },
    stop() {
      on = false
      clearTimeout(wait)
      removeEventListener('scroll', onScroll)
      ended = at
      queueMicrotask(() => { ended = '' })
    },
  }
}

/** A block of text under the game: its section, the way to it from there, and where it was in the window. */
export interface Spot { sec: string; way: number[]; tag: string; line: number; part: number; top: number }

/** The block at the line being read, found as keepLine (topbar.ts) finds it, but never inside the game, which is the
 *  first thing that shows in main (SCP-999 keeps a hidden one before it). Nothing while the game still has half of the
 *  window: that reader is at the game. */
export function spotAt(root: HTMLElement): Spot | null {
  const main = root.querySelector('main')
  const game = main && [...main.children].find((c) => c.getBoundingClientRect().height > 0)
  if (!main || !game || game.getBoundingClientRect().bottom > innerHeight / 2) return null
  const line = (root.dataset.bar === 'on' ? 60 : 0) + 24
  let el: Element | null = null
  let best = Infinity
  for (const e of main.querySelectorAll('h1, h2, h3, p, li, dt, dd, blockquote, td')) {
    if (game.contains(e)) continue
    const r = e.getBoundingClientRect()
    const far = r.top > line ? r.top - line : 0
    if (r.bottom <= line || r.height < 8 || r.width < 8 || far >= best) continue
    let still = !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
    for (let k: Element | null = e; k && k !== root && !still; k = k.parentElement) still = ['fixed', 'sticky'].includes(getComputedStyle(k).position)
    if (still) continue
    el = e
    best = far
  }
  if (!el) return null
  const way: number[] = []
  let sec = el
  for (; sec.parentElement !== main; sec = sec.parentElement!) way.unshift([...sec.parentElement!.children].indexOf(sec))
  const r = el.getBoundingClientRect()
  return { sec: sec.classList[0] ?? '', way, tag: el.tagName, line, part: Math.max(0, (line - r.top) / r.height), top: r.top }
}

/** The height that puts the block back where it was; nothing when the page no longer has it. */
function heightOf(root: HTMLElement, s: Spot): number | null {
  let e: Element | undefined = [...(root.querySelector('main')?.children ?? [])].find((c) => (c.classList[0] ?? '') === s.sec)
  for (const i of s.way) e = e?.children[i]
  const r = e?.getBoundingClientRect()
  if (e?.tagName !== s.tag || !r?.height) return null
  return Math.max(0, scrollY + r.top - (s.part ? s.line - s.part * r.height : s.top))
}

const HAND = ['wheel', 'touchstart', 'pointerdown', 'keydown']
/** Puts the block back, or the top when there was none or it is gone (the browser may bring back pixels of its own),
 *  and again while the page is still taking its height, until a hand moves. `then` runs once it lets go. Gives back
 *  what gives up, for a page that ends first. */
export function holdSpot(root: HTMLElement, s: Spot | null, then: () => void): () => void {
  let over = false
  const timers: number[] = []
  const end = () => {
    over = true
    timers.forEach(clearTimeout)
    HAND.forEach((k) => removeEventListener(k, free, true))
  }
  const free = () => {
    if (over) return
    end()
    then()
  }
  const go = () => {
    if (!over && root.isConnected) scrollTo({ top: (s && heightOf(root, s)) ?? 0, behavior: 'instant' })
  }
  HAND.forEach((k) => addEventListener(k, free, { capture: true, passive: true }))
  go()
  requestAnimationFrame(() => requestAnimationFrame(go))
  timers.push(...[60, 350, 800, 1500].map((ms) => window.setTimeout(go, ms)), window.setTimeout(free, 1600))
  void document.fonts?.ready.then(go)
  return end
}
