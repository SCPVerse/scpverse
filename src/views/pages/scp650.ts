// SCP-650, the Startling Statue. Whoever sits here has to do what the rules forbid: turn their back on it. It never moves
// while it is seen, so everything it does is done in between, and the wall in front of the visitor says it is there before
// they turn. It goes from bending over them to lying about like a Sunday, takes up the poses of the wooden doll, and in the end
// somebody turns up behind it for a change. Nothing here comes at anybody: the picture only moves when the visitor turns it.
import './scp650.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { GONE, Time } from '../scene-time'
import * as F from './scp650-figure'
import type { Grip, Pose, Pt } from './scp650-figure'
import { lay, strip, type Lay, type Spot } from './scp650-place'
import { ABOUT, CONTAIN, GRIP, HERE, OURS, POSE, SAY, SHADOW, T, x, type Say } from './scp650-lines'

type Look = 'sky' | 'boo' | 'peek' | 'table' | 'chair' | 'copy' | 'corner' | 'both'
interface Seen { id: Look; pose: Pose }
interface State {
  /** 0 the first night, 1 any later one: it goes on from the pose it was taught */
  night: 0 | 1
  /** The visitor has already looked back too soon. */
  early: boolean
  /** 0 the room, 1 the desk */
  side: 0 | 1
  /** What is in the room now, and what the visitor has already met there. */
  cur: Seen
  i: number
  doll: Pose
  dollAt: 'desk' | 'hand' | 'floor' | 'head'
  /** 0 nothing yet, 1 the doll is behind it, 2 it was found in the corner, 3 the pair */
  prank: 0 | 1 | 2 | 3
  offer: boolean
  log: Seen[]
  over: boolean
}
const FIXED: Record<Exclude<Look, 'copy'>, Pose> = { sky: F.SKY, boo: F.LOOM, peek: F.PEEK, table: F.SUNDAY, chair: F.VISIT, corner: F.CURLED, both: F.CLOSER }
/** The first night, in the order of the file: near first, further off for whoever is used to it. */
const ORDER: Look[] = ['boo', 'peek', 'table', 'chair', 'copy', 'boo']
/** Later nights are shorter, and it still comes close twice. */
const AGAIN: Look[] = ['copy', 'peek', 'boo']
/** After that the doll can be taken, but never while the statue is right behind: the shadow always means it is there. */
const FREE: Look[] = ['copy', 'boo', 'table', 'peek']
const plan = (s: State) => (s.night ? AGAIN : ORDER)
const NEAR: Look[] = ['boo', 'peek', 'both']
const fresh = (): State => ({ night: 0, early: false, side: 0, cur: { id: 'sky', pose: F.SKY }, i: 0, doll: F.STAND, dollAt: 'desk', prank: 0, offer: false, log: [{ id: 'sky', pose: F.SKY }], over: false })
const later = (doll: Pose): Partial<State> => ({ night: 1, cur: { id: 'copy', pose: doll }, doll, log: [{ id: 'copy', pose: doll }] })
/** What was seen before the page was closed, so that nobody starts over. */
const keep = (s: State) => setNote('650.seen', { night: s.night, i: s.i, log: s.log.map((q) => q.id).slice(-12) })
const resume = (): State => {
  const doll = F.sane(getNote<unknown>('650.pose', null))
  const n = getNote<unknown>('650.seen', null) as { night?: unknown; i?: unknown; log?: unknown } | null
  const s = fresh()
  if (doll && (!n || n.night === 1)) Object.assign(s, later(doll))
  if (!n || typeof n !== 'object' || !Number.isInteger(n.i) || (n.i as number) < 1 || (n.night === 1 && !doll)) return s
  // the last of each night is always met again, so the doll is never the first thing after coming back
  s.i = Math.min(n.i as number, plan(s).length - 1)
  if (doll) s.doll = doll
  const ids = Array.isArray(n.log) ? (n.log as Look[]) : []
  s.log = ids.flatMap((id): Seen[] => (id === 'copy' ? (doll ? [{ id, pose: doll }] : []) : id in FIXED ? [{ id, pose: FIXED[id] }] : []))
  if (!s.log.length) s.log = [{ id: 'sky', pose: F.SKY }]
  if (doll && s.log.some((q) => q.id === 'copy')) s.cur = { id: 'copy', pose: doll }
  return s
}
let left: { at: number; s: State } | null = null

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.ss')
  const back = $<HTMLCanvasElement>('.ss-back')
  const front = $<HTMLCanvasElement>('.ss-front')
  const title = $('.ss-head')
  const sayP = $('.ss-say')
  const act = $<HTMLButtonElement>('.ss-act')
  const held = $<HTMLButtonElement>('.ss-doll')
  const sheet = $('.ss-sheet')
  const sr = $('.ss-sr')
  const grips = [...main.querySelectorAll<HTMLButtonElement>('.ss-grip')]
  const tm = new Time()
  const again = !!left && performance.now() - left.at < 500
  const S: State = again && left ? left.s : resume()
  left = null

  // ------------------------------------------------ the picture
  let l: Lay
  let dpr = 1
  let u: number = S.side
  const tape = document.createElement('canvas')
  const dim = document.createElement('canvas')
  let shade = 0
  let lift: Grip | null = null
  /** The doll as drawn: when a joint has to go over to its other side it swings there, it does not jump. */
  let shown = S.doll
  let hand: Pt | null = null
  let queued = 0
  const draw = () => { if (!queued && !tm.dead) queued = requestAnimationFrame(() => ((queued = 0), paint())) }
  const size = () => {
    const r = stage.getBoundingClientRect()
    if (!r.width) return
    l = lay(r.width, r.height)
    dpr = Math.min(devicePixelRatio || 1, l.tall ? 2 : 1.6)
    for (const c of [back, front]) (c.width = Math.round(l.W * dpr)), (c.height = Math.round(l.H * dpr))
    tape.width = Math.round(2 * l.D * dpr)
    tape.height = back.height
    const g = tape.getContext('2d')!
    for (const o of [0, 2 * l.D, -2 * l.D]) g.setTransform(dpr, 0, 0, dpr, (l.D * 0.25 + o) * dpr, 0), strip(g, l, L, !!o)
    dim.width = Math.ceil(l.W / (l.tall ? 4 : 7))
    dim.height = Math.ceil(l.H / (l.tall ? 4 : 7))
    hand = null
    paint()
  }
  /** How far a side is from the middle of the picture, in pixels. */
  const off = (s: 0 | 1) => { const d = ((((s - u) % 2) + 3) % 2) - 1; return d * l.D }
  const spotOf = (id: Look): Spot => (id === 'sky' || id === 'copy' ? l.stand : id === 'boo' || id === 'both' ? l.near : l[id])
  const put = (g: CanvasRenderingContext2D, s: Spot, f: () => void) => { g.save(); g.translate(s.x, s.y); g.scale(s.k, s.k); f(); g.restore() }
  const under = (g: CanvasRenderingContext2D, s: Spot, b: F.Body, a = 0.36) => {
    g.fillStyle = `rgb(40 12 28 / ${a})`
    g.beginPath()
    g.ellipse(s.x + (s.k * (b.box[0] + b.box[1])) / 2, s.y, (s.k * (b.box[1] - b.box[0])) / 2.1, s.k * 7, 0, 0, 7)
    g.fill()
  }
  const shadow = (g: CanvasRenderingContext2D, dx: number) => {
    const c = S.cur
    if (shade <= 0.01 || !NEAR.includes(c.id)) return
    const p = c.pose
    const q = dim.getContext('2d')!
    q.setTransform(1, 0, 0, 1, 0, 0)
    q.clearRect(0, 0, dim.width, dim.height)
    const z = dim.width / l.W
    const over = c.id !== 'peek'
    const k = l.tall ? Math.min(l.W * (over ? 0.0088 : 0.0094), l.H * 0.0062) : l.H * (over ? 0.0076 : 0.0062)
    const sx = l.W / 2 + (c.id === 'peek' ? l.W * (l.tall ? 0.3 : 0.27) : 0)
    q.setTransform(z * k, 0, 0, z * k, sx * z, (l.H * (l.tall ? 0.18 : 0.13) + (over ? 162 : 190) * k) * z)
    q.fillStyle = '#6a1f45'
    // soft, where the browser knows how; plain elsewhere
    q.filter = `blur(${l.tall ? 1.2 : 1.8}px)`
    q.fill(new Path2D(F.flat(p)))
    if (c.id === 'both') {
      const b = F.solve(p)
      q.translate(b.head[0] + 1, b.head[1] - 5)
      q.scale(0.23, 0.23)
      q.fill(new Path2D(F.flat(F.RIDE, 'hip')))
    }
    g.save()
    g.beginPath()
    g.rect(dx - l.W, 0, l.W * 2, l.desk.edge)
    g.clip()
    g.globalAlpha = 0.5 * shade
    g.imageSmoothingQuality = 'high'
    g.drawImage(dim, dx - l.W / 2, 0, l.W, l.H)
    g.restore()
  }
  const paint = () => {
    if (!l) return
    const B = back.getContext('2d')!
    const x0 = (l.W / 2 - ((((u % 2) + 2) % 2) + 0.25) * l.D) * dpr
    for (const o of [-1, 0, 1, 2]) {
      const px = Math.round(x0 + o * tape.width)
      if (px < back.width && px + tape.width > 0) B.drawImage(tape, px, 0)
    }
    const g = front.getContext('2d')!
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, front.width, front.height)
    const rx = l.W / 2 + off(0)
    const dx = l.W / 2 + off(1)
    const desk = Math.abs(off(1)) < l.W * 1.2
    title.style.transform = `translate3d(${off(0).toFixed(1)}px, 0, 0)`
    if (desk) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      shadow(g, dx)
      if (l.paper.on) log(g, dx)
      if (S.dollAt === 'desk') { g.setTransform(dpr, 0, 0, dpr, dx * dpr, 0); put(g, { x: 0, y: l.desk.hip, k: l.desk.k }, () => F.doll(g, shown, 'hip', lift)) }
    }
    if (Math.abs(off(0)) < l.W * 1.2) {
      g.setTransform(dpr, 0, 0, dpr, rx * dpr, 0)
      const c = S.cur
      const s = spotOf(c.id)
      if (S.dollAt === 'floor') { under(g, l.behind, F.solve(S.doll), 0.3); put(g, l.behind, () => F.doll(g, S.doll)) }
      const b = F.solve(c.pose, c.id === 'chair' ? 'hip' : 'ground')
      if (c.id === 'chair') put(g, { ...s, y: s.y - 56 * s.k }, () => F.statue(g, c.pose, 'hip'))
      else {
        if (!NEAR.includes(c.id)) under(g, s, b, c.id === 'table' ? 0.3 : 0.4)
        put(g, s, () => {
          const over = c.id === 'boo' || c.id === 'both'
          // the doll holds on behind its head and looks over it
          if (S.dollAt === 'head') { g.save(); g.translate(b.head[0] + 1, b.head[1] - 5); g.scale(0.23, 0.23); F.doll(g, F.RIDE, 'hip'); g.restore() }
          F.statue(g, over && l.tall ? F.tight(c.pose) : c.pose, undefined, over ? 1.5 : 1)
        })
      }
      if (S.dollAt === 'hand') {
        // where it belongs: a ring of light on the floor
        const t = l.behind
        g.strokeStyle = '#fff7e2'
        g.lineWidth = Math.max(3, l.H * 0.005)
        g.setLineDash([l.H * 0.014, l.H * 0.014])
        g.beginPath()
        g.ellipse(t.x, t.y, 46 * t.k, 13 * t.k, 0, 0, 7)
        g.stroke()
        g.setLineDash([])
        const h = handSpot()
        under(g, h, F.solve(S.doll), 0.26)
        put(g, h, () => F.doll(g, S.doll))
      }
    }
    place()
  }
  const handSpot = (): Spot => {
    const [hx, hy] = hand ?? [l.hand.x, l.hand.y]
    const t = l.behind
    // it gets smaller on its way to the back of the room
    const q = Math.max(0, Math.min(1, (l.hand.y - hy) / (l.hand.y - t.y)))
    return { x: hx, y: hy, k: l.hand.k + (t.k - l.hand.k) * q }
  }
  /** The sheet on the desk: what has been seen, drawn small. */
  const log = (g: CanvasRenderingContext2D, dx: number) => {
    const p = l.paper
    const n = S.log.slice(-5)
    n.forEach((s, i) => {
      const d = F.solve(s.pose)
      const k = Math.min((p.h * 0.6) / Math.max(120, -d.top), (p.w * 0.17) / Math.max(60, d.box[1] - d.box[0]))
      g.setTransform(dpr, 0, 0, dpr, dx * dpr, 0)
      g.translate(p.x, p.y)
      g.rotate(-0.05)
      g.translate(p.w * (-0.4 + i * 0.2) - ((d.box[0] + d.box[1]) / 2) * k, p.h * 0.3)
      g.scale(k, k)
      g.fillStyle = '#2c1524'
      g.fill(new Path2D(F.flat(s.pose)))
    })
  }
  /** Buttons that sit on things of the picture. */
  const place = () => {
    const at = S.side === 1 && !turning && !grab?.on && S.dollAt === 'desk'
    grips.forEach((b) => {
      b.hidden = !at
      if (!at) return
      const p = F.gripAt(shown, b.dataset.g as Grip)
      b.style.transform = `translate(${(l.W / 2 + p[0] * l.desk.k - 24).toFixed(1)}px, ${(l.desk.hip + p[1] * l.desk.k - 24).toFixed(1)}px)`
    })
    held.hidden = !(S.side === 0 && !turning && !grab?.on && S.dollAt === 'hand')
    if (!held.hidden) {
      const h = handSpot()
      held.style.width = `${Math.max(60, 74 * h.k).toFixed(0)}px`
      held.style.height = `${(176 * h.k).toFixed(0)}px`
      held.style.transform = `translate(${(l.W / 2 + h.x).toFixed(1)}px, ${h.y.toFixed(1)}px) translate(-50%, -96%)`
    }
  }

  // ------------------------------------------------ Rui
  let turn = 0
  const say = async (k: Say) => {
    const me = ++turn
    const door = k === 'both'
    sayP.innerHTML = `<b>${esc((door ? T.door : T.who)[L])}</b>${esc(SAY[k][L])}`
    sayP.classList.remove('is-new')
    void sayP.offsetWidth
    sayP.classList.add('is-on', 'is-new')
    const v = await voice(`650.${k}`, { through: door ? 'dry' : 'radio', pan: door ? 0.3 : 0 })
    if (tm.dead || me !== turn) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 300 : 900 + SAY[k][L].length * 42)
  }
  const quiet = () => (turn++, sayP.classList.remove('is-on'))
  const speak = (k: Say) => tm.also(say(k))
  /** Said to whoever has been still for a while: what can be done from here. */
  const hint = (): Say => (S.dollAt === 'hand' ? 'put' : S.side === 0 ? (S.i || S.prank || S.night ? 'turn' : 'start') : S.prank ? 'look' : near(S.cur.id) ? (S.i || S.night ? 'look' : 'dark') : S.offer ? 'idea' : S.cur.id === 'copy' ? 'toy' : S.i ? 'look' : 'doll')
  const help = stuck(() => speak(hint()), { after: 24, times: 3, when: () => !S.over && !turning })

  // ------------------------------------------------ the one button always says what comes next
  const label = () => {
    const k = S.dollAt === 'hand' ? 'put' : S.side === 0 ? 'away' : S.offer && S.dollAt === 'desk' ? 'take' : 'look'
    act.dataset.do = k
    act.innerHTML = `<span>${T[k][L]}</span><svg viewBox="0 0 28 20" aria-hidden="true"><path d="${k === 'put' ? 'M14 3v12M8 10l6 6l6-6' : 'M3 14C6 5 18 3 23 9M23.500 2.500L23 9.300L16.300 9'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    act.hidden = S.over
    stage.dataset.side = S.side ? 'desk' : 'room'
    stage.dataset.look = S.cur.id
    stage.dataset.prank = String(S.prank)
    root.classList.toggle('is-over', S.over)
  }

  // ------------------------------------------------ turning round
  let turning = false
  let grab: { id: number; x: number; y: number; u: number; on: boolean; t: number } | null = null
  const near = (id: Look) => NEAR.includes(id)
  const first1 = () => !S.i && !S.night
  /** The room has just gone out of sight: whatever happens there happens now. */
  const gone = () => {
    if (S.dollAt === 'hand') S.dollAt = 'desk'
    // another night: it goes on from the pose it was taught
    if (S.prank === 3) Object.assign(S, fresh(), later(S.doll), { side: S.side })
    if (S.prank === 1) S.cur = { id: 'corner', pose: F.CURLED }
    else if (S.prank === 2) (S.cur = { id: 'both', pose: F.CLOSER }), (S.dollAt = 'head')
    else {
      const n = plan(S).length
      const id = S.i < n ? plan(S)[S.i] : FREE[(S.i - n) % FREE.length]
      // the very first time it waits until the visitor is busy
      if (id === 'boo' && first1() && !S.early) return
      // and once they know it, it bends lower
      S.cur = { id, pose: id === 'copy' ? S.doll : id === 'boo' && !first1() ? F.CLOSER : FIXED[id] }
    }
  }
  /** The wall gets darker, slowly: this is the only way it ever announces itself. */
  let dusk = 0
  /** The clock and the lamp of the room. They go quiet with the shadow, and come back once it has been seen. */
  let bed: Layer[] = []
  const BED = [0.1, 0.05]
  const silent = (yes: boolean) => bed.forEach((b, i) => b.set(yes ? 0 : BED[i], yes ? 3 : 7))
  const spread = async () => {
    const me = ++dusk
    silent(true)
    cap(x('no sound at all', 'nenhum barulho'))
    sr.textContent = SHADOW[S.cur.id][L]
    await tm.frames((dt) => {
      if (me !== dusk) return true
      shade = Math.min(1, shade + dt / (reduced ? 0.6 : 1.5))
      draw()
      return shade >= 1
    })
    // for whoever takes long the shadow fades, and comes back lower: that is how they find it when they turn
    await tm.wait(13000)
    if (me !== dusk || S.cur.pose !== F.LOOM) return
    for (const up of [false, true]) {
      await tm.frames((dt) => {
        if (me !== dusk) return true
        shade = Math.max(0.02, Math.min(1, shade + (up ? dt : -dt) / 1.2))
        draw()
        return up ? shade >= 1 : shade <= 0.02
      })
      // never while any of the room is in the picture
      while (me === dusk && (turning || grab?.on)) await tm.wait(200)
      if (me !== dusk) return
      if (!up) S.cur = { id: 'boo', pose: F.CLOSER }
    }
  }
  let first = false
  /** The visitor has touched the doll for the first time, so it can come. */
  const come = async () => {
    if (first || !first1() || S.cur.id !== 'sky' || S.side !== 1) return
    first = true
    await tm.wait(900)
    // never while any of the room is in the picture
    while (S.side === 1 && (turning || grab?.on)) await tm.wait(200)
    if (S.side !== 1 || S.cur.id !== 'sky') return void (first = false)
    S.cur = { id: 'boo', pose: F.LOOM }
    label()
    tm.also(spread())
    await tm.wait(1300)
    if (S.side === 1 && S.cur.id === 'boo') speak('dark')
  }
  const arrive = async (side: 0 | 1) => {
    S.side = side
    label()
    draw()
    if (side === 1) {
      if (S.prank === 1) return speak('hush')
      if (S.prank === 2) { tm.also(spread()); await tm.wait(1200); return S.side === 1 && !turning ? speak('two') : undefined }
      S.offer = S.i >= plan(S).length && !near(S.cur.id)
      label()
      if (first1() && near(S.cur.id)) { tm.also(spread()); await tm.wait(1300); return S.side === 1 && !turning ? speak('dark') : undefined }
      if (first1()) {
        speak('doll')
        tm.also(tm.wait(9000).then(come))
        return
      }
      if (near(S.cur.id)) tm.also(spread())
      if (S.offer) speak(S.i === plan(S).length ? 'idea' : 'free')
      else if (S.cur.id === 'peek' && S.i < plan(S).length) speak('again')
      else if (S.cur.id === 'table' && S.i === 2) speak('nothing')
      else if (S.cur.id === 'copy') speak('toy')
      // when it comes back over them, Rui says nothing: there is the wall, and there is the button
      else quiet()
      return
    }
    dusk++
    shade = 0
    silent(false)
    const c = S.cur
    sr.textContent = POSE[c.id][1][L]
    if (S.dollAt === 'hand') return speak('put')
    if (c.id === 'sky') return (S.early = true), speak('still')
    help.ok()
    // three soft notes when it was found somewhere in the room. Right behind the visitor, nothing sounds
    if (!near(c.id) && c.id !== 'corner') [392, 523, 659].forEach((f, i) => note({ f, type: 'triangle', dur: 0.16, vol: 0.026, at: i * 0.09, attack: 0.02 }))
    if (S.log.length < 40 && (S.log[S.log.length - 1]?.id !== c.id || c.id === 'copy')) S.log.push({ id: c.id, pose: c.pose })
    if (S.prank === 1) { S.prank = 2; label(); return speak('corner') }
    if (c.id === 'both') return tm.also(finish())
    S.i++
    if (c.id === 'copy') setNote('650.pose', S.doll)
    keep(S)
    const k: (Say | '')[] = S.night ? ['copy1', '', 'slow'] : ['boo', 'peek', 'table', 'chair', 'copy1', 'slow']
    const w = k[S.i - 1]
    if (w) speak(w)
    else quiet()
  }
  /** Goes on from wherever the finger let go to the side it was going to. */
  const swing = async (to: number) => {
    if (turning) return
    turning = true
    const from = u
    const side = ((((Math.round(to) % 2) + 2) % 2) as 0 | 1)
    const was = S.side
    place()
    if (side !== was) quiet(), sfx('tecido', { vol: 0.14, rate: 0.9 })
    if (reduced) {
      stage.classList.add('is-blank')
      await tm.wait(280)
      if (side === 1 && was === 0) gone()
      u = to
      paint()
      stage.classList.remove('is-blank')
      await tm.wait(280)
    } else {
      let k = 0
      let swapped = side === was
      const time = 0.35 + 0.6 * Math.min(1, Math.abs(to - from))
      await tm.frames((dt) => {
        k = Math.min(1, k + dt / time)
        u = from + (to - from) * (1 - Math.pow(1 - k, 3) * (1 + 2 * k * (from === Math.round(from) ? 1 : 0)))
        if (!swapped && side === 1 && !inSight()) (swapped = true), gone()
        paint()
        return k >= 1
      })
      if (!swapped && side === 1) gone()
    }
    u = side
    turning = false
    if (side !== was) await arrive(side)
    else label()
    draw()
  }
  /** The shadow always comes first. Whoever turns the moment they arrive is held until it is on the wall, under a second. */
  const warned = () => !(S.side === 1 && near(S.cur.id) && shade < 0.55)
  let asked = false
  const go = async (to: number) => {
    if (asked || turning) return
    asked = true
    while (!warned()) await tm.wait(60)
    asked = false
    await swing(u + to)
  }
  /** Is any of it still in the picture? */
  const inSight = () => {
    const s = spotOf(S.cur.id)
    const b = F.solve(S.cur.pose)
    const m = l.W / 2 + off(0) + s.x
    return m + b.box[1] * s.k > -20 && m + b.box[0] * s.k < l.W + 20
  }
  const act1 = () => {
    if (turning || asked || grab || S.over) return
    const k = act.dataset.do
    if (k === 'put') return tm.also(leave())
    if (k === 'take') {
      // the statue goes back to the middle and to its sky: nobody is watching yet
      S.dollAt = 'hand'
      S.cur = { id: 'sky', pose: F.SKY }
      dusk++
      shade = 0
      hand = null
      sfx('passo-madeira', { vol: 0.2, rate: 1.7 })
    }
    tm.also(go(1))
  }

  // ------------------------------------------------ somebody turns up behind it
  let carrying: { id: number; x: number; y: number; hx: number; hy: number } | null = null
  const slide = async (to: Pt) => {
    const [ax, ay] = hand ?? [l.hand.x, l.hand.y]
    let k = 0
    await tm.frames((dt) => {
      k = Math.min(1, k + dt / (reduced ? 0.05 : 0.5))
      const e = k * k * (3 - 2 * k)
      hand = [ax + (to[0] - ax) * e, ay + (to[1] - ay) * e]
      paint()
      return k >= 1
    })
  }
  let busy = false
  const leave = async () => {
    if (busy || S.dollAt !== 'hand') return
    busy = true
    await slide([l.behind.x, l.behind.y])
    busy = false
    S.dollAt = 'floor'
    S.prank = 1
    hand = null
    sfx('passo-madeira', { vol: 0.24, rate: 1.5, pan: 0.3 })
    label()
    paint()
    if (document.activeElement === held || document.activeElement === document.body) act.focus({ preventScroll: true })
    speak('placed')
  }

  // ------------------------------------------------ the end of the shift
  const finish = async () => {
    S.prank = 3
    turning = true
    setNote('650.pose', S.doll)
    keep({ ...S, night: 1, i: 0 })
    label()
    act.hidden = true
    // the eyes first; the door comes later, and softly
    await tm.wait(2200)
    sfx('porta-madeira', { vol: 0.07, pan: 0.4 })
    await tm.wait(500)
    await say('both')
    await tm.wait(500)
    S.over = true
    end()
  }
  const end = () => {
    quiet()
    label()
    const pick: Seen[] = []
    // one of each, in the order they came, and the last pose of the visitor
    for (const s of S.log) { const i = pick.findIndex((q) => q.id === s.id); if (i >= 0) pick[i] = s; else pick.push(s) }
    $('.ss-poses').innerHTML = pick.map((s) => {
      const b = F.solve(s.pose)
      const w = Math.max(b.box[1] - b.box[0], 60) + 10
      const h = Math.max(-b.top, 100) + (s.id === 'both' ? 34 : 6)
      const m = (b.box[0] + b.box[1]) / 2
      const rider = s.id === 'both' ? `<path transform="translate(${b.head[0] + 1} ${b.head[1] - 5}) scale(.26)" d="${F.flat(F.RIDE, 'hip')}" fill="#a7553a"/>` : ''
      return `<li><svg viewBox="${(m - w / 2).toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} ${(h + 3).toFixed(1)}" aria-hidden="true">${rider}<path d="${F.flat(s.pose)}"/></svg><span>${esc(POSE[s.id][0][L])}</span></li>`
    }).join('')
    sheet.hidden = false
    sfx('papel', { vol: 0.25 })
    focusEnd($('.ss-sheet h2'))
  }
  $('.ss-more').onclick = () => {
    sheet.hidden = true
    S.over = false
    turning = false
    label()
    act.focus({ preventScroll: true })
    tm.also(swing(u + 1))
  }

  // ------------------------------------------------ hands
  const offs: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement, k: K, f: (e: HTMLElementEventMap[K]) => void) => { e.addEventListener(k, f); offs.push(() => e.removeEventListener(k, f)) }
  let limb: { id: number; k: Grip; dx: number; dy: number; tick: number } | null = null
  const local = (e: PointerEvent): Pt => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left - l.W / 2) / l.desk.k, (e.clientY - r.top - l.desk.hip) / l.desk.k] }
  const moved = (p: Pose) => {
    const s = (q: Pose) => q.al[0] + q.al[1] + q.ar[0] + q.ar[1] + q.ll[0] + q.ll[1] + q.lr[0] + q.lr[1] + q.head
    if (limb) limb.tick += Math.abs(s(p) - s(S.doll))
    if (limb && limb.tick > 26) {
      // the joints are stiff, and creak a little
      limb.tick = 0
      note({ f: 330 + Math.random() * 90, to: 260, type: 'triangle', dur: 0.035, vol: 0.022 })
    }
    const far = F.apart(shown, p) > 24
    S.doll = p
    // behind the visitor, the statue follows until they turn round
    if (S.side === 1 && S.cur.id === 'copy') S.cur = { id: 'copy', pose: p }
    if (reduced || (!far && !swaying)) return (shown = p), draw()
    if (swaying) return
    swaying = true
    let t = 0
    tm.also(tm.frames((dt) => {
      t += dt
      shown = F.between(shown, S.doll, 1 - Math.exp(-dt * 20))
      const near = t > 0.12 && F.apart(shown, S.doll) < 3
      if (near) (shown = S.doll), (swaying = false)
      draw()
      return near
    }))
  }
  let swaying = false
  // a drag that ends moving is a fling to the browser, and the next tap would be lost
  const still = (e: TouchEvent) => void (e.cancelable && e.preventDefault())
  grips.forEach((b) => {
    const k = b.dataset.g as Grip
    on(b, 'pointerdown', (e) => {
      if (e.button || limb || turning) return
      // on a phone the ends may meet: the nearest one to the finger answers
      const q = local(e)
      const far = (g: Grip) => { const p = F.gripAt(S.doll, g); return Math.hypot(p[0] - q[0], p[1] - q[1]) }
      const g = F.GRIPS.reduce((a, c) => (far(c) < far(a) - 0.5 ? c : a), k)
      const p = F.gripAt(S.doll, g)
      limb = { id: e.pointerId, k: g, dx: p[0] - q[0], dy: p[1] - q[1], tick: 0 }
      lift = g
      b.setPointerCapture(e.pointerId)
      stage.classList.add('is-held')
      draw()
    })
    on(b, 'pointermove', (e) => {
      if (limb?.id !== e.pointerId) return
      const q = local(e)
      moved(F.pull(S.doll, limb.k, [q[0] + limb.dx, q[1] + limb.dy]))
    })
    const drop = (e: PointerEvent) => {
      if (limb?.id !== e.pointerId) return
      limb = null
      lift = null
      stage.classList.remove('is-held')
      help.ok()
      draw()
      tm.also(come())
    }
    on(b, 'pointerup', drop)
    on(b, 'pointercancel', drop)
    on(b, 'touchmove', still)
    on(b, 'focus', () => ((lift = b.matches(':focus-visible') ? k : null), draw()))
    on(b, 'blur', () => ((lift = null), draw()))
    on(b, 'keydown', (e) => {
      const d: Record<string, Pt> = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, -7], ArrowDown: [0, 7] }
      if (!d[e.key]) return
      e.preventDefault()
      e.stopPropagation()
      const p = F.gripAt(S.doll, k)
      const n = F.pull(S.doll, k, [p[0] + d[e.key][0], p[1] + d[e.key][1]])
      note({ f: 330, to: 260, type: 'triangle', dur: 0.035, vol: 0.02 })
      moved(n)
      tm.also(come())
    })
  })
  on(held, 'pointerdown', (e) => {
    if (e.button || busy) return
    const [hx, hy] = hand ?? [l.hand.x, l.hand.y]
    carrying = { id: e.pointerId, x: e.clientX, y: e.clientY, hx, hy }
    held.setPointerCapture(e.pointerId)
    stage.classList.add('is-held')
  })
  on(held, 'pointermove', (e) => {
    if (carrying?.id !== e.pointerId) return
    hand = [Math.max(-l.W / 2 + 30, Math.min(l.W / 2 - 30, carrying.hx + e.clientX - carrying.x)), Math.max(l.behind.y - 30, Math.min(l.H - 20, carrying.hy + e.clientY - carrying.y))]
    draw()
  })
  const letGo = (e: PointerEvent) => {
    if (carrying?.id !== e.pointerId) return
    const far = Math.hypot(e.clientX - carrying.x, e.clientY - carrying.y)
    carrying = null
    stage.classList.remove('is-held')
    if (far < 6) return tm.also(leave())
    const [hx, hy] = hand!
    if (Math.hypot(hx - l.behind.x, (hy - l.behind.y) * 1.4) < Math.max(70, 80 * l.behind.k)) return tm.also(leave())
    busy = true
    tm.also(slide([l.hand.x, l.hand.y]).then(() => ((busy = false), (hand = null), draw())))
  }
  on(held, 'pointerup', letGo)
  on(held, 'pointercancel', letGo)
  on(held, 'touchmove', still)
  on(held, 'click', (e) => { if (!e.detail) tm.also(leave()) })
  on(act, 'click', act1)

  // the room itself is what is dragged. It follows the finger one to one
  on(stage, 'pointerdown', (e) => {
    if (e.button || turning || asked || grab || S.over || busy || (e.target as HTMLElement).closest('button, .ss-sheet')) return
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, u, on: false, t: performance.now() }
  })
  on(stage, 'pointermove', (e) => {
    if (grab?.id !== e.pointerId) return
    const d = e.clientX - grab.x
    if (!grab.on) {
      if (Math.abs(d) < 7 || !warned()) return
      grab.on = true
      grab.x = e.clientX
      stage.setPointerCapture(e.pointerId)
      stage.classList.add('is-turn')
      return
    }
    if (reduced) return
    const v = Math.max(-0.98, Math.min(0.98, -d / l.D))
    u = grab.u + v
    draw()
  })
  const stopDrag = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return
    const w = grab
    grab = null
    stage.classList.remove('is-turn')
    const d = e.clientX - w.x
    // a flick made before the shadow was there still counts
    if (!w.on) return e.type === 'pointerup' && Math.abs(d) > 40 ? tm.also(go(-Math.sign(d))) : draw()
    const v = -d / l.D
    const far = e.type === 'pointerup' && (Math.abs(v) > 0.2 || (Math.abs(v) > 0.05 && performance.now() - w.t < 350))
    tm.also(swing(w.u + (far ? Math.sign(v) : 0)))
  }
  on(stage, 'pointerup', stopDrag)
  on(stage, 'pointercancel', stopDrag)
  on(stage, 'touchmove', (e) => { if (grab?.on) still(e) })
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || scrollY > stage.clientHeight * 0.6 || turning || grab || S.over || busy) return
    if (document.querySelector('dialog[open], .mn-p:not([hidden]), .gate:not([hidden])') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    tm.also(go(e.key === 'ArrowRight' ? 1 : -1))
  }
  addEventListener('keydown', onKey)

  // ------------------------------------------------ and it begins
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  size()
  void document.fonts?.load("800 20px 'Sofia Sans'").then(() => !tm.dead && size())
  label()
  void ctx.entered.then(async () => {
    if (tm.dead) return
    // back halfway, with it still behind the visitor: the room is already quiet
    const hushed = S.side === 1 && near(S.cur.id) && !S.over
    bed = [loop('relogio', hushed ? 0 : BED[0]), loop('lampada', hushed ? 0 : BED[1])]
    if (S.over) return end()
    if (S.side === 1) { if (near(S.cur.id)) shade = 1, draw(); return }
    await tm.wait(500)
    if (S.dollAt === 'hand') speak('put')
    else if (!again || first1()) speak(S.cur.id === 'copy' ? 'back' : S.i ? 'turn' : 'start')
  }).catch((e) => { if (e !== GONE) throw e })
  ctx.onEnd(() => {
    left = { at: performance.now(), s: { ...S, dollAt: S.dollAt } }
    if (S.prank === 3) left.s.over = true
    tm.stop()
    help.stop()
    ro.disconnect()
    cancelAnimationFrame(queued)
    removeEventListener('keydown', onKey)
    offs.forEach((f) => f())
    bed.forEach((b) => b.stop(0.4))
  })
}

export function view() {
  setHere(...HERE)
  return scpPage({
    id: '650',
    body: (L) => `<section class="ss" aria-label="${T.scene[L]}">
      <canvas class="ss-back" aria-hidden="true"></canvas>
      <div class="ss-head"><h1>SCP-650</h1><p>${T.name[L]}</p></div>
      <canvas class="ss-front" aria-hidden="true"></canvas>
      ${F.GRIPS.map((g) => `<button type="button" class="ss-grip" data-g="${g}" aria-label="${GRIP[g][L]}" hidden></button>`).join('')}
      <button type="button" class="ss-doll" aria-label="${T.held[L]}" hidden></button>
      <p class="ss-say" role="status"></p>
      <p class="sr-only ss-sr" role="status"></p>
      <button type="button" class="ss-act"></button>
      <div class="ss-sheet" hidden><h2>${T.sheet[L]}</h2><ul class="ss-poses"></ul><p>${T.watch[L]}</p><button type="button" class="ss-more">${T.again[L]}</button></div>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
