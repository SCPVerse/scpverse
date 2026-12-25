// SCP-2256: a morning on a beach in April 2004, a notebook on the lap, and animals a kilometre tall on the horizon.
// The hand carries the eyes. On the paper, they are seen from the corner of the eye and can be drawn; on the sky they
// fade, and a long stare hurts them. A loose line stays and a corrected one leaves, and so do numbers. Nothing here is
// won: the visitor closes the notebook and hears them go, or stays another day and sees fewer.
import './scp2256.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { beast, draw, ease, lim, mix, paintSea, paintSky, rest, setX, walk, type Beast } from './scp2256-herd'
import { notebook, RULE, type Kept } from './scp2256-paper'
import { HERE, SAY, T, WORDS, x } from './scp2256-lines'

type St = 'one' | 'two' | 'words' | 'file' | 'ask' | 'dark' | 'end' | 'old'
interface Page { at: number; st: St; day: number; s: Kept; w: number[]; done: boolean; hurt: boolean }
const DAY = 864e5
/** How many of them each morning has. */
const HERD = [7, 4, 2, 1, 0]
const FIRST = Date.UTC(2004, 3, 14, 12)
/** Where each one stands, in parts of the open sky, and its height against the tallest. */
const SPOT: [number, number][] = [[0.44, 0.93], [0.24, 0.8], [0.68, 1], [0.1, 0.9], [0.56, 0.76], [0.84, 0.86], [0.34, 0.98]]
/** On a phone the first one stands clear of the title. */
const SPOT_TALL = [0.7, 0.42, 0.2, 0.9, 0.56, 0.08, 0.31]
const NONE: Page = { at: 0, st: 'one', day: 0, s: [], w: [], done: false, hurt: false }
let left = -1e9

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.tt')
  const sky = $<HTMLCanvasElement>('.tt-sky')
  const sea = $<HTMLCanvasElement>('.tt-sea')
  const far = $<HTMLCanvasElement>('.tt-far')
  const g = far.getContext('2d')!
  const look = $<HTMLButtonElement>('.tt-look')
  const spot = $('.tt-spot')
  const paper = $('.tt-paper')
  const cv = $<HTMLCanvasElement>('.tt-page')
  const pencil = $('.tt-pencil')
  const leaf = $('.tt-leaf')
  const turn = $<HTMLButtonElement>('.tt-turn')
  const asks = $('.tt-asks')
  const kept = $('.tt-kept')
  const camera = $<HTMLButtonElement>('.tt-camera')
  const sayEl = $('.tt-say')
  const dark = $('.tt-dark')
  const last = $('.tt-last')
  const sr = $('.tt-sr')
  const book = notebook(cv)

  let dead = false
  /** Everything that waits belongs to one run; a new scene starts another. */
  let run = 0
  const wait = (ms: number) => { const r = run; return new Promise<void>((ok) => later(ms, () => r === run && !dead && ok())) }

  // ------------------------------------------------ what stays between visits
  const back = performance.now() - left < 400
  const old = { ...NONE, ...getNote<Partial<Page>>('2256.page', {}) } as Page
  let st: St = 'one'
  let day = 0
  let words: number[] = []
  let hurt = false
  const save = (done = false) => setNote('2256.page', { at: Date.now(), st, day, s: book.save(), w: words, done, hurt } satisfies Page)

  // ------------------------------------------------ sizes
  let [W, H, hor, free, PW, PH, ratio] = [0, 0, 0, 0, 0, 0, 1]
  let tall = false
  /** Water between the horizon and their feet. */
  const FEET = 7
  const herd: Beast[] = []
  const placeOf = (i: number) => (tall ? SPOT_TALL[i] : SPOT[i][0]) * free
  const heightOf = (i: number) => (hor - (tall ? 72 : 66)) * SPOT[i][1]
  const measure = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    if (!w || (w === W && h === H)) return
    const was = free
    ;[W, H] = [w, h]
    tall = w < 860 || w / h < 1.05
    root.classList.toggle('is-tall', tall)
    hor = Math.round(tall ? h * (h < 720 ? 0.43 : 0.45) : h * 0.68)
    const say = tall ? (w < 600 ? 92 : 124) : 0
    PW = Math.round(tall ? Math.min(w - 20, 660) : lim(w * 0.31, 330, 460))
    PH = Math.round(tall ? h - hor - say - 10 : Math.min(h - 118, PW * 1.5))
    free = tall ? w : w - PW - Math.max(40, w * 0.06)
    ratio = Math.min(devicePixelRatio || 1, tall ? 1.75 : 1.5)
    for (const [k, v] of [['--hor', hor], ['--pw', PW], ['--ph', PH], ['--say', say], ['--free', free]] as const) stage.style.setProperty(k, `${v}px`)
    paintSky(sky, w, hor + 34)
    const deep = h - hor
    const u = Math.max(4, ((hor - 66) * 8) / 1000)
    paintSea(sea, w, deep, tall ? deep - PH * 0.55 : deep * 0.72, [free * (tall ? 0.9 : 0.93), u])
    far.width = Math.round(w * ratio)
    far.height = Math.round((hor + 60) * ratio)
    book.size(PW, PH, Math.min(devicePixelRatio || 1, 2))
    herd.forEach((b, i) => {
      const hh = heightOf(i)
      const cx = was ? (b.x / was) * free : placeOf(i)
      Object.assign(b, beast(cx, hh, b.seed, free * 0.94, b.vis), { want: b.want, bow: b.bow, bowTo: b.bowTo, trip: b.trip })
    })
    rested()
    wake()
  }

  // ------------------------------------------------ where the eyes are
  /** A place on the sky, or null while the eyes are on the paper. */
  let gaze: { x: number; y: number } | null = null
  let stare = 0
  let locked = false
  let halt = false
  const setGaze = (p: { x: number; y: number } | null) => {
    if (locked && p) return
    if (!p) stare = 0
    gaze = p
    spot.classList.toggle('is-on', !!p)
    if (p) spot.style.translate = `${p.x}px ${p.y}px`
    eyes()
    wake()
  }
  const wide = () => Math.max(tall ? 46 : 64, hor * 0.13)
  const eyes = () => {
    for (const b of herd) {
      const seen = gaze && Math.abs(gaze.x - b.x) < wide()
      if (!seen) b.bowTo = 0
      // one that is being hurt cannot hide any more
      b.want = !seen ? 1 : b.bowTo ? 0.5 : 0
    }
  }
  const at = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: Math.min(e.clientY - r.top, hor) } }
  look.addEventListener('pointermove', (e) => (e.pointerType === 'mouse' || gaze) && setGaze(at(e)))
  look.addEventListener('pointerdown', (e) => setGaze(at(e)))
  for (const k of ['pointerleave', 'pointercancel'] as const) look.addEventListener(k, () => setGaze(null))
  look.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && setGaze(null))
  look.addEventListener('contextmenu', (e) => e.preventDefault())
  const keyLook = (e: KeyboardEvent, on: boolean) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (on && e.repeat) return
    const b = herd[0]
    setGaze(on ? { x: b?.x ?? free / 2, y: hor * 0.4 } : null)
  }
  look.addEventListener('keydown', (e) => keyLook(e, true))
  look.addEventListener('keyup', (e) => keyLook(e, false))
  look.addEventListener('blur', () => gaze && setGaze(null))

  /** Someone who will not look away has the notebook lifted in front of them. */
  const cover = () => {
    locked = true
    hurt = true
    const px = gaze?.x ?? free / 2
    setGaze(null)
    paper.style.setProperty('--lx', tall ? '0px' : `${Math.round(px - (W - Math.max(24, W * 0.04) - PW / 2))}px`)
    paper.style.setProperty('--up', `${Math.round(hor + (tall ? 8 : 48) - (paper.offsetTop + PH))}px`)
    paper.classList.add('is-lifted')
    sfx('papel-grande', { vol: 0.3 })
    aside('enough')
    later(2700, () => {
      paper.classList.remove('is-lifted')
      later(700, () => (locked = false))
    })
  }

  // ------------------------------------------------ time
  let raf = 0
  let nap = 0
  let was = 0
  let drawn = 0
  Object.defineProperty(far, 'drawn', { get: () => drawn })
  let idle = performance.now()
  let trip: null | { b: Beast; t: number; up: number } = null
  let far2 = true
  const rested = () => (far2 = true)
  const wake = () => {
    clearTimeout(nap)
    if (!raf && !dead) (was = performance.now()), (raf = requestAnimationFrame(frame))
  }
  const step = (b: Beast) => {
    const near = b.h / (hor || 1)
    const bent = b.bow > 0.2
    // a step that does not come out right
    footfall(bent ? 0.03 : 0.1 * near, (b.x / (W || 1)) * 1.6 - 0.8, bent)
  }
  let lastCap = -1e9
  const footfall = (v: number, pan: number, short = false) => {
    const p = lim(pan, -1, 1)
    sfx('agua', { vol: v * 1.7, rate: 0.36, pan: p })
    note({ f: 52, to: 36, dur: short ? 0.35 : 2.4, vol: v, attack: 0.05, pan: p })
    if (!short) note({ f: 78, to: 70, dur: 1.6, vol: v * 0.3, attack: 0.2, pan: p })
    if (performance.now() - lastCap > 24000) (lastCap = performance.now()), cap(T.step, p)
  }
  let slow = 0
  function frame(now: number) {
    raf = 0
    if (dead || document.hidden) return
    const dt = lim((now - was) / 1000, 0, 0.06)
    was = now
    let busy = book.step(dt, reduced)
    // the water is still: thirty pictures a second are enough for things this slow
    slow += dt
    if (slow > 0.03) {
      const d = slow
      slow = 0
      if (gaze && !locked && herd.some((b) => b.want < 1)) {
        stare += d
        if (stare > 0.55) once('look')
        if (stare > 3) herd.forEach((b) => b.want === 0 && ((b.bowTo = 1), (b.want = 0.5)))
        if (stare > 5.2) cover()
        busy = true
      }
      const resting = now - idle > 60000
      let moved = false
      for (const b of herd) moved = walk(b, d, { halt: halt || resting || !!trip || b.bowTo > 0, calm: reduced, down: step }) || moved
      if (trip) tripping(d), (moved = true)
      if (moved || far2) {
        far2 = false
        drawn++
        g.setTransform(ratio, 0, 0, ratio, 0, 0)
        g.clearRect(0, 0, W, hor + 60)
        for (const b of herd) draw(g, b, hor + FEET + (b.seed % 3) * 3)
      }
      busy = busy || moved
      if (!busy && !resting && !halt && herd.length) nap = window.setTimeout(wake, Math.min(...herd.map((b) => (b.x > b.stop && b.t > 4 ? 60 : rest(b)))) * 1000)
    } else busy = true
    if (busy) raf = requestAnimationFrame(frame)
  }
  const stir = () => {
    const slept = performance.now() - idle > 60000
    idle = performance.now()
    if (slept) wake()
  }
  const seen = () => { if (!document.hidden) wake() }
  document.addEventListener('visibilitychange', seen)

  // ------------------------------------------------ the stumble: the sky comes down a hand
  let tripped: () => void = () => {}
  const DROP = () => (tall ? 22 : 32)
  const setFall = (k: number) => {
    stage.style.setProperty('--fall', `${(k * DROP()).toFixed(1)}px`)
    stage.style.setProperty('--mix', k.toFixed(2))
  }
  const tripping = (d: number) => {
    const q = trip!
    const b = q.b
    if (q.t < 1) {
      q.t = Math.min(1, q.t + d / (reduced ? 0.05 : 1.5))
      b.trip = ease(q.t)
      setFall(ease(q.t))
      return
    }
    // it finds its feet by itself, as long as it is not being watched; a line on the paper keeps the eyes there
    if (!gaze) q.up = Math.min(1, q.up + d / 9)
    b.trip = 1 - ease(q.up)
    setFall(1 - ease(q.up))
    if (q.up >= 1) {
      trip = null
      tripped()
    }
  }

  // ------------------------------------------------ what she says
  let base = ''
  let token = 0
  let until = 0
  const print = (t: string) => {
    sayEl.textContent = t
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    sr.textContent = t
  }
  const speak = async (key: string) => {
    const mine = ++token
    const r = run
    print(SAY[key][L])
    const read = 900 + SAY[key][L].length * 48
    until = performance.now() + read
    const l = await voice(`2256.${key}`, { through: 'dry' })
    if (mine !== token || r !== run || dead) return void l.stop()
    const ms = l.on ? l.seconds * 1000 + 500 : read
    until = performance.now() + ms
    await wait(ms)
  }
  /** A line of the story. It is what returns after a remark. */
  const say = (key: string) => ((base = key), speak(key))
  /** A remark about what the hand has just done. */
  const aside = (key: string) => {
    const r = run
    const b = base
    void speak(key).then(() => r === run && base === b && base && base !== key && print(SAY[base][L]))
  }
  const told = new Set<string>()
  const once = (key: string) => {
    if (told.has(key) || (key !== 'look' && key !== 'loose' && performance.now() < until - 1500)) return
    told.add(key)
    aside(key)
  }
  const spoken = async () => { while (performance.now() < until) await wait(until - performance.now() + 30) }

  // ------------------------------------------------ the pencil
  let tip = { x: 0.3, y: RULE }
  const point = (px = tip.x, py = tip.y) => {
    tip = { x: px, y: py }
    pencil.style.translate = `${(px * PW).toFixed(1)}px ${(py * PH).toFixed(1)}px`
  }
  /** The pencil goes back down by itself, so it never lies over the words. */
  const settle = () => {
    pencil.classList.add('is-going')
    point(lim(tip.x, 0.1, 0.8), RULE)
    later(420, () => pencil.classList.remove('is-going'))
  }
  let stroke: number[] | null = null
  let pid = -1
  let scratch = 0
  const canDraw = () => (st === 'one' || st === 'two' || st === 'file' || st === 'ask') && !paper.classList.contains('is-lifted')
  const local = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    return [lim((e.clientX - r.left) / r.width, -0.02, 1.02), lim((e.clientY - r.top) / r.height, -0.02, 1.02)]
  }
  cv.addEventListener('pointerdown', (e) => {
    if (e.button || pid >= 0 || !canDraw()) return
    e.preventDefault()
    paper.focus({ preventScroll: true })
    cv.setPointerCapture(e.pointerId)
    pid = e.pointerId
    pencil.classList.remove('is-hint')
    hinted = true
    const [px, py] = local(e)
    pencil.classList.remove('is-going')
    stroke = [px, py]
    point(px, py)
    sfx('caneta', { vol: 0.1, rate: 0.8 })
  })
  cv.addEventListener('pointermove', (e) => {
    if (pid < 0) {
      if (e.pointerType === 'mouse' && canDraw()) {
        pencil.classList.remove('is-hint')
        hinted = true
        pencil.classList.remove('is-going')
        point(...(local(e) as [number, number]))
      }
      return
    }
    if (e.pointerId !== pid || !stroke) return
    const list = e.getCoalescedEvents?.() ?? []
    for (const q of list.length ? list : [e]) {
      const [px, py] = local(q)
      const n = stroke.length
      if (Math.hypot((px - stroke[n - 2]) * PW, (py - stroke[n - 1]) * PH) < 1.5) continue
      if (n < 1600) stroke.push(px, py)
      if (trip && trip.t >= 1) trip.up = Math.min(1, trip.up + (Math.abs(py - stroke[n - 1]) * PH) / 2600)
      point(px, py)
    }
    const now = performance.now()
    if (now - scratch > 90) (scratch = now), hush({ f: 3400, q: 0.8, dur: 0.1, vol: 0.012 })
    book.draw(stroke)
    wake()
  })
  cv.addEventListener('pointerleave', () => pid < 0 && canDraw() && hinted && settle())
  const lift = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    pid = -1
    const s = stroke
    stroke = null
    book.draw(null)
    if (s) put(s)
    if (e.pointerType !== 'mouse') settle()
  }
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) cv.addEventListener(k, lift)
  cv.addEventListener('contextmenu', (e) => e.preventDefault())

  // the keyboard draws one of three ready lines
  let shapeNo = 0
  let auto = 0
  paper.addEventListener('keydown', (e) => {
    if (e.target !== paper || !canDraw()) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      pencil.classList.remove('is-hint')
      hinted = true
      point(lim(tip.x + (e.key === 'ArrowLeft' ? -0.045 : 0.045), 0.14, 0.82), RULE)
    } else if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') && !auto && !e.repeat) {
      e.preventDefault()
      pencil.classList.remove('is-hint')
      hinted = true
      const n = shapeNo++ % 3
      const bx = tip.x
      const line: number[] = []
      for (let i = 0; i <= 40; i++) {
        const u = i / 40
        line.push(bx + [Math.sin(u * 3) * 0.012, u * 0.03 + Math.sin(u * 6) * 0.006, Math.sin(u * 4.6) * 0.016][n], RULE + 0.01 - u * [0.68, 0.6, 0.73][n])
      }
      let i = 0
      auto = window.setInterval(() => {
        i = reduced ? 41 : i + 2
        const part = line.slice(0, Math.max(4, Math.min(i, 41) * 2))
        point(part.at(-2)!, part.at(-1)!)
        book.draw(part)
        wake()
        if (i < 41) return
        clearInterval(auto)
        auto = 0
        book.draw(null)
        put(line)
        point(bx, RULE)
      }, 24)
      sfx('caneta', { vol: 0.12, rate: 0.8 })
    }
  })

  /** Resolves when the paper holds enough animals for this scene. */
  let need: null | { n: number; ok(): void } = null
  const enough = (n: number) => new Promise<void>((ok) => ((need = { n, ok }), check()))
  const check = () => {
    if (need && book.count() >= need.n) {
      const f = need.ok
      need = null
      f()
    }
  }
  const put = (s: number[]) => {
    const r = book.add(s)
    wake()
    if (!r) return
    help.ok()
    if (trip && trip.t >= 1) trip.up = Math.min(1, trip.up + 0.12)
    if (r.kind === 'tall') sr.textContent = T.one[L]
    if (r.faded && !told.has('lost')) told.add('lost'), later(1500, () => aside('lost'))
    else if (r.faded) sr.textContent = T.fades[L]
    else if (r.kind === 'more') once('loose')
    if (r.kind === 'mark') help.miss()
    save()
    later(reduced ? 200 : 1300, check)
  }

  // ------------------------------------------------ the camera nobody should lift
  let lid = false
  camera.addEventListener('click', () => {
    if (lid) return void (sfx('trinco', { vol: 0.12 }), aside('lid'))
    lid = halt = true
    stage.classList.add('is-camera')
    root.dataset.cam = '1'
    sfx('botao', { vol: 0.25 })
    air?.set(0, 0.6)
    wake()
    const f = () => {
      stage.classList.add('is-capped')
      sfx('trinco', { vol: 0.3 })
      aside('camera')
      later(2100, () => {
        stage.classList.remove('is-camera', 'is-capped')
        camera.classList.add('has-lid')
        delete root.dataset.cam
        halt = false
        air?.set(0.12, 3)
        wake()
      })
    }
    later(1700, f)
  })

  // ------------------------------------------------ the leaf of words
  const wordBs = [...leaf.querySelectorAll<HTMLButtonElement>('.tt-word')]
  let numbers = 0
  const keep = (i: number, quiet = false) => {
    const b = wordBs[i]
    if (b.classList.contains('is-on')) return
    const t = WORDS[i].t[L]
    b.classList.add('is-on')
    b.setAttribute('aria-disabled', 'true')
    if (!quiet) sfx('caneta', { vol: 0.2 })
    if (WORDS[i].holds) {
      if (!words.includes(i)) words.push(i)
      b.setAttribute('aria-label', T.written[L] + t)
      if (!quiet) (sr.textContent = T.written[L] + t), save()
      turn.hidden = false
      return
    }
    // one letter after another, in no order
    const span = b.querySelector('span')!
    span.innerHTML = [...t].map((c) => `<i>${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('')
    const all = [...span.children] as HTMLElement[]
    const order = all.map((_, k) => k).sort((p, q) => ((p * 7 + 3) % 11) - ((q * 7 + 3) % 11))
    order.forEach((k, n) => later((reduced ? 500 : 1100) + n * 190, () => all[k].classList.add('is-off')))
    later(1100 + all.length * 190 + 300, () => {
      b.classList.add('is-gone')
      b.setAttribute('aria-label', T.gone[L] + t)
      if (++numbers === 1) aside('number')
      else sr.textContent = T.gone[L] + t
    })
  }
  wordBs.forEach((b, i) => {
    b.addEventListener('click', () => keep(i))
    // the hand may also be rubbed along the word
    b.addEventListener('pointermove', (e) => e.buttons && keep(i))
  })

  // ------------------------------------------------ the scenes
  const setSt = (s: St) => {
    st = s
    root.dataset.st = s
    stage.classList.toggle('is-first', s === 'one')
    asks.hidden = s !== 'ask'
    kept.hidden = s !== 'old'
    leaf.inert = s !== 'words'
    leaf.classList.toggle('is-up', s === 'words')
    camera.hidden = !(s === 'two' || s === 'file')
    paper.tabIndex = ['one', 'two', 'file', 'ask'].includes(s) ? 0 : -1
    help.ok()
    // the page of last time is only given up when a new line is drawn
    if (s !== 'dark' && s !== 'end' && s !== 'old' && !(s === 'one' && !book.marks().length)) save()
  }
  const bring = (n: number, where?: (i: number) => number) => {
    while (herd.length > n) herd.pop()
    while (herd.length < n) {
      const i = herd.length
      const b = beast(placeOf(i), heightOf(i), i + 1, free * 0.94)
      if (where) setX(b, where(i) * free)
      herd.push(b)
    }
    eyes()
    rested()
    wake()
  }
  const one = async () => {
    run++
    setSt('one')
    bring(0)
    await wait(reduced ? 200 : 900)
    bring(1)
    void say('start')
    later(2600, hint)
    await enough(1)
    await wait(500)
    await say('fits')
    void two()
  }
  const two = async (more = true) => {
    run++
    setSt('two')
    const n = book.count()
    bring(3)
    void say('more')
    later(1800, () => book.count() === n && ((hinted = false), hint()))
    await enough(more ? Math.max(3, Math.min(n + 2, 6)) : 3)
    await spoken()
    await wait(700)
    void leafUp()
  }
  const leafUp = async () => {
    run++
    setSt('words')
    turn.hidden = !words.length
    words.forEach((i) => keep(i, true))
    sfx('papel', { vol: 0.35 })
    void say('words')
  }
  turn.addEventListener('click', () => {
    if (st !== 'words') return
    const keys = turn.matches(':focus-visible')
    void group()
    if (keys) paper.focus({ preventScroll: true })
  })
  const group = async () => {
    run++
    setSt('file')
    sfx('papel', { vol: 0.35 })
    bring(7)
    await say('legend')
    await wait(900)
    if (gaze) await wait(600)
    const ok = new Promise<void>((r) => (tripped = r))
    trip = { b: herd[tall ? 0 : 2], t: 0, up: 0 }
    note({ f: 41, to: 33, dur: 4.2, vol: 0.09, attack: 0.9 })
    sfx('agua', { vol: 0.24, rate: 0.3 })
    wake()
    void say('trip')
    await ok
    footfall(0.09, 0.2)
    await spoken()
    await say('back')
    await wait(1400)
    void ask()
  }
  const ask = async () => {
    run++
    trip = null
    setFall(0)
    // whoever stared too long skips a morning: the next one has fewer than it would
    const i = Math.min(HERD.length - 1, day && hurt ? day + 1 : day)
    bring(HERD[i])
    setSt('ask')
    stayB.hidden = HERD[i] === 0
    void say(i ? `day${i}` : 'ask')
  }
  const stayB = $<HTMLButtonElement>('.tt-stay')
  stayB.addEventListener('click', async () => {
    if (st !== 'ask') return
    const keys = stayB.matches(':focus-visible')
    run++
    asks.hidden = true
    hush({ f: 500, q: 0.4, dur: 1.6, vol: 0.03, attack: 0.6 })
    stage.classList.add('is-night')
    await wait(reduced ? 500 : 1500)
    day = Math.min(day + 1, HERD.length - 1)
    bring(0)
    stage.classList.remove('is-night')
    void ask()
    if (keys) $<HTMLButtonElement>(stayB.hidden ? '.tt-shut' : '.tt-stay').focus({ preventScroll: true })
  })
  $('.tt-shut').addEventListener('click', () => st === 'ask' && void shut())
  const shut = async () => {
    run++
    const n = herd.length
    setSt('dark')
    save(true)
    record('scp-2256', Math.max(1, book.count()))
    sfx('livro', { vol: 0.4 })
    paper.classList.add('is-shut')
    void say(n ? 'close' : 'shut')
    await wait(2600)
    dark.hidden = false
    void dark.offsetWidth
    dark.classList.add('is-on')
    air?.set(0.05, 5)
    await wait(reduced ? 600 : 3600)
    herd.length = 0
    rested()
    if (n) steps()
    await wait(n ? 11500 : 2600)
    finish()
  }
  const finish = () => {
    setSt('end')
    dark.hidden = false
    dark.classList.add('is-on')
    const d = new Date(FIRST + day * DAY).toLocaleDateString(L === 'en' ? 'en-GB' : L, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    last.innerHTML = `<p class="tt-date">${esc(d)}</p><p>${esc(T.end1[L])} ${esc(T.end2[L])}</p>${book.marks().length ? `<p>${esc(T.end3[L])}</p>` : ''}<button type="button" class="tt-open">${esc(T.open[L])}</button>`
    last.hidden = false
    last.querySelector('button')!.addEventListener('click', reopen)
    focusEnd(last)
  }
  /** They go away in the dark, one step every ten seconds, each one further. */
  const steps = () => {
    let i = 0
    const next = () => {
      if (st !== 'dark' && st !== 'end') return
      const k = i / 9
      footfall(0.13 * (1 - k) ** 1.6 + 0.004, mix(0.1, 0.8, k))
      const r = document.createElement('i')
      r.className = 'tt-ring'
      r.style.cssText = `--s:${(1 - k * 0.8).toFixed(2)};--o:${(0.8 - k * 0.62).toFixed(2)};left:${(mix(34, 72, k)).toFixed(1)}%`
      dark.append(r)
      later(6500, () => r.remove())
      if (++i < 10) later(PAUSE, next)
      else cap(T.last, 0.8)
    }
    next()
  }
  const PAUSE = 10000
  const reopen = () => {
    run++
    last.hidden = true
    dark.classList.remove('is-on')
    later(reduced ? 50 : 1200, () => (dark.hidden = true))
    paper.classList.remove('is-shut')
    air?.set(0.12, 3)
    again()
    paper.focus({ preventScroll: true })
  }
  /** A clean page and another morning. */
  const again = () => {
    day = 0
    words = []
    hurt = lid = false
    numbers = 0
    told.clear()
    need = null
    book.clear()
    camera.classList.remove('has-lid')
    wordBs.forEach((b, i) => {
      b.className = 'tt-word'
      b.removeAttribute('aria-disabled')
      b.setAttribute('aria-label', T.write[L] + WORDS[i].t[L])
      b.querySelector('span')!.textContent = WORDS[i].t[L]
    })
    point(tall ? 0.3 : 0.4, RULE)
    void one()
  }
  /** Back another day: the page she kept, a little paler. */
  const review = (p: Page) => {
    run++
    const n = Math.max(0, Math.floor((Date.now() - p.at) / DAY))
    book.load(p.s)
    book.age(n / 8)
    const w = (p.w.length ? p.w : [0, 2]).filter((i) => WORDS[i]?.holds)
    kept.querySelector('p')!.textContent = w.map((i) => WORDS[i].t[L]).join(', ')
    setSt('old')
    base = ''
    const t = !p.s.length || n >= 8 ? T.week : n === 0 ? T.same : n === 1 ? T.one1 : T.days
    print(t[L].replace('{n}', String(n)))
    wake()
  }
  $('.tt-fresh').addEventListener('click', () => {
    if (st !== 'old') return
    sfx('papel', { vol: 0.35 })
    again()
    paper.focus({ preventScroll: true })
  })

  // ------------------------------------------------ help, sound, start
  let hinted = false
  const hint = () => {
    if (hinted || (st !== 'one' && st !== 'two')) return
    // the pencil goes to where the page is emptiest
    const full = book.marks().filter((m) => m.tall).map((m) => m.p[0])
    const room = (v: number) => Math.min(1, ...full.map((f) => Math.abs(f - v)))
    if (full.length) point([0.3, 0.5, 0.7, 0.18, 0.6, 0.4].reduce((q, v) => (room(v) > room(q) + 0.01 ? v : q)), RULE)
    pencil.classList.remove('is-hint')
    void pencil.offsetWidth
    pencil.classList.add('is-hint')
  }
  const help = stuck(() => {
    hinted = false
    hint()
    if (base) print(SAY[base][L])
  }, { after: 18, times: 4, when: () => (st === 'one' || st === 'two') && !stroke })
  let air: Layer | null = null
  let wind: Layer | null = null
  void ctx.entered.then(() => {
    if (dead) return
    air = loop('mar', st === 'dark' || st === 'end' ? 0.05 : 0.12)
    wind = loop('vento', 0.05)
  })
  const ro = new ResizeObserver(() => { measure(); point(); book.redraw(); wake() })
  ro.observe(stage)
  window.addEventListener('pointerdown', stir, { passive: true })
  window.addEventListener('pointermove', stir, { passive: true })
  window.addEventListener('keydown', stir)
  const byKey = (e: Event) => root.classList.toggle('is-keys', e.type === 'keydown')
  window.addEventListener('keydown', byKey, true)
  window.addEventListener('pointerdown', byKey, true)

  ctx.onEnd(() => {
    dead = true
    left = performance.now()
    run++
    cancelAnimationFrame(raf)
    clearTimeout(nap)
    clearInterval(auto)
    ro.disconnect()
    help.stop()
    air?.stop()
    wind?.stop()
    document.removeEventListener('visibilitychange', seen)
    window.removeEventListener('pointerdown', stir)
    window.removeEventListener('pointermove', stir)
    window.removeEventListener('keydown', stir)
    window.removeEventListener('keydown', byKey, true)
    window.removeEventListener('pointerdown', byKey, true)
  })

  measure()
  point(tall ? 0.3 : 0.4, RULE)
  setHere(...HERE)
  const fresh = Date.now() - old.at < 12 * 36e5
  if (old.done && back) {
    // only the language changed
    book.load(old.s)
    day = old.day
    finish()
  } else if (old.done) review(old)
  else if (old.at && fresh && (old.s.length || old.st !== 'one')) {
    book.load(old.s)
    ;[day, words, hurt, hinted] = [old.day, old.w.filter((i) => WORDS[i]), old.hurt, true]
    told.add('look')
    if (old.st === 'two') void two(false)
    else if (old.st === 'words') bring(3), void leafUp()
    else if (old.st === 'file') void group()
    else if (old.st === 'ask') void ask()
    else void one()
  } else void one()
}

const PENCIL = `<svg viewBox="-8 -150 16 152" width="16" height="152" aria-hidden="true" focusable="false"><path d="M0 0L-5 -17H5z" fill="#d9c3a0"/><path d="M0 0L-1.700 -6H1.700z" fill="#2b343c"/><path d="M-5 -17H5V-136H-5z" fill="#3d5b70"/><path d="M-5 -17H-1.600V-136H-5z" fill="#587a91"/><path d="M2 -17H5V-136H2z" fill="#2d4657"/><path d="M-5 -136H5V-142H-5z" fill="#c4c9ca"/><path d="M-5 -142H5V-147Q0 -151 -5 -147z" fill="#c98f88"/></svg>`
const CAMERA = `<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true" focusable="false"><path d="M5 12H20L24 5H42L46 12H59Q62 12 62 15V42Q62 45 59 45H5Q2 45 2 42V15Q2 12 5 12z" fill="#33414c"/><path d="M2 19H62V37H2z" fill="#242f38"/><path d="M26 7.500H40L42 12H24z" fill="#5a6c79"/><rect x="50" y="14.500" width="8" height="3" fill="#c98f88"/><circle cx="33" cy="28" r="14" fill="#5a6c79"/><circle cx="33" cy="28" r="11" fill="#18222a"/><circle cx="33" cy="28" r="6.500" fill="#4f7389"/><circle cx="30.500" cy="25.500" r="2" fill="#dfe7ea"/><g class="tt-lid"><circle cx="33" cy="28" r="13.500" fill="#11181e"/><circle cx="33" cy="28" r="10.500" fill="none" stroke="#3a4853" stroke-width="1.400"/></g></svg>`

export function view() {
  const t = (v: Text, L: keyof Text) => esc(v[L])
  return scpPage({
    id: '2256',
    body: (L) => `<section class="tt is-first" aria-labelledby="tt-h">
      <canvas class="tt-sea" aria-hidden="true"></canvas>
      <canvas class="tt-sky" aria-hidden="true"></canvas>
      <div class="tt-mist" aria-hidden="true"></div>
      <canvas class="tt-far" aria-hidden="true"></canvas>
      <div class="tt-head"><p>SCP-2256</p><h1 id="tt-h">${t(T.h, L)}</h1></div>
      <i class="tt-spot" aria-hidden="true"></i>
      <button type="button" class="tt-look" aria-label="${t(T.sea, L)}"></button>
      <p class="tt-say" aria-hidden="true"></p>
      <div class="tt-paper" role="group" tabindex="0" aria-label="${t(T.paper, L)}">
        <canvas class="tt-page" aria-hidden="true"></canvas>
        <div class="tt-pencil" aria-hidden="true">${PENCIL}</div>
        <button type="button" class="tt-camera" aria-label="${t(T.camera, L)}" title="${t(T.camera, L)}" hidden>${CAMERA}</button>
        <div class="tt-asks" hidden><button type="button" class="tt-shut">${t(T.close, L)}</button><button type="button" class="tt-stay">${t(T.stay, L)}</button></div>
        <div class="tt-kept" hidden><p></p><button type="button" class="tt-fresh">${t(T.turn, L)}</button></div>
        <div class="tt-leaf">${WORDS.map((w) => `<button type="button" class="tt-word" aria-label="${t(T.write, L)}${t(w.t, L)}"><span aria-hidden="true">${t(w.t, L)}</span></button>`).join('')}<button type="button" class="tt-turn" hidden>${t(T.turn, L)}</button></div>
        <div class="tt-board" aria-hidden="true"><span>${t(T.month, L)}</span></div>
      </div>
      <div class="tt-finder" aria-hidden="true"><b></b></div>
      <div class="tt-veil" aria-hidden="true"></div>
      <div class="tt-dark" hidden><div class="tt-last" hidden></div></div>
      <p class="tt-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: {
      about: [
        x('A species of animal from the South Pacific, the largest that ever lived. Adults passed 1,000 metres in height and never weighed more than four tonnes, so thin that they looked like giraffes stretched upwards. Their feet were broad and shaped like dishes, and they walked on the surface of the sea without sinking.', 'Uma espécie de animal do Pacífico Sul, a maior que já existiu. Os adultos passavam de mil metros de altura e não pesavam mais de quatro toneladas, tão finos que pareciam girafas esticadas para cima. Os pés eram largos e tinham forma de prato, e eles andavam na superfície do mar sem afundar.'),
        x('They hid by leaving the mind: almost nobody could see one, or remember it later. The people of one island, Maikiti, had seen them for centuries. There they were kind, forgetful spirits who kept the sky and the water from mixing, and when they got distracted there was a storm. The Foundation only learned of them in 1991.', 'Eles se escondiam saindo da cabeça das pessoas: quase ninguém conseguia ver um deles, nem lembrar depois. O povo de uma ilha, Maikiti, os via havia séculos. Lá eles eram espíritos bondosos e esquecidos, que não deixavam o céu e a água se misturarem, e quando se distraíam vinha tempestade. A Fundação só soube deles em 1991.'),
        x('There were already slightly fewer in 1992, and from 1994 the fall was steep. In 2002 the team learned that being watched hurt them, and the next year it cut the watching back. The numbers kept falling. The last one died near Tokelau on 30 October 2006.', 'Em 1992 já havia um pouco menos, e a partir de 1994 a queda foi grande. Em 2002 a equipe descobriu que ser observado fazia mal a eles, e no ano seguinte passou a observar bem menos. A queda continuou. O último morreu perto de Tokelau, em 30 de outubro de 2006.'),
      ],
      contain: [
        x('There is nothing left to contain except what was written. Photographs faded within minutes. Pencil and vague words last longer, so the digital file stays vague and the details are on paper, in a vault at Site-19.', 'Não sobrou nada para conter, só o que foi escrito. As fotografias sumiam em minutos. Lápis e palavras vagas duram mais, por isso a ficha digital é vaga e os detalhes ficam em papel, num cofre do Site-19.'),
        x('Since 2010 the paper has been fading too, and nobody knows how to stop it.', 'Desde 2010 o papel também está se apagando, e não se sabe como impedir.'),
      ],
    },
    ours: x('The woman on the beach, the mornings of April 2004, how many passed on each day and the stumble you can see are SCPVerse creations. So is seeing them from the corner of the eye: in the article, outsiders needed help to see them at all. Maikiti and its beliefs were invented by the author of the article.', 'A pesquisadora da praia, as manhãs de abril de 2004, quantos passaram em cada dia e o tropeço que se vê são criação do SCPVerse. Enxergar pelo canto do olho também: na ficha, quem era de fora precisava de ajuda até para vê-los. Maikiti e as suas crenças foram inventadas pelo autor da ficha.'),
  })
}
