// Where the visitor is, as a plain address: /scp/173. Moving never reloads the site; every move, also the browser's
// own back and forward, is told with one event, 'scpverse:go'.
// B2: the plain address is the one in English; the same page in Portuguese has /pt in front (/pt/scp/173). Only this file knows it:
// for the rest of the site both are /scp/173. A new language is one more line in DOORS (src/i18n/doors.ts).
import { DOORS, doorOf } from './i18n/doors'
import { getLang, onLang } from './i18n'

/** The address as it is, with no language in front and no slash at the end. The door is '/'. */
export const routeAt = (): string => doorOf(location.pathname).path.replace(/\/+$/, '') || '/'
/** While developing, whoever writes ?lang= has already said the language, and the address stays plain. */
const said = () => import.meta.env.DEV && new URLSearchParams(location.search).has('lang')
/** The address of a page in the language on screen, the one to show and to pass on. */
export const inLang = (to: string): string => (DOORS[getLang()] && !said() ? `/${DOORS[getLang()]}${to}` : to)
/** The page the visitor is at. /play/002 is the game behind the page /scp/002, and for whoever asks they are the same place. */
export const pageAt = (): string => routeAt().replace(/^\/play\//, '/scp/')
/** Inside the game, and not at the page that opens it (src/ui/front.ts). */
export const playing = (): boolean => routeAt().startsWith('/play/')

const told = () => window.dispatchEvent(new Event('scpverse:go'))

/** The tests keep what comes after "?" from page to page; for everybody else the address stays clean. */
export const addressOf = (to: string): string => inLang(import.meta.env.DEV && !to.includes('?') ? to.replace(/(?=#)|$/, location.search) : to)

/** Goes to a page of this site. `instead` takes the place of the page before in the way back. */
export function goPage(to: string, instead = false): void {
  if (!instead && to === routeAt()) return
  history[instead ? 'replaceState' : 'pushState'](null, '', addressOf(to))
  queueMicrotask(told)
}

let was = routeAt()
window.addEventListener('scpverse:go', () => (was = routeAt()))
// a jump inside the page (#main) is not a move
window.addEventListener('popstate', () => { sayLang(); if (routeAt() !== was) told() })

/** The address says the language on screen: when the visitor arrives, when they change it, and when they go back to a page of before. */
function sayLang(): void {
  const { path } = doorOf(location.pathname), to = inLang(path)
  if (to !== location.pathname) history.replaceState(history.state, '', to + location.search + location.hash)
}
sayLang()
onLang(sayLang)

// While developing, the tests and the notes of before write #/scp/173: they still arrive. The published site has no old addresses.
if (import.meta.env.DEV) {
  const old = () => { if (location.hash.startsWith('#/')) goPage(location.hash.slice(1), true) }
  old()
  window.addEventListener('hashchange', old)
}
