// SCP-035, the porcelain mask. Looking at it brings the picture closer and shuts the room out: only the face, its voice and
// the one small thing it asks for next, which is done with the hand. The visitor's own “no” wears thin the longer they
// stay. From its first request on, one step back is always there: from the yellow line the whole room is in sight again,
// with everything that has been done to it, and the recorder's needle lying still while the mask talks. The visit ends as
// the tape heard it: a person alone in a room, saying yes.
import './style.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { GONE, Time } from '../../ui/scene-time'
import { cell, earpiece, inside, part, PARTS } from './art'
import { ABOUT, AGAIN, ALMOST, ASKS, BYE, CALL, CONTAIN, EYES, FOUND, HERE, IRENE, LATCH, LIKES, MINE, NO, OPEN, OURS, PAPER, PLEA, STAY, T, UNDO, WARN, WHY, x, type Ask, type IreneId, type Like } from './lines'

type Phase = 'line' | 'near' | 'back' | 'eyes' | 'dark' | 'end'
interface Beat { at: number; t: Text; mine?: boolean }
interface Visit {
  ph: Phase
  done: Ask[]
  /** Refused twice since the last step back. */
  refused: Ask[]
  /** Everything it already asked for once: the next time it asks for less. */
  asked: Ask[]
  /** How thin the word “no” has worn, 0 to 5. */
  soft: number
  /** How far past the line, and the furthest it ever got: that is what the dust keeps. */
  steps: number; far: number
  liked: Like[]; looks: number; undone: boolean; needle: boolean
  /** The third latch was undone, and somebody else had to end it. */
  cut: boolean
  /** It has asked for something at least once. */
  met: boolean
  t0: number; tape: Beat[]
}
interface Kept { at: number; done: Ask[] }
const fresh = (): Visit => ({ ph: 'line', done: [], refused: [], asked: [], soft: 0, steps: 0, far: 0, liked: [], looks: 0, undone: false, needle: false, cut: false, met: false, t0: 0, tape: [] })
/** A change of language or of calm mode builds the page again, in the middle of a sentence. */
let left: { at: number; s: Visit } | null = null

interface Box { x: number; y: number; w: number; h: number }
const FACE: Box = { x: 0, y: 392, w: 290, h: 330 }
const SHOT: Record<Ask, Box> = {
  lamp: { x: 104, y: 330, w: 450, h: 380 }, glass: { x: 0, y: 398, w: 330, h: 350 }, ear: { x: 0, y: 392, w: 280, h: 320 },
  l1: { x: 0, y: 462, w: 330, h: 330 }, l2: { x: 0, y: 470, w: 320, h: 310 }, l3: { x: 0, y: 478, w: 310, h: 290 },
}
/** Where each thing is, in the units of the drawing. */
const SPOT: Record<Exclude<Ask, 'ear'>, Box> = {
  lamp: { x: 232, y: 236, w: 130, h: 140 }, glass: { x: 0, y: 395, w: 276, h: 300 },
  l1: { x: -84, y: 556, w: 76, h: 86 }, l2: { x: 0, y: 556, w: 76, h: 86 }, l3: { x: 84, y: 556, w: 76, h: 86 },
}

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.pm'), svg = $<SVGSVGElement>('.pm-svg'), panel = $('.pm-panel'), sayP = $('.pm-say'), irP = $('.pm-ir')
  const doB = $<HTMLButtonElement>('.pm-do'), earB = $<HTMLButtonElement>('.pm-ear')
  const noB = $<HTMLButtonElement>('.pm-no'), goB = $<HTMLButtonElement>('.pm-go'), backB = $<HTMLButtonElement>('.pm-back'), outB = $<HTMLButtonElement>('.pm-out')
  const fixes = [...main.querySelectorAll<HTMLButtonElement>('.pm-fix')]
  const eyesP = $('.pm-eyes'), endP = $('.pm-end')
  const wiped = $<SVGPathElement>('.pm-wiped'), shade = $<SVGGElement>('.pm-shade'), rec = $('.pm-rec')
  const bars = [...main.querySelectorAll<SVGGElement>('.pm-bar')]
  const tm = new Time()
  /** It never forgets: what was done for it last time, whether that visit ended or was walked out of. */
  let kept = getNote<Kept | null>('035.visit', null)
  const keep = () => setNote('035.visit', (kept = { at: Date.now(), done: [...S.done] }))
  const S: Visit = left && performance.now() - left.at < 500 ? left.s : fresh()
  const rebuilt = !!left
  left = null
  const has = (k: Ask) => S.done.includes(k)
  let keyed = false

  // ------------------------------------------------ the picture
  let now = { x: 0, y: 600, s: 1 }
  let want: Box = FACE
  let moving = 0
  const wide = () => stage.clientWidth >= 820 && stage.clientWidth > stage.clientHeight
  const room = (): Box => (wide() ? { x: -46, y: 580, w: 640, h: 830 } : { x: 6, y: 592, w: 590, h: 796 })
  /** The part of the page the words leave free. */
  const free = () => {
    const w = stage.clientWidth, h = stage.clientHeight
    return wide() ? { x: 0, y: 40, w: w * 0.6, h: h - 40 } : { x: 0, y: 56, w, h: Math.max(180, h - 56 - panel.offsetHeight) }
  }
  const aim = (b: Box) => {
    const f = free()
    return { x: b.x, y: b.y, s: Math.min(f.w / b.w, f.h / b.h) }
  }
  const place = (el: HTMLElement, b: Box) => {
    const f = free()
    const w = Math.max(48, b.w * now.s), h = Math.max(48, b.h * now.s)
    el.style.transform = `translate(${(f.x + f.w / 2 + (b.x - now.x) * now.s - w / 2).toFixed(1)}px, ${(f.y + f.h / 2 + (b.y - now.y) * now.s - h / 2).toFixed(1)}px)`
    el.style.width = `${w}px`
    el.style.height = `${h}px`
  }
  const draw = () => {
    const f = free()
    const w = stage.clientWidth, h = stage.clientHeight
    svg.setAttribute('viewBox', [now.x - (f.x + f.w / 2) / now.s, now.y - (f.y + f.h / 2) / now.s, w / now.s, h / now.s].map((v) => v.toFixed(2)).join(' '))
    if (task && task !== 'ear') place(doB, SPOT[task])
    earB.style.top = `${Math.round(f.y + f.h * (wide() ? 0.56 : 1) - (wide() ? 0 : 118))}px`
    fixes.forEach((b) => place(b, b.dataset.k === 'lamp' ? { x: Math.min(236, now.x + (w - f.x - f.w / 2 - 84) / now.s), y: 372, w: 10, h: 10 } : b.dataset.k === 'ear' ? { x: -86, y: 884, w: 10, h: 10 } : { x: 0, y: 622, w: 10, h: 10 }))
  }
  const cam = (b: Box, ms = 1100) => {
    want = b
    const me = ++moving
    const from = { ...now }
    const to = aim(b)
    if (calm || !ms) return (now = to), draw()
    let t = 0
    tm.also(tm.frames((dt) => {
      if (me !== moving) return true
      t = Math.min(1, t + (dt * 1000) / ms)
      const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
      now = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, s: from.s * (to.s / from.s) ** e }
      draw()
      return t === 1
    }))
  }
  const close = (b: Box): Box => ({ ...b, w: b.w * (1 - S.steps * 0.022), h: b.h * (1 - S.steps * 0.022) })
  const fit = () => (moving++, (now = aim(want)), draw())
  const ro = new ResizeObserver(fit)

  /** Comedy 0, tragedy 1. Every picture of it in the room changes in the same moment. */
  const faces = [...main.querySelectorAll<SVGPathElement>('.pm-face [data-p]')]
  let face = 0
  let turning = 0
  const show = (k: number) => {
    face = k
    const d = Object.fromEntries(PARTS.map((p) => [p, part(p, k)]))
    faces.forEach((f) => f.setAttribute('d', d[f.dataset.p!]))
  }
  const turn = (to: number) => {
    const me = ++turning
    if (to === face) return
    if (calm) return show(to)
    const from = face
    let t = 0
    tm.also(tm.frames((dt) => {
      if (me !== turning) return true
      t = Math.min(1, t + dt / 0.62)
      show(from + (to - from) * t * t * (3 - 2 * t))
      return t === 1
    }))
  }
  const PLEASED = -0.28

  const look = () => {
    root.dataset.ph = S.ph
    stage.style.setProperty('--near', S.ph === 'near' ? String(0.82 + S.steps * 0.036) : '0')
    for (const k of ASKS) stage.classList.toggle(`has-${k}`, has(k))
    main.querySelectorAll<SVGGElement>('.pm-print').forEach((p, i) => p.classList.toggle('is-on', i < Math.min(5, S.far)))
    if (!grab) {
      shade.style.transform = `translate(262px, 236px) rotate(${has('lamp') ? 158 : -38}deg)`
      LATCH.forEach((k, i) => (bars[i].style.transform = `rotate(${has(k) ? 104 : 0}deg)`))
    }
    const open = LATCH.some(has)
    fixes.forEach((b) => (b.hidden = S.ph !== 'back' || !(b.dataset.k === 'latch' ? open : has(b.dataset.k as Ask))))
    earB.hidden = has('ear') || !['near', 'back', 'line'].includes(S.ph)
    earB.disabled = task !== 'ear'
    goB.hidden = !(S.ph === 'line' || S.ph === 'back')
    goB.textContent = (S.ph === 'line' ? T.go : T.again)[L]
    outB.hidden = S.ph !== 'back'
    backB.hidden = S.ph !== 'near'
    // whoever steps back before the first request leaves having heard nothing. Unseen, it keeps its place
    backB.style.visibility = S.met ? '' : 'hidden'
    noB.hidden = S.ph !== 'near' || !task
    noB.textContent = NO[Math.min(5, S.soft)][L]
    noB.dataset.soft = String(Math.min(5, S.soft))
    endP.hidden = S.ph !== 'end'
    $('.pm-door-b').hidden = S.ph !== 'dark'
  }
  const phase = (p: Phase) => ((S.ph = p), look())
  /** Whoever works with the keyboard finds the next thing under the hand. */
  const take = (b: HTMLElement) => {
    const a = document.activeElement as HTMLElement | null
    if (keyed && (!a || a === document.body || !a.getClientRects().length || a === doB || (a as HTMLButtonElement).disabled)) b.focus({ preventScroll: true })
  }

  // ------------------------------------------------ the voices
  /** Every change of place starts a new count: whatever was being said before is dropped. */
  let run = 0
  let skip: (() => void) | null = null
  const alive = (me: number) => { if (me !== run || tm.dead) throw GONE }
  const quiet = () => { sayP.textContent = irP.textContent = ''; sayP.classList.remove('is-on'); irP.classList.remove('is-on') }
  const needle = (ms: number) => {
    rec.classList.add('is-heard')
    tm.also(tm.wait(ms).then(() => rec.classList.remove('is-heard')))
  }
  const mask = async (me: number, key: string, t: Text, o: { hold?: boolean } = {}) => {
    alive(me)
    if (S.ph === 'back') irP.textContent = '', irP.classList.remove('is-on')
    const words = t[L].split(' ')
    sayP.innerHTML = `<span class="sr-only">${esc(t[L])}</span><span aria-hidden="true">${words.map((w, i) => `<i style="--i:${i}">${esc(w)}</i>`).join(' ')}</span>`
    sayP.classList.add('is-on')
    fitSoon()
    // breath without a voice: two or three soft hisses, close to one ear and then the other
    for (let i = 0; i < Math.min(5, words.length / 3); i++) hush({ f: 3200 + (i % 3) * 700, to: 2400, q: 1.6, dur: 0.22, vol: S.ph === 'near' ? 0.016 : 0.007, at: i * 0.27, pan: i % 2 ? 0.5 : -0.5, attack: 0.08 })
    const v = await voice(`035.${key}`, { through: S.ph === 'near' ? 'dry' : 'far' })
    if (me !== run || tm.dead) return v.stop(), alive(me)
    if (o.hold) return
    await Promise.race([tm.wait(v.on ? v.seconds * 1000 + 450 : 1500 + t[L].length * 46), new Promise<void>((ok) => (skip = ok))])
    skip = null
    alive(me)
  }
  const irene = async (me: number, k: IreneId, o: { door?: boolean } = {}) => {
    alive(me)
    if (S.ph !== 'near') sayP.textContent = '', sayP.classList.remove('is-on')
    irP.innerHTML = `<b>${(o.door ? T.ireneDoor : T.irene)[L]}</b> ${esc(IRENE[k][L])}`
    irP.classList.add('is-on')
    fitSoon()
    note({ f: 740, to: 680, type: 'triangle', dur: 0.05, vol: 0.02, pan: -0.7 })
    const v = await voice(`035.irene-${k}`, { through: o.door ? 'far' : 'phone', pan: o.door ? 0 : -0.7 })
    if (me !== run || tm.dead) return v.stop(), alive(me)
    const ms = v.on ? v.seconds * 1000 + 400 : 1500 + IRENE[k][L].length * 52
    await tm.wait(ms)
    alive(me)
  }
  let soon = 0
  /** The words may have changed how much of the page is left for the picture. */
  const fitSoon = () => { if (!wide() && !soon) soon = requestAnimationFrame(() => ((soon = 0), !tm.dead && panel.offsetHeight !== lastH && ((lastH = panel.offsetHeight), cam(want, 320)))) }
  let lastH = 0

  const write = (t: Text, mine = false) => {
    if (!S.t0) S.t0 = performance.now()
    S.tape.push({ at: performance.now() - S.t0, t, mine })
  }

  // ------------------------------------------------ what it asks for
  let task: Ask | null = null
  let reply: ((v: 'yes' | 'no') => void) | null = null
  const offer = (k: Ask) => {
    task = k
    S.met = true
    doB.hidden = k === 'ear'
    doB.dataset.k = k
    earB.classList.toggle('is-lit', k === 'ear')
    doB.setAttribute('aria-label', T.do[k][L])
    $('.pm-do span').textContent = $('.pm-ear span').textContent = T.do[k][L]
    look()
    draw()
    take(k === 'ear' ? earB : doB)
    return new Promise<'yes' | 'no'>((ok) => (reply = ok))
  }
  const settle = (v: 'yes' | 'no') => {
    const f = reply
    reply = null
    help.ok()
    f?.(v)
  }
  const clear = () => {
    task = null
    reply = null
    grab = null
    doB.hidden = true
    earB.classList.remove('is-lit')
    earB.style.transform = ''
  }
  const SOUND: Record<Ask, () => void> = {
    lamp: () => sfx('metal', { vol: 0.25, rate: 1.2, pan: 0.4 }), glass: () => sfx('tecido', { vol: 0.3 }), ear: () => sfx('tecido', { vol: 0.4, pan: -0.6 }),
    l1: () => sfx('trinco', { vol: 0.5 }), l2: () => sfx('trinco', { vol: 0.5, rate: 0.94 }), l3: () => sfx('trinco', { vol: 0.55, rate: 0.86 }),
  }
  const like = async (me: number, k: Like) => {
    if (S.liked.includes(k)) return
    S.liked.push(k)
    turn(PLEASED)
    await mask(me, `like-${k}`, LIKES[k])
  }

  const listen = (cold = false) => {
    const me = ++run
    clear()
    const again = S.looks > 0
    if (!cold) S.looks++, (S.refused = []), write(again ? x('steps', 'passos') : x('the door, then steps', 'a porta, depois passos'))
    S.steps = Math.max(1, S.steps)
    S.far = Math.max(S.far, S.steps)
    phase('near')
    quiet()
    amb.set(0.05, 2)
    turn(0)
    cam(close(FACE), 1500)
    tm.also((async () => {
      await tm.wait(cold ? 100 : 900)
      if (!cold) {
        cap(T.whisper)
        if (!again) {
          await mask(me, 'open', OPEN)
          if (kept) {
            const w = kept.done.some((k) => LATCH.includes(k)) ? 'latch' : kept.done.length ? 'some' : 'none'
            await mask(me, `again-${w}`, AGAIN[w])
          }
        } else await like(me, 'back')
      }
      for (;;) {
        alive(me)
        const k = ASKS.find((a) => !has(a) && !S.refused.includes(a))
        if (!k) break
        await beg(me, k)
        if (has('l3')) return eyes()
      }
      turn(1)
      cam(close(FACE))
      await mask(me, 'stay', STAY, { hold: true })
      await tm.wait(4200)
      if (!has('ear')) await irene(me, 'stay')
    })())
  }
  const beg = async (me: number, k: Ask) => {
    const small = S.asked.includes(k)
    if (!small) S.asked.push(k)
    S.steps = Math.min(5, S.steps + 1)
    S.far = Math.max(S.far, S.steps)
    turn(0)
    look()
    cam(close(SHOT[k]))
    let less = small
    let almost = 0
    await mask(me, `${k}-${less ? 'less' : 'ask'}`, PLEA[k][less ? 'less' : 'ask'], { hold: true })
    for (;;) {
      const from = performance.now()
      const v = await offer(k)
      alive(me)
      const took = performance.now() - from
      clear()
      if (v === 'yes') {
        S.done.push(k)
        S.soft = Math.min(5, S.soft + 1)
        write(MINE[k], true)
        needle(900)
        SOUND[k]()
        look()
        if (S.done.length === 1) await tm.wait(300)
        alive(me)
        if (k !== 'l3' && (took < 3600 || took > 11000)) await like(me, took < 3600 ? 'fast' : 'slow')
        turn(PLEASED)
        cam(close(FACE))
        await mask(me, `${k}-yes`, PLEA[k].yes)
        return
      }
      write(NO[S.soft], true)
      needle(700)
      look()
      if (S.soft >= 4) {
        // a refusal like this one no longer refuses anything
        S.soft = 5
        turn(PLEASED)
        await mask(me, `almost-${almost % 3}`, ALMOST[almost++ % 3], { hold: true })
        continue
      }
      S.soft++
      if (!less) {
        less = true
        await like(me, 'no')
        turn(0)
        await mask(me, `${k}-less`, PLEA[k].less, { hold: true })
        continue
      }
      S.refused.push(k)
      if (LATCH.includes(k)) S.refused.push(...LATCH.filter((l) => !has(l)))
      turn(1)
      cam(close(FACE))
      await mask(me, `${k}-no`, PLEA[k].no)
      await tm.wait(300)
      return
    }
  }

  // ------------------------------------------------ the line on the floor
  const back = (cold = false) => {
    const me = ++run
    clear()
    S.soft = 0
    S.steps = 0
    if (!cold) write(PAPER.step), sfx('passo-concreto', { vol: 0.45 }), sfx('passo-concreto', { vol: 0.35, at: 0.45 }), tm.also(tm.wait(700).then(() => needle(900)))
    phase('back')
    quiet()
    amb.set(0.26, 1)
    cam(room(), 900)
    take(goB)
    tm.also((async () => {
      await tm.wait(900)
      if (has('ear')) irP.textContent = T.floor[L], irP.classList.add('is-on'), fitSoon(), await tm.wait(3600)
      else if (!S.needle) (S.needle = true), await irene(me, 'needle')
      else await irene(me, S.done.some((k) => k !== 'glass') ? 'look' : 'clear')
      alive(me)
      // with nobody looking at it, it stops smiling
      turn(1)
      await tm.wait(500)
      await mask(me, `call-${(S.looks - 1) % 3}`, CALL[(S.looks - 1) % 3], { hold: true })
    })())
  }
  const fix = (k: string) => {
    const me = ++run
    S.undone = true
    needle(800)
    if (k === 'latch') {
      const n = LATCH.filter(has).length
      S.done = S.done.filter((d) => !LATCH.includes(d))
      for (let i = 0; i < n; i++) sfx('trinco', { vol: 0.5, rate: 1.05, at: i * 0.22 })
      write(PAPER.close)
    } else {
      S.done = S.done.filter((d) => d !== k)
      SOUND[k as Ask]()
      write(k === 'ear' ? PAPER.earBack : PAPER.lampBack, k === 'ear')
    }
    look()
    if (keyed) (fixes.find((b) => !b.hidden) ?? goB).focus({ preventScroll: true })
    tm.also((async () => {
      if (k === 'ear') await irene(me, 'back')
      await mask(me, `undo-${k}`, UNDO[k as keyof typeof UNDO])
      if (!has('ear') && !S.done.some((d) => d !== 'glass')) await tm.wait(400), await irene(me, 'clear')
    })())
  }
  const out = () => {
    const me = ++run
    goB.hidden = outB.hidden = true
    fixes.forEach((b) => (b.hidden = true))
    turn(0)
    tm.also((async () => {
      await mask(me, 'bye', BYE)
      write(PAPER.door)
      sfx('porta-pesada', { vol: 0.4, pan: -0.4 })
      for (let i = 0; i < 3; i++) sfx('chave', { vol: 0.4, at: 1 + i * 0.5, pan: -0.4 })
      stage.classList.add('is-shut')
      await tm.wait(calm ? 300 : 1300)
      end()
    })())
  }

  // ------------------------------------------------ too far
  const eyes = () => {
    const me = ++run
    clear()
    S.cut = true
    eyesP.innerHTML = inside(has('lamp'), has('ear'))
    phase('eyes')
    quiet()
    tm.also((async () => {
      await tm.wait(calm ? 200 : 1300)
      await mask(me, 'eyes', EYES)
      await tm.wait(1200)
      dark()
    })())
  }
  const dark = (cold = false) => {
    const me = ++run
    if (!cold) write(PAPER.dark), sfx('alavanca', { vol: 0.5 })
    phase('dark')
    quiet()
    amb.set(0.02, 0.4)
    take($('.pm-door-b'))
    tm.also(tm.wait(800).then(() => irene(me, 'dark', { door: true })))
  }

  // ------------------------------------------------ the tape, on paper
  const end = () => {
    run++
    keep()
    stage.classList.remove('is-shut')
    const rows: string[] = []
    let last = 0
    const beats = S.tape
    beats.forEach((b, i) => {
      const gap = Math.round((b.at - last) / 1000)
      last = b.at
      const hush = i && gap >= 4 ? `<small>${gap > 60 ? PAPER.long[L] : PAPER.gap[L].replace('{n}', String(gap))}</small>` : '<small></small>'
      rows.push(b.mine ? `<li class="is-me">${hush}<span>${esc(b.t[L])}</span></li>` : `<li>${hush}<span>(${esc(b.t[L])})</span></li>`)
    })
    const yes = beats.some((b) => b.mine && Object.values(MINE).some((m) => m.en === b.t.en))
    const said = beats.some((b) => b.mine)
    const notes: string[] = [(yes ? PAPER.asked : said ? PAPER.none : PAPER.short)[L]]
    if (S.liked.length > 1) notes.push(PAPER.praise[L].replace('{a}', WHY[S.liked[0]][0][L]).replace('{b}', WHY[S.liked[1]][1][L]))
    if (S.cut) notes.push(PAPER.cut[L])
    else {
      const n = LATCH.filter(has).length
      const l = [has('lamp') && FOUND.lamp, has('ear') && FOUND.ear, n && FOUND[`n${n}` as 'n1'], has('glass') && FOUND.hand].filter((f): f is Text => !!f).map((f) => f[L])
      if (l.length) notes.push(PAPER.left[L].replace('{l}', l.length > 1 ? `${l.slice(0, -1).join(', ')} ${L === 'en' ? 'and' : 'e'} ${l[l.length - 1]}` : l[0]))
      if (S.undone) notes.push(PAPER.undone[L])
    }
    endP.innerHTML = `<h2>${PAPER.h[L]}</h2><p class="pm-sub">${PAPER.sub[L]}</p><div class="pm-two"><ol class="pm-tape">${rows.join('')}</ol><div class="pm-note">${notes.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="pm-by">${PAPER.by[L]}</p><p><button type="button" class="pm-b is-main pm-again">${PAPER.again[L]}</button></p></div></div>`
    phase('end')
    quiet()
    turn(0)
    cam(room(), 0)
    sfx('papel', { vol: 0.4 })
    focusEnd(endP.querySelector('h2')!)
    endP.querySelector('button')!.onclick = () => {
      Object.assign(S, fresh())
      wiped.setAttribute('d', '')
      start()
      goB.focus({ preventScroll: true })
    }
  }
  const start = () => {
    rubbed = 0
    const me = ++run
    clear()
    turn(0)
    phase('line')
    quiet()
    amb.set(0.26, 1)
    cam(room(), 0)
    tm.also(ctx.entered.then(() => tm.wait(900)).then(() => irene(me, 'start')))
  }

  // ------------------------------------------------ the hands
  const amb = loop('ventilacao', 0.26)
  interface Grab { id: number; x: number; y: number; k: Ask; p: number; far: number; d: string; len: number; lx: number; ly: number }
  let grab: Grab | null = null
  /** How much of the glass has been gone over, in the units of the drawing. */
  let rubbed = 0
  const world = (e: PointerEvent) => {
    const f = free(), r = stage.getBoundingClientRect()
    return [now.x + (e.clientX - r.left - f.x - f.w / 2) / now.s, now.y + (e.clientY - r.top - f.y - f.h / 2) / now.s]
  }
  /** How far along a gesture is, shown on the thing itself. */
  const pull = (k: Ask, p: number, dx = 0, dy = 0) => {
    if (k === 'lamp') shade.style.transform = `translate(262px, 236px) rotate(${-38 + 196 * p}deg)`
    else if (k === 'ear') earB.style.transform = `translate(${dx}px, ${dy}px) rotate(${-p * 24}deg)`
    else if (k !== 'glass') bars[LATCH.indexOf(k)].style.transform = `rotate(${104 * p}deg)`
  }
  const wipe = async () => {
    // for whoever taps or uses the keyboard: one slow pass of the hand
    const path = [[-90, 300], [70, 290], [90, 350], [-90, 360], [-80, 420], [90, 410], [90, 470], [-70, 480]]
    let d = ''
    for (const [i, q] of path.entries()) {
      d += `${i ? 'L' : 'M'}${q[0]} ${q[1]}`
      wiped.setAttribute('d', d)
      if (!calm) await tm.wait(70)
    }
  }
  const finish = async (k: Ask, p: number) => {
    const me = run
    if (task !== k || !reply) return
    grab = null
    stage.classList.add('is-doing')
    if (k === 'glass') p < 1 && (await wipe())
    else if (!calm) {
      let t = p
      const e = k === 'ear' ? earB.style.transform : ''
      await tm.frames((dt) => {
        t = Math.min(1, t + dt / 0.34)
        if (k === 'ear') earB.style.transform = `${e} translate(0, ${t * t * 420}px) rotate(${-t * 40}deg)`
        else pull(k, t)
        return t === 1
      })
    }
    stage.classList.remove('is-doing')
    if (me === run) settle('yes')
  }
  const down = (e: PointerEvent) => {
    if (e.button || !task || !reply || grab) return
    const b = e.currentTarget as HTMLElement
    if ((b === earB) !== (task === 'ear')) return
    b.setPointerCapture(e.pointerId)
    const [wx, wy] = world(e)
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, k: task, p: 0, far: 0, d: wiped.getAttribute('d') ?? '', len: 0, lx: wx, ly: wy }
    if (task === 'glass') grab.d += `M${wx.toFixed(0)} ${wy.toFixed(0)}h1`, wiped.setAttribute('d', grab.d)
    stage.classList.add('is-held')
  }
  const move = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y
    grab.far = Math.max(grab.far, Math.hypot(dx, dy))
    if (grab.k === 'glass') {
      const [wx, wy] = world(e)
      const l = Math.hypot(wx - grab.lx, wy - grab.ly)
      if (l < 6) return
      grab.len += l
      rubbed += l
      grab.lx = wx
      grab.ly = wy
      grab.d += `L${wx.toFixed(0)} ${wy.toFixed(0)}`
      wiped.setAttribute('d', grab.d)
      if (Math.floor(rubbed / 130) !== Math.floor((rubbed - l) / 130)) hush({ f: 1500, to: 2300, q: 2.4, dur: 0.14, vol: 0.03, attack: 0.04 })
      return
    }
    const p = grab.k === 'lamp' ? dx / 90 : grab.k === 'ear' ? Math.hypot(dx, dy) / 90 : Math.max(dx, Math.hypot(dx, dy) * 0.8) / 62
    grab.p = Math.max(0, Math.min(1, p))
    pull(grab.k, grab.p, dx, dy)
  }
  const up = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return
    const g = grab
    grab = null
    stage.classList.remove('is-held')
    if (e.type === 'pointercancel') return void (g.k === 'ear' ? (earB.style.transform = '') : look())
    if (g.far < 8) return void tm.also(finish(g.k, 0))
    if (g.k === 'glass') { if (rubbed > 420) tm.also(finish('glass', 1)) }
    else if (g.p >= 0.55) tm.also(finish(g.k, g.p))
    // not far enough: it goes back to where it was, and nothing has been agreed to
    else g.k === 'ear' ? (earB.style.transform = '') : look()
  }
  for (const b of [doB, earB]) {
    b.addEventListener('pointerdown', down)
    b.addEventListener('pointermove', move)
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', up)
    // a drag that ends moving is a fling to the browser, and the next tap would be lost
    b.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault() }, { passive: false })
    b.addEventListener('click', (e) => { if (!e.detail && task && reply && !stage.classList.contains('is-doing')) tm.also(finish(task, 0)) })
  }
  noB.onclick = () => reply && !stage.classList.contains('is-doing') && settle('no')
  backB.onclick = () => back()
  goB.onclick = () => listen()
  outB.onclick = out
  $<HTMLButtonElement>('.pm-door-b').onclick = () => { write(PAPER.door); end() }
  fixes.forEach((b) => (b.onclick = () => fix(b.dataset.k!)))
  sayP.addEventListener('click', () => skip?.())
  const onKey = (e: KeyboardEvent) => {
    keyed = true
    if (e.key === 'Escape' && S.ph === 'near' && !document.querySelector('dialog[open], .mn-p:not([hidden])')) back()
  }
  const onPtr = () => (keyed = false)
  window.addEventListener('keydown', onKey, true)
  window.addEventListener('pointerdown', onPtr, true)
  const help = stuck(() => tm.also(irene(run, 'start')), { after: 26, when: () => S.ph === 'near' && !!reply && !has('ear') })

  if (has('glass')) tm.also(wipe())
  show(0)
  look()
  now = aim(room())
  want = room()
  draw()
  ro.observe(stage)
  if (rebuilt && S.ph !== 'line') {
    if (S.ph === 'near') S.asked = S.asked.filter(has), listen(true)
    else if (S.ph === 'back') back(true)
    else if (S.ph === 'end') end()
    else dark(true)
  } else start()

  ctx.onEnd(() => {
    left = { at: performance.now(), s: S }
    if (S.looks && S.ph !== 'end') keep()
    tm.stop()
    help.stop()
    ro.disconnect()
    cancelAnimationFrame(soon)
    amb.stop()
    window.removeEventListener('keydown', onKey, true)
    window.removeEventListener('pointerdown', onPtr, true)
    delete root.dataset.ph
  })
}

const body = (L: 'en' | 'pt-BR') => `<section class="pm" data-l="${L}">
  <svg class="pm-svg" role="img" aria-label="${esc(T.scene[L])}" preserveAspectRatio="none">${cell()}</svg>
  <div class="pm-warm" aria-hidden="true"></div>
  <button type="button" class="pm-ear" aria-label="${T.do.ear[L]}">${earpiece}<span></span></button>
  <button type="button" class="pm-do" hidden><span></span></button>
  <button type="button" class="pm-fix" data-k="lamp" hidden><b>${T.fix.lamp[L]}</b></button>
  <button type="button" class="pm-fix" data-k="latch" hidden><b>${T.fix.latch[L]}</b></button>
  <button type="button" class="pm-fix" data-k="ear" hidden><b>${T.fix.ear[L]}</b></button>
  <div class="pm-eyes" aria-hidden="true"></div>
  <div class="pm-night" aria-hidden="true"><i></i></div>
  <div class="pm-panel">
    <div class="pm-title"><p>SCP-035</p><h1>${T.h[L]}</h1></div>
    <p class="pm-say" aria-live="polite"></p>
    <p class="pm-ir" aria-live="polite"></p>
    <div class="pm-acts">
      <button type="button" class="pm-b pm-no" hidden></button>
      <button type="button" class="pm-b is-main pm-go"></button>
      <button type="button" class="pm-b pm-out" hidden>${T.out[L]}</button>
      <button type="button" class="pm-b is-main pm-door-b" hidden>${T.door[L]}</button>
      <button type="button" class="pm-b pm-back" hidden>${T.back[L]}</button>
    </div>
  </div>
  <article class="pm-end" hidden></article>
</section>`

export const view = () => {
  setHere(...HERE)
  return scpPage({ id: '035', body, mount, file: { about: ABOUT, contain: CONTAIN }, ours: OURS, warn: WARN })
}
