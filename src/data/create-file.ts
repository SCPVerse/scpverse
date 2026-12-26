// P28: from what the visitor drew and answered to the sentences of a file. Every sentence has an id, so that the
// visitor can rewrite it, cut it or black out words in it, and find it changed when they come back.
import { getLang, type Lang } from '../i18n'
import type { Op } from '../views/create-ink'
import { DOES, RISKS, THINGS, WHENS, WHERES } from './create'
import { CLASSES } from './files'
import { ACTS, actOf, KINDS, testOf, type P } from './create-lab'

/** The five picks of the first version of this page. Still kept, still readable. */
export interface Old { n: number; name: string; a: string; b: string; c: string; d: string; e: string }
export interface Entry { id: string; a: string; b?: string; act?: string; x?: string; more?: string }
export interface Thing {
  v: 2
  n: number
  name: string
  /** Index into CLASSES; 9 is Pending. */
  cls: number
  why: string
  /** The class before the last change. */
  was?: number
  ops: Op[]
  feel: string
  what: string
  log: Entry[]
  /** Inherited from the two it was made of. */
  got?: string[]
  pa?: [number, number]
  blend?: string
  old?: Old
  /** Sentences rewritten, cut, added and words blacked out, by sentence id. */
  ed: Record<string, string>
  cut: string[]
  own: { id: string; sec: Sec; t: string }[]
  bar: Record<string, number[]>
}
export type Sec = 'con' | 'des' | 'log' | 'add'
export interface Line { id: string; sec: Sec; t: string; label?: string }
export const SECS: Record<Sec, P> = {
  con: ['Special containment procedures', 'Procedimentos especiais de contenção'],
  des: ['Description', 'Descrição'],
  log: ['Test log', 'Registro de testes'],
  add: ['Addendum', 'Adendo'],
}
export const fresh = (n = 1000 + Math.floor(Math.random() * 9000)): Thing => ({ v: 2, n, name: '', cls: 9, why: '', ops: [], feel: '', what: '', log: [], ed: {}, cut: [], own: [], bar: {} })

/** First letter up, one full stop at the end; nothing else of the visitor's text changes. */
export const tidy = (s: string) => {
  const t = s.replace(/\s+/g, ' ').trim()
  if (!t) return ''
  const up = t.replace(/^(["“'(]?)(\p{Ll})/u, (_, a: string, b: string) => a + b.toUpperCase())
  return /[.!?…”"]$/.test(up) ? up : `${up}.`
}
/** The same, but as the end of a sentence that already began. */
const rest = (s: string) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return /[.!?…”"]$/.test(t) ? t : `${t}.`
}
const bare = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/\.$/, '')

/** The follow-up answer, in the voice of the clerk. */
const MORE: Record<string, P> = {
  float: ['What makes it come down: {x}.', 'O que faz descer: {x}.'], copy: ['Known flaw of the copies: {x}.', 'Defeito conhecido das cópias: {x}.'], sneak: ['Where it ends up: {x}.', 'Onde vai parar: {x}.'],
  grow: ['When it stops: {x}.', 'Quando para: {x}.'], shrink: ['What it seems to hide from: {x}.', 'Do que parece se esconder: {x}.'], erase: ['What is left in the place: {x}.', 'O que fica no lugar: {x}.'],
  sing: ['Who recognised the song: {x}.', 'Quem reconheceu a música: {x}.'], hum: ['When it is silent: {x}.', 'Quando fica em silêncio: {x}.'], shake: ['Probable reason: {x}.', 'Motivo provável: {x}.'],
  glow: ['Visible only in this light: {x}.', 'Visível só com esta luz: {x}.'], weep: ['Effect on whoever dries it: {x}.', 'Efeito em quem enxuga: {x}.'], breathe: ['What it breathes out: {x}.', 'O que solta ao respirar: {x}.'],
  look: ['Whom it prefers: {x}.', 'Quem ele prefere: {x}.'], rewind: ['Lost in those minutes: {x}.', 'Perdido nesses minutos: {x}.'], none: ['Who disagrees with this result: {x}.', 'Quem discorda deste resultado: {x}.'],
}
export const acts = (t: Thing) => [...new Set([...(t.got ?? []), ...t.log.map((e) => e.act).filter((x): x is string => !!x)])]
export const base = (id: string) => id.replace(/\d+$/, '')
export const number = (t: Pick<Thing, 'n'>, L: Lang) => `${L === 'en' ? 'Proposal' : 'Proposta'} ${t.n}`
export const nameOf = (t: Thing, L: Lang) => t.name.trim() || (t.old ? oldName(t.old, L) : L === 'en' ? 'No name' : 'Sem nome')

function oldName(m: Old, L: Lang): string {
  const a = THINGS.find((x) => x.id === m.a) ?? THINGS[0]
  return m.name.trim() || `${a.the[L === 'en' ? 0 : 1]} ${L === 'en' ? 'of case' : 'número'} ${m.n % 100}`
}

/** `body` is what the drawing shows, already in words. */
export function lines(t: Thing, L: Lang, body: P[]): Line[] {
  const i = L === 'en' ? 0 : 1
  const out: Line[] = []
  const add = (sec: Sec, id: string, s: string, label?: string) => s.trim() && out.push({ id, sec, t: s, label })
  // the first version already says in its own words what the thing does
  const seen = acts(t).filter((a) => !(t.old && a === DID[t.old.b] && !t.log.some((e) => e.act === a)))
  const kind = KINDS.find((k) => k.c === t.cls)
  const en = L === 'en'
  // how to keep it
  if (kind) add('con', 'con.cls', kind.keep[i])
  seen.slice(0, 4).forEach((a) => add('con', `con.${a}`, actOf(a)?.keep[i] ?? ''))
  if (t.log.some((e) => e.id === 'guard')) add('con', 'con.guard', testOf('guard').keep![i])
  const slip = t.log.find((e) => e.id === 'slip')
  if (slip?.b) add('con', 'con.slip', tidy(slip.b))
  // the old picks, in the words they had
  const o = t.old
  if (o) {
    const a = THINGS.find((x) => x.id === o.a) ?? THINGS[0]
    const b = DOES.find((x) => x.id === o.b) ?? DOES[0]
    const c = WHENS.find((x) => x.id === o.c) ?? WHENS[0]
    const d = RISKS.find((x) => x.id === o.d) ?? RISKS[0]
    const e = WHERES.find((x) => x.id === o.e) ?? WHERES[0]
    if (!kind) add('con', 'con.cls', d.keep[i])
    add('con', 'con.o1', b.keep[i])
    add('con', 'con.o2', c.keep[i])
    add('des', 'des.o1', `${number(t, L)} ${en ? 'is' : 'é'} ${a.is[i]}.`)
    add('des', 'des.o2', `${a.the[i]} ${b.does[i]}. ${c.when[i]}`)
    add('des', 'des.o3', e.found[i])
  }
  // what it is
  if (t.pa) add('des', 'des.pa', en ? `Made of proposals ${t.pa[0]} and ${t.pa[1]}, left on the same table.` : `Feito das propostas ${t.pa[0]} e ${t.pa[1]}, deixadas na mesma mesa.`)
  add('des', 'des.what', tidy(t.what))
  if (t.ops.length) body.forEach((s, k) => add('des', `des.b${k}`, s[i]))
  seen.forEach((a) => add('des', `des.${a}`, actOf(a)?.does[i] ?? ''))
  t.log.forEach((e) => e.act && e.more?.trim() && add('des', `more.${e.act}`, (MORE[e.act]?.[i] ?? '{x}.').replace('{x}', () => bare(e.more!))))
  const night = t.log.find((e) => e.id === 'alone')
  if (night?.b) add('des', 'des.want', en ? `What it wants, as far as the staff can tell: ${bare(night.b)}.` : `O que ele quer, até onde a equipe entendeu: ${bare(night.b)}.`)
  if (t.blend?.trim()) add('des', 'des.blend', tidy(t.blend))
  // what was tried
  let n = 0
  t.log.forEach((e) => {
    const k = base(e.id)
    if (k === 'slip') return
    const d = testOf(k)
    const label = `${en ? 'Test' : 'Teste'} ${++n}, ${d.name[i].toLowerCase()}`
    if (k === 'ask') {
      add('log', `${e.id}.a`, `${en ? 'Question' : 'Pergunta'}: “${e.a.trim()}”`, label)
      if (e.b) add('log', `${e.id}.b`, `${en ? 'Answer' : 'Resposta'}: “${e.b.trim()}”`)
    } else if (k === 'yours') {
      add('log', `${e.id}.a`, tidy(e.a), label)
      if (e.b) add('log', `${e.id}.b`, `${en ? 'Result' : 'Resultado'}: ${rest(e.b)}`)
    } else {
      add('log', `${e.id}.s`, d.set[i], label)
      add('log', `${e.id}.a`, `${en ? 'Result' : 'Resultado'}: ${rest(e.a)}`)
    }
  })
  // what is written at the end
  if (t.feel.trim()) add('add', 'add.feel', en ? `The crate came at night, with no sender. Whoever opened it wrote, before looking inside: “${bare(t.feel)}.”` : `A caixa chegou à noite, sem remetente. Quem abriu anotou, antes de olhar para dentro: “${bare(t.feel)}.”`)
  if (slip) add('add', 'add.slip', en ? `Incident on the first day: ${bare(slip.a)}.` : `Incidente do primeiro dia: ${bare(slip.a)}.`)
  if (t.was !== undefined && t.why) add('add', 'add.cls', en ? `Object class changed from ${CLASSES[t.was]} to ${CLASSES[t.cls]}. Reason given: ${bare(t.why)}.` : `Classe do objeto alterada de ${CLASSES[t.was]} para ${CLASSES[t.cls]}. Motivo informado: ${bare(t.why)}.`)
  if (t.pa) add('add', 'add.pa', en ? `Proposals ${t.pa[0]} and ${t.pa[1]} are back on their shelves every morning. Nobody puts them there.` : `As propostas ${t.pa[0]} e ${t.pa[1]} amanhecem de volta na prateleira todos os dias. Ninguém as coloca lá.`)
  const lastAct = seen[seen.length - 1]
  if (lastAct) add('add', 'add.note', actOf(lastAct)?.note[i] ?? '')
  t.own.forEach((x) => out.push({ id: x.id, sec: x.sec, t: x.t }))
  return out.filter((x) => !t.cut.includes(x.id)).map((x) => (t.ed[x.id] === undefined ? x : { ...x, t: t.ed[x.id] }))
}
export const words = (s: string) => s.split(/(\s+)/)
/** The sentence as it is read by others: black where it was blacked out. */
export const barred = (t: Thing, x: Line) => {
  const b = t.bar[x.id]
  return b?.length ? words(x.t).map((w, k) => (b.includes(k) ? '█'.repeat(Math.max(2, Math.min(12, w.length))) : w)).join('') : x.t
}

const sh = (h: string, m: string, x: number, y: number, s: number, r = 0, mir = false): Op => ({ k: 'h', h, t: m, x, y, s, r, ...(mir ? { m: 1 as const } : {}) })
/** Drawings for the anomalies made before there was anything to draw with. */
const LOOK: Record<string, Op[]> = {
  door: [sh('door', 'wood', 240, 240, 300)],
  phone: [sh('tube', 'metal', 240, 330, 170), sh('ball', 'cloth', 240, 170, 220), sh('box', 'metal', 240, 190, 100)],
  cat: [sh('tail', 'fur', 350, 300, 120), sh('leg', 'fur', 285, 390, 80, 0, true), sh('egg', 'fur', 240, 290, 200), sh('cone', 'fur', 285, 128, 58, 12, true), sh('ball', 'fur', 240, 180, 130), sh('eye', 'fur', 268, 175, 38, 0, true)],
  room: [sh('house', 'wood', 240, 240, 270), sh('door', 'cloth', 240, 310, 120)],
  song: [sh('blob', 'night', 240, 260, 230), sh('mouth', 'skin', 240, 260, 110)],
  lake: [{ k: 's', c: 7, w: 120, p: [110, 330, 200, 310, 300, 335, 370, 325] }, sh('ball', 'water', 240, 300, 180)],
  book: [sh('book', 'paper', 240, 240, 270)],
  tree: [sh('tube', 'wood', 240, 350, 170), sh('blob', 'fur', 240, 190, 260), sh('leaf', 'water', 320, 170, 110, 0, true)],
  neighbour: [sh('leg', 'cloth', 275, 390, 110, 0, true), sh('egg', 'cloth', 240, 270, 190), sh('hand', 'skin', 355, 260, 80, 30, true), sh('ball', 'skin', 240, 130, 110)],
  star: [sh('star', 'night', 240, 240, 290)],
}
const DID: Record<string, string> = { copy: 'copy', move: 'sneak', back: 'rewind', grow: 'grow', forget: 'erase', calm: 'breathe', favour: 'look', truth: 'hum', lead: 'glow' }
/** Reads anything the folder may hold: this version, or the first one. Returns null for what is not a file at all. */
export function read(x: unknown): Thing | null {
  if (!x || typeof x !== 'object') return null
  const o = x as Partial<Thing> & Partial<Old>
  if (typeof o.n !== 'number') return null
  if (o.v === 2) return { ...fresh(o.n), ...(o as Thing) }
  if (typeof o.a !== 'string') return null
  const old = { n: o.n, name: String(o.name ?? ''), a: o.a, b: String(o.b), c: String(o.c), d: String(o.d), e: String(o.e) }
  return { ...fresh(o.n), name: old.name, cls: (RISKS.find((r) => r.id === old.d) ?? RISKS[0]).cls, ops: LOOK[old.a] ?? LOOK.star, got: DID[old.b] ? [DID[old.b]] : [], old }
}

/** "The fern grew": the verb belongs to what was put beside the thing, so the thing itself does nothing. */
const OTHER = /\b(fern|plant|leaf|leaves|clock|mirror|guard|samambaia|planta|folhas?|rel[óo]gio|espelho|guarda|vaso)\b(?!-)/gi
const ITSELF = /\b(it|ela|ele|objeto|object|coisa|thing|then|que|e|and)\b/i
function notIt(s: string, verb: number): boolean {
  const part = s.slice(0, verb).split(/[.,;:!?\n]/).pop()!
  const last = [...part.matchAll(OTHER)].pop()
  // only at the start of the clause ("the fern grew"), and with nobody else in between ("the fern and it grew")
  return !!last && /^\s*((the|a|an|o|a|um|uma|my|every|all|as|os|todas|minha)\s+)*$/i.test(part.slice(0, last.index)) && !ITSELF.test(part.slice(last.index! + last[0].length))
}

/** What the table should do with a sentence: the first thing it says, unless it says that it did not. `about` is what the sentence says of the guard, not of the thing. */
export function hear(said: string, about?: RegExp): string | null {
  // "some" and "come" are verbs of vanishing in Portuguese and nothing of the kind in English
  const s = getLang() === 'en' ? said.replace(/\b(some|come)\b/gi, (w) => '_'.repeat(w.length)) : said
  let best: [number, string] | null = null
  for (const a of ACTS) {
    const m = a.re.exec(s)
    if (!m || (about && about.exec(s)?.index === m.index)) continue
    if (a.id !== 'none' && /(\bnot|n[’']t|\bnever|\bn[ãa]o|\bnunca|\bnem)(\s+(se|me|a|o))?\s*$/i.test(s.slice(0, m.index))) continue
    // what vanished, or ran backwards, did so because of the thing
    if (a.id !== 'none' && a.id !== 'rewind' && !/van|dis|gone|some|sum/i.test(m[0]) && notIt(s, m.index)) continue
    const at = a.id === 'none' ? m.index + 1000 : m.index
    if (!best || at < best[0]) best = [at, a.id]
  }
  return best && best[1]
}
