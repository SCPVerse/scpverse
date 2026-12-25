// "Bees", a tale: the first one on the site, at #/tale/bees. A diary handed over in its modified version: every
// leaf is covered in black marker except for one opening in the shape of a bee, and only what fits in it can be read.
// This file is the leaf on the table, the opening and the order of the story. Words: pvbees-words.ts. Handwriting:
// pvbees-hand.ts. Drawings and marker: pvbees-art.ts. Sound: pvbees-sound.ts.
import './pvbees.css'
import { room } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { reducedMotion } from '../../ui/calm'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { setPageScene } from '../../audio/sound'
import type { Lang } from '../../i18n'
import { centre, lay, letter, line, LEAD, plain, seeded, write, type Pt, type Word } from './pvbees-hand'
import { ART, bee, board, cut, DESK, inside, MAN, mark, paper, pull, pulls, sketch, speck, swarm, type Hole } from './pvbees-art'
import { CAP, HERE, LAST, LAST2, LEAVES, ORDER, SEE, T, type LeafId, type Say } from './pvbees-words'
import * as A from './pvbees-sound'

interface Save { leaf: number; n: number; read: string[]; trails: Record<string, number[]> }
interface Past { x: number; y: number; rot: number; trails: Record<string, number[]> }
const SAVE = 'pvbees.save', PAST = 'pvbees.past'
const fresh = (): Save => ({ leaf: 0, n: 0, read: [], trails: {} })

interface Frag { say: Say; words: Word[]; text: string; read: boolean; shown: boolean; born: number; box: [number, number, number, number] }
interface Mate extends Hole { i: number; goal: Hole | null; since: number }
interface Thing { id: 'phone' | 'tv'; dwell: number; at: 'new' | 'seen' | 'gone' | 'bees' }
interface Walk { p: Pt[]; i: number; frag: Frag | null; hold: number; quick: boolean }

export const view = () => {
  setHere(...HERE)
  return room('pv-bees', T.title, mount)
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2)

function mount(main: HTMLElement, L: Lang, onEnd: (f: () => void) => void) {
  const calm = reducedMotion()
  let save = getNote<Save>(SAVE, fresh())
  if (typeof save.leaf !== 'number' || !ORDER[save.leaf] || !Array.isArray(save.read) || typeof save.trails !== 'object') save = fresh()
  let past = getNote<Past | null>(PAST, null)
  if (past && (typeof past.x !== 'number' || typeof past.trails !== 'object')) past = null
  const credit = T.credit[L].replace('{a}', '<b>Akumeoy</b>').replace('{l}', '<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>').replace('“Bees”', '<a href="https://scp-wiki.wikidot.com/bees" target="_blank" rel="noopener">“Bees”</a>')
  const from = `<p class="pvb-from">${T.from[L].replace('{a}', 'Akumeoy').replace('{l}', '<span>CC BY-SA 3.0</span>').replace('“Bees”', '<a href="https://scp-wiki.wikidot.com/bees" target="_blank" rel="noopener">“Bees”</a>')}</p>`
  main.innerHTML = `<section class="pvb" aria-labelledby="pvb-h"><h1 id="pvb-h" class="sr-only">${esc(T.title[L])}</h1>
    <div class="pvb-stage" tabindex="0" role="group" aria-label="${esc(T.stage[L])}">
      <div class="pvb-sheet"><i class="pvb-shade" aria-hidden="true"></i><canvas aria-hidden="true"></canvas></div>
      <button type="button" class="pvb-walk">${esc(T.walk[L])}</button>
      <button type="button" class="pvb-corner" hidden><span></span></button>
    </div>
    <div class="pvb-slip" hidden></div>
    <p class="sr-only pvb-live" aria-live="polite"></p></section>
    <p class="pvb-credit">${credit}</p>`
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const root = $('.pvb'), stage = $('.pvb-stage'), sheet = $('.pvb-sheet'), shade = $('.pvb-shade'), cv = $('canvas') as unknown as HTMLCanvasElement
  const corner = $<HTMLButtonElement>('.pvb-corner'), slip = $('.pvb-slip'), live = $('.pvb-live')
  const c = cv.getContext('2d')!
  const layer = () => { const k = document.createElement('canvas'); return { k, c: k.getContext('2d')! } }
  const under = layer(), black = layer(), shine = layer(), floor = layer()

  let gone = false
  const timers = new Set<number>()
  const later = (ms: number, f: () => void) => { const n = window.setTimeout(() => { timers.delete(n); if (!gone) f() }, ms); timers.add(n) }

  // ---------------------------------------------------------------- read aloud, one thing at a time
  const queue: string[] = []
  let speaking = false
  const say = (t: string) => {
    if (queue[queue.length - 1] === t) return
    queue.push(t)
    if (!speaking) tell()
  }
  const tell = () => {
    const t = queue.shift()
    speaking = !!t
    if (!t) return
    live.textContent = t
    later(700 + t.length * 38, tell)
  }

  // ---------------------------------------------------------------- the leaf
  let tall = false, W = 900, H = 600, S = 1, ox = 0, oy = 0, D = 1
  let id: LeafId = ORDER[save.leaf]
  let frags: Frag[] = []
  let t = 0
  const pos = (say: Say) => (tall ? say.tall : say.wide)
  const place = (a: [number, number, number], b: [number, number, number]) => (tall ? a : b)
  const put: Partial<Record<LeafId, { art: string; tall: [number, number, number]; wide: [number, number, number] }[]>> = {
    m17: [{ art: 'boxes', tall: [172, 262, 1], wide: [530, 130, 1.95] }],
    m20: [{ art: 'arm', tall: [36, 126, 1], wide: [70, 190, 1.35] }, { art: 'sup', tall: [196, 376, 0.98], wide: [550, 120, 1.85] }],
    m22: [{ art: 'window', tall: [116, 384, 0.62], wide: [545, 84, 1.6] }],
    m32: [{ art: 'phone', tall: [26, 92, 1.05], wide: [100, 218, 1.7] }, { art: 'tv', tall: [186, 312, 0.94], wide: [540, 100, 1.9] }],
    her: [{ art: 'her', tall: [32, 214, 1.2], wide: [190, 222, 1.12] }, { art: 'mirror', tall: [176, 206, 1.14], wide: [540, 80, 2.05] }],
    again: [{ art: 'bed', tall: [30, 220, 1], wide: [510, 150, 1.2] }],
  }
  const at = (art: string) => { const p = put[id]!.find((q) => q.art === art)!; const [x, y, k] = place(p.tall, p.wide); return { x, y, k, w: ART[art].w * k, h: ART[art].h * k } }

  // what each leaf remembers while it is on the table
  let stings: Pt[] = [], stung = 0
  let things: Thing[] = []
  let eaten = false
  let gather = 0
  const mole = { x: 0, y: 0, got: false, a: 0 }
  let seenArt = new Set<string>()
  let up = false
  let trail: number[] = []
  // the blank leaf
  let ink: Pt[] = [], letters: { s: Pt[][]; w: number; x: number; y: number; a: number; born: number }[] = [], inkLen = 0, settled = 0, wrote = ''
  // the cover being filled in
  let plan: [Pt, Pt][] = [], pulled = 0, off = 0

  const covered = () => id !== 'blank' && id !== 'close'
  const frag = (k: string) => frags.find((f) => f.say.id === k)

  // notes from the Foundation are typed on a white strip
  const NOTE = '600 15px Archivo, sans-serif'
  const typed = (text: string, x: number, y: number, w: number): Word[] => {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = NOTE
    let cx = 0, cy = 0
    const out = text.split(' ').map((word) => {
      const m = c.measureText(word).width
      if (cx && cx + m > w - 16) { cx = 0; cy += 19 }
      const o: Word = { text: word, g: [], x: x + 8 + cx, y: y + 16 + cy, w: m, cut: false, seen: 0 }
      cx += m + 4.4
      return o
    })
    c.restore()
    return out
  }
  const make = (s: Say): Frag => {
    const [x, y, w] = pos(s), text = s.t[L]
    const words = s.note ? typed(text, x, y, w) : lay(text, x, y, w, s.size, s.id.charCodeAt(0) + text.length)
    if (s.rot) for (const q of words) for (const g of q.g) for (const l of g.s) for (const p of l) { const a = p[0] + q.x + g.x - x, b = p[1] + q.y - y; p[0] = a * Math.cos(s.rot) - b * Math.sin(s.rot) + x - q.x - g.x; p[1] = a * Math.sin(s.rot) + b * Math.cos(s.rot) + y - q.y }
    const xs = words.flatMap((q) => [q.x, q.x + q.w]), ys = words.map((q) => q.y)
    return { say: s, words, text: plain(text), read: false, shown: !s.late, born: -1, box: [Math.min(...xs), Math.min(...ys) - 17, Math.max(...xs), Math.max(...ys) + 6] }
  }
  const mid = (f: Frag, w: Word): Pt => {
    const [x, y] = centre(w)
    if (!f.say.rot) return [x, y]
    const [a, b] = pos(f.say), p = x - a, q = y - b
    return [a + p * Math.cos(f.say.rot) - q * Math.sin(f.say.rot), b + p * Math.sin(f.say.rot) + q * Math.cos(f.say.rot)]
  }

  function strip(k: CanvasRenderingContext2D, f: Frag, faint = false) {
    const [a, b, d, e] = f.box
    k.save()
    if (faint) { k.strokeStyle = 'rgb(150 146 176 / 0.4)'; k.lineWidth = 1; k.strokeRect(a - 8, b + 1, d - a + 16, e - b) }
    else { k.fillStyle = 'rgb(120 80 0 / 0.25)'; k.fillRect(a - 6, b + 3, d - a + 16, e - b); k.fillStyle = '#fffdf6'; k.fillRect(a - 8, b + 1, d - a + 16, e - b) }
    k.fillStyle = faint ? 'rgb(150 146 176 / 0.5)' : '#1d2a3a'
    k.font = NOTE
    f.words.forEach((w) => k.fillText(w.text, w.x, w.y))
    k.restore()
  }
  const scratched = (k: CanvasRenderingContext2D, f: Frag, u = 1) => { write(k, f.words, { color: '#fff3b8', width: 5.4 }, u); write(k, f.words, { color: '#5a3d10', width: 2 }, u) }

  /** What lies under the black: paper, drawings, everything already written. */
  function bake() {
    const k = under.c
    k.setTransform(D * S, 0, 0, D * S, 0, 0)
    if (id === 'cover' || id === 'close') board(k, W, H)
    else paper(k, W, H, id === 'ifs' ? 1 : 0)
    if (id === 'cover' || id === 'close') {
      // the label, glued by whoever sold it
      const [x, y, w] = place([78, 436, 226], [330, 432, 300])
      k.fillStyle = '#fffaf0'; k.fillRect(x, y, w, 50)
    }
    for (const p of put[id] ?? []) {
      if (p.art === 'her' || things.some((q) => q.id === p.art && (q.at === 'gone' || q.at === 'bees'))) continue
      const [x, y, s] = place(p.tall, p.wide)
      sketch(k, ART[p.art], x, y, s)
    }
    // where the visitor walked the last time
    const old = past?.trails[id]
    if (old && covered()) {
      k.fillStyle = 'rgb(46 43 51 / 0.62)'
      for (let i = 2; i < old.length; i += 2) {
        const a: Pt = [old[i - 2] * W, old[i - 1] * H], b: Pt = [old[i] * W, old[i + 1] * H], d = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[1] - a[1], b[0] - a[0])
        for (let q = 0; q < d; q += 9) for (const e of [-1, 1]) {
          const u = (q + (e > 0 ? 4.5 : 0)) / d
          k.beginPath(); k.ellipse(a[0] + (b[0] - a[0]) * u - Math.sin(r) * 5 * e, a[1] + (b[1] - a[1]) * u + Math.cos(r) * 5 * e, 1.7, 1, r, 0, 7); k.fill()
        }
      }
    }
    for (const f of frags) if (f.shown && f.born < 0) f.say.note ? strip(k, f) : f.say.scratch ? scratched(k, f) : write(k, f.words)
    if (stings.length) for (const [x, y] of stings) {
      k.fillStyle = 'rgb(196 52 40 / 0.3)'; k.beginPath(); k.arc(x, y, 6.5, 0, 7); k.fill()
      k.fillStyle = '#7d1f1c'; k.beginPath(); k.arc(x, y, 2.1, 0, 7); k.fill()
    }
    if (eaten) {
      const f = frag('x')!, r = seeded(44)
      for (let i = 0; i < 15; i++) {
        const x = f.box[0] - 6 + r() * (f.box[2] - f.box[0] + 12), y = f.box[1] - 14 + r() * (f.box[3] - f.box[1] + 26), a = r() * 3
        k.fillStyle = 'rgb(240 160 20 / 0.55)'; k.beginPath(); k.ellipse(x, y, 7.6, 5.4, a, 0, 7); k.fill()
        k.fillStyle = DESK; k.beginPath(); k.ellipse(x, y, 5.6, 3.5, a, 0, 7); k.fill()
      }
    }
    dirty = true
  }
  function coat() {
    const k = black.c
    k.setTransform(D * S, 0, 0, D * S, 0, 0)
    k.clearRect(0, 0, W, H)
    if (!covered()) return
    const r = seeded(ORDER.indexOf(id) * 31 + 5)
    pulls(W, H, 700 + ORDER.indexOf(id) * 37).forEach(([a, b]) => pull(k, a, b, 21, r))
  }
  function ghost() {
    const k = shine.c
    k.setTransform(D * S, 0, 0, D * S, 0, 0)
    k.clearRect(0, 0, W, H)
    if (covered()) frags.filter((f) => f.read).forEach((f) => (f.say.note ? strip(k, f, true) : write(k, f.words, { color: '#a5a1bf', alpha: 0.5, width: 1.4 })))
  }

  function size() {
    const bar = parseFloat(getComputedStyle(document.body).paddingBottom) || 0
    const top = document.querySelector<HTMLElement>('.pv-bees .topbar')?.offsetHeight ?? 58
    stage.style.height = `${Math.max(430, innerHeight - bar - top)}px`
    const w = stage.clientWidth, h = stage.clientHeight, was = tall
    tall = w < 700 || w < h
    ;[W, H] = tall ? [360, 560] : [900, 600]
    S = tall ? Math.min((w - 16) / W, (h - 104) / H, 1.5) : Math.min((w - 90) / W, (h - 84) / H, 1.4)
    ox = (w - W * S) / 2
    oy = tall ? 10 : Math.max(16, (h - H * S - 52) / 2)
    D = Math.min(2, devicePixelRatio || 1)
    cv.width = w * D; cv.height = h * D
    for (const l of [under, black, shine, floor]) { l.k.width = Math.ceil(W * S * D); l.k.height = Math.ceil(H * S * D) }
    shade.style.cssText = `left:${ox}px;top:${oy}px;width:${W * S}px;height:${H * S}px`
    root.style.setProperty('--x', `${ox}px`); root.style.setProperty('--y', `${oy}px`); root.style.setProperty('--w', `${W * S}px`); root.style.setProperty('--h', `${H * S}px`)
    root.classList.toggle('is-tall', tall)
    return was !== tall
  }

  // ---------------------------------------------------------------- the openings
  const K = () => (tall ? 1 : 1.12)
  const hole: Hole = { x: 0, y: 0, rot: 0, k: 1 }
  let mates: Mate[] = []
  const home = (i: number): Pt => { const a = i * 2.4 + 0.5, r = (tall ? 92 : 128) + (i % 3) * 20; return [Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.86] }
  const addMate = (x = hole.x, y = hole.y) => mates.push({ i: mates.length, x, y, rot: 0, k: 0.02, goal: null, since: t })

  // ---------------------------------------------------------------- the hand
  let held = false, hover = false, stuckOn = save.leaf > 0, key: Record<string, boolean> = {}
  let aim: Pt | null = null
  let lag: Pt = [0, 0], lagT = 0
  let still = 0, speed = 0, vx = 0, vy = 0, released = 0
  let walk: Walk | null = null
  const toLeaf = (e: PointerEvent): Pt => {
    const r = stage.getBoundingClientRect()
    // a finger must not lie on what is being read: the opening stands above it
    const lift = e.pointerType === 'mouse' ? 0 : 86
    return [clamp((e.clientX - r.left - ox) / S, 6, W - 6), clamp((e.clientY - r.top - oy - lift) / S, 6, H - 6)]
  }
  const grab = (p: Pt) => { lag = [hole.x - p[0], hole.y - p[1]]; lagT = calm ? 0 : 1; aim = p; walk = null }
  const wake = () => { if (!stuckOn) { stuckOn = true; root.classList.add('is-on'); if (id === 'cover') { slip.classList.add('is-off'); sheet.style.translate = ''; A.lift(); later(500, () => (slip.hidden = true)) } } }
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button') || turning || e.button > 0) return
    try { stage.setPointerCapture(e.pointerId) } catch { /* the finger is already gone */ }
    held = true
    wake()
    grab(toLeaf(e))
  })
  stage.addEventListener('pointermove', (e) => {
    if (turning) return
    if (held) { aim = toLeaf(e); return }
    if (e.pointerType !== 'mouse') return
    if ((e.target as Element).closest('button')) return void (hover = false)
    const p = toLeaf(e)
    // the first time it has to be touched; from then on it goes where the hand goes
    if (!stuckOn) { if (!inside({ ...hole, k: hole.k * 1.15 }, p[0], p[1])) return; wake(); grab(p) }
    if (!hover || walk || !aim) grab(p)
    hover = true
    aim = p
  })
  const drop = () => { if (held) released = t; held = false; if (!hover) aim = null }
  stage.addEventListener('pointerup', (e) => { drop(); if (e.pointerType !== 'mouse') aim = null })
  stage.addEventListener('pointercancel', () => { drop(); aim = null })
  stage.addEventListener('pointerleave', () => { if (!held) { hover = false; aim = null } })
  const ARROW = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']
  const mineKeys = () => { const a = document.activeElement; return (!a || a === document.body || a === main || stage.contains(a)) && !document.querySelector('.gate:not([hidden]), dialog[open]') }
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !mineKeys()) return
    if (ARROW.includes(e.key)) { e.preventDefault(); wake(); key[e.key] = true; walk = null; aim = null; hover = false }
    else if (e.key === 'Enter' && !(document.activeElement instanceof HTMLButtonElement) && !e.repeat) { e.preventDefault(); go() }
  }
  const offKey = (e: KeyboardEvent) => { delete key[e.key] }
  const noKeys = () => (key = {})
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', offKey); window.addEventListener('blur', noKeys)
  $('.pvb-walk').addEventListener('click', () => go())

  // ---------------------------------------------------------------- it walks by itself: along what is still unread, or to what has to be looked at
  const along = (f: Frag, rest = false): Pt[] => {
    const p: Pt[] = []
    const from = rest ? Math.max(0, f.words.findIndex((w) => w.seen < 0.1)) : 0
    f.words.forEach((w, i) => { if (i < from) return; const m = mid(f, w); if (i > from && Math.abs(f.words[i - 1].y - w.y) > 9) p.push([NaN, 0]); p.push(m) })
    // the last word of a line is read before the opening goes down
    return p
  }
  const spot = (): Pt[] | null => {
    if (id === 'm20' && stings.length < 5) { const a = at('arm'); return [[a.x + a.w * 0.25, a.y + a.h * 0.5], [a.x + a.w * 0.62, a.y + a.h * 0.5]] }
    if (id === 'm20' && !seenArt.has('sup')) { const a = at('sup'); return [[a.x + a.w * 0.5, a.y + a.h * 0.25], [a.x + a.w * 0.5, a.y + a.h * 0.7]] }
    if (id === 'm22' && !seenArt.has('window')) { const a = at('window'); return [[a.x + a.w * 0.3, a.y + a.h * 0.3], [a.x + a.w * 0.7, a.y + a.h * 0.6]] }
    if (id === 'm32') for (const q of things) if (q.at !== 'bees') { const a = at(q.id), m: Pt = [a.x + a.w / 2, a.y + a.h / 2]; return q.at === 'gone' ? [m] : [m, [clamp(m[0] + (m[0] < W / 2 ? 1 : -1) * (a.w / 2 + 70), 20, W - 20), m[1]], m] }
    if (id === 'her' && !seenArt.has('her')) { const a = at('her'); return [[a.x + a.w / 2, a.y + a.h * 0.25], [a.x + a.w / 2, a.y + a.h * 0.7]] }
    if (id === 'her' && !frag('b')!.shown) { const a = at('mirror'); return [[a.x + a.w / 2, a.y + a.h / 2]] }
    if (id === 'again' && !mole.got) { const a = at('bed'); return [[a.x + a.w * 0.45, a.y + a.h * 0.45]] }
    if (id === 'blank' && !settled) { const p: Pt[] = []; for (let i = 0; i <= 12; i++) p.push([W * (0.14 + 0.72 * (i / 12)), H * 0.42 + Math.sin(i * 0.9) * 34]); return p }
    return null
  }
  function go(quiet = false) {
    if (turning) return
    wake()
    // by itself it goes to the nearest thing that is unread; when it is asked to, it keeps the order of the page
    const far = (f: Frag) => Math.hypot(Math.max(f.box[0] - hole.x, 0, hole.x - f.box[2]), Math.max(f.box[1] - hole.y, 0, hole.y - f.box[3]))
    const open = frags.filter((q) => q.shown && !q.read && !q.say.free)
    const f = (quiet ? open.sort((a, b) => far(a) - far(b))[0] : open[0]) ?? (quiet ? undefined : frags.find((q) => q.shown && !q.read))
    aim = null
    if (f) walk = { p: along(f, quiet), i: 0, frag: f, hold: 0, quick: true }
    else {
      const p = spot()
      if (p) walk = { p, i: 0, frag: null, hold: 0, quick: true }
      else if (up) { walk = { p: [[W - 84, H - 60]], i: 0, frag: null, hold: 0, quick: true }; if (!quiet) corner.focus({ preventScroll: true }) }
    }
  }
  function stepWalk(dt: number) {
    if (!walk) return
    const w = walk
    if (w.hold > 0) return void (w.hold -= dt)
    let p = w.p[w.i]
    if (!p) { walk = null; return }
    if (Number.isNaN(p[0])) { w.i++; w.quick = true; return }
    let run = (w.quick ? 420 : id === 'blank' ? 170 : tall ? 118 : 132) * dt
    // calm: from word to word, without gliding
    if (calm) { hole.x = p[0]; hole.y = p[1]; w.i++; w.quick = false; w.hold = 0.34; if (id === 'blank') inkPath(); return end(w) }
    for (;;) {
      const dx = p[0] - hole.x, dy = p[1] - hole.y, d = Math.hypot(dx, dy)
      if (d > run) { hole.x += (dx / d) * run; hole.y += (dy / d) * run; return }
      hole.x = p[0]; hole.y = p[1]; run -= d; w.i++
      if (w.quick) { w.quick = false; w.hold = 0.3; return end(w) }
      p = w.p[w.i]
      if (!p) { w.hold = 0.35; return end(w) }
      if (Number.isNaN(p[0])) { w.hold = 0.22; return }
      if (!w.frag && id !== 'blank') { w.hold = 0.9; w.quick = true; return }
    }
  }
  const end = (w: Walk) => {
    if (w.i < w.p.length) return
    // whatever the walk passed over too fast counts as read: it was under the opening
    if (w.frag && !w.frag.read) got(w.frag)
    walk = null
  }

  // ---------------------------------------------------------------- the story
  function show(k: string, wait = 0) {
    const f = frag(k)
    if (!f || f.shown) return
    f.shown = true
    if (calm || f.say.note) { f.born = -1; return bake() }
    f.born = t + wait
    cap(CAP.pencil, pan(f.box[0]))
    if (f.say.scratch) later(wait * 1000, A.scratch)
  }
  const pan = (x: number) => clamp((x / W) * 2 - 1, -1, 1) * 0.8
  function got(f: Frag) {
    f.read = true
    if (!save.read.includes(f.say.id)) save.read.push(f.say.id)
    keep()
    say(f.text)
    ghost()
    after(f)
  }
  function after(f: Frag, quiet = false) {
    if (id === 'ifs' && f.say.id[0] === 'q') {
      if (!quiet) {
        const w = f.words[f.words.length - 1]
        addMate(...mid(f, w))
        save.n = mates.length
        A.loose(mates.length, pan(w.x)); cap(CAP.swarm, pan(w.x))
        if (mates.length < 3) say(SEE.more[L])
      }
      if (frags.filter((q) => q.read && q.say.id[0] === 'q').length >= 5 && !frag('k')!.shown) { show('k', 0.5); if (!quiet) later(900, () => { A.lock(0.3); cap(CAP.door) }) }
    }
    if (id === 'again') { if (f.say.id === 'b') show('c', 0.4); if (f.say.id === 'c') show('z', 0.8) }
    done()
  }
  function done() {
    if (up || turning) return
    const need = id === 'ifs' ? frags.filter((f) => f.say.id === 'k') : id === 'blank' || id === 'close' ? [] : frags.filter((f) => !f.say.free)
    const ok = id === 'blank' ? settled > 0 && t > settled : id === 'close' ? false : need.every((f) => f.read)
    if (!ok) return
    up = true
    corner.hidden = false
    corner.querySelector('span')!.textContent = (id === 'cover' ? T.open : id === 'blank' ? T.shut : T.turn)[L]
    A.lift()
    say(T.up[L])
  }
  const keep = () => setNote(SAVE, save)

  function hooks(dt: number) {
    const near = (a: { x: number; y: number; w: number; h: number }, m = 0) => hole.x > a.x - m && hole.x < a.x + a.w + m && hole.y > a.y - m && hole.y < a.y + a.h + m
    const look = (art: string, k: keyof typeof SEE) => { if (!seenArt.has(art) && near(at(art), -12)) { seenArt.add(art); say(SEE[k][L]) } }
    if (id === 'm17') look('boxes', 'boxes')
    if (id === 'm20') {
      const a = at('arm')
      if (near(a, 6)) {
        look('arm', 'arm')
        stung += dt
        if (stings.length < 5 && stung > 0.42) {
          const x = clamp(hole.x + (stings.length % 2 ? 9 : -7) * a.k, a.x + 26 * a.k, a.x + 200 * a.k), y = a.y + (46 + ((stings.length * 7) % 15) - 6) * a.k
          if (stings.every(([p]) => Math.abs(p - x) > 13 * a.k) || stung > 0.95) {
            const free = stings.some(([p]) => Math.abs(p - x) < 9 * a.k) ? clamp(x + (stings.length - 2) * 17 * a.k, a.x + 26 * a.k, a.x + 210 * a.k) : x
            stings.push([free, y]); stung = 0
            A.prick(pan(free))
            bake()
            if (stings.length === 5) { save.read.push('*sting'); show('b', 0.6) }
          }
        }
      }
      look('sup', 'sup')
      if (seenArt.has('sup') && !frag('e')!.shown) { save.read.push('*sup'); show('e', 0.5) }
    }
    if (id === 'm22') { look('window', 'snow'); if (seenArt.has('window') && !frag('n')!.shown) { save.read.push('*snow'); later(900, () => show('n')) } }
    if (id === 'm32') for (const q of things) {
      const a = at(q.id), here = near(a, -4)
      if (q.at === 'new' && here && (q.dwell += dt) > 0.45) { q.at = 'seen'; say(SEE[q.id][L]) }
      if (q.at === 'seen' && !near(a, 34)) {
        q.at = 'gone'
        bake()
        cap(CAP.buzz, pan(a.x + a.w / 2))
        // the others know before he does
        mates.slice(q.id === 'phone' ? 0 : 3, q.id === 'phone' ? 3 : 6).forEach((m, i) => (m.goal = { x: a.x + a.w * (0.2 + i * 0.3), y: a.y + a.h * (0.3 + (i % 2) * 0.4), rot: i, k: 0.42 }))
      }
      if (q.at === 'gone' && here) {
        q.at = 'bees'
        say(SEE[q.id === 'phone' ? 'phone2' : 'tv2'][L])
        show(q.id === 'phone' ? 'p' : 'w', 0.3)
        if (q.id === 'tv') show('n')
        if (things.every((z) => z.at === 'bees')) later(calm ? 0 : 1500, () => { if (id === 'm32') { show('x'); eaten = true; bake() } })
      }
    }
    if (id === 'her') {
      look('her', 'her')
      const a = at('mirror'), m: Pt = [a.x + a.w / 2, a.y + a.h * 0.476]
      if (!gather && Math.hypot(hole.x - m[0], hole.y - m[1]) < 74 * a.k) {
        if ((stung += dt) > 0.7) {
          gather = t
          while (mates.length < MAN.length) addMate()
          mates.forEach((q, i) => { const g = MAN[i % MAN.length]; q.goal = { x: m[0] + g[0] * a.k * 1.05, y: m[1] + g[1] * a.k * 1.05, rot: g[2], k: 0.46 * a.k / 1.14 } })
          say(SEE.mirror[L])
          show('b', 1.4)
        }
      }
    }
    if (id === 'again') {
      const a = at('bed')
      look('bed', 'body')
      if (!mole.got) {
        const dx = mole.x - hole.x, dy = mole.y - hole.y, d = Math.hypot(dx, dy) || 1, by = near(a, 46)
        if (by && still > 0.75) {
          const s = Math.min(d, 74 * dt)
          mole.x -= (dx / d) * s; mole.y -= (dy / d) * s; mole.a = Math.atan2(-dy, -dx)
          if (d < 12) { mole.got = true; save.read.push('*mole'); keep(); say(SEE.mole[L]); cap(CAP.still); show('b', 0.9) }
        } else if (d < 104 * K()) {
          // it runs from where people look
          const s = Math.min(420, 90 + speed * 1.15) * dt * (1.3 - d / 210)
          let nx = mole.x + (dx / d) * s * 1.7, ny = mole.y + (dy / d) * s
          if (nx < 16 || nx > W - 16) ny += (hole.y > a.y + a.h / 2 ? -1 : 1) * s * 1.4
          nx = clamp(nx, 14, W - 14); ny = clamp(ny, a.y - 34, a.y + a.h + 20)
          if (Math.hypot(nx - hole.x, ny - hole.y) < 50) nx = hole.x > W / 2 ? hole.x - 118 * K() : hole.x + 118 * K()
          mole.a = Math.atan2(ny - mole.y, nx - mole.x); mole.x = nx; mole.y = ny
        }
      }
    }
    if (id === 'blank') { inkPath(); script(dt) }
    if (id === 'close') fill(dt)
  }

  // ---------------------------------------------------------------- the last sentence: whoever walks, writes
  const inkPath = () => {
    // not while it is still coming to the hand: only what the hand draws is written
    if (settled || !stuckOn || (aim && lagT > 0)) return
    if (!wrote && !aim && !walk && !Object.keys(key).length) return void (ink = [])
    const p = ink[ink.length - 1]
    if (!p) return void ink.push([hole.x, hole.y])
    const d = Math.hypot(hole.x - p[0], hole.y - p[1])
    if (d < 5) return
    for (let i = 1, n = Math.ceil(d / 5); i <= n; i++) ink.push([p[0] + ((hole.x - p[0]) * i) / n, p[1] + ((hole.y - p[1]) * i) / n])
  }
  const SZ = () => (tall ? 1.55 : 2.3)
  const last = () => (past ? LAST2 : LAST)[L]
  let nextAt = 0
  function script(dt: number) {
    const text = last()
    if (!settled && wrote.length < text.length && t > nextAt) {
      // the pencil is always a little behind the bee
      const i = Math.floor(inkLen / 5), tail = ink.length - i
      if (tail > 15) {
        const ch = text[wrote.length], z = SZ()
        if (ch !== ' ') {
          const l = letter(ch, seeded(wrote.length * 97 + 13)), a = ink[i], b = ink[Math.min(ink.length - 1, i + 4)]
          let r = Math.atan2(b[1] - a[1], b[0] - a[0])
          // never upside down
          if (r > Math.PI / 2) r -= Math.PI; if (r < -Math.PI / 2) r += Math.PI
          letters.push({ s: l.s.map((q) => q.map(([x, y]) => [x * z, y * z] as Pt)), w: l.w * z, x: a[0], y: a[1], a: r * 0.6, born: t })
          inkLen += l.w * z + 3.4
        } else inkLen += 12 * z * 0.7
        wrote += ch
        nextAt = t + 0.14
        A.mix.pencil(1, pan(ink[i][0]))
      } else A.mix.pencil(0)
    } else if (!settled && wrote.length >= text.length) {
      settled = t + (calm ? 0.1 : 0.7)
      A.mix.pencil(0)
    }
    if (settled && t > settled) {
      if (!settledSaid) { settledSaid = true; say(last()); line0 = straight() }
      const u = calm ? 1 : Math.min(1, (t - settled) / 1.5), e = ease(u)
      letters.forEach((l, i) => { const g = line0[i]; if (u < 1 || dt) { l.x += (g[0] - l.x) * (u >= 1 ? 1 : e * 0.2); l.y += (g[1] - l.y) * (u >= 1 ? 1 : e * 0.2); l.a *= u >= 1 ? 0 : 1 - e * 0.2 } })
      if (u >= 1) done()
    }
  }
  let settledSaid = false, line0: Pt[] = []
  const straight = (): Pt[] => {
    const text = last(), z = SZ(), out: Pt[] = []
    let x = 0, i = 0
    for (const ch of text) { if (ch === ' ') { x += 7.4 * z; continue } out.push([x, 0]); x += letters[i++].w + 1.6 * z }
    const y = H * (past ? 0.56 : 0.44)
    return out.map(([a]) => [a + (W - x) / 2, y])
  }

  // ---------------------------------------------------------------- the cover: he paints round whoever is standing there
  function fill(dt: number) {
    if (off) return
    const r = seeded(913 + Math.floor(pulled))
    const before = pulled
    if (t > 1.1) pulled = Math.min(plan.length, pulled + dt * (calm ? 14 : 5.2))
    for (let i = Math.floor(before); i < Math.floor(pulled); i++) pull(black.c, plan[i][0], plan[i][1], 21, r)
    const on = pulled < plan.length && t > 1.1
    A.mix.marker(on ? 0.5 + 0.5 * Math.abs(Math.sin(pulled * Math.PI)) : 0, on ? Math.sin(pulled * Math.PI) * 0.6 : 0)
    if (pulled >= plan.length && !held && still > 0.8 && !walk) {
      // it goes, and the place stays clean
      hole.x = clamp(hole.x, 70, W - 70); hole.y = clamp(hole.y, 66, H - 66)
      off = t
      mark(black.c, hole)
      root.classList.add('is-over')
      const trails = Object.fromEntries(Object.entries(save.trails))
      setNote(PAST, { x: hole.x / W, y: hole.y / H, rot: hole.rot, trails } satisfies Past)
      save = fresh(); keep()
      A.leave(); cap(CAP.off, 0.6); say(SEE.left[L])
      later(calm ? 700 : 2700, finish)
    }
  }
  function finish() {
    slip.innerHTML = `<h2>${esc(T.title[L])}</h2><p>${esc(T.end[L])}</p><p>${esc(T.end2[L])}</p><p>${esc(T.end3[L])}</p><button type="button">${esc(T.back[L])}</button>${from}`
    slip.hidden = false
    slip.className = `pvb-slip is-end${tall ? ' is-low' : hole.x < W * 0.56 ? ' is-right' : ''}`
    clear()
    slip.querySelector('button')!.addEventListener('click', () => {
      past = getNote<Past | null>(PAST, null)
      stuckOn = false
      root.classList.remove('is-on', 'is-over')
      turnTo(0)
      stage.focus({ preventScroll: true })
    })
    focusEnd(slip)
  }

  /** The slip never lies on the bee: on a phone the whole diary moves out from under it. */
  function clear() {
    sheet.style.translate = ''
    if (!tall) return
    const top = slip.offsetTop, low = top + slip.offsetHeight, y = oy + hole.y * S, up = top > stage.clientHeight - low, r = 74 * S
    const a = up ? 0 : low, b = up ? top : stage.clientHeight
    if (up ? y + r > b : y - r < a) sheet.style.translate = `0 ${Math.round((a + b) / 2 - y)}px`
  }

  // ---------------------------------------------------------------- one leaf after another
  let turning = false
  corner.addEventListener('click', () => { if (up && !turning) turnTo(ORDER.indexOf(id) + 1) })
  function turnTo(n: number) {
    turning = true
    // what was not said yet is said in one go: turning the leaf never loses a sentence
    if (queue.length > 1) queue.push(queue.splice(0).filter((q) => q !== T.up[L]).join(' '))
    held = hover = false
    aim = walk = null
    corner.hidden = true
    if (n) save.trails[id] = trail.slice(0, 120)
    A.turn(); A.mix.buzz(0); A.mix.pencil(0); A.mix.marker(0)
    sheet.classList.add('is-turn')
    slip.classList.add('is-off')
    later(calm ? 160 : 420, () => {
      sheet.style.translate = ''
      save.leaf = n; save.read = []
      if (n) keep()
      load(ORDER[n])
      sheet.classList.remove('is-turn')
      sheet.classList.add('is-in')
      later(calm ? 40 : 380, () => { sheet.classList.remove('is-in'); turning = false })
    })
  }
  function load(leaf: LeafId, back: string[] = []) {
    id = leaf
    root.dataset.leaf = leaf
    t = 0; still = released = 0
    frags = (LEAVES[leaf] ?? []).map(make)
    if (leaf === 'm17' && past) frag('r')!.shown = true
    stings = []; stung = 0; eaten = false; gather = 0; up = false; trail = []; seenArt = new Set()
    things = leaf === 'm32' ? (['phone', 'tv'] as const).map((k) => ({ id: k, dwell: 0, at: 'new' })) : []
    ink = []; letters = []; inkLen = 0; settled = 0; wrote = ''; settledSaid = false
    plan = leaf === 'close' ? pulls(W, H) : []; pulled = 0; off = 0
    Object.assign(mole, { got: false, a: 0 })
    if (leaf === 'again') { const a = at('bed'); mole.x = a.x + a.w * 0.6; mole.y = a.y + a.h * 0.5 }
    hole.k = K(); hole.rot = 0
    if (leaf === 'cover') {
      const p = past ? [past.x * W, past.y * H, past.rot] : [...place([206, 352, -0.38], [560, 300, -0.38])]
      ;[hole.x, hole.y, hole.rot] = p
      mates = []
      slip.innerHTML = `<h2>${esc(T.title[L])}</h2><p>${esc((past ? T.again : T.slip)[L])}</p><p>${esc((past ? T.again2 : T.slip2)[L])}</p>${from}`
      slip.className = !past ? 'pvb-slip' : tall ? (past.y < 0.5 ? 'pvb-slip is-low' : 'pvb-slip') : past.x < 0.56 ? 'pvb-slip is-right' : 'pvb-slip'
      slip.hidden = false
      if (!past && tall) hole.y = clamp((slip.offsetTop + slip.offsetHeight - oy) / S + 82, 352, H - 62)
      else clear()
      up = false
    } else {
      slip.hidden = true
      if (!hole.x || !covered()) [hole.x, hole.y] = covered() ? [W * 0.5, H * 0.3] : [W * 0.5, H * 0.5]
    }
    if (['ifs', 'blank', 'close', 'm17', 'm20', 'm22'].includes(leaf)) mates = []
    if (['m32', 'her', 'again'].includes(leaf)) while (mates.length < (save.n || 5)) addMate()
    if (leaf === 'ifs') save.n = 0
    mates.forEach((m) => (m.goal = null))
    // coming back to a leaf that was half read (another language, another day)
    if (back.length) {
      if (back.includes('*sting')) { const a = at('arm'); stings = [0.2, 0.32, 0.43, 0.55, 0.66].map((u, i) => [a.x + a.w * u, a.y + (40 + ((i * 7) % 15)) * a.k]); frag('b')!.shown = true }
      if (back.includes('*sup')) { seenArt.add('sup'); frag('e')!.shown = true }
      if (back.includes('*snow')) { seenArt.add('window'); frag('n')!.shown = true }
      if (back.includes('*mole')) { mole.got = true; frag('b')!.shown = true }
      if (leaf === 'm32' && back.includes('p')) { things[0].at = 'bees'; frag('p')!.shown = true }
      if (leaf === 'm32' && back.includes('w')) { things[1].at = 'bees'; frag('w')!.shown = frag('n')!.shown = true }
      if (leaf === 'm32' && things.every((q) => q.at === 'bees')) { frag('x')!.shown = eaten = true }
      if (leaf === 'her' && back.includes('b')) frag('b')!.shown = true
      if (leaf === 'ifs') for (const k of back) if (k[0] === 'q') addMate()
      for (const f of frags) if (back.includes(f.say.id)) { f.read = f.shown = true }
      for (const f of frags) if (f.read) after(f, true)
      frags.forEach((f) => (f.born = -1))
    }
    bake(); coat(); ghost()
    if (leaf === 'blank') say(SEE.blank[L])
    if (leaf === 'close') { say(SEE.paint[L]); cap(CAP.marker) }
    live.lang = L
    done()
  }

  // ---------------------------------------------------------------- every frame
  let nude = false, dirty = true, prev = 0, raf = 0, was: Pt = [0, 0], alive = 0
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016)
    prev = now
    if (turning) return
    t += dt
    was = [hole.x, hole.y]
    const kx = (key.ArrowRight ? 1 : 0) - (key.ArrowLeft ? 1 : 0), ky = (key.ArrowDown ? 1 : 0) - (key.ArrowUp ? 1 : 0)
    if (off) { /* nobody is here any more */ }
    else if (aim) {
      lagT = Math.max(0, lagT - dt / 0.17)
      hole.x = aim[0] + lag[0] * lagT * lagT; hole.y = aim[1] + lag[1] * lagT * lagT
    } else if (kx || ky) {
      const v = (tall ? 210 : 270) * dt / (kx && ky ? 1.414 : 1)
      hole.x = clamp(hole.x + kx * v, 6, W - 6); hole.y = clamp(hole.y + ky * v, 6, H - 6)
    } else stepWalk(dt)
    const dx = hole.x - was[0], dy = hole.y - was[1], d = Math.hypot(dx, dy)
    vx += (dx / dt - vx) * 0.2; vy += (dy / dt - vy) * 0.2; speed = Math.hypot(vx, vy)
    still = speed > 24 ? 0 : still + dt
    // it leans into the way it goes; the real one turns all the way
    if (!off && speed > 26) {
      const h = Math.atan2(vy, vx)
      const g = covered() ? clamp((vx < 0 ? -1 : 1) * Math.sin(h) * 0.4, -0.34, 0.34) : h
      let e = g - hole.rot
      while (e > Math.PI) e -= Math.PI * 2; while (e < -Math.PI) e += Math.PI * 2
      hole.rot += e * Math.min(1, dt * (covered() ? 3.5 : 9))
    } else if (covered() && id !== 'cover') hole.rot *= 1 - Math.min(1, dt * 1.5)
    if (stuckOn && covered() && d > 0) {
      const n = trail.length
      if (!n || Math.hypot(hole.x / W - trail[n - 2], hole.y / H - trail[n - 1]) > 0.07) { if (n < 120) trail.push(+(hole.x / W).toFixed(3), +(hole.y / H).toFixed(3)) }
    }
    alive = ORDER.indexOf(id) >= 3 && covered() ? 1 : 0
    // from the third date on, an opening that nobody holds does not stay where it was left
    // in front of the doctors it waits: that is how the spot comes
    const b = id === 'again' && !mole.got && t > 1.6 ? at('bed') : null
    const waits = !!b && hole.x > b.x - 46 && hole.x < b.x + b.w + 46 && hole.y > b.y - 46 && hole.y < b.y + b.h + 46
    if (waits) { /* nothing to do */ }
    else if (alive && !walk && !aim && !kx && !ky && still > 0.9 && t - released > 0.9 && t > 1.6) go(true)
    else if (alive && hover && !held && !walk && aim && still > 2.8) go(true)

    // what is under the openings right now
    for (const f of frags) {
      if (!f.shown || f.read || f.born >= 0 || id === 'close' || !stuckOn) continue
      let n = 0
      for (const w of f.words) {
        if (w.seen < 0.1) { const [x, y] = mid(f, w); if (!covered() || inside(hole, x, y) || mates.some((m) => m.k > 0.3 && inside(m, x, y))) w.seen += dt }
        if (w.seen >= 0.1) n++
      }
      if (n >= f.words.length * (f.words.length < 5 ? 1 : 0.84)) got(f)
    }
    hooks(dt)
    // being written
    let writing = false
    for (const f of frags) if (f.shown && f.born >= 0) {
      const all = f.words.reduce((q, w) => q + w.g.length, 0), u = ((t - f.born) * 21) / all
      if (u >= 1) { f.born = -1; bake() } else if (u > 0) { writing = true; A.mix.pencil(1, pan(f.box[0] + (f.box[2] - f.box[0]) * ((u * 3) % 1))) }
    }
    if (!writing && id !== 'blank') A.mix.pencil(0)
    for (const m of mates) {
      const [hx, hy] = home(m.i), g = m.goal
      const w = calm || g ? 0 : 1
      const tx = g ? g.x : clamp(hole.x + hx + Math.sin(t * 0.9 + m.i * 2) * 12 * w, 14, W - 14), ty = g ? g.y : clamp(hole.y + hy + Math.cos(t * 1.1 + m.i * 3) * 10 * w, 14, H - 14)
      const e = Math.min(1, dt * (g ? 3 : 4.2 - m.i * 0.3)), ax = (tx - m.x) * e, ay = (ty - m.y) * e
      m.x += calm ? tx - m.x : ax; m.y += calm ? ty - m.y : ay
      m.k += ((g ? g.k : 0.42) - m.k) * (calm ? 1 : Math.min(1, dt * 5))
      const r = g ? g.rot : Math.abs(ax) + Math.abs(ay) > 0.25 ? clamp(Math.sin(Math.atan2(ay, ax)) * 0.7, -0.7, 0.7) : m.rot
      m.rot += (r - m.rot) * Math.min(1, dt * 4)
    }
    hear()
    // still paper does not need a new picture
    if (dirty || d > 0.02 || mates.length || !covered() || alive || writing || frags.some((f) => f.born >= 0) || (id === 'cover' && !stuckOn)) draw()
    dirty = false
  }

  function hear() {
    const i = ORDER.indexOf(id)
    A.mix.marker(covered() && stuckOn ? Math.min(0.55, speed / 900) : id === 'close' ? markerNow() : 0, pan(hole.x))
    A.mix.ward(id === 'again' ? 1 : 0)
    A.mix.own(covered() || off ? 0 : Math.min(1, 0.25 + speed / 260))
    if (id === 'm20') {
      const a = at('sup'), x = a.x + a.w / 2, y = a.y + a.h / 2, d = Math.hypot(hole.x - x, hole.y - y) / (tall ? 330 : 620)
      A.mix.buzz(seenArt.has('sup') ? 0.16 : 0.12 + 0.88 * Math.max(0, 1 - d) ** 2, (x - hole.x) / (W * 0.4))
    } else if (id === 'm22') A.mix.buzz(0.42, Math.sin(t * 0.3) * 0.5)
    else if (id === 'm32') { const q = things.find((z) => z.at === 'gone'); const a = q && at(q.id); A.mix.buzz(a ? 0.75 : 0.2, a ? (a.x + a.w / 2 - hole.x) / (W * 0.4) : 0) }
    // the doctors look, and there is nothing to hear
    else if (id === 'again') A.mix.buzz(mole.got ? 0 : still > 0.75 ? 0.5 : 0.1 + Math.min(0.3, speed / 900), pan(mole.x))
    else A.mix.buzz(0)
    const hush = (id === 'her' && gather && t - gather < 2.6) || (id === 'again' && mole.got && !frag('c')!.read)
    A.mix.swarm(i >= 4 && covered() ? mates.length : 0, hush ? 0.05 : id === 'again' ? 0.55 : 1)
  }
  const markerNow = () => (pulled < plan.length && t > 1.1 ? 0.5 + 0.5 * Math.abs(Math.sin(pulled * Math.PI)) : 0)

  /** What moves under the black. */
  function moving(k: CanvasRenderingContext2D) {
    if (id === 'm22') {
      const a = at('window')
      k.save(); k.beginPath(); k.rect(a.x + 9 * a.k, a.y + 9 * a.k, 182 * a.k, 148 * a.k); k.clip()
      for (let i = 0; i < 46; i++) {
        const v = 0.05 + ((i * 37) % 11) * 0.006, y = ((i * 0.618 + (calm ? 0 : t) * v) % 1) * 156, x = ((i * i * 0.2137 + i * 0.7549) % 1) * 184 + (calm ? 0 : Math.sin(t * 1.3 + i) * 7)
        speck(k, a.x + (8 + x) * a.k, a.y + (6 + y) * a.k, 1.4 + Math.sin(i) * 0.8, 0.7 + (i % 3) * 0.14, calm ? 0 : Math.sin(t * 30 + i) * 0.5)
      }
      k.restore()
    }
    const s = calm ? 0 : t
    for (const q of things) if (q.at === 'gone' || q.at === 'bees') { const a = at(q.id); swarm(k, ART[q.id], a.x, a.y, a.k, s) }
    if (id === 'her') { const a = at('her'); swarm(k, ART.her, a.x, a.y, a.k, s) }
    if (id === 'again' && mole.got) speck(k, mole.x, mole.y, mole.a + Math.sin(s * 2) * 0.3, 1.9, Math.sin(s * 30) * 0.4)
    if (id === 'again' && !mole.got) speck(k, mole.x, mole.y, mole.a, 1.9)
    for (const f of frags) if (f.shown && f.born >= 0 && t > f.born) { const u = ((t - f.born) * 21) / f.words.reduce((q, w) => q + w.g.length, 0); f.say.scratch ? scratched(k, f, u) : write(k, f.words, {}, u) }
  }
  function draw() {
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, cv.width, cv.height)
    c.setTransform(D * S, 0, 0, D * S, ox * D, oy * D)
    c.drawImage(under.k, 0, 0, W, H)
    const s = calm ? 0 : t
    if (nude) return moving(c)
    if (covered()) {
      c.drawImage(black.k, 0, 0, W, H)
      c.drawImage(shine.k, 0, 0, W, H)
      if (id === 'again' && !mole.got) {
        // under the marker something shines a little, and it moves
        c.save(); c.globalAlpha = 0.6; c.fillStyle = '#c9b46a'; c.translate(mole.x, mole.y); c.rotate(mole.a)
        c.beginPath(); c.ellipse(0, 0, 8, 4.6, 0, 0, 7); c.fill(); c.restore()
      }
      const h = { ...hole }
      // on the cover it stirs until somebody takes it
      if (id === 'cover' && !stuckOn && !calm) h.rot += Math.sin(t * 9) * 0.05 * Math.max(0, Math.sin(t * 1.4))
      // the paper and what moves on it are drawn once, however many openings there are
      const busy = things.some((q) => q.at === 'gone' || q.at === 'bees') || id === 'm22' || id === 'her' || id === 'again' || frags.some((f) => f.shown && f.born >= 0)
      if (busy) { const k = floor.c; k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(under.k, 0, 0); k.setTransform(D * S, 0, 0, D * S, 0, 0); moving(k) }
      const see = () => c.drawImage(busy ? floor.k : under.k, 0, 0, W, H)
      // nothing shows outside of the leaf
      c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip()
      for (const m of mates) if (m.k > 0.05) cut(c, m, see)
      cut(c, h, see, id === 'cover' && !stuckOn)
      c.restore()
      return
    }
    if (id === 'blank') {
      if (past) { c.save(); c.globalAlpha = 0.9; const q = lay(LAST[L], 0, 0, 999, SZ(), 9), w = q[q.length - 1]; c.translate((W - w.x - w.w) / 2, H * 0.44); write(c, q, { width: 2.3 }); c.restore() }
      c.save()
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = LEAD; c.lineWidth = tall ? 2.3 : 3
      for (const l of letters) { c.save(); c.translate(l.x, l.y); c.rotate(l.a); c.beginPath(); const u = calm ? 1 : Math.min(1, (t - l.born) / 0.16); l.s.forEach((q) => line(c, q, 0, 0, u)); c.stroke(); c.restore() }
      c.restore()
    } else {
      c.drawImage(black.k, 0, 0, W, H)
      if (pulled < plan.length && pulled % 1 > 0.02) { const [a, b] = plan[Math.floor(pulled)], u = pulled % 1; pull(c, a, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], 21, seeded(913 + Math.floor(pulled))) }
    }
    if (!off) return bee(c, { ...hole, k: hole.k * (id === 'blank' ? 0.62 : 1) }, calm ? 0 : Math.max(0, Math.sin(s * 26)) * (speed > 20 ? 0.6 : Math.sin(s * 2.2) > 0.8 ? 0.8 : 0), still > 0.1 || calm ? 0 : s * 26, id === 'close')
    const u = (t - off) / (calm ? 0.5 : 2.4)
    if (u >= 1) return
    c.save()
    if (calm) c.globalAlpha = 1 - u
    else c.globalAlpha = Math.min(1, (1 - u) * 4)
    const e = calm ? 0 : u * u
    bee(c, { x: hole.x + e * W * 0.9 + Math.sin(u * 9) * 14 * u, y: hole.y - e * H * 1.05 - Math.sin(u * 7) * 18 * u, rot: hole.rot + (calm ? 0 : Math.sin(u * 5) * 0.4 - u * 0.5), k: hole.k * (1 + e * 0.7) }, calm ? 0 : Math.abs(Math.sin(t * 46)), 0, true)
    c.restore()
  }

  // ---------------------------------------------------------------- here we go
  size()
  load(id, save.leaf ? save.read.slice() : [])
  void document.fonts.load(NOTE).then(() => { if (!gone && frags.some((f) => f.say.note)) { frags = frags.map((f) => (f.say.note ? { ...make(f.say), read: f.read, shown: f.shown } : f)); bake(); ghost() } })
  const onSize = () => {
    const x = hole.x / W, y = hole.y / H, flip = size()
    if (flip) load(id, save.read.slice())
    else { bake(); ghost(); if (id !== 'close') coat(); else { const r = seeded(913); black.c.setTransform(D * S, 0, 0, D * S, 0, 0); plan.slice(0, Math.floor(pulled)).forEach(([a, b]) => pull(black.c, a, b, 21, r)) } }
    hole.x = x * W; hole.y = y * H; hole.k = K()
    dirty = true
  }
  const watch = new ResizeObserver(onSize)
  watch.observe(main)
  window.addEventListener('resize', onSize)
  setPageScene('pv-bees', A.scene)
  const nudge = stuck(() => go(true), { after: 14, times: 99, when: () => stuckOn && still > 3 && !turning && !walk && !up && !off && id !== 'close' && !held })
  raf = requestAnimationFrame(frame)
  if (import.meta.env.DEV) (window as unknown as { __pvbees: unknown }).__pvbees = { // tools/check/jobs/r30-bees.cjs
    go: (k: LeafId) => { save.n ||= 5; stuckOn = true; turnTo(ORDER.indexOf(k)) },
    get s() { return { id, up, turning, t, S, ox, oy, W, H, hole: { ...hole }, walk: !!walk, mates: mates.length, stings: stings.length, mole: { ...mole }, wrote, settled, off, pulled, todo: frags.filter((f) => f.shown && !f.read).map((f) => f.say.id), still } },
    /** the leaf without the black and with everything written, to look at the drawings */
    bare: (on: boolean) => { nude = on; if (on) { frags.forEach((f) => { f.shown = true; f.born = -1 }); bake() } dirty = true },
    lines: (k: string) => { const f = frag(k); return f ? along(f).filter((p) => !Number.isNaN(p[0])) : [] },
    spot,
  }
  onEnd(() => {
    gone = true
    A.hushAll()
    cancelAnimationFrame(raf)
    timers.forEach((n) => clearTimeout(n))
    nudge.stop(); watch.disconnect()
    window.removeEventListener('resize', onSize)
    window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', offKey); window.removeEventListener('blur', noKeys)
  })
}
