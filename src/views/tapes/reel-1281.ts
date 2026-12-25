// The tape of SCP-1281. The camera of the ship that got there: a shell full of ice, and lights that follow the lantern.
// Then how far it is and how long it waited, how it went out in the middle of a sentence, and one light still to be found.
import { hush, note } from '../../audio/sound'
import { CAPS, LAMPS, lights, shell, TH, TW } from '../pages/scp1281-shell'
import { dark, ease, fill, glow, mix, oval, rnd, span, TX, type Reel, type Shot } from './kit'

const stars = ({ g, w, h }: Shot, n: number, dx = 0) => {
  for (let i = 0; i < n; i++) {
    const b = rnd(i + 3) ** 4
    oval(g, `rgb(206 226 240 / ${0.2 + b * 0.75})`, (((rnd(i * 2) * w + dx * (0.4 + b)) % w) + w) % w, rnd(i * 2 + 1) * h, w * (0.0009 + b * 0.0018))
  }
}
/** The probe with its middle at x, y, `L` wide. */
const probe = (s: Shot, x: number, y: number, L: number, o: { k?: number; scar?: number; light?: number; lamp: (i: number) => number; cap?: (i: number) => number; dish?: number; turn?: number }) => {
  const { g } = s
  const sh = shell(0.66)
  sh.set(o.k ?? 50, o.scar ?? 0, o.light ?? 0.7)
  g.save()
  g.translate(x, y)
  g.rotate(o.turn ?? 0)
  g.scale(L / TW, L / TW)
  g.translate(-TW / 2, -TH / 2)
  g.drawImage(sh.pic, 0, 0, TW, TH)
  lights(g, LAMPS.map((_, i) => o.lamp(i)), CAPS.map((_, i) => o.cap?.(i) ?? 0), o.dish ?? 0)
  g.restore()
}
const wave = (x: number) => (0.5 + 0.5 * Math.cos(x * 6.2832)) ** 3

export const reel1281: Reel = {
  id: '1281',
  cls: 'Safe',
  route: '#/scp/1281',
  ink: '#9fd0e6',
  say: [
    [TX('We pointed the radio at the ice.', 'Apontamos o rádio para o gelo.'), TX('The ice lit up.', 'O gelo acendeu.')],
    [TX('Twelve metres, part animal and part machine. At least 1.3 billion years old.', 'Doze metros, meio bicho e meio máquina. No mínimo 1,3 bilhão de anos.'), TX('Broken, and very far from whoever made it.', 'Quebrada, e muito longe de quem a fez.')],
    [TX('Out past the planets, where the Sun is one more star.', 'Depois dos planetas, onde o Sol é mais uma estrela.'), TX('It has been round the galaxy about six times.', 'Já deu umas seis voltas na galáxia.')],
    [TX('It asked if we were its masters. We said no.', 'Perguntou se éramos os mestres. Dissemos que não.'), TX('It tried to remember why it came, got hot, and went out.', 'Tentou lembrar por que veio, esquentou e se apagou.')],
  ],
  ask: TX('Find the light that still answers.', 'Ache a luz que ainda responde.'),
  way: 'find',
  spot: [0.832, 0.62],
  draw(s) {
    const { g, w, h, b, k, t } = s
    fill(s, '#050d1b')
    if (b === 0) {
      // a lantern goes along the shell, very near, and the lights wake up where it passes
      const X = mix(0.24, 0.72, ease(k))
      const L = w * 2.1
      const x0 = w * mix(0.86, 0.3, ease(k))
      probe(s, x0, h * 0.46, L, { light: 0.62, lamp: (i) => 0.95 * Math.max(0, 1 - Math.abs((x0 + (LAMPS[i].x - TW / 2) * (L / TW)) / w - X) * 3.4) * span(k, 0.18, 0.4) })
      dark(s, w * X, h * 0.5, w * 0.52, 0.94)
      return
    }
    if (b === 2) {
      // from the Sun outwards: eight rings, a belt of ice, and a mark
      const z = mix(1, 0.2, ease(span(k, 0.05, 0.7)))
      stars(s, 130)
      const cx = w * mix(0.5, 0.36, ease(k))
      const cy = h * 0.5
      glow(g, cx, cy, w * 0.12, [255, 250, 230], 0.8)
      oval(g, '#fffbe8', cx, cy, w * 0.008)
      g.lineWidth = 1.6
      const R = [0.05, 0.09, 0.13, 0.18, 0.5, 0.85, 1.45, 2.1]
      R.forEach((r, i) => {
        g.strokeStyle = `rgb(150 190 214 / ${0.55 - i * 0.03})`
        g.beginPath()
        g.ellipse(cx, cy, r * w * z, r * w * z * 0.5, 0, 0, 7)
        g.stroke()
        const a = rnd(i + 5) * 6 + (s.calm ? 0 : t * 0.05)
        oval(g, '#dceaf0', cx + Math.cos(a) * r * w * z, cy + Math.sin(a) * r * w * z * 0.5, w * 0.0045)
      })
      for (let i = 0; i < 420; i++) {
        const a = rnd(i) * 6.283
        const r = (2.42 + rnd(i + 900) * 0.62) * w * z
        oval(g, `rgb(186 216 232 / ${0.25 + rnd(i + 50) * 0.5})`, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.5, 1 + rnd(i + 7) * 1.3)
      }
      const p = span(k, 0.6, 0.8)
      const px = cx + Math.cos(-0.35) * 2.7 * w * z
      const py = cy + Math.sin(-0.35) * 2.7 * w * z * 0.5
      glow(g, px, py, w * 0.05, [143, 233, 207], 0.8 * p)
      g.strokeStyle = `rgb(143 233 207 / ${p})`
      g.lineWidth = 2.4
      g.beginPath()
      g.arc(px, py, w * mix(0.09, 0.03, p), 0, 7)
      g.stroke()
      return
    }
    if (b === 3) {
      // everything runs to the bulge, the paper climbs, and it is dark before the sentence ends
      stars(s, 90)
      const up = span(k, 0.22, 0.72)
      const out = k > 0.74 ? 1 - Math.min(1, (k - 0.74) / 0.05) : 1
      const T = 50 + 35 * up
      probe(s, w * 0.5, h * 0.38, w * 0.94, {
        k: T, scar: up * 0.6, light: mix(0.72, 0.34, 1 - out),
        lamp: (i) => out * (LAMPS[i].hump ? 0.3 + up * 0.6 : Math.max(0, 1 - up * 1.5 + (0.45 - Math.abs(LAMPS[i].u - 0.3)) * 0.8) * (0.4 + 0.5 * wave(LAMPS[i].u * 1.3 + t / 2))),
        cap: (i) => (i === 6 ? 0.8 * out * (1 - up) : 0),
      })
      const x = w * 0.13
      const y = h * 0.72
      const W = w * 0.74
      const H = h * 0.16
      g.fillStyle = '#dfe9ec'
      g.fillRect(x, y, W, H)
      g.fillStyle = 'rgb(40 74 98 / 0.25)'
      for (let i = 1; i < 4; i++) g.fillRect(x, y + (H * i) / 4, W, 1.5)
      g.strokeStyle = '#d9541e'
      g.lineWidth = w * 0.005
      g.lineJoin = 'round'
      g.beginPath()
      for (let i = 0; i <= 60 * k; i++) {
        const q = i / 60
        const v = span(q, 0.22, 0.72) - span(q, 0.76, 1.25)
        g.lineTo(x + q * W, y + H * (0.88 - v * 0.74))
      }
      g.stroke()
      return
    }
    // the light is in your hand: many are dead, and only the last lozenge answers
    const p = ease(s.p)
    stars(s, 100)
    const near = Math.max(0, 1 - Math.hypot(s.hx - 0.832, (s.hy - 0.62) * 0.75) * 5)
    probe(s, w * 0.5, h * 0.57, w * 0.9, { light: mix(0.6, 0.9, p), lamp: (i) => 0.5 * Math.max(0, p * 1.9 - (1 - LAMPS[i].u)), cap: (i) => (i === 6 ? Math.max(0.1 + near * 0.6, p) : 0), dish: p * 0.5, turn: 0 })
    const X = mix(s.hx, 0.832, p) * w
    const Y = mix(s.hy, 0.62, p) * h
    const r = w * mix(0.17, 0.75, p)
    const q = g.createRadialGradient(X, Y, r * 0.3, X, Y, r)
    q.addColorStop(0, 'rgb(3 8 18 / 0)')
    q.addColorStop(1, `rgb(3 8 18 / ${mix(0.93, 0.35, p)})`)
    g.fillStyle = q
    g.fillRect(0, 0, w, h)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 1900, q: 0.5, dur: 1.4, vol: 0.05, attack: 0.3 })
    if (b === 2) note({ f: 98, to: 65, dur: 3, vol: 0.05, attack: 1 })
    if (b === 3) note({ f: 52, to: 104, dur: 3.6, vol: 0.06, attack: 1.2, type: 'triangle' })
  },
  work: (p) => note({ f: 520 + p * 270, dur: 0.12, vol: 0.012 }),
}
