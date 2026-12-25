// SCP-1689, a sack of potatoes the kitchen uses every day. The visitor fetches a kilo, and may stop there. Whoever keeps
// reaching ends up inside, where the only thing there is to carry is the empty space around them: what comes off the front
// goes behind, and the hollow walks.
import './scp1689.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { C, ease, lim, mix, oval, Spuds, type Pt } from './scp1689-art'
import { AT, Dig, type Find, type Phase } from './scp1689-dig'
import * as S from './scp1689-store'
import type { Stroke } from './scp1689-store'
import { SKETCH } from './scp1689-sketch'
import { HERE, NOTE, SAY, T, WHO, x, type SayId } from './scp1689-lines'

type St = 'tied' | 'take' | 'kilo' | 'arm' | 'dig' | 'weigh' | 'tie' | 'form' | 'end' | 'small'
type Hole = { at: number; c: number; n: number } | null
const HOUR = 3_600_000
/** A change of language or of calm builds the page again: this is where the visitor was. */
let keep: { at: number; st: St; n: number; dig: { at: [number, number]; n: number; phase: Phase; found: string[] } | null; ink: Stroke[] } = { at: -1e9, st: 'tied', n: 0, dig: null, ink: [] }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.bp')
  const cv = $<HTMLCanvasElement>('.bp-cv')
  const g = cv.getContext('2d')!
  // what is in the hand, or in the air, passes in front of the words printed on the sack
  const over = $<HTMLCanvasElement>('.bp-over')
  const og = over.getContext('2d')!
  let inked = false
  const sayEl = $('.bp-say'), sr = $('.bp-sr'), veil = $('.bp-veil'), formEl = $('.bp-form'), slip = $('.bp-slip'), noteEl = $('.bp-note'), milkEl = $('.bp-milk')
  const B = { cord: $<HTMLButtonElement>('.bp-cord'), take: $<HTMLButtonElement>('.bp-take'), crate: $<HTMLButtonElement>('.bp-crate'), arm: $<HTMLButtonElement>('.bp-arm'), deep: $<HTMLButtonElement>('.bp-deep'), work: $<HTMLButtonElement>('.bp-work'), knock: $<HTMLButtonElement>('.bp-knock'), rope: $<HTMLButtonElement>('.bp-rope') }
  const pad = $<HTMLCanvasElement>('.bp-pad')

  let st: St = 'tied'
  let W = 1, H = 1, dpr = 1
  let l = S.lay(1, 1)
  let spuds = new Spuds(20)
  let bg: HTMLCanvasElement | null = null
  let run = 0
  let clock = 0
  const visits = () => getNote<number>('1689.n', 0)
  const greet = () => {
    noteEl.textContent = NOTE[Math.min(visits(), NOTE.length - 1)][L]
    milkEl.hidden = visits() < 5
    bg = null
  }
  const measure = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    if (w === W && h === H) return
    W = w
    H = h
    dpr = Math.min(w < 820 ? 2 : 1.6, devicePixelRatio || 1)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    over.width = cv.width
    over.height = cv.height
    l = S.lay(W, H)
    spuds = new Spuds(Math.max(l.s * 0.3, W < 820 ? 60 : 90) * dpr)
    bg = null
    const at = { s: l.s, hx: l.sx, hy: l.fy - l.s * 0.5, nx: l.cx, ny: l.cy - l.cw * 0.37, mx: l.tall ? W * 0.2 : l.sx - l.s * 1.1, my: l.tall ? H * 0.95 - l.s * 0.1 : H * 0.9 - l.s * 0.1 }
    for (const [k, v] of Object.entries(at)) stage.style.setProperty(`--${k}`, `${v.toFixed(0)}px`)
    dig?.size2(W, H, dpr)
  }
  const wait = (ms: number) => new Promise<void>((r) => later(ms, r))

  // ------------------------------------------------ words
  const tell = (t: { en: string; 'pt-BR': string }, more = '') => (sr.textContent = t[L] + more)
  let talk = 0
  let speaking = false
  const say = async (id: SayId) => {
    const me = ++talk
    const t = SAY[id][L]
    speaking = true
    sayEl.hidden = false
    sayEl.innerHTML = `<b>${WHO[L]}</b><span>${esc(t)}</span>`
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    const v = await voice(`1689.${id}`, { through: 'radio' })
    if (me !== talk) return
    if (v.on) await Promise.race([v.done, wait(12000)])
    else hush({ f: 1900, q: 0.7, dur: 0.12, vol: 0.02 }), await wait(1300 + t.length * 48)
    if (me !== talk) return
    speaking = false
    later(2400, () => me === talk && (sayEl.hidden = true))
  }
  const unsay = () => {
    talk++
    speaking = false
    sayEl.hidden = true
  }

  // ------------------------------------------------ sounds of its own
  const thud = (pan = 0, k = 1) => {
    note({ f: 128 + Math.random() * 34, to: 62, type: 'sine', dur: 0.13, vol: 0.13 * k, pan, attack: 0.004 })
    hush({ f: 520, to: 190, q: 0.7, dur: 0.07, vol: 0.06 * k, pan })
  }
  const rustle = (pan = 0) => hush({ f: 1500 + Math.random() * 500, to: 700, q: 0.5, dur: 0.11, vol: 0.035, pan, attack: 0.02 })

  // ------------------------------------------------ the storeroom
  let open = 0, openTo = 0, bow = 1, bowTo = 1, puff = 0, hollow = 0, hollowTo = 0
  const lift = [1, 1, 1, 1, 1]
  const seeds = [3, 8, 1, 6, 10]
  const inCrate: number[] = []
  let held: { n: number; from: 'sack' | 'crate'; i: number; x: number; y: number; ox: number; oy: number; px: number; py: number; far: boolean } | null = null
  const flying: { n: number; a: Pt; b: Pt; t: number; dur: number; end(): void }[] = []
  const kilos = () => (inCrate.length * 0.2).toLocaleString(L, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' kg'
  const shut = (now = false) => {
    openTo = 0
    bowTo = 1
    if (now) (open = 0), (bow = 1)
  }
  const untie = () => {
    if (st !== 'tied' && st !== 'small' && st !== 'end') return
    go('take')
    openTo = 1
    bowTo = 0
    sfx('tecido', { vol: 0.5 })
    later(calm ? 100 : 700, () => {
      tell(T.opened)
      if (st === 'take') void say('kilo')
    })
  }
  const arriveInCrate = () => {
    thud(0.3, 0.8)
    if (st === 'take') {
      tell(T.one, `${inCrate.length} / ${kilos()}`)
      if (inCrate.length >= 5) kilo()
    }
  }
  const kilo = () => {
    go('kilo')
    hollowTo = 1
    tell(T.hollow)
    void say('done')
  }
  const crateSpot = (i: number): Pt => [l.cx + S.CRATE[i][0] * l.cw, l.cy - l.cw * 0.62 + S.CRATE[i][1] * l.cw]
  const mouthSpot = (i: number): Pt => [l.sx + S.MOUTH[i][0] * l.s, S.mouthY(l) + (S.MOUTH[i][1] + 0.02) * l.s]
  const toss = (n: number, a: Pt, b: Pt, end: () => void) => flying.push({ n, a, b, t: 0, dur: calm ? 0.01 : 0.42, end })
  const coming = () => flying.filter((f) => f.b[1] > l.fy - l.s * 0.3).length
  const toCrate = (n: number, a: Pt) => {
    const i = Math.min(6, inCrate.length + coming())
    toss(n, a, crateSpot(i), () => (inCrate.push(n), arriveInCrate()))
  }
  const toSack = (n: number, a: Pt) => toss(n, a, [l.sx, S.mouthY(l) + l.s * 0.04], () => {
    thud(-0.1, 0.7)
    puff = 1
    if (st === 'weigh' && inCrate.length <= 5) go('tie'), void say('tie')
  })
  const takeOne = (i: number, from: Pt) => {
    const n = seeds[i]
    seeds[i] = (seeds[i] * 5 + 7) % 12
    lift[i] = 0
    toCrate(n, from)
  }
  const autoTake = () => {
    if (st !== 'take' || inCrate.length + coming() >= 5) return
    const i = [3, 4, 0, 1, 2].find((k) => lift[k] >= 0.9) ?? 3
    rustle()
    takeOne(i, mouthSpot(i))
  }
  const autoBack = () => {
    if (st !== 'weigh' || inCrate.length <= 5) return
    const i = inCrate.length - 1
    const n = inCrate.pop()!
    rustle(0.3)
    toSack(n, crateSpot(i))
  }
  const at = (e: PointerEvent): Pt => {
    const r = stage.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const nearest = (p: Pt, spots: Pt[]) => {
    let best = -1
    let near = 1e9
    spots.forEach((q, i) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1])
      if (d < near) (near = d), (best = i)
    })
    return best
  }
  const grabIn = (el: HTMLButtonElement, from: 'sack' | 'crate') => {
    el.addEventListener('pointerdown', (e) => {
      if (held || e.button > 0) return
      const p = at(e)
      let i: number
      let q: Pt
      if (from === 'sack') {
        if (st !== 'take' || inCrate.length + coming() >= 5) return
        i = nearest(p, S.MOUTH.map((_, k) => mouthSpot(k)))
        q = mouthSpot(i)
      } else {
        if (st !== 'weigh' || inCrate.length <= 5) return
        i = nearest(p, inCrate.map((_, k) => crateSpot(k)))
        q = crateSpot(i)
      }
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      held = { n: from === 'sack' ? seeds[i] : inCrate[i], from, i, x: q[0], y: q[1], ox: q[0] - p[0], oy: q[1] - p[1], px: p[0], py: p[1], far: false }
      rustle(from === 'sack' ? -0.1 : 0.3)
    })
    el.addEventListener('pointermove', (e) => {
      if (!held) return
      const p = at(e)
      held.x = p[0] + held.ox
      held.y = p[1] + held.oy
      if (Math.hypot(p[0] - held.px, p[1] - held.py) > 9) held.far = true
    })
    const letGo = (e: PointerEvent, lost: boolean) => {
      const h = held
      if (!h) return
      held = null
      if (h.from === 'sack') {
        const over = Math.abs(h.x - l.cx) < l.cw * 0.75 && h.y > l.cy - l.cw * 1.25
        if (!lost && (!h.far || over)) takeOne(h.i, [h.x, h.y])
        else if (h.far) toss(h.n, [h.x, h.y], mouthSpot(h.i), () => thud(-0.1, 0.5)), (lift[h.i] = 0.4)
      } else {
        inCrate.splice(h.i, 1)
        const over = Math.abs(h.x - l.sx) < l.s * 0.75 && h.y < l.fy - l.s * 0.5
        if (!lost && (!h.far || over)) toSack(h.n, [h.x, h.y])
        else toss(h.n, [h.x, h.y], crateSpot(inCrate.length), () => (inCrate.push(h.n), thud(0.3, 0.5)))
      }
      void e
    }
    el.addEventListener('pointerup', (e) => letGo(e, false))
    el.addEventListener('pointercancel', (e) => letGo(e, true))
    // a keyboard or a screen reader presses without a pointer
    el.addEventListener('click', (e) => e.detail === 0 && (from === 'sack' ? autoTake() : autoBack()))
  }
  grabIn(B.take, 'sack')
  grabIn(B.crate, 'crate')

  // the cord: pull it to undo the bow, pull it to make one
  let cordFrom: { p: Pt; b: number; far: boolean } | null = null
  const cordDone = () => {
    if (st === 'tied') untie()
    else if (st === 'kilo') quit()
    else if (st === 'tie') knot()
  }
  B.cord.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return
    e.preventDefault()
    B.cord.setPointerCapture(e.pointerId)
    cordFrom = { p: at(e), b: bow, far: false }
    rustle()
  })
  B.cord.addEventListener('pointermove', (e) => {
    if (!cordFrom) return
    const p = at(e)
    const k = lim(Math.hypot(p[0] - cordFrom.p[0], p[1] - cordFrom.p[1]) / 110)
    if (k > 0.08) cordFrom.far = true
    if (st === 'tied') bow = bowTo = 1 - k * 0.9
    else (openTo = open = 1 - k * 0.86)
  })
  const cordUp = (lost: boolean) => {
    const c = cordFrom
    if (!c) return
    cordFrom = null
    const k = st === 'tied' ? 1 - bow : 1 - open
    if (!lost && (!c.far || k > 0.4)) return cordDone()
    if (st === 'tied') bowTo = 1
    else openTo = 1
  }
  B.cord.addEventListener('pointerup', () => cordUp(false))
  B.cord.addEventListener('pointercancel', () => cordUp(true))
  B.cord.addEventListener('click', (e) => e.detail === 0 && cordDone())

  /** Only the kilo. That is a whole visit too. */
  const quit = () => {
    hollowTo = 0
    shut()
    sfx('tecido', { vol: 0.5 })
    unsay()
    setNote('1689.n', visits() + 1)
    go('small')
    later(calm ? 300 : 1100, () => showSlip(false))
  }
  const knot = () => {
    shut()
    sfx('tecido', { vol: 0.5 })
    unsay()
    go('form')
    later(calm ? 300 : 1100, showForm)
  }
  const showSlip = (long: boolean) => {
    slip.hidden = false
    slip.querySelector('h2')!.textContent = (long ? T.endH : T.smallH)[L]
    slip.querySelector('p')!.textContent = (long ? T.endP : T.smallP)[L] + (long && ink.length ? T.endD[L] : '')
    sfx('papel', { vol: 0.4 })
    focusEnd(slip.querySelector('h2')!)
  }

  // ------------------------------------------------ the arm
  let deep = 0, deepTo = 0
  let armFrom: { y: number; d: number; far: boolean } | null = null
  let bent = false, past = false
  const U = () => (W < 820 ? Math.min(W * 0.3, H * 0.17) : H * 0.17)
  const reach = () => {
    if (st !== 'kilo') return
    unsay()
    go('arm')
    deep = 0
    deepTo = 0.45
    bent = past = false
    sfx('tecido', { vol: 0.4 })
  }
  B.arm.addEventListener('click', reach)
  const further = (n = 0.95) => {
    if (st !== 'arm') return
    deepTo = Math.min(S.DEEP, deepTo + n)
    rustle()
  }
  B.deep.addEventListener('click', (e) => e.detail === 0 && further())
  const arming = (dt: number) => {
    deep += (deepTo - deep) * Math.min(1, dt * (calm ? 40 : armFrom ? 18 : 5))
    if (deep > S.SEAM && !past) (past = true), tell(T.seamP), hush({ f: 700, to: 300, q: 0.5, dur: 0.3, vol: 0.06 })
    if (deep > 3 && !bent) (bent = true), void say('bend')
    if (deep > S.DEEP - 0.14 && !falling) void fall()
  }
  let falling = false
  const fall = async () => {
    falling = true
    const r = ++run
    tell(T.wood)
    for (let i = 0; i < 2; i++) sfx('batida-porta', { vol: 0.3, at: i * 0.28 })
    await wait(calm ? 700 : 1100)
    if (r !== run) return
    sfx('porta-madeira', { vol: 0.5 })
    veil.classList.add('is-on')
    await wait(calm ? 200 : 720)
    if (r !== run) return
    falling = false
    unsay()
    enter()
    await wait(200)
    thud(0, 1.6)
    veil.classList.remove('is-on')
    tell(T.room)
    await wait(500)
    if (r === run && st === 'dig') void say('room')
  }

  // ------------------------------------------------ inside
  let dig: Dig | null = null
  let dimTo = 1
  const found = () => new Set(getNote<string[]>('1689.found', []))
  const keepFind = (f: Find) => setNote('1689.found', [...found().add(f)])
  const enter = (resume = false) => {
    dig = new Dig(calm, {
      grab: (pan) => rustle(pan),
      land: (pan) => thud(pan),
      hard: (kind, pan) => {
        help.miss()
        if (kind === 'concrete') sfx('impacto', { vol: 0.16, pan, rate: 1.5 }), note({ f: 210, to: 180, type: 'square', dur: 0.05, vol: 0.03, pan }), cap(T.concS, pan)
        else if (kind === 'wood') sfx('batida-porta', { vol: 0.22, pan })
        else thud(pan, 0.5)
        if (kind === 'concrete' && dig?.phase === 'dig' && dig.found.has('sill') && !dig.found.has('wall')) tell(T.sill)
      },
      step: (k) => sfx(k === 'wood' ? 'passo-madeira' : k === 'concrete' ? 'passo-concreto' : 'passo-neve', { vol: 0.2, rate: k === 'dirt' ? 0.8 : 1 }),
      moved: () => help.ok(),
      bud: (pan, done) => {
        if (done) note({ f: 300, to: 170, type: 'triangle', dur: 0.12, vol: 0.05, pan }), thud(pan, 0.7), tell(T.budded)
        else hush({ f: 240, to: 520, q: 2.4, dur: calm ? 0.8 : 2.6, vol: 0.05, pan, attack: 0.6 }), tell(T.bud), cap(T.bud, pan)
        if (done && !stopped && dig?.phase !== 'rest') (stopped = true), !speaking && void say('stop')
      },
      reach: (w) => {
        if (w === 'floor') tell(T.floor)
        if (w === 'old') tell(T.old)
        if (w === 'sill') tell(T.sill), void say('conc')
        if (w === 'wall') keepFind('wall'), tell(T.dirt)
        if (w === 'tree') keepFind('tree'), void rest()
        if (w === 'bike') keepFind('bike'), tell(T.bike), void say('bike'), sfx('metal', { vol: 0.16 })
        if (w === 'end') void lost()
      },
      knock: (n) => {
        thud(0.2, 1.7)
        note({ f: 92, to: 58, dur: 0.18, vol: 0.12 })
        tell(T.knocked, `${Math.min(3, n)}`)
        if (n === 3) void answered()
      },
      climb: () => tell(T.higher),
      through: () => void through(),
    }, T.door[L])
    dig.size2(W, H, dpr)
    const h = getNote<Hole>('1689.hole', null)
    const n = h ? Math.round(h.n * 0.5 ** ((Date.now() - h.at) / (2 * HOUR))) : 0
    if (!resume && h && n > 0) dig.leftover(h.c, Math.min(n, 12))
    dimTo = 1
    stopped = false
    go('dig')
    cv.focus?.()
  }
  let stopped = false
  const rest = async () => {
    const d = dig!
    const r = run
    d.rest(true)
    unsay()
    tell(T.tree)
    await wait(500)
    void say('tree')
    dimTo = 0.12
    await wait(calm ? 1600 : 2600)
    if (r !== run) return
    d.bud()
    await wait(700)
    dimTo = 1
    await wait(calm ? 1500 : 3000)
    if (r !== run || d !== dig) return
    d.rest(false)
    stopped = true
    void say('stop')
  }
  const lost = async () => {
    const r = run
    tell(T.shut)
    hush({ f: 2300, q: 0.4, dur: 0.7, vol: 0.05 })
    await wait(700)
    if (r === run && dig?.phase === 'knock') void say('knock')
  }
  const answered = async () => {
    const r = run
    unsay()
    await wait(1300)
    for (let i = 0; i < 3; i++) {
      if (r !== run || !dig) return
      dig.answer(i)
      thud(0.45, 0.9)
      note({ f: 160, to: 90, dur: 0.12, vol: 0.06, pan: 0.45 })
      if (!i) cap(T.answer, 0.5), tell(T.answer)
      await wait(520)
    }
    if (r !== run || !dig) return
    dig.goUp()
    sync()
    void say('up')
  }
  /** From time to time they knock again, so that the way is never in doubt. */
  let again = 0
  const calling = (dt: number) => {
    if (dig?.phase !== 'up') return
    again += dt
    if (again > 5) (again = 0), dig.answer(0), thud(0.45, 0.6)
  }
  const saveHole = () => {
    if (!dig || !dig.moves || dig.at[0] < 1) return
    setNote('1689.hole', { at: Date.now(), c: dig.at[0], n: dig.size() } satisfies Hole)
  }
  const through = async () => {
    const r = ++run
    const d = dig!
    unsay()
    tell(T.through)
    saveHole()
    d.open()
    d.glow = 1
    sfx('impacto', { vol: 0.24 })
    hush({ f: 400, to: 1400, q: 0.5, dur: 0.5, vol: 0.1 })
    await wait(calm ? 1500 : 1900)
    if (r === run) await out(true)
  }
  const out = async (light: boolean) => {
    const r = ++run
    veil.classList.toggle('is-light', light)
    veil.classList.add('is-on')
    await wait(calm ? 250 : 800)
    if (r !== run) return
    dig = null
    unsay()
    store()
    while (inCrate.length < 7) inCrate.push((inCrate.length * 5 + 2) % 12)
    go('weigh')
    await wait(150)
    veil.classList.remove('is-on')
    tell(T.weigh)
    await wait(600)
    if (r === run && st === 'weigh') void say('over')
  }
  const store = () => {
    open = openTo = 1
    bow = bowTo = 0
    hollow = hollowTo = 0
  }
  const pulled = async () => {
    if (st !== 'dig' || !dig || dig.phase === 'out' || leaving) return
    leaving = true
    const r = ++run
    saveHole()
    dig.rest(false)
    void say('pulled')
    sfx('tecido', { vol: 0.4 })
    await wait(calm ? 900 : 1700)
    leaving = false
    if (r === run) await out(false)
  }
  let leaving = false
  B.rope.addEventListener('click', () => void pulled())
  B.knock.addEventListener('click', () => dig?.rap())
  B.work.addEventListener('click', (e) => e.detail === 0 && dig && !leaving && void (dig.phase === 'knock' ? dig.rap() : dig.pass()))

  // ------------------------------------------------ the pointer inside, and for the arm
  let id = -1
  let start: Pt = [0, 0]
  let far = false
  const canvasDown = (e: PointerEvent) => {
    if (e.button > 0 || id !== -1 || leaving) return
    const p = at(e)
    if (st === 'arm') armFrom = { y: p[1], d: deepTo, far: false }
    else if (st === 'dig' && dig) {
      dig.showPick = false
      if (!dig.down(...p)) return
    } else return
    id = e.pointerId
    start = p
    far = false
    cv.setPointerCapture(id)
    e.preventDefault()
  }
  cv.addEventListener('pointerdown', canvasDown)
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return
    const p = at(e)
    if (Math.hypot(p[0] - start[0], p[1] - start[1]) > 9) far = true
    if (armFrom) {
      if (far) armFrom.far = true, deepTo = lim(armFrom.d + (p[1] - armFrom.y) / (U() * 0.55), 0.45, S.DEEP)
    } else if (far) dig?.move(...p)
  })
  const canvasUp = (e: PointerEvent, gone: boolean) => {
    if (e.pointerId !== id) return
    id = -1
    if (armFrom) {
      if (!armFrom.far && !gone) further()
      armFrom = null
      return
    }
    const d = dig
    if (!d?.hand) return
    if (gone) return d.drop()
    if (far) return d.up()
    // a tap: put it back where it was, and let it find its own way behind
    const c = d.hand.cells[0]
    d.untap()
    if (!d.pass(c)) help.miss()
  }
  cv.addEventListener('pointerup', (e) => canvasUp(e, false))
  cv.addEventListener('pointercancel', (e) => canvasUp(e, true))
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')) return
    const el = document.activeElement as HTMLElement | null
    if (el && el !== document.body && !stage.contains(el) && el !== main) return
    if (st === 'arm' && (e.key === 'ArrowDown' || (e.key === ' ' && el !== B.deep))) return e.preventDefault(), further()
    if (st !== 'dig' || !dig || leaving) return
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, Pt>)[e.key]
    if (d) return e.preventDefault(), dig.aim(...d)
    if (e.key === 'b' || e.key === 'B') return dig.phase === 'knock' ? dig.rap() : thud(0, 1.4)
    if (e.key === 'Escape') return void pulled()
    if ((e.key === ' ' || e.key === 'Enter') && el !== B.rope && el !== B.knock && el !== B.work) {
      e.preventDefault()
      dig.showPick = true
      dig.phase === 'knock' ? dig.rap() : dig.pass()
    }
  }
  addEventListener('keydown', onKey)

  // ------------------------------------------------ the slip at the door
  let ink: Stroke[] = []
  const pg = pad.getContext('2d')!
  const redraw = () => {
    const [w, h] = [pad.clientWidth, pad.clientHeight]
    if (!w) return
    if (pad.width !== Math.round(w * 2)) (pad.width = Math.round(w * 2)), (pad.height = Math.round(h * 2))
    pg.setTransform(2, 0, 0, 2, 0, 0)
    pg.clearRect(0, 0, w, h)
    S.strokes(pg, ink, 0, 0, w, h, '#3a2010', 3.4)
    formEl.classList.toggle('has-ink', ink.length > 0)
  }
  const showForm = () => {
    formEl.hidden = false
    const f = found()
    for (const b of formEl.querySelectorAll<HTMLButtonElement>('[data-sk]')) b.hidden = b.dataset.sk === 'spud' ? f.size > 0 : !f.has(b.dataset.sk!)
    redraw()
    sfx('papel-grande', { vol: 0.4 })
    focusEnd(formEl.querySelector('h2')!)
  }
  let penOn = -1
  const penAt = (e: PointerEvent): Pt => {
    const r = pad.getBoundingClientRect()
    return [Math.round(lim((e.clientX - r.left) / r.width) * 1000) / 10, Math.round(lim((e.clientY - r.top) / r.height) * 1000) / 10]
  }
  pad.addEventListener('pointerdown', (e) => {
    if (penOn !== -1 || e.button > 0) return
    e.preventDefault()
    penOn = e.pointerId
    pad.setPointerCapture(penOn)
    if (ink.length > 80) ink.shift()
    ink.push([...penAt(e)])
    sfx('caneta', { vol: 0.2 })
    redraw()
  })
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== penOn) return
    const s = ink[ink.length - 1]
    const p = penAt(e)
    if (Math.hypot(p[0] - s[s.length - 2], p[1] - s[s.length - 1]) > 1.1 && s.length < 400) s.push(...p), redraw()
  })
  const penUp = (e: PointerEvent) => e.pointerId === penOn && (penOn = -1)
  pad.addEventListener('pointerup', penUp)
  pad.addEventListener('pointercancel', penUp)
  formEl.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b) return
    if (b.dataset.sk) {
      const all = SKETCH[b.dataset.sk as keyof typeof SKETCH]
      const r = run
      ink = []
      sfx('caneta', { vol: 0.3 })
      for (const s of all) {
        ink.push(s)
        redraw()
        if (!calm) await wait(90)
        if (r !== run || !ink.includes(s)) return
      }
    } else if (b.classList.contains('bp-clean')) ink = [], redraw()
    else if (b.classList.contains('bp-hand')) {
      run++
      if (ink.length) setNote('1689.draw', ink)
      setNote('1689.n', visits() + 1)
      formEl.hidden = true
      bg = null
      sfx('papel', { vol: 0.4 })
      inCrate.length = 0
      go('end')
      later(calm ? 100 : 500, () => showSlip(true))
    }
  })
  slip.querySelector('button')!.addEventListener('click', () => {
    slip.hidden = true
    inCrate.length = 0
    ink = []
    greet()
    go('tied')
    untie()
    B.take.focus({ preventScroll: true })
  })

  // ------------------------------------------------ what can be done now
  const sync = () => {
    root.dataset.st = st
    B.cord.classList.toggle('is-loose', st !== 'tied')
    const on = (el: HTMLElement, v: boolean) => {
      if (el.hidden === v) {
        const had = document.activeElement === el
        el.hidden = !v
        if (had && !v) nextFocus = true
      }
    }
    const kn = st === 'dig' && dig?.phase === 'knock' && dig.knocks < 3
    on(B.cord, st === 'tied' || st === 'kilo' || st === 'tie')
    on(B.take, st === 'take')
    on(B.crate, st === 'weigh')
    on(B.arm, st === 'kilo')
    on(B.deep, st === 'arm')
    on(B.work, st === 'dig' && !kn)
    on(B.knock, kn)
    on(B.rope, st === 'dig')
    B.cord.setAttribute('aria-label', (st === 'tied' ? T.untie : T.tie)[L])
    B.cord.querySelector('span')!.textContent = (st === 'tied' ? T.untie : T.tie)[L]
    if (nextFocus) {
      nextFocus = false
      // a moment later, so that a key held down does not go on into the next thing
      later(450, () => {
        const f = [B.knock, B.work, B.take, B.crate, B.deep, B.cord].find((b) => !b.hidden)
        if (document.activeElement === document.body) f?.focus({ preventScroll: true })
      })
    }
  }
  let nextFocus = false
  const go = (to: St) => {
    st = to
    sync()
    if (['arm', 'dig', 'weigh'].includes(to) && scrollY < H) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
  }

  // ------------------------------------------------ somebody seems lost
  const help = stuck(() => {
    if (st === 'take') return void say('kilo')
    if (st === 'kilo') return void say('done')
    if (st === 'dig') return void say(dig?.phase === 'knock' ? 'knock' : dig?.phase === 'up' ? 'up' : dig && dig.at[0] === AT.wall - 1 ? 'conc' : 'dig')
    if (st === 'weigh') return void say('over')
    if (st === 'tie') return void say('tie')
  }, { after: 16, times: 12, when: () => !speaking && !held && !dig?.hand && dig?.phase !== 'rest' && scrollY < H * 0.4 })

  // ------------------------------------------------ every frame
  const put = (el: HTMLElement, x0: number, y0: number, w: number, h: number) => {
    el.style.width = `${w.toFixed(0)}px`
    el.style.height = `${h.toFixed(0)}px`
    el.style.transform = `translate(${x0.toFixed(0)}px, ${y0.toFixed(0)}px)`
  }
  const overlay = () => {
    if (st === 'arm') return put(B.deep, W / 2 - 60, H * 0.56 - 70, 120, 120)
    if (st === 'dig') {
      const b = dig?.pickBox()
      if (b) put(B.work, b[0], b[1], b[2], b[2])
      return
    }
    const my = S.mouthY(l)
    const [cx, cy] = S.cordAt(l, open)
    put(B.cord, cx - 38, cy - 34, 76, 76)
    put(B.take, l.sx - l.s * 0.5, my - l.s * 0.2, l.s, l.s * 0.38)
    put(B.crate, l.cx - l.cw * 0.52, crateTop(), l.cw * 1.04, l.cw * 0.62)
    put(B.arm, l.sx - l.s * 0.24, my - l.s * 0.16, l.s * 0.48, Math.max(48, l.s * 0.3))
  }
  const crateTop = () => l.cy - l.cw * 0.98
  let raf = 0
  let lastT = performance.now()
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    const dt = lim((t - lastT) / 1000, 0.001, 0.05)
    lastT = t
    if (document.hidden || scrollY > H) return
    clock += dt
    if (st === 'arm') {
      arming(dt)
      S.shaft(g, W, H, U(), deep, dpr, spuds, T.seam[L], clock, calm)
    } else if (st === 'dig' && dig) {
      if (B.work.matches(':focus-visible')) dig.showPick = true
      dig.dim += (dimTo - dig.dim) * Math.min(1, dt * (calm ? 30 : 2.2))
      dig.step(dt, speaking || leaving)
      calling(dt)
      if (dig) dig.draw(g)
    } else room(dt)
    if (inked && !held && !flying.length) (inked = false), og.setTransform(1, 0, 0, 1, 0, 0), og.clearRect(0, 0, over.width, over.height)
    overlay()
  }
  const room = (dt: number) => {
    const q = Math.min(1, dt * (calm ? 60 : 5))
    if (!cordFrom) (open += (openTo - open) * q), (bow += (bowTo - bow) * q)
    hollow += (hollowTo - hollow) * q
    puff *= 1 - Math.min(1, dt * 5)
    lift.forEach((v, i) => (lift[i] = Math.min(1, v + dt * (calm ? 60 : 2.6))))
    bg ??= S.backdrop(l, dpr, getNote<Stroke[]>('1689.draw', []), visits() >= 5)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.drawImage(bg, 0, 0)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    S.platform(g, l, '45 kg')
    S.sack(g, l, open, bow, puff, spuds, seeds, hollow, lift, held?.from === 'sack' ? held.i : -1)
    if (st !== 'end') S.crate(g, l, spuds, inCrate, held?.from === 'crate' ? held.i : -1, kilos())
    if (held || flying.length) {
      inked = true
      og.setTransform(1, 0, 0, 1, 0, 0)
      og.clearRect(0, 0, over.width, over.height)
      og.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    for (const f of [...flying]) {
      f.t += dt
      const k = lim(f.t / f.dur)
      const lift1 = Math.sin(k * Math.PI) * l.s * 0.22
      spuds.put(og, f.n, mix(f.a[0], f.b[0], ease(k)), mix(f.a[1], f.b[1], k * k) - lift1, l.s * 0.27, f.n * 2.3 + k * 2)
      if (k >= 1) flying.splice(flying.indexOf(f), 1), f.end()
    }
    if (held) {
      oval(og, 'rgb(38 22 48 / 0.22)', held.x + 6, held.y + l.s * 0.13, l.s * 0.12, l.s * 0.04)
      spuds.put(og, held.n, held.x, held.y, l.s * 0.29, held.n * 1.7)
    }
  }

  // ------------------------------------------------ coming in
  const air = loop('ventilacao', 0.08)
  greet()
  measure()
  const was = keep
  if (performance.now() - was.at < 500 && was.st !== 'tied') {
    // only the language, or the calm, has changed
    for (let i = 0; i < was.n; i++) inCrate.push((i * 5 + 2) % 12)
    if (was.st === 'dig' && was.dig) {
      enter(true)
      if (was.dig.at[0] >= 0) dig!.place(was.dig.at, was.dig.n, was.dig.phase === 'rest' || was.dig.phase === 'out' ? 'dig' : was.dig.phase, was.dig.found)
      stopped = dig!.found.has('tree')
      sync()
    } else if (was.st === 'form') shut(true), (ink = was.ink), go('form'), showForm()
    else if (was.st === 'small' || was.st === 'end') shut(true), (ink = was.ink), go(was.st), showSlip(was.st === 'end')
    else {
      store()
      const s = was.st === 'arm' ? 'kilo' : was.st
      if (s === 'kilo') hollow = hollowTo = 1
      go(s)
    }
  } else {
    go('tied')
    void ctx.entered.then(() => tell(T.stage))
  }
  const ro = new ResizeObserver(() => (measure(), redraw()))
  ro.observe(stage)
  raf = requestAnimationFrame(frame)
  void document.fonts?.ready.then(() => (bg = null))
  ctx.onEnd(() => {
    if (st === 'dig') saveHole()
    keep = { at: performance.now(), st, n: Math.min(7, inCrate.length), dig: dig && { at: [...dig.at], n: dig.size(), phase: dig.phase, found: [...dig.found] }, ink }
    run++
    talk++
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    air.stop()
    removeEventListener('keydown', onKey)
  })
  void C
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1689',
    body: (L) => `<section class="bp" aria-labelledby="bp-h">
      <canvas class="bp-cv" role="img" aria-label="${T.stage[L]}"></canvas>
      <div class="bp-head"><p>SCP-1689</p><h1 id="bp-h">${T.h[L]}</h1></div>
      <p class="bp-note"></p>
      <canvas class="bp-over" aria-hidden="true"></canvas>
      <p class="bp-milk" hidden>${T.milk[L]}</p>
      <button type="button" class="bp-b bp-cord"><span></span></button>
      <button type="button" class="bp-b bp-take" aria-label="${T.take[L]}" hidden></button>
      <button type="button" class="bp-b bp-crate" aria-label="${T.back[L]}" hidden></button>
      <button type="button" class="bp-b bp-arm" hidden><span>${T.arm[L]}</span></button>
      <button type="button" class="bp-b bp-deep" aria-label="${T.deeper[L]}" hidden></button>
      <button type="button" class="bp-b bp-work" aria-label="${T.work[L]}" hidden></button>
      <button type="button" class="bp-knock" hidden>${T.knockB[L]}</button>
      <button type="button" class="bp-rope" aria-label="${T.ropeWhy[L]}" hidden>${T.rope[L]}</button>
      <p class="bp-say" role="status" hidden></p>
      <p class="bp-sr sr-only" role="status"></p>
      <div class="bp-form" hidden>
        <h2>${T.form[L]}</h2>
        <p class="bp-took"><span>${T.took[L]}</span><b>${T.tookV[L]}</b></p>
        <p class="bp-ask">${T.ask[L]}</p>
        <canvas class="bp-pad" role="img" aria-label="${T.pad[L]}"></canvas>
        <div class="bp-row">${(['wall', 'tree', 'bike', 'spud'] as const).map((k) => `<button type="button" class="bp-t" data-sk="${k}">${T.sketch[k][L]}</button>`).join('')}<button type="button" class="bp-t bp-clean">${T.clean[L]}</button></div>
        <button type="button" class="bp-go bp-hand">${T.hand[L]}</button>
      </div>
      <div class="bp-slip" hidden><h2></h2><p></p><button type="button" class="bp-go">${T.untie[L]}</button></div>
      <div class="bp-veil" aria-hidden="true"></div>
    </section>`,
    mount,
    file: {
      about: [
        x('A sack of rough brown jute, with around 200 ordinary potatoes in it. In its usual state it weighs between 40 and 50 kilos.', 'Um saco de juta marrom e áspera, com umas 200 batatas comuns. No estado normal, pesa de 40 a 50 quilos.'),
        x('Inside it there is a space of at least 10,000 cubic metres, and probably far more, packed with potatoes. When part of it is emptied, the potatoes next to the gap grow lumps, and each lump comes away as a whole potato. Their number doubles about every two hours.', 'Por dentro há um espaço de pelo menos 10 mil metros cúbicos, e provavelmente muito mais, lotado de batata. Quando um pedaço fica vazio, as batatas vizinhas criam calombos, e cada calombo se solta como uma batata inteira. A quantidade dobra a cada duas horas, mais ou menos.'),
        x('It comes from Krysovo, a village of about 200 people in northern Siberia with no farmland and no outside contact for forty years. The sack had been their only food for more than a century, and the whole village was short of calcium and iron. They could not say how it got there, only that it was a gift for hard work.', 'Veio de Krysovo, uma aldeia de umas 200 pessoas no norte da Sibéria, sem lavoura em volta e há quarenta anos sem contato com ninguém de fora. O saco foi a única comida deles por mais de um século, e a aldeia inteira tinha falta de cálcio e de ferro. Os moradores não sabiam dizer como ele chegou lá, só que foi um presente por trabalharem duro.'),
        x('One fully equipped team has gone in. They tunnelled past a concrete floor, wall and ceiling, came out onto earth and dead grass, and found a dead tree and a twisted bicycle, all under potatoes. When the tunnel closed behind them, they went on inside a bubble of space, moving what was in front to the back, until a second team dug through to them. All four recovered.', 'Uma única equipe entrou com o equipamento completo. Cavou um túnel por piso, parede e teto de concreto, saiu em terra com capim seco e achou uma árvore morta e uma bicicleta torta, tudo debaixo de batata. Quando o túnel se fechou atrás dela, seguiu dentro de uma bolha de espaço, passando para trás o que tirava da frente, até uma segunda equipe cavar ao encontro dela. Os quatro se recuperaram.'),
      ],
      contain: [
        x('The sack stays tied, with its mouth facing up, in a storeroom for medium-sized objects. Level 3 staff may enter, and so may the site’s cooks.', 'O saco fica amarrado, com a boca para cima, num depósito de objetos de tamanho médio. Entra quem tem Nível 3, e também a equipe da cozinha.'),
        x('Going inside needs Level 4 approval and a full list of the people and the equipment. Setting up a mobile post in there is being considered.', 'Para explorar o lado de dentro é preciso autorização de Nível 4 e uma lista completa de pessoas e equipamento. Está em estudo montar um posto móvel lá dentro.'),
      ],
    },
    ours: x('Zuleide, the kilo and the crate, the arm that fits whole, a visitor going in alone, digging by hand, the three knocks, the radio that lasts almost to the end, the rope, the drawing and the infirmary’s tray are SCPVerse creations. In the file the team used an enzyme that melts potatoes, walked for weeks and lost contact much earlier. Here the potatoes also swell much faster than every two hours; the hollow you leave behind keeps the real pace.', 'Zuleide, o quilo e o caixote, o braço que cabe inteiro, uma pessoa entrando sozinha, cavar com as mãos, as três batidas, o rádio que dura quase até o fim, a corda, o desenho e a bandeja da enfermaria são criações do SCPVerse. Na ficha, a equipe usou uma enzima que derrete batata, andou por semanas e perdeu o contato bem antes. Aqui as batatas também incham bem mais depressa do que a cada duas horas; o vão que você deixa para trás segue o ritmo de verdade.'),
  })
}
