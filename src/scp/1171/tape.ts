// SCP-1171: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, type Shot, fill, glow, oval, rnd, poly, dark, cell, ease } from '../../views/tapes/kit'
import { write } from '../../ui/finger'
import { note, hush } from '../../audio/sound'

const boom = () => note({ f: 60, to: 34, dur: 1.6, vol: 0.18, attack: 0.03 })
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
export const tape: Reel = {
  id: '1171',
  cls: 'Euclid',
  route: '/scp/1171',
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
