// SCP-2800: a man with saguaro spines who keeps asking if there is something he can do. In the file the answer is no.
// Here whoever comes in lights his sun and says yes. The break room has run out of pins: hold, and his arm bristles and
// catches a notice; let go over the cork, and the spines stay there. They never go back in, they only fall, so nobody
// can shake his hand until he has dropped every one.
import './style.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { Time } from '../../ui/scene-time'
import { armSpines, blob, bodySpines, clamp, daniel, dots, INK, lerp, line, pot, REACH, rnd, rute, SH, shape, type Pose, type Spine, type V } from './art'
import { drawBlades, paintCopa, paintCounter, paintRoom, place, type Place } from './place'
import { ABOUT, ASKS, CONTAIN, HERE, NOTES, OURS, SAY, signature, signWide, T, WARN, type Say, type Who } from './lines'

type Step = 'dark' | 'ask' | 'work' | 'back' | 'slip' | 'morn'
/** Where a paper hangs: its middle, inside the cork, 0..1. */
interface Pin { id: string; x: number; y: number; r: number }
interface State { step: Step; week: number; pins: Pin[] }
let left: { s: State; at: number } | null = null

interface Paper { id: string; text: Text; x: number; y: number; r: number; w: number; h: number; is: 'air' | 'held' | 'pin' | 'away'; ph: number; vy: number; since: number; rows?: string[] }
interface Bit { x: number; y: number; vx: number; vy: number; a: number; va: number; l: number }
const TINT = ['#fff8e6', '#ffd9e0', '#fff0a8', '#d4efe2', '#fff8e6']
const FACE = "'Sofia Sans Extra Condensed', 'Sofia Sans', sans-serif"

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.cm')
  const cv = $<HTMLCanvasElement>('.cm-cv')
  const g = cv.getContext('2d')!
  const handB = $<HTMLButtonElement>('.cm-hand')
  const cordB = $<HTMLButtonElement>('.cm-cord')
  const yesB = $<HTMLButtonElement>('.cm-yes')
  const moreB = $<HTMLButtonElement>('.cm-more')
  const pots = [...main.querySelectorAll<HTMLButtonElement>('.cm-pot')]
  const talkP = $('.cm-b')
  const slipP = $('.cm-slip')
  const sr = $('.cm-sr')
  const tm = new Time()
  const kept = getNote<{ week: number; pins: Pin[] } | null>('2800.board', null)
  const S: State = left && performance.now() - left.at < 500 ? left.s : kept?.pins ? { step: 'morn', week: Number(kept.week) || 0, pins: kept.pins } : { step: 'dark', week: 0, pins: [] }
  left = null

  // ------------------------------------------------ the place
  let o: Place
  let where: 'room' | 'copa' | 'near' = S.step === 'dark' || S.step === 'ask' ? 'room' : S.step === 'morn' ? 'near' : 'copa'
  const under = document.createElement('canvas')
  const over = document.createElement('canvas')
  let dpr = 1
  const px = (v: number) => `${v.toFixed(1)}px`
  const spot = (e: HTMLElement, x: number, y: number, w: number, h: number) => Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(h) })
  const build = () => {
    const W = stage.clientWidth
    const H = stage.clientHeight
    o = place(W, H, where)
    dpr = Math.min(2, window.devicePixelRatio || 1)
    for (const c of [cv, under, over]) (c.width = Math.round(W * dpr)), (c.height = Math.round(H * dpr))
    const a = under.getContext('2d')!
    const b = over.getContext('2d')!
    a.setTransform(dpr, 0, 0, dpr, 0, 0)
    b.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (where === 'room') paintRoom(a, o)
    else paintCopa(a, o), paintCounter(b, o)
    spot(handB, o.P.x, o.P.y, o.P.w, o.P.h)
    const [cx, cy] = o.lamp.hand
    spot(cordB, cx - 34, o.lamp.y + o.lamp.r * 0.8, 68, cy - o.lamp.y - o.lamp.r * 0.8 + 26)
    pots.forEach((p, i) => spot(p, o.pots[i][0] - (o.tall ? 24 : 38), o.pots[i][1] - 56 * o.u * 0.92, o.tall ? 48 : 76, 56 * o.u * 0.92 + 6))
    stage.style.setProperty('--py', px(o.P.y))
    papers.forEach(size)
    placePins()
  }

  // ------------------------------------------------ what moves: where each thing is, and where it is going
  const now = { up: 0, slump: 1, mask: 0, cactus: 0, all: 0, arm: 0, lx: 0, ly: 0.4, ox: -27, oy: -69, lit: 0, night: 0, pull: 0, rhx: -30, rhy: -12, rfx: 10, rfy: -26, rlx: -0.6, w0: 0.9, w1: 0.9, bloom: 0, stride: 0, ruteY: 0 }
  const to = { ...now }
  const RATE: Partial<Record<keyof typeof now, number>> = { all: 26, arm: 26, lit: 2.6, night: 4, w0: 0.9, w1: 0.9, bloom: 1.6, pull: 16, slump: 4, stride: 12, up: 16, ruteY: 6 }
  let dir = 1
  let bx = 0
  const h = { x: 0, y: 0 }
  let mode: '' | 'catch' | 'free' = ''
  let on = false
  let pressed = false
  let want: V | null = null
  let grip = 1
  let walk = 0
  let turned = false
  let stuckOn: Paper | null = null
  let lids = 1
  let mouth: Pose['mouth'] = 'flat'
  let rMouth: 'smile' | 'open' | 'flat' = 'smile'
  let sway = [0, 0]
  let blades = 0.4
  let shakeAt = 0
  const papers: Paper[] = []
  const bits: Bit[] = []
  const tocs: { x: number; y: number; t: number }[] = []
  const drive = { x: 0, y: 0 }

  const pose = (): Pose => ({
    up: now.up, slump: now.slump, walk, stride: now.stride, hand: [((h.x - bx) / o.u) * dir, (h.y - o.floor) / o.u], other: [now.ox, now.oy - now.up], arm: now.arm, all: now.all,
    look: [now.lx * dir, now.ly], mouth, lids, mask: now.mask, back: turned, cactus: now.cactus,
  })
  /** Where the end of the arm really is: a wish out of reach stays a wish. */
  const real = (): V => {
    const s: V = [bx + SH[0] * dir * o.u, o.floor + (SH[1] - now.up + now.slump * 5) * o.u]
    const d = Math.hypot(h.x - s[0], h.y - s[1])
    const k = Math.min(1, (REACH * o.u) / (d || 1))
    return [s[0] + (h.x - s[0]) * k, s[1] + (h.y - s[1]) * k]
  }
  const rest = (): V => [bx + dir * 28 * o.u, o.floor - (69 + now.up - now.slump * 3) * o.u]
  const range = (): V => [o.P.x + 34 * o.u, where === 'room' ? o.W * 0.6 : o.tall ? o.rute[0] - 46 * o.u : o.counter[0] - 26 * o.u]

  // ------------------------------------------------ paper
  const wrap = (p: Paper) => {
    const ask = p.id[0] === 'a'
    g.font = `700 ${o.tall ? (ask ? 16 : 17) : ask ? 19 : 21}px ${FACE}`
    const words = p.text[L].split(' ')
    const rows: string[] = []
    let r = ''
    for (const w of words) {
      const q = r ? `${r} ${w}` : w
      if (g.measureText(q).width > p.w - 18 && r) rows.push(r), (r = w)
      else r = q
    }
    p.rows = [...rows, r]
  }
  const size = (p: Paper) => {
    const ask = p.id[0] === 'a'
    ;[p.w, p.h] = ask ? o.ask : p.id === 'who' ? [o.note[0] + 24, o.note[1] + 14] : o.note
    wrap(p)
  }
  const make = (id: string, text: Text, is: Paper['is']): Paper => {
    const p: Paper = { id, text, is, x: 0, y: 0, r: 0, w: 90, h: 62, ph: rnd(papers.length * 5 + S.week) * 6.3, vy: 0, since: 0 }
    papers.push(p)
    size(p)
    return p
  }
  const placePins = () => {
    for (const q of S.pins) {
      const p = papers.find((p) => p.id === q.id)
      if (p?.is === 'pin') (p.x = o.board.x + clamp(q.x * o.board.w, p.w / 2 + 6, o.board.w - p.w / 2 - 6)), (p.y = o.board.y + clamp((where === 'near' && o.tall && q.id[0] !== 'a' ? q.y * 0.85 - 0.06 : q.y) * o.board.h, p.h / 2 + 8, o.board.h - p.h / 2 - 8)), (p.r = q.r)
    }
  }
  const pinAt = (p: Paper, x: number, y: number) => {
    const b = o.board
    p.is = 'pin'
    S.pins = [...S.pins.filter((q) => q.id !== p.id), { id: p.id, x: (x - b.x) / b.w, y: (y - b.y) / b.h, r: clamp(p.r, -0.09, 0.09) }]
    papers.splice(papers.indexOf(p), 1)
    papers.unshift(p)
    // the newest hangs over the others
    papers.sort((a, c) => (a.is === 'pin' && c.is === 'pin' ? S.pins.findIndex((q) => q.id === a.id) - S.pins.findIndex((q) => q.id === c.id) : a.is === 'pin' ? -1 : c.is === 'pin' ? 1 : 0))
    placePins()
    sfx('impacto', { vol: 0.12, rate: 2.2 })
    note({ f: 640, to: 210, type: 'triangle', dur: 0.06, vol: 0.12 })
    hush({ f: 1900, q: 1.2, dur: 0.05, vol: 0.09 })
    cap(x2('spines going into cork', 'espinhos entrando na cortiça'))
    if (!reduced) tocs.push({ x: p.x + p.w * 0.42, y: p.y - p.h * 0.5, t: 0 })
    wake()
  }
  /** The emptiest piece of cork for something this big. */
  const free = (w: number, hh: number): V => {
    const b = o.board
    let best: V = [b.x + b.w / 2, b.y + b.h / 2]
    let low = Infinity
    const lowest = reachTop()
    for (let i = 0; i <= 14; i++) for (let j = 0; j <= 10; j++) {
      const x = b.x + 8 + w / 2 + ((b.w - 16 - w) * i) / 14
      const y = b.y + 10 + hh / 2 + ((b.h - 20 - hh) * j) / 10
      if (y < lowest) continue
      let c = Math.abs(x - b.x - b.w / 2) * 0.02 + Math.abs(y - b.y - b.h / 2) * 0.02
      for (const p of papers) if (p.is === 'pin') c += (p.id === 'who' ? 4 : p.id[0] === 'a' ? 10 : 1) * Math.max(0, (w + p.w) / 2 + 5 - Math.abs(x - p.x)) * Math.max(0, (hh + p.h) / 2 + 5 - Math.abs(y - p.y))
      // not behind the two heads of the last panel, nor over another request: his old notices can give way
      if (where === 'near') for (const [hx2, top, r] of [[o.rute[0], o.rute[1] - 94 * o.u, 21], [bx, o.floor - 194 * o.u, 18], [(o.pots[0][0] + o.pots[1][0]) / 2, o.pots[0][1] - 50 * o.u, 26]]) c += 30 * Math.max(0, w / 2 + r * o.u - Math.abs(x - hx2)) * Math.max(0, y + hh / 2 - top)
      if (c < low) (low = c), (best = [x, y])
    }
    return best
  }
  const reachTop = () => (where === 'near' ? 0 : o.floor - (147 + 12 + REACH) * o.u + 2)
  const inside = (p: Paper) => { const b = o.board; return p.x > b.x - 6 && p.x < b.x + b.w + 6 && p.y > b.y - 12 && p.y < b.y + b.h + 12 }
  const zone = () => {
    const b = o.board
    const y0 = Math.max(b.y + 26, reachTop() + 10)
    return { x0: o.P.x + (o.tall ? 58 : o.W * 0.15), x1: o.tall ? o.P.x + o.P.w - 58 : o.counter[0] - 40, y0, y1: o.tall ? Math.min(o.counter[1] - 150 * o.u * 0.5, o.floor - 92 * o.u) : o.floor - 90 * o.u }
  }
  const fly = (p: Paper, i: number) => {
    const z = zone()
    p.is = 'air'
    p.ph = i * 1.7 + 0.5
    p.since = 0
    if (!p.x) (p.x = lerp(z.x0, z.x1, 0.1 + i * 0.26)), (p.y = lerp(z.y0, z.y1, 0.75 - (i % 2) * 0.5))
  }
  const airSpot = (p: Paper, t: number): V => {
    const z = zone()
    const cx = (z.x0 + z.x1) / 2
    const cy = (z.y0 + z.y1) / 2
    return [cx + Math.sin(t * 0.23 + p.ph) * (z.x1 - z.x0) * 0.5, cy + Math.sin(t * 0.37 + p.ph * 2.3) * (z.y1 - z.y0) * 0.46]
  }

  // ------------------------------------------------ spines on the loose
  const world = (s: Spine): V => [bx + s.x * dir * o.u, o.floor + s.y * o.u]
  const shed = (list: Spine[], blow = 1) => {
    for (const [i, s] of list.entries()) {
      if (list.length > 60 && i % 2) continue
      const [x, y] = world(s)
      const a = dir > 0 ? s.a : Math.PI - s.a
      bits.push({ x, y, vx: Math.cos(a) * 90 * blow * (0.5 + Math.random()), vy: Math.sin(a) * 60 * blow - 20, a, va: (Math.random() - 0.5) * 14, l: s.l * o.u })
    }
    const n = Math.min(26, list.length)
    for (let i = 0; i < n; i++) note({ f: 2400 + Math.random() * 2600, type: 'triangle', dur: 0.035, vol: 0.011, at: 0.32 + Math.random() * (list.length > 60 ? 0.9 : 0.4), pan: (bx / o.W) * 1.4 - 0.7 })
    if (reduced) for (const b of bits.splice(0)) land(b, true)
  }
  /** On the floor they become part of the picture. */
  const land = (b: Bit, far = false) => {
    const a = under.getContext('2d')!
    const y = Math.min(o.floor + (Math.random() * 9 - 3) * (o.tall ? 1 : 1.6), o.P.y + o.P.h - 4)
    const x = b.x + (far ? (Math.random() - 0.5) * 30 * o.u : 0)
    if (where === 'near' || x < o.P.x + 6 || x > o.P.x + o.P.w - 6) return
    const r = (Math.random() - 0.5) * 0.7
    line(a, [[x, y], [x + Math.cos(r) * b.l, y + Math.sin(r) * b.l * 0.5]], INK, 0.95 * o.u * 0.9)
  }

  // ------------------------------------------------ the hand
  const bristle = () => {
    pressed = true
    if (mode === 'free') to.all = 1.35
    to.arm = 1
    hush({ f: 2600, to: 6800, q: 2, dur: 0.11, vol: 0.07, attack: 0.01 })
    cap(x2('spines coming out', 'espinhos saindo'))
    wake()
  }
  const held = () => papers.find((p) => p.is === 'held')
  let onGet: ((p: Paper) => void) | null = null
  let onPin: ((p: Paper) => void) | null = null
  let onFree: (() => void) | null = null
  const release = () => {
    if (!pressed) return
    pressed = false
    const p = held()
    const sp = armSpines(pose(), 1)
    if (mode === 'free') {
      to.all = now.all = to.arm = now.arm = 0
      shed([...sp, ...armSpines(pose(), -1), ...bodySpines(pose())], 1.3)
      onFree?.()
      return wake()
    }
    if (now.arm > 0.3) shed(sp.filter((_, i) => i % 2 === 0))
    to.arm = now.arm = 0
    if (p) {
      if (inside(p)) {
        pinAt(p, p.x, p.y)
        sr.textContent = T.pinned[L].replace('{t}', p.text[L])
        onPin?.(p)
      } else {
        p.is = 'air'
        p.since = 0
        sfx('papel', { vol: 0.3 })
        sr.textContent = T.fell[L]
        help.miss()
        if (!saidDrop) (saidDrop = true), tm.also(say('drop'))
      }
    }
    wake()
  }
  let saidDrop = false
  const reach = () => {
    if (!pressed || held() || mode !== 'catch') return
    const [hx, hy] = real()
    let best: Paper | null = null
    let near = 1e9
    for (const p of papers) {
      if (p.is !== 'air') continue
      const d = Math.hypot(p.x - hx, p.y - hy)
      if (Math.max(Math.abs(p.x - hx) - p.w / 2, Math.abs(p.y - hy) - p.h / 2) < 12 && d < near) (near = d), (best = p)
    }
    if (!best) return
    best.is = 'held'
    best.since = 0
    papers.splice(papers.indexOf(best), 1)
    papers.push(best)
    sfx('papel', { vol: 0.5, rate: 1.2 })
    note({ f: 900, to: 500, type: 'triangle', dur: 0.05, vol: 0.08 })
    sr.textContent = T.got[L].replace('{t}', best.text[L])
    help.ok()
    onGet?.(best)
  }

  // ------------------------------------------------ one step of time
  let t0 = 0
  let quiet = 0
  const step = (dt: number) => {
    t0 += dt
    let moving = false
    for (const k of Object.keys(now) as (keyof typeof now)[]) {
      const d = to[k] - now[k]
      if (!d) continue
      if (Math.abs(d) < 0.004) { now[k] = to[k]; continue }
      now[k] += d * (reduced && k !== 'arm' ? 1 : 1 - Math.exp(-dt * (RATE[k] ?? 9)))
      moving = true
    }
    // the arrows
    if (drive.x || drive.y) {
      const [x, y] = want ?? real()
      const v = o.H * 0.62 * dt
      want = [clamp(x + drive.x * v, o.P.x + 8, o.P.x + o.P.w - 8), clamp(y + drive.y * v, o.P.y + 70, o.floor - 30 * o.u)]
      on = true
      moving = true
    }
    const busyHand = on && want
    const [tx, ty] = busyHand ? want! : hold2 ?? rest()
    grip = busyHand ? Math.min(1, grip + dt * 5) : 0
    const k = busyHand ? Math.max(1 - Math.exp(-dt * 22), grip >= 1 ? 1 : 0) : reduced ? 1 : 1 - Math.exp(-dt * 9)
    if (Math.abs(tx - h.x) + Math.abs(ty - h.y) > 0.5) moving = true
    h.x += (tx - h.x) * k
    h.y += (ty - h.y) * k
    // the body goes where the hand needs it
    if (busyHand && mode) {
      const sy = o.floor + SH[1] * o.u
      const rise = (sy - h.y) / o.u - REACH * 0.97
      const drop = (h.y - sy) / o.u - REACH * 0.94
      to.up = rise > 0 ? Math.min(12, rise + 2) : drop > 0 ? -Math.min(26, drop) : 0
      const dy = (h.y - sy) / o.u + now.up
      const most = Math.max(20, Math.min(64, SH[0] + Math.sqrt(Math.max(0, REACH * REACH - dy * dy)) - 3))
      const [a, b] = range()
      let dx = ((h.x - bx) * dir) / o.u
      if (dx < -10 && !turned) (dir = -dir), (dx = -dx)
      const nx = clamp(dx > most ? h.x - dir * most * o.u : dx < 36 && !turned ? h.x - dir * 36 * o.u : bx, a, b)
      const gone = nx - bx
      bx = Math.abs(gone) > 40 * o.u ? bx + gone * 0.4 : bx + gone
      if (Math.abs(gone) > 0.4) walk += Math.min(0.5, (Math.abs(gone) / o.u) * 0.13), (to.stride = Math.min(1, Math.abs(gone) / (o.u * 1.2))), (moving = true), stepSound()
      else to.stride = 0
      to.lx = clamp((h.x - bx) / (40 * o.u), -1, 1)
      to.ly = clamp((h.y - (o.floor - 168 * o.u)) / (60 * o.u), -1, 1)
    } else if (mode) to.up = 0
    reach()
    // paper
    let air = false
    for (const p of papers) {
      p.since += dt
      if (p.is === 'held') {
        const [hx, hy] = real()
        const q = reduced ? 1 : 1 - Math.exp(-dt * 32)
        p.x += (hx - p.x) * q
        p.y += (hy + p.h * 0.16 - p.y) * q
        p.r += (Math.sin(t0 * 7) * 0.05 * now.stride - p.r) * q
        if (Math.abs(hx - p.x) > 0.5) moving = true
      } else if (p.is === 'air') {
        air = true
        const [ax, ay] = airSpot(p, reduced ? 0 : t0)
        const q = reduced ? 1 : 1 - Math.exp(-dt * Math.min(2.2, 0.3 + p.since * 0.8))
        const vx = (ax - p.x) * q
        p.x += vx
        p.y += (ay - p.y) * q
        p.r = reduced ? 0 : Math.sin(t0 * 1.7 + p.ph * 3) * 0.2
      }
    }
    if (air && !reduced) (moving = true), (blades += dt * 7)
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]
      b.vy += 1500 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.a += b.va * dt
      if (b.y >= o.floor || b.y > o.H) land(b), bits.splice(i, 1)
    }
    for (let i = tocs.length - 1; i >= 0; i--) if ((tocs[i].t += dt) > 0.7) tocs.splice(i, 1)
    if (bits.length || tocs.length || sway[0] || sway[1] || shakeAt) moving = true
    return moving
  }
  let foot = 0
  const stepSound = () => { const n = Math.floor(walk / Math.PI); if (n !== foot) (foot = n), sfx('passo-concreto', { vol: 0.14, pan: (bx / o.W) * 1.2 - 0.6 }) }
  /** Where the working hand goes when nobody holds it: a wave, a handshake. */
  let hold2: V | null = null

  // ------------------------------------------------ the drawing
  const glyphs = signature(L).map((q) => ({ p: new Path2D(q.d), x: q.x }))
  const wide = signWide(L)
  const drawPaper = (p: Paper, k = 1) => {
    if (p.is === 'away') return
    const { w, h: hh } = p
    g.save()
    g.translate(p.x, p.y)
    g.rotate(p.r)
    g.scale(k, k)
    if (p.is !== 'pin') (g.fillStyle = dots(g, 'rgb(23 48 58 / 0.4)', 6, 0.32)), g.fillRect(-w / 2 + 6, -hh / 2 + 9, w, hh)
    const i = p.id === 'who' ? 4 : p.id[0] === 'a' ? (Number(p.id[1]) + 1) % 4 : Number(p.id[1])
    g.beginPath()
    g.moveTo(-w / 2, -hh / 2)
    g.lineTo(w / 2, -hh / 2)
    g.lineTo(w / 2, hh / 2 - 11)
    g.lineTo(w / 2 - 11, hh / 2)
    g.lineTo(-w / 2, hh / 2)
    g.closePath()
    g.fillStyle = TINT[i]
    g.fill()
    g.strokeStyle = INK
    g.lineWidth = 2
    g.lineJoin = 'round'
    g.stroke()
    shape(g, `M${w / 2} ${hh / 2 - 11}h-11v11z`, '#ffffff', 1.6)
    g.fillStyle = INK
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    if (p.id[0] === 'a') {
      // who it is for, in the same words on every one; one of them had to be corrected
      g.font = `900 ${o.tall ? 17 : 20}px ${FACE}`
      const y = -hh / 2 + (o.tall ? 18 : 22)
      if (p.id === 'a1' && !o.tall) {
        g.fillText('2800', -w * 0.33, y)
        line(g, [[-w * 0.33 - 18, y + 1], [-w * 0.33 + 18, y - 2]], '#dc3f6b', 2.6)
        g.fillStyle = '#1f6d45'
        g.fillText(`${T.name[L]},`, w * 0.14, y)
      } else (g.fillStyle = '#1f6d45'), g.fillText(`${T.name[L]},`, 0, y)
      g.fillStyle = INK
      g.font = `700 ${o.tall ? 16 : 19}px ${FACE}`
      const rh = o.tall ? 16 : 20
      p.rows!.forEach((r, n) => g.fillText(r, 0, y + rh * (n + 1.15)))
    } else if (p.id === 'who') {
      g.font = `700 ${o.tall ? 17 : 19}px ${FACE}`
      g.fillText(T.who[L], 0, -hh / 2 + 21, w - 10)
      const s = (w - 22) / wide
      if (!signed()) line(g, [[-w / 2 + 14, hh / 2 - 22], [w / 2 - 14, hh / 2 - 22]], 'rgb(23 48 58 / 0.5)', 1.6)
      g.translate(-w / 2 + 11, hh / 2 - 19)
      g.scale(s, s)
      g.strokeStyle = '#1f6d45'
      g.lineWidth = 2.5 / s
      g.lineCap = 'round'
      if (signed()) for (const q of glyphs) g.save(), g.translate(q.x, 0), g.stroke(q.p), g.restore()
      g.scale(1 / s, 1 / s)
      g.translate(w / 2 - 11, 19 - hh / 2)
    } else {
      const f = o.tall ? 17 : 21
      g.font = `700 ${f}px ${FACE}`
      p.rows!.forEach((r, n) => g.fillText(r, 0, 3 + (n - (p.rows!.length - 1) / 2) * f * 1.02))
    }
    if (p.is === 'pin' || p.is === 'held') {
      // his spines, right through the top of it
      g.strokeStyle = INK
      g.lineWidth = 2
      g.lineCap = 'round'
      const n = p.is === 'pin' ? 3 : 5
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * (p.is === 'pin' ? 9 : 11)
        const y = -hh / 2 + 6 + (j % 2) * 3
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + (j - (n - 1) / 2) * 2.4, y - 11)
        g.stroke()
      }
    }
    g.restore()
  }
  const signed = () => S.step === 'slip' || S.pins.some((q) => q.id === 'who')
  const night = (a: number, c: string) => {
    if (a <= 0.01) return
    g.save()
    g.globalCompositeOperation = 'multiply'
    g.globalAlpha = a
    g.fillStyle = c
    g.fillRect(o.P.x, o.P.y, o.P.w, o.P.h)
    g.restore()
  }
  const lampFace = () => {
    const { x, y, r, hand: [cx, cy] } = o.lamp
    const p = now.pull * 16
    line(g, [[cx, y + r * 0.86], [cx, cy - 8 + p]], INK, 3)
    blob(g, cx, cy + p, 8, 10, '#dc3f6b', 3)
    if (now.lit > 0.02) {
      g.save()
      g.globalCompositeOperation = 'lighter'
      const q = g.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6)
      q.addColorStop(0, `rgb(255 226 120 / ${0.55 * now.lit})`)
      q.addColorStop(1, 'rgb(255 200 60 / 0)')
      g.fillStyle = q
      g.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2)
      g.restore()
    }
  }
  const draw = () => {
    const { P, u } = o
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, cv.width, cv.height)
    g.drawImage(under, 0, 0)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.save()
    g.beginPath()
    g.rect(P.x, P.y, P.w, P.h)
    g.clip()
    if (where !== 'room') drawBlades(g, o, blades)
    let mine: Paper | null = null
    for (const p of papers) if (p.is === 'pin') { if (p.id === 'who') mine = p; else drawPaper(p) }
    // the signed one hangs in front
    if (mine) drawPaper(mine)
    if (where === 'room') night(1 - now.lit, '#6d74bd')
    // his shadow, then him
    if (where !== 'near') (g.fillStyle = dots(g, 'rgb(23 48 58 / 0.5)', 7, 0.34)), g.beginPath(), g.ellipse(bx, o.floor + 2, 34 * u, 5 * u, 0, 0, 7), g.fill()
    g.save()
    g.translate(bx, o.floor)
    g.scale(u * dir, u)
    daniel(g, pose(), stuckOn ? () => {
      const p = stuckOn!
      g.save()
      g.translate(0, -124)
      g.scale(dir / u, 1 / u)
      const keep = [p.x, p.y, p.r, p.is] as const
      p.x = p.y = 0
      p.r = -0.12
      p.is = 'held'
      drawPaper(p)
      ;[p.x, p.y, p.r, p.is] = keep
      g.restore()
    } : undefined)
    g.restore()
    if (where === 'room') {
      night((1 - now.lit) * 0.72, '#6d74bd')
      lampFace()
    } else {
      g.save()
      g.translate(o.rute[0], o.rute[1] + now.ruteY * u)
      g.scale(u * 0.97, u * 0.97)
      const jig = shakeAt ? Math.sin((t0 - shakeAt) * 11) * 2.6 : 0
      rute(g, { hand: [now.rhx, now.rhy + jig], far: [now.rfx, now.rfy], look: [now.rlx, 0], mouth: rMouth, lids, box: where === 'copa' })
      g.restore()
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.drawImage(over, 0, 0)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      pots.forEach((_, i) => {
        g.save()
        g.translate(...o.pots[i])
        g.scale(u * 0.92, u * 0.92)
        pot(g, i as 0 | 1, i ? now.w1 : now.w0, sway[i] ? Math.sin((t0 - sway[i]) * 6) * Math.max(0, 1 - (t0 - sway[i]) / 2.4) : 0, i ? now.bloom : 0)
        g.restore()
      })
      sway = sway.map((s) => (s && t0 - s > 2.4 ? 0 : s))
    }
    for (const p of papers) if (p.is === 'air' || p.is === 'held') drawPaper(p)
    if (bits.length) {
      g.strokeStyle = INK
      g.lineWidth = 0.95 * u
      g.lineCap = 'round'
      g.beginPath()
      for (const b of bits) g.moveTo(b.x, b.y), g.lineTo(b.x + Math.cos(b.a) * b.l, b.y + Math.sin(b.a) * b.l)
      g.stroke()
    }
    for (const q of tocs) {
      const k = Math.min(1, q.t * 9)
      g.save()
      g.translate(clamp(q.x, P.x + 40, P.x + P.w - 40), q.y)
      g.rotate(-0.12)
      g.scale(k, k)
      g.globalAlpha = Math.min(1, (0.7 - q.t) * 6)
      g.font = `900 34px ${FACE}`
      g.textAlign = 'center'
      g.lineWidth = 8
      g.lineJoin = 'round'
      g.strokeStyle = INK
      g.strokeText(T.toc[L], 0, 0)
      g.fillStyle = '#ffd257'
      g.fillText(T.toc[L], 0, 0)
      g.restore()
    }
    if (where !== 'room') night(now.night, '#343b86')
    g.restore()
    g.strokeStyle = INK
    g.lineWidth = o.tall ? 4 : 5
    g.lineJoin = 'miter'
    g.strokeRect(P.x, P.y, P.w, P.h)
  }

  // ------------------------------------------------ draws only while something moves
  let raf = 0
  let last = 0
  let seen = true
  const go = (t: number) => {
    raf = 0
    const dt = Math.min(0.05, (t - last) / 1000)
    last = t
    quiet = step(dt) ? 0 : quiet + 1
    draw()
    if (quiet < 3 && seen && !tm.dead) raf = requestAnimationFrame(go)
  }
  const wake = () => {
    quiet = 0
    if (raf || !seen || tm.dead) return
    last = performance.now()
    raf = requestAnimationFrame(go)
  }
  const set = (v: Partial<typeof now>, at = false) => { Object.assign(to, v); if (at) Object.assign(now, v); wake() }

  // ------------------------------------------------ who speaks
  let talk = 0
  const quietNow = () => (talk++, talkP.classList.remove('is-on'))
  const speak = async (who: Who, key: Say, t: Text) => {
    const me = ++talk
    const r = who === 'r'
    talkP.className = `cm-b is-${who}`
    talkP.innerHTML = `<b class="sr-only">${r ? 'Rute' : 'Daniel'}: </b><span>${esc(t[L])}</span><svg viewBox="0 0 34 26" aria-hidden="true"><path d="M2 0C6 12 14 20 30 25C22 16 21 8 22 0" /></svg>`
    const x = r ? o.rute[0] : bx
    const w = talkP.offsetWidth
    const lx = clamp(x - w / 2, o.P.x + 8, o.P.x + o.P.w - w - 8)
    const bottom = r && o.W > 1100 ? o.rute[1] - 102 * o.u : where === 'room' ? o.floor - 196 * o.u : o.board.y - (o.tall ? 14 : 18)
    talkP.style.left = px(lx)
    talkP.style.top = px(Math.max(o.P.y + 6, bottom - talkP.offsetHeight))
    talkP.style.setProperty('--t', px(clamp(x - lx - 17, 14, w - 48)))
    talkP.classList.add('is-on')
    if (r) rMouth = 'open'
    else mouth = 'open'
    wake()
    const v = await voice(`2800.${key}`, { pan: clamp((x / o.W) * 1.2 - 0.6, -0.6, 0.6) })
    if (tm.dead) return v.stop()
    const secs = v.on ? v.seconds * 1000 + 250 : 1000 + t[L].length * 48
    await tm.wait(Math.min(900, secs))
    if (me === talk) (r ? (rMouth = 'smile') : (mouth = face)), wake()
    await tm.wait(Math.max(0, secs - 900))
    if (me === talk) tm.also(tm.wait(4200).then(() => void (me === talk && quietNow())))
  }
  let face: Pose['mouth'] = 'smile'
  const say = (k: Say) => speak(SAY[k][0] as Who, k, SAY[k][1])

  // ------------------------------------------------ hands of whoever is there
  const box = () => cv.getBoundingClientRect()
  const point = (e: PointerEvent): V => { const b = box(); return [e.clientX - b.left, e.clientY - b.top - (e.pointerType === 'touch' ? 26 : 0)] }
  let finger = -1
  const listen = <K extends keyof HTMLElementEventMap>(el: HTMLElement, k: K, f: (e: HTMLElementEventMap[K]) => void) => { el.addEventListener(k, f); ctx.onEnd(() => el.removeEventListener(k, f)) }
  listen(handB, 'pointerdown', (e) => {
    if (!mode || finger >= 0 || e.button) return
    finger = e.pointerId
    keyed = false
    try { handB.setPointerCapture(e.pointerId) } catch { /* the finger is already gone */ }
    if (mode === 'catch') (want = point(e)), (on = true)
    bristle()
  })
  listen(handB, 'pointermove', (e) => {
    if (mode !== 'catch' || (finger >= 0 ? e.pointerId !== finger : e.pointerType !== 'mouse')) return
    want = point(e)
    on = true
    wake()
  })
  const up = (e: PointerEvent) => {
    if (e.pointerId !== finger) return
    finger = -1
    if (mode === 'catch' && e.type === 'pointerup') {
      // the last centimetre counts too
      want = point(e)
      h.x = want[0]
      h.y = want[1]
      step(0.016)
    }
    release()
    if (e.pointerType !== 'mouse') tm.also(tm.wait(420).then(() => void (finger < 0 && !auto && ((on = false), wake()))))
  }
  listen(handB, 'pointerup', up)
  listen(handB, 'pointercancel', up)
  listen(handB, 'pointerleave', (e) => { if (finger < 0 && e.pointerType === 'mouse' && !auto) (on = false), wake() })
  listen(handB, 'contextmenu', (e) => e.preventDefault())
  let keyed = false
  const ARROW: Record<string, V> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
  const down = new Set<string>()
  const steer = () => { drive.x = drive.y = 0; for (const k of down) (drive.x += ARROW[k][0]), (drive.y += ARROW[k][1]) }
  listen(handB, 'keydown', (e) => {
    if (!mode) return
    keyed = true
    if (ARROW[e.key]) {
      e.preventDefault()
      if (mode !== 'catch') return
      if (!want || !on) want = real()
      down.add(e.key)
      steer()
      wake()
    } else if (e.key === ' ') {
      e.preventDefault()
      if (!e.repeat && !pressed) (on = mode === 'catch'), (want ??= real()), bristle()
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) tm.also(byHimself())
    }
  })
  listen(handB, 'keyup', (e) => {
    if (ARROW[e.key]) down.delete(e.key), steer()
    if (e.key === ' ') e.preventDefault(), release()
  })
  listen(handB, 'blur', () => { down.clear(); steer(); if (finger < 0 && !auto) release() })
  // a screen reader sends a click and no key
  listen(handB, 'click', (e) => { if (e.detail === 0 && !keyed) tm.also(byHimself()) })

  let auto = false
  /** He does one alone: for a screen reader, for Enter, and to show how it goes. */
  const byHimself = async () => {
    if (auto || pressed || !mode) return
    auto = true
    try {
      if (mode === 'free') {
        bristle()
        await tm.wait(500)
        return release()
      }
      const p = papers.find((p) => p.is === 'air')
      if (!p) return
      on = true
      want = real()
      const move = async (f: () => V, ms: number) => {
        const a = want!
        let t = 0
        await tm.frames((dt) => { t += (dt * 1000) / (reduced ? 120 : ms); const k = Math.min(1, t); const e = k * k * (3 - 2 * k); const b = f(); want = [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; wake(); return k >= 1 })
      }
      await move(() => [p.x, p.y], 700)
      bristle()
      for (let i = 0; i < 40 && p.is !== 'held'; i++) (want = [p.x, p.y]), wake(), await tm.wait(25)
      if (p.is !== 'held') return release()
      await tm.wait(300)
      const to2 = free(p.w, p.h)
      await move(() => [to2[0], to2[1] - p.h * 0.16], 900)
      await tm.wait(200)
      release()
      await tm.wait(300)
    } finally {
      auto = false
      on = false
      if (!tm.dead) wake()
    }
  }
  const take = (b: HTMLElement) => { const a = document.activeElement as HTMLElement | null; if (used && (!a || a === document.body || (stage.contains(a) && !a.getClientRects().length) || a === handB)) b.focus({ preventScroll: true }) }
  let used = false
  const key = () => void (used = true)
  const mouse = () => void (used = false)
  window.addEventListener('keydown', key, true)
  window.addEventListener('pointerdown', mouse, true)

  const help = stuck((n) => {
    if (mode === 'free') return void tm.also(say('free'))
    tm.also(say(held() ? 'held' : 'how').then(() => (n ? byHimself() : undefined)))
  }, { after: 16, times: 3, when: () => !!mode && !auto && !pressed })

  // ------------------------------------------------ the two who drink
  let asked = 0
  pots.forEach((b, i) => listen(b, 'click', () => {
    sway[i] = t0 || 0.001
    const w = i ? 'w1' : 'w0'
    set({ [w]: Math.max(0.12, to[w] - 0.3) })
    note({ f: i ? 520 : 330, to: i ? 640 : 300, type: 'sine', dur: 0.16, vol: 0.05, pan: 0.4 })
    note({ f: i ? 660 : 290, type: 'sine', dur: 0.2, vol: 0.04, at: 0.2, pan: 0.4 })
    if (!busyTalk) tm.also(say(i ? (['c10', 'c11'] as const)[asked++ % 2] : (['c00', 'c01'] as const)[first0++ % 2]))
  }))
  let first0 = 0
  let busyTalk = false
  const scene = async (...k: Say[]) => { busyTalk = true; for (const q of k) await say(q), await tm.wait(350); busyTalk = false }

  // ------------------------------------------------ the day
  const got = (set: (ok: () => void) => void) => new Promise<void>((ok) => set(ok))
  const show = (b: HTMLElement, yes: boolean) => { b.hidden = !yes }
  const mode2 = (m: typeof mode) => {
    mode = m
    handB.disabled = !m
    stage.dataset.m = m
    if (m) handB.setAttribute('aria-label', (m === 'free' ? T.free : T.hand)[L]), take(handB)
    else pressed = on = false
  }
  const enter = (w: typeof where) => {
    where = w
    root.dataset.at = w
    bits.length = 0
    show(cordB, false)
    pots.forEach((p) => show(p, w !== 'room'))
    build()
  }
  /** One panel ends and the next begins: the white gutter goes by. */
  const cut = async (then: () => void) => {
    quietNow()
    if (reduced) return then(), draw()
    stage.classList.add('is-cut')
    sfx('papel-grande', { vol: 0.35 })
    await tm.wait(330)
    then()
    draw()
    await tm.wait(80)
    stage.classList.remove('is-cut')
    await tm.wait(330)
  }
  const stroll = async (x: number) => {
    if (reduced) return void ((bx = x), Object.assign(h, { x: rest()[0], y: rest()[1] }), wake())
    dir = x > bx ? 1 : -1
    to.stride = 1
    await tm.frames((dt) => {
      const d = x - bx
      const v = Math.min(Math.abs(d), 150 * o.u * dt)
      bx += Math.sign(d) * v
      if (!hold2) (h.x += Math.sign(d) * v)
      walk += (v / o.u) * 0.115
      stepSound()
      wake()
      return Math.abs(d) < 1
    })
    set({ stride: 0 })
  }
  const settle = () => { const r = rest(); h.x = r[0]; h.y = r[1] }
  const texts = () => NOTES[S.week % NOTES.length]
  const hang = () => {
    // what is already on the board, for whoever comes back to it
    papers.length = 0
    texts().forEach((t, i) => (make(`n${i}`, t, S.pins.some((q) => q.id === `n${i}`) ? 'pin' : 'away')))
    if (S.pins.some((q) => q.id === 'who')) make('who', T.who, 'pin')
    placePins()
  }

  const DO: Record<Step, (cold: boolean) => Promise<void>> = {
    async dark() {
      enter('room')
      bx = o.W * (o.tall ? 0.36 : 0.44)
      settle()
      lids = 0
      set({ lit: 0, slump: 1, mask: 0, lx: 0, ly: 0.3 }, true)
      show(cordB, true)
      draw()
      await ctx.entered
      await got((ok) => (cordB.onclick = () => ok()))
      cordB.onclick = null
      show(cordB, false)
      stage.classList.add('is-lit')
      sfx('trinco', { vol: 0.5, pan: 0.4 })
      set({ pull: 1 })
      await tm.wait(160)
      set({ pull: 0, lit: 1 })
      for (const [i, f] of [262, 330, 392, 523].entries()) note({ f, type: 'triangle', dur: 0.9, vol: 0.05, at: i * 0.09, attack: 0.05 })
      await tm.wait(420)
      lids = 1
      // he opens like the plant he is part of
      const s = o.floor - 118 * o.u
      hold2 = [bx + 47 * o.u, s - 62 * o.u]
      mouth = face = 'grin'
      set({ slump: 0, cactus: 0.42, ox: -47, oy: -166, ly: -0.3 })
      await tm.wait(500)
      hush({ f: 2200, to: 7000, q: 2, dur: 0.14, vol: 0.09 })
      set({ all: 1 })
      await tm.wait(1500)
      shed([...armSpines(pose(), 1), ...armSpines(pose(), -1), ...bodySpines(pose())], 0.9)
      hold2 = null
      set({ all: 0, cactus: 0, ox: -27, oy: -69, ly: 0 })
      now.all = to.all = 0
      await tm.wait(500)
    },
    async ask(cold) {
      if (cold) enter('room'), (bx = o.W * (o.tall ? 0.36 : 0.44)), settle(), (lids = 1), stage.classList.add('is-lit'), set({ lit: 1, slump: 0, ly: 0 }, true)
      mouth = face = 'smile'
      stage.classList.add('is-talk')
      if (!cold) await scene('sun', 'name')
      show(yesB, true)
      take(yesB)
      tm.also(say('ask'))
      await got((ok) => (yesB.onclick = () => ok()))
      yesB.onclick = null
      show(yesB, false)
      // the mask comes down
      face = mouth = 'grin'
      set({ mask: 1 })
      sfx('tecido', { vol: 0.4 })
      hold2 = [bx + 40 * o.u, o.floor - 168 * o.u]
      await say('yes')
      hold2 = null
      await tm.wait(300)
      await cut(() => { enter('copa'); S.pins = []; begin() })
    },
    async work(cold) {
      if (cold) enter('copa'), begin()
      if (S.week % 2 === 0) await Promise.all([stroll(range()[0] + (range()[1] - range()[0]) * 0.4), scene('start')])
      else await Promise.all([stroll(range()[0] + (range()[1] - range()[0]) * 0.4), scene('start2')])
      papers.forEach((p, i) => p.is === 'away' && fly(p, i))
      wake()
      let first = S.pins.length === 0 && S.week === 0
      onGet = () => { if (first) (first = false), tm.also(say('held')) }
      tm.also(say('how'))
      mode2('catch')
      if (papers.some((p) => p.is === 'air')) await got((ok) => (onPin = (p) => {
        tm.also(say(`n${(S.week % 2) * 4 + Number(p.id[1])}` as Say))
        if (!papers.some((q) => q.is === 'air' || q.is === 'held')) ok()
      }))
      onGet = onPin = null
      mode2('')
      await tm.wait(1900)
    },
    async back(cold) {
      if (cold) enter('copa'), begin(), (bx = (range()[0] + range()[1]) / 2), settle()
      const who = make('who', T.who, 'away')
      set({ rlx: -0.7, lx: 0.6 })
      await scene('miss')
      // he looks for it on one side, then on the other
      for (const q of reduced ? [] : [-1, 1]) { set({ lx: q }); await tm.wait(420) }
      if (!reduced) await stroll(range()[0] + (range()[1] - range()[0]) * (o.tall ? 0.55 : 0.5))
      else bx = (range()[0] + range()[1]) / 2, settle()
      stuckOn = who
      turned = true
      set({ all: 1, arm: 1, up: 0 })
      hush({ f: 2600, to: 6800, q: 2, dur: 0.11, vol: 0.06 })
      await scene('back')
      mode2('free')
      tm.also(say('free'))
      await got((ok) => (onFree = ok))
      onFree = null
      mode2('')
      quietNow()
      stuckOn = null
      who.x = bx
      who.y = o.floor - 124 * o.u
      who.r = -0.12
      who.is = 'held'
      // the paper slides off him, and she has it
      const end: V = [o.rute[0] + 20 * o.u, o.rute[1] - 40 * o.u]
      const from: V = [who.x, who.y]
      let t = 0
      set({ rfx: 12, rfy: -32 })
      sfx('papel', { vol: 0.5 })
      if (!reduced) await tm.frames((dt) => { t = Math.min(1, t + dt / 0.9); const k = t * t * (3 - 2 * t); who.x = lerp(from[0], end[0], k); who.y = lerp(from[1], end[1], k) - Math.sin(t * Math.PI) * 40; who.r = Math.sin(t * 9) * 0.3; wake(); return t >= 1 })
      who.is = 'away'
      turned = false
      wake()
      await tm.wait(300)
      // nothing between them any more
      hold2 = null
      const meet: V = [o.rute[0] - 52 * o.u * 0.97, o.rute[1] - 54 * o.u * 0.97]
      await stroll(clamp(meet[0] - 52 * o.u, range()[0], range()[1] + (o.tall ? 30 : 16) * o.u))
      dir = 1
      set({ rhx: -52, rhy: -54, lx: 0.8, ly: 0.1, mask: 0 })
      hold2 = meet
      await tm.wait(420)
      shakeAt = t0
      mouth = face = 'soft'
      if (reduced) shakeAt = 0
      sfx('tecido', { vol: 0.35 })
      set({ bloom: 1 })
      const jig = reduced ? Promise.resolve() : tm.frames(() => { hold2 = [meet[0], meet[1] + Math.sin((t0 - shakeAt) * 11) * 2.6 * o.u]; wake(); return t0 - shakeAt > 2.6 })
      await Promise.all([jig, scene('near')])
      shakeAt = 0
      hold2 = null
      set({ rhx: -30, rhy: -12, ly: 0 })
      await scene('shake')
      face = mouth = 'smile'
    },
    async slip(cold) {
      if (cold) enter('copa'), begin(), (bx = (range()[0] + range()[1]) / 2), settle(), set({ mask: 0 }, true)
      let who = papers.find((p) => p.id === 'who')
      who ??= make('who', T.who, 'away')
      set({ lx: 0.7, bloom: 1 })
      await scene('slip', 'sign', 'pick')
      quietNow()
      slipP.classList.add('is-on')
      sfx('papel', { vol: 0.4 })
      await tm.wait(500)
      const parts = [...slipP.querySelectorAll<SVGPathElement>('path')]
      for (const [i, q] of parts.entries()) {
        q.style.transitionDuration = reduced ? '0s' : i > parts.length - 3 ? '0.4s' : '0.17s'
        q.classList.add('is-in')
        if (i % 3 === 0) sfx('caneta', { vol: 0.35, rate: 1.1 })
        await tm.wait(reduced ? 20 : i > parts.length - 3 ? 380 : 165)
      }
      await tm.wait(900)
      slipP.classList.remove('is-on')
      // and off it goes, like the others
      who.x = o.W / 2
      who.y = o.board.y + o.board.h * 0.6
      fly(who, 1)
      face = mouth = 'grin'
      set({ mask: 1 })
      let first = true
      onGet = () => { if (first) (first = false), quietNow() }
      mode2('catch')
      tm.also(say('fly'))
      await got((ok) => (onPin = () => ok()))
      onGet = onPin = null
      quietNow()
      mode2('')
      setNote('2800.board', { week: S.week, pins: S.pins })
      record('scp-2800', S.week + 1)
      await tm.wait(1500)
      // the night goes by
      set({ night: 1 })
      await tm.wait(reduced ? 300 : 1200)
    },
    async morn(cold) {
      enter('near')
      if (cold) hang()
      placePins()
      bx = o.W * (o.tall ? 0.27 : 0.2)
      dir = 1
      settle()
      lids = 1
      set({ lx: 0.4, ly: -0.6, mask: 1, up: 0, bloom: 1, w0: 0.9, w1: 0.9, slump: 0, rlx: -0.5, rhx: -30, rhy: -12, rfx: 24, rfy: -8, night: cold ? 0 : 1 }, true)
      Object.assign(to, now)
      mouth = face = 'smile'
      const asks = ASKS.slice(0, o.tall ? 3 : 4)
      for (const [i, t] of asks.entries()) {
        const p = make(`a${i}`, t, 'pin')
        p.is = 'away'
        const [x, y] = free(p.w, p.h)
        p.r = [0.03, -0.04, 0.05, -0.03][i]
        if (cold) p.is = 'pin', S.pins = S.pins.filter((q) => q.id !== p.id).concat({ id: p.id, x: (x - o.board.x) / o.board.w, y: (y - o.board.y) / o.board.h, r: p.r }), placePins()
        else pinAt(p, x, y), await tm.wait(reduced ? 60 : 520)
      }
      set({ night: 0 })
      if (!cold) await tm.wait(700)
      sr.textContent = asks.map((t) => `${T.name[L]}: ${t[L]}`).join('. ')
      if (!cold) {
        await scene('morn')
        set({ lx: 0.7 })
        face = mouth = 'grin'
        await scene('all')
      } else (face = mouth = 'grin'), wake()
      show(moreB, true)
      take(moreB)
      tm.also(say('team'))
      sway = [t0 || 0.001, t0 || 0.001]
      wake()
      await got((ok) => (moreB.onclick = () => ok()))
      moreB.onclick = null
      show(moreB, false)
      S.week++
      await cut(() => { enter('copa'); S.pins = []; begin() })
    },
  }
  const begin = () => {
    hang()
    stuckOn = null
    turned = false
    lids = 1
    dir = 1
    bx = o.P.x - 30 * o.u
    hold2 = null
    mouth = face = 'smile'
    settle()
    set({ up: 0, slump: 0, all: 0, arm: 0, mask: 1, cactus: 0, ox: -27, oy: -69, lx: 0.5, ly: 0, night: 0, lit: 1, rhx: -30, rhy: -12, rfx: 10, rfy: -26, rlx: -0.7, stride: 0, bloom: 0 }, true)
  }
  const NEXT: Record<Step, Step> = { dark: 'ask', ask: 'work', work: 'back', back: 'slip', slip: 'morn', morn: 'work' }

  // ------------------------------------------------ the room around
  let fan: Layer | null = null
  setHere(...HERE)
  void document.fonts?.load(`700 17px ${FACE}`).then(() => { if (!tm.dead) papers.forEach(size), wake() })
  let sized = `${stage.clientWidth}x${stage.clientHeight}`
  const ro = new ResizeObserver(() => {
    const s = `${stage.clientWidth}x${stage.clientHeight}`
    if (s === sized) return
    sized = s
    const k = bx / o.W
    build()
    bx = k * o.W
    settle()
    draw()
    wake()
  })
  ro.observe(stage)
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) wake() })
  io.observe(stage)
  build()
  settle()
  // he blinks, when he is awake
  if (!reduced) tm.also((async () => { for (;;) { await tm.wait(3200 + Math.random() * 3200); if (lids && now.lit > 0.5) { lids = 0; wake(); await tm.wait(120); lids = 1; wake() } } })())
  tm.also((async () => {
    fan = loop('ventilacao', 0.12)
    let cold = true
    for (;;) {
      root.dataset.st = stage.dataset.st = S.step
      await DO[S.step](cold)
      cold = false
      S.step = NEXT[S.step]
    }
  })())
  ctx.onEnd(() => {
    left = { s: S, at: performance.now() }
    tm.stop()
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    help.stop()
    fan?.stop()
    window.removeEventListener('keydown', key, true)
    window.removeEventListener('pointerdown', mouse, true)
  })
}
const x2 = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export function view() {
  return scpPage({
    id: '2800',
    body: (L) => `<section class="cm" data-st="dark">
      <canvas class="cm-cv" aria-hidden="true"></canvas>
      <h1 class="cm-h"><small>SCP-2800</small> <span>${T.name[L]}</span></h1>
      <button type="button" class="cm-hand" aria-label="${T.hand[L]}" disabled></button>
      <button type="button" class="cm-cord" hidden><span>${T.cord[L]}</span></button>
      <button type="button" class="cm-pot" aria-label="${T.pot0[L]}" hidden></button>
      <button type="button" class="cm-pot" aria-label="${T.pot1[L]}" hidden></button>
      <p class="cm-b" role="status"></p>
      <div class="cm-slip" aria-hidden="true"><b>${T.who[L]}</b><svg viewBox="-4 -40 ${signWide(L) + 8} 56">${signature(L).map((q) => `<path transform="translate(${q.x} 0)" d="${q.d}" pathLength="1"/>`).join('')}</svg></div>
      <button type="button" class="cm-go cm-yes" hidden>${T.yes[L]}</button>
      <button type="button" class="cm-go cm-more" hidden>${T.more[L]}</button>
      <div class="cm-cut" aria-hidden="true"></div>
      <p class="cm-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, out, noise) => {
      const n = noise(), f = c.createBiquadFilter(), v = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 240
      v.gain.value = 0.02
      n.connect(f).connect(v).connect(out)
      n.start()
      return { nodes: [n] }
    },
    file: { about: ABOUT, contain: CONTAIN },
    warn: WARN,
    ours: OURS,
  })
}
