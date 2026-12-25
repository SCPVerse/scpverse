// SCP-2950: it takes the form most people think it has. You show a chair to seven new employees. What you say is what
// they come to believe, and what four of them believe is what stands there; every line of the page that names it goes
// along. A book that nobody brought says something worse. Then the dullest sentence on the page is the only one that helps.
import './scp2950.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { acsBar, bindAcs } from '../../ui/acs-bar'
import { acsOf } from '../../ui/acs-of'
import { loop, voice } from '../../audio/samples'
import { sounds } from '../scp173/reader'
import { bookX, frame, LAMP, paint, reachOf, still, toPx, type Form } from './scp2950-forms'
import { cover, COVER, HERE, HIDDEN, PAGES, SAID, T, tab, title, type Key } from './scp2950-lines'
import { people } from './scp2950-class'
import type { Stage } from './scp2950-stage'

const KNOWS = '2950.knows'
const CLASSES = '2950.classes'
const HALF = 4 // of seven
type Phase = 'intro' | 'free' | 'read' | 'thing' | 'end' | 'empty' | 'letter' | 'known'

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const room = $('.ch')
  const cv = $<HTMLCanvasElement>('.ch-v')
  const h1 = $('.ch-t')
  const line = $('.ch-l')
  const news = $('.ch-n')
  const say = $<HTMLButtonElement>('.ch-say')
  const lampB = $<HTMLButtonElement>('.ch-lamp')
  const sw = $<HTMLButtonElement>('.ch-sw')
  const floorBook = $<HTMLButtonElement>('.ch-bk')
  const env = $<HTMLButtonElement>('.ch-env')
  const open = $('.ch-open')
  const letter = $('.ch-letter')
  const after = $('.ch-after')
  const heads = [...main.querySelectorAll<HTMLElement>('.ch-p')]
  const fx = sounds()
  const hum = loop('lampada', 0.1)
  const air = loop('ventilacao', 0.07)
  const never = new Promise<never>(() => {})
  let alive = true
  ctx.onEnd(() => {
    alive = false
    hum.stop()
    air.stop()
    fx.stop()
    spoken()
    gsap.killTweensOf([look, reach])
  })

  // ------------------------------------------------ the state of the room
  let phase: Phase = 'intro'
  let form: Form = 'chair'
  let lit = true
  let busy = true
  let step = 0
  let changes = 0
  let asked = false
  let page = 0
  let cycle = 0
  /** What each of the seven thinks it is. */
  let think: Form[] = heads.map(() => 'chair')
  const seen = new Set<Form>()
  const agree = (f: Form) => think.filter((x) => x === f).length

  // ------------------------------------------------ the picture
  const look = still()
  /** The lamp as a share of its reach, -1 to 1. */
  const reach = { r: 0.3 }
  let f = frame(1, 1)
  let three: Stage | null = null
  let flat: CanvasRenderingContext2D | null = null
  let dirty = true
  let onScreen = true
  let raf = 0
  let before = performance.now()
  const zone = (): Form | null => (form === 'book' || (phase !== 'free' && phase !== 'intro') || Math.abs(reach.r) < 0.62 ? null : reach.r < 0 ? 'dog' : 'ladder')
  const place = (el: HTMLElement, x: number, y: number, z: number) => {
    const [px, py] = toPx(f, x, y, z)
    el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%, -50%)`
    return px
  }
  const lay = () => {
    look.lamp = reach.r * reachOf(f)
    const px = place(lampB, look.lamp, LAMP.y - 0.05, LAMP.z)
    const side = px > f.w - 120 ? -1 : 1
    place(sw, look.lamp + (side * 74) / toPx(f, 0, 0, LAMP.z)[2], LAMP.y - 0.05, LAMP.z)
    place(floorBook, bookX(f, look.book || 1), 0.03, 0.3)
    place(env, 0.03, 0.53, -0.05)
    room.style.setProperty('--lx', `${(((px / f.w) * 2 - 1) * -5).toFixed(1)}px`)
  }
  const size = () => {
    const w = room.clientWidth
    const h = room.clientHeight
    if (!w || !h) return
    f = frame(w, h)
    if (three) three.size(f)
    else if (flat) {
      const r = Math.min(devicePixelRatio || 1, 2)
      cv.width = w * r
      cv.height = h * r
      flat.setTransform(r, 0, 0, r, 0, 0)
    }
    lay()
    dirty = true
  }
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    if (!onScreen || document.hidden) return
    const want = Math.max(0, Math.min(1, (Math.abs(reach.r) - 0.36) / 0.26))
    // only while somebody is still willing to see things in it
    const to = form === 'book' || !(phase === 'free' || phase === 'intro' || phase === 'read') ? 0 : want * want * (3 - 2 * want)
    if (want > 0 && form !== 'book' && look.sk < 0.02) look.sb = reach.r < 0 ? 'dog' : 'ladder'
    if (look.sb !== (reach.r < 0 ? 'dog' : 'ladder') && look.sk > 0) {
      look.sk = Math.max(0, look.sk - dt * 8) // crossing over: this one goes first
      dirty = true
    } else if (Math.abs(to - look.sk) > 0.001) {
      look.sk += (to - look.sk) * Math.min(1, reduced ? 1 : dt * 14)
      dirty = true
    }
    if (!reduced && look.lit > 0.01 && (form === 'dog' || form === 'book' || look.sb === 'dog')) {
      look.t += dt
      dirty = true
    }
    if (!dirty) return
    dirty = false
    if (three) three.draw(look)
    else if (flat) paint(flat, f, look)
  }
  const mark = () => void (dirty = true)
  const tween = (to: Partial<typeof look>, duration: number, ease = 'power2.inOut') => gsap.to(look, { ...to, duration: reduced ? Math.min(duration, 0.01) : duration, ease, onUpdate: mark, onComplete: mark, overwrite: 'auto' })
  const ro = new ResizeObserver(size)
  const io = new IntersectionObserver((e) => {
    onScreen = e[e.length - 1].isIntersecting
    mark()
  })
  void import('./scp2950-stage')
    .then((m) => m.stage(cv), () => null)
    .then((st) => {
      if (!alive) return st?.stop()
      three = st
      if (!st) flat = cv.getContext('2d')
      room.classList.add('is-up')
      ro.observe(room)
      io.observe(room)
      size()
      raf = requestAnimationFrame(tick)
    })
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    three?.stop()
  })

  // ------------------------------------------------ what everybody calls it
  const paras = [...main.querySelectorAll<HTMLElement>('.spf-b > div:first-child p')]
  const call = (x: Form) => {
    h1.textContent = title(x, L)
    document.title = `${tab(x, L)} · SCPVerse`
    cover(x, L).forEach((t, i) => (paras[i].textContent = t))
    room.dataset.form = x
  }
  /** What is ours is said as soon as there is something of ours on the screen, and no sooner. */
  const owns = document.createElement('p')
  main.querySelector('.sp-file footer p:nth-of-type(2)')!.after(owns)
  owns.hidden = true
  const own = (t: string) => {
    owns.textContent = t
    owns.hidden = false
  }
  let told = false
  /** The file grows the lines that only one person may see. */
  const reveal = () => {
    if (told) return
    told = true
    const p = (t: string) => {
      const e = document.createElement('p')
      e.className = 'ch-x'
      e.textContent = t
      return e
    }
    const [about, contain] = [...main.querySelectorAll('.spf-b > div')]
    about.append(...HIDDEN.about.map((t) => p(t[L])))
    contain.append(...HIDDEN.contain.map((t) => p(t[L])))
    main.querySelector('.spf-c')!.textContent = `SCP-2950 · ${HIDDEN.cls[L]}`
    const all = acsOf('2950')
    const bar = main.querySelector('.sp-file .acx')
    if (all && bar) {
      // Safe is for everybody else: whoever has read the letter is told Keter
      bar.outerHTML = acsBar({ ...all, contain: 'keter' }, L)
      ctx.onEnd(bindAcs(main.querySelector<HTMLElement>('.sp-file')!))
    }
    own(HIDDEN.ours[L])
    owns.className = 'ch-x'
  }

  // ------------------------------------------------ talking
  let hurry = () => {}
  let spoken = () => {}
  const pause = (ms: number) =>
    new Promise<void>((r) => {
      const id = ctx.later(ms, () => r())
      hurry = () => {
        clearTimeout(id)
        r()
      }
    })
  const quiet = () => {
    line.textContent = ''
    line.classList.remove('is-on')
    heads.forEach((h) => h.classList.remove('is-talk'))
  }
  /** Counts what has been said, so a line that was cut short does not wipe the one that cut it. */
  let turnNo = 0
  const speak = async (key: Key) => {
    const me = ++turnNo
    const { who, t } = SAID[key]
    const head = heads[who]
    heads.forEach((h) => h.classList.toggle('is-talk', h === head))
    line.textContent = t[L]
    line.classList.add('is-on')
    const r = head.getBoundingClientRect()
    const w = line.offsetWidth
    const at = r.left + r.width / 2 - room.getBoundingClientRect().left
    const x = Math.max(16, Math.min(f.w - w - 16, at - w / 2))
    line.style.left = `${x}px`
    line.style.setProperty('--at', `${Math.max(14, Math.min(w - 14, at - x))}px`)
    const pan = (at / f.w) * 1.4 - 0.7
    const v = await voice(`2950.${key}`, { pan, vol: lit ? 0.85 : 0.7 })
    if (!alive) return v.stop(), never
    if (me !== turnNo) return v.stop()
    if (v.on) {
      spoken = v.stop
      await Promise.race([v.done, pause(v.seconds * 1000 + 400)])
      v.stop()
    } else {
      hush({ f: 420 + who * 45, to: 300, q: 1.4, dur: 0.16, vol: 0.035, pan })
      await pause(750 + t[L].length * 46)
    }
    if (!alive) return never
    if (me !== turnNo) return
    quiet()
    await pause(140)
  }
  /** One of them changes their mind: you see it in the neck. */
  const turn = (who: number, to: Form) => {
    think[who] = to
    heads[who].classList.add('is-sure')
    fx.play('tecido', { vol: 0.1, pan: who / 3 - 1 })
  }
  const settle = () => heads.forEach((h) => h.classList.remove('is-sure'))
  const change = (to: Form) => {
    look.a = form
    look.b = to
    look.k = 0
    form = to
    changes++
    call(to)
    news.textContent = s.it[to]
    if (!told) own(to === 'book' ? s.ours[1] : s.ours[0])
    if (to === 'book') {
      look.grow = 0
      look.legs = 1
    }
    tween({ k: 1 }, 1.15, 'none')
    if (lit) {
      fx.play('cadeira', { vol: 0.35, rate: 1.15 })
      for (let i = 0; i < 5; i++) note({ f: 620 + i * 90, to: 480, dur: 0.07, vol: 0.02, at: 0.12 + i * 0.17, type: 'triangle' })
      cap({ en: 'metal folding', 'pt-BR': 'metal dobrando' })
    }
    words()
  }
  const believe = async (to: Form, keys: Key[], then: Key[]) => {
    busy = true
    words()
    settle()
    let n = agree(to)
    for (const k of keys) {
      await speak(k)
      turn(SAID[k].who, to)
      n++
    }
    await pause(420)
    // the fourth one does not even speak
    const rest = heads.map((_, i) => i).filter((i) => think[i] !== to)
    if (n < HALF && rest.length) turn(rest.shift()!, to)
    change(to)
    await pause(1250)
    for (const i of rest) turn(i, to)
    for (const k of then) await speak(k)
    settle()
    busy = false
    words()
  }

  // ------------------------------------------------ what you would say now
  const thought = (): string => {
    if (phase === 'intro') return [s.chair, s.comfy, s.all][step]
    const z = zone()
    if (phase === 'free' && lit && z && z !== form) return z === 'dog' ? s.dog : s.ladder
    return phase === 'free' && form !== 'chair' && !asked ? s.was : s.chair
  }
  const words = () => {
    const t = thought()
    const b = say.querySelector('b')!
    if (b.textContent !== t) b.textContent = t
    say.classList.toggle('is-wait', busy)
    say.hidden = !(phase === 'intro' || phase === 'free' || phase === 'thing')
    open.hidden = phase !== 'read'
    after.hidden = phase !== 'known' && phase !== 'empty'
    after.querySelectorAll<HTMLElement>('[data-a]').forEach((e) => (e.hidden = (e.dataset.a === 'open') !== (phase === 'empty')))
    env.hidden = phase !== 'empty'
    floorBook.hidden = !(look.book && phase === 'free')
    floorBook.classList.toggle('is-wait', busy)
    lampB.setAttribute('aria-valuenow', String(Math.round(reach.r * 100)))
    const z = zone()
    lampB.setAttribute('aria-valuetext', `${s.where[reach.r < -0.4 ? 'l' : reach.r > 0.4 ? 'r' : 'c']}, ${s.sh[z ?? form]}`)
    sw.setAttribute('aria-label', lit ? s.off : s.on)
    room.classList.toggle('is-out', !lit)
    root.classList.toggle('is-out', !lit)
  }
  const free = () => {
    busy = false
    words()
  }

  const bookComes = async () => {
    if (changes < 2 || look.book || phase !== 'free') return
    busy = true
    words()
    await pause(900)
    // on the side the lamp is not
    look.book = reach.r > 0 ? -1 : 1
    lay()
    mark()
    await speak('n1')
    free()
  }
  /** You open your mouth. */
  const talk = async () => {
    help.ok()
    if (busy) return hurry()
    note({ f: 196, to: 176, dur: 0.12, vol: 0.03 })
    say.classList.remove('is-said')
    void say.offsetWidth
    say.classList.add('is-said')
    busy = true
    words()
    if (phase === 'intro') {
      const said = [['a1', 'a2', 'a3', 'why'], ['b1', 'b2'], ['c1']][step] as Key[]
      for (const k of said) await speak(k)
      if (++step > 2) phase = 'free'
      return free()
    }
    if (phase === 'thing') return dark()
    const z = lit ? zone() : null
    if (z && z !== form) {
      asked = false
      await believe(z, z === 'dog' ? ['d1', 'd2', 'd3'] : ['l1', 'l2', 'l3'], z === 'dog' ? ['d4', 'd5'] : ['l4', 'l5'])
      return bookComes()
    }
    if (form === 'chair') {
      await speak((['k1', 'k2', 'k3'] as const)[cycle++ % 3])
      return free()
    }
    if (!asked) {
      // nobody in the room has ever seen a chair here
      await speak('w1')
      await speak(form === 'dog' ? 'w2d' : 'w2l')
      asked = true
      return free()
    }
    await believe('chair', ['r1', 'r2', 'a2'], ['a3'])
    asked = false
    await bookComes()
  }

  // ------------------------------------------------ the book
  const pick = async (given = false) => {
    if (phase !== 'free' || !look.book) return
    if (busy) return hurry()
    phase = 'read'
    look.book = 0
    mark()
    page = 0
    if (given) {
      busy = true
      words()
      open.hidden = true
      await speak('n2')
      busy = false
    }
    leaf()
    words()
    fx.play('livro', { vol: 0.4 })
    $<HTMLButtonElement>('.ch-read').focus({ preventScroll: true })
  }
  const leaf = () => {
    const q = $('.ch-open q')
    q.textContent = PAGES[page][L]
    open.classList.remove('is-turn')
    void open.offsetWidth
    open.classList.add('is-turn')
  }
  const read = async () => {
    help.ok()
    if (busy) return hurry()
    busy = true
    open.classList.add('is-wait')
    note({ f: 174, to: 150, dur: 0.2, vol: 0.035 })
    await pause(500)
    if (page === 0) {
      turn(2, 'book')
      await speak('e1')
      turn(0, 'book')
      await pause(400)
    } else if (page === 1) {
      turn(3, 'book')
      await pause(500)
      turn(4, 'book')
      change('book')
      tween({ grow: 0.5 }, 4, 'power1.inOut')
      steps()
      await speak('e2')
    } else {
      ;[1, 5, 6].forEach((i) => turn(i, 'book'))
      tween({ grow: 0.82 }, 5, 'power1.inOut')
      phase = 'thing'
      words()
      news.textContent = s.shut
      fx.play('livro', { vol: 0.25, rate: 0.8 })
      room.classList.add('is-fear')
      await speak('e3')
      settle()
      if (lit) {
        sw.classList.add('is-call')
        await speak('e4')
      }
      open.classList.remove('is-wait')
      say.focus({ preventScroll: true })
      return free()
    }
    page++
    fx.play('papel', { vol: 0.35 })
    leaf()
    open.classList.remove('is-wait')
    busy = false
  }
  /** Too many feet. You can count them with your eyes closed. */
  const steps = () => {
    if (!alive || form !== 'book') return
    const n = look.legs
    if (!document.hidden && onScreen) {
      const pan = Math.random() * 1.6 - 0.8
      fx.play(Math.random() < 0.3 ? 'cadeira' : 'passo-metal', { vol: 0.05 + 0.13 * look.grow, rate: 0.7 + Math.random() * 0.7, pan })
      if (Math.random() < 0.25) note({ f: 43, to: 39, dur: 3.5, vol: 0.05 * look.grow, attack: 1.2 })
      if (Math.random() < 0.12) cap(n > 0.6 ? { en: 'many metal feet', 'pt-BR': 'muitos pés de metal' } : { en: 'a few metal feet', 'pt-BR': 'alguns pés de metal' }, pan)
    }
    ctx.later(220 + (1 - n) * 900 + Math.random() * 260, steps)
  }

  // ------------------------------------------------ the light
  let flipped = -1e4
  const toggle = async (force = false) => {
    // a key held down must not make the whole screen flash
    if (!force && performance.now() - flipped < 450) return
    flipped = performance.now()
    help.ok()
    lit = !lit
    fx.play('botao', { vol: 0.5 })
    hum.set(lit ? 0.1 : 0, 0.2)
    sw.classList.remove('is-call')
    news.textContent = lit ? s.on0 : s.off0
    gsap.to(look, { lit: lit ? 1 : 0, duration: lit ? 0.24 : 0.16, ease: 'power1.out', onUpdate: mark, onComplete: mark, overwrite: 'auto' })
    words()
    if (phase !== 'thing' || !lit) return
    hurry()
    if (form === 'chair') return leave()
    // too soon: they look, and it is there
    busy = true
    think = think.map(() => 'book')
    cycle = 0
    words()
    tween({ grow: 0.88, legs: 1 }, 3)
    sw.classList.add('is-call')
    await speak('y1')
    if (phase === 'thing') free()
  }
  /** Nobody can doubt what they are looking at. In the dark there is only what somebody says. */
  const dark = async () => {
    if (lit) {
      sw.classList.add('is-call')
      await speak((['f1', 'f2', 'f3'] as const)[cycle++ % 3])
      help.miss()
      return free()
    }
    const n = agree('chair')
    if (n >= 7) {
      await speak('y2')
      return free()
    }
    await pause(Math.max(250, 1300 - n * 260))
    if (lit) return free()
    const k = (['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7'] as const)[n]
    think[SAID[k].who] = 'chair'
    await speak(k)
    // the light came on in the middle of the sentence, and with it what they had forgotten
    if (lit) return
    const m = agree('chair')
    if (form === 'book') {
      tween({ legs: Math.max(0, 1 - m / HALF), grow: Math.max(0.12, 0.82 - m * 0.18) }, 0.8)
      fx.play('metal', { vol: 0.2, rate: 0.8 + m * 0.12 })
      if (m >= HALF) {
        change('chair')
        look.legs = look.grow = 0
        gsap.killTweensOf(look, 'legs,grow')
        fx.play('cadeira', { vol: 0.6 })
        note({ f: 520, to: 430, dur: 0.12, vol: 0.05, at: 0.25, type: 'triangle' })
        cap({ en: 'one folding chair, opening', 'pt-BR': 'uma cadeira dobrável se abrindo' })
        room.classList.remove('is-fear')
        await pause(900)
        sw.classList.add('is-call')
        if (!lit) await speak('y2')
      }
    }
    free()
  }

  // ------------------------------------------------ they go, and one envelope stays
  const leave = async () => {
    phase = 'end'
    busy = true
    think = think.map(() => 'chair')
    room.classList.remove('is-fear')
    words()
    call('chair')
    await pause(1300)
    for (const k of ['g1', 'g2', 'g3', 'g4'] as Key[]) await speak(k)
    for (const i of [1, 5, 0, 4, 2, 6, 3]) {
      heads[i].classList.add('is-gone')
      fx.play('passo-concreto', { vol: 0.2, pan: i / 3 - 1 })
      await pause(reduced ? 60 : 330)
    }
    await pause(700)
    fx.play('porta-madeira', { vol: 0.35, pan: -0.8 })
    const n = getNote(CLASSES, 0) + 1
    setNote(CLASSES, n)
    record('scp-2950', n)
    await pause(1500)
    room.classList.add('is-empty')
    look.note = 1
    mark()
    fx.play('papel', { vol: 0.2 })
    phase = 'empty'
    busy = false
    news.textContent = s.there
    words()
    $<HTMLButtonElement>('[data-a="open"]').focus({ preventScroll: true })
  }
  const unfold = () => {
    phase = 'letter'
    setNote(KNOWS, true)
    reveal()
    look.note = 0
    mark()
    letter.hidden = false
    letter.classList.remove('is-dull')
    fx.play('papel-grande', { vol: 0.35 })
    words()
    focusEnd(letter)
  }
  /** You say it to nobody, and the paper agrees. */
  const lie = async () => {
    if (letter.classList.contains('is-dull')) return
    letter.classList.add('is-dull')
    note({ f: 196, to: 176, dur: 0.12, vol: 0.03 })
    await pause(reduced ? 3600 : 4600)
    letter.hidden = true
    phase = 'known'
    words()
    $<HTMLButtonElement>('[data-a="next"]').focus({ preventScroll: true })
  }
  const begin = async (again = false) => {
    phase = 'intro'
    step = changes = page = cycle = 0
    asked = false
    form = 'chair'
    think = heads.map(() => 'chair')
    seen.clear()
    Object.assign(look, { a: 'chair', b: 'chair', k: 1, grow: 0, legs: 0, book: 0, note: 0 })
    call('chair')
    busy = true
    room.classList.remove('is-empty')
    if (!lit) void toggle(true)
    gsap.to(reach, { r: 0.3, duration: reduced ? 0 : 0.6, onUpdate: () => (lay(), mark()) })
    words()
    if (again) {
      say.focus({ preventScroll: true })
      fx.play('porta-madeira', { vol: 0.35, pan: -0.8 })
      for (const h of [...heads].sort(() => Math.random() - 0.5)) {
        h.classList.remove('is-gone')
        await pause(reduced ? 40 : 200)
      }
    }
    await pause(900)
    await speak('what')
    free()
  }

  // ------------------------------------------------ hands
  const shadowTalk = () => {
    const z = zone()
    if (phase !== 'free' || busy || !lit || !z || z === form || seen.has(z)) return
    seen.add(z)
    busy = true
    words()
    void speak(z === 'dog' ? 'd0' : 'l0').then(free)
  }
  let rolled = 0
  const move = (r: number) => {
    const was = zone()
    reach.r = Math.max(-1, Math.min(1, r))
    lay()
    mark()
    if (performance.now() - rolled > 90) {
      rolled = performance.now()
      hush({ f: 240, to: 200, q: 0.8, dur: 0.12, vol: 0.05, pan: reach.r * 0.6 })
    }
    if (zone() !== was) words()
  }
  let grab: { x: number; r: number } | null = null
  lampB.addEventListener('pointerdown', (e) => {
    if (e.button) return
    grab = { x: e.clientX, r: reach.r }
    lampB.setPointerCapture(e.pointerId)
    lampB.classList.add('is-held')
    help.ok()
  })
  lampB.addEventListener('pointermove', (e) => {
    if (grab) move(grab.r + (e.clientX - grab.x) / (reachOf(f) * toPx(f, 0, 0, LAMP.z)[2]))
  })
  const drop = () => {
    if (!grab) return
    grab = null
    lampB.classList.remove('is-held')
    words()
    ctx.later(450, shadowTalk)
  }
  lampB.addEventListener('pointerup', drop)
  lampB.addEventListener('pointercancel', drop)
  lampB.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -0.15, ArrowDown: -0.15, ArrowRight: 0.15, ArrowUp: 0.15, Home: -2, End: 2 }[e.key]
    if (!d) return
    e.preventDefault()
    help.ok()
    move(reach.r + d)
    words()
    ctx.later(700, shadowTalk)
  })
  sw.addEventListener('click', () => void toggle())
  say.addEventListener('click', () => void talk())
  floorBook.addEventListener('click', () => void pick())
  $('.ch-read').addEventListener('click', () => void read())
  env.addEventListener('click', unfold)
  $('.ch-lie').addEventListener('click', () => void lie())
  after.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a
    if (a === 'open' || a === 'again') unfold()
    if (a === 'next') void begin(true)
    if (a === 'file') {
      const file = main.querySelector<HTMLElement>('.sp-file')!
      file.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
      focusEnd(file)
    }
  })

  const help = stuck(
    () => {
      if (phase === 'intro' || phase === 'read') {
        const b = phase === 'read' ? $('.ch-read') : say
        b.classList.remove('is-call')
        void b.offsetWidth
        return b.classList.add('is-call')
      }
      if (phase === 'free' && look.book) return void pick(true)
      busy = true
      words()
      if (phase === 'thing' && (lit || agree('chair') >= HALF)) sw.classList.add('is-call')
      void speak(phase === 'free' ? 'c1' : lit ? 'f3' : agree('chair') >= HALF ? 'y2' : 'z1').then(free)
    },
    { after: 16, times: 12, when: () => !busy && ['intro', 'free', 'read', 'thing'].includes(phase) },
  )
  ctx.onEnd(help.stop)

  // ------------------------------------------------ coming in
  if (getNote(KNOWS, false)) {
    // the room is empty between two groups, and the file says to you what it says to nobody else
    phase = 'known'
    busy = false
    heads.forEach((h) => h.classList.add('is-gone'))
    room.classList.add('is-empty')
    reveal()
    words()
  } else {
    words()
    void ctx.entered.then(() => (alive ? begin() : undefined))
  }
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '2950',
    body: (L) => {
      const s = T[L]
      return `<section class="ch" aria-labelledby="ch-t"><h1 class="ch-t" id="ch-t">${title('chair', L)}</h1>
        <canvas class="ch-v" aria-hidden="true"></canvas>
        <div class="ch-f" role="group" aria-label="${s.region}">
          <button type="button" class="ch-lamp" role="slider" aria-label="${s.lamp}" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="30"><svg viewBox="0 0 120 24" aria-hidden="true"><path d="M14 4L5 12l9 8M106 4l9 8-9 8"/></svg></button>
          <button type="button" class="ch-sw"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="4" width="22" height="32" rx="4"/><path d="M20 10v7"/><circle cx="20" cy="27" r="3.6"/></svg></button>
          <button type="button" class="ch-bk" aria-label="${s.book}" hidden></button>
          <button type="button" class="ch-env" aria-label="${s.open}" hidden></button>
        </div>
        ${people()}
        <div class="ch-u"><p class="ch-l" role="status"></p><p class="ch-n sr-only" role="status"></p>
          <button type="button" class="ch-say"><span>${s.say}</span> <b></b></button>
          <div class="ch-open" hidden><i aria-hidden="true"></i><div><q></q><button type="button" class="ch-read">${s.read}</button></div></div>
          <div class="ch-after" hidden><button type="button" data-a="open">${s.open}</button><button type="button" data-a="next">${s.next}</button><button type="button" class="is-low" data-a="again">${s.again}</button><button type="button" class="is-low" data-a="file">${s.file}</button></div></div>
        <article class="ch-letter" hidden><div class="ch-ink">${s.letter.map((p) => `<p>${esc(p)}</p>`).join('')}<p>${s.sign}</p></div>
          <div class="ch-dull" aria-hidden="true"><p>SCP-2950</p>${cover('chair', L).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
          <button type="button" class="ch-lie"><span>${s.say}</span> <b>${s.just}</b></button></article></section>`
    },
    mount,
    file: COVER,
    ours: { en: 'The room, the seven people and the lamp are SCPVerse creations. The chair comes from the file.', 'pt-BR': 'A sala, as sete pessoas e a lâmpada são criação do SCPVerse. A cadeira vem da ficha.' },
  })
}
