// The tape of SCP-1230: one sentence, the old man who builds what you dream, and the weeks when every page was wet.
// The paper pieces are the page's own.
import { hush, note } from '../../audio/sound'
import * as A from '../pages/scp1230-art'
import { pic } from './reel-5000'
import { ease, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

const art = (f: () => A.Art) => {
  const a = f()
  return { w: a.w, h: a.h, p: pic(() => a.s, a.w, a.h, 1.5) }
}
type Cut = ReturnType<typeof art>
const cuts = {
  keeper: art(A.keeper), hero: art(() => A.heroArt([1, 0, 0])), tower: art(A.tower), tree: art(() => A.tree()), dragon: art(() => A.dragon(1, 1)), volcano: art(() => A.volcano()),
  hills: art(() => A.hills(1140, 230, A.K.leaf, A.K.deep, 3)), far: art(() => A.hills(1120, 330, '#9fcf8a', '#ffffff', 7)),
}
/** A paper piece standing with its feet at x, y. `up` 0..1 is how far it has unfolded. */
const stand = (g: CanvasRenderingContext2D, c: Cut, x: number, y: number, k: number, up = 1) => {
  if (up <= 0) return
  const h = c.h * k * ease(up) * (1 + Math.sin(Math.min(1, up) * Math.PI) * 0.08)
  c.p(g, x - (c.w * k) / 2, y - h, c.w * k, h)
}
const library = pic(() => A.library, 1600, 900, 1)
const shelves = (s: Shot) => {
  library(s.g, -160, 0, 1280, s.h)
  s.g.fillStyle = 'rgb(20 10 6 / 0.34)'
  s.g.fillRect(0, 0, s.w, s.h)
}
const SERIF = "'Palatino Linotype', Palatino, 'Book Antiqua', 'EB Garamond', Georgia, serif"
/** The open book, seen a little from above. */
const open = (s: Shot, y: number, H: number, page: string) => {
  const { g, w } = s
  poly(g, '#1f5a3a', [70, y + H + 18, 130, y - 12, w - 130, y - 12, w - 70, y + H + 18])
  poly(g, page, [146, y, w - 146, y, w - 92, y + H, 92, y + H])
  const q = g.createLinearGradient(w / 2 - 60, 0, w / 2 + 60, 0)
  q.addColorStop(0, 'rgb(120 90 40 / 0)')
  q.addColorStop(0.5, 'rgb(120 90 40 / 0.4)')
  q.addColorStop(1, 'rgb(120 90 40 / 0)')
  g.fillStyle = q
  g.fillRect(w / 2 - 60, y, 120, H)
}
const line = (s: Shot, x: number, y: number, size: number, a: number) => {
  s.g.globalAlpha = a
  s.g.fillStyle = '#2c2433'
  s.g.textAlign = 'center'
  s.g.font = `400 ${size}px ${SERIF}`
  s.g.fillText(s.L === 'en' ? 'A hero is born' : 'Nasce um herói', x, y)
  s.g.globalAlpha = 1
}
const SKY = [[140, 207, 228], [240, 176, 140], [58, 66, 118], [240, 190, 150]]

export const reel1230: Reel = {
  id: '1230',
  cls: 'Safe',
  route: '/scp/1230',
  ink: '#2f8a4c',
  say: [
    [TX('There is one sentence in this book.', 'Este livro tem uma frase só.'), TX('Read it before you go to sleep.', 'Leia antes de dormir.')],
    [TX('Whoever reads it dreams an adventure, and is the hero of it.', 'Quem lê sonha com uma aventura em que é o herói.'), TX('An old man in a green cloak makes it up as you go.', 'Um velho de capa verde vai inventando tudo na hora.')],
    [TX('All he wants is for you to enjoy it.', 'Ele só quer que você se divirta.'), TX('In there, one day can last two hundred years.', 'Lá dentro, um dia pode durar duzentos anos.')],
    [TX('One reader stayed that long, and did not want to leave.', 'Um leitor ficou esse tempo todo e não queria voltar.'), TX('For weeks the pages were wet. They all said sorry.', 'Por semanas as páginas ficaram molhadas, pedindo desculpa.')],
  ],
  ask: TX('Dry the pages', 'Seque as páginas'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    const c = cuts
    if (b === 0) {
      shelves(s)
      const o = span(k, 0.2, 0.42)
      if (o < 0.5) {
        const f = 1 - o * 2
        g.save()
        g.translate(w * 0.5, 0)
        poly(g, '#0f3320', [-196, 616, -166, 160, 178, 160, 216, 616])
        poly(g, '#fffaeb', [-176, 604, -150, 172, 168, 172, 204, 604])
        poly(g, '#1f6a42', [-184, 606, -156, 160, mix(-156, 170, f), 160 - (1 - f) * 60, mix(-184, 206, f), 606 + (1 - f) * 24])
        g.restore()
        return glow(g, w * 0.5, h * 0.4, 380, [255, 224, 160], 0.16)
      }
      g.save()
      g.globalAlpha = span(o, 0.5, 0.75)
      open(s, 190, 400, '#fffaeb')
      g.restore()
      line(s, w * 0.675, 400, 42, span(k, 0.44, 0.56))
      // the eyes get heavy
      const z = span(k, 0.76, 1) * 0.5
      g.fillStyle = '#1a1420'
      g.fillRect(0, 0, w, h * z)
      g.fillRect(0, h * (1 - z), w, h * z)
      return
    }
    if (b === 2) {
      // years go by over the same page: the sky turns, and there is always one more tower
      const y = span(k, 0.42, 1) * 3
      const i = Math.min(2, Math.floor(y))
      g.fillStyle = rgb(SKY[i].map((v, q) => Math.round(mix(v, SKY[i + 1][q], ease(y - i)))))
      g.fillRect(0, 0, w, h)
      stand(g, c.far, w * 0.5, h * 0.66, 0.95, span(k, 0, 0.08))
      stand(g, c.hills, w * 0.5, h * 0.7, 0.95, span(k, 0.03, 0.12))
      stand(g, c.volcano, w * 0.16, h * 0.71, 0.62, span(k, 0.1, 0.18))
      for (let q = 0; q < 6; q++) stand(g, c.tower, w * (0.38 + [0, 0.3, 0.12, 0.42, 0.21, 0.53][q]), h * 0.71, 0.5 + (q % 3) * 0.1, span(k, q ? 0.42 + q * 0.09 : 0.16, q ? 0.5 + q * 0.09 : 0.24))
      g.fillStyle = '#fffaeb'
      g.fillRect(0, h * 0.7 - 6, w, 6)
      g.fillStyle = '#6dab5a'
      g.fillRect(0, h * 0.7, w, h * 0.3)
      stand(g, c.tree, w * 0.08, h * 0.86, 0.9, span(k, 0.14, 0.22))
      stand(g, c.dragon, w * 0.84, h * 0.88, 0.72, span(k, 0.24, 0.33))
      const j = s.calm ? 0 : Math.abs(Math.sin(t * 2.4)) * 7
      stand(g, c.hero, w * 0.4, h * 0.95 - j, 0.82, span(k, 0.06, 0.14))
      stand(g, c.keeper, w * 0.6, h * 0.95, 0.96, span(k, 0.08, 0.17))
      g.fillStyle = `rgb(24 20 52 / ${0.34 * Math.max(0, 1 - Math.abs(y - 2))})`
      g.fillRect(0, 0, w, h)
      return
    }
    if (b === 3) {
      g.fillStyle = '#14111f'
      g.fillRect(0, 0, w, h)
      const down = span(k, 0.08, 0.4)
      if (down < 1) {
        g.fillStyle = rgb(SKY[0], 1 - down * 0.6, 1 - down)
        g.fillRect(0, 0, w, h)
        for (let q = 0; q < 6; q++) stand(g, c.tower, w * (0.14 + q * 0.145), h * 0.84, 0.9, 1 - span(k, 0.06 + q * 0.035, 0.2 + q * 0.035))
        stand(g, c.hero, w * 0.5, h * 0.94, 1, 1 - span(k, 0.3, 0.4))
      }
      const on = span(k, 0.38, 0.5)
      if (!on) return
      // he could think of nothing to build: a lamp, and the dark round it
      g.save()
      g.globalAlpha = on
      const x = w * 0.5
      const y = h * 0.86
      poly(g, 'rgb(255 222 150 / 0.16)', [x + 62, 156, x + 108, 156, x + 270, y, x - 190, y])
      g.fillStyle = '#39334d'
      g.fillRect(x + 152, 120, 12, y - 120)
      g.fillRect(x + 74, 116, 90, 12)
      poly(g, '#ffe2a0', [x + 66, 128, x + 104, 128, x + 116, 156, x + 54, 156])
      oval(g, '#2c3f5c', x, y + 6, 240, 34)
      oval(g, '#41597c', x - 6, y + 4, 190, 24)
      stand(g, c.keeper, x - 10, y + 10, 1.3)
      for (let q = 0; q < 14; q++) {
        const f = s.calm ? rnd(q) : (rnd(q) + t * (0.5 + rnd(q + 3) * 0.3)) % 1
        g.strokeStyle = `rgb(150 190 224 / ${0.85 * (1 - f)})`
        g.lineWidth = 4
        g.beginPath()
        const px = x - 90 + rnd(q + 8) * 170
        g.moveTo(px, y - 190 + f * 180)
        g.lineTo(px, y - 174 + f * 180)
        g.stroke()
      }
      g.restore()
      return
    }
    // yours: the water leaves the paper as it is rubbed, and the sentence is under it
    shelves(s)
    const wet = [198, 210, 206]
    open(s, 130, 470, rgb([255, 250, 235].map((v, q) => Math.round(mix(wet[q], v, ease(s.p))))))
    g.save()
    g.beginPath()
    g.moveTo(146, 130)
    g.lineTo(w - 146, 130)
    g.lineTo(w - 92, 600)
    g.lineTo(92, 600)
    g.clip()
    g.fillStyle = `rgb(52 72 92 / ${0.8 * (1 - span(s.p, 0.1, 0.8))})`
    g.textAlign = 'left'
    g.font = `italic 400 27px ${SERIF}`
    const sorry = s.L === 'en' ? 'I am sorry.' : 'Me desculpe.'
    for (let j = 0; j < 9; j++) for (const x of [158, 322, 510, 674]) g.fillText(sorry, x - (x < 480 ? 5 : -2) * j, 184 + j * 49)
    for (let i = 0; i < 26; i++) {
      const go = 1 - span(s.p, rnd(i) * 0.6, 0.35 + rnd(i) * 0.6)
      if (!go) continue
      const x = 130 + rnd(i + 20) * (w - 260)
      const y = 160 + rnd(i + 40) * 410
      const r = (30 + rnd(i + 60) * 62) * (0.4 + go * 0.6)
      oval(g, `rgb(96 128 146 / ${0.26 * go})`, x, y, r, r * 0.7, rnd(i) * 3)
      g.strokeStyle = `rgb(70 100 120 / ${0.3 * go})`
      g.lineWidth = 3
      g.stroke()
      oval(g, `rgb(255 255 255 / ${0.5 * go})`, x - r * 0.35, y - r * 0.28, r * 0.13, r * 0.07, -0.5)
    }
    g.restore()
    line(s, w * 0.675, 370, 42, span(s.p, 0.58, 0.74))
    if (s.hold && s.p < 1) glow(g, s.hx * w, s.hy * h, 120, [255, 244, 210], 0.35)
  },
  hit: (b) => {
    if (b === 0) hush({ f: 700, to: 1800, q: 0.8, dur: 0.6, vol: 0.09, at: 1.4 })
    if (b === 2) [0, 2, 4, 7, 9, 12, 16].forEach((n, i) => {
      hush({ f: 1700 + i * 200, q: 1.4, dur: 0.09, vol: 0.08, at: 0.2 + i * 0.32 })
      note({ f: 392 * 2 ** (n / 12), dur: 0.4, vol: 0.03, type: 'triangle', at: 0.2 + i * 0.32 })
    })
    if (b === 3) for (let i = 0; i < 9; i++) note({ f: 1100 + rnd(i) * 700, to: 620, dur: 0.08, vol: 0.03, at: 3.6 + i * 0.5 })
  },
  work: (p) => hush({ f: 1300 + p * 1600, q: 1.2, dur: 0.08, vol: 0.09 }),
}
