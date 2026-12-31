// The tape of SCP-507: the camera strapped to his chest. It only stops being his when somebody else has to find him.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const SPOT: [number, number] = [0.27, 0.62]

const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
/** His own hands at the bottom of the picture: the camera sits on his chest. */
const hands = (s: Shot, up = 0, spoon = false) => {
  const { g, w, h, t } = s
  const b = s.calm ? 0 : Math.sin(t * 1.6) * 5
  for (const d of [-1, 1]) {
    g.save()
    g.translate(w * (0.5 + d * 0.27), h * (0.91 - up * 0.16) + b * d)
    g.scale(d, 1)
    poly(g, '#2f8a86', [20, 40, 220, 10, 300, 260, 60, 260])
    poly(g, '#23706d', [20, 40, 50, 32, 84, 250, 60, 260])
    g.fillStyle = '#f0c6a0'
    g.beginPath()
    g.moveTo(46, 32)
    g.bezierCurveTo(20, 0, -40, -12, -84, 8)
    g.bezierCurveTo(-112, 26, -96, 62, -62, 70)
    g.bezierCurveTo(-20, 92, 30, 96, 62, 84)
    g.fill()
    for (let i = 0; i < 3; i++) line(g, '#d9a27c', 5, [-88 + i * 8, 26 + i * 14, -52 + i * 8, 30 + i * 13])
    g.restore()
  }
  if (spoon) {
    line(g, '#8f98ac', 13, [w * 0.68, h * 0.93 + b, w * 0.57, h * 0.72 + b])
    oval(g, '#b9c1d2', w * 0.556, h * 0.69 + b, 26, 38, -0.6)
  }
}
const cafeteria = (s: Shot, l = 1) => {
  const { g, w, h } = s
  fill(s, rgb([207, 195, 234], l))
  g.fillStyle = rgb([243, 238, 226], l)
  g.fillRect(0, h * 0.4, w, h * 0.3)
  g.fillStyle = rgb([232, 116, 59], l)
  g.fillRect(0, h * 0.385, w, h * 0.02)
  // the board
  g.fillStyle = rgb([255, 250, 240], l)
  g.fillRect(w * 0.1, h * 0.09, w * 0.2, h * 0.22)
  g.fillStyle = rgb([35, 38, 74], l)
  g.fillRect(w * 0.122, h * 0.125, w * 0.07, h * 0.15)
  g.fillRect(w * 0.205, h * 0.125, w * 0.07, h * 0.15)
  g.fillStyle = rgb([255, 250, 240], l)
  g.font = `800 ${h * 0.13}px Archivo, sans-serif`
  g.textAlign = 'center'
  g.fillText('1', w * 0.157, h * 0.247)
  g.fillText('7', w * 0.24, h * 0.247)
}
const top = (s: Shot, l = 1) => {
  const { g, w, h } = s
  poly(g, rgb([242, 234, 216], l), [0, h * 0.66, w, h * 0.66, w, h, 0, h])
  poly(g, rgb([47, 99, 184], l), [w * 0.33, h * 0.74, w * 0.67, h * 0.74, w * 0.71, h * 0.9, w * 0.29, h * 0.9])
  oval(g, rgb([255, 253, 246], l), w * 0.45, h * 0.815, 74, 25)
  poly(g, rgb([242, 193, 92], l), [w * 0.415, h * 0.81, w * 0.43, h * 0.745, w * 0.47, h * 0.745, w * 0.485, h * 0.81])
  oval(g, rgb([138, 61, 28], l), w * 0.45, h * 0.745, 27, 9)
}
/** The one he has lunch with, across the table. */
const guest = (g: G, x: number, y: number, u: number, l = 1) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = rgb([92, 104, 140], l)
  g.beginPath()
  g.moveTo(-96, 170)
  g.bezierCurveTo(-104, 30, -60, 6, 0, 4)
  g.bezierCurveTo(60, 6, 104, 30, 96, 170)
  g.fill()
  oval(g, rgb([141, 90, 59], l), 0, -48, 42, 50)
  g.fillStyle = rgb([29, 21, 18], l)
  g.beginPath()
  g.arc(0, -62, 45, Math.PI * 0.98, Math.PI * 2.02)
  g.fill()
  for (const d of [-1, 1]) oval(g, rgb([29, 21, 18], l), d * 15, -46, 4, 5)
  g.restore()
}
const riseSnow = (s: Shot, n = 60) => {
  for (let i = 0; i < n; i++) {
    const y = ((rnd(i) * 1.2 - (s.calm ? 0 : s.t * (0.05 + rnd(i + 9) * 0.05))) % 1.2 + 1.2) % 1.2
    oval(s.g, 'rgb(255 255 255 / 0.9)', s.w * rnd(i + 40), s.h * (y - 0.1), 3 + rnd(i + 3) * 5)
  }
}
/** Curled up in a corner, which is where he usually is. */
const curled = (g: G, x: number, y: number, u: number, awake: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.fillStyle = '#4a5174'
  g.beginPath()
  g.moveTo(-70, 96)
  g.bezierCurveTo(-50, -10, 40, -30, 84, 96)
  g.fill()
  g.fillStyle = '#2f8a86'
  g.beginPath()
  g.moveTo(-92, 96)
  g.bezierCurveTo(-112, 6, -76, -54, -24, -48)
  g.bezierCurveTo(24, -44, 70, 10, 76, 36)
  g.lineTo(36, 62)
  g.bezierCurveTo(0, 20, -40, 40, -44, 96)
  g.fill()
  const up = awake * -26
  oval(g, '#f0c6a0', -6, -62 + up, 36, 40)
  g.fillStyle = '#e8c45c'
  g.beginPath()
  g.arc(-6, -72 + up, 39, Math.PI * 0.96, Math.PI * 2.04)
  g.bezierCurveTo(16, -86 + up, 0, -76 + up, -44, -66 + up)
  g.fill()
  for (const d of [-1, 1]) {
    if (awake > 0.5) oval(g, '#3a2a3c', -6 + d * 13, -58 + up, 3.6, 4.6)
    else line(g, '#3a2a3c', 3.4, [-12 + d * 13, -58 + up, -1 + d * 13, -57 + up])
  }
  if (awake > 0.5) line(g, '#3a2a3c', 3.4, [-16, -40 + up, -6, -36 + up, 5, -41 + up])
  // and he lifts a hand
  if (awake > 0) {
    line(g, '#2f8a86', 26, [60, 30, 88, mix(30, -30, awake)])
    oval(g, '#f0c6a0', 90, mix(20, -52, awake), 15, 18)
    for (let i = 0; i < 4; i++) line(g, '#f0c6a0', 7, [82 + i * 6, mix(14, -62, awake), 78 + i * 8, mix(4, -84 + Math.abs(i - 1.5) * 3, awake)])
  }
  g.restore()
}

export const tape: Reel = {
  id: '507',
  cls: 'Safe',
  route: '/scp/507',
  ink: '#8a6fc4',
  say: [
    [TX('This camera is strapped to a man having lunch.', 'Esta câmera está presa no peito de um homem que almoça.'), TX('He is telling a story. Watch the pudding.', 'Ele está contando uma história. Fique de olho no pudim.')],
    [TX('He falls into other worlds and does not choose when.', 'Ele cai em outros mundos e não escolhe quando.'), TX('Only what is on his body goes along.', 'Só vai junto o que está no corpo dele.')],
    [TX('This is where he was one second later.', 'Aqui é onde ele estava um segundo depois.'), TX('He turned on the lamp and did not take a step.', 'Ele acendeu a lanterna e não deu um passo.')],
    [TX('An agent once had a hand on his shoulder.', 'Um agente uma vez estava com a mão no ombro dele.'), TX('Both of them went. He came back a week later, by himself.', 'Foram os dois. Ele voltou uma semana depois, sozinho.')],
  ],
  ask: TX('He is back, somewhere in the Site. Find him', 'Ele voltou, em algum canto do Sítio. Ache onde'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      if (k < 0.78) {
        cafeteria(s)
        guest(g, w * 0.6, h * 0.42, 1.25)
        top(s)
        hands(s, 0.1 + (s.calm ? 0 : Math.sin(t * 2.2) * 0.04), true)
      } else {
        // the same picture without lunch in it
        fill(s, '#2a2f5a')
        poly(g, '#dfe8fa', [0, h * 0.66, w * 0.4, h * 0.62, w, h * 0.67, w, h, 0, h])
        riseSnow(s)
        hands(s, 0.1, true)
      }
    } else if (b === 2) {
      fill(s, '#07080f')
      const on = span(k, 0.42, 0.5)
      if (on) {
        // a waiting room, and everybody looks round
        g.save()
        g.globalAlpha = on
        fill(s, '#1a1c2e')
        for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
          const x = w * (0.08 + i * 0.14 + (r % 2) * 0.06)
          const y = h * (0.36 + r * 0.15)
          const u = 0.62 + r * 0.22
          oval(g, ['#3a4568', '#4d3f5e', '#3d5a5c'][(i + r) % 3], x, y + 84 * u, 58 * u, 60 * u)
          oval(g, ['#8d5a3b', '#e2b08a', '#c98a62', '#f0c7a4'][(i * 3 + r) % 4], x, y, 27 * u, 32 * u)
          oval(g, ['#1d1512', '#7b3b1c', '#a8a197'][(i + r * 2) % 3], x, y - 17 * u, 28 * u, 18 * u)
          for (const d of [-1, 1]) oval(g, '#14101a', x + d * 9 * u, y + 1, 3 * u, 4 * u)
        }
        g.restore()
        glow(g, w * 0.5, h * 0.48, w * 0.5, [255, 233, 163], 0.4 * on)
        dark(s, w * 0.5, h * 0.48, w * 0.52, 0.94)
      }
      hands(s, 0.05)
      if (on < 1) {
        g.fillStyle = `rgb(7 8 15 / ${0.82 * (1 - on)})`
        g.fillRect(0, 0, w, h)
      }
    } else if (b === 3) {
      // the corridor camera: two men, then a corridor
      fill(s, '#8e97a6')
      poly(g, '#7a8394', [0, 0, w * 0.32, h * 0.2, w * 0.32, h * 0.62, 0, h])
      poly(g, '#a4adbb', [w, 0, w * 0.68, h * 0.2, w * 0.68, h * 0.62, w, h])
      poly(g, '#5d6577', [0, h, w * 0.32, h * 0.62, w * 0.68, h * 0.62, w, h])
      poly(g, '#c3cad4', [0, 0, w * 0.32, h * 0.2, w * 0.68, h * 0.2, w, 0])
      g.fillStyle = '#6b7486'
      g.fillRect(w * 0.43, h * 0.28, w * 0.14, h * 0.34)
      for (let i = 0; i < 3; i++) poly(g, '#f3f6fa', [w * (0.46 - i * 0.02), h * (0.17 - i * 0.055), w * (0.54 + i * 0.02), h * (0.17 - i * 0.055), w * (0.55 + i * 0.026), h * (0.145 - i * 0.055), w * (0.45 - i * 0.026), h * (0.145 - i * 0.055)])
      const gone = k > 0.4
      const later = k > 0.72
      const body = (x: number, c: string, hair: string, skin: string) => {
        poly(g, '#2b3056', [x - 40, h * 0.62, x + 40, h * 0.62, x + 36, h * 0.9, x + 6, h * 0.9, x, h * 0.68, x - 6, h * 0.9, x - 36, h * 0.9])
        g.fillStyle = c
        g.beginPath()
        g.roundRect(x - 58, h * 0.36, 116, h * 0.29, 34)
        g.fill()
        oval(g, skin, x, h * 0.29, 32, 38)
        g.fillStyle = hair
        g.beginPath()
        g.arc(x, h * 0.275, 35, Math.PI, 0)
        g.fill()
      }
      if (!gone || later) body(w * 0.45, '#2f8a86', '#e8c45c', '#f0c6a0')
      if (!gone) {
        body(w * 0.6, '#23264a', '#1d1512', '#c98a62')
        line(g, '#23264a', 28, [w * 0.565, h * 0.42, w * 0.515, h * 0.47, w * 0.482, h * 0.415])
        oval(g, '#c98a62', w * 0.478, h * 0.405, 17, 13)
      }
      if (gone && k < 0.47) for (let i = 0; i < 2; i++) {
        g.strokeStyle = `rgb(255 255 255 / ${0.7 * (1 - span(k, 0.4, 0.47))})`
        g.lineWidth = 5
        g.beginPath()
        g.ellipse(w * (0.45 + i * 0.15), h * 0.55, 90 * (1 - span(k, 0.4, 0.47)), 210 * (1 - span(k, 0.4, 0.47)), 0, 0, 7)
        g.stroke()
      }
      // what is left of the other one
      if (gone) {
        g.fillStyle = '#f4efe2'
        g.save()
        g.translate(w * 0.6, h * 0.86)
        g.rotate(0.3)
        g.fillRect(-26, -17, 52, 34)
        g.fillStyle = '#d2402c'
        g.fillRect(-26, -17, 52, 9)
        g.restore()
      }
      g.fillStyle = '#fff'
      g.font = `700 ${h * 0.05}px 'Martian Mono', monospace`
      g.textAlign = 'left'
      g.fillText(later ? (s.L === 'en' ? 'DAY 7' : 'DIA 7') : (s.L === 'en' ? 'DAY 0' : 'DIA 0'), w * 0.05, h * 0.1)
    } else {
      // the cold store, with the lights off
      fill(s, '#3d5266')
      g.fillStyle = '#4d667c'
      g.fillRect(0, h * 0.1, w, h * 0.62)
      g.fillStyle = '#2f4152'
      g.fillRect(0, h * 0.78, w, h * 0.22)
      for (let j = 0; j < 3; j++) {
        g.fillStyle = '#8fa6b8'
        g.fillRect(w * 0.42, h * (0.26 + j * 0.19), w * 0.55, 12)
        for (let i = 0; i < 5; i++) {
          const x = w * (0.44 + i * 0.105)
          const bh = h * (0.1 + rnd(i + j * 7) * 0.04)
          g.fillStyle = ['#6fae74', '#d9b98a', '#c9d6e2', '#c76a52'][(i + j * 2) % 4]
          g.fillRect(x, h * (0.26 + j * 0.19) - bh, w * 0.085, bh)
        }
      }
      for (const x of [0.4, 0.97]) {
        g.fillStyle = '#8fa6b8'
        g.fillRect(w * x, h * 0.12, 12, h * 0.68)
      }
      poly(g, '#a77f55', [w * 0.05, h * 0.62, w * 0.17, h * 0.62, w * 0.17, h * 0.84, w * 0.05, h * 0.84])
      poly(g, '#8b6844', [w * 0.05, h * 0.71, w * 0.17, h * 0.71, w * 0.17, h * 0.73, w * 0.05, h * 0.73])
      const p = ease(s.p)
      curled(g, w * SPOT[0] + 10, h * SPOT[1] + 40, 1.05, p)
      // his breath, going up in the cold: the only thing that moves
      if (!s.calm) for (let i = 0; i < 2; i++) {
        const q = (t * 0.35 + i * 0.5) % 1
        oval(g, `rgb(255 255 255 / ${0.22 * (1 - q)})`, w * SPOT[0] + 46 + q * 34, h * SPOT[1] - 30 - q * 60, 10 + q * 22)
      }
      const lit = s.p >= 1 ? 1 : 0
      const x = mix(s.hx * w, w * SPOT[0], lit)
      const y = mix(s.hy * h, h * SPOT[1], lit)
      glow(g, x, y, h * 0.36, [255, 240, 190], 0.34)
      dark(s, x, y, h * mix(0.42, 0.62, p), 0.955)
      // a hint of breath outside the light, for whoever is looking somewhere else
      if (p < 0.5) oval(g, 'rgb(223 243 251 / 0.05)', w * SPOT[0] + 50, h * SPOT[1] - 50, 44)
      if (s.p >= 1) {
        g.fillStyle = '#fffdf6'
        g.font = `600 ${h * 0.055}px 'Sofia Sans', sans-serif`
        g.textAlign = 'center'
        g.fillText(s.L === 'en' ? '“…ish. Is there any pudding left?”' : '“…nar. Sobrou pudim?”', w * 0.55, h * 0.16)
      }
      return
    }
    dark(s, w * 0.5, h * 0.46, w * 0.86, 0.6)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 520, to: 90, q: 0.7, type: 'lowpass', dur: 0.14, vol: 0.2, at: 7, attack: 0.012 }), hush({ f: 500, to: 380, q: 0.6, dur: 2.4, vol: 0.06, at: 7.1, attack: 0.5 })
    if (b === 2) for (let i = 0; i < 3; i++) hush({ f: 380, to: 260, q: 1.4, dur: 0.9, vol: 0.045, at: 0.4 + i * 1.5, attack: 0.35 })
    if (b === 3) hush({ f: 520, to: 90, q: 0.7, type: 'lowpass', dur: 0.14, vol: 0.18, at: 3.6, attack: 0.012 })
    if (b === 4) note({ f: 58, dur: 4, vol: 0.05, attack: 1.4 })
  },
  work: (p) => hush({ f: 420 + p * 300, q: 1.3, dur: 0.25, vol: 0.03, attack: 0.08 }),
}
