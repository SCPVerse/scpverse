// U10: where the visitor came from, so "back" goes back. Lives in this tab only.
import { getLang } from '../i18n'
import { placeName } from '../data/rooms'

const KEY = 'scpverse.trail'
let trail: string[] = (() => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as string[]
  } catch {
    return []
  }
})()

let last = ''
/** The page shown before this one, in this tab, whichever way the visitor came. */
export const cameFrom = () => last

/** Called by the router on every page shown. Going back shortens the trail instead of growing it. */
export function visited(path: string): void {
  last = trail[trail.length - 1] ?? ''
  if (trail[trail.length - 1] === path) return
  if (trail[trail.length - 2] === path) trail.pop()
  else trail.push(path)
  trail = trail.slice(-12)
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trail))
  } catch {
    // no storage: "back" goes to the monitor
  }
}

/** The page before this one, with its name; the monitor when there is none. */
export function backTo(here: string): { href: string; label: string } | null {
  const i = trail.lastIndexOf(here)
  const prev = i >= 0 ? trail[i - 1] : trail[trail.length - 1]
  if (!prev || prev === '/' || prev === here) return null
  const name = placeName(prev, getLang())
  return name ? { href: prev, label: `${getLang() === 'en' ? 'Back to' : 'Voltar para'} ${name}` } : null
}
