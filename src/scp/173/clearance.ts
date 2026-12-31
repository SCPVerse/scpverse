// Item 27: level-2 bars in the file open only for someone who survived the cell.
// Surviving = a whole shift (see modes.ts) before the statue reaches you.
// a: locked until then · b: every bar open from the start
import { variant } from '../../variants'

export const LOCK = variant('lock', ['a', 'b'] as const, 'a')
const KEY = 'scpverse.173.clearance'
const EVENT = 'scp173:clearance'

export function hasClearance(): boolean {
  if (LOCK === 'b') return true
  if (new URLSearchParams(location.search).get('clearance') === '1') return true
  try {
    return localStorage.getItem(KEY) === '2'
  } catch {
    return false
  }
}

export function grantClearance(): void {
  try {
    localStorage.setItem(KEY, '2')
  } catch {
    // storage blocked: the bars open for this visit only
  }
  document.dispatchEvent(new CustomEvent(EVENT))
}

export function onClearance(fn: () => void): () => void {
  document.addEventListener(EVENT, fn)
  return () => document.removeEventListener(EVENT, fn)
}
