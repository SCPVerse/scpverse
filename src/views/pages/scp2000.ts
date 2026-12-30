// SCP-2000: the place that puts mankind back. History is made to carry on from the year you choose, and then the wood
// has to be made to agree. Under the historian's note there are tags from other years, and each of them says "first time".
// Whoever comes back is told nothing: the end is in another year, and their own tag is inside the pine.
import './scp2000.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { Time } from '../scene-time'
import { BARK, bend, knife, locate, point, ring, room, span, trunk, wood, type Cam, type Trunk } from './scp2000-wood'
import { plan, yard } from './scp2000-yard'
import { ABOUT, CONTAIN, HERE, HOW, OURS, SAY, T, WARN, x, type Say } from './scp2000-lines'

type Step = 'door' | 'date' | 'hall' | 'later' | 'peel' | 'paper' | 'nails' | 'tag' | 'gas' | 'end'
/** `d`: what was drawn on it. None means that "first time" was written. */
interface Tag { y: number; d?: string }
interface State { st: Step; end: number; year: number; d: string }
let left: { at: number; s: State } | null = null

const START = 2031
const okPath = (d: unknown): d is string => typeof d === 'string' && d.length > 8 && d.length < 4000 && /^[ML\d .-]+$/.test(d)
const tagsKept = (): Tag[] => {
  const a = getNote<unknown>('2000.tags', [])
  return Array.isArray(a) ? a.filter((t): t is Tag => !!t && Number.isInteger(t.y) && t.y > 2000 && t.y < 9000).map((t) => (okPath(t.d) ? { y: t.y, d: t.d } : { y: t.y })).slice(-2) : []
}
/** The world ends again some time after the last resume. */
const nextEnd = () => { const l = tagsKept().at(-1); return l ? l.y + 24 + ((l.y * 7) % 9) : START }
const LID = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle class="r" cx="40" cy="40" r="37"/><circle class="b" cx="40" cy="40" r="30"/><circle class="g" cx="40" cy="40" r="19"/><path class="f" d="M27 48Q31 27 49 26"/><g class="k"><circle cx="40" cy="6.500" r="2.200"/><circle cx="69" cy="23" r="2.200"/><circle cx="69" cy="57" r="2.200"/><circle cx="40" cy="73.500" r="2.200"/><circle cx="11" cy="57" r="2.200"/><circle cx="11" cy="23" r="2.200"/></g></svg>'

export function view() {
  setHere(HERE, HOW)
  return scpPage({
    id: '2000', file: { about: ABOUT, contain: CONTAIN }, ours: OURS, warn: WARN,
    body: (L) => `<div class="dx" data-st="door">
      <canvas class="dx-cv" aria-hidden="true"></canvas>
      <div class="dx-steam" aria-hidden="true">${'<i></i>'.repeat(3)}</div>
      <button type="button" class="dx-door" tabindex="-1" aria-hidden="true"></button>
      <div class="dx-wood"></div>
      <input type="range" class="dx-range" aria-label="${T.range[L]}">
      <output class="dx-year" aria-hidden="true"></output>
      <span class="dx-flag is-end"></span><span class="dx-flag is-now"></span>
      <button type="button" class="dx-blade" aria-label="${T.blade[L]}"></button>
      <div class="dx-tags" role="list"></div>
      <button type="button" class="dx-note"><span>${esc(T.noteT[L])}</span><b>${esc(T.noteBy[L])}</b><em class="sr-only">${T.lift[L]}</em></button>
      <div class="dx-hall"><div class="dx-lids"></div><p class="dx-repair"><b>${T.repair[L]}</b><s>2008</s> <s>2013</s> <span>2020</span></p></div>
      <div class="dx-plate"><b></b><svg class="dx-pad" viewBox="0 0 300 100" role="img" aria-label="${T.tag[L]}"><path d=""/></svg><i>${T.first[L]}</i></div>
      <div class="dx-fog" aria-hidden="true"></div>
      <div class="dx-say"><h1>SCP-2000</h1><p role="status"></p><div class="dx-go"></div></div>
      <section class="dx-sign" hidden></section>
    </div>`,
    mount,
  })
}

function mount({ main, L, reduced: calm, onEnd: end, entered }: PageCtx) {
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const root = $('.dx')
  const cv = $<HTMLCanvasElement>('.dx-cv')
  const g = cv.getContext('2d')!
  const area = $('.dx-wood')
  const range = $<HTMLInputElement>('.dx-range')
  const yearO = $('.dx-year')
  const [flagE, flagN] = main.querySelectorAll<HTMLElement>('.dx-flag')
  const bladeB = $<HTMLButtonElement>('.dx-blade')
  const noteB = $<HTMLButtonElement>('.dx-note')
  const tagsBox = $('.dx-tags')
  const lids = $('.dx-lids')
  const plate = $('.dx-plate')
  const pad = $<SVGSVGElement>('.dx-pad')
  const sayP = $('.dx-say p')
  const goBox = $('.dx-go')
  const sign = $('.dx-sign')
  const doorB = $<HTMLButtonElement>('.dx-door')
  const tm = new Time()
  const run = (f: () => Promise<unknown>) => tm.also(f())

  const S: State = left && performance.now() - left.at < 500 ? left.s : { st: 'door', end: nextEnd(), year: 0, d: '' }
  left = null
  end(() => { left = { at: performance.now(), s: S }; tm.stop(); air?.stop(1) })
  let tr: Trunk = trunk(S.end)
  const fmt = (t: Text) => t[L].replace('{y}', String(S.year)).replace('{n}', String(tr.now))

  // ------------------------------------------------ words, one place for all of them
  const put = (s: string, voiced = false) => { sayP.innerHTML = voiced ? `<span class="sr-only">${T.voice[L]}: </span><q>${esc(s)}</q>` : esc(s) }
  const speak = async (k: Say) => {
    put(SAY[k][L], true)
    const v = await voice(`2000.${k}`, { through: 'pa' })
    if (tm.dead) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 500 : 1300 + SAY[k][L].length * 48)
  }
  const go = (t: string, f: () => void, soft = false) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = t
    if (soft) b.className = 'is-soft'
    b.addEventListener('click', f)
    goBox.append(b)
    return b
  }

  // ------------------------------------------------ the picture
  let W = 1, H = 1, tall = false, dpr = 1
  let cam: Cam = { cx: 0, cy: 0, s: 1 }
  let zoom: Cam | null = null
  let back: HTMLCanvasElement | null = null
  let log: HTMLCanvasElement | null = null
  let edge = new Float32Array(0)
  let A = 1
  const N = 180
  let door = false
  const blade = { r: 0, a: 0 }
  let half = 50
  const chips: { x: number; y: number; vx: number; vy: number; q: number; w: number; k: number; t: number }[] = []
  const near = (): Cam => {
    const top = tall ? Math.min(268, H * 0.385) : Math.max(250, H * 0.33)
    const s = (H * (tall ? 0.73 : 0.72) - top) / (tr.full - tr.r(tr.end - 20))
    return { cx: W / 2, cy: top + (tr.full + BARK) * s, s }
  }
  const far = (): Cam => {
    const rad = tall ? Math.min(W * 0.44, (H - 262) / 2) : Math.min(H * 0.37, W * 0.27)
    return { cx: tall ? W / 2 : W * 0.55, cy: tall ? H - rad - 26 : H * 0.53, s: rad / tr.r(S.year) }
  }
  const layer = (f: (c: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas')
    c.width = cv.width
    c.height = cv.height
    const q = c.getContext('2d')!
    q.scale(dpr, dpr)
    f(q)
    return c
  }
  const outside = () => S.st === 'door' || S.st === 'gas' || S.st === 'end' || S.st === 'tag'
  const layers = () => {
    back = log = null
    if (outside() || S.st === 'hall') return
    cam = near()
    back = layer((q) => room(q, W, H, S.st !== 'date'))
    log = layer((q) => wood(q, cam, tr, W, H))
    A = span(cam, W, tr)
  }
  /** The outline of what is left of the trunk, as it stands under the blade. */
  const outline = () => {
    g.beginPath()
    for (let i = 0; i < N; i++) {
      const [px, py] = point(cam, edge[i], -A + (2 * A * i) / (N - 1))
      if (i) g.lineTo(px, py)
      else g.moveTo(px, py)
    }
  }
  const nails = () => [...tagsKept(), { y: 1994 }, { y: 1961 }].filter((t) => t.y < S.end - 20 && t.y > tr.heart + 14).sort((a, b) => b.y - a.y) as Tag[]
  const nailAt = (c: Cam, y: number, i: number) => point(c, tr.r(y), i % 2 ? 0.045 : -0.05)
  const drawNails = (c: Cam) => {
    const k = Math.max(0.55, Math.min(1.5, c.s / 5))
    const pin = (px: number, py: number, brass: boolean) => {
      g.save()
      g.translate(px, py)
      // the grain bends round what it swallowed
      g.strokeStyle = 'rgb(110 58 28 / 0.6)'
      g.lineWidth = 2 * k
      g.beginPath()
      g.ellipse(0, 0, 24 * k, 11 * k, 0, 0, 7)
      g.stroke()
      if (brass) {
        g.fillStyle = '#8a5a1e'
        g.fillRect(-17 * k, -3 * k, 34 * k, 8 * k)
        g.fillStyle = '#e8bd58'
        g.fillRect(-17 * k, -4.5 * k, 34 * k, 7 * k)
      }
      g.fillStyle = '#2c1a13'
      g.beginPath()
      g.arc(0, 0, 3.6 * k, 0, 7)
      g.fill()
      g.restore()
    }
    nails().forEach((t, i) => pin(...nailAt(c, t.y, i), true))
    // deeper still, only the holes
    for (const [q, a] of [[34, 2.2], [21, -1.4], [27, 0.9]]) pin(...point(c, tr.r(tr.heart + q), a), false)
  }
  let raf = 0
  let then = 0
  const dirty = () => { if (!raf && !tm.dead) raf = requestAnimationFrame(frame) }
  end(() => cancelAnimationFrame(raf))
  const frame = (now: number) => {
    raf = 0
    const dt = Math.min(0.04, (now - then) / 1000)
    then = now
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (S.st === 'hall') return
    if (outside()) return yard(g, W, H, { morning: S.st !== 'door', open: door || S.st !== 'door', tag: S.st === 'gas' || S.st === 'end', fallen: S.st === 'door' })
    if (!back || !log) layers()
    g.drawImage(back!, 0, 0, W, H)
    if (zoom) {
      // from close by to the whole of it
      const target = tr.r(S.year)
      g.save()
      ring(g, zoom, target, span(zoom, W, tr), 130)
      if (span(zoom, W, tr) < Math.PI) { g.lineTo(W + 200, H + 400); g.lineTo(-200, H + 400) }
      g.closePath()
      g.shadowColor = 'rgb(40 32 22 / 0.4)'
      g.shadowBlur = 18 * dpr
      g.shadowOffsetY = 6 * dpr
      g.fillStyle = '#f7deb0'
      g.fill()
      g.shadowColor = 'transparent'
      g.clip()
      wood(g, zoom, tr, W, H, false)
      g.restore()
      drawNails(zoom)
      return
    }
    g.save()
    outline()
    g.lineTo(W + 300, H + 300)
    g.lineTo(-300, H + 300)
    g.closePath()
    g.shadowColor = 'rgb(40 32 22 / 0.35)'
    g.shadowBlur = 14 * dpr
    g.fillStyle = '#f7deb0'
    g.fill()
    g.shadowColor = 'transparent'
    g.clip()
    g.drawImage(log!, 0, 0, W, H)
    if (S.st === 'date' && S.year) {
      // the years nobody is going to remember go pale
      g.beginPath()
      g.rect(-10, -10, W + 20, H + 20)
      const R = tr.r(S.year)
      for (let i = 0; i <= 90; i++) {
        const [px, py] = point(cam, R, A - (2 * A * i) / 90)
        if (i) g.lineTo(px, py)
        else g.moveTo(px, py)
      }
      g.lineTo(-300, H + 300)
      g.lineTo(W + 300, H + 300)
      g.closePath()
      g.fillStyle = 'rgb(222 231 219 / 0.66)'
      g.fill('evenodd')
    }
    if (S.st === 'nails' || S.st === 'paper') drawNails(cam)
    g.restore()
    if (S.st === 'peel' || S.st === 'paper') {
      // the fresh edge
      outline()
      g.strokeStyle = '#fff3d6'
      g.lineWidth = 3
      g.stroke()
    }
    if (S.st === 'date' || S.st === 'peel') brass()
    if (S.st === 'peel') knife(g, cam, blade.r, blade.a, half)
    for (const c of chips) {
      c.t += dt
      c.vy += 900 * dt
      c.x += c.vx * dt
      c.y += c.vy * dt
      c.q += c.w * dt
      g.strokeStyle = c.k > 0.8 ? '#6d4230' : c.k > 0.4 ? '#f2d29a' : '#dba765'
      g.lineWidth = 3.4
      g.beginPath()
      g.arc(c.x, c.y, 5 + c.k * 5, c.q, c.q + 4.2)
      g.stroke()
    }
    for (let i = chips.length; i--;) if (chips[i].y > H + 20 || chips[i].t > 1.6) chips.splice(i, 1)
    if (chips.length) dirty()
  }
  const brass = () => {
    const R = tr.r(S.year || S.end)
    ring(g, cam, R, A, 90)
    g.strokeStyle = 'rgb(58 32 16 / 0.35)'
    g.lineWidth = 7
    g.stroke()
    ring(g, cam, R, A, 90)
    g.strokeStyle = '#c4851a'
    g.lineWidth = 4
    g.stroke()
    g.strokeStyle = '#ffe19a'
    g.lineWidth = 1.2
    g.stroke()
  }
  /** Height of a ring at a given x of the screen. */
  const heightAt = (r: number, px: number) => {
    let a = 0
    for (let i = 0; i < 4; i++) a = Math.asin(Math.max(-1, Math.min(1, (px - cam.cx) / (r * cam.s * bend(a)))))
    return point(cam, r, a)[1]
  }
  const place = (el: HTMLElement, px: number, py: number) => { el.style.left = `${px}px`; el.style.top = `${py}px` }
  const labels = () => {
    const side = tall ? 12 : W * 0.24
    place(flagE, side, heightAt(tr.r(S.end), side + 40))
    place(flagN, side, heightAt(tr.full, side + 40))
    flagE.textContent = T.end[L].replace('{y}', String(S.end))
    flagN.textContent = T.now[L].replace('{y}', String(tr.now))
    const yx = tall ? W - 74 : W * 0.7
    yearO.textContent = String(S.year || S.end)
    place(yearO, yx, heightAt(tr.r(S.year || S.end), yx))
    const [bx, by] = point(cam, blade.r, blade.a)
    place(bladeB, bx, by)
  }
  const size = () => {
    const b = root.getBoundingClientRect()
    W = Math.round(b.width)
    H = Math.round(b.height)
    tall = W < 700
    half = tall ? 40 : 62
    dpr = Math.min(2, window.devicePixelRatio || 1)
    cv.width = W * dpr
    cv.height = H * dpr
    root.classList.toggle('is-tall', tall)
    const p = plan(W, H)
    for (const k of ['x', 'y', 'w', 'h'] as const) root.style.setProperty(`--d${k}`, `${p.door[k]}px`)
    root.querySelectorAll<HTMLElement>('.dx-steam i').forEach((e, i) => { e.hidden = p.vents[i] === undefined; e.style.left = `${(p.vents[i] ?? 0) * W}px`; e.style.top = `${p.base - 12 * p.k}px` })
    layers()
    if (!outside() && S.st !== 'hall') {
      if (zoom) zoom = far()
      // the wall above still scrolls the page under a finger
      area.style.top = `${Math.max(0, cam.cy - (tr.full + BARK) * cam.s - 84)}px`
      noteB.style.top = `${heightAt(tr.r(S.end - 20), W / 2) + (tall ? 26 : 12)}px`
      // the paper has to cover the first tag, wherever it is
      const first = nails()[0]
      noteB.style.minHeight = first ? `${Math.min(H - 14, nailAt(cam, first.y, 0)[1] + (tall ? 22 : 34)) - parseFloat(noteB.style.top)}px` : ''
      labels()
      if (S.st === 'nails') cards()
    }
    dirty()
  }
  const ro = new ResizeObserver(() => { const b = root.getBoundingClientRect(); if (Math.round(b.width) !== W || Math.round(b.height) !== H) size() })
  end(() => ro.disconnect())

  // ------------------------------------------------ the line of the year
  let moved = false
  const setYear = (y: number, quiet = false) => {
    y = Math.max(S.end - 20, Math.min(S.end - 1, y))
    if (y === S.year) return
    S.year = y
    range.value = String(y)
    if (!quiet) note({ f: 300 + (y - S.end + 20) * 14, type: 'triangle', dur: 0.05, vol: 0.05 })
    const b = goBox.querySelector('button') ?? go('', () => run(() => to('hall')))
    b.textContent = fmt(T.resume)
    labels()
    dirty()
    if (!moved && !quiet) { moved = true; help.ok(); run(() => speak('year')) }
  }
  range.addEventListener('input', () => setYear(Number(range.value)))

  // ------------------------------------------------ the blade
  const fullEdge = () => { edge = new Float32Array(N).fill(tr.full + BARK) }
  const edgeAt = (a: number) => edge[Math.max(0, Math.min(N - 1, Math.round(((a + A) / (2 * A)) * (N - 1))))]
  let spoke = false
  let scr = 0
  const bite = (a: number, r: number) => {
    const w = half / (r * cam.s)
    let got = 0
    for (let i = 0; i < N; i++) {
      const q = -A + (2 * A * i) / (N - 1)
      if (Math.abs(q - a) > w || edge[i] <= r) continue
      got += edge[i] - r
      edge[i] = r
    }
    return got
  }
  /** Moves the blade to a point, cutting all the way there. */
  const cutTo = (a: number, r: number) => {
    const min = tr.r(S.year)
    r = Math.max(min, Math.min(tr.full + BARK + 30 / cam.s, r))
    a = Math.max(-A, Math.min(A, a))
    const n = Math.max(1, Math.ceil((Math.abs(a - blade.a) * r * cam.s) / (half * 0.16)))
    let got = 0
    for (let i = 1; i <= n; i++) got += bite(blade.a + ((a - blade.a) * i) / n, blade.r + ((r - blade.r) * i) / n)
    const dir = Math.sign(a - blade.a) || 1
    blade.a = a
    blade.r = r
    if (got > 0.4) {
      const t = performance.now()
      if (t - scr > 70) { scr = t; hush({ f: 1500 + Math.random() * 900, to: 700, q: 0.8, dur: 0.11, vol: 0.07, attack: 0.01 }) }
      const [px, py] = point(cam, r, a)
      if (!calm) for (let i = 0; i < Math.min(4, 1 + got / 12) && chips.length < 60; i++) chips.push({ x: px + (Math.random() - 0.5) * half, y: py - 8, vx: dir * (60 + Math.random() * 180), vy: -120 - Math.random() * 220, q: Math.random() * 6, w: dir * 9, k: Math.random(), t: 0 })
      if (!spoke) { spoke = true; help.ok(); run(() => speak('wood')) }
      check()
    }
    labels()
    dirty()
  }
  /** The parts of the edge that can be seen, and how much each still has to lose. */
  const rest = () => {
    const min = tr.r(S.year)
    return [...edge].map((e, i) => ({ a: -A + (2 * A * i) / (N - 1), e, over: e - min })).filter((q) => { const [px, py] = point(cam, min, q.a); return px > 4 && px < W - 4 && py < H - 14 })
  }
  const check = () => {
    const q = rest()
    if (closing || q.filter((v) => v.over < 2.6).length / q.length < 0.94) return
    closing = true
    run(finishCut)
  }
  let closing = false
  const finishCut = async () => {
    const min = tr.r(S.year)
    drag = null
    if (!calm) await tm.frames((dt) => { let more = false; for (let i = 0; i < N; i++) if (edge[i] > min + 0.02) { edge[i] = Math.max(min, edge[i] - 40 * dt); more = true } dirty(); return !more })
    edge.fill(min)
    dirty()
    await tm.wait(calm ? 300 : 900)
    await to('paper')
  }
  bladeB.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 0, ArrowDown: 0 }[e.key]
    if (d === undefined || S.st !== 'peel' || closing) return
    e.preventDefault()
    if (!d) return
    // by the arrows it stops with its end where the ring leaves the window: a mouse cannot carry it past that either
    const r = tr.r(S.year), px = d > 0 ? W : 0, end = locate(cam, px, heightAt(r, px)).a - (d * half) / (r * cam.s)
    const a = blade.a + (d * half * 0.9) / (blade.r * cam.s)
    cutTo(d > 0 ? Math.min(a, end) : Math.max(a, end), r)
  })
  // pressing it without arrows, as a screen reader does, goes a step along and turns back at the edge
  let way = 1
  bladeB.addEventListener('click', () => {
    if (S.st !== 'peel' || closing) return
    const seen = (W / 2) / (tr.r(S.year) * cam.s)
    if (blade.a * way > seen * 0.94) way = -way
    cutTo(blade.a + (way * half * 1.4) / (blade.r * cam.s), tr.r(S.year))
  })

  // ------------------------------------------------ one hand for both. It follows from where it was taken
  let drag: { id: number; x: number; y: number; r?: number; bx?: number; by?: number } | null = null
  const xy = (e: PointerEvent) => { const b = root.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const }
  area.addEventListener('pointerdown', (e) => {
    if (drag || closing || (e.pointerType === 'mouse' && e.button)) return
    const [px, py] = xy(e)
    const p = locate(cam, px, py)
    if (S.st === 'date') {
      const line = tr.r(S.year || S.end)
      if (py < heightAt(tr.full + BARK, px) - 14) return
      drag = { id: e.pointerId, x: px, y: py, r: line - p.r }
    } else if (S.st === 'peel') {
      const [bx, by] = point(cam, blade.r, blade.a)
      if (Math.hypot(bx - px, by - py) > half + 50) { blade.a = p.a; blade.r = Math.max(tr.r(S.year), edgeAt(p.a)); labels(); dirty() }
      const [qx, qy] = point(cam, blade.r, blade.a)
      drag = { id: e.pointerId, x: px, y: py, bx: qx - px, by: qy - py }
    } else return
    area.setPointerCapture(e.pointerId)
    root.classList.add('is-held')
  })
  area.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const [px, py] = xy(e)
    if (S.st === 'date') {
      if (Math.abs(py - drag.y) + Math.abs(px - drag.x) < 3 && !S.year) return
      setYear(tr.year(locate(cam, px, py).r + drag.r!))
    } else if (S.st === 'peel' && !closing) {
      const q = locate(cam, px + drag.bx!, py + drag.by!)
      cutTo(q.a, q.r)
    }
  })
  const drop = (e: PointerEvent) => { if (drag?.id === e.pointerId) drag = null; root.classList.remove('is-held') }
  area.addEventListener('pointerup', drop)
  area.addEventListener('pointercancel', drop)

  // ------------------------------------------------ the note
  let paper: { id: number; x: number; y: number; far: number } | null = null
  const lift = (dx = 60, dy = 260) => {
    if (S.st !== 'paper' || noteB.classList.contains('is-off')) return
    sfx('papel-grande', { vol: 0.5 })
    noteB.classList.add('is-off')
    noteB.style.setProperty('--nx', `${dx * 4}px`)
    noteB.style.setProperty('--ny', `${Math.abs(dy) * 1.5 + H * 0.7}px`)
    run(async () => { await tm.wait(calm ? 700 : 1300); await to('nails') })
  }
  noteB.addEventListener('pointerdown', (e) => {
    if (S.st !== 'paper') return
    paper = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }
    noteB.setPointerCapture(e.pointerId)
    noteB.classList.add('is-held')
  })
  noteB.addEventListener('pointermove', (e) => {
    if (paper?.id !== e.pointerId) return
    const dx = e.clientX - paper.x, dy = e.clientY - paper.y
    paper.far = Math.max(paper.far, Math.hypot(dx, dy))
    noteB.style.setProperty('--nx', `${dx}px`)
    noteB.style.setProperty('--ny', `${dy}px`)
  })
  const letGo = (e: PointerEvent) => {
    if (paper?.id !== e.pointerId) return
    const dx = e.clientX - paper.x, dy = e.clientY - paper.y
    paper = null
    noteB.classList.remove('is-held')
    if (Math.hypot(dx, dy) > 60) return lift(dx, dy)
    noteB.style.setProperty('--nx', '0px')
    noteB.style.setProperty('--ny', '0px')
  }
  noteB.addEventListener('pointerup', letGo)
  noteB.addEventListener('pointercancel', letGo)
  noteB.addEventListener('click', () => lift())

  // ------------------------------------------------ the tags in the wood
  const cards = () => {
    const c = zoom ?? cam
    tagsBox.innerHTML = nails().map((t, i) => {
      const [px, py] = nailAt(c, t.y, i)
      return `<div role="listitem" class="dx-card ${i % 2 ? 'is-r' : 'is-l'}" style="left:${px}px;top:${py}px;--i:${i}"><b>${t.y}</b>${t.d ? `<svg viewBox="0 0 300 100" role="img" aria-label="${T.yours[L]}"><path d="${t.d}"/></svg>` : `<i>${T.first[L]}</i>`}</div>`
    }).join('')
  }

  // ------------------------------------------------ the replicators, seen from the outside
  type Lamp = { b: HTMLButtonElement; on: boolean; dud: boolean; busy: boolean }
  let lamps: Lamp[] = []
  let cols = 5
  const name = (l: Lamp, i: number) => l.b.setAttribute('aria-label', (l.on ? T.lit : T.dark)[L].replace('{n}', String(i + 1)))
  const hum = (i: number, ok: boolean) => ok ? note({ f: 196 * 2 ** ((i * 5) % 12 / 12), type: 'sine', dur: 0.5, vol: 0.03, attack: 0.08 }) : note({ f: 120, to: 58, type: 'triangle', dur: 0.45, vol: 0.06 })
  const wake = async (l: Lamp, i: number, ok: boolean) => {
    if (l.on || l.busy) return
    l.busy = true
    l.b.classList.add('is-try')
    await tm.wait(620)
    l.b.classList.remove('is-try')
    l.on = ok
    l.b.classList.toggle('is-on', ok)
    hum(i, ok)
    name(l, i)
    l.busy = false
  }
  let told = false
  const buildHall = () => {
    cols = tall ? 5 : 10
    const rows = tall ? Math.max(4, Math.min(6, Math.floor((H - 250) / ((W - 24) / 5 + 8)))) : Math.max(3, Math.min(4, Math.floor((H - 300) / 128)))
    lids.style.setProperty('--c', String(cols))
    lids.innerHTML = `<button type="button" class="dx-lid" tabindex="-1">${LID}</button>`.repeat(cols * rows)
    lamps = [...lids.children].map((b, i) => ({ b: b as HTMLButtonElement, on: false, dud: (i * 7 + 3) % 11 === 0, busy: false }))
    lamps.forEach(name)
    lamps[0].b.tabIndex = 0
  }
  lids.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    const i = lamps.findIndex((l) => l.b === b)
    if (i < 0 || lamps[i].on || !goBox.childElementCount) return
    sfx('botao', { vol: 0.4 })
    help.ok()
    tm.also(wake(lamps[i], i, !lamps[i].dud && Math.random() < 0.68))
    if (!told) { told = true; run(() => speak('lamps')) }
  })
  lids.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]
    const i = lamps.findIndex((l) => l.b === document.activeElement)
    if (!d || i < 0 || !lamps[i + d]) return
    e.preventDefault()
    lamps[i].b.tabIndex = -1
    lamps[i + d].b.tabIndex = 0
    lamps[i + d].b.focus()
  })

  // ------------------------------------------------ the tag for this year
  const path = pad.querySelector('path')!
  let pen: { id: number; x: number; y: number } | null = null
  let ink = 0
  const padAt = (e: PointerEvent) => { const b = pad.getBoundingClientRect(); return [Math.round(Math.max(4, Math.min(296, ((e.clientX - b.left) / b.width) * 300))), Math.round(Math.max(4, Math.min(96, ((e.clientY - b.top) / b.height) * 100)))] as const }
  const tagButtons = () => {
    const first = plate.classList.contains('is-first')
    goBox.replaceChildren()
    if (ink <= 24 && !first) {
      go(T.write[L], () => { S.d = ''; ink = 0; path.setAttribute('d', ''); plate.classList.add('is-first'); sfx('caneta', { vol: 0.5 }); tagButtons(); goBox.querySelector('button')!.focus({ preventScroll: true }) }, true)
      return
    }
    go(T.nail[L], () => run(() => to('gas')))
    go(T.wipe[L], () => { S.d = ''; ink = 0; path.setAttribute('d', ''); plate.classList.remove('is-first'); tagButtons(); goBox.querySelector('button')!.focus({ preventScroll: true }) }, true)
  }
  pad.addEventListener('pointerdown', (e) => {
    if (pen || S.st !== 'tag' || S.d.length > 3300) return
    pad.setPointerCapture(e.pointerId)
    const [px, py] = padAt(e)
    pen = { id: e.pointerId, x: px, y: py }
    if (plate.classList.contains('is-first')) { plate.classList.remove('is-first'); tagButtons() }
    S.d += `M${px} ${py}L${px} ${py}`
    path.setAttribute('d', S.d)
  })
  pad.addEventListener('pointermove', (e) => {
    if (pen?.id !== e.pointerId || S.d.length > 3700) return
    const [px, py] = padAt(e)
    const d = Math.hypot(px - pen.x, py - pen.y)
    if (d < 2.5) return
    const was = ink
    ink += d
    S.d += `L${px} ${py}`
    pen = { id: pen.id, x: px, y: py }
    path.setAttribute('d', S.d)
    if (Math.random() < 0.1) sfx('caneta', { vol: 0.2, rate: 0.8 })
    if (was <= 24 && ink > 24) tagButtons()
  })
  const penUp = (e: PointerEvent) => { if (pen?.id === e.pointerId) pen = null }
  pad.addEventListener('pointerup', penUp)
  pad.addEventListener('pointercancel', penUp)

  // ------------------------------------------------ what happens, in order
  let air: Layer | null = null
  const sounds = (n: string, v: number) => { air?.stop(1.5); air = loop(n, v) }
  const help = stuck(() => {
    if (S.st === 'peel' && !closing) {
      // the blade goes by itself to where there is wood left to take
      const q = rest().filter((v) => v.over > 2.6)
      const m = q[Math.floor(q.length / 2)]
      if (m) { blade.a = m.a; blade.r = m.e; labels(); dirty(); if (spoke) put(T.left[L]) }
    }
    root.classList.add('is-hint')
    tm.also(tm.wait(4200).then(() => root.classList.remove('is-hint')))
  }, { after: 14, times: 6, when: () => S.st !== 'end' && !root.classList.contains('is-held') })
  end(() => help.stop())

  /** A soft change of place: the picture goes under for a moment. */
  const veil = async (f: () => void) => {
    if (calm) return f()
    root.classList.add('is-veil')
    await tm.wait(420)
    f()
    await tm.wait(60)
    root.classList.remove('is-veil')
  }
  let turn = 0
  const to = async (st: Step, first = false) => {
    const me = ++turn
    goBox.replaceChildren()
    const kind = (s: Step) => (s === 'door' || s === 'tag' || s === 'gas' || s === 'end' ? 0 : s === 'hall' ? 1 : 2)
    const change = kind(S.st) !== kind(st) || first
    const enter = () => {
      S.st = st
      noteB.tabIndex = st === 'paper' ? 0 : -1
      root.dataset.st = st
      zoom = null
      closing = false
      drag = null
      root.classList.remove('is-held')
      if (st === 'door') door = false
      if (st !== 'nails') { noteB.classList.remove('is-off'); noteB.style.removeProperty('--nx'); noteB.style.removeProperty('--ny') }
      if (st === 'date' || st === 'later' || st === 'peel') fullEdge()
      if (st === 'paper' || st === 'nails') edge = new Float32Array(N).fill(tr.r(S.year))
      size()
    }
    if (change && !first) await veil(enter)
    else enter()
    if (me !== turn) return
    if (st === 'door') {
      sounds('vento', 0.14)
      put(T.lead[L])
      sign.hidden = true
      go(T.enter[L], () => run(knock))
    } else if (st === 'date') {
      sounds('ventilacao', 0.1)
      moved = false
      put(T.date[L])
      range.min = String(S.end - 20)
      range.max = String(S.end - 1)
      if (S.year) { const y = S.year; S.year = 0; setYear(y, true) } else range.value = range.max
      range.focus({ preventScroll: true })
    } else if (st === 'hall') {
      sounds('maquina', 0.16)
      told = false
      put(T.hall[L])
      buildHall()
      cap(x('machines warming up', 'máquinas esquentando'))
      const bad = (i: number) => lamps[i].dud || (i * 13 + 5) % 17 < 5
      lamps.forEach((l, i) => tm.also(tm.wait(calm ? 0 : 300 + (i % cols) * 110 + Math.floor(i / cols) * 190).then(() => wake(l, i, !bad(i)))))
      await tm.wait(calm ? 800 : 2300)
      if (me !== turn) return
      go(T.anyway[L], () => run(() => to('later')))
    } else if (st === 'later') {
      sounds('vento', 0.08)
      put(T.later[L])
      await tm.wait(3600)
      if (me === turn) await to('peel')
    } else if (st === 'peel') {
      spoke = false
      put(fmt(T.peel))
      blade.r = tr.full + BARK
      blade.a = (tall ? -0.3 : -0.42) * ((W / 2) / (tr.full * cam.s))
      sfx('metal', { vol: 0.25, rate: 1.2 })
      labels()
      dirty()
      bladeB.focus({ preventScroll: true })
    } else if (st === 'paper') {
      put(T.paper[L])
      noteB.focus({ preventScroll: true })
    } else if (st === 'nails') {
      sayP.textContent = ''
      tagsBox.replaceChildren()
      const a = cam, b = far()
      if (!calm && !first) {
        await tm.wait(900)
        let k = 0
        await tm.frames((dt) => {
          k = Math.min(1, k + dt / 2.4)
          const q = k * k * (3 - 2 * k)
          const s = a.s * (b.s / a.s) ** q
          // it is the edge that stays in sight while the rest comes in
          const R = tr.r(S.year)
          const ta = a.cy - R * a.s, tb = b.cy - R * b.s
          zoom = { s, cx: a.cx + (b.cx - a.cx) * q, cy: ta + (tb - ta) * q + R * s }
          dirty()
          return k === 1
        })
      }
      zoom = b
      dirty()
      cards()
      nails().forEach((_, i) => sfx('metal', { vol: 0.2, rate: 0.9 - i * 0.12, at: calm ? 0 : i * 0.55 }))
      await tm.wait(calm ? 200 : 700)
      if (me !== turn) return
      put(T.nails[L])
      await tm.wait(1900)
      if (me === turn) go(T.make[L], () => run(() => to('tag'))).focus({ preventScroll: true })
    } else if (st === 'tag') {
      sounds('vento', 0.1)
      put(T.tag[L])
      plate.querySelector('b')!.textContent = String(S.year)
      plate.classList.remove('is-first')
      if (!okPath(S.d)) S.d = ''
      ink = S.d ? 99 : 0
      path.setAttribute('d', S.d)
      tagButtons()
    } else if (st === 'gas') {
      if (!first) {
        for (const q of [0, 0.42, 0.8]) sfx('impacto', { vol: 0.28, rate: 1.7, at: q })
        dirty()
      }
      put(T.gas[L])
      await tm.wait(first ? 0 : 900)
      if (me === turn) go(T.valve[L], () => run(forget)).focus({ preventScroll: true })
    } else if (st === 'end') {
      root.classList.remove('is-fog')
      sayP.textContent = ''
      sign.hidden = false
      sign.innerHTML = `<h2>${T.open[L]}</h2><p>${fmt(T.morning)}</p><p>${T.show[L]}</p><p class="dx-ask">${T.ask[L]}</p><button type="button">${T.yes[L]}</button>`
      sign.querySelector('button')!.addEventListener('click', () => {
        S.end = nextEnd()
        S.year = 0
        S.d = ''
        tr = trunk(S.end)
        run(async () => { await veil(() => { sign.hidden = true }); await to('door'); goBox.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }) })
      })
      if (!first) focusEnd(sign)
    }
  }
  let knocked = false
  const knock = async () => {
    if (S.st !== 'door' || knocked) return
    knocked = true
    goBox.replaceChildren()
    sfx('porta-madeira', { vol: 0.5 })
    door = true
    dirty()
    try {
      await tm.wait(500)
      await speak('any')
      await to('date')
    } finally { knocked = false }
  }
  doorB.addEventListener('click', () => run(knock))
  /** The gas. The words go one by one, and then the place. */
  const forget = async () => {
    if (S.st !== 'gas') return
    goBox.replaceChildren()
    sfx('alavanca', { vol: 0.5 })
    sfx('vapor', { vol: 0.5, at: 0.4 })
    cap(x('steam, for a long time', 'vapor, por muito tempo'))
    // kept only now: whoever leaves before the valve has not nailed anything
    setNote('2000.tags', [...tagsKept(), okPath(S.d) ? { y: S.year, d: S.d } : { y: S.year }].slice(-2))
    record('scp-2000', 1)
    root.classList.add('is-fog')
    await speak('gas')
    const q = sayP.querySelector('q')
    if (q && !calm) {
      q.innerHTML = q.textContent!.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')
      const ws = [...q.children] as HTMLElement[]
      for (const i of ws.map((_, i) => i).sort((a, b) => ((a * 7) % 11) - ((b * 7) % 11))) { ws[i].classList.add('is-gone'); await tm.wait(130) }
    }
    await tm.wait(calm ? 600 : 1500)
    await to('end')
  }
  size()
  ro.observe(root)
  run(() => to(S.st === 'later' ? 'peel' : S.st, true))
  void entered.then(() => dirty())
}
