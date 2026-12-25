// S2: the tapes. Hook, file, evidence, incident, and then the picture is yours.
// Rounds that open a new special SCP add its reel here.
import { hush, note } from '../../audio/sound'
import { BODY, HEAD } from '../scp173/art'
import { reels22 } from './reels22'
import { reel920 } from './reel-920'
import { reel2264 } from './reel-2264'
import { reel169 } from './reel-169'
import { reel120 } from './reel-120'
import { reel714 } from './reel-714'
import { reel109 } from './reel-109'
import { reel018 } from './reel-018'
import { reel650 } from './reel-650'
import { reel343 } from './reel-343'
import { reel143 } from './reel-143'
import { reel035 } from './reel-035'
import { reel1678 } from './reel-1678'
import { reel3309 } from './reel-3309'
import { reel2800 } from './reel-2800'
import { reel978 } from './reel-978'
import { reel2000 } from './reel-2000'
import { reel527 } from './reel-527'
import { reel860 } from './reel-860'
import { reel063 } from './reel-063'
import { reel2399 } from './reel-2399'
import { reel015 } from './reel-015'
import { reel1689 } from './reel-1689'
import { reel2602 } from './reel-2602'
import { reel2952 } from './reel-2952'
import { reel1193 } from './reel-1193'
import { reel1983 } from './reel-1983'
import { reel1440 } from './reel-1440'
import { reel701 } from './reel-701'
import { reel1733 } from './reel-1733'
import { reel738 } from './reel-738'
import { reel038 } from './reel-038'
import { reel2256 } from './reel-2256'
import { reel005 } from './reel-005'
import { reel2337 } from './reel-2337'
import { reel1499 } from './reel-1499'
import { reel458 } from './reel-458'
import { reel1609 } from './reel-1609'
import { reel033 } from './reel-033'
import { reel1000 } from './reel-1000'
import { reel131 } from './reel-131'
import { reel179 } from './reel-179'
import { reel066 } from './reel-066'
import { reel4000 } from './reel-4000'
import { reel500 } from './reel-500'
import { reel1032 } from './reel-1032'
import { reel184 } from './reel-184'
import { reel1296 } from './reel-1296'
import { reel1281 } from './reel-1281'
import { reel3740 } from './reel-3740'
import { reel1313 } from './reel-1313'
import { reel1057 } from './reel-1057'
import { reel1342 } from './reel-1342'
import { reel073 } from './reel-073'
import { reel3355 } from './reel-3355'
import { reel871 } from './reel-871'
import { reel168 } from './reel-168'
import { reel1867 } from './reel-1867'
import { reel423 } from './reel-423'
import { reel261 } from './reel-261'
import { reel504 } from './reel-504'
import { reel093 } from './reel-093'
import { reel105 } from './reel-105'
import { reel529 } from './reel-529'
import { reel507 } from './reel-507'
import { reel1295 } from './reel-1295'
import { reel085 } from './reel-085'
import { reel1230 } from './reel-1230'
import { reel3000 } from './reel-3000'
import { reel990 } from './reel-990'
import { reel5000 } from './reel-5000'
import { reel1025 } from './reel-1025'
import { reel1370 } from './reel-1370'
import { reel049 } from './reel-049'
import { reel348 } from './reel-348'
import { reel2950 } from './reel-2950'
import { reel3001 } from './reel-3001'
import { reel682 } from './reel-682'
import { reel106 } from './reel-106'
import { reel4999 } from './reel-4999'
import { reel1437 } from './reel-1437'
import { reel939 } from './reel-939'
import { reel1762 } from './reel-1762'
import { reel2295 } from './reel-2295'
import { reel330 } from './reel-330'
import { reel5031 } from './reel-5031'
import { reel2006 } from './reel-2006'
import { reel662 } from './reel-662'
import { reels21 } from './reels21'
import { reels20 } from './reels20'
import { reels19 } from './reels19'
import { reels18 } from './reels18'
import { cell, dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

const statue = () => {
  let body: Path2D, head: Path2D
  return (g: CanvasRenderingContext2D, x: number, y: number, u: number, m = 1) => {
    body ??= new Path2D(BODY)
    head ??= new Path2D(HEAD)
    g.save()
    g.translate(x, y)
    const k = u / 680
    g.scale(k, k)
    g.fillStyle = rgb([176, 164, 142], m)
    g.fill(body)
    g.fillStyle = rgb([200, 187, 160], m)
    g.fill(head)
    g.fillStyle = rgb([70, 60, 50], m, 0.5)
    g.fillRect(14, -470, 92, 470)
    g.fillRect(8, -650, 50, 140)
    for (const [a, b, r] of [[-27, -602, 17], [27, -600, 18]]) {
      oval(g, rgb([112, 34, 24], m), a, b, r * 1.5, r * 1.9)
      oval(g, '#0a0807', a, b, r, r * 1.3)
    }
    g.fillStyle = '#0f0b09'
    g.fillRect(-24, -556, 50, 15)
    g.restore()
  }
}
const st = statue()
const boom = () => note({ f: 62, to: 34, dur: 1.4, vol: 0.2, attack: 0.02 })

const r173: Reel = {
  id: '173',
  cls: 'Euclid',
  route: '#/scp/173',
  ink: '#c4391f',
  say: [
    [TX('Three people go in.', 'Três pessoas entram.'), TX('They warn each other before they blink.', 'Uma avisa a outra antes de piscar.')],
    [TX('It is concrete and rebar. It is alive.', 'É concreto e vergalhão. Está vivo.'), TX('It cannot move while someone is looking.', 'Não se mexe enquanto alguém olha.')],
    [TX('Look. It does not move.', 'Olhe. Ele não se mexe.'), TX('Now blink.', 'Agora pisque.')],
    [TX('One lamp fails. For one second.', 'Uma lâmpada falha. Por um segundo.'), TX('Count them again.', 'Conte de novo.')],
  ],
  ask: TX('Hold to keep your eyes open', 'Segure para manter os olhos abertos'),
  way: 'hold',
  draw(s) {
    const { g, w, h, t, b, k } = s
    const wall = [150, 138, 112]
    if (b === 0) {
      cell(s, wall, 0.7, k * 0.3)
      st(g, w * 0.5, h * mix(1.5, 1.72, k), h * mix(1.7, 2.1, k), 0.75)
      return dark(s, w * 0.5, h * 0.3, w * mix(0.42, 0.55, k))
    }
    if (b === 2) {
      const n = k < 0.52 ? 0 : k < 0.72 ? 1 : k < 0.88 ? 2 : 3
      cell(s, wall)
      oval(g, 'rgb(40 26 14 / 0.6)', w * 0.52, h * 0.82, w * 0.2, h * 0.04)
      const [x, y, u] = [[0.62, 0.7, 0.36], [0.46, 0.76, 0.5], [0.57, 0.92, 0.78], [0.5, 1.5, 1.7]][n]
      st(g, w * x, h * y, h * u)
      dark(s, w * 0.5, h * 0.5, w * 0.72, 0.9)
      if ([0.52, 0.72, 0.88].some((c) => Math.abs(k - c) < 0.02)) fill(s, '#000')
      return
    }
    // incident and the visitor's turn: the lids are the shutter
    cell(s, wall, 0.9)
    const lost = b === 3 ? (k > 0.55 && k < 0.66 ? 1 : 0) : 0
    const gone = b === 3 && k >= 0.66
    if (b === 3) {
      for (const [i, x] of [[0, 0.3], [1, 0.52], [2, 0.72]]) {
        if (gone && i === 1) continue
        oval(g, '#171310', w * x, h * 0.52, h * 0.05, h * 0.06)
        poly(g, '#171310', [w * x - h * 0.1, h * 0.62, w * x + h * 0.1, h * 0.62, w * x + h * 0.12, h * 1.02, w * x - h * 0.12, h * 1.02])
      }
      if (gone) st(g, w * 0.53, h * 0.98, h * 0.62)
      else st(g, w * 0.56, h * 0.7, h * 0.34)
    } else st(g, w * 0.5, h * mix(0.72, 1.7, ease(s.p < 0.999 ? Math.min(1, s.s * 0.05 * (s.hold ? 0 : 1)) : 0)), h * mix(0.42, 1.95, ease(Math.min(1, s.s * 0.05 * (s.hold ? 0 : 1)))))
    dark(s, w * 0.52, h * 0.5, w * 0.7, 0.92)
    if (lost) fill(s, '#000')
    if (b === 4) {
      const shut = s.hold ? 0.06 : Math.min(0.42, 0.12 + s.s * 0.03 + Math.sin(t) * 0.01)
      for (const d of [0, 1]) {
        g.fillStyle = '#0a0503'
        g.beginPath()
        g.moveTo(0, d ? h : 0)
        g.lineTo(w, d ? h : 0)
        const y = d ? h * (1 - shut * 0.8) : h * shut
        g.lineTo(w, d ? h * 0.9 : h * 0.1)
        g.quadraticCurveTo(w / 2, d ? y * 2 - h * 0.9 : y * 2 - h * 0.1, 0, d ? h * 0.9 : h * 0.1)
        g.fill()
      }
    }
  },
  hit: (b) => {
    boom()
    if (b === 3) hush({ f: 500, to: 180, dur: 0.5, vol: 0.3, at: 4.9 })
  },
}

const gear = (g: CanvasRenderingContext2D, x: number, y: number, r: number, n: number, a: number, c: string, hole: string) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const q = (i / (n * 2)) * Math.PI * 2
    const e = i % 2 ? r : r * 0.85
    g.lineTo(Math.cos(q - 0.04) * e, Math.sin(q - 0.04) * e)
    g.lineTo(Math.cos(q + Math.PI / n / 1.6) * e, Math.sin(q + Math.PI / n / 1.6) * e)
  }
  g.fill()
  for (let i = 0; i < 6; i++) oval(g, hole, Math.cos((i / 6) * 6.283) * r * 0.5, Math.sin((i / 6) * 6.283) * r * 0.5, r * 0.14)
  oval(g, hole, 0, 0, r * 0.12)
  g.restore()
}
const works = (s: Shot, a: number, m = 1) => {
  const { g, w, h } = s
  fill(s, '#120d07')
  const br = (v: number) => rgb([206, 158, 82], v * m)
  gear(g, w * 0.3, h * 0.42, h * 0.4, 26, a, br(0.42), '#120d07')
  gear(g, w * 0.76, h * 0.24, h * 0.3, 20, -a * 1.3 + 0.1, br(0.6), '#120d07')
  gear(g, w * 0.66, h * 0.74, h * 0.34, 22, -a * 1.2, br(0.78), '#120d07')
  gear(g, w * 0.42, h * 0.86, h * 0.17, 12, a * 2.2, br(1), '#120d07')
  gear(g, w * 0.53, h * 0.38, h * 0.13, 10, -a * 3, br(1.08), '#120d07')
}
const r914: Reel = {
  id: '914',
  cls: 'Safe',
  route: '#/scp/914',
  ink: '#a8782c',
  say: [
    [TX('You put something in one side.', 'Você põe uma coisa de um lado.'), TX('Something else comes out of the other.', 'Do outro, sai outra.')],
    [TX('A clockwork machine the size of a room.', 'Uma máquina de corda do tamanho de uma sala.'), TX('Five settings, from Rough to Very Fine.', 'Cinco ajustes, de Rough a Very Fine.')],
    [TX('The same watch. Five answers.', 'O mesmo relógio. Cinco respostas.'), TX('Nobody knows who chooses them.', 'Ninguém sabe quem as escolhe.')],
    [TX('Then somebody asked about people.', 'Aí alguém perguntou sobre gente.'), TX('The answer is the reason there is a rule.', 'A resposta é o motivo de existir uma regra.')],
  ],
  ask: TX('Turn the key', 'Gire a chave'),
  way: 'turn',
  draw(s) {
    const { g, w, h, t, b, k } = s
    if (b === 0) {
      works(s, t * 0.5)
      glow(g, w * 0.7, h * 0.2, w * 0.6, [255, 196, 110], 0.3)
      return dark(s, w * 0.55, h * 0.45, w * 0.75, 0.85)
    }
    if (b === 2) {
      fill(s, '#2a1d0f')
      glow(g, w * 0.5, h * 0.4, w * 0.6, [255, 196, 110], 0.24)
      const n = Math.min(4, Math.floor(k * 5))
      const cx = w * 0.5
      const cy = h * 0.34
      const R = h * 0.2
      const c = '#e2b45f'
      g.save()
      g.translate(cx, cy)
      if (n === 0) for (let i = 0; i < 60; i++) oval(g, i % 3 ? '#9a7434' : c, (rnd(i) - 0.5) * R * 2.8, R * (0.9 - rnd(i + 9) * rnd(i + 3) * 0.7), R * 0.06, R * 0.03, rnd(i) * 3)
      if (n === 1) {
        gear(g, -R * 1.1, R * 0.3, R * 0.5, 14, 0.2, c, '#2a1d0f')
        gear(g, -R * 0.1, R * 0.6, R * 0.32, 10, 0.6, '#9a7434', '#2a1d0f')
        oval(g, '#efe2bf', R * 0.9, R * 0.35, R * 0.55, R * 0.2)
        poly(g, c, [R * 0.2, -R * 0.4, R * 0.26, -R * 0.46, R * 1.2, -R * 0.1, R * 1.1, -R * 0.06])
      }
      if (n >= 2) {
        oval(g, c, 0, 0, R, R)
        if (n === 2) poly(g, c, [-R * 0.16, -R * 1.3, R * 0.16, -R * 1.3, R * 0.16, -R * 0.9, -R * 0.16, -R * 0.9])
        oval(g, n === 4 ? '#0c1430' : '#f3e8cb', 0, 0, R * 0.84)
        const col = n === 4 ? '#ffe9ad' : '#2a1d0f'
        for (let i = 0; i < 12; i++) oval(g, col, Math.sin((i / 12) * 6.283) * R * 0.68, -Math.cos((i / 12) * 6.283) * R * 0.68, R * (n === 4 ? 0.02 + rnd(i) * 0.05 : 0.035))
        const hand = (a: number, l: number, u: number) => {
          g.save()
          g.rotate(a)
          g.fillStyle = col
          g.fillRect(-u / 2, -l, u, l * 1.15)
          g.restore()
        }
        hand(t * (n === 4 ? -2 : 0.6), R * 0.6, R * 0.05)
        hand(n * 1.7 + t * 0.05, R * 0.4, R * 0.08)
        if (n === 3) for (let i = 0; i < 3; i++) hand(t * (1 + i), R * 0.3, R * 0.03)
      }
      g.restore()
      // the dial
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1 - i / 4)
        oval(g, i === n ? '#fff0c4' : '#7d5c28', cx + Math.cos(a) * h * 0.22, h * 0.83 - Math.sin(a) * h * 0.16, h * (i === n ? 0.022 : 0.013))
      }
      const a = Math.PI * (1 - n / 4)
      poly(g, '#e2b45f', [cx + Math.sin(a) * 6, h * 0.83, cx - Math.sin(a) * 6, h * 0.83, cx + Math.cos(a) * h * 0.18, h * 0.83 - Math.sin(a) * h * 0.13])
      return
    }
    if (b === 3) {
      fill(s, '#1a1209')
      const d = span(k, 0.1, 0.6)
      g.fillStyle = '#b98b42'
      g.fillRect(w * 0.3, h * 0.08, w * 0.4, h * 0.92)
      g.fillStyle = '#050302'
      g.fillRect(w * 0.34, h * 0.14, w * 0.32, h * 0.86)
      oval(g, '#241a10', w * 0.5, h * 0.4, h * 0.06, h * 0.075)
      poly(g, '#241a10', [w * 0.5 - h * 0.13, h * 0.52, w * 0.5 + h * 0.13, h * 0.52, w * 0.5 + h * 0.12, h, w * 0.5 - h * 0.12, h])
      g.fillStyle = '#93692c'
      g.fillRect(w * 0.34, h * 0.14, w * 0.32 * d, h * 0.86)
      for (let i = 0; i < 7; i++) oval(g, '#5a3e17', w * 0.34 + w * 0.32 * d - 12, h * (0.2 + i * 0.12), 4)
      if (k > 0.66) glow(g, w * 0.5, h * 0.55, w * 0.5, [255, 220, 150], 0.5 * Math.sin(Math.min(1, (k - 0.66) * 4) * Math.PI))
      return dark(s, w * 0.5, h * 0.5, w * 0.66, 0.95)
    }
    works(s, 14 + s.p * 9, 0.5)
    const cx = w / 2
    const cy = h / 2
    oval(g, '#5a3e17', cx, cy, h * 0.27)
    oval(g, '#c99a4a', cx, cy, h * 0.24)
    g.save()
    g.translate(cx, cy)
    g.rotate(s.p * Math.PI * 2)
    g.fillStyle = '#2a1b08'
    g.fillRect(-h * 0.03, -h * 0.06, h * 0.06, h * 0.12)
    oval(g, '#efcf86', 0, -h * 0.12, h * 0.085, h * 0.07)
    oval(g, '#efcf86', 0, h * 0.12, h * 0.085, h * 0.07)
    g.fillRect(-h * 0.02, -h * 0.14, h * 0.04, h * 0.28)
    oval(g, '#c99a4a', 0, -h * 0.12, h * 0.045, h * 0.033)
    oval(g, '#c99a4a', 0, h * 0.12, h * 0.045, h * 0.033)
    g.restore()
  },
  hit: () => {
    for (let i = 0; i < 4; i++) hush({ f: 2600 - i * 300, q: 9, dur: 0.05, vol: 0.4, at: i * 0.14 })
  },
  work: (p) => hush({ f: 1800 + p * 900, q: 10, dur: 0.04, vol: 0.35 }),
}

const jelly = (g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, look = 0, shut = false) => {
  g.fillStyle = '#f28a1d'
  g.beginPath()
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const q = 1 + Math.sin(a * 3 + t * 2.4) * 0.035 + Math.sin(a * 5 - t * 3) * 0.02
    g.lineTo(x + Math.cos(a) * r * 1.18 * q, y + Math.sin(a) * r * q * (Math.sin(a) > 0 ? 0.62 : 1))
  }
  g.fill()
  oval(g, 'rgb(255 214 140 / 0.75)', x - r * 0.42, y - r * 0.58, r * 0.2, r * 0.1, -0.6)
  for (const e of [-0.26, 0.3]) oval(g, '#3a1a05', x + r * (e + look * 0.1), y - r * 0.28, r * 0.07, r * (shut ? 0.015 : 0.11))
  g.strokeStyle = '#3a1a05'
  g.lineWidth = r * 0.04
  g.lineCap = 'round'
  g.beginPath()
  g.arc(x + r * (0.02 + look * 0.1), y - r * 0.12, r * 0.2, 0.3, Math.PI - 0.3)
  g.stroke()
}
const r999: Reel = {
  id: '999',
  cls: 'Safe',
  route: '#/scp/999',
  ink: '#e07a10',
  say: [
    [TX('Most tapes on this shelf end badly.', 'Quase toda fita desta estante acaba mal.'), TX('Not this one.', 'Esta não.')],
    [TX('Orange slime. It weighs about 54 kilos.', 'Gosma laranja. Pesa uns 54 quilos.'), TX('It likes people. All of them.', 'Gosta de gente. De todo mundo.')],
    [TX('It is given toys. It builds with them.', 'Ganha brinquedos. Constrói com eles.'), TX('Then it knocks everything down, delighted.', 'Depois derruba tudo, feliz da vida.')],
    [TX('Someone sat on the floor and stopped talking.', 'Alguém sentou no chão e parou de falar.'), TX('It noticed first.', 'Quem percebeu primeiro foi ele.')],
  ],
  ask: TX('Rub its belly', 'Faça cócegas nele'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k } = s
    const t = s.calm ? 0 : s.t
    const wall = b === 3 ? [92, 118, 132] : [250, 214, 150]
    cell(s, wall, 1)
    if (b === 0) {
      const y = Math.abs(Math.sin(t * 2.2)) * 0.12
      return jelly(g, w * mix(-0.3, 0.5, ease(k * 1.4)), h * (0.68 - y), h * 0.26, t)
    }
    if (b === 2) {
      const fall = span(k, 0.68, 0.86)
      const cols = ['#d23c2a', '#2f6fb0', '#2f9a5f', '#f4f0e0', '#d23c2a', '#2f6fb0']
      const n = Math.min(6, Math.floor(k * 10))
      for (let i = 0; i < n; i++) {
        g.save()
        g.translate(w * (0.66 + fall * (rnd(i) - 0.3) * 0.5), h * mix(0.76 - i * 0.085, 0.8 + rnd(i + 5) * 0.1, fall))
        g.rotate(fall * (rnd(i + 2) - 0.5) * 5)
        g.fillStyle = cols[i]
        g.fillRect(-h * 0.05, -h * 0.042, h * 0.1, h * 0.084)
        g.restore()
      }
      return jelly(g, w * (0.36 + fall * 0.08), h * (0.76 - Math.sin(fall * 3.14) * 0.15), h * 0.21, t, 1)
    }
    if (b === 3) {
      const near = span(k, 0.35, 0.85)
      const x = w * 0.66
      jelly(g, w * mix(0.12, 0.6, near), h * 0.8, h * mix(0.15, 0.24, near), t, 1, near > 0.95)
      oval(g, '#1c2630', x, h * 0.48, h * 0.065, h * 0.075)
      poly(g, '#1c2630', [x - h * 0.1, h * 0.56, x + h * 0.09, h * 0.55, x + h * 0.13, h * 0.8, x + h * 0.02, h * 0.86, x - h * 0.13, h * 0.84])
      poly(g, '#26323e', [x - h * 0.1, h * 0.84, x - h * 0.2, h * 0.64, x - h * 0.13, h * 0.62, x + h * 0.02, h * 0.84])
      if (near > 0.5) {
        g.globalAlpha = near
        jelly(g, x - h * 0.1, h * 0.92, h * 0.15, t, 0, true)
        g.globalAlpha = 1
      }
      return
    }
    const j = s.p * 6
    jelly(g, w * (0.5 + (s.hold ? (s.hx - 0.5) * 0.06 : 0)), h * 0.62, h * (0.33 + Math.sin(t * 9) * 0.008 * j), t * (1 + j * 0.3), (s.hx - 0.5) * 3, s.hold && s.p > 0.3)
  },
  hit: (b) => [0, 4, 7].forEach((n, i) => note({ f: 262 * 2 ** ((n + (b === 3 ? -5 : 0)) / 12), dur: 0.5, vol: 0.06, at: i * 0.12, type: 'triangle' })),
  work: (p) => note({ f: 420 + p * 420 + Math.random() * 60, to: 620 + p * 420, dur: 0.12, vol: 0.07 }),
}

const old = (g: CanvasRenderingContext2D, x: number, y: number, u: number, c: string) => {
  oval(g, c, x + u * 0.02, y - u * 0.94, u * 0.045, u * 0.065, 0.15)
  g.strokeStyle = c
  g.lineCap = 'round'
  const l = (q: number, ...p: number[]) => {
    g.lineWidth = u * q
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(x + p[i] * u, y + p[i + 1] * u)
    g.stroke()
  }
  l(0.1, 0, -0.8, -0.01, -0.52)
  l(0.04, -0.06, -0.8, -0.12, -0.56, -0.1, -0.3)
  l(0.04, 0.06, -0.8, 0.13, -0.58, 0.1, -0.32)
  l(0.05, -0.03, -0.5, -0.05, -0.24, -0.04, 0)
  l(0.05, 0.02, -0.5, 0.05, -0.24, 0.05, 0)
}
const farm = (s: Shot, lit = true, x = 0) => {
  const { g, w, h, t } = s
  const sky = g.createLinearGradient(0, 0, 0, h * 0.6)
  sky.addColorStop(0, '#070c18')
  sky.addColorStop(1, '#1d2b45')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 60; i++) {
    const tx = ((i / 60) * 1.4 - 0.2) * w + x * 0.4
    const th = h * (0.12 + rnd(i) * 0.17)
    poly(g, '#050a10', [tx - th * 0.22, h * 0.6, tx, h * 0.6 - th, tx + th * 0.22, h * 0.6])
  }
  g.fillStyle = '#8fa3bf'
  g.fillRect(0, h * 0.585, w, h * 0.5)
  const q = g.createLinearGradient(0, h * 0.58, 0, h)
  q.addColorStop(0, 'rgb(20 32 56 / 0.7)')
  q.addColorStop(1, 'rgb(20 32 56 / 0)')
  g.fillStyle = q
  g.fillRect(0, h * 0.58, w, h * 0.42)
  const hx = w * 0.2 + x
  poly(g, '#10151d', [hx - h * 0.2, h * 0.72, hx - h * 0.2, h * 0.5, hx, h * 0.36, hx + h * 0.2, h * 0.5, hx + h * 0.2, h * 0.72])
  poly(g, '#c9d5e6', [hx - h * 0.23, h * 0.515, hx, h * 0.345, hx + h * 0.23, h * 0.515, hx + h * 0.2, h * 0.5, hx, h * 0.375, hx - h * 0.2, h * 0.5])
  if (lit) {
    glow(g, hx + h * 0.04, h * 0.58, h * 0.24, [255, 180, 80], 0.4)
    g.fillStyle = '#ffc766'
    g.fillRect(hx, h * 0.55, h * 0.08, h * 0.08)
  }
  g.fillStyle = 'rgb(235 242 255 / 0.85)'
  for (let i = 0; i < 90; i++) {
    const y = (rnd(i) + (s.calm ? 0 : t * (0.05 + rnd(i + 7) * 0.07))) % 1
    const r = 1 + rnd(i + 5) * 2
    g.fillRect(((rnd(i + 30) + (s.calm ? 0 : t * 0.01)) % 1) * w, y * h, r, r)
  }
}
const r4666: Reel = {
  id: '4666',
  cls: 'Keter',
  route: '#/scp/4666',
  ink: '#1f4a7a',
  say: [
    [TX('Snow. A house far from the others.', 'Neve. Uma casa longe das outras.'), TX('A child says there is a man by the trees.', 'Uma criança diz que tem um homem perto das árvores.')],
    [TX('Twelve nights a year, from 21 December.', 'Doze noites por ano, a partir de 21 de dezembro.'), TX('Always north of the 40th parallel.', 'Sempre ao norte do paralelo 40.')],
    [TX('For seven nights, he only watches.', 'Por sete noites, ele só observa.'), TX('He is closer in every photograph.', 'Está mais perto em cada foto.')],
    [TX('From the eighth night, steps on the roof.', 'A partir da oitava, passos no telhado.'), TX('On the twelfth, he comes in.', 'Na décima segunda, ele entra.')],
  ],
  ask: TX('Find him with the light', 'Ache ele com a luz'),
  way: 'find',
  spot: [0.71, 0.6],
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      farm(s)
      if (k > 0.55) old(g, w * 0.82, h * 0.62, h * 0.13, '#0a0f16')
      return dark(s, w * 0.45, h * 0.6, w * 0.85, 0.75)
    }
    if (b === 2) {
      const n = Math.min(6, Math.floor(k * 7))
      farm({ ...s, t: n * 3 }, n < 4)
      const u = h * [0.1, 0.14, 0.2, 0.29, 0.42, 0.62, 1.1][n]
      old(g, w * [0.86, 0.74, 0.8, 0.62, 0.7, 0.56, 0.6][n], h * [0.61, 0.62, 0.65, 0.7, 0.78, 0.92, 1.35][n], u, '#070a0f')
      dark(s, w * 0.55, h * 0.55, w * 0.7, 0.8)
      if ((k * 7) % 1 < 0.05) fill(s, s.calm ? '#101826' : '#dfe8f5')
      return
    }
    if (b === 3) {
      fill(s, '#0b0a0c')
      const on = span(k, 0.55, 0.6)
      g.fillStyle = '#1d2b45'
      g.fillRect(w * 0.3, h * 0.14, w * 0.4, h * 0.6)
      if (k > 0.62) {
        const y = h * mix(0.9, 0.52, span(k, 0.62, 0.95))
        oval(g, '#05070b', w * 0.52, y, h * 0.12, h * 0.17, 0.12)
        poly(g, '#05070b', [w * 0.5 - h * 0.26, y + h * 0.3, w * 0.5, y + h * 0.12, w * 0.5 + h * 0.28, y + h * 0.3, w * 0.5 + h * 0.28, h, w * 0.5 - h * 0.26, h])
      }
      g.fillStyle = '#0b0a0c'
      g.fillRect(w * 0.3, h * 0.74, w * 0.4, h * 0.3)
      g.fillStyle = '#2c2520'
      g.fillRect(w * 0.49, h * 0.14, w * 0.02, h * 0.6)
      g.fillRect(w * 0.3, h * 0.42, w * 0.4, h * 0.02)
      g.fillRect(w * 0.27, h * 0.73, w * 0.46, h * 0.035)
      // dust falls from the ceiling with each step
      const n = Math.floor(k * 8)
      const f = (k * 8) % 1
      if (on < 1) for (let i = 0; i < 26; i++) oval(g, `rgb(180 170 150 / ${0.7 * (1 - f)})`, w * (0.14 + n * 0.12 + (rnd(i + n) - 0.5) * 0.12), h * (f * f * (0.5 + rnd(i) * 0.6)), 1.6)
      return dark(s, w * 0.5, h * 0.45, w * 0.6, 0.7)
    }
    farm(s, false)
    old(g, w * 0.71, h * 0.72, h * 0.26, '#0a0d13')
    dark(s, w * s.hx, h * s.hy, h * 0.34, 0.985)
    glow(g, w * s.hx, h * s.hy, h * 0.3, [255, 236, 190], 0.16)
  },
  hit: (b) => {
    boom()
    if (b === 3) for (let i = 0; i < 4; i++) note({ f: 70, to: 40, dur: 0.22, vol: 0.24, at: 0.5 + i * 1.05 })
  },
}

const box = (s: Shot, bad: number, lift = 0) => {
  const { g, w, h, t } = s
  cell(s, [mix(150, 96, bad), mix(168, 60, bad), mix(150, 52, bad)], mix(0.86, 0.5, bad), 0.05)
  for (let i = 0; i < 40 * bad; i++) {
    g.fillStyle = 'rgb(20 6 6 / 0.8)'
    g.fillRect(w * (0.24 + rnd(i) * 0.52), h * 0.14, 1.5 + rnd(i + 9) * 5, h * 0.5 * Math.min(1, (t * 0.09 + rnd(i + 40)) % 1.5))
  }
  const cx = w * 0.5
  const cy = h * 0.74
  const l = w * 0.24
  const lid = (dy: number, c: string) => poly(g, c, [cx - l, cy + dy, cx - l * 0.55, cy - h * 0.1 + dy, cx + l * 0.8, cy - h * 0.1 + dy, cx + l, cy - h * 0.03 + dy, cx + l * 0.8, cy + h * 0.07 + dy, cx - l * 0.6, cy + h * 0.07 + dy])
  lid(h * 0.12, '#2a180c')
  lid(h * 0.06, '#3a2212')
  lid(0, '#060303')
  if (lift > 0.05)
    for (let i = 0; i < 4; i++) oval(g, `rgb(206 196 176 / ${Math.min(1, lift * 2)})`, cx + l * (0.16 + i * 0.09), cy + h * 0.045 - lift * h * 0.05, h * 0.011, h * 0.05 * lift, 0.1)
  lid(-h * 0.02 - lift * h * 0.12, '#7a4a24')
  g.strokeStyle = '#3a2212'
  g.lineWidth = h * 0.008
  g.beginPath()
  const y = cy - h * 0.045 - lift * h * 0.12
  g.moveTo(cx - l * 0.4, y)
  g.lineTo(cx + l * 0.6, y)
  g.moveTo(cx - l * 0.12, y - h * 0.035)
  g.lineTo(cx - l * 0.12, y + h * 0.045)
  g.stroke()
}
const r895: Reel = {
  id: '895',
  cls: 'Euclid',
  route: '#/scp/895',
  ink: '#3e6b4f',
  say: [
    [TX('The coffin is closed.', 'O caixão está fechado.'), TX('The camera disagrees.', 'A câmera discorda.')],
    [TX('An oak coffin, a hundred metres down.', 'Um caixão de carvalho, cem metros abaixo do chão.'), TX('Cameras near it stop telling the truth.', 'As câmeras perto dele param de falar a verdade.')],
    [TX('The guard at the door sees a closed lid.', 'O guarda na porta vê a tampa fechada.'), TX('This is the same minute, on tape.', 'Este é o mesmo minuto, na fita.')],
    [TX('They closed it on tape too. It opened.', 'Fecharam na fita também. Abriu.'), TX('Stop watching this one.', 'Pare de assistir esta.')],
  ],
  ask: TX('Hold to cover the lens', 'Segure para tampar a lente'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) box(s, 0, 0)
    else if (b === 2) box(s, span(k, 0.45, 1) * 0.6, span(k, 0.6, 1) * 0.4)
    else if (b === 3) box(s, mix(0.6, 1, k), k < 0.3 ? 0.4 * (1 - span(k, 0, 0.3)) : span(k, 0.45, 0.9) * 1.3)
    else {
      box(s, 1 - s.p * 0.4, 1.3)
      const y = mix(1.5, 0.52, ease(s.p * 1.05))
      for (let i = 0; i < 4; i++) {
        g.save()
        g.translate(w * (0.24 + i * 0.17), h * (y + Math.abs(i - 1.4) * 0.05))
        g.rotate((i - 1.5) * 0.08)
        g.fillStyle = '#120a08'
        g.beginPath()
        g.roundRect(-w * 0.09, -h * 0.55, w * 0.18, h * 1.8, w * 0.09)
        g.fill()
        g.restore()
      }
    }
    dark(s, w * 0.5, h * 0.55, w * 0.7, 0.85)
  },
  hit: (b) => {
    boom()
    if (b > 1) hush({ f: 3200, to: 700, q: 0.6, dur: 0.8, vol: 0.12 })
  },
}

export const reels: Reel[] = [r173, r914, r999, r4666, r895, ...reels18, ...reels19, ...reels20, ...reels21, ...reels22, reel662, reel2006, reel5031, reel330, reel2295, reel1762, reel939, reel1437, reel4999, reel106, reel682, reel3001, reel2950, reel348, reel049, reel1370, reel1025, reel5000, reel990, reel3000, reel1230, reel085, reel1295, reel507, reel529, reel105, reel504, reel261, reel423, reel093, reel1867, reel168, reel871, reel3355, reel073, reel1342, reel1057, reel1313, reel3740, reel1281, reel1296, reel184, reel1032, reel500, reel4000, reel066, reel179, reel131, reel1000, reel033, reel1609, reel458, reel1499, reel2337, reel005, reel2256, reel038, reel738, reel2602, reel2952, reel1193, reel1983, reel1440, reel701, reel1733, reel1689, reel015, reel2399, reel063, reel860, reel527, reel2000, reel978, reel2800, reel3309, reel1678, reel035, reel143, reel343, reel650, reel018, reel109, reel714, reel120, reel169, reel2264, reel920]
export const reelOf = (id: string) => reels.find((r) => r.id === id)
