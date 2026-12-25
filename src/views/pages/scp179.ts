// SCP-179: a woman stands beside the Sun and points at whatever is coming. The visitor covers the Sun with a dark glass,
// gets close to her, and follows the line of each arm she raises across a chart far too big to search. She only shows
// where; somebody else has to go. One arm never comes down, and its line leaves the chart. At the end a good night is
// sent at the speed of light, and the answer, if it is one, is a plate that takes sixteen minutes and forty seconds.
import './scp179.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { handSvg, type Limb } from './scp179-body'
import { along, EDGE, ease, mix, O, offLine, sky, type Mark, type P2, type View } from './scp179-sky'
import { HERE, ORBITS, SAY, T, x } from './scp179-words'

type St = 'glare' | 'in' | 'her' | 'sky' | 'busy' | 'fixed' | 'radio' | 'wait' | 'plate'
type Side = 'l' | 'r'
interface Plate { t: number; a: Side; new: boolean }
interface Aim { th: number; side: 1 | -1; extra?: boolean; f: number; d: number; kind: Mark['kind']; days: number; far: Text }
const DAY = 864e5
/** One way, in milliseconds: half of the 16 min 39.6 s in the file. */
const LIGHT = 499800
/** The night of the 18th movement is blacked out, but it came before the 23rd, on this day. */
const SINCE = Date.UTC(1949, 2, 1)
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const fill = (s: string, o: Record<string, string>) => s.replace(/\{(\w)\}/g, (_, k: string) => o[k] ?? '')

/** For her right arm fixed. When the fixed arm is the left one, everything here is seen in a mirror. */
const RUNS: { ago: number; aims: Aim[]; stub?: boolean; comet?: boolean }[] = [
  { ago: 2611, comet: true, aims: [{ th: 50, side: 1, f: 0, d: 4.3, kind: 'rock', days: 793, far: x('28 min', '28 min') }] },
  { ago: 1204, aims: [
    { th: 14, side: 1, f: 1, d: 3.95, kind: 'rock', days: 214, far: x('21 min', '21 min') },
    { th: 172, side: -1, extra: true, f: 2, d: 2.95, kind: 'ours', days: 3, far: x('9 min', '9 min') }] },
  { ago: 408, stub: true, aims: [
    { th: 6, side: 1, f: 3, d: 4.5, kind: 'rock', days: 408, far: x('32 min', '32 min') },
    { th: 58, side: 1, extra: true, f: 4, d: 3.15, kind: 'sea', days: 37, far: x('11 min', '11 min') },
    { th: 158, side: -1, extra: true, f: 5, d: 5.6, kind: 'rock', days: 266, far: x('57 min', '57 min') }] },
]
let kept = { at: -1e9, st: 'glare' as St, ri: 0, z: 0, seen: false }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.vg')
  const eye = $('.vg-eye')
  const cv = $<HTMLCanvasElement>('.vg-eye canvas')
  const g = cv.getContext('2d')!
  const pad = $('.vg-pad')
  const glare = $('.vg-glare')
  const sayEl = $('.vg-say')
  const act = $<HTMLButtonElement>('.vg-act')
  const back = $<HTMLButtonElement>('.vg-back')
  const log = $('.vg-log')
  const slip = $('.vg-slip')
  const sr = $('.vg-sr')

  let dead = false
  let run = 0
  const never = () => new Promise<void>(() => {})
  const wait = (ms: number) => { const r = run; return new Promise<void>((ok) => later(ms, () => r === run && !dead && ok())) }
  const live = <A,>(p: Promise<A>) => { const r = run; return p.then((v) => (r === run && !dead ? v : new Promise<A>(() => {}))) }

  // ------------------------------------------------ what she remembers of this person
  const plates = () => getNote<Plate[]>('179.plates', [])
  const fixedSide = (): Side => plates().at(-1)?.a ?? 'r'
  const sentAt = () => getNote('179.sent', 0)
  let no = getNote('179.no', 0)
  if (!no) setNote('179.no', (no = 931 + Math.floor(Math.random() * 57)))

  // ------------------------------------------------ the picture
  const fixed: Limb = { side: fixedSide() === 'r' ? -1 : 1, th: 94, k: 1, f: 0 }
  const free = (): 1 | -1 => (fixed.side === -1 ? 1 : -1)
  let other: Limb = { side: free(), th: 50, k: 0, f: 0 }
  const V: View = { R: 100, L, gx: 1.3, gy: 0.28, z: 0, earth: 0, cx: 0, cy: 0, limbs: [fixed, other], nod: 0, t: 0, sway: reduced ? 0 : 1, marks: [], stub: false, comet: null, expo: 0, trail: 0, cross: false }
  let paint: ReturnType<typeof sky> = () => {}
  let S = 200
  let ratio = 1
  const measure = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    const tall = w < 900 || w / h < 1.05
    root.classList.toggle('is-tall', tall)
    const R = Math.floor(tall ? Math.max(118, Math.min((w - 28) / 2, (h - 330) / 2, 300)) : Math.min((h - 96) / 2, w * 0.3))
    const dpr = Math.min(devicePixelRatio || 1, tall ? 1.5 : 1.75)
    if (R === V.R && dpr === ratio) return
    V.R = R
    ratio = dpr
    S = R * 2 + 28
    cv.width = cv.height = Math.round(S * ratio)
    stage.style.setProperty('--r', `${R}px`)
    paint = sky(R, dpr)
    dirty = true
  }
  let st: St = 'glare'
  const setSt = (s: St) => {
    st = s
    root.dataset.st = s
    kept.st = s
    // a finger that is still down from before does not take a plate
    spent = !!ptr || keyHold
    act.hidden = !(s === 'glare' || s === 'in' || s === 'sky' || s === 'fixed')
    act.textContent = (s === 'glare' ? T.put : s === 'in' ? T.close : T.expose)[L]
    eye.setAttribute('aria-label', (s === 'glare' ? T.glass : T.sky)[L])
    help.ok()
    wake()
  }

  // ------------------------------------------------ time
  let raf = 0
  let last = 0
  let dirty = true
  let shown = 0
  let drawn = 0
  Object.defineProperty(cv, 'drawn', { get: () => drawn })
  let swayTo = 0
  const jobs = new Set<(dt: number) => boolean>()
  const wake = () => {
    swayTo = performance.now() + 9000
    if (!raf && !dead) (last = performance.now()), (raf = requestAnimationFrame(frame))
  }
  /** Runs f(0..1) over ms. In calm mode the last picture comes at once. */
  const tween = (ms: number, f: (k: number) => void, soft = true) => live(new Promise<void>((ok) => {
    const r = run
    let t = 0
    if (reduced) ms = Math.min(ms, 1)
    jobs.add((dt) => {
      if (r !== run) return true
      t = Math.min(1, t + (dt * 1000) / ms)
      f(soft ? ease(t) : t)
      dirty = true
      if (t < 1) return false
      ok()
      return true
    })
    wake()
  }))
  let mile = 0
  let ptr: null | { id: number; x: number; y: number; at: number; glass: boolean } = null
  let keyHold = false
  let vx = 0, vy = 0
  const dirs = new Set<string>()
  let holding = false
  /** The plate that was just taken: a new one needs a new press. */
  let spent = false
  let zz = 0
  function frame(now: number) {
    raf = 0
    if (dead) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    let busy = false
    for (const j of [...jobs]) j(dt) ? jobs.delete(j) : (busy = true)
    const roam = st === 'sky' || st === 'fixed'
    if (st === 'glare' && dirs.size) {
      const v = dt * 1.1
      V.gx = lim(V.gx + (Number(dirs.has('ArrowRight')) - Number(dirs.has('ArrowLeft'))) * v, -1.5, 1.6)
      V.gy = lim(V.gy + (Number(dirs.has('ArrowDown')) - Number(dirs.has('ArrowUp'))) * v, -1.2, 1.4)
      place()
      busy = dirty = true
      if (Math.hypot(V.gx, V.gy) < 0.09) dirs.clear(), snap()
    } else if (roam && dirs.size) {
      const v = dt * 1.5
      move((Number(dirs.has('ArrowRight')) - Number(dirs.has('ArrowLeft'))) * v, (Number(dirs.has('ArrowDown')) - Number(dirs.has('ArrowUp'))) * v)
      spent = false
      busy = true
    } else if (roam && !ptr && !reduced && Math.hypot(vx, vy) > 0.02) {
      move(vx * dt, vy * dt)
      const q = Math.exp(-dt * 4.2)
      vx *= q
      vy *= q
      busy = true
    }
    // hold
    const held = holding
    holding = !dirs.size && (keyHold || (!!ptr && !ptr.glass && (st === 'in' || now - ptr.at > 230)))
    if (st === 'in' && holding && V.z < 1) {
      zz = Math.min(1, Math.max(zz, V.z) + dt / (reduced ? 4.6 : V.z < 0.5 ? 6.4 : 5.2))
      V.z = reduced ? [1, 0.955, 0.8, 0.5, 0.27, 0].find((q) => q <= zz)! : zz
      kept.z = V.z
      dirty = busy = true
      milestones()
    }
    if (roam && holding && !spent) {
      vx = vy = 0
      const near = V.marks.find((m) => !m.found && Math.hypot(m.at.x - V.cx, m.at.y - V.cy) < 0.34)
      const tail = V.comet && Math.hypot(V.comet.x - V.cx, V.comet.y - V.cy) < 0.36 ? V.comet : null
      const to = near?.at ?? tail
      if (to) (V.cx += (to.x - V.cx) * Math.min(1, dt * 4)), (V.cy += (to.y - V.cy) * Math.min(1, dt * 4))
      const from = V.expo
      V.expo = Math.min(1, V.expo + dt / 1.9)
      if (Math.floor(V.expo * 4) !== Math.floor(from * 4)) note({ f: 1320, type: 'square', dur: 0.012, vol: 0.012 })
      dirty = busy = true
      if (V.expo >= 1) (spent = true), taken(near, !!tail)
    } else if (V.expo > 0) {
      // let go before the ring was closed
      if (held && roam && !spent && !ptr && !keyHold && V.expo > 0.3) quietly('early')
      V.expo = Math.max(0, V.expo - dt * 0.9)
      dirty = busy = true
    }
    if (ptr || dirs.size) busy = true
    const seen = V.z < 1 ? V.z > 0.75 : Math.hypot(V.cx, V.cy) < 2.3
    const windy = !reduced && seen && now < swayTo
    // the gust dies down before the picture stops
    if (windy) (V.t += dt * Math.min(1, (swayTo - now) / 2600)), (dirty = dirty || now - shown > 32)
    sing()
    if (dirty) {
      dirty = false
      shown = now
      g.setTransform(ratio, 0, 0, ratio, (S / 2) * ratio, (S / 2) * ratio)
      g.clearRect(-S / 2, -S / 2, S, S)
      paint(g, V)
      drawn++
    }
    if (busy || windy || jobs.size) raf = requestAnimationFrame(frame)
  }

  // ------------------------------------------------ what it sounds like
  let tone: null | { set(f: number, v: number, air: number): void; long(q: Long): void; stop(): void } = null
  interface Long { f: number; to?: number; dur: number; vol: number; attack?: number }
  /** A long note. It lives inside the tone of the page, so it ends with it when the visitor leaves. */
  const long = (q: Long) => tone?.long(q)
  const tune = () => {
    if (tone) return
    let ready = false
    let o: OscillatorNode, o2: OscillatorNode, v: GainNode, a: GainNode, c: AudioContext, exit: GainNode
    const stop = bed((ac, out, noise) => {
      c = ac
      exit = out
      ready = true
      o = c.createOscillator()
      o2 = c.createOscillator()
      v = c.createGain()
      a = c.createGain()
      const n = noise()
      const f = c.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 1500
      f.Q.value = 0.5
      o.type = 'sine'
      o2.type = 'triangle'
      v.gain.value = 0
      a.gain.value = 0
      o.connect(v)
      o2.connect(v)
      v.connect(out)
      n.connect(f).connect(a).connect(out)
      o.start()
      o2.start()
      n.start()
      return { nodes: [o, o2, n] }
    })
    if (!ready) return
    tone = {
      set(f, vol, air) {
        const t = c.currentTime
        o.frequency.setTargetAtTime(f, t, 0.08)
        o2.frequency.setTargetAtTime(f * 1.5, t, 0.08)
        v.gain.setTargetAtTime(vol, t, 0.12)
        a.gain.setTargetAtTime(air, t, 0.3)
      },
      long(q) {
        const t = c.currentTime + 0.01
        const [n, e] = [c.createOscillator(), c.createGain()]
        n.frequency.setValueAtTime(q.f, t)
        if (q.to) n.frequency.exponentialRampToValueAtTime(q.to, t + q.dur)
        e.gain.setValueAtTime(0, t)
        e.gain.linearRampToValueAtTime(q.vol, t + (q.attack ?? 0.05))
        e.gain.setTargetAtTime(0, t + q.dur * 0.55, q.dur * 0.16)
        n.connect(e).connect(exit)
        n.start(t)
        n.stop(t + q.dur * 1.3)
      },
      stop,
    }
  }
  const sing = () => {
    if (!tone) return
    if (st === 'glare') return tone.set(98, 0.02, 0.03)
    if (st === 'in') return tone.set(mix(98, 196, V.z), holding ? 0.05 : 0.016, 0.02)
    if (st !== 'sky' && st !== 'fixed') return tone.set(147, 0, st === 'radio' || st === 'wait' ? 0.012 : 0.008)
    const away = Math.hypot(V.cx, V.cy)
    const far = Math.min(1, away / 0.8)
    // on the line that never comes down even the hiss stops
    const f = offLine(fixed, { x: V.cx, y: V.cy })
    const mute = f.d > 1 ? Math.exp(-((f.off / 0.45) ** 2)) : 0
    let [k, i] = [0, 0]
    V.marks.forEach((m, n) => {
      const q = offLine(m.l, { x: V.cx, y: V.cy })
      const v = m.found || q.d < 0 ? 0 : Math.exp(-((q.off / 0.4) ** 2)) * lim(1 - (q.d - m.d) / 0.8, 0, 1)
      if (v > k) [k, i] = [v, n]
    })
    tone.set([196, 247, 294][i % 3] * (0.72 + 0.28 * k), 0.034 * k * far * (1 - mute), 0.022 * (1 - mute) * far + 0.004)
  }

  // ------------------------------------------------ what is said
  let line = ''
  const show = (key: string) => {
    line = key
    sayEl.textContent = SAY[key][L]
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    sr.textContent = SAY[key][L]
  }
  /** Ends when there was time to hear or to read it. */
  const say = async (key: string, through: 'dry' | 'phone' = 'dry') => {
    show(key)
    const r = run
    const l = await voice(`179.${key}`, { through })
    if (r !== run || dead) return l.stop(), never()
    await wait(l.on ? l.seconds * 1000 + 250 : 700 + SAY[key][L].length * 36)
  }
  const quietly = (key: string) => void say(key)

  // ------------------------------------------------ the log
  const date = (t: number) => new Date(t).toLocaleDateString(L, { day: 'numeric', month: 'short', year: 'numeric' })
  let today = 0
  let done: Record<number, Text> = {}
  let aims: Aim[] = []
  let nodded = false
  const armName = (l: Limb) => (l.extra ? T.extra : l.side < 0 ? T.right : T.leftA)[L]
  /** How long the other arm had been up on that date. */
  const daysTo = (t: number) => Math.floor((t - SINCE) / DAY).toLocaleString(L)
  /** After she changed arms, the one that stays has only been there since that plate. */
  const stays = (t: number, short: boolean) => {
    const p = plates().find((q) => q.new)
    return p && t >= p.t ? fill((short ? T.sinceS : T.since)[L], { d: date(p.t) }) : fill((short ? T.sameS : T.same)[L], { n: daysTo(t) })
  }
  const drawLog = (title = fill(T.mov[L], { n: String(no) })) => {
    const row = (l: Limb, i: number, a: string, b: string, short = a) => `<li${i >= 0 && done[i] ? ' class="is-down"' : ''}><button type="button" data-i="${i}" aria-label="${esc(armName(l))}: ${esc(a)}. ${esc(T.step[L])}"${i >= 0 && done[i] ? ' disabled' : ''}>${handSvg(l.f, l.th)}</button><p><b>${esc(armName(l))}</b><span class="is-l">${esc(a)}</span><span class="is-s">${esc(short)}</span>${b ? `<i>${esc(b)}</i>` : ''}</p></li>`
    log.innerHTML = `<header><b>${esc(title)}</b><time>${date(today)}</time></header><ul>${row(fixed, -1, stays(today, false), '', stays(today, true))}${V.marks.map((m, i) => row(m.l, i, done[i]?.[L] ?? (m.found ? fill(T.seen[L], { m: aims[i].far[L] }) : T.points[L]), done[i] ? (i === 0 && nodded ? T.nod[L] : '') : m.l.f ? T.code[L] : '')).join('')}</ul>`
    log.hidden = false
  }
  const setDate = (t: number) => {
    today = t
    const el = log.querySelector('time')
    if (el) el.textContent = date(t)
    for (const [c, k] of [['.is-l', false], ['.is-s', true]] as const) {
      const e = log.querySelector(`li ${c}`)
      if (e) e.textContent = stays(t, k)
    }
  }

  // ------------------------------------------------ moving the sky
  const place = () => {
    eye.style.translate = `${V.gx * V.R}px ${V.gy * V.R}px`
    const o = Math.hypot(V.gx, V.gy)
    glare.style.opacity = String(reduced ? 0 : ease((o - 0.12) / 1.05) * 0.94 + (o > 0.12 ? 0.05 : 0))
  }
  const move = (dx: number, dy: number) => {
    let [a, b] = [V.cx + dx - O.x, V.cy + dy - O.y]
    const d = Math.hypot(a, b)
    const top = EDGE + 0.75
    if (d > top) (a *= top / d), (b *= top / d), (vx = vy = 0)
    V.cx = a + O.x
    V.cy = b + O.y
    dirty = true
    looked()
  }
  /** Things that happen because of where the telescope is. */
  let told = false
  let warned = false
  const looked = () => {
    const away = Math.hypot(V.cx, V.cy)
    back.hidden = !(away > 1.15 && (st === 'sky' || st === 'fixed'))
    if (st === 'sky' && !told && V.marks.some((m) => !m.found && Math.hypot(m.at.x - V.cx, m.at.y - V.cy) < 0.62)) {
      told = true
      note({ f: 587, dur: 0.9, vol: 0.03, attack: 0.05 })
      if (kept.ri === 0) quietly('see')
    }
    const f = offLine(fixed, { x: V.cx, y: V.cy })
    if (st === 'fixed' && away > EDGE - 0.6 && f.off > 0.8 && line !== 'empty') quietly('empty')
    if (f.d > EDGE - 0.3 && f.off < 0.8 && !warned) {
      warned = true
      kept.seen = true
      ends?.()
      if (st === 'sky') quietly('fixed')
    }
  }
  let ends: (() => void) | null = null
  const pan = (to: P2, ms: number) => {
    const from = { x: V.cx, y: V.cy }
    vx = vy = 0
    return tween(ms, (k) => {
      V.cx = mix(from.x, to.x, k)
      V.cy = mix(from.y, to.y, k)
      looked()
    })
  }
  const home = () => pan({ x: 0, y: 0 }, 700 + Math.min(1100, Math.hypot(V.cx, V.cy) * 170))
  back.addEventListener('click', () => {
    if (st !== 'sky' && st !== 'fixed') return
    help.ok()
    void home()
    eye.focus({ preventScroll: true })
  })
  /** One orbit further along the line of this arm. */
  const step = (l: Limb, m?: Mark) => {
    if ((st !== 'sky' && st !== 'fixed') || l.k < 1) return
    help.ok()
    spent = false
    const f = offLine(l, { x: V.cx, y: V.cy })
    const at = f.off < 0.3 ? f.d : 0
    const stops = [0.9, ...ORBITS.map((o) => o.d), EDGE - 0.05, EDGE + 0.4].filter((d) => !m || d < m.d - 0.25)
    if (m) stops.push(m.d)
    const d = stops.find((q) => q > at + 0.12) ?? stops.at(-1)!
    sr.textContent = (m && d === m.d ? SAY.see : T.onLine)[L]
    void pan(along(l, d), 620)
  }
  log.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button')
    if (!b) return
    const i = Number(b.dataset.i)
    step(i < 0 ? fixed : V.marks[i].l, V.marks[i])
  })

  // ------------------------------------------------ the hand
  const grab = (e: PointerEvent) => {
    if (e.button || ptr) return
    const glass = st === 'glare'
    if (glass && e.currentTarget !== eye) return
    if (!glass && st !== 'in' && st !== 'sky' && st !== 'fixed') return
    ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), glass }
    vx = vy = 0
    spent = false
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    root.classList.add('is-grab')
    tune()
    wake()
  }
  const drag = (e: PointerEvent) => {
    if (!ptr || ptr.id !== e.pointerId) return
    const [dx, dy] = [(e.clientX - ptr.x) / V.R, (e.clientY - ptr.y) / V.R]
    const now = performance.now()
    if (ptr.glass) {
      if (st !== 'glare') return
      V.gx = lim(V.gx + dx, -1.5, 1.6)
      V.gy = lim(V.gy + dy, -1.2, 1.6)
      place()
      dirty = true
    } else if (st === 'sky' || st === 'fixed') {
      if (Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) < 3) return
      const dt = Math.max(0.008, (now - ptr.at) / 1000)
      move(-dx, -dy)
      vx = mix(vx, lim(-dx / dt, -9, 9), 0.5)
      vy = mix(vy, lim(-dy / dt, -9, 9), 0.5)
    }
    ptr.x = e.clientX
    ptr.y = e.clientY
    ptr.at = now
    if (st !== 'busy') spent = false
    wake()
  }
  const drop = (e: PointerEvent) => {
    if (!ptr || ptr.id !== e.pointerId) return
    const p = ptr
    ptr = null
    root.classList.remove('is-grab')
    if (p.glass) {
      if (Math.hypot(V.gx, V.gy) < 0.5) snap()
      else if (st === 'glare') help.miss()
    } else if (performance.now() - p.at > 70) vx = vy = 0
    wake()
  }
  for (const el of [eye, pad]) {
    el.addEventListener('pointerdown', grab)
    el.addEventListener('pointermove', drag)
    el.addEventListener('pointerup', drop)
    el.addEventListener('pointercancel', drop)
    el.addEventListener('contextmenu', (e) => e.preventDefault())
  }
  // the button does the same with a finger, a key, or one press from a switch or a screen reader
  const press = (on: boolean) => {
    if (on) (spent = false), tune()
    keyHold = on
    wake()
  }
  let auto = 0
  act.addEventListener('pointerdown', (e) => {
    if (e.button || st === 'glare') return
    act.setPointerCapture(e.pointerId)
    press(true)
  })
  for (const n of ['pointerup', 'pointercancel', 'blur'] as const) act.addEventListener(n, () => !auto && press(false))
  act.addEventListener('contextmenu', (e) => e.preventDefault())
  act.addEventListener('click', (e) => {
    if (st === 'glare') return snap()
    if (e.detail !== 0 || keyHold) return
    press(true)
    auto = later(st === 'in' ? 12500 : 2300, () => ((auto = 0), press(false)))
  })
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open], .mn-p:not([hidden])')) return
    const t = e.target as HTMLElement
    if (t.closest('input, textarea, select') || (t.closest('button, a') && !stage.contains(t))) return
    const roam = st === 'sky' || st === 'fixed'
    if (e.key.startsWith('Arrow') && (st === 'glare' || roam)) return e.preventDefault(), dirs.add(e.key), help.ok(), tune(), wake()
    const own = t.closest('button') && t !== act
    if ((e.key === 'Enter' || e.key === ' ') && own) return
    if (st === 'glare' && (e.key === 'f' || e.key === 'F' || e.key === 'Enter' || e.key === ' ')) return e.preventDefault(), snap()
    if ((e.key === 'Enter' || e.key === ' ' || e.key === 'Shift') && (st === 'in' || roam)) {
      if (e.key !== 'Shift') e.preventDefault()
      if (!e.repeat) press(true)
      return
    }
    if (roam && (e.key === 'Home' || e.key === 'Escape')) e.preventDefault(), void home()
  }
  const offKey = (e: KeyboardEvent) => {
    dirs.delete(e.key)
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Shift') {
      if (e.target === act && e.key !== 'Shift') e.preventDefault()
      if (!auto) press(false)
    }
  }
  const letGo = () => (dirs.clear(), (ptr = null), !auto && press(false))
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', offKey)
  window.addEventListener('blur', letGo)

  // ------------------------------------------------ first: the light
  const begin = () => {
    run++
    jobs.clear()
    dirs.clear()
    // the light still on its way goes on without this page, and she keeps the arm of the last plate
    clearInterval(beat)
    fixed.side = fixedSide() === 'r' ? -1 : 1
    kept.ri = 0
    kept.z = 0
    kept.seen = false
    warned = told = nodded = false
    V.z = V.expo = V.trail = V.earth = V.nod = V.cx = V.cy = 0
    V.cross = V.stub = false
    V.comet = null
    V.marks = []
    done = {}
    fixed.k = 1
    other = { side: free(), th: 50, k: 0, f: 0 }
    V.limbs = [fixed, other]
    zz = mile = 0
    V.gx = 1.3
    V.gy = 0.28
    log.hidden = true
    slip.hidden = true
    back.hidden = true
    place()
    dirty = true
    setSt('glare')
    quietly('cover')
  }
  const snap = () => {
    if (st !== 'glare') return
    ptr = null
    root.classList.remove('is-grab')
    setSt('busy')
    tune()
    const [a, b] = [V.gx, V.gy]
    sfx('trinco', { vol: 0.3 })
    note({ f: 98, to: 65, dur: 0.9, vol: 0.06, attack: 0.02 })
    void tween(420, (k) => {
      V.gx = mix(a, 0, k)
      V.gy = mix(b, 0, k)
      place()
    }).then(close)
  }
  const close = async () => {
    V.gx = V.gy = 0
    place()
    setSt('in')
    quietly('near')
    if (V.z === 0) await tween(900, (k) => (V.earth = k))
    else V.earth = 1
  }
  const milestones = () => {
    const at = V.z >= 1 ? 3 : V.z > 0.8 ? 2 : V.z > 0.3 ? 1 : 0
    if (at === mile) return
    mile = at
    if (at === 1) sr.textContent = `40.000 km, ${T.gap[L]}`
    if (at === 2) (sayEl.textContent = `34 km: ${T.hair[L]}.`), (sr.textContent = sayEl.textContent), hush({ f: 500, to: 1900, dur: 1.4, vol: 0.05, attack: 0.5 })
    if (at === 3) (keyHold = false), void meet()
  }
  const meet = async () => {
    setSt('her')
    V.z = 1
    long({ f: 147, dur: 2.4, vol: 0.05, attack: 0.4 })
    long({ f: 220, dur: 2.2, vol: 0.03, attack: 0.6 })
    await say('her')
    await wait(300)
    void movement(kept.ri)
  }

  // ------------------------------------------------ an arm goes up
  let foundAll: (() => void) | null = null
  const mirror = (a: Aim): Aim => (fixed.side === -1 ? a : { ...a, th: 180 - a.th, side: -a.side as 1 | -1 })
  const raise = async (list: Aim[], stub: boolean, comet: boolean) => {
    aims = list
    done = {}
    told = false
    V.stub = stub
    V.expo = V.trail = V.nod = 0
    V.cross = false
    const limbs = list.map((a): Limb => ({ side: a.side, th: a.th, extra: a.extra, k: 0, f: a.f }))
    other = limbs.find((l) => !l.extra)!
    V.limbs = [fixed, ...limbs]
    V.marks = limbs.map((l, i) => ({ l, at: along(l, list[i].d), d: list[i].d, found: false, kind: list[i].kind }))
    // to the right of the line, whichever way the line goes
    const l = limbs[0]
    const p = along(l, 2.75)
    const n = { x: Math.abs(Math.sin((l.th * Math.PI) / 180)), y: Math.cos((l.th * Math.PI) / 180) * Math.sign(Math.sin((l.th * Math.PI) / 180)) }
    V.comet = comet ? { x: p.x + n.x * 0.78, y: p.y + n.y * 0.78 } : null
    drawLog()
    for (const [i, q] of limbs.entries()) {
      sfx('tecido', { vol: 0.16, rate: 0.7 })
      long({ f: [98, 123, 147][i % 3], to: [196, 247, 294][i % 3], dur: 2.2, vol: 0.05, attack: 0.5 })
      cap(x('a long low note going up', 'uma nota longa e grave, subindo'))
      const p2 = tween(q.extra ? 2100 : 2500, (k) => (q.k = k), false)
      if (i < limbs.length - 1) await wait(reduced ? 200 : 850), void p2
      else await p2
    }
    limbs.forEach((q) => (q.k = 1))
    dirty = true
  }
  let wet: (() => void) | null = null
  const drop1 = async (i: number) => {
    const l = V.marks[i].l
    done[i] = { rock: T.moved, ours: T.off, sea: T.wet }[aims[i].kind]
    drawLog()
    long({ f: [196, 247, 294][i % 3], to: [98, 123, 147][i % 3], dur: 1.9, vol: 0.05, attack: 0.2 })
    await tween(1900, (k) => (l.k = 1 - k), false)
    l.k = 0
  }
  const movement = async (ri: number) => {
    kept.ri = ri
    const q = RUNS[ri]
    const first = Date.now() - q.ago * DAY
    today = first
    setSt('her')
    const all = new Promise<void>((ok) => (foundAll = ok))
    if (ri) quietly(ri === 1 ? 'two' : 'four')
    await raise(q.aims.map(mirror), !!q.stub, !!q.comet)
    setSt('sky')
    eye.focus({ preventScroll: true })
    if (ri === 0) quietly('up')
    if (q.stub) later(2600, () => st === 'sky' && line === 'four' && quietly('short'))
    await live(all)
    setSt('busy')
    back.hidden = true
    if (ri === 0) {
      // two years pass over the same piece of sky
      await say('found')
      V.cross = true
      let n = -1
      await tween(reduced ? 1 : 7400, (k) => {
        V.trail = k
        setDate(first + k * aims[0].days * DAY)
        const i = Math.floor(k * 11)
        if (i !== n) (n = i), note({ f: 392 + i * 14, dur: 0.05, vol: 0.02, type: 'triangle' })
      }, false)
      setDate(first + aims[0].days * DAY)
      await wait(reduced ? 2400 : 900)
      await home()
      V.cross = false
      quietly('down')
      nodded = true
      await drop1(0)
      await tween(520, (k) => (V.nod = k))
      await tween(620, (k) => (V.nod = 1 - k))
      await wait(1500)
    } else {
      await wait(500)
      await home()
      const order = aims.map((a, i) => ({ i, days: a.days })).sort((a, b) => a.days - b.days)
      let from = 0
      for (const { i, days } of order) {
        const a = from
        await tween(500 + Math.sqrt(days - a) * 130, (k) => setDate(first + (a + (days - a) * k) * DAY), false)
        setDate(first + days * DAY)
        from = days
        if (aims[i].kind === 'sea') (wet = sfx('agua', { vol: 0.25 })), quietly('sea')
        await drop1(i)
        if (aims[i].kind === 'sea') await wait(1800)
      }
      if (ri === 1) await say('both')
      else await wait(600)
    }
    no++
    setNote('179.no', no)
    V.comet = null
    // the arms that are not needed any more are not there any more
    V.limbs = [fixed, other]
    V.marks = []
    done = {}
    drawLog()
    if (ri + 1 < RUNS.length) {
      today = Date.now() - RUNS[ri + 1].ago * DAY
      drawLog()
      await wait(700)
      void movement(ri + 1)
    } else void last1()
  }
  /** The plate has taken its light. What is on it? */
  const taken = (m: Mark | undefined, tail: boolean) => {
    if (m) {
      m.found = true
      help.ok()
      sfx('caneta', { vol: 0.5 })
      note({ f: 587, dur: 1.1, vol: 0.05, attack: 0.02 })
      note({ f: 880, dur: 0.9, vol: 0.03, attack: 0.05 })
      drawLog()
      const left = V.marks.some((q) => !q.found)
      if (V.marks.length > 1) quietly(m.kind === 'ours' ? 'ours' : 'rock')
      if (!left) return void (foundAll?.(), (foundAll = null))
      const r = run
      later(reduced ? 900 : 1500, () => r === run && st === 'sky' && !ptr && !dirs.size && void home())
      return
    }
    if (tail) return quietly('comet')
    // a rock left its streak on the plate, but away from the middle
    if (V.marks.some((q) => !q.found && Math.hypot(q.at.x - V.cx, q.at.y - V.cy) < 0.92)) return quietly('rim')
    if (Math.hypot(V.cx, V.cy) > 1.2 && offLine(fixed, { x: V.cx, y: V.cy }).off > 0.5) quietly('empty')
    help.miss()
  }

  // ------------------------------------------------ the arm that stays
  const last1 = async () => {
    today = Date.now()
    drawLog(T.tonight[L])
    if (!kept.seen) {
      setSt('fixed')
      warned = false
      quietly('left')
      await live(new Promise<void>((ok) => (ends = ok)))
      ends = null
      setSt('busy')
      back.hidden = true
      vx = vy = 0
      long({ f: 98, to: 49, dur: 1.6, vol: 0.05, attack: 0.1 })
      await say('fixed')
      await wait(1600)
      await home()
      await wait(400)
    }
    void radio()
  }

  // ------------------------------------------------ good night
  const clock = (t: number) => new Date(t).toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()
  const again = () => `<button type="button" class="vg-again">${esc(T.again[L])}</button>`
  slip.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    if (b?.classList.contains('vg-again')) {
      begin()
      eye.focus({ preventScroll: true })
    } else if (b) send()
  })
  const radio = async () => {
    log.hidden = true
    const s = sentAt()
    const got = plates().at(-1)
    if (s && (!got || got.t < s)) return Date.now() - s >= LIGHT * 2 ? void plate(false) : void waiting()
    if (s && sameDay(s, Date.now())) return shut()
    setSt('radio')
    slip.innerHTML = `<p class="vg-w">${esc(T.words[L])}</p><button type="button" class="vg-night">${esc(T.night[L])}</button>`
    slip.hidden = false
    hush({ f: 1800, q: 0.6, dur: 0.7, vol: 0.05, attack: 0.05 })
    await say('radio')
    slip.querySelector('button')?.focus({ preventScroll: true })
  }
  const send = () => {
    if (st !== 'radio') return
    setNote('179.sent', Date.now())
    record('scp-179', 1, 'sent')
    sfx('botao', { vol: 0.5 })
    hush({ f: 2100, q: 0.7, dur: 0.35, vol: 0.09 })
    for (let i = 0; i < 3; i++) note({ f: 880, to: 700, dur: 0.24, vol: 0.05 / (i + 1), at: 0.3 + i * 0.32 })
    void waiting()
  }
  let beat = 0
  /** The light goes there and comes back. The page does not hurry it. */
  const waiting = async () => {
    setSt('wait')
    log.hidden = true
    const s = sentAt()
    slip.innerHTML = `<p class="vg-w">${esc(T.words[L])}</p><div class="vg-way" aria-hidden="true"><i></i><b></b><span>${esc(T.us[L])}</span><span>${esc(T.she[L])}</span></div>
      <dl><div><dt>${esc(T.t0[L])}</dt><dd>${clock(s)}</dd></div><div><dt>${esc(T.t1[L])}</dt><dd>${clock(s + LIGHT)}</dd></div><div><dt>${esc(T.t2[L])}</dt><dd>${clock(s + LIGHT * 2)}</dd></div></dl>${again()}`
    slip.hidden = false
    const dot = slip.querySelector<HTMLElement>('.vg-way b')!
    const set = () => {
      const k = (Date.now() - s) / LIGHT
      dot.style.left = `${(k <= 1 ? k : 2 - k) * 100}%`
      dot.classList.toggle('is-back', k > 1)
      if (k >= 2) clearInterval(beat), void plate(true)
    }
    clearInterval(beat)
    set()
    if (st !== 'wait') return
    beat = window.setInterval(set, 1000)
    await say('sent')
  }
  const plate = async (here: boolean) => {
    if (st === 'plate') return
    setSt('plate')
    clearInterval(beat)
    const s = sentAt()
    const list = plates()
    const first = !list.length
    const a: Side = first ? 'l' : fixedSide()
    setNote('179.day', Date.now())
    setNote('179.plates', [...list, { t: s + LIGHT * 2, a, new: first }].slice(-40))
    if (first) {
      const r = fixed
      const l: Limb = { side: 1, th: 94, k: 0, f: 0 }
      V.limbs = [r, l]
      if (here && !reduced) {
        long({ f: 98, to: 147, dur: 3, vol: 0.05, attack: 0.6 })
        await tween(3000, (k) => (l.k = k), false)
        await wait(700)
        await tween(2600, (k) => (r.k = 1 - k), false)
      }
      // from now on this is the arm that stays
      fixed.side = 1
      fixed.k = 1
      other = { side: -1, th: 130, k: 0, f: 0 }
      V.limbs = [fixed, other]
      dirty = true
      wake()
    }
    shut(true)
  }
  /** The last sheet of the night. */
  const shut = (fresh = false) => {
    setSt('plate')
    const p = plates().at(-1)
    log.hidden = true
    slip.innerHTML = `${p ? `<p class="vg-w">${esc(fill(T.plate[L], { t: clock(p.t) }))}</p><p>${esc((p.new ? T.pSwap : T.pSame)[L])}</p>` : ''}<p class="vg-old">${esc(T.old[L])}</p>${again()}`
    slip.hidden = false
    if (fresh) sfx('papel', { vol: 0.4 })
    quietly(!p ? 'rest' : p.new ? 'swap' : 'same')
    if (fresh) focusEnd(slip)
  }
  /** Another day: one more movement, and she is already in the glass. */
  const another = async () => {
    const was = getNote('179.day', Date.now() - DAY)
    setNote('179.day', Date.now())
    setSt('her')
    kept.ri = 9
    // never a day before the arms were changed
    today = Math.max(Math.min(was, Date.now() - DAY), plates().at(-1)?.t ?? 0)
    const from = today
    const k = (no * 0.618) % 1
    const all = new Promise<void>((ok) => (foundAll = ok))
    await live(ctx.entered)
    quietly('call')
    await raise([mirror({ th: 8 + k * 58, side: 1, f: 1 + (no % 5), d: 3.1 + ((no * 0.37) % 1) * 2.4, kind: 'rock', days: 1, far: x(`${Math.round(11 + ((no * 0.37) % 1) * 40)} min`, `${Math.round(11 + ((no * 0.37) % 1) * 40)} min`) })], false, false)
    setSt('sky')
    await live(all)
    setSt('busy')
    back.hidden = true
    await say('found')
    await home()
    await tween(1600, (q) => setDate(from + (Date.now() - from) * q), false)
    void say('rest')
    await drop1(0)
    setNote('179.no', ++no)
    await wait(1800)
    void radio()
  }

  // ------------------------------------------------ somebody seems lost
  const nudge = (el: Element) => (el.classList.add('is-hint'), later(2600, () => el.classList.remove('is-hint')))
  const help = stuck(() => {
    if (st === 'glare') return nudge(eye)
    if (st === 'in') return nudge(act)
    if (st === 'radio') return slip.querySelector('button') && nudge(slip.querySelector('button')!)
    quietly('stuck')
    // and she turns the telescope back to where the line starts
    const m = V.marks.find((q) => !q.found)
    const l = m?.l ?? fixed
    const f = offLine(l, { x: V.cx, y: V.cy })
    if (f.off > 0.25 && !ptr) void pan(along(l, lim(f.d, 0.9, m ? m.d - 0.6 : EDGE - 1)), 1200)
  }, { after: 18, times: 99, when: () => st === 'glare' || st === 'in' || st === 'sky' || st === 'fixed' || (st === 'radio' && !slip.hidden) })

  // ------------------------------------------------ coming in
  const inside = () => {
    V.gx = V.gy = 0
    V.z = 1
    V.earth = 0
    mile = 3
    place()
  }
  measure()
  const ro = new ResizeObserver(() => (measure(), place(), wake()))
  ro.observe(stage)
  const vis = () => {
    if (document.hidden) return letGo()
    if (st === 'wait' && Date.now() - sentAt() >= LIGHT * 2) void plate(true)
    wake()
  }
  document.addEventListener('visibilitychange', vis)
  void document.fonts?.ready.then(() => !dead && ((dirty = true), wake()))
  void ctx.entered.then(() => !dead && later(50, () => (tune(), wake())))
  const onSound = () => later(60, () => (tune(), wake()))
  window.addEventListener('scpverse:mute', onSound)

  const k0 = kept
  if (performance.now() - k0.at < 400 && k0.st !== 'glare') {
    // only the language changed
    if (k0.st === 'in') (V.z = k0.z), (V.gx = V.gy = 0), place(), void close()
    else {
      inside()
      if (k0.st === 'fixed') void last1()
      else if (k0.st === 'radio' || k0.st === 'wait' || k0.st === 'plate') void radio()
      else if (k0.ri < RUNS.length) void movement(k0.ri)
      else void radio()
    }
  } else {
    kept = { at: -1e9, st: 'glare', ri: 0, z: 0, seen: false }
    const s = sentAt()
    if (!s) begin()
    else {
      inside()
      const got = plates().at(-1)
      if (!got || got.t < s) (setNote('179.day', Date.now())), void radio()
      else if (sameDay(getNote('179.day', 0), Date.now())) void radio()
      else void another()
    }
  }
  wake()
  ctx.onEnd(() => {
    kept.at = performance.now()
    dead = true
    run++
    jobs.clear()
    cancelAnimationFrame(raf)
    clearInterval(beat)
    tone?.stop()
    wet?.()
    tone = null
    help.stop()
    ro.disconnect()
    document.removeEventListener('visibilitychange', vis)
    window.removeEventListener('scpverse:mute', onSound)
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('keyup', offKey)
    window.removeEventListener('blur', letGo)
  })
}

const t = (k: Text, L: 'en' | 'pt-BR') => esc(k[L])
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '179',
    body: (L) => `<section class="vg" aria-labelledby="vg-h">
      <div class="vg-head"><p>SCP-179</p><h1 id="vg-h">${t(T.h, L)}</h1></div>
      <div class="vg-sun" aria-hidden="true"></div>
      <div class="vg-pad" aria-hidden="true"></div>
      <div class="vg-eye" role="application" tabindex="0"><canvas></canvas></div>
      <div class="vg-glare" aria-hidden="true"></div>
      <div class="vg-side"><p class="vg-say" aria-hidden="true"></p>
        <div class="vg-acts"><button type="button" class="vg-act"></button><button type="button" class="vg-back" hidden>${t(T.back, L)}</button></div>
        <div class="vg-log" hidden></div><div class="vg-slip" hidden></div></div>
      <p class="vg-sr sr-only" role="status"></p>
    </section>`,
    mount,
    // the room of a telescope at night: a motor that follows the sky, and air
    scene: (c, o, noise) => {
      const n = noise(), f = c.createBiquadFilter(), h = c.createGain(), q = c.createOscillator(), v = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 260
      h.gain.value = 0.03
      q.frequency.value = 49
      v.gain.value = 0.012
      n.connect(f).connect(h).connect(o)
      q.connect(v).connect(o)
      n.start()
      q.start()
      return { nodes: [n, q] }
    },
    file: {
      about: [
        x('A woman who seems to be between twenty and forty, covered in matt black, about 40,000 km from the south pole of the Sun. Her hair is over 34 km long, and the solar wind never stops pushing it. Gold marks run down the middle of her body: signs that medieval alchemy used for the Sun and the planets. She faces the Earth most of the time.', 'Uma mulher que parece ter entre vinte e quarenta anos, toda preta e sem brilho, a uns 40 mil km do polo sul do Sol. O cabelo passa de 34 km, e o vento solar não para de empurrá-lo. Marcas douradas descem pelo meio do corpo: sinais que a alquimia medieval usava para o Sol e os planetas. Quase sempre ela está voltada para a Terra.'),
        x('When something dangerous is on its way here, she raises an arm and points at it. If there is more than one, she grows more arms, the same as the first two. The arm comes down when the danger is over. In 1949 she pointed at an asteroid; the Foundation took two years to tow it off course, and only then did she lower it. In 2002 she pointed at one of the Foundation’s own weapons.', 'Quando algo perigoso vem para cá, ela ergue um braço e aponta. Se for mais de uma coisa, nascem mais braços, iguais aos dois primeiros. O braço baixa quando o perigo acaba. Em 1949 ela apontou para um asteroide; a Fundação levou dois anos para rebocá-lo para fora da rota, e só então ela baixou o braço. Em 2002 ela apontou para uma arma da própria Fundação.'),
        x('Since a date that was blacked out, one arm has pointed the same way without a break. She changes arms when she needs to. In October 2003 a probe got close, and she spoke, in French: she said her name is Sauelsuesor, that she is the lookout, and that the Sun is her brother. She refused to belong to the Foundation. No message has been answered since.', 'Desde uma data que foi apagada, um dos braços aponta sempre para o mesmo lado. Ela troca de braço quando precisa. Em outubro de 2003 uma sonda chegou perto, e ela falou, em francês: disse que se chama Sauelsuesor, que é a vigia e que o Sol é irmão dela. Recusou-se a pertencer à Fundação. Desde então, nenhuma mensagem teve resposta.'),
      ],
      contain: [
        x('Nobody can reach her. The Foundation hides that she exists, and discourages or sabotages missions that would study the space between Mercury and the Sun.', 'Ninguém consegue chegar até ela. A Fundação esconde que ela existe e desencoraja ou sabota missões que estudariam o espaço entre Mercúrio e o Sol.'),
        x('She was Safe until 2003 and is now Thaumiel: she is the most reliable warning the Foundation has. Somebody watches her arms at all times.', 'Era Safe até 2003 e agora é Thaumiel: é o aviso mais confiável que a Fundação tem. Há sempre alguém de olho nos braços dela.'),
      ],
    },
    ours: x('The astronomer, the three nights on the log, the good night and the plate with the other arm are SCPVerse creations. The delay is the one in the article, 16 minutes and 39.6 seconds. The Sun is drawn closer to her than it is, and nobody has written down how tall she is. Never look at the real Sun without a proper filter.', 'A astrônoma, as três noites do diário, o boa noite e a chapa com o outro braço são criação do SCPVerse. A demora é a da ficha, 16 minutos e 39,6 segundos. O Sol foi desenhado mais perto dela do que está, e a altura dela a ficha não diz. Nunca olhe para o Sol de verdade sem um filtro próprio.'),
  })
}
