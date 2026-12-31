// SCP-096: its tape. Nobody films the inside of the cell: the floor feels him walk, and the black goes wherever the head goes.
import { hush, note } from '../../audio/sound'
import { ease, fill, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const boom = () => note({ f: 58, to: 33, dur: 1.6, vol: 0.2, attack: 0.03 })
type G = CanvasRenderingContext2D
const line = (g: G, c: string, w: number, ...p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
/** The pale one. pose: 0 standing with its back to us, 1 hands on the face, 2+ running (phase). */
const thin = (g: G, x: number, y: number, u: number, pose: number, m = 1) => {
  const c = rgb([226, 224, 214], m)
  const d = rgb([150, 148, 140], m)
  if (pose < 2) {
    line(g, d, u * 0.05, x + u * 0.03, y - u * 0.42, x + u * 0.05, y - u * 0.2, x + u * 0.045, y)
    line(g, c, u * 0.052, x - u * 0.03, y - u * 0.42, x - u * 0.05, y - u * 0.2, x - u * 0.045, y)
    poly(g, c, [x - u * 0.1, y - u * 0.76, x + u * 0.1, y - u * 0.76, x + u * 0.055, y - u * 0.4, x - u * 0.055, y - u * 0.4])
    oval(g, c, x, y - u * 0.88, u * 0.055, u * 0.08)
    if (pose) {
      line(g, c, u * 0.035, x - u * 0.1, y - u * 0.75, x - u * 0.17, y - u * 0.66, x - u * 0.02, y - u * 0.88)
      line(g, d, u * 0.035, x + u * 0.1, y - u * 0.75, x + u * 0.17, y - u * 0.66, x + u * 0.02, y - u * 0.88)
    } else {
      line(g, c, u * 0.035, x - u * 0.1, y - u * 0.75, x - u * 0.13, y - u * 0.5, x - u * 0.12, y - u * 0.2)
      line(g, d, u * 0.035, x + u * 0.1, y - u * 0.75, x + u * 0.13, y - u * 0.5, x + u * 0.12, y - u * 0.2)
    }
    return
  }
  const a = Math.sin(pose * 11)
  const b = Math.cos(pose * 11)
  const hip = [x, y - u * 0.42]
  line(g, d, u * 0.05, hip[0], hip[1], x + a * u * 0.16, y - u * 0.24, x + a * u * 0.2 - u * 0.08, y - Math.max(0, b) * u * 0.14)
  line(g, c, u * 0.052, hip[0], hip[1], x - a * u * 0.16, y - u * 0.24, x - a * u * 0.2 - u * 0.08, y - Math.max(0, -b) * u * 0.14)
  line(g, c, u * 0.12, hip[0], hip[1], x + u * 0.13, y - u * 0.68)
  line(g, c, u * 0.035, x + u * 0.13, y - u * 0.7, x + u * (0.13 + a * 0.16), y - u * 0.56, x + u * (0.25 + a * 0.2), y - u * 0.46)
  line(g, d, u * 0.035, x + u * 0.13, y - u * 0.7, x + u * (0.13 - a * 0.16), y - u * 0.56, x + u * (0.25 - a * 0.2), y - u * 0.46)
  oval(g, c, x + u * 0.21, y - u * 0.8, u * 0.055, u * 0.078, 0.4)
}
const snow = (s: Shot, off = 0) => {
  const { g, w, h, t } = s
  fill(s, '#aab6bc')
  for (let i = 0; i < 9; i++) {
    const x = (((i * 0.19 - off * 0.05) % 1.6) + 1.6) % 1.6
    const p = h * (0.16 + rnd(i) * 0.24)
    poly(g, i % 2 ? '#89969d' : '#97a4ab', [w * (x - 0.3) - p * 0.4, h * 0.6, w * (x - 0.3) + p * 0.5, h * 0.6 - p, w * (x - 0.3) + p * 1.7, h * 0.6])
  }
  g.fillStyle = '#e3eaed'
  g.fillRect(0, h * 0.585, w, h)
  g.fillStyle = 'rgb(255 255 255 / 0.9)'
  for (let i = 0; i < 80; i++) g.fillRect((((rnd(i) - (s.calm ? 0 : t * (0.5 + rnd(i + 4) * 0.5))) % 1) + 1) % 1 * w, ((rnd(i + 20) + (s.calm ? 0 : t * 0.1)) % 1) * h, 3 + rnd(i) * 5, 2.4)
}
/** The floor of the cell as its pressure sensors draw it: nobody films in there. at: where the weight is, in plates. */
const plates = (s: Shot, at: [number, number, number][], m = 1) => {
  const { g, w, h } = s
  fill(s, '#12171b')
  const u = Math.min(w, h) * 0.078
  const x0 = w * 0.5 - u * 5
  const y0 = h * 0.44 - u * 5
  g.strokeStyle = '#8d99a3'
  g.lineWidth = u * 0.16
  g.strokeRect(x0 - u * 0.24, y0 - u * 0.24, u * 10.48, u * 10.48)
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) {
    let v = 0
    for (const [ax, ay, k] of at) if (Math.round(ax) === x && Math.round(ay) === y) v = Math.max(v, k * m)
    g.fillStyle = `rgb(${mix(44, 255, v)} ${mix(54, 206, v)} ${mix(62, 150, v)})`
    g.fillRect(x0 + x * u + u * 0.06, y0 + y * u + u * 0.06, u * 0.88, u * 0.88)
  }
}
/** The tape was cut by somebody who knew: the black goes wherever the head goes. */
const bar = (g: G, x: number, y: number, u: number) => {
  g.fillStyle = '#0b0c0d'
  g.fillRect(x - u * 0.12, y - u * 0.12, u * 0.24, u * 0.24)
}
export const tape: Reel = {
  id: '096',
  cls: 'Euclid',
  route: '/scp/096',
  ink: '#e9eef0',
  say: [
    [TX('Do not look at his face.', 'Não olhe para o rosto dele.'), TX('Not even in this tape.', 'Nem nesta fita.')],
    [TX('No cameras in the cell. No photos.', 'Nenhuma câmera na cela. Nenhuma foto.'), TX('Drawings do not count.', 'Desenho não conta.')],
    [TX('The floor feels him walk by the wall. All day.', 'O piso sente ele andar junto à parede. O dia todo.'), TX('Someone, far away, opened a photo.', 'Alguém, bem longe, abriu uma foto.')],
    [TX('He screams for a minute. Then he runs.', 'Ele grita por um minuto. Depois corre.'), TX('He does not stop, and he knows the way.', 'Não para, e sabe o caminho.')],
  ],
  ask: TX('Hold to keep the photo face down', 'Segure para a foto continuar virada para baixo'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      snow(s)
      const y = h * mix(0.94, 1.5, ease(k))
      const u = h * mix(0.6, 1.5, ease(k))
      thin(g, w * 0.5, y, u, 0)
      return bar(g, w * 0.5, y - u * 0.88, u)
    }
    if (b === 2) {
      const cry = k > 0.66
      const q = s.calm ? 3 : Math.floor(t * 2.2)
      const row = (n: number) => { const r = ((n % 14) + 14) % 14; return 1 + (r < 7 ? r : 14 - r) }
      const trail = [0, 1, 2, 3].map((n) => [8 - ((q - n) % 2 ? 1 : 0), row(q - n), 1 - n * 0.24] as [number, number, number])
      return plates(s, cry ? [[8, 8, 1], [7, 8, 0.8], [8, 7, 0.8], [9, 8, 0.45], [8, 9, 0.45]] : trail)
    }
    if (b === 3 && k < 0.4) {
      // the cube from outside: the wall gives way from within
      fill(s, '#39434a')
      g.fillStyle = '#59646b'
      g.fillRect(0, h * 0.72, w, h)
      const c = h * 0.3
      const x = w * 0.5 + (s.calm ? 0 : Math.sin(t * 9) * h * 0.004)
      poly(g, '#c6ced2', [x - c, h * 0.24, x - c * 0.72, h * 0.14, x + c * 1.28, h * 0.14, x + c, h * 0.24])
      poly(g, '#74818a', [x + c, h * 0.24, x + c * 1.28, h * 0.14, x + c * 1.28, h * 0.72, x + c, h * 0.84])
      poly(g, '#a4b0b7', [x - c, h * 0.24, x + c, h * 0.24, x + c, h * 0.84, x - c, h * 0.84])
      const d = span(k, 0.08, 0.38)
      for (let i = 0; i < 4; i++) oval(g, ['#8d99a1', '#b9c4ca', '#cfd8dc', '#eef2f3'][i], x - c * 0.1 - i * 3, h * 0.55 - i * 3, c * d * (0.66 - i * 0.15), c * d * (0.74 - i * 0.17))
      return
    }
    if (b === 3) {
      snow(s, t * 9)
      const u = h * 0.5
      thin(g, w * 0.46, h * 0.9, u, s.calm ? 2 : 2 + t)
      return bar(g, w * 0.46 + u * 0.21, h * 0.9 - u * 0.8, u)
    }
    // the photograph lies on its face, and a draught keeps lifting one corner. What shows under it is dark: nobody looks
    fill(s, '#3a2a1c')
    g.fillStyle = '#463323'
    for (let i = 0; i < 5; i++) g.fillRect(0, h * (0.1 + i * 0.2), w, h * 0.012)
    g.save()
    g.translate(w * 0.5, h * 0.46)
    g.rotate(-0.05)
    const lift = (1 - ease(s.p * 1.05)) * (0.72 + (s.calm ? 0 : Math.sin(t * 1.5) * 0.2 + Math.sin(t * 4.1) * 0.06))
    const a = h * 0.44
    const b0 = h * 0.31
    const c = h * 0.3 * lift
    g.fillStyle = 'rgb(0 0 0 / 0.35)'
    g.fillRect(-a + h * 0.014, -b0 + h * 0.02, a * 2, b0 * 2)
    // the corner that lifts leaves its place empty
    poly(g, '#f0ebdc', [-a, -b0, a, -b0, a, b0 - c, a - c, b0, -a, b0])
    if (c > 1) {
      poly(g, '#120d09', [a, b0 - c, a, b0, a - c, b0])
      poly(g, '#cfd6d8', [a, b0 - c, a - c, b0, a - c * 0.92, b0 - c * 0.92])
      line(g, '#a9b2b6', h * 0.004, a, b0 - c, a - c, b0)
    }
    g.fillStyle = '#1d3d6b'
    g.font = `400 ${Math.round(h * 0.062)}px 'Courier Prime', monospace`
    g.textAlign = 'center'
    g.fillText('1998', -h * 0.12, -h * 0.1)
    g.fillStyle = '#c9bfa8'
    g.fillRect(-h * 0.34, h * 0.03, h * 0.4, h * 0.006)
    g.fillRect(-h * 0.34, h * 0.09, h * 0.3, h * 0.006)
    // the hand that keeps it down
    if (s.p > 0.02) {
      const m = 1 - Math.min(1, s.p * 6)
      const hx = h * 0.24 + m * h * 0.3
      const hy = h * 0.2 + m * h * 0.3
      for (let i = 0; i < 4; i++) line(g, i % 2 ? '#8d6247' : '#96694c', h * 0.05, hx + i * h * 0.034 - h * 0.05, hy - h * (0.12 - Math.abs(i - 1.4) * 0.018), hx + h * 0.05 + i * h * 0.03, hy + h * 0.06)
      line(g, '#96694c', h * 0.05, hx - h * 0.06, hy + h * 0.03, hx + h * 0.06, hy + h * 0.1)
      line(g, '#96694c', h * 0.13, hx + h * 0.08, hy + h * 0.08, hx + h * 0.17, hy + h * 0.2)
      line(g, '#2c3a44', h * 0.17, hx + h * 0.22, hy + h * 0.27, hx + h * 0.6, hy + h * 0.8)
    }
    g.restore()
  },
  hit: (b) => {
    boom()
    if (b === 3) for (let i = 0; i < 16; i++) hush({ f: 180, to: 60, type: 'lowpass', dur: 0.1, vol: 0.1 + i * 0.012, at: 3.3 + i * 0.27 })
  },
}
