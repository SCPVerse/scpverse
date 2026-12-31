// The tape of SCP-423: one page filmed for three minutes, played fast. The letters make room for somebody.
// Nobody is ever seen: only words that move over. Every frame is worked out from the time, so it runs backwards too.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
type Spot = [x: number, y: number]

const STORY = {
  en: ['In the queue there were a taxi driver, a nurse', ' and a young man with a trombone. At six the baker opened the door. Nobody asked about the trombone.', ', a man called Fred'],
  'pt-BR': ['Na fila havia um taxista, uma enfermeira', ' e um rapaz com um trombone. Às seis o padeiro abriu a porta. Ninguém perguntou do trombone.', ', um homem chamado Fred'],
}
/** Where each letter stands when a text is set in a column `cols` letters wide. */
const set = (t: string, cols: number): Spot[] => {
  const out: Spot[] = []
  let c = 0
  let r = 0
  for (const w of t.split(/(?<= )/)) {
    if (c + w.trimEnd().length > cols) (c = 0), r++
    for (let i = 0; i < w.length; i++) out.push([c++, r])
  }
  return out
}
/** The page at a moment: 0 as it was printed, 1 with him in it. */
const page = (g: G, L: 'en' | 'pt-BR', x: number, y: number, cw: number, cols: number, k: number, o: { calm: boolean; ink?: string }) => {
  const [a, b, mid] = STORY[L]
  const from = set(a + b, cols)
  const t = a + mid + b
  const to = set(t, cols)
  const lh = cw * 2.7
  g.font = `400 ${cw / 0.6}px 'Courier Prime', monospace`
  g.textBaseline = 'alphabetic'
  g.textAlign = 'left'
  for (let i = 0; i < t.length; i++) {
    if (t[i] === ' ') continue
    const his = i >= a.length && i < a.length + mid.length
    const p = i < a.length ? from[i] : his ? null : from[i - mid.length]
    if (o.calm) {
      // a fade in place of the walk
      g.globalAlpha = p ? 1 : k
      const q = k < 0.5 && p ? p : to[i]
      g.fillStyle = his ? '#1f2f55' : o.ink ?? '#33291f'
      g.fillText(t[i], x + q[0] * cw, y + q[1] * lh)
      continue
    }
    const e = his ? span(k, 0.34 + (i - a.length) * 0.018, 0.62 + (i - a.length) * 0.018) : span(k, 0.06 + rnd(i) * 0.2, 0.46 + rnd(i) * 0.2)
    if (his && e <= 0) continue
    const q = to[i]
    const s: Spot = p ?? [cols + 6 + rnd(i) * 8, q[1] + (rnd(i + 9) - 0.5) * 3]
    const hop = Math.sin(e * Math.PI) * (p && (p[0] !== q[0] || p[1] !== q[1]) ? 0.34 : his ? 0.2 : 0)
    g.globalAlpha = his ? Math.min(1, e * 3) : 1
    g.fillStyle = his ? '#1f2f55' : o.ink ?? '#33291f'
    g.fillText(t[i], x + mix(s[0], q[0], e) * cw, y + (mix(s[1], q[1], e) - hop * (rnd(i + 3) > 0.5 ? 1 : -1)) * lh)
  }
  g.globalAlpha = 1
}
const desk = (s: Shot, c = '#b98d5c') => {
  fill(s, c)
  const { g, w, h } = s
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgb(80 44 18 / ${0.05 + rnd(i) * 0.08})`
    g.fillRect(0, h * rnd(i + 40), w, 1 + rnd(i + 80) * 3)
  }
}
const sheet = (g: G, x: number, y: number, w: number, h: number) => {
  poly(g, 'rgb(40 18 4 / 0.35)', [x + 9, y + 12, x + w + 9, y + 12, x + w + 9, y + h + 12, x + 9, y + h + 12])
  poly(g, '#f8f1dd', [x, y, x + w, y, x + w, y + h, x, y + h])
}
/** A pocket watch. `turn` in whole rounds of the red hand. */
const watch = (g: G, x: number, y: number, r: number, turn: number) => {
  oval(g, 'rgb(40 18 4 / 0.35)', x + 5, y + 7, r)
  oval(g, '#b88f4b', x, y, r)
  oval(g, '#fbf6e6', x, y, r * 0.82)
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    g.strokeStyle = '#3b2c1a'
    g.lineWidth = i % 3 ? 2 : 4
    g.beginPath()
    g.moveTo(x + Math.sin(i * 0.5236) * r * 0.7, y - Math.cos(i * 0.5236) * r * 0.7)
    g.lineTo(x + Math.sin(i * 0.5236) * r * 0.6, y - Math.cos(i * 0.5236) * r * 0.6)
    g.stroke()
  }
  g.strokeStyle = '#b5382a'
  g.lineWidth = r * 0.07
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(x + Math.sin(turn * 6.2832) * r * 0.58, y - Math.cos(turn * 6.2832) * r * 0.58)
  g.stroke()
}

export const tape: Reel = {
  id: '423',
  cls: 'Safe',
  route: '/scp/423',
  ink: '#2b4a8f',
  say: [
    [TX('A second-hand book. The story is the one everybody knows.', 'Um livro usado. A história é a que todo mundo conhece.'), TX('Only this copy has a Fred in it.', 'Só que este exemplar tem um Fred.')],
    [TX('One page, three minutes, nobody touching it.', 'Uma página, três minutos, ninguém encostando.'), TX('The letters move over, as people do on a bench.', 'As letras chegam para o lado, como gente num banco.')],
    [TX('He crosses if there is less than a metre between two papers.', 'Ele passa se houver menos de um metro entre dois papéis.'), TX('What he had written in the journal goes with him.', 'O que ele tinha escrito no caderno vai junto.')],
    [TX('Somebody wrote a whole book with him as the hero.', 'Escreveram um livro inteiro com ele de herói.'), TX('He said thanks, and took a smaller part.', 'Ele agradeceu e ficou com um papel menor.')],
  ],
  ask: TX('Hold the page and make room between the lines', 'Segure a página e abra espaço entre as linhas'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, t } = s
    const L = s.L === 'en' ? 'en' : 'pt-BR'
    if (b === 0) {
      // spines on a shelf; one of them is a little out of line
      fill(s, '#3a2416')
      for (let row = 0; row < 2; row++) {
        const y = h * (0.02 + row * 0.5)
        let x = -w * 0.02
        for (let i = 0; x < w; i++) {
          const q = row * 40 + i
          const bw = w * (0.035 + rnd(q) * 0.04)
          const bh = h * (0.33 + rnd(q + 7) * 0.1)
          const out = row === 0 && i === 9 ? ease(k * 1.4) * h * 0.035 : 0
          g.fillStyle = ['#7c3528', '#2d4f69', '#a98235', '#43603f', '#5c4062', '#9a5733', '#2b3b52'][Math.floor(rnd(q + 3) * 7)]
          g.fillRect(x, y + h * 0.45 - bh + out, bw - 3, bh)
          g.fillStyle = 'rgb(240 224 180 / 0.6)'
          g.fillRect(x + bw * 0.2, y + h * 0.45 - bh * 0.8 + out, bw * 0.55, 4)
          g.fillRect(x + bw * 0.2, y + h * 0.45 - bh * 0.74 + out, bw * 0.55, 2)
          x += bw
        }
        poly(g, '#6b4527', [0, y + h * 0.45, w, y + h * 0.45, w, y + h * 0.495, 0, y + h * 0.495])
      }
      glow(g, w * 0.5, h * 0.24, w * 0.4, [255, 214, 150], 0.34)
    } else if (b === 2) {
      desk(s)
      const cw = w * 0.0235
      sheet(g, w * 0.07, h * 0.05, w * 0.72, h * 1.02)
      page(g, L, w * 0.125, h * 0.2, cw, 26, k, { calm: s.calm })
      watch(g, w * 0.892, h * 0.2, w * 0.078, k * 3)
      dark(s, w * 0.5, h * 0.5, w * 0.95, 0.5)
    } else if (b === 3) {
      desk(s, '#a87d4d')
      // the tape, and the red mark at a metre
      g.fillStyle = '#e8cb52'
      g.fillRect(0, h * 0.84, w, h * 0.075)
      for (let i = 0; i < 44; i++) {
        g.fillStyle = i === 34 ? '#b5382a' : '#3a2a18'
        g.fillRect(w * (0.96 - i * 0.022), h * 0.84, i === 34 ? 6 : 2, h * (i % 10 === 4 ? 0.05 : i % 5 ? 0.016 : 0.03))
      }
      const go = ease(span(k, 0, 0.36))
      const x = mix(-w * 0.2, w * 0.13, go)
      sheet(g, w * 0.68, h * 0.14, w * 0.26, h * 0.56)
      g.fillStyle = '#27395c'
      g.fillRect(x - 8, h * 0.27, w * 0.2 + 12, h * 0.36)
      sheet(g, x, h * 0.28, w * 0.19, h * 0.34)
      g.fillStyle = '#6d6258'
      for (let i = 0; i < 9; i++) g.fillRect(w * 0.705, h * (0.21 + i * 0.05), w * (0.17 + rnd(i) * 0.04), 4)
      // his lines leave the journal letter by letter
      const word = 'Fredestavaaquisóolhandoeagoravaiparaláverdeperto'
      g.font = `500 ${h * 0.046}px 'Fredoka', sans-serif`
      g.fillStyle = '#1f2f55'
      for (let i = 0; i < 40; i++) {
        const e = span(k, 0.4 + rnd(i) * 0.24, 0.66 + rnd(i) * 0.26)
        const ax = x + w * (0.02 + (i % 10) * 0.0155)
        const ay = h * (0.37 + Math.floor(i / 10) * 0.06)
        const bx = w * (0.71 + rnd(i + 20) * 0.2)
        const by = h * (0.22 + rnd(i + 60) * 0.42)
        g.globalAlpha = s.calm ? 1 - e : 1 - span(e, 0.86, 1)
        const q = s.calm ? 0 : e
        g.fillText(word[i % word.length], mix(ax, bx, q), mix(ay, by, q) - Math.sin(q * Math.PI) * h * (0.05 + rnd(i + 5) * 0.12) + Math.sin(q * 20 + i) * 5)
      }
      g.globalAlpha = 1
      dark(s, w * 0.5, h * 0.5, w * 0.9, 0.5)
    } else {
      // one line has to move up and one has to move down
      desk(s, '#8d6942')
      const p = ease(s.p)
      sheet(g, w * 0.08, -h * 0.05, w * 0.84, h * 1.1)
      const T = L === 'en' ? ['She broke her loaf in two', 'and gave him the bigger half.', 'The young man felt that', 'this called for music.', 'Fred stepped back a little'] : ['Ela partiu o pão no meio', 'e deu a ele a metade maior.', 'O rapaz achou que aquilo', 'pedia música.', 'Fred chegou mais para trás']
      const z = h * 0.056
      const room = p * h * 0.125
      g.font = `400 ${z}px 'Courier Prime', monospace`
      g.textAlign = 'center'
      g.fillStyle = '#33291f'
      ;[0.17, 0.33, 0.55, 0.71].forEach((y, i) => g.fillText(T[i], w * 0.5, h * y + (i < 2 ? -room * 0.35 : room)))
      const cw = z * 0.6
      const last = T[4]
      g.fillStyle = '#1f2f55'
      g.textAlign = 'left'
      for (let i = 0; i < last.length; i++) {
        const e = span(s.p, 0.42 + (i / last.length) * 0.4, 0.58 + (i / last.length) * 0.4)
        if (e <= 0) continue
        g.globalAlpha = e
        const x = w * 0.5 + (i - last.length / 2) * cw
        g.fillText(last[i], s.calm ? x : mix(w * 0.94, x, e), h * 0.485 + (s.calm ? 0 : (1 - e) * (rnd(i) - 0.5) * h * 0.1))
      }
      g.globalAlpha = 1
      // two thumbs, where somebody is holding the paper open
      if (s.hold || s.p > 0) for (const d of [-1, 1]) {
        g.save()
        g.translate(w * (0.5 + d * 0.43), h * 0.62)
        g.rotate(d * (0.5 - p * 0.12))
        oval(g, 'rgb(40 18 4 / 0.3)', 4, 8, w * 0.045, h * 0.13)
        g.fillStyle = '#b98362'
        g.beginPath()
        g.ellipse(0, 0, w * 0.043, h * 0.12, 0, Math.PI, 0)
        g.lineTo(w * 0.047, h * 0.62)
        g.lineTo(-w * 0.047, h * 0.62)
        g.fill()
        oval(g, '#e0b49b', 0, -h * 0.062, w * 0.027, h * 0.042)
        g.restore()
      }
      glow(g, w * 0.5, h * 0.42, w * 0.5, [255, 236, 190], 0.16 + (s.calm ? 0 : Math.sin(t) * 0.02))
      dark(s, w * 0.5, h * 0.5, w * 0.95, 0.55)
    }
  },
  hit: (b) => {
    if (b === 0) hush({ f: 900, to: 500, q: 0.8, dur: 0.7, vol: 0.05, at: 1.2, attack: 0.2 })
    if (b === 2 || b === 3) for (let i = 0; i < 70; i++) hush({ f: 2600 + Math.random() * 3400, q: 3, dur: 0.03, vol: 0.025, at: (b === 2 ? 0.8 : 2.4) + Math.random() * 3, attack: 0.002 })
    if (b === 4) note({ f: 262, dur: 2, vol: 0.02, type: 'triangle', attack: 0.6 })
  },
  work: (p) => hush({ f: 2800 + p * 2000, q: 3, dur: 0.03, vol: 0.03, attack: 0.002 }),
}
