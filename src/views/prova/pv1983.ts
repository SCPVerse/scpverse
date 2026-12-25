// SCP-1983, "Apagar a luz": the chapter, on trial at #/prova/1983. A house where light gives the shadows their edges.
// This file is the order of the story and the hand (pesquisa/capitulos/1983.md). The house is pv1983-house.ts, its rooms
// pv1983-rooms.ts, the paper pv1983-paint.ts and the words pv1983-words.ts.
import './pv1983.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { voice, type Line } from '../../audio/samples'
import { scpById, scps } from '../../data/scps'
import type { Lang } from '../../i18n'
import * as A from './pv1983-sound'
import { House, type Light } from './pv1983-house'
import type { RoomId } from './pv1983-rooms'
import { CAP, END_UI, ENDS, FIRST, HERE, LAST, MORE, SHEETS, UI, type EndKey } from './pv1983-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
// Until the coordinator writes 1983 into src/data/scps.ts, the page brings its own line. It goes away by itself then.
if (!scpById('1983')) scps.push({ id: '1983', cls: 'keter', author: 'DrEverettMann', route: null, site: null, name: x('Doorway to Nowhere', 'Porta para Lugar Nenhum'), hook: x('The front door of a farmhouse opens on another place, and what lives there needs light to have edges.', 'A porta da frente de uma casa de fazenda dá em outro lugar, e o que mora lá precisa de luz para ter borda.') })

const SAVE = 'pv1983.save', ENDED = 'pv1983.ends'
interface Save { room: RoomId; read: number[]; swap?: boolean; off: string[]; whole?: number; round: number }
const fresh = (): Save => ({ room: 'door', read: [], off: [], round: 0 })
/** Changing the language or the calm mode builds the page again: this is where it was. */
let memo: { at: number; x: number; off: string[]; leaf: number; lamp: boolean } | null = null
const fast = Number(new URLSearchParams(location.search).get('fast')) || 1

interface Target { id: string; el: HTMLButtonElement; label: Text; at(): [number, number, number, number]; act(): void; push?: boolean; low?: boolean; tag(on: boolean): void; box: string; state?: string }

function mount(ctx: PageCtx) {
  const { root, main, L } = ctx, calm = ctx.reduced
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.no'), hots = $('.no-hots'), desk = $('.no-desk'), wordEl = $('.no-word'), sr = $('.no-sr'), title = $('.no-title'), scrap = $('.no-scrap')
  let st = getNote<Save>(SAVE, fresh())
  if (!Array.isArray(st.read) || !Array.isArray(st.off) || !st.room) st = fresh()
  const keep = () => setNote(SAVE, st)
  const ended = () => getNote<string[]>(ENDED, [])
  let playing = false, run = 0, busy = false, byKey = false, targets: Target[] = [], told = new Set<string>(), lamps = [] as ReturnType<typeof A.lamps>[]

  const h = new House($<HTMLCanvasElement>('.no-cv'), stage, L, calm, {
    bump: (g) => { say(CAP.hard); root.dataset.bump = g.kind; tagFor(g.src === 'me' ? 'me' : g.src) },
    pass: (g) => { A.wisp(); if (g.k > 0.05 || !told.has('through')) { told.add('through'); say(CAP.through) } },
    caught, seen: () => { A.notice(); if ((told.has('seen2') ? 2 : told.has('seen') ? 1 : 0) < 2) { say(CAP.seen); told.add(told.has('seen') ? 'seen2' : 'seen') } },
    steps: (w) => { say(h.waves ? (w.squeak ? CAP.knowS : CAP.know) : w.squeak ? CAP.squeak : CAP.steps); cap(CAP.steps, -0.4) },
    turned: () => say(CAP.turned),
  })
  h.rush = fast
  if (import.meta.env.DEV) (stage as unknown as { house: House }).house = h
  const me = h.me

  // ------------------------------------------------ time
  const wait = (ms: number) => new Promise<void>((ok) => { const r = run; ctx.later(ms / fast, () => r === run && ok()) })
  let timers: { t: number; f: () => void }[] = []
  /** Something the house will do in a while. It stops with the room, and waits while a sheet is open. */
  const soon = (secs: number, f: () => void) => void timers.push({ t: secs, f })

  // ------------------------------------------------ words, written where they are heard
  /** For whoever listens to the page: what is new, with the last thing said still there. */
  const tell = (t: string) => { const p = document.createElement('span'); p.textContent = `${t} `; sr.append(p); while (sr.childElementCount > 3) sr.firstElementChild!.remove() }
  let wordX = 0, wordT = 0
  function say(t: Text, at = me.x, secs = 0) {
    tell(t[L])
    wordEl.textContent = t[L]; wordEl.classList.add('is-on'); wordX = at; wordT = secs || 2.4 + t[L].length * 0.045
    placeWord()
  }
  const placeWord = () => {
    const w = wordEl.offsetWidth / 2 + 12, X = Math.min(h.W - w, Math.max(w, h.px(wordX, 0)[0])), low = h.H < 480
    wordEl.style.transform = `translate(${(X - w + 12).toFixed(1)}px, ${(low ? h.pad + 8 : Math.min(h.H - wordEl.offsetHeight - 10, h.fy + 66 * h.s + 18)).toFixed(1)}px)`
  }

  // ------------------------------------------------ what a hand can take
  function put(id: string, label: Text, at: Target['at'], act: () => void, o: { tag?: boolean; push?: boolean; low?: boolean } = {}): Target {
    drop(id)
    const el = document.createElement('button')
    el.type = 'button'; el.className = `no-b${o.low ? ' is-low' : ''}`; el.dataset.a = id
    el.innerHTML = `<span class="no-tag">${esc(label[L])}</span>`
    const t: Target = { id, el, label, at, act, push: o.push, low: o.low, box: '', tag: (on) => el.classList.toggle('has-tag', on) }
    hots.append(el); targets.push(t); if (o.tag) t.tag(true)
    // the pointer is dealt with by the stage; this is the keyboard, and readers that click without a pointer
    el.addEventListener('click', (e) => { if (e.detail === 0) { h.look = null; act() } })
    el.addEventListener('focus', () => { if (!byKey) return; const [a, b] = t.at(); h.aim(a, b); if (Math.abs(h.px(a, 0)[0] - h.W / 2) > h.W * 0.42 && !busy) h.look = a })
    place(t)
    return t
  }
  const relabel = (id: string, label: Text) => { const t = targets.find((q) => q.id === id); if (t && t.label !== label) { t.label = label; t.el.firstElementChild!.textContent = label[L] } }
  const drop = (id: string) => { const t = targets.find((q) => q.id === id); if (t) { if (document.activeElement === t.el) stage.focus({ preventScroll: true }); t.el.remove(); targets = targets.filter((q) => q !== t) } }
  const tagFor = (id: string) => { targets.find((q) => q.id === id)?.tag(true) }
  function place(t: Target) {
    const [a, b, c, d] = t.at(), [px, py] = h.px(a, b), w = Math.max(52, c * h.s), v = Math.max(52, d * h.s)
    const X = px - w / 2, Y = Math.min(h.H - v, Math.max(h.pad, py - v / 2)), out = X + w < 6 || X > h.W - 6
    const half = (t.el.firstElementChild as HTMLElement).offsetWidth / 2 + 8, dx = Math.min(h.W - half, Math.max(half, px)) - px
    const box = `${X.toFixed(1)},${Y.toFixed(1)},${w.toFixed(0)},${v.toFixed(0)},${out},${dx.toFixed(0)}`
    if (box === t.box) return
    t.box = box
    // out of sight it is still there for the keyboard
    t.el.classList.toggle('is-out', out)
    t.el.style.cssText = `transform:translate(${X.toFixed(1)}px,${Y.toFixed(1)}px);width:${w.toFixed(0)}px;height:${v.toFixed(0)}px;--dx:${dx.toFixed(0)}px`
  }
  const hit = (cx: number, cy: number): Target | null => {
    const r = stage.getBoundingClientRect(), X = cx - r.left, Y = cy - r.top
    let best: Target | null = null, near = 1e9
    for (const t of targets) {
      const [a, b, w, v, out] = t.box.split(',')
      if (out === 'true') continue
      const dx = Math.max(+a - X, 0, X - (+a + +w)), dy = Math.max(+b - Y, 0, Y - (+b + +v)), edge = Math.hypot(dx, dy)
      if (edge > 22) continue
      // two of them under the same finger: the one whose middle is nearer
      const d = edge + (t.id === 'me' ? 6 : t.id === 'next' ? 3 : 0) + Math.abs(+a + +w / 2 - X) * 0.12
      if (d < near) { near = d; best = t }
    }
    return best
  }

  // ------------------------------------------------ the hand
  let hold: { id: number; x: number; y: number; at: number; moved: boolean; t: Target | null; touch: boolean; lx: number; leaf: number } | null = null
  const aimAt = (cx: number, cy: number, touch: boolean) => { const [a, b] = h.world(cx, cy - (touch ? 74 : 0)); h.aim(a, b) }
  /** With one hand on the front door nobody goes anywhere. */
  const held = () => st.room === 'door' && h.leaf < 1
  const free = () => playing && !desk.firstElementChild && !busy
  stage.addEventListener('pointerdown', (e) => {
    byKey = false
    if (hold || (e.pointerType === 'mouse' && e.button) || !playing || (e.target as HTMLElement).closest('.no-desk > *')) return
    e.preventDefault()
    const touch = e.pointerType !== 'mouse', t = free() ? hit(e.clientX, e.clientY) : null
    hold = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), moved: false, t, touch, lx: h.world(e.clientX, 0)[0], leaf: h.leaf }
    try { stage.setPointerCapture(e.pointerId) } catch { /* a made-up pointer in a test */ }
    if (t) { t.el.classList.add('is-held'); const [a, b] = t.at(); h.aim(a, b); if (t.push) pushing = true } else if (free()) aimAt(e.clientX, e.clientY, touch)
  })
  stage.addEventListener('pointermove', (e) => {
    if (!playing || desk.firstElementChild) return
    if (hold && e.pointerId === hold.id) {
      if (!hold.moved && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 13) { hold.moved = true; if (!hold.t?.push) hold.t?.el.classList.remove('is-held') }
      if (hold.t?.push) { if (hold.moved) { pushing = false; swing(hold.leaf + (hold.lx - h.world(e.clientX, 0)[0]) / 190) } return }
      if (hold.moved) aimAt(e.clientX, e.clientY, hold.touch)
    } else if (!hold && e.pointerType === 'mouse') { h.look = null; aimAt(e.clientX, e.clientY, false); stage.classList.toggle('on-b', free() && !!hit(e.clientX, e.clientY)) }
  })
  const up = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return
    const q = hold; hold = null; pushing = false; h.look = null
    q.t?.el.classList.remove('is-held')
    if (e.type !== 'pointerup' || q.moved || !free()) return
    if (q.t?.push) { if (performance.now() - q.at < 260) nudge = 0.36; return }
    if (q.t) { if (targets.includes(q.t)) q.t.act() } else if (!held()) h.go(h.world(q.x, 0)[0])
  }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('lostpointercapture', up)
  stage.addEventListener('contextmenu', (e) => playing && e.preventDefault())

  const typing = () => !!document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')
  const mineNow = () => { const a = document.activeElement; return !a || a === document.body || a === main || stage.contains(a) }
  const onKey = (e: KeyboardEvent) => {
    if (!playing || e.ctrlKey || e.metaKey || e.altKey || typing() || !mineNow()) return
    byKey = true
    const sheet = desk.firstElementChild
    if (sheet) { if (e.key === 'Escape') { e.preventDefault(); sheet.querySelector<HTMLButtonElement>('.no-go')?.click() } return }
    const k = e.key.toLowerCase(), on = document.activeElement
    if (k === 'arrowright' || k === 'arrowleft') {
      e.preventDefault()
      const d = k === 'arrowright' ? 1 : -1, row = targets.filter((t) => t.id !== 'me').sort((a, b) => a.at()[0] - b.at()[0]); if (!row.length) return
      const i = row.findIndex((t) => t.el === on), from = i >= 0 ? i + d : d > 0 ? row.findIndex((t) => t.at()[0] >= me.x) : row.length - 1 - [...row].reverse().findIndex((t) => t.at()[0] <= me.x)
      row[Math.min(row.length - 1, Math.max(0, from < 0 ? (d > 0 ? row.length - 1 : 0) : from))].el.focus({ preventScroll: true })
    } else if (k === 'l' || k === 'arrowdown') { e.preventDefault(); if (!e.repeat) targets.find((t) => t.id === 'me')?.act() }
    else if ((k === 'a' || k === 'd') && !e.repeat && free() && !held()) { h.look = null; h.go(k === 'a' ? 0 : h.def.w) }
    else if ((k === ' ' || k === 'enter') && targets.some((t) => t.push)) { e.preventDefault(); if (!e.repeat) pushing = true }
    else if (k === ' ' && !(on instanceof HTMLButtonElement && hots.contains(on))) {
      e.preventDefault()
      if (e.repeat || !free()) return
      const t = targets.find((q) => q.el.classList.contains('has-tag') && q.id !== 'back') ?? targets.filter((q) => q.id !== 'me' && q.id !== 'back').sort((a, b) => Math.abs(a.at()[0] - me.x) - Math.abs(b.at()[0] - me.x))[0]
      t?.el.focus({ preventScroll: true })
    }
  }
  const onUp = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (k === 'a' || k === 'd') h.halt(); if (k === ' ' || k === 'enter') pushing = false }
  const lost = () => { pushing = false; if (hold) { hold.t?.el.classList.remove('is-held'); hold = null } }
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onUp); window.addEventListener('blur', lost)

  // ------------------------------------------------ the front door
  let pushing = false, nudge = 0, creaked = 0
  function swing(v: number) {
    if (st.room !== 'door' || h.leaf >= 1 || !playing) return
    const n = Math.min(1, Math.max(0, v))
    if (Math.abs(n - creaked) > 0.07) { A.creak(n); creaked = n }
    h.leaf = n; h.wake()
    if (n >= 0.985) { h.leaf = 1; shut() }
  }

  // ------------------------------------------------ lights
  const lightLabel = (l: Light) => UI[l.ui ?? 'cord']
  function flip(l: Light) {
    if (!l.on && l.dead) return
    l.on = !l.on; h.wake()
    if (l.kind === 'candle' && !l.on) A.blow(); else A.cord(l.on)
    tell(`${lightLabel(l)[L]}: ${UI[l.on ? 'on' : 'off'][L]}`)
    sync(l)
    if (l.on) { if (!calm) h.things.forEach((v) => { if (!v.carry && !v.hunt) v.to = l.x }); lightOn(l) } else { if (st.room === 'mall' || st.room === 'nest') stage.dataset.offs = String(+(stage.dataset.offs ?? 0) + 1); lightOff(l) }
  }
  const sync = (l: Light) => { const t = targets.find((q) => q.id === l.id); if (t) { t.el.setAttribute('aria-pressed', String(l.on)); t.tag(false) } }
  function bindLight(l: Light, tag = false) {
    const c = l.ctl!, kind = l.kind, big = kind === 'sign' ? [180, 100] : kind === 'string' ? [220, 110] : kind === 'shade' || kind === 'put' ? [120, 110] : kind === 'buried' ? [130, 90] : [80, 100]
    put(l.id, lightLabel(l), () => [c[0], c[1], big[0], big[1]], () => {
      h.aim(c[0], c[1])
      if (Math.abs(me.x - l.stand!) < 95) { me.goal = null; flip(l) } else h.go(l.stand!, () => flip(l))
    }, { tag })
    sync(l); if (tag) tagFor(l.id)
  }
  function lampTarget(tag = false) {
    put('me', me.lamp ? UI.lampOff : UI.lampOn, () => [me.x, -114, 84, 252], () => lamp(!me.lamp), { tag, low: true })
  }
  function lamp(on: boolean) {
    if (me.lamp === on || busy) return
    if (st.room === 'last' && !on && lit) return void lights_out()
    me.lamp = on; h.wake(); A.cord(on); if (st.room === 'last') h.aim(1040, -130)
    relabel('me', on ? UI.lampOff : UI.lampOn); targets.find((t) => t.id === 'me')?.tag(false)
    say(on ? CAP.lit : CAP.out, me.x, 0.9)
  }

  /** A light went out. Whoever it was holding goes. */
  function lightOff(l: Light) {
    const f = h.folk.find((q) => q.src === l.id && !q.gone && !q.free)
    if (st.room === 'mall' && f) {
      f.gone = true
      const from = Math.max(l.x, me.x + 170)
      soon(0.5, () => h.leaveFrom(from, { squeak: f.squeak, back: f.squeak ? Math.max(150, me.x - 330) : undefined }))
    }
    if (st.room === 'nest') {
      if (!st.off.includes(l.id)) { st.off.push(l.id); keep() }
      if (f) {
        f.free = 0.01
        const first = !told.has('free')
        told.add('free')
        targets.find((t) => t.id === 'back')?.tag(false)
        if (first) { h.calmly = true; h.look = f.x - 60; soon(5.4, () => { h.look = null; h.calmly = false; targets.filter((t) => t.id[0] === 'n').forEach((t) => t.tag(true)); soon(5, () => targets.forEach((t) => t.tag(false))) }) }
        soon(1.75, () => h.leaveFrom(f.x + f.dir * 40))
      }
    }
    if (st.room === 'round') { st.round++; keep(); soon(0.6, () => h.leaveFrom(Math.max(l.x, me.x + 170), { squeak: st.round % 4 === 3 })); if (st.round === 2) record('halls'); if (st.round >= 2) roundNote(); drop(l.id) }
    if (st.room === 'closet') hush_()
  }
  function lightOn(_l: Light) { if (st.room === 'closet' && slot === 'gone') tagFor('sheet') }

  /** An arm with edges got there. The nearest light sinks, and you are back where it was last dark. */
  function caught(l: Light | null) {
    if (busy) return
    busy = true; h.frozen = true; h.halt()
    root.dataset.caught = String(+(root.dataset.caught ?? 0) + 1)
    A.sink()
    if (me.lamp) { me.lamp = false; relabel('me', UI.lampOn) }
    if (l) { l.on = false; if (st.room === 'mall') l.dead = true; sync(l); if (l.dead) drop(l.id); lightOff(l) }
    h.wake()
    const r = run
    void (async () => {
      await wait(420); h.fadeTo = 0.86
      await wait(620); if (r !== run) return
      h.things.forEach((v) => { v.x = v.home; v.hunt = false; v.to = v.a; v.k = 0; v.reach = 0; if (v.carry) { v.carry = null; v.leave = true; v.to = h.def.w + 120 } })
      me.x = me.safe; me.goal = null; h.fadeTo = 0; h.frozen = false
      say(told.has('caught') ? CAP.edge : CAP.burst, me.x, 4.4); if (!told.has('caught')) { told.add('caught'); soon(4.6, () => say(CAP.edge)) }
      busy = false
    })()
  }

  // ------------------------------------------------ paper
  let line: Line | null = null
  /** Reads one after the other, if there is a voice. The words are all there from the start. */
  async function read(ps: [string, Text][], els: HTMLElement[]) {
    const r = ++reading
    for (let i = 0; i < ps.length; i++) {
      line = await voice(`1983.${ps[i][0]}`, { through: 'dry' })
      if (r !== reading) { line.stop(); return }
      if (!line.on) return
      els.forEach((q, k) => q.classList.toggle('is-now', k === i))
      await line.done
      if (r !== reading) return
    }
    els.forEach((q) => q.classList.remove('is-now'))
  }
  let reading = 0
  const shush = () => { reading++; line?.stop(); line = null }
  function sheet(n: 1 | 2 | 3 | 4 | 5, done: () => void) {
    A.sheet(); h.halt(); h.calmly = true
    const ps = SHEETS[n], open = n > 3
    desk.innerHTML = `<div class="no-sheet" role="dialog" aria-label="${esc(UI.sheet[L])}"><div class="no-ink">${ps.map(([, t], i) => `<p>${esc(t[L])}${open && i === ps.length - 1 ? '<svg viewBox="0 0 90 26" aria-hidden="true"><path d="M2 14 Q14 4 22 13 T44 14 Q62 18 88 5"/></svg>' : ''}</p>`).join('')}</div><button type="button" class="no-go">${esc(UI.fold[L])}</button></div>`
    const el = desk.firstElementChild as HTMLElement, b = el.querySelector('button')!
    b.focus({ preventScroll: true })
    void read(ps, [...el.querySelectorAll('p')])
    b.addEventListener('click', () => {
      shush(); A.sheet(); desk.innerHTML = ''; h.calmly = false; stage.focus({ preventScroll: true })
      if (!st.read.includes(n)) st.read.push(n)
      keep(); done()
    }, { once: true })
  }
  /** A sheet somewhere in the room. */
  function paper(n: 1 | 2 | 3 | 4 | 5, a: number, b: number, done: () => void, tag = true) {
    if (st.read.includes(n)) return done()
    h.paper = [a, b]; h.wake()
    put('sheet', UI.sheet, () => [a, b, 76, 90], () => h.go(a - 50 < 60 ? a + 70 : a - 50, () => {
      if (!me.lamp && h.lit(a) < 0.3) { lamp(true); if (st.room === 'closet' && slot === 'near') return }
      drop('sheet'); h.paper = null; sheet(n, done)
    }), { tag })
  }

  // ------------------------------------------------ rooms
  let slot: '' | 'near' | 'gone' = '', lit = 0, wrote = 0, clock = 0, sat = false, carriers = 0
  const exitTo = (id: RoomId, tag = false, label = UI.next) => put('next', label, () => [h.def.exit!, -205, 150, 400], () => h.go(h.def.exit!, () => void enter(id)), { tag })
  async function enter(id: RoomId, o: { x?: number; now?: boolean; lamp?: boolean } = {}) {
    const r = ++run
    busy = true; targets.slice().forEach((t) => drop(t.id)); timers = []; shush(); scrap.hidden = true; scrap.innerHTML = ''
    if (!o.now) { A.open(); h.fadeTo = 1; await wait(calm ? 260 : 520); if (r !== run) return }
    st.room = id; keep(); h.waves = ended().length > 0; gone = 0
    root.dataset.room = id; delete root.dataset.end
    slot = ''; lit = 0; clock = 0; sat = false; carriers = 0; h.paper = null; h.hook = false; h.leaf = 1; h.rise = 0; h.floor5 = false; pushing = false; nudge = 0
    h.enter(id, o.x ?? (id === 'nest' ? 205 : undefined)); h.fade = o.now ? 0 : 1; h.fadeTo = 0
    me.power = st.swap ? 1 : 0.62
    me.lamp = id !== 'door' && (o.lamp ?? me.lamp); me.lum = me.lamp ? 1 : 0
    if (calm) h.things.splice(1)
    busy = false
    A.mix.dark(id === 'door' || id === 'hall' ? 0 : id === 'nest' || id === 'last' ? 0.5 : 0.3); A.mix.hum(0)
    if (id !== 'out') tell(HERE[id][L])
    SCRIPT[id]?.()
    if (byKey) stage.focus({ preventScroll: true })
  }
  function shut() {
    pushing = false; drop('door'); A.latch(); h.light('day')!.on = false; scrap.hidden = true; shush()
    say(CAP.latch); root.dataset.shut = '1'
    h.things.forEach((v) => { v.leave = true })
    soon(1.5, () => { me.lamp = true; A.cord(true); h.aim(250, -240); h.wake(); lampTarget(); paper(1, 250, -250, () => { exitTo('hall', true) }) })
  }
  /** Something walks by the closet, and stops if there is light under the door. */
  function hush_() { /* the frame looks at the light by itself */ }
  function toLast() { if (st.room !== 'nest') return; st.room = 'last'; timers = []; keep(); const X = me.x, on = me.lamp; h.enter('last', X); me.lamp = on; me.lum = on ? 1 : 0; if (calm) h.things.splice(1); targets.slice().forEach((t) => drop(t.id)); root.dataset.room = 'last'; delete root.dataset.end; tell(HERE.last[L]); SCRIPT.last!() }
  function roundNote() { if (targets.some((t) => t.id === 'note')) return; h.paper = [640, 34]; h.wake(); put('note', UI.note, () => [640, 30, 90, 60], () => h.go(590, () => finish('halls')), { tag: true }) }

  const SCRIPT: Partial<Record<RoomId, () => void>> = {
    door() {
      h.leaf = 0; Object.assign(me, { x: 455, dir: -1, lamp: false, lum: 0, safe: 455 }); h.aim(300, -200); h.cable = true
      h.things.forEach((v) => { v.still = true; v.hidden = calm })
      creaked = 0
      note(FIRST)
      soon(0.8, () => put('door', UI.door, () => [h.leaf < 0.5 ? 330 - h.leaf * 60 : 290 - h.leaf * 40, -215, 190, 430], () => (nudge = 0.36), { tag: true, push: true }))
      soon(9, () => h.leaf < 0.2 && say(CAP.cable, me.x))
    },
    hall() {
      h.lights.forEach((l) => bindLight(l)); lampTarget(); exitTo('mall')
      paper(2, 330, -190, () => {}, false)
    },
    mall() {
      h.lights.forEach((l, i) => bindLight(l, i === 0 && !st.read.includes(3))); lampTarget(); exitTo('closet')
      paper(3, 955, -84, () => {}, false)
    },
    closet() {
      const wasRead = st.read.includes(4) && !st.read.includes(5)
      me.power = st.swap ? 1 : 0.4
      bindLight(h.light('b1')!); lampTarget()
      const after = () => { h.hook = !st.swap; h.wake(); if (st.swap) return void exitTo('nest', true); put('swap', UI.swap, () => [566, -350, 80, 110], () => h.go(520, () => { st.swap = true; keep(); h.hook = false; me.power = 1; me.lamp = true; relabel('me', UI.lampOff); A.take(); h.wake(); drop('swap'); exitTo('nest', true) }), { tag: true }) }
      paper(4, 420, -46, () => {
        if (st.read.includes(5)) return after()
        if (wasRead) return
        slot = 'near'; clock = 0; h.slit = 0.02
        soon(1.5, () => { say(CAP.near, 155, 5); cap(CAP.near, -0.7); targets.forEach((t) => (t.id === 'b1' || (t.id === 'me' && me.lamp)) && t.tag(true)) })
      })
      if (wasRead) slot = 'gone'
      h.after = () => paper(5, 420, -46, after)
      if (wasRead) h.after()
    },
    nest() {
      h.lights.forEach((l) => { if (st.off.includes(l.id)) { l.on = false; l.lum = 0 } bindLight(l) })
      h.folk.forEach((f) => { if (st.off.includes(f.src)) f.gone = true })
      if (st.off.length) told.add('free')
      lampTarget()
      put('back', UI.back, () => [110, -205, 150, 400], () => h.go(110, () => void enter('round')), { tag: true })
      if (!st.off.length) {
        // the whole room, from the threshold, before anything is asked
        h.calmly = true; h.look = calm ? null : 1900
        soon(calm ? 0.2 : 3.6, () => { h.look = null }); soon(calm ? 0.4 : 5.4, () => { tagFor('n1'); if (told.has('free')) return; h.calmly = !told.has('free') })
      }
    },
    last() {
      wrote = 0; lit = 0; clock = 0; sat = false
      lampTarget(); relabel('me', me.lamp ? UI.lampOff : UI.lampOn)
      if (!me.lamp) targets.find((t) => t.id === 'me')?.tag(true)
      h.things.forEach((v) => { v.still = true })
      say(CAP.pen, 1040, 5); cap(CAP.pen, 0.3); A.pen()
      // whoever put the last light out at the far wall has him out of sight, and out of the lamp's reach: the pen keeps calling
      const scratch = () => { if (lit || busy) return; say(CAP.pen, 1040, 5); A.pen(); soon(12, scratch) }
      soon(12, scratch)
      if (me.lamp) h.aim(1040, -130)
      put('him', UI.sheet, () => [1050, -110, 220, 230], () => { h.aim(1040, -130); h.go(Math.min(850, Math.max(780, me.x)), () => { me.dir = 1; h.aim(1040, -130); h.wake() }) })
      relabel('him', CAP.pen)
    },
    round() {
      h.lights.forEach((l) => l.on && bindLight(l, true)); lampTarget()
      exitTo('nest', true, UI.nest)
      if (st.round >= 2) roundNote()
      clock = 0
    },
  }
  /** One line pinned where it is: the door, and the wall where he writes. */
  function note([k, t]: [string, Text]) { scrap.hidden = false; scrap.className = 'no-scrap'; scrap.innerHTML = `<p>${esc(t[L])}</p>`; tell(t[L]); void voice(`1983.${k}`).then((v) => (line = v)) }

  // ------------------------------------------------ the frame
  let nearT = 0, penT = 0, gone = 0
  h.frame = (dt0) => {
    const dt = dt0 * fast
    if (wordT > 0) { wordT -= dt0; placeWord(); if (wordT <= 0) wordEl.classList.remove('is-on') }
    targets.forEach(place)
    if (!playing || h.id !== st.room) return
    if (!desk.firstElementChild) { const go = timers.filter((q) => (q.t -= dt) <= 0); if (go.length) { timers = timers.filter((q) => q.t > 0); go.forEach((q) => q.f()) } }
    if (h.lit(me.x) < 0.3 && !busy && !h.things.some((v) => v.hunt)) me.safe = me.x
    const k = h.threat
    if (k > 0.25 && !desk.firstElementChild) { nearT -= dt; if (nearT <= 0) { nearT = 1.15 - 0.5 * k; A.near(k) } }
    if (st.room === 'door') {
      if (h.leaf < 1) {
        if (pushing) swing(h.leaf + dt * 0.62)
        else if (nudge > 0) { const q = Math.min(nudge, dt * 1.1); nudge -= q; swing(h.leaf + q) }
        else if (h.leaf > 0 && !hold) { h.leaf = Math.max(0, h.leaf - dt * 0.05); h.wake() }
        me.palm = pushing || nudge > 0 || (hold?.t?.push && hold.moved) ? 1 : Math.max(0, me.palm - dt * 3)
        const want = 430 - h.leaf * 90; if (Math.abs(me.x - want) > 1) { me.x += (want - me.x) * Math.min(1, dt * 8); h.wake() }
        h.things.forEach((v) => { if (v.x > 640) { v.x -= dt * 26; v.ph += dt * 0.9; h.wake() } })
      } else h.things.forEach((v) => { if (v.x < 1200) { v.x += dt * 90; v.ph += dt * 2.6; v.dir = 1; h.wake(); if (v.x > 1010) v.hidden = true } })
    }
    if (st.room === 'closet' && slot === 'near' && !desk.firstElementChild) {
      const light = h.light('b1')!.on || me.lamp
      if (h.slit < 0.5) { h.slit = Math.min(0.5, h.slit + dt * 0.19); h.wake() }
      else if (light) { clock += dt; if (!calm && clock > 13) { clock = 0; busy = false; caught(h.light('b1')!.on ? h.light('b1')! : null) } }
      else if (h.slit < 1) { clock += dt * 0.2; h.slit = Math.min(1, h.slit + dt * 0.2); h.wake(); if (h.slit >= 1) { slot = 'gone'; h.slit = 0; say(CAP.away, 155); h.after?.(); tagFor('b1') } }
    }
    if (st.room === 'nest') {
      const n4 = h.light('n4')!, lone = h.lights.filter((l) => l.on).length < 2, d = (n4.x - me.x) / 700
      A.mix.hum(n4.on ? (lone ? 0.95 : 0.3) * Math.max(0.12, 1 - Math.abs(d)) : 0, d)
      if (n4.on && lone && !told.has('hum')) { told.add('hum'); say(CAP.hum, me.x + (d > 0 ? 300 : -300), 4); tagFor('n4') }
      if (!h.calmly && !busy) carry(dt)
      gone = h.lights.some((l) => l.on) || busy ? 0 : gone + dt
      if (gone > 3.6) { gone = 0; toLast() }
    }
    if (st.room === 'round' && !busy) carry(dt)
    if (st.room === 'last' && !busy) finale(dt)
  }
  /** They bring another one. In the dark whoever carries it loses its shape, and the lamp with it. */
  function carry(dt: number) {
    const ring = st.room === 'round'
    clock += dt
    const v = h.things.find((q) => q.carry)
    if (v) {
      const l = v.carry!
      v.dark = h.lit(v.x) < 0.2 ? v.dark + dt : 0
      if (!ring && (v.dark > 5 || !h.lights.some((q) => q.on))) { v.carry = null; v.leave = true; v.to = h.def.w + 120; say(CAP.out, v.x, 1.6); clock = 0; return }
      if (Math.abs(v.x - l.x) < 70) { v.carry = null; l.on = true; v.leave = true; v.to = h.def.w + 120; st.off = st.off.filter((q) => q !== l.id); bindLight(l); say(CAP.brought, l.x); A.take(); clock = 0; h.wake() }
      return
    }
    const max = ring ? 1e9 : calm ? 1 : 3, on = h.lights.filter((l) => l.on)
    if (carriers >= max || clock < (ring ? 4.5 : 13) || (!ring && on.length < 3) || (ring && on.length > 0)) return
    // the empty place nearest to where they come in, as long as there is still light on the way
    const l = h.lights.filter((q) => !q.on && q.id !== 'n4' && Math.abs(q.x - me.x) > (ring ? 160 : 260)).sort((a, b) => (ring ? Math.random() - 0.5 : b.x - a.x))[0]
    if (!l) return
    carriers++; clock = 0
    const q = h.make(h.def.w + 90, 0, h.def.w, 5); q.carry = l; q.to = l.x; q.visit = true; h.things.push(q); h.wake()
  }

  // ------------------------------------------------ the last light
  function finale(dt: number) {
    if (sat) h.aim(1040, -130)
    const on = h.beam(1040, -130) > 0.35 && me.lamp, all = LAST[1][L]
    if (me.lamp && (on || lit)) { if (!lit) { relabel('me', UI.last); drop('him'); put('sit', UI.sit, () => [930, -70, 120, 150], sit) } lit += dt }
    // they gather around it, and stop where the light stops being kind
    h.things.forEach((v, i) => { const to = 1040 + [-330, 300, 420][i], d = to - v.x; h.glare = me.lum; if (on && Math.abs(d) > 4 && !calm) { v.x += Math.sign(d) * Math.min(Math.abs(d), dt * 58); v.ph += dt * 2; v.dir = Math.sign(1040 - v.x); h.wake() } v.reach = Math.abs(d) < 30 && on && !calm ? Math.min(0.55, v.reach + dt * 0.1) : v.reach })
    if (on && wrote < all.length) {
      if (!wrote) { scrap.hidden = false; scrap.className = 'no-scrap is-last'; scrap.innerHTML = '<p><span></span><i></i></p>'; void voice(`1983.${LAST[0]}`).then((v) => (line = v)) }
      wrote = Math.min(all.length, wrote + dt * 6.4); scrap.querySelector('span')!.textContent = all.slice(0, Math.floor(wrote))
      penT -= dt; if (penT <= 0) { penT = 0.5 + Math.random() * 0.4; A.pen() }
      if (wrote >= all.length) { tell(all); root.dataset.whole = '1'; soon(1.4, () => { tagFor('me'); tagFor('sit') }) }
    }
    if (!sat && wrote < all.length && lit > 5 && !told.has('sit')) { told.add('sit'); tagFor('sit') }
  }
  function sit() {
    h.go(945, () => {
      sat = true; me.dir = 1; me.sitTo = 1; drop('sit'); h.aim(1040, -130); h.wake()
      const r = run
      void (async () => {
        while (wrote < LAST[1][L].length) await wait(200)
        await wait(2600); if (r !== run || busy) return
        busy = true; targets.slice().forEach((t) => drop(t.id))
        A.whistle(0.8, -0.7); say(CAP.whistle, me.x - 300, 3.4); h.folk[1].gone = true; h.leaveFrom(1100, { squeak: true })
        await wait(4200)
        for (const q of MORE) { note(q); scrap.className = 'no-scrap is-last'; await wait(3400) }
        scrap.hidden = true; finish('lamp')
      })()
    })
  }
  function lights_out() {
    busy = true; st.whole = wrote / LAST[1][L].length; keep()
    const r = ++run
    targets.slice().forEach((t) => drop(t.id)); shush(); scrap.hidden = true; timers = []
    me.lamp = false; A.cord(false); h.glare = 0; h.folk.forEach((f) => (f.gone = true)); h.waves = true; h.wake(); me.sitTo = 0
    void (async () => {
      await wait(1500)
      for (let i = 0; i < 4; i++) { h.leaveFrom(me.x + 330 + i * 40, { wait: 0.1 }); await wait(950) }
      await wait(600); h.leaveFrom(me.x + 300, { squeak: true, wait: 0.1 }); await wait(2300)
      // the last pair stops here
      const his = h.leaveFrom(me.x + 330, { wait: 0.1 })
      while (his.x > me.x + 74) { await wait(80); if (r !== run) return }
      his.next = 2.8; await wait(800)
      A.knock(); say(CAP.knock, me.x, 3); cap(CAP.knock); await wait(2300)
      await wait(3200); if (r !== run) return
      h.fadeTo = 1; await wait(900); if (r !== run) return
      h.enter('door', 500); me.hidden = true; h.things = []; h.leaf = 0; h.floor5 = true; h.light('day')!.r = 1600; h.fade = 1; h.fadeTo = 0; root.dataset.room = 'home'; A.mix.dark(0); A.dawn()
      await wait(calm ? 1800 : 4200); if (r === run) finish('dark')
    })()
  }

  // ------------------------------------------------ how it ends
  const record = (id: string) => setNote(ENDED, [...ended().filter((q) => q !== id), id])
  function finish(end: EndKey) {
    const w = end === 'dark' ? (st.whole ?? 0) : end === 'lamp' ? 1 : 0, all = LAST[1][L], part = w >= 1 ? all : all.slice(0, Math.floor(all.length * w))
    record(end === 'dark' ? (w >= 1 ? 'dark.whole' : 'dark') : end)
    root.dataset.end = end; A.sheet(); h.halt(); h.calmly = true
    const back: [string, Text][] = end === 'halls' ? [['stay', END_UI.stay], ['nest', END_UI.nest], ['over', END_UI.over]] : [['last', END_UI.again], ['round0', END_UI.nest], ['over', END_UI.over]]
    desk.innerHTML = `<div class="no-sheet is-end" tabindex="-1" role="dialog" aria-label="${esc(END_UI.doc[L])}">
      <svg class="no-roll" viewBox="0 0 260 74" aria-hidden="true"><path d="M8 24h48v26H8z" fill="#c4473a"/><path d="M196 24h18l34-14v54l-34-14h-18z" fill="#4a3240"/><path d="M50 12h152v52H50z" fill="#fff6e6"/><path d="M50 12q-9 26 0 52M202 12q9 26 0 52" fill="none" stroke="#cbb9a0" stroke-width="3"/><path d="M70 28q10-9 18 0t18 0 18 0 18 0 18 0${w >= 1 ? ' 18 0 12 0' : ''}M70 46q10-9 18 0t18 0${w >= 1 ? ' 18 0 18 0 18 0' : ''}" fill="none" stroke="#3a4a92" stroke-width="3"/></svg>
      <div class="no-ink"><p>${part ? `${esc(part)}${w >= 1 ? '' : '<svg viewBox="0 0 90 26" aria-hidden="true"><path d="M2 14 Q14 4 22 13 T44 14 Q62 18 88 5"/></svg>'}` : `<em>${esc(END_UI.none[L])}</em>`}</p>${part && w < 1 ? `<p><em>${esc(END_UI.cut[L])}</em></p>` : ''}</div>
      ${ENDS[end].map((p) => `<p class="no-say">${esc(p[L])}</p>`).join('')}<p class="no-mark">${esc(END_UI.mark[L])}</p>
      <div class="no-row">${back.map(([d, t], i) => `<button type="button" class="no-go${i ? ' is-2' : ''}" data-d="${d}">${esc(t[L])}</button>`).join('')}</div></div>`
    const el = desk.firstElementChild as HTMLElement
    stage.classList.add('is-end'); el.focus({ preventScroll: true }); if (end !== 'halls') { st.room = 'last'; keep() }
    el.addEventListener('click', (e) => {
      const d = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d
      if (!d) return
      toTop(); A.sheet(); desk.innerHTML = ''; stage.classList.remove('is-end'); delete root.dataset.end; delete root.dataset.whole; h.calmly = false; h.glare = 0; told.delete('sit')
      if (d === 'stay') return void stage.focus({ preventScroll: true })
      if (d === 'over') { st = fresh(); told = new Set(); keep(); void enter('door') }
      else if (d === 'last') void enter('last', { x: 760, lamp: false })
      else { if (d === 'round0') st.off = []; told.delete('free'); void enter('nest') }
    })
  }

  // ------------------------------------------------ coming in
  const toTop = () => { if (window.scrollY) window.scrollTo({ top: 0, behavior: 'auto' }) }
  function begin(over: boolean) {
    if (over) { st = fresh(); told = new Set() }
    playing = true; stage.classList.remove('is-title'); title.hidden = true
    lamps.forEach((l) => l.stop()); lamps = [A.lamps(), A.air()]
    toTop()
    void enter(st.room, st.room === 'last' ? { x: 760, lamp: false } : { lamp: true }); stage.focus({ preventScroll: true })
  }
  const help = stuck(() => { const t = targets.filter((q) => q.id !== 'back'); (t.filter((q) => ['door', 'sheet', 'swap', 'sit', 'next'].includes(q.id))[0] ?? t[0])?.tag(true); if (st.room === 'hall') t.filter((q) => q.id === 'l1' || q.id === 'l2' || q.id === 'me').forEach((q) => q.tag(true)) }, { after: 14, times: 9, when: () => free() })
  const back = memo && performance.now() - memo.at < 4000 ? memo : null
  memo = null
  const ro = new ResizeObserver(() => { h.size(); targets.forEach((t) => { t.box = ''; place(t) }); if (wordT > 0) placeWord() })
  if (back) {
    playing = true; title.hidden = true; lamps = [A.lamps(), A.air()]
    void enter(st.room, { now: true, x: back.x, lamp: back.lamp }).then(() => {
      h.lights.forEach((l) => { if (back.off.includes(l.id)) { l.on = false; l.lum = 0; sync(l); const f = h.folk.find((q) => q.src === l.id); if (f) f.gone = true } })
      if (st.room === 'door' && back.leaf >= 1) { h.leaf = 1; h.things = []; timers = []; drop('door'); shut() }
    })
  } else {
    stage.classList.add('is-title')
    const last = ended()[ended().length - 1]
    h.end = last ? last.split('.')[0] : null; h.waves = !!last; h.enter('out'); root.dataset.room = 'out'
    title.addEventListener('click', (e) => { const d = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d; if (d) begin(d === 'over') })
  }
  ro.observe(stage)
  void document.fonts?.ready.then(() => { h.size(); targets.forEach((t) => (t.box = '')) })
  ctx.onEnd(() => {
    if (playing) memo = { at: performance.now(), x: me.x, off: h.lights.filter((l) => !l.on).map((l) => l.id), leaf: h.leaf, lamp: me.lamp }
    run++; h.stop(); ro.disconnect(); help.stop(); shush(); lamps.forEach((l) => l.stop(0.4)); A.mix.hum(0); A.mix.dark(0)
    window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onUp); window.removeEventListener('blur', lost)
    for (const k of ['room', 'end', 'bump', 'caught', 'shut', 'whole']) delete root.dataset[k]
  })
}

function body(L: Lang) {
  const st = getNote<Save>(SAVE, fresh()), had = getNote<string[]>(ENDED, []), last = had[had.length - 1]?.split('.')[0], on = (st.read?.length ?? 0) > 0 || (!!st.room && st.room !== 'door')
  const lead = last === 'dark' ? UI.leadDark : last === 'lamp' ? UI.leadLamp : last === 'halls' ? UI.leadHalls : UI.lead
  const go = on ? `<button type="button" class="no-go" data-d="go">${esc(UI.go[L])}</button><button type="button" class="no-go is-2" data-d="over">${esc(UI.over[L])}</button>` : `<button type="button" class="no-go" data-d="over">${esc(UI.start[L])}</button>`
  return `<section class="no" tabindex="-1" aria-label="${esc(UI.scene[L])}">
    <canvas class="no-cv" aria-hidden="true"></canvas>
    <div class="no-title"><h1><small>SCP-1983</small>${esc(UI.title[L])}</h1><p>${esc(lead[L])}</p><div class="no-start">${go}</div><p class="no-long">${esc(UI.long[L])}</p></div>
    <div class="no-hots"></div><p class="no-word" aria-hidden="true"></p><div class="no-scrap" aria-hidden="true" hidden></div><div class="no-desk"></div>
    <p class="no-sr sr-only" role="status" aria-live="polite"></p>
  </section>`
}

export const view = () => {
  setHere(
    x('Light gives the shadows here their edges. Put lights out to get through, and to not be seen.', 'Aqui a luz dá borda às sombras. Apague luzes para passar e para não ser visto.'),
    x('Move the mouse or drag a finger to point the flashlight. Touch a lamp, a door or a sheet to use it, touch the floor to walk there, and touch yourself to turn your own flashlight on or off. On a keyboard: left and right choose, Space or Enter uses, L is the flashlight, A and D walk.', 'Mova o mouse ou arraste o dedo para apontar a lanterna. Toque em uma lâmpada, uma porta ou uma folha para usar, toque no chão para andar até ali, e toque em você para acender ou apagar a sua lanterna. No teclado: esquerda e direita escolhem, Espaço ou Enter usam, L é a lanterna, A e D andam.'),
  )
  return scpPage({
    id: '1983', trial: true, body, mount, scene: A.scene,
    file: {
      about: [
        x('A one-storey farmhouse in Wyoming, empty since 1968. The back door and the windows open on the house. The front door opens on another place, and the front room cannot be found from inside.', 'Uma casa de fazenda térrea no Wyoming, vazia desde 1968. A porta dos fundos e as janelas dão na casa. A porta da frente dá em outro lugar, e a sala da frente não se acha por dentro.'),
        x('Black, upright figures about 1.8 metres tall used to come out of that door and attack people. A report found inside says that light gives them edges, that in the dark they can hardly touch anyone, and that the place is sewn together from bits of others: an apartment, a shopping mall, a school closet.', 'Vultos pretos, de pé, com cerca de 1,8 metro, saíam por essa porta e atacavam pessoas. Um relatório achado lá dentro diz que a luz dá borda a eles, que no escuro eles mal conseguem tocar em alguém, e que o lugar é costurado com pedaços de outros: um apartamento, um shopping, um armário de escola.'),
      ],
      contain: [
        x('An outpost disguised as a chemical plant was built around the house, with a guard on the front door day and night. Nobody comes within five metres of it outside a planned test.', 'Em volta da casa foi construído um posto disfarçado de fábrica química, com vigia na porta da frente dia e noite. Ninguém chega a menos de cinco metros dela fora de um teste marcado.'),
        x('In May 1989 a prisoner known only by a number went in with a camera. Hours later the other place was gone, and the front door opened on a front room. A small crew still watches the house.', 'Em maio de 1989, um prisioneiro de quem só se conhece o número entrou com uma câmera. Horas depois o outro lugar tinha sumido, e a porta da frente dava na sala da frente. Uma equipe pequena ainda vigia a casa.'),
      ],
    },
    ours: x('Teodoro Braga, Denise, the five sheets, the pencil on the walls, the footsteps and the walk through each room are SCPVerse creations; the agent in the original has another name and another voice. In the file there are shadows of people in the room of lights, pulling to get away. That it is the light that holds them, and that putting it out lets them go, is our reading: the file asks for something else to be destroyed there.', 'Teodoro Braga, Denise, as cinco folhas, o lápis nas paredes, os passos e o caminho por cada cômodo são criação do SCPVerse; o agente do original tem outro nome e outra voz. Na ficha há sombras de gente na sala das luzes, puxando para sair. Que é a luz que segura essa gente, e que apagar solta, é a nossa leitura: a ficha pede que se destrua outra coisa ali.'),
  })
}
