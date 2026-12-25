// SCP-168: a calculator that wants to look at things. The first sum makes her go dark for 3 min 34 s and come back with a
// question. Her screen is her mouth and her eyes, so the whole visit is one gesture: whoever holds her decides what she
// faces. Everybody turns the light off on her once. After that there is a corridor, a window, and a street that goes on.
import './scp168.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { yuleNow } from '../../data/yule'
import { biker, busArt, carved, clockArt, dull, hall, HALL_END, hourOf, lcd, openAt, outside, sill, store, street, tintFor, walker, XS, type Pane, type Shown } from './scp168-art'
import { ASKS, GUARD, HER, HERE, STREET, T, THINGS, x, type Seen } from './scp168-lines'

type St = 'desk' | 'blank' | 'ask' | 'talk' | 'plea' | 'out' | 'floor' | 'walk' | 'prop' | 'sill' | 'end'
type Spot = Seen | 'old' | 'neu' | 'wall' | 'you'
const [DW, DH] = [340, 520]
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (k: number) => ((k = lim(k, 0, 1)), k * k * (3 - 2 * k))
const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180
const rad = (d: number) => (d * Math.PI) / 180

// the visitor's own clock; ?date= and ?hour= move it for tests
const Q = new URLSearchParams(location.search)
const off0 = yuleNow().getTime() - Date.now()
const now = () => {
  const d = new Date(Date.now() + off0)
  if (Q.get('hour')) d.setHours(Number(Q.get('hour')) % 24)
  return d
}
/** In the interview of 14 January 2008 she gives her age to the second. This is that moment, counted back. */
const BORN = new Date(1995, 9, 2, 9, 51, 28)
/** What time left behind, in whole units of the calendar. */
const units = (a: Date, b: Date) => {
  let [y, m, d, h, i, s] = [b.getFullYear() - a.getFullYear(), b.getMonth() - a.getMonth(), b.getDate() - a.getDate(), b.getHours() - a.getHours(), b.getMinutes() - a.getMinutes(), b.getSeconds() - a.getSeconds()]
  if (s < 0) (s += 60), i--
  if (i < 0) (i += 60), h--
  if (h < 0) (h += 24), d--
  if (d < 0) (d += new Date(b.getFullYear(), b.getMonth(), 0).getDate()), m--
  if (m < 0) (m += 12), y--
  return [y, m, d, h, i, s]
}
const NAMES = {
  en: [['YEAR', 'YEARS'], ['MONTH', 'MONTHS'], ['DAY', 'DAYS'], ['HOUR', 'HOURS'], ['MINUTE', 'MINUTES'], ['SECOND', 'SECONDS']],
  'pt-BR': [['ANO', 'ANOS'], ['MÊS', 'MESES'], ['DIA', 'DIAS'], ['HORA', 'HORAS'], ['MINUTO', 'MINUTOS'], ['SEGUNDO', 'SEGUNDOS']],
}
const span = (a: Date, b: Date, L: 'en' | 'pt-BR', full = false) => {
  const u = units(a, b)
  const first = full ? 0 : Math.max(0, u.findIndex((v) => v > 0))
  const p = u.map((v, i) => `${v} ${NAMES[L][i][v === 1 ? 0 : 1]}`).slice(u.some((v) => v) ? first : 5)
  const [i, s] = p.length > 1 ? p.splice(-2) : [p.pop()!, '']
  const out: string[] = []
  while (p.length) out.push(p.splice(0, 2).join(' '))
  return [...out, i, s].filter(Boolean).join('\n')
}

let left = { at: -1e9, st: 'desk' as St }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.cq')
  const bg = $<SVGSVGElement>('.cq-bg')
  const lit = $<SVGSVGElement>('.cq-lit')
  const veil = $('.cq-veil')
  const dev = $('.cq-dev')
  const body3 = $('.cq-3d')
  const front = $('.cq-front')
  const lid = $('.cq-lid')
  const nameB = $<HTMLButtonElement>('.cq-name')
  const shade = $('.cq-shade')
  const far = $('.cq-far')
  const sr = $('.cq-sr')
  const tag = $('.cq-g')
  const askP = $('.cq-ask')
  const turnB = $<HTMLButtonElement>('.cq-turn')
  const swB = $<HTMLButtonElement>('.cq-switch')
  const actB = $<HTMLButtonElement>('.cq-act')
  const walkB = $<HTMLButtonElement>('.cq-walk')
  const A = lcd($<HTMLCanvasElement>('.cq-glass canvas'), 18, 4)
  const B = lcd($<HTMLCanvasElement>('.cq-far canvas'), 24, 3)
  const j = (k: string) => [...stage.querySelectorAll<SVGGElement>(`.cq-scene [data-j="${k}"]`)]
  const jt = (k: string, t: string) => j(k).forEach((e) => e.setAttribute('transform', t))

  let st: St = 'desk'
  let W = 1, H = 1, tall = false, k = 1
  let yaw = 180
  let yawTo: number | null = null
  let lidA = 0
  let lidTo: number | null = null
  let liftY = 0
  let run = 0
  let dead = false
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  const never = () => new Promise<void>(() => {})
  const out = () => Math.cos(rad(yaw)) < -0.42
  const facing = () => Math.cos(rad(yaw)) > 0.47
  const inRoom = () => st === 'sill' || st === 'end'

  // ------------------------------------------------ places she can be held in, in pixels: x is her middle, y her foot
  let U = 1 // pixels in a unit of the corridor
  let floorY = 0
  let pane: Pane = { x: 0, y: 0, w: 1, h: 1 }
  let q = 1 // pixels in a unit of the street
  const spots = () => {
    const s = Math.min(tall ? 1.04 : 1.12, (H - (tall ? (H < 700 ? 252 : 232) : 250)) / DH, (W - 34) / DW)
    const f = { x: W / 2, y: H - (tall ? 18 : 26), s }
    if (st === 'walk') return { f: { ...f, s: s * 0.86 }, b: { x: W / 2, y: H + DH * s * (tall ? 0.17 : 0.2), s: s * (tall ? 0.56 : 0.46) } }
    if (st === 'prop' || inRoom()) {
      // the open cover comes towards the eye: she steps back as it opens, so that its foot stays on the table
      const s1 = tall ? Math.min(0.44, (H * 0.27) / DH) : Math.min(0.51, (H * 0.3) / DH)
      const s0 = s1 * mix(1, 0.8, lidA / 44)
      const y = H - (tall ? 46 : 72) - DH * (s1 - s0)
      return tall ? { f, b: { x: W / 2, y, s: s0 } } : { f: { x: W * 0.27, y: H - 22, s: Math.min(s, 1.02) }, b: { x: W * 0.27, y, s: s0 } }
    }
    if (st === 'floor') {
      // from a little further away: the table is half of the message
      const g = tall ? { x: W * 0.4, y: H - 22, s: Math.min(0.68, (H * 0.44) / DH) } : { x: W * 0.4, y: H - 34, s: s * 0.86 }
      return { f: g, b: g }
    }
    return { f, b: { ...f, s: s * 0.94 } }
  }
  const scene = () => {
    lit.innerHTML = ''
    lit.style.clipPath = ''
    const vb = `0 0 ${W} ${H}`
    bg.setAttribute('viewBox', vb)
    lit.setAttribute('viewBox', vb)
    movers.length = 0
    if (st === 'out') bg.innerHTML = outside(W, H, U, tall)
    else if (st === 'floor') bg.innerHTML = store(W, H, k, tall, true)
    else if (st === 'walk') {
      const s = hall(L)
      bg.innerHTML = `<g data-j="world">${dull(s)}</g>`
      lit.innerHTML = `<g data-j="world">${s}</g>`
    } else if (st === 'prop' || inRoom()) window221()
    else {
      const r = tall ? 34 : 46 * k
      bg.innerHTML = store(W, H, k, tall, false) + `<g transform="translate(${tall ? W - 62 : W * 0.715} ${tall ? 128 : H * 0.29})">${clockArt(r)}</g>`
    }
    place()
  }
  const measure = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    tall = W < 760 || W / H < 0.9
    k = tall ? Math.min(1, H / 800) : Math.min(H / 860, W / 1300)
    U = st === 'out' ? (tall ? Math.min(W / 264, (H * 0.68) / 300) : (H * 0.72) / 300) : (H * (tall ? 0.52 : 0.57)) / 300
    floorY = H * (tall ? 0.6 : 0.63)
    const px = tall ? 26 : W * 0.075
    pane = tall ? { x: px, y: 96, w: W - px * 2, h: H * 0.415 } : { x: px, y: H * 0.135, w: W - px * 2, h: H * 0.5 }
    q = pane.h / (tall ? 330 : 296)
    root.classList.toggle('is-tall', tall)
    scene()
    A.fit()
    B.fit()
  }
  /** What stands still until the window changes size. */
  const place = () => {
    const s = spots()
    const w = tall ? Math.min(560, W - 28) : Math.min(st === 'walk' ? 540 : 600, W * 0.48)
    far.style.width = `${w}px`
    if (st === 'walk') far.style.transform = `translate(${(W - w) / 2}px, ${s.b.y - DH * s.b.s - far.offsetHeight + 16}px)`
    else if (tall) far.style.transform = `translate(${(W - w) / 2}px, ${s.b.y - DH * s.b.s - far.offsetHeight + 14}px)`
    else far.style.transform = `translate(${s.b.x + DW * 0.255 + 34}px, ${H - 74 - far.offsetHeight}px)`
  }

  // ------------------------------------------------ her screen
  let shown: Shown = { text: '', n: 0 }
  let live: null | (() => string) = null
  const paint = () => {
    A.draw(shown)
    B.draw({ ...shown, text: shown.text.replace(/\n/g, ' ') })
  }
  const put = (s: Shown) => {
    shown = s
    paint()
  }
  const alt = (on: boolean) => stage.classList.toggle('is-alt', on)
  const click = (f = 2300, v = 0.012) => {
    note({ f, type: 'square', dur: 0.008, vol: v })
    hush({ f: f * 1.6, q: 1.2, dur: 0.012, vol: v * 1.4 })
  }
  const fmt = (t: Text, r = '') => {
    const d = now()
    const h = L === 'en' ? d.getHours() % 12 || 12 : d.getHours()
    return t[L].replace('{r}', r).replace('{t}', `${h} ${String(d.getMinutes()).padStart(2, '0')}`)
  }
  let writing = false
  /** She writes. Resolves when there has been time to read it; a newer sentence takes the screen and this one never ends. */
  const her = async (t: Text | string, o: { r?: string; stay?: number; raw?: string } = {}) => {
    const r = run
    const text = o.raw ?? fmt(typeof t === 'string' ? HER[t] : t, o.r)
    live = null
    dead = false
    inp = ''
    alt(true)
    writing = true
    sr.textContent = `${T.screen[L]}: ${text.replace(/\n/g, ' ')}`
    if (reduced) put({ text, n: text.length })
    else
      for (let i = 1; i <= text.length; i++) {
        put({ text, n: i })
        if (i % 2) click(1900 + (i % 5) * 60, 0.007)
        await new Promise((ok) => later(/[.?,]/.test(text[i - 1]) ? 210 : 36, () => ok(0)))
        if (r !== run) return never()
      }
    writing = false
    await new Promise((ok) => later(o.stay ?? 900 + text.length * 42, () => ok(0)))
    if (r !== run) await never()
  }

  // ------------------------------------------------ the man at the door
  let gn = 0
  const guard = async (key: string) => {
    const me = ++gn
    const r = run
    tag.querySelector('span')!.textContent = GUARD[key][L]
    tag.hidden = false
    const l = await voice(`168.${key}`, { through: st === 'desk' || st === 'blank' || st === 'talk' || inRoom() ? 'far' : 'dry', pan: 0.3 })
    if (!l.on) for (let i = 0; i < Math.min(10, GUARD[key][L].length / 7); i++) note({ f: 118 + Math.sin(i * 2.3) * 14, to: 104 + Math.sin(i * 1.7) * 12, type: 'triangle', dur: 0.1, vol: 0.05, attack: 0.02, at: i * 0.15 })
    later(l.on ? l.seconds * 1000 + 700 : 1500 + GUARD[key][L].length * 52, () => me === gn && (tag.hidden = true))
    await new Promise((ok) => later(l.on ? l.seconds * 1000 : 700 + GUARD[key][L].length * 44, () => ok(0)))
    if (r !== run) await never()
  }

  // ------------------------------------------------ moving from one place to the next
  const cut = async (c: string, a: number, b: number, change: () => void) => {
    const slow = reduced ? 0.4 : 1
    veil.style.background = c
    veil.style.transitionDuration = `${a * slow}ms`
    veil.style.opacity = '1'
    await new Promise((ok) => later(a * slow + 40, () => ok(0)))
    change()
    await new Promise((ok) => later(60, () => ok(0)))
    veil.style.transitionDuration = `${b * slow}ms`
    veil.style.opacity = '0'
  }
  /** Whoever works with the keyboard finds the new button already under the hand. */
  const take = (b: HTMLElement) => (document.activeElement === document.body || !document.activeElement) && b.focus({ preventScroll: true })
  let act: null | (() => void) = null
  const button = (t: Text | null, fn: (() => void) | null = null, cls = '') => {
    actB.hidden = !t
    actB.className = `cq-act ${cls}`
    actB.textContent = t?.[L] ?? ''
    act = fn
    if (t) take(actB)
  }
  let air: Layer[] = []
  const sounds = (...a: [string, number][]) => {
    air.forEach((l) => l.stop())
    air = a.map(([m, v]) => loop(m, v))
  }
  const go = (s: St) => {
    const first = st !== s
    st = s
    root.dataset.st = s
    dev.classList.toggle('is-free', s === 'floor' || s === 'prop')
    dev.hidden = s === 'out'
    walkB.hidden = s !== 'walk'
    swB.hidden = !(s === 'plea' || (s === 'sill' && hourUp))
    if (s !== 'sill' || first) button(null)
    main.querySelectorAll<HTMLButtonElement>('.cq-soft button').forEach((e) => (e.disabled = !(s === 'ask' || s === 'talk' || s === 'plea' || s === 'floor' || inRoom())))
    faces()
    if (s === 'walk') take(walkB)
    if (s === 'plea') take(swB)
  }
  /** Whichever side is turned away cannot be pressed, tabbed to or read. */
  let side = ''
  const faces = () => {
    const now0 = `${st}|${facing() ? 'f' : out() ? 'b' : 's'}`
    if (now0 === side) return
    side = now0
    stage.classList.toggle('is-facing', facing())
    front.inert = !facing()
    lid.inert = !out()
    const away = !facing()
    far.hidden = !(away && (st === 'walk' || st === 'prop' || inRoom()))
    if (!far.hidden) B.fit(), place()
    turnB.hidden = !(st === 'desk' || st === 'ask' || st === 'talk' || inRoom() || (st === 'walk' && reduced))
    turnB.textContent = (st === 'walk' ? T.here : inRoom() ? (facing() ? T.turnOut : T.turnMe) : T.turn)[L]
  }

  // ------------------------------------------------ keys
  let inp = ''
  type Pend = { yes: () => void; no: () => void; what: () => void }
  let pend: Pend | null = null
  const setPend = (p: Pend | null) => {
    pend = p
    stage.classList.toggle('is-asked', !!p)
  }
  const showInput = () => {
    alt(false)
    live = null
    if (st === 'ask') put({ text: HER.time[L], n: 999, right: `${inp}_` })
    else put({ text: inp || ' ', n: 999, cur: 1 })
    sr.textContent = `${T.screen[L]}: ${st === 'ask' ? `${HER.time[L]} ${inp}` : inp || '0'}`
  }
  const num = (v: number) => {
    const t = String(Math.round(v * 1e6) / 1e6)
    return (L === 'en' ? t : t.replace('.', ',')).replace('-', '−')
  }
  let sulk = 0
  const press = (c: string) => {
    if (!facing() || st === 'out' || st === 'walk' || st === 'prop') return
    sfx('botao', { vol: 0.22, rate: 1.5 })
    click(1500, 0.02)
    help.ok()
    const el = main.querySelector<HTMLElement>(`[data-k="${c}"]`)
    el?.classList.add('is-down')
    later(110, () => el?.classList.remove('is-down'))
    if (dead) return
    if (st === 'floor') {
      // she heard it, and that is all
      if (++sulk === 2) void guard('mad')
      return
    }
    if (c === 'yes' || c === 'no' || c === 'what') return soft(c)
    if (st === 'talk' || st === 'plea') {
      // no sums while she is waiting for a yes or a no: the keys are pressed, the question stays
      return
    }
    if (st === 'ask') {
      // whoever already knows the hour does not have to wait for the end of the question
      if (writing) run++, (writing = false)
      if (/\d/.test(c)) inp = (inp + c).slice(-4)
      else if (c === 'C') inp = ''
      else if (c === '=') return hour()
      else return
      return showInput()
    }
    if (inRoom()) run++, (idle = false), setPend(null), idleLater()
    if (c === 'C') inp = ''
    else if (/\d/.test(c)) inp = /(^|\D)\d{6}$/.test(inp) ? inp : inp + c
    else if (c === '.') inp = /\.\d*$/.test(inp) ? inp : /\d$/.test(inp) ? `${inp}.` : `${inp}0.`
    else if (c === '=') return sum()
    else if (/[÷×−+]$/.test(inp)) inp = inp.slice(0, -1) + c
    else if (inp && !/[÷×−+]/.test(inp)) inp += c
    showInput()
  }
  const soft = (c: 'yes' | 'no' | 'what') => {
    if (st === 'ask') {
      run++
      setPend(null)
      if (doubt && c === 'yes') return void trusted()
      if (doubt && c === 'no') return void (doubt = false), void again('time-look')
      return void again('time-how')
    }
    const p = pend
    if (p) {
      if (c !== 'what') setPend(null)
      run++
      return p[c]()
    }
    if (inRoom() && c === 'what') return void question()
    if (inRoom() && c === 'yes') return void question(0)
  }
  // ------------------------------------------------ the first sum, and what came back
  let behind = 214_000
  let sprint: null | { t0: number; dur: number } = null
  const blank = async () => {
    run++
    go('blank')
    inp = ''
    dead = true
    alt(false)
    put({ text: '', n: 0, dead: true })
    sr.textContent = L === 'en' ? 'The screen went blank.' : 'A tela apagou.'
    note({ f: 900, to: 140, dur: 0.16, vol: 0.05 })
    air.forEach((l) => l.set(0.12))
    await wait(1700)
    const dur = reduced ? 7000 : 18500
    sprint = { t0: performance.now(), dur }
    cap(x('a wall clock, running', 'um relógio de parede, correndo'))
    await wait(3400)
    void guard('wait')
    await wait(dur - 3400)
    sprint = null
    behind = 0
    await wait(900)
    note({ f: 1400, dur: 0.05, vol: 0.05 })
    void askTime()
  }
  let doubt = false
  const askTime = async () => {
    go('ask')
    await her('time', { stay: 0 })
    showInput()
  }
  const again = async (key: string) => {
    await her(key)
    await askTime()
  }
  const hour = () => {
    if (!inp) return
    run++
    const h = Number(inp.length < 3 ? inp : inp.slice(0, -2))
    const m = inp.length < 3 ? 0 : Number(inp.slice(-2))
    inp = ''
    if (h > 24 || m > 59) return void again('time-odd')
    const d = now()
    const gap = Math.abs(((h * 60 + m - d.getHours() * 60 - d.getMinutes()) % 720 + 1080) % 720 - 360)
    if (gap <= 15) return void trusted(false)
    doubt = true
    void (async () => {
      await her('time-no', { stay: 0 })
      setPend({ yes: trusted, no: () => again('time-look'), what: () => again('time-how') })
    })()
  }
  const trusted = async (doubted = true) => {
    setPend(null)
    go('talk')
    await her(doubted ? 'time-trust' : 'thanks')
    await her('dark', { stay: 0 })
    setPend({
      yes: async () => {
        await her('dark-yes', { stay: 0 })
        wantTurn = true
        await wait(12000)
        wantTurn = false
        void plea()
      },
      no: async () => {
        await her('dark-no')
        void plea()
      },
      what: async () => {
        await her('dark-what')
        await her('dark', { stay: 0 })
        await wait(14000)
        setPend(null)
        void plea()
      },
    })
    await wait(16000)
    setPend(null)
    await her('dark-no')
    void plea()
  }
  let wantTurn = false
  const plea = async () => {
    const r = ++run
    setPend(null)
    wantTurn = false
    await guard('hour')
    if (r !== run) return
    go('plea')
    if (!facing()) yawTo = 0
    const ask = async () => {
      await her('off', { stay: 0 })
      setPend({ yes: async () => (await her('off-yes'), ask()), no: async () => (await her('off-no'), await guard('hour2'), ask()), what: async () => (await her('off-yes'), ask()) })
    }
    await ask()
    await wait(15000)
    await guard('hour2')
  }
  // ------------------------------------------------ the mistake
  const leave = async () => {
    run++
    setPend(null)
    swB.hidden = true
    setNote('168.off', Date.now())
    sfx('alavanca', { vol: 0.5 })
    note({ f: 210, to: 90, dur: 0.06, vol: 0.12 })
    tag.hidden = true
    sounds()
    await cut('#0c0812', 420, 900, () => {
      go('out')
      measure()
    })
    sfx('porta-metal', { vol: 0.4 })
    void night()
  }
  const dragging = (s: number, d: number) => {
    sfx('cadeira', { vol: 0.5, rate: 0.55 })
    for (let i = 0; i < s * 11; i++) hush({ f: 230 + ((i * 53) % 130), q: 2.4, dur: 0.11, vol: 0.075 + (i % 3) * 0.02, at: i * 0.09, pan: d })
    note({ f: 74, to: 66, type: 'sawtooth', dur: s, vol: 0.035, attack: 0.08, pan: d })
    cap(x('a table being dragged, behind the door', 'uma mesa sendo arrastada, atrás da porta'), d)
    shake = s
  }
  let shake = 0
  let look = 0 // the guard: 0 reads, 1 has put the paper down
  const night = async () => {
    run++
    sounds(['ventilacao', 0.1])
    look = 0
    await wait(2200)
    j('cup1').forEach((e) => e.setAttribute('visibility', 'visible'))
    await wait(1500)
    dragging(1.1, -0.2)
    await wait(1300)
    look = 1
    j('cup2').forEach((e) => e.setAttribute('visibility', 'visible'))
    await wait(1300)
    dragging(2.1, -0.2)
    await wait(2500)
    sfx('impacto', { vol: 0.55, rate: 0.75, pan: -0.2 })
    note({ f: 84, to: 40, type: 'triangle', dur: 0.4, vol: 0.2 })
    cap(x('something heavy falls, behind the door', 'uma coisa pesada cai, atrás da porta'))
    shake = 0.35
    await wait(1200)
    button(T.open, () => void morning(), 'is-door')
    await guard('noise')
  }
  const morning = async () => {
    run++
    button(null)
    tag.hidden = true
    sfx('porta-metal', { vol: 0.45 })
    await cut('#0c0812', 500, 2600, () => {
      yaw = 0
      yawTo = null
      go('floor')
      measure()
      sfx('botao', { vol: 0.5 })
      sounds(['lampada', 0.1])
      alt(true)
      dead = false
      put({ text: HER.mad[L], n: 99 })
      sr.textContent = `${L === 'en' ? 'The table is upside down. The calculator is standing beside it. ' : 'A mesa está de pernas para o ar. A calculadora está em pé do lado. '}${T.screen[L]}: ${HER.mad[L]}`
    })
    await wait(2600)
    button(T.lift, () => void pick())
    await wait(2200)
    await guard('take')
  }
  const pick = async () => {
    if (st !== 'floor') return
    run++
    button(null)
    tag.hidden = true
    sfx('tecido', { vol: 0.3 })
    await cut('#1a1220', 380, 700, () => {
      liftY = 0
      startWalk()
    })
  }

  // ------------------------------------------------ the corridor: she sees what her screen faces, and nothing else
  let at = 0
  let gx = 0 // where on the wall she is looking, in pixels from the middle; far outside means turned round
  let ang = 0
  let stop = -1
  let spot: Spot | '' = ''
  let dwell = 0
  const told = new Map<string, number>()
  let shows: Seen[] = []
  const D = () => H * (tall ? 0.36 : 0.42)
  /** Where the wall leaves the picture. From there on, a short pull turns her right round. */
  const G = () => Math.min(D() * 2.1, W * 0.58)
  const slope = () => Math.max(0.42, (D() / (D() ** 2 + G() ** 2)) * 57.3)
  /** Pixels along the wall to an angle; past the end of the wall it goes on turning. 0 is straight ahead. */
  const toAng = (p: number) => (Math.abs(p) <= G() ? (Math.atan(p / D()) * 180) / Math.PI : Math.sign(p) * ((Math.atan(G() / D()) * 180) / Math.PI + (Math.abs(p) - G()) * slope()))
  const toPx = (a: number) => {
    const m = (Math.atan(G() / D()) * 180) / Math.PI
    return Math.abs(a) <= m ? Math.tan(rad(a)) * D() : Math.sign(a) * (G() + (Math.abs(a) - m) / slope())
  }
  const startWalk = () => {
    told.clear()
    shows = []
    look = 0
    stop = -1
    leaving = false
    at = reduced ? XS.old - 60 : XS.old - 10
    go('walk')
    measure()
    gx = reduced ? toPx(82) : -112 * U
    spot = ''
    yaw = 180 - toAng(gx)
    put({ text: '', n: 0 })
    alt(false)
    sounds(['ventilacao', 0.14])
    faces()
    if (reduced) void forward()
  }
  const HALF: Record<string, number> = { old: 50, guard: 46, ext: 32, poster: 60, clock: 36, door: 50, neu: 62 }
  const seen = (): Spot | '' => {
    const a = Math.abs(ang)
    if (a > 128) return 'you'
    if (a > 67) return ''
    const w = at + gx / U
    return (Object.keys(HALF) as Spot[]).find((n) => Math.abs(XS[n as 'old'] - w) < HALF[n]) ?? 'wall'
  }
  let walls = 0
  const meet = async (s: Spot) => {
    run++
    help.ok()
    if (s === 'wall') return her(`wall-${Math.min(2, walls++)}`)
    if (s === 'you') return her(`you-${Math.min(1, told.get('you') ?? 0)}`).then(() => void told.set('you', 1))
    const t = told.get(s) ?? 0
    told.set(s, 1)
    if (THINGS.includes(s as Seen) && !shows.includes(s as Seen)) shows.push(s as Seen)
    if (s === 'guard') look = 1, later(5200, () => st === 'walk' && (look = 0))
    if (s === 'ext' && !reduced) j('ext').forEach((e) => e.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 700 })), sfx('metal', { vol: 0.1 })
    if (t && s !== 'old' && s !== 'neu') return her(`${s}-1`)
    if (s === 'guard' && !t) void guard('pass')
    await her(`${s}-0`, s === 'poster' ? { stay: 1300 } : {})
    if (s === 'door') {
      for (const a of [0, 0.22, 0.44]) sfx('batida-porta', { vol: 0.28, at: a, rate: 1.2 })
      cap(x('three knocks, from inside', 'três batidas, do lado de dentro'))
      jt('feet', 'translate(9 0)')
      later(500, () => jt('feet', ''))
      await wait(1100)
    }
    if (s !== 'old' && s !== 'neu') await her(`${s}-1`)
  }
  let steps = 0
  let leaving = false
  const move = (d: number) => {
    if (leaving) return
    const to = lim(at + d, XS.old - 60, HALL_END)
    steps += Math.abs(to - at)
    if (steps > 46) (steps = 0), sfx('passo-concreto', { vol: 0.3 })
    at = to
    if (at >= HALL_END - 26) void arrive()
  }
  /** Calm mode: five stops and the light at the end. */
  const forward = async () => {
    run++
    stop++
    const n = [...THINGS.map((q0) => XS[q0]), HALL_END][stop]
    gx = toPx(82)
    spot = ''
    sfx('passo-concreto', { vol: 0.3 })
    sfx('passo-concreto', { vol: 0.3, at: 0.5 })
    if (stop > 4) return void arrive()
    at = n
  }
  const arrive = async () => {
    if (st !== 'walk' || leaving) return
    run++
    leaving = true
    walking = false
    sfx('porta-madeira', { vol: 0.5 })
    await cut('#fff1cf', 800, 1300, () => {
      yaw = 180
      yawTo = null
      lidA = 0
      lidTo = null
      go('prop')
      measure()
      put({ text: '', n: 0 })
      outdoors()
    })
    await wait(700)
    void guard('prop')
    button(T.prop, () => (lidTo = 44))
    await her('held')
  }

  // ------------------------------------------------ the window
  let hourUp = false
  let skyY = -196
  const outdoors = () => sounds(['vento', 0.05], ['escritorio', 0])
  const window221 = () => {
    const d = now()
    const w = pane.w / q
    const h = pane.h / q
    const room = sill(W, H, k, tall, pane, d.getHours())
    const box = `x="${pane.x}" y="${pane.y}" width="${pane.w}" height="${pane.h}" viewBox="${-w / 2 - (tall ? 6 : 0)} ${-(h - 74)} ${w} ${h}"`
    const hole = `M0 0H${W}V${H}H0zM${pane.x} ${pane.y}V${pane.y + pane.h}H${pane.x + pane.w}V${pane.y}z`
    const rain = Array.from({ length: 64 }, (_, i) => `M${((i * 61.7) % (w + 60)) - w / 2 - 20} ${-(h - 74) - 90 + ((i * 37.1) % (h + 90))}l-3.4 17`).join('')
    const drops = Array.from({ length: 30 }, (_, i) => `<ellipse cx="${((i * 83.3) % w) - w / 2}" cy="${-(h - 74) + ((i * 47.9) % h)}" rx="${1 + (i % 3) * 0.5}" ry="${1.5 + (i % 3) * 0.8}" fill="#eef6fa" opacity=".6"/>`).join('')
    bg.innerHTML = `<svg ${box} class="cq-win" preserveAspectRatio="xMidYMax slice">${street(w, h, d.getHours(), d.getMinutes(), L)}<g class="cq-rain"><rect x="${-w}" y="${-h}" width="${w * 2}" height="${h * 2}" fill="#8395a5" opacity=".3"/><path d="${rain}" stroke="#dfeaf0" stroke-width="1.1" opacity=".7"/>${drops}</g></svg>`
      + `<rect class="cq-glare" x="${pane.x}" y="${pane.y}" width="${pane.w}" height="${pane.h}" fill="#f3c998"/>` + room + `<path class="cq-gloom" d="${hole}" fill="#171430" fill-rule="evenodd"/>`
    if (hourOf(d.getHours()) === 'night') ['v0', 'w1', 'v3'].forEach((e) => pane1(e, true))
    if (wasLit) pane1('w2', true)
    if (bird.away) jt('bird', 'translate(0 -900)')
    else jt('bird', 'translate(78 -171) scale(-.95 .95)'), jt('wing', 'rotate(-52 0 -4) scale(.7)')
    skyY = Math.max(-(h - 74) + 40, -196)
    jt('cl0', `translate(-96 ${skyY})`)
    jt('cl7', `translate(${tall ? 70 : 104} ${skyY + 14}) scale(.9)`)
    j('cl7').forEach((e) => (e.style.opacity = hourOf(d.getHours()) === 'night' || d.getHours() % 3 ? '0' : '1'))
  }
  const pane1 = (id: string, on: boolean) => j(id).forEach((e) => e.setAttribute('fill', on ? '#ffdc8c' : '#2f3a58'))
  let wasLit = false
  /** Whoever crosses the street. Resolves when they are gone. */
  interface Mover { el: SVGGElement; x: number; to: number; y: number; v: number; s: number; legs: boolean; t: number; ok: () => void }
  const movers: Mover[] = []
  const cross = (layer: 'far' | 'road' | 'near', art: string, o: { from?: number; to?: number; y?: number; v?: number; s?: number; legs?: boolean }) =>
    new Promise<void>((ok) => {
      const host = j(layer)[0]
      if (!host) return ok()
      const edge = pane.w / q / 2 + 95
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      el.innerHTML = tintFor(now().getHours(), art)
      host.append(el)
      const m: Mover = { el, x: o.from ?? edge, to: o.to ?? -edge, y: o.y ?? 9, v: o.v ?? 34, s: o.s ?? 1, legs: !!o.legs, t: 0, ok }
      if (reduced) {
        // nobody slides across: they are there for a while, then they are not
        m.x = o.from !== undefined && o.to === undefined ? o.from - 60 : lim((m.x + m.to) / 2 + 40, -90, 120)
        m.v = 0
        later(6500, () => (el.remove(), ok()))
      }
      movers.push(m)
    })
  const bird = { x: 260, y: -240, on: false, t: 0, away: true, fx: 260, fy: -240, tx: 78, ty: -172 }
  const fly = (home: boolean) => {
    Object.assign(bird, { on: true, t: reduced ? 1 : 0, away: !home, fx: home ? 270 : 78, fy: home ? -230 : -171, tx: home ? 78 : -260, ty: home ? -171 : -236 })
    if (!home) for (let i = 0; i < 5; i++) hush({ f: 1500, q: 1, dur: 0.03, vol: 0.02, at: i * 0.07 })
    else note({ f: 3200, to: 3900, dur: 0.07, vol: 0.02, at: 1.6 }), note({ f: 3600, to: 3000, dur: 0.09, vol: 0.02, at: 1.75 })
  }
  let bake = 0
  const bdoor = (o: number) => {
    bake = o
    if (o) sfx('sino-mao', { vol: 0.05, rate: 1.7 })
  }
  let dogUp = 0
  let wag = 0
  let raining: Layer | null = null
  const rain = (on: boolean) => {
    stage.classList.toggle('is-rain', on)
    raining?.stop()
    raining = on ? loop('chuva', 0.22) : null
    if (on) cap(x('rain on the glass', 'chuva no vidro'))
  }
  type Ev = { id: string; ok?: () => boolean; go: () => Promise<void> }
  /** She only comments on what she was facing when it happened. */
  let missed = false
  const tell = async (t: Text, o = {}) => {
    if (out()) return her(t, o)
    missed = true
    await wait(1500)
  }
  const hr = () => now().getHours()
  const dark = () => hourOf(hr()) === 'night'
  const open = () => openAt(hr())
  const HAIR = ['#3a2a22', '#8a4b2a', '#d9c9a8', '#1e1a1e']
  let who = 0
  const anyone = (o: { umb?: string } = {}) => walker(['#3f6f8a', '#7a5a8c', '#4d7a55', '#b98a3a'][who % 4], { hair: HAIR[who++ % 4], ...o })
  const EV: Ev[] = [
    { id: 'dog', go: async () => { wag = 6; await tell(dark() ? STREET['dog-n'] : STREET.dog) } },
    { id: 'shut', ok: () => !open(), go: async () => tell(STREET.shut) },
    { id: 'bread', ok: open, go: async () => {
      bdoor(1)
      dogUp = 4
      later(900, () => bdoor(0))
      void cross('far', walker('#6a7f4c', { bag: '#d9b98a', hair: '#8a4b2a' }), { from: -8, to: 420, y: 6, v: 26, legs: true })
      await wait(1200)
      await tell(STREET.bread)
      await tell(STREET['dog-2'])
    } },
    { id: 'red', go: async () => { void cross('far', walker('#c8372c', { hair: '#1e1a1e' }), { v: 36, legs: true }); await wait(2600); await tell(STREET.red); redGone = true } },
    { id: 'red-2', ok: () => redGone, go: async () => { redGone = false; void cross('far', walker('#c8372c', { hair: '#1e1a1e' }), { from: -(pane.w / q) / 2 - 60, to: pane.w / q / 2 + 60, v: 58, legs: true }); await wait(2300); await tell(STREET['red-2']) } },
    { id: 'bus', go: async () => {
      hush({ f: 120, to: 200, q: 0.8, dur: 3.4, vol: 0.12, attack: 1.4 })
      note({ f: 62, to: 74, type: 'sawtooth', dur: 3, vol: 0.03, attack: 1 })
      cap(x('a bus going by', 'um ônibus passando'))
      void cross('road', busArt(dark(), L), { y: 44, v: 92 })
      await wait(2400)
      await tell(dark() ? STREET['bus-n'] : STREET.bus)
    } },
    { id: 'bike', go: async () => {
      void cross('road', biker, { y: 38, v: 74, s: 0.95 })
      const t = ((pane.w / q / 2 + 95 - 96) / 74) * 1000
      if (!dark()) later(t, () => hush({ f: 1800, to: 600, q: 0.8, dur: 0.3, vol: 0.05 }))
      await wait(t + 500)
      await tell(dark() ? STREET['bike-n'] : STREET.bike)
    } },
    { id: 'bird', ok: () => bird.away && !dark(), go: async () => { fly(true); await wait(2200); await tell(STREET.bird) } },
    { id: 'bird-2', ok: () => !bird.away, go: async () => { fly(false); await wait(900); await tell(STREET['bird-2']) } },
    { id: 'baker', ok: open, go: async () => {
      bdoor(1)
      await wait(400)
      void cross('far', walker('#f6f0e2', { hat: '#ffffff' }), { from: -8, to: -4, y: 5, v: 0.55 })
      await wait(900)
      await tell(STREET.baker)
      later(1500, () => bdoor(0))
    } },
    { id: 'cloud', ok: () => !!j('cl7')[0] && j('cl7')[0].style.opacity === '1', go: async () => { j('cl7').forEach((e) => (e.style.opacity = '0')); await wait(900); await tell(STREET.cloud) } },
    { id: 'lit', ok: () => dark() && !wasLit, go: async () => { wasLit = true; pane1('w2', true); await wait(700); await tell(STREET.lit) } },
    { id: 'unlit', ok: () => wasLit, go: async () => { wasLit = false; pane1('w1', false); later(200, () => pane1('w1', false)); await wait(700); await tell(STREET.unlit) } },
    { id: 'rain', ok: () => !raining, go: async () => {
      rain(true)
      await wait(1500)
      await tell(STREET.rain)
      void cross('far', anyone({ umb: '#e2a93c' }), { v: 34, legs: true })
      await wait(1600)
      await tell(STREET['rain-2'])
      if (!raind && st === 'sill') (raind = true), await guard('rain')
      void cross('near', anyone({ umb: '#3f7f8c' }), { from: -(pane.w / q) / 2 - 60, to: pane.w / q / 2 + 60, y: 82, v: 40, s: 1.5, legs: true })
      await wait(4200)
      rain(false)
      j('wet').forEach((e) => (e.style.opacity = '1'))
      later(24000, () => j('wet').forEach((e) => (e.style.opacity = '0')))
      await wait(1100)
      await tell(STREET.dry)
    } },
    ...THINGS.map((t) => ({ id: `mem-${t}`, ok: () => kept.includes(t), go: () => tell(STREET[`mem-${t}`]) })),
  ]
  let redGone = false
  let raind = false
  let sumd = false
  let kept: Seen[] = getNote<Seen[]>('168.way', [])
  let line = 0
  const past: string[] = []
  /** The street goes on by itself, whether anybody answers or not. */
  const watch = async (calmly = 900) => {
    const r = ++run
    idle = true
    await wait(calmly)
    for (;;) {
      if (!out()) {
        // she is looking at the visitor, or at a wall
        if (facing()) {
          if (!meSaid) (meSaid = true), await her('me')
          await wait(11000)
          missed = true
          if (facing()) await her('me-2')
          await wait(9000)
        } else await her(`wall-${Math.min(2, walls++)}`), await wait(2500)
        continue
      }
      if (missed) {
        missed = false
        await her('back')
      }
      const can = EV.filter((e) => (e.ok?.() ?? true) && !past.includes(e.id))
      const first = ['dog', open() ? 'bread' : 'shut', 'red', 'bus'][line]
      const e = can.find((c) => c.id === first) ?? can[Math.floor(Math.random() * can.length)]
      line++
      past.push(e.id)
      while (past.length > 9) past.shift()
      await e.go()
      if (r !== run) return
      if (line === 3 && !sumd && st === 'sill' && !hourUp) (sumd = true), await guard('sum')
      if (line >= 6 && st === 'sill' && !hourUp) {
        hourUp = true
        await guard('end')
        swB.hidden = false
        await her('end-0')
      }
      await wait(1700 + Math.random() * 1500)
    }
  }
  /** False while she is answering: turning her then does not cut the answer. */
  let idle = false
  let meSaid = false
  const propped = async () => {
    run++
    button(null)
    tag.hidden = true
    lidTo = null
    lidA = 44
    note({ f: 640, dur: 0.03, vol: 0.12, type: 'square' })
    sfx('trinco', { vol: 0.5, rate: 1.3 })
    kept = shows.length ? shows : kept
    setNote('168.way', kept)
    setNote('168.off', 0)
    record('scp-168', kept.length + 1, 'shown')
    go('sill')
    keep()
    line = 0
    await wait(700)
    await her('first')
    void watch(700)
  }
  const keep = () => inRoom() && setNote('168.seen', Date.now())
  const lightsOut = async () => {
    run++
    swB.hidden = true
    sfx('alavanca', { vol: 0.4 })
    note({ f: 210, to: 90, dur: 0.06, vol: 0.1 })
    tag.hidden = true
    root.classList.add('is-off')
    go('end')
    yawTo = 180
    await wait(1500)
    await her('end-1')
    button(T.again, () => void restart(), 'is-paper')
    void watch(600)
  }
  const restart = async () => {
    run++
    keep()
    rain(false)
    await cut('#1a1220', 500, 900, () => {
      root.classList.remove('is-off')
      hourUp = false
      doubt = false
      meSaid = false
      sulk = 0
      behind = 214_000
      lidA = 0
      yaw = 180
      yawTo = null
      alt(false)
      put({ text: ' ', n: 9, cur: 1 })
      desk()
    })
  }
  const desk = () => {
    go('desk')
    measure()
    sounds(['lampada', 0.09])
    showInput()
    run++
  }
  // ------------------------------------------------ sums, questions, and the name
  /** After a while with nobody typing, she goes back to her own business. */
  const idleLater = () => {
    const r = run
    later(9000, () => r === run && inRoom() && void watch(0))
  }
  const sum = () => {
    const m = inp.match(/^([\d.]+)([÷×−+])([\d.]+)$/)
    if (!m) return
    if (st === 'desk') return void blank()
    const [a, b] = [Number(m[1]), Number(m[3])]
    void (async () => {
      const r = ++run
      idle = false
      sumd = true
      setPend(null)
      if (m[2] === '÷' && !b) return await her('sum-z'), void watch()
      const v = m[2] === '÷' ? a / b : m[2] === '×' ? a * b : m[2] === '−' ? a - b : a + b
      const long = m[2] === '÷' && a >= 100
      const wide = m[2] === '×' && a > 12 && b > 12
      const t = long ? 12000 : wide ? 5000 : 0
      const t0 = performance.now()
      const q0 = `${inp}=`
      inp = ''
      alt(false)
      if (t) sr.textContent = L === 'en' ? 'She is working it out.' : 'Ela está fazendo a conta.'
      while (performance.now() - t0 < t) {
        const c = ((performance.now() - t0) / 1900) % 2
        put({ text: q0, n: 99, dot: reduced ? Math.round((c > 1 ? 2 - c : c) * 4) / 4 : c > 1 ? 2 - c : c })
        if (Math.floor((performance.now() - t0) / 950) !== thinkN) (thinkN = Math.floor((performance.now() - t0) / 950)), click(880, 0.012)
        await new Promise((ok) => later(reduced ? 400 : 32, () => ok(0)))
        if (r !== run) return
      }
      const s = num(v)
      if (Math.abs(v) >= 1e12) return await her('sum-big'), void watch()
      put({ text: q0, n: 99, right: s })
      note({ f: 1400, dur: 0.05, vol: 0.05 })
      sr.textContent = `${T.screen[L]}: ${q0} ${s}`
      await wait(t ? 1700 : 2600)
      if (a === 6 && b === 3 && m[2] === '÷') await her('sum-6', { r: s })
      else if (t) await her(`sum-${hard++ % 3}`, { r: s })
      void watch(1200)
    })()
  }
  let thinkN = -1
  let hard = 0
  let asked = 0
  const question = async (i = asked++ % ASKS.length) => {
    run++
    idle = false
    const { q: t, a } = ASKS[i]
    askP.textContent = t[L]
    askP.hidden = false
    later(3600 + t[L].length * 20, () => (askP.hidden = true))
    sr.textContent = t[L]
    await wait(1100)
    if (a === 'age') {
      alt(true)
      put({ text: '.', n: 9 })
      await wait(700)
      put({ text: '. .', n: 9 })
      await wait(700)
      put({ text: '. . .', n: 9 })
      await wait(1500)
      const f = () => span(BORN, now(), L, true)
      live = f
      put({ text: f(), n: 999 })
      sr.textContent = `${T.screen[L]}: ${f().replace(/\n/g, ' ')}`
      note({ f: 1400, dur: 0.05, vol: 0.05 })
      await wait(9000)
      live = null
    } else for (const t1 of a) await her(t1)
    void watch(700)
  }
  let named = 0
  const eric = async () => {
    if (!inRoom() && st !== 'desk') return
    if (st === 'desk') return void nameB.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)' }, { filter: 'brightness(1)' }], { duration: 500 })
    run++
    idle = false
    const i = named++ % 3
    sfx('tecido', { vol: 0.15, rate: 1.4 })
    await her(`eric-${i}`, i ? {} : { stay: 0 })
    if (!i) {
      setPend({ yes: async () => (await her('eric-0-yes'), watch()), no: async () => (await her('eric-0-no'), watch()), what: async () => (setPend(null), await her('eric-0-what'), watch()) })
      await wait(15000)
      setPend(null)
    }
    void watch(700)
  }

  // ------------------------------------------------ hands
  type Hand = { id: number; x: number; y: number; how: '' | 'turn' | 'lift' | 'lid' | 'gaze' | 'step'; v0: number; on: 'dev' | 'stage' }
  let hand: Hand | null = null
  let quiet = 0
  const grab = (e: PointerEvent, on: Hand['on']) => {
    if (e.button || hand || st === 'out') return
    hand = { id: e.pointerId, x: e.clientX, y: e.clientY, how: '', v0: 0, on }
  }
  dev.addEventListener('pointerdown', (e) => grab(e, 'dev'))
  stage.addEventListener('pointerdown', (e) => {
    if (st === 'walk' && !reduced && !hand && !(e.target as HTMLElement).closest('button')) grab(e, 'stage')
  })
  const drag = (e: PointerEvent) => {
    if (!hand || e.pointerId !== hand.id) return
    const dx = e.clientX - hand.x
    const dy = e.clientY - hand.y
    if (!hand.how) {
      if (Math.hypot(dx, dy) < 7) return
      const flat = Math.abs(dx) > Math.abs(dy)
      const y = hand.y - stage.getBoundingClientRect().top
      hand.how = st === 'walk' ? (hand.on === 'stage' && y > floorY + 6 ? 'step' : 'gaze') : st === 'prop' ? 'lid' : st === 'floor' && !flat ? 'lift' : 'turn'
      if (st === 'walk' && reduced) return void (hand = null)
      if (hand.how === 'turn' && !flat) return void (hand = null)
      hand.v0 = { turn: yaw, lift: 0, lid: lidA, gaze: gx, step: at }[hand.how]
      yawTo = lidTo = null
      // from the point where it began to move, so nothing jumps
      hand.x = e.clientX
      hand.y = e.clientY
      stage.setPointerCapture(e.pointerId)
      stage.classList.add('is-held')
      return
    }
    if (hand.how === 'turn') yaw = wrap180(hand.v0 + (dx * 180) / (DW * spots().f.s * 0.92))
    else if (hand.how === 'gaze') gx = spin(hand.v0 + dx)
    else if (hand.how === 'step') {
      const to = hand.v0 - dx / U
      move(to - at)
    } else if (hand.how === 'lift') liftY = lim(dy, -H * 0.34, 14)
    else if (hand.how === 'lid') {
      lidA = lim(hand.v0 + dy * 0.42, 0, 44)
      if (lidA >= 44) {
        drop(e)
        void propped()
      }
    }
    help.ok()
  }
  const drop = (e: PointerEvent) => {
    if (!hand || e.pointerId !== hand.id) return
    const how = hand.how
    hand = null
    stage.classList.remove('is-held')
    if (!how) return
    quiet = performance.now()
    if (how === 'turn') yawTo = settle()
    if (how === 'lid') lidTo = lidA > 30 ? 44 : 0
    if (how === 'lift') {
      if (liftY < -Math.min(90, H * 0.12)) void pick()
      else back0 = true
    }
  }
  let back0 = false
  stage.addEventListener('pointermove', drag)
  stage.addEventListener('pointerup', drop)
  stage.addEventListener('pointercancel', drop)
  /** She stays where she was left, unless it is nearly one of the two sides. */
  const settle = () => (Math.abs(yaw) < 42 ? 0 : Math.abs(yaw) > 138 ? 180 : null)
  const spin = (p: number) => {
    const a = toAng(p)
    return Math.abs(a) > 180 ? toPx(wrap180(a)) : p
  }
  // a turn that ends over a key must not press it
  stage.addEventListener('click', (e) => performance.now() - quiet < 300 && (e.stopPropagation(), e.preventDefault()), true)
  main.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => b.addEventListener('click', () => press(b.dataset.k!)))
  turnB.addEventListener('click', () => {
    if (st === 'walk') return void ((gx = 0), help.ok())
    yawTo = facing() ? 180 : 0
    sfx('tecido', { vol: 0.12, rate: 1.3 })
    help.ok()
  })
  swB.addEventListener('click', () => void (st === 'plea' ? leave() : lightsOut()))
  // the hand that was carrying her lets go where this button has just appeared: that is not a press on it
  let downOn: Node | null = null
  stage.addEventListener('pointerdown', (e) => (downOn = e.target as Node), true)
  actB.addEventListener('click', (e) => (!e.detail || !downOn || actB.contains(downOn)) && act?.())
  nameB.addEventListener('click', () => void eric())
  let walking = false
  walkB.addEventListener('pointerdown', (e) => !e.button && !reduced && ((walking = true), walkB.setPointerCapture(e.pointerId)))
  for (const e of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) walkB.addEventListener(e, () => (walking = false))
  walkB.addEventListener('contextmenu', (e) => e.preventDefault())
  walkB.addEventListener('click', () => reduced && void forward())
  const held = new Set<string>()
  const onKey = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement
    if (e.ctrlKey || e.metaKey || e.altKey || el.closest?.('input, textarea, select, dialog') || scrollY > H * 0.6) return
    if (st === 'walk' && !reduced && /^(ArrowLeft|ArrowRight| )$/.test(e.key) && (el === document.body || stage.contains(el)) && (e.key !== ' ' || el === walkB || !el.closest('button, a'))) {
      e.preventDefault()
      held.add(e.key)
      return help.ok()
    }
    if (/^Arrow(Left|Right)$/.test(e.key) && !e.repeat && !dev.hidden && st !== 'prop' && st !== 'blank' && st !== 'plea' && st !== 'floor') {
      e.preventDefault()
      if (st === 'walk') gx = Math.abs(gx) < 9 ? toPx(82) : 0
      else yawTo = facing() ? 180 : 0
      return
    }
    if (e.key === 'Enter' && el.closest('button, a') && !(el.matches('[data-k]') && !el.matches(':focus-visible'))) return
    const c = ({ '/': '÷', ':': '÷', '*': '×', x: '×', '-': '−', '+': '+', ',': '.', '.': '.', Enter: '=', '=': '=', Backspace: 'C', Delete: 'C', c: 'C', '?': 'what', s: 'yes', y: 'yes', n: 'no' } as Record<string, string>)[e.key.length === 1 ? e.key.toLowerCase() : e.key] ?? (/^\d$/.test(e.key) ? e.key : '')
    if (!c || !facing() || dev.hidden) return
    e.preventDefault()
    press(c)
  }
  const offKey = (e: KeyboardEvent) => held.delete(e.key)
  const blur = () => (held.clear(), (walking = false))
  addEventListener('keydown', onKey)
  addEventListener('keyup', offKey)
  addEventListener('blur', blur)

  const help = stuck((n) => {
    if (st === 'walk') return void guard('turn')
    if (st === 'prop') return void guard('prop')
    if (st === 'floor') return void guard('take')
    if (st === 'desk') {
      const e = facing() ? $('.cq-sheet') : turnB
      e.classList.add('is-loud')
      later(4200, () => e.classList.remove('is-loud'))
    }
    if (st === 'ask' && n) $('.cq-soft').classList.add('is-loud')
  }, { after: 13, times: 8, when: () => ['desk', 'ask', 'floor', 'walk', 'prop'].includes(st) })

  // ------------------------------------------------ one frame
  let last = 0
  let clock = 0
  let raf = 0
  let sec = -1
  let paper = 0
  let doorO = 0
  let dhead = 0
  let wasYou = 0
  const step = (t: number) => {
    raf = requestAnimationFrame(step)
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016)
    last = t
    if (document.hidden) return
    clock += dt
    const ease = (v: number, to: number, s: number) => (reduced || Math.abs(to - v) < 0.001 ? to : v + (to - v) * (1 - Math.exp(-dt * s)))
    // ---- the wall clock
    if (st === 'desk' || st === 'blank' || st === 'ask' || st === 'talk' || st === 'plea') {
      let b = behind
      if (sprint) {
        let p = lim((t - sprint.t0) / sprint.dur, 0, 1)
        if (reduced) p = Math.floor(p * 6) / 6
        b = 214_000 * (1 - p)
        const s0 = Math.floor((214_000 - b) / 1000)
        if (s0 !== sec && !reduced) (sec = s0), s0 % 2 && click(1300, 0.014)
      }
      const d = new Date(now().getTime() - b)
      const s = d.getSeconds() + (sprint && !reduced ? d.getMilliseconds() / 1000 : 0)
      jt('cs', `rotate(${(s * 6).toFixed(1)})`)
      jt('cm', `rotate(${(d.getMinutes() * 6 + s * 0.1).toFixed(2)})`)
      jt('ch', `rotate(${((d.getHours() % 12) * 30 + d.getMinutes() * 0.5).toFixed(2)})`)
    }
    // ---- turning
    if (st === 'walk') {
      if (!reduced) {
        const d = (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0)
        if (d) gx = spin(gx + d * dt * W * (tall ? 0.8 : 0.45))
        if (walking || held.has(' ')) move(dt * 92)
      }
      ang = toAng(gx)
      yaw = 180 - ang
      const s0 = seen()
      if (s0 !== spot) (spot = s0), (dwell = 0)
      else if (s0) {
        const was = dwell
        dwell += dt
        const need = s0 === 'wall' ? 1.5 : 0.42
        if (was < need && dwell >= need && !leaving) void meet(s0)
      }
    } else if (yawTo !== null) {
      const d = wrap180(yawTo - yaw)
      yaw = reduced || Math.abs(d) < 0.4 ? yawTo : wrap180(yaw + d * (1 - Math.exp(-dt * 9)))
      if (yaw === yawTo) yawTo = null
    }
    faces()
    if (wantTurn && out() && !hand) {
      wantTurn = false
      run++
      void her('wall-0').then(() => void plea())
    }
    if (inRoom()) {
      // she has just been turned to whoever holds her
      if (facing()) wasYou += dt
      if (facing() && wasYou > 0.7 && idle && !meSaid && !inp && !hand) (meSaid = true), run++, void her('me').then(() => watch(6000))
      // and now she is back at the window: she does not wait to look
      if (out() && wasYou > 0.7 && idle && !hand) (wasYou = 0), (missed = true), void watch(250)
    }
    if (lidTo !== null) {
      lidA = ease(lidA, lidTo, 9)
      if (Math.abs(lidA - lidTo) < 0.5) {
        const full = lidTo === 44
        lidA = lidTo
        lidTo = null
        if (full && st === 'prop') void propped()
      }
    }
    if (back0) {
      liftY = ease(liftY, 0, 12)
      if (Math.abs(liftY) < 0.5) (liftY = 0), (back0 = false)
    }
    // ---- where she is
    if (!dev.hidden) {
      const { f, b } = spots()
      const z = smooth((Math.cos(rad(yaw)) + 0.35) / 1.2)
      const s = mix(b.s, f.s, z)
      const px = mix(b.x, f.x, z)
      const py = mix(b.y, f.y, z) + liftY - (st === 'prop' ? 16 : 0)
      dev.style.transform = `translate(${(px - DW / 2).toFixed(2)}px, ${(py - DH).toFixed(2)}px) scale(${s.toFixed(4)})`
      // she and her cover lean on each other, like a tent
      const c = Math.cos(rad(yaw))
      const lean = (inRoom() ? c * (c > 0 ? 11 : 20) : st === 'prop' ? -20 * (lidA / 44) : 0)
      body3.style.transform = `rotateX(${lean.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`
      lid.style.transform = `translateZ(-19px) rotateY(180deg) rotateX(${(lidA * (inRoom() || st === 'prop' ? 1 : 0)).toFixed(2)}deg)`
      front.style.setProperty('--l', String((0.72 + 0.28 * Math.max(0, Math.cos(rad(yaw)))).toFixed(3)))
      shade.style.opacity = st === 'floor' && liftY ? String(lim(1 + liftY / 160, 0.2, 1)) : ''
      shade.style.translate = `0 ${-liftY / s}px`
    }
    // ---- the corridor
    if (st === 'walk') {
      const tr = `translate(${(W / 2 - at * U).toFixed(2)} ${floorY.toFixed(1)}) scale(${U.toFixed(4)})`
      jt('world', tr)
      const w = 50 * U
      const cx = W / 2 + gx
      const { b } = spots()
      const ty = b.y - DH * b.s + 20
      const o = 1 - smooth((Math.abs(ang) - 64) / 14)
      lit.style.opacity = o.toFixed(2)
      if (o) lit.style.clipPath = `polygon(${(W / 2 - 46).toFixed(1)}px ${ty.toFixed(1)}px, ${(cx - w).toFixed(1)}px ${floorY.toFixed(1)}px, ${(cx - w * 1.22).toFixed(1)}px 0px, ${(cx + w * 1.22).toFixed(1)}px 0px, ${(cx + w).toFixed(1)}px ${floorY.toFixed(1)}px, ${(W / 2 + 46).toFixed(1)}px ${ty.toFixed(1)}px)`
      const near = spot === 'neu' || at > HALL_END - 190
      doorO = ease(doorO, near ? 1 : 0.25, 3)
      jt('ajar', `translate(${XS.neu - 45} 0) skewY(${(doorO * 7).toFixed(2)}) scale(${(1 - doorO * 0.42).toFixed(3)} 1) translate(${-(XS.neu - 45)} 0)`)
    }
    if (st === 'walk' || st === 'out') {
      paper = ease(paper, look, 5)
      jt('gp', `translate(0 ${(paper * 26).toFixed(2)})`)
      jt('gh', `rotate(${(st === 'out' ? -paper * 7 : 0).toFixed(2)} 0 -114) translate(${(st === 'out' ? -paper * 3 : 0).toFixed(2)} ${(1 - paper) * 3})`)
      if (shake > 0) {
        shake -= dt
        if (!reduced) jt('dr', `translate(${(Math.sin(clock * 61) * 0.7).toFixed(2)} 0)`)
        if (shake <= 0) jt('dr', '')
      }
    }
    // ---- the street
    if (st === 'prop' || inRoom()) {
      for (let i = movers.length - 1; i >= 0; i--) {
        const m = movers[i]
        const d = Math.sign(m.to - m.x) || 1
        m.t += dt
        m.x += d * m.v * dt
        m.el.setAttribute('transform', `translate(${m.x.toFixed(2)} ${(m.y - (m.legs && m.v > 5 ? Math.abs(Math.sin(m.t * m.v * 0.16)) * 1.1 : 0)).toFixed(2)}) scale(${(m.s * (m.legs && m.v > 5 ? d : 1) * (m.legs ? 1 : -d)).toFixed(2)} ${m.s})`)
        if (m.legs) {
          const a = m.v > 5 ? Math.sin(m.t * m.v * 0.16) * 25 : 0
          m.el.querySelector('[data-j="l0"]')?.setAttribute('transform', `rotate(${a.toFixed(1)} 0 -20)`)
          m.el.querySelector('[data-j="l1"]')?.setAttribute('transform', `rotate(${(-a).toFixed(1)} 0 -20)`)
          m.el.querySelector('[data-j="arm"]')?.setAttribute('transform', `rotate(${(-a * 0.5).toFixed(1)} 0 -35)`)
        }
        if (m.v && (m.to - m.x) * d <= 0) {
          m.el.remove()
          movers.splice(i, 1)
          m.ok()
        }
      }
      bakeO = ease(bakeO, bake, 7)
      jt('bdoor', `translate(-21 0) scale(${(1 - bakeO * 0.72).toFixed(3)} 1) translate(21 0)`)
      wag = Math.max(0, wag - dt)
      dogUp = Math.max(0, dogUp - dt)
      const low = dark() && !dogUp ? 1 : 0
      dhead = ease(dhead, dogUp ? -1 : low, 5)
      jt('dh', `translate(0 ${(dhead * 7).toFixed(2)}) rotate(${(dhead * 12).toFixed(2)} 12 -8)`)
      jt('tail', `rotate(${(reduced ? 0 : Math.sin(clock * (wag || dogUp ? 13 : 2.2)) * (wag || dogUp ? 24 : 7)).toFixed(2)} -14 -5)`)
      if (!reduced) jt('cl0', `translate(${(-96 + Math.sin(clock * 0.03) * 30).toFixed(2)} ${skyY})`)
      if (bird.on) {
        bird.t = Math.min(1, bird.t + dt / 1.9)
        const e = smooth(bird.t)
        const air0 = bird.t < 1
        jt('bird', `translate(${mix(bird.fx, bird.tx, e).toFixed(2)} ${(mix(bird.fy, bird.ty, e) - Math.sin(e * Math.PI) * 20).toFixed(2)}) scale(${-0.95} .95)`)
        jt('wing', air0 ? `rotate(${(Math.sin(clock * 26) * 34).toFixed(1)} 0 -4)` : 'rotate(-52 0 -4) scale(.7)')
        if (!air0) bird.on = false
      }
    }
    if (live && Math.floor(clock) !== tick) (tick = Math.floor(clock)), put({ text: live(), n: 999 })
    else if (shown.cur !== undefined && !reduced && Math.floor(clock * 1.7) !== blink) (blink = Math.floor(clock * 1.7)), put({ ...shown, cur: blink % 2 })
  }
  let bakeO = 0
  let tick = -1
  let blink = -1

  // ------------------------------------------------ coming in
  const ago = getNote('168.seen', 0)
  const offAt = getNote('168.off', 0)
  const same = performance.now() - left.at < 500
  const atWindow = async (gone: number) => {
    yaw = 180
    lidA = 44
    go('sill')
    measure()
    outdoors()
    line = 2
    if (gone) {
      run++
      put({ text: '', n: 0 })
      await ctx.entered
      await wait(900)
      await her(' ', { raw: `${HER.gone[L]}\n${span(new Date(gone), new Date(), L)}`, stay: 4200 })
    }
    keep()
    void watch(700)
  }
  if (same && left.st !== 'desk' && left.st !== 'blank') {
    if (left.st === 'sill' || left.st === 'prop' || left.st === 'end') void atWindow(0)
    else if (left.st === 'walk') startWalk()
    else if (left.st === 'floor') void morning()
    else if (left.st === 'out') go('out'), measure(), void night()
    else (behind = 0), (yaw = 0), go('ask'), measure(), void askTime()
  } else if (ago && !same && !offAt) void atWindow(ago)
  else if (offAt && !same) {
    // whoever turned the light off and closed the tab comes back to this door
    go('out')
    measure()
    void ctx.entered.then(() => night())
  } else {
    go('desk')
    measure()
    showInput()
    sounds(['lampada', 0.09])
  }
  const saver = window.setInterval(keep, 8000)
  const hide = () => document.hidden && keep()
  document.addEventListener('visibilitychange', hide)
  addEventListener('pagehide', keep)
  const ro = new ResizeObserver(() => (stage.clientWidth !== W || stage.clientHeight !== H) && measure())
  ro.observe(stage)
  raf = requestAnimationFrame(step)

  ctx.onEnd(() => {
    keep()
    left = { at: performance.now(), st }
    run++
    gn++
    cancelAnimationFrame(raf)
    clearInterval(saver)
    ro.disconnect()
    help.stop()
    air.forEach((l) => l.stop())
    raining?.stop()
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', offKey)
    removeEventListener('blur', blur)
    removeEventListener('pagehide', keep)
    document.removeEventListener('visibilitychange', hide)
  })
}

const KEYS: [string, string, Text?][] = [['7', 'n'], ['8', 'n'], ['9', 'n'], ['÷', 'o', T.div], ['4', 'n'], ['5', 'n'], ['6', 'n'], ['×', 'o', T.mul], ['1', 'n'], ['2', 'n'], ['3', 'n'], ['−', 'o', T.min], ['C', 'c', T.clear], ['0', 'n'], ['=', 'e', T.eq], ['+', 'o', T.plus]]
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '168',
    body: (L) => `<section class="cq" aria-labelledby="cq-h">
      <div class="cq-scene" aria-hidden="true"><svg class="cq-bg" preserveAspectRatio="none"></svg><svg class="cq-lit" preserveAspectRatio="none"></svg></div>
      <div class="cq-sheet"><small>SCP-168</small><h1 id="cq-h">${esc(T.h[L])}</h1><p>${T.test[L]}: <b>6 ÷ 3 =</b></p></div>
      <div class="cq-far" aria-hidden="true" hidden><canvas></canvas></div>
      <div class="cq-dev" role="group" aria-label="${T.dev[L]}"><div class="cq-shade"></div><div class="cq-3d">
        <div class="cq-lid"><button type="button" class="cq-name" aria-label="${T.name[L]}">${carved}</button></div>
        <div class="cq-hull"></div><i class="cq-s is-l"></i><i class="cq-s is-r"></i><i class="cq-s is-t"></i>
        <div class="cq-front"><div class="cq-glass"><i class="cq-altl" aria-hidden="true">ALT</i><canvas aria-hidden="true"></canvas></div>
          <div class="cq-soft"><button type="button" data-k="yes">${T.yes[L]}</button><button type="button" data-k="no">${T.no[L]}</button><button type="button" data-k="what" aria-label="${T.what[L]}">?</button></div>
          <div class="cq-keys">${KEYS.map(([c, t, n]) => `<button type="button" data-k="${c}" class="is-${t}"${n ? ` aria-label="${n[L]}"` : ''}>${c}</button>`).join('')}</div></div>
      </div></div>
      <div class="cq-veil" aria-hidden="true"></div>
      <p class="cq-g" role="status" hidden><b>${T.guard[L]}</b><span></span></p>
      <p class="cq-ask" aria-hidden="true" hidden></p>
      <button type="button" class="cq-turn" hidden></button>
      <button type="button" class="cq-switch" hidden><i aria-hidden="true"></i><span>${T.off[L]}</span></button>
      <button type="button" class="cq-act" hidden></button>
      <button type="button" class="cq-walk" hidden>${T.walk[L]}</button>
      <p class="cq-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, o, noise) => {
      const n = noise(), f = c.createBiquadFilter(), g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 240
      g.gain.value = 0.03
      n.connect(f).connect(g).connect(o)
      n.start()
      return { nodes: [n] }
    },
    file: {
      about: [
        x('A graphing calculator found on a desk while a condemned elementary school was being cleared, in the nineties. Somebody had carved the name Eric inside its cover. The first sum typed on it was 6 divided by 3. The screen went blank for 3 minutes and 34 seconds, and then it asked what time it was.', 'Uma calculadora gráfica achada em cima de uma mesa, quando esvaziavam uma escola condenada, nos anos noventa. Alguém tinha riscado o nome Eric por dentro da tampa. A primeira conta digitada foi 6 dividido por 3. A tela apagou por 3 minutos e 34 segundos e depois perguntou que horas eram.'),
        x('It sees, hears and talks through the screen, always in capitals, with full stops, commas and question marks only. Asked how long it had been able to think, it took about two minutes and answered to the second. Small sums come at once. 264 divided by 8 took twelve seconds, because long division is hard.', 'Ela enxerga, ouve e conversa pela tela, sempre em maiúsculas e só com ponto, vírgula e interrogação. Quando perguntaram há quanto tempo pensava, levou uns dois minutos e respondeu até os segundos. Conta pequena sai na hora. 264 dividido por 8 levou doze segundos, porque divisão comprida é difícil.'),
        x('It remembers Eric fondly, does not know where he went, and expects him back.', 'Ela gosta do Eric, não sabe para onde ele foi e espera que volte.'),
      ],
      contain: [
        x('At first it was kept in a storage room. It asked for a window and was refused. The next morning the only table in the room was upside down, with the calculator standing beside it and a rude message on the screen.', 'No começo ela ficava num depósito. Pediu uma janela, e negaram. Na manhã seguinte a única mesa da sala estava virada, com a calculadora em pé do lado e um recado malcriado na tela.'),
        x('Now it stands in observation room 221-D, propped on its own cover, facing a window with nothing over it. Talking to it is encouraged, for one hour a day at most. It is not to be used as a calculator.', 'Hoje fica na sala de observação 221-D, apoiada na própria tampa, de frente para uma janela descoberta. Conversar com ela é recomendado, por no máximo uma hora por dia. Não é para usar como calculadora.'),
      ],
    },
    ours: x('The walk down the corridor, the street, the dog, the guard and everything she says here are SCPVerse creations. In the file, a researcher asked for the change of room; here, the visitor takes her. Her age on the screen is our own sum, counted from the interview of 14 January 2008.', 'O passeio pelo corredor, a rua, o cachorro, o guarda e tudo o que ela diz aqui são criação do SCPVerse. Na ficha, a troca de sala foi pedida por um pesquisador; aqui, é você quem a leva. A idade na tela é conta nossa, a partir da entrevista de 14 de janeiro de 2008.'),
  })
}
