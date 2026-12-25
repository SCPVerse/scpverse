// SCP-109, a canteen that stays nearly full. The visitor is the new one, dared to empty it: the hand turns it over, the
// needle of the scale does not move, and it is the room that changes. Nobody can win or lose. It is over when the
// visitor stands it up and closes it, which is all that its file asks of anybody.
import './scp109.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, graph, hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { canteen, chalk, clock, DIAL, DOC, FEET, LIP, NINA, okra, panes, person, room, scale, TELES } from './scp109-art'
import { ease, flow, mix, tilt, Water, type Kind } from './scp109-water'
import { ABOUT, CONTAIN, CRY, HERE, OURS, OUT, SAY, SEE, T, WHO, x, type SayId, type Who } from './scp109-lines'

interface Kept { n: number; far: number; okra: number }
/** What the room looked like, for a change of language or of calm mode, which build the page again. */
interface State { a: number; open: boolean; out: number; flood: number; k: Kind; level: number; okra: number; pot: boolean; far: number; end: boolean; done: string[] }
let left: { at: number; s: State } | null = null
const NIGHT = 25
const DAWN = 38

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.cl')
  const cv = $<HTMLCanvasElement>('.cl-water')
  const g = cv.getContext('2d')!
  const cams = [...main.querySelectorAll<SVGGElement>('.cl-cam')]
  const can = $<HTMLButtonElement>('.cl-can')
  const turn = $<SVGGElement>('.cl-turn')
  const shutB = $<HTMLButtonElement>('.cl-shut')
  const sayP = $('.cl-say')
  const tag = $('.cl-tag')
  const sr = $('.cl-sr')
  const tm = new Time()
  const kept = getNote<Kept | null>('109.kept', null)
  const S: State = left && performance.now() - left.at < 600 ? left.s : { a: 0, open: false, out: 0, flood: 0, k: 'mug', level: 0, okra: kept?.okra ?? 0, pot: !!kept?.okra, far: 0, end: false, done: [] }
  const cold = !!left && S === left.s
  left = null
  const done = new Set(S.done)
  // the page was built again while the doctor was still at the door: his plant is already on the sill
  if (done.has('okra')) S.pot = true

  const W = new Water(reduced, { full: (k) => full(k), glug: () => glug() })
  W.a = S.a
  W.open = S.open
  W.out = S.out
  W.flood = S.flood
  W.main.k = S.k
  W.main.level = S.level

  // ------------------------------------------------ where the eyes are
  let view = { z: 1, top: 72, yt: -212, W: 0, H: 0, dpr: 1 }
  let spread = 180
  let near = S.end ? 3 : W.main.k === 'mug' ? 0 : W.main.k === 'bucket' ? 1 : 2
  const aimAt = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    const small = w < 760
    const top = small ? 142 : 78
    const foot = near === 3 && small ? 268 : 0
    const [yt, yb] = near === 0 ? [DIAL - 48, 300] : near === 1 ? [DIAL - 48, 432] : near === 2 ? [DIAL - 48, 470] : [DIAL - 48, small ? 150 : 250]
    const z = Math.min((h - top - foot) / (yb - yt), w / (near === 0 ? 330 : near === 3 ? 300 : 440))
    // on a tall screen the room sits a little lower instead of growing out at the sides
    const over = Math.max(0, h - top - foot - (yb - yt) * z)
    return { z, top: top + over * 0.42, yt, W: w, H: h, dpr: Math.min(2, devicePixelRatio || 1) }
  }
  const px = (a: number, b: number): [number, number] => [view.W / 2 + a * view.z, view.top + (b - view.yt) * view.z]
  const place = () => {
    const t = `translate(${view.W / 2} ${(view.top - view.yt * view.z).toFixed(2)}) scale(${view.z.toFixed(4)})`
    cams.forEach((c) => c.setAttribute('transform', t))
    const [cx, cy] = px(0, 0)
    const r = Math.max(56, 94 * view.z)
    can.style.cssText = `left:${(cx - r).toFixed(1)}px;top:${(cy - r).toFixed(1)}px;width:${(r * 2).toFixed(1)}px;height:${(r * 2).toFixed(1)}px`
    seat()
  }
  const fit = () => {
    view = aimAt()
    const full = near
    near = 2
    const far = aimAt()
    near = full
    W.half = view.W / 2 / far.z
    spread = Math.max(142, Math.min(208, W.half * 0.58))
    cv.width = Math.round(view.W * view.dpr)
    cv.height = Math.round(view.H * view.dpr)
    stand(true)
    place()
    paint()
  }
  const look = (n: number) => {
    if (near === n) return
    near = n
    const from = { ...view }
    const to = aimAt()
    if (reduced) return void ((view = to), place(), kick())
    let k = 0
    tm.also(tm.frames((dt) => {
      if (near !== n) return true
      k = Math.min(1, k + dt / 1.3)
      const e = ease(k)
      view = { ...to, z: mix(from.z, to.z, e), top: mix(from.top, to.top, e), yt: mix(from.yt, to.yt, e) }
      place()
      kick()
      return k >= 1
    }))
  }

  // ------------------------------------------------ the people
  const who: Record<Who, SVGGElement> = { t: $('.cl-t'), n: $('.cl-n'), d: $('.cl-d') }
  const act: Record<Who, { arm?: string; face?: string }> = { t: {}, n: {}, d: {} }
  /** What everybody is doing comes from the water: how deep, how late, and whether it is falling. */
  const dress = () => {
    const sit = W.out > NIGHT && !S.end
    const wet = W.depth > 7
    const cheer = W.falling && W.out < 15 && !S.end
    for (const k of ['t', 'n'] as const) {
      const d = who[k].dataset
      const put = (a: string, v: string) => d[a] !== v && (d[a] = v)
      put('legs', sit ? 'sit' : wet || (S.end && S.far > 3) ? 'bare' : 'boot')
      put('arm', act[k].arm ?? (cheer ? 'up' : 'down'))
      put('face', act[k].face ?? (cheer ? 'shout' : S.end ? 'smile' : 'calm'))
      who[k].classList.toggle('is-cheer', cheer && !act[k].arm)
      who[k].classList.toggle('is-asleep', k === 't' && sit && W.out > 31 && !done.has('told'))
      who[k].classList.toggle('is-tea', sit)
    }
  }
  const pose = (k: Who, arm: string, ms: number, face?: string) => {
    act[k] = { arm, face }
    if (k === 'd') who.d.dataset.arm = arm
    dress()
    const mine = act[k]
    if (ms) tm.also(tm.wait(ms).then(() => { if (act[k] === mine) (act[k] = {}), dress() }))
  }
  /** Nobody stands under the water: whoever is on that side takes a step back. */
  const step = { t: 0, n: 0 }
  const stand = (now = false) => {
    const s = W.falling ? Math.sin((W.a * Math.PI) / 180) : 0
    const [t, n] = [s < -0.5 ? -46 : 0, s > 0.5 ? 46 : 0]
    if (!now && t === step.t && n === step.n) return
    Object.assign(step, { t, n })
    who.t.style.transform = `translate(${t - spread}px,${FEET}px)`
    who.n.style.transform = `translate(${n + spread}px,${FEET}px)`
    if (!now) seat()
  }
  let talk = 0
  let speaker: Who = 't'
  const seat = () => {
    if (view.W < 760) return void (sayP.style.cssText = '')
    const X = speaker === 'd' ? doc : speaker === 't' ? step.t - spread : step.n + spread
    const mid = view.W / 2
    const low = who[speaker].dataset.legs === 'sit' ? 29 : 0
    const [a, b] = px(X, FEET - 318 + low)
    // never over the canteen or over what falls from it
    const c = Math.max(160, Math.min(view.W - 160, speaker === 'n' ? Math.max(a, mid + 160 * view.z + 150) : Math.min(a, mid - 104 * view.z - 150)))
    sayP.style.cssText = `--tail:${Math.max(-128, Math.min(128, a - c)).toFixed(0)}px;left:${c.toFixed(0)}px;bottom:${(view.H - Math.max(170, b)).toFixed(0)}px`
  }
  const say = async (id: SayId, o: { stay?: number } = {}) => {
    // once it is being closed, a line that was on its way (“carry on”) no longer fits
    if (shutting && id !== 'soon' && id !== 'late') return
    const me = ++talk
    const [w, t] = SAY[id]
    speaker = w
    sayP.innerHTML = `<b>${esc(WHO[w][L])}</b> <span>${esc(t[L])}</span>`
    sayP.dataset.who = w
    seat()
    sayP.classList.add('is-on')
    const v = await voice(`109.${id}`, { through: 'dry', pan: w === 'n' ? 0.3 : -0.3 })
    if (tm.dead) return v.stop()
    await tm.wait((v.on ? v.seconds * 1000 + 700 : 1500 + t[L].length * 52) + (o.stay ?? 0))
    if (me === talk) sayP.classList.remove('is-on')
  }
  const tell = (id: SayId) => tm.also(say(id))
  /** Shouted words come out of their heads and go. They get smaller as the night goes on. */
  let nextCry = 0.12
  let side = 0
  const cry = () => {
    if (W.out < nextCry || S.end) return
    const tired = W.out > 15
    nextCry = W.out + (tired ? 2.4 : 0.8)
    if (W.out > NIGHT - 3) return
    const k = side++ % 2 ? 'n' : 't'
    // not with a mug at the mouth
    if (act[k].arm) return
    const t = $<SVGTextElement>(`.cl-cry.is-${k}`)
    t.textContent = CRY[tired ? 1 : 0][L]
    // the whole word stays on the screen
    const wide = view.W / 2 / view.z - (tired ? 48 : view.W < 760 ? 66 : 84)
    const X = Math.max(-wide, Math.min(wide, k === 't' ? step.t - spread : step.n + spread))
    t.setAttribute('x', String(X))
    t.classList.toggle('is-low', tired)
    if (reduced) t.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 1 }, { opacity: 0 }], 1100)
    else t.animate([{ opacity: 0, transform: 'translateY(26px) scale(.5) rotate(-3deg)' }, { opacity: 1, transform: `translateY(0) scale(1) rotate(${side % 2 ? -7 : 6}deg)`, offset: 0.22 }, { opacity: 1, transform: `translateY(-8px) scale(1) rotate(${side % 2 ? -7 : 6}deg)`, offset: 0.7 }, { opacity: 0, transform: 'translateY(-26px) scale(1) rotate(0)' }], { duration: tired ? 1500 : 950, easing: 'ease-out' })
    void voice(`109.cry-${k}${tired ? '-low' : ''}`, { over: true, vol: tired ? 0.3 : 0.55, pan: k === 't' ? -0.4 : 0.4 })
  }

  // ------------------------------------------------ the doctor and his plant
  let doc = -900
  let okraAt = -1
  const grow = () => {
    if (!S.pot) return
    const k = S.end ? S.okra : Math.max(S.okra, Math.min(1, (W.out - 9) / 27))
    S.okra = k
    if (Math.abs(k - okraAt) < 0.03 && !(k === 1 && okraAt < 1)) return
    okraAt = k
    $('.cl-okra').innerHTML = okra(k)
  }
  const walk = async (to: number, ms: number) => {
    who.d.style.transition = `transform ${reduced ? 0 : ms}ms linear`
    who.d.classList.add('is-walk')
    doc = to
    who.d.style.transform = `translate(${to}px,${FEET - 2}px)`
    await tm.wait(reduced ? 60 : ms)
    who.d.classList.remove('is-walk')
  }
  const visit = async () => {
    const off = -(W.half + 120)
    who.d.style.transition = 'none'
    who.d.style.transform = `translate(${off}px,${FEET - 2}px)`
    who.d.dataset.arm = S.pot ? 'can' : 'pot'
    who.d.dataset.face = 'smile'
    who.d.style.visibility = 'visible'
    who.d.getBoundingClientRect()
    await walk(W.half > 420 ? -318 : -168, 1300)
    tell('okra')
    await tm.wait(900)
    if (!S.pot) {
      S.pot = true
      sfx('copo', { vol: 0.25, rate: 0.8, pan: -0.4 })
      grow()
    }
    who.d.dataset.arm = 'can'
    await tm.wait(900)
    await walk(-78, 700)
    await tm.wait(300)
    sfx('despeja', { vol: 0.3, pan: -0.1 })
    await tm.wait(1100)
    await walk(off, 1500)
    who.d.style.visibility = 'hidden'
  }

  // ------------------------------------------------ what time it is, which only the water moves
  const hour = (p: number) => 15 + 16.2 * (Math.max(0, Math.min(p, DAWN)) / DAWN) ** 1.6 + Math.max(0, p - DAWN) * 0.5
  const hex = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join(' ')})`
  let shown = -1
  const sky = () => {
    const h = hour(W.out)
    if (Math.abs(h - shown) < 0.08) return
    shown = h
    const d = h % 24
    const light = Math.max(0, Math.min(1, Math.sin(((d - 6) / 12) * Math.PI) * 2.2 + 0.18))
    const day = d >= 5.6 && d < 18.4
    const warm = Math.max(0, 1 - Math.abs(light - 0.45) * 2.4)
    W.night = 1 - light
    root.classList.toggle('is-night', W.night > 0.5)
    const sun = day ? (d - 5.6) / 12.8 : ((d + 24 - 18.4) % 24) / 11.2
    const a = hex([28, 38, 74], [148, 204, 214], light)
    const b = hex([44, 56, 96], [250, 226, 176], light)
    $('.cl-panes').innerHTML = panes(warm > 0.3 ? hex([148, 170, 190], [232, 150, 110], warm) : a, warm > 0.2 ? hex([250, 226, 176], [246, 178, 106], warm) : b, sun, day)
    $('.cl-clock').innerHTML = clock(d)
    $('.cl-dusk').setAttribute('opacity', (W.night * 0.52).toFixed(2))
    $('.cl-glow').setAttribute('opacity', (W.night * 0.75).toFixed(2))
    crickets?.set(W.night * 0.16, 1)
  }

  // ------------------------------------------------ the canteen in the hand
  const chain = $('.cl-loose')
  const strap = $<SVGPathElement>('.cl-strap')
  const hang = () => {
    const r = (W.a * Math.PI) / 180
    const p = (a: number, b: number) => [a * Math.cos(r) - b * Math.sin(r), a * Math.sin(r) + b * Math.cos(r)]
    turn.setAttribute('transform', `rotate(${W.a.toFixed(2)})`)
    const [a, b] = [p(-57, -14), p(57, -14)]
    const f = (v: number) => v.toFixed(1)
    // the strap is as long as it is: the closer its ends are across, the lower it hangs
    const sag = 118 + (1 - Math.abs(a[0] - b[0]) / 114) * 26
    const w = (a[0] < b[0] ? -34 : 34) * (1 - Math.abs(a[0] - b[0]) / 114)
    strap.setAttribute('d', `M${f(a[0])} ${f(a[1])}C${f(a[0] * 1.06 + w)} ${f(Math.max(a[1], b[1]) + sag)} ${f(b[0] * 1.06 - w)} ${f(Math.max(a[1], b[1]) + sag)} ${f(b[0])} ${f(b[1])}`)
    const c = p(12, -LIP + 26)
    chain.setAttribute('transform', `translate(${f(c[0])} ${f(c[1])})`)
    const t = tilt(W.a)
    root.classList.toggle('is-brim', t < 30)
    can.setAttribute('aria-valuenow', String(Math.round(t)))
    can.setAttribute('aria-valuetext', (t < 14 ? T.up : t < 46 ? T.lean : t < 125 ? T.side : T.over)[L])
  }
  const uncap = () => {
    if (W.open) return
    W.open = S.open = true
    root.classList.add('is-open')
    sfx('trinco', { vol: 0.4 })
    note({ f: 1500, to: 900, type: 'triangle', dur: 0.09, vol: 0.03, at: 0.05 })
    root.classList.remove('is-first')
  }
  const set = (a: number) => {
    W.a = a
    hang()
    kick()
  }
  let spin = 0
  const goTo = (to: number, ms = 650) => {
    const me = ++spin
    const from = W.a
    if (reduced) return set(to), Promise.resolve()
    let k = 0
    return tm.frames((dt) => {
      if (me !== spin) return true
      k = Math.min(1, k + (dt * 1000) / ms)
      set(mix(from, to, ease(k)))
      return k >= 1
    })
  }
  const upright = () => Math.round(W.a / 360) * 360
  const stood = () => {
    if (W.out < 0.6 || S.end || done.has('up') || shutting) return
    tm.also(tm.wait(900).then(() => { if (!S.end && !shutting && !done.has('up') && tilt(W.a) < 20) done.add('up'), tell('up') }))
  }
  let hold: { id: number; last: number; a: number; far: number; x: number; y: number; flat: boolean } | null = null
  const angle = (e: PointerEvent) => {
    const b = can.getBoundingClientRect()
    return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2]
  }
  const off: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement, k: K, f: (e: HTMLElementEventMap[K]) => void) => {
    e.addEventListener(k, f)
    off.push(() => e.removeEventListener(k, f))
  }
  let byHand = 0
  on(can, 'pointerdown', (e) => {
    if (e.button || hold || S.end || shutting) return
    spin++
    const [a, b] = angle(e)
    // right on the pin there is no angle to follow: there, sideways is what turns it
    hold = { id: e.pointerId, last: Math.atan2(b, a), a: W.a, far: 0, x: e.clientX, y: e.clientY, flat: Math.hypot(a, b) < 20 }
    can.setPointerCapture(e.pointerId)
    can.classList.add('is-held')
    byHand = performance.now()
  })
  on(can, 'pointermove', (e) => {
    if (!hold || hold.id !== e.pointerId) return
    hold.far = Math.max(hold.far, Math.hypot(e.clientX - hold.x, e.clientY - hold.y))
    const [a, b] = angle(e)
    const now = Math.atan2(b, a)
    let d = now - hold.last
    if (d > Math.PI) d -= Math.PI * 2
    if (d < -Math.PI) d += Math.PI * 2
    if (hold.flat) d = ((e.clientX - hold.x) * Math.PI) / 180, (hold.x = e.clientX)
    else hold.last = now
    if (!hold.flat && Math.hypot(a, b) < 12) return
    hold.a += (d * 180) / Math.PI
    if (hold.far < 5) return
    uncap()
    set(hold.a)
    help.ok()
  })
  const drop = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) return
    const h = hold
    hold = null
    byHand = performance.now()
    can.classList.remove('is-held')
    if (h.far < 5) return flip()
    if (tilt(W.a) < 14) tm.also(goTo(upright(), 260))
    if (tilt(W.a) < 44) stood()
  }
  on(can, 'pointerup', drop)
  on(can, 'pointercancel', drop)
  const flip = () => {
    if (S.end || shutting) return
    uncap()
    help.ok()
    if (tilt(W.a) > 30) tm.also(goTo(upright()).then(stood))
    else tm.also(goTo(upright() + 152, 800))
  }
  on(can, 'click', () => performance.now() - byHand > 400 && flip())
  on(can, 'keydown', (e) => {
    const d = { ArrowRight: 12, ArrowDown: 12, ArrowLeft: -12, ArrowUp: -12 }[e.key]
    if (d === undefined || S.end || shutting) return
    e.preventDefault()
    uncap()
    spin++
    set(W.a + d)
    help.ok()
    if (tilt(W.a) < 44) stood()
  })

  // ------------------------------------------------ sound: one noise, tuned by what is filling up
  let pour: { vol: GainNode; f: BiquadFilterNode; end(): void } | null = null
  const hear = () => {
    const q = W.falling || W.busy ? (W.falling ? flow(W.a) : 0) : 0
    if (!pour && q > 0) {
      const a = graph()
      if (!a) return
      let vol: GainNode | null = null
      let f: BiquadFilterNode | null = null
      const end = bed((c, o, noise) => {
        const s = noise()
        f = c.createBiquadFilter()
        vol = c.createGain()
        f.type = 'bandpass'
        f.Q.value = 0.9
        f.frequency.value = 900
        vol.gain.value = 0
        s.connect(f).connect(vol).connect(o)
        s.start()
        return { nodes: [s] }
      })
      if (vol && f) pour = { vol, f, end }
    }
    if (!pour) return
    const t = pour.vol.context.currentTime
    const l = Math.min(1, W.main.level)
    // the fuller it gets, the higher it sings
    const hz = W.main.k === 'mug' ? 1300 + l * 1500 : W.main.k === 'bucket' ? 620 + l * 1100 : W.depth > 2 ? 1250 : 380 + l * 640
    pour.f.frequency.setTargetAtTime(hz, t, 0.12)
    pour.vol.gain.setTargetAtTime(q * 0.2, t, q ? 0.08 : 0.25)
  }
  const glug = () => {
    if (!W.falling) return
    const k = 0.9 + Math.random() * 0.25
    note({ f: 210 * k, to: 118 * k, type: 'sine', dur: 0.13, vol: 0.1, attack: 0.02 })
    note({ f: 330 * k, to: 200 * k, type: 'sine', dur: 0.07, vol: 0.035, at: 0.07 })
    if (!reduced) turn.animate([{ translate: '0 0' }, { translate: '0 1.6px' }, { translate: '0 0' }], 170)
  }
  let crickets: ReturnType<typeof loop> | null = loop('noite', 0)
  const air = loop('ventilacao', 0.05)

  // ------------------------------------------------ what happens, and when: always after so much water
  const once = (id: string, at: number, f: () => void) => {
    if (W.out < at || done.has(id)) return
    done.add(id)
    f()
  }
  const full = (k: Kind) => {
    if (k === 'tub' || S.end) return
    const next: Kind = k === 'mug' ? 'bucket' : 'tub'
    W.bring(next)
    look(k === 'mug' ? 1 : 2)
    sr.textContent = SEE[next as 'bucket' | 'tub'][L]
    sfx('metal', { vol: 0.35, rate: k === 'mug' ? 1 : 0.7, pan: 0.4 })
    if (k !== 'mug') return
    tm.also((async () => {
      await tm.wait(500)
      pose('n', 'mug', 5200, 'calm')
      await tm.wait(900)
      await say('taste')
    })())
  }
  const beats = () => {
    once('scale', 6, () => (pose('t', 'point', 4200, 'smile'), tell('scale')))
    once('okra', 9.4, () => tm.also(visit()))
    if (W.main.k === 'tub' && W.main.level >= 1) once('floor', 0, () => {
      sr.textContent = SEE.floor[L]
      cap(x('water over the edge, and a drain swallowing', 'água por cima da borda, e um ralo engolindo'))
      note({ f: 150, to: 82, type: 'sine', dur: 0.5, vol: 0.06, at: 0.6 })
      tm.also(tm.wait(1500).then(() => say('drain')))
    })
    once('night', NIGHT, () => { sr.textContent = SEE.night[L]; sfx('cadeira', { vol: 0.25 }) })
    once('tea', NIGHT + 3, () => (pose('n', 'mug', 6500, 'calm'), tell('tea')))
    once('klein', DAWN, () => {
      sr.textContent = SEE.dawn[L]
      sfx('papel', { vol: 0.4, pan: 0.3 })
      pose('n', 'paper', 9500, 'calm')
      tm.also(say('klein').then(async () => {
        done.add('told')
        dress()
        pose('t', 'point', 4600, 'smile')
        await say('told')
      }))
    })
  }
  /** How much of the room it has reached, for the label. */
  const far = () => (W.out > DAWN - 2 ? 5 : W.flood > 2.2 ? 4 : W.main.k === 'tub' && W.main.level >= 0.99 ? 3 : W.main.k === 'tub' ? 2 : W.main.k === 'bucket' ? 1 : 0)

  // ------------------------------------------------ closing it, which is the end
  let shutting = false
  const shut = async () => {
    if (shutting || S.end) return
    shutting = true
    shutB.hidden = true
    S.far = far()
    talk++
    sayP.classList.remove('is-on')
    await goTo(upright(), tilt(W.a) > 20 ? 800 : 200)
    if (!reduced) await tm.wait(700)
    S.end = true
    act.t = act.n = {}
    W.bring('stand')
    kick()
    sfx('tecido', { vol: 0.25 })
    look(3)
    dress()
    await tm.wait(reduced ? 100 : 1000)
    root.classList.add('is-stood')
    note({ f: 170, to: 120, type: 'triangle', dur: 0.09, vol: 0.14 })
    // the mouth is still open, and the water is where it was
    await say(S.far > 3 ? 'late' : 'soon', { stay: -500 })
    root.classList.remove('is-open')
    root.classList.add('is-screw')
    for (let i = 0; i < 4; i++) {
      hush({ f: 2600 - i * 260, q: 5, dur: 0.12, vol: 0.07 })
      await tm.wait(reduced ? 30 : 230)
    }
    sfx('trinco', { vol: 0.5, rate: 0.85 })
    W.open = S.open = false
    root.classList.remove('is-screw')
    W.drain = true
    kick()
    setNote('109.kept', { n: (kept?.n ?? 0) + 1, far: Math.max(kept?.far ?? 0, S.far), okra: S.okra } satisfies Kept)
    await tm.wait(reduced ? 100 : 700)
    finish()
  }
  const finish = () => {
    $('.cl-out').textContent = OUT[W.out < 1.2 && S.far === 0 ? 0 : S.far === 0 ? 1 : S.far === 1 ? 1 : S.far === 2 ? 2 : S.far === 3 ? 3 : S.far === 4 ? 4 : 5][L]
    tag.hidden = false
    root.dataset.st = 'end'
    sfx('papel', { vol: 0.3 })
    can.disabled = true
    focusEnd(tag)
  }
  const again = () => {
    tag.hidden = true
    done.clear()
    ;['up', 'okra'].forEach((k) => S.pot && k === 'okra' && done.add(k))
    Object.assign(S, { end: false, far: 0 })
    shutting = false
    W.drain = false
    W.flood = 0
    W.out = 0
    shown = -1
    nextCry = 0.12
    root.classList.remove('is-stood')
    root.classList.add('is-first')
    root.dataset.st = 'play'
    can.disabled = false
    W.bring('mug')
    look(0)
    dress()
    sky()
    kick()
    can.focus({ preventScroll: true })
    tell('back')
  }
  shutB.onclick = () => tm.also(shut())
  $<HTMLButtonElement>('.cl-again').onclick = again

  // ------------------------------------------------ the clock of the picture: it sleeps when nothing moves
  let running = false
  let drawn = 0
  let skip = 0
  const paint = () => {
    W.draw(g, view)
    drawn++
    if (import.meta.env.DEV) stage.dataset.drawn = String(drawn)
  }
  const kick = () => {
    if (running || tm.dead) return
    running = true
    tm.also(tm.frames((dt) => {
      W.step(Math.max(0, dt))
      if (W.falling) cry()
      if (!S.end && !shutting) beats()
      sky()
      grow()
      dress()
      stand()
      hear()
      if (W.out > 0.4 && !S.end && !shutting && shutB.hidden) (shutB.hidden = false), offer()
      // calm: the same water, in steps
      skip += dt
      const busy = W.busy
      if (!reduced || skip > 0.25 || !busy) (skip = 0), paint()
      if (busy) return false
      running = false
      return true
    }))
  }

  // ------------------------------------------------ help from inside, and the first word
  const help = stuck(() => (root.classList.contains('is-first') ? tell('hint') : tell('up')), { after: 14, times: 3, when: () => !S.end && !shutting && !W.falling })
  root.classList.toggle('is-first', !cold || W.out === 0)
  root.classList.toggle('is-open', W.open)
  root.classList.toggle('is-stood', S.end)
  root.dataset.st = S.end ? 'end' : 'play'
  if (S.end) W.bring('stand', true), (shutting = true)
  fit()
  hang()
  W.step(0)
  sky()
  grow()
  dress()
  paint()
  if (W.busy) kick()
  if (S.end) finish()
  if (W.out > 0.4 && !S.end) shutB.hidden = false
  const ro = new ResizeObserver(() => (stage.clientWidth !== view.W || stage.clientHeight !== view.H) && fit())
  ro.observe(stage)
  // the offer of sound sits at the bottom of the screen for a while: until it goes, what can be pressed stays above it
  const offer = () => {
    const o = document.querySelector('body > .gate-offer')
    root.classList.toggle('is-offer', !!o)
    root.classList.toggle('is-high', !!o && !shutB.hidden && o.getBoundingClientRect().right + 8 > shutB.getBoundingClientRect().left)
  }
  const mo = new MutationObserver(offer)
  mo.observe(document.body, { childList: true })
  offer()
  if (import.meta.env.DEV) Object.assign(stage, { water: W })
  if (!cold) tm.also(ctx.entered.then(() => tm.wait(700)).then(() => { if (W.out < 0.2) return say(kept ? 'back' : 'bet') }))

  ctx.onEnd(() => {
    left = { at: performance.now(), s: { ...S, a: W.a, open: W.open, out: W.out, flood: W.flood, k: S.end ? 'stand' : W.main.k, level: W.main.level, done: [...done] } }
    tm.stop()
    talk++
    pour?.end()
    crickets?.stop()
    crickets = null
    air.stop()
    help.stop()
    ro.disconnect()
    mo.disconnect()
    off.forEach((f) => f())
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '109',
    body: (L) => `<section class="cl" aria-label="${esc(T.stage[L])}">
      <h1 class="sr-only">SCP-109. ${esc(T.h[L])}</h1>
      <svg class="cl-room" aria-hidden="true" focusable="false"><g class="cl-cam">${room(esc(L === 'en' ? 'UNIT' : 'DEPÓSITO'))}</g></svg>
      <svg class="cl-back" aria-hidden="true" focusable="false"><defs><radialGradient id="cl-lamp"><stop offset="0" stop-color="#ffcf87" stop-opacity=".75"/><stop offset=".55" stop-color="#ffb866" stop-opacity=".28"/><stop offset="1" stop-color="#ffb866" stop-opacity="0"/></radialGradient></defs><g class="cl-cam">
        <g class="cl-panes"></g><g class="cl-clock"></g><g class="cl-okra"></g>
        ${person('cl-t', TELES)}${person('cl-n', NINA)}${person('cl-d', DOC)}
        <rect class="cl-dusk" x="-1400" y="-1200" width="2800" height="2600" fill="#0c1130" opacity="0"/><ellipse class="cl-glow" cx="0" cy="110" rx="430" ry="350" fill="url(#cl-lamp)" opacity="0"/>
        <g class="cl-chalk">${chalk(T.turn[L])}</g>
        <text class="cl-cry is-t" y="26" text-anchor="middle"></text><text class="cl-cry is-n" y="52" text-anchor="middle"></text>
        <path class="cl-strap" fill="none" stroke="#2b1a1c" stroke-width="9" stroke-linecap="round"/>
      </g></svg>
      <canvas class="cl-water" aria-hidden="true"></canvas>
      <svg class="cl-front" aria-hidden="true" focusable="false"><g class="cl-cam">${scale()}
        <g class="cl-loose"><path d="M0 0q2 14 0 26" fill="none" stroke="#5d6866" stroke-width="3" stroke-dasharray="3 3"/><g transform="translate(0 32)"><rect x="-16" y="-7" width="32" height="17" rx="3" fill="#aeb6b3"/><rect x="-16" y="-7" width="10" height="17" rx="3" fill="#d7dcd6"/><path d="M-8 -3v9M-2 -3v9M4 -3v9M10 -3v9" stroke="#7f8a88" stroke-width="2"/></g></g>
        <g class="cl-turn">${canteen()}</g>
      </g></svg>
      <button type="button" class="cl-can" role="slider" aria-label="${esc(T.can[L])}" aria-valuemin="0" aria-valuemax="180" aria-valuenow="0"></button>
      <p class="cl-say" role="status"></p>
      <button type="button" class="cl-shut" hidden>${T.shut[L]}</button>
      <section class="cl-tag" hidden aria-label="${esc(T.unit[L])}">
        <h2>SCP-109</h2><p class="cl-unit">${T.unit[L]}</p>
        <dl><dt>${T.out[L]}</dt><dd class="cl-out"></dd><dt>${T.left[L]}</dt><dd>${T.full[L]}</dd></dl>
        <p class="cl-hand">${T.hand[L]}</p>
        <button type="button" class="cl-again">${T.again[L]}</button>
      </section>
      <p class="cl-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
