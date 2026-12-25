// SCP-2399: a machine of war that fell into Jupiter, and the orders that keep coming for it. A watch at the barrier: the
// visitor holds a satellite in front of the message, and only whoever stands in the way gets to read it. What gets past
// leaves a hole in the paper and a light in the spot. The night ends when somebody else takes hold, and only then.
import './scp2399.css'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, graph, hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { ease, Jupiter, lim, mix, sheet, type Pt } from './scp2399-jupiter'
import { drone, gap, satellite, wave, type Drone, type Sat } from './scp2399-things'
import { FILE, HERE, ORDER, OURS, SAY, T, WHO, WHO2, type SayId } from './scp2399-lines'

type Step = 'p85' | 'quiet' | 'p96' | 'p15' | 'today' | 'end'
type Year = '1985' | '1996' | '2015'
const STEPS: Step[] = ['p85', 'quiet', 'p96', 'p15', 'today', 'end']
const LIGHT = '2399.light'
const LOG = '2399.log'
interface Night { d: number; r: number }
/** Seconds the spot takes to cross, when the line is covered all the way. */
const LONG: Record<string, number> = { p85: 21, p96: 31, p15: 29, today: 38 }
/** Seconds of open line that make a syllable, a word, half a sentence. */
const PAST = [0.7, 3.4, 9]

/** A change of language or of calm builds the page again: this is where the visitor was. */
let keep = { at: -1e9, step: 'p85' as Step, through: 0, begun: false, book: false }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.mb')
  const g = $<HTMLCanvasElement>('.mb-cv').getContext('2d')!
  const talkEl = $('.mb-say'), tapesEl = $('.mb-tapes'), sr = $('.mb-sr'), book = $('.mb-book'), earthEl = $('.mb-earth')
  const knobs = [...main.querySelectorAll<HTMLElement>('.mb-knob')]
  const fill = (t: Text, o: Record<string, string | number>) => t[L].replace(/\{(\w)\}/g, (_, k: string) => String(o[k] ?? ''))

  // ------------------------------------------------ the picture
  const jup = new Jupiter()
  let W = 1, H = 1, tall = false, dpr = 1, u = 1, reach = 50, rail = 1
  let sky = sheet(1, 1)
  /** Which way the order falls: always the same. */
  let dir: Pt = [0, 1]
  let earth: Pt = [0, 0]
  const measure = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    if (!w || (w === W && h === H)) return
    W = w
    H = h
    tall = W < 820 || W / H < 1
    dpr = Math.min(tall ? 2 : 1.5, devicePixelRatio || 1)
    const cv = g.canvas
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    u = tall ? lim(W / 480, 0.76, 1.1) : lim(W / 1250, 0.9, 1.35)
    reach = tall ? lim(W * 0.09, 33, 58) : lim(W * 0.038, 44, 70)
    jup.size(W, H, tall)
    rail = jup.R + (tall ? lim(W * 0.095, 34, 62) : H * 0.092)
    const th = (tall ? 9 : 25) * (Math.PI / 180)
    dir = [-Math.sin(th), Math.cos(th)]
    earth = [tall ? 26 : W * 0.05, H * (tall ? 0.2 : 0.24)]
    earthEl.style.transform = `translate(${earth[0] + 12}px, ${earth[1] - 12}px)`
    sky = sheet(W * dpr, H * dpr * 0.6)
    const s = sky.getContext('2d')!
    s.scale(dpr, dpr)
    const q = s.createLinearGradient(0, 0, 0, H * 0.5)
    q.addColorStop(0, '#1c0c19')
    q.addColorStop(1, '#4a1c2b')
    s.fillStyle = q
    s.fillRect(0, 0, W, H)
    for (let i = 0; i < 46; i++) {
      const v = Math.sin(i * 91.7) * 4375.85, z = Math.sin(i * 47.3) * 2375.3
      s.fillStyle = `rgb(255 226 196 / ${0.18 + (i % 5) * 0.1})`
      s.beginPath()
      s.arc((v - Math.floor(v)) * W, (z - Math.floor(z)) * H * 0.5, i % 7 ? 0.8 : 1.5, 0, 7)
      s.fill()
    }
    if (hole) gapAt()
    for (const o of sats) o.a = o.to = lim(o.a, ...bounds(o))
    seenAs = ''
  }
  /** A place on the orbit: its angle from the top is what moves. */
  const on = (a: number): Pt => [jup.cx + rail * Math.sin(a), jup.cy - rail * Math.cos(a)]
  const angle = (px: number) => Math.asin(lim((px - jup.cx) / rail, -0.99, 0.99))
  /** Where the order aimed at p goes through the orbit. */
  const crossing = (p: Pt): number => {
    const [ox, oy] = [p[0] - jup.cx, p[1] - jup.cy]
    const [bx, by] = [-dir[0], -dir[1]]
    const b = ox * bx + oy * by
    const s = -b + Math.sqrt(Math.max(0, b * b - (ox * ox + oy * oy - rail * rail)))
    return angle(p[0] + bx * s)
  }

  // ------------------------------------------------ time and words
  let run = 0
  let gone = false
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => {
      // the watch stands still while the visitor reads further down the page
      let left = ms
      const go = () => {
        if (gone || r !== run) return
        if (visible && !document.hidden) left -= 60
        if (left <= 0) ok()
        else later(60, go)
      }
      later(Math.min(60, ms), go)
    })
  }
  const when = async (f: () => boolean) => { while (!f()) await wait(60) }
  let talk = 0
  let speaking = false
  const say = async (id: SayId) => {
    const me = ++talk
    const t = SAY[id][L]
    speaking = true
    talkEl.hidden = false
    talkEl.innerHTML = `<b>${(id === 'mine' ? WHO2 : WHO)[L]}</b><span>${t}</span>`
    talkEl.classList.remove('is-new')
    void talkEl.offsetWidth
    talkEl.classList.add('is-new')
    const v = await voice(`2399.${id}`, { through: id === 'mine' ? 'dry' : 'phone' })
    if (me !== talk) return
    if (v.on) await Promise.race([v.done, wait(12000)])
    else hush({ f: 1500, q: 0.8, dur: 0.1, vol: 0.02 }), await wait(1300 + t.length * 52)
    if (me !== talk) return
    speaking = false
    later(1500, () => me === talk && (talkEl.hidden = true))
  }
  const tell = (t: string) => (sr.textContent = t)

  // ------------------------------------------------ the satellites
  let sats: Sat[] = []
  let mine: Sat | null = null
  const sat = (n: number, a: number, more: Partial<Sat> = {}): Sat => ({ n, a, to: a, lo: -9, hi: 9, alive: 0, power: 1, held: 0, other: 0, lead: 0, way: 1, ...more })
  const bounds = (s: Sat): Pt => { const e = tall ? 30 : 60; return [Math.max(s.lo, angle(e)), Math.min(s.hi, angle(W - e))] }
  let touched = false
  /** The title makes room for the sky. */
  let bare = false
  const clear = () => { bare = true; $('.mb-head').classList.add('is-gone') }
  let lock = false

  // ------------------------------------------------ the pass
  let step: Step = 'p85'
  /** cross: the spot goes by and the order is on. rest: it is behind the planet. idle: nothing comes. */
  let mode: 'cross' | 'rest' | 'idle' | 'hand' = 'idle'
  let q = 0
  let held = true
  let coverFor = 0
  let lon = 0
  let line = 0
  let night = 0
  let thick = 2
  let flash = 0
  let cov = 0
  let openFor = 0
  let coming = 0
  /** What got past tonight, in seconds, and the light it left. */
  let through = 0
  let level = 0
  let light = lim(getNote<number>(LIGHT, 0), 0, 3)
  let lit = light
  let alert = 0
  let hole = 0
  let holeAt = 0
  let xa = 0
  let outAt: number[] = []
  let out: { s: Sat; t: number; warn: number } | null = null
  let shots: { a: Pt; b: Pt; k: number }[] = []
  const X0 = () => W * (tall ? 0.8 : 0.79), X1 = () => W * (tall ? 0.2 : 0.18)
  const lonOf = (k: number) => jup.lonAt(mix(X0(), X1(), k))
  const strong = () => step !== 'p85'

  // ------------------------------------------------ the paper
  interface Tape { y: Year; el: HTMLElement; mark: number[]; n: number }
  const tapes = new Map<Year, Tape>()
  const letters = (y: Year) => ORDER[y].map((t) => t[L])
  const inkTape = (t: Tape, now = -1) => {
    let i = 0
    t.el.querySelector('p')!.innerHTML = letters(t.y).map((s) => `<span>${[...s].map((c) => { const m = t.mark[i], k = i++; return m === 1 ? (k === now ? `<u>${c}</u>` : c) : m === 2 ? '<i>·</i>' : '<i> </i>' }).join('')}</span>`).join(' ')
  }
  const newTape = (y: Year, full = false, label: string = y) => {
    const old = tapes.get(y)
    if (old) old.el.remove()
    const el = document.createElement('div')
    el.className = 'mb-tape'
    el.innerHTML = `<b>${label}</b><p></p>`
    const n = letters(y).join('').length
    const t: Tape = { y, el, n, mark: Array.from({ length: n }, () => (full ? 1 : 0)) }
    tapes.set(y, t)
    inkTape(t)
    tapesEl.append(el)
    return t
  }
  let paper: Tape | null = null
  /** The same order, every year since. */
  const since = (y: number) => { tapes.get('2015')!.el.querySelector('b')!.innerHTML = `2015<br><i>${L === 'en' ? 'to' : 'a'} ${y}</i>` }
  let printed = 0
  const print = () => {
    if (!paper) return
    const to = Math.floor(lim((q - 0.04) / 0.9) * paper.n)
    if (to <= printed) return
    const all = letters(paper.y).join('')
    for (; printed < to; printed++) {
      const good = cov > 0.5
      if (step !== 'today') paper.mark[printed] = good || all[printed] === ' ' ? 1 : 2
      else if (!good) paper.mark[printed] = 2
      else paper.mark[printed] = 1
    }
    hush({ f: 2300, q: 2, dur: 0.028, vol: 0.022, pan: -0.5 })
    inkTape(paper, step === 'today' ? printed - 1 : -1)
    paper.el.classList.toggle('is-on', true)
  }
  /** The order never stops repeating, so the holes get their letters on the next time round. */
  const whole = async (t: Tape) => {
    for (let i = 0; i < t.n; i++) if (t.mark[i] !== 1) { t.mark[i] = 1; inkTape(t); if (!calm) await wait(70) }
    inkTape(t)
    t.el.classList.remove('is-on')
    tell(fill(T.tape, { y: t.y, t: letters(t.y).join(' ') }))
  }

  // ------------------------------------------------ the drones
  let drones: Drone[] = []
  const fly = (i: number, k = 0): Drone => {
    const v = (n: number) => { const z = Math.sin((i + 1) * n + drones.length * 3.1 + Math.floor(clock)) * 4375.85; return z - Math.floor(z) }
    const side = v(12.9) < 0.5 ? -0.06 : 1.06
    return { from: [side * W, H * mix(tall ? 0.24 : 0.14, 0.44, v(7.7))], bend: (v(5.1) - 0.5) * H * 0.34, k, v: mix(0.034, 0.052, v(3.3)), load: v(9.9) < 0.6 ? 1 : 0, seed: i * 2.7, face: 0, stop: 0 }
  }
  let clock = 0
  let special: Drone | null = null

  // ------------------------------------------------ what the hands do
  let grab: { id: number; off: number } | null = null
  const keys = { l: false, r: false }
  let kv = 0
  const local = (e: PointerEvent) => e.clientX - stage.getBoundingClientRect().left
  const usable = () => sats.filter((s) => (s.n === 45 ? !hole : s.alive > 0.5))
  const nearest = (px: number) => usable().sort((a, b) => Math.abs(on(a.a)[0] - px) - Math.abs(on(b.a)[0] - px))[0] ?? null
  /** Whoever can still get in front of the line: not failing, and with that much orbit left. */
  const able = (): Sat | null => {
    const a = angle(xa)
    return usable().filter((s) => s.power > 0.5 && out?.s !== s && a > bounds(s)[0] - (reach * 0.6) / rail && a < bounds(s)[1] + (reach * 0.6) / rail)
      .sort((x, y) => Math.abs(on(x.a)[0] - xa) - Math.abs(on(y.a)[0] - xa))[0] ?? null
  }
  const choose = (s: Sat | null) => {
    if (s && s !== mine) mine = s, note({ f: s.n === 51 ? 330 : 262, type: 'triangle', dur: 0.06, vol: 0.02 })
  }
  const started = () => {
    if (touched) return
    touched = true
    help.ok()
  }
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || grab || lock || (e.target as Element).closest('.mb-book, button, a')) return
    const px = local(e)
    const s = nearest(px)
    if (!s) return
    choose(s)
    stage.setPointerCapture(e.pointerId)
    s.to = s.a
    grab = { id: e.pointerId, off: on(s.a)[0] - px }
    stage.classList.add('is-held')
    sfx('botao', { vol: 0.12, rate: 1.3 })
    started()
  })
  stage.addEventListener('pointermove', (e) => {
    if (grab?.id !== e.pointerId || !mine) return
    mine.a = mine.to = lim(angle(local(e) + grab.off), ...bounds(mine))
  })
  const drop = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return
    grab = null
    stage.classList.remove('is-held')
  }
  stage.addEventListener('pointerup', drop)
  stage.addEventListener('pointercancel', drop)
  const onKey = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (e.ctrlKey || e.metaKey || e.altKey || !visible || el.closest?.('input, textarea, select, dialog, .sp-top, .sp-file, .sp-next, .mn-p, .mb-book')) return
    const dn = e.type === 'keydown'
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      const r = e.key === 'ArrowRight'
      keys[r ? 'r' : 'l'] = dn
      if (!dn || lock) return
      choose(mine && usable().includes(mine) ? mine : usable()[0] ?? null)
      // one tap of the key is one small shove
      if (!e.repeat) kv += r ? 70 : -70
      started()
    } else if (dn && (e.key === '1' || e.key === '2')) {
      const s = [...usable()].sort((a, b) => a.n - b.n)[Number(e.key) - 1]
      if (s) {
        // a hand jumps from one to the other, the keys have to travel: the line waits for that
        if (s !== mine && dn && !e.repeat && coming <= 0) coming = 2.8
        choose(s)
        started()
      }
    }
  }
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKey)
  const letKeys = () => (keys.l = keys.r = false)
  addEventListener('blur', letKeys)
  knobs.forEach((k) => k.addEventListener('focus', () => { const s = sats.find((o) => String(o.n) === k.dataset.n); if (s && usable().includes(s)) choose(s) }))

  // ------------------------------------------------ the sound of the line
  const hum = loop('maquina', 0.05, { rate: 0.7 })
  let hiss: GainNode | null = null
  let hissTone: BiquadFilterNode | null = null
  let stopHiss: (() => void) | null = null
  const sound = () => {
    const c = graph()?.ctx
    if (c && !stopHiss) stopHiss = bed((ac, o, noise) => {
      const n = noise()
      hissTone = ac.createBiquadFilter()
      hissTone.type = 'bandpass'
      hissTone.Q.value = 0.5
      hissTone.frequency.value = 800
      hiss = ac.createGain()
      hiss.gain.value = 0
      n.connect(hissTone).connect(hiss).connect(o)
      n.start()
      return { nodes: [n] }
    })
    if (c && hiss && hissTone) {
      const loud = line * cov * 0.13 + (step === 'quiet' ? 0.018 : 0.006)
      hiss.gain.setTargetAtTime(loud * (0.75 + Math.random() * 0.5), c.currentTime, 0.12)
      hissTone.frequency.setTargetAtTime(cov > 0.5 && out ? 2100 : 800, c.currentTime, 0.4)
    }
  }
  /** Low and round, and it sounds like somebody meant it kindly. */
  const TUNE = [196, 294, 392, 349, 294, 440, 392, 262]
  let beat = 0
  let beatAt = 0
  const pulse = (dt: number) => {
    if (mode !== 'cross' || line < 0.5) return
    beatAt -= dt
    if (beatAt > 0) return
    beatAt = 0.34
    const pan = lim((xa - W / 2) / (W / 2), -0.8, 0.8)
    const f = TUNE[beat++ % TUNE.length]
    const c = 1 - cov
    if (c > 0.12) note({ f, dur: 0.5, vol: 0.05 * c, attack: 0.03, pan }), note({ f: f * 2, dur: 0.34, vol: 0.014 * c, attack: 0.03, pan })
    if (cov > 0.3) hush({ f: 420 + Math.random() * 900, q: 1.6, dur: 0.12, vol: 0.05 * cov, pan })
  }

  // ------------------------------------------------ one moment
  let visible = true
  let seenAs = ''
  let was = 0
  let pretty = 0
  let side = ''
  const think = (dt: number) => {
    clock += dt
    // the hand on the orbit
    const px = keys.r === keys.l || lock ? 0 : keys.r ? 1 : -1
    // quick while the line is far, gentle beside it
    const far = !!mine && Math.abs(on(mine.a)[0] - xa) > reach * 1.6
    kv += (px * (tall ? 150 : 300) * (far ? 1.6 : 1) - kv) * Math.min(1, dt * 9)
    if (mine && !grab && Math.abs(kv) > 2) mine.a = mine.to = lim(angle(on(mine.a)[0] + kv * dt), ...bounds(mine))
    const call = mode !== 'cross' || lock ? null : !touched ? mine : openFor > 0.7 && !held ? able() : null
    for (const s of sats) {
      if (s !== mine || !grab) s.a += (s.to - s.a) * Math.min(1, dt * 4)
      const here = s === mine && !lock && usable().includes(s)
      s.held += ((here && (grab || kv) ? 1 : here ? 0.42 : 0) - s.held) * Math.min(1, dt * 9)
      s.lead += ((s === call ? 1 : 0) - s.lead) * Math.min(1, dt * 5)
      s.way = xa < on(s.a)[0] ? -1 : 1
      s.power += ((out?.s === s ? (out.t < out.warn ? 0.68 : 0) : 1) - s.power) * Math.min(1, dt * (out?.s === s && out.t < out.warn ? 1.6 : 5))
    }
    // where the order is going, and what stands in front of it
    const sp = jup.spot(lon)
    const p: Pt = [sp.x, sp.y]
    const a = crossing(p)
    const X = on(a)
    xa = X[0]
    const on1 = mode === 'cross' || mode === 'hand'
    line += ((on1 ? 1 : 0) - line) * Math.min(1, dt * (calm ? 20 : 2.4))
    let c = 0
    if (on1) for (const s of sats) {
      const o = on(s.a)
      const d = Math.abs((o[0] - X[0]) * dir[1] - (o[1] - X[1]) * dir[0])
      c = Math.max(c, lim((reach * 1.02 - d) / (reach * 0.34)) * s.power * (s.alive > 0.5 ? 1 : 0))
    }
    cov = calm ? (c > 0.5 ? 1 : 0) : cov + (c - cov) * Math.min(1, dt * 14)
    night += ((mode === 'rest' ? 1 : 0) - night) * Math.min(1, dt * (calm ? 20 : 1.8))
    if (mode === 'cross') {
      const good = cov > 0.5
      coverFor = good ? coverFor + dt : 0
      if (coming > 0) coming = mine && Math.abs(on(mine.a)[0] - xa) < reach * 0.8 ? 0 : good ? coming : coming - dt
      if (held && coverFor > 0.35) held = false, clear(), cap(T.hiss)
      if (!held && (good || coming <= 0)) {
        if (calm) {
          // step by step: the planet waits for the hand
          if (coverFor > 1.1) q = Math.min(1, q + 0.125), coverFor = 0
        } else q = Math.min(1, q + (dt / LONG[step]) * (good ? 1 : 0.24))
        if (outAt.length && q > outAt[0] && good) fail()
        openFor = good ? 0 : openFor + dt * (calm ? 0.12 : 1)
        // the start of a syllable says nothing yet
        if (openFor > 0.8 && strong()) {
          through += dt * (calm ? 0.12 : 1)
          const l = PAST.filter((v) => through > v).length
          if (l > level) {
            level = l
            if (l > light) light = l, setNote(LIGHT, l), l === 1 && later(900, () => void when(() => !speaking).then(() => { if (mode === 'cross') void say('light') }))
          }
        }
        if (openFor > 0.5 && !pretty) pretty = 1, cap(T.clean), !speaking && strong() && void say('pretty')
        print()
      }
      lon = lonOf(q)
    }
    if (out) {
      out.t += dt
      if (out.t > (calm ? 1e9 : out.warn + 8.5) || (calm && mode !== 'cross')) sfx('botao', { vol: 0.2, rate: 0.8 }), (out = null)
    }
    const stop = strong() && mode === 'cross' && !held && openFor > 1
    if (stop && alert < 0.1) tell(T.turned[L])
    alert += ((stop ? 1 : 0) - alert) * Math.min(1, dt * (stop ? 2.4 : 1.1))
    lit += (light + (strong() && !held ? lim(openFor - 0.3) * 0.5 : 0) - lit) * Math.min(1, dt * 1.6)
    flash = Math.max(0, flash - dt * 0.55)
    // the drones keep to their work
    const many = step === 'p85' ? 3 : step === 'quiet' ? 2 : 4
    while (drones.length < many) drones.push(fly(drones.length + Math.floor(clock), drones.length * 0.27))
    drones.forEach((d, i) => {
      d.stop = alert
      if (!calm) d.k += d.v * dt * (1 - alert)
      if (d.k > 1) drones[i] = fly(i + Math.floor(clock * 7))
    })
    if (special && special.k < 1) special.k += special.v * dt * (calm ? 3 : 1)
    for (const s of shots) s.k += dt * 0.9
    shots = shots.filter((s) => s.k < 1)
    pulse(dt)
    sound()
    // for whoever cannot see it
    if (clock - was > 0.25) {
      was = clock
      const best = mine ?? sats[0]
      const now = mode !== 'cross' ? '' : cov > 0.5 ? 'on' : best && xa > on(best.a)[0] ? 'toR' : 'toL'
      if (now !== side && now) tell(T[now as 'on'][L])
      side = now
      knobs.forEach((k, i) => {
        const s = sats[i]
        const use = !!s && usable().includes(s) && !lock
        k.hidden = !use
        if (!use) return
        const o = on(s.a), b = bounds(s)
        k.dataset.n = String(s.n)
        k.style.transform = `translate(${(o[0] - 32).toFixed(0)}px, ${(o[1] - 32).toFixed(0)}px)`
        k.setAttribute('aria-label', fill(T.sat, { n: s.n }))
        k.setAttribute('aria-valuenow', String(Math.round(lim((s.a - b[0]) / (b[1] - b[0])) * 100)))
        const d = xa - o[0]
        k.setAttribute('aria-valuetext', (s.power < 0.4 ? T.off : mode !== 'cross' ? T.no : Math.abs(d) < reach * 0.8 ? T.on : d > 0 ? T.toR : T.toL)[L])
      })
      stage.dataset.cov = cov > 0.5 ? '1' : '0'
      stage.dataset.mode = mode
      stage.dataset.q = q.toFixed(2)
      stage.dataset.x = xa.toFixed(0)
      stage.dataset.sats = sats.filter((s) => usable().includes(s)).map((s) => `${s.n}:${on(s.a)[0].toFixed(0)}:${on(s.a)[1].toFixed(0)}:${s.power > 0.5 ? 1 : 0}`).join(' ')
    }
  }
  const fail = () => {
    outAt.shift()
    const X = on(crossing([jup.spot(lon).x, jup.spot(lon).y]))
    const s = [...sats].sort((a, b) => Math.abs(on(a.a)[0] - X[0]) - Math.abs(on(b.a)[0] - X[0]))[0]
    out = { s, t: 0, warn: thinSaid ? 2.8 : 4.6 }
    cap(T.thinC)
    tell(T.thinC[L])
    sfx('monitor', { vol: 0.12, rate: 0.6 })
    if (!thinSaid) thinSaid = true, void say('thin')
  }
  let thinSaid = false

  const paint = () => {
    const t = calm ? 3 : clock
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.fillStyle = '#4a1c2b'
    g.fillRect(0, 0, W, H)
    g.drawImage(sky, 0, 0, W, H * 0.6)
    // home
    if (bare) {
      g.fillStyle = '#8fd0ff'
      g.beginPath()
      g.arc(earth[0], earth[1], 3.4, 0, 7)
      g.fill()
      g.fillStyle = 'rgb(143 208 255 / 0.2)'
      g.beginPath()
      g.arc(earth[0], earth[1], 8, 0, 7)
      g.fill()
    }
    jup.draw(g, lon, t)
    const sp = jup.spot(lon)
    const P: Pt = [sp.x, sp.y]
    if (sp.seen) {
      // what is in there: a shape, and once in a while the light of a shot
      g.save()
      g.translate(P[0], P[1])
      g.rotate(sp.turn)
      g.scale(sp.k * (sp.rx / 125), sp.ry / 64)
      g.fillStyle = 'rgb(48 8 12 / 0.5)'
      g.beginPath()
      g.moveTo(-46, 2)
      g.lineTo(-20, -11)
      g.lineTo(-13, -21)
      g.lineTo(8, -20)
      g.lineTo(15, -11)
      g.lineTo(50, -3)
      g.lineTo(42, 7)
      g.lineTo(4, 14)
      g.lineTo(-24, 12)
      g.closePath()
      g.fill()
      for (let i = 0; i < 3; i++) {
        const b = calm ? 0.35 : Math.max(0, Math.sin(t * 0.9 + i * 2.1)) ** 6
        const c: Pt = [[-74, 18], [66, -22], [22, 34]][i] as Pt
        const r = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 26)
        r.addColorStop(0, `rgb(255 214 150 / ${b * 0.7})`)
        r.addColorStop(1, 'rgb(255 180 110 / 0)')
        g.fillStyle = r
        g.fillRect(c[0] - 26, c[1] - 26, 52, 52)
      }
      g.restore()
    }
    const crowd = special ? [...drones, special] : drones
    if (sp.seen) for (const d of crowd) {
      const k = ease(d.k)
      const f = (v: number): Pt => { const m: Pt = [(d.from[0] + P[0]) / 2, (d.from[1] + P[1]) / 2 + d.bend]; return [(1 - v) ** 2 * d.from[0] + 2 * v * (1 - v) * m[0] + v * v * P[0], (1 - v) ** 2 * d.from[1] + 2 * v * (1 - v) * m[1] + v * v * P[1]] }
      const o = f(k), n = f(k + 0.01)
      const go = Math.atan2(n[1] - o[1], n[0] - o[0])
      const home = Math.atan2(earth[1] - o[1], earth[0] - o[0])
      const turn = Math.atan2(Math.sin(home - go), Math.cos(home - go))
      drone(g, o, go + turn * ease(d.stop), u * mix(d.load === 2 ? 1.75 : 1.05, 0.5, k), d, t, lim((1 - d.k) * 9) * lim(sp.k * 3 - 0.6))
    }
    jup.cover(g)
    // the light somebody left on in there
    const l = lim(lit / 3 + flash)
    if (sp.seen && l > 0.01) {
      const z = (26 + l * 84) * (sp.rx / 125)
      g.save()
      g.translate(P[0], P[1])
      g.scale(sp.k, 0.72)
      const r = g.createRadialGradient(0, 0, 0, 0, 0, z)
      const a = lim(l * 6)
      r.addColorStop(0, `rgb(255 255 248 / ${a})`)
      r.addColorStop(0.13, `rgb(255 246 205 / ${a})`)
      r.addColorStop(0.3, `rgb(255 205 120 / ${a * 0.62})`)
      r.addColorStop(1, 'rgb(255 160 80 / 0)')
      g.fillStyle = r
      g.beginPath()
      g.arc(0, 0, z, 0, 7)
      g.fill()
      g.restore()
    }
    // the orbit
    g.strokeStyle = 'rgb(255 217 168 / 0.32)'
    g.lineWidth = 1.4
    g.setLineDash([2, 9])
    g.beginPath()
    g.arc(jup.cx, jup.cy, rail, -Math.PI / 2 - 1.2, -Math.PI / 2 + 1.2)
    g.stroke()
    g.setLineDash([])
    if (hole > 0.01) gap(g, on(holeAt), holeAt, u, hole)
    if (line > 0.02 && sp.seen) {
      const X = on(crossing(P))
      const s = (X[1] + 60) / dir[1]
      wave(g, [X[0] - dir[0] * s, X[1] - dir[1] * s], X, P, out && out.t < out.warn + 0.2 && cov > 0.5 ? cov * 0.62 : cov, t, tall ? Math.max(0.72, u * 0.86) : u, thick * (tall ? 0.85 : 1), line)
    }
    for (const s of shots) {
      const k = Math.min(0.8, ease(s.k) * 0.8)
      g.fillStyle = `rgb(255 230 170 / ${lim((1 - s.k) * 4)})`
      g.beginPath()
      g.arc(mix(s.a[0], s.b[0], k), mix(s.a[1], s.b[1], k), 3 * u, 0, 7)
      g.fill()
    }
    if (night > 0.01) (g.fillStyle = `rgb(22 8 18 / ${night * 0.62})`), g.fillRect(0, 0, W, H)
    for (const s of sats) satellite(g, on(s.a), s.a, s, u, reach, line * cov, t, calm)
  }

  let raf = 0
  let last = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!visible || document.hidden || done) return void (last = now)
    // thirty pictures a second, and all of them while the hand is moving something
    if (now - last < (grab || Math.abs(kv) > 4 ? 12 : 30)) return
    const dt = Math.min(0.06, (now - last) / 1000)
    last = now
    think(dt)
    if (calm) {
      const as = [lon, q, cov, hole, night, lit, flash, alert, line, W, H, ...sats.flatMap((s) => [s.a, s.alive, s.power, s.held, s.other, s.lead]), ...crowdOf()].map((v) => v.toFixed(2)).join()
      if (as === seenAs) return
      seenAs = as
    }
    paint()
  }
  const crowdOf = () => [special?.k ?? 0, ...shots.map((s) => s.k), ...drones.map((d) => d.k)]
  let done = false

  // ------------------------------------------------ the night, year by year
  const appear = async (s: Sat[], ms = 900) => {
    for (let k = 0; k <= 1.001; k += calm ? 1 : 60 / ms) { s.forEach((o) => (o.alive = Math.min(1, k))); await wait(60) }
    s.forEach((o) => (o.alive = 1))
  }
  const pass = async (y: Year, o: { say?: SayId; after?: SayId } = {}) => {
    q = 0
    held = true
    coverFor = openFor = coming = 0
    pretty = 0
    printed = 0
    lon = lonOf(0)
    mode = 'cross'
    paper = tapes.get(y) ?? newTape(y)
    if (o.say) void say(o.say)
    if (o.after) {
      await when(() => !held)
      await wait(900)
      await when(() => !speaking)
      void say(o.after)
    }
    await when(() => q >= 1)
  }
  /** The planet carries the spot round the back. `to`: where across the screen it comes out. */
  const round = async (to: number, meanwhile: () => Promise<unknown>) => {
    mode = 'rest'
    tell(T.dark[L])
    out = null
    openFor = 0
    const a = lon, b = jup.lonAt(to) - 360
    const talkDone = meanwhile()
    if (calm) await wait(600), (lon = b + 360)
    else {
      const t0 = clock
      await when(() => { const k = lim((clock - t0) / 6.5); lon = mix(a, b, k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); return k >= 1 })
      lon = b + 360
    }
    await talkDone
  }
  const gapAt = () => {
    holeAt = crossing([jup.spot(lonOf(0.5)).x, jup.spot(lonOf(0.5)).y])
    const o = (reach * 0.75) / rail
    // the one from the right reaches just past the gap, and so does the one from the left
    if (sats.length === 2) (sats[0].lo = free ? -9 : holeAt - o), (sats[1].hi = free ? 9 : holeAt + o)
  }
  /** On the last night the two of them may go anywhere. */
  let free = false
  const pair = () => {
    if (sats.length !== 2) sats = [sat(44, angle(W * (tall ? 0.72 : 0.66))), sat(51, angle(W * (tall ? 0.14 : 0.2)))], (mine = sats[0]), (grab = null)
    hole = 1
    gapAt()
    for (const s of sats) s.to = lim(s.to, ...bounds(s))
  }
  const play: Record<Step, () => Promise<unknown>> = {
    async p85() {
      hole = 0
      free = false
      sats = [sat(45, angle(W * (tall ? 0.61 : 0.44)))]
      sats[0].alive = 1
      mine = sats[0]
      line = 0
      thick = 2.2
      tapes.clear()
      tapesEl.innerHTML = ''
      root.classList.remove('is-far')
      await pass('1985', { say: 'front', after: 'ugly' })
      await round(W * 0.6, async () => { await whole(paper!); await say('old') })
    },
    async quiet() {
      if (!tapes.has('1985')) newTape('1985', true)
      if (!sats.length) sats = [sat(45, 0, { alive: 1 })], (mine = sats[0]), (lon = jup.lonAt(W * 0.6))
      touched = true
      mode = 'idle'
      const t = newTape('1996', false, '1985')
      const y = t.el.querySelector('b')!
      const years = async (a: number, b: number) => { for (let i = a; i <= b; i++) { y.textContent = String(i); t.el.style.setProperty('--run', String(i - 1985)); hush({ f: 900, q: 1.4, dur: 0.07, vol: 0.02, pan: -0.5 }); await wait(420) } }
      const talking = say('quiet')
      await years(1985, 1990)
      await talking
      // the file keeps the date of this one covered
      y.innerHTML = '19<s></s>'
      const s = sats[0]
      lock = true
      grab = null
      holeAt = crossing([jup.spot(lonOf(0.5)).x, jup.spot(lonOf(0.5)).y])
      s.to = holeAt
      const h = on(holeAt)
      special = { from: [h[0] + W * (tall ? 0.36 : 0.25), h[1] + H * 0.05], bend: -H * 0.05, k: 0.1, v: 0.05, load: 2, seed: 1, face: 0, stop: 0 }
      await wait(700)
      await say('fire')
      const sp = jup.spot(lon)
      const k = ease(special.k)
      const there: Pt = [mix(special.from[0], sp.x, k), mix(special.from[1], sp.y, k)]
      for (let i = 0; i < 4; i++) shots.push({ a: on(s.a), b: there, k: 0 }), hush({ f: 260, q: 1, dur: 0.18, vol: 0.05 }), await wait(calm ? 60 : 260)
      await wait(700)
      flash = 1
      note({ f: 70, to: 52, dur: 1.6, vol: 0.08, attack: 0.3 })
      for (let i = 1; i <= 14; i++) (s.alive = 1 - i / 14), (hole = i / 14), await wait(90)
      sats = []
      mine = null
      tell(T.lost[L])
      await wait(400)
      await say('gone')
      special = null
      lock = false
      await years(1991, 1995)
      y.textContent = '1996'
      sfx('papel', { vol: 0.25 })
    },
    async p96() {
      if (!tapes.has('1985')) newTape('1985', true)
      pair()
      touched = true
      free = false
      gapAt()
      thick = 3
      lon = lonOf(0)
      if (!sats[0].alive) await appear(sats)
      await pass('1996', { say: 'back' })
      await round(X0(), async () => { await whole(paper!); root.classList.add('is-far'); await say('third') })
    },
    async p15() {
      if (!tapes.has('1996')) newTape('1985', true), newTape('1996', true)
      free = false
      pair()
      sats.forEach((s) => (s.alive = 1))
      touched = true
      thick = 3
      root.classList.add('is-far')
      await pass('2015', { say: 'word' })
      await round(X0(), async () => {
        await whole(paper!)
        tapesEl.classList.add('is-side')
        await say('stay')
        await wait(1200)
        tapesEl.classList.remove('is-side')
      })
    },
    async today() {
      if (!tapes.has('2015')) (['1985', '1996', '2015'] as Year[]).forEach((y) => newTape(y, true))
      const y = new Date().getFullYear()
      since(y)
      free = true
      pair()
      sats.forEach((s) => (s.alive = 1))
      thick = 3
      root.classList.add('is-far')
      thinSaid = false
      outAt = [0.24 + Math.random() * 0.08, 0.64 + Math.random() * 0.06]
      await pass('2015', { say: again ? 'again' : 'today' })
      again = false
    },
    async end() {
      if (!sats.length) await play.today()
      // the hand of whoever comes next
      out = null
      mode = 'hand'
      const s = [...sats].sort((a, b) => Math.abs(on(a.a)[0] - xa) - Math.abs(on(b.a)[0] - xa))[0]
      if (!grab) s.to = angle(xa)
      else if (mine !== s) grab = null
      const up = (async () => { for (let i = 1; i <= 12; i++) (s.other = i / 12), await wait(60) })()
      void whole(tapes.get('2015')!)
      await up
      sfx('cadeira', { vol: 0.25 })
      await say('mine')
      await when(() => !grab)
      lock = true
      s.to = angle(xa)
      await wait(calm ? 300 : 1300)
      close()
    },
  }
  let again = false
  const go = async (from: Step) => {
    const r = ++run
    for (let i = STEPS.indexOf(from); i < STEPS.length; i++) {
      step = STEPS[i]
      root.dataset.st = step
      await play[step]()
      if (r !== run) return
    }
  }
  const day = (d: number) => new Date(d).toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR', { day: '2-digit', month: '2-digit' })
  const close = (back = false) => {
    const all = getNote<Night[]>(LOG, []).slice(-5)
    const log = back ? all.slice(0, -1) : all.slice(-4)
    const tonight: Night = back ? all[all.length - 1] : { d: Date.now(), r: level }
    if (!back) setNote(LOG, [...log, tonight])
    done = true
    paint()
    const before = [3, 2, 1].map((n) => ({ d: tonight.d - n * 864e5, r: 0, they: true })).filter((n) => !log.some((l) => day(l.d) === day(n.d)))
    const rows = [...before, ...log.map((l) => ({ ...l, they: false }))].sort((a, b) => a.d - b.d).slice(-4)
    const row = (n: Night & { they?: boolean }, cls = '') => `<li class="${cls}"><span>${day(n.d)}</span><b>${T.res[n.r][L]}</b><i>${n.they ? T.they[L] : T.you[L]}</i></li>`
    book.innerHTML = `<h2>${T.book[L]}<span>${T.six[L]}</span></h2><ol>${rows.map((n) => row(n)).join('')}${row(tonight, 'is-now')}</ol>${light ? `<p>${T.lit[L]}</p>` : ''}<div><button type="button" class="mb-next">${T.next[L]}</button><button type="button" class="mb-first">${T.first[L]}</button></div>`
    book.hidden = false
    talkEl.hidden = true
    sfx('papel-grande', { vol: 0.3 })
    later(calm ? 0 : 900, () => sfx('caneta', { vol: 0.3 }))
    focusEnd(book.querySelector('h2')!)
    const restart = (at: Step) => {
      book.hidden = true
      done = lock = false
      last = performance.now()
      through = level = 0
      if (at === 'p85') sats = []
      for (const s of sats) s.other = 0
      out = null
      outAt = []
      drones = []
      grab = null
      again = at === 'today'
      lon = lonOf(0)
      sfx('papel', { vol: 0.25 })
      void go(at)
      later(80, () => knobs[0].focus({ preventScroll: true }))
    }
    book.querySelector('.mb-next')!.addEventListener('click', () => restart('today'))
    book.querySelector('.mb-first')!.addEventListener('click', () => restart('p85'))
  }

  // ------------------------------------------------ whoever got stuck
  const help = stuck(() => {
    const s = able()
    if (!s || speaking) return
    choose(s)
    const X = xa - on(s.a)[0]
    s.to = lim(angle(on(s.a)[0] + X * 0.4), ...bounds(s))
    void say(X > 0 ? 'right' : 'left')
  }, { after: 14, times: 6, when: () => visible && mode === 'cross' && cov < 0.5 && !lock && !done })

  const io = new IntersectionObserver((e) => (visible = e[0].intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] })
  io.observe(stage)
  const ro = new ResizeObserver(measure)
  ro.observe(stage)
  measure()
  drones = [0, 1, 2].map((i) => fly(i, 0.1 + i * 0.27))
  lon = lonOf(0)
  // back from the settings: the same year. Back another day: straight to the watch
  const ago = performance.now() - keep.at
  // gone for a look at something else, and back: still the same year
  const same = keep.begun && (ago < 600 || (ago < 18e5 && !keep.book))
  const worked = getNote<Night[]>(LOG, []).length > 0
  // ?year=1996 opens at that year, for tests
  const asked = ({ 1986: 'quiet', 1996: 'p96', 2015: 'p15', now: 'today' } as Record<string, Step>)[new URLSearchParams(location.search).get('year') ?? '']
  const first: Step = same ? keep.step : asked ?? (worked ? 'today' : 'p85')
  if (same) through = keep.through, (level = PAST.filter((v) => through > v).length)
  again = first === 'today' && !same && worked
  if (first !== 'p85' && first !== 'today' || same) clear()
  sats = first === 'p85' ? [sat(45, angle(W * (tall ? 0.61 : 0.44)), { alive: 1 })] : []
  mode = 'cross'
  held = true
  step = first
  root.dataset.st = first
  raf = requestAnimationFrame(frame)
  if (same && keep.book && worked) {
    // the log was open: it still is
    ;(['1985', '1996', '2015'] as Year[]).forEach((y) => newTape(y, true))
    since(new Date().getFullYear())
    root.classList.add('is-far')
    touched = true
    q = 0.9
    free = true
    pair()
    sats.forEach((s) => (s.alive = 1))
    lon = lonOf(q)
    step = 'end'
    close(true)
  } else void ctx.entered.then(() => !gone && void go(first))
  ctx.onEnd(() => {
    keep = { at: performance.now(), step: step === 'end' ? 'today' : step, through, begun: touched || done, book: done }
    gone = true
    run++
    talk++
    cancelAnimationFrame(raf)
    io.disconnect()
    ro.disconnect()
    help.stop()
    hum.stop()
    stopHiss?.()
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', onKey)
    removeEventListener('blur', letKeys)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '2399',
    body: (L) => `<section class="mb" aria-labelledby="mb-h">
      <canvas class="mb-cv" role="img" aria-label="${T.stage[L]}"></canvas>
      <div class="mb-head"><p>SCP-2399</p><h1 id="mb-h">${T.h[L]}</h1></div>
      <span class="mb-earth" aria-hidden="true">${T.earth[L]}</span>
      <div class="mb-knob" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="${T.sat[L].replace('{n}', '45')}"></div>
      <div class="mb-knob" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="${T.sat[L].replace('{n}', '51')}" hidden></div>
      <div class="mb-low"><p class="mb-say" role="status" hidden></p><div class="mb-tapes" aria-hidden="true"></div></div>
      <p class="mb-sr sr-only" role="status"></p>
      <div class="mb-book" hidden></div>
    </section>`,
    mount,
    file: FILE,
    ours: OURS,
  })
}
