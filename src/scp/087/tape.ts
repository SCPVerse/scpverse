// SCP-087: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, fill, ease, poly, dark, type Shot, rgb, mix, span, oval } from '../../views/tapes/kit'
import { note, hush } from '../../audio/sound'

const boom = () => note({ f: 58, to: 33, dur: 1.6, vol: 0.2, attack: 0.03 })
/** Looking down a flight. `d` is how many steps down we are; the picture repeats every step. */
const stairs = (s: Shot, d: number, lamp = 1) => {
  const { g, w, h } = s
  fill(s, '#030302')
  const f = d - Math.floor(d)
  const wall = [150, 142, 110]
  for (let i = 13; i >= 0; i--) {
    const z = i + 1 - f
    if (z <= 0.25) continue
    const k = 1 / (0.55 + z * 0.3)
    const y = h * (0.3 + 0.5 * k)
    const half = w * 0.36 * k
    const lit = lamp * Math.max(0, 1 - z / 9) ** 1.5
    const top = y - h * 1.1 * k
    const n = 1 / (0.55 + (z + 1) * 0.3)
    for (const q of [-1, 1]) poly(g, rgb(wall, lit * (q > 0 ? 0.62 : 0.48)), [w / 2 + q * half, y, w / 2 + q * half, top, w / 2 + q * w * 0.36 * n, h * (0.3 + 0.5 * n) - h * 1.1 * n, w / 2 + q * w * 0.36 * n, h * (0.3 + 0.5 * n)])
    g.fillStyle = rgb(wall, lit * 0.75)
    g.fillRect(w / 2 - half, y, half * 2, h * 0.055 * k)
    g.fillStyle = rgb(wall, lit)
    g.fillRect(w / 2 - half, y, half * 2, Math.max(1, h * 0.012 * k))
    g.fillStyle = rgb(wall, lit * 0.32)
    g.fillRect(w / 2 - half, y + h * 0.055 * k, half * 2, h * 0.16 * k)
  }
}
const pale = (s: Shot, x: number, y: number, r: number, a: number) => {
  const { g } = s
  g.save()
  g.globalAlpha = a
  const q = g.createRadialGradient(x, y, r * 0.2, x, y, r * 1.25)
  q.addColorStop(0, '#b9b6a4')
  q.addColorStop(0.7, '#6d6a5c')
  q.addColorStop(1, 'rgb(20 20 16 / 0)')
  g.fillStyle = q
  g.beginPath()
  g.ellipse(x, y, r * 0.86, r * 1.25, 0, 0, 7)
  g.fill()
  for (const e of [-0.34, 0.34]) {
    oval(g, '#1c1a15', x + r * e, y - r * 0.18, r * 0.25, r * 0.22)
    oval(g, '#e6e3d2', x + r * e, y - r * 0.17, r * 0.15, r * 0.12)
  }
  g.restore()
}
export const tape: Reel = {
  id: '087',
  cls: 'Euclid',
  route: '/scp/087',
  ink: '#4d5b46',
  say: [
    [TX('Behind a janitor’s door, somebody is crying.', 'Atrás da porta da zeladoria, alguém está chorando.'), TX('It is always 200 metres further down.', 'Está sempre 200 metros mais abaixo.')],
    [TX('Thirteen steps. A landing. A turn.', 'Treze degraus. Um patamar. Uma volta.'), TX('Nobody has found where it ends.', 'Ninguém achou onde acaba.')],
    [TX('Four people have gone down with a lamp.', 'Quatro pessoas desceram com uma lâmpada.'), TX('The light reaches a flight and a half.', 'A luz alcança um lance e meio.')],
    [TX('All four met the same face.', 'As quatro encontraram o mesmo rosto.'), TX('It was not the one crying.', 'Não era ele que chorava.')],
  ],
  ask: TX('Hold to go down', 'Segure para descer'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#0a0b09')
      const o = ease(k * 1.3) * 0.7
      g.fillStyle = '#5b6655'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#020202'
      g.fillRect(w * 0.32, h * 0.08, w * 0.36, h * 0.92)
      poly(g, '#76836e', [w * 0.32, h * 0.08, w * (0.68 - o * 0.3), h * (0.08 + o * 0.04), w * (0.68 - o * 0.3), h * (1 + o * 0.1), w * 0.32, h])
      return dark(s, w * 0.5, h * 0.45, w * 0.62, 0.9)
    }
    if (b === 2) stairs(s, s.calm ? 3 : t * 1.7 - Math.sin(t * 1.7 * 6.283) / 9, 0.95)
    else if (b === 3) {
      stairs(s, s.calm ? 3 : 40 + Math.min(k, 0.5) * 9, mix(0.95, 0.5, span(k, 0.45, 0.8)))
      pale(s, w * 0.54, h * mix(0.35, 0.33, k), h * mix(0.05, 0.085, span(k, 0.45, 1)), span(k, 0.42, 0.7) * 0.8)
    } else stairs(s, 60 + s.p * 16, 1 - s.p * 0.9)
    dark(s, w * 0.5, h * 0.55, w * 0.6, 0.92)
  },
  hit: () => {
    boom()
    for (let i = 0; i < 3; i++) note({ f: 440 - i * 34, to: 330 - i * 30, type: 'triangle', dur: 0.4, vol: 0.02, at: 1.4 + i * 0.45, attack: 0.1 })
  },
  work: () => hush({ f: 240, to: 110, type: 'lowpass', dur: 0.1, vol: 0.45 }),
}
