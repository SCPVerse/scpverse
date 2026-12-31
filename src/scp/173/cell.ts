// The playable cell: the statue moves only when you are not looking.
import { gsap } from 'gsap'
import { cellSvg, cleanerSvg, CAM_H, DIRT, doorSvg, place, VP } from './statue'
import { fill, getLang, t } from '../../i18n'
import { grantClearance, hasClearance } from './clearance'
import { CAMERA_GOAL, GOAL, X, type Mode } from './modes'
import { cap } from '../../ui/captions'
import { shareCard } from '../../ui/share'
import { record } from '../../ui/game'
import { stuck } from '../../ui/here'
import { ballast, blinkSound, heartbeat, hush, note, scrape, setLight, setTension } from '../../audio/sound'
import { reader, sounds } from '../../audio/page-sounds'
import { variant } from '../../variants'

const STEPS = [4.8, 4.1, 3.5, 2.9, 2.4, 1.9, 1.5, 1.15, 0.85]
const EYE_MS = 7600
/** Player 2's eyes, a little drier so the two bars never keep step. */
const EYE2_MS = 6400
/** With nobody looking, the statue takes another step this often. */
const CREEP_MS = 900

/** Nobody is looking: both pairs of eyes are shut, or the light is out. */
type Reason = 'blink' | 'creep' | 'light'
/** You are not looking. The other pair of eyes may be. */
type Away = 'scroll' | 'tab' | 'window' | 'mouse' | 'face'

// Taste variations (see src/variants.ts).
const LIGHT = variant('light', ['a', 'b', 'c'] as const, 'b')
const SCRAPE = variant('scrape', ['a', 'b', 'c'] as const, 'b')
const TAB_TITLE = variant('tabtitle', ['a', 'b', 'c'] as const, 'a')
// 22: a = past the empty meter your eyes strain: the screen closes in and the view drifts. Keeping the
//     pointer (or a finger) on the statue's head holds the strain back; off it, the blink comes fast.
//     b = the forced blink comes as soon as the meter is empty (the first slice)
const STARE = variant('stare', ['a', 'b'] as const, 'a')
const BEST_KEY = 'scpverse.173.best'
const loadBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

// Where the statue stood, kept between visits (item 30).
const SAVE_KEY = 'scpverse.173.cell'
const GONE_MS = 90_000
interface Saved {
  step: number
  lateral: number
  blinks: number
  path: [number, number][]
  at: number
}
const loadSaved = (): Saved | null => {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const v = JSON.parse(raw) as Saved
    return Number.isInteger(v.step) && v.step >= 0 && v.step < STEPS.length ? v : null
  } catch {
    return null
  }
}
const pan = (lateral: number) => Math.max(-0.85, Math.min(0.85, lateral * 2.4))

export interface CellUi {
  scene: HTMLElement
  meter: HTMLElement
  distance: HTMLElement
  message: HTMLElement
  live: HTMLElement
  blinkButton: HTMLButtonElement
  endCard: HTMLElement
  retry: HTMLButtonElement
  rule: HTMLElement
  report: HTMLElement | null
  reportId: HTMLElement | null
  mate: HTMLElement
  mateBar: HTMLElement
  mateSay: HTMLElement
  mateButton: HTMLButtonElement
  save: HTMLButtonElement
  /** The way out: the corridor, with the door locked again. */
  out: HTMLElement
  outAgain: HTMLButtonElement
}

export function mountCell(ui: CellUi, reduced: boolean, mode: Mode = 'mate') {
  const x = () => X[getLang()]
  const finePointer = matchMedia('(pointer: fine)').matches
  /** The smallest phones, and phones on their side, have room for one sentence at a time. */
  const small = matchMedia('(max-width: 359px), (orientation: landscape) and (max-height: 480px)').matches
  ui.scene.insertAdjacentHTML('afterbegin', cellSvg())
  const svg = ui.scene.querySelector('svg') as SVGSVGElement
  svg.insertAdjacentHTML('afterend', cleanerSvg())
  const crew = ui.scene.querySelector('.cleaner-svg') as SVGSVGElement
  const cleaner = crew.querySelector('.cleaner') as SVGGElement
  const cleanerWrap = crew.querySelector('.cleaner-m') as SVGGElement
  const cleanerMop = crew.querySelector('.cl-mop') as SVGGElement
  const maskPos = crew.querySelector('.mask-pos') as SVGGElement
  const dirt = [...svg.querySelectorAll<SVGGElement>('.dirt')]
  const pos = svg.querySelector('.statue-pos') as SVGGElement
  const scratches = svg.querySelector('.scratches') as SVGGElement
  const dark = ui.scene.querySelector('.cell-dark') as HTMLElement
  const lidT = ui.scene.querySelector('.cell-lid-t') as HTMLElement
  const lidB = ui.scene.querySelector('.cell-lid-b') as HTMLElement

  // ?step=n jumps ahead (used for review captures).
  const forced = new URLSearchParams(location.search).get('step')
  const saved = forced === null ? loadSaved() : null
  let step = forced !== null ? Math.max(0, Math.min(STEPS.length - 1, Number(forced) || 0)) : (saved?.step ?? 0)
  let lateral = saved?.lateral ?? 0.18
  let path: [number, number][] = saved?.path?.length ? saved.path : [[step, lateral]]
  const goneLong = !!saved && saved.step > 0 && Date.now() - saved.at > GONE_MS
  let eyes = 1 // 1 open .. 0 must blink
  let closed = false
  let closedAt = 0
  let won = false
  // the second pair of eyes: the agent (mate) or player 2 (two)
  let mateShut = false
  let mateEyes = 1
  let mateNext = 0
  let mateTold = false
  let mateHeld = false
  let mateTurn = 0 // blinks the agent has taken this shift
  let warnAt = -1
  const advice: number[] = [] // advice the agent holds until they are looking and have nothing to warn about
  let holds = 0 // times the agent has answered your blink
  let heldAt = 0 // which line they say when they held it while you were away
  let mateOpenAt = 0
  let dark0 = false // the light is out right now
  let blindSince = 0
  let creepAt = 0
  // ?shift=12 makes the shift 12 s long, for tests: no record is kept.
  const testShift = Number(new URLSearchParams(location.search).get('shift')) * 1000 || 0
  const goalMs = () => testShift || (camera ? CAMERA_GOAL : GOAL[mode])
  const blind = () => closed && mateShut
  let blinks = saved?.blinks ?? 0
  let vigil = 0 // ms spent watching with somebody's eyes open
  let clean = 0 // 0..1: how much of the floor is done. Nothing on the page says it in numbers.
  let stretch = 0 // ms since the last blink, while looking
  let best = loadBest()
  let strain = 0
  let stung = false // told that your eyes burn, this time
  let awayCount = 0
  let cleared = hasClearance()
  // where the pointer is, for the stare challenge (22)
  let px = -1
  let py = -1
  let touching = false
  const statueEl = () => pos.querySelector('.statue') as SVGGElement | null
  const onHead = () => {
    const g = statueEl()
    if (!g || px < 0) return false
    const r = g.getBoundingClientRect()
    const pad = 16
    return px > r.left - pad && px < r.right + pad && py > r.top - pad && py < r.top + r.height * 0.34
  }
  const track = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && !touching) return
    px = e.clientX
    py = e.clientY
  }
  const touchOn = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    touching = true
    px = e.clientX
    py = e.clientY
  }
  const touchOff = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    touching = false
    px = py = -1
  }
  ui.scene.addEventListener('pointermove', track)
  ui.scene.addEventListener('pointerdown', touchOn)
  ui.scene.addEventListener('pointerup', touchOff)
  ui.scene.addEventListener('pointercancel', touchOff)
  ui.scene.addEventListener('pointerleave', () => {
    if (!touching) px = py = -1
  })
  const sway = (k: number, now: number) => {
    if (reduced) return
    const a = k * 16
    const x = Math.sin(now / 610) * a + Math.sin(now / 237) * a * 0.35
    const y = Math.cos(now / 830) * a * 0.6 + Math.sin(now / 311) * a * 0.25
    svg.style.transform = crew.style.transform = k ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` : ''
  }
  const strainEl = document.createElement('div')
  strainEl.className = 'cell-strain'
  strainEl.setAttribute('aria-hidden', 'true')
  ui.scene.append(strainEl)
  let running = false
  let ended = false
  let away: Away | null = null
  // While you are away the other pair of eyes is the only one on it, and it walks once at most.
  let awayAt = 0
  let walked: 'eyes' | 'light' | null = null // what let it walk in this absence
  let owed: 'end' | { from: number } | null = null // a step nobody was there to hear: told on the way back
  let inView = true
  let tabHidden = document.hidden
  let windowBlurred = false
  let mouseOut = false
  // Item 35: with the camera on, your real eyes drive the blink and your face leaving the frame counts as looking away.
  let camera = false
  // the camera calibration holds the light failures, so the statue cannot move while you shut your eyes on request
  let paused = false
  let faceLost = false
  const baseTitle = () => t().meta.title173
  // reading the settings panel (the rules live there) stops everything: it is not looking away
  const reading = () => !!document.querySelector('.mn-p:not([hidden])')
  const looking = () => !reading() && inView && !tabHidden && !windowBlurred && !mouseOut && !faceLost
  let last = performance.now()
  let raf = 0
  let lightTimer = 0
  let beatTimer = 0
  let msgTimer = 0
  let msgUntil = 0
  const timers: number[] = []

  const render = () => {
    const p = place(STEPS[step], lateral)
    pos.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.s.toFixed(4)})`)
    maskPos.setAttribute('transform', pos.getAttribute('transform')!)
    ui.distance.textContent = STEPS[step].toFixed(1)
    setTension(step / (STEPS.length - 1))
    ui.scene.setAttribute('aria-label', fill(t().scp173.sceneLabel, { distance: STEPS[step].toFixed(1) }))
    ui.scene.dataset.step = String(step)
  }

  const say = (text: string, ms = 1700) => {
    if (small) gsap.to(ui.rule, { opacity: 0, duration: 0.15, overwrite: true })
    msgUntil = performance.now() + ms
    ui.message.textContent = text
    // The live region carries the distance too, so each move reads differently.
    ui.live.textContent = `${text} ${STEPS[step].toFixed(1)} m`
    ui.message.classList.add('is-on')
    clearTimeout(msgTimer)
    msgTimer = window.setTimeout(() => ui.message.classList.remove('is-on'), ms)
  }

  const save = () => {
    if (forced !== null) return // review captures never overwrite a real visit
    try {
      if (ended || step === 0) localStorage.removeItem(SAVE_KEY)
      else localStorage.setItem(SAVE_KEY, JSON.stringify({ step, lateral, blinks, path, at: Date.now() } satisfies Saved))
    } catch {
      // Storage blocked: the cell simply starts over next time.
    }
  }

  const scratch = (from: number, fromLat: number, to: number, toLat: number) => {
    const a = place(STEPS[from], fromLat)
    const b = place(STEPS[to], toLat)
    for (const off of [-46, 42]) {
      const j = () => (Math.random() - 0.5) * 6
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      l.setAttribute('d', `M ${a.x + off * a.s + j()} ${a.y + j()} L ${b.x + off * b.s + j()} ${b.y + j()}`)
      l.setAttribute('class', 'scratch')
      scratches.append(l)
    }
  }

  /** One step closer. Returns where it came from. */
  const advance = () => {
    const from = lateral
    step++
    // It drifts toward the centre line as it closes in.
    lateral = (Math.random() - 0.5) * 0.7 * (1 - step / STEPS.length) + (step % 2 ? -0.08 : 0.08)
    path.push([step, lateral])
    return from
  }
  const slide = () => {
    const from = advance()
    scratch(step - 1, from, step, lateral)
    render()
    save()
    return from
  }
  const drag = (from: number) => {
    scrape(0.35 + (step / STEPS.length) * 0.6, pan(from), pan(lateral), SCRAPE)
    cap({ en: X.en.cc.scrape, 'pt-BR': X['pt-BR'].cc.scrape }, pan(lateral))
  }
  /** You are here and nobody sees it. */
  const move = (reason: Reason) => {
    if (ended) return
    if (reason === 'blink') help.miss()
    if (step >= STEPS.length - 1) {
      end()
      return
    }
    drag(slide())
    const msg = { blink: x().both, creep: x().keep, light: t().scp173.lightFailed }[reason]
    timers.push(window.setTimeout(() => say(msg), 260))
  }
  /** Where you were, and what happened to the eyes that stayed. */
  const sayWalked = (cause: Away) => {
    const m = t().scp173
    const you = { scroll: m.lookedAway, tab: m.tabAway, window: m.windowAway, mouse: m.mouseAway, face: m.faceAway }[cause]
    say(`${you} ${walked === 'light' ? m.lightFailed : x().alone[mode]}`, 3400)
  }
  /** You are away and the eyes that stayed do not see it either. */
  const walkAway = (why: 'eyes' | 'light') => {
    walked = why
    const seen = !looking() && inView && !tabHidden // the cell is still on the screen
    if (step >= STEPS.length - 1) {
      if (seen) end()
      else owed = 'end'
      return
    }
    const from = slide()
    if (!seen) owed = { from }
    else {
      drag(from)
      sayWalked(away!)
    }
  }

  // ---------------------------------------------------------------- eyes
  const closeEyes = () => {
    if (closed || ended || !running) return
    closed = true
    closedAt = performance.now()
    if (stretch > best && stretch > 1500 && forced === null) {
      best = stretch
      try {
        localStorage.setItem(BEST_KEY, String(Math.round(best)))
      } catch {
        // storage blocked: the record lives for this visit only
      }
    }
    stretch = 0
    strain = 0
    strainEl.style.opacity = '0'
    sway(0, 0)
    blinkSound()
    if (mode === 'mate' && !mateShut && !mateTold && holds < 3 && vigil > 3000) tell('hold', holds++ % x().say.hold.length)
    ui.blinkButton.classList.add('is-held')
    ui.scene.classList.add('is-shut')
    gsap.killTweensOf([lidT, lidB])
    if (reduced) {
      gsap.to([lidT, lidB], { opacity: 1, duration: 0.12 })
    } else {
      gsap.to(lidT, { yPercent: 0, duration: 0.09, ease: 'power2.in' })
      gsap.to(lidB, { yPercent: 0, duration: 0.09, ease: 'power2.in' })
    }
  }
  const openEyes = () => {
    if (!closed) return
    const held = performance.now() - closedAt
    const wait = Math.max(0, 140 - held)
    timers.push(
      window.setTimeout(() => {
        closed = false
        blinks++
        eyes = 1
        ui.blinkButton.classList.remove('is-held')
        ui.scene.classList.remove('is-shut')
        if (reduced) gsap.to([lidT, lidB], { opacity: 0, duration: 0.2 })
        else {
          gsap.to(lidT, { yPercent: -100, duration: 0.2, ease: 'power2.out' })
          gsap.to(lidB, { yPercent: 100, duration: 0.2, ease: 'power2.out' })
        }
      }, wait),
    )
  }
  const forcedBlink = () => {
    closeEyes()
    timers.push(window.setTimeout(openEyes, 450))
  }

  // ---------------------------------------------------------------- light failures
  const scheduleLight = () => {
    if (reduced) return
    lightTimer = window.setTimeout(failLight, 12_000 + Math.random() * 9000)
  }
  const failLight = () => {
    if (!running || ended || !looking() || paused) {
      scheduleLight()
      return
    }
    // Every pattern stays under 3 flashes a second, with at least 8 s of steady light after.
    // J1: the tube hums and dims once before it goes, so the dark can be planned for
    ballast()
    cap({ en: X.en.cc.hum, 'pt-BR': X['pt-BR'].cc.hum })
    say(x().warn)
    ui.scene.classList.add('is-hum')
    at(1500, () => {
      ui.scene.classList.remove('is-hum')
      if (running && !ended) goDark()
    })
    scheduleLight()
  }
  const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
  const off = (o = 0.93) => {
    dark.style.opacity = String(o)
    setLight(false)
  }
  const on = () => {
    dark.style.opacity = '0'
    dark0 = false
    setLight(true)
  }
  // one step per blackout. Eyes already shut were charged for it by the loop.
  const darkMove = () => {
    if (!running || ended || paused) return
    if (!looking()) {
      // the eyes that stayed are open and see nothing
      if (away && !walked && !reading()) walkAway('light')
      return
    }
    if (mode === 'mate' && !mateShut) tell('dark')
    if (blind() && performance.now() - blindSince > 95) return
    move('light')
    creepAt = performance.now() + CREEP_MS
  }
  const goDark = () => {
    dark0 = true
    ballast()
    if (LIGHT === 'a') {
      // a: two short drops in ~320 ms
      off()
      at(70, on)
      at(140, () => off())
      at(210, darkMove)
      at(330, on)
    } else if (LIGHT === 'b') {
      // b: a stutter, then a full blackout of almost half a second
      off(0.6)
      at(60, on)
      at(260, () => off(0.97))
      at(330, darkMove)
      at(900, on)
    } else {
      // c: a brownout that sags, holds and comes back
      gsap.to(dark, { opacity: 0.88, duration: 0.35, ease: 'power2.in', onComplete: () => setLight(false) })
      at(520, darkMove)
      at(900, () => {
        dark0 = false
        setLight(true)
        gsap.to(dark, { opacity: 0, duration: 0.25, ease: 'power2.out' })
      })
    }
  }

  // ---------------------------------------------------------------- the second pair of eyes (J2, A15)
  let sayTimer = 0
  const some = (n: number) => Math.floor(Math.random() * n)
  const agent = reader()
  /** What the agent says, written and spoken: 173.start, 173.warn2... `silent` runs when there is no recording. */
  const tell = (k: keyof ReturnType<typeof x>['say'], i = 0, ms = 2200, silent?: () => void) => {
    const line = x().say[k]
    const one = typeof line === 'string'
    ui.mateSay.textContent = one ? line : line[i]
    agent.read([one ? `173.${k}` : `173.${k}${i}`], { vol: 0.85, silent })
    ui.mateSay.classList.add('is-on')
    clearTimeout(sayTimer)
    sayTimer = window.setTimeout(() => ui.mateSay.classList.remove('is-on'), ms)
  }
  /** Said out loud before every blink, as the procedure asks: a voice through a mask, the words, and the caption. */
  const warn = (i: number) => {
    tell('warn', i, 2200, () => {
      note({ f: 176, to: 158, type: 'triangle', dur: 0.13, vol: 0.05, attack: 0.02 })
      note({ f: 150, to: 124, type: 'triangle', dur: 0.2, vol: 0.05, at: 0.17, attack: 0.02 })
    })
    cap({ en: X.en.cc.agent.replace('{s}', X.en.say.warn[i]), 'pt-BR': X['pt-BR'].cc.agent.replace('{s}', X['pt-BR'].say.warn[i]) })
  }
  const mateClose = () => {
    if (mateShut || ended || !running) return
    mateShut = true
    ui.mate.classList.add('is-shut')
    ui.mateButton.classList.add('is-held')
  }
  const mateOpen = () => {
    if (!mateShut) return
    mateShut = false
    mateEyes = 1
    ui.mate.classList.remove('is-shut')
    ui.mateButton.classList.remove('is-held')
  }
  const planMate = (now: number) => {
    // the agent tires: gaps shrink from about 8 s to about 4.5 s over the shift
    // The first blink of the shift is theirs, and early, so that it can be watched before it has to be done.
    const tired = clean
    mateNext = mateTurn ? now + 6500 - tired * 2600 + Math.random() * 2600 : now + 5400
    mateTold = false
  }
  const lead = () => 1500 - clean * 400
  const nextWarn = () => (mateTurn ? (warnAt = (warnAt + 1 + some(3)) % 4) : 0)
  const paintMate = () => {
    ui.mateBar.style.transform = `scaleX(${mateEyes.toFixed(4)})`
    ui.mateBar.parentElement!.classList.toggle('is-low', mateEyes < 0.25)
  }
  /**
   * You are away. Whoever stayed keeps their own rhythm, and it walks only if they blink or the light goes.
   * Worked out from times and not from frames: a hidden tab has no frames, so one call may cover minutes.
   */
  const alone = (now: number) => {
    if (!walked && !mateShut) {
      let due = mateNext
      if (mode === 'mate') {
        if (!mateNext) planMate(last)
        due = mateNext
        // still said before blinking. With the cell off the screen nobody hears it, so it is said again on the way back
        if (!mateTold && now >= due - lead() && now < due && inView && !tabHidden && !looking()) {
          mateTold = true
          warn(nextWarn())
        }
      } else {
        due = last + mateEyes * EYE2_MS
        mateEyes = Math.max(0, mateEyes - Math.max(0, now - last) / EYE2_MS)
        paintMate()
      }
      if (now >= due) {
        mateClose()
        mateOpenAt = due + (mode === 'mate' ? 1000 + Math.random() * 400 : 450)
        blindSince = due
        creepAt = Math.max(due + 95, creepAt)
      }
    }
    if (mateShut) {
      if (!blindSince) {
        blindSince = last
        creepAt = Math.max(last + 95, creepAt)
      }
      const until = mateHeld ? now : Math.min(now, mateOpenAt)
      if (!walked && !paused && until >= creepAt) {
        creepAt = until + CREEP_MS
        walkAway('eyes')
      }
      if (!ended && !mateHeld && now >= mateOpenAt) {
        mateOpen()
        if (mode === 'mate') planMate(now)
        else paintMate()
      }
    }
    if (!mateShut) blindSince = 0
    last = now
  }
  /** You are looking again. */
  const back = (now: number) => {
    alone(now)
    const cause = away
    away = null
    if (ended || !cause) return
    if (owed === 'end') {
      owed = null
      end()
    } else if (walked) {
      if (owed) drag(owed.from)
      owed = null
      sayWalked(cause)
      if (mode === 'mate' && !mateShut) planMate(now) // that blink is behind them
    } else if (now - awayAt > 800 && !mateShut && !mateTold) {
      if (mode === 'two') say(x().heldTwo, 2600)
      else {
        mateNext = Math.max(mateNext, now + 2400 + lead())
        tell('held', heldAt++ % x().say.held.length)
      }
    }
  }
  const mateTick = (now: number, dt: number) => {
    if (mode === 'mate') {
      if (!mateNext) planMate(now)
      if (mateShut) {
        if (now >= mateOpenAt) {
          mateOpen()
          if (mateTurn++) tell('back', some(x().say.back.length))
          else tell('first', 0, 3200)
          planMate(now)
        }
      } else {
        if (advice.length && !mateTold && mateNext - now > 2600 && !ui.mateSay.classList.contains('is-on')) {
          tell('help', advice.shift()!, 4600)
        }
        if (!mateTold && now >= mateNext - lead()) {
          mateTold = true
          mateNext = now + lead()
          warn(nextWarn())
        }
        if (now >= mateNext) {
          mateClose()
          mateOpenAt = now + 1000 + Math.random() * 400
        }
      }
    } else {
      if (!mateShut) {
        mateEyes = Math.max(0, mateEyes - dt / EYE2_MS)
        if (mateEyes === 0) {
          mateClose()
          mateOpenAt = now + 450
        }
      } else if (!mateHeld && now >= mateOpenAt) mateOpen()
      paintMate()
    }
  }

  // ---------------------------------------------------------------- the third person: the floor is the clock
  const help = stuck((n) => (mode === 'mate' ? advice.push(n) : say(x().help2, 4200)), {
    after: 22, times: 2, when: () => running && !ended && !camera && looking(),
  })
  let mopAt = 0
  let mopCap = -1
  let foot = 0
  const heard = sounds()
  const { play } = heard
  /** Somebody's boots on the concrete, one step after another. */
  const steps = (n: number, from: number, gap: number, vol: number, side: number, fade = 1) => {
    for (let i = 0; i < n; i++) play('passo-concreto', { vol: vol * fade ** i, at: from + i * gap * (0.94 + Math.random() * 0.12), pan: side * (1 - i / n), rate: 0.94 })
  }
  let toldFloor = 0
  const spot = (i: number) => {
    const d = DIRT[Math.min(i, DIRT.length - 1)]
    const m = (d.y - VP.y) / (CAM_H * 100) // pixels per centimetre at that depth
    const side = d.x > 800 ? -1 : 1 // stays out of the middle, on whichever side is nearer the wall
    return { x: d.x - side * 92 * m, y: d.y + 2, m, side }
  }
  const paintFloor = (now: number) => {
    const at = clean * DIRT.length
    const i = Math.min(DIRT.length - 1, Math.floor(at))
    const k = at - i
    const walk = 0.14
    const a = spot(Math.max(0, i - 1))
    const b = spot(i)
    const w = i && !reduced ? Math.min(1, k / walk) : 1
    const e = w * w * (3 - 2 * w)
    const work = w === 1 && running && !ended
    const px = a.x + (b.x - a.x) * e
    const py = a.y + (b.y - a.y) * e
    const m = a.m + (b.m - a.m) * e
    const side = w < 1 ? Math.sign(b.x - a.x) || b.side : b.side
    const bob = w < 1 ? Math.abs(Math.sin(now / 170)) * -3 : 0
    cleaner.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${(m * side).toFixed(3)} ${m.toFixed(3)}) translate(0 ${bob.toFixed(1)})`)
    cleanerMop.setAttribute('transform', `rotate(${(reduced || !work || blind() || dark0 ? 0 : Math.sin(now / 430) * 7).toFixed(2)} 50 -112)`)
    const front = place(STEPS[step], lateral).y > py
    cleanerWrap.setAttribute('mask', front ? 'url(#m-statue)' : 'none')
    dirt.forEach((g, n) => {
      const gone = Math.max(0, Math.min(1, n < i ? 1 : n > i ? 0 : (k - walk) / (1 - walk)))
      // in steps, so the concrete is repainted a few times per stain and not every frame
      const q = Math.round(gone * 10) / 10
      if (g.dataset.q === String(q)) return
      g.dataset.q = String(q)
      ;(g.children[0] as SVGElement).style.opacity = String(0.78 * (1 - q))
      ;(g.children[1] as SVGElement).style.opacity = String(n < i - 1 ? 0 : 0.2 * Math.sin(q * Math.PI * 0.8))
    })
    // one step each time the body comes down, on the way to the next stain
    const down = Math.floor(now / (170 * Math.PI))
    if (w < 1 && down !== foot && running && !ended && !dark0 && !blind() && looking()) play('passo-concreto', { vol: 0.1, pan: (px - 800) / 700 })
    foot = down
    if (work && now > mopAt && !reduced) {
      mopAt = now + 1351
      if (mopCap !== i) {
        mopCap = i
        if (now > msgUntil) cap({ en: X.en.cc.mop, 'pt-BR': X['pt-BR'].cc.mop }, (px - 800) / 700)
      }
      // the mop is heard while it moves, and while you are there to hear it
      if (!dark0 && !blind() && looking()) {
        hush({ f: 900, to: 420, q: 0.8, dur: 0.5, vol: 0.028, attack: 0.14, pan: (px - 800) / 700 })
        play('vassoura', { vol: 0.1, rate: 0.78, pan: (px - 800) / 700 })
      }
    }
    if (running && !ended && now > msgUntil + 300) {
      const said = clean > 0.87 ? 2 : clean > 0.5 ? 1 : 0
      if (said > toldFloor) {
        toldFloor = said
        say(x().floor[said - 1], 2600)
      }
    }
  }
  /** The door, heard more than seen. The recording starts with the hinge: the slab lands 0.6 s in. */
  const bolt = (open: boolean) => {
    play('trinco', { vol: 0.3, at: open ? 0 : 0.95, rate: 0.85 })
    play('porta-pesada', { vol: 0.28, at: open ? 0.3 : 0, rate: 0.95 })
    const at = open ? 0 : 0.5
    note({ f: open ? 120 : 92, to: 44, type: 'square', dur: 0.16, vol: 0.07, at })
    hush({ f: 1500, to: 300, q: 1.2, dur: 0.12, vol: 0.12, at })
    note({ f: 70, to: 38, type: 'triangle', dur: 0.4, vol: 0.12, at: at + 0.18 })
    hush({ f: 700, to: 160, q: 0.8, dur: 0.3, vol: 0.1, at: at + 0.18 })
    cap(open ? { en: X.en.cc.unlock, 'pt-BR': X['pt-BR'].cc.unlock } : { en: X.en.cc.lock, 'pt-BR': X['pt-BR'].cc.lock })
  }
  /** Three go in and the door is locked behind them. */
  const enter = (extra?: string, wait = 0) => {
    clean = 0
    toldFloor = 0
    bolt(false)
    steps(5, 0.9, 0.5, 0.12, -0.35, 0.86)
    const line = () => say(extra ?? (mode === 'two' ? x().enterTwo : x().enter), wait ? 3600 : 4600)
    if (wait) at(wait, () => running && !ended && line())
    else line()
    if (mode === 'mate') at(1100, () => running && tell('start', 0, 2600))
  }

  // ---------------------------------------------------------------- heartbeat
  const scheduleBeat = () => {
    const tension = step / (STEPS.length - 1)
    const gap = 1700 - tension * 900
    beatTimer = window.setTimeout(() => {
      if (running && !ended && tension > 0.3 && looking()) heartbeat(tension)
      scheduleBeat()
    }, gap)
  }

  // ---------------------------------------------------------------- loop
  const loop = (now: number) => {
    const dt = Math.max(0, now - last) // the first frame can carry a time from before the page was ready
    if (running && !ended && away) {
      if (looking()) back(now)
      else if (!reading()) alone(now)
      else {
        // the settings panel stops them too
        mateNext &&= mateNext + dt
        mateOpenAt += dt
        creepAt += dt
        blindSince &&= blindSince + dt
      }
    }
    last = now
    if (running && !ended && looking()) {
      mateTick(now, Math.min(dt, 100))
      // J1: only time with somebody's eyes on it counts, and it keeps walking while they are shut
      if (!blind()) {
        blindSince = 0
        if (!dark0 && !paused) {
          vigil += Math.min(dt, 100)
          clean = Math.min(1, clean + Math.min(dt, 100) / goalMs())
        }
      } else if (!blindSince) {
        blindSince = now
        creepAt = Math.max(now + 95, creepAt)
      } else if (now >= creepAt && !paused) {
        const first = now - blindSince < CREEP_MS
        creepAt = now + CREEP_MS
        move(first ? 'blink' : 'creep')
      }
      if (clean >= 1 && !ended) win()
    }
    if (running && !ended && !closed && looking()) {
      stretch += dt
      // with the camera on, the meter does not drain: your own eyes decide
      if (!camera) eyes = Math.max(0, eyes - dt / EYE_MS)
      if (eyes > 0) stung = false
      if (eyes === 0 && !camera) {
        if (STARE === 'b') forcedBlink()
        else {
          // it waits for what is being said: why it moved comes first
          if (!stung && now > msgUntil) {
            stung = true
            say(finePointer ? t().scp173.strain : t().scp173.strainTouch)
          }
          const held = onHead()
          ui.scene.classList.toggle('is-holding', held)
          strain = Math.min(1, strain + dt / (held ? EYE_MS * 1.6 : EYE_MS * 0.7))
          strainEl.style.opacity = (strain * 0.92).toFixed(3)
          sway(strain, now)
          if (strain >= 1) forcedBlink()
        }
      }
    }
    if (!out) paintFloor(now)
    ui.meter.style.transform = `scaleX(${eyes.toFixed(4)})`
    ui.meter.parentElement!.classList.toggle('is-low', eyes < 0.25)
    raf = requestAnimationFrame(loop)
  }

  // ---------------------------------------------------------------- end and reset
  let out = false
  let newCard = false
  const win = () => {
    ended = won = true
    running = false
    save()
    if (!testShift) record('scp-173', Math.round(vigil / 1000))
    newCard = !cleared
    if (!cleared && forced === null) {
      cleared = true
      grantClearance()
    }
    setTension(0)
    bolt(true)
    steps(4, 1.4, 0.48, 0.1, 0.4)
    say(x().done, 3000)
    if (mode === 'mate') at(500, () => tell('leave', 0, 3000))
    at(3300, () => {
      lids(true)
      at(420, leave)
    })
  }
  const lids = (shut: boolean) => {
    gsap.killTweensOf([lidT, lidB])
    if (reduced) gsap.to([lidT, lidB], { opacity: shut ? 1 : 0, duration: 0.3 })
    else {
      gsap.to(lidT, { yPercent: shut ? 0 : -100, duration: shut ? 0.16 : 0.5, ease: shut ? 'power2.in' : 'power2.out' })
      gsap.to(lidB, { yPercent: shut ? 0 : 100, duration: shut ? 0.16 : 0.5, ease: shut ? 'power2.in' : 'power2.out' })
    }
  }
  /** You leave with your eyes on it, the door shuts, and only then does it move. */
  const leave = () => {
    out = true
    crew.style.display = 'none'
    strainEl.style.opacity = '0'
    crew.insertAdjacentHTML('afterend', doorSvg())
    ui.scene.parentElement?.classList.add('is-out')
    ui.scene.setAttribute('aria-label', x().outL)
    ui.message.classList.remove('is-on')
    bolt(false)
    fillOut()
    ui.out.hidden = false
    const sound = ui.out.querySelector<HTMLElement>('.co-s')!
    const again = () => {
      if (!out) return
      scrape(0.3, -0.5, 0.4, SCRAPE)
      cap({ en: X.en.cc.behind, 'pt-BR': X['pt-BR'].cc.behind })
      const shade = ui.scene.querySelector('.dr-shade')
      if (shade && !reduced) gsap.fromTo(shade, { attr: { cx: 540 } }, { attr: { cx: 1070 }, duration: 0.9, ease: 'power1.inOut' })
      else shade?.setAttribute('cx', '860')
      sound.classList.add('is-on')
      at(7000 + Math.random() * 6000, () => shade && !reduced && out && !document.hidden && again())
    }
    lids(false)
    at(1900, again)
    at(500, () => ui.out.focus({ preventScroll: true }))
  }
  const fillOut = () => {
    const v = x()
    ui.out.querySelector('h2')!.textContent = v.out
    ui.out.querySelector('.co-p')!.textContent = v.outP
    ui.out.querySelector('.co-s')!.textContent = v.outS
    const c = ui.out.querySelector<HTMLElement>('.co-c')!
    c.hidden = !newCard
    c.textContent = v.card
    ui.outAgain.textContent = v.again
  }
  const showEnd = () => {
    fillReport()
    ui.scene.parentElement?.classList.add('is-ended')
    ui.endCard.hidden = false
    ui.endCard.scrollTop = 0
    gsap.fromTo(ui.endCard, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', delay: 0.6 })
    const c = ending()
    ui.live.textContent = `${c.title}. ${c.body}`
    timers.push(window.setTimeout(() => ui.retry.focus({ preventScroll: true }), 700))
  }
  const ending = () => ({ title: t().scp173.repTitle, body: x().lost })
  const cleanWord = () => x().cleanV[clean < 0.34 ? 0 : clean < 0.75 ? 1 : 2]
  const picture = () => {
    const m = t().scp173
    const c = ending()
    void shareCard({
      file: 'scp-173', title: `SCP-173 · ${c.title}`, big: m.repStamp,
      rows: [[m.repObserver, x().with[mode]], [x().clean, cleanWord()], [m.repOutcome, m.repOutcomeV]],
      colors: ['#e9e5da', '#1d1b18', '#8d2f1c'],
      art: (g, w, h) => {
        // the cell seen from the door: floor, tube light, and how close it got
        g.fillStyle = '#12130f'
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#d8e4c9'
        g.fillRect(w * 0.32, 26, w * 0.36, 10)
        g.fillStyle = '#2b2c25'
        g.beginPath()
        g.moveTo(w * 0.3, h * 0.55)
        g.lineTo(w * 0.7, h * 0.55)
        g.lineTo(w * 1.1, h)
        g.lineTo(-w * 0.1, h)
        g.fill()
        const k = 0.35 + (step / (STEPS.length - 1)) * 0.85
        const y = h * (0.6 + 0.4 * (step / (STEPS.length - 1)))
        const s = 230 * k
        g.fillStyle = '#b9ac8c'
        g.beginPath()
        g.ellipse(w / 2, y - s * 1.35, s * 0.34, s * 0.42, 0, 0, 7)
        g.fill()
        g.beginPath()
        g.moveTo(w / 2 - s * 0.42, y - s)
        g.quadraticCurveTo(w / 2, y - s * 1.16, w / 2 + s * 0.42, y - s)
        g.lineTo(w / 2 + s * 0.24, y)
        g.lineTo(w / 2 - s * 0.24, y)
        g.fill()
      },
    })
  }

  const end = () => {
    ended = true
    won = false
    running = false
    save()
    agent.stop()
    scrape(1, pan(lateral), 0, SCRAPE)
    gsap.to(dark, { opacity: 0.97, duration: 0.6, ease: 'power2.in' })
    setLight(false)
    timers.push(
      window.setTimeout(() => {
        pos.style.visibility = 'hidden'
        crew.style.display = 'none'
        gsap.to(dark, { opacity: 0, duration: 1.4, ease: 'power2.out' })
        setLight(true)
        showEnd()
      }, 1500),
    )
  }

  const fillReport = () => {
    const m = t().scp173
    const c = ending()
    if (!ui.report) {
      ui.endCard.querySelector('.ce-title')!.textContent = c.title
      ui.endCard.querySelector('.ce-body')!.textContent = c.body
      return
    }
    const d = new Date()
    const p2 = (n: number) => String(n).padStart(2, '0')
    if (ui.reportId) ui.reportId.textContent = `IR-173-${String(d.getUTCFullYear()).slice(2)}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}-${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}`
    const rows: [string, string][] = [
      [m.repDate, `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`],
      [m.repPlace, m.repPlaceV],
      [m.repObserver, x().with[mode]],
      [x().clean, cleanWord()],
      [m.repBlinks, String(blinks + (closed ? 1 : 0))],
      [m.repAway, String(awayCount)],
      [m.repOutcome, m.repOutcomeV],
    ]
    ui.report.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')
    const box = ui.report.parentElement!
    box.querySelector('.rep-title')!.textContent = c.title
    box.querySelector('.rep-sum')!.textContent = c.body
  }

  const reset = (line?: string) => {
    vigil = 0
    timers.forEach(clearTimeout) // nothing said in the last shift is said in this one
    timers.length = 0
    clearTimeout(lightTimer)
    agent.stop()
    heard.stop()
    scheduleLight()
    crew.style.display = ''
    ui.blinkButton.classList.remove('is-held')
    dark.style.opacity = '0'
    gsap.killTweensOf(dark)
    setLight(true)
    ui.scene.classList.remove('is-hum')
    ui.mateSay.classList.remove('is-on')
    if (out) {
      out = false
      ui.scene.querySelector('.door-svg')?.remove()
      ui.scene.parentElement?.classList.remove('is-out')
      ui.out.hidden = true
      ui.out.querySelector('.co-s')!.classList.remove('is-on')
    }
    stretch = 0
    strain = 0
    awayCount = 0
    away = walked = owed = null
    strainEl.style.opacity = '0'
    step = 0
    lateral = 0.18
    path = [[0, lateral]]
    eyes = 1
    blinks = 0
    ended = false
    won = false
    dark0 = false
    closed = false
    ui.scene.classList.remove('is-shut')
    gsap.killTweensOf([lidT, lidB])
    gsap.set([lidT, lidB], reduced ? { opacity: 0 } : { yPercent: (i: number) => (i ? 100 : -100) })
    mateHeld = false
    mateOpen()
    mateEyes = 1
    mateNext = mateTurn = holds = 0
    blindSince = creepAt = 0
    save()
    scratches.replaceChildren()
    pos.style.visibility = ''
    ui.endCard.hidden = true
    ui.scene.parentElement?.classList.remove('is-ended')
    render()
    running = true
    enter(line)
  }

  // ---------------------------------------------------------------- input
  const keyOk = () => {
    const a = document.activeElement
    return !a || a === document.body || a === ui.blinkButton || a === ui.scene || a.id === 'main'
  }
  const pressMate = () => {
    mateHeld = true
    mateClose()
    mateOpenAt = performance.now() + 140
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (mode === 'two' && e.code === 'Enter' && looking() && (keyOk() || document.activeElement === ui.mateButton)) {
      e.preventDefault()
      if (!e.repeat) pressMate()
      return
    }
    if (e.code !== 'Space' || !looking() || !keyOk()) return
    e.preventDefault()
    if (!e.repeat) closeEyes()
  }
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.code === 'Enter') mateHeld = false
    if (e.code !== 'Space') return
    if (closed) {
      e.preventDefault()
      openEyes()
    }
  }
  const press = (e: PointerEvent) => {
    e.preventDefault()
    ui.blinkButton.setPointerCapture(e.pointerId)
    closeEyes()
  }
  const release = () => openEyes()
  ui.blinkButton.addEventListener('pointerdown', press)
  ui.blinkButton.addEventListener('pointerup', release)
  ui.blinkButton.addEventListener('pointercancel', release)
  ui.blinkButton.addEventListener('contextmenu', (e) => e.preventDefault())
  ui.blinkButton.addEventListener('click', (e) => {
    // Keyboard Enter on the button: a single blink.
    if ((e as MouseEvent).detail === 0) forcedBlink()
  })
  ui.mateButton.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    ui.mateButton.setPointerCapture(e.pointerId)
    pressMate()
  })
  for (const ev of ['pointerup', 'pointercancel']) ui.mateButton.addEventListener(ev, () => (mateHeld = false))
  ui.mateButton.addEventListener('contextmenu', (e) => e.preventDefault())
  ui.save.addEventListener('click', picture)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  for (const b of [ui.retry, ui.outAgain])
    b.addEventListener('click', () => {
      reset()
      ui.blinkButton.focus({ preventScroll: true })
    })

  // Looking away (items 18 and 19): scrolling the cell out of view, leaving the tab,
  // focusing another window, or the cursor leaving the window. The first cause is
  // kept until every cause is gone. Meanwhile the other pair of eyes holds it: see alone().
  let movedTitle = 0
  const update = (cause: Away, wasLooking: boolean) => {
    if (!running || ended) {
      away = null
      return
    }
    const now = performance.now()
    if (looking()) {
      if (away) back(now)
    } else if (wasLooking && !away) {
      away = cause
      awayAt = now
      walked = owed = null
      awayCount++
    }
  }
  const io = new IntersectionObserver(
    ([entry]) => {
      const was = looking()
      const ratio = entry.intersectionRatio
      if (ratio < 0.3 && inView) inView = false
      else if (ratio > Math.min(0.6, (innerHeight / Math.max(1, entry.boundingClientRect.height)) * 0.9) && !inView) inView = true
      else return
      update('scroll', was)
    },
    { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] },
  )
  io.observe(ui.scene)
  const onVis = () => {
    const was = looking()
    tabHidden = document.hidden
    if (tabHidden) mateHeld = false // the key they were holding is let go where nobody hears it
    else if (away && running && !ended && !reading()) alone(performance.now())
    // Item 28: the tab title speaks while you are away.
    if (running && !ended) {
      clearTimeout(movedTitle)
      if (tabHidden) document.title = t().scp173.tabTitles[TAB_TITLE]
      else if (!away || !walked) document.title = baseTitle()
      else {
        document.title = t().scp173.tabMoved
        movedTitle = window.setTimeout(() => (document.title = baseTitle()), 2600)
      }
    }
    update('tab', was)
  }
  const onBlur = () => {
    const was = looking()
    windowBlurred = true
    mateHeld = false
    update('window', was)
  }
  const onFocus = () => {
    const was = looking()
    windowBlurred = false
    update('window', was)
  }
  const onLeave = () => {
    if (!finePointer) return
    const was = looking()
    mouseOut = true
    update('mouse', was)
  }
  const onEnter = () => {
    const was = looking()
    mouseOut = false
    update('mouse', was)
  }
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  document.documentElement.addEventListener('mouseleave', onLeave)
  document.documentElement.addEventListener('mouseenter', onEnter)
  window.addEventListener('pagehide', save)

  // It was alone since the last visit: it has already walked when the door opens, never in front of you.
  const walkedAlone = goneLong && step < STEPS.length - 1
  if (walkedAlone) {
    advance()
    save()
  }
  // Item 30: redraw the drag marks the statue left on earlier visits.
  for (let i = 1; i < path.length; i++) scratch(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1])

  gsap.set(lidT, reduced ? { opacity: 0, yPercent: 0 } : { yPercent: -100 })
  gsap.set(lidB, reduced ? { opacity: 0, yPercent: 0 } : { yPercent: 100 })
  render()
  raf = requestAnimationFrame(loop)

  return {
    /** Somebody takes the other clipboard, or hangs it back. The shift starts over. */
    mode(m: Mode) {
      mode = m
      reset(m === 'two' ? (finePointer ? x().taken : x().takenTouch) : undefined)
    },
    /** Item 35: hand the blink to the camera (true) or back to the keyboard (false). */
    camera(on: boolean) {
      camera = on
      eyes = 1
      strain = 0
      strainEl.style.opacity = '0'
      sway(0, 0)
      ui.scene.classList.toggle('cam-on', on)
      if (!on && faceLost) {
        const was = looking()
        faceLost = false
        update('face', was)
      }
    },
    /** Item 35: hold the light failures (camera calibration). */
    pause(on: boolean) {
      paused = on
    },
    /** Item 35: real eyes closed or open. */
    eyes(closedNow: boolean) {
      if (closedNow) closeEyes()
      else openEyes()
    },
    /** Item 35: is a face in front of the camera. */
    face(present: boolean) {
      if (present === !faceLost) return
      const was = looking()
      faceLost = !present
      update('face', was)
    },
    start() {
      running = true
      // the next sentence waits for the rule to go
      const back = !saved || forced !== null ? null : walkedAlone ? t().scp173.whileGone : saved.step > 0 ? t().scp173.whereLeft : null
      if (back) timers.push(window.setTimeout(() => say(back), small ? 7000 : walkedAlone ? 5400 : 5200))
      enter(mode === 'two' ? (finePointer ? x().taken : x().takenTouch) : undefined, small ? 3300 : 0)
      scheduleLight()
      scheduleBeat()
      gsap.to(ui.rule, { opacity: 0, y: -8, duration: small ? 0.5 : 0.8, delay: small ? 2.7 : 3.2, ease: 'power2.in' })
    },
    refreshText() {
      render()
      // what was said in the other language is over
      for (const e of [ui.message, ui.mateSay, ui.live]) {
        e.classList.remove('is-on')
        e.textContent = ''
      }
      if (out) {
        fillOut()
        ui.scene.setAttribute('aria-label', x().outL)
      } else if (ended && !won) fillReport()
    },
    destroy() {
      cancelAnimationFrame(raf)
      clearTimeout(lightTimer)
      clearTimeout(beatTimer)
      clearTimeout(msgTimer)
      clearTimeout(sayTimer)
      timers.forEach(clearTimeout)
      help.stop()
      agent.stop()
      heard.stop()
      io.disconnect()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.documentElement.removeEventListener('mouseenter', onEnter)
      window.removeEventListener('pagehide', save)
      clearTimeout(movedTitle)
      save()
      gsap.killTweensOf([lidT, lidB, dark, ui.endCard, ui.rule])
    },
  }
}
