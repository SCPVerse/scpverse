// SCP-173: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, cell, rgb, oval, mix, dark, fill, poly, ease } from '../../views/tapes/kit'
import { BODY, HEAD } from './statue'
import { note, hush } from '../../audio/sound'

const statue = () => {
  let body: Path2D, head: Path2D
  return (g: CanvasRenderingContext2D, x: number, y: number, u: number, m = 1) => {
    body ??= new Path2D(BODY)
    head ??= new Path2D(HEAD)
    g.save()
    g.translate(x, y)
    const k = u / 680
    g.scale(k, k)
    g.fillStyle = rgb([176, 164, 142], m)
    g.fill(body)
    g.fillStyle = rgb([200, 187, 160], m)
    g.fill(head)
    g.fillStyle = rgb([70, 60, 50], m, 0.5)
    g.fillRect(14, -470, 92, 470)
    g.fillRect(8, -650, 50, 140)
    for (const [a, b, r] of [[-27, -602, 17], [27, -600, 18]]) {
      oval(g, rgb([112, 34, 24], m), a, b, r * 1.5, r * 1.9)
      oval(g, '#0a0807', a, b, r, r * 1.3)
    }
    g.fillStyle = '#0f0b09'
    g.fillRect(-24, -556, 50, 15)
    g.restore()
  }
}
const st = statue()
const boom = () => note({ f: 62, to: 34, dur: 1.4, vol: 0.2, attack: 0.02 })
export const tape: Reel = {
  id: '173',
  cls: 'Euclid',
  route: '/scp/173',
  ink: '#c4391f',
  say: [
    [TX('Three people go in.', 'Três pessoas entram.'), TX('They warn each other before they blink.', 'Uma avisa a outra antes de piscar.')],
    [TX('It is concrete and rebar. It is alive.', 'É concreto e vergalhão. Está vivo.'), TX('It cannot move while someone is looking.', 'Não se mexe enquanto alguém olha.')],
    [TX('Look. It does not move.', 'Olhe. Ele não se mexe.'), TX('Now blink.', 'Agora pisque.')],
    [TX('One lamp fails. For one second.', 'Uma lâmpada falha. Por um segundo.'), TX('Count them again.', 'Conte de novo.')],
  ],
  ask: TX('Hold to keep your eyes open', 'Segure para manter os olhos abertos'),
  way: 'hold',
  draw(s) {
    const { g, w, h, t, b, k } = s
    const wall = [150, 138, 112]
    if (b === 0) {
      cell(s, wall, 0.7, k * 0.3)
      st(g, w * 0.5, h * mix(1.5, 1.72, k), h * mix(1.7, 2.1, k), 0.75)
      return dark(s, w * 0.5, h * 0.3, w * mix(0.42, 0.55, k))
    }
    if (b === 2) {
      const n = k < 0.52 ? 0 : k < 0.72 ? 1 : k < 0.88 ? 2 : 3
      cell(s, wall)
      oval(g, 'rgb(40 26 14 / 0.6)', w * 0.52, h * 0.82, w * 0.2, h * 0.04)
      const [x, y, u] = [[0.62, 0.7, 0.36], [0.46, 0.76, 0.5], [0.57, 0.92, 0.78], [0.5, 1.5, 1.7]][n]
      st(g, w * x, h * y, h * u)
      dark(s, w * 0.5, h * 0.5, w * 0.72, 0.9)
      if ([0.52, 0.72, 0.88].some((c) => Math.abs(k - c) < 0.02)) fill(s, '#000')
      return
    }
    // incident and the visitor's turn: the lids are the shutter
    cell(s, wall, 0.9)
    const lost = b === 3 ? (k > 0.55 && k < 0.66 ? 1 : 0) : 0
    const gone = b === 3 && k >= 0.66
    if (b === 3) {
      for (const [i, x] of [[0, 0.3], [1, 0.52], [2, 0.72]]) {
        if (gone && i === 1) continue
        oval(g, '#171310', w * x, h * 0.52, h * 0.05, h * 0.06)
        poly(g, '#171310', [w * x - h * 0.1, h * 0.62, w * x + h * 0.1, h * 0.62, w * x + h * 0.12, h * 1.02, w * x - h * 0.12, h * 1.02])
      }
      if (gone) st(g, w * 0.53, h * 0.98, h * 0.62)
      else st(g, w * 0.56, h * 0.7, h * 0.34)
    } else st(g, w * 0.5, h * mix(0.72, 1.7, ease(s.p < 0.999 ? Math.min(1, s.s * 0.05 * (s.hold ? 0 : 1)) : 0)), h * mix(0.42, 1.95, ease(Math.min(1, s.s * 0.05 * (s.hold ? 0 : 1)))))
    dark(s, w * 0.52, h * 0.5, w * 0.7, 0.92)
    if (lost) fill(s, '#000')
    if (b === 4) {
      const shut = s.hold ? 0.06 : Math.min(0.42, 0.12 + s.s * 0.03 + Math.sin(t) * 0.01)
      for (const d of [0, 1]) {
        g.fillStyle = '#0a0503'
        g.beginPath()
        g.moveTo(0, d ? h : 0)
        g.lineTo(w, d ? h : 0)
        const y = d ? h * (1 - shut * 0.8) : h * shut
        g.lineTo(w, d ? h * 0.9 : h * 0.1)
        g.quadraticCurveTo(w / 2, d ? y * 2 - h * 0.9 : y * 2 - h * 0.1, 0, d ? h * 0.9 : h * 0.1)
        g.fill()
      }
    }
  },
  hit: (b) => {
    boom()
    if (b === 3) hush({ f: 500, to: 180, dur: 0.5, vol: 0.3, at: 4.9 })
  },
}
