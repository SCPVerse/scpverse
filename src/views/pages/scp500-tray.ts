// SCP-500: the counter, seen from straight above. A tray, a spatula, a trough that takes five and then shuts its lip until
// the hand draws back, a tube that brings capsules, and the jar. Everything is measured in units: a pill is 10 in radius.
// The pills are discs that push each other. The spatula is moved in small steps, so that it never goes through anything.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { Time } from '../scene-time'

export const RAD = 10
const PITCH = 21.4
const LANE = 25
export const TROUGH = LANE + PITCH * 5 + 9
/** Nothing rests closer than this to the left wall: the spatula always fits behind. */
const SLOPE = 26
const BLADE = 52
const POT = { r: 41, l: 100 }
const CAR = { w: 128, h: 42 }
const rowY = (k: number) => 25 + k * PITCH + Math.floor(k / 2) * 6.5
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (k: number) => ((k = lim(k, 0, 1)), k * k * (3 - 2 * k))
const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}

type Where = 'floor' | 'slot' | 'car' | 'env' | 'hand'
interface Pill { id: number; x: number; y: number; vx: number; vy: number; z: number; a: number; at: Where; n: number; tw: Tween | null; wait: number }
interface Tween { t: number; dur: number; pts: [number, number][]; len: number[]; lift: number; ok?: () => void }
export type Mode = 'off' | 'push' | 'pick' | 'sweep' | 'loupe'
export interface Layout {
  W: number; H: number; u: number; x: number; y: number; fw: number; fh: number; tall: boolean
  pot: [number, number]; dir: number; car: [number, number]; env: [number, number]
}

export function layout(W: number, H: number): Layout {
  const tall = W < 900 || W / H < 1
  if (tall) {
    const top = H < 720 ? 122 : 138
    const u = Math.min(W / 378, (H - top - 12) / 512, 1.75)
    const fw = Math.min(W / u - 26 - TROUGH, 330)
    const fh = lim((H - top) / u - 92 - 128, 296, 372)
    const x = (W - (fw + TROUGH) * u) / 2
    const y = top + 92 * u + Math.max(0, H - top - (92 + fh + 128) * u) * 0.3
    return { W, H, u, x, y, fw, fh, tall, pot: [Math.min(74, fw * 0.4), fh + 78], dir: -Math.PI / 2, car: [fw + TROUGH / 2 - 10, -46], env: [fw - 62, -46] }
  }
  const book = bookWide(W)
  const fw = 310
  const fh = 300
  const u = Math.min((W - book - 84) / (fw + TROUGH + 146), (H - 186) / (fh + 98), 2)
  const x = 28 + 134 * u + Math.max(0, W - book - 84 - (fw + TROUGH + 146) * u) / 2
  const y = 74 + 92 * u + Math.max(0, H - 186 - (fh + 98) * u) * 0.4
  return { W, H, u, x, y, fw, fh, tall, pot: [-79, fh * 0.5], dir: 0, car: [fw + TROUGH / 2 - 10, -46], env: [fw - 74, -46] }
}
export const bookWide = (W: number) => lim(W * 0.28, 330, 412)

export interface Hooks {
  /** A row of five closed: how many pills lie in the trough now. */
  five(total: number): void
  /** The last loose pill of the tray is in the trough. */
  all(): void
  /** Something was put in the capsule or the envelope, or taken out of it. */
  held(n: number): void
  /** The spatula went over one more row of the trough. */
  row(k: number): void
}

export function makeTray(cv: HTMLCanvasElement, reduced: boolean, on: Hooks) {
  const g = cv.getContext('2d')!
  const tm = new Time()
  const still = document.createElement('canvas')
  let l = layout(1440, 900)
  let dpr = 1
  let pills: Pill[] = []
  let mode: Mode = 'off'
  let dirty = true
  let seed = 1

  // ------------------------------------------------ places
  const slot = (i: number): [number, number] => [l.fw + LANE + PITCH * (4 - (i % 5)) + PITCH / 2, rowY(Math.floor(i / 5))]
  const seat = (i: number, of: number): [number, number] => [l.car[0] - 6 + (i - (of - 1) / 2) * 20.6, l.car[1]]
  const inSlots = () => pills.filter((p) => p.at === 'slot')
  const loose = () => pills.filter((p) => p.at === 'floor')
  const held = () => pills.filter((p) => p.at === 'car' || p.at === 'env')

  // ------------------------------------------------ sounds of plastic: each one is asked for when it happens
  let lastTap = 0
  const tap = (v: number, f = 1900, pan = 0.1) => {
    const now = performance.now()
    if (now - lastTap < 22) return
    lastTap = now
    note({ f: f * (0.94 + Math.random() * 0.12), to: f * 0.6, type: 'triangle', dur: 0.028, vol: 0.05 * v, pan })
    hush({ f: f * 1.9, q: 2.2, dur: 0.018, vol: 0.09 * v, pan })
  }
  /** The fewer there are, the more air each one has to fall through: an almost empty jar is the loud one. */
  const rattle = (n: number, k = 1) => {
    const few = 1 - lim(n / 60, 0, 1)
    tap(k * mix(0.5, 1.7, few), mix(1050, 2300, few) * (0.85 + Math.random() * 0.3), l.tall ? 0 : -0.35)
  }

  // ------------------------------------------------ moving one pill along a line
  const send = (p: Pill, pts: [number, number][], o: { dur?: number; lift?: number; ok?: () => void; wait?: number } = {}) => {
    const all: [number, number][] = [[p.x, p.y], ...pts]
    const len = all.slice(1).map((q, i) => Math.hypot(q[0] - all[i][0], q[1] - all[i][1]))
    const sum = len.reduce((a, b) => a + b, 0)
    p.vx = p.vy = 0
    p.wait = (o.wait ?? 0) / 1000
    p.tw = { t: 0, dur: (reduced ? 0.01 : (o.dur ?? lim(sum / 1.15, 60, 420)) / 1000), pts: all, len, lift: o.lift ?? 0, ok: o.ok }
    dirty = true
  }
  const glide = (p: Pill, dt: number) => {
    if (p.wait > 0) return void (p.wait -= dt)
    const w = p.tw!
    w.t = Math.min(1, w.t + dt / w.dur)
    const sum = w.len.reduce((a, b) => a + b, 0) || 1
    let d = (w.lift ? smooth(w.t) : w.t) * sum
    let i = 0
    while (i < w.len.length - 1 && d > w.len[i]) d -= w.len[i++]
    const k = w.len[i] ? Math.min(1, d / w.len[i]) : 1
    const [a, b] = [w.pts[i], w.pts[i + 1]]
    const nx = mix(a[0], b[0], k)
    p.a += (nx - p.x) * 0.05
    p.x = nx
    p.y = mix(a[1], b[1], k)
    p.z = w.lift * Math.sin(w.t * Math.PI)
    if (w.t >= 1) {
      p.z = 0
      p.tw = null
      w.ok?.()
    }
  }

  // ------------------------------------------------ the spatula and the lip of the trough
  const blade = { x: 14, y: 150, tx: 14, ty: 150, up: 0, lifted: true, far: 0, near: 0, on: false, turn: 0 }
  let lip = false
  let lipK = 0
  let filled = 0
  let peak = 0
  const capture = (p: Pill) => {
    const i = filled++
    const [sx, sy] = slot(i)
    const lane = l.fw + LANE * 0.5 + 1
    p.at = 'slot'
    p.n = i
    send(p, [[lane, p.y], [lane, sy], [sx, sy]], { ok: () => tap(1, 1500 + (i % 5) * 170, 0.3) })
    if (i % 5 === 4) {
      lip = true
      peak = blade.tx
      const left = loose().length
      tm.also(tm.wait(reduced ? 30 : 230).then(() => {
        sfx('trinco', { vol: 0.32, rate: 1.7, pan: 0.3 })
        note({ f: 330, to: 250, type: 'triangle', dur: 0.07, vol: 0.09, pan: 0.3 })
        on.five(i + 1)
        if (!left) on.all()
      }))
    } else if (!loose().length) tm.also(tm.wait(reduced ? 40 : 520).then(() => on.all()))
  }
  const openLip = () => {
    if (!lip) return
    lip = false
    note({ f: 210, to: 260, type: 'triangle', dur: 0.05, vol: 0.05, pan: 0.3 })
  }

  /** The nearest point of the spatula: a straight edge with a short lip at each end. */
  const SEG: [number, number, number, number][] = [[0, -BLADE, 0, BLADE], [0, -BLADE, 8, -BLADE - 1], [0, BLADE, 8, BLADE + 1]]
  const touch = (p: Pill): [number, number, number] | null => {
    let best: [number, number, number] | null = null
    for (const s of SEG) {
      const [ax, ay, bx, by] = [blade.x + s[0], blade.y + s[1], blade.x + s[2], blade.y + s[3]]
      const [ex, ey] = [bx - ax, by - ay]
      const k = lim(((p.x - ax) * ex + (p.y - ay) * ey) / (ex * ex + ey * ey), 0, 1)
      let dx = p.x - (ax + ex * k)
      let dy = p.y - (ay + ey * k)
      let d = Math.hypot(dx, dy)
      if (d >= RAD + 2.4) continue
      if (d < 0.01) (dx = 1), (dy = 0), (d = 1)
      const over = RAD + 2.4 - d
      if (!best || over > best[2]) best = [dx / d, dy / d, over]
    }
    return best
  }
  const walls = (p: Pill) => {
    p.x = Math.max(p.x, SLOPE + RAD)
    p.y = lim(p.y, RAD + 3, l.fh - RAD - 3)
    if (p.x > l.fw - RAD && (lip || mode !== 'push')) p.x = l.fw - RAD
  }
  const solve = (ps: Pill[], down: boolean) => {
    for (let it = 0; it < 7; it++) {
      if (down)
        for (const p of ps) {
          const c = touch(p)
          if (c) (p.x += c[0] * c[2]), (p.y += c[1] * c[2])
        }
      for (let i = 0; i < ps.length; i++)
        for (let j = i + 1; j < ps.length; j++) {
          const [a, b] = [ps[i], ps[j]]
          let dx = b.x - a.x
          const dy = b.y - a.y
          const q = dx * dx + dy * dy
          if (q >= 4 * RAD * RAD) continue
          let d = Math.sqrt(q)
          if (d < 0.01) (dx = 0.1), (d = 0.1)
          const o = Math.min(2.2, (2 * RAD - d) / 2)
          a.x -= (dx / d) * o
          a.y -= (dy / d) * o
          b.x += (dx / d) * o
          b.y += (dy / d) * o
        }
      ps.forEach(walls)
    }
    if (!down) return
    // whatever could not get out of the way holds the spatula back, not the other way round
    let worst: [number, number, number] | null = null
    for (const p of ps) {
      const c = touch(p)
      if (c && c[2] > 0.5 && (!worst || c[2] > worst[2])) worst = c
    }
    if (worst) {
      blade.x -= worst[0] * worst[2]
      blade.y -= worst[1] * worst[2]
    }
  }
  /** How far the two closest pills are inside each other. */
  const squeeze = (ps: Pill[]) => {
    let most = 0
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        const [dx, dy] = [ps[j].x - ps[i].x, ps[j].y - ps[i].y]
        if (Math.abs(dx) < 2 * RAD && Math.abs(dy) < 2 * RAD) most = Math.max(most, 2 * RAD - Math.hypot(dx, dy))
      }
    return most
  }
  const push = (dt: number) => {
    const ps = pills.filter((p) => p.at === 'floor' && !p.tw)
    const was = ps.map((p) => [p.x, p.y])
    for (const p of ps) {
      p.x += p.vx * dt
      p.y += p.vy * dt
    }
    const hand = blade.on || blade.up < 1
    const [dx, dy] = [blade.tx - blade.x, blade.ty - blade.y]
    const dist = Math.hypot(dx, dy)
    const n = hand ? lim(Math.ceil(dist / 4), 1, 70) : 1
    const go = hand && dist ? Math.min(1, 280 / dist) : 0
    const x0 = blade.x
    let tight = 0
    for (let i = 0; i < n; i++) {
      const [x1, y1] = [blade.x, blade.y]
      if (go) {
        // each step aims again: a spatula that was held back slides round, and never jumps over
        const [ex, ey] = [blade.tx - blade.x, blade.ty - blade.y]
        const e = Math.hypot(ex, ey)
        const s = Math.min(e, 4)
        if (e) (blade.x += (ex / e) * s), (blade.y += (ey / e) * s)
      }
      const down = hand && blade.on && !blade.lifted
      solve(ps, down)
      // a crowd against a shut lip does not get any smaller: the spatula stops there
      const jam = down && go ? squeeze(ps) : 0
      if (jam > 1.6 && jam > tight) {
        blade.x = x1
        blade.y = y1
        solve(ps, true)
      }
      tight = jam
      if (!lip && mode === 'push') for (const p of ps) if (p.at === 'floor' && p.x > l.fw - 3 && !lip) capture(p)
      // the lip has just come up: nobody stays halfway
      if (lip) for (const p of ps) if (p.at === 'floor') p.x = Math.min(p.x, l.fw - RAD)
    }
    if (hand && Math.abs(blade.x - x0) + Math.abs(dy) > 0.2) dirty = true
    if (lip && (blade.tx < peak - 9 || blade.lifted)) openLip()
    peak = Math.max(peak, blade.tx)
    let hit = 0
    ps.forEach((p, i) => {
      if (p.at !== 'floor') return
      const [mx, my] = [p.x - was[i][0], p.y - was[i][1]]
      const v = Math.hypot(mx, my) / Math.max(dt, 0.004)
      hit = Math.max(hit, Math.abs(v - Math.hypot(p.vx, p.vy)))
      const keep = Math.exp(-dt * 13)
      p.vx = lim((mx / dt) * keep, -420, 420)
      p.vy = lim((my / dt) * keep, -420, 420)
      if (Math.hypot(p.vx, p.vy) < 7) p.vx = p.vy = 0
      p.a += mx * 0.035 + my * 0.02
      if (Math.abs(mx) + Math.abs(my) > 0.02) dirty = true
    })
    if (hit > 130 && performance.now() - lastTap > 45 + Math.random() * 50) tap(lim(hit / 900, 0.12, 0.6), 1500 + Math.random() * 500, -0.05)
    const want = blade.lifted || !blade.on ? 1 : 0
    if (blade.up !== want) {
      blade.up = want > blade.up ? Math.min(1, blade.up + dt * 9) : Math.max(0, blade.up - dt * 14)
      dirty = true
    }
  }

  // ------------------------------------------------ the jar
  const pot = { tilt: 0, lid: 0, inside: 0, out: 0, x: 0, there: true }
  const mouth = (t = pot.tilt): [number, number] => [l.pot[0] + Math.cos(l.dir) * POT.l * Math.sin(t), l.pot[1] + Math.sin(l.dir) * POT.l * Math.sin(t)]
  const drop = () => {
    if (!pot.inside) return
    pot.inside--
    const i = pot.out++
    const m = mouth()
    const far = reduced ? 0 : l.tall ? mix(66, 210, rnd(seed + i)) : mix(80, 236, rnd(seed + i))
    const side = (rnd(seed + i * 3 + 9) - 0.5) * (l.tall ? Math.min(150, l.fw - 70) : 210)
    let [x, y] = l.tall ? [lim(m[0] + 34 + side, SLOPE + RAD, l.fw - 24), lim(m[1] - far + 40, 18, l.fh - 18)] : [lim(m[0] + far - 8, SLOPE + RAD, l.fw - 24), lim(l.pot[1] + side, 18, l.fh - 18)]
    if (reduced) {
      // straight into rows of ten, nothing rolls
      const c = i % 10
      const k = Math.floor(i / 10)
      ;[x, y] = l.tall ? [l.fw - 20 - k * 27, 30 + c * 25 + (c > 4 ? 8 : 0)] : [l.fw - 40 - k * 40, 30 + c * 25 + (c > 4 ? 8 : 0)]
    }
    const p: Pill = { id: seed * 100 + i, x: m[0], y: m[1], vx: 0, vy: 0, z: 0, a: rnd(i + seed) * 6, at: 'floor', n: -1, tw: null, wait: 0 }
    pills.push(p)
    send(p, [[x, y]], { dur: 170 + far * 0.7, lift: 9, ok: () => {
      const [cx, cy] = [Math.cos(l.dir), Math.sin(l.dir)]
      p.vx = cx * 130 + (rnd(i * 7 + seed) - 0.5) * 120
      p.vy = cy * 130 + (rnd(i * 5 + seed) - 0.5) * 120
      if (reduced) p.vx = p.vy = 0
      tap(0.5, 1300 + rnd(i) * 900, -0.1)
    } })
  }
  const FALL = 1.02 // radians: from here on they start to come out
  const spill = (k: number) => {
    // how many are out depends only on how far the jar leans
    const want = Math.round(potful * smooth((k - FALL) / (1.5 - FALL)))
    while (pot.out < want && pot.inside) drop()
  }
  let potful = 0
  let shaking = false
  /** The jar leans as far as it is asked to; at the end of it everything is on the tray. */
  const lean = (t: number) => {
    const was = pot.tilt
    pot.tilt = lim(t, 0, 1.5)
    if (Math.abs(pot.tilt - was) > 0.03 && pot.tilt < FALL + 0.2 && Math.random() < 0.3) rattle(potful, 0.6)
    if (pot.lid > 0.5) spill(pot.tilt)
    dirty = true
  }
  const calmDown = () => tm.frames(() => !pills.some((p) => p.at === 'floor' && (p.tw || p.vx || p.vy)))

  // ------------------------------------------------ the tube
  const car = { k: 0, open: 0, parcel: 0, empty: false, shown: false }
  const env = { k: 0 }
  let target: 'car' | 'env' = 'car'
  let most = 99
  let group = 1
  const whoosh = async (inn: boolean) => {
    hush({ f: inn ? 380 : 900, to: inn ? 1300 : 260, q: 0.8, dur: 0.62, vol: 0.13, attack: inn ? 0.3 : 0.03, pan: 0.5 })
    await tm.wait(reduced ? 60 : 420)
  }

  // ------------------------------------------------ hands
  const at = (e: { clientX: number; clientY: number }): [number, number] => {
    const b = cv.getBoundingClientRect()
    return [(e.clientX - b.left - l.x) / l.u, (e.clientY - b.top - l.y) / l.u]
  }
  let grab: { id: number; dx: number; dy: number; kind: 'blade' | 'pill' | 'sweep' | 'loupe'; x0: number; y0: number; moved: boolean; p: Pill[] } | null = null
  let hot: Pill | null = null
  const nearest = (x: number, y: number, max: number, w: Where = 'slot') => {
    let b: Pill | null = null
    let d = max
    for (const p of pills) {
      if (p.at !== w || p.tw) continue
      const q = Math.hypot(p.x - x, p.y - y)
      if (q < d) (d = q), (b = p)
    }
    return b
  }
  const loupe = { x: 110, y: 150, k: 0, auto: false }
  const down = (e: PointerEvent) => {
    if (grab) return
    const [x, y] = at(e)
    const finger = e.pointerType !== 'mouse'
    if (mode === 'push') {
      if (reduced) {
        grab = { id: e.pointerId, dx: 0, dy: 0, kind: 'blade', x0: x, y0: y, moved: false, p: [] }
        return
      }
      // taken by the handle it stays where it is; touched anywhere else, it comes to the hand
      const hold = Math.abs(x - blade.x + 24) < 42 && Math.abs(y - blade.y) < 20
      grab = { id: e.pointerId, dx: hold ? blade.x - x : finger ? 17 : 13, dy: hold ? blade.y - y : 0, kind: 'blade', x0: x, y0: y, moved: false, p: [] }
      if (!hold) {
        blade.up = 1
        blade.x = lim(x + grab.dx, 8, l.fw - 9)
        blade.y = lim(y, BLADE + 5, l.fh - BLADE - 5)
      }
      blade.on = true
      blade.lifted = false
      blade.far = blade.near = blade.x
      aim(x, y)
    } else if (mode === 'pick' || mode === 'loupe') {
      if (mode === 'loupe' && Math.hypot(x - loupe.x, y - loupe.y) < 46) {
        loupe.auto = false
        grab = { id: e.pointerId, dx: loupe.x - x, dy: loupe.y - y, kind: 'loupe', x0: x, y0: y, moved: false, p: [] }
        return
      }
      // a pill is smaller than a finger: the closest one answers
      const p = (y < -8 ? nearest(x, y, 40, target) : null) ?? (x > l.fw - 6 ? nearest(x, y, 34) : null)
      if (!p) return
      const from = p.at
      let ps = [p]
      if (from === 'slot' && group > 1) {
        const k = Math.floor(p.n / 5)
        const row = inSlots().filter((q) => Math.floor(q.n / 5) === k)
        if (row.length === group) ps = row
      }
      if (from === 'slot' && held().length + ps.length > most) return void refuse?.()
      ps.forEach((q) => (q.at = 'hand'))
      grab = { id: e.pointerId, dx: p.x - x, dy: p.y - y, kind: 'pill', x0: x, y0: y, moved: false, p: ps }
      home0 = from
      tap(0.5, 1700, 0.3)
    } else if (mode === 'sweep') grab = { id: e.pointerId, dx: 0, dy: blade.y - y, kind: 'sweep', x0: x, y0: y, moved: false, p: [] }
    dirty = true
  }
  let home0: Where = 'slot'
  let refuse: (() => void) | null = null
  const aim = (x: number, y: number) => {
    blade.tx = lim(x + (grab?.dx ?? 0), 6, l.fw - 9)
    blade.ty = lim(y + (grab?.dy ?? 0), BLADE + 5, l.fh - BLADE - 5)
    // drawn back, it is lifted and passes over; pushed on, it comes down again
    if (blade.lifted) {
      blade.near = Math.min(blade.near, blade.tx)
      if (blade.tx > blade.near + 3) (blade.lifted = false), (blade.far = blade.tx)
    } else {
      blade.far = Math.max(blade.far, blade.tx)
      if (blade.tx < blade.far - 4) (blade.lifted = true), (blade.near = blade.tx)
    }
    dirty = true
  }
  const move = (e: PointerEvent) => {
    const [x, y] = at(e)
    if (!grab || grab.id !== e.pointerId) {
      if (e.pointerType === 'mouse' && (mode === 'pick' || mode === 'loupe')) {
        const h = x > l.fw - 6 ? nearest(x, y, 26) : null
        if (h !== hot) (hot = h), (dirty = true)
      }
      return
    }
    if (Math.hypot(x - grab.x0, y - grab.y0) > 5) grab.moved = true
    if (grab.kind === 'blade') {
      if (!reduced) return aim(x, y)
      // calm: one push of the hand, one row
      if (x - grab.x0 > 26) (grab.x0 = x), stroke()
      else if (x < grab.x0) grab.x0 = x
    } else if (grab.kind === 'pill') {
      const lead = grab.p[0]
      const [nx, ny] = [x + grab.dx, y + grab.dy]
      const [mx, my] = [nx - lead.x, ny - lead.y]
      for (const p of grab.p) (p.x += mx), (p.y += my), (p.z = 5)
    } else if (grab.kind === 'loupe') {
      loupe.x = lim(x + grab.dx, 10, l.fw + TROUGH - 10)
      loupe.y = lim(y + grab.dy, 0, l.fh)
    } else sweepTo(y + grab.dy)
    dirty = true
  }
  const up = (e: PointerEvent) => {
    if (!grab || grab.id !== e.pointerId) return
    const w = grab
    grab = null
    if (w.kind === 'blade') {
      blade.on = false
      if (reduced && !w.moved) stroke()
      openLip()
    } else if (w.kind === 'pill') {
      const p = w.p[0]
      const out = home0 !== 'slot'
      const over = p.y < 2 || (p.y < 30 && p.x < l.fw)
      // a tap sends it across; a drag lands where it was let go
      if (w.moved ? over : !out) w.p.forEach((q) => settle(q))
      else w.p.forEach((q) => backTo(q))
      on.held(held().length)
    } else if (w.kind === 'loupe' && !w.moved) tm.also(pass())
    dirty = true
  }
  const settle = (p: Pill) => {
    p.at = target
    p.n = -1
    line()
  }
  /** What is in the capsule lies side by side. In the envelope it is only dropped. */
  const line = () => {
    const h = held()
    h.forEach((p, i) => send(p, [target === 'car' ? seat(i, Math.max(h.length, 1)) : [l.env[0], l.env[1] - 6]], { dur: 190, lift: 8, ok: () => i === h.length - 1 && tap(0.8, 1200, 0.4) }))
  }
  const holes = () => {
    const used = new Set(inSlots().map((p) => p.n))
    const o: number[] = []
    for (let i = 0; o.length < 12 && i < 60; i++) if (!used.has(i)) o.push(i)
    return o
  }
  const backTo = (p: Pill) => {
    p.at = 'slot'
    p.n = holes()[0]
    send(p, [slot(p.n)], { dur: 230, lift: 10, ok: () => tap(0.7, 1600, 0.3) })
    if (held().length) line()
  }
  /** The rows close up: the last ones fill the gaps. */
  const close = async () => {
    const s = inSlots().sort((a, b) => a.n - b.n)
    filled = s.length
    let gap = 0
    const free = Array.from({ length: s.length }, (_, i) => i).filter((i) => !s.some((p) => p.n === i))
    for (const p of s.filter((q) => q.n >= s.length)) {
      p.n = free[gap++]
      send(p, [slot(p.n)], { dur: 300, lift: 12, wait: gap * 60, ok: () => tap(0.7, 1500, 0.3) })
    }
    await tm.wait(reduced ? 30 : gap ? 420 + gap * 60 : 60)
  }

  // ------------------------------------------------ five at once, for the keyboard and for calm mode
  let busy = false
  const stroke = () => {
    if (mode !== 'push' || busy) return
    const ps = loose().sort((a, b) => b.x - a.x).slice(0, 5 - (filled % 5))
    if (!ps.length || ps.some((p) => p.tw)) return
    busy = true
    lip = false
    const y = ps.reduce((a, p) => a + p.y, 0) / ps.length
    blade.on = false
    blade.lifted = false
    const x0 = Math.min(...ps.map((p) => p.x)) - 14
    blade.y = blade.ty = lim(y, BLADE + 5, l.fh - BLADE - 5)
    ps.sort((a, b) => a.y - b.y)
    const top = lim(y - ((ps.length - 1) / 2) * PITCH, 16, l.fh - 16 - (ps.length - 1) * PITCH)
    // first they line up in front of the spatula, then they all go in together
    ps.forEach((p, i) => send(p, [[l.fw - 16, top + i * PITCH]], { dur: 260, lift: 3, ok: () => capture(p) }))
    tm.also(tm.frames((dt) => {
      blade.up = 0
      strokeT = Math.min(1, strokeT + dt / 0.26)
      blade.x = blade.tx = mix(x0, l.fw - 30, smooth(strokeT))
      dirty = true
      return strokeT >= 1 || reduced
    }).then(async () => {
      strokeT = 0
      await tm.wait(reduced ? 20 : 150)
      blade.lifted = true
      blade.up = 1
      lip = false
      busy = false
      dirty = true
    }))
  }
  let strokeT = 0
  /** The other way round: the last row goes back to the tray. */
  const unstroke = () => {
    if (mode !== 'push' || busy || !filled) return
    const n = filled % 5 || 5
    const s = inSlots().sort((a, b) => b.n - a.n).slice(0, n)
    if (s.some((p) => p.tw)) return
    filled -= n
    s.forEach((p, i) => {
      p.at = 'floor'
      p.n = -1
      send(p, [[l.fw - 34 - (i % 2) * 22, lim(l.fh * 0.5 + (i - 2) * 24, 20, l.fh - 20)]], { dur: 300, lift: 14, ok: () => tap(0.6, 1300) })
    })
  }

  // ------------------------------------------------ over the rows, one click for each: counting again
  let swept = 0
  const sweepTo = (y: number) => {
    const rows = Math.ceil(filled / 5)
    blade.y = lim(y, 4, rowY(rows - 1) + 16)
    while (swept < rows && blade.y > rowY(swept) + 3) {
      swept++
      sfx('trinco', { vol: 0.2, rate: 2, pan: 0.3 })
      tap(1, 1500 + swept * 60, 0.3)
      on.row(swept)
    }
    dirty = true
  }
  let going = false
  const sweepOne = () => {
    if (mode !== 'sweep' || going) return
    going = true
    const to = rowY(swept) + 8
    const from = blade.y
    let k = 0
    tm.also(tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.2))), sweepTo(mix(from, to, k)), k >= 1)).then(() => void (going = false)))
  }
  /** The magnifier goes over the rows by itself. */
  const pass = async () => {
    if (loupe.auto) return
    loupe.auto = true
    const [x0, y0] = [loupe.x, loupe.y]
    const pts: [number, number][] = [[l.fw + 60, rowY(1)], [l.fw + 110, rowY(4)], [l.fw + 56, rowY(6)], [l.fw + 100, rowY(9)], [x0, y0]]
    for (const [i, q] of pts.entries()) {
      const [ax, ay] = [loupe.x, loupe.y]
      let k = 0
      await tm.frames((dt) => {
        if (!loupe.auto) return true
        k = Math.min(1, k + dt / (reduced ? 0.02 : 0.7))
        loupe.x = mix(ax, q[0], smooth(k))
        loupe.y = mix(ay, q[1], smooth(k))
        dirty = true
        return k >= 1
      })
      if (!loupe.auto) return
      if (i < 4) await tm.wait(420)
    }
    loupe.auto = false
  }

  // ------------------------------------------------ drawing
  const box = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, f: string | CanvasGradient) => {
    c.fillStyle = f
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const lin = (c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, ...s: [number, string][]) => {
    const q = c.createLinearGradient(x0, y0, x1, y1)
    s.forEach(([k, v]) => q.addColorStop(k, v))
    return q
  }
  /** Everything that never moves. */
  const paintStill = () => {
    const c = still.getContext('2d')!
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, still.width, still.height)
    c.setTransform(dpr * l.u, 0, 0, dpr * l.u, dpr * l.x, dpr * l.y)
    const [w, h] = [l.fw + TROUGH, l.fh]
    // the tube along the counter
    const px = l.car[0] + CAR.w / 2 - 8
    const far = (l.W - l.x) / l.u + 4
    c.fillStyle = 'rgb(30 52 62 / .2)'
    c.fillRect(px + 4, l.car[1] - 22, far - px, 56)
    c.fillStyle = lin(c, 0, l.car[1] - 27, 0, l.car[1] + 27, [0, '#8fa3ac'], [0.22, '#e9f0f2'], [0.5, '#b6c6cc'], [1, '#6f848e'])
    c.fillRect(px, l.car[1] - 27, far - px, 54)
    c.fillStyle = lin(c, 0, l.car[1] - 31, 0, l.car[1] + 31, [0, '#738892'], [0.25, '#d5e0e3'], [1, '#566c77'])
    c.fillRect(px, l.car[1] - 31, 9, 62)
    c.fillStyle = '#22363f'
    c.fillRect(px - 1.5, l.car[1] - 26, 3, 52)
    // the rest of the counter where the capsule stops
    box(c, l.car[0] - CAR.w / 2 - 6, l.car[1] - 26, CAR.w - 2, 52, 12, 'rgb(34 60 70 / .13)')
    // the tray: a shadow, the rim, the floor
    c.save()
    c.shadowColor = 'rgb(20 42 52 / .38)'
    c.shadowBlur = 26 * dpr
    c.shadowOffsetY = 9 * dpr
    box(c, -9, -9, w + 18, h + 18, 13, '#f3f7f7')
    c.restore()
    box(c, -9, -9, w + 18, h + 18, 13, lin(c, 0, -9, w, h, [0, '#ffffff'], [0.6, '#edf3f3'], [1, '#d3dfe1']))
    box(c, 0, 0, w, h, 6, lin(c, 0, 0, w * 0.5, h, [0, '#d2dee1'], [1, '#e4ecec']))
    box(c, 3, 3.5, w - 4, h - 5, 5, lin(c, 0, 0, w, h, [0, '#e7eeee'], [1, '#dde7e8']))
    // the slope behind the spatula
    c.fillStyle = lin(c, 0, 0, SLOPE, 0, [0, '#ccd9dc'], [1, '#e6eded'])
    c.fillRect(3, 3.5, SLOPE - 5, h - 7)
    // the trough
    c.fillStyle = lin(c, l.fw, 0, l.fw + TROUGH, 0, [0, '#a9bcc2'], [0.12, '#bdccd1'], [1, '#c9d6d9'])
    c.beginPath()
    c.roundRect(l.fw, 0, TROUGH, h, [0, 6, 6, 0])
    c.fill()
    c.fillStyle = 'rgb(28 54 64 / .18)'
    c.fillRect(l.fw, 0, TROUGH, 4)
    c.fillStyle = 'rgb(28 54 64 / .10)'
    c.fillRect(l.fw + LANE - 1, 4, 1.4, h - 8)
    for (let k = 0; k < 11; k++) {
      for (let i = 0; i < 5; i++) {
        const [x, y] = slot(k * 5 + i)
        c.fillStyle = 'rgb(30 58 68 / .13)'
        c.beginPath()
        c.arc(x, y, RAD - 0.6, 0, 7)
        c.fill()
        c.fillStyle = 'rgb(255 255 255 / .28)'
        c.beginPath()
        c.arc(x, y + 1.1, RAD - 2.2, 0, 7)
        c.fill()
      }
      // a mark for every ten
      if (k % 2 && k < 10) {
        c.fillStyle = 'rgb(28 54 64 / .34)'
        c.fillRect(l.fw + LANE + 1, rowY(k) + PITCH / 2 + 2.4, PITCH * 5 - 2, 1.5)
      }
    }
  }
  const sprite = document.createElement('canvas')
  const paintSprite = () => {
    const s = Math.ceil(RAD * 2.6 * l.u * dpr * (l.tall ? 1.3 : 1.2))
    sprite.width = sprite.height = s
    const c = sprite.getContext('2d')!
    c.scale(s / 26, s / 26)
    c.translate(13, 13)
    const q = c.createRadialGradient(-3, -4, 1, 0, 0, 10)
    q.addColorStop(0, '#f8606a')
    q.addColorStop(0.45, '#e02c3c')
    q.addColorStop(0.8, '#c91d2f')
    q.addColorStop(1, '#98101f')
    c.fillStyle = q
    c.beginPath()
    c.arc(0, 0, 10, 0, 7)
    c.fill()
    c.strokeStyle = 'rgb(255 190 190 / .55)'
    c.lineWidth = 0.9
    c.beginPath()
    c.arc(0, 0, 8.1, 3.5, 5.3)
    c.stroke()
  }
  const drawPill = (c: CanvasRenderingContext2D, p: { x: number; y: number; z: number; a: number }, k = 1, mark = false) => {
    const s = (1 + p.z * 0.014) * k
    const z = p.z
    c.fillStyle = `rgb(26 44 54 / ${0.32 - Math.min(0.14, z * 0.008)})`
    c.beginPath()
    c.ellipse(p.x + 1.4 + z * 0.35, p.y + 2 + z * 0.7, 10 * s, 9.8 * s, 0, 0, 7)
    c.fill()
    c.drawImage(sprite, p.x - 13 * s, p.y - 13 * s - z * 0.3, 26 * s, 26 * s)
    // the line across the middle, turned the way the pill lies
    const [cx, sy] = [Math.cos(p.a) * 7.6 * s, Math.sin(p.a) * 7.6 * s]
    const y = p.y - z * 0.3
    c.lineWidth = 1.5
    c.lineCap = 'round'
    c.strokeStyle = 'rgb(116 8 22 / .62)'
    c.beginPath()
    c.moveTo(p.x - cx, y - sy)
    c.lineTo(p.x + cx, y + sy)
    c.stroke()
    if (mark) {
      c.strokeStyle = '#16323c'
      c.lineWidth = 2
      c.beginPath()
      c.arc(p.x, y, 12.4, 0, 7)
      c.stroke()
    }
  }
  const drawBlade = (vertical = true) => {
    const z = vertical ? blade.up * 10 : 7
    g.save()
    g.translate(blade.x, blade.y)
    if (!vertical) g.rotate(Math.PI / 2)
    const body = (sh: boolean) => {
      g.beginPath()
      g.roundRect(-3, -BLADE - 2, 5.4, BLADE * 2 + 4, 2.4)
      g.roundRect(-1, -BLADE - 3.4, 10, 4.6, 2.2)
      g.roundRect(-1, BLADE - 1.2, 10, 4.6, 2.2)
      g.moveTo(-2, -BLADE * 0.72)
      g.quadraticCurveTo(-20, -9, -34, -7)
      g.lineTo(-34, 7)
      g.quadraticCurveTo(-20, 9, -2, BLADE * 0.72)
      g.closePath()
      if (sh) return g.fill()
      g.fill()
      g.strokeStyle = 'rgb(44 74 86 / .45)'
      g.lineWidth = 0.9
      g.stroke()
    }
    g.save()
    // the light does not turn with the hand
    if (vertical) g.translate(2 + z * 0.5, 3 + z)
    else g.translate(3 + z, -2 - z * 0.5)
    g.fillStyle = `rgb(24 44 54 / ${0.3 - blade.up * 0.14})`
    body(true)
    g.beginPath()
    g.roundRect(-92, -7, 62, 14, 7)
    g.fill()
    g.restore()
    g.translate(0, -z * 0.4)
    g.fillStyle = lin(g, -36, 0, 6, 0, [0, '#c3d3d8'], [0.7, '#f4fafa'], [1, '#aebfc5'])
    body(false)
    box(g, -92, -7, 62, 14, 7, lin(g, 0, -7, 0, 7, [0, '#44616c'], [0.35, '#2b4651'], [1, '#152b34']))
    g.fillStyle = 'rgb(255 255 255 / .22)'
    g.fillRect(-84, -4.4, 46, 1.6)
    g.restore()
  }
  const drawPot = () => {
    if (!pot.there) return
    const [bx, by] = [l.pot[0] + pot.x, l.pot[1]]
    const t = pot.tilt
    const [s, k] = [Math.sin(t), Math.max(0, Math.cos(t))]
    const m = POT.l * s
    const R = POT.r
    g.save()
    g.translate(bx, by)
    g.rotate(l.dir)
    // the shadow grows as it lies down
    g.fillStyle = 'rgb(22 42 52 / .26)'
    g.beginPath()
    g.roundRect(-R * mix(1, 0.55, s) + 3, -R + 8, m + R * mix(2, 0.6, s) + 2, R * 2 - 2, R * mix(1, 0.25, s))
    g.fill()
    // the body, seen from the side as it goes down
    if (s > 0.02) {
      g.beginPath()
      g.ellipse(0, 0, R * Math.max(k, 0.2), R, 0, Math.PI / 2, Math.PI * 1.5)
      g.lineTo(m - 8 * s, -R)
      g.quadraticCurveTo(m - 2 * s, -R, m - 1, -R * 0.93)
      g.lineTo(m - 1, R * 0.93)
      g.quadraticCurveTo(m - 2 * s, R, m - 8 * s, R)
      g.closePath()
      g.save()
      g.fillStyle = lin(g, 0, -R, 0, R, [0, '#c9d6da'], [0.2, '#ffffff'], [0.55, '#eaf1f1'], [1, '#b3c4c9'])
      g.fill()
      g.clip()
      // what is still inside shows through the plastic, and goes where the mouth is
      const n = pot.inside
      g.globalAlpha = 0.5
      for (let i = 0; i < n; i++) {
        const x = m - 12 - rnd(i * 2.3) * Math.min(m - 12, 12 + n * 1.7)
        drawPill(g, { x, y: (rnd(i * 5.1 + 2) - 0.5) * R * 1.6, z: 0, a: i })
      }
      g.globalAlpha = 0.5
      g.fillStyle = lin(g, 0, -R, 0, R, [0, '#b9c9ce'], [0.2, '#ffffff'], [0.6, '#eaf1f1'], [1, '#a5b8be'])
      g.fillRect(-R, -R, m + R * 2, R * 2)
      g.globalAlpha = 1
      g.fillStyle = 'rgb(255 255 255 / .92)'
      g.fillRect(m * 0.2, -R, m * 0.42, R * 2)
      g.fillStyle = '#1b3640'
      if (m > 46) {
        g.save()
        g.translate(m * 0.41, 0)
        g.rotate(Math.PI / 2)
        g.font = `800 ${23}px 'Sofia Sans Extra Condensed'`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.scale(1, m / POT.l)
        g.fillText('SCP-500', 0, 1)
        g.restore()
      }
      g.restore()
      g.strokeStyle = 'rgb(56 84 96 / .4)'
      g.lineWidth = 1
      g.stroke()
    }
    // the mouth, with what can be seen through it
    if (k > 0.03) {
      g.save()
      g.translate(m, 0)
      g.scale(k, 1)
      g.fillStyle = lin(g, -R, -R, R, R, [0, '#ffffff'], [0.5, '#e8efef'], [1, '#b4c5ca'])
      g.beginPath()
      g.arc(0, 0, R, 0, 7)
      g.fill()
      g.strokeStyle = 'rgb(56 84 96 / .35)'
      g.lineWidth = 1
      g.stroke()
      g.beginPath()
      g.arc(0, 0, R - 6, 0, 7)
      g.fillStyle = '#8ea3aa'
      g.fill()
      g.clip()
      const n = pot.inside
      const deep = lim(n / 54, 0, 1)
      for (let i = 0; i < Math.min(n, 26); i++) {
        const r = Math.sqrt(rnd(i * 3.7 + 1)) * (R - 13)
        const a = i * 2.4
        drawPill(g, { x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0, a: i * 1.7 }, mix(0.82, 0.95, deep))
      }
      g.fillStyle = `rgb(20 40 50 / ${mix(0.5, 0.12, deep)})`
      g.fillRect(-R, -R, R * 2, R * 2)
      g.strokeStyle = 'rgb(16 36 46 / .4)'
      g.lineWidth = 7
      g.beginPath()
      g.arc(-2, -3, R - 5, 2.8, 5.4)
      g.stroke()
      g.restore()
    }
    g.restore()
    // the lid turns, then goes to one side
    const lx = bx - (l.tall ? 0 : 1) * pot.lid * 6 + (l.tall ? pot.lid * 88 : 0)
    const ly = by + (l.tall ? pot.lid * 6 : pot.lid * 92)
    const z = Math.sin(pot.lid * Math.PI) * 10
    g.fillStyle = 'rgb(22 42 52 / .28)'
    g.beginPath()
    g.arc(lx + 3 + z * 0.4, ly + 5 + z, R + 3, 0, 7)
    g.fill()
    g.save()
    g.translate(lx, ly - z * 0.4)
    g.rotate(pot.lid * -2.4)
    g.fillStyle = lin(g, -R, -R, R, R, [0, '#ffffff'], [0.55, '#e3ebec'], [1, '#a9bcc2'])
    g.beginPath()
    for (let i = 0; i <= 88; i++) {
      const a = (i / 88) * Math.PI * 2
      const r = R + (i % 2 ? 1.4 : 3.6)
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    g.fill()
    g.strokeStyle = 'rgb(56 84 96 / .28)'
    g.lineWidth = 1
    g.beginPath()
    g.arc(0, 0, R - 5, 0, 7)
    g.stroke()
    g.fillStyle = '#1b3640'
    g.font = "800 34px 'Sofia Sans Extra Condensed'"
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('500', 0, 2)
    g.restore()
  }
  const drawCar = () => {
    if (car.k <= 0) return
    const x = l.car[0] + (1 - car.k) * (CAR.w + 60)
    const y = l.car[1]
    const mouthX = l.car[0] + CAR.w / 2 - 8
    g.save()
    g.beginPath()
    g.rect(-l.x / l.u, y - 60, mouthX + l.x / l.u, 120)
    g.clip()
    g.translate(x - l.car[0], 0)
    const [cx, w, h] = [l.car[0] - 6, CAR.w, CAR.h]
    box(g, cx - w / 2 + 3, y - h / 2 + 6, w, h, 10, 'rgb(22 42 52 / .26)')
    box(g, cx - w / 2, y - h / 2, w, h, 9, lin(g, 0, y - h / 2, 0, y + h / 2, [0, '#dcebee'], [0.3, '#f8fdfd'], [1, '#a9c0c7']))
    box(g, cx - w / 2 + 9, y - h / 2 + 5, w - 18, h - 10, 6, `rgb(52 84 96 / ${mix(0.12, 0.32, car.open)})`)
    if (car.parcel) {
      box(g, cx - 44, y - 13, 92, 26, 2, '#e9e4d6')
      g.fillStyle = 'rgb(90 80 60 / .35)'
      g.fillRect(cx - 44, y - 1, 92, 1.4)
      g.fillRect(cx - 18, y - 13, 1.4, 26)
      const q = 1 / Math.min(1, l.u)
      box(g, cx + 45 - 44 * q, y - 9, 44 * q, 18, 2, '#fbfdfd')
      g.fillStyle = '#1b3640'
      g.font = `800 ${14 * q}px 'Sofia Sans Extra Condensed'`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('SCP-427', cx + 45 - 22 * q, y)
    }
    for (const p of pills) if (p.at === 'car') drawPill(g, p)
    if (car.open < 1) {
      // the clear window slides over what it carries
      g.fillStyle = `rgb(226 242 246 / ${0.42 * (1 - car.open)})`
      g.fillRect(cx - w / 2 + 9, y - h / 2 + 5, (w - 18) * (1 - car.open), h - 10)
    }
    for (const e of [-1, 1]) box(g, cx + e * (w / 2 - 5) - 7, y - h / 2 - 2, 14, h + 4, 5, lin(g, 0, y - h / 2, 0, y + h / 2, [0, '#4c6a76'], [0.3, '#7f9aa4'], [1, '#22404b']))
    g.restore()
  }
  const drawEnv = () => {
    if (env.k <= 0) return
    const [x, y] = l.env
    const a = smooth(env.k)
    g.save()
    g.globalAlpha = a
    g.translate(0, (1 - a) * -26)
    box(g, x - 47, y - 25, 98, 58, 3, 'rgb(22 42 52 / .22)')
    box(g, x - 50, y - 29, 98, 58, 2, '#dfe5dd')
    g.fillStyle = '#c3ccc4'
    g.beginPath()
    g.moveTo(x - 50, y - 29)
    g.lineTo(x - 1, y + 3)
    g.lineTo(x + 48, y - 29)
    g.fill()
    for (const p of pills) if (p.at === 'env') drawPill(g, p)
    box(g, x - 50, y - 1, 98, 30, 2, '#e9eee7')
    g.strokeStyle = 'rgb(60 84 84 / .3)'
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(x - 50, y - 1)
    g.lineTo(x + 48, y - 1)
    g.stroke()
    g.restore()
  }
  const drawLoupe = () => {
    if (loupe.k <= 0) return
    const [x, y] = [loupe.x, loupe.y]
    const r = 40
    const s = 2.1
    g.save()
    g.globalAlpha = loupe.k
    g.strokeStyle = 'rgb(22 42 52 / .22)'
    g.lineWidth = 9
    g.beginPath()
    g.arc(x + 4, y + 7, r + 2, 0, 7)
    g.moveTo(x - r * 0.72 + 4, y + r * 0.72 + 7)
    g.lineTo(x - r * 1.75 + 4, y + r * 1.75 + 7)
    g.stroke()
    g.lineCap = 'round'
    g.strokeStyle = '#2b4651'
    g.lineWidth = 12
    g.beginPath()
    g.moveTo(x - r * 0.95, y + r * 0.95)
    g.lineTo(x - r * 1.75, y + r * 1.75)
    g.stroke()
    g.save()
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fillStyle = x > l.fw - 8 ? '#c4d2d6' : '#eaf1f1'
    g.fill()
    g.clip()
    g.translate(x, y)
    g.scale(s, s)
    g.translate(-x, -y)
    for (const p of pills) {
      if (p.at !== 'slot' || Math.hypot(p.x - x, p.y - y) > r / s + 14) continue
      drawPill(g, p)
      // specks and scratches, different on every one and true of all of them
      for (let i = 0; i < 7; i++) {
        const a = rnd(p.id + i * 3.1) * 7
        const q = rnd(p.id * 1.7 + i) * 7.4
        g.fillStyle = i % 2 ? 'rgb(255 214 214 / .5)' : 'rgb(110 6 20 / .42)'
        g.beginPath()
        g.arc(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q, 0.35 + rnd(p.id + i) * 0.4, 0, 7)
        g.fill()
      }
    }
    g.restore()
    g.strokeStyle = lin(g, x - r, y - r, x + r, y + r, [0, '#f4fafa'], [0.5, '#8ba0a8'], [1, '#3c5863'])
    g.lineWidth = 5
    g.beginPath()
    g.arc(x, y, r + 1, 0, 7)
    g.stroke()
    g.strokeStyle = 'rgb(255 255 255 / .75)'
    g.lineWidth = 2.6
    g.beginPath()
    g.arc(x, y, r - 6, 3.5, 4.5)
    g.stroke()
    g.restore()
  }
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, cv.width, cv.height)
    g.drawImage(still, 0, 0)
    g.setTransform(dpr * l.u, 0, 0, dpr * l.u, dpr * l.x, dpr * l.y)
    drawCar()
    drawEnv()
    // the lip of the trough: down it is only an edge, up it stops everything
    const y = -lipK * 2.4
    g.fillStyle = 'rgb(24 48 58 / .3)'
    g.fillRect(l.fw + 1, 3 + lipK * 2, 3 + lipK * 4, l.fh - 6)
    g.fillStyle = lipK > 0.5 ? '#2b4651' : '#7f959d'
    g.fillRect(l.fw - 2, 2 + y, 3.4 + lipK * 1.4, l.fh - 4)
    g.fillStyle = 'rgb(255 255 255 / .5)'
    g.fillRect(l.fw - 2, 2 + y, 1, l.fh - 4)
    for (const p of pills) if ((p.at === 'floor' || p.at === 'slot') && !p.z) drawPill(g, p, 1, p === hot && !grab)
    if (mode === 'push' || blade.up < 1 || bladeK > 0) {
      g.globalAlpha = bladeK
      drawBlade(mode !== 'sweep')
      g.globalAlpha = 1
    }
    drawPot()
    for (const p of pills) if (p.at === 'hand' || ((p.at === 'floor' || p.at === 'slot') && p.z)) drawPill(g, p)
    drawLoupe()
  }
  let bladeK = 0

  // ------------------------------------------------ the frame
  let raf = 0
  let then = performance.now()
  const ease = (a: number, b: number, k: number, dt: number) => (Math.abs(a - b) < 0.004 ? b : mix(a, b, 1 - Math.exp(-dt * k)))
  const step = (now: number) => {
    raf = requestAnimationFrame(step)
    const dt = Math.min(0.034, (now - then) / 1000)
    then = now
    if (dt <= 0) return
    for (const p of pills) if (p.tw) glide(p, dt), (dirty = true)
    if (!reduced && pills.some((p) => p.at === 'floor')) push(dt)
    else if (!reduced && (blade.on || blade.up < 1)) push(dt)
    const soft = (v: number, to: number, k = 9) => {
      const n = reduced ? to : ease(v, to, k, dt)
      if (n !== v) dirty = true
      return n
    }
    lipK = soft(lipK, lip ? 1 : 0, 26)
    bladeK = soft(bladeK, mode === 'push' || mode === 'sweep' ? 1 : 0, 8)
    loupe.k = soft(loupe.k, mode === 'loupe' ? 1 : 0, 8)
    env.k = soft(env.k, target === 'env' && (mode === 'loupe' || held().length) ? 1 : 0, 7)
    if (dirty) (dirty = false), draw()
  }

  const fit = (W: number, H: number) => {
    const old = l
    l = layout(W, H)
    dpr = Math.min(2, devicePixelRatio || 1)
    for (const c of [cv, still]) (c.width = Math.round(W * dpr)), (c.height = Math.round(H * dpr))
    paintSprite()
    paintStill()
    for (const p of pills) {
      p.tw?.ok?.()
      p.tw = null
      p.z = 0
      if (p.at === 'slot') [p.x, p.y] = slot(p.n)
      else if (p.at === 'floor') (p.x = (p.x / old.fw) * l.fw), (p.y = (p.y / old.fh) * l.fh), walls(p)
    }
    held().forEach((p, i, h) => ([p.x, p.y] = target === 'car' ? seat(i, h.length) : [l.env[0], l.env[1] - 6]))
    blade.x = blade.tx = 14
    blade.y = blade.ty = l.fh / 2
    loupe.x = l.fw * 0.42
    loupe.y = l.fh * 0.56
    dirty = true
  }

  return {
    fit,
    get l() { return l },
    get pot() { return pot },
    get inRows() { return inSlots().length },
    get loose() { return loose().length },
    get heldN() { return held().length },
    get mode() { return mode },
    start() { then = performance.now(); raf = requestAnimationFrame(step) },
    end() { cancelAnimationFrame(raf); tm.stop() },
    setMode(m: Mode, o: { to?: 'car' | 'env'; most?: number; group?: number; refuse?: () => void } = {}) {
      mode = m
      grab = null
      hot = null
      lip = false
      target = o.to ?? target
      most = o.most ?? 99
      group = o.group ?? 1
      refuse = o.refuse ?? null
      if (m === 'push') (blade.x = blade.tx = 14), (blade.y = blade.ty = l.fh / 2), (blade.up = 1), (blade.lifted = true), (blade.on = false)
      if (m === 'sweep') (swept = 0), (blade.up = 0), (blade.x = blade.tx = l.fw + LANE + PITCH * 2.5), (blade.y = blade.ty = 6)
      dirty = true
    },
    down, move, up, stroke, unstroke, sweepOne, lean, rattle,
    lookOver: () => tm.also(pass()),
    /** Fill the jar out of sight. */
    fill(n: number) {
      pills = []
      filled = 0
      potful = pot.inside = n
      pot.out = 0
      pot.tilt = 0
      pot.lid = 0
      seed++
      dirty = true
    },
    /** Straight to the rows, for whoever comes back to the middle of the work. */
    lay(n: number) {
      pills = Array.from({ length: n }, (_, i) => ({ id: seed * 100 + i, x: slot(i)[0], y: slot(i)[1], vx: 0, vy: 0, z: 0, a: rnd(i + seed) * 6, at: 'slot' as const, n: i, tw: null, wait: 0 }))
      filled = n
      pot.inside = 0
      pot.tilt = 0
      pot.lid = 1
      dirty = true
    },
    /** The jar moves from side to side, and what is inside answers. */
    async shake(n: number) {
      if (shaking) return
      shaking = true
      let t = 0
      let c = 0
      await tm.frames((dt) => {
        t += dt
        pot.x = reduced ? 0 : Math.sin(t * 17) * 7 * Math.max(0, 1 - t / 0.95)
        if (t > c * 0.055 && c < 15) c++, rattle(n, 1 - c * 0.045)
        dirty = true
        return t >= 0.95
      })
      pot.x = 0
      shaking = false
    },
    async lid(open: boolean) {
      if (reduced) return void ((pot.lid = open ? 1 : 0), (dirty = true))
      if (pot.lid === (open ? 1 : 0)) return
      const from = pot.lid
      let k = 0
      let c = 0
      await tm.frames((dt) => {
        k = Math.min(1, k + dt / 0.55)
        if (k * 5 > c && c < 4) c++, hush({ f: 1500, q: 1.4, dur: 0.05, vol: 0.05, pan: l.tall ? 0 : -0.4 })
        pot.lid = mix(from, open ? 1 : 0, smooth(k))
        dirty = true
        return k >= 1
      })
      note({ f: open ? 420 : 240, to: open ? 300 : 150, type: 'triangle', dur: 0.06, vol: 0.09, pan: l.tall ? 0 : -0.4 })
    },
    /** From wherever the hand left it to all the way down, and back up empty. */
    async pour() {
      const from = pot.tilt
      let k = 0
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : mix(1.5, 0.4, from / 1.5)))), lean(mix(from, 1.5, reduced ? k : smooth(k))), k >= 1))
      while (pot.inside) drop()
      await tm.wait(reduced ? 20 : 260)
      k = 0
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.45))), (pot.tilt = mix(1.5, 0, smooth(k))), (dirty = true), k >= 1))
      if (!reduced) await calmDown()
      else await tm.wait(60)
    },
    /** Everything in the trough goes back to the jar. */
    async home() {
      mode = 'off'
      const ps = inSlots().sort((a, b) => b.n - a.n)
      let k = 0
      pot.inside = 0
      potful = ps.length
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.4))), (pot.tilt = 1.25 * smooth(k)), (dirty = true), k >= 1))
      const m = mouth()
      ps.forEach((p, i) => {
        p.at = 'floor'
        send(p, [[m[0] - Math.cos(l.dir) * 16 + (l.tall ? (rnd(i) - 0.5) * 40 : 0), m[1] - Math.sin(l.dir) * 16 + (l.tall ? 0 : (rnd(i) - 0.5) * 40)]], { dur: 330, lift: 26, wait: reduced ? 0 : i * 19, ok: () => {
          pills = pills.filter((q) => q !== p)
          pot.inside++
          rattle(pot.inside, 0.8)
        } })
      })
      filled = 0
      await tm.frames(() => !pills.some((p) => p.tw))
      k = 0
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.45))), (pot.tilt = mix(1.25, 0, smooth(k))), (dirty = true), k >= 1))
    },
    async arrive(o: { pills?: number; parcel?: boolean } = {}) {
      car.parcel = o.parcel ? 1 : 0
      car.open = 0
      target = 'car'
      for (let i = 0; i < (o.pills ?? 0); i++) {
        const [x, y] = seat(i, o.pills!)
        pills.push({ id: 9000 + i, x, y, vx: 0, vy: 0, z: 0, a: i * 1.9, at: 'car', n: -1, tw: null, wait: 0 })
      }
      await whoosh(true)
      let k = 0
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.34))), (car.k = 1 - (1 - k) ** 3), (dirty = true), k >= 1))
      note({ f: 130, to: 74, type: 'triangle', dur: 0.12, vol: 0.18, pan: 0.45 })
      hush({ f: 420, q: 0.9, dur: 0.07, vol: 0.1, pan: 0.45 })
      if (o.pills) tap(1.2, 1500, 0.45)
      k = 0
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.25))), (car.open = smooth(k)), (dirty = true), k >= 1))
    },
    /** The capsule goes, with whatever is in it. */
    async depart() {
      mode = 'off'
      let k = 0
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.22))), (car.open = 1 - smooth(k)), (dirty = true), k >= 1))
      tap(0.9, 700, 0.45)
      void whoosh(false).catch(() => {})
      k = 0
      await tm.frames((dt) => ((k = Math.min(1, k + dt / (reduced ? 0.02 : 0.3))), (car.k = 1 - k * k), (dirty = true), k >= 1))
      car.k = 0
      car.parcel = 0
      pills = pills.filter((p) => p.at !== 'car')
      await close()
    },
    /** An empty capsule that was there before anybody came in. */
    leaveCar() { car.k = 1; car.open = 1; car.parcel = 0; dirty = true },
    /** The pills of the capsule roll on to the tray. */
    async tip() {
      const ps = pills.filter((p) => p.at === 'car')
      ps.forEach((p, i) => {
        p.at = 'floor'
        send(p, [[l.fw - 78 - i * 26, 60 + (i % 2) * 26]], { dur: 380, lift: 22, wait: i * 130, ok: () => ((p.vx = -30), (p.vy = 60), tap(1, 1300 + i * 100)) })
      })
      await tm.frames(() => !ps.some((p) => p.tw))
      await tm.wait(200)
    },
    /** One by one back to the rows. */
    async giveBack() {
      const ps = held()
      for (const p of ps) {
        backTo(p)
        await tm.wait(reduced ? 20 : 240)
      }
      await tm.wait(reduced ? 20 : 200)
      await close()
    },
    /** The envelope is closed and taken away. */
    async seal() {
      pills = pills.filter((p) => p.at !== 'env')
      sfx('papel', { vol: 0.4 })
      await close()
      dirty = true
    },
    /** Without looking: whatever is under the hand. */
    async blind(x: number, y: number) {
      const s = inSlots().filter((p) => !p.tw)
      const p = s.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]
      if (!p) return
      settle(p)
      on.held(held().length)
    },
    /** One pill across, or one back, without the mouse. */
    one(back = false) {
      if (mode !== 'pick' && mode !== 'loupe') return
      if (back) {
        const p = held().pop()
        if (p) backTo(p)
      } else {
        const s = inSlots().filter((p) => !p.tw).sort((a, b) => b.n - a.n)
        const ps = group > 1 ? s.filter((p) => p.n < Math.floor(filled / 5) * 5).slice(0, group) : s.slice(0, 1)
        if (held().length + ps.length > most) return void refuse?.()
        ps.forEach(settle)
      }
      on.held(held().length)
    },
    at,
    /** Where things are on the page, in pixels. */
    px: (x: number, y: number): [number, number] => [l.x + x * l.u, l.y + y * l.u],
    calmDown,
    /** For the tests: nothing on top of anything, nothing outside. */
    check() {
      const f = pills.filter((p) => p.at === 'floor' && !p.tw)
      let over = 0
      let out = 0
      let cut = 0
      f.forEach((a, i) => {
        if (a.x < RAD || a.x > l.fw - 2 || a.y < RAD || a.y > l.fh - RAD) out++
        const c = blade.on && blade.up < 0.1 ? touch(a) : null
        if (c) cut = Math.max(cut, c[2])
        for (const b of f.slice(i + 1)) over = Math.max(over, 2 * RAD - Math.hypot(a.x - b.x, a.y - b.y))
      })
      return { floor: f.length, rows: inSlots().length, over: +over.toFixed(2), cut: +cut.toFixed(2), out, blade: [Math.round(blade.x), Math.round(blade.y), blade.lifted, lip] }
    },
    slots: () => inSlots().sort((a, b) => a.n - b.n).map((p) => [p.x, p.y]),
    spots: () => pills.filter((p) => p.at === 'floor' && !p.tw).map((p) => [Math.round(p.x), Math.round(p.y)]),
  }
}
export type TrayView = ReturnType<typeof makeTray>
