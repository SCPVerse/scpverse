// The tape of SCP-1193: the yellow telephone, the drain, three needles, and the pipe itself, cut open. Your part is to turn
// the reel and let the camera down beside the arm until the cable runs out. From the article: the telephone and its glued
// dial, the hand ten centimetres down, an elbow every four kilometres, at least 71 km. The needles answering him are ours.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { grate, LAYS, phone, room, seismo } from '../prova/pv1193-paint'
import { INK } from '../prova/pv1193-words'
import { dark, ease, fill, glow, mix, oval, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

const L0 = LAYS.wide
const walls: Record<string, HTMLCanvasElement> = {}
/** The basement as the camera of this moment sees it: (x, y) of the room in the middle of the picture. */
const view = (s: Shot, key: string, x: number, y: number, z: number, cx: number, cy: number) => {
  const { g, w, h } = s
  const set = (c: G) => c.setTransform(z, 0, 0, z, w * cx - x * z, h * cy - y * z)
  if (!walls[key]) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const q = c.getContext('2d')!
    set(q)
    room(q, L0, 0, { dusty: 0 })
    walls[key] = c
  }
  g.drawImage(walls[key], 0, 0)
  set(g)
}
/** Side steps of a needle at a moment: a quiet line, and later the arm. */
const needle = (i: number, k: number) => {
  const on = span(k, [0.62, 0.48, 0.3][i], [0.72, 0.58, 0.42][i]) * (1 - span(k, 0.86, 1) * 0.6)
  const n = Math.floor(k * 260)
  return (rnd(n + i * 900) - 0.5) * 2.4 + on * [9, 13, 18][i] * Math.sin(k * 150 + i) * (0.6 + 0.4 * Math.sin(k * 37 + i * 2))
}

// ---- the pipe, cut open. One screen is a little more than two elbows.
const KM = 71
const DOWN = 0.115 // of the height of the picture, for each kilometre
const LAYERS: [number, string, string][] = [[0, '#c9a27c', '#b48a64'], [3, '#d98f5a', '#c47a48'], [11, '#b5674c', '#a0573f'], [21, '#8e5560', '#7b4854'], [33, '#6f5478', '#5f4768'], [47, '#54557f', '#474870'], [60, '#46466e', '#3b3a5e'], [999, '', '']]
const crease = (g: G, x: number, y: number, r: number, side: number) => {
  g.strokeStyle = 'rgb(70 40 48 / 0.6)'
  g.lineWidth = r * 0.07
  g.beginPath()
  g.arc(x + side * r * 0.5, y, r * 0.55, side > 0 ? 2.3 : -0.84, side > 0 ? 3.98 : 0.84)
  g.stroke()
}
const arm = (g: G, X: (km: number) => number, Y: (km: number) => number, h: number, top: number, end: number) => {
  const r = h * 0.05
  g.lineCap = g.lineJoin = 'round'
  const a = Math.max(0, Math.floor(top / 4) - 1)
  const b = Math.ceil(end / 4) + 1
  for (const [c, wd, dx] of [['#4d3841', 2.2, 0], ['#8c6a63', 2, 0], ['#b38b7c', 0.75, -0.42], ['#cba594', 0.2, -0.6]] as const) {
    g.strokeStyle = c
    g.lineWidth = r * wd
    g.beginPath()
    for (let i = a; i <= b; i++) g.lineTo(X(i * 4) + dx * r, Y(i * 4 + (i ? 0 : 0.35)))
    g.stroke()
  }
  for (let i = Math.max(1, a); i <= b; i++) crease(g, X(i * 4), Y(i * 4), r, i % 2 ? 1 : -1)
  if (a > 0) return
  // the hand it ends in, open, ten centimetres under the bars
  const x = X(0)
  const y = Y(0.1)
  for (const [q, len, turn, wd] of [[-0.72, 1.35, -0.3, 0.42], [-0.24, 1.75, -0.08, 0.45], [0.26, 1.65, 0.1, 0.45], [0.72, 1.2, 0.32, 0.4], [-0.95, 1.05, -1.1, 0.46]] as const) {
    g.save()
    g.translate(x + q * r, y + (turn < -1 ? r * 0.75 : 0))
    g.rotate(turn)
    for (const [c, m] of [['#4d3841', 1.25], ['#8c6a63', 1], ['#b38b7c', 0.45]] as const) {
      g.strokeStyle = c
      g.lineWidth = wd * r * m
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(0, -len * r)
      g.stroke()
    }
    g.restore()
  }
  oval(g, '#8c6a63', x, y + r * 0.45, r * 1.12, r * 1.05)
  oval(g, '#b38b7c', x - r * 0.3, y + r * 0.3, r * 0.55, r * 0.6)
}
const shaft = (s: Shot) => {
  const { g, w, h, p, calm, t } = s
  const km = ease(p) * KM
  const eye = h * 0.4
  const Y = (k: number) => eye + (k - km) * DOWN * h
  const X = (k: number) => w * 0.47 + (Math.round(k / 4) % 2 ? 1 : -1) * (k < 1 ? 0.2 : 1) * w * 0.028
  fill(s, '#f1e0c8')
  for (let i = 0; i < LAYERS.length - 1; i++) {
    const [from, a, b] = LAYERS[i]
    const y0 = Y(from)
    const y1 = Y(LAYERS[i + 1][0])
    if (y0 > h || y1 < 0) continue
    g.fillStyle = a
    g.beginPath()
    g.moveTo(0, h + 9)
    for (let x = 0; x <= 12; x++) g.lineTo((x / 12) * w, y0 + (i ? Math.sin(x * 1.3 + i * 2) * h * 0.018 : 0))
    g.lineTo(w, h + 9)
    g.fill()
    // stones, always the same ones at the same depth
    for (let n = Math.floor(km * 6) - 30; n < km * 6 + 60; n++) {
      const k = n / 6
      if (k < from + 0.4 || k > LAYERS[i + 1][0] - 0.3) continue
      oval(g, b, rnd(n) * w, Y(k), w * (0.008 + rnd(n + 5) * 0.026), h * (0.005 + rnd(n + 9) * 0.013), rnd(n + 2) - 0.5)
    }
  }
  // the pipe
  const x0 = w * 0.37
  const x1 = w * 0.585
  const lip = Math.max(-9, Y(0) - h * 0.115)
  g.fillStyle = '#9aa6ac'
  g.fillRect(x0 - w * 0.016, lip, x1 - x0 + w * 0.032, h)
  g.fillStyle = '#d5dde0'
  g.fillRect(x0 - w * 0.016, lip, w * 0.005, h)
  g.fillStyle = '#231a30'
  g.fillRect(x0, lip, x1 - x0, h)
  g.fillStyle = '#6b767d'
  for (let k = Math.floor(km / 8) * 8 - 8; k < km + 9; k += 8) if (k > 0) g.fillRect(x0 - w * 0.024, Y(k + 1), w * 0.026, h * 0.03), g.fillRect(x1 - w * 0.002, Y(k + 1), w * 0.026, h * 0.03)
  const cam = x1 - w * 0.028
  arm(g, X, Y, h, km - 5, km + 7)
  // only what the camera lights can be seen
  const q = g.createLinearGradient(0, eye - h * 0.3, 0, eye + h * 0.36)
  const deep = 0.25 + 0.6 * span(km, 0, 6)
  q.addColorStop(0, `rgb(24 16 38 / ${deep})`)
  q.addColorStop(0.42, 'rgb(24 16 38 / 0)')
  q.addColorStop(0.68, 'rgb(24 16 38 / 0)')
  q.addColorStop(1, 'rgb(24 16 38 / 0.88)')
  g.fillStyle = q
  g.fillRect(x0, lip, x1 - x0, h)
  glow(g, cam - w * 0.02, eye + h * 0.05, h * 0.2, [255, 226, 160], 0.3)
  // the camera on its cable
  const sway = calm ? 0 : Math.sin(t * 1.3) * w * 0.002
  g.strokeStyle = '#f2b526'
  g.lineWidth = w * 0.004
  g.beginPath()
  g.moveTo(cam, -9)
  g.lineTo(cam + sway, eye - h * 0.04)
  g.stroke()
  g.fillStyle = '#e8ecec'
  g.beginPath()
  g.roundRect(cam - w * 0.011 + sway, eye - h * 0.045, w * 0.022, h * 0.075, 6)
  g.fill()
  oval(g, '#ffe9a8', cam + sway, eye + h * 0.032, w * 0.011, h * 0.01)
  // the grate it went through
  if (km < 4) {
    g.fillStyle = '#7d8a92'
    g.fillRect(x0 - w * 0.03, lip - h * 0.012, x1 - x0 + w * 0.06, h * 0.026)
    g.fillStyle = '#d5dde0'
    for (let i = 0; i < 6; i++) g.fillRect(x0 + i * (x1 - x0) * 0.18, lip - h * 0.012, w * 0.014, h * 0.026)
  }
  // the reel, geared to the hand
  const [rx, ry, rr] = [w * 0.755, h * 0.3, h * 0.15]
  oval(g, 'rgb(20 14 40 / 0.3)', rx + 5, ry + 8, rr * 1.06)
  oval(g, '#e2603f', rx, ry, rr)
  oval(g, '#b8432a', rx, ry, rr * 0.86)
  oval(g, '#f2b526', rx, ry, rr * mix(0.8, 0.3, km / KM))
  g.save()
  g.translate(rx, ry)
  g.rotate(p * Math.PI * 2)
  g.strokeStyle = 'rgb(122 68 9 / 0.45)'
  g.lineWidth = 2
  for (let i = 3; i < 8; i++) {
    const m = rr * i * 0.1
    if (m > rr * mix(0.8, 0.3, km / KM)) continue
    g.beginPath()
    g.arc(0, 0, m, 0, 7)
    g.stroke()
  }
  g.strokeStyle = '#fbf3df'
  g.lineCap = 'round'
  g.lineWidth = rr * 0.17
  g.beginPath()
  g.moveTo(0, 0)
  g.lineTo(0, -rr * 0.72)
  g.stroke()
  oval(g, '#2a2438', 0, -rr * 0.72, rr * 0.17)
  oval(g, '#6b5f7a', -rr * 0.05, -rr * 0.77, rr * 0.06)
  oval(g, '#8d8471', 0, 0, rr * 0.16)
  g.restore()
  // how much cable is out
  g.fillStyle = '#fbf3df'
  g.beginPath()
  g.roundRect(rx - rr * 0.8, ry + rr * 1.14, rr * 1.6, h * 0.082, 7)
  g.fill()
  g.fillStyle = '#2a2438'
  g.font = `800 ${h * 0.056}px Archivo, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(`${Math.round(km)} km`, rx, ry + rr * 1.14 + h * 0.044)
}

export const reel1193: Reel = {
  id: '1193',
  cls: 'Safe',
  route: '#/scp/1193',
  ink: '#f5c518',
  say: [
    [TX('Five rings, on weekday mornings.', 'Cinco toques, em manhã de dia útil.'), TX('The dial was glued: this telephone only takes calls.', 'Colaram o disco: aqui só se atende.')],
    [TX('The caller says he is an ordinary man.', 'Quem liga diz que é um homem comum.'), TX('In the basement drain there is an arm, at least 71 km long.', 'No ralo do porão há um braço de pelo menos 71 km.')],
    [TX('The hand is ten centimetres below the bars.', 'A mão está dez centímetros abaixo da grade.'), TX('Below the hand comes an elbow, and another every four km.', 'Abaixo da mão vem um cotovelo, e outro a cada quatro km.')],
    [TX('On the telephone, the man said he had moved a little.', 'O homem disse ao telefone que tinha se mexido um pouco.'), TX('The needle at eleven kilometres had written it down.', 'A agulha dos onze quilômetros já tinha anotado.')],
  ],
  ask: TX('Turn the reel and let the camera down', 'Gire o carretel e desça a câmera'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, calm, L } = s
    if (b === 0) {
      view(s, 'phone', 1500, 470, 1.62, 0.5, 0.38)
      g.translate(L0.phone.x, L0.phone.y)
      const beat = (k * 5) % 1
      const on = beat < 0.55 ? Math.sin((beat / 0.55) * Math.PI) : 0
      phone(g, { hook: 1, off: false, ring: calm ? 0 : Math.sin(t * 46) * 0.018 * on, L, tape: INK.tape[L], fall: 0, t, calm, hang: false })
      // the bell, for whoever has no sound
      g.strokeStyle = `rgb(122 68 9 / ${calm ? 0.7 : on * 0.85})`
      g.lineWidth = 6
      g.lineCap = 'round'
      for (const q of [-1, 1]) for (let i = 0; i < 3; i++) {
        g.beginPath()
        g.arc(q * 150, -200, 46 + i * 24, q > 0 ? -0.85 : Math.PI - 0.15, q > 0 ? 0.15 : Math.PI + 0.85)
        g.stroke()
      }
      g.setTransform(1, 0, 0, 1, 0, 0)
    } else if (b === 2) {
      const z = mix(1.75, 2.15, ease(k))
      // the room is painted once, at the closest, and the camera only comes near it
      view(s, 'drain', L0.drain.x, L0.drain.y, 2.15, 0.5, 0.4)
      g.setTransform(1, 0, 0, 1, 0, 0)
      const q = z / 2.15
      g.drawImage(walls.drain, w * 0.5 - w * 0.5 * (q + 0.19), h * 0.4 - h * 0.4 * (q + 0.19), w * (q + 0.19), h * (q + 0.19))
      const m = 2.15 * (q + 0.19)
      g.setTransform(m, 0, 0, m, w * 0.5 - L0.drain.x * m, h * 0.4 - L0.drain.y * m)
      grate(g, L0, { turn: [0, 0, 0, 0], at: 9, wrench: 0, near: 0 })
      g.setTransform(1, 0, 0, 1, 0, 0)
    } else if (b === 3) {
      view(s, 'seis', L0.seis.x + 190, 462, 1.95, 0.5, 0.36)
      g.translate(L0.seis.x, L0.seis.y)
      g.scale(0.95, 0.95)
      const n = 230
      const trace = [0, 1, 2].map((i) => Float32Array.from({ length: n }, (_, j) => needle(i, Math.max(0, k - j / 260))))
      const now = [0, 1, 2].map((i) => trace[i][0])
      // the paper moves with the tape: newest on the right
      seismo(g, { trace: trace.map((x) => x.slice().reverse()), head: n - 1, now, step: 1.36, shake: 0 })
      g.setTransform(1, 0, 0, 1, 0, 0)
    } else shaft(s)
    if (b < 4) dark(s, w * 0.5, h * 0.42, w * 0.95, 0.4)
  },
  hit(b) {
    if (b === 0) for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) note({ f: i % 2 ? 1180 : 940, type: 'triangle', dur: 0.05, vol: 0.02, at: r * 1.2 + i * 0.06 })
    if (b === 2) sfx('goteira', { vol: 0.2 }), hush({ f: 220, q: 0.6, dur: 2.6, vol: 0.05, attack: 0.8 })
    if (b === 3) for (let i = 0; i < 30; i++) hush({ f: 2900 + rnd(i) * 900, q: 6, dur: 0.03, vol: 0.02, at: 2.4 + i * 0.15 })
    if (b === 4) sfx('alavanca', { vol: 0.2 })
  },
  work: (p) => {
    hush({ f: 1500, q: 5, dur: 0.03, vol: 0.06 })
    note({ f: mix(170, 62, p), dur: 0.4, vol: 0.022, attack: 0.08 })
  },
}
