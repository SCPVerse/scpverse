// SCP-1032: what each of the 26 hands is waiting for, and until when. Nothing here is a guess: every hour comes from the
// calendar, from what the visitor left in this browser, from the dates in the article, or from the room itself, which
// then has to keep its word. A whole turn is the whole life of a thing, so the angle is only a matter of the time.
import { getNote, setNote } from '../../store'
import { yuleNight, yuleNow } from '../../data/yule'
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'

const H = 3_600_000
const D = 24 * H
const MIN = 60_000
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** ?date= shows another day: the clock starts there and then walks. Without it, this is the device's own time. */
const skew = (() => {
  const d = yuleNow().getTime() - Date.now()
  return Math.abs(d) > 5000 ? d : 0
})()
export const now = () => Date.now() + skew

export interface Item { k: string; from: number; to: number }
/** A hand on the dial. `tape`: the Foundation covered the line. */
export interface Hand extends Item { n: number; tape?: true }
export const N = 26

// ------------------------------------------------------------------ the lines on the hands
/** `|` is a longer gap: under the lens one piece is read at a time. */
const LINE: Record<string, Text> = {
  coffee: x('The coffee|in this|cup.', 'O café|desta|xícara.'),
  tip: x('The tip|of this|pencil.', 'A ponta|deste|lápis.'),
  quiet: x('The quiet|in the|corridor.', 'O silêncio|do corredor.'),
  page: x('This page|of the|notebook.', 'Esta página|do caderno.'),
  lamp: x('The bulb|in the|desk lamp.', 'A lâmpada|do abajur.'),
  minute: x('This|minute.', 'Este|minuto.'),
  hour: x('This|hour.', 'Esta|hora.'),
  case: x('Today’s|envelope at|the case desk.', 'O envelope|de hoje na|mesa do caso.'),
  twelve: x('The twelve|nights of|SCP-4666.', 'As doze|noites do|SCP-4666.'),
  wait: x('The wait|for the first|night of|SCP-4666.', 'A espera|pela primeira|noite do|SCP-4666.'),
  humor: x('Humor.', 'O humor.'),
  said: x('The use of|the phrase|“You can say|that again”.', 'O uso da|expressão|“Falou|e disse”.'),
  contain: x('Effective|containment.', 'A contenção|eficaz.'),
  ad: x('A failed|infomercial.', 'Um comercial|que não|deu certo.'),
  jabber: x('The|Jabberwocky|Event.', 'O evento|Jabberwocky.'),
  spin: x('A sound.', 'Um som.'),
  // hand 12 in 1993; only the tape shows it
  place: x('██████’s|Hotdogs.', 'Hotdogs|do ██████.'),
  // what the visitor left. Each one names a stretch of time, which nobody can shorten: wiping the rust does not stop six hours
  '106': x('The six hours|after|SCP-106.', 'As seis horas|depois do|SCP-106.'),
  '087': x('The two|weeks after|the staircase.', 'As duas|semanas|depois da|escada.'),
  '529': x('The day|after Josie’s|nap.', 'O dia|depois da|soneca|da Josie.'),
  '1370': x('The fourteen|hours after|the open|case.', 'As catorze|horas depois|da vitrine|aberta.'),
  '871': x('The wait|for the next|cake.', 'A espera|pelo próximo|bolo.'),
  '079': x('The day|after the row|with SCP-079.', 'O dia|depois da|briga com o|SCP-079.'),
  '294': x('The fifteen|days before|the same cup.', 'Os quinze|dias até|repetir|o copo.'),
  walk: x('Today’s mark|on the|corridor wall.', 'A marca|de hoje|no corredor.'),
}
const NTH: [string, string][] = [['first', 'primeira'], ['second', 'segunda'], ['third', 'terceira'], ['fourth', 'quarta'], ['fifth', 'quinta'], ['sixth', 'sexta'], ['seventh', 'sétima'], ['eighth', 'oitava'], ['ninth', 'nona'], ['tenth', 'décima'], ['eleventh', 'décima primeira'], ['last', 'última']]
/** The pieces of the line, in the visitor's language. */
export function pieces(i: Item, L: Lang): string[] {
  const en = L === 'en'
  if (i.k === 'year') return [en ? 'The year' : 'O ano', `${en ? '' : 'de '}${new Date(i.to - 1).getFullYear()}.`]
  if (i.k === 'month') {
    const m = new Date(i.to - 1).toLocaleDateString(L, { month: 'long' })
    return en ? ['The month', `of ${m}.`] : ['O mês', `de ${m}.`]
  }
  if (i.k === 'night') {
    const [e, p] = NTH[Math.max(1, yuleNight(new Date(i.to - 1))) - 1]
    return en ? [`The ${e}`, 'night of', 'SCP-4666.'] : [`A ${p}`, 'noite do', 'SCP-4666.']
  }
  return (LINE[i.k] ?? LINE.hour)[L].split('|')
}
export const phrase = (i: Item, L: Lang) => pieces(i, L).join(' ')
/** Where a line about something of this site leads. */
export const WAY: Record<string, string> = { '106': '/scp/106', '087': '/scp/087', '529': '/scp/529', '1370': '/scp/1370', '871': '/scp/871', '079': '/scp/079', '294': '/scp/294', night: '/scp/4666', twelve: '/scp/4666', wait: '/scp/4666', case: '/daily', walk: '/rooms' }
export const MINE = new Set(['106', '087', '529', '1370', '871', '079', '294', 'walk'])
/** Lines with an hour the guard can write down. */
export const timed = (k: string) => !['spin', 'ad', 'jabber', 'tape', 'self'].includes(k)

// ------------------------------------------------------------------ the calendar
/** Midnights and noons are asked of the calendar, so a change to summer time moves nothing. */
const day = (t: number, d = 0, h = 0) => { const q = new Date(t); return new Date(q.getFullYear(), q.getMonth(), q.getDate() + d, h).getTime() }
export function period(k: string, t: number): Item {
  const q = new Date(t)
  const y = q.getFullYear()
  const m = q.getMonth()
  const of = (from: number, to: number) => ({ k, from, to })
  if (k === 'minute') return of(Math.floor(t / MIN) * MIN, (Math.floor(t / MIN) + 1) * MIN)
  if (k === 'hour') return of(new Date(y, m, q.getDate(), q.getHours()).getTime(), new Date(y, m, q.getDate(), q.getHours() + 1).getTime())
  if (k === 'month') return of(new Date(y, m, 1).getTime(), new Date(y, m + 1, 1).getTime())
  if (k === 'year') return of(new Date(y, 0, 1).getTime(), new Date(y + 1, 0, 1).getTime())
  if (k === 'night') return q.getHours() < 12 ? of(day(t, -1, 12), day(t, 0, 12)) : of(day(t, 0, 12), day(t, 1, 12))
  // in January the twelve nights belong to the December before
  const w = m < 6 ? y - 1 : y
  if (k === 'twelve') return of(new Date(w, 11, 21, 12).getTime(), new Date(w + 1, 0, 2, 12).getTime())
  if (k === 'wait') return of(new Date(y, 0, 2, 12).getTime(), new Date(y, 11, 21, 12).getTime())
  if (k === 'ad') {
    // two to five turns a day in the article: three here, never the same length
    const d0 = day(t)
    const cut = [0, 7 + (q.getDate() % 3), 15 + (q.getDate() % 4), 24].map((h) => day(d0, 0, h))
    const i = cut.findIndex((c, j) => j > 0 && t < c)
    return of(cut[i - 1], cut[i])
  }
  return of(day(t), day(t, 1))
}
/** From the article: 22/03/2052, 22/03/2267 and 09/04/2690, day first. Where the turn began is ours: it only sets how fast they go. */
const FILE: Record<string, [number, number]> = {
  humor: [new Date(2008, 2, 22).getTime(), new Date(2052, 2, 22).getTime()],
  said: [new Date(1990, 2, 22).getTime(), new Date(2267, 2, 22).getTime()],
  contain: [new Date(1200, 3, 9).getTime(), new Date(2690, 3, 9).getTime()],
  jabber: [new Date(2021, 8, 26).getTime(), new Date(2048, 8, 26).getTime()],
}

// ------------------------------------------------------------------ what the visitor left
const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0 }
const today = (t: number) => new Date(t).toLocaleDateString('sv')
/** How long each one lasts. The same numbers as data/traces.ts (106, 087, 529, 1370, 871), src/scp/079/page.ts and src/scp/294/page.ts. */
const LEFT: [k: string, lasts: number, since: (t: number) => number][] = [
  ['106', 6 * H, () => num(getNote('trace.106', 0))],
  ['1370', 14 * H, () => num(getNote('1370.open', 0))],
  ['871', 24 * H, () => { const c = getNote<{ st?: string; over?: number }>('871.cell', {}); return c.st === 'done' ? num(c.over) : 0 }],
  ['529', 24 * H, () => num(getNote('trace.529', 0))],
  ['087', 14 * D, () => num(getNote('trace.087', 0))],
  ['079', 24 * H, () => num(getNote<string | number>('079.off', ''))],
  ['294', 15 * D, () => Math.max(0, ...Object.values(getNote<Record<string, number>>('294.once', {})).map(num))],
  ['walk', 0, (t) => (Object.values(getNote<Record<string, { r?: string; d?: string }>>('walk.ev', {})).some((e) => e?.r && e.d === today(t)) ? day(t) : 0)],
]
/** Somebody wiped the mark, or put an end to it, before its time. The hand does not care. */
export const wiped = (i: Item) => ['106', '087', '529', '1370', '079'].includes(i.k) && LEFT.find((l) => l[0] === i.k)![2](i.from) === 0

type Kept = Record<string, Item>
const KEY = '1032.hands'
/** The hands a line of the visitor's goes to: the long ones first. Until then those are under black tape. */
const FREE = [25, 24, 23, 19, 18, 17, 14, 10]
const keep = () => {
  const out: Kept = {}
  for (const [n, i] of Object.entries(getNote<Kept>(KEY, {}))) if (i && typeof i.k === 'string' && num(i.from) && num(i.to) > i.from && FREE.includes(Number(n))) out[n] = i
  return out
}
/** Copies what is running now, once, with its beginning and its end. What ended since the last visit comes back in `gone`. */
export function look(t: number): { kept: Kept; gone: Item[] } {
  const kept = keep()
  const gone: Item[] = []
  for (const [n, i] of Object.entries(kept)) if (i.to <= t) (gone.push(i), delete kept[n])
  for (const [k, lasts, since] of LEFT) {
    const from = since(t)
    const to = k === 'walk' ? day(t, 1) : from + lasts
    if (!from || from > t || to <= t || Object.values(kept).some((i) => i.k === k && i.from === from)) continue
    const n = FREE.find((f) => !kept[f])
    if (n) kept[n] = { k, from, to }
  }
  setNote(KEY, kept)
  return { kept, gone }
}
/** A hand of the visitor's reached the top: it already carries something else, and starts from there. */
export function after(n: number, was: Item, kept: Kept): Item {
  const next = period(['hour', 'case'].includes(was.k) ? 'month' : Object.values(kept).some((i) => i.k === 'hour') ? 'case' : 'hour', was.to + 1000)
  const i = { ...next, from: was.to }
  kept[n] = i
  setNote(KEY, kept)
  return i
}

// ------------------------------------------------------------------ the room, which keeps its word
/** a: which of the small things is on the hand. lamp: `off` when somebody switched it off to save it. */
export interface Room { i: number; a: Item; lamp: Item; off: boolean }
const ROOM = '1032.room'
const CHAIN = ['coffee', 'tip', 'quiet', 'page']
/** Whole minutes, so that any watch can check. */
const mark = (t: number, ms: number) => Math.ceil((t + ms) / MIN) * MIN
export const saveRoom = (r: Room) => setNote(ROOM, r)
export function nextRoom(r: Room): void {
  r.i++
  const k = CHAIN[r.i < 4 ? r.i : 2 + (r.i % 2)]
  r.a = { k, from: r.a.to, to: r.a.to + [0, 3, 4, 5][CHAIN.indexOf(k)] * MIN }
  saveRoom(r)
}
export function room(t: number): Room {
  const old = getNote<Partial<Room>>(ROOM, {})
  const ok = (i?: Item) => !!i && num(i.from) > 0 && num(i.to) > i.from && i.from <= t && t - i.to < 15 * MIN
  if (typeof old.i === 'number' && ok(old.a) && ok(old.lamp)) {
    const r = old as Room
    while (r.a.to <= t) nextRoom(r)
    return r
  }
  const a = mark(t, 72_000)
  const r: Room = { i: 0, a: { k: 'coffee', from: a - 5 * MIN, to: a }, lamp: { k: 'lamp', from: a - 11 * MIN, to: a + 2 * MIN }, off: false }
  saveRoom(r)
  return r
}

// ------------------------------------------------------------------ the dial
/** Hands that hardly move, in degrees: their lines are under tape. */
const STILL: Record<number, number> = { 2: 28, 3: 292, 4: 207, 9: 118, 10: 66, 14: 250, 17: 22, 18: 226, 19: 164, 23: 188, 24: 52, 25: 338 }
export function dial(t: number, r: Room, kept: Kept): Hand[] {
  const p = (n: number, k: string): Hand => ({ n, ...period(k, t) })
  const f = (n: number, k: string): Hand => ({ n, k, from: FILE[k][0], to: FILE[k][1] })
  const nights = yuleNight(new Date(t)) > 0
  const by: Record<number, Hand> = {
    1: { n: 1, k: 'spin', from: 0, to: 0 }, 5: p(5, 'ad'), 6: { n: 6, ...r.a }, 7: f(7, 'humor'), 8: f(8, 'said'), 11: p(11, 'minute'),
    12: { n: 12, ...(r.lamp.to > t ? r.lamp : { ...period('hour', t), from: Math.max(r.lamp.to, period('hour', t).from) }) }, 13: p(13, 'year'), 15: f(15, 'contain'), 16: p(16, 'case'),
    20: p(20, nights ? 'night' : 'wait'), 21: p(21, nights ? 'twelve' : 'month'), 22: p(22, nights ? 'month' : 'hour'), 26: f(26, 'jabber'),
  }
  for (const [n, i] of Object.entries(kept)) by[Number(n)] = { n: Number(n), ...i }
  return Array.from({ length: N }, (_, i) => by[i + 1] ?? { n: i + 1, k: i + 1 === 3 ? 'self' : 'tape', from: 0, to: 0, tape: true })
}
/** Degrees from the top, clockwise. If the device's clock went backwards, the hand waits at the top. */
export function angle(h: Hand, t: number): number {
  if (h.tape) return STILL[h.n]
  if (h.k === 'spin') return ((t % 2400) / 2400) * 360
  return Math.max(0, Math.min(1, (t - h.from) / (h.to - h.from))) * 360
}

// ------------------------------------------------------------------ the hour, in pencil
/** Minutes are cut, never rounded up. */
const hm = (d: Date, L: Lang) => {
  const h = String(d.getHours())
  const m = String(d.getMinutes()).padStart(2, '0')
  return L === 'en' ? `${h}:${m}` : m === '00' ? `${h}h` : `${h}h${m}`
}
export const clockAt = (t: number, L: Lang) => { const d = new Date(t); return `${d.getHours()}${L === 'en' ? ':' : 'h'}${String(d.getMinutes()).padStart(2, '0')}` }
export function when(i: Item, t: number, L: Lang): string {
  const en = L === 'en'
  if (i.k === 'jabber') return en ? '26 September 20██' : '26 de setembro de 20██'
  const d = new Date(i.to)
  if (['humor', 'said', 'contain'].includes(i.k)) return d.toLocaleDateString(en ? 'en-GB' : L, { day: 'numeric', month: 'long', year: 'numeric' })
  const zero = !d.getHours() && !d.getMinutes()
  const days = Math.round((day(zero ? i.to - 1 : i.to) - day(t)) / D)
  const what = days === 0 ? (en ? 'today' : 'hoje') : days === 1 ? (en ? 'tomorrow' : 'amanhã') : new Date(zero ? i.to - 1 : i.to).toLocaleDateString(en ? 'en-GB' : L, { day: 'numeric', month: 'long', ...(days > 300 ? { year: 'numeric' } : {}) })
  return `${what}, ${zero ? (en ? 'midnight' : 'meia-noite') : hm(d, L)}`
}
/** "arrived at 18:10, on time" */
export function came(i: Item, t: number, L: Lang): string {
  const en = L === 'en'
  const d = new Date(i.to)
  const zero = !d.getHours() && !d.getMinutes()
  const same = day(zero ? i.to - 1 : i.to) === day(t)
  const e = new Date(zero ? i.to - 1 : i.to)
  const on = same ? '' : en ? `${e.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ` : `em ${e.getDate()}/${e.getMonth() + 1} `
  const at = zero ? (en ? 'at midnight' : 'à meia-noite') : en ? `at ${hm(d, L)}` : `${d.getHours() === 1 ? 'à' : 'às'} ${hm(d, L)}`
  return en ? `arrived ${on}${at}, on time` : `chegou ${on}${at}, na hora`
}

// ------------------------------------------------------------------ the red line on the glass
/** Drawn from where the hand was to the place where it arrives. */
export interface Wait extends Item { n: number; a0: number; told?: boolean }
const WAIT = '1032.wait'
export const waiting = (): Wait | null => { const w = getNote<Partial<Wait>>(WAIT, {}); return typeof w.k === 'string' && num(w.to) && typeof w.n === 'number' && typeof w.a0 === 'number' ? (w as Wait) : null }
export const setWait = (w: Wait | null) => setNote(WAIT, w ?? {})
/** Arrivals this visitor was there for. */
export const watched = (): number => { const n = num(getNote('1032.seen', 0)) + 1; setNote('1032.seen', n); return n }
