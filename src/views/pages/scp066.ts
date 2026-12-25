// SCP-066: a ball of yarn that used to give presents. The visitor plays six notes and is given something; then the same
// hand is given a pair of scissors. Everything here is a reconstruction of April 2008, and what happens in it is up to
// the hand: the drawer, the word no, or the word yes.
import './scp066.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import * as A from './scp066-art'
import { ease, lim, mix, rnd, STRANDS, type G, type Pt } from './scp066-art'
import * as Q from './scp066-sound'
import { CAP, HERE, SAY, SONG, T, WHO, x } from './scp066-lines'
import { darkRoom, lidOf, type After } from './scp066-after'

type Kind = 'cake' | 'cat' | 'song' | 'kite' | 'hat' | 'rain'
type St = 'play' | 'gift' | 'ask' | 'yes' | 'wild' | 'shut' | 'end' | 'dark'
interface Row { t: number[]; gift?: Kind; sour?: boolean }
interface Spring { v: number; s: number; t: number; k: number; c: number }
interface Str { x: Spring; y: Spring; amp: number; ph: number; held: number; taut: number }
const BIRTHDAY = [4, 4, 5, 4, 0, 6]
const MINUTES = 17 * 60_000

/** The shape of the first six notes chooses the present. Only the cupcake is tied to its notes in the file. */
export function choose(t: number[]): Kind {
  const s = t.slice(0, 6)
  if (s.every((n, i) => n === BIRTHDAY[i])) return 'cake'
  const d = s.slice(1).map((n, i) => n - s[i])
  if (d.every((q) => Math.abs(q) === 1)) return 'song'
  if (d.reduce((a, q) => a + Math.abs(q), 0) / 5 >= 2.6) return 'cat'
  const way = s[5] - s[0]
  return way > 0 ? 'kite' : way < 0 ? 'rain' : 'hat'
}
/** It knows the song: after sol sol lá sol, the dó comes from above. */
const octOf = (t: number[], n: number) => (n === 0 && t.length === 4 && t.every((q, i) => q === BIRTHDAY[i]) ? 1 : 0)

const GIFTS: Record<Kind, string> = {
  cake: '<path d="M-9 0H9L7 11H-7z" fill="#d6c4a0"/><path d="M-11 1Q-12 -8 0 -9Q12 -8 11 1z" fill="#4a2415"/><path d="M0 -9V-16" stroke="#4f8aa2" stroke-width="2.4"/><path d="M0 -17q-4 -4 0 -9q4 5 0 9z" fill="#e08a1e"/>',
  cat: '<path d="M-11 9V-9L-5 -4H5L11 -9V9Q0 15 -11 9z" fill="#e0934a"/><path d="M1 -4H5L11 -9V4Q3 4 1 -4z" fill="#3c3238"/><path d="M-6 3h2M4 3h2" stroke="#2a1a10" stroke-width="2.6" stroke-linecap="round"/>',
  song: '<ellipse cx="0" cy="6" rx="8" ry="7" fill="#c8562c"/><ellipse cx="0" cy="-3" rx="6" ry="5" fill="#c8562c"/><circle cx="0" cy="2" r="2.6" fill="#4a2415"/><path d="M0 -6V-20" stroke="#4a2415" stroke-width="3.4"/>',
  kite: '<path d="M0 -15L9 -2L0 11L-9 -2z" fill="#d9543a"/><path d="M0 11q6 4 0 8" stroke="#6b3a22" stroke-width="1.8" fill="none"/>',
  hat: '<path d="M-10 6Q-10 -10 0 -10T10 6z" fill="#1f8f8c"/><path d="M-12 7H12" stroke="#cdb27c" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-12" r="4" fill="#d9543a"/>',
  rain: '<path d="M0 -14Q10 0 0 8Q-10 0 0 -14z" fill="#3f70bd"/><path d="M10 2q4 6 0 9q-4 -3 0 -9z" fill="#7ba2df"/>',
}
/** One line of the music paper. Head, letter and wave all have the strand's own colour and thickness. */
function staff(r: Row, L: 'en' | 'pt-BR', lit = -1): string {
  let o = ''
  for (let i = 0; i < 5; i++) o += `<path d="M4 ${22 + i * 8}H362"/>`
  o = `<g stroke="#8d7f98" stroke-width="1.1">${o}<path d="M4 22V54M362 22V54"/></g><path d="M20 62q-7 2 -7 -4q0 -5 6 -4M20 62q4 -2 3 -8L18 20q-1 -9 4 -13q5 5 1 13q-3 6 -8 10q-7 7 -4 14q4 7 11 5q7 -3 5 -10q-3 -5 -8 -3q-5 3 -2 8" fill="none" stroke="#33204a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`
  r.t.forEach((n, i) => {
    const s = STRANDS[n]
    const at = 58 + i * 35
    const up = !r.sour && octOf(r.t.slice(0, i), n) ? 7 : 0
    const y = Math.min(63, 62 - (n + up) * 4 + (r.sour ? (rnd(i * 5 + n) - 0.5) * 13 : 0))
    const waves = 1 + n * 0.55
    let w = ''
    for (let k = 0; k <= 26; k++) w += `${k ? 'L' : 'M'}${(at - 13 + k).toFixed(1)} ${(91 + Math.sin((k / 26) * waves * Math.PI * 2) * 4.2 * (r.sour ? 0.5 + rnd(k + i) : 1)).toFixed(1)}`
    o += `<g${lit === i ? ' class="is-lit"' : ''}${r.sour ? ` transform="rotate(${((rnd(i + n) - 0.5) * 26).toFixed(1)} ${at} ${y})"` : ''}>${n + up === 0 ? `<path d="M${at - 11} 62h22" stroke="#8d7f98" stroke-width="1.3"/>` : ''}<path d="M${at + 5.5} ${y - 1}V${y - 25}" stroke="${s.ink}" stroke-width="1.9"/><ellipse cx="${at}" cy="${y}" rx="6.6" ry="4.9" transform="rotate(-20 ${at} ${y})" fill="${s.c}" stroke="${s.d}" stroke-width="1"/></g><text x="${at}" y="80" fill="${s.ink}">${s.name[L]}</text><path d="${w}" fill="none" stroke="${s.c}" stroke-width="${(3.4 - n * 0.32).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`
  })
  if (r.gift) o += `<g transform="translate(${r.t.length > 7 ? 346 : 344} ${r.t.length > 7 ? 11 : 46}) scale(${r.t.length > 7 ? 0.72 : 1})">${GIFTS[r.gift]}</g>`
  return `<svg viewBox="0 0 366 100" aria-hidden="true">${o}</svg>`
}

/** A change of language builds the page again: this is where the visitor was. */
let keep: { at: number; rows: Row[]; gifts: number; tray: boolean; slip: boolean; st: St; how: '' | 'keep' | 'no' | 'yes'; song: boolean; gift: Kind | null } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.yk')
  const cLow = $<HTMLCanvasElement>('.yk-low'), cTop = $<HTMLCanvasElement>('.yk-top')
  const gLow = cLow.getContext('2d')!, gTop = cTop.getContext('2d')!
  const btns = [...main.querySelectorAll<HTMLButtonElement>('.yk-s')]
  const sheetEl = $('.yk-sheet'), rowsEl = $('.yk-rows'), slipEl = $('.yk-slip'), sayEl = $('.yk-say'), sr = $('.yk-sr'), orderEl = $('.yk-order'), ansEl = $('.yk-ans')
  const giftB = $<HTMLButtonElement>('.yk-gift'), ballB = $<HTMLButtonElement>('.yk-ball'), clockB = $<HTMLButtonElement>('.yk-clock'), sciB = $<HTMLButtonElement>('.yk-sci'), drawB = $<HTMLButtonElement>('.yk-drawer'), lidB = $<HTMLButtonElement>('.yk-lid')
  const endEl = $('.yk-end')
  const old = keep && Date.now() - keep.at < 1500 ? keep : null
  const after = () => getNote('066.after', null) as After | null

  // ------------------------------------------------ where things are, in pixels
  let W = 1, H = 1, dpr = 1, tall = false
  const box: A.Box = { x: 0, w: 1, y0: 0, y1: 0, y2: 0, lid: 1 }
  let R = 60
  /** where the strands end, and where a present stands */
  let tipY = 0, gap = 50
  let trayR = { x: 0, y: 0, w: 1, h: 1 }
  let sciL = 120
  let clk: [number, number, number] = [0, 0, 40]
  let dr = { x: 0, y: 0, w: 1, h: 1 }
  let place: Pt = [0, 0]
  let wood = A.sheet(1, 1)
  let ballC = A.sheet(1, 1)
  let stale = true
  const S = (v: number, k = 120, c = 16): Spring => ({ v, s: 0, t: v, k, c })
  const step = (q: Spring, dt: number) => {
    if (reduced) return void ((q.v = q.t), (q.s = 0))
    q.s += ((q.t - q.v) * q.k - q.s * q.c) * dt
    q.v += q.s * dt
  }
  const strs: Str[] = STRANDS.map(() => ({ x: S(0, 170, 15), y: S(0, 170, 15), amp: 0, ph: 0, held: -1, taut: 0 }))
  let lines = 3
  const measure = () => {
    const w0 = W, h0 = H
    W = stage.clientWidth
    H = stage.clientHeight
    if (W === w0 && H === h0) return
    tall = W < 860 || W / H < 1.05
    dpr = Math.min(1.75, devicePixelRatio || 1)
    const css: Record<string, number> = {}
    if (tall) {
      const k = lim((H - 600) / 300)
      const wide = Math.min(W, 620)
      const sh = Math.min(wide > 480 ? 124 : 104, (wide - 28) * 0.274)
      css.sayY = 98
      css.sayH = 66
      css.shY = 98 + 66 + 4 + k * 10
      css.shW = Math.min(wide - 28, sh / 0.274)
      css.shX = (W - css.shW) / 2
      box.w = Math.min(wide * 0.6, H * 0.36)
      box.x = W / 2
      R = box.w * 0.262
      const top = css.shY + sh + 8
      box.lid = R * 0.72
      box.y0 = top + box.lid + 4
      box.y1 = box.y0 + R * 1.02
      box.y2 = box.y1 + R * 0.62
      const foot = 104
      tipY = Math.min(H - foot - 58, box.y2 + 62 + (H - foot - box.y2) * 0.36)
      gap = Math.min(66, (wide - 20) / 7)
      trayR = { x: W / 2 - wide / 2 + 10, y: H - foot + 4, w: wide - 20, h: foot - 16 }
      sciL = Math.min(150, wide * 0.36)
      clk = [W / 2 + wide / 2 - 50, H - 60, 30]
      dr = { x: W / 2 - wide / 2 + 8, y: H - foot + 8, w: wide - 16, h: foot - 8 }
    } else {
      box.w = Math.min(W * 0.3, H * 0.5)
      box.x = W * 0.535
      R = box.w * 0.292
      box.lid = R * 0.98
      const mid = H * 0.43
      box.y1 = mid
      box.y0 = mid - R * 1.16
      box.y2 = mid + R * 0.66
      if (box.y0 - box.lid < 74) {
        const d = 74 - (box.y0 - box.lid)
        for (const q of ['y0', 'y1', 'y2'] as const) box[q] += d
      }
      tipY = Math.min(H - 118, box.y2 + (H - box.y2) * 0.56)
      gap = Math.min(92, box.w * 0.21)
      const lx = Math.max(34, W * 0.035)
      const lw = Math.min(400, box.x - box.w / 2 - lx - 46)
      css.shX = lx
      css.shW = lw
      css.sayY = Math.max(H * 0.235, 170)
      css.sayH = 120
      css.shY = Math.max(H * 0.41, 300)
      // a low window has room for two lines of music, not three
      lines = H < 690 ? 2 : 3
      css.shH = lw * (lines === 3 ? 0.9 : 0.63)
      trayR = { x: Math.max(box.x + box.w / 2 + 40, W * 0.765), y: H * 0.29, w: Math.min(300, W * 0.205), h: Math.min(410, H * 0.47) }
      sciL = Math.min(210, trayR.h * 0.5)
      clk = [trayR.x + trayR.w * 0.62, H * 0.175, Math.min(50, H * 0.055)]
      // clear of the thinnest strand, so that nobody puts the scissors away by reaching for it
      const dx = Math.max(W * 0.665, box.x + gap * 3 + 36)
      dr = { x: dx, y: H - 142, w: W * 0.975 - dx, h: 142 }
    }
    for (const [c] of [[cLow], [cTop]] as const) {
      c.width = Math.round(W * dpr)
      c.height = Math.round(H * dpr)
      c.style.width = `${W}px`
      c.style.height = `${H}px`
    }
    wood = A.sheet(W * dpr, H * dpr)
    const g = wood.getContext('2d')!
    g.scale(dpr, dpr)
    A.table(g, W, H, tall)
    ballC = A.sheet(R * 2.8 * dpr, R * 2.8 * dpr)
    stale = true
    Object.assign(css, { trX: trayR.x, trY: trayR.y, trW: trayR.w, trH: trayR.h, anY: tall ? box.y2 + 14 : box.y2 + 34, anX: box.x, up: tall ? Math.max(0, box.y0 - box.lid - 106) : 0, enY: tall ? box.y2 + 12 - Math.max(0, box.y0 - box.lid - 106) : 0, boX: box.x - box.w / 2, bo2: box.y2 })
    for (const [k, v] of Object.entries(css)) stage.style.setProperty(`--${k}`, `${v.toFixed(1)}px`)
    if (w0 <= 1 || !ballOut) (bx.v = bx.t = box.x), (by.v = by.t = homeY())
    strs.forEach((s, i) => {
      const [a, b] = rest(i)
      if (s.held < 0) (s.x.v = s.x.t = a), (s.y.v = s.y.t = b)
    })
    if (sci.in) (sci.x.t = sci.x.v = sciHome()[0]), (sci.y.t = sci.y.v = sciHome()[1])
    low = true
  }
  const homeY = () => box.y1 - R * 0.5

  // ------------------------------------------------ time
  let run = 0
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  let clock = 0
  let low = true

  // ------------------------------------------------ the state of things
  let st: St = 'play'
  const past = after()
  let rows: Row[] = old?.rows ?? [{ t: [] }]
  let gifts = old?.gifts ?? 0
  let trayIn = old?.tray ?? false
  let sang = old?.song ?? false
  let how: '' | 'keep' | 'no' | 'yes' = old?.how ?? ''
  let thinking = 0
  /** strands drawn in: 0 loose on the table, 1 all inside */
  const tuck = S(0, 60, 14)
  let shy = false
  const curl = S(0, 90, 11)
  const cold = S(0, 2.2, 3)
  let eyes = 0
  let eyesGo = false
  let shut = 0
  let shutTo = -1
  let ballOn = 1
  let ballOut = false
  let sway = 1
  const bx = S(0, 60, 14), by = S(0, 60, 14)
  let rot = A.still()
  let hop = 0
  const lean = { x: S(0, 80, 10), y: S(0, 80, 10) }
  const trayK = S(0, 40, 12), drawK = S(0, 60, 14)
  let ptr: Pt = [-1, -1]
  let mouse = false
  let hatOn: '' | 'hand' | 'box' = ''
  let talk = 0
  let speaking = false

  const tell = (t: string) => (sr.textContent = t)
  const go = (s: St) => {
    st = s
    root.dataset.st = s
    controls()
  }
  const free = () => st === 'play' && !thinking && !shy
  const controls = () => {
    const open = (st === 'play' && !shy && !thinking && !ballOut && !rolling) || st === 'wild'
    btns.forEach((b) => (b.disabled = !open))
    stage.classList.toggle('is-tucked', !open)
    ballB.hidden = !(shy && st === 'play')
    sciB.hidden = !(trayIn && sci.on && (st === 'play' || st === 'ask') && !thinking)
    drawB.hidden = !(trayIn && drawK.t === 1 && (st === 'play' || st === 'ask'))
    ansEl.hidden = st !== 'ask'
    lidB.hidden = !(st === 'wild' && lidReady)
    clockB.hidden = !(gift?.k === 'cat' && !gift.end)
    giftB.hidden = !gift || !!gift.end || !gift.ready
    orderEl.classList.toggle('is-in', trayIn && trayK.t === 1 && !(gift && tall) && !['yes', 'wild', 'shut'].includes(st) && !(tall && drawK.t === 1))
    slipEl.hidden = !slip || st === 'end' || st === 'wild' || (tall && (trayIn || st === 'gift'))
  }
  let slip = old?.slip ?? false
  let lidReady = false
  let keys = false
  const focusOn = (el: HTMLElement) => keys && later(60, () => !el.hidden && el.focus({ preventScroll: true }))

  // ------------------------------------------------ the music paper
  const paper = (lit = -1) => {
    const shown = tall ? rows.slice(-1) : rows.slice(-lines)
    // printed paper: the lines that are still empty are there too
    const blank: Row[] = tall ? [] : Array.from({ length: Math.max(0, lines - shown.length) }, () => ({ t: [] }))
    rowsEl.innerHTML = [...shown.map((r, i) => staff(r, L, i === shown.length - 1 ? lit : -1)), ...blank.map((r) => staff(r, L))].join('')
    sheetEl.setAttribute('aria-label', `${T.sheet[L]}. ${shown.map((r) => r.t.map((n) => STRANDS[n].name[L]).join(' ')).filter(Boolean).join('. ')}`)
  }
  const cur = () => rows[rows.length - 1]

  // ------------------------------------------------ pulling a strand
  const rest = (i: number): Pt => {
    const u = i - 3
    const base: Pt = [box.x + u * gap, tipY + Math.sin(i * 2.4) * (tall ? 7 : 18)]
    return base
  }
  const twang = (i: number, k = 1) => {
    strs[i].amp = Math.max(strs[i].amp, (reduced ? 0 : 1) * k)
  }
  const sounds: (Q.Held | null)[] = STRANDS.map(() => null)
  let sour: Row | null = null
  const wrongNote = (i: number) => {
    let n = (i + 1 + Math.floor(Math.random() * 5)) % 7
    if (n === i) n = (n + 1) % 7
    crook(n)
    tell(T.wrong[L])
  }
  const crook = (n: number) => {
    Q.ping(n, { oct: -1, sour: (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.4), vol: 0.34 })
    twang(n, 1.3)
    if (sour) {
      if (sour.t.length >= 8) sour.t.shift()
      sour.t.push(n)
      paper()
    }
  }
  const play = (i: number): Q.Held | null => {
    Q.wake()
    idle = 0
    if (st === 'wild') return wrongNote(i), null
    if (!free() || cur().t.length >= 8) return null
    const r = cur()
    const h = Q.pluck(i, { oct: octOf(r.t, i) })
    r.t.push(i)
    paper(r.t.length - 1)
    twang(i, 0.8)
    lean.x.s += (i - 3) * 5
    lean.y.s += 26
    tell(STRANDS[i].name[L])
    help.ok()
    think()
    return h
  }
  let thinkT = 0
  /** Six notes, and nobody pulling: now it is its turn. */
  const think = () => {
    clearTimeout(thinkT)
    const n = cur().t.length
    if (n < 6) return
    if (n === 6 && !told.six) (told.six = true), void say('six')
    thinkT = later(n >= 8 ? 500 : 1050, () => {
      if (strs.some((s) => s.held >= 0)) return think()
      if (st === 'play' && !thinking) void decide()
    })
  }
  const told = { six: gifts > 0, busy: false }
  const decide = async () => {
    const r = run
    thinking = 1
    const k = choose(cur().t)
    cur().gift = k
    setNote('066.tune', cur().t.slice(0, 8))
    controls()
    tell(T.thinks[L])
    curl.t = 1
    tuck.t = 1
    Q.air(500, 260, 0.7, 0.16, 0, 0.2)
    await wait(1100)
    if (r !== run) return
    curl.t = 0
    thinking = 0
    paper()
    give(k)
  }

  // ------------------------------------------------ the presents
  interface Gift { k: Kind; t: number; ready: boolean; end: number; bites: number; flame: number; smoke: number; lean: number; line: number; lineT: number; x: number; y: number; left: number; vx: number; vy: number }
  let gift: Gift | null = null
  const cat = { x: 0, y: 0, fx: 0, fy: 0, hop: -1, tx: 0, ty: 0, happy: 0, sleep: false, bored: 0, far: 0, blink: 0, hx: 0, hy: 0, paw: 0, out: false }
  const giftAt = (): Pt => [box.x, tall ? (trayIn ? Math.min(H - 112, tipY + 48) : Math.min(H - 44, tipY + 104)) : Math.min(H - 60, tipY + 84)]
  const giftS = () => (giftAt()[1] - box.y2) / (tall ? 226 : 236)
  const LABEL: Record<Kind, Text> = { cake: T.blow, cat: T.pet, song: T.pull, kite: T.fly, hat: T.wear, rain: T.dry }
  const give = (k: Kind, left = MINUTES) => {
    const [x0, y0] = giftAt()
    gift = { k, t: 0, ready: false, end: 0, bites: 0, flame: 0, smoke: 0, lean: 0, line: -1, lineT: 0, x: x0, y: y0, left, vx: 0, vy: 0 }
    go('gift')
    tuck.t = 1
    giftB.setAttribute('aria-label', LABEL[k][L])
    const r = run
    const ready = (ms: number, f?: () => void) => later(ms, () => {
      if (r !== run || !gift || gift.k !== k) return
      gift.ready = true
      f?.()
      controls()
      focusOn(giftB)
    })
    if (k === 'cake') {
      tell(T.cakeIn[L])
      Q.strum([[0, 0], [2, 0], [4, 0], [0, 1]], 0.22, 0.07)
      ready(900)
      later(600, () => r === run && void say('cake'))
    } else if (k === 'cat') {
      if (left === MINUTES) setNote('066.cat', Date.now())
      tell(T.catIn[L])
      ballOn = 0
      Object.assign(cat, { x: box.x, y: box.y1 + R * 0.34, hop: -1, happy: 0, sleep: false, bored: 0, far: 0, out: false })
      Q.tone(700, 1050, 0.2, 0.12, 'triangle', 0.2, 0.05)
      Q.tone(1050, 720, 0.24, 0.1, 'triangle', 0.42, 0.04)
      ready(700)
      later(900, () => r === run && void say('cat'))
      later(1500, () => r === run && gift?.k === 'cat' && leap(...giftAt()))
    } else if (k === 'song') {
      sang = true
      tell(T.songIn[L])
      cap(CAP.guitar)
      void say('song')
      ready(300, () => verse())
    } else if (k === 'kite') {
      tell(T.kiteIn[L])
      gift.x = box.x
      gift.y = homeY()
      Q.air(700, 1600, 0.5, 0.12, 0, 0.2)
      ready(700)
      void say('kite')
    } else if (k === 'hat') {
      tell(T.hatIn[L])
      gift.x = box.x
      ready(900)
      later(400, () => r === run && void say('hat'))
    } else {
      tell(`${T.rainIn[L]} ${T.rainText[L]}`)
      sfx('papel', { vol: 0.25 })
      for (let i = 0; i < 7; i++) Q.tone(1300 + rnd(i) * 500, 700, 0.06, 0.05, 'sine', 0.5 + i * 0.33 + rnd(i + 5) * 0.2, 0.004)
      ready(800)
      void say('rain')
    }
  }
  const CHORDS: [number, number][][] = [[[0, 0], [2, 0], [4, 0], [0, 1]], [[3, -1], [0, 0], [3, 0], [5, 0]], [[4, -1], [6, -1], [1, 0], [4, 0]], [[0, 0], [2, 0], [4, 0], [0, 1]]]
  const AIR: number[][] = [[4, 4, 2, 2, 4, 5, 4], [5, 5, 3, 3, 5, 4, 3], [6, 6, 4, 4, 6, 5, 4], [4, 2, 1, 2, 1, 0]]
  const verse = () => {
    const q = gift
    if (!q || q.k !== 'song' || q.end) return
    if (q.line >= 3) return void giveEnd()
    q.line++
    q.lineT = 0
    tell(SONG[q.line][L])
    Q.strum(CHORDS[q.line], 0.24, 0.045)
    later(900, () => gift === q && !q.end && Q.strum(CHORDS[q.line], 0.16, 0.03))
    const mine = q.line
    AIR[mine].forEach((n, i) => later(300 + i * 330, () => gift === q && q.line === mine && !q.end && (Q.ping(n, { vol: 0.3 }), twang(n, 0.5))))
    if (mine === 2) lean.y.s += 60
  }
  const giveEnd = async (quiet = false) => {
    const q = gift
    if (!q || q.end) return
    const r = run
    q.end = 0.001
    controls()
    const k = q.k
    if (k === 'cat') {
      setNote('066.cat', 0)
      purrOff()
      cat.sleep = false
      Q.air(300, 900, 0.8, 0.16, 0, 0.3)
      void say('catend')
    }
    if (k === 'song') void say('songend')
    await wait(reduced ? 300 : k === 'cat' ? 1100 : k === 'kite' ? 900 : 650)
    if (r !== run) return
    gift = null
    ballOn = 1
    tuck.t = 0
    gifts++
    rows = [...rows, { t: [] }]
    if (rows.length > 6) rows = rows.slice(-6)
    go('play')
    paper()
    if (!quiet) tell(T.awake[L])
    Q.ping(4, { vol: 0.16 })
    focusOn(btns[3])
    await wait(900)
    if (r !== run) return
    if (gifts === 1 && k !== 'cake') await showSlip()
    if (gifts >= 2 && !trayIn) await bring()
  }
  const showSlip = async () => {
    if (slip) return
    slip = true
    slipEl.classList.add('is-new')
    sfx('papel', { vol: 0.25 })
    controls()
    await say('slip')
  }
  const act = () => {
    const q = gift
    if (!q || !q.ready || q.end) return
    Q.wake()
    help.ok()
    if (q.k === 'cake') {
      if (q.flame > 0.5) {
        q.lean = 1
        q.ready = false
        Q.air(1400, 700, 0.45, 0.24, 0, 0.08, 0.6)
        later(reduced ? 60 : 420, () => {
          q.flame = 0
          q.smoke = 1
          q.ready = true
          giftB.setAttribute('aria-label', T.eat[L])
          tell(T.eat[L])
        })
      } else {
        q.bites++
        q.smoke = 0
        Q.air(500, 240, 0.14, 0.3, 0, 0.01, 1.2)
        Q.air(700, 300, 0.1, 0.2, 0.09, 0.01, 1.2)
        if (q.bites >= 3) void giveEnd()
      }
    } else if (q.k === 'cat') stroke()
    else if (q.k === 'song') verse()
    else if (q.k === 'kite') {
      Q.air(500, 1900, 1.1, 0.14, 0, 0.3)
      void giveEnd()
    } else if (q.k === 'hat') {
      hatOn = mouse && !keys ? 'hand' : 'box'
      Q.air(400, 700, 0.16, 0.14)
      Q.ping(6, { vol: 0.14 })
      void giveEnd()
    } else {
      sfx('papel', { vol: 0.25 })
      void giveEnd()
    }
  }
  let purring: (() => void) | null = null
  const purrOff = () => (purring?.(), (purring = null))
  let calmed = 0
  const stroke = () => {
    if (cat.sleep) (cat.sleep = false), (cat.bored = 0), cat.out && leap(...giftAt())
    cat.happy = 1
    cat.bored = 0
    if (!purring) (purring = Q.purr()), cap(CAP.purr)
    clearTimeout(calmed)
    calmed = later(2600, () => ((cat.happy = 0), purrOff()))
  }
  const leap = (tx: number, ty: number) => {
    if (cat.hop >= 0) return
    Object.assign(cat, { fx: cat.x, fy: cat.y, tx, ty, hop: 0, out: true })
    if (reduced) Object.assign(cat, { x: tx, y: ty, hop: -1 })
    else Q.air(300, 200, 0.12, 0.1)
  }

  // ------------------------------------------------ the order
  const sci = { on: old?.tray ?? false, in: true, x: S(0, 90, 17), y: S(0, 90, 17), a: 0, open: S(0.1, 120, 14), hold: -1, dx: 0, dy: 0, near: 0 }
  const sciHome = (): Pt => (tall ? (drawK.t === 1 ? [box.x - sciL * 0.42, Math.min(dr.y - 34, tipY + 26)] : [trayR.x + 12 + sciL * 0.3, trayR.y + trayR.h * 0.5]) : [trayR.x + trayR.w * 0.5, trayR.y + trayR.h - 28])
  const sciRest = () => (tall ? Math.PI / 2 : 0)
  const bring = async () => {
    const r = run
    if (trayIn) return
    trayIn = true
    sway = 0
    sci.on = sci.in = true
    trayK.v = 0
    trayK.t = 1
    ;[sci.x.v, sci.y.v] = [sci.x.t, sci.y.t] = sciHome()
    sfx('metal', { vol: 0.14 })
    tell(`${T.still[L]} ${T.order[L]}. ${T.orderText[L]}`)
    controls()
    if (r === run) focusOn(sciB)
    await say(sang ? 'traysong' : 'tray')
  }
  const openDrawer = () => {
    if (drawK.t === 1) return
    drawK.t = 1
    sfx('gaveta', { vol: 0.28 })
    controls()
  }
  const tips = (): Pt => [sci.x.v + Math.sin(sci.a) * sciL, sci.y.v - Math.cos(sci.a) * sciL]
  const lift = () => {
    openDrawer()
    sci.in = false
    sci.open.t = 0.9
    sfx('tesoura', { vol: 0.16 })
    help.ok()
    controls()
  }
  let rolling = false
  /** The points are close to the wool. */
  const near = () => {
    if (rolling || st !== 'play') return
    const [tx, ty] = tips()
    const d = Math.min(Math.hypot(tx - bx.v, ty - by.v), sci.near ? Math.hypot(sci.x.v - bx.v, sci.y.v - by.v) - (tall ? 26 : 0) : 9999)
    if (d > R * 1.12 + (tall ? 20 : 44)) return void (armed = true)
    // it has only just stopped: the hand gets a moment to see what happened
    if (sci.near && !armed && clock - fled < 2.6) return
    void (sci.near ? hide() : flee())
  }
  const roll = async (to: Pt, ms: number, jump: number) => {
    const r = run
    rolling = true
    const [x0, y0] = [bx.v, by.v]
    if (reduced) {
      bx.v = bx.t = to[0]
      by.v = by.t = to[1]
      await wait(250)
    } else {
      const t0 = clock
      let [px, py] = [x0, y0]
      await new Promise<void>((ok) => {
        rollStep = () => {
          const k = lim((clock - t0) / (ms / 1000))
          const e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2
          bx.v = bx.t = mix(x0, to[0], e)
          by.v = by.t = mix(y0, to[1], e)
          hop = Math.sin(lim(k * 1.9) * Math.PI) * jump
          rot = A.rolled(rot, (bx.v - px) / R, (by.v - py) / R)
          ;[px, py] = [bx.v, by.v]
          stale = true
          if (k >= 1 || r !== run) (rollStep = null), (hop = 0), ok()
        }
      })
    }
    rolling = false
  }
  let rollStep: (() => void) | null = null
  let armed = false
  let fled = 0
  /** The side of the table the scissors are not on. */
  const away = (): Pt => {
    const left = sci.x.v > box.x - box.w * 0.08
    return tall ? [left ? Math.max(R + 12, box.x - box.w * 0.46) : Math.min(W - R - 12, box.x + box.w * 0.46), Math.min(dr.y - R - 8, box.y2 + R * 1.05)] : [box.x + box.w * (left ? -0.52 : 0.44), Math.min(H - R - 26, box.y2 + R * 1.42)]
  }
  /** First time: a metre, and a squeak. */
  const flee = async () => {
    const r = run
    sci.near = 1
    ballOut = true
    tuck.t = 0.72
    thinkOff()
    rolling = true
    controls()
    tell(T.rolled[L])
    Q.air(260, 180, 0.8, 0.2, 0, 0.1)
    armed = false
    fled = clock + 0.9
    await roll(away(), 900, R * 0.62)
    if (r !== run) return
    Q.squeak()
    cap(CAP.squeak, tall ? 0 : -0.2)
    lean.y.s += 60
    await say('roll')
  }
  const thinkOff = () => {
    clearTimeout(thinkT)
    if (cur().t.length) (cur().t = []), paper()
  }
  /** Second time: back to the box, and a question. */
  const hide = async () => {
    const r = run
    sci.near = 2
    go('ask')
    ansEl.hidden = true
    Q.air(260, 180, 0.7, 0.2, 0, 0.1)
    await roll([box.x, homeY() + R * 0.2], 850, R * 0.7)
    if (r !== run) return
    ballOut = false
    by.t = homeY() + R * 0.2
    tell(T.hid[L])
    tuck.t = 1
    sciBack()
    await wait(500)
    if (r !== run) return
    await say('ask')
    if (r !== run || st !== 'ask') return
    ansEl.hidden = false
    ansEl.classList.add('is-new')
    if (keys) focusOn(ansEl.querySelector('button')!)
  }
  const sciBack = () => {
    if (sci.hold >= 0) return
    ;[sci.x.t, sci.y.t] = sciHome()
    sci.in = true
    sci.open.t = 0.1
  }
  const away2 = async () => {
    // the table is cleared: tray, order and drawer go
    trayK.t = 0
    drawK.t = 0
    sci.on = false
    controls()
  }

  // ------------------------------------------------ the three ways out
  const stow = async () => {
    if (st !== 'play' && st !== 'ask') return
    const r = ++run
    help.ok()
    how = 'keep'
    st = 'end'
    root.dataset.st = 'stow'
    sci.hold = -1
    sci.in = false
    stage.classList.remove('is-cut')
    ;[sci.x.t, sci.y.t] = place
    sci.open.t = 0
    controls()
    rollStep = null
    rolling = false
    unsay()
    await wait(620)
    sfx('metal', { vol: 0.12 })
    await wait(420)
    sci.on = false
    drawK.t = 0
    sfx('gaveta', { vol: 0.24, rate: 0.9 })
    orderEl.classList.add('is-back')
    trayK.t = 0
    if (ballOut) await roll([box.x, homeY()], 1000, R * 0.5)
    if (r !== run) return
    ballOut = false
    bx.t = box.x
    by.t = homeY()
    tuck.t = 0
    sway = 1
    setNote('066.after', { how: 'keep', at: Date.now() })
    await say('keep')
    if (r !== run) return
    end()
  }
  const yes = async () => {
    if (st !== 'ask') return
    const r = ++run
    how = 'yes'
    go('yes')
    unsay()
    away2()
    await wait(700)
    void say('yes')
    const hand = (): Pt => (mouse && ptr[1] > box.y2 && ptr[0] > R && ptr[0] < W - R ? [ptr[0], Math.min(H - R - 16, ptr[1] - R * 0.9)] : [box.x, Math.min(H - R - 40, box.y2 + R * 1.3)])
    ballOut = true
    tuck.t = 0.72
    await roll(hand(), 1900, R * 0.45)
    if (r !== run) return
    leaning = true
    tell(T.lean[L])
    Q.ping(2, { vol: 0.18 })
    Q.ping(4, { vol: 0.16, at: 0.35 })
    await wait(6000)
    if (r !== run) return
    leaning = false
    lean.x.t = lean.y.t = 0
    await wait(900)
    tell(T.leaves[L])
    await roll([box.x, homeY() + R * 0.12], 2300, R * 0.4)
    if (r !== run) return
    ballOut = false
    tuck.t = 1
    left1 = true
    shutTo = 0.34
    setNote('066.after', { how: 'yes', at: Date.now() })
    await say('yesend')
    if (r === run) end()
  }
  let leaning = false
  /** After a yes, one strand stays out. */
  let left1 = false
  const no = async () => {
    if (st !== 'ask') return
    const r = ++run
    how = 'no'
    unsay()
    away2()
    slip = false
    rows = [...rows.filter((q) => q.t.length), (sour = { t: [], sour: true })]
    st = 'shut'
    controls()
    await wait(900)
    if (r !== run) return
    cold.t = 1
    stage.classList.add('is-cold')
    eyesGo = true
    tuck.t = 0
    sway = 0
    tell(T.turns[L])
    Q.tone(82, 65, 2.4, 0.2, 'triangle', 0, 0.9)
    go('wild')
    controls()
    cap(CAP.crooked)
    const loose = () => {
      if (r !== run || st !== 'wild') return
      crook(Math.floor(Math.random() * 7))
      later(620 + Math.random() * 900, loose)
    }
    later(1500, loose)
    later(2400, () => r === run && void say('no').then(() => {
      if (r !== run || st !== 'wild') return
      lidReady = true
      controls()
      focusOn(lidB)
      void say('lid')
    }))
    later(26000, () => r === run && st === 'wild' && lidDown())
  }
  const lidDown = () => {
    if (st !== 'wild') return
    lidHold = null
    shutTo = 1
    lidB.hidden = true
    tuck.t = 1
  }
  let lidHold: { id: number; y: number; s: number; far: number } | null = null
  const closed = async () => {
    const r = run
    go('shut')
    setNote('066.after', { how: 'no', at: Date.now(), n: 0 })
    Q.tone(120, 70, 0.3, 0.3, 'triangle')
    sfx('trinco', { vol: 0.2, at: 0.2 })
    unsay()
    await wait(1900)
    if (r !== run) return
    knock()
    await say('eric')
    await wait(900)
    if (r !== run) return
    knock()
    await say('eric')
    if (r === run) end()
  }
  let jolt = 0
  const knock = () => {
    jolt = 1
    for (let i = 0; i < 3; i++) Q.air(900 + i * 160, 1300, 0.26, 0.09, i * 0.3, 0.08, 3)
    cap(CAP.scrape)
  }

  // ------------------------------------------------ the end, on the paper or on the metal
  let wipe: ReturnType<typeof lidOf> | null = null
  const end = () => {
    go('end')
    unsay()
    const t = { keep: [T.endKeep, T.endKeepP, T.endKeepF, T.again], yes: [T.endYes, T.endYesP, T.endYesF, T.again], no: [T.endNo, T.endNoP, T.endNoF, T.month] }[how || 'keep']
    endEl.dataset.how = how
    endEl.hidden = false
    endEl.querySelector('h2')!.textContent = t[0][L]
    const p = endEl.querySelectorAll('p')
    p[0].textContent = t[1][L]
    p[1].textContent = t[2][L]
    endEl.querySelector('.yk-again')!.textContent = t[3][L]
    const cv = endEl.querySelector<HTMLCanvasElement>('.yk-cloth')!
    cv.hidden = how !== 'no'
    endEl.querySelector<HTMLElement>('.yk-last')!.hidden = how !== 'keep'
    if (how === 'no') wipe = lidOf(cv, { reduced, label: T.cloth[L], done: () => tell(T.worn[L]), rub: (d) => d > 2 && Math.random() < 0.4 && Q.air(500 + Math.random() * 300, 420, 0.12, 0.13, 0, 0.03) })
    else if (how === 'keep') void encore()
    stage.classList.add('is-over')
    sfx('papel', { vol: 0.2 })
    scrollTo({ top: 0 })
    focusEnd(endEl.querySelector('h2')!)
  }
  /** It gives the melody back, softly, and again after a while. */
  const encore = async () => {
    const r = run
    const t = (getNote('066.tune', []) as number[]).filter((n) => n >= 0 && n < 7)
    const last = main.querySelector('.yk-last')!
    last.innerHTML = staff({ t }, L)
    if (!t.length) return
    cap(CAP.tune)
    for (let turn = 0; turn < 3; turn++) {
      await wait(1100)
      for (let i = 0; i < t.length; i++) {
        if (r !== run) return
        Q.ping(t[i], { oct: octOf(t.slice(0, i), t[i]), vol: 0.2 })
        twang(t[i], 0.7)
        last.innerHTML = staff({ t }, L, i)
        await wait(520)
      }
      last.innerHTML = staff({ t }, L)
      await wait(7000)
      if (r !== run) return
    }
  }
  const reset = () => {
    run++
    unsay()
    wipe?.off()
    wipe = null
    gift = null
    purrOff()
    if (how === 'no') {
      enterDark()
      const d = $('.yk-dark')
      return focusOn(d.querySelector<HTMLElement>('.yd-arm:not([hidden])') ?? d.querySelector<HTMLElement>('.yd-back')!)
    }
    begin()
    focusOn(shy ? ballB : btns[0])
  }
  /** April again: the box is open, and what it knows of the last time shows in how it starts. */
  const begin = (fresh = true) => {
    room?.stop()
    room = null
    const how0 = after()?.how
    how = ''
    tell('')
    if (fresh) (rows = [{ t: [] }]), (gifts = 0), (trayIn = false), (slip = false), (sang = false)
    sour = null
    Object.assign(sci, { on: trayIn, in: true, hold: -1, near: 0 })
    trayK.v = trayK.t = trayIn ? 1 : 0
    drawK.v = drawK.t = 0
    ballOn = 1
    ballOut = rolling = leaning = left1 = eyesGo = lidReady = false
    rollStep = null
    eyes = shut = hop = 0
    shutTo = -1
    cold.v = cold.t = 0
    sway = trayIn ? 0 : 1
    thinking = 0
    shy = how0 === 'yes'
    tuck.v = tuck.t = shy ? 1 : 0
    bx.v = bx.t = box.x
    by.v = by.t = homeY()
    endEl.hidden = true
    orderEl.classList.remove('is-back')
    ansEl.classList.remove('is-new')
    stage.classList.remove('is-cold', 'is-over', 'is-cut')
    stale = low = true
    ;[sci.x.v, sci.y.v] = [sci.x.t, sci.y.t] = sciHome()
    go('play')
    paper()
    const t0 = getNote('066.cat', 0) as number
    const left = MINUTES - (Date.now() - t0)
    if (t0 && left > 0 && left <= MINUTES) return give('cat', left)
    if (t0) setNote('066.cat', 0)
    // a present that was on the table when the language changed is still there
    if (!fresh && old?.gift && old.gift !== 'cat') return void give(old.gift)
    if (shy) return void say('shy')
    if (how0 === 'keep' && fresh) return void (async () => {
      const r = run
      void say('again')
      const t = (getNote('066.tune', []) as number[]).filter((n) => n >= 0 && n < 7)
      await wait(900)
      for (let i = 0; i < t.length; i++) {
        if (r !== run || cur().t.length || st !== 'play') return
        Q.ping(t[i], { oct: octOf(t.slice(0, i), t[i]), vol: 0.2 })
        twang(t[i], 0.7)
        await wait(480)
      }
    })()
    if (!gifts) void say('open')
  }
  let room: ReturnType<typeof darkRoom> | null = null
  const enterDark = () => {
    st = 'dark'
    root.dataset.st = 'dark'
    endEl.hidden = true
    // the words of the room are under the same roof as the end sheet was
    stage.classList.remove('is-over', 'is-cold', 'is-cut')
    room = darkRoom({ host: $('.yk-dark'), L, reduced, later, say, unsay, tell, tune: () => (getNote('066.tune', []) as number[]).filter((n) => n >= 0 && n < 7), back: (byKey) => ((keys = byKey), run++, unsay(), begin(), focusOn(shy ? ballB : btns[0])) })
  }

  // ------------------------------------------------ words
  const say = async (key: string) => {
    const mine = ++talk
    const r = run
    const s = SAY[key]
    speaking = true
    sayEl.hidden = false
    sayEl.dataset.who = s.who
    sayEl.innerHTML = `<b>${esc(WHO[s.who][L])}</b><span>${esc(s.t[L])}</span>`
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    const v = await voice(`066.${key}`, s.who === 'm' ? { through: 'far', vol: 0.6 } : {})
    if (v.on) await Promise.race([v.done, wait(12000)])
    else await wait(1000 + s.t[L].length * 46)
    if (r === run) await wait(250)
    if (mine === talk) speaking = false
  }
  const unsay = () => {
    talk++
    speaking = false
    sayEl.hidden = true
  }
  let hums = 0
  const help = stuck(() => {
    if (st === 'gift') return void say(gift?.k === 'cake' ? 'cake' : gift?.k === 'cat' ? 'cat' : gift?.k ?? 'busy')
    if (st === 'ask') return void say('ask')
    if (st === 'wild') return void say('lid')
    if (st !== 'play') return
    if (shy) return void say('shy')
    if (trayIn && hums % 2) return void (hums++, say(sci.near ? 'roll' : 'tray'))
    hums++
    void say('hum')
    ;[4, 4, 5].forEach((n, i) => later(300 + i * 620, () => st === 'play' && (Q.ping(n, { vol: 0.2 }), twang(n, 0.9), btns[n].classList.add('is-hint'), later(520, () => btns[n].classList.remove('is-hint')))))
    if (hums > 1 && !slip) later(3600, () => st === 'play' && void showSlip())
  }, { after: 15, times: 14, when: () => !speaking && !thinking && st !== 'dark' && st !== 'end' && scrollY < innerHeight * 0.4 })

  // ------------------------------------------------ hands
  const local = (e: PointerEvent): Pt => {
    const b = stage.getBoundingClientRect()
    return [e.clientX - b.left, e.clientY - b.top]
  }
  stage.addEventListener('pointermove', (e) => {
    ptr = local(e)
    mouse = e.pointerType === 'mouse'
    cat.bored = Math.min(cat.bored, cat.sleep ? 99 : 0)
  })
  stage.addEventListener('pointerdown', (e) => {
    Q.wake()
    ptr = local(e)
    mouse = e.pointerType === 'mouse'
  }, true)

  btns.forEach((b, i) => {
    const s = strs[i]
    let off: Pt = [0, 0]
    b.addEventListener('pointerdown', (e) => {
      if (e.button || s.held >= 0 || b.disabled) return
      keys = false
      const p = local(e)
      b.setPointerCapture(e.pointerId)
      s.held = e.pointerId
      off = [p[0] - s.x.v, p[1] - s.y.v]
      s.x.s = s.y.s = 0
      b.classList.add('is-held')
      sounds[i] = play(i)
    })
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== s.held) return
      const p = local(e)
      s.x.v = s.x.t = p[0] - off[0]
      s.y.v = s.y.t = p[1] - off[1]
      const [a, c] = rest(i)
      sounds[i]?.pull(lim(Math.hypot(s.x.v - a, s.y.v - c) / (tall ? 90 : 170)))
    })
    const up = (e: PointerEvent) => {
      if (e.pointerId !== s.held) return
      s.held = -1
      b.classList.remove('is-held')
      const [a, c] = rest(i)
      const far = Math.hypot(s.x.v - a, s.y.v - c)
      s.x.t = a
      s.y.t = c
      twang(i, 0.8 + lim(far / 160) * 0.7)
      sounds[i]?.off()
      sounds[i] = null
    }
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', up)
    b.addEventListener('click', (e) => {
      // no pointer behind it: Enter, Space or a screen reader
      if (e.detail) return
      keys = true
      tap(i)
    })
  })
  const tap = (i: number) => {
    const h = play(i)
    if (!h && st === 'gift') return busy()
    strs[i].y.s += reduced ? 0 : 420
    later(170, () => h?.off())
  }
  const busy = () => {
    tell(T.slack[L])
    if (!told.busy || !speaking) (told.busy = true), void say('busy')
  }
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest?.('input, textarea, select, dialog') || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) return
    const n = Number(e.key)
    if (n >= 1 && n <= 7 && !e.repeat && st !== 'dark' && st !== 'end' && scrollY < innerHeight * 0.5) {
      keys = true
      if (st === 'play' || st === 'wild' || st === 'gift') {
        if (shy && st === 'play') return unshy()
        if (ballOut || rolling) return
        tap(n - 1)
      }
    }
  }
  addEventListener('keydown', onKey)
  const unshy = () => {
    if (!shy) return
    shy = false
    tuck.t = 0
    tuck.k = 14
    later(1800, () => (tuck.k = 60))
    Q.ping(2, { vol: 0.14 })
    help.ok()
    go('play')
    void say('open')
  }
  ballB.addEventListener('click', (e) => ((keys = !e.detail), unshy(), focusOn(btns[0])))
  giftB.addEventListener('click', (e) => ((keys = !e.detail), act()))
  // the breath leans on the flame before it goes out
  giftB.addEventListener('pointermove', (e) => gift?.k === 'cake' && gift.flame > 0.5 && (gift.lean = lim(e.movementX / 14, -0.6, 0.6)))
  clockB.addEventListener('click', (e) => {
    keys = !e.detail
    if (gift?.k !== 'cat' || gift.end || skip) return
    skip = true
    help.ok()
    for (let i = 0; i < 12; i++) Q.tone(1500, 1100, 0.03, 0.06, 'square', i * 0.12, 0.002)
  })
  let skip = false

  // the scissors
  sciB.addEventListener('pointerdown', (e) => {
    if (e.button || sci.hold >= 0) return
    keys = false
    const p = local(e)
    sciB.setPointerCapture(e.pointerId)
    sci.hold = e.pointerId
    sci.dx = p[0] - sci.x.v
    sci.dy = p[1] - sci.y.v
    if (hatOn === 'hand') hatOn = 'box'
    stage.classList.add('is-cut')
    lift()
  })
  sciB.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sci.hold) return
    const p = local(e)
    // the rings stay under the finger all the way
    sci.x.v = sci.x.t = p[0] - sci.dx
    sci.y.v = sci.y.t = p[1] - sci.dy
    near()
  })
  const inDrawer = () => sci.x.v > dr.x - 20 && sci.x.v < dr.x + dr.w + 20 && sci.y.v > dr.y - 16
  const dropSci = (e: PointerEvent) => {
    if (e.pointerId !== sci.hold) return
    sci.hold = -1
    stage.classList.remove('is-cut')
    sci.open.t = 0.1
    if (inDrawer() && drawK.v > 0.5) return void stow()
    if (st === 'ask') return sciBack()
    sci.x.t = lim(sci.x.v, 40, W - 40)
    sci.y.t = lim(sci.y.v, 120, H - 40)
    if (tall && sci.y.t > dr.y - 24) sci.y.t = dr.y - 24
  }
  sciB.addEventListener('pointerup', dropSci)
  sciB.addEventListener('pointercancel', dropSci)
  sciB.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowRight' ? -1 : 0
    if (!d) return
    e.preventDefault()
    keys = true
    if (rolling) return
    if (sci.in) lift()
    if (d < 0) {
      const l = Math.hypot(place[0] - sci.x.t, place[1] - sci.y.t)
      const k = Math.min(1, 90 / (l || 1))
      sci.x.t = mix(sci.x.t, place[0], k)
      sci.y.t = mix(sci.y.t, place[1], k)
    } else {
      const [ax, ay] = [bx.v + (sci.x.t > bx.v ? 1 : -1) * R * 0.4, by.v + R + sciL * 0.6]
      const l = Math.hypot(ax - sci.x.t, ay - sci.y.t)
      const k = Math.min(1, 80 / (l || 1))
      sci.x.t = mix(sci.x.t, ax, k)
      sci.y.t = mix(sci.y.t, ay, k)
    }
  })
  sciB.addEventListener('click', (e) => {
    if (e.detail) return
    keys = true
    if (sci.in) return lift()
    if (drawK.t === 1 && sci.x.t > dr.x - 20 && sci.x.t < dr.x + dr.w + 20 && sci.y.t > dr.y - 40) return void stow()
    sci.open.t = 0.1
    focusOn(drawB)
  })
  drawB.addEventListener('click', (e) => ((keys = !e.detail), void stow()))
  ansEl.querySelector('.yk-no')!.addEventListener('click', (e) => ((keys = !(e as MouseEvent).detail), void no()))
  ansEl.querySelector('.yk-yes')!.addEventListener('click', (e) => ((keys = !(e as MouseEvent).detail), void yes()))

  // the lid comes down with the hand, and never fast
  const lidRun = () => box.lid + (box.y1 - box.y0)
  lidB.addEventListener('pointerdown', (e) => {
    if (e.button || lidHold || shutTo === 1) return
    keys = false
    lidB.setPointerCapture(e.pointerId)
    lidHold = { id: e.pointerId, y: local(e)[1], s: shut, far: 0 }
    shutTo = -1
    help.ok()
  })
  lidB.addEventListener('pointermove', (e) => {
    if (!lidHold || e.pointerId !== lidHold.id) return
    const d = (local(e)[1] - lidHold.y) / lidRun()
    lidHold.far = Math.max(lidHold.far, Math.abs(d))
    lidWant = lim(lidHold.s + d)
    if (lidWant > 0.94) lidDown()
  })
  let lidWant = 0
  const lidUp = (e: PointerEvent) => {
    if (!lidHold || e.pointerId !== lidHold.id) return
    const far = lidHold.far
    lidHold = null
    if (far < 0.04 || shut > 0.4) return lidDown()
    shutTo = 0
  }
  lidB.addEventListener('pointerup', lidUp)
  lidB.addEventListener('pointercancel', lidUp)
  lidB.addEventListener('click', (e) => !e.detail && ((keys = true), lidDown()))
  $('.yk-again').addEventListener('click', (e) => ((keys = !(e as MouseEvent).detail), reset()))

  // ------------------------------------------------ every frame
  let raf = 0
  let last = performance.now()
  let idle = 0
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.034, (t - last) / 1000)
    last = t
    if (document.hidden || scrollY > H || st === 'dark') return
    clock += dt
    idle += dt
    rollStep?.()
    for (const q of [tuck, curl, bx, by, lean.x, lean.y, trayK, drawK, sci.open]) step(q, dt)
    if (reduced) cold.v += lim(cold.t - cold.v, -dt * 0.5, dt * 0.5)
    else step(cold, dt)
    if (Math.abs(trayK.v - trayK.t) > 0.002) low = true
    if (eyesGo && eyes < 1) eyes = reduced ? 1 : Math.min(1, eyes + dt / 2.6)
    // the lid
    const want = lidHold ? lidWant : shutTo
    if (want >= 0) {
      const v = want === 0.34 ? 0.3 : 0.52
      if (Math.abs(want - shut) > 0.002) shut += lim(want - shut, -dt * 0.9, dt * v)
      if (want === 1 && shut >= 0.997 && st === 'wild') (shut = 1), (shutTo = -1), void closed()
    }
    jolt = Math.max(0, jolt - dt * 0.9)
    const idleHint = st === 'play' && !cur().t.length && gifts === 0 && idle > 1.6 && !reduced
    strs.forEach((s, i) => {
      if (s.held < 0) {
        const [a, b] = rest(i)
        s.x.t = a + (sway && !reduced ? Math.sin(clock * 0.8 + i) * 3 : 0)
        s.y.t = b
        // one of them asks for it
        if (idleHint && i === 3) s.y.t = b + Math.max(0, Math.sin(clock * 2.3)) * (tall ? 13 : 24) * (Math.sin(clock * 0.38) > 0 ? 1 : 0)
        if (st === 'wild') {
          const k = ease(eyes)
          const sp = reduced ? 0 : 1
          // the outer ones are over the edge and on the table; the lid takes them all back
          const z = ease(shut * 1.5)
          const [ox, oy] = REACH[i]
          const slap = oy > 0 ? -Math.abs(Math.sin(clock * 2.1 * sp + i * 1.3)) * 0.5 : Math.sin(clock * 2.6 * sp + i * 1.7) * 0.18
          s.x.t = mix(a, bx.v + R * mix(ox * (tall ? 0.94 : 1) + 0.2 * Math.sin(clock * 1.7 * sp + i * 2), (i - 3) * 0.36, z), k)
          s.y.t = mix(b, by.v + R * mix(oy + slap, 0.1, z), k)
        }
        step(s.x, dt)
        step(s.y, dt)
      }
      s.amp *= Math.exp(-dt * (2 + i * 0.25))
      s.ph += dt * (26 + i * 13)
    })
    if (leaning) {
      const dx = (mouse ? ptr[0] : bx.v) - bx.v
      const dy = (mouse ? ptr[1] : by.v + R) - by.v
      const d = Math.hypot(dx, dy) || 1
      lean.x.t = (dx / d) * 9
      lean.y.t = (dy / d) * 9
    }
    if (gift) giftStep(gift, dt)
    // the points follow the wool until it runs from them; on the tray they lie straight
    if (sci.on) {
      const to = sci.in || st === 'end' ? (st === 'end' ? -Math.PI / 2 : sciRest()) : sci.near ? (tall ? (bx.v < sci.x.v ? 1 : -1) * Math.PI * 0.5 : 0) : Math.atan2(bx.v - sci.x.v, -(by.v - sci.y.v))
      let d = to - sci.a
      while (d > Math.PI) d -= Math.PI * 2
      while (d < -Math.PI) d += Math.PI * 2
      sci.a += d * Math.min(1, dt * (reduced ? 60 : 9))
      if (sci.hold < 0) {
        step(sci.x, dt)
        step(sci.y, dt)
        if (!sci.in && st === 'play') near()
      }
    }
    if (low) paintLow()
    paint()
    overlay()
  }
  const giftStep = (q: Gift, dt: number) => {
    q.t += dt
    if (q.end) q.end = Math.min(1, q.end + dt / (q.k === 'cat' ? 1 : 0.6))
    if (q.k === 'cake') {
      if (!q.smoke && !q.bites && q.t < 60) q.flame = q.lean > 0.9 ? Math.max(0.55, q.flame - dt) : Math.min(1, q.flame + dt * 1.6)
      if (q.lean < 0.9) q.lean *= Math.exp(-dt * 4)
      if (q.smoke) q.smoke = Math.max(0.001, q.smoke - dt * 0.35)
    } else if (q.k === 'song') {
      q.lineT += dt
      if (q.lineT > 4.4 && !q.end && q.line >= 0) verse()
    } else if (q.k === 'kite') {
      // a hand that comes for it finds it still
      const near = !q.end && mouse && ptr[1] > 0 && Math.hypot(ptr[0] - q.x, ptr[1] - q.y) < 100
      const goX = q.end ? q.x + 500 : near ? q.x : mouse && ptr[1] > 0 ? lim(ptr[0] + 70, 50, W - 60) : box.x + box.w * 0.42 + Math.sin(clock * 0.7) * 34
      const goY = q.end ? -200 : near ? q.y : mouse && ptr[1] > 0 ? lim(ptr[1] - 90, 110, H - 160) : box.y2 + 74 + Math.sin(clock * 1.1) * 16
      q.vx += ((goX - q.x) * 5 - q.vx * 3.2) * dt
      q.vy += ((goY - q.y) * 5 - q.vy * 3.2) * dt
      if (reduced) (q.x = goX), (q.y = goY)
      else (q.x += q.vx * dt), (q.y += q.vy * dt)
    } else if (q.k === 'cat') {
      if (skip) q.left = Math.max(0, q.left - dt * MINUTES * 0.62)
      else q.left -= dt * 1000
      if (q.left <= 0 && !q.end) (skip = false), void giveEnd()
      catStep(q, dt)
    }
  }
  const catStep = (q: Gift, dt: number) => {
    if (cat.hop >= 0) {
      cat.hop = Math.min(1, cat.hop + dt / 0.62)
      cat.x = mix(cat.fx, cat.tx, ease(cat.hop))
      cat.y = mix(cat.fy, cat.ty, ease(cat.hop))
      if (cat.hop >= 1) cat.hop = -1
      return
    }
    if (q.end || !cat.out) return
    cat.bored += dt
    const [gx, gy] = giftAt()
    if (cat.sleep) return
    const seen = ptr[0] >= 0 && cat.bored < 6
    const dx = ptr[0] - cat.x
    cat.far = seen && Math.abs(dx) > (tall ? 96 : 170) && ptr[1] > box.y2 && !tall ? cat.far + dt : 0
    if (cat.far > 0.8) {
      cat.far = 0
      leap(lim(cat.x + dx - Math.sign(dx) * 80, W * 0.3, W * 0.72), lim(ptr[1] + 60, box.y2 + 150, gy))
    }
    const s = giftS() * 1.15
    const [hx, hy] = seen ? [lim(dx / 170, -1, 1), lim((ptr[1] - (cat.y - 104 * s)) / 170, -1, 1)] : [Math.sin(clock * 0.5) * 0.7, 0]
    cat.hx += (hx - cat.hx) * Math.min(1, dt * 7)
    cat.hy += (hy - cat.hy) * Math.min(1, dt * 7)
    const reach = seen && Math.hypot(dx, ptr[1] - (cat.y - 60 * s)) < 120 * s && dx > -10 && !cat.happy
    cat.paw += ((reach ? 0.75 + Math.sin(clock * 6) * 0.25 : 0) - cat.paw) * Math.min(1, dt * 9)
    cat.blink = Math.max(0, cat.blink - dt * 6)
    if (!reduced && Math.random() < dt * 0.25) cat.blink = 1
    // nobody plays: it goes to sleep on the music paper
    if (cat.bored > 16 && !cat.happy) {
      cat.sleep = true
      const b = sheetEl.getBoundingClientRect(), a = stage.getBoundingClientRect()
      leap(b.left - a.left + b.width * (tall ? 0.72 : 0.62), b.top - a.top + b.height * (tall ? 0.92 : 0.8))
    }
    void gx
  }

  // ------------------------------------------------ drawing
  const paintLow = () => {
    low = false
    const g = gLow
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(wood, 0, 0)
    if (trayK.v < 0.01) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const o = 1 - trayK.v
    A.tray(g, trayR.x + (tall ? 0 : o * (W - trayR.x + 40)), trayR.y + (tall ? o * 130 : 0), trayR.w, trayR.h)
  }
  /** Where each strand goes once it is no longer a toy, in radiuses of the ball. */
  const REACH: Pt[] = [[-1.95, 2.15], [-1.95, -0.1], [-0.95, -1.55], [0.05, -1.85], [1.05, -1.5], [1.95, 0.05], [2.05, 2.3]]
  const rim = (i: number): Pt => [box.x + (i - 3) * box.w * 0.118, box.y1 + 1]
  /** The line of one strand, from inside the ball to its end. */
  const lineOf = (i: number): Pt[] => {
    const s = strs[i]
    const k = tuck.v
    const n = 13
    const [ex, ey] = [s.x.v, s.y.v]
    if (ballOut || rolling) {
      // short ends, trailing
      const a = 0.5 + (i - 3) * 0.42
      const [x0, y0] = [bx.v + Math.sin(a - 0.5) * R * 0.7, by.v + Math.cos(a - 0.5) * R * 0.72 - hop]
      const l = R * (0.42 + rnd(i) * 0.3)
      const w = Math.sin(clock * 3 + i) * (rolling ? 7 : 2)
      return A.through([[x0, y0], [x0 + Math.sin(a - 0.5) * l * 0.6 + w, y0 + l * 0.5], [x0 + Math.sin(a - 0.5) * l * 1.1 - w, Math.min(by.v + R * 1.25, y0 + l * 0.75)]], n)
    }
    const [rx, ry] = rim(i)
    const start: Pt = [bx.v + (i - 3) * R * 0.25 + lean.x.v * 0.7, tuckY(i) - 4]
    if (st === 'wild' || (st === 'shut' && eyes > 0)) {
      const far = REACH[i][1] > 0
      const m: Pt = [mix(rx, bx.v + (i - 3) * R * (far ? 0.46 : 0.4), ease(eyes)), mix(ry, by.v - R * (far ? 0.62 : 0.35) * (1 - shut) + sink(), ease(eyes))]
      const b = Math.sin(s.ph) * s.amp * R * 0.1
      return A.through([[bx.v + (i - 3) * R * 0.17, by.v + sink()], m, [(m[0] + ex) / 2 + Math.sin(clock * 2 + i) * R * 0.12 + b, (m[1] + ey) / 2 + b], [ex, ey]], n)
    }
    const stay = left1 && i === 2 ? 0.25 : k
    // drawn in: the end comes up to the rim and goes under it
    const tx = mix(ex, rx, ease(stay))
    const ty = mix(ey, ry + (stay > 0.96 ? -R * 0.4 : 10), ease(stay))
    const [ax, ay] = rest(i)
    const far = Math.hypot(ex - rx, ey - ry) / (Math.hypot(ax - rx, ay - ry) || 1)
    s.taut += ((s.held >= 0 ? lim((far - 0.96) * 9, 0.35, 1) : 0) - s.taut) * 0.25
    const loose = (1 - s.taut) * (1 - stay)
    const wide = Math.sin(s.ph) * s.amp * (15 - i * 1.4) * (tall ? 0.6 : 1)
    const pts: Pt[] = [start, [rx, ry]]
    const dx = tx - rx, dy = ty - ry
    const l = Math.hypot(dx, dy) || 1
    const m = 4
    for (let j = 1; j < m; j++) {
      const t = j / m
      const side = Math.sin(t * Math.PI * 2 + i * 1.3) * (tall ? 7 : 15) * loose + Math.sin(t * Math.PI) * wide
      // over the front it falls straight down first
      const drop = loose * Math.sin(t * Math.PI) * (i - 3) * -(tall ? 7 : 13)
      pts.push([rx + dx * t + (-dy / l) * side + drop, ry + dy * t + (dx / l) * side])
    }
    pts.push([tx, ty])
    return A.through(pts, n - 3)
  }
  /** The winding that the seven ends are tucked under. */
  /** Under the lid it is pressed down. */
  const sink = () => (ballOut || rolling ? 0 : shut * R * 0.44)
  const tuckY = (i: number) => by.v + lean.y.v + R * (0.36 - (i - 3) ** 2 * 0.022)
  const cinch = (g: G) => {
    if (tuck.v > 0.9 || st === 'wild') return
    for (const [j, [c, d, l]] of [['#6a3d90', '#3f205b', '#9569b8'], ['#8856ae', '#542f74', '#b48cd2']].entries()) {
      const p: Pt[] = [-4.1, -3, -2, -1, 0, 1, 2, 3, 4.1].map((u) => [bx.v + u * R * 0.235 + lean.x.v, tuckY(u + 3) - R * (Math.abs(u) > 4 ? 0.2 : 0.02) - j * R * 0.105])
      A.wool(g, A.through(p, 7), R * 0.13, c, d, l)
    }
  }
  const thick = (i: number) => (tall ? 11.5 : 17) - i * (tall ? 1.15 : 1.75)
  const drawStrands = (g: G) => {
    for (let i = 0; i < 7; i++) {
      if (tuck.v > 0.985 && !(left1 && i === 2) && !ballOut) continue
      const p = lineOf(i)
      const s = STRANDS[i]
      const w = thick(i)
      const inside = !ballOut && !rolling && st !== 'wild'
      // the shadow each one throws on the table
      if (inside && tuck.v < 0.6) {
        g.save()
        g.translate(3, 5)
        g.globalAlpha = 0.2 * (1 - tuck.v)
        g.strokeStyle = '#3a1d0a'
        g.lineCap = g.lineJoin = 'round'
        g.lineWidth = w
        g.beginPath()
        p.slice(Math.floor(p.length * 0.45)).forEach(([a, b]) => g.lineTo(a, b))
        g.stroke()
        g.restore()
      }
      A.wool(g, p, w, s.c, s.d, s.l)
      const [a, b] = [p[p.length - 2], p[p.length - 1]]
      if (!(inside && tuck.v > 0.9 && !(left1 && i === 2))) A.fray(g, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, w, s.c, s.d, s.l)
    }
  }
  const drawBall = (g: G) => {
    if (ballOn <= 0) return
    const c = cold.v
    if (stale || Math.abs(c - drawnCold) > 0.04) {
      stale = false
      drawnCold = c
      const q = ballC.getContext('2d')!
      q.setTransform(1, 0, 0, 1, 0, 0)
      q.clearRect(0, 0, ballC.width, ballC.height)
      q.setTransform(dpr, 0, 0, dpr, R * 1.4 * dpr, R * 1.4 * dpr)
      A.ball(q, R, rot, c, rolling ? 30 : 46)
    }
    const br = reduced ? 0 : Math.sin(clock * 1.5) * 0.008 * (sway ? 1 : 0.4)
    const sw = sway && !reduced ? Math.sin(clock * 0.9) * 0.05 : 0
    const cu = curl.v * 0.09
    g.save()
    g.translate(bx.v + lean.x.v, by.v + lean.y.v - hop + R + sink())
    g.rotate(sw * 0.5)
    g.scale(1 + br + cu * 0.7, 1 - br - cu)
    g.drawImage(ballC, -R * 1.4, -R * 2.4, R * 2.8, R * 2.8)
    g.restore()
  }
  /** The two beads, over the strands that grow between them. */
  const drawEyes = (g: G) => {
    if (eyes <= 0 || shut >= 0.5) return
    const look = ptr[0] >= 0 ? ptr : [box.x - 200, 0]
    g.save()
    g.beginPath()
    g.rect(0, 0, W, box.y1)
    g.clip()
    g.translate(bx.v, by.v + sink())
    A.beads(g, R, eyes, lim((look[0] - bx.v) / 240, -1, 1), lim((look[1] - by.v) / 240, -1, 1))
    g.restore()
  }
  let drawnCold = 0
  const paint = () => {
    const g = gTop
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    if ((gift?.k === 'cat' && !gift.end) || !tall) {
      A.shade(g, clk[0] + 3, clk[1] + clk[2] * 1.2, clk[2] * 1.3, clk[2] * 0.26, 0.4)
      g.save()
      g.translate(clk[0], clk[1])
      A.clock(g, clk[2], gift?.k === 'cat' ? Math.max(0, gift.left) / 60000 : 0)
      g.restore()
    }
    const j = jolt && !reduced ? Math.sin(clock * 34) * jolt * 2.2 : 0
    g.save()
    g.translate(j, 0)
    A.boxBack(g, box, shut)
    const inBox = !ballOut && !(rolling && by.v > box.y1)
    const catIn = gift?.k === 'cat' && !cat.out
    if (inBox) {
      g.save()
      // nothing in the box shows through its front
      g.beginPath()
      const top = shut >= 0.5 ? box.y0 : 0
      g.rect(0, top, W, box.y1 + 6 - top)
      g.clip()
      drawBall(g)
      if (catIn) drawCat(g)
      g.restore()
    }
    if (shut >= 0.5) A.lidPlate(g, box, shut)
    A.boxFront(g, box)
    g.restore()
    if (inBox && !(shut > 0.9)) drawStrands(g), cinch(g), drawEyes(g)
    if (shut > 0 && shut < 0.5 && eyes) A.lidPlate(g, box, shut), A.boxFront(g, box)
    if (!inBox) {
      const k = hop / (R || 1)
      A.shade(g, bx.v + 8, by.v + R * 0.92, R * (1.15 - k * 0.3), R * 0.34, 0.45 - k * 0.2)
      drawStrands(g)
      drawBall(g)
    }
    if (gift) drawGift(g, gift, !!catIn)
    if (hatOn && st !== 'end' && !(gift?.k === 'hat')) {
      g.save()
      const h = hatOn === 'hand' && mouse && ptr[0] >= 0
      if (h) g.translate(ptr[0] + 5, ptr[1] + 9), g.rotate(-0.3)
      else g.translate(box.x + box.w / 2 - 20, box.y1 + 5)
      A.hat(g, h ? 30 : tall ? 26 : 34)
      g.restore()
    }
    if (drawK.v > 0.01) place = A.drawer(g, dr.x, dr.y + (1 - drawK.v) * (dr.h + 20), dr.w, dr.h, sciL, sci.hold >= 0 || st === 'ask' ? 0.6 + (reduced ? 0 : Math.sin(clock * 3) * 0.25) : 0, tall)
    if (sci.on && trayK.v > 0.05) {
      g.save()
      const o = 1 - trayK.v
      g.translate(sci.x.v + (tall ? 0 : o * 400), sci.y.v + (tall ? o * 130 : 0))
      g.rotate(sci.a)
      const up = sci.hold >= 0 ? 1 : 0
      g.save()
      g.globalAlpha = 0.24
      g.translate(4 + up * 6, 6 + up * 10)
      A.scissors(g, sciL, sci.open.v, '#2a1408')
      g.restore()
      A.scissors(g, sciL, sci.open.v)
      g.restore()
    }
  }
  const drawCat = (g: G) => {
    const q = gift!
    const s = giftS() * (tall ? 0.94 : 1.12)
    const up = cat.hop >= 0 ? Math.sin(cat.hop * Math.PI) : 0
    const fade = q.end ? 1 - ease(q.end * 1.3) : lim(q.t * 2.4)
    const br = reduced ? 0 : Math.sin(clock * (cat.sleep ? 1.5 : 2.4))
    if (cat.out) A.shade(g, cat.x, cat.y + 2, 62 * s * (1 - up * 0.2), 12 * s, 0.36 * fade * (1 - up * 0.4))
    g.save()
    g.translate(cat.x, cat.y - up * 74 * s)
    if (cat.hop >= 0) g.rotate((cat.tx - cat.fx) * 0.0006 * Math.cos(cat.hop * Math.PI))
    g.scale(s * Math.max(0.01, fade), s * Math.max(0.01, fade))
    if (cat.sleep && cat.hop < 0) A.curled(g, br, reduced ? 0 : Math.max(0, Math.sin(clock * 0.7) - 0.96) * 22)
    else A.kitten(g, { hx: cat.hx, hy: cat.hy, blink: cat.blink, tail: reduced ? 0.2 : Math.sin(clock * 1.7), paw: cat.paw, px: (ptr[0] - cat.x) / s, py: (ptr[1] - cat.y) / s, stretch: up, happy: cat.happy, breath: br })
    g.restore()
    if (q.end) wind(g, cat.x, cat.y - 60 * s, ease(q.end), 70 * s)
  }
  /** Wool, on its way from one shape to another. */
  const wind = (g: G, x0: number, y0: number, k: number, r: number) => {
    const [a, b] = [mix(x0, box.x, k), mix(y0, homeY(), k)]
    for (let i = 0; i < 4; i++) {
      const p: Pt[] = []
      for (let j = 0; j <= 26; j++) {
        const t = (j / 26) * Math.PI * 4 + clock * 5 + i * 1.6
        const q = r * (0.3 + (j / 26) * 0.8) * (0.5 + Math.sin(k * Math.PI) * 0.6)
        p.push([a + Math.cos(t) * q, b + Math.sin(t) * q * 0.7])
      }
      g.save()
      g.globalAlpha = Math.sin(lim(k) * Math.PI)
      A.wool(g, p, 7, ['#7a4aa0', '#8856ae', '#d8a03c', '#96c8dc'][i], ['#4a2768', '#542f74', '#96661a', '#4f8aa2'][i], ['#a57cc6', '#b48cd2', '#f3cd78', '#cfe9f3'][i])
      g.restore()
    }
  }
  const drawGift = (g: G, q: Gift, inside: boolean) => {
    const [x0, y0] = giftAt()
    const s = giftS()
    const on = ease(q.t * 2) * (q.end ? 1 - ease(q.end) : 1)
    if (q.k === 'cat') return void (inside || drawCat(g))
    if (q.k === 'cake') {
      if (q.bites >= 3 && q.end > 0.6) return
      A.shade(g, x0 + 6, y0 + 2, 64 * s, 13 * s, 0.4 * on)
      g.save()
      g.translate(x0, y0)
      g.scale(s * mix(0.6, 1, ease(q.t * 2)), s * mix(0.6, 1, ease(q.t * 2)))
      g.globalAlpha = q.bites >= 3 ? 1 - ease(q.end * 1.4) : on
      A.cupcake(g, q.bites, q.flame, reduced ? 0 : q.lean, reduced ? 0 : clock, q.smoke)
      g.restore()
    } else if (q.k === 'song') {
      const w = Math.min(tall ? W - 44 : 520, 520)
      const h = Math.min(58, (y0 - box.y2 - 8) / 4.1)
      const top = box.y2 + 12
      const n = q.line + (q.end ? 0 : 0)
      g.save()
      g.globalAlpha = q.end ? 1 - ease(q.end) : 1
      g.lineJoin = 'round'
      for (let i = 0; i <= n; i++) {
        const k = i < n ? 1 : ease(q.lineT * 1.5)
        const y = top + i * h
        const right = i % 2 === 0
        const [a, b] = right ? [box.x - w / 2, box.x - w / 2 + w * k] : [box.x + w / 2, box.x + w / 2 - w * k]
        // the fold from the line above, or the mouth it comes out of
        g.fillStyle = '#9c6c1c'
        g.beginPath()
        if (i) g.moveTo(a, y - h * 0.24), g.lineTo(a, y + h * 0.1), g.lineTo(a + (right ? 1 : -1) * h * 0.5, y + h * 0.1)
        g.fill()
        g.fillStyle = 'rgb(70 36 12 / 0.2)'
        g.fillRect(Math.min(a, b) + 3, y + h * 0.84, Math.abs(b - a), 5)
        const l = Math.min(a, b)
        g.fillStyle = '#d8a03c'
        g.fillRect(l, y, Math.abs(b - a), h * 0.84)
        g.fillStyle = '#efc873'
        g.fillRect(l, y + 3, Math.abs(b - a), 2)
        g.fillRect(l, y + h * 0.84 - 5, Math.abs(b - a), 2)
        g.save()
        g.beginPath()
        g.rect(l, y, Math.abs(b - a), h)
        g.clip()
        g.fillStyle = '#33204a'
        g.font = `700 ${tall ? (W < 380 ? 16 : 17) : 24}px 'Sofia Sans', sans-serif`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(SONG[i][L], box.x, y + h * 0.44)
        g.restore()
      }
      g.restore()
      if (q.end) wind(g, x0, top + h * 2, ease(q.end), 60)
    } else if (q.k === 'kite') {
      g.save()
      g.globalAlpha = on
      g.strokeStyle = '#6b3a22'
      g.lineWidth = 1.4
      if (!q.end) {
        g.beginPath()
        g.moveTo(box.x + R * 0.3, box.y1 - R * 0.3)
        g.quadraticCurveTo((box.x + q.x) / 2, (box.y1 + q.y) / 2 + 50, q.x, q.y)
        g.stroke()
      }
      g.globalAlpha = q.end ? 1 - ease(q.end * 0.8) : on
      g.translate(q.x, q.y)
      g.rotate(lim(q.vx / 700, -0.6, 0.6) + (reduced ? 0 : Math.sin(clock * 1.6) * 0.12))
      A.kite(g, tall ? 27 : 34, reduced ? 0 : clock)
      g.restore()
    } else if (q.k === 'hat') {
      if (q.end) return
      const k = ease(q.t * 1.3)
      g.save()
      g.translate(mix(box.x, x0, k), mix(box.y1, y0 - 34 * s, k) - Math.abs(Math.sin(k * Math.PI * 2)) * 26 * (1 - k))
      A.shade(g, 0, 6, 44 * s, 9 * s, 0.35)
      g.rotate((1 - k) * 5)
      A.hat(g, 74 * s)
      g.restore()
    } else {
      // the slip, and the drops around it
      const w = Math.min(tall ? W - 60 : 400, 400)
      const h = tall ? 96 : 128
      const y = (box.y2 + y0) / 2 - h / 2 + 8
      for (let i = 0; i < 26; i++) {
        const k = q.t - 0.4 - i * 0.16
        if (k < 0) continue
        const a = (q.end ? 1 - q.end : 1) * 0.3
        A.oval(g, `rgb(92 54 24 / ${a})`, x0 + (rnd(i + 11) - 0.5) * w * 1.35, y - 22 + rnd(i + 31) * (h + 50), Math.min(1, k * 6) * (3 + rnd(i) * 5), Math.min(1, k * 6) * (2.4 + rnd(i) * 3.6))
      }
      g.save()
      g.globalAlpha = q.end ? 1 - ease(q.end) : 1
      g.translate(x0, y + h / 2 - (q.end ? q.end * 60 : 0))
      g.rotate(-0.02)
      g.scale(1, ease(q.t * 1.8))
      A.shade(g, 5, h * 0.5, w * 0.52, 12, 0.35)
      g.fillStyle = '#e6e9e2'
      g.fillRect(-w / 2, -h / 2, w, h)
      g.fillStyle = 'rgb(63 112 189 / 0.16)'
      for (let i = 0; i < 7; i++) A.oval(g, `rgb(63 112 189 / ${0.07 + rnd(i) * 0.08})`, (rnd(i + 3) - 0.5) * w * 0.86, (rnd(i + 13) - 0.5) * h * 0.8, 8 + rnd(i + 23) * 22, 6 + rnd(i + 23) * 13)
      g.fillStyle = 'rgb(40 60 90 / 0.14)'
      g.fillRect(-w / 2, -1, w, 1.6)
      g.fillStyle = '#26406b'
      g.font = `600 ${tall ? 18 : 23}px 'Sofia Sans', sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const words = T.rainText[L].split('. ')
      const ls = wrap(g, `${words[0]}.`, w - 40).concat(wrap(g, words[1], w - 40))
      const lh = tall ? 24 : 31
      ls.forEach((t, i) => g.fillText(t, 0, (i - (ls.length - 1) / 2) * lh))
      g.restore()
    }
  }
  const wrap = (g: G, t: string, w: number) => {
    const o: string[] = ['']
    for (const q of t.split(' ')) {
      const n = `${o[o.length - 1]} ${q}`.trim()
      if (g.measureText(n).width > w && o[o.length - 1]) o.push(q)
      else o[o.length - 1] = n
    }
    return o
  }
  /** The buttons go where the things are. */
  const at = (el: HTMLElement, x0: number, y0: number, w: number, h: number) => {
    const s = `${x0.toFixed(0)},${y0.toFixed(0)},${w.toFixed(0)},${h.toFixed(0)}`
    if (el.dataset.at === s) return
    el.dataset.at = s
    el.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px)`
    el.style.width = `${w.toFixed(1)}px`
    el.style.height = `${h.toFixed(1)}px`
  }
  const overlay = () => {
    const tag = tall ? 32 : 38
    strs.forEach((s, i) => {
      const w = Math.max(44, gap - 2)
      if (st === 'wild') return at(btns[i], s.x.v - 24, s.y.v - 26, 48, 60)
      const [rx] = rim(i)
      const x0 = s.held >= 0 ? s.x.v - w / 2 : rest(i)[0] - w / 2
      const top = box.y2 + 4
      void rx
      const bottom = (s.held >= 0 ? s.y.v : rest(i)[1]) + thick(i) * 1.3 + tag + 6
      at(btns[i], x0, Math.min(top, bottom - 60), w, Math.max(60, bottom - Math.min(top, bottom - 60)))
      const lab = btns[i].firstElementChild as HTMLElement
      // the open drawer is over this one
      lab.style.opacity = drawK.t === 1 && rest(i)[0] > dr.x - 24 && rest(i)[0] < dr.x + dr.w && bottom > dr.y ? '0' : ''
      const dx = s.held >= 0 ? 0 : s.x.v - rest(i)[0]
      const dy = s.held >= 0 ? 0 : s.y.v - rest(i)[1]
      lab.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`
    })
    if (!ballB.hidden) at(ballB, bx.v - R, by.v - R, R * 2, R * 1.6)
    if (!clockB.hidden) at(clockB, clk[0] - Math.max(24, clk[2] * 1.3), clk[1] - Math.max(24, clk[2] * 1.35), Math.max(48, clk[2] * 2.6), Math.max(48, clk[2] * 2.7))
    if (gift && !giftB.hidden) {
      const [x0, y0] = giftAt()
      const s = giftS()
      if (gift.k === 'cat') {
        const k = giftS() * (tall ? 0.94 : 1.12)
        if (cat.sleep && cat.hop < 0) at(giftB, cat.x - 72 * k, cat.y - 84 * k, 144 * k, 92 * k)
        else at(giftB, cat.x - 58 * k, cat.y - 168 * k, 116 * k, 174 * k)
      } else if (gift.k === 'cake') at(giftB, x0 - 58 * s, y0 - (gift.bites ? 112 : 190) * s, 116 * s, (gift.bites ? 118 : 196) * s)
      else if (gift.k === 'kite') at(giftB, gift.x - 42, gift.y - 42, 84, 100)
      else if (gift.k === 'hat') at(giftB, x0 - 56 * s, y0 - 130 * s, 112 * s, 112 * s)
      else {
        const w = Math.min(tall ? W - 44 : 520, 520)
        at(giftB, x0 - w / 2, box.y2 + 6, w, y0 - box.y2 - 4)
      }
    }
    if (!sciB.hidden) {
      const [tx, ty] = tips()
      const r = sciL * 0.2
      const l = Math.min(sci.x.v, mix(sci.x.v, tx, 0.55)) - r, t = Math.min(sci.y.v, mix(sci.y.v, ty, 0.55)) - r
      at(sciB, l, t, Math.abs(tx - sci.x.v) * 0.55 + r * 2, Math.abs(ty - sci.y.v) * 0.55 + r * 2)
    }
    if (!drawB.hidden) at(drawB, dr.x, dr.y, dr.w, dr.h)
    if (!lidB.hidden) {
      const an = mix(1.35, 0, ease(shut))
      const e = box.y0 - Math.sin(an) * box.lid + Math.cos(an) * (box.y1 - box.y0) * (shut > 0.02 ? 1 : 0)
      at(lidB, box.x - box.w / 2, e - 16, box.w, 56)
    }
  }

  // ------------------------------------------------ start
  const ro = new ResizeObserver(() => {
    measure()
    paper()
    room?.size()
  })
  measure()
  ro.observe(stage)
  if (past?.how === 'no' && (!old || old.st === 'dark')) enterDark()
  else begin(!old)
  if (old?.how && old.st === 'end') {
    // the page was read to its end in the other language
    how = old.how
    run++
    unsay()
    if (how === 'no') (shut = 1), (tuck.v = tuck.t = 1), (cold.v = cold.t = 1), stage.classList.add('is-cold')
    if (how === 'yes') (left1 = true), (shut = 0.34), (tuck.v = tuck.t = 1)
    shy = false
    end()
  }
  paper()
  raf = requestAnimationFrame(frame)
  ctx.onEnd(() => {
    const open = gift && !gift.end ? gift.k : null
    keep = { at: Date.now(), gift: open, rows: rows.filter((r) => !r.sour), gifts: gifts + (gift?.end ? 1 : 0), tray: trayIn && how === '', slip, st, how, song: sang }
    if (!open && keep.rows.length && keep.rows[keep.rows.length - 1].gift) keep.rows.push({ t: [] })
    if (!keep.rows.length) keep.rows = [{ t: [] }]
    run++
    talk++
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    purrOff()
    wipe?.off()
    room?.stop()
    sounds.forEach((h) => h?.off())
    Q.shut()
    removeEventListener('keydown', onKey)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '066',
    body: (L) => `<section class="yk" aria-labelledby="yk-h">
      <canvas class="yk-low" aria-hidden="true"></canvas>
      <div class="yk-tag"><p>SCP-066</p><h1 id="yk-h">${T.h[L]}</h1></div>
      <p class="yk-when">${T.when[L]}</p>
      <div class="yk-sheet" role="img"><div class="yk-rows"></div></div>
      <div class="yk-slip" hidden><b>${T.slip[L]}</b><p>${BIRTHDAY.map((n) => `<span style="--c:${STRANDS[n].c};--i:${STRANDS[n].ink}">${STRANDS[n].name[L]}</span>`).join('')}</p><svg viewBox="-14 -28 28 42" aria-hidden="true">${GIFTS.cake}</svg></div>
      <div class="yk-order"><b>${T.order[L]}</b><p>${T.orderText[L]}</p></div>
      <canvas class="yk-top" aria-hidden="true"></canvas>
      <div class="yk-strands" role="group" aria-label="${T.strands[L]}">${STRANDS.map((s) => `<button type="button" class="yk-s" style="--c:${s.c};--i:${s.ink}" aria-label="${esc(T.strand[L].replace('{n}', s.name[L]))}"><span>${s.name[L]}</span></button>`).join('')}</div>
      <button type="button" class="yk-ball" aria-label="${T.h[L]}" hidden></button>
      <button type="button" class="yk-gift" hidden></button>
      <button type="button" class="yk-clock" aria-label="${T.clock[L]}" hidden></button>
      <button type="button" class="yk-drawer" aria-label="${T.drawer[L]}" hidden></button>
      <button type="button" class="yk-sci" aria-label="${T.scissors[L]}" hidden></button>
      <div class="yk-ans" role="group" aria-label="${T.answers[L]}" hidden><button type="button" class="yk-no">${T.no[L]}</button><button type="button" class="yk-yes">${T.yes[L]}</button></div>
      <button type="button" class="yk-lid" aria-label="${T.lid[L]}" hidden></button>
      <p class="yk-say" role="status" hidden></p>
      <p class="yk-sr sr-only" role="status"></p>
      <div class="yk-end" hidden><div><h2></h2><div class="yk-last" aria-hidden="true"></div><p></p><p class="yk-foot"></p><button type="button" class="yk-again"></button></div><canvas class="yk-cloth" tabindex="0" role="button"></canvas></div>
      <div class="yk-dark" hidden></div>
    </section>`,
    mount,
    file: {
      about: [
        x('A shapeless mass of braided yarn and ribbon, weighing about a kilogram. Each strand, when somebody handles it, gives one note of the scale, from C to B.', 'Uma massa sem forma certa de fios trançados e fitas, com cerca de um quilo. Cada fio que se puxa dá uma nota da escala, de dó a si.'),
        x('After six notes or more it did something kind, and until that was over the strands did not answer. It was a calico kitten for seventeen minutes. It sang for four, with a guitar, and asked for no sharp objects without a grown-up. To the opening notes of “Happy Birthday” it gave a chocolate cupcake with a lit candle.', 'Com seis notas ou mais, ele fazia alguma coisa boa, e os fios não respondiam até aquilo acabar. Já foi um gatinho malhado por dezessete minutos. Já cantou por quatro, com violão, pedindo que não mexessem com coisas afiadas sem um adulto. Às primeiras notas de “Parabéns a você”, deu um bolinho de chocolate com vela acesa.'),
        x('On 18 April 2008 a man was told to cut a piece off it with scissors. It rolled a metre away and squeaked. At the second try it asked him if he was Eric. He said no, and it changed.', 'Em 18 de abril de 2008, mandaram um homem cortar um pedaço com tesoura. O novelo rolou um metro para longe e guinchou. Na segunda tentativa, perguntou se ele era o Eric. O homem disse que não, e o novelo mudou.'),
        x('Since then it plays by itself whenever a person is near, and six seconds are enough for it to do something. It has let out one bee, a symphony at over 140 decibels that left people deaf, and five hours of darkness with somebody breathing in it. The rest of the time it says one name, in a deep voice.', 'Desde então, toca sozinho quando há gente por perto, e seis segundos bastam para fazer alguma coisa. Já soltou uma abelha, uma sinfonia a mais de 140 decibéis, que deixou pessoas surdas, e cinco horas de escuro com uma respiração dentro. No resto do tempo, repete um nome, com voz grave.'),
      ],
      contain: [
        x('It used to stay in a safe-deposit box at Site 21, and researchers could ask to experiment with it. That line is crossed out.', 'Ficava numa caixa de cofre no Sítio 21, e os pesquisadores podiam pedir para fazer testes com ele. Essa linha está riscada.'),
        x('Now it lives in a tungsten carbide box, which it wears down by rubbing its strands on the walls. Once a month the inside is checked, and if there is damage it goes into a new box. A robotic arm does the whole job in under three seconds.', 'Hoje fica numa caixa de carboneto de tungstênio, que ele desgasta esfregando os fios nas paredes. Uma vez por mês, o interior é inspecionado e, se houver dano, ele passa para outra caixa. Um braço robótico faz tudo em menos de três segundos.'),
      ],
    },
    ours: x('In the file only the cupcake is tied to its notes. That the shape of a melody chooses the present, the kite, the hat, the slip that smells of rain and the words of the song are SCPVerse creations. So are the researcher, the notebook, the clock that can be pushed on, the ball going back to its box to ask, putting the scissors away, answering yes, lowering the lid, the dust and the cloth, the grooves showing outside, the two notes that come back, and driving the arm by hand. In 2008 the answer was no.', 'Na ficha, só o bolinho está ligado às notas que o chamaram. O desenho da melodia escolher o presente, a pipa, o chapéu, o bilhete com cheiro de chuva e a letra da canção são criação do SCPVerse. Também são nossos a pesquisadora, o caderno, o relógio que se adianta, o novelo voltar para a caixa antes de perguntar, guardar a tesoura, responder que sim, baixar a tampa, o pó e o pano, os sulcos do lado de fora, as duas notas que voltam e conduzir o braço com a mão. Em 2008, a resposta foi não.'),
  })
}
