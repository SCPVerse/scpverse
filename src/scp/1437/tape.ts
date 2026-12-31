// The tape of SCP-1437: a square hole where things fall upwards, and the same hole seen from the other side.
import { hush, note } from '../../audio/sound'
import { dark, ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from '../../views/tapes/kit'

/** Sand under a lamp, and the hole seen from straight above. */
const above = (s: Shot, z = 1) => {
  const { g, w, h } = s
  fill(s, '#1f4748')
  glow(g, w * 0.24, h * 0.08, h * 1.1, [214, 158, 92], 0.85)
  g.strokeStyle = 'rgb(18 48 50 / 0.34)'
  g.lineWidth = h * 0.011
  for (let i = -2; i < 26; i++) {
    g.beginPath()
    for (let x = 0; x <= 12; x++) g.lineTo((x / 12) * w, h * (i * 0.05 + x * 0.012 + Math.sin(x * 0.9 + i * 0.7) * 0.012))
    g.stroke()
  }
  const [cx, cy, r] = [w * 0.5, h * 0.4, h * 0.27 * z]
  const n = r * 0.24
  const q = (c: number[], m: number, p: number[], x0: number, y0: number, x1: number, y1: number) => {
    const f = g.createLinearGradient(x0, y0, x1, y1)
    f.addColorStop(0, rgb(c, m))
    f.addColorStop(1, '#040303')
    poly(g, f as unknown as string, p)
    g.fillStyle = f
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    g.fill()
  }
  const [R, S] = [[206, 136, 82], [70, 50, 40]]
  q(S, 0.7, [cx - r, cy - r, cx + r, cy - r, cx + n, cy - n, cx - n, cy - n], cx, cy - r, cx, cy - n)
  q(S, 0.9, [cx - r, cy - r, cx - n, cy - n, cx - n, cy + n, cx - r, cy + r], cx - r, cy, cx - n, cy)
  q(R, 1, [cx + r, cy - r, cx + n, cy - n, cx + n, cy + n, cx + r, cy + r], cx + r, cy, cx + n, cy)
  q(R, 0.75, [cx - r, cy + r, cx + r, cy + r, cx + n, cy + n, cx - n, cy + n], cx, cy + r, cx, cy + n)
  g.fillStyle = '#040303'
  g.fillRect(cx - n, cy - n, n * 2, n * 2)
}
/** 0 at the bottom of nothing, 1 at the height of the hands. */
const rising = (k: number) => 0.04 + 0.96 * (1 - (1 - Math.min(1, k)) ** 3)
const coin = (s: Shot, z: number, turn: number) => {
  const { g, w, h } = s
  g.save()
  g.translate(w * 0.5, h * 0.4)
  g.rotate(turn)
  g.scale(z, z)
  const r = h * 0.2
  oval(g, 'rgb(10 6 4 / 0.4)', r * 0.1, r * 0.14, r)
  oval(g, '#8d918f', 0, 0, r)
  oval(g, '#d4d7d4', 0, 0, r * 0.94)
  g.fillStyle = '#5d6260'
  g.textAlign = 'center'
  g.font = `800 ${r * 0.9}px Archivo, sans-serif`
  g.fillText('3', 0, r * 0.2)
  g.font = `800 ${r * 0.2}px Archivo, sans-serif`
  g.fillText('DOLLARS', 0, r * 0.56)
  g.restore()
}
const thing = (s: Shot, z: number, rot: number, f: (u: number) => void) => {
  s.g.save()
  s.g.translate(s.w * 0.5, s.h * 0.4)
  s.g.rotate(rot)
  s.g.scale(z, z)
  s.g.fillStyle = 'rgb(10 6 4 / 0.35)'
  s.g.textAlign = 'center'
  f(s.h * 0.1)
  s.g.restore()
}
const map = (s: Shot, z: number, rot: number) => thing(s, z, rot, (u) => {
  const { g } = s
  g.fillRect(-u * 2.5, -u * 1.85, u * 5.2, u * 4)
  g.fillStyle = '#e9dfbf'
  g.fillRect(-u * 2.6, -u * 2, u * 5.2, u * 4)
  g.fillStyle = '#a9c9c4'
  g.fillRect(-u * 2.4, -u * 1.8, u * 4.8, u * 3.6)
  poly(g, '#dcb867', [-1.9, -1.6, -0.8, -1.7, 0.3, -1.55, 1.1, -1.7, 1.9, -1.4, 1.7, -0.9, 1.3, -0.7, 1.5, -0.3, 1.1, 0, 0.9, 0.4, 1.05, 0.8, 0.8, 0.9, 0.5, 0.5, 0, 0.6, -0.3, 1, 0, 1.4, 0.4, 1.5, 0, 1.7, -0.6, 1.2, -1.1, 0.4, -1.5, 0, -1.6, -0.7].map((v) => v * u))
  g.fillStyle = '#5a1f14'
  g.font = `800 ${u * 0.29}px Archivo, sans-serif`
  g.fillText('REPÚBLICA POPULAR', -u * 0.06, -u * 0.62)
  g.fillText('DE AGUAS NUEVAS', -u * 0.06, -u * 0.24)
  g.strokeStyle = 'rgb(255 247 220 / 0.7)'
  g.lineWidth = u * 0.04
  g.beginPath()
  for (const x of [-0.87, 0.87]) g.moveTo(x * u, -2 * u), g.lineTo(x * u, 2 * u)
  g.stroke()
})
const gold = (s: Shot, z: number, rot: number) => thing(s, z, rot, (u) => {
  const { g } = s
  for (const [x, y] of [[-1.7, -0.7], [-0.9, 0.5], [-2, 0.9]]) {
    oval(g, 'rgb(10 6 4 / 0.35)', x * u + u * 0.1, y * u + u * 0.16, u * 0.95)
    oval(g, '#c98f1a', x * u, y * u, u * 0.95)
    oval(g, '#f0bf45', x * u, y * u, u * 0.82)
  }
  g.rotate(0.07)
  g.fillStyle = '#f3ead2'
  g.fillRect(u * 0.2, -u * 1.5, u * 2.4, u * 2.8)
  g.fillStyle = '#2b1c10'
  g.font = `700 ${u * 0.42}px 'Courier Prime', monospace`
  const ls = s.L === 'en' ? ['PLEASE', 'SEND', 'RAIN'] : ['POR FAVOR', 'MANDEM', 'CHUVA']
  ls.forEach((l, i) => g.fillText(l, u * 1.4, -u * 0.6 + i * u * 0.7, u * 2.2))
})
const file = (s: Shot, x: number, y: number, u: number, rot: number, i: number) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  g.fillStyle = 'rgb(8 6 4 / 0.4)'
  g.fillRect(-u * 0.72, -u * 0.92, u * 1.6, u * 2.1)
  g.fillStyle = ['#f3ead2', '#dfe7da', '#e8d2a4', '#d9dfe8', '#f2dcd2'][i % 5]
  g.fillRect(-u * 0.8, -u * 1.05, u * 1.6, u * 2.1)
  g.fillStyle = '#17130f'
  g.fillRect(-u * 0.36, -u * 0.74, u * 0.72, u * 0.72)
  g.textAlign = 'center'
  g.font = `800 ${u * 0.42}px Archivo, sans-serif`
  g.fillText('1437', 0, u * 0.44)
  g.fillStyle = 'rgb(23 19 15 / 0.42)'
  for (let j = 0; j < 3; j++) g.fillRect(-u * 0.56, u * (0.6 + j * 0.13), u * (j === 2 ? 0.7 : 1.12), u * 0.045)
  g.restore()
}
const person = (g: CanvasRenderingContext2D, x: number, y: number, u: number, c: string) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x - u * 0.17, y - u * 0.74, u * 0.34, u * 0.74, u * 0.1)
  g.fill()
  oval(g, c, x, y - u * 0.87, u * 0.13)
}
/** Two deserts, one shaft. Turned half round, up and down change places, and the picture is still true. */
const worlds = (s: Shot, a: number) => {
  const { g, w, h } = s
  fill(s, '#0b1a1c')
  g.save()
  g.translate(w * 0.5, h * 0.43)
  g.rotate(a)
  const R = Math.hypot(w, h)
  const H = h * 0.24
  for (const d of [1, -1]) {
    // each has its own sky
    const q = g.createLinearGradient(0, -H * d, 0, -R * 0.6 * d)
    q.addColorStop(0, d > 0 ? '#2f6466' : '#b86a4c')
    q.addColorStop(1, d > 0 ? '#0c2225' : '#3a1f33')
    g.fillStyle = q
    g.fillRect(-R, d > 0 ? -R : H, R * 2, R - H)
    oval(g, d > 0 ? '#f1ecd4' : '#9fd0ff', d * h * 0.2, -d * h * 0.42, h * 0.045)
    if (d < 0) oval(g, '#dff0ff', -h * 0.07, h * 0.46, h * 0.022)
  }
  g.fillStyle = '#6d4b34'
  g.fillRect(-R, -H, R * 2, H * 2)
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgb(${i % 2 ? '40 24 16' : '168 120 82'} / 0.22)`
    g.fillRect((rnd(i) - 0.5) * w * 1.6, (rnd(i + 70) - 0.5) * H * 1.9, h * (0.06 + rnd(i + 20) * 0.2), h * 0.013)
  }
  g.fillStyle = '#c99a62'
  g.fillRect(-R, -H - h * 0.012, R * 2, h * 0.02)
  g.fillRect(-R, H - h * 0.008, R * 2, h * 0.02)
  g.fillStyle = '#070505'
  g.fillRect(-h * 0.075, -H - h * 0.014, h * 0.15, H * 2 + h * 0.028)
  person(g, -h * 0.16, -H - h * 0.01, h * 0.15, '#0c1a1c')
  g.save()
  g.rotate(Math.PI)
  person(g, -h * 0.16, -H - h * 0.01, h * 0.15, '#2a1420')
  g.restore()
  return H
}

export const tape: Reel = {
  id: '1437',
  cls: 'Safe',
  route: '/scp/1437',
  ink: '#2f8f86',
  say: [
    [TX('A hole in the desert. Things fall up out of it.', 'Um buraco no deserto. As coisas caem para cima.'), TX('The first was a quarter. It says three dollars.', 'A primeira foi uma moeda. Nela está escrito três dólares.')],
    [TX('Three metres on each side. Nobody has found a bottom.', 'Três metros de lado. Ninguém achou o fundo.'), TX('Seen from the side, it is solid rock.', 'Visto de lado, é rocha maciça.')],
    [TX('A map of a country that does not exist.', 'O mapa de um país que não existe.'), TX('Gold, with a note that asks for rain.', 'Ouro, com um bilhete que pede chuva.')],
    [TX('Then came people. None of them arrived alive.', 'Depois veio gente. Ninguém chegou com vida.'), TX('Each one was carrying a file about this same hole.', 'Cada pessoa trazia uma ficha sobre este mesmo buraco.')],
  ],
  ask: TX('Turn the picture round', 'Gire a imagem'),
  way: 'turn',
  draw(s) {
    const { g, w, h, b, k } = s
    if (b === 0) {
      above(s, mix(0.92, 1.05, k))
      const q = span(k, 0.24, 0.62)
      if (q) coin(s, rising((k - 0.24) / 0.4), (1 - ease(q)) * 5 - 0.1)
      return dark(s, w * 0.44, h * 0.4, w * 0.85, 0.7)
    }
    if (b === 2) {
      above(s)
      if (k < 0.5) map(s, rising(k * 3.4) * (1 + span(k, 0.42, 0.5) * 3.5), (1 - ease(k * 3.4)) * -2 - 0.04)
      else gold(s, rising((k - 0.5) * 3.4), (1 - ease((k - 0.5) * 3.4)) * 2.2)
      return dark(s, w * 0.44, h * 0.4, w * 0.9, 0.7)
    }
    if (b === 3) {
      above(s, 1.16)
      for (let i = 0; i < 5; i++) {
        const q = Math.max(0, (k - 0.34 - i * 0.09) / 0.3)
        if (!q) continue
        const z = rising(q)
        file(s, w * 0.5 + (i - 2) * h * 0.075 * z, h * 0.41 + ((i % 2) - 0.5) * h * 0.05 * z, h * 0.17 * z, (rnd(i) - 0.5) * 0.5 + (1 - Math.min(1, q)) * 2.4, i)
      }
      return dark(s, w * 0.5, h * 0.4, w * mix(0.5, 0.9, k), 0.85)
    }
    const a = s.p * Math.PI
    const H = worlds(s, a)
    // whichever way the picture stands, the coin goes from their hand to ours
    const f = s.calm ? 0.5 : (s.s * 0.34) % 1
    const y = mix(H + h * 0.12, -H - h * 0.12, f)
    oval(g, '#8d918f', 0, y, h * 0.032)
    oval(g, '#e4e6e2', 0, y, h * 0.025)
    g.restore()
    dark(s, w * 0.5, h * 0.43, w * 0.78, 0.55)
  },
  hit: (b) => {
    if (b === 1) return
    hush({ f: 120, to: 900, q: 0.7, dur: 1.7, vol: 0.2, attack: 1.1 })
    note({ f: 52, to: 164, dur: 1.6, vol: 0.12, attack: 0.8 })
    if (b === 2) hush({ f: 120, to: 900, q: 0.7, dur: 1.7, vol: 0.2, attack: 1.1, at: 4.4 })
  },
  work: (p) => note({ f: 60 + p * 90, dur: 0.2, vol: 0.09, type: 'triangle' }),
}
