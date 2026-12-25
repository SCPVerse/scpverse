// The tape of SCP-978: the first afternoon of tests, the smiles on one side and what came out on the other. Your part is to
// hold a picture until it develops. It is the finch’s, and by the time it is ready there is hardly any finch in it.
import { hush, note } from '../../audio/sound'
import * as A from '../pages/scp978-art'
import { dark, ease, fill, mix, oval, span, TX, type Reel, type Shot } from './kit'

const kept = new Map<string, HTMLImageElement>()
/** A piece of the page’s own drawing, ready for the canvas once the browser has read it. */
const pic = (id: string, view: string, body: () => string) => {
  let i = kept.get(id)
  if (!i) {
    const [, , w, h] = view.split(' ').map(Number)
    i = new Image()
    i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${Math.round(w * 1.6)}" height="${Math.round(h * 1.6)}">${body()}</svg>`)}`
    kept.set(id, i)
  }
  return i
}
type M = A.Mood
const live = (o: M, l: M, t: M = 'idle', n: M = 'idle') => () => A.room(false) + (['b', 't', 'n', 'o', 'l'] as const).map((w) => A.one(w, { mood: { t, n, b: 'idle', o, l }, cup: 'hand' })).join('')
const at = (s: Shot, i: HTMLImageElement, x: number, y: number, w: number, h: number, a = 1) => {
  if (!i.complete || !i.naturalWidth || a <= 0) return
  s.g.globalAlpha = a
  s.g.drawImage(i, x, y, w, h)
  s.g.globalAlpha = 1
}
const PRINTS = {
  o: { cx: 890, cy: 500, key: 'o', glad: {}, cup: 'hand' },
  b: { cx: 670, cy: 486, key: 'b', glad: {}, cup: 'hand' },
  n: { cx: 440, cy: 456, key: 'n', glad: {}, cup: 'hand' },
} satisfies Record<string, A.Print>
/** An instant photo. `a`: the furniture has come up; `b`: and whoever is in it. */
const photo = (s: Shot, id: keyof typeof PRINTS, x: number, y: number, q: number, turn: number, a: number, b: number) => {
  const { g } = s
  const o = PRINTS[id]
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.fillStyle = 'rgb(20 18 34 / 0.3)'
  g.fillRect(-q * 0.56 + q * 0.02, -q * 0.56 + q * 0.04, q * 1.12, q * 1.28)
  g.fillStyle = '#fffdf6'
  g.fillRect(-q * 0.56, -q * 0.56, q * 1.12, q * 1.28)
  g.fillStyle = '#aeb8b4'
  g.fillRect(-q / 2, -q / 2, q, q)
  at(s, pic(`${id}a`, A.crop(o), () => A.print(o).back), -q / 2, -q / 2, q, q, a)
  at(s, pic(`${id}b`, A.crop(o), () => A.print(o).front), -q / 2, -q / 2, q, q, b)
  g.restore()
}
/** The back of one, black and saying nothing. */
const back = (s: Shot, x: number, y: number, q: number, turn: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.fillStyle = 'rgb(20 18 34 / 0.3)'
  g.fillRect(-q * 0.54, -q * 0.52, q * 1.12, q * 1.28)
  g.fillStyle = '#fffdf6'
  g.fillRect(-q * 0.56, -q * 0.56, q * 1.12, q * 1.28)
  g.fillStyle = '#15131f'
  g.fillRect(-q * 0.53, -q * 0.53, q * 1.06, q * 1.22)
  g.fillStyle = '#262336'
  g.fillRect(-q * 0.4, q * 0.36, q * 0.8, q * 0.1)
  g.restore()
}
const cover = (s: Shot, i: HTMLImageElement, zoom: number, dx = 0) => {
  const k = Math.max(s.w / 640, s.h / 360) * zoom
  at(s, i, s.w / 2 - 320 * k + dx * s.w, s.h / 2 - 180 * k, 640 * k, 360 * k)
}

const ready = () => {
  pic('slip', '700 340 640 360', live('slip', 'slip'))
  pic('pose', '700 340 640 360', live('pose', 'pose'))
  pic('doc', '580 320 640 360', live('pose', 'idle'))
  for (const [id, o] of Object.entries(PRINTS)) pic(`${id}a`, A.crop(o), () => A.print(o).back), pic(`${id}b`, A.crop(o), () => A.print(o).front)
}

export const reel978: Reel = {
  id: '978',
  cls: 'Safe',
  route: '#/scp/978',
  ink: '#d3262e',
  say: [
    [TX('Everyone smiled for the camera.', 'Todos sorriram para a câmera.'), TX('The camera was not taken in.', 'A câmera não acreditou.')],
    [TX('An ordinary instant camera, red and black.', 'Uma câmera instantânea comum, vermelha e preta.'), TX('The photo shows what people wanted to be doing.', 'A foto mostra o que a pessoa queria estar fazendo.')],
    [TX('One doctor came out exactly as he was.', 'Um doutor saiu exatamente como estava.'), TX('In another tie.', 'Com outra gravata.')],
    [TX('Another was deeply embarrassed, and apologised.', 'Outro ficou muito envergonhado e pediu desculpas.'), TX('The file does not say what the photo showed.', 'A ficha não conta o que a foto mostrava.')],
  ],
  ask: TX('Hold the photo until it develops', 'Segure a foto até revelar'),
  way: 'hold',
  draw(s) {
    const { w, h, b, k, t, p, calm } = s
    // all of them are asked for at once, so that none is missing when the tape is run ahead
    if (!kept.size) ready()
    if (b === 0) {
      fill(s, '#c5cce0')
      const shot = k > 0.42
      cover(s, pic(shot ? 'pose' : 'slip', '700 340 640 360', shot ? live('pose', 'pose') : live('slip', 'slip')), 1 + (calm ? 0 : k * 0.06))
      const f = shot ? 1 - span(k, 0.42, 0.62) : 0
      if (f > 0) fill(s, `rgb(255 250 238 / ${(f * (calm ? 0.25 : 0.7)).toFixed(3)})`)
    } else if (b === 2) {
      fill(s, '#98a4c4')
      cover(s, pic('doc', '580 320 640 360', live('pose', 'idle')), 1, -0.17)
      photo(s, 'o', w * 0.74, h * 0.47, h * 0.62, 0.03, span(k, 0.08, 0.36), span(k, 0.34, 0.66))
    } else if (b === 3) {
      fill(s, '#4d5678')
      const q = h * 0.46
      photo(s, 'n', w * 0.2, h * 0.42, q, -0.12, 1, 1)
      photo(s, 'b', w * 0.8, h * 0.5, q, 0.1, 1, 1)
      const e = ease(k * 2.6)
      back(s, w * 0.5, mix(-h * 0.5, h * 0.46, calm ? 1 : e), q * 1.12, mix(0.3, -0.03, calm ? 1 : e))
    } else {
      fill(s, '#4d5678')
      const q = h * mix(0.6, 0.68, ease(p))
      // a thumb would be in the way: only the picture, and it warms up
      oval(s.g, `rgb(255 214 150 / ${(0.05 + p * 0.16).toFixed(3)})`, w * 0.5, h * 0.48, h * (0.55 + p * 0.2))
      photo(s, 'b', w * 0.5, h * 0.44, q, calm ? 0 : Math.sin(t * 1.1) * 0.012 * (1 - p), span(p, 0.06, 0.52), span(p, 0.48, 0.94))
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, 0.36)
  },
  hit: (b) => {
    if (b === 0 || b === 2) {
      hush({ f: 2400, q: 0.8, dur: 0.05, vol: 0.1, at: b ? 0 : 1.6 })
      note({ f: 96, to: 132, type: 'sawtooth', dur: 0.95, vol: 0.02, at: b ? 0.16 : 1.8, attack: 0.05 })
    }
    if (b === 3) hush({ f: 1300, q: 0.7, dur: 0.12, vol: 0.06, at: 0.7 })
    if (b === 4) [0, 0.11, 0.2].forEach((d) => note({ f: 3300, to: 2900, type: 'sine', dur: 0.06, vol: 0.012, at: 0.6 + d }))
  },
  work: (p) => {
    if (p > 0.86 && Math.random() < 0.05) hush({ f: 1800, to: 700, q: 1.2, dur: 0.16, vol: 0.04, attack: 0.05 })
  },
}
