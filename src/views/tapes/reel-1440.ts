// The tape of SCP-1440: a bus station at night, what was lent to the old man beside what he brought, and the game he won.
// Your part is to stir your coffee across the counter from him, with a spoon of yours. From the article: things made by
// people break around him, his coat, sack, deck and glass do not, and the three brothers. The bus station is ours.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { hand, POSE } from '../prova/pv1440-hand'
import { counter, hall, lamp, layout, man, stool, type Lay } from '../prova/pv1440-room'
import { brolly, card, checks, deck, flask, glass, INK, mug, spoon, undone } from '../prova/pv1440-things'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

const at = (g: G, x: number, y: number, k: number, draw: () => void, r = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.scale(k, k)
  draw()
  g.restore()
}
let back: HTMLCanvasElement | null = null
let place: Lay | null = null
const station = (s: Shot) => {
  const l = (place ??= layout(s.w, s.h))
  if (!back) {
    back = document.createElement('canvas')
    back.width = s.w
    back.height = s.h
    hall(back.getContext('2d')!, l, 0, 0)
  }
  s.g.drawImage(back, 0, 0)
  return l
}
const rain = (s: Shot, floor: number) => {
  if (s.calm) return
  const { g, w, h, t } = s
  g.strokeStyle = 'rgb(190 210 255 / 0.32)'
  g.lineWidth = 2
  g.beginPath()
  for (let i = 0; i < 46; i++) {
    const x = rnd(i) * w
    const y = ((rnd(i + 60) + t * (0.8 + rnd(i + 9) * 0.3)) % 1) * floor
    g.moveTo(x, y)
    g.lineTo(x - 5, Math.min(floor, y + h * 0.04))
  }
  g.stroke()
}
/** The green counter from above, with the light of the lamp in the middle. */
const board = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#2f8268')
  for (let i = 0; i < 420; i++) (g.fillStyle = i % 3 ? 'rgb(190 240 205 / 0.14)' : 'rgb(10 50 50 / 0.2)'), g.fillRect(rnd(i) * w, rnd(i + 500) * h, 1 + rnd(i + 9) * 3, 1 + rnd(i + 19) * 2)
  glow(g, w * 0.5, h * 0.4, h * 0.85, [255, 240, 176], 0.34)
}
const sack = (g: G) => {
  g.lineJoin = g.lineCap = 'round'
  g.beginPath()
  g.moveTo(-18, -46)
  g.bezierCurveTo(-62, -20, -66, 44, -46, 58)
  g.quadraticCurveTo(0, 70, 48, 58)
  g.bezierCurveTo(66, 40, 60, -22, 18, -46)
  g.closePath()
  g.fillStyle = '#b48a52'
  g.fill()
  g.strokeStyle = INK
  g.lineWidth = 3.4
  g.stroke()
  g.beginPath()
  g.moveTo(-18, -46)
  g.lineTo(-30, -70)
  g.quadraticCurveTo(-8, -60, 0, -72)
  g.quadraticCurveTo(10, -60, 30, -68)
  g.lineTo(18, -46)
  g.closePath()
  g.fillStyle = '#cfa669'
  g.fill()
  g.stroke()
  g.strokeStyle = '#7a4440'
  g.lineWidth = 7
  g.beginPath()
  g.moveTo(-20, -46)
  g.lineTo(20, -46)
  g.stroke()
  // a patch, sewn by hand
  g.fillStyle = '#7a4440'
  g.fillRect(4, 4, 32, 28)
  g.strokeStyle = '#f8eed6'
  g.lineWidth = 2
  g.setLineDash([5, 4])
  g.strokeRect(7, 7, 26, 22)
  g.setLineDash([])
}
/** Somebody old, walking away along a road, his things on his back. Feet at 0, 100 tall. */
const walker = (g: G, a: number) => {
  g.lineCap = g.lineJoin = 'round'
  const leg = (q: number, c: string) => {
    const f = Math.sin(a + q)
    g.strokeStyle = c
    g.lineWidth = 9
    g.beginPath()
    g.moveTo(-2, -42)
    g.lineTo(f * 7 + 3, -21)
    g.lineTo(f * 14, -3 - Math.max(0, Math.cos(a + q)) * 5)
    g.lineTo(f * 14 + 7, -2 - Math.max(0, Math.cos(a + q)) * 5)
    g.stroke()
  }
  leg(Math.PI, '#241433')
  leg(0, '#33172b')
  poly(g, '#7a4440', [-17, -24, -12, -76, 4, -84, 15, -74, 14, -24])
  poly(g, '#4c2430', [-17, -24, -12, -76, -4, -80, -5, -24])
  oval(g, '#c99570', 13, -90, 8, 9)
  oval(g, '#ece4da', 9, -93, 9, 8)
  poly(g, '#ece4da', [10, -86, 21, -86, 20, -70, 14, -72])
  g.save()
  g.translate(-17, -58)
  g.scale(0.34, 0.34)
  g.rotate(-0.2)
  sack(g)
  g.restore()
  g.strokeStyle = '#7a4440'
  g.lineWidth = 7
  g.beginPath()
  g.moveTo(6, -74)
  g.lineTo(-2, -58)
  g.lineTo(-10, -66)
  g.stroke()
}

export const reel1440: Reel = {
  id: '1440',
  cls: 'Keter',
  route: '#/scp/1440',
  ink: '#33172b',
  say: [
    [TX('This old man never stays anywhere long.', 'Este velho nunca fica muito tempo no mesmo lugar.'), TX('The spoon he borrowed is bending.', 'A colher que ele pediu está entortando.')],
    [TX('Within days, whatever people made breaks around the old man.', 'Em poucos dias, o que foi feito por gente quebra perto do velho.'), TX('He came to the Foundation himself, to ask for help.', 'Foi ele quem procurou a Fundação, para pedir ajuda.')],
    [TX('On the left, what the guards lent him.', 'À esquerda, o que os guardas emprestaram a ele.'), TX('On the right, what he came with.', 'À direita, o que ele já trazia.')],
    [TX('The old man once played cards against three brothers, and won.', 'O velho jogou cartas contra três irmãos, e ganhou.'), TX('He is still looking for the third, to return the prizes.', 'Até hoje procura o terceiro, para devolver os prêmios.')],
  ],
  ask: TX('Stir your coffee while the old man talks', 'Mexa o seu café enquanto o velho fala'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t, p, calm } = s
    const breath = calm ? 0 : Math.sin(t * 1.5)
    if (b === 0) {
      const l = station(s)
      rain(s, l.edge)
      man(g, l, { here: 1, coat: false, wool: -1, low: 0, asleep: 0 }, breath)
      counter(g, l, span(k, 0.5, 1) * 0.5, 0)
      lamp(g, l, calm ? 0 : Math.sin(t * 0.9) * 0.012, 1)
      const y = l.edge + h * 0.13
      at(g, l.cx - w * 0.3, y, 1.5, () => deck(g), -0.12)
      at(g, l.cx + w * 0.24, y - h * 0.02, 1.7, () => glass(g))
      at(g, l.cx - w * 0.02, y - h * 0.02, 1.6, () => mug(g, '#e8ddc6'))
      at(g, l.cx + w * 0.11, y + h * 0.12, 2.1, () => spoon(g, span(k, 0.42, 0.95)), 0.04)
    } else if (b === 2) {
      board(s)
      const go = (a: number) => span(k, a, a + 0.42)
      // a line of chalk down the middle
      g.strokeStyle = 'rgb(248 238 214 / 0.75)'
      g.lineWidth = 5
      g.setLineDash([22, 13])
      g.beginPath()
      g.moveTo(w * 0.5, h * 0.04)
      g.lineTo(w * 0.5, h * 0.68)
      g.stroke()
      g.setLineDash([])
      const lose = go(0.12)
      at(g, w * 0.25, h * 0.17, 1.75, () => (lose > 0.02 ? undone(g, lose * 0.9, [-62, -34, 124, 84], '#f5d58c', () => {
        g.beginPath()
        g.roundRect(-62, -34, 124, 84, 10)
        g.save()
        g.clip()
        checks(g, -62, -34, 124, 84)
        g.restore()
        g.strokeStyle = INK
        g.lineWidth = 3
        g.stroke()
      }) : (g.beginPath(), g.roundRect(-62, -34, 124, 84, 10), g.save(), g.clip(), checks(g, -62, -34, 124, 84), g.restore(), (g.strokeStyle = INK), (g.lineWidth = 3), g.stroke())))
      at(g, w * 0.13, h * 0.5, 1.6, () => flask(g, go(0.24)))
      at(g, w * 0.34, h * 0.5, 1.5, () => brolly(g, go(0.34)))
      at(g, w * 0.64, h * 0.2, 1.6, () => sack(g))
      at(g, w * 0.86, h * 0.21, 1.45, () => deck(g), 0.1)
      at(g, w * 0.75, h * 0.51, 2.3, () => glass(g))
      if (k > 0.52) glow(g, w * 0.75, h * 0.34, h * 0.5, [255, 244, 200], 0.16 * span(k, 0.52, 0.62))
    } else if (b === 3) {
      if (k < 0.5) {
        const l = station(s)
        const q = k / 0.5
        g.save()
        for (const [i, x] of [[0, -0.33], [1, -0.13], [2, 0.07]] as const) {
          g.globalAlpha = span(q, i * 0.09, i * 0.09 + 0.16)
          g.save()
          g.translate(w * 0.5 + x * w - (l.cx - l.hs * 214), 0)
          stool(g, { ...l, kind: 'tall' }, -1, 0)
          g.restore()
        }
        g.restore()
        g.save()
        g.translate(w * 0.5 - l.cx, 0)
        // the counter is wider than the picture, so that it can be centred
        g.translate(l.cx - w * 0.5, 0)
        counter(g, l, 0, 0)
        g.restore()
        const y = l.edge + h * 0.13
        const three = [{ n: 7, s: 'e' }, { n: 10, s: 'c' }, { n: 11, s: 'p' }] as const
        three.forEach((f, i) => {
          const c = span(q, 0.3 + i * 0.08, 0.42 + i * 0.08)
          if (c > 0) at(g, w * (0.17 + i * 0.2), mix(l.edge, y - h * 0.01, c), 0.88, () => card(g, f, calm ? 1 : c), (i - 1) * 0.05)
        })
        const mine = span(q, 0.62, 0.76)
        if (mine > 0) at(g, mix(w * 1.2, w * 0.82, mine), y + h * 0.02, 1.2, () => card(g, { n: 12, s: 'o' }), -0.04)
      } else {
        const q = (k - 0.5) / 0.5
        const sky = g.createLinearGradient(0, 0, 0, h * 0.6)
        sky.addColorStop(0, '#2c3a7c')
        sky.addColorStop(0.7, '#a86f8f')
        sky.addColorStop(1, '#f0b78f')
        g.fillStyle = sky
        g.fillRect(0, 0, w, h)
        const go = calm ? 0.3 : q * 0.5
        for (const [y, c, sp, amp] of [[0.46, '#5a4a86', 0.12, 0.05], [0.54, '#43366c', 0.3, 0.035]] as const) {
          g.fillStyle = c
          g.beginPath()
          g.moveTo(0, h)
          for (let i = 0; i <= 40; i++) g.lineTo((i / 40) * w, h * (y + Math.sin(i * 0.31 + go * sp * 9) * amp + Math.sin(i * 0.13 + go * sp * 5) * amp))
          g.lineTo(w, h)
          g.fill()
        }
        g.fillStyle = '#2b2350'
        g.fillRect(0, h * 0.6, w, h)
        g.fillStyle = '#51477c'
        g.fillRect(0, h * 0.6, w, h * 0.07)
        g.fillStyle = '#d8c8a8'
        for (let i = 0; i < 9; i++) g.fillRect((((i / 8 - go * 0.6) % 1.125) + 1.125) % 1.125 * w - w * 0.06, h * 0.633, w * 0.06, h * 0.006)
        // stops by the road. The ones he has passed lean
        for (let i = 0; i < 7; i++) {
          const x = 1.3 - go * 1.4 + (i - 4) * 0.3
          const by = span(0.5 - x, 0, 0.3)
          at(g, w * x, h * 0.605, 1, () => {
            poly(g, '#1d1738', [-6, 0, 6, 0, 5, -h * 0.3, -5, -h * 0.3])
            // a bus stop, one after another
            oval(g, '#1d1738', 0, -h * 0.3, h * 0.043)
            oval(g, '#d2475a', 0, -h * 0.3, h * 0.034)
            poly(g, '#f8eed6', [-h * 0.02, -h * 0.309, h * 0.02, -h * 0.309, h * 0.02, -h * 0.291, -h * 0.02, -h * 0.291])
          }, -by * (0.16 + rnd(i) * 0.2))
        }
        at(g, w * 0.5, h * 0.655, h * 0.0034, () => walker(g, calm ? 0.8 : q * 24))
        const cut = 1 - span(q, 0, 0.12)
        g.fillStyle = `rgb(20 14 40 / ${cut})`
        g.fillRect(0, 0, w, h)
      }
    } else {
      board(s)
      // his side of the counter
      at(g, w * 0.17, h * 0.02, 1.2, () => hand(g, POSE.rest), 0.1)
      at(g, w * 0.83, h * 0.02, 1.2, () => (g.scale(-1, 1), hand(g, POSE.rest)), -0.1)
      at(g, w * 0.13, h * 0.48, 1.5, () => deck(g), -0.1)
      at(g, w * 0.87, h * 0.48, 2.2, () => glass(g))
      const [cx, cy, r] = [w * 0.5, h * 0.37, h * 0.215]
      const old = ease(p)
      // it runs, and the counter opens under it; his things are left out of it
      oval(g, 'rgb(20 40 40 / 0.35)', cx + 6, cy + 14, r * 1.32, r * 1.18)
      if (old > 0.45) oval(g, 'rgb(75 37 24 / 0.72)', cx + r * 0.3, cy + r * 1.02, r * 1.1 * (old - 0.45) * 1.8, r * 0.44 * (old - 0.45) * 1.8)
      const split = (x0: number, y0: number, dx: number, dy: number, from: number) => {
        const q = span(p, from, from + 0.5)
        if (q <= 0) return
        for (const [c, wd] of [['rgb(220 255 230 / 0.4)', 8], ['#132f33', 4.5]] as const) {
          g.strokeStyle = c
          g.lineWidth = wd
          g.lineJoin = 'miter'
          g.beginPath()
          for (let i = 0; i <= 14 * q; i++) g.lineTo(x0 + (dx * i) / 14 + (rnd(i + from * 90) - 0.5) * 34, y0 + (dy * i) / 14 + (rnd(i + 30) - 0.5) * 18)
          g.stroke()
        }
      }
      split(cx - r, cy + r * 0.7, -w * 0.05, h * 0.45, 0.2)
      split(cx + r, cy + r * 0.7, w * 0.06, h * 0.45, 0.4)
      split(cx - r * 0.2, cy - r, -w * 0.02, -h * 0.22, 0.3)
      // saucer, cup, coffee
      oval(g, INK, cx, cy, r * 1.31, r * 1.16)
      oval(g, '#e8ddc6', cx, cy, r * 1.28, r * 1.13)
      oval(g, '#cbbd9f', cx, cy, r * 1.04, r * 0.92)
      oval(g, INK, cx, cy, r * 0.93, r * 0.83)
      oval(g, '#fff6e4', cx, cy, r * 0.905, r * 0.805)
      oval(g, '#4b2518', cx, cy, r * 0.78, r * 0.68)
      const a = -Math.PI / 2 + p * Math.PI * 2
      g.save()
      g.beginPath()
      g.ellipse(cx, cy, r * 0.78, r * 0.68, 0, 0, 7)
      g.clip()
      g.lineCap = 'round'
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = i % 2 ? 'rgb(255 222 176 / 0.55)' : 'rgb(150 90 56 / 0.8)'
        g.lineWidth = r * (0.05 - i * 0.005)
        g.beginPath()
        for (let j = 0; j <= 16; j++) {
          const m = a - 0.35 - j * 0.09 * (0.4 + Math.min(1, p * 4)) - i * 1.25
          g.lineTo(cx + Math.cos(m) * r * (0.2 + i * 0.1 + j * 0.006), cy + Math.sin(m) * r * (0.17 + i * 0.088 + j * 0.005))
        }
        g.stroke()
      }
      g.restore()
      // a crack from the rim, wider at every turn
      g.strokeStyle = '#5a3a34'
      for (const [m, from] of [[0.5, 0.15], [2.4, 0.35], [4.3, 0.55], [5.4, 0.7]]) {
        const q = span(p, from, from + 0.3)
        if (q <= 0) continue
        g.lineWidth = 2 + q * 4
        g.beginPath()
        for (let i = 0; i <= 5; i++) g.lineTo(cx + Math.cos(m + (rnd(i + m) - 0.5) * 0.1) * r * mix(0.8, 0.8 + 0.46 * q, i / 5), cy + Math.sin(m + (rnd(i + m) - 0.5) * 0.1) * r * mix(0.7, 0.7 + 0.41 * q, i / 5))
        g.stroke()
      }
      // the spoon stirs with the hand, and gives up
      at(g, cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.36, r / 52, () => spoon(g, old * 1.05), mix(-2.45, -2.1, old) + Math.sin(a) * 0.12)
    }
    if (b < 4) dark(s, w * 0.5, h * 0.42, w * 0.95, 0.42)
  },
  hit(b) {
    if (b === 0) sfx('chuva', { vol: 0.1 }), note({ f: 620, to: 410, type: 'triangle', dur: 0.8, vol: 0.02, at: 3.6, attack: 0.1 })
    if (b === 2) for (let i = 0; i < 14; i++) hush({ f: 2400 + rnd(i) * 1800, q: 4, dur: 0.05, vol: 0.03, at: 1 + i * 0.24 })
    if (b === 3) {
      for (let i = 0; i < 4; i++) hush({ f: 1700, q: 1.4, dur: 0.06, vol: 0.12, at: [1.3, 1.6, 1.95, 2.7][i] })
      for (let i = 0; i < 6; i++) sfx('passo-concreto', { vol: 0.12, at: 4.3 + i * 0.55 })
    }
    if (b === 4) sfx('copo', { vol: 0.2 })
  },
  work: (p) => {
    note({ f: mix(1900, 1250, p), type: 'triangle', dur: 0.07, vol: 0.014 })
    if (p > 0.3) hush({ f: 900, to: 300, q: 2, dur: 0.12, vol: 0.05 * p })
  },
}
