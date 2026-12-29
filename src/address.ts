// Where the visitor is, as a plain address: /scp/173. Moving never reloads the site; every move, also the browser's
// own back and forward, is told with one event, 'scpverse:go'.

/** The address as it is, with no slash at the end. The door is '/'. */
export const routeAt = (): string => location.pathname.replace(/\/+$/, '') || '/'
/** The page the visitor is at. /play/002 is the game behind the page /scp/002, and for whoever asks they are the same place. */
export const pageAt = (): string => routeAt().replace(/^\/play\//, '/scp/')
/** Inside the game, and not at the page that opens it (src/ui/front.ts). */
export const playing = (): boolean => routeAt().startsWith('/play/')

const told = () => window.dispatchEvent(new Event('scpverse:go'))

/** The tests keep what comes after "?" from page to page; for everybody else the address stays clean. */
export const addressOf = (to: string): string => (import.meta.env.DEV && !to.includes('?') ? to.replace(/(?=#)|$/, location.search) : to)

/** Goes to a page of this site. `instead` takes the place of the page before in the way back. */
export function goPage(to: string, instead = false): void {
  if (!instead && to === routeAt()) return
  history[instead ? 'replaceState' : 'pushState'](null, '', addressOf(to))
  queueMicrotask(told)
}

let was = routeAt()
window.addEventListener('scpverse:go', () => (was = routeAt()))
// a jump inside the page (#main) is not a move
window.addEventListener('popstate', () => routeAt() !== was && told())

// While developing, the tests and the notes of before write #/scp/173: they still arrive. The published site has no old addresses.
if (import.meta.env.DEV) {
  const old = () => { if (location.hash.startsWith('#/')) goPage(location.hash.slice(1), true) }
  old()
  window.addEventListener('hashchange', old)
}
