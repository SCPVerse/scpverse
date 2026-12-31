// SCP-895: its tape, half a minute of film (src/views/tapes/kit.ts has the pens).
import { type Reel, TX, type Shot, cell, mix, rnd, poly, oval, span, ease, dark } from '../../views/tapes/kit'
import { note, hush } from '../../audio/sound'

const boom = () => note({ f: 62, to: 34, dur: 1.4, vol: 0.2, attack: 0.02 })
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
export const tape: Reel = {
  id: '895',
  cls: 'Euclid',
  route: '/scp/895',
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
