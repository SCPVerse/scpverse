// SCP-1678: a second London, one kilometre under the first. The picture is a cut through both, and the visitor has one verb:
// hold the light. Held, it goes down the rope, shows the street and walks; let go, it hides whoever carries it. Each lamp
// lit is further from Parliament and comes out worse, and the outline of the house above falls and fits the house below.
import './scp1678.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { GONE, Time } from '../scene-time'
import { HEAD, LAMP_DX, SITES } from './scp1678-city'
import { HATCH, makeScene, type Look } from './scp1678-scene'
import { ABOUT, CAP, CONTAIN, HERE, OURS, SAY, T, WARN, WHO, type Say } from './scp1678-lines'

type St = 'top' | 'arr' | 'walk' | 'back' | 'left' | 'end'
/** For a change of language or of calm mode, which build the page again. */
let kept: { at: number; st: St; d: number; wx: number; lit: number[]; calm: number; passed: boolean } | null = null
const LAST = SITES[5]
const EDGE = LAST - 118

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => main.querySelector<E>(s)!
  const cv = $<HTMLCanvasElement>('.ul-cv')
  const hand = $<HTMLButtonElement>('.ul-hand')
  const sayEl = $('.ul-say')
  const tip = $('.ul-tip')
  const tag = $('.ul-tag')
  const veil = $('.ul-veil')
  const time = new Time()
  const scene = makeScene(cv, L === 'en' ? 'BANK' : 'BANCO', '1 km')
  let nights = Math.max(0, Number(getNote<{ n?: number } | null>('1678', null)?.n) || 0)
  let st: St = 'top'
  const v: Look = { d: 0, strip: 0, cam: 290, wx: HATCH, dir: 1, step: 0, fx: HATCH + 40, fy: -96, hand: 0, lit: [0, 0, 0, 0, 0, 0], drop: [-1, -1, -1, -1, -1, -1], talk: false, pat: null, left: 0, home: false, breath: 0, calm: reduced }
  let b = scene.size()

  // ---------------------------------------------------------------- words
  let turn = 0
  /** The house the words on screen are about, once they have had their time. */
  let about = -1
  const show = (k: Say | null) => {
    const l = k && SAY[k]
    v.talk = !!l && l.who === 'pa'
    sayEl.classList.toggle('is-on', !!l)
    if (!l) return
    const who = WHO[l.who]
    sayEl.dataset.who = l.who
    sayEl.innerHTML = `${who ? `<b>${esc(who[L])}</b> ` : ''}<span>${esc(l.t[L])}</span>`
  }
  /** One voice at a time. A new list takes the place of the old one. The last line stays on. */
  async function tell(...keys: Say[]) {
    const me = ++turn
    about = -1
    try {
      for (const k of keys) {
        const l = SAY[k]
        if (l.who === 'pa') note({ f: 392, dur: 0.5, vol: 0.05, attack: 0.02 }), note({ f: 330, dur: 0.7, vol: 0.05, at: 0.32, attack: 0.02 })
        else if (l.who === 'radio') hush({ f: 2400, q: 1.2, dur: 0.12, vol: 0.05 })
        show(k)
        wake()
        const start = performance.now()
        const line = l.who ? await voice(`1678.${k}`, { through: l.who === 'pa' ? 'pa' : 'radio' }) : null
        if (me !== turn || time.dead) return
        if (line?.on) await Promise.race([line.done, time.wait(line.seconds * 1000 + 600)])
        await time.wait(Math.max(line?.on ? 500 : 0, 1500 + l.t[L].length * 52 - (performance.now() - start)))
        if (me !== turn) return
      }
      about = [...'01234'].findIndex((i) => keys.at(-1) === `h${i}`)
      v.talk = false
      wake()
    } catch (e) { if (e !== GONE) throw e }
  }

  // ---------------------------------------------------------------- hands
  const ptr = { on: false, x: 0, y: 0, touch: false }
  const keys = { l: false, r: false, up: false }
  let byKey = false
  let latch = -1
  let ready = 0
  const held = () => ptr.on || keys.l || keys.r || keys.up
  const at = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    ptr.x = e.clientX - r.left
    ptr.y = e.clientY - r.top - (ptr.touch ? 58 : 0)
  }
  const letGo = () => { ptr.on = keys.l = keys.r = keys.up = false; wake() }
  hand.addEventListener('pointerdown', (e) => {
    if (e.button) return
    ptr.touch = e.pointerType !== 'mouse'
    ptr.on = true
    byKey = false
    hand.setPointerCapture(e.pointerId)
    at(e)
    press()
  })
  hand.addEventListener('pointermove', (e) => { if (ptr.on) at(e), wake() })
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) hand.addEventListener(k, () => { if (ptr.on) ptr.on = false, wake() })
  hand.addEventListener('contextmenu', (e) => e.preventDefault())
  const KEY: Record<string, 'l' | 'r' | 'up'> = { ArrowLeft: 'l', ArrowRight: 'r', ' ': 'up', Enter: 'up', ArrowUp: 'up' }
  const keyOf = (e: KeyboardEvent) => (st === 'top' && e.key === 'ArrowDown' ? 'up' : KEY[e.key])
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== hand && e.target !== document.body && e.target !== main) return
    if (e.ctrlKey || e.metaKey || e.altKey || st === 'end' || st === 'left') return
    const k = keyOf(e)
    if (!k || (st === 'top' && k !== 'up')) return
    e.preventDefault()
    if (e.repeat) return
    byKey = true
    keys[k] = true
    press()
  }
  const offKey = (e: KeyboardEvent) => { const k = e.key === 'ArrowDown' ? 'up' : KEY[e.key]; if (k && keys[k]) keys[k] = false, wake() }
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', offKey)
  window.addEventListener('blur', letGo)
  document.addEventListener('visibilitychange', letGo)
  function press() {
    root.classList.add('is-in')
    air()
    if (st === 'top' && reduced) {
      // no sliding: each press is another stretch of rope, and the picture changes by fading
      cv.classList.remove('is-cut'); void cv.offsetWidth; cv.classList.add('is-cut')
      v.d = Math.min(1, v.d + 0.25)
      sfx('corrente', { vol: 0.3 })
      if (v.d >= 1) land()
    }
    tips()
    wake()
  }
  let walked = false
  function tips() {
    const t = st === 'top' ? (reduced ? T.press[L] : held() ? '' : T.hold[L]) : st === 'walk' && !walked ? (byKey ? T.key[L] : T.walk[L]) : ''
    tip.textContent = t
    tip.classList.toggle('is-on', !!t)
    const p = scene.box()
    const x = p.W / 2 + ((st === 'top' ? HATCH : v.wx) - v.cam) * p.u
    tip.style.left = `${Math.max(14, Math.min(p.W - 14 - tip.offsetWidth, x - (p.tall ? 34 : 40)))}px`
    tip.style.top = `${st === 'top' ? p.G0 + 84 * p.u + (v.d > 0 ? 40 : 0) : p.gy - 176 * p.u}px`
  }

  // ---------------------------------------------------------------- sound of the place
  const layers: Layer[] = []
  let deep: Layer | null = null
  function air() {
    if (layers.length) return
    const wind = loop('vento', st === 'top' ? 0.14 : 0.06, { rate: 0.8 })
    deep = loop('goteira', st === 'top' ? 0 : 0.16)
    layers.push(wind, deep)
  }

  // ---------------------------------------------------------------- events
  function land() {
    st = 'arr'
    deep?.set(0.16, 1)
    sfx('passo-concreto', { vol: 0.5 })
    ptr.on = false
    v.wx = HATCH
    if (reduced) v.strip = 1
    place()
    root.classList.add('is-low')
    void tell('arrive', 'post')
  }
  let later: Say[] = []
  let during: number[] = []
  const lit = (i: number) => {
    v.lit[i] = 1
    v.drop[i] = 0
    snd.ok()
    const more: Partial<Record<number, Say>> = { 1: 'eyes', 3: 'map', 4: 'far' }
    const say = [`h${i}` as Say, ...(more[i] ? [more[i]!] : [])]
    // with a guard on the way, the house can wait
    if (round === 'call' || round === 'come') later = say, during.push(i)
    else void tell(...say)
  }
  // the round of the guard, near the bank
  let round: 'no' | 'call' | 'come' | 'done' = 'no'
  let caught = 0
  let boots = 0
  async function call() {
    round = 'call'
    later = []
    during = []
    const quick = caught > 0
    void tell('bank', 'hide')
    try {
      await time.wait(quick ? 1800 : 3600)
      if (st !== 'walk') return
      for (let i = 0; i < 2; i++) for (let k = 0; k < 7; k++) note({ f: k % 2 ? 2140 : 2010, type: 'triangle', dur: 0.09, vol: 0.022, at: i * 0.75 + k * 0.07, pan: 0.6, attack: 0.02 })
      cap(CAP.whistle, 0.6)
      const p = scene.box()
      v.pat = { x: Math.max(v.wx + 460, v.cam + p.W / 2 / p.u + 90), k: 0 }
      round = 'come'
      show('hide')
      wake()
    } catch (e) { if (e !== GONE) throw e }
  }
  async function walkBack() {
    st = 'back'
    caught++
    latch = -1
    letGo()
    veil.classList.add('is-on')
    try {
      await time.wait(reduced ? 200 : 700)
      sfx('passo-concreto', { vol: 0.5 }); sfx('passo-concreto', { vol: 0.4, at: 0.5 }); sfx('trinco', { vol: 0.5, at: 1 })
      v.pat = null
      round = 'no'
      v.wx = HATCH - 40
      v.dir = 1
      v.hand = 0
      // whatever was lit with the guard on the way is put out again
      for (const i of [2, ...during]) v.lit[i] = 0, v.drop[i] = -1
      // and a lamp that was only catching goes back to cold, or it could never be lit again
      v.lit = v.lit.map((k) => (k < 1 ? 0 : 1))
      during = []
      v.cam = aim()
      wake()
      await time.wait(1100)
      veil.classList.remove('is-on')
      st = 'walk'
      void tell('caught')
    } catch (e) { if (e !== GONE) throw e }
  }
  async function leave() {
    st = 'left'
    root.classList.add('is-left')
    v.left = v.wx + v.dir * 26
    v.home = true
    v.dir = -1
    v.step = 0
    v.hand = 0
    v.fy = -30
    letGo()
    sfx('metal', { vol: 0.25, rate: 0.7 })
    try {
      show(null)
      turn++
      await time.wait(1300)
      cap(CAP.bell)
      for (let i = 0; i < 4; i++) sfx('sino-grande', { vol: 0.34, rate: 0.8, at: i * 1.7 })
      void tell('hour')
      // back along the lamps, to where the rope is
      const from = v.cam
      const start = v.wx
      if (reduced) {
        await time.wait(3600)
        for (const c of [SITES[2], 290]) {
          cv.classList.remove('is-cut'); void cv.offsetWidth; cv.classList.add('is-cut')
          v.cam = c
          v.wx = c === 290 ? HATCH : c - 60
          wake()
          await time.wait(1500)
        }
      } else {
        let t = 0
        await time.wait(900)
        await time.frames((dt) => {
          t += dt / 11
          const k = Math.min(1, t)
          const e = k < 0.12 ? (k * k) / 0.2112 : k > 0.88 ? 1 - ((1 - k) * (1 - k)) / 0.2112 : (k - 0.06) / 0.88
          const was = Math.floor(v.step / Math.PI)
          v.cam = from + (290 - from) * e
          const x = start + (HATCH - start) * e
          v.step += (v.wx - x) * 0.036
          v.wx = x
          if (Math.floor(v.step / Math.PI) !== was) sfx('passo-concreto', { vol: 0.1 })
          scene.paint(v)
          return k >= 1
        })
        await time.wait(700)
      }
      finish()
    } catch (e) { if (e !== GONE) throw e }
  }
  function finish(again = false) {
    st = 'end'
    turn++
    show(null)
    v.cam = 290
    v.wx = HATCH
    v.step = 0
    v.home = true
    if (!again) {
      nights++
      setNote('1678', { n: nights })
      record('scp-1678', nights)
      sfx('papel', { vol: 0.5 })
    }
    root.classList.add('is-left', 'is-end')
    tag.hidden = false
    hand.disabled = true
    if (!again) focusEnd(tag)
    tips()
    wake()
  }
  function restart() {
    turn++
    Object.assign(v, { d: 0, strip: 0, cam: 290, wx: HATCH, dir: 1, hand: 0, lit: [0, 0, 0, 0, 0, 0], drop: [-1, -1, -1, -1, -1, -1], pat: null, left: 0, home: false, talk: false })
    said5 = false
    st = 'top'; round = 'no'; later = []; caught = 0; ready = 0; latch = -1; walked = false; nudged = false
    tag.hidden = true
    hand.disabled = false
    root.classList.remove('is-low', 'is-left', 'is-end', 'is-in')
    $('.ul-sub').textContent = T.back[L]
    deep?.set(0, 1)
    show(null)
    place()
    hand.focus({ preventScroll: true })
    wake()
  }
  $('.ul-again').addEventListener('click', restart)

  // ---------------------------------------------------------------- time
  let nudged = false
  const near = () => SITES.findIndex((s, i) => i < 5 && Math.abs(s + LAMP_DX - v.wx) < 150)
  /** Where the picture wants to be, never so far that the visitor goes out of it. */
  function aim() {
    const { W, u } = scene.box()
    const room = W / 2 / u - 46
    return Math.max(v.wx - room, Math.min(v.wx + room, goal()))
  }
  function goal() {
    const p = scene.box()
    const n = near()
    if (v.wx > LAST - 240) return LAST - (p.tall ? 34 : 60)
    if (n >= 0) return SITES[n] - (p.tall ? 14 : 30)
    return Math.max(290, v.wx + (p.tall ? 50 : 100))
  }
  /** True while there is something left to move. */
  function step(dt: number): boolean {
    let busy = false
    if (st === 'top') {
      if (held() && !reduced) {
        const was = v.d
        v.d = Math.min(1, v.d + dt / 6.8)
        if (Math.floor(v.d * 11) !== Math.floor(was * 11)) sfx('corrente', { vol: 0.2, rate: 0.9 + Math.random() * 0.1 })
        if (v.d >= 1) land()
        busy = true
      }
      root.classList.toggle('is-in', v.d > 0.02)
      return busy
    }
    if (st === 'arr') {
      v.strip = Math.min(1, v.strip + dt / 1.5)
      if (v.strip >= 1) { st = 'walk'; tips() }
      return true
    }
    if (st !== 'walk') { v.hand = Math.max(0, v.hand - dt * 6); return st === 'back' && v.hand > 0 }

    const p = scene.box()
    const on = held()
    const h0 = v.hand
    v.hand = on ? Math.min(1, v.hand + dt * 6) : Math.max(0, v.hand - dt * 5)
    if (h0 !== v.hand || on) busy = true
    let tx = v.fx
    let ty = v.fy
    let speed = 0
    if (ptr.on) {
      tx = v.cam + (ptr.x - p.W / 2) / p.u
      ty = Math.max(-205, Math.min(-16, (ptr.y - p.gy) / p.u))
      const dx = tx - v.wx
      if (Math.abs(dx) > 6) v.dir = Math.sign(dx)
      if (Math.abs(dx) > 52) speed = Math.sign(dx) * Math.min(175, (Math.abs(dx) - 52) * 3)
      tx = v.wx + Math.max(-128, Math.min(128, dx))
    } else if (on) {
      const way = (keys.r ? 1 : 0) - (keys.l ? 1 : 0)
      if (way) v.dir = way
      speed = way * 170
      tx = v.wx + v.dir * 40
      ty = -98
    } else { tx = v.wx + v.dir * 40; ty = -60 }
    // the flame finds the lamp when it is close
    if (on && latch < 0) {
      const i = SITES.findIndex((s, i) => i < 5 && v.lit[i] === 0 && (keys.up ? Math.abs(s + LAMP_DX - v.wx) < 120 : ptr.on && Math.abs(s + LAMP_DX - tx) < 40 && Math.abs(HEAD + 4 - ty) < 50))
      if (i >= 0) {
        latch = i
        hush({ f: 5200, to: 3400, q: 0.8, dur: 0.9, vol: 0.045, attack: 0.05 })
        cap(CAP.gas)
      }
    }
    if (latch >= 0) {
      tx = SITES[latch] + LAMP_DX
      ty = HEAD + 6
      // up to the foot of the lamp, so that the whole house is in the picture
      const foot = tx + (v.wx < tx ? -44 : 44)
      speed = Math.abs(foot - v.wx) > 6 ? Math.sign(foot - v.wx) * 190 : 0
      if (Math.abs(v.fx - tx) < 12) v.lit[latch] = Math.min(1, v.lit[latch] + dt / 0.5)
      busy = true
      if (v.lit[latch] >= 1) {
        note({ f: 523 - latch * 38, dur: 1.4, vol: 0.05, type: 'triangle', attack: 0.03 })
        note({ f: (523 - latch * 38) * (1.5 + latch * 0.022), dur: 1.6, vol: 0.03, at: 0.08, attack: 0.05 })
        const i = latch
        latch = -1
        lit(i)
      }
    }
    // whoever has just lit a lamp looks at the house before walking on
    if (latch < 0 && v.drop.some((t) => t >= 0 && t < 2.2)) speed *= 0.4
    if (speed) {
      const was = Math.floor(v.step / Math.PI)
      v.wx = Math.max(70, Math.min(EDGE, v.wx + speed * dt))
      v.step += Math.abs(speed) * dt * 0.055
      if (Math.floor(v.step / Math.PI) !== was) sfx('passo-concreto', { vol: 0.16 })
      if (!walked && Math.abs(v.wx - HATCH) > 40) { walked = true; tips() }
    } else if (!on) v.step *= 0.8
    // 1:1 with the hand, quick to catch up with a latch or a key
    const q = ptr.on && latch < 0 ? 1 : 1 - Math.exp(-dt * 16)
    v.fx += (tx - v.fx) * q
    v.fy += (ty - v.fy) * q
    if (Math.abs(tx - v.fx) > 0.5) busy = true
    const c = aim() - v.cam
    if (Math.abs(c) > 0.4) { v.cam += c * (1 - Math.exp(-dt * 2.8)); busy = true }
    for (let i = 0; i < 6; i++) if (v.drop[i] >= 0 && v.drop[i] < 3.5) { v.drop[i] += dt; busy = true }
    // somebody has to say that lamps can be lit
    if (!nudged && v.wx > SITES[0] - 270 && !v.lit.some(Boolean)) { nudged = true; void tell('lamp') }

    // a line about one house does not follow the light to the next
    if (about >= 0 && Math.abs(v.wx - SITES[about]) > 330) (about = -1), show(null)

    // the bank
    if (round === 'no' && v.wx > 1130 && v.wx < 1700) void call()
    if (round === 'come' && v.pat) {
      busy = true
      const gap = v.pat.x - v.wx
      const lightUp = v.hand > 0.35
      const stop = lightUp && caught >= 2 && gap < 250 && gap > 0
      v.pat.k = gap < -330 ? Math.max(0, v.pat.k - dt) : Math.min(1, v.pat.k + dt * 1.4)
      if (!stop) v.pat.x -= dt * (gap < 0 ? 135 : lightUp ? 128 : 104)
      boots += dt
      if (boots > 0.62 && !stop) {
        boots = 0
        sfx('passo-concreto', { vol: Math.max(0.05, 0.42 - Math.abs(gap) / 900), rate: 0.72, pan: Math.max(-1, Math.min(1, gap / 300)) })
      }
      if (gap < 300 && gap + dt * 128 >= 300) cap(CAP.steps, 0.6)
      if (lightUp && gap < 120 && gap > -90) void walkBack()
      else if (gap < -330 && v.pat.k <= 0) { v.pat = null; round = 'done'; void tell('past', ...later); later = [] }
    }
    // the last house
    if (v.wx > LAST - 210 && !said5) { said5 = true; void tell('h5') }
    ready = said5 && v.wx > LAST - 230 ? ready + (on ? dt : 0) : 0
    if (said5 && ready > 0.7 && !on && v.wx > LAST - 230) void leave()
    return busy
  }
  let said5 = false
  let running = false
  let moved = 0
  function wake() {
    moved = performance.now()
    if (running || time.dead) return
    running = true
    time.also(time.frames((dt) => {
      const busy = step(dt)
      scene.paint(v)
      if (busy) return false
      running = false
      return true
    }))
  }
  // flames breathe, slowly, a few pictures a second; twelve seconds after the last hand they rest
  if (!reduced) {
    const id = window.setInterval(() => {
      if (document.hidden || running || !(v.left || v.lit.some(Boolean)) || window.scrollY > innerHeight * 0.8 || performance.now() - moved > 12000) return
      v.breath = 0.5 + 0.5 * Math.sin(performance.now() / 900)
      scene.paint(v)
    }, 160)
    ctx.onEnd(() => clearInterval(id))
  }

  function place() {
    const p = scene.box()
    const top = st === 'top' ? p.G0 - 150 * p.u : p.cutB
    hand.style.top = `${Math.max(66, top)}px`
    hand.style.height = `${(st === 'top' ? p.H - 60 : p.gy + 14) - Math.max(66, top)}px`
    main.style.setProperty('--gy', `${p.gy}px`)
    main.style.setProperty('--g0', `${p.G0}px`)
    main.style.setProperty('--cb', `${p.cutB}px`)
    tips()
  }
  const fit = () => {
    const [w, h] = [cv.clientWidth, cv.clientHeight]
    if (w === b.W && h === b.H) return
    b = scene.size()
    if (st !== 'top') v.cam = st === 'end' || st === 'left' ? v.cam : aim()
    place()
    scene.paint(v)
  }
  const ro = new ResizeObserver(fit)
  ro.observe(cv)

  const snd = stuck((n) => {
    if (st === 'top') return void tip.classList.add('is-wave')
    if (st !== 'walk') return
    if (round === 'come') return void tell('hide')
    if (v.wx > LAST - 230) return void tell('h5')
    walked = false
    tips()
    void tell(v.lit.some(Boolean) ? 'map' : n ? 'post' : 'lamp')
  }, { after: 22, times: 4, when: () => (st === 'top' || st === 'walk') && !held() })

  // ---------------------------------------------------------------- coming in
  if (kept && Date.now() - kept.at < 1500) {
    st = kept.st === 'top' ? 'top' : kept.st === 'end' ? 'end' : 'walk'
    v.d = st === 'top' ? kept.d : 1
    v.strip = st === 'top' ? 0 : 1
    v.wx = kept.wx
    v.lit = kept.lit.map((k) => (k >= 1 ? 1 : 0))
    caught = kept.calm
    round = kept.passed ? 'done' : 'no'
    nudged = v.lit.some(Boolean)
    if (st !== 'top') root.classList.add('is-low', 'is-in'), (v.cam = aim())
    if (st === 'end') v.left = EDGE + 26, finish(true)
  }
  kept = null
  if (nights) $('.ul-sub').textContent = T.back[L]
  place()
  scene.paint(v)
  // the sign over the bank and the metres are written with the site's own letters
  void document.fonts.ready.then(() => { if (!time.dead) b = scene.size(), place(), scene.paint(v) })

  ctx.onEnd(() => {
    kept = { at: Date.now(), st: st === 'left' ? 'end' : st, d: v.d, wx: v.wx, lit: v.lit, calm: caught, passed: round === 'done' }
    time.stop()
    snd.stop()
    ro.disconnect()
    layers.forEach((l) => l.stop(0.4))
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('keyup', offKey)
    window.removeEventListener('blur', letGo)
    document.removeEventListener('visibilitychange', letGo)
  })
}

export function view() {
  setHere(...HERE)
  return scpPage({
    id: '1678',
    body: (L) => `<section class="ul">
      <canvas class="ul-cv" aria-hidden="true"></canvas>
      <div class="ul-head"><h1>${T.h1[L]}</h1><p class="ul-sub">${esc(T.sub[L])}</p></div>
      <button type="button" class="ul-hand" aria-label="${esc(T.stage[L])}"></button>
      <span class="ul-tip" aria-hidden="true"></span>
      <p class="ul-say" aria-live="polite"></p>
      <div class="ul-tag" hidden>
        <h2>${esc(T.bed[L])}</h2><p>${esc(T.bedFor[L])}</p>
        <p class="ul-name"><span>${esc(T.bedName[L])}</span><i></i></p>
        <p class="ul-up">${esc(T.bedUp[L])}</p>
        <button type="button" class="ul-again">${esc(T.again[L])}</button>
      </div>
      <div class="ul-veil" aria-hidden="true"></div>
    </section>`,
    mount,
    file: { contain: CONTAIN, about: ABOUT },
    ours: OURS,
    warn: WARN,
  })
}
