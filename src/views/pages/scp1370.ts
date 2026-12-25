// SCP-1370: a metre of old meters and tools that has sworn to destroy everybody, and falls over. He only fights what he
// believes is somebody. The visitor carries a small speaker; whatever it touches has a voice, and so has an enemy.
// He loses to each thing in its own way, never gets up alone, and every defeat becomes one more piece of his name.
import './scp1370.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cam as camArt, CASE, caseBack, caseFront, chair, FRONDS, gallery, plant, rack, robot, speaker, vac } from './scp1370-art'
import { BOT, HERE, OBJ, plain, SEG, T, THINGS, TITLES, x, type Foe, type Thing } from './scp1370-lines'

type St = 'case' | 'walk' | 'fight' | 'down' | 'held' | 'in' | 'name' | 'end'
type P2 = [number, number]
const KINDS: Thing[] = ['rack', 'chair', 'plant', 'vac']
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const rad = (d: number) => (d * Math.PI) / 180
const turn = (a: number, b: number, d: number): P2 => [a * Math.cos(rad(d)) - b * Math.sin(rad(d)), a * Math.sin(rad(d)) + b * Math.cos(rad(d))]
/** One piece of the name, in words. A nickname is kept as the visitor wrote it. */
const piece = (id: string, L: 'en' | 'pt-BR') => (id.startsWith('n:') ? `${id.slice(2)}${L === 'en' ? '' : ','} ${BOT['nick-3'][L]}` : (SEG[id]?.[L] ?? ''))

/** What he has been through since the case was opened. It outlives a change of language, not the visit. */
let bag: string[] = []
let left = { at: -1e9, st: 'case' as St }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.pb')
  const svg = $<SVGSVGElement>('.pb-svg')
  const world = $<SVGGElement>('.pb-world')
  const G = (k: string) => world.querySelector<SVGGElement>(`[data-a="${k}"]`)!
  const A = { back: G('back'), bot: G('bot'), front: G('front'), rack: G('rack'), chair: G('chair'), plant: G('plant'), vac: G('vac'), cam: G('cam'), ghost: G('ghost') }
  const parts: Record<string, Record<string, SVGGraphicsElement>> = {}
  for (const [k, g] of Object.entries(A)) parts[k] = Object.fromEntries([...g.querySelectorAll<SVGGraphicsElement>('[data-j]')].map((q) => [q.dataset.j!, q]))
  const B = parts.bot
  const say = $('.pb-say')
  const sr = $('.pb-sr')
  const tag = $('.pb-tag')
  const spk = $<HTMLButtonElement>('.pb-spk')
  const botB = $<HTMLButtonElement>('.pb-bot')
  const doorB = $<HTMLButtonElement>('.pb-door')
  const putB = $<HTMLButtonElement>('.pb-put')
  const form = $<HTMLFormElement>('.pb-nick')
  const field = form.querySelector('input')!
  const things = Object.fromEntries(KINDS.map((k) => [k, $<HTMLButtonElement>(`.pb-t[data-t="${k}"]`)])) as Record<Thing, HTMLButtonElement>

  // ------------------------------------------------ the room, in pixels
  let W = 1, H = 1, tall = false, u = 1, y0 = 0, y1 = 1
  let at: Record<Thing | 'case' | 'cam', P2> = { case: [0, 0], rack: [0, 0], chair: [0, 0], plant: [0, 0], vac: [0, 0], cam: [0, 0] }
  const fy = (z: number) => mix(y0, y1, z)
  const sc = (z: number) => u * mix(0.8, 1, z)
  const camera = { x: 0, y: 0, k: 1, tx: 0, ty: 0, tk: 1 }
  const measure = () => {
    const w0 = W
    W = stage.clientWidth
    H = stage.clientHeight
    tall = W < 760 || W / H < 0.9
    u = tall ? Math.min(W / 200, H / 430) : Math.min(H / 305, W / 440)
    y0 = H * (tall ? 0.53 : 0.63)
    y1 = H * (tall ? 0.79 : 0.87)
    at = tall
      ? { case: [0.215, 0.1], rack: [0.585, 0], chair: [0.87, 0.14], plant: [0.86, 0.72], vac: [0.26, 0.97], cam: [0.8, 0] }
      : { case: [0.15, 0.16], rack: [0.385, 0.04], cam: [0.53, 0], plant: [0.65, 0.3], chair: [0.8, 0.02], vac: [0.885, 0.74] }
    if (w0 > 1) b.x *= W / w0
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    $('.pb-room').innerHTML = gallery(W, H, y0, u)
    look(true)
    place()
    fit()
  }
  /** The name takes the wall it has: down to the wood, or on a phone down to the top of the case. */
  const fit = () => {
    const w = $('.pb-name')
    if (w.hidden) return
    const box = w.parentElement!
    const low = tall ? fy(at.case[1]) - (CASE.foot + CASE.h + 12) * sc(at.case[1]) : y0 - 74 * u
    const room = Math.max(120, camera.ty + low * camera.tk - box.offsetTop - 6)
    let f = tall ? 60 : 104
    do w.style.fontSize = `${(f -= 2)}px`
    while (f > 19 && (w.offsetHeight > room || w.scrollWidth > box.clientWidth))
  }
  const camY = () => Math.max(y0 - (tall ? 192 : 196) * u, 74 + 21 * u)
  const X = (k: Thing | 'case' | 'cam') => at[k][0] * W
  /** Where a point of the room is on the screen. */
  const out = (px: number, py: number): P2 => {
    const k = camera.k
    return [camera.x + px * k, camera.y + py * k]
  }
  const look = (now = false) => {
    const near = st === 'case' || st === 'name' || st === 'end'
    const k = near ? (tall ? (st === 'case' ? 1.32 : 1.08) : 1.22) : 1
    const [ax, ay] = near ? (tall ? (st === 'case' ? [0.46, 0.66] : [0.5, 0.75]) : [0.25, st === 'case' ? 0.6 : 0.68]) : [0.5, 0.5]
    const [cx, cy] = near ? [X('case'), fy(at.case[1]) - 82 * sc(at.case[1])] : [W / 2, H / 2]
    camera.tk = k
    camera.tx = lim(ax * W - cx * k, W - W * k, 0)
    camera.ty = lim(ay * H - cy * k, H - H * k, near ? H * 0.4 : 0)
    if (now || reduced) Object.assign(camera, { x: camera.tx, y: camera.ty, k: camera.tk })
  }

  // ------------------------------------------------ everything that moves is on a spring
  const V: Record<string, { v: number; s: number; t: number; k: number; c: number }> = {}
  const J = (n: string, t: number, k = 90, c = 11) => {
    const q = (V[n] ??= { v: t, s: 0, t, k, c })
    q.t = t
    q.k = k
    q.c = c
  }
  const v = (n: string) => V[n]?.v ?? 0
  const kick = (n: string, s: number) => V[n] && !reduced && (V[n].s += s)

  let st: St = 'case'
  const b = { x: 0, z: 0, dir: 1, tilt: 0, vt: 0, lie: 0, fall: 0, gait: 0, walk: null as null | { x: number; z: number; ok: () => void }, plug: 0, spin: 0, spinV: 0, fling: null as null | { x: number; z: number } }
  let alert = 0
  let hugs: '' | Foe = ''
  let ride = 0
  let rideV = 0
  let foe: Foe | null = null
  let owed: Foe | null = null
  let host: Thing | 'self' | 'home' | 'held' = 'home'
  let hand: P2 = [0, 0]
  let run = 0
  const wait = (ms: number) => {
    const r = run
    return new Promise<void>((ok) => later(ms, () => r === run && ok()))
  }
  const go = (s: St) => {
    st = s
    root.dataset.st = s
    look()
    const free = s === 'walk' || s === 'fight' || s === 'down' || s === 'held'
    spk.hidden = !free
    KINDS.forEach((k) => (things[k].hidden = !free))
    botB.hidden = !(free || s === 'in')
    botB.classList.toggle('is-down', s === 'down')
    botB.setAttribute('aria-label', (s === 'down' ? T.up : s === 'in' ? T.who : T.bot)[L])
    doorB.hidden = !(s === 'case' || s === 'in' || s === 'end')
    doorB.textContent = (s === 'in' ? T.lock : T.open)[L]
    putB.hidden = !(bag.length > 1 && (s === 'walk' || s === 'down'))
    form.hidden = !(named && (s === 'walk' || s === 'down'))
    root.classList.toggle('is-eye', foe === 'cam')
    place()
  }
  let named = false

  // ------------------------------------------------ his body
  const arms = (a: number, f = 12, a2 = a, f2 = f) => (J('al', a), J('fl', f), J('ar', a2), J('fr', f2))
  /** Both arms towards the side he is facing. */
  const reach = (a: number, f = 0) => (b.dir > 0 ? arms(-a * 0.55, -26, a, f) : arms(a, f, -a * 0.55, -26))
  let pose = 0
  const gesture = () => {
    const inside = st === 'case' || st === 'in' || st === 'name'
    const g = inside ? [() => arms(150, 40, 14, -64), () => arms(22, -84, 160, 16), () => arms(156, 26, 156, 26), () => arms(24, -96, 24, -96)] : [() => arms(142, 14, 28, 60), () => arms(34, 66, 128, 26), () => arms(118, 40, 118, 40), () => arms(20, 10, 150, -8), () => arms(70, 84, 70, 84)]
    g[pose++ % g.length]()
    // every grand gesture costs him his balance
    b.vt += (pose % 2 ? 1 : -1) * (inside ? 9 : 26)
    J('head', pose % 2 ? 7 : -6)
  }
  const rest = () => (arms(9, 8), J('top', 0), J('head', 0), J('ll', 0), J('lr', 0), J('kl', 0), J('kr', 0))
  const thud = () => {
    sfx('metal', { vol: 0.45 })
    sfx('impacto', { vol: 0.22 })
    note({ f: 96, to: 58, type: 'triangle', dur: 0.16, vol: 0.14 })
    for (let i = 0; i < 4; i++) note({ f: [940, 1310, 760, 1120][i], type: 'triangle', dur: 0.05, vol: 0.02, at: 0.05 + i * 0.07 })
    cap(x('a metre of metal hitting the floor', 'um metro de metal batendo no chão'))
  }
  let landed: (() => void) | null = null
  const fall = (d: number) => new Promise<void>((ok) => {
    const r = run
    // never out of the picture, and never hidden behind something
    let room = 112 * sc(b.z)
    const s = d > 0 ? (b.x + room > W && b.x > W / 2 ? -1 : 1) : b.x - room < 0 && b.x < W / 2 ? 1 : -1
    const spot = () => (s > 0 ? Math.min(b.x, W - room - 6) : Math.max(b.x, room + 6))
    let to = spot()
    let z = b.z
    for (const k of KINDS) if (at[k][1] > z - 0.03 && fy(at[k][1]) - { plant: 104, rack: 170, vac: 46, chair: 100 }[k] * sc(at[k][1]) < fy(z) && X(k) > Math.min(to, to + s * room) - 34 * u && X(k) < Math.max(to, to + s * room) + 34 * u) z = at[k][1] + 0.07
    // closer to us he is larger
    room = 122 * sc(z)
    to = spot()
    b.fling = { x: to, z }
    b.walk = null
    b.fall = s
    b.vt = s * 40
    arms(128, 20)
    sfx('engrenagem', { vol: 0.12 })
    landed = () => r === run && ok()
  })
  const lie = () => {
    const s = b.lie
    J(s > 0 ? 'ar' : 'al', 150, 60, 9)
    J(s > 0 ? 'fr' : 'fl', 10)
    J(s > 0 ? 'al' : 'ar', 82, 60, 9)
    J(s > 0 ? 'fl' : 'fr', 22)
    J('top', 0)
    J('head', -s * 8)
  }
  const walkTo = (px: number, z: number) => new Promise<void>((ok) => {
    const r = run
    const m = 34 * sc(z)
    const to = lim(px, m, W - m)
    if (reduced) {
      b.dir = to < b.x ? -1 : 1
      b.x = to
      b.z = z
      return void later(350, () => r === run && ok())
    }
    b.walk = { x: to, z, ok: () => r === run && ok() }
  })
  /** Beside a thing, on the side he comes from if there is floor there. */
  const beside = (k: Thing, gap: number) => {
    const g = gap * sc(at[k][1])
    let s = b.x < X(k) ? -1 : 1
    if (X(k) + s * (g + 36 * u) < 0 || X(k) + s * (g + 36 * u) > W) s = -s
    return { px: X(k) + s * g, s }
  }
  const face = (px: number) => (b.dir = px < b.x ? -1 : 1)

  // ------------------------------------------------ who is talking
  let hurry = false
  /** Always the same note: only the colour of it changes with the vowel. */
  const beep = (word: string) => {
    const vow = word.normalize('NFD').toLowerCase().match(/[aeiouy]+/g) ?? ['a']
    vow.slice(0, 5).forEach((q, i) => {
      const f = 98
      note({ f, type: 'square', dur: 0.07, vol: 0.022, at: i * 0.095 })
      note({ f: f * ({ a: 8, e: 6, i: 4, o: 5, u: 3, y: 4 }[q[0]] ?? 6), type: 'triangle', dur: 0.065, vol: 0.03, at: i * 0.095 })
    })
    return vow.length
  }
  /** What a cancelled scene waits for: nothing ever comes. */
  const never = () => new Promise<void>(() => {})
  let turnNo = 0
  /** His words come out as punched label tape, one at a time. '#id' is a piece of the name, 'n:…' a nickname. */
  const speak = async (...ids: string[]) => {
    const r = run
    const me = ++turnNo
    const alive = () => r === run && me === turnNo
    hurry = false
    const text = (id: string) => (id[0] === '#' ? SEG[id.slice(1)][L] : id.startsWith('n:') ? id.slice(2) + (L === 'en' ? '' : ',') : BOT[id][L])
    say.innerHTML = ''
    say.hidden = false
    const all = ids.map((i) => plain(text(i))).join(' ')
    sr.textContent = `${T.who[L]}: ${all}`
    for (const [i, id] of ids.entries()) {
      const big = id[0] === '#' || id.startsWith('n:') || id === 'nick-3'
      const el = document.createElement('span')
      if (big) el.className = 'is-name'
      say.append(el, ' ')
      if (big) gesture()
      // the full stop after the last piece of a name
      const t = text(id) + (big && i === ids.length - 1 ? '.' : '')
      const l = id.startsWith('n:') ? null : await voice(`1370.${id.replace('#', 't-')}`, { through: st === 'case' ? 'far' : 'pa' })
      if (!alive()) return l?.stop(), never()
      const ws = t.split(' ')
      const pace = l?.on ? (l.seconds * 1000) / ws.length : 0
      if (reduced) el.textContent = plain(t)
      for (const w of ws) {
        if (reduced) break
        if (w === '|') {
          if (!hurry && !pace) await new Promise((ok) => later(330, () => ok(0)))
        } else {
          el.textContent += (el.textContent ? ' ' : '') + w
          const k = l?.on ? 0 : beep(w)
          kick('cone', 60)
          J('head', (v('head') > 0 ? -1 : 1) * 2.5)
          if (!hurry) await new Promise((ok) => later(pace || Math.max(150, k * 98) + (/[.,]$/.test(w) ? 240 : 40), () => ok(0)))
        }
        if (!alive()) return l?.stop(), never()
      }
      if (l?.on && !hurry) await Promise.race([l.done, wait(1500)])
      if (hurry) l?.stop()
    }
    const t0 = performance.now()
    const stay = reduced ? 900 + all.length * 44 : 650 + all.length * 9
    while (performance.now() - t0 < stay && !hurry) await new Promise((ok) => later(50, () => ok(0)))
    if (!alive()) await never()
  }
  /** The colleague next door, very politely. */
  const talk = async (key: string) => {
    const r = run
    const t = OBJ[key][L]
    tag.querySelector('span')!.textContent = t
    tag.hidden = false
    tagAt()
    sr.textContent = t
    J('cone2', 1)
    const l = await voice(`1370.${key}`, { through: 'pa' })
    if (r !== run) return l.stop(), never()
    if (!l.on) {
      hush({ f: 2600, q: 0.6, dur: 0.3 + t.length * 0.03, vol: 0.012 })
      for (let i = 0; i < Math.min(12, t.length / 5); i++) note({ f: 300 + Math.sin(i * 2.1) * 46 + (i % 4 === 3 ? 60 : 0), to: 330 + Math.sin(i * 1.3) * 40, dur: 0.11, vol: 0.035, attack: 0.03, at: i * 0.14 })
    }
    hurry = false
    const t0 = performance.now()
    const stay = l.on ? l.seconds * 1000 + 250 : 700 + t.length * 38
    while (performance.now() - t0 < stay && !hurry) await new Promise((ok) => later(50, () => ok(0)))
    if (hurry) l.stop()
    if (r !== run) await never()
  }
  const quietTag = () => (tag.hidden = true)
  new MutationObserver(() => spk.classList.toggle('is-on', !tag.hidden)).observe(tag, { attributes: true, attributeFilter: ['hidden'] })

  // ------------------------------------------------ one fight for each thing
  let motor: (() => void) | null = null
  const noMotor = () => (motor?.(), (motor = null))
  let titleNo = getNote('1370.t', 0)
  const title = () => {
    const id = TITLES[titleNo++ % TITLES.length]
    setNote('1370.t', titleNo % TITLES.length)
    if (!bag.includes(id) && bag.filter((q) => TITLES.includes(q)).length < 4) bag.push(id)
    return `#${id}`
  }
  const settle = () => {
    noMotor()
    hugs = ''
    ride = rideV = 0
    b.spin = b.spinV = 0
    J('hose', 0, 60, 9)
    J('pot', 0, 40, 8)
    J('potx', 0, 40, 10)
    J('poty', 0, 40, 10)
    J('pole', 0, 60, 5)
    FRONDS.forEach((f, i) => J(`f${i}`, f, 70, 5))
    J('h', 0, 120, 14)
    A.ghost.setAttribute('visibility', 'hidden')
    parts.rack.coat.setAttribute('visibility', 'visible')
    B.veil.setAttribute('visibility', 'hidden')
  }
  const lost = async (k: Foe, last: string) => {
    if (!bag.includes(k)) bag.push(k), (owed = k)
    foe = null
    alert = 0
    go('down')
    help.ok()
    await speak(last)
    await wait(1600)
    quietTag()
    say.hidden = true
    await wait(2600)
    for (let i = 0; ; i++) {
      await speak(`floor-${i % 4}`)
      say.hidden = true
      await wait(5200)
    }
  }
  const FIGHT: Record<Foe, (again: boolean) => Promise<void>> = {
    plant: async (again) => {
      const { px, s } = beside('plant', 45)
      await Promise.all([walkTo(px, at.plant[1]), speak(...(again ? ['again'] : ['plant-1', title()]))])
      face(X('plant'))
      if (!again) await talk('plant-b')
      const i = s < 0 ? 0 : 1
      reach(96, -10)
      hugs = 'plant'
      J(`f${i}`, s * 84, 90, 7)
      sfx('papel', { vol: 0.2 })
      await speak('plant-2')
      if (!again) await talk('plant-c')
      J('top', s * 17)
      J(`f${i}`, s * 104, 50, 9)
      await wait(850)
      hugs = ''
      J(`f${i}`, FRONDS[i], 130, 3.4)
      sfx('tecido', { vol: 0.35 })
      await fall(s)
      // he kicks, and the pot comes to see him
      await wait(500)
      b.vt = 0
      kick('ll', 500)
      kick('lr', -500)
      const [mx, my] = turn(0, -30, 90 * b.lie)
      const to = b.fling ?? b
      J('potx', (to.x - X('plant')) / sc(at.plant[1]) + mx, 26, 8)
      J('poty', my - 16 + (fy(to.z) - fy(at.plant[1])) / sc(at.plant[1]), 26, 8)
      J('pot', -s * 96, 26, 7)
      sfx('impacto', { vol: 0.25, at: 0.45 })
      note({ f: 130, to: 74, type: 'triangle', dur: 0.2, vol: 0.12, at: reduced ? 0 : 0.5 })
      cap(x('a flowerpot rolling', 'um vaso rolando'))
      await wait(900)
      if (!again) await talk('plant-d')
      await lost('plant', 'plant-3')
    },
    rack: async (again) => {
      const { px, s } = beside('rack', 15)
      await Promise.all([walkTo(px, at.rack[1] + 0.05), speak(...(again ? ['again'] : ['rack-1', title()]))])
      face(X('rack'))
      if (!again) await talk('rack-b')
      reach(84, -20)
      hugs = 'rack'
      await speak('rack-2')
      kick('pole', 90 * s)
      await wait(700)
      hugs = ''
      parts.rack.coat.setAttribute('visibility', 'hidden')
      B.veil.setAttribute('visibility', 'visible')
      sfx('tecido', { vol: 0.7 })
      kick('head', 160)
      kick('top', 90)
      alert = 0
      arms(70, 60)
      await wait(700)
      await speak('rack-3')
      // the wrong way, with great decision
      arms(82, -20)
      const w = X('rack') + s * 58 * u
      await walkTo(w > 60 * u && w < W - 60 * u ? w : X('rack') - s * 58 * u, 0)
      kick('top', -120 * b.dir)
      sfx('impacto', { vol: 0.25 })
      await wait(300)
      await talk('rack-c')
      await fall(-b.dir)
      await lost('rack', 'rack-4')
    },
    vac: async (again) => {
      const { px, s } = beside('vac', 62)
      vacSide = s
      await Promise.all([walkTo(px, at.vac[1]), speak(...(again ? ['again'] : ['vac-1', title()]))])
      face(X('vac'))
      if (!again) await talk('vac-b'), await speak('vac-2')
      // the pedal is under his foot
      J(s < 0 ? 'lr' : 'll', s < 0 ? -58 : 58, 160, 14)
      await wait(420)
      J('lr', 0)
      J('ll', 0)
      sfx('botao', { vol: 0.6 })
      motor = bed((c, o, noise) => {
        const n = noise(), f = c.createBiquadFilter(), g = c.createGain(), q = c.createOscillator(), h = c.createGain()
        f.type = 'bandpass'
        f.frequency.value = 900
        g.gain.value = 0.05
        q.type = 'sawtooth'
        q.frequency.setValueAtTime(70, c.currentTime)
        q.frequency.exponentialRampToValueAtTime(188, c.currentTime + 0.7)
        h.gain.value = 0.016
        n.connect(f).connect(g).connect(o)
        q.connect(h).connect(o)
        n.start()
        q.start()
        return { nodes: [n, q] }
      })
      cap(x('a vacuum cleaner', 'um aspirador ligado'))
      J('hose', 1, 90, 13)
      await wait(650)
      hush({ f: 500, to: 1500, q: 2, dur: 0.12, vol: 0.2 })
      hugs = 'vac'
      arms(64, -96)
      await speak('vac-3')
      J('top', s * 15)
      if (!again) await talk('vac-c')
      hugs = ''
      noMotor()
      J('hose', 0, 60, 7)
      note({ f: 180, to: 520, dur: 0.08, vol: 0.12 })
      await fall(s)
      await lost('vac', 'vac-4')
    },
    chair: async (again) => {
      const { px, s } = beside('chair', 40)
      await Promise.all([walkTo(px, at.chair[1] + 0.04), speak(...(again ? ['again'] : ['chair-1', title()]))])
      face(X('chair'))
      if (!again) await talk('chair-b'), await speak('chair-2')
      reach(110)
      await wait(300)
      hugs = 'chair'
      J('h', 47, 90, 13)
      sfx('cadeira', { vol: 0.5 })
      await wait(600)
      ride = 1
      rideV = reduced ? 0 : 330 * -s
      arms(104, 8)
      cap(x('a chair, going round', 'uma cadeira girando'))
      await speak('chair-3')
      if (!again) await talk('chair-c')
      ride = 0
      hugs = ''
      b.spin = 0
      J('h', 0, 110, 12)
      b.x = lim(X('chair') + s * 34 * u, 40 * u, W - 40 * u)
      await fall(s)
      await lost('chair', 'chair-4')
    },
    hand: async (again) => {
      const under = () => walkTo(hand[0] + (hand[0] > W / 2 ? -12 : 12) * u, tall ? 0.82 : 0.92)
      await Promise.all([under(), speak(...(again ? ['again'] : ['hand-1', title()]))])
      await under()
      face(hand[0])
      arms(158, 4)
      J('top', b.dir * 5)
      await speak('hand-2')
      await talk('hand-b')
      await wait(300)
      J('top', -b.dir * 8)
      await fall(-b.dir)
      await lost('hand', 'hand-3')
    },
    self: async (again) => {
      b.spinV = reduced ? 0 : 420
      b.dir = -b.dir
      await speak(...(again ? ['again'] : ['self-1', title()]))
      b.spinV = reduced ? 0 : -470
      b.dir = -b.dir
      await talk('self-b')
      await speak('self-2')
      b.spinV = 0
      b.spin = 0
      await fall(b.dir)
      await lost('self', 'self-3')
    },
    cam: async () => {
      alert = 1
      await walkTo(tall ? W * 0.42 : X('cam'), 0.12)
      await speak('cam-1', title())
      arms(166, 4)
      J('head', -10)
      await speak('cam-2')
      J('top', -9)
      await wait(300)
      J('lid', 1, 900, 60)
      later(170, () => J('lid', 0, 900, 60))
      await fall(b.x > W / 2 ? -1 : 1)
      await lost('cam', 'cam-3')
    },
    glass: async () => {
      alert = 1
      await walkTo(X('case') + 12 * u, at.case[1] + 0.22)
      b.dir = -1
      A.ghost.setAttribute('visibility', 'visible')
      await speak('glass-1', title())
      await speak('glass-2')
      J('top', -16, 200, 14)
      await wait(260)
      note({ f: 1980, dur: 0.7, vol: 0.06 })
      note({ f: 2970, dur: 0.4, vol: 0.03 })
      sfx('copo', { vol: 0.4 })
      J('top', 8)
      await fall(1)
      await lost('glass', 'glass-3')
    },
  }
  let vacSide = -1
  const begin = async (k: Foe) => {
    const down = st === 'down'
    if (down) {
      // on the floor he can hear it, and that is all
      run++
      await talk(k === 'hand' || k === 'self' ? `${k}-a` : bag.includes(k) ? 'more' : `${k}-a`)
      await speak('wait')
      quietTag()
      return void idleDown()
    }
    run++
    b.walk = null
    settle()
    foe = k
    go('fight')
    help.ok()
    const again = bag.includes(k)
    if (k === 'cam' || k === 'glass') return void FIGHT[k](again)
    say.hidden = true
    // he only turns round once it has said something
    rest()
    await wait(180)
    alert = 1
    if (k !== 'self') later(260, () => face(k === 'hand' ? hand[0] : X(k)))
    await talk(again ? 'more' : `${k}-a`)
    void FIGHT[k](again)
  }
  const idleDown = async () => {
    for (let i = 1; ; i++) {
      await wait(4200)
      await speak(`floor-${i % 4}`)
      say.hidden = true
    }
  }
  /** The voice went away in the middle. */
  const fled = async () => {
    run++
    b.walk = null
    settle()
    rest()
    foe = null
    alert = 0
    go('walk')
    quietTag()
    await wait(500)
    await speak('fled')
    void patrol()
  }

  // ------------------------------------------------ out in the gallery, with nobody to fight
  let toured = false
  const patrol = async () => {
    alert = 0
    foe = null
    go('walk')
    rest()
    if (!toured) {
      toured = true
      // straight past the fern: nobody there
      const p = at.plant
      await walkTo(X('plant') + (tall ? -46 : 52) * u, p[1] + (tall ? 0.02 : 0.26))
      await speak('empty')
      await walkTo(W * 0.5, tall ? 0.6 : 0.86)
      gesture()
      await speak('you')
      say.hidden = true
      rest()
      await wait(9000)
    }
    for (let i = 0; ; i++) {
      say.hidden = true
      rest()
      await wait(1800)
      if (i === 1 && !bag.includes('cam')) return void begin('cam')
      if (i === 1 && !bag.includes('glass')) return void begin('glass')
      await walkTo(W * (0.3 + ((i * 0.618 + 0.17) % 1) * 0.42), 0.35 + ((i * 0.37) % 1) * 0.45)
      if (i % 2 === 0) gesture(), await speak(`roam-${(i / 2) % 3}`)
      rest()
      await wait(4200)
    }
  }
  const inCase = async () => {
    for (let i = 0; ; i++) {
      gesture()
      await speak(`in-${i % 3}`)
      rest()
      await wait(3000)
    }
  }
  const release = async () => {
    run++
    setNote('1370.open', Date.now())
    main.querySelector('.pb-slip')?.remove()
    bag = []
    owed = null
    toured = named = false
    J('latch', 1, 200, 16)
    sfx('trinco', { vol: 0.6 })
    say.hidden = true
    go('walk')
    if (matchMedia('(pointer: fine)').matches) spk.focus({ preventScroll: true })
    await wait(260)
    J('door', 1, 26, 7)
    await wait(700)
    J('h', 0, 160, 10)
    b.walk = null
    b.dir = 1
    await walkTo(X('case') + 62 * u, at.case[1] + 0.26)
    b.vt += 40
    await speak('out', title())
    await patrol()
  }

  // ------------------------------------------------ the visitor's hands
  let lifts = 0
  const stand = async () => {
    run++
    settle()
    b.lie = b.fall = 0
    b.fling = null
    b.walk = null
    landed = null
    alert = 0
    quietTag()
    go('walk')
    help.ok()
    if (!reduced) b.vt = b.tilt > 0 ? -170 : 170
    rest()
    arms(60, 40)
    if (lifts === 1) bag.push('help')
    await speak(`lift-${lifts++ % 3}`)
    if (owed) {
      const k = owed
      owed = null
      await speak('add', `#${k}`)
    } else if (bag[bag.length - 1] === 'help') await speak('add', '#help')
    named = true
    void patrol()
  }
  const home = async (fly = false) => {
    run++
    settle()
    b.lie = b.fall = 0
    b.fling = null
    b.walk = null
    landed = null
    alert = 0
    if (fly) b.tilt = b.vt = 0
    b.x = X('case')
    b.z = at.case[1]
    J('h', CASE.foot, 120, 14)
    b.plug = b.x - 22 * u
    quietTag()
    rest()
    J('door', 1)
    go('in')
    sfx('metal', { vol: 0.25 })
    later(80, () => matchMedia('(pointer: fine)').matches && doorB.focus({ preventScroll: true }))
    await speak('home')
    say.hidden = true
    await wait(11000)
    // nobody locked it
    J('h', 0, 160, 10)
    void walkTo(X('case') + 62 * u, at.case[1] + 0.3)
    go('walk')
    await speak('draft')
    void patrol()
  }
  const full = () => {
    const t = bag.filter((q) => TITLES.includes(q))
    const n = bag.filter((q) => q.startsWith('n:')).slice(-2)
    return [...t, ...n, ...bag.filter((q) => !TITLES.includes(q) && !q.startsWith('n:') && q !== 'help'), ...(bag.includes('help') ? ['help'] : [])]
  }
  /** The whole name, in one go. It becomes the lettering on the wall and the line on the plaque. */
  const recite = async () => {
    run++
    const r = run
    const ids = full()
    J('door', 0, 40, 9)
    J('latch', 0, 200, 16)
    sfx('trinco', { vol: 0.7, at: 0.3 })
    setNote('1370.open', 0)
    setNote('1370.name', ids)
    record('scp-1370', ids.length, 'name')
    say.hidden = true
    go('name')
    host = 'home'
    b.dir = 1
    const w = $('.pb-name')
    const bits: { id: string; t: string }[] = [{ id: 'name-a', t: BOT['name-a'][L] }, ...ids.map((id, i) => ({ id, t: piece(id, L) + (i < ids.length - 1 ? ',' : '') })), { id: 'name-z', t: BOT['name-z'][L] }]
    w.innerHTML = bits.map((q, i) => `<span class="${i && i < bits.length - 1 ? 'is-t' : 'is-s'}">${q.t.split(' ').map((k) => `<i>${esc(k)}</i>`).join(' ')}</span>`).join(' ')
    w.hidden = false
    sr.textContent = bits.map((q) => q.t).join(' ')
    // as large as the wall allows
    fit()
    await wait(900)
    hurry = false
    for (const [i, q] of bits.entries()) {
      const nick = q.id.startsWith('n:')
      const l = nick ? null : await voice(`1370.${SEG[q.id] ? 't-' : ''}${q.id}`, { through: 'far' })
      if (r !== run) return void l?.stop()
      if (i) gesture()
      const ws = [...w.children[i].children] as HTMLElement[]
      for (const k of ws) {
        k.classList.add('is-on')
        kick('cone', 60)
        const vow = l?.on ? 0 : beep(k.textContent!)
        if (!hurry) await new Promise((ok) => later(reduced ? 60 : l?.on ? (l.seconds * 1000) / ws.length : Math.max(120, vow * 92), () => ok(0)))
        if (r !== run) return void l?.stop()
      }
    }
    await wait(500)
    // out of breath, if he had any
    rest()
    arms(4, 4)
    J('top', 6)
    lean = 9
    note({ f: 1560, dur: 0.5, vol: 0.04, at: 0.2 })
    sfx('carimbo', { vol: 0.3, at: 0.7 })
    await wait(1100)
    plaque()
    go('end')
    focusEnd(w)
  }
  let lean = 0
  const plaque = () => {
    const ids = getNote<string[]>('1370.name', [])
    const t = ids.map((i) => piece(i, L)).filter(Boolean).join(', ')
    $('.pb-known').innerHTML = t ? `<b>${T.known[L]}</b> ${esc(t)}` : ''
  }

  const drop = (k: Thing | 'self') => {
    host = k
    sfx('botao', { vol: 0.4 })
    main.querySelector('.pb-note')?.classList.add('is-read')
    void begin(k)
  }
  let grab: null | { id: number; ox: number; oy: number; sx: number; sy: number; far: boolean; t: number } = null
  const near = (px: number, py: number): Thing | 'self' | null => {
    let best: Thing | 'self' | null = null
    let d0 = Math.max(74, 46 * u)
    for (const k of KINDS) {
      const s = sc(at[k][1])
      const h = { plant: 48, rack: 90, vac: 20, chair: 56 }[k]
      const [ax, ay] = out(X(k), fy(at[k][1]) - lim((fy(at[k][1]) - py) / s, h * 0.3, h * 1.8) * s)
      const d = Math.hypot(ax - px, ay - py)
      if (d < d0) (d0 = d), (best = k)
    }
    if (st === 'walk') {
      const [cx, cy] = middle()
      if (Math.hypot(cx - px, cy - py) < Math.min(d0, 40 * u)) best = 'self'
    }
    return best
  }
  const mark = (k: string | null) => (stage.dataset.near = k ?? '')
  spk.addEventListener('pointerdown', (e) => {
    if (e.button) return
    const r = spk.getBoundingClientRect()
    const o = stage.getBoundingClientRect()
    grab = { id: e.pointerId, ox: r.left + r.width / 2 - e.clientX - o.left, oy: r.top + r.height / 2 - e.clientY - o.top, sx: e.clientX, sy: e.clientY, far: false, t: 0 }
    spk.setPointerCapture(e.pointerId)
  })
  spk.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return
    if (!grab.far && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 7) return
    if (!grab.far) {
      grab.far = true
      spk.classList.add('is-held')
      host = 'held'
      grab.t = performance.now()
      quietTag()
      if (st === 'fight' && foe !== 'cam' && foe !== 'glass') void fled()
    }
    hand = [lim(e.clientX + grab.ox, 24, W - 24), lim(e.clientY + grab.oy, 70, H - 22)]
    const k = near(...hand)
    mark(k)
    if (k) grab.t = performance.now()
  })
  const letGo = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return
    const far = grab.far
    grab = null
    spk.classList.remove('is-held')
    mark(null)
    if (!far) return
    skip = performance.now()
    const k = e.type === 'pointercancel' ? null : near(...hand)
    if (k) return drop(k)
    // still in the hand if he is fighting it; otherwise back on its shelf
    if (foe !== 'hand') host = 'home'
  }
  let skip = 0
  spk.addEventListener('pointerup', letGo)
  spk.addEventListener('pointercancel', letGo)
  /** Held for a while with nothing near: then the voice is in the visitor's own hand. */
  const inHand = () => {
    if (grab?.far && !foe && st === 'walk' && performance.now() - grab.t > 1500) void begin('hand')
  }
  spk.addEventListener('click', () => {
    if (performance.now() - skip < 350 || (st !== 'walk' && st !== 'down')) return
    host = 'held'
    hand = [W * (tall ? 0.5 : 0.52), fy(0.9) - 128 * u]
    if (tall) hand[1] = fy(0.82) - 112 * u
    void begin('hand')
  })
  KINDS.forEach((k) => things[k].addEventListener('click', () => {
    if (st === 'fight' && foe === k) return void (hurry = true)
    drop(k)
  }))

  let lift: null | { id: number; sx: number; sy: number; far: boolean; ox: number; oy: number; t: number; lx: number; said: boolean } = null
  botB.addEventListener('pointerdown', (e) => {
    if (e.button || st === 'name' || st === 'end') return
    const o = stage.getBoundingClientRect()
    const [fx, fy0] = out(b.x, fy(b.z) - v('h') * sc(b.z))
    lift = { id: e.pointerId, sx: e.clientX, sy: e.clientY, far: false, ox: fx - e.clientX + o.left, oy: fy0 - e.clientY + o.top, t: 0, lx: e.clientX, said: false }
    botB.setPointerCapture(e.pointerId)
  })
  botB.addEventListener('pointermove', (e) => {
    if (!lift || e.pointerId !== lift.id) return
    if (!lift.far && Math.hypot(e.clientX - lift.sx, e.clientY - lift.sy) < 8) return
    if (!lift.far) {
      lift.far = true
      lift.t = performance.now()
      run++
      settle()
      b.lie = b.fall = 0
    b.fling = null
      b.walk = null
      landed = null
      foe = null
      alert = 0
      say.hidden = true
      quietTag()
      if (host === 'held') host = 'home'
      go('held')
      arms(40, 50)
      sfx('metal', { vol: 0.2 })
    }
    const o = stage.getBoundingClientRect()
    const s = sc(b.z)
    // whoever was lying down ends up held by the chest
    const k = reduced ? 1 : 0.22
    lift.ox += (0 - lift.ox) * k * (Math.abs(lift.ox) > 26 * u ? 1 : 0)
    if (lift.oy < 34 * s) lift.oy += (50 * s - lift.oy) * k
    const px = lim(e.clientX - o.left + lift.ox, 30 * u, W - 30 * u)
    const py = lim(e.clientY - o.top + lift.oy, 150, H - 12)
    b.x = px
    b.z = lim((py - y0) / (y1 - y0), 0, 1.08)
    V.h = { v: Math.max(0, (y0 - py) / sc(0)), s: 0, t: Math.max(0, (y0 - py) / sc(0)), k: 100, c: 12 }
    if (!reduced) b.vt += lim(e.clientX - lift.lx, -20, 20) * 7
    lift.lx = e.clientX
    mark(overCase() ? 'case' : null)
    if (!lift.said && performance.now() - lift.t > 700) {
      lift.said = true
      void speak(`air-${lifts % 2}`)
    }
  })
  const overCase = () => Math.abs(b.x - X('case')) < 46 * sc(at.case[1]) && fy(b.z) - v('h') * sc(b.z) < fy(at.case[1]) + 46 * u
  const putDown = (e: PointerEvent) => {
    if (!lift || e.pointerId !== lift.id) return
    const far = lift.far
    lift = null
    mark(null)
    if (!far) return
    skip = performance.now()
    if (overCase() && e.type === 'pointerup') return void home(true)
    b.z = Math.min(1, b.z)
    J('h', 0, 160, 13)
    sfx('passo-metal', { vol: 0.3 })
    void stand()
  }
  botB.addEventListener('pointerup', putDown)
  botB.addEventListener('pointercancel', putDown)
  botB.addEventListener('click', () => {
    if (performance.now() - skip < 350) return
    if (st === 'down') return void stand()
    if (st === 'walk') return drop('self')
    if (st === 'fight') hurry = true
  })
  putB.addEventListener('click', () => void home(true))
  doorB.addEventListener('click', () => {
    if (st === 'in') return void recite()
    if (st === 'end') {
      run++
      lean = 0
      J('top', 0)
      $('.pb-name').hidden = true
      return void release()
    }
    if (st === 'case') void release()
  })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const n = field.value.replace(/\s+/g, ' ').trim().slice(0, 22)
    if (!n || (st !== 'walk' && st !== 'down')) return
    field.value = ''
    if (!matchMedia('(pointer: fine)').matches) field.blur()
    void nick(n[0].toUpperCase() + n.slice(1))
  })
  const nick = async (n: string) => {
    run++
    b.walk = null
    say.hidden = true
    quietTag()
    const down = st === 'down'
    sfx('papel', { vol: 0.3 })
    help.ok()
    if (!down) rest()
    alert = 2
    await wait(900)
    if (bag.includes(`n:${n}`)) await speak('nick-4')
    else {
      await speak('nick-1')
      await wait(700)
      bag.push(`n:${n}`)
      await speak('nick-2', `n:${n}`, 'nick-3')
    }
    alert = 0
    say.hidden = true
    void (down ? idleDown() : patrol())
  }
  const faster = () => (hurry = true)
  say.addEventListener('click', faster)
  tag.addEventListener('click', faster)
  $('.pb-name').addEventListener('click', faster)

  // ------------------------------------------------ one frame
  const middle = (): P2 => {
    const s = sc(b.z)
    const d = b.lie || Math.sign(b.tilt)
    const [mx, my] = turn(-13 * d, -52, b.tilt)
    return out(b.x + (mx + 13 * d) * s, fy(b.z) + (my - v('h') - 13 * Math.sin(rad(Math.abs(b.tilt)))) * s)
  }
  const anchor = (): P2 => {
    if (host === 'held') return hand
    if (host === 'home') return [W * 0.5, H - (tall ? 104 : 56)]
    if (host === 'self') {
      const [cx, cy] = middle()
      return [cx - 17 * u * camera.k, cy - 14 * u]
    }
    const s = sc(at[host][1])
    const [a, q] = { plant: [0, -17], rack: [0, -104], vac: [-4, -36], chair: [0, -57] }[host]
    let [ox, oy] = [a, q]
    if (host === 'plant') {
      const [r0, r1] = turn(a, q + 16, v('pot'))
      ox = r0 + v('potx')
      oy = r1 - 16 + v('poty')
    } else if (host === 'rack') [ox, oy] = turn(a, q, v('pole'))
    return out(X(host) + ox * s, fy(at[host][1]) + oy * s)
  }
  const put = (el: HTMLElement, p: P2) => (el.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`)
  const tagAt = () => {
    // over the thing that talks, on the side where he is not
    let [ax, ay] = host === 'home' ? [W / 2, H * 0.6] : anchor()
    const w = tag.offsetWidth
    if (host === 'self') ay = out(0, fy(b.z) - 108 * sc(b.z))[1]
    else if (host === 'held') ay -= 34
    else if (host !== 'home') {
      const s = sc(at[host][1])
      const side = b.x > X(host) ? -1 : 1
      const [half, h] = { plant: [22, v('potx') ? 62 : 96], rack: [28, 100], vac: [12, 50], chair: [12, 104] }[host]
      ax = X(host) + (host === 'plant' ? v('potx') * s : 0) + side * (half * s + (host === 'rack' ? w / 2 : 0))
      ay = fy(at[host][1]) - h * s
      // his own button goes under the words
      if (st === 'down') ay -= 34
      // on a phone there is more room under these two than over them
      if (tall && (host === 'plant' || host === 'vac')) ay = fy(Math.max(b.z, at[host][1])) + 34 + tag.offsetHeight
    }
    const low = say.hidden ? 76 : say.offsetTop + say.offsetHeight + 8
    put(tag, [lim(ax - w / 2, 12, W - w - 12), Math.max(low, ay - tag.offsetHeight - 6)])
  }
  const size = (el: HTMLElement, k: number, box: number[], z: number, px: number) => {
    const s = sc(z) * camera.k
    const [ax, ay] = out(px, fy(z))
    el.style.width = `${Math.max(48, box[0] * s)}px`
    el.style.height = `${Math.max(48, box[1] * s)}px`
    put(el, [ax - Math.max(48, box[0] * s) / 2, ay - box[1] * s + k])
  }
  /** What does not move while nobody touches it. */
  const place = () => {
    for (const k of ['rack', 'chair', 'plant', 'vac'] as Thing[]) A[k].setAttribute('transform', `translate(${X(k).toFixed(1)} ${fy(at[k][1]).toFixed(1)}) scale(${sc(at[k][1]).toFixed(3)})`)
    const s = sc(at.case[1])
    for (const g of [A.back, A.front]) g.setAttribute('transform', `translate(${X('case').toFixed(1)} ${fy(at.case[1]).toFixed(1)}) scale(${s.toFixed(3)})`)
    A.cam.setAttribute('transform', `translate(${X('cam').toFixed(1)} ${camY().toFixed(1)}) scale(${(u * 0.86).toFixed(3)})`)
    things.plant && size(things.plant, 0, [76, 96], at.plant[1], X('plant'))
    size(things.rack, 0, [46, 172], at.rack[1], X('rack'))
    size(things.chair, 0, [52, 102], at.chair[1], X('chair'))
    size(things.vac, 0, [66, 46], at.vac[1], X('vac'))
    const [cx, cy] = out(X('case') + (CASE.w / 2) * s, fy(at.case[1]) - (CASE.foot + CASE.h * 0.5) * s)
    put(doorB, [lim(cx + 10, 0, W - doorB.offsetWidth - 12), lim(cy - 26, 80, H - 70)])
    const [qx, qy] = out(X('case'), fy(at.case[1]) - (CASE.foot + CASE.h * 0.5) * s)
    put(putB, [Math.max(qx, putB.offsetWidth / 2 + 8), qy])
  }
  let order = ''
  const R = (el: SVGElement | undefined, t: string) => el?.setAttribute('transform', t)
  const spring = (dt: number) => {
    for (const k in V) {
      const q = V[k]
      if (reduced) {
        q.v = q.t
        continue
      }
      q.s += ((q.t - q.v) * q.k - q.s * q.c) * dt
      q.v += q.s * dt
    }
  }
  let last = 0
  let clock = 0
  let raf = 0
  const step = (now: number) => {
    raf = requestAnimationFrame(step)
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016)
    last = now
    clock += dt
    if (document.hidden) return
    const s = sc(b.z)
    // the camera walks back or comes closer
    if (Math.abs(camera.k - camera.tk) + Math.abs(camera.x - camera.tx) + Math.abs(camera.y - camera.ty) > 0.01) {
      const k = 1 - Math.exp(-dt * 4.4)
      camera.x += (camera.tx - camera.x) * k
      camera.y += (camera.ty - camera.y) * k
      camera.k += (camera.tk - camera.k) * k
      place()
    }
    world.setAttribute('transform', `translate(${camera.x.toFixed(2)} ${camera.y.toFixed(2)}) scale(${camera.k.toFixed(4)})`)
    // walking: three parts decision, one part falling
    let sway = Math.sin(clock * 1.9) * 1.4 + lean
    if (b.walk && !b.fall) {
      const dx = b.walk.x - b.x
      const dy = (b.walk.z - b.z) * (y1 - y0)
      const d = Math.hypot(dx, dy)
      const sp = 58 * s * dt * (0.75 + 0.35 * Math.abs(Math.sin(b.gait)))
      if (Math.abs(dx) > 3) b.dir = dx < 0 ? -1 : 1
      const g0 = Math.floor(b.gait / Math.PI)
      b.gait += dt * 8.6
      if (Math.floor(b.gait / Math.PI) !== g0) {
        const l = g0 % 2
        sfx('passo-metal', { vol: l ? 0.16 : 0.3, rate: l ? 1.35 : 0.82, pan: (b.x / W) * 1.2 - 0.6 })
      }
      const w = Math.sin(b.gait)
      sway += w * 6.5 + b.dir * 3
      J('ll', Math.max(0, w) * 26, 220, 18)
      J('kl', -Math.max(0, w) * 34, 220, 18)
      J('lr', -Math.max(0, -w) * 26, 220, 18)
      J('kr', Math.max(0, -w) * 34, 220, 18)
      if (d <= sp) {
        const ok = b.walk.ok
        b.x = b.walk.x
        b.z = b.walk.z
        b.walk = null
        for (const j of ['ll', 'lr', 'kl', 'kr']) J(j, 0)
        ok()
      } else {
        b.x += (dx / d) * sp
        b.z += ((dy / d) * sp) / (y1 - y0)
      }
    }
    if (b.fling) {
      const k = reduced ? 1 : 1 - Math.exp(-dt * 6)
      b.x += (b.fling.x - b.x) * k
      b.z += (b.fling.z - b.z) * k
    }
    // balance: an upside down pendulum with two bad feet
    if (b.fall) {
      if (reduced) b.tilt = 90 * b.fall
      b.vt += b.fall * 640 * (Math.sin(rad(Math.min(90, Math.abs(b.tilt)))) + 0.1) * dt
      b.tilt += b.vt * dt
      if (Math.abs(b.tilt) >= 90) {
        b.tilt = 90 * b.fall
        if (Math.abs(b.vt) > 60 || !b.lie) thud()
        const first = !b.lie
        b.vt *= -0.24
        if (reduced || Math.abs(b.vt) < 34) b.vt = 0
        b.lie = b.fall
        if (first) lie(), landed?.(), (landed = null)
        if (!b.vt) b.fall = 0
      }
    } else if (b.lie) {
      b.tilt = 90 * b.lie
      // still fighting, lying down
      const up = b.lie > 0 ? 'al' : 'ar'
      if (!reduced) {
        J(up, 84 + Math.sin(clock * 2.7) * 26, 60, 9)
        J('ll', Math.sin(clock * 3.1) * 17, 90, 11)
        J('lr', Math.sin(clock * 3.1 + 2) * 17, 90, 11)
      }
    } else {
      const to = st === 'held' ? 0 : sway + v('top') * 0.25
      if (reduced) b.tilt = st === 'end' ? 5 : 0
      else {
        b.vt += ((to - b.tilt) * (st === 'held' ? 60 : 85) - b.vt * (st === 'held' ? 5 : 8)) * dt
        b.tilt += b.vt * dt
      }
      if (st === 'held' && !reduced) {
        J('ll', Math.sin(clock * 7) * 24, 120, 12)
        J('lr', Math.sin(clock * 7 + 2.4) * 24, 120, 12)
        J('al', 74 + Math.sin(clock * 6) * 30, 120, 12)
        J('ar', 74 + Math.sin(clock * 6 + 2) * 30, 120, 12)
      }
    }
    if (ride) {
      b.spin += rideV * dt
      rideV *= Math.exp(-dt * 0.22)
      b.x = X('chair')
      b.z = at.chair[1] + 0.02
    } else if (b.spinV) b.spin += b.spinV * dt
    J('needle', alert === 2 ? 44 : foe && alert ? Math.sin(clock * 5.2) * 5 + 20 : Math.sin(clock * 0.8) * 3 - 34, alert ? 260 : 60, alert ? 9 : 9)
    if (alert && !reduced) kick('needle', (Math.random() - 0.5) * 220)
    J('cone', 0, 300, 12)
    J('look', b.dir * 1.7 + (st === 'case' ? 0 : 0), 60, 12)
    if (hugs && !reduced) {
      const w = Math.sin(clock * 9)
      J('top', (hugs === 'rack' ? 6 : 4) * w + (hugs === 'vac' ? vacSide * 6 : 0), 120, 12)
      if (hugs === 'rack') kick('pole', w * 5)
      if (hugs === 'plant') kick('f0', w * 9), kick('f1', w * 9)
    }
    spring(dt)
    // ---- drawing
    const d = b.tilt >= 0 ? 1 : -1
    const lift0 = -v('h') - 13 * Math.sin(rad(Math.abs(b.tilt)))
    const caged = st === 'case' || st === 'name' || st === 'end' || st === 'in'
    const flip = ride || b.spinV ? Math.cos(rad(b.spin)) : 1
    const fx = Math.sign(flip || 1) * Math.max(0.24, Math.abs(flip))
    R(A.bot, `translate(${b.x.toFixed(1)} ${fy(b.z).toFixed(1)}) scale(${s.toFixed(3)})`)
    R(B.body, `translate(${13 * d} ${lift0.toFixed(2)}) rotate(${b.tilt.toFixed(2)}) translate(${-13 * d} 0) scale(${fx.toFixed(3)} 1)`)
    R(B.top, `rotate(${v('top').toFixed(2)} 0 -32)`)
    R(B.head, `rotate(${v('head').toFixed(2)})`)
    R(B.face, `translate(${v('look').toFixed(2)} 0)`)
    R(B.needle, `translate(${v('look').toFixed(2)} -25) rotate(${v('needle').toFixed(2)})`)
    R(B.cone, `translate(0 ${(v('cone') * 0.12).toFixed(2)})`)
    for (const [j, i, q] of [['al', 'fl', 1], ['ar', 'fr', -1]] as const) {
      const up = v(j)
      let low = v(i)
      // the case is narrow: the elbow gives way before the glass
      if (caged) for (let n = 0; n < 40 && 17 * Math.sin(rad(up)) + 26 * Math.sin(rad(up + low)) > 13; n++) low += (up + low > 90 || up > 60 ? 1 : -1) * 5
      R(B[j], `rotate(${(up * q).toFixed(2)})`)
      R(B[i], `rotate(${(low * q).toFixed(2)})`)
    }
    const nip = alert || st === 'held' ? 10 + Math.sin(clock * 8) * 12 : 5
    for (const j of ['pl', 'pr']) R(B[`${j}a`], `rotate(${nip.toFixed(1)} 0 13)`), R(B[`${j}b`], `rotate(${(-nip).toFixed(1)} 0 13)`)
    for (const j of ['ll', 'lr', 'kl', 'kr']) R(B[j], `rotate(${v(j).toFixed(2)})`)
    // the plug trails behind him, in nobody's socket
    const inside = st === 'case' || st === 'in' || st === 'name' || st === 'end'
    const rope = (inside ? 24 : 52) * s
    b.plug = lim(b.plug, b.x - rope, b.x + rope)
    const pl = (b.plug - b.x) / s
    const [hx, hy] = turn(-13 * d, -34, b.tilt)
    const [ex, ey] = [hx + 13 * d, hy + lift0]
    const py = inside ? -v('h') - 1 : 2
    B.wire.setAttribute('d', `M${ex.toFixed(1)} ${ey.toFixed(1)}Q${mix(ex, pl, 0.3).toFixed(1)} ${(py + 3).toFixed(1)} ${pl.toFixed(1)} ${py.toFixed(1)}`)
    R(B.plug, `translate(${pl.toFixed(1)} ${py.toFixed(1)}) scale(${pl < ex ? -1 : 1} 1)`)
    // the things
    R(parts.plant.pot, `translate(${v('potx').toFixed(2)} ${v('poty').toFixed(2)}) rotate(${v('pot').toFixed(2)} 0 -14)`)
    FRONDS.forEach((f, i) => R(parts.plant[`f${i}`], `rotate(${((V[`f${i}`] ? v(`f${i}`) : f) + (reduced ? 0 : Math.sin(clock * 1.1 + i) * 1.3)).toFixed(2)})`))
    R(parts.rack.pole, `rotate(${v('pole').toFixed(2)})`)
    const a = rad(ride ? b.spin : 0)
    const wide = Math.max(0.22, Math.abs(Math.cos(a)))
    R(parts.chair.spin, `scale(${wide.toFixed(3)} 1)`)
    parts.chair.bk0.setAttribute('visibility', Math.cos(a) >= 0 ? 'visible' : 'hidden')
    parts.chair.bk1.setAttribute('visibility', Math.cos(a) >= 0 ? 'hidden' : 'visible')
    hose(s)
    R(parts.vac.can, motor && !reduced ? `translate(${(Math.sin(clock * 60) * 0.35).toFixed(2)} 0)` : '')
    // the camera looks at him
    const cx = X('cam')
    const cy = camY()
    const ca = (Math.atan2(fy(b.z) - 80 * s - cy, b.x - cx) * 180) / Math.PI
    R(parts.cam.eye, `rotate(${ca.toFixed(1)}) scale(1 ${((1 - v('lid') * 0.86) * (Math.abs(ca) > 90 ? -1 : 1)).toFixed(3)})`)
    const o = v('door')
    R(parts.front.door, `translate(${-CASE.w / 2 + 2} 0) skewY(${(o * 13).toFixed(2)}) scale(${mix(1, tall ? -0.13 : -0.3, o).toFixed(3)} 1)`)
    R(parts.front.latch, `rotate(${(v('latch') * 78).toFixed(1)})`)
    // once he is on the floor there is nobody in front of the glass
    if (b.lie) A.ghost.setAttribute('visibility', 'hidden')
    if (A.ghost.getAttribute('visibility') === 'visible') {
      const cs = sc(at.case[1])
      const gw = (CASE.w - 6) * cs
      const gh = (CASE.h - 4) * cs
      A.ghost.innerHTML = `<svg x="${(X('case') - gw / 2).toFixed(1)}" y="${(fy(at.case[1]) - CASE.foot * cs - gh).toFixed(1)}" width="${gw.toFixed(1)}" height="${gh.toFixed(1)}" style="overflow:hidden"><g transform="translate(${(gw / 2 - 6 * u).toFixed(1)} ${gh.toFixed(1)}) scale(${(-cs * 0.96).toFixed(3)} ${(cs * 0.96).toFixed(3)})">${B.body.outerHTML}</g></svg>`
    }
    // who is in front of whom
    const zs: [string, number][] = [['back', at.case[1] - 0.01], ['front', at.case[1] + 0.001], ['bot', inside ? at.case[1] : st === 'held' ? 9 : b.z + (ride ? 0.02 : 0)], ['rack', at.rack[1]], ['chair', at.chair[1]], ['plant', Math.abs(v('pot')) > 30 ? Math.max(b.z, at.plant[1]) + 0.01 : at.plant[1]], ['vac', at.vac[1] + (hugs === 'vac' ? 0.02 : 0)], ['ghost', at.case[1] - 0.005]]
    zs.sort((p, q) => p[1] - q[1])
    const next = zs.map((q) => q[0]).join()
    if (next !== order) {
      order = next
      zs.forEach(([k]) => world.append(A[k as keyof typeof A]))
    }
    // what can be touched goes along
    const [mx, my] = middle()
    const flat = Math.abs(b.tilt) > 45
    const bw = Math.max(56, (flat ? 104 : 58) * s * camera.k)
    const bh = Math.max(56, (flat ? 52 : 104) * s * camera.k)
    botB.style.width = `${bw}px`
    botB.style.height = `${bh}px`
    put(botB, [mx - bw / 2, my - bh / 2])
    const p = anchor()
    const q = (V.sx ??= { v: p[0], s: 0, t: p[0], k: 0, c: 0 })
    const z = (V.sy ??= { v: p[1], s: 0, t: p[1], k: 0, c: 0 })
    q.t = p[0]
    z.t = p[1]
    q.k = z.k = 150
    q.c = z.c = 21
    if (host === 'held' && grab) (q.v = p[0]), (z.v = p[1]), (q.s = z.s = 0)
    put(spk, [q.v, z.v])
    if (!tag.hidden) tagAt()
    inHand()
  }
  const hose = (s0: number) => {
    const k = v('hose')
    const side = vacSide
    const s = sc(at.vac[1])
    const [hx, hy] = turn(0, -84, b.tilt)
    const face0: P2 = [(b.x - X('vac') + hx * s0) / s, (fy(b.z) - fy(at.vac[1]) + (hy - v('h')) * s0) / s]
    const idle: P2 = tall ? [40, 3] : [-52, 4]
    const ex = mix(idle[0], face0[0] - side * 8, k)
    const ey = mix(idle[1], face0[1], k) - Math.sin(Math.PI * lim(k, 0, 1)) * 14
    const d = `M-26 -17.600C-46 -18 ${mix(-54, -20, k).toFixed(1)} ${mix(4, -96, k).toFixed(1)} ${mix(-34, ex - side * 2, k).toFixed(1)} ${mix(5, ey - 10, k).toFixed(1)}S${(ex - (ex < 0 ? -10 : 10) * (1 - k)).toFixed(1)} ${ey.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
    parts.vac.hose.setAttribute('d', d)
    parts.vac.rings.setAttribute('d', d)
    const dir = k > 0.4 ? (side < 0 ? 180 : 0) : idle[0] < 0 ? 180 : 0
    R(parts.vac.mouth, `translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${dir})`)
  }

  const help = stuck((n) => {
    if (st === 'down') return void (run++, speak('floor-3').then(idleDown))
    const c = main.querySelector('.pb-note')
    if (st === 'walk' && c) c.classList.remove('is-read'), c.classList.add('is-loud'), later(5200, () => c.classList.remove('is-loud'))
    if (st === 'in' || n > 2) doorB.classList.add('is-loud')
  }, { after: 14, times: 6, when: () => st === 'walk' || st === 'down' || st === 'in' })

  // ------------------------------------------------ coming in
  settle()
  rest()
  J('door', 0)
  J('latch', 0)
  J('lid', 0)
  const back = performance.now() - left.at < 250 && left.st !== 'case' && left.st !== 'end' && bag.length > 0
  if (back) {
    // only the language changed: he is where he was, more or less
    toured = named = true
    st = 'walk'
    measure()
    b.x = b.plug = W * 0.5
    b.z = 0.6
    J('door', 1)
    V.door.v = 1
    V.h.v = 0
    go('walk')
    look(true)
    place()
    void patrol()
  } else {
    const gone = getNote('1370.open', 0)
    st = 'case'
    measure()
    b.x = X('case')
    b.z = at.case[1]
    b.plug = b.x - 20 * u
    J('h', CASE.foot)
    V.h.v = CASE.foot
    go('case')
    look(true)
    place()
    if (gone) {
      const p = document.createElement('p')
      p.className = 'pb-slip'
      p.innerHTML = `<b>${T.slipH[L]}</b> ${T.slip[L]}`
      $('.pb-wall').append(p)
      setNote('1370.open', 0)
    }
    void ctx.entered.then(() => st === 'case' && inCase())
  }
  plaque()
  const ro = new ResizeObserver(() => measure())
  ro.observe(stage)
  void document.fonts?.ready.then(() => stage.isConnected && place())
  raf = requestAnimationFrame(step)

  ctx.onEnd(() => {
    left = { at: performance.now(), st }
    run++
    turnNo++
    cancelAnimationFrame(raf)
    ro.disconnect()
    help.stop()
    noMotor()
  })
}

const t = (k: Text, L: 'en' | 'pt-BR') => k[L]
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1370',
    body: (L) => `<section class="pb" aria-labelledby="pb-h">
      <svg class="pb-svg" aria-hidden="true"><g class="pb-world"><g class="pb-room"></g><g data-a="cam">${camArt}</g><g data-a="back">${caseBack}</g><g data-a="ghost" visibility="hidden"></g><g data-a="rack">${rack}</g><g data-a="chair">${chair}</g><g data-a="plant">${plant}</g><g data-a="vac">${vac}</g><g data-a="bot">${robot}</g><g data-a="front">${caseFront}</g></g></svg>
      <div class="pb-wall"><h1 id="pb-h"><small>${t(T.gal, L)}, SCP-1370</small>${t(T.h, L)}</h1><div class="pb-card"><p>${t(T.made, L)}</p><p class="pb-known"></p></div></div>
      <div class="pb-namebox"><p class="pb-name" hidden></p></div>
      ${KINDS.map((k) => `<button type="button" class="pb-t" data-t="${k}" aria-label="${T.onto[L].replace('{t}', THINGS[k][L])}" hidden></button>`).join('')}
      <button type="button" class="pb-bot" hidden><span>${t(T.up, L)}</span></button>
      <button type="button" class="pb-put" hidden>${t(T.put, L)}</button>
      <button type="button" class="pb-door">${t(T.open, L)}</button>
      <p class="pb-note">${t(T.note, L)}</p>
      <button type="button" class="pb-spk" aria-label="${t(T.spk, L)}" hidden>${speaker}</button>
      <p class="pb-tag" aria-hidden="true" hidden><span></span></p>
      <p class="pb-say" aria-hidden="true" hidden></p>
      <p class="pb-sr sr-only" role="status"></p>
      <form class="pb-nick" hidden><label><span>${t(T.nickL, L)}</span><input maxlength="22" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="${t(T.nickP, L)}"></label><button>${t(T.nickB, L)}</button></form>
    </section>`,
    mount,
    // an empty gallery: air, and a light bulb that hums a little
    scene: (c, o, noise) => {
      const n = noise(), f = c.createBiquadFilter(), g = c.createGain(), q = c.createOscillator(), h = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 320
      g.gain.value = 0.035
      q.frequency.value = 120
      h.gain.value = 0.004
      n.connect(f).connect(g).connect(o)
      q.connect(h).connect(o)
      n.start()
      q.start()
      return { nodes: [n, q] }
    },
    file: {
      about: [
        x('A thinking robot about one metre tall, put together from electrical devices and tools. It moves without a motor or any source of power, and talks in a flat voice through a speaker in its chest. Its head is a voltmeter soldered on upside down, which looks like a friendly smile. It has no sensors there, but covering the head makes it see and hear worse.', 'Um robô que pensa, de cerca de um metro, montado com aparelhos elétricos e ferramentas. Ele se mexe sem motor nem fonte de energia e fala, sem emoção nenhuma, por um alto-falante no peito. A cabeça é um voltímetro soldado de ponta-cabeça, que parece um sorriso simpático. Não há sensores nela, mas ele enxerga e ouve pior quando a cobrem.'),
        x('It attacks anything it takes for a thinking being: people, animals, cameras, televisions. It introduces itself with enormous titles and changes them according to the answers; the staff have slipped in a few silly ones, Pesterbot among them. It speaks English, French and Latin. It has never managed to hurt anyone: it can hardly keep its balance.', 'Ele ataca tudo o que toma por um ser pensante: pessoas, bichos, câmeras, televisões. Apresenta-se com títulos enormes e muda os títulos conforme a resposta; a equipe já conseguiu incluir alguns bem bobos, como Pesterbot. Fala inglês, francês e latim. Nunca conseguiu machucar ninguém: mal se equilibra.'),
        x('In one test, researchers hid a speaker in the pot of a houseplant. The robot challenged the plant, wrestled with its leaves, fell and could not get up. Some minutes later it knocked the pot over and ended up pinned under it.', 'Num dos testes, os pesquisadores esconderam um alto-falante no vaso de uma planta. O robô desafiou a planta, lutou com as folhas, caiu e não conseguiu se levantar. Minutos depois derrubou o vaso e acabou preso embaixo dele.'),
      ],
      contain: [
        x('A locked case of fireproof glass in Gallery 27. If the case breaks, any box of the right size will do for a while.', 'Uma vitrine trancada, de vidro à prova de fogo, na Galeria 27. Se ela quebrar, qualquer caixa do tamanho certo serve por um tempo.'),
        x('The Ethics Committee asks for enough room for it to move about. Staff from Level 2 up may take it out when they like, and are disciplined if they do not lock it up properly afterwards.', 'O Comitê de Ética pede espaço para ele se mexer à vontade. Quem tem Nível 2 ou mais pode tirá-lo de lá quando quiser, e é punido se não trancar direito depois.'),
      ],
    },
    ours: x('The titles, the threats, the trembling needle, the coat rack, the swivel chair and the vacuum cleaner are SCPVerse creations. So are the polite voice next door and the name on the wall.', 'Os títulos, as ameaças, o ponteiro que treme, o cabideiro, a cadeira giratória e o aspirador são criação do SCPVerse. A voz educada da sala ao lado e o nome na parede também.'),
  })
}
