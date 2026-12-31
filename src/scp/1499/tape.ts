// The tape of SCP-1499: the camera of the test room. While the mask is on there is nobody to film, so the picture is black and
// only the radio goes on; the image comes back in the seconds when the mask is off. From the article: the radio that keeps
// working, the same place each time, the rough voices, and the doubt about what they are.
import { hush, note } from '../../audio/sound'
import { ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
const line = (g: G, c: string, w: number, p: number[]) => {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = g.lineJoin = 'round'
  g.beginPath()
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
  g.stroke()
}
/** The mask, u tall. */
const gp5 = (g: G, x: number, y: number, u: number) => {
  oval(g, '#6d7469', x, y, u * 0.41, u * 0.47)
  oval(g, '#bfc4b8', x - u * 0.02, y - u * 0.02, u * 0.37, u * 0.43)
  g.fillStyle = '#6d7d63'
  g.fillRect(x - u * 0.17, y + u * 0.36, u * 0.34, u * 0.26)
  g.fillStyle = '#90a184'
  g.fillRect(x - u * 0.15, y + u * 0.36, u * 0.07, u * 0.26)
  for (const s of [-1, 1]) {
    oval(g, '#5b6259', x + s * u * 0.18, y - u * 0.04, u * 0.155)
    oval(g, '#d5d8cd', x + s * u * 0.18, y - u * 0.04, u * 0.135)
    oval(g, '#2a342c', x + s * u * 0.18, y - u * 0.04, u * 0.105)
    oval(g, '#93a889', x + s * u * 0.18 - u * 0.035, y - u * 0.075, u * 0.028)
  }
  oval(g, '#2f3530', x, y + u * 0.23, u * 0.05)
}
/** The room and the chair. up: how far the mask is from the face; null: nobody there. */
const room = (s: Shot, up: number | null) => {
  const { g, w, h } = s
  fill(s, '#dfe3da')
  g.fillStyle = '#bcc8b5'
  g.fillRect(0, h * 0.44, w, h * 0.24)
  g.fillStyle = '#93a889'
  g.fillRect(0, h * 0.435, w, h * 0.012)
  g.fillStyle = '#a5ada0'
  g.fillRect(0, h * 0.68, w, h * 0.32)
  const x = w * 0.5
  // clock
  oval(g, '#6f7d6e', w * 0.2, h * 0.2, h * 0.075)
  oval(g, '#fbfcf8', w * 0.2, h * 0.2, h * 0.063)
  line(g, '#23262a', h * 0.008, [w * 0.2, h * 0.2, w * 0.2 + h * 0.03, h * 0.215])
  line(g, '#23262a', h * 0.005, [w * 0.2, h * 0.2, w * 0.2 + h * 0.012 * (s.b + 1), h * 0.155])
  // the chair
  oval(g, 'rgb(60 70 58 / 0.35)', x, h * 0.93, h * 0.24, h * 0.03)
  line(g, '#4b5745', h * 0.02, [x - h * 0.14, h * 0.92, x - h * 0.14, h * 0.66, x + h * 0.14, h * 0.66, x + h * 0.14, h * 0.92])
  g.fillStyle = '#6d7d63'
  g.fillRect(x - h * 0.16, h * 0.4, h * 0.32, h * 0.19)
  g.fillRect(x - h * 0.17, h * 0.65, h * 0.34, h * 0.035)
  if (up === null) return
  // whoever is in it
  poly(g, '#2f4a55', [x - h * 0.13, h * 0.42, x + h * 0.13, h * 0.42, x + h * 0.15, h * 0.68, x - h * 0.15, h * 0.68])
  oval(g, '#2f4a55', x, h * 0.42, h * 0.13, h * 0.05)
  line(g, '#23363f', h * 0.075, [x - h * 0.07, h * 0.68, x - h * 0.09, h * 0.8, x - h * 0.08, h * 0.91])
  line(g, '#23363f', h * 0.075, [x + h * 0.07, h * 0.68, x + h * 0.09, h * 0.8, x + h * 0.08, h * 0.91])
  g.fillStyle = '#8a5637'
  g.fillRect(x - h * 0.03, h * 0.33, h * 0.06, h * 0.08)
  oval(g, '#9b6541', x, h * 0.28, h * 0.062, h * 0.08)
  oval(g, '#2a1c15', x, h * 0.225, h * 0.066, h * 0.042)
  oval(g, '#2a1c15', x - h * 0.023, h * 0.282, h * 0.007)
  oval(g, '#2a1c15', x + h * 0.023, h * 0.282, h * 0.007)
  const my = mix(h * 0.275, h * 0.6, up)
  for (const q of [-1, 1]) line(g, '#2f4a55', h * 0.052, [x + q * h * 0.13, h * 0.45, x + q * h * 0.2, mix(h * 0.5, h * 0.62, up), x + q * h * 0.085, my + h * 0.05])
  gp5(g, x, my, h * 0.2)
  for (const q of [-1, 1]) oval(g, '#9b6541', x + q * h * 0.082, my + h * 0.05, h * 0.024)
}
/** Nothing to see: only the level of the radio. rough 1: grit. 0: a clean note. */
const dead = (s: Shot, rough: number, loud: number, c = '#93a889') => {
  const { g, w, h, t } = s
  fill(s, '#070907')
  const q = s.calm ? 3 : t
  const pts: number[] = []
  for (let i = 0; i <= 150; i++) {
    const a = i / 150
    const env = Math.sin(a * Math.PI) ** 0.7
    // one shape turns into the next, slowly: nothing on this black screen blinks
    const n = Math.floor(q * 2.4), f = ease(q * 2.4 - n), cell = Math.floor(i * 1.7)
    const grit = (mix(rnd(cell + n * 13), rnd(cell + (n + 1) * 13), f) - 0.5) * 1.8 * (0.45 + 0.55 * Math.abs(Math.sin(q * 1.9 + a * 5)))
    const clean = Math.sin(a * 34 - q * 5) * 0.62
    pts.push(w * (0.1 + a * 0.8), h * 0.44 + env * loud * h * 0.23 * mix(clean, grit, rough))
  }
  line(g, 'rgb(147 168 137 / 0.18)', h * 0.026, pts)
  line(g, c, h * 0.008, pts)
  oval(g, '#c4391f', w * 0.1, h * 0.12, h * 0.014)
}
/** The other side, as somebody would draw it from the sound: only shapes. */
const towers = (s: Shot, a: number) => {
  const { g, w, h } = s
  for (let i = 0; i < 9; i++) {
    const x = w * (0.04 + i * 0.115), t = h * (0.2 + rnd(i) * 0.22), r = w * (0.018 + rnd(i + 4) * 0.014)
    poly(g, `rgb(147 168 137 / ${a * (0.25 + rnd(i + 8) * 0.2)})`, [x - r, h * 0.72, x - r * 0.6, t + h * 0.12, x, t, x + r * 0.6, t + h * 0.12, x + r, h * 0.72])
  }
}

export const tape: Reel = {
  id: '1499',
  cls: 'Safe',
  route: '/scp/1499',
  ink: '#93a889',
  say: [
    [TX('Watch the chair. He seals the mask and counts to one.', 'Olhe para a cadeira. Ele veda a máscara e conta até um.'), TX('The camera has nobody to film now. The radio goes on.', 'Agora a câmera não tem quem filmar. O rádio continua.')],
    [TX('A Soviet gas mask. It passes the seal test.', 'Uma máscara de gás soviética. Ela passa no teste de vedação.'), TX('Off again, and he is back in the same chair.', 'Tirou, e ele está de novo na mesma cadeira.')],
    [TX('Over there: black towers, and tall things with rough voices.', 'Do outro lado: torres pretas e seres altos, de voz áspera.'), TX('The next one to wear it starts where the last one stopped.', 'Quem usa depois começa onde o último parou.')],
    [TX('In the last test, the voices all stopped at once.', 'No último teste, as vozes pararam todas de uma vez.'), TX('He swears it was another place. The Foundation says hallucination.', 'Ele jura que era outro lugar. A Fundação fala em alucinação.')],
  ],
  ask: TX('Tune the radio until the voices come clear', 'Afine o rádio até as vozes ficarem claras'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      if (k < 0.52) room(s, 1 - span(k, 0.08, 0.38))
      else if (k < 0.62) room(s, null)
      else dead(s, 0.55, 0.4)
    } else if (b === 1) {
      if (k < 0.34) dead(s, 0.5, 0.35)
      else room(s, span(k, 0.4, 0.7))
    } else if (b === 2) {
      dead(s, 1, k > 0.46 && k < 0.6 ? 0.05 : 0.95)
      towers(s, 0.7 * span(k, 0.05, 0.4) * (1 - span(k, 0.9, 1)))
    } else if (b === 3) {
      if (k < 0.6) dead(s, 1 - span(k, 0.05, 0.4) * 0.9, k > 0.45 ? 0.012 : 1)
      else room(s, 0.98)
    } else {
      // the dial, and what the voices turn into
      const p = s.p
      dead(s, (1 - ease(p)) * 0.98, mix(1, 0.62, p), p > 0.96 ? '#e9e6c0' : '#93a889')
      towers(s, 0.6 * (1 - p))
      // almost the board of a platform, never quite
      const y = h * 0.13
      const n = 13
      const cw = (w * 0.56) / n
      for (let i = 0; i < n; i++) {
        const x = w * 0.22 + i * cw
        g.fillStyle = `rgb(233 230 192 / ${0.09 + 0.16 * p})`
        g.fillRect(x + 1.5, y, cw - 3, h * 0.105)
        const on = Math.max(0, p - rnd(i) * 0.5) * 1.6
        if (on <= 0 || i === 4 || i === 9) continue
        for (let j = 0; j < 4; j++) {
          if (rnd(i * 7 + j) < 0.35) continue
          g.fillStyle = `rgb(233 230 192 / ${Math.min(0.75, on * 0.7)})`
          const v = j < 2
          g.fillRect(x + cw * (v ? 0.24 + j * 0.42 : 0.26), y + h * (v ? 0.02 : 0.02 + (j - 2) * 0.052), v ? cw * 0.12 : cw * 0.46, v ? h * 0.064 : h * 0.012)
        }
      }
      const cx = w * 0.5, cy = h * 0.79, r = h * 0.12
      oval(g, '#2f3530', cx, cy, r * 1.22)
      oval(g, '#6d7d63', cx, cy, r * 1.08)
      oval(g, '#8a9a7f', cx, cy, r * 0.82)
      const a = -2.3 + p * 4.6
      line(g, '#10140e', h * 0.018, [cx + Math.sin(a) * r * 0.2, cy - Math.cos(a) * r * 0.2, cx + Math.sin(a) * r * 0.78, cy - Math.cos(a) * r * 0.78])
      for (let i = 0; i <= 10; i++) {
        const e = -2.3 + i * 0.46
        line(g, i / 10 <= p + 0.01 ? '#e9e6c0' : '#4b5745', h * 0.009, [cx + Math.sin(e) * r * 1.34, cy - Math.cos(e) * r * 1.34, cx + Math.sin(e) * r * 1.5, cy - Math.cos(e) * r * 1.5])
      }
      if (p > 0.9) glow(g, cx, h * 0.44, h * 0.5, [233, 230, 192], 0.14 * (p - 0.9) * 10)
    }
  },
  hit: (b) => {
    const rough = (at: number, n: number) => { for (let i = 0; i < n; i++) note({ f: 58 + (i % 3) * 7, to: 50, type: 'sawtooth', dur: 0.24, vol: 0.05, at: at + i * 0.33 }), hush({ f: 420, q: 2, dur: 0.22, vol: 0.05, at: at + i * 0.33 }) }
    if (b === 0) hush({ f: 1500, to: 520, q: 5, dur: 0.5, vol: 0.12, at: 1.5 }), hush({ f: 800, to: 1500, q: 1.6, dur: 1, vol: 0.09, at: 2.2, attack: 0.4 })
    if (b === 1) hush({ f: 420, to: 1700, q: 2.5, dur: 0.26, vol: 0.16, at: 1.4 })
    if (b === 2) rough(0.2, 7)
    if (b === 3) [110, 165, 220].forEach((f) => note({ f, type: 'triangle', dur: 2.2, vol: 0.05, at: 0.2, attack: 0.7 }))
  },
  work: (p) => {
    if (p < 0.75) hush({ f: 420 + p * 500, q: 2 + p * 5, dur: 0.12, vol: 0.09 * (1 - p) }), note({ f: 58 + p * 50, type: 'sawtooth', dur: 0.13, vol: 0.05 * (1 - p) })
    note({ f: [196, 247, 330][Math.min(2, Math.floor(p * 3))], dur: 0.35, vol: 0.02 + p * 0.05, attack: 0.05 })
  },
}
