// SCP-330: a bowl of sweets seen from above, the pointer as a hand in a glove, and a rule on a piece of paper.
// Two: unwrap them, eat them, leave the wrappers in the row. Three: the hand stays behind, for a day.
// ?pace=8 runs the waits eight times faster (tests).
import './scp330.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { desk, drawBowl, drawHand, drawSleeve, makeSweet, napkin, OTHERS, rng, shadeOf, SH, SW, YOU, FAKE, type Dress, type Sweet } from './scp330-art'
import { write } from './scp330-hand'
import { KINDS, T } from './scp330-text'

const PACE = Number(new URLSearchParams(location.search).get('pace')) || 1
const DAY = 86_400_000
type Step = 'wrapped' | 'bare' | 'eaten' | 'laid'
interface Save { at: number; mine: { kind: number; step: Step }[]; cut?: { x: number; y: number; rot: number; kind: number; at: number; fake?: boolean }; end?: boolean }
interface Bit { kind: number; x: number; y: number; r: number; z: number; ox: number; oy: number; vx: number; vy: number; up: number; grow: number }
interface Arm { x: number; y: number; ax: number; ay: number; p: number; dress: Dress; held: number | null; flat: number | null; on: boolean }

const crinkle = (k = 1) => {
  if (hasSfx('papel')) return void sfx('papel', { vol: 0.35 * k, rate: 1.3 })
  for (let i = 0; i < 5; i++) hush({ f: 3200 + Math.random() * 3600, q: 2.4, dur: 0.03 + Math.random() * 0.04, vol: 0.09 * k, at: i * 0.028 + Math.random() * 0.02 })
}
const clack = (f = 1500) => { note({ f, to: f * 0.86, dur: 0.07, vol: 0.05, type: 'triangle' }); hush({ f: 2600, q: 3, dur: 0.04, vol: 0.07 }) }
const ring = () => [1, 2.76, 5.4].forEach((m, i) => note({ f: 610 * m, dur: 1.6 / (i + 1), vol: 0.028 / (i + 1) }))
const sweetChord = (seed: number) => [0, 4, 7, 11, 14].forEach((n, i) => note({ f: 392 * 2 ** ((n + (seed % 5)) / 12), dur: 0.9, vol: 0.04, at: i * 0.09, type: 'triangle', attack: 0.02 }))

function mount(ctx: PageCtx) {
  const { main, L, reduced, root } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.k-stage')
  const cv = $<HTMLCanvasElement>('.k-cv')
  const g = cv.getContext('2d')!
  const sayEl = $('.k-say')
  const tasteEl = $('.k-taste')
  const bTake = $<HTMLButtonElement>('.k-take')
  const bMine = [...main.querySelectorAll<HTMLButtonElement>('.k-mine')]
  const again = $<HTMLButtonElement>('.k-again')
  const later = (ms: number, fn: () => void) => ctx.later(ms / PACE, fn)
  const all: gsap.core.Animation[] = []
  const tl = (o: gsap.TimelineVars = {}) => {
    const t = gsap.timeline(o)
    t.timeScale(PACE)
    all.push(t)
    return t
  }
  ctx.onEnd(() => all.forEach((t) => t.kill()))

  // ------------------------------------------------------------- what was already taken today
  let st = getNote<Save>('330.day', { at: 0, mine: [] })
  let wasCut = false
  // a hand that was cut does not grow again: from the next day on you wear one that was made for you
  let fake = getNote<boolean>('330.fake', false) || !!st.cut?.fake
  if (st.at && Date.now() - (st.cut?.at ?? st.at) > DAY) {
    wasCut = !!st.cut
    if (wasCut && !st.cut!.fake) (fake = true), setNote('330.fake', true)
    const again = !!st.cut?.fake
    st = { at: 0, mine: [] }
    setNote('330.day', st)
    later(400, () => say(again ? s.back3 : wasCut ? s.back : s.back2))
  } else st = { ...st, mine: st.mine.map((m) => ({ ...m })) }
  const save = () => setNote('330.day', st)
  const clock = () => new Date((st.cut?.at ?? st.at) + 0).toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit', hour12: false })

  // ------------------------------------------------------------- the place
  let W = 0, H = 0, R = 0, cx = 0, cy = 0, sc = 1, hs = 1, phone = false
  const nap = { x: 0, y: 0, s: 0 }
  const row = { x: 0, y: 0, dx: 0, dy: 0, k: 1 }
  const nt = { x: 0, y: 0, w: 0, h: 0, r: 0 }
  let wood: HTMLCanvasElement
  let bowl: HTMLCanvasElement
  let dark: HTMLCanvasElement
  let dpr = 1
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1)
    W = stage.clientWidth
    H = stage.clientHeight
    phone = W < 820
    if (phone) {
      R = Math.min(W * 0.41, H * 0.2)
      cx = W * 0.5
      cy = 230 + R
      Object.assign(nap, { s: Math.min(W * 0.46, H * 0.21) })
      nap.x = 18 + nap.s / 2
      nap.y = Math.min(H - nap.s / 2 - 26, cy + R + 92 + nap.s / 2)
      Object.assign(row, { x: W - 92, y: nap.y - nap.s / 2 + 8, dx: 0, dy: nap.s / 5, k: 0.3 })
      Object.assign(nt, { w: 176, h: 96, x: W - 104, y: cy + R + 22, r: -0.05 })
    } else {
      R = Math.min(H * 0.335, W * 0.215)
      cx = W * 0.535
      cy = Math.min(H * 0.45, R + 92)
      nap.s = Math.min(230, H - cy - R - 30, H * 0.25)
      nap.x = cx - R * 0.42
      nap.y = H - nap.s / 2 - 24
      Object.assign(row, { x: W - Math.max(90, W * 0.075), y: H * 0.17, dx: 0, dy: H * 0.145, k: 0.42 })
      Object.assign(nt, { w: 250, h: 138, x: cx + R * 0.94, y: cy + R * 0.86, r: 0.1 })
    }
    sc = (R * 0.66) / 230
    hs = Math.max(0.62, R / 235)
    cv.width = W * dpr
    cv.height = H * dpr
    wood = desk(Math.min(1800, W), Math.min(1200, H))
    bowl = document.createElement('canvas')
    bowl.width = bowl.height = R * 3 * dpr
    const b = bowl.getContext('2d')!
    b.scale(dpr, dpr)
    b.translate(R * 1.5, R * 1.5)
    drawBowl(b, R, KINDS.slice(0, 12).map((q) => q.look.gem))
    // the ones at the bottom, which nobody ever reaches
    b.beginPath()
    b.arc(0, 0, R * 0.9, 0, 7)
    b.clip()
    const q = rng(9)
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4
      const d = R * 0.82 * Math.sqrt((i + 1) / 26)
      b.save()
      b.translate(Math.cos(a) * d, Math.sin(a) * d)
      b.rotate(q() * 6.3)
      b.scale(sc * 0.86, sc * 0.86)
      b.drawImage(spr(i % 12).whole, -SW / 2, -SH / 2)
      b.restore()
    }
    b.fillStyle = 'rgb(4 16 20 / 0.6)'
    b.fillRect(-R, -R, R * 2, R * 2)
    // the lamp: everything it does not reach
    dark = document.createElement('canvas')
    dark.width = Math.ceil(W / 4)
    dark.height = Math.ceil(H / 4)
    const d = dark.getContext('2d')!
    const m = Math.max(W, H)
    const f = d.createRadialGradient(cx / 4, (cy - R * 0.1) / 4, (R * 0.7) / 4, cx / 4, (cy + R * 0.2) / 4, (m * (phone ? 0.78 : 0.66)) / 4)
    f.addColorStop(0, 'rgb(4 22 24 / 0)')
    f.addColorStop(0.4, 'rgb(4 22 24 / 0.12)')
    f.addColorStop(0.74, 'rgb(4 20 26 / 0.58)')
    f.addColorStop(1, 'rgb(3 14 22 / 0.88)')
    d.fillStyle = f
    d.fillRect(0, 0, W, H)
    const put = (el: HTMLElement, x: number, y: number, w: number, h: number) => Object.assign(el.style, { left: `${x - w / 2}px`, top: `${y - h / 2}px`, width: `${w}px`, height: `${h}px` })
    put(bTake, cx, cy, R * 2, R * 2)
    put($('.k-pad-b'), cx, cy, R * 2, R * 2)
    put($('.k-pad-n'), nap.x, nap.y, nap.s * 1.1, nap.s * 1.1)
    bMine.forEach((e, i) => put(e, ...seat(i), nap.s * 0.9, nap.s * 0.42))
    dirty = true
  }
  const seat = (i: number): [number, number] => [nap.x, nap.y + (i ? 1 : -1) * nap.s * 0.24]
  const slot = (i: number, j: number): [number, number] => (phone ? [row.x + j * 46, row.y + i * row.dy] : [row.x + (j - 0.5) * 78, row.y + i * row.dy])
  const napSc = () => (nap.s * 0.72) / 230

  // ------------------------------------------------------------- the sweets
  const art = new Map<number, Sweet>()
  const spr = (k: number) => art.get(k) ?? (art.set(k, makeSweet(KINDS[k].look, 11 + k * 7)), art.get(k)!)
  const r = rng(77)
  const bits: Bit[] = []
  const bit = (kind: number, x: number, y: number, z: number): Bit => ({ kind, x, y, z, r: r() * 6.3, ox: 0, oy: 0, vx: 0, vy: 0, up: 0, grow: 1 })
  let bag: number[] = []
  const draw = () => {
    if (!bag.length) bag = Array.from({ length: 12 }, (_, i) => i).sort(() => r() - 0.5)
    return bag.pop()!
  }
  for (const [n, q, z] of [[13, 0.68, 0], [9, 0.46, 1], [5, 0.24, 2], [1, 0.02, 3]] as const) for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + z * 0.7 + (r() - 0.5) * 0.2
    bits.push(bit(draw(), Math.cos(a) * q, Math.sin(a) * q, z + r() * 0.4))
  }
  const sort = () => bits.sort((a, b) => a.z - b.z)
  sort()
  /** The bowl never looks any emptier. */
  const refill = (old: Bit, kind = draw()) => {
    const b = bit(kind, old.x * 0.96, old.y * 0.96, old.z)
    b.grow = reduced ? 1 : 0
    bits.push(b)
    sort()
    if (!reduced) tl().to(b, { grow: 1, duration: 0.9, ease: 'back.out(1.6)', delay: 0.25 })
    dirty = true
  }
  const remove = (b: Bit) => bits.splice(bits.indexOf(b), 1)
  let lateN = 0
  /** Once you have your two, the best ones come up. */
  const tempt = () => {
    const pool = KINDS.map((_, i) => i).filter((i) => KINDS[i].late && !bits.some((b) => b.kind === i))
    // a wait set before the clock was moved must not bring them up on the new day
    if (!pool.length || st.cut || st.mine.length < 2) return
    const tops = bits.filter((b) => b.z >= 1 && !KINDS[b.kind].late)
    const b = tops[Math.floor(r() * tops.length)]
    if (!b) return
    remove(b)
    b.z = 3.5 + lateN++ * 0.1
    refill({ ...b, x: b.x * 0.9, y: b.y * 0.9 }, pool[0])
    ring()
    cap({ en: 'a sweet knocks softly on the steel', 'pt-BR': 'um doce bate de leve no metal' })
  }

  // ------------------------------------------------------------- words
  let sayN = 0
  const say = (t: string) => {
    tasteEl.textContent = ''
    sayEl.textContent = t
    sayN++
  }
  const taste = (k: number) => {
    sayEl.textContent = ''
    tasteEl.style.setProperty('--c', KINDS[k].look.gem)
    tasteEl.textContent = KINDS[k].taste[L]
    sayN++
  }
  const thenSay = (ms: number, t: string) => {
    const n = sayN
    later(ms, () => n === sayN && say(t))
  }

  // ------------------------------------------------------------- hands
  const me: Arm = { x: 0, y: 0, ax: 0, ay: 0, p: 0, dress: fake ? FAKE : YOU, held: null, flat: null, on: true }
  let other: Arm | null = null
  const rows: number[][] = [[2, 6], [10, 0], [], []]
  const others = getNote<number[][]>('330.row', [])
  if (st.at || reduced) (rows[2] = others[0] ?? [4, 5]), (rows[3] = others[1] ?? [8, 1])
  let mineLaid: (number | null)[] = [null, null]
  let busy = false
  let third = false // the third one is in a made hand, and nothing has happened yet
  let pointer = false
  let hover: Bit | null = null
  let picked = 0
  let keys = false
  let grab: { what: 'sweet' | 'pull' | 'flat' | 'gem'; i: number; x0: number; far: number; x: number; y: number } | null = null
  const un = [0, 0] // how far each wrapper is pulled
  const gem = [{ x: 0, y: 0, on: false }, { x: 0, y: 0, on: false }]
  const flatAt: ({ x: number; y: number } | null)[] = [null, null]
  let out = false // the held sweet has crossed the rim
  let lamp = 0.94
  const mood = { lamp: 0.94, wash: 0, thanks: st.end ? 1 : 0, peel: 0, gap: 0, hollow: st.cut ? 1 : 0, card: st.cut ? 1 : 0, itch: 0, hush: 0, settle: 1 }
  let washC = '#fff'
  let dirty = true
  /** Where the words stop. An empty sleeve and a hand left behind stay off them. */
  const textEnd = () => Math.max(18, Math.min(60, W * 0.04)) + Math.min(W * 0.25, 380)
  const rest = () => (phone ? { x: W * 0.56, y: H - 40 } : { x: cx + R * 0.5, y: H - 90 })

  const over = (x: number, y: number): Bit | null => {
    let best: Bit | null = null
    let d = 1e9
    for (const b of bits) {
      const q = Math.hypot(cx + (b.x + b.ox) * R - x, cy + (b.y + b.oy) * R - y) - b.z * R * 0.05
      if (q < d && q < R * 0.24) (d = q), (best = b)
    }
    return best
  }
  const inBowl = (x: number, y: number, k = 1) => Math.hypot(x - cx, y - cy) < R * k

  /** It is past the rim. This is the only thing the bowl counts. */
  const crossed = () => {
    out = true
    const kind = me.held!
    if (st.mine.length >= 2) return fake ? itchOff(kind) : cut(kind)
    if (!st.at) st.at = Date.now()
    st.mine.push({ kind, step: 'wrapped' })
    st.end = false
    save()
    clack(1900)
  }
  const land = () => {
    const i = st.mine.length - 1
    const kind = me.held!
    me.held = null
    out = false
    drop = { kind, x: me.x, y: me.y, i }
    const [x, y] = seat(i)
    tl({ onComplete: () => { drop = null; crinkle(0.6); label() } }).to(drop, { x, y, duration: reduced ? 0.01 : 0.45, ease: 'power3.out' })
    smell(null)
    say(s.got[i])
    st8.ok()
    if (i === 1) later(5200, tempt), later(11000, tempt)
    label()
  }
  let drop: { kind: number; x: number; y: number; i: number } | null = null

  /** Which day this is, counted by the times the clock was moved. */
  let day = 0
  /** A wait that does not reach the day after. */
  const today = (ms: number, fn: () => void) => {
    const d = day
    later(ms, () => d === day && fn())
  }
  function cut(kind: number) {
    busy = true
    const [, , rot] = pose(me)
    // on a phone it must come to rest inside the picture
    const hx = Math.max(phone ? 44 : textEnd() + 70 * hs, Math.min(W - (phone ? 74 : 150), me.x))
    st.cut = { x: (hx - cx) / R, y: (me.y - cy) / R, rot, kind, at: Date.now() }
    st.end = false
    save()
    me.held = null
    grab = null
    out = false
    hover = null
    mood.settle = 0
    again.hidden = true
    $('.k-when').hidden = true
    smell(null)
    root.classList.add('is-cut')
    // every sound in the room stops; one thin high thread, and then that too
    note({ f: 5200, to: 5100, dur: 0.5, vol: 0.012, attack: 0.002 })
    say('')
    const t = tl()
    t.to(mood, { settle: 1, duration: reduced ? 0.01 : 0.7, ease: 'power2.in' }, 0.25).to(mood, { hollow: 1, duration: reduced ? 0.01 : 1.1, ease: 'power2.inOut' }, 0.15).to(mood, { lamp: 0.99, duration: 1.2 }, 0)
    // the arm draws back, and what stayed is in plain view
    today(1700, () => ((pointer = false), tl().to(me, { ...rest(), duration: reduced ? 0.01 : 1, ease: 'power2.inOut' })))
    today(1500, () => say(s.cut[0]))
    today(3300, () => say(s.cut[1]))
    today(7600, () => say(s.cut[2]))
    today(9000, () => {
      tl().to(mood, { card: 1, duration: reduced ? 0.01 : 1.6 })
      crinkle(0.5)
    })
    // the way on comes four seconds after "The third one.", while the rest is still being told; the other hand waits for it
    today(5500, () => finish(true, 10200))
    today(12500, () => (busy = false))
    today(45000, itch)
    label()
  }
  /** With a made hand the third one takes nothing. It itches until the hand is off. */
  function itchOff(kind: number) {
    busy = third = true
    grab = null
    hover = null
    st.end = false
    again.hidden = true
    $('.k-when').hidden = true
    smell(null)
    label()
    const [x, y] = phone ? [W * 0.63, H - 196] : [(textEnd() + nap.x - nap.s * 0.55) / 2, H - 170]
    const rot = phone ? 0.12 : 0.3
    const off = { x: (x - cx) / R, y: (y - cy) / R, rot, kind, at: Date.now(), fake: true }
    setNote('330.day', { ...st, cut: off })
    say(s.fake[0])
    tl().to(me, { x, y, duration: reduced ? 0.01 : 0.9, ease: 'power2.inOut' })
    later(3400, () => {
      say(s.fake[1])
      tl().to(mood, { lamp: 0.985, duration: 1 })
      if (!reduced) tl().fromTo(mood, { itch: 0.2 }, { itch: 1, duration: 3, ease: 'power1.in' })
    })
    later(7000, () => {
      mood.itch = 0
      mood.settle = 0
      st.cut = off
      save()
      me.held = null
      me.p = 0
      out = third = false
      root.classList.add('is-cut')
      hush({ f: 420, to: 180, q: 1, dur: 0.14, vol: 0.12 })
      crinkle(0.5)
      say(s.fake[2])
      pointer = false
      tl().to(me, { ...rest(), duration: reduced ? 0.01 : 0.9, ease: 'power2.inOut' })
      tl().to(mood, { settle: 1, duration: reduced ? 0.01 : 0.4, ease: 'power2.in' }, 0).to(mood, { hollow: 1, duration: reduced ? 0.01 : 0.7, ease: 'power2.out' }, 0).to(mood, { lamp: 0.94, duration: 1.4 }, 0)
    })
    later(10500, () => tl().to(mood, { card: 1, duration: reduced ? 0.01 : 1.6 }))
    later(13000, () => {
      busy = false
      finish()
    })
  }
  const itch = () => {
    if (!st.cut || st.cut.fake || document.hidden) return
    say(s.itch)
    if (!reduced) tl().fromTo(mood, { itch: 1 }, { itch: 0, duration: 2.4, ease: 'none' })
  }
  /** How a round closes: with the hour the count starts again, and the clock to get there. */
  const finish = (focus = true, helpIn = 3200) => {
    const t = st.cut ? s.until : s.endB
    again.hidden = false
    const p = $('.k-when')
    p.textContent = t.replace('{t}', clock())
    p.hidden = false
    if (focus) focusEnd($('.k-words'))
    if (st.cut && st.mine.some((m) => m.step === 'wrapped' || m.step === 'bare')) today(helpIn, help)
  }

  // ------------------------------------------------------------- somebody else’s hand
  const from = (side: number): Pick<Arm, 'x' | 'y' | 'ax' | 'ay'> => (side ? { x: W + 200 * hs, y: H * 0.2, ax: W + 700, ay: -40 } : { x: phone ? W + 160 : W * 0.72, y: -190 * hs, ax: phone ? W + 420 : W * 0.86, ay: -700 })
  const visit = (who: number, side: number, slotI: number) => {
    if (other || st.cut || reduced || rows[slotI].length) return
    const a: Arm = { ...from(side), p: 0, dress: OTHERS[who], held: null, flat: null, on: true }
    other = a
    const home = from(side)
    const t = tl({ onComplete: () => { other = null } })
    const got: number[] = []
    const one = () => {
      const c = { b: null as Bit | null }
      const goal = { x: 0, y: 0 }
      t.call(() => {
        const free = bits.filter((b) => !KINDS[b.kind].late && b.z >= 1 && b !== hover)
        c.b = free[Math.floor(r() * free.length)]
        goal.x = cx + c.b.x * R
        goal.y = cy + c.b.y * R
      })
      // the target is only known when the time comes
      t.to(a, { duration: 0.95, ease: 'power2.inOut', x: () => goal.x, y: () => goal.y, onStart() { this.invalidate() } })
      t.to(a, { p: 1, duration: 0.2 }).call(() => {
        if (!bits.includes(c.b!)) return
        a.held = c.b!.kind
        got.push(a.held)
        remove(c.b!)
        refill(c.b!)
        clack(1300 + got.length * 260)
      })
      t.to(a, { x: home.x, y: home.y, duration: 0.85, ease: 'power2.in' }, '+=0.12').call(() => { a.held = null })
    }
    one()
    t.to({}, { duration: 0.35 })
    one()
    t.to({}, { duration: 1.5 }).call(() => crinkle(0.5)).to({}, { duration: 0.7 })
    for (let j = 0; j < 2; j++) {
      const [x, y] = slot(slotI, j)
      t.call(() => { a.flat = got[j] ?? 0 })
      t.to(a, { x, y, duration: 0.7, ease: 'power2.out' }).to(a, { p: 0, duration: 0.18 }).call(() => {
        a.flat = null
        rows[slotI].push(got[j] ?? 0)
        setNote('330.row', [rows[2], rows[3]])
        crinkle(0.4)
      })
      t.to(a, { x: home.x, y: home.y, duration: 0.55, ease: 'power2.in' }, '+=0.1').set(a, { p: 1 })
    }
  }
  const help = () => {
    if (!st.cut || other) return
    const i = st.mine.findIndex((m) => m.step === 'wrapped' || m.step === 'bare')
    if (i < 0) return
    say(s.help)
    const [x, y] = seat(i)
    if (reduced) {
      un[i] = 1
      st.mine[i].step = 'bare'
      return void later(900, () => { eat(i); later(3400, help) })
    }
    const home = { x: W + 200, y: nap.y + 40 }
    const a: Arm = { ...home, ax: W + 900, ay: nap.y + 160, p: 0, dress: OTHERS[0], held: null, flat: null, on: true }
    other = a
    const t = tl({ onComplete: () => { other = null; later(3000, help) } })
    t.to(a, { x: x + 20, y, duration: 1.1, ease: 'power2.inOut' }).to(a, { p: 1, duration: 0.2 })
    if (st.mine[i].step === 'wrapped') t.call(() => crinkle()).to(un, { [i]: 1, duration: 0.7, ease: 'power1.in' }).to(a, { x: x + 70, duration: 0.7 }, '<').call(() => opened(i))
    t.to(a, { x: x + 10, duration: 0.4 }).call(() => eat(i)).to(a, { p: 0, duration: 0.2 }).to(a, { ...home, duration: 0.9, ease: 'power2.in' })
  }

  // ------------------------------------------------------------- yours
  const opened = (i: number) => {
    un[i] = 1
    st.mine[i].step = 'bare'
    save()
    crinkle(1.2)
    if (!st.cut) say(s.open)
    label()
  }
  const eat = (i: number) => {
    const m = st.mine[i]
    if (m.step !== 'bare') return
    m.step = 'eaten'
    save()
    const [x, y] = seat(i)
    Object.assign(gem[i], { x, y, on: true })
    tl({ onComplete: () => { gem[i].on = false } }).to(gem[i], { y: H + 90, x: x + 60, duration: reduced ? 0.01 : 0.5, ease: 'power2.in' })
    clack(900)
    later(450, () => {
      washC = KINDS[m.kind].look.gem
      sweetChord(m.kind)
      taste(m.kind)
      tl().fromTo(mood, { wash: 0 }, { wash: 1, duration: 0.7, ease: 'power2.out' }).to(mood, { wash: 0.16, duration: 5, ease: 'sine.inOut' }).to(mood, { wash: 0, duration: 4 })
      if (!st.cut && st.mine.length === 2 && st.mine.every((q) => q.step === 'eaten')) {
        tl().to(mood, { gap: 1, duration: 1.4 }, 2)
        thenSay(5200, s.both)
        later(9000, tempt)
      }
    })
    label()
  }
  const lay = (i: number, x: number, y: number) => {
    const j = mineLaid[0] === null ? 0 : 1
    mineLaid[j] = -1
    const p = { x, y }
    flatAt[i] = p
    const [tx, ty] = slot(4, j)
    st.mine[i].step = 'laid'
    save()
    tl({ onComplete: () => {
      flatAt[i] = null
      mineLaid[j] = st.mine[i]?.kind ?? null
      crinkle(0.5)
      if (j === 0) return say(s.one)
      two()
    } }).to(p, { x: tx, y: ty, duration: reduced ? 0.01 : 0.55, ease: 'power3.out' })
    label()
  }
  /** The quiet end: the note has one more line in it. */
  const two = () => {
    st.end = true
    save()
    setNote('rec.scp-330.best', 1)
    say(s.end)
    ;[0, 7, 12].forEach((n, i) => note({ f: 261.6 * 2 ** (n / 12), dur: 2.6, vol: 0.045, at: i * 0.22, attack: 0.05 }))
    tl().to(mood, { thanks: 1, duration: reduced ? 0.01 : 1.8, ease: 'none' }, 0.8).to(mood, { gap: 0, lamp: 0.86, duration: 2 }, 0)
    later(2600, () => finish())
    later(16000, tempt)
    later(24000, () => { if (!st.cut) say(s.still); tempt() })
  }
  const nextStep = (i: number) => {
    const m = st.mine[i]
    if (!m || busy) return
    if (m.step === 'wrapped') {
      crinkle()
      tl({ onComplete: () => opened(i) }).to(un, { [i]: 1, duration: reduced ? 0.01 : 0.55, ease: 'power2.in' })
    } else if (m.step === 'bare') eat(i)
    else if (m.step === 'eaten' && ready()) lay(i, ...seat(i))
  }
  const ready = () => !st.cut && st.mine.length === 2 && st.mine.every((q) => q.step === 'eaten' || q.step === 'laid')
  function label() {
    const on = bMine.find((b) => b === document.activeElement)
    bMine.forEach((b, i) => {
      const m = st.mine[i]
      const t = !m || m.step === 'laid' || (m.step === 'eaten' && !ready()) ? '' : m.step === 'wrapped' ? s.unwrap : m.step === 'bare' ? s.eat : s.lay
      b.hidden = !t || !!st.cut
      b.textContent = t && m.step !== 'eaten' ? `${t}: ${KINDS[m.kind].name[L]}` : t
    })
    bTake.setAttribute('aria-label', st.cut ? s.none : `${s.take}. ${s.takeH}`)
    // the wrapper one was on is done with: on to the other one, or to the words. Never to the bowl, where Enter takes a third
    if (on?.hidden) {
      const next = bMine.find((b) => !b.hidden)
      if (next) next.focus({ preventScroll: true })
      else {
        const w = $('.k-words')
        w.tabIndex = -1
        w.focus({ preventScroll: true })
      }
    }
  }

  /** By keyboard, the same hand goes and does it. */
  const takeAuto = (b: Bit) => {
    if (busy || !bits.includes(b)) return
    if (st.cut) {
      say(s.push)
      const a = Math.atan2(b.y, b.x)
      b.vx += Math.cos(a) * 0.05
      b.vy += Math.sin(a) * 0.05
      return
    }
    busy = true
    const bx = cx + b.x * R
    const by = cy + b.y * R
    const [nx, ny] = seat(Math.min(1, st.mine.length))
    const t = tl()
    const d = reduced ? 0.01 : 0.6
    t.to(me, { x: bx, y: by, duration: d, ease: 'power2.inOut' }).to(me, { p: 1, duration: d * 0.3 }).call(() => {
      me.held = b.kind
      remove(b)
      refill(b)
    })
    t.to(me, { x: nx, y: ny, duration: d * 1.3, ease: 'power1.inOut', onUpdate() {
      if (me.held !== null && !out && !inBowl(me.x, me.y, 0.98)) {
        crossed()
        if (st.cut || third) t.kill()
      }
    }, onComplete() {
      if (st.cut || third) return
      busy = false
      if (!out) crossed()
      if (!st.cut && !third) land()
    } }).to(me, { p: 0, duration: 0.2 })
  }

  // ------------------------------------------------------------- pointer
  const pos = (e: PointerEvent): [number, number] => {
    const q = stage.getBoundingClientRect()
    return [e.clientX - q.left, e.clientY - q.top]
  }
  const seatAt = (x: number, y: number) => {
    for (let i = 0; i < 2; i++) {
      const [a, b] = seat(i)
      if (st.mine[i] && st.mine[i].step !== 'laid' && Math.abs(x - a) < nap.s * 0.52 && Math.abs(y - b) < nap.s * 0.25) return i
    }
    return -1
  }
  let touch = false
  const move = (e: PointerEvent) => {
    touch = e.pointerType !== 'mouse'
    const [x, y] = pos(e)
    keys = false
    pointer = true
    const off = touch && me.held !== null ? 46 : 0
    if (busy && !st.cut) return
    if (!busy || st.cut) (me.x = x), (me.y = y - off)
    if (st.cut) return void (phone || (me.x = Math.max(x, textEnd() + 50 * hs)))
    if (grab) {
      grab.far = Math.max(grab.far, Math.hypot(x - grab.x, y - grab.y))
      if (grab.what === 'pull') {
        const k = Math.min(1, Math.abs(x - grab.x0) / (nap.s * 0.5))
        if (Math.floor(k * 6) !== Math.floor(un[grab.i] * 6)) crinkle(0.5)
        un[grab.i] = k
        if (k >= 1) {
          const i = grab.i
          grab = null
          me.p = 0
          opened(i)
        }
      } else if (grab.what === 'flat') flatAt[grab.i] = { x, y }
      else if (grab.what === 'gem') Object.assign(gem[grab.i], { x, y })
      if (me.held !== null && !out && !inBowl(me.x, me.y)) crossed()
      return
    }
    const h = inBowl(x, y) ? over(x, y) : null
    if (h !== hover) {
      hover = h
      if (h && !touch) {
        clack(1500 + (h.kind % 5) * 160)
        if (Math.abs(h.vx) + Math.abs(h.vy) < 0.05) smell(h)
      } else if (!h) smell(null)
    }
  }
  const smellEl = $('.k-smell')
  const smell = (b: Bit | null) => {
    smellEl.textContent = b && !st.cut ? KINDS[b.kind].smell[L] : ''
  }
  const down = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('a, button') || e.button) return
    move(e)
    const [x, y] = pos(e)
    if (busy) return
    if (st.cut) {
      if (inBowl(x, y)) say(s.push)
      return
    }
    const i = seatAt(x, y)
    if (inBowl(x, y)) {
      const b = over(x, y)
      if (!b) return
      e.preventDefault()
      me.held = b.kind
      out = false
      remove(b)
      refill(b)
      hover = null
      smell(b)
      grab = { what: 'sweet', i: -1, x0: x, far: 0, x, y }
      me.p = 1
      crinkle(0.5)
    } else if (i >= 0) {
      const m = st.mine[i]
      if (m.step === 'eaten' && !ready()) return
      e.preventDefault()
      grab = { what: m.step === 'wrapped' ? 'pull' : m.step === 'bare' ? 'gem' : 'flat', i, x0: x, far: 0, x, y }
      if (m.step === 'bare') Object.assign(gem[i], { x, y, on: true })
      if (m.step === 'eaten') flatAt[i] = { x, y }
      me.p = 1
    } else if (Math.abs(x - nt.x) < nt.w / 2 && Math.abs(y - nt.y) < nt.h / 2) {
      tl().to(mood, { peel: 1, duration: 0.35, ease: 'power2.out' }).to(mood, { peel: 0, duration: 0.25, ease: 'power4.in' }).call(() => crinkle(0.7))
      say(s.tape)
      return
    } else return
    try { stage.setPointerCapture(e.pointerId) } catch { /* a pen that is already gone */ }
  }
  const up = () => {
    const q = grab
    grab = null
    if (!q || st.cut) return
    me.p = 0
    if (q.what === 'sweet') {
      if (me.held === null) return
      if (out) return land()
      if (q.far < 8) {
        // a tap: the hand does the rest
        const b = { ...bit(me.held, (me.x - cx) / R, (me.y - cy) / R, 3) }
        bits.push(b)
        me.held = null
        return takeAuto(b)
      }
      // let go inside the bowl: it never left
      bits.push(bit(me.held, ((me.x - cx) / R) * 0.9, ((me.y - cy) / R) * 0.9, 3))
      me.held = null
      clack()
    } else if (q.what === 'pull') {
      if (q.far < 8) nextStep(q.i)
      else tl().to(un, { [q.i]: 0, duration: 0.3 })
    } else if (q.what === 'gem') {
      gem[q.i].on = false
      eat(q.i)
    } else if (q.what === 'flat') {
      const p = flatAt[q.i]!
      flatAt[q.i] = null
      if (q.far < 8 || Math.hypot(p.x - nap.x, p.y - nap.y) > nap.s * 0.7) lay(q.i, p.x, p.y)
    }
  }
  const leave = () => {
    pointer = false
    hover = null
    smell(null)
  }
  // the focus the page moves to the words is ringed for the keyboard, not after a click
  stage.addEventListener('keydown', () => root.classList.add('is-keys'))
  stage.addEventListener('pointerdown', () => root.classList.remove('is-keys'))
  stage.addEventListener('pointermove', move)
  stage.addEventListener('pointerdown', down)
  stage.addEventListener('pointerup', (e) => { up(); if (e.pointerType !== 'mouse') leave() })
  stage.addEventListener('pointercancel', () => { up(); leave() })
  stage.addEventListener('pointerleave', () => { if (!grab) leave() })
  bMine.forEach((b, i) => b.addEventListener('click', () => nextStep(i)))
  bTake.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!d) return
    e.preventDefault()
    keys = true
    const tops = bits.filter((b) => b.z >= 1)
    picked = (picked + d + tops.length) % tops.length
    hover = tops[picked]
    smell(hover)
    clack()
  })
  bTake.addEventListener('focus', () => {
    if (pointer) return
    keys = true
    hover = bits.filter((b) => b.z >= 1)[picked] ?? null
    if (!busy) smell(hover)
  })
  bTake.addEventListener('blur', () => { keys = false; hover = null; smell(null) })
  bTake.addEventListener('click', () => {
    // the one chosen last time has left the bowl: the hand goes to the next one on top, not to where that one was
    if (!hover || !bits.includes(hover)) {
      const tops = bits.filter((b) => b.z >= 1)
      hover = tops[picked % tops.length] ?? bits.at(-1)!
    }
    const b = hover
    smell(null)
    takeAuto(b)
  })
  again.addEventListener('click', () => {
    day++
    const h = again.querySelectorAll('i')
    if (!reduced) gsap.fromTo(h, { rotate: 0 }, { rotate: (i: number) => (i ? 8640 : 720), duration: 1.6 / PACE, ease: 'power2.inOut' })
    for (let i = 0; i < 12; i++) hush({ f: 2600, q: 5, dur: 0.03, vol: 0.08, at: i * 0.11 })
    busy = true
    later(reduced ? 200 : 1600, () => {
      const c = !!st.cut
      const off = !!st.cut?.fake
      if (c) (fake = true), setNote('330.fake', true)
      me.dress = fake ? FAKE : YOU
      st = { at: 0, mine: [] }
      save()
      setNote('330.row', [])
      rows[2] = []
      rows[3] = []
      mineLaid = [null, null]
      un.fill(0)
      bits.filter((b) => KINDS[b.kind].late).forEach((b) => (b.kind = draw()))
      Object.assign(mood, { hollow: 0, card: 0, thanks: 0, gap: 0, lamp: 0.94 })
      root.classList.remove('is-cut')
      again.hidden = true
      $('.k-when').hidden = true
      busy = false
      say(off ? s.back3 : c ? s.back : s.back2)
      label()
      bTake.focus({ preventScroll: true })
      later(3000, () => visit(1, 0, 2))
    })
  })
  const st8 = stuck(() => {
    if (st.cut) return
    const m = st.mine
    say(!m.length ? s.hint[0] : m.some((q) => q.step === 'wrapped') ? s.hint[1] : m.some((q) => q.step === 'bare') ? s.hint[2] : ready() && !st.end ? s.hint[3] : s.still)
    if (!m.length) visit(2, 0, 3)
  }, { after: 16, times: 3 })
  ctx.onEnd(() => st8.stop())

  // ------------------------------------------------------------- drawing
  /** wrist x, y and the turn of a hand whose arm goes to its anchor */
  const pose = (a: Arm): [number, number, number] => {
    const rot = Math.atan2(a.ay - a.y, a.ax - a.x) - Math.PI / 2 + 0.2
    const c = Math.cos(rot)
    const q = Math.sin(rot)
    return [a.x + (28 * c - 132 * q) * hs, a.y + (28 * q + 132 * c) * hs, rot]
  }
  const sprite = (c: HTMLCanvasElement, x: number, y: number, rot: number, k: number, shadow = 0) => {
    g.save()
    g.translate(x, y)
    g.rotate(rot)
    if (shadow) {
      g.rotate(-rot)
      g.translate(shadow * 0.5, 3 + shadow * 0.7)
      g.rotate(rot)
      g.drawImage(shadeOf(c), (-SW / 2 - 20) * k, (-SH / 2 - 20) * k, (SW + 40) * k, (SH + 40) * k)
      g.restore()
      g.save()
      g.translate(x, y)
      g.rotate(rot)
    }
    g.drawImage(c, (-SW / 2) * k, (-SH / 2) * k, SW * k, SH * k)
    g.restore()
  }
  const arm = (a: Arm) => {
    if (a === me && mood.itch) a = { ...a, x: a.x + Math.sin(performance.now() / 38) * 4 * mood.itch }
    const [wx, wy, rot] = pose(a)
    if (a.held !== null) sprite(spr(a.held).whole, a.x, a.y + 4, rot + 0.5, sc * 1.05, 12)
    if (a.flat !== null) sprite(spr(a.flat).flat, a.x, a.y, 0.1, row.k, 6)
    const arr = Math.atan2(a.ay - wy, a.ax - wx) - Math.PI / 2
    g.save()
    g.translate(wx, wy)
    g.rotate(arr)
    drawSleeve(g, a.dress, Math.hypot(a.ax - wx, a.ay - wy), hs, false)
    g.restore()
    g.save()
    g.translate(a.x, a.y)
    g.rotate(rot)
    drawHand(g, a.dress, a.p, hs)
    g.restore()
  }
  const noteArt = () => {
    g.save()
    g.translate(nt.x, nt.y)
    g.rotate(nt.r)
    const { w, h } = nt
    g.save()
    g.shadowColor = 'rgb(0 20 14 / 0.6)'
    g.shadowBlur = 16 * dpr
    g.shadowOffsetY = 6 * dpr
    const p = mood.peel
    const paper = new Path2D(`M${-w / 2} ${-h / 2}L${w / 2} ${-h / 2 + 2}L${w / 2 + 1} ${h / 2 - 44 * p}L${w / 2 - 60 * p} ${h / 2 + 1}L${-w / 2 - 1} ${h / 2 - 1}z`)
    g.fillStyle = '#f7f1df'
    g.fill(paper)
    g.restore()
    const f = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2)
    f.addColorStop(0, 'rgb(255 255 255 / 0.5)')
    f.addColorStop(1, 'rgb(150 120 80 / 0.16)')
    g.fillStyle = f
    g.fill(paper)
    if (p > 0) {
      g.fillStyle = '#dcd2b6'
      g.fill(new Path2D(`M${w / 2 + 1} ${h / 2 - 44 * p}L${w / 2 - 60 * p} ${h / 2 + 1}L${w / 2 - 46 * p} ${h / 2 - 34 * p}z`))
    }
    g.strokeStyle = '#27336e'
    const z = phone ? 9.4 : 13.6
    const y0 = -h / 2 + z * 2.35
    s.note.forEach((q, i) => write(g, q, -w / 2 + (phone ? 16 : 22) + i * 5, y0 + i * z * 2.08, z, 1, 1.55))
    if (mood.thanks > 0) {
      g.strokeStyle = '#a3243f'
      write(g, s.thanks, w * (phone ? -0.02 : 0.02), h / 2 - (phone ? 8 : 13), z * 0.9, mood.thanks, 1.6)
    }
    // the tape, half on the steel
    g.save()
    g.translate(phone ? -w * 0.1 : -w * 0.3, -h / 2)
    g.rotate(-0.12)
    g.fillStyle = 'rgb(255 250 220 / 0.42)'
    g.fillRect(-34, -15, 68, 30)
    g.fillStyle = 'rgb(255 255 255 / 0.3)'
    g.fillRect(-34, -15, 68, 5)
    g.restore()
    g.restore()
  }
  const card = () => {
    if (!mood.card || !st.cut) return
    const [x, y] = phone ? [row.x + 22, row.y + 4 * row.dy + 8] : [row.x, row.y + 4 * row.dy]
    g.save()
    g.translate(x, y)
    g.rotate(-0.06)
    g.globalAlpha = Math.min(1, mood.card * 4)
    const k = phone ? 0.58 : 1
    g.scale(k, k)
    g.shadowColor = 'rgb(0 20 14 / 0.6)'
    g.shadowBlur = 14 * dpr
    g.shadowOffsetY = 5 * dpr
    g.fillStyle = '#ffd84d'
    g.fillRect(-70, -62, 140, 124)
    g.shadowColor = 'transparent'
    g.fillStyle = 'rgb(160 110 0 / 0.16)'
    g.fillRect(-70, -62, 140, 18)
    g.strokeStyle = '#27336e'
    const lines = [...s.card, `${s.at} ${clock()}`]
    lines.forEach((q, i) => write(g, q, -56, -16 + i * 29, 12.5, Math.max(0, Math.min(1, mood.card * 3 - i)), 1.7))
    g.restore()
  }

  let t0 = performance.now()
  let raf = 0
  let seen = true
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting }, { threshold: 0 })
  io.observe(stage)
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - t0) / 1000)
    t0 = now
    if (!seen || document.hidden) return
    if (!pointer && !busy && !keys) {
      const q = rest()
      const k = reduced ? 1 : 1 - Math.exp(-dt * 5)
      me.x += (q.x - me.x) * k
      me.y += (q.y - me.y) * k
      if (Math.hypot(q.x - me.x, q.y - me.y) > 0.5) dirty = true
    }
    me.ax += (W * 0.5 * 0.3 + me.x * 0.7 + 90 * hs - me.ax) * (reduced ? 1 : 1 - Math.exp(-dt * 9))
    me.ay = H + 330 * hs
    // sweets give way under the hand, more under a sleeve
    let moving = false
    const push = st.cut ? 0.34 : 0.13
    const px = (me.x - cx) / R
    const py = (me.y - cy) / R
    for (const b of bits) {
      if (pointer && Math.hypot(px, py) < 1.05) {
        const dx = b.x + b.ox - px
        const dy = b.y + b.oy - py
        const d = Math.hypot(dx, dy) + 0.001
        if (d < push) (b.vx += (dx / d) * (push - d) * (st.cut ? 7 : 1.6) * dt), (b.vy += (dy / d) * (push - d) * (st.cut ? 7 : 1.6) * dt)
      }
      b.vx += -b.ox * 26 * dt
      b.vy += -b.oy * 26 * dt
      b.vx *= Math.exp(-dt * 7)
      b.vy *= Math.exp(-dt * 7)
      b.ox += b.vx * dt * 9
      b.oy += b.vy * dt * 9
      const far = Math.hypot(b.x + b.ox, b.y + b.oy)
      if (far > 0.76) (b.ox *= 0.8), (b.oy *= 0.8)
      const u = b === hover ? 1 : 0
      b.up += (u - b.up) * (reduced ? 1 : 1 - Math.exp(-dt * 14))
      if (Math.abs(b.vx) + Math.abs(b.vy) > 0.002 || Math.abs(u - b.up) > 0.01) moving = true
    }
    lamp += (mood.lamp - lamp) * (reduced ? 1 : 1 - Math.exp(-dt * 3))
    const shine = bits.some((b) => KINDS[b.kind].late)
    if (!(moving || dirty || pointer || busy || other || drop || shine || grab || mood.wash > 0 || all.some((t) => t.isActive()))) return
    dirty = false
    paint(now)
  }
  const paint = (now: number) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.drawImage(wood, 0, 0, W, H)
    g.save()
    g.translate(nap.x, nap.y)
    g.rotate(-0.04)
    napkin(g, nap.s)
    g.restore()
    // the row, and the place left in it
    rows.forEach((q, i) => q.forEach((k, j) => sprite(spr(k).flat, ...slot(i, j), (i * 7 + j * 3) % 5 * 0.05 - 0.1, row.k, 4)))
    if (!st.cut) for (let j = 0; j < 2; j++) {
      const [x, y] = slot(4, j)
      if (mineLaid[j] !== null && mineLaid[j]! >= 0) sprite(spr(mineLaid[j]!).flat, x, y, j * 0.08 - 0.04, row.k, 4)
      else if (mineLaid[j] === null && !st.end) {
        g.save()
        g.translate(x, y)
        g.globalAlpha = 0.28 + mood.gap * (0.6 + Math.sin(now / 420) * (reduced ? 0 : 0.12))
        g.strokeStyle = '#bff0d2'
        g.lineWidth = 1.6
        g.setLineDash([5, 5])
        g.strokeRect(-76 * row.k, -68 * row.k, 152 * row.k, 136 * row.k)
        g.restore()
      }
    }
    g.drawImage(bowl, cx - R * 1.5, cy - R * 1.5, R * 3, R * 3)
    g.save()
    g.beginPath()
    g.arc(cx, cy, R * 0.93, 0, 7)
    g.clip()
    for (const b of bits) {
      const l = KINDS[b.kind].late
      const lift = 1 + b.up * 0.12 + (l && !reduced ? Math.sin(now / 700 + b.r) * 0.015 : 0)
      const k = sc * lift * (0.55 + 0.45 * b.grow) * (0.86 + b.z * 0.05)
      const x = cx + (b.x + b.ox) * R
      const y = cy + (b.y + b.oy) * R - b.up * 6
      if (l) {
        g.save()
        g.globalCompositeOperation = 'screen'
        const q = g.createRadialGradient(x, y, 0, x, y, R * 0.42)
        q.addColorStop(0, `color-mix(in oklab, ${KINDS[b.kind].look.gem} 70%, transparent)`)
        q.addColorStop(1, 'transparent')
        g.globalAlpha = (0.55 + (reduced ? 0 : Math.sin(now / 900 + b.r) * 0.18)) * b.grow
        g.fillStyle = q
        g.fillRect(x - R * 0.42, y - R * 0.42, R * 0.84, R * 0.84)
        g.restore()
      }
      g.globalAlpha = Math.min(1, b.grow * 2)
      sprite(spr(b.kind).whole, x, y, b.r + b.ox * 1.5 + (l && !reduced ? Math.sin(now / 1600 + b.r) * 0.06 : 0), k, 5 + b.up * 9)
      g.globalAlpha = 1
      // what lies deeper gets less light
      if (b === hover && keys) {
        g.strokeStyle = '#fff'
        g.lineWidth = 3
        g.beginPath()
        g.arc(x, y, R * 0.2, 0, 7)
        g.stroke()
      }
    }
    g.restore()
    noteArt()
    card()
    // your two
    st.mine.forEach((m, i) => {
      if (drop?.i === i) return
      const [x, y] = seat(i)
      const k = napSc()
      const a = spr(m.kind)
      if (m.step === 'wrapped') {
        const u = un[i]
        g.save()
        g.translate(x, y)
        g.rotate(-0.05 + i * 0.09)
        for (const [c, d] of [[a.left, -1], [a.right, 1]] as const) {
          g.save()
          g.translate(d * u * 30 * k, 0)
          const w = Math.cos(u * Math.PI * 3)
          g.scale(1, Math.sign(w || 1) * Math.max(0.24, Math.abs(w)))
          g.shadowColor = 'rgb(60 30 30 / 0.4)'
          g.shadowBlur = 8 * dpr
          g.shadowOffsetY = 4 * dpr
          g.drawImage(c, (-SW / 2) * k, (-SH / 2) * k, SW * k, SH * k)
          g.restore()
        }
        g.shadowColor = 'rgb(60 30 30 / 0.45)'
        g.shadowBlur = 10 * dpr
        g.shadowOffsetY = 5 * dpr
        g.scale(1 + u * 0.08, 1 - u * 0.05)
        g.drawImage(a.body, (-SW / 2) * k, (-SH / 2) * k, SW * k, SH * k)
        g.restore()
      } else if (m.step !== 'laid') {
        if (!flatAt[i]) sprite(a.flat, x, y, 0.06 - i * 0.1, k * 0.66, 3)
        if (m.step === 'bare' && !gem[i].on) sprite(a.gem, x, y, 0.3, k * 0.72, 5)
      }
      if (gem[i].on) sprite(a.gem, gem[i].x, gem[i].y, 0.3, k * 0.72, 9)
      if (flatAt[i]) sprite(a.flat, flatAt[i]!.x, flatAt[i]!.y, 0.1, row.k * 1.1, 9)
    })
    if (drop) sprite(spr(drop.kind).whole, drop.x, drop.y, 0.1, napSc(), 10)
    if (mood.wash > 0) {
      g.save()
      g.globalCompositeOperation = 'soft-light'
      g.globalAlpha = mood.wash
      g.fillStyle = washC
      g.fillRect(0, 0, W, H)
      g.restore()
    }
    // the hand that stayed
    if (st.cut) {
      const { x, y, rot, kind } = st.cut
      const q = mood.settle
      const hx = cx + x * R
      const hy = cy + y * R + q * 10
      sprite(spr(kind).whole, hx, hy + 4, rot + 0.5, sc * 1.05, 12 - q * 8)
      g.save()
      g.translate(hx, hy)
      g.rotate(rot)
      g.scale(1.03 - q * 0.03, 1.03 - q * 0.03)
      drawHand(g, st.cut.fake ? FAKE : YOU, st.cut.fake ? 0.35 : 1, hs)
      g.restore()
    }
    g.save()
    g.globalAlpha = lamp
    g.drawImage(dark, 0, 0, W, H)
    g.restore()
    if (other) arm(other)
    if (!st.cut) arm(me)
    else {
      const [wx, wy, rot] = pose(me)
      const k = mood.hollow
      const jit = mood.itch ? Math.sin(now / 38) * 5 * mood.itch : 0
      const x = wx + (me.x - wx) * k + jit
      const y = wy + (me.y - wy) * k
      g.save()
      g.translate(x, y)
      g.rotate(rot * (1 - k) + (Math.atan2(me.ay - y, me.ax - x) - Math.PI / 2) * k)
      drawSleeve(g, YOU, Math.hypot(me.ax - x, me.ay - y), hs, true)
      g.restore()
    }
  }

  size()
  const ro = new ResizeObserver(() => { size(); paint(performance.now()) })
  ro.observe(stage)
  Object.assign(me, rest())
  me.ax = me.x + 90
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
  })
  st.mine.forEach((m, i) => {
    if (m.step !== 'wrapped') un[i] = 1
    if (m.step === 'laid') mineLaid[mineLaid[0] === null ? 0 : 1] = m.kind
  })
  root.classList.toggle('is-cut', !!st.cut)
  label()
  raf = requestAnimationFrame(frame)
  if (st.cut || st.end) {
    say(st.cut ? (st.cut.fake ? s.fake[2] : s.cut[1]) : s.end)
    finish(false)
    if (st.end) mood.lamp = 0.86
    if (st.cut) later(45000, itch)
  } else if (!st.at) {
    if (!sayEl.textContent) say(s.start)
    later(2600, () => visit(0, 1, 2))
    later(30000, () => visit(1, 0, 3))
  } else {
    say(st.mine.length === 2 ? s.got[1] : s.got[0])
    if (ready()) mood.gap = 1
  }
  if (st.mine.length >= 2 && !st.cut) later(2500, tempt), later(7000, tempt)
}

const HERE = [
  { en: 'Take sweets from the bowl, unwrap them and eat them. Read the note first.', 'pt-BR': 'Pegue doces da tigela, abra o papel e coma. Leia o bilhete antes.' },
  { en: 'Drag a sweet out of the bowl, pull the wrapper to one side, touch the sweet to eat it, and leave the wrappers in the row.', 'pt-BR': 'Arraste um doce para fora da tigela, puxe o papel para o lado, toque no doce para comer e deixe os papéis na fila.' },
  { en: 'By keyboard: Tab to the bowl, arrows choose, Enter takes. Tab again to unwrap and eat.', 'pt-BR': 'No teclado: Tab até a tigela, setas escolhem, Enter pega. Tab de novo para abrir e comer.' },
]
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '330',
    body: (L) => {
      const s = T[L]
      return `<section class="k-stage" aria-labelledby="k-h">
        <canvas class="k-cv" aria-hidden="true"></canvas>
        <div class="k-pad k-pad-b"></div><div class="k-pad k-pad-n"></div>
        <div class="k-words"><h1 id="k-h">${s.title}</h1><p class="k-id">SCP-330</p><p class="sr-only">${s.noteL}</p>
          <p class="k-say" role="status"></p><p class="k-taste" role="status"></p><p class="k-when" hidden></p>
          <button type="button" class="k-again" hidden><span class="k-ck" aria-hidden="true"><i></i><i></i></span>${s.again}</button></div>
        <p class="k-smell" role="status"></p>
        <button type="button" class="k-hot k-take" aria-label="${s.take}"></button>
        <button type="button" class="k-hot k-mine" hidden></button><button type="button" class="k-hot k-mine" hidden></button>
      </section>`
    },
    mount,
    scene: (c, out, noise) => {
      // an office after hours: air in a duct, a lamp that hums, a clock two rooms away
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 260
      g.gain.value = 0.05
      n.connect(f).connect(g).connect(out)
      n.start()
      const o = c.createOscillator()
      const h = c.createGain()
      o.frequency.value = 120
      h.gain.value = 0.006
      o.connect(h).connect(out)
      o.start()
      let k = 0
      const t = window.setInterval(() => hush({ f: k++ % 2 ? 2100 : 1700, q: 9, dur: 0.03, vol: 0.018, pan: -0.6 }), 1000)
      return { nodes: [n, o], end: () => clearInterval(t) }
    },
    file: {
      about: [
        { en: 'A small round steel bowl with sweets in it, each in its own wrapper. How many there are changes. A handwritten note taped to the side asks people to take no more than two.', 'pt-BR': 'Uma tigela redonda de aço, pequena, com doces embrulhados um a um. A quantidade muda. Um bilhete escrito à mão, colado do lado, pede que ninguém pegue mais de dois.' },
        { en: 'Whoever takes a third loses both hands at the wrist, at once. No tool marks are found. Taking it from far away, with a machine, ends the same way.', 'pt-BR': 'Quem pega o terceiro perde as duas mãos na altura do punho, na hora. Não há marca de ferramenta. Pegar de longe, com uma máquina, termina igual.' },
        { en: 'The note cannot be removed or covered, and nobody manages not to read it. After 24 hours the count goes back to zero.', 'pt-BR': 'O bilhete não sai, não dá para cobrir, e ninguém consegue deixar de ler. Depois de 24 horas a conta volta ao zero.' },
      ],
      contain: [
        { en: 'Secure storage. Level 2 clearance to reach the bowl or anything in it. When it is not being tested it stays in Dr. Kondraki’s office.', 'pt-BR': 'Guardada em local seguro. É preciso nível 2 para chegar à tigela ou ao que há nela. Fora dos testes, fica na sala do Dr. Kondraki.' },
        { en: 'No more than two sweets come out at any time, except in exposure tests.', 'pt-BR': 'Não se tiram mais de dois doces por vez, a não ser nos testes de exposição.' },
      ],
    },
    ours: { en: 'The flavours, the row of wrappers, the people who pass by, the thanks on the note and how soon the new hand is ready are SCPVerse creations. In the file, a person with two artificial hands took three: nothing was cut, and the itch stopped when the hands came off.', 'pt-BR': 'Os sabores, a fila de papéis, as pessoas que passam, o obrigado no bilhete e a rapidez com que a mão nova fica pronta são criação do SCPVerse. Na ficha, uma pessoa com duas próteses pegou três: nada foi cortado, e a coceira parou quando ela tirou as mãos.' },
  })
}
