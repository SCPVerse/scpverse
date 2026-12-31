// The tape of SCP-3355: a depot camera, two belts, and a box that changes its mind at two in the morning. From the
// article: diverted parcels, the shelter under the base, the single order, and a committee in a hurry. The camera is ours.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const INK = '#17264d'
const box = (g: G, c: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, Math.max(0, w), Math.max(0, h), r)
  g.fill()
}
const write = (g: G, t: string, x: number, y: number, px: number, c = INK, w = 800, fam = 'Archivo') => {
  g.fillStyle = c
  g.font = `${w} ${px}px ${fam}, sans-serif`
  g.textBaseline = 'alphabetic'
  g.fillText(t, x, y)
}
/** A label, w wide. 0,0 is its top left corner. */
const label = (g: G, x: number, y: number, w: number, a: string, b: string, paper = '#fbfcfa') => {
  const h = w * 0.44
  box(g, 'rgb(20 14 6 / 0.35)', x + w * 0.012, y + w * 0.018, w, h)
  box(g, paper, x, y, w, h)
  write(g, a, x + w * 0.06, y + h * 0.4, w * 0.105)
  write(g, b, x + w * 0.06, y + h * 0.8, w * 0.088, INK, 600)
  for (let i = 0; i < 9; i++) box(g, INK, x + w * (0.7 + i * 0.026), y + h * 0.56, w * (i % 3 ? 0.007 : 0.014), h * 0.3)
}
/** A kraft box from above, middle at x, y. */
const parcel = (g: G, x: number, y: number, w: number, h: number, tag = true) => {
  box(g, 'rgb(10 12 24 / 0.42)', x - w / 2 + w * 0.05, y - h / 2 + h * 0.1, w, h, 3)
  box(g, '#b0834f', x - w / 2, y - h / 2, w, h, 3)
  box(g, '#cda270', x - w / 2 + w * 0.025, y - h / 2 + h * 0.03, w * 0.95, h * 0.93, 2)
  box(g, '#e6cfa4', x - w * 0.055, y - h / 2, w * 0.11, h)
  if (tag) {
    box(g, '#fbfcfa', x + w * 0.09, y + h * 0.04, w * 0.33, h * 0.32)
    box(g, INK, x + w * 0.12, y + h * 0.1, w * 0.2, h * 0.05)
    box(g, INK, x + w * 0.12, y + h * 0.2, w * 0.12, h * 0.04)
  }
}
const belt = (g: G, y: number, h: number, w: number, move: number) => {
  box(g, '#3a4650', 0, y - h / 2, w, h)
  box(g, '#7d8c96', 0, y - h / 2, w, h * 0.06)
  box(g, '#7d8c96', 0, y + h * 0.44, w, h * 0.06)
  const st = w / 13
  for (let i = -1; i < 14; i++) box(g, '#46535e', i * st + (((move % st) + st) % st), y - h * 0.42, w * 0.006, h * 0.84)
}
/** Dates and times of the camera, as on any depot recording. */
const stamp = (s: Shot, a: string, b: string) => {
  const { g, w, h } = s
  write(g, a, w * 0.06, h * 0.12, h * 0.05, '#eef4f6', 500, 'Martian Mono')
  g.textAlign = 'right'
  write(g, b, w * 0.94, h * 0.12, h * 0.05, '#eef4f6', 500, 'Martian Mono')
  g.textAlign = 'left'
}
const ORDER = { en: 'look after the city', 'pt-BR': 'cuide da cidade' }
const A = { en: ['16 Cedar St', '1190 Cedar St'], 'pt-BR': ['Rua Cedro, 16', 'Rua Cedro, 1190'] }
export const tape: Reel = {
  id: '3355',
  cls: 'Safe',
  route: '/scp/3355',
  ink: '#caa06a',
  say: [
    [TX('Depot camera, two in the morning.', 'Câmera do depósito, duas da manhã.'), TX('Watch the third box.', 'Olhe a terceira caixa.')],
    [TX('An army computer from 1987, forgotten in a shelter.', 'Um computador do exército, de 1987, esquecido num abrigo.'), TX('An engineer left it switched on, with one order.', 'Um engenheiro o deixou ligado, com uma ordem só.')],
    [TX('It cannot put out fires or heal anyone.', 'Ele não apaga incêndio nem cura ninguém.'), TX('It can send boxes to the wrong address. The right one.', 'Ele manda caixas para o endereço errado. O certo.')],
    [TX('The Foundation votes on it every two years.', 'A Fundação vota sobre isso de dois em dois anos.'), TX('The last vote took forty seconds. Nothing changed.', 'A última votação levou quarenta segundos. Nada mudou.')],
  ],
  ask: TX('Rub off the top label', 'Raspe a etiqueta de cima'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#8d9aa0')
      for (let i = 0; i < 40; i++) box(g, 'rgb(60 74 84 / 0.25)', rnd(i) * w, rnd(i + 9) * h, w * 0.02, h * 0.006)
      const run = s.calm ? Math.floor(t * 1.5) * w * 0.05 : t * w * 0.085
      belt(g, h * 0.38, h * 0.27, w, run)
      belt(g, h * 0.74, h * 0.27, w, run)
      const go = span(k, 0.46, 0.72)
      for (let i = 0; i < 9; i++) {
        const x = i * w * 0.235 + run - w * 0.92
        if (x < -w * 0.2 || x > w * 1.2) continue
        // the third one has other plans
        const mine = i === 4
        parcel(g, x, h * (mine ? mix(0.38, 0.74, go) : 0.38), w * 0.145 * (mine ? 1 + Math.sin(go * Math.PI) * 0.07 : 1), h * 0.19)
        if (i % 3 === 1 && !mine) parcel(g, x + w * 0.02, h * 0.74, w * 0.12, h * 0.17)
      }
      stamp(s, 'CAM 04', `02:14:${String(8 + Math.floor(t)).padStart(2, '0')}`)
    } else if (b === 2) {
      // the shelter: concrete, one lit screen, and somebody hung a paper garland
      fill(s, '#4c5863')
      box(g, '#56636e', 0, h * 0.08, w, h * 0.7)
      box(g, '#333d47', 0, h * 0.78, w, h * 0.3)
      for (let i = 1; i < 5; i++) box(g, '#46525d', (w * i) / 5, h * 0.08, 3, h * 0.7)
      const x = w * 0.17
      const cw = w * 0.66
      box(g, '#7f8e98', x, h * 0.12, cw, h * 0.72)
      box(g, '#a9b6bd', x, h * 0.12, cw, h * 0.02)
      for (let i = 0; i < 4; i++) for (const c of [0.025, 0.855]) box(g, '#5c6b76', x + cw * c, h * (0.24 + i * 0.13), cw * 0.12, h * 0.09), box(g, Math.sin(t * 2.3 + i * 2 + c * 9) > 0.2 || s.calm ? '#dfe7ea' : '#44515c', x + cw * (c + 0.02), h * (0.295 + i * 0.13), cw * 0.026, h * 0.014)
      box(g, '#c9d2d5', x + cw * 0.16, h * 0.2, cw * 0.68, h * 0.42, 10)
      box(g, '#dfe7ea', x + cw * 0.19, h * 0.235, cw * 0.62, h * 0.33, 6)
      glow(g, w * 0.5, h * 0.4, h * 0.75, [223, 231, 234], 0.3)
      const o = ORDER[s.L]
      write(g, o.slice(0, Math.floor(o.length * Math.min(1, k * 3.4))), x + cw * 0.22, h * 0.34, cw * 0.05, INK, 700, 'Martian Mono')
      const go = s.L === 'en' ? ['fire brigade: refused', 'hospital: refused', 'delivery routes: ok'] : ['bombeiros: recusado', 'hospital: recusado', 'entregas: ok']
      go.forEach((q, i) => k > 0.36 + i * 0.13 && write(g, q, x + cw * 0.22, h * (0.41 + i * 0.056), cw * 0.041, INK, i === 2 ? 700 : 400, 'Martian Mono'))
      g.strokeStyle = '#e8d3a8'
      g.lineWidth = 4
      for (let i = 0; i < 4; i++) {
        g.beginPath()
        g.moveTo((w * i) / 4, h * 0.1)
        g.quadraticCurveTo((w * (i + 0.5)) / 4, h * 0.2, (w * (i + 1)) / 4, h * 0.1)
        g.stroke()
        for (let j = 1; j < 5; j++) {
          const q = j / 5
          const px = (w * (i + q)) / 4
          const py = h * (0.1 + 0.2 * q * (1 - q))
          poly(g, j % 2 ? '#f4efdf' : '#cda270', [px - 13, py, px + 13, py, px, py + 26])
        }
      }
    } else if (b === 3) {
      // a long table from above. Eight folders, forty seconds, and the chairs are empty again
      fill(s, '#c3ccce')
      box(g, 'rgb(20 26 44 / 0.3)', w * 0.13, h * 0.27, w * 0.77, h * 0.5, 14)
      box(g, '#a97f4d', w * 0.12, h * 0.23, w * 0.77, h * 0.5, 14)
      box(g, '#b88e5b', w * 0.13, h * 0.245, w * 0.75, h * 0.47, 10)
      for (let i = 0; i < 8; i++) {
        const top = i < 4
        const x = w * (0.215 + (i % 4) * 0.19)
        const gone = span(k, 0.6 + rnd(i) * 0.14, 0.74 + rnd(i + 3) * 0.16)
        const up = span(k, 0.2 + rnd(i + 5) * 0.05, 0.3 + rnd(i + 5) * 0.05) * (1 - span(k, 0.52, 0.6))
        const y = h * (top ? 0.16 : 0.83) + (top ? -1 : 1) * gone * h * 0.42
        box(g, '#6f7d86', x - w * 0.045, h * (top ? 0.08 : 0.79) + (top ? -1 : 1) * gone * h * 0.05, w * 0.09, h * 0.12, 9)
        // the folder stays on the table
        box(g, ['#2c3f6b', '#cda270'][i % 2], x - w * 0.045, h * (top ? 0.27 : 0.56), w * 0.09, h * 0.12, 2)
        box(g, '#fbfcfa', x - w * 0.036, h * (top ? 0.285 : 0.575), w * 0.066, h * 0.085)
        const coat = ['#f4f6f5', '#2c3f6b', '#8b99a3', '#5b6d86'][i % 4]
        const dir = top ? 1 : -1
        g.save()
        g.translate(x, y)
        g.strokeStyle = coat
        g.lineCap = 'round'
        g.lineWidth = w * 0.022
        g.beginPath()
        g.moveTo(w * 0.036, 0)
        g.lineTo(w * mix(0.03, 0.05, up), dir * h * mix(0.07, 0.17, up))
        g.stroke()
        oval(g, ['#b98660', '#efc9a8', '#6b4027', '#c98a62'][(i + 1) % 4], w * mix(0.03, 0.05, up), dir * h * mix(0.085, 0.2, up), w * mix(0.012, 0.017, up))
        oval(g, coat, 0, 0, w * 0.05, h * 0.045)
        oval(g, ['#3b2a22', '#1d1512', '#a8a197', '#7b3b1c'][(i * 3) % 4], 0, 0, w * 0.021, h * 0.032)
        g.restore()
      }
      const sec = Math.round(40 * Math.min(1, k / 0.62))
      write(g, 'ITEM 3', w * 0.17, h * 0.505, h * 0.06, INK, 700, 'Martian Mono')
      write(g, `00:${String(sec).padStart(2, '0')}`, w * 0.67, h * 0.505, h * 0.06, INK, 700, 'Martian Mono')
    } else {
      fill(s, '#5d6c77')
      for (let i = 0; i < 9; i++) box(g, '#52606b', w * i * 0.125, 0, w * 0.006, h)
      box(g, 'rgb(10 12 24 / 0.45)', w * 0.12, h * 0.16, w * 0.82, h * 0.84, 6)
      box(g, '#cda270', w * 0.08, h * 0.1, w * 0.82, h * 0.84, 5)
      box(g, '#dcb789', w * 0.08, h * 0.1, w * 0.82, h * 0.025)
      box(g, '#e6cfa4', w * 0.08, h * 0.76, w * 0.82, h * 0.08)
      for (let i = 0; i < 46; i++) box(g, 'rgb(140 100 56 / 0.35)', w * (0.1 + rnd(i) * 0.77), h * (0.12 + rnd(i + 60) * 0.78), 4 + rnd(i) * 9, 2)
      const lx = w * 0.18
      const ly = h * 0.26
      const lw = w * 0.62
      const lh = lw * 0.44
      const names = A[s.L]
      label(g, lx, ly, lw, names[1], 'St. Nick', '#fdf6e4')
      // the one on top comes off in strips, first where the hand has been
      g.save()
      g.beginPath()
      const n = 30
      for (let i = 0; i < n; i++) {
        const cut = ease(s.p * 1.5 - rnd(i * 3 + 1) * 0.5)
        const y0 = ly - h * 0.012 + (lh * 1.05 * i) / n
        const from = rnd(i + 14) * 0.5
        g.rect(lx - w * 0.014, y0, lw * 1.03 * from * (1 - cut), (lh * 1.06) / n + 0.6)
        g.rect(lx - w * 0.014 + lw * 1.03 * mix(from, 1, cut), y0, lw * 1.03 * (1 - from) * (1 - cut), (lh * 1.06) / n + 0.6)
      }
      g.clip()
      g.translate(-w * 0.014, -h * 0.012)
      label(g, lx, ly, lw * 1.02, names[0], s.L === 'en' ? '11.0 kg' : '11,0 kg')
      g.restore()
      for (let i = 0; i < s.p * 40; i++) {
        const q = rnd(i + 80)
        g.save()
        g.translate(w * (0.2 + rnd(i) * 0.6), h * (0.66 + q * 0.26))
        g.rotate(rnd(i + 4) * 6)
        box(g, '#f3f5f2', 0, 0, w * (0.008 + q * 0.02), h * 0.011, 2)
        g.restore()
      }
      if (s.p < 1 && s.hx > 0) {
        // a thumb nail is enough
        g.save()
        g.translate(s.hx * w, s.hy * h)
        g.rotate(-0.5)
        box(g, 'rgb(20 14 6 / 0.3)', -w * 0.02, -h * 0.01, w * 0.085, h * 1.3, w * 0.04)
        box(g, '#b98660', -w * 0.034, -h * 0.026, w * 0.08, h * 1.3, w * 0.04)
        box(g, '#e9c3a4', -w * 0.02, -h * 0.02, w * 0.052, h * 0.085, w * 0.025)
        g.restore()
      }
    }
    if (b === 0) dark(s, w * 0.5, h * 0.52, w * 0.8, 0.6)
    else if (b !== 4) dark(s, w * 0.5, h * 0.45, w * 0.86, b === 2 ? 0.72 : 0.42)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 260, q: 0.7, dur: 6, vol: 0.05, attack: 0.6 }), note({ f: 58, type: 'sawtooth', dur: 6, vol: 0.018, attack: 0.6 }), sfx('impacto', { vol: 0.16, at: 3.4 })
    if (b === 2) {
      for (let i = 0; i < 26; i++) hush({ f: 1500 + rnd(i) * 1500, q: 3.5, dur: 0.03, vol: 0.05, at: 0.2 + i * 0.11 + rnd(i + 3) * 0.05 })
      note({ f: 392, dur: 0.18, vol: 0.05, at: 4.4 })
      note({ f: 587, dur: 0.5, vol: 0.05, at: 4.56 })
    }
    if (b === 3) for (let i = 0; i < 4; i++) sfx('cadeira', { vol: 0.26, at: 3.9 + i * 0.25, pan: (i % 2) - 0.5 })
  },
  work: () => hush({ f: 2300, to: 1700, q: 0.9, dur: 0.08, vol: 0.06 }),
}
