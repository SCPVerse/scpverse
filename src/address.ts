// Where the visitor is, as a plain address: /scp/173. Moving never reloads the site; every move, also the browser's
// own back and forward, is told with one event, 'scpverse:go'.

/** The page in the address, with no slash at the end. The door is '/'. */
export const pageAt = (): string => location.pathname.replace(/\/+$/, '') || '/'

const told = () => window.dispatchEvent(new Event('scpverse:go'))

/** The tests keep what comes after "?" from page to page; for everybody else the address stays clean. */
export const addressOf = (to: string): string => (import.meta.env.DEV && !to.includes('?') ? to + location.search : to)

/** Goes to a page of this site. `instead` takes the place of the page before in the way back. */
export function goPage(to: string, instead = false): void {
  if (!instead && to === pageAt()) return
  history[instead ? 'replaceState' : 'pushState'](null, '', addressOf(to))
  queueMicrotask(told)
}

let was = pageAt()
window.addEventListener('scpverse:go', () => (was = pageAt()))
// a jump inside the page (#main) is not a move
window.addEventListener('popstate', () => pageAt() !== was && told())

// While developing, the tests and the notes of before write #/scp/173: they still arrive. The published site has no old addresses.
if (import.meta.env.DEV) {
  const old = () => { if (location.hash.startsWith('#/')) goPage(location.hash.slice(1), true) }
  old()
  window.addEventListener('hashchange', old)
}
