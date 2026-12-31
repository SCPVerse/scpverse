// The tape of SCP-500: one camera, one shelf, years of recording. Nobody is ever seen; the level of the jar goes down by
// itself between one cut and the next, and once it goes up. From the article: 54 down to 47, five taken and three given
// back, copies that work three times in ten. At the end the visitor holds the jar against the light.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const box = (g: G, c: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const tab = (g: G, x: number, y: number, r: number, a: number, dim = 1) => {
  oval(g, `rgb(${120 * dim} ${10 * dim} ${24 * dim})`, x, y + r * 0.1, r, r)
  oval(g, `rgb(${224 * dim} ${44 * dim} ${60 * dim})`, x, y, r * 0.94, r * 0.94)
  g.strokeStyle = `rgb(${128 * dim} ${8 * dim} ${22 * dim} / .8)`
  g.lineWidth = r * 0.16
  g.beginPath()
  g.moveTo(x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7)
  g.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7)
  g.stroke()
}
/** Where each pill lies in the jar: from the bottom up, in crooked rows of five. */
const heap = (i: number): [number, number] => {
  const k = Math.floor(i / 5)
  return [((i % 5) - 2) * 0.2 + (k % 2 ? 0.05 : -0.05) + (rnd(i) - 0.5) * 0.05, k * 0.078 + rnd(i + 40) * 0.02]
}
/** The jar from the front. x: its middle, y: its foot, h: its height. `see`: how much of the inside shows. */
const jar = (g: G, x: number, y: number, h: number, n: number, see: number, name = true) => {
  const w = h * 0.62
  const q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
  for (const [a, c] of [[0, '#9fb3ba'], [0.2, '#f6fafa'], [0.62, '#e3ebec'], [1, '#8fa5ad']] as const) q.addColorStop(a, c)
  oval(g, 'rgb(6 16 22 / .45)', x + w * 0.05, y, w * 0.6, h * 0.045)
  box(g, q, x - w / 2, y - h * 0.84, w, h * 0.84, h * 0.07)
  g.save()
  g.beginPath()
  g.roundRect(x - w / 2 + 2, y - h * 0.84, w - 4, h * 0.82, h * 0.06)
  g.clip()
  g.globalAlpha = see
  for (let i = 0; i < n; i++) {
    const [a, b] = heap(i)
    tab(g, x + a * w * 0.92, y - h * 0.085 - b * h * 0.9, h * 0.066, rnd(i + 7) * 6)
  }
  g.restore()
  const s = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0)
  for (const [a, c] of [[0, 'rgb(70 96 106 / .35)'], [0.16, 'rgb(255 255 255 / .55)'], [0.34, 'rgb(255 255 255 / 0)'], [0.8, 'rgb(255 255 255 / 0)'], [1, 'rgb(60 86 96 / .4)']] as const) s.addColorStop(a, c)
  box(g, s, x - w / 2, y - h * 0.84, w, h * 0.84, h * 0.07)
  box(g, '#e9f0f0', x - w * 0.47, y - h * 0.99, w * 0.94, h * 0.17, h * 0.03)
  g.fillStyle = 'rgb(60 86 96 / .3)'
  for (let i = 0; i < 19; i++) g.fillRect(x - w * 0.45 + (i * w * 0.9) / 18, y - h * 0.98, 1.4, h * 0.15)
  if (!name) return
  box(g, 'rgb(250 252 250 / .94)', x - w * 0.4, y - h * 0.45, w * 0.8, h * 0.2, 2)
  g.fillStyle = '#14303a'
  g.font = `800 ${h * 0.155}px 'Sofia Sans Extra Condensed', sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('SCP-500', x, y - h * 0.343)
}
/** The shelf the camera has looked at for years. `cold`: the light of the refrigerator. */
const shelf = (s: Shot, cold: number) => {
  const { g, w, h } = s
  fill(s, '#5f7a85')
  const q = g.createLinearGradient(0, 0, 0, h * 0.74)
  q.addColorStop(0, '#93abb3')
  q.addColorStop(1, '#c4d2d6')
  g.fillStyle = q
  g.fillRect(0, 0, w, h * 0.74)
  g.strokeStyle = 'rgb(70 96 106 / .3)'
  g.lineWidth = Math.max(1, w / 460)
  for (let i = 1; i < 5; i++) {
    g.beginPath()
    g.moveTo((w * i) / 5, 0)
    g.lineTo((w * i) / 5, h * 0.74)
    g.stroke()
  }
  poly(g, '#dbe5e7', [0, h * 0.74, w, h * 0.74, w, h * 0.84, 0, h * 0.84])
  poly(g, '#8aa0a8', [0, h * 0.84, w, h * 0.84, w, h * 0.88, 0, h * 0.88])
  poly(g, '#3f5964', [0, h * 0.88, w, h * 0.88, w, h, 0, h])
  glow(g, w * 0.5, h * 0.06, h * 0.9, [226, 244, 250], 0.42 * cold)
}
const grain = (s: Shot, a: number) => {
  for (let i = 0; i < 46; i++) {
    const f = s.calm ? i : i + Math.floor(s.t * 10) * 5
    s.g.fillStyle = `rgb(230 244 248 / ${a * rnd(f)})`
    s.g.fillRect(rnd(f + 3) * s.w, rnd(f + 9) * s.h, s.w * 0.01, 1.5)
  }
}
/** The years, in jumps, from fifty-four on, like the book of the page. It goes up where three came back. */
const CUTS = [54, 53, 52, 51, 46, 49, 47]
const at = (k: number) => CUTS[Math.min(CUTS.length - 1, Math.floor(k * CUTS.length))]
export const tape: Reel = {
  id: '500',
  cls: 'Safe',
  route: '/scp/500',
  ink: '#ff5468',
  say: [
    [TX('One camera, one shelf. It has been recording for years.', 'Uma câmera, uma prateleira. Ela grava há anos.'), TX('Watch the jar.', 'Olhe o pote.')],
    [TX('Red pills. One of them cures every disease a person has.', 'Comprimidos vermelhos. Um deles cura todas as doenças da pessoa.'), TX('All attempts to make more have failed.', 'Todas as tentativas de fabricar mais falharam.')],
    [TX('SCP-038 can copy them. A copy does not always cure.', 'O SCP-038 consegue copiar. A cópia nem sempre cura.'), TX('It works three times in ten, and less as it gets older.', 'Ela funciona três vezes em dez, e menos conforme envelhece.')],
    [TX('Every time one leaves, somebody writes down how many are left.', 'Cada vez que sai um, escrevem quantos sobraram.'), TX('Once, a project took five and gave three back.', 'Uma vez, um projeto levou cinco e devolveu três.')],
  ],
  ask: TX('Hold the jar up to the light', 'Segure o pote contra a luz'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      // the first years: a cut, a little less, a cut
      shelf(s, 1)
      const n = [54, 53, 52][Math.min(2, Math.floor(k * 3))]
      jar(g, w * 0.5, h * 0.79, h * 0.5, n, 0.5)
      grain(s, 0.16)
      return dark(s, w * 0.5, h * 0.5, w * 0.74, 0.66)
    }
    if (b === 2) {
      // ten copies, and the three that are worth something
      fill(s, '#c9d7da')
      box(g, '#eef4f4', w * 0.1, h * 0.14, w * 0.8, h * 0.6, 12)
      box(g, '#dbe6e8', w * 0.115, h * 0.165, w * 0.77, h * 0.55, 8)
      const told = span(k, 0.5, 0.72)
      const old = span(k, 0.78, 0.98)
      for (let i = 0; i < 10; i++) {
        const come = span(k, i * 0.03, i * 0.03 + 0.12)
        if (!come) continue
        const [x, y] = [w * (0.2 + (i % 5) * 0.15), h * (i < 5 ? 0.32 : 0.56)]
        const good = i === 1 || i === 5 || (i === 8 && old < 0.5)
        g.globalAlpha = come * (good ? 1 : 1 - told * 0.72)
        tab(g, x, y - (1 - come) * h * 0.06, h * 0.088, i * 1.9)
        g.globalAlpha = 1
      }
      return dark(s, w * 0.5, h * 0.44, w * 0.86, 0.5)
    }
    if (b === 3) {
      const n = at(k)
      shelf(s, 1)
      jar(g, w * 0.38, h * 0.79, h * 0.56, n, 0.62)
      // the page beside it: what was there before is struck out
      box(g, 'rgb(10 26 34 / .28)', w * 0.63 + 5, h * 0.17 + 7, w * 0.23, h * 0.5)
      box(g, '#f8faf7', w * 0.63, h * 0.17, w * 0.23, h * 0.5)
      const i = CUTS.indexOf(n)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (let j = Math.max(0, i - 2); j <= i; j++) {
        const y = h * (0.57 - (i - j) * 0.15)
        g.fillStyle = `rgb(23 66 122 / ${j === i ? 1 : 0.5})`
        g.font = `800 ${h * 0.14}px 'Sofia Sans Extra Condensed', sans-serif`
        g.fillText(String(CUTS[j]), w * 0.745, y)
        if (j < i) (g.fillStyle = 'rgb(20 48 58 / .7)'), g.fillRect(w * 0.695, y - h * 0.008, w * 0.1, h * 0.012)
      }
      // each cut is a breath of darkness, never a flash
      const q = (k * CUTS.length) % 1
      g.fillStyle = `rgb(8 20 28 / ${0.5 * (1 - ease(q / 0.28))})`
      g.fillRect(0, 0, w, h)
      grain(s, 0.14)
      return dark(s, w * 0.5, h * 0.5, w * 0.8, 0.6)
    }
    // in the hand, against the lamp: the plastic lets the light through and the pills can be seen one by one
    const up = ease(s.p)
    fill(s, '#1a3038')
    glow(g, w * 0.5, h * 0.3, h * mix(0.4, 1.15, up), [214, 240, 248], mix(0.12, 0.85, up))
    oval(g, `rgb(236 250 252 / ${mix(0.1, 0.95, up)})`, w * 0.5, h * 0.26, h * 0.3)
    const y = h * mix(1.16, 0.93, up)
    jar(g, w * 0.5, y, h * 0.86, 47, mix(0.06, 0.96, up), up < 0.5)
    g.fillStyle = `rgb(10 24 32 / ${0.7 * (1 - up)})`
    g.fillRect(0, 0, w, h)
  },
  hit: (b) => {
    const tap = (a: number, v = 1) => (note({ f: 1500 + rnd(a * 9) * 700, to: 900, type: 'triangle', dur: 0.03, vol: 0.06 * v, at: a }), hush({ f: 3000, q: 2, dur: 0.02, vol: 0.09 * v, at: a }))
    if (b === 0) hush({ f: 170, q: 0.6, dur: 3, vol: 0.05, attack: 0.6 })
    if (b === 2) for (let i = 0; i < 10; i++) tap(0.1 + i * 0.16)
    if (b === 3) for (let i = 0; i < 4; i++) tap(0.2 + i * 0.07, 1.2)
  },
  work: (p) => (note({ f: 1300 + p * 900, to: 900, type: 'triangle', dur: 0.03, vol: 0.05 }), hush({ f: 3200, q: 2, dur: 0.02, vol: 0.07 })),
}
