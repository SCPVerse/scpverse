// SCP-073: he remembers every word he reads, and whatever comes from a plant falls apart when he touches it. So he needs
// somebody else's hands to turn the pages, and the only safe place for a note is the one that destroys it. The visitor
// turns the gate log for him, checks him on any line, and at the end decides whether to hand over a sentence of their own.
import './scp073.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import type { Lang } from '../../i18n'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { sfx, voice, type Line } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { archive, ARMS, BODY, BOXES, DEFS, HEAD, LOAD, SHOULDER, table, THUMB, type Place } from './scp073-art'
import { DAYS, dayOf, HERE, LINE, NOTES, PAGES, ROWS, rowOf, SAY, T, WHERE, x, type Row } from './scp073-lines'
import { dust, HANDF, paintNote, paintOwn, rot, sheet, type Sheet } from './scp073-paper'

type P2 = [number, number]
type Phase = 'in' | 'book' | 'two' | 'third' | 'blank' | 'boxes' | 'end'
type Hand = 'flat' | 'open' | 'grip'
type Box = 'tin' | 'crate' | 'card'
const LAST = PAGES / 2
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const rad = (d: number) => (d * Math.PI) / 180
const DAY = 86_400_000
interface Words { t: string; at: number }

/** What lasts for the visit: a change of language, or a walk round the site, does not wipe the table. */
let left = { at: -1e9, phase: 'in' as Phase }
let draft = ''
let gave = false
/** He was told something since the site was opened. If it is no longer in the browser, he does not say it. */
let told = false

/** Pages he has been shown, kept as pairs of spreads: [first, last, first, last…]. */
const pack = (s: Set<number>) => {
  const a = [...s].sort((p, q) => p - q)
  const o: number[] = []
  a.forEach((v, i) => {
    if (!i || a[i - 1] !== v - 1) o.push(v, v)
    else o[o.length - 1] = v
  })
  return o
}
const unpack = (a: number[]) => {
  const s = new Set<number>()
  for (let i = 0; i + 1 < a.length; i += 2) for (let v = Math.max(0, a[i]); v <= Math.min(LAST, a[i + 1]); v++) s.add(v)
  return s
}

// ------------------------------------------------------------------ a page of the log
/** The words of a line one by one: how they sound, and how they are printed. */
const tokens = (r: Row, L: Lang) => {
  const out: { say: string; print?: string; cut?: boolean }[] = [{ say: `${r.time}.`, print: r.time }]
  for (const w of `${r.who} ${r.did}`.split(' ')) out.push({ say: w, print: w })
  if (r.cross) {
    const c = r.cross.split(' ')
    c.forEach((w, i) => out.push({ say: w + (i === c.length - 1 ? ',' : ''), print: w, cut: true }))
    out.push({ say: L === 'en' ? 'crossed' : 'riscado,' })
    if (L === 'en') out.push({ say: 'out,' })
  }
  const w = r.what.split(' ')
  w.forEach((q, i) => out.push({ say: q + (i === w.length - 1 ? '.' : ''), print: q }))
  return out
}
const THUMB_INK = `<svg viewBox="0 0 40 50" aria-hidden="true"><g fill="none" stroke="#1c2a58" stroke-width="2.300" stroke-linecap="round" opacity=".5"><path d="M20 27c-1-5 5-5 5 0s-1 10-4 14M15 30c-3-9 5-14 11-9 5 4 4 13 1 21M11 34C6 22 14 11 24 14c9 3 10 14 7 25M8 28C7 14 18 5 28 10c6 3 8 9 8 15M10 41c2 2 3 4 4 6"/></g></svg>`
const COFFEE = `<svg viewBox="0 0 90 90" aria-hidden="true"><g fill="none" stroke="#8a5a2a"><circle cx="45" cy="45" r="35" stroke-width="6" opacity=".3"/><path d="M12 36A35 35 0 0 1 66 17" stroke-width="8" opacity=".34"/><path d="M20 70A35 35 0 0 0 78 56" stroke-width="3.500" opacity=".44"/></g><circle cx="82" cy="14" r="4" fill="#8a5a2a" opacity=".3"/></svg>`
/** How many lines a page shows; the last page always ends with whoever is reading it. */
let fits = ROWS
const rowAt = (p: number, i: number, L: Lang, now: Date) => rowOf(p, p === PAGES && i === fits - 1 ? ROWS - 1 : i, L, now)
function page(p: number, L: Lang, now: Date, turnable: boolean): string {
  if (p < 1 || p > PAGES) return `<div class="qn-in is-bare">${p < 1 ? `<b>${L === 'en' ? 'Gate' : 'Portaria'}</b><span>${L === 'en' ? 'Who came in, and with what' : 'Quem entrou, e com o quê'}</span>` : ''}</div>`
  const rows = Array.from({ length: fits }, (_, i) => {
    const r = rowAt(p, i, L, now)
    const t = tokens(r, L)
    const words = t.map((q, k) => (q.print ? `<i data-k="${k}"${q.cut ? ' class="is-cut"' : k === 0 ? ' class="is-t"' : ''}>${esc(q.print)}</i>` : '')).filter(Boolean).join(' ')
    const m = r.mark
    const end = m === 'coffee' ? `<em class="is-coffee">${COFFEE}</em>` : m === 'thumb' ? `<em class="is-thumb">${THUMB_INK}</em>` : ''
    return `<li><button type="button" class="qn-ln${m ? ` m-${m}` : ''}" data-p="${p}" data-i="${i}"${turnable ? '' : ' tabindex="-1"'}>${words}${end}</button></li>`
  })
  return `<div class="qn-in"><header>${esc(dayOf(p, now, L))}</header><ol>${rows.join('')}</ol><footer>${p}</footer></div>`
}
const blur = (p: number) => `<div class="qn-in is-fast"><header></header><ol>${'<li></li>'.repeat(fits)}</ol><footer>${p}</footer></div>`

// ------------------------------------------------------------------ sounds of this room
const S = {
  page: () => (sfx('papel', { vol: 0.34, rate: 1.1 }), hush({ f: 2300, to: 900, q: 0.7, dur: 0.16, vol: 0.05 })),
  tick: (k: number) => hush({ f: 1700 + (k % 5) * 160, to: 900, q: 1.1, dur: 0.045, vol: 0.055 }),
  /** Bronze on steel: two clear notes that do not quite agree. */
  hand: (v = 1) => (note({ f: 1864, dur: 0.5, vol: 0.035 * v }), note({ f: 2793, dur: 0.32, vol: 0.018 * v }), note({ f: 311, to: 280, type: 'triangle', dur: 0.09, vol: 0.06 * v })),
  rot: () => {
    for (let i = 0; i < 16; i++) hush({ f: 5200 - i * 190, to: 1800, q: 0.9, dur: 0.09 + (i % 3) * 0.05, vol: 0.022 + (i % 4) * 0.008, at: i * 0.13 + (i % 3) * 0.03 })
    hush({ f: 3200, to: 700, q: 0.4, dur: 2.5, vol: 0.05, attack: 0.5 })
  },
  sweep: () => {
    for (let i = 0; i < 4; i++) hush({ f: 4200, to: 2400, q: 0.5, dur: 0.34, vol: 0.05, at: i * 0.42, attack: 0.1 })
    note({ f: 1864, dur: 0.4, vol: 0.012, at: 0.1 })
  },
}

interface Note { id: 'a' | 'b' | 'c' | 'own'; el: HTMLElement; sh: Sheet; x: number; y: number; r: number; k: number; home: [number, number, number]; to: null | [number, number, number, number]; held: boolean; gone: boolean }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.qn')
  const svg = $<SVGSVGElement>('.qn-svg')
  const over = $<SVGSVGElement>('.qn-over')
  const J: Record<string, SVGGElement> = {}
  main.querySelectorAll<SVGGElement>('[data-j]').forEach((q) => (J[q.dataset.j!] = q))
  const say = $('.qn-say')
  const sr = $('.qn-sr')
  const slip = $('.qn-slip')
  const book = $('.qn-bk')
  const inner = $('.qn-bi')
  const L0 = $('.qn-pl')
  const R0 = $('.qn-pr')
  const nextB = $<HTMLButtonElement>('.qn-nx')
  const prevB = $<HTMLButtonElement>('.qn-pv')
  const wrap = $('.qn-own')
  const field = $<HTMLTextAreaElement>('.qn-own textarea')
  const giveB = $<HTMLButtonElement>('.qn-give')
  const keepB = $<HTMLButtonElement>('.qn-keep')
  const hushB = $<HTMLButtonElement>('.qn-hush')
  const againB = $<HTMLButtonElement>('.qn-again')
  const armB = $<HTMLButtonElement>('.qn-arm')
  const endP = $('.qn-end')
  const heap = dust($<HTMLCanvasElement>('.qn-dust'))
  const now = new Date()
  const boxes = Object.fromEntries((['card', 'crate', 'tin'] as Box[]).map((k) => [k, $<HTMLButtonElement>(`.qn-box[data-b="${k}"]`)])) as Record<Box, HTMLButtonElement>

  let phase: Phase = 'in'
  let run = 0
  /** What a scene that was cut short waits for: nothing ever comes. */
  const never = () => new Promise<void>(() => {})
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  const go = (p: Phase) => {
    phase = p
    root.dataset.st = p
    slip.classList.remove('is-on')
    measureSoon()
  }

  // ------------------------------------------------ the room, in pixels
  let W = 1, H = 1, tall = false
  let pl: Place = { W: 1, H: 1, vx: 0, vy: 0, ty: 0, t0: 0, t1: 0, s: 1, cx: 0 }
  let pw = 300, ph = 380
  let mirror: SVGPathElement | undefined
  const measure = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    if (!w || !h) return
    const same = w === W && h === H
    W = w
    H = h
    tall = W < 760 || W / H < 0.9
    const ty = Math.round(H * (tall ? 0.43 : 0.6))
    const s = (ty - (tall ? 82 : 86)) / 470
    pl = tall
      ? { W, H, vx: W * 0.55, vy: ty - 300 * s, ty, t0: W * 0.12, t1: W * 1.04, s, cx: Math.min(W * 0.68, W - 122 * s) }
      : { W, H, vx: W * 0.57, vy: ty - 300 * s, ty, t0: W * 0.4, t1: W * 0.9, s, cx: W * 0.67 }
    if (!same) {
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      over.setAttribute('viewBox', `0 0 ${W} ${H}`)
      $('.qn-room').innerHTML = archive(pl)
      $('.qn-tab').innerHTML = table(pl)
      mirror = $<SVGPathElement>('.qn-rfx')
      heap.size(W, H, { cx: pl.cx, ty, s })
    }
    pw = Math.floor(tall ? Math.min((W - 16) / 2, 330) : Math.min(330, W * 0.215))
    ph = Math.floor(tall ? Math.min(H - ty - 156, pw * 2.1) : Math.min(H * 0.43, pw * 1.36))
    // as many lines as this window can show whole
    fits = Math.round(lim(Math.floor((ph - (tall ? 54 : 62)) / (tall ? 56 : 60)), 3, ROWS))
    const st = stage.style
    st.setProperty('--pw', `${pw}px`)
    st.setProperty('--bh', `${ph}px`)
    st.setProperty('--bx', `${Math.round(tall ? W / 2 : W * 0.275)}px`)
    st.setProperty('--by', `${Math.round(H - ph - (tall ? 62 : 44))}px`)
    st.setProperty('--ty', `${ty}px`)
    st.setProperty('--sx', `${Math.round(tall ? 12 : W * 0.275 - pw)}px`)
    armB.style.cssText = `left:${pl.cx + 64 * s}px;top:${ty - 110 * s}px;width:${Math.max(48, 100 * s)}px;height:${Math.max(60, 176 * s)}px`
    lay()
    render()
  }
  let soon = 0
  const measureSoon = () => {
    cancelAnimationFrame(soon)
    soon = requestAnimationFrame(measure)
  }

  // ------------------------------------------------ his joints, each on a spring
  const V: Record<string, { v: number; s: number; t: number; k: number; c: number }> = {}
  const Q = (n: string, t: number, k = 46, c = 12) => {
    const q = (V[n] ??= { v: t, s: 0, t, k, c })
    q.t = t
    q.k = k
    q.c = c
  }
  const v = (n: string) => V[n]?.v ?? 0
  const hands: Record<'l' | 'r', Hand> = { l: 'flat', r: 'flat' }
  const arm = (s: 'l' | 'r', up: number, fore: number, len: number, hand: Hand, hl = 0.85, k = 46) => {
    Q(`u${s}`, up, k)
    Q(`f${s}`, fore, k)
    Q(`s${s}`, len, k)
    Q(`h${s}`, hl, k)
    hands[s] = hand
  }
  const rest = () => (arm('l', 20, -34, 0.6, 'flat', 0.8), arm('r', -20, 34, 0.6, 'flat', 0.8))
  const offer = () => arm('l', 27, 46, 0.76, 'open', 0.92)
  /** A step back from the table, hands to himself. */
  const spare = () => (arm('l', 10, -86, 0.72, 'grip', 0.7), arm('r', -10, 88, 0.72, 'grip', 0.7))
  const kin = (s: 'l' | 'r', more = 0): P2 => {
    const a = rad(v(`u${s}`))
    const b = rad(v(`u${s}`) + v(`f${s}`))
    const l = SHOULDER.low * v(`s${s}`) + more
    return [SHOULDER[s][0] - Math.sin(a) * SHOULDER.up - Math.sin(b) * l, SHOULDER[s][1] + Math.cos(a) * SHOULDER.up + Math.cos(b) * l]
  }
  const scr = (p: P2): P2 => [pl.cx + (v('bx') + p[0]) * pl.s, pl.ty + p[1] * pl.s]
  const palm = () => scr(kin('l', 34))
  /** Where the palm will be once the arm is there. */
  const palmAt = (up: number, fore: number, len: number): P2 => scr([SHOULDER.l[0] - Math.sin(rad(up)) * SHOULDER.up - Math.sin(rad(up + fore)) * (SHOULDER.low * len + 34), SHOULDER.l[1] + Math.cos(rad(up)) * SHOULDER.up + Math.cos(rad(up + fore)) * (SHOULDER.low * len + 34)])
  let eyes: 'open' | 'shut' = 'open'
  let blink = 0
  let mouth: 'calm' | 'smile' | 'talk' = 'calm'
  let base: 'calm' | 'smile' = 'calm'
  const shut = (on: boolean) => {
    eyes = on ? 'shut' : 'open'
    root.classList.toggle('is-shut', on)
  }
  /** He looks at a point of the screen. */
  const look = (px: number, py: number) => {
    const [hx, hy] = scr([-10, -366])
    const a = Math.atan2(py - hy, px - hx)
    const d = Math.min(1, Math.hypot(px - hx, py - hy) / (150 * pl.s))
    Q('ix', Math.cos(a) * 4.6 * d, 120, 18)
    Q('iy', Math.sin(a) * 3 * d, 120, 18)
    Q('head', lim((hx - px) / W, -0.4, 0.6) * -9 - Math.max(0, Math.sin(a)) * 3, 40, 12)
  }
  const atBook = () => look(tall ? W * 0.5 : W * 0.275, H * 0.78)
  const atYou = () => (Q('ix', 0, 120, 18), Q('iy', 1, 120, 18), Q('head', 0, 40, 12))

  // ------------------------------------------------ talking: every word takes exactly as long as the last
  let turnNo = 0
  let busy = false
  let hurry = false
  let line: Line | null = null
  interface Say { t: string; key?: string; own?: boolean; on?: (k: number) => void }
  /** Whatever he was in the middle of (looking at his hand, his head down) ends when something else begins. */
  let odd = false
  const tidy = () => {
    if (!odd) return
    odd = false
    arm('r', -20, 34, 0.6, 'flat', 0.8)
    Q('bow', 0)
  }
  const speak = async (...parts: (string | Say)[]) => {
    const r = run
    const me = ++turnNo
    line?.stop()
    tidy()
    const alive = () => r === run && me === turnNo
    busy = true
    hurry = false
    const list = parts.map((p): Say => (typeof p === 'string' ? { t: SAY[p][L], key: `073.${p}` } : p))
    say.classList.remove('is-off')
    say.innerHTML = ''
    say.hidden = false
    sr.textContent = `${T.him[L]}: ${list.map((p) => p.t).join(' ')}`
    let words = 0
    for (const p of list) {
      const el = document.createElement('span')
      if (p.own) el.className = 'is-own'
      say.append(el, p.own ? '' : ' ')
      const l = p.key ? await voice(p.key, { through: 'dry' }) : null
      if (!alive()) return l?.stop(), never()
      line = l
      if (p.own) {
        // the visitor's own words come out whole, line breaks and all
        el.textContent = p.t
        if (!reduced) for (let i = 0; i < 6 && !hurry; i++) {
          mouth = i % 2 ? 'calm' : 'talk'
          await new Promise((ok) => later(230, () => ok(0)))
          if (!alive()) return never()
        }
        mouth = base
        words += p.t.split(/\s+/).length
        continue
      }
      const ws = p.t.split(' ')
      words += ws.length
      const pace = l?.on ? (l.seconds * 1000) / ws.length : reduced ? 0 : 205
      for (const [i, w] of ws.entries()) {
        el.textContent += (i ? ' ' : '') + w
        p.on?.(i)
        mouth = i % 2 ? base : 'talk'
        if (pace && !hurry) await new Promise((ok) => later(pace, () => ok(0)))
        if (!alive()) return l?.stop(), never()
      }
      mouth = base
      if (l?.on && !hurry) await Promise.race([l.done, new Promise((ok) => later(1200, () => ok(0)))])
      if (hurry) l?.stop()
      if (!alive()) return never()
      if (!hurry) await new Promise((ok) => later(reduced ? 60 : 260, () => ok(0)))
      if (!alive()) return never()
    }
    busy = false
    const t0 = performance.now()
    const stay = reduced ? 700 + words * 170 : 500 + words * 60
    while (performance.now() - t0 < stay && !hurry) {
      await new Promise((ok) => later(50, () => ok(0)))
      if (!alive()) return never()
    }
  }
  const quiet = () => {
    turnNo++
    line?.stop()
    busy = false
    mouth = base
    say.classList.add('is-off')
  }

  // ------------------------------------------------ the book
  let seen = unpack(getNote<number[]>('073.seen', []))
  let at = lim(Math.round(getNote('073.page', 0)), 0, LAST)
  let moves = 0
  let shown = 0
  let asked = 0
  let asking = false
  let muted = false
  let fell = false
  let coach = 0
  const leaves = new Set<HTMLElement>()
  const store = () => {
    setNote('073.page', at)
    setNote('073.seen', pack(seen))
  }
  const render = () => {
    const tab = phase === 'book'
    L0.innerHTML = page(at * 2, L, now, tab)
    R0.innerHTML = page(at * 2 + 1, L, now, tab)
    inner.style.setProperty('--a', String(Math.round(2 + (at / LAST) * 9)))
    inner.style.setProperty('--b', String(Math.round(2 + (1 - at / LAST) * 9)))
    nextB.disabled = at >= LAST
    prevB.disabled = at <= 0
  }
  /** With his eyes open, whatever lies open in front of him is learned. */
  const learn = () => {
    if (eyes === 'shut' || (phase !== 'book' && phase !== 'in')) return
    if (!seen.has(at)) (shown += 2), seen.add(at)
  }
  const leaf = (s: number, th: number, fast = false) => {
    const el = document.createElement('div')
    el.className = 'qn-leaf'
    el.setAttribute('aria-hidden', 'true')
    el.innerHTML = `<div class="qn-pg is-f">${fast ? blur(s * 2 + 1) : page(s * 2 + 1, L, now, false)}</div><div class="qn-pg is-b">${fast ? blur(s * 2 + 2) : page(s * 2 + 2, L, now, false)}</div>`
    inner.append(el)
    leaves.add(el)
    bend(el, th)
    return el
  }
  const bend = (el: HTMLElement, th: number) => {
    el.style.transform = `rotateY(${(-th).toFixed(2)}deg)`
    el.style.setProperty('--sh', Math.sin(rad(th)).toFixed(3))
    el.dataset.th = String(th)
  }
  const drop = (el: HTMLElement) => (el.remove(), leaves.delete(el))
  const PERS = 2200
  /** The angle that keeps the point that was grabbed, r pixels from the spine, under the finger. */
  const angle = (px: number, r: number) => {
    const f = (t: number) => (r * Math.cos(t) * PERS) / (PERS - r * Math.sin(t))
    let a = 0
    let b = Math.PI
    if (px >= f(a)) return 0
    if (px <= f(b)) return 180
    for (let i = 0; i < 24; i++) {
      const m = (a + b) / 2
      if (f(m) > px) a = m
      else b = m
    }
    return ((a + b) / 2) * (180 / Math.PI)
  }
  /** Only the pages under the turning leaf. */
  const under = (l: number, r: number) => {
    L0.innerHTML = page(l, L, now, false)
    R0.innerHTML = page(r, L, now, false)
  }
  const glide = (el: HTMLElement, to: number, ms: number) =>
    new Promise<void>((ok) => {
      const a = Number(el.dataset.th)
      if (reduced || ms < 20) return bend(el, to), ok()
      const t0 = performance.now()
      const step = (t: number) => {
        if (!el.isConnected) return ok()
        const k = lim((t - t0) / ms, 0, 1)
        bend(el, mix(a, to, k * (2 - k)))
        if (k < 1) requestAnimationFrame(step)
        else ok()
      }
      requestAnimationFrame(step)
    })
  let turning = false
  /** One leaf over, from wherever it is now. */
  const finish = async (el: HTMLElement, dir: 1 | -1, done: boolean) => {
    turning = true
    const th = Number(el.dataset.th)
    const to = done === dir > 0 ? 180 : 0
    if (done) S.page()
    await glide(el, to, 90 + Math.abs(to - th) * 1.5)
    if (done) at += dir
    render()
    drop(el)
    turning = false
    if (done) turned(1, dir)
  }
  const one = (dir: 1 | -1) => {
    if (turning || pour || (dir > 0 ? at >= LAST : at <= 0)) return
    if (reduced) {
      at += dir
      S.page()
      render()
      return void turned(1, dir)
    }
    const el = leaf(dir > 0 ? at : at - 1, dir > 0 ? 0 : 180)
    under(dir > 0 ? at * 2 : at * 2 - 2, dir > 0 ? at * 2 + 3 : at * 2 + 1)
    void finish(el, dir, true)
  }
  /** Many leaves, for as long as it is held or for `n` of them. */
  let pour: null | { dir: 1 | -1; left: number; held: boolean; done: number } = null
  const run30 = (dir: 1 | -1, n: number, held: boolean) => {
    if (pour) return void ((pour.held = held), (pour.left = Math.max(pour.left, n)))
    if (dir > 0 ? at >= LAST : at <= 0) return
    pour = { dir, left: n, held, done: 0 }
    cap(x('pages running past', 'páginas correndo'))
    root.classList.add('is-pour')
    const tickOne = () => {
      const p = pour
      if (!p) return
      if ((p.left <= 0 && !p.held) || (p.dir > 0 ? at >= LAST : at <= 0)) {
        pour = null
        root.classList.remove('is-pour')
        render()
        learn()
        later(reduced ? 0 : 260, () => turned(p.done, p.dir))
        return
      }
      const step = reduced ? Math.min(15, p.dir > 0 ? LAST - at : at, Math.max(1, p.left)) : 1
      for (let i = 0; i < step; i++) (at += p.dir), learn()
      p.left -= step
      p.done += step
      S.tick(p.done)
      if (!reduced) {
        const el = leaf(p.dir > 0 ? at - 1 : at, p.dir > 0 ? 0 : 180, true)
        void glide(el, p.dir > 0 ? 180 : 0, 230).then(() => drop(el))
        if (p.dir > 0) (R0.innerHTML = page(at * 2 + 1, L, now, false)), later(200, () => pour && (L0.innerHTML = blur(at * 2)))
        else (L0.innerHTML = page(at * 2, L, now, false)), later(200, () => pour && (R0.innerHTML = blur(at * 2 + 1)))
        inner.style.setProperty('--a', String(Math.round(2 + (at / LAST) * 9)))
        inner.style.setProperty('--b', String(Math.round(2 + (1 - at / LAST) * 9)))
      } else render()
      // he reads, and his eyes show it
      if (eyes === 'open') Q('ix', p.done % 2 ? -5 : -1.5, 400, 26)
      later(reduced ? 260 : p.done > 24 ? 34 : 62, tickOne)
    }
    tickOne()
  }
  const letBe = () => {
    if (pour) (pour.held = false), (pour.left = Math.min(pour.left, 0))
  }

  /** After the pages have come to rest. */
  const turned = (n: number, dir: 1 | -1) => {
    help.ok()
    learn()
    store()
    moves++
    muted = false
    tidy()
    slip.classList.remove('is-on')
    if (phase !== 'book') return
    sr.textContent = `${T.page[L]} ${Math.max(1, at * 2)}${at > 0 && at < LAST ? `, ${at * 2 + 1}` : ''}`
    if (eyes === 'shut') return
    atBook()
    if (asked && !fell && dir > 0) return void two()
    const me = ++coach
    if (asked) return void quiet()
    if (shown >= 24 || n >= 6 || moves >= 9) {
      quiet()
      return void later(900, () => me === coach && phase === 'book' && !pour && !drag && !asking && void pick())
    }
    if (moves === 1) void speak('read')
    else if (moves === 3) void speak('faster')
    else if (moves === 2 || moves === 4) quiet()
  }
  const pick = async () => {
    asking = true
    atYou()
    run++
    void later(reduced ? 200 : 1500, () => asking && shut(true))
    await speak('pick')
  }
  /** Somebody puts a finger on a line. He says it with his eyes closed. */
  const ask = async (p: number, i: number) => {
    if (phase !== 'book' || pour || turning) return
    run++
    coach++
    muted = false
    slip.classList.remove('is-on')
    help.ok()
    main.querySelectorAll('.qn-ln.is-on, .qn-ln i.is-said').forEach((q) => q.classList.remove('is-on', 'is-said'))
    const el = main.querySelector<HTMLElement>(`.qn-bi > .qn-pg .qn-ln[data-p="${p}"][data-i="${i}"]`)
    el?.classList.add('is-on')
    asking = true
    base = 'calm'
    quiet()
    const was = eyes
    // with his eyes open he has just read it: only a page turned while they were closed can be new to him
    if (was === 'open') learn()
    shut(true)
    S.hand(0.4)
    await wait(was === 'open' ? 500 : 250)
    if (!seen.has(Math.floor(p / 2))) {
      await speak('unseen')
      shut(false)
      atBook()
      await wait(700)
      learn()
      store()
      el?.classList.remove('is-on')
      asking = false
      await speak('seen')
      return void pickAgain()
    }
    const r = rowAt(p, i, L, now)
    const t = tokens(r, L)
    const printed = t.map((q, k) => (q.print ? el?.querySelector(`[data-k="${k}"]`) : null))
    await speak({ t: LINE(p, i, L) }, { t: t.map((q) => q.say).join(' '), on: (k) => printed[k]?.classList.add('is-said') }, ...(r.mark && r.mark !== 'cross' ? [r.mark] : []))
    asked++
    base = 'smile'
    mouth = 'smile'
    shut(false)
    atYou()
    asking = false
    learn()
    store()
    await wait(500)
    if (asked === 1) await speak('more')
    quiet()
    base = 'calm'
    mouth = 'calm'
    atBook()
  }
  const pickAgain = async () => {
    atYou()
    await wait(400)
    quiet()
    atBook()
  }
  // -- the hand on the page
  let drag: null | { id: number; dir: 1 | -1 | 0; sx: number; sy: number; r: number; el: HTMLElement | null; lx: number; lt: number; vx: number; still: number } = null
  let skip = 0
  const spine = () => {
    const b = inner.getBoundingClientRect()
    return b.left + b.width / 2
  }
  book.addEventListener('pointerdown', (e) => {
    if (e.button || phase !== 'book' || turning || pour || (e.target as Element).closest('.qn-nx, .qn-pv')) return
    drag = { id: e.pointerId, dir: 0, sx: e.clientX, sy: e.clientY, r: 0, el: null, lx: e.clientX, lt: performance.now(), vx: 0, still: 0 }
  })
  book.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    const dx = e.clientX - d.sx
    if (!d.dir) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - d.sy) * 0.7) return
      const right = d.sx > spine()
      const dir = dx < 0 ? 1 : -1
      if ((dir > 0) !== right || (dir > 0 ? at >= LAST : at <= 0)) return void (drag = null)
      d.dir = dir
      d.r = Math.max(44, Math.abs(d.sx - spine()))
      book.setPointerCapture(e.pointerId)
      coach++
      if (!busy) quiet()
      if (!reduced) {
        d.el = leaf(dir > 0 ? at : at - 1, dir > 0 ? 0 : 180)
        under(dir > 0 ? at * 2 : at * 2 - 2, dir > 0 ? at * 2 + 3 : at * 2 + 1)
      }
      root.classList.add('is-drag')
    }
    const t = performance.now()
    const dt = Math.max(1, t - d.lt)
    d.vx = mix(d.vx, (e.clientX - d.lx) / dt, Math.min(1, dt / 40))
    d.lx = e.clientX
    d.lt = t
    if (d.el) bend(d.el, angle(e.clientX - spine(), d.r))
  })
  const quick = () => Math.max(0.9, pw / 330)
  const letGo = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag
    drag = null
    if (!d.dir) return
    skip = performance.now()
    root.classList.remove('is-drag')
    const dir = d.dir
    const idle = performance.now() - d.lt
    const vel = idle > 90 ? 0 : -d.vx * dir
    const gone = -(e.clientX - d.sx) * dir
    if (e.type !== 'pointercancel' && vel > quick() && gone > 34) {
      // a quick pull sends thirty pages over
      if (d.el) {
        const el = d.el
        void glide(el, dir > 0 ? 180 : 0, 130).then(() => drop(el))
        at += dir
        learn()
        later(60, () => run30(dir, 14, false))
      } else run30(dir, 15, false)
      return
    }
    if (!d.el) return void (gone > 60 && one(dir))
    const th = Number(d.el.dataset.th)
    const done = e.type !== 'pointercancel' && (dir > 0 ? th > 78 || (vel > 0.25 && th > 12) : th < 102 || (vel > 0.25 && th < 168))
    void finish(d.el, dir, done)
  }
  book.addEventListener('pointerup', letGo)
  book.addEventListener('pointercancel', letGo)
  book.addEventListener('click', (e) => {
    const q = (e.target as Element).closest<HTMLElement>('.qn-ln')
    if (!q || performance.now() - skip < 300) return
    void ask(Number(q.dataset.p), Number(q.dataset.i))
  })
  book.addEventListener('keydown', (e) => {
    if (phase !== 'book') return
    const on = (e.target as Element).closest<HTMLElement>('.qn-ln')
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const dir = e.key === 'ArrowRight' ? 1 : -1
      if (on) book.focus({ preventScroll: true })
      if (e.shiftKey) run30(dir, 15, false)
      else one(dir)
    } else if (on && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault()
      const all = [...main.querySelectorAll<HTMLElement>('.qn-bi > .qn-pg .qn-ln')]
      all[lim(all.indexOf(on) + (e.key === 'ArrowDown' ? 1 : -1), 0, all.length - 1)]?.focus({ preventScroll: true })
    }
  })
  for (const [b, dir] of [[nextB, 1], [prevB, -1]] as const) {
    let hold = 0
    let poured = false
    b.addEventListener('pointerdown', (e) => {
      if (e.button || phase !== 'book') return
      poured = false
      b.setPointerCapture(e.pointerId)
      hold = later(330, () => {
        poured = true
        coach++
        run30(dir, 1, true)
      })
    })
    const off = () => (clearTimeout(hold), letBe())
    b.addEventListener('pointerup', off)
    b.addEventListener('pointercancel', off)
    b.addEventListener('lostpointercapture', off)
    b.addEventListener('contextmenu', (e) => e.preventDefault())
    b.addEventListener('click', () => {
      if (poured) return void (poured = false)
      if (phase === 'book') coach++, one(dir)
    })
  }

  // ------------------------------------------------ the notes
  const size = () => (tall ? 17 : 21)
  const notes: Partial<Record<Note['id'], Note>> = {}
  const noteBox = () => (tall ? [Math.min(W * 0.74, 292), 172] : [368, 232])
  const homes = (): Record<Note['id'], [number, number, number]> =>
    tall
      ? { a: [W * 0.41, H * 0.71, -4], b: [W * 0.59, H * 0.875, 3], c: [W * 0.5, H * 0.76, -2], own: [W * 0.5, Math.max(H * 0.66, pl.ty + 98 + ownH() / 2), 0] }
      : { a: [W * 0.23, H * 0.76, -4], b: [W * 0.5, H * 0.81, 3], c: [W * 0.3, H * 0.77, -2], own: [W * 0.29, H * 0.72, 0] }
  /** On a short phone the last sheet is shorter, so that what he says, the sheet and the buttons all fit. */
  const ownH = () => (tall ? (H < 740 ? 156 : 184) : 236)
  const make = (id: 'a' | 'b' | 'c' | 'own'): Note => {
    const own = id === 'own'
    const [w, h0] = own ? [tall ? Math.min(W - 36, 340) : 430, ownH()] : noteBox()
    const sh = sheet(w, h0 + (id === 'c' && tall ? 22 : 0))
    let el: HTMLElement
    if (own) {
      el = wrap
      el.querySelector('canvas')?.remove()
      el.prepend(sh.cv)
      el.hidden = false
      el.style.opacity = '1'
    } else {
      el = document.createElement('button')
      ;(el as HTMLButtonElement).type = 'button'
      el.className = 'qn-note'
      el.dataset.n = id
      el.setAttribute('aria-label', `${{ a: T.noteA, b: T.noteB, c: T.noteC }[id][L]}: “${NOTES[id].t[L].replace(/~/g, '')}”`)
      el.append(sh.cv)
      $('.qn-notes').append(el)
    }
    el.style.width = `${w}px`
    el.style.height = `${sh.h}px`
    const n: Note = { id, el, sh, x: W * 0.3, y: H + 200, r: 8, k: 1, home: homes()[id], to: null, held: false, gone: false }
    notes[id] = n
    if (own) own0(n)
    else paintNote(sh, id, L, size())
    if (!own) hold(n)
    put(n)
    return n
  }
  const own0 = (n: Note) => {
    const low = tall && H < 740
    const s = low ? 17 : tall ? 18 : 23
    const [pad, top, ln] = [tall ? 20 : 26, low ? 24 : tall ? 32 : 40, low ? 25 : Math.round(s * 1.62)]
    field.style.cssText = `font:600 ${s}px/${ln}px ${HANDF};padding:0 ${pad}px;top:${top}px;height:${n.sh.h - top - 6}px`
    paintOwn(n.sh, '', s, pad, top, ln)
    const paint = (on: boolean) => {
      paintOwn(n.sh, on ? field.value : '', s, pad, top, ln)
      field.style.visibility = on ? 'hidden' : ''
    }
    paintOwnNow = paint
  }
  let paintOwnNow: (on: boolean) => void = () => {}
  const lay = () => {
    const h = homes()
    stage.style.setProperty('--oy', `${Math.round(h.own[1] + ownH() / 2 + 10)}px`)
    for (const n of Object.values(notes)) if (n && !n.gone) n.home = h[n.id]
    if (typing && tall && notes.own) (notes.own.home = [W * 0.5, pl.ty + 6 + ownH() / 2, 0]), stage.style.setProperty('--oy', `${Math.round(pl.ty + ownH() + 16)}px`)
    const bw = tall ? Math.min(118, W * 0.3) : 190
    const X = tall ? [0.18, 0.5, 0.82] : [0.24, 0.4, 0.56]
    ;(['card', 'crate', 'tin'] as Box[]).forEach((k, i) => {
      const b = boxes[k]
      b.style.width = `${bw}px`
      b.style.left = `${W * X[i] - bw / 2}px`
      b.style.top = `${H * (tall ? 0.7 : 0.72)}px`
    })
  }
  const put = (n: Note) => (n.el.style.transform = `translate(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px) translate(-50%, -50%) rotate(${n.r.toFixed(2)}deg) scale(${n.k.toFixed(3)})`)
  /** Where his open hand waits. It does not change when he lifts it to meet the sheet. */
  const reach = () => palmAt(27, 46, 0.76)
  /** Smaller as it goes away from us along the table. */
  const far = (y: number, home: number) => mix(1, tall ? 0.6 : 0.62, lim((home - y) / Math.max(60, home - reach()[1]), 0, 1))
  const nearHand = (n: Note) => {
    // any part of the sheet may meet the hand, once it has been carried more than half of the way
    const [px, py] = reach()
    const dx = Math.max(0, Math.abs(n.x - px) - (n.sh.w * n.k) / 2)
    const dy = Math.max(0, Math.abs(n.y - py) - (n.sh.h * n.k) / 2)
    return n.home[1] - n.y > (n.home[1] - py) * 0.5 && Math.hypot(dx, dy) < (root.classList.contains('is-near') ? 56 : 30) * Math.max(0.8, pl.s)
  }
  let reading = 0
  const shownNote = new Set<string>()
  /** Held up high enough for him to read, and long enough. */
  const watch = (n: Note, dt: number) => {
    if (n.gone || (n.id !== 'a' && n.id !== 'b') || phase !== 'two' || !twoReady) return
    const up = n.y < pl.ty + H * (tall ? 0.14 : 0.1)
    if (!up || shownNote.has(n.id)) return
    reading += dt
    look(n.x, n.y)
    Q('ix', v('ix') + Math.sin(performance.now() / 90) * 0.8, 300, 20)
    if (reading > 0.75) {
      reading = 0
      shownNote.add(n.id)
      help.ok()
      void read()
    }
  }
  const read = async () => {
    run++
    slip.classList.remove('is-on')
    if (shownNote.size < 2) return void speak('other').then(quiet)
    await speak('first')
    await speak('hand')
    for (const id of ['a', 'b'] as const) {
      const n = notes[id]
      if (n) (n.held = false), (n.to = [W * 0.26, H + 260, 6, 1])
    }
    S.page()
    await wait(700)
    clear('a')
    clear('b')
    void third()
  }
  const clear = (id: Note['id']) => {
    const n = notes[id]
    if (!n) return
    n.gone = true
    if (id === 'own') n.el.hidden = true
    else n.el.remove()
    delete notes[id]
  }
  // -- picking a note up
  let grab: null | { n: Note; id: number; gx: number; gy: number; far: boolean; sx: number; sy: number } = null
  const start = (n: Note, e: PointerEvent, el: HTMLElement) => {
    if (e.button || n.gone || n === giving) return
    const b = stage.getBoundingClientRect()
    const a = rad(-n.r)
    const [dx, dy] = [(e.clientX - b.left - n.x) / n.k, (e.clientY - b.top - n.y) / n.k]
    grab = { n, id: e.pointerId, gx: dx * Math.cos(a) - dy * Math.sin(a), gy: dx * Math.sin(a) + dy * Math.cos(a), far: false, sx: e.clientX, sy: e.clientY }
    void el
  }
  const move = (e: PointerEvent, el: HTMLElement) => {
    if (!grab || e.pointerId !== grab.id) return
    const { n } = grab
    if (!grab.far) {
      if (Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 8) return
      grab.far = true
      el.setPointerCapture(e.pointerId)
      n.held = true
      n.to = null
      if (n.id === 'own') field.blur(), paintOwnNow(true)
      n.el.classList.add('is-held')
      if (!busy) quiet()
      sfx('papel', { vol: 0.25 })
      if ((n.id === 'c' || n.id === 'own') && !busy) offer()
    }
    const b = stage.getBoundingClientRect()
    const py = e.clientY - b.top
    n.k = far(py, n.home[1])
    n.r += (0 - n.r) * 0.25
    // the point that was picked never leaves the finger
    const a = rad(n.r)
    n.x = e.clientX - b.left - (grab.gx * Math.cos(a) - grab.gy * Math.sin(a)) * n.k
    n.y = py - (grab.gx * Math.sin(a) + grab.gy * Math.cos(a)) * n.k
    put(n)
    look(n.x, n.y)
    const near = nearHand(n)
    // the open hand comes up to meet it, and the shadow closes in: here is where it would land
    if (near !== root.classList.contains('is-near') && (n.id === 'c' || n.id === 'own')) near ? arm('l', 29, 54, 0.8, 'open', 0.95) : offer()
    root.classList.toggle('is-near', near)
    if (near && (n.id === 'a' || n.id === 'b') && phase === 'two') spare()
  }
  const end = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return
    const { n, far: moved } = grab
    grab = null
    if (!moved) return
    skip = performance.now()
    n.held = false
    n.el.classList.remove('is-held')
    root.classList.remove('is-near')
    const there = e.type !== 'pointercancel' && nearHand(n)
    if (n.id === 'a' || n.id === 'b') {
      rest()
      if (there && !shownNote.has(n.id) && phase === 'two' && twoReady && !busy) void speak('away').then(quiet)
      return
    }
    if (there) return void take(n)
    if (n.id === 'own') paintOwnNow(false)
  }
  const hold = (n: Note) => {
    const el = n.el
    el.addEventListener('pointerdown', (e) => start(n, e, el))
    el.addEventListener('pointermove', (e) => move(e, el))
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    if (n.id === 'c') {
      // a click alone never gives it: the note only starts out for his hand and comes back
      el.addEventListener('click', () => {
        if (performance.now() - skip < 350 || giving || n.gone || busy) return
        n.to = [mix(n.home[0], palm()[0], 0.2), mix(n.home[1], palm()[1], 0.2), 0, 0.94]
        later(420, () => n !== giving && (n.to = null))
        tip(T.slipGive)
      })
      return void press(el, () => n)
    }
    // one press and the note lifts itself, is read, and comes back
    el.addEventListener('click', () => {
      if (performance.now() - skip < 350 || phase !== 'two' || !twoReady) return
      n.to = [tall ? W * 0.34 : pl.cx - 300 * pl.s, pl.ty - (tall ? 10 : 30), 0, 0.72]
      later(1500, () => n.to && !n.gone && phase === 'two' && notes[n.id] === n && n.y < H && (n.to = null))
    })
  }
  /** A second with the key (or the button) held down: the sheet travels to him meanwhile, and comes back if it is let go. */
  const press = (el: HTMLElement, who: () => Note | undefined) => {
    let raf0 = 0
    let since = 0
    let k0: P2 = [0, 0]
    const stop = (e?: Event) => {
      if (!since) return
      e?.preventDefault()
      cancelAnimationFrame(raf0)
      since = 0
      el.style.setProperty('--hold', '0')
      const n = who()
      if (!n || n === giving) return
      n.held = false
      if (n.id === 'own') paintOwnNow(false)
      say.classList.remove('is-off')
      say.hidden = false
      say.textContent = T.holdOn[L]
      sr.textContent = T.holdOn[L]
    }
    const begin = () => {
      const n = who()
      if (!n || since || giving || n.gone || grab) return
      if (n.id === 'own' && !field.value.trim()) return void take(n)
      since = performance.now()
      n.held = true
      n.to = null
      k0 = [n.x, n.y]
      if (n.id === 'own') paintOwnNow(true)
      if (!busy) quiet()
      offer()
      const step = () => {
        if (!since) return
        const k = lim((performance.now() - since) / 1000, 0, 1)
        el.style.setProperty('--hold', k.toFixed(3))
        const [px, py] = palm()
        const e = k * k * (3 - 2 * k)
        n.x = mix(k0[0], px, e)
        n.y = mix(k0[1], py - n.sh.h * 0.2, e)
        n.k = far(n.y, n.home[1])
        n.r = mix(n.r, 0, 0.1)
        put(n)
        look(n.x, n.y)
        if (k < 1) return void (raf0 = requestAnimationFrame(step))
        since = 0
        el.style.setProperty('--hold', '0')
        n.held = false
        void take(n)
      }
      raf0 = requestAnimationFrame(step)
    }
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      if (!e.repeat) begin()
    })
    el.addEventListener('keyup', (e) => (e.key === 'Enter' || e.key === ' ') && stop(e))
    el.addEventListener('blur', () => stop())
    if (el === giveB) {
      el.addEventListener('pointerdown', (e) => {
        if (e.button) return
        el.setPointerCapture(e.pointerId)
        begin()
      })
      el.addEventListener('pointerup', () => stop())
      el.addEventListener('pointercancel', () => stop())
      el.addEventListener('contextmenu', (e) => e.preventDefault())
    }
  }

  // ------------------------------------------------ in his hand
  let giving: Note | null = null
  /** His fingers close on the paper, and the paper ends. */
  const take = async (n: Note) => {
    if (giving || n.gone) return
    const mineNow = n.id === 'own'
    if (mineNow && !field.value.trim()) {
      paintOwnNow(false)
      run++
      return void speak('empty').then(() => (quiet(), rest()))
    }
    run++
    giving = n
    help.ok()
    slip.classList.remove('is-on')
    quiet()
    if (mineNow) root.classList.add('is-given')
    hands.l = 'grip'
    S.hand()
    // he lifts it, to see it once more
    const up: [number, number, number] = [14, 112, 0.84]
    arm('l', ...up, 'grip', 0.9, 30)
    const [px, py] = palmAt(...up)
    const k = tall ? 0.58 : 0.62
    n.to = [px, py - n.sh.h * k * 0.42, 0, k]
    root.classList.add('is-grip')
    await wait(reduced ? 300 : 900)
    look(n.x, n.y)
    const fx = n.sh.w * 0.5
    const fy = n.sh.h * 0.92
    const r = rot(n.sh, fx, fy)
    const gone = (cx: number, cy: number) => {
      if (Math.random() > (n.sh.w > 340 ? 0.17 : 0.3)) return
      heap.drop(n.x + (cx - n.sh.w / 2) * n.k, n.y + (cy - n.sh.h / 2) * n.k, reduced)
    }
    S.rot()
    cap(T.dust)
    sr.textContent = T.dust[L]
    const text = field.value
    if (reduced) {
      n.el.style.opacity = '.45'
      await wait(900)
      r.at(1, gone)
      await wait(300)
    } else {
      const me = run
      await new Promise<void>((ok) => {
        const t0 = performance.now()
        const step = (t: number) => {
          if (me !== run || !n.el.isConnected) return
          const q = lim((t - t0) / 3000, 0, 1)
          r.at(q, gone)
          if (q < 1) requestAnimationFrame(step)
          else ok()
        }
        requestAnimationFrame(step)
      })
    }
    clear(n.id)
    root.classList.remove('is-grip')
    giving = null
    arm('l', 16, 96, 0.8, 'open', 0.9)
    look(...palmAt(16, 96, 0.8))
    await wait(1100)
    if (mineNow) {
      draft = ''
      gave = told = true
      setNote('073.words', { t: text, at: Date.now() })
      setNote('073.sworn', null)
      record('scp-073', 1, 'words')
      rest()
      atYou()
      await speak('mine', { t: text, own: true })
      await wait(1400)
      return void load()
    }
    rest()
    atYou()
    await speak('sorry')
    await speak('well')
    await wait(400)
    await speak('only')
    quiet()
    void blank()
  }

  // ------------------------------------------------ one scene after another
  let twoReady = false
  /** What had the focus is gone: the next thing takes it, so the Tab key does not start over. */
  const pass = (el?: HTMLElement) => {
    const f = document.activeElement
    if (!f || f === document.body || !(f as HTMLElement).checkVisibility({ visibilityProperty: true })) el?.focus({ preventScroll: true })
  }
  const awayBook = () => book.classList.add('is-away')
  const two = async () => {
    run++
    fell = true
    twoReady = false
    shownNote.clear()
    go('two')
    awayBook()
    quiet()
    spareSay()
    sr.textContent = T.fell[L]
    for (const id of ['a', 'b'] as const) {
      const n = make(id)
      n.x = (tall ? W * 0.5 : W * 0.275) + (id === 'a' ? -20 : 30)
      n.y = H * 0.72
      n.r = id === 'a' ? -24 : 20
      n.k = 0.9
      put(n)
    }
    sfx('papel', { vol: 0.5 })
    look(W * 0.35, H * 0.8)
    await wait(700)
    rest()
    twoReady = true
    pass(notes.a?.el)
    await speak('two')
    quiet()
  }
  const spareSay = () => (say.hidden = true)
  const third = async () => {
    run++
    go('third')
    const n = make('c')
    n.x = W * 0.3
    sfx('papel-grande', { vol: 0.4 })
    look(W * 0.4, H * 0.8)
    await wait(600)
    atYou()
    later(900, offer)
    pass(n.el)
    await speak('third')
    quiet()
    look(notes.c?.x ?? W / 2, H * 0.7)
  }
  let typing = false
  let warned = false
  const blank = async () => {
    run++
    go('blank')
    warned = false
    field.value = draft
    make('own')
    root.classList.remove('is-given')
    sfx('papel', { vol: 0.4 })
    rest()
    await speak('blank')
    quiet()
    atYou()
    offer()
    if (matchMedia('(pointer: fine)').matches && phase === 'blank') field.focus({ preventScroll: true })
  }
  field.addEventListener('focus', () => {
    typing = matchMedia('(pointer: coarse)').matches
    root.classList.toggle('is-typing', typing)
    lay()
  })
  field.addEventListener('blur', () => {
    typing = false
    root.classList.remove('is-typing')
    lay()
    if (field.value.trim()) warn()
  })
  let pause = 0
  const warn = () => {
    if (warned || phase !== 'blank' || giving || !field.value.trim()) return
    warned = true
    atYou()
    void speak('sure').then(() => (quiet(), offer()))
  }
  field.addEventListener('input', () => {
    draft = field.value
    help.ok()
    clearTimeout(pause)
    pause = later(1900, () => !typing && warn())
    look(notes.own?.x ?? 0, notes.own?.y ?? 0)
    if (Math.random() < 0.4) sfx('caneta', { vol: 0.12 })
  })
  field.addEventListener('keydown', (e) => {
    e.stopPropagation()
    if (e.key === 'Enter' && !e.shiftKey) e.preventDefault(), field.blur(), giveB.focus({ preventScroll: true })
  })
  // the sheet moves with any drag that starts on it, except while a mouse is choosing letters in the field
  wrap.addEventListener('pointerdown', (e) => {
    const n = notes.own
    if (!n || (e.pointerType === 'mouse' && e.target === field && document.activeElement === field && field.value)) return
    start(n, e, wrap)
  })
  wrap.addEventListener('pointermove', (e) => move(e, wrap))
  wrap.addEventListener('pointerup', end)
  wrap.addEventListener('pointercancel', end)
  press(giveB, () => notes.own)
  keepB.addEventListener('click', async () => {
    const n = notes.own
    if (!n || giving || phase !== 'blank') return
    run++
    gave = false
    rest()
    sfx('papel', { vol: 0.4 })
    root.classList.add('is-given')
    n.to = [n.x, H + 220, 4, 1]
    base = 'smile'
    await speak('kept')
    base = 'calm'
    clear('own')
    void load()
  })

  // -- the boxes
  const took = new Set<Box>()
  let boxReady = false
  const load = async () => {
    run++
    took.clear()
    boxReady = false
    go('boxes')
    quiet()
    if (heap.any()) {
      // first the table: metal does not mind the dust
      look(pl.cx - 150 * pl.s, pl.ty + 20)
      arm('l', 30, -6, 0.86, 'flat', 0.7, 60)
      await wait(600)
      S.sweep()
      cap(x('metal brushing dust', 'metal juntando pó'))
      const me = run
      if (reduced) heap.sweep(-150, 1)
      else await new Promise<void>((ok) => {
        const t0 = performance.now()
        const step = (t: number) => {
          if (me !== run) return
          const k = lim((t - t0) / 1700, 0, 1)
          heap.sweep(-150, k * k * (3 - 2 * k))
          Q('ul', 30 + Math.sin(k * Math.PI * 4) * 15, 90, 14)
          if (k < 1) requestAnimationFrame(step)
          else ok()
        }
        requestAnimationFrame(step)
      })
      rest()
      await wait(400)
    }
    ;(['card', 'crate', 'tin'] as Box[]).forEach((k, i) => later(i * 130, () => ((boxes[k].hidden = false), requestAnimationFrame(() => boxes[k].classList.add('is-in')))))
    sfx('impacto', { vol: 0.12, at: 0.2 })
    atYou()
    await wait(500)
    boxReady = true
    pass(boxes.card)
    await speak('boxes')
    quiet()
    look(W * 0.4, H * 0.8)
  }
  const push = async (k: Box) => {
    if (!boxReady || took.has(k)) return
    const b = boxes[k]
    help.ok()
    slip.classList.remove('is-on')
    run++
    const [bx, by, bw] = [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2, b.offsetWidth]
    const kk = (190 * pl.s) / bw
    const go2 = `translate(${pl.cx - 6 * pl.s - bx}px, ${pl.ty - 6 * pl.s - by}px) scale(${kk.toFixed(3)})`
    hush({ f: 420, to: 260, q: 0.8, dur: 0.5, vol: 0.09 })
    if (k === 'card') {
      b.style.transform = `translate(${(pl.cx - bx) * 0.5}px, ${(pl.ty + 40 - by) * 0.5}px) scale(${mix(1, kk, 0.5).toFixed(3)})`
      spare()
      look(bx, by)
      await speak('card')
      b.style.transform = ''
      quiet()
      rest()
      atYou()
      return
    }
    took.add(k)
    boxReady = false
    b.style.transform = go2
    arm('l', 12, -58, 0.8, 'grip', 0.8)
    arm('r', -12, 58, 0.8, 'grip', 0.8)
    await wait(reduced ? 200 : 620)
    b.hidden = true
    b.classList.remove('is-in')
    J[`load-${k}`].setAttribute('visibility', 'visible')
    // alone, the film case rests on his forearms; with the crate, on top of it
    J['load-tin'].setAttribute('transform', `translate(0 ${took.has('crate') ? 0 : 86})`)
    S.hand(1.2)
    boxReady = true
    await speak(k)
    quiet()
    if (took.size === 2) void leave()
  }
  for (const k of Object.keys(boxes) as Box[]) {
    const b = boxes[k]
    let g: null | { id: number; sx: number; sy: number; far: boolean } = null
    b.addEventListener('pointerdown', (e) => {
      if (!e.button && boxReady && !took.has(k)) g = { id: e.pointerId, sx: e.clientX, sy: e.clientY, far: false }
    })
    b.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return
      const [dx, dy] = [e.clientX - g.sx, e.clientY - g.sy]
      if (!g.far && Math.hypot(dx, dy) < 8) return
      if (!g.far) (g.far = true), b.setPointerCapture(e.pointerId), b.classList.add('is-held')
      b.style.transform = `translate(${dx}px, ${dy}px) scale(${mix(1, 0.72, lim(-dy / (H * 0.3), 0, 1)).toFixed(3)})`
      look(e.clientX, e.clientY)
    })
    const off = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return
      const q = g
      g = null
      if (!q.far) return
      skip = performance.now()
      b.classList.remove('is-held')
      if (e.type === 'pointerup' && e.clientY - q.sy < -44) void push(k)
      else b.style.transform = ''
    }
    b.addEventListener('pointerup', off)
    b.addEventListener('pointercancel', off)
    b.addEventListener('click', () => performance.now() - skip > 300 && void push(k))
  }
  const steps = (n: number) => {
    for (let i = 0; i < n; i++) sfx('passo-metal', { vol: 0.3 - i * 0.035, rate: 0.9, pan: 0.3 + i * 0.12, at: i * 0.5 })
    cap(x('metal footsteps, going away', 'passos de metal, indo embora'), 0.6)
  }
  const leave = async () => {
    run++
    boxReady = false
    base = 'smile'
    atYou()
    await speak('bye')
    quiet()
    base = 'calm'
    look(W * 1.2, H * 0.4)
    steps(6)
    walking = 1
    Q('bx', (W - pl.cx) / pl.s + 300, 1.5, 2.4)
    await wait(reduced ? 300 : 2600)
    finale()
  }
  let walking = 0
  const finale = () => {
    go('end')
    endP.textContent = (gave ? T.gave : T.held)[L]
    $('.qn-fin').hidden = false
    left.phase = 'in'
    focusEnd(endP)
  }
  againB.addEventListener('click', () => {
    $('.qn-fin').hidden = true
    ;(['crate', 'tin'] as const).forEach((k) => J[`load-${k}`].setAttribute('visibility', 'hidden'))
    ;(Object.values(boxes)).forEach((b) => ((b.hidden = true), b.classList.remove('is-in'), (b.style.transform = '')))
    run++
    fell = false
    asked = moves = shown = 0
    asking = false
    book.classList.remove('is-away')
    rest()
    steps(4)
    Q('bx', 0, 5, 4.4)
    void (async () => {
      go('book')
      atBook()
      await wait(1300)
      walking = 0
      await speak({ t: WHERE(Math.max(1, at * 2), L) }, 'go')
      quiet()
      atBook()
    })()
    book.focus({ preventScroll: true })
  })

  // ------------------------------------------------ what he would rather not talk about, and what he forgets he has
  let marks = 0
  const mark = () => {
    if (busy || muted || giving || drag || grab || eyes === 'shut' || phase === 'in' || phase === 'end') return
    marks++
    const bow = () => {
      odd = true
      Q('head', -13, 26, 11)
      Q('bow', 15, 26, 11)
    }
    bow()
    Q('iy', 4, 80, 16)
    Q('ix', -3, 80, 16)
    // asked again and again, he says nothing more and waits. The next page is enough.
    if (marks >= 3) {
      muted = true
      quiet()
      sr.textContent = L === 'en' ? 'Cain lowers his head and waits.' : 'Caim baixa a cabeça e espera.'
      return
    }
    const said = speak(marks === 1 && phase === 'book' ? 'mark' : 'mark2')
    bow()
    void said.then(() => (quiet(), tidy(), atYou()))
  }
  let armed = 0
  const arms = () => {
    if (busy || giving || grab || drag || asking || eyes === 'shut' || phase === 'in' || phase === 'end' || took.size) return
    armed++
    muted = false
    // he turns the hand over, as if it were somebody else's
    const said = speak(armed === 1 ? 'arms' : 'arms2')
    odd = true
    arm('r', -12, 128, 0.84, 'open', 0.9, 34)
    look(...scr([190, -170]))
    S.hand(0.7)
    void said.then(() => (quiet(), tidy(), atBook()))
  }
  armB.addEventListener('click', arms)
  let dwell = 0
  const onBrow = (px: number, py: number) => {
    const [fx, fy] = scr([-16, -398])
    return Math.hypot(px - fx, py - fy) < Math.max(20, 34 * pl.s)
  }
  let brow = false
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') brow = onBrow(e.clientX, e.clientY - stage.getBoundingClientRect().top)
  })
  stage.addEventListener('pointerleave', () => (brow = false))
  stage.addEventListener('pointerdown', (e) => {
    const y = e.clientY - stage.getBoundingClientRect().top
    if (e.pointerType !== 'mouse') brow = onBrow(e.clientX, y)
  })
  for (const q of ['pointerup', 'pointercancel']) stage.addEventListener(q, (e) => (e as PointerEvent).pointerType !== 'mouse' && (brow = false))
  say.addEventListener('click', () => (hurry = true))
  hushB.addEventListener('click', () => {
    run++
    const w = getNote<Words | null>('073.words', null)
    setNote('073.words', null)
    setNote('073.sworn', w?.at ?? Date.now())
    hushB.hidden = true
    book.classList.remove('is-low')
    base = 'smile'
    void speak('sworn').then(() => {
      base = 'calm'
      quiet()
      begin()
    })
  })

  // ------------------------------------------------ one frame
  const T0 = (el: SVGElement | undefined, t: string) => el?.setAttribute('transform', t)
  const vis = (k: string, on: boolean) => J[k]?.setAttribute('visibility', on ? 'inherit' : 'hidden')
  let last = 0
  let clock = 0
  let raf = 0
  let face = ''
  const step = (t: number) => {
    raf = requestAnimationFrame(step)
    const dt = Math.min(0.034, (t - last) / 1000 || 0.016)
    last = t
    if (document.hidden) return
    clock += dt
    for (const k in V) {
      const q = V[k]
      if (reduced) q.v = q.t
      else {
        q.s += ((q.t - q.v) * q.k - q.s * q.c) * dt
        q.v += q.s * dt
      }
    }
    const air = reduced ? 0 : Math.sin(clock * 1.35)
    const gait = walking && !reduced ? Math.abs(Math.sin(clock * 6.2)) * -7 : 0
    const { cx, ty, s } = pl
    const m = `translate(${(cx + v('bx') * s).toFixed(1)} ${(ty + gait * s).toFixed(1)}) scale(${s.toFixed(4)})`
    T0($m, m)
    T0($a, m)
    T0(mirror, `translate(${(v('bx') * s).toFixed(1)} 0)`)
    T0(J.body, `translate(0 ${(air * -1.2).toFixed(2)})`)
    T0(J.head, `translate(0 ${(air * -1.6 + v('bow')).toFixed(2)}) rotate(${(v('head') + (reduced ? 0 : Math.sin(clock * 0.7) * 0.5)).toFixed(2)} 6 -292)`)
    for (const h of ['l', 'r'] as const) {
      T0(J[`u${h}`], `translate(${SHOULDER[h][0]} ${(SHOULDER[h][1] - air * 1.2).toFixed(2)}) rotate(${v(`u${h}`).toFixed(2)})`)
      T0(J[`f${h}`], `translate(0 ${SHOULDER.up}) rotate(${v(`f${h}`).toFixed(2)})`)
      T0(J[`s${h}`], `scale(1 ${v(`s${h}`).toFixed(3)})`)
      T0(J[`h${h}`], `translate(0 ${SHOULDER.low}) scale(1 ${(v(`h${h}`) / Math.max(0.2, v(`s${h}`))).toFixed(3)})`)
    }
    // the thumb comes over the paper
    const [px, py] = kin('l', 30)
    T0(J.thumb, `${m} translate(${px.toFixed(1)} ${(py + 6).toFixed(1)}) rotate(${(v('ul') + v('fl') + 28).toFixed(1)})`)
    if (!reduced && eyes === 'open' && (blink -= dt) < 0) blink = 2.6 + Math.random() * 3.4
    const closed = eyes === 'shut' || (!reduced && blink > 0 && blink < 0.13)
    T0(J['iris-n'], `translate(${v('ix').toFixed(2)} ${v('iy').toFixed(2)})`)
    T0(J['iris-f'], `translate(${(v('ix') * 0.8).toFixed(2)} ${v('iy').toFixed(2)})`)
    const f = `${closed}${mouth}${hands.l}${hands.r}`
    if (f !== face) {
      face = f
      for (const q of ['n', 'f']) vis(`open-${q}`, !closed), vis(`shut-${q}`, closed)
      for (const q of ['calm', 'smile', 'talk'] as const) vis(q, q === mouth)
      for (const h of ['l', 'r'] as const) for (const q of ['flat', 'open', 'grip'] as const) vis(`${q}${h}`, hands[h] === q)
    }
    T0(J.brow, `translate(0 ${eyes === 'shut' ? -1.5 : mouth === 'smile' ? -1 : 0})`)
    // the notes that nobody is holding find their place
    for (const n of Object.values(notes)) {
      if (!n) continue
      watch(n, dt)
      if (n.held) continue
      const [tx, ty2, tr, tk] = n.to ?? [...n.home, 1]
      const k = reduced ? 1 : 1 - Math.exp(-dt * (giving === n ? 6 : 7.5))
      if (Math.abs(tx - n.x) + Math.abs(ty2 - n.y) + Math.abs(tr - n.r) + Math.abs(tk - n.k) * 100 > 0.05) {
        n.x += (tx - n.x) * k
        n.y += (ty2 - n.y) * k
        n.r += (tr - n.r) * k
        n.k += (tk - n.k) * k
        put(n)
      }
    }
    heap.step(dt, clock)
    if (brow) {
      dwell += dt
      if (dwell > 1.5) (dwell = -1.2), mark()
    } else dwell = 0
  }
  const $m = $<SVGGElement>('.qn-man')
  const $a = $<SVGGElement>('.qn-arms')

  // ------------------------------------------------ help from the desk by the door
  const tip = (t: { en: string; 'pt-BR': string }) => {
    slip.innerHTML = `<b>${T.who[L]}</b> ${t[L]}`
    slip.classList.add('is-on')
    sr.textContent = `${T.who[L]}: ${t[L]}`
  }
  const help = stuck((n) => {
    if (phase === 'book') tip(eyes === 'shut' ? SAY.pick : n % 2 ? T.slipHold : T.slip)
    else if (phase === 'two') tip(T.slipTwo)
    else if (phase === 'third' || (phase === 'blank' && field.value.trim())) tip(T.slipGive)
    else if (phase === 'boxes') tip(T.slipBox)
  }, { after: 15, times: 12, when: () => !busy && !giving && ['book', 'two', 'third', 'blank', 'boxes'].includes(phase) })

  // ------------------------------------------------ coming in
  const begin = () => {
    go('book')
    atBook()
    book.classList.remove('is-away')
  }
  const arrive = async () => {
    const hr = Number(new URLSearchParams(location.search).get('hour') ?? now.getHours())
    const hi = hr >= 5 && hr < 12 ? 'hi-m' : hr >= 12 && hr < 18 ? 'hi-a' : 'hi-n'
    const w = getNote<Words | null>('073.words', null)
    const sworn = getNote<number | null>('073.sworn', null)
    const page0 = Math.max(1, at * 2)
    const again = getNote('073.met', 0)
    setNote('073.met', Date.now())
    // the book is there from the start: whoever turns a page does not have to wait for the greeting
    go('book')
    atYou()
    if (w && typeof w.t === 'string') {
      told = true
      const d = (q: number) => new Date(q).setHours(0, 0, 0, 0)
      const days = Math.max(0, Math.round((d(Date.now()) - d(w.at)) / DAY))
      hushB.hidden = false
      book.classList.add('is-low')
      await speak(hi, { t: DAYS(days, L) }, 'you', { t: w.t, own: true })
      await wait(5200)
      hushB.hidden = true
      book.classList.remove('is-low')
    } else if (sworn) await speak(hi, 'secret')
    else if (told) await speak(hi, 'promise')
    else if (again && at > 0) {
      await speak(hi, { t: WHERE(page0, L) }, 'go')
    } else {
      Q('iy', 5, 90, 16)
      Q('head', -5, 40, 12)
      await speak(hi, 'shirt')
      atBook()
      await speak('hands')
    }
    quiet()
    atBook()
  }
  if (getNote<unknown>('073.met', 0) === 0) (seen = new Set()), (at = 0)
  rest()
  atYou()
  Q('bx', 0)
  Q('bow', 0)
  render()
  measure()
  learn()
  if (performance.now() - left.at < 300 && left.phase !== 'in' && left.phase !== 'end') {
    // only the language changed: the table is as it was
    const p = left.phase
    if (p === 'book') begin()
    else {
      asked = 1
      fell = true
      book.classList.add('is-away')
      void (p === 'two' ? two() : p === 'third' ? third() : p === 'blank' ? blank() : load())
    }
  } else void ctx.entered.then(() => phase === 'in' && void arrive())
  const ro = new ResizeObserver(measureSoon)
  ro.observe(stage)
  void document.fonts?.ready.then(() => stage.isConnected && measureSoon())
  raf = requestAnimationFrame(step)

  ctx.onEnd(() => {
    left = { at: performance.now(), phase }
    run++
    turnNo++
    pour = null
    cancelAnimationFrame(raf)
    cancelAnimationFrame(soon)
    ro.disconnect()
    help.stop()
    line?.stop()
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '073',
    body: (L) => `<section class="qn" aria-labelledby="qn-h">
      <svg class="qn-svg" aria-hidden="true">${DEFS}<g class="qn-room"></g><g class="qn-man">${BODY}${HEAD}</g><g class="qn-tab"></g><g class="qn-arms">${ARMS}${LOAD}</g></svg>
      <div class="qn-t"><p>${T.room[L]}</p><h1 id="qn-h">${T.name[L]}</h1></div>
      <button type="button" class="qn-arm" aria-label="${L === 'en' ? 'His arms' : 'Os braços dele'}"></button>
      <canvas class="qn-dust" aria-hidden="true"></canvas>
      <div class="qn-talk"><div class="qn-say" aria-hidden="true" hidden></div><button type="button" class="qn-hush" hidden>${T.hush[L]}</button></div>
      <p class="qn-sr sr-only" role="status"></p>
      <div class="qn-bk" role="group" tabindex="0" aria-label="${T.book[L]}"><div class="qn-glass"></div><div class="qn-bi"><div class="qn-pg qn-pl"></div><div class="qn-pg qn-pr"></div></div>
        <button type="button" class="qn-pv" aria-label="${T.prev[L]}"></button><button type="button" class="qn-nx" aria-label="${T.next[L]}"></button></div>
      ${(['card', 'crate', 'tin'] as Box[]).map((k) => `<button type="button" class="qn-box" data-b="${k}" aria-label="${T[k][L]}" hidden>${BOXES[k]}</button>`).join('')}
      <div class="qn-notes"></div>
      <div class="qn-own" hidden><textarea maxlength="120" rows="4" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" enterkeyhint="done" aria-label="${T.field[L]}" placeholder="${T.place[L]}"></textarea></div>
      <div class="qn-acts"><p>${T.only[L]}</p><button type="button" class="qn-give" aria-label="${T.sheet[L]}"><span>${L === 'en' ? 'Hold to give it to him' : 'Segure para entregar'}</span></button><button type="button" class="qn-keep">${T.keep[L]}</button></div>
      <svg class="qn-over" aria-hidden="true">${DEFS.replace(/qn-/g, 'qo-')}${THUMB.replace(/qn-/g, 'qo-')}</svg>
      <p class="qn-slip" aria-hidden="true"></p>
      <div class="qn-fin" hidden><p class="qn-end"></p><button type="button" class="qn-again">${T.again[L]}</button></div>
    </section>`,
    mount,
    // a long room of steel: air in a duct, and one tube light far away
    scene: (c, o, noise) => {
      const n = noise(), f = c.createBiquadFilter(), g = c.createGain(), q = c.createOscillator(), h = c.createGain(), q2 = c.createOscillator()
      f.type = 'lowpass'
      f.frequency.value = 240
      g.gain.value = 0.05
      q.frequency.value = 100
      q2.frequency.value = 200.6
      h.gain.value = 0.0035
      n.connect(f).connect(g).connect(o)
      q.connect(h)
      q2.connect(h)
      h.connect(o)
      n.start()
      q.start()
      q2.start()
      return { nodes: [n, q, q2] }
    },
    file: {
      about: [
        x('A man in his early thirties, well tanned, with black hair and blue eyes, who says his name is Cain. His arms, legs, spine and shoulder blades are made of a metal that seems to be beryllium bronze. He only notices when somebody points it out, and does not know how or when it happened. There is a symbol engraved on his forehead, and it upsets him to hear about it.', 'Um homem de pouco mais de trinta anos, bem bronzeado, de cabelo preto e olhos azuis, que diz se chamar Caim. Os braços, as pernas, a coluna e as escápulas são de um metal que parece bronze de berílio. Ele só repara nisso quando comentam, e não sabe como nem quando aconteceu. Tem um símbolo gravado na testa, e falar dele o deixa aflito.'),
        x('Everything that grows in soil dies within 20 metres of him, and the soil itself stops being good for anything. Wood, paper and whatever else comes from a plant rot and crumble as soon as he touches them. That is why he only eats meat.', 'Tudo o que cresce na terra morre a até 20 metros dele, e a própria terra deixa de servir. Madeira, papel e o que mais vier de planta apodrecem e se desfazem quando ele encosta. Por isso ele só come carne.'),
        x('He is polite, speaks a little like a machine and likes to help the staff with whatever they are doing. He remembered every word of an 800-page dictionary after somebody leafed through it in a minute and a half. The Foundation decided to keep a copy of all its information in him. He agreed, and swore to keep it secret.', 'É educado, fala um pouco como máquina e gosta de ajudar os funcionários no que estiverem fazendo. Lembrou cada palavra de um dicionário de 800 páginas folheado em um minuto e meio. A Fundação decidiu guardar nele uma cópia de todas as suas informações. Ele aceitou e jurou segredo.'),
        x('Any injury done to him appears on whoever did it. He is left unhurt, but he feels the pain, and asked the researchers, politely, to go easy.', 'O ferimento que fazem nele aparece em quem fez. Ele sai ileso, mas sente a dor, e pediu aos pesquisadores, com educação, que pegassem leve.'),
      ],
      contain: [
        x('Two rooms and a bathroom at Site-17, with nothing organic in the furniture. He walks about the facility as he likes and eats in the main canteen, wearing a tracker.', 'Dois cômodos e um banheiro no Site-17, sem nada orgânico na mobília. Ele anda pela instalação como quiser e come na cantina principal, com um rastreador.'),
        x('He may not go outside or up to the surface, and is never taken near an SCP that is a plant. Violence against him is forbidden in any circumstance.', 'Não pode sair nem ir à superfície, e nunca chega perto de um SCP que seja planta. Violência contra ele é proibida em qualquer circunstância.'),
      ],
    },
    ours: x('The copy room, the gate log, the notes, the boxes and everything he says here are SCPVerse creations. The cotton shirt is our guess: cotton is a plant too.', 'A sala da cópia, o livro da portaria, os bilhetes, as caixas e tudo o que ele diz aqui são criação do SCPVerse. A camisa de algodão é dedução nossa: algodão também é planta.'),
  })
}
