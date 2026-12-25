// First person, once and for all. Every page that is walked through the eyes of somebody uses these hands: the mouse
// looks (locked, no lag, no drift), W A S D walks, E or a click uses what is in the middle of the picture. On a phone
// the left thumb is a stick that is born where it lands and the right one looks, both at the same time.
// The page keeps the world: it gets angles and steps from here and says what is in the crosshair.
import './look.css'
import { getNote, setNote } from '../store'
import type { Lang } from '../i18n'

/** Radians for one pixel of mouse at the middle of the slider: 100 px are 12.6 degrees, on any screen and frame rate. */
export const PER_PX = 0.0022
/** A thumb has half a phone to work with, so each pixel is worth more. */
export const PER_TOUCH = 0.0068
/** Degrees up and down of the picture: 72 on a wide screen, more on an upright phone so the room fits in it. */
export const fovOf = (w: number, h: number) => (w >= h ? 72 : Math.min(88, 72 + (1 - w / h) * 26))
/** One value going to another at the same pace at 30 and at 144 frames: what is left halves every so many seconds. */
export const near = (a: number, b: number, k: number, dt: number) => b + (a - b) * Math.exp(-k * dt)

export interface Mark { id: string; text: string; /** pixels inside the stage */ x: number; y: number; /** in the crosshair */ on: boolean; /** out of the picture, to which side */ edge: -1 | 0 | 1; /** its name is written under the dot, for what is far or looks like its neighbours */ name?: boolean }
export interface Step { /** Seconds of full pace to the right and ahead in this frame, already smoothed. */ x: number; y: number; moving: boolean; run: boolean }
export interface Look {
  /** Once a frame, before the world moves. */
  step(dt: number): Step
  /** What the crosshair is on. `far`: it would mean walking there first. */
  aim(text: string | null, far?: boolean): void
  marks(m: Mark[]): void
  /** What the right mouse button, its key and the small round button do right now. */
  alt(text: string | null): void
  /** From a click: asks for the mouse. */
  lock(): void
  /** From the click that closes a paper: the mouse comes back if it was in before the paper. */
  resume(): void
  free(): void
  /** Somebody is walking right now. */
  readonly moving: boolean
  readonly locked: boolean
  /** A finger was used last. */
  readonly touch: boolean
  stop(): void
}
export interface Opts {
  stage: HTMLElement
  L: Lang
  /** The picture wants hands now: nothing is open over it. */
  live(): boolean
  /** Radians to add. Yaw grows to the left and pitch grows upwards, as in three. */
  turn(yaw: number, pitch: number): void
  /** Uses what is in the crosshair. `keys`: nobody is steering the eyes, so the page may turn them. */
  use(keys: boolean): void
  /** A quick touch on the picture, or a click where the mouse cannot be locked. Pixels of the window. */
  tap(x: number, y: number): void
  /** A dot was pressed. */
  go(id: string, keys: boolean): void
  alt?(): void
  altKey?: string
  wheel?(dir: number): void
  /** How much faster Shift, or the stick pushed past its edge, is right now. Left out, or 1: no running. */
  run?(): number
  /** Something of the page itself, when a key it knows is pressed. */
  key?(code: string): boolean | void
}

const T = {
  en: { click: 'Click to look around', esc: 'Esc lets the mouse go', drag: 'Drag to look around', use: 'Use', s: 'Look speed', y: 'Swap up and down', h: 'Looking and walking' },
  'pt-BR': { click: 'Clique para olhar em volta', esc: 'Esc solta o mouse', drag: 'Arraste para olhar em volta', use: 'Usar', s: 'Velocidade do olhar', y: 'Inverter para cima e para baixo', h: 'Olhar e andar' },
}
const HAND = '<svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true"><path d="M15 25V11.5a2.8 2.8 0 0 1 5.6 0V8.3a2.8 2.8 0 0 1 5.6 0v3.2a2.8 2.8 0 0 1 5.6 0v4a2.7 2.7 0 0 1 5.4 0V30c0 8-5 13-12.2 13-5.5 0-8.6-2.3-11.2-6.6L8.300 28.500c-1.700-2.900 2-5.400 4.2-3z" fill="currentColor"/></svg>'
const BUSY = '.gate:not([hidden]), dialog[open], .mn-p:not([hidden])'
const RING = 58
const DEAD = 0.13
const kept = () => ({ s: 1, y: false, ...getNote<{ s?: number; y?: boolean }>('look', {}) })

export function look(o: Opts): Look {
  const { stage, L } = o
  const t = T[L]
  let set = kept()
  const hud = document.createElement('div')
  hud.className = 'pov'
  hud.innerHTML = `<i class="pov-x" aria-hidden="true"></i><div class="pov-marks"></div><button type="button" class="pov-act" hidden></button><p class="pov-tip" aria-hidden="true"></p>
    <i class="pov-stick" aria-hidden="true"><i></i></i><button type="button" class="pov-alt" hidden></button><button type="button" class="pov-use" tabindex="-1" aria-label="${t.use}" disabled>${HAND}</button>`
  stage.append(hud)
  const $ = <E extends HTMLElement>(q: string) => hud.querySelector<E>(q)!
  const act = $<HTMLButtonElement>('.pov-act')
  const altB = $<HTMLButtonElement>('.pov-alt')
  const useB = $<HTMLButtonElement>('.pov-use')
  const tip = $('.pov-tip')
  const ring = $('.pov-stick')
  const knob = ring.firstElementChild as HTMLElement
  const box = $('.pov-marks')
  const ac = new AbortController()
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement | Window | Document, k: K | string, f: (e: HTMLElementEventMap[K]) => void, q: AddEventListenerOptions = {}) => e.addEventListener(k, f as EventListener, { ...q, signal: ac.signal })

  let live = false
  let locked = false
  let was = false // the mouse was in when something opened over the picture
  let left = -1e9 // when Esc let it go: the browser refuses it for a second after that
  let deny = !('requestPointerLock' in stage)
  let touch = matchMedia('(pointer: coarse)').matches
  const keys = new Set<string>()
  const v = { x: 0, y: 0, r: 0 }
  const ready = () => o.live() && !document.querySelector(BUSY)

  // ---------------------------------------------------------------- the tip, one short line at a time
  let hide = 0
  const say = (s: string, ms = 0) => {
    clearTimeout(hide)
    tip.textContent = s
    tip.classList.toggle('is-on', !!s)
    if (ms) hide = window.setTimeout(() => tip.classList.remove('is-on'), ms)
  }
  const idle = () => say(!live || touch || locked ? '' : deny ? t.drag : t.click, deny ? 6000 : 0)

  // ---------------------------------------------------------------- turning the head
  const turn = (dx: number, dy: number, per: number) => {
    const k = per * set.s
    o.turn(-dx * k, dy * k * (set.y ? 1 : -1))
  }
  const failed = () => {
    if (performance.now() - left < 1700) return // too soon after Esc: the next click will do
    deny = true
    idle()
  }
  const lock = () => {
    if (deny || touch || locked) return
    const ask = (raw: boolean): void => {
      let p: unknown
      try {
        p = (stage.requestPointerLock as (o?: object) => unknown)(raw ? { unadjustedMovement: true } : undefined)
      } catch {
        return failed()
      }
      // without the acceleration of the system where the browser can, so the same hand always gives the same angle
      if (p instanceof Promise) p.catch((e: Error) => (raw && e.name === 'NotSupportedError' ? ask(false) : failed()))
    }
    ask(true)
  }
  const free = () => {
    if (document.pointerLockElement === stage) document.exitPointerLock()
  }
  on(document, 'pointerlockchange', () => {
    const is = document.pointerLockElement === stage
    if (is === locked) return
    locked = is
    hud.classList.toggle('is-locked', is)
    if (is) say(t.esc, 3200)
    else {
      if (live && ready()) left = performance.now()
      keys.clear()
      idle()
    }
  })
  on(document, 'pointerlockerror', failed)
  on(document, 'mousemove', (e: MouseEvent) => {
    if (!locked || !live) return
    // some browsers throw in one enormous jump when the cursor is put back in the middle
    if (Math.abs(e.movementX) > innerWidth * 0.6 || Math.abs(e.movementY) > innerHeight * 0.6) return
    turn(e.movementX, e.movementY, PER_PX)
  })
  on(stage, 'mousedown', (e: MouseEvent) => {
    if (!locked || !live) return
    e.preventDefault()
    if (e.button === 0) o.use(false)
    if (e.button === 2) o.alt?.()
  })
  on(stage, 'contextmenu', (e) => {
    if (live && !(e.target as Element).closest('a')) e.preventDefault()
  })
  on(stage, 'wheel', (e: WheelEvent) => {
    if (!live) return
    if (locked) e.preventDefault()
    if (locked || touch) o.wheel?.(Math.sign(e.deltaY))
  }, { passive: false })

  // ---------------------------------------------------------------- fingers, and the mouse while it is loose
  interface Hold { id: number; x: number; y: number; far: number; t: number; mouse: boolean; use: boolean; mark?: string }
  let eye: Hold | null = null
  let stick: (Hold & { ox: number; oy: number; mx: number; my: number; run: boolean }) | null = null
  const drawStick = () => {
    ring.classList.toggle('is-on', !!stick)
    ring.classList.toggle('is-run', !!stick?.run)
    if (!stick) return void (ring.style.cssText = knob.style.cssText = '')
    const r = stage.getBoundingClientRect()
    ring.style.cssText = `left:${stick.ox - r.left}px;top:${stick.oy - r.top}px;bottom:auto`
    const l = Math.hypot(stick.x - stick.ox, stick.y - stick.oy)
    const q = l > RING ? RING / l : 1
    knob.style.transform = `translate(${(stick.x - stick.ox) * q}px, ${(stick.y - stick.oy) * q}px)`
  }
  const push = () => {
    const s = stick!
    const dx = (s.x - s.ox) / RING
    const dy = (s.y - s.oy) / RING
    const l = Math.hypot(dx, dy)
    s.run = (o.run?.() ?? 1) > 1 && l > 1.45 && dy < 0 && -dy > Math.abs(dx) * 0.8
    // nothing near the middle, then a soft start: small moves of the thumb are small steps
    const m = l < DEAD ? 0 : Math.min(1, (l - DEAD) / (1 - DEAD)) ** 1.35
    s.mx = l ? (dx / l) * m : 0
    s.my = l ? (-dy / l) * m : 0
  }
  on(stage, 'pointerdown', (e: PointerEvent) => {
    if (!live || locked) return
    const el = e.target as HTMLElement
    const use = !!el.closest('.pov-use')
    // a thumb that lands on a tag still looks and still walks; only a quick touch is meant for the tag
    const tag = el.closest<HTMLElement>('.pov-m, .pov-act')
    if (!use && !tag && el.closest('button, a, input, [role="dialog"]')) return
    const mouse = e.pointerType === 'mouse'
    if (mouse && e.button) return
    if (touch === mouse) {
      touch = !mouse
      hud.classList.toggle('is-touch', touch)
      idle()
    }
    const h: Hold = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, t: performance.now(), mouse, use, mark: tag ? (tag.dataset.id ?? '') : undefined }
    const r = stage.getBoundingClientRect()
    if (!mouse && !use && !stick && e.clientX < r.left + r.width / 2) {
      stick = { ...h, ox: e.clientX, oy: e.clientY, mx: 0, my: 0, run: false }
      drawStick()
    } else if (!eye) eye = h
    else return
    if (use) useB.classList.add('is-on')
    stage.setPointerCapture(e.pointerId)
    if (mouse) hud.classList.add('is-drag')
  })
  on(stage, 'pointermove', (e: PointerEvent) => {
    const s = stick?.id === e.pointerId ? stick : eye?.id === e.pointerId ? eye : null
    if (!s || locked) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    s.x = e.clientX
    s.y = e.clientY
    s.far += Math.hypot(dx, dy)
    if (s === stick) {
      push()
      drawStick()
    } else if (live) turn(dx, dy, s.mouse ? PER_PX : PER_TOUCH)
  })
  const up = (e: PointerEvent) => {
    const s = stick?.id === e.pointerId ? stick : eye?.id === e.pointerId ? eye : null
    if (!s) return
    if (s === stick) {
      stick = null
      drawStick()
    } else eye = null
    if (s.use) useB.classList.remove('is-on')
    if (s.mouse) hud.classList.remove('is-drag')
    if (e.type === 'pointercancel' || !live || s.far > 10) return
    // a button is a button however long the finger rests on it; anywhere else only a quick touch counts
    if (s.use || s.mark === '') return o.use(false)
    if (s.mark) return o.go(s.mark, false)
    if (performance.now() - s.t > 340) return
    if (s.mouse && !deny) return lock()
    o.tap(s.x, s.y)
  }
  on(stage, 'pointerup', up)
  on(stage, 'pointercancel', up)

  // ---------------------------------------------------------------- keys
  const WALK = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'])
  on(window, 'keydown', (e: KeyboardEvent) => {
    // whoever has scrolled down to the file is reading it: the arrows and the space bar belong to the page there
    const r = stage.getBoundingClientRect()
    if (!live || r.bottom < innerHeight * 0.3 || r.top > innerHeight * 0.7) return
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input, textarea, select, dialog, .mn, .sp-top')) return
    if (WALK.has(e.code)) {
      if (!e.code.startsWith('Shift')) e.preventDefault()
      return void keys.add(e.code)
    }
    const loose = !(e.target as Element).closest?.('button, a')
    if (e.code === 'KeyE' || (loose && (e.code === 'Enter' || e.code === 'Space'))) {
      e.preventDefault()
      if (!e.repeat) o.use(!locked && !stick)
    } else if (o.alt && e.code === o.altKey) {
      e.preventDefault()
      if (!e.repeat) o.alt()
    } else if (!e.repeat && o.key?.(e.code)) e.preventDefault()
  })
  on(window, 'keyup', (e: KeyboardEvent) => keys.delete(e.code))
  const drop = () => {
    keys.clear()
    stick = eye = null
    useB.classList.remove('is-on')
    hud.classList.remove('is-drag')
    drawStick()
  }
  on(window, 'blur', drop)
  on(document, 'visibilitychange', drop)

  // ---------------------------------------------------------------- what is drawn over the picture
  act.addEventListener('click', (e) => e.detail || o.use(true))
  altB.addEventListener('click', () => o.alt?.())
  useB.addEventListener('click', (e) => e.detail || o.use(true))
  const seen = new Map<string, HTMLButtonElement>()
  let last = ''
  const wear = () => {
    hud.classList.toggle('is-live', live)
    stage.classList.toggle('pov-live', live)
  }

  // ---------------------------------------------------------------- the two settings, inside the page's own settings
  const fit = () => {
    const p = document.querySelector('.mn[data-mn="set"] .mn-p')
    if (!p || p.querySelector('.pov-set')) return
    const d = document.createElement('div')
    d.className = 'pov-set'
    d.setAttribute('role', 'group')
    d.setAttribute('aria-label', t.h)
    d.innerHTML = `<label>${t.s}<input type="range" min="0.3" max="2.5" step="0.1" value="${set.s}"></label><label class="pov-inv"><input type="checkbox"${set.y ? ' checked' : ''}>${t.y}</label>`
    d.addEventListener('input', () => {
      const [a, b] = d.querySelectorAll('input')
      set = { s: +a.value, y: b.checked }
      setNote('look', set)
    })
    ;(p.querySelector('.mn-s') ?? p.lastElementChild)?.after(d)
  }
  fit()
  on(window, 'scpverse:menu', fit)
  hud.classList.toggle('is-touch', touch)

  return {
    step(dt) {
      const now = ready()
      if (now !== live) {
        live = now
        wear()
        if (!live) {
          drop()
          was = locked
          free()
        }
        idle()
      }
      const has = (...c: string[]) => (c.some((q) => keys.has(q)) ? 1 : 0)
      let x = 0
      let y = 0
      let run = false
      if (stick) {
        x = stick.mx
        y = stick.my
        run = stick.run
      } else if (keys.size) {
        x = has('KeyD') - has('KeyA')
        y = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown')
        const l = Math.hypot(x, y)
        if (l > 1) (x /= l), (y /= l)
        run = (o.run?.() ?? 1) > 1 && y > 0 && !!has('ShiftLeft', 'ShiftRight')
      }
      if (y < 0) y *= 0.75
      if (run) (x *= o.run!()), (y *= o.run!())
      // exact for any length of frame: the way covered is the area under the curve of the speed
      const ease = (a: 'x' | 'y' | 'r', to: number, k: number) => {
        const e = Math.exp(-k * dt)
        const d = to * dt + ((v[a] - to) * (1 - e)) / k
        v[a] = to + (v[a] - to) * e
        return d
      }
      const k = x || y ? 13 : 20
      const s = { x: ease('x', x, k), y: ease('y', y, k), moving: !!(x || y), run }
      const r = ease('r', live ? (has('ArrowRight') - has('ArrowLeft')) * 2 : 0, 12)
      if (Math.abs(r) > 1e-5) o.turn(-r * Math.sqrt(set.s), 0)
      return s
    },
    aim(text, far = false) {
      const id = text ? (far ? '~' : '') + text : ''
      if (id === last) return
      last = id
      const had = document.activeElement === act
      act.hidden = !text
      act.classList.toggle('is-far', far)
      act.innerHTML = text ? '<kbd aria-hidden="true">E</kbd><span></span>' : ''
      if (text) act.querySelector('span')!.textContent = text
      hud.classList.toggle('has-aim', !!text)
      useB.disabled = !text
      if (text) useB.setAttribute('aria-label', text)
      if (had && !text) (stage.querySelector<HTMLElement>('canvas[tabindex]') ?? stage).focus({ preventScroll: true })
    },
    marks(list) {
      const ids = new Set(list.map((m) => m.id))
      for (const [id, b] of seen) if (!ids.has(id)) {
        const had = document.activeElement === b
        b.remove()
        seen.delete(id)
        if (had) (stage.querySelector<HTMLElement>('canvas[tabindex]') ?? stage).focus({ preventScroll: true })
      }
      const W = stage.clientWidth
      const H = stage.clientHeight
      let l = 0
      let r = 0
      for (const m of list) {
        let b = seen.get(m.id)
        if (!b) {
          b = document.createElement('button')
          b.type = 'button'
          b.dataset.id = m.id
          b.innerHTML = '<i aria-hidden="true"></i><span></span>'
          b.addEventListener('click', (e) => e.detail || o.go(m.id, true))
          box.append(b)
          seen.set(m.id, b)
        }
        const s = b.lastElementChild!
        if (s.textContent !== m.text) s.textContent = m.text
        const c = `pov-m${m.on ? ' is-on' : ''}${m.edge < 0 ? ' is-left' : m.edge > 0 ? ' is-right' : m.name && !m.on ? ' is-name' : ''}`
        if (b.className !== c) b.className = c
        if (m.edge) b.style.transform = `translate(${m.edge < 0 ? 0 : W}px, ${H * 0.4 + 52 * (m.edge < 0 ? l++ : r++)}px) translate(${m.edge < 0 ? '10px' : 'calc(-100% - 10px)'}, -50%)`
        else b.style.transform = `translate(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px) translate(-50%, -50%)`
      }
    },
    alt(text) {
      if (altB.textContent === (text ?? '')) return
      altB.hidden = !text
      altB.textContent = text ?? ''
    },
    lock,
    resume() {
      if (was) lock()
      was = false
    },
    free,
    get locked() {
      return locked
    },
    get moving() {
      return !!stick || keys.size > 0
    },
    get touch() {
      return touch
    },
    stop() {
      free()
      ac.abort()
      clearTimeout(hide)
      hud.remove()
      stage.classList.remove('pov-live')
      document.querySelector('.pov-set')?.remove()
    },
  }
}
