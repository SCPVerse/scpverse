// P26. What the eight cameras show at any moment of the night: the six cells of feeds.ts, the corridor that joins
// them and the canteen, and whatever is passing through. A pure function of time, so the tape can go back.
import { cellRoom, drawBall, drawBlob, drawMan, drawStatue, ink, rnd, type Feed, type FeedCtx, type Mod } from './feeds'
import { LEAK, STAY, WALK, type Then, type Trip } from './night'

const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
const lerp = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k))
/** Doors of the corridor, by camera. The canteen is the opening on the right. */
export const DOOR: Record<number, number> = { 0: 0.12, 3: 0.31, 4: 0.5, 5: 0.69, 7: 0.97, 1: 0.03, 2: 0.97 }

/** Somebody small. x and foot in parts of the picture, tall in parts of its height. */
function person({ g, w, h, calm }: FeedCtx, x: number, foot: number, tall: number, o: { step?: number; cap?: boolean; bucket?: boolean; light?: boolean; wave?: boolean; back?: boolean } = {}) {
  const u = h * tall
  const s = calm ? 0.3 : Math.sin((o.step ?? 0) * 7) * (o.step === undefined ? 0 : 1)
  g.save()
  g.translate(w * x, h * foot)
  g.fillStyle = ink(20, 0.5)
  g.beginPath()
  g.ellipse(0, 0, u * 0.2, u * 0.03, 0, 0, 7)
  g.fill()
  g.lineCap = 'round'
  g.strokeStyle = ink(38)
  g.lineWidth = u * 0.1
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(d * u * 0.05, -u * 0.42)
    g.lineTo(d * u * (0.05 + s * 0.09 * d), -u * 0.03)
    g.stroke()
  }
  g.fillStyle = ink(o.cap ? 78 : 176)
  g.beginPath()
  g.moveTo(-u * 0.13, -u * 0.38)
  g.lineTo(-u * 0.16, -u * 0.72)
  g.quadraticCurveTo(0, -u * 0.84, u * 0.16, -u * 0.72)
  g.lineTo(u * 0.13, -u * 0.38)
  g.fill()
  g.strokeStyle = ink(o.cap ? 66 : 158)
  g.lineWidth = u * 0.075
  g.beginPath()
  g.moveTo(-u * 0.15, -u * 0.7)
  g.lineTo(-u * (0.2 - s * 0.05), -u * 0.44)
  g.moveTo(u * 0.15, -u * 0.7)
  if (o.wave) g.lineTo(u * 0.27, -u * (0.95 + (calm ? 0 : Math.sin((o.step ?? 0) * 5) * 0.03)))
  else g.lineTo(u * (0.2 + s * 0.05), -u * 0.44)
  g.stroke()
  g.fillStyle = ink(212)
  g.beginPath()
  g.arc(0, -u * 0.89, u * 0.095, 0, 7)
  g.fill()
  g.fillStyle = ink(o.cap ? 40 : 96)
  g.beginPath()
  g.arc(0, -u * 0.905, u * 0.1, Math.PI, 0)
  g.fill()
  if (o.cap) g.fillRect(-u * 0.13, -u * 0.915, u * 0.26, u * 0.028)
  if (o.bucket) {
    g.fillStyle = ink(230)
    g.beginPath()
    g.moveTo(-u * 0.31, -u * 0.36)
    g.lineTo(-u * 0.13, -u * 0.36)
    g.lineTo(-u * 0.16, -u * 0.18)
    g.lineTo(-u * 0.28, -u * 0.18)
    g.fill()
  }
  if (o.light) {
    const q = g.createRadialGradient(0, -u * 0.3, 0, 0, -u * 0.3, u * 1.1)
    q.addColorStop(0, ink(255, 0.5))
    q.addColorStop(1, ink(255, 0))
    g.fillStyle = q
    g.fillRect(-u * 1.1, -u * 1.4, u * 2.2, u * 2.2)
  }
  g.restore()
}

function corridor(c: FeedCtx, open: number[]) {
  const { g, w, h } = c
  g.fillStyle = ink(128)
  g.fillRect(0, 0, w, h)
  g.fillStyle = ink(96)
  g.fillRect(0, h * 0.5, w, h * 0.24)
  g.fillStyle = ink(56)
  g.fillRect(0, h * 0.49, w, h * 0.012)
  g.fillStyle = ink(62)
  g.fillRect(0, h * 0.74, w, h * 0.26)
  g.strokeStyle = ink(48)
  g.lineWidth = Math.max(1, h * 0.006)
  g.beginPath()
  for (let i = -3; i < 13; i++) {
    g.moveTo(w * (i / 10), h * 0.74)
    g.lineTo(w * ((i / 10 - 0.5) * 2 + 0.5), h)
  }
  g.stroke()
  for (const x of [0.2, 0.5, 0.8]) {
    g.fillStyle = ink(250)
    g.fillRect(w * (x - 0.06), h * 0.05, w * 0.12, h * 0.025)
    const q = g.createLinearGradient(0, h * 0.07, 0, h * 0.8)
    q.addColorStop(0, ink(255, 0.24))
    q.addColorStop(1, ink(255, 0))
    g.fillStyle = q
    g.beginPath()
    g.moveTo(w * (x - 0.06), h * 0.075)
    g.lineTo(w * (x + 0.06), h * 0.075)
    g.lineTo(w * (x + 0.13), h * 0.8)
    g.lineTo(w * (x - 0.13), h * 0.8)
    g.fill()
  }
  const dw = w * 0.062
  for (const cam of [0, 3, 4, 5]) {
    const x = w * DOOR[cam]
    g.fillStyle = ink(34)
    g.fillRect(x - dw * 1.1, h * 0.235, dw * 2.2, h * 0.505)
    g.fillStyle = ink(open.includes(cam) ? 10 : 150)
    g.fillRect(x - dw * 0.95, h * 0.26, dw * 1.9, h * 0.48)
    if (open.includes(cam)) {
      g.fillStyle = ink(170)
      g.beginPath()
      g.moveTo(x - dw * 0.95, h * 0.26)
      g.lineTo(x - dw * 0.45, h * 0.29)
      g.lineTo(x - dw * 0.45, h * 0.78)
      g.lineTo(x - dw * 0.95, h * 0.74)
      g.fill()
    } else {
      g.fillStyle = ink(60)
      g.fillRect(x + dw * 0.55, h * 0.49, dw * 0.16, h * 0.06)
    }
    g.fillStyle = ink(240)
    g.fillRect(x - dw * 0.5, h * 0.12, dw, h * 0.095)
    g.fillStyle = ink(18)
    g.font = `800 ${h * 0.085}px Archivo, sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(String(cam + 1), x, h * 0.171)
  }
  // the way to the canteen
  g.fillStyle = ink(226)
  g.fillRect(w * 0.94, h * 0.2, w * 0.06, h * 0.54)
  g.fillStyle = ink(240)
  g.fillRect(w * 0.8, h * 0.13, w * 0.1, h * 0.085)
  g.fillStyle = ink(18)
  g.fillText('8 →', w * 0.85, h * 0.175)
  g.textAlign = 'left'
}

function canteen(c: FeedCtx, cake: boolean) {
  const { g, w, h } = c
  cellRoom(c, 138, 92)
  g.fillStyle = ink(24)
  g.fillRect(w * 0.42, h * 0.2, w * 0.2, h * 0.17)
  g.fillStyle = ink(230)
  g.beginPath()
  g.arc(w * 0.57, h * 0.255, h * 0.03, 0, 7)
  g.fill()
  // coffee machine
  g.fillStyle = ink(60)
  g.fillRect(w * 0.66, h * 0.28, w * 0.09, h * 0.36)
  g.fillStyle = ink(200)
  g.fillRect(w * 0.675, h * 0.32, w * 0.06, h * 0.07)
  g.fillStyle = ink(20)
  g.fillRect(w * 0.68, h * 0.45, w * 0.05, h * 0.09)
  for (const [x, y, k] of [[0.3, 0.66, 0.75], [0.56, 0.8, 1.15]]) {
    g.fillStyle = ink(26, 0.4)
    g.beginPath()
    g.ellipse(w * x, h * (y + 0.13 * k), w * 0.11 * k, h * 0.03, 0, 0, 7)
    g.fill()
    g.fillStyle = ink(58)
    g.fillRect(w * x - w * 0.008, h * y, w * 0.016, h * 0.13 * k)
    g.fillStyle = ink(196)
    g.beginPath()
    g.ellipse(w * x, h * y, w * 0.13 * k, h * 0.045 * k, 0, 0, 7)
    g.fill()
  }
  if (cake) {
    g.fillStyle = ink(244)
    g.fillRect(w * 0.53, h * 0.7, w * 0.07, h * 0.075)
    g.fillStyle = ink(74)
    g.fillRect(w * 0.53, h * 0.7, w * 0.07, h * 0.022)
    g.fillStyle = ink(255)
    g.fillRect(w * 0.563, h * 0.66, w * 0.004, h * 0.04)
  }
}

export interface Look { t: number; then: Then[]; trips: Trip[] }
/** Draws camera `cam` (0 to 7) as it was at that moment. */
export function drawCam(base: Omit<FeedCtx, 't' | 'dt' | 'watched'>, cam: number, feeds: Feed[], k: Look) {
  const c: FeedCtx = { ...base, t: k.t, dt: 0, watched: false, quiet: true, mod: null }
  const { g, w, h } = c
  const of = (id: string) => k.then.find((x) => x.id === id && x.ct >= 0)
  /** Still wandering, or gone for good: got means it was taken back. */
  const loose = (id: string) => {
    const x = of(id)
    return x && x.over !== 'got' ? x : null
  }
  const T = c.calm ? 0 : k.t
  const ball = loose('ball')
  const broom = loose('broom')
  const statue = loose('statue')
  const slime = loose('slime')
  const farm = loose('farm')
  const coffin = loose('coffin')
  const trip = k.trips.find((x) => k.t >= x.from && k.t < x.from + WALK + STAY)
  const go = trip ? k.t - trip.from : 0

  // the coffin on screens that are not its own
  if (coffin && !coffin.over && cam !== 1 && LEAK.some(([x, at]) => x === cam && coffin.ct >= at)) {
    feeds[1].draw(c)
    if (!c.calm) for (let i = 0; i < 4; i++) {
      const y = h * ((rnd(i) + k.t * 0.05) % 1)
      g.fillStyle = ink(220, 0.12)
      g.fillRect(0, y, w, h * 0.03)
    }
    return
  }
  // the cable was pulled out: nothing comes from there until the morning
  if (cam === 1 && of('coffin')?.over === 'got' && (of('coffin')!.since > 0.4)) {
    g.fillStyle = '#050807'
    g.fillRect(0, 0, w, h)
    g.fillStyle = ink(120, 0.5)
    g.fillRect(w * 0.42, h * 0.5, w * 0.16, Math.max(1, h * 0.006))
    return
  }
  const also: Mod[] = []
  if (cam === 0 && statue && statue.ct >= 5) also.push({ kind: 'gone', lvl: 0 })
  if (cam === 2 && farm?.over) also.push({ kind: 'extra', lvl: 2 })
  if (cam === 4) {
    if (ball) also.push({ kind: 'gone', lvl: 1 })
    if (slime || statue?.over) also.push({ kind: 'gone', lvl: 0 })
  }
  if (cam < 6) feeds[cam].draw({ ...c, also, t: cam === 3 && ball && ball.ct > 31 && !ball.over ? k.t * 6 : k.t })

  if (cam === 0 && statue && statue.ct < 5) {
    g.fillStyle = `rgb(2 5 4 / ${0.45 + (c.calm ? 0 : Math.sin(k.t * 7) * 0.25)})`
    g.fillRect(0, 0, w, h)
  }
  if (cam === 1 && coffin && !coffin.over) {
    g.fillStyle = ink(230, 0.14 + (c.calm ? 0 : Math.sin(k.t * 5) * 0.06))
    for (let i = 0; i < 5; i++) g.fillRect(0, h * ((rnd(i) + T * 0.07) % 1), w, h * 0.045)
  }
  if (cam === 2 && farm && !farm.over) {
    const n = Math.min(4, Math.floor(farm.ct / 10))
    const [x, foot, m] = [[0.86, 0.555, 0.13], [0.66, 0.6, 0.25], [0.82, 0.7, 0.42], [0.55, 0.84, 0.68], [0.5, 1.3, 1.25]][n]
    drawMan(c, x, foot, h * m)
  }
  if (cam === 2 && trip?.cam === 2 && go > WALK) {
    g.fillStyle = ink(255, 0.4 * ease((go - WALK) * 3) * ease((WALK + STAY - go) * 2))
    g.fillRect(0, 0, w, h)
  }
  if (cam === 3 && ball) {
    if (ball.over) {
      // two came out, and one of them will not stop
      drawBall(c, 0.72, 0.87)
      drawBall(c, c.calm ? 0.55 : 0.5 + Math.sin(T * 0.7) * 0.2, 0.84 - (c.calm ? 0.3 : Math.abs(Math.sin(T * 3.1)) * 0.62))
    } else if (ball.ct >= 22 && ball.ct < 31) drawBall(c, lerp(0.95, 0.2, (ball.ct - 22) / 8), 0.84)
    else if (ball.ct >= 31) {
      g.fillStyle = ink(200, 0.75)
      g.fillRect(w * 0.16, h * 0.44, w * 0.08, h * 0.32)
    }
  }
  if (cam === 4) {
    if (ball && ball.ct < 5) drawBall(c, lerp(0.3, 1.05, ball.ct / 5), 0.86)
    if (slime && slime.ct < 7) drawBlob(c, w * lerp(0.62, 1.15, slime.ct / 7), h * 0.7, h * 0.13, T * 3)
    if (statue && statue.ct >= 28) {
      drawStatue(c, [0.45, 0.86, 0.6])
      if (statue.over && !slime) drawBlob(c, w * 0.45, h * 0.8, h * 0.16, T)
    }
  }
  if (cam === 5 && broom && broom.ct >= 33 && !broom.over) {
    const u = (broom.ct - 33) / 15
    if (u < 1) person(c, 0.5, lerp(0.98, 0.5, u), lerp(0.62, 0.12, ease(u)), { step: broom.ct * 0.7, bucket: true, light: true })
  }
  if (cam === 6) {
    const open: number[] = []
    const near = (x: number) => [0, 3, 4, 5].forEach((d) => Math.abs(DOOR[d] - x) < 0.045 && open.push(d))
    let bx = -1
    let px = -1
    let sx = -1
    if (ball && !ball.over && ball.ct >= 7 && ball.ct < 21) near((bx = lerp(DOOR[4], DOOR[3], (ball.ct - 8) / 12)))
    if (broom && !broom.over && broom.ct >= 11 && broom.ct < 32) {
      px = lerp(1.02, DOOR[5], (broom.ct - 11) / 12)
      if (broom.ct > 29) open.push(5)
    }
    if (slime && !slime.over && slime.ct >= 9 && slime.ct < 23) near((sx = lerp(DOOR[4], 1.04, (slime.ct - 9) / 13)))
    if (statue && statue.ct >= 6 && statue.ct < 12) open.push(0)
    let gx = -1
    if (trip && trip.cam !== 6 && trip.cam !== 2) {
      const to = DOOR[trip.cam]
      if (go < WALK) gx = lerp(trip.cam === 7 ? 0 : 1.03, to, go / (WALK - 0.4))
      else if (go > WALK + STAY - 1.5) gx = lerp(to, trip.cam === 7 ? 0 : 1.03, (go - WALK - STAY + 1.5) / 2.5)
      if (go < WALK) near(gx)
    }
    corridor(c, open)
    if (statue && !statue.over && statue.ct >= 6 && statue.ct < 27) drawStatue(c, [[0.19, 0.82, 0.5], [0.33, 0.87, 0.6], [0.43, 0.94, 0.74]][Math.floor((statue.ct - 6) / 7)])
    if (px >= 0) person(c, px, 0.84, 0.5, { step: broom!.ct < 23 ? broom!.ct : undefined, bucket: true })
    if (sx >= 0) drawBlob(c, w * sx, h * 0.77, h * 0.12, T * 3)
    if (bx >= 0) drawBall(c, bx, 0.8)
    if (gx >= 0) person(c, gx, 0.86, 0.52, { step: go, cap: true })
    if (trip?.cam === 6 && go > WALK - 3) person(c, lerp(1.05, 0.62, (go - WALK + 3) / 3), 0.92, 0.6, { step: go, cap: true, wave: go > WALK + 1 && trip.found === '-' })
  }
  if (cam === 7) {
    const eaten = !!slime && slime.ct >= 36
    canteen(c, !eaten)
    if (broom && !broom.over && broom.ct < 9) person(c, lerp(0.42, -0.06, (broom.ct - 1) / 8), 0.92, 0.56, { step: broom.ct, bucket: true })
    if (slime && slime.ct >= 24) {
      if (slime.over) {
        // coffee. All of it
        const q = c.calm ? 0.4 : Math.abs(Math.sin(T * 2.6))
        for (let i = 0; i < 7; i++) {
          g.fillStyle = ink(214, 0.8)
          g.beginPath()
          g.ellipse(w * (0.2 + rnd(i) * 0.6), h * (0.04 + rnd(i + 4) * 0.08), h * 0.035, h * 0.016, 0, 0, 7)
          g.fill()
        }
        drawBlob(c, w * (c.calm ? 0.5 : 0.5 + Math.sin(T * 1.3) * 0.28), h * (0.78 - q * 0.52), h * 0.15, T * 5, 1)
      } else drawBlob(c, w * lerp(-0.1, 0.55, (slime.ct - 24) / 10), h * lerp(0.86, 0.66, (slime.ct - 32) / 3), h * 0.14, T * 2)
    }
  }
  // the person on the round, where they were sent
  if (trip && cam === trip.cam && cam !== 2 && cam !== 6 && go >= WALK - 0.4) {
    const u = (go - WALK + 0.4) / (STAY + 0.4)
    person(c, cam === 5 ? 0.3 : lerp(1.05, 0.8, Math.min(1, u * 5) - Math.max(0, u * 5 - 4)), cam === 5 ? 1.02 : 0.95, 0.62, { step: go, cap: true, wave: trip.found === '-' && u > 0.3 && u < 0.8 })
  }
}
/** A face for the radio. */
export const NEI = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M8 64q0-22 24-22t24 22z" fill="#2f5d8a"/><path d="M25 36h14v11q-7 5-14 0z" fill="#8a5636"/><path d="M16 27q0-17 16-17t16 17q0 17-16 17T16 27z" fill="#a56c46"/><path d="M14 22q0-16 19-16t17 14L15 24z" fill="#1c3552"/><path d="M12 24q20-7 40-2l-1 4q-20-4-38 2z" fill="#10233a"/><circle cx="26" cy="29" r="2.4" fill="#1d1512"/><circle cx="38" cy="29" r="2.4" fill="#1d1512"/><path d="M27 37q5 4 10 0" stroke="#5e2f1c" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M52 34h8v18h-8z" fill="#1d1f22"/><path d="M58 34V22" stroke="#1d1f22" stroke-width="3" stroke-linecap="round"/></svg>'
