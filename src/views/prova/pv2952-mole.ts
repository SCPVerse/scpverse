// The third way out: whoever writes "stubborn" and goes home wakes up as the last director did. The file says it was a mole
// and that it ended when the Foundation apologised. Here the hand digs, and what it uncovers is a drawing.
import { clamp, rnd, type G } from './pv2952-dog'
import { MOLE, type Text } from './pv2952-words'
import type { Lang } from '../../i18n'
import { esc } from '../../ui/scp-page'
import * as A from './pv2952-sound'

export function mole(host: HTMLElement, L: Lang, calm: boolean, onEnd: (f: () => void) => void): Promise<void> {
  return new Promise((done) => {
    const el = document.createElement('div')
    el.className = 'gd-mole'
    el.innerHTML = `<div class="gd-letter" aria-hidden="true">${plea()}</div><canvas tabindex="0" role="button" aria-label="${esc(MOLE.label[L])}"></canvas><p class="gd-mole-t" role="status">${esc(MOLE.a[L])}</p><button type="button" class="gd-go" hidden>${esc(MOLE.sorry[L])}</button>`
    host.append(el)
    const cv = el.querySelector('canvas')!, c = cv.getContext('2d')!, say = el.querySelector('p')!, go = el.querySelector('button')!
    const earth = document.createElement('canvas'), q = earth.getContext('2d') as G
    let w = 0, h = 0, dpr = 1, raf = 0, last = performance.now(), key = false, over = false, dug = 0
    const cells = new Set<number>(), hand = { x: 0, y: 0, tx: 0, ty: 0, on: false, a: 0 }
    const size = () => {
      w = el.clientWidth; h = el.clientHeight; dpr = Math.min(2, devicePixelRatio || 1)
      for (const v of [cv, earth]) { v.width = w * dpr; v.height = h * dpr }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); q.setTransform(dpr, 0, 0, dpr, 0, 0)
      q.fillStyle = '#4a2f2b'; q.fillRect(0, 0, w, h)
      for (let i = 0; i < 1500; i++) { q.fillStyle = ['#5e3d34', '#3b2525', '#6f4a3c', '#54362f'][i % 4]; q.beginPath(); q.ellipse(rnd(i) * w, rnd(i + 3000) * h, 3 + rnd(i + 5) * 13, 2 + rnd(i + 9) * 8, rnd(i) * 3, 0, 7); q.fill() }
      q.strokeStyle = '#c99c6d'; q.lineCap = 'round'
      for (let i = 0; i < 9; i++) { q.lineWidth = 1.5 + rnd(i) * 3; const x = rnd(i + 20) * w; q.beginPath(); q.moveTo(x, 0); q.bezierCurveTo(x + 30, h * 0.1, x - 40, h * 0.2, x + (rnd(i) - 0.5) * 120, h * (0.16 + rnd(i + 2) * 0.24)); q.stroke() }
      for (let i = 0; i < 26; i++) { q.fillStyle = i % 2 ? '#8d8296' : '#a79aa6'; q.beginPath(); q.ellipse(rnd(i + 60) * w, rnd(i + 90) * h, 5 + rnd(i) * 9, 4 + rnd(i) * 6, i, 0, 7); q.fill() }
      hand.x = hand.tx = w / 2; hand.y = hand.ty = h * 0.8; cells.clear()
      cut(w / 2, h * 0.83)
    }
    const cut = (x: number, y: number) => {
      const r = Math.min(72, w * 0.15)
      q.save(); q.globalCompositeOperation = 'destination-out'
      const n = Math.floor(x) + Math.floor(y); for (let i = 0; i < 7; i++) { q.beginPath(); q.arc(x + Math.cos(i * 0.9 + n) * r * 0.36, y + Math.sin(i * 0.9 + n) * r * 0.36, r * (0.58 + rnd(i + n) * 0.22), 0, 7); q.fill() }
      q.restore()
      const nx = 12, ny = 8
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const cx = ((i + 0.5) / nx) * w, cy = ((j + 0.5) / ny) * h; if (Math.hypot(cx - x, cy - y) < r) cells.add(i + j * nx) }
      // what matters is the middle, where the drawing lies
      let mid = 0; for (let i = 3; i < 9; i++) for (let j = 2; j < 6; j++) if (cells.has(i + j * nx)) mid++
      dug = mid / 24
    }
    const to = (x: number, y: number) => {
      const d = Math.hypot(x - hand.tx, y - hand.ty), n = Math.max(1, Math.ceil(d / 16))
      for (let i = 1; i <= n; i++) cut(hand.tx + ((x - hand.tx) * i) / n, hand.ty + ((y - hand.ty) * i) / n)
      hand.a += d; if (hand.a > 60) { hand.a = 0; A.dig() }
      hand.tx = x; hand.ty = y
      if (dug > 0.05 && say.dataset.s !== '1' && !over) { say.dataset.s = '1'; say.textContent = MOLE.dig[L] }
      if (dug > 0.62 && !over) { over = true; say.textContent = MOLE.note[L]; el.classList.add('is-dug'); el.querySelector('.gd-letter')!.removeAttribute('aria-hidden'); go.hidden = false; window.setTimeout(() => go.isConnected && go.focus({ preventScroll: true }), 700) }
    }
    const paw = (s: number) => {
      const k = Math.min(1, w / 700) * 0.95, r = calm ? 0 : Math.sin(hand.a * 0.1) * 9
      c.save(); c.translate(hand.x + s * 62 * k, hand.y + 46 * k + r * s); c.scale(s * k, k); c.rotate(-0.24)
      c.fillStyle = '#3a3048'; c.beginPath(); c.ellipse(16, 118, 46, 96, -0.16, 0, 7); c.fill()
      c.fillStyle = '#ef9aa0'; c.beginPath(); c.moveTo(-40, 20); c.bezierCurveTo(-52, -34, 44, -44, 48, 14); c.bezierCurveTo(48, 56, -28, 60, -40, 20); c.fill()
      c.strokeStyle = '#d97f8a'; c.lineWidth = 3; c.beginPath(); c.arc(4, 22, 18, 0.4, 2.7); c.stroke()
      c.lineCap = 'round'
      for (let i = 0; i < 5; i++) { const a = -2.55 + i * 0.5, x = Math.cos(a) * 34 + 3, y = Math.sin(a) * 30 + 8; c.strokeStyle = '#ef9aa0'; c.lineWidth = 17; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); c.stroke(); c.strokeStyle = '#fff3df'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); c.lineTo(x + Math.cos(a) * 42, y + Math.sin(a) * 44); c.stroke() }
      c.restore()
    }
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (key && !over) { const p = clamp((performance.now() % 3600) / 3600); to(w * (0.5 + Math.sin(p * 6.283 * 2) * 0.27), h * (0.24 + (0.5 + 0.5 * Math.sin(p * 6.283)) * 0.5)) }
      hand.x += (hand.tx - hand.x) * Math.min(1, dt * 24); hand.y += (hand.ty - hand.y) * Math.min(1, dt * 24)
      c.clearRect(0, 0, w, h); c.save(); c.shadowColor = 'rgb(30 14 22 / 0.7)'; c.shadowBlur = 22 * dpr; c.shadowOffsetY = 7 * dpr; c.drawImage(earth, 0, 0, w, h); c.restore()
      if (!over) { paw(-1); paw(1) }
    }
    const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const }
    cv.addEventListener('pointerdown', (e) => { if (over) return; cv.setPointerCapture(e.pointerId); hand.on = true; const [x, y] = at(e); hand.tx = x; hand.ty = y; to(x, y) })
    cv.addEventListener('pointermove', (e) => { if (hand.on && !over) to(...at(e)) })
    for (const n of ['pointerup', 'pointercancel'] as const) cv.addEventListener(n, () => (hand.on = false))
    cv.addEventListener('keydown', (e) => { if (['ArrowDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); key = true } })
    cv.addEventListener('keyup', () => (key = false)); cv.addEventListener('blur', () => (key = false))
    const ro = new ResizeObserver(size); ro.observe(el); size()
    raf = requestAnimationFrame(frame)
    cv.focus({ preventScroll: true })
    const stop = () => { cancelAnimationFrame(raf); ro.disconnect() }
    onEnd(stop)
    go.addEventListener('click', () => { A.crumb(); say.textContent = MOLE.after[L]; go.hidden = true; el.classList.add('is-sorry'); window.setTimeout(() => { stop(); el.remove(); done() }, 3600) })
  })
}
export type { Text }

const ink = 'fill="none" stroke="#3d3a78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
/** No words: a plate, honey running from a spoon, a mole with his hat in his hand, a person where the mole was. */
const plea = () => `<svg viewBox="0 0 420 260"><g ${ink}>
  <path d="M34 176c10 20 92 20 104 0M26 176h120M60 176c4-16 48-18 54 0M118 92l-30 44M84 138c-8 2-10 12-3 15 8 3 15-6 11-13M81 153c0 8-1 12 0 16"/>
  <path d="M166 150h34M190 140l12 10-12 10"/>
  <path d="M232 196c-8-46 6-78 28-78s36 32 28 78zM252 130l8-8 8 8M247 142h.1M273 142h.1M232 172c-14 0-20 8-20 16M288 172c10-4 16-14 14-24M288 148h30M294 148c0-16 18-16 18 0"/>
  <path d="M326 150h24M342 140l12 10-12 10"/>
  <path d="M384 118a13 13 0 1 0 .1 0M384 144v32M384 176l-12 24M384 176l12 24M366 150l18 8 20-20"/>
  <path d="M40 40c20-10 40 8 60 0s40 8 60 0 40 8 60 0 40 8 60 0 40 8 60 0" stroke-width="2"/></g></svg>`

/** The complaint of the starling: ten forty-one, a dog who ran, and what became of the pie. */
export const pie = () => `<svg viewBox="0 0 420 270" role="img" aria-hidden="true"><g ${ink}>
  <circle cx="66" cy="76" r="40"/><path d="M66 76L52 60M66 76L35 91M66 40v7M66 105v7M30 76h7M95 76h7"/>
  <path d="M136 92c30-34 96-34 128-8 10-14 20-18 26-16l-2 14c22 6 26 26 10 34-8 4-22 2-28-2v30h-12v-26h-84v26h-12v-28c-14-4-24-10-26-24z"/><path d="M276 92h.1M294 102h.1M150 54l-12-14M176 46l-6-18M206 44v-18" />
  <path d="M46 196h96l-12 26H58zM46 196c4-26 92-26 96 0M80 184l6-10M100 184l6-10"/>
  <path d="M170 206h50M208 194l14 12-14 12"/>
  <path d="M258 236c-14-22 22-12 20-28 16 16 24-8 36 6 12-8 28 0 20 12 18 2 14 14-2 14h-62c-8 0-14-2-12-4zM276 218l10-16h40l-6 12"/>
  <circle cx="376" cy="190" r="22"/><path d="M364 180l9 6M388 180l-9 6M366 204c6-8 14-8 20 0M376 212v30M376 222l-20-8M376 222l20-8"/></g>
  <path d="M340 128h64M348 140h48" ${ink}/></svg>`
