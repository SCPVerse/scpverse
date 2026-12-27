// P13, P14: how the monitor calls. Which of the six kinds comes next, how often, what the visitor decided before and which
// chapter of a running story is due. The words live in alerts-field.ts and alerts-tales.ts, loaded with the first alert.
// Everything kept here stays in the visitor's browser: mon.freq, mon.cases, mon.tales, mon.count.
import type { Lang } from '../i18n'
import { getNote, setNote } from '../store'
import { yuleNow } from './yule'

export type Text = Record<Lang, string>
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** found: the card on the globe · call: a voice on the phone · cam: a camera nobody owns · fax · team: a task force asks · silence: a Site stops answering. */
export const KINDS = ['found', 'call', 'cam', 'fax', 'team', 'silence'] as const
export type Kind = (typeof KINDS)[number]

const q = new URLSearchParams(location.search)
/** ?alert=call forces that kind for the first alert; &scp=294 says which file, ?alert=cat&beat=2 which chapter. */
export const FORCED = {
  kind: KINDS.find((k) => k === q.get('alert')) ?? null,
  scp: q.get('scp'),
  tale: (['moreira', 'tomorrow', 'light', 'cat'] as const).find((k) => k === q.get('alert')) ?? null,
  beat: Math.max(1, Number(q.get('beat')) || 1),
  later: q.get('alert') === 'later',
}

/** Local hour, or the one in ?hour= / ?date=, for the small hours. */
export const hourNow = () => (q.get('hour') ? Number(q.get('hour')) % 24 : yuleNow().getHours())
export const isLate = () => hourNow() < 5

// ------------------------------------------------------------------ how often
export const FREQ = ['rare', 'normal', 'busy', 'none'] as const
export type Freq = (typeof FREQ)[number]
export const freq = (): Freq => FREQ.find((f) => f === getNote('mon.freq', 'normal')) ?? 'normal'
export const setFreq = (f: Freq) => setNote('mon.freq', f)
/** Milliseconds until the next alert: [the first of the visit, the others]. Null when the visitor wants none. */
export function wait(first: boolean): number | null {
  const f = freq()
  if (f === 'none') return null
  const ms = { rare: [32_000, 180_000], normal: [6_500, 45_000], busy: [4_000, 15_000] }[f][first ? 0 : 1]
  // in the small hours the world is quieter, and what still calls is stranger
  return ms * (isLate() && !first ? 1.7 : 1) * (first ? 1 : 0.8 + Math.random() * 0.4)
}

// ------------------------------------------------------------------ which kind
let deck: Kind[] = []
let last: Kind | null = null
const shuffle = <T>(a: T[]): T[] => a.map((v) => [Math.random(), v] as const).sort((p, r) => p[0] - r[0]).map((p) => p[1])
/** A shuffled hand of six, never twice in a row. `can` says whether a kind has something to show for this file. */
export function dealKind(can: (k: Kind) => boolean, calls: number): Kind {
  // the first one a person ever sees is the card on the globe: it explains the room
  let k: Kind | undefined
  if (!calls) k = 'found'
  for (let turn = 0; !k && turn < 2; turn++) {
    if (!deck.length || turn) deck = shuffle(isLate() ? ['silence', 'silence', 'cam', 'cam', 'call', 'fax'] : [...KINDS])
    const i = deck.findIndex((d) => d !== last && can(d))
    if (i >= 0) k = deck.splice(i, 1)[0]
  }
  return (last = k ?? 'found')
}

// ------------------------------------------------------------------ what was decided, and where
/** How a decision looks on the globe. star is the light of one of the stories. */
export type Tone = 'hold' | 'in' | 'log' | 'lost' | 'star'
export interface Case {
  id: string
  route: string
  at: [number, number]
  tone: Tone
  label: Text
  when: number
  /** What comes back later has already come. */
  told?: boolean
  /** Alerts since then. */
  age: number
}
export const cases = () => getNote<Case[]>('mon.cases', []).map((c) => ({ ...c, route: c.route.replace(/^#/, '') }))
export function addCase(c: Omit<Case, 'when' | 'age'>): void {
  setNote('mon.cases', [...cases().filter((o) => o.id !== c.id), { ...c, when: Date.now(), age: 0 }].slice(-9))
}
/** The oldest decision whose answer is due: two alerts later, or on another day. */
export const dueCase = () => cases().find((c) => !c.told && (c.age >= 2 || Date.now() - c.when > 6 * 3_600_000))
export const tellCase = (id: string) => setNote('mon.cases', cases().map((c) => (c.id === id ? { ...c, told: true } : c)))
const ageCases = () => cases().length && setNote('mon.cases', cases().map((c) => ({ ...c, age: c.age + 1 })))

// ------------------------------------------------------------------ running stories
export type TaleId = 'moreira' | 'tomorrow' | 'light' | 'cat'
export interface TaleState { /** chapters already seen */ n: number; /** the choice made in each one, or -1 */ c: number[]; at: number }
export const LENGTH: Record<TaleId, number> = { moreira: 6, tomorrow: 5, light: 5, cat: 5 }
const TALES = Object.keys(LENGTH) as TaleId[]
export const tales = () => getNote<Partial<Record<TaleId, TaleState>>>('mon.tales', {})
export const taleOf = (id: TaleId): TaleState => tales()[id] ?? { n: 0, c: [], at: 0 }
export function turnPage(id: TaleId, n: number, choice: number): void {
  const s = taleOf(id)
  const c = [...s.c]
  c[n] = choice
  setNote('mon.tales', { ...tales(), [id]: { n: Math.max(s.n, n + 1), c, at: count() } })
}
const count = () => getNote('mon.count', 0)
/** One alert in three belongs to a story: the one that has waited longest, two of them open at a time. */
export function dueTale(): { id: TaleId; n: number } | null {
  if (count() < 2 || count() % 3 !== 2) return null
  const open = TALES.filter((t) => taleOf(t).n > 0 && taleOf(t).n < LENGTH[t]).sort((a, b) => taleOf(a).at - taleOf(b).at)
  const fresh = TALES.filter((t) => !taleOf(t).n)
  const id = open.length < 2 && fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : open[0]
  return id ? { id, n: taleOf(id).n } : null
}
/** Call when an alert goes off. */
export function counted(): number {
  const n = count()
  setNote('mon.count', n + 1)
  ageCases()
  return n
}

// ------------------------------------------------------------------ transfers, for the log and the lights
/** {a} {b}: two Sites. Fiction. */
export const CARGO: Text[] = [
  x('{a} to {b}: one sealed crate, this side up', '{a} para {b}: uma caixa lacrada, este lado para cima'),
  x('{a} to {b}: files on paper, 14 boxes', '{a} para {b}: fichas em papel, 14 caixas'),
  x('{a} to {b}: night staff, two people and a thermos', '{a} para {b}: equipe da noite, duas pessoas e uma garrafa térmica'),
  x('{a} to {b}: spare lamps', '{a} para {b}: lâmpadas de reserva'),
  x('{a} to {b}: a crate that hums. Do not hum back', '{a} para {b}: uma caixa que cantarola. Não responda'),
  x('{a} to {b}: a door, without the wall', '{a} para {b}: uma porta, sem a parede'),
  x('{a} to {b}: returned mail', '{a} para {b}: correspondência devolvida'),
  x('{a} to {b}: a chair somebody asked for by name', '{a} para {b}: uma cadeira que alguém pediu pelo nome'),
]
export const ARRIVED = x('{b}: transfer received, seal intact', '{b}: transferência recebida, lacre inteiro')
/** What the feed says before dawn. Fiction. */
export const LATE: Text[] = [
  x('{site}: the lift went down with nobody in it', '{site}: o elevador desceu sem ninguém'),
  x('{site}: somebody left the radio on in a locked room', '{site}: deixaram um rádio ligado numa sala trancada'),
  x('Relay {n} is repeating the last word of every message', 'Relé {n} está repetindo a última palavra das mensagens'),
  x('{site}: the night guard says good night to the corridor. The corridor is fine', '{site}: o guarda da noite deu boa noite para o corredor. O corredor está bem'),
  x('{site}: 41 people on shift, 42 cups of coffee', '{site}: 41 pessoas no turno, 42 cafés servidos'),
  x('{site}: it is raining in room {n}. It has no window', '{site}: está chovendo na sala {n}. Ela não tem janela'),
]
