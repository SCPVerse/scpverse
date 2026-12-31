// Who turns up on another page, and when. Three a day at most, half an hour or more between them, a different one each time,
// and none in calm mode. "Not now" means not today. The errands are in src/views/walk/visitors.ts and the frame in ui/visitor.ts.
import { getNote, setNote } from '../store'
import { isCalm } from '../ui/calm'
import { dayKey } from './cases-day'
import { loose, rusting, straying, strolling, wandering } from './traces'

export type Who = '920' | '529' | '871' | '106'
interface Log { day: string; who: Who[]; at: number; last: Who | ''; off: boolean }
const MOST = 3
const GAP = 30 * 60_000
/** The rooms somebody may walk into. A new page stays out until it is written here: SCP files and tapes are pages of their own,
    and a wrong address, a game, a form or a legal text is no place for a visit. */
const ROOMS = /^\/(archive|night|depot|cameras|files|mine|tapes|board|years|rooms|site\/43|owners|seized|second|timeline|credits|coverage|(trails|compare|mtf|factions)(\/[^/?]+)?)\/?(\?.*)?$/

const log = (): Log => {
  const l = getNote<Partial<Log>>('trace.visits', {})
  const day = dayKey(new Date())
  const same = l.day === day
  return { day, who: same && Array.isArray(l.who) ? l.who : [], at: typeof l.at === 'number' ? l.at : 0, last: l.last ?? '', off: same && !!l.off }
}
/** Nobody comes while something else has the visitor's attention. */
const free = () => !document.hidden && !document.querySelector('[data-trace], .gate:not([hidden]), dialog[open], .mn-p:not([hidden])') && !document.activeElement?.matches('input, textarea, select')

let pages = 0
let along = ''
/** Mr. Lost took the visitor to this page: he is on his way in, and nobody else is. */
export const goingAlong = (page: string) => { along = page }
/** Called on each new page. Somebody, now and then, once the visitor has walked around a little. */
export function caller(page: string): Who | null {
  const with920 = page === along
  along = ''
  if (with920) return null
  if (++pages < 3 || isCalm() || loose() || !ROOMS.test(page) || !free()) return null
  const l = log()
  const wait = Date.now() - l.at
  if (l.off || l.who.length >= MOST || (wait >= 0 && wait < GAP) || Math.random() > 0.4) return null
  if (rusting()) return l.who.includes('106') ? null : '106'
  // whoever the visitor has just been with goes first
  const met = ([[straying(), '871'], [wandering(), '920'], [strolling(), '529']] as [boolean, Who][]).filter(([on]) => on).map(([, k]) => k)
  const left = (list: Who[]) => list.filter((k) => !l.who.includes(k))
  const near = left(met)
  const all = left(['920', '529', '871'])
  const other = all.filter((k) => k !== l.last)
  const from = near.length ? near : other.length ? other : all
  return from[Math.floor(Math.random() * from.length)] ?? null
}
/** Counted only when the visitor could see them: on a phone they may wait at the end of a page nobody scrolls. */
export function came(who: Who): void {
  const l = log()
  // the next day's cake is one cake: it was seen
  if (who === '871' && straying()) setNote('871.stray', true)
  setNote('trace.visits', { ...l, who: [...l.who, who], at: Date.now(), last: who })
}
export const notToday = () => setNote('trace.visits', { ...log(), off: true })
