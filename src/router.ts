// Router: / monitor, /scp/173, /credits.
import { routeAt } from './address'
import { tab } from './store'
import { visited } from './ui/history'
import { setHere } from './ui/here'
import { setScene } from './audio/sound'
import { leavePage } from './audio/samples'
import { dawn } from './ui/dawn'
import { brokenView } from './ui/broken'
import { letters } from './ui/letters'
export interface View {
  el: HTMLElement
  title: () => string
  /** One plain sentence about the page, for a search result. The rooms have theirs in src/data/rooms.ts. */
  line?: () => string
  mount(): void
  unmount(): void
}

/** A route ending in /* gets the rest of the path. */
type Factory = (param: string) => View | Promise<View>

export function createRouter(outlet: HTMLElement, routes: Record<string, Factory>, home: string, lost: Factory, onLeave: (path: string, y: number) => void = () => {}, /** Something that stands in front of an address, for now. */ before: (path: string) => Factory | undefined = () => undefined) {
  let current: View | null = null
  let currentPath = ''

  const path = () => {
    return routeAt()
  }

  const render = (y = 0) => {
    const p = path()
    if (p === currentPath) return
    const first = current === null
    const cut = p.lastIndexOf('/')
    const wild = routes[p] ? undefined : routes[`${p.slice(0, cut)}/*`]
    const factory = before(p) ?? routes[p] ?? wild ?? (p === '/' ? routes[home] : lost)
    if (currentPath) onLeave(currentPath, window.scrollY)
    currentPath = p
    visited(p)
    setHere()
    const show = (view: View) => {
      // the visitor may have moved on while a page was still loading
      if (currentPath !== p || current === view) return
      current?.unmount()
      // the sound of the last page stays there: a page with its own asks for it in mount()
      setScene(null)
      leavePage()
      outlet.replaceChildren()
      current = view
      outlet.append(view.el)
      document.title = view.title()
      window.scrollTo(0, y)
      view.mount()
      dawn(view.el, first)
      window.dispatchEvent(new Event('scpverse:page'))
      // "go on reading" asks for a height; wait for the page to have one
      const want = Number(tab.get('scpverse.y') ?? 0) || y
      tab.del('scpverse.y')
      if (want) window.setTimeout(() => currentPath === p && window.scrollTo(0, want), 350)
      // A route change removes the focused control; move focus to the new page's main.
      if (!first) document.getElementById('main')?.focus({ preventScroll: true })
    }
    let arg = p.slice(cut + 1)
    try { arg = decodeURIComponent(arg) } catch { /* a loose % in the address: as it came */ }
    // A page that does not load gets one more try (the site may have a new version); then we say so.
    const again = `scpverse.again.${p}`
    const failed = () => {
      if (currentPath !== p) return
      // with nowhere to write the try down, reloading would never end
      if (tab.get(again) || !tab.set(again, '1')) {
        tab.del(again)
        return show(brokenView())
      }
      location.reload()
    }
    const made = factory(arg)
    if (made instanceof Promise) void Promise.all([made, letters(p.replace(/^\/play\//, '/scp/'))]).then(([v]) => { tab.del(again); show(v) }, failed)
    else show(made)
  }

  window.addEventListener('scpverse:go', () => render())

  window.addEventListener('pagehide', () => onLeave(currentPath, window.scrollY))

  return {
    start: () => render(),
    /** Build the current page again, keeping the scroll (calm mode changes how pages move). */
    remount: () => {
      const y = window.scrollY
      currentPath = ''
      render(y)
    },
    refreshTitle: () => {
      if (current) document.title = current.title()
    },
    /** What the page on screen says about itself. */
    line: () => current?.line?.(),
  }
}
