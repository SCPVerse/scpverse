// SCP-131: a floor to be mopped, and nothing else on the screen. What stands on it is only seen in it, upside down, and only
// where it has been cleaned: the visitor works with their back to the room and knows it by its reflection.
import { BLUE, ease, lim, mix, oval, rnd, sheet, type G, type Pod, type Pt } from './scp131-pods'
import { box2 as box, bulk, C, line2 as line } from './scp131-art'

export interface Floor {
  /** The strip of real room above the floor, 0 in the cell. */
  top: number
  u: number
  size(w: number, h: number, dpr: number): void
  /** Mops from one point to the next. Gives back how much of the floor is done, 0 to 1. */
  wipe(a: Pt, b: Pt): number
  done(): number
  /** Water moves, and the picture in it breaks for a moment. */
  stir(y: number, k: number): void
  drip(x: number, y: number): void
  draw(g: G, o: Show): void
  mop: { x: number; y: number; vx: number; vy: number; r: number }
}
export interface Show { t: number; dt: number; pods: [Pod, Pod]; calm: boolean; lamp: number; up: number; clear: number }
const NX = 14

export function floorOf(kind: 'cell' | 'side'): Floor {
  const cell = kind === 'cell'
  let W = 1, H = 1, k = 1, u = 2, top = 0, ny = 10
  let mirror = sheet(1, 1), room = sheet(1, 1), dirt = sheet(1, 1), wet = sheet(1, 1)
  let body = sheet(1, 1)
  let grid: Uint8Array = new Uint8Array(1)
  let hit = 0
  const stirs: { y: number; k: number }[] = []
  const drips: { x: number; y: number; t: number }[] = []
  const mop = { x: 0, y: 0, vx: 0, vy: 0, r: 60 }
  const sway: number[] = Array(15).fill(0)

  const paintDirt = () => {
    const g = dirt.getContext('2d')!
    g.setTransform(k, 0, 0, k, 0, 0)
    g.clearRect(0, 0, W, H)
    g.save()
    g.beginPath()
    g.rect(0, top, W, H - top)
    g.clip()
    // two weeks of it: dull all over, darker where things dried
    g.fillStyle = cell ? 'rgb(74 62 50 / 0.95)' : 'rgb(168 147 112 / 0.94)'
    g.fillRect(0, top, W, H - top)
    for (let i = 0; i < 46; i++) {
      const [x, y] = [rnd(i) * W, top + rnd(i + 60) * (H - top)]
      const r = (0.05 + rnd(i + 120) * 0.15) * Math.max(W, H)
      const q = g.createRadialGradient(x, y, 0, x, y, r)
      const c = cell ? (i % 3 ? '50 38 29' : '96 80 62') : i % 3 ? '134 112 78' : '190 170 134'
      q.addColorStop(0, `rgb(${c} / 0.42)`)
      q.addColorStop(0.7, `rgb(${c} / 0.24)`)
      q.addColorStop(1, `rgb(${c} / 0)`)
      g.fillStyle = q
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    g.lineCap = 'round'
    for (let i = 0; i < 30; i++) {
      const [x, y] = [rnd(i + 7) * W, top + rnd(i + 77) * (H - top)]
      g.strokeStyle = cell ? 'rgb(36 26 19 / 0.4)' : 'rgb(120 98 64 / 0.32)'
      g.lineWidth = 2 + rnd(i + 3) * 9
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + 40 * (rnd(i + 1) - 0.5), y + 14, x + (rnd(i + 2) - 0.5) * W * 0.22, y + (rnd(i + 9) - 0.3) * 50)
      g.stroke()
    }
    for (let i = 0; i < 240; i++) oval(g, cell ? 'rgb(30 22 16 / 0.5)' : 'rgb(110 88 56 / 0.45)', rnd(i + 500) * W, top + rnd(i + 900) * (H - top), 0.7 + rnd(i + 40) * 2.2)
    if (!cell) {
      // somebody went through here on two wheels
      g.lineWidth = 5
      g.strokeStyle = 'rgb(96 74 42 / 0.4)'
      for (const d of [0, 26]) {
        g.beginPath()
        g.moveTo(-10, top + 90 + d)
        g.bezierCurveTo(W * 0.4, top + 30 + d, W * 0.5, top + (H - top) * 0.7 + d, W + 10, top + (H - top) * 0.5 + d)
        g.stroke()
      }
    }
    g.restore()
  }
  /** The side room as it stands, with its feet on `top`: a wall, a door into the next room, and the window of that door. */
  const paintRoom = () => {
    const g = room.getContext('2d')!
    g.setTransform(k, 0, 0, k, 0, 0)
    g.clearRect(0, 0, W, H)
    if (cell) return
    const up = H / u
    g.translate(0, H)
    g.scale(u, u)
    const w = W / u
    const q = g.createLinearGradient(0, -up, 0, 0)
    q.addColorStop(0, C.wall)
    q.addColorStop(1, C.wall2)
    g.fillStyle = q
    g.fillRect(0, -up, w, up)
    box(g, C.dado, 0, -46, w, 46)
    box(g, C.rail, 0, -49, w, 3.4)
    box(g, C.skirt, 0, -8, w, 8)
    // where the window comes back from the floor, whatever the shape of the screen
    const fall = (H - top) / u
    const wy = Math.min(150, fall * 0.72)
    const x = w * (W < 820 ? 0.66 : 0.68)
    const hw = W < 820 ? 34 : 42
    box(g, C.rail, x - hw - 6, -210, hw * 2 + 12, 210)
    box(g, '#7b6f5f', x - hw, -204, hw * 2, 204)
    box(g, '#665b4d', x - hw, -204, 2, 204)
    box(g, C.steel, x - hw + 5, -24, hw * 2 - 10, 20, 1)
    const [ww, wh] = [hw * 1.36, Math.min(50, fall * 0.34)]
    box(g, '#4b4238', x - ww / 2 - 3, -wy - wh / 2 - 3, ww + 6, wh + 6, 3)
    g.save()
    g.beginPath()
    g.roundRect(x - ww / 2, -wy - wh / 2, ww, wh, 2)
    g.clip()
    const d = g.createLinearGradient(0, -wy - wh / 2, 0, -wy + wh / 2)
    d.addColorStop(0, '#6e665a')
    d.addColorStop(1, '#3a332c')
    g.fillStyle = d
    g.fillRect(x - ww, -wy - wh, ww * 2, wh * 2)
    // the room they would have been in
    g.translate(x + 3, -wy + wh * 1.5)
    bulk(g, wh * 1.86, '#0f0c0a', 0.95)
    g.restore()
    box(g, 'rgb(255 255 255 / 0.13)', x - ww / 2 + 3, -wy - wh / 2 + 2, ww * 0.16, wh - 4)
    // a shelf with paper and soap
    const sx = W < 820 ? 8 : 40
    for (const y of [-64, -100]) box(g, C.rail, sx, y, 46, 3)
    for (let i = 0; i < 3; i++) box(g, C.paper, sx + 3 + i * 14, -76, 12, 12, 2), oval(g, '#cbbd9f', sx + 9 + i * 14, -70, 2)
    box(g, C.brick, sx + 5, -114, 9, 14, 2)
    box(g, '#cbbd9f', sx + 18, -111, 10, 11, 2)
  }
  const size = (w: number, h: number, dpr: number) => {
    const same = w === W && h === H
    if (same) return
    const kept = hit / Math.max(1, grid.length)
    W = w
    H = h
    k = Math.min(1.5, dpr)
    const tall = W < 820 || W / H < 1
    u = cell ? (tall ? W / 150 : W / 270) : tall ? W / 165 : W / 330
    top = cell ? 0 : Math.round(H * (tall ? 0.36 : 0.34))
    mop.r = tall ? 52 : Math.max(74, W * 0.062)
    ny = Math.max(6, Math.round(((H - top) / W) * NX))
    grid = new Uint8Array(NX * ny)
    hit = 0
    const m = k * 0.7
    mirror = sheet(W * m, H * m)
    room = sheet(W * k, H * k)
    dirt = sheet(W * k, H * k)
    wet = sheet(W * k, H * k)
    mop.x = tall ? W * 0.3 : W * 0.24
    mop.y = tall ? H * 0.74 : H * 0.72
    paintRoom()
    paintDirt()
    if (kept > 0.05) {
      // the window changed shape: roughly the same amount of floor stays clean
      const y = top + (H - top) * kept
      for (let i = top + mop.r * 0.4; i < y; i += mop.r * 0.5) wipe([0, i], [W, i])
    }
  }
  const wipe = (a: Pt, b: Pt) => {
    const g = dirt.getContext('2d')!
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (mop.r * 0.28)))
    g.setTransform(k, 0, 0, k, 0, 0)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    for (let i = 1; i <= n; i++) {
      const [x, y] = [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]
      g.save()
      g.translate(x, y)
      g.scale(1, 0.62)
      const q = g.createRadialGradient(0, 0, mop.r * 0.45, 0, 0, mop.r * 1.1)
      q.addColorStop(0, 'rgb(0 0 0 / 0.75)')
      q.addColorStop(1, 'rgb(0 0 0 / 0)')
      g.fillStyle = q
      g.fillRect(-mop.r * 1.1, -mop.r * 1.1, mop.r * 2.2, mop.r * 2.2)
      g.restore()
      for (let c = 0; c < grid.length; c++) {
        if (grid[c]) continue
        const cx = ((c % NX) + 0.5) * (W / NX)
        const cy = top + (Math.floor(c / NX) + 0.5) * ((H - top) / ny)
        if (((cx - x) / (mop.r * 0.95)) ** 2 + ((cy - y) / (mop.r * 0.66)) ** 2 < 1) (grid[c] = 1), hit++
      }
    }
    g.restore()
    // the strands leave their lines
    const q = wet.getContext('2d')!
    q.setTransform(k, 0, 0, k, 0, 0)
    q.lineCap = 'butt'
    q.strokeStyle = cell ? 'rgb(255 244 222 / 0.025)' : 'rgb(255 255 250 / 0.05)'
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const l = Math.hypot(dx, dy) || 1
    for (let i = -4; i <= 4; i++) {
      const o = (i / 4) * mop.r * 0.8
      q.lineWidth = 1.5 + rnd(i + 20) * 4
      q.beginPath()
      q.moveTo(a[0] - (dy / l) * o, a[1] + (dx / l) * o * 0.62)
      q.lineTo(b[0] - (dy / l) * o, b[1] + (dx / l) * o * 0.62)
      q.stroke()
    }
    return hit / grid.length
  }

  /** Where the two of them touch the floor, in pixels. */
  const spot = (p: Pod): Pt => [p.x * u, cell ? H * 0.125 + p.d * u * 0.5 : top + 6 + p.d * u * 0.5]
  const boots = (g: G, x: number, y: number, face: number, c: string, sole: number, z = 1) => {
    // seen in the floor: soles first, and the legs going down
    g.save()
    g.translate(x, y)
    g.scale(face * u * z, u * z)
    for (const d of [-9, 8]) {
      line(g, c, 13, [[d - 3, 9], [d - 2, 78]])
      g.fillStyle = `rgb(222 208 180 / ${sole})`
      g.beginPath()
      g.moveTo(d - 11, 0.5)
      g.lineTo(d + 13, 0.5)
      g.quadraticCurveTo(d + 15, 4, d + 8, 5.5)
      g.quadraticCurveTo(d + 3, 9, d - 3, 9.5)
      g.lineTo(d - 11, 9)
      g.closePath()
      g.fill()
    }
    g.restore()
  }
  const paintMirror = (o: Show) => {
    const g = mirror.getContext('2d')!
    const m = mirror.width / W
    g.setTransform(m, 0, 0, m, 0, 0)
    g.globalAlpha = 1
    if (cell) {
      const q = g.createLinearGradient(0, 0, W, H * 0.25)
      q.addColorStop(0, '#8b7d69')
      q.addColorStop(0.5, '#6d6152')
      q.addColorStop(1, '#4b4238')
      g.fillStyle = q
      g.fillRect(0, 0, W, H)
      // the lamp of the cell
      const lx = W * 0.36
      const s = g.createRadialGradient(lx, H * 0.82, 0, lx, H * 0.82, H * 0.46)
      s.addColorStop(0, `rgb(255 240 205 / ${(0.34 * o.lamp).toFixed(3)})`)
      s.addColorStop(1, 'rgb(255 240 205 / 0)')
      g.fillStyle = s
      g.fillRect(0, 0, W, H)
      const tall = W < 820 || W / H < 1
      g.save()
      g.translate(W * (tall ? 0.83 : 0.8), H * 0.05)
      g.scale(u * (tall ? 1.1 : 1), -u * (tall ? 1.1 : 1))
      bulk(g, Math.min(176, (H * 0.86) / u), '#1b1612', 0.92)
      g.restore()
      // the two who hold the door, and whoever is mopping, all with their toes to the wall they can see
      if (!tall) for (const x of [0.036, 0.164]) boots(g, W * x, H * 0.05, 1, '#2c241e', 0.28, 0.82)
      boots(g, mix(W * (tall ? 0.14 : 0.27), W * (tall ? 0.34 : 0.4), lim(mop.x / W)), H * 0.2, -1, '#3a2e29', 0.62)
      if (o.lamp < 1) {
        g.fillStyle = `rgb(20 16 13 / ${((1 - o.lamp) * 0.55).toFixed(3)})`
        g.fillRect(0, 0, W, H)
      }
    } else {
      g.save()
      g.translate(0, top)
      g.scale(1, -1)
      g.drawImage(room, 0, -H, W, H)
      g.restore()
      g.fillStyle = 'rgb(214 197 162 / 0.34)'
      g.fillRect(0, top, W, H - top)
    }
    for (const p of o.pods) {
      const [x, y] = spot(p)
      g.save()
      g.translate(x, y)
      g.scale(u * 1.12, -u * 1.12)
      g.translate(-p.x, 0)
      if (cell) {
        // out of the light the body is hardly there; only the eye keeps its own colour
        const n = u * 1.12 * m
        const [bw, bh] = [44 * n, 52 * n]
        if (Math.abs(body.width - bw) > 1) body = sheet(bw, bh)
        const q = body.getContext('2d')!
        q.setTransform(1, 0, 0, 1, 0, 0)
        q.globalCompositeOperation = 'source-over'
        q.clearRect(0, 0, bw, bh)
        q.setTransform(n, 0, 0, n, 22 * n, 47 * n)
        q.translate(-p.x, 0)
        p.draw(q, o.calm)
        q.globalCompositeOperation = 'source-atop'
        q.fillStyle = 'rgb(38 30 24 / 0.6)'
        q.fillRect(p.x - 30, -60, 60, 70)
        g.drawImage(body, p.x - 22, -47, 44, 52)
        p.draw(g, o.calm, 'eye')
      } else p.draw(g, o.calm)
      g.restore()
    }
  }
  const eyeAt = (p: Pod): Pt => {
    const [x, y] = spot(p)
    return [x + Math.sin(p.pose().yaw) * 6.4 * u * 1.12, y + (p.h + 16.4) * u * 1.12]
  }
  const draw = (g: G, o: Show) => {
    paintMirror(o)
    if (!cell) g.drawImage(room, 0, 0, room.width, room.height, 0, top - H, W, H)
    // the picture in the water, in strips: still water keeps it whole
    const mw = mirror.width / W
    g.drawImage(mirror, 0, top * mw, mirror.width, (H - top) * mw, 0, top, W, H - top)
    const st = 2
    if (!o.calm && stirs.length) for (let y = top; y < H - st; y += st) {
      let dx = 0
      for (const s of stirs) {
        const near = Math.exp(-(((y - s.y) / (H * 0.12)) ** 2))
        dx += Math.sin(y * 0.105 + o.t * 9) * s.k * near * 15 + Math.sin(y * 0.23 - o.t * 13) * s.k * near * 7
      }
      if (Math.abs(dx) > 0.25) g.drawImage(mirror, 0, y * mw, mirror.width, (st + 1) * mw, dx, y, W, st + 1)
    }
    for (const s of stirs) s.k *= Math.exp(-o.dt * 2.1)
    while (stirs.length && stirs[0].k < 0.02) stirs.shift()
    g.globalAlpha = 1
    g.drawImage(wet, 0, 0, W, H)
    g.globalAlpha = 1 - o.clear
    g.drawImage(dirt, 0, 0, W, H)
    g.globalAlpha = 1
    if (cell) for (const p of o.pods) {
      // even a dull floor gives back something so blue
      const [x, y] = eyeAt(p)
      const r = 27 * u
      const q = g.createRadialGradient(x, y, 0, x, y, r)
      q.addColorStop(0, 'rgb(74 160 240 / 0.62)')
      q.addColorStop(0.24, 'rgb(60 140 225 / 0.3)')
      q.addColorStop(1, 'rgb(47 134 222 / 0)')
      g.fillStyle = q
      g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    else for (const p of o.pods) {
      const [x, y] = spot(p)
      g.save()
      g.translate(x, y)
      g.scale(u * 1.12, u * 1.12)
      oval(g, 'rgb(70 50 20 / 0.25)', 0, 0, 10, 2.2)
      g.translate(-p.x, 0)
      p.draw(g, o.calm)
      p.chat(g)
      g.restore()
    }
    for (const d of drips) {
      d.t += o.dt * 0.55
      for (const j of [0, 0.16]) {
        const q = d.t - j
        if (q <= 0 || q >= 1) continue
        g.strokeStyle = `rgb(255 246 226 / ${((1 - q) * 0.5).toFixed(3)})`
        g.lineWidth = 2
        g.beginPath()
        g.ellipse(d.x, d.y, q * 110, q * 60, 0, 0, 7)
        g.stroke()
      }
    }
    while (drips.length && drips[0].t > 1.2) drips.shift()
    // the mop, and its stick going up to a pair of hands that are out of the picture
    const [x, y] = [mop.x, mop.y - o.up * 10]
    const r = mop.r
    const hx = x + r * 0.5 - (x - W * 0.3) * 0.16
    line(g, '#6d4a22', r * 0.17, [[x, y - r * 0.34], [hx, -20]], 'butt')
    line(g, '#b08044', r * 0.09, [[x - r * 0.02, y - r * 0.34], [hx - r * 0.02, -20]], 'butt')
    oval(g, 'rgb(0 0 0 / 0.28)', x, y + r * 0.2, r * 1.02, r * 0.5)
    for (let i = 0; i < sway.length; i++) {
      const a = (i / (sway.length - 1) - 0.5) * 2
      sway[i] += ((-mop.vx * 0.0007 - sway[i]) * (o.calm ? 20 : 9 + (i % 4))) * o.dt
      const ex = x + a * r * 0.92 + lim(sway[i], -0.8, 0.8) * r * 0.75
      const ey = y + r * (0.3 + (1 - a * a) * 0.32) + (i % 3) * 3 - mop.vy * 0.012
      g.strokeStyle = ['#e9dcc0', '#d6c5a0', '#f4ead4'][i % 3]
      g.lineCap = 'round'
      g.lineWidth = r * 0.17
      g.beginPath()
      g.moveTo(x + a * r * 0.3, y - r * 0.26)
      g.quadraticCurveTo(x + a * r * 0.85, y - r * 0.12, ex, ey)
      g.stroke()
    }
    box(g, C.brick, x - r * 0.38, y - r * 0.42, r * 0.76, r * 0.24, r * 0.08)
    box(g, 'rgb(255 255 255 / 0.2)', x - r * 0.34, y - r * 0.4, r * 0.68, r * 0.05, 2)
  }
  return {
    get top() { return top },
    get u() { return u },
    size, wipe, draw, mop,
    done: () => hit / Math.max(1, grid.length),
    stir: (y, v) => {
      const last = stirs[stirs.length - 1]
      if (last && Math.abs(last.y - y) < H * 0.06) last.k = Math.min(1, Math.max(last.k, v))
      else if (stirs.push({ y, k: v }) > 7) stirs.shift()
    },
    drip: (x, y) => void drips.push({ x, y, t: 0 }),
  }
}

// ------------------------------------------------------------------ out of the lift
/** The corridor from inside the lift, the two of them on the other side of the line, and the doors. */
export const liftView = (g: G, W: number, H: number, pods: [Pod, Pod], shut: number, calm: boolean, u: number, fy: number) => {
  const q = g.createLinearGradient(0, 0, 0, fy)
  q.addColorStop(0, C.wall)
  q.addColorStop(1, C.wall2)
  g.fillStyle = q
  g.fillRect(0, 0, W, fy)
  const back = fy - 34 * u * 0.34
  box(g, C.dado, 0, back - 44 * u * 0.62, W, H)
  box(g, C.rail, 0, back - 46 * u * 0.62, W, 3 * u * 0.62)
  box(g, C.skirt, 0, back - 6 * u, W, 6 * u)
  const f = g.createLinearGradient(0, back, 0, H)
  f.addColorStop(0, '#d8c7a5')
  f.addColorStop(0.45, '#cdb991')
  f.addColorStop(1, '#b49d74')
  g.fillStyle = f
  g.fillRect(0, back, W, H - back)
  const l = g.createRadialGradient(W * 0.5, fy, 10, W * 0.5, fy, W * 0.6)
  l.addColorStop(0, 'rgb(255 253 240 / 0.6)')
  l.addColorStop(1, 'rgb(255 253 240 / 0)')
  g.fillStyle = l
  g.fillRect(0, 0, W, H)
  for (const flip of [1, 0]) for (const p of pods) {
    g.save()
    g.translate(W / 2, fy + p.d * u * 0.5)
    g.scale(u, flip ? -u : u)
    if (flip) g.globalAlpha = 0.24
    else oval(g, 'rgb(70 50 20 / 0.28)', p.x, 0, 11, 2.4)
    p.draw(g, calm)
    if (!flip) p.chat(g)
    g.restore()
  }
  // the sill, the frame and the two leaves
  const gap = W / 2 + 4
  for (const s of [-1, 1]) {
    const x = s < 0 ? -gap + (shut * gap) - 4 : W - shut * gap + 4
    const m = g.createLinearGradient(x, 0, x + gap, 0)
    m.addColorStop(0, s < 0 ? '#8d8270' : '#cabfab')
    m.addColorStop(0.5, '#b4a994')
    m.addColorStop(1, s < 0 ? '#cabfab' : '#8d8270')
    g.fillStyle = m
    g.fillRect(x, 0, gap, H)
    g.fillStyle = 'rgb(255 255 255 / 0.05)'
    for (let i = 0; i < 40; i++) g.fillRect(x + rnd(i) * gap, 0, 1, H)
    if (shut > 0) box(g, 'rgb(40 30 20 / 0.55)', s < 0 ? x + gap - 2 : x, 0, 2, H)
  }
  const edge = Math.max(12, W * 0.03)
  for (const x of [0, W - edge]) box(g, '#6d6353', x, 0, edge, H)
  box(g, 'rgb(255 255 255 / 0.18)', edge - 2, 0, 2, H)
}
export const shine = BLUE
export const slow = ease
