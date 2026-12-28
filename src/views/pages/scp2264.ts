// SCP-2264, "In the Court of Alagadda". An iron door that opens with four colours, and the city behind it, which has no
// others. The visitor pulls the floor and the city turns: the wall becomes the floor, and whoever was dancing on it is the
// right way up. They look, they are told when to leave, and any door brings them back, with no idea how long it took.
import './scp2264.css'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { best, record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { put } from '../../ui/room'
import { BONE, ease, face, GIVEN, guest, INK, lim, LORDS, me, mix, RED, rnd, SUN, TAU, WAND, WEAR, type Look } from './scp2264-folk'
import * as C from './scp2264-city'
import * as D from './scp2264-tower'
import { CLOTH, FLOOR, HERE, ITEM, LEAVE, LOOK, ROUND, SAY, STEP, T, WHO, x, type SayId } from './scp2264-lines'

type St = 'door' | 'open' | 'mask' | 'city' | 'out' | 'back'
const SERIF = `'Palatino Linotype', Palatino, 'Book Antiqua', 'EB Garamond', Georgia, serif`
/** A change of language or of calm builds the page again: this is where the visitor was. */
let keep = { at: -1e9, st: 'door' as St, done: 0, s: C.step(0, 0), read: [false, false, false, false], lock: -1, still: false, since: 0, took: 0, guess: 0, set: false }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.al')
  const cv = $<HTMLCanvasElement>('.al-cv')
  const g = cv.getContext('2d', { alpha: false })!
  const head = $('.al-head'), book = $('.al-book'), sayEl = $('.al-say'), sr = $('.al-sr'), end = $('.al-end')
  const items = [...main.querySelectorAll<HTMLButtonElement>('.al-item')]
  const go = $<HTMLButtonElement>('.al-go')
  const cloths = [...main.querySelectorAll<HTMLButtonElement>('.al-cloth')]
  const doors = [...main.querySelectorAll<HTMLButtonElement>('.al-door')]
  const guests = [...main.querySelectorAll<HTMLButtonElement>('.al-guest')]
  const self = $<HTMLButtonElement>('.al-self')

  // ------------------------------------------------ the screen
  let W = 1, H = 1, dpr = 1, u = 3, foot = 1, ext = 200
  let P = D.place(1, 1)
  let tower: HTMLCanvasElement | null = null
  let block: HTMLCanvasElement | null = null
  let mid: HTMLCanvasElement | null = null
  let dirty = true
  const measure = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    if ((w === W && h === H) || !w) return
    W = w
    H = h
    P = D.place(W, H)
    dpr = Math.min(P.tall ? 2 : 1.6, devicePixelRatio || 1)
    foot = Math.round(H * (P.tall ? 0.725 : 0.775))
    u = Math.min(foot / (P.tall ? 188 : 183), W / (P.tall ? 150 : 190))
    ext = P.tall ? 190 : 250
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    tower = block = mid = null
    layItems()
    stage.style.setProperty('--fy', `${Math.round(foot + 15 * u)}px`)
    go.style.top = `${mix(P.top, P.foot, 0.46)}px`
    dirty = true
  }

  // ------------------------------------------------ time and words
  let run = 0
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  /** Runs f(0..1) for a while, then goes on. */
  const tween = (ms: number, f: (k: number) => void) => {
    const r = run
    return new Promise<void>((ok) => anim.push({ t: 0, ms: calm ? Math.min(ms, 260) : ms, f, r, ok }))
  }
  const anim: { t: number; ms: number; f: (k: number) => void; r: number; ok: () => void }[] = []
  let clock = 0
  let st: St = 'door'
  const to = (s: St) => {
    st = s
    root.dataset.st = s === 'mask' || s === 'out' ? (s === 'mask' && !inCity ? 'open' : 'city') : s
    head.hidden = book.hidden = st !== 'door' && st !== 'open'
    items.forEach((b) => (b.hidden = st !== 'door'))
    go.hidden = st !== 'open'
    end.hidden = st !== 'back'
    cloths.concat(doors, guests, self).forEach((b) => (b.hidden = st !== 'city'))
    cv.setAttribute('aria-label', (inCity ? T.city : T.tower)[L])
    dirty = true
  }
  const tell = (t: string) => (sr.textContent = t)
  let talk = 0
  let speaking = false
  const say = async (id: SayId) => {
    const r = run
    const m = ++talk
    const { who, t } = SAY[id]
    speaking = true
    sayEl.hidden = false
    sayEl.innerHTML = `<b>${WHO[who][L]}</b><span>${t[L]}</span>`
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    if (P.tall && !inCity) head.style.opacity = '0'
    const v = who === 'none' ? null : await voice(`2264.${id}`, { through: who === 'guard' ? 'dry' : 'far' })
    if (m !== talk || r !== run) return
    if (v?.on) await Promise.race([v.done, wait(14000)])
    else {
      if (who === 'mask' || who === 'wand') murmur(who === 'wand')
      await wait(1300 + t[L].length * 55)
    }
    if (m !== talk || r !== run) return
    speaking = false
    if (st !== 'back') later(1100, () => m === talk && unsay())
  }
  const unsay = () => {
    talk++
    speaking = false
    sayEl.hidden = true
    head.style.opacity = ''
  }
  /** Their own language, under the one you hear. */
  const murmur = (crow: boolean) => {
    if (crow) return void (hush({ f: 1300, to: 700, q: 5, dur: 0.22, vol: 0.09 }), hush({ f: 1200, to: 640, q: 5, dur: 0.26, vol: 0.07, at: 0.34 }))
    for (let i = 0; i < 6; i++) note({ f: 210 + rnd(i + clock) * 130, to: 190 + rnd(i + 9) * 120, type: 'triangle', dur: 0.13, vol: 0.016, at: i * 0.15, attack: 0.03 })
  }

  // ------------------------------------------------ this side: four colours in a vessel
  let done = 0
  let rise = 0, mud = 0, heat = 0, ajar = 0, zoom = 0
  let hold: { i: number; id: number; dx: number; dy: number; x: number; y: number; far: boolean } | null = null
  /** Where each thing is, how big, and how far it is tipped. */
  const thing = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, z: 1, on: 0 }))
  let working = false
  let pour: string | null = null
  const COL = [INK, BONE, SUN, RED]
  const layItems = () => items.forEach((b, i) => {
    const [px, py] = P.item[i]
    const z = P.iz
    if (hold?.i !== i && !working) Object.assign(thing[i], { x: px, y: py, z: z * 0.86, on: 0 })
    b.style.width = b.style.height = `${z}px`
    b.style.transform = `translate(${px - z / 2}px, ${py - z / 2}px)`
  })
  const marks = () => {
    items.forEach((b, i) => {
      b.classList.toggle('is-used', i < done)
      b.disabled = i < done
      b.setAttribute('aria-label', T.put[i][L])
    })
    main.querySelectorAll('.al-book li').forEach((e, i) => {
      e.classList.toggle('is-done', i < done)
      e.classList.toggle('is-now', i === Math.min(3, done))
    })
  }
  const overVessel = (px: number, py: number) => Math.hypot(px - P.vx, (py - P.vy) * 0.8) < P.vr * 2.5
  const seat = (i: number) => {
    const { vx, vy, vr } = P
    return [
      { x: vx, y: vy + vr * 1.52, z: vr * 1.35 },
      { x: vx + vr * 1.55, y: vy - vr * 2.15, z: vr * 2 },
      { x: vx + vr * 1.85, y: vy + vr * 0.1, z: vr * 1.9 },
      { x: vx + vr * 1.42, y: vy - vr * 2.3, z: vr * 1.7 },
    ][i]
  }
  /** One of the four things goes to work. In the wrong order the vessel clouds over and settles back. */
  const act = async (i: number) => {
    if (working || st !== 'door' || i < done) return
    working = true
    items.forEach((b) => b.classList.remove('is-next'))
    const a = { ...thing[i] }
    const s = seat(i)
    sfx(['metal', 'copo', 'metal', 'copo'][i], { vol: 0.4 })
    await tween(320, (k) => Object.assign(thing[i], { x: mix(a.x, s.x, ease(k)), y: mix(a.y, s.y, ease(k)), z: mix(a.z, s.z, ease(k)) }))
    const wet = i === 1 || i === 3
    if (wet) await tween(320, (k) => (thing[i].on = ease(k))), sfx('despeja', { vol: 0.5 })
    else thing[i].on = 1
    pour = wet ? (i === 1 ? '#3f7fa8' : '#8f2430') : null
    if (i === 0) hush({ f: 420, q: 0.7, dur: 1.7, vol: 0.07, attack: 0.3 })
    const good = i === done
    if (good) {
      note({ f: [73.4, 146.8, 220, 293.7][i], type: 'triangle', dur: 2.4, vol: 0.05, attack: 0.5 })
      note({ f: [77.8, 185, 277.2, 370][i], type: 'sine', dur: 2.2, vol: 0.03, at: 0.3, attack: 0.5 })
      await tween(1900, (k) => ((rise = k), (heat = i === 0 ? Math.sin(Math.PI * Math.min(1, k * 1.1)) : 0)))
      done++
      rise = heat = 0
      tell(T.done[i][L])
      sfx('trinco', { vol: 0.6 })
      help.ok()
    } else {
      hush({ f: 300, to: 180, q: 1, dur: 0.9, vol: 0.07 })
      await tween(1200, (k) => (mud = k))
      mud = 0
      help.miss()
      void say('wrong')
    }
    pour = null
    const b = { ...thing[i] }
    const h = P.item[i]
    await tween(380, (k) => Object.assign(thing[i], { x: mix(b.x, h[0], ease(k)), y: mix(b.y, h[1], ease(k)), z: mix(b.z, P.iz * 0.86, ease(k)), on: (1 - ease(k)) * b.on }))
    working = false
    const mine = items.includes(document.activeElement as HTMLButtonElement) || document.activeElement === document.body
    marks()
    layItems()
    if (done === 4) return void unlock()
    if (good && done === 3) void say('red')
    if (good && mine) items[done].focus({ preventScroll: true })
    dirty = true
  }
  const unlock = async () => {
    sfx('engrenagem', { vol: 0.6 })
    await wait(500)
    sfx('porta-pesada', { vol: 0.8 })
    cap(x('the iron door opens; a waltz, far away', 'a porta de ferro abre; uma valsa, longe'))
    for (let i = 0; i < 9; i++) note({ f: TUNE[i] * 2 || 587, type: 'triangle', dur: 0.4, vol: 0.012, at: 1 + i * 0.3 })
    void tween(2200, (k) => (ajar = k)).then(() => {
      if (st !== 'door') return
      to('open')
      go.focus({ preventScroll: true })
      void say('open')
    })
  }
  items.forEach((b, i) => {
    b.addEventListener('pointerdown', (e) => {
      if (working || i < done || st !== 'door' || e.button) return
      const q = stage.getBoundingClientRect()
      b.setPointerCapture(e.pointerId)
      hold = { i, id: e.pointerId, dx: thing[i].x - (e.clientX - q.left), dy: thing[i].y - (e.clientY - q.top), x: e.clientX, y: e.clientY, far: false }
      b.classList.add('is-held')
      dirty = true
    })
    b.addEventListener('pointermove', (e) => {
      if (!hold || hold.id !== e.pointerId || hold.i !== i) return
      const q = stage.getBoundingClientRect()
      if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 7) hold.far = true
      if (hold.far) (thing[i].x = e.clientX - q.left + hold.dx), (thing[i].y = e.clientY - q.top + hold.dy)
      dirty = true
    })
    const drop = (e: PointerEvent, ok: boolean) => {
      if (!hold || hold.id !== e.pointerId || hold.i !== i) return
      const { far } = hold
      hold = null
      b.classList.remove('is-held')
      if (ok && (!far || overVessel(thing[i].x, thing[i].y))) return void act(i)
      const a = { ...thing[i] }
      working = true
      void tween(260, (k) => ((thing[i].x = mix(a.x, P.item[i][0], ease(k))), (thing[i].y = mix(a.y, P.item[i][1], ease(k))))).then(() => ((working = false), layItems()))
    }
    b.addEventListener('pointerup', (e) => drop(e, true))
    b.addEventListener('pointercancel', (e) => drop(e, false))
    b.addEventListener('click', (e) => e.detail === 0 && void act(i))
  })

  // ------------------------------------------------ the city
  let inCity = false
  let s = C.step(0, 6)
  let vel = 0, goal: number | null = null, then: (() => void) | null = null, legs = 0, dir = 1, moving = 0, rest = 0
  let since = 0, took = 0, stay = 0
  let holes = 9
  let near = 0
  let seen = -1
  let tug = 0
  const read = [false, false, false, false]
  const look = [0, 0, 0, 0]
  const over = [0, 0, 0, 0]
  let eye = -1, eyeZ = 0, eyeAt = 0, latched = false, eyeOn = false
  const leafK = [0, 0, 0, 0]
  let lock = -1
  const hush4 = [0, 0, 0, 0], quiet = [0, 0, 0, 0]
  let gone = 0
  let mask = getNote<number>('2264.mask', -1)
  let bird: { s: number; dir: number; legs: number; in: number; go: number | null } | null = null
  let warned = false
  const pairs = [0, 1, 2, 3].flatMap((i) => (i === 3 ? [0] : [0, 1]).map((j) => ({ i, j, t: j ? -44 : C.PAIR_T, a: WEAR[i][j * 2], b: WEAR[i][j * 2 + 1], w: rnd(i * 3 + j) * TAU, off: 0 })))
  const strolls = [
    { s: C.step(1, -44), v: 5, l: WEAR[2][2] }, { s: C.step(2, 40), v: -6, l: WEAR[0][3] }, { s: C.step(0, 62), v: 4.4, l: WEAR[1][2] }, { s: C.step(3, 52), v: -4, l: WEAR[1][3] },
  ].map((q, i) => ({ ...q, k: i * 2 }))

  // a waltz with one voice on each side, in a mode that never comes to rest
  const TUNE = [293.7, 311.1, 370, 392, 370, 311.1, 293.7, 233.1, 261.6, 293.7, 0, 0, 440, 466.2, 440, 392, 370, 392, 440, 370, 311.1, 293.7, 0, 0]
  const BASS = [73.4, 73.4, 77.8, 73.4, 98, 98, 77.8, 73.4]
  let beat = 0, nextBeat = 0
  const play = () => {
    if (clock < nextBeat) return
    if (nextBeat < clock - 1) nextBeat = clock
    nextBeat += 0.56
    const v = [0, 1, 2, 3].map((i) => (1 - quiet[i]) * (0.32 + 0.68 * lim(1 - Math.abs(C.way(s, C.step(i, 0))) / (C.Q * 1.4))) * (inCity ? 1 : 0.3))
    const f = TUNE[beat % 24]
    const bar = Math.floor(beat / 3) % 8
    if (f && v[0] > 0.05) note({ f: f * 4, type: 'sine', dur: 0.5, vol: 0.017 * v[0] }), note({ f: f * 8, type: 'sine', dur: 0.2, vol: 0.004 * v[0] })
    if (beat % 3 && v[1] > 0.05) for (const m of [2, 2.52, 3]) note({ f: BASS[bar] * m * 2, type: 'triangle', dur: 0.17, vol: 0.012 * v[1] })
    if (beat % 3 === 0 && v[2] > 0.05) note({ f: (TUNE[(beat + 12) % 24] || 293.7) * 2, to: (TUNE[(beat + 13) % 24] || 311.1) * 2, type: 'sawtooth', dur: 1.3, vol: 0.0055 * v[2], attack: 0.35 })
    if (beat % 3 === 0 && v[3] > 0.05) note({ f: BASS[bar], type: 'triangle', dur: 0.9, vol: 0.05 * v[3], attack: 0.03 })
    beat++
  }

  const side = () => C.sideOf(s)
  const walkTo = (a: number, f: (() => void) | null = null) => ((goal = s + C.way(s, a)), (then = f), (vel = 0))
  const closeEyes = () => ((eyeOn = false), (latched = false))
  const lookAt = (i: number) => {
    if (st !== 'city') return
    eye = i
    eyeOn = true
    eyeAt = clock
    over[i] = 0
    goal = null
    vel = 0
    unsay()
  }
  const reads = (i: number) => {
    read[i] = true
    help.ok()
    sfx('papel', { vol: 0.3 })
    note({ f: 587.3, type: 'sine', dur: 1.2, vol: 0.03 }), note({ f: 740, type: 'sine', dur: 1.2, vol: 0.02, at: 0.12 })
    tell(put(T.reads[L], { s: CLOTH[i][L].join(' ').replace(/~+/, T.odd[L]) }))
  }
  const enter = async () => {
    if (st !== 'open') return
    to('mask')
    unsay()
    sfx('passo-concreto', { vol: 0.5 })
    later(420, () => sfx('passo-concreto', { vol: 0.5 }))
    if (mask < 0) setNote('2264.mask', (mask = Math.floor(Math.random() * GIVEN.length)))
    holes = 9
    if (calm) zoom = 1
    else await tween(1500, (k) => (zoom = ease(k)))
    // it is on before you see where it came from
    sfx('tecido', { vol: 0.6 })
    await tween(720, (k) => (holes = mix(9, 1, ease(k))))
    await tween(260, (k) => (holes = 1 - ease(k)))
    since = Date.now()
    arrive()
    holes = 0
    await tween(420, (k) => (holes = ease(k)))
    void say('bare')
    await wait(calm ? 1500 : 2100)
    await tween(1100, (k) => (holes = mix(1, 9, ease(k))))
    to('city')
    stage.focus({ preventScroll: true })
  }
  const arrive = () => {
    inCity = true
    zoom = ajar = 0
    done = 0
    root.dataset.st = 'city'
    cv.setAttribute('aria-label', T.city[L])
    drip?.stop(0.4)
    sea ??= loop('mar', 0.13, { rate: 0.5 })
    dirty = true
  }
  const leave = (i: number) => {
    if (st !== 'city') return
    closeEyes()
    walkTo(C.step(i, C.DOOR_T), async () => {
      if (i === lock) return void (sfx('trinco', { vol: 0.5 }), say('stuck'))
      if (st !== 'city') return
      run++
      anim.length = 0
      bird = null
      to('out')
      unsay()
      sfx('porta-madeira', { vol: 0.6 })
      await tween(600, (k) => (leafK[i] = Math.max(leafK[i], ease(k))))
      await tween(700, (k) => (gone = ease(k)))
      await tween(500, (k) => (holes = 1 - ease(k)))
      took = Math.max(1, Math.round((Date.now() - since) / 1000))
      record('scp-2264', (best('scp-2264') ?? 0) + 1)
      home()
    })
  }
  self.setAttribute('aria-label', T.self[L])

  // ------------------------------------------------ the Wandsman, who says when
  const warn = async () => {
    if (warned || st !== 'city') return
    warned = true
    const d = dir
    bird = { s: s + d * 92, dir: -d, legs: 0, in: 0, go: null }
    const come = clock
    while (Math.abs(C.way(bird.s, s)) > 30 && clock - come < 12) {
      bird.go = s + d * 28
      await wait(120)
    }
    bird.go = null
    bird.dir = Math.sign(C.way(bird.s, s)) || 1
    goal = null
    dir = -bird.dir
    await say('w1')
    await wait(350)
    await say('w2')
    await wait(250)
    const i = [0, 1, 2, 3].sort((a, b) => Math.abs(C.way(bird!.s, C.step(a, C.DOOR_T))) - Math.abs(C.way(bird!.s, C.step(b, C.DOOR_T))))[0]
    const at = C.step(i, C.DOOR_T)
    bird.go = bird.s + C.way(bird.s, at)
    while (bird.go !== null) await wait(100)
    lock = i
    sfx('porta-madeira', { vol: 0.5 })
    await tween(500, (k) => (leafK[i] = ease(k)))
    bird.dir = Math.sign(C.way(at, s)) || 1
    await say('w3')
    await tween(700, (k) => (bird!.in = ease(k)))
    bird = null
    await tween(420, (k) => (leafK[i] = 1 - ease(k)))
    sfx('trinco', { vol: 0.5 })
    fade()
  }
  /** One side after another stops dancing, and the music with it. */
  const fade = async () => {
    for (const n of [2, 3, 1, 0]) {
      const i = (lock + n) % 4
      hush4[i] = 1
      if (n === 2) cap(x('the waltz loses a voice', 'a valsa perde uma voz'))
      tell(put(x('On {s}, the dancing stops.', 'Param de dançar: {s}.')[L], { s: T.side[i][L] }))
      await wait(4200)
    }
    for (let i = 0; i < 4; i++) if (i !== lock) void tween(1800, (k) => (leafK[i] = Math.max(leafK[i], ease(k) * 0.5)))
    sfx('porta-madeira', { vol: 0.25 })
  }

  // ------------------------------------------------ the hand, in the city
  let grab: { id: number; x: number; y: number; from: number; b: HTMLElement | null; far: boolean; at: number; last: number; v: number } | null = null
  const press = (b: HTMLElement) => {
    const i = Number(b.dataset.i)
    if (b === self) return void ((tug = 1), sfx('tecido', { vol: 0.35 }), say('self'))
    if (b.classList.contains('al-door')) return leave(i)
    if (b.classList.contains('al-guest')) {
      seen = i
      help.ok()
      const t = C.step(i, C.PAIR_T)
      const d = C.way(s, t)
      if (Math.abs(d) > 34) walkTo(t - Math.sign(d) * 18)
      void say(`d${i}` as SayId)
    }
  }
  stage.addEventListener('pointerdown', (e) => {
    if (st !== 'city' || e.button || grab) return
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, from: s, b, far: false, at: performance.now(), last: e.clientX, v: 0 }
    if (b?.classList.contains('al-cloth')) lookAt(Number(b.dataset.i))
    else if (!b) (goal = null), (vel = 0)
  })
  const move = (e: PointerEvent) => {
    if (!grab || grab.id !== e.pointerId) return
    const dx = e.clientX - grab.x
    if (!grab.far && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - grab.y)) {
      grab.far = true
      closeEyes()
      goal = null
      then = null
      grab.x = e.clientX
      grab.from = s
      stage.classList.add('is-pull')
      try { stage.setPointerCapture(e.pointerId) } catch { /* the finger is already up */ }
    } else if (grab.far) {
      const n = grab.from - (e.clientX - grab.x) / u
      grab.v = mix(grab.v, -(e.clientX - grab.last) / u, 0.5)
      pullTo(n)
    }
    grab.last = e.clientX
  }
  const pullTo = (n: number) => {
    const d = n - s
    if (Math.abs(d) > 0.02) (dir = Math.sign(d)), (legs += Math.abs(d) * 0.27), (moving = 0.2)
    s = n
    help.ok()
  }
  const up = (e: PointerEvent, ok: boolean) => {
    if (!grab || grab.id !== e.pointerId) return
    const q = grab
    grab = null
    stage.classList.remove('is-pull')
    if (q.far) return void (vel = lim(q.v * 40, -70, 70))
    if (q.b?.classList.contains('al-cloth')) return void (ok && performance.now() - q.at < 420 ? (latched = true) : closeEyes())
    if (!ok) return
    // standing in a doorway you cover the door: the tap was meant for it
    if (q.b) return press((q.b === self && doors.find((_, i) => Math.abs(C.way(s, C.step(i, C.DOOR_T))) < 8)) || q.b)
    // a tap: go there
    const r = stage.getBoundingClientRect()
    const p = C.at(s)
    const [px, py] = [(e.clientX - r.left - W / 2) / u, (e.clientY - r.top - foot) / u]
    const [c, n] = [Math.cos(-p.a), Math.sin(-p.a)]
    walkTo(C.near(p.x + px * c - py * n, p.y + px * n + py * c, s))
  }
  stage.addEventListener('pointermove', move)
  stage.addEventListener('pointerup', (e) => up(e, true))
  stage.addEventListener('pointercancel', (e) => up(e, false))
  for (const b of [...cloths, ...doors, ...guests, self]) b.addEventListener('click', (e) => {
    if (e.detail !== 0 || st !== 'city') return
    if (b.classList.contains('al-cloth')) (lookAt(Number(b.dataset.i)), (latched = true))
    else press(b)
  })
  const keys = new Set<string>()
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    if (e.type === 'keyup') return void keys.delete(e.key)
    if (st !== 'city' || e.ctrlKey || e.altKey || e.metaKey || (e.target as HTMLElement).closest?.('dialog, .mn-p, input, .sp-top')) return
    if (stage.getBoundingClientRect().bottom < H * 0.3) return
    e.preventDefault()
    keys.add(e.key)
    goal = then = null
    closeEyes()
  }
  const letGo = () => keys.clear()
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKey)
  addEventListener('blur', letGo)

  // ------------------------------------------------ back: how long was that?
  const dial = $('.al-watch'), mins = $('.al-min'), sure = $<HTMLButtonElement>('.al-sure'), goneP = $('.al-gone'), again = $<HTMLButtonElement>('.al-again')
  const gh = $<SVGGElement>('.al-h1'), rh = $<SVGGElement>('.al-h2')
  let guess = 0, set = false, shed = 1
  const long = (sec: number) => {
    const m = Math.floor(sec / 60)
    return m > 59 ? (L === 'en' ? 'more than an hour' : 'mais de uma hora') : `${m ? `${m} min ` : ''}${sec % 60} s`
  }
  const point = (m: number) => {
    guess = lim(Math.round(m), 1, 60)
    gh.setAttribute('transform', `rotate(${guess * 6})`)
    mins.textContent = put(T.min[L], { n: guess })
    dial.setAttribute('aria-valuenow', String(guess))
    dial.setAttribute('aria-valuetext', mins.textContent)
    sure.hidden = false
  }
  const home = (fresh = true) => {
    inCity = false
    st = 'back'
    holes = 9
    drip ??= null
    sea?.stop(0.6)
    sea = null
    drip = loop('goteira', 0.22)
    end.insertBefore(sayEl, dial)
    to('back')
    dial.classList.remove('is-set')
    rh.style.display = 'none'
    goneP.hidden = again.hidden = true
    sure.hidden = true
    mins.hidden = false
    set = false
    if (fresh) {
      guess = 0
      gh.setAttribute('transform', 'rotate(0)')
      mins.textContent = x('Turn the hand', 'Gire o ponteiro')[L]
      shed = 0
      ajar = 1
      sfx('passo-concreto', { vol: 0.5 })
      void tween(1700, (k) => (shed = k))
      later(500, () => sfx('porta-pesada', { vol: 0.7 }))
      void tween(1600, (k) => (ajar = 1 - k))
      dial.focus({ preventScroll: true })
    } else shed = 1, ajar = 0
    void say('ask')
  }
  const answer = async (quick = false) => {
    set = true
    sure.hidden = true
    dial.classList.add('is-set')
    const real = took / 60
    rh.style.display = ''
    const turn = Math.min(60, real) * 6
    if (quick || calm) rh.setAttribute('transform', `rotate(${turn})`)
    else {
      for (let i = 0; i < 9; i++) note({ f: 2100, type: 'square', dur: 0.02, vol: 0.012, at: i * 0.16 })
      await tween(1500, (k) => rh.setAttribute('transform', `rotate(${turn * ease(k)})`))
    }
    mins.textContent = put(T.real[L], { t: long(took) })
    goneP.hidden = again.hidden = false
    focusEnd(mins)
    const off = guess - real
    void say(Math.abs(off) <= Math.max(0.75, real * 0.25) ? 'near' : off < 0 ? 'less' : 'more')
  }
  let turning = -1
  const aim = (e: PointerEvent) => {
    const q = dial.getBoundingClientRect()
    const a = Math.atan2(e.clientX - q.left - q.width / 2, -(e.clientY - q.top - q.height / 2))
    const m = ((a / TAU) * 60 + 60) % 60
    const v = Math.round(m) || 60
    if (v !== guess) (point(v), note({ f: 1900, type: 'square', dur: 0.016, vol: 0.008 }))
  }
  dial.addEventListener('pointerdown', (e) => {
    if (set || e.button) return
    turning = e.pointerId
    dial.setPointerCapture(e.pointerId)
    aim(e)
  })
  dial.addEventListener('pointermove', (e) => turning === e.pointerId && aim(e))
  dial.addEventListener('pointerup', () => (turning = -1))
  dial.addEventListener('pointercancel', () => (turning = -1))
  dial.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key]
    if (set) return
    if (d) (e.preventDefault(), point(guess + d))
    if (e.key === 'Enter' && guess) (e.preventDefault(), void answer())
  })
  sure.addEventListener('click', () => !set && void answer())
  again.addEventListener('click', () => {
    run++
    anim.length = 0
    unsay()
    stage.append(sayEl)
    reset()
    to('door')
    layItems()
    marks()
    items[0].focus({ preventScroll: true })
    void say('again')
  })
  const reset = () => {
    done = 0
    rise = mud = heat = ajar = zoom = gone = 0
    holes = 9
    shed = 1
    working = false
    pour = null
    s = C.step(0, 6)
    vel = 0
    goal = then = null
    read.fill(false), look.fill(0), over.fill(0), leafK.fill(0), hush4.fill(0), quiet.fill(0)
    lock = -1
    out = 0
    warned = false
    bird = null
    stay = 0
    sea?.stop(0.4)
    sea = null
  }
  go.addEventListener('click', () => void enter())

  // ------------------------------------------------ drawing: the tower
  const inTower = () => {
    if (!tower) {
      tower = document.createElement('canvas')
      tower.width = cv.width
      tower.height = cv.height
      const q = tower.getContext('2d', { alpha: false })!
      q.scale(dpr, dpr)
      D.room(q, P)
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    const z = 1 + zoom * 5
    const [ox, oy] = [P.cx, mix(P.top, P.foot, 0.46)]
    g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (ox - ox * z), dpr * (oy - oy * z))
    g.drawImage(tower, 0, 0, W, H)
    D.door(g, P, done, rise, ajar, clock)
    if (zoom > 0.6) return
    D.table(g, P, ajar)
    if (st === 'back') return
    const on = (i: number) => D.item(g, i, thing[i].x, thing[i].y, thing[i].z, thing[i].on, calm ? 0 : clock, i < done && !thing[i].on)
    // the fire goes behind the feet of the ring
    if (thing[0].on) on(0)
    D.vessel(g, P, done ? COL[done - 1] : '#9db9c4', COL[Math.min(3, done)], rise, mud, heat, calm ? 0 : clock, !!hold?.far && overVessel(thing[hold.i].x, thing[hold.i].y))
    if (pour) {
      const i = thing[1].on > 0.9 ? 1 : 3
      const { x: tx, y: ty, z } = thing[i]
      const sx = tx - z * (i === 1 ? 0.42 : 0.31), sy = ty + z * (i === 1 ? -0.02 : 0.1)
      g.strokeStyle = pour
      g.lineWidth = P.vr * 0.11
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(sx, sy)
      g.quadraticCurveTo(P.vx + P.vr * 0.1, sy + 2, P.vx, P.vy - P.vr * 0.4)
      g.stroke()
    }
    for (let i = thing[0].on ? 1 : 0; i < 4; i++) if (hold?.i !== i) on(i)
    if (hold) on(hold.i)
  }

  // ------------------------------------------------ drawing: the city
  /** Writing: a row of spirals that settles into letters. ~ never does. */
  const script = (t: string, cx: number, y: number, size: number, k: number) => {
    g.font = `700 ${size}px ${SERIF}`
    g.textAlign = 'left'
    g.textBaseline = 'middle'
    const w = [...t].map((c) => (c === '~' ? size * 0.62 : c === ' ' ? size * 0.3 : g.measureText(c).width + size * 0.015))
    let px = cx - w.reduce((a, b) => a + b, 0) / 2
    const n = t.length
    ;[...t].forEach((c, i) => {
      const q = c === '~' ? 0 : ease(k * 1.7 - (i / n) * 0.7)
      const r = size * 0.3
      if (c !== ' ' && q < 1) {
        C.spiral(g, px + w[i] / 2, y, r, 1.9 + rnd(i + n) * 0.8, rnd(i * 3 + n) * TAU + (calm ? 0 : clock * 0.35 * (i % 2 ? 1 : -1)), 1 - q, i % 2 ? 1 : -1)
        g.strokeStyle = INK
        g.lineWidth = size * 0.085
        g.stroke()
      }
      if (q > 0 && c !== ' ') {
        g.save()
        g.beginPath()
        g.rect(px - size * 0.3, y - size * 0.7, w[i] + size * 0.6, size * 1.4 * q)
        g.clip()
        g.fillStyle = INK
        g.fillText(c, px, y)
        g.restore()
      }
      px += w[i]
    })
  }
  /** The longest line of each cloth decides the size of its letters. */
  const fit = CLOTH.map((t) => {
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.font = `700 100px ${SERIF}`
    const w = Math.max(...t[L].map((q) => [...q].reduce((a, c) => a + (c === '~' ? 62 : c === ' ' ? 30 : g.measureText(c).width + 1.5), 0)))
    g.restore()
    return Math.min(5.9, 3650 / w)
  })
  const cloth = (i: number) => {
    const [a, b] = [C.CLOTH_T - 21, C.CLOTH_T + 21]
    const sag = calm ? 1.6 : 1.6 + Math.sin(clock * 0.9 + i) * 0.35
    g.beginPath()
    g.moveTo(a, C.R - 56.5)
    g.quadraticCurveTo(C.CLOTH_T, C.R - 56.5 + sag, b, C.R - 56.5)
    g.lineTo(b - 0.6, C.R - 33)
    for (let j = 0; j < 7; j++) (g.lineTo(b - 0.6 - (j + 0.5) * 5.83, C.R - 30.4), g.lineTo(b - 0.6 - (j + 1) * 5.83, C.R - 33))
    g.closePath()
    g.fillStyle = BONE
    g.fill()
    g.strokeStyle = INK
    g.lineWidth = 0.9
    g.stroke()
    g.fillStyle = i === 3 ? INK : i === 0 ? RED : C.TINT[i]
    g.fillRect(a + 0.6, C.R - 35.4, 40.6, 1.7)
    const k = lim(look[i]) * (1 - over[i])
    const size = fit[i]
    CLOTH[i][L].forEach((t, j) => script(t, C.CLOTH_T, C.R - 49.2 + j * 7.2, size, k))
  }
  const person = (l: Look, p: Parameters<typeof guest>[2], sp: C.Spot, k = 1) => {
    g.save()
    g.translate(sp.x, sp.y)
    g.rotate(-sp.a)
    if (k !== 1) g.scale(k, k)
    guest(g, l, p)
    g.restore()
  }
  const inTown = () => {
    if (!block || !mid) {
      const px = Math.min(u * dpr * (P.tall ? 1 : 1.15), 2100 / (ext * 2))
      block = C.carve(px, ext)
      mid = C.middle(Math.min(px * 1.3, 8))
    }
    const p = C.at(s)
    const z = ease(eyeZ)
    // looking closely: the cloth comes to the middle of the view
    const big = 1 + z * (P.tall ? 0.95 : 0.85)
    const sway = !calm && eye >= 0 && over[eye] > 0 ? Math.sin(clock * 1.6) * 0.035 * over[eye] : 0
    const k = u * dpr * big * (1 + (holes < 9 ? (1 - lim((holes - 1) / 8)) * 0.25 : 0))
    let [fx, fy, ox, oy] = [p.x, p.y, W / 2, foot]
    if (z > 0 && eye >= 0) {
      const c = C.at(C.step(eye, C.CLOTH_T), 44)
      fx = mix(p.x, c.x, z)
      fy = mix(p.y, c.y, z)
      oy = mix(foot, H * (P.tall ? 0.4 : 0.44), z)
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = BONE
    g.fillRect(0, 0, cv.width, cv.height)
    const world = () => {
      g.setTransform(k, 0, 0, k, ox * dpr, oy * dpr)
      g.rotate(p.a + sway)
      g.translate(-fx, -fy)
    }
    world()
    g.save()
    C.well(g)
    g.clip()
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    C.sky(g, W, H, oy + ((p.x - fx) * Math.sin(p.a) + (p.y - fy) * Math.cos(p.a) - 11.5) * u * big, u, calm ? 0 : clock)
    g.restore()
    world()
    g.drawImage(mid, -C.MID, -C.MID, C.MID * 2, C.MID * 2)
    const turned = (i: number, f: () => void) => {
      g.save()
      g.rotate((-i * Math.PI) / 2)
      f()
      g.restore()
    }
    for (let i = 0; i < 4; i++) turned(i, () => {
      const l = LORDS[i]
      if (l) {
        // each of them follows you with the head, from far away
        g.save()
        g.translate(0, C.PAL)
        g.scale(0.6, 0.6)
        guest(g, l, { look: lim(C.way(C.step(i, 0), s) / 60, -1, 1) * 0.8, hands: [[1.6, 9], [-1.6, 9]] })
        g.restore()
      }
      for (const under of [false, true]) {
        const v = (calm ? 3.4 : stairs * 0.55) + i * 2.1 + (under ? 3.7 : 0)
        const m = v % (C.N * 2)
        const down = m < C.N
        const q = Math.min(C.N - 0.02, down ? m : C.N * 2 - m)
        const o = C.onFlight(q, under)
        const w = [WEAR[2][0], WEAR[0][1], WEAR[1][0], WEAR[0][2], WEAR[1][1], WEAR[2][3], WEAR[0][0], WEAR[1][3]][i * 2 + (under ? 1 : 0)]
        g.save()
        g.translate(o.x, o.y)
        if (under) g.rotate(-Math.PI / 2)
        g.scale(0.5, 0.5)
        guest(g, w, { yaw: (down ? 0.8 : -0.8) * (under ? -1 : 1), step: v * TAU, stride: 0.8 })
        g.restore()
      }
    })
    g.drawImage(block, -ext, -ext, ext * 2, ext * 2)
    for (let i = 0; i < 4; i++) turned(i, () => (C.leaf(g, i, leafK[i], i === lock), cloth(i)))
    if (sayEl.hidden) carved()
    // the ball, on every side at once
    const south = C.step(3, 0)
    for (const q of pairs) {
      const a = q.w
      const h = hush4[q.i]
      const c = C.step(q.i, q.t + q.off + (h ? 0 : Math.sin(a * 0.31) * 4))
      const r = 5.6
      for (const n of Math.sin(a) > 0 ? [1, 0] : [0, 1]) {
        const e = a + n * Math.PI
        const ds = Math.cos(e) * r
        const here = c + ds
        const close = Math.abs(C.way(here, s)) < 24
        const yaw = -Math.cos(e)
        const see = h > 0.5 ? Math.sign(C.way(here, south)) * 0.9 : close || seen === q.i ? lim(C.way(here, s) / 8, -1, 1) : yaw
        person(n ? q.b : q.a, { yaw: yaw * 0.9, look: mix(yaw, see, 0.85), step: a * 3, stride: h > 0.5 ? 0 : 0.6, sway: h > 0.5 ? 0 : Math.sin(a * 2 + n) * 0.8, hands: [[(yaw > 0 ? 6.4 : 5) + yaw, yaw > 0 ? 2.4 : 6.5], [-(yaw < 0 ? 6.4 : 5) + yaw, yaw < 0 ? 2.4 : 6.5], [6, -3], [-6, -2]] }, C.at(here, -1.5 - Math.sin(e) * 0.9))
      }
    }
    for (const q of strolls) {
      const h = hush4[C.sideOf(q.s)]
      person(q.l, { yaw: Math.sign(q.v) * 0.85, look: h ? Math.sign(C.way(q.s, south)) : Math.abs(C.way(q.s, s)) < 24 ? lim(C.way(q.s, s) / 8, -1, 1) : Math.sign(q.v), step: q.k, stride: h ? 0 : 0.7 }, C.at(q.s, -3))
    }
    if (bird) {
      g.save()
      const o = C.at(bird.s, -4.5 + bird.in * 4)
      const w = bird.go !== null
      if (bird.in < 1) person(WAND, { yaw: bird.dir * 0.6, look: bird.dir, step: bird.legs, stride: w ? 0.7 : 0, sway: w ? Math.sin(bird.legs) * 0.6 : 0, hands: [[7.4, 5], [-7.4, 5]] }, o, (1 - bird.in * 0.25) * 1.24)
      g.restore()
    }
    if (gone < 1) {
      const w = moving > 0
      const t = Math.sin(Math.PI * lim(tug))
      const yaw = w ? dir * 0.8 : rest > 1.6 ? 0 : dir * 0.5
      person(me(Math.max(0, mask)), { yaw, look: t ? Math.sin(clock * 9) * 0.25 * t : yaw, step: legs, stride: w ? 1 : 0, sway: w ? Math.sin(legs) * 0.5 : 0, hands: t > 0.05 ? [[mix(4.8, 3.4, t), mix(8, -3.6, t)], [mix(-4.8, -3.4, t), mix(8, -3.6, t)]] : undefined }, C.at(s, -6 + gone * 5.5), (1 - gone * 0.2) * 1.16)
    }
  }
  /** Cut into the block, below the floor: the first words settle by themselves, and show how it is done. */
  const carved = () => {
    const put1 = (at: number, t: Text, k: number) => {
      const p = C.at(at, -29)
      if (Math.abs(C.way(at, s)) > 130) return
      g.save()
      g.translate(p.x, p.y)
      g.rotate(-p.a)
      const size = Math.max(P.tall ? 5.6 : 6, 15.5 / u)
      const words = t[L].split(' ')
      const half = Math.ceil(words.length / 2)
      if (P.tall && t[L].length > 24) (script(words.slice(0, half).join(' '), 0, -3.6, size, k), script(words.slice(half).join(' '), 0, 3.8, size, k))
      else script(t[L], 0, 0, size, k)
      g.restore()
    }
    // once the Wandsman has gone, every wall says what is left to do
    if (out) return void [0, 1, 2, 3].forEach((i) => put1(C.step(i, 0), LEAVE, out))
    put1(C.step(0, 0), stay > 14 || walked > 30 ? LOOK : FLOOR, stay > 14 || walked > 30 ? lim(hint) : lim((stay - 1) / 1.6))
    put1(C.step(1, 0), ROUND, lim(C.sideOf(s) === 1 ? 1 : 0.0) * lim(near))
    // whoever has walked past the first wall finds it on the other two as well, until a cloth has been read
    if (hint && !read.some(Boolean)) for (const i of [2, 3]) put1(C.step(i, 0), LOOK, lim(hint))
  }
  let walked = 0, hint = 0, stairs = 0, out = 0

  /** What the eyes of the mask let through. */
  const lids = (k: number) => {
    if (k >= 8.9) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const m = Math.min(W, H * 1.25)
    const [rx, ry] = [m * 0.22 * Math.max(1, k * 0.9), m * 0.15 * k]
    const gap = m * 0.25 * (1 + Math.max(0, k - 1) * 0.55)
    g.fillStyle = INK
    g.beginPath()
    g.rect(0, 0, W, H)
    if (k > 0.01) for (const q of [-1, 1]) {
      const [cx, cy] = [W / 2 + q * gap, H * 0.46]
      g.moveTo(cx - rx, cy)
      g.quadraticCurveTo(cx - rx * 0.4, cy - ry * 1.5 - (q < 0 ? 0 : ry * 0.1), cx + rx, cy - ry * 0.12)
      g.quadraticCurveTo(cx + rx * 0.3, cy + ry * 1.45, cx - rx, cy)
    }
    g.fill('evenodd')
  }
  /** The costume does not come through: it goes to pieces at the doorstep. */
  const petals = () => {
    if (shed >= 1) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const m = Math.min(W, H) * 0.42
    const k = ease(shed * 1.25)
    if (shed < 0.8) for (const q of [-1, 1]) {
      // the mask itself, in two halves, seen from behind it no longer
      g.save()
      g.translate(W / 2 + q * k * m * 0.7, H * 0.42 + k * k * H * 0.5)
      g.rotate(q * k * 0.9)
      const z = (m / 7) * (1 - k * 0.5)
      g.beginPath()
      g.rect(q < 0 ? -m * 2 : 0, -m * 2, m * 2, m * 4)
      g.clip()
      g.scale(z, z)
      face(g, GIVEN[Math.max(0, mask) % 4], 0)
      g.restore()
    }
    for (let i = 0; i < 46; i++) {
      const a = rnd(i)
      const t = lim(shed * 1.5 - a * 0.5)
      if (t <= 0 || t >= 1) continue
      const z = (1 - t) * m * (0.05 + rnd(i + 70) * 0.07)
      g.save()
      g.translate(W / 2 + (rnd(i + 30) - 0.5) * m * (2 + t), H * (0.22 + rnd(i + 50) * 0.3) + t * t * H * 0.42)
      g.rotate(rnd(i + 90) * 6 + t * 3)
      g.fillStyle = COL[i % 4]
      g.strokeStyle = INK
      g.lineWidth = 1.5
      g.beginPath()
      g.moveTo(0, -z)
      g.lineTo(z * 0.8, 0)
      g.lineTo(0, z)
      g.lineTo(-z * 0.8, 0)
      g.closePath()
      g.fill()
      g.stroke()
      g.restore()
    }
  }

  // ------------------------------------------------ what a finger can touch, where it is now
  const spots = () => {
    const p = C.at(s)
    const [c, n] = [Math.cos(p.a), Math.sin(p.a)]
    const set1 = (b: HTMLElement, i: number, t: number, lift: number, w: number, h: number) => {
      const o = C.at(C.step(i, t), lift)
      const [dx, dy] = [o.x - p.x, o.y - p.y]
      const px = W / 2 + (dx * c - dy * n) * u
      const py = foot + (dx * n + dy * c) * u
      const [bw, bh] = [Math.max(46, w * u), Math.max(46, h * u)]
      const near1 = Math.cos(p.a - o.a) > 0.8 && px > 10 && px < W - 10
      b.style.visibility = (near1 && !eyeOn) || b === document.activeElement || (eyeOn && b === cloths[eye]) ? '' : 'hidden'
      b.style.width = `${bw}px`
      b.style.height = `${bh}px`
      b.style.transform = `translate(${(px - bw / 2).toFixed(1)}px, ${(py - bh / 2).toFixed(1)}px)`
    }
    for (let i = 0; i < 4; i++) {
      set1(cloths[i], i, C.CLOTH_T, 44, 42, 28)
      set1(doors[i], i, C.DOOR_T, 17, 20, 35)
      set1(guests[i], i, C.PAIR_T + pairs.find((q) => q.i === i && !q.j)!.off, 13, 22, 28)
    }
    const [bw, bh] = [Math.max(46, 12 * u), 32 * u]
    stage.classList.toggle('is-looking', eyeZ > 0)
    self.style.width = `${bw}px`
    self.style.height = `${bh}px`
    self.style.transform = `translate(${W / 2 - bw / 2}px, ${foot + 6 * u - bh}px)`
  }

  // ------------------------------------------------ each frame
  let raf = 0, prev = 0, skip = false, cost = 6, wasSide = 0, hurry = false
  let shown = true
  const live = (dt: number) => {
    for (const a of [...anim]) {
      a.t += dt * 1000
      const k = Math.min(1, a.t / a.ms)
      if (a.r === run) a.f(k)
      dirty = true
      if (k < 1 && a.r === run) continue
      anim.splice(anim.indexOf(a), 1)
      if (a.r === run) a.ok()
    }
    if (!inCity) return
    stay += st === 'city' ? dt : 0
    const was = s
    if (st === 'city' && !grab?.far) {
      const key = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)
      if (key) vel = mix(vel, key * 46, 1 - Math.exp(-dt * 9))
      else if (goal !== null) {
        const d = goal - s
        vel = mix(vel, Math.sign(d) * Math.min(52, Math.abs(d) * 5 + 5), 1 - Math.exp(-dt * 10))
        if (Math.abs(d) < 0.8) {
          vel = 0
          goal = null
          const f = then
          then = null
          f?.()
        }
      } else vel *= Math.exp(-dt * 5)
      if (Math.abs(vel) < 0.6) vel = 0
      if (vel) pullTo(s + vel * dt)
    }
    // the ring closes on itself; the arithmetic stays small
    if (Math.abs(s) > C.LOOP * 3 && goal === null && !grab) s = C.wrap(s)
    walked += Math.abs(s - was)
    moving = Math.max(0, moving - dt)
    rest = moving > 0 ? 0 : rest + dt
    if (moving > 0) {
      const f = Math.floor(legs / Math.PI)
      if (f !== lastFoot) (lastFoot = f), hush({ f: 900, to: 500, q: 1.4, dur: 0.05, vol: 0.03 })
    }
    if (tug > 0) tug = Math.max(0, tug - dt * 0.9)
    // the eyes
    eyeZ = lim(eyeZ + (eyeOn ? dt : -dt) * (calm ? 9 : 2.1))
    if (eye >= 0) {
      if (eyeOn && eyeZ > 0.5) {
        look[eye] = Math.min(1, look[eye] + dt / 2.3)
        if (look[eye] < 1 && !calm && Math.random() < dt * 9) hush({ f: 2600 + Math.random() * 900, q: 7, dur: 0.05, vol: 0.02 })
        if (look[eye] >= 1 && !read[eye]) (reads(eye), (eyeAt = clock))
        if (read[eye] && clock - eyeAt > 3.6) {
          if (latched) closeEyes()
          // too long, and the letters start to go back
          else over[eye] = Math.min(0.75, over[eye] + dt * 0.22)
        }
      } else if (!read[eye]) look[eye] = Math.max(0, look[eye] - dt * 0.5)
      if (!eyeOn) over[eye] = Math.max(0, over[eye] - dt * 1.4)
      if (!eyeOn && !eyeZ && !over[eye]) eye = -1
    }
    if (walked > 30 || stay > 14) hint = Math.min(1, hint + dt / 1.6)
    if (lock >= 0 && !bird) out = Math.min(1, out + dt / 1.6)
    const now = side()
    near = now === 1 ? Math.min(1, near + dt / 1.6) : near
    if (now !== wasSide) (wasSide = now), tell(put(T.now[L], { s: T.side[now][L] }))
    for (let i = 0; i < 4; i++) quiet[i] = lim(quiet[i] + (hush4[i] ? dt : -dt) * 0.8)
    if (!calm) {
      for (const q of pairs) if (!hush4[q.i]) q.w += dt * 1.87
      for (const q of strolls) if (!hush4[C.sideOf(q.s)]) (q.s += q.v * dt), (q.k += Math.abs(q.v) * dt * 0.42)
      if (!hush4.every(Boolean)) stairs += dt
    }
    // people make room, for you and more so for him
    for (const q of pairs) {
      let to = 0
      for (const [o, room] of [[s, moving > 0 ? 0 : 17], [bird ? bird.s : 1e9, bird ? 30 : 0]] as const) {
        if (!room) continue
        const d = C.way(o, C.step(q.i, q.t))
        if (Math.abs(d) < room) to += Math.sign(d || 1) * (room - Math.abs(d))
      }
      q.off = mix(q.off, lim(to, -30, 30), 1 - Math.exp(-dt * 1.6))
      if (Math.abs(to - q.off) > 0.4) dirty = true
    }
    if (bird?.go != null) {
      const d = bird.go - bird.s
      const m = Math.sign(d) * Math.min(Math.abs(d), 27 * dt)
      bird.s += m
      bird.legs += Math.abs(m) * 0.36
      if (Math.abs(d) > 0.5) bird.dir = Math.sign(d)
      else bird.go = null
      dirty = true
    }
    const n = read.filter(Boolean).length
    if (st === 'city' && !warned && !eyeOn && !speaking && !grab && goal === null && (n >= 3 || (n && stay > 100) || stay > 160 || hurry)) void warn()
    play()
    if (!calm || moving > 0 || eyeOn || eyeZ || tug || anim.length || speaking || stay < 6 || (hint > 0 && hint < 1) || (out > 0 && out < 1) || (near > 0 && near < 1)) dirty = true
  }
  let lastFoot = 0
  let flick = 0
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (t - prev) / 1000 || 0)
    prev = t
    if (!shown || document.hidden) return
    clock += dt
    live(dt)
    if (inCity) dirty ||= !calm
    // on this side only the flames move, a few times a second
    else if (!calm && st === 'door' && clock - flick > 0.09) (flick = clock), (dirty = true)
    else if (st === 'open' && !calm && clock - flick > 0.2) (flick = clock), (dirty = true)
    else if (hold) dirty = true
    if (!dirty) return
    // a slow phone draws every other frame
    if (cost > 15 && !(skip = !skip)) return
    const a = performance.now()
    dirty = false
    if (inCity) inTown()
    else inTower()
    lids(holes)
    petals()
    if (st === 'city') spots()
    cost = mix(cost, performance.now() - a, 0.08)
  }

  // ------------------------------------------------ begin, or go on from where it was
  const help = stuck(
    () => {
      if (st === 'door') items[done]?.classList.add('is-next')
      else if (st === 'city') hint = Math.max(hint, 0.01), (walked = Math.max(walked, 31))
    },
    { after: 16, times: 9, when: () => !working && (st === 'door' || st === 'city') },
  )
  let drip: Layer | null = null
  let sea: Layer | null = null
  void ctx.entered.then(() => void (inCity || (drip ??= loop('goteira', 0.22))))
  measure()
  marks()
  const back = performance.now() - keep.at < 3000
  if (back && keep.st !== 'door') {
    if (keep.st === 'back') {
      took = keep.took
      home(false)
      if (keep.guess) point(keep.guess)
      if (keep.set) void answer(true)
    } else if (keep.st === 'open') {
      done = 4
      ajar = 1
      to('open')
    } else {
      s = keep.s
      since = keep.since
      keep.read.forEach((r, i) => ((read[i] = r), (look[i] = r ? 1 : 0)))
      lock = keep.lock
      warned = lock >= 0
      if (keep.still) hush4.fill(1), quiet.fill(1), leafK.forEach((_, i) => (leafK[i] = i === lock ? 0 : 0.5))
      stay = 7
      arrive()
      to('city')
      if (lock >= 0 && !keep.still) void fade()
    }
  } else {
    if (back) done = keep.done
    to('door')
    marks()
    if (!back && best('scp-2264')) void ctx.entered.then(() => later(700, () => st === 'door' && !done && void say('again')))
  }
  hurry = new URLSearchParams(location.search).get('warn') === '1'
  const ro = new ResizeObserver(measure)
  ro.observe(stage)
  const io = new IntersectionObserver((e) => ((shown = e[0].isIntersecting), (dirty = true)))
  io.observe(stage)
  // a page asleep in another tab wakes up on the beat
  raf = requestAnimationFrame(frame)
  ctx.onEnd(() => {
    keep = { at: performance.now(), st: st === 'out' || (st === 'mask' && inCity) ? 'city' : st === 'mask' ? 'open' : st, done: done === 4 ? 3 : done, s, read: [...read], lock: hush4.some(Boolean) || lock >= 0 ? lock : -1, still: hush4.some(Boolean), since: since || Date.now(), took, guess, set }
    run++
    talk++
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    help.stop()
    drip?.stop()
    sea?.stop()
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', onKey)
    removeEventListener('blur', letGo)
  })
}

const watch = () => `<svg viewBox="-120 -120 240 240" aria-hidden="true">
  <rect x="-14" y="-124" width="28" height="18" rx="4" fill="#c9d6dc" stroke="#1d2b35" stroke-width="4"/>
  <circle r="108" fill="#c9d6dc" stroke="#1d2b35" stroke-width="5"/><circle r="93" fill="#1f5f9c"/>
  ${Array.from({ length: 60 }, (_, i) => `<path d="M0 -${i % 5 ? 84 : 78}V-90" stroke="#fff" stroke-width="${i % 5 ? 1.6 : 4}" transform="rotate(${i * 6})"/>`).join('')}
  ${Array.from({ length: 12 }, (_, i) => `<text x="${(Math.sin(((i + 1) * Math.PI) / 6) * 64).toFixed(1)}" y="${(-Math.cos(((i + 1) * Math.PI) / 6) * 64 + 6).toFixed(1)}" text-anchor="middle" font-family="Sofia Sans" font-weight="700" font-size="17" fill="#fff">${(i + 1) * 5}</text>`).join('')}
  <g class="al-h1"><path d="M-6 16L-4 -58L0 -72L4 -58L6 16z" fill="#fff" stroke="#1d2b35" stroke-width="2"/></g>
  <g class="al-h2"><path d="M-3 20L-1.8 -80H1.8L3 20z" fill="#ffd34d" stroke="#1d2b35" stroke-width="1.4"/><path d="M-6.5 -76L0 -92L6.5 -76z" fill="#ffd34d" stroke="#1d2b35" stroke-width="1.4"/></g>
  <circle r="8" fill="#1d2b35"/></svg>`

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '2264',
    body: (L) => `<section class="al" tabindex="-1" aria-labelledby="al-h">
      <canvas class="al-cv" role="img" aria-label="${T.tower[L]}"></canvas>
      <div class="al-head"><p>SCP-2264</p><h1 id="al-h">${T.h[L]}</h1></div>
      <div class="al-book"><h2>${T.book[L]}</h2><ol>${STEP.map((q, i) => `<li style="--c:${['#15100d', '#fffaf0', SUN, RED][i]}"><b>${q.name[L]}</b> ${i === 3 ? '<s aria-hidden="true"></s> <i>' : ''}${q.do[L]}${i === 3 ? '</i>' : ''}</li>`).join('')}</ol></div>
      ${ITEM.map((t, i) => `<button type="button" class="al-b al-item" data-i="${i}"><span>${t[L]}</span></button>`).join('')}
      <button type="button" class="al-go" hidden>${T.go[L]}</button>
      ${[0, 1, 2, 3].map((i) => `<button type="button" class="al-b al-cloth" data-i="${i}" aria-label="${T.cloth[L]} (${T.side[i][L]})" hidden></button><button type="button" class="al-b al-guest" data-i="${i}" aria-label="${T.talk[L]} (${T.side[i][L]})" hidden></button><button type="button" class="al-b al-door" data-i="${i}" aria-label="${T.door[L]} (${T.side[i][L]})" hidden></button>`).join('')}
      <button type="button" class="al-b al-self" hidden></button>
      <p class="al-say" role="status" hidden></p>
      <p class="al-sr sr-only" role="status"></p>
      <div class="al-end" hidden>
        <div class="al-watch" role="slider" tabindex="0" aria-label="${T.watch[L]}" aria-valuemin="1" aria-valuemax="60" aria-valuenow="1">${watch()}</div>
        <p class="al-min"></p>
        <button type="button" class="al-sure" hidden>${T.sure[L]}</button>
        <p class="al-gone" hidden>${T.gone[L]}</p>
        <button type="button" class="al-again" hidden>${T.anew[L]}</button>
      </div>
    </section>`,
    mount,
    file: {
      about: [
        x('An iron door in a hidden chamber beneath Martin Tower, in the Tower of London. An alchemist’s apparatus is fixed to it. No key opens it: it takes a work in four stages, black, white, yellow and red, and the file hides what the Foundation had to use to repeat it. The notes found there point to Henry Percy, an earl who studied alchemy during his long years as a prisoner in the Tower.', 'Uma porta de ferro numa câmara escondida debaixo da Torre Martin, na Torre de Londres. Presa a ela há uma aparelhagem de alquimista. Nenhuma chave abre: é preciso fazer uma obra em quatro etapas, preto, branco, amarelo e vermelho, e a ficha esconde o que a Fundação teve de usar para repetir. As anotações achadas lá apontam para Henry Percy, um conde que estudou alquimia nos muitos anos em que ficou preso na Torre.'),
        x('Behind it is a city called Alagadda. The sky is yellow, with black stars nobody recognises, and the sea around it is black and thick. Those two colours, white and red are the only ones there. The buildings look carved out of a single piece, and each person has a gravity of their own: the same stairway is climbed on both faces.', 'Atrás dela fica uma cidade chamada Alagadda. O céu é amarelo, com estrelas negras que ninguém reconhece, e o mar em volta é preto e grosso. Essas duas cores, o branco e o vermelho são as únicas de lá. Os prédios parecem talhados numa peça só, e cada pessoa tem a própria gravidade: sobem a mesma escada pelos dois lados.'),
        x('Whoever goes in loses what they were carrying and finds themselves in costume, as if for a Venetian ball. The clothes can be taken off. The mask cannot, until they leave. Nothing from the city gets through the door: it vanishes, and turns up where it was taken from.', 'Quem entra perde o que levava e aparece fantasiado, como num baile de Veneza. A roupa dá para tirar. A máscara não, até ir embora. Nada da cidade passa pela porta: some e reaparece no lugar de onde saiu.'),
        x('Everybody there is heard in the visitor’s own language. The writing is made of spirals, which blur and settle into words for whoever keeps looking, and give a headache to whoever looks too long. Some words never settle.', 'Lá, todo mundo é ouvido na língua de quem visita. A escrita é feita de espirais, que se embaralham e viram palavras para quem continua olhando, e dão dor de cabeça em quem olha demais. Algumas palavras nunca se arrumam.'),
        x('A scholar with a beak, the Wandsman of Kul-Manas, is the Foundation’s best source. That is where they heard of a king, of an ambassador nobody should meet, and of four masked lords, one of whom was cast out and is expected back.', 'Um estudioso de bico, o Wandsman de Kul-Manas, é a melhor fonte da Fundação. Contou de um rei, de um embaixador que ninguém deveria encontrar e de quatro lordes mascarados, um deles expulso e esperado de volta.'),
        x('Among the papers was a letter, never sent, begging a poet to burn a play. A researcher thinks the play is SCP-701.', 'Entre os papéis havia uma carta que não chegou a ser enviada, implorando que um poeta queimasse uma peça. Uma pessoa da equipe acha que a peça é o SCP-701.'),
      ],
      contain: [
        x('The tower is open to tourists, so the work is to keep them from finding the way in. The original entrance was walled up, and a hidden passage is the only one left. The British government helps to keep the secret.', 'A torre é aberta a turistas, então o trabalho é não deixar que achem a entrada. A original foi murada, e só sobrou uma passagem escondida. O governo britânico ajuda a guardar o segredo.'),
        x('The staff is replaced every month, because the city is addictive. Eight people did not come back from the first visits. Those who are used to knowing that they are dreaming cope better in there.', 'A equipe é trocada todo mês, porque a cidade vicia. Oito pessoas não voltaram das primeiras visitas. Quem costuma perceber que está sonhando se sai melhor lá dentro.'),
        x('After an expedition went looking for the king and the ambassador, every visit was suspended.', 'Depois que uma expedição foi procurar o rei e o embaixador, todas as visitas foram suspensas.'),
      ],
    },
    ours: x('Nilce, the vessel as you see it, the words on the cloths, the guests’ lines, the Wandsman’s exact words, the four sides with a lord to each and the question about the watch are SCPVerse creations. The diary in the file asks for something much worse in its first and last stages, and the city has scenes of sex and violence: all of that was left out here, and the ambassador and the king are not shown.', 'Nilce, o vaso como aparece aqui, o que está escrito nos panos, as falas do baile, as palavras exatas do Wandsman, os quatro lados com um lorde em cada e a pergunta do relógio são criação do SCPVerse. Na ficha, o diário pede coisa bem pior na primeira e na última etapa, e a cidade tem cenas de sexo e de violência: tudo isso ficou de fora, e o embaixador e o rei não aparecem.'),
    warn: x('The original article describes sex, torture, mutilation and a wish to die.', 'O artigo original descreve sexo, tortura, mutilação e desejo de morrer.'),
  })
}
