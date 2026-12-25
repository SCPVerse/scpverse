// The tape of SCP-1342: the deck of the ship that picked it up, two days after it appeared. From the article: a burst
// of blue light 35,000 km up on 25 September 1982, the fall into the Pacific east of Baker Island, the recovery on the
// 27th, parts that were never able to work, and a gold record. The gesture: the sea dried on it; wipe the salt off.
import { hush, note } from '../../audio/sound'
import { glyph } from '../pages/scp1342-art'
import { ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D
const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
const grad = (g: G, y0: number, y1: number, ...c: string[]) => {
  const q = g.createLinearGradient(0, y0, 0, y1)
  c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v))
  return q
}
/** The dish and what is behind it. 0,0 is the middle of the dish, u its radius. */
const craft = (g: G, x: number, y: number, u: number, a: number, wet = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(u / 100, u / 100)
  g.lineCap = 'round'
  // booms, snapped
  line(g, '#9fb0b4', 4, [60, 60, 128, 92, 150, 84])
  line(g, '#9fb0b4', 4, [-58, 58, -120, 96])
  for (let i = 0; i < 5; i++) line(g, '#74878d', 2.4, [66 + i * 12, 58 + i * 6, 74 + i * 12, 72 + i * 5])
  poly(g, '#5f7177', [-52, 44, 52, 44, 44, 84, -44, 84])
  poly(g, '#8a9a9d', [-52, 44, 10, 44, 6, 84, -44, 84])
  oval(g, '#d9ac45', -16, 64, 14, 13)
  oval(g, '#7f8d90', 0, 7, 101, 66)
  oval(g, '#e6e9de', 0, 0, 100, 63)
  g.save()
  g.beginPath()
  g.ellipse(0, 0, 100, 63, 0, 0, 7)
  g.clip()
  oval(g, '#b3bfbd', -36, 34, 96, 44, 0.4)
  oval(g, '#e6e9de', 14, -6, 84, 50)
  // scorched on the way down
  oval(g, 'rgb(74 52 34 / 0.5)', -86, -8, 30, 44, 0.4)
  oval(g, 'rgb(74 52 34 / 0.36)', 78, 36, 34, 16, -0.6)
  for (let i = 0; i < 7 * wet; i++) line(g, 'rgb(255 255 255 / 0.75)', 2.6, [-60 + i * 21, 6 + (i % 3) * 9, -62 + i * 21, 26 + (i % 2) * 16])
  g.restore()
  line(g, '#5f7177', 3.4, [-64, -30, 0, -34, 66, -30])
  line(g, '#5f7177', 3.4, [0, 50, 0, -34])
  oval(g, '#9aa8a8', 0, -31, 20, 11)
  oval(g, '#dfe4da', 0, -35, 20, 11)
  g.restore()
}
const swell = (s: Shot, y: number, c: string, amp: number, k: number, sp: number) => {
  const { g, w, h, t } = s
  g.fillStyle = c
  g.beginPath()
  g.moveTo(0, h)
  for (let i = 0; i <= 24; i++) g.lineTo((w * i) / 24, y + Math.sin(i * k + (s.calm ? 0 : t * sp)) * amp + Math.sin(i * k * 2.3 + 1) * amp * 0.4)
  g.lineTo(w, h)
  g.fill()
}
/** Sailors in oilskins, from behind: no faces. */
const hand = (g: G, x: number, y: number, h: number, c: string, arm = 0) => {
  g.save()
  g.translate(x, y)
  g.scale(h / 100, h / 100)
  g.lineCap = 'round'
  line(g, '#1a2a33', 12, [-7, -38, -8, -3])
  line(g, '#1a2a33', 12, [7, -38, 8, -3])
  poly(g, c, [-17, -34, -14, -76, 14, -76, 17, -34])
  line(g, c, 10, [-13, -72, -21 - arm * 6, -52 - arm * 14])
  line(g, c, 10, [13, -72, 22 + arm * 8, -50 - arm * 34])
  oval(g, c, 0, -86, 11, 12)
  poly(g, c, [-17, -84, 17, -84, 12, -92, -12, -92])
  g.restore()
}
const deck = (s: Shot) => {
  const { g, w, h } = s
  g.fillStyle = grad(g, 0, h, '#0d2637', '#1d475a')
  g.fillRect(0, 0, w, h)
  swell(s, h * 0.4, '#0f3142', h * 0.012, 0.9, 0.8)
  // the rail, then the planks, wet under the lamp
  for (const y of [0.43, 0.5]) line(g, '#c8d2cc', h * 0.012, [0, h * y, w, h * y])
  for (let i = 0; i < 9; i++) line(g, '#c8d2cc', h * 0.012, [w * (0.04 + i * 0.12), h * 0.42, w * (0.04 + i * 0.12), h * 0.6])
  g.fillStyle = grad(g, h * 0.56, h, '#6d5a41', '#a58a5c')
  g.fillRect(0, h * 0.56, w, h)
  for (let i = -4; i < 14; i++) line(g, 'rgb(40 28 16 / 0.6)', 3, [w * (0.3 + i * 0.045), h * 0.56, w * (-0.25 + i * 0.17), h])
}
/** The record, face up. p: how much of the salt is gone. */
const disc = (g: G, x: number, y: number, r: number, p: number, turn: number) => {
  const q = g.createConicGradient(-0.6, x, y)
  ;['#fff2c2', '#dca63a', '#96600f', '#d9a138', '#fff0ba', '#b9791b', '#8b560f', '#e4b249', '#fff2c2'].forEach((c, i, a) => q.addColorStop(i / (a.length - 1), c))
  g.fillStyle = '#0a1c27'
  g.beginPath()
  g.arc(x + r * 0.03, y + r * 0.05, r * 1.02, 0, 7)
  g.fill()
  g.fillStyle = q
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
  for (let i = 0; i < 34; i++) {
    g.strokeStyle = `rgb(${i % 2 ? '96 58 8' : '255 246 206'} / 0.3)`
    g.lineWidth = r * 0.006
    g.beginPath()
    g.arc(x, y, r * (0.36 + i * 0.0185), 0, 7)
    g.stroke()
  }
  g.fillStyle = '#eec867'
  g.beginPath()
  g.arc(x, y, r * 0.31, 0, 7)
  g.fill()
  g.strokeStyle = '#6b4208'
  g.lineCap = g.lineJoin = 'round'
  for (let i = 0; i < 11; i++) {
    g.save()
    g.translate(x, y)
    g.rotate(turn + (i / 11) * Math.PI * 2)
    g.translate(0, -r * 0.215)
    g.scale(r / 270, r / 270)
    g.lineWidth = 2.4
    g.stroke(new Path2D(glyph(400 + i)))
    g.restore()
  }
  oval(g, '#0a1c27', x, y, r * 0.03)
  // the sea, dried on it
  g.save()
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.clip()
  for (let i = 0; i < 150; i++) {
    const gone = span(p, rnd(i + 300) * 0.8, rnd(i + 300) * 0.8 + 0.2)
    if (gone >= 1) continue
    const a = rnd(i) * 7
    const d = Math.sqrt(rnd(i + 200)) * r
    g.globalAlpha = 1 - gone
    oval(g, i % 4 ? '#eef3ec' : '#cfdcd6', x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.05 + rnd(i + 90) * 0.11), r * (0.04 + rnd(i + 91) * 0.07), a)
  }
  g.restore()
  g.globalAlpha = 1
}
export const reel1342: Reel = {
  id: '1342',
  cls: 'Euclid',
  route: '#/scp/1342',
  ink: '#f3dc7a',
  say: [
    [TX('25 September 1982. A blue light, high over the Pacific.', '25 de setembro de 1982. Uma luz azul, bem alto, sobre o Pacífico.'), TX('Where it shone there is now a probe. It is falling.', 'Onde ela brilhou, agora há uma sonda. Ela está caindo.')],
    [TX('Everybody on board knows it from the newspapers. It is Voyager 1.', 'Todos a bordo a conhecem dos jornais. É a Voyager 1.'), TX('Voyager 1 is past Saturn. It has not come back.', 'A Voyager 1 já passou de Saturno. Ela não voltou.')],
    [TX('Two days later they lift it out of the water, in one piece.', 'Dois dias depois, tiram a sonda da água, inteira.'), TX('It should have burned.', 'Era para ter queimado.')],
    [TX('Somebody opens the camera. It is a box with nothing inside.', 'Alguém abre a câmera. É uma caixa sem nada dentro.'), TX('Whoever made this was copying from half a plan.', 'Quem fez isto copiou de um plano pela metade.')],
  ],
  ask: TX('Wipe the salt off the record', 'Limpe o sal do disco'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k } = s
    const t = s.calm ? 0 : s.t
    g.lineCap = g.lineJoin = 'round'
    if (b === 0) {
      g.fillStyle = grad(g, 0, h, '#0a2030', '#1c4a5e', '#2b6478')
      g.fillRect(0, 0, w, h)
      const on = span(k, 0.06, 0.3) * (1 - span(k, 0.42, 0.7) * 0.8)
      glow(g, w * 0.62, h * 0.24, h * (0.2 + on * 0.5), [130, 214, 255], on)
      glow(g, w * 0.62, h * 0.24, h * 0.16, [235, 250, 255], on)
      const f = span(k, 0.5, 1)
      if (k > 0.36) {
        const [x, y] = [w * mix(0.62, 0.36, f), h * mix(0.24, 0.62, f * f)]
        for (let i = 9; i > 0; i--) oval(g, `rgb(255 ${220 - i * 14} ${170 - i * 16} / ${0.09 * f})`, x + i * w * 0.013, y - i * h * 0.03, h * 0.02 + i * 1.5)
        craft(g, x, y, h * mix(0.018, 0.075, f), 0.5 + t * 0.25)
      }
      swell(s, h * 0.82, '#123c4e', h * 0.016, 0.8, 0.9)
      swell(s, h * 0.9, '#0c2c3b', h * 0.02, 0.6, 1.2)
    } else if (b === 2) {
      g.fillStyle = grad(g, 0, h, '#0b2231', '#1f5064')
      g.fillRect(0, 0, w, h)
      // the lamp on the ship, and the crane
      const up = span(k, 0.1, 0.62)
      const [x, y] = [w * 0.52 + Math.sin(t * 0.9) * w * 0.012, h * mix(0.86, 0.46, up)]
      g.fillStyle = 'rgb(255 240 190 / 0.17)'
      g.beginPath()
      g.moveTo(w * 1.02, h * 0.02)
      g.lineTo(w * 0.24, h * 0.62)
      g.lineTo(w * 0.62, h * 0.98)
      g.fill()
      swell(s, h * 0.7, '#175063', h * 0.018, 0.8, 0.8)
      line(g, '#d9b04e', h * 0.03, [w * 1.02, h * 0.1, w * 0.52, h * 0.04])
      line(g, '#d9b04e', h * 0.012, [w * 1.02, h * 0.2, w * 0.7, h * 0.06])
      line(g, '#e8ecdf', h * 0.006, [w * 0.52, h * 0.05, x, y - h * 0.3])
      for (const d of [-1, 1]) line(g, '#e8ecdf', h * 0.005, [x, y - h * 0.3, x + d * h * 0.2, y - h * 0.03])
      craft(g, x, y, h * 0.25, -0.12 + Math.sin(t * 0.9) * 0.04, 1)
      for (let i = 0; i < 26 * up; i++) {
        const q = (rnd(i) + t * (0.5 + rnd(i + 4) * 0.4)) % 1
        line(g, 'rgb(220 244 246 / 0.8)', h * 0.005, [x + (rnd(i + 9) - 0.5) * h * 0.44, mix(y + h * 0.1, h * 0.82, q), x + (rnd(i + 9) - 0.5) * h * 0.44, mix(y + h * 0.1, h * 0.82, q) + h * 0.025])
      }
      swell(s, h * 0.82, '#0f3a4a', h * 0.024, 0.6, 1.1)
      swell(s, h * 0.92, '#0a2835', h * 0.02, 0.5, 1.4)
    } else if (b === 3) {
      deck(s)
      glow(g, w * 0.5, h * 0.66, h * 0.7, [255, 238, 188], 0.36)
      // half under a tarpaulin
      craft(g, w * 0.36, h * 0.56, h * 0.26, -0.08)
      poly(g, '#3d6b5c', [w * 0.04, h * 0.92, w * 0.1, h * 0.56, w * 0.24, h * 0.42, w * 0.33, h * 0.5, w * 0.36, h * 0.72, w * 0.44, h * 0.93])
      for (let i = 0; i < 4; i++) line(g, '#2b4f43', h * 0.009, [w * (0.14 + i * 0.05), h * (0.55 - i * 0.02), w * (0.1 + i * 0.09), h * 0.92])
      hand(g, w * 0.94, h * 1.02, h * 0.62, '#d79a2b', 0.3)
      // the camera, on a crate, and its lid
      const open = span(k, 0.2, 0.44)
      const [x, y, u] = [w * 0.67, h * 0.62, h * 0.0034]
      poly(g, '#8a6335', [x - 74 * u, y + 40 * u, x + 80 * u, y + 40 * u, x + 80 * u, h * 0.97, x - 74 * u, h * 0.97])
      line(g, '#5f421f', h * 0.01, [x - 70 * u, y + 66 * u, x + 76 * u, y + 66 * u])
      poly(g, '#c9d2ce', [x - 56 * u, y - 34 * u, x + 44 * u, y - 34 * u, x + 44 * u, y + 40 * u, x - 56 * u, y + 40 * u])
      oval(g, '#6d7d83', x + 48 * u, y + 2 * u, 15 * u, 27 * u)
      oval(g, '#0a1a24', x + 52 * u, y + 2 * u, 10 * u, 20 * u)
      poly(g, '#0c1f2a', [x - 47 * u, y - 25 * u, x + 32 * u, y - 25 * u, x + 32 * u, y + 31 * u, x - 47 * u, y + 31 * u])
      // four holes for screws that hold nothing
      for (const [a, c] of [[-40, -18], [25, -18], [-40, 24], [25, 24]]) oval(g, '#c9d2ce', x + a * u, y + c * u, 2.6 * u)
      glow(g, x - 8 * u, y + 4 * u, 34 * u, [255, 238, 188], 0.24 * open)
      g.save()
      g.translate(x - 56 * u, y - 34 * u)
      g.rotate(-open * 1.9)
      poly(g, '#e3e8df', [0, 0, 100 * u, 0, 100 * u, 74 * u * (1 - open * 0.86), 0, 74 * u * (1 - open * 0.86)])
      g.restore()
    } else {
      // on the tarpaulin, under the lamp
      fill(s, '#2f5a4d')
      for (let i = 0; i < 7; i++) line(g, 'rgb(20 48 40 / 0.5)', h * 0.02, [w * (i * 0.17 - 0.08), 0, w * (i * 0.17 + 0.03), h * 0.5, w * (i * 0.17 - 0.03), h])
      glow(g, w * 0.5, h * 0.46, h * 0.8, [255, 240, 196], 0.45)
      disc(g, w * 0.5, h * 0.5, h * 0.42, s.p, 0.2)
      if (s.p > 0.9) glow(g, w * 0.5, h * 0.5, h * 0.62, [255, 236, 170], 0.5 * ease((s.p - 0.9) * 10))
      // the cloth goes where the hand goes
      if (s.hold) {
        g.save()
        g.translate(w * s.hx, h * s.hy)
        g.rotate(0.3)
        g.scale(1.3, 1.3)
        poly(g, '#a8452c', [-h * 0.09, -h * 0.05, h * 0.02, -h * 0.075, h * 0.1, -h * 0.03, h * 0.08, h * 0.06, -h * 0.03, h * 0.075, -h * 0.1, h * 0.03])
        poly(g, '#c4583a', [-h * 0.09, -h * 0.05, h * 0.02, -h * 0.075, h * 0.1, -h * 0.03, h * 0.02, h * 0.01])
        line(g, '#7d2f1c', h * 0.006, [-h * 0.05, -h * 0.02, h * 0.03, h * 0.02])
        g.restore()
      }
    }
  },
  hit: (b) => {
    if (b === 0) note({ f: 74, dur: 2.6, vol: 0.1, attack: 0.8, at: 0.4 }), hush({ f: 1800, to: 200, q: 0.6, dur: 2.4, vol: 0.05, at: 2.6, attack: 0.6 })
    if (b === 2) hush({ f: 500, to: 900, q: 0.5, dur: 2.8, vol: 0.09, attack: 0.7 }), note({ f: 62, to: 88, type: 'sawtooth', dur: 2.6, vol: 0.02, at: 0.5, attack: 0.4 })
    if (b === 3) note({ f: 620, to: 540, type: 'triangle', dur: 0.4, vol: 0.05, at: 1.3 }), hush({ f: 1400, q: 2, dur: 0.2, vol: 0.06, at: 1.2 })
  },
  work: () => hush({ f: 2100, q: 0.5, dur: 0.1, vol: 0.03 }),
}
