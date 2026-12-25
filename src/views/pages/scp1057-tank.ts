// SCP-1057: the tank, cut open like in an aquarium, and everything in it that shows where he is. He is never drawn: inside
// his outline there is only the water behind, bent. Weeds, bubbles, light and dye do the rest.
import { AT_STATIONS, down, FINS, inside, N, TANK, up, WAYS, wide } from './scp1057-body'

type G = CanvasRenderingContext2D
type C3 = [number, number, number]
export interface Food { kind: 'beef' | 'fish'; x: number; y: number; z: number; r: number; dye: C3 | null; art: HTMLCanvasElement; from: number; to: number; bites: number; wet: boolean; vy: number }
export interface Colour { rgb: C3; /** 0..1 of the way through him */ r: number; /** how much of it is left */ k: number }
export interface Pole { tip: [number, number]; long: number; a: number; kick: number; cut: boolean }

const mix = (a: number, b: number, k: number) => a + (b - a) * k
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k))
const hex = (h: string): C3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as C3
const mixC = (a: C3, b: C3, k: number): C3 => [0, 1, 2].map((i) => mix(a[i], b[i], k)) as C3
const css = (c: C3, a = 1) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${a.toFixed(3)})`
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const EYE = 2.45
const FAR = 12.5
const NS = AT_STATIONS.length

interface Weed { x: number; z: number; h: number; kelp: boolean; ph: number; c: number; b: number; v: number; bend: number }
interface Bubble { x: number; y: number; z: number; r: number; v: number; home: number; stuck: number }

export function makeTank(cv: HTMLCanvasElement, calm: boolean) {
  const g = cv.getContext('2d')!
  const back = [document.createElement('canvas'), document.createElement('canvas')]
  const lens = document.createElement('canvas')
  const mask = document.createElement('canvas')
  const lg = lens.getContext('2d')!
  const mg = mask.getContext('2d')!
  let W = 1, H = 1, Q = 1, u = 1, top = 1, tall = false, beam = 1

  const o = {
    white: 1,
    lamp: { x: 9, y: 4.5, z: 3.4, sway: 0, sv: 0 },
    food: [] as Food[],
    dyes: [] as Colour[],
    pole: null as Pole | null,
    stub: null as null | { x: number; y: number; a: number },
    slosh: 0,
    /** closer to the glass, for the drawing: 0 to 1, and how many times larger that is */
    focus: 0,
    lite: false,
    near: 1,
    get zoom() { return 1 + (o.near - 1) * o.focus },
    held: null as Food | null,
    aim: [7.5, 1.9] as [number, number],
    puffs: [] as { x: number; y: number; z: number; r: number; a: number; c: C3 }[],
    drops: [] as { x: number; y: number; vx: number; vy: number }[],
    get u() { return u }, get top() { return top }, get floor() { return top + TANK.h * u }, get tall() { return tall }, get beam() { return beam }, get W() { return W }, get H() { return H },
    fit, step, draw, px, py, k, unX, unY, hit, box,
  }

  // ------------------------------------------------ from metres to pixels
  function k(z: number) { return FAR / (FAR + z) }
  const seeX = (flat: number) => W / 2 + (flat - W / 2 - (o.aim[0] - 7.5) * k(2) * u * o.focus) * o.zoom
  const seeY = (flat: number) => {
    const mid = top + TANK.h * u * 0.5
    return mid + (flat - mix(mid, flatY(o.aim[1], 2), o.focus)) * o.zoom
  }
  const flatY = (y: number, z: number) => top + (TANK.h - EYE) * u - (y - EYE) * u * k(z)
  function px(x: number, z: number) { return seeX(W / 2 + (x - 7.5) * k(z) * u) }
  function py(y: number, z: number) { return seeY(flatY(y, z)) }
  function unX(x: number, z: number) { return 7.5 + (x - W / 2) / (u * k(z)) }
  function unY(y: number, z: number) { return EYE - (y - top - (TANK.h - EYE) * u) / (u * k(z)) }

  // ------------------------------------------------ what grows there, in rows, trimmed twice a week
  const weeds: Weed[] = []
  for (const [z, h, step, kelp] of [[7.7, 2.7, 0.66, 1], [5.9, 1.95, 0.92, 1], [4.05, 0.95, 0.62, 0], [1.35, 0.42, 0.56, 0]] as const) {
    for (let x = 0.75, i = 0; x < 14.4; x += step, i++) {
      if (i % 6 === 5) continue
      weeds.push({ x: x + (kelp ? 0 : (rnd() - 0.5) * 0.08), z, h: h * (0.86 + rnd() * 0.2), kelp: !!kelp, ph: rnd() * 6, c: i % 3, b: 0, v: 0, bend: 0 })
    }
  }
  const bubbles: Bubble[] = []
  for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) bubbles.push({ x: 0, y: rnd() * 4, z: 2.9, r: 0.018 + rnd() * 0.024, v: 0.5 + rnd() * 0.3, home: 0.9 + i * 0.52, stuck: 0 })
  bubbles.forEach((b) => (b.x = b.home))

  // ------------------------------------------------ the still part
  function fit(w: number, h: number) {
    W = w
    H = h
    tall = W < 760 || W / H < 0.9
    Q = Math.min(window.devicePixelRatio || 1, o.lite ? 1 : tall ? 1.75 : 1.5)
    u = tall ? Math.min(H * 0.1, W / 4.3) : Math.min(Math.max(W / 15, H * 0.1), H * 0.1175)
    top = Math.round(H * (tall ? 0.365 : 0.375))
    beam = Math.round(tall ? H * 0.245 : H * 0.268)
    cv.width = Math.round(W * Q)
    cv.height = Math.round(H * Q)
    const z = o.focus
    o.focus = 0
    back.forEach((c, i) => {
      c.width = cv.width
      c.height = Math.round(TANK.h * u * Q)
      const b = c.getContext('2d')!
      b.setTransform(Q, 0, 0, Q, 0, -top * Q)
      paint(b, i === 0)
    })
    o.focus = z
  }
  const poly = (c: G, f: string | CanvasGradient, p: number[]) => {
    c.fillStyle = f
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.closePath()
    c.fill()
  }
  function paint(c: G, day: boolean) {
    seed = 41
    const [fy, D] = [top + TANK.h * u, TANK.d]
    const grad = (y0: number, y1: number, ...s: string[]) => {
      const q = c.createLinearGradient(0, y0, 0, y1)
      s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v))
      return q
    }
    const [bt, bb] = [py(4, D), py(0, D)]
    const [x0, x1] = [px(0, D), px(15, D)]
    // the wall at the back
    c.fillStyle = day ? grad(bt, bb, '#a9cf83', '#77b274', '#4c9365') : '#1b1040'
    c.fillRect(0, top, W, fy - top)
    // panels, and the dark line of an old water level
    c.lineWidth = 1.5
    c.strokeStyle = day ? 'rgb(36 96 66 / 0.35)' : 'rgb(96 70 190 / 0.22)'
    c.beginPath()
    for (let i = 0; i <= 15; i += 1.5) c.moveTo(px(i, D), bt), c.lineTo(px(i, D), bb)
    c.moveTo(x0, py(2, D))
    c.lineTo(x1, py(2, D))
    c.stroke()
    c.fillStyle = day ? 'rgb(36 96 66 / 0.3)' : 'rgb(96 70 190 / 0.2)'
    for (let i = 0; i <= 15; i += 1.5) for (const y of [0.4, 1.7, 2.3, 3.6]) c.beginPath(), c.arc(px(i + 0.12, D), py(y, D), 1.8, 0, 7), c.fill()
    // the sides
    poly(c, day ? '#5a9e6c' : '#150b34', [px(0, 0), top, x0, bt, x0, bb, px(0, 0), fy])
    poly(c, day ? '#4a8c62' : '#150b34', [px(15, 0), top, x1, bt, x1, bb, px(15, 0), fy])
    // the floor: pale sand
    poly(c, day ? grad(bb, fy, '#8fb67c', '#c3cf98', '#d3d6a4') : grad(bb, fy, '#231552', '#2d1c66'), [px(0, 0), fy, x0, bb, x1, bb, px(15, 0), fy])
    for (let i = 0; i < 260; i++) {
      const z = rnd() * D
      const x = rnd() * 15
      const w = (0.12 + rnd() * 0.3) * u * k(z)
      c.strokeStyle = day ? (i % 3 ? 'rgb(116 142 88 / 0.4)' : 'rgb(238 240 196 / 0.55)') : 'rgb(110 86 210 / 0.18)'
      c.lineWidth = 1.6 * k(z)
      c.beginPath()
      c.moveTo(px(x, z) - w, py(0, z))
      c.quadraticCurveTo(px(x, z), py(0, z) - 4 * k(z), px(x, z) + w, py(0, z))
      c.stroke()
    }
    // a kerb for each row, with its enamel tags
    for (const z of [7.7, 5.9, 4.05, 1.35]) {
      c.strokeStyle = day ? 'rgb(84 112 70 / 0.65)' : 'rgb(12 6 32 / 0.6)'
      c.lineWidth = 7 * k(z)
      c.beginPath()
      c.moveTo(px(0.4, z), py(0, z))
      c.lineTo(px(14.6, z), py(0, z))
      c.stroke()
      for (let i = 0.42; i < 15; i += 3.4) {
        const s = u * k(z)
        c.fillStyle = day ? '#eef2df' : '#4a3691'
        c.fillRect(px(i, z) - 0.06 * s, py(0.2, z), 0.12 * s, 0.1 * s)
        c.fillStyle = day ? '#5c7a55' : '#2b1a5e'
        c.fillRect(px(i, z) - 0.01 * s, py(0.1, z), 0.02 * s, 0.1 * s)
      }
    }
    // the hose the air comes out of, and the pump
    c.lineWidth = 0.05 * u * k(2.9)
    c.strokeStyle = day ? '#3f5f4e' : '#0e0726'
    c.beginPath()
    c.moveTo(px(0.7, 2.9), py(0.03, 2.9))
    c.lineTo(px(14, 2.9), py(0.03, 2.9))
    c.lineTo(px(14.2, 4.6), py(0.03, 4.6))
    c.stroke()
    const s = u * k(4.8)
    const [bx, by] = [px(14.15, 4.8), py(0, 4.8)]
    c.fillStyle = day ? '#5d776d' : '#160c36'
    c.fillRect(bx - 0.36 * s, by - 1.3 * s, 0.72 * s, 1.3 * s)
    c.fillStyle = day ? '#8fa79a' : '#241457'
    c.fillRect(bx - 0.36 * s, by - 1.3 * s, 0.2 * s, 1.3 * s)
    c.fillRect(bx - 0.44 * s, by - 1.38 * s, 0.88 * s, 0.12 * s)
    c.fillStyle = day ? '#334b41' : '#0a051d'
    for (let i = 0; i < 5; i++) c.fillRect(bx - 0.2 * s, by - (1.05 - i * 0.14) * s, 0.42 * s, 0.06 * s)
    // the surface from below, and the violet tubes that hang there
    poly(c, day ? grad(top, bt, '#e2f0bd', '#b6d793') : grad(top, bt, '#3a2580', '#27175c'), [px(0, 0), top, x0, bt, x1, bt, px(15, 0), top])
    for (let i = 0; i < 90; i++) {
      const z = rnd() * D
      const x = rnd() * 15
      c.strokeStyle = day ? 'rgb(255 255 236 / 0.5)' : 'rgb(140 110 240 / 0.25)'
      c.lineWidth = 2.2 * k(z)
      c.beginPath()
      c.moveTo(px(x, z), py(4, z))
      c.lineTo(px(x + 0.3 + rnd() * 0.7, z), py(4, z))
      c.stroke()
    }
    for (const x of [1.6, 5.1, 8.6, 12.1]) {
      const [a, b, y] = [px(x, 7.4), px(x + 1.5, 7.4), py(3.82, 7.4)]
      c.lineCap = 'round'
      if (!day) for (const [w, al] of [[26, 0.12], [15, 0.2]]) {
        c.strokeStyle = `rgb(142 84 255 / ${al})`
        c.lineWidth = w
        c.beginPath()
        c.moveTo(a, y)
        c.lineTo(b, y)
        c.stroke()
      }
      c.lineWidth = 5
      c.strokeStyle = day ? '#b9a2e8' : '#c3a4ff'
      c.beginPath()
      c.moveTo(a, y)
      c.lineTo(b, y)
      c.stroke()
      c.lineCap = 'butt'
    }
  }

  // ------------------------------------------------ what he does to the water
  const probe = [0, 3, 6, 9, 12, 15, 18, 21]
  let last = new Float32Array(N * 3)
  let time = 0
  let settled = 0
  /** 0..1, how long the meat has been waiting. */
  let bait = 0
  /** `p` is where he is now. */
  function step(dt: number, p: Float32Array) {
    time += dt
    const still = settled < 3
    settled++
    // while the meat waits, whatever is coming for it already draws the weeds that way
    const meat = o.food.find((q) => q.wet && !q.bites)
    bait = lim(bait + (meat ? dt / 0.8 : -dt / 0.5), 0, 1)
    for (const w of weeds) {
      let f = 0
      if (meat) {
        const d = meat.x - w.x
        f += bait * 0.5 * lim(d * 1.4, -1, 1) * Math.exp((-d * d) / 7) * (calm ? 1 : 0.8 + 0.2 * Math.sin(time * 2.2 - Math.abs(d) * 1.6))
      }
      for (const j of probe) {
        const a = j * 3
        const dx = w.x - p[a], dz = (w.z - p[a + 2]) * 0.72
        const d = dx * dx + dz * dz
        if (d > 4 || p[a + 1] - 0.6 > w.h) continue
        const vx = still ? 0 : (p[a] - last[a]) / dt
        f += Math.exp(-d / 0.75) * (vx * 0.95 + Math.sign(dx || 1) * 0.16) * (0.6 + 0.4 * Math.min(1, w.h / 1.5))
      }
      f = lim(f, -1.5, 1.5)
      w.v += ((f - w.b) * 20 - w.v * 4.4) * dt
      w.b += w.v * dt
      w.bend = w.b + (calm ? 0 : Math.sin(time * 0.9 + w.ph) * 0.045) + 0.05
    }
    for (const b of bubbles) {
      let held = false
      for (let j = 0; j < N - 3; j++) {
        const a = j * 3
        if (Math.abs(b.x - p[a]) > 0.13 || Math.abs(b.z - p[a + 2]) > 0.95) continue
        const s = j / (N - 1)
        if (b.y > p[a + 1] - down(s) - 0.05 && b.y < p[a + 1] + up(s) + 0.02) {
          // it cannot get through, so it runs along underneath
          b.y = p[a + 1] - down(s) - 0.035
          b.x += (still ? 0 : ((p[a] - last[a]) * 0.55)) + dt * (b.home > b.x ? 0.1 : -0.1)
          held = true
        }
        break
      }
      b.stuck = held ? 1 : Math.max(0, b.stuck - dt * 2)
      if (!held) {
        b.y += b.v * dt
        b.x += (b.home - b.x) * dt * 0.25 + Math.sin(b.y * 5 + b.home * 9) * dt * 0.05
      }
      if (b.y > 3.95) (b.y = 0.05), (b.x = b.home), (b.stuck = 0)
    }
    last.set(p)
    const l = o.lamp
    l.sv += (-l.sway * 26 - l.sv * 1.7) * dt
    l.sway = lim(l.sway + l.sv * dt, -0.6, 0.6)
    o.slosh = Math.max(0, o.slosh - dt * 0.42)
    for (const q of o.puffs) (q.r += dt * 0.09), (q.a -= dt * 0.16), (q.y += dt * 0.04)
    o.puffs = o.puffs.filter((q) => q.a > 0)
    for (const d of o.drops) (d.x += d.vx * dt), (d.y += d.vy * dt), (d.vy += 760 * dt)
    o.drops = o.drops.filter((d) => d.y < top + 4)
    if (o.stub && o.stub.y > 0.06) (o.stub.y = Math.max(0.06, o.stub.y - dt * 0.8)), (o.stub.a += (1.5 - o.stub.a) * dt * 0.8)
  }

  // ------------------------------------------------ his place on the screen
  /** per station: x, y, pixels per metre, half the width as seen from here */
  const st = new Float32Array(NS * 4)
  const v = [0, 0, 0]
  const bb = { l: 0, r: 0, t: 0, b: 0 }
  function place(p: Float32Array) {
    bb.l = bb.t = 1e9
    bb.r = bb.b = -1e9
    for (let i = 0; i < NS; i++) {
      const s = AT_STATIONS[i]
      inside(p, s, 0, 0, v)
      const m = u * o.zoom * k(v[2])
      const [cx, cy] = [px(v[0], v[2]), py(v[1], v[2])]
      inside(p, s, 0, wide(s), v)
      const half = Math.abs(px(v[0], v[2]) - cx)
      st.set([cx, cy, m, half], i * 4)
      const e = Math.max(half, 0.03 * m)
      bb.l = Math.min(bb.l, cx - e)
      bb.r = Math.max(bb.r, cx + e)
      bb.t = Math.min(bb.t, cy - up(s) * m)
      bb.b = Math.max(bb.b, cy + down(s) * m)
    }
    for (const f of FINS) for (const q of f) {
      inside(p, q[0], q[1], q[2], v)
      const [a, b] = [px(v[0], v[2]), py(v[1], v[2])]
      bb.l = Math.min(bb.l, a)
      bb.r = Math.max(bb.r, a)
      bb.t = Math.min(bb.t, b)
      bb.b = Math.max(bb.b, b)
    }
  }
  /** Fills the room he takes. Only ever used as a stencil. */
  function fillRoom(c: G, p: Float32Array) {
    for (let i = 0; i < NS; i++) {
      const [x, y, m, w] = st.subarray(i * 4, i * 4 + 4)
      const s = AT_STATIONS[i]
      const [a, b] = [up(s) * m, down(s) * m]
      c.beginPath()
      c.ellipse(x, y, Math.max(1, w), a, 0, Math.PI, 0)
      c.ellipse(x, y, Math.max(1, w), b, 0, 0, Math.PI)
      c.fill()
      if (!i) continue
      const [x0, y0, m0] = st.subarray(i * 4 - 4, i * 4 - 1)
      const s0 = AT_STATIONS[i - 1]
      c.beginPath()
      c.moveTo(x0, y0 - up(s0) * m0)
      c.lineTo(x, y - a)
      c.lineTo(x, y + b)
      c.lineTo(x0, y0 + down(s0) * m0)
      c.fill()
    }
    for (const f of FINS) {
      c.beginPath()
      f.forEach((q, i) => {
        inside(p, q[0], q[1], q[2], v)
        const [a, b] = [px(v[0], v[2]), py(v[1], v[2])]
        if (i === 0) c.moveTo(a, b)
        else c.lineTo(a, b)
      })
      c.fill()
    }
  }
  /** Is this point of the screen inside him? */
  function hit(x: number, y: number) {
    for (let i = 1; i < NS; i++) {
      const a = st.subarray(i * 4 - 4, i * 4), b = st.subarray(i * 4, i * 4 + 4)
      if (x < Math.min(a[0], b[0]) || x > Math.max(a[0], b[0])) continue
      const q = Math.abs(b[0] - a[0]) < 0.5 ? 0 : (x - a[0]) / (b[0] - a[0])
      const cy = mix(a[1], b[1], q)
      const m = mix(a[2], b[2], q)
      const s = mix(AT_STATIONS[i - 1], AT_STATIONS[i], q)
      if (y > cy - up(s) * m && y < cy + down(s) * m) return true
    }
    return false
  }
  function box() { return bb }

  // ------------------------------------------------ one picture
  const INK = {
    kelp: [['#2f7d45', '#458f43', '#23683f'], ['#100830', '#150b3a', '#0c0626']].map((a) => a.map(hex)),
    grass: [['#3c8a3c', '#5aa040', '#2f7741'], ['#120934', '#180d40', '#0e072a']].map((a) => a.map(hex)),
    far: [hex('#5c9f6b'), hex('#1b1040')],
  }
  function drawWeed(w: Weed) {
    const kk = u * o.zoom * k(w.z)
    const x0 = px(w.x, w.z)
    if (x0 < -160 || x0 > W + 160) return
    const y0 = py(0, w.z)
    const set = w.kelp ? INK.kelp : INK.grass
    const c = mixC(mixC(set[1][w.c], set[0][w.c], o.white), mixC(INK.far[1], INK.far[0], o.white), lim((w.z - 2) / 13, 0, 0.45))
    const b = w.bend
    /** where the plant is at t of its height, in pixels */
    const X = (t: number, bb0 = b) => x0 + bb0 * w.h * Math.pow(t, 1.6) * kk * 0.85 + (calm ? 0 : Math.sin(time * 1.2 + w.ph + t * 4)) * 0.03 * t * kk
    const Y = (t: number, bb0 = b) => y0 - w.h * kk * t * (1 - 0.36 * Math.min(1.4, bb0 * bb0) * t)
    g.fillStyle = css(c)
    g.beginPath()
    if (w.kelp) {
      const n = 8
      g.moveTo(x0 - 0.035 * kk, y0)
      for (let i = 1; i <= n; i++) g.lineTo(X(i / n) - 0.03 * kk * (1 - i / n / 1.3), Y(i / n))
      for (let i = n; i >= 1; i--) g.lineTo(X(i / n) + 0.03 * kk * (1 - i / n / 1.3), Y(i / n))
      g.lineTo(x0 + 0.035 * kk, y0)
      for (let i = 1; i <= n; i++) {
        const t = i / n
        const [a, d] = [X(t - 0.03), Y(t - 0.03)]
        const l = (0.3 - 0.13 * t) * kk * (0.86 + w.h * 0.1)
        for (const sd of i === n ? [-0.35, 0.35] : [-1, 1]) {
          // the leaves are pulled the way the plant leans
          const an = -Math.PI / 2 + sd * 0.95 + b * 0.75 * (0.4 + t * 0.6)
          const [ex, ey] = [a + Math.cos(an) * l, d + Math.sin(an) * l]
          const [nx, ny] = [-Math.sin(an) * l * 0.2, Math.cos(an) * l * 0.2]
          g.moveTo(a, d)
          g.quadraticCurveTo((a + ex) / 2 + nx, (d + ey) / 2 + ny, ex, ey)
          g.quadraticCurveTo((a + ex) / 2 - nx, (d + ey) / 2 - ny, a, d)
        }
      }
    } else {
      for (let i = 0; i < 7; i++) {
        const lean = b + (i - 3) * 0.17
        const h = 1 - Math.abs(i - 3) * 0.1 - ((i * 7) % 3) * 0.05
        const ox = (i - 3) * 0.028 * kk
        const wd = 0.026 * kk
        g.moveTo(x0 + ox - wd, y0)
        g.quadraticCurveTo(X(0.55 * h, lean) + ox - wd, Y(0.55 * h, lean), X(h, lean) + ox, Y(h, lean))
        g.quadraticCurveTo(X(0.55 * h, lean) + ox + wd, Y(0.55 * h, lean), x0 + ox + wd, y0)
      }
    }
    g.fill()
  }

  /** Light on the floor under the lamp: where its middle is and how far it goes. */
  function pool() {
    const l = o.lamp
    const y = Math.min(l.y, 4.2)
    return { r: 0.75 + y * 0.62, a: lim(1.12 - (y - 1.6) * 0.17, 0.5, 1) }
  }
  function floorLight(p: Float32Array) {
    const l = o.lamp
    const { r, a } = pool()
    const m = u * o.zoom * k(l.z)
    const x = px(l.x + l.sway * l.y * 0.8, l.z), y = py(0, l.z)
    g.save()
    g.translate(x, y)
    g.scale(1, 0.34)
    let q = g.createRadialGradient(0, 0, 0, 0, 0, r * m)
    q.addColorStop(0, css([255, 253, 214], 0.6 * a * o.white))
    q.addColorStop(0.62, css([255, 253, 214], 0.34 * a * o.white))
    q.addColorStop(0.8, css([255, 253, 214], 0.08 * o.white))
    q.addColorStop(1, css([255, 253, 214], 0))
    g.fillStyle = q
    g.beginPath()
    g.arc(0, 0, r * m, 0, 7)
    g.fill()
    g.restore()
    // the beam in the water
    const hy = py(l.y, l.z), hx = px(l.x, l.z)
    if (hy < y) {
      q = g.createLinearGradient(0, Math.max(top, hy), 0, y)
      q.addColorStop(0, css([255, 253, 214], 0.42 * a * o.white))
      q.addColorStop(1, css([255, 253, 214], 0.05 * o.white))
      const w = 0.16 * m
      const cut = Math.max(0, (top - hy) / (y - hy))
      const at = (d: number, t: number) => mix(hx + d * w, x + d * r * m * 0.8, t)
      poly(g, q, [at(-1, cut), Math.max(top, hy), at(1, cut), Math.max(top, hy), at(1, 1), y, at(-1, 1), y])
    }
    // things throw a shadow away from the lamp
    g.fillStyle = css([38, 82, 48], 0.3 * o.white)
    for (const w of weeds) {
      const dx = w.x - l.x, dz = w.z - l.z
      const d = Math.hypot(dx, dz)
      if (d > r * 1.3 || d < 0.05) continue
      const e = Math.min(1, w.h / l.y) * 0.9
      g.beginPath()
      g.ellipse(px(w.x + (dx / d) * e * 0.5, w.z + (dz / d) * e * 0.5), py(0, w.z + (dz / d) * e * 0.5), (0.1 + e * 0.36 * Math.abs(dx / d)) * m, (0.03 + e * 0.12 * Math.abs(dz / d)) * m, 0, 0, 7)
      g.fill()
    }
    for (const f of o.food) if (f.wet && f.y < l.y) {
      g.beginPath()
      g.ellipse(px(f.x, f.z), py(0, f.z), 0.3 * m * (f.to - f.from), 0.07 * m, 0, 0, 7)
      g.fill()
    }
    // and he throws light
    antiShadow(p, l, r, m, x, y)
  }
  const edge: number[] = []
  let lit = 0
  /** Seen from the lamp: the same room, from above, laid on the sand. The one shadow here that is brighter than the floor. */
  function antiShadow(p: Float32Array, l: { x: number; y: number; z: number; sway: number }, r: number, m: number, cx: number, cy: number) {
    lit = 0
    if (o.white < 0.05) return
    const high = Math.max(l.y, 2.2)
    const lay = (s: number, side: number, grow: number) => {
      inside(p, s, 0, side * grow, v)
      const t = Math.min(1.9, high / Math.max(0.6, high - Math.min(v[1], high - 0.8)))
      return [l.x + (v[0] - l.x) * t, l.z + (v[2] - l.z) * t]
    }
    let near = 0
    for (let i = 2; i < NS - 3; i += 2) {
      const [a, b] = lay(AT_STATIONS[i], 0, 1)
      near = Math.max(near, 1 - Math.hypot(a - l.x, b - l.z) / (r * 0.86))
    }
    lit = lim(near * 1.6, 0, 1)
    if (near <= -0.4) return
    g.save()
    g.globalCompositeOperation = 'lighter'
    const q = g.createRadialGradient(cx, cy, 0, cx, cy, r * m)
    const strong = lim(1.25 - (l.y - 1.7) * 0.2, 0.42, 1) * o.white
    q.addColorStop(0, css([255, 255, 226], strong))
    q.addColorStop(0.6, css([255, 255, 226], strong * 0.85))
    q.addColorStop(1, css([255, 255, 226], strong * 0.1))
    g.fillStyle = q
    for (const [grow, al] of [[1.5, 0.16], [1.24, 0.26], [0.96, 0.6]]) {
      edge.length = 0
      const other: number[] = []
      for (let i = 0; i < NS; i++) {
        const s = AT_STATIONS[i]
        // the paired fins open out; from above that is most of what one sees
        const w = wide(s)
        const a = lay(s, w, grow), b = lay(s, -w, grow)
        edge.push(px(a[0], a[1]), py(0, a[1]))
        other.unshift(px(b[0], b[1]), py(0, b[1]))
      }
      g.globalAlpha = al
      g.beginPath()
      for (let i = 0; i < edge.length; i += 2) g.lineTo(edge[i], edge[i + 1])
      for (let i = 0; i < other.length; i += 2) g.lineTo(other[i], other[i + 1])
      g.closePath()
      for (const f of FINS.slice(4)) f.forEach((pt, i) => {
        const a = lay(pt[0], pt[2], grow > 1.3 ? 1.12 : 1)
        if (i) g.lineTo(px(a[0], a[1]), py(0, a[1]))
        else g.moveTo(px(a[0], a[1]), py(0, a[1]))
      })
      g.fill()
    }
    g.restore()
  }

  /** The water behind him, seen through a piece of air. */
  function nothing(p: Float32Array) {
    const pad = 6
    const l = Math.max(0, Math.floor(bb.l - pad)), r = Math.min(W, Math.ceil(bb.r + pad))
    const t = Math.max(top, Math.floor(bb.t - pad)), b = Math.min(o.floor, Math.ceil(bb.b + pad))
    if (r - l < 4 || b - t < 4) return
    const [w, h] = [Math.ceil((r - l) * Q), Math.ceil((b - t) * Q)]
    for (const c of [mask, lens]) if (c.width < w || c.height < h) (c.width = Math.max(c.width, w)), (c.height = Math.max(c.height, h))
    mg.setTransform(1, 0, 0, 1, 0, 0)
    mg.globalCompositeOperation = 'source-over'
    mg.clearRect(0, 0, w, h)
    mg.setTransform(Q, 0, 0, Q, -l * Q, -t * Q)
    mg.fillStyle = '#fff'
    fillRoom(mg, p)
    lg.setTransform(1, 0, 0, 1, 0, 0)
    lg.globalCompositeOperation = 'source-over'
    lg.clearRect(0, 0, w, h)
    const c = 4 * Q
    const mid = (st[4 * 5] + st[4 * 8]) / 2
    for (let i = 0; i < w; i += c) {
      const x = l + i / Q
      // the axis of him at this column
      let cy = 0
      let sum = 0
      for (let j = 0; j < NS; j++) {
        const d = (st[j * 4] - x) / 14
        const q = 1 / (1 + d * d * d * d)
        cy += st[j * 4 + 1] * q
        sum += q
      }
      cy /= sum
      const sx = mid + (x - mid) * 1.2
      lg.drawImage(cv, sx * Q, (cy + (t - cy) * 1.62) * Q, c, h * 1.62, i, 0, c + 1, h)
    }
    lg.globalCompositeOperation = 'destination-in'
    lg.drawImage(mask, 0, 0, w, h, 0, 0, w, h)
    lg.globalCompositeOperation = 'source-atop'
    // less water between us and the back: it is a little clearer in there
    lg.fillStyle = css(mixC([120, 96, 220], [246, 255, 226], o.white), 0.03)
    lg.fillRect(0, 0, w, h)
    // the edge, where the light turns aside
    mg.setTransform(1, 0, 0, 1, 0, 0)
    mg.globalCompositeOperation = 'source-in'
    // barely there: what shows him is what he does to the weeds behind. In calm mode nothing moves, so the edge has to do more.
    const rim = calm ? 0.5 : 0.07
    mg.fillStyle = css(mixC([150, 120, 255], [250, 255, 232], o.white), rim)
    mg.fillRect(0, 0, w, h)
    const e = calm ? 1.6 : 1.2
    for (const [dx, dy] of [[0, -e], [-e, 0], [e, 0]]) g.drawImage(mask, 0, 0, w, h, l + dx, t + dy, w / Q, h / Q)
    mg.fillStyle = css(mixC([4, 0, 18], [24, 74, 48], o.white), calm ? 0.4 : 0.1)
    mg.fillRect(0, 0, w, h)
    g.drawImage(mask, 0, 0, w, h, l, t + e * 1.2, w / Q, h / Q)
    g.drawImage(lens, 0, 0, w, h, l, t, w / Q, h / Q)
  }

  const flat = new Float32Array(64)
  /** The dye. It is all there is of him, and it is not him. */
  function dye(p: Float32Array) {
    for (const d of o.dyes) {
      const power = d.k * mix(1, 0.34, o.white)
      if (d.r <= 0 || power < 0.02) continue
      const col = mixC(d.rgb, mixC(d.rgb, [60, 30, 0], 0.35), o.white)
      const size = (u * o.zoom * k(p[2 + 3 * 8])) / 96
      const thin = new Path2D()
      const fat: [Path2D, number][] = []
      const wave = new Path2D()
      const beat = calm ? 9 : (time * 0.34) % 1.5
      for (const way of WAYS) {
        const q = lim((d.r - way.a) / (way.b - way.a), 0, 1)
        if (q <= 0) continue
        const n = way.pts.length
        const m = q * (n - 1)
        const full = q === 1
        const path = full && way.w < 2 ? thin : new Path2D()
        const lastI = Math.floor(m)
        for (let i = 0; i <= lastI + (full ? 0 : 1); i++) {
          let s = way.pts[Math.min(i, n - 1)]
          if (i > lastI) {
            const a = way.pts[lastI], b = way.pts[Math.min(n - 1, lastI + 1)], f = m - lastI
            s = [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)]
          }
          inside(p, s[0], s[1], s[2], v)
          const [a, b] = [px(v[0], v[2]), py(v[1], v[2])]
          if (i * 2 + 1 < flat.length) (flat[i * 2] = a), (flat[i * 2 + 1] = b)
          if (i === 0) path.moveTo(a, b)
          else path.lineTo(a, b)
        }
        if (path !== thin) fat.push([path, way.w * (way.w > 4 ? ease(q * 1.6) : 1)])
        if (full && d.r >= 1 && way.a > 0.44 && Math.abs(way.a - 0.44 - beat * 0.5) < 0.03) wave.addPath(path === thin ? own(way.pts, p) : path)
      }
      g.save()
      g.globalCompositeOperation = o.white > 0.5 ? 'source-over' : 'lighter'
      g.lineCap = g.lineJoin = 'round'
      const draw = (path: Path2D, w: number, a: number, c = col) => {
        g.strokeStyle = css(c, a * power)
        g.lineWidth = Math.max(0.7, w * size)
        g.stroke(path)
      }
      if (o.white < 0.7) {
        draw(thin, 7, 0.09)
        for (const [q, w] of fat) draw(q, w + 9, 0.16)
      }
      draw(thin, 1.35, 0.72)
      for (const [q, w] of fat) draw(q, w, w > 8 ? 0.5 : 0.85)
      if (o.white < 0.5) {
        const hot = mixC(d.rgb, [255, 255, 255], 0.55)
        for (const [q, w] of fat) draw(q, w * 0.36, 0.7, hot)
        draw(wave, 1.8, 0.75, hot)
      }
      g.restore()
    }
  }
  const own = (pts: [number, number, number][], p: Float32Array) => {
    const q = new Path2D()
    for (const s of pts) inside(p, s[0], s[1], s[2], v), q.lineTo(px(v[0], v[2]), py(v[1], v[2]))
    return q
  }

  function drawFood(f: Food) {
    const m = f.wet ? u * o.zoom * k(f.z) : u * 0.86
    const [w, h] = [FOOD[f.kind].w * m, FOOD[f.kind].h * m]
    g.save()
    g.translate(px(f.x, f.z), py(f.y, f.z))
    g.rotate(f.r)
    if (f.dye && o.white < 0.6) {
      const q = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.6)
      q.addColorStop(0, css(f.dye, 0.5 * (1 - o.white)))
      q.addColorStop(1, css(f.dye, 0))
      g.fillStyle = q
      g.fillRect(-w, -w, w * 2, w * 2)
    }
    g.globalAlpha = 1
    g.drawImage(f.art, -w / 2, -h / 2, w, h)
    g.restore()
  }
  function tongs(x: number, y: number, h: number) {
    g.lineCap = 'round'
    for (const [c, w] of [['#40534f', 8], ['#c9d6d0', 4.5]] as const) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      for (const d of [-1, 1]) {
        g.moveTo(x + d * 3, y - h * 0.5 - 92)
        g.quadraticCurveTo(x + d * 21, y - h * 0.5 - 34, x + d * 5, y - h * 0.18)
      }
      g.stroke()
    }
    g.fillStyle = '#d8482f'
    g.beginPath()
    g.roundRect(x - 9, y - h * 0.5 - 124, 18, 36, 6)
    g.fill()
  }
  function drawPole(q: Pole) {
    const m = u * k(2.4)
    const [x, y] = q.tip
    g.save()
    g.translate(x, y)
    g.rotate(q.a + q.kick)
    const w = Math.max(6, 0.075 * m)
    const n = Math.round(q.long * 10)
    for (let i = q.cut ? 9 : 0; i < n; i++) {
      g.fillStyle = i % 2 ? '#d8482f' : '#fbf8ea'
      g.fillRect(-w / 2, -(i + 1) * 0.1 * m, w, 0.1 * m + 0.6)
    }
    g.fillStyle = 'rgb(20 40 34 / 0.28)'
    g.fillRect(w / 2 - w * 0.3, -n * 0.1 * m, w * 0.3, (n - (q.cut ? 9 : 0)) * 0.1 * m)
    if (q.cut) poly(g, '#fbf8ea', [-w / 2, -0.9 * m, -w * 0.3, -0.84 * m, 0, -0.9 * m, w * 0.25, -0.82 * m, w / 2, -0.9 * m, w / 2, -0.92 * m, -w / 2, -0.92 * m])
    g.restore()
  }
  function lampHead() {
    const l = o.lamp
    const m = u * o.zoom
    const x = px(l.x, l.z), y = py(l.y, l.z)
    const by = beam + 5
    // the cable takes the swing; the head stays under the hand
    g.strokeStyle = '#141d1a'
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(x, by)
    g.quadraticCurveTo(x + l.sway * 90, (by + y) / 2, x, y - 0.3 * m)
    g.stroke()
    g.fillStyle = '#c33f28'
    g.fillRect(x - 15, beam - 5, 30, 15)
    g.fillStyle = '#7f2416'
    g.beginPath()
    g.arc(x - 8, beam + 10, 4, 0, 7)
    g.arc(x + 8, beam + 10, 4, 0, 7)
    g.fill()
    const s = Math.max(34, 0.36 * m)
    g.save()
    g.translate(x, y)
    g.rotate(l.sway * 0.35)
    if (o.white > 0.05) {
      const q = g.createRadialGradient(0, 2, 0, 0, 2, s * 2.4)
      q.addColorStop(0, css([255, 253, 220], 0.62 * o.white))
      q.addColorStop(1, css([255, 253, 220], 0))
      g.fillStyle = q
      g.fillRect(-s * 3, -s * 2.6, s * 6, s * 5.4)
    }
    g.fillStyle = '#a9b8b2'
    g.fillRect(-s * 0.13, -s * 0.98, s * 0.26, s * 0.3)
    poly(g, '#e7ece4', [-s * 0.2, -s * 0.74, s * 0.2, -s * 0.74, s * 0.72, -s * 0.06, -s * 0.72, -s * 0.06])
    poly(g, '#8fa39b', [s * 0.02, -s * 0.74, s * 0.2, -s * 0.74, s * 0.72, -s * 0.06, s * 0.3, -s * 0.06])
    g.fillStyle = css(mixC([70, 56, 120], [255, 253, 226], o.white))
    g.beginPath()
    g.ellipse(0, -s * 0.05, s * 0.7, s * 0.16, 0, 0, 7)
    g.fill()
    g.strokeStyle = '#51645d'
    g.lineWidth = 2
    g.beginPath()
    for (const d of [-0.4, 0, 0.4]) g.moveTo(d * s, -s * 0.05), g.quadraticCurveTo(d * s * 0.9, s * 0.2, d * s * 0.3, s * 0.24)
    g.ellipse(0, -s * 0.05, s * 0.7, s * 0.16, 0, 0, 7)
    g.stroke()
    g.restore()
  }

  function draw(p: Float32Array) {
    g.setTransform(Q, 0, 0, Q, 0, 0)
    g.clearRect(0, 0, W, H)
    const fy = o.floor
    place(p)
    g.save()
    g.beginPath()
    g.rect(0, top, W, fy - top)
    g.clip()
    // both lights, one over the other
    const at = (c: HTMLCanvasElement, a: number) => {
      if (a <= 0) return
      g.globalAlpha = a
      const [x0, y0] = [seeX(0), seeY(top)]
      g.drawImage(c, x0, y0, W * o.zoom, TANK.h * u * o.zoom)
      g.globalAlpha = 1
    }
    if (o.white < 1) at(back[1], 1)
    at(back[0], o.white)
    floorLight(p)
    const z = p[3 * 8 + 2]
    const behind = (w: number) => w > z
    for (const w of weeds) if (behind(w.z)) drawWeed(w)
    if (o.stub) {
      const m = u * o.zoom * k(2.6)
      g.save()
      g.translate(px(o.stub.x, 2.6), py(o.stub.y, 2.6))
      g.rotate(o.stub.a)
      for (let i = 0; i < 9; i++) (g.fillStyle = i % 2 ? '#d8482f' : '#fbf8ea'), g.fillRect(-0.035 * m, -(i - 4.5) * 0.1 * m, 0.07 * m, 0.1 * m + 0.5)
      g.restore()
    }
    const air = () => {
      g.strokeStyle = css(mixC([150, 126, 245], [255, 255, 240], o.white), mix(0.4, 0.75, o.white))
      g.lineWidth = 1.2
      g.beginPath()
      const m = u * o.zoom * k(2.9)
      for (const b of bubbles) {
        const [x, y] = [px(b.x, b.z), py(b.y, b.z)]
        const r = b.r * m
        g.moveTo(x + r, y)
        g.arc(x, y, r, 0, 7)
      }
      g.stroke()
    }
    if (z < 2.9) air()
    const wetPole = o.pole
    if (wetPole) drawPole(wetPole)
    nothing(p)
    dye(p)
    if (z >= 2.9) air()
    for (const q of o.puffs) {
      const [x, y, r] = [px(q.x, q.z), py(q.y, q.z), q.r * u * o.zoom]
      const s = g.createRadialGradient(x, y, 0, x, y, r)
      s.addColorStop(0, css(q.c, q.a))
      s.addColorStop(1, css(q.c, 0))
      g.fillStyle = s
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    for (const f of o.food) if (f.wet) drawFood(f)
    for (const w of weeds) if (!behind(w.z)) drawWeed(w)
    // a reflection on the glass
    poly(g, css([255, 255, 255], 0.05), [W * 0.1, top, W * 0.2, top, W * 0.13, fy, W * 0.03, fy])
    poly(g, css([255, 255, 255], 0.04), [W * 0.72, top, W * 0.76, top, W * 0.69, fy, W * 0.65, fy])
    g.restore()

    // the top of the water, seen edge on: it lifts where he comes near it
    if (o.zoom < 1.02) {
      const hump = lim((p[1] - 2.7) * 0.5, 0, 0.4)
      const bx = px(p[3 * 4], p[3 * 4 + 2])
      const wy = (x: number) => top + 3 - hump * 30 * Math.exp(-(((x - bx) / (u * 1.1)) ** 2)) + (calm ? 0 : Math.sin(x / 47 + time * 1.3) * 1.3 + Math.sin(x / 19 - time * 1.7) * 0.7 + Math.sin(x / 90 + time * 5) * o.slosh * 13)
      g.beginPath()
      g.moveTo(0, top + 9)
      for (let x = 0; x <= W; x += 10) g.lineTo(x, wy(x))
      g.lineTo(W, top + 9)
      g.closePath()
      g.fillStyle = css(mixC([110, 80, 220], [214, 236, 180], o.white))
      g.fill()
      g.beginPath()
      for (let x = 0; x <= W; x += 10) g.lineTo(x, wy(x))
      g.strokeStyle = css(mixC([190, 170, 255], [255, 255, 240], o.white))
      g.lineWidth = 2
      g.stroke()
    }
    // the ends of the tank, when the screen is wider than it is
    const e0 = px(0, 0), e1 = px(15, 0)
    if (o.zoom < 1.02) for (const [a, b, d] of [[0, e0, 1], [e1, W, -1]] as const) if (b - a > 1) {
      g.fillStyle = css(mixC([26, 18, 52], [47, 92, 76], o.white))
      g.fillRect(a, top - 6, b - a, fy - top + 6)
      g.fillStyle = css(mixC([60, 46, 110], [160, 184, 172], o.white))
      g.fillRect(d > 0 ? b - 9 : a, top - 6, 9, fy - top + 6)
    }
    if (o.pole) outside(o.pole)
    // the lamp hangs in front of the glass: coming closer to him does not bring it closer
    const near = o.focus
    o.focus = 0
    lampHead()
    o.focus = near
    for (const f of o.food) if (!f.wet) drawFood(f)
    if (o.held) {
      const f = o.held
      tongs(px(f.x, f.z), py(f.y, f.z), FOOD[f.kind].h * u * k(f.z))
    }
    g.fillStyle = css(mixC([170, 150, 255], [240, 255, 230], o.white))
    for (const d of o.drops) g.beginPath(), g.arc(d.x, d.y, 2.6, 0, 7), g.fill()
  }
  /** The part of the pole that is not in the water: over the wall, or on its hooks under the glass. */
  function outside(q: Pole) {
    g.save()
    g.beginPath()
    g.rect(0, 0, W, top)
    g.rect(0, o.floor, W, H - o.floor)
    g.clip()
    drawPole(q)
    g.restore()
  }
  return Object.assign(o, { lit: () => lit, splash(x: number) {
    if (!calm) for (let i = 0; i < 13; i++) o.drops.push({ x: x + (Math.random() - 0.5) * 24, y: top, vx: (Math.random() - 0.5) * 150, vy: -120 - Math.random() * 190 })
    o.slosh = Math.max(o.slosh, 0.4)
  } })
}
export type Tank = ReturnType<typeof makeTank>

// ------------------------------------------------------------------ dinner
export const FOOD = { beef: { w: 0.62, h: 0.4 }, fish: { w: 0.92, h: 0.36 } }
const PX = 260
export function makeFood(kind: 'beef' | 'fish'): Food {
  const art = document.createElement('canvas')
  art.width = FOOD[kind].w * PX
  art.height = FOOD[kind].h * PX
  const f: Food = { kind, x: 0, y: 4.5, z: 3, r: 0, dye: null, art, from: 0, to: 1, bites: 0, wet: false, vy: 0 }
  paintFood(f)
  return f
}
/** Draws what is left of it. Whatever takes the bites leaves no marks but the missing part. */
export function paintFood(f: Food) {
  const c = f.art.getContext('2d')!
  const [w, h] = [f.art.width, f.art.height]
  c.globalCompositeOperation = 'source-over'
  c.clearRect(0, 0, w, h)
  c.lineJoin = c.lineCap = 'round'
  if (f.kind === 'beef') {
    const slab = new Path2D(`M${w * 0.05} ${h * 0.5}C${w * 0.02} ${h * 0.2} ${w * 0.2} ${h * 0.06} ${w * 0.45} ${h * 0.1}S${w * 0.86} ${h * 0.02} ${w * 0.94} ${h * 0.34}S${w * 0.88} ${h * 0.88} ${w * 0.62} ${h * 0.9}S${w * 0.09} ${h * 0.94} ${w * 0.05} ${h * 0.5}z`)
    c.fillStyle = '#fbe9d3'
    c.fill(slab)
    c.save()
    c.clip(slab)
    c.translate(w * 0.5, h * 0.5)
    c.scale(0.86, 0.78)
    c.translate(-w * 0.5, -h * 0.5)
    c.fillStyle = '#c4544a'
    c.fill(slab)
    c.strokeStyle = '#f0b9a4'
    c.lineWidth = 5
    c.stroke(new Path2D(`M${w * 0.2} ${h * 0.34}q${w * 0.1} ${h * 0.12} ${w * 0.2} 0M${w * 0.5} ${h * 0.24}q${w * 0.07} ${h * 0.14} ${w * 0.2} ${h * 0.04}M${w * 0.24} ${h * 0.7}q${w * 0.14} ${-h * 0.12} ${w * 0.26} 0M${w * 0.62} ${h * 0.68}q${w * 0.1} ${-h * 0.1} ${w * 0.18} ${-h * 0.1}`))
    c.restore()
  } else {
    c.fillStyle = '#5f8f97'
    c.fill(new Path2D(`M${w * 0.8} ${h * 0.46}L${w * 0.985} ${h * 0.1}Q${w * 0.94} ${h * 0.5} ${w * 0.985} ${h * 0.9}L${w * 0.8} ${h * 0.54}zM${w * 0.36} ${h * 0.24}L${w * 0.44} ${h * 0.03}L${w * 0.6} ${h * 0.24}zM${w * 0.46} ${h * 0.8}L${w * 0.54} ${h * 0.97}L${w * 0.62} ${h * 0.72}z`))
    const body = new Path2D(`M${w * 0.02} ${h * 0.5}C${w * 0.1} ${h * 0.14} ${w * 0.4} ${h * 0.06} ${w * 0.62} ${h * 0.28}L${w * 0.83} ${h * 0.45}V${h * 0.55}L${w * 0.62} ${h * 0.72}C${w * 0.4} ${h * 0.94} ${w * 0.1} ${h * 0.86} ${w * 0.02} ${h * 0.5}z`)
    c.fillStyle = '#e4ecdf'
    c.fill(body)
    c.save()
    c.clip(body)
    c.fillStyle = '#7fb0b2'
    c.fillRect(0, 0, w, h * 0.46)
    c.fillStyle = '#4f7f88'
    c.fillRect(0, 0, w, h * 0.3)
    c.strokeStyle = '#4f7f88'
    c.lineWidth = 5
    for (let i = 0; i < 6; i++) c.beginPath(), c.arc(w * (0.27 + i * 0.09), h * 0.26, h * 0.1, 0.4, 2.7), c.stroke()
    c.restore()
    c.strokeStyle = '#4f7f88'
    c.lineWidth = 4
    c.beginPath()
    c.arc(w * 0.13, h * 0.5, h * 0.24, -0.9, 0.9)
    c.stroke()
    c.fillStyle = '#1e2e30'
    c.beginPath()
    c.arc(w * 0.1, h * 0.43, 7, 0, 7)
    c.fill()
  }
  if (f.dye) {
    c.globalCompositeOperation = 'source-atop'
    const q = c.createRadialGradient(w * 0.42, h * 0.5, 0, w * 0.42, h * 0.5, w * 0.46)
    q.addColorStop(0, css(f.dye, 0.95))
    q.addColorStop(0.55, css(f.dye, 0.6))
    q.addColorStop(1, css(f.dye, 0.1))
    c.fillStyle = q
    c.fillRect(0, 0, w, h)
  }
  c.globalCompositeOperation = 'destination-out'
  c.fillStyle = '#000'
  const r = h * 0.62
  if (f.from > 0) c.fillRect(0, 0, w * f.from - r * 0.55, h), c.beginPath(), c.arc(w * f.from - r * 0.72, h * 0.5, r, 0, 7), c.fill()
  if (f.to < 1) c.fillRect(w * f.to + r * 0.55, 0, w, h), c.beginPath(), c.arc(w * f.to + r * 0.72, h * 0.5, r, 0, 7), c.fill()
}
