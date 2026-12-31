// The papers and surfaces of the archive at night, painted on small canvases: walls, floor, oak, cards, the photograph.
import * as THREE from 'three'
import type { Lang } from '../../i18n'

export const HAND = "'Segoe Print', 'Patrick Hand', 'Bradley Hand', 'Chalkboard SE', 'Fredoka', cursive"
export const UI = "'Archivo', system-ui, sans-serif"
export const TYPE = "'Courier Prime', monospace"
type G = CanvasRenderingContext2D
/** The same room every night: chance with a memory. */
export const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export interface Paint { tex: THREE.CanvasTexture; redraw(draw: (g: G, w: number, h: number) => void): void }
export function paint(w: number, h: number, draw: (g: G, w: number, h: number) => void): Paint {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  draw(g, w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return {
    tex,
    redraw(d) {
      g.reset?.()
      g.clearRect(0, 0, w, h)
      d(g, w, h)
      tex.needsUpdate = true
    },
  }
}
const speck = (g: G, w: number, h: number, n: number, r: () => number, ink: string[], big = 2.4) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = ink[Math.floor(r() * ink.length)]
    g.globalAlpha = 0.03 + r() * 0.09
    g.beginPath()
    g.ellipse(r() * w, r() * h, 0.5 + r() * big, 0.5 + r() * big, 0, 0, 7)
    g.fill()
  }
  g.globalAlpha = 1
}
/** Cream above, blue enamel below, with a dark line painted by hand between them. `k`: metres of wall. */
export const wall = (k: number, seed: number) => paint(Math.round(k * 300), 840, (g, w, h) => {
  const r = dice(seed)
  const y = h * (1 - 1.22 / 2.8)
  const up = g.createLinearGradient(0, 0, 0, y)
  up.addColorStop(0, '#d9c79f')
  up.addColorStop(1, '#efe0bb')
  g.fillStyle = up
  g.fillRect(0, 0, w, y)
  const lo = g.createLinearGradient(0, y, 0, h)
  lo.addColorStop(0, '#6a9cc4')
  lo.addColorStop(1, '#46749c')
  g.fillStyle = lo
  g.fillRect(0, y, w, h - y)
  // strokes of the brush, wide and tired
  for (let i = 0; i < w / 5; i++) {
    const x = r() * w
    const low = r() > 0.45
    g.fillStyle = low ? (r() > 0.5 ? '#7fb0c8' : '#335c78') : r() > 0.5 ? '#fff3d3' : '#bfa877'
    g.globalAlpha = 0.03 + r() * 0.05
    const a = low ? y + r() * (h - y) : r() * y
    g.fillRect(x, a, 3 + r() * 16, (low ? h - y : y) * (0.15 + r() * 0.5))
  }
  g.globalAlpha = 1
  speck(g, w, h, w * 1.4, r, ['#5a4526', '#fff6dd', '#22455c'])
  // the line between the two paints
  g.strokeStyle = '#23475f'
  g.lineWidth = 8
  g.beginPath()
  for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * 0.021 + seed) * 1.3 + (r() - 0.5) * 1.1)
  g.stroke()
  // where chairs and trolleys have been knocking for thirty years
  g.strokeStyle = '#d7d2be'
  for (let i = 0; i < k * 4; i++) {
    g.globalAlpha = 0.12 + r() * 0.25
    g.lineWidth = 1 + r() * 2.4
    const x = r() * w
    const a = h - (70 + r() * 190)
    g.beginPath()
    g.moveTo(x, a)
    g.lineTo(x + (r() - 0.3) * 60, a + (r() - 0.5) * 10)
    g.stroke()
  }
  g.globalAlpha = 1
})
/** Red cement, waxed every Friday: slabs of one metre and the paler paths where people walk. */
export const floor = () => paint(1024, 640, (g, w, h) => {
  const r = dice(7)
  g.fillStyle = '#86392b'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    const x = r() * w
    const y = r() * h
    const s = 30 + r() * 120
    const q = g.createRadialGradient(x, y, 0, x, y, s)
    const c = r() > 0.5 ? '186,92,64' : '88,30,26'
    q.addColorStop(0, `rgba(${c},0.16)`)
    q.addColorStop(1, `rgba(${c},0)`)
    g.fillStyle = q
    g.fillRect(x - s, y - s, s * 2, s * 2)
  }
  speck(g, w, h, 2600, r, ['#d98a5c', '#4c130d', '#f0c08a'], 1.6)
  g.strokeStyle = 'rgba(58,14,10,0.75)'
  g.lineWidth = 3
  for (let x = 0; x <= 6; x++) g.strokeRect((x * w) / 6, -5, w, h + 10)
  for (let y = 0; y <= 4; y++) g.strokeRect(-5, (y * h) / 4, w + 10, h)
})
/** Oak, lying: fine lines that run around a knot or two. */
export const oak = (seed = 3) => paint(512, 512, (g, w, h) => {
  const r = dice(seed)
  g.fillStyle = '#b98e60'
  g.fillRect(0, 0, w, h)
  const knots = Array.from({ length: 3 }, () => [r() * w, r() * h, 10 + r() * 16])
  for (let y = -20; y < h + 20; y += 3.1) {
    g.beginPath()
    const amp = 3 + r() * 3
    for (let x = 0; x <= w; x += 8) {
      let v = y + Math.sin(x * 0.012 + y * 0.03) * amp
      for (const [kx, ky, ks] of knots) {
        const d = Math.hypot((x - kx) * 0.35, v - ky)
        v += (v > ky ? 1 : -1) * ks * Math.exp(-(d * d) / (ks * ks * 2.4))
      }
      g.lineTo(x, v)
    }
    g.strokeStyle = r() > 0.45 ? '#7f5630' : '#dcb283'
    g.globalAlpha = 0.12 + r() * 0.3
    g.lineWidth = 0.6 + r() * 1.8
    g.stroke()
  }
  g.globalAlpha = 1
  speck(g, w, h, 500, r, ['#5e3412', '#e9bd80'], 1.4)
})
const lines = (g: G, words: string, x: number, y: number, max: number, lh: number, align: CanvasTextAlign = 'left') => {
  g.textAlign = align
  let l = ''
  for (const w of words.split(' ')) {
    if (l && g.measureText(`${l} ${w}`).width > max) {
      g.fillText(l, x, y)
      y += lh
      l = w
    } else l = l ? `${l} ${w}` : w
  }
  g.fillText(l, x, y)
  return y + lh
}
/** The plate of a drawer: a card behind a brass frame. */
export const label = (t: string) => paint(256, 96, (g, w, h) => {
  g.fillStyle = '#f3e8cb'
  g.fillRect(0, 0, w, h)
  if (!t) {
    // the last drawer: a paler rectangle where a card has been
    g.fillStyle = 'rgba(120,84,40,0.35)'
    g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(243,232,203,0.55)'
    g.fillRect(18, 14, w - 36, h - 28)
    return
  }
  g.fillStyle = '#2a1c10'
  g.font = `800 44px ${UI}`
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.fillText(t, w / 2, h / 2 + 3, w - 24)
})
/** The card that stands where a folder was. `ink`: how much of the name is left, 1 to 0. */
export const guide = (L: Lang, n: string, ink: number) => (g: G, w: number, h: number) => {
  g.fillStyle = '#e4572b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,240,214,0.94)'
  g.fillRect(22, 92, w - 44, h - 114)
  g.fillStyle = '#fff0d6'
  g.font = `900 58px ${UI}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  g.fillText(n, 24, 48)
  g.textAlign = 'right'
  g.font = `800 34px ${UI}`
  g.fillText(L === 'en' ? 'OUT' : 'FORA', w - 24, 50)
  g.textAlign = 'left'
  g.fillStyle = '#6b4a30'
  g.font = `600 25px ${UI}`
  g.fillText(L === 'en' ? 'Taken out by' : 'Retirado por', 42, 130)
  g.strokeStyle = 'rgba(107,74,48,0.45)'
  g.lineWidth = 2
  for (let y = 214; y < h - 30; y += 56) {
    g.beginPath()
    g.moveTo(42, y)
    g.lineTo(w - 42, y)
    g.stroke()
  }
  name(g, 'AYA', 44, 186, 62, ink)
}
/** His name in blue ink, letter by letter, so it can fade one letter at a time. */
export const name = (g: G, t: string, x: number, y: number, size: number, ink: number) => {
  g.font = `700 ${size}px ${HAND}`
  g.textAlign = 'left'
  g.textBaseline = 'middle'
  ;[...t].forEach((c, i) => {
    const k = [0.55, 0, 0.3, 0.8][i % 4]
    g.globalAlpha = Math.max(0, Math.min(1, (ink - k * (1 - ink)) * 1.05))
    g.fillStyle = '#1d3f94'
    g.fillText(c, x, y)
    x += g.measureText(c).width + size * 0.06
  })
  g.globalAlpha = 1
}
export const FOLDER: Record<string, { paper: string; ink: string; tab: string }> = {
  '3008': { paper: '#e9b27a', ink: '#8f2d12', tab: '#e4572b' },
  '096': { paper: '#e6dcc4', ink: '#3a3f45', tab: '#aebcc2' },
  '093': { paper: '#d9a49a', ink: '#7d1420', tab: '#b32436' },
  '5000': { paper: '#b9c9a2', ink: '#1e4634', tab: '#2f7a5b' },
  '049': { paper: '#d3c0dc', ink: '#432a5e', tab: '#6b4a8f' },
}
export const cover = (n: string) => paint(384, 512, (g, w, h) => {
  const c = FOLDER[n]
  const r = dice(+n + 11)
  g.fillStyle = c.paper
  g.fillRect(0, 0, w, h)
  speck(g, w, h, 900, r, ['#7a5a34', '#fff8e4'], 2)
  g.fillStyle = c.tab
  g.fillRect(0, 0, w, 120)
  g.fillStyle = '#fffaf0'
  g.font = `900 ${n.length > 3 ? 92 : 104}px ${UI}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(n, w / 2, 66)
  g.strokeStyle = c.ink
  g.globalAlpha = 0.7
  g.lineWidth = 3
  g.strokeRect(46, 190, w - 92, 170)
  g.globalAlpha = 0.35
  for (let y = 226; y < 350; y += 34) g.fillStyle = c.ink, g.fillRect(70, y, (w - 140) * (0.5 + r() * 0.5), 6)
  g.globalAlpha = 0.18
  g.strokeStyle = '#4b2c10'
  g.lineWidth = 9
  g.beginPath()
  g.arc(w * (0.3 + r() * 0.4), h * 0.86, 44, 0.4, 5.9)
  g.stroke()
  g.globalAlpha = 1
})
/** The photograph: a counter, a cake, two people. One of them lost the face, not to scissors: the paper is simply blank there. */
export const photo = () => paint(512, 420, (g, w, h) => {
  g.fillStyle = '#f4ecd6'
  g.fillRect(0, 0, w, h)
  g.save()
  g.beginPath()
  g.rect(22, 22, w - 44, h - 44)
  g.clip()
  const b = g.createLinearGradient(0, 0, 0, h)
  b.addColorStop(0, '#d8b98a')
  b.addColorStop(0.55, '#c99f69')
  b.addColorStop(0.56, '#6d8fa0')
  b.addColorStop(1, '#4a6c7f')
  g.fillStyle = b
  g.fillRect(0, 0, w, h)
  // drawers behind them
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    g.fillStyle = (i + j) % 2 ? '#8d5a2c' : '#9c6735'
    g.fillRect(40 + i * 74, 40 + j * 50, 68, 44)
    g.fillStyle = '#ecdcb4'
    g.fillRect(60 + i * 74, 54 + j * 50, 28, 10)
  }
  // him: a mustard cardigan and an arm around her
  g.fillStyle = '#d39a24'
  g.beginPath()
  g.moveTo(236, 420)
  g.quadraticCurveTo(226, 236, 306, 214)
  g.quadraticCurveTo(404, 204, 418, 420)
  g.fill()
  g.fillStyle = '#f0e6cf'
  g.beginPath()
  g.moveTo(296, 214)
  g.lineTo(326, 300)
  g.lineTo(352, 212)
  g.fill()
  // the blank: the colour of the photographic paper, soft at the edge
  const f = g.createRadialGradient(324, 152, 22, 324, 152, 66)
  f.addColorStop(0, '#f8f2e2')
  f.addColorStop(0.72, '#f8f2e2')
  f.addColorStop(1, 'rgba(248,242,226,0)')
  g.fillStyle = f
  g.fillRect(246, 74, 156, 156)
  // her
  g.fillStyle = '#b8412f'
  g.beginPath()
  g.moveTo(66, 420)
  g.quadraticCurveTo(70, 268, 156, 250)
  g.quadraticCurveTo(248, 258, 254, 420)
  g.fill()
  g.fillStyle = '#a56a44'
  g.fillRect(140, 218, 34, 44)
  g.beginPath()
  g.ellipse(157, 186, 43, 50, 0, 0, 7)
  g.fill()
  g.fillStyle = '#3a2a24'
  for (let i = 0; i < 22; i++) {
    const a = Math.PI * (0.98 + (i / 21) * 1.04)
    g.beginPath()
    g.arc(157 + Math.cos(a) * 50, 178 + Math.sin(a) * 52, 17, 0, 7)
    g.fill()
  }
  g.strokeStyle = '#2a1c18'
  g.lineWidth = 4
  g.beginPath()
  g.arc(140, 186, 13, 0, 7)
  g.moveTo(187, 186)
  g.arc(174, 186, 13, 0, 7)
  g.stroke()
  g.beginPath()
  g.arc(157, 204, 17, 0.35, 2.8)
  g.stroke()
  // his sleeve over her shoulder
  g.strokeStyle = '#d39a24'
  g.lineCap = 'round'
  g.lineWidth = 44
  g.beginPath()
  g.moveTo(288, 256)
  g.quadraticCurveTo(210, 262, 128, 284)
  g.stroke()
  g.strokeStyle = '#b57f17'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(140, 262)
  g.lineTo(134, 302)
  g.stroke()
  g.fillStyle = '#c48a62'
  g.beginPath()
  g.ellipse(112, 290, 25, 17, -0.25, 0, 7)
  g.fill()
  // the cake
  g.fillStyle = '#fff6e6'
  g.fillRect(156, 350, 150, 58)
  g.fillStyle = '#e4572b'
  for (let i = 0; i < 6; i++) g.fillRect(170 + i * 24, 350, 10, 20 + (i % 3) * 8)
  g.fillStyle = '#7a3420'
  g.font = `900 30px ${UI}`
  g.textAlign = 'center'
  g.fillText('20', 231, 398)
  g.restore()
  g.fillStyle = 'rgba(214,150,70,0.14)'
  g.fillRect(0, 0, w, h)
})
export const back = () => paint(256, 210, (g, w, h) => {
  g.fillStyle = '#a77b49'
  g.fillRect(0, 0, w, h)
  speck(g, w, h, 500, dice(5), ['#6c4720', '#d8ae76'], 2)
  g.strokeStyle = '#6f4a22'
  g.lineWidth = 5
  g.strokeRect(12, 12, w - 24, h - 24)
  g.beginPath()
  g.moveTo(30, 60)
  g.quadraticCurveTo(w / 2, 26, w - 30, 60)
  g.stroke()
})
/** What the pink sheet kept of a note, back to front. Set `right` to draw it the way it was written. */
export const blot = (L: Lang, right = false) => (g: G, w: number, h: number) => {
  g.fillStyle = '#eba6a4'
  g.fillRect(0, 0, w, h)
  const r = dice(21)
  speck(g, w, h, 700, r, ['#b96a6c', '#ffd9d2'], 2.2)
  g.save()
  if (!right) {
    g.translate(w, 0)
    g.scale(-1, 1)
  }
  g.fillStyle = '#1d3f94'
  g.globalAlpha = 0.86
  g.textBaseline = 'middle'
  g.font = `700 50px ${HAND}`
  g.textAlign = 'left'
  const t = L === 'en' ? ['NILCE,', 'KEEP MY MUG.', 'AYA'] : ['NILCE,', 'GUARDA A MINHA', 'CANECA.  AYA']
  t.forEach((s, i) => g.fillText(s, 40, 66 + i * 76, w - 70))
  g.globalAlpha = 0.2
  for (let i = 0; i < 9; i++) g.fillRect(r() * w, r() * h, 20 + r() * 90, 3)
  g.restore()
}
/** Two cards of the punch clock. Hers stops on the day of the ladder; his has tonight. */
export const punch = (L: Lang, who: 'her' | 'him', live: boolean) => (g: G, w: number, h: number) => {
  g.fillStyle = who === 'her' ? '#f3e3b5' : '#f6efdc'
  g.fillRect(0, 0, w, h)
  g.fillStyle = who === 'her' ? '#b8412f' : '#23475f'
  g.fillRect(0, 0, w, 58)
  g.fillStyle = '#fff6e2'
  g.font = `800 34px ${UI}`
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  g.fillText(who === 'her' ? 'NILCE' : L === 'en' ? 'no name' : 'sem nome', 18, 31, w - 30)
  g.font = `700 29px ${TYPE}`
  const rows = 8
  for (let i = 0; i < rows; i++) {
    const y = 92 + i * 38
    g.fillStyle = 'rgba(60,40,20,0.22)'
    g.fillRect(14, y + 18, w - 28, 2)
    if (who === 'her' && i > 4) continue
    if (who === 'him' && i === rows - 1 && !live) continue
    g.fillStyle = who === 'him' && i === rows - 1 ? '#c22a1c' : '#39305c'
    g.fillText(`${String(who === 'her' ? 9 + i : 17 + i).padStart(2, '0')}  22:${who === 'her' ? ['59', '57', '58', '58', '55'][i] : ['58', '59', '58', '57', '58', '59', '58', '58'][i]}`, 22, y)
  }
}
/** The receipt in the medicine cabinet. */
export const receipt = (L: Lang) => paint(420, 320, (g, w, h) => {
  g.fillStyle = '#f7d9d2'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#7c2430'
  g.font = `800 30px ${UI}`
  g.textBaseline = 'top'
  const y = lines(g, L === 'en' ? 'Amnestic, one dose' : 'Amnéstico, uma dose', 24, 22, w - 48, 34)
  g.font = `500 21px ${UI}`
  lines(g, L === 'en' ? 'Takes away the memories you point to.' : 'Tira as lembranças que a pessoa apontar.', 24, y + 6, w - 48, 27)
  g.fillText(L === 'en' ? 'Asked for by' : 'Pedido por', 24, 172)
  g.fillText(L === 'en' ? 'Reason' : 'Motivo', 24, 250)
  g.fillStyle = 'rgba(124,36,48,0.4)'
  g.fillRect(24, 234, w - 48, 2)
  g.fillRect(24, 304, w - 48, 2)
  g.fillStyle = '#22357e'
  g.font = `700 38px ${HAND}`
  g.fillText('Nilce Moura', 150, 178)
})
/** The notice on the wall. */
export const memo = (L: Lang) => paint(420, 520, (g, w, h) => {
  g.fillStyle = '#fbf6e6'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#1d1a16'
  g.fillRect(0, 0, w, 78)
  g.fillStyle = '#fbf6e6'
  g.font = `900 52px ${UI}`
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  g.fillText('RAISA', 26, 42)
  g.fillStyle = '#1d1a16'
  g.textBaseline = 'top'
  g.font = `800 40px ${UI}`
  const y = lines(g, L === 'en' ? 'Inventory closes tomorrow at 6 a.m.' : 'O inventário fecha amanhã às 6h', 26, 106, w - 50, 46)
  g.font = `500 28px ${UI}`
  lines(g, L === 'en' ? 'Places with no known reader will be cleared.' : 'Lugar sem leitor conhecido será apagado.', 26, y + 14, w - 50, 37)
})
export const glassDoor = (L: Lang) => paint(256, 320, (g, w, h) => {
  const b = g.createLinearGradient(0, 0, w, h)
  b.addColorStop(0, '#9fb7b4')
  b.addColorStop(1, '#6f8d8f')
  g.fillStyle = b
  g.fillRect(0, 0, w, h)
  speck(g, w, h, 1800, dice(31), ['#d9ebe6', '#4e6b6e'], 2.4)
  g.save()
  g.translate(w, 0)
  g.scale(-1, 1)
  g.fillStyle = '#1f3436'
  g.font = `800 42px ${UI}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(L === 'en' ? 'ARCHIVE' : 'ARQUIVO', w / 2, h * 0.42, w - 40)
  g.restore()
})
/** The street, seen from below: snow against the glass, a wall, a lamp. `dawn` 0 to 1. */
export const street = (dawn: number) => (g: G, w: number, h: number) => {
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * dawn)).join(',')})`
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, mix([20, 34, 78], [118, 142, 190]))
  sky.addColorStop(1, mix([42, 66, 122], [255, 190, 142]))
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  // houses on the other side, a lit window here and there
  g.fillStyle = mix([16, 24, 54], [110, 104, 138])
  let x = 0
  const r = dice(13)
  while (x < w) {
    const a = 60 + r() * 120
    const t = h * (0.12 + r() * 0.4)
    g.fillRect(x, t, a, h)
    for (let i = 0; i < 2; i++) if (r() > 0.45) {
      g.save()
      g.fillStyle = dawn > 0.6 ? '#b8aeb8' : '#ffcf6b'
      g.fillRect(x + 14 + r() * (a - 46), t + 16 + i * 30, 15, 18)
      g.restore()
    }
    x += a + 4
  }
  g.fillStyle = mix([150, 172, 214], [255, 236, 222])
  g.beginPath()
  g.moveTo(0, h)
  g.lineTo(0, h * 0.8)
  for (let i = 0; i <= w; i += 30) g.lineTo(i, h * 0.8 + Math.sin(i * 0.02) * 6 - Math.cos(i * 0.007) * 8)
  g.lineTo(w, h)
  g.fill()
}
/** A pair of legs in winter boots; the last pair of the story has a cast and a crutch. */
export const boots = (cast: boolean) => paint(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h)
  const leg = (x: number, coat: string, boot: string, white = false) => {
    g.fillStyle = coat
    g.fillRect(x, 0, 46, 170)
    g.fillStyle = white ? '#f6f1e4' : boot
    g.beginPath()
    g.roundRect(x - 4, 116, 54, 110, 10)
    g.roundRect(x - 4, 190, 84, 40, 14)
    g.fill()
    if (white) {
      g.fillStyle = '#d98a6a'
      g.beginPath()
      g.roundRect(x + 56, 204, 22, 18, 8)
      g.fill()
      g.strokeStyle = '#cfc6b0'
      g.lineWidth = 3
      for (let y = 132; y < 190; y += 16) g.beginPath(), g.moveTo(x - 2, y), g.lineTo(x + 48, y + 8), g.stroke()
    }
  }
  leg(54, '#1a1c30', '#0d0f1e')
  leg(120, '#23253c', '#14162a', cast)
  if (cast) {
    g.strokeStyle = '#c98a45'
    g.lineWidth = 12
    g.beginPath()
    g.moveTo(226, 0)
    g.lineTo(230, 224)
    g.stroke()
    g.fillStyle = '#20222f'
    g.fillRect(218, 214, 26, 16)
  }
})
export const napkin = (L: Lang) => paint(320, 240, (g, w, h) => {
  g.fillStyle = '#fffdf4'
  g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(120,150,170,0.35)'
  g.lineWidth = 2
  g.strokeRect(12, 12, w - 24, h - 24)
  g.fillStyle = '#1d3f94'
  g.font = `700 32px ${HAND}`
  g.textBaseline = 'top'
  lines(g, L === 'en' ? 'NO SUGAR. THERE IS SOME IN THE DRAWER.' : 'SEM AÇÚCAR. TEM NA GAVETA.', 28, 34, w - 50, 54)
})
export const cassette = (L: Lang) => paint(384, 240, (g, w, h) => {
  g.fillStyle = '#2b2a2a'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#f7ecd0'
  g.fillRect(24, 20, w - 48, 128)
  g.fillStyle = '#e4572b'
  g.fillRect(24, 128, w - 48, 20)
  g.fillStyle = '#22357e'
  g.font = `700 31px ${HAND}`
  g.textBaseline = 'top'
  lines(g, L === 'en' ? 'For whoever covers for me. N.' : 'Para quem ficar no meu lugar. N.', 38, 26, w - 74, 46)
  g.fillStyle = '#f7ecd0'
  for (const x of [120, 264]) {
    g.beginPath()
    g.arc(x, 188, 24, 0, 7)
    g.fill()
  }
  g.fillStyle = '#2b2a2a'
  for (const x of [120, 264]) for (let i = 0; i < 6; i++) g.fillRect(x + Math.cos(i * 1.047) * 13 - 4, 188 + Math.sin(i * 1.047) * 13 - 4, 8, 8)
})
/** A soft round shadow under what stands on something. */
export const shade = () => paint(128, 128, (g, w) => {
  const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
  q.addColorStop(0, 'rgba(20,6,10,0.62)')
  q.addColorStop(0.55, 'rgba(20,6,10,0.26)')
  q.addColorStop(1, 'rgba(20,6,10,0)')
  g.fillStyle = q
  g.fillRect(0, 0, w, w)
})
/** The drawing of the 1193: a wall and a pipe, and an arm that goes down it from elbow to elbow. `torn`: without the lower part. */
export const arm = (torn: boolean) => (g: G, w: number, h: number) => {
  const r = dice(1193)
  g.save()
  if (torn) {
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(w, 0)
    g.lineTo(w, h * 0.69)
    for (let i = 12; i >= 0; i--) g.lineTo((w * i) / 12, h * (0.68 + r() * 0.045))
    g.closePath()
    g.clip()
  }
  g.fillStyle = '#f1e7cc'
  g.fillRect(0, 0, w, h)
  speck(g, w, h, 300, r, ['#b99b63', '#ffffff'], 2)
  g.lineJoin = g.lineCap = 'round'
  // seven elbows; the line trembles a little, as it does under a pencil
  const pts: [number, number][] = [[w * 0.5, 74]]
  for (let i = 1; i <= 8; i++) pts.push([w * (i % 2 ? 0.7 : 0.32) + (r() - 0.5) * 16, 74 + ((h - 90) * i) / 8])
  const path = () => {
    g.beginPath()
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  }
  path()
  g.strokeStyle = '#27455f'
  g.lineWidth = 44
  g.stroke()
  path()
  g.strokeStyle = '#f1e7cc'
  g.lineWidth = 36
  g.stroke()
  // the hand, open, under the grate
  g.strokeStyle = '#27455f'
  g.lineWidth = 9
  for (const [dx, dy] of [[-26, -26], [-12, -42], [4, -45], [19, -38], [36, -14]]) {
    g.beginPath()
    g.moveTo(w * 0.5 + dx * 0.4, 72)
    g.lineTo(w * 0.5 + dx, 72 + dy)
    g.stroke()
  }
  g.fillStyle = '#c43c22'
  g.font = `700 24px ${HAND}`
  g.textBaseline = 'middle'
  for (let i = 1; i < 8; i++) {
    const right = i % 2 === 1
    g.textAlign = right ? 'left' : 'right'
    g.fillText(`${i * 4}`, pts[i][0] + (right ? 32 : -32), pts[i][1])
  }
  g.restore()
}
/** The booklet of the 701: its cover, or the open pages with what was crossed out in the rehearsal. */
export const play = (L: Lang, open: boolean) => paint(open ? 460 : 240, 330, (g, w, h) => {
  const r = dice(701)
  if (!open) {
    g.fillStyle = '#2f6b52'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#f4ead0'
    g.fillRect(18, 22, w - 36, 118)
    g.fillStyle = '#1f3d31'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `900 62px ${UI}`
    g.fillText('701', w / 2, 82)
    g.fillStyle = '#e9c46a'
    g.font = `700 25px ${UI}`
    ;(L === 'en' ? ['THE HANGED', 'KING’S', 'TRAGEDY'] : ['A TRAGÉDIA', 'DO REI', 'ENFORCADO']).forEach((s, i) => g.fillText(s, w / 2, 190 + i * 34, w - 30))
    return
  }
  g.fillStyle = '#efe3c2'
  g.fillRect(0, 0, w, h)
  const fold = g.createLinearGradient(w / 2 - 40, 0, w / 2 + 40, 0)
  fold.addColorStop(0, 'rgba(90,60,20,0)')
  fold.addColorStop(0.5, 'rgba(90,60,20,0.4)')
  fold.addColorStop(1, 'rgba(90,60,20,0)')
  g.fillStyle = fold
  g.fillRect(w / 2 - 40, 0, 80, h)
  for (const x of [26, w / 2 + 26]) {
    for (let i = 0; i < 13; i++) {
      const len = 90 + r() * 82
      const y = 34 + i * 21
      g.fillStyle = '#5b5148'
      g.fillRect(x + (i % 4 ? 12 : 0), y, len, 6)
      if (r() < 0.38) {
        g.strokeStyle = '#3c3c44'
        g.lineWidth = 3
        g.beginPath()
        g.moveTo(x, y + 5)
        g.quadraticCurveTo(x + 60, y - 4 + r() * 8, x + len + 14, y + 2)
        g.stroke()
        g.beginPath()
        for (let k = 0; k < 9; k++) g.lineTo(x + 20 + k * 13, y - 7 + (k % 2 ? -5 : 2))
        g.stroke()
      }
    }
  }
})
