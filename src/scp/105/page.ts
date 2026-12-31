// SCP-105: Iris. You hold the camera, because she may not. You choose where to stand in the room next door, take a
// photo and give it to her: in her hand it is the room as it is now, and she reaches what you would have reached
// from that spot. Then an envelope comes from another department, and she says no.
// Everything about reach is in reach.ts, the room in stage.ts, the drawings in iris.ts.
import './style.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { fovOf, look, type Mark } from '../../ui/look'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { ARMS, CAMERA, CARD, EDGE, ENVELOPE, IRIS, paintMan, paintSea, PIC, SAFE, SHEET } from './iris'
import { DOOR, FILE, HERE, OURS, SAY, T, whyNot, x, type SayKey } from './lines'
import { choose, HALF, inPhoto, len, LOW, STAND, stand, sub, type Id, type Pose, type V, type Verdict } from './reach'
import type { Beat, Kept, Stage } from './stage'

type Want = 'frame' | 'clock' | 'knight'
const ASK: Want[] = ['frame', 'clock', 'knight']
const MORE: Id[] = ['plant', 'radio', 'lamp']
const OK: Record<Want, SayKey> = { frame: 'okFrame', clock: 'okClock', knight: 'okKnight' }
type Phase = 'start' | 'ask' | 'envelope' | 'sea' | 'end'
/** Lives outside the page's parts, so that changing language does not send anybody back to the start. */
interface Keep { phase: Phase; n: number; met: boolean; alive: boolean; cold: boolean; seaSeen: boolean; kept: Kept; eye: Pose; album: HTMLCanvasElement[] }
const fresh = (): Keep => ({ phase: 'start', n: 0, met: false, alive: false, cold: false, seaSeen: false, kept: { frame: false, clock: false, knight: false, plant: false, radio: false, lamp: false }, eye: { at: [1.75, STAND, 1.25], yaw: 0.86, pitch: -0.06, half: HALF }, album: [] })
const BIG = 640

function mount(ctx: PageCtx, box: { k: Keep }) {
  const { root, main, L, reduced } = ctx
  const k = box.k
  const s = T[L]
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stageEl = $('.i-stage')
  const cv = $<HTMLCanvasElement>('.i-cv')
  const win = $<HTMLCanvasElement>('.i-win canvas')
  const wg = win.getContext('2d')!
  const card = $('.i-photo')
  const pic = $<HTMLCanvasElement>('.i-photo canvas')
  const pg = pic.getContext('2d')!
  const say = $('.i-say')
  const act = $('.i-act')
  const obj = $<HTMLButtonElement>('.i-obj')
  const print = $('.i-print')
  const rest = [...main.children].filter((e) => e !== stageEl) as HTMLElement[]
  let S: Stage | null = null
  let turn = 0 // a line that belongs to an older turn never comes back
  let view: 'table' | 'walk' | 'print' = 'table'
  let photo: 'none' | 'mine' | 'hers' = 'none'
  let kind: 'room' | 'man' | 'sea' = 'room'
  let shot: Pose | null = null
  let live = false
  let seaT = 3.2
  let busy = false

  const wait = (ms: number) => new Promise<void>((ok) => { const n = turn; ctx.later(ms, () => n === turn && ok()) })
  const mood = (eyes: 'open' | 'down' | 'side', mouth: 'calm' | 'smile' | 'firm' = 'calm') => {
    stageEl.dataset.eyes = eyes
    stageEl.dataset.mouth = mouth
  }
  const arms = (a: 'rest' | 'hold' | 'in' | 'lap') => (stageEl.dataset.arms = a)

  // ------------------------------------------------ words. One line at a time; a touch moves it on
  let skip: (() => void) | null = null
  const speak = async (...keys: SayKey[]) => {
    const n = turn
    act.replaceChildren()
    for (const key of keys) {
      const [who, t] = SAY[key]
      say.className = `i-say is-${who}`
      say.innerHTML = `<b>${s[who]}</b><p></p>`
      say.querySelector('p')!.textContent = t[L]
      stageEl.classList.add('is-talk')
      let over = false
      await new Promise<void>((ok) => {
        const done = () => {
          if (over || n !== turn) return
          over = true
          skip = null
          ok()
        }
        skip = done
        const read = 900 + t[L].length * 50
        ctx.later(read, async () => {
          const l = await line
          if (!l.on) return done()
          void l.done.then(() => ctx.later(260, done))
        })
        const line = voice(`105.${key}`, { pan: who === 'iris' ? 0.25 : -0.5, through: view === 'table' ? 'dry' : 'pa' })
      })
      if (n !== turn) return
    }
    stageEl.classList.remove('is-talk')
  }
  ctx.onEnd(() => (skip = null))
  say.addEventListener('click', () => skip?.())
  const doing = (...list: [string, () => void, boolean?][]) => {
    act.replaceChildren(...list.map(([t, f, quiet]) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = t
      if (quiet) b.className = 'is-q'
      b.addEventListener('click', f)
      return b
    }))
  }

  // ------------------------------------------------ the place next door, heard through the photo
  const air = loop('ventilacao', 0.06)
  const tick = loop('relogio', 0)
  const sea = loop('mar', 0)
  let waltz = () => {}
  let level = 0
  const sounds = () => {
    const near = view !== 'table' ? 1 : live && kind === 'room' ? 0.8 : 0.18
    tick.set(k.kept.clock ? near * 0.4 : 0, 0.5)
    sea.set(live && kind === 'sea' ? 0.5 : 0, 1.2)
    const want = k.kept.radio ? near : 0
    if (want === level) return
    level = want
    waltz()
    waltz = () => {}
    if (!want) return
    // three beats, thin as a small loudspeaker makes them
    const tune = [330, 0, 392, 494, 0, 440, 392, 0, 330, 294, 0, 0, 262, 0, 330, 440, 0, 392, 349, 0, 294, 247, 0, 0]
    let i = 0
    const id = window.setInterval(() => {
      if (document.hidden) return
      const f = tune[i % tune.length]
      if (f) note({ f: f * 2, type: 'triangle', dur: 0.7, vol: 0.02 * want, attack: 0.03, pan: -0.3 })
      note({ f: i % 3 ? 262 : [131, 98, 110, 147, 131, 110, 98, 98][Math.floor(i / 3) % 8], type: 'triangle', dur: i % 3 ? 0.12 : 0.4, vol: (i % 3 ? 0.008 : 0.02) * want, pan: -0.3 })
      i++
    }, 380)
    waltz = () => clearInterval(id)
  }
  ctx.onEnd(() => (air.stop(), tick.stop(), sea.stop(), waltz()))

  // ------------------------------------------------ the photo on the table
  const u = () => parseFloat(getComputedStyle(stageEl).getPropertyValue('--u')) || 1
  let drag: { id: number; x: number; y: number; dx: number; dy: number; far: number } | null = null
  const shove = (dx: number, dy: number) => (card.style.translate = dx || dy ? `${dx}px ${dy}px` : '')
  const show = (state: typeof photo) => {
    photo = state
    stageEl.dataset.photo = state
    stageEl.dataset.kind = kind
    card.setAttribute('aria-hidden', String(state === 'none'))
    card.tabIndex = state === 'mine' ? 0 : -1
    card.setAttribute('role', state === 'mine' ? 'button' : 'img')
    card.setAttribute('aria-label', state === 'mine' ? s.photo : s.live)
    if (state !== 'hers') live = false
    sounds()
  }
  card.addEventListener('pointerdown', (e) => {
    if (photo !== 'mine' || busy || e.button) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: 0 }
    card.setPointerCapture(e.pointerId)
    card.classList.add('is-drag')
    sfx('papel', { vol: 0.25 })
  })
  card.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    drag.dx = e.clientX - drag.x
    drag.dy = e.clientY - drag.y
    drag.far = Math.max(drag.far, Math.hypot(drag.dx, drag.dy))
    shove(drag.dx, drag.dy)
    // she puts out her hand when it comes near
    stageEl.classList.toggle('is-near', toHer())
  })
  /** Has it gone some way towards her? She is to the right of the photo, and above it. */
  const toHer = () => !!drag && drag.dx * 0.8 - drag.dy * 0.6 > 46 * Math.max(0.7, u())
  const drop = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    const go = e.type === 'pointerup' && (toHer() || drag.far < 7)
    drag = null
    card.classList.remove('is-drag')
    stageEl.classList.remove('is-near')
    shove(0, 0)
    if (go) give()
  }
  card.addEventListener('pointerup', drop)
  card.addEventListener('pointercancel', drop)
  card.addEventListener('keydown', (e) => {
    if (photo === 'mine' && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(), give()
  })
  const give = () => {
    if (photo !== 'mine' || busy) return
    if (stageEl.contains(document.activeElement)) say.focus({ preventScroll: true })
    sfx('papel', { vol: 0.4, pan: 0.2 })
    show('hers')
    arms('hold')
    void (kind === 'room' ? hers() : kind === 'man' ? shown() : waves())
  }
  /** It begins to move, and the room comes in with it. */
  const wake = () => {
    live = true
    card.classList.add('is-live')
    note({ f: 220, to: 330, dur: 0.9, vol: 0.03, attack: 0.3, type: 'triangle' })
    hush({ f: 500, to: 1300, q: 0.6, dur: 0.9, vol: 0.05, attack: 0.4 })
    sounds()
  }
  const sleep = () => {
    live = false
    card.classList.remove('is-live')
    sounds()
  }

  // ------------------------------------------------ what she does with it
  const beat = (b: Beat, at: V) => {
    const pan = Math.max(-0.7, Math.min(0.5, at[0] * 0.25 - 0.2))
    if (b === 'in') {
      arms('in')
      hush({ f: 240, to: 700, q: 0.8, dur: 0.5, vol: 0.09, attack: 0.15 })
      cap(x(T.en.sees, T['pt-BR'].sees), -0.4)
    } else if (b === 'wind') for (let i = 0; i < 6; i++) hush({ f: 2600 + (i % 2) * 500, q: 7, dur: 0.028, vol: 0.13, at: i * 0.085, pan })
    else if (b === 'knock') sfx('batida-porta', { vol: 0.22, rate: 1.5, pan }), note({ f: 190, to: 130, dur: 0.09, vol: 0.1, pan })
    else if (b === 'touch' || b === 'grab') hush({ f: 900, q: 1.4, dur: 0.05, vol: 0.09, pan })
    else if (b === 'strain') sfx('tecido', { vol: 0.25, pan })
    else if (b === 'set') {
      note({ f: 660, dur: 0.12, vol: 0.03, pan })
      hush({ f: 500, to: 260, q: 1, dur: 0.12, vol: 0.12, pan })
      sounds()
    } else if (b === 'out') ctx.later(700, () => stageEl.dataset.arms === 'in' && arms('hold'))
  }
  const file = () => {
    // it goes back to being paper, and stays on the table
    const c = document.createElement('canvas')
    c.width = c.height = 220
    c.getContext('2d')!.drawImage(paperOf, 0, 0, 220, 220)
    k.album.push(c)
    if (k.album.length > 7) k.album.shift()
    pile()
  }
  const paperOf = document.createElement('canvas')
  paperOf.width = paperOf.height = BIG
  const pile = () => {
    const el = $('.i-pile')
    el.replaceChildren(...k.album.map((c, i) => {
      const d = document.createElement('i')
      d.style.setProperty('--i', String(i))
      d.style.setProperty('--r', `${((i * 47) % 19) - 9}deg`)
      const copy = document.createElement('canvas')
      copy.width = copy.height = 220
      copy.getContext('2d')!.drawImage(c, 0, 0)
      d.append(copy)
      return d
    }))
  }
  async function hers() {
    if (!S || !shot) return
    busy = true
    const n = turn
    const p = shot
    const want = k.phase === 'ask' ? ASK[k.n] : null
    mood('down')
    act.replaceChildren()
    await wait(reduced ? 200 : 700)
    wake()
    if (!k.alive) {
      k.alive = true
      mood('open', 'smile')
      await speak('alive')
      mood('down')
    } else await wait(500)
    const v: Verdict = choose(p, want, S.spots(), MORE)
    if (v.how !== 'out') await S.reach(p, v, beat)
    if (n !== turn) return
    arms('hold')
    const good = v.how === 'ok'
    let key: SayKey
    if (good && v.id === want) key = OK[want]
    else if (good) key = v.id === 'plant' ? 'okPlant' : v.id === 'radio' ? (k.kept.radio ? 'radioOn' : 'radioOff') : k.kept.lamp ? 'lampOn' : 'lampOff'
    else key = whyNot(v.id, v.how, v.by, !!inPhoto(p, [0.35, 0.93, -0.15]) && Math.max(...inPhoto(p, [0.35, 0.93, -0.15])!.map(Math.abs)) < 0.9)
    mood(good ? 'open' : 'down', good ? 'smile' : 'calm')
    if (good) help.ok()
    else help.miss()
    await speak(key)
    if (n !== turn) return
    sleep()
    file()
    sfx('papel', { vol: 0.3 })
    show('none')
    arms('rest')
    mood('open')
    busy = false
    if (good && v.id === want) {
      k.n++
      record('scp-105', k.n)
      if (want === 'knight') await speak('bring')
      if (n !== turn) return
    }
    void next()
  }

  // ------------------------------------------------ the afternoon, step by step
  const things = (what: 'camera' | 'envelope' | 'none') => {
    stageEl.dataset.obj = what
    obj.hidden = what === 'none'
    obj.innerHTML = what === 'envelope' ? `${ENVELOPE}<span>${s.open}</span>` : `${CAMERA}<span>${s.camera}</span>`
    obj.disabled = true
  }
  const ready = () => {
    obj.disabled = false
    if (stageEl.contains(document.activeElement)) obj.focus({ preventScroll: true })
  }
  const next = async () => {
    if (k.phase === 'ask' && k.n >= ASK.length) k.phase = 'envelope'
    show('none')
    arms('rest')
    mood('open')
    if (k.phase === 'start') {
      things('camera')
      await speak('rules', 'hello', 'frame')
      k.phase = 'ask'
      k.met = true
      ready()
    } else if (k.phase === 'ask') {
      things('camera')
      const want = ASK[k.n]
      // asked once in full; after that the line she said last stays on the table
      if (told !== k.n) (told = k.n), await speak(want)
      ready()
    } else if (k.phase === 'envelope') {
      things('envelope')
      mood('side')
      await speak('envelope')
      ready()
    } else if (k.phase === 'sea') void offer()
    else end()
  }
  let told = k.met ? -1 : 0

  // ---- the envelope: she never does it, whoever asks and however often
  const opened = async () => {
    things('none')
    sfx('papel-grande', { vol: 0.4 })
    kind = 'man'
    paintMan(pg, 0)
    show('mine')
    mood('side')
    say.className = 'i-say is-none'
    say.innerHTML = ''
    doing([s.refuse, () => void sendBack(false)], [s.show, give, true])
  }
  const shown = async () => {
    busy = true
    act.replaceChildren()
    mood('down', 'firm')
    await wait(500)
    live = true
    card.classList.add('is-live')
    await wait(reduced ? 900 : 1900)
    // she turns it face down on the table
    live = false
    card.classList.remove('is-live')
    card.classList.add('is-turned')
    sfx('papel', { vol: 0.5 })
    note({ f: 110, to: 80, dur: 0.2, vol: 0.08 })
    arms('rest')
    mood('open', 'firm')
    await speak('no')
    doing([s.refuse, () => void sendBack(true)], [s.insist, () => void again(), true])
  }
  const again = async () => {
    k.cold = true
    arms('lap')
    mood('side', 'firm')
    sfx('cadeira', { vol: 0.3, pan: 0.3 })
    await speak('never', 'blurred', 'over')
    clear()
    k.phase = 'end'
    end()
  }
  const clear = () => {
    busy = false
    card.classList.remove('is-turned', 'is-live')
    show('none')
    kind = 'room'
  }
  const sendBack = async (seen: boolean) => {
    busy = true
    act.replaceChildren()
    sfx('papel-grande', { vol: 0.35 })
    clear()
    mood('open')
    if (!seen) await speak('knew')
    await speak('blurred')
    k.phase = 'sea'
    void offer()
  }

  // ---- the sea, which is hers
  const offer = async () => {
    things('none')
    kind = 'sea'
    paintSea(pg, seaT)
    arms('rest')
    mood('open', 'smile')
    show('mine')
    sfx('papel', { vol: 0.3 })
    if (!k.seaSeen) await speak('sea')
    seaDo()
  }
  const seaDo = () => (photo === 'mine' ? doing([s.give, give], ...(k.seaSeen ? [[s.seaKeep, bye, true] as [string, () => void, boolean]] : [])) : doing([s.seaBack, takeSea]))
  const waves = async () => {
    mood('down', 'smile')
    act.replaceChildren()
    await wait(reduced ? 150 : 600)
    wake()
    if (!k.seaSeen) await speak('waves')
    k.seaSeen = true
    seaDo()
  }
  let quiet = false
  const takeSea = async () => {
    sleep()
    show('mine')
    arms('rest')
    mood('open', 'smile')
    sfx('papel', { vol: 0.35 })
    if (!quiet) (quiet = true), await speak('still')
    seaDo()
  }
  const bye = async () => {
    act.replaceChildren()
    k.phase = 'end'
    await speak('over')
    end()
  }

  // ---- how the day ends
  const end = () => {
    things('none')
    stageEl.classList.add('is-end')
    stageEl.classList.toggle('is-cold', k.cold)
    if (k.cold) show('none'), arms('lap'), mood('side')
    else (kind = 'sea'), paintSea(pg, seaT), show('mine'), (card.tabIndex = -1), card.setAttribute('role', 'img'), arms('rest'), mood('open', 'smile')
    busy = true
    sfx('porta-pesada', { vol: 0.3 })
    say.className = 'i-say is-out'
    say.innerHTML = `<p></p>`
    say.querySelector('p')!.textContent = k.cold ? s.endCold : s.endSea
    doing([s.restart, anew])
    focusEnd(say)
  }
  const anew = () => {
    const f = fresh()
    turn++
    Object.assign(k, f, { eye, kept: k.kept })
    Object.assign(eye, f.eye)
    low = busy = quiet = false
    S?.reset()
    stageEl.classList.remove('is-end', 'is-cold')
    told = 0
    kind = 'room'
    pile()
    size()
    say.focus({ preventScroll: true })
    void next()
  }

  // ------------------------------------------------ in the room, with the camera
  let hands: ReturnType<typeof look> | null = null
  const eye = k.eye
  let tall = STAND
  let low = false
  let halfView = 0.72
  const target = (): V => S!.spots()[ASK[Math.min(k.n, 2)]]
  const lockPage = (on: boolean) => {
    document.documentElement.style.overflow = on ? 'hidden' : ''
    rest.forEach((e) => (e.inert = on))
    if (on) window.scrollTo(0, 0)
  }
  ctx.onEnd(() => (lockPage(false), root.classList.remove('is-room')))
  const enter = (keys: boolean) => {
    if (!S || view !== 'table') return
    turn++
    tilted = false
    act.replaceChildren()
    sfx('porta-madeira', { vol: 0.35 })
    view = 'walk'
    stageEl.dataset.view = 'walk'
    root.classList.add('is-room')
    lockPage(true)
    size()
    sounds()
    cv.focus({ preventScroll: true })
    if (!keys) hands?.lock()
  }
  const leave = () => {
    view = 'table'
    stageEl.dataset.view = 'table'
    print.hidden = true
    hands?.free()
    hands?.step(0.001)
    root.classList.remove('is-room')
    lockPage(false)
    window.scrollTo(0, 0)
    size()
    sounds()
  }
  /** With the keys alone nobody can tilt the camera, so until somebody does, it finds the height by itself when it is
   *  roughly turned towards something. */
  let tilted = false
  const ahead = (): Id | null => {
    let best: Id | null = null
    let far = 0.5
    for (const id of [ASK[Math.min(k.n, 2)], ...MORE] as Id[]) {
      const d = sub(S!.spots()[id], eye.at)
      const a = Math.atan2(-d[0], -d[2]) - eye.yaw
      const off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))
      if (off < far) (far = off), (best = id)
    }
    return best
  }
  const shoot = (keys: boolean) => {
    if (view !== 'walk' || !S) return
    const to = keys || !tilted ? ahead() : null
    if (to) face(S.spots()[to])
    view = 'print'
    stageEl.dataset.view = 'print'
    shot = { at: [...eye.at] as V, yaw: eye.yaw, pitch: eye.pitch, half: eye.half }
    kind = 'room'
    S.photo(shot, pg, false)
    S.walk(eye, halfView)
    paperOf.getContext('2d')!.drawImage(pic, 0, 0)
    const c = print.querySelector('canvas')!
    c.getContext('2d')!.drawImage(pic, 0, 0, c.width, c.height)
    // the click, the motor, and the paper coming out
    hush({ f: 3400, q: 2, dur: 0.04, vol: 0.2 })
    note({ f: 1500, to: 700, dur: 0.05, vol: 0.05 })
    for (let i = 0; i < 26; i++) note({ f: 118 + (i % 3) * 7, type: 'sawtooth', dur: 0.05, vol: 0.022, at: 0.16 + i * 0.045 })
    hush({ f: 900, to: 1500, q: 1.2, dur: 1.1, vol: 0.05, at: 0.2, attack: 0.1 })
    hands?.free()
    if (!reduced) {
      const f = $('.i-flash')
      f.classList.remove('is-on')
      void f.offsetWidth
      f.classList.add('is-on')
    }
    print.hidden = false
    print.classList.remove('is-out')
    void print.offsetWidth
    print.classList.add('is-out')
    ctx.later(80, () => view === 'print' && print.querySelector('button')!.focus({ preventScroll: true }))
  }
  print.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', (e) => {
    if (view !== 'print') return
    if (i) {
      view = 'walk'
      stageEl.dataset.view = 'walk'
      print.hidden = true
      cv.focus({ preventScroll: true })
      if (e.detail) hands?.lock()
      return
    }
    leave()
    sfx('papel', { vol: 0.3 })
    things('none')
    show('mine')
    // it goes on coming up while you walk back
    card.classList.remove('is-new')
    void card.offsetWidth
    card.classList.add('is-new')
    mood('open')
    say.className = 'i-say is-none'
    say.innerHTML = ''
    doing([s.give, give])
    card.focus({ preventScroll: true })
  }))
  $('.i-home').addEventListener('click', () => {
    leave()
    things('camera')
    ready()
  })
  obj.addEventListener('click', (e) => {
    if (obj.disabled) return
    if (stageEl.dataset.obj === 'envelope') void opened()
    else enter(!e.detail)
  })

  const aimed = (): Id | null => {
    if (!tilted) return ahead()
    const f = { ...eye }
    let best: Id | null = null
    let far = 0.42
    const all = S!.spots()
    for (const id of [ASK[Math.min(k.n, 2)], ...MORE] as Id[]) {
      const q = inPhoto(f, all[id])
      if (!q) continue
      const d = Math.hypot(...q)
      if (d < far) (far = d), (best = id)
    }
    return best
  }
  const walk = (dt: number) => {
    const m = hands!.step(dt)
    const v = 1.5
    const [sn, cs] = [Math.sin(eye.yaw), Math.cos(eye.yaw)]
    const dx = (m.x * cs - m.y * sn) * v * (low ? 0.6 : 1)
    const dz = (-m.x * sn - m.y * cs) * v * (low ? 0.6 : 1)
    if (dx || dz) {
      const [a, b] = stand(eye.at[0] + dx, eye.at[2] + dz)
      gone += Math.hypot(a - eye.at[0], b - eye.at[2])
      eye.at[0] = a
      eye.at[2] = b
      if (gone > 0.62) (gone = 0), sfx('tecido', { vol: 0.1, rate: 0.8 }), hush({ f: 190, q: 0.8, dur: 0.09, vol: 0.08 })
    }
    const to = low ? LOW : STAND
    tall = reduced ? to : to + (tall - to) * Math.exp(-9 * dt)
    eye.at[1] = tall
    S!.walk(eye, halfView)
    const id = aimed()
    hands!.aim(view === 'walk' ? (id ? s.shootOf(s.things[id]) : s.shoot) : null)
    hands!.alt(low ? s.high : s.low)
    // one mark only: where the thing she asked for is, when it is out of the picture
    const W = cv.clientWidth
    const Hh = cv.clientHeight
    const t = target()
    const q = inPhoto({ ...eye, half: halfView }, t)
    const px = q ? W / 2 + (q[0] * Hh) / 2 : 0
    const py = q ? Hh / 2 - (q[1] * Hh) / 2 : 0
    const marks: Mark[] = []
    const name = s.things[ASK[Math.min(k.n, 2)]]
    if (!q || px < 10 || px > W - 10) {
      const d = sub(t, eye.at)
      const a = Math.atan2(-d[0], -d[2]) - eye.yaw
      marks.push({ id: 't', text: name, x: 0, y: 0, on: false, edge: Math.sin(a) > 0 ? -1 : 1 })
    } else if (id !== ASK[Math.min(k.n, 2)] && py > 90 && py < Hh - 20 && len(sub(t, eye.at)) > 1.5) marks.push({ id: 't', text: name, x: px, y: py, on: false, edge: 0, name: py < Hh * (0.5 + eye.half / halfView / 2) - 40 })
    hands!.marks(marks)
  }
  let gone = 0
  const face = (q: V) => {
    const d = sub(q, eye.at)
    eye.yaw = Math.atan2(-d[0], -d[2])
    eye.pitch = Math.max(-1.2, Math.min(1.1, Math.atan2(d[1], Math.hypot(d[0], d[2]))))
  }

  // ------------------------------------------------ sizes and frames
  function size() {
    const W = stageEl.clientWidth
    const Hh = stageEl.clientHeight
    const thumb = matchMedia('(pointer: coarse)').matches
    const r = Math.min(devicePixelRatio || 1, thumb ? 1.75 : 1.5)
    // Iris and the photo keep their shape and find their place; the table is where her elbows are
    const wide = W >= 820
    const z = wide ? Math.min(Hh / 880, W / 1400, 1.3) : Math.min(W / 590, (Hh - 296) / 830)
    const set = (n: string, v: number) => stageEl.style.setProperty(n, `${v.toFixed(2)}px`)
    stageEl.style.setProperty('--u', z.toFixed(4))
    set('--pl', wide ? W - 770 * z - (W - 1400 * z) * 0.12 : W - 590 * z)
    set('--pt', wide ? Hh - 862 * z : Hh - 152 - 824 * z)
    const b = $('.i-win').getBoundingClientRect()
    win.width = Math.max(2, Math.round(b.width * r))
    win.height = Math.max(2, Math.round(b.height * r))
    halfView = Math.tan((fovOf(W, Hh) * Math.PI) / 360)
    // what the finder shows is what the photo gets, on any screen
    eye.half = Math.min(HALF, (halfView * 0.86 * W) / Hh)
    stageEl.style.setProperty('--find', `${((eye.half / halfView) * Hh).toFixed(1)}px`)
    if (view === 'table') S?.size(Math.max(win.width, BIG), Math.max(win.height, BIG))
    else S?.size(W * r, Hh * r)
    still = 0
  }
  const ro = new ResizeObserver(size)
  ro.observe(stageEl)
  let still = 0
  let raf = 0
  let last = performance.now()
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[0].isIntersecting))
  io.observe(stageEl)
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!seen || dt <= 0) return
    if (live && kind === 'sea') paintSea(pg, (seaT += dt * (reduced ? 0.5 : 1)))
    if (live && kind === 'man') paintMan(pg, now / 1000)
    if (!S) return
    S.step(dt)
    if (view === 'walk') walk(dt)
    else if (view === 'table') {
      const moving = S.busy()
      if (live && kind === 'room' && shot) S.photo(shot, pg, true)
      // with nobody in the room there is little to see: a few pictures a second are enough
      if (moving || now - still > 240) (still = now), S.window(wg, stageEl.clientWidth < 820 ? 0.6 : 0)
    }
  }
  ctx.onEnd(() => {
    turn++
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    hands?.stop()
    S?.stop()
    help.stop()
  })
  const help = stuck((n) => {
    if (view === 'walk') void speak2(n)
    else if (!obj.disabled && !obj.hidden) obj.classList.add('is-call')
  }, { after: 26, times: 3, when: () => !busy && k.phase === 'ask' })
  /** In the room nobody is at the table to talk: the researcher does it, from the door. */
  const door = $('.i-door')
  const speak2 = (n: number) => {
    door.textContent = DOOR[n % 3][L]
    void voice(`105.door-${n % 3}`, { through: 'far' })
    ctx.later(7000, () => (door.textContent = ''))
  }

  pile()
  show('none')
  arms('rest')
  mood('open')
  things('none')
  say.innerHTML = ''
  void Promise.all([import('./stage'), ctx.entered]).then(async ([m]) => {
    if (!stageEl.isConnected) return
    S = m.stage(cv, k.kept, reduced)
    if (!S) {
      stageEl.classList.add('is-flat')
      say.className = 'i-say is-out'
      say.innerHTML = `<p>${s.noGl}</p>`
      return
    }
    await S.ready
    if (!stageEl.isConnected) return
    hands = look({
      stage: stageEl, L, altKey: 'KeyC',
      live: () => view === 'walk',
      turn: (a, b) => {
        if (b) tilted = true
        eye.yaw += a
        eye.pitch = Math.max(-1.35, Math.min(1.2, eye.pitch + b))
      },
      use: shoot,
      alt: () => (low = !low),
      go: () => face(target()),
      tap: () => {},
    })
    stageEl.classList.add('is-ready')
    size()
    if (import.meta.env.DEV) {
      const w = window as unknown as { __105: unknown }
      w.__105 = {
        now: () => ({ phase: k.phase, n: k.n, view, photo, kind, live, busy, obj: stageEl.dataset.obj, off: obj.disabled, kept: { ...k.kept }, say: say.textContent, eye: { ...eye }, half: halfView, hand: S?.hand() }),
        skip: () => skip?.(),
        jump: (n: number) => {
          turn++
          k.phase = n > 2 ? 'envelope' : 'ask'
          k.n = Math.min(n, 3)
          k.met = k.alive = true
          Object.assign(k.kept, { frame: n > 0, clock: n > 1, knight: n > 2 })
          told = -1
          void next()
        },
        pose: (at: V, q: V) => {
          eye.at = [...at] as V
          tall = at[1]
          low = at[1] < 1
          tilted = true
          face(q)
        },
        spots: () => S!.spots(),
      }
    }
    raf = requestAnimationFrame(frame)
    void next()
  })
}

export const view = () => {
  setHere(...HERE)
  const box = { k: fresh() }
  const pct = (a: number, b: number) => `${((a / b) * 100).toFixed(3)}%`
  return scpPage({
    id: '105',
    body: (L) => {
      const s = T[L]
      return `<section class="i-stage" data-view="table" data-photo="none" data-arms="rest" data-eyes="open" data-mouth="calm" data-obj="none" aria-label="${s.stage}">
        <canvas class="i-cv" tabindex="0" aria-label="${s.shoot}"></canvas>
        <div class="i-table">
          <div class="i-wall" aria-hidden="true"></div>
          <div class="i-win" role="img" aria-label="${s.window}"><canvas></canvas><i aria-hidden="true"></i></div>
          <div class="i-wood" aria-hidden="true"></div>
          <div class="i-pile" aria-hidden="true"></div>
          <div class="i-safe" aria-hidden="true">${SAFE}</div>
          <div class="i-pair">
            <svg class="i-her" viewBox="0 0 ${SHEET.w} ${SHEET.h}" aria-hidden="true">${EDGE}${IRIS}</svg>
            <div class="i-photo" style="left:${pct(CARD.x, SHEET.w)};top:${pct(CARD.y, SHEET.h)};width:${pct(CARD.w, SHEET.w)};height:${pct(CARD.h, SHEET.h)}"><div class="i-card"><canvas width="${BIG}" height="${BIG}" style="left:${pct(PIC.x - CARD.x, CARD.w)};top:${pct(PIC.y - CARD.y, CARD.h)};width:${pct(PIC.s, CARD.w)};height:${pct(PIC.s, CARD.h)}"></canvas><p class="is-man">${s.slip}</p><p class="is-sea">${s.seaNote}</p></div></div>
            <svg class="i-arms" viewBox="0 0 ${SHEET.w} ${SHEET.h}" aria-hidden="true">${ARMS}</svg>
          </div>
          <button type="button" class="i-obj" hidden></button>
          <div class="i-text"><h1><small>SCP-105</small>${s.title}</h1><div class="i-say" aria-live="polite" tabindex="-1"></div><div class="i-act"></div></div>
        </div>
        <div class="i-find" aria-hidden="true"><i></i></div>
        <p class="i-door" aria-live="polite"></p>
        <button type="button" class="i-home">${s.back}</button>
        <div class="i-print" hidden><div class="i-card"><canvas width="${BIG}" height="${BIG}"></canvas></div><div class="i-two"><button type="button">${s.take}</button><button type="button" class="is-q">${s.again}</button></div></div>
        <div class="i-flash" aria-hidden="true"></div></section>`
    },
    mount: (ctx) => mount(ctx, box),
    file: FILE,
    ours: OURS,
  })
}
