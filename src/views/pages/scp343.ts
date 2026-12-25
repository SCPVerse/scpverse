// SCP-343: the file has no portrait of him, so the visitor goes in with a pad and draws the man they see. He sits for it,
// walks through the wall in the middle to fetch lunch, and the room is a different one each time the eyes come up from
// the paper. Outside, the clock has not moved and the board has five more portraits of him, of five other men.
// The page never says what he is.
import './scp343.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { best, record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { GONE, Time } from '../scene-time'
import { MEN, sheet, THEIRS } from './scp343-face'
import { clock, HIM, inside, outside, WALL } from './scp343-art'
import { makePad } from './scp343-pad'
import { ABOUT, CONTAIN, HERE, HIS, LETTER, OURS, SAY, T, WHO, type Say } from './scp343-lines'

type Step = 'out' | 'room' | 'board'
interface Kept { face: number; parts: number; times: number }
interface State { step: Step; pad: boolean; parts: number; on: string[]; lunch: boolean; bites: number; pinned: boolean; at: number; again: boolean }
let left: { at: number; s: State } | null = null
/** What the paper looked like when the visitor went away, until the browser is closed. */
let half: { parts: number; on: string[]; lunch: boolean; bites: number } | null = null

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.gd')
  const sayP = $('.gd-say')
  const sr = $('.gd-sr')
  const takeB = $<HTMLButtonElement>('.gd-take')
  const enterB = $<HTMLButtonElement>('.gd-enter')
  const leaveB = $<HTMLButtonElement>('.gd-leave')
  const knockB = $<HTMLButtonElement>('.gd-knock')
  const mineB = $<HTMLButtonElement>('.gd-mine')
  const pinB = $<HTMLButtonElement>('.gd-pin')
  const backB = $<HTMLButtonElement>('.gd-back')
  const slot = $('.gd-slot')

  // the man this browser finds, always the same one
  let kept = getNote<Kept | null>('343.visit', null)
  if (!kept || !MEN[kept.face]) setNote('343.visit', (kept = { face: Math.floor(Math.random() * MEN.length), parts: 0, times: 0 }))
  const me = kept
  const man = MEN[me.face]
  const fresh = (step: Step): State => ({ step, pad: false, parts: 0, on: ['', '', ''], lunch: false, bites: 0, pinned: false, at: Date.now(), again: me.times > 0 })
  const S: State = left && performance.now() - left.at < 500 ? left.s : me.times > 0 ? { ...fresh('board'), parts: 3, on: ['*', '*', '*'], pinned: true } : { ...fresh('out'), ...(half ?? {}) }
  left = null

  $('.gd-outside').innerHTML = outside(L, new Date(S.at))
  $('.gd-clock').innerHTML = `<svg viewBox="424 66 92 92">${clock(new Date(S.at))}</svg>`
  $('.gd-scene').innerHTML = inside(man, T.bite[L])
  const outS = $<SVGSVGElement>('.gd-out')
  const inS = main.querySelectorAll('.gd-in')
  const walkG = $<SVGGElement>('.gd-walk')
  const biteG = $<SVGGElement>('.gd-bite')
  const all = new Time()
  /** The time of one visit: it ends when the visitor leaves the room. */
  let tm = new Time()
  let keyed = false

  // ------------------------------------------------ what is said
  let talk = 0
  const hushUp = () => (talk++, sayP.classList.remove('is-on'))
  const show = (who: string, words: string) => {
    sayP.innerHTML = `${who ? `<b>${esc(who)}</b> ` : ''}<span>${esc(words)}</span>`
    sayP.classList.toggle('is-told', !who)
    sayP.classList.add('is-on')
    return ++talk
  }
  const speak = async (k: Say, t = tm, stay = 5200) => {
    const his = HIS.includes(k)
    const id = show((his ? T.him : T.guard)[L], SAY[k][L])
    const v = await voice(`343.${k}`, { through: 'dry', pan: his ? -0.1 : 0.2 })
    if (t.dead) return v.stop()
    await t.wait(v.on ? v.seconds * 1000 + 250 : 1000 + SAY[k][L].length * 42)
    t.also(t.wait(stay).then(() => void (id === talk && hushUp())))
  }
  const tell = (t: Text, ms = 2600) => {
    const id = show('', t[L])
    tm.also(tm.wait(ms).then(() => void (id === talk && hushUp())))
  }

  // ------------------------------------------------ where the eyes are
  /** Desktop: the pad is on the right. A narrow screen has it under the room. */
  const wide = () => innerWidth >= 900 && innerWidth > innerHeight * 1.05
  let pan = 0
  const box = { x: 0, y: 0, k: 1 }
  const frame = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const big = wide()
    stage.classList.toggle('is-tall', !big)
    // the corridor
    const ko = big ? Math.min(h / 800, w / 1000) : Math.min(w / 540, h / 830)
    const ow = w / ko
    const oh = h / ko
    outS.setAttribute('viewBox', `${470 + (big ? 60 : 10) - ow / 2} ${big ? 20 : 34 - Math.max(0, oh - 830) * 0.5} ${ow} ${oh}`)
    const ox = 470 + (big ? 60 : 10) - ow / 2
    const oy = big ? 20 : 34 - Math.max(0, oh - 830) * 0.5
    const put = (b: HTMLElement, a: number, c: number) => ((b.style.left = `${(a - ox) * ko}px`), (b.style.top = `${(c - oy) * ko}px`))
    put(takeB, big ? 672 : Math.min(672, ox + (w - 92) / ko), big ? 640 : 500)
    put(enterB, 470, 520)
    // the room
    const r = $('.gd-room').getBoundingClientRect()
    if (!r.width) return
    const free = big ? w - $('.gd-book').offsetWidth - 56 : w
    const k = big ? Math.min(free / 760, h / 640) : w / 540
    const x0 = big ? -160 + (760 - free / k) / 2 : 138 - 288 * pan
    const y0 = big ? 350 - (h / k) * 0.36 : 350 - (r.height / k) * 0.425 - 74 * pan
    Object.assign(box, { x: x0, y: y0, k })
    inS.forEach((q) => q.setAttribute('viewBox', `${x0} ${y0} ${r.width / k} ${r.height / k}`))
    knockB.style.left = `${Math.max(96, (WALL - 34 - x0) * k)}px`
    // on a narrow screen what is said starts right under the room
    knockB.style.top = `${big ? (430 - y0) * k : Math.min((430 - y0) * k, r.height - 66)}px`
  }
  const look = async (to: number) => {
    if (wide() || reduced) return void ((pan = to), frame())
    const from = pan
    let t = 0
    await tm.frames((dt) => {
      t = Math.min(1, t + dt / 0.9)
      pan = from + (to - from) * t * t * (3 - 2 * t)
      frame()
      return t >= 1
    })
  }
  const set = (k: string, v: string | number) => (stage.dataset[k] = String(v))

  // ------------------------------------------------ the pad
  let scratch = 0
  let layer: Layer | null = null
  const pad = makePad($<HTMLButtonElement>('.gd-paper'), $('.gd-pencil'), man, {
    down(on) {
      stage.classList.toggle('is-down', on)
      if (on) help.ok()
    },
    mark() {
      const now = performance.now()
      if (now - scratch < 95) return
      scratch = now
      hush({ f: 3400 + Math.random() * 900, q: 0.9, dur: 0.08, vol: 0.022, pan: 0.2, attack: 0.01 })
    },
    key: () => void (keyed = true),
  }, reduced)

  const help = stuck(() => tell(T.rub, 5000), { after: 24, times: 1, when: () => S.step === 'room' && pad.live })
  const take = (b: HTMLElement | SVGElement) => {
    if (keyed) (b as HTMLElement).focus({ preventScroll: true })
  }

  // ------------------------------------------------ lunch
  const place = (a: number, b: number, s: number) => walkG.setAttribute('transform', `translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${s.toFixed(3)})`)
  const UP = { y: 262, s: 1 }
  const at = (u: number) => place(HIM.x - u * 640, UP.y - u * 63, 1 - u * 0.08)
  const walk = async (from: number, to: number) => {
    stage.classList.add('is-walking')
    let u = from
    let foot = 0
    const dir = Math.sign(to - from)
    await tm.frames((dt) => {
      u += dir * dt * 0.3
      if ((to - u) * dir <= 0) u = to
      at(u)
      foot += dt
      if (foot > 0.46) {
        foot = 0
        // nothing is heard from the other side
        if (u < 0.72) sfx('passo-madeira', { vol: 0.22, pan: -u * 0.8 })
      }
      return u === to
    })
    stage.classList.remove('is-walking')
  }
  const lunch = async () => {
    await speak('hungry', tm, 1400)
    sfx('cadeira', { vol: 0.25 })
    at(0)
    set('he', 'up')
    if (reduced) {
      await tm.wait(900)
      await look(1)
      at(0.72)
      await tm.wait(1500)
    } else {
      tm.also(look(1))
      await walk(0, 1)
    }
    set('he', 'gone')
    sr.textContent = T.gone[L]
    hushUp()
    // he is out. The wall is still there
    knockB.hidden = false
    take(knockB)
    let hit = false
    const until = performance.now() + 7000
    knockB.onclick = () => {
      hit = true
      note({ f: 128, to: 70, type: 'sine', dur: 0.16, vol: 0.16, pan: -0.6 })
      hush({ f: 420, to: 180, q: 1, dur: 0.1, vol: 0.1, pan: -0.6 })
      stage.classList.remove('is-knock')
      void knockB.offsetWidth
      stage.classList.add('is-knock')
      tell(T.solid)
    }
    while (!hit && performance.now() < until) await tm.wait(120)
    await tm.wait(hit ? 2300 : 300)
    knockB.hidden = true
    knockB.onclick = null
    set('he', 'back')
    if (reduced) {
      at(0.72)
      await tm.wait(1200)
      await look(0)
    } else {
      at(1)
      tm.also(tm.wait(1500).then(() => look(0)))
      await walk(1, 0)
    }
    S.lunch = true
    set('lunch', 1)
    set('he', 'sit')
    sfx('copo', { vol: 0.16, rate: 0.8 })
  }
  const bite = () => {
    if (S.bites > 1 || !S.lunch) return
    S.bites++
    set('bite', S.bites)
    hush({ f: 1900, to: 700, q: 0.7, dur: 0.16, vol: 0.07, pan: -0.3 })
    hush({ f: 1300, to: 500, q: 0.7, dur: 0.12, vol: 0.05, at: 0.2, pan: -0.3 })
    if (S.bites > 1) biteG.removeAttribute('tabindex')
  }
  biteG.addEventListener('click', bite)
  biteG.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    bite()
  })

  // ------------------------------------------------ the visit
  /** Behind the paper, where nobody is looking. */
  const change = async (to: number) => {
    stage.classList.add('is-down')
    await tm.wait(420)
    set('room', to)
    if (to === 1) layer = layer ?? loop('fogo', 0.2, { pan: -0.4 })
    await tm.wait(260)
    stage.classList.remove('is-down')
    await tm.wait(500)
  }
  const visit = async () => {
    const r = S.again ? 2 : S.parts === 0 ? 0 : S.parts < 3 ? 1 : 2
    set('room', r)
    set('he', 'sit')
    if (S.again) S.lunch = true
    set('lunch', S.lunch ? 1 : 0)
    set('bite', S.bites)
    if (r) layer = loop('fogo', 0.2, { pan: -0.4 })
    pan = 0
    frame()
    pad.load(S.on)
    leaveB.classList.remove('is-now')
    await tm.wait(reduced ? 200 : 900)
    tm.also(S.parts === 0 || S.again ? speak(S.again ? 'again' : 'hello') : Promise.resolve())
    while (S.parts < 3) {
      const p = S.parts
      if (p === 2 && !S.lunch) {
        await lunch()
        tm.also(speak('burger').then(() => tm.wait(5200)).then(() => S.parts === 2 && !S.again ? speak('stay') : undefined))
      }
      const work = pad.go(p)
      take($('.gd-paper'))
      if (p === 1) tm.also(tm.wait(3600).then(() => (S.parts === 1 ? speak('pencil') : undefined)))
      await Promise.race([work, tm.wait(3_600_000)])
      S.parts = p + 1
      S.on = pad.save()
      if (p === 0 && !S.again) {
        await change(1)
        tm.also(speak('floor'))
      } else if (p === 2 && !S.again) await change(2)
      else await tm.wait(300)
    }
    leaveB.classList.add('is-now')
    take(leaveB)
    await speak('done', tm, 60_000)
  }
  const go = (step: Step) => {
    S.step = step
    set('step', step)
    tm.stop()
    tm = new Time()
    hushUp()
    layer?.stop(0.6)
    layer = null
    frame()
  }
  const run = (p: Promise<unknown>) => void p.catch((e) => { if (e !== GONE) console.error(e) })

  // ------------------------------------------------ outside
  const door = () => {
    go('out')
    set('pad', S.pad ? 1 : 0)
    takeB.hidden = S.pad
    enterB.hidden = !S.pad
    if (!S.pad) tell(T.slip, 3_600_000)
  }
  takeB.onclick = () => {
    S.pad = true
    sfx('papel', { vol: 0.4 })
    set('pad', 1)
    takeB.hidden = true
    enterB.hidden = false
    enterB.focus({ preventScroll: true })
  }
  const enter = () => {
    sfx('porta-metal', { vol: 0.3 })
    go('room')
    run(visit())
  }
  enterB.onclick = enter
  leaveB.onclick = () => {
    if (S.step !== 'room') return
    S.on = pad.save()
    pad.stop()
    const quick = S.parts === 3
    tm.stop()
    tm = new Time()
    knockB.hidden = true
    leaveB.disabled = true
    run((async () => {
      if (!quick) await speak('half', tm)
      leaveB.disabled = false
      sfx('porta-metal', { vol: 0.3 })
      board(false)
    })())
  }

  // ------------------------------------------------ the board
  const drawMine = () => (S.on.every((q) => q === '*') ? sheet(man) : pad.svg(S.on))
  const board = (still: boolean) => {
    go('board')
    set('pinned', S.pinned ? 1 : 0)
    mineB.innerHTML = drawMine()
    mineB.style.translate = ''
    mineB.hidden = pinB.hidden = S.pinned
    slot.innerHTML = S.pinned ? drawMine() : `<i>${T.empty[L]}</i>`
    slot.classList.toggle('is-in', S.pinned)
    backB.hidden = !S.pinned
    backB.textContent = (S.parts === 3 ? T.back : T.finish)[L]
    if (still) return
    if (!S.pinned) {
      run(speak('guard', tm, 9000))
      take(pinB)
    }
  }
  const pin = () => {
    if (S.pinned) return
    S.pinned = true
    sfx('papel', { vol: 0.35 })
    note({ f: 900, to: 300, type: 'triangle', dur: 0.05, vol: 0.08, at: 0.1 })
    const whole = S.parts === 3
    if (whole) {
      me.times++
      me.parts = 3
      half = null
      setNote('343.visit', me)
      record('scp-343', (best('scp-343') ?? 0) + 1)
    } else half = { parts: S.parts, on: S.on, lunch: S.lunch, bites: S.bites }
    board(true)
    slot.classList.add('is-new')
    focusEnd(slot)
    run((async () => {
      const none = !S.on.some((q) => q.includes('1') || q === '*')
      await tm.wait(500)
      if (none) return speak('blank', tm, 60_000)
      if (!whole) return speak('undone', tm, 60_000)
      await speak('who', tm)
      await tm.wait(1200)
      await speak('send', tm, 60_000)
    })())
  }
  pinB.onclick = pin
  let grab: { x: number; y: number; far: boolean } | null = null
  mineB.addEventListener('pointerdown', (e) => {
    if (e.button) return
    grab = { x: e.clientX, y: e.clientY, far: false }
    mineB.setPointerCapture(e.pointerId)
  })
  mineB.addEventListener('pointermove', (e) => {
    if (!grab) return
    const [a, b] = [e.clientX - grab.x, e.clientY - grab.y]
    if (Math.hypot(a, b) > 8) grab.far = true
    mineB.style.translate = `${a}px ${b}px`
    const r = $('.gd-cork').getBoundingClientRect()
    slot.classList.toggle('is-near', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom)
  })
  const drop = (e: PointerEvent) => {
    if (!grab) return
    const far = grab.far
    const on = slot.classList.contains('is-near')
    grab = null
    slot.classList.remove('is-near')
    if (e.type === 'pointerup' && (on || !far)) return pin()
    mineB.style.translate = ''
  }
  mineB.addEventListener('pointerup', drop)
  mineB.addEventListener('pointercancel', drop)
  // see scp343-pad.ts: without this, the tap after a drag is lost
  mineB.addEventListener('touchmove', (e) => { if (grab && e.cancelable) e.preventDefault() }, { passive: false })
  // the pointer already did it; this is for the keyboard
  mineB.addEventListener('click', (e) => { if (e.detail === 0) pin() })
  backB.onclick = () => {
    const whole = S.parts === 3
    if (whole) Object.assign(S, fresh('room'), { at: S.at })
    S.pinned = false
    S.pad = true
    enter()
  }
  main.querySelectorAll<HTMLButtonElement>('.gd-one').forEach((b, i) => {
    b.onclick = () => {
      sfx('papel', { vol: 0.2 })
      const id = show(WHO[i][0][L], WHO[i][1][L])
      tm.also(tm.wait(6000).then(() => void (id === talk && hushUp())))
    }
  })
  $<HTMLButtonElement>('.gd-letter').onclick = () => run(speak('letter', tm, 7000))

  // ------------------------------------------------ start
  const onKey = (e: KeyboardEvent) => { if (['Tab', 'Enter', ' '].includes(e.key) || e.key.startsWith('Arrow')) keyed = true }
  const onPoint = () => void (keyed = false)
  addEventListener('keydown', onKey, true)
  addEventListener('pointerdown', onPoint, true)
  const ro = new ResizeObserver(() => {
    frame()
    pad.size()
  })
  ro.observe(stage)
  ro.observe($('.gd-book'))
  if (S.step === 'room') {
    go('room')
    run(visit())
  } else if (S.step === 'board') board(true)
  else door()

  ctx.onEnd(() => {
    if (S.step === 'room' && S.parts < 3) S.on = pad.save()
    if (S.parts < 3) half = { parts: S.parts, on: S.on, lunch: S.lunch, bites: S.bites }
    left = { at: performance.now(), s: { ...S } }
    tm.stop()
    all.stop()
    talk++
    pad.end()
    help.stop()
    ro.disconnect()
    layer?.stop(0.4)
    removeEventListener('keydown', onKey, true)
    removeEventListener('pointerdown', onPoint, true)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '343',
    body: (L) => `<section class="gd" aria-labelledby="gd-h">
      <h1 id="gd-h" class="sr-only">SCP-343. ${esc(T.h[L])}</h1>
      <div class="gd-outside"></div>
      <button type="button" class="gd-tag gd-take">${T.take[L]}</button>
      <button type="button" class="gd-tag gd-enter" hidden>${T.enter[L]}</button>
      <div class="gd-room"><div class="gd-scene"></div><i class="gd-veil" aria-hidden="true"></i><button type="button" class="gd-tag gd-knock" hidden>${T.knock[L]}</button></div>
      <button type="button" class="gd-leave"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V3h11v18M3 21h18M12.500 12.500v.01" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${T.leave[L]}</span></button>
      <div class="gd-book"><button type="button" class="gd-paper" aria-label="${T.paper[L]}"><canvas aria-hidden="true"></canvas></button><i class="gd-pencil" aria-hidden="true"><svg viewBox="0 0 90 90"><path d="M3 87l5-17 12 12z" fill="#f1d5a4"/><path d="M3 87l2-7 5 5z" fill="#2f2e33"/><path d="M8 70L68 10l12 12-60 60z" fill="#e0a13a"/><path d="M12 74L72 14l4 4-60 60z" fill="#c7812a"/><path d="M68 10l5-5q4-3 8 1l3 3q4 4 1 8l-5 5z" fill="#c9604a"/></svg></i></div>
      <section class="gd-board" aria-label="${T.board[L]}"><i class="gd-clock" aria-hidden="true"></i><div class="gd-cork">
        ${WHO.map((w, i) => `<button type="button" class="gd-one is-${'abcde'[i]}" aria-label="${esc(w[0][L])}">${sheet(THEIRS[i], ['#2b4f9c', '#3b3a3d', '#8a3a2e', '#46423d', '#2c2b30'][i], 3, true)}<span>${esc(w[0][L])}</span></button>`).join('')}
        <div class="gd-slot"></div>
        <button type="button" class="gd-letter"><span>${esc(LETTER[L])}</span><i aria-hidden="true"></i></button>
      </div><button type="button" class="gd-mine" aria-label="${T.pin[L]}"></button><button type="button" class="gd-do gd-pin">${T.pin[L]}</button><button type="button" class="gd-do gd-back" hidden></button></section>
      <p class="gd-say" role="status"></p>
      <p class="gd-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, o, noise) => {
      // a corridor with its air on, a long way from anything
      const n = noise(), f = c.createBiquadFilter(), g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 220
      g.gain.value = 0.02
      n.connect(f).connect(g).connect(o)
      n.start()
      return { nodes: [n] }
    },
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
