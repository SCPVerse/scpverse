// The tape of SCP-738: the lawyer's forty-one hours, played fast. The camera never sees anybody on the throne, only the paper.
// Your part is to find the word he was still asking about.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const V = '#5f2a8c', VD = '#3f1863', M = '#6d2a1b', ML = '#91452c', B = '#c99b3a', SK = '#f6ebcd', INK = '#2a1636'
const rect = (g: CanvasRenderingContext2D, c: string, x: number, y: number, w: number, h: number, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }

/** The cell from the corner camera: throne, desk, straight chair. `u` is a hundredth of the height. */
const room = (s: Shot, l = 1) => {
  const { g, w, h } = s
  const c = (r: number, q: number, b: number) => `rgb(${Math.round(r * l)} ${Math.round(q * l)} ${Math.round(b * l)})`
  fill(s, c(203, 198, 187))
  g.fillStyle = c(164, 156, 143)
  g.fillRect(0, h * 0.62, w, h)
  g.fillStyle = c(140, 132, 120)
  g.fillRect(0, h * 0.61, w, h * 0.014)
}
const throne = (s: Shot, x: number, y: number, u: number, turn = 1) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.scale(u * turn, u)
  g.fillStyle = M
  g.beginPath()
  g.moveTo(-19, 0); g.lineTo(-19, -42); g.quadraticCurveTo(-18, -56, -9, -60); g.quadraticCurveTo(0, -68, 9, -60); g.quadraticCurveTo(18, -56, 19, -42); g.lineTo(19, 0)
  g.fill()
  g.fillStyle = V
  g.beginPath()
  g.moveTo(-15, 0); g.lineTo(-15, -41); g.quadraticCurveTo(-14, -52, -7, -55); g.quadraticCurveTo(0, -61, 7, -55); g.quadraticCurveTo(14, -52, 15, -41); g.lineTo(15, 0)
  g.fill()
  for (let i = 0; i < 11; i++) oval(g, VD, ((i % 3) - 1) * 8 + (Math.floor(i / 3) % 2 ? 4 : 0), -48 + Math.floor(i / 3) * 10, 1.1)
  oval(g, B, 0, -64, 4)
  oval(g, V, 0, -64, 1.7)
  g.restore()
}
const desk = (s: Shot, x: number, y: number, u: number) => {
  const { g } = s
  rect(g, M, x - 46 * u, y, 92 * u, 27 * u)
  rect(g, ML, x - 50 * u, y - 4 * u, 100 * u, 5 * u, u)
  rect(g, B, x - 50 * u, y + u, 100 * u, 1.2 * u)
  for (const k of [-1, 1]) for (let i = 0; i < 2; i++) rect(g, ML, x + k * 32 * u - 11 * u, y + (5 + i * 11) * u, 22 * u, 8.5 * u, u), oval(g, B, x + k * 32 * u, y + (9.2 + i * 11) * u, 1.3 * u)
}
/** A pile of written pages, zigzag, `n` leaves high. */
const pile = (g: CanvasRenderingContext2D, x: number, y: number, u: number, n: number, seed: number) => {
  for (let i = 0; i < n; i++) rect(g, i % 2 ? '#e6d8ae' : SK, x - 11 * u + (rnd(i + seed) - 0.5) * 2 * u, y - (i + 1) * 1.25 * u, 22 * u, 1.15 * u)
}
const quill = (g: CanvasRenderingContext2D, x: number, y: number, u: number, a = 0) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(u, u)
  g.strokeStyle = INK
  g.lineWidth = 0.7
  g.beginPath()
  g.moveTo(0, 0); g.lineTo(3.4, -9)
  g.stroke()
  g.fillStyle = '#fffaf0'
  g.beginPath()
  g.moveTo(3, -8); g.quadraticCurveTo(0, -20, 14, -28); g.quadraticCurveTo(14, -14, 3, -8)
  g.fill()
  g.restore()
}
/** From behind, in the straight chair. He sinks as the hours go by. */
const lawyer = (s: Shot, x: number, y: number, u: number, tired: number, up = 0) => {
  const { g } = s
  g.save()
  g.translate(x, y - up * 16 * u)
  g.scale(u, u)
  g.save()
  g.translate(0, tired * 6)
  g.rotate(tired * 0.16)
  oval(g, '#2c3a4e', 0, -13, 13, 15)
  g.fillStyle = '#2c3a4e'
  g.fillRect(-13, -13, 26, 16)
  oval(g, '#d9a27c', tired * 2, -33 + tired * 4, 6.4, 7.6)
  oval(g, '#4a3a30', tired * 2, -35 + tired * 4, 6.8, 6.8)
  g.restore()
  g.restore()
  rect(g, M, x - 15 * u, y - 19 * u, 30 * u, 26 * u, 2 * u)
  rect(g, V, x - 12.5 * u, y - 16.500 * u, 25 * u, 18 * u, 1.500 * u)
}
/** One page with real words on it, large. */
const page = (s: Shot, lines: string[], x: number, y: number, z: number, wrote = 1) => {
  const { g, h } = s
  g.font = `italic 500 ${z}px 'Palatino Linotype', Palatino, 'EB Garamond', Georgia, serif`
  g.textAlign = 'left'
  g.fillStyle = INK
  let n = Math.floor(lines.join('').length * wrote)
  lines.forEach((t, i) => { if (n > 0) g.fillText(t.slice(0, n), x, y + i * z * 1.45); n -= t.length })
  void h
}

export const tape: Reel = {
  id: '738',
  cls: 'Keter',
  route: '/scp/738',
  ink: '#7a3fae',
  say: [
    [TX('A lawyer of the Foundation sits down.', 'Um advogado da Fundação se senta.'), TX('The throne turns round. On camera, it is empty.', 'O trono se vira. Na câmera, está vazio.')],
    [TX('A desk, a chair and a throne. Sit down, and a voice sells you what you want.', 'Uma mesa, uma cadeira e um trono. Sente-se, e uma voz vende o que você quer.'), TX('The more you want it, the more the price hurts.', 'O preço dói tanto quanto você quer.')],
    [TX('Hour 1. Hour 12. Hour 41.', 'Hora 1. Hora 12. Hora 41.'), TX('By the end they were arguing about one word: “shall”.', 'No fim, discutiam uma palavra: “deverá”.')],
    [TX('Page 900 and something.', 'Página 900 e tantas.'), TX('He passed out from exhaustion, with no deal closed. In his pocket, a red envelope: come back.', 'Ele desmaiou de cansaço, sem fechar o trato. No bolso, um envelope vermelho: volte.')],
  ],
  ask: TX('Find the word they were stuck on', 'Ache a palavra em que eles pararam'),
  way: 'find',
  spot: [0.42, 0.44],
  draw(s) {
    const { g, w, h, b, k, t, calm } = s
    const u = h * 0.0088
    const x = w * 0.5, y = h * 0.6
    if (b === 0 || b === 1) {
      room(s)
      const q = b ? 1 : ease((k - 0.42) * 2.6)
      const turn = calm ? 1 : Math.max(0.04, Math.abs(Math.cos(Math.PI * (b ? 0 : q))))
      throne(s, x, y, u, turn)
      desk(s, x, y, u)
      if (q > 0.6) rect(g, SK, x - 9 * u, y - 5.5 * u, 18 * u, 2 * u), quill(g, x + 5 * u, y - 5 * u, u * 0.8, calm ? 0 : Math.sin(t * 5) * 0.08)
      lawyer(s, x - 4 * u, h * 0.97 + (b ? 0 : (1 - ease(k * 3)) * h * 0.4), u * 1.15, 0)
    } else if (b === 2) {
      // the light never changes in there: only the paper and the shoulders do
      room(s)
      const n = calm ? 0.7 : k
      throne(s, x, y, u)
      desk(s, x, y, u)
      pile(g, x - 34 * u, y - 4 * u, u, Math.floor(n * 40), 3)
      pile(g, x + 35 * u, y - 4 * u, u, Math.floor(Math.max(0, n - 0.3) * 46), 9)
      rect(g, SK, x - 9 * u, y - 5.5 * u, 18 * u, 2 * u)
      quill(g, x + (calm ? 0 : Math.sin(t * 7) * 7) * u, y - 5 * u, u * 0.9, calm ? 0 : Math.sin(t * 6) * 0.1)
      lawyer(s, x - 4 * u, h * 0.97, u * 1.15, n * 0.9)
      const cx = w * 0.86, cy = h * 0.2, r = h * 0.1
      oval(g, '#54504d', cx, cy, r)
      oval(g, '#fbfaf5', cx, cy, r * 0.87)
      g.strokeStyle = '#2b2726'
      g.lineCap = 'round'
      for (const [a, l, wd] of [[n * 41 * (Math.PI / 6), 0.48, 0.11], [n * 6 * Math.PI, 0.7, 0.07]]) { g.lineWidth = r * wd; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * r * l, cy - Math.cos(a) * r * l); g.stroke() }
    } else if (b === 3) {
      room(s, mix(1, 0.9, k))
      const go = span(k, 0.18, 0.42)
      throne(s, x, y, u)
      desk(s, x, y, u)
      // the papers go home by themselves
      const back = 1 - span(k, 0.4, 0.62)
      pile(g, x - 34 * u, y - 4 * u, u, Math.floor(back * 40), 3)
      pile(g, x + 35 * u, y - 4 * u, u, Math.floor(back * 32), 9)
      if (go < 1) lawyer(s, x - 4 * u - go * w * 0.3, h * 0.97 + go * h * 0.25, u * 1.15, 1 - go * 0.7, Math.sin(go * Math.PI))
      else {
        rect(g, M, x - 21 * u, h * 0.97 - 22 * u, 34 * u, 40 * u, 2 * u)
        rect(g, V, x - 18 * u, h * 0.97 - 19 * u, 28 * u, 21 * u, 1.5 * u)
      }
      const e = span(k, 0.66, 0.82)
      if (e > 0) {
        const ew = h * 0.62 * e, eh = ew * 0.62, ex = w * 0.5, ey = h * 0.42
        g.save()
        g.translate(ex, ey)
        g.rotate(-0.08)
        rect(g, '#b3202b', -ew / 2, -eh / 2, ew, eh)
        poly(g, '#8a121c', [-ew / 2, -eh / 2, 0, eh * 0.16, ew / 2, -eh / 2])
        poly(g, '#d03a42', [-ew / 2, -eh / 2, 0, eh * 0.09, ew / 2, -eh / 2])
        oval(g, B, 0, eh * 0.09, ew * 0.07)
        g.restore()
      }
    } else {
      // page nine hundred and something, close enough to read
      fill(s, '#64261a')
      const pw = Math.min(w * 0.94, h * 1.9)
      rect(g, SK, w * 0.5 - pw / 2, h * 0.08, pw, h * 1.2)
      const en = s.L === 'en'
      const z = Math.min(h * 0.076, w * 0.042)
      const [li, pre, post] = en
        ? [['“Could” holds for as long as one must.', '“Must” means that, when all is said,', '', 'unless they do not. For the meaning', 'of “unless”, see page 11.'], 'the undersigned', 'receive it,']
        : [['“Poderia” vale enquanto a pessoa precisar.', '“Precisar” quer dizer que, no fim,', '', 'salvo se não receber. Para o sentido', 'de “salvo”, ver a página 11.'], 'quem assina', 'receber,']
      const wd = en ? 'shall' : 'deverá'
      const f = s.p
      const gap = z * 0.62
      const plain = `italic 500 ${z}px 'Palatino Linotype', Palatino, 'EB Garamond', Georgia, serif`
      const cx = w * 0.42, cy = h * 0.44 + z * 0.3
      g.font = `italic 700 ${z}px 'Palatino Linotype', Palatino, 'EB Garamond', Georgia, serif`
      const m = g.measureText(wd).width
      g.font = plain
      const x0 = cx - m / 2 - gap - g.measureText(pre).width
      page(s, li, x0, cy - z * 1.45 * 2, z)
      g.fillText(pre, x0, cy)
      g.fillText(post, cx + m / 2 + gap, cy)
      g.font = `italic 700 ${z * mix(1, 1.18, ease(f))}px 'Palatino Linotype', Palatino, 'EB Garamond', Georgia, serif`
      g.textAlign = 'center'
      rect(g, `rgb(95 42 140 / ${0.12 + f * 0.88})`, cx - m / 2 - z * 0.24, cy - z * 0.86, m + z * 0.48, z * 1.18, z * 0.1)
      g.fillStyle = f > 0.5 ? '#fffaf0' : INK
      g.fillText(wd, cx, cy)
      if (!calm || f > 0) quill(g, w * 0.5 + pw * 0.36, h * 0.92, h * 0.012, calm ? 0 : Math.sin(t * 1.5) * 0.04)
    }
    dark(s, w * 0.5, h * 0.5, w * 0.95, b === 4 ? 0.3 : 0.42)
  },
  hit: (b) => {
    if (b === 0) note({ f: 92, to: 70, type: 'triangle', dur: 1.2, vol: 0.05, at: 1.6, attack: 0.3 })
    if (b === 2) for (let i = 0; i < 16; i++) hush({ f: 3600 + rnd(i) * 1400, q: 2.4, type: 'bandpass', dur: 0.09, vol: 0.022, at: i * 0.26 })
    if (b === 3) hush({ f: 1800, to: 5200, q: 0.8, type: 'bandpass', dur: 0.5, vol: 0.05, at: 2.2, attack: 0.1 })
  },
  work: (p) => {
    if (Math.random() < 0.08) hush({ f: 3800 + p * 1600, q: 2.4, type: 'bandpass', dur: 0.07, vol: 0.02 })
  },
}
