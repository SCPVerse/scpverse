// Item 9: calm mode. For people who want the site without flashes, shakes, sirens or a racing pulse.
// It does everything the system "reduce motion" setting does, and on top of that:
// no flashing borders or flicker, no siren or heartbeat, quieter sound, no boot sequence.
// Kept in the browser; ?calm=1 turns it on for a visit.
const KEY = 'scpverse.calm'
const listeners = new Set<(on: boolean) => void>()

let calm = (() => {
  if (new URLSearchParams(location.search).get('calm') === '1') return true
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
})()
document.documentElement.classList.toggle('calm', calm)

export function isCalm(): boolean {
  return calm
}

/** The system setting or calm mode. Use this wherever motion is decided. */
export function reducedMotion(): boolean {
  return calm || matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function setCalm(on: boolean): void {
  if (on === calm) return
  calm = on
  try {
    localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    // storage blocked: calm lasts for this visit
  }
  document.documentElement.classList.toggle('calm', on)
  listeners.forEach((fn) => fn(on))
}

export function onCalm(fn: (on: boolean) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
