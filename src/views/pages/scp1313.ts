// SCP-1313: an ordinary sum whose answer is a bear. The visitor copies it out line by line, and one line is missing on
// purpose: leave it out and it comes to seven. The missing line is the very gesture they have just learnt, so it wants to
// be made; pushing the term across completes the sum, and so does looking at the gap for long enough.
import './scp1313.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import * as A from './scp1313-art'
import { BOARD, CHALK, ease, lim, mix, rnd, signOf, widthOf, xIn, type G, type Pt } from './scp1313-art'
import { HERE, LINES, NOTE, PEOPLE, SAY, spoken, STRIPS, T, WHO, x, type LineId } from './scp1313-lines'

type St = 'warm' | 'sum' | 'gap' | 'seven' | 'bear' | 'honey' | 'mail' | 'end'
interface Tok { t: string; x: number; y: number; tx: number; ty: number; vx: number; vy: number; rot: number; tr: number; vr: number; k: number; go: boolean; fur: number }
interface Bit { x: number; y: number; vx: number; vy: number; r: number; a: number; c: string; hair: number; g: number }
interface Spring { v: number; s: number; t: number; k: number; c: number }
const NUMS = [1, 2, 4, 5]
const bare = (t: string) => t.replace(/^[+\-/]/, '')

/** A change of language builds the page again: this is where the visitor was. */
let keep = { at: -1e9, st: 'warm' as St, line: 'warm' as LineId, how: '' as '' | 'wrote' | 'thought', put: {} as Record<number, number> }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.kq')
  const cBg = $<HTMLCanvasElement>('.kq-bg'), cWin = $<HTMLCanvasElement>('.kq-win'), cTop = $<HTMLCanvasElement>('.kq-top')
  const gBg = cBg.getContext('2d')!, gWin = cWin.getContext('2d')!, gTop = cTop.getContext('2d')!
  const term = $<HTMLButtonElement>('.kq-term'), rub = $<HTMLButtonElement>('.kq-rub'), jarB = $<HTMLButtonElement>('.kq-jar'), glassB = $<HTMLButtonElement>('.kq-glass')
  const noteEl = $('.kq-note'), sayEl = $('.kq-say'), sr = $('.kq-sr'), envBox = $('.kq-envs')
  const strips = [...main.querySelectorAll<HTMLButtonElement>('.kq-strip')]
  const envs = [...main.querySelectorAll<HTMLButtonElement>('.kq-env')]
  const tooth = A.toothOf()
  const seenBear = getNote('1313.bear', 0) as number
  /** The chair next door was replaced by one of iron. */
  let iron = !!seenBear
  const seen7 = getNote('1313.seven', 0) as number

  // ------------------------------------------------ where things are, in pixels
  let W = 1, H = 1, tall = false, squat = false, dpr = 1
  let size = 100, x0 = 0, x1 = 1, rowY = 0, laneY = 0, ledge = 0
  const win = { x: 0, y: 0, w: 1, h: 1 }
  let ew = 110, eh = 50
  let home: Pt = [0, 0]
  let phoneAt: [number, number, number] = [0, 0, 1]
  let kf = 1, kn = 2
  let bear = A.makeBear(1)
  let wipeC = A.sheet(1, 1), layer = A.sheet(1, 1)
  const measure = () => {
    const [w0, h0] = [W, H]
    W = stage.clientWidth
    H = stage.clientHeight
    if (W === w0 && H === h0) return
    tall = W < 820 || W / H < 1
    // a small phone: everything closes ranks
    squat = tall && H < 760
    dpr = Math.min(1.75, devicePixelRatio || 1)
    x0 = tall ? 14 : Math.max(28, W * 0.045)
    x1 = tall ? W - 14 : W * 0.63
    size = Math.min(H * (tall ? 0.075 : 0.165), (x1 - x0) / (tall ? 7.15 : 7.05))
    if (tall) Object.assign(win, { x: 18, y: squat ? 134 : 146, w: W - 36, h: Math.round(H * (squat ? 0.235 : 0.25)) })
    else Object.assign(win, { x: Math.round(W * 0.672), y: 96, w: Math.round(W * 0.288), h: Math.round(H * 0.5) })
    ledge = H - (tall ? 58 : 70)
    const top = win.y + win.h + (squat ? 80 : 88) + Math.max(0, H - 680) * 0.16
    const low = tall ? ledge - (squat ? 92 : 118) : ledge - 26
    rowY = tall ? top + size * 0.62 : H * 0.475
    laneY = tall ? Math.min(rowY + size * 2.15, low - size * 0.3) : Math.min(H * 0.71, low - size * 0.52)
    ew = tall ? 88 : 118
    eh = tall ? 46 : 54
    home = [x1 - ew - (tall ? 0 : 20), ledge - eh + 3]
    phoneAt = tall ? [W - 14 - ew - 50, ledge, 0.78] : [W * 0.905, ledge, 1.15]
    kf = (win.h * 0.55) / 290
    kn = win.h / 222
    bear = A.makeBear(kn * dpr)
    for (const [c, w, h] of [[cBg, W, H], [cTop, W, H], [cWin, win.w, win.h]] as const) {
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      c.style.width = `${w}px`
      c.style.height = `${h}px`
    }
    cWin.style.translate = glassB.style.translate = `${win.x}px ${win.y}px`
    glassB.style.width = `${win.w}px`
    glassB.style.height = `${win.h}px`
    wipeC = A.sheet(W, H)
    layer = A.sheet(win.w * dpr, win.h * dpr)
    const css = { '--wx': win.x, '--wy': win.y, '--ww': win.w, '--wh': win.h, '--bx': x0, '--bw': x1 - x0, '--sy': squat ? rowY + size * 0.66 : tall ? laneY + size * 0.5 + 16 : win.y + win.h + 44, '--ly': ledge, '--sz': size }
    for (const [k, v] of Object.entries(css)) stage.style.setProperty(k, `${v.toFixed(1)}px`)
    paintBoard()
    place(rowA, rowY, true)
    place(rowB, laneY, true)
    if (!grabRub) er.x.v = er.x.t = home[0], er.y.v = er.y.t = home[1]
    // everything in the next room keeps its share of the width
    if (w0 > 1) for (const q of [bx, crateX, chiefX, jarX]) q.v *= win.w / lastW, q.t *= win.w / lastW
    lastW = win.w
    pegs()
    dirty = true
  }
  let lastW = 1

  /** What never moves: the board, the shelf for the chalk, and a hole in the wall. */
  const paintBoard = () => {
    const g = gBg
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.fillStyle = BOARD
    g.fillRect(0, 0, W, H)
    // years of sums that were rubbed out
    for (let i = 0; i < 26; i++) {
      const [cx, cy, r] = [rnd(i) * W, rnd(i + 50) * H, (0.12 + rnd(i + 90) * 0.24) * Math.max(W, H)]
      const q = g.createRadialGradient(cx, cy, 0, cx, cy, r)
      q.addColorStop(0, i % 3 ? 'rgb(190 215 200 / 0.045)' : 'rgb(8 22 17 / 0.12)')
      q.addColorStop(1, 'rgb(0 0 0 / 0)')
      g.fillStyle = q
      g.fillRect(0, 0, W, H)
    }
    const c = A.sheet(W * dpr, H * dpr)
    const q = c.getContext('2d')!
    q.scale(dpr, dpr)
    q.globalAlpha = 0.03
    q.lineCap = 'round'
    q.strokeStyle = CHALK
    for (let i = 0; i < 30; i++) {
      q.lineWidth = 30 + rnd(i + 5) * 40
      q.beginPath()
      const [a, b] = [rnd(i + 200) * W, rnd(i + 300) * H]
      q.moveTo(a, b)
      q.quadraticCurveTo(a + W * 0.1, b - 26, a + W * (0.1 + rnd(i + 7) * 0.16), b + (rnd(i + 9) - 0.5) * 70)
      q.stroke()
    }
    q.globalAlpha = 1
    // the window
    const { x: a, y: b, w, h } = win
    for (const m of [6, 18]) A.chalk(q, [[a - m, b - m], [a + w + m, b - m], [a + w + m, b + h + m], [a - m, b + h + m], [a - m, b - m]], m === 6 ? 4 : 2.4)
    for (const [u, v] of [[-1, -1], [1, -1]]) A.chalk(q, [[u < 0 ? a - 18 : a + w + 18, v < 0 ? b - 18 : b + h + 18], [u < 0 ? a - 6 : a + w + 6, v < 0 ? b - 6 : b + h + 6]], 2)
    // the sill the jar stands on
    A.chalk(q, [[a - 30, b + h + 19], [a + w + 30, b + h + 19]], 6)
    A.chalk(q, [[a - 24, b + h + 27], [a + w + 24, b + h + 27]], 2)
    // the shelf under the board
    A.chalk(q, [[0, ledge], [W, ledge]], 5)
    A.chalk(q, [[0, ledge + 13], [W, ledge + 13]], 2)
    for (let i = 0; i < W / 60; i++) A.chalk(q, [[i * 60 + rnd(i) * 30, ledge + 5 + rnd(i + 3) * 4], [i * 60 + 24 + rnd(i) * 40, ledge + 5 + rnd(i + 3) * 4]], 1, 'rgb(234 241 230 / 0.4)')
    if (!tall) {
      // chalk, and a mug that has been there since the afternoon
      for (const [m, l] of [[0.27, 34], [0.3, 20], [0.335, 27]]) A.chalk(q, [[W * m, ledge - 6], [W * m + l, ledge - 6]], 9)
      const mx = W * 0.385
      A.chalk(q, [[mx, ledge - 44], [mx + 3, ledge - 3], [mx + 36, ledge - 3], [mx + 39, ledge - 44], [mx, ledge - 44]], 3)
      A.chalk(q, A.curve([[mx + 39, ledge - 36], [mx + 54, ledge - 30], [mx + 38, ledge - 13]]), 3)
    }
    A.grain(q, tooth, 0, 0, W, H)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(c, 0, 0)
  }
  /** The eraser leaves a pale cloud where it has been. */
  const smear = (px: number, y: number) => {
    // a soft cloud for each stretch, so that no edge shows wherever the hand stops
    gBg.setTransform(dpr, 0, 0, dpr, 0, 0)
    const r = size * 0.92
    // felt that is already full of chalk leaves less behind each time
    const k = line === 'warm' ? 0.7 : line === 'l1' ? 0.5 : 0.3
    const q = gBg.createRadialGradient(px, y, 0, px, y, r)
    for (const [a, o] of [[0, 0.026], [0.4, 0.019], [0.75, 0.006], [1, 0]]) q.addColorStop(a, `rgb(206 226 212 / ${(o * k).toFixed(4)})`)
    gBg.fillStyle = q
    gBg.fillRect(px - r, y - r, r * 2, r * 2)
  }

  // ------------------------------------------------ time, dust and springs
  let run = 0
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  const S = (v: number, k = 120, c = 16): Spring => ({ v, s: 0, t: v, k, c })
  const step1 = (q: Spring, dt: number) => {
    if (reduced) return void ((q.v = q.t), (q.s = 0))
    q.s += ((q.t - q.v) * q.k - q.s * q.c) * dt
    q.v += q.s * dt
  }
  let dirty = true
  let clock = 0
  let bits: Bit[] = []
  const puff = (px: number, py: number, n: number, o: { c?: string; hair?: number; w?: number; h?: number; up?: number; r?: number } = {}) => {
    if (reduced) n = Math.min(n, 0)
    for (let i = 0; i < n && bits.length < 420; i++) bits.push({ x: px + (Math.random() - 0.5) * (o.w ?? 10), y: py + (Math.random() - 0.5) * (o.h ?? 10), vx: (Math.random() - 0.5) * 90, vy: -Math.random() * (o.up ?? 60), r: 0.8 + Math.random() * (o.r ?? 2), a: 0.9, c: o.c ?? CHALK, hair: o.hair ?? 0, g: 130 + Math.random() * 190 })
  }
  const fur = (px: number, py: number, n: number, w: number) => {
    for (let i = 0; i < 4; i++) puff(px, py, n / 4, { c: ['#6b4226', '#8a5630', '#a8713f', '#c99a62'][i], hair: size * 0.09, w, h: size * 0.3, up: 30 })
  }

  // ------------------------------------------------ sounds
  const scratch = (n = 3, vol = 0.05) => {
    for (let i = 0; i < n; i++) hush({ f: 2500 + Math.random() * 900, q: 1.6, dur: 0.05 + Math.random() * 0.05, vol, at: i * 0.085 + Math.random() * 0.03 })
    if (n > 2) sfx('caneta', { vol: 0.12, rate: 0.8 })
  }
  const tapBoard = () => (note({ f: 210, to: 120, type: 'triangle', dur: 0.06, vol: 0.12 }), hush({ f: 1900, dur: 0.03, vol: 0.06 }))
  const sniff = (vol = 0.09) => {
    for (const a of [0, 0.17]) hush({ f: 850, to: 1500, q: 1.4, dur: 0.1, vol, at: a, attack: 0.03 })
    hush({ f: 900, to: 420, q: 0.9, dur: 0.26, vol: vol * 0.7, at: 0.46, attack: 0.05 })
    cap(T.sniff)
  }
  const growl = (vol = 0.12, at = 0, dur = 0.9) => {
    note({ f: 66, to: 46, type: 'sawtooth', dur, vol: vol * 0.5, at, attack: 0.12 })
    note({ f: 71, to: 51, type: 'sawtooth', dur, vol: vol * 0.4, at, attack: 0.12 })
    hush({ f: 190, to: 120, q: 1.2, dur, vol: vol * 1.2, at, attack: 0.1 })
  }
  const huffS = () => (hush({ f: 620, to: 210, q: 0.8, dur: 0.36, vol: 0.2, attack: 0.03 }), cap(T.huffs))

  // ------------------------------------------------ the lines on the board
  let rowA: Tok[] = []
  let rowB: Tok[] = []
  let st: St = 'warm'
  let line: LineId = 'warm'
  let moved = false
  /** The line above may be rubbed out for good. */
  let canRub = false
  let busy = true
  let think = 0
  let how: '' | 'wrote' | 'thought' = ''
  const ear = { k: S(0, 90, 9), x: 0, y: 0, vy: 0, on: null as Tok | null, free: false, tw: 0 }
  let shake = 0
  const tok = (t: string, px: number, py: number): Tok => ({ t, x: px, y: py, tx: px, ty: py, vx: 0, vy: 0, rot: 0, tr: 0, vr: 0, k: 0, go: false, fur: 0 })
  /** Left edges for a line, in the middle of its part of the board. */
  const slots = (ts: string[]): number[] => {
    const gap = (i: number) => (i ? (ts[i] === 'x' && /^\d$/.test(ts[i - 1]) ? 0.05 : 0.36) * size : 0)
    const w = ts.reduce((a, t, i) => a + gap(i) + widthOf(t) * size, 0)
    let at = x0 + (x1 - x0 - w) / 2
    return ts.map((t, i) => {
      const me = at + gap(i)
      at = me + widthOf(t) * size
      return me
    })
  }
  const place = (r: Tok[], y: number, now = false) => {
    const s = slots(r.map((q) => q.t))
    r.forEach((q, i) => {
      q.tx = s[i]
      q.ty = y
      if (now) Object.assign(q, { x: q.tx, y, vx: 0, vy: 0 })
    })
    dirty = true
  }
  const makeRow = (ts: string[], y: number) => {
    const r = ts.map((t) => tok(t, 0, y))
    place(r, y, true)
    return r
  }
  /** The chalk writes a line, a term at a time. */
  const writeRow = async (r: Tok[]) => {
    for (const q of r) {
      if (reduced) q.k = 1
      q.go = true
      dirty = true
      scratch(q.t.length + 1)
      await wait(reduced ? 60 : 110 + q.t.length * 120)
    }
  }
  const mid = (q: Tok): number => q.x + (widthOf(q.t) * size) / 2
  /** The middle of a term without its sign: the part that is under the finger. */
  const core = (q: Tok): number => q.x + ((signOf(q.t) + widthOf(q.t)) * size) / 2
  const bump = (a?: Tok, b?: Tok) => {
    if (!a || !b || reduced) return
    const d = Math.sign(mid(b) - mid(a))
    a.vx += d * size * 3.2
    b.vx -= d * size * 3.2
    puff((mid(a) + mid(b)) / 2, a.y, 16, { h: size * 0.7 })
  }
  const earSpot = (q: Tok): Pt => {
    const i = xIn(q.t)!
    return [q.x + (i[0] + i[1] / 2) * size, q.y - size * 0.5 + size * 0.41]
  }
  const xTok = (r: Tok[]) => r.find((q) => q.t.includes('x')) ?? null
  const eq = () => rowA.find((q) => q.t === '=')
  const tell = (t: string) => (sr.textContent = t)
  const fill = (t: Record<'en' | 'pt-BR', string>, o: Record<string, string>) => t[L].replace(/\{(\w)\}/g, (_, k) => o[k])

  const go = (s: St) => {
    st = s
    root.dataset.st = s
    controls()
  }
  const mine = () => (busy || moved ? null : rowA[LINES[line].move] ?? null)
  const controls = () => {
    const m = mine()
    term.hidden = !m || !['warm', 'sum', 'gap', 'bear'].includes(st)
    if (m) term.setAttribute('aria-label', fill(st === 'gap' ? T.moveGap : st === 'bear' ? T.moveBear : T.move, { t: spoken(m.t, L) }))
    rub.hidden = !['warm', 'sum', 'gap', 'bear'].includes(st)
    rub.setAttribute('aria-label', (st === 'gap' ? T.eraserGap : T.eraser)[L])
    jarB.hidden = st !== 'honey'
    glassB.hidden = !(B.on && B.ready)
    stage.classList.toggle('is-rub', canRub && !busy)
    dirty = true
  }
  let keys = false
  const focusOn = (el: HTMLElement) => keys && later(40, () => !el.hidden && el.focus({ preventScroll: true }))

  /** Which strip is being copied now, or 0. */
  const now = (n: number) => strips.forEach((q) => {
    const i = Number(q.dataset.n)
    q.classList.toggle('is-now', i === n)
    q.classList.toggle('is-done', !!n && i < n)
  })
  const startLine = async (id: LineId, fresh: boolean) => {
    const r = run
    line = id
    moved = false
    canRub = false
    busy = true
    if (fresh) {
      rowA = makeRow(LINES[id].row, rowY)
      if (id === 'l1' && !reduced) await wait(200)
      await writeRow(rowA)
    }
    if (r !== run) return
    now(id === 'l1' ? 1 : id === 'l2' ? 2 : id === 'l4' ? 4 : 0)
    busy = false
    idle = 0
    if (id === 'l2') {
      think = 0
      canRub = true
      go('gap')
      tell(`${fill(T.line, { t: spoken(LINES.l2.row, L) })} ${T.gap[L]}`)
      sniff(0.06)
    } else {
      go(id === 'warm' ? 'warm' : 'sum')
      tell(fill(T.line, { t: spoken(LINES[id].row, L) }))
    }
    focusOn(term)
  }

  /** The term has been let go on the other side. */
  const cross = async () => {
    const r = run
    const ln = LINES[line]
    const m = mine()
    if (!m) return
    if (line === 'l2') return void complete('wrote')
    moved = busy = true
    controls()
    const to = ln.to
    m.t = to
    const pool = rowA.filter((q) => q !== m)
    rowA = ln.after.map((t) => {
      if (t === to) return m
      const i = pool.findIndex((q) => bare(q.t) === bare(t))
      const q = i < 0 ? Object.assign(tok(t, 0, rowY), { go: true, k: reduced ? 1 : 0 }) : pool.splice(i, 1)[0]
      q.t = t
      return q
    })
    const fresh = rowA.filter((q) => !q.x)
    place(rowA, rowY)
    fresh.forEach((q) => ((q.x = q.tx), (q.y = rowY)))
    m.tr = 0
    tapBoard()
    puff(mid(m), rowY + size * 0.4, 12, { w: size })
    if (line === 'l1') {
      // it is on its way: the x has ears now
      ear.on = m
      ear.k.t = 1
      const [ax, ay] = earSpot(m)
      ear.x = ax
      ear.y = ay
      later(500, () => sniff())
      const e = eq()
      if (e) e.fur = 0.5
    }
    if (line === 'back') return void back()
    await wait(620)
    if (r !== run) return
    const [a, b] = line === 'warm' ? [2, 3] : line === 'l1' ? [0, 1] : [2, 3]
    bump(rowA[a], rowA[b])
    await wait(420)
    if (r !== run) return
    rowB = makeRow(ln.next, laneY)
    await writeRow(rowB)
    await wait(200)
    if (r !== run) return
    if (line === 'l4') return void seven()
    busy = false
    canRub = true
    idle = 0
    controls()
    tell(`${fill(T.line, { t: spoken(ln.after, L) })} ${fill(T.copied, { t: spoken(ln.next, L) })}`)
    focusOn(rub)
  }

  /** The line above is gone. */
  const rubbed = async () => {
    const r = run
    const was = line
    busy = true
    canRub = false
    think = 0
    const old = rowA
    rowA = []
    clearWipe()
    term.hidden = true
    if (st === 'bear') return void wiped()
    if (was === 'l2') {
      // the sum jumps over the hole, and whatever was growing falls off it
      shed(old)
      now(4)
      strips[2].classList.add('is-skip')
      tell(T.bald[L])
      await wait(1100)
      if (r === run) void startLine('l4', true)
      return
    }
    rowA = rowB
    rowB = []
    place(rowA, rowY)
    if (was === 'l1') {
      // the ears will not rub out. They get down to the next line by themselves
      ear.free = true
      ear.vy = -size * 3.4
      ear.on = xTok(rowA)
      const e = eq()
      if (e) e.fur = 0.2
      later(300, () => e && (e.fur = 1))
      tell(T.ears[L])
      sniff()
      await wait(900)
    } else await wait(560)
    if (r !== run) return
    if (was === 'warm') {
      setNote('1313.warm', 1)
      await wait(900)
      if (r !== run) return
      blow(rowA)
      rowA = []
      hang()
      await wait(700)
      if (r === run) void startLine('l1', true)
      return
    }
    void startLine('l2', false)
  }
  const blow = (r: Tok[]) => {
    for (const q of r) puff(mid(q), q.y, 22, { w: widthOf(q.t) * size, h: size * 0.8, up: 40 })
    hush({ f: 700, to: 300, q: 0.6, dur: 0.3, vol: 0.06 })
    dirty = true
  }
  const shed = (r: Tok[]) => {
    if (ear.k.t) {
      puff(ear.x, ear.y - size * 0.1, 26, { c: '#c08a57', w: size * 0.7, h: size * 0.2 })
      fur(ear.x, ear.y, 16, size * 0.7)
    }
    ear.k.t = 0
    ear.on = null
    for (const q of r) if (q.fur) fur(mid(q), q.y + size * 0.1, 46, size * 0.7)
    hush({ f: 480, to: 160, q: 0.6, dur: 0.9, vol: 0.07, attack: 0.2 })
  }

  // ------------------------------------------------ seven
  const seven = async () => {
    const r = run
    go('seven')
    now(6)
    shed([])
    hush({ f: 420, to: 130, q: 0.5, dur: 1.5, vol: 0.09, attack: 0.3 })
    tell(T.seven[L])
    setNote('1313.seven', (getNote('1313.seven', 0) as number) + 1)
    await wait(1300)
    await ring()
    if (r !== run) return
    await say('seven')
    if (r !== run) return
    blow(rowA)
    blow(rowB)
    rowA = []
    rowB = []
    mail()
    await say('split')
  }
  const ring = async () => {
    const r = run
    if (off.t > 0.5) return
    sfx('telefone', { vol: 0.3 })
    cap(T.ring, 0.6)
    ringing = 1.5
    await wait(1500)
    if (r !== run) return
    ringing = 0
    sfx('telefone-tira', { vol: 0.4 })
    off.t = 1
  }
  const off = S(0, 90, 13)
  let ringing = 0

  // ------------------------------------------------ the whole sum
  /** What is on the board, larger than any term, while the chalk goes on by itself. */
  const big = { on: false, k: 0, y: 0, vy: 0, x: 0, s: 1, blink: 0 }
  const complete = async (h: 'wrote' | 'thought') => {
    const r = ++run
    how = h
    busy = moved = true
    canRub = false
    grabTerm = null
    if (st === 'mail') unmail()
    const old = rowA
    st = 'bear'
    go('bear')
    clearWipe()
    tell(T.drawn[L])
    setNote('1313.bear', (getNote('1313.bear', 0) as number) + 1)
    record('scp-1313', (getNote('1313.bear', 1) as number), 'bears')
    // the line that was missing is never seen: it goes up in dust as it is made
    const m = h === 'wrote' && line === 'l2' ? old[LINES.l2.move] : null
    if (m) {
      blow([m])
      rowA = old.filter((q) => q !== m)
      rowA.forEach((q) => ((q.tx = q.x), (q.ty = q.y)))
    }
    shake = 1
    growl(0.05, 0, 1)
    now(6)
    await wait(reduced ? 200 : 750)
    shake = 0
    shed([])
    old.forEach((q) => (q.fur = 0))
    blow(rowA)
    rowA = []
    rowB = []
    dirty = true
    await wait(380)
    const y = tall ? (rowY + laneY) / 2 : (rowY + laneY) / 2 - size * 0.1
    rowA = makeRow(['x', '='], y)
    const left = tall ? x0 + 4 : x0 + size * 0.7
    rowA.forEach((q, i) => ((q.x = q.tx = left + i * size * 1.02), (q.y = q.ty = y)))
    await writeRow(rowA)
    const roomW = x1 - (left + size * 2.1)
    const roomH = tall ? ledge - (win.y + win.h + 58) : ledge - H * 0.2
    big.s = Math.min(roomW / 270, roomH / 300)
    big.x = left + size * 2.1 + Math.min(roomW / 2, 150 * big.s)
    big.y = (tall ? win.y + win.h + 56 : H * 0.2) + (roomH - 290 * big.s) / 2 + 62 * big.s
    Object.assign(big, { on: true, k: reduced ? 1 : 0, vy: 0, blink: 0 })
    for (let i = 0; i < 16; i++) later(i * 160, () => r === run && big.k < 1 && scratch(2, 0.05))
    await wait(reduced ? 1300 : 3000)
    big.k = 1
    big.blink = 1
    await wait(160)
    big.blink = 0
    sniff(0.12)
    await wait(1000)
    // and off the board she goes
    if (!reduced) big.vy = -260 * big.s
    else big.on = false
    await wait(reduced ? 100 : 620)
    if (r !== run) return
    big.on = false
    // in calm mode nothing else asks for a new picture of the board
    dirty = true
    noteEl.classList.add('is-gone')
    await land()
    if (r !== run) return
    rowA = makeRow(LINES.back.row, rowY)
    rowA.forEach((q) => (q.k = 1))
    B.look = null
    await ring()
    if (r !== run) return
    await say(h)
    if (r !== run) return
    line = 'back'
    moved = busy = false
    canRub = true
    idle = 0
    controls()
    tell(`${fill(T.line, { t: spoken(LINES.back.row, L) })} ${T.curious[L]}`)
    focusOn(term)
    // whatever they try, somebody is on the way
    tried = 0
    later(17000, () => r === run && tried === 0 && void team())
  }
  let tried = 0
  const back = async () => {
    const r = run
    tried++
    await wait(500)
    if (r !== run) return
    tell(fill(T.line, { t: spoken(LINES.back.after, L) }))
    depth.t = 1
    B.cross.t = 0
    B.look = [-0.8, 0.1]
    sniff(0.14)
    fogUp()
    await say('back')
    if (r !== run) return
    busy = false
    canRub = true
    B.look = null
    controls()
    focusOn(rub)
    const was = tried
    later(7000, () => r === run && tried === was && void team())
  }
  const wiped = async () => {
    const r = run
    tried++
    tell(T.bare[L])
    B.look = [-0.8, 0.2]
    await wait(500)
    if (r !== run) return
    B.look = [0, 0.1]
    growl(0.08)
    B.cross.t = 0.8
    await say('wipe')
    if (r === run) void team()
  }

  // ------------------------------------------------ the next room
  const light = S(0, 30, 11)
  const depth = S(0, 26, 9)
  const bx = S(0, 22, 8)
  const crateX = S(-400, 18, 8), chiefX = S(9999, 26, 10), jarX = S(0, 260, 26)
  const lampSw = S(0, 26, 1.7)
  let gate = 0
  let gateGo = false
  let chairOff = 0
  let chairUp = false
  let team1 = false
  let jarOn = false
  let honey = 0.85
  let flick = 0
  const B = { on: false, ready: false, inside: false, fur: 0, drop: 0, vd: 0, sit: S(0, 120, 12), hx: S(0, 60, 12), hy: S(0, 60, 12), cross: S(1, 40, 10), jaw: S(0, 120, 14), l: S(0, 60, 11), r: S(0, 60, 11), back: S(0, 60, 10), look: null as Pt | null, blink: 0, walk: 0 }
  let fogs: { x: number; y: number; r: number; a: number }[] = []
  let marks: { x: number; y: number }[] = []
  const chairX = () => win.w * (tall ? 0.3 : 0.32)
  const muzzle = (): Pt => {
    const k = mix(kf, kn, depth.v)
    return [bx.v + B.hx.v * 14 * k, headY() + (26 + B.hy.v * 10) * k]
  }
  const headY = () => mix(win.h * 0.94 - 238 * kf, win.h * 0.44, depth.v) - B.sit.v * 48 * kf + B.drop
  const fogUp = () => {
    if (depth.v < 0.4) return
    const [mx, my] = muzzle()
    fogs.push({ x: mx, y: my + 8, r: 46 * mix(kf, kn, depth.v), a: 0.55 })
  }
  const land = async () => {
    const r = run
    depth.v = depth.t = 0
    bx.v = bx.t = win.w * 0.66
    Object.assign(B, { on: true, ready: false, inside: false, fur: reduced ? 1 : 0, drop: reduced ? 0 : -win.h * 1.1, vd: 0 })
    B.sit.v = B.sit.t = 0
    B.cross.v = B.cross.t = 1
    if (reduced) {
      // she fades in, already sitting on what is left of the chair
      chairOff = iron ? 0 : 1
      bx.v = bx.t = win.w * 0.5
      light.t = 1
      tell(`${T.lands[L]} ${iron ? '' : T.chair[L]}`)
      await wait(2200)
      depth.t = 1
      B.ready = true
      return
    }
    flick = 0.34
    light.t = 1
    await wait(520)
    if (r !== run) return
    tell(T.lands[L])
    await wait(700)
    B.cross.t = 1
    B.jaw.t = 0.7
    growl(0.15, 0, 1.2)
    await wait(1100)
    B.jaw.t = 0
    await wait(700)
    if (r !== run) return
    // a chair. Good
    B.look = [-0.9, 0.5]
    await wait(600)
    bx.t = chairX()
    await wait(1500)
    if (r !== run) return
    sfx('cadeira', { vol: 0.4 })
    chairUp = true
    B.sit.t = 1
    B.look = [0, 0]
    B.cross.t = 0.5
    await wait(1500)
    if (r !== run) return
    sfx('cadeira', { vol: 0.3, rate: 0.7 })
    note({ f: 320, to: 260, type: 'sawtooth', dur: 0.3, vol: 0.02 })
    B.look = [0, 0.9]
    await wait(900)
    if (r !== run) return
    if (!iron) {
      chairOff = 1
      chairUp = false
      B.sit.t = 0
      B.sit.v = 0.98
      B.sit.k = 420
      for (let i = 0; i < 5; i++) hush({ f: 1500 + i * 260, q: 1.5, dur: 0.05, vol: 0.16, at: i * 0.05 })
      thud(0.7)
      cap(T.crack, 0.5)
      tell(T.chair[L])
      B.jaw.t = 0.3
      await wait(900)
      B.jaw.t = 0
      B.sit.k = 120
      B.look = [0, 0]
      B.cross.t = 1
      huffS()
    } else {
      // the new one holds
      B.look = [0, 0]
      B.cross.t = 0.2
      await wait(700)
      B.sit.t = 0
      chairUp = false
    }
    await wait(1000)
    if (r !== run) return
    depth.t = 1
    bx.t = win.w * 0.5
    await wait(900)
    fogUp()
    huffS()
    B.ready = true
    controls()
  }
  const thud = (v = 1) => {
    note({ f: 72, to: 34, type: 'sine', dur: 0.42, vol: 0.34 * v })
    sfx('impacto', { vol: 0.35 * v })
    hush({ f: 260, to: 90, q: 0.6, dur: 0.3, vol: 0.16 * v })
    lampSw.s += 2.6 * v
    jolt = v
  }
  let jolt = 0

  const team = async () => {
    if (team1) return
    team1 = true
    grabTerm = null
    stage.classList.remove('is-held')
    const r = run
    busy = true
    canRub = false
    controls()
    for (const a of [0, 0.32]) sfx('batida-porta', { vol: 0.4, at: a, pan: 0.6 })
    B.look = [1, 0]
    await wait(1100)
    if (r !== run) return
    sfx('porta-madeira', { vol: 0.35, pan: 0.6 })
    depth.t = 0.22
    bx.t = win.w * 0.56
    B.cross.t = 0.55
    chiefX.v = win.w + 70 * kf
    chiefX.t = win.w * (tall ? 0.9 : 0.885)
    crateX.v = -140 * kf
    crateX.t = win.w * (tall ? 0.17 : 0.235)
    for (let i = 0; i < 6; i++) hush({ f: 170, q: 1.4, dur: 0.16, vol: 0.07, at: 0.4 + i * 0.2, pan: -0.4 })
    off.t = 0
    blow(rowA)
    rowA = []
    await wait(1500)
    if (r !== run) return
    B.look = null
    await say('who')
    if (r !== run) return
    jarOn = true
    jarX.v = jarX.t = win.w * 0.86
    tapBoard()
    go('honey')
    idle = 0
    await say('honey')
    if (r === run) focusOn(jarB)
  }
  const inCrate = async () => {
    const r = run
    st = 'bear'
    controls()
    bx.t = crateX.t
    depth.t = 0
    B.look = [-0.2, 0.8]
    B.ready = false
    controls()
    await wait(reduced ? 200 : 1500)
    if (r !== run) return
    B.inside = true
    await wait(500)
    gateGo = true
    sfx('porta-madeira', { vol: 0.3, rate: 1.4, pan: -0.3 })
    await wait(reduced ? 100 : 420)
    note({ f: 130, to: 66, type: 'triangle', dur: 0.16, vol: 0.2 })
    hush({ f: 900, dur: 0.05, vol: 0.12 })
    cap(T.bars, -0.3)
    tell(T.shut[L])
    B.look = [0.6, 0]
    B.cross.t = 0.1
    await say('go')
    if (r !== run) return
    // off they go, and the light with them
    const d = -win.w * 0.75
    crateX.t += d
    bx.t = crateX.t
    bx.k = crateX.k
    bx.c = crateX.c
    bx.v = crateX.v
    chiefX.t = win.w * (tall ? 0.6 : 0.62)
    for (let i = 0; i < 9; i++) hush({ f: 160, q: 1.4, dur: 0.16, vol: 0.07, at: i * 0.2, pan: -0.5 })
    await wait(2100)
    if (r !== run) return
    B.on = false
    controls()
    chiefX.t = win.w * 0.72
    mail()
    await say('post')
  }

  // ------------------------------------------------ the strips and the envelopes
  let put: Record<number, number> = {}
  let hold = 0
  let mailing = false
  let sx = 0, sy = 0, sw = 0, sh = 0
  const slotOf = (i: number): Pt => squat ? [sx + (i > 2 ? sw + 8 : 0), sy + (i % 3) * (sh + 6)] : [sx, sy + i * (sh + (tall ? 6 : 12))]
  const envAt = (e: number) => {
    const b = envs[e]
    return { x: b.offsetLeft + envBox.offsetLeft, y: b.offsetTop + envBox.offsetTop, w: b.offsetWidth, h: b.offsetHeight }
  }
  const move = (el: HTMLElement, px: number, py: number, rot = 0, sc = 1) => (el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${rot}deg) scale(${sc})`)
  /** On the string above the board, face down. */
  const pegs = () => {
    if (mailing) return void deal()
    const gap = tall ? 8 : 16
    const w = tall ? (x1 - x0 - gap * 4) / 5 : 74
    strips.forEach((q, i) => {
      q.style.width = `${w}px`
      q.style.height = `${tall ? 36 : 50}px`
      move(q, x0 + i * (w + gap), tall ? win.y + win.h + (squat ? 34 : 40) : H * 0.275, (rnd(i + 3) - 0.5) * 4)
    })
  }
  const hang = () => {
    strips.forEach((q) => q.classList.add('is-hung'))
    sfx('papel', { vol: 0.3 })
  }
  const deal = () => {
    sw = squat ? (x1 - x0 - 8) / 2 : tall ? Math.min(210, (x1 - x0) * 0.62) : Math.min(330, (x1 - x0) * 0.42)
    sh = tall ? 44 : 56
    sx = tall ? x0 : x0 + 10
    const all = 5 * sh + 4 * (tall ? 6 : 12)
    sy = tall ? win.y + win.h + (squat ? 36 : 40) : Math.max(H * 0.27, (H * 0.25 + ledge - all) / 2)
    strips.forEach((q, i) => {
      q.style.width = `${sw}px`
      q.style.height = `${sh}px`
      const n = Number(q.dataset.n)
      if (put[n] !== undefined) tuck(n)
      else move(q, ...slotOf(i), (rnd(i + 3) - 0.5) * 2)
    })
  }
  const tuck = (n: number) => {
    const e = envAt(put[n])
    const i = NUMS.filter((m) => put[m] === put[n]).indexOf(n)
    move(strips[n - 1], e.x + (e.w - sw) / 2 + (i ? 8 : -6), e.y - (tall ? 15 : 9) - i * 8 + (e.h - sh) * 0.3, i ? 3 : -2, Math.min(0.9, (e.w - 18) / sw))
  }
  const mail = () => {
    mailing = true
    busy = false
    put = {}
    hang()
    now(0)
    noteEl.classList.add('is-gone')
    envBox.hidden = false
    strips.forEach((q) => {
      const n = Number(q.dataset.n)
      q.classList.remove('is-skip')
      q.classList.add('is-mail')
      q.disabled = false
      q.setAttribute('aria-label', n === 3 ? T.fill[L] : fill(T.strip, { n: String(n), t: spoken(STRIPS[n].split(' ').join(''), L) }))
    })
    // once the bear is out there is nothing left to complete
    strips[2].disabled = !!how
    strips[2].classList.toggle('is-off', !!how)
    ask = false
    strips[2].querySelector('i')!.textContent = `${T.skipN[L]}: ${T.skip[L]}`
    go('mail')
    deal()
    idle = 0
    focusOn(strips[0])
  }
  const unmail = () => {
    mailing = false
    envBox.hidden = true
    strips.forEach((q) => {
      q.classList.remove('is-mail', 'is-off', 'is-in', 'is-up', 'is-ask')
      q.disabled = true
    })
    pegs()
  }
  let ask = false
  const label = () => envs.forEach((b, e) => b.setAttribute('aria-label', (hold ? fill(T.into, { n: String(hold), t: PEOPLE[e][L] }) : fill(T.env, { t: PEOPLE[e][L] }))))
  const pick = (n: number) => {
    strips.forEach((q) => q.classList.remove('is-up'))
    hold = hold === n ? 0 : n
    if (hold) strips[n - 1].classList.add('is-up'), tell(fill(T.held, { n: String(n) })), sfx('papel', { vol: 0.2 })
    stage.classList.toggle('is-hold', !!hold)
    label()
    if (hold) focusOn(envs[0])
  }
  const post = async (n: number, e: number) => {
    const r = run
    hold = 0
    stage.classList.remove('is-hold')
    label()
    const q = strips[n - 1]
    q.classList.remove('is-up')
    const next = NUMS.filter((m) => put[m] === e).find((m) => Math.abs(m - n) === 1)
    put[n] = e
    q.classList.add('is-in')
    q.disabled = true
    tuck(n)
    sfx('papel', { vol: 0.35 })
    if (!strips[2].classList.contains('is-off')) strips[2].classList.add('is-off'), (strips[2].disabled = true)
    if (next) {
      // neighbours: they start on the sum by themselves
      busy = true
      const b = envs[e]
      await wait(340)
      b.classList.add('is-fur')
      growl(0.13, 0, 1.1)
      cap(T.growl)
      tell(fill(T.furry, { n: String(Math.min(n, next)), m: String(Math.max(n, next)) }))
      await wait(reduced ? 900 : 1250)
      if (r !== run) return
      delete put[n]
      q.classList.remove('is-in')
      q.disabled = false
      deal()
      hush({ f: 500, to: 1300, q: 0.9, dur: 0.14, vol: 0.16 })
      await wait(260)
      b.classList.remove('is-fur')
      busy = false
      focusOn(q)
      await say(how ? 'pair' : 'pairh')
      return
    }
    tell(fill(T.inside, { n: String(n), t: PEOPLE[e][L] }))
    const rest = NUMS.filter((m) => put[m] === undefined)
    if (rest.length) return void focusOn(strips[rest[0] - 1])
    busy = true
    await wait(700)
    if (r !== run) return
    envBox.classList.add('is-sent')
    strips.forEach((s) => s.classList.add('is-sent'))
    for (const i of [0, 1, 2]) sfx('papel-grande', { vol: 0.25, at: i * 0.22 })
    if (how) await say('bath')
    else await wait(1100)
    if (r === run) end()
  }

  // ------------------------------------------------ the cloth over the board
  const end = () => {
    go('end')
    envBox.hidden = true
    unsay()
    if (off.t) sfx('telefone-poe', { vol: 0.3 })
    off.t = 0
    chiefX.t = win.w + 200
    light.t = 0.25
    const box = $('.kq-end')
    box.hidden = false
    box.querySelector('h2')!.textContent = (how ? T.endBh : T.end7h)[L]
    const p = box.querySelectorAll('p')
    p[0].textContent = (how ? T.endB : T.end7)[L]
    p[1].textContent = how === 'wrote' ? '' : (how ? T.endT : T.end7b)[L]
    // what it came to, on the cloth, in the green of the board
    const cv = box.querySelector('canvas')!
    const [cw, ch] = [300, 150]
    cv.width = cw * 2
    cv.height = ch * 2
    const g = cv.getContext('2d')!
    g.scale(2, 2)
    let px = 14
    for (const t of ['x', '=', how ? '@' : '7']) {
      g.save()
      g.translate(px, ch / 2)
      A.write(g, t, 96, 1, '#1b332b', 0)
      g.restore()
      px += widthOf(t) * 96 + 26
    }
    A.grain(g, tooth, 0, 0, cw, ch)
    sfx('tecido', { vol: 0.5 })
    hush({ f: 500, to: 200, q: 0.5, dur: 0.7, vol: 0.09, attack: 0.1 })
    scrollTo({ top: 0 })
    focusEnd(box.querySelector('h2')!)
  }
  const reset = () => {
    run++
    const had = !!how
    if (had) (iron = true), (chairOff = 0)
    marks = []
    talk++
    unsay()
    $('.kq-end').hidden = true
    envBox.classList.remove('is-sent')
    strips.forEach((q) => q.classList.remove('is-sent', 'is-in', 'is-off', 'is-skip'))
    unmail()
    hang()
    put = {}
    how = ''
    ear.k.v = ear.k.t = 0
    ear.on = null
    rowA = []
    rowB = []
    B.on = B.ready = B.inside = false
    gate = 0
    gateGo = team1 = jarOn = chairUp = false
    honey = 0.85
    fogs = []
    crateX.v = crateX.t = -400
    chiefX.v = chiefX.t = 9999
    light.t = 0
    bx.k = 22
    bx.c = 8
    // the note is back on the glass, with something new to say
    noteEl.classList.remove('is-gone')
    write1(had ? NOTE.bear : NOTE.seven)
    clearWipe()
    void startLine('l1', true)
  }

  // ------------------------------------------------ words
  let talk = 0
  let speaking = false
  const say = async (key: string) => {
    const mineT = ++talk
    const r = run
    const s = SAY[key]
    speaking = true
    sayEl.hidden = false
    sayEl.dataset.who = s.who
    sayEl.innerHTML = `<b>${esc(WHO[s.who][L])}</b><span>${esc(s.t[L])}</span>`
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    const v = await voice(`1313.${key}`, s.who === 'h' ? { through: 'phone' } : {})
    if (v.on) await Promise.race([v.done, wait(12000)])
    else await wait(1100 + s.t[L].length * 48)
    if (r === run) await wait(250)
    if (mineT === talk) speaking = false
  }
  const unsay = () => {
    talk++
    speaking = false
    sayEl.hidden = true
  }
  const write1 = (t: { en: string; 'pt-BR': string }) => {
    noteEl.querySelector('p')!.textContent = t[L]
    noteEl.classList.remove('is-turn')
    void noteEl.offsetWidth
    noteEl.classList.add('is-turn')
  }
  const help = stuck((n) => {
    if (st === 'mail') return void say(how ? 'post' : 'split')
    if (st === 'honey') return void say('honey')
    if (st === 'bear') return
    sfx('papel', { vol: 0.25 })
    const m = mine()
    if (st === 'gap') return write1(n % 2 ? NOTE.gap : NOTE.know)
    if (canRub) return write1(NOTE.rub)
    if (m) write1(line === 'l4' ? NOTE.halve : { en: NOTE.cross.en.replace('{t}', m.t.replace('-', '−')), 'pt-BR': NOTE.cross['pt-BR'].replace('{t}', `o ${m.t.replace('-', '−')}`) })
  }, { after: 13, times: 12, when: () => !busy && !speaking && scrollY < innerHeight * 0.4 })

  // ------------------------------------------------ hands
  const local = (e: PointerEvent): Pt => {
    const b = stage.getBoundingClientRect()
    return [e.clientX - b.left, e.clientY - b.top]
  }
  let ptr: Pt = [0, 0]
  stage.addEventListener('pointermove', (e) => ((ptr = local(e)), (dirty = true)))

  let grabTerm: { m: Tok; dx: number; dy: number; id: number; far: number; from: string; to: string; side: number; over: boolean } | null = null
  /** Has it gone past the equals sign? */
  const past = (q: NonNullable<typeof grabTerm>) => {
    const e = eq()
    return !!e && Math.sign(core(q.m) - mid(e)) !== q.side
  }
  term.addEventListener('pointerdown', (e) => {
    const m = mine()
    if (!m || e.button || grabTerm) return
    keys = false
    const [px, py] = local(e)
    term.setPointerCapture(e.pointerId)
    grabTerm = { m, dx: px - m.x, dy: py - m.y, id: e.pointerId, far: 0, from: m.t, to: LINES[line].to, side: Math.sign(mid(m) - mid(eq()!)), over: false }
    m.vx = m.vy = 0
    stage.classList.add('is-held')
    scratch(1, 0.04)
    if (line !== 'warm' && line !== 'l4') hush({ f: 900, to: 1500, q: 1.4, dur: 0.1, vol: 0.05 })
    help.ok()
  })
  term.addEventListener('pointermove', (e) => {
    const q = grabTerm
    if (!q || e.pointerId !== q.id) return
    const [px, py] = local(e)
    const [ox, oy] = [q.m.x, q.m.y]
    q.m.x = px - q.dx
    q.m.y = py - q.dy
    q.far = Math.max(q.far, Math.hypot(q.m.x - q.m.tx, q.m.y - q.m.ty))
    if (Math.random() < 0.35) puff(mid(q.m), q.m.y + size * 0.45, 1, { w: size * 0.6 })
    if (Math.hypot(q.m.x - ox, q.m.y - oy) > 7 && Math.random() < 0.3) scratch(1, 0.018)
    const o = past(q)
    // the missing line does not wait to be let go: across the equals sign it is complete, and nobody gets to read it
    if (o && st === 'gap') {
      grabTerm = null
      stage.classList.remove('is-held')
      return void complete('wrote')
    }
    if (o !== q.over) {
      q.over = o
      const was = signOf(q.m.t)
      q.m.t = o ? q.to : q.from
      // a sign more or less, but the number stays under the finger
      const d = (signOf(q.m.t) - was) * size
      q.m.x -= d
      q.dx += d
      // the sign changes under the finger, and the equals sign has to jump out of the way
      const e2 = eq()
      if (e2 && !reduced) e2.vy -= size * 7
      tapBoard()
      puff(q.m.x + size * 0.3, q.m.y, 14, { h: size * 0.4 })
    }
    dirty = true
  })
  const dropTerm = (e: PointerEvent) => {
    const q = grabTerm
    if (!q || e.pointerId !== q.id) return
    grabTerm = null
    stage.classList.remove('is-held')
    dirty = true
    if (e.type === 'pointerup' && q.over) return void cross()
    q.m.t = q.from
    if (e.type === 'pointerup' && q.far > 24) help.miss()
    // a tap shows where it wants to go
    if (q.far < 6 && !reduced) (q.m.vx += -q.side * size * 4), (q.m.vy -= size * 2.5), (hint = 1)
  }
  term.addEventListener('pointerup', dropTerm)
  term.addEventListener('pointercancel', dropTerm)
  term.addEventListener('click', (e) => {
    // a click with no pointer behind it: Enter, or a screen reader
    if (e.detail || !mine()) return
    keys = true
    void cross()
  })

  const er = { x: S(0, 160, 19), y: S(0, 160, 19) }
  let grabRub: { id: number; dx: number; dy: number } | null = null
  let cols: boolean[] = Array(24).fill(false)
  let heal = 0
  let spent = false
  const gWipe = () => wipeC.getContext('2d')!
  let wiping = false
  const clearWipe = () => {
    gWipe().clearRect(0, 0, W, H)
    cols = Array(24).fill(false)
    wiping = false
    heal = 0
  }
  const span = (): Pt => {
    const r = rowA
    return r.length ? [r[0].x, r[r.length - 1].x + widthOf(r[r.length - 1].t) * size] : [0, 1]
  }
  /** Felt over chalk, from one point to the next. */
  const sweep = (a: Pt, b: Pt) => {
    // the hand may still be going when the next line has slid up: that one is not to be touched
    if (!rowA.length || heal || busy || spent) return
    const y = rowA[0].ty
    const reach = size * 0.62 + eh * 0.5
    if (Math.abs(b[1] - y) > reach && Math.abs(a[1] - y) > reach) return
    const [l, r] = span()
    if (Math.max(a[0], b[0]) + ew / 2 < l || Math.min(a[0], b[0]) - ew / 2 > r) return
    const g = gWipe()
    wiping = true
    g.strokeStyle = '#000'
    g.lineCap = 'butt'
    g.globalAlpha = 0.86
    // wide enough for one pass, however it is held
    const [p, q] = [Math.min(a[0], b[0]) - ew * 0.46, Math.max(a[0], b[0]) + ew * 0.46]
    g.fillStyle = '#000'
    g.beginPath()
    g.roundRect(p, y - size * 0.86, q - p, size * 1.72, size * 0.2)
    g.fill()
    const n = cols.length
    for (let i = 0; i < n; i++) {
      const cx = mix(l, r, (i + 0.5) / n)
      if (cx > p && cx < q) {
        if (!cols[i]) smear(cx, y)
        if (!cols[i] && rowA.some((t) => cx > t.x && cx < t.x + widthOf(t.t) * size)) puff(cx, y + size * 0.2, 5, { h: size * 0.7, w: (r - l) / n })
        cols[i] = true
      }
    }
    dirty = true
    if (canRub && !busy && cols.filter(Boolean).length > n * 0.84) {
      later(60, () => void rubbed())
      busy = spent = true
    }
  }
  const rubSound = (d: number) => d > 3 && Math.random() < 0.4 && hush({ f: 420 + Math.random() * 160, q: 0.7, dur: 0.12, vol: Math.min(0.09, 0.02 + d * 0.002), attack: 0.03 })
  rub.addEventListener('pointerdown', (e) => {
    if (e.button || grabRub) return
    keys = false
    const [px, py] = local(e)
    rub.setPointerCapture(e.pointerId)
    grabRub = { id: e.pointerId, dx: px - er.x.v, dy: py - er.y.v }
    er.x.s = er.y.s = 0
    spent = false
    stage.classList.add('is-rubbing')
    sfx('tecido', { vol: 0.12 })
    help.ok()
  })
  rub.addEventListener('pointermove', (e) => {
    if (!grabRub || e.pointerId !== grabRub.id) return
    const [px, py] = local(e)
    const a: Pt = [er.x.v + ew / 2, er.y.v + eh / 2]
    er.x.v = px - grabRub.dx
    er.y.v = py - grabRub.dy
    const b: Pt = [er.x.v + ew / 2, er.y.v + eh / 2]
    rubSound(Math.hypot(b[0] - a[0], b[1] - a[1]))
    sweep(a, b)
    dirty = true
  })
  const dropRub = (e: PointerEvent) => {
    if (!grabRub || e.pointerId !== grabRub.id) return
    grabRub = null
    stage.classList.remove('is-rubbing')
    er.x.t = home[0]
    er.y.t = home[1]
    dirty = true
    if (!wiping || busy) return
    if (canRub && cols.filter(Boolean).length > 13) {
      // most of it is gone: the rest follows
      busy = true
      return void rubbed()
    }
    // the sum does not like being half rubbed out: it comes back
    heal = 1
    if (line !== 'warm') sniff(0.07)
    if (!canRub) help.miss()
  }
  rub.addEventListener('pointerup', dropRub)
  rub.addEventListener('pointercancel', dropRub)
  /** The whole line in one go: Enter on the eraser, or Delete anywhere. */
  const sweepAll = async () => {
    if (!canRub || busy || !rowA.length) return
    keys = true
    const r = run
    spent = false
    const [l, q] = span()
    const y = rowA[0].ty
    for (let i = 0; i <= 10; i++) {
      const a: Pt = [mix(l, q, Math.max(0, i - 1) / 10), y]
      const b: Pt = [mix(l, q, i / 10), y]
      er.x.v = er.x.t = b[0] - ew / 2
      er.y.v = er.y.t = y - eh / 2
      rubSound(20)
      sweep(a, b)
      await wait(reduced ? 8 : 34)
      if (r !== run) return
    }
    er.x.t = home[0]
    er.y.t = home[1]
  }
  rub.addEventListener('click', (e) => !e.detail && void sweepAll())
  const onKey = (e: KeyboardEvent) => {
    if ((e.key !== 'Delete' && e.key !== 'Backspace') || (e.target as HTMLElement).closest?.('input, textarea, select, dialog')) return
    if (rub.hidden || !canRub || busy) return
    e.preventDefault()
    void sweepAll()
  }
  addEventListener('keydown', onKey)

  // the glass
  let calmed = 0
  const knock = () => {
    if (!B.ready || !B.on) return
    note({ f: 520, to: 380, type: 'triangle', dur: 0.07, vol: 0.12, pan: 0.5 })
    note({ f: 500, to: 370, type: 'triangle', dur: 0.07, vol: 0.12, at: 0.14, pan: 0.5 })
    B.look = [0, 0.1]
    B.cross.t = 1
    B.back.t = 1
    clearTimeout(calmed)
    later(330, () => {
      huffS()
      fogUp()
      B.jaw.t = 0.45
      growl(0.1, 0.2, 0.7)
      tell(T.huff[L])
      if (depth.t > 0.7) {
        const left = ptr[0] - win.x < win.w / 2
        ;(left ? B.l : B.r).t = 1
        later(380, () => marks.length < 6 && marks.push({ x: lim(ptr[0] - win.x, 50, win.w - 50) || win.w * 0.7, y: win.h * 0.3 }))
      }
    })
    calmed = later(1700, () => {
      B.jaw.t = B.l.t = B.r.t = B.back.t = 0
      B.cross.t = 0.5
      B.look = null
    })
  }
  glassB.addEventListener('click', knock)

  // the jar
  let grabJar: { id: number; dx: number } | null = null
  const jarTo = (v: number) => {
    jarX.t = lim(v, 34, win.w - 34)
    dirty = true
  }
  jarB.addEventListener('pointerdown', (e) => {
    if (e.button || st !== 'honey') return
    keys = false
    jarB.setPointerCapture(e.pointerId)
    grabJar = { id: e.pointerId, dx: local(e)[0] - jarX.v }
    stage.classList.add('is-jar')
    help.ok()
  })
  jarB.addEventListener('pointermove', (e) => {
    if (!grabJar || e.pointerId !== grabJar.id) return
    const was = jarX.v
    jarTo(local(e)[0] - grabJar.dx)
    jarX.v = jarX.t
    jarX.s = 0
    if (Math.abs(jarX.v - was) > 4 && Math.random() < 0.3) hush({ f: 1300, q: 3, dur: 0.06, vol: 0.02 })
  })
  const dropJar = (e: PointerEvent) => {
    if (!grabJar || e.pointerId !== grabJar.id) return
    grabJar = null
    stage.classList.remove('is-jar')
  }
  jarB.addEventListener('pointerup', dropJar)
  jarB.addEventListener('pointercancel', dropJar)
  jarB.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!d) return
    e.preventDefault()
    keys = true
    jarTo(jarX.t + d * win.w * 0.09)
  })
  jarB.addEventListener('click', (e) => {
    if (e.detail || st !== 'honey') return
    keys = true
    jarTo(jarX.t - win.w * 0.16)
  })

  // strips and envelopes
  for (const q of strips) {
    const n = Number(q.dataset.n)
    let g: { id: number; dx: number; dy: number; px: number; py: number; on: boolean } | null = null
    let dragged = false
    q.addEventListener('pointerdown', (e) => {
      if (e.button || n === 3 || st !== 'mail' || busy || q.disabled) return
      const [px, py] = local(e)
      const [a, b] = slotOf(n - 1)
      q.setPointerCapture(e.pointerId)
      dragged = false
      g = { id: e.pointerId, dx: px - a, dy: py - b, px, py, on: false }
      help.ok()
    })
    const near = (px: number, py: number) => envs.findIndex((_, i) => {
      const b = envAt(i)
      return px > b.x - 16 && px < b.x + b.w + 16 && py > b.y - 22 && py < b.y + b.h + 22
    })
    q.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return
      const [px, py] = local(e)
      if (!g.on && Math.hypot(px - g.px, py - g.py) < 7) return
      if (!g.on) sfx('papel', { vol: 0.2 })
      g.on = dragged = true
      q.classList.add('is-drag')
      move(q, px - g.dx, py - g.dy, 0)
      const i = near(px, py)
      envs.forEach((b, k) => b.classList.toggle('is-near', k === i))
    })
    const done = (e: PointerEvent) => {
      if (!g || e.pointerId !== g.id) return
      const on = g.on
      g = null
      q.classList.remove('is-drag')
      envs.forEach((b) => b.classList.remove('is-near'))
      if (!on) return
      const i = near(...local(e))
      keys = false
      if (e.type === 'pointerup' && i >= 0 && !busy) void post(n, i)
      else deal()
    }
    q.addEventListener('pointerup', done)
    q.addEventListener('pointercancel', done)
    q.addEventListener('click', (e) => {
      if (st !== 'mail' || busy || dragged) return void (dragged = false)
      keys = !e.detail
      if (n !== 3) return pick(n)
      // the card. Once it asks, twice it is an answer
      if (!ask) {
        ask = true
        q.querySelector('i')!.textContent = T.fill[L]
        q.classList.add('is-ask')
        sniff(0.12)
        return
      }
      void complete('wrote')
    })
  }
  envs.forEach((b, i) => b.addEventListener('click', (e) => {
    if (!hold || busy) return
    keys = !e.detail
    void post(hold, i)
  }))
  $('.kq-again').addEventListener('click', reset)

  // ------------------------------------------------ every frame
  let raf = 0
  let last = performance.now()
  let boilT = 0
  let boil = 0
  let idle = 0
  let hint = 0
  const away = () => document.hidden || scrollY > innerHeight * 0.4 || !!document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.033, (t - last) / 1000)
    last = t
    if (document.hidden || scrollY > H) return
    clock += dt
    let live = !!(grabTerm || grabRub || grabJar || bits.length || big.on || shake || heal || ringing || jolt > 0.02)
    // terms
    for (const r of [rowA, rowB]) for (const q of r) {
      if (q.go && q.k < 1) (q.k = Math.min(1, q.k + dt * (6.2 / (0.7 + q.t.length)))), (live = true)
      if (grabTerm?.m === q) continue
      if (reduced) {
        if (q.x !== q.tx || q.y !== q.ty) (q.x = q.tx), (q.y = q.ty), (dirty = true)
        continue
      }
      q.vx += ((q.tx - q.x) * 150 - q.vx * 19) * dt
      q.vy += ((q.ty - q.y) * 150 - q.vy * 17) * dt
      q.x += q.vx * dt
      q.y += q.vy * dt
      q.vr += ((q.tr - q.rot) * 120 - q.vr * 12) * dt
      q.rot += q.vr * dt
      if (Math.abs(q.vx) + Math.abs(q.vy) > 1 || Math.abs(q.vr) > 0.01) live = true
    }
    if (!busy) idle += dt
    hint = Math.max(0, hint - dt * 0.4)
    // at the gap the five leans over by itself, and the head does the rest
    const m = mine()
    if (st === 'gap' && m && !grabTerm) {
      const lean = reduced ? 0.7 : 0.6 + 0.6 * think
      const e = eq()!
      const s = slots(rowA.map((q) => q.t))
      m.tx = s[1] + size * 0.16 * lean + (reduced ? 0 : Math.sin(clock * 2.1) * size * 0.02 * (1 + think))
      m.tr = 0.17 * lean
      e.fur = Math.max(e.fur, 0.55 + think * 0.45)
      if (!reduced && !away() && !grabRub) {
        const was = think
        if (idle > 6) think = Math.min(1, think + dt / 34)
        for (const q of [0.12, 0.4, 0.66, 0.86]) if (was < q && think >= q) sniff(0.06 + q * 0.09), (ear.tw = 1), q > 0.8 && growl(0.05)
        if (think >= 1 && !busy) void complete('thought')
      }
      live = true
    }
    // the ears
    step1(ear.k, dt)
    ear.tw = Math.max(0, ear.tw - dt * 1.4)
    if (ear.on) {
      const [ax, ay] = earSpot(ear.on)
      if (ear.free && !reduced) {
        ear.vy += size * 13 * dt
        ear.y += ear.vy * dt
        ear.x += (ax - ear.x) * Math.min(1, dt * 6)
        if (ear.vy > 0 && ear.y >= ay) (ear.free = false), tapBoard(), puff(ax, ay, 8, { c: '#c08a57' }), (ear.tw = 1)
        live = true
      } else (ear.x = ax), (ear.y = ay), (ear.free = false)
    }
    if (Math.abs(ear.k.v - ear.k.t) > 0.01) live = true
    // the eraser
    if (!grabRub) for (const q of [er.x, er.y]) step1(q, dt), Math.abs(q.v - q.t) > 0.4 && (live = true)
    if (heal) {
      heal = Math.max(0, heal - dt * 1.5)
      if (!heal) clearWipe()
    }
    for (const b of bits) {
      b.vy += b.g * dt
      b.vx *= 1 - dt * 1.6
      b.x += b.vx * dt
      b.y += b.vy * dt
      if (b.y > ledge - 2) (b.y = ledge - 2), (b.vy = b.vx = 0), (b.a -= dt * 0.9)
      else b.a -= dt * 0.45
    }
    bits = bits.filter((b) => b.a > 0)
    if (big.on) {
      if (big.k < 1) big.k = Math.min(1, big.k + dt / 2.7)
      if (big.vy) (big.vy += 2300 * big.s * dt), (big.y += big.vy * dt)
    }
    ringing = Math.max(0, ringing - dt)
    if (Math.abs(off.v - off.t) > 0.005) step1(off, dt), (live = true)
    // the next room
    const next = nextRoom(dt)
    boilT += dt
    if (!reduced && boilT > 0.16) (boilT = 0), (boil = (boil + 1) % 4), (dirty = true)
    if (live || dirty) paint()
    if ((next || dirty) && (light.v > 0.004 || light.t > 0)) paintWin()
    dirty = false
    overlay()
  }
  const nextRoom = (dt: number): boolean => {
    // in calm mode the room comes up slowly and nothing else moves by itself
    if (reduced) light.v += lim(light.t - light.v, -dt * 0.6, dt * 0.6)
    for (const q of [...(reduced ? [] : [light]), depth, bx, crateX, chiefX, jarX, lampSw, B.sit, B.cross, B.jaw, B.l, B.r, B.back]) step1(q, dt)
    if (light.v < 0.004 && !light.t) return false
    flick = Math.max(0, flick - dt)
    jolt = Math.max(0, jolt - dt * 3)
    if (B.on) {
      if (B.drop < 0) {
        B.vd += win.h * 7 * dt
        B.drop += B.vd * dt
        if (B.drop >= 0) {
          B.drop = 0
          thud()
          cap(T.thud, 0.6)
          for (let i = 0; i < 3; i++) fogs.push({ x: bx.v + (i - 1) * 50 * kf, y: win.h * 0.95, r: 60 * kf, a: 0.4 })
        }
      } else if (B.fur < 1) {
        const was = B.fur
        B.fur = Math.min(1, B.fur + dt / 2.1)
        if (Math.floor(was * 9) !== Math.floor(B.fur * 9)) hush({ f: 700 + B.fur * 700, q: 0.7, dur: 0.12, vol: 0.04, pan: 0.5 })
      }
      B.walk += Math.abs(bx.s) * dt * 0.06
      if (Math.abs(bx.s) > 30 && Math.floor(B.walk / Math.PI) !== Math.floor((B.walk - Math.abs(bx.s) * dt * 0.06) / Math.PI)) note({ f: 66, to: 44, dur: 0.12, vol: 0.08, pan: 0.5 })
      // she looks at whatever moves
      let to: Pt = B.look ?? [lim((ptr[0] - win.x - bx.v) / (W * 0.4), -1, 1), lim((ptr[1] - win.y - headY()) / (H * 0.5), -1, 1)]
      if (st === 'honey') to = [lim((jarX.v - bx.v) / (win.w * 0.25), -1, 1), 0.75]
      B.hx.t = to[0]
      B.hy.t = to[1]
      step1(B.hx, dt)
      step1(B.hy, dt)
      B.blink = Math.max(0, B.blink - dt * 7)
      if (!reduced && Math.random() < dt * 0.25) B.blink = 1
      if (st === 'honey') {
        const goal = lim(jarX.v, crateX.v, win.w * 0.8)
        // never in a hurry
        bx.t = reduced ? goal : mix(bx.t, goal, Math.min(1, dt * 1.7))
        if (jarX.v < crateX.v + win.w * 0.1 && Math.abs(bx.v - crateX.v) < win.w * 0.12) {
          grabJar = null
          stage.classList.remove('is-jar')
          void inCrate()
        }
        honey = Math.max(0.2, honey - dt * 0.02)
      }
    }
    if (gateGo && gate < 1) gate = reduced ? 1 : Math.min(1, gate + dt * (0.6 + gate * 6))
    for (const f of fogs) f.a -= dt * 0.16
    fogs = fogs.filter((f) => f.a > 0)
    return true
  }

  // ------------------------------------------------ drawing
  const drawTok = (g: G, q: Tok) => {
    if (q.k <= 0) return
    const w = widthOf(q.t) * size
    const j = shake && !reduced ? (Math.random() - 0.5) * size * 0.12 : 0
    g.save()
    g.translate(q.x + w / 2 + j, q.y + size * 0.4 + j)
    g.rotate(q.rot)
    g.translate(-w / 2, -size * 0.4)
    A.write(g, q.t, size, q.k, CHALK, reduced ? 0 : boil)
    g.restore()
  }
  const furTok = (g: G, q: Tok) => {
    if (!q.fur || q.t !== '=' || q.k < 1) return
    const b = reduced ? 0 : Math.sin(clock * 1.7) * 0.25
    A.hairs(g, [q.x + size * 0.05, q.y - size * 0.01], [q.x + size * 0.62, q.y - size * 0.02], size * 0.17, q.fur, 3, b)
    A.hairs(g, [q.x + size * 0.05, q.y + size * 0.23], [q.x + size * 0.61, q.y + size * 0.24], size * 0.17, q.fur, 90, b)
  }
  const paint = () => {
    const g = gTop
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    const held = grabTerm
    rowA.forEach((q) => q !== held?.m && drawTok(g, q))
    if (wiping) {
      g.save()
      g.globalCompositeOperation = 'destination-out'
      g.globalAlpha = heal || 1
      g.drawImage(wipeC, 0, 0, W, H)
      g.restore()
    }
    rowB.forEach((q) => drawTok(g, q))
    const m = mine()
    const e = eq()
    if (held && e) {
      // where it is going to land
      drawTok(g, held.m)
      const to = held.to
      const line2 = line === 'l2' ? ['2x', '=', '19', '-5'] : LINES[line].after
      const px = slots(line2)[line2.indexOf(to)]
      const w = widthOf(to) * size
      g.save()
      g.globalAlpha = held.over ? 0.95 : 0.5
      g.setLineDash([size * 0.09, size * 0.1])
      A.chalk(g, A.curve([[px - 8, rowY - size * 0.62], [px + w + 8, rowY - size * 0.6], [px + w + 10, rowY + size * 0.64], [px - 8, rowY + size * 0.62]], true, 6), 2.6)
      g.restore()
    } else if (m && e && (st === 'warm' || st === 'sum') && !busy) {
      // an arrow over the equals sign, as somebody drew it to explain
      const wantsHelp = line === 'warm' ? idle > 0.5 : idle > 5 || hint > 0
      if (wantsHelp) {
        const after = LINES[line].after
        const to = LINES[line].to
        const ax = mid(m)
        const bx2 = slots(after)[after.indexOf(to)] + (widthOf(to) * size) / 2
        const top = rowY - size * 0.72
        const k = reduced ? 1 : ease(((line === 'warm' ? idle - 0.5 : Math.max(idle - 5, hint)) % 4.4) * 1.1)
        const p = A.curve([[ax, top], [mix(ax, bx2, 0.5), top - size * 0.42], [bx2, top]], false, 12)
        g.save()
        g.globalAlpha = 0.85
        A.chalk(g, p, Math.max(2.6, size * 0.03), CHALK, k, boil)
        if (k > 0.97) A.chalk(g, [[bx2 - size * 0.13 * Math.sign(bx2 - ax) - size * 0.05, top - size * 0.19], [bx2, top], [bx2 + size * 0.1 * Math.sign(bx2 - ax), top - size * 0.2]], Math.max(2.6, size * 0.03), CHALK, 1, boil)
        g.restore()
      }
    }
    if (st === 'gap' && think > 0.05) {
      // what the head is getting to, all by itself: the answer, on the empty line below. The step before it stays out of sight
      const [l, r] = span()
      g.save()
      g.globalAlpha = 0.16 + think * 0.34
      g.translate((l + r) / 2 - widthOf('@') * size * 0.5, laneY)
      A.write(g, '@', size, Math.min(0.9, think), CHALK, boil)
      g.restore()
    }
    if (canRub && !busy && !grabRub && !wiping && rowA.length && idle > (st === 'gap' ? 1.5 : 0.8) && !held && st !== 'bear') {
      // the way the eraser goes
      const [l, r] = span()
      const y = rowY
      const k = reduced ? 1 : ease((idle % 4) * 0.8)
      g.save()
      g.globalAlpha = 0.34
      A.chalk(g, A.curve([[r, y + size * 0.7], [mix(l, r, 0.72), y + size * 0.62], [mix(l, r, 0.4), y + size * 0.74], [l, y + size * 0.66]], false, 8), size * 0.05, CHALK, k, boil)
      g.restore()
    }
    if (ear.k.v > 0.02 && big.on === false) {
      g.save()
      g.translate(ear.x, ear.y)
      const w = xIn('x')![1] * size
      A.ears(g, w, Math.min(1.15, ear.k.v), (reduced ? 0 : Math.sin(clock * 9) * 0.35) * ear.tw + think * 0.2, A.BROWN, boil)
      g.restore()
    }
    if (big.on) {
      g.save()
      g.beginPath()
      g.rect(0, 0, W, ledge)
      g.clip()
      g.translate(big.x, big.y)
      g.scale(big.s, big.s)
      if (big.vy) g.rotate(Math.min(0.5, big.vy / 6000))
      bear.draw(g, { k: big.k, cross: 0.8, blink: big.blink, boil, hx: big.k < 1 ? 0 : lim((ptr[0] - big.x) / 500, -1, 1), hy: big.k < 1 ? 0 : lim((ptr[1] - big.y) / 500, -1, 1), breath: Math.sin(clock * 3), back: big.vy ? 1 : 0 })
      g.restore()
    }
    // the telephone; on a narrow screen the envelopes need its place
    g.save()
    if (tall && mailing) g.globalAlpha = 0
    g.translate(phoneAt[0] + (ringing && !reduced ? Math.sin(clock * 70) * 1.6 : 0), phoneAt[1] - 3)
    g.scale(phoneAt[2], phoneAt[2])
    A.phone(g, off.v, boil)
    if (ringing && !mailing) for (const q of [-1, 1]) for (const r of [0, 1]) A.chalk(g, [[q * (50 + r * 9), -50 - r * 5], [q * (58 + r * 10), -60 - r * 7]], 2.6)
    g.restore()
    if (jarOn) {
      const k = (tall ? 0.82 : 1.25)
      g.save()
      g.translate(win.x + jarX.v, win.y + win.h + 17)
      g.scale(k, k)
      A.jar(g, T.honey[L], honey, boil)
      g.restore()
    }
    A.grain(g, tooth, 0, 0, W, H)
    rowA.forEach((q) => !wiping && furTok(g, q))
    for (const b of bits) {
      g.globalAlpha = lim(b.a)
      if (b.hair) {
        g.strokeStyle = b.c
        g.lineWidth = 1.5
        const a = b.x * 0.08 + b.y * 0.01
        g.beginPath()
        g.moveTo(b.x, b.y)
        g.quadraticCurveTo(b.x + Math.cos(a) * b.hair * 0.6, b.y + Math.sin(a) * b.hair * 0.6 - 2, b.x + Math.cos(a) * b.hair, b.y + Math.sin(a) * b.hair)
        g.stroke()
      } else A.oval(g, b.c, b.x, b.y, b.r)
    }
    g.globalAlpha = 1
    // the eraser is in front of everything, and shuffles when it is wanted
    if (['warm', 'sum', 'gap', 'bear'].includes(st)) {
      const want = canRub && !busy && !grabRub && idle > 0.6 && !reduced && st !== 'bear'
      g.save()
      g.translate(er.x.v + (want ? Math.sin(clock * 5) * 5 : 0), er.y.v - (want ? Math.abs(Math.sin(clock * 5)) * 3 : 0))
      A.eraser(g, ew, eh, boil)
      g.restore()
    }
  }
  /** Chalk goes on a sheet of its own, so that its holes do not make holes in the bear. */
  const chalkOn = (g: G, f: (q: G) => void) => {
    const q = layer.getContext('2d')!
    q.setTransform(1, 0, 0, 1, 0, 0)
    q.clearRect(0, 0, layer.width, layer.height)
    q.setTransform(dpr, 0, 0, dpr, 0, 0)
    f(q)
    A.grain(q, tooth, 0, 0, win.w, win.h, 0.85)
    g.drawImage(layer, 0, 0, win.w, win.h)
  }
  const paintWin = () => {
    const g = gWin
    const [w, h] = [win.w, win.h]
    const l = lim(flick > 0.17 ? 0.15 : light.v)
    const floor = h * 0.94
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    if (l < 0.005) return
    g.save()
    if (jolt > 0.02 && !reduced) g.translate(0, Math.sin(clock * 60) * jolt * 4)
    g.globalAlpha = l
    chalkOn(g, (q) => {
      const c = 'rgb(234 241 230 / 0.6)'
      // back wall, floor, a coat on a hook, the lamp
      A.chalk(q, [[0, h * 0.74], [w, h * 0.74]], 2, c, 1, boil)
      for (let i = 0; i < 7; i++) A.chalk(q, [[w * (i / 6), h * 0.75], [w * (i / 6) + (i - 3) * w * 0.05, h]], 1.4, 'rgb(234 241 230 / 0.28)', 1, boil)
      const cx = w * 0.87
      A.chalk(q, [[cx, h * 0.27], [cx, h * 0.31]], 4, c)
      const u = h * 0.0042
      const at = (p: Pt[]): Pt[] => p.map(([a, b]) => [cx + a * u, h * 0.31 + b * u])
      A.chalk(q, at([[-6, 0], [-20, 7], [-27, 48], [-17, 50], [-13, 26], [-15, 76], [15, 76], [13, 26], [17, 50], [27, 48], [20, 7], [6, 0]]), 2.4, c, 1, boil)
      A.chalk(q, at([[-6, 0], [0, 14], [6, 0]]), 2, c, 1, boil)
      A.chalk(q, at([[0, 14], [0, 76]]), 1.8, c, 1, boil)
      for (const b of [26, 40, 54]) A.oval(q, c, cx + 4 * u, h * 0.31 + b * u, 1.7)
      q.save()
      q.translate(w * 0.5, 0)
      q.rotate(lampSw.v * 0.12)
      A.chalk(q, [[0, 0], [0, h * 0.11]], 2, c)
      A.chalk(q, [[-w * 0.075, h * 0.17], [-w * 0.03, h * 0.11], [w * 0.03, h * 0.11], [w * 0.075, h * 0.17], [-w * 0.075, h * 0.17]], 3, CHALK, 1, boil)
      A.path1(q, [[-w * 0.07, h * 0.175], [w * 0.07, h * 0.175], [w * 0.36, h], [-w * 0.36, h]], 'rgb(234 241 230 / 0.09)')
      q.restore()
      q.save()
      q.translate(chairX(), floor)
      q.scale(kf * 1.05, kf * 1.05)
      A.chair(q, chairOff, iron, boil)
      q.restore()
      if (crateX.v > -300) {
        q.save()
        q.translate(crateX.v, floor)
        q.scale(kf, kf)
        A.crate(q, false, 0, T.crate[L], boil)
        q.restore()
      }
    })
    if (B.on) {
      const inside = B.inside ? 0.8 : 1
      const k = mix(kf, kn, depth.v) * inside
      const y = B.inside ? floor - 238 * k : headY()
      const step = Math.sin(B.walk) * Math.min(1, Math.abs(bx.s) / 60)
      g.save()
      g.globalAlpha = l
      A.oval(g, 'rgb(6 16 12 / 0.35)', bx.v, mix(floor, h * 1.3, depth.v), 118 * k, 14 * k)
      g.translate(bx.v, y)
      g.scale(k, k)
      bear.draw(g, { fur: B.fur, hx: B.hx.v, hy: B.hy.v, cross: lim(B.cross.v), jaw: lim(B.jaw.v), l: lim(B.l.v), r: lim(B.r.v), back: lim(B.back.v), blink: B.blink, breath: reduced ? 0 : Math.sin(clock * 2.2), lean: step, tilt: step * 0.05 + (st === 'honey' && !reduced ? Math.sin(clock * 1.3) * 0.03 : 0), boil, bg: '#1d362d' })
      g.restore()
    }
    g.globalAlpha = l
    chalkOn(g, (q) => {
      if (chairUp) {
        // the legs of the chair, under all that
        q.save()
        q.translate(chairX(), floor)
        q.scale(kf * 1.05, kf * 1.05)
        for (const [a, b] of [[-34, -42], [34, 42]]) A.chalk(q, [[a, -50], [b, 0]], 4, CHALK, 1, boil)
        q.restore()
      }
      if (crateX.v > -300) {
        q.save()
        q.translate(crateX.v, floor)
        q.scale(kf, kf)
        A.crate(q, true, gate, T.crate[L], boil)
        q.restore()
      }
      if (chiefX.v < w + 100) {
        q.save()
        q.translate(chiefX.v, floor + 6)
        q.scale(kf * 1.08, kf * 1.08)
        A.chief(q, st === 'honey' || gate > 0 ? 1 : 0, speaking && sayEl.dataset.who === 'c' && !reduced ? Math.sin(clock * 7) : 0, boil)
        q.restore()
      }
    })
    g.restore()
    // on the glass itself
    for (const f of fogs) {
      const q = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.5)
      q.addColorStop(0, `rgb(226 238 230 / ${(f.a * l).toFixed(3)})`)
      q.addColorStop(1, 'rgb(226 238 230 / 0)')
      g.fillStyle = q
      g.fillRect(f.x - f.r * 1.5, f.y - f.r * 1.5, f.r * 3, f.r * 3)
    }
    g.globalAlpha = 0.3 * l
    for (const p of marks) {
      A.oval(g, CHALK, p.x, p.y, 15 * kn * 0.5, 11 * kn * 0.5)
      for (let i = 0; i < 4; i++) A.oval(g, CHALK, p.x + (i - 1.5) * 10 * kn * 0.5, p.y - (15 + (i % 3 ? 4 : 0)) * kn * 0.5, 4 * kn * 0.5)
    }
    g.globalAlpha = 0.07
    g.strokeStyle = CHALK
    g.lineWidth = w * 0.05
    g.beginPath()
    g.moveTo(w * 0.05, h * 0.42)
    g.lineTo(w * 0.33, -h * 0.05)
    g.moveTo(w * 0.17, h * 0.45)
    g.lineTo(w * 0.47, -h * 0.05)
    g.stroke()
    g.globalAlpha = 1
  }
  /** The buttons go where the drawings are. */
  const overlay = () => {
    const m = mine()
    if (m && !term.hidden) {
      const w = Math.max(56, widthOf(m.t) * size + 22)
      const h = Math.max(60, size * 1.1)
      term.style.width = `${w}px`
      term.style.height = `${h}px`
      term.style.transform = `translate(${(mid(m) - w / 2).toFixed(1)}px, ${(m.y - h / 2 + size * 0.06).toFixed(1)}px)`
    }
    if (!rub.hidden) {
      rub.style.width = `${ew + 12}px`
      rub.style.height = `${eh + 12}px`
      rub.style.transform = `translate(${(er.x.v - 6).toFixed(1)}px, ${(er.y.v - 6).toFixed(1)}px)`
    }
    if (!jarB.hidden) jarB.style.transform = `translate(${(win.x + jarX.v - 40).toFixed(1)}px, ${(win.y + win.h - (tall ? 48 : 74)).toFixed(1)}px)`
  }

  // ------------------------------------------------ coming in
  const air = loop('noite', 0.1)
  const hum = loop('lampada', 0.05)
  const q = A.sheet(200, 200)
  const qg = q.getContext('2d')!
  qg.fillStyle = '#000'
  qg.fillRect(0, 0, 200, 200)
  A.grain(qg, tooth, 0, 0, 200, 200, 0.8)
  stage.style.setProperty('--tooth', `url(${q.toDataURL()})`)
  noteEl.querySelector('p')!.textContent = (seenBear ? NOTE.bear : seen7 ? NOTE.seven : NOTE.first)[L]
  label()
  measure()
  er.x.v = er.x.t = home[0]
  er.y.v = er.y.t = home[1]
  const same = performance.now() - keep.at < 400
  if (same && keep.st !== 'warm') {
    // only the language changed
    how = keep.how
    strips.forEach((s) => s.classList.add('is-hung'))
    if (keep.st === 'mail') {
      mail()
      for (const n of NUMS) if (keep.put[n] !== undefined) (put[n] = keep.put[n]), strips[n - 1].classList.add('is-in'), (strips[n - 1].disabled = true)
      if (Object.keys(put).length) strips[2].classList.add('is-off'), (strips[2].disabled = true)
      requestAnimationFrame(deal)
    } else if (keep.st === 'seven') mail()
    else if (keep.st === 'end') end()
    else if (keep.st === 'bear' || keep.st === 'honey') {
      noteEl.classList.add('is-gone')
      Object.assign(B, { on: true, ready: true, fur: 1 })
      chairOff = 1
      light.v = light.t = 1
      depth.v = depth.t = 1
      bx.v = bx.t = win.w * 0.5
      go('bear')
      void team()
    } else {
      if (keep.line === 'l2') {
        ear.k.t = 1
        rowA = makeRow(LINES.l2.row, rowY)
        rowA.forEach((s) => (s.k = 1))
        ear.on = rowA[0]
        void startLine('l2', false)
      } else void startLine(keep.line, true)
    }
  } else {
    go('warm')
    void ctx.entered.then(async () => {
      await wait(500)
      if (seenBear || seen7) hang(), void startLine('l1', true)
      else void startLine('warm', true)
    })
  }
  const ro = new ResizeObserver(() => measure())
  ro.observe(stage)
  raf = requestAnimationFrame(frame)
  ctx.onEnd(() => {
    keep = { at: performance.now(), st, line, how, put: { ...put } }
    run++
    talk++
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    air.stop()
    hum.stop()
    removeEventListener('keydown', onKey)
  })
}

const envelope = (i: number) => {
  // fur, for when two neighbours meet inside
  let f = ''
  for (let k = 0; k < 340; k++) {
    const a = rnd(k + i * 200)
    const side = k % 4
    const [px, py, dx, dy] = side === 0 ? [a * 200, 2, 0, -1] : side === 1 ? [a * 200, 118, 0, 1] : side === 2 ? [2, a * 118, -1, 0] : [198, a * 118, 1, 0]
    const l = 7 + rnd(k * 3.3) * 14
    const s = (rnd(k * 7.7) - 0.5) * 12
    f += `<path d="M${px.toFixed(1)} ${py.toFixed(1)}q${(dx * l * 0.6 + s * 0.2).toFixed(1)} ${(dy * l * 0.6).toFixed(1)} ${(dx * l + (dy ? s : 0)).toFixed(1)} ${(dy * l + (dx ? s + 5 : 0)).toFixed(1)}" stroke="${['#4a2c18', '#6b4226', '#8a5630', '#b5824f'][Math.floor(rnd(k * 9.3) * 4)]}"/>`
  }
  return `<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><g class="kq-hair" fill="none" stroke-width="1.7" stroke-linecap="round">${f}</g><path d="M2 2h196v116H2z" fill="#dfe9dd"/><path d="M2 2l98 62L198 2M2 118l72-68M198 118l-72-68" fill="none" stroke="#25443a" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1313',
    body: (L) => `<section class="kq" aria-labelledby="kq-h">
      <canvas class="kq-bg" aria-hidden="true"></canvas>
      <canvas class="kq-win" aria-hidden="true"></canvas>
      <button type="button" class="kq-glass" aria-label="${T.glass[L]}" hidden></button>
      <div class="kq-head"><p>SCP-1313</p><h1 id="kq-h">${T.h[L]}</h1></div>
      <div class="kq-note"><p></p><span>${NOTE.sign[L]}</span></div>
      <div class="kq-envs" role="group" hidden>${PEOPLE.map((p, i) => `<button type="button" class="kq-env" data-e="${i}">${envelope(i)}<span>${esc(p[L])}</span></button>`).join('')}</div>
      <div class="kq-strips" role="group" aria-label="${T.strips[L]}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="kq-strip${n === 3 ? ' is-card' : ''}" data-n="${n}" disabled aria-label="${n === 3 ? T.skipN[L] : n}"><b>${n === 3 ? '' : n}</b><i>${n === 3 ? `${T.skipN[L]}: ${T.skip[L]}` : STRIPS[n]}</i>${n === 3 ? `<em>${T.skip[L]}</em>` : ''}</button>`).join('')}</div>
      <canvas class="kq-top" role="img" aria-label="${T.board[L]}"></canvas>
      <button type="button" class="kq-term" hidden></button>
      <button type="button" class="kq-rub" hidden></button>
      <button type="button" class="kq-jar" aria-label="${T.jar[L]}" hidden></button>
      <p class="kq-say" role="status" hidden></p>
      <p class="kq-sr sr-only" role="status"></p>
      <div class="kq-end" hidden><div><h2></h2><p></p><p></p><button type="button" class="kq-again">${T.again[L]}</button></div><canvas aria-hidden="true"></canvas></div>
    </section>`,
    mount,
    file: {
      about: [
        x('A sum in elementary algebra. Whoever works through it from the first step to the last gets one adult female brown bear, solid, and often furious. She turns up in the room or close by.', 'Uma conta de álgebra elementar. Quem passa por todas as etapas, da primeira à última, ganha uma ursa-parda adulta, de carne e osso e muitas vezes furiosa. Ela aparece na sala ou ali perto.'),
        x('Nothing has to be written down: thinking it through to the end is enough. Every step counts, though. Skip one or start in the middle, and out comes an ordinary number.', 'Não precisa escrever nada: basta pensar até o fim. Só que todas as etapas contam. Quem pula uma, ou começa do meio, chega a um resultado comum.'),
        x('The sum breaks no rule. As far as anyone can tell it is a quirk of mathematics, and a stubborn one. Bears turn out to be among the real numbers. They are not prime, but the square root of a bear is, and that root is neither odd nor even. Professor Hutchinson studies what that means.', 'A conta não quebra nenhuma regra. Ao que parece, é uma esquisitice da própria matemática, e das teimosas. Os ursos estão entre os números reais. Não são primos, mas a raiz quadrada de um urso é, e essa raiz não é par nem ímpar. Hutchinson pesquisa o que isso quer dizer.'),
        x('Doing the sum backwards does not turn a bear into a number again. Squaring one gives something worse than two bears, which does not last long and is in a terrible mood the whole time.', 'Fazer a conta ao contrário não transforma a ursa em número de novo. Elevar uma ao quadrado dá coisa pior do que duas ursas: dura pouco e passa o tempo todo de péssimo humor.'),
      ],
      contain: [
        x('It is not contained: anybody could come across it. The Foundation has known of it since 1967, watches schools and colleges for bear attacks, and sends a team called Answer Key. At least one bear in five is still loose.', 'Não está contida: qualquer pessoa pode topar com ela. A Fundação sabe dela desde 1967, vigia ataques de urso em escolas e faculdades e manda uma equipe chamada Answer Key, o gabarito. Pelo menos um em cada cinco ursos continua solto.'),
        x('There are copies in the archive, but no one on the staff may know the whole of it. Whoever has worked out a piece alone should go and forget it, and then stop by Animal Control.', 'Há cópias no arquivo, mas nenhum funcionário pode conhecer a conta inteira. Quem deduzir um pedaço sem ajuda deve tratar de esquecer e, depois, passar no Controle de Animais.'),
      ],
    },
    ours: x('The sum on this board is made up and harmless: with or without the missing line, it comes to seven. Making Hutchinson a woman, the ears, the furry equals sign, the honey, the crate, the envelopes, the note and what Hutchinson and the team say are SCPVerse creations. In the file, staff who solve the sum are disciplined, or worse; here the team only takes the bear. Her good temper is ours too: in the file the bears often arrive furious, and they have killed many people.', 'A conta deste quadro é inventada e inofensiva: com ou sem a linha que falta, ela dá sete. Hutchinson ser professora, as orelhas, o sinal de igual peludo, o mel, a caixa, os envelopes, o bilhete e as falas de Hutchinson e da equipe são criação do SCPVerse. Na ficha, funcionário que resolve a conta é punido, ou pior; aqui a equipe só leva a ursa. O bom humor dela também é nosso: na ficha, os ursos muitas vezes chegam furiosos e já mataram muita gente.'),
  })
}
