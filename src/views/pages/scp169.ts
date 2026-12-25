// SCP-169: a crack in a rock, and a piece of chalk to find out where it ends. Every time the hand lets go, the ground is seen
// from further up, and the same line has gone past the hut, into the sea, through the next island. There is never an animal
// to look at, only a joint between two plates and a photograph with a piece cut out. Then the visitor looks down again: the
// same stone, the same boots, and the breath that comes every three months.
import './scp169.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { bearing, ease, lim, mix, paint, place, U0, U1, Z1, type Look } from './scp169-world'
import { ABOUT, CONTAIN, HERE, OURS, PASS, SAY, since, T, wrote, type Say } from './scp169-lines'

type St = 'go' | 'cut' | 'stone' | 'end'
/** `at`: when it was last written. `sign`: when the visitor wrote on the stone. */
interface Page { at: number; st: St; u: number; sign: number }
/** After a stroke the chalk is back at a fifth of the way, so every stroke makes the world five times bigger. */
const REACH = Math.log(5)
const camera = (u: number) => Math.min(Z1, u + REACH)
const Z0 = camera(U0)
/** What she says once the chalk has gone that far, in metres. */
const TALK: [number, Say][] = [[2.2, 'pack'], [430, 'beach'], [6000, 'next'], [45000, 'group'], [240000, 'joint'], [1.4e6, 'cape'], [2.95e6, 'cut']].map(([m, k]) => [Math.log(m as number), k as Say])
let left = -1e9

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.lv')
  const world = $('.lv-world')
  const cv = $<HTMLCanvasElement>('.lv-cv')
  const old = $<HTMLCanvasElement>('.lv-old')
  const g = cv.getContext('2d')!
  const chalk = $<HTMLButtonElement>('.lv-chalk')
  const bug = $<HTMLButtonElement>('.lv-bug')
  const you = $('.lv-you')
  const birds = $('.lv-birds')
  const sayEl = $('.lv-say p')
  const wall = $('.lv-note')
  const act = $<HTMLButtonElement>('.lv-act')
  const sr = $('.lv-sr')

  let dead = false
  const wait = (ms: number) => new Promise<void>((ok) => later(ms, () => !dead && ok()))
  const kept = { at: 0, st: 'go', u: U0, sign: 0, ...getNote<Partial<Page>>('169.page', {}) } as Page
  let st: St = 'go'
  let sign = kept.sign
  const l: Look = { W: 0, H: 0, ratio: 1, ox: 0, oy: 0, Rm: 1, rot: 0, z: Z0, from: U0 - 0.5, to: U0, gap: 0 }
  /** Where the chalk is. l.to is how far the line goes. */
  let u = U0
  const save = () => setNote('169.page', { at: Date.now(), st, u: l.to, sign } satisfies Page)
  const setSt = (s: St) => { st = s; root.dataset.st = s }

  // ------------------------------------------------ the picture, drawn only when something moved
  let raf = 0
  let drawn = 0
  Object.defineProperty(cv, 'drawn', { get: () => drawn })
  Object.defineProperty(cv, 'look', { get: () => ({ ...l, u, chalk: place(l, u) }) })
  const show = () => {
    raf = 0
    if (dead || !l.W) return
    drawn++
    paint(g, l)
    const [px, py] = place(l, u)
    chalk.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`
    const near = l.z < 1.5
    bug.hidden = !near
    if (near) {
      const k = l.Rm / Math.exp(l.z)
      const c = Math.cos(l.rot), s = Math.sin(l.rot)
      const [bx, by] = [-0.4 * c - 0.03 * s, -0.4 * s + 0.03 * c]
      bug.style.translate = `${(l.ox + bx * k).toFixed(1)}px ${(l.oy + by * k).toFixed(1)}px`
      bug.style.setProperty('--k', ((k * 0.36) / 200).toFixed(4))
      bug.style.opacity = String(lim((1.5 - l.z) / 0.7, 0, 1))
    }
    birds.hidden = l.z < 2.4 || l.z > 6.6 || reduced
    birds.classList.toggle('is-far', l.z > 4.4)
    you.classList.toggle('is-on', l.z > 6.6)
    wall.classList.toggle('is-off', l.z > Z0 + 0.4)
  }
  const draw = () => { if (!raf && !dead) raf = requestAnimationFrame(show) }
  const measure = () => {
    const [w, h] = [stage.clientWidth, stage.clientHeight]
    if (!w || (w === l.W && h === l.H)) return
    const tall = w < 600 || w / h < 1.05
    root.classList.toggle('is-tall', tall)
    l.W = w
    l.H = h
    l.ratio = Math.min(devicePixelRatio || 1, tall ? 1.6 : 1.5)
    l.ox = w * (tall ? 0.5 : 0.69)
    l.oy = tall ? Math.min(h - 168, h * 0.8) : h * 0.8
    l.Rm = tall ? Math.min(w * 0.55, l.oy - 210) : Math.min(w * 0.35, h * 0.62)
    // upright phones turn the map, so that the crack goes up the screen and not off it
    l.rot = tall ? 0.8 : 0
    for (const c of [cv, old]) (c.width = Math.round(w * l.ratio)), (c.height = Math.round(h * l.ratio))
    stage.style.setProperty('--ox', `${l.ox}px`)
    stage.style.setProperty('--oy', `${l.oy}px`)
    const a = bearing(u + 0.4) - l.rot
    chalk.style.setProperty('--hx', `${(Math.cos(a) * 46).toFixed(0)}px`)
    chalk.style.setProperty('--hy', `${(-Math.sin(a) * 46).toFixed(0)}px`)
    show()
  }

  // ------------------------------------------------ time
  let moving = false
  /** Runs f from 0 to 1. A hidden tab only holds it still. */
  const run = (ms: number, f: (k: number) => void) => new Promise<void>((ok) => {
    let t = 0
    let was = performance.now()
    const go = (now: number) => {
      if (dead) return
      t += Math.min(50, now - was)
      was = now
      const k = Math.min(1, t / ms)
      f(k)
      show()
      if (k < 1) requestAnimationFrame(go)
      else ok()
    }
    requestAnimationFrame(go)
  })
  /** In calm mode the picture never travels: one view gives way to the next. */
  const cut = async (f: () => void) => {
    const o = old.getContext('2d')!
    o.setTransform(1, 0, 0, 1, 0, 0)
    o.drawImage(cv, 0, 0)
    old.classList.add('is-on')
    f()
    show()
    await wait(60)
    old.classList.remove('is-on')
    await wait(650)
  }
  const fly = async (z: number, ms: number) => {
    if (reduced) return cut(() => (l.z = z))
    const a = l.z
    return run(ms, (k) => (l.z = mix(a, z, ease(k))))
  }

  // ------------------------------------------------ what she says
  let token = 0
  const speak = async (key: Say) => {
    const mine = ++token
    sayEl.textContent = SAY[key][L]
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    sr.textContent = SAY[key][L]
    const v = await voice(`169.${key}`, { through: 'radio' })
    if (mine !== token || dead) return void v.stop()
    await wait(v.on ? v.seconds * 1000 + 500 : 1000 + SAY[key][L].length * 52)
  }
  let said = 0

  // ------------------------------------------------ sound: the higher, the less sea and the more wind
  let sea: Layer | null = null
  let wind: Layer | null = null
  const air = () => {
    const k = lim((l.z - 5) / 4, 0, 1)
    sea?.set(mix(0.13, 0.012, k), 1.2)
    wind?.set(mix(0.07, 0.12, lim(l.z / 7, 0, 1)) * mix(1, 0.45, lim((l.z - 10) / 4, 0, 1)), 1.2)
  }
  let rub = 0
  const scrape = (d: number) => {
    rub += d
    if (rub < 15) return
    rub = 0
    // on stone it grates; on a photograph it only slides
    const wet = l.z > 6.8
    hush({ f: wet ? 1500 : 3400 + Math.random() * 900, q: wet ? 0.8 : 2.2, dur: 0.07, vol: wet ? 0.012 : 0.032, attack: 0.008, pan: 0.2 })
  }
  const higher = () => {
    const k = lim((l.to - U0) / (U1 - U0), 0, 1)
    hush({ f: 500, to: 150, q: 0.7, dur: 1.5, vol: 0.05, attack: 0.4 })
    note({ f: mix(196, 41, k), to: mix(180, 36, k), dur: 1.8 + k * 2.6, vol: 0.03 + k * 0.05, attack: 0.3 })
  }

  // ------------------------------------------------ the chalk
  let pid = -1
  let grab = [0, 0]
  let hand = [0, 0]
  let went = 0
  const help = stuck(() => void speak('stuck'), { after: 18, when: () => st === 'go' && !moving && pid < 0 })
  const atEnd = () => l.to >= U1 - 0.02
  /** The hand lets go, or runs out of arm: the ground is seen from further up. */
  const recede = async () => {
    if (moving) return
    u = l.to
    const z = camera(l.to)
    if (z - l.z < 0.45 && !atEnd()) return draw()
    moving = true
    help.ok()
    stage.classList.add('is-moving')
    save()
    const step = Math.round((l.to - U0) / REACH)
    higher()
    if (z > l.z + 0.02) await fly(z, 1150)
    stage.classList.remove('is-moving')
    moving = false
    air()
    grab = [hand[0] - place(l, u)[0], hand[1] - place(l, u)[1]]
    sr.textContent = PASS[lim(step, 1, PASS.length) - 1][L]
    let next: Say | null = null
    while (said < TALK.length && l.to >= TALK[said][0]) next = TALK[said++][1]
    if (atEnd()) return void theCut()
    if (next) void speak(next)
  }
  const reach = (to: number) => {
    const was = place(l, u)
    u = lim(to, l.z - REACH - 0.02, Math.min(U1, l.z))
    if (u > l.to) {
      l.to = u
      const now = place(l, u)
      scrape(Math.hypot(now[0] - was[0], now[1] - was[1]))
    }
    draw()
  }
  const drag = (x: number, y: number) => {
    hand = [x, y]
    if (moving || st !== 'go') return
    const [dx, dy] = [x - grab[0] - l.ox, l.oy - (y - grab[1])]
    const r = Math.max(8, Math.hypot(dx, dy))
    const want = l.z + Math.log(r / l.Rm)
    // the crack is a rail: a hand that wanders off it does not take the chalk along
    let off = Math.atan2(dy, dx) - (bearing(Math.min(want, U1)) - l.rot)
    off = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) * r
    if (off > 110) return
    reach(want)
    if (l.to >= Math.min(U1, l.z) - 0.015) void recede()
  }
  const local = (e: PointerEvent) => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
  chalk.addEventListener('pointerdown', (e) => {
    if (e.button || pid >= 0 || st !== 'go') return
    pid = e.pointerId
    chalk.setPointerCapture(pid)
    hand = local(e)
    const c = place(l, u)
    grab = [hand[0] - c[0], hand[1] - c[1]]
    went = l.to
    stage.classList.add('is-held', 'has-begun')
    sfx('caneta', { vol: 0.08, rate: 0.7 })
  })
  chalk.addEventListener('pointermove', (e) => { if (e.pointerId === pid) { const [x, y] = local(e); drag(x, y) } })
  const drop = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    pid = -1
    stage.classList.remove('is-held')
    if (l.to - went < 0.02 && !moving) help.miss()
    void recede()
  }
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) chalk.addEventListener(k, drop)
  /** One whole stroke, for whoever has no pointer. */
  const stroke = async () => {
    if (moving || pid >= 0 || st !== 'go') return
    stage.classList.add('has-begun')
    const [a, b] = [l.to, Math.min(U1, l.z)]
    if (reduced) (l.to = u = b), show()
    else {
      moving = true
      await run(700, (k) => { u = l.to = mix(a, b, ease(k)); scrape(8) })
      moving = false
    }
    await recede()
  }
  chalk.addEventListener('keydown', (e) => {
    if (!/^(Arrow|Enter$| $)/.test(e.key)) return
    e.preventDefault()
    if (!e.repeat) void stroke()
  })
  // a screen reader presses without a pointer
  chalk.addEventListener('click', (e) => e.detail === 0 && void stroke())
  chalk.addEventListener('contextmenu', (e) => e.preventDefault())

  // ------------------------------------------------ the small one in the pool
  let down = false
  bug.addEventListener('click', async () => {
    if (down || moving) return
    down = true
    bug.classList.add('is-down')
    sfx('agua', { vol: 0.1, rate: 1.5 })
    note({ f: 420, to: 230, dur: 0.3, vol: 0.02, attack: 0.02 })
    sr.textContent = T.sank[L]
    await wait(4200)
    bug.classList.remove('is-down')
    sr.textContent = T.rose[L]
    await wait(1900)
    down = false
  })

  // ------------------------------------------------ the end of the photograph, and the stone again
  let acting: () => void = () => {}
  const offer = (t: string, f: () => void, focus = false) => {
    act.textContent = t
    act.hidden = false
    acting = f
    if (focus) act.focus({ preventScroll: true })
  }
  act.addEventListener('click', () => { act.hidden = true; acting() })
  const theCut = async (talk = true) => {
    const byKey = document.activeElement === chalk
    setSt('cut')
    save()
    if (talk) sfx('tesoura', { vol: 0.12, rate: 0.8 }), void speak('cut')
    await wait(talk ? 2600 : 0)
    offer(T.down[L], () => void look(), byKey)
  }
  const look = async () => {
    const byKey = root.classList.contains('is-keys')
    moving = true
    stage.classList.add('is-moving')
    hush({ f: 160, to: 900, q: 0.6, dur: 3, vol: 0.06, attack: 1.4 })
    await fly(Z0, 3400)
    stage.classList.remove('is-moving')
    moving = false
    air()
    setSt('stone')
    save()
    if (byKey) bug.focus({ preventScroll: true })
    await speak('back')
    await breathe()
    await speak('breath')
    await speak('depth')
    offer(T.leave[L], () => void write())
  }
  /** The ground comes up under the hand and goes down again. The chalk line is broken along its whole length. */
  const breathe = async () => {
    cap(T.capBreath, 0)
    note({ f: 31, to: 38, dur: 4.6, vol: 0.16, attack: 1.8 })
    note({ f: 62, to: 71, dur: 4.2, vol: 0.05, attack: 1.9 })
    hush({ f: 130, to: 210, q: 0.6, dur: 5.4, vol: 0.07, attack: 2 })
    stage.classList.add('is-breathing')
    later(2300, () => sfx('gelo', { vol: 0.05, rate: 0.6 }))
    if (reduced) await cut(() => (l.gap = 1)), await wait(2200), await cut(() => (l.gap = 0.25))
    else {
      await run(2600, (k) => { l.gap = ease(k); world.style.scale = String(1 + 0.016 * ease(k)) })
      await wait(500)
      await run(3200, (k) => { l.gap = mix(1, 0.25, ease(k)); world.style.scale = String(1 + 0.016 * (1 - ease(k))) })
    }
    world.style.scale = ''
    stage.classList.remove('is-breathing')
  }
  const written = (at: number, more = '') => {
    wall.innerHTML = `<b>${esc(T.breathes[L])}</b><span>${esc(more || wrote(at, L))}</span>`
    wall.hidden = false
  }
  const write = (now = true) => {
    token++
    if (now) (sign = Date.now()), sfx('caneta', { vol: 0.12, rate: 0.6 })
    setSt('end')
    save()
    written(sign)
    if (now) wall.classList.add('is-new'), focusEnd(wall)
    later(now ? 2200 : 0, () => offer(T.anew[L], restart))
  }
  const restart = () => {
    wall.classList.remove('is-new')
    void cut(() => { u = l.to = U0; l.z = Z0; l.gap = 0 })
    said = 0
    setSt('go')
    save()
    void speak('start')
    chalk.focus({ preventScroll: true })
  }

  // ------------------------------------------------ coming in, and going out
  void ctx.entered.then(() => {
    if (dead) return
    sea = loop('mar', 0)
    wind = loop('vento', 0)
    air()
  })
  const ro = new ResizeObserver(measure)
  ro.observe(stage)
  const byKey = (e: Event) => root.classList.toggle('is-keys', e.type === 'keydown')
  window.addEventListener('keydown', byKey, true)
  window.addEventListener('pointerdown', byKey, true)
  ctx.onEnd(() => {
    dead = true
    left = performance.now()
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    sea?.stop()
    wind?.stop()
    window.removeEventListener('keydown', byKey, true)
    window.removeEventListener('pointerdown', byKey, true)
  })

  const same = performance.now() - left < 400
  setHere(...HERE)
  setSt('go')
  const at = (to: number) => {
    u = l.to = lim(to, U0, U1)
    l.z = camera(u)
    while (said < TALK.length && l.to >= TALK[said][0]) said++
    if (u > U0 + 0.1) stage.classList.add('has-begun')
  }
  if (kept.st === 'go' && kept.u > U0 + 0.1) at(kept.u), void speak(said ? TALK[said - 1][1] : 'start')
  else if (kept.st === 'cut') at(U1), (sayEl.textContent = SAY.cut[L]), void theCut(false)
  else if (kept.st === 'stone' || (kept.st === 'end' && same)) {
    at(U1)
    l.z = Z0
    l.gap = 0.25
    if (kept.st === 'end') write(false)
    else setSt('stone'), void speak('depth'), offer(T.leave[L], () => void write())
  } else if (sign) written(sign, since(sign, Date.now(), L)), void speak('again')
  else void speak('start')
  measure()
}

const CHALK = `<svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false"><g class="lv-stick"><path d="M53 57L87 91" stroke="rgb(10 16 13 / 0.5)" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M48 48L56 45L84 73Q89 80 83 84Q77 89 72 84L45 56z" fill="#f6f1df"/><path d="M48 48L56 45L84 73Q87 76 86 79z" fill="#fffdf4"/><path d="M45 56L72 84Q77 88 82 85L49 51z" fill="#c9c6b2"/><path d="M62 51L84 73Q89 80 83 84Q77 89 72 84L51 62z" fill="#d4602f"/><path d="M62 51L84 73Q87 76 86 79L58 52z" fill="#ee8148"/></g></svg>`
/** Eleven plates and some moss, which is all of it that stays dry. */
const BUG = (() => {
  const seg = Array.from({ length: 9 }, (_, i) => { const y = -47 + i * 11, w = [15, 21, 25, 27, 27, 25, 21, 16, 10][i]; return `<path d="M${-w} ${y + 9}Q${-w - 2} ${y + 1} ${-w + 6} ${y}Q0 ${y - 5} ${w - 6} ${y}Q${w + 2} ${y + 1} ${w} ${y + 9}Q0 ${y + 4} ${-w} ${y + 9}z" fill="${i % 2 ? '#7d8760' : '#8b956a'}" stroke="#2b372e" stroke-width="1.600"/>` }).join('')
  const legs = Array.from({ length: 6 }, (_, i) => { const y = -30 + i * 11; return `M-22 ${y}q-16 ${2 + i} -20 ${12 + i}M22 ${y}q16 ${2 + i} 20 ${12 + i}` }).join('')
  const moss = [[-9, -22, 7], [5, -9, 9], [-5, 8, 6], [9, 14, 5], [1, 27, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3f6a34"/><circle cx="${x - r * 0.4}" cy="${y - r * 0.4}" r="${(r * 0.55).toFixed(1)}" fill="#86a848"/>`).join('')
  return `<svg viewBox="-100 -84 200 168" width="200" height="168" aria-hidden="true" focusable="false">
    <path d="M-84 6Q-92 -40 -48 -56Q-8 -78 40 -62Q88 -50 88 -4Q90 44 44 60Q0 78 -44 62Q-80 48 -84 6z" fill="#3d473f"/><path d="M-78 6Q-86 -36 -45 -51Q-8 -71 38 -57Q82 -46 82 -4Q84 40 42 55Q0 71 -42 57Q-74 44 -78 6z" fill="#18504e"/>
    <path d="M-66 -10Q-60 -40 -30 -48M58 40Q74 26 74 4" fill="none" stroke="#9fc7b4" stroke-width="2.400" stroke-linecap="round" opacity=".7"/>
    <g class="lv-rings" fill="none" stroke="#cfe6d2" stroke-width="1.800"><ellipse rx="46" ry="40"/><ellipse rx="46" ry="40"/></g>
    <g transform="rotate(28)"><g class="lv-body"><path d="${legs}M-9 -46q-10 -14 -22 -16M9 -46q10 -14 22 -16" fill="none" stroke="#5f6a4c" stroke-width="3" stroke-linecap="round"/>${seg}<path d="M-14 -44Q-12 -58 0 -59Q12 -58 14 -44Q0 -49 -14 -44z" fill="#8b956a" stroke="#2b372e" stroke-width="1.600"/><circle cx="-7" cy="-50" r="1.800" fill="#18201b"/><circle cx="7" cy="-50" r="1.800" fill="#18201b"/></g><g class="lv-moss">${moss}</g></g></svg>`
})()
const GULL = '<svg viewBox="-20 -10 40 20" width="40" height="20"><path d="M-19 3Q-11 -7 0 0Q11 -7 19 3Q10 -2 2 4L0 9L-2 4Q-10 -2 -19 3z" fill="#fbf9ee"/><path d="M-19 3L-13 -1.500M19 3L13 -1.500" stroke="#2b332d" stroke-width="2"/></svg>'

export function view() {
  return scpPage({
    id: '169',
    body: (L) => `<section class="lv" aria-labelledby="lv-h">
      <div class="lv-world">
        <canvas class="lv-cv" role="img" aria-label="${esc(T.world[L])}"></canvas>
        <canvas class="lv-old" aria-hidden="true"></canvas>
        <div class="lv-birds" aria-hidden="true" hidden><i>${GULL}</i><i>${GULL}</i><i>${GULL}</i></div>
        <div class="lv-shade" aria-hidden="true"></div>
        <div class="lv-note" hidden></div>
        <button type="button" class="lv-bug" aria-label="${esc(T.bug[L])}">${BUG}</button>
        <span class="lv-you" aria-hidden="true">${L === 'en' ? 'you' : 'você'}</span>
      </div>
      <div class="lv-text"><div class="lv-head"><p>SCP-169</p><h1 id="lv-h">${esc(T.h[L])}</h1></div>
        <div class="lv-say"><b>${esc(T.who[L])}</b><p></p></div></div>
      <button type="button" class="lv-chalk" aria-label="${esc(T.chalk[L])}">${CHALK}</button>
      <button type="button" class="lv-act" hidden></button>
      <p class="lv-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    ours: OURS,
  })
}
