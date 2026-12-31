// The tape of SCP-3309: one night in the archive. A file, its copy and the backup on a screen go blank at the same moment,
// and a handwritten card does not. Your part is to hold the pencil until one line is in other words.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { dark, ease, fill, mix, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

const V = [75, 34, 146]
const DESK = '#c9ddd0'
type G = CanvasRenderingContext2D
/** A sheet, centred on x, y. `ink` is how much of the typing is left. */
const sheet = (g: G, x: number, y: number, w: number, h: number, r: number, ink: number, seed = 0, c = '#fcfaff') => {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.fillStyle = 'rgb(31 45 41 / 0.24)'
  g.fillRect(-w / 2 + w * 0.02, -h / 2 + h * 0.035, w, h)
  g.fillStyle = c
  g.fillRect(-w / 2, -h / 2, w, h)
  const n = 9
  for (let i = 0; i < n; i++) {
    let at = -w * 0.4
    const end = w * (i % 3 === 2 ? 0.1 : 0.38)
    for (let k = 0; at < end && k < 14; k++) {
      const q = rnd(seed + i * 17 + k)
      const l = w * (0.05 + q * 0.11)
      // every word goes in its own time
      const a = Math.max(0, Math.min(1, (ink * 1.6 - rnd(seed + i * 5 + k * 3) * 0.6) * 1))
      if (a > 0.01) (g.fillStyle = `rgb(${V.join(' ')} / ${a * 0.86})`), g.fillRect(at, -h * 0.36 + i * h * 0.085, Math.min(l, end - at), h * 0.032)
      at += l + w * 0.022
    }
  }
  g.restore()
}
const letters = 'aeorstmndlcu'
/** The words on their way up. */
const motes = (s: Shot, x: number, y: number, w: number, k: number, n = 26) => {
  if (s.calm) return
  const { g } = s
  for (let i = 0; i < n; i++) {
    const q = k * 1.7 - rnd(i + 3) * 0.7
    if (q <= 0 || q >= 1) continue
    g.save()
    g.globalAlpha = Math.sin(q * Math.PI) * 0.8
    g.fillStyle = `rgb(${V.join(' ')})`
    g.font = `700 ${(s.h * 0.05).toFixed(0)}px 'Courier Prime', monospace`
    g.translate(x + (rnd(i + 40) - 0.5) * w + Math.sin(q * 4 + i) * w * 0.05, y - q * s.h * 0.5 + (rnd(i + 80) - 0.5) * s.h * 0.3)
    g.rotate((rnd(i) - 0.5) * q * 2)
    g.fillText(letters[i % letters.length], 0, 0)
    g.restore()
  }
}
const slip = (s: Shot, x: number, y: number, w: number, r: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.fillStyle = 'rgb(31 45 41 / 0.24)'
  g.fillRect(-w / 2 + 3, -w * 0.25 + 5, w, w * 0.5)
  g.fillStyle = '#f9b9a3'
  g.fillRect(-w / 2, -w * 0.25, w, w * 0.5)
  g.fillStyle = '#8c4a36'
  for (let i = 0; i < 3; i++) g.fillRect(-w * 0.4, -w * 0.14 + i * w * 0.09, w * [0.76, 0.6, 0.36][i], w * 0.022)
  g.strokeStyle = '#435650'
  g.lineWidth = w * 0.022
  g.beginPath()
  g.roundRect(-w * 0.38, -w * 0.32, w * 0.07, w * 0.17, w * 0.035)
  g.stroke()
  g.restore()
}
const hand = (size: number, weight = 800) => `${weight} ${Math.round(size)}px 'Sofia Sans', sans-serif`
const index = (s: Shot, x: number, y: number, w: number, h: number, r: number, rows: string[], k = 1) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.fillStyle = 'rgb(31 45 41 / 0.28)'
  g.fillRect(-w / 2 + 4, -h / 2 + 7, w, h)
  g.fillStyle = '#fffdf5'
  g.fillRect(-w / 2, -h / 2, w, h)
  g.fillStyle = '#e4664a'
  g.fillRect(-w / 2, -h / 2 + h * 0.15, w, Math.max(1.5, h * 0.012))
  g.fillStyle = '#1f2d29'
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  const z = Math.min(h * 0.19, (w * 0.88) / Math.max(...rows.map((t) => t.length)) / 0.47)
  g.font = hand(z)
  const all = rows.join('').length
  let done = 0
  rows.forEach((t, i) => {
    const n = Math.max(0, Math.min(t.length, Math.round(all * k) - done))
    done += t.length
    g.fillText(t.slice(0, n), -w * 0.44, -h / 2 + h * (0.36 + i * 0.25))
  })
  g.restore()
  return z
}
const desk = (s: Shot, sun = 0) => {
  const { g, w, h } = s
  fill(s, DESK)
  g.fillStyle = 'rgb(255 255 240 / 0.4)'
  for (const i of [0, 1]) {
    const x = w * (0.1 + i * 0.27 + sun)
    g.beginPath()
    g.moveTo(x + w * 0.12, 0)
    g.lineTo(x + w * 0.33, 0)
    g.lineTo(x + w * 0.16, h)
    g.lineTo(x - w * 0.05, h)
    g.fill()
  }
}

export const tape: Reel = {
  id: '3309',
  cls: 'Keter',
  route: '/scp/3309',
  ink: '#6a3fc0',
  say: [
    [TX('A note on the file.', 'Um bilhete na ficha.'), TX('Nobody saw who left it.', 'Quem deixou não foi visto.')],
    [TX('A day or so after the note, the anomaly is gone.', 'Cerca de um dia depois do bilhete, a anomalia some.'), TX('Its file goes blank with it.', 'A ficha fica em branco junto.')],
    [TX('The file. The copy. The backup.', 'A ficha. A cópia. O computador.'), TX('The card says it in other words.', 'O cartão diz com outras palavras.')],
    [TX('Then a name dropped off the schedule.', 'Depois, um nome saiu da escala.'), TX('One colleague still asked for him.', 'Um colega ainda perguntou por ele.')],
  ],
  ask: TX('Write it another way', 'Escreva de outro jeito'),
  way: 'hold',
  draw(s) {
    const { g, w, h, b, k, p, L } = s
    if (b === 0) {
      desk(s)
      const x = w * 0.5
      sheet(g, x, h * 0.54, h * 0.72, h * 0.92, -0.03, 1 - span(k, 0.62, 1) * 0.45)
      motes(s, x, h * 0.5, h * 0.6, span(k, 0.6, 1.3))
      const a = ease((k - 0.16) * 4)
      if (a > 0) slip(s, x + h * 0.2, mix(h * -0.2, h * 0.72, s.calm ? 1 : a), h * 0.52, mix(0.3, 0.04, a))
    } else if (b === 2) {
      desk(s, -0.06 + k * 0.16)
      const ink = 1 - span(k, 0.3, 0.7)
      const y = h * 0.27
      const z = Math.min(w * 0.26, h * 0.44)
      sheet(g, w * 0.235, y, z * 0.76, z, -0.04, ink, 3)
      sheet(g, w * 0.455, y, z * 0.76, z, 0.02, ink, 3, '#eef0fb')
      // the backup is a screen
      g.fillStyle = '#1f2d29'
      g.beginPath()
      g.roundRect(w * 0.73 - z * 0.6, y - z * 0.52, z * 1.2, z * 0.94, z * 0.06)
      g.fill()
      g.fillRect(w * 0.73 - z * 0.12, y + z * 0.4, z * 0.24, z * 0.14)
      g.fillRect(w * 0.73 - z * 0.34, y + z * 0.5, z * 0.68, z * 0.05)
      sheet(g, w * 0.73, y - z * 0.05, z * 1.04, z * 0.78, 0, ink, 3, '#dccff2')
      for (const x of [0.235, 0.455, 0.73]) motes(s, w * x, y, z * 0.7, span(k, 0.28, 0.9), 12)
      const c = ease((k - 0.52) * 4)
      if (c > 0) index(s, w * 0.5, mix(h * 1.25, h * 0.58, s.calm ? 1 : c), h * 0.78, h * 0.27, -0.02, L === 'en' ? ['It’s a kitchen chair', 'and it is always warm.'] : ['É uma cadeira de cozinha', 'e está sempre morna.'])
    } else if (b === 3) {
      // the board with the week's shifts: five names, and then four
      fill(s, '#a9c4b6')
      g.fillStyle = '#fcfaff'
      g.fillRect(w * 0.17, h * 0.09, w * 0.66, h * 0.72)
      g.fillStyle = '#4b2292'
      g.fillRect(w * 0.17, h * 0.09, w * 0.66, h * 0.09)
      const gone = span(k, 0.22, 0.58)
      for (let i = 0; i < 5; i++) {
        const y = h * (0.25 + i * 0.115)
        const a = i === 2 ? 1 - gone : 1
        g.globalAlpha = 1
        g.fillStyle = '#d8cfeb'
        g.fillRect(w * 0.19, y + h * 0.045, w * 0.62, Math.max(1, h * 0.004))
        g.globalAlpha = a
        g.fillStyle = `rgb(${V.join(' ')})`
        g.fillRect(w * 0.2, y - h * 0.014, w * (0.13 + rnd(i + 2) * 0.07), h * 0.032)
        for (let d = 0; d < 6; d++) if (rnd(i * 7 + d) > 0.36) (g.fillStyle = d % 2 ? '#a78fd0' : '#4b2292'), g.fillRect(w * (0.43 + d * 0.062), y - h * 0.024, w * 0.044, h * 0.05)
      }
      g.globalAlpha = 1
      motes(s, w * 0.4, h * 0.48, w * 0.3, gone, 18)
      // somebody pins a slip where the name was, with a question on it
      const q = ease((k - 0.68) * 4.5)
      if (q > 0) {
        const y = mix(h * 1.1, h * 0.48, s.calm ? 1 : q)
        g.save()
        g.translate(w * 0.3, y)
        g.rotate(-0.05)
        g.fillStyle = 'rgb(31 45 41 / 0.3)'
        g.fillRect(-h * 0.13 + 2, -h * 0.05 + 4, h * 0.26, h * 0.1)
        g.fillStyle = '#fffdf5'
        g.fillRect(-h * 0.13, -h * 0.05, h * 0.26, h * 0.1)
        g.fillStyle = '#1f2d29'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = hand(h * 0.092, 900)
        g.fillText('?', 0, h * 0.01)
        g.fillStyle = '#e4664a'
        g.beginPath()
        g.arc(-h * 0.1, -h * 0.03, h * 0.014, 0, 7)
        g.fill()
        g.restore()
      }
    } else {
      // the line on the sheet goes at the pace the pencil goes
      desk(s, 0.04)
      sheet(g, w * 0.5, h * 0.17, h * 0.98, h * 0.5, -0.025, 1 - ease(p) * 0.98, 11)
      motes(s, w * 0.5, h * 0.24, h * 0.8, p, 20)
      const rows = L === 'en' ? ['It’s a porch light', 'that comes on by itself.'] : ['É a luz de uma varanda', 'que acende sozinha.']
      const [cw, ch] = [Math.min(w * 0.72, h * 1.1), h * 0.4]
      const [cx, cy] = [w * 0.5, h * 0.6]
      const z = index(s, cx, cy, cw, ch, 0.012, rows, p)
      const n = Math.round(rows.join('').length * p)
      const i = n > rows[0].length ? 1 : 0
      g.font = hand(z)
      const x = cx - cw * 0.44 + g.measureText(rows[i].slice(0, i ? n - rows[0].length : n)).width
      const y = cy - ch / 2 + ch * (0.36 + i * 0.25) + z * 0.36
      g.save()
      g.translate(x, y - (s.hold ? Math.abs(Math.sin(s.t * 9)) * h * 0.012 * (s.calm ? 0 : 1) : h * 0.02))
      g.rotate(0.6)
      const u = h * 0.019
      g.fillStyle = '#1f2d29'
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(-u * 0.5, -u * 1.6)
      g.lineTo(u * 0.5, -u * 1.6)
      g.fill()
      g.fillStyle = '#f3e1bd'
      g.beginPath()
      g.moveTo(-u * 0.5, -u * 1.6)
      g.lineTo(u * 0.5, -u * 1.6)
      g.lineTo(u, -u * 3.4)
      g.lineTo(-u, -u * 3.4)
      g.fill()
      g.fillStyle = '#e9a92c'
      g.fillRect(-u, -u * 15, u * 2, u * 11.7)
      g.fillStyle = '#c98413'
      g.fillRect(u * 0.3, -u * 15, u * 0.7, u * 11.7)
      g.fillStyle = '#e4664a'
      g.fillRect(-u, -u * 16.4, u * 2, u * 1.5)
      g.restore()
    }
    dark(s, w * 0.5, h * 0.5, w * 0.98, 0.34)
  },
  hit: (b) => {
    const fade = (at: number) => (hush({ f: 3000, to: 6200, q: 0.8, dur: 1.8, vol: 0.03, at, attack: 0.7 }), note({ f: 1400, to: 2300, dur: 1.7, vol: 0.012, at, attack: 0.6 }))
    if (b === 0) sfx('papel', { vol: 0.4, at: 0.7 }), fade(2.4)
    if (b === 2) fade(1.3), sfx('papel', { vol: 0.45, at: 2.6 })
    if (b === 3) fade(1), sfx('papel', { vol: 0.4, at: 3 })
  },
  work: () => {
    if (Math.random() < 0.05) sfx('caneta', { vol: 0.22, rate: 1.1 })
  },
}
