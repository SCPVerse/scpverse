// Achados e perdidos (#/depot): a cardboard box on the counter of a depot, with ten entries of the wiki's Log
// of Anomalous Items inside. The hand goes in, feels, pulls a thing out; the thing is played with, then goes back or
// stays on the shelf, where it goes on doing what it does. No score, no list, no next button.
// Things: pvachados-things1/2/3.ts. The room: pvachados-scene.ts. The glove: pvachados-hand.ts. Words: pvachados-words.ts.
import './pvachados.css'
import type { View } from '../../router'
import { room } from '../../ui/room'
import { esc, newTab } from '../../ui/scp-page'
import { setHere, stuck, type Stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { reducedMotion } from '../../ui/calm'
import { getNote, setNote } from '../../store'
import { setPageScene } from '../../audio/sound'
import type { Env, Thing } from './pvachados-base'
import { Hand, type Pose } from './pvachados-hand'
import { boxAt, boxBack, boxFront, layout, radio, SLOTS, slot, strips, wall, type Box, type Lay } from './pvachados-scene'
import { clamp, ease, mix, rad } from './pvachados-draw'
import { Ball, Can, Globe, Puck } from './pvachados-things1'
import { Feather, Flute, Mirror, Sharpener } from './pvachados-things2'
import { Letter, Notebook } from './pvachados-things3'
import * as S from './pvachados-sound'
import { FOOT, GOSSIP, IDS, LABEL, UI, x, type Id, type Text } from './pvachados-words'

const MAKE: Record<Id, new (e: Env) => Thing> = { globe: Globe, can: Can, mirror: Mirror, sharpener: Sharpener, letter: Letter, notebook: Notebook, flute: Flute, puck: Puck, ball: Ball, feather: Feather }
const SRC = 'https://scp-wiki.wikidot.com/log-of-anomalous-items'
const KEEP = 'achados.shelf'
/** Where the string of the tag is tied. */
const TIE: Record<Id, [number, number]> = { globe: [92, -22], can: [84, -40], mirror: [96, -14], sharpener: [84, -12], letter: [150, -40], notebook: [158, -44], flute: [112, -166], puck: [62, -14], ball: [52, -40], feather: [36, -30] }

/** What is out and what is in, for as long as the site is open: a change of language or a walk elsewhere loses nothing. */
interface World { cur: Thing | null; shelf: (Thing | null)[]; box: Id[]; log: { kind: string; id?: Id; n: number }[]; at: string; since: number | null; new: boolean }
let world: World | null = null
const none = () => {}
const env: Env = { L: 'en', calm: false, t: 0, beat: () => null, hand: () => null, say: none, hush: none, log: none, lore: () => ({ at: x('', ''), lines: [] }), tell: none, reveal: none, beside: none, pan: () => 0 }
const clock = () => { const d = new Date(); return `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}` }

export function view(): View {
  setHere(UI.here, UI.here2)
  return room('pv-achados', UI.h, (main, L, end) => {
    const u = (t: Text) => esc(t[L])
    main.innerHTML = `<h1 class="sr-only">${u(UI.h)}</h1>
      <section class="acd" aria-label="${u(UI.h)}">
        <canvas aria-hidden="true"></canvas>
        <div class="acd-keys">
          <button type="button" class="acd-box"><span></span></button>
          <button type="button" class="acd-obj" hidden><span></span></button>
          <button type="button" class="acd-put" hidden><span></span></button>
          ${Array.from({ length: SLOTS }, (_, i) => `<button type="button" class="acd-slot" data-i="${i}" hidden><span></span></button>`).join('')}
          <button type="button" class="acd-radio" aria-pressed="false"><span>${u(UI.radio)}</span></button>
        </div>
        <button type="button" class="acd-tag" aria-expanded="false" hidden><i aria-hidden="true"></i><b></b><em hidden></em><u>${u(UI.open)}</u></button>
        <div class="acd-card" role="group" aria-labelledby="acd-name" hidden></div>
        <p class="acd-say" hidden></p>
        <p class="sr-only" aria-live="polite"></p>
      </section>
      <section class="acd-foot"><h2>${u(FOOT.h)}</h2><div><p>${u(FOOT.p)}</p><p>${u(FOOT.ours)}</p></div><p class="acd-src"><a href="${SRC}" target="_blank" rel="noopener noreferrer">${u(FOOT.src)}${newTab()}</a> ${u(FOOT.lic)}</p></section>`
    const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
    const stage = $('.acd'), cv = $<HTMLCanvasElement>('.acd > canvas'), g = cv.getContext('2d')!, live = $('.acd > .sr-only'), say = $('.acd-say')
    const bBox = $<HTMLButtonElement>('.acd-box'), bObj = $<HTMLButtonElement>('.acd-obj'), bPut = $<HTMLButtonElement>('.acd-put'), bRad = $<HTMLButtonElement>('.acd-radio'), bTag = $<HTMLButtonElement>('.acd-tag'), card = $('.acd-card')
    const bSlot = [...main.querySelectorAll<HTMLButtonElement>('.acd-slot')]
    const calm = reducedMotion()

    // ---- the world
    if (!world) {
      const kept = getNote<(Id | null)[]>(KEEP, []), ok = Array.isArray(kept) ? kept : []
      const shelf = Array.from({ length: SLOTS }, (_, i) => { const id = ok[i] as Id; return id && MAKE[id] && ok.indexOf(id) === i ? new MAKE[id](env) : null })
      shelf.forEach((t) => t && (t.where = 'shelf'))
      const box = IDS.filter((id) => !shelf.some((t) => t?.id === id))
      // the globe or the can come first to hand; the rest as they fell
      box.sort((a, b) => ((IDS.indexOf(a) * 7 + 3) % 10) - ((IDS.indexOf(b) * 7 + 3) % 10))
      world = { cur: null, shelf, box, log: [], at: clock(), since: null, new: true }
    }
    const w = world
    let l: Lay = layout(100, 100), bg: HTMLCanvasElement | null = null, dpr = 1, aside = w.cur ? 1 : 0
    const ptr = { x: 0, y: 0, in: false, down: false, touch: false, px: 0, py: 0, vx: 0, vy: 0, x0: 0, y0: 0, t0: 0, id: -1 }
    type Mode = 'rest' | 'carry' | 'use' | 'ask' | 'pull' | 'fall' | 'glide' | 'fly' | 'slide'
    let mode: Mode = 'rest', press: null | 'box' | 'shelf' | 'slot' | 'radio' = null, pressSlot = -1
    let off = [0, 0], vy = 0, sink = 0, phase = 0
    let fly: { x0: number; y0: number; s0: number; to: () => [number, number, number]; k: number; dur: number; done: () => void; hand: boolean; up: number } | null = null
    let feel = -1, lump = 0, rest_ = 0, hint: Stuck | null = null, raf = 0, last = 0, hitN = 0, sayT = 0, still = 0
    const hand = new Hand()
    const hero = new Hand()

    const size = (t: Thing) => (t.wide ? (l.tall ? Math.min((l.W - 26) / t.w, (l.H * 0.535) / t.h) : l.S) : l.S)
    const spot = (t: Thing): [number, number] => (t.wide && l.tall ? [l.W / 2, l.H * 0.848] : t.wide ? [l.spot[0], l.H * 0.945] : [l.spot[0], l.spot[1]])
    const onShelf = (t: Thing, i: number): [number, number, number] => { const q = slot(l, i); return [q.x, q.y - 4, Math.min((q.w * 0.94) / t.w, (q.h * 0.97) / t.h, l.S)] }
    const box = (): Box => boxAt(l, aside)
    const pan = (t: Thing) => clamp((t.x / l.W) * 2 - 1, -1, 1) * 0.6
    const loc = (t: Thing, X: number, Y: number): [number, number] => [(X - t.x) / t.s, (Y - t.y) / t.s]
    const save = () => setNote(KEEP, w.shelf.map((t) => t?.id ?? null))

    // ---- what the things may ask
    env.L = L; env.calm = calm
    env.beat = () => (w.since === null ? null : (performance.now() - w.since) / 1000 / S.BEAT)
    env.hand = (t) => { if (t !== w.cur || !ptr.in || mode === 'carry' || mode === 'fly' || mode === 'pull') return null; const [a, b] = loc(t, ptr.x, ptr.y); return { x: a, y: b } }
    env.pan = pan
    env.tell = (s) => { live.textContent = ''; window.setTimeout(() => (live.textContent = s), 30) }
    env.hush = () => { say.hidden = true; sayT = 0 }
    env.say = (s) => { say.textContent = s; say.hidden = false; sayT = s.length * 0.06 + 3.4; cap(x('a man’s voice', 'voz de homem')); env.tell(s) }
    env.reveal = (t) => { hint?.ok(); if (t === w.cur && !bTag.hidden && !bTag.dataset.done) { bTag.dataset.done = '1'; bTag.classList.add('is-ready') } }
    env.log = (kind) => { const e = w.log[w.log.length - 1], old = kind === 'can' || kind === 'letter' ? w.log.find((q) => q.kind === kind) : undefined; if (old) old.n++; else if (e?.kind === kind && !e.id) e.n++; else w.log.push({ kind, n: 1 }); if (w.log.length > 60) w.log.shift() }
    env.lore = () => ({
      at: x(GOSSIP.at.en.replace('{h}', w.at.replace('h', ':')), GOSSIP.at['pt-BR'].replace('{h}', w.at)),
      lines: w.log.map((e) => (GOSSIP[e.kind as keyof typeof GOSSIP]?.[L] ?? '').replace('{o}', e.id ? LABEL[e.id].the[L] : '').replace('{n}', String(e.n))).filter(Boolean),
    })
    env.beside = (t, q, W, H) => {
      const i = w.shelf.indexOf(t), sw = slot(l, 0).w
      if (i < 0) return
      const row = Math.floor(i / l.per)
      for (const [j, o] of w.shelf.entries()) {
        if (!o || o === t || Math.floor(j / l.per) !== row) continue
        const d = (o.x - t.x) / sw
        if (Math.abs(d) > 1.7) continue
        q.save(); q.translate(W / 2 - (d - Math.sign(d)) * W * 0.8, H * 0.93); const k = Math.min((W * 0.8) / o.w, (H * 0.74) / o.h); q.scale(-k, k); o.shadow(q, 0.3); o.draw(q); q.restore()
      }
    }

    // ---- names on the controls, and the tag
    function labels() {
      const t = w.cur, empty = !w.box.length && !t
      bBox.querySelector('span')!.textContent = t ? `${UI.back[L]} ${LABEL[t.id].name[L]}` : empty ? UI.empty[L] : UI.reach[L]
      bBox.disabled = empty
      bObj.hidden = bPut.hidden = !t
      if (t) { const q = LABEL[t.id]; bObj.querySelector('span')!.textContent = `${q.name[L]}. ${q.keys[L]}`; bPut.querySelector('span')!.textContent = `${UI.keep[L]} ${q.name[L]}` }
      bSlot.forEach((b, i) => { const o = w.shelf[i]; b.hidden = !o; if (o) b.querySelector('span')!.textContent = LABEL[o.id].name[L], b.setAttribute('aria-label', `${UI.grab[L]} ${LABEL[o.id].name[L]}`) })
      bRad.setAttribute('aria-pressed', String(w.since !== null))
      place()
    }
    function tag(t: Thing | null) {
      card.hidden = true; bTag.setAttribute('aria-expanded', 'false'); bTag.classList.remove('is-ready'); delete bTag.dataset.done
      bTag.hidden = !t
      stage.classList.toggle('has-wide', !!t?.wide)
      if (!t) return
      const q = LABEL[t.id]
      bTag.querySelector('b')!.textContent = q.warn[L]
      const em = bTag.querySelector('em')!; em.textContent = q.how[L]; em.hidden = true
      card.innerHTML = `<i aria-hidden="true"></i><h2 id="acd-name">${u(q.name)}</h2><p>${u(q.what)}</p><dl><div><dt>${u(UI.from)}</dt><dd>${u(q.from)}</dd></div><div><dt>${u(UI.fate)}</dt><dd>${u(q.fate)}</dd></div><div><dt>${u(UI.by)}</dt><dd><a href="${SRC}" target="_blank" rel="noopener noreferrer">${esc(q.by)}${newTab()}</a></dd></div></dl><button type="button">${u(UI.shut)}</button>`
      hint?.stop()
      hint = stuck(() => { em.hidden = false; bTag.classList.add('is-ready') }, { after: 16, when: () => !!w.cur && mode === 'rest' && !bTag.dataset.done && card.hidden })
    }
    bTag.onclick = () => { bTag.hidden = true; bTag.setAttribute('aria-expanded', 'true'); bTag.dataset.done = '1'; card.hidden = false; S.paper(0.6); card.querySelector('button')!.focus({ preventScroll: true }) }
    card.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) return; shut(); bTag.focus({ preventScroll: true }) })
    const shut = () => { if (card.hidden) return; card.hidden = true; bTag.hidden = !w.cur; bTag.classList.remove('is-ready'); bTag.setAttribute('aria-expanded', 'false'); S.paper(0.4) }
    card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { shut(); bTag.focus({ preventScroll: true }) } })

    // ---- moving things about
    const go = (t: Thing, to: () => [number, number, number], dur: number, done: () => void, withHand = false, up = 120) => { mode = 'fly'; fly = { x0: t.x, y0: t.y, s0: t.s, to, k: 0, dur: calm ? dur * 0.7 : dur, done, hand: withHand, up: up * l.S } }
    function out(i: number, drag: boolean) {
      const id = w.box.splice(clamp(i, 0, w.box.length - 1), 1)[0]
      if (!id) return null
      const t = (w.cur = new MAKE[id](env)), b = box()
      t.where = 'box'; t.s = Math.min((b.w * 0.74) / t.w, size(t)); sink = 1
      t.x = b.x; t.y = b.rim + 40 * l.S
      feel = -1; S.rustle(1, pan(t)); S.feel(id, pan(t))
      w.log.push({ kind: 'take', id, n: 1 }); w.new = false
      if (drag) mode = 'pull'
      else { const [X, Y] = [b.x, b.rim]; t.x = X; t.y = Y + t.h * t.s * 0.3; go(t, () => [...spot(t), size(t)], 0.95, () => rest(t), true, t.h * 0.9) }
      labels(); env.tell(`${UI.got[L]} ${LABEL[id].name[L]}. ${LABEL[id].warn[L]}`)
      return t
    }
    function rest(t: Thing) { mode = 'rest'; t.where = 'counter'; t.rot = 0; S.land(t.id, false, pan(t)); if (t instanceof Puck) { mode = 'slide'; if (!t.vx) t.vx = 34 * (Math.random() > 0.5 ? 1 : -1) } if (bTag.hidden && card.hidden) tag(t); place() }
    function back() {
      const t = w.cur
      if (!t || mode === 'fly') return
      shut(); tag(null); hint?.stop(); env.hush()
      t.up(); t.where = 'hand'
      go(t, () => { const b = box(); return [b.x, b.back + (b.rim - b.back) * 0.55 - 6, Math.min((b.w * 0.74) / t.w, size(t))] }, 0.5, () => {
        t.where = 'box'; sink = 1; const y0 = t.y
        go(t, () => [t.x, y0 + t.h * t.s * 1.06, t.s], 0.36, () => { t.gone(); w.cur = null; w.box.splice(Math.floor(Math.random() * (w.box.length + 1)), 0, t.id); w.log.push({ kind: 'back', id: t.id, n: 1 }); mode = 'rest'; S.rustle(1, pan(t)); S.card(0.5, pan(t)); labels() }, true, 0)
      }, true, 40)
      labels()
    }
    const free = (X: number, Y: number): number => {
      let best = -1, d0 = 1e9
      const pk = w.shelf.findIndex((t) => t instanceof Puck)
      for (let i = 0; i < SLOTS; i++) { if (w.shelf[i]) continue; const q = slot(l, i); let d = Math.hypot(q.x - X, (q.y - Y) * (l.tall ? 2 : 0)); if (pk >= 0 && Math.floor(pk / l.per) === Math.floor(i / l.per) && Math.abs(w.shelf[pk]!.x - q.x) < q.w * 0.8) d += 400; if (d < d0) { d0 = d; best = i } }
      return best
    }
    function put(at = free(w.cur?.x ?? 0, w.cur?.y ?? 0)) {
      const t = w.cur
      if (!t || at < 0 || (mode === 'fly' && fly)) return
      shut(); tag(null); hint?.stop(); env.hush(); t.up()
      w.cur = null; w.shelf[at] = t; t.where = 'hand'
      const v = t instanceof Puck ? t.vx : 0
      flyers.push({ t, x0: t.x, y0: t.y, s0: t.s, k: 0, i: at })
      if (t instanceof Puck) t.vx = (v < 0 ? -1 : 1) * 1
      w.log.push({ kind: 'put', id: t.id, n: 1 }); mode = 'rest'; save(); labels()
    }
    /** On their way to the shelf, with the hand already free. */
    const flyers: { t: Thing; x0: number; y0: number; s0: number; k: number; i: number }[] = []
    function grab(i: number, drag = false) {
      const t = w.shelf[i]
      if (!t || flyers.some((f) => f.t === t) || mode === 'fly') return
      if (w.cur) { w.shelf[i] = null; put(i); w.shelf[i] = w.shelf[i] ?? null } else w.shelf[i] = null
      w.cur = t; t.where = 'hand'; S.feel(t.id, pan(t)); save()
      if (t instanceof Puck) { t.vx = t.vy = 0; t.y = slot(l, i).y - 4 }
      if (drag) { off = [ptr.x - t.x, ptr.y - t.y]; mode = 'carry'; tag(t) } else { tag(null); go(t, () => [...spot(t), size(t)], 0.6, () => rest(t), true, 30) }
      labels()
    }
    function toggle() { w.since = w.since === null ? performance.now() : null; S.knob(0.5); hissOff?.(); hissOff = w.since === null ? null : S.hiss(); if (w.since !== null) { env.log('radio'); cap(x('radio music', 'música no rádio')) } labels() }
    let hissOff: (() => void) | null = w.since === null ? null : S.hiss()

    // ---- the pointer
    const inMouth = (b: Box, X: number, Y: number) => Math.abs(X - b.x) < b.w * 0.5 && Y > b.back - b.w * 0.1 && Y < b.rim + b.w * 0.06
    const inBox = (b: Box, X: number, Y: number) => Math.abs(X - b.x) < b.w * 0.56 && Y > b.back - b.w * 0.16 && Y < b.bot + 10
    const hitCur = (X: number, Y: number) => { const t = w.cur; if (!t || t.where !== 'counter') return false; const [a, b] = loc(t, X, Y); return t instanceof Ball ? t.covers(a, b) : Math.abs(a) < t.w / 2 + 10 && b < 18 && b > -t.h - 14 }
    const hitSlot = (X: number, Y: number) => { for (const [i, t] of w.shelf.entries()) if (t && !flyers.some((f) => f.t === t)) { const q = slot(l, i); if (Math.abs(X - t.x) < Math.max(22, (t.w * t.s) / 2) && Y > q.y - Math.max(44, t.h * t.s + 6) && Y < q.y + 12) return i } return -1 }
    const hitShelf = (Y: number) => Y < l.rows[l.rows.length - 1].y + (l.tall ? 14 : 24)
    const hitRadio = (X: number, Y: number) => { const [a, b, s] = l.radio; return Math.abs(X - a) < 90 * s + 4 && Y > b - 120 * s && Y < b + 14 }
    const feelAt = (b: Box, X: number) => clamp(Math.floor(((X - b.x) / (b.w * 0.9) + 0.5) * w.box.length), 0, w.box.length - 1)
    const pt = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * l.W, ((e.clientY - r.top) / r.height) * l.H] }
    function track(e: PointerEvent) { const [X, Y] = pt(e), n = performance.now(), dt = Math.max(4, n - ptr.t0); ptr.vx = mix(ptr.vx, ((X - ptr.x) / dt) * 1000, 0.5); ptr.vy = mix(ptr.vy, ((Y - ptr.y) / dt) * 1000, 0.5); ptr.t0 = n; ptr.x = X; ptr.y = Y; still = 0 }
    cv.addEventListener('pointerdown', (e) => {
      if (ptr.down || (e.pointerType === 'mouse' && e.button)) return
      e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur?.()
      try { cv.setPointerCapture(e.pointerId) } catch { /* already gone */ }
      ptr.id = e.pointerId; ptr.touch = e.pointerType !== 'mouse'
      const [X, Y] = pt(e); ptr.x = ptr.px = ptr.x0 = X; ptr.y = ptr.py = ptr.y0 = Y; ptr.vx = ptr.vy = 0; ptr.t0 = performance.now(); ptr.down = ptr.in = true; still = 0
      const t = w.cur, b = box()
      press = null
      if (!card.hidden) shut()
      if (t && mode === 'glide') { mode = 'carry'; off = [X - t.x, Y - t.y]; t.where = 'hand'; return }
      if (t && (mode === 'rest' || mode === 'slide') && hitCur(X, Y)) {
        const [a, c] = loc(t, X, Y), z = t.zone(a, c)
        if (z === 'use') { mode = 'use'; t.down(a, c) } else if (z === 'ask') { mode = 'ask'; phase = 0 } else lift(t, X, Y)
        return
      }
      const i = hitSlot(X, Y)
      if (i >= 0) { press = 'slot'; pressSlot = i; return }
      if (hitRadio(X, Y)) { press = 'radio'; return }
      if (inBox(b, X, Y)) { press = 'box'; if (!t && inMouth(b, X, Y)) { S.rustle(0.7); lump = 1 } return }
      if (t && hitShelf(Y)) press = 'shelf'
    })
    function lift(t: Thing, X: number, Y: number) { mode = 'carry'; t.where = 'hand'; if (t instanceof Ball) { const [a, c] = loc(t, X, Y); t.lift(a, c) } if (t instanceof Puck) t.vx = t.vy = 0; off = [X - t.x, Y - t.y]; S.feel(t.id, pan(t)); env.hush() }
    cv.addEventListener('pointermove', (e) => {
      if (ptr.down && e.pointerId !== ptr.id) return
      ptr.touch = e.pointerType !== 'mouse'
      track(e); if (!ptr.touch) ptr.in = true
      const t = w.cur, X = ptr.x, Y = ptr.y, far = Math.hypot(X - ptr.x0, Y - ptr.y0)
      if (!ptr.down) return
      if (press === 'slot' && far > 12) { press = null; if (!t || !(w.shelf[pressSlot] instanceof Puck)) { grab(pressSlot, true); return } }
      if (press === 'box' && !t && w.box.length && (Y < box().back - 6 || ptr.y0 - Y > 26 * l.S + 10)) { const b = box(); press = null; out(feelAt(b, X), true); return }
      if (!t) return
      if (mode === 'ask' && far > 9) { const d = t.decide(X - ptr.x0, Y - ptr.y0); if (d === 'use') { mode = 'use'; t.down(...loc(t, ptr.x0, ptr.y0)) } else lift(t, ptr.x0, ptr.y0) }
      if (mode === 'use') t.move(...loc(t, X, Y))
    })
    const drop = (e: PointerEvent) => {
      if (!ptr.down || e.pointerId !== ptr.id) return
      ptr.down = false
      if (ptr.touch) ptr.in = false
      const t = w.cur, X = ptr.x, Y = ptr.y, tap = Math.hypot(X - ptr.x0, Y - ptr.y0) < 14, p = press
      press = null
      if (e.type === 'pointercancel') { if (t && mode === 'use') { t.up(); mode = 'rest' } else if (t && mode === 'carry') let_(t, 0, 0); else if (t && mode === 'pull') out2(t); return }
      if (p === 'radio' && tap) return toggle()
      // with a thing in hand, a tap that finds the puck on its way past still means the shelf
      if (p === 'slot') return t && w.shelf[pressSlot] instanceof Puck ? put(free(X, Y)) : grab(pressSlot)
      if (p === 'shelf' && tap) return put(free(X, Y))
      if (p === 'box') { if (t) back(); else if (w.box.length && inBox(box(), X, Y)) out(feelAt(box(), X), false); return }
      if (!t) return
      if (mode === 'use') { t.up(); mode = 'rest'; return }
      if (mode === 'ask') { mode = 'rest'; return }
      if (mode === 'pull') return out2(t)
      if (mode === 'carry') {
        const n = performance.now() - ptr.t0 > 90
        let_(t, n ? 0 : ptr.vx, n ? 0 : ptr.vy)
      }
    }
    cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop)
    cv.addEventListener('pointerleave', () => { if (!ptr.down) ptr.in = false })
    const out2 = (t: Thing) => go(t, () => [...spot(t), size(t)], 0.7, () => rest(t), true, 60)
    /** Let go of it: over the box, over the shelf, or anywhere above the counter. */
    function let_(t: Thing, vx: number, v: number) {
      const b = box(), hx = ptr.x, hy = ptr.y
      if (inBox(b, hx, hy) || (inMouth(b, t.x, t.y) && Math.abs(t.x - b.x) < b.w * 0.4)) return back()
      if (hy < l.rows[l.rows.length - 1].y + (l.tall ? 18 : 40) || t.y < l.rows[l.rows.length - 1].y + 20) { const i = free(t.x, t.y); if (i >= 0) return put(i) }
      if (t instanceof Puck) { t.where = 'counter'; if (t.y < l.top + 24 * l.S) { mode = 'fall'; vy = 0 } else mode = 'slide'; t.vx = clamp(vx, -1700, 1700); t.vy = clamp(v, -900, 900) * 0.6; if (Math.abs(t.vx) + Math.abs(t.vy) < 26) t.vx = 34; else { S.shove(pan(t)); t.moved() } return }
      if (t instanceof Feather) { t.dropped((spot(t)[1] - t.y) / t.s); mode = 'glide'; phase = t.x > l.spot[0] ? Math.PI : 0; t.where = 'counter'; return }
      t.where = 'counter'; mode = 'fall'; vy = 0
    }

    // ---- the keyboard
    const viaKey = (f: () => void) => (e: MouseEvent) => { if (e.detail === 0 || !(e as PointerEvent).pointerType) f(); else f() }
    bBox.onclick = viaKey(() => { if (mode === 'fly') return; if (w.cur) { back(); return } if (!w.box.length) return; out(Math.floor(Math.random() * w.box.length), false); bObj.focus({ preventScroll: true }) })
    bPut.onclick = () => { if (mode === 'fly') return; put(); if (bBox.disabled) { env.tell(UI.empty[L]); bSlot.find((b) => !b.hidden)?.focus({ preventScroll: true }) } else bBox.focus({ preventScroll: true }) }
    bRad.onclick = toggle
    bSlot.forEach((b, i) => (b.onclick = () => { if (mode === 'fly') return; grab(i); bObj.focus({ preventScroll: true }) }))
    bObj.addEventListener('keydown', (e) => { const t = w.cur; if (!t || mode === 'fly' || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return; if (t.key(e.key, true)) { e.preventDefault(); if (t instanceof Puck) mode = 'slide'; if (t instanceof Feather && t.toss && mode === 'rest') { t.toss = false; go(t, () => [spot(t)[0] - 90 * l.S, l.rows[l.rows.length - 1].y + t.h * t.s + 50, size(t)], 0.55, () => { t.dropped(400); mode = 'glide'; phase = 0; t.where = 'counter' }, true, 0) } } })
    bObj.addEventListener('keyup', (e) => { const t = w.cur; if (t && t.key(e.key, false)) e.preventDefault() })
    bObj.addEventListener('blur', () => w.cur?.key(' ', false))

    // ---- where the invisible buttons are
    function at(b: HTMLElement, X: number, Y: number, W: number, H: number) { b.style.cssText = `transform:translate(${X.toFixed(1)}px,${Y.toFixed(1)}px);width:${Math.max(44, W).toFixed(1)}px;height:${Math.max(44, H).toFixed(1)}px` }
    function place() {
      const b = boxAt(l, w.cur ? 1 : 0), t = w.cur
      at(bBox, Math.max(6, b.x - b.w * 0.5), b.back - 8, b.w, Math.min(l.H - 8, b.bot) - b.back + 4)
      if (t) { const [X, Y] = t.where === 'counter' ? [t.x, t.y] : spot(t), s = size(t), W = Math.min(t.w * s, l.W - 16), [ox, high] = t.spotSeen(); at(bObj, clamp(X + ox * s - W / 2, 8, l.W - W - 8), Math.max(6, Y - high * s), W, high * s) }
      const r = l.rows[l.rows.length - 1]; at(bPut, r.x0 + 4, r.y - 26, r.x1 - r.x0 - 8, 44)
      bSlot.forEach((q, i) => { const o = w.shelf[i]; if (o) { const p = slot(l, i), W = Math.min(p.w - 4, Math.max(44, o.w * onShelf(o, i)[2])); at(q, p.x - W / 2, p.y - p.h, W, p.h + 6) } })
      const [rx, ry, rs] = l.radio; at(bRad, rx - 88 * rs, ry - 110 * rs, 176 * rs, 122 * rs)
    }
    function fit() {
      const r = stage.getBoundingClientRect()
      if (r.width < 10) return
      l = layout(r.width, r.height); dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(l.W * dpr); cv.height = Math.round(l.H * dpr)
      bg = wall(l, L, dpr)
      stage.classList.toggle('is-tall', l.tall)
      w.shelf.forEach((t, i) => { if (t && !flyers.some((f) => f.t === t)) { const [X, Y, s] = onShelf(t, i); if (!(t instanceof Puck) || !t.x || t.x > l.W) t.x = X; t.y = Y; t.s = s } })
      if (w.cur && mode !== 'fly' && mode !== 'carry') { const t = w.cur, [X, Y] = spot(t); t.s = size(t); t.x = X; t.y = Y; t.where = 'counter' }
      place()
    }

    // ---- time
    /** Where along the counter a thing may stand: clear of the box and of its tag. */
    function settle(t: Thing, X: number) { const h = (t.w * t.s) / 2, b = box(), lo = l.tall ? h + 6 : b.x + b.w * 0.66 + h, hi = (l.tall ? l.W - 6 : l.W * 0.775) - h; return (t.wide && l.tall) || hi <= lo ? X : clamp(t.x, lo, hi) }
    function slideShelf(t: Puck, i: number, dt: number) {
      const row = Math.floor(i / l.per), r = l.rows[row], hw = (t.w * t.s) / 2 + 2
      let lo = r.x0 + hw, hi = r.x1 - hw, a: Thing | null = null, b: Thing | null = null
      for (const [j, o] of w.shelf.entries()) { if (!o || o === t || Math.floor(j / l.per) !== row || flyers.some((f) => f.t === o)) continue; const ow = Math.min(o.w * o.s, slot(l, j).w) * 0.46, ox = o.x; if (ox < t.x && ox + ow + hw > lo) { lo = ox + ow + hw; a = o } if (ox >= t.x && ox - ow - hw < hi) { hi = ox - ow - hw; b = o } }
      const V = (calm ? 46 : 105) * (l.tall ? 0.6 : 1)
      t.vx = t.vx < 0 ? -V : V
      if (hi - lo < 4) { t.x = mix(t.x, (lo + hi) / 2, 0.2); return }
      t.x += t.vx * dt
      const hit = t.x < lo ? -1 : t.x > hi ? 1 : 0
      if (!hit) return
      t.x = hit < 0 ? lo : hi; t.vx = -hit * V
      const o = hit < 0 ? a : b, hard = !!o && hitN++ % 3 === 0
      S.knock(hard ? 0.5 : 0.2, pan(t)); o?.bump(hard ? 0.8 : 0.3, -hit)
      // it changes slot as it goes, so there is always a place under it
      const near = w.shelf.map((q, j) => (!q || q === t) && Math.floor(j / l.per) === row ? j : -1).filter((j) => j >= 0).sort((p, q) => Math.abs(slot(l, p).x - t.x) - Math.abs(slot(l, q).x - t.x))[0]
      if (near !== undefined && near !== i) { w.shelf[i] = null; w.shelf[near] = t; labels(); save() }
    }
    function slideCounter(t: Puck, dt: number) {
      const b = box(), s0 = size(t), d = clamp((t.y - l.top) / (l.H - l.top))
      t.s = s0 * mix(0.78, 1.06, d)
      const hw = (t.w / 2) * t.s, x0 = l.tall ? 6 + hw : b.x + b.w * 0.63 + hw, x1 = (l.tall ? l.W - 6 : l.W * 0.782) - hw, y0 = l.top + 46 * t.s + (l.tall ? 24 : 34) * l.S, y1 = l.tall ? b.back - b.w * 0.2 - 22 * t.s : l.H - 26 * t.s
      t.x += t.vx * dt; t.y += t.vy * dt
      const v = Math.hypot(t.vx, t.vy)
      const hit = (k: 'x' | 'y', lo: number, hi: number) => { const q = t[k]; if (q >= lo && q <= hi) return; t[k] = clamp(q, lo, hi); const vk = k === 'x' ? 'vx' : 'vy'; const was = t[vk]; t[vk] = (q < lo ? 1 : -1) * Math.abs(was); if (v > 40 && Math.abs(was) > 14) { const box_ = k === 'x' && q < lo && !l.tall; if (box_) S.card(clamp(v / 1100, 0.15, 1), pan(t)); else S.knock(clamp(v / 1000, 0.12, 1), pan(t)) } }
      hit('x', x0, x1); hit('y', y0, Math.max(y0, y1))
    }
    function step(dt: number) {
      env.t += dt; still += dt
      const t = w.cur
      aside = mix(aside, t && !(t.where === 'box' && mode === 'pull') ? 1 : 0, 1 - Math.exp(-dt * 7)); if (aside < 0.002) aside = 0; if (aside > 0.998) aside = 1
      lump = Math.max(0, lump - dt * 3)
      // a hand that stops for a while steps back, so the thing can be seen
      rest_ = clamp(rest_ + (still > 1.3 && !ptr.down && t && !(t instanceof Mirror) && mode === 'rest' && hitCur(ptr.x, ptr.y) ? dt * 1.8 : -dt * 7))
      // feeling about in the box
      const b = box()
      if (!t && ptr.in && w.box.length && aside < 0.4 && inMouth(b, ptr.x, ptr.y)) { const i = feelAt(b, ptr.x); if (i !== feel) { if (feel >= 0 || ptr.down) { S.feel(w.box[i], clamp((ptr.x / l.W) * 2 - 1, -1, 1) * 0.5); lump = 1 } S.rustle(0.5); feel = i } } else if (feel >= 0 && !t) feel = -1
      // nobody touches anything: something in there shifts by itself
      if (!t && !ptr.in && still > 6 && w.box.length) { still = 0; lump = 1; S.rustle(0.6) }
      if (t) {
        if (t instanceof Ball) { const lo = l.tall ? 8 : b.x + b.w * 0.64; t.room = t.where === 'counter' ? [Math.min(0, (lo - t.x) / t.s + 90), Math.max(0, ((l.tall ? l.W - 8 : l.W * 0.775) - t.x) / t.s - 90)] : [-9999, 9999]; t.max = t.room[1] - t.room[0] > 370 ? 3 : 2 }
        if (mode === 'ask' && t.holds && (phase += dt) > 0.15) { mode = 'use'; t.down(...loc(t, ptr.x, ptr.y)) }
        if (mode === 'use' && t instanceof Can && t.where !== 'counter') mode = 'rest'
        if (mode === 'carry' || mode === 'pull') {
          const ox = t.x, oy = t.y
          if (mode === 'pull') {
            const s1 = size(t), lifted = clamp((b.rim - t.y) / (90 * l.S) + 0.2), s = mix(t.s, mix(Math.min((b.w * 0.74) / t.w, s1), s1, lifted), 1 - Math.exp(-dt * 9)); t.s = s
            const tx = ptr.x - t.grip[0] * s, ty = ptr.y - t.grip[1] * s, k = 1 - Math.exp(-dt * 26); t.x = mix(t.x, tx, k); t.y = mix(t.y, ty, k)
            if (t.y < b.rim - b.w * 0.09) { t.where = 'hand'; mode = 'carry'; off = [t.grip[0] * s, t.grip[1] * s]; S.rustle(0.8, pan(t)); if (bTag.hidden) tag(t) }
          } else { const s = mix(t.s, size(t), 1 - Math.exp(-dt * 9)), r = s / t.s; off = [off[0] * r, off[1] * r]; t.s = s; t.x = ptr.x - off[0]; t.y = Math.min(ptr.y - off[1], l.H + 40) }
          t.carried((t.x - ox) / t.s, (t.y - oy) / t.s, dt)
          t.rot = mix(t.rot, clamp(((t.x - ox) / dt) * 0.00022, -0.16, 0.16), 1 - Math.exp(-dt * 12))
        } else if (mode === 'fall') {
          const [X, Y] = spot(t), gy = t instanceof Puck ? Math.max(l.top + 60 * l.S, Math.min(t.y, Y)) : t.flat ? Y : clamp(t.y, Y - 90 * l.S, Y)
          vy += 5200 * l.S * dt; t.y = Math.min(gy, t.y + vy * dt)
          const park = settle(t, X)
          t.x = mix(t.x, park, 1 - Math.exp(-dt * 14)); t.s = mix(t.s, size(t), 1 - Math.exp(-dt * 12)); t.rot *= 1 - Math.min(1, dt * 14)
          if (t.y >= gy) { if (vy > 900 * l.S) t.bump(0.4, 0); if (t instanceof Puck) { mode = 'slide'; S.land('puck', false, pan(t)) } else rest(t); vy = 0 }
        } else if (mode === 'glide') {
          const [, Y] = spot(t); phase += dt * (calm ? 1.4 : 2.1)
          t.x = clamp(t.x + Math.cos(phase) * 210 * l.S * dt, l.tall ? 60 : b.x + b.w * 0.8, l.W - 70 * l.S); t.y += (46 + Math.abs(Math.cos(phase)) * 74) * l.S * dt * (calm ? 0.9 : 1.25); t.rot = Math.sin(phase) * 0.42; t.s = mix(t.s, size(t), 1 - Math.exp(-dt * 9))
          if (t.y >= Y) { t.y = Y; mode = 'rest'; t.rot = 0; S.land('feather', false, pan(t)); place() }
        } else if (mode === 'slide' && t instanceof Puck) slideCounter(t, dt)
        else if (mode === 'rest' || mode === 'use' || mode === 'ask') { t.s = mix(t.s, size(t), 1 - Math.exp(-dt * 9)); if (mode === 'rest') { const q = settle(t, spot(t)[0]); if (Math.abs(q - t.x) > 0.5) { t.x = mix(t.x, q, 1 - Math.exp(-dt * 9)); if (Math.abs(q - t.x) <= 0.5) place() } } }
        if (fly && mode === 'fly') {
          const f = fly; f.k = Math.min(1, f.k + dt / f.dur)
          const [X, Y, s] = f.to(), k = ease(f.k), side = t.where === 'box' && sink ? ease((f.k - 0.3) / 0.7) : k
          const ox = t.x, oy = t.y
          t.x = mix(f.x0, X, side); t.y = mix(f.y0, Y, k) - Math.sin(k * Math.PI) * f.up; t.s = mix(f.s0, s, k); t.rot = mix(t.rot, clamp((X - f.x0) * 0.0002, -0.1, 0.1) * Math.sin(k * Math.PI), 0.3)
          if (t.where === 'box' && f.up > 0 && t.y < b.rim - b.w * 0.07) { t.where = 'hand'; if (bTag.hidden) tag(t) }
          if (t.where === 'hand') t.carried(((t.x - ox) / t.s) * 0.12, 0, dt), void oy
          if (f.k >= 1) { fly = null; f.done() }
        }
        t.tick(dt)
        if (document.activeElement === bObj) place()
      }
      for (const f of [...flyers]) {
        f.k = Math.min(1, f.k + dt / 0.42); const [X, Y, s] = onShelf(f.t, f.i), k = ease(f.k)
        f.t.x = mix(f.x0, X, k); f.t.y = mix(f.y0, Y, k) - Math.sin(k * Math.PI) * 26 * l.S; f.t.s = mix(f.s0, s, k); f.t.rot *= 0.8
        if (f.k >= 1) { flyers.splice(flyers.indexOf(f), 1); f.t.where = 'shelf'; f.t.rot = 0; S.land(f.t.id, true, pan(f.t)); for (const d of [-1, 1]) { const j = f.i + d; if (j >= 0 && j < SLOTS && Math.floor(j / l.per) === Math.floor(f.i / l.per)) w.shelf[j]?.bump(0.3, 0) } place() }
      }
      for (const [i, o] of w.shelf.entries()) if (o) { o.tick(dt); if (o instanceof Puck && !flyers.some((f) => f.t === o)) slideShelf(o, i, dt) }
      const bt = env.beat()
      if (bt !== null) { const n = Math.floor(bt); if (n !== beatN) { beatN = n; S.radioBeat(n, 0.5) } } else beatN = -1
      if (sayT > 0) { sayT -= dt; if (sayT <= 0) say.hidden = true; else if (t) { const q = say.offsetWidth / 2 + 10; say.style.transform = `translate(${clamp(t.x, q, l.W - q).toFixed(1)}px,${Math.max(8, t.y - t.h * t.s - 12).toFixed(1)}px)` } }
    }
    let beatN = -1, cost = 0

    // ---- the picture
    function one(t: Thing, a = 0.42) {
      const air = t.where === 'hand' || mode === 'glide' && t === w.cur || (mode === 'fall' && t === w.cur)
      if (air) { const gy = Math.max(spot(t)[1], t.y), h = clamp((gy - t.y) / (l.H * 0.5)); if (t.x > 0 && t.where !== 'shelf') { g.save(); g.translate(t.x + h * 50 * l.S, gy); g.scale(t.s * (1 + h * 0.3), t.s); g.globalAlpha = 1 - h * 0.7; if (t.flat) { g.scale(1, 0.12) } t.shadow(g, 0.34); g.restore() } }
      g.save(); g.translate(t.x, t.y); g.scale(t.s, t.s)
      if (!air) t.shadow(g, a)
      if (t.rot) { const [px, py] = t.where === 'hand' ? t.grip : [0, -t.h / 2]; g.translate(px, py); g.rotate(t.rot); g.translate(-px, -py) }
      t.draw(g); g.restore()
    }
    const string = (t: Thing) => {
      const el = bTag.hidden ? (card.hidden ? null : card) : bTag
      if (!el || t.where === 'box') return
      const hole = el.querySelector('i')!, r = hole.getBoundingClientRect(), c = cv.getBoundingClientRect(), X = ((r.left + r.width / 2 - c.left) / c.width) * l.W, Y = ((r.top + r.height / 2 - c.top) / c.height) * l.H
      const ax = TIE[t.id][0] + (t instanceof Ball ? t.knot : t.spotSeen()[0]), ay = TIE[t.id][1], [px, py] = t.where === 'hand' ? t.grip : [0, -t.h / 2], c0 = Math.cos(t.rot), s0 = Math.sin(t.rot), x0 = t.x + (px + (ax - px) * c0 - (ay - py) * s0) * t.s, y0 = t.y + (py + (ax - px) * s0 + (ay - py) * c0) * t.s, sag = Math.max(10, 90 * l.S - Math.hypot(X - x0, Y - y0) * 0.12)
      for (const [c1, w1, dy] of [['rgba(30,20,16,.28)', 3.4, 5], ['#8f1d1f', 3.2, 0], ['#d8514a', 1.4, -0.6]] as const) { g.beginPath(); g.moveTo(x0, y0 + dy); g.quadraticCurveTo((x0 + X) / 2, Math.max(y0, Y) + sag + dy, X, Y + dy); g.strokeStyle = c1; g.lineWidth = w1; g.stroke() }
      g.beginPath(); g.arc(x0, y0, 3.4, 0, 7); g.fillStyle = '#8f1d1f'; g.fill()
    }
    function paint() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (bg) g.drawImage(bg, 0, 0, l.W, l.H)
      const t = w.cur, b = box()
      // light that comes out of the globe
      for (const o of [t, ...w.shelf]) { const q = o?.light(); if (!o || !q || q.k < 0.01 || o.where === 'box') continue; const X = o.x, Y = o.y + q.y * o.s, R = (o === t ? 620 : 330) * l.S; g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = q.k * 0.5; g.fillStyle = rad(g, X, Y, 6, R, [[0, q.c], [0.4, q.c.replace(',1)', ',.35)')], [1, q.c.replace(',1)', ',0)')]]); g.fillRect(X - R, Y - R, R * 2, R * 2); g.restore() }
      radio(g, l, env.beat(), calm, env.t)
      for (const o of w.shelf) if (o && !flyers.some((f) => f.t === o)) one(o, 0.34)
      // the box and what is halfway out of it
      const inside = t && t.where === 'box' ? t : null
      const holding = !!t && (mode === 'carry' || mode === 'pull' || (mode === 'fly' && fly?.hand))
      const hs = l.hand, dig = !t && ptr.in && aside < 0.5 && inMouth(b, ptr.x, ptr.y)
      const hy = dig ? clamp(ptr.y, b.back + b.w * 0.03, b.rim - b.w * 0.02) : 0
      const cutY = mix(b.back, b.rim, 0.62)
      const split = inside ? 0.55 : dig ? clamp((hy - b.back) / (b.rim - b.back) - 0.18, 0.1, 0.86) : 1.1
      const fx = dig ? ptr.x : lump > 0 && w.box.length ? b.x + Math.sin(env.t) * b.w * 0.2 : 0
      boxBack(g, b)
      strips(g, b, 0, split, inside ? inside.x : fx, dig ? hy : cutY, inside || dig ? 1 : 0, env.t, lump)
      boxFront(g, b, L, l.tall)
      if (inside) {
        const [gx, gy] = [inside.x + inside.grip[0] * inside.s, inside.y + inside.grip[1] * inside.s]
        g.save(); g.beginPath(); g.rect(0, 0, l.W, cutY); g.clip(); if (holding) Hand.back(g, gx, gy, hs); g.translate(inside.x, inside.y); g.scale(inside.s, inside.s); inside.draw(g); g.restore()
        if (holding) Hand.front(g, gx, Math.min(gy, b.rim + 30), hs, l.W, l.H)
        strips(g, b, split, 1.1, inside.x, cutY, 1, env.t, lump)
      }
      if (dig) { hand.pose('dig'); hand.draw(g, ptr.x, hy, hs, l.W, l.H); strips(g, b, split, 1.1, ptr.x, hy, 1, env.t, lump) }
      if (t && !inside) {
        if (holding) { const [X, Y] = grip(t); shadowed(() => Hand.back(g, X, Y, hs)) }
        one(t); string(t)
        if (holding) { const [X, Y] = grip(t); Hand.front(g, X, Y, hs, l.W, l.H) }
      }
      for (const f of flyers) one(f.t)
      // the free hand
      const mk = t instanceof Mirror && t.where === 'counter' ? t.keyHand() : null
      if (mk && t) { hero.pose('open'); hero.draw(g, t.x + mk[0] * t.s, t.y + mk[1] * t.s, hs, l.W, l.H) }
      if (ptr.in && !holding && !dig) {
        let X = ptr.x, Y = ptr.y + ease(rest_) * (l.H + 40 - ptr.y) * 0.72, p: Pose = 'open'
        if (t && t.where === 'counter') {
          const [a, c] = loc(t, X, Y), k = t instanceof Sharpener ? t.at() : null
          if (k) { X = t.x + k[0] * t.s; Y = t.y + k[1] * t.s; p = 'pinch' } else if (hitCur(X, Y) || mode === 'use') p = mode === 'use' && t instanceof Letter ? 'pinch' : t.pose(a, c)
          if (t instanceof Notebook && (mode === 'use' || t.pen(a, c))) { g.save(); g.translate(X, Y); g.scale(hs * 1.1, hs * 1.1); Notebook.ballpoint(g); g.restore(); X += 13 * hs; Y -= 34 * hs; p = 'pinch' }
        } else if (hitRadio(X, Y)) p = 'point'
        hand.pose(p); hand.draw(g, X, Y, hs, l.W, l.H)
      }
      bSlot.forEach((q, i) => q.classList.toggle('is-over', ptr.in && !ptr.down && hitSlot(ptr.x, ptr.y) === i))
    }
    const shadowed = (f: () => void) => f()
    const grip = (t: Thing): [number, number] => [t.x + t.grip[0] * t.s, t.y + t.grip[1] * t.s]
    function frame(now: number) {
      raf = requestAnimationFrame(frame)
      let dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now
      if (stage.getBoundingClientRect().bottom < 0) return
      hand.tick(dt); hero.tick(dt)
      const t0 = performance.now()
      while (dt > 0) { const d = Math.min(0.034, dt); step(d); dt -= d }
      paint()
      cost = mix(cost, performance.now() - t0, 0.05)
    }

    const ro = new ResizeObserver(fit)
    ro.observe(stage); fit()
    void Promise.all([document.fonts.load('800 80px "Big Shoulders Stencil"'), document.fonts.load('700 16px "Sofia Sans"')]).then(() => { if (stage.isConnected) bg = wall(l, L, dpr) })
    if (w.cur) { w.cur.where = 'counter'; tag(w.cur) }
    labels()
    setPageScene('achados', S.DEPOT)
    raf = requestAnimationFrame(frame)
    if (import.meta.env.DEV) (stage as HTMLElement & { __acd?: unknown }).__acd = { w, ptr, cost: () => cost, mode: () => mode, lay: () => l, box, order: (id: Id) => { const i = w.box.indexOf(id); if (i >= 0) { w.box.splice(i, 1); w.box.splice(Math.floor(w.box.length / 2), 0, id) } } }
    end(() => {
      cancelAnimationFrame(raf); ro.disconnect(); hint?.stop(); hissOff?.(); w.cur?.gone(); w.cur?.up()
      // whatever was on its way has arrived
      for (const f of flyers) f.t.where = 'shelf'
      if (w.cur?.where === 'box') { w.box.push(w.cur.id); w.cur = null }
    })
  })
}
