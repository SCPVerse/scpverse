// Who the folder belongs to, as the pages show it: the card, its marks, its level and its sector. Everything comes from notes
// that other pages left in this browser; an account only carries them to other devices.
import type { Lang } from '../i18n'
import { getMine, getNote, setNote } from '../store'
import { session } from '../session'
import type { Card, SectorId } from '../ui/card'
import { LEVELS, levelNow } from './clearance'
import { SECTORS } from './sector-cases'
import { rusting, wipe } from './traces'

const HOUR = 3_600_000
export const SECTOR_IDS: SectorId[] = ['research', 'containment', 'taskforce', 'antimemetics']
export const sectorNow = (): SectorId | null => {
  const s = getNote<string | null>('me.sector', null) ?? session().account?.sector ?? null
  return SECTOR_IDS.includes(s as SectorId) ? (s as SectorId) : null
}
const cleaned = () => getNote('me.clean', 0)
const lately = (id: string, hours: number) => {
  const at = getMine().seen[id]?.at ?? 0
  return at > cleaned() && Date.now() - at < hours * HOUR
}
/** I2: rust from SCP-106 (its own six hours), slime from whoever was with SCP-999 today, and a field nobody remembers. */
export const marks = () => ({ rust: rusting(), goo: lately('999', 24), blank: lately('055', 72) })
export const marked = () => Object.values(marks()).some(Boolean)
export function cleanCard(): void {
  setNote('me.clean', Date.now())
  if (rusting()) {
    wipe()
    window.dispatchEvent(new Event('scpverse:trace'))
  }
}
export function cardNow(L: Lang): Card {
  const a = session().account
  const level = levelNow()
  const sector = sectorNow()
  const k = L === 'en' ? 'en' : 'pt'
  const f = getNote<number | null>('me.finish', null)
  return {
    name: a?.codename ?? null, call: getNote('first.name', '') || undefined, since: a ? new Date(a.since).toLocaleDateString(L, { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '') : null,
    level, rank: LEVELS[level].name[k], sector, sectorName: sector ? SECTORS[sector].name[k] : null,
    finish: typeof f === 'number' && f >= 0 && f <= 4 ? f : null, founder: !!a?.beta, ...marks(),
  }
}
/** The day somebody first opened something here, as far as this folder knows. */
export function arrived(): number | null {
  const days = Object.values(getMine().seen).map((s) => s.at).filter((n) => n > 0)
  const a = session().account
  if (a) days.push(Date.parse(a.since))
  return days.length ? Math.min(...days) : null
}
/** I6: the sector that looks like what the person has been doing. null while there is too little to say. */
export function likely(): SectorId | null {
  const been = getNote<Record<string, number>>('been', {})
  const seen = getMine().seen
  const n = (...k: string[]) => k.reduce((a, x) => a + (been[`/${x}`] ? 1 : 0) + (seen[x] ? 1 : 0) + (been[`/scp/${x}`] ? 1 : 0), 0)
  const score: Record<SectorId, number> = {
    research: n('bench', 'daily', 'board', 'files', '914', '294', '1025', '261', 'create', 'compare'),
    containment: n('cameras', 'shift', '173', '096', '682', '106', '049', '939', '895', '087') ,
    taskforce: n('dispatch', 'mtf', 'factions', '3008', '1437', 'seized', '093', '1983', '5000') * 1.2,
    antimemetics: n('055', '2521', '3000', '4000', '426', '1230', '3001', '990', '4999') * 1.3,
  }
  const best = SECTOR_IDS.reduce((a, b) => (score[b] > score[a] ? b : a))
  return score[best] >= 3 ? best : null
}
