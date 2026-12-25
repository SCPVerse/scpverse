// SCP-1440, "Best of three": the chapter, on trial at #/prova/1440. One night, one counter, one deck, and an old man who
// cheats. This file is the order of the story (pesquisa/capitulos/1440.md). The counter and the hands are pv1440-table.ts,
// the game pv1440-deal.ts, the gesture pv1440-hold.ts and the words pv1440-words.ts.
import './pv1440.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { setHere, stuck, type Stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { voice } from '../../audio/samples'
import { scpById, scps } from '../../data/scps'
import type { Lang } from '../../i18n'
import * as A from './pv1440-sound'
import { bindGrab, type Bound } from './pv1440-hold'
import { beats, DEALS, HID, stolen, type DealKey, type Face } from './pv1440-deal'
import { POSE } from './pv1440-hand'
import { photo } from './pv1440-photo'
import { nameOf } from './pv1440-things'
import { Table, type Card, type Kind, type Prop, type Rect } from './pv1440-table'
import { CAP, EARLY, ENDS, MARK, NOTE, plain, SAY, SEEN, TAG, THING, UI, type EndKey, type Key, type Thing } from './pv1440-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
// Until the coordinator writes 1440 into src/data/scps.ts, the page brings its own line. It goes away by itself then.
if (!scpById('1440')) scps.push({ id: '1440', cls: 'keter', author: 'Dmatix', route: null, site: null, name: x('The Old Man from Nowhere', 'O Velho de Lugar Nenhum'), hook: x('An old man who once won at cards. Everything people make breaks around him, except what he carries.', 'Um velho que um dia ganhou no baralho. Tudo o que é feito por gente quebra perto dele, menos o que ele carrega.') })

const SAVE = 'pv1440.save', ENDED = 'pv1440.ends', MARKED = 'pv1440.mark'
const BEATS = ['note', 's1', 's2', 'things', 'gloves', 'c1', 'c2', 'c3', 'turn', 'loop', 'last'] as const
const at = (b: (typeof BEATS)[number]) => BEATS.indexOf(b)
interface Save {
  b: number
  /** Sugar: yours, his. */
  sug: [number, number]
  gl: 'me' | 'him' | 'gone'
  mine: Thing[]
  his: Thing[]
  /** Hands played since the turn, and how tired the roof is. */
  n: number
  roof: number
  slips: number
}
const fresh = (): Save => ({ b: 0, sug: [4, 4], gl: 'me', mine: ['flask', 'coat', 'brolly'], his: [], n: 0, roof: 0, slips: 0 })
/** The roof gives way here. Nobody sees the number: it is heard, and it is seen in the counter. */
const FULL = 8
/** Changing the language or the calm mode builds the page again: this is where it was. */
let memo: { b: number; at: number } | null = null
const fast = Number(new URLSearchParams(location.search).get('fast')) || 1
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const never = <T>() => new Promise<T>(() => {})

interface Hot { id: string; el: HTMLButtonElement; bound: Bound; tag(on: boolean): void; rm(): void; place(): void }
interface HotDef { on?(x: number, y: number, key: boolean): void; to?(x: number, y: number): void; off?(key: boolean, lost: boolean): void; click?(): void }

function mount(ctx: PageCtx) {
  const { root, main, L } = ctx
  const calm = ctx.reduced
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.bt'), sayEl = $('.bt-say'), sr = $('.bt-sr'), hots = $('.bt-hots'), desk = $('.bt-desk'), title = $('.bt-title'), wet = $('.bt-rain')
  const s = new Table($<HTMLCanvasElement>('.bt-back'), $<HTMLCanvasElement>('.bt-cv'), stage)
  if (import.meta.env.DEV) (stage as unknown as { table: Table }).table = s
  s.fast = fast
  let st = getNote<Save>(SAVE, fresh())
  if (typeof st.b !== 'number' || !Array.isArray(st.sug) || !Array.isArray(st.mine)) st = fresh()
  const keep = () => setNote(SAVE, st)
  const layers = [A.rain(), A.bulb()]
  let run = 0, byKey = false, playing = false, hands: Hot[] = [], helps: Stuck[] = []

  // ------------------------------------------------ time
  const wait = (ms: number) => new Promise<void>((ok) => { const me = run; ctx.later(ms / fast, () => me === run && ok()) })
  /** Whatever was going on when the story took another way never comes back. */
  const mine = async <T>(p: Promise<T>): Promise<T> => { const me = run, v = await p; return me === run ? v : never<T>() }
  let hurry: (() => void) | null = null, hurried = false, talking = false, saying = 0
  const pause = (ms: number) => (hurried ? Promise.resolve() : Promise.race([wait(ms), new Promise<void>((ok) => (hurry = ok))]))
  const rush = () => { hurried = true; hurry?.() }
  const tell = (t: Text | string) => { const p = document.createElement('span'); p.textContent = typeof t === 'string' ? t : t[L]; sr.append(p); while (sr.childElementCount > 4) sr.firstElementChild!.remove() }
  const hear = (t: Text, pan = 0) => { cap(t, pan); tell(t) }
  const fill = (t: Text, o: Record<string, string>) => t[L].replace(/\{(\w)\}/g, (_, k: string) => o[k])

  // ------------------------------------------------ what a hand can take
  function hot(id: string, rect: () => Rect, label: Text | string, d: HotDef, o: { tag?: boolean | number; at?: 'top' | 'bottom' | 'low'; name?: string } = {}): Hot {
    hands.find((h) => h.id === id)?.rm()
    const el = document.createElement('button'), text = typeof label === 'string' ? label : label[L]
    el.type = 'button'; el.className = `bt-b is-${o.at ?? 'top'}`; el.dataset.a = id
    el.innerHTML = `<span class="bt-tag" aria-hidden="true">${esc(text)}</span>`
    el.setAttribute('aria-label', o.name ?? text)
    hots.append(el)
    const tagEl = el.firstElementChild as HTMLElement
    let held = false, box = ''
    const w = (f?: (x: number, y: number) => void) => (cx: number, cy: number) => f?.(...s.local(cx, cy))
    const bound = bindGrab(el, {
      on(b, cx, cy) { held = true; const k = b === 'key', [a, c] = k ? [0, 0] : s.local(cx, cy); s.wake(0.2); d.on?.(a, c, k) },
      to: w(d.to),
      off(b, lost) { held = false; s.wake(0.2); d.off?.(b === 'key', lost) },
      click: d.click ?? (() => { d.on?.(0, 0, true); held = true; ctx.later(1500, () => { held = false; d.off?.(true, false) }) }),
    })
    const tag = (on: boolean) => el.classList.toggle('has-tag', on)
    if (o.tag === true) tag(true)
    const help = typeof o.tag === 'number' ? stuck(() => tag(true), { after: o.tag, times: 1, when: () => !held && el.isConnected && !el.hidden }) : null
    const h: Hot = {
      id, el, bound, tag,
      rm() { if (!hands.includes(h)) return; const had = document.activeElement === el; help?.stop(); hands = hands.filter((q) => q !== h); bound.off(); el.remove(); if (had && byKey) (hands.find((q) => q.id.startsWith('card')) ?? hands[0])?.el.focus({ preventScroll: true }) },
      place() {
        const [a, b, c, e] = rect(), x0 = clamp(a - Math.max(0, 48 - c) / 2, 0, s.W - 48), y0 = clamp(b - Math.max(0, 48 - e) / 2, 0, s.H - 48), x1 = clamp(a + Math.max(48, c), x0 + 48, s.W), y1 = clamp(b + Math.max(48, e), y0 + 48, s.H)
        const n = `left:${x0.toFixed(1)}px;top:${y0.toFixed(1)}px;width:${(x1 - x0).toFixed(1)}px;height:${(y1 - y0).toFixed(1)}px`
        if (n === box) return
        box = n
        const half = tagEl.offsetWidth / 2 + 8, mid = (x0 + x1) / 2
        el.style.cssText = `${n};--dx:${(clamp(mid, Math.min(half, s.W / 2), Math.max(s.W - half, s.W / 2)) - mid).toFixed(1)}px`
      },
    }
    hands.push(h); h.place()
    return h
  }
  const drop = (...ids: string[]) => hands.filter((h) => ids.some((i) => h.id === i || (i.endsWith('*') && h.id.startsWith(i.slice(0, -1))))).forEach((h) => h.rm())
  const get = (id: string) => hands.find((h) => h.id === id)
  const free = () => !document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])') && !desk.childElementCount
  const onKey = (e: KeyboardEvent) => {
    byKey = true; idle = 0
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || e.repeat || !free()) return
    const k = e.key.toLowerCase(), h = k >= '1' && k <= '4' ? get(`card${Number(k) - 1}`) ?? get(`bet${Number(k) - 1}`) : k === 'm' ? get('sleeve') : k === 'b' ? get('deck') : null
    if (h) { e.preventDefault(); h.el.focus({ preventScroll: true }); h.bound.press(); if ('123456'.includes(k)) h.bound.release(); return }
    const a = document.activeElement
    // the space bar lets him finish in one go; when he is quiet it goes to what is asked for, and a second one takes it
    if ((e.key === ' ' || e.key === 'Enter') && (!a || a === document.body || a === main || a === stage)) { e.preventDefault(); if (talking) rush(); else hands.find((v) => v.id !== 'sleeve' && v.id !== 'deck')?.el.focus({ preventScroll: true }) }
  }
  const onKeyUp = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (k === 'm') get('sleeve')?.bound.release(); if (k === 'b') get('deck')?.bound.release() }
  const onPoint = () => { byKey = false; idle = 0 }
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('pointerdown', onPoint, true)

  // ------------------------------------------------ the words
  let sayBox = ''
  const clearSay = () => { sayEl.classList.remove('is-on') }
  const placeSay = () => {
    const [a, b, w, h] = s.l.say, tall = s.l.kind === 'tall', fs = s.l.strip ? clamp(Math.min(w / 19, h / 4.6), 17, 24) : clamp(Math.min(w / 17, h / 5.4), 19, 34)
    const box = `left:${a.toFixed(0)}px;top:${b.toFixed(0)}px;width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;--fs:${fs.toFixed(1)}px`
    if (box !== sayBox) { sayBox = box; sayEl.style.cssText = box; sayEl.classList.toggle('is-strip', s.l.strip); sayEl.classList.toggle('is-tall', tall) }
  }
  sayEl.addEventListener('click', rush)
  /** Says one line, a word at a time, at the pace of somebody in no hurry. */
  async function say(k: Key): Promise<void> {
    const me = run, n = ++saying, q = SAY[k], parts = q.t[L].replace(' (ri)', '').split(' | ').map((p) => p.split(' '))
    hurry?.(); hurried = false; hurry = null; talking = true
    root.dataset.line = k
    sayEl.innerHTML = `<p>${parts.map((ws) => ws.map((w) => `<i>${esc(w)}</i>`).join(' ')).join(' ')}</p>`
    sayEl.classList.add('is-on')
    tell(`${UI.who[L]}: ${plain(q.t[L])}`)
    const v = await Promise.race([voice(`1440.${k}`, { through: 'dry' }), new Promise<null>((ok) => ctx.later(900, () => ok(null)))])
    if (me !== run) return never()
    if (n !== saying) return
    const len = (w: string) => 96 + 46 * w.replace(/[^\p{L}\p{N}]/gu, '').length, stop = (w: string) => (/[.!?]$/.test(w) ? 300 : /,$/.test(w) ? 170 : /…$/.test(w) ? 640 : 0), GAP = 700
    const total = parts.flat().reduce((a, w) => a + len(w) + stop(w), 0) + GAP * (parts.length - 1), r = v?.on ? (v.seconds * 1000 * fast) / total : 1
    const ws = [...sayEl.querySelectorAll('i')]
    let i = 0
    for (const [j, p] of parts.entries()) {
      if (j) await pause(GAP * r)
      for (const w of p) { if (n !== saying) return; ws[i++]?.classList.add('is-on'); await pause((len(w) + stop(w)) * r) }
    }
    ws.forEach((w) => w.classList.add('is-on'))
    if (hurried) v?.stop(); else if (v?.on) await v.done
    // whoever hurries still gets a moment to read
    await wait(hurried ? 380 : 760)
    if (n === saying) talking = false
  }
  const talk = async (...ks: Key[]) => { for (const k of ks) await say(k) }

  // ------------------------------------------------ where things lie
  const mid = () => ({ x: s.l.kind === 'flat' ? s.l.W * 0.76 : s.l.W * (s.l.kind === 'wide' ? 0.555 : 0.5), y: s.l.hy + (s.l.kind === 'wide' ? -10 : 0) })
  const spot = {
    me: (i: number): [number, number, number] => [s.l.pileMe[0] + ((i % 2) - 0.5) * 24 * s.l.ps, s.l.pileMe[1] - i * 7 * s.l.ps, (i % 3) * 0.2 - 0.2],
    him: (i: number): [number, number, number] => [s.l.pileHim[0] + ((i % 2) - 0.5) * 22 * s.l.ps, s.l.pileHim[1] - i * 6 * s.l.ps, 0.25 - (i % 3) * 0.2],
    /** 0 is what he put, 1 is what you put. */
    pot: (i: 0 | 1): [number, number] => [s.l.pot[0], s.l.pot[1] + (i ? 1 : -1) * 30 * s.l.ps],
    glass: (): [number, number] => (s.l.kind === 'wide' ? [s.l.pileHim[0] + 4, s.l.pileHim[1] - 66 * s.l.ps] : [s.l.pileHim[0], s.l.pileHim[1] + 6]),
  }
  function piles() {
    s.props = s.props.filter((p) => !p.id.startsWith('su'))
    if (st.b >= at('turn') && s.l.kind !== 'wide') return
    st.sug.forEach((n, w) => {
      // on a small counter the glass stands where his sugar was
      if (w && st.b >= at('c1') && s.l.kind !== 'wide') return
      for (let i = 0; i < Math.min(n, 9); i++) { const [a, b, r] = w ? spot.him(i) : spot.me(i); s.prop(`su${w}${i}`, 'sugar', a, b, s.l.ps * 0.85, { r, z: 1 }) } })
  }
  /** A packet goes to the middle, or from the middle to somebody. */
  async function sugarBet() {
    for (const w of [1, 0] as const) {
      if (!st.sug[w]) continue
      st.sug[w]--; piles()
      const [fx, fy, r] = w ? spot.him(st.sug[1]) : spot.me(st.sug[0]), [a, b] = spot.pot(w ? 0 : 1), p = s.prop(`pot${w}`, 'sugar', fx, fy, s.l.ps, { r, z: 2 })
      A.sugar(); void s.go(p, { x: a, y: b, r: 0.1 }, 0.35)
      await wait(170)
    }
    await wait(260)
  }
  async function sugarTo(w: 0 | 1) {
    const ps = s.props.filter((p) => p.id.startsWith('pot'))
    A.sugar()
    await mine(Promise.all(ps.map((p, i) => { const [a, b, r] = w ? spot.him(st.sug[1] + i) : spot.me(st.sug[0] + i); return s.go(p, { x: a, y: b, r, s: s.l.ps * 0.85 }, 0.45, i * 0.09) })))
    st.sug[w] += ps.length; ps.forEach((p) => s.drop(p.id)); piles(); keep()
  }

  // ------------------------------------------------ the sleeve
  /** There is something in there now. */
  let hid = false, onCaught: (() => void) | null = null, gripped = false, feel = 0
  function sleeveHot() {
    const go = () => {
      gripped = true; feel++
      const n = feel, me = run, h = () => s.hold()
      Object.assign(s.me, { pose: POSE.open, over: false, r: -8 })
      s.me.x = h().x + 30; s.me.y = h().y + 40
      void s.run(s.me, 0.22, (k) => { const q = h(); s.me.on = Math.max(s.me.on, k); s.me.x = q.x + 30 * (1 - k); s.me.y = q.y + 40 * (1 - k); s.me.pose = k > 0.6 ? POSE.grip : POSE.open })
      ctx.later(180, () => gripped && A.cloth(0.7))
      root.dataset.grip = '1'
      ctx.later(620 / Math.min(2, fast), () => {
        if (!gripped || n !== feel || me !== run) return
        if (!hid) { if (!talking || root.dataset.line === 'c8' || root.dataset.line === 'c9') void say(root.dataset.line === 'c8' ? 'c9' : 'c8'); return }
        A.felt(); navigator.vibrate?.(26); tell(CAP.felt); cap(CAP.felt)
        void s.go(s, { felt: 1 }, 0.25)
        ctx.later(720 / Math.min(2, fast), () => { if (!gripped || n !== feel || me !== run || !hid) return; hid = false; const f = onCaught; onCaught = null; f?.() })
      })
    }
    const let_ = () => { if (!gripped) return; gripped = false; feel++; delete root.dataset.grip; if (s.felt > 0 && hid) void s.go(s, { felt: 0 }, 0.4); void s.go(s.me, { on: 0 }, 0.3) }
    hot('sleeve', () => s.cuff(), UI.sleeve, { on: go, off: let_ }, { at: 'bottom', name: `${UI.sleeve[L]} (M)` })
  }
  const caught = () => new Promise<'caught'>((ok) => (onCaught = () => ok('caught')))

  // ------------------------------------------------ one hand of cards
  interface Round { his: Card[]; mine: (Card | null)[]; cur: number; q: number | null; got: ((k: number) => void) | null; /** What was played: the higher one, the lower one, and whether it was yours. */ done: [Card, Card, boolean][] }
  const pair = (i: number, won: boolean, top: boolean) => { const y = won ? s.l.my - s.l.ch * 0.16 : s.l.ry + s.l.ch * 0.2, d = won ? 1 : -1; return { x: s.l.col[i] + (top ? 3 : -3), y: top ? y : y - d * s.l.ch * 0.34, r: d * (top ? 0.05 : -0.03) } }
  let rd: Round | null = null
  const mids = (c: Card): Rect => s.rectOf(c)
  /** Your hand, bringing a card. */
  const carry = (c: Card) => { s.me.over = true; s.me.pose = POSE.hold; s.me.r = 4; s.me.x = c.x + 24 * s.l.hs; s.me.y = c.y + (c.s * 150) / 2 + 74 * s.l.hs }
  function play(k: number) {
    const r = rd
    if (!r || r.q !== null || !r.mine[k] || r.cur > 2) return false
    const c = r.mine[k]!
    r.q = k; r.mine[k] = null
    drop(`card${k}`)
    s.slot = -1
    rushSoft()
    const p = s.place('mine', r.cur)
    c.on = 'air'; c.z = 20 + r.cur; carry(c); s.me.on = Math.max(s.me.on, 0.7)
    A.slide(0.1, 0.8)
    void s.run(s.me, 0.16, (q) => (s.me.on = Math.max(s.me.on, q)))
    void s.go(c, { x: p.x, y: p.y, r: p.r, s: p.s }, 0.24).then(() => { c.on = 'table'; A.put((r.cur - 1) * 0.2); if (!gripped && !s.cards.some((q) => q.on === 'air')) void s.go(s.me, { on: 0 }, 0.28); r.got?.(k) })
    return true
  }
  /** Playing in the middle of a sentence is allowed: he finishes it in one go. */
  const rushSoft = () => { if (talking) rush() }
  function cardHot(k: number, tag?: boolean | number) {
    const c = () => rd?.mine[k] ?? null
    let ox = 0, oy = 0, moved = 0, sx = 0, sy = 0, grab = false
    const home = () => { const q = c(); if (!q) return; const p = s.place('hand', k); q.on = 'hand'; void s.go(q, { x: p.x, y: p.y, r: p.r, s: p.s }, 0.26); void s.go(s.me, { on: 0 }, 0.24) }
    const over = () => { const q = c(); return !!q && (q.y < s.place('hand', k).y - Math.min(64, s.l.hh * 0.32) || (s.l.kind === 'flat' && q.x < s.l.hx[0] - s.l.hw * 0.6)) }
    const n = c()!
    hot(`card${k}`, () => (c() ? (c()!.on === 'air' ? mids(c()!) : s.rectOf({ ...s.place('hand', k) }))  : [0, 0, 0, 0]), UI.play, {
      on(a, b, key) {
        const q = c()
        if (!q || !rd) return
        if (key) { play(k); return }
        grab = true; moved = 0; sx = a; sy = b; ox = q.x - a; oy = q.y - b
        q.on = 'air'; A.pick(); carry(q)
        void s.run(q, 0.1, () => { /* the card stops wherever it was going */ })
        void s.run(s.me, 0.14, (v) => (s.me.on = Math.max(s.me.on, v)))
        if (rd.q === null) { s.slot = rd.cur; void s.run(slotKey, 0.15, (v) => (s.slotA = v)) }
      },
      to(a, b) { const q = c(); if (!grab || !q) return; moved = Math.max(moved, Math.hypot(a - sx, b - sy)); q.x = a + ox; q.y = b + oy; q.r *= 0.86; carry(q); s.wake(0.05) },
      off(key, lost) {
        if (key || !grab) return
        grab = false; s.slot = -1
        if (!lost && (moved < 9 || over()) && play(k)) return
        home(); A.slide(0, 0.5)
      },
      click: () => { play(k) },
    }, { tag, name: `${nameOf(n.f, L)}. ${UI.play[L]} (${k + 1})` })
  }
  const slotKey = {}
  const pickOne = () => new Promise<number>((ok) => { const r = rd!; const done = (k: number) => { r.got = null; r.q = null; ok(k) }; r.got = done; if (r.q !== null && s.cards.some((c) => c.z === 20 + r.cur && c.on === 'table')) done(r.q) })

  const mixKey = {}
  /** He brings the pack to himself, cuts it three times and puts it back, all without looking. */
  async function shuffle() {
    const u = s.l.hs, right = (dx = 0) => { const [a, b] = s.pack(), q = s.at(1, a + (26 + dx) * u, b + 8 * u, -20 - 38 * s.mixAt); Object.assign(s.arms[1], { x: q.x, y: q.y, r: q.r }) }
    const [a, b] = s.pack()
    await mine(s.arm(1, s.at(1, a + 26 * u, b + 8 * u, -20), 'touch', 0.3))
    void s.arm(0, s.at(0, s.l.cx - 34 * u, s.l.edge + 178 * u, -58), 'grip', 0.34)
    A.slide(0.1, 0.5)
    await mine(s.run(mixKey, 0.3, (k) => { s.mixAt = k; right(); s.arms[1].pose = POSE.grip }))
    for (let i = 0; i < 3; i++) { A.shuffle(8); await mine(s.run(mixKey, 0.27, (k) => { s.split = Math.sin(k * Math.PI); right(34 * s.split) })) }
    s.split = 0; void s.back(0)
    A.slide(0.3, 0.5)
    await mine(s.run(mixKey, 0.26, (k) => { s.mixAt = 1 - k; right() }))
    s.mixAt = 0
  }
  async function dealOut(dl: { his: Face[]; mine: Face[] }, open: boolean, tag?: boolean | number) {
    s.cards = []
    s.showDeck = 1; s.deckAt = 0
    if (!calm) await shuffle()
    const d = s.l.deck
    void s.arm(1, s.at(1, d[0], d[1] + 6, -20), 'touch', 0.24)
    if (calm) A.shuffle()
    await wait(calm ? 60 : 240)
    const r: Round = (rd = { his: [], mine: [], cur: 0, q: null, got: null, done: [] })
    for (let i = 0; i < 6; i++) {
      const me = i % 2, k = i >> 1, c = s.card(me ? dl.mine[k] : dl.his[k]), p = s.place(me ? 'hand' : 'his', k)
      c.z = i; (me ? r.mine : r.his).push(c)
      A.slide((k - 1) * 0.25, 0.8)
      void s.run(s.arms[1], 0.13, (q) => { const a = s.at(1, d[0] - 16 * Math.sin(q * Math.PI) * s.l.hs, d[1] + 6 + (me ? 14 : 4) * Math.sin(q * Math.PI) * s.l.hs, -20 - 8 * Math.sin(q * Math.PI)); s.arms[1].x = a.x; s.arms[1].y = a.y; s.arms[1].r = a.r })
      void s.go(c, { x: p.x, y: p.y, r: p.r + (me ? 0 : 0), s: p.s, turn: me ? 1 : 0 }, 0.34).then(() => { if (me) c.on = 'hand' })
      await wait(calm ? 30 : 135)
    }
    await wait(330)
    void s.back(1)
    for (let k = 0; k < 3; k++) cardHot(k, tag === true && k !== 1 ? undefined : k === 1 ? tag : undefined)
    if (byKey && !talking && document.activeElement === document.body) get('card0')?.el.focus({ preventScroll: true })
    if (open) await openHis()
  }
  async function openHis(only?: number[]) {
    const r = rd!, ks = only ?? [0, 1, 2]
    void s.arm(1, s.at(1, s.l.col[1], s.l.ry - 10 * s.l.hs, -46), 'flat', 0.3)
    for (const k of ks) { if (r.his[k].turn < 1) { A.turn((k - 1) * 0.3); void s.go(r.his[k], { turn: 1 }, 0.3) } await wait(130) }
    tell(fill(CAP.open, { c: ks.map((k) => nameOf(r.his[k].f, L)).join(', ') }))
    await wait(200); void s.back(1)
  }

  let idle = 0
  /** Plays the three cards out. 'caught' stops it in the middle, and the cards stay where they are. */
  async function round(key: DealKey, o: { open?: boolean; from?: number; score?: [number, number]; after?: (i: number, won: boolean) => Promise<void> | void } = {}): Promise<'me' | 'him' | 'caught'> {
    const dl = DEALS[key], r = rd!, used: Face[] = r.his.slice(0, r.cur).map((c) => c.f)
    let [me, him] = o.score ?? [0, 0]
    root.dataset.hand = key
    let held = false
    const c = caught().then((v) => { held = true; return v })
    for (let i = o.from ?? 0; i < 3 && me < 2 && him < 2; i++) {
      r.cur = i; root.dataset.trick = String(i)
      const h = r.his[i]
      if (h.turn < 1) {
        h.f = 'steal' in dl && dl.steal && i ? stolen(r.mine.filter((q): q is Card => !!q).map((q) => q.f).concat(r.q !== null ? [s.cards.find((q) => q.z === 20 + i)!.f] : []), used) : dl.his[i]
        await mine(s.arm(1, s.at(1, h.x + 8 * s.l.hs, h.y - 14 * s.l.hs, -34), 'touch', 0.3))
        A.turn((i - 1) * 0.3)
        await mine(s.go(h, { turn: 1 }, 0.26))
        void s.back(1)
      } else {
        await mine(s.arm(1, s.at(1, h.x + 4, h.y - s.l.ch * 0.3, -40, 190), 'point', 0.26)); A.tapNail()
        await wait(120); void s.back(1)
      }
      used.push(h.f); tell(fill(CAP.his, { c: nameOf(h.f, L) }))
      root.dataset.wait = 'pick'; idle = 0
      const k = await mine(Promise.race([pickOne(), c]))
      delete root.dataset.wait
      if (k === 'caught') { r.got = null; r.q = null; score = [me, him]; return 'caught' }
      const m = s.cards.find((q) => q.z === 20 + i)!, won = beats(h.f, m.f)
      tell(fill(CAP.yours, { c: nameOf(m.f, L) }))
      await wait(200)
      if (won) me++; else him++
      // a card played now is for the next one
      r.cur = me > 1 || him > 1 ? 3 : i + 1
      // whoever takes it covers the other one, and the pair stays on that side
      const top = won ? m : h, low = won ? h : m
      top.z = 40 + i; low.z = 10 + i; r.done[i] = [top, low, won]
      void s.go(top, pair(i, won, true), 0.22)
      void s.go(low, { ...pair(i, won, false), dim: 1 }, 0.26)
      ctx.later(170 / fast, () => A.put((i - 1) * 0.3))
      tell(won ? CAP.took : CAP.lost)
      root.dataset.score = `${me}-${him}`
      await wait(420)
      await mine(Promise.resolve(o.after?.(i, won)))
    }
    onCaught = null
    drop('card*'); r.cur = 3; score = [me, him]
    if (held) return 'caught'
    return me >= 2 ? 'me' : 'him'
  }
  let score: [number, number] = [0, 0]
  /** He gathers everything, with the arm that has the sleeve. */
  async function gather() {
    drop('card*'); rd = null
    const l = s.l
    await mine(s.arm(0, s.at(0, l.col[0], l.ry + 6, -44), 'flat', 0.28))
    A.sweep()
    void s.arm(0, s.at(0, l.deck[0] - 24, l.deck[1] + 4, -66), 'flat', 0.52)
    await mine(Promise.all(s.cards.map((c, i) => { c.on = 'table'; return s.go(c, { x: l.deck[0], y: l.deck[1], r: 0, s: l.cw / 100, turn: 0, dim: 0 }, 0.4, 0.06 + (c.x / l.W) * 0.12 + i * 0.012) })))
    s.cards = []; delete root.dataset.hand; delete root.dataset.trick; delete root.dataset.score
    void s.back(0)
    await wait(200)
  }

  // ------------------------------------------------ giving him back the deck
  function deckHot(tag: boolean | number = 40) {
    let y0 = 0, held = 0, away = false
    const done = () => { if (away) return; away = true; endBack() }
    hot('deck', () => { const [a, b] = s.l.deck, w = s.l.cw, h = s.l.ch; return [a - w / 2 - 4, b + s.deckAt - h / 2, w + 8, h * 0.98] }, UI.deck, {
      on(_a, b, key) { y0 = b; held++; const n = held, me = run; get('deck')?.tag(true); A.pick(); if (key) { void s.run(deckKey, 0.9, (k) => (s.deckAt = -34 * k * s.l.hs)); ctx.later(950 / Math.min(2, fast), () => n === held && me === run && done()) } },
      to(_a, b) { s.deckAt = clamp(b - y0, -90 * s.l.hs, 6); s.wake(0.05); if (s.deckAt < -46 * s.l.hs) done() },
      off() { held++; if (!away) { const a = s.deckAt; void s.run(deckKey, 0.25, (k) => (s.deckAt = a * (1 - k))) } },
      click: done,
    }, { at: 'bottom', tag, name: `${UI.deck[L]} (B)` })
  }
  const deckKey = {}

  // ------------------------------------------------ the building
  const crackOf = () => clamp(st.roof / FULL, 0, 1) * 0.8
  async function roofUp(n = 1) {
    const was = st.roof
    st.roof += n; keep()
    const k = st.roof / FULL
    A.roof(k); hear(CAP.roof); s.shake = 0.35 + k * 0.5; s.dust(10 + st.roof * 7); s.wake(1)
    void s.go(s, { crack: crackOf(), near: clamp(st.roof / FULL + 0.15, 0, 1) }, 1.6)
    void s.run(lampKey, 2.4, (q) => { s.swing = Math.sin(q * Math.PI * 4) * 0.05 * k * (1 - q); s.glow = 1 - 0.35 * k * Math.sin(q * Math.PI) })
    await wait(900)
    if (st.roof >= FULL) { endRoof(); return never<void>() }
    if (was < 3 && st.roof >= 3) void say('e6')
    else if (was < 6 && st.roof >= 6) void say('e7')
  }
  const lampKey = {}
  let threads = 0
  /** One thread after another, for a while. */
  const fray = (every: number, long: number) => { clearInterval(threads); let left = Math.floor(long / every); threads = window.setInterval(() => { if (--left < 0) clearInterval(threads); else A.thread() }, every) }
  const clock = window.setInterval(() => {
    if (!playing || document.hidden || !root.dataset.wait || st.b < at('loop') || !free()) return
    if (++idle >= 45 / Math.min(4, fast)) { idle = 0; void roofUp() }
  }, 1000)
  /** Now and then a finger moves by itself. */
  const alive = window.setInterval(() => {
    if (calm || document.hidden || !playing || s.man.asleep || s.man.here < 1 || desk.childElementCount) return
    const a = s.arms[Math.random() < 0.6 ? 1 : 0], q = s.rest(a.side)
    if (gripped || Math.hypot(a.x - q.x, a.y - q.y) > 4) return
    if (Math.random() < 0.55) void (async () => { for (let i = 0; i < 2; i++) { await s.arm(a.side, q, 'tap', 0.13); await s.arm(a.side, q, 'rest', 0.1); A.tapNail() } })()
    else void s.arm(a.side, { ...q, r: q.r + 3 }, 'rest', 0.7).then(() => s.arm(a.side, q, 'rest', 0.8))
  }, 5200)

  // ------------------------------------------------ the night
  const T_ = (k: Thing | 'gloves'): Kind => k
  const scaleOf = (k: Kind) => (k === 'sugar' ? 1 : k === 'brolly' ? 0.62 : k === 'flask' ? 0.66 : k === 'coat' ? 0.66 : 0.66)
  /** Things that are his now and are not on his body lie at his side. */
  const hisSpot = (k: Thing): [number, number] => { const l = s.l; return l.kind === 'wide' ? [Math.min(l.W - 40 * l.hs, l.pileHim[0] + (k === 'flask' ? 86 : 30) * l.hs), l.pileHim[1] + (k === 'flask' ? -14 : 96) * l.hs] : [l.cx + (k === 'flask' ? -132 : 142) * l.hs, l.edge + (k === 'flask' ? -34 : 26) * l.hs] }
  function wear(k: Thing | 'gloves') {
    if (k === 'coat') s.man.coat = true
    else if (k === 'gloves') s.arms.forEach((a) => (a.glove = 1))
    else if (k !== 'sugar') { const [a, b] = hisSpot(k); s.prop(`h-${k}`, T_(k), a, b, (s.l.kind === 'wide' ? s.l.ps * scaleOf(k) : s.l.hs * (k === 'flask' ? 0.62 : 0.6)), { z: s.l.kind === 'wide' ? 0 : 5, r: k === 'brolly' && s.l.kind !== 'wide' ? -0.9 : 0 }) }
    s.wake()
  }
  /** Puts something of his on the table. */
  async function stakeHis(k: Thing | 'gloves') {
    const [a, b] = spot.pot(0)
    if (k === 'gloves') { await mine(s.run(gloveKey, 0.8, (q) => s.arms.forEach((r) => (r.glove = 1 - q)))) } else if (k === 'coat') s.man.coat = false
    const from = s.find(`h-${k}`); s.drop(`h-${k}`)
    const p = s.prop('potH', T_(k), from?.x ?? s.l.cx + 40 * s.l.hs, from?.y ?? s.l.edge + 30 * s.l.hs, s.l.ps * scaleOf(k), { z: 2 })
    A.cloth(); void s.arm(1, s.at(1, a, b, -30), 'flat', 0.45)
    await mine(s.go(p, { x: a, y: b }, 0.45)); void s.back(1)
  }
  const gloveKey = {}

  /** The room as it is when that part of the night begins. */
  function set(b: number) {
    s.clear(); hid = false; onCaught = null; gripped = false; rd = null
    const T = at('things'), C = at('c1')
    s.man = { here: b ? 1 : 0, coat: st.his.includes('coat'), wool: b > T ? 1 : -1, low: b > T ? 1 : 0, asleep: 0 }
    Object.assign(s, { near: st.roof ? clamp(st.roof / FULL + 0.15, 0, 1) : 0, crack: b >= at('loop') ? crackOf() : 0, fallen: 0, dawn: 0, swing: 0, glow: 1, dark: 0, bend: b > T ? 1 : 0, myBend: 0, showDeck: b ? 1 : 0, deckAt: 0, slotA: 0, lobby: false, sip: 0 })
    for (const a of s.arms) Object.assign(a, s.rest(a.side), { pose: POSE.rest, glove: st.gl === 'him' ? 1 : 0, got: null, up: 0 })
    s.me.glove = b <= at('gloves') ? 1 : 0
    st.his.forEach((k) => k !== 'coat' && wear(k))
    if (b) piles()
    if (b > C || b === C) { if (b > C) { const [a, c] = spot.glass(); s.prop('glass', 'glass', a, c, s.l.ps * 0.8, { z: 3 }) } }
    stage.classList.remove('is-dry')
    s.wake()
  }
  async function note() {
    const m = mid(), p = s.prop('till', 'till', m.x + 10, s.H - 74 * s.l.hs - (s.l.kind === 'flat' ? 10 : 0), s.l.hs * (s.l.kind === 'tall' ? 1.05 : 1.1), { z: 6 })
    root.dataset.wait = 'note'
    await mine(new Promise<void>((ok) => { hot('note', () => [p.x - 140 * p.s, p.y - 80 * p.s, 190 * p.s, 130 * p.s], UI.note, { on: () => ok() }, { tag: true }) }))
    delete root.dataset.wait; drop('note')
    A.paper(); void s.go(p, { k: 1 }, 0.3); await wait(280)
    desk.innerHTML = `<div class="bt-form" id="bt-n"><header><b>${esc(NOTE.head[L])}</b></header>${NOTE.p.map((q) => `<p>${esc(q[L])}</p>`).join('')}<button type="button" class="bt-go">${esc(UI.put[L])}</button></div>`
    const b = desk.querySelector('button')!
    desk.firstElementChild!.setAttribute('role', 'group'); b.setAttribute('aria-describedby', 'bt-n'); b.focus({ preventScroll: true })
    await mine(new Promise<void>((ok) => b.addEventListener('click', () => ok(), { once: true })))
    A.paper(); desk.firstElementChild!.classList.add('is-off'); await wait(calm ? 0 : 340); desk.innerHTML = ''
    p.k = 0
    void s.go(p, { y: s.H + 160 * p.s }, 0.5).then(() => s.drop('till'))
    await wait(600)
    A.steps(); void s.go(s.man, { here: 1 }, 1.1)
    await wait(700)
    await talk('a1')
    void s.arm(1, s.at(1, s.l.deck[0], s.l.deck[1], -20), 'touch', 0.5); await wait(420)
    s.showDeck = 1; A.put(0.2); s.wake(); await wait(260); void s.back(1); piles(); A.sugar()
    await talk('a2')
  }
  async function s1() {
    await sugarBet()
    void say('a3')
    await dealOut(DEALS.s1, false, true)
    sleeveHot()
    const r = await round('s1', { after: async (i, won) => { if (!i) { hands.forEach((h) => h.id.startsWith('card') && h.tag(false)); await mine(Promise.race([say(won ? 'a4' : 'a5'), wait(1500)])) } } })
    await sugarTo(r === 'him' ? 1 : 0)
    void say(r === 'him' ? 'a7' : 'a6')
    await gather(); drop('sleeve')
    await wait(900)
  }
  async function s2() {
    await sugarBet()
    void say('a8')
    await dealOut(DEALS.s2, false)
    sleeveHot()
    let open = false
    const steal = async () => {
      // he wants to be seen
      hid = true
      await mine(s.arm(0, s.at(0, s.l.pot[0] - 10, s.l.pot[1] - 14, -58), 'pinch', 0.4)); const p = s.find('pot1') ?? s.find('pot0')
      if (p) { A.sugar(); void s.go(p, { x: s.l.cx - 150 * s.l.hs, y: s.l.edge + 34 * s.l.hs, s: s.l.ps * 0.5, a: 0 }, 0.5) }
      void s.back(0, 0.5); void s.go(s, { peek: 1 }, 0.5, 0.35); await wait(420)
      get('sleeve')?.tag(true)
      void say('a9')
    }
    const pull = async () => {
      get('sleeve')?.tag(false); open = true
      await falls('s2')
      await mine(say('a11'))
      const r = rd!
      await openHis([0, 1, 2].filter((k) => r.his[k].turn < 1))
    }
    let res = await round('s2', { after: async (i) => { if (!i) await steal() } })
    if (res === 'caught') { await pull(); void say('a12'); drop('sleeve'); res = await round('s2', { from: rd!.cur, score }) }
    if (!open) {
      // all three gone and nobody touched his arm: he leaves it there
      void say('a10'); get('sleeve')?.tag(true); root.dataset.wait = 'sleeve'
      await mine(caught()); delete root.dataset.wait
      await pull(); drop('sleeve')
    }
    const card12 = s.find('fell'); if (card12) s.drop('fell')
    const p1 = s.props.find((p) => p.id.startsWith('pot') && p.a < 1); if (p1) { p1.a = 1; p1.s = s.l.ps }
    await sugarTo(res === 'him' ? 1 : 0)
    await gather(); drop('sleeve')
    await talk('a13')
    await wait(500)
  }
  /** What was up his sleeve comes down on the counter. */
  async function falls(why: 's2' | 'turn') {
    const l = s.l, q = s.hold(), sw = s.cw_()
    void s.go(s, { felt: 0, peek: 0 }, 0.12)
    const c = s.card(why === 's2' ? { n: 1, s: 'o' } : HID, why === 's2' ? 0 : 1)
    Object.assign(c, { x: q.x + 50 * l.hs, y: l.edge + 60 * l.hs, r: 1.3, s: sw * 0.9, on: 'air', z: 60, bent: why === 'turn' })
    A.turn(-0.2)
    const to = why === 's2' ? { x: l.cx, y: l.my + l.ch * 0.2 } : { x: l.cx, y: l.ry + l.ch * 0.42 }
    await mine(s.go(c, { ...to, r: why === 's2' ? 0.35 : 0.09, s: why === 's2' ? sw : Math.min(sw * 1.5, (l.kind === 'flat' ? 0.86 : 1.5)) }, 0.55))
    c.on = 'table'; A.put()
    if (why === 's2') { await wait(260); await mine(s.go(c, { turn: 1 }, 0.25)); await wait(350); void s.go(c, { x: l.deck[0], y: l.deck[1], r: 0, turn: 0 }, 0.4).then(() => (s.cards = s.cards.filter((v) => v !== c))) }
    return c
  }
  async function things() {
    const arm = s.arms[1]
    s.bend = 0; A.glassDown(); void s.go(s, { sip: 1 }, 0.6); void s.arm(0, s.at(0, s.l.cx - 100 * s.l.hs, s.l.edge + 146 * s.l.hs, -64), 'grip', 0.6)
    await mine(s.arm(1, s.at(1, s.l.cx + 34 * s.l.hs, s.l.edge + 112 * s.l.hs, -62, 142), 'pinch', 0.7))
    arm.got = 'spoon'; A.stir()
    await mine(s.run(stirKey, calm ? 0 : 1.1, (k) => { const q = s.at(1, s.l.cx + (34 + Math.cos(k * 19) * 9) * s.l.hs, s.l.edge + (112 + Math.sin(k * 19) * 5) * s.l.hs, -62, 142); arm.x = q.x; arm.y = q.y }))
    A.spoonBend(); hear(CAP.spoon); void s.arm(1, s.at(1, s.l.cx + 62 * s.l.hs, s.l.edge + 106 * s.l.hs, -66, 142), 'pinch', 1); void s.go(s, { bend: 1 }, 1.1); await wait(1200)
    await talk('b1')
    arm.got = null; void s.back(1); void s.back(0); void s.go(s, { sip: 0 }, 0.8)
    A.stool(); hear(CAP.stool); void s.go(s.man, { low: 1 }, 0.16); s.shake = 0.3; s.wake()
    await wait(500); await talk('b2')
    void s.arm(0, { ...s.rest(0), r: -80 }, 'grip', 0.4); void s.arm(1, { ...s.rest(1), r: -84 }, 'grip', 0.4); A.cloth(0.6)
    void say('b3')
    // the blanket is on your side
    const m = mid(), p = s.prop('blanket', 'blanket', m.x, s.H + 80, s.l.hs * 1.35, { k: 1, z: 6 })
    await mine(s.go(p, { y: Math.min(m.y, s.H - 70 * p.s) }, 0.4))
    root.dataset.wait = 'blanket'
    await give('blanket', p, UI.blanket, () => [s.l.cx, s.l.edge - 40 * s.l.hs], [150, 100])
    delete root.dataset.wait
    s.drop('blanket'); s.man.wool = 0; A.cloth(); s.wake()
    void s.back(0); void s.back(1)
    await talk('b4')
    hear(CAP.fray); void s.go(s.man, { wool: 0.52 }, 5, 0, (k) => k)
    fray(380, 11000)
    await talk('b5')
    await mine(s.go(s.man, { wool: 1 }, 2.6, 0, (k) => k)); clearInterval(threads)
    const [a, b] = [s.l.cx, s.l.ry + s.l.ch * 0.2], f = s.prop('rest', 'blanket', s.l.cx, s.l.edge + 30 * s.l.hs, s.l.hs * 1.2, { k: 0, z: 6 })
    void s.arm(0, s.at(0, a - 40 * s.l.hs, b - 10, -40), 'flat', 0.5); void s.arm(1, s.at(1, a + 40 * s.l.hs, b - 10, -40), 'flat', 0.5)
    void s.go(f, { x: a, y: b }, 0.5)
    await talk('b6')
    void s.back(0); void s.back(1)
    await mine(s.go(f, { a: 0, y: b + 30 }, 0.7, 0.4)); s.drop('rest')
  }
  const stirKey = {}
  /** Something of yours that has to cross the counter: dragged there, or sent with a touch. */
  async function give(id: string, p: Prop, label: Text, to: () => [number, number], size: [number, number], tag: boolean | number = true): Promise<void> {
    await mine(new Promise<void>((ok) => giveHot(id, p, label, to, size, ok, tag)))
    drop(id)
  }
  function giveHot(id: string, p: Prop, label: Text | string, to: () => [number, number], size: [number, number], ok: () => void, tag: boolean | number = true, name?: string) {
    const home = { x: p.x, y: p.y }
    let ox = 0, oy = 0, sx = 0, sy = 0, moved = 0, grab = false, gone = false
    const hold = () => { s.me.over = false; s.me.pose = POSE.flat; s.me.r = 4; s.me.x = p.x + 16 * s.l.hs; s.me.y = p.y + 150 * s.l.hs }
    const off = () => { gone = true; const [a, b] = to(); hold(); void s.run(s.me, 0.4, (k) => { hold(); s.me.on = k < 0.6 ? 1 : (1 - k) / 0.4 }); void s.go(p, { x: a, y: b }, 0.32).then(ok) }
    hot(id, () => { const w = size[0] * p.s, h = size[1] * p.s; return [p.x - w / 2, p.y - h / 2, w, h] }, label, {
      on(a, b, key) { if (gone) return; if (key) return off(); grab = true; moved = 0; sx = a; sy = b; ox = p.x - a; oy = p.y - b; A.cloth(0.5); hold(); void s.run(s.me, 0.14, (k) => (s.me.on = Math.max(s.me.on, k))) },
      to(a, b) { if (!grab || gone) return; moved = Math.max(moved, Math.hypot(a - sx, b - sy)); p.x = a + ox; p.y = b + oy; hold(); s.wake(0.05) },
      off(key, lost) { if (key || !grab || gone) return; grab = false; if (!lost && (moved < 9 || p.y < home.y - 60 || Math.hypot(p.x - to()[0], p.y - to()[1]) < 110)) return off(); void s.go(p, home, 0.28); void s.go(s.me, { on: 0 }, 0.25) },
      click: off,
    }, { tag, at: 'low', name })
  }
  async function glovesHand() {
    // everything he has, against what keeps your hands warm
    const n = st.sug[1]; void say('b7')
    for (let i = 0; i < n; i++) { st.sug[1]--; piles(); const [a, b] = spot.pot(0), [fx, fy] = spot.him(st.sug[1]), q = s.prop(`pot${i}h`, 'sugar', fx, fy, s.l.ps * 0.9, { z: 2 }); A.sugar(); void s.go(q, { x: a + ((i % 3) - 1) * 17 * s.l.ps, y: b - 6 - i * 4 * s.l.ps, r: (i % 3) * 0.3 - 0.3 }, 0.35); await wait(110) }
    const m = mid(), p = s.prop('g', 'gloves', m.x, s.H + 90, s.l.hs * 1.15, { z: 6 })
    await mine(s.go(p, { y: Math.min(m.y, s.H - 74 * p.s) }, 0.4))
    root.dataset.wait = 'gloves'
    s.me.glove = 0
    await give('gloves', p, UI.gloves, () => { const [a, b] = spot.pot(1); return [a, b + 6] }, [130, 130])
    delete root.dataset.wait
    p.z = 3; void s.go(p, { s: s.l.ps * 0.66 }, 0.2)
    await dealOut(DEALS.g, false, 14)
    sleeveHot(); hid = false
    await round('g')
    // his, all of it
    const [a, b] = [s.l.cx, s.l.edge + 74 * s.l.hs]
    A.cloth(); void s.go(p, { x: a, y: b, s: s.l.hs * 0.8 }, 0.5)
    const back = s.props.filter((q) => q.id.startsWith('pot')); void Promise.all(back.map((q, i) => { const [c, d, r] = spot.him(i); return s.go(q, { x: c, y: d, r, s: s.l.ps * 0.85 }, 0.4) })).then(() => { back.forEach((q) => s.drop(q.id)) })
    st.sug[1] += n; st.gl = 'him'
    await gather(); piles(); drop('sleeve')
    void say('b8')
    await wait(300); s.drop('g'); A.cloth()
    void s.arm(0, s.at(0, s.l.cx - 26 * s.l.hs, s.l.edge + 206 * s.l.hs, -44), 'open', 0.5); void s.arm(1, s.at(1, s.l.cx + 26 * s.l.hs, s.l.edge + 206 * s.l.hs, -44), 'open', 0.5)
    await wait(500)
    for (const q of s.arms) { A.cloth(0.8); await mine(s.go(q, { glove: 1 }, 1.25)) ; await wait(180) }
    for (const i of [0, 1] as const) void s.arm(i, { ...s.at(i, s.l.cx + (i ? 26 : -26) * s.l.hs, s.l.edge + 206 * s.l.hs, -44) }, 'grip', 0.35)
    await wait(480); for (const i of [0, 1] as const) void s.arm(i, { ...s.at(i, s.l.cx + (i ? 26 : -26) * s.l.hs, s.l.edge + 206 * s.l.hs, -44) }, 'open', 0.35)
    await talk('b9')
    void s.back(0); void s.back(1)
    await wait(400)
  }
  // ---------------- the glass
  async function putGlass() {
    const [a, b] = spot.glass(), arm = s.arms[1]
    arm.got = 'glass'
    await mine(s.arm(1, s.at(1, s.l.cx + 40 * s.l.hs, s.l.ry - s.l.ch * 0.1, -30, 142), 'pinch', 0.7))
    await talk('c1')
    await mine(s.arm(1, s.at(1, a, b, -30, 142), 'pinch', 0.5))
    arm.got = null; s.prop('glass', 'glass', a, b, s.l.ps * 0.8, { z: 3 }); A.glassDown()
    await wait(200); void s.back(1)
  }
  async function cup(k: 'c1' | 'c2' | 'c3') {
    if (k === 'c1') { await putGlass(); void say('c2'); deckHot() } else deckHot(k === 'c2' ? 30 : 16)
    await dealOut(DEALS[k], false)
    if (k === 'c1') void say('c3'); else void say(k === 'c2' ? 'c5' : 'c10')
    hid = false; sleeveHot()
    const hide = async (i: number) => {
      if (i !== 0) return
      // he straightens his pack, and one card does not come back
      const d = s.l.deck
      await mine(s.arm(0, s.at(0, d[0] - 12, d[1] + 8, -62), 'touch', 0.42)); A.slide(0.2, 0.55); hid = true
      await mine(s.back(0, 0.5, 'rest')); A.cloth(0.35)
      if (k === 'c3') void s.go(s, { peek: 0.42 }, 0.8, 0.3)
    }
    let r = await round(k, { after: hide })
    if (r !== 'caught') {
      void say(k === 'c1' ? 'c4' : k === 'c2' ? 'c6' : 'c7')
      if (k === 'c3') {
        // he has run out of ways of saying it: the arm stays there
        get('sleeve')?.tag(true); root.dataset.wait = 'sleeve'
        r = await mine(caught()); delete root.dataset.wait
      } else {
        const q = await mine(Promise.race([caught(), wait(2300).then(() => 'on' as const)]))
        onCaught = null; if (q === 'caught') r = 'caught'
      }
    }
    if (r === 'caught') { st.b = at('turn'); keep(); return true }
    hid = false; await gather(); drop('sleeve')
    return false
  }
  // ---------------- the turn
  async function turn() {
    root.dataset.beat = 'turn'; piles(); drop('card*', 'deck'); clearSay(); saying++; talking = false
    if (!s.cards.length) { hid = false }
    s.cards.forEach((c) => void s.go(c, { dim: 1 }, 0.3))
    const c = await falls('turn')
    hear(CAP.fell); void s.arm(0, s.rest(0), 'open', 0.6)
    await wait(1100)
    get('sleeve')?.rm(); gripped = false; void s.go(s.me, { on: 0 }, 0.5)
    await talk('d1', 'd2')
    void s.go(s, { near: 0.15 }, 2)
    await talk('d3')
    s.cards = s.cards.filter((q) => q !== c); s.cards.push(c)
    await gather()
    await talk('d4')
  }
  /** What you still have, laid out on your side. Whoever reaches for something bets it. */
  async function chooseStake(tag: boolean | number): Promise<Thing> {
    const list: Thing[] = [...st.mine, 'sugar'], l = s.l, n = list.length, w = l.kind === 'flat' ? l.W * 0.46 : Math.min(l.W, l.kind === 'wide' ? 610 * l.hs : 620), x0 = l.kind === 'flat' ? l.W * 0.53 : l.kind === 'wide' ? l.cx - 34 * l.hs - w / 2 : (l.W - w) / 2
    const k = Math.min(l.hs * 1.2, w / n / 128)
    const ps = list.map((t, i) => { const p = s.prop(`my${i}`, T_(t), x0 + (w * (i + 0.5)) / n, s.H + 120, k * (t === 'sugar' ? 1.15 : t === 'brolly' ? 0.76 : 0.94), { z: 6 }); void s.go(p, { y: l.kind === 'wide' ? Math.min(l.hy, s.H - 74 * k - 48) : l.hy }, 0.4, i * 0.07); return p })
    await wait(560)
    root.dataset.wait = 'stake'; idle = 0
    const i = await mine(new Promise<number>((ok) => list.forEach((t, j) => giveHot(`bet${j}`, ps[j], TAG[t], () => spot.pot(1), [(Math.min(w / n, 128 * k) - 4) / ps[j].s, (132 * k) / ps[j].s], () => ok(j), tag, `${UI.bet[L].replace('{x}', THING[t][L])} (${j + 1})`))))
    delete root.dataset.wait; drop('bet*')
    const p = ps[i]; p.id = 'potM'; p.z = 3; void s.go(p, { s: s.l.ps * scaleOf(p.kind) }, 0.2)
    ps.forEach((q, j) => j !== i && void s.go(q, { y: s.H + 140 }, 0.35).then(() => s.drop(q.id)))
    A.cloth(0.8); await wait(260)
    return list[i]
  }
  async function loop() {
    const first = st.n === 0
    if (first) await talk('d5')
    deckHot(first ? 60 : 30)
    const his: Thing | 'gloves' = st.his.length ? st.his[st.his.length - 1] : st.gl === 'him' ? 'gloves' : 'sugar'
    void say(first ? 'd6' : st.n === 2 && !st.slips ? 'e8' : 'e3')
    await stakeHis(his)
    const mineK = await chooseStake(first ? true : 9)
    await dealOut(DEALS[(['l1', 'l2', 'l3', 'l4'] as const)[Math.min(3, st.n)]], true, 24)
    if (first) void say('d7')
    const r = await round((['l1', 'l2', 'l3', 'l4'] as const)[Math.min(3, st.n)], { open: true })
    st.n++
    const pm = s.find('potM'), ph = s.find('potH')
    if (r === 'him') {
      A.cloth()
      if (mineK !== 'sugar') { st.mine = st.mine.filter((t) => t !== mineK); st.his.push(mineK) } else st.sug[1]++
      if (pm) void s.go(pm, { x: s.l.cx, y: s.l.edge + 40 * s.l.hs, a: mineK === 'coat' || mineK === 'sugar' ? 0 : 1 }, 0.5).then(() => { s.drop('potM'); wear(mineK) })
      if (ph) void s.go(ph, { x: s.l.cx + 20, y: s.l.edge + 40 * s.l.hs, a: 0 }, 0.5).then(() => { s.drop('potH'); if (his === 'gloves') { void s.run(gloveKey, 0.7, (q) => s.arms.forEach((a) => (a.glove = q))) } else wear(his) })
      await gather()
      keep()
      if (st.n - st.slips === 1) await talk('e1', mineK, 'e2'); else await talk(mineK)
    } else {
      st.slips++
      // it is yours again, and that is the trouble with it
      if (his === 'gloves') st.gl = 'gone'; else if (his !== 'sugar') st.his = st.his.filter((t) => t !== his)
      const m = mid()
      if (pm) void s.go(pm, { y: s.H + 140 }, 0.5).then(() => s.drop('potM'))
      A.cloth(); if (ph) { ph.z = 6; void s.go(ph, { x: m.x, y: Math.min(m.y, s.H - 80), s: s.l.hs * 1.1 }, 0.55) }
      await gather(); keep()
      hear(CAP.frayed)
      if (ph) { void s.go(ph, { k: his === 'sugar' ? 0 : 0.82 }, 3.4, 0.2, (k) => k); fray(400, 3600) }
      await talk(st.slips === 1 ? 'e4' : 'e5')
      if (ph) await mine(s.go(ph, { y: s.H + 120, a: 0 }, 0.5)); s.drop('potH')
    }
    keep(); await roofUp(r === 'him' ? 1 : 2)
    await wait(1200)
  }
  async function last() {
    deckHot(30)
    A.roof(0.7); s.shake = 0.6; s.dust(20); s.wake(1); hear(CAP.roof); void s.go(s, { near: 1 }, 2.4); tell(CAP.stools)
    await wait(500)
    await talk('f1')
    let g = s.find('glass'); if (!g) { const [a, b] = spot.glass(); g = s.prop('glass', 'glass', a, b, s.l.ps * 0.8, { z: 3 }) }
    const [a, b] = spot.pot(0)
    await mine(s.arm(1, s.at(1, g.x, g.y, -30, 150), 'pinch', 0.4)); void s.arm(1, s.at(1, a, b, -30, 150), 'pinch', 0.5); await mine(s.go(g, { x: a, y: b - 4, s: s.l.ps * 1.05 }, 0.5)); A.glassDown(); void s.back(1)
    const [c, d] = spot.pot(1), q = s.prop('potM', 'sugar', mid().x, s.H + 40, s.l.ps * 1.1, { z: 3 }); A.sugar(); void s.go(q, { x: c, y: d + 6 }, 0.5)
    void say('f2')
    await dealOut(DEALS.end, true, 30)
    const r = await round('end', { open: true })
    drop('deck')
    if (r === 'him') void endLose(); else void endWin()
    return never<void>()
  }

  // ------------------------------------------------ from one part to the next
  const PLAY: (() => Promise<unknown>)[] = [note, s1, s2, things, glovesHand, () => cup('c1'), () => cup('c2'), () => cup('c3'), turn, loop, last]
  async function next(b: number): Promise<void> {
    st.b = b; keep()
    root.dataset.beat = BEATS[b]
    const jump = await mine(Promise.resolve(PLAY[b]()))
    if (b >= at('c1') && b <= at('c3')) return next(jump === true ? at('turn') : b + 1)
    if (b === at('loop')) return next(st.mine.length && st.n < 4 ? b : at('last'))
    return next(b + 1)
  }
  function stopAll() {
    clearInterval(threads); run++; saying++; talking = false; hurry = null; hands.slice().forEach((h) => h.rm()); s.halt(); onCaught = null; hid = false; gripped = false; rd = null
    for (const k of ['wait', 'hand', 'trick', 'score', 'grip']) delete root.dataset[k]
    s.slot = -1; idle = 0
  }
  function begin(b: number) {
    stopAll(); desk.innerHTML = ''; stage.classList.remove('is-title', 'is-end'); title.hidden = true; clearSay()
    delete root.dataset.end; playing = true
    if (window.scrollY) window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
    if (!b) st = fresh()
    st.b = b; set(b); keep()
    void next(b)
  }

  // ------------------------------------------------ how it ends
  const own = (): (Thing | 'gloves')[] => [...st.his, ...(st.gl === 'him' ? ['gloves' as const] : [])]
  async function leaves(...ks: Key[]) {
    s.arms.forEach((a) => (a.got = null)); s.props.filter((p) => p.id.startsWith('h-')).forEach((p) => void s.go(p, { a: 0 }, 0.6))
    void s.go(s, { showDeck: 0 }, 0.5); s.drop('glass')
    await wait(400)
    void s.go(s.man, { here: 0.75 }, 0.9)
    await talk(...ks)
    A.steps(); await mine(s.go(s.man, { here: 0 }, 1.5)); clearSay()
  }
  async function endLose() {
    root.dataset.beat = 'end'; void say('g1')
    const g = s.find('glass'); s.drop('potM')
    await wait(700)
    if (g) { await mine(s.arm(1, s.at(1, g.x, g.y, -30, 150), 'pinch', 0.4)); void s.arm(1, s.at(1, s.l.cx + 60 * s.l.hs, s.l.edge + 60 * s.l.hs, -50), 'pinch', 0.6); await mine(s.go(g, { x: s.l.cx + 60 * s.l.hs, y: s.l.edge + 40 * s.l.hs, a: 0, s: s.l.ps * 0.6 }, 0.6)) }
    await gather(); await wait(700)
    A.roof(1); s.shake = 1; s.dust(60); hear(CAP.roof); void s.go(s, { crack: 1 }, 2.6); await wait(900)
    await leaves('g2')
    await wait(500); finish('lose')
  }
  async function endWin() {
    root.dataset.beat = 'end'; drop('sleeve')
    await talk('g3')
    const g = s.find('glass')!, m = mid(); s.drop('potM'); g.z = 6
    void gather()
    await mine(s.go(g, { x: m.x, y: Math.min(m.y, s.H - 80), s: s.l.hs * 1.5 }, 0.7)); A.glassDown()
    root.dataset.wait = 'glass'
    await mine(new Promise<void>((ok) => { hot('glass', () => s.rectOf(g, 90, 90), UI.glass, { on: () => ok() }, { tag: true }) }))
    delete root.dataset.wait; drop('glass')
    s.me.over = false; s.me.pose = POSE.grip; s.me.glove = 0; s.me.r = 0; s.me.x = g.x + 8; s.me.y = g.y + 118 * s.l.hs
    await mine(s.go(s.me, { on: 1 }, 0.3)); void s.go(g, { y: s.H + 160 }, 0.6); await mine(s.go(s.me, { y: s.H + 330 * s.l.hs }, 0.6)); s.me.on = 0; s.drop('glass'); tell(CAP.glass)
    hear(CAP.stop); stage.classList.add('is-dry'); layers[0].set(0, 5); void s.go(s, { dawn: 0.75 }, 7)
    s.arms[1].got = 'spoon'; void s.go(s, { bend: 0 }, 1.6)
    void s.arm(1, s.at(1, s.l.cx + 14 * s.l.hs, s.l.edge + 122 * s.l.hs, -66), 'pinch', 1)
    void s.go(s.man, { asleep: 1 }, 3, 0.8)
    await talk('g4')
    await wait(1600)
    const sp = s.prop('mySpoon', 'spoon', s.l.kind === 'wide' ? s.l.mug![0] + 80 * s.l.hs : m.x + 30, s.l.kind === 'wide' ? s.l.mug![1] + 50 * s.l.hs : m.y, s.l.hs * 1.5, { k: 0, z: 6 })
    await wait(800); A.spoonBend(); void s.go(sp, { k: 1 }, 2)
    await wait(2600); finish('win')
  }
  function endBack() {
    const early = st.b < at('turn')
    stopAll(); s.mixAt = s.split = 0; s.cards.forEach((c) => (c.on = 'table')); root.dataset.beat = 'end'; clearSay(); s.felt = s.peek = 0
    void (async () => {
      void s.go(s.me, { on: 0 }, 0.3); const a = s.deckAt; void s.run(deckKey, 0.4, (k) => (s.deckAt = a + (-40 * s.l.hs - a) * k)); A.sweep()
      s.props.filter((p) => /^(pot|my)/.test(p.id)).forEach((p) => void s.go(p, { a: 0 }, 0.4))
      s.cards.forEach((c, i) => void s.go(c, { x: s.l.deck[0], y: s.l.deck[1] - 40 * s.l.hs, r: 0, s: s.l.cw / 100, turn: 0, dim: 0 }, 0.4, i * 0.03))
      void s.arm(1, s.at(1, s.l.deck[0], s.l.deck[1] - 20 * s.l.hs, -24), 'touch', 0.4)
      await wait(700); s.cards = []; void s.back(0)
      await talk('g5'); void s.back(1)
      await leaves('g2'); await wait(500); finish('back', early)
    })()
  }
  function endRoof() {
    stopAll(); s.mixAt = s.split = 0; root.dataset.beat = 'end'; clearSay()
    void (async () => {
      A.roof(1); s.shake = 1; s.dust(70); void s.go(s, { crack: 1, glow: 0.55 }, 1.4)
      s.props.filter((p) => /^(pot|my)/.test(p.id)).forEach((p) => void s.go(p, { a: 0 }, 0.4)); s.cards.forEach((c) => void s.go(c, { dim: 1 }, 0.4))
      // now it is his hand on your sleeve
      Object.assign(s.me, { over: false, pose: POSE.flat, r: 8, glove: 0, x: s.l.cx + 20 * s.l.hs, y: Math.min(s.H - 66 * s.l.hs, s.l.edge + 352 * s.l.hs) })
      s.taken = true
      void s.go(s.me, { on: 1 }, 0.4)
      void say('g6'); await wait(500)
      const y = s.me.y + 26 * s.l.hs
      await mine(s.arm(0, s.at(0, s.l.cx + 14 * s.l.hs, y, -12, 130), 'grip', 0.6)); A.cloth()
      await wait(700)
      const a = s.arms[0], ax = a.x, ay = a.y, mx = s.me.x, my = s.me.y
      void s.run(a, 1.3, (k) => { a.x = ax + k * s.W * 0.4; a.y = ay - k * 60; s.me.x = mx + k * s.W * 0.4; s.me.y = my - k * 60 })
      void s.go(s, { dark: 1 }, 1.2); A.steps(); await wait(1500)
      hear(CAP.canopy, -0.4); A.canopy(); await wait(2600)
      s.cards = []; s.props = []; s.me.on = 0; s.man.here = 0; s.showDeck = 0; s.fallen = 1; s.taken = false; s.wake()
      await talk('g2'); clearSay()
      void s.go(s, { dark: 0.35 }, 1.4); await wait(600)
      finish('roof')
    })()
  }
  function finish(e: EndKey, early = false) {
    playing = false; memo = null; clearSay()
    const had = getNote<string[]>(ENDED, []); setNote(ENDED, [...had.filter((q) => q !== e), e])
    const met = !early
    if (e === 'win') setNote(MARKED, 'glass'); else if (met) setNote(MARKED, 'card')
    if (e !== 'win' && met) { const c = s.card(HID, 1); Object.assign(c, { bent: true, x: s.l.col[1], y: s.l.ry + s.l.ch * 0.3, r: 0.12, s: s.l.cw / 100 }) }
    st.b = early ? at('c1') : at('last'); keep()
    root.dataset.end = e
    const o = own(), see = SEEN[o.includes('brolly') ? 'brolly' : o.includes('coat') ? 'coat' : o.includes('flask') ? 'flask' : o.includes('gloves') ? 'gloves' : 'none'], q = ENDS[e]
    const ps = q.p.map((p) => p[L].replace('{what}', see[L]))
    if (e === 'back' && early) ps.push(EARLY[L]); else ps.push(MARK[e === 'win' ? 'glass' : 'card'][L])
    A.paper(); stage.classList.add('is-end')
    desk.innerHTML = `<div class="bt-form is-last" tabindex="-1"><header><b>${esc(NOTE.head[L])}</b><span>${esc(q.at[L])}</span></header>
      <figure>${photo(e, o, e === 'lose' ? see[L] : ps[0])}</figure><div>${ps.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <div class="bt-again"><button type="button" class="bt-go" data-b="${early ? at('c1') : at('last')}">${esc((early ? UI.go : UI.last)[L])}</button>${early ? '' : `<button type="button" class="bt-go is-2" data-b="${at('turn')}">${esc(UI.turn[L])}</button>`}<button type="button" class="bt-go is-2" data-b="0">${esc(UI.over[L])}</button></div></div>`
    const f = desk.firstElementChild as HTMLElement
    f.focus({ preventScroll: true })
    f.addEventListener('click', (v) => {
      const b = (v.target as HTMLElement).closest<HTMLElement>('[data-b]')?.dataset.b
      if (b === undefined) return
      const n = Number(b)
      if (n === at('turn')) st = { ...fresh(), b: n, gl: 'him', sug: [2, 6] }
      else if (n === at('last')) st.roof = Math.min(st.roof, FULL - 3)
      layers[0].set(0.26, 2)
      begin(n)
    })
  }

  // ------------------------------------------------ coming in
  s.onPlace = () => {
    // the window changed: everything that was lying somewhere lies there again
    const r = rd
    if (r) { s.cards.forEach((c) => (c.s = s.l.cw / 100)); r.his.forEach((c, i) => Object.assign(c, s.place('his', i))); r.mine.forEach((c, i) => c && Object.assign(c, s.place('hand', i))); s.cards.filter((c) => c.z >= 20 && c.z < 30).forEach((c) => Object.assign(c, s.place('mine', c.z % 10))); r.done.forEach(([a, b, won], i) => { Object.assign(a, pair(i, won, true)); Object.assign(b, pair(i, won, false)) }) }
    if (playing) { piles(); st.his.forEach((k) => k !== 'coat' && s.find(`h-${k}`) && wear(k)) }
    const g = s.find('glass'); if (g && st.b < at('last')) { const [a, b] = spot.glass(); g.x = a; g.y = b }
    for (const [id, i] of [['potH', 0], ['potM', 1], ['pot1', 0], ['pot0', 1]] as const) { const p = s.find(id); if (p) [p.x, p.y] = spot.pot(i) }
    const f = s.props.filter((p) => /^(my\d|blanket|g|till)$/.test(p.id)); f.forEach((p, i) => { p.x = f.length > 1 ? (s.l.kind === 'flat' ? s.W * 0.53 : 0) + ((s.l.kind === 'flat' ? s.W * 0.46 : s.W) * (i + 0.5)) / f.length : mid().x; p.y = Math.min(mid().y, s.H - 74 * p.s) })
  }
  const felt = $('.bt-felt')
  s.onTick = () => { hands.forEach((h) => h.place()); placeSay(); stage.classList.toggle('is-hand', playing && (!!rd || root.dataset.wait === 'stake')) }
  const ro = new ResizeObserver(() => { s.size(); wet.style.height = `${s.l.edge}px`; felt.style.top = `${s.l.edge}px`; hands.forEach((h) => h.place()); placeSay() })
  ro.observe(stage)
  wet.style.height = `${s.l.edge}px`
  const back = memo && performance.now() - memo.at < 4000 ? memo.b : null
  memo = null
  if (back !== null) begin(back)
  else {
    // the counter as it was left
    const e = getNote<string[]>(ENDED, []).at(-1) as EndKey | undefined
    set(st.b || (e ? 0 : 1)); s.cards = []; s.lobby = true; stage.classList.add('is-title')
    if (!st.b && !e) { s.props = []; s.man.here = 1 }
    if (e && st.b >= at('last')) {
      s.props = []; s.man.here = e === 'win' ? 1 : 0; s.showDeck = 0; s.crack = e === 'back' ? s.crack : e === 'win' ? 0 : 1; s.near = 0
      if (e === 'win') { s.man.asleep = 1; s.dawn = 0.75; s.bend = 0; stage.classList.add('is-dry') } else { const c = s.card(HID, 1), t = s.l.kind === 'tall'; Object.assign(c, { bent: true, x: s.l.col[t ? 2 : 1], y: t ? s.l.edge + s.l.ch * 0.42 : s.l.ry + s.l.ch * 0.2, r: 0.14, s: (s.l.cw / 100) * (t ? 0.72 : 1) }) }
      if (e === 'roof') s.fallen = 1
    }
    root.dataset.beat = 'title'
    title.addEventListener('click', (v) => { const b = (v.target as HTMLElement).closest<HTMLElement>('[data-b]')?.dataset.b; if (b !== undefined) { if (Number(b) === at('last') && st.roof > FULL - 3) st.roof = FULL - 3; begin(Number(b)) } })
  }
  s.size(); placeSay()
  void document.fonts?.load("800 40px 'Archivo'").then(() => { s.forget(); s.wake() }, () => {})
  const still = () => stage.classList.toggle('is-still', document.hidden)
  document.addEventListener('visibilitychange', still)
  ctx.onEnd(() => {
    if (playing) memo = { b: st.b, at: performance.now() }
    run++; clearInterval(clock); clearInterval(alive); clearInterval(threads); s.stop(); ro.disconnect(); layers.forEach((q) => q.stop()); helps.forEach((h) => h.stop())
    hands.slice().forEach((h) => h.rm())
    document.removeEventListener('visibilitychange', still)
    window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('pointerdown', onPoint, true)
    for (const k of ['beat', 'line', 'wait', 'hand', 'trick', 'score', 'grip', 'end']) delete root.dataset[k]
  })
}

function body(L: Lang) {
  const st = getNote<Save>(SAVE, fresh()), b = clamp(Number(st.b) || 0, 0, BEATS.length - 1), over = getNote<string[]>(ENDED, []).length && b >= at('last')
  const go = b ? `<button type="button" class="bt-go" data-b="${b}">${esc((over ? UI.last : UI.go)[L])}</button><button type="button" class="bt-go is-2" data-b="0">${esc(UI.over[L])}</button>` : `<button type="button" class="bt-go" data-b="0">${esc(UI.start[L])}</button>`
  return `<section class="bt" aria-label="${esc(UI.scene[L])}">
    <canvas class="bt-back" aria-hidden="true"></canvas><div class="bt-rain" aria-hidden="true"><i></i><i></i></div><canvas class="bt-cv" aria-hidden="true"></canvas>
    <div class="bt-title"><h1><small>SCP-1440</small>${esc(UI.title[L])}</h1><p>${esc(UI.lead[L])}</p><div class="bt-start">${go}</div><p class="bt-long">${esc(UI.long[L])}</p></div>
    <div class="bt-felt" aria-hidden="true"></div><div class="bt-say" aria-hidden="true"></div>
    <p class="bt-sr sr-only" role="log" aria-live="polite"></p>
    <div class="bt-hots"></div><div class="bt-desk"></div>
  </section>`
}

export const view = () => {
  setHere(
    x('Play cards with the old man. Three each: he turns one, you answer it, and the higher number takes it. Two take the hand. If you think he is cheating, hold his sleeve.', 'Jogue cartas com o velho. Três para cada um: ele vira uma, você responde, e o número maior leva. Quem leva duas, leva a mão. Se achar que ele está roubando, segure a manga dele.'),
    x('Drag a card to the counter, or touch it. Keep your finger on his sleeve to feel what is under it. Push the deck back to him if you want to stop. On a keyboard: 1, 2 and 3 play, hold M for the sleeve, hold B to give back the deck, and the space bar lets him finish a sentence. Touch what he is saying to read it all at once.', 'Arraste uma carta até o balcão ou toque nela. Deixe o dedo na manga dele para sentir o que tem embaixo. Empurre o baralho de volta se quiser parar. No teclado: 1, 2 e 3 jogam, segure M para a manga, segure B para devolver o baralho, e o espaço adianta a fala. Toque na fala dele para ler tudo de uma vez.'),
  )
  return scpPage({
    id: '1440', trial: true, body, mount, scene: A.scene,
    file: {
      about: [
        x('He looks about eighty, and has not aged in the fifty years since the Foundation first met him. He does not say his name, where he was born or when.', 'Ele parece ter uns oitenta anos e não envelheceu nos cinquenta que se passaram desde que a Fundação o conheceu. Não diz o nome, nem onde ou quando nasceu.'),
        x('Wherever he stays for more than a few days, what people have made breaks, and it gets worse with time. People are hurt by it too. Only he and his things are spared: his clothes, a sack, a worn deck of cards and a small glass.', 'Onde ele fica mais do que alguns dias, o que foi feito por gente quebra, e piora com o tempo. As pessoas também sofrem com isso. Só escapam ele e o que é dele: a roupa, um saco, um baralho gasto e um copo pequeno de vidro.'),
        x('He says it all began when he played cards against three brothers and won. He looks for the third one, to give back the prizes, and his advice is never to win.', 'Ele conta que tudo começou quando jogou cartas contra três irmãos e ganhou. Procura o terceiro para devolver os prêmios, e o conselho dele é nunca ganhar.'),
      ],
      contain: [
        x('He is not contained. Every attempt ended badly for whoever was near, and he never fought back: he warned them that it was time to let him go.', 'Ele não está contido. Todas as tentativas acabaram mal para quem estava perto, e ele nunca reagiu: avisava que era hora de o soltarem.'),
        x('The Foundation follows him from far away, tries to work out the route he is made to walk, and keeps people out of his path.', 'A Fundação o acompanha de longe, tenta descobrir o caminho que ele é obrigado a fazer e afasta as pessoas de lá.'),
      ],
    },
    ours: x('The bus station, the night guard, the note, the three-card game, the cheating, his not being able to refuse a game, the deck that helps too much, the empty stools and the four endings are SCPVerse creations. That what he wins becomes his, and so is spared, is our reading of the file. The file does not say that anybody else could take over the prizes. In the file his effect takes days: here he had already been in town for six.', 'A rodoviária, o vigia, o bilhete, o jogo de três cartas, a trapaça, ele não poder recusar convite, o baralho que ajuda demais, os bancos vazios e os quatro fins são criação do SCPVerse. Que o que ele ganha passe a ser dele, e por isso escape, é a nossa leitura da ficha. Ela não diz que outra pessoa possa herdar os prêmios. Na ficha, o efeito leva dias: aqui ele já estava na cidade há seis.'),
  })
}
