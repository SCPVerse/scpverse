// SCP-005: a key that opens any lock, as long as the person holding it knows that it is one. One hand pulls what is shut and
// sees what else moves; at that moment the key gets up from its tray and points. Brought there too early it wants to turn and
// cannot. Five locks, each harder to see, and the last one has been talking since the beginning.
import './scp005.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { sfx, voice, type Line } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { CASE, comSvg, DEFS, keySvg, STATIONS, type Spot } from './scp005-art'
import { ABOUT, CONTAIN, HERE, OURS, SAY, T, THINGS, x, type Say } from './scp005-lines'

type Phase = 'play' | 'card' | 'case' | 'end'
interface State { i: number; phase: Phase; known: boolean }
interface Kept { at: number; times: number }
/** For a change of language or of calm mode, which builds the page again. */
let left: { at: number; s: State } | null = null
const LAST = STATIONS.length - 1
const LEN = 100
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (k: number) => k * k * (3 - 2 * k)

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.sk'), wall = $('.sk-wall'), low = $('.sk-low'), com = $('.sk-com'), sayP = $('.sk-say'), tray = $('.sk-tray')
  const grab = $<HTMLButtonElement>('.sk-grab'), key = $<SVGElement>('.sk-key'), kk = $<SVGGElement>('.sk-kk'), shaft = $<SVGGElement>('.sk-shaft'), bow = $<SVGGElement>('.sk-bw')
  const card = $('.sk-card'), sheet = $('.sk-sheet'), sr = $('.sk-sr'), comB = $<HTMLButtonElement>('.sk-comb'), caseB = $<HTMLButtonElement>('.sk-caseb')
  const sts = [...main.querySelectorAll<HTMLElement>('.sk-st')]
  const tm = new Time()
  const kept = getNote<Kept | null>('005.open', null)
  const same = left && performance.now() - left.at < 500 ? left.s : null
  const S: State = same ?? (kept ? { i: LAST, phase: 'end', known: true } : { i: 0, phase: 'play', known: true })
  const back = !same && !!kept
  left = null
  const t2 = (a: [string, string]) => a[L === 'en' ? 0 : 1]

  // ------------------------------------------------ where everything is
  let W = 1, H = 1, u = 1, ks = 1, D = 1, top = 0
  const K = { x: 0, y: 0, a: -90, in: 0, turn: 0, s: 1 }
  const put = () => {
    key.style.transform = `translate(${K.x.toFixed(1)}px, ${K.y.toFixed(1)}px)`
    kk.style.transform = `rotate(${(K.a + K.turn * 90).toFixed(1)}deg) scale(${(ks * K.s).toFixed(3)})`
    shaft.style.transform = `scale(1, ${(1 - K.in).toFixed(3)})`
    shaft.style.opacity = K.in > 0.96 ? '0' : '1'
    bow.style.transform = `scale(${(1 - 0.7 * K.in).toFixed(3)}, 1)`
  }
  const home = () => ({ x: W >= 700 ? W / 2 : W - 102, y: H - (W >= 700 ? 62 : 52) })
  /** The lock of now, or the case, in pixels of the stage. */
  const spotAt = (s: Spot | typeof CASE) => ({ x: W / 2 + (s.x - 180) * u, y: H - low.offsetHeight + (s.y - 330) * u, r: s.r * u })
  const comAt = () => { const b = com.querySelector('svg')!.getBoundingClientRect(), o = stage.getBoundingClientRect(); return { x: b.left - o.left + b.width / 2, y: b.top - o.top + b.height * 0.31, r: b.width * 0.6 } }
  const lock = () => (S.phase === 'case' || S.phase === 'end' ? spotAt(CASE) : S.i === LAST ? comAt() : spotAt(STATIONS[S.i].spots.find((s) => s.lock)!))
  /** Lying down, it knows nothing. Standing and pointing, it knows what you know. */
  const rest = (up: boolean) => {
    const h = home()
    if (!up) return { x: h.x + 46 * ks, y: h.y, a: -90 }
    const t = lock(), by = h.y + 6
    return { x: h.x, y: by, a: (Math.atan2(t.x - h.x, by - t.y) * 180) / Math.PI }
  }
  /** Whoever takes the key to the intercom has worked it out: nothing else would send a hand there. */
  const knows = () => S.known || S.i === LAST
  let held = false, lifted = false, busy = false, up = false
  const settle = () => { if (!held && !busy && S.phase !== 'end') { Object.assign(K, rest(up), { in: 0, turn: 0, s: 1 }); put() } }
  const layout = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    const big = W >= 700
    const lowH = big ? 132 : 112
    ks = big ? 1.2 : 0.96
    const cs = big ? 84 : 58
    top = big ? 76 + cs * 1.7 : 60 + cs * 1.72 + 6
    u = Math.min((W - 14) / 360, (H - top - lowH - 14) / 336, 1.75)
    D = Math.max(Math.min(W, 560 * u), 384 * u)
    const cw = big ? 600 : W - 28
    stage.style.cssText = `--top:${top}px;--low:${lowH}px;--cx:${big ? W / 2 - 250 : 14}px;--cy:${big ? 66 : 60}px;--cs:${cs}px;--cw:${cw}px`
    const full = D * LAST + W * 2
    wall.style.width = `${full}px`
    low.style.width = `${full}px`
    sts.forEach((e, i) => {
      e.style.cssText = `left:${W + i * D - 180 * u}px;bottom:${lowH - 10 * u}px;width:${360 * u}px;height:${340 * u}px`
      const v = e.querySelector('svg')!
      v.setAttribute('width', String(360 * u))
      v.setAttribute('height', String(340 * u))
    })
    caseB.style.cssText = `left:${W + LAST * D + (CASE.x - 180 - CASE.r) * u}px;bottom:${lowH + (330 - CASE.y - 26) * u}px;width:${CASE.r * 2 * u}px;height:${52 * u}px;border-radius:6px`
    // the paper on the door runs on from the paper on the wall
    $('#sk-fan').setAttribute('patternTransform', `translate(${-(W + LAST * D - 180 * u) / u} ${(top + 9 - (H - lowH - 330 * u)) / u}) scale(${1 / u})`)
    const h = home()
    tray.style.left = `${h.x}px`
    tray.style.top = `${h.y}px`
    grab.style.left = `${h.x}px`
    grab.style.top = `${h.y}px`
    pan()
    settle()
    if (S.phase === 'end') inCase(180)
  }
  const pan = () => { wall.style.translate = `${-(W / 2 + S.i * D)}px 0`; sts.forEach((e, i) => e.classList.toggle('is-now', i === S.i)) }

  // ------------------------------------------------ the supervisor
  let line: Line | null = null, talk = 0
  const say = async (id: Say, dry = false) => {
    const me = ++talk
    root.classList.add('is-talk')
    sayP.innerHTML = `<b>${esc((dry ? T.boss : T.com)[L])}</b>${esc(SAY[id][L])}`
    // every word of hers has always moved the bolt of that door
    if (!dry && S.i === LAST && S.phase === 'play') clack()
    line = await voice(`005.${id}`, { through: dry ? 'dry' : 'phone' })
    if (tm.dead) return line.stop()
    await tm.wait(line.on ? line.seconds * 1000 + 200 : Math.min(3600, 700 + SAY[id][L].length * 34))
    if (me === talk) root.classList.remove('is-talk')
  }
  const tell = (id: Say, dry = false) => tm.also(say(id, dry))
  let clacks = 0
  const clack = () => {
    const st = sts[LAST], me = ++clacks
    sfx('trinco', { vol: 0.35, pan: 0.2 })
    cap(x('the bolt of the door moves', 'o trinco da porta se mexe'))
    tm.also((async () => {
      await tm.wait(350)
      for (let n = 0; n < 3 && me === clacks && !pulling && S.phase === 'play'; n++) {
        st.classList.add('is-back')
        st.style.setProperty('--pull', '0.9')
        await tm.wait(330)
        if (!pulling) st.style.setProperty('--pull', '0')
        await tm.wait(520)
      }
    })())
  }

  // ------------------------------------------------ the key moves by itself
  let run = 0
  const go = async (ms: number, f: (k: number) => void) => {
    const me = ++run
    if (reduced) return f(1), put()
    let k = 0
    await tm.frames((dt) => {
      if (me !== run) return true
      k = Math.min(1, k + (dt * 1000) / ms)
      f(ease(k))
      put()
      return k >= 1
    })
  }
  const to = (z: Partial<typeof K>, ms: number) => {
    const o = { ...K }
    // the short way round
    if (z.a !== undefined) o.a = z.a + ((((o.a - z.a + 180) % 360) + 360) % 360) - 180
    return go(ms, (k) => { for (const n of Object.keys(z) as (keyof typeof K)[]) K[n] = o[n] + (z[n]! - o[n]) * k })
  }
  const goHome = (ms = 320) => to({ ...rest(up), in: 0, turn: 0, s: 1 }, ms)
  const setUp = (v: boolean) => { up = v; stage.classList.toggle('is-point', v) }
  const stir = async () => {
    setUp(true)
    note({ f: 620, to: 930, type: 'sine', dur: 0.5, vol: 0.05, attack: 0.05 })
    sfx('metal', { vol: 0.12, rate: 1.7 })
    if (!held && !busy && !lifted) await goHome(620)
  }
  const near = (k: number) => (S.i === LAST && S.phase === 'play' ? com : sts[S.i]).style.setProperty('--near', k.toFixed(2))

  // ------------------------------------------------ a hand on what is shut
  let pulling = false
  const setPull = (v: number) => {
    sts[S.i].style.setProperty('--pull', v.toFixed(3))
    if (S.i === LAST) com.style.setProperty('--jump', v.toFixed(3)), com.classList.toggle('is-hit', v > 0.3)
  }
  let thud = false
  const pulled = (v: number) => {
    setPull(v)
    if (v > 0.7 && !thud) {
      thud = true
      sfx(['metal', 'metal', 'gaveta', 'porta-madeira', 'porta-madeira'][S.i], { vol: 0.35, rate: 1.25 })
      sfx('trinco', { vol: 0.5, rate: 1.2 })
      sr.textContent = T.moved[L] + t2(STATIONS[S.i].moved) + '.'
      help.ok()
      if (!S.known) {
        S.known = true
        tm.also(tm.wait(reduced ? 100 : 420).then(stir))
        if (S.i === LAST) tm.also(tm.wait(900).then(() => { if (S.phase === 'play' && !held) tell('stuck') }))
      }
    }
  }
  const letGo = () => {
    pulling = thud = false
    sts[S.i].classList.add('is-back')
    com.classList.add('is-back')
    setPull(0)
  }
  /** Without dragging: one good tug. */
  const tug = async () => {
    if (pulling || busy || S.phase !== 'play') return
    pulling = true
    sts[S.i].classList.add('is-back')
    com.classList.add('is-back')
    pulled(1)
    await tm.wait(reduced ? 900 : 460)
    letGo()
  }
  const pullStart = (e: PointerEvent, el: HTMLElement) => {
    if (pulling || busy || held || S.phase !== 'play' || e.button > 0) return
    const { dx, dy } = STATIONS[S.i].pull
    const [x0, y0] = [e.clientX, e.clientY]
    let far = 0
    pulling = true
    sts[S.i].classList.remove('is-back')
    com.classList.remove('is-back')
    el.setPointerCapture(e.pointerId)
    const move = (m: PointerEvent) => {
      const [a, b] = [m.clientX - x0, m.clientY - y0]
      far = Math.max(far, Math.hypot(a, b))
      // any honest pull will do; the way it opens counts for more
      pulled(clamp(1 - Math.exp(-Math.max(Math.abs(a * dx + b * dy), Math.hypot(a, b) * 0.6) / 24)))
    }
    const end = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', end)
      el.removeEventListener('pointercancel', end)
      letGo()
      if (far < 7) tm.also(tug())
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
  }

  // ------------------------------------------------ the key against something
  const places = () => {
    if (S.phase === 'case') return [{ ...spotAt(CASE), s: null, lock: true }]
    const a: { x: number; y: number; r: number; s: Spot | null; lock: boolean }[] = STATIONS[S.i].spots.map((s) => ({ ...spotAt(s), s, lock: !!s.lock }))
    a.push({ ...comAt(), s: null, lock: S.i === LAST })
    return a
  }
  const nearest = (x0: number, y0: number, more = 12) => places().map((q) => ({ ...q, d: Math.hypot(q.x - x0, q.y - y0) })).filter((q) => q.d < Math.max(q.r, 26) + more).sort((a, b) => a.d - b.d)[0]
  const openUp = async (q: { x: number; y: number }) => {
    busy = true
    held = false
    drop()
    help.ok()
    near(1)
    if (S.phase === 'case') return tm.also(sleep())
    const i = S.i, st = sts[i]
    setUp(false)
    const a = (K.a * Math.PI) / 180
    const from = { x: K.x + Math.sin(a) * LEN * ks, y: K.y - Math.cos(a) * LEN * ks }
    const a0 = K.a
    await go(170, (k) => { const z = LEN * ks; K.a = a0 * (1 - k); const b = (K.a * Math.PI) / 180; K.x = from.x + (q.x - from.x) * k - Math.sin(b) * z; K.y = from.y + (q.y - from.y) * k + Math.cos(b) * z })
    sfx('chave', { vol: 0.6 })
    await go(330, (k) => { K.in = k; K.x = q.x; K.y = q.y + LEN * ks * (1 - k) })
    if (i === 1) {
      for (const n of [3, 8, 1, 10]) {
        const b = st.querySelector(`.k${n}`)!
        b.classList.add('is-on')
        sfx('botao', { vol: 0.4 })
        await tm.wait(300)
        b.classList.remove('is-on')
      }
      st.classList.add('is-ok')
      note({ f: 880, to: 1320, type: 'sine', dur: 0.2, vol: 0.05 })
    }
    if (i === 2) st.classList.add('is-turn')
    if (i === LAST) {
      tell('cut')
      await tm.wait(reduced ? 1100 : 750)
      root.classList.add('is-mute')
      line?.stop()
      hush({ f: 1800, to: 300, dur: 0.25, vol: 0.05 })
    }
    const turnS = sfx('trinco', { vol: 0.8 })
    void turnS
    await go(i === 2 ? 800 : 480, (k) => { K.turn = k })
    await tm.wait(reduced ? 500 : 200)
    near(0)
    setPull(0)
    st.classList.add('is-open')
    sfx(['metal', 'porta-metal', 'gaveta', 'porta-madeira', 'porta-madeira'][i], { vol: 0.55 })
    sr.textContent = T.opened[L]
    await to({ y: q.y + LEN * ks, in: 0, turn: 0 }, 260)
    await goHome(420)
    busy = false
    if (i === LAST) {
      S.phase = 'case'
      setUp(true)
      grabbable()
      tm.also(goHome(500))
      await tm.wait(500)
      root.classList.remove('is-mute')
      com.classList.add('is-gone')
      tell('free', true)
      return
    }
    S.phase = 'card'
    await tm.wait(reduced ? 100 : 420)
    showCard()
  }
  /** It wants to, but the hand does not know why. */
  const shiver = async (q: { x: number; y: number }) => {
    busy = true
    note({ f: 210, to: 260, type: 'triangle', dur: 0.4, vol: 0.05, attack: 0.05 })
    sfx('trinco', { vol: 0.2, rate: 0.8 })
    const z = LEN * ks
    await to({ x: q.x, y: q.y + z, a: 0 }, 120)
    await go(520, (k) => { const b = Math.sin(k * Math.PI) * 24 + Math.sin(k * Math.PI * 7) * 3 * (1 - k); K.a = b; const n = (b * Math.PI) / 180; K.x = q.x - Math.sin(n) * z; K.y = q.y + Math.cos(n) * z })
    if (reduced) await tm.wait(300)
    busy = false
    tell('want')
    await goHome()
  }
  const cold = async (q: { s: Spot | null }) => {
    sfx('metal', { vol: 0.16, rate: 0.7 })
    help.miss()
    tell(q.s ? 'cold' : 'me')
    await goHome()
  }
  const attempt = (q: ReturnType<typeof places>[number]) => {
    drop()
    if (S.phase === 'case' || (q.lock && knows())) return tm.also(openUp(q))
    if (!q.lock) return tm.also(cold(q))
    tm.also(shiver(q))
  }
  const drop = () => { lifted = false; stage.classList.remove('is-lift', 'is-held'); grab.setAttribute('aria-pressed', 'false') }

  /** Taken there without dragging: a tap on the key and a tap on the place, or the keyboard. */
  const carry = async (q: ReturnType<typeof places>[number]) => {
    if (busy || held) return
    busy = true
    await to({ x: q.x, y: q.y + LEN * ks, a: 0, in: 0, turn: 0 }, 420)
    busy = false
    attempt(q)
  }
  const lift = () => {
    if (lifted) return drop(), tm.also(goHome())
    lifted = true
    stage.classList.add('is-lift')
    grab.setAttribute('aria-pressed', 'true')
    const h = home()
    sfx('chave', { vol: 0.25, rate: 1.3 })
    tm.also(to({ x: h.x, y: h.y - 26, a: 0 }, 200))
  }
  grab.addEventListener('pointerdown', (e) => {
    if (busy || held || e.button > 0 || (S.phase !== 'play' && S.phase !== 'case')) return
    e.preventDefault()
    grab.setPointerCapture(e.pointerId)
    const o = stage.getBoundingClientRect()
    let px = e.clientX - o.left, py = e.clientY - o.top
    const x0 = px, y0 = py, off = { x: K.x - px, y: K.y - py, a: K.a }
    let far = 0, k = reduced ? 1 : 0, dwell = 0, done = false
    const wasLift = lifted
    held = true
    const me = ++run
    stage.classList.add('is-held')
    sfx('chave', { vol: 0.25, rate: 1.3 })
    const pose = () => {
      const f = 1 - ease(k)
      K.x = px + off.x * f
      K.y = py + off.y * f
      K.a = off.a * f
      const b = (K.a * Math.PI) / 180, z = LEN * ks
      const q = nearest(K.x + Math.sin(b) * z, K.y - Math.cos(b) * z)
      let hit = false
      if (q && q.lock && (knows() || S.phase === 'case') && far > 7) {
        const m = clamp((1.15 - q.d / (Math.max(q.r, 26) + 12)) * 1.5)
        K.x += (q.x - (K.x + Math.sin(b) * z)) * m * 0.75
        K.y += (q.y - (K.y - Math.cos(b) * z)) * m * 0.75
        near(m)
        hit = m > 0.8
      } else near(0)
      put()
      return hit ? q : null
    }
    const finish = (q: ReturnType<typeof nearest> | null) => {
      if (done) return
      done = true
      held = false
      grab.removeEventListener('pointermove', move)
      grab.removeEventListener('pointerup', end)
      grab.removeEventListener('pointercancel', stop)
      drop()
      if (q) attempt(q)
      else tm.also(goHome())
    }
    const move = (m: PointerEvent) => {
      const r = stage.getBoundingClientRect()
      px = m.clientX - r.left
      py = m.clientY - r.top
      far = Math.max(far, Math.hypot(px - x0, py - y0))
      pose()
    }
    const end = () => {
      if (done) return
      pose()
      if (far < 7) {
        finishTap()
        return
      }
      const b = (K.a * Math.PI) / 180, z = LEN * ks
      // the finger carries the bow, so somebody who puts their finger on the lock means the lock too
      const q = nearest(K.x + Math.sin(b) * z, K.y - Math.cos(b) * z) ?? nearest(px, py, 0)
      if (!q) near(0)
      finish(q ?? null)
    }
    const finishTap = () => {
      done = true
      held = false
      grab.removeEventListener('pointermove', move)
      grab.removeEventListener('pointerup', end)
      grab.removeEventListener('pointercancel', stop)
      stage.classList.remove('is-held')
      lifted = wasLift
      lift()
    }
    const stop = () => { near(0); finish(null) }
    grab.addEventListener('pointermove', move)
    grab.addEventListener('pointerup', end)
    grab.addEventListener('pointercancel', stop)
    // it comes round to the finger, and turns by itself if it is held still on a lock it knows
    tm.also(tm.frames((dt) => {
      if (done || me !== run) return true
      if (k < 1) k = Math.min(1, k + dt / 0.18), pose()
      const q = far > 7 ? pose() : null
      dwell = q ? dwell + dt : 0
      if (q && dwell > 0.45) return finish(q), true
      return false
    }))
  })
  grab.addEventListener('click', (e) => { if (e.detail === 0 && !busy && !held && (S.phase === 'play' || S.phase === 'case')) lift() })

  // ------------------------------------------------ hands on the rest
  const knock = (s: Spot | null, k: number) => {
    if (s === null) return sfx('botao', { vol: 0.3 }), tell('me')
    const st = sts[S.i]
    if (S.i === LAST && k === 0) st.classList.toggle('is-lit'), stage.classList.toggle('is-dim', st.classList.contains('is-lit')), sfx('botao', { vol: 0.5 })
    else if (S.i === LAST) st.classList.remove('is-bump'), void st.offsetWidth, st.classList.add('is-bump'), sfx('tecido', { vol: 0.4 })
    else sfx(S.i === 1 ? 'botao' : 'copo', { vol: 0.2, rate: 0.8 })
  }
  const bindSpot = (b: HTMLElement, find: () => ReturnType<typeof places>[number], s: Spot | null, k: number) => {
    b.addEventListener('pointerdown', (e) => { if (!lifted && s && (s.pull || (s.lock && S.i === 0) || (S.i === 2 && k === 1))) pullStart(e, b) })
    b.addEventListener('click', (e) => {
      if (busy || held || (S.phase !== 'play' && S.phase !== 'case')) return
      // from the keyboard the key goes there; a bare finger only touches
      if (lifted || e.detail === 0) return tm.also(carry(find()))
      if (!s?.pull && !(S.i === 0 && s?.lock) && !(S.i === 2 && k === 1)) knock(s, k)
    })
  }
  sts.forEach((st, i) => {
    const pb = st.querySelector<HTMLElement>('.sk-pull')!
    pb.addEventListener('pointerdown', (e) => pullStart(e, pb))
    pb.addEventListener('click', (e) => { if (e.detail === 0) tm.also(tug()) })
    st.querySelectorAll<HTMLElement>('.sk-spot').forEach((b, k) => bindSpot(b, () => places()[k], STATIONS[i].spots[k], k))
  })
  bindSpot(comB, () => places().at(-1)!, null, 9)
  caseB.addEventListener('click', () => { if (S.phase === 'case' && !busy && !held) tm.also(carry(places()[0])) })

  // ------------------------------------------------ from one thing to the next
  const grabbable = () => {
    const play = S.phase === 'play' || S.phase === 'case'
    grab.disabled = !play
    comB.hidden = S.phase !== 'play'
    caseB.hidden = S.phase !== 'case'
    sts.forEach((e, i) => e.querySelectorAll<HTMLButtonElement>('.sk-pull, .sk-spot').forEach((b) => (b.disabled = i !== S.i || S.phase !== 'play')))
  }
  const ARRIVE: Say[] = ['hello', 'pad', 'clock', 'moon', 'door']
  const arrive = async (first = false) => {
    const typed = card.contains(document.activeElement)
    S.phase = 'play'
    S.known = S.i < 2
    setUp(false)
    card.hidden = true
    pan()
    grabbable()
    if (typed) sts[S.i].querySelector<HTMLElement>('.sk-pull')!.focus({ preventScroll: true })
    if (!busy) settle()
    help.ok()
    if (!first && !reduced) await tm.wait(950)
    const st = sts[S.i]
    if (S.i && !st.classList.contains('is-seen')) sfx('tecido', { vol: 0.5 })
    st.classList.add('is-seen')
    await tm.wait(reduced ? 50 : 500)
    tell(ARRIVE[S.i])
    if (S.known) {
      await tm.wait(reduced ? 200 : 1100)
      if (S.phase === 'play' && S.known && !lifted) await stir()
    }
  }
  const showCard = () => {
    const last = S.i
    card.innerHTML = `${THINGS[last].card!.map((c) => `<p>${esc(c[L])}</p>`).join('')}<button type="button" class="sk-next">${T.next[L]}</button>`
    card.hidden = false
    const w = card.offsetWidth, h = card.offsetHeight
    const side = W / 2 + 200 * u + w < W - 16 && W >= 1000
    card.style.left = `${side ? W / 2 + 170 * u : (W - w) / 2}px`
    card.style.top = `${side ? H - low.offsetHeight - h - 40 * u : H - h - (W >= 700 ? 118 : 92)}px`
    sfx('papel', { vol: 0.5 })
    grabbable()
    const b = card.querySelector('button')!
    b.addEventListener('click', () => { S.i++; sfx('passo-madeira', { vol: 0.4 }); tm.also(arrive()) })
    b.focus({ preventScroll: true })
  }

  // ------------------------------------------------ back in its case
  const inCase = (a: number) => {
    const q = spotAt(CASE), z = (u * 0.92) / ks
    const b = (a * Math.PI) / 180, half = 38 * ks * z
    // it turns round its middle, on the velvet
    Object.assign(K, { x: q.x - Math.sin(b) * half, y: q.y + Math.cos(b) * half, a, in: 0, turn: 0, s: z })
    put()
  }
  const spin = async () => {
    // from the door behind her to whoever is on this side
    await tm.wait(reduced ? 600 : 1500)
    note({ f: 520, to: 780, type: 'sine', dur: 0.7, vol: 0.05, attack: 0.08 })
    sfx('metal', { vol: 0.12, rate: 1.7 })
    const me = ++run
    if (reduced) inCase(180)
    else { let k = 0; await tm.frames((dt) => { if (me !== run) return true; k = Math.min(1, k + dt / 1.5); inCase(-90 - 90 * ease(k)); return k >= 1 }) }
  }
  const sleep = async () => {
    S.phase = 'end'
    grabbable()
    near(0)
    const q = spotAt(CASE), z = (u * 0.92) / ks
    await to({ x: q.x + 38 * ks * z, y: q.y, a: -90, s: z }, 420)
    sfx('tecido', { vol: 0.5 })
    busy = false
    const was = getNote<Kept | null>('005.open', null)
    setNote('005.open', { at: Date.now(), times: (was?.times ?? 0) + 1 } satisfies Kept)
    tray.hidden = true
    await spin()
    await say('turn', true)
    await tm.wait(700)
    endSheet()
  }
  const endSheet = () => {
    sheet.innerHTML = `<h2 id="sk-sh">${T.sheet[L]}</h2><p>${T.you[L]}</p><dl>${THINGS.map((t) => `<div><dt>${esc(t.name[L])}</dt><dd>${t.was ? `<s><span class="sr-only">${T.was[L]}: </span>${esc(t.was[L])}</s> ` : ''}<ins>${T.lock[L]}</ins></dd></div>`).join('')}</dl><button type="button" class="sk-more">${T.again[L]}</button>`
    sheet.hidden = false
    sfx('papel-grande', { vol: 0.5 })
    sheet.querySelector('button')!.addEventListener('click', () => {
      sheet.hidden = true
      sts.forEach((e, i) => { e.classList.remove('is-open', 'is-ok', 'is-turn', 'is-lit', 'is-back'); e.classList.toggle('is-seen', i === 0) })
      stage.classList.remove('is-dim')
      com.classList.remove('is-gone')
      S.i = 0
      tray.hidden = false
      busy = false
      tm.also(arrive())
      grab.focus({ preventScroll: true })
    })
    focusEnd(sheet)
  }

  // ------------------------------------------------ whoever is stuck
  const help = stuck((n) => {
    if (S.phase === 'case') return tell('free', true)
    if (S.known) return tell(S.i === LAST && n % 2 ? 'talk' : 'point')
    tell(S.i === LAST ? (n % 2 ? 'pull' : 'talk') : 'pull')
  }, { after: 22, times: 60, when: () => (S.phase === 'play' || S.phase === 'case') && !busy && !held && !pulling })

  const byHand = (e: Event) => stage.classList.toggle('is-hand', e.type === 'pointerdown')
  addEventListener('pointerdown', byHand, true)
  addEventListener('keydown', byHand, true)

  // ------------------------------------------------ begin
  stage.classList.toggle('is-calm', reduced)
  sts.forEach((e, i) => { e.classList.toggle('is-open', i < S.i || S.phase === 'end' || (i === S.i && (S.phase === 'card' || S.phase === 'case'))); e.classList.toggle('is-seen', i <= S.i) })
  layout()
  const ro = new ResizeObserver(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) { layout(); if (S.phase === 'card' && !card.hidden) card.style.left = `${(W - card.offsetWidth) / 2}px` } })
  ro.observe(stage)
  wall.style.transition = 'none'
  tm.also(ctx.entered.then(async () => {
    if (tm.dead) return
    wall.style.transition = ''
    grabbable()
    if (S.phase === 'end') {
      tray.hidden = true
      com.classList.add('is-gone')
      if (!back) return inCase(180), endSheet()
      inCase(-90)
      tell('again', true)
      await spin()
      await tm.wait(1400)
      return endSheet()
    }
    if (S.phase === 'card') return showCard()
    if (S.phase === 'case') { com.classList.add('is-gone'); setUp(true); settle(); return tell('free', true) }
    const known = S.known
    await arrive(true)
    if (known && !S.known) S.known = true, await stir()
  }))
  if (S.phase === 'end') inCase(back ? -90 : 180)
  grabbable()

  ctx.onEnd(() => {
    left = { at: performance.now(), s: { ...S } }
    talk++
    tm.stop()
    help.stop()
    removeEventListener('pointerdown', byHand, true)
    removeEventListener('keydown', byHand, true)
    ro.disconnect()
    line?.stop()
  })
}

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '005',
    body: (L) => `<section class="sk" aria-labelledby="sk-h">
      <h1 id="sk-h" class="sr-only">SCP-005. ${esc(T.h[L])}</h1>${DEFS}
      <div class="sk-wall"><div class="sk-low"></div>${STATIONS.map((s) => `<div class="sk-st"><svg viewBox="0 0 360 340" aria-hidden="true">${s.svg}</svg>
        <button type="button" class="sk-pull" disabled aria-label="${s.pull.n[L === 'en' ? 0 : 1]}" style="left:${pct(s.pull.x, 360)};top:${pct(s.pull.y, 340)};width:${pct(s.pull.w, 360)};height:${pct(s.pull.h, 340)}"></button>
        ${s.spots.map((q) => `<button type="button" class="sk-spot" disabled aria-label="${T.take[L]}${q.n[L === 'en' ? 0 : 1]}" style="left:${pct(q.x - q.r, 360)};top:${pct(q.y - q.r, 340)};width:${pct(q.r * 2, 360)};height:${pct(q.r * 2, 340)}"></button>`).join('')}</div>`).join('')}
        <button type="button" class="sk-spot sk-caseb" hidden aria-label="${T.take[L]}${L === 'en' ? 'the case' : 'o estojo'}"></button></div>
      <div class="sk-com">${comSvg}<p class="sk-say" role="status"></p><button type="button" class="sk-comb" aria-label="${T.take[L]}${L === 'en' ? 'the intercom' : 'o interfone'}"></button></div>
      <div class="sk-tray" aria-hidden="true"></div>
      ${keySvg}
      <button type="button" class="sk-grab" aria-pressed="false" aria-label="${T.key[L]}"></button>
      <div class="sk-card" hidden></div>
      <section class="sk-sheet" aria-labelledby="sk-sh" hidden></section>
      <p class="sk-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, o, noise) => {
      // a big empty chamber round a small room
      const n = noise(), f = c.createBiquadFilter(), g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 220
      g.gain.value = 0.022
      n.connect(f).connect(g).connect(o)
      n.start()
      return { nodes: [n] }
    },
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS as Text,
  })
}
