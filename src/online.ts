// The site's side of the server (see ../servidor in the project, or servidor/ in the public repository). With API null it is
// off: nothing here asks anybody anything, and every call answers null. Pages reach the account through session.ts.
import { clearMine, getMine, getNote, onMine, setNote, tab } from './store'
import { EXTRA, FAV, STAYS, type Folder } from './data/join'
import { joinHere, recordsHere } from './data/transfer'
import type { Doador, MedalId } from './data/support'

/** Where the server answers, in the same address as the site. null = off. What is open on it, /api/status says. */
const API = '/api' as string | null

export interface Status { contact: boolean; turnstile: string | null; login: boolean; support: { once: string; monthly: string | null } | null }
export interface Wall { show: 'anon' | 'codename'; value: boolean }
export interface Account { codename: string; since: string; code: string | null; medals: { medal: MedalId; day: string }[]; wall: Wall; beta: boolean; names: string[] | null; sector: 'research' | 'containment' | 'taskforce' | 'antimemetics' | null }
export interface Votes { total: number | null; counts: Record<string, number> | null; mine: string | null }
export type Answer<T> = { ok: true; data: T } | { ok: false; error: string; seconds?: number }

export const online = (): boolean => API !== null
export async function ask<T>(method: string, path: string, body?: unknown): Promise<Answer<T>> {
  if (!API) return { ok: false, error: 'off' }
  try {
    const r = await fetch(API + path, { method, cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(12_000), ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) })
    const data = await r.json()
    return r.ok ? { ok: true, data: data as T } : { ok: false, error: String(data?.error ?? r.status), seconds: data?.seconds }
  } catch {
    return { ok: false, error: 'offline' }
  }
}
const get = async <T>(path: string): Promise<T | null> => {
  const a = await ask<T>('GET', path)
  return a.ok ? a.data : null
}

export const status = () => get<Status>('/status')
export const me = async () => (await get<{ account: Account | null }>('/me'))?.account ?? null
/** Leaves for Google and comes back to `back` (a page, without the #). Only after the person says they are old enough. */
export const signIn = (back = '/mine') => { if (API) location.href = `${API}/auth/google?age=ok&back=${encodeURIComponent(back)}` }
/** How the trip ended, once: 'denied', 'expired', 'failed' or null. Takes the word out of the address. */
export function signInTrouble(): string | null {
  const u = new URL(location.href)
  const how = u.searchParams.get('login')
  if (!how) return null
  u.searchParams.delete('login')
  history.replaceState(history.state, '', u)
  return /^(denied|expired|failed)$/.test(how) ? how : 'failed'
}
/** `everywhere` ends the sessions of the other devices too. The folder stays in this browser: on a computer that is not
 *  theirs the person should also empty it (`emptyHere`), and the page has to say so. */
export const signOut = async (everywhere = false) => (await ask('POST', everywhere ? '/auth/logout-all' : '/auth/logout')).ok
/** The address of the file with everything kept about this person: use it as the href of a link. */
export const myDataUrl = () => (API ? `${API}/me/data` : null)
export const eraseAccount = async () => { const a = await ask('DELETE', '/me', { confirm: true }); if (a.ok) forgetAccount(); return a.ok }
export const donationCode = async () => { const a = await ask<{ code: string }>('POST', '/me/code'); return a.ok ? a.data.code : null }
export const setWall = (show: Wall['show'], value: boolean) => ask<{ wall: Wall }>('POST', '/me/wall', { show, value })
export const votes = (poll: string) => get<Votes>(`/votes?poll=${encodeURIComponent(poll)}`)
export const vote = (poll: string, choice: string) => ask<Votes>('POST', '/votes', { poll, choice })
/** People on duty now, or null while there are fewer than five. Call it at most every five minutes. */
export const onDuty = async () => { const a = await ask<{ active: number | null }>('POST', '/presence'); return a.ok ? a.data.active : null }
export const wallOfSupport = () => get<{ total: number; doadores: Doador[] }>('/support')

// ------------------------------------------------------------------ the folder on two devices
// Three notes say where this browser stands. They live inside the folder's own key, so they are always as old as the folder
// beside them: a second window that missed the last joining also misses the new version, and cannot pass for up to date.
/** The last version of the server's copy that was joined here: it tells the server that this folder may replace that copy. */
const REV = 'sync.rev'
/** Whose account it was. */
const WHO = 'sync.who'
/** A mark of each note as it was then. What still has the same mark was not touched here since. */
const BASE = 'sync.base'
const EVERY = 5 * 60_000
interface Saved { rev: string; folder: Folder | null }
/** Why the folder stopped travelling. All of them are for the page to tell, and the last two are for the person to decide:
 *  signed_out  the session ended
 *  too_big     it does not fit in the account; nothing was lost here
 *  emptied     another device emptied the folder: empty it here too (`emptyHere`) or send this one (`syncFolder(true)`)
 *  other       this browser was in step with another account: this may be another person's folder. `emptyHere`, or `adopt` */
export type Stop = 'signed_out' | 'too_big' | 'emptied' | 'other'

// the listeners of the folder also hear these three notes being written; that is no change to send
let quiet = 0
/** The notes are being written from the account, not by the person. */
export const arriving = () => quiet > 0
const softly = <T>(run: () => T): T => { quiet++; try { return run() } finally { quiet-- } }
const revHere = () => getNote<string | null>(REV, null)
const mark = (v: unknown): string => {
  let h = 0x811c9dc5
  for (const c of JSON.stringify(v) ?? '') h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193)
  return (h >>> 0).toString(36)
}
const marks = ({ mine }: Folder): Record<string, string> => ({ [FAV]: mark(mine.fav), ...Object.fromEntries(Object.entries(mine.notes).map(([k, v]) => [k, mark(v)])) })
function folderHere(): Folder {
  const { seen, fav, notes } = getMine()
  // a copy: what is being sent must not change while it travels
  return structuredClone({ mine: { seen, fav, notes: Object.fromEntries(Object.entries(notes).filter(([k, v]) => v !== undefined && !STAYS.test(k))) }, extra: recordsHere() })
}
/** What nobody touched here since the last time the two were equal. */
function untouched(): string[] {
  const then = getNote<Record<string, string>>(BASE, {})
  return Object.entries(marks(folderHere())).filter(([k, m]) => then[k] === m).map(([k]) => k)
}
const standAt = (rev: string, folder: Folder) => softly(() => { setNote(BASE, marks(folder)); setNote(REV, rev) })
function forgetAccount(): void {
  softly(() => [REV, WHO, BASE].forEach((k) => setNote(k, undefined)))
}
function bring(rev: string, folder: Folder, same: string[]): void {
  softly(() => joinHere(folder, same))
  standAt(rev, folder)
  window.dispatchEvent(new Event('scpverse:mine'))
}

/** The person said "keep what is here" and the server has not heard it yet (it asked to wait, or did not answer). */
let insist = false
/** Brings what came from another device and sends this folder. Answers how long to wait before the next time, or why there is
 *  none. `anyway` is the person's answer to 'emptied': keep what is here. */
export async function syncFolder(anyway = insist): Promise<number | Stop> {
  insist = anyway
  // a device that has just arrived sees the folder at once, even if another one wrote a minute ago
  if (!revHere()) {
    const a = await ask<{ rev: string | null; folder: Folder | null }>('GET', '/progress')
    if (!a.ok) return a.error === 'signed_out' ? 'signed_out' : EVERY
    if (a.data.rev && a.data.folder) bring(a.data.rev, a.data.folder, [])
    else if (a.data.rev) standAt(a.data.rev, { mine: { seen: {}, fav: [], notes: {} }, extra: {} })
  }
  const sent = folderHere()
  const a = await ask<Saved>('PUT', '/progress', { rev: revHere(), same: anyway ? [] : untouched(), anyway, folder: sent })
  if (!a.ok) return a.error === 'signed_out' || a.error === 'too_big' || a.error === 'emptied' ? a.error : (a.seconds ?? 300) * 1000
  insist = false
  if (a.data.folder && a.data.rev !== revHere()) bring(a.data.rev, a.data.folder, anyway ? [] : untouched())
  else standAt(a.data.rev, sent)
  return EVERY
}
/** C3: what the page says about the copy in the account: when the last one arrived there, and whether something is waiting. */
export const kept = { at: Number(tab.get('scpverse.kept') ?? 0) || 0, waiting: false }
const say = (change: Partial<typeof kept>) => { Object.assign(kept, change); if (kept.at) tab.set('scpverse.kept', String(kept.at)); window.dispatchEvent(new Event('scpverse:kept')) }
/** Keeps the two in step while the site is open: two seconds from now, then five minutes at the earliest after something
 *  changes. `codename` is the account's; `stopped` hears why it ended, if it did. Returns the way to stop. */
export function keepInStep(codename: string, stopped: (why: Stop) => void): () => void {
  if (!API) return () => {}
  // the hour of the last copy belongs to one account
  if (tab.get('scpverse.kept.of') !== codename) kept.at = 0
  tab.set('scpverse.kept.of', codename)
  const was = getNote<string | null>(WHO, null)
  if (was && was !== codename) {
    stopped('other')
    return () => {}
  }
  if (!was) softly(() => setNote(WHO, codename))
  let next = 0, timer = 0, busy = false, again = false, off = false
  const later = () => {
    if (quiet) return
    if (!off) say({ waiting: true })
    // something changed while the folder was travelling: it goes in the next one
    if (busy) again = true
    if (off || timer || busy) return
    timer = window.setTimeout(async () => {
      timer = 0
      busy = true
      const how = await syncFolder()
      busy = false
      if (off) return
      if (typeof how === 'string') {
        end()
        return stopped(how)
      }
      next = Date.now() + how
      say(how === EVERY ? { at: Date.now(), waiting: again } : { waiting: true })
      if (again) {
        again = false
        later()
      }
    }, Math.max(2000, next - Date.now()))
  }
  const stop = onMine(later)
  const end = () => { off = true; stop(); clearTimeout(timer) }
  later()
  return end
}
/** The person says the folder in this browser is theirs, although it was in step with another account: everything is joined. */
export function adopt(codename: string): void {
  forgetAccount()
  softly(() => setNote(WHO, codename))
}
/** Empties this browser only. The account's copy, if there is one, comes back the next time the two meet. */
export function emptyHere(codename?: string): void {
  softly(() => {
    clearMine()
    if (codename) setNote(WHO, codename)
  })
  try { Object.keys(EXTRA).forEach((k) => localStorage.removeItem(k)) } catch { /* storage blocked */ }
}
/** "Empty my folder", for who has an account: here and on the server. If the server does not answer now, the next sending
 *  replaces its copy with the empty one. The other devices hear 'emptied' and ask. */
export async function emptyFolder(): Promise<boolean> {
  const [rev, codename] = [revHere(), getNote<string | null>(WHO, null)]
  emptyHere(codename ?? undefined)
  if (rev) softly(() => setNote(REV, rev))
  const a = await ask<{ rev: string }>('DELETE', '/progress')
  if (a.ok) softly(() => setNote(REV, a.data.rev))
  return a.ok
}
