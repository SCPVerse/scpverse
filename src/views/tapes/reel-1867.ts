// The tape of SCP-1867. The camera of the aquarium has a slug that hardly moves; the words are of a duel. At the end there
// is a gentleman's study in the dark, an armchair, a hat, a cane, and whoever is watching looks for the one who is speaking.
import { hush, note } from '../../audio/sound'
import { paintSlug, paintWater, type Pt } from '../pages/scp1867-slug'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

/** A slug `L` long with its nose at x, y, heading `a`, a little bent. */
const slug = (g: G, x: number, y: number, L: number, a: number, t: number, o: { gill?: number; lift?: number; go?: number; calm?: boolean; bend?: number } = {}) => {
  const p: Pt[] = []
  let h = a + Math.PI
  for (let i = 0; i < 36; i++) {
    p.push([x, y])
    x += (Math.cos(h) * L) / 35
    y += (Math.sin(h) * L) / 35
    h += ((o.bend ?? 1) * Math.sin(i / 7)) / 26
  }
  paintSlug(g, p, { t, gill: o.gill ?? 1, lift: o.lift ?? 0, go: o.go ?? 0, look: [0, 0], still: o.calm })
}
/** The aquarium with everything in it, in a box. */
const tank = (s: Shot, x: number, y: number, w: number, h: number, draw: () => void) => {
  const { g } = s
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  g.translate(x, y)
  paintWater(g, w, h)
  draw()
  g.fillStyle = 'rgb(246 236 210 / 0.8)'
  g.fillRect(0, 0, w, h * 0.07)
  g.fillStyle = 'rgb(255 255 255 / 0.9)'
  g.fillRect(0, h * 0.066, w, Math.max(1.5, h * 0.008))
  for (let i = 0; i < 6; i++) {
    const k = (rnd(i + 7) + (s.calm ? 0 : s.t * 0.14)) % 1
    oval(g, 'rgb(255 255 255 / 0.7)', w * (0.92 + Math.sin(k * 12 + i) * 0.006), h * mix(0.9, 0.1, k), h * (0.006 + rnd(i) * 0.008))
  }
  g.restore()
}
const books = (g: G, x: number, y: number, w: number, h: number, seed: number, m: number) => {
  let p = x
  for (let i = 0; p < x + w - 8; i++) {
    const bw = 9 + ((i * 5 + seed) % 7)
    const bh = h * (0.7 + rnd(i + seed) * 0.3)
    g.fillStyle = rgb([[138, 58, 38], [31, 97, 82], [45, 90, 120], [201, 138, 58], [228, 203, 152]][(i * i + seed) % 5], m)
    g.fillRect(p, y - bh, bw, bh)
    p += bw + 1.5
  }
}
export const reel1867: Reel = {
  id: '1867',
  cls: 'Anomalous Organism',
  route: '#/scp/1867',
  ink: '#1f7f86',
  say: [
    [TX('“It was dawn, it was raining, and I drew my sword.”', '“Amanhecia, chovia, e eu saquei a espada.”'), TX('“I advanced. He fell back. I advanced again.”', '“Avancei. Ele recuou. Avancei de novo.”')],
    [TX('11.7 centimetres. It speaks by thought, as far as a voice would carry.', '11,7 centímetros. Fala por pensamento, até onde uma voz chegaria.'), TX('It says it is Lord Blackwood. It says so very well.', 'Diz que é lorde Blackwood. E diz muito bem.')],
    [TX('It gave an address in England. The house was there.', 'Deu um endereço na Inglaterra. A casa estava lá.'), TX('Under the house, three thousand pieces and thirty-five journals.', 'Embaixo da casa, três mil peças e trinta e cinco diários.')],
    [TX('The journals match its stories. In conversation, everything gets larger.', 'Os diários batem com as histórias. Na conversa, tudo cresce.'), TX('Nothing it says counts without two other sources.', 'Nada do que diz vale sem duas outras fontes.')],
  ],
  ask: TX('Find out who is speaking', 'Ache quem está falando'),
  way: 'find',
  spot: [0.785, 0.555],
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      // ten seconds of the camera. It goes forward by about the width of a finger
      tank(s, 0, 0, w, h, () => slug(g, w * (0.68 + 0.03 * ease(k)), h * 0.47, w * 0.52, 0.12, t, { go: 0.5, calm: s.calm, lift: 0.7 * span(k, 0.55, 0.75) * (1 - span(k, 0.85, 1)) }))
    } else if (b === 2) {
      // down from the house to what is under it
      const y0 = -h * 1.12 * ease(span(k, 0.24, 0.72))
      fill(s, '#3a4c66')
      const sky = g.createLinearGradient(0, y0, 0, y0 + h * 0.9)
      sky.addColorStop(0, '#34486a')
      sky.addColorStop(1, '#d99a7a')
      g.fillStyle = sky
      g.fillRect(0, y0, w, h * 0.9)
      poly(g, '#4c6b54', [0, y0 + h * 0.66, w * 0.3, y0 + h * 0.58, w * 0.7, y0 + h * 0.64, w, y0 + h * 0.56, w, y0 + h * 0.8, 0, y0 + h * 0.8])
      // the cottage
      poly(g, '#e9d8b8', [w * 0.33, y0 + h * 0.46, w * 0.67, y0 + h * 0.46, w * 0.67, y0 + h * 0.75, w * 0.33, y0 + h * 0.75])
      poly(g, '#7a4a3a', [w * 0.29, y0 + h * 0.47, w * 0.39, y0 + h * 0.28, w * 0.61, y0 + h * 0.28, w * 0.71, y0 + h * 0.47])
      poly(g, '#8c5a48', [w * 0.56, y0 + h * 0.3, w * 0.56, y0 + h * 0.2, w * 0.61, y0 + h * 0.2, w * 0.61, y0 + h * 0.3])
      poly(g, '#5c2f22', [w * 0.47, y0 + h * 0.75, w * 0.47, y0 + h * 0.58, w * 0.53, y0 + h * 0.58, w * 0.53, y0 + h * 0.75])
      for (const X of [0.37, 0.57]) poly(g, '#ffd98a', [w * X, y0 + h * 0.54, w * (X + 0.06), y0 + h * 0.54, w * (X + 0.06), y0 + h * 0.65, w * X, y0 + h * 0.65])
      glow(g, w * 0.4, y0 + h * 0.6, w * 0.1, [255, 217, 138], 0.4)
      poly(g, '#3f5a3e', [0, y0 + h * 0.75, w, y0 + h * 0.75, w, y0 + h * 0.8, 0, y0 + h * 0.8])
      // earth, and a room in it
      poly(g, '#4a3226', [0, y0 + h * 0.8, w, y0 + h * 0.8, w, y0 + h * 2.2, 0, y0 + h * 2.2])
      for (let i = 0; i < 40; i++) oval(g, i % 2 ? '#5b3f30' : '#3b271e', w * rnd(i), y0 + h * (0.82 + rnd(i + 50) * 0.2), 5 + rnd(i + 9) * 13, 4 + rnd(i + 4) * 6)
      const v = y0 + h * 1.16
      poly(g, '#7f3020', [w * 0.06, v, w * 0.94, v, w * 0.94, v + h * 0.9, w * 0.06, v + h * 0.9])
      for (let r = 0; r < 4; r++) {
        const Y = v + h * (0.2 + r * 0.19)
        g.fillStyle = '#451509'
        g.fillRect(w * 0.09, Y - h * 0.15, w * 0.82, h * 0.15)
        g.fillStyle = '#a34a33'
        g.fillRect(w * 0.08, Y, w * 0.84, h * 0.022)
        if (r === 0) books(g, w * 0.1, Y, w * 0.78, h * 0.13, 3, 1)
        if (r === 2) books(g, w * 0.44, Y, w * 0.45, h * 0.125, 8, 1)
        if (r === 3) for (let i = 0; i < 6; i++) poly(g, i % 2 ? '#a9713c' : '#8f5a30', [w * (0.11 + i * 0.133), Y - h * (0.09 + rnd(i) * 0.04), w * (0.23 + i * 0.133), Y - h * (0.09 + rnd(i) * 0.04), w * (0.23 + i * 0.133), Y, w * (0.11 + i * 0.133), Y])
      }
      // globes that are not of the Earth, jars, and one row of journals
      for (const [i, c] of ['#b9a58a', '#e2b26a', '#c4553a', '#d8c09a'].entries()) {
        const X = w * (0.16 + i * 0.12)
        const Y = v + h * 0.31
        oval(g, c, X, Y, h * 0.055)
        g.strokeStyle = 'rgb(60 20 8 / 0.4)'
        g.lineWidth = 2
        for (const q of [0.4, 0.8]) g.beginPath(), g.ellipse(X, Y, h * 0.055 * q, h * 0.055, 0.35, 0, 7), g.stroke()
        poly(g, '#d8a648', [X - 5, Y + h * 0.054, X + 5, Y + h * 0.054, X + 15, Y + h * 0.078, X - 15, Y + h * 0.078])
      }
      for (let i = 0; i < 5; i++) {
        const X = w * (0.63 + i * 0.056)
        poly(g, 'rgb(174 222 214 / 0.8)', [X, v + h * 0.27, X + w * 0.036, v + h * 0.27, X + w * 0.036, v + h * 0.39, X, v + h * 0.39])
        poly(g, '#a9713c', [X, v + h * 0.25, X + w * 0.036, v + h * 0.25, X + w * 0.036, v + h * 0.275, X, v + h * 0.275])
        oval(g, ['#3f7a4a', '#8b6aa0', '#c4553a'][i % 3], X + w * 0.018, v + h * 0.345, w * 0.009, h * 0.03)
      }
      for (let i = 0; i < 35; i++) {
        g.fillStyle = i % 2 ? '#1f6152' : '#26735f'
        g.fillRect(w * (0.1 + i * 0.0092), v + h * 0.47, w * 0.0082, h * 0.11)
        g.fillStyle = '#f0ca78'
        g.fillRect(w * (0.1 + i * 0.0092), v + h * 0.49, w * 0.0082, h * 0.008)
      }
      glow(g, w * mix(0.3, 0.62, k), v + h * 0.4, w * 0.4, [255, 214, 140], 0.34)
    } else if (b === 3) {
      // a small thing in a journal, and the shadow it throws when somebody tells it
      fill(s, '#d9b984')
      const up = ease(span(k, 0.1, 0.78))
      const S = mix(1, 5.4, up)
      glow(g, w * 0.5, h * 0.9, w * 0.8, [255, 240, 196], 0.7)
      const beast = (x: number, y: number, u: number, c: string) => {
        oval(g, c, x, y - u * 0.5, u * 0.52, u * 0.5)
        poly(g, c, [x - u * 0.44, y - u * 0.76, x - u * 0.36, y - u * 1.14, x - u * 0.12, y - u * 0.92])
        poly(g, c, [x + u * 0.1, y - u * 0.92, x + u * 0.34, y - u * 1.16, x + u * 0.42, y - u * 0.76])
        for (const d of [-0.26, 0.26]) oval(g, c, x + d * u, y - u * 0.03, u * 0.15, u * 0.09)
      }
      g.save()
      g.globalAlpha = 0.62
      beast(w * 0.5, h * 0.74, h * 0.115 * S, '#6b3a26')
      g.restore()
      poly(g, '#7f3020', [0, h * 0.72, w, h * 0.72, w, h, 0, h])
      poly(g, '#a34a33', [0, h * 0.72, w, h * 0.72, w, h * 0.745, 0, h * 0.745])
      poly(g, '#1f5a4c', [w * 0.22, h * 0.79, w * 0.78, h * 0.79, w * 0.86, h * 0.985, w * 0.14, h * 0.985])
      poly(g, '#f7ebcc', [w * 0.235, h * 0.785, w * 0.495, h * 0.8, w * 0.495, h * 0.97, w * 0.16, h * 0.96])
      poly(g, '#efe0b8', [w * 0.765, h * 0.785, w * 0.505, h * 0.8, w * 0.505, h * 0.97, w * 0.84, h * 0.96])
      g.strokeStyle = '#35476a'
      g.lineWidth = 2.5
      for (let i = 0; i < 5; i++) {
        g.beginPath()
        for (let j = 0; j < 26; j++) g.lineTo(w * (0.55 + j * 0.0088 + i * 0.001), h * (0.825 + i * 0.027) + Math.sin(j * 1.9 + i) * 3)
        g.stroke()
      }
      beast(w * 0.36, h * 0.935, h * 0.085, '#35476a')
      // the lamp behind it
      oval(g, '#d8a648', w * 0.36, h * 0.962, w * 0.045, h * 0.008)
    } else {
      // the study. The light is in your hand
      const p = ease(s.p)
      fill(s, '#c9ab74')
      for (let i = 0; i < 12; i++) poly(g, i % 2 ? '#bd9e68' : '#c9ab74', [(w * i) / 12, 0, (w * (i + 1)) / 12, 0, (w * (i + 1)) / 12, h * 0.7, (w * i) / 12, h * 0.7])
      poly(g, '#7f3020', [0, h * 0.62, w, h * 0.62, w, h * 0.8, 0, h * 0.8])
      poly(g, '#8c5230', [0, h * 0.8, w, h * 0.8, w, h, 0, h])
      books(g, w * 0.03, h * 0.6, w * 0.17, h * 0.13, 4, 0.9)
      poly(g, '#5c1f14', [w * 0.02, h * 0.6, w * 0.21, h * 0.6, w * 0.21, h * 0.625, w * 0.02, h * 0.625])
      // an armchair where one would look first, with a hat on its arm and a cane
      oval(g, 'rgb(40 12 4 / 0.4)', w * 0.4, h * 0.93, w * 0.17, h * 0.03)
      g.fillStyle = '#17493e'
      g.beginPath()
      g.roundRect(w * 0.29, h * 0.36, w * 0.22, h * 0.45, w * 0.05)
      g.fill()
      g.fillStyle = '#26735f'
      g.beginPath()
      g.roundRect(w * 0.31, h * 0.39, w * 0.18, h * 0.36, w * 0.04)
      g.fill()
      g.fillStyle = '#1f6152'
      g.beginPath()
      g.roundRect(w * 0.3, h * 0.7, w * 0.2, h * 0.12, w * 0.02)
      g.roundRect(w * 0.25, h * 0.6, w * 0.065, h * 0.28, w * 0.025)
      g.roundRect(w * 0.485, h * 0.6, w * 0.065, h * 0.28, w * 0.025)
      g.fill()
      for (const X of [0.27, 0.51]) poly(g, '#4d1a12', [w * X, h * 0.87, w * (X + 0.025), h * 0.87, w * (X + 0.02), h * 0.93, w * (X + 0.005), h * 0.93])
      oval(g, '#17110f', w * 0.517, h * 0.6, w * 0.05, h * 0.014)
      poly(g, '#17110f', [w * 0.488, h * 0.6, w * 0.484, h * 0.48, w * 0.55, h * 0.48, w * 0.546, h * 0.6])
      poly(g, '#a8322a', [w * 0.487, h * 0.585, w * 0.486, h * 0.56, w * 0.548, h * 0.56, w * 0.547, h * 0.585])
      g.lineCap = 'round'
      g.strokeStyle = '#2a1510'
      g.lineWidth = w * 0.009
      g.beginPath()
      g.moveTo(w * 0.235, h * 0.92)
      g.lineTo(w * 0.262, h * 0.54)
      g.stroke()
      g.strokeStyle = '#d8a648'
      g.beginPath()
      g.arc(w * 0.248, h * 0.54, w * 0.015, 0.1, -3.3, true)
      g.stroke()
      // and, on a cabinet to one side, what nobody would look at twice
      poly(g, '#6b2517', [w * 0.65, h * 0.68, w * 0.92, h * 0.68, w * 0.92, h * 0.93, w * 0.65, h * 0.93])
      poly(g, '#a34a33', [w * 0.64, h * 0.665, w * 0.93, h * 0.665, w * 0.93, h * 0.69, w * 0.64, h * 0.69])
      for (let i = 0; i < 6; i++) {
        const X = w * (0.662 + (i % 3) * 0.084)
        const Y = h * (0.71 + Math.floor(i / 3) * 0.105)
        g.fillStyle = '#93412b'
        g.fillRect(X, Y, w * 0.078, h * 0.09)
        oval(g, '#d8a648', X + w * 0.039, Y + h * 0.045, w * 0.009, h * 0.008)
      }
      tank(s, w * 0.665, h * 0.44, w * 0.24, h * 0.225, () => slug(g, w * 0.165, h * 0.115, w * 0.1, 0.15, t, { gill: mix(0.7, 1.25, p), lift: p, calm: s.calm }))
      g.strokeStyle = '#f7f0dc'
      g.lineWidth = 3
      g.strokeRect(w * 0.665, h * 0.44, w * 0.24, h * 0.225)
      // the dark, with a hole where the hand is
      const X = mix(s.hx, 0.785, p) * w
      const Y = mix(s.hy, 0.555, p) * h
      const R = w * mix(0.17, 0.3, p)
      const q = g.createRadialGradient(X, Y, R * 0.35, X, Y, R)
      q.addColorStop(0, 'rgb(22 8 6 / 0)')
      q.addColorStop(1, `rgb(22 8 6 / ${mix(0.93, 0.8, p)})`)
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
      g.save()
      g.globalAlpha = span(s.p, 0.62, 0.98)
      g.fillStyle = '#fff3d6'
      g.font = `400 ${h * 0.052}px 'Archivo', sans-serif`
      g.textAlign = 'center'
      g.fillText(s.L === 'en' ? 'Ah. I did not hear you come in.' : 'Ah. Não ouvi a visita entrar.', w * 0.5, h * 0.24)
      g.restore()
      return
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.5)
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 4; i++) note({ f: 620 + i * 90, to: 1100, dur: 0.07, vol: 0.02, at: 1.2 + i * 0.13 })
    if (b === 2) hush({ f: 300, to: 160, q: 1.2, dur: 2.6, vol: 0.05, at: 2.2, attack: 0.8 })
    if (b === 3) note({ f: 110, to: 73, dur: 3, vol: 0.05, at: 1.2, attack: 1 })
  },
  work: (p) => note({ f: 520 + p * 420, to: 860 + p * 500, dur: 0.06, vol: 0.012 }),
}
