// SCP-2337: a small bird who cannot speak below 90 decibels and has no idea of it. The visitor holds a pair of ear muffs
// and opens them just enough: too little and his words are a blur, too much and they fly apart. What hangs in the air is
// a jumble with sense in it, and the words that rhyme are the answer. Then he sings to those who asked for him.
import './scp2337.css'
import { scpPage, esc, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck, type Stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx as play1, voice, type Line } from '../../audio/samples'
import { GONE, Time } from '../scene-time'
import { clamp, crake, CREAM, Letters, Meadow, mix, padding, still, worm, type Pose } from './scp2337-art'
import { cushion, doorway, JAR, KEEPER, MUFFS, porthole, screen, WORM, type Leaf, type Screen } from './scp2337-props'
import { bye, CAPS, CARD, FILE, helloBack, HERE, OURS, plainOf, SAY, SETS, T, TELL, TITLES, YODEL, YODEL_PT, type CardKey, type Say } from './scp2337-lines'

type Stage = 'door' | 'room' | 'cells'
/** What outlives a change of language. */
interface Kept { stage: Stage; in: boolean; open: boolean[]; gap: number }
/** How many answers of the form are written, how many forms are complete, and the name he gave last. */
const Q = '2337.q'
const DONE = '2337.done'
const TITLE = '2337.title'
/** One word in the air. off: not said yet. on: hanging there. lost: broken into letters. taken: on the form. */
interface Word { t: string; el: HTMLButtonElement; rhyme: boolean; cack: boolean; s: 'off' | 'on' | 'lost' | 'taken'; at: number }
interface Air { words: Word[]; el: HTMLElement; ask: boolean; lo: number; hi: number; heard: number; need: number; lost: number }

/** The gladder he gets, the less foam has to be open: from which gap he is understood, and from which he is too much. */
const BAND = [[0.46, 0.82], [0.38, 0.68], [0.31, 0.56]]
/** Nothing on this page may be loud. Everything it plays goes through here. */
const CEIL = 0.085
const puffOf = (o: Parameters<typeof hush>[0]) => hush({ ...o, vol: Math.min(CEIL, o.vol ?? 0.05), attack: Math.max(0.03, o.attack ?? 0.05) })
const toneOf = (o: Parameters<typeof note>[0]) => note({ ...o, vol: Math.min(CEIL, o.vol ?? 0.03), attack: Math.max(0.03, o.attack ?? 0.05) })

const HAND = (t: string) => t.split(' ').map((w) => `<span>${[...w].map((c, i) => `<i style="--r:${(Math.sin(i * 7.3 + w.length * 3.1) * 6).toFixed(1)}deg;--y:${(Math.cos(i * 5.1 + w.length) * 1.6).toFixed(1)}px">${esc(c)}</i>`).join('')}</span>`).join(' ')
const hand = (t: string) => `<span class="ck-hw" aria-hidden="true">${HAND(t)}</span><span class="sr-only">${esc(t)}</span>`

function mount(ctx: PageCtx, kept: Kept) {
  let rings: (() => void)[] = []
  const sfx = (name: string, o: Parameters<typeof play1>[1] = {}) => { rings = [...rings.slice(-9), play1(name, { ...o, vol: Math.min(0.45, o.vol ?? 0.3) })] }
  const { main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const ck = $('.ck')
  const inner = $('.ck-in')
  const cv = $<HTMLCanvasElement>('.ck-cv')
  const g = cv.getContext('2d')!
  const putB = $<HTMLButtonElement>('.ck-put')
  const sayD = $('.ck-say')
  const cupL = $('.ck-cup.is-l')
  const cupR = $('.ck-cup.is-r')
  const himB = $<HTMLButtonElement>('.ck-him')
  const form = $('.ck-form')
  const jarB = $<HTMLButtonElement>('.ck-jar')
  const keepD = $('.ck-keep')
  const mineP = $('.ck-mine')
  const cellsD = $('.ck-cells')
  const byeP = $('.ck-bye')
  const finalD = $('.ck-final')
  const noteD = $('.ck-note')
  const sr = $('.ck-sr')

  const time = new Time()
  const wait = (ms: number) => time.wait(ms)
  const meadow = new Meadow(reduced)
  const bits = new Letters()
  const him: Pose = still()
  const want: Pose = still()
  let q = clamp(getNote(Q, 0), 0, 3)
  let done = getNote(DONE, 0)
  let title = getNote(TITLE, -1)
  const set = () => SETS[done % SETS.length]
  const tell = (t: Text | string) => { sr.textContent = typeof t === 'string' ? t : t[L] }

  // ------------------------------------------------ the size of things
  let W = 0
  let H = 0
  let dpr = 1
  let tall = false
  let ground = 0
  let u = 1
  let bx = 0
  let shutX = 100
  let openX = 20
  let cupW = 100
  let bulge = 100
  let leaf: Leaf = { x: 0, y: 0, w: 1, h: 1, px: 0, py: 0, pr: 1 }
  let screens: Screen[] = []
  const wall = document.createElement('canvas')
  const outside = document.createElement('canvas')
  const hasLast = () => done > 0 && q === 0 && title >= 0
  let place: 'out' | 'room' | 'cells' = 'out'
  const beak = (): [number, number] => [bx + (62 + 34 * him.call) * u, ground - (184 + 46 * him.call + him.hop * 60) * u]
  const size = () => {
    const r = ck.getBoundingClientRect()
    W = Math.round(r.width)
    H = Math.round(r.height)
    dpr = Math.min(2, devicePixelRatio || 1)
    cv.width = W * dpr
    cv.height = H * dpr
    tall = W < 760 || W < H * 0.9
    ck.classList.toggle('is-tall', tall)
    const fh = tall ? 190 : 214
    ck.style.setProperty('--fh', `${fh}px`)
    ground = H - fh - (tall ? 12 : 34)
    u = tall ? clamp((ground - 64 - 268) / 236, 0.44, 0.9) : clamp((ground - 380) / 236, 0.7, 1.35)
    bx = tall ? W * 0.47 : W * 0.48
    shutX = tall ? W * 0.31 : Math.min(W * 0.36, 540)
    openX = tall ? 18 : 46
    bulge = tall ? 54 : 190
    cupW = W * 0.5 + bulge + 60
    cupL.innerHTML = cushion(cupW, H, bulge)
    cupR.innerHTML = cushion(cupW, H, bulge)
    ck.style.setProperty('--cw', `${cupW}px`)
    meadow.lay(W, ground, bx, tall ? 0.62 : clamp(u, 0.8, 1.2))
    const c = himB.style
    c.left = `${bx - 105 * u}px`
    c.top = `${ground - 215 * u}px`
    c.width = `${200 * u}px`
    c.height = `${220 * u}px`
    // the wall inside
    wall.width = W * dpr
    wall.height = H * dpr
    let k = wall.getContext('2d')!
    k.scale(dpr, dpr)
    padding(k, 0, 0, W, ground + 20, tall ? 62 : 124, CREAM)
    let f = k.createRadialGradient(W * 0.36, -H * 0.1, 0, W * 0.36, -H * 0.1, H * 1.15)
    f.addColorStop(0, 'rgb(255 252 232 / 0.72)')
    f.addColorStop(0.55, 'rgb(255 246 214 / 0.2)')
    f.addColorStop(1, 'rgb(120 70 50 / 0.26)')
    k.fillStyle = f
    k.fillRect(0, 0, W, H)
    k.fillStyle = '#a67a3c'
    k.fillRect(0, ground + 4, W, H)
    f = k.createLinearGradient(0, ground - 40, 0, ground + 40)
    f.addColorStop(0, 'rgb(150 100 40 / 0)')
    f.addColorStop(1, 'rgb(118 76 30 / 0.9)')
    k.fillStyle = f
    k.fillRect(0, ground - 40, W, H)
    // the corridor
    const dw = tall ? Math.min(W * 0.72, 330) : Math.min(430, W * 0.34)
    const top = tall ? 132 : clamp(H * 0.115, 84, 120)
    const pr = tall ? (hasLast() ? 36 : clamp((H - 620) * 0.3 + 32, 32, 62)) : clamp(H * 0.085, 58, 92)
    leaf = { x: W / 2 - dw / 2, y: top, w: dw, h: (tall ? H * 0.9 : H * 0.94) - top, px: W / 2, py: top + pr + (tall ? (hasLast() ? 12 : 20) : 34), pr }
    if (place === 'cells') {
      // the same door, further down: the wall belongs to the screens
      const p2 = tall ? clamp((H - 470) * 0.34, 58, 84) : clamp(H * 0.13, 96, 130)
      leaf = { x: W / 2 - dw * 0.62, y: tall ? H - p2 * 2 - 66 : H * 0.585, w: dw * 1.24, h: H, px: W / 2, py: tall ? H - p2 - 36 : H * 0.585 + p2 + 34, pr: p2 }
    }
    outside.width = W * dpr
    outside.height = H * dpr
    k = outside.getContext('2d')!
    k.scale(dpr, dpr)
    doorway(k, W, H, leaf)
    if (place === 'cells') {
      f = k.createRadialGradient(leaf.px, leaf.py, leaf.pr, leaf.px, leaf.py, Math.max(W, H) * 0.8)
      f.addColorStop(0, 'rgb(40 34 26 / 0)')
      f.addColorStop(1, 'rgb(40 34 26 / 0.62)')
      k.fillStyle = f
      k.fillRect(0, 0, W, H)
    }
    if (tall) {
      const w = Math.min((W - 50) / 2, (leaf.y - 74 - 86) / 2 / 0.92)
      const h = w * 0.75
      screens = [0, 1, 2, 3].map((i) => ({ x: W / 2 + (i % 2 ? 9 : -w - 9), y: 76 + Math.floor(i / 2) * (h + w * 0.17 + 42), w, h }))
    } else {
      const w = Math.min((W - 96 - 3 * 34) / 4, 290, (leaf.y - 170) / 0.92)
      screens = [0, 1, 2, 3].map((i) => ({ x: W / 2 + (i - 2) * (w + 34) + 17, y: 100, w, h: w * 0.75 }))
    }
    cellsD.querySelectorAll('button').forEach((b, i) => {
      const s = screens[i]
      b.style.cssText = `left:${s.x - 8}px;top:${s.y - 8}px;width:${s.w + 16}px;height:${s.h + s.w * 0.17 + 50}px`
    })
    putB.style.top = `${leaf.py + leaf.pr + (tall ? (hasLast() ? 6 : 14) : 20)}px`
    ck.style.setProperty('--dl', `${leaf.x}px`)
    ck.style.setProperty('--dr', `${W - leaf.x - leaf.w}px`)
    ck.style.setProperty('--dw', `${leaf.w}px`)
    byeP.style.top = `${place === 'cells' ? (tall ? leaf.y - 74 : leaf.y - 96) : 0}px`
    lay()
    cups()
  }

  // ------------------------------------------------ the ear muffs
  let gap = kept.gap
  let gapTo = kept.gap
  /** 0: where the hands put them. 1: closed all the way over the picture. -1: off the head. */
  let wipe = -1
  let drawnX = -1
  const edge = () => {
    const x = mix(shutX, openX, gap)
    return wipe >= 0 ? mix(x, W / 2 + bulge + 20, wipe) : mix(x, -40, -wipe)
  }
  const cups = () => {
    const x = Math.round(edge() * 2) / 2
    if (x === drawnX) return
    drawnX = x
    cupL.style.transform = `translate3d(${x - cupW}px,0,0)`
    cupR.style.transform = `translate3d(${cupW - x}px,0,0) scaleX(-1)`
    ck.style.setProperty('--edge', `${x}px`)
  }
  const band = (): Air | null => air
  const level = () => {
    const a = band()
    if (!a) return gap < 0.3 ? 0 : 2
    return gap < a.lo * 0.55 ? 0 : gap < a.lo ? 1 : gap <= a.hi ? 2 : 3
  }
  const setGap = (v: number, now = false) => {
    gapTo = clamp(v)
    if (now || reduced) gap = gapTo
    kept.gap = gapTo
    cupL.setAttribute('aria-valuenow', String(Math.round(gapTo * 100)))
    ck.classList.add('has-moved')
  }
  const holds = new Map<number, { x: number; from: number; s: number }>()
  for (const [el, s] of [[cupL, 1], [cupR, -1]] as const) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button || place !== 'room') return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      holds.set(e.pointerId, { x: e.clientX, from: gap, s })
      ck.classList.add('is-hand')
      if (s > 0) el.focus({ preventScroll: true })
    })
    el.addEventListener('pointermove', (e) => {
      const h = holds.get(e.pointerId)
      if (h) setGap(h.from - ((e.clientX - h.x) * h.s) / (shutX - openX), true)
    })
    const end = (e: PointerEvent) => {
      holds.delete(e.pointerId)
      if (!holds.size) ck.classList.remove('is-hand')
    }
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    el.addEventListener('wheel', (e) => {
      if (place !== 'room') return
      e.preventDefault()
      setGap(gapTo - Math.sign(e.deltaY) * 0.05)
    }, { passive: false })
  }
  let keys = false
  ck.addEventListener('keydown', (e) => {
    keys = true
    if (place !== 'room' || e.ctrlKey || e.metaKey || e.altKey) return
    const d = ({ ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2, Home: -1, End: 1 } as Record<string, number>)[e.key]
    if (!d) return
    e.preventDefault()
    setGap(gapTo + d)
  })
  ck.addEventListener('pointerdown', () => (keys = false))
  ck.addEventListener('focusin', (e) => { if (scrollY > 0 && (e.target as HTMLElement).matches(':focus-visible')) scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }) })
  /** Whoever plays with the keyboard is never left without a place. */
  const goTo = (e: HTMLElement | null) => void (keys && ctx.later(90, () => {
    const a = document.activeElement as HTMLButtonElement | null
    if (!e || e.closest('[hidden]') || (a && a !== document.body && ck.contains(a) && !a.closest('[hidden]') && !a.disabled && a !== cupL && getComputedStyle(a).visibility !== 'hidden')) return
    e.focus({ preventScroll: true })
  }))

  // ------------------------------------------------ the keeper
  let cardTimer = 0
  let cardNow: CardKey | null = null
  const card = (k: CardKey, ms = 4600) => {
    clearTimeout(cardTimer)
    if (cardNow !== k) {
      keepD.querySelector('p')!.textContent = CARD[k][L]
      keepD.hidden = false
      keepD.classList.remove('is-up')
      void keepD.offsetWidth
      keepD.classList.add('is-up')
      cardNow = k
      sfx('papel', { vol: 0.12 })
    }
    if (ms) cardTimer = ctx.later(ms, uncard)
  }
  const uncard = () => {
    clearTimeout(cardTimer)
    cardNow = null
    keepD.classList.remove('is-up')
    cardTimer = ctx.later(320, () => (keepD.hidden = true))
  }
  let help: Stuck | null = null

  // ------------------------------------------------ his voice, hanging in the air
  let air: Air | null = null
  let turn = 0
  let line: Line | null = null
  const hushed = () => {
    line?.stop()
    line = null
  }
  const build = (s: Say, ask: boolean, lo: number, hi: number): Air => {
    const el = document.createElement('div')
    el.className = 'ck-air'
    const words: Word[] = []
    const rows = s.t[L].split('/')
    el.innerHTML = rows.map(() => '<p></p>').join('')
    rows.forEach((r, i) => r.split('·').forEach((raw, n) => {
      const cack = raw.startsWith('!')
      const rhyme = raw.includes('*')
      const [a, b] = raw.replace(/^!/, '').split('*')
      // the word that rhymes hangs alone, so that it can be caught alone
      for (const [t, y] of (rhyme ? [[a.trim(), false], [b, true]] : [[a, false]]) as [string, boolean][]) {
        if (!t) continue
        const w = document.createElement('button')
        w.type = 'button'
        w.className = `ck-w is-off${cack ? ' is-cack' : ''}`
        w.innerHTML = `<span>${esc(t)}</span>`
        w.style.setProperty('--d', `${-((i * 7 + n * 13) % 26) / 10}s`)
        w.style.setProperty('--t', `${2.6 + ((i * 3 + n * 5) % 7) / 6}s`)
        if (!ask) w.tabIndex = -1, w.setAttribute('aria-hidden', 'true')
        el.children[i].append(w)
        words.push({ t, el: w, rhyme: y, cack, s: 'off', at: 0 })
      }
    }))
    const o: Air = { words, el, ask, lo, hi, heard: 0, need: 0.8 + plainOf(s.t[L]).length * 0.032, lost: 0 }
    for (const w of words) if (ask) w.el.addEventListener('click', () => touch(o, w))
    return o
  }
  /** As big as the air allows. */
  const lay = () => {
    if (!air || !W) return
    const top = tall ? 68 : 84
    const bottom = ground - 232 * u
    const mx = tall ? W - 2 * mix(shutX, openX, (air.lo + air.hi) / 2) - 2 : Math.min(W - 2 * mix(shutX, openX, 0.62), 900)
    sayD.style.cssText = `top:${top}px;height:${bottom - top}px;width:${mx}px`
    let f = tall ? 32 : 66
    for (; f > 20; f -= 1) {
      air.el.style.fontSize = `${f}px`
      if (air.el.offsetHeight <= bottom - top && air.el.scrollWidth <= mx + 1) break
    }
  }
  const show = (a: Air | null) => {
    sayD.replaceChildren(...(a ? [a.el] : []))
    air = a
    ck.classList.toggle('has-air', !!a)
    lay()
    dress(true)
  }
  let dressed = ''
  /** How clear it is, put on the words. */
  const dress = (force = false) => {
    if (!air) return
    const { lo, hi } = air
    const far = clamp((lo - gap) / lo)
    const blur = gap >= lo ? 0 : reduced ? (far > 0.45 ? 9 : 4) : Math.round((1.5 + far * 11) * 2) / 2
    const over = clamp((gap - hi + 0.05) / 0.12)
    const key = `${blur}|${Math.round(over * 5)}`
    if (key === dressed && !force) return
    dressed = key
    sayD.style.setProperty('--b', `${blur}px`)
    sayD.style.setProperty('--o', String(blur ? (0.62 - far * 0.42).toFixed(2) : 1))
    sayD.style.setProperty('--k', `${(over * 3).toFixed(1)}px`)
    sayD.classList.toggle('is-blur', blur > 0)
    sayD.classList.toggle('is-over', over > 0)
    const v = [T.vShut, T.vLow, T.vGood, T.vOpen][level()][L]
    if (cupL.getAttribute('aria-valuetext') !== v) cupL.setAttribute('aria-valuetext', v)
    for (const w of air.words) w.el.setAttribute('aria-disabled', String(w.s !== 'on' || blur > 0))
  }
  const clear = () => !!air && gap >= air.lo && gap <= air.hi + 0.02
  const lose = (w: Word, drop = false) => {
    if (w.s !== 'on' || !air) return
    w.s = 'lost'
    air.lost++
    if (!reduced) {
      const r = w.el.getBoundingClientRect()
      const o = ck.getBoundingClientRect()
      const fs = parseFloat(getComputedStyle(w.el).fontSize)
      const cs = [...w.t]
      cs.forEach((c, i) => {
        const x = r.left - o.left + ((i + 0.5) / cs.length) * r.width
        const side = x < bx ? -1 : 1
        bits.add(c, x, r.top - o.top + r.height * 0.7, fs * 0.86, drop ? side * 0.12 : side, ground + (tall ? 0 : 6))
      })
      puffOf({ f: 900, to: 300, q: 0.7, dur: 0.18, vol: 0.03 })
    }
    w.el.classList.add('is-lost')
    w.el.classList.remove('is-in')
    dress(true)
  }
  /** Which moment is waiting for something else: a worm going down, another line, his back. */
  let hold = 0
  const free = () => time.frames(() => !hold)
  let shock = 0
  const talkTo = (k: Partial<Pose>) => Object.assign(want, k)
  const rest = () => Object.assign(want, still(), { back: want.back })
  const say1 = (w: Word) => {
    const good = gap >= (air?.lo ?? 0.4)
    if (w.cack) {
      meadow.blast(1.5)
      bits.shake(1.4, bx)
      shock = 1
      puffOf({ f: 210, to: 90, q: 0.6, dur: 0.6, vol: 0.085, attack: 0.05 })
      toneOf({ f: 72, to: 44, dur: 0.6, vol: 0.075, attack: 0.05 })
      cap(CAPS.cack)
    } else {
      meadow.blast(0.34 + Math.min(0.3, q * 0.09))
      bits.shake(0.5, bx)
      shock = Math.max(shock, 0.28)
      // crex crex: the way the bird of the field guide sounds, behind a finger of foam
      const n = Math.min(3, Math.max(1, Math.round(w.t.length / 4)))
      for (let i = 0; i < n; i++) puffOf({ f: good ? 640 : 300, to: good ? 460 : 240, q: 1.3, dur: 0.08, vol: 0.05, at: i * 0.11, attack: 0.03 })
    }
  }
  const emit = (w: Word) => {
    w.s = 'on'
    w.at = performance.now()
    w.el.classList.remove('is-off', 'is-lost')
    w.el.classList.add('is-in')
    say1(w)
    him.beak = 1
    talkTo({ beak: 1, call: w.cack ? 1 : 0.75, wing: w.cack ? 1 : 0, hop: w.cack ? 0.5 : 0.12, puff: 0.25 })
    dress(true)
    if (!reduced) {
      const r = w.el.getBoundingClientRect()
      const o = ck.getBoundingClientRect()
      const [x, y] = beak()
      w.el.animate([{ transform: `translate(${x - (r.left - o.left + r.width / 2)}px,${y - (r.top - o.top + r.height / 2)}px) scale(0.15)`, opacity: 0.2 }, { transform: 'translate(0,-8px) scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(0.2,0.7,0.3,1)' })
    }
  }
  let taught = getNote('2337.chest', false)
  /** He fills up before a "cack". That is all the warning there is, and it is enough. */
  const inhale = async (some: boolean) => {
    talkTo({ puff: 1, beak: 0, call: 0, lean: -0.1, wing: 0, hop: 0 })
    meadow.inhale = 1
    cap(CAPS.chest)
    puffOf({ f: 240, to: 420, q: 0.8, dur: 1, vol: 0.03, attack: 0.6 })
    if (some) tell(TELL.chest)
    const slow = some && !taught
    if (slow) card('chest', 3600)
    await wait(some ? (slow ? 3000 : 1900) : 1100)
    if (slow) setNote('2337.chest', (taught = true))
    meadow.inhale = 0
    want.lean = 0.06
  }
  /** Says a line until it was understood. True when it was, false when something else took its place. */
  const speak = async (s: Say, key: string, o: { ask?: boolean; lo?: number; hi?: number; aside?: boolean } = {}): Promise<boolean> => {
    const me = o.aside ? turn : ++turn
    const before = air
    const a = build(s, !!o.ask, o.lo ?? 0.36, o.hi ?? 0.76)
    show(a)
    hushed()
    tell(`${TELL.says[L]}: ${plainOf(s.t[L])}`)
    const cut = () => me !== turn
    const pause = async () => { if (!o.aside && hold) await free() }
    const over = () => (a.ask ? a.words.filter((w) => w.s === 'taken').length >= 3 : a.heard >= a.need)
    cap(CAPS.talk)
    void voice(`2337.${key}`, { through: 'far', vol: 0.7 }).then((v) => { if (cut() || time.dead) v.stop(); else line = v })
    for (let round = 0; !cut() && !over(); round++) {
      for (const w of a.words) {
        if (w.s !== 'off' && w.s !== 'lost') continue
        if (w.cack && (round || w.s === 'lost')) continue
        await pause()
        if (cut() || over()) break
        if (w.cack) {
          const up = a.words.some((v) => v.s === 'on')
          await inhale(up)
          await pause()
          if (cut()) break
        }
        emit(w)
        if (w.cack) {
          // with the muffs open, whatever was hanging there comes loose
          const loose = gap > a.lo * 0.8 ? a.words.filter((v) => v !== w && v.s === 'on').slice(-3) : []
          for (const v of loose) { await wait(70); lose(v) }
          if (gap > a.hi) lose(w)
          if (loose.length) tell(TELL.burst)
          await wait(700)
        } else await wait(230 + w.t.length * 26)
        talkTo({ beak: 0.1, hop: 0 })
        await wait(70)
      }
      rest()
      if (cut() || over()) break
      await time.frames(() => cut() || over() || a.words.some((w) => (w.s === 'lost' || w.s === 'off') && !w.cack))
      if (cut() || over()) break
      await wait(900)
      // he repeats only when somebody can hear it: until then the letters lie in the grass
      await time.frames(() => cut() || over() || gap <= a.hi)
      await pause()
      talkTo({ hop: 0.2, puff: 0.5 })
      await wait(260)
    }
    if (!cut()) {
      hushed()
      rest()
      if (!a.ask) await wait(250)
      if (air === a) show(o.aside ? before : null)
    }
    if (time.dead) throw GONE
    return !cut()
  }

  // ------------------------------------------------ what the visitor does with the words
  let wrong = 0
  let cacks = 0
  const touch = (a: Air, w: Word) => {
    if (air !== a || w.s !== 'on' || hold) return
    // a blurred word cannot be written down: the keeper says which way to move the muffs
    if (!clear()) { if (gap < a.lo) card('open'); else if (gap > a.hi) card('shut'); return }
    if (w.cack) return time.also(imitate())
    const slot = form.querySelector<HTMLElement>('.is-now .ck-slot:not(.is-full)')
    if (!slot) return
    sfx('caneta', { vol: 0.25 })
    slot.innerHTML = hand(w.t.replace(/[!,.?]/g, ''))
    if (!w.rhyme) {
      // written, read again, crossed out
      wrong++
      slot.classList.add('is-no')
      w.el.classList.add('is-no')
      ctx.later(420, () => w.el.classList.remove('is-no'))
      ctx.later(900, () => { slot.classList.remove('is-no'); if (!slot.classList.contains('is-full')) slot.textContent = '' })
      talkTo({ tilt: 0.3 })
      ctx.later(700, () => (want.tilt = 0))
      if (wrong % 2 === 0) card('rhyme')
      return
    }
    slot.classList.add('is-full')
    slot.classList.remove('is-no')
    w.s = 'taken'
    w.el.classList.add('is-taken')
    w.el.classList.remove('is-in')
    w.el.disabled = true
    tell(`${TELL.got[L]}: ${w.t}`)
    help?.ok()
    if (cardNow === 'rhyme') uncard()
    if (!reduced) {
      const r = slot.getBoundingClientRect()
      const b = w.el.getBoundingClientRect()
      slot.animate([{ transform: `translate(${b.left - r.left}px,${b.top - r.top}px) scale(1.5)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.3,0,0.2,1)' })
    }
    goTo(a.words.find((v) => v.s === 'on')?.el ?? cupL)
  }
  const mine = async (t: Text, ms: number) => {
    mineP.textContent = t[L]
    mineP.hidden = false
    tell(t)
    await wait(ms)
    mineP.hidden = true
  }
  /** Once is a slip, and he is only let down. Twice is mockery. */
  const imitate = async () => {
    hold++
    help?.ok()
    talkTo({ beak: 0, call: 0, puff: 0, look: 1 })
    if (cacks++ % 2 === 0) {
      await mine(T.mine, 1100)
      talkTo({ tilt: 0.34, blink: 0 })
      tell(TELL.look)
      await wait(900)
      card('dont', 4200)
      await speak(SAY.pity, 'pity', { aside: true, lo: 0.3, hi: 0.86 })
      want.tilt = 0
      hold--
      return
    }
    await mine(T.mine2, 1300)
    uncard()
    // the words fall straight down, and then there is nothing at all
    const a = air!
    for (const w of a.words) lose(w, true)
    sayD.classList.add('is-mute')
    want.back = 1
    ck.dataset.away = ''
    tell(TELL.away)
    cap(CAPS.quiet)
    await wait(700)
    meadow.frozen = 1
    vent.set(0, 0.6)
    await wait(5000)
    vent.set(0.05, 2)
    card('sorry', 0)
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'ck-b ck-sorry'
    b.textContent = T.sorry[L]
    form.querySelector('.is-now')?.append(b)
    if (keys) b.focus({ preventScroll: true })
    await new Promise<void>((ok) => b.addEventListener('click', () => ok(), { once: true }))
    b.remove()
    uncard()
    await wait(700)
    meadow.frozen = 0
    want.back = 0
    delete ck.dataset.away
    tell(TELL.back)
    await wait(700)
    sayD.classList.remove('is-mute')
    await speak(SAY.sorry, 'sorry', { aside: true, lo: 0.3, hi: 0.8 })
    // what fell is said again
    hold--
    goTo(cupL)
  }

  // ------------------------------------------------ the jar
  let worms = getNote('2337.worms', 0)
  /** The worm on its way: from the jar to the beak, then down. */
  const fly = { on: false, x: 0, y: 0, len: 1 }
  let glad = 0
  let asking = false
  const feed = async (x: number, y: number) => {
    if (fly.on || want.back || place !== 'room' || ck.dataset.st !== 'room') return
    fly.on = true
    fly.len = 1
    hold++
    help?.ok()
    worms++
    setNote('2337.worms', worms)
    talkTo({ beak: 0.8, call: 0.6, look: 1, puff: 0, wing: 0, hop: 0 })
    let k = 0
    await time.frames((dt) => {
      k = Math.min(1, k + dt / (reduced ? 0.12 : 0.5))
      const [ex, ey] = beak()
      fly.x = mix(x, ex, k)
      fly.y = mix(y, ey, k) - Math.sin(k * Math.PI) * 60
      return k >= 1
    })
    k = 0
    await time.frames((dt) => {
      k = Math.min(1, k + dt / 0.7)
      ;[fly.x, fly.y] = beak()
      fly.len = 1 - k
      him.chew = Math.abs(Math.sin(k * 14))
      return k >= 1
    })
    fly.on = false
    him.chew = 0
    puffOf({ f: 300, to: 160, q: 2, dur: 0.16, vol: 0.06, attack: 0.03 })
    cap(CAPS.gulp)
    tell(TELL.eats)
    talkTo({ beak: 0, call: 0, hop: 0.9, wing: 1, look: 0 })
    meadow.blast(0.5)
    await wait(260)
    rest()
    await wait(260)
    // a happier bird is a louder bird, and the answers stay the same
    glad = Math.min(2, glad + 1)
    if (air?.ask) {
      air.hi = Math.max(air.lo + 0.2, air.hi - 0.04)
      dress(true)
    }
    hold--
    if (worms === 1 || worms === 4) card(worms === 1 ? 'gift' : 'jar', 5000)
    if (asking) time.also(speak(worms % 2 ? SAY.worm1 : SAY.worm2, worms % 2 ? 'worm1' : 'worm2').then(() => {}))
  }
  let carry: { id: number; x: number; y: number; far: boolean; el: HTMLElement | null } | null = null
  let carried = -1e4
  jarB.addEventListener('pointerdown', (e) => {
    if (e.button || carry) return
    carry = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false, el: null }
    jarB.setPointerCapture(e.pointerId)
  })
  jarB.addEventListener('pointermove', (e) => {
    if (!carry || carry.id !== e.pointerId) return
    if (!carry.far && Math.hypot(e.clientX - carry.x, e.clientY - carry.y) > 8) {
      carry.far = true
      carry.el = document.createElement('i')
      carry.el.className = 'ck-worm'
      carry.el.innerHTML = WORM
      ck.append(carry.el)
      sfx('copo', { vol: 0.14 })
      if (!want.back && !air?.ask) talkTo({ look: 1, call: 0.3 })
    }
    if (carry.el) {
      const o = ck.getBoundingClientRect()
      carry.el.style.transform = `translate(${e.clientX - o.left - 34}px,${e.clientY - o.top - 16}px)`
    }
  })
  const letGo = (e: PointerEvent) => {
    if (!carry || carry.id !== e.pointerId) return
    const c = carry
    carry = null
    c.el?.remove()
    if (!c.far) return
    carried = performance.now()
    const o = ck.getBoundingClientRect()
    const x = e.clientX - o.left
    const y = e.clientY - o.top
    if (e.type === 'pointerup' && Math.hypot(x - bx, y - (ground - 110 * u)) < 230 * u + 30) time.also(feed(x, y))
    else if (!air?.ask) rest()
  }
  jarB.addEventListener('pointerup', letGo)
  jarB.addEventListener('pointercancel', letGo)
  jarB.addEventListener('click', () => {
    if (performance.now() - carried < 260) return
    const r = jarB.getBoundingClientRect()
    const o = ck.getBoundingClientRect()
    time.also(feed(r.left - o.left + r.width / 2, r.top - o.top))
  })
  let pokes = 0
  himB.addEventListener('click', () => {
    if (hold || want.back) return
    help?.ok()
    if (!asking) {
      want.hop = 0.35
      ctx.later(180, () => (want.hop = 0))
      return
    }
    const k = (['poke1', 'poke2', 'poke3'] as const)[pokes++ % 3]
    time.also(speak(SAY[k], k))
  })

  // ------------------------------------------------ the form
  const formUp = (now: number, asked = false) => {
    form.innerHTML = `<ol>${set().map((a, i) => `<li class="${i < now ? 'is-done' : i === now ? 'is-now' : 'is-later'}"><b>${esc(a.q[L])}</b>${i < now ? `<p>${hand(a.got[L])}</p>` : i === now ? (asked ? `<div class="ck-slots">${'<span class="ck-slot"></span>'.repeat(3)}</div>` : `<button type="button" class="ck-b ck-ask">${esc(a.ask[L])}</button>`) : ''}</li>`).join('')}${now > 2 ? `<li class="is-now is-send"><button type="button" class="ck-b ck-ask">${esc(T.send[L])}</button></li>` : ''}</ol>`
    form.classList.toggle('is-full', now > 2)
  }
  const asked = async () => {
    asking = true
    const b = form.querySelector<HTMLButtonElement>('.ck-ask')!
    goTo(b)
    await new Promise<void>((ok) => {
      const go = () => {
        if (hold) return
        b.removeEventListener('click', go)
        ok()
      }
      b.addEventListener('click', go)
    })
    asking = false
    turn++
    show(null)
    hushed()
    rest()
    sfx('caneta', { vol: 0.2 })
  }

  // ------------------------------------------------ places
  const vent = loop('ventilacao', 0.06)
  const go = (s: string) => (ck.dataset.st = s)
  const slide = (to: number, ms: number) => {
    const from = wipe
    let k = 0
    return time.frames((dt) => {
      k = reduced ? 1 : Math.min(1, k + (dt * 1000) / ms)
      wipe = mix(from, to, k * k * (3 - 2 * k))
      cups()
      return k >= 1
    })
  }
  const finalUp = () => {
    const last = hasLast()
    finalD.hidden = !last
    noteD.hidden = last && tall
    ck.classList.toggle('has-final', last)
    if (!last) return
    finalD.innerHTML = `<h2>SCP-2337<small>${T.form[L]}</small></h2><dl>${SETS[(done - 1) % SETS.length].map((a) => `<dt>${esc(a.q[L])}</dt><dd>${hand(a.got[L])}</dd>`).join('')}</dl><p><small>${T.who[L]}</small>${hand(TITLES[title][L])}</p>`
  }
  const door = async () => {
    place = 'out'
    kept.stage = 'door'
    go('door')
    size()
    wipe = -1
    cups()
    finalUp()
    putB.querySelector('span')!.textContent = done > 0 ? T.again[L] : T.put[L]
    noteD.querySelector('.ck-half')!.toggleAttribute('hidden', !(q > 0))
    vent.set(0.06)
    goTo(putB)
    await new Promise<void>((ok) => putB.addEventListener('click', () => ok(), { once: true }))
    go('goes')
    sfx('tecido', { vol: 0.35 })
    vent.set(0.015, 0.8)
    gap = gapTo = 0
    await slide(1, 720)
    puffOf({ f: 200, to: 120, q: 0.6, dur: 0.3, vol: 0.05 })
  }
  const room = async () => {
    place = 'room'
    kept.stage = 'room'
    size()
    go('room')
    bits.clear()
    Object.assign(him, still(), { hop: -1.4 })
    rest()
    want.hop = -1.4
    formUp(q)
    form.querySelector<HTMLButtonElement>('.ck-ask')!.disabled = true
    tell(TELL.room)
    if (keys) cupL.focus({ preventScroll: true })
    await wait(reduced ? 60 : 240)
    await slide(0, 700)
    // out of the grass
    want.hop = 0
    puffOf({ f: 700, to: 500, q: 0.5, dur: 0.5, vol: 0.03, attack: 0.2 })
    await wait(900)
    await inhale(false)
    help = stuck(() => {
      const a = air
      if (a && gap < a.lo) card('open')
      else if (a && gap > a.hi) card('shut')
      else if (a?.ask) card('rhyme')
      else card('next')
    }, { after: 9, times: 12, when: () => (!hold || (!!air && !air.ask)) && place === 'room' && !holds.size && scrollY < innerHeight * 0.5 })
    ctx.later(1500, () => place === 'room' && gap < 0.3 && card('open', 7000))
    const hi = title >= 0 ? helloBack({ en: TITLES[title].en.replace(/ /g, '·'), 'pt-BR': TITLES[title]['pt-BR'].replace(/ /g, '·') }) : SAY.hello
    await speak(hi, title >= 0 ? `back${title}` : 'hello', { lo: 0.34, hi: 0.84 })
    if (cardNow === 'open' || cardNow === 'shut') uncard()
    formUp(q)
    for (; q < 3;) {
      if (q === 1 && worms === 0) time.also(speak(SAY.worm, 'worm').then(() => {}))
      await asked()
      const a = set()[q]
      formUp(q, true)
      wrong = 0
      cacks = 0
      goTo(cupL)
      if (q === 0 && done === 0) ctx.later(6500, () => air?.ask && card('rhyme', 6000))
      await wait(250)
      await speak(a.say, `${done % SETS.length ? 'news' : 'first'}${q}`, { ask: true, lo: BAND[q][0], hi: BAND[q][1] - glad * 0.02 })
      await wait(reduced ? 200 : 620)
      q++
      setNote(Q, q)
      formUp(q)
      sfx('caneta', { vol: 0.25 })
      tell(`${TELL.got[L]}: ${a.got[L]}`)
      talkTo({ hop: 0.4, wing: 0.6 })
      ctx.later(240, () => place === 'room' && rest())
    }
    await asked()
    help?.stop()
    form.querySelector<HTMLButtonElement>('.ck-ask')!.disabled = true
    await speak(SAY.rounds, 'rounds', { lo: 0.26, hi: 0.72 })
    card('out', 0)
    talkTo({ puff: 1, lean: -0.12, call: 0.2 })
    meadow.inhale = 1
    await wait(reduced ? 900 : 1500)
    await slide(1, 420)
    uncard()
    meadow.inhale = 0
  }

  // ------------------------------------------------ the four below
  const agit = [1, 1, 1, 1]
  const lit = [0, 0, 0, 0]
  let sing = 0
  let songs: { t: string; to: number; k: number; w: number; lead: boolean }[] = []
  let beat = 0
  let beatAt = 0
  let shutUp = false
  const MELODY = [392, 494, 587, 784, 587, 784, 494, 440]
  const tune = (dt: number) => {
    if (!sing) return
    beatAt -= dt
    if (beatAt > 0) return
    beatAt = 0.36
    const n = beat++ % 8
    const opened = kept.open.filter(Boolean).length
    toneOf({ f: MELODY[n], type: 'triangle', dur: 0.24, vol: 0.014 + opened * 0.004, attack: 0.05 })
    if (n % 4 === 0) {
      if (kept.open[0]) toneOf({ f: n ? 98 : 131, dur: 1.2, vol: 0.05, attack: 0.25, pan: -0.5 })
      if (kept.open[2]) toneOf({ f: n ? 294 : 262, dur: 1.2, vol: 0.018, attack: 0.3, pan: 0.25 })
      if (kept.open[1] && n) puffOf({ f: 180, q: 3, dur: 0.12, vol: 0.05, pan: -0.2 })
    }
    if (n % 4 === 2 && kept.open.some((o) => !o)) {
      sfx('metal', { vol: 0.05 * (4 - opened), rate: 0.6, pan: 0.4 })
    }
    if (reduced) return
    const words = L === 'en' ? YODEL : YODEL_PT
    const to = kept.open.map((o, i) => (o ? i : -1)).filter((i) => i >= 0)
    if (to.length) for (const i of tall ? [to[beat % to.length]] : to) songs.push({ t: words[n], to: i, k: 0, w: n, lead: tall || i === to[0] })
    else songs.push({ t: words[n], to: -1, k: 0, w: Math.random() * 6, lead: true })
  }
  const cells = async () => {
    place = 'cells'
    kept.stage = 'cells'
    go('cells')
    size()
    kept.open.forEach((o, i) => { agit[i] = o ? 0 : 1; lit[i] = o ? 1 : 0 })
    kept.open.forEach((o, i) => cellsD.querySelectorAll('button')[i].setAttribute('aria-pressed', String(o)))
    sing = 1
    shutUp = false
    songs = []
    tell(TELL.below)
    cap(CAPS.song)
    vent.set(0.05)
    await slide(-1, 700)
    goTo(cellsD.querySelector('button'))
    help = stuck(() => card('each'), { after: 8, times: 4, when: () => place === 'cells' && kept.open.some((o) => !o) && scrollY < innerHeight * 0.5 })
    await time.frames(() => kept.open.every(Boolean) && agit.every((a) => a < 0.04))
    help.stop()
    shutUp = true
    tell(TELL.all)
    cap(CAPS.hum)
    // all of them, together, for as long as it takes to notice
    await wait(5200)
    sing = 0
    let t = Math.floor(Math.random() * TITLES.length)
    if (t === title) t = (t + 1) % TITLES.length
    title = t
    setNote(TITLE, title)
    await wait(900)
    byeP.innerHTML = plainOf(bye(TITLES[title]).t[L]).split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')
    byeP.hidden = false
    ck.classList.add('is-bye')
    tell(`${TELL.says[L]}: ${byeP.textContent}`)
    if (!reduced) meadow.blast(0.4)
    puffOf({ f: 240, to: 140, q: 0.6, dur: 0.5, vol: 0.06 })
    sing = 0
    bow = 1
    void voice(`2337.bye${title}`, { through: 'far', vol: 0.7 }).then((v) => { if (time.dead) v.stop(); else line = v })
    done++
    q = 0
    setNote(DONE, done)
    setNote(Q, 0)
    record('scp-2337', done, 'talks')
    let on = false
    const skip = () => (on = true)
    ck.addEventListener('click', skip)
    const t0 = performance.now()
    await time.frames(() => on || performance.now() - t0 > 4200)
    ck.removeEventListener('click', skip)
    byeP.hidden = true
    ck.classList.remove('is-bye')
    bow = 0
    kept.open = [false, false, false, false]
  }
  let bow = 0
  cellsD.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b || shutUp || place !== 'cells') return
    const i = [...cellsD.children].indexOf(b)
    kept.open[i] = !kept.open[i]
    b.setAttribute('aria-pressed', String(kept.open[i]))
    sfx('alavanca', { vol: 0.28, rate: 1.2 })
    help?.ok()
    if (cardNow === 'each') uncard()
    if (kept.open[i]) tell(`${[T.c0, T.c1, T.c2, T.c3][i][L]} ${TELL.calm[L]}.`)
    e.stopPropagation()
  })

  // ------------------------------------------------ one loop for everything
  let raf = 0
  let then = performance.now()
  let clock = 0
  let shut = false
  let overFor = 0
  let doneFor = 0
  let push = 0
  let blinkAt = 2
  const frame = (now: number) => {
    if (shut) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    if (scrollY > H * 1.05 || document.hidden) return
    clock += dt
    if (place === 'room') {
      if (Math.abs(gap - gapTo) > 0.001) gap += (gapTo - gap) * (1 - Math.exp(-dt * 16))
      cups()
      dress()
      const a = air
      // done as the card says: the card goes down
      if ((cardNow === 'open' && gap >= (a?.lo ?? 0.3)) || (cardNow === 'shut' && gap <= (a?.hi ?? 1))) {
        doneFor += dt
        if (doneFor > 0.6) uncard()
      } else doneFor = 0
      if (a && !ck.dataset.away) {
        if (gap > a.hi) {
          overFor += dt
          if (overFor > 0.55) {
            const on = a.words.filter((w) => w.s === 'on' && now - w.at > 350)
            if (on.length) {
              lose(on[Math.floor(Math.random() * on.length)])
              if (a.lost === 3 || a.lost === 9) {
                card('shut')
                tell(TELL.burst)
              }
            }
            overFor = 0.55 - 0.4
          }
        } else overFor = 0
        if (clear() && a.words.every((w) => w.s === 'on' || w.s === 'taken' || (w.cack && w.s === 'lost'))) a.heard += dt
      }
      const e = reduced ? 1 : 1 - Math.exp(-dt * 11)
      for (const k in want) {
        const n = k as keyof Pose
        if (n === 'chew' || n === 'blink') continue
        him[n] += (want[n] - him[n]) * (n === 'back' ? (reduced ? 1 : 1 - Math.exp(-dt * 6)) : n === 'puff' ? (reduced ? 1 : 1 - Math.exp(-dt * 4)) : e)
      }
      blinkAt -= dt
      if (blinkAt < 0) blinkAt = 2 + Math.random() * 3
      him.blink = blinkAt < 0.12 && !reduced ? 1 : 0
      meadow.step(dt, clock)
      bits.step(dt, tall ? 12 : 60, W - (tall ? 12 : 60))
      shock = Math.max(0, shock - dt * 1.5)
      const m = reduced ? 0 : shock * 5
      inner.style.transform = m > 0.2 ? `translate(${(Math.sin(clock * 17) * m).toFixed(1)}px,${(Math.cos(clock * 14) * m * 0.6).toFixed(1)}px)` : ''
    } else {
      for (let i = 0; i < 4; i++) {
        lit[i] += ((kept.open[i] ? 1 : 0) - lit[i]) * (reduced ? 1 : 1 - Math.exp(-dt * 8))
        agit[i] = clamp(agit[i] + (kept.open[i] ? -dt / 2 : dt / 1.2))
      }
      if (place === 'cells') tune(dt)
      push += ((sing ? 0.75 + 0.25 * Math.sin(clock * 5) : 0) - push) * (1 - Math.exp(-dt * 6))
      for (const s of songs) s.k += dt / (s.to < 0 ? 1.4 : 1.7)
      songs = songs.filter((s) => s.k < 1)
      if (inner.style.transform) inner.style.transform = ''
    }
    draw()
  }
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    if (place === 'room') {
      g.drawImage(wall, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      meadow.draw(g, false)
      g.fillStyle = 'rgb(70 40 15 / 0.28)'
      g.beginPath()
      g.ellipse(bx, ground + 4 * u, 84 * u, 11 * u, 0, 0, 7)
      g.fill()
      if (him.hop < -0.02) {
        g.save()
        g.beginPath()
        g.rect(0, 0, W, ground + 12)
        g.clip()
      }
      crake(g, bx, ground, u, him)
      if (him.hop < -0.02) g.restore()
      if (fly.on) worm(g, fly.x, fly.y, (tall ? 0.8 : 1.1) * Math.max(0.6, u), clock, fly.len)
      bits.draw(g)
      meadow.draw(g, true)
      return
    }
    g.drawImage(outside, 0, 0)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    porthole(g, leaf, clock, { beak: sing ? 0.5 + 0.5 * Math.sin(clock * 8.7) : bow ? 0.7 : 0, push: reduced ? (sing ? 0.8 : 0) : push, calm: reduced })
    if (place !== 'cells') return
    screens.forEach((s, i) => screen(g, s, i, agit[i], lit[i], reduced ? (agit[i] > 0.5 ? 0.35 : 0) : clock, sing * (reduced ? 0.4 : 1)))
    // the song on its way to whoever is listening
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    for (const s of songs) {
      if (!s.lead && s.k < 0.24) continue
      const [x0, y0] = [leaf.px + leaf.pr * 0.3, leaf.py - leaf.pr * 0.5]
      const o = s.to >= 0 ? screens[s.to] : null
      const x1 = o ? o.x + o.w / 2 : leaf.px + Math.sin(s.w) * leaf.pr * 1.7
      const y1 = o ? o.y + o.h + o.w * 0.1 : leaf.y - 6
      const k = s.k
      const x = mix(mix(x0, (x0 + x1) / 2, k), mix((x0 + x1) / 2, x1, k), k) + Math.sin(k * 7 + s.w) * 9
      const y = mix(y0, y1, k) - Math.sin(k * Math.PI) * 22
      g.globalAlpha = Math.min(1, k * 6, (1 - k) * 4)
      g.font = `900 ${mix(tall ? 17 : 24, tall ? 24 : 36, Math.sin(k * Math.PI))}px Archivo, sans-serif`
      g.lineWidth = 5
      g.lineJoin = 'round'
      g.strokeStyle = '#2b1a12'
      g.strokeText(s.t, x, y)
      g.fillStyle = '#ffe9bd'
      g.fillText(s.t, x, y)
    }
    g.globalAlpha = 1
  }

  // ------------------------------------------------ begin
  const refit = () => size()
  addEventListener('resize', refit)
  const start = async () => {
    // a change of language goes on from the same place
    let from: Stage = kept.in ? kept.stage : 'door'
    kept.in = true
    if (from === 'room' && q >= 3 && done === 0 && !SETS[0]) from = 'door'
    for (;;) {
      if (from === 'door') await door()
      else wipe = 1
      if (from !== 'cells') await room()
      await cells()
      from = 'door'
      ctx.later(200, () => focusEnd(finalD.querySelector('h2') as HTMLElement))
    }
  }
  if (!kept.in || kept.stage === 'door') {
    size()
    finalUp()
  } else {
    place = kept.stage === 'room' ? 'room' : 'cells'
    size()
  }
  raf = requestAnimationFrame(frame)
  void document.fonts?.ready.then(() => !shut && lay())
  time.also(start())
  ctx.onEnd(() => {
    shut = true
    time.stop()
    turn++
    line?.stop()
    help?.stop()
    cancelAnimationFrame(raf)
    removeEventListener('resize', refit)
    vent.stop(0.3)
    rings.forEach((f) => f())
  })
}

export const view = () => {
  setHere(...HERE)
  const kept: Kept = { stage: 'door', in: false, open: [false, false, false, false], gap: 0 }
  return scpPage({
    id: '2337',
    body: (L) => `<section class="ck" data-st="door" aria-labelledby="ck-h">
      <div class="ck-in"><canvas class="ck-cv" aria-hidden="true"></canvas><button type="button" class="ck-him" aria-label="${T.him[L]}"></button><div class="ck-say"></div></div>
      <h1 class="ck-h" id="ck-h">SCP-2337<small>${T.h1[L]}</small></h1>
      <button type="button" class="ck-put">${MUFFS}<span class="ck-b">${T.put[L]}</span></button>
      <div class="ck-note"><p>${T.note1[L]}</p><p>${T.note2[L]}</p><p class="ck-half" hidden>${T.half[L]}</p><small>${T.by[L]}</small></div>
      <div class="ck-final" hidden></div>
      <div class="ck-cup is-l" role="slider" tabindex="0" aria-label="${T.slider[L]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="${T.vShut[L]}"></div>
      <div class="ck-cup is-r" aria-hidden="true"></div>
      <div class="ck-keep" hidden>${KEEPER}<p></p></div>
      <p class="ck-mine" hidden></p>
      <div class="ck-form" role="group" aria-label="${T.form[L]}"></div>
      <button type="button" class="ck-jar" aria-label="${T.jar[L]}">${JAR}</button>
      <div class="ck-cells">${[T.c0, T.c1, T.c2, T.c3].map((c) => `<button type="button" aria-pressed="false" aria-label="${c[L]}: ${T.speaker[L]}"><span>${c[L]}</span></button>`).join('')}</div>
      <p class="ck-bye" aria-hidden="true" hidden></p>
      <p class="ck-sr sr-only" role="status"></p>
    </section>`,
    mount: (ctx) => mount(ctx, kept),
    file: FILE,
    ours: OURS,
  })
}
