// Who is signed in, and what the server has open today, for every page that wants to know. Whoever never had an
// account only asks this when a page about accounts is opened. Everybody counts once every five minutes as being on duty.
import { pageAt } from './address'
import { getLang } from './i18n'
import { adopt, emptyHere, keepInStep, me, onDuty, online, status, syncFolder, type Account, type Status, type Stop } from './online'
import { getNote } from './store'

export interface Session { asked: boolean; open: Status | null; account: Account | null; stop: Stop | null; duty: number | null }
const now: Session = { asked: false, open: null, account: null, stop: null, duty: null }
export const session = (): Readonly<Session> => now
const hear = new Set<() => void>()
export const onSession = (f: () => void): (() => void) => {
  hear.add(f)
  return () => hear.delete(f)
}
// C1: the name on the badge, for the bar. Pages are drawn before the server answers, so the last known name is kept here.
const NAME = 'scpverse.badge'
let name: string | null = (() => { try { return localStorage.getItem(NAME) } catch { return null } })()
export const codenameHere = (): string | null => (name && /^[A-Z][a-z]+-\d{4}$/.test(name) ? name : null)
function remember(): void {
  const next = now.account?.codename ?? null
  // nobody has answered yet: the last known name stays
  if (!now.asked && !next) return
  if (next === name) return
  name = next
  try { next ? localStorage.setItem(NAME, next) : localStorage.removeItem(NAME) } catch { /* storage blocked */ }
  window.dispatchEvent(new Event('scpverse:badge'))
}
const tell = () => {
  remember()
  nudge()
  hear.forEach((f) => f())
}

let end = () => {}
function follow(): void {
  end()
  end = () => {}
  if (now.account) end = keepInStep(now.account.codename, (why) => {
    now.stop = why
    if (why === 'signed_out') now.account = null
    tell()
  })
}
let going: Promise<void> | null = null
/** Asks once; `again` asks anew (after signing out, or when the page about it is opened). */
export const load = (again = false): Promise<void> => (going = !going || again ? run() : going)
async function run(): Promise<void> {
  if (!online()) return
  const [open, account] = await Promise.all([status(), me()])
  // no answer says nothing about the account: what was known stays
  if (open) {
    const same = account && now.account?.codename === account.codename && !now.stop
    Object.assign(now, { open, account, stop: null })
    if (!same) follow()
  }
  now.asked = true
  tell()
}
/** The account ended here (signed out, or erased). The folder stays in this browser. */
export function leave(): void {
  end()
  end = () => {}
  now.account = null
  now.stop = null
  tell()
}
/** Something about the account changed and the answer already says how. */
export function put(change: Partial<Account>): void {
  if (now.account) Object.assign(now.account, change)
  tell()
}

/** The person's answers to the questions that only they can settle (see `Stop` in online.ts). */
export async function answer(how: 'empty' | 'keep' | 'join'): Promise<void> {
  const a = now.account
  if (!a) return
  if (how === 'join') adopt(a.codename)
  else if (how === 'empty') emptyHere(a.codename)
  else {
    const r = await syncFolder(true)
    if (typeof r === 'string') {
      now.stop = r
      return tell()
    }
  }
  now.stop = null
  follow()
  tell()
}

// the question lives in My folder; on any other page one line leads there
let line: HTMLElement | null = null
function nudge(): void {
  const wanted = (now.stop === 'emptied' || now.stop === 'other') && pageAt() !== '/mine'
  if (!wanted) {
    line?.remove()
    line = null
  } else if (!line) {
    line = document.createElement('p')
    line.className = 'acct-n'
    line.setAttribute('role', 'status')
    line.innerHTML = `<a href="/mine">${getLang() === 'en' ? 'Your folder has a question for you' : 'Sua pasta precisa de uma resposta sua'}</a>`
    document.body.append(line)
  }
}

const EVERY = 5 * 60_000
/** Called once, when the site opens. */
export function bindSession(entered: Promise<void>): void {
  if (!online()) return
  if (getNote<string | null>('sync.who', null) || codenameHere()) void load()
  window.addEventListener('scpverse:go', nudge)
  let last = 0
  const ping = async () => {
    if (document.hidden || Date.now() - last < EVERY - 1000) return
    last = Date.now()
    now.duty = await onDuty()
    tell()
  }
  void entered.then(() => {
    window.setTimeout(ping, 6000)
    window.setInterval(ping, EVERY)
    document.addEventListener('visibilitychange', ping)
  })
}
