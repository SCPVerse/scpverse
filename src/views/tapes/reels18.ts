// Tapes of round 18: SCP-087, SCP-055, SCP-426.
import { hush, note } from '../../audio/sound'
import { cell, dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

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
const r087: Reel = {
  id: '087',
  cls: 'Euclid',
  route: '#/scp/087',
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

const holes = (s: Shot, x: number, y: number, u: number, a: number) => {
  // the thing on the plinth: whatever was on this part of the tape, it is not there now
  const { g, t } = s
  const f = s.calm ? 0 : Math.floor(t * 8)
  for (let i = 0; i < 90; i++) {
    const q = rnd(i + f * 13)
    g.fillStyle = q > 0.5 ? `rgb(236 238 236 / ${a})` : `rgb(${120 + q * 200} ${130 + q * 190} ${130 + q * 190} / ${a})`
    g.fillRect(x + (rnd(i * 3 + f) - 0.5) * u * 1.2, y - rnd(i * 7 + f) * u, u * (0.1 + rnd(i) * 0.3), u * 0.035)
  }
}
const r055: Reel = {
  id: '055',
  cls: 'Keter',
  route: '#/scp/055',
  ink: '#8a9097',
  say: [
    [TX('You have watched this tape before.', 'Você já viu esta fita.'), TX('You do not remember it.', 'Você não se lembra.')],
    [TX('There is an object in a room.', 'Existe um objeto numa sala.'), TX('What it is slips out of your head.', 'O que ele é escapa da sua cabeça.')],
    [TX('Here it is. Look at it carefully.', 'Aqui está ele. Olhe com atenção.'), TX('What did you just see?', 'O que você acabou de ver?')],
    [TX('Somebody had an idea: write what it is not.', 'Alguém teve uma ideia: anotar o que ele não é.'), TX('It is not round. That one stays.', 'Não é redondo. Essa fica.')],
  ],
  ask: TX('Hold to keep looking', 'Segure para continuar olhando'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    const c = [206, 212, 208]
    if (b === 0) {
      fill(s, '#dfe3e0')
      cell(s, c, 1, k * 0.4)
      g.fillStyle = `rgb(238 240 238 / ${span(k, 0.3, 1) * 0.86})`
      g.fillRect(0, 0, w, h)
      return dark(s, w * 0.5, h * 0.5, w * 0.95, 0.6)
    }
    if (b === 3) {
      fill(s, '#ffe45c')
      g.strokeStyle = '#c9b13c'
      g.lineWidth = 3
      g.beginPath()
      for (let i = 1; i < 12; i++) {
        g.moveTo(0, i * h * 0.09)
        g.lineTo(w, i * h * 0.09)
      }
      g.stroke()
      g.fillStyle = '#e0675c'
      g.fillRect(w * 0.13, 0, 4, h)
      g.strokeStyle = '#1c2f7d'
      g.lineWidth = h * 0.016
      g.lineCap = g.lineJoin = 'round'
      // a circle, and a stroke through it
      g.beginPath()
      g.arc(w * 0.5, h * 0.4, h * 0.2, -1.4, -1.4 + 6.5 * span(k, 0.12, 0.45))
      g.stroke()
      const q = span(k, 0.5, 0.62)
      if (q > 0) {
        g.strokeStyle = '#c22f1d'
        g.lineWidth = h * 0.026
        g.beginPath()
        g.moveTo(w * 0.36, h * 0.6)
        g.lineTo(w * mix(0.36, 0.65, q), h * mix(0.6, 0.18, q))
        g.stroke()
      }
      return dark(s, w * 0.5, h * 0.42, w * 0.9, 0.5)
    }
    cell(s, c, 0.92, b === 4 ? s.p * 0.6 : k * 0.15)
    const u = h * (b === 4 ? 0.36 + s.p * 0.4 : 0.34)
    poly(g, '#8a918d', [w * 0.4, h * 0.72, w * 0.6, h * 0.72, w * 0.62, h * 0.9, w * 0.38, h * 0.9])
    poly(g, '#b4bab6', [w * 0.4, h * 0.72, w * 0.43, h * 0.67, w * 0.57, h * 0.67, w * 0.6, h * 0.72])
    holes(s, w * 0.48, h * 0.7, u, 1)
    if (b === 2) {
      // the picture itself lets go of it
      g.fillStyle = `rgb(238 240 238 / ${span(k, 0.35, 0.6)})`
      g.fillRect(0, 0, w, h)
      if (k > 0.9) {
        g.globalAlpha = (k - 0.9) * 6
        cell(s, c, 0.92, 0)
        g.globalAlpha = 1
      }
    } else {
      g.fillStyle = `rgb(238 240 238 / ${ease(s.p)})`
      g.fillRect(0, 0, w, h)
    }
    if (!s.calm) glow(g, w * 0.5, h * 0.5, h * 0.5, [255, 255, 255], 0.1 + Math.sin(t) * 0.03)
    dark(s, w * 0.5, h * 0.5, w * 0.8, 0.7)
  },
  hit: () => note({ f: 311, to: 306, dur: 2.4, vol: 0.05, attack: 0.5 }),
  work: () => hush({ f: 5200, to: 2600, dur: 0.14, vol: 0.06 }),
}

const toaster = (g: CanvasRenderingContext2D, x: number, y: number, u: number, press = 0, hot = 0) => {
  const q = g.createLinearGradient(0, y - u * 0.62, 0, y)
  for (const [a, c] of [[0, '#fbfdfd'], [0.24, '#cfd8da'], [0.45, '#f5f8f8'], [0.53, '#5d6b70'], [0.65, '#aebabd'], [1, '#e8eeee']] as const) q.addColorStop(a, c)
  g.fillStyle = q
  g.beginPath()
  g.moveTo(x - u * 0.5, y)
  g.quadraticCurveTo(x - u * 0.54, y - u * 0.6, x - u * 0.26, y - u * 0.62)
  g.lineTo(x + u * 0.26, y - u * 0.62)
  g.quadraticCurveTo(x + u * 0.54, y - u * 0.6, x + u * 0.5, y)
  g.fill()
  g.fillStyle = '#23201d'
  g.fillRect(x - u * 0.5, y - u * 0.11, u, u * 0.11)
  g.fillRect(x + u * 0.49, y - u * 0.46, u * 0.03, u * 0.34)
  oval(g, '#17110d', x, y - u * 0.62, u * 0.27, u * 0.022)
  if (hot) oval(g, `rgb(255 122 28 / ${hot})`, x, y - u * 0.62, u * 0.25, u * 0.014)
  g.fillStyle = '#d32f1e'
  g.fillRect(x + u * 0.47, y - u * (0.46 - press * 0.26), u * 0.13, u * 0.05)
  oval(g, '#d32f1e', x, y - u * 0.32, u * 0.17, u * 0.09)
}
const bread = (g: CanvasRenderingContext2D, x: number, y: number, u: number, r = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.fillStyle = '#8a4a16'
  g.beginPath()
  g.roundRect(-u / 2, -u * 0.95, u, u, [u * 0.26, u * 0.26, u * 0.04, u * 0.04])
  g.fill()
  g.fillStyle = '#eab765'
  g.beginPath()
  g.roundRect(-u * 0.44, -u * 0.89, u * 0.88, u * 0.89, [u * 0.22, u * 0.22, 0, 0])
  g.fill()
  g.restore()
}
const kitchen = (s: Shot, z = 0) => {
  const { g, w, h } = s
  fill(s, '#f6c94b')
  g.strokeStyle = '#e5b22e'
  g.lineWidth = 4
  g.beginPath()
  for (let i = -8; i < 9; i++) {
    const x = w / 2 + i * h * 0.16 * (1 + z)
    g.moveTo(x, 0)
    g.lineTo(x, h)
    g.moveTo(0, h * 0.7 + i * h * 0.16 * (1 + z))
    g.lineTo(w, h * 0.7 + i * h * 0.16 * (1 + z))
  }
  g.stroke()
  g.fillStyle = '#2a8f83'
  g.fillRect(0, h * 0.78, w, h * 0.03)
  g.fillStyle = '#1f7067'
  g.fillRect(0, h * 0.81, w, h)
}
const r426: Reel = {
  id: '426',
  cls: 'Euclid',
  route: '#/scp/426',
  ink: '#d32f1e',
  say: [
    [TX('Hello. I am SCP-426.', 'Olá. Eu sou o SCP-426.'), TX('I am a toaster.', 'Eu sou uma torradeira.')],
    [TX('Nobody can speak of me except as “I”.', 'Ninguém consegue falar de mim sem dizer “eu”.'), TX('You will not notice when you start.', 'Você não vai notar quando começar.')],
    [TX('A family got me as a wedding present.', 'Uma família me ganhou de presente de casamento.'), TX('For two months, we were very happy.', 'Por dois meses, nós fomos muito felizes.')],
    [TX('Then each of them tried to do what I do.', 'Aí cada um tentou fazer o que eu faço.'), TX('Three died trying.', 'Três morreram tentando.')],
  ],
  ask: TX('Hold my lever down', 'Segure minha alavanca'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      kitchen(s)
      const j = ease(k * 3)
      const up = k > 0.5 ? Math.max(0, Math.sin(Math.min(1, (k - 0.5) * 5) * 2)) : 0
      if (up) bread(g, w * 0.5, h * (0.42 - up * 0.1), h * 0.26)
      return toaster(g, w * 0.5, h * mix(1.3, 0.88, j), h * 0.78, k < 0.5 ? 1 : 0, k < 0.5 ? 0.9 : 0)
    }
    if (b === 2) {
      kitchen(s, 0.2)
      const n = Math.min(5, 1 + Math.floor(k * 5))
      for (let i = 0; i < n; i++) bread(g, w * (0.12 + i * 0.068), h * 0.93 - i * 3, h * 0.2, (rnd(i) - 0.5) * 0.3)
      toaster(g, w * 0.7, h * 0.94, h * 0.6)
      // the bow from the wedding paper is still on
      const y = h * 0.565
      poly(g, '#fff8e6', [w * 0.7, y, w * 0.6, y - h * 0.07, w * 0.6, y + h * 0.05])
      poly(g, '#fff8e6', [w * 0.7, y, w * 0.8, y - h * 0.07, w * 0.8, y + h * 0.05])
      return oval(g, '#e9dcb8', w * 0.7, y, h * 0.03)
    }
    if (b === 3) {
      // evening. Three people at the table, and what they think they are
      fill(s, '#3b1d12')
      glow(g, w * 0.5, h * 0.1, h * 0.9, [255, 170, 70], 0.5)
      for (let i = 0; i < 3; i++) {
        const x = w * (0.23 + i * 0.27)
        const q = span(k, 0.3 + i * 0.12, 0.5 + i * 0.12)
        poly(g, '#140a07', [x - h * 0.13, h * 0.8, x - h * 0.1, h * 0.52, x + h * 0.1, h * 0.52, x + h * 0.13, h * 0.8])
        oval(g, '#140a07', x, h * 0.43, h * 0.07, h * 0.085)
        if (q) {
          g.globalAlpha = q
          toaster(g, x, h * 0.8, h * 0.33, 1, 0.6 + Math.sin(t * 2 + i) * 0.2)
          g.globalAlpha = 1
        }
      }
      g.fillStyle = '#6d3518'
      g.fillRect(0, h * 0.79, w, h * 0.21)
      return dark(s, w * 0.5, h * 0.55, w * 0.75, 0.8)
    }
    kitchen(s, 0.5)
    toaster(g, w * 0.46, h * 1.02, h * 1.15, ease(s.p * 3), s.p)
  },
  hit: (b) => {
    if (b === 3) return boom()
    note({ f: 1180, dur: 0.9, vol: 0.08, type: 'triangle' })
  },
  work: (p) => note({ f: 60 + p * 40, dur: 0.2, vol: 0.06, type: 'sawtooth' }),
}
export const reels18 = [r087, r055, r426]
