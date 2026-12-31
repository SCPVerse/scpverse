// What the visitor's own browser remembers: visits, favourites, tastes, results. Nothing leaves it.
const KEY = 'scpverse.mine'

export interface Mine {
  /** id → times opened and last visit (ms) */
  seen: Record<string, { n: number; at: number }>
  fav: string[]
  /** small results a page wants to keep, "914.found" → [...] */
  notes: Record<string, unknown>
}

const empty = (): Mine => ({ seen: {}, fav: [], notes: {} })
export const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
/** Whatever is in there, the pages get the shape they expect; what is not of that shape stays out. */
function tidy(raw: unknown): Mine {
  if (!isMap(raw)) return empty()
  const num = (v: unknown, or: number) => (typeof v === 'number' && Number.isFinite(v) ? v : or)
  const seen: Mine['seen'] = {}
  if (isMap(raw.seen)) for (const [id, s] of Object.entries(raw.seen)) if (isMap(s) && id !== '__proto__') seen[id] = { n: num(s.n, 1), at: num(s.at, 0) }
  return { seen, fav: Array.isArray(raw.fav) ? raw.fav.filter((x): x is string => typeof x === 'string') : [], notes: isMap(raw.notes) ? raw.notes : {} }
}
let raw: string | null = null // the folder as this tab last read or wrote it
const read = (): Mine => {
  try {
    raw = localStorage.getItem(KEY)
    return tidy(JSON.parse(raw ?? '{}'))
  } catch {
    return empty()
  }
}
let mine: Mine = read()
/** Another tab may have written since: whoever is about to read or write starts from what is there now. */
const fresh = () => {
  try {
    if (localStorage.getItem(KEY) !== raw) mine = read()
  } catch {
    // storage blocked: this tab only knows itself
  }
}
/** What lasts until the tab closes. With the site's data blocked, touching sessionStorage throws: here it does not. */
export const tab = {
  get: (k: string): string | null => { try { return sessionStorage.getItem(k) } catch { return null } },
  set: (k: string, v: string): boolean => { try { sessionStorage.setItem(k, v); return true } catch { return false } },
  del: (k: string): void => { try { sessionStorage.removeItem(k) } catch { /* blocked */ } },
}
const listeners = new Set<() => void>()
const save = () => {
  try {
    const next = JSON.stringify(mine)
    localStorage.setItem(KEY, next)
    raw = next
  } catch {
    // storage blocked: it lasts for this visit
  }
  listeners.forEach((fn) => fn())
}

export const getMine = (): Readonly<Mine> => (fresh(), mine)
export const onMine = (fn: () => void): (() => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function markSeen(id: string): void {
  fresh()
  const s = mine.seen[id]
  mine.seen[id] = { n: (s?.n ?? 0) + 1, at: Date.now() }
  save()
}
export const isFav = (id: string): boolean => mine.fav.includes(id)
export function toggleFav(id: string): boolean {
  fresh()
  mine.fav = isFav(id) ? mine.fav.filter((x) => x !== id) : [...mine.fav, id]
  save()
  return isFav(id)
}
/** A page that asks for a list, or for a record, never gets anything else. */
export function getNote<T>(key: string, fallback: T): T {
  const v = mine.notes[key]
  if (Array.isArray(fallback) ? !Array.isArray(v) : isMap(fallback) && !isMap(v)) return fallback
  return (v as T | undefined) ?? fallback
}
export function setNote(key: string, value: unknown): void {
  fresh()
  mine.notes[key] = value
  save()
}
/** Replace everything (importing a saved file). */
export function putMine(m: Mine): void {
  mine = m
  save()
}
export function clearMine(): void {
  mine = empty()
  // which content notices were answered (ui/care-ask.ts, ui/care-less.ts) goes with the folder
  try { localStorage.removeItem('scpverse.care'); localStorage.removeItem('scpverse.less') } catch { /* blocked */ }
  save()
}
