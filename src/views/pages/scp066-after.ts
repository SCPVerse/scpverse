// SCP-066, after 18 April 2008: the lid that wears out from the inside, and the monthly inspection. The arm is driven by
// hand and has three seconds, because at six it starts on its own. The three things the file lists stay behind the glass,
// and the symphony is only a needle.
import type { Lang } from '../../i18n'
import { getNote, setNote } from '../../store'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import * as A from './scp066-art'
import { ease, lim, mix, rnd, STRANDS, type G, type Pt } from './scp066-art'
import * as Q from './scp066-sound'
import { CAP, SAY, T } from './scp066-lines'

/** What happened here last. n: inspections done; m: the month of the last one. */
export interface After { how: 'keep' | 'yes' | 'no'; at: number; n?: number; m?: string }

const groove = (g: G, x: number, y: number, l: number, a: number, w: number) => {
  // a cut with a dark side and a bright side
  for (const [dx, c, k] of [[w * 0.4, 'rgb(214 226 234 / 0.75)', 0.7], [0, 'rgb(12 17 21 / 0.95)', 1]] as const) {
    g.strokeStyle = c
    g.lineWidth = w * k
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(x + dx, y + dx)
    g.quadraticCurveTo(x + Math.cos(a + 0.3) * l * 0.5 + dx, y + Math.sin(a + 0.3) * l * 0.5 + dx, x + Math.cos(a) * l + dx, y + Math.sin(a) * l + dx)
    g.stroke()
  }
}
const metal = (g: G, w: number, h: number) => {
  const q = g.createLinearGradient(0, 0, w, h)
  q.addColorStop(0, '#6d7b85')
  q.addColorStop(0.5, '#4f5b64')
  q.addColorStop(1, '#3a444c')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  g.lineWidth = 1
  for (let i = 0; i < h / 2.4; i++) {
    g.strokeStyle = `rgb(${i % 2 ? '255 255 255' : '10 14 18'} / ${0.02 + rnd(i) * 0.06})`
    g.beginPath()
    g.moveTo(0, i * 2.4)
    g.lineTo(w, i * 2.4 + 1)
    g.stroke()
  }
}

/** The shut lid, under a grey powder. Rubbing shows the grooves that already come through. */
export function lidOf(cv: HTMLCanvasElement, o: { reduced: boolean; label: string; done(): void; rub(d: number): void }) {
  const dpr = Math.min(2, devicePixelRatio || 1)
  const g = cv.getContext('2d')!
  let W = 1, H = 1
  let dust = A.sheet(1, 1), plate = A.sheet(1, 1)
  const cells = Array(60).fill(false) as boolean[]
  let over = false
  let hand: Pt | null = null
  /** Half the width of the cloth. */
  let half = 35
  const paint = () => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, cv.width, cv.height)
    g.drawImage(plate, 0, 0)
    g.drawImage(dust, 0, 0)
    if (hand) {
      // the cloth, folded in four
      g.setTransform(dpr, 0, 0, dpr, hand[0] * dpr, hand[1] * dpr)
      g.scale(half / 35, half / 35)
      g.rotate(-0.12)
      g.fillStyle = 'rgb(10 14 18 / 0.35)'
      g.fillRect(-30, -20, 70, 54)
      g.fillStyle = '#d9d2c2'
      g.beginPath()
      g.roundRect(-35, -27, 70, 54, 7)
      g.fill()
      A.path(g, 'M-34 -4Q0 -10 34 -3M-2 -26Q3 0 -3 26', null, '#b3aa95', 2)
      A.path(g, 'M-28 -21H28V21H-28z', null, '#b5473a', 2)
    }
  }
  const size = () => {
    const w = cv.clientWidth, h = cv.clientHeight
    if (!w || (w === W && h === H)) return
    ;[W, H] = [w, h]
    half = Math.max(34, W * 0.06)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    plate = A.sheet(cv.width, cv.height)
    dust = A.sheet(cv.width, cv.height)
    const p = plate.getContext('2d')!
    p.scale(dpr, dpr)
    metal(p, W, H)
    p.strokeStyle = 'rgb(12 17 21 / 0.7)'
    p.lineWidth = 3
    p.strokeRect(10, 10, W - 20, H - 20)
    for (const [a, b] of [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]]) A.oval(p, '#20282e', a, b, 6), A.oval(p, '#93a1ab', a - 1, b - 1, 4)
    // bundles of grooves, all where the strands rub
    const bundles = (p: G) => {
     for (let j = 0; j < 5; j++) {
      const [cx, cy] = [W * (0.2 + rnd(j + 2) * 0.55), H * (0.22 + rnd(j + 12) * 0.5)]
      const a = (rnd(j + 5) - 0.5) * 1.5
      for (let i = 0; i < 7; i++) groove(p, cx + (i - 3) * 9 * Math.sin(-a), cy + (i - 3) * 9 * Math.cos(a), W * (0.12 + rnd(i + j * 9) * 0.2), a + (rnd(i * 3 + j) - 0.5) * 0.16, 1.6 + (6 - i) * 0.5)
     }
    }
    bundles(p)
    const d = dust.getContext('2d')!
    d.scale(dpr, dpr)
    d.fillStyle = '#a9b0b2'
    d.fillRect(0, 0, W, H)
    for (let i = 0; i < 2600; i++) {
      d.fillStyle = `rgb(${i % 3 ? '222 228 230' : '92 102 108'} / ${0.15 + rnd(i) * 0.4})`
      d.fillRect(rnd(i + 400) * W, rnd(i + 3400) * H, 1 + rnd(i + 9) * 1.8, 1 + rnd(i + 19) * 1.6)
    }
    for (let i = 0; i < 9; i++) A.oval(d, `rgb(235 240 241 / ${0.06 + rnd(i) * 0.07})`, rnd(i + 51) * W, rnd(i + 61) * H, 40 + rnd(i) * 90, 20 + rnd(i + 3) * 40)
    // what is under it shows through a little, even before anybody wipes
    d.globalCompositeOperation = 'destination-out'
    d.globalAlpha = 0.34
    bundles(d)
    d.globalAlpha = 1
    d.globalCompositeOperation = 'source-over'
    cells.fill(false)
    // the cloth is lying there, with the first stroke already done
    const [x, y] = [W * 0.74, H * 0.8]
    rub([x + half * 2, y - half * 0.3], [x, y])
    hand = [x, y]
    paint()
  }
  const rub = (a: Pt, b: Pt) => {
    const d = dust.getContext('2d')!
    d.globalCompositeOperation = 'destination-out'
    d.strokeStyle = 'rgb(0 0 0 / 1)'
    d.lineWidth = half * 1.7
    d.lineCap = 'round'
    d.beginPath()
    d.moveTo(...a)
    d.lineTo(b[0] + 0.1, b[1])
    d.stroke()
    d.globalCompositeOperation = 'source-over'
    cells.forEach((c, i) => {
      if (c) return
      const [x, y] = [((i % 10) + 0.5) * (W / 10), (Math.floor(i / 10) + 0.5) * (H / 6)]
      if (Math.hypot(x - b[0], y - b[1]) < half * 1.25) cells[i] = true
    })
    if (!over && cells.filter(Boolean).length > 24) (over = true), o.done()
  }
  const at = (e: PointerEvent): Pt => {
    const b = cv.getBoundingClientRect()
    return [e.clientX - b.left, e.clientY - b.top]
  }
  let held = -1
  const down = (e: PointerEvent) => {
    if (e.button) return
    held = e.pointerId
    cv.setPointerCapture(e.pointerId)
    hand = at(e)
    rub(hand, hand)
    paint()
  }
  const move = (e: PointerEvent) => {
    const p = at(e)
    if (held === e.pointerId && hand) rub(hand, p), o.rub(Math.hypot(p[0] - hand[0], p[1] - hand[1]))
    else if (e.pointerType !== 'mouse') return
    hand = p
    paint()
  }
  const up = () => ((held = -1), paint())
  const leave = () => held < 0 && ((hand = null), paint())
  let auto = 0
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    if (auto) return
    let k = 0
    const go = () => {
      const was: Pt = [W * (0.5 + 0.4 * Math.sin(k * 9)), H * (0.1 + 0.8 * k)]
      k = Math.min(1, k + (o.reduced ? 0.25 : 0.03))
      hand = [W * (0.5 + 0.4 * Math.sin(k * 9)), H * (0.1 + 0.8 * k)]
      rub(was, hand)
      o.rub(20)
      if (k >= 1) (hand = null), (auto = 0)
      else auto = requestAnimationFrame(go)
      paint()
    }
    auto = requestAnimationFrame(go)
  }
  cv.setAttribute('aria-label', o.label)
  cv.addEventListener('pointerdown', down)
  cv.addEventListener('pointermove', move)
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)
  cv.addEventListener('pointerleave', leave)
  cv.addEventListener('keydown', key)
  const ro = new ResizeObserver(size)
  ro.observe(cv)
  size()
  return {
    off() {
      ro.disconnect()
      cancelAnimationFrame(auto)
      for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['pointerleave', leave], ['keydown', key]] as const) cv.removeEventListener(n, f as EventListener)
    },
  }
}

// ------------------------------------------------------------------ the room behind the glass
type Eff = '' | 'loud' | 'bee' | 'dark'
interface Opt {
  host: HTMLElement
  L: Lang
  reduced: boolean
  later(ms: number, f: () => void): number
  say(key: string): Promise<void>
  unsay(): void
  tell(t: string): void
  tune(): number[]
  back(byKey: boolean): void
}
const today = () => {
  const d = new URLSearchParams(location.search).get('date')
  const t = d ? new Date(`${d}T12:00:00`) : new Date()
  return Number.isNaN(+t) ? new Date() : t
}
const monthOf = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}`

export function darkRoom(o: Opt) {
  const { host, L, reduced } = o
  let a: After = (getNote('066.after', null) as After | null) ?? { how: 'no', at: Date.now(), n: 0 }
  host.hidden = false
  host.innerHTML = `<canvas class="yd-c" aria-hidden="true"></canvas><p class="yd-eric" aria-hidden="true">${SAY.eric.t[L]}</p>
    <button type="button" class="yd-arm" aria-label="${T.arm[L]}" hidden></button>
    <p class="yd-label"></p>
    <button type="button" class="yd-back"><b>${T.back[L]}</b><span>${T.backN[L]}</span></button>`
  const $ = <E extends HTMLElement>(q: string) => host.querySelector<E>(q)!
  const cv = $<HTMLCanvasElement>('.yd-c'), arm = $<HTMLButtonElement>('.yd-arm'), label = $('.yd-label'), eric = $('.yd-eric')
  const g = cv.getContext('2d')!
  let W = 1, H = 1, dpr = 1, tall = false
  const win = { x: 0, y: 0, w: 1, h: 1 }
  let bw = 100, bh = 60, floor = 0, R = 40
  let still = A.sheet(1, 1), yarn = A.sheet(1, 1)
  let alive = true
  const due = () => a.m !== monthOf(today())
  let done = !due()
  /** seconds since the lid came up, or -1 */
  let secs = -1
  let old = 0 // how far the lid of the old box is up
  let neu = done ? 0 : 1
  let inNew = done
  const claw = { x: 0, y: 0, tx: 0, ty: 0, has: false, auto: false }
  let hold: { id: number; dx: number; dy: number } | null = null
  let eff: Eff = ''
  let effT = 0
  let jolt = 0
  let clock = 0
  let needle = 0.12
  let night = 0
  let twoT = -1

  const ox = () => win.x + win.w * (tall ? 0.27 : 0.29), nx = () => win.x + win.w * (tall ? 0.73 : 0.71)
  const top = () => win.y + win.h * (tall ? 0.36 : 0.4)
  const words = () => {
    const d = today()
    const n = new Date(d.getFullYear(), d.getMonth() + 1, 1)
    label.textContent = done ? T.next[L].replace('{m}', n.toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR', { month: 'long', year: 'numeric' })) : T.due[L]
    label.classList.toggle('is-due', !done)
  }
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || (w === W && h === H)) return
    ;[W, H] = [w, h]
    tall = W < 860 || W / H < 1.05
    dpr = Math.min(1.75, devicePixelRatio || 1)
    if (tall) Object.assign(win, { x: 14, y: 182, w: W - 28, h: H - 182 - 152 })
    else Object.assign(win, { x: W * 0.345, y: H * 0.13, w: W * 0.62, h: H * 0.7 })
    bw = Math.min(win.w * (tall ? 0.39 : 0.31), win.h * 0.5)
    bh = bw * 0.5
    R = bw * 0.27
    floor = win.y + win.h * 0.86
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    cv.style.width = `${W}px`
    cv.style.height = `${H}px`
    const css: Record<string, number> = { wx: win.x, wy: win.y, ww: win.w, wh: win.h }
    for (const [k, v] of Object.entries(css)) host.style.setProperty(`--${k}`, `${v.toFixed(1)}px`)
    claw.x = claw.tx = done ? nx() : ox()
    claw.y = claw.ty = top()
    still = A.sheet(cv.width, cv.height)
    const q = still.getContext('2d')!
    q.scale(dpr, dpr)
    wall(q)
    yarn = A.sheet(R * 2.8 * dpr, R * 2.8 * dpr)
    const y = yarn.getContext('2d')!
    y.setTransform(dpr, 0, 0, dpr, R * 1.4 * dpr, R * 1.4 * dpr)
    A.ball(y, R, A.rolled(A.still(), 0.6, 0.3), 1)
  }
  const wall = (q: G) => {
    const { x, y, w, h } = win
    q.fillStyle = '#39454d'
    q.fillRect(0, 0, W, H)
    const l = q.createLinearGradient(0, 0, 0, H)
    l.addColorStop(0, 'rgb(255 255 255 / 0.07)')
    l.addColorStop(1, 'rgb(0 0 0 / 0.28)')
    q.fillStyle = l
    q.fillRect(0, 0, W, H)
    // the frame, bolted
    q.fillStyle = '#232c32'
    q.beginPath()
    q.roundRect(x - 13, y - 13, w + 26, h + 26, 12)
    q.fill()
    q.strokeStyle = '#5c6b75'
    q.lineWidth = 2
    q.stroke()
    // the room: a cold lamp over a steel bench
    const c = q.createRadialGradient(x + w / 2, y, 0, x + w / 2, y + h * 0.3, w * 0.75)
    c.addColorStop(0, '#a5bac4')
    c.addColorStop(0.45, '#6d828d')
    c.addColorStop(1, '#33424b')
    q.save()
    q.beginPath()
    q.rect(x, y, w, h)
    q.clip()
    q.fillStyle = c
    q.fillRect(x, y, w, h)
    q.strokeStyle = 'rgb(26 36 42 / 0.35)'
    q.lineWidth = 2
    const by = floor - bh * 0.62
    for (let i = 1; i < 6; i++) q.beginPath(), q.moveTo(x + (w * i) / 6, y), q.lineTo(x + (w * i) / 6, by), q.stroke()
    q.beginPath()
    q.moveTo(x, y + h * 0.3)
    q.lineTo(x + w, y + h * 0.3)
    q.stroke()
    q.fillStyle = '#7e919b'
    q.fillRect(x, by, w, y + h - by)
    const b = q.createLinearGradient(0, by, 0, y + h)
    b.addColorStop(0, 'rgb(220 234 240 / 0.35)')
    b.addColorStop(1, 'rgb(16 24 30 / 0.55)')
    q.fillStyle = b
    q.fillRect(x, by, w, y + h - by)
    q.fillStyle = 'rgb(236 246 250 / 0.6)'
    q.fillRect(x, by, w, 2)
    // the rail the arm runs on
    q.fillStyle = '#1d262c'
    q.fillRect(x, y + h * 0.075, w, 11)
    q.fillStyle = '#8fa2ad'
    q.fillRect(x, y + h * 0.075, w, 2.5)
    q.restore()
  }
  /** One dark box with its foot at `floor`. up 0..1 is the lid; worn is how much of the inside has gone. */
  const chest = (x: number, up: number, worn: boolean, j = 0) => {
    const l = x - bw / 2 + j
    const y1 = floor - bh * 0.62, d = bh * 0.34
    A.shade(g, x + 4, floor, bw * 0.62, bh * 0.2, 0.6, '10 16 20')
    if (up > 0.02) {
      const h = up * bh * 0.86
      g.fillStyle = '#1a2127'
      g.beginPath()
      g.moveTo(l - 2, y1 - d)
      g.lineTo(l - 6 * up - 2, y1 - d - h)
      g.lineTo(l + bw + 6 * up + 2, y1 - d - h)
      g.lineTo(l + bw + 2, y1 - d)
      g.fill()
      g.fillStyle = '#4d5a64'
      g.fillRect(l + 5, y1 - d - h + 5, bw - 10, h - 5)
      if (worn && h > 12) {
        g.save()
        g.beginPath()
        g.rect(l + 5, y1 - d - h + 5, bw - 10, h - 5)
        g.clip()
        for (let i = 0; i < 13; i++) groove(g, l + bw * (0.16 + rnd(i + 3) * 0.5), y1 - d - h * (0.86 - rnd(i + 8) * 0.7), bw * (0.14 + rnd(i) * 0.2), -0.35 + rnd(i + 5) * 0.5, tall ? 1.6 : 2.6)
        g.restore()
      }
      g.fillStyle = '#0d1216'
      g.fillRect(l + 3, y1 - d, bw - 6, d)
    } else {
      g.fillStyle = '#5b6972'
      g.beginPath()
      g.moveTo(l + 5, y1 - d)
      g.lineTo(l + bw - 5, y1 - d)
      g.lineTo(l + bw + 2, y1 + 1)
      g.lineTo(l - 2, y1 + 1)
      g.fill()
      g.fillStyle = 'rgb(235 245 250 / 0.3)'
      g.fillRect(l + 5, y1 - d, bw - 10, 2)
    }
  }
  const chestFront = (x: number, j = 0) => {
    const l = x - bw / 2 + j
    const y1 = floor - bh * 0.62
    const q = g.createLinearGradient(l, 0, l + bw, 0)
    q.addColorStop(0, '#414d56')
    q.addColorStop(1, '#262f36')
    g.fillStyle = q
    g.beginPath()
    g.roundRect(l - 2, y1, bw + 4, bh * 0.62, [2, 2, 5, 5])
    g.fill()
    g.fillStyle = '#83939d'
    g.fillRect(l - 2, y1, bw + 4, 2.5)
    for (const s of [0.09, 0.91]) for (const v of [0.24, 0.8]) A.oval(g, '#161c21', l + bw * s, y1 + bh * 0.62 * v, 3.6), A.oval(g, '#8fa0ab', l + bw * s - 0.7, y1 + bh * 0.62 * v - 0.7, 2.3)
    g.fillStyle = '#c4ccd0'
    g.font = `800 ${Math.round(bh * 0.23)}px Archivo, sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('066', x + j, y1 + bh * 0.33)
  }
  const toy = (x: number, y: number) => {
    // the strands never keep still now
    for (let i = 0; i < 7; i++) {
      const s = STRANDS[i]
      const an = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9 + (i % 2 ? 0 : Math.PI)
      const w = reduced ? 0 : Math.sin(clock * (3.4 + i * 0.4) + i * 2)
      const l = R * (1.35 + w * 0.12)
      const p: Pt[] = [[x + Math.cos(an) * R * 0.5, y + Math.sin(an) * R * 0.5], [x + Math.cos(an + w * 0.2) * R * 0.98, y + Math.sin(an + w * 0.2) * R * 0.98], [x + Math.cos(an + w * 0.42) * l, y + Math.sin(an + w * 0.42) * l]]
      const c = (k: string) => A.tint(k, '#4c5058', 0.35)
      A.wool(g, A.through(p, 8), Math.max(2.4, R * (0.15 - i * 0.012)), c(s.c), c(s.d), c(s.l))
    }
    g.drawImage(yarn, x - R * 1.4, y - R * 1.4, R * 2.8, R * 2.8)
    g.save()
    g.translate(x, y)
    A.beads(g, R, 1, lim((win.x + win.w / 2 - x) / 200, -1, 1), -0.8)
    g.restore()
  }
  const drawArm = () => {
    const ry = win.y + win.h * 0.075 + 5
    const { x, y } = claw
    g.fillStyle = '#161d22'
    g.fillRect(x - 6, ry, 12, y - ry - R * 0.5)
    g.fillStyle = '#8b9ba5'
    g.fillRect(x - 4, ry, 3, y - ry - R * 0.5)
    g.fillStyle = '#d5a23a'
    g.beginPath()
    g.roundRect(x - R * 0.55, ry - 9, R * 1.1, 22, 5)
    g.fill()
    g.fillStyle = '#2a333a'
    for (let i = -1; i <= 1; i++) g.fillRect(x + i * R * 0.3 - 3, ry - 5, 6, 14)
    const s = claw.has || (secs >= 0 && !inNew) ? 0.92 : 1.24
    const yy = y - R * 0.5
    g.fillStyle = '#d5a23a'
    g.beginPath()
    g.roundRect(x - R * 0.5, yy - R * 0.28, R, R * 0.36, 5)
    g.fill()
    for (const k of [-1, 1]) A.path(g, `M${x + k * R * 0.36} ${yy}L${x + k * R * s} ${yy + R * 0.5}L${x + k * R * s} ${yy + R * 1.05}L${x + k * R * s * 0.8} ${yy + R * 1.22}`, null, '#161d22', R * 0.2), A.path(g, `M${x + k * R * 0.36} ${yy}L${x + k * R * s} ${yy + R * 0.5}L${x + k * R * s} ${yy + R * 1.05}L${x + k * R * s * 0.8} ${yy + R * 1.22}`, null, '#a9b9c2', R * 0.12)
  }
  const dial = () => {
    const r = tall ? 30 : 50
    const [x, y] = [win.x + win.w / 2, win.y + win.h * (tall ? 0.2 : 0.235)]
    A.oval(g, '#161d22', x, y, r * 1.14)
    A.oval(g, '#e6ecec', x, y, r)
    g.lineCap = 'butt'
    for (let i = 0; i <= 10; i++) {
      const q = Math.PI * (0.82 + (i / 10) * 1.36)
      A.path(g, `M${x + Math.cos(q) * r * 0.7} ${y + Math.sin(q) * r * 0.7}L${x + Math.cos(q) * r * 0.88} ${y + Math.sin(q) * r * 0.88}`, null, i > 7 ? '#b5473a' : '#232c32', i % 5 ? 1.6 : 3)
    }
    g.fillStyle = '#232c32'
    g.font = `700 ${tall ? 14 : 17}px 'Sofia Sans', sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('dB', x, y + r * 0.56)
    const q = Math.PI * (0.82 + needle * 1.36)
    A.path(g, `M${x} ${y}L${x + Math.cos(q) * r * 0.8} ${y + Math.sin(q) * r * 0.8}`, null, '#b5473a', 3)
    A.oval(g, '#232c32', x, y, r * 0.11)
  }
  /** Six lamps on the frame, one for each second. */
  const lamps = () => {
    const n = secs < 0 ? 0 : Math.min(6, Math.floor(secs) + 1)
    const gap = tall ? 26 : 38
    for (let i = 0; i < 6; i++) {
      const x = win.x + win.w / 2 + (i - 2.5) * gap
      const y = win.y - (tall ? 13 : 13)
      A.oval(g, '#161d22', x, y, tall ? 9 : 12)
      A.oval(g, i < n ? (i < 3 ? '#f2f7f4' : '#e5862f') : '#4b5a63', x, y, tall ? 6 : 8)
    }
  }
  const bee = (t: number) => {
    // out of the box, up to the glass, a walk, and away
    const k = lim(t / 2.6)
    const w = lim((t - 2.6) / 4)
    const f = ease((t - 6.6) / 1.6)
    const x = mix(ox() + bw * 0.4, win.x + win.w * 0.5, ease(k)) + Math.sin(t * 5) * 16 * (1 - k) + w * win.w * 0.1 + f * win.w * 0.7
    const y = mix(floor - bh, win.y + win.h * 0.52, ease(k)) + Math.cos(t * 6) * 12 * (1 - k) - f * win.h * 0.5
    const s = tall ? 1 : 1.5
    const fly = k < 1 || f > 0
    g.save()
    g.translate(x, y)
    g.rotate(fly ? 0.1 : Math.sin(t * 2.4) * 0.35 + 0.5)
    g.scale(s, s)
    for (const a of [-1, 1]) A.oval(g, 'rgb(240 250 255 / 0.65)', -1, a * (fly ? 8 : 5.5), 8, 4, a * (fly ? 0.9 : 0.35))
    A.oval(g, '#2b1a10', -2, 0, 11, 6.4)
    for (const i of [-7, -1, 5]) A.oval(g, '#e3a52c', i - 1, 0, 1.9, 5.6)
    A.oval(g, '#2b1a10', 10, 0, 4.4, 4.4)
    A.path(g, 'M13 -2l5 -4M13 2l5 4', null, '#2b1a10', 1.3)
    g.restore()
  }

  // ------------------------------------------------ time
  const wait = (ms: number) => new Promise<void>((ok) => o.later(ms, () => alive && ok()))
  let calls = 0
  const call = () => {
    if (!alive) return
    if (secs < 0 && !eff && !document.hidden) {
      calls++
      jolt = 1
      eric.classList.remove('is-on')
      void eric.offsetWidth
      eric.classList.add('is-on')
      if (calls === 1) o.tell(SAY.eric.t[L])
      void voice('066.eric', { through: 'far', vol: 0.45, over: true })
      for (let i = 0; i < 2; i++) Q.air(800 + i * 200, 1200, 0.3, 0.07, 0.5 + i * 0.4, 0.1, 3)
    }
    o.later(calls < 4 ? 7500 : 14000, call)
  }
  const grab = () => {
    if (done || secs >= 0) return
    secs = 0
    claw.ty = floor - bh * 0.72
    sfx('metal', { vol: 0.16 })
    o.tell(T.lifted[L])
    o.later(reduced ? 40 : 190, () => {
      claw.has = true
      if (!hold) claw.ty = top()
      Q.air(700, 1100, 0.3, 0.12, 0, 0.05, 2)
    })
  }
  const drop = async () => {
    if (inNew || secs < 0) return
    const took = secs
    inNew = true
    done = true
    claw.has = false
    claw.ty = top()
    hold = null
    host.classList.remove('is-held')
    if (document.activeElement === arm) $('.yd-back').focus({ preventScroll: true })
    arm.hidden = true
    secs = -1
    neu = 0.999
    sfx('trinco', { vol: 0.2 })
    Q.tone(140, 80, 0.22, 0.25, 'triangle')
    a = { how: 'no', at: a.at, n: (a.n ?? 0) + 1, m: monthOf(today()) }
    setNote('066.after', a)
    words()
    o.tell(T.into[L])
    if (!eff) {
      await o.say(took < 3 ? 'fast' : 'slow')
      if (alive) await two()
    }
  }
  /** At the third inspection, two of the notes it was once given come back. */
  const two = async () => {
    const t = o.tune()
    if ((a.n ?? 0) < 3 || t.length < 2) return
    await wait(1400)
    twoT = 0
    Q.ping(t[0], { vol: 0.2 })
    Q.ping(t[1], { vol: 0.2, at: 0.6 })
    cap(CAP.tune)
    await wait(1500)
    if (alive) await o.say('two')
  }
  const six = async () => {
    eff = (['loud', 'bee', 'dark'] as const)[(a.n ?? 0) % 3]
    effT = 0
    hold = null
    host.classList.remove('is-held')
    if (document.activeElement === arm) $('.yd-back').focus({ preventScroll: true })
    arm.hidden = true
    if (eff === 'bee') {
      cap(CAP.buzz)
      for (let i = 0; i < 9; i++) Q.tone(196 + (i % 3) * 14, 186 + (i % 2) * 22, 0.5, 0.05, 'triangle', i * 0.45, 0.15)
    }
    if (eff === 'dark') cap(CAP.breath)
    void o.say(eff)
    if (eff === 'dark') for (let i = 0; i < 3; i++) o.later(1800 + i * 2500, () => alive && (Q.air(320, 520, 1, 0.13, 0, 0.5, 0.7), Q.air(480, 260, 1.1, 0.11, 1.15, 0.4, 0.7)))
    // the machine finishes by itself
    await wait(eff === 'dark' ? 3000 : 1600)
    claw.auto = true
    claw.tx = nx()
    await wait(reduced ? 200 : 1300)
    claw.ty = floor - bh * 0.72
    await wait(reduced ? 100 : 420)
    await drop()
    await wait(eff === 'dark' ? 5200 : 4200)
    eff = ''
    claw.auto = false
    await o.say('slow')
    if (alive) await two()
  }

  // ------------------------------------------------ the hand on the arm
  const local = (e: PointerEvent): Pt => {
    const b = host.getBoundingClientRect()
    return [e.clientX - b.left, e.clientY - b.top]
  }
  arm.addEventListener('pointerdown', (e) => {
    if (e.button || hold || done || eff) return
    Q.wake()
    const p = local(e)
    arm.setPointerCapture(e.pointerId)
    hold = { id: e.pointerId, dx: p[0] - claw.x, dy: p[1] - (secs < 0 ? floor - bh * 0.72 : claw.y) }
    host.classList.add('is-held')
    grab()
  })
  arm.addEventListener('pointermove', (e) => {
    if (!hold || e.pointerId !== hold.id) return
    const p = local(e)
    claw.tx = lim(p[0] - hold.dx, win.x + R * 1.3, win.x + win.w - R * 1.3)
    claw.ty = lim(p[1] - hold.dy, win.y + win.h * 0.24, floor - bh * 0.72)
    if (claw.has) (claw.x = claw.tx), (claw.y = claw.ty)
  })
  const let1 = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return
    hold = null
    host.classList.remove('is-held')
    if (Math.abs(claw.tx - nx()) < bw * 0.62) return void ((claw.x = claw.tx = nx()), drop())
    // let go half way: it hangs there, and the lamps go on
    claw.ty = Math.min(claw.ty, top())
  }
  arm.addEventListener('pointerup', let1)
  arm.addEventListener('pointercancel', let1)
  arm.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    if (secs < 0 || eff) return
    claw.tx = lim(claw.tx + (e.key === 'ArrowRight' ? 1 : -1) * (nx() - ox()) * 0.34, ox(), nx())
  })
  arm.addEventListener('click', (e) => {
    if (e.detail || eff) return
    if (secs < 0) return grab()
    if (Math.abs(claw.tx - nx()) < bw * 0.62) (claw.tx = nx()), void drop()
  })
  $('.yd-back').addEventListener('click', (e) => {
    host.hidden = true
    o.back(!e.detail)
  })

  let raf = 0
  let last = performance.now()
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.034, (t - last) / 1000)
    last = t
    if (document.hidden || scrollY > H) return
    clock += dt
    if (secs >= 0) {
      secs += dt
      if (secs >= 6 && !eff) void six()
    }
    if (eff) effT += dt
    jolt = Math.max(0, jolt - dt * 0.9)
    old = lim(old + (secs >= 0 || (done && !inNew) || (inNew && old > 0.5) ? dt * 7 : -dt * 3))
    if (inNew && neu > 0) neu = Math.max(0, neu - dt * (reduced ? 30 : 5))
    const sp = Math.min(1, dt * (reduced ? 60 : claw.auto ? 3.6 : 17))
    claw.x += (claw.tx - claw.x) * sp
    claw.y += (claw.ty - claw.y) * sp
    const wantN = eff === 'loud' && effT < 5.4 ? 1 + (reduced ? 0 : Math.sin(clock * 9) * 0.012) : 0.12 + jolt * 0.14
    needle += (wantN - needle) * Math.min(1, dt * 3.4)
    night += ((eff === 'dark' && effT < 9 ? 0.93 : 0) - night) * Math.min(1, dt * 1.3)
    // picture
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.drawImage(still, 0, 0, W, H)
    g.save()
    g.beginPath()
    g.rect(win.x, win.y, win.w, win.h)
    g.clip()
    dial()
    const j = jolt && !reduced ? Math.sin(clock * 32) * jolt * 2 : 0
    const live = inNew ? 'new' : secs >= 0 ? 'arm' : 'old'
    chest(ox(), old, true, live === 'old' ? j : 0)
    chestFront(ox(), live === 'old' ? j : 0)
    chest(nx(), neu, false, live === 'new' ? j : 0)
    if (live === 'arm' && claw.has) {
      // it hangs in front of everything but the front of the new box
      g.save()
      if (Math.abs(claw.x - nx()) < bw * 0.5) g.beginPath(), g.rect(win.x, win.y, win.w, floor - 6 - win.y), g.clip()
      toy(claw.x, claw.y + R * 0.42)
      g.restore()
    } else if (live === 'arm') {
      g.save()
      g.beginPath()
      g.rect(win.x, win.y, win.w, floor - bh * 0.6 - win.y)
      g.clip()
      toy(ox(), floor - bh * 0.62)
      g.restore()
    }
    chestFront(nx(), live === 'new' ? j : 0)
    drawArm()
    if (eff === 'bee') bee(effT)
    if (eff === 'loud' && !reduced && effT < 5) for (let i = 0; i < 26; i++) {
      // dust that the sound shakes off the rail, seen and not heard
      const k = (rnd(i) + effT * (0.24 + rnd(i + 7) * 0.2)) % 1
      A.oval(g, `rgb(236 246 250 / ${0.5 * (1 - k)})`, win.x + rnd(i + 40) * win.w, win.y + win.h * (0.1 + k * 0.74), 1.3)
    }
    if (night > 0.01) {
      g.fillStyle = `rgb(5 8 10 / ${night})`
      g.fillRect(win.x, win.y, win.w, win.h)
    }
    if (twoT >= 0) {
      twoT += dt
      o.tune().slice(0, 2).forEach((n, i) => {
        const k = twoT - i * 0.6
        if (k < 0 || k > 5) return
        const s = STRANDS[n]
        const [x, y] = [nx() + (i - 0.5) * bw * 0.4, floor - bh * 1.1 - k * 16]
        g.globalAlpha = Math.min(1, k * 4) * lim(5 - k)
        A.path(g, `M${x + 9} ${y - 2}V${y - 38}`, null, s.l, 3)
        A.oval(g, s.l, x, y, 11, 8, -0.35)
        g.globalAlpha = 1
      })
    }
    // the glass
    g.fillStyle = 'rgb(226 242 250 / 0.07)'
    for (const [u, w] of [[0.08, 0.1], [0.24, 0.035], [0.7, 0.13]]) {
      g.beginPath()
      g.moveTo(win.x + win.w * u + win.h * 0.34, win.y)
      g.lineTo(win.x + win.w * (u + w) + win.h * 0.34, win.y)
      g.lineTo(win.x + win.w * (u + w), win.y + win.h)
      g.lineTo(win.x + win.w * u, win.y + win.h)
      g.fill()
    }
    g.restore()
    lamps()
    // the button is the arm and the box under it
    const p = secs < 0 ? [ox() - bw / 2, claw.y - R, bw, floor - claw.y + R] : [claw.x - Math.max(R * 1.5, 34), claw.y - R, Math.max(R * 3, 68), R * 3]
    arm.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px)`
    arm.style.width = `${p[2].toFixed(1)}px`
    arm.style.height = `${p[3].toFixed(1)}px`
    eric.style.transform = `translate(${((inNew ? nx() : ox()) - 60).toFixed(1)}px, ${(floor - bh * 1.62).toFixed(1)}px)`
  }
  size()
  words()
  arm.hidden = done
  o.tell(T.darkH[L])
  raf = requestAnimationFrame(frame)
  void (async () => {
    if (done) return void o.say('done')
    await o.say('insp')
  })()
  o.later(2600, call)
  return {
    size,
    stop() {
      alive = false
      cancelAnimationFrame(raf)
      host.hidden = true
      host.innerHTML = ''
    },
  }
}
