// The tape of SCP-1000: a cereal commercial of 1974, shot at night at the edge of some woods. From the article: the false
// tracks, the men paid to wear a suit. The commercial, the cereal and the last extra are ours. Your part is to find the
// zip. The dancer has one. Nothing on this tape says what the other one is.
import { hush, note } from '../../audio/sound'
import { photo } from '../pages/scp1000-photo'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

const path = (g: G, c: string, d: string) => {
  g.fillStyle = c
  g.fill(new Path2D(d))
}
/** A man in a hairy suit, 400 tall, his trainers at 0. */
const dancer = (g: G, x: number, y: number, u: number, t: number, back: boolean, calm: boolean) => {
  const beat = calm ? 0 : Math.sin(t * 5.2)
  g.save()
  g.translate(x, y - Math.abs(beat) * 9 * u)
  g.scale(u, u)
  g.rotate(beat * 0.055)
  const arm = (s: number, a: number) => {
    g.save()
    g.translate(s * 62, -262)
    g.rotate(a)
    path(g, '#6b4022', 'M-22 -8Q0 -24 22 -8L19 118Q0 134 -19 118z')
    oval(g, '#d59a6c', 0, 130, 15, 17)
    g.restore()
  }
  arm(-1, 2.3 + beat * 0.35)
  for (const s of [-1, 1]) {
    path(g, '#7a4a28', `M${s * 4} -130L${s * 66} -140L${s * 58} -20H${s * 12}z`)
    path(g, '#fffaf0', `M${s * 8} -24H${s * 60}L${s * 74} 0H${s * 6}z`)
    path(g, '#c9511f', `M${s * 26} -24h${s * 12}l${s * 8} 24h${-s * 12}z`)
  }
  path(g, '#7a4a28', 'M-70 -112Q-92 -270 -44 -296H44Q92 -270 70 -112Q0 -96 -70 -112z')
  arm(1, back ? -2.5 + beat * 0.35 : -0.55 + beat * 0.3)
  path(g, '#8f5a32', 'M-52 -300Q-58 -396 0 -398Q58 -396 52 -300Q0 -276 -52 -300z')
  g.strokeStyle = '#5c3619'
  g.lineWidth = 5
  g.lineCap = 'round'
  for (let i = 0; i < 26; i++) {
    const a = (rnd(i) - 0.5) * 116
    const b = -120 - rnd(i + 40) * 165
    g.beginPath()
    g.moveTo(a, b)
    g.lineTo(a + 3, b + 15)
    g.stroke()
  }
  if (back) {
    g.fillStyle = '#c9311f'
    g.fillRect(-10, -300, 20, 178)
    g.fillStyle = '#ffe08a'
    for (let i = 0; i < 22; i++) g.fillRect(i % 2 ? 0 : -8, -297 + i * 8, 8, 4.5)
    path(g, '#ffd35c', 'M-11 -306H11L7 -282H-7zM-6 -284H6L8 -258Q0 -250 -8 -258z')
  } else {
    oval(g, '#d59a6c', 0, -342, 33, 32)
    oval(g, '#2b1a12', -12, -350, 5)
    oval(g, '#2b1a12', 12, -350, 5)
    path(g, '#7a1f12', 'M-17 -334Q0 -310 17 -334z')
  }
  g.restore()
}
const cereal = (g: G, x: number, y: number, k: number, L: Shot['L']) => {
  g.save()
  g.translate(x, y)
  g.rotate(0.07)
  poly(g, '#c9311f', [-k * 0.36, -k * 0.5, k * 0.36, -k * 0.5, k * 0.36, k * 0.5, -k * 0.36, k * 0.5])
  poly(g, '#fff3d6', [-k * 0.36, -k * 0.5, k * 0.36, -k * 0.5, k * 0.36, -k * 0.2, -k * 0.36, -k * 0.2])
  g.fillStyle = '#c9311f'
  g.textAlign = 'center'
  g.font = `900 ${k * 0.13}px Archivo, sans-serif`
  g.fillText(L === 'en' ? 'BIG FLAKES' : 'PATINHA', 0, -k * 0.3, k * 0.64)
  oval(g, '#ffd76a', 0, k * 0.2, k * 0.14, k * 0.2)
  for (let i = 0; i < 5; i++) oval(g, '#ffd76a', (i - 2) * k * 0.07, -k * 0.05 + Math.abs(i - 1.5) * k * 0.012, k * 0.036)
  g.restore()
}
const sun = (s: Shot, x: number, y: number, r: number) => {
  const { g } = s
  const a = s.calm ? 0 : s.t * 0.16
  for (let i = 0; i < 9; i++) poly(g, '#e88b2e', [x, y, x + Math.cos(a + i * 0.698) * r, y + Math.sin(a + i * 0.698) * r, x + Math.cos(a + i * 0.698 + 0.349) * r, y + Math.sin(a + i * 0.698 + 0.349) * r])
}
/** The same set from further back: a painted board in front of real trees, at night. */
const outside = (s: Shot, back: boolean, z: number) => {
  const { g, w, h, t } = s
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#0d1826')
  sky.addColorStop(1, '#1c2f40')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  glow(g, w * 0.86, h * 0.3, h * 0.6, [150, 180, 200], 0.4)
  for (let i = 0; i < 13; i++) {
    const x = (i / 12) * w
    poly(g, i % 2 ? '#142333' : '#1b2d3f', [x - w * 0.012, 0, x + w * (0.01 + rnd(i) * 0.012), 0, x + w * 0.024, h * 0.86, x - w * 0.02, h * 0.86])
  }
  // somebody tall, standing among the trees. Never moves.
  g.save()
  g.translate(w * 0.86, h * 0.84)
  g.scale(h / 900, h / 900)
  g.fillStyle = '#0b131d'
  g.fill(new Path2D('M-92 0Q-104 -230 -96 -330Q-88 -396 -34 -410Q-32 -470 0 -486Q32 -470 34 -410Q88 -396 96 -330Q104 -230 92 0z'))
  g.strokeStyle = 'rgb(150 180 200 / 0.5)'
  g.lineWidth = 5
  g.stroke(new Path2D('M8 -484Q34 -466 36 -410Q88 -396 97 -330Q104 -230 94 0'))
  oval(g, 'rgb(190 212 226 / 0.75)', -12, -436, 4)
  oval(g, 'rgb(190 212 226 / 0.75)', 13, -436, 4)
  g.restore()
  poly(g, '#0c1521', [0, h * 0.83, w, h * 0.8, w, h, 0, h])
  // the set
  const x0 = w * mix(0.08, 0.1, z)
  const x1 = w * mix(0.66, 0.64, z)
  const y0 = h * 0.16
  const y1 = h * 0.86
  poly(g, '#5b3a22', [x0 - w * 0.012, y0 - h * 0.02, x1 + w * 0.012, y0 - h * 0.02, x1 + w * 0.03, h * 0.93, x1 + w * 0.012, h * 0.93, x1 + w * 0.012, y1, x0 - w * 0.012, y1])
  g.save()
  g.beginPath()
  g.rect(x0, y0, x1 - x0, y1 - y0)
  g.clip()
  g.fillStyle = '#f2b632'
  g.fillRect(x0, y0, x1 - x0, y1 - y0)
  sun(s, mix(x0, x1, 0.5), h * 0.52, w)
  g.restore()
  poly(g, '#c98a2c', [x0, y1, x1, y1, x1 + w * 0.05, h * 0.94, x0 - w * 0.05, h * 0.94])
  dancer(g, w * 0.4, h * 0.9, h / 720, t, back, s.calm)
  cereal(g, w * 0.19, h * 0.68, h * 0.34, s.L)
  // a lamp on a stand
  g.strokeStyle = '#0b0f16'
  g.lineWidth = h * 0.012
  g.beginPath()
  g.moveTo(w * 0.04, h)
  g.lineTo(w * 0.055, h * 0.28)
  g.stroke()
  poly(g, '#0b0f16', [w * 0.02, h * 0.17, w * 0.085, h * 0.2, w * 0.078, h * 0.31, w * 0.014, h * 0.29])
  glow(g, w * 0.088, h * 0.25, h * 0.5, [255, 226, 160], 0.4)
}

export const reel1000: Reel = {
  id: '1000',
  cls: 'Keter',
  route: '#/scp/1000',
  ink: '#a8763c',
  say: [
    [TX('A cereal commercial, 1974.', 'Um comercial de cereal, 1974.'), TX('The suit was rented by the day.', 'A fantasia era alugada por dia.')],
    [TX('Real evidence of SCP-1000 is collected.', 'As provas verdadeiras do SCP-1000 são recolhidas.'), TX('Sometimes a false one is left in its place.', 'No lugar delas às vezes fica uma falsa.')],
    [TX('The footprint is real.', 'A pegada é verdadeira.'), TX('The trainer was added on a Tuesday.', 'O tênis foi posto numa terça-feira.')],
    [TX('They shot it at night, at the edge of the woods.', 'Gravaram à noite, na beira do mato.'), TX('Two people were paid to appear. Count the cast.', 'Pagaram duas pessoas para aparecer. Conte o elenco.')],
  ],
  ask: TX('Find the zip', 'Ache o zíper'),
  way: 'find',
  spot: [0.4, 0.6],
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#f2b632')
      sun(s, w * 0.5, h * 0.56, w)
      dancer(g, w * mix(0.36, 0.4, ease(k)), h * 1.02, (h / 470) * mix(1, 1.08, ease(k)), t, false, s.calm)
      cereal(g, w * 0.73, h * 0.56, h * 0.62, s.L)
    } else if (b === 2) {
      const c = photo('cast')
      const z = mix(1.02, 1.16, ease(k))
      const q = Math.max(w / 1200, h / 900) * z
      g.drawImage(c, w * 0.5 - 1200 * q * 0.47, h * 0.5 - 900 * q * 0.5, 1200 * q, 900 * q)
      const hx = w * 0.5 - 1200 * q * 0.47 + 336 * q
      const hy = h * 0.5 - 900 * q * 0.5 + 440 * q
      const down = span(k, 0.34, 0.46)
      const off = span(k, 0.56, 0.72)
      if (down > 0.98) {
        g.strokeStyle = 'rgb(18 30 44 / 0.75)'
        g.lineWidth = 9 * q
        for (let i = 0; i < 8; i++) {
          g.beginPath()
          for (let j = 0; j < 5; j++) g.lineTo(hx + (i - 3.5) * 23 * q + (j % 2 ? 10 : 0) * q, hy + (j - 2) * 42 * q)
          g.stroke()
        }
      }
      // the sole of a trainer, held by the ankle
      const y = hy - (1 - down + off) * h * 0.9
      if (down > 0 && off < 1) {
        g.save()
        g.translate(hx, y)
        g.scale(q * 1.1, q * 1.1)
        path(g, '#e8e0c8', 'M-138 34Q-150 -20 -128 -72Q-108 -84 -82 -74Q-54 -40 -14 -46Q22 -8 86 6Q142 14 146 42V68H-138z')
        path(g, '#c9511f', 'M-70 36L-34 -34L-22 -30L-56 36zM-36 38L-4 -24L8 -16L-22 38zM-4 40L22 -8L34 -2L12 40z')
        path(g, '#3b2a22', 'M-142 46H146V74H-142z')
        path(g, '#4a5a7a', 'M-134 -70L-150 -700H-20L-74 -66z')
        g.restore()
      }
    } else if (b === 3) outside(s, k > 0.55, ease(k))
    else {
      outside(s, true, 1)
      const x = mix(s.hx * w, w * 0.4, s.p)
      const y = mix(s.hy * h, h * 0.6, s.p)
      dark(s, x, y, h * mix(0.42, 1.5, ease(s.p)), 0.8 * (1 - s.p * 0.85))
    }
  },
  hit(b) {
    if (b === 0 || b === 3) [392, 494, 587, 494, 659, 587].forEach((f, i) => note({ f: b ? f / 2 : f, type: 'triangle', dur: 0.16, vol: b ? 0.022 : 0.05, at: 0.2 + i * 0.19 }))
    if (b === 2) hush({ f: 480, to: 150, q: 0.7, dur: 0.3, vol: 0.16, at: 1.9 })
    if (b === 4) hush({ f: 1400, to: 3000, q: 3, dur: 0.3, vol: 0.06 })
  },
  work: (p) => hush({ f: mix(1300, 3200, p), q: 4, dur: 0.05, vol: 0.05 }),
}
