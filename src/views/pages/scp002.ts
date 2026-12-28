// SCP-002, The "Living" Room. The visitor inspects a flat the way a letting agent does: a photograph before, a photograph after.
// A caged monkey goes through the hatch and nothing changes; a dead body, nothing; then a person goes in with a rope on the belt.
// The rope runs, stops and comes back weighing almost nothing, and in the next photograph there is a lamp and a rug. Up close they
// are bone and hair. Then three photographs of the days that followed, and the first time, in Portugal, where the sofa came from.
// The visitor plays the day one of the seven went in.
// The pictures are painted beforehand by tools/002 (light traced in code); here they are laid together and moved.
import './scp002.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { hush, note } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere } from '../../ui/here'
import { tab } from '../../store'
import { FOUND, HERE, LATER, NAME, OURS, T, WARN, x, type Thing } from './scp002-lines'
import { HATCH, FRONT, SPOTS, mix, pic, type V3 } from './scp002-see'
import { ease, makeHall, type Carried } from './scp002-hall'
import { makePhotos, PRINTS, type Pair } from './scp002-photos'
import { makeGlass, type Glass } from './scp002-glass'
import { report } from './scp002-end'

type Test = 'cage' | 'bed'
type Step = 'hall' | 'found' | 'lens' | 'pile' | 'field' | 'room' | 'end'
/** What the tab remembers. Older games of this page kept something else under the same name: without v:3 it is thrown away. */
interface Kept { v: 3; step: Step; sent: Test[]; got: Thing[]; near: Thing[]; i: number }
const KEPT = 'scpverse.002', STEPS: Step[] = ['hall', 'found', 'lens', 'pile', 'field', 'room', 'end']
const fresh = (): Kept => ({ v: 3, step: 'hall', sent: [], got: [], near: [], i: 0 })
const kept = (): Kept => {
  try { const q = JSON.parse(tab.get(KEPT) ?? 'null') as Kept | null; if (q?.v === 3 && STEPS.includes(q.step) && [q.sent, q.got, q.near].every(Array.isArray) && Number.isInteger(q.i) && q.i >= 0 && q.i < LATER.length) return q } catch { /* not ours */ }
  return fresh()
}
const BASE: Thing[] = ['curtain', 'window', 'sofa', 'table', 'chair'], NEW: Thing[] = ['lampA', 'rug']
const lim = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function mount(ctx: PageCtx) {
  const { main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.vq'), cv = $<HTMLCanvasElement>('.vq-cv'), desk = $('.vq-desk'), line = $('.vq-line'), say = $('.vq-say'), acts = $('.vq-acts'), ab = $('.vq-ab'), hallActs = $('.vq-hacts'), head = $('.vq-head')
  const tags = { cage: $<HTMLButtonElement>('.vq-tag[data-n="cage"]'), bed: $<HTMLButtonElement>('.vq-tag[data-n="bed"]'), person: $<HTMLButtonElement>('.vq-tag[data-n="person"]') }
  let S = kept(), dead = false, turn = 0
  const keep = () => void tab.set(KEPT, JSON.stringify(S))
  const hall = makeHall(cv, calm)

  // ------------------------------------------------ time: everything that moves goes through run()
  /** 1, or much more while somebody is skipping. */
  let rate = 1, clock = 0, last = 0, raf = 0, frame = 0, still = false
  interface Move { t: number; ms: number; f: (k: number) => void; done: () => void }
  let moves: Move[] = []
  const run = (ms: number, f: (k: number) => void = () => {}): Promise<void> => new Promise((ok) => { if (calm) { f(1); window.setTimeout(ok, Math.min(ms, 260)) } else moves.push({ t: 0, ms, f, done: ok }) })
  /** Throws away whatever was happening; a scene that was waiting never goes on. */
  const cut = () => { moves = []; rate = 1; turn++; return turn }
  /** The breath is heard now and then: 28 to 70 seconds apart, never the same twice. */
  let heardAt = 9 + Math.random() * 14
  const tickAll = (now: number) => {
    raf = requestAnimationFrame(tickAll)
    const dt = Math.min(60, now - (last || now)); last = now
    if (document.hidden) return
    clock += dt; hall.S.t += dt / 1000
    if (hall.half() && hall.S.shown < 1) hall.S.shown = calm ? 1 : Math.min(1, hall.S.shown + dt / 1100)
    for (const m of moves.slice()) { m.t += dt * rate; const k = Math.min(1, m.t / m.ms); m.f(k); if (k === 1) { moves = moves.filter((q) => q !== m); m.done() } }
    pulling(dt / 1000)
    // the lump breathes slowly: every other frame is enough while nothing else moves
    frame++; if (still || (!moves.length && !rope.live && frame % 2)) return
    hall.draw()
    if (!calm && hall.S.t > heardAt && hall.starts()) { heardAt = hall.S.t + 28 + Math.random() * 42; if (!busy && S.step === 'hall' && !desk.classList.contains('is-on')) breath() }
  }
  const breath = (vol = 0.05) => { hush({ f: 150, to: 260, dur: 2.4, vol, attack: 1.3, q: 0.7 }); hush({ f: 240, to: 110, dur: 2.6, vol: vol * 0.8, attack: 0.9, q: 0.7, at: 3.1 }) }

  // ------------------------------------------------ nobody moves: after 8 s a hint blinks; the page only walks by itself once
  // nobody has touched anything for 45 s, and then slowly. One engine for every step
  const STUCK = Number(new URLSearchParams(location.search).get('stuck')) || 0, HINT = STUCK ? STUCK / 2 : 8, ALONE = STUCK || 45, PACE = STUCK || 12
  let act: (() => void) | null = null, hints: (() => void)[] = [], here2 = 0, quiet = 0, hinted = 0, /** The page itself is turning the photograph: no sound of paper. */ self = false
  const wait = (f: (() => void) | null = null, ...h: (() => void)[]) => { act = f; hints = h; here2 = hinted = 0 }
  const second = window.setInterval(() => {
    if (document.hidden || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])') || stage.getBoundingClientRect().bottom < innerHeight * 0.45) return void (here2 = quiet = hinted = 0)
    here2++; quiet++
    if (hinted < hints.length && here2 >= HINT * (1 + hinted * 1.8)) hints[hinted++]()
    if (act && quiet >= ALONE && here2 >= PACE) { const f = act; act = null; self = true; f(); self = false }
  }, 1000)
  const awake = () => { here2 = quiet = hinted = 0 }
  const EV = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const
  EV.forEach((e) => addEventListener(e, awake, { passive: true }))
  /** Blinks a button, again each time it is asked. */
  const blink = (e: Element | null | undefined) => { if (!e) return; e.classList.remove('is-asked'); void (e as HTMLElement).offsetWidth; e.classList.add('is-asked') }

  // ------------------------------------------------ words and buttons
  const put = (el: HTMLElement, t: string) => { el.classList.remove('vq-silent'); if (el.textContent === t) return; el.textContent = t; if (!calm) { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new') } }
  interface Act { t: Text; f: () => void; main?: boolean; id?: string }
  const buttons = (host: HTMLElement, list: Act[], focus = false) => {
    const had = focus || host.contains(document.activeElement)
    host.replaceChildren(...list.map((a) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.t[L]; b.className = a.main ? 'vq-b is-main' : 'vq-b'; if (a.id) b.dataset.id = a.id; b.addEventListener('click', a.f); return b }))
    if (had && stage.dataset.keys === 'true') host.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }
  const onward = (t: Text, f: () => void, more: Act[] = []) => { buttons(acts, [{ t, f, main: true, id: 'next' }, ...more], true); wait(f, () => blink(acts.querySelector('.is-main'))) }

  // ------------------------------------------------ sound
  const air: Layer[] = []
  void ctx.entered.then(() => { if (dead) return; air.push(loop('ventilacao', 0.1), loop('lampada', 0.015)) })
  const shut = () => { sfx('porta-pesada', { vol: 0.55 }); cap(T.capDoor) }
  const wheelS = () => { sfx('alavanca', { vol: 0.25 }); sfx('engrenagem', { vol: 0.22, at: 0.15 }); cap(T.capWheel) }
  const shot = () => { sfx('botao', { vol: 0.5, rate: 1.3 }); hush({ f: 3200, to: 900, dur: 0.09, vol: 0.05, at: 0.05 }); cap(T.capShot) }

  // ------------------------------------------------ the desk with the photographs
  const ph = makePhotos(desk, L, calm, { point: (t) => pointed(t), swap: (s, own) => swapped(s, own) })
  let pointed: (t: Thing | null) => void = () => {}, swapped: (s: 'a' | 'b', own: boolean) => void = () => {}
  let glass: Glass | null = null
  const lay = async (p: Pair, first: 'a' | 'b' = 'a') => { glass?.stop(); glass = null; const n = turn; desk.dataset.at = p.single ? 'one' : 'two'; ab.hidden = !!p.single || calm; ab.classList.remove('vq-away'); pointed = () => {}; swapped = () => {}; await ph.set(p, first); return n === turn && !dead }
  const openDesk = (on: boolean) => { if (on) buttons(hallActs, []); stage.dataset.view = on ? 'desk' : 'hall'; desk.classList.toggle('is-on', on); desk.inert = !on; $('.vq-front').inert = on; still = false; if (on) window.setTimeout(() => { if (desk.classList.contains('is-on')) still = true }, 900) }

  // ------------------------------------------------ 1. the warehouse: what is sent through the hatch
  let busy = false
  const place = () => {
    for (const n of ['cage', 'bed', 'person'] as const) { const t = tags[n], p = hall.props[n]; t.hidden = busy || !p.on; const [a, b, w, h] = hall.rect(p.shot, p.at), low = hall.view() === 'tall', y = n === 'person' ? b - 8 : n === 'bed' ? (low ? b + h + 40 : stage.clientHeight < 780 ? b + h * 0.36 + 22 : b + h * 0.07) : low ? b + h + 40 : b - 6, W = t.offsetWidth / 2 + 10; t.style.left = `${lim(a + w * (low && n === 'bed' ? 0.3 : 0.5), W, stage.clientWidth - W)}px`; t.style.top = `${y}px` }
  }
  const size = () => { const turned = hall.size(stage.clientWidth, stage.clientHeight, devicePixelRatio); if (turned) hall.home(); place(); hall.draw() }
  const left = (): Test[] => (['cage', 'bed'] as const).filter((n) => !S.sent.includes(n))
  /** The warehouse as it stands now, with nothing on its way. */
  const enterHall = () => {
    cut(); busy = false; hall.home(); hall.S.door = hall.OPEN; hall.S.wheel = hall.S.leak = hall.S.near = hall.S.grown = 0; hall.S.breath = 1; hall.belt.on = hall.rope.on = false; rope.live = false; delete stage.dataset.rope
    const l = left()
    hall.props.cage.on = l.includes('cage'); hall.props.bed.on = l.includes('bed'); hall.props.person.on = true; hall.props.person.shot = 'stand'; hall.props.cage.shot = 'cage0'
    for (const p of Object.values(hall.props)) { p.alpha = 1; p.flip = false }
    head.dataset.open = String(l.length === 2); openDesk(false); place(); tags.person.classList.toggle('is-off', l.length > 0)
    put(line, (l.length === 2 ? T.task : l.length ? T.task2 : T.onlyThen)[L])
    buttons(hallActs, l.length ? [] : [{ t: T.enter, f: () => void send('person'), main: true }], !l.length)
    const next: Carried = l[0] ?? 'person'
    if (l.length === 1 && stage.dataset.keys === 'true') tags[next].focus({ preventScroll: true })
    wait(() => void send(next), () => { blink(tags[next]); hall.props[next].hot = 1 })
    void pic('antes'); if (l.length < 2) void pic('um')
  }
  /** Rolled or carried over the floor to the hatch. */
  const go = (n: Carried, ms: number) => {
    const p = hall.props[n], a = [...p.at] as V3, far = Math.hypot(a[0] - FRONT[0], a[2] - FRONT[2]), t = n === 'person' ? Math.max(500, ms * lim(far / 2.6, 0.2, 1.2)) : ms, end: V3 = n === 'bed' ? [FRONT[0] - 0.25, 0, FRONT[2] + 0.62] : FRONT
    return run(t, (k) => { p.at = mix(a, end, ease(k)); if (n === 'person') { p.shot = 'walk'; p.flip = Math.floor((k * t) / 430) % 2 === 1; p.at[1] = 0.018 * Math.abs(Math.sin(((k * t) / 430) * Math.PI)) } })
  }
  const send = async (n: Carried) => {
    if (busy) return
    if (n === 'person' && left().length) { put(line, T.first[L]); sfx('trinco', { vol: 0.2 }); return }
    const me = cut(), ok = () => me === turn && !dead, p = hall.props[n]
    busy = true; hand = null; p.hot = 0; place(); wait()
    Object.values(tags).forEach((t) => t.classList.remove('is-asked'))
    buttons(hallActs, calm || n !== 'person' ? [] : [{ t: T.skip, f: () => { rate = 12 } }], true)
    if (n === 'person') { put(line, T.tied[L]); return void walkIn(me) }
    // from the touch to the photograph: under three seconds
    put(line, T.goes[L])
    sfx(n === 'cage' ? 'metal' : 'engrenagem', { vol: 0.3 }); await go(n, 700); if (!ok()) return
    if (n === 'cage') { const a = [...p.at] as V3, b: V3 = [HATCH.at[0], 0.62, HATCH.at[2] + 0.1], c: V3 = [HATCH.at[0] + 0.12, 0.6, HATCH.at[2] - 0.5]; await run(260, (k) => { p.at = mix(a, b, ease(k)) }); await run(260, (k) => { p.at = mix(b, c, k); p.alpha = 1 - ease((k - 0.25) / 0.7) }) } else await run(420, (k) => { p.at[2] -= 0.004 * k; p.alpha = 1 - ease(k) })
    if (!ok()) return; p.on = false; shut()
    await run(460, (k) => { hall.S.breath = 1 - k; hall.S.door = hall.OPEN * (1 - ease(k)) }); if (!ok()) return; wheelS()
    await run(480, (k) => { hall.S.wheel = ease(k) * 2 }); if (!ok()) return
    shot(); await run(160); if (!ok()) return
    void test(n)
  }
  // dragging a thing to the hatch by hand
  let hand: { n: Carried; id: number; x: number; y: number; dx: number; dy: number; far: number } | null = null
  const spot = (e: PointerEvent): [number, number] => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  const over = (px: number, py: number): Carried | null => (['cage', 'bed', 'person'] as const).find((n) => { const p = hall.props[n]; if (!p.on) return false; const [a, b, w, h] = hall.rect(p.shot, p.at), m = n === 'bed' ? 0.06 : 0.14; return px > a + w * m && px < a + w * (1 - m) && py > b && py < b + h }) ?? null
  const down = (e: PointerEvent) => {
    if (e.button > 0 || (e.target as HTMLElement).closest('button, a') || desk.classList.contains('is-on')) return
    const [px, py] = spot(e)
    if (rope.live) { rope.wrong = 0; rope.hand = { id: e.pointerId, x: px, y: py }; stage.setPointerCapture(e.pointerId); return }
    const n = busy ? null : over(px, py), m = hall.on(HATCH.at)
    if (!n) { if (!busy && Math.hypot(px - m[0], py - m[1]) < m[2] * HATCH.r * 1.3) { const l = left(); put(line, (l.length ? T.hatchSay : T.onlyThen)[L]); note({ f: 196, to: 174, dur: 0.16, vol: 0.02 }); for (const q of l.length ? l : (['person'] as const)) blink(tags[q]) } return }
    const f = hall.on(hall.props[n].at); hand = { n, id: e.pointerId, x: px, y: py, dx: f[0] - px, dy: f[1] - py, far: 0 }; stage.setPointerCapture(e.pointerId); hall.props[n].hot = 1
  }
  const move = (e: PointerEvent) => {
    const [px, py] = spot(e)
    if (rope.hand?.id === e.pointerId) { const dy = py - rope.hand.y, dx = px - rope.hand.x; if (dy > 0) { rope.wrong = 0; tug((Math.hypot(dx, dy) / rope.px) * 1, true) } else if ((rope.wrong -= dy) > 46 && rope.wrong < 1e6) { rope.wrong = 1e6; put(line, T.notUp[L]) } rope.hand.x = px; rope.hand.y = py; return }
    if (hand && e.pointerId === hand.id) {
      hand.far = Math.max(hand.far, Math.hypot(px - hand.x, py - hand.y)); if (hand.far < 8 || (hand.n === 'person' && left().length)) return
      const f = hall.floor(px + hand.dx, Math.max(py + hand.dy, hall.on([0, 0, 2.6])[1])), edge = SPOTS[hall.view()]; hall.props[hand.n].at = [lim(f[0], edge.bed[0] - 0.6, edge.person[0] + 0.6), 0, lim(f[2], 2.95, 5.9)]; place(); return
    }
    if (e.pointerType === 'mouse' && !busy && !rope.live && !desk.classList.contains('is-on')) { const n = over(px, py); stage.dataset.over = n ? 'yes' : ''; for (const q of ['cage', 'bed', 'person'] as const) hall.props[q].hot = q === n && !(q === 'person' && left().length) ? 1 : 0 }
  }
  const up = (e: PointerEvent) => {
    if (rope.hand?.id === e.pointerId) { rope.hand = null; return }
    if (!hand || e.pointerId !== hand.id) return
    const h = hand, p = hall.props[h.n], [px, py] = spot(e), m = hall.on(HATCH.at); hand = null; p.hot = 0
    if (e.type !== 'pointercancel' && (h.far < 8 || Math.hypot(p.at[0] - FRONT[0], p.at[2] - FRONT[2]) < 0.9 || Math.hypot(px - m[0], py - m[1]) < m[2] * HATCH.r * 1.3)) return void send(h.n)
    const a = [...p.at] as V3, b = SPOTS[hall.view()][h.n]; void run(380, (k) => { p.at = mix(a, b, ease(k)); place() })
  }
  stage.addEventListener('pointerdown', down); stage.addEventListener('pointermove', move); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up)
  const noScroll = (e: TouchEvent) => { if ((rope.live || hand) && e.cancelable) e.preventDefault() }
  stage.addEventListener('touchmove', noScroll, { passive: false })
  for (const n of ['cage', 'bed', 'person'] as const) tags[n].addEventListener('click', () => void send(n))

  // ------------------------------------------------ 2. the two photographs after each test
  /** The answer "nothing changed": the same button, in the same place, whether it is right or wrong. */
  const same = (f: () => void) => buttons(acts, [{ t: T.same, f, id: 'same' }], true), sameB = () => blink(acts.querySelector('[data-id="same"]'))
  const already = (t: Thing) => { put(say, `${NAME[t][L]} ${(NAME[t].many ? T.thereMany : T.there)[L]}`); note({ f: 220, to: 196, dur: 0.12, vol: 0.02 }) }
  const test = async (n: Test) => {
    cut(); openDesk(true); buttons(acts, []); put(say, T.what[L]); wait()
    if (!(await lay({ a: 'antes', b: 'antes', things: BASE, notes: n === 'cage' ? ['09:10', '09:25'] : ['09:40', '09:55'] }))) return
    const right = () => { ph.freeze(); ph.rings([]); if (!S.sent.includes(n)) S.sent.push(n); keep(); if (!self) sfx('papel', { vol: 0.3 }); put(say, (n === 'cage' ? T.noCage : T.noBed)[L]); onward(S.sent.length < 2 ? T.back : T.goPerson, enterHall) }
    pointed = (t) => { if (t) { already(t); ph.rings([t], true) } else { ph.rings([]); put(say, T.empty[L]) } }
    same(right); ph.show(4); wait(right, () => { ph.show(4); sameB() })
  }

  /** Two photographs with something new in the second one: the visitor touches each new thing. */
  const hunt = async (p: { a: string; b: string; known: Thing[]; fresh: Thing[]; ask: string; look: Text; notes?: [string, string] }, all: (last: string) => void) => {
    put(say, p.ask); buttons(acts, []); wait()
    if (!(await lay({ a: p.a, b: p.b, things: [...p.known, ...p.fresh], notes: p.notes }))) return
    const got = () => p.fresh.filter((t) => S.got.includes(t)), rest = () => p.fresh.filter((t) => !S.got.includes(t))
    const hit = (t: Thing) => {
      if (!S.got.includes(t)) S.got.push(t); keep(); ph.quiet(); ph.swap('b', false); ph.rings(got()); sfx('caneta', { vol: 0.5 })
      const mine = FOUND[t]![L], n = rest().length
      if (!n) { ph.freeze(); return all(mine) }
      put(say, `${mine} ${(n > 1 ? T.more2 : T.more)[L]}`); go2()
    }
    const no = () => { put(say, p.look[L]); ph.show(4) }
    const go2 = () => { if (!acts.querySelector('[data-id="same"]')) same(no); wait(() => hit(rest()[0]), () => ph.show(4), () => { ph.swap('b', false); ph.rings(rest(), true) }) }
    pointed = (t) => { if (!t) put(say, T.empty[L]); else if (p.fresh.includes(t)) hit(t); else already(t) }
    if (!rest().length) S.got = S.got.filter((t) => !p.fresh.includes(t))
    if (got().length) { ph.rings(got()); ph.swap('b', false) }
    go2(); ph.show(4)
  }

  // ------------------------------------------------ 3. the person, and the rope
  /** Metres of rope still to come, and how far the belt has to travel in the open. */
  const rope = { live: false, left: 0, all: 0, aim: 0, px: 100, hand: null as { id: number; x: number; y: number } | null, vel: 0, said: false, heard: 0, over: false, /** Pixels dragged the wrong way. */ wrong: 0 }
  const across: V3 = [Math.cos(HATCH.az), 0, -Math.sin(HATCH.az)], out: V3 = [Math.sin(HATCH.az), 0, Math.cos(HATCH.az)]
  const LIP: V3 = [HATCH.at[0] + across[0] * 0.2 + out[0] * 0.1, HATCH.at[1] - HATCH.r * 0.84, HATCH.at[2] + across[2] * 0.2 + out[2] * 0.1]
  const path = (): V3[] => { const s = SPOTS[hall.view()].belt; return [[LIP[0] - out[0] * 0.5, LIP[1] + 0.02, LIP[2] - out[2] * 0.5], LIP, [LIP[0] + out[0] * 0.36 + 0.03, 0, LIP[2] + out[2] * 0.36], s] }
  const beltAt = (m: number): [V3, number] => { const P = path(); let q = m; for (let i = P.length - 1; i > 0; i--) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); if (q <= l) return [mix(P[i], P[i - 1], q / l), i]; q -= l } return [P[0], 0] }
  const open = () => path().slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - path()[i][0], p[1] - path()[i][1], p[2] - path()[i][2]), 0)
  const setRope = () => {
    const [p, i] = beltAt(rope.left); hall.belt.on = i > 0; hall.belt.at = p; hall.belt.alpha = i === 1 ? lim((open() - rope.left) / 0.45) : 1
    hall.rope.end = i > 0 ? [p[0] + 0.03, p[1] + 0.07, p[2] + 0.12] : LIP
    if (i > 1 && !rope.over) { rope.over = true; sfx('metal', { vol: 0.2, rate: 1.35 }) }
  }
  /** m metres pulled. A hand moves the rope at once; a key or the button sends it on its way. */
  const tug = (m: number, now = false) => { if (!rope.live) return; if (now) { rope.vel = Math.min(5, m * 60) * 0.5 + rope.vel * 0.5; rope.aim = rope.left = Math.max(0, rope.left - m) } else rope.aim = Math.max(0, rope.aim - m) }
  const pulling = (dt: number) => {
    if (!rope.live) { if (rope.hand) hall.rope.tight += (1 - hall.rope.tight) * 0.2; return }
    const was = rope.left
    if (!rope.hand && rope.vel > 0.05) { rope.aim = rope.left = Math.max(0, rope.left - rope.vel * dt); rope.vel *= Math.exp(-dt * 6.5) } // so light that it keeps coming
    if (rope.aim < rope.left) rope.left = Math.max(rope.aim, rope.left - Math.max(0.02, (rope.left - rope.aim) * (calm ? 1 : 1 - Math.exp(-dt * 7))))
    const d = lastLeft - rope.left; lastLeft = rope.left
    hall.rope.run -= d; hall.rope.tight += ((d > 0.0005 ? 0.42 : 0) - hall.rope.tight) * Math.min(1, dt * 8); rope.heard += d
    if (rope.heard > 0.42) { rope.heard = 0; hush({ f: 900 + Math.random() * 500, to: 500, dur: 0.22, vol: 0.05, attack: 0.03 }); if (Math.random() < 0.4) sfx('tecido', { vol: 0.14 }) }
    if (d || was !== rope.left) setRope()
    if (!rope.said && rope.all - rope.left > rope.all * 0.28) { rope.said = true; put(line, T.light[L]) }
    if (rope.left <= 0) { rope.live = false; rope.hand = null; delete stage.dataset.rope; void beltHere() }
  }
  let lastLeft = 0
  const walkIn = async (me: number) => {
    const ok = () => me === turn && !dead, p = hall.props.person, R = hall.rope, belt = () => { R.end = [p.at[0], 0.93 + p.at[1], p.at[2] + 0.12] }
    void pic('um'); void pic('perto-lamp'); void pic('perto-rug')
    sfx('trinco', { vol: 0.4 }); R.on = true; R.tight = 0; R.run = 0; belt(); await run(900); if (!ok()) return
    for (let i = 0; i < 6; i++) sfx('passo-concreto', { vol: 0.24, at: i * 0.43 })
    const w = go('person', 2500), follow = run(2600, belt); await w; if (!ok()) return; void follow
    p.shot = 'step'; p.flip = false; p.at = [...FRONT] as V3; belt(); sfx('passo-concreto', { vol: 0.3, rate: 0.8 }); await run(750); if (!ok()) return
    const a = [...p.at] as V3; await run(900, (k) => { p.at = mix(a, [HATCH.at[0] + 0.06, 0.34, HATCH.at[2] - 0.1], ease(k)); p.alpha = 1 - ease((k - 0.3) / 0.65); belt() }); if (!ok()) return
    p.on = false; put(line, T.runs[L]); cap(T.capRope); sfx('porta-metal', { vol: 0.25 })
    // the rope runs in, and holding it only slows it down
    const e0 = [...R.end] as V3; R.shake = 1; let gone = 0, heard = 0
    await run(3000, (k) => { R.end = mix(e0, LIP, Math.min(1, k * 8)); const s = 5.2 * (1 - (1 - k) ** 2.4); R.run += s - gone; if (s - heard > 0.36) { heard = s; hush({ f: 1300, to: 700, dur: 0.16, vol: 0.06 }) } gone = s; R.shake = (1 - k) * 0.8; R.tight = 0.55 + (rope.hand ? 0.45 : 0) - 0.3 * k; hall.S.leak = Math.sin(Math.PI * k); hall.S.grown = lim((k - 0.55) / 0.3) }); if (!ok()) return
    R.shake = 0; hall.S.leak = 0; put(line, T.stops[L]); breath(0.09); cap(T.capBreath)
    await run(1700, (k) => { R.tight = 0.25 * (1 - k); hall.S.breath = 1 }); if (!ok()) return
    startPull()
  }
  const startPull = () => {
    rate = 1; hall.S.door = hall.OPEN; hall.S.grown = 1; hall.rope.on = true
    rope.px = hall.on(SPOTS[hall.view()].belt)[2]; rope.all = open() + (hall.view() === 'wide' ? 3 : 7.4); rope.left = rope.aim = lastLeft = rope.all; rope.vel = rope.heard = 0; rope.said = rope.over = false; rope.live = true; rope.hand = null; setRope()
    stage.dataset.rope = 'yes'; put(line, T.pullDo[L]); buttons(hallActs, [{ t: T.pull, f: () => tug(rope.all / 5), main: true, id: 'pull' }], true)
    const self = () => { tug(rope.all / 2); wait(self) }
    wait(self, () => blink(hallActs.querySelector('button')))
  }
  const beltHere = async () => { const me = turn; wait(); buttons(hallActs, []); sfx('metal', { vol: 0.3, rate: 1.1 }); await run(1100, (k) => { hall.S.near = k }); if (me !== turn || dead) return; put(line, T.belt[L]); S.step = 'found'; keep(); buttons(hallActs, [{ t: T.toPhoto, f: found, main: true, id: 'next' }], true); wait(found, () => blink(hallActs.querySelector('button'))) }

  // ------------------------------------------------ 4. what is new in the room
  const found = () => {
    cut(); S.step = 'found'; keep(); openDesk(true)
    void hunt({ a: 'antes', b: 'um', known: BASE, fresh: NEW, ask: T.what[L], look: T.look, notes: ['09:55', '10:40'] }, (last) => { put(say, last); onward(T.close, lens) })
  }

  // ------------------------------------------------ 5. the glass
  const lens = async () => {
    cut(); S.step = 'lens'; keep(); openDesk(true); put(say, T.lens[L]); wait(); buttons(acts, [])
    if (!(await lay({ a: 'antes', b: 'um', things: [], single: true, notes: ['', '10:40'] }))) return
    const seen = () => S.near.length >= 2, idle = () => put(say, (seen() ? T.dna : T.lens)[L])
    glass = makeGlass(ph.area, 'um', calm, {
      near: (t) => {
        if (!S.near.includes(t)) S.near.push(t); keep(); sfx('tecido', { vol: 0.16 }); note({ f: 330, to: 415, dur: 0.5, vol: 0.018, attack: 0.12 })
        put(say, `${(t === 'lampA' ? T.bone : T.hair)[L]}${seen() ? ` ${T.dna[L]}` : ''}`); if (seen()) { if (!acts.querySelector('[data-id="next"]')) after() } else ask()
      },
      over: (t) => { if (!t) idle(); else if (t === 'window') put(say, T.lensWin[L]); else already(t) },
    })
    const pick = [{ t: T.lensLamp, f: () => glass?.to('lampA'), id: 'lampA' }, { t: T.lensRug, f: () => glass?.to('rug'), id: 'rug' }], next = () => (S.near.includes('lampA') ? 'rug' : 'lampA')
    const after = () => onward(T.toPile, () => pile(0), pick)
    const ask = () => wait(() => glass?.to(next()), () => blink(acts.querySelector(`[data-id="${next()}"]`)))
    if (seen()) { put(say, T.dna[L]); after() } else { buttons(acts, pick, true); ask() }
  }

  // ------------------------------------------------ 6. the photographs of the days that followed, three of them
  const pile = (i: number) => {
    cut(); S.step = 'pile'; S.i = i; keep(); openDesk(true); if (!self) sfx('papel', { vol: 0.4 })
    ph.prints.classList.add('is-pile'); ph.prints.style.setProperty('--n', String(LATER.length - 1 - i))
    const [b, fresh, look] = LATER[i], end = i === LATER.length - 1
    void hunt({ a: i ? LATER[i - 1][0] : 'um', b, known: [...BASE, ...NEW, ...LATER.slice(0, i).flatMap((q) => q[1])], fresh, look, ask: `${i ? '' : `${T.pile[L]} `}${T.what[L]}` }, (last) => { put(say, end ? `${last} ${T.latest[L]}` : last); onward(end ? T.turn : T.next, end ? verso : () => pile(i + 1)) })
    if (!end) void pic(LATER[i + 1][0])
  }
  /** What is written on the back is read once: on the photograph, and by a screen reader in the line that speaks. */
  const verso = async () => {
    const mine = !self; cut(); void pic('campo-com'); void pic('campo-sem'); void pic('vazia')
    if (calm && !(await lay({ a: '', b: 'hoje', things: [], single: true }))) return
    ph.prints.classList.add('is-over'); $('.vq-back').textContent = T.verso[L]; if (mine) sfx('papel-grande', { vol: 0.4 }); put(say, T.verso[L]); say.classList.add('vq-silent'); ab.classList.add('vq-away'); onward(T.toPast, field)
  }

  // ------------------------------------------------ 7. the first time
  const clear = () => { ph.prints.classList.remove('is-pile', 'is-over') }
  /** Compare two photographs; the page goes on once both have been seen. */
  const both = async (p: Pair, before: string, then: () => void) => {
    put(say, before); buttons(acts, []); if (!(await lay(p))) return
    let done = false; const seen = new Set<string>(calm ? ['a', 'b'] : ['a']), end = () => { if (!done) { done = true; then() } }
    swapped = (s, own) => { if (!own) return; seen.add(s); if (seen.size === 2 && s === 'b') ctx.later(calm ? 0 : 1100, end) }
    pointed = () => end()
    if (calm) return end()
    wait(() => { ph.swap('b', false); end() }, () => blink(ab.querySelector('[data-s="b"]')))
  }
  const field = () => { cut(); clear(); S.step = 'field'; keep(); openDesk(true); wait(); void both({ a: 'campo-com', b: 'campo-sem', things: [], bw: true }, `${T.past[L]} ${T.pastDo[L]}`, () => { put(say, `${T.past[L]} ${T.drawn[L]}`); hush({ f: 260, to: 90, dur: 1.1, vol: 0.08, attack: 0.3 }); onward(T.toRoom, room) }) }
  const room = () => { cut(); clear(); S.step = 'room'; keep(); openDesk(true); wait(); void both({ a: 'vazia', b: 'antes', things: [], bw: true }, T.roomDo[L], () => { ph.rings(['sofa', 'table']); put(say, T.grown[L]); void pic('hoje'); onward(T.toEnd, () => truth(true)) }) }
  const truth = async (fresh2: boolean) => {
    cut(); clear(); S.step = 'end'; keep(); openDesk(true); wait(); buttons(acts, [])
    if (!(await lay({ a: 'antes', b: 'hoje', things: [], single: true, names: ['', T.today[L]] }))) return
    desk.classList.add('is-truth'); say.innerHTML = `<strong>${esc(T.truth[L])}</strong> <span>${esc(T.truth2[L])}</span>`
    buttons(acts, [{ t: T.report, main: true, id: 'report', f: () => { const h = main.querySelector<HTMLElement>('.vl h2')!; h.tabIndex = -1; h.focus({ preventScroll: true }); main.querySelector('.vl')!.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) } }, { t: T.again, f: () => { S = fresh(); keep(); desk.classList.remove('is-truth'); enterHall() } }])
    if (fresh2) { breath(0.07); focusEnd(say) }
  }

  // ------------------------------------------------ keys
  const key = (e: KeyboardEvent) => {
    stage.dataset.keys = 'true'
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], .gate:not([hidden])') || stage.getBoundingClientRect().bottom < innerHeight * 0.4) return
    const h = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, v = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (rope.live && (v > 0 || (e.key === ' ' && !(e.target as HTMLElement).closest('button')))) { e.preventDefault(); return tug(rope.all / 14) }
    if (!desk.classList.contains('is-on')) return
    if (glass && (h || v)) { e.preventDefault(); return glass.key(h * 4, v * 4) }
    if (h) { ph.quiet(); ph.swap(h > 0 ? 'b' : 'a') }
  }
  addEventListener('keydown', key)
  const mouse = () => { delete stage.dataset.keys }
  addEventListener('pointerdown', mouse, true)

  const rs = new ResizeObserver(size); rs.observe(stage); size()
  const stopReport = report(ctx)
  const q = new URLSearchParams(location.search)
  if (q.get('fim') === '1') { S = { ...fresh(), step: 'end', sent: ['cage', 'bed'] } }
  ;({ hall: enterHall, found, lens, pile: () => pile(S.i), field, room, end: () => truth(false) } as Record<Step, () => unknown>)[S.step]()
  raf = requestAnimationFrame(tickAll)
  ctx.onEnd(() => {
    dead = true; cut(); keep(); cancelAnimationFrame(raf); clearInterval(second); rs.disconnect(); hall.stop(); ph.stop(); glass?.stop(); air.forEach((a) => a.stop()); stopReport()
    EV.forEach((e) => removeEventListener(e, awake)); removeEventListener('keydown', key); removeEventListener('pointerdown', mouse, true)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '002',
    body: (L) => `<section class="vq" aria-label="${T.stage[L]}" data-view="hall">
      <canvas class="vq-cv" aria-hidden="true"></canvas>
      <div class="vq-front">
        <div class="vq-head"><p class="vq-num">SCP-002</p><h1>${T.h[L]}</h1><p class="vq-open">${T.open[L]}</p><p class="vq-heads">${T.heads[L]}</p><p class="vq-line" role="status"></p><div class="vq-hacts"></div></div>
        <button type="button" class="vq-tag" data-n="cage" aria-description="${T.sendCage[L]}">${T.cage[L]}</button>
        <button type="button" class="vq-tag" data-n="bed" aria-description="${T.sendBed[L]}">${T.bed[L]}</button>
        <button type="button" class="vq-tag" data-n="person" aria-description="${T.enter[L]}">${T.person[L]}</button>
      </div>
      <div class="vq-desk" inert>
        ${PRINTS}
        <div class="vq-side"><p class="vq-say" role="status"></p><div class="vq-ab" role="group" aria-label="${T.before[L]} / ${T.after[L]}"><button type="button" data-s="a">${T.before[L]}</button><button type="button" data-s="b">${T.after[L]}</button></div><div class="vq-acts"></div></div>
      </div>
    </section>`,
    mount,
    file: { about: [x('', '')], contain: [x('', '')] },
    ours: OURS,
    warn: WARN,
    scene: (c, o, noise) => {
      // a big cold building, and in the middle of it something that is always charging: a mains hum that swells and rests
      const n = noise(), f = c.createBiquadFilter(), a = c.createGain(); f.type = 'lowpass'; f.frequency.value = 190; a.gain.value = 0.05; n.connect(f).connect(a).connect(o); n.start()
      const hum = c.createGain(); hum.gain.value = 0.02; hum.connect(o)
      // no beat to it: each swell has its own height and its own length, for as long as anybody stays
      let at = c.currentTime; hum.gain.setValueAtTime(0.02, at); for (let i = 0; i < 160; i++) { at += 9 + Math.random() * 26; hum.gain.linearRampToValueAtTime(0.008 + Math.random() * 0.022, at) }
      const tones = [[60, 1], [120, 0.8], [180.4, 0.22], [240.3, 0.12]].map(([hz, v]) => { const q = c.createOscillator(), g = c.createGain(); q.frequency.value = hz; g.gain.value = v; q.connect(g).connect(hum); q.start(); return q })
      return { nodes: [n, ...tones] }
    },
  })
}
