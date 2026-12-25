// The tape of SCP-348: a bowl in an attic, a table with one person at it, and a line of blue at the bottom.
import { hush, note } from '../../audio/sound'
import { flower, han } from '../pages/scp348-paint'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

/** The bowl from the side. x, y is the middle of its foot, u half its width. `soup` 0..1, `lit` how warm the light on it is. */
const bowl = (g: G, x: number, y: number, u: number, soup: number, lit: number, words = 0) => {
  oval(g, 'rgb(20 10 10 / 0.35)', x + u * 0.12, y + u * 0.02, u * 0.78, u * 0.1)
  const cold = [206, 216, 228]
  const warm = [255, 246, 228]
  const c = cold.map((v, i) => mix(v, warm[i], lit))
  // the far wall of the inside
  oval(g, rgb(c, 0.8), x, y - u * 0.86, u, u * 0.24)
  if (soup > 0) {
    g.save()
    g.beginPath()
    g.ellipse(x, y - u * 0.86, u * 0.96, u * 0.215, 0, 0, 7)
    g.clip()
    oval(g, '#dfa540', x, y - u * mix(0.5, 0.83, soup), u * 0.93, u * 0.2)
    for (let i = 0; i < 7; i++) oval(g, ['#e4702a', '#f4dfa4', '#6aa64e'][i % 3], x + (rnd(i) - 0.5) * u * 1.2, y - u * (mix(0.5, 0.83, soup) + (rnd(i + 5) - 0.5) * 0.16), u * 0.07, u * 0.03)
    g.restore()
  }
  const q = g.createLinearGradient(x - u, 0, x + u, 0)
  q.addColorStop(0, rgb(c, 1))
  q.addColorStop(0.55, rgb(c, 0.95))
  q.addColorStop(1, rgb(c, 0.62))
  g.fillStyle = q
  g.beginPath()
  g.ellipse(x, y - u * 0.86, u, u * 0.24, 0, Math.PI, 0, true)
  g.bezierCurveTo(x + u * 0.96, y - u * 0.4, x + u * 0.62, y - u * 0.16, x + u * 0.4, y - u * 0.08)
  g.lineTo(x + u * 0.38, y)
  g.quadraticCurveTo(x, y + u * 0.09, x - u * 0.38, y)
  g.lineTo(x - u * 0.4, y - u * 0.08)
  g.bezierCurveTo(x - u * 0.62, y - u * 0.16, x - u * 0.96, y - u * 0.4, x - u, y - u * 0.86)
  g.fill()
  g.save()
  g.globalAlpha = 0.9
  flower(g, x - u * 0.66, y - u * 0.5, u * 0.15, 0.4, 3)
  flower(g, x + u * 0.67, y - u * 0.5, u * 0.14, 1.1, 8)
  g.restore()
  han(g, x, y - u * 0.36, u * 0.27, words ? '#3f6f9b' : '#8ca7be', 9)
}
const steam = (s: Shot, x: number, y: number, u: number, a: number) => {
  for (let i = 0; i < 7; i++) {
    const o = ((s.calm ? 0 : s.t * 0.16) + i / 7) % 1
    glow(s.g, x + Math.sin(i * 2.3 + o * 3) * u * 0.4, y - o * u * 1.5, u * (0.3 + o * 0.5), [255, 250, 240], a * Math.sin(o * Math.PI) * 0.3)
  }
}
/** Rain on a window. */
const pane = (s: Shot, x: number, y: number, w: number, h: number, lit: number) => {
  const { g } = s
  g.fillStyle = rgb([mix(70, 130, lit), mix(92, 118, lit), mix(122, 126, lit)])
  g.fillRect(x, y, w, h)
  g.strokeStyle = 'rgb(220 232 244 / 0.34)'
  g.lineWidth = 3
  for (let i = 0; i < 26; i++) {
    const o = ((s.calm ? 0 : s.t * (0.2 + rnd(i) * 0.2)) + rnd(i + 8)) % 1
    g.beginPath()
    g.moveTo(x + 8 + rnd(i + 3) * (w - 16), y + o * h * 0.9)
    g.lineTo(x + 8 + rnd(i + 3) * (w - 16), y + o * h * 0.9 + h * 0.07)
    g.stroke()
  }
  g.strokeStyle = '#e9dfcc'
  g.lineWidth = 16
  g.strokeRect(x, y, w, h)
  g.lineWidth = 11
  g.beginPath()
  g.moveTo(x + w / 2, y)
  g.lineTo(x + w / 2, y + h)
  g.moveTo(x, y + h / 2)
  g.lineTo(x + w, y + h / 2)
  g.stroke()
}
const chair = (g: G, x: number, y: number, u: number, c: string) => {
  g.strokeStyle = c
  g.lineCap = 'round'
  g.lineWidth = u * 0.09
  g.beginPath()
  for (const d of [-0.38, 0.38]) {
    g.moveTo(x + d * u, y)
    g.lineTo(x + d * u, y - u * 1.3)
  }
  for (const h of [0.72, 0.98, 1.22]) {
    g.moveTo(x - 0.38 * u, y - h * u)
    g.lineTo(x + 0.38 * u, y - h * u)
  }
  g.stroke()
}
export const reel348: Reel = {
  id: '348',
  cls: 'Safe',
  route: '#/scp/348',
  ink: '#5f8fc4',
  say: [
    [TX('There is a bowl in the attic. It is empty.', 'Tem uma tigela no sótão. Está vazia.'), TX('Then somebody in the house catches a cold.', 'Até que alguém da casa pega um resfriado.')],
    [TX('White, with blue flowers, twenty centimetres across.', 'Branca, de flores azuis, vinte centímetros de largura.'), TX('It fills with soup for whoever is a little unwell.', 'Enche de sopa para quem está um pouco mal.')],
    [TX('The children ate alone. They said they did not feel lonely.', 'As crianças comeram sozinhas. Disseram que não se sentiram sós.'), TX('Some grown-ups stopped halfway. Something was missing.', 'Alguns adultos pararam no meio. Faltava alguma coisa.')],
    [TX('Sometimes, when the soup is gone, there are words at the bottom.', 'Às vezes, quando a sopa acaba, tem um recado no fundo.'), TX('Nobody knows if it is the father who writes, or the bowl.', 'Ninguém sabe se quem escreve é o pai ou a tigela.')],
  ],
  ask: TX('Hold the bowl with both hands', 'Segure a tigela com as duas mãos'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      // under the roof
      fill(s, '#241d22')
      poly(g, '#3b2e2c', [0, h, 0, h * 0.62, w * 0.5, -h * 0.12, w, h * 0.62, w, h])
      g.strokeStyle = '#2a2021'
      g.lineWidth = 12
      for (let i = 1; i < 8; i++) {
        g.beginPath()
        g.moveTo(w * (i / 8), h)
        g.lineTo(w * (i / 8), h * (0.62 - 0.74 * (1 - Math.abs(i / 4 - 1))))
        g.stroke()
      }
      poly(g, '#5a463a', [0, h * 0.8, w, h * 0.8, w, h, 0, h])
      poly(g, 'rgb(206 220 240 / 0.16)', [w * 0.42, 0, w * 0.58, 0, w * 0.86, h * 0.86, w * 0.2, h * 0.86])
      for (let i = 0; i < 24; i++) oval(g, 'rgb(230 238 250 / 0.5)', w * (0.3 + rnd(i) * 0.44) + Math.sin(t * 0.4 + i) * 12 * +!s.calm, h * (0.1 + rnd(i + 30) * 0.62), 1.6 + rnd(i + 4) * 2)
      // what a family leaves up here
      poly(g, '#6d5140', [w * 0.05, h * 0.56, w * 0.27, h * 0.56, w * 0.27, h * 0.86, w * 0.05, h * 0.86])
      poly(g, '#83634d', [w * 0.04, h * 0.52, w * 0.28, h * 0.52, w * 0.28, h * 0.58, w * 0.04, h * 0.58])
      poly(g, '#4d5a68', [w * 0.76, h * 0.64, w * 0.95, h * 0.6, w * 0.96, h * 0.86, w * 0.76, h * 0.86])
      poly(g, '#7d6048', [w * 0.32, h * 0.72, w * 0.68, h * 0.72, w * 0.7, h * 0.9, w * 0.3, h * 0.9])
      poly(g, '#96765a', [w * 0.3, h * 0.69, w * 0.7, h * 0.69, w * 0.7, h * 0.74, w * 0.3, h * 0.74])
      const up = span(k, 0.6, 0.96)
      bowl(g, w * 0.5, h * 0.7, w * mix(0.12, 0.15, ease(k)), up, up * 0.8)
      if (up > 0.2) steam(s, w * 0.5, h * 0.5, w * 0.12, up)
      if (up > 0) glow(g, w * 0.5, h * 0.55, w * 0.34, [255, 206, 140], up * 0.3)
    } else if (b === 2) {
      // a school table, two places at it
      fill(s, '#8fa39b')
      pane(s, w * 0.33, h * 0.07, w * 0.34, h * 0.36, 0.3)
      poly(g, '#7a8d86', [0, h * 0.52, w, h * 0.52, w, h, 0, h])
      chair(g, w * 0.27, h * 0.72, w * 0.12, '#c0603d')
      chair(g, w * 0.75, h * 0.72, w * 0.16, '#3f5668')
      poly(g, '#e6d3ae', [w * 0.06, h * 0.64, w * 0.94, h * 0.64, w * 1.02, h * 0.98, -w * 0.02, h * 0.98])
      poly(g, '#c2ab84', [-w * 0.02, h * 0.98, w * 1.02, h * 0.98, w * 1.02, h, -w * 0.02, h])
      const a = span(k, 0.04, 0.46)
      const z = span(k, 0.5, 0.7)
      bowl(g, w * 0.27, h * 0.87, w * 0.14, 1 - a, 0.9)
      bowl(g, w * 0.75, h * 0.87, w * 0.14, 1 - z * 0.45, 0.35)
      steam(s, w * 0.27, h * 0.7, w * 0.08, (1 - a) * 0.6)
      steam(s, w * 0.75, h * 0.7, w * 0.08, (1 - k) * 0.6)
      glow(g, w * 0.27, h * 0.74, w * 0.28, [255, 208, 140], 0.34 * span(k, 0.1, 0.5))
      // the spoon that was put down
      g.save()
      g.translate(w * 0.9, h * 0.9)
      g.rotate(mix(-1.1, -0.1, span(k, 0.68, 0.76)))
      oval(g, '#d5d9dc', -w * 0.045, 0, w * 0.022, w * 0.013)
      g.fillStyle = '#c3c9cd'
      g.fillRect(-w * 0.03, -3, w * 0.08, 6)
      g.restore()
    } else if (b === 3) {
      // from above, the soup going down
      fill(s, '#8c3f2f')
      g.fillStyle = 'rgb(255 240 220 / 0.07)'
      for (let i = 0; i < 12; i += 2) g.fillRect((w * i) / 12, 0, w / 12, h), g.fillRect(0, (h * i) / 12, w, h / 12)
      const r = h * 0.43
      oval(g, 'rgb(30 8 8 / 0.36)', w * 0.53, h * 0.55, r * 1.02)
      oval(g, '#fbf8f0', w * 0.5, h * 0.5, r)
      const q = g.createRadialGradient(w * 0.47, h * 0.45, r * 0.1, w * 0.5, h * 0.5, r * 0.96)
      q.addColorStop(0, '#fffefa')
      q.addColorStop(1, '#ded5c6')
      g.fillStyle = q
      g.beginPath()
      g.arc(w * 0.5, h * 0.5, r * 0.95, 0, 7)
      g.fill()
      g.strokeStyle = '#8db7dc'
      g.lineWidth = 6
      g.beginPath()
      g.arc(w * 0.5, h * 0.5, r * 0.87, 0, 7)
      g.stroke()
      for (let i = 0; i < 5; i++) flower(g, w * 0.5 + Math.cos(i * 1.257 + 0.5) * r * 0.74, h * 0.5 + Math.sin(i * 1.257 + 0.5) * r * 0.74, r * 0.11, i, i * 4 + 1)
      const e = span(k, 0.02, 0.4)
      if (e < 0.99) {
        oval(g, '#dfa540', w * 0.5, h * 0.5, r * 0.84 * (1 - e) + 4)
        oval(g, '#ebbb62', w * 0.49, h * 0.49, r * 0.6 * (1 - e))
      }
      // lines of somebody's writing. The tape is too worn to read them
      g.save()
      g.globalAlpha = span(k, 0.5, 0.72) * 0.85
      g.strokeStyle = '#4a83bb'
      g.lineCap = g.lineJoin = 'round'
      g.lineWidth = 7
      for (const [y, x0, x1] of [[-0.12, -0.34, 0.3], [0.12, -0.24, 0.24]]) {
        g.beginPath()
        for (let i = 0; i <= 80; i++) {
          const x = mix(x0, x1, i / 80)
          if (i % 23 === 22) g.moveTo(w * 0.5 + (x + 0.02) * r * 1.5, h * 0.5 + y * r * 1.5)
          else g.lineTo(w * 0.5 + x * r * 1.5 + Math.cos(i * 1.15) * 5, h * 0.5 + y * r * 1.5 + Math.sin(i * 1.15) * (9 + rnd(Math.floor(i / 5) + y * 10) * 15))
        }
        g.stroke()
      }
      g.restore()
    } else {
      // the kitchen, and two hands
      const p = ease(s.p)
      fill(s, rgb([mix(58, 176, p), mix(62, 104, p), mix(82, 72, p)]))
      pane(s, w * 0.09, h * 0.07, w * 0.3, h * 0.36, p)
      // somebody turns the lamp on
      g.fillStyle = '#2b2326'
      g.fillRect(w * 0.715, 0, 5, h * 0.12)
      poly(g, rgb([198, 84, 58], mix(0.6, 1, p)), [w * 0.68, h * 0.12, w * 0.755, h * 0.12, w * 0.81, h * 0.22, w * 0.625, h * 0.22])
      if (p > 0) poly(g, `rgb(255 224 160 / ${p * 0.2})`, [w * 0.63, h * 0.22, w * 0.805, h * 0.22, w * 1.05, h, w * 0.2, h])
      poly(g, rgb([mix(92, 150, p), mix(70, 74, p), mix(74, 52, p)]), [0, h * 0.64, w, h * 0.64, w, h, 0, h])
      const y = h * 0.9
      const u = w * 0.25
      glow(g, w * 0.5, h * 0.62, w * 0.5, [255, 206, 140], p * 0.5)
      bowl(g, w * 0.5, y, u, p, p, p > 0.5 ? 1 : 0)
      steam(s, w * 0.5, h * 0.52, u * 0.8, p)
      // the hands come in from the sides when somebody holds
      const near = s.hold ? 1 : s.calm ? 1 : span(s.p, 0, 0.12)
      for (const d of [-1, 1]) {
        g.save()
        g.translate(w * 0.5 + d * (u * (0.98 + 0.28 * (1 - near))), y - u * 0.4)
        g.scale(d, 1)
        const c = rgb([mix(150, 206, p), mix(112, 148, p), mix(104, 116, p)])
        const c2 = rgb([mix(126, 180, p), mix(90, 120, p), mix(86, 92, p)])
        poly(g, rgb([mix(70, 82, p), mix(88, 108, p), mix(112, 140, p)]), [u * 0.46, u * 0.02, u * 1.7, u * 0.34, u * 1.7, u * 0.98, u * 0.38, u * 0.5])
        g.lineCap = g.lineJoin = 'round'
        g.fillStyle = c
        g.beginPath()
        g.moveTo(u * 0.52, u * 0.04)
        g.bezierCurveTo(u * 0.3, -u * 0.12, u * 0.1, -u * 0.2, -u * 0.06, -u * 0.16)
        g.lineTo(-u * 0.26, u * 0.26)
        g.bezierCurveTo(-u * 0.04, u * 0.46, u * 0.2, u * 0.52, u * 0.46, u * 0.48)
        g.fill()
        // four fingers round the side, the thumb up by the rim
        for (let i = 0; i < 4; i++) {
          const fy = -u * 0.13 + i * u * 0.12
          g.strokeStyle = c2
          g.lineWidth = u * 0.128
          g.beginPath()
          g.moveTo(u * 0.06, fy + u * 0.02)
          g.lineTo(-u * (0.22 + i * 0.07), fy + u * 0.05)
          g.stroke()
          g.strokeStyle = c
          g.lineWidth = u * 0.108
          g.stroke()
        }
        g.strokeStyle = c
        g.lineWidth = u * 0.13
        g.beginPath()
        g.moveTo(u * 0.2, u * 0.02)
        g.quadraticCurveTo(u * 0.1, -u * 0.3, u * 0.02, -u * 0.4)
        g.stroke()
        g.restore()
      }
      g.save()
      g.globalAlpha = span(s.p, 0.6, 0.98)
      g.fillStyle = '#fff6e8'
      g.font = `600 ${h * 0.062}px 'Sofia Sans', sans-serif`
      g.textAlign = 'center'
      g.fillText(s.L === 'en' ? 'thinking of you' : 'pensando em você', w * 0.5, h * 0.53)
      g.restore()
    }
    dark(s, w * 0.5, h * 0.52, w * 0.88, 0.6)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 420, to: 760, q: 1.2, dur: 2, vol: 0.05, at: 3.8, attack: 0.8 })
    if (b === 2) note({ f: 2300, dur: 0.2, vol: 0.02, at: 0.5, attack: 0.002 }), note({ f: 1900, dur: 0.2, vol: 0.02, at: 6.4, attack: 0.002 })
    if (b === 3) note({ f: 392, dur: 2.6, vol: 0.03, type: 'triangle', at: 4.2, attack: 0.7 })
  },
  work: (p) => hush({ f: 360 + p * 300, q: 1.2, dur: 0.3, vol: 0.025, attack: 0.1 }),
}
