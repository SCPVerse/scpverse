// SCP-033: a whole number that mathematics had missed. It keeps still only on handmade paper where nothing matches, so the
// visitor tears a sheet until no corner is square and no two sides run together or measure the same. Then the signs are
// copied onto it and they become the test: they run to whatever still matches. In the end it is the page, a straight thing
// on a computer, that has no room for the number, and it borrows the crooked shape the visitor's hand made.
// The value is never shown, nor a guess, nor the two numbers it sits between. There is not one figure in the room.
import './scp033.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck, type Stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { best, record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Line } from '../../audio/samples'
import { GONE, Time } from '../scene-time'
import { ease, mix } from '../tapes/kit'
import { across, area, box, dist, faults, from, inside, lineBy, longest, middle, nearSide, pull, rnd, shake, sideLen, sideMid, tear, type Edge, type Fault, type Pt, type Sheet } from './scp033-sheet'
import { back, chalk, clock, coal, fire, frameOf, glass, her, homes, keepIn, KINDS, margin, morph, office, paint, plan, ripping, ruler, scale, signs, stamp, tool, widen, type Her, type Painted, type Plan, type Rect, type Sign } from './scp033-scene'
import { FILE, HERE, OURS, SAY, T, TREES, where, x, type Key } from './scp033-lines'

/** tear: make the sheet. copy: charcoal. hold: the signs look for a way out. turn: the page gives. lend: it asks for the
 *  shape. over: the notebook. */
type St = 'tear' | 'copy' | 'hold' | 'turn' | 'lend' | 'over'
interface Saved { pts: Pt[]; at: number; days: number; tree: number }
/** What outlives a change of language. */
interface Keep { st: St; sheet: Sheet | null; ref: Rect | null; time: number; burned: boolean; wetLoose: boolean; frame: Pt[] | null; saved: Saved | null; first: boolean; found: Edge | null }
const PAPER = '033.paper'
const DAY = 864e5
const N = 26
/** The outline of a sheet she tore herself. Nothing in it matches, tall or wide. */
const YESTERDAY: Pt[] = [[0.048, 0.123], [0.845, 0], [1, 0.547], [0.585, 1], [0, 0.653]]
/** Tests may ask for a faster clock for the loose sheet and the board: ?t033=8. */
const FAST = Number(new URLSearchParams(location.search).get('t033')) || 1

const read = (): Saved | null => {
  const s = getNote<Saved | null>(PAPER, null)
  if (!s || !Array.isArray(s.pts) || s.pts.length < 4 || s.pts.length > 7 || !s.pts.every((p) => Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n) && n >= -0.01 && n <= 1.01)) || !Number.isFinite(s.at) || !Number.isFinite(s.days)) return null
  return area(s.pts) < 0.1 ? null : { ...s, tree: ((s.tree | 0) + TREES.length) % TREES.length }
}

function mount(ctx: PageCtx, keep: Keep) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const rm = $('.tn-room')
  const cv = $<HTMLCanvasElement>('.tn-cv')
  const g = cv.getContext('2d')!
  const pad = $('.tn-pad')
  const h1 = $('.tn-h')
  const sayP = $('.tn-say')
  const sr = $('.tn-sr')
  const sidesD = $('.tn-sides')
  const boardB = $<HTMLButtonElement>('.tn-board')
  const offB = $<HTMLButtonElement>('.tn-off')
  const actB = $<HTMLButtonElement>('.tn-act')
  const book = $('.tn-book')
  const noteD = $('.tn-note')
  const time = new Time()

  let P: Plan = plan(1000, 800)
  let dpr = 1
  let bg: HTMLCanvasElement | null = null
  let sheet: Sheet = from([[0, 0], [1, 0], [1, 1], [0, 1]])
  let art: Painted | null = null
  let whole = 1
  let st: St = keep.st
  let t = 0

  // ------------------------------------------------ what she says
  let line: Line | null = null
  let saidAt = 0
  let need = 0
  let talkTo = 0
  let turnNo = 0
  let last: Key | null = null
  const waiting: Key[] = []
  const say = (k: Key) => {
    const me = ++turnNo
    last = k
    const s = SAY[k][L]
    sayP.innerHTML = `<span>${esc(s)}</span>`
    sayP.classList.remove('is-new')
    void sayP.offsetWidth
    sayP.classList.add('is-new')
    sr.textContent = `${T.her[L]}: ${s}`
    line?.stop()
    line = null
    saidAt = performance.now()
    need = 1100 + s.length * 48
    talkTo = t + s.length * 0.055
    void voice(`033.${k}`).then((v) => {
      if (me !== turnNo) return v.stop()
      line = v
      if (v.on) { need = performance.now() - saidAt + v.seconds * 1000 + 250; talkTo = t + v.seconds }
    })
  }
  /** Says it once the line before it was read. */
  const later = (k: Key) => { if (!waiting.includes(k)) waiting.push(k) }
  const heard = () => performance.now() - saidAt >= need
  /** Waits until she has finished. Whoever reads faster taps, or presses Enter, and she goes on. */
  let hushing = 0
  const quietly = async () => {
    hushing++
    try { while (!heard() || waiting.length) await time.wait(120) } finally { hushing-- }
  }
  const pass = () => { if (hushing && performance.now() - saidAt > 700) { need = 0; line?.stop() } }
  rm.addEventListener('pointerdown', pass)
  const passKey = (e: KeyboardEvent) => {
    const a = document.activeElement
    if (hushing && !e.repeat && (e.key === 'Enter' || e.key === ' ') && (!a || a === document.body || rm.contains(a))) { e.preventDefault(); pass() }
  }
  document.addEventListener('keydown', passKey)

  // ------------------------------------------------ the size of things
  const size = () => {
    const r = rm.getBoundingClientRect()
    P = plan(Math.round(r.width), Math.round(r.height))
    dpr = Math.min(2, devicePixelRatio || 1)
    cv.width = P.W * dpr
    cv.height = P.H * dpr
    bg = back(P, dpr)
    if (sized) {
      const c = middle(sheet.v)
      const was = area(sheet.v)
      const n = pullOn ? sheet.e.indexOf(pullOn.e) : -1
      // always from the sheet as it was torn, never from a copy of a copy
      const k0 = Math.min(P.s.w / root0.at.w, P.s.h / root0.at.h)
      if (st === 'tear' && !sheet.e.some((e) => e.torn)) fresh()
      else { sheet = scale(root0.s, root0.at, P.s); whole = root0.full * k0 * k0 }
      if (n >= 0) pullOn = { e: sheet.e[n], l: sideLen(sheet, n) }
      const d = middle(sheet.v)
      const k = Math.sqrt(area(sheet.v) / was)
      for (const o of field) { o.x = d[0] + (o.x - c[0]) * k; o.y = d[1] + (o.y - c[1]) * k }
      settle()
    }
    path = []
    live = null
    if (frameTo) frame = widen(frameTo, P)
    else frame = frameOf(P)
    repaint()
    place()
    sized = true
  }
  let sized = false
  const css = (e: HTMLElement, r: Rect) => { e.style.left = `${r.x}px`; e.style.top = `${r.y}px`; e.style.width = `${r.w}px`; e.style.height = `${r.h}px` }
  const place = () => {
    const { s, f } = P
css(pad, { x: f.x, y: s.y - (P.tall ? 12 : 20), w: f.w, h: f.y + f.h - s.y + (P.tall ? 12 : 20) })
    css(h1, s)
    h1.style.fontSize = `${Math.min(s.w * 0.132, s.h * 0.2, 92)}px`
    css(sayP, P.say)
    const B = box(P.board)
    css(boardB, { x: B.l, y: B.t, w: B.w, h: B.h })
    const m = Math.max(0, 48 - P.off.h) / 2
    css(offB, { x: P.off.x, y: P.off.y - m, w: P.off.w, h: P.off.h + m * 2 })
    if (P.note && P.note.w > 170) { noteD.hidden = false; noteD.style.left = `${P.note.x}px`; noteD.style.top = `${P.note.y}px`; noteD.style.width = `${P.note.w}px` } else noteD.hidden = true
    if (P.tall) { book.style.top = 'auto'; book.style.bottom = `${P.H - P.f.y - P.f.h + 20}px` } else { book.style.bottom = 'auto'; book.style.top = `${Math.max(P.f.y + 20, Math.min(P.ty + 34, P.f.y + P.f.h - 440))}px` }
    sides()
  }
  /** The sheet of the last tear, and the place it was torn in. */
  let root0: { s: Sheet; at: Rect; full: number } = { s: sheet, at: P.s, full: 1 }
  const torn = (full = P.s.w * P.s.h) => { whole = full; root0 = { s: sheet, at: { ...P.s }, full }; repaint() }
  const repaint = () => { art = paint(sheet, dpr) }

  // ------------------------------------------------ the sheet
  let seed = Math.floor(Math.random() * 900) + 1
  const fresh = () => {
    const { x: l, y: u, w, h } = P.s
    sheet = from([[l, u], [l + w, u], [l + w, u + h], [l, u + h]], false, seed++)
    torn()
  }
  let shown: { f: Fault; at: number }[] = []
  let bad: Fault[] = []
  const key = (f: Fault) => `${f.k}${f.a}.${f.b}`
  const show = (list: Fault[]) => { shown = list.map((f) => ({ f, at: shown.find((o) => key(o.f) === key(f))?.at ?? t })) }
  const angle = (p: Pt) => { const c = middle(sheet.v); return Math.atan2(p[1] - c[1], p[0] - c[0]) }
  const nameSide = (i: number) => `${T.side[L]} ${where(angle(sideMid(sheet, i)))[L]}`
  const words = (f: Fault) => f.k === 'square' ? `${T.corner[L]} ${where(angle(sheet.v[f.a]))[L]}: ${T.square[L]}` : `${nameSide(f.a)} + ${nameSide(f.b)}: ${T[f.k][L]}`
  /** One concern at a time: every square corner first, then two sides together, then two of one length. */
  const first = (l: Fault[]) => { const s = l.filter((f) => f.k === 'square'); return s.length ? s : l.slice(0, 1) }

  // ------------------------------------------------ sides, for the keyboard
  let kb: { i: number; lean: number; deep: number } | null = null
  const canTear = () => (st === 'tear' || st === 'hold') && !lock
  let lock = false
  const sides = () => {
    const had = sidesD.contains(document.activeElement) ? Number((document.activeElement as HTMLElement).dataset.i) : -1
    const on = st === 'tear' || st === 'hold'
    sidesD.innerHTML = on ? sheet.v.map((_, i) => {
      const m = sideMid(sheet, i)
      const w = bad.filter((f) => (f.k === 'square' ? f.a === i || f.b === i : f.a === i || f.b === i)).map((f) => (f.k === 'square' ? `${T.corner[L]} ${where(angle(sheet.v[f.a]))[L]} ${T.square[L]}` : T[f.k][L]))
      if (st === 'hold' && pullOn?.e === sheet.e[i]) w.push(T.here[L])
      return `<button type="button" class="tn-side" data-i="${i}" style="left:${m[0].toFixed(0)}px;top:${m[1].toFixed(0)}px" aria-label="${esc(`${nameSide(i)}${w.length ? `. ${w.join(', ')}` : ''}. ${T.how[L]}`)}"></button>`
    }).join('') : ''
    if (had >= 0) (on ? sidesD.querySelectorAll<HTMLElement>('button')[Math.min(had, sheet.v.length - 1)] : actB.hidden ? null : actB)?.focus({ preventScroll: true })
  }
  const lean0 = () => (0.12 + Math.random() * 0.12) * (Math.random() < 0.5 ? -1 : 1)
  sidesD.addEventListener('focusin', (e) => { if ((e.target as HTMLElement).matches(':focus-visible')) kb = { i: Number((e.target as HTMLElement).dataset.i), lean: lean0(), deep: Math.sqrt(area(sheet.v)) * 0.07 } })
  sidesD.addEventListener('focusout', () => (kb = null))
  sidesD.addEventListener('keydown', (e) => {
    if (!kb) kb = { i: Number((e.target as HTMLElement).dataset.i), lean: lean0(), deep: Math.sqrt(area(sheet.v)) * 0.07 }
    const tremble = (Math.random() - 0.5) * 0.03
    const m = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -7], ArrowDown: [0, 7] }[e.key]
    if (!m) return
    e.preventDefault()
    if (m[0]) kb.lean = Math.max(-0.6, Math.min(0.6, kb.lean + m[0] + tremble))
    kb.deep = Math.max(10, Math.min(Math.sqrt(area(sheet.v)) * 0.24, kb.deep + m[1]))
    hush({ f: 2400, q: 1.5, dur: 0.03, vol: 0.03 })
  })
  sidesD.addEventListener('click', (e) => {
    const i = Number((e.target as HTMLElement).closest<HTMLElement>('button')?.dataset.i)
    if (!canTear() || !Number.isInteger(i)) return
    const [a, b] = kb && kb.i === i ? lineBy(sheet, i, kb.lean, kb.deep) : pull(sheet, i)
    slowly(a, b)
  })

  // ------------------------------------------------ tearing
  let path: Pt[] = []
  /** A tear that goes on by itself: from a short touch, from the keyboard, or the rest of one the finger began. */
  let live: { p: Pt[]; a: Pt; b: Pt; k: number } | null = null
  const bits: { c: Painted; x: number; y: number; r: number; vx: number; vy: number; vr: number; at: number }[] = []
  const crack = (k: number) => hush({ f: 1500 + Math.random() * 2200, q: 0.8, dur: 0.05 + k * 0.05, vol: 0.05 + k * 0.05, attack: 0.002 })
  const slowly = (a: Pt, b: Pt) => {
    const c = across(sheet.v, a, b)
    if (!c || !tear(sheet, a, b, null, 1)) return
    const n = Math.max(6, Math.round(dist(c.p, c.q) / 12))
    let o = 0
    const p = Array.from({ length: n + 1 }, (_, i) => {
      o = o * 0.7 + (Math.random() - 0.5) * 7
      const k = i / n
      const e = Math.min(1, Math.min(k, 1 - k) * 6)
      const l = dist(c.p, c.q)
      return [mix(c.p[0], c.q[0], k) - ((c.q[1] - c.p[1]) / l) * o * e, mix(c.p[1], c.q[1], k) + ((c.q[0] - c.p[0]) / l) * o * e] as Pt
    })
    lock = true
    sfx('papel', { vol: 0.5, rate: 0.9 })
    if (reduced) return rip(p, a, b)
    live = { p, a, b, k: 0 }
  }
  /** A hand that goes round a corner leaves a corner: two straight tears that meet where it turned. */
  const bend = (p: Pt[], a: Pt, b: Pt): [Pt, Pt][] => {
    const n = dist(a, b) || 1
    let far = 0
    let m = a
    for (const q of p) {
      const d = Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / n
      if (d > far) { far = d; m = q }
    }
    if (far < Math.max(24, n * 0.09) || dist(a, m) < 40 || dist(m, b) < 40) return [[a, b]]
    const one = tear(sheet, a, b, null, 1)
    return one && inside(one.off.v, m) ? [[a, m], [m, b]] : [[a, b]]
  }
  /** The tear is done: the strip comes away, and what is left is looked at. */
  const rip = (p: Pt[], a: Pt, b: Pt) => {
    lock = false
    let done = 0
    for (const [f, q] of bend(p, a, b)) {
      const c = across(sheet.v, f, q)
      const r = c && tear(sheet, f, q, shake(p, c.p, c.q, 18), seed++)
      if (!r) continue
      done = Math.max(done, dist(r.line[0], r.line[1]))
      const off = paint(r.off, Math.min(dpr, 1.5))
      const m = middle(r.off.v)
      const k = middle(r.keep.v)
      const d = dist(m, k) || 1
      bits.push({ c: off, x: 0, y: 0, r: 0, vx: ((m[0] - k[0]) / d) * 150, vy: ((m[1] - k[1]) / d) * 110 + 40, vr: (Math.random() - 0.5) * 1.6, at: t })
      if (bits.length > 6) bits.shift()
      sheet = r.keep
    }
    if (!done) return false
    sfx(done > P.s.w * 0.6 ? 'papel-grande' : 'papel', { vol: 0.55, rate: 1.06 })
    cap(x('paper tearing', 'papel rasgando'))
    // after a change of window the same paper may be drawn smaller than its place
    torn(whole)
    h1.classList.add('is-gone')
    help?.ok()
    looked()
    return true
  }
  /** After every tear. */
  const looked = () => {
    bad = faults(sheet)
    const f = bad[0]
    noteD.querySelectorAll('li').forEach((e, i) => e.classList.toggle('is-on', st === 'tear' && !!f && ['square', 'along', 'same'][i] === f.k))
    const small = area(sheet.v) < whole * (st === 'tear' ? 0.34 : 0.24)
    if (small) {
      lock = true
      show([])
      const spare = st === 'hold'
      say(spare ? 'spare' : 'small')
      return time.also((async () => {
        await time.wait(1500)
        fresh()
        if (spare) {
          // nobody goes back to the start: she has one from yesterday, and it holds
          const { x: l, y: u, w, h } = P.s
          sheet = from(YESTERDAY.map((p) => [l + p[0] * w, u + p[1] * h] as Pt), true, seed++)
          torn()
          settle()
          pullOn = null
          goals = []
          for (const o of field) { o.x = o.hx; o.y = o.hy }
        }
        slide = 1
        sfx('papel-grande', { vol: 0.5 })
        bad = faults(sheet)
        lock = false
        if (spare) { await quietly(); hunt() }
        sides()
      })())
    }
    if (st === 'tear') {
      show(first(bad))
      if (f) {
        const k: Key = f.k === 'square' ? (last === 'square' || last === 'square2' ? 'square2' : 'square') : f.k
        if (last !== k) say(k)
        sr.textContent = `${SAY[k][L]} ${T.left[L]}: ${bad.map(words).join('; ')}`
      } else {
        lock = true
        say('ugly')
        sr.textContent = `${SAY.ugly[L]} ${T.none[L]}`
        note({ f: 330, to: 392, type: 'triangle', dur: 0.5, vol: 0.05, attack: 0.04 })
        time.also((async () => { await quietly(); lock = false; go('copy') })())
      }
      sides()
    } else if (st === 'hold') {
      settle()
      hunt()
      sides()
    }
  }

  // ------------------------------------------------ the signs
  let field: Sign[] = []
  const chalked: Sign[] = Array.from({ length: 34 }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, hx: ((i % 7) + 0.5 + (rnd(i) - 0.5) * 0.8) / 7, hy: (Math.floor(i / 7) + 0.5 + (rnd(i + 40) - 0.5) * 0.7) / 5, n: Math.floor(rnd(i + 80) * KINDS), r: (rnd(i + 7) - 0.5) * 0.9, s: 0.75 + rnd(i + 3) * 0.7, on: 1, z: rnd(i + 21) }))
  const stir = () => chalked.forEach((o) => { o.n = Math.floor(Math.random() * KINDS); o.r = (Math.random() - 0.5) * 0.9 })
  const seedField = (on: number) => {
    const h = homes(sheet.v, N, seed)
    field = h.map((p, i) => ({ x: p[0], y: p[1], vx: 0, vy: 0, hx: p[0], hy: p[1], n: Math.floor(Math.random() * KINDS), r: (rnd(i + seed) - 0.5) * 0.8, s: 0.8 + rnd(i * 3 + seed) * 0.6, on, z: rnd(i + 5) }))
  }
  const settle = () => {
    if (!field.length) return
    const h = homes(sheet.v, field.length, seed)
    field.forEach((o, i) => { [o.hx, o.hy] = h[i] })
  }
  /** Where the signs are running to, when there is somewhere to run. */
  let goals: Pt[] = []
  let pullOn: { e: Edge; l: number } | null = null
  let missed = 0
  const aim = () => {
    const c = middle(sheet.v)
    const near = (p: Pt): Pt => [mix(p[0], c[0], 0.13), mix(p[1], c[1], 0.13)]
    if (pullOn) {
      const i = sheet.e.indexOf(pullOn.e)
      goals = i < 0 ? [] : [near(sideMid(sheet, i))]
    } else if (bad.length) goals = bad[0].k === 'square' ? [near(sheet.v[bad[0].a])] : [near(sideMid(sheet, bad[0].a)), near(sideMid(sheet, bad[0].b))]
    else goals = []
    if (reduced) field.forEach((o, i) => {
      const q = goals.length ? goals[i % goals.length] : null
      const a = i * 2.4
      const p = q ? keepIn(sheet.v, [q[0] + Math.cos(a) * (12 + i * 1.7), q[1] + Math.sin(a) * (10 + i * 1.5)], 14) : [o.hx, o.hy]
      ;[o.x, o.y] = p
    })
  }
  const hunt = () => {
    if (pullOn) {
      const i = sheet.e.indexOf(pullOn.e)
      if (i >= 0 && sideLen(sheet, i) > pullOn.l * 0.94) { aim(); help?.miss(); return }
      pullOn = null
      keep.found = null
    }
    aim()
    if (bad.length) {
      if (++missed > 1) show(first(bad).slice(0, 1))
      const k: Key = bad[0].k === 'square' ? 'found1' : 'found2'
      if (last !== k) say(k)
      sr.textContent = `${SAY[k][L]} ${words(bad[0])}`
      return
    }
    show([])
    lock = true
    say('calm')
    note({ f: 262, to: 196, type: 'sine', dur: 1.1, vol: 0.05, attack: 0.1 })
    time.also((async () => { await quietly(); lock = false; go('turn') })())
  }

  // ------------------------------------------------ charcoal
  let stick: Pt | null = null
  let rubbed = 0
  let hiss = 0
  const rub = (p: Pt, wide = 1) => {
    stick = p
    const r = Math.max(34, Math.sqrt(area(sheet.v)) * 0.105) * wide
    let n = 0
    for (const o of field) if (!o.on && Math.hypot(o.x - p[0], o.y - p[1]) < r) { o.on = 0.02; n++ }
    if (performance.now() - hiss > 85) { hiss = performance.now(); hush({ f: 900 + Math.random() * 900, q: 0.5, dur: 0.1, vol: 0.05, attack: 0.02 }) }
    if (!n) return
    help?.ok()
    // what was written before has already changed
    for (const o of field) if (o.on >= 1 && Math.random() < 0.3) o.n = Math.floor(Math.random() * KINDS)
    const k = field.filter((o) => o.on).length / field.length
    if (k > 0.3 && rubbed <= 0.3) later('sum')
    if (k > 0.72 && rubbed <= 0.72) later('shelf')
    rubbed = k
    if (k >= 0.92) {
      for (const o of field) o.on ||= 0.02
      lock = true
      stick = null
      if (!waiting.includes('shelf') && last !== 'shelf') later('shelf')
      time.also((async () => { await quietly(); lock = false; go('hold') })())
    }
  }

  // ------------------------------------------------ the page gives way, and takes the shape of the sheet
  let frameTo: Pt[] | null = keep.frame
  let frame: Pt[] = []
  let wet = 0
  let wetTo = 0
  let more = 0
  let place1 = 0.62
  let put: { dx: number; dy: number } = { dx: 0, dy: 0 }
  let held = false
  let lent = 0
  let flown = 0
  const unit = (): Pt[] => { const b = box(sheet.v); return sheet.v.map((p) => [(p[0] - b.l) / b.w, (p[1] - b.t) / b.h] as Pt) }
  const lend = () => {
    if (lock || st !== 'lend') return
    lock = true
    held = false
    actB.hidden = true
    const was = frame
    const u = unit()
    const to = widen(u, P)
    sfx('papel-grande', { vol: 0.6, rate: 0.8 })
    help?.ok()
    time.also((async () => {
      const o = { ...put }
      const w = wet
      await time.frames((dt) => {
        lent = Math.min(1, lent + dt / (reduced ? 0.25 : 1.5))
        const k = ease(lent)
        frame = morph(was, to, k)
        wet = w * (1 - k)
        wetTo = wet
        put = { dx: o.dx * (1 - k), dy: o.dy * (1 - k) }
        return lent >= 1
      })
      wet = wetTo = 0
      frameTo = keep.frame = u
      frame = to
      drip.set(0)
      cap(x('the dripping stops', 'para de pingar'))
      sr.textContent = T.still[L]
      go('over')
    })())
  }

  // ------------------------------------------------ the loose sheet at the end of the table
  let loose = keep.burned ? null : { x: 0, y: 0, k: 1, r: 0, gone: 0 }
  let flare = 0
  const mouth = (): Pt => [P.stove.x, P.stove.y - 66 * P.stove.u]
  const burn = (mine: boolean) => {
    if (!loose || loose.gone) return
    loose.gone = 0.001
    keep.burned = true
    keep.wetLoose = keep.time > 240
    offB.hidden = true
    sfx('papel', { vol: 0.4 })
    ctx.later(reduced ? 60 : 420, () => {
      flare = 1
      hush({ f: 420, to: 1500, q: 0.5, dur: 0.7, vol: 0.11, attack: 0.1, pan: 0.7 })
      cap(x('the fire takes it', 'o fogo pega'), 0.7)
    })
    if (mine) ctx.later(reduced ? 200 : 900, () => later('burned'))
  }
  {
    let a: { id: number; x: number; y: number; far: boolean } | null = null
    offB.addEventListener('pointerdown', (e) => {
      if (a || e.button || !loose) return
      a = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false }
      offB.setPointerCapture(e.pointerId)
    })
    offB.addEventListener('pointermove', (e) => {
      if (!a || a.id !== e.pointerId || !loose) return
      const dx = e.clientX - a.x
      const dy = e.clientY - a.y
      if (!a.far && Math.hypot(dx, dy) < 7) return
      a.far = true
      loose.x = dx
      loose.y = dy
    })
    const up = (e: PointerEvent) => {
      if (!a || a.id !== e.pointerId || !loose) return
      const was = a
      a = null
      if (!was.far) return
      dragged = performance.now()
      const m = mouth()
      const c: Pt = [P.off.x + P.off.w / 2 + loose.x, P.off.y + P.off.h / 2 + loose.y]
      if (e.type === 'pointerup' && dist(c, m) < Math.max(80, 110 * P.stove.u) + P.off.w * 0.3) burn(true)
      else drop = true
    }
    offB.addEventListener('pointerup', up)
    offB.addEventListener('pointercancel', up)
    offB.addEventListener('click', () => { if (performance.now() - dragged > 80) burn(true) })
  }
  let drop = false
  let dragged = 0

  boardB.addEventListener('click', () => {
    stir()
    sfx('caneta', { vol: 0.25 })
    if (st !== 'over' && st !== 'turn' && last !== 'board') later('board')
  })
  boardB.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') stir() })

  // ------------------------------------------------ the hand
  let hand: { id: number; from: Pt; p: Pt[]; spent: boolean; far: boolean } | null = null
  const at = (e: PointerEvent): Pt => { const r = rm.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  pad.addEventListener('pointerdown', (e) => {
    if (hand || e.button) return
    // a mouse down on the paper must not take the focus to the body and scroll
    e.preventDefault()
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    const p = at(e)
    hand = { id: e.pointerId, from: p, p: [p], spent: false, far: false }
    pad.setPointerCapture(e.pointerId)
    rm.classList.add('is-down')
    if (st === 'copy' && !lock) rub(p)
    if (st === 'lend' && !lock) held = true
  })
  pad.addEventListener('pointermove', (e) => {
    if (!hand || hand.id !== e.pointerId) return
    const p = at(e)
    const q = hand.p[hand.p.length - 1]
    if (!hand.far && dist(p, hand.from) > 8) hand.far = true
    if (st === 'copy') {
      if (lock) return
      // a quick hand still leaves its whole trail
      const n = Math.max(1, Math.ceil(dist(p, q) / 14))
      for (let i = 1; i <= n && !lock; i++) rub([mix(q[0], p[0], i / n), mix(q[1], p[1], i / n)])
      hand.p.push(p)
      return
    }
    if (st === 'lend' && held) {
      put = { dx: p[0] - hand.from[0], dy: p[1] - hand.from[1] }
      const b = box(sheet.v)
      const { x: l, y: u, w, h } = P.f
      const gap = Math.min(b.l + put.dx - l, l + w - b.l - b.w - put.dx, b.t + put.dy - u, u + h - b.t - b.h - put.dy)
      if (gap < 34 && Math.hypot(put.dx, put.dy) > 40) lend()
      return
    }
    if (hand.spent || !canTear() || dist(p, q) < 3) return
    const wasIn = path.length > 0
    const isIn = inside(sheet.v, p)
    hand.p.push(p)
    if (isIn) {
      if (!wasIn) path = [q]
      path.push(p)
      if (path.length % 3 === 0) crack(Math.min(1, dist(p, q) / 30))
    } else if (wasIn) {
      path.push(p)
      const a = path[0]
      if (dist(a, p) > 26 && rip(path, a, p)) { hand.spent = true; path = [] } else if (dist(a, p) <= 26) path = []
    }
  })
  const letGo = (e: PointerEvent) => {
    if (!hand || hand.id !== e.pointerId) return
    const h = hand
    hand = null
    rm.classList.remove('is-down')
    const p = path
    path = []
    if (st === 'lend') {
      if (lock) return
      if (!h.far && e.type === 'pointerup') return lend()
      held = false
      return
    }
    if (st === 'copy') { if (!h.far && !lock && e.type === 'pointerup') rub(h.from, 1.7); return }
    if (h.spent || !canTear() || e.type !== 'pointerup') return
    if (p.length > 1 && dist(p[0], p[p.length - 1]) > 26) {
      // let go half way: the rest tears by itself, on the same line
      const a = p[0]
      const b = p[p.length - 1]
      if (rip(p, a, b)) return
    }
    const n = nearSide(sheet, h.p[Math.floor(h.p.length / 2)])
    if (n.d > 90) return help?.miss()
    if (h.far) {
      // along the outside of an edge: the strip follows the slant of the hand
      const a = h.p[0]
      const b = h.p[h.p.length - 1]
      const s0 = sheet.v[n.i]
      const s1 = sheet.v[(n.i + 1) % sheet.v.length]
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(s1[1] - s0[1], s1[0] - s0[0])
      const w = Math.atan(Math.tan(d))
      if (Math.abs(w) < 0.6) { const [p1, p2] = lineBy(sheet, n.i, w, Math.sqrt(area(sheet.v)) * 0.07); return slowly(p1, p2) }
    }
    const [a, b] = pull(sheet, n.i)
    slowly(a, b)
  }
  pad.addEventListener('pointerup', letGo)
  pad.addEventListener('pointercancel', letGo)
  actB.addEventListener('click', () => {
    if (lock) return
    if (st === 'copy') {
      const o = field.find((q) => !q.on)
      if (o) rub([o.x, o.y], 1.7)
    } else if (st === 'lend') lend()
  })

  // ------------------------------------------------ one thing after another
  let help: Stuck | null = null
  const guide = (f: ((n: number) => void) | null, times = 1) => {
    help?.stop()
    help = f && stuck(f, { after: 22, times, when: () => !lock && heard() })
  }
  const h0: Her = { face: 0, talk: 0, look: [0, 0.6], write: 0 }
  let faceTo = 1
  let slide = 0
  const act = (l: Text | null) => {
    actB.hidden = !l
    if (l) { actB.setAttribute('aria-label', l[L]); const b = box(sheet.v); css(actB, { x: b.l, y: b.t, w: b.w, h: b.h }) }
  }
  const go = (to: St) => {
    const a = document.activeElement
    const hadKeys = sidesD.contains(a) || a === actB || (keysOn && (!a || a === document.body))
    st = keep.st = to
    rm.dataset.st = to
    rm.classList.toggle('is-over', to === 'over')
    rm.classList.toggle('is-still', to === 'turn')
    guide(null)
    path = []
    act(null)
    if (to === 'tear') {
      faceTo = 1
      show(h1.classList.contains('is-gone') ? first(bad) : [])
      guide((n) => say(n ? 'stuck2' : 'stuck'), 2)
      sides()
    } else if (to === 'copy') {
      sidesD.innerHTML = ''
      faceTo = 0
      if (!field.length) seedField(0)
      rubbed = field.filter((o) => o.on).length / field.length
      const b = box(sheet.v)
      stick = [b.l + b.w * 0.6, b.t + b.h * 0.56]
      say('copy')
      act(T.rub)
      guide(() => say('copy'))
    } else if (to === 'hold') {
      faceTo = 1
      stick = null
      missed = 0
      if (!pullOn) {
        const i = longest(sheet)
        pullOn = { e: sheet.e[i], l: sideLen(sheet, i) }
      }
      aim()
      guide((n) => say(n ? 'stuck2' : 'stuck'), 2)
      sides()
      if (last !== 'late') say('find')
      if (pullOn) sr.textContent = `${SAY[last === 'late' ? 'late' : 'find'][L]} ${nameSide(sheet.e.indexOf(pullOn.e))}.`
      hush({ f: 1800, to: 3200, q: 1.2, dur: 0.7, vol: 0.05, attack: 0.3 })
    } else if (to === 'turn') {
      sidesD.innerHTML = ''
      faceTo = 1
      h0.look = [0, 0.8]
      say(matchMedia('(pointer: coarse)').matches ? 'turnHand' : 'turn')
      time.also((async () => {
        // she says it first. Only then does the page begin to give
        await quietly()
        more = 1
        wetTo = 1
        drip.set(0.32)
        cap(x('dripping. The clock ticks once too often', 'pingos. O relógio bate uma vez a mais'))
        sr.textContent = T.wet[L]
        await time.wait(reduced ? 900 : 2600)
        go('lend')
      })())
    } else if (to === 'lend') {
      more = wetTo = 1
      if (reduced) wet = 1
      drip.set(0.32)
      say('lend')
      act(T.lend)
      guide(() => say('lend'))
    } else {
      sidesD.innerHTML = ''
      end()
    }
    if (hadKeys) (actB.hidden ? sidesD.querySelector<HTMLElement>('button') : actB)?.focus({ preventScroll: true })
  }
  /** Whoever plays with the keyboard is never left without a place, not even after a pause in which nothing can be done. */
  let keysOn = false
  rm.addEventListener('keydown', () => (keysOn = true))
  rm.addEventListener('pointerdown', () => (keysOn = false))
  let boardK = 1
  const end = () => {
    lock = true
    more = 0
    wet = wetTo = 0
    if (!keep.saved) {
      keep.saved = { pts: unit(), at: Date.now(), days: 3 + Math.floor(Math.random() * 3), tree: ((read()?.tree ?? Math.floor(Math.random() * TREES.length)) + 1) % TREES.length }
      setNote(PAPER, keep.saved)
      record('scp-033', (best('scp-033', 'sheets') ?? 0) + 1, 'sheets')
      say('done')
      time.also((async () => {
        await time.wait(reduced ? 200 : 900)
        if (loose) burn(false)
        await time.frames((dt) => ((flown = Math.min(1, flown + dt / (reduced ? 0.3 : 1.1))) >= 1))
        sfx('chave', { vol: 0.6, pan: 0.4 })
        cap(x('a key turns', 'a chave gira'), 0.4)
        await time.wait(500)
        flare = 1
        hush({ f: 300, to: 1300, q: 0.5, dur: 1.2, vol: 0.12, attack: 0.2, pan: 0.7 })
        await time.frames((dt) => ((boardK = Math.max(0, boardK - dt / (reduced ? 0.2 : 1))) <= 0))
        await quietly()
        page()
      })())
    } else {
      flown = 1
      boardK = 0
      if (loose) { loose = null; offB.hidden = true; keep.burned = true }
      sayP.innerHTML = `<span>${esc(SAY.done[L])}</span>`
      page()
    }
  }
  const page = () => {
    const s = keep.saved!
    const d = new Date(s.at + s.days * DAY).toLocaleDateString(L === 'en' ? 'en-US' : 'pt-BR', { weekday: 'long' })
    const pts = s.pts.map((p) => `${(4 + p[0] * 92).toFixed(1)} ${(4 + p[1] * 92 * 0.84).toFixed(1)}`)
    book.innerHTML = `<svg viewBox="0 0 100 86" role="img" aria-label="${T.shape[L]}"><path d="M${pts.join('L')}z" fill="#efdfb8" stroke="#2a1d18" stroke-width="2.6" stroke-linejoin="round"/></svg>
      <h2>${T.book[L]}</h2><p>${esc(T.tree[L]).replace('{t}', `<b>${TREES[s.tree][L]}</b>`)}</p><p>${esc(T.due[L]).replace('{d}', `<b>${d}</b>`)}</p><p>${T.burnt[L]} ${keep.burned ? (keep.wetLoose ? T.loose : T.looseDry)[L] : ''}</p>
      <button type="button" class="tn-again">${T.again[L]}</button>`
    book.hidden = false
    book.querySelector('.tn-again')!.addEventListener('click', again)
    focusEnd(book)
  }
  /** Another sheet. The page stays as it is until the next one is ready. */
  const again = () => {
    book.hidden = true
    keep.saved = null
    field = []
    pullOn = null
    goals = []
    flown = lent = 0
    put = { dx: 0, dy: 0 }
    boardK = 1
    stir()
    waiting.length = 0
    lock = false
    fresh()
    bad = faults(sheet)
    slide = 1
    sfx('papel-grande', { vol: 0.5 })
    last = null
    h1.classList.remove('is-gone')
    go('tear')
    say('again')
    sidesD.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }

  // ------------------------------------------------ sound of the room
  const embers = loop('fogo', 0.12, { pan: 0.6 })
  const drip = loop('goteira', 0)
  let beat = 0
  let extra = 0

  // ------------------------------------------------ every frame
  const draw = (dt: number) => {
    t += dt
    keep.time += dt * FAST
    if (st === 'over') keep.time = Math.max(keep.time, 0)
    if (waiting.length && heard()) say(waiting.shift()!)
    // the loose sheet keeps its own time
    const n = Math.max(0, Math.min(1, (keep.time - 80) / 80))
    if (keep.time > 82 && loose && !told && st !== 'turn' && st !== 'lend' && st !== 'over' && !loose.gone) { told = true; later('office') }
    if (keep.time > 2560 && !faded && st === 'tear') { faded = true; time.also(rewrite()) }
    // a clock with one beat between two beats
    if (Math.floor(t) !== beat) { beat = Math.floor(t); hush({ f: 2600, q: 5, dur: 0.03, vol: 0.05, pan: 0.3, attack: 0.001 }); extra = more ? 0.3 + rnd(beat) * 0.45 : 0 }
    if (extra && t - beat > extra) { extra = 0; hush({ f: 3400, q: 6, dur: 0.03, vol: 0.06, pan: 0.3, attack: 0.001 }) }
    if (more && !reduced && Math.floor(t / 3) !== moved) { moved = Math.floor(t / 3); place1 = 0.1 + rnd(moved + 3) * 0.8 }
    atNow += (place1 - atNow) * Math.min(1, dt * 5)
    rule += ((more ? 1 : 0) - rule) * Math.min(1, dt * 3)
    wet += (wetTo - wet) * Math.min(1, dt * (reduced ? 6 : 0.9))
    h0.face += (faceTo - h0.face) * Math.min(1, dt * (reduced ? 30 : 7))
    h0.write += ((st === 'copy' && !lock ? 1 : 0) - h0.write) * Math.min(1, dt * 5)
    h0.talk = t < talkTo ? 1 : 0
    flare = Math.max(0, flare - dt * 0.7)
    slide = reduced ? 0 : Math.max(0, slide - dt / 0.5)

    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.drawImage(bg!, 0, 0, P.W, P.H)
    chalkBoard()
    clock(g, P, t)
    her(g, P, h0, t, reduced)
    fire(g, P, t, flare, reduced)
    glass(g, P, Math.max(0, 1 - keep.time / 620) * 0.62, t, reduced)
    ruler(g, P, rule, atNow)

    // strips on their way off the table
    for (const b of bits) {
      const k = (t - b.at) / (reduced ? 0.35 : 0.95)
      if (k >= 1) continue
      g.save()
      g.globalAlpha = 1 - ease((k - 0.35) / 0.65)
      const m: Pt = [b.c.x + b.c.w / 2, b.c.y + b.c.h / 2]
      const e = reduced ? 0 : k
      g.translate(m[0] + b.vx * e, m[1] + b.vy * e + 90 * e * e)
      g.rotate(b.vr * e)
      g.drawImage(b.c.c, -b.c.w / 2, -b.c.h / 2, b.c.w, b.c.h)
      g.restore()
    }
    if (flown < 1) paper(dt)
    if (loose) {
      if (drop) { loose.x *= 1 - Math.min(1, dt * 11); loose.y *= 1 - Math.min(1, dt * 11); if (Math.hypot(loose.x, loose.y) < 0.6) { loose.x = loose.y = 0; drop = false } }
      if (loose.gone) {
        loose.gone = Math.min(1, loose.gone + dt / (reduced ? 0.12 : 0.55))
        const m = mouth()
        const k = ease(loose.gone)
        const c: Pt = [P.off.x + P.off.w / 2 + loose.x, P.off.y + P.off.h / 2 + loose.y]
        office(g, { ...P.off, x: mix(c[0], m[0], k) - P.off.w / 2, y: mix(c[1], m[1], k) - P.off.h / 2 }, n, Math.max(0, Math.min(1, (keep.time - 220) / 100)), 1 - k * 0.72, k * 0.5)
        if (loose.gone >= 1) loose = null
      } else office(g, { ...P.off, x: P.off.x + loose.x, y: P.off.y + loose.y }, n, Math.max(0, Math.min(1, (keep.time - 220) / 100)))
    }
    margin(g, P, frame, wet, t, reduced, st === 'lend' && !lock ? (reduced ? 0.8 : 0.55 + 0.35 * Math.sin(t * 2.4)) : 0)
  }
  let told = keep.burned
  let faded = false
  let moved = 0
  let atNow = 0.62
  let rule = 0
  const chalkBoard = () => {
    if (st === 'over' && boardK <= 0) {
      // only the lighter patch where it used to hang
      const B = P.board
      g.beginPath()
      B.forEach((p, i) => { const s: Pt[] = P.tall ? [[-6, -7], [6, -7], [6, 6], [-6, 6]] : [[-12, -13], [12, -14], [13, 12], [-12, 12]]; g.lineTo(p[0] + s[i][0], p[1] + s[i][1]) })
      g.closePath()
      g.fillStyle = '#cdd8b8'
      g.fill()
      return
    }
    chalk(g, P, chalked, t, boardK, reduced)
    if (!reduced && st === 'copy' && Math.random() < 0.02) { const o = chalked[Math.floor(Math.random() * chalked.length)]; o.n = Math.floor(Math.random() * KINDS) }
  }
  const rewrite = async () => {
    await time.frames((dt) => ((boardK = Math.max(0.0001, boardK - dt / 2)) <= 0.001))
    later('gone')
    faceTo = 0
    await time.wait(3200)
    stir()
    await time.frames((dt) => ((boardK = Math.min(1, boardK + dt / 3)) >= 1))
    faceTo = 1
    keep.time = 200
    faded = false
  }
  /** The sheet, and everything that lies on it or happens to it. */
  const paper = (dt: number) => {
    if (!art) return
    if (st === 'lend' && !held && !lock) { put.dx *= 1 - Math.min(1, dt * 10); put.dy *= 1 - Math.min(1, dt * 10) }
    g.save()
    const c = middle(sheet.v)
    if (flown > 0) {
      const k = ease(flown)
      g.translate(mix(c[0], P.vault.x, k), mix(c[1], P.vault.y, k))
      g.scale(mix(1, 0.1, k), mix(1, 0.1, k))
      g.rotate(k * 0.5)
      g.translate(-c[0], -c[1])
    } else g.translate(put.dx, put.dy + ease(slide) * (P.H - P.s.y))
    if (lent > 0 && lent < 1) {
      // the outline leaves the paper and goes out to the edge of the page
      const k = ease(lent)
      g.save()
      g.translate(-put.dx, -put.dy)
      g.beginPath()
      morph(sheet.v.map((p) => [p[0] + put.dx, p[1] + put.dy] as Pt), widen(unit(), P), k).forEach((p) => g.lineTo(p[0], p[1]))
      g.closePath()
      g.strokeStyle = `rgb(123 47 74 / ${0.9 * (1 - k * 0.6)})`
      g.lineWidth = 5
      g.stroke()
      g.restore()
    }
    g.drawImage(art.c, art.x, art.y, art.w, art.h)
    signsOn(dt)
    if (live) {
      live.k = Math.min(1, live.k + dt / 0.34)
      const m = Math.max(2, Math.ceil(live.p.length * ease(live.k)))
      ripping(g, live.p.slice(0, m), seed)
      if (Math.random() < 0.4) crack(0.4)
      if (live.k >= 1) { const o = live; live = null; g.restore(); rip(o.p, o.a, o.b); return }
    } else if (path.length > 1) ripping(g, path, seed)
    if (kb && canTear() && !live && kb.i < sheet.v.length) {
      const [a, b] = lineBy(sheet, kb.i, kb.lean, kb.deep)
      const q = across(sheet.v, a, b)
      if (q) {
        for (const [col, w] of [['#fff8e4', 8], ['#7b2f4a', 4]] as const) {
          g.strokeStyle = col
          g.lineWidth = w
          g.setLineDash([12, 9])
          g.beginPath()
          g.moveTo(q.p[0], q.p[1])
          g.lineTo(q.q[0], q.q[1])
          g.stroke()
        }
        g.setLineDash([])
      }
    }
    if (!live) for (const o of shown) tool(g, sheet, o.f, reduced ? 1 : ease((t - o.at) / 0.3))
    if (stick && st === 'copy' && !lock) coal(g, stick[0], stick[1], P.tall ? 0.8 : 1.15)
    g.restore()
  }
  const signsOn = (dt: number) => {
    if (!field.length) return
    const ink = signs('#2b2422', 2.6)
    const z = Math.sqrt(area(sheet.v) / N) * 0.62
    const copying = st === 'copy'
    if (goals.length && st === 'hold') {
      // the paper darkens where they press
      for (const q of goals) {
        const r = z * 3
        const d = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r)
        d.addColorStop(0, 'rgb(43 36 34 / 0.2)')
        d.addColorStop(1, 'rgb(43 36 34 / 0)')
        g.fillStyle = d
        g.fillRect(q[0] - r, q[1] - r, r * 2, r * 2)
      }
    }
    field.forEach((o, i) => {
      if (o.on > 0 && o.on < 1) o.on = Math.min(1, o.on + dt * 3)
      if (!reduced && !copying) {
        const q = goals.length && st === 'hold' ? goals[i % goals.length] : null
        const w = t * (0.8 + o.z) + o.z * 20
        const gx = q ? q[0] + Math.cos(w * 1.7) * z * (0.5 + o.z * 1.5) : o.hx + Math.cos(w * 0.4) * 5
        const gy = q ? q[1] + Math.sin(w * 1.4) * z * (0.5 + o.z * 1.4) : o.hy + Math.sin(w * 0.5) * 5
        const f = q ? 5 + o.z * 6 : 5
        o.vx += (gx - o.x) * f * dt
        o.vy += (gy - o.y) * f * dt
        const drag = Math.pow(0.045, dt)
        o.vx *= drag
        o.vy *= drag
        const p = keepIn(sheet.v, [o.x + o.vx * dt * 2.4, o.y + o.vy * dt * 2.4], z * 0.42)
        o.x = p[0]
        o.y = p[1]
        if (Math.random() < dt * 0.14) o.n = Math.floor(Math.random() * KINDS)
      }
      if (copying && !o.on) {
        // a faint place where the charcoal has not been
        g.fillStyle = 'rgb(122 88 46 / 0.4)'
        for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(o.x + (rnd(i + k) - 0.5) * z * 0.7, o.y + (rnd(i * 3 + k) - 0.5) * z * 0.7, 1.9, 0, 7); g.fill() }
        return
      }
      const a = 0.86 * o.on
      if (!reduced && Math.hypot(o.vx, o.vy) > 12) stamp(g, ink, o.n, o.x - o.vx * 0.05, o.y - o.vy * 0.05, z * o.s, o.r, a * 0.25)
      stamp(g, ink, o.n, o.x, o.y, z * o.s, o.r, a)
    })
  }

  // ------------------------------------------------ start
  size()
  if (keep.sheet && keep.ref) {
    sheet = scale(keep.sheet, keep.ref, P.s)
    if (keep.found) { const i = keep.sheet.e.indexOf(keep.found); if (i >= 0) pullOn = { e: sheet.e[i], l: sideLen(sheet, i) } }
    torn()
  } else fresh()
  bad = faults(sheet)
  if (st === 'hold' || st === 'turn' || st === 'lend' || st === 'over') seedField(1)
  offB.hidden = keep.burned
  if (sheet.e.some((e) => e.torn) || st !== 'tear') h1.classList.add('is-gone')
  if (st === 'turn') st = 'lend'
  if (keep.first) {
    keep.first = false
    const s = read()
    if (s && Date.now() - s.at > s.days * DAY) {
      // the old sheet, out of the vault again
      const b = P.s
      const k = Math.min(b.w, b.h * 1.2) * 0.9
      const v = s.pts.map((p) => [b.x + b.w / 2 + (p[0] - 0.5) * k, b.y + b.h / 2 + (p[1] - 0.5) * k * 0.84] as Pt)
      sheet = from(v, true, seed++)
      torn()
      bad = []
      seedField(1)
      h1.classList.add('is-gone')
      say('late')
      go('hold')
    } else {
      go('tear')
      say(s ? 'back' : 'tear')
    }
  } else {
    go(st)
    if (st === 'tear') { const f = bad[0]; if (h1.classList.contains('is-gone') && f) say(f.k); else if (f) say('tear'); else looked() }
  }
  const ro = new ResizeObserver(() => { const r = rm.getBoundingClientRect(); if (Math.round(r.width) !== P.W || Math.round(r.height) !== P.H) size() })
  ro.observe(rm)
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[e.length - 1].isIntersecting))
  io.observe(rm)
  time.also(time.frames((dt) => { if (seen) draw(dt) }))
  ctx.onEnd(() => {
    document.removeEventListener('keydown', passKey)
    keep.sheet = sheet
    keep.ref = P.s
    keep.found = pullOn?.e ?? null
    help?.stop()
    time.stop()
    ro.disconnect()
    io.disconnect()
    line?.stop()
    embers.stop()
    drip.stop()
    void root
  })
}

const body = (L: 'en' | 'pt-BR') => `
  <section class="tn-room" data-st="tear" aria-label="${T.h1[L]}">
    <canvas class="tn-cv" aria-hidden="true"></canvas>
    <div class="tn-pad"></div>
    <h1 class="tn-h">${T.h1[L]}</h1>
    <p class="tn-say" aria-hidden="true"></p>
    <p class="sr-only tn-sr" role="status"></p>
    <div class="tn-note"><b>${T.note[L]}</b><ul>${T.rule.map((r, i) => `<li style="--c:${['#e0912c', '#4f9cc4', '#e4442f'][i]}">${r[L]}</li>`).join('')}</ul></div>
    <div class="tn-sides"></div>
    <button type="button" class="tn-hot tn-act" hidden></button>
    <button type="button" class="tn-hot tn-off" aria-label="${T.off[L]}"></button>
    <button type="button" class="tn-hot tn-board" aria-label="${T.board[L]}"></button>
    <article class="tn-book" aria-label="${T.book[L]}" hidden></article>
  </section>`

export const view = () => {
  setHere(...HERE)
  const s = read()
  const keep: Keep = { st: 'tear', sheet: null, ref: null, time: 0, burned: false, wetLoose: false, frame: s?.pts ?? null, saved: null, first: true, found: null }
  return scpPage({ id: '033', body, mount: (ctx) => mount(ctx, keep), file: FILE, ours: OURS })
}
void GONE
