// The tape of SCP-1295: the camera over the counter, the road when two of them are missing, and six o'clock. The last
// picture is a car's camera: drag it along with the four, and at each sign by the road there is one fewer.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

type G = CanvasRenderingContext2D
/** Broad, thin, neat, tall: the same four, by their outline. */
const MEN = [
  { c: '#a8322a', s: '#d3906f', w: 0.36, h: 1.0, hair: '#f4efe4', r: 0.12, long: 1.0 },
  { c: '#2a2730', s: '#cba57c', w: 0.22, h: 1.02, hair: '#4a4552', r: 0.095, long: 1.3 },
  { c: '#f1ecdd', s: '#eebfa3', w: 0.25, h: 0.97, hair: '#f7f4ec', r: 0.105, long: 1.12 },
  { c: '#a9b38d', s: '#ddd0b2', w: 0.25, h: 1.08, hair: '', r: 0.1, long: 1.28 },
]
/** Head and shoulders above a table; `u` is about the height of what shows. */
const bust = (g: G, i: number, x: number, y: number, u: number, nod = 0, laugh = 0) => {
  const m = MEN[i]
  g.fillStyle = m.c
  g.beginPath()
  g.moveTo(x - m.w * u, y)
  g.quadraticCurveTo(x - m.w * u * 1.15, y - 0.46 * u, x - m.w * u * 0.45, y - 0.52 * u)
  g.lineTo(x + m.w * u * 0.45, y - 0.52 * u)
  g.quadraticCurveTo(x + m.w * u * 1.15, y - 0.46 * u, x + m.w * u, y)
  g.fill()
  const hy = y - (0.7 + (m.h - 1)) * u + nod
  g.fillStyle = m.s
  g.fillRect(x - 0.05 * u, hy, 0.1 * u, 0.22 * u)
  const r = m.r * 1.5 * u
  if (m.hair) oval(g, m.hair, x, hy - r * 0.34, r * 1.06, r * 1.02)
  oval(g, m.s, x, hy + r * 0.08, r, r * m.long * 0.96)
  g.fillStyle = '#2b1512'
  for (const d of [-1, 1]) {
    g.beginPath()
    g.ellipse(x + d * r * 0.4, hy, r * 0.1, r * 0.1 * (1 - laugh * 0.8), 0, 0, 7)
    g.fill()
  }
  if (i === 0) oval(g, '#f4efe4', x, hy + r * 0.5, r * 0.62, r * 0.18)
  oval(g, '#4a1a16', x, hy + r * (i === 0 ? 0.74 : 0.58), r * 0.26, r * (0.05 + laugh * 0.2))
}
const wall = (s: Shot) => {
  const { g, w, h } = s
  fill(s, '#d9c08a')
  g.fillStyle = '#2f6f70'
  g.fillRect(0, h * 0.52, w, h * 0.48)
  g.fillStyle = '#c9d3d6'
  g.fillRect(w * 0.1, h * 0.05, w * 0.8, h * 0.44)
  g.fillStyle = '#7d9d9c'
  g.fillRect(w * 0.115, h * 0.07, w * 0.77, h * 0.4)
  g.strokeStyle = 'rgb(234 246 244 / .35)'
  g.lineWidth = 2
  g.beginPath()
  for (let i = 0; i < 50; i++) {
    const y = ((rnd(i) * h * 0.42 + (s.calm ? 0 : s.t * h * 0.6)) % (h * 0.36)) + h * 0.07
    const x = w * (0.12 + rnd(i + 70) * 0.76)
    g.moveTo(x, y)
    g.lineTo(x - 3, y + h * 0.035)
  }
  g.stroke()
  g.fillStyle = '#c9d3d6'
  g.fillRect(w * 0.495, h * 0.05, w * 0.01, h * 0.44)
}
const cup = (g: G, x: number, y: number, r: number, c: string) => {
  g.lineWidth = r * 0.26
  g.strokeStyle = c
  g.beginPath()
  g.ellipse(x + r * 1.12, y - r * 0.2, r * 0.34, r * 0.3, 0, 0, 7)
  g.stroke()
  oval(g, 'rgb(43 21 18 / .25)', x + r * 0.1, y + r * 0.14, r * 1.08)
  oval(g, c, x, y, r)
  oval(g, '#4f2412', x, y, r * 0.78)
  oval(g, '#8a4a24', x - r * 0.18, y - r * 0.2, r * 0.36, r * 0.2, -0.6)
}
const table = (s: Shot, n: number[], u: number, y: number, laugh = -1) => {
  const { g, w, h, t, calm } = s
  for (const i of [0, 1, 2, 3]) {
    const x = w * (0.2 + i * 0.2)
    g.fillStyle = '#c2503c'
    g.beginPath()
    g.roundRect(x - u * 0.24, y - u * 0.42, u * 0.48, u * 0.5, u * 0.1)
    g.fill()
    if (n.includes(i)) {
      const a = calm ? 0 : Math.sin(t * (2.1 + i * 0.4) + i * 2) * u * 0.012
      const l = laugh < 0 ? 0 : Math.max(0, Math.min(1, laugh * 5 - i))
      bust(g, i, x, y, u, a - (calm ? 0 : l * Math.abs(Math.sin(t * 9 + i)) * u * 0.03), l)
    }
  }
  poly(g, '#fbeed2', [w * 0.06, y, w * 0.94, y, w * 0.98, y + h * 0.07, w * 0.02, y + h * 0.07])
  g.fillStyle = '#c9d3d6'
  g.fillRect(w * 0.02, y + h * 0.07, w * 0.96, h * 0.02)
  g.fillStyle = '#3a1712'
  g.fillRect(w * 0.05, y + h * 0.09, w * 0.9, h)
  for (const i of [0, 1, 2, 3]) {
    g.fillStyle = '#eef6f6'
    g.fillRect(w * (0.235 + i * 0.2), y - h * 0.035, h * 0.05, h * 0.07)
    g.fillStyle = '#4f2412'
    g.fillRect(w * (0.235 + i * 0.2) + h * 0.005, y - h * 0.022, h * 0.04, h * 0.052)
  }
}
/** One of them on foot, seen from behind, against the last light. */
const foot = (g: G, i: number, x: number, y: number, u: number, step: number) => {
  const m = MEN[i]
  g.strokeStyle = g.fillStyle = '#1c1a20'
  g.lineCap = 'round'
  g.lineWidth = u * 0.09
  g.beginPath()
  g.moveTo(x - u * 0.05, y - u * 0.4)
  g.lineTo(x - u * 0.07 + step * u * 0.05, y)
  g.moveTo(x + u * 0.05, y - u * 0.4)
  g.lineTo(x + u * 0.07 - step * u * 0.05, y)
  g.stroke()
  g.fillStyle = ['#5a2320', '#1c1a20', '#8b877c', '#69705a'][i]
  g.beginPath()
  g.roundRect(x - m.w * u * 0.62, y - u * 0.82 * m.h, m.w * u * 1.24, u * 0.48, u * 0.09)
  g.fill()
  oval(g, i === 3 ? '#a49a80' : i === 1 ? '#17151a' : '#aca79b', x, y - u * 0.93 * m.h, m.r * u * 0.82, m.r * u * m.long * 0.86)
}

export const tape: Reel = {
  id: '1295',
  cls: 'Keter',
  route: '/scp/1295',
  ink: '#d98a5f',
  say: [
    [TX('Four old men. The same table every day.', 'Quatro senhores. A mesma mesa todo dia.'), TX('Nobody ever got the joke on tape.', 'Ninguém conseguiu gravar a piada.')],
    [TX('They come at nine and leave at six.', 'Chegam às nove e vão embora às seis.'), TX('Everyone else in the diner works for us.', 'Todo o resto da lanchonete trabalha para nós.')],
    [TX('When one of them is kept out, the place changes.', 'Quando um deles não consegue entrar, o lugar muda.'), TX('It depends on who is missing.', 'Depende de quem está faltando.')],
    [TX('One afternoon it was two of them at once.', 'Uma tarde foram dois de uma vez.'), TX('Every car on the road pulled over. Then the drivers fell asleep.', 'Todos os carros da estrada encostaram. Depois os motoristas dormiram.')],
  ],
  ask: TX('Drag the camera along with them', 'Arraste a câmera junto com eles'),
  way: 'rub',
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      g.save()
      const z = mix(1.02, 1.14, ease(k))
      g.translate(w * 0.5, h * 0.5)
      g.scale(z, z)
      g.translate(-w * 0.5, -h * 0.5)
      wall(s)
      table(s, [0, 1, 2, 3], h * 0.52, h * 0.7, k > 0.5 ? span(k, 0.5, 0.9) : -1)
      g.restore()
      return dark(s, w * 0.5, h * 0.46, w * 0.72, 0.8)
    }
    if (b === 2) {
      if (k < 0.48) {
        // from above: four cups, and one that nobody lifts
        fill(s, '#b8322a')
        glow(g, w * 0.46, h * 0.4, h * 0.8, [255, 190, 130], 0.28)
        const c = ['#c94a38', '#2a2730', '#fbf7ec', '#b4bd98']
        const at = [[0.3, 0.32], [0.66, 0.3], [0.32, 0.7], [0.68, 0.68]]
        at.forEach(([a, d], i) => {
          const up = i === 2 ? 0 : Math.max(0, Math.sin((k * 5 - i * 0.55) * 2)) * 0.05
          oval(g, '#fbeed2', w * a, h * d, h * 0.17)
          oval(g, '#dccba0', w * a, h * d, h * 0.13)
          cup(g, w * a, h * (d - (s.calm ? 0 : up)), h * 0.098, c[i])
        })
        g.fillStyle = '#fffaf0'
        g.fillRect(w * 0.455, h * 0.44, h * 0.13, h * 0.13)
        return dark(s, w * 0.5, h * 0.5, w * 0.64, 0.75)
      }
      wall(s)
      table(s, k > 0.6 ? [0, 1, 3] : [0, 1, 2, 3], h * 0.52, h * 0.7)
      // the light goes out of that side of the room
      const a = span(k, 0.66, 0.92)
      g.fillStyle = `rgb(120 146 150 / ${0.5 * a})`
      g.fillRect(0, 0, w, h)
      return dark(s, w * 0.6, h * 0.46, w * 0.66, 0.86)
    }
    if (b === 3) {
      if (k < 0.62) {
        fill(s, '#7f9f9f')
        g.fillStyle = '#4b7a63'
        g.fillRect(0, h * 0.32, w, h)
        poly(g, '#465257', [w * 0.47, h * 0.32, w * 0.53, h * 0.32, w * 1.1, h, -w * 0.1, h])
        poly(g, '#e6ae3a', [w * 0.498, h * 0.32, w * 0.502, h * 0.32, w * 0.515, h, w * 0.485, h])
        const off = s.calm || t % 1.3 < 0.65
        const go = ease(Math.min(1, k * 3.2))
        for (const [side, u0, c] of [[-1, 0.25, '#c2382a'], [1, 0.36, '#e6e0cc'], [-1, 0.52, '#2f6063'], [1, 0.72, '#7c4a7d'], [-1, 0.92, '#d79a50']] as [number, number, string][]) {
          const u = u0 - (1 - go) * 0.2 * side
          const q = Math.max(0.02, u) ** 1.6
          const y = h * (0.32 + 0.62 * q)
          const x = w * (0.5 + side * (0.02 + (0.3 + 0.13 * go) * q))
          const z = h * 0.3 * q
          g.fillStyle = c
          g.beginPath()
          g.roundRect(x - z * 0.62, y - z * 0.5, z * 1.24, z * 0.44, z * 0.1)
          g.fill()
          g.fillStyle = '#26383d'
          g.beginPath()
          g.roundRect(x - z * 0.4, y - z * 0.86, z * 0.8, z * 0.42, z * 0.12)
          g.fill()
          if (go > 0.9 && off) for (const d of [-1, 1]) glow(g, x + d * z * 0.52, y - z * 0.32, z * 0.3, [255, 170, 46], 0.9), oval(g, '#ffd27a', x + d * z * 0.52, y - z * 0.32, z * 0.07)
        }
        return dark(s, w * 0.5, h * 0.52, w * 0.7, 0.72)
      }
      wall(s)
      table(s, [], h * 0.52, h * 0.7)
      for (const [i, c] of ['#d9a441', '#c98f5a', '#8f8a72', '#e3eaea'].entries()) if (k > 0.7 + i * 0.05) oval(g, c, w * (0.18 + i * 0.2), h * 0.735, h * 0.02, h * 0.009)
      return dark(s, w * 0.5, h * 0.58, w * 0.62, 0.86)
    }
    // the shoulder of the road at dusk, from a car that goes along with them
    const p = s.p
    const q = g.createLinearGradient(0, 0, 0, h * 0.62)
    q.addColorStop(0, '#3a5a68')
    q.addColorStop(0.7, '#d98f5a')
    q.addColorStop(1, '#ffcf8a')
    g.fillStyle = q
    g.fillRect(0, 0, w, h)
    const far = -p * w * 0.5
    g.fillStyle = '#35564f'
    g.beginPath()
    g.moveTo(0, h)
    for (let i = 0; i <= 40; i++) g.lineTo((w * i) / 40, h * (0.52 + Math.sin(i * 0.33 - far * 0.006) * 0.035 + Math.sin(i * 0.81 - far * 0.006) * 0.012))
    g.lineTo(w, h)
    g.fill()
    g.fillStyle = '#4b5557'
    g.fillRect(0, h * 0.7, w, h * 0.3)
    g.fillStyle = '#e6e0cc'
    g.fillRect(0, h * 0.715, w, h * 0.012)
    const run = p * w * 3.7
    for (let i = 0; i < 12; i++) g.fillRect(((((i * w) / 6 - run) % (w * 2)) + w * 2) % (w * 2) - w * 0.2, h * 0.9, w * 0.09, h * 0.016)
    const at = [0.3, 0.42, 0.55, 0.68]
    // each sign goes by from right to left. Whoever leads when it comes does not walk out from behind it
    const signs = [0, 1, 2, 3].map((j) => w * (1.12 + j * 0.86) - run)
    at.forEach((a, i) => {
      const mine = signs[3 - i]
      if (mine < w * a) return
      const step = s.calm ? 0.4 : Math.sin(t * 5 + i * 1.7)
      foot(g, i, w * a, h * 0.79 - Math.abs(step) * 3, h * 0.4, step)
    })
    signs.forEach((x, j) => {
      if (x < -w * 0.2 || x > w * 1.2) return
      g.fillStyle = '#6f7b7c'
      g.fillRect(x - w * 0.055, h * 0.3, w * 0.012, h * 0.52)
      g.fillRect(x + w * 0.043, h * 0.3, w * 0.012, h * 0.52)
      g.fillStyle = '#8e1f1b'
      g.fillRect(x - w * 0.085, h * 0.24, w * 0.17, h * 0.53)
      g.fillStyle = '#f4dfb4'
      g.fillRect(x - w * 0.076, h * 0.255, w * 0.152, h * 0.5)
      g.fillStyle = '#8e1f1b'
      g.font = `800 ${h * 0.05}px Archivo, sans-serif`
      g.textAlign = 'center'
      g.fillText(['MEG’S', s.L === 'en' ? 'COFFEE' : 'CAFÉ', s.L === 'en' ? 'PIE' : 'TORTA', 'MEG’S'][j], x, h * 0.35)
      cup(g, x - w * 0.008, h * 0.52, h * 0.07, '#c2382a')
    })
    dark(s, w * 0.5, h * 0.56, w * 0.72, 0.7)
  },
  hit: (b) => {
    if (b === 1) return
    if (b === 0) return [2100, 2700].forEach((f, i) => note({ f, dur: 0.7, vol: 0.03, at: i * 0.12 }))
    if (b === 2) return [1900, 2400, 1750].forEach((f, i) => note({ f, dur: 0.12, vol: 0.03, at: 0.4 + i * 0.8 }))
    if (b === 3) return [0, 0.5, 1.1].forEach((at) => hush({ f: 1900, to: 700, q: 2, dur: 0.6, vol: 0.07, at, attack: 0.1 }))
    // it may be the wind
    for (let i = 0; i < 14; i++) hush({ f: 420 - (i % 3) * 60, to: 190, q: 2.4, dur: 0.07, vol: 0.09 * (1 - i / 15), at: 0.6 + i * 0.17 + (i % 3) * 0.045 })
  },
  work: () => hush({ f: 300, to: 220, q: 0.8, dur: 0.16, vol: 0.09 }),
}
