// SCP-120: a pink paddling pool that takes one person at a time to the next of eleven places. The visitor looks down at
// their own yellow boots, fills a backpack and steps over the edge. Over 37.8 kilos the light is only a floor; under it,
// it lets go. Colour says where, order says which, and five of the eleven are black: a person had to go there for the
// pool to move on. The visitor finds the cups first, and then finds her.
import './scp120.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { best, record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { floor, geo, type Geo } from './scp120-pool'
import { bag, BOOT, DIAL, item, needle, SHOE, weigh } from './scp120-things'
import { place } from './scp120-places'
import { ABOUT, ASK, AT, CONTAIN, HERE, ITEMS, LIMIT, NEEDS, OURS, RING, SAY, T, WHO, type Item, type Place, type Say, type Who } from './scp120-lines'

const ROUTE: (Place | 8)[] = [1, 2, 4, 6, 7, 8, 9]
const CUPS = [0, 0, 1, 2, 2, 3, 3]
interface State { i: number; at: 'pool' | 'place' | 'moon' | 'two'; pack: Item[]; ok: boolean; went: boolean; told: Say[] }
const fresh = (): State => ({ i: 0, at: 'pool', pack: [], ok: false, went: false, told: [] })
const load = (): State => {
  const k = getNote<Partial<State> | null>('120.trip', null)
  if (!k || typeof k.i !== 'number' || !ROUTE[k.i]) return fresh()
  const list = Array.isArray(k.pack) ? k.pack.filter((q) => ITEMS.some((n) => n.k === q)) : []
  return { i: k.i, at: (['pool', 'place', 'moon', 'two'] as const).find((q) => q === k.at) ?? 'pool', pack: list, ok: !!k.ok, went: !!k.went, told: Array.isArray(k.told) ? k.told : [] }
}

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.pd')
  const floorS = $<SVGSVGElement>('.pd-floor')
  const legs = $<SVGSVGElement>('.pd-legs')
  const liq = $('.pd-liq')
  const boots = [...main.querySelectorAll<HTMLButtonElement>('.pd-boot')]
  const soles = [...main.querySelectorAll<HTMLElement>('.pd-sole')]
  const shoes = [...main.querySelectorAll<HTMLElement>('.pd-shoe')]
  const dial = $('.pd-dial')
  const bagB = $<HTMLButtonElement>('.pd-bag')
  const ask = $('.pd-ask')
  const shelf = $('.pd-shelf')
  const stepB = $<HTMLButtonElement>('.pd-step')
  const sayP = $('.pd-say')
  const over = $('.pd-place')
  const art = $('.pd-art')
  const backB = $<HTMLButtonElement>('.pd-back')
  const iris = $('.pd-iris')
  const endBox = $('.pd-end')
  const sr = $('.pd-sr')
  const tm = new Time()
  const S = load()
  const keep = () => setNote('120.trip', { ...S })
  const here = () => ROUTE[S.i]
  let o: Geo = geo(stage.clientWidth, stage.clientHeight)
  let busy = false
  let air: Layer | null = null

  // ------------------------------------------------ voices
  let talk = 0
  const speak = async (who: Who, k: Say) => {
    const me = ++talk
    sayP.innerHTML = `<span><b>${esc(WHO[who][L])}</b> ${esc(SAY[k][L])}</span>`
    sayP.classList.add('is-on')
    const v = await voice(`120.${k}`, { through: who === 'cap' ? 'radio' : 'dry', pan: who === 'orange' ? 0.35 : 0 })
    if (tm.dead) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 300 : 900 + SAY[k][L].length * 42)
    return void (me === talk)
  }
  const say = (who: Who, k: Say) => tm.also(speak(who, k))
  const once = (who: Who, k: Say) => {
    if (S.told.includes(k)) return
    S.told.push(k)
    say(who, k)
  }
  const quiet = () => (talk++, sayP.classList.remove('is-on'))

  // ------------------------------------------------ feet: 0 at home, 1 in the light
  type Pt = { x: number; y: number }
  const home = (b: number): Pt => ({ x: o.cx + (b ? 5 : -5 - o.bw), y: o.by })
  const inside = (b: number): Pt => ({ x: o.cx + (b ? o.r * 0.1 : -o.r * 0.1 - o.bw), y: o.cy + o.r * (o.tall ? 0.02 : 0.08) })
  const pos: Pt[] = [home(0), home(1)]
  const inb = [false, false]
  const her = [1, 0]
  let hold = false
  const mix = (a: number, b: number, k: number) => a + (b - a) * k
  const herAt = (b: number, k: number): Pt => ({ x: mix(o.cx + o.R + (o.tall ? 2 : 14), o.cx + o.r * 0.4, k), y: o.cy - o.r * 0.32 + (b ? o.bw * 1.12 : 0) })
  const leg = (a: Pt, b: Pt, w: number, c: string, d: string) => (Math.hypot(a.x - b.x, a.y - b.y) < 6 ? '' : `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${d}" stroke-width="${w}"/><path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${c}" stroke-width="${w * 0.8}"/>`)
  const drawFeet = () => {
    let s = ''
    boots.forEach((el, b) => {
      el.style.transform = `translate(${pos[b].x}px, ${pos[b].y}px)`
      const h = home(b)
      s += leg({ x: h.x + o.bw / 2, y: h.y + o.bh * 0.76 }, { x: pos[b].x + o.bw / 2, y: pos[b].y + o.bh * 0.76 }, o.bw * 0.66, '#3d6270', '#2c4a55')
    })
    if (here() === 8 && S.at !== 'place') {
      // she is taller than the picture: shoulders, hair, and the legs that come out from under them
      const go = Math.max(0, her[0] + her[1] - 1) * o.R * 0.72
      const cuff = o.bh * 0.72
      shoes.forEach((el, b) => {
        const q = herAt(b, her[b])
        el.style.transform = `translate(${q.x}px, ${q.y}px)`
        s += leg({ x: herAt(b, 0).x + cuff + o.bh * 0.4 - go, y: herAt(b, 0).y + o.bw / 2 }, { x: q.x + cuff, y: q.y + o.bw / 2 }, o.bw * 0.7, '#ee7a22', '#b4500f')
      })
      const x = herAt(0, 0).x + cuff + o.bh * 0.46 - go
      const y = herAt(0, 0).y + o.bw * 1.06
      const u = o.bw
      s += `<g transform="translate(${x} ${y}) scale(${u / 60})"><ellipse cx="6" cy="8" rx="52" ry="96" fill="rgb(44 32 40 / 0.3)"/><path d="M-6 -78Q-60 -92 -76 -58Q-84 -40 -66 -32M-6 78Q-60 92 -76 58Q-84 40 -66 32" fill="none" stroke="#b4500f" stroke-width="32"/><path d="M-6 -78Q-60 -92 -76 -58M-6 78Q-60 92 -76 58" fill="none" stroke="#ee7a22" stroke-width="26"/><circle cx="-68" cy="-34" r="13" fill="#a86a48"/><circle cx="-68" cy="34" r="13" fill="#a86a48"/><ellipse rx="46" ry="92" fill="#b4500f"/><ellipse rx="41" ry="87" fill="#ee7a22"/><path d="M-6 -30Q18 0 -6 30" fill="none" stroke="#b4500f" stroke-width="4"/><ellipse cx="-14" cy="0" rx="36" ry="32" fill="#2b1c18"/><path d="M-40 -6Q-14 -20 14 -12M-42 8Q-14 18 14 10" fill="none" stroke="#4a332b" stroke-width="3.500"/><circle cx="24" cy="0" r="15" fill="#2b1c18"/><circle cx="24" cy="0" r="8" fill="#4a332b"/></g>`
    }
    legs.innerHTML = s
  }
  const glide = async (ms: number, f: (k: number) => void) => {
    if (reduced) return f(1)
    let t = 0
    await tm.frames((dt) => {
      t += (dt * 1000) / ms
      const k = Math.min(1, t)
      f(1 - (1 - k) ** 3)
      return k >= 1
    })
  }
  /** She copies whoever stands in front of her: that is how two people get off without either falling. */
  const mirror = (b: number) => {
    if (!hold) return
    const a = inside(b)
    const z = home(b)
    const k = Math.min(1, Math.max(0, (pos[b].y - a.y) / (z.y - a.y)))
    her[b] = 1 - k
  }
  const solid = () => (here() === 8 ? true : weigh(kgs()) > LIMIT)
  let token = [0, 0]
  const put = async (b: number, to: boolean) => {
    const was = inb[b]
    inb[b] = to
    boots[b].setAttribute('aria-pressed', String(to))
    const me = ++token[b]
    const from = { ...pos[b] }
    const end = to ? inside(b) : home(b)
    await glide(230, (k) => {
      if (me !== token[b]) return
      pos[b] = { x: mix(from.x, end.x, k), y: mix(from.y, end.y, k) }
      mirror(b)
      drawFeet()
    })
    if (me !== token[b]) return
    landed(b, was)
  }
  const looks = () => {
    const n = inb.filter(Boolean).length
    stage.classList.toggle('is-solid', n > 0 && solid())
    boots.forEach((el, b) => {
      el.classList.toggle('is-in', inb[b])
      el.classList.toggle('is-soft', inb[b] && !solid())
    })
    soles.forEach((el, b) => el.classList.toggle('is-off', inb[b]))
    stepB.hidden = here() !== 8 || S.at !== 'pool' || n > 0 || busy
  }
  function landed(b: number, was: boolean) {
    looks()
    const n = inb.filter(Boolean).length
    if (inb[b] && !was) {
      if (solid()) {
        sfx('passo-concreto', { vol: 0.7, rate: 0.8 })
        note({ f: 150, to: 120, type: 'sine', dur: 0.22, vol: 0.09 })
        sr.textContent = T.solid[L]
        cap(T.capSolid)
      } else {
        note({ f: 220, to: 130, type: 'sine', dur: 0.7, vol: 0.07, attack: 0.05 })
        hush({ f: 500, to: 180, q: 0.8, dur: 0.6, vol: 0.05, attack: 0.05 })
      }
    } else if (!inb[b] && was) sfx('passo-concreto', { vol: 0.4 })
    if (here() === 8) {
      if (n === 2 && !hold) void share()
      if (hold && n === 0) void leave()
      return
    }
    if (n && solid()) once('cap', 'over')
    else if (n === 1 && inb[b] && S.i === 0) once('cap', 'one')
    if (n === 2 && !solid()) void fall()
  }

  // a boot follows the hand from the point where it was taken
  boots.forEach((el, b) => {
    let g: { id: number; x: number; y: number; px: number; py: number; far: boolean } | null = null
    let up = -999
    const step = () => {
      help.ok()
      tm.also(put(b, !inb[b]))
    }
    el.addEventListener('pointerdown', (e) => {
      if (busy || e.button) return
      token[b]++
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, px: pos[b].x, py: pos[b].y, far: false }
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (!g || g.id !== e.pointerId) return
      const dx = e.clientX - g.x
      const dy = e.clientY - g.y
      if (!g.far && Math.hypot(dx, dy) < 7) return
      g.far = true
      stage.classList.add('is-drag')
      pos[b] = { x: Math.min(o.W - o.bw, Math.max(0, g.px + dx)), y: Math.min(o.H - o.bh, Math.max(o.cy - o.R, g.py + dy)) }
      mirror(b)
      drawFeet()
    })
    const drop = (e: PointerEvent) => {
      if (!g || g.id !== e.pointerId) return
      const far = g.far
      g = null
      stage.classList.remove('is-drag')
      up = performance.now()
      if (busy) return
      if (!far) return e.type === 'pointercancel' ? tm.also(put(b, inb[b])) : step()
      const d = Math.hypot(pos[b].x + o.bw / 2 - o.cx, pos[b].y + o.bh * 0.35 - o.cy)
      tm.also(put(b, d < o.r * 0.96))
    }
    el.addEventListener('pointerup', drop)
    el.addEventListener('pointercancel', drop)
    // the finger was already answered when it lifted: this one is for the keyboard and for screen readers
    el.addEventListener('click', () => void (!busy && performance.now() - up > 500 && step()))
  })

  // ------------------------------------------------ what goes along
  const kgs = () => S.pack.map((k) => ITEMS.find((n) => n.k === k)!.kg)
  const drawPack = () => {
    const w = weigh(kgs())
    stage.style.setProperty('--kg', `${needle(w)}deg`)
    dial.setAttribute('aria-label', T.dial[L].replace('{n}', String(w)))
    dial.classList.toggle('is-over', w > LIMIT)
    bagB.innerHTML = bag(S.pack)
    bagB.disabled = !S.pack.length
    shelf.querySelectorAll<HTMLButtonElement>('button').forEach((el) => {
      const on = S.pack.includes(el.dataset.k as Item)
      el.setAttribute('aria-pressed', String(on))
      el.classList.toggle('is-taken', on)
    })
  }
  const carry = (k: Item, on: boolean) => {
    if (busy || S.pack.includes(k) === on) return
    S.pack = on ? [...S.pack, k] : S.pack.filter((q) => q !== k)
    sfx(k === 'mail' || k === 'coats' ? 'tecido' : 'metal', { vol: 0.32, rate: on ? 0.9 : 1.1 })
    help.ok()
    drawPack()
    keep()
    looks()
    const n = inb.filter(Boolean).length
    if (n && solid()) once('cap', 'over')
    // the moment it is light enough, there is no floor any more
    if (n === 2 && !solid()) void fall()
  }
  bagB.addEventListener('click', () => S.pack.length && carry(S.pack[S.pack.length - 1], false))
  shelf.querySelectorAll<HTMLButtonElement>('button').forEach((el) => {
    const k = el.dataset.k as Item
    let g: { id: number; x: number; y: number; ghost: HTMLElement | null } | null = null
    let up = -999
    el.addEventListener('pointerdown', (e) => {
      if (busy || e.button) return
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null }
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove', (e) => {
      if (!g || g.id !== e.pointerId || S.pack.includes(k)) return
      const dx = e.clientX - g.x
      const dy = e.clientY - g.y
      if (!g.ghost) {
        if (Math.hypot(dx, dy) < 8) return
        const pic = el.querySelector('svg')!
        const a = pic.getBoundingClientRect()
        const z = stage.getBoundingClientRect()
        g.ghost = document.createElement('div')
        g.ghost.className = 'pd-ghost'
        g.ghost.style.cssText = `left:${a.left - z.left}px;top:${a.top - z.top}px;width:${a.width}px;height:${a.height}px`
        g.ghost.innerHTML = item(k)
        stage.append(g.ghost)
        el.classList.add('is-out')
        stage.classList.add('is-carry')
      }
      g.ghost.style.transform = `translate(${dx}px, ${dy}px)`
    })
    const drop = (e: PointerEvent) => {
      if (!g || g.id !== e.pointerId) return
      const { ghost, x, y } = g
      g = null
      el.classList.remove('is-out')
      stage.classList.remove('is-carry')
      up = performance.now()
      if (!ghost) return void (e.type === 'pointerup' && Math.hypot(e.clientX - x, e.clientY - y) < 24 && carry(k, !S.pack.includes(k)))
      ghost.remove()
      const z = shelf.getBoundingClientRect()
      const off = e.clientX < z.left || e.clientX > z.right || e.clientY < z.top || e.clientY > z.bottom
      if (off && e.type === 'pointerup') carry(k, true)
    }
    el.addEventListener('pointerup', drop)
    el.addEventListener('pointercancel', drop)
    el.addEventListener('click', () => performance.now() - up > 500 && carry(k, !S.pack.includes(k)))
  })

  // ------------------------------------------------ rooms of the page
  const sizes = () => {
    o = geo(stage.clientWidth, stage.clientHeight)
    root.classList.toggle('is-tall', o.tall)
    const put = (k: string, v: number) => stage.style.setProperty(k, `${v.toFixed(1)}px`)
    ;(['cx', 'cy', 'R', 'r', 'bw', 'bh', 'by', 'dial', 'ask', 'shelf'] as const).forEach((k) => put(`--${k === 'R' ? 'ro' : k}`, o[k]))
    put('--row', Math.min(118, (o.by + (o.bh - o.dial) / 2 - (o.cy - o.R + 104) - 26) / 3))
    boots.forEach((_, b) => (pos[b] = inb[b] ? inside(b) : home(b)))
    soles.forEach((el, b) => { const q = inside(b); el.style.transform = `translate(${q.x}px, ${q.y}px)` })
    floorS.setAttribute('viewBox', `0 0 ${o.W} ${o.H}`)
    legs.setAttribute('viewBox', `0 0 ${o.W} ${o.H}`)
    drawFloor()
    drawFeet()
  }
  const now = () => (S.at === 'moon' ? 9 : S.at === 'two' ? 7 : here() - 1)
  const drawFloor = () => {
    stage.dataset.col = RING[now()]
    floorS.innerHTML = floor(o, now(), S.at === 'moon' || S.at === 'two' ? 3 : CUPS[S.i])
  }
  const bed = (name: string | null, vol = 0.3, rate = 1) => {
    air?.stop(0.6)
    air = name ? loop(name, vol, { rate }) : null
  }
  const AIR: Record<Place, [string | null, number, number]> = { 1: ['mar', 0.34, 0.8], 2: ['vento', 0.3, 1], 4: ['vento', 0.2, 1.3], 6: [null, 0, 1], 7: ['noite', 0.24, 0.9], 9: [null, 0, 1] }

  /** The pool, ready for whatever number it shows now. */
  const pool = () => {
    stage.dataset.at = S.at === 'pool' ? (here() === 8 ? 'black' : 'pack') : 'end'
    root.classList.remove('is-there')
    over.hidden = true
    art.innerHTML = ''
    inb[0] = inb[1] = false
    boots.forEach((el) => (el.setAttribute('aria-pressed', 'false'), (el.disabled = S.at !== 'pool')))
    hold = false
    her[0] = S.at === 'two' ? 0 : 1
    her[1] = 0
    stage.dataset.end = S.at === 'two' ? 'two' : ''
    endBox.hidden = S.at === 'pool'
    bed('ventilacao', 0.12)
    const n = here()
    const white = n === 2 || n === 4
    ask.innerHTML = n === 8 ? '' : (white ? [2, 4] : [n]).map((k) => `<span>${esc(ASK[k as Place][L])}</span>`).join('')
    drawPack()
    sizes()
    looks()
    if (S.at === 'pool') {
      if (n === 8) tm.also(speak('cap', 'p8').then(() => (S.at === 'pool' && here() === 8 && !inb[0] && !inb[1] && !busy ? speak('orange', 'o0') : undefined)))
      else say('cap', `p${n}` as Say)
      return
    }
    quiet()
    const moon = S.at === 'moon'
    endBox.innerHTML = `<p>${esc(T[moon ? 'endMoon' : 'endTwo'][L])} ${esc(T[moon ? 'cup' : 'coffee'][L])}</p><button type="button">${esc(T.againMoon[L])}</button>`
    endBox.querySelector('button')!.addEventListener('click', () => {
      Object.assign(S, { ...fresh(), told: S.told })
      keep()
      pool()
      shelf.querySelector<HTMLElement>('button')!.focus({ preventScroll: true })
    })
  }
  const there = (drop: boolean) => {
    const n = here() as Place
    root.classList.add('is-there')
    root.dataset.place = String(n)
    over.hidden = false
    over.classList.toggle('is-new', drop)
    art.innerHTML = place(n, S.pack, S.ok, L)
    backB.textContent = AT[n].back[L]
    const [a, v, r] = AIR[n]
    bed(a, v, r)
    sr.textContent = `${drop ? T.fell[L] : ''} ${AT[n].name[L]}`
    tm.also(speak(AT[n].who, `${S.ok ? 'a' : 'm'}${n}` as Say).then(async () => {
      if (n !== 9 || !S.went || S.at !== 'place') return
      await tm.wait(1400)
      if (S.at === 'place' && here() === 9) await speak('lunar', 'far')
    }))
  }
  async function fall() {
    if (busy) return
    busy = true
    quiet()
    help.ok()
    const n = here() as Place
    S.ok = NEEDS[n].every((k) => S.pack.includes(k))
    S.at = 'place'
    keep()
    cap(T.capIn)
    note({ f: 420, to: 70, type: 'sine', dur: 1.1, vol: 0.1, attack: 0.03 })
    hush({ f: 1400, to: 160, q: 0.7, dur: 1.1, vol: 0.08, attack: 0.08 })
    stage.classList.add('is-fall')
    try {
      await tm.wait(reduced ? 350 : 900)
      stage.classList.remove('is-solid')
      there(true)
      iris.classList.add('is-open')
      sfx(n === 1 ? 'passo-metal' : n === 2 || n === 4 ? 'passo-neve' : n === 9 ? 'passo-metal' : 'passo-concreto', { vol: n === 9 ? 0.2 : 0.7, rate: n === 9 ? 0.7 : 0.9 })
      await tm.wait(reduced ? 350 : 650)
      stage.classList.remove('is-fall')
      iris.classList.remove('is-open')
      busy = false
      backB.focus({ preventScroll: true })
    } catch { /* the page is gone */ }
  }
  // whatever was brought can be nudged, and each place gives it back at its own speed
  art.addEventListener('click', (e) => {
    const el = (e.target as Element).closest('.pl-it')
    if (!el || reduced) return
    const moon = here() === 9
    el.animate([{ transform: 'none', easing: 'cubic-bezier(0.2, 0.6, 0.5, 1)' }, { transform: `translateY(${moon ? -230 : -40}px) rotate(${moon ? 24 : 5}deg)`, easing: 'cubic-bezier(0.5, 0, 0.8, 0.4)' }, { transform: 'none' }], { duration: moon ? 2900 : 480 })
    window.setTimeout(() => tm.dead || S.at !== 'place' || sfx('metal', { vol: moon ? 0.08 : 0.25, rate: 0.8 }), moon ? 2850 : 460)
  })
  backB.addEventListener('click', () => {
    if (busy || S.at !== 'place') return
    const last = here() === 9
    S.pack = []
    if (last) {
      S.at = 'moon'
      record('scp-120', (best('scp-120') ?? 0) + 1)
    } else {
      S.at = 'pool'
      S.i++
    }
    keep()
    sfx('porta-metal', { vol: 0.4 })
    pool()
    if (last) focusEnd(endBox)
    else (here() === 8 ? boots[0] : shelf.querySelector<HTMLElement>('button')!).focus({ preventScroll: true })
  })

  // ------------------------------------------------ number eight
  async function share() {
    hold = true
    busy = true
    looks()
    // she brings the other foot as well, and stands there
    try {
      await glide(700, (k) => ((her[1] = k), drawFeet()))
      note({ f: 98, to: 96, type: 'sine', dur: 0.9, vol: 0.08, attack: 0.02 })
      sfx('passo-concreto', { vol: 0.5, rate: 0.75, pan: 0.3 })
      busy = false
      looks()
      say('cap', 'two')
    } catch { /* the page is gone */ }
  }
  async function leave() {
    busy = true
    hold = false
    S.at = 'two'
    record('scp-120', (best('scp-120') ?? 0) + 1)
    keep()
    try {
      await tm.wait(900)
      busy = false
      pool()
      focusEnd(endBox)
    } catch { /* the page is gone */ }
  }
  stepB.addEventListener('click', async () => {
    if (busy || here() !== 8) return
    busy = true
    quiet()
    stage.classList.add('is-aside')
    looks()
    try {
      sfx('passo-concreto', { vol: 0.4 })
      await tm.wait(1300)
      await glide(1100, (k) => ((her[1] = k), drawFeet()))
      await tm.wait(500)
      stage.classList.add('is-gone')
      note({ f: 130, to: 65, type: 'sine', dur: 2, vol: 0.06, attack: 0.2 })
      await tm.wait(1900)
      S.i++
      S.went = true
      keep()
      stage.dataset.col = 'grey'
      sr.textContent = T.gone[L]
      await tm.wait(1900)
      stage.classList.remove('is-gone', 'is-aside')
      busy = false
      pool()
      shelf.querySelector<HTMLElement>('button')!.focus({ preventScroll: true })
    } catch { /* the page is gone */ }
  })

  const help = stuck(() => say('cap', here() === 8 ? 'hint8' : 'hint'), { after: 26, times: 2, when: () => S.at === 'pool' && !busy && !hold })
  if (S.at === 'place' && here() !== 8) {
    pool()
    quiet()
    there(false)
  } else {
    if (S.at === 'place') S.at = 'pool'
    pool()
  }
  const ro = new ResizeObserver(() => stage.clientWidth !== o.W || stage.clientHeight !== o.H ? sizes() : undefined)
  ro.observe(stage)
  // nothing in the light moves while it is out of sight
  const io = new IntersectionObserver(([q]) => liq.classList.toggle('is-still', !q.isIntersecting))
  io.observe(stage)
  ctx.onEnd(() => {
    tm.stop()
    help.stop()
    ro.disconnect()
    io.disconnect()
    air?.stop(0.4)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '120',
    body: (L) => `<section class="pd" data-col="blue" data-at="pack" aria-labelledby="pd-h">
      <h1 id="pd-h" class="sr-only">SCP-120. ${esc(T.h[L])}</h1>
      <svg class="pd-floor" aria-hidden="true"></svg>
      <div class="pd-liq" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
      <div class="pd-sole" aria-hidden="true">${sole}</div><div class="pd-sole is-r" aria-hidden="true">${sole}</div>
      <svg class="pd-legs" aria-hidden="true"></svg>
      <div class="pd-shoe" aria-hidden="true"><span>${SHOE}</span></div><div class="pd-shoe" aria-hidden="true"><span>${SHOE}</span></div>
      <p class="pd-say" role="status"></p>
      <p class="pd-ask"></p>
      <div class="pd-shelf" role="group" aria-label="${esc(T.shelf[L])}">${ITEMS.map((n) => `<button type="button" data-k="${n.k}" aria-pressed="false">${item(n.k)}<span>${esc(n.n[L])}<small>${n.kg} kg</small></span></button>`).join('')}</div>
      <div class="pd-dial" role="img">${DIAL.replace('37,8', L === 'en' ? '37.8' : '37,8')}<svg class="pd-needle" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 60L47 52L50 14L53 52z" fill="#2c2630"/><circle cx="50" cy="52" r="6" fill="#2c2630"/></svg></div>
      <button type="button" class="pd-bag" aria-label="${esc(T.bag[L])}"></button>
      <button type="button" class="pd-boot" aria-pressed="false" aria-label="${esc(T.bootL[L])}">${BOOT}</button>
      <button type="button" class="pd-boot is-r" aria-pressed="false" aria-label="${esc(T.bootR[L])}">${BOOT}</button>
      <button type="button" class="pd-step" hidden>${esc(T.back[L])}</button>
      <div class="pd-place" hidden><div class="pd-art"></div><button type="button" class="pd-back"></button></div>
      <div class="pd-iris" aria-hidden="true"></div>
      <div class="pd-end" hidden></div>
      <p class="pd-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: (c, out) => {
      // two notes that almost agree: the light under the plastic
      const g = c.createGain()
      g.gain.value = 0.02
      g.connect(out)
      const nodes = [87.3, 88.1, 130.9].map((f, i) => {
        const q = c.createOscillator()
        const v = c.createGain()
        q.frequency.value = f
        v.gain.value = i === 2 ? 0.3 : 0.7
        q.connect(v).connect(g)
        q.start()
        return q
      })
      return { nodes }
    },
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
const sole = '<svg viewBox="0 0 60 124"><path d="M30 8C44 8 50 20 50 38C50 54 45 62 44 76C43 92 46 102 41 110Q30 117 19 110C14 102 17 92 16 76C15 62 10 54 10 38C10 20 16 8 30 8z"/></svg>'
