// SCP-2602: a report about a building that used to be a library, on the desk of whoever has never heard of it. Rubbing a
// mention out works four times. After that the words change and the information stays. The photographs fill the gaps in the
// report and cost the visitor the only thing that made them good at this, which was not knowing.
import './scp2602.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer, type Line } from '../../audio/samples'
import { yuleNow } from '../../data/yule'
import { Time } from '../scene-time'
import { PRINT } from './scp2602-photos'
import { ABOUT, CONTAIN, FILL, FINE, HERE, joined, OURS, PHOTO, REPORT, SAID, SAY, T, x, YEARS, type Say } from './scp2602-lines'

type St = 'hello' | 'work' | 'line' | 'note' | 'end'
interface Kept { st: St; v: number[]; out: number[]; seen: boolean[]; base: number; lim: boolean; tries: number; raw: string; theirs: number[]; plan: number[]; second: boolean }
interface Know { n: number; at: number }
const DAY = 86400000
/** How many times this person has already worked on the building. Two months are enough to forget it. */
const know = () => { const k = getNote<Know | null>('2602.know', null); return k && Date.now() - Number(k.at) < 60 * DAY ? Math.max(0, Math.min(3, Number(k.n) || 0)) : 0 }
const fresh = (st: St): Kept => ({ st, v: [...FIRST], out: [], seen: [false, false, false], base: 4 - know(), lim: false, tries: 0, raw: '', theirs: [], plan: [], second: know() > 0 })
/** How each mention is said when the report arrives: it starts plain and does not stay so. */
const FIRST = [0, 1, 1, 0, 0, 1, 2, 0, 1, 1, 0, 0, 0]
/** Leaving halfway, or changing language, finds the desk as it was. */
let kept: Kept | null = null

const ERASER = '<svg viewBox="-10 -72 100 92" aria-hidden="true"><g transform="rotate(-27)"><path d="M-2 0L10 -27H84q7 0 6 7L84 0q-2 6 -8 6H4q-8 0 -6 -6z" fill="#8f3626"/><path d="M-2 -3L10 -29H42L32 3H4q-8 0 -6 -6z" fill="#d9705a"/><path d="M42 -29H84q7 0 6 7L84 -3q-2 6 -8 6H32z" fill="#4d6f8f"/><path d="M12 -26H82" stroke="#fff" stroke-width="2.500" opacity=".45" stroke-linecap="round"/><path d="M-1 -4Q3 5 14 3" stroke="#f0a391" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>'
/** The next reviser: a cardigan sleeve, four fingers over a new eraser and a thumb behind it. */
const HAND = '<svg viewBox="-14 -150 230 180" aria-hidden="true"><path d="M92 -52Q120 -96 226 -190L262 -112Q176 -62 140 -14z" fill="#c79a3c"/><path d="M112 -76l34 48M128 -92l36 54" stroke="#a67d2a" stroke-width="7" stroke-linecap="round"/><path d="M96 -58l40 48 14 -10 -40 -52z" fill="#f4eee0"/><path d="M30 -2Q26 -16 44 -20L92 -22 108 -4Q96 14 66 12 40 12 30 -2z" fill="#a9694a"/><g transform="rotate(-27)"><path d="M-2 0L10 -27H84q7 0 6 7L84 0q-2 6 -8 6H4q-8 0 -6 -6z" fill="#8f3626"/><path d="M-2 -3L10 -29H42L32 3H4q-8 0 -6 -6z" fill="#e07a63"/><path d="M42 -29H84q7 0 6 7L84 -3q-2 6 -8 6H32z" fill="#5c80a2"/></g><path d="M112 -10Q140 -30 116 -58 96 -82 72 -78L40 -62Q30 -56 34 -47 38 -39 48 -43L64 -50 34 -36Q25 -31 29 -23 33 -16 42 -19L68 -31 42 -17Q34 -12 38 -5 42 1 50 -3L78 -17 58 -5Q51 1 56 7 61 12 68 8L92 -4z" fill="#c07f5c"/><path d="M48 -43L66 -51M42 -19L70 -32M50 -3L80 -18" stroke="#93573a" stroke-width="3" stroke-linecap="round"/></svg>'

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const xb = $('.xb')
  const sheet = $('.xb-sheet')
  const text = $('.xb-text')
  const probe = $('.xb-probe')
  const cv = $<HTMLCanvasElement>('.xb-crumbs')
  const er = $('.xb-er')
  const dish = $('.xb-dish')
  const hand = $('.xb-hand')
  const env = $<HTMLButtonElement>('.xb-env')
  const signB = $<HTMLButtonElement>('.xb-signb')
  const sayP = $('.xb-say')
  const sr = $('.xb-sr')
  const photo = $('.xb-photo')
  const lineF = $<HTMLFormElement>('.xb-line')
  const noteF = $<HTMLFormElement>('.xb-note')
  const pin = $('.xb-pin')
  const hello = $('.xb-hello')
  const againB = $<HTMLButtonElement>('.xb-again')
  const stampP = $('.xb-stamp')
  const tm = new Time()
  const old = getNote('2602.line', null) as string | null
  const K: Kept = (kept ??= fresh(old !== null && know() ? 'hello' : 'work'))
  const go = () => { xb.dataset.st = K.st }
  const tell = (t: string) => { sr.textContent = ''; sr.textContent = t }

  // ------------------------------------------------ the sheet
  const ms: HTMLElement[] = []
  const gs: HTMLElement[] = []
  text.innerHTML = REPORT[L].split(/(\{\w+\})/).map((s) => {
    const k = s.match(/^\{(\w+)\}$/)?.[1]
    if (!k) return esc(s)
    return /\d/.test(k) ? `<span class="xb-m" role="button" tabindex="0" data-i="${k}"></span>` : `<span class="xb-g" role="button" tabindex="0" data-k="${'abc'.indexOf(k)}"></span>`
  }).join('')
  text.querySelectorAll<HTMLElement>('.xb-m').forEach((e) => (ms[Number(e.dataset.i)] = e))
  text.querySelectorAll<HTMLElement>('.xb-g').forEach((e) => (gs[Number(e.dataset.k)] = e))
  const words = (i: number) => SAID[L][i][K.v[i] % 3]
  const core = (i: number) => words(i).replace(/^[,\s]+|,$/g, '')
  const here = (i: number) => (i < 10 || K.seen[i - 10]) && !K.out.includes(i) && !K.theirs.includes(i)
  /** `wet`: just written, and still shining. */
  const inked = (s: string, wet: boolean, from = 0) => [...s].map((c, j) => `<i${wet && !reduced ? ` style="--n:${j + from}"` : ''}>${esc(c)}</i>`).join('')
  const write = (i: number, wet = false) => {
    const e = ms[i]
    e.className = `xb-m${wet ? ' is-wet' : ''}`
    e.hidden = !here(i)
    if (e.hidden) return void (e.textContent = '')
    const [, a, b, c] = words(i).match(/^([,\s]*)(.*?)(,?)$/)!
    e.innerHTML = `${inked(a, wet)}<u>${inked(b, wet, a.length)}</u>${inked(c, wet, a.length + b.length)}`
    if (K.st === 'work') {
      e.setAttribute('aria-label', core(i))
      e.setAttribute('aria-describedby', 'xb-rub')
    } else [ 'role', 'tabindex', 'aria-label', 'aria-describedby' ].forEach((t) => e.removeAttribute(t))
  }
  const gap = (k: number, wet = false) => {
    const e = gs[k]
    const full = K.seen[k]
    e.className = full ? `xb-f${wet ? ' is-wet' : ''}` : 'xb-g'
    if (full) e.innerHTML = inked(FILL[k][L], wet)
    else e.innerHTML = '<span aria-hidden="true"></span>'
    if (full || K.st !== 'work') ['role', 'tabindex', 'aria-label'].forEach((t) => e.removeAttribute(t))
    else e.setAttribute('aria-label', T.gap[L].replace('{n}', PHOTO[k].name[L]))
  }
  const all = () => { ms.forEach((_, i) => write(i)); gs.forEach((_, k) => gap(k)) }
  const scratch = (n: number) => {
    // a pen, for as long as there are letters
    sfx('caneta', { vol: 0.4 })
    for (let i = 0; i < Math.min(14, n / 3); i++) hush({ f: 3600 + (i % 3) * 700, q: 2.4, dur: 0.035, vol: 0.02, at: i * 0.055 })
  }
  /** Ink again where there was none, in other words. */
  const comeBack = async (i: number) => {
    K.v[i] = (K.v[i] + 1) % 3
    write(i, true)
    tight()
    scratch(words(i).length)
    cap(x('a pen writing by itself', 'uma caneta escrevendo sozinha'))
    tell(T.back[L].replace('{t}', core(i)))
    await tm.wait(reduced ? 120 : 300 + words(i).length * 16)
  }

  // the letters are as large as they can be for what is on the sheet. A photograph brings more words, and they shrink
  let font = 18
  // (measured on the hidden copy only: sizes on the sheet itself may still be moving)
  const letters = (most = 31) => {
    probe.textContent = REPORT[L].replace(/\{(\w)\}/g, (_, k: string) => { const g = 'abc'.indexOf(k); return g < 0 ? words(Number(k)) : K.seen[g] ? FILL[g][L] : '___________' }).replace(/\{(\d+)\}/g, (_, k: string) => (K.seen[Number(k) - 10] ? words(Number(k)) : ''))
    const room = text.clientHeight
    font = 14
    for (let f = most; f > 14; f -= 0.5) {
      probe.style.fontSize = `${f}px`
      if (probe.offsetHeight <= room) { font = f; break }
    }
    sheet.style.setProperty('--f', `${font}px`)
  }
  /** Longer words than before: the letters give way a little, and never grow while somebody is reading. */
  const tight = () => letters(font)
  const fit = () => {
    letters()
    const q = Math.min(2, devicePixelRatio || 1)
    cv.width = cv.clientWidth * q
    cv.height = cv.clientHeight * q
    crumbs = []
    rest()
  }

  // ------------------------------------------------ the eraser
  const left = () => Math.max(0, limit() - K.out.length)
  const limit = () => Math.max(1, K.base - K.seen.filter(Boolean).length)
  const size = () => 0.4 + 0.6 * (left() / 4)
  const put = (e: HTMLElement, a: number, b: number, s = 1) => { e.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) scale(${s.toFixed(3)})` }
  const box = () => xb.getBoundingClientRect()
  let out = false
  const rest = () => {
    const a = box()
    const d = dish.getBoundingClientRect()
    out = false
    er.classList.remove('is-out')
    put(er, d.left - a.left + d.width * 0.2, d.top - a.top + d.height * 0.78, size())
  }
  const hold = (e: HTMLElement, cx: number, cy: number, s: number) => { const a = box(); put(e, cx - a.left, cy - a.top, s) }

  let crumbs: [number, number, number, number][] = []
  const crumb = (cx: number, cy: number) => {
    const b = sheet.getBoundingClientRect()
    crumbs.push([cx - b.left + (Math.random() - 0.5) * 46, cy - b.top + 9 + Math.random() * 13, Math.random() * 6.28, 2 + Math.random() * 3.4])
    const g = cv.getContext('2d')
    if (!g) return
    const q = cv.width / (cv.clientWidth || 1)
    const one = ([a, c, r, l]: (typeof crumbs)[0]) => {
      g.setTransform(q, 0, 0, q, a * q, c * q)
      g.rotate(r)
      g.strokeStyle = l > 4 ? '#c0604c' : '#d98a78'
      g.lineWidth = 1.7
      g.beginPath()
      g.moveTo(-l, 0)
      g.quadraticCurveTo(0, l * 0.8, l, 0)
      g.stroke()
    }
    if (crumbs.length > 46) {
      crumbs = crumbs.slice(-26)
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, cv.width, cv.height)
      crumbs.forEach(one)
    } else one(crumbs[crumbs.length - 1])
  }
  const sweep = () => { crumbs = []; const g = cv.getContext('2d'); if (g) g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, cv.width, cv.height) }
  let rasp = 0
  const raspy = (v: number) => {
    const t = performance.now()
    if (t - rasp < 85) return
    rasp = t
    hush({ f: 1100 + Math.min(1400, v * 60), to: 900, q: 0.8, dur: 0.1, vol: 0.05, attack: 0.02 })
  }

  interface Letter { e: HTMLElement; x: number; y: number; h: number; o: number }
  interface Job { i: number; l: Letter[] }
  const ghosts = new Map<number, number[]>()
  const job = (i: number): Job => ({ i, l: [...ms[i].querySelectorAll<HTMLElement>('i')].map((e, j) => { const r = e.getBoundingClientRect(); return { e, x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, o: ghosts.get(i)?.[j] ?? 1 } }) })
  const worn = (j: Job) => 1 - j.l.reduce((a, l) => a + l.o, 0) / Math.max(1, j.l.length)
  /** A trace stays on the paper until the whole mention is gone. */
  const fade = (l: Letter, o: number) => { l.o = Math.max(0, o); l.e.style.opacity = Math.max(0.2, l.o).toFixed(2) }
  const bareOf = (j: Job) => j.l.forEach((l) => ((l.o = 0), (l.e.style.opacity = '0')))
  /** The closest mention to a point, if it is within reach. */
  const near = (cx: number, cy: number, reach: number) => {
    let best = -1
    let far = reach
    ms.forEach((e, i) => {
      if (!here(i) || busy.has(i)) return
      for (const r of e.getClientRects()) {
        const d = Math.hypot(Math.max(r.left - cx, 0, cx - r.right), Math.max(r.top - cy, 0, cy - r.bottom))
        if (d < far) (far = d), (best = i)
      }
    })
    return best
  }
  const busy = new Set<number>()
  /** Waits for the ink that is still being written, then does it. A press is never lost. */
  const then = (f: () => void) => tm.also((async () => { while (busy.size) await tm.wait(60); f() })())
  let bare = 0
  /** Goes up whenever the lines of the sheet may have moved. */
  let moves = 0
  /** Everything rubbed off: it stays off if there is any strength left, and is said another way if there is not. */
  const done = async (i: number) => {
    if (busy.has(i)) return
    busy.add(i)
    ghosts.delete(i)
    help.ok()
    const keep = left() > 0
    const had = document.activeElement === ms[i]
    if (keep) {
      K.out.push(i)
      ms[i].classList.add('is-gone')
      tell(T.gone[L])
      sfx('papel', { vol: 0.16, rate: 1.3 })
      if (!drag) er.classList.add('is-out')
      er.style.setProperty('--sz', '1')
      await tm.wait(reduced ? 60 : 300)
      if (had) (ms.slice(i + 1).find((e, k) => here(i + 1 + k) && e) ?? signB).focus({ preventScroll: true })
      write(i)
      signB.hidden = false
    } else {
      ms[i].querySelectorAll('i').forEach((e) => (e.style.opacity = '0'))
      await tm.wait(reduced ? 80 : 420)
      await comeBack(i)
      signB.hidden = false
    }
    moves++
    busy.delete(i)
    if (!drag) rest()
    if (!keep && !K.lim) {
      K.lim = true
      await say((['limit1', 'limit2', 'limit3', 'limit'] as const)[limit() - 1])
      if (K.st === 'work' && !K.seen.some(Boolean) && photo.hidden) {
        env.classList.add('is-lit')
        await say('gaps')
      }
    }
  }
  /** The eraser goes over the words by itself: a tap, the keyboard, or somebody else's hand. */
  const over = async (e: HTMLElement, i: number, ms0: number, s: number) => {
    const j = job(i)
    e.classList.add('is-out')
    if (!j.l.length) return
    if (reduced) {
      const m = j.l[Math.floor(j.l.length / 2)]
      hold(e, m.x, m.y + m.h * 0.3, s)
      await tm.wait(160)
      bareOf(j)
      return
    }
    let t = 0
    let last = -1
    await tm.frames((dt) => {
      // the first frame may be older than the wait for it
      t = Math.max(0, t + (dt * 1000) / ms0)
      const at = Math.min(j.l.length - 1, Math.floor(t * j.l.length))
      const l = j.l[at]
      hold(e, l.x + Math.sin(t * 40) * 7, l.y + l.h * 0.3 + Math.cos(t * 40) * 3, s)
      for (let k = last + 1; k <= at; k++) fade(j.l[k], 0)
      if (at !== last && at % 4 === 0) crumb(l.x, l.y)
      last = at
      raspy(12)
      return t >= 1
    })
    bareOf(j)
  }
  const press = async (i: number) => {
    if (busy.has(i) || !here(i) || K.st !== 'work' || drag) return
    busy.add(i)
    try { await over(er, i, 520, size()) } finally { busy.delete(i) }
    await done(i)
  }

  // ------------------------------------------------ the hand
  interface Drag { id: number; x: number; y: number; x0: number; y0: number; t: number; j: Job | null; moved: number; touch: boolean; dish: boolean; v: number; did: boolean }
  let drag: Drag | null = null
  let keyed = false
  const down = (e: PointerEvent) => {
    keyed = false
    if (K.st !== 'work' || drag || e.button > 0) return
    const g = (e.target as HTMLElement).closest<HTMLElement>('.xb-g')
    if (g) return
    const fromDish = e.currentTarget === er
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    e.preventDefault()
    const touch = e.pointerType !== 'mouse'
    const i = fromDish ? -1 : near(e.clientX, e.clientY, touch ? 20 : 7)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, j: i >= 0 ? job(i) : null, moved: 0, touch, dish: fromDish, v: moves, did: false }
    er.classList.add('is-out')
    hold(er, e.clientX, e.clientY, size())
  }
  const move = (e: PointerEvent) => {
    if (!drag) {
      // a mouse carries the eraser over the sheet before it presses
      if (e.pointerType === 'mouse' && K.st === 'work' && e.currentTarget === text && !busy.size && photo.hidden) er.classList.add('is-out'), (out = true), hold(er, e.clientX, e.clientY - 5, size())
      return
    }
    if (e.pointerId !== drag.id) return
    const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y)
    drag.x = e.clientX
    drag.y = e.clientY
    drag.moved += d
    hold(er, e.clientX, e.clientY, size())
    if (d < 0.5) return
    if (!drag.j) {
      const i = near(e.clientX, e.clientY, drag.touch ? 9 : 4)
      if (i >= 0) (drag.j = job(i)), (bare = 0)
      else {
        const b = text.getBoundingClientRect()
        if (e.clientY > b.top && e.clientY < b.bottom && e.clientX > b.left && e.clientX < b.right) {
          if (!drag.did) bare += d
          raspy(d * 0.4)
          if (bare > 420 && !told) (told = true), tm.also(say('fact'))
        }
        return
      }
    }
    if (drag.v !== moves) {
      drag.v = moves
      ghosts.set(drag.j.i, drag.j.l.map((l) => l.o))
      drag.j = job(drag.j.i)
    }
    const j = drag.j
    raspy(d)
    const rx = drag.touch ? 24 : 18
    let hit = 0
    for (const l of j.l) {
      if (l.o <= 0) continue
      const a = Math.abs(l.x - e.clientX) / rx
      const b = Math.abs(l.y - e.clientY) / (l.h * (drag.touch ? 1 : 0.8))
      if (a < 1 && b < 1) fade(l, l.o - (d / 34) * (1.25 - a * 0.7)), hit++
    }
    if (hit && Math.random() < 0.4) crumb(e.clientX, e.clientY)
    if (worn(j) > 0.72) {
      drag.j = null
      drag.did = true
      bareOf(j)
      tm.also(done(j.i))
    }
  }
  let told = false
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    drag = null
    if (d.j && e.type !== 'pointercancel') {
      if (d.moved < 9) return void tm.also(press(d.j.i))
      if (worn(d.j) > 0.34) bareOf(d.j), tm.also(done(d.j.i))
      else ghosts.set(d.j.i, d.j.l.map((l) => l.o))
    }
    if (d.touch || d.dish) rest()
    // a finger is wider than a gap
    if (!d.j && !d.dish && d.moved < 9) {
      const k = gs.findIndex((g, n) => !K.seen[n] && [...g.getClientRects()].some((q) => e.clientX > q.left - 14 && e.clientX < q.right + 14 && e.clientY > q.top - 14 && e.clientY < q.bottom + 14))
      if (k >= 0) then(() => open(k))
    }
  }
  for (const e of [text, er]) {
    e.addEventListener('pointerdown', down)
    e.addEventListener('pointermove', move)
    e.addEventListener('pointerup', up)
    e.addEventListener('pointercancel', up)
  }
  text.addEventListener('pointerleave', () => { if (!drag && out && !busy.size) rest() })
  text.addEventListener('click', (e) => { const g = (e.target as HTMLElement).closest<HTMLElement>('.xb-g'); if (g) then(() => open(Number(g.dataset.k))) })
  const onKey = (e: KeyboardEvent) => {
    keyed = true
    const t = e.target as HTMLElement
    if (e.key === 'Escape' && !photo.hidden) return void (e.preventDefault(), shut())
    if ((e.key !== 'Enter' && e.key !== ' ') || K.st !== 'work') return
    if (t.classList.contains('xb-m')) e.preventDefault(), !e.repeat && tm.also(press(Number(t.dataset.i)))
    if (t.classList.contains('xb-g')) e.preventDefault(), then(() => open(Number(t.dataset.k)))
  }
  xb.addEventListener('keydown', onKey)
  const lead = (e: HTMLElement) => { if (keyed) e.focus({ preventScroll: true }) }

  // ------------------------------------------------ the telephone
  let talk = 0
  let line: Line | null = null
  const say = async (k: Say) => {
    const me = ++talk
    line?.stop()
    sayP.innerHTML = `<b>${T.who[L]}</b> <span>${esc(SAY[k][L])}</span>`
    sayP.classList.remove('is-on')
    void sayP.offsetWidth
    sayP.classList.add('is-on')
    const v = await voice(`2602.${k}`, { through: 'phone', pan: -0.2 })
    if (me !== talk || tm.dead) return v.stop()
    line = v.on ? v : null
    await tm.wait(v.on ? v.seconds * 1000 + 250 : 900 + SAY[k][L].length * 42)
  }
  const speak = (...k: Say[]) => tm.also((async () => { for (const s of k) { const me = talk; await say(s); if (talk !== me + 1) return } })())

  // ------------------------------------------------ the envelope
  let shown = -1
  let found = false
  const caption = (a: Text, b?: Text) => { $('.xb-photo figcaption').innerHTML = `<b>${esc(a[L])}</b>${b ? ` <span>${esc(b[L])}</span>` : ''}` }
  const open = (k: number) => {
    if (K.st !== 'work' || k < 0 || K.seen[k] || !photo.hidden) return
    shown = k
    found = false
    env.classList.remove('is-lit')
    rest()
    sweep()
    const p = PRINT[k]
    $('.xb-print').innerHTML = `<svg viewBox="0 0 480 360" role="img" aria-label="${esc(PHOTO[k].alt[L])}">${p.svg()}</svg><button type="button" class="xb-hot" style="left:${p.hot[0]}%;top:${p.hot[1]}%;width:${p.hot[2]}%;height:${p.hot[3]}%" aria-label="${esc(PHOTO[k].hot[L])}"></button>`
    photo.dataset.k = String(k)
    photo.classList.remove('is-found')
    caption(PHOTO[k].name, PHOTO[k].ask)
    $('.xb-photo .xb-b').textContent = T.put[L]
    photo.hidden = false
    sheet.inert = env.inert = true
    sfx('papel-grande', { vol: 0.4, pan: 0.2 })
    if (k === 2) draught = loop('ventilacao', 0.16, { rate: 0.7 })
    $('.xb-hot').addEventListener('click', spot)
    lead($('.xb-hot'))
    help.ok()
  }
  let draught: Layer | null = null
  const spot = (e: Event) => {
    e.stopPropagation()
    if (found) return
    found = true
    const k = shown
    photo.classList.add('is-found')
    caption(PHOTO[k].name, PHOTO[k].found)
    $('.xb-photo .xb-b').textContent = T.write[L]
    sfx('caneta', { vol: 0.3, rate: 0.8 })
    if (k === 0) note({ f: 150, to: 190, type: 'triangle', dur: 0.9, vol: 0.05, attack: 0.2 })
    if (k === 1) for (let i = 0; i < 12; i++) hush({ f: 2300 + (i % 3) * 300, q: 3, dur: 0.06, vol: 0.035, at: 0.1 + i * 0.12 })
    if (k === 2) for (let i = 0; i < 11; i++) note({ f: 330 * 0.88 ** i, type: 'triangle', dur: 0.14, vol: 0.04 * 0.93 ** i, at: 0.1 + i * 0.16 })
    draught?.set(0.3, 2)
    talk++
    line?.stop()
    sayP.classList.remove('is-on')
    tm.also(voice(`2602.p${k}`, { through: 'tape' }).then((v) => { if (tm.dead || photo.hidden) v.stop(); else line = v }))
    lead($('.xb-photo .xb-b'))
  }
  $('.xb-print').addEventListener('click', () => { if (!found && !photo.hidden) caption(PHOTO[shown].name, FINE) })
  const shut = () => {
    if (photo.hidden) return
    const k = shown
    photo.hidden = true
    sheet.inert = env.inert = false
    line?.stop()
    draught?.stop()
    draught = null
    sfx('papel', { vol: 0.35 })
    if (!found) return lead(gs[k])
    K.seen[k] = true
    drawEnv()
    signB.hidden = false
    tm.also((async () => {
      busy.add(-1)
      letters()
      gap(k, true)
      scratch(FILL[k][L].length)
      tell(T.filled[L].replace('{t}', FILL[k][L]))
      await tm.wait(reduced ? 200 : 350 + FILL[k][L].length * 16)
      write(k + 10, true)
      tight()
      scratch(words(k + 10).length)
      await tm.wait(reduced ? 200 : 500 + words(k + 10).length * 16)
      // knowing it costs strength: something already rubbed out is back
      let back = false
      while (K.out.length > limit()) {
        const i = K.out.pop()!
        back = true
        await comeBack(i)
      }
      busy.delete(-1)
      rest()
      const n = K.seen.filter(Boolean).length
      if (n === 1 || (back && n === 2)) await say('looked')
      else if (n === 3) await say('full')
    })())
    lead(gs.find((_, i) => !K.seen[i]) ?? signB)
  }
  $('.xb-photo .xb-b').addEventListener('click', shut)
  const next = () => K.seen.indexOf(false)
  const drawEnv = () => {
    env.disabled = next() < 0
    env.dataset.n = String(K.seen.filter((s) => !s).length)
    env.setAttribute('aria-label', next() < 0 ? T.emptyEnv[L] : T.openPhoto[L])
  }
  env.addEventListener('click', () => then(() => open(next())))

  // ------------------------------------------------ 1988 to 2004
  const field = lineF.querySelector('input')!
  const inkP = $('.xb-line .xb-ink')
  const lineB = $<HTMLButtonElement>('.xb-line .xb-b')
  let typing: Promise<void> | null = null
  let taps = 0
  const spell = async (t: string, e: HTMLElement, from: number, ms1 = 34) => {
    for (let i = from; i <= t.length; i++) {
      e.textContent = t.slice(0, i)
      if (i % 3 === 0) hush({ f: 3300 + (i % 4) * 500, q: 2.4, dur: 0.035, vol: 0.024 })
      if (!reduced) await tm.wait(ms1 * (/[.,]/.test(t[i - 1] ?? '') ? 5 : 1))
    }
  }
  const alone = async () => {
    // the third time nobody has to type
    field.disabled = true
    field.blur()
    talk++
    line?.stop()
    sayP.classList.remove('is-on')
    air[0]?.set(0, 0.6)
    const a = YEARS.stop[L]
    const b = YEARS.cut[L]
    await tm.wait(500)
    await spell(a, inkP, 0, 42)
    await tm.wait(reduced ? 900 : 500)
    await spell(a + b, inkP, a.length, 80)
    await tm.wait(2400)
    for (let i = b.length; i >= 0; i--) {
      inkP.textContent = a + b.slice(0, i)
      if (!reduced) raspy(8), await tm.wait(46)
    }
    await tm.wait(700)
    await spell(a + YEARS.go[L], inkP, a.length, 42)
    K.tries = 3
    lineF.classList.add('is-set')
    lineB.textContent = T.asis[L]
    lineB.hidden = false
    tell(inkP.textContent!)
    air[0]?.set(0.1, 3)
    lead(lineB)
    await tm.wait(900)
    await say('lined')
  }
  const attempt = async () => {
    const t = (K.tries === 0 ? YEARS.one : YEARS.two)[L]
    lineF.classList.add('is-busy')
    await spell(t, inkP, inkP.textContent!.length + 1)
    tell(t)
    await tm.wait(reduced ? 1600 : 1500)
    K.tries++
    inkP.classList.add('is-off')
    await tm.wait(reduced ? 60 : 420)
    inkP.textContent = ''
    inkP.classList.remove('is-off')
    field.value = ''
    taps = 0
    lineF.classList.remove('is-busy')
    if (K.tries >= 2) lineB.hidden = true, await alone()
  }
  const run = (f: () => Promise<void>) => { if (!typing) tm.also((typing = f().finally(() => (typing = null)))) }
  field.addEventListener('input', () => {
    help.ok()
    if (typing || K.st !== 'line' || K.tries > 1) return
    taps++
    const t = (K.tries === 0 ? YEARS.one : YEARS.two)[L]
    inkP.textContent = t.slice(0, taps)
    hush({ f: 3300 + (taps % 4) * 500, q: 2.4, dur: 0.04, vol: 0.03 })
    if (taps >= 7) run(attempt)
  })
  lineF.addEventListener('submit', (e) => {
    e.preventDefault()
    if (K.tries >= 3) return toNote()
    if (typing) return
    if (e.submitter === lineB && !taps) lineB.hidden = true, (K.tries = 2), run(alone)
    else run(attempt)
  })
  const toLine = () => {
    K.st = 'line'
    go()
    all()
    signB.hidden = true
    env.classList.remove('is-lit')
    sfx('caneta', { vol: 0.4 })
    lineF.hidden = false
    lineF.classList.toggle('is-set', K.tries >= 3)
    lineB.textContent = K.tries >= 3 ? T.asis[L] : T.blank[L]
    inkP.textContent = K.tries >= 3 ? YEARS.stop[L] + YEARS.go[L] : ''
    if (K.tries >= 3) field.disabled = true
    else if (K.tries === 2) lineB.hidden = true, run(alone)
    if (keyed) (K.tries >= 3 ? lineB : field).focus({ preventScroll: true })
    if (!K.tries) speak('line')
  }
  signB.addEventListener('click', () => then(() => { if (K.st === 'work') toLine() }))

  // ------------------------------------------------ the note, and whoever comes next
  const noteI = noteF.querySelector('input')!
  const toNote = () => {
    K.st = 'note'
    go()
    lineF.hidden = true
    noteF.hidden = false
    sfx('papel', { vol: 0.3 })
    if (keyed) noteI.focus({ preventScroll: true })
    speak('note')
  }
  const pinned = (host: HTMLElement, raw: string, wet: boolean) => {
    const { parts, own } = joined(raw, L)
    host.innerHTML = `${esc(parts[0])}<em class="${wet ? 'is-wet' : ''}">${inked(parts[1], wet)}</em>${esc(parts[2])}`
    return { own, n: parts[1].length }
  }
  noteF.addEventListener('submit', (e) => {
    e.preventDefault()
    K.raw = noteI.value.slice(0, 70)
    setNote('2602.line', K.raw)
    setNote('2602.know', { n: Math.min(3, know() + 1), at: Date.now() } satisfies Know)
    const times = getNote('2602.times', 0) + 1
    setNote('2602.times', times)
    record('scp-2602', times)
    const p = ms.map((_, i) => i).filter(here)
    K.theirs = []
    K.plan = [0, 1, 2, 3].map((j) => p[Math.floor(((j + 0.5) * p.length) / 4)])
    K.st = 'end'
    noteF.hidden = true
    noteI.blur()
    tm.also(ending(K.plan))
  })
  const stamp = () => {
    stampP.innerHTML = `<b>${T.stamp[L]}</b><span>${yuleNow().toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ de |\./g, ' ').replace(/\s+/g, ' ')}</span>`
    stampP.hidden = false
  }
  const ending = async (four: number[]) => {
    go()
    all()
    tight()
    sweep()
    pin.hidden = false
    const { own, n } = pinned(pin.querySelector('p')!, K.raw, true)
    sfx('papel', { vol: 0.35 })
    if (n) scratch(n)
    await tm.wait(reduced ? 700 : 900 + n * 16)
    if (own) await say('own')
    // somebody at the other end of the desk pulls the sheet over
    xb.classList.add('is-pulled')
    sfx('papel-grande', { vol: 0.35, pan: 0.3 })
    tell(T.hand[L])
    await tm.wait(reduced ? 60 : 760)
    const mine = [...K.out]
    for (const i of four) {
      await over(hand, i, 430, 1)
      K.theirs.push(i)
      ms[i].classList.add('is-gone')
      await tm.wait(reduced ? 60 : 280)
      write(i)
    }
    hand.classList.remove('is-out')
    await tm.wait(reduced ? 200 : 500)
    while (K.out.length) {
      const i = K.out.shift()!
      await comeBack(i)
    }
    if (mine.length) await tm.wait(300)
    closing(true)
  }
  const closing = (now: boolean) => {
    xb.classList.add('is-pulled')
    stamp()
    if (now) sfx('carimbo', { vol: 0.5 })
    againB.hidden = false
    if (now) speak('end'), keyed && focusEnd(pin)
  }
  againB.addEventListener('click', () => {
    kept = null
    Object.assign(K, fresh('work'))
    kept = K
    pin.hidden = stampP.hidden = againB.hidden = true
    xb.classList.remove('is-pulled')
    lineF.classList.remove('is-set')
    lineB.hidden = false
    field.disabled = false
    field.value = noteI.value = ''
    ;[...ms, ...gs].forEach((e) => (e.setAttribute('role', 'button'), e.setAttribute('tabindex', '0')))
    sfx('papel-grande', { vol: 0.4 })
    sweep()
    begin()
    letters()
    lead(ms[0])
  })

  // ------------------------------------------------ the desk
  const begin = () => {
    go()
    all()
    drawEnv()
    signB.hidden = !(K.out.length || K.seen.some(Boolean) || K.lim)
    rest()
    if (K.out.length || K.lim || K.seen.some(Boolean)) return
    tm.also(ctx.entered.then(() => tm.wait(500)).then(() => { if (K.st === 'work' && !K.out.length) return speak(...(K.second ? (['again'] as const) : (['open', 'how'] as const))) }))
  }
  hello.querySelector('button')!.addEventListener('click', () => {
    hello.hidden = true
    K.st = 'work'
    sfx('papel', { vol: 0.35 })
    begin()
    lead(ms[0])
  })
  const help = stuck((n) => { if (K.st === 'work') speak(!K.out.length && !K.lim ? 'how' : n % 2 ? 'leave' : K.seen.some(Boolean) || !K.lim ? 'leave' : 'gaps') }, { after: 26, times: 3, when: () => K.st === 'work' && photo.hidden && !drag && !busy.size })

  const air: Layer[] = [loop('relogio', 0.1, { pan: 0.4 }), loop('escritorio', 0.05)]
  const ro = new ResizeObserver(() => fit())
  ro.observe(xb)
  void document.fonts.ready.then(() => !tm.dead && fit())
  if (K.st === 'end') {
    K.out = []
    K.theirs = [...K.plan]
    go()
    all()
    pin.hidden = false
    pinned(pin.querySelector('p')!, K.raw, false)
    closing(false)
  } else if (K.st === 'hello') {
    go()
    all()
    drawEnv()
    pinned(hello.querySelector('p')!, old ?? '', false)
    hello.hidden = false
  } else {
    begin()
    if (K.st === 'line') toLine()
    if (K.st === 'note') go(), all(), (signB.hidden = true), toNote()
  }

  ctx.onEnd(() => {
    tm.stop()
    talk++
    line?.stop()
    help.stop()
    ro.disconnect()
    draught?.stop()
    air.forEach((l) => l.stop())
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '2602',
    body: (L) => `<section class="xb" aria-labelledby="xb-h">
      <div class="xb-lamp" aria-hidden="true"></div>
      <article class="xb-sheet" aria-label="${T.report[L]}">
        <header><h1 id="xb-h">SCP-2602 <span class="sr-only">${T.h[L]}</span></h1><span>${T.sheet[L]}</span></header>
        <div class="xb-text"></div><div class="xb-probe" aria-hidden="true"></div>
        <canvas class="xb-crumbs" aria-hidden="true"></canvas>
        <footer><button type="button" class="xb-b xb-signb" hidden>${T.sign[L]}</button></footer>
        <p class="xb-stamp" hidden></p>
      </article>
      <p class="xb-say" role="status"></p>
      <button type="button" class="xb-env"><i></i><i></i><i></i><span>${T.envelope[L]}</span></button>
      <div class="xb-dish" aria-hidden="true"></div>
      <aside class="xb-pin" hidden><b>${T.note[L]}</b><p></p></aside>
      <button type="button" class="xb-b xb-again" hidden>${T.again[L]}</button>
      <form class="xb-card xb-line" autocomplete="off" hidden><label for="xb-years">${T.line[L]}</label><div class="xb-field"><p class="xb-ink" aria-hidden="true"></p><input id="xb-years" type="text" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div><button type="submit" class="xb-b">${T.blank[L]}</button></form>
      <form class="xb-card xb-note" autocomplete="off" hidden><label for="xb-to">${T.note[L]}</label><input id="xb-to" type="text" maxlength="70" placeholder="${T.noteHint[L]}" autocomplete="off" enterkeyhint="done"><button type="submit" class="xb-b">${T.pin[L]}</button></form>
      <div class="xb-card xb-hello" hidden><b>${T.found[L]}</b><p></p><button type="button" class="xb-b">${T.start[L]}</button></div>
      <div class="xb-photo" role="dialog" aria-modal="true" aria-label="${T.envelope[L]}" hidden><figure><div class="xb-print"></div><figcaption role="status"></figcaption></figure><button type="button" class="xb-b"></button></div>
      <div class="xb-er">${ERASER}</div>
      <div class="xb-hand" aria-hidden="true">${HAND}</div>
      <p id="xb-rub" class="sr-only">${T.rub[L]}</p>
      <p class="xb-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
