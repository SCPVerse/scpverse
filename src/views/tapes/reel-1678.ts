// The tape of SCP-1678: a camera left running under the park. London, the ground, and the same street once more.
// Your part is to turn the picture over: what stands on its head falls into place as the other city.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { above, below, flame, HEAD, horns, lamp, LAMP_DX, SHAPE, trace } from '../pages/scp1678-city'
import { dark, ease, fill, glow, mix, rnd, span, TX, type Reel, type Shot } from './kit'

const sky = (s: Shot, y0: number, y1: number, c: [string, string]) => {
  const q = s.g.createLinearGradient(0, y0, 0, y1)
  q.addColorStop(0, c[0])
  q.addColorStop(1, c[1])
  s.g.fillStyle = q
  s.g.fillRect(0, Math.min(y0, y1), s.w, Math.abs(y1 - y0))
}
const ROW = [0, 1, 3, 4]
/** Four of the six houses on one street. deep: the ones underneath. n: how many of their lamps burn. */
function street(s: Shot, x: number, y: number, z: number, deep: boolean, n = 0, bank = s.L === 'en' ? 'BANK' : 'BANCO') {
  const { g } = s
  ROW.forEach((h, i) => {
    g.save()
    g.translate(x + i * 310 * z, y)
    g.scale(z, z)
    if (deep) {
      below(g, h, i < n, bank)
      if (i >= n) { trace(g, SHAPE[h]); g.fillStyle = 'rgb(17 38 32 / 0.66)'; g.fill() }
      g.translate(LAMP_DX, 0)
      lamp(g, h, i < n ? 1 : 0)
    } else above(g, h, bank)
    g.restore()
    if (deep && i < n) glow(g, x + (i * 310 + LAMP_DX) * z, y + HEAD * z, 150 * z, [214, 206, 120], 0.42)
  })
}

export const reel1678: Reel = {
  id: '1678',
  cls: 'Euclid',
  route: '#/scp/1678',
  ink: '#8fa35a',
  say: [
    [TX('London, tonight.', 'Londres, hoje à noite.'), TX('Now one kilometre lower.', 'Agora, um quilômetro para baixo.')],
    [TX('A second London, back to front, at full size.', 'Uma segunda Londres, espelhada, em tamanho real.'), TX('It was made for whoever lives through the end of the world.', 'Foi feita para quem sobreviver ao fim do mundo.')],
    [TX('Every house stands under its twin.', 'Cada casa fica embaixo do seu par.'), TX('The further from Parliament, the worse the copy.', 'Quanto mais longe do Parlamento, pior a cópia.')],
    [TX('The street was empty when the loudspeaker came on.', 'A rua estava vazia quando o alto-falante ligou.'), TX('It asked the camera for its papers.', 'Ele pediu os papéis da câmera.')],
  ],
  ask: TX('Turn the picture over', 'Vire a imagem'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const z = h / 520
    if (b === 0) {
      // down through the ground
      const q = calm ? (k < 0.5 ? 0 : 1) : ease((k - 0.32) * 1.9)
      const D = h * 1.7
      const y = h * 0.8 - q * D
      sky(s, 0, h, ['#16211d', '#4f6a55'])
      street(s, w * 0.24, y + D, z, true)
      g.fillStyle = '#5a4636'
      g.fillRect(0, y, w, D - h * 0.76)
      g.fillStyle = 'rgb(255 236 200 / 0.12)'
      for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(rnd(i) * w, y + 20 + rnd(i + 40) * (D - h * 0.8), 5 + rnd(i + 9) * 9, 4, rnd(i) * 3, 0, 7); g.fill() }
      if (y > 0) sky(s, 0, y, ['#131f4a', '#6f74ae']), street(s, w * 0.24, y, z, false)
    } else if (b === 2) {
      // both at once; the light goes from house to house
      const m = h * 0.45
      sky(s, 0, m, ['#131f4a', '#6f74ae'])
      sky(s, m, h, ['#14221d', '#4f6a55'])
      const x = mix(w * 0.42, w * 0.42 - 620 * z * 0.62, calm ? Math.round(k * 2) / 2 : ease(k))
      street(s, x, m, z * 0.62, false)
      street(s, x, h * 0.95, z * 0.62, true, 1 + Math.floor(k * 3.99))
      g.fillStyle = '#5a4636'
      g.fillRect(0, m, w, h * 0.055)
      g.fillStyle = '#16231e'
      g.fillRect(0, h * 0.95, w, h)
    } else if (b === 3) {
      sky(s, 0, h, ['#101c19', '#4f6a55'])
      street(s, w * 0.72, h * 0.86, z * 1.1, true, 1)
      g.save()
      g.translate(w * 0.34, h * 0.86 - 250 * z)
      g.scale(z * 1.25, z * 1.25)
      horns(g, 0, 0, k > 0.22 ? 1 : 0)
      g.fillStyle = '#7d9484'
      g.fillRect(-2, 4, 2, 206)
      g.restore()
      g.fillStyle = '#16231e'
      g.fillRect(0, h * 0.86, w, h)
      // a lantern turns the corner and stops there
      const q = span(k, 0.5, 0.95)
      if (q > 0) glow(g, w * mix(1.05, 0.8, calm ? 1 : q), h * 0.78, 120 * z, [240, 228, 160], 0.6 * q), glow(g, w * mix(1.05, 0.8, calm ? 1 : q), h * 0.78, 14 * z, [255, 252, 224], q)
    } else {
      // London on its head, under the hand; right way up, it is the other one
      const a = Math.PI * (1 - ease(p))
      fill(s, '#16211d')
      const deep = p > 0.5
      g.save()
      g.translate(w / 2, h / 2)
      if (calm) g.scale(1, deep ? 1 : -1)
      else g.rotate(a)
      g.translate(-w / 2, -h / 2)
      const far = Math.hypot(w, h)
      const q = g.createLinearGradient(0, 0, 0, h * 0.8)
      q.addColorStop(0, deep ? '#14221d' : '#131f4a')
      q.addColorStop(1, deep ? '#56705a' : '#6f74ae')
      g.fillStyle = q
      g.fillRect(w / 2 - far, h / 2 - far, far * 2, far * 2)
      street(s, w * 0.2, h * 0.8, z * 0.92, deep, deep ? Math.ceil((p - 0.5) * 8) : 0)
      g.fillStyle = deep ? '#16231e' : '#1a2440'
      g.fillRect(w / 2 - far, h * 0.8, far * 2, far)
      if (p > 0.92) { g.translate(w * 0.5, h * 0.8); g.scale(z, z); flame(g, 0, 0, 1.2 * span(p, 0.92, 1), calm ? 0 : Math.sin(t * 1.6) * 0.06) }
      g.restore()
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.5)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 420, to: 120, q: 1, dur: 2.4, vol: 0.05, at: 1.2, attack: 0.4 })
    if (b === 2) for (let i = 0; i < 4; i++) note({ f: 523 - i * 40, type: 'triangle', dur: 0.9, vol: 0.035, at: 0.1 + i * 1.2, attack: 0.03 })
    if (b === 3) note({ f: 392, dur: 0.5, vol: 0.05, at: 1, attack: 0.02 }), note({ f: 330, dur: 0.8, vol: 0.05, at: 1.35, attack: 0.02 })
    if (b === 4) sfx('sino-grande', { vol: 0.2, rate: 0.8 })
  },
  work: (p) => {
    if (Math.random() < 0.05) hush({ f: 500 + p * 400, q: 2, dur: 0.16, vol: 0.02, attack: 0.04 })
  },
}
