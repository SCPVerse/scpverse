// SCP-1733, Season Opener: the pilot chapter, on trial at #/prova/1733. A recorder on a desk, a wheel, a wax pencil and
// a recording that is never the same twice. This file is the desk and the order of the story (pesquisa/capitulos/1733.md).
// The picture is pv1733-show.ts and what it uses; the words are pv1733-words.ts.
import './pv1733.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { hush as quiet, voice } from '../../audio/samples'
import { stampSound } from '../../audio/sound'
import { scpById, scps } from '../../data/scps'
import type { Lang } from '../../i18n'
import * as A from './pv1733-sound'
import { DOOR } from './pv1733-arena'
import { CARDS, CLOTHES, CUT, LAPSE, LIA, NORA, Show, TIMES, type Hit, type Per } from './pv1733-show'
import { clamp, ease, hash, lerp } from './pv1733-folk'
import { strip as makeStrip, wheel } from './pv1733-deck'
import { CUES, END, LOG, NAME, SAY, UI, WHO, type SayKey } from './pv1733-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
// Until the coordinator writes 1733 into src/data/scps.ts, the page brings its own line. It goes away by itself then.
if (!scpById('1733')) scps.push({ id: '1733', cls: 'safe', author: 'bbaztek', route: null, site: null, name: x('Season Opener', 'A abertura da temporada'), hook: x('A recorded basketball game. The people in it remember every time it was played.', 'Um jogo de basquete gravado. Quem está nele se lembra de cada vez que alguém deu play.') })

const SAVE = 'pv1733.save', DONE = 'pv1733.done'
type LogKey = keyof typeof LOG
/** A line of the book: a time on the ruler, a card that was read, or a note. */
type Line = { n: number; r?: number; c?: number; k?: LogKey }
interface Save { step: string; book: Line[]; marks: [number, number, number][] }
type EndKey = 'both' | 'way' | 'seat' | 'ran' | 'shut'
interface Done { end: EndKey; n: number; t: number; marks: [number, number, number][]; signed?: boolean }
type Glow = 'play' | 'jog' | 'zoom' | 'cmp' | 'strip' | 'zero'
type Res = { ok?: boolean; on?: Hit; say?: SayKey } | null
interface Step {
  id: string; n: number
  say?: SayKey[]; hints?: SayKey[]; glow?: Glow
  /** The picture waits while she asks. */
  stop?: boolean
  zero?: boolean; final?: boolean; loose?: boolean; cmp?: boolean; auto?: boolean
  /** Where the recording is when somebody comes back to this step. */
  at?: number
  /** Where the answer is, for the pencil's tick on the strip. */
  aim?: number
  focus?: 'lia' | 'pair' | 'hoop' | 'bug'
  tick?: () => boolean | void
  hit?: (h: Hit[], t: number) => Res
  done?: () => void
}
const PREV: Record<number, number> = { 2: 1, 15: 2, 27: 15, 44: 27, 45: 44, 55: 45, 56: 55, 57: 56, 58: 57 }
const n3 = (n: number) => String(n).padStart(3, '0')
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
const long = (t: number) => (t < 3600 ? mmss(t) : `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`)

const LOUD: Record<number, number> = { 1: 0.4, 2: 0.42, 15: 0.17, 27: 0.2, 44: 0.26, 45: 0.4, 55: 0.22, 56: 0.1, 57: 0.075, 58: 0.05 }
const SWELL: Record<number, [number, number, number][]> = { 1: [[0.2, 3, 0.3], [17.05, 4, 0.6], [48.05, 4.6, 0.6], [30, 2, 0.12]], 2: [[0.2, 3, 0.26], [20.4, 7, 0.5], [48.05, 3.6, 0.36]], 15: [[16.4, 2, 0.05]], 27: [[21.4, 2, 0.07]], 45: [[27, 20, 0.2]] }
const loud = (n: number, t: number) => (SWELL[n] ?? []).reduce((v, [a, d, k]) => v + k * ease((t - a) / 0.3) * ease((a + d - t) / 1.2), LOUD[n])

const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l15-8.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>',
  zero: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h3.4v16H3zM21 4v16L7.4 12z"/></svg>',
  in: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 1 0 4.9 14.3l5.4 5.4 1.9-1.9-5.4-5.4A8 8 0 0 0 10 2zm0 2.6a5.4 5.4 0 1 1 0 10.8 5.4 5.4 0 0 1 0-10.8zM8.8 6.6v2.2H6.6v2.4h2.2v2.2h2.4v-2.2h2.2V8.8h-2.2V6.6z"/></svg>',
  out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 1 0 4.9 14.3l5.4 5.4 1.9-1.9-5.4-5.4A8 8 0 0 0 10 2zm0 2.6a5.4 5.4 0 1 1 0 10.8 5.4 5.4 0 0 1 0-10.8zM6.6 8.8v2.4h6.8V8.8z"/></svg>',
  cmp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h8v14H2zm2.4 2.4v9.2h3.2V7.4zM11 2h2v20h-2zM14 5h8v14h-8z"/></svg>',
  plug: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2.6v5h4.8V2H17v5h2v4.5a7 7 0 0 1-5.6 6.9V22h-2.8v-3.6A7 7 0 0 1 5 11.5V7h2z"/></svg>',
}

function mount(ctx: PageCtx) {
  const { main, L } = ctx
  const calm = ctx.reduced
  const u = (k: keyof typeof UI) => UI[k][L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const room = $('.tv'), cell = $('.tv-set'), scr = $('.tv-scr'), cv = $<HTMLCanvasElement>('.tv-cv'), g = cv.getContext('2d', { alpha: false })!
  const wax = main.querySelector<SVGSVGElement>('.tv-wax')!, tag = $('.tv-tag'), cc = $('.tv-cc'), wipe = $('.tv-wipe'), pts = $('.tv-pts'), cross = $('.tv-cross')
  const ines = $('.tv-ines'), inesP = $('.tv-ines p'), book = $('.tv-pg'), sheet = $('.tv-book'), over = $('.tv-over'), title = $('.tv-title'), off = $('.tv-off')
  const bPlay = $<HTMLButtonElement>('[data-b=play]'), bZero = $<HTMLButtonElement>('[data-b=zero]'), bIn = $<HTMLButtonElement>('[data-b=in]'), bOut = $<HTMLButtonElement>('[data-b=out]'), bCmp = $<HTMLButtonElement>('[data-b=cmp]'), bPlug = $<HTMLButtonElement>('[data-b=plug]')
  const jogEl = $('.tv-jog'), count = $('.tv-n'), time = $('.tv-t')

  let show = new Show(1, L)
  let old: Show | null = null // the copy it is compared with
  let copy: Show | null = null // the same, kept ready for "same as the copy"
  let t = 0, playing = false, on = false, busy = false, snd = 0, moved = 0
  let line = 0.5 // where the comparing line stands
  let dirty = true
  let book_: Line[] = [], marks: [number, number, number][] = []
  let at = -1
  let step: Step
  const alive = { ok: true }
  ctx.onEnd(() => { alive.ok = false; quiet(); A.hall.off() })

  // ---- the look of it: the frame inside the screen, through the magnifier
  let w = 0, h = 0, dpr = Math.min(1.5, devicePixelRatio || 1), fit = 1
  const view = { x: 800, y: 450, z: 1 }
  let base = 1, held = false, follow: Per | 'door' | null = null
  const scale = () => fit * view.z
  const settle = () => {
    const s = scale(), hw = w / 2 / s, hh = h / 2 / s
    view.x = hw * 2 >= 1600 ? 800 : clamp(view.x, hw, 1600 - hw)
    view.y = hh * 2 >= 900 ? 450 : clamp(view.y, hh, 900 - hh)
  }
  const toScreen = (fx: number, fy: number): [number, number] => { const s = scale(); return [w / 2 + (fx - view.x) * s, h / 2 + (fy - view.y) * s] }
  const toFrame = (sx: number, sy: number): [number, number] => { const s = scale(); return [(sx - w / 2) / s + view.x, (sy - h / 2) / s + view.y] }
  function size() {
    const r = cell.getBoundingClientRect(), pad = parseFloat(getComputedStyle(cell).paddingLeft)
    let W = r.width - pad * 2, H = r.height - pad * 2
    if (W < 40 || H < 40) return
    if (W / H > 1.2) { const k = Math.min(W / 16, H / 9); W = k * 16; H = k * 9 }
    scr.style.width = `${W}px`; scr.style.height = `${H}px`
    w = W; h = H
    fit = Math.min(w / 1600, h / 900)
    const was = view.z / base
    base = Math.max(1, Math.min(1.7, h / 900 / fit))
    view.z = base * was
    const cw = Math.round(w * dpr), ch = Math.round(h * dpr)
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch }
    settle(); film.size(); dirty = true; draw(); ring()
  }
  function zoomTo(z: number, sx = w / 2, sy = h / 2) {
    z = clamp(z, 1, 9)
    const [fx, fy] = toFrame(sx, sy)
    view.z = z
    const s = scale()
    view.x = fx - (sx - w / 2) / s; view.y = fy - (sy - h / 2) / s
    settle(); dirty = true
    bOut.disabled = view.z <= 1.001; bIn.disabled = view.z >= 8.99
  }
  const wide = () => { view.z = base; view.x = 800; view.y = 450; follow = null; held = false; settle(); dirty = true; bOut.disabled = view.z <= 1.001; bIn.disabled = false }
  /** What she is talking about, in the frame. */
  const focusAt = (): [number, number] | null => {
    if (!step?.focus || show.close(t)) return null
    show.poses(t)
    if (step.focus === 'hoop') return show.frame(1270, 470, t)
    if (step.focus === 'bug') return [430, 560]
    const who = step.focus === 'lia' ? (show.lia.P.show ? show.lia : null) : show.nora
    if (!who) return show.frame(DOOR.x, 270, t)
    return where(who)
  }
  const where = (p: Per): [number, number] => { show.poses(t); return show.frame(p.P.x, p.P.y - 0.7 * p.P.m, t) }
  function track(dt: number) {
    const s = scale()
    let to: [number, number] | null = null, slack = 0
    if (follow && view.z > base * 1.1 && !show.close(t)) { to = follow === 'door' ? (show.lia.P.show ? ((follow = show.lia), where(show.lia)) : show.frame(DOOR.x, 270, t)) : where(follow); slack = 0.16 }
    else if (!held && view.z <= base * 1.001 && base > 1.02) { to = show.close(t) ? [860, 450] : focusAt() ?? (show.game ? [800 + (show.ballXY(t)[0] - 800) * 0.8, 450] : show.n === 45 ? [800, 450] : null); slack = 0.1 }
    if (!to) return
    const ax = w / 2 / s, ex = to[0] - view.x, ey = to[1] - view.y, mx = ax * slack * 2, my = (h / 2 / s) * slack * 2
    const k = calm || dt <= 0 ? 1 : 1 - Math.exp(-dt * 6)
    const dx = Math.abs(ex) > mx ? ex - Math.sign(ex) * mx : 0, dy = Math.abs(ey) > my ? ey - Math.sign(ey) * my : 0
    if (Math.abs(dx) * s < 0.4 && Math.abs(dy) * s < 0.4) return
    const px = view.x, py = view.y
    view.x += dx * k; view.y += dy * k
    settle()
    if (Math.abs(px - view.x) * s > 0.05 || Math.abs(py - view.y) * s > 0.05) { dirty = true; ring() }
  }

  // ---- the picture
  let cost = 0
  function paint(s: Show, tt: number) {
    const k = scale() * dpr
    g.setTransform(k, 0, 0, k, (w / 2 - view.x * scale()) * dpr, (h / 2 - view.y * scale()) * dpr)
    s.draw(g, tt, k)
  }
  function draw() {
    if (!w || !dirty) return
    dirty = false
    const a = performance.now()
    const q = Math.round(t * 30) / 30
    g.setTransform(1, 0, 0, 1, 0, 0)
    if (view.z < base) { g.fillStyle = '#05070d'; g.fillRect(0, 0, cv.width, cv.height) }
    if (old && line > 0.002) {
      const xx = Math.round(line * cv.width)
      g.save(); g.beginPath(); g.rect(0, 0, xx, cv.height); g.clip(); paint(old, Math.min(q, old.T)); g.restore()
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(xx, 0, cv.width - xx, cv.height); g.clip(); paint(show, q); g.restore()
    } else paint(show, q)
    cost += (performance.now() - a - cost) * 0.1
  }
  /** One showing plays at a time; its film is laid out again. */
  function load(n: number) {
    show = new Show(n, L)
    old = null; copy = PREV[n] ? new Show(PREV[n], L) : null
    snd = 0; seenCue = ''
    count.textContent = n3(n)
    film.film(new Show(n, L))
    room.dataset.n = String(n)
    bCmp.hidden = n < 2 || n > 55
    bCmp.setAttribute('aria-pressed', 'false'); wipe.hidden = true
    wipe.querySelector('.is-l')!.textContent = `${u('copy')} ${n3(PREV[n] ?? 1)}`; wipe.querySelector('.is-r')!.textContent = n3(n)
    points()
    dirty = true
  }

  // ---- time
  const top = () => (step?.final ? show.T + LAPSE : show.T)
  function seek(to: number, how: 'play' | 'hand' | 'jump', speed = 0) {
    const from = t
    t = clamp(to, 0, top())
    if (Math.abs(t - from) < 1e-6) return
    if (Math.round(t * 30) !== Math.round(from * 30)) dirty = true
    if (circle && Math.abs(t - circle.t) > 0.4) rub()
    if (how !== 'jump') heard(from, t, how, speed)
    clock()
  }
  function clock() {
    const v = Show.clock(show.T, t)
    const s = long(v)
    if (time.textContent !== s) time.textContent = s
    jog.to(t)
    jogEl.setAttribute('aria-valuenow', String(Math.round(t * 30)))
    jogEl.setAttribute('aria-valuetext', `${mmss(t)}, ${Math.round((t % 1) * 30)}`)
    words()
    film.draw(tape())
  }
  const tape = () => ({ t, T: show.T, off: snd, loose: !!step?.loose, ticks: ticks(), loud: (tt: number) => loud(show.n, tt) * 1.2, cues: CUES[show.n], bounces: bounces() })
  const bounces = () => (show.game ? (show.game.b ??= show.game.bounces()) : [])
  const ticks = () => [...book_.filter((q) => q.n === show.n && q.r !== undefined).map((q) => ({ t: q.r! })), ...(hint !== null ? [{ t: hint, hint: true }] : [])]
  let hint: number | null = null

  // ---- what is heard: events passed over, in either direction
  let ready = 0
  function heard(a: number, b: number, how: 'play' | 'hand', speed: number) {
    const lo = Math.min(a, b), hi = Math.max(a, b), over2 = (q: number) => q > lo && q <= hi
    const vol = how === 'play' ? 1 : 0.5
    const pan = (tt: number) => clamp((show.ballXY(tt)[0] - 800) / 900, -0.8, 0.8)
    if (hi - lo < 2) {
      for (const q of bounces()) if (over2(q + snd)) A.bounce(pan(q), vol)
      const P = show.play
      if (P) {
        for (const q of P.made) if (over2(q + 0.06 + snd)) A.swish()
        for (const q of P.rims) if (over2(q + snd)) A.rim(pan(q))
        for (const q of P.blocks) if (over2(q + snd)) { A.smack(pan(q)); cap(x('a hand hits the ball', 'uma mão bate na bola'), pan(q)) }
        if (how === 'play') { if (over2(0.9)) A.whistle(); if (Math.floor(hi * 2.3) !== Math.floor(lo * 2.3) && hash(Math.floor(hi * 2.3), show.n) < 0.45) A.squeak(pan(hi)) }
        for (const [q, k] of SWELL[show.n] ?? []) if (how === 'play' && k > 3.5 && over2(q)) cap(show.n === 2 && q > 20 && q < 22 ? x('the crowd boos', 'a torcida vaia') : x('the crowd shouts', 'a torcida grita'))
      }
      if (over2(TIMES[show.n].appear + 3.6)) { A.shut(); cap(x('a heavy door closes', 'uma porta pesada fecha'), 0.4) }
      if (show.n === 45) for (let k = 7; k < 20; k++) { const q = (Math.PI / 2 + Math.PI * 2 * k) / 2.1; if (q > 21.6 && over2(q)) { A.shove(); if (k % 3 === 1) cap(x('people push a door', 'gente empurra uma porta'), 0.4) } }
    }
    if (how === 'hand') { ready += Math.abs(b - a) * 30; if (ready >= 1) { ready %= 1; A.frame(b - a, speed) } }
  }
  let seenCue = '', speaking: { stop(): void } | null = null
  function words() {
    const n = show.n, q = CUES[n].find(([a, d]) => t >= a + snd && t < a + snd + d)
    const id = q ? `${n}.${q[3]}.${q[0]}` : ''
    if (id === seenCue) return
    seenCue = id
    if (!q) { cc.classList.remove('is-on'); return }
    cc.innerHTML = `<b>${NAME[q[2]][L]}</b> ${esc(q[4][L])}`
    cc.dataset.who = q[2]
    cc.classList.add('is-on')
    if (playing && !busy && performance.now() > free) void voice(`1733.${q[3]}`, { through: 'tape' }).then((v) => { speaking = v; if (!v.on) A.mumble(q[2], q[4][L]) })
  }
  const air = () => A.hall.set(!on || (!playing && !busy && performance.now() - moved > 260) ? 0 : loud(show.n, t), playing ? 0.8 : busy ? 0.34 : 0.22)

  function play(v: boolean) {
    if (v && (busy || !on)) return
    if (v && t >= top() - 0.02) seek(Math.max(0, show.T - 12), 'jump')
    playing = v
    bPlay.innerHTML = v ? ICON.pause : ICON.play
    bPlay.setAttribute('aria-label', u(v ? 'pause' : 'play'))
    room.classList.toggle('is-running', v)
    if (!v) speaking?.stop()
    seenCue = seenCue && v ? '' : seenCue
    air()
  }

  // ---- Ines
  let queue: SayKey[] = [], free = 0, saidAll = true
  function say(...k: SayKey[]) { queue = [...k]; saidAll = false; if (performance.now() > free) next_() }
  function next_() {
    const k = queue.shift()
    if (!k) { saidAll = true; ines.classList.remove('is-talking'); return }
    const text = SAY[k][L]
    inesP.textContent = text
    ines.classList.add('is-talking', 'has-words')
    A.buzz()
    const secs = Math.max(1.9, 0.9 + text.length * 0.052)
    free = performance.now() + secs * 1000
    speaking?.stop()
    void voice(`1733.${k}`, { through: 'phone' }).then((v) => {
      if (!alive.ok) return v.stop()
      speaking = v
      if (!v.on) A.mumble('ines', text, 0.8)
      else free = performance.now() + v.seconds * 1000 + 350
    })
  }

  // ---- the book
  function write(q: Line) {
    if (book_.some((b) => b.n === q.n && b.r === q.r && b.k === q.k && b.c === q.c)) return
    book_.push(q)
    A.pen()
    page(q)
    film.draw(tape())
  }
  function page(fresh?: Line) {
    const by = new Map<number, Line[]>()
    for (const b of book_) by.set(b.n, [...(by.get(b.n) ?? []), b])
    book.innerHTML = [...by].map(([n, ls]) => `<section><h3>${n3(n)}</h3><div>${ls.map((q) => {
      const c = q === fresh ? ' is-new' : ''
      if (q.r !== undefined) return `<p class="tv-r${c}"><span>${mmss(q.r)} <em>${u('ruler')}</em></span><i style="--k:${q.r}" aria-hidden="true"></i></p>`
      if (q.c !== undefined) return `<p class="tv-c${c}">${esc(CARDS[L][q.c])}</p>`
      return `<p class="${c.trim()}">${esc(LOG[q.k!][L])}</p>`
    }).join('')}</div></section>`).join('') || `<p class="tv-blank">${esc(u('book'))}</p>`
    book.scrollTop = book.scrollHeight
  }

  // ---- the wax pencil on the glass
  let circle: { x: number; y: number; r: number; text: string; good: boolean; t: number } | null = null, ringOff = 0
  function ring() {
    if (!circle) return
    const [cx, cy] = toScreen(circle.x, circle.y), r = Math.max(15, circle.r * scale())
    wax.innerHTML = `<path d="${loop(cx, cy, r)}" class="${circle.good ? 'is-good' : ''}" pathLength="1"/>`
    const below = cy + r + 46 < h * (cc.classList.contains('is-on') ? 0.76 : 1)
    tag.style.left = `${clamp(cx, 90, w - 90)}px`; tag.style.top = `${below ? cy + r + 8 : Math.max(6, cy - r - 40)}px`
  }
  /** Not quite a circle, and the ends do not meet. */
  const loop = (cx: number, cy: number, r: number) => { let d = ''; for (let i = 0; i <= 26; i++) { const a = -2 + (i / 26) * 6.75, q = r * (1.02 + Math.sin(a * 2 + cx) * 0.05 + i * 0.0035); d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q * 1.03).toFixed(1)} ${(cy + Math.sin(a) * q * 0.97).toFixed(1)}` } return d }
  function mark(hit: Hit, text: string, good: boolean) {
    const [fx, fy, r] = show.ringOf(hit, t)
    circle = { x: fx, y: fy, r, text, good, t }
    if (good) marks.push([fx, fy, r])
    tag.textContent = text
    tag.classList.add('is-on')
    wax.classList.remove('is-gone'); wax.classList.add('is-on')
    ring()
    A.wax()
    clearTimeout(ringOff)
    ringOff = ctx.later(good ? 3400 : 2300, rub)
  }
  const rub = () => { if (!circle) return; circle = null; wax.classList.add('is-gone'); tag.classList.remove('is-on') }
  const known = () => show.n > 44 || (show.n === 44 && t > 59.6) || book_.some((b) => b.k === 'name44')
  function name(q: Hit): string {
    const W = WHO
    if (q.k === 'ball') return W.ball[L]
    if (q.k === 'score') return `${W.score[L]}: ${show.score(t).join(' – ')}`
    if (q.k === 'door') return W.door[L]
    if (q.k === 'card') return q.i >= 0 ? CARDS[L][q.i] : W.noraN[L]
    const p = q.p
    if (p.role === 'nora') return W[known() ? 'noraN' : 'nora'][L]
    if (p.role === 'lia') return W[known() ? 'liaN' : 'lia'][L]
    if (p.role === 'player') return W[p.look.team ? 'away' : 'home'][L].replace('{n}', String(p.look.num))
    if (p.role !== 'crowd') return W[p.role][L]
    if (p.P.card) return p.P.card
    const bits = [W.top[L].replace('{c}', CLOTHES[p.look.c][L === 'en' ? 1 : 2])]
    if (p.look.kind === 'cap') bits.push(W.cap[L]); else if (p.look.kind === 'beanie') bits.push(W.beanie[L])
    else if (p.look.glasses) bits.push(W.glasses[L]); else if (p.look.beard) bits.push(W.beard[L])
    if (p.P.arm === 'phone' && p.P.amt > 0.5) bits.push(W.phone[L])
    return bits.join(', ')
  }
  const differs = (q: Hit): boolean => {
    if (!copy || t > copy.T) return true
    if (q.k === 'score') return copy.score(t).join() !== show.score(t).join()
    if (q.k === 'ball') { const a = copy.ballXY(t), b = show.ballXY(t); return Math.hypot(a[0] - b[0], a[1] - b[1]) > 22 }
    if (q.k === 'per') return !show.close(t) && copy.sign(q.p.id, t) !== show.sign(q.p.id, t)
    return q.k === 'card'
  }

  /** A finger on the glass. */
  function point(hits: Hit[]) {
    if (!on || busy) return
    if (playing && hits.length) play(false)
    help.ok()
    const r = step.hit?.(hits, t) ?? null
    const q = r?.on ?? hits[0]
    if (!q) { A.nope(); help.miss(); return }
    let text = name(q)
    if (show.n > 1 && show.n < 56 && !show.close(t) && (step.cmp || q.k === 'per' && q.p.role === 'crowd')) text += `: ${WHO[differs(q) ? 'diff' : 'same'][L]}`
    mark(q, text, !!r?.ok)
    if (r?.say) say(r.say)
    if (q.k === 'per' && (q.p === show.nora || q.p === show.lia)) follow = q.p
    if (r?.ok) advance()
    else if (r) help.miss()
  }
  const who = (hits: Hit[], ...roles: string[]): Hit | undefined => hits.find((q) => q.k === 'per' && roles.includes(q.p.role))

  // ---- the story
  const passed = (from: number, late: number) => () => t > late || (t > from && !playing && !busy)
  const ruler = (r: number) => write({ n: show.n, r })
  const note = (k: LogKey) => write({ n: show.n, k })
  /** Touch one of them within a window of time. */
  const meet = (roles: string[], a: number, b: number, early: SayKey, late: SayKey) => (hits: Hit[], tt: number): Res => {
    const q = who(hits, ...roles)
    if (!q) return null
    return tt < a ? { on: q, say: early } : tt > b ? { on: q, say: late } : { on: q, ok: true }
  }
  const found = new Set<string>()
  const read = new Set<number>()
  let gaze = 0
  const STEPS: Step[] = [
    { id: 'a1', n: 1, say: ['a1'], glow: 'play', tick: () => playing },
    { id: 'a1b', n: 1, tick: passed(17.2, 20.2) },
    { id: 'a2', n: 1, at: 20, say: ['a2'], hints: ['aHint'], stop: true, glow: 'jog', aim: 17.05, focus: 'hoop', hit: (hs, tt) => { const q = hs.find((k) => k.k === 'ball'); return !q ? null : tt < 16.72 ? { on: q, say: 'aEarly' } : tt > 17.42 ? { on: q, say: 'aLate' } : { on: q, ok: true } }, done: () => note('basket') },
    { id: 'a3', n: 1, at: 20, say: ['a3', 'a3b'], hints: ['aHint2'], glow: 'zoom', aim: 41, focus: 'lia', hit: meet(['lia'], 40.55, 42.3, 'sEarly', 'sLate'), done: () => ruler(41) },
    { id: 'a4', n: 1, at: 41, say: ['a4'], glow: 'zero', zero: true },
    { id: 'b0', n: 2, auto: true, tick: passed(17.4, 19.4) },
    { id: 'b1', n: 2, at: 19, say: ['b1', 'b2'], hints: ['bHint'], stop: true, glow: 'cmp', cmp: true, aim: 17.3, focus: 'bug', hit: (hs, tt) => {
      const q = hs.find((k) => differs(k) && (k.k !== 'ball' || (tt > 16.9 && tt < 20)))
      if (!q) return hs.length ? { say: 'bSame' } : null
      const k: LogKey = q.k === 'score' ? 'score2' : q.k === 'ball' ? 'miss2' : q.k === 'per' && q.p.role === 'crowd' ? 'boo2' : 'move2'
      if (found.has(k)) return { on: q, say: 'b2x' }
      found.add(k); note(k); step.focus = k === 'score2' ? 'hoop' : 'bug'; held = false
      return found.size > 1 ? { on: q, ok: true } : { on: q, say: 'b2x' }
    } },
    { id: 'b3', n: 2, at: 22, say: ['b3', 'b4'], glow: 'zero', zero: true, done: () => write({ n: 2, r: 41 }) },
    { id: 'c0', n: 15, auto: true, tick: passed(16.6, 18.8) },
    { id: 'c1', n: 15, at: 18, say: ['c1'], hints: ['cHint'], stop: true, glow: 'jog', aim: 15.5, focus: 'hoop', hit: (hs, tt) => {
      const q = who(hs, 'player')
      if (!q || q.k !== 'per') return null
      const me = show.people.filter((p) => p.role === 'player').indexOf(q.p), J = show.play!.jumps
      const j = J.find((k) => k.k === 'block' && k.p === me && tt > k.t - 3 && tt < k.t + 2.4)
      if (!j) return { on: q, say: 'cNo' }
      const go = J.find((k) => k.k === 'shoot' && k.t > j.t)!.t
      return tt < j.t - 0.13 ? { on: q, say: 'cEarly' } : tt > go + 0.02 ? { on: q, say: 'cLate' } : { on: q, ok: true }
    }, done: () => note('block15') },
    { id: 'c2', n: 15, at: 16, say: ['c2'], hints: ['aHint2'], glow: 'zoom', aim: 38, focus: 'lia', hit: meet(['lia'], 37.55, 39.3, 'sEarly', 'sLate'), done: () => ruler(38) },
    { id: 'c3', n: 15, at: 38, say: ['c3'], hints: ['cHint2'], glow: 'jog', aim: 25, focus: 'pair', hit: (hs, tt) => { const q = who(hs, 'nora'); return q ? (tt > 20.3 && tt < 30.4 ? { on: q, ok: true } : tt >= 30.4 && tt < 42 ? { on: q, say: 'cWhen' } : { on: q, say: 'cBall' }) : who(hs, 'crowd') ? { say: 'cBall' } : null }, done: () => note('look15') },
    { id: 'c5', n: 15, at: 25, say: ['c4', 'c5'], glow: 'zero', zero: true },
    { id: 'd0', n: 27, auto: true, tick: passed(22, 25) },
    { id: 'd1', n: 27, at: 22, say: ['d1'], hints: ['dHint'], stop: true, loose: true, glow: 'strip' },
    { id: 'd2', n: 27, at: 22, say: ['d2'], hints: ['dHint2'], stop: true, loose: true, glow: 'strip', done: () => note('early27') },
    { id: 'd4', n: 27, at: 23, say: ['d3', 'd4'], hints: ['dHint3'], glow: 'zoom', aim: 31, focus: 'pair', hit: meet(['nora', 'lia'], 30.5, 32.2, 'mEarly', 'mLate'), done: () => { ruler(31); note('stairs27') } },
    { id: 'd5', n: 27, at: 31, say: ['d5'], glow: 'zero', zero: true },
    { id: 'e1', n: 44, auto: true, say: ['e1'], hints: ['dHint3'], glow: 'zoom', aim: 24, focus: 'pair', hit: meet(['nora', 'lia'], 23.5, 25.2, 'mEarly', 'mLate'), done: () => ruler(24) },
    { id: 'e2', n: 44, at: 24, say: ['e2'], glow: 'play', tick: () => t > 61.6, done: () => note('name44') },
    { id: 'e3', n: 44, at: 61, say: ['e3', 'e4', 'e5', 'e6'], glow: 'zero', zero: true },
    { id: 'f1', n: 45, auto: true, say: ['f1'], hints: ['fHint'], glow: 'jog', aim: 27, focus: 'pair', hit: (hs, tt) => { const q = who(hs, 'nora', 'lia'); if (!q) return null; if (tt >= 18.8) ruler(19); return tt < 18.8 ? { on: q, say: 'mEarly' } : tt < 26 ? { on: q, say: 'fEarly' } : { on: q, ok: true } }, done: () => note('door45') },
    { id: 'f2', n: 45, at: 27, say: ['f2', 'f3'], glow: 'play', tick: () => t > 57.6, done: () => note('cam45') },
    { id: 'f4', n: 45, at: 58, say: ['f4'], glow: 'zero', zero: true, done: () => write({ n: 51, k: 'seal' }) },
    { id: 'g0', n: 55, auto: true, say: ['g0'], tick: () => t > 25 },
    { id: 'g1', n: 55, at: 24, say: ['g1'], hints: ['gHint'], glow: 'zoom', aim: 24.6, focus: 'pair', tick: () => read.size === 6 },
    { id: 'g2', n: 55, at: 55, say: ['g2', 'g3'], tick: () => saidAll && performance.now() > free + 1200, done: () => ruler(11) },
    { id: 'g4', n: 55, at: 55, say: ['g4', 'g5'], glow: 'zero', zero: true, final: true, focus: 'pair' },
    { id: 'h', n: 56, auto: true, zero: true, final: true, focus: 'pair' },
    { id: 'i', n: 57, auto: true, zero: true, final: true, focus: 'pair' },
    { id: 'j', n: 58, auto: true, focus: 'pair', tick: () => { if (t > 9 && !told.has('j1')) { told.add('j1'); say('j1') } return told.has('j1') && saidAll && performance.now() > free + 900 }, done: () => finish('shut') },
  ]
  const told = new Set<string>()
  const once = (k: SayKey, ok: boolean) => { if (ok && !told.has(k) && saidAll) { told.add(k); say(k) } }
  /** What she says by herself while the last showings run. */
  function aside() {
    if (show.n === 56) { if (t > 9.3) ruler(9); if (t > 24) note('short56'); once('h1', t > 9.3); once('h2', t > 22); once('h3', t > 30) }
    if (show.n === 57) { if (t > 16.2) ruler(16); if (t > 18) note('sat57'); once('i1', t > 16.4); once('i2', t > 25) }
    if (step.final && show.n < 58) once('run1', t > show.T + 0.4 && playing)
    if (show.n === 55 && step.id === 'g1') {
      const i = show.cardAt(t), P = show.nora.P
      if (i >= 0 && !read.has(i)) {
        show.poses(t)
        const [cx, cy] = toScreen(...show.frame(P.x, P.y - 2.3 * P.m, t))
        const wide = 1.36 * P.m * scale()
        gaze = wide > 70 && cx > 10 && cx < w - 10 && cy > 0 && cy < h ? gaze + 1 : 0
        if (gaze > 14) { gaze = 0; read.add(i); help.ok(); write({ n: 55, c: i }) }
      }
    }
  }
  function enter(i: number, resume = false) {
    at = i
    step = STEPS[i]
    hint = null; gaze = 0
    if (show.n !== step.n || resume) load(step.n)
    if (resume) { t = step.at ?? 0; if (step.id === 'g1') book_.filter((b) => b.c !== undefined).forEach((b) => read.add(b.c!)); if (step.id === 'b1') book_.filter((b) => b.n === 2 && b.k).forEach((b) => found.add(b.k!)) }
    if (step.stop) play(false)
    held = false
    room.dataset.glow = step.glow ?? ''
    room.classList.toggle('is-loose', !!step.loose)
    room.classList.toggle('is-final', !!step.final)
    bPlug.disabled = !step.final
    bZero.setAttribute('aria-label', u(step.final ? 'hold' : 'zero')); $('[data-b=zero] span').textContent = u(step.final ? 'hold' : 'zero')
    bCmp.disabled = !step.cmp && !book_.some((b) => b.n === 2)
    if (step.say) say(...step.say)
    if (step.focus === 'lia') { if (view.z > base * 1.1) follow = show.lia.P.show ? show.lia : 'door' }
    else if (step.focus === 'pair') { if (view.z > base * 1.1) follow = show.nora }
    else follow = null
    if (step.id !== 'a1') setNote(SAVE, { step: step.id, book: book_, marks } satisfies Save)
    dirty = true
    clock()
    if (step.auto && (resume || t === 0)) { const me = step; const go = () => { if (step !== me || playing || busy || t > 0) return; if (saidAll && performance.now() > free) play(true); else ctx.later(200, go) }; ctx.later(resume ? 700 : 350, go) }
  }
  function advance() {
    step.done?.()
    if (over.hidden && at < STEPS.length - 1) enter(at + 1)
  }

  // ---- back to the start: everybody is taken back to where they were
  const wait = (ms: number) => new Promise<void>((r) => ctx.later(ms, r))
  async function zero() {
    if (busy || !on) return
    if (!step.zero) { const last = step.say?.[step.say.length - 1]; say('wait', ...(last ? [last] : [])); return }
    busy = true
    play(false); old = null; wipe.hidden = true; bCmp.setAttribute('aria-pressed', 'false')
    room.classList.add('is-back')
    A.back()
    if (calm) { scr.classList.add('is-dim'); await wait(420); seek(0, 'jump') }
    else {
      const from = t, ms = 900 + from * 22, a = performance.now()
      for (let k = 0; k < 1 && alive.ok; ) { k = Math.min(1, (performance.now() - a) / ms); seek(lerp(from, 0, ease(k)), 'hand', 1); air(); await new Promise((r) => requestAnimationFrame(r)) }
    }
    if (!alive.ok) return
    await turnOver()
  }
  /** The number goes up. Between two of ours, the other shift ran theirs. */
  async function turnOver() {
    const a = show.n, i = at + 1, b = STEPS[i].n
    if (b - a > 1 && !calm) { const m = Math.min(12, b - a); for (let k = 1; k < m; k++) { count.textContent = n3(Math.round(lerp(a, b, k / m))); A.key(); await wait(85) } }
    if (!alive.ok) return
    A.key()
    t = 0
    step.done?.()
    scr.classList.remove('is-dim'); room.classList.remove('is-back')
    count.classList.add('is-new'); ctx.later(900, () => count.classList.remove('is-new'))
    if (b < 55) wide()
    if (!STEPS[i].say) { ines.classList.remove('has-words', 'is-talking'); inesP.textContent = '' }
    busy = false
    enter(i)
  }
  /** From 055 on it has to be held, and one watches what it does. */
  let pulling = false
  function pull(v: boolean) {
    if (v) {
      if (busy || !on || !step.final) return
      play(false); old = null; wipe.hidden = true
      pulling = true
      room.classList.add('is-back'); A.back()
      if (view.z < base * 1.6) { follow = show.nora; zoomTo(Math.max(base * 1.7, 2.2)); const [fx, fy] = where(show.nora); view.x = fx; view.y = fy; settle() }
      held = false
    } else if (pulling) {
      pulling = false
      room.classList.remove('is-back')
      if (t < TIMES[show.n].meet && t > 0) once('let', true)
    }
  }
  bZero.addEventListener('pointerdown', (e) => { if (!step?.final || e.button) return; bZero.setPointerCapture(e.pointerId); pull(true) })
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) bZero.addEventListener(k, () => pull(false))
  bZero.addEventListener('keydown', (e) => { if (step?.final && (e.key === 'Enter' || e.key === ' ') ) { e.preventDefault(); if (!e.repeat) pull(true) } })
  bZero.addEventListener('keyup', () => pull(false))
  bZero.addEventListener('blur', () => pull(false))
  bZero.addEventListener('contextmenu', (e) => e.preventDefault())
  // a screen reader presses without holding: the whole way back at once
  bZero.addEventListener('click', (e) => { if (!step) return; if (!step.final) { A.key(); void zero() } else if (e.detail === 0 && !pulling) void zero() })

  // ---- the ends
  async function finish(end: EndKey) {
    if (busy) return
    busy = true
    const d: Done = { end, n: show.n, t, marks }
    play(false); quiet(); queue = []
    room.classList.add('is-over'); still(true)
    room.dataset.glow = ''
    if (end !== 'ran') { A.plug(); A.dies(); room.classList.add('is-dead') }
    A.hall.off()
    off.classList.add('is-on'); off.classList.toggle('is-slow', end === 'ran')
    circle = null; tag.classList.remove('is-on'); cc.classList.remove('is-on')
    ctx.later(end === 'ran' ? 1600 : 500, () => glass(marks))
    setNote(DONE, d); setNote(SAVE, null)
    await wait(calm ? 700 : end === 'ran' ? 4200 : 2600)
    if (alive.ok) form(d)
  }
  /** What was drawn on the glass is still there when the picture is not. */
  const glass = (m: [number, number, number][]) => { wax.classList.remove('is-gone'); wax.classList.add('is-on', 'is-left'); wax.innerHTML = m.map(([a, b, r]) => `<path class="is-good" pathLength="1" d="${loop((a / 1600) * w, (b / 900) * h, clamp(r * fit * 1.1, 14, 70))}"/>`).join('') }
  function form(d: Done) {
    const M = TIMES[d.n].meet, z = (k: keyof typeof END) => END[k][L].replace('{n}', n3(d.n)).replace('{t}', long(Show.clock(TIMES[d.n].T, d.t))).replace('{s}', String(Math.max(1, Math.ceil(M - d.t))))
    const head = d.end === 'ran' ? z('ran') : d.end === 'shut' ? z('shut') : z('at')
    const mid = { both: z('both'), way: z('way'), seat: z('seat'), ran: z('ranB'), shut: z('shutB') }[d.end]
    over.hidden = false
    over.innerHTML = `<div class="tv-form" role="group" aria-labelledby="tv-eh"><h2 id="tv-eh">${z('t')}</h2><p class="tv-fw">${esc(head)}</p><p class="tv-fw is-b">${esc(mid)}</p><p>${esc(z('dunno'))}</p><div class="tv-sg"><svg viewBox="0 0 300 70" aria-hidden="true"><path pathLength="1" d="M14 46c18-34 34-40 30-14s-14 26-6 10 26-26 24-8 8 16 18 0 18-14 16 2 12 8 22-4 22-16 26-2-6 18 10 8 26-22 34-14-2 24 14 12 28-20 40-10 20 6 34-6"/></svg><button type="button" data-a="sign">${z('sign')}</button></div><div class="tv-fe" hidden><p>${esc(z('signed'))} ${esc(z('rest'))}</p><div class="tv-fb"></div></div></div>`
    focusEnd(over.firstElementChild as HTMLElement)
    const signed = (quick: boolean) => {
      const f = over.querySelector<HTMLElement>('.tv-form')!
      f.classList.add('is-signed'); if (quick) f.classList.add('is-quick')
      over.querySelector<HTMLElement>('[data-a=sign]')!.remove()
      const e = over.querySelector<HTMLElement>('.tv-fe')!
      ctx.later(quick || calm ? 0 : 1300, () => { if (!quick) stampSound(); e.hidden = false; over.querySelector('.tv-fb')!.innerHTML = ways(d); bindWays(over, d); if (!quick) { focusEnd(e); e.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' }) } })
    }
    over.querySelector('[data-a=sign]')!.addEventListener('click', () => { A.pen(); setNote(DONE, { ...d, signed: true }); signed(false) })
    if (d.signed) signed(true)
  }
  const ways = (d: Done) => `${d.n < 58 ? `<button type="button" data-a="go"><b>${END.play[L]}</b><span>${END.playB[L]}</span></button>` : ''}<button type="button" data-a="new"><b>${END.again[L]}</b><span>${END.againB[L]}</span></button>`
  function bindWays(el: HTMLElement, d: Done) {
    el.querySelector('[data-a=new]')?.addEventListener('click', () => { book_ = []; marks = []; found.clear(); read.clear(); told.clear(); start('a1') })
    el.querySelector('[data-a=go]')?.addEventListener('click', () => { told.clear(); marks = [...d.marks]; if (!book_.length) book_ = pastBook(d.n); start(d.n >= 57 ? 'j' : d.n === 56 ? 'i' : 'h') })
  }
  const pastBook = (last: number): Line[] => [[1, 41], [2, 41], [15, 38], [27, 31], [44, 24], [45, 19], [55, 11], [56, 9], [57, 16]].filter(([n]) => n < 56 || n < last).map(([n, r]) => ({ n, r }))

  /** With the recorder off, the things on the desk are there to be seen only. */
  const still = (v: boolean) => { for (const q of ['.tv-deck', '.tv-book', '.tv-set']) $(q).inert = v }

  // ---- switching it on
  function start(id: string) {
    over.hidden = true; over.replaceChildren()
    title.hidden = true
    room.classList.remove('is-over', 'is-title', 'is-dead'); still(false)
    room.classList.add('is-in')
    off.classList.remove('is-on', 'is-slow')
    wax.classList.remove('is-on', 'is-left'); wax.innerHTML = ''
    busy = false; on = true; playing = false; t = 0; view.z = base; view.x = 800; view.y = 450; follow = null; free = 0
    bOut.disabled = view.z <= 1.001; bIn.disabled = false
    page()
    A.key()
    window.scrollTo(0, 0)
    enter(Math.max(0, STEPS.findIndex((s) => s.id === id)), true)
    cv.focus({ preventScroll: true })
  }

  // ---- hands
  const hands = { hold: () => { play(false); help.ok() }, calm }
  const jog = wheel(jogEl, { ...hands, turn: (f, sp) => { if (!on || busy) return; moved = performance.now(); seek(t + f / 30, 'hand', sp); air() } })
  const film = makeStrip($<HTMLCanvasElement>('.tv-strip'), L, { ...hands, scrub: (d, sp) => { if (!on || busy) return; moved = performance.now(); seek(t + d, 'hand', sp); air() }, slide: (o, done) => slide(o, done) })
  function slide(o: number, done: boolean) {
    if (!step.loose || busy) return
    if (Math.abs(o - snd) > 0.02) A.frame(o - snd, 0)
    snd = o
    if (done) {
      const want = step.id === 'd1' ? 4 : 0
      if (Math.abs(o - want) < 0.45) { snd = want; A.key(); film.draw(tape()); help.ok(); advance(); return }
      help.miss()
    }
    seenCue = '-'; words(); film.draw(tape())
  }
  bPlay.addEventListener('click', () => { A.key(); play(!playing) })
  const closer = () => {
    held = true
    // near enough to read a card, in one go
    const need = step.id === 'g1' ? 130 / (1.36 * show.nora.P.m * fit) : 0
    if (view.z <= base * 1.1 || view.z < need * 0.9) { const to = focusAt(); if (to) { view.x = to[0]; view.y = to[1] } follow = step.focus === 'lia' ? (show.lia.P.show ? show.lia : 'door') : step.focus === 'pair' ? show.nora : follow; zoomTo(Math.max(base * 2.1, need)) } else zoomTo(view.z * 1.5)
    ring(); A.key()
  }
  bIn.addEventListener('click', closer)
  bOut.addEventListener('click', () => { zoomTo(view.z / 1.5 < base * 1.05 && view.z > base * 1.05 ? base : view.z / 1.5); if (view.z <= base * 1.01) { held = false; follow = null } ring(); A.key() })
  bCmp.addEventListener('click', () => {
    if (!copy) return
    A.key(); help.ok()
    old = old ? null : copy
    bCmp.setAttribute('aria-pressed', String(!!old)); wipe.hidden = !old
    line = 0.5; wipeAt()
    dirty = true
  })
  const wipeAt = () => { wipe.style.left = `${line * 100}%`; wipe.setAttribute('aria-valuenow', String(Math.round(line * 100))); dirty = true }
  let wid = -1, wdx = 0
  wipe.addEventListener('pointerdown', (e) => { wid = e.pointerId; wipe.setPointerCapture(wid); wdx = e.clientX - (scr.getBoundingClientRect().left + line * w); e.stopPropagation(); e.preventDefault(); wipe.focus({ preventScroll: true }) })
  wipe.addEventListener('pointermove', (e) => { if (e.pointerId !== wid) return; line = clamp((e.clientX - wdx - scr.getBoundingClientRect().left) / w); wipeAt(); help.ok() })
  for (const k of ['pointerup', 'pointercancel'] as const) wipe.addEventListener(k, () => (wid = -1))
  bPlug.addEventListener('click', () => { if (!step.final || busy) return; const M = TIMES[show.n]; void finish(t >= M.meet ? 'both' : t >= M.appear - 1.5 ? 'way' : 'seat') })

  // the picture: touch to point, drag to move it, two fingers or the wheel to come closer
  const fingers = new Map<number, [number, number]>()
  let from: [number, number] | null = null, dragged = false, span = 0
  const local = (e: PointerEvent | WheelEvent): [number, number] => { const r = scr.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  cv.addEventListener('pointerdown', (e) => { if (e.button || !on) return; cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, local(e)); if (fingers.size === 1) { from = local(e); dragged = false } else { dragged = true; const [a, b] = [...fingers.values()]; span = Math.hypot(a[0] - b[0], a[1] - b[1]) } })
  cv.addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId)
    if (!was) return
    const p = local(e)
    fingers.set(e.pointerId, p)
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2
      if (span > 0) { held = true; follow = null; zoomTo((view.z * d) / span, mx, my); view.x -= (p[0] - was[0]) / 2 / scale(); view.y -= (p[1] - was[1]) / 2 / scale(); settle(); ring() }
      span = d
      return
    }
    if (!dragged && from && Math.hypot(p[0] - from[0], p[1] - from[1]) < 7) return
    if (!dragged && from) { dragged = true; view.x -= (from[0] - was[0]) / scale() }
    held = true; follow = null
    view.x -= (p[0] - was[0]) / scale(); view.y -= (p[1] - was[1]) / scale()
    settle(); dirty = true; ring()
    scr.classList.add('is-moving')
  })
  const lift = (e: PointerEvent, tap: boolean) => {
    if (!fingers.delete(e.pointerId)) return
    scr.classList.remove('is-moving')
    if (tap && !dragged && !fingers.size) { const [fx, fy] = toFrame(...local(e)); point(show.hits(fx, fy, t, (e.pointerType === 'mouse' ? 9 : 17) / scale())) }
  }
  cv.addEventListener('pointerup', (e) => lift(e, true))
  cv.addEventListener('pointercancel', (e) => lift(e, false))
  cv.addEventListener('wheel', (e) => { if (!on) return; e.preventDefault(); held = true; follow = null; zoomTo(view.z * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), ...local(e)); ring() }, { passive: false })

  // keys: the arrows turn the wheel; on the picture they move a pointer
  let cx = 800, cy = 380
  const aimAt = () => { const [a, b] = toScreen(cx, cy); if (a < 20 || a > w - 20 || b < 20 || b > h - 20) { view.x = cx; view.y = cy; settle(); dirty = true } const q = toScreen(cx, cy); cross.style.translate = `${q[0]}px ${q[1]}px` }
  room.addEventListener('keydown', (e) => {
    if (!on || busy || e.ctrlKey || e.metaKey || e.altKey) return
    const el = e.target as HTMLElement, k = e.key
    const dir = k === 'ArrowLeft' || k === ',' ? -1 : k === 'ArrowRight' || k === '.' ? 1 : 0
    if (el === cv && k.startsWith('Arrow')) { const s = (e.shiftKey ? 60 : 16) / view.z; cx = clamp(cx + (k === 'ArrowRight' ? s : k === 'ArrowLeft' ? -s : 0), 0, 1600); cy = clamp(cy + (k === 'ArrowDown' ? s : k === 'ArrowUp' ? -s : 0), 0, 900); held = true; follow = null; scr.classList.add('has-cross'); aimAt(); e.preventDefault(); return }
    if (el === cv && k === 'Enter') { point(show.hits(cx, cy, t, 16 / scale())); e.preventDefault(); return }
    if (el === wipe && dir) { line = clamp(line + dir * 0.04); wipeAt(); e.preventDefault(); return }
    if (el.classList.contains('tv-strip') && step.loose && dir && e.shiftKey) { slide(clamp(snd + dir * 0.5, -8, 8), true); e.preventDefault(); return }
    if (dir && (el === jogEl || el.classList.contains('tv-strip') || k === ',' || k === '.')) { play(false); help.ok(); moved = performance.now(); seek(Math.round(t * 30 + dir * (e.shiftKey ? 15 : 1)) / 30, 'hand', 0); e.preventDefault(); return }
    if (k === '+' || k === '=') { closer(); return }
    if (k === '-') { bOut.click(); return }
    if (k === ' ' && !(el instanceof HTMLButtonElement)) { play(!playing); e.preventDefault() }
  })
  cv.addEventListener('blur', () => scr.classList.remove('has-cross'))
  /** The people and things worth pointing at, as real buttons for a keyboard or a screen reader. */
  function points() {
    const o: [string, () => Hit | null][] = []
    const per = (p: Per): (() => Hit | null) => () => (show.poses(t), p.P.show ? { k: 'per', p } : null)
    if (show.game) o.push([WHO.ball[L], () => ({ k: 'ball' })], [WHO.score[L], () => ({ k: 'score' })])
    o.push([WHO[known() ? 'noraN' : 'nora'][L], per(show.nora)], [WHO[known() ? 'liaN' : 'lia'][L], per(show.lia)], [WHO.door[L], () => ({ k: 'door' })])
    if (show.game) for (const p of show.people.filter((q) => q.role === 'player')) o.push([name({ k: 'per', p }), per(p)])
    const fan = show.people.find((p) => p.role === 'crowd' && p.eager < 0.3 && p.row === 7)!
    o.push([u('hall'), per(fan)])
    pts.replaceChildren(...o.map(([label, get]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${u('point')} ${label}`; b.addEventListener('click', () => { const q = get(); point(q ? [q] : []) }); return b }))
  }
  const openBook = (v: boolean) => { sheet.classList.toggle('is-open', v); $('.tv-bk').setAttribute('aria-expanded', String(v)); A.paper() }
  $('.tv-bk').addEventListener('click', () => openBook(!sheet.classList.contains('is-open')))

  // ---- somebody is lost: first she says where, then she marks the strip
  const help = stuck((i) => { if (!step.hints) return; say(step.hints[i % step.hints.length]); if (step.aim !== undefined) { hint = step.aim; film.draw(tape()) } }, { after: 26, times: 99, when: () => on && !busy && !playing && !!step?.hints && saidAll })
  ctx.onEnd(help.stop)

  // ---- the clock of the page
  let raf = 0, then = 0, slow = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const real = now - then, dt = Math.min(0.06, real / 1000)
    then = now
    if (document.hidden || !w) return
    if (on && !document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) {
      if (performance.now() > free && !saidAll) next_()
      if (pulling) { seek(t - dt * (t > show.T ? 26 : 9), 'hand', 0.6); follow = show.nora; if (t <= 0) { pulling = false; busy = true; void turnOver() } }
      else if (playing) { const end = top(); seek(t + dt, 'play'); if (t >= end - 1e-4) { play(false); if (step.final) void finish('ran') } }
      if (!busy) { aside(); if (step.tick?.()) advance() }
      track(dt)
      if (playing || pulling || now - moved < 600) air()
    }
    draw()
    if (real < 200 && playing) slow = cost > 21 ? slow + real : Math.max(0, slow - real)
    if (slow > 2600 && dpr > 0.75) { slow = 0; dpr = Math.max(0.75, dpr * 0.8); size() }
  }
  ctx.onEnd(() => { cancelAnimationFrame(raf); jog.stop(); film.end() })

  // ---- as it stands when somebody walks in
  const done = getNote<Done | null>(DONE, null), saved = getNote<Save | null>(SAVE, null)
  if (saved) { book_ = saved.book; marks = saved.marks }
  step = STEPS[0]
  load(saved ? (STEPS.find((s) => s.id === saved.step)?.n ?? 1) : 1)
  room.classList.add('is-title'); still(true)
  const shut = done && !saved
  if (shut) { off.classList.add('is-on'); room.classList.add('is-dead'); book_ = pastBook(done.n) }
  bPlug.disabled = true
  page()
  title.querySelector('[data-a=on]')?.addEventListener('click', () => { book_ = []; marks = []; start('a1') })
  title.querySelector('[data-a=cont]')?.addEventListener('click', () => start(saved!.step))
  if (done) bindWays(title, done)
  const ro = new ResizeObserver(size)
  ro.observe(cell)
  ctx.onEnd(() => ro.disconnect())
  size()
  if (shut) glass(done.marks)
  raf = requestAnimationFrame(frame)

  if (import.meta.env.DEV) Object.assign(cv, { tv: {
    go: (id: string) => start(id), seek: (v: number) => { play(false); seek(v, 'jump'); dirty = true; draw() }, play, state: () => ({ step: step.id, n: show.n, t: +t.toFixed(3), playing, busy, z: +view.z.toFixed(2), base: +base.toFixed(2), off: snd, book: book_.length, cost: +cost.toFixed(1), dpr, saidAll }),
    /** Where somebody is on the screen now, in pixels of the page. */
    at: (k: 'nora' | 'lia' | 'ball' | 'score' | number) => { show.poses(t); const r = scr.getBoundingClientRect(); const q = k === 'score' ? [250, 835] : k === 'ball' ? show.frame(...show.ballXY(t), t) : (() => { const p = typeof k === 'number' ? show.people.filter((m) => m.role === 'player')[k] : show[k]; return show.ringOf({ k: 'per', p }, t) })(); const [a, b] = toScreen(q[0], q[1]); return [r.left + a, r.top + b] },
    show: () => show, view, NORA, LIA, CUT, hush: () => { queue = []; free = 0 },
    sum: () => { const d = g.getImageData(0, 0, cv.width, cv.height).data; let v = 0; for (let i = 0; i < d.length; i += 97) v = (v * 31 + d[i]) | 0; return v },
  } })
}

const btn = (k: 'play' | 'zero' | 'in' | 'out' | 'cmp' | 'plug', label: string, text = false) => `<button type="button" data-b="${k}" aria-label="${esc(label)}" title="${esc(label)}">${ICON[k]}${text ? `<span>${esc(label)}</span>` : ''}</button>`
const body = (L: Lang) => {
  const u = (k: keyof typeof UI) => UI[k][L]
  const saved = getNote<Save | null>(SAVE, null), done = getNote<Done | null>(DONE, null)
  const n = saved ? ({ a: 1, b: 2, c: 15, d: 27, e: 44, f: 45, g: 55, h: 56, i: 57, j: 58 } as Record<string, number>)[saved.step[0]] : 1
  const go = saved
    ? `<button type="button" data-a="cont">${u('cont').replace('{n}', n3(n))}</button><button type="button" class="is-2" data-a="on">${u('anew')}</button>`
    : done
      ? `${done.n < 58 ? `<button type="button" data-a="go"><b>${END.play[L]}</b><span>${END.playB[L]}</span></button>` : ''}<button type="button" class="is-2" data-a="new"><b>${END.again[L]}</b><span>${END.againB[L]}</span></button>`
      : `<button type="button" data-a="on">${u('on')}</button>`
  return `<section class="tv" aria-labelledby="tv-h">
    <div class="tv-set"><div class="tv-scr">
      <canvas class="tv-cv" tabindex="0" role="application" aria-label="${esc(u('pic'))}"></canvas>
      <div class="tv-off" aria-hidden="true"></div>
      <div class="tv-wipe" role="slider" tabindex="0" aria-label="${esc(u('line'))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" hidden><b class="is-l"></b><i></i><b class="is-r"></b></div>
      <svg class="tv-wax" aria-hidden="true"></svg><i class="tv-cross" aria-hidden="true"></i>
      <p class="tv-cc"></p><p class="tv-tag" role="status"></p><div class="tv-pts"></div>
    </div></div>
    <div class="tv-ines"><b>${u('ines')}</b><p role="status"></p></div>
    <aside class="tv-book"><button type="button" class="tv-bk" aria-expanded="false" aria-label="${esc(u('book'))}"></button><div class="tv-pg" tabindex="0" aria-label="${esc(u('book'))}"></div></aside>
    <div class="tv-deck">
      <div class="tv-lcd" aria-hidden="true"><b class="tv-n">001</b><span class="tv-t">0:00</span></div>
      <canvas class="tv-strip" tabindex="0" role="group" aria-label="${esc(u('strip'))}"></canvas>
      <div class="tv-keys">${btn('zero', u('zero'), true)}${btn('play', u('play'))}${btn('out', u('wider'))}${btn('in', u('closer'))}${btn('cmp', u('cmp'), true)}${btn('plug', u('plug'), true)}</div>
      <div class="tv-jog" tabindex="0" role="slider" aria-label="${esc(u('jog'))}" aria-valuemin="0" aria-valuemax="1800" aria-valuenow="0"><i><s></s></i></div>
    </div>
    <div class="tv-title"><h1 id="tv-h">SCP-1733</h1><p>${esc(done && !saved ? END.off[L].replace('{n}', n3(done.n)) : u('lead'))}</p><div class="tv-go">${go}</div>${done || saved ? '' : `<small>${esc(u('time'))}</small>`}</div>
    <div class="tv-over" hidden></div>
  </section>`
}

export const view = () => {
  setHere(
    x('Watch the same basketball game again and again, and find who changed since the last time.', 'Assista ao mesmo jogo de basquete várias vezes e ache quem mudou desde a última.'),
    x('Turn the wheel, or drag the strip, to go back and forward frame by frame. The magnifier or two fingers bring you closer; drag the picture to move it; touch somebody to point at them. Keys: comma and full stop turn the wheel, Space plays, plus and minus use the magnifier, and on the picture the arrows move a pointer and Enter points.', 'Gire a roda, ou arraste a faixa, para ir e voltar quadro a quadro. A lupa ou dois dedos chegam mais perto; arraste a imagem para movê-la; toque em alguém para apontar. Teclas: vírgula e ponto giram a roda, Espaço toca, mais e menos usam a lupa, e na imagem as setas movem a mira e Enter aponta.'),
  )
  return scpPage({
    id: '1733', trial: true, body, mount, scene: A.scene,
    file: {
      about: [
        x('A digital recording of the first basketball game of a season, from October 2010. Each time it is played, something in it is different.', 'A gravação digital do primeiro jogo de basquete de uma temporada, de outubro de 2010. Cada vez que passa, alguma coisa nela está diferente.'),
        x('The people in it keep a memory of the showings before. At first it was a vague feeling. By the forty-fifth, nobody wanted to play: all of them were sure they were living the same game again.', 'As pessoas que estão nela guardam lembrança das exibições anteriores. No começo era uma sensação vaga. Na quadragésima quinta, ninguém quis jogar: todos tinham certeza de estar vivendo o mesmo jogo outra vez.'),
        x('No door of the arena opens for them. When a new showing starts, everybody is back where they were before the game, unhurt, and remembering. The real people who were there that night are fine.', 'Nenhuma porta do ginásio abre para eles. Quando uma exibição nova começa, todos estão de volta ao lugar de antes do jogo, sem ferimentos, e se lembrando. As pessoas de verdade que estavam lá naquela noite estão bem.'),
        x('Nobody in it has ever spoken to whoever is watching, or shown that they know they are in a recording.', 'Ninguém ali jamais falou com quem assiste, nem mostrou saber que está numa gravação.'),
      ],
      contain: [
        x('The recorder is kept in a secure video archive, and playing it is forbidden without permission from Dr. Geller.', 'O gravador fica num arquivo de vídeo protegido, e é proibido dar play sem autorização do Dr. Geller.'),
        x('The recorder is ordinary: other things recorded on it behave. Tests were suspended because of what they do to the people inside.', 'O aparelho é comum: outras gravações feitas nele se comportam. Os testes foram suspensos pelo que causam às pessoas lá dentro.'),
      ],
    },
    ours: x('Nora, Lia, Teo, Ines, Otto, Ruy, the Ferrymen, the Kites, the ruler, the cards, the copies kept by the archive and showings 056 to 058 as they are here are SCPVerse creations. The original names a real game; we use no real team, player or place. Nora’s cards are for her brother, whom she imagines watching at home.', 'Nora, Lia, Téo, Inês, Otto, Ruy, os Balseiros, os Pipas, a régua, os cartazes, as cópias guardadas pelo arquivo e as exibições 056 a 058 do jeito que aparecem aqui são criação do SCPVerse. O original cita um jogo real; aqui não há time, jogador nem lugar de verdade. Os cartazes da Nora são para o irmão, que ela imagina assistindo em casa.'),
    warn: x('Further on, the original log becomes very violent, with threats to children. This page stops before that.', 'Mais adiante, o registro original fica muito violento, com ameaça a crianças. Esta página para antes disso.'),
  })
}
