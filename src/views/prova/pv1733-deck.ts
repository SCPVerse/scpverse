// SCP-1733: the things on the desk that the hand turns. The wheel (one turn, two seconds) and the strip (the recording
// laid out under a fixed needle, with its sound under it). Both follow the finger from where it took hold.
import { clamp, hash } from './pv1733-folk'
import type { Show } from './pv1733-show'
import type { Cue } from './pv1733-words'
import type { Lang } from '../../i18n'

export const TURN = 60 // frames in one turn of the wheel

/** The wheel. turn(frames, speed) while it moves; hold() when a hand takes it. */
export function wheel(el: HTMLElement, o: { turn: (f: number, speed: number) => void; hold: () => void; calm: boolean }) {
  const disc = el.querySelector<HTMLElement>('i')!
  let ang = 0, last: number | null = null, id = -1, v = 0, then = 0, raf = 0
  const show = () => { disc.style.transform = `rotate(${ang}deg)` }
  const where = (e: PointerEvent): number | null => {
    const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2
    return Math.hypot(x, y) < r.width * 0.09 ? null : (Math.atan2(y, x) * 180) / Math.PI
  }
  const move = (deg: number) => { ang += deg; show(); o.turn((deg / 360) * TURN, Math.min(1, Math.abs(v) / 700)) }
  const coast = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - then) / 1000)
    then = now
    v *= Math.exp(-dt * 5.2)
    if (Math.abs(v) < 24) { raf = 0; return }
    move(v * dt)
    raf = requestAnimationFrame(coast)
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; v = 0 }
  el.addEventListener('pointerdown', (e) => {
    if (e.button) return
    stop(); o.hold()
    id = e.pointerId; el.setPointerCapture(id); last = where(e); then = performance.now()
    el.classList.add('is-held')
    e.preventDefault(); el.focus({ preventScroll: true })
  })
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return
    const a = where(e)
    if (a === null) { last = null; return }
    if (last !== null) {
      let d = a - last
      if (d > 180) d -= 360
      if (d < -180) d += 360
      const now = performance.now(), dt = Math.max(0.004, (now - then) / 1000)
      then = now
      v = v * 0.6 + (d / dt) * 0.4
      if (d) move(d)
    }
    last = a
  })
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return
    id = -1
    el.classList.remove('is-held')
    if (o.calm || Math.abs(v) < 220 || performance.now() - then > 70) return void (v = 0)
    v = clamp(v, -900, 900); then = performance.now(); raf = requestAnimationFrame(coast)
  }
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
  let rest = 0
  el.addEventListener('wheel', (e) => { e.preventDefault(); stop(); o.hold(); rest += e.deltaY / 50; const f = Math.trunc(rest); rest -= f; if (f) { ang += (f / TURN) * 360; show(); o.turn(f, 0.2) } }, { passive: false })
  return { stop, /** the picture moved by itself: the dot goes with it */ to(t: number) { if (id < 0 && !raf) { ang = (t * 30 * 360) / TURN; show() } }, get held() { return id >= 0 || raf > 0 } }
}

export interface StripState { t: number; T: number; off: number; loose: boolean; ticks: { t: number; hint?: boolean }[]; loud: (t: number) => number; cues: Cue[]; bounces: number[] }
/** Film above, sound below, the needle in the middle. */
export function strip(cv: HTMLCanvasElement, L: Lang, o: { scrub: (dt: number, speed: number) => void; hold: () => void; slide: (off: number, done: boolean) => void; calm: boolean }) {
  const g = cv.getContext('2d')!
  let W = 0, H = 0, R = 1, id = -1, x0 = 0, off0 = 0, onSound = false, v = 0, then = 0, raf = 0
  let S: StripState | null = null
  let atlas: HTMLCanvasElement | null = null, have = 0, count = 0, show: Show | null = null, timer = 0
  const TW = 128, TH = 72
  const per = () => (S?.loose ? Math.max(30, W / 15) : Math.max(22, W / 26)) // pixels in a second
  const every = () => (per() * 2 < 70 ? 4 : 2)
  function film(s: Show) {
    show = s; have = 0; count = Math.ceil(s.T / 2) + 1
    atlas = document.createElement('canvas'); atlas.width = TW * 8; atlas.height = TH * Math.ceil(count / 8)
    clearTimeout(timer)
    const one = () => {
      if (!atlas || !show || have >= count) return
      const a = atlas.getContext('2d', { alpha: false })!, i = have++
      const x = (i % 8) * TW, y = Math.floor(i / 8) * TH, k = TW / 1600
      const c = thumb.getContext('2d', { alpha: false })!
      c.setTransform(k, 0, 0, k, 0, 0)
      show.draw(c, Math.min(show.T, i * 2), k)
      a.drawImage(thumb, x, y)
      draw()
      timer = window.setTimeout(one, 70)
    }
    const thumb = document.createElement('canvas'); thumb.width = TW; thumb.height = TH
    timer = window.setTimeout(one, 500)
  }
  function size() { R = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = Math.round(W * R); cv.height = Math.round(H * R); draw() }
  function draw(s = S) {
    if (!s || !W) return
    S = s
    const p = per(), mid = W / 2, X = (t: number) => mid + (t - s.t) * p
    const fh = Math.round(H * 0.56), sy = fh + 3, sh = H - sy
    g.setTransform(R, 0, 0, R, 0, 0)
    g.fillStyle = '#10141d'; g.fillRect(0, 0, W, H)
    const a = Math.max(0, X(0)), z = Math.min(W, X(s.T))
    g.save(); g.beginPath(); g.rect(a, 0, z - a, H); g.clip()
    // the pictures
    const st = every(), tw = st * p
    for (let i = Math.max(0, Math.floor((s.t - mid / p) / st)); i * st <= s.T && X(i * st) < W; i++) {
      const k = (i * st) / 2, x = X(i * st)
      if (atlas && k < have) { const w = Math.min(TW, (tw / fh) * TH), q = Math.min(1, w / TW); g.drawImage(atlas, (k % 8) * TW + (TW * (1 - q)) / 2, Math.floor(k / 8) * TH, TW * q, TH, x + 0.5, 0, tw - 1, fh) }
      else { g.fillStyle = '#1c2740'; g.fillRect(x + 0.5, 0, tw - 1, fh) }
    }
    g.fillStyle = s.loose ? '#2a3a63' : '#1d2942'; g.fillRect(a, sy, z - a, sh)
    // what happens in the picture stands on its lower edge, what is heard hangs from the upper edge of the sound
    if (s.loose) { g.fillStyle = '#ff9a5c'; for (const b of s.bounces) { const x = X(b); if (x > -9 && x < W + 9) { g.beginPath(); g.arc(x, fh - 5, 4.4, 0, 7); g.fill() } } }
    g.restore()
    g.save(); g.beginPath(); g.rect(0, sy, W, sh); g.clip()
    const wave = (t: number) => clamp(s.loud(t) * 0.9 + 0.08) * (0.55 + 0.45 * hash(Math.round(t * 14), 3))
    g.fillStyle = s.loose ? '#5f7bc0' : '#44598f'
    for (let x = Math.max(a, 0) - (Math.max(a, 0) % 3); x < z; x += 3) { const h = wave(s.t + (x - mid) / p - s.off) * sh * 0.72; g.fillRect(x, sy + (sh - h) / 2, 2, h) }
    if (s.loose) { g.fillStyle = '#ff9a5c'; for (const b of s.bounces) { const x = X(b + s.off); if (x > -9 && x < W + 9) g.fillRect(x - 1.5, sy, 3, sh * 0.42) } }
    g.textBaseline = 'middle'; g.textAlign = 'left'
    g.font = `600 ${s.loose ? 15 : 13}px 'Sofia Sans', sans-serif`
    for (const [t, d, , , text] of s.cues) {
      const x = X(t + s.off), w = Math.max(d * p, s.loose ? g.measureText(text[L]).width + 18 : 0)
      if (x > W || x + w < 0) continue
      g.fillStyle = '#f4ead0'; g.beginPath(); g.roundRect(x, sy + sh * 0.34, w, sh * 0.62, 3); g.fill()
      g.save(); g.beginPath(); g.rect(x, sy, w - 5, sh); g.clip(); g.fillStyle = '#1b2136'; g.fillText(text[L], Math.max(x + 7, Math.min(6, x + w - 60)), sy + sh * 0.665); g.restore()
      if (s.loose) { g.fillStyle = '#f4ead0'; g.beginPath(); g.moveTo(x, sy + sh * 0.5); g.lineTo(x, sy); g.lineTo(x + 8, sy + sh * 0.36); g.fill() }
    }
    g.restore()
    // the pen's marks on the edge of the film
    for (const m of s.ticks) { const x = X(m.t); if (x < -10 || x > W + 10) continue; g.strokeStyle = m.hint ? '#ffd23f' : '#ff6a4d'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 7, 7); g.lineTo(x + 0.5, fh - 7); g.lineTo(x + 8, 6); g.stroke() }
    // seconds
    g.fillStyle = 'rgb(255 255 255 / 0.85)'; g.font = "700 14px 'Sofia Sans', sans-serif"; g.textAlign = 'left'; g.textBaseline = 'middle'
    for (let t = Math.ceil((s.t - mid / p) / 10) * 10; X(t) < W; t += 10) if (t >= 0 && t <= s.T) { const x = X(t); g.fillStyle = 'rgb(8 11 20 / 0.72)'; g.fillRect(x, 0, 36, 18); g.fillStyle = '#fff'; g.fillText(`0:${String(t).padStart(2, '0')}`.replace('0:60', '1:00'), x + 4, 9.5) }
    g.fillStyle = '#ff6a2b'; g.fillRect(mid - 1.5, 0, 3, H); g.beginPath(); g.moveTo(mid - 8, 0); g.lineTo(mid + 8, 0); g.lineTo(mid, 10); g.fill()
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; v = 0 }
  const coast = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - then) / 1000)
    then = now; v *= Math.exp(-dt * 4)
    if (Math.abs(v) < 12) { raf = 0; return }
    o.scrub((-v * dt) / per(), Math.min(1, Math.abs(v) / 900))
    raf = requestAnimationFrame(coast)
  }
  cv.addEventListener('pointerdown', (e) => {
    if (e.button || !S) return
    stop(); o.hold()
    id = e.pointerId; cv.setPointerCapture(id); x0 = e.clientX; off0 = S.off; then = performance.now()
    onSound = S.loose && e.clientY - cv.getBoundingClientRect().top > H * 0.5
    cv.classList.add('is-held')
    e.preventDefault()
  })
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id || !S) return
    const dx = e.clientX - x0
    if (onSound) return o.slide(clamp(off0 + dx / per(), -8, 8), false)
    x0 = e.clientX
    const now = performance.now(), dt = Math.max(0.004, (now - then) / 1000)
    then = now; v = v * 0.6 + (dx / dt) * 0.4
    if (dx) o.scrub(-dx / per(), Math.min(1, Math.abs(v) / 900))
  })
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return
    id = -1; cv.classList.remove('is-held')
    if (onSound) { onSound = false; if (S) o.slide(S.off, true); return }
    if (o.calm || Math.abs(v) < 160 || performance.now() - then > 70) return void (v = 0)
    then = performance.now(); raf = requestAnimationFrame(coast)
  }
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)
  return { film, size, draw, stop, get held() { return id >= 0 || raf > 0 }, end() { clearTimeout(timer); stop(); atlas = null; show = null; have = count = 0 } }
}
