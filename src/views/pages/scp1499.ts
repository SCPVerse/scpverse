// SCP-1499: a gas mask that is a door, a pair of eyes and a way out. The visitor brings it up from the chin, holds it for one
// second and is somewhere else; takes it off and is back in the same chair. Wherever it came off, the next time begins there.
// The doctor only has the sound. She draws what she hears, and at the end her drawing lies on top of an ordinary map.
import './scp1499.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { yuleNow } from '../../data/yule'
import { hush, isMuted, isStarted, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { look, type Look } from '../../ui/look'
import { box, doctor, drawn, flat, hand, hole, inside, mask, printed, radio, room, space, type Space, type Trail } from './scp1499-art'
import { makeFolk, type Folk } from './scp1499-folk'
import { makeLand, type Eye, type Land, type Tell } from './scp1499-land'
import { HERE, LINES, STILL, T, TELLS, WHO, x, type Say } from './scp1499-lines'
import { getAir, scene1499, set } from './scp1499-sound'

type St = 'table' | 'lift' | 'seal' | 'there' | 'off' | 'after' | 'desk' | 'end'
interface At { x: number; y: number; yaw: number; /** somebody else wore it last */ other?: boolean; t: number }
interface News { seen: number; gone: number }
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
const DAY = 864e5
/** Where the mask was taken off by whoever wore it before, each time. */
const FIRST: At[] = [{ x: -1.9, y: 3.1, yaw: 0.5, t: 0 }, { x: 2.7, y: 28.6, yaw: 0.16, t: 0 }, { x: 0, y: 55, yaw: -0.02, t: 0 }]
const bare = (): Trail => ({ path: [], offs: [], told: [], far: 0 })
/** Calm: nine places to look from, and what can be told in each. */
const STOPS: [number, number, number, number, Tell[]][] = [
  [-1.9, 3.1, 0.42, -0.1, ['cubes']], [0, 9.6, 0, -0.3, []], [0.2, 21.4, 0.03, 0.02, ['towers']], [2.3, 32.6, 0.2, -0.06, ['dots']], [3.1, 48.6, 0.95, -0.02, ['two']],
  [2.9, 50.9, 0.34, -0.1, ['blades', 'bridge']], [0.6, 61.6, -0.75, -0.24, ['pit']], [0, 64.4, -0.3, 0.12, ['great']], [8.3, 83.6, 0.24, 0.02, ['crowd']],
]
/** The visitor only changed the language: the same moment, in other words. */
let kept: { at: number; st: St; trips: number; said: string[]; cam?: Eye; crowd?: boolean } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const top = $('.gm')
  let cv = $<HTMLCanvasElement>('.gm-cv')
  const sayEl = $('.gm-say')
  const sr = $('.gm-sr')
  const front = $<HTMLButtonElement>('.gm-front')
  const over = $('.gm-over')
  const can = $<HTMLButtonElement>('.gm-can')
  const desk = $('.gm-desk')
  const loose = $<HTMLButtonElement>('.gm-lay')
  const still = $('.gm-still')
  const keysP = $('.gm-keys')

  let st: St = 'table'
  let s: Space = space(1, 1)
  let W = 1, H = 1
  let trips = 0
  let run = 0
  let ends = getNote('1499.n', 0)
  let at: At = { ...FIRST[Math.min(ends, 2)], other: ends > 0, ...getNote<Partial<At>>('1499.at', {}) }
  let trail: Trail = { ...bare(), ...getNote<Partial<Trail>>('1499.sheet', {}) }
  let news: News = { seen: 0, gone: 0, ...getNote<Partial<News>>('1499.news', {}) }
  const said = new Set<string>()
  const eye: Eye = { x: at.x, y: at.y, yaw: at.yaw, pitch: -0.1 }
  let mins = 424 + Math.round(ease(lim(trail.far / 84, 0, 1)) * 28)

  const wait = (ms: number) => { const r = run; return new Promise<void>((ok) => later(ms, () => r === run && ok())) }
  const tell = (t: string) => (sr.textContent = t)
  const write = () => { setNote('1499.at', { x: Math.round(at.x * 100) / 100, y: Math.round(at.y * 100) / 100, yaw: Math.round(at.yaw * 100) / 100, other: !!at.other, t: at.t }); setNote('1499.sheet', trail); setNote('1499.news', news) }

  // ------------------------------------------------ who is talking
  let talk = 0
  let hurry = false
  const say = async (...keys: Say[]) => {
    const me = ++talk
    const r = run
    const mine = () => me === talk && r === run
    const cut = () => (r === run ? undefined : new Promise<void>(() => {}))
    for (const key of keys) {
      const l = LINES[key]
      hurry = false
      top.dataset.by = l.by
      top.dataset.say = key
      said.add(key)
      sayEl.innerHTML = `<small>${esc(WHO[l.by][L])}</small><span>${esc(l[L])}</span>`
      sayEl.classList.remove('is-in')
      void sayEl.offsetWidth
      sayEl.classList.add('is-in')
      tell(`${WHO[l.by][L]}: ${l[L]}`)
      if (st === 'there') note({ f: 1900, dur: 0.05, vol: 0.02 })
      const v = await voice(`1499.${key}`, { through: l.by === 'guard' ? 'phone' : st === 'there' ? 'radio' : 'dry' })
      if (!mine()) return v.stop(), cut()
      const t0 = performance.now()
      const stay = v.on ? v.seconds * 1000 + 300 : 1100 + l[L].length * 46
      while (performance.now() - t0 < stay && !hurry) await new Promise((ok) => later(50, () => ok(0)))
      if (hurry) v.stop()
      if (!mine()) return cut()
      top.dataset.by = ''
      await wait(200)
      if (!mine()) return cut()
    }
    // over there the words go away; at the table the last ones stay
    if (st === 'there') later(1400, () => mine() && st === 'there' && (sayEl.innerHTML = ''))
  }
  /** Only the first time. */
  const once = (key: Say, ...more: Say[]) => { if (!said.has(key)) void say(key, ...more) }
  sayEl.addEventListener('click', () => (hurry = true))

  // ------------------------------------------------ where things are
  const rest = { x: 0, y: 0, w: 1 }
  let mid = { cx: 0, cy: 0 }
  const measure = () => {
    W = top.clientWidth
    H = top.clientHeight
    if (!W || !H) return
    s = space(W, H)
    mid = hole(s)
    top.classList.toggle('is-tall', s.tall)
    const r = $<SVGSVGElement>('.gm-room')
    r.setAttribute('viewBox', `0 0 ${W} ${H}`)
    r.innerHTML = room(s, mins)
    over.innerHTML = inside(s)
    rest.w = s.tall ? Math.min(136, (H - s.T - 176) * 0.76) : Math.min(212, (H - s.T) * 0.5)
    // on a phone it lies clear of the offer of sound, which is born in the left corner (16 to 209 px)
    rest.x = s.tall ? Math.min(Math.max(W * 0.63, 217 + rest.w / 2), W - rest.w / 2 - 6) : W * 0.348
    rest.y = s.tall ? H - 22 - rest.w * 0.635 : s.T + (H - s.T) * 0.52
    const v = (k: string, n: number) => top.style.setProperty(k, `${n.toFixed(1)}px`)
    v('--t', s.T); v('--dx', s.dx); v('--ds', s.ds); v('--mw', rest.w)
    v('--sw', s.tall ? W - 28 : Math.min(430, W * 0.3))
    pose()
    land?.fit(W, H)
    dirty = true
    paint()
    if (st === 'end' || st === 'desk') later(0, () => laid && put(true))
  }
  /** How wide the map of the newspaper is, and the drawing that goes on it. */
  const mapWide = () => (s.tall ? W - 40 : Math.min(W * 0.55, 800) - 60)
  const paint = () => {
    $('.gm-sheet .gm-ink').innerHTML = drawn(trail, L, $('.gm-sheet').clientWidth - 28, true)
    loose.querySelector('.gm-ink')!.innerHTML = drawn(trail, L, mapWide())
  }
  const clock = (m: number) => { mins = m; const r = $<SVGSVGElement>('.gm-room'); r.innerHTML = room(s, mins) }

  // ------------------------------------------------ the mask, from the table to the face. k: 0 on the table, 1 on
  let k = 0
  let sealed = 0
  let px = 0 // sideways, while a finger has it
  const pose = () => {
    const e = ease(k)
    const y = mix(rest.y, mid.cy, k)
    const xx = mix(rest.x + px, mid.cx, Math.min(1, e * 1.15))
    const wide = rest.w * Math.pow((W * 1.5) / rest.w, e)
    const tall = mix(wide * 1.27, H * 1.56, ease((k - 0.42) / 0.58))
    const turn = lim((k - 0.16) / 0.28, 0, 1) * Math.PI
    const c = Math.cos(turn)
    front.style.visibility = c > 0.02 ? 'visible' : 'hidden'
    over.style.visibility = c < -0.02 ? 'visible' : 'hidden'
    front.style.transform = `translate(${(xx - rest.w / 2).toFixed(1)}px, ${(y - rest.w * 0.635).toFixed(1)}px) scale(${((wide / rest.w) * Math.max(0.02, c)).toFixed(4)}, ${(wide / rest.w).toFixed(4)})`
    const loose2 = 1 + 0.05 * (1 - sealed) * (k > 0.9 ? 1 : 0)
    over.style.transformOrigin = `${mid.cx}px ${mid.cy}px`
    over.style.transform = `translate(${(xx - mid.cx).toFixed(1)}px, ${(y - mid.cy).toFixed(1)}px) scale(${((wide / (W * 1.5)) * Math.max(0.02, -c) * loose2).toFixed(4)}, ${((tall / (H * 1.56)) * loose2).toFixed(4)})`
    over.style.setProperty('--leak', String(k > 0.9 ? (1 - sealed) * 0.9 : 0))
    top.style.setProperty('--dim', (ease((k - 0.5) * 2) * 0.35).toFixed(2))
  }
  const go = (v: St) => {
    st = v
    top.dataset.st = v
    root.classList.toggle('is-there', v === 'there')
    root.classList.toggle('is-on', v === 'there' || v === 'seal')
    cv.tabIndex = v === 'there' && !quiet ? 0 : -1
    can.disabled = v !== 'there'
    front.disabled = v !== 'table'
    front.classList.toggle('is-now', v === 'table')
    still.hidden = !(v === 'there' && quiet)
    desk.hidden = !(v === 'desk' || v === 'end')
    hands?.step(0)
    spin()
  }

  // ------------------------------------------------ the other side
  /** Still pictures instead of walking. */
  let quiet = reduced
  let land: Land | null = null
  let folk: Folk | null = null
  let hands: Look | null = null
  let dirty = true
  let fog = 0.1
  let left = 0 // when the mask came off, to let the time over there go on
  const ears = {
    quiet: () => {
      cap(x('the rough voices stop', 'as vozes roucas param'))
      tell(T.srHush[L])
      top.dataset.hush = '1'
      // with the sound off nobody hears a voice stop, so she says it every time
      if (!isStarted() || isMuted()) void say('quiet')
      else once('quiet')
    },
    turned: () => tell(T.srTurn[L]),
    seen: (_o: unknown, close: boolean) => {
      top.dataset.hush = ''
      news.seen++
      tell(T.srSeen[L])
      cap(x('a gasp, and heavy feet running away', 'um susto, e pés pesados correndo para longe'))
      hush({ f: 500, to: 1300, q: 2.2, dur: 0.5, vol: 0.16, attack: 0.3 })
      note({ f: 92, to: 140, type: 'sawtooth', dur: 0.4, vol: 0.04, attack: 0.15 })
      for (let i = 0; i < 5; i++) later(2700 + i * 300, () => st === 'there' && sfx('passo-concreto', { vol: 0.3 - i * 0.05, rate: 0.62 }))
      later(close ? 1200 : 1700, () => st === 'there' && (said.has('seen') ? once('afraid') : once('seen')))
      if (!folk?.watch) top.dataset.hush = ''
    },
    stairs: () => cap(x('slow, heavy steps below', 'passos pesados e lentos, embaixo')),
    bridge: () => later(300, () => st === 'there' && once('hide')),
    hall: (c: Folk['crowd']['st']) => {
      top.dataset.crowd = c
      const a = getAir()
      if (c === 'none' && a) set(a.crowd, 0), set(a.rail, 0)
      if (c === 'sing') {
        if (a) set(a.crowd, 0.8, 1.4), set(a.rough, 0.45, 2)
        cap(x('dozens of voices on one note', 'dezenas de vozes numa nota só'))
        tell(T.srSing[L])
        void say('same')
      }
      if (c === 'come') {
        if (a) set(a.rail, 0.85, 2.4), set(a.rough, 0.12, 3)
        cap(x('something heavy, sliding in', 'uma coisa pesada, deslizando'))
        tell(T.srLong[L])
        void say('only2')
      }
      if (c === 'still') {
        if (a) set(a.crowd, 0, 0.12), set(a.rail, 0, 0.5), set(a.there, 0.35, 0.4)
        cap(x('silence', 'silêncio'))
        later(1300, () => st === 'there' && void say('stop'))
      }
      if (c === 'point') tell(T.srPoint[L])
      if (c === 'all') later(900, () => { if (st === 'there') tell(T.srAll[L]), void say('off') })
    },
  }
  const wake = () => {
    if (land || quiet) return
    land = makeLand(cv)
    if (!land) { quiet = true; tell(T.noLand[L]); return }
    folk = makeFolk(land, ears)
    land.fit(W, H)
    hands = look({
      stage: top, L,
      live: () => st === 'there' && !quiet,
      turn: (a, b) => { if (Math.abs(b) > 0.004) rise = false; eye.yaw += a; eye.pitch = lim(eye.pitch + b, -1.35, 1.2); if (!said.has('_look')) said.add('_look') },
      use: () => aimed && speak(aimed),
      tap: () => aimed && speak(aimed),
      go: () => {},
      alt: () => pull(),
    })
    // the programs are made now, with the mask still on the table
    land.view(eye)
    folk.step(0.01, null)
    land.draw()
  }
  /** Still pictures also want the drawing, one at a time. */
  const wakeStill = () => {
    if (land) return
    land = makeLand(cv)
    if (!land) return
    folk = makeFolk(land, ears)
    land.fit(W, H)
  }

  let aimed: Tell | null = null
  const speak = (id: Tell) => {
    if (st !== 'there' || trail.told.includes(id)) return
    trail.told.push(id)
    hands?.aim(null)
    aimed = null
    help.ok()
    talk++
    const me = talk
    sayEl.innerHTML = `<small>${T.you[L]}</small><span>${esc(TELLS[id].you[L])}</span>`
    sayEl.classList.remove('is-in')
    void sayEl.offsetWidth
    sayEl.classList.add('is-in')
    tell(TELLS[id].you[L])
    // whoever is listening for a sound hears this one
    if (folk?.watch?.mood === 'hush') folk.watch.t = 2
    later(1500, () => me === talk && st === 'there' && void say(TELLS[id].say))
    if (quiet) frame9(false), still.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }

  let walked = 0
  let trod = 0
  const walked2 = (m: number) => (trod += m)
  let foot = 0
  const steps = () => {
    const y = eye.y
    foot++
    const pan = foot % 2 ? 0.12 : -0.12
    if (y > 57 && y < 69) sfx('passo-madeira', { vol: 0.34, rate: 0.6, pan })
    else {
      sfx('passo-concreto', { vol: 0.3, rate: y < 19 ? 0.92 : 0.84, pan })
      if (y > 77) later(230, () => st === 'there' && sfx('passo-concreto', { vol: 0.1, rate: 0.8, pan: -pan * 3 }))
    }
  }
  const mark = (force = false) => {
    const p = trail.path
    const l = p[p.length - 1]
    if (l && !force && Math.hypot(l[0] - eye.x, l[1] - eye.y) < 0.9) return
    p.push([Math.round(eye.x * 10) / 10, Math.round(eye.y * 10) / 10])
    if (p.length > 420) trail.path = p.filter((_, i) => i % 2 === 0 || i > p.length - 40)
    if (eye.y > trail.far) trail.far = Math.round(eye.y * 10) / 10
  }
  /** After the ring on the ground, the head comes up by itself, unless the visitor is already looking around. */
  let rise = false
  let since = 0 // seconds with the mask on, this time
  let bell = 14
  let breath = 0
  let inhale = true
  const events = () => {
    const y = eye.y
    if (y < 9 && since > 13 && !said.has('steps') && trips === 1 && !at.other) { for (let i = 0; i < 7; i++) later(i * 620, () => st === 'there' && sfx('passo-concreto', { vol: 0.16 + i * 0.02, rate: 0.55, pan: 0.3 - i * 0.06 })); cap(x('slow, heavy steps below', 'passos pesados e lentos, embaixo')); once('steps') }
    if (y > 18.4 && !said.has('down')) once('down', 'out')
    if (y > 58 && !said.has('bridge')) { if (!trail.told.includes('bridge')) trail.told.push('bridge'); once('bridge') }
    if (y > 70.5 && !said.has('great')) once('great')
    if (fog > 0.86 && y < 80) once('fog')
  }
  const walk = (dt: number) => {
    const f = folk!, l = land!, h = hands!
    since += dt
    if (rise && since > 3.4) { eye.pitch = Math.min(-0.03, eye.pitch + dt * 0.4); if (eye.pitch >= -0.03) rise = false }
    const q = h.step(dt)
    const v = 2.15
    const [cx, sx] = [Math.cos(eye.yaw), Math.sin(eye.yaw)]
    const nx = eye.x + (q.x * cx - q.y * sx) * v
    const ny = eye.y + (q.x * sx + q.y * cx) * v
    // pushed back no faster than one walks, for whoever turns to a wall that was already near
    const [rx, ry] = q.y > 0 ? l.room(nx, ny, eye.yaw) : [nx, ny]
    const back = Math.min(1, (v * dt * 1.6) / (Math.hypot(rx - nx, ry - ny) || 1))
    const [bx, by] = l.hits(nx + (rx - nx) * back, Math.max(0.4, ny + (ry - ny) * back), 0.36)
    const moved = Math.hypot(bx - eye.x, by - eye.y)
    eye.x = bx
    eye.y = by
    walked += moved
    if (walked > 0.78) walked = 0, steps()
    if (moved > 0.0005) mark(), help.ok()
    if (since < 0.1 && !said.has('_keys')) keysP.hidden = h.touch
    if (!keysP.hidden && (h.touch || walked2(moved) > 3)) keysP.hidden = true, said.add('_keys')
    if (!f.watch && top.dataset.hush) top.dataset.hush = ''
    f.step(dt, eye)
    events()
    // what can be told
    const a = l.aim(eye, true)
    const id = a && !trail.told.includes(a) && f.crowd.st !== 'point' && f.crowd.st !== 'all' ? a : null
    if (id !== aimed) aimed = id, h.aim(id ? TELLS[id].ask[L] : null)
    // the glass fogs up with the breath, slowly
    fog = Math.min(1, fog + dt / 95)
    const tense = f.watch || f.crowd.st === 'point' || f.crowd.st === 'all'
    breath -= dt
    if (breath < 0) {
      inhale = !inhale
      breath = tense ? 1.15 : inhale ? 1.7 : 2
      if (inhale) hush({ f: 700, to: 1500, q: 1.6, dur: 1.1, vol: tense ? 0.1 : 0.065, attack: 0.5 })
      else hush({ f: 900, to: 330, q: 1.1, dur: 1.2, vol: tense ? 0.12 : 0.085, attack: 0.15 })
    }
    top.style.setProperty('--fog', (0.02 + fog * 0.7 + (inhale ? -0.03 : 0.05)).toFixed(2))
    bell -= dt
    if (bell < 0 && eye.y > 17 && eye.y < 78) {
      bell = 34
      cap(x('three very low notes, far away', 'três notas muito graves, ao longe'))
      ;[82.4, 65.4, 49].forEach((n, i) => later(i * 1150, () => st === 'there' && (note({ f: n, dur: 1.2, vol: 0.1, attack: 0.2 }), note({ f: n * 2.01, dur: 1, vol: 0.03, attack: 0.2 }))))
    }
    const air = getAir()
    if (air) f.throats.forEach((t, i) => { set(air.throat[i].g, t.v * 0.5, t.v ? 0.2 : 0.07); air.throat[i].p.pan.setTargetAtTime(lim(t.pan, -1, 1), air.ctx.currentTime, 0.1) })
  }

  // ------------------------------------------------ the clock of the page: it only runs while something moves
  let raf = 0
  let t0 = 0
  let slowly = 0
  let anim: { from: number; to: number; t: number; ms: number; done(): void } | null = null
  let seen4 = ''
  const busy = () => !!anim || st === 'seal' || (st === 'there' && !quiet)
  const spin = () => { if (!raf && busy()) (t0 = performance.now()), (raf = requestAnimationFrame(frame)) }
  const frame = (ts: number) => {
    raf = 0
    const real = (ts - t0) / 1000
    const dt = lim(real, 0, 0.1)
    t0 = ts
    if (anim) {
      anim.t += dt * 1000
      const q = lim(anim.t / anim.ms, 0, 1)
      k = mix(anim.from, anim.to, ease(q))
      px *= 1 - Math.min(1, dt * 6)
      pose()
      if (q >= 1) { const d = anim.done; anim = null; d() }
    }
    if (st === 'seal') {
      sealed = Math.min(1, sealed + dt)
      pose()
      if (sealed >= 1) arrive()
    }
    if (st === 'there' && !quiet && land && folk) {
      const r = top.getBoundingClientRect()
      if (!document.hidden && r.bottom > 0) {
        for (let left2 = dt; left2 > 1e-4 && st === 'there'; left2 -= 0.05) walk(Math.min(0.05, left2))
        if (st === 'there') {
          // upstairs nothing moves but the visitor: no new picture for the same place
          const sig = `${eye.x.toFixed(3)} ${eye.y.toFixed(3)} ${eye.yaw.toFixed(4)} ${eye.pitch.toFixed(4)}`
          if (dirty || sig !== seen4 || eye.y > 9.5) land.view(eye), land.draw(), (dirty = false), (seen4 = sig)
          top.dataset.eye = `${eye.x.toFixed(2)},${eye.y.toFixed(2)},${eye.yaw.toFixed(2)},${land.draws},${folk.watch?.mood ?? ''},${folk.crowd.st},${aimed ?? ''},${folk.watch ? `${folk.watch.x.toFixed(1)} ${folk.watch.y.toFixed(1)}` : ''}`
          slowly = dt > 0.034 ? slowly + 1 : Math.max(0, slowly - 1)
          if (slowly > 50) (slowly = 0), land.slower() && (dirty = true)
        }
      }
    }
    if (!raf && busy()) raf = requestAnimationFrame(frame)
  }
  const move = (to: number, ms: number, done: () => void) => { anim = { from: k, to, t: 0, ms: reduced ? 1 : Math.max(60, ms * Math.abs(to - k)), done }; spin() }

  // ------------------------------------------------ on
  let held = false
  const lift = () => {
    if (st !== 'table') return
    wakeUp()
    go('lift')
    sfx('tecido', { vol: 0.25 })
    help.ok()
  }
  const wakeUp = () => (quiet ? wakeStill() : wake())
  const onFace = () => {
    if (st === 'seal') return
    k = 1
    sealed = 0
    go('seal')
    // rubber pulled over the ears, then the first breath
    hush({ f: 1500, to: 520, q: 5, dur: 0.6, vol: 0.12, attack: 0.1 })
    note({ f: 190, to: 260, type: 'triangle', dur: 0.5, vol: 0.03, attack: 0.2 })
    cap(x('rubber stretching', 'borracha esticando'))
    if (!said.has('seal') && !trips) void say('seal')
  }
  const slip = () => {
    // it was let go before the second was over: nothing happened, and that is how it works
    go('off')
    sealed = 0
    sfx('tecido', { vol: 0.2 })
    move(0, 620, () => { go('table'); if (!said.has('loose')) void say('loose') })
  }
  const auto = () => {
    if (st !== 'table') return
    lift()
    held = true
    move(1, 950, onFace)
  }
  const arrive = (soft = true) => {
    k = 1
    sealed = 1
    pose()
    trips++
    since = 0
    // what somebody already went past is not said again
    if (at.y > 18.4) said.add('down'), said.add('out')
    if (at.y > 58) said.add('bridge')
    if (at.y > 70.5) said.add('great')
    held = false
    if (!at.t && !trail.path.length) trail.offs = []
    eye.x = at.x; eye.y = at.y; eye.yaw = at.yaw; eye.pitch = trips > 1 || at.other || at.t ? -0.62 : -0.22
    rise = true
    mark(true)
    land?.chalk(trips > 1 || at.other || at.t || !trail.offs.length ? at : null)
    if (folk && !quiet) {
      // whatever goes on over there went on without anybody looking
      const gone = left ? Math.min(24, (performance.now() - left) / 1000) : 12
      for (let i = 0; i < gone / 0.12; i++) folk.step(0.12, null)
    }
    dirty = true
    cv.classList.toggle('is-soft', soft && !reduced)
    go('there')
    breath = 0.2
    top.style.setProperty('--fog', (0.02 + fog * 0.7).toFixed(2))
    const a = getAir()
    if (a) set(a.here, 0, 0.05), set(a.there, 1, 0.12)
    tell(T.srThere[L])
    cap(x('the hum of the room is gone', 'o zumbido da sala sumiu'))
    if (quiet) { near9(); frame9(true) } else cv.focus({ preventScroll: true })
    const old = at.t ? (yuleNow().getTime() - at.t) / DAY : 0
    later(1100, () => {
      if (st !== 'there') return
      if (at.other && trips === 1) return void say('last', 'chalk')
      if (trips === 1 && at.t) return void (old >= 1 ? say('long', 'chalk') : say('chalk'))
      if (trips === 1) return void say('only')
      once('chalk')
    })
  }

  // ------------------------------------------------ off. It always works, from anywhere, at once
  /** The seal is broken: here again, whatever was going on. */
  const leave = () => {
    const c = folk ? folk.crowd.st : ghost
    const over2 = c === 'point' || c === 'all'
    const w = folk?.watch
    if (w && (w.mood === 'turn' || w.mood === 'back') && land?.sees(w.x, w.y, eye.x, eye.y)) news.gone++
    if (over2) news.gone++
    mark(true)
    trail.offs.push([Math.round(eye.x * 10) / 10, Math.round(eye.y * 10) / 10])
    if (trail.offs.length > 12) trail.offs.splice(1, 1)
    at = { x: eye.x, y: eye.y, yaw: Math.atan2(Math.sin(eye.yaw), Math.cos(eye.yaw)), t: yuleNow().getTime() }
    left = performance.now()
    write()
    talk++
    aimed = null
    hands?.aim(null)
    top.dataset.hush = ''
    sayEl.innerHTML = ''
    go('off')
    hands?.free()
    const a = getAir()
    if (a) set(a.there, 0, 0.03), set(a.here, 1, 0.1), a.throat.forEach((t) => set(t.g, 0, 0.03)), set(a.crowd, 0, 0.03), set(a.rail, 0, 0.03)
    hush({ f: 420, to: 1700, q: 2.5, dur: 0.28, vol: 0.2 })
    note({ f: 240, to: 120, type: 'triangle', dur: 0.12, vol: 0.08 })
    cap(x('the rubber lets go, and the room hums again', 'a borracha solta, e a sala volta a zumbir'))
    // the clock on the wall went on too
    clock(over2 ? 460 : trips === 1 && !at.other && mins < 430 ? 430 : Math.max(mins + 1, 430 + Math.round(lim(trail.far / 84, 0, 1) * 28)))
    paint()
    tell(T.srBack[L])
    return over2
  }
  let done = false
  const landed = () => {
    k = 0
    sealed = 0
    px = 0
    pose()
    fog = 0.08
    sfx('tecido', { vol: 0.2 })
    if (done) return void finish()
    go('table')
    if (document.activeElement === document.body || top.contains(document.activeElement)) front.focus({ preventScroll: true })
    if (!said.has('back') && trips === 1) void say('back', 'again')
    else if (said.has('fog') && !said.has('wiped')) void say('wiped')
    else if (trips > 1) sayEl.innerHTML = ''
  }
  function pull() {
    if (st !== 'there') return
    done = leave()
    move(0, 900, landed)
  }

  // ------------------------------------------------ hands on the mask
  {
    let id = -1
    let y0 = 0, x0 = 0
    let far = 0
    front.addEventListener('pointerdown', (e) => {
      if (e.button || id >= 0 || st !== 'table') return
      e.preventDefault()
      front.focus({ preventScroll: true })
      id = e.pointerId
      y0 = e.clientY; x0 = e.clientX
      far = 0
      held = true
      top.setPointerCapture(id)
      top.classList.add('is-held')
    })
    top.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return
      const d = y0 - e.clientY
      far = Math.max(far, Math.hypot(e.clientX - x0, d))
      if (far < 5) return
      if (st === 'table') lift()
      if (st !== 'lift' && st !== 'seal') return
      px = e.clientX - x0
      const was = k
      k = lim(d / (rest.y - mid.cy), 0, 1)
      if (st === 'seal') { if (k < 0.76) slipBack(); else k = 1; return }
      pose()
      // on a phone the face fills the glass well before the hand gets all the way up
      if (k >= 0.84 && was <= 1) onFace()
    })
    const slipBack = () => { go('lift'); sealed = 0; pose() }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      top.classList.remove('is-held')
      held = false
      if (st === 'table') return void (e.type === 'pointerup' && far < 5 && auto())
      if (st === 'seal') return slip()
      if (st === 'lift') { go('off'); move(0, 420, () => { go('table'); px = 0; pose() }) }
    }
    top.addEventListener('pointerup', up)
    top.addEventListener('pointercancel', up)
    // Enter and Space arrive as a click that no finger made
    front.addEventListener('click', (e) => void (e.detail === 0 && auto()))
  }
  {
    let id = -1
    let y0 = 0
    let gone = false
    can.addEventListener('pointerdown', (e) => {
      if (e.button || st !== 'there') return
      e.stopPropagation()
      id = e.pointerId
      y0 = e.clientY
      gone = false
      can.setPointerCapture(id)
    })
    can.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return
      const d = e.clientY - y0
      // the can sits at the very bottom, so a short pull has to be enough
      if (!gone && d > 12) (gone = true), (done = leave()), move(0, 900, landed), (id = -1)
    })
    const up = (e: PointerEvent) => void (e.pointerId === id && (id = -1))
    can.addEventListener('pointerup', up)
    can.addEventListener('pointercancel', up)
    can.addEventListener('click', () => pull())
  }
  const key = (e: KeyboardEvent) => {
    if (e.code !== 'KeyM' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input, textarea, select, dialog, .mn')) return
    const r = top.getBoundingClientRect()
    if (r.bottom < innerHeight * 0.4) return
    e.preventDefault()
    if (st === 'table') auto()
    else if (st === 'there') pull()
  }
  addEventListener('keydown', key)

  // ------------------------------------------------ still pictures: nine of them
  let stop9 = 0
  let shift = 0
  let wary = false
  const near9 = () => (stop9 = STOPS.map((q, i) => [Math.abs(q[1] - eye.y), i]).sort((a, b) => a[0] - b[0])[0][1])
  const btn = (cls: string, t: string) => `<button type="button" class="${cls}">${esc(t)}</button>`
  const frame9 = (move9: boolean) => {
    const q = STOPS[stop9]
    ;[eye.x, eye.y, eye.yaw, eye.pitch] = q
    if (move9) {
      shift++
      if (shift > 1) mark(true)
      cap(x('slow breathing inside the mask', 'respiração lenta dentro da máscara'))
      if (stop9 === 8 && folk && folk.crowd.st === 'none') folk.crowd.st = 'sing', ears.hall('sing')
      if (stop9 === 8 && !folk) ghost = 'sing'
      if (stop9 !== 8) { ghost = 'none'; if (folk && folk.crowd.st !== 'none') folk.crowd.st = 'none', (folk.crowd.x = -200), (folk.crowd.glow = 0), ears.hall('none') }
      if (stop9 === 3 && !wary) wary = true
    }
    const hall = stop9 === 8 ? (folk ? folk.crowd.st : ghost) : 'none'
    const hushed = wary && stop9 === 3
    if (land && folk) { folk.pose(shift, eye); land.view(eye); land.draw() } else $('.gm-flat').innerHTML = flat(stop9 + shift)
    const words = hall === 'come' ? T.srLong : hall === 'point' ? T.srPoint : hall === 'all' ? T.srAll : hushed ? T.srHush : STILL[stop9]
    const free = q[4].filter((t) => !trail.told.includes(t) && !hushed && hall !== 'point' && hall !== 'all')
    still.innerHTML = `<p>${esc(words[L])}</p><div>${hushed ? btn('gm-wait', T.behind[L]) + btn('gm-any', T.anyway[L]) : (free.length ? btn('gm-tell', TELLS[free[0]].ask[L]) : '') + (stop9 < 8 ? btn('gm-next', T.on[L]) : hall === 'all' ? '' : btn('gm-stay', T.stay[L])) + (stop9 > 0 && hall !== 'all' && hall !== 'point' ? btn('gm-prev', T.backs[L]) : '')}</div>`
    if (move9) {
      set9(!hushed && stop9 > 1 && stop9 < 7 ? 0.1 : 0)
      tell(words[L])
      still.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
      if (stop9 === 2) once('down', 'out')
      if (stop9 === 6) once('bridge')
      if (stop9 === 7) once('great')
    }
    top.dataset.eye = `${eye.x},${eye.y},${eye.yaw},${land?.draws ?? 0},${hushed ? 'hush' : ''},${hall},${stop9}`
  }
  let ghost: Folk['crowd']['st'] = 'none'
  const set9 = (v: number) => { const a = getAir(); if (a) a.throat.forEach((t) => set(t.g, v, 0.1)) }
  still.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b || st !== 'there') return
    help.ok()
    const c = b.className
    if (c === 'gm-tell') { const t = STOPS[stop9][4].find((i) => !trail.told.includes(i)); if (t) speak(t); return }
    if (c === 'gm-next') stop9 = Math.min(8, stop9 + 1), steps()
    if (c === 'gm-prev') stop9 = Math.max(0, stop9 - 1), steps()
    if (c === 'gm-wait') { wary = false; set9(0.12); shift++; frame9(false); tell(STILL[stop9][L]); still.querySelector<HTMLElement>('button')?.focus(); return }
    if (c === 'gm-any') { wary = false; news.seen++; stop9 = 4; steps(); frame9(true); tell(T.srSeen[L]); still.querySelector('p')!.textContent = T.srSeen[L]; void say('seen'); return }
    if (c === 'gm-stay') {
      const n = folk ? folk.crowd.st : ghost
      const to = n === 'sing' ? 'come' : n === 'come' ? 'point' : 'all'
      if (folk) { folk.crowd.st = to; folk.crowd.x = 13; folk.crowd.glow = to === 'come' ? 0.5 : 0.34 } else ghost = to
      if (to === 'point') ears.hall('still')
      ears.hall(to)
      shift++
      frame9(false)
      still.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
      return
    }
    frame9(true)
  })

  // ------------------------------------------------ the week after: a newspaper and a drawing
  const lines = () => [T.lead, ...(news.seen ? [T.ran] : []), ...(news.gone > 1 ? [T.gone] : []), ...(ends >= 2 ? [T.thrice] : ends === 1 ? [T.twice] : [])]
  let laid = false
  const spread = () => {
    $('.gm-text').innerHTML = lines().map((l) => `<p>${esc(l[L])}</p>`).join('')
    $('.gm-plan').innerHTML = printed(L, mapWide())
    paint()
  }
  /** On a small telephone the news can be longer than the table: then the table grows and the page scrolls. */
  const grow = () => {
    top.style.minHeight = ''
    if (!s.tall) return
    const news2 = $('.gm-news').getBoundingClientRect(), end = $('.gm-end')
    const need = news2.bottom - top.getBoundingClientRect().top + (st === 'end' ? end.offsetHeight + 26 : loose.offsetHeight + 124)
    if (need > top.clientHeight) top.style.minHeight = `${Math.ceil(need)}px`
  }
  const off2 = { x: 0, y: 0 }
  const shiftTo = (a: number, b: number, r = -4) => { off2.x = a; off2.y = b; loose.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) rotate(${r}deg)` }
  /** How far the drawing has to go to lie on the map. */
  const target = (): [number, number] => {
    const m = $('.gm-plan svg').getBoundingClientRect()
    const was = loose.style.transform
    const tr = loose.style.transition
    loose.style.transition = 'none'
    loose.style.transform = 'none'
    const n = loose.querySelector('svg')!.getBoundingClientRect()
    loose.style.transform = was
    void loose.offsetWidth
    loose.style.transition = tr
    return [m.left + m.width / 2 - n.left - n.width / 2, m.top + m.height / 2 - n.top - n.height / 2]
  }
  const put = (now = false) => {
    loose.classList.toggle('is-quick', now)
    const [a, b] = target()
    shiftTo(a, b, -0.5)
    loose.classList.add('is-laid')
  }
  const match = async () => {
    if (laid || st !== 'desk') return
    laid = true
    help.ok()
    put(reduced)
    loose.disabled = true
    loose.classList.remove('is-now')
    sfx('papel', { vol: 0.5 })
    tell(T.srMatch[L])
    await wait(reduced ? 500 : 1500)
    await say('match')
    await wait(500)
    sfx('telefone', { vol: 0.3 })
    cap(x('the telephone rings', 'o telefone toca'))
    await wait(1500)
    sfx('telefone-tira', { vol: 0.35 })
    await say('camera')
    await wait(500)
    close()
  }
  /** The last line, the lock, and the way to begin again. */
  const close = () => {
    ends++
    setNote('1499.n', ends)
    record('scp-1499', ends)
    wrap()
    sfx('trinco', { vol: 0.5 })
    cap(x('the lock of the box', 'o cadeado da caixa'))
  }
  const wrap = () => {
    // the next one to wear it is somebody else, and stops somewhere else
    at = { ...FIRST[Math.min(ends, 2)], other: true }
    setNote('1499.at', at)
    go('end')
    top.classList.add('is-shut')
    sayEl.innerHTML = ''
    const b = $('.gm-end')
    b.hidden = false
    b.innerHTML = `<p tabindex="-1">${esc(T.stopped[L])}</p>${ends >= 3 ? `<p>${esc(T.shut[L])}</p>` : ''}<button type="button" class="gm-again">${esc((ends >= 3 ? T.key : T.again)[L])}</button>`
    b.querySelector('button')!.addEventListener('click', anew)
    grow()
    if (laid) put(true)
    later(600, () => st === 'end' && focusEnd(b.querySelector('p')!))
  }
  const finish = async () => {
    go('after')
    await say('home')
    await wait(900)
    top.classList.add('is-turning')
    await wait(reduced ? 50 : 700)
    toDesk()
    top.classList.remove('is-turning')
    sfx('papel-grande', { vol: 0.5 })
    cap(x('a newspaper on the table', 'um jornal na mesa'))
    tell(T.srPaper[L])
    await wait(900)
    loose.classList.add('is-now')
    await say('paper')
  }
  const toDesk = () => {
    laid = false
    loose.disabled = false
    loose.classList.remove('is-laid', 'is-quick')
    $('.gm-end').hidden = true
    top.classList.remove('is-shut')
    sayEl.innerHTML = ''
    spread()
    go('desk')
    grow()
    shiftTo(0, 0)
  }
  function anew() {
    run++
    talk++
    trips = 0
    done = false
    left = 0
    // the paper keeps what was drawn up to where the new one starts; the rest has to be told again
    const kept: Tell[] = at.y > 50 ? ['cubes', 'towers', 'dots', 'two'] : at.y > 20 ? ['cubes'] : []
    trail = { path: [], offs: [], told: trail.told.filter((q) => kept.includes(q)), far: at.y }
    news = { seen: 0, gone: 0 }
    said.clear()
    for (const q of ['quiet', 'back', 'steps', 'down', 'hide', 'fog'] as Say[]) said.add(q)
    if (folk) { folk.end(); hands?.stop(); land?.end(); folk = null; land = null; hands = null; fresh() }
    top.classList.remove('is-shut')
    top.style.minHeight = ''
    clock(424)
    paint()
    write()
    go('table')
    pose()
    sayEl.innerHTML = ''
    front.focus({ preventScroll: true })
    sfx('trinco', { vol: 0.4 })
  }
  /** A canvas gives its drawing context only once, so a new land gets a new one. */
  function fresh() {
    const n = cv.cloneNode() as HTMLCanvasElement
    cv.replaceWith(n)
    cv = n
  }
  {
    let id = -1
    let p0 = [0, 0], o0 = [0, 0]
    let far = 0
    loose.addEventListener('pointerdown', (e) => {
      if (e.button || laid) return
      e.preventDefault()
      loose.focus({ preventScroll: true })
      id = e.pointerId
      loose.setPointerCapture(id)
      p0 = [e.clientX, e.clientY]
      o0 = [off2.x, off2.y]
      far = 0
      loose.classList.add('is-held')
      sfx('papel', { vol: 0.3 })
    })
    loose.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return
      const d = [e.clientX - p0[0], e.clientY - p0[1]]
      far = Math.max(far, Math.hypot(d[0], d[1]))
      const [a, b] = target()
      const n = Math.hypot(o0[0] + d[0] - a, o0[1] + d[1] - b)
      shiftTo(o0[0] + d[0], o0[1] + d[1], -4 * lim(n / 180, 0, 1))
    })
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      loose.classList.remove('is-held')
      const [a, b] = target()
      if (Math.hypot(off2.x - a, off2.y - b) < Math.max(70, W * 0.09) || far < 5) void match()
      else sfx('papel', { vol: 0.2 })
    }
    loose.addEventListener('pointerup', up)
    loose.addEventListener('pointercancel', up)
    loose.addEventListener('click', (e) => void (e.detail === 0 && match()))
  }

  // ------------------------------------------------ somebody who is not doing anything
  const nudged: Record<string, number> = {}
  const help = stuck(() => {
    const n = (nudged[st] = (nudged[st] ?? 0) + 1)
    if (st === 'table') void say(trips ? 'again' : 'chin')
    else if (st === 'there') void say(folk?.crowd.st === 'all' ? 'off' : n % 2 && trail.told.length < 2 ? 'only' : 'way')
    else if (st === 'desk') n < 3 ? void say('paper') : void match()
  }, { after: 22, times: 60, when: () => ['table', 'there', 'desk'].includes(st) && !top.dataset.by && !anim && !held })

  // ------------------------------------------------ coming in
  measure()
  const again = kept && performance.now() - kept.at < 500 ? kept : null
  kept = null
  go('table')
  pose()
  if (again) {
    trips = again.trips
    again.said.forEach((q) => said.add(q))
    if (again.st === 'there' || again.st === 'seal') {
      trips = Math.max(0, trips - 1)
      wakeUp()
      arrive(false)
      if (again.cam) Object.assign(eye, again.cam)
      const now = folk as Folk | null
      if (again.crowd && now) now.crowd.st = 'sing'
    } else if (again.st === 'desk' || again.st === 'after') toDesk(), loose.classList.add('is-now'), later(300, () => st === 'desk' && !laid && void say('paper'))
    else if (again.st === 'end') { ends = Math.max(0, ends - 1); toDesk(); ends++; laid = true; loose.disabled = true; put(true); wrap() }
  } else if (ends >= 3 && !at.t) {
    // three times is enough: the box is locked, and what it left behind is on the table
    ends--
    toDesk()
    ends++
    laid = true
    loose.disabled = true
    put(true)
    wrap()
  } else {
    later(700, () => st === 'table' && !quiet && wake())
    void ctx.entered.then(async () => {
      await wait(1300)
      if (st === 'table' && !said.size) await say(at.t && !at.other ? 'again' : 'chin')
    })
  }
  const ro = new ResizeObserver(measure)
  ro.observe(top)

  ctx.onEnd(() => {
    if (st === 'there') {
      // leaving the page is taking the mask off
      at = { x: eye.x, y: eye.y, yaw: eye.yaw, t: yuleNow().getTime() }
      write()
    }
    kept = { at: performance.now(), st, trips, said: [...said], cam: st === 'there' ? { ...eye } : undefined, crowd: !!top.dataset.crowd && top.dataset.crowd !== 'none' }
    run++
    talk++
    anim = null
    cancelAnimationFrame(raf)
    raf = 0
    st = 'table'
    ro.disconnect()
    help.stop()
    hands?.stop()
    folk?.end()
    land?.end()
    removeEventListener('keydown', key)
    root.classList.remove('is-there', 'is-on')
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1499',
    body: (L) => `<section class="gm" aria-labelledby="gm-h" data-st="table">
      <svg class="gm-room" aria-hidden="true"></svg>
      <div class="gm-doc">${doctor}</div>
      <div class="gm-radio">${radio}</div>
      <div class="gm-box"><i class="is-openbox">${box(true)}</i><h1 id="gm-h"><small>SCP-1499</small> ${T.h[L]}</h1></div>
      <div class="gm-sheet"><div class="gm-ink"></div></div>
      <div class="gm-hand">${hand}</div>
      <div class="gm-dim"></div>
      <canvas class="gm-cv" role="application" aria-label="${esc(T.land[L])}"></canvas>
      <div class="gm-flat"></div>
      <div class="gm-over"></div>
      <button type="button" class="gm-front" aria-label="${esc(T.mask[L])}">${mask}</button>
      <p class="gm-hold" aria-hidden="true">${T.hold[L]}</p>
      <button type="button" class="gm-can" disabled><b>${T.off[L]}</b><small aria-hidden="true"><kbd>M</kbd><i>${T.pull[L]}</i></small></button>
      <p class="gm-keys" hidden>${T.keys[L]}</p>
      <div class="gm-still" hidden></div>
      <div class="gm-desk" hidden>
        <article class="gm-news"><header><b>${T.paperHead[L]}</b><span>${T.day[L]}</span></header><h2>${T.news[L]}</h2><div class="gm-text"></div><figure><div class="gm-plan"></div><figcaption>${T.where[L]}</figcaption></figure></article>
        <button type="button" class="gm-lay" aria-label="${esc(T.sheet[L])}"><span class="gm-ink"></span></button>
        <div class="gm-shut">${box(false)}<b>SCP-1499</b></div>
        <div class="gm-end" hidden></div>
      </div>
      <p class="gm-say"></p>
      <p class="gm-sr sr-only" role="status"></p>
    </section>`,
    mount,
    scene: scene1499,
    file: {
      about: [
        x('A Soviet gas mask, model GP-\u20605. It passes a seal test like any other. About one second after it is fully on, whoever wears it disappears and can no longer be detected. They feel no movement.', 'Uma máscara de gás soviética, modelo GP-\u20605. Ela passa no teste de vedação como qualquer outra. Cerca de um segundo depois de bem presa, quem a usa desaparece e não pode mais ser detectado. A pessoa não sente movimento nenhum.'),
        x('Through it they see a barren land with tall black towers. Taking the mask off brings them back to the spot where they put it on. The next person begins where the last one took it off.', 'Por ela se vê uma terra árida, com torres pretas e altas. Ao tirar a máscara, a pessoa volta ao ponto onde a colocou. Quem usa depois começa no lugar em que a anterior a tirou.'),
        x('Tall, dark beings live there, with many eyes and mouths, and no two are alike. In the first tests they never noticed the visitors, and twice they were only watched from a hiding place.', 'Lá vivem seres altos e escuros, com muitos olhos e bocas, e nenhum é igual ao outro. Nos primeiros testes eles não perceberam os visitantes, que só os observaram de um esconderijo.'),
        x('On the day of the last test, a man in a gas mask attacked a church in Moscow, and six people died. The file calls what the mask shows a hallucination. The agent who wore it says that everything happened as he told it, and the recording agrees with him.', 'No mesmo dia do último teste, um homem de máscara de gás atacou uma igreja em Moscou, e seis pessoas morreram. A ficha chama de alucinação o que a máscara mostra. O agente que a usou diz que tudo foi como contou, e a gravação concorda com ele.'),
      ],
      contain: [
        x('A locked box, with two agents on guard at all times. Testing has been stopped for an indefinite time.', 'Uma caixa trancada, com dois agentes de guarda o tempo todo. Os testes estão suspensos por tempo indeterminado.'),
        x('Whoever wore it carried a small radio under the mask. It works in both directions, even with the person gone. At any danger, the order was to take the mask off at once.', 'Quem a usava levava um rádio pequeno por baixo da máscara. Ele funciona nos dois sentidos, mesmo com a pessoa sumida. Em qualquer perigo, a ordem era tirar a máscara na hora.'),
      ],
    },
    ours: x('The doctor’s drawing, the chalk mark, the six minutes, the stair of eighteen steps, the bridge and the pit as they look here, the one note, the long thing with round lights, the station, the newspaper and the watchman are SCPVerse creations. That the two places might be one is a reading that the file leaves open.', 'O desenho da doutora, a marca de giz, os seis minutos, a escada de dezoito degraus, a ponte e o fosso como aparecem aqui, a nota única, a coisa comprida de luzes redondas, a estação, o jornal e o segurança são criação do SCPVerse. Que os dois lugares possam ser um só é uma leitura que a ficha deixa em aberto.'),
    warn: x('The original describes a shooting in a church, with deaths, and scenes of gore.', 'O original descreve um ataque a tiros numa igreja, com mortes, e cenas de sangue.'),
  })
}
