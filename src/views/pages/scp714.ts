// SCP-714, the jade ring. A sign at the far end of a room gives orders, and a clear head obeys them on sight. The ring keeps
// the orders out and takes the rest with it: the pace, the words, the eyelids. Nobody is told what to do about that. Whoever
// falls asleep is woken by the only thing that wakes them, a hand on the other end of the cord that takes the ring off.
import './scp714.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { ballAt, ease, eye, hand, HANG, hold, into, lids, lim, mix, out, room, SEAT, type Hold, type Pt } from './scp714-art'
import { ABOUT, BACK, COLOURS, CONTAIN, HERE, OURS, SAY, T, WAVE, x, type Colour, type Say } from './scp714-lines'

type St = 'go' | 'ask' | 'end'
interface State { st: St; z: number; on: boolean; waved: boolean; slept: number; order: Colour[]; frog: boolean; lost: boolean; rest: boolean; blurred: boolean; blind: number; said: Say[]; down: boolean }
const mixUp = <V,>(a: V[]) => a.map((v) => [Math.random(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1])
const fresh = (): State => ({ st: 'go', z: 0, on: false, waved: false, slept: 0, order: mixUp<Colour>(['red', 'blue', 'yellow']), frog: !getNote('714.frog', false), lost: false, rest: false, blurred: false, blind: 0, said: [], down: false })
/** What the page was doing, for a change of language or of calm mode, which build it again. */
let left: { at: number; s: State } | null = null

/** Seconds awake with the ring on. The room is just too long for it, and half the room is not. */
const AWAKE = 15.5
const CLEAR = 0.2
const HEAVY = 0.056
const AT_CORDS = 0.93

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.jr')
  const cv = $<HTMLCanvasElement>('.jr-cv')
  const g = cv.getContext('2d', { alpha: false })!
  const walkB = $<HTMLButtonElement>('.jr-walk')
  const ringB = $<HTMLButtonElement>('.jr-ring')
  const cordB = [...main.querySelectorAll<HTMLButtonElement>('.jr-cord')]
  const sayP = $('.jr-say')
  const ans = $('.jr-ans')
  const endBox = $('.jr-end')
  const sr = $('.jr-sr')
  const tm = new Time()
  const S: State = left && performance.now() - left.at < 500 ? left.s : fresh()
  left = null

  // ------------------------------------------------ what moves
  let W = 0
  let H = 0
  let o: Hold = hold(1, 1)
  let h = S.on ? 1 : 0
  let dr = 0
  let lid = 0
  let shut = 0
  let sit = 0
  let down = S.down ? 1 : 0
  let eve = 0
  let signK = 1
  let sink = 0
  let blind = S.blind
  let swing = 0
  let swingV = 0
  let waveT = 0
  let step = 0
  let clock = 0
  const pull = [0, 0, 0]
  let P: Pt = S.on ? [...SEAT] : [...HANG]
  let onK = S.on ? 1 : 0
  let held = false
  let aim = 0
  let walk = 0
  let busy = false
  let asleep = false
  let away = false

  // ------------------------------------------------ Neide, who has the other end
  let talk = 0
  let quietAt = 0
  const say = (k: Say, stay = false) => {
    const me = ++talk
    if (!S.said.includes(k)) S.said.push(k)
    const t = SAY[k][L]
    const slow = S.on && !reduced
    // with the ring on her words still come, one at a time
    sayP.innerHTML = `<b>${T.neide[L]}</b> <span class="sr-only">${esc(t)}</span><span aria-hidden="true">${t.split(' ').map((w, i) => `<i style="--d:${slow ? (i * 0.27).toFixed(2) : 0}s;--r:${(((i * 37) % 7) - 3) * 0.9}">${esc(w)}</i>`).join(' ')}</span>`
    sayP.classList.add('is-on')
    const read = 2600 + t.length * 58 + (slow ? t.split(' ').length * 270 : 0)
    quietAt = performance.now() + read * 0.72
    void voice(`714.${k}`, { through: 'far', vol: S.on ? 0.6 : 1, rate: S.on ? 0.9 : 1 }).then((v) => {
      if (tm.dead) return v.stop()
      tm.also(tm.wait(Math.max(read, v.on ? v.seconds * 1000 + 900 : 0)).then(() => void (me === talk && !stay && sayP.classList.remove('is-on'))))
    })
  }
  /** Once, and only into a silence. */
  const aside = (k: Say) => !S.said.includes(k) && performance.now() > quietAt && (say(k), true)
  const tell = (t: string) => (sr.textContent = t)

  // ------------------------------------------------ the ring
  let hum: (() => void) | null = null
  const clockS = loop('relogio', 0.24)
  const setOn = (v: boolean, by: 'me' | 'neide' = 'me') => {
    if (S.on === v) return
    S.on = v
    root.classList.toggle('is-on', v)
    ringB.setAttribute('aria-label', (v ? T.take : T.put)[L])
    ringB.setAttribute('aria-pressed', String(v))
    note({ f: v ? 1320 : 1760, to: v ? 1240 : 1900, type: 'triangle', dur: v ? 0.5 : 0.7, vol: 0.05, attack: 0.004 })
    note({ f: v ? 2640 : 3520, type: 'sine', dur: 0.35, vol: 0.02, attack: 0.004 })
    if (!v) S.rest = by === 'neide'
    clockS.set(v ? 0.05 : 0.24, v ? 2 : 0.5)
    hum?.()
    hum = v ? bed((c, to, noise) => {
      const [n, f, a, b, q] = [noise(), c.createBiquadFilter(), c.createGain(), c.createOscillator(), c.createGain()]
      f.type = 'lowpass'
      f.frequency.value = 210
      a.gain.value = 0.05
      b.frequency.value = 58
      q.gain.value = 0.05
      n.connect(f).connect(a).connect(to)
      b.connect(q).connect(to)
      n.start()
      b.start()
      return { nodes: [n, b] }
    }) : null
    if (by === 'me') {
      help.ok()
      tell((v ? T.isOn : T.isOff)[L])
      if (v) aside('on')
      else if (S.st === 'go' && S.z > 0.5) away = true
    }
    if (S.st === 'ask') {
      letters()
      if (!v && by === 'me') say('ask', true)
    }
    kick()
  }
  let slide: { a: Pt; k: number; t: number } | null = null
  const settle = () => ((slide = { a: [...P], k: onK, t: 0 }), kick())
  const toggle = () => {
    if (asleep || S.st === 'end') return
    setOn(!S.on)
    settle()
  }
  const local = (e: PointerEvent): Pt => {
    const b = stage.getBoundingClientRect()
    return into(o, e.clientX - b.left, e.clientY - b.top)
  }
  const TIP: Pt = [155, 78]
  /** How near the finger it is, 0..1. */
  const nearF = ([x, y]: Pt) => {
    const [a, b] = [TIP[0] - SEAT[0], TIP[1] - SEAT[1]]
    const k = lim(((x - SEAT[0]) * a + (y - SEAT[1]) * b) / (a * a + b * b), 0, 1.15)
    return lim(1.5 - Math.hypot(x - SEAT[0] - a * k, y - SEAT[1] - b * k) / 30)
  }
  let grab: { id: number; dx: number; dy: number; x: number; y: number; moved: boolean } | null = null
  ringB.addEventListener('pointerdown', (e) => {
    if (asleep || S.st === 'end' || e.button > 0) return
    const [x, y] = local(e)
    grab = { id: e.pointerId, dx: P[0] - x, dy: P[1] - y, x: e.clientX, y: e.clientY, moved: false }
    ringB.setPointerCapture(e.pointerId)
  })
  ringB.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return
    if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 6) return
    if (asleep) return void (grab = null)
    grab.moved = held = true
    slide = null
    const [x, y] = local(e)
    P = [x + grab.dx, y + grab.dy]
    aim = nearF(P)
    onK = ease(aim)
    // the shield ends when it leaves the finger, before anybody lets go of it
    if (S.on && aim <= 0) setOn(false)
    kick()
  })
  const drop = (e: PointerEvent, ok: boolean) => {
    if (!grab || e.pointerId !== grab.id) return
    const { moved } = grab
    grab = null
    held = false
    if (!moved) return ok ? toggle() : undefined
    if (aim > 0.3) setOn(true)
    else setOn(false)
    aim = 0
    settle()
  }
  ringB.addEventListener('pointerup', (e) => drop(e, true))
  ringB.addEventListener('pointercancel', (e) => drop(e, false))
  ringB.addEventListener('click', (e) => e.detail === 0 && toggle())

  // ------------------------------------------------ walking
  const go = (d: number) => {
    if (walk === d) return
    walk = d
    if (d) stage.classList.add('is-out'), help.ok()
    kick()
  }
  walkB.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return
    if (e.pointerType === 'mouse') walkB.setPointerCapture(e.pointerId)
    if (e.pointerType === 'touch') swipe = { y: e.clientY, t: performance.now(), top: window.scrollY, on: false }
    go(1)
  })
  // a finger that stays walks, however much it trembles; one that flicks at once turns the page
  let swipe: { y: number; t: number; top: number; on: boolean } | null = null
  walkB.addEventListener('pointermove', (e) => {
    if (!swipe) return
    const d = swipe.y - e.clientY
    if (!swipe.on && Math.abs(d) > 14 && performance.now() - swipe.t < 260) (swipe.on = true), go(0)
    if (swipe.on) window.scrollTo(0, swipe.top + d)
  })
  for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture', 'blur'] as const) walkB.addEventListener(n, () => {
    go(0)
    const w = swipe
    swipe = null
    if (!w?.on) return
    const behavior = reduced ? 'auto' : 'smooth'
    if (window.scrollY > w.top + 30) root.querySelector('.sp-file')?.scrollIntoView({ behavior })
    else window.scrollTo({ top: 0, behavior })
  })
  stage.addEventListener('contextmenu', (e) => e.preventDefault())
  // a screen reader sends one click: that is a few steps
  walkB.addEventListener('click', (e) => {
    if (e.detail !== 0) return
    go(1)
    tm.also(tm.wait(1300).then(() => go(0)))
  })
  const mine = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement
    return !t.closest('input, select, textarea, dialog, .mn-p, .sp-top') && window.scrollY < H * 0.4 && !e.ctrlKey && !e.metaKey && !e.altKey
  }
  const key = (e: KeyboardEvent) => {
    if (!mine(e) || S.st !== 'go') return
    const f = e.key === 'ArrowUp' || (e.target === walkB && (e.key === ' ' || e.key === 'Enter'))
    const b = e.key === 'ArrowDown' && S.z > 0.01
    if (!f && !b) return
    e.preventDefault()
    go(f ? 1 : -1)
  }
  const keyUp = (e: KeyboardEvent) => ['ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(e.key) && go(0)
  const lost = () => go(0)
  addEventListener('keydown', key)
  addEventListener('keyup', keyUp)
  addEventListener('blur', lost)

  // ------------------------------------------------ the sign
  const wave = async () => {
    busy = true
    tell(T.order[L].replace('{o}', WAVE[L]))
    await tm.wait(350)
    waveT = 0.001
    sfx('tecido', { vol: 0.25, pan: 0.1 })
    kick()
    await tm.wait(reduced ? 900 : 1750)
    waveT = 0
    S.waved = true
    say('wave')
    // and it thinks of something else
    await tm.frames((dt) => ((signK -= dt * 3), kick(), signK <= 0))
    signK = 0
    busy = false
    await tm.wait(500)
    await tm.frames((dt) => ((signK += dt * 3), kick(), signK >= 1))
    signK = 1
  }
  let backs = 0
  const back = async () => {
    busy = true
    backs++
    tell(T.order[L].replace('{o}', BACK[L]))
    const quiet = performance.now() < quietAt
    if (away && !S.said.includes('gone')) say('gone')
    else if (backs === 1 && !quiet) say('back')
    away = false
    await tm.wait(420)
    // whoever puts the ring on halfway stops obeying halfway
    await tm.frames((dt) => {
      S.z = Math.max(0, S.z - dt * 0.27)
      steps(dt * 0.27)
      kick()
      return S.z <= 0 || S.on
    })
    busy = false
    if (S.z > 0.02) return
    help.miss()
    if (!S.on && !S.said.includes('ring')) {
      // the first time only teaches: she says what happened, then what is on the thumb
      const silence = () => tm.wait(Math.max(600, quietAt - performance.now()))
      await silence()
      if (!S.said.includes('back') && !S.on) say('back'), await silence()
      await tm.wait(900)
      if (!S.on && S.st === 'go') say('ring')
    } else if (S.slept && S.slept < 3 && !S.said.includes('late')) {
      await tm.wait(5200)
      if (S.st === 'go' && !S.on) say('late')
    }
  }
  const steps = (d: number) => {
    step += d
    if (step < 0.092) return
    step = 0
    sfx('passo-madeira', { vol: S.on ? 0.2 : 0.3, rate: S.on ? 0.82 : 1, pan: (Math.random() - 0.5) * 0.3 })
  }

  // ------------------------------------------------ the armchair
  const sleep = async () => {
    asleep = busy = true
    grab = null
    held = false
    go(0)
    P = [...SEAT]
    onK = 1
    aim = 0
    sfx('cadeira', { vol: 0.35, pan: -0.2 })
    tell(T.asleep[L])
    sayP.classList.remove('is-on')
    talk++
    const [z0, l0] = [S.z, lid]
    let t = 0
    await tm.frames((dt) => {
      t = Math.min(1, t + dt / 1.9)
      S.z = mix(z0, 0.82, ease(t))
      sit = ease(t)
      shut = mix(l0, 1, ease(t))
      kick()
      return t >= 1
    })
    root.classList.add('is-asleep')
    S.waved = true
    await tm.wait(2700)
    // the only thing that wakes anybody
    sfx('tecido', { vol: 0.4, pan: 0.3 })
    setOn(false, 'neide')
    P = [...HANG]
    onK = 0
    swingV = 9
    dr = h = 0
    S.slept++
    if (S.frog) S.frog = false, S.lost = true, setNote('714.frog', true)
    await tm.wait(420)
    root.classList.remove('is-asleep')
    t = 0
    await tm.frames((dt) => {
      t = Math.min(1, t + dt / 0.9)
      shut = 1 - ease(t)
      sit = 1 - ease(t)
      kick()
      return t >= 1
    })
    asleep = false
    say(S.slept === 1 ? 'slept' : S.lost && S.said.includes('late') && !S.said.includes('frog') ? 'frog' : 'late')
    if (S.st === 'ask') tm.also(tm.wait(5200).then(() => void (S.st === 'ask' && say('ask', true))))
    await tm.wait(1500)
    busy = false
    kick()
  }

  // ------------------------------------------------ the cords
  const draw3 = async (i: number) => {
    if (busy || down || S.st !== 'go') return
    busy = true
    const c = S.order[i]
    await tm.frames((dt) => ((pull[i] = Math.min(1, pull[i] + dt * 3)), kick(), pull[i] >= 1))
    if (c === 'red') {
      sfx('corrente', { vol: 0.25, pan: 0.3 })
      sfx('tecido', { vol: 0.5, pan: -0.1, at: 0.1 })
      S.down = true
      await tm.frames((dt) => ((down = Math.min(1, down + dt * (reduced ? 5 : 1.5))), kick(), down >= 1))
      hush({ f: 260, to: 90, dur: 0.35, vol: 0.12 })
      await tm.wait(500)
      busy = false
      ask()
      return
    }
    if (c === 'blue') {
      sfx('sino-mao', { vol: 0.35, pan: 0.4 })
      cap(x('a small bell', 'uma campainha'), 0.4)
      say('bell')
    } else {
      sfx('corrente', { vol: 0.35, pan: 0.6 })
      const to = S.blind ? 0 : 1
      S.blind = to
      say('blind')
      tm.also(tm.frames((dt) => ((blind = lim(blind + (to ? 1 : -1) * dt * 1.8)), kick(), blind === to)))
    }
    help.miss()
    await tm.frames((dt) => ((pull[i] = Math.max(0, pull[i] - dt * 3.5)), kick(), pull[i] <= 0))
    busy = false
  }
  cordB.forEach((b, i) => {
    let from: { y: number; id: number } | null = null
    b.addEventListener('pointerdown', (e) => {
      if (busy || e.button > 0) return
      from = { y: e.clientY, id: e.pointerId }
      b.setPointerCapture(e.pointerId)
    })
    b.addEventListener('pointermove', (e) => {
      if (!from || busy) return
      const e1 = eye(W, H, S.z, sit)
      pull[i] = lim((e.clientY - from.y) / (ballAt(e1, i, 1)[1] - ballAt(e1, i)[1]))
      kick()
    })
    const end = (e: PointerEvent, ok: boolean) => {
      if (!from) return
      const d = e.clientY - from.y
      from = null
      if (ok && (Math.abs(d) < 8 || pull[i] > 0.5)) return tm.also(draw3(i))
      tm.also(tm.frames((dt) => ((pull[i] = Math.max(0, pull[i] - dt * 4)), kick(), pull[i] <= 0)))
    }
    b.addEventListener('pointerup', (e) => end(e, true))
    b.addEventListener('pointercancel', (e) => end(e, false))
    b.addEventListener('click', (e) => e.detail === 0 && tm.also(draw3(i)))
  })

  const nameCords = () => cordB.forEach((b, i) => b.setAttribute('aria-label', T.cord[L].replace('{c}', COLOURS[S.order[i]][L])))
  nameCords()

  // ------------------------------------------------ a question anybody can answer
  let thinking = 0
  /** A word takes the same time to come in any language: longer than most people stay awake. */
  const WORD = 13
  let shown = ''
  const words = mixUp<Colour>(['red', 'blue', 'yellow'])
  const letters = () => {
    if (S.st !== 'ask') return
    const part = words.map((c) => COLOURS[c][L].slice(0, S.on ? Math.floor((thinking / WORD) * COLOURS[c][L].length) : 99))
    if (part.join() + S.on === shown) return
    shown = part.join() + S.on
    ;[...ans.querySelectorAll('button')].forEach((b, i) => {
      const w = COLOURS[words[i]][L]
      const all = part[i] === w
      b.querySelector('span')!.textContent = part[i] + (all ? '' : '…')
      b.setAttribute('aria-label', all ? w : T.coming[L])
      b.classList.toggle('is-half', !all)
    })
  }
  const ask = () => {
    S.st = 'ask'
    root.dataset.st = 'ask'
    thinking = 0
    shown = ''
    ans.innerHTML = words.map(() => '<button type="button"><span></span></button>').join('')
    ans.hidden = false
    ;[...ans.children].forEach((b, i) => b.addEventListener('click', () => {
      if (S.st !== 'ask' || asleep) return
      if (b.classList.contains('is-half')) return say('slow')
      if (words[i] !== 'red') return say('again', true)
      tm.also(finish())
    }))
    letters()
    say('ask', true)
    if (keyed) (ans.firstElementChild as HTMLElement).focus({ preventScroll: true })
    kick()
  }

  const finish = async () => {
    S.st = 'end'
    busy = true
    ans.hidden = true
    setOn(false)
    settle()
    say('red')
    await tm.wait(3600)
    let t = 0
    const z0 = S.z
    await tm.frames((dt) => {
      t = Math.min(1, t + dt / (reduced ? 0.3 : 2.6))
      eve = ease(t)
      sink = ease(t * 1.4)
      S.z = mix(z0, 0.42, ease(t))
      kick()
      return t >= 1
    })
    sfx('cadeira', { vol: 0.25, pan: -0.1 })
    showEnd()
  }
  const showEnd = () => {
    // from here on nothing moves
    busy = false
    root.dataset.st = 'end'
    talk++
    sayP.classList.remove('is-on')
    setNote('714.done', { at: Date.now(), slept: S.slept })
    endBox.innerHTML = `<h2>${T.endH[L]}</h2><p>${esc((S.rest ? T.endB : T.endA)[L])}</p>${S.lost && !S.said.includes('frog') ? `<p class="jr-nd"><b>${T.neide[L]}</b> ${esc(SAY.frog[L])}</p>` : ''}<button type="button">${T.up[L]}</button>`
    endBox.hidden = false
    endBox.querySelector('button')!.onclick = () => {
      Object.assign(S, fresh())
      nameCords()
      h = dr = lid = shut = sit = down = eve = sink = blind = waveT = backs = 0
      signK = 1
      pull.fill(0)
      P = [...HANG]
      onK = 0
      busy = false
      endBox.hidden = true
      root.dataset.st = 'go'
      stage.classList.remove('is-out')
      sfx('cadeira', { vol: 0.3 })
      say('in')
      kick()
      walkB.focus({ preventScroll: true })
    }
    focusEnd(endBox)
  }

  // ------------------------------------------------ one frame
  let raf = 0
  let then = 0
  let last = 0
  let seen = true
  let boxes = ''
  const kick = () => {
    if (raf || tm.dead || !seen) return
    then = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const frame = (now: number) => {
    raf = 0
    if (tm.dead) return
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    clock += dt
    let more = false
    if (walk && !busy && S.st === 'go') {
      const v = (S.on ? HEAVY : mix(CLEAR, HEAVY, h)) * dt * walk
      const z = lim(S.z + v)
      steps(Math.abs(z - S.z))
      S.z = z
      more = true
    }
    // the head clears in moments; it took longer than that to fill
    const to = S.on ? mix(0.6, 1, dr) : 0
    if (h !== to && !asleep) {
      h = S.on ? Math.min(to, h + dt * 0.75) : Math.max(0, h - dt * 0.95)
      more = true
    }
    if (!asleep) {
      dr = lim(dr + (S.on ? dt / AWAKE : -dt / 2.5))
      const nod = S.on && !reduced ? Math.max(0, Math.sin(clock * mix(1.1, 1.7, dr)) - 0.72) / 0.28 : 0
      const want = S.on ? lim(ease((dr - 0.1) / 0.9) * 0.5 + nod * nod * mix(0.12, 0.42, dr)) : 0
      lid += (want - lid) * Math.min(1, dt * 7)
      if (lid < 0.004 && !S.on) lid = 0
      if (lid || dr) more = true
    } else lid = shut
    if (shut && !asleep) shut = 0
    if (slide) {
      slide.t = Math.min(1, slide.t + dt / 0.24)
      const [k, b] = [ease(slide.t), S.on ? SEAT : HANG]
      P = [mix(slide.a[0], b[0], k), mix(slide.a[1], b[1], k)]
      onK = mix(slide.k, S.on ? 1 : 0, k)
      if (slide.t >= 1) slide = null, (swingV += S.on ? 0 : 5)
      more = true
    }
    // it hangs, so it swings a little when the hand moves
    if (!reduced && !S.on && !held && !slide) {
      swingV += (-swing * 42 - swingV * 2.6 + (walk ? Math.sin(clock * 8.5) * 26 : 0)) * dt
      swing += swingV * dt
      if (Math.abs(swing) > 0.05 || Math.abs(swingV) > 0.3) more = true
      else swing = swingV = 0
    }
    if (waveT) (waveT += dt), (more = true)
    if (S.st === 'ask') {
      if (S.on) (thinking += dt), (more = true)
      else thinking = 0
      letters()
      if (S.on && thinking > 5) aside('slow')
    }
    if (!busy && S.st === 'go') {
      if (!S.on && h < 0.3 && !held) {
        if (S.z >= 0.5 && !S.waved && S.z < 0.66) tm.also(wave())
        else if (S.z >= 0.64 && signK >= 1) tm.also(back())
      }
      // while nobody can read it, it thinks of something else
      if (S.on && h > 0.55 && S.z > 0.55) S.waved = true
      if (S.on && h > 0.55 && S.z > 0.5 && !S.blurred) (S.blurred = true), tell(T.blur[L])
      if (S.on && S.z > 0.5 && S.said.includes('on')) aside('fear')
      else if (S.on && dr > 0.62) aside('chair')
    }
    if (S.on && dr >= 1 && !asleep && !busy && !held) tm.also(sleep())
    // jade on its own does not need sixty pictures a second
    if (now - last > (S.on && !walk && !held && !slide && !busy ? 32 : 0)) (last = now), paint()
    if (more || S.on || busy || held) raf ||= requestAnimationFrame(frame)
    else paint()
  }
  const paint = () => {
    const dpr = cv.width / W
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const read = ease((S.z - 0.36) / 0.1) * signK
    const calmH = reduced ? h : lim(h + Math.sin(clock * 0.9) * 0.03 * h)
    const bob = walk && !reduced && !busy ? Math.sin(clock * (S.on ? 4 : 8.5)) * (S.on ? 3 : 4) : 0
    room(g, W, H, { z: S.z, h: calmH, lid, sit, sign: (S.waved ? BACK : WAVE)[L], read, down, cords: S.order.map((c, i) => ({ c, pull: pull[i] })), frog: S.frog, blind, eve })
    o = hold(W, H)
    // afraid of the thing on the wall
    const fear = S.on && !reduced ? h * ease((S.z - 0.35) / 0.4) * (1 - down) : 0
    o.y += bob + h * o.s * 14 + sink * o.s * 380 + sit * o.s * 40
    o.x += fear * Math.sin(clock * 15) * 0.9
    if (waveT && !held) o.r = reduced ? 0.12 : Math.sin(waveT * 8.6) * 0.17 * ease(waveT * 3) * ease((1.75 - waveT) * 3)
    const rp: Pt = [P[0] + (S.on || held ? 0 : swing), P[1]]
    if (sink < 1) hand(g, o, { ring: rp, on: onK, held, aim: held && !S.on ? aim : 0, h: calmH, bare: S.st === 'end' && eve > 0.5 })
    lids(g, W, H, lid)
    place(rp)
  }
  /** The buttons follow the picture. */
  const place = (rp: Pt) => {
    const [rx, ry] = out(o, ...rp)
    ringB.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) translate(-50%, -50%)`
    const e = eye(W, H, S.z, sit)
    const can = S.st === 'go' && !S.down && !asleep && S.on && S.z > AT_CORDS
    cordB.forEach((b, i) => {
      const [x, y, r] = ballAt(e, i, pull[i])
      if (can) b.style.transform = `translate(${x.toFixed(1)}px, ${(y - r * 0.4).toFixed(1)}px) translate(-50%, -50%)`
    })
    const now = `${can}|${asleep}|${S.st}|${lid > 0.05}|${S.z > 0.97}`
    if (now === boxes) return
    boxes = now
    cordB.forEach((b) => (b.hidden = !can))
    ringB.hidden = asleep || S.st === 'end'
    walkB.disabled = asleep || S.st !== 'go'
    root.classList.toggle('is-lid', lid > 0.05)
    stage.classList.toggle('is-near', S.z > 0.97)
  }

  const size = () => {
    const b = stage.getBoundingClientRect()
    if (!b.width) return
    W = b.width
    H = b.height
    const dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.5)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    const e = eye(W, H, 1)
    const w = Math.min(64, ballAt(e, 1)[0] - ballAt(e, 0)[0])
    stage.style.setProperty('--cw', `${Math.max(44, Math.floor(w))}px`)
    paint()
  }

  // ------------------------------------------------ whoever has stopped
  const help = stuck((n) => {
    if (S.st === 'ask') return say(S.on ? 'slow' : 'ask', true)
    if (S.on) return
    say(n % 2 ? 'in' : S.said.includes('back') || S.said.includes('gone') ? (S.slept ? 'late' : 'ring') : 'in')
  }, { after: 18, times: 6, when: () => !asleep && !busy && S.st !== 'end' })

  let keyed = false
  const byKey = (e: KeyboardEvent) => (keyed = keyed || e.key === 'Tab' || e.key.startsWith('Arrow'))
  addEventListener('keydown', byKey)
  const io = new IntersectionObserver((en) => {
    seen = en[en.length - 1].isIntersecting
    if (seen) kick()
    else cancelAnimationFrame(raf), (raf = 0), go(0)
  })
  io.observe(stage)
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  size()
  void document.fonts.load('900 40px Archivo').then(() => !tm.dead && W && paint())

  // where a change of language found it
  root.dataset.st = S.st
  root.classList.toggle('is-on', S.on)
  if (S.z > 0) stage.classList.add('is-out')
  ringB.setAttribute('aria-label', (S.on ? T.take : T.put)[L])
  ringB.setAttribute('aria-pressed', String(S.on))
  if (S.st === 'end') {
    eve = sink = down = 1
    S.z = 0.42
    showEnd()
    paint()
  } else if (S.down) ask()
  else tm.also(ctx.entered.then(() => tm.wait(700)).then(() => { if (S.z === 0 && S.st === 'go') say('in') }))
  kick()

  ctx.onEnd(() => {
    // nobody is ever left asleep
    left = { at: performance.now(), s: { ...S, on: asleep ? false : S.on, z: asleep ? 0 : S.z } }
    tm.stop()
    cancelAnimationFrame(raf)
    help.stop()
    ro.disconnect()
    io.disconnect()
    clockS.stop()
    hum?.()
    removeEventListener('keydown', key)
    removeEventListener('keydown', byKey)
    removeEventListener('keyup', keyUp)
    removeEventListener('blur', lost)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '714',
    body: (L) => `<section class="jr" aria-labelledby="jr-h">
      <canvas class="jr-cv" aria-hidden="true"></canvas>
      <button type="button" class="jr-walk" aria-label="${T.walkA[L]}"><span aria-hidden="true"><svg viewBox="0 0 60 34"><path d="M6 18 30 6l24 12M6 30l24-12 24 12"/></svg>${T.walk[L]}</span></button>
      ${[0, 1, 2].map(() => '<button type="button" class="jr-cord" hidden></button>').join('')}
      <button type="button" class="jr-ring"></button>
      <div class="jr-top">
        <h1 id="jr-h"><span>SCP-714</span> ${T.h[L]}</h1>
        <p class="jr-say" role="status"></p>
        <div class="jr-ans" hidden></div>
      </div>
      <p class="jr-four" aria-hidden="true">${T.sleep[L]}</p>
      <div class="jr-end" hidden></div>
      <p class="jr-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, to, noise) => {
      const [n, f, a] = [noise(), c.createBiquadFilter(), c.createGain()]
      f.type = 'bandpass'
      f.frequency.value = 420
      f.Q.value = 0.5
      a.gain.value = 0.012
      n.connect(f).connect(a).connect(to)
      n.start()
      return { nodes: [n] }
    },
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
