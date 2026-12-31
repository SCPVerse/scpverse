// The water, the line, two lamps, and SCP-3000: a moray whose head is wider than a diver is tall, and whose body has no
// end in sight. Drawn in profile; the light shows one piece at a time.
export interface Sea { depth: number; /** 0 to 1: how much of the grey fluid hangs around the neck. */ grey: number; /** 0 to 1: how full the flask is. */ flask: number; lamp(who: 'y' | 'g'): void; stop(): void }
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k)
const rgb = (c: number[], a = 1) => `rgb(${c.map(Math.round).join(' ')} / ${a})`
const WATER: [number, number[]][] = [[0, [104, 158, 148]], [90, [44, 104, 106]], [260, [14, 52, 58]], [480, [9, 27, 34]], [900, [5, 12, 17]]]
const at = (d: number) => {
  for (let i = 1; i < WATER.length; i++) if (d <= WATER[i][0]) return mix(WATER[i - 1][1], WATER[i][1], Math.max(0, (d - WATER[i - 1][0]) / (WATER[i][0] - WATER[i - 1][0])))
  return WATER[WATER.length - 1][1]
}

/** Its profile, looking left, with the tip of the snout at 0,0. The tape uses it too. */
export const EEL = {
  head: 'M0 -6 C6 -44 42 -72 104 -84 C168 -97 226 -134 312 -170 C432 -220 610 -262 1000 -250 L1000 330 C700 340 470 300 340 214 C262 164 150 146 74 118 C44 106 30 92 34 80 C100 92 178 84 238 48 C168 62 84 52 22 26 C4 18 -3 8 0 -6z',
  gape: 'M22 26 C84 52 168 62 238 48 C178 84 100 92 34 80 C40 62 34 44 22 26z',
  teeth: 'M40 34l2 24 5-22z M58 41l2 14 4-12z M76 46l3 27 6-25z M97 51l2 14 4-13z M116 54l3 22 5-21z M140 56l2 13 4-13z M160 56l3 14 4-14z M48 82l5-22 3 23z M72 86l3-13 3 14z M92 88l6-25 3 25z M122 87l4-14 3 13z M146 83l5-17 2 15z',
}

export function sea(cv: HTMLCanvasElement, calm: boolean): Sea {
  const c = cv.getContext('2d')!
  const lit = document.createElement('canvas')
  const k = lit.getContext('2d')!
  let w = 0, h = 0, raf = 0, last = 0, speaking = { y: 0, g: 0 }, open = 0
  const aim = { x: 0.62, y: 0.66, tx: 0.62, ty: 0.66 }
  const snow = Array.from({ length: 150 }, (_, i) => ({ x: ((i * 7919) % 1000) / 1000, y: ((i * 6101) % 1000) / 1000, z: 0.3 + ((i * 3571) % 700) / 1000 }))
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 1.5)
    w = cv.clientWidth
    h = cv.clientHeight
    for (const x of [cv, lit]) { x.width = Math.max(1, w * r); x.height = Math.max(1, h * r) }
    c.setTransform(r, 0, 0, r, 0, 0)
    k.setTransform(r, 0, 0, r, 0, 0)
  }
  const ro = new ResizeObserver(size)
  ro.observe(cv)
  size()

  const at2 = (d: number) => {
    const near = Math.min(1, Math.max(0, (d - 330) / 560))
    // the head comes in from the right as you go down, and at the very end turns a little towards the light
    const s = (w < 600 ? w / 470 : Math.max(w / 1050, h / 820)) * (0.42 + near * 0.86)
    return w < 600 ? { near, s, x: w * (0.7 - near * 0.62), y: h * (0.9 - near * 0.4) } : { near, s, x: w * (0.92 - near * 0.5), y: h * (1.08 - near * 0.36) }
  }
  const HEAD = new Path2D(EEL.head)
  const GAPE = new Path2D(EEL.gape)
  const rnd = (i: number, k2: number) => { const v = Math.sin(i * 127.1 + k2 * 311.7) * 43758.5453; return v - Math.floor(v) }
  const SPOTS = Array.from({ length: 420 }, (_, i) => { const far = rnd(i, 1); return { x: 10 + far * 960, y: -250 + rnd(i, 2) * 580, r: (2 + rnd(i, 3) * 8) * (0.55 + far * 1.3), e: 0.5 + rnd(i, 4) * 0.45, a: rnd(i, 5) } })
  // Drawn once, then moved: stroking 300 px of eel sixty times a second is more than a laptop should do.
  type Piece = { lit: HTMLCanvasElement; dim: HTMLCanvasElement; x: number; y: number; w: number; h: number }
  const piece = (x: number, y: number, pw: number, ph: number, paint: (g: CanvasRenderingContext2D, glow: boolean) => void): Piece => {
    const make = (glow: boolean) => {
      const e = document.createElement('canvas')
      const q = w < 600 ? 0.6 : 0.8
      e.width = Math.round(pw * q); e.height = Math.round(ph * q)
      const g = e.getContext('2d')!
      g.scale(q, q); g.translate(-x, -y)
      paint(g, glow)
      return e
    }
    return { lit: make(false), dim: make(true), x, y, w: pw, h: ph }
  }
  /** A length of body: a tube with a lit back and a pale belly, spotted along its path. */
  const coil = (path: string, wide: number, far: number) => (g: CanvasRenderingContext2D, glow: boolean) => {
    const q = new Path2D(path)
    if (glow) { g.strokeStyle = rgb([92, 122, 128], 0.1 * (1 - far)); g.lineWidth = wide; g.stroke(q); return }
    const f = 1 - far * 0.55
    for (const [k2, col] of [[1, [30, 30, 28]], [0.94, [70, 66, 48]], [0.76, [92, 86, 60]], [0.54, [116, 107, 74]], [0.28, [138, 128, 90]]] as [number, number[]][]) { g.strokeStyle = rgb(col.map((v) => v * f)); g.lineWidth = wide * k2; g.stroke(q) }
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    el.setAttribute('d', path)
    const len = el.getTotalLength()
    for (let i = 0; i < 260; i++) {
      const o = el.getPointAtLength((len * ((i * 6101) % 1000)) / 1000), v = (((i * 7919) % 1000) / 1000 - 0.5) * wide * 0.84, r = (4 + ((i * 3571) % 13)) * (wide / 260)
      g.fillStyle = i % 4 ? rgb([34, 31, 24], 0.55) : rgb([206, 192, 140].map((c2) => c2 * f), 0.3)
      g.beginPath(); g.ellipse(o.x + v * 0.25, o.y + v, r * 1.3, r, 0.3, 0, 7); g.fill()
    }
  }
  const face = (g: CanvasRenderingContext2D, glow: boolean) => {
    if (glow) {
      g.fillStyle = rgb([92, 122, 128], 0.1); g.fill(HEAD)
      g.strokeStyle = rgb([150, 178, 170], 0.26); g.lineWidth = 2; g.stroke(HEAD)
      return
    }
    const f = g.createLinearGradient(0, -220, 0, 260)
    f.addColorStop(0, '#2f2b1d'); f.addColorStop(0.3, '#5f5636'); f.addColorStop(0.55, '#8d7f54'); f.addColorStop(0.72, '#76694a'); f.addColorStop(1, '#2d2820')
    g.fillStyle = f; g.fill(HEAD)
    g.save(); g.clip(HEAD)
    for (const o of SPOTS) {
      g.fillStyle = o.a < 0.7 ? `rgb(30 26 18 / ${0.25 + o.a * 0.5})` : 'rgb(196 180 124 / .28)'
      g.beginPath(); g.ellipse(o.x, o.y, o.r, o.r * o.e, -0.35, 0, 7); g.fill()
    }
    // the folds of the throat, and the one round opening of the gill
    g.strokeStyle = 'rgb(34 28 22 / .5)'; g.lineWidth = 3
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(250 + i * 26, 60 + i * 6); g.quadraticCurveTo(284 + i * 30, 120 + i * 10, 262 + i * 40, 200 + i * 14); g.stroke() }
    g.fillStyle = '#17130f'; g.beginPath(); g.ellipse(520, 40, 20, 32, 0.2, 0, 7); g.fill()
    const lump = (x: number, y: number, rx: number, ry: number, c2: string) => { const q = g.createRadialGradient(x, y, 0, x, y, rx); q.addColorStop(0, c2); q.addColorStop(1, 'rgb(0 0 0 / 0)'); g.save(); g.translate(0, y); g.scale(1, ry / rx); g.translate(0, -y); g.fillStyle = q; g.fillRect(x - rx, y - rx, rx * 2, rx * 2); g.restore() }
    lump(250, 6, 130, 74, 'rgb(186 170 118 / .4)'); lump(70, -52, 90, 24, 'rgb(232 226 190 / .3)'); lump(420, -120, 260, 60, 'rgb(170 158 112 / .28)'); lump(150, 116, 150, 40, 'rgb(12 10 8 / .5)'); lump(98, -30, 48, 34, 'rgb(12 10 8 / .7)')
    g.lineWidth = 2
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(236 + i * 9, 34 - i * 5); g.quadraticCurveTo(254 + i * 11, 48, 246 + i * 12, 66 + i * 6); g.stroke() }
    g.restore()
    g.fillStyle = '#120c0e'; g.fill(GAPE)
    g.fillStyle = '#b9b190'; g.fill(new Path2D(EEL.teeth))
    g.strokeStyle = 'rgb(28 22 16 / .85)'; g.lineWidth = 3; g.stroke(HEAD)
    // nostrils stand out like two short pipes
    g.strokeStyle = '#6d6440'; g.lineWidth = 9; g.beginPath(); g.moveTo(16, -34); g.lineTo(-6, -50); g.stroke()
  }
  let parts: Piece[] | null = null
  const build = () => (parts ??= [
    piece(-740, 250, 2000, 560, coil('M-740 520 C-360 330 -80 420 180 560 S760 760 1260 470', 250, 0.75)),
    piece(-900, -600, 2200, 420, coil('M-900 -330 C-420 -470 100 -330 520 -420 S1000 -560 1300 -420', 210, 0.9)),
    piece(-900, -120, 2200, 760, coil('M1300 -60 C1050 120 860 330 420 430 S-420 560 -900 380', 300, 0.4)),
    piece(-20, -280, 1030, 640, face),
  ])

  /** `glow` draws only the outline the water itself gives away. */
  const body = (g: CanvasRenderingContext2D, d: number, t: number, glow: boolean) => {
    const p = at2(d)
    if (p.near <= 0) return
    const br = calm ? 0 : Math.sin(t * 0.42) * 6
    const [a, b, e, f] = build()
    const put = (o: Piece, dy: number) => g.drawImage(glow ? o.dim : o.lit, o.x, o.y + dy, o.w, o.h)
    g.save()
    g.translate(p.x, p.y)
    g.scale(p.s, p.s)
    g.globalAlpha = Math.min(1, p.near * 2.2)
    // further loops of the same animal, behind and below
    put(a, br)
    put(b, -br)
    put(e, br * 0.6)
    g.rotate((open * -0.05) + (calm ? 0 : Math.sin(t * 0.21) * 0.012))
    put(f, 0)
    // a small round eye, set far forward. It has no lid: it only turns.
    const look = open * 6
    if (!glow || open > 0.03) {
      g.globalAlpha = glow ? 0.55 * open : 1
      g.fillStyle = '#1a1510'; g.beginPath(); g.arc(98, -44, 18, 0, 7); g.fill()
      const iris = g.createRadialGradient(98 - look * 0.5, -44, 2, 98, -44, 14)
      iris.addColorStop(0, '#0c0a0c'); iris.addColorStop(0.58, '#0c0a0c'); iris.addColorStop(0.68, '#a58f4c'); iris.addColorStop(1, '#d8c78c')
      g.fillStyle = iris; g.beginPath(); g.arc(98, -44, 13.5, 0, 7); g.fill()
      g.fillStyle = `rgb(255 252 230 / ${0.15 + open * 0.5})`; g.beginPath(); g.arc(94 - look * 0.3, -49, 1.8, 0, 7); g.fill()
    }
    g.restore()
  }
  /** Y-909, seeping through the skin a metre behind the head and hanging there. */
  const murk = Array.from({ length: 46 }, (_, i) => ({ a: ((i * 6101) % 628) / 100, r: ((i * 3571) % 1000) / 1000, z: 0.5 + ((i * 7919) % 500) / 1000 }))
  const fluid = (d: number, t: number) => {
    if (me.grey < 0.02) return
    const p = at2(d), x = p.x + 210 * p.s, y = p.y - 150 * p.s, R = 210 * p.s
    for (const m of murk) {
      const a = m.a + (calm ? 0 : t * 0.05 * m.z), q = R * m.r, px = x + Math.cos(a) * q * 1.25 - 40 * p.s, py = y + Math.sin(a) * q * 0.55 - m.z * 24
      const g = c.createRadialGradient(px, py, 0, px, py, R * 0.42 * m.z)
      g.addColorStop(0, rgb([58, 60, 66], 0.2 * me.grey)); g.addColorStop(1, rgb([58, 60, 66], 0))
      c.fillStyle = g; c.fillRect(px - R, py - R, R * 2, R * 2)
    }
  }

  // helmet, tank, trunk, legs hanging
  const SUIT = ['M-15 6 Q-22 38 -12 58 L12 58 Q22 38 15 6z', 'M-24 8 h9 v38 h-9z', 'M-11 56 L-15 94 L-24 104 L-6 101 L0 60z', 'M11 56 L13 92 L4 103 L23 101 L20 58z', 'M13 14 Q30 14 25 -8 L17 -9 Q19 4 8 8z'].map((p) => new Path2D(p))
  const diver = (x: number, y: number, col: number[], n: number, t: number, flip: number) => {
    const s = Math.min(1.25, w / 620)
    c.save()
    c.translate(x, y + (calm ? 0 : Math.sin(t * 0.8 + flip) * 5))
    c.scale(s * flip, s)
    const g = c.createRadialGradient(20, -14, 0, 20, -14, 90 + n * 50)
    g.addColorStop(0, rgb(col, 0.6 + n * 0.35)); g.addColorStop(1, rgb(col, 0))
    c.fillStyle = g
    c.fillRect(-150, -170, 340, 320)
    c.fillStyle = rgb([24, 30, 36])
    c.strokeStyle = rgb(col, 0.55)
    c.lineWidth = 1.5
    for (const q of SUIT) { c.fill(q); c.stroke(q) }
    c.beginPath(); c.arc(0, -9, 17, 0, 7); c.fill(); c.stroke()
    c.fillStyle = rgb(col, 0.35); c.beginPath(); c.ellipse(6, -9, 8, 9, 0, 0, 7); c.fill()
    c.fillStyle = rgb(col); c.beginPath(); c.arc(21, -14, 5 + n * 2, 0, 7); c.fill()
    c.restore()
  }

  /** The flask at the end of the line. It fills from the bottom. */
  const GLASS = new Path2D('M-9 -44 h18 v20 q22 8 22 34 q0 28 -31 28 q-31 0 -31 -28 q0 -26 22 -34z')
  const flask = (y: number) => {
    const x = w * 0.5, s = Math.min(1.4, w / 460)
    c.save(); c.translate(x, y); c.scale(s, s)
    const glass = GLASS
    c.fillStyle = 'rgb(206 226 224 / .2)'; c.fill(glass)
    c.save(); c.clip(glass)
    c.fillStyle = '#3d3f47'; c.fillRect(-40, 38 - me.flask * 66, 80, 80)
    c.fillStyle = 'rgb(140 144 152 / .6)'; c.fillRect(-40, 38 - me.flask * 66, 80, me.flask ? 2.5 : 0)
    c.restore()
    c.strokeStyle = '#d8e6e2'; c.lineWidth = 2.4; c.stroke(glass)
    c.fillStyle = '#c9a24e'; c.fillRect(-13, -54, 26, 12)
    c.restore()
  }

  const mask = document.createElement('canvas')
  const mk = mask.getContext('2d')!
  const eyeMask = (m: CanvasGradient, x: number, y: number, r: number) => {
    if (mask.width !== lit.width || mask.height !== lit.height) { mask.width = lit.width; mask.height = lit.height }
    mk.setTransform(k.getTransform())
    mk.clearRect(0, 0, w, h)
    mk.fillStyle = m
    mk.fillRect(0, 0, w, h)
    const e = mk.createRadialGradient(x, y, 0, x, y, r)
    e.addColorStop(0, `rgb(0 0 0 / ${0.95 * open})`); e.addColorStop(0.5, `rgb(0 0 0 / ${0.6 * open})`); e.addColorStop(1, 'rgb(0 0 0 / 0)')
    mk.fillStyle = e
    mk.fillRect(0, 0, w, h)
    return mask
  }

  const me: Sea = {
    depth: 0,
    grey: 0,
    flask: 0,
    lamp: (who) => void (speaking[who] = 1),
    stop() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move) },
  }
  const move = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    aim.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    aim.ty = Math.min(0.95, Math.max(0.3, (e.clientY - r.top) / r.height))
  }
  window.addEventListener('pointermove', move, { passive: true })

  // scrolled away, down to the file: the water waits
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[e.length - 1].isIntersecting))
  io.observe(cv)
  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame)
    if (!seen || document.hidden || ms - last < (calm ? 120 : 24)) return
    last = ms
    const t = ms / 1000, d = me.depth, px = 7
    aim.x += (aim.tx - aim.x) * (calm ? 1 : 0.07)
    aim.y += (aim.ty - aim.y) * (calm ? 1 : 0.07)
    open += ((d > 860 ? 1 : 0) - open) * (calm ? 1 : 0.008)
    speaking = { y: speaking.y * 0.985, g: speaking.g * 0.985 }
    const bg = c.createLinearGradient(0, 0, 0, h)
    bg.addColorStop(0, rgb(at(Math.max(0, d - 40)))); bg.addColorStop(1, rgb(at(d + 90)))
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    if (d < 170) {
      // daylight coming through, only near the top
      c.fillStyle = rgb([226, 244, 226], 0.09 * (1 - d / 170))
      for (let i = 0; i < 7; i++) { const x = w * (i / 6) + (calm ? 0 : Math.sin(t * 0.25 + i) * 30); c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 50, -10); c.lineTo(x + 10 - (i - 3) * 60, h); c.lineTo(x - 120 - (i - 3) * 60, h); c.fill() }
    }
    body(c, d, t, true)
    // my light: what it touches is drawn apart and cut to its shape
    const lx = aim.x * w, ly = aim.y * h, lr = Math.min(w * 0.72, 470) * (0.75 + Math.min(1, d / 900) * 0.45)
    // above it there is nothing for the light to touch
    if (at2(d).near > 0) {
      k.globalCompositeOperation = 'source-over'
      k.clearRect(0, 0, w, h)
      body(k, d, t, false)
      k.globalCompositeOperation = 'destination-in'
      const m = k.createRadialGradient(lx, ly, lr * 0.1, lx, ly, lr)
      m.addColorStop(0, 'rgb(0 0 0 / .96)'); m.addColorStop(0.55, 'rgb(0 0 0 / .6)'); m.addColorStop(1, 'rgb(0 0 0 / 0)')
      k.fillStyle = m
      if (open > 0.02) {
        // the eye has a light of its own: both shapes are cut in one pass
        const p = at2(d), ex = p.x + 98 * p.s, ey = p.y - 44 * p.s, er = 190 * p.s
        const both = eyeMask(m, ex, ey, er)
        k.drawImage(both, 0, 0, w, h)
      } else k.fillRect(0, 0, w, h)
      c.drawImage(lit, 0, 0, w, h)
    }
    const dark = Math.min(1, d / 420)
    const cone = c.createRadialGradient(lx, ly, 0, lx, ly, lr)
    cone.addColorStop(0, rgb([232, 236, 214], 0.13 * dark)); cone.addColorStop(1, rgb([232, 236, 214], 0))
    c.fillStyle = cone
    c.fillRect(0, 0, w, h)
    c.fillStyle = rgb([236, 232, 214])
    for (const s of snow) {
      const y = (((s.y * h - d * px * s.z + (calm ? 0 : t * 5 * s.z)) % h) + h) % h
      const x = s.x * w + (calm ? 0 : Math.sin(t * 0.3 + s.y * 20) * 6)
      const shine = Math.max(0.1 * (1 - dark) + 0.05, 1 - Math.hypot(x - lx, y - ly) / lr)
      c.globalAlpha = 0.65 * shine * s.z
      c.fillRect(x, y, 1.3 + s.z, 1.3 + s.z)
    }
    c.globalAlpha = 1
    // the line, with a painted band every fifty metres
    const sway = (y: number) => w * 0.5 + (calm ? 0 : Math.sin(t * 0.4 + y * 0.006) * 5)
    const stop = d > 800 ? h * (w < 600 ? 0.4 : 0.46) + (890 - d) * px : h + 10
    c.strokeStyle = rgb([222, 206, 170], 0.75)
    c.lineWidth = 3
    c.beginPath(); for (let y = -10; y <= stop - 40; y += 20) c.lineTo(sway(y), y); c.stroke()
    c.strokeStyle = rgb([206, 74, 52]); c.lineWidth = 6
    for (let q = Math.floor((d - 100) / 50) * 50; q < d + 150; q += 50) { const y = h * 0.4 + (q - d) * px; if (q > 0 && y < stop - 60) { c.beginPath(); c.moveTo(sway(y), y); c.lineTo(sway(y + 12), y + 12); c.stroke() } }
    fluid(d, t)
    if (d > 800) flask(stop)
    const gap = Math.min(w * 0.3, 270)
    diver(w * 0.5 - gap, h * 0.36, [246, 200, 72], speaking.y, t, 1)
    diver(w * 0.5 + gap, h * 0.27, [104, 214, 142], speaking.g, t, -1)
  }
  raf = requestAnimationFrame(frame)
  return me
}
