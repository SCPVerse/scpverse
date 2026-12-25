// SCP-143: a valley of cherry trees the day after the petals came down. A paddle carries them, lying flat, to a frame on
// the sill; a hurried hand makes wind, and wind stands them on edge. When the real wind comes down the valley the blind
// goes down, and whoever is there waits, because petals keep falling until the paper hangs straight. Nothing is drawn
// while nothing moves: here stillness is the news.
import './scp143.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import { ABOUT, CAP, CONTAIN, HERE, OURS, petalOf, SAY, T, type Say } from './scp143-lines'
import { clamp, ease, fleck, forge, glass, INK, lay, mix, paddle, PETALS, place, rnd, seat, slat, spot, WIDE, wood, type Lay, type Place } from './scp143-art'

type St = 'grove' | 'fire' | 'cool' | 'fit' | 'last' | 'end'
/** What survives a change of language or of calm mode, which build the page again. */
interface State { st: St; n: number; seats: number[]; gusts: number; cuts: number; last: Say | ''; lost: number }
let left: { at: number; s: State } | null = null
const kept = () => Math.max(0, Number(getNote<{ n?: number } | null>('143', null)?.n) || 0)
const NEED = 7
const GAPS = { big: [4, 2, 6, 3, 5, 1, 7], small: [3, 1, 5, 2, 4] }

interface Petal { i: number; x: number; y: number; r: number; st: 'ground' | 'held' | 'fall' | 'carry' | 'seat'; seat: number; t: number; from: [number, number, number]; edge: number }
interface Gust { t: number; lead: number; a: number; lull: number; b: number; end: number; kind: 0 | 1 | 2; hit: boolean; lullSaid: boolean; down: boolean; told: boolean }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.bw')
  const cv = $<HTMLCanvasElement>('.bw-cv')
  const g = cv.getContext('2d')!
  const title = $('.bw-t')
  const sayP = $('.bw-say')
  const sr = $('.bw-sr')
  const doB = $<HTMLButtonElement>('.bw-do')
  const tm = new Time()
  const S: State = left && performance.now() - left.at < 600 ? left.s : { st: 'grove', n: kept(), seats: [], gusts: 0, cuts: 0, last: '', lost: 0 }
  const resumed = !!S.last
  left = null
  const go = (st: St) => { S.st = st; root.dataset.st = st }

  // ------------------------------------------------ Okabe
  let turn = 0, lock = 0, keyed = false
  const put = (t: Text, me = false) => {
    sayP.innerHTML = `${me ? '' : `<b>${esc(T.who[L])}</b>`}<span>${esc(t[L])}</span>`
    sayP.classList.toggle('is-me', me)
    sayP.classList.remove('is-new')
    void sayP.offsetWidth
    sayP.classList.add('is-new')
  }
  /** The newest line wins, once the last could be read. `now`: what cannot wait. */
  const say = async (k: Say, now = false): Promise<boolean> => {
    const me = ++turn
    const wait = now ? 0 : lock - performance.now()
    if (wait > 0) await tm.wait(wait)
    if (me !== turn) return false
    lock = performance.now() + Math.min(2800, 700 + SAY[k][L].length * 26)
    S.last = k
    put(SAY[k])
    const v = await voice(`143.${k}`)
    if (tm.dead) { v.stop(); return false }
    await tm.wait(v.on ? v.seconds * 1000 + 400 : 1300 + SAY[k][L].length * 46)
    return me === turn
  }
  const aside = (k: Say, now = false) => tm.also(say(k, now))
  const tell = (...ks: Say[]) => tm.also((async () => { for (const k of ks) if (!(await say(k))) return })())
  const act = (t: Text | null, fn?: () => void, cls = '') => {
    doB.hidden = !t
    if (!t || !fn) return
    doB.textContent = t[L]
    doB.className = `bw-do ${cls}`
    doB.onclick = () => { help.ok(); fn() }
  }

  // ------------------------------------------------ the sound of the grove: glass, near or far
  const ring = (vol: number, pan = 0, f = 1500 + Math.random() * 2300, long = 0.7) => {
    note({ f, dur: long, vol: 0.05 * vol, pan, attack: 0.003 })
    note({ f: f * 2.71, dur: long * 0.45, vol: 0.022 * vol, pan, attack: 0.002 })
  }
  const snip = (pan = 0) => { hush({ f: 5200, to: 2600, q: 3, dur: 0.07, vol: 0.09, pan }); hush({ f: 4200, to: 6400, q: 3, dur: 0.05, vol: 0.06, at: 0.06, pan }) }

  // ------------------------------------------------ the place
  let l: Lay = lay(innerWidth, innerHeight)
  let pl: Place | null = null
  let front: HTMLCanvasElement | null = null
  let slats: HTMLCanvasElement[] = []
  let dpr = 1
  const petals: Petal[] = Array.from({ length: PETALS }, (_, i) => ({ i, x: 0, y: 0, r: 0, st: 'ground', seat: -1, t: 0, from: [0, 0, 0], edge: 0 }))
  S.seats.forEach((i, k) => { petals[i].st = 'seat'; petals[i].seat = k })
  const home = (i: number): [number, number, number] => {
    // a narrow screen has room for one petal less: the tenth waits outside it
    const [a, b] = spot(l, i) ?? [-200, l.sill - 40]
    return [a, b, (rnd(i * 13 + S.n) - 0.5) * 2.6 - 0.6]
  }
  const mid = () => l.frame.y + l.frame.h / 2
  const seatAt = (k: number) => seat(k, l.frame.x, mid(), l.frame.w, l.frame.h)
  const settle = (p: Petal) => { const h = p.st === 'seat' ? seatAt(p.seat) : home(p.i); p.x = h[0]; p.y = h[1]; p.r = h[2]; p.edge = 0 }
  const seq = () => (l.small ? GAPS.small : GAPS.big)
  const build = () => {
    const r = stage.getBoundingClientRect()
    if (!r.width) return
    l = lay(r.width, r.height)
    l.gap = seq()[S.n % seq().length]
    dpr = Math.min(devicePixelRatio || 1, l.small ? 1.75 : 1.5)
    cv.width = Math.round(l.W * dpr)
    cv.height = Math.round(l.H * dpr)
    pl = place(l, dpr)
    const own = new Set(seq().slice(0, Math.min(S.n, seq().length)))
    slats = Array.from({ length: l.slats }, (_, i) => slat(l.x1 - l.x0, l.oh / l.slats, dpr, i === l.gap || own.has(i), i + 3))
    shelter()
    stage.style.setProperty('--low', `${l.frame.y + l.frame.h + (l.small ? 9 : 14)}px`)
    stage.style.setProperty('--top', `${l.top}px`)
    petals.forEach((p) => p.st !== 'held' && settle(p))
    if (hold?.what === 'petal') drop()
    wake()
  }
  /** Eave, posts, sill and the frame: they never move. */
  const shelter = () => {
    front = document.createElement('canvas')
    front.width = cv.width
    front.height = cv.height
    const q = front.getContext('2d')!
    q.scale(dpr, dpr)
    const { W, H, top, sill, x0, x1, frame: f, small } = l
    wood(q, 0, 0, W, top, '#ecdcc4', 2)
    q.fillStyle = '#c7ab8b'; q.fillRect(0, top - 9, W, 9)
    q.fillStyle = 'rgb(70 44 52 / 0.28)'; q.fillRect(x0, top, x1 - x0, 5)
    for (const [a, b] of [[0, x0], [x1, W - x1]]) { wood(q, a, top, b, sill - top, '#dcc5a8', 5); q.fillStyle = 'rgb(90 60 60 / 0.35)'; q.fillRect(a ? a : a + b - 3, top, 3, sill - top) }
    wood(q, 0, sill, W, H - sill, '#f3e6d1', 7)
    q.fillStyle = '#fffaf0'; q.fillRect(0, sill, W, 3)
    q.fillStyle = 'rgb(120 84 66 / 0.26)'; q.fillRect(0, sill + 3, W, 2)
    // the frame, seven petals long
    q.fillStyle = 'rgb(70 44 52 / 0.2)'; q.beginPath(); q.roundRect(f.x - 6, f.y - 3, f.w + 14, f.h + 13, 7); q.fill()
    q.fillStyle = '#a4a0ae'; q.beginPath(); q.roundRect(f.x - 8, f.y - 8, f.w + 16, f.h + 16, 6); q.fill()
    q.fillStyle = '#cbc8d1'; q.beginPath(); q.roundRect(f.x - 8, f.y - 8, f.w + 16, f.h + 13, 6); q.fill()
    q.fillStyle = '#5f5265'; q.beginPath(); q.roundRect(f.x, f.y, f.w, f.h, 3); q.fill()
    q.fillStyle = 'rgb(0 0 0 / 0.2)'; q.fillRect(f.x, f.y, f.w, 4)
    // the name the swordsmiths gave the first grove, on a tag that hangs from the eave
    if (!small) {
      const tx = W * 0.945 - 17
      q.strokeStyle = '#8b6f58'; q.lineWidth = 2; q.beginPath(); q.moveTo(tx + 17, top - 4); q.lineTo(tx + 17, top + 18); q.stroke()
      q.fillStyle = 'rgb(43 32 54 / 0.18)'; q.fillRect(tx + 4, top + 21, 34, 156)
      wood(q, tx, top + 17, 34, 156, '#e9d3b3', 11)
      q.fillStyle = INK; q.textAlign = 'center'; q.textBaseline = 'middle'
      q.font = "600 21px 'Yu Mincho', 'Hiragino Mincho ProN', 'Noto Serif CJK JP', 'MS Mincho', serif"
      ;[...'刃木の木立'].forEach((c, i) => q.fillText(c, tx + 17, top + 40 + i * 28))
    }
  }

  // ------------------------------------------------ what moves
  let clock = 0, b = 0, bTo = 0, bLock = 0, bFast = 1, dusk = S.st === 'end' ? 1 : 0
  let gust: Gust | null = null
  let heatN = 0, heatTo = 0, join = 0, puff = 0
  let fit: { x: number; y: number; k: number } | null = null
  let pick = -1
  let raf = 0, then = 0, seen = true
  const air: { x: number; y: number; z: number; a: number; s: number; t: number; q: number }[] = []
  const hits: { x: number; y: number; t: number; k: number }[] = []
  const bits: { x: number; y: number; vx: number; vy: number; r: number; l: number; c: string; to: number }[] = []
  const stuckIn: { x: number; a: number }[] = Array.from({ length: S.cuts }, (_, i) => ({ x: 0.05 + i * 0.045 + rnd(i + 4) * 0.02, a: -1.2 - rnd(i) * 0.5 }))
  let dart = -1, knot = false
  const blades = Array.from({ length: 74 }, (_, i) => ({ x: (i + rnd(i)) / 74, h: 0.5 + rnd(i * 3) * 0.5, b: (rnd(i * 7) - 0.5) * 0.5, c: 1 }))
  const slatGlow = new Array<number>(9).fill(0)

  const blowAt = (t: number, q: Gust) => { const w = (a: number, z: number) => ease((t - a) / 1.3) * (1 - ease((t - z) / 1.7)); return Math.max(w(q.lead - 0.6, q.lead + q.a), 0.95 * w(q.lead + q.a + q.lull, q.lead + q.a + q.lull + q.b)) }
  /** The wind at a depth: it reaches the back rows first. While it is not over, nothing out there is quite still. */
  const windAt = (z: number) => {
    if (!gust) return 0
    const t = gust.t + (1 - z) * gust.lead
    return Math.max(blowAt(t, gust), 0.16 * ease((t - gust.lead) / 1.5) * (1 - ease((gust.t - gust.end + 1.6) / 1.4)))
  }
  const inside = () => (gust ? Math.max(blowAt(gust.t, gust), 0.2 * ease((gust.t - gust.lead * 0.55) / 1.5) * (1 - ease((gust.t - gust.end + 1.6) / 1.4))) : 0)
  const stack = () => l.slats * 5
  /** The bar stops just above the sill, where a hand can still take it. */
  const barY = () => l.top + stack() + (l.oh - stack() - 15) * b
  const start = (kind: 0 | 1 | 2) => {
    const s: [number, number, number, number, number] = kind === 0 ? [7.5, 7.5, 5, 4, 3.4] : kind === 1 ? [6, 5, 4, 4, 3.2] : [3.4, 7.5, 0, 0, 2.6]
    gust = { t: 0, lead: s[0], a: s[1], lull: s[2], b: s[3], end: s[0] + s[1] + s[2] + s[3] + s[4] + 1, kind, hit: false, lullSaid: false, down: b > 0.9, told: false }
    if (kind < 2) S.gusts++
    cap(CAP.far, 0.5)
    sr.textContent = CAP.far[L]
    if (kind === 0) aside('hear')
    blindB()
    wake()
  }
  /** One of them gets away: from a hand, or from the frame. */
  const fly = (p: Petal, quiet = false) => {
    p.st = 'fall'
    p.t = 0
    p.from = [p.x, p.y, p.r]
    p.seat = -1
    if (!quiet) { ring(1.1, p.x / l.W * 2 - 1); cap(CAP.slip) }
  }
  const reseat = () => { S.seats = petals.filter((p) => p.st === 'seat').sort((a, c) => a.seat - c.seat).map((p) => p.i) }
  const mow = (x: number, wide: number, to = 0.32) => {
    let any = false
    for (const q of blades) if (Math.abs(q.x * l.W - x) < wide && q.c > to + 0.08) {
      const h = q.h * grassH()
      bits.push({ x: q.x * l.W, y: l.sill - h * (to + (q.c - to) / 2), vx: (Math.random() - 0.5) * 40, vy: -30, r: Math.random(), l: h * (q.c - to), c: '#6f9a64', to: l.sill - 3 })
      q.c = to + rnd(q.x * 99) * 0.08
      any = true
    }
    if (any) snip((x / l.W) * 2 - 1)
  }
  const grassH = () => (l.small ? 28 : 54)

  const blind = (to: 0 | 1, why: 'hand' | 'cord' = 'hand') => {
    if (why === 'hand' && clock < bLock) return
    if (bTo !== to) sfx('corrente', { vol: 0.12, rate: 1.5 })
    bTo = to
    bFast = why === 'cord' ? 3.2 : 1.7
    if (to) bLock = clock + (why === 'cord' ? 1.6 : 0.3)
    blindB()
    wake()
  }
  const blindB = () => {
    if (S.st !== 'grove') return
    if (!S.gusts && !bTo) return act(null)
    act(bTo ? T.raise : T.lower, () => blind(bTo ? 0 : 1), !bTo && gust && !gust.hit ? 'is-now' : '')
  }
  const breakCord = () => {
    knot = true
    snip(0.6)
    const h = hold?.what === 'petal' ? hold.p! : petals.find((p) => p.st === 'carry')
    if (h) { hold = null; fly(h, true) }
    const last = petals.filter((p) => p.st === 'seat').sort((a, c) => c.seat - a.seat)[0]
    if (last) { fly(last); reseat(); S.lost++ }
    mow(l.W * 0.3, l.W * 0.14); mow(l.W * 0.7, l.W * 0.1)
    blind(1, 'cord')
    aside(last ? 'late' : 'late0', true)
  }
  const tooSoon = () => {
    dart = 0
    ring(1.3, 0.7, 2600)
    blind(1, 'cord')
    aside('early', true)
  }

  // ------------------------------------------------ time goes by
  const floor = (z: number) => l.hor + l.oh * (0.05 + 0.5 * Math.pow(z, 1.6))
  const step = (dt: number): boolean => {
    clock += dt
    let alive = false
    // the blind follows the hand while it is held
    if (hold && hold.what !== 'bar') alive = true
    // a hand that stops makes no wind: the petal lies down again
    if (hold?.p && performance.now() - hold.last > 50) { hold.v *= 0.8; hold.p.edge = Math.max(0, hold.p.edge - dt * 3) }
    if (hold?.what !== 'bar') { const d = bTo - b; if (Math.abs(d) > 0.001) { b += Math.sign(d) * Math.min(Math.abs(d), dt * bFast); alive = true; if (b === 1) { hush({ f: 900, to: 300, q: 1, dur: 0.12, vol: 0.12 }); ring(0.5, 0, 1240, 0.4) } } } else alive = true
    const w = windAt(1)
    if (gust) {
      alive = true
      const q = gust
      const was = q.t
      q.t += dt
      const far = clamp(q.t / q.lead)
      const now = q.t < q.lead * 0.5 ? 'far' : q.t < q.lead ? 'near' : w > 0.4 ? 'here' : 'lull'
      if (stage.dataset.wind !== now) stage.dataset.wind = now
      const loud = Math.max(w, windAt(0.2) * 0.12 * (0.4 + far))
      if (Math.random() < dt * (2.5 + 9 * w)) ring(loud * (0.55 + Math.random() * 0.6), (Math.random() - 0.5) * 1.6)
      wind?.set(0.015 + w * 0.2, 0.5)
      if (q.t < q.lead && b > 0.9) q.down = true
      if (!q.hit && q.t > q.lead + 0.35) {
        q.hit = true
        if (b < 0.9 && q.kind < 2) breakCord()
        else { cap(CAP.hits); sr.textContent = CAP.hits[L]; if (q.kind === 1 && q.down) aside('ear'); if (q.kind === 0) { q.told = true; tell('three', 'days') } }
        blindB()
      }
      // whoever lost the cord still hears why they have to wait
      if (q.kind === 0 && q.hit && !q.told && q.t > q.lead + 4.6) { q.told = true; tell('three', 'days') }
      const lull = q.lead + q.a + 1.6
      if (q.lull && !q.lullSaid && q.t > lull) { q.lullSaid = true; cap(CAP.lull); sr.textContent = CAP.lull[L]; if (q.kind === 0) tm.also(say('paper')) }
      if (q.hit && q.kind < 2 && hold?.what !== 'bar' && b < 0.8 && bTo === 0 && dart < 0 && q.t < q.end - 1) tooSoon()
      if (was < q.end && q.t >= q.end) {
        gust = null
        delete stage.dataset.wind
        wind?.set(0.012, 2)
        cap(CAP.quiet)
        sr.textContent = CAP.quiet[L]
        if (q.kind === 2) tm.also(finish())
        else if (S.seats.length >= NEED) toFire()
        else { blindB(); help2 = clock }
      }
      // leaves its trees, crosses the valley
      if (!reduced) {
        const cap2 = l.small ? 80 : 160
        for (let i = 0; i < 3; i++) {
          const z = rnd(clock * 97 + i)
          const v = windAt(z)
          if (air.length < cap2 && Math.random() < v * dt * (l.small ? 34 : 60)) air.push({ x: Math.random() * l.W * 1.25, y: Math.random() < 0.42 ? floor(z) - 4 : l.hor - l.oh * mix(0.27, 0.42, z) * Math.random(), z, a: Math.random() * 6, s: (Math.random() - 0.5) * 7, t: Math.random() * 6, q: Math.random() })
        }
      }
      if (w > 0.5 && b > 0.9 && Math.random() < dt * 6) {
        const k = Math.floor(Math.random() * l.slats), hx = mix(l.x0 + 20, l.x1 - 20, Math.random())
        const mine = k === l.gap
        hits.push({ x: hx, y: l.top + (k + 0.2 + Math.random() * 0.6) * (l.oh / l.slats), t: 0, k })
        if (S.st === 'last') { if (clock > glowAt && (!reduced || mine)) { slatGlow[k] = reduced ? 0.5 : 1; glowAt = clock + (reduced ? 2 : 0.6) } ring(mine ? 1.7 : 0.9, (hx / l.W) * 2 - 1, [1320, 1485, 1760, 1980, 2217, 2640, 2970, 3300, 3520][k] * (mine ? 0.75 : 1), mine ? 1.8 : 0.9) } else ring(0.8, (hx / l.W) * 2 - 1)
      }
      if (w > 0.6 && Math.random() < dt * 0.6) mow(Math.random() * l.W, 14, 0.4 + Math.random() * 0.3)
    }
    if (help2 && !gust && bTo === 1 && S.st === 'grove' && clock > help2 + 5) { help2 = 0; aside('still') }
    if (bTo === 1 && !gust && help2) alive = true
    for (let i = air.length; i--;) {
      const f = air[i], v = windAt(f.z)
      f.x -= (30 + v * mix(130, 620, f.z)) * dt
      f.y += mix(14, 62, f.z) * dt * (1.2 - v * 0.5) + Math.sin(clock * 3 + f.q * 9) * v * mix(6, 30, f.z) * dt
      f.a += f.s * dt * 0.5
      f.t += dt * (2 + v * 5)
      // on the ground they skip along for as long as the wind takes them
      if (f.y > floor(f.z)) { if (v > 0.25) f.y = floor(f.z) - Math.random() * 5; else { air.splice(i, 1); continue } }
      if (f.x < -30) air.splice(i, 1)
    }
    if (air.length) alive = true
    for (let i = hits.length; i--;) if ((hits[i].t += dt * 1.6) > 1) hits.splice(i, 1)
    for (let i = 0; i < 9; i++) if (slatGlow[i] > 0) { slatGlow[i] = Math.max(0, slatGlow[i] - dt * 0.9); alive = true }
    for (let i = bits.length; i--;) { const c = bits[i]; c.vy += 260 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 4; if (c.y > c.to) bits.splice(i, 1) }
    if (hits.length || bits.length) alive = true
    if (dart >= 0) {
      const was = dart
      dart += dt * (reduced ? 4 : 1.5)
      if (was < 0.5 && dart >= 0.5) { S.cuts++; snip(0.5); bits.push({ x: l.paper[0], y: paperEnd(), vx: -18, vy: 0, r: 0, l: 30, c: '#ffffff', to: l.sill + 12 }) }
      if (dart >= 1) { dart = -1; stuckIn.push({ x: 0.005 + S.cuts * 0.045 + rnd(S.cuts * 3) * 0.02, a: -1.25 - rnd(S.cuts) * 0.4 }); hush({ f: 420, to: 160, q: 2, dur: 0.1, vol: 0.16 }) }
      alive = true
    }
    for (const p of petals) {
      if (p.st === 'fall') {
        alive = true
        const h = home(p.i)
        p.t = Math.min(1, p.t + dt / (reduced ? 0.5 : 1.5))
        const k = p.t, sw = reduced ? 0 : Math.sin(k * 11) * (1 - k)
        p.x = mix(p.from[0], h[0], ease(k)) + sw * l.pl * 0.8
        p.y = mix(p.from[1], h[1], k * k) - Math.sin(k * Math.PI) * l.oh * 0.12
        p.r = mix(p.from[2], h[2], k) + sw
        p.edge = Math.abs(Math.cos(k * 9)) * (1 - k)
        if (k >= 1) { p.st = 'ground'; settle(p); mow(p.x, l.pl * 0.9) }
      } else if (p.st === 'carry') {
        alive = true
        const s = seatAt(p.seat)
        const auto = p.from[2] > 50
        p.t = Math.min(1, p.t + dt / (auto ? 1.9 : 0.34))
        const k = ease(p.t)
        p.x = mix(p.from[0], s[0], k)
        p.y = mix(p.from[1], s[1], k) - (auto ? Math.sin(k * Math.PI) * 20 : 0)
        p.r = mix(auto ? 0 : p.from[2], s[2], k)
        p.edge = 0
        if (p.t >= 1) seated(p)
      }
    }
    if (S.st === 'fire' || S.st === 'cool') {
      alive = true
      puff = Math.max(0, puff - dt * 1.2)
      heatN += (heatTo - heatN) * Math.min(1, dt * 1.5)
      if (S.st === 'fire') { heatTo = Math.max(0.14, heatTo - dt * 0.012); if (heatN > 0.86) join = Math.min(1, join + dt / 2.6); if (join >= 1) cool() }
      else { heatTo = 0; if (heatN < 0.05) alive = false }
    }
    if (S.st === 'end' && dusk < 1) { dusk = Math.min(1, dusk + dt / 4); alive = true }
    return alive
  }

  // ------------------------------------------------ drawing
  const paperEnd = () => l.paper[1] + l.paper[2] * Math.max(0.4, 1 - S.cuts * 0.17)
  const ribbon = (w: number) => {
    const [x, y] = l.paper
    const len = paperEnd() - y, n = 12, wd = l.small ? 13 : 19
    let px = x, py = y
    const pts: [number, number][] = [[x, y]]
    for (let i = 1; i <= n; i++) {
      const a = Math.PI / 2 + w * (0.5 + (i / n) * 0.62) + (reduced ? 0 : Math.sin(clock * 8 - i * 0.75) * w * 0.42 * (i / n))
      px += Math.cos(a) * (len / n); py += Math.sin(a) * (len / n)
      pts.push([px, py])
    }
    const band = (a: number, z: number, c: string) => { g.fillStyle = c; g.beginPath(); for (let i = a; i <= z; i++) g.lineTo(pts[i][0] - wd / 2, pts[i][1]); for (let i = z; i >= a; i--) g.lineTo(pts[i][0] + wd / 2, pts[i][1] + (i === n && S.cuts ? -9 : 0)); g.closePath(); g.fill() }
    g.fillStyle = 'rgb(43 32 54 / 0.16)'
    g.beginPath(); for (const p of pts) g.lineTo(p[0] - wd / 2 + 6, p[1] + 3); for (const p of [...pts].reverse()) g.lineTo(p[0] + wd / 2 + 6, p[1] + 3); g.fill()
    band(0, n, '#fffdf8')
    band(2, 3, '#34467f'); band(5, 6, '#34467f')
    g.strokeStyle = 'rgb(43 32 54 / 0.42)'; g.lineWidth = 1
    for (const s of [-1, 1]) { g.beginPath(); for (const p of pts) g.lineTo(p[0] + (s * wd) / 2, p[1]); g.stroke() }
  }
  const drawPetal = (p: Petal, l2: number, w2: number) => {
    const flat = p.st === 'ground' ? 0.62 : 1
    g.save()
    g.translate(p.x, p.y)
    if (p.st === 'ground') { g.fillStyle = 'rgb(48 58 76 / 0.42)'; g.beginPath(); g.ellipse(3, l2 * 0.1, l2 * 0.5, l2 * 0.25, 0, 0, 7); g.fill() }
    if (flat < 1) g.scale(1, flat)
    g.rotate(p.r)
    // on edge it is only a bright line
    g.scale(1, Math.max(0.06, 1 - p.edge * 0.94))
    glass(g, l2, w2)
    g.restore()
  }
  const trees = (a: number, z: number) => {
    for (let n = a; n < z; n++) {
      const r = pl!.rows[n], v = windAt(r.z)
      r.trees.forEach((t, i) => {
        const im = r.art[t.v], w = r.k * WIDE, h = (w * im.height) / im.width
        const lean = v * (mix(0.36, 0.15, r.z) + (reduced ? 0 : 0.045 * Math.sin(clock * 3.1 + i * 1.7 + n) + 0.018 * Math.sin(clock * 7.3 + i)))
        g.save()
        g.transform(t.f, 0, lean, 1, t.x, r.y)
        g.drawImage(im, -w / 2, -h * 0.985, w, h)
        g.restore()
      })
    }
  }
  const flecks = (a: number, z: number) => {
    if (reduced) {
      // held still in the air, coming and going with the wind
      for (let i = 0; i < 34; i++) { const d = rnd(i * 3); const v = windAt(d); if (d >= a && d < z && v > 0.05) fleck(g, rnd(i * 5 + 1) * l.W, l.hor + (rnd(i * 9) - 0.62) * l.oh * 0.6, mix(4, 20, d), rnd(i) * 6, mix(0.3, 1, rnd(i * 2)), v * 0.95) }
      return
    }
    for (const f of air) if (f.z >= a && f.z < z) fleck(g, f.x, f.y, mix(l.small ? 5 : 8, l.small ? 17 : 26, Math.pow(f.z, 1.3)), f.a, Math.cos(f.t), mix(0.7, 1, f.z))
  }
  const draw = () => {
    if (!pl || !front) return
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const { x0, x1, top, sill, oh } = l
    const fire = S.st === 'fire' || S.st === 'cool'
    if (fire) forge(g, l, heatN, join, puff, clock, reduced, slats[l.gap])
    else {
      g.save(); g.beginPath(); g.rect(x0, top, x1 - x0, oh); g.clip()
      g.drawImage(pl.back, 0, top, l.W, oh)
      trees(0, 2); flecks(0, 0.3); trees(2, 4); flecks(0.3, 0.72); trees(4, 5)
      for (const p of petals) if (p.st === 'ground') {
        if (p.i === pick) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(p.x, p.y, l.pl * 0.78, l.pl * 0.52, 0, 0, 7); g.stroke(); g.strokeStyle = '#fffaf0'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(p.x, p.y, l.pl * 0.78 + 3, l.pl * 0.52 + 3, 0, 0, 7); g.stroke() }
        drawPetal(p, l.pl, l.pl * 0.84)
      }
      const w = windAt(1), gh = grassH()
      g.lineCap = 'round'
      for (const [i, q] of blades.entries()) {
        if (l.small && i % 2) continue
        const x = q.x * l.W, h = q.h * gh * q.c, ln = (q.b * (1 - w) - w * (0.8 + (reduced ? 0 : 0.2 * Math.sin(clock * 9 + i)))) * h * 0.7
        g.strokeStyle = ['#3f6b52', '#5c8a5c', '#7fa869'][i % 3]
        g.lineWidth = q.c < 1 ? 3 : 2.6
        g.beginPath(); g.moveTo(x, sill + 2); g.quadraticCurveTo(x + ln * 0.2, sill - h * 0.6, x + ln, sill - h); g.stroke()
      }
      flecks(0.72, 2)
      if (dusk) { g.fillStyle = `rgb(255 150 120 / ${0.2 * dusk})`; g.fillRect(x0, top, x1 - x0, oh) }
      drawBlind()
      g.restore()
    }
    // only the parts of the shelter there are, not the hole in the middle
    for (const [x, y, w, h] of [[0, 0, l.W, top + 6], [0, top, x0, oh], [x1, top, l.W - x1, oh], [0, sill, l.W, l.H - sill], ...(l.small ? [] : [[l.W * 0.945 - 20, top + 6, 46, 178]])]) if (w > 0) g.drawImage(front, x * dpr, y * dpr, w * dpr, h * dpr, x, y, w, h)
    for (const c of bits) { g.save(); g.translate(c.x, c.y); g.rotate(c.r); g.strokeStyle = c.c; g.lineWidth = c.c === '#ffffff' ? 13 : 2.6; g.lineCap = 'butt'; g.beginPath(); g.moveTo(0, -c.l / 2); g.lineTo(0, c.l / 2); g.stroke(); g.restore() }
    for (const s of stuckIn) { g.save(); g.translate(l.W * s.x + (l.small ? 0 : 20), sill + 7); g.rotate(s.a); g.translate(l.pl * 0.3, 0); g.scale(1, 0.3); glass(g, l.pl * 1.05, l.pl * 0.9); g.restore() }
    if (!fire) {
      ribbon(inside())
      if (dart >= 0) {
        const k = dart, a: [number, number] = [x1, top + oh * 0.3], m: [number, number] = [l.paper[0], paperEnd()], e: [number, number] = [l.W * 0.07, sill]
        const [p, q, u] = k < 0.5 ? [a, m, k * 2] : [m, e, k * 2 - 1]
        fleck(g, mix(p[0], q[0], u), mix(p[1], q[1], u), l.pl * 0.8, -0.3, Math.cos(k * 15), 1)
      }
    }
    if (!fire && !fit) {
      g.save(); g.beginPath(); g.rect(l.frame.x, l.frame.y - 60, l.frame.w, l.frame.h + 60); g.clip()
      for (const p of petals) if (p.st === 'seat') { const s = seatAt(p.seat); drawPetal(p, s[3], s[4]) }
      g.restore()
    }
    for (const p of petals) if (p.st === 'held' || p.st === 'carry' || p.st === 'fall') {
      const s = seatAt(0)
      const k = p.st === 'carry' ? ease(p.t) : 0
      if (p.st !== 'fall') paddle(g, p.x, p.y + 5, l.pl * mix(1, 1.05, k), hold?.lean ?? 0)
      g.save()
      if (p.st === 'held') { g.translate(p.x, p.y); g.rotate((hold?.lean ?? 0) + (reduced ? 0 : Math.sin(clock * 26) * 0.07 * p.edge)); g.translate(-p.x, -p.y - p.edge * 9) }
      drawPetal(p, mix(l.pl, s[3], k), mix(l.pl * 0.84, s[4], k))
      g.restore()
    }
    if (fit && S.st === 'fit') {
      const sh = oh / l.slats
      g.save(); g.shadowColor = 'rgb(43 32 54 / 0.35)'; g.shadowBlur = 14; g.shadowOffsetY = 6
      const w = mix(l.frame.w, x1 - x0, fit.k), h = mix(l.frame.h * 0.94, sh, fit.k)
      g.drawImage(slats[l.gap], fit.x - w / 2, fit.y - h / 2, w, h)
      g.restore()
    }
  }
  const drawBlind = () => {
    const { x0, x1, top, oh, gap } = l
    const n = l.slats, sh = oh / n, w = x1 - x0
    const at = (k: number) => top + k * 5 + k * (sh - 5) * b
    const see = 5 + (sh - 5) * b
    const fitted = S.st === 'last' || S.st === 'end'
    for (let k = 0; k < n; k++) {
      const y = at(k)
      if (k === gap && !fitted) {
        // the gap, patched with paper that has been cut before
        if (b < 0.06) { g.fillStyle = '#efe3cf'; g.fillRect(x0, y, w, see); continue }
        g.fillStyle = 'rgb(255 250 240 / 0.95)'; g.fillRect(x0, y, w, see)
        g.fillStyle = '#c2453d'
        for (const q of [0.012, 0.988]) { g.beginPath(); g.arc(x0 + w * q, y + see / 2, 3.4, 0, 7); g.fill() }
        g.strokeStyle = 'rgb(120 84 84 / 0.75)'; g.lineWidth = 1.6
        for (let i = 0; i < 6; i++) { const q = x0 + w * (0.09 + i * 0.16 + rnd(i) * 0.04); g.beginPath(); g.moveTo(q, y + see * 0.24); g.lineTo(q + 12 + rnd(i + 3) * 20, y + see * (0.5 + rnd(i) * 0.3)); g.stroke() }
      } else {
        const im = slats[k]
        const cut = im.height * (see / sh)
        g.drawImage(im, 0, im.height - cut, im.width, cut, x0, y, w, see)
        if (slatGlow[k] > 0) { g.fillStyle = `rgb(255 255 255 / ${0.42 * ease(slatGlow[k])})`; g.fillRect(x0, y, w, see) }
      }
    }
    // what goes by out there passes over the slats as shadow
    if (b > 0.5 && !reduced) for (const f of air) if (f.z > 0.3) fleck(g, f.x, f.y, mix(9, l.small ? 24 : 36, f.z), f.a, Math.cos(f.t), 1, `rgb(150 70 104 / ${0.24 * f.z})`)
    for (const h of hits) {
      const a = Math.sin(Math.min(1, h.t) * Math.PI) * 0.95, z = 5 + h.t * 13
      g.strokeStyle = `rgb(255 255 255 / ${a})`; g.lineWidth = 2
      g.beginPath(); g.moveTo(h.x - z, h.y - z * 0.4); g.lineTo(h.x + z, h.y + z * 0.4); g.moveTo(h.x + z * 0.35, h.y - z * 0.8); g.lineTo(h.x - z * 0.35, h.y + z * 0.8); g.stroke()
      if (!reduced) fleck(g, h.x - h.t * 26, h.y + h.t * h.t * 90, l.small ? 18 : 26, h.t * 5 + h.k, Math.cos(h.t * 9), 0.9 * (1 - h.t))
    }
    // the bar a hand takes hold of, and the cord
    const y = barY()
    g.fillStyle = 'rgb(43 32 54 / 0.2)'; g.fillRect(x0, y + 8, w, 5)
    g.fillStyle = '#8d6c55'; g.fillRect(x0, y - 2, w, 11)
    g.fillStyle = '#b89070'; g.fillRect(x0, y - 2, w, 4)
    const cx = l.W / 2, hw = l.small ? 46 : 58
    g.fillStyle = '#5d4038'; g.beginPath(); g.roundRect(cx - hw, y - 4, hw * 2, 18, 9); g.fill()
    g.fillStyle = '#d9b592'; g.beginPath(); g.roundRect(cx - hw + 3, y - 3, hw * 2 - 6, 11, 6); g.fill()
    const kx = x0 + w * (l.small ? 0.2 : 0.16)
    g.strokeStyle = '#34467f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(kx, top); g.lineTo(kx, y); g.stroke()
    if (knot && b < 0.98) { g.fillStyle = '#34467f'; g.beginPath(); g.ellipse(kx, top + (y - top) * 0.55, 6, 5, 0.4, 0, 7); g.fill() }
  }

  let wind: Layer | null = null
  let help2 = 0
  /** One slat lights up at a time, never three in a second. */
  let glowAt = 0
  let fire: Layer | null = null
  let leaving = false
  const frame = (now: number) => {
    raf = 0
    if (tm.dead || document.hidden || !seen) return
    const dt = Math.min(0.05, (now - then) / 1000)
    then = now
    const more = step(dt)
    draw()
    if (more && !tm.dead) raf = requestAnimationFrame(frame)
  }
  const wake = () => { if (!raf && !tm.dead) { then = performance.now(); raf = requestAnimationFrame(frame) } }

  // ------------------------------------------------ the hand
  let hold: { what: 'petal' | 'bar' | 'slat'; id: number; p?: Petal; dx: number; dy: number; x: number; y: number; far: number; lean: number; v: number; last: number; b0: number; up: number } | null = null
  const px = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const free = () => { for (let k = 0; k < NEED; k++) if (!petals.some((p) => p.seat === k)) return k; return -1 }
  const take = (p: Petal) => {
    const k = free()
    if (k < 0) return
    p.seat = k
    p.st = 'carry'
    p.t = 0
    wake()
  }
  const bring = (p: Petal) => { pick = -1; p.from = [p.x, p.y, 99]; take(p) }
  const seated = (p: Petal) => {
    p.st = 'seat'
    settle(p)
    reseat()
    help.ok()
    ring(0.9, (p.x / l.W) * 2 - 1, 1500 + p.seat * 190, 0.9)
    hush({ f: 700, to: 300, q: 1.4, dur: 0.06, vol: 0.1 })
    cap(CAP.seat)
    const n = S.seats.length
    sr.textContent = CAP.seat[L]
    if (n >= NEED) { if (!gust) toFire(); return }
    if (n === 1 && !S.gusts) aside('good')
    due()
  }
  /** Two petals in, and later five: the wind has its turn. */
  const due = () => {
    const n = S.seats.length
    if (!gust && ((n >= 2 && S.gusts === 0) || (n >= 5 && S.gusts === 1))) tm.also(tm.wait(700).then(() => { if (!gust && S.st === 'grove') start(S.gusts as 0 | 1) }))
  }
  const slip = () => {
    const p = hold!.p!
    hold = null
    fly(p)
    sr.textContent = CAP.slip[L]
    aside('slow', true)
  }
  const drop = () => {
    const h = hold
    hold = null
    if (!h?.p) return
    const p = h.p, f = l.frame
    if (p.x > f.x - 44 && p.x < f.x + f.w + 44 && p.y > f.y - 40 && p.y < f.y + f.h + 60) { p.from = [p.x, p.y, 0]; take(p) } else fly(p, true)
  }
  const near = (x: number, y: number) => {
    const r = Math.max(30, l.pl * 0.72)
    return b > 0.3 || leaving || free() < 0 ? undefined : petals.filter((p) => p.st === 'ground').map((p) => ({ p, d: Math.hypot(p.x - x, (p.y - y) * 1.15) })).filter((o) => o.d < r).sort((a, c) => a.d - c.d)[0]?.p
  }
  const onBar = (y: number) => S.st === 'grove' && Math.abs(y - barY() - 4) < 24
  const off: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(e: HTMLElement, k: K, f: (e: HTMLElementEventMap[K]) => void) => { e.addEventListener(k, f); off.push(() => e.removeEventListener(k, f)) }
  on(cv, 'pointerdown', (e) => {
    keyed = false
    pick = -1
    if (hold || e.button) return
    const [x, y] = px(e)
    const base = { id: e.pointerId, x, y, far: 0, lean: 0, v: 0, last: performance.now(), b0: b, up: e.pointerType === 'touch' ? 34 : 0 }
    if (S.st === 'fire') return blow()
    if (S.st === 'fit' && fit && Math.abs(y - fit.y) < l.frame.h && Math.abs(x - fit.x) < l.frame.w / 2 + 20) hold = { what: 'slat', dx: x - fit.x, dy: y - fit.y, ...base }
    else if (S.st === 'grove') {
      const p = near(x, y)
      if (onBar(y) && clock >= bLock) hold = { what: 'bar', dx: 0, dy: 0, ...base }
      else if (p) { hold = { what: 'petal', p, dx: x - p.x, dy: y - p.y, ...base }; p.st = 'held'; p.edge = 0; p.r = 0; help.ok(); title.classList.add('is-off'); hush({ f: 1900, to: 900, q: 1.2, dur: 0.12, vol: 0.05 }); ring(0.35, 0, 2100, 0.4) }
    }
    if (!hold) return
    cv.setPointerCapture(e.pointerId)
    e.preventDefault()
    wake()
  })
  on(cv, 'pointermove', (e) => {
    const [x, y] = px(e)
    if (!hold) {
      if (e.pointerType === 'mouse') cv.style.cursor = S.st === 'fire' ? 'pointer' : (S.st === 'grove' && (near(x, y) || onBar(y))) || (S.st === 'fit' && fit && Math.abs(y - fit.y) < l.frame.h) ? 'grab' : 'default'
      return
    }
    if (hold.id !== e.pointerId) return
    cv.style.cursor = 'grabbing'
    hold.far = Math.max(hold.far, Math.hypot(x - hold.x, y - hold.y))
    if (hold.what === 'bar') { b = clamp(hold.b0 + (y - hold.y) / (l.oh - stack() - 15)); return }
    if (hold.what === 'slat' && fit) { fit.x = x - hold.dx; fit.y = y - hold.dy; fit.k = clamp((l.frame.y - fit.y) / (l.frame.y - gapY())); return }
    const p = hold.p!
    const now = performance.now(), dt = Math.max(0.004, (now - hold.last) / 1000)
    const lift = hold.up * Math.min(1, hold.far / 40)
    const nx = x - hold.dx, ny = y - hold.dy - lift
    const v = Math.hypot(nx - p.x, ny - p.y) / dt
    hold.v = mix(hold.v, v, Math.min(1, dt * 30))
    hold.last = now
    // how much wind this hand makes: the petal rises first, and only then goes
    const limit = 520 + 0.3 * Math.min(l.W, 1200)
    const q = hold.v / limit
    p.edge = clamp(p.edge + (q > 0.8 ? (q - 0.8) * 7 + Math.max(0, q - 1.5) * 20 : -3) * Math.min(dt, 0.05), 0, 1)
    hold.lean = clamp((nx - p.x) * 0.012, -0.2, 0.2) * 0.4 + hold.lean * 0.6
    p.x = nx
    p.y = ny
    if (p.edge >= 1) { slip(); cv.style.cursor = 'default' }
  })
  const lift = (e: PointerEvent) => {
    if (!hold || hold.id !== e.pointerId) return
    const h = hold
    cv.style.cursor = 'default'
    if (h.what === 'bar') { hold = null; const to = h.far < 7 ? (bTo ? 0 : 1) : h.b0 < 0.5 ? (b > 0.28 ? 1 : 0) : b < 0.72 ? 0 : 1; blind(to as 0 | 1) }
    else if (h.what === 'slat') { hold = null; if (fit!.k > 0.55 || h.far < 7) place2(); else { fit!.x = l.W / 2; fit!.y = mid(); fit!.k = 0; help.miss() } }
    else { if (h.far < 7) { help.miss(); if (S.last !== 'slow' && !S.seats.length) aside('hello') } drop() }
    wake()
  }
  on(cv, 'pointerup', lift)
  on(cv, 'pointercancel', lift)
  // a drag that ends moving is a fling to the browser, and the next tap would be lost
  on(cv, 'touchmove', (e) => { if (e.cancelable) e.preventDefault() })
  on(cv, 'contextmenu', (e) => e.preventDefault())
  const busyElse = () => !!document.querySelector('dialog[open], .mn-p:not([hidden]), .gate:not([hidden])')
  const kd = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Enter', ' ', 'ArrowUp', 'ArrowDown'].includes(e.key) || e.ctrlKey || e.metaKey || e.altKey || busyElse() || scrollY > innerHeight * 0.5) return
    const el = e.target as HTMLElement
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return
    const own = el === cv || el === document.body || el.id === 'main'
    if ((e.key === 'Enter' || e.key === ' ' || e.key.startsWith('Arrow')) && !own && !(el === doB && e.key.startsWith('Arrow'))) return
    keyed = true
    if (S.st === 'fire' && (e.key === ' ' || e.key === 'Enter')) return e.preventDefault(), e.repeat ? undefined : blow()
    if (S.st === 'fit' && (e.key === ' ' || e.key === 'Enter')) return e.preventDefault(), place2()
    if (S.st !== 'grove' || leaving) return
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat && (S.gusts || bTo)) blind(bTo ? 0 : 1); return }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { if (!S.gusts && !bTo) return; e.preventDefault(); return void blind(e.key === 'ArrowDown' ? 1 : 0) }
    if (b > 0.3) return
    const row = petals.filter((p) => p.st === 'ground' && p.x > 0).sort((a, c) => a.x - c.x)
    if (e.key === 'Enter') { e.preventDefault(); const p = petals[pick]; if (p?.st === 'ground' && !petals.some((o) => o.st === 'carry')) { title.classList.add('is-off'); bring(p) } return }
    e.preventDefault()
    cv.focus({ preventScroll: true })
    const i = row.findIndex((p) => p.i === pick)
    const p = row[(i < 0 ? (e.key === 'ArrowRight' ? 0 : row.length - 1) : i + (e.key === 'ArrowRight' ? 1 : -1) + row.length) % row.length]
    if (!p) return
    pick = p.i
    sr.textContent = `${petalOf[L]} ${row.indexOf(p) + 1}`
    help.ok()
    wake()
  }
  addEventListener('keydown', kd)
  off.push(() => removeEventListener('keydown', kd))

  // ------------------------------------------------ the forge, and the slat
  const toFire = () => {
    act(null)
    leaving = true
    tm.also((async () => {
      await tm.wait(reduced ? 200 : 900)
      stage.classList.add('is-dim')
      await tm.wait(reduced ? 60 : 480)
      if (hold?.p) { hold.p.st = 'ground'; settle(hold.p) }
      hold = null
      go('fire')
      leaving = false
      b = bTo = 0
      heatN = 0; heatTo = 0.14; join = 0
      fire?.stop()
      fire = loop('fogo', 0.16)
      wake()
      stage.classList.remove('is-dim')
      act(T.blow, blow)
      if (keyed) doB.focus({ preventScroll: true })
      aside('fire')
    })())
  }
  const blow = () => {
    if (S.st !== 'fire') return
    help.ok()
    heatTo = Math.min(1, heatTo + 0.19)
    puff = 1
    hush({ f: 240, to: 620, q: 0.7, dur: 0.75, vol: 0.2, attack: 0.25 })
    hush({ f: 900, to: 380, q: 0.6, dur: 0.6, vol: 0.09, at: 0.5, attack: 0.1 })
    if (heatTo > 0.9 && S.last !== 'white') aside('white')
    wake()
  }
  const cool = () => {
    go('cool')
    ring(1.4, 0, 1760, 2.2); ring(1, 0, 2640, 1.8)
    act(null)
    tm.also((async () => {
      await say('nara')
      act(T.back, toFit)
      if (keyed) doB.focus({ preventScroll: true })
    })())
  }
  const gapY = () => l.top + (l.gap + 0.5) * (l.oh / l.slats)
  const toFit = () => {
    act(null)
    tm.also((async () => {
      stage.classList.add('is-dim')
      await tm.wait(reduced ? 40 : 420)
      fire?.stop(); fire = null
      go('fit')
      petals.forEach((p) => { p.st = 'ground'; p.seat = -1; settle(p) })
      S.seats = []
      b = bTo = 1
      fit = { x: l.W / 2, y: mid(), k: 0 }
      wake()
      stage.classList.remove('is-dim')
      act(T.fit, place2)
      if (keyed) doB.focus({ preventScroll: true })
      aside('fit')
    })())
  }
  const place2 = () => {
    if (S.st !== 'fit' || !fit) return
    act(null)
    const a = { ...fit }
    let k = 0
    tm.also(tm.frames((dt) => {
      k = Math.min(1, k + dt / (reduced ? 0.1 : 0.5))
      fit!.x = mix(a.x, l.W / 2, ease(k)); fit!.y = mix(a.y, gapY(), ease(k)); fit!.k = mix(a.k, 1, ease(k))
      wake()
      return k >= 1
    }).then(async () => {
      if (S.st !== 'fit') return
      go('last')
      fit = null
      slatGlow[l.gap] = 1
      sfx('trinco', { vol: 0.3 })
      ring(1.5, 0, 990, 1.8)
      wake()
      aside('last')
      await tm.wait(1500)
      start(2)
    }))
  }
  const finish = async () => {
    S.n += 1
    setNote('143', { n: S.n })
    record('scp-143', S.n)
    showEnd()
  }
  const showEnd = () => {
    go('end')
    turn++
    put(T.end, true)
    bFast = 0.6
    bTo = 0
    wake()
    act(T.again, () => {
      Object.assign(S, { st: 'grove', seats: [], gusts: 0, cuts: 0, last: '', lost: 0 } satisfies Partial<State>)
      dusk = 0; b = bTo = 0; knot = false; stuckIn.length = 0
      blades.forEach((q) => (q.c = 1))
      petals.forEach((p) => { p.st = 'ground'; p.seat = -1 })
      go('grove')
      sfx('tecido', { vol: 0.2 })
      build()
      begin()
      if (keyed) cv.focus({ preventScroll: true })
    })
    if (keyed) doB.focus({ preventScroll: true })
  }

  const help = stuck(() => { if (S.st === 'fire') aside('fire'); else if (S.st === 'fit') aside('fit'); else if (b > 0.5) aside(gust ? 'paper' : 'still'); else aside(S.n ? 'hello2' : 'hello') }, { after: 25, times: 4, when: () => S.st !== 'end' && S.st !== 'last' && !gust })
  const begin = () => {
    act(null)
    title.classList.remove('is-off')
    lock = 0
    aside(S.n ? 'hello2' : 'hello')
    blindB()
  }
  root.dataset.st = S.st
  const ro = new ResizeObserver(build)
  ro.observe(stage)
  const io = new IntersectionObserver((en) => { seen = en[0].isIntersecting; if (seen) wake() })
  io.observe(stage)
  const vis = () => !document.hidden && wake()
  document.addEventListener('visibilitychange', vis)
  build()
  wind = loop('vento', 0.012)
  if (!resumed) begin()
  else {
    title.classList.toggle('is-off', S.seats.length > 0 || S.st !== 'grove')
    if (S.st === 'end') { put(T.end, true); showEnd() } else if (S.st === 'fit' || S.st === 'cool') toFit()
    else if (S.st === 'last') { go('last'); b = bTo = 1; start(2) } else if (S.st === 'fire' || S.seats.length >= NEED) toFire()
    else { aside(S.last || 'hello'); blindB(); due() }
  }
  ctx.onEnd(() => {
    // a wind cut short by a change of language blows again from its beginning
    if (gust && gust.kind < 2) S.gusts--
    left = { at: performance.now(), s: { ...S, last: S.last || 'hello' } }
    cancelAnimationFrame(raf)
    tm.stop()
    help.stop()
    ro.disconnect()
    io.disconnect()
    document.removeEventListener('visibilitychange', vis)
    wind?.stop()
    fire?.stop()
    off.forEach((f) => f())
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
  id: '143',
  body: (L) => `<section class="bw" aria-label="SCP-143">
    <canvas class="bw-cv" tabindex="0" role="application" aria-label="${esc(T.scene[L])}"></canvas>
    <div class="bw-t"><p class="bw-n">SCP-143</p><h1>${T.title[L]}</h1><p>${T.sub[L]}</p></div>
    <div class="bw-low"><p class="bw-say" aria-live="polite"></p><button type="button" class="bw-do" hidden></button></div>
    <p class="sr-only bw-sr" role="status"></p>
  </section>`,
  file: { about: ABOUT, contain: CONTAIN },
  ours: OURS,
  mount,
  })
}
