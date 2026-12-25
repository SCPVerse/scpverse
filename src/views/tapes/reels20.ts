// Tapes of round 20: SCP-294 and SCP-1171.
import { hush, note } from '../../audio/sound'
import { write } from '../../ui/finger'
import { cell, dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
const boom = () => note({ f: 60, to: 34, dur: 1.6, vol: 0.18, attack: 0.03 })
/** Paper cup from slightly above, y is the base. */
const cup = (g: G, x: number, y: number, u: number, liquid = '', k = 1, m = 1) => {
  poly(g, rgb([246, 238, 224], m), [x - u * 0.5, y - u, x + u * 0.5, y - u, x + u * 0.36, y, x - u * 0.36, y])
  oval(g, rgb([246, 238, 224], m), x, y, u * 0.36, u * 0.09)
  poly(g, rgb([140, 28, 43], m), [x - u * 0.45, y - u * 0.66, x + u * 0.45, y - u * 0.66, x + u * 0.41, y - u * 0.36, x - u * 0.41, y - u * 0.36])
  oval(g, rgb([255, 250, 240], m), x, y - u, u * 0.5, u * 0.16)
  oval(g, rgb([176, 162, 140], m), x, y - u, u * 0.45, u * 0.13)
  if (!liquid || k <= 0) return
  g.save()
  g.beginPath()
  g.ellipse(x, y - u, u * 0.45, u * 0.13, 0, 0, 7)
  g.clip()
  oval(g, liquid, x, y - u + u * 0.2 * (1 - k), u * 0.44, u * 0.12)
  g.restore()
}
const machine = (s: Shot, x: number, y: number, u: number, text: string, m = 1) => {
  const { g } = s
  g.fillStyle = rgb([128, 26, 40], m)
  g.fillRect(x - u * 0.34, y - u, u * 0.68, u)
  g.fillStyle = rgb([84, 14, 24], m)
  g.fillRect(x + u * 0.28, y - u, u * 0.06, u)
  g.fillStyle = '#120507'
  g.fillRect(x - u * 0.28, y - u * 0.93, u * 0.5, u * 0.12)
  g.fillStyle = '#ff7a4a'
  g.font = `700 ${u * 0.052}px 'Martian Mono', monospace`
  g.fillText(text, x - u * 0.255, y - u * 0.85)
  g.fillStyle = rgb([236, 226, 205], m)
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - (r === 3 ? 2 : 0); i++) g.fillRect(x - u * 0.28 + i * u * 0.056 + (r === 3 ? u * 0.05 : 0), y - u * 0.77 + r * u * 0.062, u * 0.046, u * 0.048)
  g.fillStyle = rgb([44, 8, 14], m)
  g.fillRect(x - u * 0.2, y - u * 0.46, u * 0.34, u * 0.34)
}
const pour = (s: Shot, c: string, x: number, y0: number, y1: number, w: number) => {
  s.g.fillStyle = c
  s.g.fillRect(x - w / 2, y0, w, y1 - y0)
}
const break_ = (s: Shot, m = 1) => {
  const { g, w, h } = s
  fill(s, rgb([29, 110, 112], m))
  g.strokeStyle = `rgb(255 255 255 / ${0.1 * m})`
  g.lineWidth = 2
  for (let i = 1; i < 12; i++) {
    g.beginPath()
    g.moveTo((i * w) / 12, 0)
    g.lineTo((i * w) / 12, h)
    g.moveTo(0, (i * w) / 12)
    g.lineTo(w, (i * w) / 12)
    g.stroke()
  }
}
const steam = (s: Shot, x: number, y: number, u: number, c = [255, 255, 255]) => {
  for (let i = 0; i < 8; i++) {
    const k = ((s.calm ? 0.4 : s.t * 0.3) + i / 8) % 1
    glow(s.g, x + Math.sin(i * 4 + k * 5) * u * 0.2, y - k * u * 0.9, u * (0.14 + k * 0.2), c, 0.26 * Math.sin(k * Math.PI))
  }
}
const r294: Reel = {
  id: '294',
  cls: 'Euclid',
  route: '#/scp/294',
  ink: '#8c1c2b',
  say: [
    [TX('It was put here to save money on coffee.', 'Botaram aqui para economizar no café.'), TX('It pours anything.', 'Ela serve qualquer coisa.')],
    [TX('Type a liquid. Fifty cents.', 'Digite um líquido. Cinquenta centavos.'), TX('A solid gives “out of range”.', 'Sólido dá “fora de alcance”.')],
    [TX('Coffee. Gold.', 'Café. Ouro.'), TX('The liquid has to come from somewhere.', 'O líquido tem que vir de algum lugar.')],
    [TX('Agent Joseph asked for a cup of Joe.', 'O agente Joseph pediu um copo de Joe.'), TX('That is slang for coffee. The machine did not know.', 'É uma gíria para café. A máquina não sabia.')],
  ],
  ask: TX('Hold to fill the cup', 'Segure para encher o copo'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, L } = s
    if (b === 0) {
      break_(s, 0.6)
      machine(s, w * 0.5, h * mix(1.02, 1.3, ease(k)), h * mix(0.86, 1.25, ease(k)), L === 'en' ? 'TYPE A LIQUID' : 'DIGITE...')
      glow(g, w * 0.5, h * 0.2, w * 0.4, [255, 240, 214], 0.2)
      return dark(s, w * 0.5, h * 0.5, w * 0.6, 0.86)
    }
    if (b === 2) {
      break_(s)
      const second = k > 0.45
      const q = second ? span(k, 0.5, 0.85) : span(k, 0.05, 0.35)
      const c = second ? '#ffd04a' : '#2a160c'
      const y = h * 0.82
      const u = h * 0.5
      cup(g, w * 0.5, y, u, c, q)
      if (q > 0 && q < 0.98) pour(s, c, w * 0.5, 0, y - u + u * 0.12, h * 0.022)
      if (second) glow(g, w * 0.5, y - u, w * 0.36, [255, 150, 40], q * 0.5)
      return steam(s, w * 0.5, y - u, u, second ? [255, 210, 130] : [255, 255, 255])
    }
    if (b === 3) {
      if (k < 0.45) {
        break_(s, 0.8)
        machine(s, w * 0.5, h * 1.5, h * 1.55, (L === 'en' ? 'A CUP OF JOE' : 'COPO DE JOE').slice(0, Math.floor(k * 34)))
        return dark(s, w * 0.5, h * 0.3, w * 0.6, 0.8)
      }
      break_(s, 0.5)
      // he sits down; the cup fills
      const q = span(k, 0.5, 0.95)
      const x = w * 0.72
      const lean = q * 0.5
      oval(g, rgb([200, 164, 140], 0.9 - q * 0.2), x - lean * h * 0.2, h * (0.36 + lean * 0.22), h * 0.08, h * 0.1)
      poly(g, '#23343c', [x - h * 0.17 - lean * h * 0.12, h * (0.5 + lean * 0.16), x + h * 0.15, h * (0.48 + lean * 0.18), x + h * 0.2, h, x - h * 0.2, h])
      cup(g, w * 0.32, h * 0.84, h * 0.42, '#5a1210', q)
      if (q < 0.98) pour(s, '#5a1210', w * 0.32, 0, h * 0.47, h * 0.018)
      return dark(s, w * 0.45, h * 0.5, w * 0.62, 0.7)
    }
    break_(s)
    const y = h * 0.86
    const u = h * 0.58
    cup(g, w * 0.5, y, u, '#2a160c', s.p * 1.02)
    if (s.hold) pour(s, '#2a160c', w * 0.5, 0, y - u + u * 0.1, h * 0.024)
    if (s.p > 0.2) steam(s, w * 0.5, y - u, u * s.p)
  },
  hit: (b) => {
    if (b === 2) [0.2, 3.9].forEach((at) => hush({ f: 700, to: 1800, q: 2.4, dur: 2.2, vol: 0.24, at, attack: 0.1 }))
    else boom()
    if (b === 3) hush({ f: 400, to: 700, q: 2, dur: 3, vol: 0.2, at: 4, attack: 0.3 })
  },
  work: (p) => hush({ f: 700 + p * 1400, to: 900 + p * 1500, q: 3, dur: 0.22, vol: 0.16 }),
}

const beast = (s: Shot, x: number, y: number, u: number) => {
  const { g } = s
  const q = s.calm ? 0 : s.t
  g.strokeStyle = '#3a2212'
  g.lineCap = 'round'
  g.lineWidth = u * 0.04
  for (let i = 0; i < 7; i++) {
    const d = i - 3
    g.beginPath()
    g.moveTo(x + d * u * 0.03, y - u * 0.5)
    g.quadraticCurveTo(x + d * u * 0.2, y - u * (0.42 + (i % 2) * 0.2), x + d * u * 0.14 + Math.sin(q + i) * u * 0.03, y)
    g.stroke()
  }
  oval(g, '#533019', x, y - u * 0.62, u * 0.2, u * 0.31)
  for (let i = 0; i < 9; i++) oval(g, `rgb(90 255 150 / ${0.5 + Math.sin(q * 1.4 + i) * 0.3})`, x + Math.sin(i * 2.2) * u * 0.13, y - u * (0.4 + i * 0.045), u * 0.014)
  for (const d of [-1, 1]) {
    oval(g, '#58b8ff', x + d * u * 0.07, y - u * 0.79, u * 0.038, u * 0.044)
    oval(g, '#04121c', x + d * u * 0.07, y - u * 0.785, u * 0.015)
  }
}
/** Fog with writing rubbed out of it: the other side shows through the letters. */
let fogC: HTMLCanvasElement | null = null
const pane = (s: Shot, text: string, k: number, clear = 0, big = 0.1) => {
  const { g, w, h } = s
  fill(s, '#07211f')
  glow(g, w * 0.14, h * 0.4, w * 0.4, [220, 130, 40], 0.8)
  glow(g, w * 0.6, h * 0.7, w * 0.4, [40, 190, 130], 0.4)
  beast(s, w * 0.62, h * 1.02, h * 0.92)
  fogC ??= document.createElement('canvas')
  if (fogC.width !== Math.round(w) || fogC.height !== Math.round(h)) {
    fogC.width = Math.round(w)
    fogC.height = Math.round(h)
  }
  const f = fogC.getContext('2d')!
  f.globalCompositeOperation = 'source-over'
  f.clearRect(0, 0, w, h)
  f.fillStyle = `rgb(168 190 188 / ${0.965 * (1 - clear)})`
  f.fillRect(0, 0, w, h)
  for (let i = 0; i < 150; i++) {
    f.fillStyle = `rgb(255 255 255 / ${0.14 * (1 - clear)})`
    f.beginPath()
    f.arc(rnd(i) * w, rnd(i + 200) * h, 1 + rnd(i + 9) * 3, 0, 7)
    f.fill()
  }
  f.globalCompositeOperation = 'destination-out'
  f.strokeStyle = '#000'
  f.lineWidth = h * big * 0.2
  f.lineCap = f.lineJoin = 'round'
  const all = write(text, w * 0.08, h * 0.12, w * 0.86, h * big).strokes
  let n = all.reduce((a, q) => a + q.length, 0) * Math.min(1, k)
  all.forEach((st, i) => {
    if (n <= 0) return
    f.beginPath()
    st.slice(0, Math.ceil(n)).forEach((p) => f.lineTo(...p))
    f.lineTo(st[0][0] + (st.length < 2 ? 1 : 0), st[0][1]) // dots
    if (st.length > 2) {
      f.beginPath()
      st.slice(0, Math.ceil(n)).forEach((p) => f.lineTo(...p))
    }
    f.stroke()
    n -= st.length
    if (n > 0 && i % 5 === 0) {
      const p = st[st.length - 1]
      f.fillRect(p[0] - h * 0.004, p[1], h * 0.008, h * (0.05 + rnd(i) * 0.12) * Math.min(1, n / 60))
    }
  })
  g.drawImage(fogC, 0, 0)
  // the frame of the window
  g.fillStyle = '#efe7d3'
  g.fillRect(0, 0, w, h * 0.035)
  g.fillRect(0, 0, w * 0.022, h)
  g.fillRect(w * 0.978, 0, w, h)
  g.fillRect(0, h * 0.965, w, h)
}
const r1171: Reel = {
  id: '1171',
  cls: 'Euclid',
  route: '#/scp/1171',
  ink: '#17302f',
  say: [
    [TX('Nobody breathed on this window.', 'Ninguém respirou nesta janela.'), TX('Someone is writing.', 'Alguém está escrevendo.')],
    [TX('A house in Queensland, 1958.', 'Uma casa em Queensland, 1958.'), TX('The windows never dry.', 'As janelas nunca secam.')],
    [TX('Its name is Beauremont. It is not human.', 'Chama-se Beauremont. Não é humano.'), TX('It complains about the neighbours.', 'Ele reclama dos vizinhos.')],
    [TX('The neighbours are us.', 'Os vizinhos somos nós.'), TX('It thinks you are one of its own.', 'Ele acha que você é da espécie dele.')],
  ],
  ask: TX('Rub the glass', 'Esfregue o vidro'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t, L } = s
    const en = L === 'en'
    if (b === 0) return pane(s, en ? 'CARBON GO HOME' : 'CARBONO VAI EMBORA', (k - 0.2) * 1.4, 0, 0.13)
    if (b === 2) return pane(s, en ? 'NOTHING AGAINST HUMANS. BUT IN MY STREET?' : 'NADA CONTRA HUMANOS. MAS NA MINHA RUA?', k * 1.3, 0, 0.1)
    if (b === 3) {
      if (k < 0.5) {
        // the house at night, one window lit wrong
        fill(s, '#0b1f2a')
        poly(g, '#12303c', [0, h * 0.8, w, h * 0.76, w, h, 0, h])
        g.fillStyle = '#c9bd99'
        g.fillRect(w * 0.26, h * 0.3, w * 0.48, h * 0.5)
        poly(g, '#5b3324', [w * 0.2, h * 0.32, w * 0.5, h * 0.1, w * 0.8, h * 0.32])
        for (let i = 0; i < 6; i++) {
          const odd = i === 4
          g.fillStyle = odd ? '#9fe3c0' : '#1a2b30'
          g.fillRect(w * (0.31 + (i % 3) * 0.145), h * (i < 3 ? 0.36 : 0.58), w * 0.09, h * 0.13)
          if (odd) glow(g, w * 0.5, h * 0.645, w * 0.22, [120, 255, 190], 0.4 + (s.calm ? 0 : Math.sin(t * 2) * 0.08))
        }
        return dark(s, w * 0.5, h * 0.5, w * 0.66, 0.8)
      }
      return pane(s, en ? 'AT LAST, SOMEONE TO TALK TO' : 'ATÉ QUE ENFIM ALGUÉM PARA CONVERSAR', (k - 0.5) * 2.4, 0, 0.12)
    }
    if (b === 1) return cell(s, [0, 0, 0])
    pane(s, en ? 'HELLO?' : 'OLÁ?', 1, ease(s.p) * 0.94, 0.14)
  },
  hit: (b) => {
    boom()
    if (b !== 1) for (let i = 0; i < 12; i++) hush({ f: 1500 + rnd(i) * 700, to: 1200, q: 8, dur: 0.12, vol: 0.09, at: 0.9 + i * 0.24 })
  },
  work: () => hush({ f: 1800 + Math.random() * 700, to: 2400, q: 9, dur: 0.1, vol: 0.09 }),
}
export const reels20 = [r294, r1171]
