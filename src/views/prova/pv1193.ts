// SCP-1193, "Aham": the chapter, on trial at #/prova/1193. Five mornings by a yellow telephone, and one thing to say.
// This file is the order of the story and the hook (pesquisa/capitulos/1193.md). The room is pv1193-scene.ts, the paper
// pv1193-paper.ts, the gesture pv1193-hold.ts and the words pv1193-words.ts.
import './pv1193.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { voice } from '../../audio/samples'
import { scpById, scps } from '../../data/scps'
import type { Lang } from '../../i18n'
import * as A from './pv1193-sound'
import { bindGrab, type Bound } from './pv1193-hold'
import { FLAT, Scene, type Rect } from './pv1193-scene'
import { boltAt, clamp, ease, lerp, writing } from './pv1193-paint'
import { FULL } from './pv1193-paper'
import { CAP, DAYS, ENDS, hour, NAME, NOTES, plain, PLAN, SAY, UI, type EndKey, type Key, type Who } from './pv1193-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
// Until the coordinator writes 1193 into src/data/scps.ts, the page brings its own line. It goes away by itself then.
if (!scpById('1193')) scps.push({ id: '1193', cls: 'safe', author: 'ophite', route: null, site: null, name: x('Buried Giant', 'Gigante Enterrado'), hook: x('A hand in a basement drain, at least 71 km of arm, and a telephone that rings every weekday morning.', 'Uma mão no ralo de um porão, pelo menos 71 km de braço e um telefone que toca toda manhã de dia útil.') })

const SAVE = 'pv1193.save', ENDED = 'pv1193.ends', ROLL = 'pv1193.roll'
type Ans = Partial<Record<'a1' | 'c3' | 'e4' | 'f3', boolean>>
interface Save { day: number; own: number[][]; ans: Ans; quake?: boolean; cut?: 'whole' | 'torn' }
const fresh = (): Save => ({ day: 0, own: [], ans: {} })
/** Changing the language or the calm mode builds the page again: this is where it was. */
let memo: { day: number; beat: number; at: number } | null = null
const fast = Number(new URLSearchParams(location.search).get('fast')) || 1

interface Hot { el: HTMLButtonElement; bound: Bound; tag(on: boolean): void; miss(): void; rm(): void; place(): void; tick?: (dt: number) => void; first: boolean }
interface HotDef { on?(x: number, y: number, key: boolean): void; to?(x: number, y: number): void; off?(key: boolean, lost: boolean): void; click?(): void; tick?(dt: number, held: boolean, key: boolean): void }
interface Turn { heavy: boolean; from: number; got: boolean; open: boolean; t: number; secs: number; puff: number; end: ((v: boolean) => void) | null }

function mount(ctx: PageCtx) {
  const { root, main, L } = ctx
  const calm = ctx.reduced, pt = L === 'pt-BR'
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.ah'), sayEl = $('.ah-say'), sr = $('.ah-sr'), hots = $('.ah-hots'), desk = $('.ah-desk'), title = $('.ah-title')
  const s = new Scene($<HTMLCanvasElement>('.ah-cv'), stage, L)
  if (import.meta.env.DEV) (stage as unknown as { scene: Scene }).scene = s
  s.rush = fast
  let st = getNote<Save>(SAVE, fresh())
  if (!Array.isArray(st.own) || typeof st.day !== 'number') st = fresh()
  const keep = () => setNote(SAVE, st)
  let run = 0, hands: Hot[] = [], byKey = false, beatNow = 0, playing = false
  const drip = A.drip()

  // ------------------------------------------------ time
  const wait = (ms: number) => new Promise<void>((ok) => { const me = run; ctx.later(ms / fast, () => me === run && ok()) })
  let hurry: (() => void) | null = null, hurried = false
  /** A wait inside a line: touching the words ends it. */
  const pause = (ms: number) => (hurried ? Promise.resolve() : Promise.race([wait(ms), new Promise<void>((ok) => (hurry = ok))]))
  type Anim = { t: number; d: number; f: (k: number) => void; ok: () => void }
  let anims: Anim[] = []
  const anim = (secs: number, f: (k: number) => void) => new Promise<void>((ok) => { if (calm) secs = Math.min(secs, 0.01); anims.push({ t: 0, d: secs / fast, f, ok }) })
  const tell = (t: Text) => { sr.textContent = ''; sr.append(t[L]) }
  const hear = (t: Text, pan = 0) => cap(t, pan)
  /** Whoever carried the page along gets the basement back: what the hand needs next is on its first screen. */
  const upstairs = () => { if (window.scrollY) window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) }

  // ------------------------------------------------ the hook
  const hand = { held: false, done: false, p: 0, need: 0.42, since: 0, hum: null as { cut(): void } | null, n: 0 }
  let turn: Turn | null = null
  let hook: Hot | null = null
  /** Has already answered once, with the word or with the silence: from then on nobody explains. */
  let knows = false
  function said() {
    hand.done = true; hand.n++; knows = true
    s.word = 1
    root.dataset.said = String(hand.n)
    hook?.tag(false)
    if (turn && !turn.got && (turn.heavy ? hand.since : performance.now()) >= turn.from) {
      turn.got = true
      if (turn.open) turn.end?.(true)
    }
    heard?.()
  }
  let heard: (() => void) | null = null
  let missed: (() => void) | null = null
  function putHook() {
    if (hook) return
    hook = hot('hook', () => s.hot('phone'), UI.hook, {
      on() {
        Object.assign(hand, { held: true, done: false, p: 0, need: turn?.heavy ? 1.05 : 0.42, since: performance.now() })
        s.press = true; s.word = 0; s.wordA = 1; s.ghost = true; s.dotsA = 0
        root.dataset.hold = '1'
        s.paint()
        A.hookDown(); hand.hum = A.hum(hand.need)
      },
      off(_k, lost) {
        hand.held = false; s.press = false; s.ghost = false; delete root.dataset.hold
        A.hookUp()
        if (hand.done) return
        hand.hum?.cut()
        if (!lost) { hook?.tag(true); missed?.() }
      },
      click() { hook?.bound.press(); ctx.later(hand.need * 1000 + 160, () => hook?.bound.release()) },
      tick(dt) { if (hand.held && !hand.done) { hand.p += dt / hand.need; s.word = Math.min(1, hand.p); if (hand.p >= 1) said() } },
    }, { tag: knows ? 'no' : 'now', at: 'top', first: true })
  }
  const dropHook = () => { hook?.rm(); hook = null }

  // ------------------------------------------------ what a hand can take
  function hot(id: string, rect: () => Rect, label: Text, d: HotDef, o: { tag?: 'now' | 'late' | 'no'; at?: 'top' | 'bottom' | 'mid'; first?: boolean } = {}): Hot {
    const el = document.createElement('button')
    el.type = 'button'; el.className = `ah-b is-${o.at ?? 'top'}`; el.dataset.a = id
    el.innerHTML = `<span class="ah-tag">${esc(label[L])}</span>`
    hots.append(el)
    const tagEl = el.firstElementChild as HTMLElement
    let held = false, key = false, box = ''
    const w = (f?: (x: number, y: number) => void) => (cx: number, cy: number) => { if (f) { const [a, b] = s.world(cx, cy); f(a, b) } }
    const bound = bindGrab(el, {
      on(b, cx, cy) { held = true; key = b === 'key'; const [a, c] = key ? [0, 0] : s.world(cx, cy); d.on?.(a, c, key) },
      to: w(d.to),
      off(b, lost) { held = false; d.off?.(b === 'key', lost) },
      click: d.click ?? (() => { d.on?.(0, 0, true); held = key = true; ctx.later(1600, () => { held = false; d.off?.(true, false) }) }),
    })
    const tag = (on: boolean) => el.classList.toggle('has-tag', on)
    if (o.tag !== 'no') tag(o.tag === 'now')
    const help = stuck(() => tag(true), { after: 7, times: 1, when: () => (id === 'hook' ? !knows : true) && !held && el.isConnected })
    const h: Hot = {
      el, bound, tag, first: !!o.first, miss: () => { help.miss(); tag(true) },
      rm() { help.stop(); bound.off(); el.remove(); hands = hands.filter((q) => q !== h) },
      place() {
        const [a, b, c, e] = rect(), [px, py] = s.px(a, b), w2 = Math.max(48, c * s.scale), h2 = Math.max(48, e * s.scale)
        // the telephone is still off the hook while he draws, but it is not here
        const out = px + w2 < 40 || py + h2 < 40 || px > s.W - 40 || py > s.H - 40
        if (out !== el.hidden) { el.hidden = out; if (!out && byKey && o.first && document.activeElement === document.body) el.focus({ preventScroll: true }) }
        if (out) return
        // never outside of what can be seen
        const x0 = clamp(px, 0, s.W - 48), y0 = clamp(py, 0, s.H - 48), x1 = clamp(px + w2, x0 + 48, s.W), y1 = clamp(py + h2, y0 + 48, s.H)
        const n = `${x0.toFixed(1)},${y0.toFixed(1)},${(x1 - x0).toFixed(1)},${(y1 - y0).toFixed(1)}`
        if (n === box) return
        box = n
        el.classList.toggle('is-low', y1 + 44 > s.H)
        // the label stays on the screen even when the thing is half out of it
        const half = tagEl.offsetWidth / 2 + 8, mid = (x0 + x1) / 2, dx = half * 2 > s.W ? s.W / 2 - mid : clamp(mid, half, s.W - half) - mid
        el.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;--dx:${dx.toFixed(1)}px`
      },
      tick: d.tick && ((dt) => d.tick!(dt, held, key)),
    }
    hands.push(h); h.place()
    if (byKey && o.first) el.focus({ preventScroll: true })
    return h
  }
  // Space works from anywhere in the basement, on whatever the story is asking for now
  const onKey = (e: KeyboardEvent) => {
    byKey = true
    if (e.key !== ' ' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
    const a = document.activeElement
    if (a && a !== document.body && a !== main && a !== stage) return
    const seen = hands.filter((q) => !q.el.hidden), h = seen.filter((q) => q.first).pop() ?? seen[0]
    if (document.querySelector('.gate:not([hidden]), dialog[open]')) return
    // between one thing and the next, Space must not carry the page down to the file
    if (!h) { if (playing && window.scrollY < s.H / 2) e.preventDefault(); return }
    e.preventDefault()
    if (!e.repeat) { h.el.focus({ preventScroll: true }); h.bound.press() }
  }
  const onPoint = () => (byKey = false)
  window.addEventListener('keydown', onKey)
  window.addEventListener('pointerdown', onPoint, true)

  // ------------------------------------------------ the words
  let lastWho: Who | null = null, sayBox = ''
  const clearSay = () => { sayEl.classList.remove('is-on'); lastWho = null }
  const place = () => {
    // words on their way out stay where they were said
    if (sayBox && !sayEl.classList.contains('is-on')) return
    const strip = s.strip()
    if (strip) { if (sayBox !== '-') { sayBox = '-'; sayEl.classList.add('is-strip'); sayEl.style.cssText = '' } return }
    const r = s.l.say, [a, b] = s.px(r.x, r.y), w = r.w * s.scale, h = r.h * s.scale
    const box = `left:${a.toFixed(1)}px;top:${b.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--fs:${clamp(Math.min(w / 17.5, h / 4.7), 17, 40).toFixed(1)}px`
    if (box !== sayBox) { sayBox = box; sayEl.classList.remove('is-strip'); sayEl.style.cssText = box }
  }
  sayEl.addEventListener('click', () => { hurried = true; hurry?.() })
  const breathe = (who: Who, k = 1) => { if (who === 'M') return; A.breath(who, k); void anim(1.5, (q) => (s.breath = Math.sin(q * Math.PI) * k)) }
  /** Says one line, a word at a time, at the pace of somebody who is thinking. */
  async function say(k: Key, o: { add?: boolean; last?: () => void } = {}): Promise<void> {
    const q = SAY[k], parts = q.t[L].split(' | ').map((p) => p.split(' '))
    hurried = false; hurry = null
    root.dataset.line = k
    if (!o.add) sayEl.querySelectorAll('p').forEach((p) => p.remove())
    const p = document.createElement('p')
    p.innerHTML = parts.map((ws) => `<span class="ah-ph">${ws.map((w) => `<i>${esc(w)}</i>`).join(' ')}</span>`).join(' ')
    if (q.w !== lastWho) { sayEl.querySelector('b')!.textContent = NAME[q.w][L]; lastWho = q.w }
    sayEl.dataset.who = q.w
    sayEl.append(p); sayEl.classList.add('is-on'); place()
    sr.textContent = ''; sr.append(`${NAME[q.w][L]}: ${plain(q.t[L])}`)
    const v = await Promise.race([voice(`1193.${k}`, { through: q.w === 'M' ? 'dry' : 'phone' }), new Promise<null>((ok) => ctx.later(900, () => ok(null)))])
    const slow = { D: 1, M: 0.9, P: 1.16 }[q.w]
    const len = (w: string) => (92 + 46 * w.replace(/[^\p{L}\p{N}]/gu, '').length) * slow
    const stop = (w: string) => (/[.!?]$/.test(w) ? 300 : /,$/.test(w) ? 190 : /…$/.test(w) ? 620 : 0)
    const GAP = 780 * slow
    const total = parts.flat().reduce((a, w) => a + len(w) + stop(w), 0) + GAP * (parts.length - 1)
    // with a recording, the words keep to the voice
    const r = v?.on ? (v.seconds * 1000 * fast) / total : 1
    const ws = [...p.querySelectorAll('i')]
    let n = 0
    for (let i = 0; i < parts.length; i++) {
      if (i) { s.voc = 0; if (!v?.on) breathe(q.w, 0.7); await pause(GAP * r) }
      if (i === parts.length - 1) o.last?.()
      for (const w of parts[i]) {
        ws[n++].classList.add('is-on')
        if (q.w !== 'M') s.voc = 1
        await pause(len(w) * r)
        const z = stop(w)
        if (z) { s.voc = 0.1; await pause(z * r) }
      }
    }
    s.voc = 0
    ws.forEach((w) => w.classList.add('is-on'))
    if (hurried) v?.stop()
    else if (v?.on) await v.done
  }
  /** One after the other, with air between them. */
  const talk = async (...ks: Key[]) => { for (const k of ks) { await say(k); await wait(hurried ? 260 : 820) } }

  /** Asks, and then waits. True for the word, false for the silence: both are answers, and both leave a mark. */
  async function ask(k: Key, o: { secs?: number; heavy?: boolean; tail?: Key; whole?: boolean } = {}): Promise<boolean> {
    const me: Turn = (turn = { heavy: !!o.heavy, from: Infinity, got: false, open: false, t: 0, secs: o.secs ?? 4.8, puff: 1.7, end: null })
    if (o.whole) me.from = performance.now()
    await say(k, { last: () => { if (me.from === Infinity) me.from = performance.now(); s.turn_ = Math.max(s.turn_, 0.4) } })
    if (o.tail) { await wait(900); await say(o.tail, { add: true }) }
    root.dataset.ask = k
    let yes = me.got
    if (!yes) { me.open = true; hook?.el.classList.add('is-turn'); yes = await new Promise<boolean>((ok) => (me.end = ok)) }
    delete root.dataset.ask
    hook?.el.classList.remove('is-turn')
    if (!yes) {
      s.fill = 1; s.dots = 0; s.dotsA = 1; A.mark(); await wait(900)
      // a word begun while the dots were being written is still the answer
      while (hand.held && !hand.done) await wait(60)
      yes = me.got
    }
    if (turn === me) turn = null
    knows = true; hook?.tag(false)
    if (yes) { tell(CAP.said); void anim(0.4, (q) => (s.fill = Math.min(s.fill, 1 - q))); await wait(720) }
    else { tell(CAP.kept); void anim(0.8, (q) => (s.fill = 1 - q)); await wait(260) }
    return yes
  }

  // ------------------------------------------------ the frame
  let puffWho: Who = 'D'
  s.onTick = (dt) => {
    anims = anims.filter((a) => { a.t += dt; const k = Math.min(1, a.t / a.d || 0) || (a.d <= 0 ? 1 : 0); a.f(k); if (k >= 1) a.ok(); return k < 1 })
    hands.forEach((h) => { h.tick?.(dt); h.place() })
    place()
    s.turn_ = lerp(s.turn_, turn?.open ? 1 : turn?.from !== undefined && turn.from !== Infinity ? 0.4 : 0, Math.min(1, dt * 5))
    if (turn?.open && !turn.got && !(hand.held && !hand.done)) {
      turn.t += dt * fast
      s.fill = clamp(turn.t / turn.secs)
      if (turn.t > turn.puff && turn.t < turn.secs - 0.6) { turn.puff += 3.1; breathe(puffWho, 0.8); hear(CAP.breath, -0.4) }
      if (turn.t >= turn.secs) { turn.open = false; turn.end?.(false) }
    }
  }
  const ro = new ResizeObserver(() => { s.size(); hands.forEach((h) => h.place()); place() })
  ro.observe(stage)

  // ------------------------------------------------ the telephone
  const line = (on: boolean) => A.mix.line(on)
  /** Five rings. Answers how many had gone by, or 0 when nobody picked up. */
  async function rings(): Promise<number> {
    let got = 0, stop = () => {}
    let picked: () => void = () => {}
    const pick = new Promise<void>((ok) => (picked = ok))
    let n = 0
    const lift = () => { if (got) return; got = Math.max(1, n); stop(); s.ring = 0; s.off = true; A.lift(); picked() }
    const h = hot('pick', () => s.hot('phone'), UI.pick, { on: lift }, { tag: st.day ? 'late' : 'now', at: 'top', first: true })
    root.dataset.ring = '0'
    for (n = 1; n <= 5 && !got; n++) {
      while (document.hidden) await wait(400)
      root.dataset.ring = String(n)
      stop = A.ring(); hear(CAP.ring, 0.3); tell(CAP.ring)
      s.ring = 1; s.rip = Math.max(s.rip, 0.22)
      await Promise.race([wait(2100), pick]); if (got) break
      s.ring = 0
      await Promise.race([wait(1500), pick])
      if (n === 2 && !got) h.tag(true)
    }
    h.rm(); s.ring = 0
    delete root.dataset.ring
    return got
  }
  /** Until it is answered: he tries again, a little later, and is not angry. Answers how many rings it took in all. */
  async function answer(): Promise<number> {
    for (let gone = 0; ; gone += 5) {
      const n = await rings()
      if (n) { line(true); await wait(650); putHook(); return n + gone }
      hear(CAP.wire); void anim(2.4, (k) => (s.breath = Math.sin(k * Math.PI * 3) * (1 - k) * 0.7))
      s.want = [0.6, 0.6, 4]; await wait(1600); s.want = [0.6, 0.6, 0.7]; await wait(2600)
    }
  }
  async function hangUp() {
    await wait(700)
    A.gone(); hear(CAP.hang); line(false); dropHook()
    await wait(700); clearSay()
    s.off = false; A.drop()
    await wait(700)
  }

  // ------------------------------------------------ things to do with the hand
  const RAD = Math.PI
  /** Four bolts, half a turn each. dir 1 tightens, -1 undoes. `each` hears about every one. */
  async function bolts(dir: 1 | -1, each: (n: number) => void, extra?: Promise<unknown>): Promise<boolean> {
    let left = false
    void extra?.then(() => (left = true))
    const order = [2, 3, 0, 1]
    for (let q = 0; q < 4 && !left; q++) {
      const i = order[q], out = RAD / 4 + (i * RAD) / 2, base = out - (dir * RAD) / 2, was = s.turn[i]
      const [cx, cy] = boltAt(s.l, i)
      s.bolt = i; s.wrench = base; s.nearTo = 1; root.dataset.bolt = String(q)
      let acc = 0, last = 0, tooth = 0, moved = 0, at = 0, push = 0, slip = 0, kick = false, ok = () => {}
      const done = new Promise<void>((r) => (ok = r))
      const set = (v: number) => {
        acc = clamp(v, 0, RAD)
        const n = Math.floor(acc / (RAD / 12))
        if (n > tooth) A.ratchet()
        tooth = n
        s.wrench = base + dir * (acc - slip); s.turn[i] = was + dir * acc
      }
      /** The wrong way: the wrench gives a little, hits the thread and jumps back. */
      const wrong = (d2: number) => {
        slip = Math.min(0.24, slip + d2 * 0.6)
        if (slip >= 0.24) {
          kick = true; A.bite(); h.tag(true)
          void anim(0.42, (k) => { slip = 0.24 * (1 - k) * Math.cos(k * 15); if (k >= 1) { slip = 0; kick = false } set(acc) })
        }
        set(acc)
      }
      const ang = (a: number, b: number) => Math.atan2((b - cy) / FLAT, a - cx)
      const h = hot('bolt', () => s.hot('grate'), dir > 0 ? UI.bolt : UI.loose, {
        on(a, b, key) { moved = 0; at = performance.now(); if (!key) last = ang(a, b) },
        to(a, b) {
          if (Math.hypot(a - cx, (b - cy) / FLAT) < 22) { last = ang(a, b); return }
          const n = ang(a, b); let d2 = n - last
          if (d2 > RAD) d2 -= RAD * 2; if (d2 < -RAD) d2 += RAD * 2
          last = n; moved += Math.abs(d2)
          if (kick) return
          if (acc <= 0 && d2 * dir < 0) return wrong(-d2 * dir)
          slip = Math.max(0, slip - Math.max(0, d2 * dir)); set(acc + d2 * dir)
        },
        // a tap is a push on the wrench
        off(key) { if (!key && moved < 0.12 && performance.now() - at < 400) push = Math.min(RAD, acc + RAD / 3); if (slip && !kick) { slip = 0; set(acc) } },
        tick(dt, held, key) {
          if (held && key) set(acc + dt * 2.3)
          else if (push > acc) set(Math.min(push, acc + dt * 6))
          if (acc >= RAD * 0.965) { set(RAD); ok() }
        },
      }, { tag: q ? 'late' : 'now', at: 'bottom', first: true })
      await (extra ? Promise.race([done, extra]) : done)
      h.rm()
      if (left) break
      if (dir > 0) A.bite(); else A.give()
      tell({ en: CAP.bolt.en.replace('{n}', String(q + 1)).replace('firm', dir > 0 ? 'firm' : 'loose'), 'pt-BR': CAP.bolt['pt-BR'].replace('{n}', String(q + 1)).replace('firme', dir > 0 ? 'firme' : 'frouxo') })
      each(q + 1)
      s.nearTo = 0; await wait(260)
    }
    s.nearTo = 0; delete root.dataset.bolt
    await wait(200); s.bolt = 4
    return !left
  }

  /** One stretch of arm, from elbow to elbow. */
  async function stretch(i: number) {
    s.look(`s${i}` as 's1', 1.3); await wait(900)
    s.paper.begin(i); s.pen = true
    let ox = 0, oy = 0, ok = () => {}, snd = 0
    const done = new Promise<void>((r) => (ok = r))
    const moved = (k: number) => { snd += k; if (snd > 0.035) { A.scratch(clamp(k * 12)); snd = 0 } if (s.paper.t > 0.965) { s.paper.finish(); st.own = s.paper.own; ok() } }
    const h = hot('pencil', () => { const [a, b, c, d] = s.rect(s.view); return [a, b - 20, c, d + 40] }, UI.pencil, {
      on(a, b, key) { s.penDown = true; if (!key) { const [p, q] = s.paper.from(a, b), t = s.paper.tip!; ox = t[0] - p; oy = t[1] - q } A.scratch(0.6) },
      to(a, b) { if (!s.paper.seg) return; const [p, q] = s.paper.from(a, b); moved(s.paper.drawTo(p + ox, q + oy)) },
      off() { s.penDown = false },
      tick(dt, held, key) { if (held && key && s.paper.seg) moved(s.paper.go(Math.min(1, s.paper.t + dt * 0.62), Math.sin(s.t * 7) * 5)) },
    }, { tag: i === 1 ? 'now' : 'late', at: 'bottom', first: true })
    await done
    h.rm(); A.mark(); s.penDown = false
    s.paper.notes = i
    await wait(500); s.pen = false
  }
  async function pull() {
    s.look('roll', 1.2); await wait(900)
    let y0 = 0, l0 = 0, snd = 0, ok = () => {}
    const done = new Promise<void>((r) => (ok = r))
    const set = (v: number) => { const n = clamp(v, s.paper.wl, FULL); snd += Math.abs(n - s.paper.len); s.paper.len = n; if (snd > 16) { A.slide(clamp(snd / 60)); snd = 0 } if (n >= FULL - 8) { s.paper.len = FULL; ok() } }
    const h = hot('roll', () => s.hot('roll'), UI.roll, {
      on(_a, b, key) { A.unroll(); if (!key) { y0 = s.paper.from(0, b)[1]; l0 = s.paper.len } },
      to(_a, b) { set(l0 + s.paper.from(0, b)[1] - y0) },
      // one good pull is enough: the roll runs out by its own weight
      off() { const a = s.paper.len; if (a > lerp(s.paper.wl, FULL, 0.35) && a < FULL) void anim(0.45, (k) => set(lerp(a, FULL, ease(k)))) },
      tick(dt, held, key) { if (held && key) set(s.paper.len + dt * 460) },
    }, { tag: 'now', at: 'bottom', first: true })
    await done
    h.rm(); await wait(400)
  }
  async function overlay() {
    const v = s.paper.vel
    Object.assign(v, { on: true, set: false, x: 64, y: 46, glow: 0 })
    let ax = 0, ay = 0, ok = () => {}, snd = 0
    const done = new Promise<void>((r) => (ok = r))
    const near = (r: number) => { if (Math.hypot(v.x, v.y) < r && !v.set) { v.set = true; ok() } }
    const h = hot('vellum', () => s.hot('paper'), UI.vellum, {
      on(a, b) { A.sheet(); ax = v.x - a; ay = v.y - b },
      to(a, b) { if (v.set) return; const nx = clamp(a + ax, -90, 110), ny = clamp(b + ay, -70, 110); snd += Math.hypot(nx - v.x, ny - v.y); v.x = nx; v.y = ny; if (snd > 14) { A.slide(0.3); snd = 0 } near(12) },
      // let go close enough and the sheet settles by itself
      off() { near(56) },
      tick(dt, held, key) { if (held && key && !v.set) { const k = 1 - Math.min(1, dt * 1.9); v.x = v.x * k - Math.sign(v.x) * dt * 6; v.y = v.y * k - Math.sign(v.y) * dt * 6; near(12) } },
    }, { tag: 'now', at: 'bottom', first: true })
    await done
    h.rm()
    const a = v.x, b = v.y
    A.click(); await anim(0.25, (k) => { v.x = a * (1 - k); v.y = b * (1 - k) })
  }
  /** The one decision that is about paper. */
  async function decide(): Promise<'whole' | 'torn'> {
    const p = s.paper
    s.clipFloor = true; p.clip = -1
    let ax = 0, ay = 0, last = 0, ok: (v: 'whole' | 'torn') => void = () => {}, free = false
    const done = new Promise<'whole' | 'torn'>((r) => (ok = r))
    const set = (v: number) => { const n = clamp(v); if (Math.abs(n - last) > 0.03) { if (n > last) A.fibre(n); last = n } p.tear = n; if (n >= 1) ok('torn') }
    const t = hot('tear', () => s.hot('low'), UI.tear, {
      on(a, b) { ax = a; ay = b; free = false; last = p.tear; A.sheet() },
      to(a, b) { if (p.tear < 1) set((Math.hypot(Math.max(0, b - ay), (a - ax) * 0.7) * s.scale) / clamp(s.H * 0.15, 90, 130)) },
      off() { free = true },
      tick(dt, held, key) { if (p.tear >= 1) return; if (held && key) set(p.tear + dt * 0.8); else if (free && p.tear > 0) p.tear = last = Math.max(0, p.tear - dt * 2.2) },
    }, { tag: 'now', at: 'bottom', first: true })
    const c = hot('clip', () => s.hot('clip'), UI.clip, { on: () => ok('whole') }, { tag: 'now', at: 'bottom' })
    const got = await done
    t.rm(); c.rm()
    s.clipFloor = false
    if (got === 'whole') { p.tear = 0; p.clip = 0; await anim(0.5, (k) => (p.clip = k)); A.click(); tell(CAP.held) }
    else { A.ripped(); tell(CAP.torn); await anim(1, (k) => (p.gone = k)) }
    return got
  }
  async function leaf() {
    clearSay(); upstairs(); s.look('cal', 1.2); await wait(700)
    // a finger laid on the screen stops a smooth scroll halfway: by now the leaf must be there
    if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' })
    await new Promise<void>((ok) => { const h = hot('leaf', () => s.hot('cal'), UI.leaf, { on: () => { h.rm(); ok() } }, { tag: 'now', at: 'bottom', first: true }) })
    A.leaf()
    void anim(1.2, (k) => (s.leaf = k))
    await wait(500)
    await anim(1.1, (k) => (s.dusk = ease(k)))
  }
  /** A typed note from upstairs, held until it is put back. */
  async function note(ps: Text[]) {
    A.sheet()
    const d = DAYS[st.day]
    desk.innerHTML = `<div class="ah-form"><header><b>${esc(UI.doc[L])}</b><span>${esc(d.wd[L])}, ${hour(d.h, pt)}</span></header><div id="ah-n">${ps.map((p) => `<p>${esc(p[L])}</p>`).join('')}</div><footer>${esc(UI.dir[L])}</footer><button type="button" class="ah-go" aria-describedby="ah-n">${esc(UI.hang[L])}</button></div>`
    const b = desk.querySelector('button')!
    b.focus({ preventScroll: true })
    await new Promise<void>((ok) => b.addEventListener('click', () => ok(), { once: true }))
    A.sheet(); upstairs(); desk.firstElementChild!.classList.add('is-off')
    await wait(calm ? 0 : 420); desk.innerHTML = ''
  }

  // ------------------------------------------------ when he moves
  async function shakeAll(big = 1) {
    st.quake = true
    s.want = [26 * big, 36 * big, 44]; s.amp[2] = 30
    s.shake = big; s.dust = big; s.rip = 1; s.spilled = true
    A.mix.deep(1); A.dust(1); A.water(); hear(CAP.shake); tell(CAP.shake)
    void anim(2.4, (k) => (s.dusty = Math.max(s.dusty, k * 0.8)))
    await wait(1700); A.dust(0.6); A.water(); s.shake = Math.max(s.shake, 0.6 * big)
    await wait(1100)
    s.want = [3, 5, 8]; A.mix.deep(0.12)
  }
  const calmDown = () => { s.want = [0.6, 0.6, 0.7]; A.mix.deep(0); hear(CAP.settle, -0.3) }

  // ------------------------------------------------ the mornings
  const either = async (a: boolean, y: Key, n: Key) => talk(a ? y : n)
  const mon = [
    async () => {
      s.look('room', 1.8); await wait(700)
      await talk('m1')
      s.look('grate', 1.9); await talk('m2')
      const hush_ = { p: Promise.resolve() }
      await bolts(1, (n) => { if (n === 1) hush_.p = talk('m3') })
      await hush_.p
      await talk('m4')
    },
    async () => {
      s.look('phone', 1.7); await wait(calm ? 200 : 1300); clearSay()
      await talk('m5', 'm6')
      const m7 = say('m7')
      await new Promise<void>((ok) => { const h = hot('pick', () => s.hot('phone'), UI.pick, { on: () => { h.rm(); s.off = true; A.lift(); ok() } }, { tag: 'late', at: 'top', first: true }) })
      hurried = true; hurry?.(); await m7
      line(true); putHook(); hook!.tag(true)
      const got = new Promise<void>((ok) => (heard = ok))
      let tries = 0
      missed = () => { if (++tries === 1) void say('m8b') }
      void say('m8')
      await got
      heard = missed = null
      await wait(700); await talk('m9')
      dropHook(); line(false); s.off = false; A.drop(); await wait(500)
      await talk('m10'); A.steps(); hear(CAP.gone, 0.6)
      await wait(2600); clearSay(); await wait(700)
    },
    async () => {
      if (await answer() > 3) await talk('a0')
      st.ans.a1 = await ask('a1', { secs: 6 }); await either(st.ans.a1, 'a1y', 'a1n')
      await either(await ask('a2'), 'a2y', 'a2n')
      s.want = [0.6, 0.8, 2]; await talk('a3'); s.want = [0.6, 0.6, 0.7]
      await either(await ask('a4'), 'a4y', 'a4n')
      await talk('a5')
      await either(await ask('a6'), 'a6y', 'a6n')
      await hangUp()
    },
  ]
  const tue = [
    () => note(NOTES.tue),
    async () => {
      if (await answer() > 3) await talk('a0')
      await talk('b1', 'b2')
      await either(await ask('b3'), 'b3y', 'b3n')
      const yes = await ask('b4')
      s.look('s1', 1.8); await talk(yes ? 'b4y' : 'b4n')
      await stretch(1)
      s.look('s2', 1.4); await talk('b5'); await stretch(2)
      s.look('roll', 1.4); await talk('b6'); await pull()
      s.look('s3', 1.4); await talk('b7'); await stretch(3)
      s.look('s4', 1.4); await talk('b8'); await stretch(4)
      s.look('s5', 1.4); s.paper.notes = 5; void anim(3, (k) => (s.paper.tail = k)); await talk('b9')
      await wait(300)
      s.look('phone', 1.8); await wait(calm ? 0 : 1500)
      await either(await ask('b10'), 'b10y', 'b10n')
      await talk('b11', 'b12')
      await hangUp()
    },
  ]
  const wed = [
    () => note(NOTES.wed),
    async () => {
      if (await answer() > 3) await talk('a0')
      s.want = [0.6, 1, 2.4]; await talk('c1', 'c2')
      // the hope goes up through the ground before anybody has answered
      s.want = [1.4, 3, 7]; A.mix.deep(0.12); hear(CAP.low, -0.3)
      const rise = (k: number) => void anim(6, (q) => { if (turn) s.want = [6 * q * k + 1, 11 * q * k + 2, 19 * q * k + 5].map((v) => v) })
      rise(1)
      let yes = (st.ans.c3 = await ask('c3', { secs: 6.4 }))
      let cut: Key = 'c3y'
      if (!yes) {
        s.want = [1, 2, 4]; await talk('c3n'); await wait(500)
        rise(0.7)
        yes = await ask('c8', { secs: 5.6 }); cut = 'c8y'
        if (!yes) { calmDown(); await talk('c8n') }
      }
      if (yes) {
        s.want = [8, 14, 24]; await say(cut)
        await shakeAll(1)
        await talk('c4'); s.want = [1, 1.6, 3]
        await either(await ask('c5'), 'c5y', 'c5n')
        calmDown()
        await talk('c6', 'c7')
      }
      await talk('c9')
      await hangUp()
    },
  ]
  const thu = [
    async () => {
      await wait(500)
      A.truck(); hear(CAP.truck, 0.5); tell(CAP.truck)
      await anim(3.6, (k) => (s.trucks = k)); await wait(500)
      s.paper.vel.on = true; Object.assign(s.paper.vel, { x: 64, y: 46, set: false })
      s.look('whole', 2); await wait(calm ? 0 : 1700)
      await overlay()
      tell(CAP.match); await wait(900)
      s.look('cut', 3.4); await wait(calm ? 900 : 3300)
      await anim(1.2, (k) => (s.paper.vel.glow = Math.sin(k * Math.PI)))
      await wait(2300)
      s.look('phone', 2); await wait(calm ? 0 : 1300)
      await note(st.quake ? NOTES.thuQ : NOTES.thu)
    },
    async () => {
      if (await answer() > 3) await talk('a0')
      await either(await ask('e1'), 'e1y', 'e1n')
      await talk('e2', 'e3')
      // everything he has stops moving, and so does the basement
      s.want = [0, 0, 0]; s.stillTo = 1; drip.set(0, 2); await wait(1200)
      const yes = (st.ans.e4 = await ask('e4', { heavy: true, whole: true, tail: 'e5', secs: 13 }))
      if (yes) await wait(1500)
      await either(yes, 'e6y', 'e6n')
      await wait(400); s.stillTo = 0; s.want = [0.6, 0.6, 0.7]; drip.set(0.1, 3)
      await talk('e7')
      await either(await ask('e8'), 'e8y', 'e8n')
      await talk('e9')
      await hangUp()
    },
    async () => {
      s.look('cut', 2.2); await wait(calm ? 0 : 1900)
      st.cut = await decide(); setNote(ROLL, st.cut); keep()
      await wait(900)
    },
  ]
  const fri = [
    async () => {
      await wait(900)
      hear(CAP.low, -0.3); tell(CAP.low)
      A.mix.deep(0.16)
      s.want = [0.6, 0.6, 13]; await wait(2100)
      s.want = [0.6, 11, 9]; await wait(1900)
      s.want = [9, 7, 3]; await wait(1900)
      s.want = [0, 0, 0]; A.mix.deep(0); await wait(2400)
      const n = await rings()
      if (!n) return unanswered()
      line(true); await wait(650); putHook(); puffWho = 'P'
      await either(await ask('f1', { secs: 5.6 }), 'f1y', 'f1n')
      await talk('f2')
      s.want = [0.6, 0.6, 2.4]; s.stillTo = 0.8; drip.set(0, 2); await wait(600)
      const yes = (st.ans.f3 = await ask('f3', { heavy: true, secs: 13 }))
      puffWho = 'D'
      s.stillTo = 0; drip.set(0.1, 3)
      if (yes) return pulled()
      await talk('f4n', 'f5n')
      s.want = [0.6, 0.6, 2.6]
      await hangUp()
      await leaf(); await dawn(5)
      return next(5)
    },
  ]
  async function pulled() {
    await say('f4y')
    s.want = [20, 30, 40]; await wait(700)
    dropHook()
    void shakeAll(1.25)
    await wait(900)
    s.look('fallen', 1.6); void anim(1.15, (k) => (s.fall = k)); await wait(760); A.crash()
    s.dust = 1; await wait(1400); s.want = [30, 40, 44]; s.shake = 0.9; A.mix.deep(0.9); await wait(1500)
    s.want = [0, 0, 0]; A.mix.deep(0); await wait(2200)
    clearSay()
    await talk('f6', 'f7')
    s.want = [0.4, 0.4, 0.5]
    s.motor = true; A.mix.engine(1); hear(CAP.engine, 0.5); tell(CAP.engine)
    await wait(2400); line(false); clearSay()
    finish('pull')
  }
  async function unanswered() {
    st.ans.f3 = undefined
    hear(CAP.wire); tell(CAP.wire)
    // two of them, taking turns
    for (let i = 0; i < 7; i++) {
      const me = i % 2
      s.want = me ? [0.4, 11, 0.6] : [0.4, 0.6, 12]
      s.voc = 0.55; void anim(1, (k) => (s.breath = Math.sin(k * Math.PI) * (me ? 1 : -1)))
      await wait(900 + (i % 3) * 420); s.want = [0.4, 0.6, 0.6]; s.voc = 0; await wait(260)
    }
    s.want = [0.3, 1.2, 1.4]; await wait(900)
    finish('ring')
  }
  const after = [
    async () => {
      s.want = [0.4, 0.5, 2.6]
      await answer()
      await talk('g1', 'g2', 'g3', 'g4')
      await either(await ask('g5'), 'g5y', 'g5n')
      await talk('g6')
      await wait(500); dropHook(); clearSay(); line(false); s.off = false; A.drop(); await wait(800)
      s.look('grate', 2.2); await wait(calm ? 0 : 1800)
      let go = () => {}
      const leave = new Promise<void>((ok) => (go = ok))
      desk.innerHTML = `<button type="button" class="ah-go ah-leave">${esc(UI.leave[L])}</button>`
      desk.querySelector('button')!.addEventListener('click', () => go(), { once: true })
      const loose = await bolts(-1, () => { s.want = [1, 2, 6]; ctx.later(500, () => (s.want = [0.4, 0.5, 2.6])); A.breath('D', 1.4) }, leave)
      desk.innerHTML = ''
      if (loose) {
        A.sigh(); s.want = [3, 5, 9]; s.rip = 0.6; await wait(1300); s.want = [0.3, 0.4, 2]
        await say('g7'); await wait(1500)
      }
      s.look('phone', 2.2); clearSay(); await wait(calm ? 0 : 1500)
      finish('quiet', loose)
    },
  ]
  const WEEK: (() => Promise<unknown>)[][] = [mon, tue, wed, thu, fri, after]

  // ------------------------------------------------ from one morning to the next
  /** The room as it is on that morning. */
  function set(d: number) {
    const p = s.paper
    p.own = (st.own ?? []).map((o) => [...o]); p.seg = 0; p.tip = null; p.notes = Math.min(4, p.own.length); p.tail = 0; p.len = p.wl; p.tear = 0; p.gone = 0; p.clip = -1
    Object.assign(p.vel, { on: false, set: false, x: 0, y: 0, glow: 0 })
    if (d >= 2) p.fill()
    if (d >= 4) { p.vel.on = true; p.vel.set = true; if (st.cut === 'torn') { p.tear = 1; p.gone = 1 } else p.clip = 1 }
    Object.assign(s, { day: d, leaf: 0, fall: 0, off: false, lift: 0, hook: 1, press: false, ring: 0, voc: 0, fill: 0, wordA: 0, dotsA: 0, stillTo: 0, still: 0, shake: 0, dust: 0, spilled: d === 2 ? s.spilled : false, dusty: d === 3 && st.quake ? 0.25 : 0, trucks: d === 4 ? 1 : 0, motor: false, pen: false, clipFloor: false, bolt: 4, near: 0, nearTo: 0, want: [0.6, 0.6, 0.7], turn: d ? [Math.PI, Math.PI, Math.PI, Math.PI] : [0, 0, 0, 0] })
    if (d === 2) s.spilled = false
    A.mix.deep(0); A.mix.engine(0); A.mix.line(false); drip.set(0.1, 1)
    puffWho = 'D'
  }
  async function dawn(d: number) {
    st.day = d
    if (d === 0) st = fresh()
    keep(); set(d); s.look('phone', 0)
    root.dataset.day = String(d)
    tell({ en: `${DAYS[d].wd.en}, ${DAYS[d].h}`, 'pt-BR': `${DAYS[d].wd['pt-BR']}, ${hour(DAYS[d].h, true)}` })
    s.dusk = 1; await wait(500)
    await anim(1.6, (k) => (s.dusk = 1 - ease(k)))
  }
  async function next(d: number, from = 0) {
    for (let b = from; b < WEEK[d].length; b++) {
      beatNow = b; root.dataset.beat = String(b)
      await WEEK[d][b]()
    }
    if (d < 4) { await leaf(); await dawn(d + 1); void next(d + 1) }
  }
  function begin(d: number, beat = 0) {
    run++; anims = []; hands.slice().forEach((h) => h.rm()); hook = null; turn = null; heard = missed = null
    desk.innerHTML = ''; stage.classList.remove('is-title', 'is-end'); title.hidden = true; clearSay()
    playing = true
    upstairs()
    if (d === 0 && !beat) st = fresh()
    st.day = d; keep(); set(d); s.dusk = 0
    if (d === 0 && beat > 0) s.turn = [Math.PI, Math.PI, Math.PI, Math.PI]
    if (d === 3 && beat > 0) { s.trucks = 1; s.paper.vel.on = s.paper.vel.set = true }
    root.dataset.day = String(d)
    s.look('phone', 1.6)
    void next(d, beat)
  }

  // ------------------------------------------------ how it ends
  const mark = (v: boolean | undefined) => {
    const w = v ? (pt ? 'aham' : 'mm-hm') : '...', q = writing(w), W = Math.max(...q.map(([a]) => a || 0))
    let up = true
    const d = q.map(([a, b]) => { if (Number.isNaN(a)) { up = true; return '' } const c = `${up ? 'M' : 'L'}${a.toFixed(0)} ${b.toFixed(0)}`; up = false; return c }).join('')
    return `<svg viewBox="-6 -96 ${(W + 14).toFixed(0)} 112" role="img" aria-label="${esc(v ? UI.word[L] : UI.quiet[L])}"><path d="${d}"/></svg>`
  }
  function finish(end: EndKey, loose = false) {
    playing = false; memo = null
    const had = getNote<string[]>(ENDED, []), id = `${end}.${st.cut ?? 'whole'}${loose ? '.loose' : ''}`
    if (!had.includes(id)) setNote(ENDED, [...had, id])
    // the week is over: whoever comes back starts from Friday or from Monday, as they like
    st.day = 4; keep()
    root.dataset.end = end
    const e = ENDS[end], torn = st.cut === 'torn'
    const asked = (['a1', 'c3', 'e4', 'f3'] as const).filter((k) => st.ans[k] !== undefined)
    A.sheet()
    stage.classList.add('is-end')
    desk.innerHTML = `<div class="ah-form is-last" tabindex="-1"><header><b>${esc(UI.doc[L])}</b><span>${esc(e.at[L])}</span></header>
      ${e.p.map((p) => `<p>${esc(p[L])}</p>`).join('')}
      <p>${esc((torn ? PLAN.torn : PLAN.whole)[L])}</p>${loose ? `<p>${esc(PLAN.loose[L])}</p>` : ''}
      <span class="ah-stamp${torn ? ' is-torn' : ''}">${esc((torn ? PLAN.stampT : PLAN.stampW)[L])}</span>
      <h2>${esc(UI.you[L])}</h2>
      <dl>${asked.map((k) => `<div><dt>${esc(k === 'f3' ? SAY[k].t[L].split(' | ')[1] : plain(SAY[k].t[L]))}</dt><dd>${mark(st.ans[k])}</dd></div>`).join('')}</dl>
      <div class="ah-again"><button type="button" class="ah-go" data-d="4">${esc(UI.back4[L])}</button><button type="button" class="ah-go is-2" data-d="3">${esc(UI.back3[L])}</button><button type="button" class="ah-go is-2" data-d="0">${esc(UI.over[L])}</button></div></div>`
    const f = desk.firstElementChild as HTMLElement
    f.focus({ preventScroll: true })
    ctx.later(calm ? 60 : 900, () => { f.classList.add('is-stamped'); A.stamp() })
    f.addEventListener('click', (q) => {
      const d = (q.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d
      if (!d) return
      delete root.dataset.end
      if (d === '3') st.cut = undefined
      begin(Number(d))
    })
  }

  // ------------------------------------------------ coming in
  const back = memo && performance.now() - memo.at < 4000 ? memo : null
  memo = null
  if (back) begin(back.day, back.beat)
  else {
    set(st.day); s.look('title', 0); stage.classList.add('is-title')
    root.dataset.day = String(st.day)
    title.addEventListener('click', (e) => {
      const d = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d
      if (d) begin(Number(d))
    })
  }
  s.size(); place()
  // the first picture is drawn before the letters arrive
  void document.fonts?.ready.then(() => s.paint())
  ctx.onEnd(() => {
    if (playing) memo = { day: st.day, beat: beatNow, at: performance.now() }
    run++; s.stop(); ro.disconnect(); drip.stop()
    hands.slice().forEach((h) => h.rm())
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('pointerdown', onPoint, true)
    for (const k of ['day', 'beat', 'line', 'ask', 'ring', 'bolt', 'hold', 'said', 'end']) delete root.dataset[k]
  })
}

function body(L: Lang) {
  const st = getNote<Save>(SAVE, fresh()), d = clamp(st.day || 0, 0, 5)
  const go = d ? `<button type="button" class="ah-go" data-d="${d}">${esc(d === 5 ? UI.pick[L] : UI.go[L].replace('{d}', L === 'en' ? DAYS[d].wd.en : DAYS[d].wd['pt-BR'].toLowerCase()))}</button><button type="button" class="ah-go is-2" data-d="0">${esc(UI.over[L])}</button>` : `<button type="button" class="ah-go" data-d="0">${esc(UI.start[L])}</button>`
  return `<section class="ah" aria-label="${esc(UI.scene[L])}">
    <canvas class="ah-cv" aria-hidden="true"></canvas>
    <div class="ah-title"><h1><small>SCP-1193</small>${esc(UI.word[L])}</h1><p>${esc(UI.lead[L])}</p><div class="ah-start">${go}</div><p class="ah-long">${esc(UI.long[L])}</p></div>
    <div class="ah-say" aria-hidden="true"><b></b></div>
    <p class="ah-sr sr-only" role="status" aria-live="polite"></p>
    <div class="ah-hots"></div><div class="ah-desk"></div>
  </section>`
}

export const view = () => {
  setHere(
    x('Answer the yellow telephone and listen. Hold the hook to say mm-hm. Let go and stay quiet, and that is an answer too.', 'Atenda o telefone amarelo e escute. Segure o gancho para dizer aham. Se você soltar e ficar em silêncio, isso também é uma resposta.'),
    x('With a finger or the mouse, press and hold on the telephone. On a keyboard, hold Space. The same hold turns the bolts, draws and pulls the paper; with a finger or the mouse you can also drag. Touch what he is saying to read it all at once.', 'Com o dedo ou o mouse, aperte e segure no telefone. No teclado, segure Espaço. O mesmo gesto gira os parafusos, desenha e puxa o papel; com o dedo ou o mouse também dá para arrastar. Toque na fala dele para ler tudo de uma vez.'),
  )
  return scpPage({
    id: '1193', trial: true, body, mount, scene: A.scene,
    file: {
      about: [
        x('In the basement of a telephone exchange in Arizona there is a human arm down a drain. The hand is ten centimetres below the grate. The arm goes down for at least 71 kilometres, with an elbow about every four.', 'No porão de uma central telefônica do Arizona há um braço humano dentro de um ralo. A mão está a dez centímetros da grade. O braço desce por pelo menos 71 quilômetros, com um cotovelo a cada quatro, mais ou menos.'),
        x('Beside it there is a yellow telephone from 1971 with its dial glued. It rings five times on weekday mornings. Whoever calls is sure of being an ordinary person, and usually takes whoever answers for somebody in charge.', 'Ao lado há um telefone amarelo de 1971, com o disco colado. Ele toca cinco vezes nas manhãs de dia útil. Quem liga tem certeza de ser uma pessoa comum e costuma achar que quem atendeu manda em alguma coisa.'),
        x('What he says about himself fits what is in the pipe: an arm that is stuck, heat he cannot feel, boredom, a cousin who will come to pick him up.', 'O que ele conta de si combina com o que está no cano: um braço preso, um calor que ele não sente, tédio, um primo que vem buscá-lo.'),
      ],
      contain: [
        x('A steel grate covers the pipe. Needles at 2, 7 and 11 kilometres watch for movement, and the telephone must be answered by the third ring.', 'Uma grade de aço cobre o cano. Agulhas a 2, 7 e 11 quilômetros vigiam se algo se mexe, e o telefone tem de ser atendido até o terceiro toque.'),
        x('Everything he says about his size, his shape and where he is gets written down. There is also a plan, on paper, for the day he moves.', 'Tudo o que ele diz sobre tamanho, forma e lugar é anotado. Também existe um plano, no papel, para o dia em que ele se mexer.'),
      ],
    },
    ours: x('Marlene, the bolts, the fault in the mouthpiece, the drawing, the tracing paper, the notes from the director’s office, the trucks, the cousin on the telephone and the shaking after a yes are SCPVerse creations. In the original the interviewers talk with him, and he loses patience. That his cast is the containment, and that he is right about who answers, is our reading: the file shows the likeness and stops there.', 'Marlene, os parafusos, o defeito do bocal, o desenho, o papel vegetal, os bilhetes da direção, os caminhões, o primo ao telefone e o tremor depois de um sim são criação do SCPVerse. No original, os entrevistadores conversam com ele, e ele perde a paciência. Que o gesso dele seja a contenção, e que ele tenha razão sobre quem atende, é a nossa leitura: a ficha mostra a semelhança e para aí.'),
  })
}
