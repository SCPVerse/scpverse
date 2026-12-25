// U15: everything the visitor's browser remembers, as one small file they can carry to another
// device. Versioned, so an account could read the same shape later.
import { getMine, putMine, type Mine } from '../store'
import { EXTRA as RECORDS, isMap, joinFolders, yieldTo, type Folder } from './join'

const LANG = 'scpverse.lang'
const EXTRA = [...Object.keys(RECORDS), LANG]
interface Box extends Folder { app: 'scpverse'; v: 1; at: string }

export function saveFile(): void {
  const extra: Record<string, string> = {}
  try {
    for (const k of EXTRA) {
      const v = localStorage.getItem(k)
      if (v) extra[k] = v
    }
  } catch {
    // storage blocked: the folder of this visit still goes into the file
  }
  const { seen, fav, notes } = getMine()
  // which account this browser is in step with is not part of the folder
  const mine: Mine = { seen, fav, notes: Object.fromEntries(Object.entries(notes).filter(([k]) => !k.startsWith('sync.'))) }
  const box: Box = { app: 'scpverse', v: 1, at: new Date().toISOString(), mine, extra }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(box)], { type: 'application/json' }))
  a.download = `scpverse-${new Date().toLocaleDateString('sv')}.json`
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 20_000)
}

/** The records kept outside the folder's own key. */
export function recordsHere(): Record<string, string> {
  const out: Record<string, string> = {}
  try {
    for (const k of Object.keys(RECORDS)) {
      const v = localStorage.getItem(k)
      if (v) out[k] = v
    }
  } catch {
    // storage blocked: there are none
  }
  return out
}
/** Joins a folder with what is already here: nothing is lost on either side. `same` names what this browser has not touched
 *  since the two were equal, and there the folder that arrives is right. */
export function joinHere(there: Folder, same: Iterable<string> = []): void {
  const extra = recordsHere()
  const all = joinFolders(yieldTo({ mine: getMine() as Mine, extra }, same), there)
  putMine(all.mine)
  try {
    for (const [k, v] of Object.entries(all.extra)) if (v !== extra[k]) localStorage.setItem(k, v)
  } catch {
    // storage blocked: the folder lasts for this visit
  }
}

/** Joins the file with what is already here. False when it is not ours. */
export async function loadFile(f: File): Promise<boolean> {
  try {
    if (f.size > 2_000_000) return false
    const b = JSON.parse(await f.text()) as Box
    if (b.app !== 'scpverse' || b.v !== 1 || !isMap(b.mine?.seen) || !Array.isArray(b.mine.fav)) return false
    const extra = isMap(b.extra) ? (b.extra as Record<string, string>) : {}
    joinHere({ mine: { seen: b.mine.seen, fav: b.mine.fav, notes: isMap(b.mine.notes) ? b.mine.notes : {} }, extra })
    const lang = extra[LANG]
    try {
      if (/^(en|pt-BR)$/.test(lang) && !localStorage.getItem(LANG)) localStorage.setItem(LANG, lang)
    } catch {
      // storage blocked: the folder is already in
    }
    return true
  } catch {
    return false
  }
}
