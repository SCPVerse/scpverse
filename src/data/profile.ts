// M8: what the monitor has noticed about this visitor, and which signal it picks next. Everything is
// read from the visitor's own browser (files opened, kept, finished) and stays there. The draw is
// still a draw: out of six signals three lean on the profile, one follows a link, one is news from
// the wiki and one has no reason at all.
import { caresOf, CLASSES, GROUPS, hookOf, loadFiles, ruleOf, TAG, titleOf, word, type FileRow } from './files'
import { hrefOf, live, type ObjClass, type Scp } from './scps'
import { getMine, getNote, setNote } from '../store'
import { yuleNight } from './yule'
import { getLang, type Lang } from '../i18n'

type Text = Record<Lang, string>
export type Pick = Scp & { why?: Text; themes?: string[] }
const DAY = 86_400_000
const WEEK = 7 * DAY
const named = (t: string) => !!TAG[t] || !!GROUPS[t]
const say = (t: string, L: Lang) => word(TAG, t, L) || GROUPS[t] || ''
/** Themes too broad to say anything about taste count for little. */
const DULL = new Set(['sapient', 'uncontained', 'horror', 'humanoid'])
/** Points on the map with ground under them. Ours: the files name no place. */
const GROUND: [number, number][] = [[-23.5, -46.6], [38.7, -9.1], [52.5, -1.9], [40.4, -99.7], [61.2, -149.9], [35.7, 139.7], [-33.9, 151.2], [55.7, 37.6], [-1.3, 36.8], [19.4, -99.1], [48.1, 11.6], [64.1, -21.9], [28.6, 77.2], [-34.6, -58.4], [59.3, 18.1], [45.4, -75.7], [30, 31.2], [-41.3, 174.8], [50.1, 14.4], [1.3, 103.8]]

let files: Awaited<ReturnType<typeof loadFiles>> | null = null
let idf = new Map<string, number>()
export async function ready(): Promise<void> {
  if (files) return
  const d = await loadFiles()
  const n = new Map<string, number>()
  for (const f of d.rows) for (const t of f.tags) n.set(t, (n.get(t) ?? 0) + 1)
  idf = new Map([...n].map(([t, c]) => [t, Math.log(d.rows.length / c) * (DULL.has(t) ? 0.35 : 1)]))
  files = d
}

/** How much each file says about the visitor. */
export function signals(): Map<string, number> {
  const m = getMine()
  const from = getNote('profile.from', 0)
  const old = getNote<string[]>('profile.old', [])
  const out = new Map<string, number>()
  const add = (id: string, v: number) => out.set(id, (out.get(id) ?? 0) + v)
  for (const [id, s] of Object.entries(m.seen)) {
    if (s.at <= from) continue
    // a visit from two months ago weighs half
    add(id, (1 + Math.min(s.n - 1, 3) * 0.6) * 0.5 ** ((Date.now() - s.at) / (60 * DAY)))
    if (Object.keys(m.notes).some((k) => k.startsWith(`rec.scp-${id}.`))) add(id, 1.5)
  }
  for (const id of m.fav) if (!old.includes(id)) add(id, 3)
  if (out.size < 8 && !from) getNote<string[]>('taste.order', []).slice(0, 5).forEach((id) => add(id, 1.2))
  out.delete('055') // it leaves no trace, here either
  return out
}
/** Themes the visitor leans to, strongest first. */
export function leaning(sig = signals()): Map<string, number> {
  const w = new Map<string, number>()
  if (!files) return w
  const no = getNote<Record<string, number>>('profile.no', {})
  for (const [id, v] of sig) for (const t of files.byId.get(id)?.tags ?? []) if (named(t)) w.set(t, (w.get(t) ?? 0) + v * idf.get(t)!)
  for (const [t, n] of Object.entries(no)) w.set(t, (w.get(t) ?? 0) - n * 4)
  return new Map([...w].sort((a, b) => b[1] - a[1]))
}
export const themeWords = (L: Lang, n = 5) => [...leaning()].filter(([, v]) => v > 1).slice(0, n).map(([t]) => say(t, L))

export function refuse(p: Pick): void {
  const no = { ...getNote<Record<string, number>>('profile.no', {}) }
  // the two rarest themes are what set this file apart
  const t = (p.themes?.length ? p.themes : (files?.byId.get(p.id)?.tags ?? []).filter(named)).slice(0, 2)
  for (const k of t) no[k] = (no[k] ?? 0) + 1
  setNote('profile.no', no)
}
export function forget(): void {
  setNote('profile.from', Date.now())
  setNote('profile.old', [...getMine().fav])
  setNote('profile.no', {})
  setNote('profile.shown', {})
  setNote('profile.heard', [])
}

const clsOf = (f: FileRow): ObjClass => (f.cls === 0 ? 'safe' : f.cls === 2 || f.cls === 4 ? 'keter' : 'euclid')
const list = (a: string[], L: Lang) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${L === 'en' ? 'and' : 'e'} ${a[a.length - 1]}`)
function card(f: FileRow, why?: Text, themes?: string[]): Pick {
  const own = live.find((s) => s.id === f.id)
  if (own) return { ...own, why, themes }
  const words = (L: Lang) => {
    const hook = hookOf(f.id, L)
    const t = f.tags.filter((x) => TAG[x]).slice(0, 3).map((x) => say(x, L))
    return hook || (t.length ? `${L === 'en' ? 'In the file' : 'Na ficha'}: ${list(t, L)}.` : titleOf(f, L))
  }
  return { id: f.id, cls: clsOf(f), label: f.cls > 2 ? CLASSES[f.cls] : f.cls < 0 ? (getLang() === 'en' ? 'No class given' : 'Classe não informada') : undefined, author: f.authors[0] ?? '', route: hrefOf(f.id), site: null, loc: GROUND[Math.floor(Math.random() * GROUND.length)], name: { en: titleOf(f, 'en'), 'pt-BR': titleOf(f, 'pt-BR') }, hook: { en: words('en'), 'pt-BR': words('pt-BR') }, signal: { en: `SIGNAL: ${titleOf(f, 'en')}`, 'pt-BR': `SINAL: ${titleOf(f, 'pt-BR')}` }, why, themes }
}
/** The next way of saying the same reason, remembered between visits. */
const turned = (key: string, ways: [string, string][]): Text => {
  const n = getNote(`profile.${key}`, 0)
  setNote(`profile.${key}`, n + 1)
  const [en, pt] = ways[n % ways.length]
  return { en, 'pt-BR': pt }
}
/** For the monitor's other alerts: a file by its number, and whether we have a sentence of our own about it. */
export const cardOf = (id: string): Pick | null => {
  const f = files?.byId.get(id)
  return f ? card(f) : null
}
export const told = (id: string) => !!hookOf(id, 'en') || live.some((s) => s.id === id)
export const orderOf = (id: string): Text | null => (ruleOf(id, 'en') ? { en: ruleOf(id, 'en'), 'pt-BR': ruleOf(id, 'pt-BR') } : null)
function draw<T>(a: T[], weight: (x: T) => number): T | undefined {
  const w = a.map(weight)
  let r = Math.random() * w.reduce((x, y) => x + y, 0)
  return a.find((_, i) => (r -= w[i]) <= 0)
}

/** Three from the profile (one of them, when there is one left, with a page of ours), one by a link, one from the wiki, one for no reason. */
const HAND = ['own', 'wiki', 'taste', 'link', 'taste', 'chance'] as const
/** The place in the hand is kept between visits: a short visit would otherwise always start over and never reach the last cards. */
const dealing = () => getNote('profile.turn', 0) % HAND.length
export function next(): Pick | 'wiki' | null {
  if (!files) return null
  const sig = signals()
  const w = leaning(sig)
  if (!sig.size || ![...w.values()].some((v) => v > 0)) return null
  const at = dealing()
  setNote('profile.turn', at + 1)
  // with one or two files to go by, one of the two turns for taste goes to chance: there is not enough to say yet
  const kind = at === 4 && sig.size < 3 ? 'chance' : HAND[at]
  if (kind === 'wiki') return 'wiki'
  const now = Date.now()
  const shown = Object.fromEntries(Object.entries(getNote<Record<string, number>>('profile.shown', {})).filter(([, t]) => now - t < WEEK))
  const seen = getMine().seen
  const mild = (f: FileRow) => live.some((s) => s.id === f.id) || !caresOf(f).some((c) => c !== 'insect')
  const fav = getMine().fav
  // a file we can say something of our own about is a better signal than a list of themes
  // not the same file of theirs as the reason, alert after alert
  const lately = getNote<string[]>('profile.by', [])
  // nor the same theme: the ones named in the last alerts count for less
  const heard = getNote<string[]>('profile.heard', [])
  const fresh = (t: string) => (heard.includes(t) ? 0.4 : 1)
  const open = files.rows.filter((f) => !seen[f.id] && !fav.includes(f.id) && !shown[f.id] && f.rating > 60 && mild(f) && (f.id !== '4666' || yuleNight()))
  const score = (f: FileRow) => (f.tags.reduce((a, t) => a + (w.get(t) ?? 0) * ((w.get(t) ?? 0) > 0 ? fresh(t) : 1), 0) / Math.sqrt(f.tags.length + 2)) * Math.min(1, 0.45 + f.rating / 700) * (told(f.id) ? 1 : 0.4)
  const give = (f: FileRow | undefined, why?: Text, themes?: string[]) => {
    if (!f) return null
    setNote('profile.shown', { ...shown, [f.id]: now })
    return card(f, why, themes)
  }
  const near = (from: FileRow[], n: number) => {
    const top = from.map((f) => ({ f, s: score(f) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n)
    const f = draw(top, (x) => x.s ** 2)?.f
    if (!f) return null
    // the file of the visitor's that has most to do with this one, and what they share
    const by = [...sig].map(([id, v]) => ({ id, t: (files!.byId.get(id)?.tags ?? []).filter((t) => named(t) && f.tags.includes(t) && (w.get(t) ?? 0) > 0).sort((a, b) => idf.get(b)! * fresh(b) - idf.get(a)! * fresh(a)), v })).filter((x) => x.t.length).map((x) => ({ ...x, s: x.t.reduce((a, t) => a + idf.get(t)!, 0) * Math.sqrt(x.v) * (lately.includes(x.id) ? 0.15 : 1) })).sort((a, b) => b.s - a.s)[0]
    if (!by) return give(f)
    setNote('profile.by', [by.id, ...lately.filter((x) => x !== by.id)].slice(0, 4))
    const t = by.t.slice(0, 2)
    setNote('profile.heard', [...t, ...heard.filter((x) => !t.includes(x))].slice(0, 4))
    const n1 = seen[by.id]?.n ?? 0
    const kept = getMine().fav.includes(by.id)
    // six ways of saying it, in turn, so that two alerts in a row never sound the same
    const said = getNote('profile.say', 0)
    setNote('profile.say', (said + 1) % 6)
    const line = (L: Lang) => {
      const c = list(t.map((k) => say(k, L)), L)
      const id = `SCP-${by.id}`
      if (L === 'en') {
        const did = kept ? `${id} is in your folder` : n1 > 2 ? `You keep going back to ${id}` : n1 > 1 ? `You have been to ${id} twice` : `You read ${id}`
        return [`${did}. In common: ${c}.`, `Remember ${id}? In both files: ${c}.`, `${did}. What ties the two: ${c}.`, `If ${id} stayed with you, here is another one with this: ${c}.`, `It goes on the same shelf as ${id}: ${c}.`, `Whoever filed ${id} would look twice at this one. Reason: ${c}.`][said]
      }
      const did = kept ? `O ${id} está na sua pasta` : n1 > 2 ? `Você sempre volta ao ${id}` : n1 > 1 ? `Você já foi duas vezes ao ${id}` : `Você leu o ${id}`
      return [`${did}. Em comum: ${c}.`, `Lembra do ${id}? Nas duas fichas: ${c}.`, `${did}. O que liga os dois: ${c}.`, `Se o ${id} ficou na sua cabeça, este também tem isto: ${c}.`, `Fica na mesma estante do ${id}: ${c}.`, `Quem arquivou o ${id} olharia duas vezes para este. Motivo: ${c}.`][said]
    }
    return give(f, t.length ? { en: line('en'), 'pt-BR': line('pt-BR') } : undefined, t)
  }
  if (kind === 'link') {
    const last = Object.entries(seen).sort((a, b) => b[1].at - a[1].at).slice(0, 3).map(([id]) => files!.byId.get(id)).filter((f): f is FileRow => !!f)
    for (const l of last) {
      const f = draw(open.filter((o) => l.refs.includes(o.id) || o.refs.includes(l.id)), (o) => o.rating)
      // the visited file names this one, or this one names it
      const names = f && l.refs.includes(f.id)
      if (f) return give(f, turned('link', names ? [
        [`The file on SCP-${l.id}, which you opened, mentions this one.`, `A ficha do SCP-${l.id}, que você abriu, cita este.`],
        [`You passed by this number while reading SCP-${l.id}.`, `Você passou por este número lendo o SCP-${l.id}.`],
        [`SCP-${l.id} talks about this one. Go and see what it was about.`, `O SCP-${l.id} fala deste aqui. Vá ver do que se tratava.`],
      ] : [
        [`This file mentions SCP-${l.id}, which you opened.`, `Esta ficha cita o SCP-${l.id}, que você abriu.`],
        [`You know SCP-${l.id}. It turns up again in this one.`, `Você conhece o SCP-${l.id}. Ele aparece de novo nesta ficha.`],
        [`Somebody in this file has heard of SCP-${l.id}. So have you.`, `Alguém nesta ficha já ouviu falar do SCP-${l.id}. Você também.`],
      ]))
    }
  }
  if (kind === 'chance') return give(draw(open, (f) => Math.sqrt(f.rating)), turned('luck', [
    ['No reason at all. The monitor just picked it up.', 'Sem motivo nenhum. O monitor só captou.'],
    ['This one was picked without a look at what you like.', 'Este foi escolhido sem olhar do que você gosta.'],
    ['Drawn at random from the whole archive.', 'Sorteado do arquivo inteiro.'],
    ['It was the loudest thing on the line at this moment, and that is all we know.', 'Era o que mais fazia barulho na linha agora, e é só isso que sabemos.'],
  ]))
  if (kind === 'own') {
    const mine = near(open.filter((f) => live.some((s) => s.id === f.id)), 6)
    if (mine) return mine
  }
  return near(open, 40) ?? give(draw(open, (f) => f.rating))
}
