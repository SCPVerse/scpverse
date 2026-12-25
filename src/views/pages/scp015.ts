// SCP-015, Pipe Nightmare: a warehouse full of pipes that grow while nobody is looking. The only thing a person may do in there
// is rest a bare hand on a pipe. The eyes shut, the palm tells what runs inside, and meanwhile the wall has grown. Three knocks
// come from somewhere, and whoever follows them ends at a pipe of glass. Tools, repairs and blows are answered by a burst.
import './scp015.css'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { at, ease, INK, lim, mix, near, rope, TONE, type Pt } from './scp015-pipes'
import { BEATS, inside, LID, outline, push, ripple, ROUND } from './scp015-in'
import { box, drops, fist, hand, jet, other, warm } from './scp015-hand'
import { boxAt as crate, GLASS, layWall, MOST, paintWall, paintYard, reach, scale, WALLS, yard, type Laid } from './scp015-walls'
import { ABOUT, COMES, CONTAIN, FEEL, HERE, MADE, OURS, SAY, T, WHO, type SayId } from './scp015-lines'

type St = 'tool' | 'burst' | 'wall' | 'pass' | 'glass' | 'back' | 'end'
interface Kept { times: number; grown: number; told: boolean }
interface State { st: St; wall: number; grown: number[]; oil: boolean; met: boolean; told: boolean }
const fresh = (k: Kept | null): State => ({ st: k ? 'wall' : 'tool', wall: 0, grown: [k ? lim(k.grown + 2.5, 0, MOST) : 0, 0, 0], oil: false, met: false, told: !!k?.told })
/** What was going on when the language or the calm changed: the page is built again and goes on from there. */
let left: { at: number; s: State } | null = null
const SEA: [string, string, string] = ['#2c8791', '#8fd8d2', '#f2fffa']
const OIL: [string, string, string] = ['#17101d', '#4b3a5e', '#a98fc4']

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.pn')
  const cv = $<HTMLCanvasElement>('.pn-cv')
  const g = cv.getContext('2d')!
  const sayP = $('.pn-say')
  const feelP = $('.pn-feel')
  const sr = $('.pn-sr')
  const handB = $<HTMLButtonElement>('.pn-hand')
  const boxB = $<HTMLButtonElement>('.pn-box')
  const fixB = $<HTMLButtonElement>('.pn-fix')
  const ropeB = $<HTMLButtonElement>('.pn-rope')
  const capB = $<HTMLButtonElement>('.pn-cap')
  const tag = $('.pn-tag')
  const tm = new Time()
  const kept = getNote<Kept | null>('015', null)
  const been = !!left && performance.now() - left.at < 500
  const S: State = been ? left!.s : fresh(kept)
  left = null
  if (S.st === 'burst') S.st = S.wall === 2 ? 'glass' : S.wall || S.told ? 'wall' : 'tool'
  if (S.st === 'pass') S.st = S.wall === 2 ? 'glass' : 'wall'
  if (S.st === 'back') S.st = 'end'

  // ------------------------------------------------ the picture
  let W = 0, H = 0, u = 1, k = 1, dpr = 1
  let laid: Laid = { runs: [], grow: [], hole: [0, 0] }
  const wallCv = document.createElement('canvas')
  const touchCv = document.createElement('canvas')
  let leak: Pt = [0, 0]
  let boxAt: Pt = [0, 0]
  const paint = () => {
    wallCv.width = Math.round(W * dpr)
    wallCv.height = Math.round(H * dpr)
    const c = wallCv.getContext('2d')!
    c.scale(dpr, dpr)
    if (S.st === 'end') paintYard(c, W, H)
    else paintWall(c, S.wall, laid, W, H, u, S.grown[S.wall], S.wall ? undefined : title)
  }

  /** Everything that moves. `eye`: 0 open, 1 shut. */
  const V = { eye: 0, eyeTo: 0, x: 0, y: 0, tx: 0, ty: 0, flat: 0, swell: 0, swellTo: 0, meet: 0, ox: 0, oy: 0, no: -9, jet: -1, drop: -1, zoom: 1, dark: 0, ropeLit: 0, drip: -1, tool: S.st === 'tool' ? 1 : 0 }
  let ink = SEA
  let swellAt: Pt[] = []
  /** The pipe under the palm, and how far along it. */
  let on: { n: number; s: number } | null = null
  /** On the wide glass the hand rests where it was put, not on the middle line. */
  let lat = 0
  const pipes = () => [...laid.runs, ...laid.grow]
  const pipe = (n: number) => laid.runs[n] ?? laid.grow[n - laid.runs.length]
  /** How much of it there is: the new ones are still coming. */
  const long = (n: number) => (n < laid.runs.length ? laid.runs[n].len : reach(S.wall, laid, S.grown[S.wall], u)[n - laid.runs.length])
  let pick = { n: Math.max(0, WALLS[S.wall].knock), s: 0 }
  let t = 0
  let t0 = -99
  let raf = 0
  let last = 0
  const clock = () => performance.now() / 1000
  const from = (): Pt => [W / 2 + (V.x - W / 2) * 0.45 + 70 * u, H + 70]
  const rest = (): Pt => (W < H ? [W * 0.6, H * 0.8] : [W * 0.5, H * 0.76])
  /** The three pipes next to a point. Never the glass one: there it is the others, under it, that swell. */
  const swollen = (x: number, y: number): Pt[] => laid.runs.filter((r) => r.m !== 'glass')
    .map((r) => { const [s, d] = near(r, x, S.wall === 2 ? H * 0.5 + 275 * u : y); const [a, b] = at(r, lim(s, 40, r.len - 40)); return { p: [lim(a, 20, W - 20), lim(b, 30, H - 40)] as Pt, d } })
    .sort((a, b) => a.d - b.d).slice(0, 3).map((q) => q.p)

  const lids = () => {
    const e = ease(V.eye)
    if (e <= 0) return
    if (calm) (g.globalAlpha = e), (g.fillStyle = LID), g.fillRect(0, 0, W, H), (g.globalAlpha = 1)
    else {
      const m = H * 0.5
      const y = m * e * 1.06
      const bow = H * 0.2 * (1 - e)
      g.fillStyle = LID
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y - bow); g.quadraticCurveTo(W / 2, y + bow, W, y - bow); g.lineTo(W, 0); g.fill()
      g.beginPath(); g.moveTo(0, H); g.lineTo(0, H - y + bow); g.quadraticCurveTo(W / 2, H - y - bow, W, H - y + bow); g.lineTo(W, H); g.fill()
      if (e < 0.97) {
        g.strokeStyle = '#6d2a2c'; g.lineWidth = 7
        g.beginPath(); g.moveTo(0, y - bow); g.quadraticCurveTo(W / 2, y + bow, W, y - bow); g.moveTo(0, H - y + bow); g.quadraticCurveTo(W / 2, H - y - bow, W, H - y + bow); g.stroke()
      }
    }
  }
  const sense = (al: number) => {
    if (al <= 0 || !on) return
    const r = pipe(on.n)
    const [x, y] = at(r, on.s)
    const R = lim(210 * u, 132, 250)
    g.save()
    g.globalAlpha = al
    const c0 = g.createRadialGradient(x, y, 10, x, y, R * 2.2)
    c0.addColorStop(0, 'rgb(142 56 48 / 0.85)'); c0.addColorStop(1, 'rgb(142 56 48 / 0)')
    g.fillStyle = c0
    g.fillRect(0, 0, W, H)
    const since = clock() - t0
    if (r.has === 'knock') outline(g, r, 0.22)
    else if (S.wall < 2) push(g, x, y, ...laid.hole, since, calm)
    // only what is near the palm is felt
    const z = Math.ceil(R * 2 * dpr)
    if (touchCv.width !== z) touchCv.width = touchCv.height = z
    const c = touchCv.getContext('2d')!
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.globalCompositeOperation = 'source-over'
    c.clearRect(0, 0, z, z)
    c.setTransform(dpr, 0, 0, dpr, (R - x) * dpr, (R - y) * dpr)
    inside(c, r, on.s, R + 30, calm ? 1.3 : t, r.has, long(on.n))
    c.globalCompositeOperation = 'destination-in'
    const m = c.createRadialGradient(x, y, R * 0.5, x, y, R)
    m.addColorStop(0, '#000'); m.addColorStop(1, 'rgb(0 0 0 / 0)')
    c.fillStyle = m
    c.fillRect(x - R, y - R, R * 2, R * 2)
    g.drawImage(touchCv, x - R, y - R, R * 2, R * 2)
    if (r.has === 'knock') ripple(g, r, on.s, since, calm)
    warm(g, x, y, k)
    g.restore()
  }
  const draw = () => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const shake = calm ? 0 : Math.sin(t * 34) * V.swell * 1.8
    const [hx, hy] = laid.hole
    if (V.eye < 1) {
      g.save()
      if (V.zoom !== 1) (g.translate(hx, hy), g.scale(V.zoom, V.zoom), g.translate(-hx, -hy))
      g.drawImage(wallCv, shake, 0, W, H)
      if (S.st !== 'end') scene(shake)
      g.restore()
    }
    lids()
    sense(ease((V.eye - 0.55) / 0.45))
    if (V.jet >= 0) jet(g, W, H, swellAt, t, V.jet, ink, calm)
    if (V.drop >= 0) drops(g, W, H, V.drop, ink)
    if (V.dark > 0) (g.fillStyle = `rgb(9 23 20 / ${V.dark})`), g.fillRect(0, 0, W, H)
  }
  const scene = (shake: number) => {
    const since = clock() - t0
    // pipes about to burst swell first
    if (V.swell > 0.02) for (const [x, y] of swellAt) {
      const r = laid.runs.reduce((a, b) => (near(a, x, y)[1] < near(b, x, y)[1] ? a : b))
      const [s] = near(r, x, y)
      const [px, py, tx, ty] = at(r, s)
      const [, body, light, glint] = TONE[r.m]
      const [a, b] = [r.w * (0.62 + 0.4 * V.swell), r.w * (0.5 + 0.2 * V.swell)]
      g.save(); g.translate(px + shake, py); g.rotate(Math.atan2(ty, tx))
      for (const [c, m, o] of [[INK, 1.05, 0], [body, 1, 0], [light, 0.66, -0.16], [glint, 0.24, -0.34]] as const) (g.fillStyle = c), g.beginPath(), g.ellipse(o * b, o * b, a * m, b * m, 0, 0, 7), g.fill()
      g.restore()
    }
    if (S.wall < 2 && S.st !== 'back' && since >= 0 && since < 2 && V.zoom === 1) {
      // the knock, for whoever has no sound: arcs at the gap, and dust off the pipes
      const [x, y] = laid.hole
      for (const b of BEATS) {
        const q = (since - b) / 0.9
        if (q < 0 || q > 1) continue
        g.lineCap = 'round'
        // a dark edge under the pale line: the wall is pale too
        for (const [c, wd] of [[`rgb(28 42 39 / ${((1 - q) * 0.75).toFixed(2)})`, 12], [`rgb(253 246 226 / ${Math.sqrt(1 - q).toFixed(2)})`, 7]] as const) for (const d of [-1, 1]) ((g.strokeStyle = c), (g.lineWidth = wd), g.beginPath(), g.arc(x, y, (calm ? 120 : 106 + q * 34) * u + 8, (d < 0 ? Math.PI : 0) - 0.42, (d < 0 ? Math.PI : 0) + 0.42), g.stroke())
      }
    }
    if (S.wall === 0) {
      if (V.tool || S.st === 'tool' || S.st === 'burst') {
        // the joint that drips
        const [x, y] = leak
        g.fillStyle = '#bfeae4'; g.beginPath(); g.ellipse(x, y, 6 * u + 2, 8 * u + 2, 0, 0, 7); g.fill()
        if (V.drip >= 0) (g.fillStyle = '#e9fffb'), g.beginPath(), g.ellipse(x, y + V.drip * V.drip * (H - y), 4.5, 8, 0, 0, 7), g.fill()
      }
      box(g, ...boxAt, k * 0.92, !V.tool)
    }
    if (S.wall === 2 || S.st === 'back') line()
    if (S.wall === 2 && V.meet > 0) other(g, V.ox + 7 * k, V.oy - 9 * k, k * 1.02, V.meet, calm ? (clock() - V.no < 1.6 ? 0.16 : 0) : Math.sin((clock() - V.no) * 9) * 0.17 * lim(1.6 - (clock() - V.no)))
    if (S.st === 'pass' || S.st === 'back' || V.jet >= 0) return
    if (V.tool) fist(g, V.x, V.y, k, from(), 0.12)
    else if (S.wall === 2 && on?.n === GLASS && V.flat > 0.5) warm(g, V.x, V.y, k, 0.95), V.meet < 0.4 && ghost(1 - V.meet * 2.5)
    else hand(g, V.x, V.y, k, from(), V.flat)
  }
  const ghost = (al: number) => { g.save(); g.globalAlpha = al; hand(g, V.x, V.y, k, from(), 1); g.restore() }
  const line = () => {
    const y = H * (W < H ? 0.86 : 0.85)
    rope(g, S.st === 'back' ? [[W * 0.5, H * 1.02], [W * 0.44, H * 0.8], [laid.hole[0], laid.hole[1] + 30 * u]] : [[-20, y - 8 * u], [W * 0.3, y + 34 * u], [W * 0.62, y + 26 * u], [W + 20, y - 22 * u]], u, V.ropeLit)
  }

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt
    let busy = false
    const go = (key: 'eye' | 'swell', to: number, sec: number) => { if (V[key] !== to) (V[key] = to > V[key] ? Math.min(to, V[key] + dt / sec) : Math.max(to, V[key] - dt / sec)), (busy = true) }
    const was = V.eye
    go('eye', V.eyeTo, 0.44)
    if (was < 0.98 && V.eye >= 0.98) shut()
    go('swell', V.swellTo, calm ? 0.1 : 0.5)
    if (V.swell > 0) busy = true
    const f = on && on.n !== GLASS ? 26 : 20
    for (const [a, b] of [['x', 'tx'], ['y', 'ty']] as const) if (Math.abs(V[a] - V[b]) > 0.3) (V[a] = mix(V[a], V[b], 1 - Math.exp(-dt * f))), (busy = true)
    const flat = on ? 1 : 0
    if (V.flat !== flat) (V.flat = lim(V.flat + Math.sign(flat - V.flat) * dt * 6)), (busy = true)
    if (S.wall === 2 && (S.st === 'glass' || S.st === 'pass')) {
      const with_ = on?.n === GLASS && clock() - downAt > 0.7
      const to = with_ || S.met || answering || clock() - V.no < 2.4 ? 1 : 0
      if (V.meet !== to) (V.meet = lim(V.meet + Math.sign(to - V.meet) * dt * 0.5)), (busy = true)
      if (with_) {
        if (Math.abs(V.ox - V.x) + Math.abs(V.oy - V.y) > 0.6) (V.ox = mix(V.ox, V.x, 1 - Math.exp(-dt * 3.4))), (V.oy = mix(V.oy, V.y, 1 - Math.exp(-dt * 3.4))), (busy = true)
        if (V.meet > 0.8 && !S.met) meet()
      } else if (on?.n === GLASS) busy = true
      if (clock() - V.no < 2.5) busy = true
    }
    if (V.drop >= 0) (V.drop += dt / 1.7), V.drop >= 1 && (V.drop = -1), (busy = true)
    if (V.drip >= 0) (V.drip += dt / 0.7), V.drip >= 1 && (V.drip = -1), (busy = true)
    if (V.jet >= 0 || moving) busy = true
    if (V.eye > 0.5 && !calm) busy = true
    const since = clock() - t0
    if (since > -0.1 && since < 2.1 && (S.st === 'wall' || S.st === 'pass')) busy = true
    draw()
    place()
    raf = busy ? requestAnimationFrame(frame) : 0
  }
  let moving = 0
  let keyed = false
  const wake = () => { if (!raf && !tm.dead) (last = performance.now()), (raf = requestAnimationFrame(frame)) }

  // ------------------------------------------------ what is said, and what is felt
  let talk = 0
  const say = async (id: SayId) => {
    const me = ++talk
    sayP.innerHTML = `<b>${WHO[L]}</b>${SAY[id][L]}`
    sayP.hidden = true
    void sayP.offsetWidth
    sayP.hidden = false
    feel()
    const v = await voice(`015.${id}`, { through: 'radio' })
    if (tm.dead || me !== talk) return
    const read = 1700 + SAY[id][L].length * 52
    if (v.on) await Promise.all([v.done, tm.wait(read * 0.6)])
    else await tm.wait(read)
    if (me === talk) sayP.hidden = true
  }
  const quiet = () => (talk++, (sayP.hidden = true))
  let felt = ''
  const feel = (x?: Text, lit = false) => {
    const s = x?.[L] ?? ''
    feelP.classList.toggle('is-on', !!s)
    if (!s) return void (felt = '')
    feelP.classList.toggle('is-lit', lit)
    // with the hand low down, the words go over it instead of on what it feels
    feelP.classList.toggle('is-up', !lit && !!on && at(pipe(on.n), on.s)[1] > H * 0.58)
    if (s === felt) return
    felt = s
    feelP.innerHTML = `<span>${s}</span>`
  }
  const panOf = (x: number) => lim((x / W) * 2 - 1, -1, 1) * 0.8
  const thud = (vol: number, pan: number, wait = 0) => {
    note({ f: 104, to: 62, type: 'sine', dur: 0.24, vol: vol * 0.32, at: wait, pan })
    note({ f: 318, to: 270, type: 'triangle', dur: 0.12, vol: vol * 0.09, at: wait, pan })
    hush({ f: 420, q: 1.6, dur: 0.06, vol: vol * 0.18, at: wait, pan })
  }
  const knocks = () => {
    t0 = clock()
    const p = panOf(laid.hole[0])
    const mine = on && V.eyeTo && pipe(on.n).has === 'knock'
    BEATS.forEach((b) => thud(mine ? 1 : V.eyeTo ? 0.4 : 0.26, p, b))
    cap(T.capKnock, p)
    wake()
  }

  // ------------------------------------------------ the hand on the pipe
  let downAt = 0
  let stop = () => {}
  /** The sound of what is under the palm, for as long as it is there. */
  const listen = () => {
    stop()
    if (!on) return
    const w = pipe(on.n).has
    if (w === 'sea') { const a = loop('mar', 0.5); stop = () => a.stop(0.4) }
    else if (w === 'iron') { const a = loop('fogo', 0.5, { rate: 0.7 }); stop = () => a.stop(0.3) }
    else if (w === 'oil' || w === 'mercury') { const a = loop('maquina', 0.16, { rate: w === 'oil' ? 0.5 : 0.7 }); stop = () => a.stop(0.4) }
    else if (w && w !== 'knock' && w !== 'fog') {
      const id = window.setInterval(() => {
        if (document.hidden) return
        const p = Math.random() * 1.2 - 0.6
        if (w === 'rats') hush({ f: 2300 + Math.random() * 1400, q: 5, dur: 0.035, vol: 0.09, pan: p }), Math.random() < 0.05 && note({ f: 2900, to: 3500, dur: 0.07, vol: 0.012, pan: p })
        else if (w === 'dust') note({ f: 3800 + Math.random() * 3600, type: 'sine', dur: 0.09, vol: 0.011, pan: p })
        else hush({ f: 5200 + Math.random() * 2200, q: 9, dur: 0.02, vol: 0.09, pan: p })
      }, w === 'dust' ? 90 : 62)
      stop = () => clearInterval(id)
    }
  }
  const way = (): Text => {
    const r = pipe(on!.n)
    const [, , tx, ty] = at(r, on!.s + 14)
    return Math.abs(tx) > Math.abs(ty) ? COMES[tx > 0 ? 'r' : 'l'] : COMES[ty > 0 ? 'd' : 'u']
  }
  const atEnd = () => !!on && pipe(on.n).has === 'knock' && pipe(on.n).len - on.s < 78 * u + 12
  const tell = () => {
    if (!on || V.eye < 0.9 || S.st === 'pass') return
    const w = pipe(on.n).has!
    if (w === 'knock') feel(atEnd() ? FEEL.here : way())
    else if (w !== 'fog') feel(FEEL[w as 'sea'])
  }
  /** The eyes have just shut. */
  let shutAt = 0
  function shut() {
    shutAt = clock()
    tell()
    listen()
    if (S.wall < 2 && clock() - t0 > 1.4) knocks()
  }
  const press = (n: number, s: number) => {
    on = { n, s }
    pick = { n, s }
    downAt = clock()
    slideTo()
    if (S.st === 'glass' && n === GLASS) {
      hush({ f: 900, to: 500, q: 1, dur: 0.16, vol: 0.05, attack: 0.03 })
      if (!V.meet) (V.ox = V.tx + 60 * k), (V.oy = V.ty + 34 * k)
    } else {
      hush({ f: 520, q: 0.9, dur: 0.12, vol: 0.06, attack: 0.02 })
      const mine = downAt
      tm.also(tm.wait(260).then(() => { if (on && downAt === mine) (V.eyeTo = 1), quiet(), wake() }))
    }
    wake()
  }
  const slideTo = () => {
    const [x, y] = at(pipe(on!.n), on!.s)
    V.tx = x
    V.ty = y + (pipe(on!.n).has === 'fog' ? lat : 0)
    // once it is on the pipe, the hand is where the finger is
    if (V.flat > 0.95) (V.x = V.tx), (V.y = V.ty)
  }
  const slide = (n: number, s: number) => {
    const before = on!.n
    on = { n, s }
    pick = { n, s }
    slideTo()
    if (V.eye > 0.9) (n !== before && listen()), tell()
    wake()
  }
  const lift = () => {
    if (!on) return
    const glass = S.st === 'glass' && on.n === GLASS
    on = null
    stop()
    stop = () => {}
    if (V.eyeTo) {
      paint()
      feel()
      const grew = S.grown[S.wall]
      if (S.st === 'wall' && !S.told && grew > 0.9) (S.told = true), tm.also(tm.wait(420).then(() => say('grew')))
    }
    V.eyeTo = 0
    if (glass && S.met) feel(FEEL.stays, true), tm.also(tm.wait(2600).then(() => S.st === 'glass' && !on && feel()))
    wake()
  }
  /** The palm on the other side has arrived. */
  let answering = 0
  function meet() {
    S.met = true
    feel(FEEL.hand, true)
    sr.textContent = FEEL.hand[L]
    BEATS.slice(0, 1).forEach(() => thud(0.35, 0))
    tm.also((async () => {
      await tm.wait(4200)
      if (S.st !== 'glass') return
      feel()
      showRope()
      await say('time')
    })())
  }
  const showRope = () => {
    if (!ropeB.hidden || S.st !== 'glass') return
    V.ropeLit = 1
    ropeB.hidden = false
    wake()
  }

  // ------------------------------------------------ blows, and what they get
  let taps: number[] = []
  let calmDown = 0
  let warned = 0
  const tapped = ([hx, hy]: Pt) => {
    const now = clock()
    taps = [...taps.filter((q) => now - q < 2.6), now]
    const n = taps.length
    const glass = S.st === 'glass' && pick.n === GLASS
    thud(glass ? 0.5 : 0.34, panOf(hx))
    if (glass && n <= 3 && !warned) {
      const mine = now
      tm.also(tm.wait(1000).then(async () => {
        if (taps[taps.length - 1] !== mine || S.st !== 'glass') return
        const m = Math.min(3, n)
        answering++
        if (!V.meet) (V.ox = hx), (V.oy = hy)
        wake()
        for (let i = 0; i < m; i++) thud(0.7, panOf(hx), i * 0.46)
        cap(m === 3 ? T.capKnock : FEEL.answer)
        feel(FEEL.answer, true)
        await tm.wait(3000)
        answering--
        if (!on) feel()
        wake()
      }))
    } else if (n === 2 && !glass) tm.also(say('tap'))
    // warned, and still hitting: it does not matter how slowly
    if (warned) warned++
    else if (n >= 5) {
      warned = 1
      swellAt = swollen(hx, hy)
      V.swellTo = 0.75
      if (glass) (V.no = clock()), (V.meet = Math.max(V.meet, 0.6)), (V.ox = hx), (V.oy = hy)
      creak(true)
      tm.also(say('stop'))
      wake()
    }
    if (warned) {
      clearTimeout(calmDown)
      calmDown = ctx.later(3200, () => ((warned = 0), (V.swellTo = 0), wake()))
    }
    if (warned > 4) tm.also(burst(OIL))
  }
  const creak = (loud = false) => {
    note({ f: 86, to: 61, type: 'sawtooth', dur: 0.9, vol: loud ? 0.05 : 0.02, attack: 0.2, pan: Math.random() - 0.5 })
    hush({ f: 260, to: 520, q: 6, dur: 0.8, vol: loud ? 0.12 : 0.05, attack: 0.2 })
  }
  async function burst(c: typeof SEA) {
    if (S.st === 'burst') return
    const [was, wall] = [S.st, S.wall]
    taps = []
    warned = 0
    clearTimeout(calmDown)
    if (on) (on = null), stop()
    V.eyeTo = 0
    set('burst')
    quiet()
    feel()
    ink = c
    V.swellTo = 1
    creak(true)
    wake()
    await tm.wait(650)
    hush({ f: 700, to: 1000, q: 0.35, dur: 3, vol: 0.22, attack: 0.25 })
    hush({ f: 190, q: 0.7, dur: 3, vol: 0.2, attack: 0.25 })
    cap(T.capJet)
    sr.textContent = T.capJet[L]
    V.jet = 0
    V.swellTo = 0
    wake()
    if (was === 'tool') V.tool = 0
    await tm.frames((dt) => ((V.jet = Math.min(1, V.jet + dt / 3)), V.jet >= 1))
    // it stops as if somebody had shut it
    V.jet = -1
    V.drop = 0
    ;[V.x, V.y] = [V.tx, V.ty] = rest()
    wake()
    if (was === 'tool') {
      set('wall')
      t0 = clock() - 1
      await say('burst')
      if (S.st === 'wall' && !on) await say('box')
    } else if (was === 'glass') {
      S.oil = true
      S.st = 'glass'
      await say('out')
      tm.also(goBack())
    } else {
      S.wall = wall
      set('wall')
      await say('burst')
    }
  }

  // ------------------------------------------------ from wall to wall
  const set = (st: St) => {
    S.st = st
    root.dataset.st = st
    boxB.hidden = fixB.hidden = st !== 'tool'
    const mine = document.activeElement === document.body || stage.contains(document.activeElement)
    handB.hidden = st !== 'wall' && st !== 'glass'
    if (!handB.hidden) name()
    // whoever works with the keyboard keeps the hand
    if (keyed && mine && !handB.hidden) handB.focus({ preventScroll: true })
    if (st !== 'glass') ropeB.hidden = true
    capB.hidden = tag.hidden = st !== 'end'
    cv.setAttribute('aria-hidden', String(st === 'end'))
  }
  const over = async (ms: number, f: (q: number) => void) => {
    moving++
    wake()
    let q = 0
    await tm.frames((dt) => (f((q = Math.min(1, q + (dt * 1000) / ms))), q >= 1))
    moving--
  }
  const steps = (n = 3) => { for (let i = 0; i < n; i++) sfx('passo-concreto', { vol: 0.35, at: i * 0.42 }) }
  const enter = async (i: number) => {
    S.wall = i
    laid = layWall(i, W, H, u)
    ropeB.hidden = true
    V.ropeLit = 0
    V.meet = 0
    ;[V.x, V.y] = [V.tx, V.ty] = rest()
    pick = { n: Math.max(0, WALLS[i].knock < 0 ? GLASS : i), s: 0 }
    pick.s = pipe(pick.n).len / 2
    paint()
  }
  const arrive = async () => {
    if (S.st !== 'wall') return
    set('pass')
    feel(FEEL.here)
    S.grown[S.wall] = Math.max(S.grown[S.wall], 4.4)
    await tm.wait(900)
    lift()
    feel()
    paint()
    await tm.wait(600)
    if (!S.told) (S.told = true), await say('grew')
    else await tm.wait(900)
    quiet()
    steps()
    await over(calm ? 500 : 1300, (q) => { if (!calm) V.zoom = 1 + ease(q) * 2.4; V.dark = ease(calm ? q : (q - 0.45) / 0.55) })
    await enter(S.wall + 1)
    V.zoom = 1
    set(S.wall === 2 ? 'glass' : 'wall')
    t0 = clock()
    tm.also(say(S.wall === 2 ? 'glass' : 'deep'))
    await over(700, (q) => (V.dark = 1 - ease(q)))
  }
  const goBack = async () => {
    if (S.st !== 'glass') return
    set('back')
    if (on) on = null
    quiet()
    feel()
    stop()
    sfx('tecido')
    steps(5)
    if (!S.oil) S.grown[1] = Math.max(S.grown[1], 8)
    S.grown[0] = Math.max(S.grown[0], 8)
    for (const i of [1, 0]) {
      await over(500, (q) => (V.dark = ease(q)))
      await enter(i)
      if (i) tm.also(say('elbow'))
      steps(3)
      await over(500, (q) => { V.dark = 1 - ease(q); if (!calm) V.zoom = 1.5 - 0.2 * ease(q) })
      await over(calm ? 1500 : 1900, (q) => { if (!calm) V.zoom = 1.3 - 0.3 * ease(q) })
      V.zoom = 1
    }
    await tm.wait(500)
    await over(600, (q) => (V.dark = ease(q)))
    quiet()
    setNote('015', { times: (kept?.times ?? 0) + 1, grown: S.grown[0], told: true } satisfies Kept)
    end()
    await over(700, (q) => (V.dark = 1 - ease(q)))
  }
  const end = (again = false) => {
    set('end')
    paint()
    V.swell = V.swellTo = 0
    $('.pn-tag p').textContent = (S.oil ? T.tagOil : T.tag)[L]
    $('.pn-ink').textContent = ''
    knocked = false
    fitEnd()
    if (!again) focusEnd($('.pn-tag h2'))
    wake()
  }
  let knocked = false
  const feelCap = () => {
    BEATS.forEach((b) => thud(0.8, 0, b))
    cap(T.capKnock)
    tag.classList.remove('is-knock')
    void tag.offsetWidth
    tag.classList.add('is-knock')
    if (!knocked) (knocked = true), ($('.pn-ink').textContent = T.tagFelt[L])
    sr.textContent = ''
    sr.textContent = T.capKnock[L]
  }
  const again = async () => {
    Object.assign(S, { st: 'wall', oil: false, met: false, told: true, grown: [S.grown[0], 0, 0] })
    await enter(0)
    V.tool = 0
    set('wall')
    handB.focus({ preventScroll: true })
    wake()
    t0 = clock() - 2
    await say('again')
  }

  // ------------------------------------------------ the wrench
  const near2 = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
  let grab: Pt | null = null
  let threat = 0
  const jaw = (): Pt => [V.tx + 10 * k, V.ty - 82 * k]
  const dread = (work = !!grab) => {
    const d = near2(jaw(), leak)
    V.swellTo = d < 230 * k ? lim(1 - (d - 40 * k) / (190 * k)) * 0.8 : 0
    if (V.swellTo > 0.1 && !swellAt.length) swellAt = swollen(...leak), creak()
    if (work && V.swellTo > 0.6) { if (!threat) threat = ctx.later(700, () => S.st === 'tool' && V.swellTo > 0.6 && tm.also(burst(SEA))) } else clearTimeout(threat), (threat = 0)
    if (!V.swellTo && !V.swell) swellAt = []
  }
  const putDown = async () => {
    if (S.st !== 'tool') return
    set('pass')
    grab = null
    clearTimeout(threat)
    V.swellTo = 0
    V.tx = boxAt[0] + 18 * k
    V.ty = boxAt[1] - 40 * k
    wake()
    await tm.wait(260)
    V.tool = 0
    sfx('metal', { vol: 0.5 })
    set('wall')
    ;[V.tx, V.ty] = rest()
    wake()
    ctx.later(700, () => S.st === 'wall' && knocks())
    await say('box')
  }
  const tighten = () => {
    if (S.st !== 'tool') return
    swellAt = swollen(...leak)
    V.tx = leak[0] - 10 * k
    V.ty = leak[1] + 82 * k
    // the pipes give their warning first: there is time to choose the box instead
    dread(true)
    wake()
  }

  // ------------------------------------------------ mouse and finger
  const spot = (e: PointerEvent): Pt => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  /** The pipe under a point. The one in front wins, and thin ones have room round them for a finger. */
  const hit = (x: number, y: number, keep = -1) => {
    let best: { n: number; s: number; d: number } | null = null
    pipes().forEach((r, n) => {
      const [s0, d0] = near(r, x, y)
      const s = Math.min(s0, long(n))
      const d = s < s0 ? Math.hypot(at(r, s)[0] - x, at(r, s)[1] - y) : d0
      const over = d - r.w / 2
      const score = over <= 0 ? -100 - n : over
      if (long(n) > 30 && over < 30 && (!best || score < best.d)) best = { n, s, d: score }
    })
    if (keep >= 0) {
      const r = pipe(keep)
      const [s, d] = near(r, x, y)
      if (r.has === 'fog') lat = lim(y - r.y[0], -r.w * 0.27, r.w * 0.27)
      if (d < r.w / 2 + 26 || !best) return { n: keep, s, d }
    }
    return best as { n: number; s: number; d: number } | null
  }
  let finger = -1
  let at0: Pt = [0, 0]
  const hold = (r: number, s: number) => lim(s, 16, long(r) - 10)
  cv.addEventListener('pointerdown', (e) => {
    if (finger >= 0 || e.button) return
    const p = spot(e)
    at0 = p
    if (S.st === 'tool') {
      finger = e.pointerId
      cv.setPointerCapture(finger)
      grab = near2(p, [V.x, V.y]) < 120 * k ? [V.x - p[0], V.y - p[1]] : [0, 0]
      V.tx = p[0] + grab[0]
      V.ty = p[1] + grab[1]
      dread()
      return wake()
    }
    if (S.st !== 'wall' && S.st !== 'glass') return
    const h = hit(...p)
    if (!h) return
    finger = e.pointerId
    cv.setPointerCapture(finger)
    e.preventDefault()
    const g0 = pipe(h.n)
    lat = g0.has === 'fog' ? lim(p[1] - g0.y[0], -g0.w * 0.27, g0.w * 0.27) : 0
    press(h.n, hold(h.n, h.s))
  })
  cv.addEventListener('pointermove', (e) => {
    const p = spot(e)
    if (S.st === 'tool' && (grab ? e.pointerId === finger : e.pointerType === 'mouse')) {
      V.tx = p[0] + (grab?.[0] ?? 0)
      V.ty = p[1] + (grab?.[1] ?? 0)
      if (grab && Math.abs(V.x - V.tx) + Math.abs(V.y - V.ty) < 60) (V.x = V.tx), (V.y = V.ty)
      dread()
      return wake()
    }
    if (on && e.pointerId === finger) {
      const h = hit(...p, on.n)
      if (h) slide(h.n, hold(h.n, h.s))
    } else if (!on && e.pointerType === 'mouse' && (S.st === 'wall' || S.st === 'glass')) (V.tx = p[0]), (V.ty = p[1]), wake()
  })
  const letGo = (e: PointerEvent) => {
    if (e.pointerId !== finger) return
    finger = -1
    const p = spot(e)
    const short = clock() - downAt < 0.26 && near2(p, at0) < 14
    if (S.st === 'tool') {
      grab = null
      const d = near2(p, boxAt)
      if (d < 95 * k || near2([V.tx, V.ty], boxAt) < 90 * k) return tm.also(putDown())
      if (V.swellTo > 0.6 && e.type === 'pointerup') tm.also(burst(SEA))
      return
    }
    if (!on) return
    const was = on
    lift()
    if (e.pointerType !== 'mouse') {
      // a finger is gone when it lifts: the hand waits a little below
      const [rx, ry] = rest()
      if (pipe(was.n).has === 'fog') return void ((V.tx = rx), (V.ty = ry), wake(), short && e.type === 'pointerup' && ((pick = was), tapped(p)))
      V.tx = mix(V.tx, rx, 0.3)
      V.ty = Math.min(ry, V.ty + 70 * u)
    }
    if (short && e.type === 'pointerup') (pick = was), tapped(p)
  }
  cv.addEventListener('pointerup', letGo)
  cv.addEventListener('pointercancel', letGo)
  stage.addEventListener('contextmenu', (e) => e.preventDefault())
  boxB.addEventListener('click', () => tm.also(putDown()))
  fixB.addEventListener('click', () => tighten())
  ropeB.addEventListener('click', () => tm.also(goBack()))
  capB.addEventListener('click', feelCap)
  $('.pn-again').addEventListener('click', () => tm.also(again()))

  // ------------------------------------------------ keyboard
  const how = (e: Event) => void (keyed = e.type === 'keydown')
  addEventListener('keydown', how, true)
  addEventListener('pointerdown', how, true)
  const name = () => handB.setAttribute('aria-label', T.hand[L].replace('{m}', MADE[pipe(pick.n).m][L]))
  const choose = (d: number) => {
    const n = pipes().length
    let i = (pick.n + d + n) % n
    while (long(i) < 90 * u) i = (i + d + n) % n
    lat = 0
    // the point of it nearest the middle of the picture
    pick = { n: i, s: hold(i, near(pipe(i), W * 0.5, H * 0.55)[0]) }
    ;[V.tx, V.ty] = at(pipe(i), pick.s)
    name()
    wake()
  }
  const DIR: Record<string, Pt> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
  handB.addEventListener('keydown', (e) => {
    const d = DIR[e.key]
    if (d) {
      e.preventDefault()
      if (!on) return void (!e.repeat && choose(d[0] + d[1]))
      const r = pipe(on.n)
      const [, , tx, ty] = at(r, on.s)
      const q = tx * d[0] + ty * d[1]
      if (Math.abs(q) > 0.3) slide(on.n, hold(on.n, on.s + Math.sign(q) * 26))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (e.repeat) return
      if (on) lift()
      else press(pick.n, hold(pick.n, pick.s))
    } else if (e.key === 'Escape' && on) lift()
  })
  handB.addEventListener('keyup', (e) => e.key === ' ' && e.preventDefault())
  handB.addEventListener('blur', () => finger < 0 && on && (S.st === 'wall' || S.st === 'glass') && lift())
  handB.addEventListener('focus', () => {
    if (on || !handB.matches(':focus-visible')) return
    ;[V.tx, V.ty] = at(pipe(pick.n), pick.s)
    name()
    wake()
  })

  // ------------------------------------------------ ten times a second: growing, knocking, arriving
  let quietGrow = 0
  const beat = window.setInterval(() => {
    if (document.hidden) return
    const now = clock()
    if ((S.st === 'wall' || S.st === 'glass') && V.eyeTo && V.eye > 0.9) {
      S.grown[S.wall] = Math.min(MOST, S.grown[S.wall] + 0.1)
      if (now - quietGrow > 2.6) (quietGrow = now), creak(), cap(T.capGrow)
    }
    if (S.st === 'wall') {
      if (now - t0 > (V.eyeTo ? ROUND : 6)) knocks()
      if (on && V.eye > 0.98 && now - shutAt > 1.2 && now - t0 > 1.15 && now - t0 < 1.9 && atEnd()) return tm.also(arrive())
      // nobody keeps a hand on molten iron
      if (on && V.eye > 0.98 && pipe(on.n).has === 'iron' && now - shutAt > 1.7) {
        finger = -1
        lift()
        ;[V.tx, V.ty] = rest()
        hush({ f: 3200, to: 1200, q: 0.8, dur: 0.4, vol: 0.06 })
      }
    }
    if (S.st === 'tool' && V.drip < 0 && Math.random() < 0.045 && !calm) (V.drip = 0), note({ f: 1300, to: 720, dur: 0.07, vol: 0.02, at: 0.68 }), wake()
  }, 100)
  // looking at another tab is not looking at the pipes
  let gone = 0
  const seen = () => {
    if (document.hidden) return void ((gone = clock()), on && lift())
    if (!gone || (S.st !== 'wall' && S.st !== 'glass')) return
    const s = clock() - gone
    gone = 0
    if (s < 2) return
    S.grown[S.wall] = Math.min(MOST, S.grown[S.wall] + s)
    paint()
    wake()
    if (!S.told && S.st === 'wall') (S.told = true), tm.also(say('grew'))
  }
  document.addEventListener('visibilitychange', seen)

  const hints = [0, 0, 0]
  const help = stuck((n) => {
    if (S.st === 'tool') return tm.also(say('tool'))
    if (S.st === 'glass') return n > 0 && showRope(), tm.also(say(ropeB.hidden ? 'glass' : 'time'))
    const k = hints[S.wall]++
    tm.also(say(k % 2 ? (S.wall ? 'wood' : 'bone') : k || S.wall || S.told ? 'side' : 'box'))
  }, { after: 17, times: 9, when: () => ['tool', 'wall', 'glass'].includes(S.st) && !on && sayP.hidden })

  // ------------------------------------------------ sizes
  function place() {
    const put = (e: HTMLElement, x: number, y: number, w: number, h: number) => { if (!e.hidden) e.style.cssText = `transform:translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px);width:${w.toFixed(0)}px;height:${h.toFixed(0)}px` }
    put(handB, V.x, V.y - 14 * k, 150 * k, 150 * k)
  }
  const fitEnd = () => {
    const y = yard(W, H)
    const mid = lim(y.tip, 0, W - 18 - Math.min(430, W - 36) / 2)
    stage.style.setProperty('--gx', `${Math.round(mid)}px`)
    stage.style.setProperty('--gr', `${Math.round(y.tip - 3 * y.u - mid)}px`)
    stage.style.setProperty('--gy', `${Math.round(y.y + y.pipe.w * 0.68 + (y.tall ? 34 : 46))}px`)
    stage.style.setProperty('--gw', `${y.tall ? 58 : 70}px`)
    const w = Math.max(64, y.pipe.w * 1.7)
    capB.style.cssText = `left:${y.tip - w / 2}px;top:${y.y - w / 2}px;width:${w}px;height:${w}px`
  }
  const fit = () => {
    ;[W, H] = [stage.clientWidth, stage.clientHeight]
    if (!W || !H) return
    u = scale(W, H)
    k = lim(u * 1.12, 0.8, 1.25)
    dpr = Math.min(W < 720 ? 1.75 : 2, devicePixelRatio || 1)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    laid = layWall(S.wall, W, H, u)
    pick.s = Math.min(pick.s || 1e9, pipe(pick.n).len * 0.5)
    on = null
    V.eyeTo = 0
    const big = laid0()
    leak = big.leak
    boxAt = crate(W, H)
    ;[V.x, V.y] = [V.tx, V.ty] = rest()
    const c = (e: HTMLElement, x: number, y: number, w: number, h: number) => (e.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`)
    c(boxB, boxAt[0], boxAt[1], 160 * k, 84 * k)
    c(fixB, leak[0], leak[1] - 14 * k, 70 * k, 70 * k)
    c(ropeB, W / 2, H * (W < H ? 0.875 : 0.87), W, Math.max(56, 78 * u))
    fitEnd()
    paint()
    draw()
    place()
  }
  /** The name of the thing, stencilled on the biggest pipe, between two of its joints. */
  const title = (c: CanvasRenderingContext2D) => {
    const { a, b, y, w } = laid0()
    const x = (a + b) / 2
    const face = (n: number) => `800 ${n}px 'Big Shoulders Stencil', 'Sofia Sans', sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    c.font = face(100)
    const big = Math.min(w * 0.52, ((b - a) * 100) / c.measureText(T.h[L]).width)
    const small = Math.max(17, w * 0.2)
    const top = y - (small + big) * 0.43
    c.fillStyle = '#20323a'
    c.font = face(small)
    c.fillText('SCP-015', x, top + small * 0.72)
    c.font = face(big)
    c.fillText(T.h[L], x, top + small + big * 0.76)
  }
  /** The big pipe of the first wall: where its joints are. The name of the thing is painted between two of them. */
  const laid0 = () => {
    const r = layWall(0, W, H, u).runs[3]
    const x = r.j!.map((s) => at(r, s)[0])
    return { a: x[0] + r.w * 0.42, b: x[1] - r.w * 0.42, y: r.y[0], w: r.w, leak: [x[x.length - 1], r.y[0] + r.w * 0.66] as Pt }
  }

  // boxB and fixB are for the keyboard: a mouse or a finger works on the picture itself
  for (const b of [boxB, fixB]) b.style.pointerEvents = 'none'
  fit()
  set(S.st)
  if (S.st === 'end') end(true)
  if (S.st === 'glass' && S.met) showRope()
  void document.fonts?.load("800 60px 'Big Shoulders Stencil'", T.h[L]).then(() => !tm.dead && !S.wall && S.st !== 'end' && (paint(), wake()))
  const ro = new ResizeObserver(() => (stage.clientWidth !== W || stage.clientHeight !== H) && fit())
  ro.observe(stage)
  const air = loop('ventilacao', 0.12, { rate: 0.7 })
  void ctx.entered.then(() => {
    if (tm.dead) return
    // on a phone her words cover the name on the pipe: the name is read first
    if (!been) tm.also(tm.wait(W < 600 ? 2300 : 900).then(() => { if (S.st === 'tool') return say('tool'); if (S.st === 'wall') return say('again') }))
  })
  if (import.meta.env.DEV) (stage as unknown as { probe: () => unknown }).probe = () => ({ st: S.st, wall: S.wall, grown: S.grown, W, H, u, k, leak, box: boxAt, hole: laid.hole, hand: [V.x, V.y], eye: V.eye, on, raf: !!raf, met: S.met, runs: laid.runs.map((r) => ({ has: r.has, len: r.len, w: r.w, at: Array.from({ length: 41 }, (_, i) => at(r, (r.len * i) / 40).slice(0, 2)) })) })
  ctx.onEnd(() => {
    left = { at: performance.now(), s: S }
    // whoever leaves halfway has left the wrench behind, and the pipes unwatched
    if (S.st !== 'tool' && S.st !== 'end') setNote('015', { times: kept?.times ?? 0, grown: S.grown[0], told: S.told } satisfies Kept)
    tm.stop()
    talk++
    cancelAnimationFrame(raf)
    clearInterval(beat)
    stop()
    air.stop()
    help.stop()
    ro.disconnect()
    document.removeEventListener('visibilitychange', seen)
    removeEventListener('keydown', how, true)
    removeEventListener('pointerdown', how, true)
    delete root.dataset.st
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '015',
    body: (L) => `<section class="pn" aria-labelledby="pn-h">
      <canvas class="pn-cv" role="img" aria-label="${T.stage[L]}"></canvas>
      <h1 id="pn-h" class="sr-only">SCP-015, ${T.h[L]}</h1>
      <button type="button" class="pn-b pn-box" aria-label="${T.box[L]}"></button>
      <button type="button" class="pn-b pn-fix" aria-label="${T.fix[L]}"></button>
      <button type="button" class="pn-b pn-hand" hidden></button>
      <button type="button" class="pn-b pn-rope" aria-label="${T.rope[L]}" hidden></button>
      <button type="button" class="pn-b pn-cap" aria-label="${T.cap[L]}" hidden></button>
      <p class="pn-feel" role="status"></p>
      <p class="pn-say" role="status" hidden></p>
      <p class="pn-sr sr-only" role="status"></p>
      <div class="pn-tag" hidden><h2>${T.tagH[L]}</h2><p></p><p class="pn-ink" role="status"></p><button type="button" class="pn-again">${T.again[L]}</button></div>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
