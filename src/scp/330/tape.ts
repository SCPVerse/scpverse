// The tape of SCP-330: a bowl that counts, and a note that is always in front of you. No blood, here or on the page.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'
type G = CanvasRenderingContext2D
const SW = ['#ff6a13', '#e0245e', '#0fb79a', '#ffd21a', '#8a55e0', '#74c81f', '#1b8ff2', '#d61f2c', '#f7f7f2']
const sweet = (g: G, x: number, y: number, r: number, a: number, i: number, m = 1) => {
  const c = SW[i % SW.length]
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.globalAlpha *= m
  for (const d of [-1, 1]) {
    poly(g, c, [d * r * 0.7, 0, d * r * 1.75, -r * 0.62, d * r * 1.5, 0, d * r * 1.75, r * 0.62])
    poly(g, 'rgb(0 0 0 / 0.16)', [d * r * 0.7, 0, d * r * 1.75, r * 0.62, d * r * 1.5, 0])
  }
  oval(g, c, 0, 0, r, r * 0.82)
  if (i % 3 === 0) for (let q = -1; q < 2; q++) oval(g, 'rgb(255 255 255 / 0.55)', q * r * 0.5, 0, r * 0.1, r * 0.7, 0.3)
  oval(g, 'rgb(255 255 255 / 0.5)', -r * 0.3, -r * 0.32, r * 0.26, r * 0.15, -0.5)
  g.restore()
}
/** The bowl from the side, heaped. r is half its width; y is the rim. */
const bowl = (g: G, x: number, y: number, r: number, full = 1, t = 0) => {
  const n = Math.floor(34 * full)
  for (let i = 0; i < n; i++) {
    const row = i < 14 ? 0 : i < 25 ? 1 : 2
    const m = [14, 11, 9][row]
    const j = i - [0, 14, 25][row]
    sweet(g, x + (((j + 0.5) / m) * 2 - 1) * r * (0.92 - row * 0.2), y - r * (0.03 + row * 0.15) + (rnd(i) - 0.5) * r * 0.07, r * 0.115, rnd(i + 7) * 3 + Math.sin(t + i) * 0.02, i * 5 + 1)
  }
  const q = g.createLinearGradient(x - r, 0, x + r, 0)
  for (const [k, c] of [[0, '#5d6d70'], [0.18, '#eef4f3'], [0.34, '#9fb0b1'], [0.62, '#d7e0df'], [0.84, '#6d7d80'], [1, '#aebbbb']] as const) q.addColorStop(k, c)
  g.fillStyle = q
  g.beginPath()
  g.moveTo(x - r, y)
  g.bezierCurveTo(x - r * 0.94, y + r * 0.6, x - r * 0.5, y + r * 0.78, x - r * 0.36, y + r * 0.8)
  g.lineTo(x + r * 0.36, y + r * 0.8)
  g.bezierCurveTo(x + r * 0.5, y + r * 0.78, x + r * 0.94, y + r * 0.6, x + r, y)
  g.fill()
  g.strokeStyle = '#f4f9f8'
  g.lineWidth = r * 0.035
  g.beginPath()
  g.moveTo(x - r * 1.02, y)
  g.lineTo(x + r * 1.02, y)
  g.stroke()
}
const paper = (g: G, x: number, y: number, u: number, a: number, L: 'en' | 'pt-BR') => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.shadowColor = 'rgb(0 0 0 / 0.5)'
  g.shadowBlur = 18
  g.shadowOffsetY = 6
  g.fillStyle = '#f7f1df'
  g.fillRect(-u, -u * 0.52, u * 2, u * 1.04)
  g.shadowColor = 'transparent'
  g.fillStyle = 'rgb(255 250 214 / 0.55)'
  g.fillRect(-u * 0.24, -u * 0.64, u * 0.48, u * 0.22)
  g.fillStyle = '#27336e'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `600 ${u * 0.3}px 'Segoe Print', 'Patrick Hand', 'Bradley Hand', 'Chalkboard SE', 'Fredoka', cursive`
  const q = L === 'en' ? ['no more than', 'two, please!!'] : ['no máximo', 'dois, por favor!!']
  q.forEach((v, i) => g.fillText(v, 0, (i - 0.5) * u * 0.42 + u * 0.05, u * 1.84))
  g.restore()
}
/** A gloved hand and sleeve reaching from the right. x, y is where the fingers close. */
const hand = (g: G, x: number, y: number, u: number, coat: string, glove: string) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.lineCap = 'round'
  g.strokeStyle = coat
  g.lineWidth = 96
  g.beginPath()
  g.moveTo(190, -54)
  g.lineTo(640, -230)
  g.stroke()
  g.strokeStyle = glove
  g.lineWidth = 58
  g.beginPath()
  g.moveTo(92, -26)
  g.lineTo(158, -48)
  g.stroke()
  g.lineWidth = 26
  for (const [a, b, c, d] of [[84, -48, 34, -50], [80, -30, 14, -28], [82, -10, 18, -6], [104, 10, 40, 18]]) {
    g.beginPath()
    g.moveTo(a, b)
    g.quadraticCurveTo((a + c) / 2, b - 10, c, d)
    g.stroke()
  }
  g.restore()
}
/** A glove with nobody in it. */
const limp = (g: G, x: number, y: number, u: number, a: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.scale(u, u)
  g.strokeStyle = g.fillStyle = '#f0ede2'
  g.lineCap = 'round'
  g.beginPath()
  g.roundRect(-34, -30, 76, 58, 14)
  g.fill()
  g.lineWidth = 17
  for (let i = 0; i < 4; i++) {
    g.beginPath()
    g.moveTo(-28, -22 + i * 15)
    g.quadraticCurveTo(-62, -30 + i * 18, -84 + Math.abs(i - 1.5) * 10, -20 + i * 17)
    g.stroke()
  }
  g.beginPath()
  g.moveTo(-8, -24)
  g.lineTo(-30, -58)
  g.stroke()
  g.fillStyle = '#c9c4b2'
  g.fillRect(34, -31, 13, 60)
  g.restore()
}
const table = (s: Shot, c: number[]) => {
  const { g, w, h } = s
  fill(s, rgb(c, 0.42))
  g.fillStyle = rgb(c, 0.86)
  g.fillRect(0, h * 0.68, w, h)
  g.fillStyle = rgb(c, 1.25)
  g.fillRect(0, h * 0.68, w, 5)
}
export const tape: Reel = {
  id: '330',
  cls: 'Safe',
  route: '/scp/330',
  ink: '#0f7a52',
  say: [
    [TX('Take a sweet.', 'Pegue um doce.'), TX('Take two, if you like. Read the note first.', 'Pegue dois, se quiser. Leia o bilhete antes.')],
    [TX('A steel bowl. How many sweets are in it depends on the day.', 'Uma tigela de aço. Quantos doces tem dentro depende do dia.'), TX('The note does not come off, and nobody manages not to read it.', 'O bilhete não sai, e ninguém consegue deixar de ler.')],
    [TX('They sent a machine to take the third one, from another room.', 'Mandaram uma máquina pegar o terceiro, de outra sala.'), TX('The bowl knew whose hands were on the controls.', 'A tigela sabia de quem eram as mãos no controle.')],
    [TX('It was found three days after Halloween. A policeman emptied it.', 'Foi achada três dias depois do Halloween. Um policial esvaziou a tigela.'), TX('The rest of that page is black ink.', 'O resto da página é tinta preta.')],
  ],
  ask: TX('Turn the bowl to get away from the note', 'Gire a tigela para fugir do bilhete'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      table(s, [34, 104, 82])
      glow(g, w * 0.5, h * 0.3, w * 0.6, [255, 236, 190], 0.42)
      bowl(g, w * 0.44, h * 0.46, h * 0.33, 1)
      paper(g, w * 0.42, h * 0.6, h * 0.17, -0.04, s.L)
      // in and out, twice
      const c = (k * 2.1) % 1
      const i = Math.floor(k * 2.1)
      if (i < 2) {
        const inn = c < 0.5 ? ease(c * 2) : 1 - ease((c - 0.5) * 2)
        const [x, y] = [w * mix(1.15, 0.54, inn), h * mix(0.2, 0.36, inn)]
        if (c > 0.46) sweet(g, x - 6, y + 4, h * 0.042, 0.4, i ? 4 : 0)
        hand(g, x, y, 0.95, i ? '#c65a3c' : '#dfe7e6', i ? '#5f86d9' : '#f6f3ea')
      }
      if (k > 0.5) sweet(g, w * 0.82, h * 0.72, h * 0.036, 0.2, 0)
    } else if (b === 2) {
      const far = k > 0.52
      if (!far) {
        table(s, [70, 92, 104])
        glow(g, w * 0.32, h * 0.3, w * 0.5, [200, 230, 255], 0.3)
        bowl(g, w * 0.36, h * 0.52, h * 0.24, 1)
        paper(g, w * 0.34, h * 0.63, h * 0.12, -0.03, s.L)
        // the arm: three stiff pieces and a claw
        const c = k / 0.52
        const inn = c < 0.55 ? span(c, 0.1, 0.5) : 1 - span(c, 0.6, 0.98) * 0.7
        const [x, y] = [w * mix(0.66, 0.4, inn), h * mix(0.24, 0.42, inn)]
        g.lineCap = g.lineJoin = 'round'
        for (const [lw, col] of [[34, '#2b3034'], [24, '#f0b32a']] as const) {
          g.strokeStyle = col
          g.lineWidth = lw
          g.beginPath()
          g.moveTo(w * 0.85, h * 0.7)
          g.lineTo(w * 0.79, h * 0.2)
          g.lineTo(mix(x, w * 0.79, 0.35), h * 0.12)
          g.lineTo(x, y - 34)
          g.stroke()
        }
        for (const [a, c2] of [[0.79, 0.2], [0.85, 0.7]]) oval(g, '#2b3034', w * a, h * c2, 24)
        g.strokeStyle = '#2b3034'
        g.lineWidth = 11
        for (const d of [-1, 1]) {
          g.beginPath()
          g.moveTo(x, y - 34)
          g.quadraticCurveTo(x + d * 34, y - 10, x + d * (c > 0.5 ? 12 : 26), y + 12)
          g.stroke()
        }
        if (c > 0.52) sweet(g, x, y + 10, h * 0.036, 0.2, 2)
        // how many are out
        for (let i = 0; i < 3; i++) if (i < 2 || c > 0.9) sweet(g, w * (0.56 + i * 0.075), h * 0.73, h * 0.028, i, i * 4 + 1)
      } else {
        // the other room: two levers, and two gloves still holding them
        fill(s, '#20282d')
        poly(g, '#3a474f', [w * 0.06, h * 0.52, w * 0.94, h * 0.52, w, h, 0, h])
        g.fillStyle = '#0f1417'
        g.fillRect(w * 0.27, h * 0.07, w * 0.46, h * 0.34)
        const off = k > 0.68
        if (!off) {
          bowl(g, w * 0.5, h * 0.24, h * 0.1, 1)
          paper(g, w * 0.49, h * 0.29, h * 0.05, 0, s.L)
        } else {
          g.fillStyle = `rgb(190 210 214 / ${s.calm ? 0.1 : 0.08 + rnd(Math.floor(t * 14)) * 0.12})`
          g.fillRect(w * 0.27, h * 0.07, w * 0.46, h * 0.34)
        }
        const fall = span(k, 0.76, 0.88)
        for (const d of [-1, 1]) {
          const x = w * 0.5 + d * w * 0.16
          g.strokeStyle = '#0f1417'
          g.lineWidth = 20
          g.lineCap = 'round'
          g.beginPath()
          g.moveTo(x, h * 0.72)
          g.lineTo(x + d * mix(26, 6, fall), h * 0.54)
          g.stroke()
          oval(g, '#e8402a', x + d * mix(26, 6, fall), h * 0.53, 21)
          limp(g, x + d * mix(26, 54, fall), h * mix(0.53, 0.755, fall), 0.92, mix(d * 0.3 + 1.6, d > 0 ? 0.3 : 2.9, fall))
        }
      }
    } else if (b === 3) {
      if (k < 0.62) {
        fill(s, '#141225')
        const q = s.calm ? 0.5 : (Math.sin(t * 5) + 1) / 2
        glow(g, 0, h * 0.4, w * 0.7, [60, 90, 255], 0.5 * q)
        glow(g, w, h * 0.4, w * 0.7, [255, 50, 50], 0.5 * (1 - q))
        g.fillStyle = '#0a0913'
        g.fillRect(0, h * 0.72, w, h)
        // a doorstep, a pumpkin three days old, and a bowl turned over
        poly(g, '#3b2a22', [w * 0.62, h * 0.08, w * 0.9, h * 0.08, w * 0.9, h * 0.74, w * 0.62, h * 0.74])
        oval(g, '#d9a83a', w * 0.66, h * 0.44, 11)
        oval(g, '#c65a13', w * 0.78, h * 0.74, 82, 62)
        for (const d of [-1, 0, 1]) oval(g, 'rgb(120 40 4 / 0.35)', w * 0.78 + d * 42, h * 0.74, 15, 58)
        poly(g, '#2c1204', [w * 0.745, h * 0.715, w * 0.765, h * 0.685, w * 0.775, h * 0.72])
        poly(g, '#2c1204', [w * 0.785, h * 0.72, w * 0.798, h * 0.685, w * 0.815, h * 0.715])
        poly(g, '#2c1204', [w * 0.745, h * 0.76, w * 0.78, h * 0.785, w * 0.815, h * 0.76, w * 0.78, h * 0.8])
        const a = ease(k / 0.34) * 2.35
        g.save()
        g.translate(w * 0.33, h * 0.42)
        g.rotate(-a)
        bowl(g, 0, 0, h * 0.2, a > 1.4 ? 0 : 1)
        g.restore()
        for (let i = 0; i < 26; i++) {
          const f = span(k, 0.12 + rnd(i) * 0.14, 0.34 + rnd(i + 4) * 0.14)
          if (f > 0) sweet(g, w * (0.3 - f * (0.02 + rnd(i + 9) * 0.26) + f * rnd(i + 2) * 0.32), h * mix(0.4, 0.76 + rnd(i + 5) * 0.14, f * f), h * 0.03, i + f * 5, i)
        }
      } else {
        // the page
        fill(s, '#1a1a1c')
        g.save()
        g.translate(w * 0.5, h * 0.5)
        g.rotate(-0.03)
        g.fillStyle = '#ece6d6'
        g.fillRect(-w * 0.36, -h * 0.6, w * 0.72, h * 1.3)
        const n = 11
        for (let i = 0; i < n; i++) {
          const yy = -h * 0.44 + i * h * 0.078
          const l = w * (0.42 + rnd(i) * 0.2)
          g.fillStyle = 'rgb(23 21 15 / 0.42)'
          g.fillRect(-w * 0.31, yy + h * 0.014, l, h * 0.011)
          g.fillStyle = '#0c0b09'
          g.fillRect(-w * 0.315, yy, (l + 8) * span(k, 0.64 + i * 0.022, 0.7 + i * 0.022), h * 0.042)
        }
        g.restore()
        const q = g.createLinearGradient(0, h * 0.62, 0, h * 0.86)
        q.addColorStop(0, 'rgb(14 13 12 / 0)')
        q.addColorStop(1, 'rgb(14 13 12 / 0.86)')
        g.fillStyle = q
        g.fillRect(0, h * 0.62, w, h)
      }
    } else {
      table(s, [34, 104, 82])
      glow(g, w * 0.5, h * 0.3, w * 0.6, [255, 236, 190], 0.42)
      // the bowl goes round; the note does not
      const a = s.p * 14
      const [x, y, r] = [w * 0.5, h * 0.36, h * 0.38]
      for (let i = 0; i < 40; i++) {
        const q = i * 2.4 + a
        const m = Math.sqrt((i % 20) / 20) * 0.84
        sweet(g, x + Math.cos(q) * r * m, y - r * 0.06 + Math.sin(q) * r * m * 0.2 - (1 - m) * r * 0.24, r * 0.1, q, i)
      }
      bowl(g, x, y, r, 0)
      g.save()
      g.beginPath()
      g.moveTo(x - r, y)
      g.bezierCurveTo(x - r * 0.94, y + r * 0.6, x - r * 0.5, y + r * 0.78, x - r * 0.36, y + r * 0.8)
      g.lineTo(x + r * 0.36, y + r * 0.8)
      g.bezierCurveTo(x + r * 0.5, y + r * 0.78, x + r * 0.94, y + r * 0.6, x + r, y)
      g.clip()
      for (let i = 0; i < 9; i++) {
        const q = (((i / 9) * 6.283 + a) % 6.283) - 1.57
        if (Math.cos(q) < 0) continue
        g.fillStyle = `rgb(40 60 62 / ${0.24 * Math.cos(q)})`
        g.fillRect(x + Math.sin(q) * r - 5, y, 10 * Math.cos(q), r)
      }
      g.restore()
      // it slips away for an instant and is in front of you again
      const slip = s.calm ? 0 : Math.sin(a * 2) * 0.05 * (1 - s.p)
      paper(g, x + slip * w, y + r * 0.4, r * mix(0.42, 0.72, ease(s.p)), slip, s.L)
    }
    dark(s, w * 0.5, h * 0.42, w * 0.84, 0.6)
  },
  hit: (b) => {
    if (b === 0) for (const a of [1.4, 4.2]) hush({ f: 4200, q: 2, dur: 0.12, vol: 0.09, at: a })
    if (b === 2) note({ f: 90, to: 140, type: 'square', dur: 1.8, vol: 0.02, at: 0.6 }), note({ f: 5200, to: 5100, dur: 0.6, vol: 0.02, at: 6.1 })
    if (b === 3) for (let i = 0; i < 12; i++) hush({ f: 2600 + rnd(i) * 1800, q: 5, dur: 0.05, vol: 0.09, at: 1.3 + rnd(i + 3) * 1.6 })
  },
  work: (p) => {
    hush({ f: 1900 + (Math.floor(p * 14) % 3) * 400, q: 6, dur: 0.05, vol: 0.09 })
  },
}
