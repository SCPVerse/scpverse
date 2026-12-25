// SCP-1057: a tank with nothing in it, and the nothing is hungry. The visitor finds him by the one shadow that is brighter
// than the floor, gives him dinner, and with dye in the fish sees where dinner went. At the end they trace what is not
// there, and the middle of the drawing stays blank.
import './scp1057.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { yuleNow } from '../../data/yule'
import { hush, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { bucket, deckArt, DONE, gallery, keeper, knife, sheet, syringe, trainee, type Stroke } from './scp1057-art'
import { LONG, makeSwim, N } from './scp1057-body'
import { ago, days, HERE, hour, HUES, LINES, MEALS, T, WHO, x, type Hue, type Say } from './scp1057-lines'
import { makeFood, makeTank, paintFood, type Food } from './scp1057-tank'

type St = 'look' | 'lamp' | 'feed' | 'eat' | 'talk' | 'dye' | 'dark' | 'glow' | 'tick' | 'trace' | 'end'
type Mode = 'pass' | 'round' | 'peek' | 'shy' | 'hunt' | 'by' | 'strike' | 'far' | 'hold'
interface Dye { t: number; c: Hue }
const DAY = 864e5
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** From the file: five to nine days. */
const left = (age: number) => (age < 5 ? 1 - age * 0.03 : age > 9 ? 0 : 0.86 - (age - 5) * 0.185)

/** The hiss of the pump, in five places along the glass. Where he is, there is none. */
let air: { ctx: AudioContext; g: GainNode[] } | null = null
/** Where the visitor was when only the language changed. */
let kept: { at: number; st: St; meal: number; white: boolean; piece: number } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const top = $('.ab')
  const cv = $<HTMLCanvasElement>('.ab-cv')
  const sayEl = $('.ab-say')
  const sr = $('.ab-sr')
  const lampB = $<HTMLButtonElement>('.ab-lamp')
  const foodB = $<HTMLButtonElement>('.ab-food')
  const poleB = $<HTMLButtonElement>('.ab-pole')
  const lightB = $<HTMLButtonElement>('.ab-light')
  const rack = $('.ab-rack')
  const inks = [...rack.querySelectorAll<HTMLButtonElement>('button')]
  const paper = $('.ab-paper')
  const log = $('.ab-log')
  const tank = makeTank(cv, reduced)
  const swim = makeSwim()

  // ------------------------------------------------ what this browser remembers of him
  const now = () => yuleNow().getTime()
  let old = getNote<Dye | null>('1057.dye', null)
  let age = old ? Math.max(0, Math.floor((now() - old.t) / DAY)) : 99
  let first = !old
  let dyeDay = !old || age >= 4
  let meal = lim(getNote('1057.meal', 2), 0, 2)
  let st: St = 'look'
  let mode: Mode = 'pass'
  let run = 0
  let piece = 0
  let found = false
  let white = true

  const never = () => new Promise<void>(() => {})
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }

  // ------------------------------------------------ who is talking
  let talk = 0
  let hurry = false
  const say = async (...keys: Say[]) => {
    const me = ++talk
    const r = run
    const mine = () => me === talk && r === run
    /** Another line came in over this one: whoever was waiting goes on. After a restart, nobody does. */
    const cut = () => (r === run ? undefined : never())
    for (const key of keys) {
      const l = LINES[key]
      if (key === 'acct') {
        sfx('telefone', { vol: 0.3 })
        cap(x('the telephone on the wall', 'o telefone da parede'))
        await wait(1500)
        if (!mine()) return cut()
        sfx('telefone-tira', { vol: 0.35 })
        top.classList.add('is-phone')
      } else if (key !== 'right') top.classList.remove('is-phone')
      hurry = false
      top.dataset.by = l.by
      top.dataset.say = key
      sayEl.innerHTML = `<small>${esc(WHO[l.by][L])}</small><span>${esc(l[L])}</span>`
      sayEl.classList.remove('is-in')
      void sayEl.offsetWidth
      sayEl.classList.add('is-in')
      sr.textContent = `${WHO[l.by][L]}: ${l[L]}`
      const v = await voice(`1057.${key}`, { through: l.by === 'acct' ? 'phone' : 'pa' })
      if (!mine()) return v.stop(), cut()
      const t0 = performance.now()
      // with no voice: time to read it and still look at what it is about
      const stay = v.on ? v.seconds * 1000 + 250 : 1400 + l[L].length * 48
      while (performance.now() - t0 < stay && !hurry) await new Promise((ok) => later(50, () => ok(0)))
      if (hurry) v.stop()
      if (!mine()) return cut()
      top.dataset.by = ''
      await wait(180)
      if (!mine()) return cut()
    }
    top.classList.remove('is-phone')
  }
  sayEl.addEventListener('click', () => (hurry = true))
  const tell = (t: string) => (sr.textContent = t)

  // ------------------------------------------------ where things are
  let W = 1, H = 1, deck = 1
  let hook: [number, number] = [0, 0]
  let pail: [number, number] = [0, 0]
  const measure = () => {
    const w0 = W
    W = top.clientWidth
    H = top.clientHeight
    const at = w0 > 1 ? tank.lamp.x : 0
    tank.fit(W, H)
    const { u, tall } = tank
    top.classList.toggle('is-tall', tall)
    deck = Math.round(W * (tall ? 0.58 : 0.43))
    const o = { top: tank.top, u, beam: tank.beam, tall, deck }
    const r = $<SVGSVGElement>('.ab-room')
    r.setAttribute('viewBox', `0 0 ${W} ${H}`)
    r.innerHTML = gallery(W, H, o)
    const d = $<SVGSVGElement>('.ab-deck')
    d.setAttribute('viewBox', `0 0 ${W} ${H}`)
    d.innerHTML = deckArt(o)
    const set = (k: string, v: number) => top.style.setProperty(k, `${v.toFixed(1)}px`)
    set('--top', tank.top)
    set('--floor', tank.floor)
    set('--beam', tank.beam)
    set('--foot', tank.top - 0.36 * u)
    set('--tall', (tall ? 1.5 : 1.72) * u)
    set('--deck', deck)
    pail = [deck - (tall ? 32 : 0.62 * u), tank.top - 0.36 * u]
    set('--px', pail[0])
    hook = tall ? [W - 14 - 2.6 * u * 0.84, tank.floor + 17] : [W * 0.6, tank.floor + 24]
    // the lamp starts over open water
    if (!at) {
      tank.lamp.x = tank.unX(W * (tall ? 0.78 : 0.7), tank.lamp.z)
      tank.lamp.y = tank.unY(tank.top - 6, tank.lamp.z)
    }
    if (pole.rest) pole.tip = [...hook]
    if (current && home) park(current)
    dirty = true
  }

  // ------------------------------------------------ the pole
  const pole = { tip: [0, 0] as [number, number], long: 2.6, a: Math.PI / 2, kick: 0, cut: getNote('1057.pole', 0) > 0, rest: true, to: Math.PI / 2 }
  let hits = 0
  /** When the keeper told them to take the pole out. */
  let warned = 0
  let inside = 0
  let kv = 0
  tank.pole = pole
  const breakPole = () => {
    if (pole.cut) return
    pole.cut = true
    setNote('1057.pole', 1)
    tank.stub = { x: tank.unX(pole.tip[0], 2.6), y: Math.max(0.2, tank.unY(pole.tip[1], 2.6) + 0.45), a: 0.2 }
    sfx('metal', { vol: 0.3 })
    note({ f: 210, to: 90, type: 'triangle', dur: 0.14, vol: 0.12 })
    poleB.setAttribute('aria-label', T.broke[L])
    poleB.setAttribute('aria-disabled', 'true')
    tell(T.srBroke[L])
    dropPole()
    void say('pole').then(resume)
  }
  const strike = async () => {
    // first a sign: the hiss stops everywhere and everything leans
    mode = 'strike'
    hits++
    tank.slosh = Math.max(tank.slosh, 0.25)
    cap(x('the hiss of the pump stops', 'o chiado da bomba some'))
    await wait(reduced ? 900 : 750)
    tank.slosh = 1
    if (!reduced) tank.lamp.sv += tank.lamp.x > 7.5 ? 3.4 : -3.4
    kv = swim.p[0] < tank.unX(pole.tip[0], 2.4) ? 9 : -9
    top.classList.add('is-shaken')
    later(1100, () => top.classList.remove('is-shaken'))
    sfx('agua', { vol: 0.5 })
    sfx('impacto', { vol: 0.3, rate: 0.8 })
    hush({ f: 320, to: 90, q: 0.6, dur: 0.9, vol: 0.2 })
    cap(x('the water hits the pole', 'a água bate na vara'))
    tell(T.srHit[L])
    mode = 'far'
    farAt = clock
    if (hits > 1 && !pole.rest) return breakPole()
    void say('nothing').then(resume)
  }
  const dropPole = () => {
    pole.rest = true
    pole.to = Math.PI / 2
    poleB.classList.remove('is-held')
    poleB.removeAttribute('aria-pressed')
    inside = 0
    dirty = true
  }

  // ------------------------------------------------ dinner
  let current: Food | null = null
  /** it is in the bucket */
  let home = true
  let held = false
  const park = (f: Food) => {
    f.x = tank.unX(pail[0], f.z)
    f.y = tank.unY(pail[1] - (tank.tall ? 50 : 0.62 * tank.u) - (f.kind === 'fish' ? 12 : 4), f.z)
    f.r = f.kind === 'fish' ? -0.95 : -0.35
    f.wet = false
    f.vy = 0
    home = true
    dirty = true
  }
  const serve = (kind: 'beef' | 'fish') => {
    current = makeFood(kind)
    tank.food = [current]
    park(current)
    foodB.disabled = false
    foodB.setAttribute('aria-label', T.food[L].replace('{t}', T[kind][L]))
    sfx('tecido', { vol: 0.16 })
  }
  const letGo = () => {
    held = false
    tank.held = null
    foodB.classList.remove('is-held')
    foodB.removeAttribute('aria-pressed')
    if (!current) return
    const [a, b] = [tank.px(current.x, current.z), tank.py(current.y, current.z)]
    if (b < tank.top - 4 && a < deck + 6) {
      park(current)
      if (st === 'eat') go(piece && dyeDay ? 'dye' : 'feed'), now1('food')
      return void note({ f: 180, to: 120, dur: 0.07, vol: 0.06 })
    }
    home = false
    foodB.disabled = true
    help.ok()
    now1('')
    if (st !== 'eat') go('eat')
    sfx('metal', { vol: 0.12, rate: 1.5 })
  }
  const bite = (f: Food) => {
    f.bites++
    const fromLeft = swim.p[0] - swim.p[6] > 0
    if (fromLeft) f.from += 0.36
    else f.to -= 0.36
    f.r += (fromLeft ? 1 : -1) * 0.35
    f.x += fromLeft ? 0.1 : -0.1
    // a mouthful, very low
    note({ f: 92, to: 44, dur: 0.16, vol: 0.16 })
    hush({ f: 420, to: 160, q: 0.9, dur: 0.22, vol: 0.12 })
    cap(x('a bite, under the water', 'uma mordida, debaixo da água'))
    tell(T.srBite[Math.min(2, f.bites - 1)][L])
    if (f.dye) {
      tank.puffs.push({ x: f.x, y: f.y, z: f.z, r: 0.12, a: 0.5, c: f.dye })
      if (f.bites === 1) swallow(f.dye)
    }
    if (f.bites >= 3) {
      tank.food = []
      tank.held = null
      if (held) letGoEmpty()
      current = null
      mode = 'by'
      byUntil = clock + 1.4
      void after(f)
    } else {
      paintFood(f)
      mode = 'by'
      byUntil = clock + 0.75
    }
    const h = [Math.cos(swim.yaw), Math.sin(swim.yaw)]
    byTo = [lim(swim.p[0] + h[0] * 2.4, 1.4, 13.6), lim(swim.p[1] + 0.25, 0.8, 2.6), lim(swim.p[2] + h[1] * 2.4 + (swim.p[2] > 4 ? -0.6 : 0.6), 1.6, 6.6)]
  }
  const letGoEmpty = () => {
    held = false
    foodB.classList.remove('is-held')
    foodB.removeAttribute('aria-pressed')
    foodB.disabled = true
    home = false
  }
  const swallow = (rgb: [number, number, number]) => {
    const c = (Object.keys(HUES) as Hue[]).find((k) => HUES[k].rgb === rgb) ?? 'o'
    tank.dyes.push({ rgb, r: 0.001, k: 1 })
    if (tank.dyes.length > 2) tank.dyes.shift()
    old = { t: now(), c }
    age = 0
    setNote('1057.dye', old)
  }
  /** What happens once a whole piece is gone. */
  const after = async (f: Food) => {
    const r = run
    await wait(700)
    if (r !== run) return
    if (f.kind === 'beef') {
      go('talk')
      piece = 1
      await say('meat')
      await wait(500)
      await say('acct', 'right')
      serve('fish')
      if (dyeDay) {
        go('dye')
        rack.classList.add('is-open')
        inks.forEach((b) => (b.disabled = false))
        sfx('gaveta', { vol: 0.25 })
        now1('dye')
        await say(first ? 'dye' : 'redye')
      } else {
        go('feed')
        now1('food')
      }
      return
    }
    if (dyeDay && !f.dye) {
      go('talk')
      await say('plain')
      serve('fish')
      go('dye')
      now1('dye')
      return
    }
    rack.classList.remove('is-open')
    inks.forEach((b) => (b.disabled = true))
    if (!dyeDay) return void ripe()
    if (white) {
      go('dark')
      now1('light')
      await say('off')
    } else go('glow')
  }
  /** The board can be ticked. */
  const ripe = async () => {
    if (st === 'tick' || st === 'trace' || st === 'end') return
    go('tick')
    tickB.disabled = false
    now1('tick')
    await say('tick')
  }

  // ------------------------------------------------ one thing at a time gets the light
  let keys = false
  const byKey = () => ((keys = true), top.classList.remove('by-hand'))
  const byHand = () => ((keys = false), top.classList.add('by-hand'))
  addEventListener('keydown', byKey, true)
  addEventListener('pointerdown', byHand, true)
  const spots: Record<string, HTMLElement[]> = { lamp: [lampB], food: [foodB], dye: [rack], light: [lightB], tick: [] }
  const now1 = (k: string) => {
    for (const a of Object.values(spots)) a.forEach((e) => e.classList.remove('is-now'))
    spots[k]?.forEach((e) => e.classList.add('is-now'))
    const to = k === 'dye' ? inks[0] : spots[k]?.[0]
    // whoever plays with the keyboard finds the next thing already under it
    if (keys && to && (document.activeElement === document.body || top.contains(document.activeElement))) to.focus({ preventScroll: true })
  }
  const go = (s: St) => {
    st = s
    // the fish is in the water: nobody has to pick a colour any more
    if (s === 'eat' && /dye$/.test(top.dataset.say ?? '')) sayEl.innerHTML = ''
    top.dataset.st = s
    root.classList.toggle('is-trace', s === 'trace')
    root.classList.toggle('is-end', s === 'end')
    dirty = true
  }
  /** After an interruption, back to what was asked before. */
  const resume = () => {
    if (st === 'dark') void say('off')
    if (st === 'tick') void say('tick')
  }

  const setWhite = (on: boolean) => {
    if (white === on) return
    white = on
    root.classList.toggle('is-uv', !on)
    lightB.setAttribute('aria-checked', String(on))
    lightB.querySelector('i')!.textContent = (on ? T.on : T.no)[L]
    sfx('alavanca', { vol: 0.35 })
    note({ f: on ? 120 : 90, dur: 0.05, vol: 0.05 })
    if (!on) help.ok()
    if (!on && st === 'dark') go('glow'), now1('')
    dirty = true
  }

  // ------------------------------------------------ the board
  let tickB = $<HTMLButtonElement>('.ab-meals button')
  const board = () => {
    $('.ab-meals').innerHTML = MEALS.map((h, i) => {
      const t = `<b>${hour(h, L)}</b>`
      return i === meal ? `<li><button type="button" class="ab-tick" aria-label="${T.tick[L].replace('{h}', hour(h, L))}" disabled><i></i>${t}</button></li>` : `<li${i < meal ? ' class="is-fed"' : ''}><i></i>${t}</li>`
    }).join('')
    tickB = $<HTMLButtonElement>('.ab-meals button')
    spots.tick = [tickB]
    tickB.addEventListener('click', () => void ticked())
    const c = old ? HUES[old.c].it[L] : ''
    const say1 = !old ? T.out : age < 4 ? T.left : age < 10 ? T.again : T.washed
    $('.ab-dyed').innerHTML = say1[L].replace('{c}', c).replace('{n}', ago(age, L)).replace('{m}', days(4 - age, L))
    const mine = getNote<Stroke[]>('1057.shape', [])
    const m = $('.ab-mine')
    m.hidden = !mine.length
    if (mine.length) m.innerHTML = sheet(mine, 3.4)
  }
  const ticked = async () => {
    if (st !== 'tick') return
    help.ok()
    tickB.parentElement!.classList.add('is-fed')
    tickB.disabled = true
    now1('')
    sfx('caneta', { vol: 0.5 })
    setNote('1057.meal', (meal + 1) % 3)
    record('scp-1057', getNote('1057.fed', 0) + 1, 'fed')
    setNote('1057.fed', getNote('1057.fed', 0) + 1)
    await wait(700)
    await trace()
  }

  // ------------------------------------------------ the drawing
  let ink: Stroke[] = []
  let ready = -1
  const area = { x: 0, y: 0, w: 1, h: 1 }
  const lay = () => {
    // a sheet twice as wide as tall, with him in the middle of it
    const m = tank.u * tank.near * 0.862
    area.w = Math.min(W, 5.7 * m)
    area.h = area.w / 2
    area.x = W / 2 - area.w / 2
    area.y = (tank.top + tank.floor) / 2 - area.h / 2
    const s = paper.querySelector('svg')!
    s.setAttribute('viewBox', `0 0 ${W} ${tank.floor - tank.top}`)
  }
  const path = (l: Stroke) => l.map(([a, b], i) => `${i ? 'L' : 'M'}${(area.x + a * area.w).toFixed(1)} ${(area.y - tank.top + b * area.h).toFixed(1)}`).join('')
  const redraw = () => {
    $<SVGPathElement>('.ab-ink-p').setAttribute('d', ink.map(path).join(''))
    peelB.classList.toggle('is-now', length() > 0.7)
  }
  const length = () => ink.reduce((s, l) => s + l.reduce((q, p, i) => (i ? q + Math.hypot(p[0] - l[i - 1][0], (p[1] - l[i - 1][1]) / 2) : 0), 0), 0)
  const peelB = $<HTMLButtonElement>('.ab-peel')
  const boyB = $<HTMLButtonElement>('.ab-done')
  const wipeB = $<HTMLButtonElement>('.ab-wipe')
  const trace = async () => {
    go('trace')
    setWhite(false)
    mode = 'hold'
    ink = []
    ready = -1
    const u = tank.u
    tank.near = tank.tall ? 1 : lim(Math.min((W * 0.62) / (5 * 0.862 * u), 1.9), 1, 1.9)
    tank.aim = [7.5, 1.95]
    // the lamp out of the water and out of the way
    tank.lamp.y = tank.unY(tank.top - 6, tank.lamp.z)
    lay()
    redraw()
    await wait(reduced ? 600 : 2300)
    paper.hidden = false
    sfx('papel-grande', { vol: 0.4 })
    cap(x('paper against the glass', 'papel contra o vidro'))
    paper.focus({ preventScroll: true })
    await say('draw')
  }
  let pen = -1
  const spot = (e: PointerEvent): [number, number] => {
    const b = top.getBoundingClientRect()
    return [Math.round(((e.clientX - b.left - area.x) / area.w) * 1000) / 1000, Math.round(((e.clientY - b.top - area.y) / area.h) * 1000) / 1000]
  }
  paper.addEventListener('pointerdown', (e) => {
    if (e.button || pen >= 0) return
    e.preventDefault()
    if (ready >= 0) (ink = []), (ready = -1)
    pen = e.pointerId
    paper.setPointerCapture(pen)
    ink.push([spot(e)])
    redraw()
  })
  paper.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pen) return
    const l = ink[ink.length - 1]
    for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const p = spot(q)
      const o = l[l.length - 1]
      if (Math.hypot(p[0] - o[0], (p[1] - o[1]) / 2) > 0.006 && l.length < 900) l.push(p)
    }
    if (Math.random() < 0.12) hush({ f: 3200, q: 1.4, dur: 0.05, vol: 0.02 })
    redraw()
  })
  const lift = (e: PointerEvent) => void (e.pointerId === pen && (pen = -1))
  paper.addEventListener('pointerup', lift)
  paper.addEventListener('pointercancel', lift)
  const nextDone = () => {
    if (st !== 'trace' || paper.hidden) return
    ready = (ready + 1) % DONE.length
    ink = DONE[ready].map((l) => l.map((p) => [...p] as [number, number]))
    sfx('caneta', { vol: 0.35 })
    help.ok()
    redraw()
  }
  boyB.addEventListener('click', nextDone)
  wipeB.addEventListener('click', () => {
    ink = []
    ready = -1
    sfx('papel', { vol: 0.35 })
    redraw()
    paper.focus({ preventScroll: true })
  })
  const key = (e: KeyboardEvent) => {
    if (st === 'trace' && (e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey) nextDone()
  }
  addEventListener('keydown', key)
  peelB.addEventListener('click', () => {
    if (st !== 'trace') return
    if (length() < 0.35) {
      sayEl.innerHTML = `<span>${T.bare[L]}</span>`
      tell(T.bare[L])
      return
    }
    void finish()
  })

  const fill = () => (log.querySelector('.ab-yours')!.innerHTML = `${sheet(ink, 2.6)}<p>${T.ate[L].replace('{h}', hour(MEALS[meal], L))}</p>`)
  const finish = async () => {
    setNote('1057.shape', ink.map((l) => l.filter((_, i) => l.length < 260 || i % Math.ceil(l.length / 260) === 0 || i === l.length - 1)))
    sfx('papel-grande', { vol: 0.45 })
    paper.classList.add('is-off')
    go('end')
    setWhite(true)
    mode = 'round'
    now1('')
    fill()
    await wait(reduced ? 300 : 900)
    paper.hidden = true
    paper.classList.remove('is-off')
    log.hidden = false
    sfx('livro', { vol: 0.4 })
    focusEnd(log.querySelector('h2')!)
    await wait(1200)
    await say('clean', 'outside')
    await wait(900)
    await say('night')
  }
  $('.ab-again').addEventListener('click', () => {
    log.hidden = true
    sfx('livro', { vol: 0.3 })
    start(false)
    lampB.focus({ preventScroll: true })
  })

  // ------------------------------------------------ hands
  interface Hand { at(): [number, number]; can(): boolean; take(): void; move(a: number, b: number): void; drop(): void; press?(): void }
  const hand = (b: HTMLElement, h: Hand) => {
    let id = -1
    let off: [number, number] = [0, 0]
    b.addEventListener('pointerdown', (e) => {
      if (e.button || (id >= 0 && b.hasPointerCapture(id)) || !h.can()) return
      e.preventDefault()
      b.focus({ preventScroll: true })
      id = e.pointerId
      b.setPointerCapture(id)
      const r = top.getBoundingClientRect()
      const p = h.at()
      off = [p[0] - (e.clientX - r.left), p[1] - (e.clientY - r.top)]
      h.take()
    })
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return
      const r = top.getBoundingClientRect()
      h.move(e.clientX - r.left + off[0], e.clientY - r.top + off[1])
      dirty = true
    })
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      h.drop()
      dirty = true
    }
    b.addEventListener('pointerup', end)
    b.addEventListener('pointercancel', end)
    b.addEventListener('lostpointercapture', end)
    b.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!d || !h.can()) return
      e.preventDefault()
      if (b !== lampB && !b.classList.contains('is-held')) h.press?.()
      const p = h.at()
      h.move(p[0] + d[0] * 20, p[1] + d[1] * 20)
      dirty = true
    })
    // Enter and Space arrive as a click that no finger made
    b.addEventListener('click', (e) => void (e.detail === 0 && h.can() && (h.press?.(), (dirty = true))))
  }

  hand(lampB, {
    at: () => [tank.px(tank.lamp.x, tank.lamp.z), tank.py(tank.lamp.y, tank.lamp.z)],
    can: () => st !== 'trace' && st !== 'end',
    take: () => (lampB.classList.add('is-held'), sfx('corrente', { vol: 0.2 }), help.ok()),
    move(a, b) {
      const l = tank.lamp
      // the rail ends before the walls do: he needs room to turn under it
      const nx = lim(tank.unX(lim(a, W * 0.05, W * 0.95), l.z), 2.3, 12.7)
      if (!reduced) l.sv += lim((nx - l.x) * -0.9, -0.8, 0.8)
      l.x = nx
      l.y = tank.unY(lim(b, tank.beam + 52, tank.py(1.75, l.z)), l.z)
      if (Math.random() < 0.08) sfx('corrente', { vol: 0.08 })
    },
    drop: () => lampB.classList.remove('is-held'),
    press: () => (tank.lamp.y = tank.lamp.y > 3 ? 2.2 : tank.unY(tank.top - 6, tank.lamp.z)),
  })
  hand(foodB, {
    at: () => (current ? [tank.px(current.x, current.z), tank.py(current.y, current.z)] : [0, 0]),
    can: () => !!current && (home || held) && !foodB.disabled,
    take() {
      held = true
      home = false
      tank.held = current
      current!.r = current!.kind === 'fish' ? -0.12 : 0
      foodB.classList.add('is-held')
      sfx('metal', { vol: 0.16, rate: 1.3 })
      help.ok()
    },
    move(a, b) {
      if (!current || !held) return
      const f = current
      f.x = tank.unX(lim(a, 24, W - 24), f.z)
      f.y = tank.unY(lim(b, 70, tank.py(0.35, f.z)), f.z)
      const w = tank.py(f.y, f.z) > tank.top + 6
      if (w && !f.wet) splash(f)
      f.wet = w
      if (f.wet && st !== 'eat') go('eat'), now1('')
    },
    drop: letGo,
    press() {
      if (held) {
        foodB.setAttribute('aria-pressed', 'false')
        return letGo()
      }
      this.take()
      foodB.setAttribute('aria-pressed', 'true')
      this.move(Math.max(deck + 40, W * 0.66), tank.top - 34)
    },
  })
  foodB.addEventListener('blur', () => held && foodB.getAttribute('aria-pressed') === 'true' && letGo())
  hand(poleB, {
    at: () => pole.tip,
    can: () => !pole.cut && st !== 'trace' && st !== 'end',
    take() {
      pole.rest = false
      pole.to = 0
      poleB.classList.add('is-held')
      sfx('metal', { vol: 0.14, rate: 0.9 })
    },
    move(a, b) {
      if (pole.rest) return
      const was = pole.tip[1] > tank.top
      pole.tip = [lim(a, 10, W - 10), lim(b, tank.top - 40, tank.floor + 40)]
      if (!was && pole.tip[1] > tank.top) sfx('agua', { vol: 0.12 })
    },
    drop() {
      if (pole.rest) return
      dropPole()
      if (mode === 'far' && hits === 1 && !pole.cut) void say('nothing').then(resume)
    },
    press() {
      if (!pole.rest) return this.drop()
      this.take()
      poleB.setAttribute('aria-pressed', 'true')
      this.move(tank.box().l > 0 ? lim((tank.box().l + tank.box().r) / 2, 40, W - 40) : W / 2, tank.top + 20)
    },
  })
  poleB.addEventListener('blur', () => !pole.rest && poleB.getAttribute('aria-pressed') === 'true' && dropPole())
  const splash = (f: Food) => {
    tank.splash(tank.px(f.x, f.z))
    sfx('agua', { vol: 0.32 })
    cap(x('something goes into the water', 'alguma coisa cai na água'))
  }

  lightB.addEventListener('click', () => st !== 'trace' && st !== 'end' && setWhite(!white))

  // the syringes: a press is enough, or carry one to the fish
  const stick = (b: HTMLButtonElement) => {
    if (!current || current.wet || b.disabled || current.kind !== 'fish') return
    const c = HUES[b.dataset.c as Hue].rgb
    const f = current
    const s = b.querySelector('svg')!
    const r = s.getBoundingClientRect(), t = top.getBoundingClientRect()
    const go2 = [tank.px(f.x, f.z) - (r.left - t.left + r.width / 2), tank.py(f.y, f.z) - (r.top - t.top + r.height)]
    const done = () => {
      f.dye = c
      paintFood(f)
      sfx('despeja', { vol: 0.12, rate: 1.6 })
      note({ f: 520, to: 340, dur: 0.12, vol: 0.05 })
      tell(HUES[b.dataset.c as Hue].name[L])
      if (st === 'dye') now1('food')
      help.ok()
      dirty = true
      s.style.transform = ''
      b.classList.add('is-used')
      inks.forEach((q) => q !== b && q.classList.remove('is-used'))
    }
    if (reduced) return done()
    s.style.transition = 'transform 320ms cubic-bezier(.3,.8,.4,1)'
    s.style.transform = `translate(${go2[0]}px, ${go2[1] + 14}px)`
    later(430, done)
  }
  for (const b of inks) {
    let id = -1
    let p0 = [0, 0]
    const s = b.querySelector('svg')!
    b.addEventListener('pointerdown', (e) => {
      if (e.button || b.disabled) return
      id = e.pointerId
      p0 = [e.clientX, e.clientY]
      b.setPointerCapture(id)
      s.style.transition = 'none'
    })
    b.addEventListener('pointermove', (e) => e.pointerId === id && (s.style.transform = `translate(${e.clientX - p0[0]}px, ${e.clientY - p0[1]}px)`))
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      stick(b)
      if (!current || current.wet) s.style.transform = ''
    }
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', () => ((id = -1), (s.style.transform = '')))
    b.addEventListener('click', (e) => e.detail === 0 && stick(b))
  }

  // ------------------------------------------------ what he wants
  let clock = 0
  let way = 0
  let byUntil = 0
  let byTo: [number, number, number] = [7, 1.6, 4]
  let farAt = 0
  let shyUntil = 0
  let seen = 0
  let side = 1
  let turnAt = 0
  const loop = (): [number, number, number][] => (tank.tall
    ? [[10.7, 1.45, 4.9], [11, 1.7, 3], [7.5, 1.75, 2.9], [4.6, 1.6, 3.1], [4.1, 1.45, 5], [7.5, 1.4, 5]]
    : [[12.7, 1.5, 4.9], [13, 1.8, 3.1], [7.6, 1.85, 2.8], [2.4, 1.7, 3], [2, 1.5, 5], [7.5, 1.45, 5]])
  const close = (d: number) => Math.hypot(swim.to[0] - swim.p[0], swim.to[2] - swim.p[2]) < d
  const mind = (dt: number) => {
    clock += dt
    const p = swim.p
    const f = tank.food[0]
    if (f?.wet && mode !== 'hunt' && mode !== 'by' && mode !== 'strike' && !(mode === 'far' && !pole.rest)) mode = 'hunt'
    if (mode === 'by') {
      swim.to = byTo
      swim.want = 2
      swim.tight = 1.1
      if (clock > byUntil) mode = f?.wet ? 'hunt' : 'round'
      return
    }
    if (mode === 'hunt') {
      if (!f?.wet) return void (mode = 'round')
      const d = Math.hypot(f.x - p[0], f.z - p[2])
      swim.to = [f.x, f.y, f.z]
      swim.want = 1.95
      swim.tight = 0.92
      // too close and facing elsewhere: go past and come round
      const a = Math.abs(Math.atan2(Math.sin(Math.atan2(f.z - p[2], f.x - p[0]) - swim.yaw), Math.cos(Math.atan2(f.z - p[2], f.x - p[0]) - swim.yaw)))
      if (d < 1.7 && a > 1) {
        byTo = [lim(p[0] + Math.cos(swim.yaw) * 2, 1.4, 13.6), f.y, lim(p[2] + Math.sin(swim.yaw) * 2, 1.6, 6.6)]
        byUntil = clock + 0.7
        mode = 'by'
        return
      }
      if (Math.hypot(d, (f.y - p[1]) * 0.75) < 0.42) bite(f)
      return
    }
    if (mode === 'strike') {
      swim.to = [tank.unX(pole.tip[0], 2.4), 1.8, 2.6]
      swim.want = 2.7
      swim.tight = 0.8
      return
    }
    if (mode === 'far') {
      const c = tank.tall ? 7.5 : tank.unX(pole.tip[0], 2.4) > 7.5 ? 3.6 : 11.4
      const w = tank.tall ? 1.5 : 1.9
      if (Math.abs(swim.to[2] - 7) > 1 || close(0.9)) (way ^= 1), (swim.to = [c + (way ? w : -w), 0.85, way ? 6.6 : 7.6])
      swim.want = clock - farAt < 1.6 ? 3.2 : 1
      swim.tight = 1
      if (pole.rest && clock - farAt > 5) mode = 'round'
      // left in there: he comes back for it
      if (!pole.rest && clock - farAt > 7) void ((mode = 'strike'), strike())
      return
    }
    if (mode === 'hold') {
      swim.to = [7.5 - LONG / 2 + 0.05, 1.95, 2]
      swim.hold = 1
      return
    }
    swim.hold = 0
    if (mode === 'pass') {
      swim.to = loop()[0]
      swim.want = 1.15
      swim.tight = 1.5
      if (close(1.3)) (mode = 'round'), (way = 1)
      return
    }
    if (mode === 'shy') {
      swim.want = 2.1
      swim.tight = 1.1
      if (clock > shyUntil) mode = 'round'
      return
    }
    const l = tank.lamp
    const low = white && l.y < 3.3
    if (mode === 'round' && low && !found && st !== 'eat') mode = 'peek', (side = p[0] < l.x ? 1 : -1), (turnAt = clock)
    if (mode === 'peek') {
      if (!low) return void (mode = 'round')
      // to and fro under it, far enough from the walls to have room to turn, and never round and round the same point
      const over = (s: number): [number, number, number] => [lim(l.x + s * 2.8, 2.8, 12.2), 1, l.z + 0.45]
      // next to a wall there is no room for that: straight at the lamp from the open side, and out again
      const open = l.x > 9.4 ? -1 : l.x < 5.6 ? 1 : 0
      const pass = (s: number): [number, number, number] => (s === open ? [l.x + s * 4.4, 1, l.z + 0.45] : [l.x, 1, l.z])
      const next = open ? pass : over
      swim.to = next(side)
      const there = open ? close(side === open ? 1.2 : 0.45) || clock - turnAt > 6 : (close(1.5) && clock - turnAt > 1) || clock - turnAt > 9
      if (there) (side = -side), (turnAt = clock), (swim.to = next(side))
      swim.want = 1.45
      swim.tight = 1.25
      return
    }
    const q = loop()
    const n = q.length
    if (close(1.25)) way = (way + 1) % n
    let to = q[way % n]
    // on a telephone the tank is wider than the screen: once there is something to see, he turns inside the picture
    if (tank.tall && !white && to[2] < 4) to = [lim(to[0], 5.7, 9.3), to[1], to[2]]
    // he does not care for the lamp
    if (low && Math.hypot(to[0] - l.x, to[2] - l.z) < 2.2) to = [to[0], to[1], 6.7]
    // with colour in him he comes nearer to the glass
    if ((st === 'glow' || st === 'tick') && to[2] < 4) to = [to[0], to[1], 2.1]
    swim.to = to
    swim.want = 1.05
    swim.tight = 1.45
  }
  const lookLit = (dt: number) => {
    if (found || !white) return
    if (tank.lamp.y < 3.3 && tank.lit() > 0.42) seen += dt
    if (seen < 0.55) return
    found = true
    const l = tank.lamp
    mode = 'shy'
    shyUntil = clock + 2.6
    swim.to = [lim(swim.p[0] + Math.cos(swim.yaw) * 3.5, 1.5, 13.5), 1.3, l.z > 4 ? 1.8 : 6.6]
    tell(T.srPatch[L])
    help.ok()
    if (st === 'look' || st === 'lamp') {
      const r = run
      void say('seen', 'five').then(() => {
        if (r === run && st === 'feed') now1('food')
      })
      go('feed')
    }
  }

  /** The trainee finds the pole with a foot, once, if nobody has picked it up. */
  const lean = async () => {
    if (warned || pole.cut || !pole.rest) return
    await wait(700)
    if (st !== 'glow' || !pole.rest) return
    kv = 4
    sfx('passo-madeira', { vol: 0.25, rate: 1.2 })
    await say('stick')
  }
  let glowSaid = 0
  const flow = (dt: number) => {
    for (const d of tank.dyes) if (d.r < 1 && d.r > 0) {
      const v = white ? 0.03 : d.r < 0.32 ? 0.05 : d.r < 0.5 ? 0.06 : 0.085
      d.r = Math.min(1, d.r + v * dt)
    }
    if (!white && tank.dyes.length > 1 && tank.dyes[1].r >= 1) tank.dyes.shift()
    const d = tank.dyes[tank.dyes.length - 1]
    if (!d || st !== 'glow') return
    if (glowSaid === 0 && d.r > 0.06) {
      glowSaid = 1
      const c = (Object.keys(HUES) as Hue[]).find((k) => HUES[k].rgb === d.rgb)!
      tell(T.srGlow[L].replace('{c}', HUES[c].it[L]))
      void say('belly', 'nobelly')
    }
    if (glowSaid === 1 && d.r >= 1) {
      glowSaid = 2
      const r = run
      // time to look, and for whoever wants to check
      const dry = async (): Promise<void> => { for (let i = 0; i < 30 && (!pole.rest || mode === 'far' || mode === 'strike'); i++) await wait(400) }
      void wait(1500).then(dry).then(() => say('inthere', 'dyeis')).then(lean).then(() => wait(5200)).then(() => {
        if (r === run && st === 'glow') later(mode === 'far' || !pole.rest ? 6000 : 0, () => r === run && void ripe())
      })
    }
  }

  // ------------------------------------------------ the clock of the page
  let dirty = true
  let raf = 0
  let t0 = 0
  let beat = 0
  let acc = 0
  let slowly = 0
  const physics = (dt: number) => {
    mind(dt)
    swim.step(dt)
    tank.step(dt, swim.p)
    flow(dt)
    lookLit(dt)
    for (const f of tank.food) {
      if (held || home) continue
      if (!f.wet) {
        f.vy += 9 * dt
        f.y -= f.vy * dt
        if (tank.py(f.y, f.z) > tank.top + 8) (f.wet = true), (f.vy = 0), splash(f)
      } else {
        f.y = Math.max(0.3, f.y - 0.24 * dt)
        f.r += Math.sin(clock * 1.7) * 0.12 * dt
      }
    }
    // is the pole in him?
    if (!pole.rest && pole.a < 0.35 && (mode === 'round' || mode === 'pass' || mode === 'peek' || mode === 'shy') && st !== 'eat' && st !== 'talk') {
      let q = 0
      for (let i = 0; i < 6; i++) {
        const y = pole.tip[1] - i * 0.22 * tank.u
        if (y > tank.top && tank.hit(pole.tip[0], y)) q = 1
      }
      inside = q ? inside + dt : 0
      // she says so first. After that it is up to whoever is holding it
      if (inside > 0.32 && warned && clock - warned > 1.6) (inside = 0), void strike()
    }
    if (!warned && !pole.rest && pole.a < 0.5 && pole.tip[1] > tank.top + 10 && st !== 'eat' && st !== 'talk') (warned = clock), void say('check')
    if (tank.focus > 0 || mode === 'hold') tank.focus = lim(tank.focus + (st === 'trace' ? dt / 1.8 : -dt / 0.9), 0, 1)
  }
  const place = () => {
    const put = (e: HTMLElement, a: number, b: number) => (e.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px)`)
    put(lampB, tank.px(tank.lamp.x, tank.lamp.z), tank.py(tank.lamp.y, tank.lamp.z))
    if (current && !foodB.disabled) put(foodB, tank.px(current.x, current.z), tank.py(current.y, current.z))
    const mid = 1.3 * tank.u * 0.84
    put(poleB, pole.tip[0] + Math.sin(pole.a) * mid * (pole.cut ? 1.3 : 1), pole.tip[1] - (pole.rest ? 0 : 20))
  }
  const frame = (ts: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.12, (ts - t0) / 1000 || 0.016)
    const tick = Math.min(0.03, dt)
    t0 = ts
    // a slow machine gets fewer pixels, once, and keeps the same water
    if (!tank.lite && !document.hidden) {
      slowly = dt > 0.036 ? slowly + 1 : Math.max(0, slowly - 1)
      if (slowly > 45) (tank.lite = true), tank.fit(W, H)
    }
    // the light, and the pole in the hand, answer at once in every mode
    const w1 = white ? 1 : 0
    if (tank.white !== w1) {
      tank.white = reduced ? w1 : lim(tank.white + Math.sign(w1 - tank.white) * dt * 1.6, 0, 1)
      dirty = true
    }
    if (pole.a !== pole.to || Math.abs(pole.kick) > 0.001 || Math.abs(kv) > 0.01 || (pole.rest && Math.hypot(pole.tip[0] - hook[0], pole.tip[1] - hook[1]) > 0.5)) {
      pole.a = reduced || Math.abs(pole.a - pole.to) < 0.01 ? pole.to : pole.a + (pole.to - pole.a) * Math.min(1, dt * 11)
      kv += (-pole.kick * 190 - kv * 9) * tick
      pole.kick = reduced ? 0 : pole.kick + kv * tick
      if (pole.rest) pole.tip = reduced ? [...hook] : [mix(pole.tip[0], hook[0], Math.min(1, dt * 9)), mix(pole.tip[1], hook[1], Math.min(1, dt * 9))]
      dirty = true
    }
    if (reduced) {
      // still pictures: the sea goes on, and is shown again every second and a half
      acc += dt
      if (acc > 1.5) {
        for (let i = 0; i < 30; i++) physics(0.05)
        acc = 0
        dirty = true
      }
    } else {
      for (let k = dt; k > 0; k -= 0.02) physics(Math.min(0.02, k))
      dirty = true
    }
    if (dirty) {
      tank.draw(swim.p)
      place()
      dirty = false
    }
    if (ts - beat > 120) {
      beat = ts
      const b = tank.box()
      top.dataset.him = `${((b.l + b.r) / 2) | 0},${((b.t + b.b) / 2) | 0},${mode},${tank.lit().toFixed(2)},${(tank.dyes[tank.dyes.length - 1]?.r ?? 0).toFixed(2)}`
      if (air) air.g.forEach((g, i) => {
        const at = 1.5 + i * 3
        let q = 9
        for (let j = 0; j < N; j += 4) q = Math.min(q, Math.abs(swim.p[j * 3] - at))
        const v = mode === 'strike' ? 0 : 1 - Math.exp(-((q / 1.1) ** 2)) * (swim.p[2] < 4.4 ? 0.97 : 0.8)
        g.gain.setTargetAtTime(v, air!.ctx.currentTime, 0.12)
      })
      // whoever stands nearest steps back
      const near = tank.px(swim.p[0], swim.p[2]) < deck && swim.p[1] > 1.6 && swim.p[2] < 4
      top.classList.toggle('is-near', near || mode === 'strike')
    }
  }

  // ------------------------------------------------ somebody who is not doing anything
  let nudged: Record<string, number> = {}
  const help = stuck(() => {
    const n = (nudged[st] = (nudged[st] ?? 0) + 1)
    const late: Say = meal === 2 ? 'late' : 'latem'
    if (st === 'lamp') {
      if (n < 3) return void say('lamp')
      // she does it herself
      tank.lamp.y = 2.2
      dirty = true
    } else if (st === 'feed' || st === 'dye') {
      if (n < 3) return void say(st === 'dye' && current && !current.dye ? (first ? 'dye' : 'redye') : late)
      if (st === 'dye' && current && !current.dye) stick(inks[0])
      later(700, () => {
        if (!current || !home) return
        current.x = tank.unX(Math.max(deck + 50, W * 0.66), current.z)
        current.y = tank.unY(tank.top - 40, current.z)
        letGo()
      })
      void say(late)
    } else if (st === 'dark') n < 3 ? void say('off') : setWhite(false)
    else if (st === 'tick') n < 3 ? void say('tick') : void ticked()
    else if (st === 'trace' && !paper.hidden) n < 3 ? void say('draw') : nextDone()
  }, { after: 16, times: 40, when: () => !['look', 'eat', 'talk', 'glow', 'end'].includes(st) && !(st === 'lamp' && tank.lamp.y < 3.3) })

  // ------------------------------------------------ coming in
  const start = (arrive: boolean, which?: number) => {
    run++
    talk++
    old = getNote<Dye | null>('1057.dye', null)
    age = old ? Math.max(0, Math.floor((now() - old.t) / DAY)) : 99
    first = !old
    dyeDay = !old || age >= 4
    meal = which ?? lim(getNote('1057.meal', 2), 0, 2)
    piece = 0
    hits = 0
    seen = 0
    glowSaid = 0
    found = !first
    nudged = {}
    held = false
    tank.held = null
    tank.dyes = old && left(age) > 0 ? [{ rgb: HUES[old.c].rgb, r: 1, k: left(age) }] : []
    top.classList.remove('is-phone')
    sayEl.innerHTML = ''
    paper.hidden = true
    log.hidden = true
    rack.classList.remove('is-open')
    inks.forEach((b) => ((b.disabled = true), b.classList.remove('is-used')))
    if (pole.cut) poleB.setAttribute('aria-label', T.broke[L]), poleB.setAttribute('aria-disabled', 'true')
    board()
    setWhite(true)
    now1('')
    if (arrive) {
      mode = 'pass'
      swim.put(tank.tall ? 5.4 : 5.2, 1.45, 4.9, 0)
      swim.v = 1.1
    } else mode = 'round'
    serve('beef')
    foodB.disabled = false
    go('look')
  }
  measure()
  // only the language changed: the same moment, in other words
  const again = kept && performance.now() - kept.at < 400 && kept.st !== 'look' ? kept : null
  kept = null
  start(true, again?.meal)
  if (again) {
    found = true
    piece = again.piece
    setWhite(again.white)
    const next = again.st
    const fed = () => {
      tank.food = []
      current = null
      foodB.disabled = true
      glowSaid = 2
      mode = 'round'
    }
    const marked = () => (fed(), tickB.parentElement!.classList.add('is-fed'))
    if (next === 'end') {
      marked()
      ink = getNote<Stroke[]>('1057.shape', [])
      fill()
      go('end')
      log.hidden = false
    } else if (next === 'trace') marked(), void trace()
    else if (next === 'dark' || next === 'glow' || next === 'tick') fed(), void ripe()
    else if (piece) {
      serve('fish')
      if (dyeDay) go('dye'), rack.classList.add('is-open'), inks.forEach((b) => (b.disabled = false)), now1('dye'), void say(first ? 'dye' : 'redye')
      else go('feed'), now1('food')
    } else go('feed'), now1('food'), void say('five')
  } else {
    void ctx.entered.then(async () => {
      const r = run
      tell(T.srPass[L])
      if (first) {
        await wait(3600)
        if (st === 'look') await say('where', 'isnt')
        if (r !== run || st !== 'look') return
        go('lamp')
        now1('lamp')
        await say('lamp')
        return
      }
      await wait(1800)
      if (age >= 10) await say('back', 'gone', 'same')
      else if (age >= 5) await say('back', 'fading', 'dyeis')
      else if (age === 4) await say('back')
      else await say('back', 'nodye')
      if (r !== run || st !== 'look') return
      go('feed')
      now1('food')
    })
  }
  const ro = new ResizeObserver(() => {
    measure()
    if (st === 'trace') lay(), redraw()
  })
  ro.observe(top)
  raf = requestAnimationFrame(frame)

  ctx.onEnd(() => {
    kept = { at: performance.now(), st, meal, white, piece }
    run++
    talk++
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    removeEventListener('keydown', key)
    removeEventListener('keydown', byKey, true)
    removeEventListener('pointerdown', byHand, true)
    root.classList.remove('is-uv', 'is-trace', 'is-end')
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1057',
    body: (L) => `<section class="ab" aria-labelledby="ab-h" data-st="look">
      <svg class="ab-room" aria-hidden="true"></svg>
      <div class="ab-title"><h1 id="ab-h"><small>SCP-1057</small> ${T.h[L]}</h1></div>
      <div class="ab-p ab-boy">${trainee}</div>
      <div class="ab-p ab-keep">${keeper}</div>
      <svg class="ab-deck" aria-hidden="true"></svg>
      <div class="ab-shelf"></div>
      <div class="ab-night"></div>
      <div class="ab-mine" hidden></div>
      <div class="ab-board"><h2>${T.fed[L]}</h2><ul class="ab-meals"><li><button type="button"></button></li></ul><p class="ab-dyed"></p></div>
      <canvas class="ab-cv" aria-hidden="true"></canvas>
      <p class="ab-sign">${T.sign[L]}</p>
      <button type="button" class="ab-lamp" aria-label="${T.lamp[L]}"></button>
      <span class="ab-pail">${bucket}</span>
      <button type="button" class="ab-food"></button>
      <p class="ab-say"></p>
      <p class="ab-sr sr-only" role="status"></p>
      <div class="ab-rack">${(Object.keys(HUES) as Hue[]).map((c) => `<button type="button" data-c="${c}" style="--c:rgb(${HUES[c].rgb.join(' ')})" aria-label="${HUES[c].name[L]}" disabled>${syringe}</button>`).join('')}<span class="ab-lid"></span></div>
      <button type="button" class="ab-pole" aria-label="${T.pole[L]}"></button>
      <button type="button" class="ab-light" role="switch" aria-checked="true">${knife}<span>${T.light[L]} <i>${T.on[L]}</i></span></button>
      <div class="ab-paper" role="application" tabindex="0" aria-label="${T.paper[L]}" hidden><svg aria-hidden="true"><path class="ab-ink-p" fill="none"/></svg></div>
      <div class="ab-tools"><button type="button" class="ab-done">${T.boy[L]}</button><button type="button" class="ab-wipe">${T.wipe[L]}</button><button type="button" class="ab-peel">${T.peel[L]}</button></div>
      <div class="ab-log" hidden><div class="ab-left"><h3>${T.log[L]}</h3>${DONE.map((d, i) => `<figure>${sheet(d, 3)}<figcaption>${T.who[i][L]}</figcaption></figure>`).join('')}</div><div class="ab-right"><h2>${T.saw[L]}</h2><div class="ab-yours"></div><button type="button" class="ab-again">${T.again2[L]}</button></div></div>
    </section>`,
    mount,
    // a pump, a hall with water in it, and five places where the hiss can go missing
    scene: (c, o, noise) => {
      const nodes: AudioScheduledSourceNode[] = []
      const low = noise(), lf = c.createBiquadFilter(), lgn = c.createGain()
      lf.type = 'lowpass'
      lf.frequency.value = 150
      lgn.gain.value = 0.1
      low.connect(lf).connect(lgn).connect(o)
      const hum = c.createOscillator(), hg = c.createGain()
      hum.frequency.value = 58
      hg.gain.value = 0.02
      hum.connect(hg).connect(o)
      const src = noise(), hf = c.createBiquadFilter()
      hf.type = 'bandpass'
      hf.frequency.value = 3400
      hf.Q.value = 0.5
      src.connect(hf)
      const g = [-0.85, -0.42, 0, 0.42, 0.85].map((p) => {
        const a = c.createGain(), b = c.createGain(), q = c.createStereoPanner()
        b.gain.value = 0.02
        q.pan.value = p
        hf.connect(a).connect(b).connect(q).connect(o)
        return a
      })
      air = { ctx: c, g }
      nodes.push(low, hum, src)
      nodes.forEach((n) => n.start())
      return { nodes, end: () => (air = null) }
    },
    file: {
      about: [
        x('A moving empty space, five metres long, in the shape of an adult tiger shark. It seems to have no mass, and still it pushes water out of its way. Light bends in it as it does in air, so in salt water it can be partly seen, and under a strong lamp it leaves a bright patch where there should be a shadow.', 'Um espaço vazio que se mexe, com cinco metros e a forma de um tubarão-tigre adulto. Parece não ter massa e mesmo assim empurra a água. A luz se comporta dentro dele como no ar: por isso dá para vê-lo em parte na água salgada, e sob uma lâmpada forte ele deixa um claro onde deveria haver sombra.'),
        x('Objects pushed into it met nothing at all. Those tests are advised against now, because they make it extremely aggressive. Otherwise the ichthyologists find it an ordinary adult of its species.', 'Objetos enfiados nele não encontraram nada. Esses testes hoje são desaconselhados, porque o deixam muito agressivo. No resto, os ictiólogos o consideram um adulto comum da espécie.'),
        x('What it eats disappears, except for fluorescent dye. That stays from five to nine days and draws a stomach, a gut and blood vessels. Every explanation tested so far has failed.', 'O que ele come desaparece, menos a tinta fluorescente. Ela fica de cinco a nove dias e desenha um estômago, um intestino e vasos de sangue. Todas as explicações testadas até agora falharam.'),
        x('It was caught at a public pool. Two people in the water died, a lifeguard was maimed, and the rush to get out killed five more. On the staff board there was a handwritten note, signed with the question a group of anonymous artists always asks. It argues that people are hurt worse by the shark they imagine than by the animal, even with nothing in the water.', 'Foi pego numa piscina pública. Duas pessoas que nadavam morreram, um salva-vidas ficou mutilado e, na correria, morreram mais cinco. No mural dos funcionários havia um bilhete escrito à mão, assinado com a pergunta de sempre de um grupo de artistas anônimos. Ele defende que o tubarão imaginado machuca mais as pessoas do que o bicho, mesmo quando não há nada na água.'),
      ],
      contain: [
        x('A tank of reinforced glass, fifteen metres long, nine wide and four high, with water like that of a temperate sea and ultraviolet lamps. The plants are tended twice a week.', 'Um tanque de vidro reforçado, com quinze metros de comprimento, nove de largura e quatro de altura, água como a de um mar temperado e lâmpadas ultravioleta. As plantas são cuidadas duas vezes por semana.'),
        x('Five kilos of raw meat and fish, three times a day. Every four days the food carries a harmless fluorescent dye. Nobody goes into the tank in the thirty minutes before or after a meal.', 'Cinco quilos de carne crua e peixe, três vezes por dia. A cada quatro dias a comida leva uma tinta fluorescente que não faz mal. Ninguém entra no tanque nos trinta minutos antes ou depois de cada refeição.'),
      ],
    },
    ours: x('The keeper and the name she gave him, the trainee, accounting, the mealtimes, the three colours, the ten days without dye, the bumps on the pump, the broken pole and the tracing paper are SCPVerse creations.', 'A tratadora e o nome que ela deu, o estagiário, a contabilidade, os horários, as três cores, os dez dias sem tinta, as batidas na bomba, a vara partida e o papel vegetal são criação do SCPVerse.'),
  })
}
