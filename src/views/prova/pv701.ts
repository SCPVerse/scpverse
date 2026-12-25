// SCP-701, The Hanged King's Tragedy: the chapter "The Prompter", on trial at #/prova/701. The story and what the hand
// does are in pesquisa/capitulos/701.md; this file is the desk of it: who enters, who forgets, what was whispered.
// Boots and boards: pv701-boots.ts, pv701-stage.ts. The book: pv701-book.ts. The pencil: pv701-hand.ts. Words: pv701-words.ts.
import './pv701.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { hush as quiet, voice, type Line } from '../../audio/samples'
import { scpById, scps } from '../../data/scps'
import type { Lang } from '../../i18n'
import * as A from './pv701-sound'
import { Stage } from './pv701-stage'
import { KINDS } from './pv701-boots'
import { Book, type Box, type Marks } from './pv701-book'
import { graphite, measure, write } from './pv701-hand'
import { END, ME, ROW, SAY, SOUP, UI, x, type PageId, type SayKey, type Text, type Who } from './pv701-words'

// Until the coordinator writes 701 into src/data/scps.ts, the page brings its own line. It goes away by itself then.
if (!scpById('701')) scps.push({ id: '701', cls: 'euclid', author: 'tinwatchman', route: null, site: null, name: x('The Hanged King’s Tragedy', 'A Tragédia do Rei Enforcado'), hook: x('A play in five acts. Sometimes the actors leave the script and swear nothing has changed.', 'Uma peça em cinco atos. Às vezes os atores saem do texto e juram que nada mudou.') })

const SAVE = 'pv701.save', ENDS = 'pv701.ends'
type EndKey = 'ink' | 'bell' | 'none'
/** `p`: the lines this person gave her in pencil. */
interface State { m: Marks; bob: string; l: Lang; ink: number; p?: string[] }
interface Save { n: 1 | 2 | 3; s: Partial<Record<2 | 3, State>>; last?: EndKey; mine?: number[] }
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T
/** Reasons for a scene to stop halfway. */
const LEFT = Symbol('left'), RUNG = Symbol('rung')
const VOW = /[aeiouyáàâãéêíóôõúü]/i
/** Rough syllables, enough to walk along a word. */
function syl(w: string): string[] {
  const o: string[] = []; let s = ''
  for (let i = 0; i < w.length; i++) { s += w[i]; if (VOW.test(w[i]) && !(w[i + 1] && VOW.test(w[i + 1])) && /[a-zà-ü]/i.test(w[i + 1] ?? '') && w.slice(i + 1).split('').some((c) => VOW.test(c))) { o.push(s); s = '' } }
  if (s) o.push(s)
  return o.length ? o : [w]
}
const bare = (w: string) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')
const strip = (w: string) => bare(w).toLowerCase()
/** Words of the first page that both of them have recorded, one by one. */
const NOUNS: Record<string, Text> = { hall: x('hall', 'sala'), table: x('table', 'mesa'), throne: x('throne', 'trono'), cook: x('cook', 'cozinheiro'), soup: x('soup', 'sopa'), dog: x('dog', 'cachorro'), brother: x('brother', 'irmão'), earth: x('earth', 'terra'), house: x('house', 'casa'), cold: x('cold', 'frio'), chair: x('chair', 'cadeira'), trumpets: x('trumpets', 'trombetas'), doves: x('doves', 'pombas'), thirst: x('thirst', 'sede'), cup: x('cup', 'taça'), king: x('king', 'rei') }

function mount(ctx: PageCtx) {
  const { main, L } = ctx, calm = ctx.reduced
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const u = (k: keyof typeof UI) => UI[k][L]
  const room = $('.pt'), cv = $<HTMLCanvasElement>('.pt-cv'), says = $('.pt-says'), card = $('.pt-card'), lip = $('.pt-lip'), told = $('.pt-told'), mineB = $<HTMLButtonElement>('.pt-mine'), bellB = $<HTMLButtonElement>('.pt-bell'), torch = $('.pt-torch'), pen = $('.pt-pencil'), over = $('.pt-over'), title = $('.pt-title'), live = $('.pt-live')
  const stage = new Stage(cv, calm)

  // ---- what is remembered
  const blank = (): State => ({ m: { pen: { c2: { t: 'Zulmira', w: [0, 1, -1, 1] }, c3: { t: 'Breno', w: [1, 0, 1] }, c4: { t: 'Dalva', w: [0, -1, 1] }, c5: { t: 'Nestor', w: [1, 0, 0, 1] } }, cut: {} }, bob: SOUP[L], l: L, ink: 0 })
  /** Written in the other language: the same lines, in this one, by the same hand. */
  const mine = (s: State): State => {
    if (s.l === L) return s
    for (const [k, p] of Object.entries(s.m.pen)) { const r = ROW.get(k.replace(/s$/, '')); if (k[0] === 'c' || !r) continue; p.t = k.endsWith('s') ? r.sub!.t[L] : r.pen?.[L] ?? Object.values(NOUNS).find((n) => n[s.l] === p.t)?.[L] ?? SOUP[L]; p.l = L }
    s.bob = s.m.pen.a7?.t ?? SOUP[L]; s.l = L
    return s
  }
  const save = getNote<Save>(SAVE, { n: 1, s: {} })
  const keep = () => setNote(SAVE, save)
  let st = blank()
  const book = new Book($('.pt-book'), L, st.m, calm)
  const load = (s: State) => { st = s; book.m.pen = s.m.pen; book.m.cut = s.m.cut; s.m = book.m; if (book.w) book.render() }

  // ---- one clock for everything, so a scene can wait, be left, or be stopped by the bell
  let T = 0, speed = 1, dead = false, on = false, rush = false
  type W = { at: number; test?: () => boolean; ok: (v: boolean) => void; no: (e: unknown) => void }
  let waits: W[] = []
  const wait = (s: number) => new Promise<boolean>((ok, no) => (dead ? no(LEFT) : waits.push({ at: T + s, ok, no })))
  /** True when it happened, false when it took too long. */
  const until = (test: () => boolean, max = 1e9) => new Promise<boolean>((ok, no) => (dead ? no(LEFT) : waits.push({ at: T + max, test, ok, no })))
  const stopAll = (why: symbol) => { const w = waits; waits = []; w.forEach((q) => q.no(why)) }
  const bg = (p: Promise<unknown>) => void p.catch(() => {})
  ctx.onEnd(() => { dead = true; stopAll(LEFT); quiet(); band?.(); cancelAnimationFrame(raf) })

  // ---- words above the boots
  interface Bub { el: HTMLElement; who: Who; off: number; w: number; words: string }
  const bubs = new Map<string, Bub>()
  function bubble(who: Who, how: 'play' | 'talk' | 'all', low = false): Bub {
    const slot = who === 'z' ? 'z' : 'o'
    bubs.get(slot)?.el.remove()
    const el = document.createElement('p')
    el.className = `pt-say is-${slot} is-${how}${low ? ' is-low' : ''}`; el.style.setProperty('--c', KINDS[who].say)
    says.append(el)
    const b = { el, who, off: 1e9, w: 0, words: '' }
    bubs.set(slot, b)
    return b
  }
  const add = (b: Bub, s: string) => { b.el.append(s); b.words += s; b.w = 0; b.off = 1e9 }
  const place = () => {
    for (const [k, b] of bubs) {
      if (T > b.off) { b.el.classList.add('is-off'); if (T > b.off + 0.5) { b.el.remove(); bubs.delete(k); continue } }
      b.w ||= b.el.offsetWidth
      const p = stage.p(b.who), c = b.el.classList.contains('is-all') ? stage.W / 2 : stage.sx(p.x, p.z)
      b.el.style.transform = `translate(${Math.round(Math.max(10, Math.min(stage.W - b.w - 10, c - b.w / 2)))}px, 0)`
    }
  }
  const hushSay = () => { for (const b of bubs.values()) b.off = Math.min(b.off, T) }
  let line: Line | null = null
  const panOf = (w: Who) => stage.pan(stage.p(w))
  /** One word out loud, syllable by syllable. */
  async function word(b: Bub, w: string, i: number, o: { slow?: number; mute?: () => boolean; low?: boolean; far?: boolean; all?: boolean; last?: boolean; tail?: string }) {
    const parts = syl(w), d = o.slow ?? 0.15
    if (b.words) add(b, ' ')
    for (const [k, s] of parts.entries()) {
      add(b, s)
      if (!o.mute?.()) { if (o.all) A.chorus(i + k, !!o.last); else A.syllable(b.who as 'z', i + k, !!o.last && k === parts.length - 1, { low: o.low, far: o.far, pan: panOf(b.who) }) }
      if (!rush) await wait(d)
    }
    if (!rush && /[.:?!]/.test(w)) await wait(d * 1.7); else if (!rush && /[,;]/.test(w)) await wait(d)
  }
  /** Somebody talks. */
  async function say(k: SayKey, o: { hold?: number; stay?: boolean } = {}) {
    const s = SAY[k] as (typeof SAY)[SayKey] & { low?: boolean; far?: boolean }, t = s.t[L], b = bubble(s.w, 'talk', s.low || s.far)
    live.textContent = `${{ z: 'Zulmira', b: 'Breno', h: 'Heitor', m: '' }[s.w]}${s.w === 'm' ? '' : ': '}${t}`
    rush = false; line = null
    let secs = 0
    void voice(`701.${k}`, { through: s.far ? 'far' : 'dry', pan: panOf(s.w), vol: s.low ? 0.75 : 1 }).then((v) => { if (dead) return v.stop(); line = v; if (v.on) secs = T + v.seconds })
    stage.p(s.w).bobTo = 0.012
    const n = t.split(' ').reduce((a, w) => a + syl(w).length + (/[.,:?!]/.test(w) ? 1.2 : 0), 0)
    let i = 0
    await wait(0.06)
    const slow = secs ? Math.min(0.24, (secs - T) / n) : s.low ? 0.135 : 0.122
    try { for (const w of t.split(' ')) { await word(b, w, i, { slow, mute: () => !!line?.on, low: s.low, far: s.far }); i += syl(w).length; stage.p(s.w).bobTo = i % 3 ? 0.004 : 0.012 } } finally { stage.p(s.w).bobTo = 0 }
    if (!rush && secs > T) await until(() => rush, secs - T)
    if (rush) (line as Line | null)?.stop()
    await until(() => rush, o.hold ?? (rush ? 0.2 : 0.75 + n * 0.012))
    b.off = o.stay ? T + 60 : Math.min(b.off, T + 0.5); rush = false
  }
  /** Somebody reads the play. The words light up in the book as they are said. */
  async function verse(row: string, who: 'z' | 'b', o: { pen?: boolean; from?: number; to?: number; all?: boolean; more?: boolean; slow?: number; hold?: number; key?: string; keepOn?: boolean } = {}) {
    const ws = o.pen ? book.line(row, true).map((q) => ({ t: q.t, box: '' })) : book.words(row)
    const list = o.pen && !ws.length ? (ROW.get(row)!.pen?.[L] ?? st.bob).split(' ').map((t) => ({ t, box: '' })) : ws
    const a = o.from ?? 0, z = o.to ?? list.length, b = (o.more && bubs.get(who === 'z' ? 'z' : 'o')) || bubble(who, o.all ? 'all' : 'play')
    b.off = 1e9
    if (!o.more) live.textContent = list.slice(a, z).map((q) => q.t).join(' ')
    line = null
    const key = o.key ?? (a === 0 && z === list.length ? `${o.pen ? (who === 'b' && row[0] === 'd' ? 'c' : 'p') : who === 'b' && row === 'a5' ? 'c' : 'v'}.${row}` : '')
    let n0 = 0
    if (key) void voice(`701.${key}`, { pan: panOf(who), over: o.all }).then((v) => { if (dead) return v.stop(); line = v })
    let i = 0
    await wait(0.05)
    const nS = list.slice(a, z).reduce((q, w) => q + syl(w.t).length + 0.6, 0), v = line as Line | null
    const slow = v?.on ? Math.min(0.28, v.seconds / nS) : o.slow ?? 0.165
    for (let k = a; k < z; k++) {
      const at = list[k].box ? book.box(list[k].box!, n0++, true) : book.box(row, k, !!o.pen)
      if (at) book.say(at)
      rush = false
      await word(b, list[k].t, i, { slow, mute: () => !!line?.on, all: o.all, last: k === z - 1 })
      i += syl(list[k].t).length
    }
    await wait(o.hold ?? 0.45)
    if (!o.keepOn) b.off = T + 0.7
  }
  async function show(t: Text, s = 2.6) { card.textContent = t[L]; live.textContent = t[L]; card.classList.add('is-on'); await until(() => rush, s); rush = false; card.classList.remove('is-on'); await wait(0.4) }

  // ---- the finger: what is under it is whispered, one word after another, no faster than a person can
  let head: Box | null = null, nextAt = 0, stray = 0, press = 0, seen = 0, inked = -1, lastWord = 0
  let ear: ((b: Box) => void) | null = null
  /** For the tests: the line somebody is waiting for, and who has the air at the end. */
  let asks = '', theirsNow = false, saidNow: string[] = []
  /** Which words may be whispered now. */
  let only: ((b: Box) => boolean) | undefined
  function emit(b: Box) {
    if (head) book.glow(head, 'said')
    head = b; lastWord = T
    const n = syl(b.t).length
    nextAt = T + 0.07 + n * 0.115
    A.breath(n)
    book.glow(b, 'now')
    told.textContent = bare(b.t); lip.classList.add('is-told')
    if (book.rake > 0.5 && b.pen) { book.hot.set(b.row, Math.max(book.hot.get(b.row) ?? 0, b.x + b.w)); A.pencil(12) }
    ear?.(b)
  }
  function finger() {
    const f = book.finger
    if (book.task) inked = press
    if (press === inked) seen = press
    if (book.task || !on || (f.down && press === inked)) return
    if (!f.down) { if (press && seen !== press) { const b = f.key ? book.boxes[book.cur] : book.hit(f.x, f.y, only); seen = press; if (b) emit(b) } if (T - lastWord > 0.5) { if (head) book.glow(head, 'said'); lip.classList.remove('is-told') } return }
    const b = f.key ? book.boxes[book.cur] : book.hit(f.x, f.y - (f.touch ? 5 : 0), only)
    if (!b) return
    if (seen !== press) { if (T - f.since > 0.13) { seen = press; stray = 0; emit(b) } return }
    if (T < nextAt || !head) return
    const same = b.row === head.row && b.pen === head.pen
    const to = f.key ? 99 : b.i
    if (same && to > head.i) { const q = book.box(head.row, head.i + 1, head.pen); if (q) { emit(q); if (f.key) book.sit(q) } stray = 0 }
    else if (!same || to < head.i - 1) { stray ||= T; if (T - stray > (same ? 0.4 : 0.2)) { stray = 0; emit(b) } }
    else stray = 0
  }

  // ---- she forgets
  interface Got { how: 'ink' | 'pen' | 'odd' | 'none'; t: string }
  /**
   * A hole in a line. `need`: how many words bring the rest back to her; 99 means she has to be given all of it.
   * She says what she is given, right or wrong, and goes on from there.
   */
  async function hole(row: string, o: { need: number; hints: SayKey[]; pen?: boolean; every?: number; more?: boolean; voiceKey?: string; /** Words whispered before she got to the hole. */ given?: Box[] }): Promise<Got> {
    const r = ROW.get(row)!, from = r.gap ?? 0, inkN = book.words(row).length, penN = o.pen ? book.line(row, true).length || 99 : 99
    const given: Box[] = o.given ?? []; let asking = false, busy = false, how: Got['how'] | null = null, b: Bub | null = o.more ? bubs.get('z') ?? null : null, said = 0, clip: Line | null = null, run = 0, runOf = ''
    // an answer to what she has just asked cuts the asking short
    ear = (q) => { given.push(q); if (asking) rush = true }
    asks = row; if (!given.length) { head = null; book.clear(); stage.tap('z', 2) }
    let quietFor = 0, hint = 0, was = T
    const every = o.every ?? (calm ? 9 : 6.5)
    const talk = async () => {
      busy = true
      while (said < given.length && !how) {
        const q = given[said++], target = q.row === row && (!q.pen ? q.i >= from : !!o.pen), last = said > 1 ? given[said - 2] : null
        if (!b || b.off < 1e8) { b = bubble('z', 'play'); b.off = 1e9 }
        const follows = last && last.row === q.row && last.pen === q.pen && q.i === last.i + 1
        run = target ? (follows && runOf === `${q.row}${q.pen}` ? run + 1 : 1) : 0; runOf = `${q.row}${q.pen}`
        const N = q.pen ? penN : inkN, k0 = q.pen ? 0 : from
        if (target && run === 1 && q.i <= k0 + 1) void voice(`701.${q.pen ? 'p' : 'v'}.${row}${r.gap ? 'b' : ''}`, { pan: panOf('z') }).then((v) => { clip = v })
        else if (!target) { (clip as Line | null)?.stop(); clip = null; const w = Object.keys(NOUNS).find((n) => NOUNS[n][L] === strip(q.t)); if (w) void voice(`701.w.${w}`, { pan: panOf('z') }).then((v) => { clip = v }) }
        await wait(0.12)
        await word(b, q.t, said, { slow: 0.13, mute: () => !!clip?.on, last: q.i === N - 1 })
        if (target && (run >= Math.min(o.need, N - k0) || (q.i === N - 1 && (o.need < 99 || run >= (N - k0) * 0.7)))) {
          // and there it is: the rest comes by itself
          if (q.i < N - 1) await verse(row, 'z', { pen: q.pen, from: q.i + 1, more: true, key: clip?.on ? '-' : '', keepOn: true, slow: 0.135 })
          how = q.pen ? 'pen' : 'ink'
        }
      }
      busy = false
    }
    try {
      while (!how) {
        await wait(0.05)
        const dt = T - was; was = T
        if (said < given.length && !busy) await talk()
        if (how) break
        if (book.finger.down || busy) { quietFor = 0; continue }
        quietFor += dt
        const odd = given.some((q) => q.row !== row || (q.pen ? !o.pen : q.i < from))
        if (odd && quietFor > 0.7) { how = 'odd'; break }
        if (quietFor > every) { quietFor = 0; stage.tap('z', 3); if (!book.sees(pageHas(row))) book.go(pageHas(row)); if (hint < o.hints.length) { const h = o.hints[hint++]; if (hint > 1 && o.need === 1) book.say(book.box(row, from)); const keep = b; asking = true; await say(h, { hold: 0.5 }); asking = false; if (SAY[h].w === 'z' && keep) { b = null } } else how = 'none' }
      }
    } finally { ear = null; asks = '' }
    if ((how as Got['how'] | null) === 'pen') (st.p ??= []).push(row)
    await wait(0.25)
    if (b) (b as Bub).off = T + 1.3
    const t = given.slice(0, 5).map((q) => strip(q.t)).join(' ')
    return { how: how ?? 'none', t }
  }
  const pageHas = (row: string): PageId => ({ a: 'p1', b: 'p2', d: 'p3', e: 'p4', c: 'cast' } as Record<string, PageId>)[row[0]] ?? 'p1'
  /** The page they are on. The hand turns it; if it does not, a draught does. */
  async function need(p: PageId, s = 5) {
    if (book.sees(p)) { book.go(p); return }
    room.dataset.turn = LEAF.indexOf(p) > LEAF.indexOf(book.page) ? 'next' : 'prev'
    const ok = await until(() => book.sees(p), s)
    if (!ok) { book.go(p); await wait(0.6) }
    delete room.dataset.turn
  }
  const LEAF: PageId[] = ['cast', 'p1', 'p2', 'p3', 'p4', 'end']
  const strike = async (row: string, from: number, to: number, again: SayKey) => { let done = false; book.want({ k: 'strike', row, from, to, done: () => { done = true } }); while (!(await until(() => done, 14))) await say(again, { stay: true }); hushSay() }
  const writeIn = async (row: string, t: string, again?: SayKey) => { let done = false; book.want({ k: 'write', row, t, done: () => { done = true } }); while (!(await until(() => done, 16))) if (again) await say(again, { stay: true }); hushSay(); await wait(0.35) }

  // ---- the curtain and the bell
  let bellFor: 'none' | 'early' | 'end' = 'none', rings = 0, rungAt = -9
  const curtain = (down: boolean) => { stage.curtainTo = down ? 1 : 0; if (down !== stage.curtain > 0.99) A.cloth(down) }
  stage.onLand = () => { A.landed(); cap(x('the curtain lands', 'o pano bate no chão')) }
  function ring() {
    if (!on) return
    A.bell(); bellB.classList.remove('is-rung'); void bellB.offsetWidth; bellB.classList.add('is-rung')
    rings = T - rungAt < 2.6 ? rings + 1 : 1; rungAt = T
    if (bellFor === 'none') return
    if (rings === 1) { for (const p of stage.who.values()) if (p.on && p.z > 2 && p.still) p.bobTo = 0.02; ctx.later(300, () => { for (const p of stage.who.values()) p.bobTo = 0 }); return }
    rings = 0; stopAll(RUNG)
  }
  let nth = 1
  /** A scene that can be ruined: two rings, the curtain, somebody shouts, and it starts again. */
  async function act(go: () => Promise<void>) {
    for (;;) {
      bellFor = 'early'
      try { await go(); bellFor = 'none'; return } catch (e) {
        if (e !== RUNG) throw e
        bellFor = 'none'; ear = null; book.task = null; book.el.classList.remove('has-pencil'); quiet(); band?.(); band = null; hushSay()
        curtain(true); await wait(0.9)
        if (nth > 1) { A.boo(); cap(x('the house boos', 'a plateia vaia')) }
        const h = stage.p('h'); if (!h.on) h.put(2.4, 1.6)
        stage.walk('h', 0.7, 1.6); await wait(0.8)
        await say(nth > 1 ? 'hx2' : 'hx1')
        stage.walk('h', 2.6, 1.6); await wait(1)
      }
    }
  }
  let band: (() => void) | null = null
  const laughs = (k = 1, many = 5) => { A.laugh(k, many); cap(x('people laugh', 'risos')) }
  /** Boots that enjoy a joke. */
  const jolly = (ids: Who[]) => ids.forEach((id, i) => { for (let k = 0; k < 3; k++) bg(wait(0.1 + i * 0.07 + k * 0.24).then(() => { stage.p(id).bobTo = k % 2 ? 0 : 0.03 })); bg(wait(1.1).then(() => { stage.p(id).bobTo = 0 })) })
  const COURT: Who[] = ['z', 'b', 'd', 'n']
  function court(chairs = 2) {
    stage.p('z').put(0, 3.2, 0.35); stage.p('b').put(0.98, 3.3, -0.85); stage.p('d').put(-0.92, 3.6, 0.8); stage.p('n').put(-1.75, 3.9, 1); stage.p('f').on = false
    stage.chairs = [{ x: 0.42, z: 4.3, yaw: 0.2 }, { x: -0.55, z: 4.75, yaw: 0.05 }, { x: 1.35, z: 4.7, yaw: -0.3 }, { x: -1.35, z: 4.8, yaw: 0.25 }, { x: 1.95, z: 4.5, yaw: -0.5, c: '#4f5a35' }].slice(0, chairs)
    stage.table = true; stage.shadowTo = 0; stage.feather = null; stage.lightTo = 1
  }
  const away = () => { for (const p of stage.who.values()) p.on = false }

  // ================================================================ the rehearsal
  async function n1() {
    nth = 1; load(blank()); away(); book.go('p1', true); stage.curtain = 1; stage.curtainTo = 1; A.house.set(0)
    await show(UI.c1)
    court(1); stage.p('h').put(1.1, 2.35, -0.4)
    curtain(false); await wait(1.3)
    // the curtain may come down in the middle of all this: what was said before it is not said again
    const told = new Set<SayKey>()
    const tell = async (k: SayKey) => { if (told.has(k)) return; await say(k); told.add(k) }
    await act(async () => {
      court(1); stage.p('h').put(1.1, 2.35, -0.4); curtain(false)
      stage.walk('h', 0.45, 2.3, 0); await tell('h1')
      if (!st.m.cut.a5) { stage.walk('h', -0.6, 2.35, 0.6); await say('h2', { stay: true }); await strike('a5', 0, 99, 'h2') }
      if (!st.m.cut.a4) { stage.walk('h', 0.3, 2.3, 0); await say('h3', { stay: true }); await strike('a4', ROW.get('a4')!.sub!.from[L], 99, 'h3') }
      if (!st.m.pen.a4s) { bg(say('h3b', { stay: true })); await writeIn('a4s', ROW.get('a4')!.sub!.t[L], 'h3b') }
      stage.walk('h', 0.9, 2.35, -0.1); await tell('h4')
      // whoever rings the bell while he explains it has understood
      if (!told.has('h5')) { room.dataset.lit = 'bell'; told.add('h5'); await say('h5'); delete room.dataset.lit }
      stage.walk('h', 2.9, 2.5, 1.2)
      stage.walk('z', -0.12, 1.5, 0); await until(() => stage.p('z').still, 6)
      await tell('z1'); await tell('z2'); await tell('z3')
      stage.walk('z', 0, 3.2, 0.35); await until(() => stage.p('z').still, 6)
    })
    let ok = false, bob = '', go = 0, early: Box[] = []
    const read = new Set<string>()
    /** While she asks for a word, and until the next toast, any word is already an answer. */
    const listen = () => { early = []; head = null; book.clear(); ear = (q) => { early.push(q); rush = true } }
    const again = async () => { if (!early.length) await say('h10') }
    await act(async () => {
      delete room.dataset.lit; early = []
      court(1); stage.p('h').on = false; curtain(false); await need('p1')
      await tell('h6'); await wait(0.3)
      for (const r of ['a3', 'a4', 'a6']) if (!read.has(r)) { await verse(r, 'z'); read.add(r) }
      for (; go < 5 && !(ok && bob); go++) {
        if (go && !early.length) await wait(0.3)
        // a finger that only follows the line as she says it is not whispering yet
        ear = (q) => { if (early.length || (q.row === 'a7' && !q.pen ? q.i >= 6 : go > 0)) early.push(q) }
        // with a word already in her ear she goes straight to the toast
        await verse('a7', 'z', { from: early.length ? 4 : 0, to: 6, key: early.length ? 'v.a7c' : 'v.a7a', keepOn: true, hold: 0.1 })
        const g = await hole('a7', { need: 1, hints: ['zq', 'zq2', 'h7'], more: true, given: early })
        early = []
        if (g.how === 'ink') {
          if (!ok) { ok = true; await wait(0.3); await verse('a9', 'b'); await say('h8') } else if (!bob && go > 0) { listen(); await say('z7') }
          if (!bob) { if (go >= 3) { bob = SOUP[L]; const b = bubble('z', 'play'); await word(b, `${bob}!`, 0, {}); b.off = T + 1; laughs(); break } if (go === 0 || !asked) { asked = true; await say('z5'); listen(); await say('z6') } await again() }
        } else if (g.how === 'odd') {
          bob = g.t
          await wait(0.55)
          stage.stamp('b', 0.5); jolly(['b', 'd', 'n']); laughs(0.8, 4)
          await say('h9'); stage.stamp('z', 0.8); await say('z4'); laughs(1, 5); jolly(COURT)
          if (!ok) { listen(); await again() } else { await say('b1'); laughs(0.8, 4); jolly(['d', 'n', 'z']) }
        } else { if (go >= 2) break; listen(); await again() }
      }
      ear = null
      st.bob = bob || SOUP[L]
      await wait(0.4); await say('h11')
    })
    stage.walk('b', 3.2, 3.2, 1.4); stage.walk('d', -3.2, 3.7, -1.4); bg(wait(0.7).then(() => stage.walk('n', -3.2, 4, -1.4)))
    stage.walk('z', -0.15, 1.5, 0); await until(() => stage.p('z').still, 6)
    await say('z8', { stay: true })
    await need('p1', 1)
    await writeIn('a7', st.bob, 'z8')
    stage.walk('z', -2.4, 1.6, -1.4)
    stage.lightTo = 0.45; await say('h12')
    await need('p2')
    bg(wait(1.2).then(() => say('h13')))
    await writeIn('b7', ROW.get('b7')!.pen![L]); await writeIn('b9', ROW.get('b9')!.pen![L])
    await wait(1); stage.lightTo = 0.1; A.click(); await wait(0.9); curtain(true); await wait(1.2)
    save.n = 2; save.s[2] = copy(st); keep()
  }
  let asked = false

  // ================================================================ Thursday
  async function n2() {
    nth = 2; if (save.s[2]) load(mine(copy(save.s[2]))); away(); stage.curtain = 1; stage.curtainTo = 1; stage.lightTo = 1; book.go('p1', true); A.house.set(0.05)
    await show(UI.c2)
    stage.p('z').put(-1.9, 1.55, 1.3); stage.walk('z', -0.1, 1.5, 0); await until(() => stage.p('z').still, 6)
    await say('z9'); await say('z10', { stay: true })
    await need('p2', 12)
    let found = false; asks = 'b7'; ear = (b) => { if (b.row === 'b7' && b.pen) found = true }
    room.dataset.lit = ''
    for (let i = 0; !found && i < 3; i++) if (!(await until(() => found, 7))) { book.say(book.box('b7', i, true)) }
    await wait(0.9); ear = null; asks = ''
    { const b = bubble('z', 'play', true); let i = 0; for (const w of ROW.get('b7')!.pen![L].split(' ')) await word(b, w, i++, { slow: 0.15, low: true }); await wait(0.6); b.off = T + 0.3 }
    await say('z11', { stay: true })
    mineB.textContent = ME.book[L]; mineB.hidden = false; lip.classList.add('is-mine'); let mineSaid = false
    const once = () => { mineSaid = true }; mineB.addEventListener('click', once, { once: true })
    await until(() => mineSaid, 40); mineB.removeEventListener('click', once)
    A.breath(5); mineB.classList.add('is-said'); await wait(0.9); mineB.hidden = true; mineB.classList.remove('is-said'); lip.classList.remove('is-mine'); if (document.activeElement === document.body) book.el.focus({ preventScroll: true })
    await say('z12'); await say('z13'); await say('z14')
    stage.p('h').put(2.4, 1.7, -1.3); stage.walk('h', 0.75, 1.65, 0); await say('h14'); await say('h17'); stage.walk('h', 2.8, 1.7, 1.3); stage.walk('z', -2.6, 1.6, -1.4); await wait(1.4)
    A.house.set(0.12); book.go('p1')
    await act(async () => {
      court(4); stage.p('h').on = false; A.house.set(0.07); curtain(false); A.applause(1.8, 0.6); cap(x('applause', 'aplausos')); await wait(2)
      await need('p1')
      await verse('a3', 'z'); await verse('a4', 'z'); await verse('a6', 'z')
      await verse('a7', 'z', { to: 6, key: 'v.a7a', keepOn: true, hold: 0.1 })
      const g = await hole('a7', { need: 2, pen: true, hints: ['zl', 'zl2'], more: true })
      if (g.how === 'ink') await stumble()
      else { if (g.how !== 'none') laughs(1.1, 8); stage.stamp('b', 0.4); await wait(0.9); await verse('a9', 'b'); await say(g.how === 'pen' ? 'zr1' : g.how === 'odd' ? 'zr3' : 'zr2') }
      if (g.how === 'ink') { st.ink++; await verse('a9', 'b'); await say('zr4') }
    })
    await dim('p2')
    await act(async () => {
      court(4); stage.p('d').on = false; stage.p('b').put(1.7, 3.9, -0.8); stage.p('n').put(-1, 3.5, 0.9); curtain(false); await need('p2')
      await verse('b3', 'z'); await verse('b4', 'z'); stage.walk('z', 0.35, 3.1, 0.5); await verse('b5', 'z')
      stage.walk('b', 1.25, 3.5, -0.7); await verse('b7', 'b', { pen: true })
      const g = await hole('b9', { need: 3, pen: true, hints: ['zl', 'zl2'] })
      if (g.how === 'ink') { st.ink++; await stumble(); await say('zr4') } else if (g.how === 'pen') { stage.stamp('b', 0.4); await wait(0.3); A.applause(1.4, 0.35); await say('zr1') } else { await stumble(); await say(g.how === 'odd' ? 'zr3' : 'zr2') }
    })
    await dim('p4')
    await act(async () => {
      court(4); stage.p('b').put(0.8, 3.1, -1); curtain(false); await need('p4')
      await verse('e3', 'b')
      ear = null
      const h = hole('e5', { need: 3, hints: ['zl', 'zl2'] })
      const g = await h
      // the music is already there
      band = A.waltz(); cap(x('a waltz starts', 'começa uma valsa'))
      if (g.how === 'ink') await wait(0.5)
      ;[['z', 'n', -1], ['d', 'b', 1]].forEach(([a, b, s]) => { for (const [id, k] of [[a, 0], [b, Math.PI]] as [Who, number][]) stage.p(id).dance = { cx: (s as number) * 0.85 * stage.xk, cz: 3.6, r: 0.3, a: k } })
      stage.chairs = stage.chairs.slice(3)
      await wait(6.5); A.applause(4.5, 1); cap(x('applause', 'aplausos')); await wait(1.4); curtain(true); await wait(2.4); band(); band = null
    })
    away(); A.house.set(0.03, 3); await wait(0.6)
    stage.p('z').put(-1.9, 1.55, 1.3); stage.walk('z', -0.1, 1.5, 0); await until(() => stage.p('z').still, 6)
    await say('z15'); await say('z16')
    stage.walk('z', -2.6, 1.6, -1.4); stage.lightTo = 0.5
    await say('h15'); await need('p3')
    for (const r of ['d3', 'd4', 'd5', 'd6']) await writeIn(r, ROW.get(r)!.pen![L])
    await wait(0.8); A.click(); await wait(0.6)
    save.n = 3; save.s[3] = copy(st); keep()
  }
  /** She was right, and the others were waiting for something else. */
  async function stumble() { stage.turn('b', -0.4); await wait(0.5); stage.stamp('d', 0.3); await wait(0.4); A.cough(); cap(x('somebody coughs', 'alguém tosse')); await wait(0.7); stage.turn('n', 0.5); A.cough(); await wait(0.6); stage.turn('b', -0.85) }
  /** Never more than three seconds of dark: if nobody turns the page, the draught does. */
  async function dim(p: PageId) { stage.lightTo = 0.12; await wait(0.6); const d = LEAF.indexOf(p) - LEAF.indexOf(book.page); if (Math.abs(d) > 1 && !book.two) { book.go(p) } await need(p, 1.4); await wait(0.1); stage.lightTo = 1 }

  // ================================================================ Saturday
  const all = () => { A.together(); for (const id of COURT) if (id !== 'z') stage.stamp(id, 0.9) }
  async function n3() {
    nth = 2; if (save.s[3]) load(mine(copy(save.s[3]))); away(); book.rakeTo = book.rake = 0; book.revealTo = 0; book.hot.clear(); torch.classList.remove('is-down'); stage.curtain = 1; stage.curtainTo = 1; stage.lightTo = 1; stage.warm = 1; book.go('p1', true); A.house.set(0.2)
    await show(UI.c3)
    stage.p('z').put(-1.9, 1.55, 1.3); stage.walk('z', -0.1, 1.5, 0); await until(() => stage.p('z').still, 6)
    await say('z17'); stage.walk('z', -2.6, 1.6, -1.4); await wait(1.2)
    await act(satToast)
    await satTwo(); await satAlone()
    return last()
  }
  async function satToast() {
    court(5); curtain(false); A.applause(2.4, 1); cap(x('applause', 'aplausos')); await wait(2.4); A.house.set(0.05, 2); await need('p1')
    await verse('a3', 'z'); await verse('a4', 'z')
    // crossed out eleven days ago
    all(); await wait(0.25); stage.feather = { t: 0, x: 0.3, z: 2.9 }; stage.flock = 0; A.wings(); cap(x('many wings', 'muitas asas')); await verse('a5', 'b', { all: true, slow: 0.2 })
    await verse('a6', 'z')
    await verse('a7', 'z', { to: 6, key: 'v.a7a', keepOn: true, hold: 0.1 })
    const g = await hole('a7', { need: 3, pen: true, hints: ['zl', 'zl2'], more: true })
    if (g.how === 'ink') st.ink++
    A.house.set(0, 0.4); await wait(1.5)
    all(); await wait(0.45)
    { const b = bubble('b', 'all'), ws = st.bob.split(' '); live.textContent = st.bob; const w = Object.keys(NOUNS).find((n) => NOUNS[n][L] === st.bob); let v: Line | null = null; if (w) void voice(`701.bw.${w}`).then((q) => { v = q }); await wait(0.05); for (const [i, q] of ws.entries()) await word(b, (i ? q : q[0].toUpperCase() + q.slice(1)) + (i === ws.length - 1 ? '.' : ''), i, { slow: 0.24, all: true, last: i === ws.length - 1, mute: () => !!v?.on }); await wait(0.7); let k = 0; line = null; void voice('701.so').then((q) => { line = q }); await wait(0.05); for (const q of SAY.so.t[L].split(' ')) await word(b, q, k++, { slow: 0.24, all: true, last: true, mute: () => !!line?.on }); await wait(1.2); b.off = T + 0.4 }
    await wait(0.7); await say(g.how === 'ink' ? 'zs2' : 'zs1')
    A.house.set(0.06, 2)
    // the act closes. Somebody is in the corner
    stage.lightTo = 0.2; stage.shX = 2.2; stage.shadowTo = 1; await wait(1.6)
    stage.p('f').put(2.15, 4.4, -0.7); stage.p('f').alpha = 1; stage.shadowOnly = 0; stage.shadowTo = 0; A.step('f', 0.6, 1); await wait(1.2)
  }
  /** Behind her, a little later than her. */
  let follow = false
  async function satTwo() {
    await act(async () => {
      follow = false; court(5); stage.p('d').on = false; stage.p('b').put(1.7, 3.9, -0.8); stage.p('n').put(-1, 3.5, 0.9); stage.p('f').put(2.15, 4.4, -0.7); curtain(false); stage.lightTo = 0.92; await need('p2')
      await verse('b3', 'z'); follow = true; stage.walk('z', -0.45, 3.1, 0.4); await verse('b4', 'z'); stage.walk('z', 0.3, 3.05, 0.4); await verse('b5', 'z')
      all(); await wait(0.3); await verse('b7', 'b', { pen: true, all: true, slow: 0.2 })
      const g = await hole('b9', { need: 99, pen: true, hints: ['zl', 'zl2'] })
      if (g.how === 'ink') { st.ink++; A.house.set(0, 0.4); await wait(1); all(); await wait(0.3); await verse('b9', 'b', { pen: true, all: true, slow: 0.2, key: 'c.b9' }) } else { stage.stamp('b', 0.6); await wait(0.6) }
      await say('zs3')
      follow = false
    })
    stage.lightTo = 0.12; await wait(0.6); await need('p3', 1.4); stage.lightTo = 0.85
  }
  async function satAlone() {
    let how: Got['how'] = 'none'
    await act(async () => {
      // the king, alone. Nobody has left
      court(5); stage.p('z').put(0, 3.2, 0.1); stage.p('b').put(1.05, 3.7, -0.9); stage.p('d').put(-1.05, 3.8, 0.95); stage.p('n').put(-1.95, 4, 1.1); stage.p('f').put(0.42, 4.05, 0.3); stage.lightTo = 0.85; curtain(false); A.house.set(0.03); await need('p3')
      await verse('d3', 'z')
      const g = await hole('d4', { need: 99, pen: true, hints: ['zl', 'zl2'] })
      if (g.how === 'ink') { st.ink++; await wait(0.8); all(); await wait(0.3); await verse('d4', 'b', { pen: true, all: true, slow: 0.2 }) }
      await wait(0.5)
      // the one line of the play where the king is sorry
      stage.tap('z', 3); head = null; book.clear(); let got: Box | null = null, asking = false; const heard: Box[] = []; asks = 'd5'; ear = (b) => { heard.push(b); got ??= b; if (asking) rush = true }
      for (let i = 0; !got && i < 2; i++) if (!(await until(() => !!got, 7))) { asking = true; await say(i ? 'zl2' : 'zl'); asking = false }
      bellFor = 'none'; asks = ''
      const p = got as Box | null, own = p?.row === 'd5'
      how = p && !p.pen ? 'ink' : 'pen'
      if (p?.pen) (st.p ??= []).push(p.row)
      if (p && !own) {
        // she asked for any line, and she says the one she got; the others go on to theirs
        if (!p.pen) st.ink++
        const b = bubble('z', 'play'); await wait(0.7)
        for (const [i, q] of heard.slice(0, 5).entries()) await word(b, q.t, i, {})
        b.off = T + 1.2; await wait(0.5)
      } else if (how === 'ink') { st.ink++; const b = bubble('z', 'play'); await word(b, book.box('d5', 0)!.t, 0, {}); await word(b, book.box('d5', 1)!.t, 1, {}); b.off = T + 1.2 }
      const pw = ROW.get('d5')!.pen![L].split(' '), k = pw.findIndex((w) => strip(w).startsWith('tribut'))
      await verse('d5', own && p?.pen ? 'z' : 'b', { pen: true, to: k + 1, slow: 0.2, keepOn: true, hold: 0, key: own && p?.pen ? 'p.d5' : 'c.d5' })
      ear = null
    })
    // every toe in the house of the king
    follow = false; quiet(); band?.(); A.house.set(0, 0.1); stage.allTurn(calm ? 0.5 : 0.26); A.together(); cap(x('every shoe turns at once', 'todos os sapatos viram ao mesmo tempo'))
    st.m = book.m
    await wait(2); hushSay()
    book.go('p3', true)
    torch.classList.add('is-down'); A.torch(); cap(x('the torch falls and rolls', 'a lanterna cai e rola'), -0.5)
    await wait(0.45); stage.lightTo = 0.3; stage.warm = 0.35; book.rakeTo = 1; book.revealTo = 0
    book.say(null); book.clear(); room.classList.add('is-rake')
    await wait(2.6)
    // the hand goes back by itself, if it has to
    let p1 = 0
    bg(ember())
    room.dataset.turn = 'prev'
    if (!(await until(() => book.sees('p2'), 11))) book.by(-1)
    await wait(0.5)
    if (!(await until(() => book.sees('p1'), 13))) { book.by(-1); await wait(0.6); if (!book.sees('p1')) book.go('p1') }
    delete room.dataset.turn
    while (p1 < 2.2) { await wait(0.1); if (book.sees('p1')) p1 += 0.1 }
    { mineB.hidden = false; mineB.disabled = true; mineB.textContent = ME.mine[L]; lip.classList.add('is-mine'); live.textContent = ME.mine[L]; A.breath(6) }
    await wait(3.2); room.dataset.turn = 'next'
    await until(() => book.sees('p3'), 16); if (!book.sees('p3')) book.go('p3')
    delete room.dataset.turn; mineB.hidden = true; mineB.disabled = false; lip.classList.remove('is-mine')
    await wait(0.8)
  }

  /** In the light from the side, every rescue this person gave in pencil lights up again, letter by letter. */
  async function ember() {
    const left = new Set(st.p ?? [])
    while (book.rakeTo && left.size) {
      await wait(0.15)
      if (book.finger.down) continue
      const row = [...left].find((q) => book.line(q, true).length); if (!row) continue
      const l = book.line(row, true), a = l[0].x, z = l[l.length - 1].x + l[l.length - 1].w
      left.delete(row); await wait(0.35)
      for (let q = 0; q <= 1; q += 0.045) { book.hot.set(row, a + (z - a) * q); if (Math.round(q / 0.045) % 5 === 0) A.pencil(9); await wait(0.04) }
      book.hot.set(row, 1e6)
    }
  }

  // ================================================================ calling her back
  const PATH = [3.25, 2.85, 2.5, 2.2, 1.42]
  async function last(): Promise<EndKey> {
    const LINES = ['d3', 'd4', 'd5', 'd6'], z = stage.p('z'), said = new Set<string>()
    let at = st.ink >= 4 ? 2 : st.ink >= 2 ? 1 : 0, since = 0, cyc = 0, miss = 0, own = false
    for (const id of COURT) { const p = stage.p(id); p.goal = null }
    z.put(-0.05, PATH[at]); stage.p('f').put(0.3, 4.4); [['b', 0.95, 3.6], ['d', -1, 3.7], ['n', -1.85, 3.9]].forEach(([id, a, b]) => stage.p(id as Who).put(a as number, b as number))
    stage.lightTo = 0.55; book.revealTo = 1; bellFor = 'end'
    let theirs = false, spoilt = 0, given: Box[] = [], b: Bub | null = null, k = 0, busy = false, row = ''
    const start = () => { given = []; k = 0; b = null }
    ear = (q) => { if (at < 4) given.push(q) }
    /** She says what she hears. While they speak, she hears them. */
    const hear = async () => {
      if (busy) return; busy = true
      try {
        while (k < given.length) {
          const q = given[k++]
          if (!b || b.off < 1e8) b = bubble('z', 'play')
          if (theirs) { const pw = (ROW.get(row)?.pen?.[L] ?? '').split(' '); await word(b, `${pw[Math.min(pw.length - 1, spoilt++)]}`, k, { slow: 0.12 }); b.off = T + 0.8; b.el.classList.add('is-theirs'); given = []; k = 0; b = null; head = null; miss++; stage.tap('z', 1); break }
          await word(b, q.t, k, { slow: 0.12 })
          const run = given.slice(0, k).filter((g, i, a) => g.row === q.row && !g.pen && (i === 0 || a[i - 1].i !== g.i))
          const N = book.words(q.row).length
          if (!q.pen && LINES.includes(q.row) && !said.has(q.row) && q.i === N - 1 && new Set(run.map((g) => g.i)).size >= N * 0.75) {
            said.add(q.row); saidNow = [...said]; since = -1; at++; b.off = T + 1.2; given = []; k = 0; b = null; own = true; break
          }
          if (q.i === N - 1 || q.pen && k > 4) { b.off = T + 0.7; given = []; k = 0; b = null }
        }
      } finally { busy = false }
    }
    const pump = () => { if (k < given.length && !busy) bg(hear()) }
    try {
      await wait(0.6); await say('z18'); await say('z19')
      for (;;) {
        // they
        row = LINES[cyc % 4]
        all(); await wait(0.42); theirs = theirsNow = true; spoilt = 0; asks = 'last'
        await verse(row, 'b', { pen: true, all: true, slow: calm ? 0.17 : 0.19, hold: 0 })
        theirs = theirsNow = false; pump()
        // she
        // when she talks, the breath is longer: nobody loses a turn for listening to her
        const talks = cyc === 0 || since === 2 || since === 4, P = (calm ? 8 : 5.5) + Math.min(4, miss * 0.9) + (talks ? 2.8 : 0), t0 = T
        if (cyc === 0) bg(say('z20')); else if (since === 2) bg(say('z21')); else if (since === 4 && at < 4) bg(say('z19'))
        if (at === 4 && cyc > 0) bg(say(since % 2 ? 'z24' : 'z23'))
        while (own || T - t0 < P || ((busy || k < given.length || T - lastWord < 0.9) && T - t0 < P + 7 && given.length > 0 && at < 4)) {
          pump(); await wait(0.05)
          if (own) {
            own = false; stage.p('z').bobTo = 0.02; await wait(0.35); stage.p('z').bobTo = 0
            stage.walk('z', -0.05 - at * 0.04, PATH[at], undefined, 0.8); stage.lightTo = Math.min(0.75, stage.lightTo + 0.08)
            if (said.size === 1 && at < 4) await say('z22')
            if (at === 4) { await until(() => stage.p('z').still, 4); room.dataset.lit = 'bell'; await say('z23'); await say('z24') }
            break
          }
        }
        if (k < given.length || b) { start() }
        cyc++; since++
        if (cyc <= 5) { const c = { x: [-0.2, 0.85, -1.05, 1.6, -1.8][cyc - 1], z: 4.45 + (cyc % 2) * 0.2, yaw: 0.1 * cyc, sx: cyc % 2 ? 3.4 : -3.4, t: 0 }; stage.chairs.push(c); A.chair(cyc % 2 ? 0.5 : -0.5); cap(x('a chair is dragged', 'arrastam uma cadeira')) }
        stage.walk('f', 0.3, Math.max(3.55, 4.4 - cyc * 0.14))
        if (at < 4) stage.lightTo = Math.max(0.2, 0.55 - since * 0.06)
        if (since >= 4) room.classList.add('is-low'); else room.classList.remove('is-low')
        if (since >= 7 || cyc >= 22) return await none()
      }
    } catch (e) {
      if (e !== RUNG) throw e
      return at === 4 ? await fine() : await saved()
    } finally { ear = null; bellFor = 'none'; delete room.dataset.lit; room.classList.remove('is-low') }
  }
  const drop = async () => { ear = null; asks = ''; bellFor = 'none'; hushSay(); quiet(); delete room.dataset.lit; room.classList.remove('is-low'); curtain(true); await wait(0.9); for (const id of ['b', 'd', 'n', 'f'] as Who[]) stage.p(id).on = false; A.house.set(0.22, 0.5); A.boo(); cap(x('the house boos', 'a plateia vaia')) }
  async function man() {
    stage.p('m').put(2.5, 1.62, -1.3); stage.walk('m', 0.72, 1.6, -0.15); await until(() => stage.p('m').still, 7)
    await say('m1')
  }
  const upright = () => { room.classList.remove('is-rake'); torch.classList.remove('is-down'); book.rakeTo = 0; book.revealTo = 0; stage.warm = 1 }

  async function fine(): Promise<EndKey> {
    await drop(); await wait(0.6); await say('h16'); await say('b2')
    A.house.set(0.02, 5); upright(); await man(); await say('z25'); await wait(0.9); await say('m2')
    stage.walk('m', 2.9, 1.6, 1.3); await wait(1.2)
    stage.walk('z', -0.1, 1.5, 0); await need('p4', 7)
    await say('z26')
    await hole('e5', { need: 99, hints: ['z26', 'zq2', 'z26', 'zq2'], every: 9 })
    await wait(0.5); await say('z27')
    // his line, and nobody else to say it
    const N = book.words('e7').length; let heard = 0; const got = new Set<number>()
    head = null; book.clear(); asks = 'e7'; ear = (q) => { if (q.row === 'e7') { got.add(q.i); if (q.i === N - 1 && got.size >= N * 0.6) heard = T } }
    for (let i = 0; !heard && i < 4; i++) if (!(await until(() => heard > 0, 11))) { book.say(book.box('e7', 0)); await say('z27') }
    ear = null; asks = ''; await wait(2.2)
    await verse('e9', 'z', { slow: 0.21, hold: 1 })
    for (let i = 0; i < 6; i++) A.clap(i * 0.62)
    cap(x('one person claps', 'uma pessoa bate palmas')); await wait(3.6)
    await say('z28', { hold: 2 })
    book.el.classList.add('is-taken'); A.book(); await wait(1.4)
    return 'ink'
  }
  async function saved(): Promise<EndKey> {
    await drop(); stage.p('z').on = false; await say('h16'); A.house.set(0.02, 5); upright()
    await man(); book.el.classList.add('is-taken'); A.book(); await wait(0.9); stage.walk('m', 2.9, 1.6, 1.3); await wait(1.6); away(); stage.lightTo = 0.2
    await show(UI.c4, 3); stage.lightTo = 1; A.house.set(0)
    stage.p('z').put(-1.9, 1.55, 1.3); stage.walk('z', -0.1, 1.5, 0); await until(() => stage.p('z').still, 6)
    await say('z29'); await wait(0.6); await say('z30'); await say('z31'); await say('z32', { hold: 1.6 })
    return 'bell'
  }
  async function none(): Promise<EndKey> {
    ear = null; bellFor = 'none'; room.classList.add('is-out'); A.click(); stage.lightTo = 0; stage.warm = 0; await wait(1)
    for (let i = 0; i < 4; i++) { A.chair(i % 2 ? 0.4 : -0.4); await wait(0.55) }
    cap(x('chairs are dragged', 'arrastam cadeiras')); hushSay(); quiet(); await wait(1.8)
    return 'none'
  }

  // ================================================================ the last sheet
  function finish(k: EndKey) {
    on = false; save.last = k; keep()
    const ends = getNote<string[]>(ENDS, []); setNote(ENDS, [...ends.filter((e) => e !== k), k])
    record('scp-701', 1, k)
    const e = END[k]
    over.innerHTML = `<div class="pt-form is-${k}"><h2>${esc(e.h[L])}</h2>${e.p.map((p) => `<p>${esc(p[L])}</p>`).join('')}${k === 'none' ? `<div class="pt-sign" tabindex="0" role="button" aria-label="${esc(`${UI.write[L]}: ${ME.always[L]}`)}"><canvas></canvas></div>` : ''}<div class="pt-go"${k === 'none' ? ' hidden' : ''}><button type="button" data-a="n3">${esc(END.sat[L])}</button><button type="button" class="is-2" data-a="n1">${esc(END.again[L])}</button></div></div>`
    over.hidden = false; room.classList.add('is-over')
    over.querySelectorAll<HTMLElement>('[data-a]').forEach((b) => b.addEventListener('click', () => begin(b.dataset.a as 'n1')))
    if (k === 'none') sign(over.querySelector<HTMLElement>('.pt-sign')!)
    focusEnd(over.querySelector<HTMLElement>('.pt-form')!)
  }
  /** The statement is written the way everything else was: the letters are already there, the hand follows. */
  function sign(el: HTMLElement) {
    const c = el.querySelector('canvas')!, g = c.getContext('2d')!, w = el.clientWidth, h = el.clientHeight, D = Math.min(2, devicePixelRatio || 1), t = ME.always[L]
    c.width = w * D; c.height = h * D
    const k = Math.min(1.7, (w - 30) / measure(t)), W = measure(t) * k, y = h * 0.66; let prog = 0, down = false, wob: number[] = [], hold = 0, came = -1
    const lead = pen.cloneNode(true) as HTMLElement; el.append(lead)
    const paint = () => { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, w, h); const s = write(t, 14, y, k, 41, wob).strokes.map((q) => q.p); graphite(g, s, { rake: 0, lamp: [0, 0], ghost: true, w: k * 1.6 }); if (prog) graphite(g, s, { rake: 0, lamp: [0, 0], w: k * 1.8, upTo: 14 + prog }); lead.style.transform = `translate(${(14 + prog).toFixed(1)}px, ${(y + 3).toFixed(1)}px)` }
    const to = (px: number, py: number) => { const q = Math.max(0, Math.min(W, px - 14)); const from = came < 0 ? q : came; came = q; if (q <= prog || Math.min(q, from) > prog + 110) return; A.pencil(q - prog); prog = q; const n = Math.floor((prog / W) * 23), dy = Math.max(-9, Math.min(9, (py - y) * 0.34)); for (let i = wob.length; i <= n; i++) wob.push((wob[i - 1] ?? dy) * 0.45 + dy * 0.55); paint(); if (prog > W * 0.96) { prog = W + 20; paint(); el.classList.add('is-done'); el.removeAttribute('tabindex'); el.removeAttribute('role'); clearInterval(hold); window.setTimeout(() => { const b = over.querySelector<HTMLElement>('.pt-go')!; b.hidden = false; b.querySelector('button')!.focus({ preventScroll: true }) }, 900) } }
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); to(e.clientX - r.left, e.clientY - r.top) }
    el.addEventListener('pointerdown', (e) => { down = true; came = -1; try { el.setPointerCapture(e.pointerId) } catch { /* the pointer is already gone */ } at(e) }); el.addEventListener('pointermove', (e) => down && at(e)); el.addEventListener('pointerup', () => { down = false }); el.addEventListener('pointercancel', () => { down = false })
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && prog < W) { e.preventDefault(); if (e.repeat) return; clearInterval(hold); hold = window.setInterval(() => to(14 + prog + W / 60, y + Math.sin(prog * 0.05) * 5), 30) } })
    el.addEventListener('keyup', () => clearInterval(hold)); ctx.onEnd(() => clearInterval(hold))
    paint()
  }
  async function begin(from: 'n1' | 'n2' | 'n3') {
    stopAll(LEFT); await Promise.resolve(); if (dead) return
    asks = ''; saidNow = []; theirsNow = false
    waits = []; on = true; asked = false; follow = false; upright(); book.rake = 0; book.hot.clear(); room.classList.remove('is-title', 'is-over', 'is-out', 'is-low'); book.el.classList.remove('is-taken'); over.hidden = true; title.hidden = true; mineB.hidden = true; lip.classList.remove('is-mine', 'is-told'); delete room.dataset.lit; delete room.dataset.turn
    book.task = null; book.el.classList.remove('has-pencil'); hushSay(); A.book(); size(); book.el.focus({ preventScroll: true })
    try {
      if (from === 'n1') { await n1(); from = 'n2' }
      if (from === 'n2') await n2()
      finish(await n3())
    } catch (e) { if (e !== LEFT && e !== RUNG) throw e }
  }

  // ================================================================ hands
  const el = book.el, f = book.finger
  const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); f.x = e.clientX - r.left; f.y = e.clientY - r.top; f.moved = performance.now(); f.touch = e.pointerType !== 'mouse' }
  el.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('button') || !on || e.button > 0) return; e.preventDefault(); el.focus({ preventScroll: true }); try { el.setPointerCapture(e.pointerId) } catch { /* the pointer is already gone */ } at(e); f.down = true; f.key = false; f.over = true; f.since = T; press++; if (book.task) inked = press; book.unring(); book.hand() })
  el.addEventListener('pointermove', (e) => { if (f.down && f.key) return; at(e); f.over = true; book.hand() })
  const up = (e: PointerEvent) => { if (f.key) return; if (e.type === 'pointerup' && f.down) { at(e); book.hand() } f.down = false; if (e.pointerType !== 'mouse') f.over = false }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', () => { if (!f.down) f.over = false })
  el.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('button') || !on) return
    const d = ({ ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' } as const)[e.key as 'ArrowLeft']
    if (d) { e.preventDefault(); if (f.down) return; book.key(d) }
    else if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); book.by(e.key === 'PageDown' ? 1 : -1) }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (e.repeat || f.down) return; if (!book.task && book.cur < 0) book.key('right'); f.key = true; f.down = true; f.since = T; press++ }
  })
  el.addEventListener('keyup', (e) => { if ((e.key === ' ' || e.key === 'Enter') && f.key) f.down = false })
  el.addEventListener('blur', () => { if (f.key) f.down = false })
  book.onKey = (b) => { live.textContent = `${bare(b.t)}${b.pen ? `, ${u('pen')}` : ''}` }
  book.onDraw = A.pencil
  book.onFlip = () => { A.flip(); head = null }
  el.querySelector('.is-next')!.addEventListener('click', () => on && book.by(1)); el.querySelector('.is-prev')!.addEventListener('click', () => on && book.by(-1))
  bellB.addEventListener('click', ring)
  // a tap on the stage: whoever is talking gets to the end of it
  $('.pt-stage').addEventListener('click', () => { rush = true })
  title.querySelectorAll<HTMLElement>('[data-a]').forEach((b) => b.addEventListener('click', () => void begin(b.dataset.a as 'n1')))
  stage.onStep = (p, pan, loud) => A.step(p.id, pan, loud)

  // ================================================================ frames
  let raf = 0, then = 0
  function size() { const r = $('.pt-stage').getBoundingClientRect(); stage.size(r.width, r.height); book.size(); book.arrows(); for (const b of bubs.values()) b.w = 0 }
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.1, (now - then) / 1000); then = now
    if (document.hidden || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) return
    const steps = speed ? Math.max(1, Math.round(speed)) : 0
    for (let i = 0; i < steps; i++) {
      T += dt; stage.update(dt); if (book.task || i === 0) book.tick(dt, now)
      if (follow) { const z = stage.p('z'), q = stage.p('f'); if (q.on && Math.hypot(z.x + 0.45 - q.x, z.z + 0.75 - q.z) > 0.12 && (!q.goal || Math.hypot(q.goal.x - z.x - 0.45, q.goal.z - z.z - 0.75) > 0.1)) stage.walk('f', (z.x + 0.45) / stage.xk, z.z + 0.75, z.yaw) }
      finger()
      const due = waits.filter((w) => (w.test ? w.test() || T >= w.at : T >= w.at))
      if (due.length) { waits = waits.filter((w) => !due.includes(w)); due.forEach((w) => w.ok(w.test ? w.test() : true)) }
    }
    stage.draw(); place()
    const [lx, ly] = book.lit(); torch.style.setProperty('--a', `${(Math.atan2(ly - (book.two ? -26 : -10), lx - book.w + (book.two ? -30 : 18)) * 57.3 + 90).toFixed(1)}deg`); torch.style.setProperty('--dy', `${(book.lamp[1] - book.h / 2).toFixed(1)}px`)
    if (book.task) { const [a, b] = book.tip(); pen.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px)` }
  }
  const ro = new ResizeObserver(size); ro.observe(room); ctx.onEnd(() => ro.disconnect())
  room.classList.add('is-title')
  if (save.n > 1 && save.s[(save.n === 2 ? 2 : 3)]) { load(mine(copy(save.s[save.n === 2 ? 2 : 3]!))) }
  size(); raf = requestAnimationFrame(frame)

  if (import.meta.env.DEV) Object.assign(cv, { pt: {
    state: () => ({ T: +T.toFixed(1), asks, theirs: theirsNow, said: saidNow, down: book.finger.down, page: book.page, task: book.task?.k ?? '', ear: !!ear, says: [...bubs.values()].map((b) => `${b.who}:${b.words}`), ink: st.ink, bob: st.bob, rake: +book.rake.toFixed(2), z: +stage.p('z').z.toFixed(2), bell: bellFor, over: !over.hidden, mine: !mineB.hidden && !mineB.disabled, turn: room.dataset.turn ?? '', lit: room.dataset.lit ?? '', curtain: +stage.curtain.toFixed(2) }),
    speed: (v: number) => { speed = v }, stage, book, begin, save,
    /** Where a word is on the screen. */
    at: (row: string, i: number, p = false) => { const r = el.getBoundingClientRect(), l = book.line(row, p), b = l[i < 0 ? l.length + i : i]; return b ? [r.left + b.x + b.w / 2, r.top + b.y + b.h / 2] : null },
    span: () => { const r = el.getBoundingClientRect(), s = book.span(); return s ? [r.left + s.x, r.top + s.y, s.w] : null },
  } })
}

const body = (L: Lang) => {
  const u = (k: keyof typeof UI) => UI[k][L], save = getNote<Save>(SAVE, { n: 1, s: {} })
  const rib = (n: 1 | 2 | 3) => `<button type="button" data-a="n${n}" class="${n === save.n ? '' : 'is-2'}">${esc(u(`n${n}`))}</button>`
  return `<section class="pt" aria-labelledby="pt-h">
    <div class="pt-stage"><canvas class="pt-cv" role="img" aria-label="${esc(u('stage'))}"></canvas><p class="pt-card"></p><div class="pt-says" aria-hidden="true"></div></div>
    <div class="pt-lip"><button type="button" class="pt-bell" aria-label="${esc(u('bell'))}" title="${esc(u('bell'))}"><i></i><span aria-hidden="true">${esc(u('plate'))}</span></button><p class="pt-told" aria-hidden="true"></p><button type="button" class="pt-mine" hidden></button></div>
    <div class="pt-lap"><div class="pt-hold">${Book.html(L)}<svg class="pt-pencil" viewBox="0 0 210 210" aria-hidden="true"><path d="M0 0l22 8 8-8z" fill="#33343c"/><path d="M0 0l15 34 19-19z" fill="#e6c08c"/><path d="M0 0l6 13 7-7z" fill="#33343c"/><path d="M15 34l150 150 19-19L34 15z" fill="#d9482f"/><path d="M21 40l150 150 6-6L28 34z" fill="#a62f1d"/><path d="M165 184l12 12 19-19-12-12z" fill="#c9ced2"/><path d="M177 196q8 9 17 0t0-17z" fill="#e79aa0"/></svg><div class="pt-torch" aria-hidden="true"><svg viewBox="0 0 60 190"><path d="M14 40h32l-5 22H19z" fill="#8f979d"/><path d="M8 6h44v24q0 8-6 12H14q-6-4-6-12z" fill="#c3cace"/><path d="M8 6h44v7H8z" fill="#fff3c4"/><path d="M19 62h22v112q0 10-11 10t-11-10z" fill="#27638a"/><path d="M19 62h7v118q-7-2-7-8z" fill="#3d86b3"/><path d="M25 84h10v20H25z" fill="#e7edf0"/></svg></div></div></div>
    <p class="pt-live sr-only" role="status"></p>
    <div class="pt-title"><h1 id="pt-h">${esc(u('h1'))}</h1><p>${esc(u('lead'))}</p><div class="pt-go">${save.n === 1 ? `<button type="button" data-a="n1">${esc(u('open'))}</button>` : `${rib(save.n)}${save.n === 3 ? rib(2) : ''}${rib(1)}`}</div><small>${esc(u('time'))}</small></div>
    <div class="pt-over" hidden></div>
  </section>`
}

export const view = () => {
  setHere(
    x('You are the prompter. Whisper the words to an actress who forgets hers, and see where the words come from.', 'Você é o ponto. Sopre as palavras para uma atriz que esquece as dela, e veja de onde vêm essas palavras.'),
    x('Hold a finger on a word of the book to whisper it. Slide along the line to whisper the rest. When the pencil is out, drag it to cross out or to write. The corners turn the page. Two presses of the bell bring the curtain down. A tap on the stage hurries whoever is talking. Keys: arrows go from word to word, hold Space to whisper or draw, Page Up and Page Down turn the page.', 'Segure o dedo numa palavra do livro para soprá-la. Deslize pela linha para soprar o resto. Quando o lápis aparecer, arraste para riscar ou escrever. Os cantos viram a página. Dois toques na campainha descem o pano. Um toque no palco apressa quem está falando. Teclas: as setas andam de palavra em palavra, segure Espaço para soprar ou riscar, Page Up e Page Down viram a página.'),
  )
  return scpPage({
    id: '701', trial: true, body, mount, scene: A.scene,
    file: {
      about: [
        x('A revenge play in five acts, first printed in 1640. Nobody knows who wrote it. The printed text ends in a pardon and a dance, and it has been chosen more than once for being gentler than other tragedies.', 'Uma peça de vingança em cinco atos, impressa pela primeira vez em 1640. Ninguém sabe quem escreveu. O texto impresso termina em perdão e baile, e já foi escolhido mais de uma vez por ser mais leve que outras tragédias.'),
        x('One or two weeks before some performances, the cast begins to say another text, in order and all together. Cast and crew swear it was always so.', 'Uma ou duas semanas antes de algumas apresentações, o elenco começa a dizer outro texto, em ordem e todos juntos. Elenco e equipe juram que sempre foi assim.'),
        x('In those performances a figure appears on the stage from the end of the first act, and at first nobody comments on it. About one recorded performance in three goes on to end in violence, on the stage and in the seats. The others end as printed.', 'Nessas apresentações, uma figura aparece no palco a partir do fim do primeiro ato, e a princípio ninguém comenta. Cerca de uma em cada três apresentações registradas acaba em violência, no palco e na plateia. As outras terminam como está impresso.'),
      ],
      contain: [
        x('Copies that are found are destroyed, or go to an archive with three locks and never leave it. The play is still loose on the internet, sometimes under another title.', 'As cópias encontradas são destruídas ou vão para um arquivo de três fechaduras, de onde não saem. Na internet a peça continua solta, às vezes com outro título.'),
        x('Agents are to stop any performance and any new edition. At least one performance has been stopped in time. Paperbacks from 1965 still turn up in libraries.', 'Os agentes devem impedir qualquer apresentação e qualquer nova edição. Pelo menos uma apresentação já foi interrompida a tempo. Brochuras de 1965 ainda aparecem em bibliotecas.'),
      ],
    },
    ours: x('Zulmira, Breno, Heitor, the theatre, every verse, the bare feet, the shoes that turn, the prompter who writes the new text by hand and the print that can call somebody back are SCPVerse creations. The bell, the man in the last row and what Zulmira forgets are ours too. The file says only that cast and crew do not notice the change.', 'Zulmira, Breno, Heitor, o teatro, todos os versos, os pés descalços, os sapatos que viram, o ponto que anota o texto novo à mão e a tinta que consegue chamar alguém de volta são criação do SCPVerse. Também são nossos a campainha, o homem da última fila e o que Zulmira esquece. A ficha só diz que elenco e equipe não percebem a mudança.'),
    warn: x('The original file and its incident report describe murder and suicide on a stage, in one case during a school play. This page stops before that.', 'A ficha original e o relatório do incidente descrevem assassinato e suicídio em cena, num dos casos durante uma peça de escola. Esta página para antes disso.'),
  })
}
