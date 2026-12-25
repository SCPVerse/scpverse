// SCP-920, Mr. Lost. The visitor takes him to Hall 4, straight ahead at the end of a corridor, by pulling the ground
// towards them while the two walk side by side. Behind the door there is a town; then snow, a desert, the sea. Going back
// does not bring back what was there. It never ends by arriving: it ends when the visitor, who does get tired, sits down
// on a bench at Site-207, the Site that was built around him and lost. He goes on.
import './scp920.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { STAND, STRIDE, type Pose } from '../lost-920-man'
import { air, back, BENCH, cloud, doorPlate, doorway, dyed, person, props, type Extra, type Place, type Seam, type View } from './scp920-land'
import { ABOUT, CONTAIN, FROM, HERE, OURS, PLACE, SAY, T, WHO, x, type SayId } from './scp920-lines'
import { photo } from './scp920-photo'

type St = 'walk' | 'sit' | 'end'
/** What is past one end of a place. Until they get there it goes on looking like here. */
interface Side { place: Place; seam: Seam; open: number }
interface World { step: number; place: Place; x0: number; L: Side; R: Side; X: number; dir: number; trail: number[]; part: number; said: SayId[]; walked: number; st: St }
const FIRST: Place[] = ['hall', 'town', 'snow', 'sand', 'sea']
const LOOP: Place[] = ['town', 'snow', 'sand', 'sea']
const placeAt = (n: number): Place => (n < 5 ? FIRST[n] : LOOP[(n - 5) % 4])
const seamOf = (a: Place, b: Place): Seam => (a === 'hall' || b === 'hall' ? 'wall' : 'cloud')
const GAP = 46
const PACE = 215
const FLOOR: Record<Place, string> = { hall: 'passo-concreto', town: 'passo-concreto', snow: 'passo-neve', sand: '', sea: '' }
const AIR: Record<Place, [string, number, number]> = { hall: ['ventilacao', 0.14, 1], town: ['vento', 0.07, 1.1], snow: ['vento', 0.2, 1], sand: ['vento', 0.13, 0.8], sea: ['mar', 0.24, 1] }

/** A change of language or of calm mode builds the page again: they go on from the same spot. */
let keep: { at: number; w: World } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.ml'), road = $('.ml-road'), cv = $<HTMLCanvasElement>('.ml-cv'), sayEl = $('.ml-say'), sr = $('.ml-sr')
  const sitB = $<HTMLButtonElement>('.ml-sit'), hint = $('.ml-hint'), head = $('.ml-head'), endEl = $('.ml-end'), veil = $('.ml-veil')
  const g = cv.getContext('2d')!
  const g2 = dyed(g)
  root.classList.toggle('is-still', calm)
  const visit = getNote('920p', 0)
  let alive = true

  // ------------------------------------------------------------- the size of things
  let W = 0, H = 0, k = 1, gy = 0, len = 1500
  const v: View = { cam: 0, w: 0, top: 0, bot: 0, L, k: 1 }
  const size = () => {
    if (!stage.clientWidth) return
    const was = len
    W = stage.clientWidth
    H = stage.clientHeight
    const q = Math.min(2, devicePixelRatio || 1)
    cv.width = W * q
    cv.height = H * q
    k = Math.max(0.78, Math.min(1.7, H / 640, W / 440))
    gy = Math.round(H * (W < 760 ? 0.72 : 0.76))
    // a place is always wider than the window, so its two ends are never seen together
    len = Math.max(1500, (W / k) * 1.5)
    if (w && was !== len) w.X = w.x0 + ((w.X - w.x0) * len) / was
    Object.assign(v, { w: W / k, top: -gy / k, bot: (H - gy) / k, k })
    hint.style.top = `${gy + 30}px`
    dirty = true
    if (w) camera(), sayAt()
  }
  let dirty = true
  let w: World = null as unknown as World
  const fresh = (): World => ({ step: 0, place: 'hall', x0: 0, L: { place: 'town', seam: 'wall', open: 0 }, R: { place: 'town', seam: 'wall', open: 0 }, X: v.w * (W < 760 ? 0.4 : 0.35) + 40, dir: 1, trail: [], part: 0, said: [], walked: 0, st: 'walk' })
  size()
  w = keep && performance.now() - keep.at < 400 ? keep.w : fresh()
  keep = null
  let camOff = 0
  const camera = () => { camOff = v.w * (W < 760 ? 0.1 : 0.15); v.cam = w.X + camOff }

  // ------------------------------------------------------------- the two of them
  const him: Pose = { ...STAND }, you: Pose = { ...STAND, paper: 0 }
  const himT: Pose = { ...STAND, h: 24 }, youT: Pose = { ...STAND, paper: 0, h: 40 }
  let hx = 0 // where he is, apart from the walk they share
  let ph = 0, hph = 0.42
  let t = 0
  let speed = 0
  let blink = 2.4
  let look = 0, glance = 3
  let talk = 0
  let who: 'him' | 'you' = 'him'
  let himGo = 0
  const extra: Extra = { visit, spin: 0, shake: 0, glow: 0 }
  extra.spin = w.place === 'snow' && w.said.includes('radar') ? 1 : 0
  const RATE: Partial<Record<keyof Pose, number>> = { h: 9, turn: 7, go: 9, sit: 6 }
  const settle = (p: Pose, to: Pose, dt: number) => {
    let far = 0
    for (const key of Object.keys(p) as (keyof Pose)[]) {
      const d = to[key] - p[key]
      far += Math.abs(d) * (key === 'h' || key === 'turn' ? 0.02 : 1)
      p[key] += d * (calm ? 1 : 1 - Math.exp(-(RATE[key] ?? 10) * dt))
    }
    return far > 0.004
  }

  // ------------------------------------------------------------- what is past the ends
  const coming = () => placeAt(w.step + 1)
  const cross = (d: 1 | -1) => {
    const side = d > 0 ? w.R : w.L
    const old: Side = { place: w.place, seam: side.seam, open: 1 }
    w.x0 += d * len
    w.place = side.place
    w.step++
    const next: Side = { place: coming(), seam: seamOf(w.place, coming()), open: 0 }
    if (d > 0) { w.L = old; w.R = next } else { w.R = old; w.L = next }
    w.said = w.said.filter((s) => s !== 'sat')
    // what was being said there does not follow them here
    later(Math.max(0, 1500 - (t - lineAt) * 1000), endLine)
    extra.spin = extra.shake = 0
    sr.textContent = PLACE[w.place][L]
    ambience()
    if (d < 0 && !w.said.includes('turn')) once('turn')
    else if (w.step === 1) once('breeze')
    else if (w.place === 'sand') once(w.step > 5 ? 'lovely' : 'desert')
    else if (w.place === 'sea') once('tide')
  }
  const forget = () => {
    // out of sight, the place they came from becomes the next one along
    if (w.L.open === 1 && w.x0 < v.cam - v.w / 2 - 130) w.L = { place: coming(), seam: seamOf(coming(), w.place), open: 0 }
    if (w.R.open === 1 && w.x0 + len > v.cam + v.w / 2 + 130) w.R = { place: coming(), seam: seamOf(w.place, coming()), open: 0 }
  }
  const opening = new Set<Side>()
  const reach = () => {
    const at = w.X - w.x0
    for (const [s, near, pan] of [[w.R, len - at < 150, 0.3], [w.L, at < 150, -0.3]] as const) if (!s.open && near && !opening.has(s)) {
      opening.add(s)
      if (s.seam === 'cloud') { hush({ f: 420, to: 180, q: 0.6, dur: 1.6, vol: 0.05, attack: 0.5, pan }); cap(x('a cloud comes down', 'uma nuvem desce')) } else { sfx('porta-metal', { vol: 0.4, pan }); cap(x('a door opens', 'uma porta abre')) }
    }
    for (const s of opening) { s.open = Math.min(1, s.open + (calm ? 1 : 0)); if (s.open >= 1) opening.delete(s) }
  }

  // ------------------------------------------------------------- the picture
  const clip = (a: number, b: number, f: () => void) => {
    const lo = Math.max(a, v.cam - v.w / 2 - 4), hi = Math.min(b, v.cam + v.w / 2 + 4)
    if (hi <= lo) return
    g.save()
    g.beginPath()
    g.rect(lo, v.top, hi - lo, v.bot - v.top)
    g.clip()
    f()
    g.restore()
  }
  const draw = () => {
    const q = cv.width / W
    g.setTransform(q * k, 0, 0, q * k, q * (W / 2 - v.cam * k), q * gy)
    const [a, b] = [w.x0, w.x0 + len]
    const half = v.w + 200
    const el = w.L.open * half, er = w.R.open * half
    const own = { ...extra }
    // here, going on past both ends until the way opens
    const wl = w.L.seam === 'wall', wr = w.R.seam === 'wall'
    clip(wl ? a : a - half * 2, wr ? b : b + half * 2, () => { back(g, v, w.place); props(g, v, w.place, a, len, own) })
    for (const [s, e, side] of [[w.L, el, -1], [w.R, er, 1]] as const) {
      const at = side < 0 ? a : b
      if (s.seam === 'wall') clip(side < 0 ? at - half * 2 : at, side < 0 ? at : at + half * 2, () => { g.fillStyle = '#c8a274'; g.fillRect(v.cam - v.w, v.top, v.w * 2, v.bot - v.top); g.fillStyle = '#b98f62'; for (let i = Math.floor((v.cam - v.w) / 90); i * 90 < v.cam + v.w; i++) for (let j = 0; j < 14; j++) g.fillRect(i * 90 + (j % 2) * 45, v.top + j * 78, 60, 5) })
      if (e > 0) clip(side < 0 ? at - e : at, side < 0 ? at : at + e, () => { back(g, v, s.place); props(g, v, s.place, side < 0 ? a - len : b, len, { ...extra, spin: 0, shake: 0, glow: 0 }) })
      if (s.seam === 'cloud') {
        // the cloud waits at the end and is swept along as the view clears
        const near = Math.max(0, 1 - Math.abs(at - v.cam) / (v.w * 0.5 + 420))
        if (s.open < 1) cloud(g, v, at + side * (90 + e), s.open || near > 0 ? 1 : 0, w.place === 'town' ? '#fff3e6' : '#ffffff', 1.25)
      } else {
        doorway(g, v, at, Math.min(1, s.open * 1.6))
        // the plate hangs on the side they come from
        if (w.place === 'hall' && side > 0) doorPlate(g, v, at)
      }
    }
    prints()
    if (w.st !== 'end') {
      if (himIn) person(g, w.X + GAP + hx, 0, him, hph)
      if (you.sit > 0.02) person(g2, w.X - GAP, 0, you, ph, false)
      else person(g2, w.X - GAP, 0, you, ph)
    }
    // where two places meet the cloud stays, and they walk through it
    for (const [s, at] of [[w.L, a], [w.R, b]] as const) if (s.seam === 'cloud' && s.open > 0) cloud(g, v, at, 1, w.place === 'town' || s.place === 'town' ? '#fff3e6' : '#ffffff', 0.92 * Math.min(1, 0.25 + s.open * 2))
    air(g, v, w.place)
  }
  let himIn = true
  // what they leave behind them in snow and sand
  const marks: { x: number; y: number; p: Place }[] = []
  const prints = () => { for (const m of marks) if (m.p === w.place && Math.abs(m.x - v.cam) < v.w / 2 + 20 && m.x > w.x0 && m.x < w.x0 + len) { g.fillStyle = m.p === 'snow' ? '#b7c8de' : m.p === 'sand' ? '#dca052' : '#e0c58d'; g.beginPath(); g.ellipse(m.x, m.y, 12, 3.6, 0, 0, 7); g.fill() } }
  const footfall = (px: number, i: number) => {
    const p = w.place
    if (p === 'snow' || p === 'sand' || p === 'sea') { marks.push({ x: px, y: 7 + (i % 2) * 8, p }); if (marks.length > 90) marks.shift() }
    const vol = 0.13
    if (FLOOR[p]) sfx(FLOOR[p], { vol, rate: 1.04 })
    else hush({ f: p === 'sea' ? 1500 : 900, to: 500, q: 0.8, dur: 0.12, vol: 0.03, attack: 0.02 })
  }

  // ------------------------------------------------------------- what is said
  let wide = 0, tall = 0
  const sayAt = () => {
    if (!wide) return
    const px = (w.X + (who === 'him' ? GAP + hx : -GAP) - v.cam) * k + W / 2
    const lx = Math.max(14, Math.min(W - wide - 14, px - wide / 2))
    const drop = 214
    sayEl.style.transform = `translate(${Math.round(lx)}px, ${Math.round(Math.max(70, gy - drop * k - tall - 12))}px)`
    sayEl.style.setProperty('--t', `${Math.round(Math.max(20, Math.min(wide - 20, px - lx)))}px`)
  }
  let turn = 0
  let busy: Promise<void> = Promise.resolve()
  let stopLine: (() => void) | null = null
  let endLine = () => {}
  let lineAt = 0
  /** One voice at a time: a line waits for the one before it. It ends when it was heard or read. */
  const say = (id: SayId, step = -1): Promise<void> => (busy = busy.then(async () => {
    if (!alive) return new Promise<void>(() => {})
    if (step >= 0 && (step !== w.step || w.st !== 'walk')) return void (w.said = w.said.filter((s) => s !== id))
    const cut = new Promise<void>((ok) => (endLine = ok))
    lineAt = t
    const mine = ++turn, wire = WHO[id]
    const line = SAY[id][L]
    who = wire ? 'you' : 'him'
    sayEl.textContent = ''
    if (wire) { const b = document.createElement('b'); b.textContent = FROM[wire][L]; sayEl.append(b) }
    sayEl.append(line)
    sayEl.classList.toggle('is-wire', !!wire)
    // as wide as its longest line
    sayEl.style.width = ''
    const m = document.createRange()
    let longest = 0
    for (const n of [sayEl.lastChild!, wire ? sayEl.firstChild!.firstChild! : sayEl.lastChild!]) { m.selectNodeContents(n); longest = Math.max(longest, m.getBoundingClientRect().width) }
    sayEl.style.width = `${Math.ceil(longest) + 36}px`
    wide = sayEl.offsetWidth
    tall = sayEl.offsetHeight
    sayAt()
    sayEl.classList.add('is-on')
    if (!wire) talk = t + Math.min(3.2, line.length * 0.055)
    else if (wire === 'radio') hush({ f: 2400, q: 1.6, dur: 0.16, vol: 0.03 })
    else { note({ f: 880, type: 'sine', dur: 0.12, vol: 0.03 }); note({ f: 1175, type: 'sine', dur: 0.16, vol: 0.03, at: 0.13 }) }
    const l = await voice(`920.${id}`, wire ? { through: wire === 'gps' ? 'phone' : 'radio', pan: -0.15 } : { pan: 0.15 })
    if (!alive) return l.stop()
    if (l.on) { if (!wire) talk = t + l.seconds; stopLine = l.stop; await Promise.race([l.done, cut]); l.stop() } else await Promise.race([new Promise<void>((ok) => later(1100 + line.length * 52, ok)), cut])
    stopLine = null
    if (mine === turn) { sayEl.classList.remove('is-on'); talk = 0 }
  }))
  let waiting = 0
  /** Something he says once in a place. If he is already busy with two others, the moment has gone. */
  const once = (id: SayId) => {
    if (w.said.includes(id)) return
    w.said.push(id)
    if (waiting > 1 && id !== 'sat') return
    waiting++
    void say(id, w.step).then(() => waiting--)
  }
  const reachB = () => Math.min(420, v.w * 0.5)
  const events = () => {
    const u = (w.X - w.x0) / len, p = w.place
    if (p === 'hall' && u > 0.3 && u < 0.6 && !waiting) once('straight')
    // the plate says so; what stands under it is the exit
    if (p === 'hall' && w.x0 + len - w.X < v.w * 0.42) once('after')
    if (p === 'town') {
      if (u > 0.33 && u < 0.62 && !w.said.includes('gps')) { once('gps'); once('bakery') }
    }
    if (p === 'snow') {
      if (u > 0.2 && u < 0.5) once('prints')
      if (u > 0.52 && u < 0.72 && !extra.shake) { once('radar'); extra.shake = 0.001; hush({ f: 70, q: 0.8, dur: 1.5, vol: 0.12, attack: 0.3 }); cap(x('a low rumble', 'um tremor baixo')) }
    }
    if (p === 'sea') {
      if (Math.abs(u - 0.5) < 0.2) once('mine')
      if (Math.abs(w.x0 + BENCH(len) - w.X) < reachB()) once('sat')
    }
  }

  // ------------------------------------------------------------- walking
  const moveBy = (d: number) => {
    if (!d || w.st === 'end') return
    if (Math.abs(d) > 0.4) w.dir = d > 0 ? 1 : -1
    w.X += d
    w.walked += Math.abs(d)
    w.part += d
    if (Math.abs(w.part) >= 48) { w.trail.push(Math.sign(w.part)); w.part = 0; if (w.trail.length > 900) w.trail.splice(0, 300) }
    if (w.X >= w.x0 + len) cross(1)
    else if (w.X < w.x0) cross(-1)
    camera()
    dirty = true
  }
  let hand: { id: number; x: number; from: number; far: number; X: number; t: number; mode: 'none' | 'drag' | 'hold'; vx: number } | null = null
  let glide = 0
  const keys = new Set<number>()
  const held = () => {
    if (keys.size) return [...keys].pop()!
    if (hand?.mode === 'hold') { const m = (w.X - v.cam) * k + W / 2; return hand.x < m ? -1 : 1 }
    return 0
  }
  road.addEventListener('pointerdown', (e) => {
    if (w.st !== 'walk' || hand || (e.pointerType === 'mouse' && e.button)) return
    hand = { id: e.pointerId, x: e.clientX - road.getBoundingClientRect().left, from: e.clientX, far: 0, X: 0, t, mode: 'none', vx: 0 }
    glide = 0
    if (e.pointerType === 'mouse') road.setPointerCapture(e.pointerId)
    road.classList.add('is-held')
  })
  road.addEventListener('pointermove', (e) => {
    if (!hand || hand.id !== e.pointerId || w.st !== 'walk') return
    const px = e.clientX - road.getBoundingClientRect().left
    const d = px - hand.x
    hand.x = px
    hand.far = Math.max(hand.far, Math.abs(e.clientX - hand.from))
    if (hand.mode !== 'drag' && hand.far > (hand.mode === 'hold' ? 22 : 7)) { hand.mode = 'drag'; speed = 0; if (e.isPrimary) road.setPointerCapture(e.pointerId) }
    if (hand.mode !== 'drag') return
    // the ground stays under the finger
    hand.X -= d / k
  })
  const drop = (e: PointerEvent) => {
    if (!hand || hand.id !== e.pointerId) return
    if (hand.mode === 'drag' && !calm) glide = Math.max(-460, Math.min(460, hand.vx))
    hand = null
    road.classList.remove('is-held')
  }
  road.addEventListener('pointerup', drop)
  road.addEventListener('pointercancel', drop)
  road.addEventListener('contextmenu', (e) => e.preventDefault())
  road.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && w.st === 'walk') { e.preventDefault(); wheel += e.deltaX / k } }, { passive: false })
  let wheel = 0
  const KEY: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, d: 1, a: -1, D: 1, A: -1 }
  const onKey = (e: KeyboardEvent) => {
    const d = KEY[e.key]
    if (!d) return
    if (e.type === 'keyup') return void keys.delete(d)
    const f = e.target as HTMLElement
    if (e.altKey || e.ctrlKey || e.metaKey || w.st !== 'walk' || scrollY > H * 0.6 || f.closest?.('input, select, textarea, dialog, [role=slider], .mn-p, .sp-file, .sp-next')) return
    e.preventDefault()
    keys.delete(d)
    keys.add(d)
  }
  const letGo = () => { keys.clear(); hand = null; glide = 0; road.classList.remove('is-held') }
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKey)
  addEventListener('blur', letGo)

  // ------------------------------------------------------------- time
  let raf = 0, before = 0
  let mover: ((dt: number) => boolean) | null = null
  let foot = 0, hfoot = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - (before || now)) / 1000)
    before = now
    if (!W || w.st === 'end' || document.hidden) return
    t += dt
    const was = w.X
    if (w.st === 'walk') {
      if (hand?.mode === 'none' && t - hand.t > 0.24) hand.mode = 'hold'
      const h = held()
      speed += (h * PACE - speed) * (calm ? 1 : 1 - Math.exp(-(h ? 7 : 11) * dt))
      if (Math.abs(speed) < 2 && !h) speed = 0
      let d = speed * dt + wheel
      wheel = 0
      if (hand?.mode === 'drag') { d += hand.X; hand.vx += ((dt ? hand.X / dt : 0) - hand.vx) * 0.3; hand.X = 0 } else if (glide) { d += glide * dt; glide *= Math.exp(-2.6 * dt); if (Math.abs(glide) < 14) glide = 0 }
      moveBy(d)
    }
    if (mover?.(dt)) mover = null
    // legs
    const gone = w.X - was
    const v1 = dt ? Math.abs(gone) / dt : 0
    const go = v1 > 9 ? 1 : 0
    // whoever pulls hard gets quick steps, never a blur
    const turnOf = (d: number) => Math.min(Math.abs(d) / (STRIDE * 0.88), 2.3 * dt)
    ph += turnOf(gone)
    if (w.st === 'walk') { himGo = go; hph += turnOf(gone) }
    const side = 62 * w.dir
    Object.assign(youT, { go, h: go ? side : w.st === 'sit' ? 50 : 40 * w.dir, turn: go && talk > t ? 26 : 0 })
    if (w.st === 'walk') Object.assign(himT, { go, h: go ? side : talk > t ? -18 : 20, turn: go ? (talk > t ? -30 * w.dir : 0) : look, nod: !go && glance < 0.9 && talk < t ? 0.8 : 0, sl: !go && glance < 0.9 && talk < t ? 0 : 1, la: 0.25, lb: 2.3, brow: talk > t ? 1 : 0 })
    if (!calm && t > 0.1) {
      blink -= dt
      if (blink < -0.13) blink = 2 + Math.random() * 3.6
      glance -= dt
      if (glance < 0) { glance = 2 + Math.random() * 2.8; look = [-36, 30, 0][Math.floor(Math.random() * 3)] }
    }
    const lid = !calm && blink < 0 ? 1 : 0
    himT.lid = youT.lid = lid
    himT.say = talk > t ? (calm ? 0.5 : Math.abs(Math.sin(t * 9) * 0.6 + Math.sin(t * 15.5) * 0.4)) : 0
    if (settle(him, himT, dt)) dirty = true
    if (settle(you, youT, dt)) dirty = true
    if (Math.floor(ph * 2) !== foot) { foot = Math.floor(ph * 2); if (go) footfall(w.X - GAP, foot) }
    if (Math.floor(hph * 2) !== hfoot) { hfoot = Math.floor(hph * 2); if (himGo && himIn) footfall(w.X + GAP + hx, hfoot + 1) }
    if (himGo) dirty = true
    // the way opens by itself once they are near it
    if (w.st === 'walk') { reach(); events() }
    for (const s of opening) { s.open = Math.min(1, s.open + dt / 1.1); dirty = true }
    forget()
    if (extra.shake > 0 && extra.spin < 1) { extra.shake += dt; if (extra.shake > 0.9) extra.spin = Math.min(1, extra.spin + (calm ? 1 : dt / 1.1)); dirty = true }
    const near = w.place === 'sea' && w.st === 'walk' && Math.abs(w.x0 + BENCH(len) - w.X) < reachB()
    if (near === sitB.hidden) { sitB.hidden = !near; if (near) glide = 0; if (!near && document.activeElement === sitB) road.focus({ preventScroll: true }) }
    const gl = near ? 1 : 0
    if (Math.abs(extra.glow - gl) > 0.01) { extra.glow += (gl - extra.glow) * (calm ? 1 : 1 - Math.exp(-4 * dt)); dirty = true }
    if (w.walked > 150) { hint.classList.add('is-off'); if (w.walked > 420) head.classList.add('is-off') }
    if (!dirty || scrollY > H) return
    dirty = false
    draw()
    if (near) { const bw = sitB.offsetWidth, bx = (w.x0 + BENCH(len) - v.cam) * k + W / 2; sitB.style.transform = `translate(${Math.round(Math.max(12, Math.min(W - bw - 12, bx - bw / 2)))}px, ${Math.round(gy + 18)}px)` }
    if (sayEl.classList.contains('is-on')) sayAt()
  }
  const until = (f: (dt: number) => boolean) => new Promise<void>((ok) => { mover = (dt) => { if (!f(dt)) return false; ok(); return true } })
  const wait = (ms: number) => new Promise<void>((ok) => later(ms, ok))

  // ------------------------------------------------------------- the bench
  async function sit() {
    if (w.st !== 'walk') return
    letGo()
    speed = 0
    w.st = 'sit'
    root.dataset.st = 'sit'
    sitB.hidden = true
    road.focus({ preventScroll: true })
    endLine()
    tip.stop()
    // the last steps to the bench are taken without being asked
    const to = w.x0 + BENCH(len) + GAP + 8
    himGo = 1
    if (calm) moveBy(to - w.X)
    else await until((dt) => { const d = to - w.X, s = Math.min(Math.abs(d), PACE * dt); moveBy(Math.sign(d) * s); hph += s / (STRIDE * 0.88); Object.assign(himT, { go: 1, h: 62 * w.dir }); return Math.abs(d) < 0.6 })
    himGo = 0
    w.dir = 1
    Object.assign(youT, { sit: 0.6 })
    Object.assign(himT, { go: 0, h: -26, turn: 0, sl: 1, nod: 0 })
    sfx('cadeira', { vol: 0.25 })
    await wait(500)
    Object.assign(himT, { brow: 1 })
    await say('ahead')
    if (!alive) return
    // out by the right, in again by the left, as sure as before
    const off = v.w / 2 + 90
    const stroll = async (from: number, dest: number, from2 = 1) => { hx = from; himT.brow = 0; himT.turn = 0; if (calm) { hx = dest; dirty = true; return } himGo = 1; await until((dt) => { Object.assign(himT, { go: 1, h: 62 }); const s = Math.min(dest - hx, PACE * 0.86 * from2 * dt); hx += s; hph += s / (STRIDE * 0.88); return dest - hx < 0.5 }); himGo = 0; himT.go = 0 }
    const edge = (d: 1 | -1) => v.cam - w.X - GAP + d * off
    await stroll(0, edge(1))
    himIn = false
    dirty = true
    sr.textContent = x('He walks off to the right. A moment later he comes in from the left.', 'Ele sai andando para a direita. Um instante depois, entra pela esquerda.')[L]
    await wait(calm ? 700 : 900)
    himIn = true
    if (calm) hx = -GAP * 3
    else await stroll(edge(-1), -GAP * 3.4)
    Object.assign(himT, { h: 24, turn: 14, brow: 1 })
    dirty = true
    await say('hall')
    if (!alive) return
    void say('found')
    await wait(calm ? 500 : 900)
    await stroll(hx, edge(1), 1)
    himIn = false
    dirty = true
    await busy
    finish()
  }
  let offPhoto = () => {}
  function finish(now = false) {
    if (!alive) return
    if (!now) { setNote('920p', getNote('920p', 0) + 1); setNote('920.walk', Date.now()) }
    veil.classList.add('is-on')
    later(now || calm ? 0 : 720, () => {
      w.st = 'end'
      root.dataset.st = 'end'
      endEl.hidden = false
      road.tabIndex = -1
      wide = 0
      sayEl.classList.remove('is-on')
      veil.classList.remove('is-on')
      offPhoto = photo($<HTMLCanvasElement>('.ml-photo canvas'), w.trail, calm)
      sfx('papel', { vol: 0.4 })
      if (!now) focusEnd($('.ml-slip h2'))
    })
  }
  sitB.addEventListener('click', () => void sit())
  $('.ml-again').addEventListener('click', () => {
    offPhoto()
    sfx('papel', { vol: 0.35 })
    keep = null
    const n = getNote('920p', 0)
    endEl.hidden = true
    road.tabIndex = 0
    w = fresh()
    Object.assign(extra, { visit: n, spin: 0, shake: 0, glow: 0 })
    marks.length = 0
    hx = 0
    himIn = true
    Object.assign(youT, { sit: 0 })
    root.dataset.st = 'walk'
    head.classList.remove('is-off')
    hint.classList.remove('is-off')
    size()
    camera()
    ambience()
    road.focus({ preventScroll: true })
    sr.textContent = PLACE.hall[L]
    once('known')
  })

  // ------------------------------------------------------------- sound around, and the start
  let around: Layer | null = null
  function ambience() { around?.stop(1.4); const [n, vol, rate] = AIR[w.place]; around = loop(n, vol, { rate }) }
  const tip = stuck(() => once('rest'), { after: 25, when: () => w.st === 'walk' && !speed && !hand && scrollY < H * 0.5 })
  const eye = new ResizeObserver(size)
  eye.observe(stage)
  root.dataset.st = w.st
  camera()
  if (w.st === 'end') finish(true)
  else {
    if (w.st === 'sit') w.st = 'walk'
    root.dataset.st = 'walk'
    sr.textContent = PLACE[w.place][L]
    void ctx.entered.then(() => { if (!alive) return; if (w.walked < 200) later(900, () => once(visit || getNote('920.n', 0) ? 'known' : 'hall')) })
  }
  void ctx.entered.then(() => alive && ambience())
  void document.fonts?.ready.then(() => (dirty = true))
  raf = requestAnimationFrame(frame)
  ctx.onEnd(() => {
    keep = { at: performance.now(), w }
    alive = false
    cancelAnimationFrame(raf)
    stopLine?.()
    around?.stop(0.4)
    tip.stop()
    offPhoto()
    eye.disconnect()
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', onKey)
    removeEventListener('blur', letGo)
  })
}

export function view() {
  setHere(...HERE)
  return scpPage({
    id: '920',
    body: (L) => `<section class="ml" aria-label="${T.name[L]}">
      <div class="ml-road" tabindex="0" role="application" aria-label="${T.stage[L]}"><canvas class="ml-cv" aria-hidden="true"></canvas></div>
      <header class="ml-head"><p>SCP-920</p><h1>${T.name[L]}</h1><p class="ml-order">${T.order[L]}</p></header>
      <p class="sr-only ml-sr" role="status"></p>
      <p class="ml-hint"><svg viewBox="4 0 54 30" fill="none" aria-hidden="true"><path d="M52 15H20M32 4L20 15l12 11" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>${T.hint[L]}</p>
      <p class="ml-say" aria-live="polite"></p>
      <button type="button" class="ml-sit" hidden>${T.sit[L]}</button>
      <div class="ml-veil" aria-hidden="true"></div>
      <div class="ml-end" hidden><div class="ml-photo" role="img" aria-label="${T.photo[L]}"><canvas></canvas></div>
        <div class="ml-slip"><h2>${T.end[L]}</h2><dl>${T.rows.map(([a, b]) => `<div><dt>${a[L]}</dt><dd>${b[L]}</dd></div>`).join('')}</dl><p>${T.truth[L]}</p><button type="button" class="ml-again">${T.again[L]}</button></div></div>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
