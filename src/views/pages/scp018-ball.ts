// SCP-018, the physics and nothing else. Metres and seconds, y up, the hatch at 0. Each hit gives back twice the energy it
// got, so the speed comes back √2 times bigger, and it is measured against whatever was hit: a hand that is going the same
// way hardly hits at all. Only the goo takes anything away.
export const G = 9.8
export const R = 0.085
/** half the width of the shaft and of the tank, the ceiling, the bottom of the tank */
export const HALF = 5
export const TOP = 17
export const DEEP = -10
export const BACK = Math.SQRT2
export const STEP = 1 / 240
export type Side = 'floor' | 'top' | 'left' | 'right' | 'deep' | 'hand'
/** `mx`, `my`: how it moves inside this frame. `vx`, `vy`: its speed, smoothed, which is what a hit feels. */
export interface Hand { x: number; y: number; mx: number; my: number; vx: number; vy: number; r: number; thr: number; on: boolean }

export function makeBall(ev: { hit(s: Side, speed: number): void; apex(h: number): void; caught(): void; goo(speed: number): void }) {
  const b = { x: 0, y: 1 + R, vx: 0, vy: 0, free: false, gap: 0, cap: 99, wet: false, t: 0 }
  const lim = HALF - R
  const speed = () => Math.hypot(b.vx, b.vy)
  const hold = () => {
    const s = speed()
    if (s > b.cap) (b.vx *= b.cap / s), (b.vy *= b.cap / s)
  }
  const bounce = (s: Side) => {
    const v = speed()
    if (s === 'left' || s === 'right') b.vx = (s === 'left' ? 1 : -1) * Math.abs(b.vx) * BACK
    else b.vy = (s === 'top' ? -1 : 1) * Math.abs(b.vy) * BACK
    hold()
    ev.hit(s, v)
  }
  /** In the air the path is an exact parabola, so the ball meets the floor when it meets it, and 1 m gives exactly 2, 4, 8, 16. */
  const air = (dt: number) => {
    for (let n = 0; n < 8 && dt > 0; n++) {
      let t = dt
      let at = '' as Side | ''
      const see = (k: number, s: Side) => { if (k >= 0 && k < t) (t = k), (at = s) }
      const open = Math.abs(b.x) < b.gap * HALF
      if (!open) see((b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * G * (b.y - R)))) / G, 'floor')
      else see((b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * G * b.y))) / G + 1e-6, 'hand')
      const d = b.vy * b.vy - 2 * G * (TOP - R - b.y)
      if (b.vy > 0 && d >= 0) see((b.vy - Math.sqrt(d)) / G, 'top')
      if (b.vx < 0) see((-lim - b.x) / b.vx, 'left')
      if (b.vx > 0) see((lim - b.x) / b.vx, 'right')
      const up = b.vy > 0
      b.x += b.vx * t
      b.y += b.vy * t - (G * t * t) / 2
      b.vy -= G * t
      dt -= t
      if (up && b.vy <= 0) ev.apex(b.y - R)
      if (at === 'hand') {
        b.wet = true
        ev.goo(speed())
        return
      }
      if (at) {
        if (at === 'floor') b.y = R
        bounce(at)
      }
    }
    b.x = Math.max(-lim, Math.min(lim, b.x))
    b.y = Math.min(TOP - R, Math.max(b.gap ? -1 : R, b.y))
  }
  const goo = (dt: number) => {
    const s = speed()
    const k = 2.2 + 0.55 * s
    b.vx += (0.26 * Math.sin(b.t * 0.62) - k * b.vx) * dt
    b.vy += (-0.44 - k * b.vy) * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
    if (b.x < -lim) (b.x = -lim), bounce('left')
    if (b.x > lim) (b.x = lim), bounce('right')
    if (b.y < DEEP + R) {
      b.y = DEEP + R
      // the last touches are too soft to matter: the goo eats them
      if (s < 0.4) b.vy = 0
      else bounce('deep')
    }
    if (b.y > 0 && b.vy > 0) b.wet = false
  }
  /** Both move in a step: the closest they came on the way counts, so neither can jump over the other. */
  const touch = (h: Hand, x0: number, y0: number, hx0: number, hy0: number) => {
    const [ax, ay] = [x0 - hx0, y0 - hy0]
    const [dx, dy] = [b.x - h.x - ax, b.y - h.y - ay]
    const l = dx * dx + dy * dy
    const k = l ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l)) : 0
    let [px, py] = [ax + dx * k, ay + dy * k]
    const d = Math.hypot(px, py)
    if (d > h.r) return
    const [vx, vy] = [b.vx - h.vx, b.vy - h.vy]
    const v = Math.hypot(vx, vy)
    // a hand that is already on its way with the ball gives in a little more than one that waits
    const along = Math.max(0, Math.min(1, (b.vx * h.vx + b.vy * h.vy) / (1.2 * (speed() || 1))))
    if (v < h.thr * (1 + 0.55 * along)) return ev.caught()
    if (d < 1e-4) (px = -vx / v), (py = -vy / v)
    else (px /= d), (py /= d)
    const n = vx * px + vy * py
    if (n >= 0) return
    b.vx = h.vx + vx - (1 + BACK) * n * px
    b.vy = h.vy + vy - (1 + BACK) * n * py
    b.x = h.x + px * h.r * 1.01
    b.y = h.y + py * h.r * 1.01
    hold()
    ev.hit('hand', v)
  }
  return {
    b, speed,
    step(dt: number, h?: Hand) {
      if (!b.free) return
      b.t += dt
      const [x, y] = [b.x, b.y]
      if (b.wet) goo(dt)
      else air(dt)
      if (h) {
        const [hx, hy] = [h.x, h.y]
        h.x += h.mx * dt
        h.y += h.my * dt
        if (h.on && b.free) touch(h, x, y, hx, hy)
      }
    },
    put(x: number, y: number, vx = 0, vy = 0) { Object.assign(b, { x, y, vx, vy, wet: y < 0 }) },
  }
}
export type Ball = ReturnType<typeof makeBall>
