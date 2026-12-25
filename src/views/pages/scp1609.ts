// SCP-1609: a chair that was broken into splinters, and is still frightened. It works as mulch in a flower bed. There is
// one way of doing anything beside it: hold the thing up, say what it is, keep still until the splinters lie down, and
// only then use it. Whoever does that all afternoon finds out, at the end, what the splinters were for.
import './scp1609.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note, type SceneBuilder } from '../../audio/sound'
import { loop, sfx, voice, type Line, type SfxOpt } from '../../audio/samples'
import { Time } from '../scene-time'
import { ease, mix } from '../tapes/kit'
import { makeGarden, type Garden } from './scp1609-scene'
import { gateBox, type Pose } from './scp1609-anselmo'
import { BRUSH, CAN, CLOTH, COAT, KEYS, PALM, PHONE, SEED, TROWEL } from './scp1609-props'
import { FILE, HERE, ME, OURS, SAY, T, type MeKey, type SayKey } from './scp1609-lines'

type State = 'gate' | 'praise' | 'water' | 'plant' | 'gone' | 'seed' | 'motor' | 'spread' | 'oil' | 'rub' | 'tired' | 'sat' | 'over' | 'busy'
type Tool = 'can' | 'trowel' | 'seed' | 'cloth' | 'brush'
type Thing = 'coat' | 'keys' | 'phone'
const TOOLS: Tool[] = ['can', 'trowel', 'seed', 'cloth', 'brush']
const THINGS: Thing[] = ['coat', 'keys', 'phone']
const ART: Record<Tool | Thing, string> = { can: CAN, trowel: TROWEL, seed: SEED, cloth: CLOTH, brush: BRUSH, coat: COAT, keys: KEYS, phone: PHONE }
/** Seconds of stillness each tool asks for: the one with a point asks for more. */
const CALM: Record<Tool, number> = { can: 1.7, trowel: 2.8, seed: 0, cloth: 1.9, brush: 2.1 }
const BEDS: [number, number][] = [[0, 0.6], [-0.29, 0.74], [0.31, 0.72], [-0.1, 0.9], [0.14, 0.4]]
const PLANT = '1609.plant'
const TRUST = '1609.trust'
const LAST = '1609.last'
const STEP = '1609.step'
const DAY = 864e5
const now = () => {
  const d = new URLSearchParams(location.search).get('date')
  const t = d ? new Date(`${d}T17:00:00`) : new Date()
  return Number.isNaN(+t) ? new Date() : t
}

// ---------------------------------------------------------------- the lawnmower: two streets away, and to the right
let mower: { set(v: number): void } | null = null
const scene: SceneBuilder = (c, out) => {
  const o = c.createOscillator()
  const o2 = c.createOscillator()
  const am = c.createOscillator()
  const depth = c.createGain()
  const f = c.createBiquadFilter()
  const v = c.createGain()
  const p = c.createStereoPanner()
  o.type = 'sawtooth'
  o.frequency.value = 58
  o2.type = 'triangle'
  o2.frequency.value = 87.4
  am.frequency.value = 7.2
  depth.gain.value = 5
  am.connect(depth).connect(o.frequency)
  f.type = 'lowpass'
  f.frequency.value = 260
  v.gain.value = 0
  p.pan.value = 0.75
  o.connect(f)
  o2.connect(f)
  f.connect(v).connect(p).connect(out)
  for (const q of [o, o2, am]) q.start()
  mower = { set: (k) => v.gain.setTargetAtTime(k * 0.055, c.currentTime, 0.7) }
  return { nodes: [o, o2, am], end: () => (mower = null) }
}

function mount(ctx: PageCtx, keep: { step: number }) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const room = $('.mu')
  const sayP = $('.mu-say')
  const meP = $('.mu-me')
  const sr = $('.mu-sr')
  const act = $<HTMLButtonElement>('.mu-act')
  const palm = $('.mu-palm')
  const gateD = $('.mu-gate')
  const go1 = $<HTMLButtonElement>('.mu-open')
  const tools = Object.fromEntries(TOOLS.map((k) => [k, $(`.mu-tool[data-k="${k}"]`)])) as Record<Tool, HTMLButtonElement>
  const things = Object.fromEntries(THINGS.map((k) => [k, $(`.mu-thing[data-k="${k}"]`)])) as Record<Thing, HTMLButtonElement>
  const spots = Object.fromEntries([...main.querySelectorAll<HTMLButtonElement>('.mu-spot')].map((b) => [b.dataset.s!, b])) as Record<string, HTMLButtonElement>
  const g: Garden = makeGarden($<HTMLCanvasElement>('.mu-c'), reduced)
  const T0 = new Time()
  const wind = loop('vento', 0.1)

  let alive = true
  let st: State = 'gate'
  const today = now()
  const go = (s: State) => {
    st = s
    root.dataset.st = s
  }
  const tell = (s: string) => (sr.textContent = s)
  const stops = new Set<() => void>()
  const fx = (n: string, o?: SfxOpt) => {
    const off = sfx(n, o)
    stops.add(off)
    ctx.later(6000, () => stops.delete(off))
  }
  /** Dry wood on dry wood. */
  const rustle = (n: number, vol = 0.02) => {
    for (let i = 0; i < n; i++) note({ f: 620 + Math.random() * 1500, to: 420 + Math.random() * 500, type: 'triangle', dur: 0.045, vol: vol * (0.4 + Math.random() * 0.6), at: Math.random() * 0.4 + i * 0.03, pan: Math.random() * 1.2 - 0.6 })
    hush({ f: 3400, q: 0.7, dur: 0.24, vol: vol * 0.7, attack: 0.04 })
  }

  // ------------------------------------------------ Anselmo
  let line: Line | null = null
  let turn = 0
  /** Shows and plays a line. The words stay there until there are others. Resolves when it has been said, or read. */
  const say = (k: SayKey, pose?: Pose): Promise<void> => {
    const me = ++turn
    const text = SAY[k][L]
    line?.stop()
    line = null
    sayP.classList.remove('is-in')
    void sayP.offsetWidth
    sayP.textContent = text
    sayP.classList.add('is-in')
    tell(`${T.who[L]}: ${text}`)
    if (pose) g.man.be(pose, reduced)
    g.man.talk = 1
    let v: Line | null = null
    void voice(`1609.${k}`).then((l) => {
      if (!alive || me !== turn) return l.stop()
      line = v = l
    })
    let at = 0
    const last = T0.frames((dt) => {
      at += dt
      const secs = (v as Line | null)?.on ? (v as unknown as Line).seconds + 0.3 : 0.7 + text.length * 0.042
      if (me !== turn) return true
      if (at > secs * 0.86) g.man.talk = 0
      return at > secs
    })
    // a line nobody waits for ends quietly with the page
    last.catch(() => {})
    return last
  }
  const unsay = () => {
    turn++
    g.man.talk = 0
    sayP.classList.remove('is-in')
  }

  // ------------------------------------------------ what the visitor says, at the edge of the bench
  let mine: MeKey | null = null
  const write = (k: MeKey | null, part = 1) => {
    if (k !== mine) {
      mine = k
      meP.innerHTML = k ? `<b>${T.you[L]}:</b> ${ME[k][L].split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}` : ''
    }
    if (!k) return
    const all = meP.querySelectorAll('span')
    const n = Math.round(part * all.length)
    all.forEach((e, i) => e.classList.toggle('is-in', i < n))
  }

  // ------------------------------------------------ the tool in the hand
  interface Hold { k: Tool; x: number; y: number; drag: boolean; ax: number; ay: number; still: number; t: number; was: boolean }
  let hold: Hold | null = null
  let armed: Tool[] = []
  let acting = false
  const known = new Set<Tool>()
  /** What happens when a tool is let go over the bed. */
  let use: (k: Tool, x: number, y: number) => void = () => {}
  const slot = (k: Tool | Thing, el: HTMLElement): [number, number] => {
    const i = el.querySelector<HTMLElement>('.mu-i')!
    const r = room.getBoundingClientRect()
    const b = i.parentElement!.getBoundingClientRect()
    void k
    return [b.left - r.left + i.offsetLeft + i.offsetWidth / 2, b.top - r.top + i.offsetTop + i.offsetHeight / 2]
  }
  const seat = (k: Tool, x: number, y: number, r = 0, z = 1.24) => {
    const [sx, sy] = slot(k, tools[k])
    tools[k].style.setProperty('--x', `${(x - sx).toFixed(1)}px`)
    tools[k].style.setProperty('--y', `${(y - sy).toFixed(1)}px`)
    tools[k].style.setProperty('--r', `${r}deg`)
    tools[k].style.setProperty('--z', String(z))
  }
  const arm = (...k: Tool[]) => {
    armed = k
    for (const q of TOOLS) tools[q].disabled = !k.includes(q), tools[q].classList.toggle('is-on', k.includes(q))
  }
  const putBack = (k: Tool) => {
    const el = tools[k]
    el.classList.remove('is-up', 'is-drag', 'is-ok')
    el.classList.add('is-back')
    for (const p of ['--x', '--y', '--r', '--z']) el.style.removeProperty(p)
    ctx.later(420, () => el.classList.remove('is-back'))
    if (hold?.k === k) hold = null
    if (!acting) write(null)
  }
  const inBed = (x: number, y: number) => {
    const l = g.L
    if (st === 'spread') return y < l.by - 6
    return Math.abs(x - l.cx) < l.w1 * 0.58 && y > l.y0 - l.H * 0.3 && y < l.y1 + l.brick + (st === 'oil' || st === 'rub' ? l.H * 0.2 : l.phone ? 34 : 24)
  }
  const wary = (k: Tool) => CALM[k] > 0 && !known.has(k) && st !== 'spread'
  const take = (k: Tool, x: number, y: number, drag: boolean) => {
    hold = { k, x, y, drag, ax: x, ay: y, still: 0, t: wary(k) ? 1 : 0, was: false }
    tools[k].classList.remove('is-back')
    tools[k].classList.add('is-up')
    tools[k].classList.toggle('is-drag', drag)
    seat(k, x, y)
    fx(k === 'cloth' ? 'tecido' : k === 'can' ? 'agua' : 'metal', { vol: 0.14 })
  }
  const letGo = () => {
    if (!hold) return
    const { k, x, y } = hold
    if (!inBed(x, y) || !armed.includes(k)) return putBack(k)
    use(k, x, y)
  }
  /** One touch shows the tool over the bed, and the next one uses it: for a finger, for the keyboard, for whoever cannot hold. */
  const tap = (k: Tool) => {
    if (acting || !armed.includes(k)) return
    if (hold && hold.k !== k) putBack(hold.k)
    if (hold) {
      hold.drag = false
      return letGo()
    }
    const l = g.L
    const dry = g.plants.filter((p) => p.dry > 0.5)[0]
    const [x, y] = k === 'can' && dry ? g.at(dry.u * 0.6, 0) : k === 'brush' ? [l.cx, l.y1 - l.pan] : [l.cx, l.y0]
    take(k, x, y - (k === 'brush' ? 0 : l.H * 0.03), false)
    tools[k].classList.add('is-back')
    if (st === 'spread' || k === 'seed') ctx.later(reduced ? 0 : 380, () => hold?.k === k && letGo())
  }
  let gone = -1e4
  const lift = (e: PointerEvent) => (e.pointerType === 'mouse' ? 0 : 74)
  for (const k of TOOLS) {
    const el = tools[k]
    let d: { id: number; x: number; y: number; ox: number; oy: number; far: boolean; up: number } | null = null
    const place = (e: PointerEvent) => {
      const r = room.getBoundingClientRect()
      const x = e.clientX - r.left - d!.ox
      const y = e.clientY - r.top - d!.oy
      hold!.x = Math.max(24, Math.min(g.L.W - 24, x))
      hold!.y = Math.max(70, Math.min(g.L.H - 20, y - Math.min(d!.up, Math.max(0, d!.y - e.clientY))))
      seat(k, hold!.x, hold!.y)
    }
    el.addEventListener('pointerdown', (e) => {
      if (e.button || acting || d || !armed.includes(k)) return
      const r = room.getBoundingClientRect()
      const [sx, sy] = hold?.k === k ? [hold.x, hold.y] : slot(k, el)
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX - r.left - sx, oy: e.clientY - r.top - sy, far: false, up: hold?.k === k ? 0 : lift(e) }
      el.setPointerCapture(e.pointerId)
      room.classList.add('is-hand')
    })
    el.addEventListener('pointermove', (e) => {
      if (!d || d.id !== e.pointerId) return
      if (!d.far) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return
        d.far = true
        if (hold && hold.k !== k) putBack(hold.k)
        if (!hold) take(k, 0, 0, true)
        hold!.drag = true
        el.classList.add('is-drag')
      }
      if (hold) place(e)
    })
    const end = (ok: boolean) => (e: PointerEvent) => {
      if (!d || d.id !== e.pointerId) return
      const far = d.far
      d = null
      gone = performance.now()
      if (!ok) return void (hold?.k === k && !acting && putBack(k))
      if (far) return letGo()
      tap(k)
    }
    el.addEventListener('pointerup', end(true))
    el.addEventListener('pointercancel', end(false))
    el.addEventListener('lostpointercapture', end(false))
    el.addEventListener('contextmenu', (e) => e.preventDefault())
    // keys and assistive technology come in through click
    el.addEventListener('click', () => performance.now() - gone > 500 && tap(k))
    el.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.repeat) return e.preventDefault()
      if (!hold || hold.k !== k || acting) return
      if (e.key === 'Escape') return e.preventDefault(), putBack(k)
      const w = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!w) return
      e.preventDefault()
      hold.x = Math.max(40, Math.min(g.L.W - 40, hold.x + w[0] * 22))
      hold.y = Math.max(g.L.y0 - g.L.H * 0.12, Math.min(g.L.by - 30, hold.y + w[1] * 16))
      seat(k, hold.x, hold.y)
    })
  }
  const away = () => hold && hold.drag && !acting && putBack(hold.k)
  const hidden = () => document.hidden && away()
  addEventListener('blur', away)
  document.addEventListener('visibilitychange', hidden)
  // with a tool shown, a touch anywhere on the bed uses it
  spots.mulch.addEventListener('pointerdown', () => hold && !hold.drag && !acting && tap(hold.k))
  const seen = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const r = room.getBoundingClientRect()
    g.idle = hold ? null : [e.clientX - r.left, e.clientY - r.top]
  }
  const unseen = () => (g.idle = null)
  room.addEventListener('pointermove', seen)
  room.addEventListener('pointerleave', unseen)

  // ------------------------------------------------ the places that can be touched
  let hit = ''
  const open = (...k: string[]) => {
    hit = ''
    for (const [n, b] of Object.entries(spots)) b.hidden = !k.includes(n)
  }
  for (const [n, b] of Object.entries(spots)) b.addEventListener('click', () => !hold && (hit = n))
  const touched = async (...k: string[]) => {
    hit = ''
    await T0.frames(() => k.includes(hit))
    return hit
  }

  // ------------------------------------------------ a tool goes somewhere by itself and does its work
  const glide = async (k: Tool, x: number, y: number, r = 0, secs = 0.5) => {
    const from = hold ? [hold.x, hold.y] : slot(k, tools[k])
    if (!hold) take(k, from[0], from[1], false)
    tools[k].classList.remove('is-back')
    let q = 0
    await T0.frames((dt) => {
      q = Math.min(1, q + dt / (reduced ? 0.25 : secs))
      const e = ease(q)
      hold!.x = mix(from[0], x, e)
      hold!.y = mix(from[1], y, e)
      seat(k, hold!.x, hold!.y, r * e)
      return q >= 1
    })
  }
  const act1 = async (f: () => Promise<void>) => {
    acting = true
    try {
      await f()
    } finally {
      acting = false
    }
  }
  const to = (o: Record<string, number>, secs: number) => {
    const from = Object.fromEntries(Object.keys(o).map((k) => [k, (g as unknown as Record<string, number>)[k]]))
    let q = 0
    return T0.frames((dt) => {
      q = Math.min(1, q + dt / (reduced ? Math.min(0.4, secs) : secs))
      for (const k of Object.keys(o)) (g as unknown as Record<string, number>)[k] = mix(from[k], o[k], ease(q))
      return q >= 1
    })
  }
  const settled = () => T0.frames(() => !g.busy)

  // ------------------------------------------------ the gate
  const hooks = () => {
    const b = gateBox(g.L.W, g.L.H)
    const gap = b.phone ? b.w * 0.3 : 176
    return THINGS.map((_, i) => [b.x + b.w / 2 + (i - 1) * gap, b.hook] as [number, number])
  }
  const hung = new Set<Thing>()
  const tall: Record<Thing, number> = { coat: 1, keys: 0.62, phone: 0.62 }
  const lay = () => {
    const h = hooks()
    const { W, H, phone } = g.L
    THINGS.forEach((k, i) => {
      const el = things[k]
      const s = (phone ? 122 : 178) * tall[k]
      el.style.width = `${Math.max(52, s * 0.82)}px`
      el.style.height = `${s}px`
      const [x, y] = hung.has(k) ? [h[i][0], h[i][1] + s / 2 + (k === 'coat' ? -2 : 2)] : [W / 2 + (i - 1) * (phone ? W * 0.29 : 176), H * (phone ? 0.775 : 0.735)]
      el.style.left = `${x}px`
      el.style.top = `${y}px`
    })
    main.querySelectorAll<HTMLElement>('.mu-hook').forEach((e, i) => ((e.style.left = `${h[i][0]}px`), (e.style.top = `${h[i][1]}px`)))
  }
  const hang = (k: Thing) => {
    if (hung.has(k)) return
    hung.add(k)
    const el = things[k]
    el.classList.add('is-hung')
    el.disabled = true
    el.style.removeProperty('--x')
    el.style.removeProperty('--y')
    lay()
    fx(k === 'coat' ? 'tecido' : k === 'keys' ? 'chave' : 'botao', { vol: 0.4 })
    tell(T.hung[L])
    if (hung.size === 3) go1.classList.add('is-on')
    if (document.activeElement === document.body || document.activeElement === el) (THINGS.filter((q) => !hung.has(q)).map((q) => things[q])[0] ?? go1).focus({ preventScroll: true })
  }
  for (const k of THINGS) {
    const el = things[k]
    let d: { id: number; x: number; y: number; far: boolean } | null = null
    el.addEventListener('pointerdown', (e) => {
      if (e.button || hung.has(k)) return
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, far: false }
      el.setPointerCapture(e.pointerId)
      room.classList.add('is-hand')
    })
    el.addEventListener('pointermove', (e) => {
      if (!d || d.id !== e.pointerId) return
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) d.far = true
      if (!d.far) return
      el.classList.add('is-drag')
      el.style.setProperty('--x', `${e.clientX - d.x}px`)
      el.style.setProperty('--y', `${e.clientY - d.y}px`)
    })
    const end = (ok: boolean) => (e: PointerEvent) => {
      if (!d || d.id !== e.pointerId) return
      const { far, y } = d
      d = null
      gone = performance.now()
      el.classList.remove('is-drag')
      if (ok && (!far || e.clientY < y - 40)) return hang(k)
      el.style.removeProperty('--x')
      el.style.removeProperty('--y')
    }
    el.addEventListener('pointerup', end(true))
    el.addEventListener('pointercancel', end(false))
    el.addEventListener('lostpointercapture', end(false))
    el.addEventListener('contextmenu', (e) => e.preventDefault())
    el.addEventListener('click', () => performance.now() - gone > 500 && hang(k))
  }
  let push = false
  go1.addEventListener('click', () => (push = true))
  const atGate = async () => {
    go('gate')
    g.gate = 0
    g.man.be('rest', true)
    for (;;) {
      push = false
      await T0.frames(() => push)
      fx('trinco', { vol: 0.5 })
      if (hung.size === 3) break
      // whoever comes in with it on sees what it does to them, over the gate that is not quite open
      const k = THINGS.find((q) => !hung.has(q))!
      go1.disabled = true
      fx('porta-madeira', { vol: 0.24 })
      g.tool = [g.L.cx, g.L.by]
      g.fear = 1
      T0.also(to({ gate: 0.5 }, 0.8))
      room.classList.add('is-peek')
      rustle(16, 0.03)
      ctx.later(300, () => g.flee(g.L.cx, g.L.y1, g.L.w1 * 0.36))
      tell(T.shy[L])
      await say(k === 'coat' ? 'noCoat' : k === 'keys' ? 'noKeys' : 'noPhone', 'low')
      await T0.wait(500)
      unsay()
      T0.also(to({ fear: 0 }, 0.8))
      await to({ gate: 0 }, 0.6)
      room.classList.remove('is-peek')
      g.home(0.6)
      go1.disabled = false
      things[k].focus({ preventScroll: true })
      g.man.be('rest', reduced)
    }
    unsay()
    setNote('1609.hook', false)
    gateD.classList.add('is-gone')
    fx('porta-madeira', { vol: 0.4 })
    go('busy')
    await to({ gate: 1 }, 1.5)
    gateD.hidden = true
    if (gateD.contains(document.activeElement) || document.activeElement === document.body) room.focus({ preventScroll: true })
  }

  // ------------------------------------------------ the afternoon
  const trust = () => getNote<number>(TRUST, 0)
  const tag = (d: Date) => d.toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR', { day: '2-digit', month: '2-digit' })
  const dates = () => getNote<string[]>(PLANT, [])
  const youngs = () => {
    g.young = dates().slice(-BEDS.length).map((d, i) => ({ u: BEDS[i][0], v: BEDS[i][1], k: 1, date: tag(new Date(d)), age: Math.max(0, Math.round((+today - +new Date(d)) / DAY)) }))
    g.young.forEach((y) => g.hug(y.u, y.v, false))
  }
  const step = (n: number) => {
    keep.step = n
    setNote(STEP, { n, at: Date.now() })
  }
  const praise = async () => {
    go('busy')
    const plants = dates().length
    const lost = getNote<boolean>('1609.lost', false)
    setNote('1609.lost', false)
    await say(lost ? 'long' : plants ? 'back' : 'hi', 'bow')
    g.man.be('rest', reduced)
    go('praise')
    open('dahlia', 'snap', 'mulch')
    for (;;) {
      const k = await touched('dahlia', 'snap', 'mulch')
      help.ok()
      write(k as MeKey)
      if (k === 'mulch') break
      const p = k === 'snap' ? [1, 3, 4] : [0, 2]
      p.forEach((i) => (g.plants[i].nod = 1))
      T0.also(T0.wait(700).then(() => p.forEach((i) => (g.plants[i].nod = 0))))
      note({ f: 587, dur: 0.6, vol: 0.02, attack: 0.05 })
      T0.also(say('flower', 'rest'))
    }
    open()
    go('busy')
    await like()
    await say('mulch', 'low')
    write(null)
  }
  /** What a kind word does. */
  const like = async () => {
    g.warmAt = g.at(0, 0.6)
    rustle(7, 0.012)
    for (const [f, at] of [[392, 0], [494, 0.18], [587, 0.36]]) note({ f, dur: 1.4, vol: 0.016, at, attack: 0.12 })
    tell(T.warm[L])
    T0.also(to({ warm: 1 }, 1.4))
    const b = g.plants[5]
    let k = b.bud
    await T0.frames((dt) => {
      k = Math.min(1, k + dt / (reduced ? 0.4 : 1.8))
      b.bud = ease(k)
      return k >= 1
    })
    T0.also(T0.wait(1800).then(() => to({ warm: 0 }, 2.5)))
  }
  const water = async () => {
    go('water')
    if (trust() >= 3) known.add('can')
    T0.also(say(known.has('can') ? 'waterTrust' : 'water', 'point').then(() => st === 'water' && g.man.be('rest', reduced)))
    arm('can')
    let left = g.plants.filter((p) => p.dry > 0.5).length
    use = (_k, x, y) => T0.also(act1(async () => {
      const l = g.L
      const ok = known.has('can')
      const dry = g.plants.filter((p) => p.dry > 0.5).sort((a, b) => Math.abs(g.at(a.u, a.v)[0] - x) - Math.abs(g.at(b.u, b.v)[0] - x))[0]
      const [px, py] = ok ? g.at(dry.u, dry.v) : [Math.max(l.cx - l.w0 * 0.3, Math.min(l.cx + l.w0 * 0.3, x)), (l.y0 + l.y1) / 2]
      const z = tools.can.offsetWidth
      // the spout is at the left of the can
      const ty = ok ? py - l.H * 0.15 : Math.min(y, py - l.H * 0.13)
      await glide('can', Math.min(l.W - z * 0.42, px + z * 0.43 + (py - ty) * 0.3), ty, -26, 0.4)
      fx('despeja', { vol: 0.5 })
      const spout = () => [hold!.x - z * 0.44, hold!.y + z * 0.04] as const
      let t = 0
      if (!ok) {
        g.fear = 0.6
        g.flee(px - 10, py, l.w1 * 0.2)
        rustle(18, 0.03)
        tell(T.fled[L])
        help.miss()
      } else write(null)
      await T0.frames((dt) => {
        t += dt
        g.pour(...spout(), py + 4)
        if (ok) dry.dry = Math.max(0, 1 - ease((t - 0.5) / 1.4))
        return t > (ok ? 2 : 1)
      })
      putBack('can')
      if (!ok) {
        T0.also(to({ fear: 0 }, 1.6))
        T0.also(say('splash', 'low'))
        await T0.wait(1100)
        g.home(1.2)
        return
      }
      dry.dry = 0
      left--
      g.hug(dry.u, dry.v)
      rustle(9, 0.014)
      tell(T.tuck[L])
      help.ok()
      if (left) T0.also(say('tucked', 'rest'))
    }))
    await T0.frames(() => !left && !acting)
    arm()
    await T0.wait(700)
  }
  const plantIt = async () => {
    const n = g.young.length % BEDS.length
    const [u, v] = BEDS[n]
    let dug = false
    let set = false
    let fled = false
    const wait = async () => {
      go('plant')
      arm('trowel')
    }
    use = (k, x) => T0.also(act1(async () => {
      if (k === 'seed') {
        const [px, py] = g.at(u, v)
        const s = tools.seed.offsetHeight
        await glide('seed', px, py - s * 0.6, 0, 0.45)
        fx('tecido', { vol: 0.25 })
        putBack('seed')
        tools.seed.classList.add('is-used')
        const y = { u, v, k: 0, date: tag(today), age: 0 }
        g.young[n] = y
        let q = 0
        await T0.frames((dt) => {
          q = Math.min(1, q + dt / 0.8)
          y.k = ease(q)
          g.hole!.k = 1 - ease(q)
          return q >= 1
        })
        g.hole = null
        close()
        g.hug(u, v)
        rustle(10, 0.014)
        tell(T.tuck[L])
        const all = dates()
        const list = [...all.slice(-BEDS.length)]
        list[n] = today.toISOString()
        setNote(PLANT, list)
        record('scp-1609', list.length, 'plants')
        set = true
        return
      }
      if (!known.has('trowel')) {
        // it had a point, and nobody said what it was
        fled = true
        putBack('trowel')
        write(null)
        g.fear = 0
        g.place('roof', 'jump')
        note({ f: 1400, to: 500, type: 'triangle', dur: 0.09, vol: 0.05 })
        wind.set(0.03, 0.4)
        return
      }
      void x
      write(null)
      close = g.part(u, v)
      tell(T.room[L])
      rustle(8, 0.014)
      await T0.wait(500)
      const [px, py] = g.at(u, v)
      const s = tools.trowel.offsetHeight
      g.hole = { u, v, k: 0 }
      for (let i = 0; i < 2; i++) {
        await glide('trowel', px + 12, py - s * 0.5, -8, 0.32)
        fx('vassoura', { vol: 0.3, rate: 0.8 })
        const from = g.hole.k
        let q = 0
        await T0.frames((dt) => {
          q = Math.min(1, q + dt / 0.35)
          g.hole!.k = mix(from, (i + 1) / 2, ease(q))
          return q >= 1
        })
        await glide('trowel', px + 26, py - s * 0.95, 14, 0.26)
      }
      putBack('trowel')
      dug = true
    }))
    let close = () => {}
    T0.also(say('trowel', 'point').then(() => st === 'plant' && !dug && g.man.be('rest', reduced)))
    await wait()
    while (!dug) {
      await T0.frames(() => (dug || fled) && !acting)
      if (dug) break
      fled = false
      go('gone')
      arm()
      tell(T.gone[L])
      await T0.wait(900)
      T0.also(say('gone', 'point'))
      open('soil')
      await touched('soil')
      open()
      const [hx, hy] = g.at(0, 0.62)
      palm.style.left = `${hx}px`
      palm.style.top = `${hy}px`
      palm.classList.add('is-in')
      let q = 0
      await T0.frames((dt) => {
        q = Math.min(1, q + dt / 1.6)
        write('ask', q)
        return q >= 1
      })
      wind.set(0.1, 2)
      tell(T.coming[L])
      g.place('bed', 'jump', 3.6)
      for (let i = 0; i < 7; i++) T0.also(T0.wait(i * 600).then(() => rustle(4, 0.016)))
      await settled()
      await T0.wait(500)
      palm.classList.remove('is-in')
      write(null)
      T0.also(say('came', 'rest'))
      await wait()
    }
    go('seed')
    T0.also(say('hole', 'rest'))
    arm('seed')
    await T0.frames(() => set && !acting)
    arm()
    go('busy')
    await say('planted', 'low')
    g.man.be('rest', reduced)
  }
  const motor = async () => {
    go('busy')
    await T0.wait(500)
    // they hear it first
    tell(T.wave[L])
    rustle(12, 0.02)
    T0.also(to({ wave: 1 }, 1.4))
    await T0.wait(1700)
    mower?.set(1)
    cap(T.mower, 0.7)
    await T0.wait(500)
    await say('motor', 'ear')
    T0.also(say('motor2', 'point'))
    go('motor')
    open('door')
    arm('cloth')
    let covered = false
    use = (_k, x, y) => T0.also(act1(async () => {
      if (!known.has('cloth')) {
        putBack('cloth')
        g.flee(x, Math.max(y, g.L.y0), g.L.w1 * 0.24)
        rustle(12, 0.024)
        help.miss()
        T0.also(say('early', 'low'))
        await T0.wait(1300)
        g.home(0.9)
        return
      }
      open()
      write(null)
      g.cover = 0.02
      const l = g.L
      const [px] = g.at(-0.5, 0.6)
      // they huddle first, and then the cloth comes down over them
      g.cover = 0.35
      g.home(0.5)
      await glide('cloth', px, l.y0, 0, 0.7)
      tools.cloth.style.opacity = '0'
      fx('tecido', { vol: 0.5 })
      await to({ cover: 1 }, 0.6)
      covered = true
    }))
    let called = ''
    await T0.frames(() => {
      if (hit === 'door') called = 'door'
      return (!!called && !acting) || (covered && !acting)
    })
    open()
    arm()
    go('busy')
    if (called) {
      if (hold) putBack(hold.k)
      write('door')
      g.man.be('ear', reduced)
      await T0.wait(1500)
      mower?.set(0)
      cap(T.mowerOff, 0.7)
      T0.also(to({ wave: 0 }, 1.6))
      await say('hushDoor', 'rest')
      write(null)
      return
    }
    T0.also(to({ wave: 0.3 }, 2))
    mower?.set(0.25)
    await say('hushCloth', 'low')
    mower?.set(0)
    cap(T.mowerOff, 0.7)
    await to({ wave: 0 }, 0.8)
    fx('tecido', { vol: 0.4 })
    await to({ cover: 0 }, 0.7)
    putBack('cloth')
    tools.cloth.style.opacity = ''
    g.home(0.9)
    rustle(8, 0.012)
    g.man.be('rest', reduced)
  }
  const oil = async () => {
    go('busy')
    T0.also(to({ evening: 0.5 }, 5))
    T0.also(say('oil', 'low'))
    await to({ pan: 1 }, 1.4)
    go('spread')
    arm('cloth')
    let out = false
    use = () => T0.also(act1(async () => {
      const c = g.L.cloth
      write(null)
      await glide('cloth', c.x, c.y + c.h / 2 - g.L.pan, 0, 0.4)
      tools.cloth.style.opacity = '0'
      fx('tecido', { vol: 0.5 })
      await to({ cloth: 1 }, 0.7)
      putBack('cloth')
      out = true
    }))
    await T0.frames(() => out && !acting)
    tools.cloth.classList.add('is-used')
    tools.cloth.style.opacity = ''
    T0.also(say('oil2', 'rest'))
    go('oil')
    arm('brush')
    let over = false
    let strokes = 0
    let done = false
    use = (k, x, y) => {
      void y
      if (!known.has('brush')) {
        putBack('brush')
        g.flee(x, g.L.y1, g.L.w1 * 0.2)
        rustle(12, 0.024)
        help.miss()
        T0.also(say('early', 'low'))
        T0.also(T0.wait(1300).then(() => !over && g.home(0.9)))
        return
      }
      if (hold?.drag) return putBack(k)
      if (!over || acting) return
      // for whoever only taps: one pass of the brush, a third of the cloth
      T0.also(act1(async () => {
        const c = g.L.cloth
        const v = strokes++ % 3
        const y0 = c.y + c.h * (0.2 + v * 0.3) - g.L.pan
        const from = v % 2 ? 0.46 : -0.46
        await glide('brush', c.x + from * c.w, y0 - tip()[1], 0, 0.3)
        fx('vassoura', { vol: 0.14, rate: 0.7 })
        await glide('brush', c.x - from * c.w, y0 - tip()[1], 0, 1)
      }))
    }
    // they go over by themselves, as soon as they know what it is
    await T0.frames(() => known.has('brush'))
    await T0.wait(500)
    write(null)
    tell(T.hop[L])
    g.place('cloth', 'hop', 2.2)
    for (let i = 0; i < 9; i++) T0.also(T0.wait(i * 210).then(() => rustle(4, 0.018)))
    await settled()
    over = true
    go('rub')
    await say('hopped', 'low')
    let tale = Promise.resolve()
    let told = 0
    let px = -1
    let snd = 0
    await T0.frames((dt) => {
      const h = hold
      snd -= dt
      if (h && h.k === 'brush') {
        const [dx, dy] = tip()
        const x = h.x + dx
        const y = h.y + dy + g.L.pan
        if (px >= 0 && Math.abs(x - px) > 1.5 && g.oilAt(x, y, g.L.w1 * (g.L.phone ? 0.115 : 0.085)) && snd < 0) {
          snd = 0.22
          hush({ f: 900, to: 620, q: 0.8, dur: 0.2, vol: 0.03, attack: 0.05 })
          help.ok()
        }
        px = x
      } else px = -1
      const p = g.oiled()
      if (told === 0 && p > 0.1) told = 1, (tale = tale.then(() => say('chair', 'low')).then(() => T0.wait(500)))
      if (told === 1 && p > 0.5) told = 2, (tale = tale.then(() => say('hurt', 'away')).then(() => T0.wait(500)))
      return p > 0.88 && !acting
    })
    done = true
    void done
    arm()
    if (hold) putBack(hold.k)
    go('busy')
    g.chips.forEach((c) => (c.oil = Math.max(c.oil, 0.85)))
    note({ f: 294, dur: 1.6, vol: 0.02, attack: 0.2 })
    await tale
    await say('mend', 'low')
    g.place('bed', 'hop', 1.8)
    for (let i = 0; i < 8; i++) T0.also(T0.wait(i * 200).then(() => rustle(4, 0.018)))
    await settled()
    fx('tecido', { vol: 0.4 })
    await to({ cloth: 0 }, 0.6)
    tools.cloth.classList.remove('is-used')
    await to({ pan: 0 }, 1.2)
  }
  /** Where the bristles are, from the middle of the tool. */
  const tip = () => [tools.brush.offsetWidth * -0.2, tools.brush.offsetWidth * 0.52]
  const tired = async () => {
    go('busy')
    unsay()
    g.man.be('rest', reduced)
    await to({ evening: 1, shade: 1 }, 3.2)
    T0.also(say('tired', 'rest'))
    go('tired')
    open('edge')
    await touched('edge')
    open()
    go('busy')
    unsay()
    g.man.be('away', reduced)
    T0.also(to({ dip: 0.5 }, 1.6))
    await T0.wait(500)
    tell(T.chair[L])
    g.place('chair', 'hop', 1.5)
    for (let i = 0; i < 10; i++) T0.also(T0.wait(i * 150).then(() => rustle(5, 0.022)))
    T0.also(T0.wait(900).then(() => fx('cadeira', { vol: 0.35, rate: 0.6 })))
    T0.also(T0.wait(reduced ? 200 : 1100).then(() => to({ seat: 1 }, 1.4)))
    await settled()
    await T0.wait(700)
    fx('cadeira', { vol: 0.2, rate: 0.75 })
    await to({ sit: 1, dip: 1 }, 1.8)
    tell(T.sat[L])
    go('sat')
    for (const [f, at] of [[294, 0], [370, 0.5], [440, 1]]) note({ f, dur: 3.4, vol: 0.016, at, attack: 0.6 })
    await T0.wait(reduced ? 900 : 2600)
    // nobody hurries anybody
    act.textContent = T.up[L]
    act.hidden = false
    await clicked()
    act.hidden = true
    go('busy')
    await to({ sit: 0, dip: 0.3 }, 1.3)
    tell(T.home[L])
    T0.also(to({ seat: 0, dip: 0 }, 1.6))
    g.place('bed', 'hop', 1.8)
    for (let i = 0; i < 9; i++) T0.also(T0.wait(i * 200).then(() => rustle(4, 0.018)))
    await settled()
    setNote(TRUST, Math.min(5, trust() + 1))
    setNote(LAST, +today)
    await to({ shade: 0 }, 1.2)
  }
  const clicked = () => new Promise<void>((ok) => act.addEventListener('click', () => ok(), { once: true }))
  const over = async () => {
    setNote(STEP, null)
    T0.also(say('bye', 'wave').then(() => T0.wait(900)).then(() => g.man.be('rest', reduced)))
    go('over')
    act.textContent = T.again[L]
    act.hidden = false
    act.addEventListener('click', () => root.dispatchEvent(new CustomEvent('mu-again')), { once: true })
    open('dahlia', 'snap', 'mulch')
    for (;;) {
      const k = await touched('dahlia', 'snap', 'mulch')
      write(k as MeKey)
      if (k === 'mulch') await like()
      else {
        const p = k === 'snap' ? [1, 3, 4] : [0, 2]
        p.forEach((i) => (g.plants[i].nod = 1))
        await T0.wait(700)
        p.forEach((i) => (g.plants[i].nod = 0))
      }
    }
  }
  const play = async (from: number) => {
    youngs()
    g.place('bed', 'now')
    if (from > 0) {
      // the afternoon goes on from where it was
      gateD.hidden = true
      g.gate = 1
      if (from > 1) g.plants[5].bud = 1
      if (from > 2) g.plants.forEach((p) => p.dry && ((p.dry = 0), g.hug(p.u, p.v, false)))
      if (from > 3) tools.seed.classList.add('is-used')
      if (from > 5) g.chips.forEach((c) => (c.oil = 0.9)), (g.evening = 0.5)
      if (from > 6) g.evening = 1
      g.place('bed', 'now')
    } else {
      step(0)
      await atGate()
    }
    const all = [praise, water, plantIt, motor, oil, tired, over]
    for (let i = Math.max(1, from); i <= all.length; i++) {
      step(i)
      await all[i - 1]()
    }
  }

  // ------------------------------------------------ every frame
  let raf = 0
  let then = performance.now()
  let bird = 4
  let level = 0
  let panned = 0
  const spotsD = $('.mu-spots')
  const frame = (at: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (at - then) / 1000)
    then = at
    if (document.hidden || scrollY > innerHeight) return
    const h = hold
    if (h && !acting) {
      const zone = inBed(h.x, h.y)
      const l = g.L
      g.tool = [h.x, Math.max(l.y0 - l.H * 0.02, h.y + tools[h.k].offsetHeight * 0.4 + g.pan * l.pan)]
      if (wary(h.k)) {
        if (zone && !h.was) {
          h.was = true
          h.t = 1
          h.still = 0
          rustle(14, 0.03)
          tell(T.up3[L])
          level = 3
        }
        if (!zone && h.was) h.was = false, (h.t = 1)
        const far = Math.hypot(h.x - h.ax, h.y - h.ay)
        if (far > 17) {
          h.ax = h.x
          h.ay = h.y
          h.t = Math.min(1, h.t + 0.1 + Math.min(0.5, far / 160))
          h.still = 0
        } else h.still += dt
        if (zone && h.still > 0.14) h.t = Math.max(0, h.t - dt / CALM[h.k])
        g.fear = zone ? h.t : Math.max(0, g.fear - dt * 3)
        write(zone ? (h.k as MeKey) : null, 1 - h.t)
        if (zone && h.t < 0.5 && level === 3) level = 2, tell(T.up2[L])
        if (zone && h.t <= 0) {
          known.add(h.k)
          g.fear = 0
          write(h.k as MeKey, 1)
          tell(T.up1[L])
          rustle(5, 0.01)
          note({ f: 440, dur: 0.9, vol: 0.022, attack: 0.08 })
          note({ f: 660, dur: 1.1, vol: 0.014, at: 0.12, attack: 0.08 })
          tools[h.k].classList.add('is-ok')
          help.ok()
        }
      } else {
        g.look = zone ? 1 : 0
        g.fear = Math.max(0, g.fear - dt * 3)
      }
    } else if (!h) {
      g.look = 0
      if (!acting && !['gate', 'busy'].includes(st)) g.fear = Math.max(0, g.fear - dt * 2.4)
    }
    // a bird now and then, except while the motor is on
    if ((bird -= dt) < 0 && !g.wave && st !== 'gone') {
      bird = 5 + Math.random() * 7
      const f = 2300 + Math.random() * 900
      for (let i = 0; i < 2 + Math.random() * 3; i++) note({ f, to: f * 1.18, dur: 0.09, vol: 0.006, at: i * 0.15, pan: Math.random() * 1.6 - 0.8, attack: 0.02 })
    }
    g.step(dt)
    g.draw()
    // what can be touched goes up and down with the picture
    if (g.pan !== panned) {
      panned = g.pan
      spotsD.style.transform = `translateY(${(-panned * g.L.pan).toFixed(1)}px)`
      sayP.style.setProperty('--pn', panned.toFixed(3))
    }
  }
  const put = (b: HTMLElement, x: number, y: number, w: number, h: number) => {
    b.style.left = `${x - w / 2}px`
    b.style.top = `${y - h / 2}px`
    b.style.width = `${w}px`
    b.style.height = `${h}px`
  }
  const refit = () => {
    const W = room.clientWidth
    const H = room.clientHeight
    if (!W || !H) return
    if (hold) putBack(hold.k)
    const bench = $('.mu-bench').offsetHeight
    g.fit(W, H, H - bench)
    const l = g.L
    const K = l.phone ? H * 0.135 : H * 0.16
    const b = gateBox(W, H)
    room.style.setProperty('--gx', `${b.x}px`)
    room.style.setProperty('--gy', `${b.y}px`)
    room.style.setProperty('--gw', `${b.w}px`)
    room.style.setProperty('--hook', `${b.hook}px`)
    room.style.setProperty('--sx', `${l.phone ? 16 : l.shed.x + l.shed.w + 26}px`)
    room.style.setProperty('--sw', `${l.phone ? l.man.x - l.man.u * 66 - 20 : l.man.x - l.man.u * 116 - l.shed.x - l.shed.w - 26}px`)
    const [ax, ay] = g.at(-0.9, 0.1)
    put(spots.dahlia, ax + (l.phone ? 8 : 0), ay - K * 1.1, Math.max(54, K * 0.8), Math.max(54, K * 0.8))
    const [bx, bq] = g.at(-0.2, 0.05)
    put(spots.snap, bx, bq - K * 0.85, Math.max(60, l.w0 * 0.2), K * 1.1)
    put(spots.mulch, l.cx, mix(l.y0, l.y1, 0.6), l.w1 * 0.94, (l.y1 - l.y0) * 0.78)
    put(spots.door, l.door.x, l.door.y + l.door.h / 2, Math.max(56, l.door.w + 18), Math.max(60, l.door.h + 14))
    const [hx, hy] = g.at(0, 0.62)
    put(spots.soil, hx, hy, l.w1 * 0.5, Math.max(64, (l.y1 - l.y0) * 0.7))
    put(spots.edge, l.chair.x, l.y1 + l.brick * 0.5, l.phone ? l.w1 * 0.5 : l.w1 * 0.36, Math.max(56, l.brick + 22))
    lay()
  }
  const ro = new ResizeObserver(refit)
  ro.observe(room)

  const help = stuck((n) => {
    if (st === 'praise') say('sPraise', 'rest')
    else if (st === 'water') say(hold ? 'sDrop' : g.plants.filter((p) => p.dry > 0.5).length === 1 ? 'sOther' : 'sWater', 'rest')
    else if (st === 'plant') say(known.has('trowel') && hold ? 'sDrop' : 'sTrowel', 'rest')
    else if (st === 'gone') say('gone', 'point')
    else if (st === 'seed') say('sSeed', 'rest')
    else if (st === 'motor') say('motor2', 'point')
    else if (st === 'spread') say('oil', 'low')
    else if (st === 'oil') say('oil2', 'low')
    else if (st === 'rub') say('hopped', 'low')
    else if (st === 'tired') say(n % 2 ? 'tired' : 'sSit', 'point')
  }, { after: 16, times: 20, when: () => !['gate', 'busy', 'sat', 'over'].includes(st) && !acting && scrollY < innerHeight * 0.5 })

  // ------------------------------------------------ begin
  if (keep.step < 0) {
    keep.step = 0
    const s = getNote<{ n: number; at: number } | null>(STEP, null)
    if (s && s.n > 0 && s.n < 7 && Date.now() - s.at < DAY / 2) keep.step = s.n
    const at = getNote<number>(LAST, 0)
    if (at && +today - at > 14 * DAY) setNote('1609.lost', true)
  }
  $('.mu-hook').classList.toggle('has-chip', getNote<boolean>('1609.lost', false))
  arm()
  open()
  refit()
  T0.also(play(keep.step))
  if (import.meta.env.DEV) (window as unknown as { __mu: unknown }).__mu = { g, known, get st() { return st }, get hold() { return hold }, get acting() { return acting } }
  raf = requestAnimationFrame(frame)

  ctx.onEnd(() => {
    alive = false
    T0.stop()
    line?.stop()
    help.stop()
    wind.stop()
    mower?.set(0)
    cancelAnimationFrame(raf)
    ro.disconnect()
    stops.forEach((f) => f())
    removeEventListener('blur', away)
    document.removeEventListener('visibilitychange', hidden)
    delete root.dataset.st
  })
}

const body = (L: 'en' | 'pt-BR') => `<section class="mu" aria-labelledby="mu-h" tabindex="-1">
  <canvas class="mu-c" role="img" aria-label="${T.scene[L]}"></canvas>
  <p class="mu-say" aria-hidden="true"></p><p class="mu-sr sr-only" role="status"></p>
  <div class="mu-spots">${(['dahlia', 'snap', 'door', 'mulch', 'soil', 'edge'] as const).map((k) => `<button type="button" class="mu-spot" data-s="${k}" aria-label="${T[k][L]}" hidden></button>`).join('')}</div>
  <div class="mu-palm" aria-hidden="true">${PALM}</div>
  <div class="mu-bench" role="group" aria-label="${T.bench[L]}">
    <div class="mu-lip"><p class="mu-me"></p><button type="button" class="mu-act" hidden></button></div>
    <div class="mu-tools">${TOOLS.map((k) => `<button type="button" class="mu-tool" data-k="${k}" aria-label="${T[k][L]}"><span class="mu-i">${ART[k]}</span><span class="mu-l">${T.short[k][L]}</span></button>`).join('')}</div>
  </div>
  <div class="mu-gate">
    <div class="mu-board"><h1 id="mu-h">SCP-1609<small>${T.name[L]}</small></h1><p>${T.rule[L]}</p></div>
    ${THINGS.map(() => `<i class="mu-hook" aria-hidden="true"><svg viewBox="0 0 40 46"><path d="M20 4v18a8 8 0 1 0 11-7" fill="none" stroke="#1c2a2a" stroke-width="7" stroke-linecap="round"/><path d="M20 4v18a8 8 0 1 0 11-7" fill="none" stroke="#5d6f6d" stroke-width="2.500" stroke-linecap="round"/><circle cx="20" cy="6" r="6" fill="#1c2a2a"/><path class="mu-left" d="M10 14l26 14-3 5L8 19z" fill="#d6a05e"/></svg></i>`).join('')}
    ${THINGS.map((k) => `<button type="button" class="mu-thing" data-k="${k}" aria-label="${T[k][L]}">${ART[k]}</button>`).join('')}
    <button type="button" class="mu-open">${T.open[L]}</button>
  </div>
</section>`

export const view = () => {
  setHere(...HERE)
  // -1: ask the browser where the afternoon was. After that, a change of language goes on from the same step.
  const keep = { step: -1 }
  let ends: (() => void)[] = []
  return scpPage({
    id: '1609',
    body,
    mount(ctx) {
      const start = () => {
        const mine: (() => void)[] = []
        ends = mine
        mount({ ...ctx, onEnd: (f) => mine.push(f) }, keep)
      }
      const again = () => {
        ends.forEach((f) => f())
        keep.step = 0
        ctx.main.querySelector('.mu')!.outerHTML = body(ctx.L)
        start()
        ctx.main.querySelector<HTMLElement>('.mu-thing')!.focus({ preventScroll: true })
      }
      ctx.root.addEventListener('mu-again', again)
      ctx.onEnd(() => {
        ctx.root.removeEventListener('mu-again', again)
        ends.forEach((f) => f())
      })
      start()
    },
    file: FILE,
    ours: OURS,
    scene,
  })
}
