// SCP-920 away from the page that never was. goAlong(): the visitor asked to come with him, and following him means
// getting lost too, so both end up in some room of the Site. His visits to other pages are in
// visitors.ts. A corner is used only while there is nothing in it to read, press or look at.
import { pageAt } from '../../address'
import { getLang } from '../../i18n'
import { voice, sfx } from '../../audio/samples'
import { getNote, setNote } from '../../store'
import { goingAlong } from '../../data/visits'
import { rooms } from '../../data/rooms'
import { reducedMotion } from '../../ui/calm'
import { channelTo } from '../../ui/channel'
import { LINES, type LineId } from './920-lines'
import { drawMan, STAND, STRIDE, type Item, type Pose } from './920-man'

/** Common rooms only: no SCP, nothing with an alert, a telephone or a clock running against the visitor. */
const NOT = ['/', '/dispatch', '/shift', '/cameras']
const common = () => rooms.map((r) => r.href).filter((h) => !h.startsWith('/scp/') && !NOT.includes(h))
const later = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))

export async function goAlong(item: Item | null): Promise<void> {
  const last = getNote('920.room', '')
  const list = common().filter((h) => h !== last && h !== pageAt())
  const to = list[Math.floor(Math.random() * list.length)]
  setNote('920.room', to)
  goingAlong(to)
  channelTo(to)
  // he gets there half a step later
  await later(2300)
  if (pageAt() !== to) return
  const n = getNote('920.with', 0)
  setNote('920.with', n + 1)
  await visit(item, (['there1', 'there2', 'there3'] as const)[n % 3])
}

const USED = 'a[href],button,input,select,textarea,summary,label,iframe,[role=button],[role=slider],[role=link],[role=tab],[tabindex]:not([tabindex="-1"]),[draggable=true],[contenteditable=true]'
/** Whether a box at the bottom of the window has nothing to read, press or drag, whatever the page is made of. Drawings
    count too, unless the visitor asked him to come: then he may stand in front of a wall. */
function looker(me: Element, asked: boolean): (q: DOMRect) => boolean {
  const shown = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  const low = innerHeight - 330
  const near = (r: DOMRect) => r.width > 1 && r.height > 1 && r.bottom > low && r.top < innerHeight
  const taken: DOMRect[] = []
  for (const e of document.body.querySelectorAll(USED)) { const r = e.getBoundingClientRect(); if (near(r) && !me.contains(e) && shown(e)) taken.push(r) }
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let n = words.nextNode(); n; n = words.nextNode()) {
    const e = n.parentElement
    if (!e || !n.nodeValue?.trim() || me.contains(e) || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue
    range.selectNodeContents(n)
    if (near(range.getBoundingClientRect()) && shown(e)) taken.push(...[...range.getClientRects()].filter(near))
  }
  return (q) => {
    if (q.left < 0 || q.top < 0) return false
    if (taken.some((r) => r.right > q.left - 2 && r.left < q.right + 2 && r.bottom > q.top - 3 && r.top < q.bottom + 1)) return false
    for (let i = 0; i <= 5; i++) for (let j = 0; j <= 7; j++) for (const e of document.elementsFromPoint(Math.min(q.right - 1, q.left + (q.width * i) / 5), Math.min(q.bottom - 1, q.top + (q.height * j) / 7))) {
      if (!me.contains(e) && (e.matches(asked ? 'img, video' : 'img, canvas, video, svg') || /(pointer|grab|grabbing|move|resize|crosshair|none)$/.test(getComputedStyle(e).cursor))) return false
    }
    return true
  }
}
/** On a phone the row of tabs is the ground. */
const ground = () => { const r = document.querySelector('.tabs')?.getBoundingClientRect(); return r && r.height && r.top > innerHeight / 2 ? Math.floor(r.top) : innerHeight }

let out: (() => void) | null = null
export async function visit(item: Item | null, line: LineId | null): Promise<void> {
  out?.()
  const page = pageAt()
  const L = getLang()
  const still = reducedMotion()
  const el = document.createElement('div')
  el.dataset.trace = '920'
  // the bottom corners first, big if there is room, small if not; then any gap where his head fits, from below
  const find = () => {
    const free = looker(el, !!line)
    const [W, H] = [document.documentElement.clientWidth, ground()]
    for (const [k, wide, high] of line ? [[0.82, 176, 66], [0.62, 176, 66], [0.62, 126, 106], [0.48, 176, 66], [0.46, 122, 106]] : [[0.82, 0, 0], [0.62, 0, 0], [0.48, 0, 0]]) for (const left of [false, true]) {
      const [w, h] = [Math.max(wide, 124 * k + 22), 206 * k + high]
      const r = new DOMRect(left ? 0 : W - w, H - h, w, h)
      if (free(r)) return { left, k, r, low: false }
    }
    for (const [w, high] of line ? [[230, 48], [176, 66], [128, 104]] : [[96, 0]]) for (let x = W - w - 8; x > 8; x -= 34) {
      const r = new DOMRect(x, H - 64 - high, w, 64 + high)
      if (free(r)) return { left: x < W / 2, k: 0.94, r, low: true }
    }
    return null
  }
  let spot = find()
  // asked to come and no gap (a phone, nearly always): the page moves down a little and he stands on a strip of his own
  let main: Element | null = null
  for (let i = 0; i < 14 && !spot; i++) {
    main = line && i > 1 && scrollY < 40 ? document.querySelector('#app main') : null
    if (main) spot = { left: false, k: 0.62, r: new DOMRect(0, 0, main.parentElement!.clientWidth, 150), low: false }
    else {
      await later(600)
      if (pageAt() !== page) return
      spot = find()
    }
  }
  if (!spot) return
  const { left, k, r, low } = spot
  el.dataset.how = main ? 'strip' : low ? 'low' : `${k}`
  Object.assign(el.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: '4', pointerEvents: 'none', overflow: 'hidden' })
  if (main) Object.assign(el.style, { position: 'relative', left: '', top: '', width: '100%', background: '#f1e6d0' })
  const dpr = Math.min(2, devicePixelRatio || 1)
  const cv = document.createElement('canvas')
  cv.width = r.width * dpr
  cv.height = r.height * dpr
  cv.setAttribute('aria-hidden', 'true')
  Object.assign(cv.style, { width: '100%', height: '100%', display: 'block' })
  const says = document.createElement('p')
  says.setAttribute('role', 'status')
  Object.assign(says.style, { position: 'absolute', left: '4px', right: '4px', top: '3px', margin: '0', padding: '6px 9px', background: '#fffaf0', color: '#1d1a16', boxShadow: 'inset 0 0 0 2px #1d1a16', font: '700 15px/1.25 Archivo, sans-serif', textAlign: 'center', visibility: 'hidden' })
  if (main) Object.assign(says.style, { left: 'auto', right: '104px', top: '30px', maxWidth: `${Math.min(300, r.width - 120)}px` })
  el.append(cv, says)
  if (main) main.before(el)
  else document.body.append(el)
  const g = cv.getContext('2d')!
  const P: Pose = { ...STAND }
  const side = left ? -1 : 1
  const inX = main ? r.width - 58 : r.width / 2
  const outX = left ? -50 * k : r.width + 50 * k
  // `x` is his place on the ground or, coming from below, how far he still has to rise
  let x = still ? (low ? 0 : inX) : low ? 74 : outX
  let ph = 0
  let raf = 0
  let before = 0
  let t = 0
  let gone = 0 // when he starts to leave
  let foot = 0
  let spoken = false
  // with him gone the strip closes; if it is already above the window, what is being read stays where it is
  const close = () => {
    if (!main || !el.isConnected) return stop()
    const y = main.getBoundingClientRect().top
    if (y > 0 && !still) {
      cancelAnimationFrame(raf)
      el.style.transition = 'height 420ms ease-in-out'
      el.style.height = '0'
      window.setTimeout(stop, 440)
      return
    }
    stop()
    if (y <= 0) scrollBy({ top: main.getBoundingClientRect().top - y, behavior: 'instant' })
  }
  // the address bar of a phone comes and goes while scrolling: only a new width moves the strip
  const wide = innerWidth
  const sized = () => { if (!main || innerWidth !== wide) stop() }
  const stop = () => {
    cancelAnimationFrame(raf)
    clearInterval(beat)
    el.remove()
    removeEventListener('scpverse:go', stop)
    removeEventListener('scroll', stop, true)
    removeEventListener('resize', sized)
    if (out === stop) out = null
  }
  // the page filled up, or moved: he gives the place back at once
  const beat = window.setInterval(() => (main ? el.isConnected : looker(el, !!line)(r)) || stop(), 900)
  out = stop
  addEventListener('scpverse:go', stop)
  // the strip is part of the page and scrolls with it
  if (!main) addEventListener('scroll', stop, { capture: true, passive: true })
  addEventListener('resize', sized)
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - (before || now)) / 1000)
    before = now
    t += dt
    raf = requestAnimationFrame(frame)
    const to = gone && t > gone ? (low ? 74 : outX) : low ? 0 : inX
    const go = !still && Math.abs(to - x) > 1
    if (gone && t > gone && !go) return close()
    const dir = Math.sign(to - x)
    const goal: Partial<Pose> = low
      ? { h: 0, paper: 0, brow: 1, turn: spoken ? 0 : t % 2.6 < 1.3 ? -40 : 40, la: -0.5, ra: 0.5 }
      : go
      ? { h: 62 * dir, go: 1, nod: 0, turn: 0, sl: 1, brow: 0 }
      : { h: -20 * side, go: 0, ...(spoken ? { nod: 0, turn: 0, sl: 1, brow: 1 } : t % 2.6 < 1.3 ? { nod: 0.8, sl: 0, la: 0.25, lb: 2.35, turn: 0 } : { nod: -0.2, sl: 1, turn: 44 * side, brow: 1 }) }
    for (const [a, v] of Object.entries(goal) as [keyof Pose, number][]) P[a] += (v - P[a]) * (still ? 1 : 1 - Math.exp(-9 * dt))
    if (go && low) x += dir * Math.min(Math.abs(to - x), 120 * dt)
    else if (go) {
      const d = Math.min(Math.abs(to - x), 112 * k * dt * Math.max(0, 1 - Math.abs(P.h - 62 * dir) / 60))
      x += dir * d
      ph += d / (STRIDE * k * 0.88)
      if (Math.floor(ph * 2) !== foot) { foot = Math.floor(ph * 2); sfx('passo-concreto', { vol: 0.07, pan: side * 0.7 }) }
    }
    P.lid = !still && t % 3.7 < 0.13 ? 1 : 0
    P.say = spoken && t < gone - 1.6 && !still ? Math.abs(Math.sin(t * 9)) * 0.8 : 0
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, r.width, r.height)
    if (low) g.translate(r.width / 2, r.height + 136 * k + x)
    else {
      g.beginPath()
      g.ellipse(x, r.height - 5, 27 * k, 4.5 * k, 0, 0, 7)
      g.fillStyle = 'rgba(0,0,0,.2)'
      g.fill()
      g.translate(x, r.height - 6)
    }
    g.scale(k, k)
    drawMan(g, P, ph, item)
    if (!gone && !go && t > (still ? 0.2 : 3.4)) {
      if (!line || spoken) gone = t + 1
      else {
        spoken = true
        says.textContent = LINES[line][L]
        says.style.visibility = ''
        gone = t + 4.6
        void voice(`920.${line}`, { pan: side * 0.4 })
      }
    }
    if (spoken && t > gone) says.style.visibility = 'hidden'
  }
  raf = requestAnimationFrame(frame)
}
