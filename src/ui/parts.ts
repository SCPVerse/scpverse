// A long page to read, in parts: one on the screen at a time. This piece looks after what is not seen; the drawing is the page's.
//
//   body():   <section data-part="1"> <h2 data-part-h tabindex="-1">…</h2> … </section>   one for each part, sisters or not
//             <button data-to-part="2">…</button> or <a data-to-part="2">…</a>                       anything that opens a part, anywhere
//   mount():  const p = parts({ root, id: def.id, count: 5, onEnd, shown, before })
//
// - The parts that are not open are out of the screen and out of the screen reader. root.dataset.open says which one is.
// - ?parte=3 is the address of a part. A plain link always opens the first. Back and forward go from part to part, each at its height.
// - Written again (language, calm mode, reload), the page opens the part that was open, and the mold puts the height back.
// - Opened by hand, the title of the part takes the focus and the screen goes to the start of the part.
// - The passage from part to part is seen where the person is looking: the new screen opens over the old one in a circle that
//   starts at what was touched (parts.css). Calm mode, reduced motion and a browser without view transitions change at once.
// - partSaved(id) is the last part this visitor opened, also on another day: the page may offer to go on from there.
// - A canvas in a closed part measures nothing: paint in shown(). An <a data-to-part> gets its href here.
// - Whatever read-page.ts wants always in sight (classes, credit, left, next) stays outside the parts, and must not tell the end.
import './parts.css'
import { pageAt } from '../address'
import { getNote, setNote } from '../store'
import { reducedMotion } from './calm'

export interface PartsDef {
  root: HTMLElement
  id: string
  count: number
  onEnd(fn: () => void): void
  /** A part is on the screen. start: the page was just written; hand: somebody asked for it; back: the browser's Back or Forward. */
  shown?(n: number, by: 'start' | 'hand' | 'back'): void
  /** Before a part opens by hand: the gesture of the page. The part waits for it. Give nothing back when there is no movement. */
  before?(n: number, by: HTMLElement): Promise<unknown> | void
}

const key = (id: string) => `parts.${id}`
export const partSaved = (id: string): number => getNote<number>(key(id), 0)

function asked(count: number): number {
  const n = Number(new URLSearchParams(location.search).get('parte'))
  return Number.isInteger(n) && n >= 1 && n <= count ? n : 0
}
function hrefOf(n: number): string {
  const q = new URLSearchParams(location.search)
  if (n > 1) q.set('parte', String(n))
  else q.delete('parte')
  return location.pathname + (q.size ? `?${q}` : '')
}

export function parts({ root, id, count, onEnd, shown, before }: PartsDef): { now(): number; open(n: number): void } {
  const here = pageAt()
  let now = 0
  // a gesture that is still going on when something else happens has nothing left to open
  let turn = 0
  let busy = false
  let wait = 0

  const show = (n: number, by: 'start' | 'hand' | 'back') => {
    now = n
    root.dataset.open = String(n)
    root.querySelectorAll<HTMLElement>('[data-part]').forEach((s) => { s.hidden = Number(s.dataset.part) !== n })
    root.querySelectorAll<HTMLElement>('[data-to-part]').forEach((b) => {
      const to = Number(b.dataset.toPart)
      if (b instanceof HTMLAnchorElement) b.setAttribute('href', hrefOf(to))
      if (to === n) b.setAttribute('aria-current', 'true')
      else b.removeAttribute('aria-current')
    })
    if ((by !== 'start' || asked(count)) && partSaved(id) !== n) setNote(key(id), n)
    shown?.(n, by)
  }
  const title = () => root.querySelector<HTMLElement>(`[data-part="${now}"] [data-part-h]`)
  // the entry of the history keeps its height the way line-back.ts reads it
  const place = () => history.replaceState({ ...history.state, read: { id, y: Math.round(scrollY) } }, '')

  // calm mode gives every change of style a transition of almost nothing: the heights of the new part are only true a frame later
  const settle = (go: () => void) => {
    const mine = turn
    go()
    place()
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (mine !== turn || !root.isConnected) return
      go()
      place()
    }))
  }

  // The browser keeps a picture of the screen as it is, `swap` changes the page, and parts.css opens the new over the picture
  // from the middle of `from`, far enough to reach the farthest corner.
  let passing: ViewTransition | null = null
  const pass = (from: HTMLElement, swap: () => void) => {
    const html = document.documentElement, r = from.getBoundingClientRect()
    const x = r.left + r.width / 2, y = r.top + r.height / 2
    html.style.setProperty('--parts-x', `${x}px`)
    html.style.setProperty('--parts-y', `${y}px`)
    html.style.setProperty('--parts-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
    html.classList.add('parts-pass')
    const t = (passing = document.startViewTransition(swap))
    // a transition the browser gives up on (window out of sight) still swaps
    t.ready.catch(() => {})
    void t.finished.finally(() => { if (passing === t) html.classList.remove('parts-pass') })
  }

  const open = (n: number, from?: HTMLElement) => {
    const mine = ++turn
    busy = false
    const swap = () => {
      // Back, another part or another page may have come before the browser took its picture
      if (mine !== turn || !root.isConnected) return
      if (n !== now) {
        place()
        history.pushState(null, '', hrefOf(n))
        show(n, 'hand')
      }
      title()?.focus({ preventScroll: true })
      settle(() => root.querySelector(`[data-part="${n}"]`)?.scrollIntoView({ block: 'start', behavior: 'instant' }))
      // line-back.ts writes nothing for two seconds after a link: what was read meanwhile is written then
      clearTimeout(wait)
      wait = window.setTimeout(() => { if (root.isConnected) place() }, 2100)
    }
    if (from && n !== now && !reducedMotion() && 'startViewTransition' in document) pass(from, swap)
    else swap()
  }
  const onClick = (e: MouseEvent) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-to-part]')
    if (!b || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (busy) return
    const n = Number(b.dataset.toPart)
    const wait = n === now ? undefined : before?.(n, b)
    if (!wait) return open(n, b)
    busy = true
    const mine = ++turn
    void wait.then(() => { if (mine === turn) open(n, b) })
  }
  const onPop = () => {
    const n = asked(count) || 1
    if (pageAt() !== here || !root.isConnected || n === now) return
    turn++
    busy = false
    clearTimeout(wait)
    const y = (history.state as { read?: { y?: number } } | null)?.read?.y ?? 0
    show(n, 'back')
    title()?.focus({ preventScroll: true })
    settle(() => scrollTo({ top: y, behavior: 'instant' }))
  }
  root.classList.add('has-parts')
  root.addEventListener('click', onClick)
  addEventListener('popstate', onPop)
  onEnd(() => {
    turn++
    clearTimeout(wait)
    passing?.skipTransition()
    root.removeEventListener('click', onClick)
    removeEventListener('popstate', onPop)
  })
  show(asked(count) || 1, 'start')
  return { now: () => now, open }
}
