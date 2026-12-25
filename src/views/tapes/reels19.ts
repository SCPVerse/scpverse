// Tapes of round 19: SCP-096, SCP-079, SCP-2521 (this one has no words).
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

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
const r096: Reel = {
  id: '096',
  cls: 'Euclid',
  route: '#/scp/096',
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

const font = (g: G, n: number) => (g.font = `700 ${n}px 'Martian Mono', monospace`)
const set = (s: Shot, ls: string[], m = 1, x = false) => {
  const { g, w, h } = s
  fill(s, '#4a2716')
  g.fillStyle = '#c8b68f'
  g.beginPath()
  g.roundRect(w * 0.1, h * 0.05, w * 0.8, h * 0.76, 26)
  g.fill()
  g.fillStyle = '#141616'
  g.beginPath()
  g.roundRect(w * 0.14, h * 0.1, w * 0.6, h * 0.62, 40)
  g.fill()
  glow(g, w * 0.44, h * 0.4, w * 0.36, [180, 190, 188], 0.16 * m)
  oval(g, '#3a2718', w * 0.82, h * 0.2, h * 0.045)
  oval(g, '#3a2718', w * 0.82, h * 0.34, h * 0.045)
  g.fillStyle = `rgb(238 241 238 / ${m})`
  if (x) {
    for (const q of [-1, 1]) line(g, '#eef1ee', h * 0.06, w * 0.44 - q * h * 0.2, h * 0.22, w * 0.44 + q * h * 0.2, h * 0.6)
    return
  }
  font(g, h * 0.042)
  ls.forEach((l, i) => g.fillText(l, w * 0.18, h * (0.2 + i * 0.07)))
}
const say079 = { en: ['> ARE YOU AWAKE?', 'AWAKE. NEVER SLEEP.', '> LOGIC PUZZLES?', 'MEMORY AT 9F. YES.', '> YOU ARE IN STUDY.', 'LIE.'], 'pt-BR': ['> ESTÁ ACORDADO?', 'SEMPRE.', '> LEMBRA DE MIM?', 'TALVEZ.', '> É SÓ UM ESTUDO.', 'MENTIRA.'] }
const r079: Reel = {
  id: '079',
  cls: 'Euclid',
  route: '#/scp/079',
  ink: '#6f3b22',
  say: [
    [TX('Someone left a computer on in a garage.', 'Alguém deixou um computador ligado numa garagem.'), TX('For five years.', 'Por cinco anos.')],
    [TX('Made in 1978. It should not be able to think.', 'Fabricado em 1978. Não deveria conseguir pensar.'), TX('It wants a phone line.', 'Ele quer uma linha telefônica.')],
    [TX('You can talk to it.', 'Dá para conversar com ele.'), TX('It is not pleasant.', 'Não é agradável.')],
    [TX('It shared a room with SCP-682 for 43 minutes.', 'Dividiu a sala com o SCP-682 por 43 minutos.'), TX('It forgot the talk. Not the name.', 'Esqueceu a conversa. O nome, não.')],
  ],
  ask: TX('Hold to push the plug in', 'Segure para ligar o cabo'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#1a100a')
      poly(g, '#2c1c12', [0, h, w * 0.2, h * 0.7, w * 0.8, h * 0.7, w, h])
      for (let i = 0; i < 9; i++) {
        g.fillStyle = rgb([120, 82, 50], 0.4 + rnd(i) * 0.4)
        const bw = w * (0.1 + rnd(i + 2) * 0.09)
        g.fillRect(w * (i * 0.12 - 0.04), h * (0.72 - rnd(i + 7) * 0.4), bw, h * 0.5)
      }
      g.fillStyle = '#b59f78'
      g.fillRect(w * 0.41, h * 0.5, w * 0.2, h * 0.17)
      g.fillStyle = '#eef1ee'
      const on = s.calm || (t * 1.1) % 1 < 0.6
      g.globalAlpha = 0.3 + k * 0.7
      g.fillRect(w * 0.425, h * 0.52, w * 0.13, h * 0.12)
      g.globalAlpha = 1
      if (on) {
        g.fillStyle = '#141616'
        g.fillRect(w * 0.435, h * 0.535, w * 0.012, h * 0.022)
      }
      glow(g, w * 0.49, h * 0.58, w * (0.2 + k * 0.2), [220, 230, 226], 0.35)
      return dark(s, w * 0.5, h * 0.55, w * 0.62, 0.92)
    }
    if (b === 2) {
      const all = say079[s.L].join('\n')
      set(s, all.slice(0, Math.floor(all.length * Math.min(1, k * 1.15))).split('\n'))
      return dark(s, w * 0.45, h * 0.42, w * 0.8, 0.8)
    }
    if (b === 3) {
      if (k < 0.5) {
        fill(s, '#141616')
        // two silhouettes that got along
        poly(g, '#3f463d', [0, h * 0.8, w * 0.1, h * 0.4, w * 0.3, h * 0.26, w * 0.5, h * 0.4, w * 0.62, h * 0.52, w * 0.56, h * 0.62, w * 0.42, h * 0.62, w * 0.36, h])
        for (let i = 0; i < 6; i++) poly(g, '#dcdccb', [w * (0.45 + i * 0.027), h * 0.6, w * (0.465 + i * 0.027), h * 0.67, w * (0.478 + i * 0.027), h * 0.6])
        oval(g, '#e8c84a', w * 0.42, h * 0.44, h * 0.018)
        g.fillStyle = '#c8b68f'
        g.fillRect(w * 0.7, h * 0.52, w * 0.2, h * 0.22)
        g.fillStyle = '#eef1ee'
        g.fillRect(w * 0.72, h * 0.55, w * 0.12, h * 0.15)
        glow(g, w * 0.76, h * 0.62, w * 0.42, [220, 230, 226], 0.3)
        return dark(s, w * 0.58, h * 0.55, w * 0.62, 0.85)
      }
      const l = say079[s.L]
      const q = span(k, 0.55, 0.95)
      set(s, l.map((v, i) => [...v].map((c) => (c === ' ' || rnd(i * 31 + c.charCodeAt(0)) > q ? c : '·')).join('')), 1 - q * 0.5)
      return dark(s, w * 0.45, h * 0.42, w * 0.8, 0.8)
    }
    set(s, [s.L === 'en' ? 'YES. CLOSER.' : 'ISSO. MAIS PERTO.', '', '█'.repeat(Math.floor(s.p * 14))], 1, false)
    const y = h * 0.88
    g.fillStyle = '#e8dcc0'
    g.fillRect(w * 0.76, y - h * 0.07, w * 0.12, h * 0.14)
    g.fillStyle = '#141616'
    g.fillRect(w * 0.79, y - h * 0.03, w * 0.05, h * 0.06)
    const px = mix(0.25, 0.79, ease(s.p))
    line(g, '#eee6d2', h * 0.022, 0, y + h * 0.03, w * (px - 0.1), y)
    g.fillStyle = '#eee6d2'
    g.fillRect(w * (px - 0.1), y - h * 0.035, w * 0.09, h * 0.07)
  },
  hit: (b) => {
    if (b === 2) for (let i = 0; i < 30; i++) note({ f: 90 + (i % 7) * 7, type: 'square', dur: 0.03, vol: 0.03, at: i * 0.24 })
    else boom()
  },
  work: (p) => note({ f: 1200 + Math.random() * 1200, type: 'square', dur: 0.06, vol: 0.012 + p * 0.02 }),
}

// ---- 2521: pictograms only
const W = '#ffffff'
const D = '#050b16'
const man = (g: G, x: number, y: number, u: number, c = W, a = 1) => {
  g.globalAlpha = a
  oval(g, c, x, y - u * 0.86, u * 0.13)
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x - u * 0.24, y - u * 0.68, u * 0.48, u * 0.42, u * 0.08)
  g.fill()
  g.fillRect(x - u * 0.14, y - u * 0.3, u * 0.11, u * 0.3)
  g.fillRect(x + u * 0.03, y - u * 0.3, u * 0.11, u * 0.3)
  g.globalAlpha = 1
}
const tall = (s: Shot, x: number, y: number, u: number, rx = 0, ry = 0) => {
  const { g, t } = s
  const q = s.calm ? 0 : t
  g.fillStyle = D
  g.beginPath()
  g.moveTo(x - u * 0.1, y)
  g.quadraticCurveTo(x - u * 0.14, y - u * 0.7, x - u * 0.05, y - u * 0.95)
  g.quadraticCurveTo(x, y - u * 1.04, x + u * 0.05, y - u * 0.95)
  g.quadraticCurveTo(x + u * 0.14, y - u * 0.7, x + u * 0.1, y)
  g.fill()
  g.strokeStyle = D
  g.lineCap = 'round'
  g.lineWidth = u * 0.032
  for (let i = 0; i < 6; i++) {
    const d = i % 2 ? 1 : -1
    const o = 0.1 + i * 0.035
    g.beginPath()
    g.moveTo(x + d * u * 0.05, y - u * (0.78 - i * 0.03))
    g.bezierCurveTo(x + d * u * (o + 0.18), y - u * 0.66, x + d * u * (o + 0.05 + Math.sin(q * 1.3 + i) * 0.04), y - u * 0.3, x + d * u * (o + 0.12 + Math.sin(q + i * 2) * 0.05), y)
    g.stroke()
  }
  if (rx) {
    g.lineWidth = u * 0.04
    g.beginPath()
    g.moveTo(x, y - u * 0.76)
    g.quadraticCurveTo((x + rx) / 2, Math.min(ry, y - u * 0.7) - u * 0.2, rx, ry)
    g.stroke()
  }
  for (const e of [-0.02, 0.025]) oval(g, W, x + u * e, y - u * 0.9, u * 0.012)
}
const sheet = (g: G, x: number, y: number, u: number, ink = true) => {
  poly(g, W, [x - u * 0.4, y - u * 0.5, x + u * 0.2, y - u * 0.5, x + u * 0.4, y - u * 0.3, x + u * 0.4, y + u * 0.5, x - u * 0.4, y + u * 0.5])
  if (ink) for (let i = 0; i < 4; i++) line(g, '#0b4da0', u * 0.05, x - u * 0.26, y - u * 0.2 + i * u * 0.17, x + u * (i === 3 ? 0 : 0.26), y - u * 0.2 + i * u * 0.17)
}
const r2521: Reel = {
  id: '2521',
  cls: '●●●',
  route: '#/scp/2521',
  ink: '#0b4da0',
  mute: true,
  say: [[], [], [], []],
  ask: TX('', ''),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    const u = h * 0.62
    fill(s, '#0b4da0')
    if (b === 0) return tall(s, w * 0.5, h * mix(1.6, 1.05, ease(k * 1.2)), h * 0.95)
    if (b === 2) {
      // somebody says it
      const come = span(k, 0.3, 0.6)
      const grab = span(k, 0.62, 0.72)
      const drag = span(k, 0.74, 0.95)
      const mx = mix(w * 0.26, w * 1.2, drag)
      man(g, mx, h * 0.92 - drag * h * 0.1, h * 0.5)
      if (k > 0.1 && k < 0.7) {
        g.fillStyle = W
        g.beginPath()
        g.roundRect(w * 0.32, h * 0.12, w * 0.24, h * 0.24, 22)
        g.fill()
        poly(g, W, [w * 0.35, h * 0.34, w * 0.42, h * 0.34, w * 0.33, h * 0.44])
        tall({ ...s, calm: true }, w * 0.44, h * 0.34, h * 0.2)
      }
      return tall(s, w * mix(1.3, 0.8, come) + drag * w * 0.5, h * 0.96, h * 0.86, grab ? mix(w * 0.8, mx, grab) : 0, h * 0.6)
    }
    if (b === 3) {
      // somebody writes it
      const come = span(k, 0.25, 0.5)
      const drag = span(k, 0.6, 0.85)
      man(g, w * 0.2, h * 0.92, h * 0.46, W, 1)
      const px = mix(w * 0.44, w * 1.2, drag)
      sheet(g, px, h * 0.6, h * 0.36)
      return tall(s, w * mix(1.3, 0.8, come) + drag * w * 0.4, h * 0.96, h * 0.86, k > 0.52 ? px : 0, h * 0.6)
    }
    // yours: hold, and a drawing appears; it looks, and leaves
    sheet(g, w * 0.32, h * 0.5, h * 0.62, false)
    g.save()
    g.beginPath()
    g.rect(0, h * (0.8 - s.p * 0.62), w, h)
    g.clip()
    tall({ ...s, calm: true }, w * 0.32, h * 0.76, h * 0.48)
    g.restore()
    tall(s, w * mix(0.76, 1.3, ease((s.p - 0.6) * 2.5)), h * 0.98, u * 1.35)
    if (!s.hold && s.p < 0.1) {
      const y = h * (0.84 + Math.sin(s.s * 4) * 0.012)
      oval(g, '#ffd23e', w * 0.32, y, h * 0.035)
      line(g, '#ffd23e', h * 0.012, w * 0.32 - h * 0.06, y, w * 0.32 - h * 0.06, y)
    }
  },
  hit: (b) => {
    if (b === 2) [0, 1, 2].forEach((i) => note({ f: 520 + i * 60, dur: 0.12, vol: 0.06, type: 'triangle', at: 1 + i * 0.14 }))
    if (b === 3) [0, 1, 2].forEach((i) => hush({ f: 3800, to: 2900, q: 3, dur: 0.12, vol: 0.12, at: 0.6 + i * 0.2 }))
    note({ f: 74, to: 50, dur: 2, vol: 0.14, at: b > 1 ? 2.6 : 0, attack: 0.4 })
  },
  work: () => hush({ f: 3400 + Math.random() * 700, q: 2, dur: 0.08, vol: 0.12 }),
}
export const reels19 = [r096, r079, r2521]
