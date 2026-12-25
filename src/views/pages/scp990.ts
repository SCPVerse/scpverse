// SCP-990 (P29): your bed in the staff quarters. Keep still and you fall asleep; there is one dream a night, he is sitting in
// it already, and he says one thing about tomorrow. On waking you find the notebook where you wrote it all down.
import './scp990.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { yuleNow } from '../../data/yule'
import { bedroom, chair, defs, floor, g, I, lamp, P, r, A } from './scp990-art'
import { bell, DREAMS, type Api, type Dream, type Line } from './scp990-dreams'
import { check, day, draw, fateOf, keep, margin, nights, snapshot, tear, type Fate } from './scp990-fate'
import { FILE, HERE, LATE, MISSED, NAMES, RING, T, TALK } from './scp990-lines'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type Phase = 'bed' | 'falling' | 'dream' | 'empty' | 'book' | 'after'
interface Keep { phase: Phase; dream: Dream; fate: Fate; name: number; asked: number; did: string; told: boolean; at: number }
const NIGHT = ['#f6e8c6', '#10182f', '#efa53c', '#3c5c91']
const DARK = ['#93a5cf', '#0a1023', '#24335c', '#182548']
const DAY = ['#f9ecd0', '#1b2140', '#e4633f', '#9cc6cc']
const EMPTY = ['#e6e1d3', '#14151d', '#7f879b', '#3b3f4e']

const hash = (s: string) => [...s].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0, 7)
const dev = (k: string) => (import.meta.env.DEV ? new URLSearchParams(location.search).get(k) : null)
function plan(): Keep {
  check()
  const d = day()
  const old = nights()
  const last = (q: Dream) => old.map((n) => n.id).lastIndexOf(q.id)
  const least = Math.min(...DREAMS.map(last))
  const pool = DREAMS.filter((q) => last(q) === least)
  const seed = hash(d)
  const dream = DREAMS.find((q) => q.id === dev('dream')) ?? pool[seed % pool.length]
  return { phase: old.some((n) => n.d === d) ? 'after' : 'bed', dream, fate: draw(seed), name: (old.length + (seed % 2)) % NAMES.length, asked: 0, did: '', told: false, at: 0 }
}

function mount(ctx: PageCtx, k: Keep) {
  const { root, main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.dm')
  const svg = $<SVGSVGElement>('.dm-v')
  const say = $('.dm-say')
  const sayT = $('.dm-say p')
  const foot = $('.dm-foot')
  const book = $('.dm-nb')
  const wakeB = $<HTMLButtonElement>('.dm-wake')
  const rest = [...main.children].filter((e) => e !== stage) as HTMLElement[]
  const slow = reduced ? 0 : 1
  let ends: (() => void)[] = []
  let ticks: ((t: number, dt: number) => void)[] = []
  let kill = 0 // changes with every scene, so nothing late reaches the next one
  let page = -1
  const crickets = loop('noite', 0.25)
  const clock = loop('relogio', 0.16)

  // a site runs on the 24-hour clock in both languages, so the display always has the same five signs
  const time = () => { const d = yuleNow(); return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':') }
  const ink = (v: string[]) => ['--p', '--i', '--a', '--b'].forEach((n, i) => { root.style.setProperty(n, v[i]); svg.style.setProperty(n, v[i]) })
  /** Shows all of 370–1230 × 0–900 in any window. */
  const fit = () => {
    const a = stage.clientWidth / Math.max(1, stage.clientHeight)
    const h = Math.max(900, 860 / a)
    const w = h * a
    svg.setAttribute('viewBox', `${(800 - w / 2).toFixed(1)} ${(h > 900 ? 450 - h * 0.525 : 0).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`)
  }
  const point = (e: { clientX: number; clientY: number }): [number, number] => {
    const m = svg.getScreenCTM()
    if (!m) return [800, 450]
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return [q.x, q.y]
  }
  const clear = () => {
    kill++
    ends.forEach((f) => f())
    ends = []
    ticks = []
    if (svg.firstChild) gsap.killTweensOf(svg.querySelectorAll('*'))
    say.hidden = true
    wakeB.hidden = true
    stage.classList.remove('is-ring')
  }
  const wait = (ms: number, fn: () => void) => {
    const n = kill
    ctx.later(ms, () => n === kill && fn())
  }
  const lock = (on: boolean) => {
    root.classList.toggle('is-in', on)
    document.documentElement.style.overflow = on ? 'hidden' : ''
    rest.forEach((e) => (e.inert = on))
    if (on) window.scrollTo(0, 0)
  }
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | SVGElement | Window, n: K, fn: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => {
    el.addEventListener(n, fn as EventListener, o)
    ends.push(() => el.removeEventListener(n, fn as EventListener))
  }

  // ------------------------------------------------ his voice
  let queue: (() => void) | null = null
  const speak = (ln: Line) => {
    say.hidden = false
    const t = ln.t[L]
    sayT.innerHTML = `<span class="sr-only">${esc(t)}</span><span aria-hidden="true">${t.split(' ').map((w, i) => `<i style="--n:${i}">${esc(w)}</i>`).join(' ')}</span>`
    say.classList.toggle('is-long', t.length > 92)
    void voice(`990.${ln.k}`)
    svg.querySelectorAll<SVGGElement>('.who').forEach((w) => {
      const f = w.querySelector<SVGGElement>('.dm-front')
      const p = w.querySelector<SVGGElement>('.dm-side')
      if (!f || !p) return
      f.style.display = ''
      p.style.display = 'none'
      wait(3400, () => ((f.style.display = 'none'), (p.style.display = '')))
    })
    const base = 118 + (t.length % 5) * 6
    if (!reduced) for (let i = 0; i < Math.min(9, t.length / 9); i++) note({ f: base + ((i * 37) % 24), to: base - 14, type: 'triangle', dur: 0.11, vol: 0.018, at: i * 0.15 })
  }
  const read = (ln: Line) => 1500 + ln.t[L].length * 58
  /** Lines one after another. Speaking to him, or touching the words, goes on to the next. */
  const tell = (all: (Line | (() => void))[]): void => {
    const [a, ...b] = all
    if (!a) return void (queue = null)
    if (typeof a === 'function') return a(), tell(b)
    speak(a)
    let gone = false
    const go = () => {
      if (gone) return
      gone = true
      queue = null
      tell(b)
    }
    if (b.length) (queue = go), wait(read(a), go)
  }

  // ------------------------------------------------ the bed
  const room = (lit: boolean) => {
    clear()
    lock(false)
    const morning = k.phase === 'after' || k.phase === 'book'
    ink(morning ? DAY : NIGHT)
    svg.innerHTML = bedroom({ poster: s.poster as [string, string], lamp: s.lamp, time: time(), day: morning, near: morning, book: s.book }) + `<g class="dm-hot dm-lamp" data-act="lamp" role="button" tabindex="0" aria-label="${morning ? s.again : s.lamp}">${r(930, 250, 200, 270, 'transparent')}${lamp(!morning && lit)}</g>`
    fit()
    foot.hidden = false
    foot.innerHTML = morning
      ? `<div><h1>SCP-990 <span>${s.gone}</span></h1><p class="dm-lead" role="status">${s.goneP}</p></div><div class="dm-bs"><button type="button" data-do="book">${s.open}</button><button type="button" data-do="again" class="is-q">${s.again}</button></div>`
      : `<div><h1>SCP-990 <span>${s.h}</span></h1><p class="dm-lead" role="status">${s.lead}</p></div><div class="dm-bs"><button type="button" data-do="lamp">${s.lamp}</button></div>`
    lids(1)
    ends.push(() => clearInterval(tick))
    const tick = window.setInterval(() => svg.querySelector('.dm-time') && (svg.querySelector('.dm-time')!.textContent = time()), 5000)
    if (!morning && !reduced) gsap.to(svg.querySelector('.dm-quilt'), { y: -9, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
  }
  const lids = (open: number) => stage.style.setProperty('--open', open.toFixed(3))
  const off = () => {
    k.phase = 'falling'
    stage.classList.add('is-lids')
    sfx('botao')
    hush({ f: 2400, q: 3, dur: 0.04, vol: 0.2 })
    lock(true)
    ink(DARK)
    svg.querySelector('.dm-lamp')!.innerHTML = lamp(false)
    foot.innerHTML = `<div><p class="dm-lead is-still" role="status">${s.still}</p></div><div class="dm-bs"><button type="button" data-do="shut" hidden>${s.shut}</button></div>`
    stage.focus({ preventScroll: true })
    let shut = 0.12
    let lay = -0.5
    let line = 0
    let misses = 0
    let since = 0
    let lx = -1
    let ly = -1
    let breath = 0
    let long = 0
    const lead = () => foot.querySelector('.dm-lead')!
    const stir = (n: number) => {
      if (lay < 0) return
      const was = shut
      shut = Math.max(0.12, shut - n)
      lay = Math.min(lay, 0)
      if ((was > 0.3 && was - shut > 0.02 && since > 1.6) || since > 3.5) {
        lead().textContent = s.moved[misses++ % s.moved.length]
        since = 0
        line = 0
        if (misses >= 3) ($<HTMLButtonElement>('[data-do="shut"]').hidden = false)
      }
    }
    on(window, 'pointermove', (e) => {
      if (lx < 0) return void ((lx = e.clientX), (ly = e.clientY))
      const d = Math.hypot(e.clientX - lx, e.clientY - ly)
      lx = e.clientX
      ly = e.clientY
      if (d > 1.5) stir(Math.min(0.12, d / 420))
    })
    on(window, 'pointerdown', () => stir(0.2))
    on(window, 'keydown', (e) => !['Tab', 'Shift', 'Enter', ' '].includes(e.key) && stir(0.2))
    ticks.push((_, dt) => {
      since += dt
      lay += dt
      // whoever cannot keep still is let off
      if ((long += dt) > 16) $<HTMLButtonElement>('[data-do="shut"]').hidden = false
      if (lay > 0.35) shut = Math.min(1, shut + dt / (reduced ? 6 : 7.5))
      const w = reduced ? 0 : Math.sin(performance.now() / 900) * 0.018 * (1 - shut)
      lids(1 - shut + w)
      const n = shut > 0.82 ? 3 : shut > 0.58 ? 2 : shut > 0.34 ? 1 : 0
      if (n > line && since > 1.6) (line = n), (lead().textContent = s.on[n])
      if ((breath += dt) > 3.6) {
        breath = 0
        hush({ f: 420, to: 700, q: 0.6, dur: 1.4, vol: 0.05, attack: 0.7 })
        hush({ f: 600, to: 300, q: 0.6, dur: 1.7, vol: 0.05, attack: 0.5, at: 1.6 })
      }
      if (shut >= 1) sleep()
    })
    ends.push(() => (sleepNow = () => {}))
    sleepNow = () => (shut = 0.999, lay = 1)
  }
  let sleepNow = () => {}
  const sleep = () => {
    if (nights().some((n) => n.d === day())) empty()
    else dream()
  }

  // ------------------------------------------------ the dream
  const enter = (pal: string[], art: string) => {
    clear()
    lock(true)
    stage.classList.add('is-dream')
    ink(pal)
    svg.innerHTML = art
    fit()
    foot.hidden = true
    wakeB.hidden = false
    crickets.set(0)
    lids(0)
    const o = { v: 0 }
    gsap.to(o, { v: 1, duration: 1.6 * slow, ease: 'power2.inOut', onUpdate: () => lids(o.v), onComplete: () => (stage.classList.remove('is-lids'), lids(1)) })
    if (!reduced) {
      gsap.fromTo(svg, { scale: 1.12 }, { scale: 1, duration: 3, ease: 'power2.out' })
      ;[196, 294, 392, 588].forEach((f, i) => note({ f, dur: 4, vol: 0.03, type: 'triangle', at: i * 0.22, attack: 0.8 }))
    }
  }
  const dream = () => {
    const d = k.dream
    k.phase = 'dream'
    k.told = false
    k.at ||= Date.now()
    enter(d.pal, defs + d.art(L, time()) + `<g class="dm-ring" style="display:none">${bell(d)}</g>`)
    let done = false
    const moves: ((q: number, y: number) => void)[] = []
    const keys: ((dx: number, dy: number) => void)[] = []
    const acts = new Map<string, (el: SVGGElement) => void>()
    const drags = new Map<string, (dx: number, dy: number, q: number, y: number) => void>()
    const next = yuleNow()
    next.setDate(next.getDate() + 1)
    const api: Api = {
      svg, L, slow: reduced ? 0 : 1, time: time(), next, say: speak, isDone: () => done, later: wait,
      act: (id, fn) => void acts.set(id, fn), move: (fn) => void moves.push(fn), keys: (fn) => void keys.push(fn), drag: (id, fn) => void drags.set(id, fn), every: (fn) => void ticks.push(fn),
      done: (did = '') => {
        if (done) return
        done = true
        k.did = did
        help.stop()
        ;[262, 330, 392].forEach((f, i) => note({ f, dur: 2, vol: 0.035, type: 'triangle', at: 0.4 + i * 0.16, attack: 0.1 }))
        wait(900 * slow, () => tell([d.turn, { k: `fate.${k.fate.id}`, t: k.fate.say }, () => (k.told = true), RING, ring]))
      },
    }
    const help = stuck((n) => (n ? tell([d.hint]) : speak(d.hint)), { after: 14, times: 3, when: () => !done && !queue })
    ends.push(() => help.stop())
    d.run(api)
    // he is a button wherever he sits
    svg.querySelectorAll<SVGGElement>('.who').forEach((w, i) => {
      if (i) return w.setAttribute('aria-hidden', 'true')
      for (const [a, v] of Object.entries({ role: 'button', tabindex: '0', 'aria-label': s.him, 'data-act': 'him' })) w.setAttribute(a, v)
      w.classList.add('dm-hot')
    })
    const old = nights().at(-1)
    // in the interview on file he takes back his own name a moment after giving it
    const other = (k.name + 1) % NAMES.length
    const talk = [NAMES[k.name][1], ...d.talk, NAMES[other][1], TALK[(nights().length * 2) % TALK.length], TALK[(nights().length * 2 + 1) % TALK.length], d.hint]
    let said = 0
    acts.set('him', () => {
      if (queue) return queue()
      if (done) return
      const ln = talk[said++ % talk.length]
      if (ln === NAMES[k.name][1]) k.asked ||= 1
      if (ln === NAMES[other][1]) k.asked = 2
      speak(ln)
    })
    if (!reduced) {
      const blink = () => {
        const e = svg.querySelectorAll('.who .dm-eye')
        if (e.length) gsap.to(e, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08, yoyo: true, repeat: 1 })
        wait(2200 + Math.random() * 3200, blink)
      }
      blink()
      if (svg.querySelector('.who .dm-leg')) gsap.to(svg.querySelectorAll('.who .dm-leg'), { rotation: 2.6, svgOrigin: '20 -120', duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' })
    }
    wait(1500 * slow + 200, () => {
      const word = old?.fate ? (old.came ? LATE : margin(old, L) ? MISSED : null) : null
      if (!done) word ? tell([word, d.first]) : speak(d.first)
    })
    // ---- hands
    let held: { id: string; q: number; y: number; far: number } | null = null
    let shook = 0
    let sx = 0
    let sy = 0
    on(svg, 'pointerdown', (e) => {
      const b = (e.target as Element).closest<SVGGElement>('.dm-hot')
      const [q, y] = point(e)
      ;[sx, sy] = [e.clientX, e.clientY]
      moves.forEach((f) => f(q, y))
      if (b && drags.has(b.dataset.act!)) {
        held = { id: b.dataset.act!, q, y, far: 0 }
        svg.setPointerCapture(e.pointerId)
      }
    })
    on(svg, 'pointermove', (e) => {
      const [q, y] = point(e)
      moves.forEach((f) => f(q, y))
      if (stage.classList.contains('is-ring')) shake(Math.hypot(e.clientX - sx, e.clientY - sy) / 2600)
      ;[sx, sy] = [e.clientX, e.clientY]
      if (!held) return
      drags.get(held.id)!(q - held.q, y - held.y, q, y)
      held.far += Math.hypot(q - held.q, y - held.y)
      ;[held.q, held.y] = [q, y]
    })
    const drop = () => {
      // a drag is not also a tap
      if (held && held.far > 14) (mute = held.id), window.setTimeout(() => (mute = ''), 60)
      held = null
    }
    let mute = ''
    on(svg, 'pointerup', (e) => {
      const id = held?.id
      const far = held?.far ?? 0
      drop()
      // with the pointer captured, the click goes to the picture and not to the thing
      if (id && far <= 14) { mute = 'x'; window.setTimeout(() => (mute = ''), 60); acts.get(id)?.(svg.querySelector(`[data-act="${id}"]`)!); help.ok() }
      void e
    })
    on(svg, 'pointercancel', drop)
    const press = (b: SVGGElement) => {
      if (b.dataset.act === 'bell') return wake()
      help.ok()
      acts.get(b.dataset.act!)?.(b)
    }
    on(svg, 'click', (e) => {
      if (mute) return
      const b = (e.target as Element).closest<SVGGElement>('.dm-hot')
      if (b) press(b)
      else if (queue) queue()
      else help.miss()
    })
    on(window, 'keydown', (e) => {
      if ((e.target as Element).closest?.('input, dialog, .mn-p, .sp-top')) return
      const v = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
      if (v) (e.preventDefault(), keys.forEach((f) => f(...v)))
      if (stage.classList.contains('is-ring') && e.key !== 'Tab') shake(0.17)
      const b = (e.target as Element).closest?.<SVGGElement>('.dm-hot')
      if (b && (e.key === 'Enter' || e.key === ' ') && !e.repeat) (e.preventDefault(), press(b))
    })
    /** Moving is what ends it, the way keeping still began it. */
    const shake = (n: number) => {
      shook += n
      if (!reduced) gsap.fromTo(svg, { x: (Math.random() - 0.5) * 26 * shook, y: (Math.random() - 0.5) * 18 * shook }, { x: 0, y: 0, duration: 0.25, overwrite: 'auto' })
      if (shook > 1) wake()
    }
    const ring = () => {
      stage.classList.add('is-ring')
      const b = svg.querySelector<SVGGElement>('.dm-ring')!
      b.style.display = ''
      for (const [a, v] of Object.entries({ role: 'button', tabindex: '0', 'aria-label': s.ring, 'data-act': 'bell' })) b.setAttribute(a, v)
      b.classList.add('dm-hot')
      b.parentNode!.append(b)
      cap(x('an alarm clock ringing', 'um despertador tocando'))
      if (!reduced) {
        gsap.from(b, { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)' })
        gsap.to(b.querySelector('.dm-bell'), { rotation: 9, transformOrigin: '50% 50%', duration: 0.05, yoyo: true, repeat: -1 })
      }
      const go = () => {
        for (let i = 0; i < 9; i++) note({ f: i % 2 ? 1480 : 1244, dur: 0.07, vol: 0.03, at: i * 0.075, type: 'square' })
        wait(1500, go)
      }
      go()
      // whoever stays is woken by it in the end
      wait(26000, () => wake())
    }
    if (dev('ring')) wait(300, () => api.done())
  }
  /** The second time you lie down on the same day. */
  const empty = () => {
    k.phase = 'empty'
    enter(EMPTY, `${defs}${r(-1000, -900, 3600, 2600, I)}<ellipse cx="800" cy="690" rx="420" ry="70" fill="${A}" opacity=".5"/>${floor(1500)}<path d="M740 -900L380 690H1220L860 -900Z" fill="${P}" opacity=".12"/>${g(800, 700, chair, 1.3)}`)
    wait(1900, () => speak({ k: 'nobody', t: { en: T.en.nobody, 'pt-BR': T['pt-BR'].nobody } }))
    wait(5600, () => speak({ k: 'nobody2', t: { en: T.en.nobody2, 'pt-BR': T['pt-BR'].nobody2 } }))
    wait(9500, () => wake())
    on(svg, 'click', () => wake())
  }
  const wake = () => {
    const early = k.phase === 'dream' && !k.told
    if (k.phase === 'dream') keep({ d: day(), at: Date.now(), id: k.dream.id, name: k.asked ? NAMES[k.name][0] + (k.asked > 1 ? `|${NAMES[(k.name + 1) % NAMES.length][0]}` : '') : '', fate: k.told ? k.fate.id : null, did: k.did, base: snapshot() })
    clear()
    stage.classList.remove('is-dream')
    stage.classList.add('is-lids')
    if (!early) hush({ f: 1800, q: 2, dur: 0.05, vol: 0.2 })
    k.phase = 'after'
    const was = nights().length
    lids(0)
    room(false)
    lids(0)
    const o = { v: 0 }
    gsap.to(o, { v: 1, duration: 1.3 * slow, ease: 'power2.out', onUpdate: () => lids(o.v), onComplete: () => (stage.classList.remove('is-lids'), lids(1)) })
    crickets.set(0.1)
    page = was - 1
    wait(1100 * slow, () => openBook(true))
  }

  // ------------------------------------------------ the notebook
  const called = (v: string) => { const [n, m] = v.split('|'); return m ? s.name2.replace('{n}', n).replace('{m}', m) : s.name.replace('{n}', n) }
  const openBook = (write = false) => {
    const all = nights()
    k.phase = 'book'
    book.hidden = false
    stage.classList.add('is-book')
    foot.hidden = true
    if (page < 0 || page >= all.length) page = all.length - 1
    const n = all[page]
    const d = n && DREAMS.find((q) => q.id === n.id)
    sfx('papel-grande', { vol: 0.5 })
    hush({ f: 1800, to: 2600, q: 0.7, dur: 0.3, vol: 0.08, attack: 0.08 })
    const f = fateOf(n?.fate ?? null)
    const red = n ? margin(n, L) : ''
    const date = n ? new Date(`${n.d}T12:00`).toLocaleDateString(L, { weekday: 'long', day: 'numeric', month: 'long' }) : ''
    const lines = n && d ? [d.note[L], n.name ? called(n.name) : s.nameless, ...(f ? [s.said, `<b>“${f.say[L]}”</b>`] : [s.early])] : [s.torn]
    book.innerHTML = `<div class="nb-l">${d ? `<div class="nb-draw" style="--p:#fff;--i:#26305a;--a:#8f98b8;--b:#c9cfe0"><svg viewBox="370 0 860 760" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${s.drawing.replace('{p}', d.place[L])}">${defs}${d.art(L, '··:··')}</svg></div><p class="nb-cap">${d.place[L]}</p>` : ''}</div>
      <div class="nb-r"><h2 tabindex="-1">${n ? (n.d === day() ? `${s.dreamt}, ${date}` : date) : s.book}</h2><div class="nb-t">${lines.map((t, i) => `<p style="--n:${i}">${t}</p>`).join('')}</div>${red ? `<p class="nb-red">${esc(red)}</p>` : ''}</div>
      <nav class="nb-b">${all.length > 1 ? `<button type="button" data-do="prev" ${page <= 0 ? 'disabled' : ''}>${s.prev}</button><button type="button" data-do="next" ${page >= all.length - 1 ? 'disabled' : ''}>${s.next}</button>` : ''}<button type="button" data-do="close" class="is-main">${s.shutBook}</button>${all.length ? `<button type="button" data-do="tear">${s.tear}</button>` : ''}<p>${s.mine}</p></nav>`
    // a drawing has no buttons in it
    book.querySelectorAll('.nb-draw [tabindex]').forEach((e) => (e.removeAttribute('tabindex'), e.removeAttribute('role'), e.removeAttribute('aria-label')))
    const spot = book.querySelector('.nb-draw #dm-spot')
    spot?.remove()
    book.querySelector('.nb-draw [mask]')?.remove()
    book.classList.toggle('is-new', write && !reduced)
    if (write) for (let i = 0; i < 16; i++) hush({ f: 3200 + Math.random() * 900, q: 3, dur: 0.12, vol: 0.02, at: 0.4 + i * 0.22 })
    focusEnd(book.querySelector('h2')!)
  }
  const closeBook = () => {
    book.hidden = true
    stage.classList.remove('is-book')
    k.phase = 'after'
    room(false)
    foot.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }

  // ------------------------------------------------ wiring
  const act = (n: string | undefined) => {
    if (n === 'lamp' || n === 'again') k.phase === 'after' ? (stage.classList.add('is-lids'), off()) : k.phase === 'bed' && off()
    if (n === 'shut') sleepNow()
    if (n === 'book') openBook()
    if (n === 'close') closeBook()
    if (n === 'prev' || n === 'next') (page += n === 'prev' ? -1 : 1), openBook()
    if (n === 'tear') (tear(), (page = -1), openBook(), (stage.dataset.torn = '1'))
  }
  const click = (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-do]')
    if (b) return act(b.dataset.do)
    const h = (e.target as Element).closest<SVGGElement>('.dm-hot[data-act="lamp"]')
    if (h && (k.phase === 'bed' || k.phase === 'after')) act('lamp')
  }
  stage.addEventListener('click', click)
  say.addEventListener('click', () => queue?.())
  wakeB.addEventListener('click', () => wake())
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.mn-b[aria-expanded="true"], dialog[open]')) {
      if (k.phase === 'dream' || k.phase === 'empty') wake()
      else if (k.phase === 'falling') (k.phase = nights().some((n) => n.d === day()) ? 'after' : 'bed'), stage.classList.remove('is-lids'), room(true)
      else if (k.phase === 'book') closeBook()
    }
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as Element).closest?.('.dm-lamp') && !e.repeat) (e.preventDefault(), act('lamp'))
  }
  window.addEventListener('keydown', key, true)
  window.addEventListener('resize', fit)
  let raf = 0
  let last = performance.now()
  const t0 = last
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (document.hidden) return
    ;[...ticks].forEach((f) => f((now - t0) / 1000, dt))
  }
  raf = requestAnimationFrame(frame)
  const idle = stuck(() => (foot.querySelector('.dm-lead')!.textContent = s.idle), { when: () => k.phase === 'bed' && scrollY < 200 })

  // ------------------------------------------------ first time, or after a change of language
  if (k.phase === 'dream') dream()
  else if (k.phase === 'empty') empty()
  else {
    if (k.phase === 'falling') k.phase = nights().some((n) => n.d === day()) ? 'after' : 'bed'
    const b = k.phase === 'book'
    room(true)
    if (b) openBook()
  }
  if (import.meta.env.DEV) (window as unknown as { __990: unknown }).__990 = k
  ctx.onEnd(() => {
    clear()
    idle.stop()
    cancelAnimationFrame(raf)
    crickets.stop()
    clock.stop()
    lock(false)
    window.removeEventListener('keydown', key, true)
    window.removeEventListener('resize', fit)
    stage.removeEventListener('click', click)
    gsap.killTweensOf(svg)
    root.classList.remove('is-in')
  })
}

export const view = () => {
  setHere(...HERE)
  const k = plan()
  return scpPage({
    id: '990',
    body: (L) => {
      const s = T[L]
      return `<section class="dm" tabindex="-1" aria-label="${s.stage}"><svg class="dm-v" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"></svg><div class="dm-grain" aria-hidden="true"></div>
        <div class="dm-foot"></div><div class="dm-say" hidden><p aria-live="polite"></p></div><button type="button" class="dm-wake" hidden>${s.wake}</button>
        <div class="dm-nb" hidden></div><i class="dm-lid is-t" aria-hidden="true"></i><i class="dm-lid is-b" aria-hidden="true"></i></section>`
    },
    mount: (ctx) => mount(ctx, k),
    scene: (c, out, noise) => {
      // the hum of a building at night, and one note that never settles
      const n = noise()
      const f = c.createBiquadFilter()
      const v = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 240
      v.gain.value = 0.05
      n.connect(f).connect(v).connect(out)
      n.start()
      const nodes: AudioScheduledSourceNode[] = [n]
      for (const [q, w, r2] of [[98, 0.02, 0.05], [146.8, 0.012, 0.07], [220, 0.006, 0.031]]) {
        const o = c.createOscillator()
        const e = c.createGain()
        const m = c.createOscillator()
        const mg = c.createGain()
        o.frequency.value = q
        e.gain.value = w
        m.frequency.value = r2
        mg.gain.value = q * 0.012
        m.connect(mg).connect(o.frequency)
        o.connect(e).connect(out)
        o.start()
        m.start()
        nodes.push(o, m)
      }
      return { nodes }
    },
    file: FILE,
    ours: x('The dreams, his lines and what he says about tomorrow were written by SCPVerse. The man, the suit, the habit of changing his name, the danger that has not been born and the alarm clock come from the file. In the file he only visits Foundation staff; tonight that is you.', 'Os sonhos, as falas e o que ele diz sobre amanhã foram escritos pelo SCPVerse. O homem, o terno, a mania de trocar de nome, o perigo que ainda não nasceu e o despertador vêm da ficha. Na ficha ele só visita gente da Fundação; esta noite, é você.'),
  })
}
