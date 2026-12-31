// The tape of SCP-120: the camera over the pool while it was being tried. A step, eleven colours, and everything they
// used on the plastic. Your part is to scratch it, and the pink closes again behind the nail.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const RING = [[47, 143, 228], [244, 251, 255], [10, 8, 16], [244, 251, 255], [10, 8, 16], [251, 209, 46], [168, 106, 52], [10, 8, 16], [169, 177, 182], [10, 8, 16], [10, 8, 16]]
const css = (c: number[], a = 1) => `rgb(${c[0]} ${c[1]} ${c[2]} / ${a})`

const room = (s: Shot, l = 1) => {
  const { g, w, h } = s
  const c = (r: number, q: number, b: number) => `rgb(${Math.round(r * l)} ${Math.round(q * l)} ${Math.round(b * l)})`
  fill(s, c(176, 180, 170))
  g.fillStyle = c(148, 153, 145)
  g.fillRect(0, 0, w, h * 0.3)
  g.strokeStyle = c(140, 145, 137)
  g.lineWidth = h * 0.006
  g.beginPath()
  for (let i = -5; i < 6; i++) (g.moveTo(w * (0.5 + i * 0.11), h * 0.3), g.lineTo(w * (0.5 + i * 0.32), h))
  for (const y of [0.42, 0.6, 0.86]) (g.moveTo(0, h * y), g.lineTo(w, h * y))
  g.stroke()
}
/** The pool from a camera near the ceiling: rx is half its width. */
const pool = (s: Shot, x: number, y: number, rx: number, c: number[], t: number, flat = 0.42) => {
  const { g } = s
  const ry = rx * flat
  const wall = rx * 0.13
  glow(g, x, y, rx * 1.9, c[0] + c[1] + c[2] < 60 ? [40, 34, 60] : c, 0.34)
  oval(g, 'rgb(40 30 44 / 0.35)', x + rx * 0.03, y + wall * 1.1, rx * 1.03, ry * 1.06)
  oval(g, '#c9708f', x, y + wall * 0.7, rx, ry)
  oval(g, '#ffc4d6', x, y, rx, ry)
  oval(g, '#e78bab', x, y, rx * 0.9, ry * 0.9)
  oval(g, css(c), x, y + wall * 0.22, rx * 0.875, ry * 0.86)
  g.lineWidth = Math.max(1, rx * 0.008)
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.14 + i / 4) % 1
    g.strokeStyle = c[0] + c[1] + c[2] > 600 ? `rgb(120 172 200 / ${0.6 * Math.sin(k * Math.PI)})` : `rgb(255 255 255 / ${0.55 * Math.sin(k * Math.PI)})`
    g.beginPath()
    g.ellipse(x, y + wall * 0.22, Math.max(0, rx * 0.86 * k), Math.max(0, ry * 0.84 * k), 0, 0, 7)
    g.stroke()
  }
  g.strokeStyle = 'rgb(255 255 255 / 0.8)'
  g.lineCap = 'round'
  g.lineWidth = rx * 0.022
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx * 0.95), Math.max(0, ry * 0.95), 0, 3.5, 4.5)
  g.stroke()
}
/** Somebody in overalls with a beacon on the belt; `sink` takes them through the light. */
const person = (s: Shot, x: number, y: number, k: number, sink = 0, f = '#ee7a22') => {
  const { g } = s
  g.save()
  g.beginPath()
  g.rect(x - k * 60, y - k * 230, k * 120, k * 236)
  g.clip()
  g.translate(x, y + sink * k * 215)
  g.scale(k, k)
  g.lineCap = 'round'
  g.strokeStyle = f
  g.lineWidth = 19
  g.beginPath()
  g.moveTo(-9, -88)
  g.lineTo(-11, -10)
  g.moveTo(9, -88)
  g.lineTo(11, -10)
  g.stroke()
  g.lineWidth = 13
  g.beginPath()
  g.moveTo(-21, -136)
  g.lineTo(-31, -88)
  g.moveTo(21, -136)
  g.lineTo(31, -88)
  g.stroke()
  g.fillStyle = f
  g.beginPath()
  g.roundRect(-24, -148, 48, 70, 13)
  g.fill()
  oval(g, '#f6f3ec', -12, -5, 14, 6)
  oval(g, '#f6f3ec', 12, -5, 14, 6)
  oval(g, '#a86a48', 0, -170, 14, 17)
  oval(g, '#2b1c18', 0, -178, 15, 12)
  g.fillStyle = '#2b3438'
  g.fillRect(8, -92, 14, 11)
  g.restore()
}
/** The wall of the pool from very near. */
const wall = (s: Shot, y: number) => {
  const { g, w, h } = s
  const q = g.createLinearGradient(0, h * y, 0, h)
  q.addColorStop(0, '#e78bab')
  q.addColorStop(0.16, '#ffcfdd')
  q.addColorStop(0.5, '#fbb1c8')
  q.addColorStop(1, '#c9708f')
  g.fillStyle = q
  g.beginPath()
  g.moveTo(0, h * (y + 0.09))
  g.quadraticCurveTo(w / 2, h * (y - 0.05), w, h * (y + 0.09))
  g.lineTo(w, h)
  g.lineTo(0, h)
  g.fill()
  g.strokeStyle = 'rgb(255 255 255 / 0.75)'
  g.lineWidth = h * 0.02
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(w * 0.08, h * (y + 0.15))
  g.quadraticCurveTo(w * 0.32, h * (y + 0.075), w * 0.56, h * (y + 0.075))
  g.stroke()
}

export const tape: Reel = {
  id: '120',
  cls: 'Safe',
  route: '/scp/120',
  ink: '#ff8fb4',
  say: [
    [TX('One step over the edge.', 'Um passo por cima da borda.'), TX('He came out somewhere else.', 'Ele saiu em outro lugar.')],
    [TX('Eleven places, always in the same order.', 'Onze lugares, sempre na mesma ordem.'), TX('The colour tells you what comes next.', 'A cor avisa o que vem.')],
    [TX('Each of them carried a beacon.', 'Cada pessoa levou um sinalizador.'), TX('Five of the places are out in space.', 'Cinco dos lugares ficam no espaço.')],
    [TX('Saw, drill, laser.', 'Serra, broca, laser.'), TX('No mark on the plastic.', 'Nenhuma marca no plástico.')],
  ],
  ask: TX('Scratch it', 'Tente riscar'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const u = Math.min(w, h * 1.7)
    if (b === 0) {
      room(s)
      const c = k > 0.74 ? RING[1] : RING[0]
      pool(s, w * 0.5, h * 0.66, u * 0.3, c, t)
      const go = calm ? 1 : ease(k * 2.2)
      const sink = ease((k - 0.5) * 5)
      if (sink < 1) person(s, mix(w * 0.5 + u * 0.44, w * 0.5, go), h * mix(0.76, 0.68, go) - (calm ? 0 : Math.abs(Math.sin(k * 26)) * h * 0.008 * (go < 1 ? 1 : 0)), h * 0.0029, sink)
    } else if (b === 2) {
      // the same step eleven times; the marks on the wall are what the radio room heard
      room(s, 0.72)
      const n = Math.min(10, Math.floor(k * 11.6))
      const q = (k * 11.6) % 1
      pool(s, w * 0.5, h * 0.7, u * 0.28, RING[n], t)
      if (n < 10 && !calm) person(s, w * 0.5, h * 0.71, h * 0.0026, ease(q * 1.5))
      for (let i = 0; i <= n; i++) {
        const far = RING[i][0] < 20
        const x = w * 0.5 + (i - 5) * u * 0.072
        const y = h * (far ? 0.1 : 0.23)
        g.strokeStyle = 'rgb(44 38 48 / 0.5)'
        g.lineWidth = Math.max(1, h * 0.004)
        g.beginPath()
        g.moveTo(x, h * 0.3)
        g.lineTo(x, y)
        g.stroke()
        oval(g, '#2c2630', x, y, h * 0.026)
        oval(g, css(RING[i]), x, y, h * 0.02)
        if (i === n && !calm) (g.strokeStyle = `rgb(255 255 255 / ${1 - q})`), g.beginPath(), g.arc(x, y, h * (0.026 + q * 0.04), 0, 7), g.stroke()
      }
    } else if (b === 3) {
      fill(s, '#6d7470')
      glow(g, w / 2, h * 0.3, w * 0.6, [47, 143, 228], 0.6)
      wall(s, 0.42)
      const part = Math.min(2, Math.floor(k * 3))
      const q = k * 3 - part
      const wob = calm ? 0 : Math.sin(t * 17) * h * 0.01
      const y = h * 0.44
      if (part === 0) {
        const x = w * 0.5 + (calm ? 0 : Math.sin(t * 6) * w * 0.05)
        g.fillStyle = '#cfd6d8'
        g.beginPath()
        g.moveTo(x - w * 0.34, y - h * 0.13)
        g.lineTo(x + w * 0.2, y - h * 0.1)
        for (let i = 0; i < 28; i++) g.lineTo(x + w * (0.2 - i * 0.02), y + (i % 2 ? 0 : h * 0.018))
        g.fill()
        g.fillStyle = '#7a3a22'
        g.fillRect(x - w * 0.46, y - h * 0.17, w * 0.14, h * 0.17)
      } else if (part === 1) {
        const x = w * 0.5
        g.fillStyle = '#d6b23a'
        g.fillRect(x - w * 0.055, y - h * 0.42 + wob, w * 0.11, h * 0.22)
        g.fillStyle = '#3a4448'
        g.fillRect(x - w * 0.02, y - h * 0.2 + wob, w * 0.04, h * 0.07)
        g.fillStyle = '#cfd6d8'
        g.fillRect(x - w * 0.008, y - h * 0.13 + wob, w * 0.016, h * 0.145)
        g.strokeStyle = '#7b878b'
        g.lineWidth = h * 0.006
        g.beginPath()
        for (let i = 0; i < 4; i++) (g.moveTo(x - w * 0.008, y - h * (0.1 - i * 0.028) + wob), g.lineTo(x + w * 0.008, y - h * (0.115 - i * 0.028) + wob))
        g.stroke()
      } else {
        g.strokeStyle = 'rgb(255 86 70 / 0.35)'
        g.lineWidth = h * 0.03
        g.beginPath()
        g.moveTo(w * 0.5, 0)
        g.lineTo(w * 0.5, y + h * 0.02)
        g.stroke()
        g.strokeStyle = '#fff1ec'
        g.lineWidth = h * 0.008
        g.stroke()
        glow(g, w * 0.5, y + h * 0.02, h * 0.16, [255, 190, 150], 0.8)
      }
      if (q > 0.86) (g.fillStyle = `rgb(20 16 20 / ${(q - 0.86) * 6})`), g.fillRect(0, 0, w, h)
    } else {
      fill(s, '#8d938b')
      glow(g, w / 2, h * 0.1, w * 0.7, [47, 143, 228], 0.7)
      wall(s, 0.24)
      // what the nail opens is shut again before it gets to the other side
      const hx = w * s.hx
      const hy = Math.max(h * 0.36, h * s.hy)
      if (s.hold || p > 0) {
        const n = 26
        g.lineCap = 'round'
        for (let i = 0; i < n; i++) {
          const a = i / n
          const wx = (q: number) => hx - w * 0.22 * q
          g.strokeStyle = `rgb(150 44 84 / ${(1 - a) ** 2 * 0.7 * (1 - span(p, 0.8, 1))})`
          g.lineWidth = h * 0.012 * (1 - a) + 0.5
          g.beginPath()
          g.moveTo(wx(a), hy + Math.sin(a * 5 + t * 0) * h * 0.012)
          g.lineTo(wx(a + 1 / n), hy + Math.sin((a + 1 / n) * 5) * h * 0.012)
          g.stroke()
        }
      }
      g.save()
      g.translate(hx, hy)
      g.rotate(0.62)
      g.fillStyle = '#5b666a'
      g.fillRect(-h * 0.013, -h * 0.3, h * 0.026, h * 0.27)
      g.fillStyle = '#cfd6d8'
      g.fillRect(-h * 0.009, -h * 0.3, h * 0.009, h * 0.27)
      g.beginPath()
      g.moveTo(-h * 0.013, -h * 0.03)
      g.lineTo(h * 0.013, -h * 0.03)
      g.lineTo(0, 0)
      g.fill()
      g.fillStyle = '#5b666a'
      g.fillRect(-h * 0.036, -h * 0.322, h * 0.072, h * 0.026)
      g.restore()
    }
    dark(s, w * 0.5, h * 0.52, w * 0.95, 0.5)
  },
  hit: (b) => {
    if (b === 0) note({ f: 420, to: 70, type: 'sine', dur: 1.1, vol: 0.08, at: 2 + rnd(1) * 0.01, attack: 0.03 })
    if (b === 2) for (let i = 0; i < 11; i++) note({ f: RING[i][0] < 20 ? 520 : 940, type: 'sine', dur: 0.09, vol: RING[i][0] < 20 ? 0.014 : 0.03, at: 0.2 + i * 0.42 })
    if (b === 3) for (let i = 0; i < 9; i++) hush({ f: 2400 + (i % 2) * 700, q: 2.4, dur: 0.16, vol: 0.035, at: i * 0.19 })
    if (b === 4) note({ f: 87, type: 'sine', dur: 2.4, vol: 0.05, attack: 0.4 })
  },
  work: () => {
    if (Math.random() < 0.22) hush({ f: 1700 + Math.random() * 900, q: 3, dur: 0.07, vol: 0.024 })
  },
}
