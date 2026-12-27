// What the archive remembers, in a place of its own in the browser, and how it knows that a folder was read to the end.
import { best } from '../../ui/game'
import { getNote } from '../../store'
import { IDS, type Extra, type Id } from './pvarquivo-room'

const KEY = 'scpverse.arquivo'
export type End = 'name' | 'guide' | 'slip'
export interface S {
  v: 1
  /** Folders back in their drawers, in the order the visitor chose. */
  placed: Id[]
  /** Calls and scenes already lived: c0, m.<id>, n1, n2, tape, c3, five, form. */
  did: string[]
  night: 1 | 2
  /** The folder that was taken along to be read. */
  out: Id | Extra | ''
  /** Every way this story has been closed. */
  ends: End[]
  /** The last one, while the room still wears it. */
  end: End | ''
}
let raw: string | null = null // the archive as this tab last read or wrote it
const fresh = (): S => ({ v: 1, placed: [], did: [], night: 1, out: '', ends: [], end: '' })
export function load(): S {
  try {
    raw = localStorage.getItem(KEY)
    const s = JSON.parse(raw ?? 'null') as Partial<S> | null
    if (!s || s.v !== 1) return fresh()
    const f = { ...fresh(), ...s }
    f.placed = [...new Set((Array.isArray(f.placed) ? f.placed : []).filter((x) => IDS.includes(x)))]
    if (!Array.isArray(f.did)) f.did = []
    if (!Array.isArray(f.ends)) f.ends = []
    return f
  } catch {
    return fresh()
  }
}
export function save(s: S): void {
  try {
    // another tab may have closed the story since: an end that was reached there is never written over
    const now = localStorage.getItem(KEY)
    if (now && now !== raw) {
      const ends = (JSON.parse(now) as Partial<S> | null)?.ends
      if (Array.isArray(ends)) s.ends = [...new Set([...ends, ...s.ends])]
    }
    raw = JSON.stringify(s)
    localStorage.setItem(KEY, raw)
  } catch {
    // storage blocked: the night lasts while the page is open
  }
}
export const wipe = () => {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing was kept
  }
}

const list = (k: string) => {
  const v = getNote<unknown>(k, [])
  return Array.isArray(v) ? (v as string[]) : []
}
/** Read from the first page to the last. Each chapter keeps this its own way, and nothing here writes to them. */
export function read(id: Id): boolean {
  if (id === '096') return best('scp-096') !== null
  if (id === '049') return list('pv049.ends').some((e) => e !== 'early') || best('scp-049') !== null
  if (id === '093') return (getNote<{ seen?: string[] }>('093.kept', {}).seen ?? []).includes('red') || (best('scp-093') ?? 0) >= 4
  if (id === '5000') return best('scp-5000') !== null || !!getNote('5000.why', '')
  // the shop: an end that was written down, three nights, or a way out, after which the save goes back to the first day
  const s = getNote<{ cp?: string } | null>('pv3008.save', null)
  return list('pv3008.ends').some((e) => e !== 'staff') || (best('scp-3008') ?? 0) >= 3 || best('scp-3008', 'saved') !== null || (getNote<number>('pv3008.nights', 0) >= 2 && s?.cp === 'd1')
}
/** Opened, and left in the middle. */
export function begun(id: Id): boolean {
  if (read(id)) return false
  if (id === '096') return !!getNote('096.out', false)
  if (id === '049') return list('pv049.ends').length > 0
  if (id === '093') return (getNote<{ seen?: string[] }>('093.kept', {}).seen ?? []).length > 0
  if (id === '5000') return false
  return !!getNote('pv3008.save', null)
}
/** How it went, when the page of the chapter keeps it. */
export function how(id: Id): string {
  if (id === '096') return getNote<string>('096.seen', '') || 'her'
  if (id === '049') return list('pv049.ends').filter((e) => e !== 'early').pop() ?? ''
  if (id === '3008') return list('pv3008.ends').filter((e) => e !== 'staff').pop() ?? ((best('scp-3008') ?? 0) >= 3 ? 'town' : 'out')
  if (id === '5000') return getNote('5000.why', '') ? 'why' : ''
  return ''
}
/** The chapters that leave an object without taking part in the drawers. Their pages keep `pvNNN.ends`. */
export const readX = (id: Extra): boolean => list(`pv${id}.ends`).length > 0
/** How the visitor left the drawing of the 1193. */
export const torn = () => getNote<string>('pv1193.roll', 'whole') === 'torn'
export const WHERE: Record<Id | Extra, string> = { '1193': '/scp/1193', '701': '/scp/701', '3008': '/scp/3008', '096': '/scp/096', '093': '/scp/093', '5000': '/scp/5000', '049': '/scp/049' }
