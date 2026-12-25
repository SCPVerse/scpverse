// The tape of SCP-168: a night camera in a storage room without a window. From the article: 6 ÷ 3, the 3 minutes and 34
// seconds of nothing, the question, the refusal, and the only table of the room found upside down in the morning.
import { hush, note } from '../../audio/sound'
import { rows, wrap } from '../pages/scp168-art'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
/** Her screen. x, y: top left corner; q: one dot. */
const screen = (g: G, x: number, y: number, q: number, cols: number, lines: number, text: string, on = 1, ink = '#1f260e') => {
  const [w, h] = [(cols * 6 + 5) * q, (lines * 10 + 5) * q]
  box(g, '#2f2e28', x - q * 5, y - q * 5, w + q * 10, h + q * 10, q * 3)
  g.fillStyle = `rgb(${mix(60, 180, on)} ${mix(66, 187, on)} ${mix(44, 116, on)})`
  g.fillRect(x, y, w, h)
  if (on < 0.05) return
  g.fillStyle = ink
  wrap(text, cols).slice(-lines).forEach((l, i) => [...l].forEach((ch, c) => rows(ch).forEach((b, r) => {
    for (let k = 0; k < 5; k++) if (b & (16 >> k)) g.fillRect(x + (c * 6 + k + 3) * q, y + (i * 10 + r + 3) * q, q * 0.86, q * 0.86)
  })))
}
const KEY = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', 'C', '0', '=', '+']
/** All of her, from the front. x: middle, y: foot, u: one of her 340 units. */
const calc = (g: G, x: number, y: number, u: number, text: string, on: number, down = '') => {
  const q = (n: number) => n * u
  box(g, '#6b6557', x - q(170), y - q(514), q(340), q(514), q(18))
  box(g, '#a59e8b', x - q(170), y - q(520), q(340), q(508), q(18))
  const d = q(292) / 113
  screen(g, x - q(146), y - q(484), d, 18, 4, text, on)
  for (let i = 0; i < 3; i++) box(g, '#8a4b38', x - q(154) + i * q(106), y - q(340), q(96), q(42), q(6))
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  KEY.forEach((c, i) => {
    const [a, b] = [x - q(154) + (i % 4) * q(79), y - q(284) + Math.floor(i / 4) * q(67) + (c === down ? q(5) : 0)]
    if (c !== down) box(g, '#26241f', a, b + q(5), q(71), q(57), q(8))
    box(g, c === '=' ? '#d6803a' : /\d/.test(c) ? '#45423b' : '#d3c8aa', a, b, q(71), q(57), q(8))
    g.fillStyle = /\d/.test(c) ? '#f8f0dc' : '#3a342a'
    g.font = `800 ${q(28)}px Archivo, sans-serif`
    g.fillText(c, a + q(35), b + q(30))
  })
}
/** The storage room. `flip`: the table is on its back. */
const room = (s: Shot, flip: boolean) => {
  const { g, w, h } = s
  fill(s, '#7d6552')
  poly(g, '#5a4a45', [0, h * 0.62, w, h * 0.62, w, h, 0, h])
  for (const [x, n] of [[0.02, 3], [0.76, 3]] as const) for (let r = 0; r < n; r++) {
    const y = h * (0.24 + r * 0.17)
    for (let i = 0; i < 3; i++) box(g, ['#8a6a48', '#6f7a72', '#7b5f56'][(i + r) % 3], w * (x + 0.01 + i * 0.07), y - h * (0.07 + rnd(i + r * 3) * 0.04), w * 0.06, h * 0.12)
    box(g, '#4e4038', w * x, y, w * 0.23, h * 0.018)
  }
  const [cx, top] = [w * 0.5, h * (flip ? 0.78 : 0.56)]
  g.lineCap = 'round'
  if (flip) {
    for (const [a, b] of [[-0.2, -0.24], [0.17, 0.2]]) leg(g, cx + w * a, top - h * 0.02, cx + w * b, h * 0.36, h)
    poly(g, '#a5835c', [cx - w * 0.23, top - h * 0.03, cx + w * 0.21, top - h * 0.03, cx + w * 0.27, top + h * 0.06, cx - w * 0.29, top + h * 0.06])
    box(g, '#dfe2da', cx - w * 0.29, top + h * 0.06, w * 0.56, h * 0.022)
    for (const [a, b] of [[-0.26, -0.31], [0.24, 0.27]]) leg(g, cx + w * a, top + h * 0.05, cx + w * b, h * 0.34, h)
  } else {
    for (const a of [-0.2, 0.2]) leg(g, cx + w * a, top, cx + w * a, h * 0.92, h)
    box(g, '#b9cbb8', cx - w * 0.27, top - h * 0.03, w * 0.54, h * 0.04, 3)
    box(g, '#e4e6de', cx - w * 0.27, top + h * 0.004, w * 0.54, h * 0.012)
  }
}
const leg = (g: G, x: number, y: number, x1: number, y1: number, h: number) => {
  g.strokeStyle = '#8b9190'
  g.lineWidth = h * 0.02
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(x1, y1)
  g.stroke()
}
const face = (g: G, x: number, y: number, r: number, secs: number) => {
  oval(g, '#5b4a3c', x, y, r * 1.12)
  oval(g, '#f3ead6', x, y, r)
  g.strokeStyle = '#2c2620'
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const a = (i / 6) * Math.PI
    g.lineWidth = r * (i % 3 ? 0.03 : 0.06)
    g.beginPath()
    g.moveTo(x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8)
    g.lineTo(x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9)
    g.stroke()
  }
  for (const [a, l, k, c] of [[(10 / 12) * Math.PI * 2, 0.5, 0.09, '#2c2620'], [(8 / 60 + secs / 3600) * Math.PI * 2, 0.74, 0.06, '#2c2620'], [(secs / 60) * Math.PI * 2, 0.82, 0.03, '#c2492f']] as const) {
    g.strokeStyle = c
    g.lineWidth = r * k
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l)
    g.stroke()
  }
}
const night = (s: Shot, a: number) => {
  s.g.fillStyle = `rgb(12 10 26 / ${a})`
  s.g.fillRect(0, 0, s.w, s.h)
}
const noise = (s: Shot, a: number) => {
  for (let i = 0; i < 60; i++) {
    const f = s.calm ? i : i + Math.floor(s.t * 12) * 7
    s.g.fillStyle = `rgb(210 220 200 / ${a * rnd(f)})`
    s.g.fillRect(rnd(f + 3) * s.w, rnd(f + 9) * s.h, s.w * 0.012, 1.6)
  }
}
const ASK = { en: 'WHERE IS THE WINDOW?', 'pt-BR': 'CADÊ A JANELA?' }
const MAD = { en: 'THAT WAS ME. YOU TURNED THE LIGHT OFF.', 'pt-BR': 'FUI EU. VOCÊ APAGOU A LUZ.' }
const TIME = { en: 'DO YOU HAVE THE TIME?', 'pt-BR': 'QUE HORAS SÃO?' }
export const reel168: Reel = {
  id: '168',
  cls: 'Safe',
  route: '#/scp/168',
  ink: '#b3c23a',
  say: [
    [TX('Storage room 185-D, at night. There is nobody inside.', 'Depósito 185-D, de noite. Não tem ninguém lá dentro.'), TX('Listen.', 'Escute.')],
    [TX('A calculator from a closed school. They typed 6 divided by 3.', 'Uma calculadora de uma escola fechada. Digitaram 6 dividido por 3.'), TX('It went blank for 3 minutes and 34 seconds. Then it asked the time.', 'Ela apagou por 3 minutos e 34 segundos. Depois perguntou as horas.')],
    [TX('She sees, she hears, and she answers on the screen.', 'Ela enxerga, ouve e responde pela tela.'), TX('She asked for a room with a window. They said no.', 'Pediu uma sala com janela. Disseram que não.')],
    [TX('Then somebody turned the light off and went home.', 'Depois apagaram a luz e foram para casa.'), TX('In the morning, the only table was upside down.', 'De manhã, a única mesa estava de pernas para o ar.')],
  ],
  ask: TX('Turn the brightness up until you can read the screen', 'Gire o botão do brilho até dar para ler a tela'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, L } = s
    if (b === 0) {
      // nothing to see, and something to hear: the table goes a little to the left each time
      const go = span(k, 0.42, 0.56) * 0.5 + span(k, 0.74, 0.9) * 0.5
      const jit = !s.calm && ((k > 0.42 && k < 0.56) || (k > 0.74 && k < 0.9)) ? (rnd(Math.floor(t * 24)) - 0.5) * 5 : 0
      room(s, false)
      g.save()
      g.translate(-go * w * 0.07 + jit, 0)
      box(g, '#a59e8b', w * 0.47, h * 0.42, w * 0.06, h * 0.11, 3)
      box(g, '#b4bb74', w * 0.477, h * 0.43, w * 0.046, h * 0.032)
      g.restore()
      night(s, 0.86)
      glow(g, w * (0.5 - go * 0.07), h * 0.446, h * 0.09, [180, 187, 116], 0.5)
      noise(s, 0.22)
      return dark(s, w * 0.5, h * 0.5, w * 0.8, 0.7)
    }
    if (b === 2) {
      fill(s, '#8a6c50')
      glow(g, w * 0.5, 0, h * 0.9, [255, 220, 150], 0.5)
      poly(g, '#b9cbb8', [0, h * 0.74, w, h * 0.74, w, h, 0, h])
      const press = ['6', '÷', '3', '='][Math.floor(k / 0.055)] ?? ''
      const typed = '6÷3'.slice(0, Math.floor(k / 0.055) + 1)
      const off = k > 0.22 && k < 0.6
      const said = k < 0.22 ? typed : k < 0.8 ? TIME[L].slice(0, Math.floor((k - 0.6) * 170)) : ASK[L].slice(0, Math.floor((k - 0.8) * 170))
      calc(g, w * 0.66, h * 1.36, h * 0.0024, off ? '' : said, off ? 0 : 1, (k * 100) % 5.5 < 3 ? press : '')
      face(g, w * 0.17, h * 0.4, h * 0.17, mix(0, 214, span(k, 0.24, 0.59)))
      return dark(s, w * 0.5, h * 0.45, w * 0.86, 0.6)
    }
    if (b === 3) {
      const lamp = 1 - span(k, 0.18, 0.24) + span(k, 0.62, 0.86)
      const flip = k > 0.42
      room(s, flip)
      const x = w * (flip ? 0.5 : 0.5)
      const y = h * (flip ? 0.93 : 0.53)
      calc(g, x, y, h * (flip ? 0.00056 : 0.0004), '', 1)
      glow(g, w * 0.5, h * 0.08, h * 0.7, [255, 222, 150], 0.5 * lamp)
      night(s, 0.93 * (1 - Math.min(1, lamp)))
      return dark(s, w * 0.5, h * 0.5, w * 0.82, 0.7)
    }
    // the picture of the night camera, far too dark, and the knob that opens it
    const up = ease(s.p)
    fill(s, '#5a4a45')
    glow(g, w * 0.5, h * 0.2, h * 0.9, [255, 226, 160], 0.4 * up)
    const d = Math.min((w * 0.62) / 113, (h * 0.26) / 45)
    const sw = d * 113
    box(g, '#a59e8b', w * 0.5 - sw * 0.58, h * 0.035, sw * 1.16, h * 1.1, d * 6)
    screen(g, w * 0.5 - sw / 2, h * 0.085, d, 18, 4, MAD[L], 1)
    night(s, mix(0.965, 0, up))
    noise(s, 0.2 * (1 - up))
    const [cx, cy, r] = [w * 0.5, h * 0.66, h * 0.17]
    oval(g, 'rgb(0 0 0 / 0.45)', cx + 5, cy + 8, r * 1.06)
    oval(g, '#2b2a2c', cx, cy, r)
    oval(g, '#4a484a', cx, cy - 3, r * 0.92)
    g.save()
    g.translate(cx, cy - 3)
    g.rotate(-2.3 + s.p * 4.6)
    for (let i = 0; i < 28; i++) {
      g.rotate((Math.PI * 2) / 28)
      g.fillStyle = '#39373a'
      g.fillRect(-2, -r * 0.92, 4, r * 0.16)
    }
    box(g, '#b3c23a', -r * 0.05, -r * 0.8, r * 0.1, r * 0.42, 3)
    g.restore()
    for (let i = 0; i <= 10; i++) {
      const a = -2.3 + i * 0.46
      oval(g, i / 10 <= s.p + 0.001 ? '#b3c23a' : '#77736c', cx + Math.sin(a) * r * 1.24, cy - 3 - Math.cos(a) * r * 1.24, r * 0.045)
    }
  },
  hit: (b) => {
    const drag = (at: number, n: number) => {
      for (let i = 0; i < n; i++) hush({ f: 230 + rnd(i) * 130, q: 2.4, dur: 0.11, vol: 0.13, at: at + i * 0.09 })
      note({ f: 74, to: 66, type: 'sawtooth', dur: n * 0.09, vol: 0.05, at, attack: 0.08 })
    }
    if (b === 0) drag(2.5, 9), drag(4.4, 11)
    if (b === 2) for (let i = 0; i < 4; i++) note({ f: 1500, type: 'square', dur: 0.02, vol: 0.05, at: 0.1 + i * 0.5 })
    if (b === 3) note({ f: 210, to: 90, dur: 0.06, vol: 0.2, at: 1.5 }), drag(2.3, 12), note({ f: 84, to: 40, type: 'triangle', dur: 0.4, vol: 0.3, at: 3.6 }), hush({ f: 180, q: 0.8, dur: 0.3, vol: 0.2, at: 3.6 })
  },
  work: () => note({ f: 1200, type: 'square', dur: 0.008, vol: 0.02 }),
}
