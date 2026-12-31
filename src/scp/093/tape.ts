// The tape of SCP-093: a disc that runs, a field the camera sees in another colour, a rope that comes back at a right
// angle, and the one thing that stops the disc: a mirror under it.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const RED = [209, 50, 31]
const BLUE = [47, 107, 208]
const ROPE = '#ff6a13'
const blend = (a: number[], b: number[], k: number) => a.map((v, i) => mix(v, b[i], k))

/** The stone, face on: circles, and marks nobody has read. `turned` in radians. */
const stone = (g: G, x: number, y: number, r: number, turned: number, c = RED, flat = 1) => {
  g.save()
  g.translate(x, y)
  g.scale(1, flat)
  oval(g, rgb(c, 0.42), 0, r * 0.09, r)
  oval(g, rgb(c), 0, 0, r)
  g.rotate(turned)
  g.strokeStyle = 'rgb(30 4 0 / 0.62)'
  g.lineCap = 'round'
  for (const [q, w] of [[0.91, 0.02], [0.66, 0.05], [0.42, 0.03], [0.27, 0.05], [0.09, 0.05]]) {
    g.lineWidth = r * w
    g.beginPath()
    g.arc(0, 0, r * q, 0, 7)
    g.stroke()
  }
  g.lineWidth = r * 0.04
  for (let i = 0; i < 20; i++) {
    g.save()
    g.rotate((i / 20) * Math.PI * 2)
    g.translate(0, -r * 0.79)
    g.beginPath()
    const n = i % 4
    if (n === 0) g.moveTo(-r * 0.05, r * 0.06), g.lineTo(0, -r * 0.06), g.lineTo(r * 0.05, r * 0.06)
    else if (n === 1) g.moveTo(-r * 0.05, -r * 0.05), g.lineTo(r * 0.05, r * 0.05), g.moveTo(r * 0.05, -r * 0.05), g.lineTo(-r * 0.05, r * 0.05)
    else if (n === 2) g.moveTo(0, -r * 0.07), g.lineTo(0, r * 0.07), g.moveTo(-r * 0.05, 0), g.lineTo(r * 0.05, 0)
    else g.arc(0, 0, r * 0.05, 0, 5)
    g.stroke()
    g.restore()
  }
  for (let i = 0; i < 3; i++) {
    g.rotate(Math.PI / 3)
    g.beginPath()
    g.moveTo(0, -r * 0.24)
    g.lineTo(0, r * 0.24)
    g.stroke()
  }
  g.restore()
}

// ---- the corridor it runs along
const run = (s: Shot) => {
  const { g, w, h, k } = s
  const floor = h * 0.72
  fill(s, rgb([92, 104, 104], 0.62))
  poly(g, rgb([92, 104, 104], 0.4), [0, floor, w, floor, w, h, 0, h])
  // it gets faster: the wall goes by at the same pace
  const far = s.calm ? 0.3 : k * k * 5.2
  const go = far * h * 1.7
  g.fillStyle = rgb([92, 104, 104], 0.5)
  for (let i = 0; i < 9; i++) {
    const x = ((i * h * 0.62 - go * 0.9) % (h * 5.58) + h * 5.58) % (h * 5.58) - h * 0.6
    g.fillRect(x, h * 0.12, h * 0.025, floor - h * 0.12)
  }
  g.fillStyle = rgb([92, 104, 104], 0.34)
  g.fillRect(0, floor - h * 0.05, w, h * 0.05)
  const r = h * 0.13
  const x = w * mix(0.24, 0.5, ease(k))
  // a chair in the way is no longer whole
  const cx = w * 1.5 - go * 0.62
  const past = cx < x + r
  g.strokeStyle = '#1c2322'
  g.lineCap = 'round'
  g.lineWidth = h * 0.018
  const leg = (a: number, b: number, c: number, d: number, i: number) => {
    const f = past ? Math.min(1, (x + r - cx) / (h * 0.8)) : 0
    const t = f * (rnd(i) - 0.35) * 2.2
    g.save()
    g.translate(cx + (a + c) * h * 0.5 + f * (rnd(i + 4) - 0.2) * h * 0.4, floor + (b + d) * h * 0.5 - Math.sin(f * 3.1) * h * (0.1 + rnd(i + 7) * 0.22))
    g.rotate(t)
    g.beginPath()
    g.moveTo((a - c) * h * 0.5, (b - d) * h * 0.5)
    g.lineTo((c - a) * h * 0.5, (d - b) * h * 0.5)
    g.stroke()
    g.restore()
  }
  leg(0, 0, 0.02, -0.2, 1), leg(0.2, 0, 0.18, -0.2, 2), leg(0, -0.2, 0.2, -0.2, 3), leg(0.2, -0.2, 0.22, -0.46, 4), leg(0.21, -0.34, 0.21, -0.36, 5)
  // where it is going: a gleam at the end of the floor
  glow(g, w * 1.02, floor - h * 0.18, h * mix(0.3, 0.75, k), [226, 240, 242], mix(0.3, 0.85, k))
  if (!s.calm) for (let i = 0; i < 6; i++) {
    g.fillStyle = rgb(RED, 1, 0.09 * k)
    g.fillRect(x - r * (1.4 + i * 0.7) - r, floor - r * (0.35 + rnd(i) * 1.5), r * 1.8, r * 0.07)
  }
  oval(g, 'rgb(0 0 0 / 0.4)', x, floor + r * 0.04, r * 0.8, r * 0.09)
  stone(g, x, floor - r, r, go / r)
  dark(s, x + h * 0.1, h * 0.5, w * 0.72, 0.72)
}

// ---- the field, as it is and as the picture has it
const field = (s: Shot, tint: number, walked: number) => {
  const { g, w, h, t } = s
  const at = h * 0.5
  const c = (a: number[]) => rgb(blend(a, a.map((v, i) => (v * BLUE[i]) / 120), tint))
  const q = g.createLinearGradient(0, 0, 0, at)
  q.addColorStop(0, c([132, 160, 176]))
  q.addColorStop(1, c([222, 218, 200]))
  g.fillStyle = q
  g.fillRect(0, 0, w, at + 1)
  poly(g, c([146, 140, 98]), [0, at, w, at, w, h, 0, h])
  g.lineCap = 'butt'
  for (let i = 0; i < 260; i++) {
    const z = (rnd(i) + walked * 0.9) % 1
    const y = at + z * z * h * 0.56
    const x = w / 2 + (rnd(i + 0.4) - 0.5) * w * (0.9 + z * 2.4)
    const l = h * (0.012 + z * z * 0.13)
    const b = (s.calm ? 0.2 : Math.sin(t * 1.6 + x * 0.01) * 0.35) * l
    g.strokeStyle = c(i % 3 ? [112, 108, 66] : [186, 176, 128])
    g.lineWidth = Math.max(1, h * 0.0045 * z)
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x, y - l * 0.7, x + b, y - l)
    g.stroke()
  }
}
const cable = (g: G, p: [number, number][], a: number, b: number) => {
  // near is thick: one sliver between each pair of points
  g.fillStyle = ROPE
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1]
    const [x1, y1] = p[i]
    const l = Math.hypot(x1 - x0, y1 - y0) || 1
    const [nx, ny] = [-(y1 - y0) / l, (x1 - x0) / l]
    const u = mix(a, b, (i - 1) / (p.length - 1))
    const v = mix(a, b, i / (p.length - 1))
    poly(g, ROPE, [x0 + nx * u, y0 + ny * u, x1 + nx * v, y1 + ny * v, x1 - nx * v, y1 - ny * v, x0 - nx * u, y0 - ny * u])
  }
}
/** Somebody standing. No face, no clothes to speak of. */
const person = (g: G, x: number, y: number, u: number, c: string) => {
  oval(g, c, x, y - u * 0.9, u * 0.068, u * 0.1)
  poly(g, c, [x - u * 0.03, y - u * 0.83, x + u * 0.03, y - u * 0.83, x + u * 0.15, y - u * 0.74, x + u * 0.16, y - u * 0.36, x + u * 0.1, y - u * 0.36, x + u * 0.08, y, x + u * 0.015, y, x, y - u * 0.4, x - u * 0.015, y, x - u * 0.08, y, x - u * 0.1, y - u * 0.36, x - u * 0.16, y - u * 0.36, x - u * 0.15, y - u * 0.74])
}
const scan = (s: Shot, a: number) => {
  const { g, w, h } = s
  g.fillStyle = `rgb(0 0 0 / ${0.2 * a})`
  for (let y = 0; y < h; y += Math.max(3, h / 150)) g.fillRect(0, y, w, 1)
}

/** One lap of the tracks it leaves: every one of them passes through the same place. */
const SPOT: [number, number] = [0.63, 0.5]
const lap = (a: number, w: number, h: number): [number, number] => {
  // petals with one point in common
  const n = Math.floor(a / (Math.PI * 2)) % 5
  const u = a % (Math.PI * 2)
  const dir = 0.5 + n * 1.2566
  const len = h * (0.36 + 0.07 * (n % 2)) * Math.sin(u / 2)
  const side = Math.sin(u) * h * 0.13
  return [w * SPOT[0] + Math.cos(dir) * len - Math.sin(dir) * side, h * SPOT[1] + (Math.sin(dir) * len + Math.cos(dir) * side) * 0.78]
}

export const tape: Reel = {
  id: '093',
  cls: 'Euclid',
  route: '/scp/093',
  ink: '#a3301c',
  say: [
    [TX('Put it on the floor and it runs.', 'No chão, ele corre.'), TX('Faster and faster, through whatever is in the way.', 'Cada vez mais rápido, atravessando o que estiver na frente.')],
    [TX('In somebody’s hand it changes colour.', 'Na mão de alguém, ele muda de cor.'), TX('They think it follows what the person regrets.', 'Acham que é pelo que a pessoa lamenta.')],
    [TX('Whoever holds it can walk into a mirror.', 'Quem segura consegue entrar no espelho.'), TX('On the camera the field is blue. The person there sees no blue at all.', 'Na câmera, o campo é azul. Quem está lá não vê azul nenhum.')],
    [TX('The way out was a straight line. The rope came back at a right angle.', 'A ida foi em linha reta. A corda voltou em ângulo reto.'), TX('Thirty-seven people behind, on the tape. Nobody, in the field.', 'Trinta e sete pessoas atrás, na fita. Nenhuma, no campo.')],
  ],
  ask: TX('Put the mirror where the tracks cross', 'Ponha o espelho onde os rastros se cruzam'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) return run(s)
    if (b === 2) {
      // the picture comes down over the field like a sheet of glass
      const walked = s.calm ? 0 : t * 0.05
      field(s, 0, walked)
      const p: [number, number][] = Array.from({ length: 12 }, (_, i) => [w * mix(0.5, 0.31, (i / 11) ** 2), h * mix(0.503, 1.02, (i / 11) ** 1.9)])
      cable(g, p, h * 0.0012, h * 0.017)
      const y = h * span(k, 0.42, 0.62)
      if (y > 1) {
        g.save()
        g.beginPath()
        g.rect(0, 0, w, y)
        g.clip()
        field(s, 1, walked)
        cable(g, p, h * 0.0012, h * 0.017)
        g.globalCompositeOperation = 'multiply'
        g.fillStyle = 'rgb(120 160 235)'
        g.fillRect(0, 0, w, y)
        g.globalCompositeOperation = 'source-over'
        scan(s, 1)
        g.restore()
        g.fillStyle = 'rgb(235 245 255 / 0.8)'
        if (y < h - 2) g.fillRect(0, y - h * 0.004, w, h * 0.008)
      }
      const r = h * 0.17
      stone(g, w * 0.82, h * 0.93, r, 0.4 + (s.calm ? 0 : Math.sin(t * 0.7) * 0.05), blend(RED, BLUE, span(k, 0, 0.35)))
      return
    }
    if (b === 3) {
      field(s, 1, 0)
      g.globalCompositeOperation = 'multiply'
      g.fillStyle = 'rgb(120 160 235)'
      g.fillRect(0, 0, w, h)
      g.globalCompositeOperation = 'source-over'
      // out to one side, a square corner, and off to where it should be
      const pull = span(k, 0.06, 0.3)
      const far: [number, number] = [w * 0.5, h * 0.52]
      const corner: [number, number] = [mix(w * 0.44, w * 0.86, pull), h * mix(0.7, 0.62, pull)]
      const twang = s.calm ? 0 : Math.sin(t * 42) * h * 0.006 * Math.max(0, 1 - Math.abs(k - 0.34) * 9)
      const mid = (a: [number, number], c: [number, number], q: number): [number, number] => [mix(a[0], c[0], q), mix(a[1], c[1], q) + twang * Math.sin(q * 3.14)]
      cable(g, [far, mid(far, corner, 0.5), corner], h * 0.0015, h * 0.005)
      const you: [number, number] = [w * 0.3, h * 1.02]
      cable(g, [corner, mid(corner, you, 0.5), you], h * 0.005, h * 0.016)
      // they were there the whole time: the picture only had to turn
      const n = s.calm ? (k > 0.5 ? 37 : 0) : Math.round(37 * span(k, 0.5, 0.86))
      const who = Array.from({ length: 37 }, (_, i) => [((i * 11) % 37) / 36, i % 3, i]).sort((a, c) => a[1] - c[1])
      for (const [x, row, i] of who) if (i < n) person(g, w * (0.03 + x * 0.94) + (rnd(i) - 0.5) * w * 0.03, h * (0.6 + row * 0.055), h * (0.17 + row * 0.055) * (0.93 + rnd(i + 5) * 0.14), rgb([74, 70, 64], 0.6 + row * 0.12))
      scan(s, 1)
      return dark(s, w * 0.5, h * 0.55, w * 0.78, 0.55)
    }
    // yours: a steel floor scored by its laps, and a mirror in your hand
    fill(s, rgb([128, 140, 138], 0.8))
    g.lineWidth = Math.max(1, h * 0.003)
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = i % 2 ? 'rgb(255 255 255 / 0.05)' : 'rgb(0 0 0 / 0.06)'
      g.beginPath()
      g.moveTo(0, (i * h) / 25 + rnd(i) * 9)
      g.lineTo(w, (i * h) / 25 + rnd(i) * 9)
      g.stroke()
    }
    g.strokeStyle = 'rgb(60 18 10 / 0.5)'
    g.lineWidth = h * 0.006
    for (let n = 0; n < 5; n++) {
      g.beginPath()
      for (let i = 0; i <= 40; i++) g.lineTo(...lap(n * Math.PI * 2 + (i / 40) * Math.PI * 2 * 0.9999, w, h))
      g.stroke()
    }
    const held = ease(s.p)
    const mx = mix(s.hx * w, w * SPOT[0], held)
    const my = mix(s.hy * h, h * SPOT[1], held)
    const m = h * 0.19
    g.save()
    g.translate(mx, my)
    g.rotate(-0.06 * (1 - held))
    g.fillStyle = 'rgb(0 0 0 / 0.3)'
    g.fillRect(-m + h * 0.012, -m * 0.82 + h * 0.018, m * 2, m * 1.64)
    g.fillStyle = '#39423f'
    g.fillRect(-m, -m * 0.82, m * 2, m * 1.64)
    const q = g.createLinearGradient(-m, -m, m, m)
    q.addColorStop(0, '#eef5f4')
    q.addColorStop(0.49, '#bccac9')
    q.addColorStop(0.5, '#d9e4e3')
    q.addColorStop(1, '#a9b9b8')
    g.fillStyle = q
    g.fillRect(-m * 0.93, -m * 0.75, m * 1.86, m * 1.5)
    if (held > 0.6) glow(g, 0, 0, m * 1.2, [255, 150, 120], (held - 0.6) * 0.9)
    g.restore()
    // it only slows down over glass
    const a = (s.calm ? 1.1 : t * 3.4) % (Math.PI * 10)
    const [lx, ly] = lap(a, w, h)
    const go = span(held, 0.35, 0.95)
    const x = mix(lx, w * SPOT[0], go)
    const y = mix(ly, h * SPOT[1], go)
    oval(g, 'rgb(0 0 0 / 0.3)', x + h * 0.01, y + h * 0.016, h * 0.075)
    stone(g, x, y, h * 0.075, (s.calm ? 0 : (t * 7) % (Math.PI * 2)) * (1 - go))
    dark(s, w * 0.55, h * 0.5, w * 0.85, 0.4)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 16; i++) hush({ f: 240 + i * 26, to: 180, q: 1.4, type: 'bandpass', dur: 0.16, vol: 0.05 + i * 0.012, at: 0.2 + 4.2 * (1 - (1 - i / 16) ** 1.7) })
    else if (b === 2) [196, 294, 392].forEach((f, i) => note({ f, dur: 2.2, vol: 0.05, type: 'triangle', at: i * 0.12, attack: 0.3 }))
    else if (b === 3) {
      note({ f: 92, to: 61, dur: 1.5, vol: 0.16, type: 'sawtooth', at: 1.5, attack: 0.01 })
      for (let i = 0; i < 9; i++) hush({ f: 900 + (i % 3) * 200, q: 4, dur: 0.05, vol: 0.07, at: 0.2 + i * 0.14 })
    }
  },
  work: (p) => {
    hush({ f: 1500 - p * 900, q: 5, dur: 0.05, vol: 0.05 })
    if (p >= 1) [98, 147].forEach((f, i) => note({ f, dur: 2.4, vol: 0.09, type: 'sine', at: i * 0.05 }))
  },
}
