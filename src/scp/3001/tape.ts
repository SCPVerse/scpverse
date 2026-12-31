// The tape of SCP-3001: nothing in any direction, and one little red light that is still recording.
import { hush, note } from '../../audio/sound'
import { ease, fill, glow, mix, oval, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const RED = [255, 48, 34]
/** The light on the panel, and as much of the panel as it can show. */
const lamp = (s: Shot, x: number, y: number, r: number, a: number, panel = 0) => {
  const { g } = s
  if (panel) {
    g.save()
    g.globalAlpha = panel
    const q = g.createRadialGradient(x, y, 0, x, y, r * 21)
    q.addColorStop(0, '#5a1712')
    q.addColorStop(0.5, '#23090a')
    q.addColorStop(1, 'rgb(5 3 5 / 0)')
    g.fillStyle = q
    g.beginPath()
    g.arc(x, y, r * 21, 0, 7)
    g.fill()
    g.strokeStyle = 'rgb(255 92 70 / 0.24)'
    g.lineWidth = r * 0.24
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 7; i++) {
        if (rnd(i + j * 9) > 0.84) continue
        g.beginPath()
        g.roundRect(x - r * 14 + i * r * 4.1, y + r * (4 + j * 4.4), r * 3, r * 3, r * 0.4)
        g.stroke()
      }
    g.restore()
  }
  const p = s.calm ? 1 : 0.82 + 0.18 * Math.sin(s.t * 2.2)
  glow(g, x, y, r * 11, RED, 0.5 * a * p)
  glow(g, x, y, r * 3.6, RED, 0.9 * a * p)
  oval(g, `rgb(255 116 92 / ${a})`, x, y, r)
}
/** A man from behind, sitting on nothing, in the red of the light. `a`: how much of him there still is. */
const robert = (g: G, x: number, y: number, u: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  // what is left of him is drawn in grains
  const n = 3600
  for (let i = 0; i < n; i++) {
    if (rnd(i + 900) > a) continue
    const t = rnd(i)
    const v = rnd(i + 3000) * 2 - 1
    let px: number
    let py: number
    if (t < 0.18) {
      const q = Math.sqrt(rnd(i + 6000))
      px = Math.cos(v * Math.PI) * 0.13 * q
      py = -0.84 + Math.sin(v * Math.PI) * 0.16 * q
    } else if (t < 0.74) {
      py = -0.66 + ((t - 0.18) / 0.56) * 0.6
      px = v * mix(0.24, 0.29, Math.sin((py + 0.66) * 4)) * Math.min(1, 0.45 + (py + 0.66) * 6)
    } else {
      const q = (t - 0.74) / 0.26
      px = (v < 0 ? -1 : 1) * mix(0.1, 0.44, q) + (rnd(i + 8000) - 0.5) * 0.1
      py = -0.04 - Math.sin(q * Math.PI) * 0.14 + (rnd(i + 9000) - 0.5) * 0.1
    }
    const lit = 0.25 + 0.75 * Math.max(0, 1 - Math.abs(px) * 1.8)
    g.fillStyle = `rgb(${120 + 110 * lit} ${26 + 30 * lit} ${22 + 24 * lit} / 0.75)`
    g.fillRect(px, py, 0.012, 0.012)
  }
  g.restore()
}
/** The photograph: a woman, from the shoulders up. It goes pale until there is only paper, and then not even that. */
const photo = (s: Shot, x: number, y: number, u: number, k: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(-0.07)
  g.scale(u, u)
  g.globalAlpha = 1 - span(k, 0.7, 1) * 0.86
  g.fillStyle = '#a5534a'
  g.fillRect(-0.42, -0.52, 0.84, 1.04)
  g.fillStyle = '#3c1414'
  g.globalAlpha *= 1 - k * 0.7
  g.fillRect(-0.36, -0.46, 0.72, 0.78)
  g.globalAlpha *= 1 - span(k, 0.1, 0.8)
  g.fillStyle = '#7e2e28'
  g.beginPath()
  g.moveTo(-0.3, 0.32)
  g.bezierCurveTo(-0.28, 0.1, -0.1, 0.1, 0, 0.1)
  g.bezierCurveTo(0.1, 0.1, 0.28, 0.1, 0.3, 0.32)
  g.fill()
  g.fillStyle = '#1d0808'
  g.beginPath()
  g.ellipse(0, -0.12, 0.2, 0.25, 0, 0, 7)
  g.fill()
  oval(g, '#d98a7c', 0, -0.1, 0.13, 0.17)
  g.fillStyle = '#1d0808'
  g.beginPath()
  g.ellipse(-0.03, -0.25, 0.16, 0.08, -0.25, 0, 7)
  g.fill()
  for (const d of [-1, 1]) oval(g, '#2c0d0c', d * 0.05, -0.1, 0.016, 0.012)
  g.strokeStyle = '#5b1c18'
  g.lineWidth = 0.013
  g.beginPath()
  g.arc(0, -0.05, 0.055, 0.35, Math.PI - 0.35)
  g.stroke()
  g.restore()
}
/** Far from where the hand starts, and far enough from the sides for a phone. */
const SPOT: [number, number] = [0.36, 0.62]

export const tape: Reel = {
  id: '3001',
  cls: 'Euclid',
  route: '/scp/3001',
  ink: '#2c3566',
  say: [
    [TX('There is only one light in this place.', 'Neste lugar só existe uma luz.'), TX('It is on because somebody is talking.', 'Ela está acesa porque alguém está falando.')],
    [TX('Robert Scranton fell through a hole in reality.', 'Robert Scranton caiu por um buraco na realidade.'), TX('On the other side there was nothing.', 'Do outro lado não havia nada.')],
    [TX('He told the little red light everything.', 'Ele contou tudo para a luzinha vermelha.'), TX('He had a photo of Anna. It faded.', 'Tinha uma foto da Anna. Ela se apagou.')],
    [TX('Five years, eleven months, twenty-one days.', 'Cinco anos, onze meses, vinte e um dias.'), TX('He was fading too, and he kept talking.', 'Ele também se apagava, e continuava falando.')],
  ],
  ask: TX('Find the little red light in the dark', 'Ache a luzinha vermelha no escuro'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k } = s
    fill(s, '#030205')
    if (b === 0) return lamp(s, w * 0.5, h * 0.42, h * mix(0.004, 0.02, ease(k)), 1, span(k, 0.5, 1))
    if (b === 2) {
      if (k < 0.5) {
        lamp(s, w * 0.5, h * 0.27, h * 0.012, 1, 0.9)
        return robert(g, w * 0.5, h * 0.72, h * 0.42, 1)
      }
      glow(g, w * 0.5, h * 0.42, h * 0.62, RED, 0.2)
      return photo(s, w * 0.5, h * 0.42, h * 0.6, span(k, 0.6, 0.98))
    }
    if (b === 3) {
      // he moves away from the light, or there is less of him near it
      lamp(s, w * 0.5, h * 0.27, h * 0.012, 1, 0.9 - k * 0.4)
      return robert(g, w * 0.5, h * 0.72, h * 0.42, mix(1, 0.07, ease(k)))
    }
    const [x, y] = [w * SPOT[0], h * SPOT[1]]
    const near = Math.max(0, 1 - Math.hypot((s.hx - SPOT[0]) * 1.33, s.hy - SPOT[1]) / 0.6)
    // the dark is not empty of hints: it is a little redder on the side of the light
    glow(g, x, y, h * mix(0.3, 0.75, near), RED, 0.05 + near * 0.12)
    const tick = s.calm ? 0.5 : Math.max(0, Math.sin(s.s * 1.7)) ** 6
    lamp(s, x, y, h * mix(0.004, 0.02, s.p), Math.min(1, 0.12 + tick * 0.35 + near * near * 0.6 + s.p), ease(s.p))
    // the hand, feeling its way
    const [hx, hy] = [s.hx * w, s.hy * h]
    glow(g, hx, hy, h * 0.12, [150, 130, 150], 0.1)
    if (s.p > 0.5) {
      const bars = 22
      g.fillStyle = `rgb(255 92 70 / ${span(s.p, 0.5, 0.8)})`
      for (let i = 0; i < bars; i++) {
        const v = h * 0.004 + h * 0.05 * rnd(i + (s.calm ? 0 : Math.floor(s.s * 8))) * Math.sin(((i + 0.5) / bars) * Math.PI)
        g.fillRect(x + (i - bars / 2) * h * 0.014, y - h * 0.16 - v, h * 0.007, v * 2)
      }
    }
  },
  hit: (b) => {
    if (b === 1) return
    note({ f: 58, dur: 4, vol: 0.08, attack: 1.2 })
    note({ f: 1240, dur: 0.12, vol: 0.03, at: 0.2 })
    if (b === 2) hush({ f: 5200, to: 1800, q: 0.7, dur: 2.4, vol: 0.05, attack: 0.9, at: 3.8 })
  },
  work: (p) => note({ f: 1240, dur: 0.06, vol: 0.02 + p * 0.03 }),
}
