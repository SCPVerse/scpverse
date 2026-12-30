// L1: the light switch. Three positions: on, off, and "automatic", which does what the device does.
// Kept in this browser, like calm mode, and never sent to the account. ?light=light|dark holds it for a visit.
// The mark goes on <html data-light="light|dark">. A page that has two lights writes its dark colours under
// html[data-light='dark'] .root, and the pages to read do it under html[data-light='dark'] .rd-NNN; the games have a light of their own.
export type Pick = 'light' | 'dark' | 'auto'
export type Light = 'light' | 'dark'
const KEY = 'scpverse.light'
const device = matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<(l: Light) => void>()
const ok = (v: unknown): v is Pick => v === 'light' || v === 'dark' || v === 'auto'

let pick: Pick = (() => {
  const q = new URLSearchParams(location.search).get('light')
  if (ok(q)) return q
  try {
    const v = localStorage.getItem(KEY)
    return ok(v) ? v : 'auto'
  } catch {
    return 'auto'
  }
})()
const now = (): Light => (pick === 'auto' ? (device.matches ? 'dark' : 'light') : pick)
let shown = now()
const mark = () => {
  document.documentElement.dataset.light = shown
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', shown === 'dark' ? '#0b0a08' : '#f8d3a5')
}
mark()
const change = () => {
  const next = now()
  if (next !== shown) {
    shown = next
    mark()
  }
  listeners.forEach((f) => f(shown))
}
device.addEventListener('change', change)

export const lightPick = (): Pick => pick
export const lightNow = (): Light => shown
export function setLight(next: Pick): void {
  if (next === pick) return
  pick = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // storage blocked: it lasts for this visit
  }
  change()
}
export function onLight(fn: (l: Light) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
