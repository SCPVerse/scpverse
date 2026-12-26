// The rest of the server's doors: names, sector, sign-ins, the vigil of 173, slips, sectors and the room
// for two. Same manners as online.ts: a question answers null when there is no answer, and an action says why it failed.
// Votes on endings and other questions go through votes() and vote() in online.ts, with the names 'end.scp-079' and 'ask.<key>'.
import { adopt, ask, online, type Account, type Answer, type Status } from './online'

export type Sector = NonNullable<Account['sector']>
/** What `status()` also brings since this file exists. A server that does not know a part yet does not name it. */
export interface More { beta: boolean; pair: boolean }
export const moreOf = (open: Status | null): More => {
  const o = open as (Status & Partial<More>) | null
  return { beta: o?.beta === true, pair: o?.pair === true }
}
const get = async <T>(path: string): Promise<T | null> => {
  const a = await ask<T>('GET', path)
  return a.ok ? a.data : null
}

// ------------------------------------------------------------------ the badge
/** One of the three in `account.names`, once. Errors: 'taken' (somebody has it by now: ask me() again for new ones), 'already'.
 *  The page then calls put({ codename, names: null }) from session.ts. */
export async function pickCodename(codename: string): Promise<Answer<{ codename: string }>> {
  const a = await ask<{ codename: string }>('POST', '/me/codename', { codename })
  // the folder in this browser is tied to the old name, and would take the new one for another person
  if (a.ok) adopt(a.data.codename)
  return a
}
/** null leaves the sector. Six changes a day ('too_many'). */
export const setSector = (sector: Sector | null) => ask<{ sector: Sector | null }>('POST', '/me/sector', { sector })

/** `day` is AAAA-MM-DD in Brasília, `here` is this browser. */
export interface SignIn { id: string; day: string; here: boolean }
export const signIns = async (): Promise<SignIn[] | null> => (await get<{ sessions: SignIn[] }>('/me/sessions'))?.sessions ?? null
/** Ends one and brings the ones left. `out`: it was this browser's, so the page calls leave() from session.ts. */
export const endSignIn = (id: string) => ask<{ sessions: SignIn[]; out: boolean }>('POST', '/me/sessions', { id })

// ------------------------------------------------------------------ everybody together, with no account
/** `seconds` is everybody's time, added up. `watching` is null under five people. `gap` is the last time nobody looked for more
 *  than three minutes, once it is over. `since` is when the present watch began, or null while nobody is there. */
export interface Vigil { seconds: number; watching: number | null; gap: { from: string; to: string } | null; since: string | null }
export const vigil = () => get<Vigil>('/vigil')
/** Seconds really spent looking since the last time this was told, from 1 to 60. Call it once a minute: under 50 seconds, or
 *  with somebody else at the same address, it answers 'too_many' and that minute is not counted. */
export const keepVigil = (seconds: number) => ask<Vigil>('POST', '/vigil', { seconds: Math.min(60, Math.max(1, Math.round(seconds))) })

/** The numbers of the last phrases left in a room ('scp-173', 'cafeteria'), newest first, three at most. */
export const slips = async (room: string): Promise<number[] | null> => (await get<{ slips: number[] }>(`/slips?room=${encodeURIComponent(room)}`))?.slips ?? null
/** `phrase` is 0 to 59. Five a day. */
export const leaveSlip = (room: string, phrase: number) => ask<{ slips: number[] }>('POST', '/slips', { room, phrase })

export type SectorWork = 'case' | 'shift' | 'test' | 'vigil'
/** A total is null under five. */
export interface Sectors { month: string; totals: Record<Sector, number | null> }
export const sectors = () => get<Sectors>('/sectors')
/** Twelve a day. */
export const addToSector = (sector: Sector, kind: SectorWork) => ask<Sectors>('POST', '/sectors', { sector, kind })

// ------------------------------------------------------------------ the room for two in 173
export type PairMessage =
  | { t: 'you'; n: 1 | 2 }
  | { t: 'peer'; here: boolean }
  | { t: 'look'; on: boolean }
  | { t: 'soon' }
  | { t: 'blink' }
  | { t: 'moved'; by: number }
  | { t: 'time'; seconds: number }
/** over: two hours are up, or nobody came for ten minutes. gone: no such room. full: two people are there already.
 *  lost: no sign from this browser for too long. noise: too many messages. offline: the connection fell, or never was. */
export type PairEnd = 'over' | 'gone' | 'full' | 'lost' | 'noise' | 'offline'
const ENDS: Record<number, PairEnd> = { 4000: 'over', 4004: 'gone', 4008: 'lost', 4009: 'full', 4029: 'noise' }
export interface Pair {
  /** Say it once when the page is ready, and at each change. Nothing moves until both have said it. */
  look(on: boolean): void
  soon(): void
  blink(): void
  /** Walks out. `shut` is not called. */
  leave(): void
}
export const openPair = () => ask<{ code: string }>('POST', '/pair')
/** What a person typed or pasted, as a code, or null. */
export const pairCode = (typed: string): string | null => /^[CDFHJKMNPRTVXY]{8}$/.exec(typed.toUpperCase().replace(/[^A-Z]/g, ''))?.[0] ?? null

/** Walks into a room. `moved.by` is in steps. `time` is how long the two have kept it in sight, all told: it is said when that
 *  begins, stops and at each move, and in between the page counts by itself, while both are here and at least one looks. */
export function enterPair(code: string, hear: (m: PairMessage) => void, shut: (why: PairEnd) => void): Pair {
  let off = false
  let beat = 0
  let looking: boolean | null = null
  let ws: WebSocket | null = null
  const end = (why: PairEnd | null) => {
    if (off) return
    off = true
    window.clearInterval(beat)
    if (why) shut(why)
  }
  const say = (o: unknown) => { if (!off && ws?.readyState === 1) ws.send(JSON.stringify(o)) }
  if (online()) {
    ws = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/api/pair/${encodeURIComponent(code)}`)
    ws.onopen = () => {
      if (looking !== null) say({ t: 'look', on: looking })
      // the server answers "pong" without waking the room: this is only how it knows somebody is still there
      beat = window.setInterval(() => { if (ws?.readyState === 1) ws.send('ping') }, 25_000)
    }
    ws.onmessage = (e) => {
      if (off || typeof e.data !== 'string' || e.data === 'pong') return
      let m: PairMessage
      try { m = JSON.parse(e.data) as PairMessage } catch { return }
      hear(m)
    }
    ws.onclose = (e) => end(ENDS[e.code] ?? 'offline')
  } else queueMicrotask(() => end('offline'))
  return {
    look: (on) => { looking = on; say({ t: 'look', on }) },
    soon: () => say({ t: 'soon' }),
    blink: () => say({ t: 'blink' }),
    leave: () => { end(null); ws?.close(1000) },
  }
}
