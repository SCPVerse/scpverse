// The tape of SCP-1609: a camera at a bus stop, from the time when it was still a chair; the flower bed of today; and the
// morning it turned up by itself in an empty cell. What happened in between is only told, never shown.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D

const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
/** Varnished oak and pale leather, from the side. u: 1 is a chair 100 tall. Only what matters: a seat, a back, an arm. */
const chair = (g: G, x: number, y: number, u: number, a: number) => {
  if (a <= 0) return
  g.save()
  g.globalAlpha = a
  g.translate(x, y)
  g.scale(u, u)
  oval(g, 'rgb(4 8 18 / 0.5)', 2, 1, 40, 5)
  line(g, '#4e2c12', 7, -20, 0, -17, -40)
  line(g, '#4e2c12', 7, 25, 0, 24, -40)
  g.fillStyle = '#6e4119'
  g.beginPath()
  g.moveTo(-16, -36)
  g.bezierCurveTo(-22, -62, -28, -80, -31, -98)
  g.quadraticCurveTo(-28, -107, -18, -105)
  g.bezierCurveTo(-10, -84, -5, -60, -2, -36)
  g.fill()
  g.fillStyle = '#e6d6b4'
  g.beginPath()
  g.moveTo(-6, -42)
  g.bezierCurveTo(-9, -62, -15, -80, -20, -96)
  g.quadraticCurveTo(-14, -98, -12, -92)
  g.bezierCurveTo(-5, -74, 1, -58, 3, -42)
  g.fill()
  line(g, '#8a5424', 10, -17, -39, 27, -39)
  line(g, '#e6d6b4', 7, -8, -45, 24, -45)
  line(g, '#a86a30', 6, -19, -64, 14, -63, 21, -58)
  line(g, '#8a5424', 5, 16, -60, 18, -42)
  g.restore()
}
/** Somebody at the end of a long day. s: 0 standing, 1 sitting. */
const tired = (g: G, x: number, y: number, u: number, s: number, breath: number) => {
  const J = (a: number, b: number) => mix(a, b, s)
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  const hx = J(34, 2)
  const hy = J(-52, -50)
  const t = J(-86, -84) + breath
  oval(g, 'rgb(4 8 18 / 0.45)', J(35, 22), 1, 17, 4)
  line(g, '#22304a', 9, hx + 2, hy, J(39, 26), J(-26, -48), J(38, 25), J(0, -3), J(44, 32), J(0, -2))
  line(g, '#2e4062', 9, hx, hy, J(33, 28), J(-26, -49), J(34, 30), J(0, -3), J(40, 37), J(0, -2))
  line(g, '#b8482f', 18, hx, hy - 3, hx + J(1, -5), t + 9)
  line(g, '#d2654a', 7, hx - 4, hy - 4, hx + J(-3, -10), t + 10)
  // the head hangs a little, and comes up when there is somewhere to lean it
  oval(g, '#9c6a48', hx + J(5, -5), t - 9 + J(3, 0), 7.4, 9, J(0.3, -0.12))
  g.fillStyle = '#2a1b14'
  g.beginPath()
  g.ellipse(hx + J(3, -7), t - 12 + J(3, 0), 8.4, 8, J(0.3, -0.12), Math.PI * 0.75, Math.PI * 1.98)
  g.fill()
  line(g, '#c4543a', 7, hx + J(1, -4), t + 7, J(39, 8), J(-66, -63), J(38, 22), J(-48, -64))
  oval(g, '#9c6a48', J(38, 23), J(-46, -64), 3.6)
  if (s < 0.99) line(g, '#e0b24c', 1.6, J(38, 23), J(-46, -62), J(41, 24), J(-36, -52))
  g.fillStyle = '#e0b24c'
  g.fillRect(J(34, 17), J(-37, -52), 13, 12)
  g.restore()
}
const stop = (s: Shot, lamp: number) => {
  const { g, w, h, t, calm } = s
  const q = g.createLinearGradient(0, 0, 0, h)
  q.addColorStop(0, '#16233f')
  q.addColorStop(0.7, '#2c4066')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 9; i++) {
    const x = i * w * 0.125 - w * 0.03
    const y = h * (0.2 + rnd(i) * 0.2)
    g.fillStyle = i % 2 ? '#1c2c4c' : '#22345a'
    g.fillRect(x, y, w * 0.13, h)
    for (let k = 0; k < 14; k++) if (rnd(i * 20 + k) > 0.76) (g.fillStyle = '#e7b75a'), g.fillRect(x + w * (0.018 + (k % 3) * 0.036), y + h * (0.05 + Math.floor(k / 3) * 0.085), w * 0.017, h * 0.04)
  }
  g.fillStyle = '#33425f'
  g.fillRect(0, h * 0.78, w, h * 0.22)
  g.fillStyle = '#4a5b7c'
  g.fillRect(0, h * 0.78, w, h * 0.012)
  g.fillStyle = '#1b2740'
  g.fillRect(0, h * 0.93, w, h * 0.07)
  // the shelter: a roof, a glass wall, and no bench
  const x0 = w * 0.17
  const x1 = w * 0.83
  g.fillStyle = 'rgb(150 190 214 / 0.13)'
  g.fillRect(x0, h * 0.24, x1 - x0, h * 0.54)
  poly(g, 'rgb(200 226 240 / 0.1)', [x0 + w * 0.05, h * 0.24, x0 + w * 0.14, h * 0.24, x0 + w * 0.05, h * 0.78, x0, h * 0.78, x0, h * 0.6])
  for (const x of [x0, x1]) line(g, '#8397b4', h * 0.012, x, h * 0.2, x, h * 0.8)
  g.fillStyle = '#6f83a2'
  g.fillRect(x0 - w * 0.03, h * 0.19, x1 - x0 + w * 0.06, h * 0.034)
  g.fillStyle = '#f7dca0'
  g.fillRect(w * 0.42, h * 0.224, w * 0.2, h * 0.012)
  glow(g, w * 0.52, h * 0.34, h * 0.62, [255, 208, 128], 0.36 * lamp)
  // the sign of the stop
  line(g, '#8397b4', h * 0.01, w * 0.91, h * 0.3, w * 0.91, h * 0.8)
  oval(g, '#c4583d', w * 0.91, h * 0.3, h * 0.05)
  g.fillStyle = '#fff3df'
  g.fillRect(w * 0.91 - h * 0.026, h * 0.283, h * 0.052, h * 0.03)
  if (!calm) for (let i = 0; i < 26; i++) {
    const x = ((rnd(i) + t * 0.05) % 1) * w
    const y = ((rnd(i + 60) + t * (0.7 + rnd(i + 9) * 0.3)) % 1) * h
    if (x > x0 && x < x1 && y > h * 0.19) continue
    line(g, 'rgb(190 214 236 / 0.4)', Math.max(1, h / 420), x, y, x - h * 0.006, y + h * 0.045)
  }
}
/** One splinter, standing or lying. */
const chip = (g: G, x: number, y: number, l: number, up: number, yaw: number, i: number) => {
  const dx = Math.cos(yaw) * l * Math.cos(up)
  const dy = Math.sin(yaw) * l * 0.45 * Math.cos(up) - l * Math.sin(up)
  const n = Math.hypot(dx, dy) || 1
  const [nx, ny] = [(-dy / n) * l * 0.13, (dx / n) * l * 0.13]
  const x0 = x - dx * 0.5 * (1 - Math.sin(up))
  const y0 = y - dy * 0.5 * (1 - Math.sin(up))
  poly(g, 'rgb(20 10 4 / 0.35)', [x0 + nx + 2, y0 + ny + 3, x0 + dx + 2, y0 + dy + 3, x0 - nx + 2, y0 - ny + 3])
  poly(g, ['#d6a05e', '#a9743c', '#8a5a2c', '#e7bc7c'][i % 4], [x0 + nx, y0 + ny, x0 + dx * 0.7 + nx, y0 + dy * 0.7 + ny, x0 + dx, y0 + dy, x0 + dx * 0.75 - nx, y0 + dy * 0.75 - ny, x0 - nx, y0 - ny])
  poly(g, 'rgb(70 36 12 / 0.5)', [x0 - nx * 0.2, y0 - ny * 0.2, x0 + dx * 0.72 - nx * 0.3, y0 + dy * 0.72 - ny * 0.3, x0 + dx * 0.75 - nx, y0 + dy * 0.75 - ny, x0 - nx, y0 - ny])
}
const bloom = (g: G, x: number, y: number, r: number, foot: number, c: [string, string]) => {
  line(g, '#48733a', r * 0.16, x, foot, x, y)
  for (const q of [-1, 1]) for (let i = 0; i < 2; i++) oval(g, i ? '#5c8d40' : '#3f6d37', x + q * r * 0.6, mix(y, foot, 0.4 + i * 0.28), r * 0.56, r * 0.2, q * -0.5)
  for (let k = 0; k < 3; k++) for (let i = 0; i < 13 - k * 3; i++) {
    const a = (i / (13 - k * 3)) * 6.283 + k * 0.3
    const d = r * (0.68 - k * 0.22)
    oval(g, (i + k) % 2 ? c[0] : c[1], x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.34, r * 0.17, a)
  }
  oval(g, c[0], x, y, r * 0.16)
}

export const tape: Reel = {
  id: '1609',
  cls: 'Euclid',
  route: '/scp/1609',
  ink: '#8a5a34',
  say: [
    [TX('There was no chair here a minute ago.', 'Um minuto atrás não tinha cadeira aqui.'), TX('It came for whoever was tired.', 'Ela vinha para quem estava cansado.')],
    [TX('It was broken into splinters. It is still alive, and afraid.', 'Foi quebrada em lascas. Continua viva, e com medo.'), TX('Now it covers a flower bed. It likes to be useful.', 'Agora cobre um canteiro. Gosta de ser útil.')],
    [TX('Something came near without warning.', 'Alguma coisa chegou perto sem avisar.'), TX('Held still, it scared nobody.', 'Parada, não assustou mais.')],
    [TX('An empty cell. The door never opened.', 'Uma cela vazia. A porta não abriu.'), TX('It came to us on its own.', 'Ela veio sozinha até nós.')],
  ],
  ask: TX('Sit for a while', 'Sente um pouco'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t, calm } = s
    const u = h / 190
    const breath = calm ? 0 : Math.sin(t * 1.6) * 0.7
    if (b === 0) {
      stop(s, 0.8)
      chair(g, w * 0.46, h * 0.82, u, span(k, 0.36, 0.5))
      tired(g, w * 0.46, h * 0.82, u, 0, breath)
    } else if (b === 2) {
      // from above the bed: a can comes in, the splinters stand, the can stops, they lie down
      fill(s, '#3a2415')
      for (let i = 0; i < 90; i++) oval(g, i % 2 ? '#4e321d' : '#2a190e', rnd(i) * w, h * (0.3 + rnd(i + 90) * 0.7), h * 0.018, h * 0.009)
      g.fillStyle = '#5f8a3c'
      g.fillRect(0, 0, w, h * 0.24)
      g.fillStyle = '#b5633f'
      g.fillRect(0, h * 0.24, w, h * 0.045)
      const come = span(k, 0.08, 0.34)
      const calmK = 1 - span(k, 0.5, 0.86)
      const cx = mix(w * 1.2, w * 0.62, come)
      const cy = h * 0.3
      bloom(g, w * 0.13, h * 0.2, h * 0.13, h * 0.5, ['#c93a45', '#f07a62'])
      bloom(g, w * 0.33, h * 0.13, h * 0.1, h * 0.42, ['#ef8a26', '#ffc65c'])
      const up = span(k, 0.12, 0.3) * calmK
      for (let r = 0; r < 9; r++) for (let i = 0; i < 17; i++) {
        const n = r * 17 + i
        const x = ((i + 0.5 + (rnd(n) - 0.5) * 0.9) / 17) * w
        const y = h * (0.36 + r * 0.075 + rnd(n + 7) * 0.03)
        const d = Math.hypot(x - cx, (y - cy) * 1.4) / (h * 1.2)
        const f = Math.max(0, Math.min(1, up * (1.45 - d)))
        chip(g, x, y, h * (0.065 + rnd(n + 3) * 0.035), calm ? (f > 0.5 ? 1.1 : 0.08) : f * 1.15 + 0.06, mix(rnd(n + 5) * 6.28, Math.atan2(cy - y, cx - x), Math.min(1, f * 1.8)), n)
      }
      // the can
      const z = h * 0.0024
      g.save()
      g.translate(cx, cy)
      g.scale(z, z)
      oval(g, 'rgb(14 8 3 / 0.4)', 0, 120, 70, 14)
      line(g, '#2f5f77', 9, -30, -40, -20, -78, 20, -78, 30, -40)
      line(g, '#3d7590', 9, 36, -30, 62, -20, 58, 18, 34, 28)
      poly(g, '#5f9bb5', [-32, 24, -78, -34, -70, -42, -30, -6])
      poly(g, '#e8b64c', [-90, -32, -66, -56, -60, -48, -80, -26])
      poly(g, '#4b89a5', [-34, -40, 36, -40, 32, 42, -30, 42])
      poly(g, '#7db4cb', [-34, -40, -12, -40, -12, 42, -30, 42])
      oval(g, '#24495c', 1, -40, 35, 8)
      poly(g, '#f3ead2', [-32, 8, 34, 8, 33, 18, -31, 18])
      g.restore()
    } else if (b === 3) {
      // a cell with nothing in it, and then not
      fill(s, '#8d9a94')
      poly(g, '#a9b5ad', [0, 0, w, 0, w * 0.8, h * 0.12, w * 0.2, h * 0.12])
      poly(g, '#7b8983', [0, 0, w * 0.2, h * 0.12, w * 0.2, h * 0.66, 0, h])
      poly(g, '#7b8983', [w, 0, w * 0.8, h * 0.12, w * 0.8, h * 0.66, w, h])
      poly(g, '#98a59d', [w * 0.2, h * 0.12, w * 0.8, h * 0.12, w * 0.8, h * 0.66, w * 0.2, h * 0.66])
      poly(g, '#6b7770', [0, h, w * 0.2, h * 0.66, w * 0.8, h * 0.66, w, h])
      g.fillStyle = '#55625d'
      g.fillRect(w * 0.42, h * 0.24, w * 0.16, h * 0.42)
      g.fillStyle = '#6d7b75'
      g.fillRect(w * 0.43, h * 0.255, w * 0.14, h * 0.405)
      g.fillStyle = '#2d3835'
      g.fillRect(w * 0.465, h * 0.31, w * 0.07, h * 0.05)
      oval(g, '#d9c08a', w * 0.555, h * 0.47, h * 0.009)
      glow(g, w * 0.5, h * 0.05, h * 0.75, [246, 246, 220], 0.32)
      const a = span(k, 0.34, 0.44)
      if (a > 0) {
        g.save()
        g.globalAlpha = a
        oval(g, 'rgb(24 26 22 / 0.4)', w * 0.5, h * 0.86, h * 0.34, h * 0.05)
        const calmer = span(k, 0.55, 0.95)
        for (let i = 0; i < 130; i++) {
          const q = i / 130
          const side = (rnd(i + 4) + rnd(i + 44) - 1) * h * 0.33 * (1 - q * 0.62)
          chip(g, w * 0.5 + side, h * (0.86 - q * 0.17), h * (0.07 + rnd(i) * 0.04), mix(0.95, 0.18, calmer) * (0.5 + rnd(i + 8) * 0.5), side > 0 ? rnd(i) - 0.5 : 3.14 + rnd(i) - 0.5, i)
        }
        g.restore()
      }
    } else {
      const sit = ease(Math.min(1, s.p * 1.25))
      stop(s, 0.7 + s.p * 0.6)
      chair(g, w * 0.46, h * 0.82, u, 1)
      tired(g, w * 0.46, h * 0.82, u, sit, breath)
    }
  },
  hit(b) {
    if (b === 0) sfx('cadeira', { vol: 0.3, rate: 0.7, at: 1.7 })
    if (b === 2) for (let i = 0; i < 9; i++) note({ f: 700 + rnd(i) * 1200, to: 480, type: 'triangle', dur: 0.05, vol: 0.02, at: 0.9 + i * 0.06 })
    if (b === 3) for (let i = 0; i < 7; i++) note({ f: 600 + rnd(i) * 900, to: 420, type: 'triangle', dur: 0.05, vol: 0.02, at: 1.7 + i * 0.05 })
    if (b === 4) hush({ f: 1900, q: 0.4, dur: 1.6, vol: 0.02, attack: 0.4 })
  },
  work: (p) => note({ f: mix(196, 294, p), dur: 0.5, vol: 0.012, attack: 0.1 }),
}
