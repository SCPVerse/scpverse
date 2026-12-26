// The rules of the room where two people watch SCP-173 together. Nothing here knows about Cloudflare, sockets or clocks:
// each thing that happens comes in with its time, and what goes out is a list of who hears what.
// There is no timer. While nothing happens the room can sleep, and what went on meanwhile is worked out from the times.

/** What a person hears. Every message is made here, field by field: nothing one of them sends reaches the other as it came.
 *  `time` is how long the two have kept it in sight, all told; it is said when that begins, when it stops and when it moves.
 *  `moved` says how many steps it took. */
export type Says =
  | { t: 'you'; n: Seat }
  | { t: 'peer'; here: boolean }
  | { t: 'look'; on: boolean }
  | { t: 'soon' }
  | { t: 'blink' }
  | { t: 'moved'; by: number }
  | { t: 'time'; seconds: number }
export type Seat = 1 | 2
export interface Mail { to: Seat; says: Says }

/** `on` is null until the page has said for the first time whether the person is looking. */
interface Person { key: number; on: boolean | null; blink: number; from: number; heard: number }
/** All there is to know, in plain values, so it can be put away and taken up again. */
export interface State {
  /** Goes up with every change: of two copies, the higher one is the newer. */
  v: number
  opened: number
  /** When the last person left (or the room was made). */
  empty: number
  keys: number
  people: [Person | null, Person | null]
  /** Time kept in sight up to now, and since when it has been running. */
  held: number
  since: number | null
  /** Since when nobody is looking, with both here. */
  blind: number | null
}

const MIN = 60_000
export const LIFE = 120 * MIN
export const EMPTY = 10 * MIN
/** Two blinks this close are one moment with nobody looking. */
export const TOGETHER = 500
/** With nobody looking it takes another step this often, as in the page (views/scp173/cell.ts). */
export const STEP = 900
const MOST_STEPS = 8
/** A pair of eyes does far less than this. */
const HEARD = 60
const HEARD_IN = 10_000
const LONGEST = 100

export class Room {
  s: State
  constructor(from: number | State) {
    this.s = typeof from === 'number' ? { v: 0, opened: from, empty: from, keys: 0, people: [null, null], held: 0, since: null, blind: null } : from
  }

  /** When this room ends if nothing else happens. */
  ends(): number {
    const last = this.s.opened + LIFE
    return this.s.people.some(Boolean) ? last : Math.min(last, this.s.empty + EMPTY)
  }
  over = (now: number): boolean => now >= this.ends()

  join(now: number): { n: Seat; key: number; mail: Mail[] } | null {
    const at = this.s.people.indexOf(null)
    if (at < 0) return null
    const [n, key] = [(at + 1) as Seat, ++this.s.keys]
    this.s.people[at] = { key, on: null, blink: 0, from: now, heard: 0 }
    this.s.v++
    const other = this.s.people[1 - at]
    const mail: Mail[] = [{ to: n, says: { t: 'you', n } }, { to: n, says: { t: 'peer', here: !!other } }]
    if (other && other.on !== null) mail.push({ to: n, says: { t: 'look', on: other.on } })
    mail.push({ to: n, says: this.time() })
    if (other) mail.push({ to: other === this.s.people[0] ? 1 : 2, says: { t: 'peer', here: true } })
    return { n, key, mail }
  }

  /** `key` tells this visit from another one in the same seat: a late goodbye does not take away who came after. */
  leave(n: Seat, key: number, now: number): Mail[] {
    if (this.s.people[n - 1]?.key !== key) return []
    this.s.people[n - 1] = null
    this.s.v++
    if (!this.s.people.some(Boolean)) this.s.empty = now
    // alone, nobody plays: it stands still until the other one is back
    return this.toOther(n, { t: 'peer', here: false }).concat(this.turn(now))
  }

  /** Something arrived from a person. null: this is no pair of eyes, and the door closes. */
  hear(n: Seat, key: number, raw: unknown, now: number): Mail[] | null {
    const me = this.s.people[n - 1]
    if (me?.key !== key) return []
    this.s.v++
    if (now - me.from >= HEARD_IN) [me.from, me.heard] = [now, 0]
    if (++me.heard > HEARD) return null
    const m = read(raw)
    if (m?.t === 'look') {
      if (m.on === me.on) return []
      me.on = m.on
      return this.toOther(n, { t: 'look', on: m.on }).concat(this.turn(now))
    }
    if (m?.t === 'soon') return this.toOther(n, { t: 'soon' })
    if (m?.t === 'blink') {
      const mail = this.toOther(n, { t: 'blink' })
      const other = this.s.people[2 - n]
      // a blink only matters to eyes that were open, and with the two of them playing
      if (!me.on || !other || other.on === null) return mail
      me.blink = now
      if (other.on && now - other.blink > TOGETHER) return mail
      // the same moment is not counted again with the next blink
      me.blink = other.blink = 0
      this.count(now)
      return mail.concat(this.both({ t: 'moved', by: 1 }), this.both(this.time()))
    }
    return []
  }

  private time(): Says {
    return { t: 'time', seconds: Math.floor(this.s.held / 1000) }
  }
  private count(now: number): void {
    if (this.s.since === null) return
    this.s.held += now - this.s.since
    this.s.since = now
  }
  /** Somebody came, left, looked or looked away: does the time run, and does the statue walk? */
  private turn(now: number): Mail[] {
    const [a, b] = this.s.people
    const playing = !!a && !!b && a.on !== null && b.on !== null
    const seen = playing && (a.on || b.on)
    const mail: Mail[] = []
    if (this.s.blind !== null && (seen || !playing)) {
      const more = Math.min(MOST_STEPS, Math.floor((now - this.s.blind) / STEP))
      this.s.blind = null
      if (seen && more) mail.push(...this.both({ t: 'moved', by: more }))
    }
    if (seen && this.s.since === null) {
      this.s.since = now
      mail.push(...this.both(this.time()))
    }
    if (!seen && this.s.since !== null) {
      this.count(now)
      this.s.since = null
      mail.push(...this.both(this.time()))
    }
    if (playing && !seen && this.s.blind === null) {
      this.s.blind = now
      mail.push(...this.both({ t: 'moved', by: 1 }))
    }
    return mail
  }
  private both = (says: Says): Mail[] => ([1, 2] as Seat[]).filter((n) => this.s.people[n - 1]).map((to) => ({ to, says }))
  private toOther = (n: Seat, says: Says): Mail[] => (this.s.people[2 - n] ? [{ to: (3 - n) as Seat, says }] : [])
}

type Heard = { t: 'look'; on: boolean } | { t: 'soon' } | { t: 'blink' }
function read(raw: unknown): Heard | null {
  if (typeof raw !== 'string' || raw.length > LONGEST) return null
  let m: Record<string, unknown> | null
  try {
    m = JSON.parse(raw)
  } catch {
    return null
  }
  if (m?.t === 'look' && typeof m.on === 'boolean') return { t: 'look', on: m.on }
  return m?.t === 'soon' || m?.t === 'blink' ? { t: m.t } : null
}
