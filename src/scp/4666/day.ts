// SCP-4666, the other 353 days (J18): the same farm from the same window, by daylight, in the season
// of the month. Five things in view keep something of what happened there. The family is ours.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type Season = 'winter' | 'spring' | 'summer' | 'autumn'
export const seasonOf = (month: number): Season => (month < 3 || month === 11 ? 'winter' : month < 5 ? 'spring' : month < 8 ? 'summer' : 'autumn')

/** Where each trace is, as a share of the window, what it is, and what the family wrote about it. */
export const TRACES: { x: number; y: number; name: Text; text: Text | Record<Season, Text> }[] = [
  { x: 0.2, y: 0.2, name: x('The drawing on the glass', 'O desenho no vidro'), text: x('Aino drew him and taped him to the window. He is taller than our door. I wanted to take it down. She said: “Leave it. This way I know where he is.”', 'Aino desenhou o homem e colou na janela. Ele é mais alto que a nossa porta. Eu quis tirar. Ela disse: “Deixa. Assim eu sei onde ele está.”') },
  { x: 0.3, y: 0.475, name: x('The dog', 'O cachorro'), text: x('He sleeps, eats and runs like before. But he does not go past the fence any more. He sits on this side of it and looks at the trees.', 'Ele dorme, come e corre como antes. Mas não passa mais da cerca. Senta do lado de cá e fica olhando as árvores.') },
  {
    x: 0.5, y: 0.5, name: x('The marks in the field', 'As marcas no campo'),
    text: {
      winter: x('Fresh snow covers everything but one line of hollows, from the trees to our wall. I filled them with a shovel. The next day they were back.', 'A neve nova cobre tudo, menos uma fila de buracos, das árvores até a nossa parede. Tapei com a pá. No dia seguinte estavam lá de novo.'),
      spring: x('The snow has gone and the marks have not. Twenty-six bare patches, one long step from each other, where the grass is not coming up.', 'A neve foi embora e as marcas não. São vinte e seis falhas, a um passo largo uma da outra, onde a grama não nasce.'),
      summer: x('The hay is up to my knee, except in twenty-six places. They make a line from the trees to our wall. Barefoot, and longer than my boot.', 'O capim está no meu joelho, menos em vinte e seis lugares. Eles fazem uma fila das árvores até a nossa parede. De pé descalço, e maior que a minha bota.'),
      autumn: x('The leaves blow all over the field and never stop on the marks. Twenty-six of them. I stopped counting in September. Then I counted again.', 'As folhas voam pelo campo todo e nunca param em cima das marcas. São vinte e seis. Em setembro parei de contar. Depois contei de novo.'),
    },
  },
  { x: 0.68, y: 0.435, name: x('The fence post', 'O mourão da cerca'), text: x('I cut a notch where Aino says his shoulder was. I measured it afterwards: one metre ninety. The shoulder.', 'Fiz um talho onde Aino diz que ficava o ombro dele. Depois medi: um metro e noventa. O ombro.') },
  { x: 0.86, y: 0.36, name: x('The barn', 'O celeiro'), text: x('The ladder has been in the barn, behind a lock, since January. If anybody walks on our roof again, they will not have got up there with our help.', 'A escada está no celeiro, trancada, desde janeiro. Se alguém andar de novo no nosso telhado, não vai ter subido com a nossa ajuda.') },
]
export const traceText = (i: number, month: number): Text => {
  const t = TRACES[i].text
  return 'en' in t ? t : (t as Record<Season, Text>)[seasonOf(month)]
}

const PAL: Record<Season, { sky: [string, string]; land: [string, string]; tree: string; hill: string; mark: string; wood: string }> = {
  winter: { sky: ['#93a9bb', '#e3e4df'], land: ['#dfe7ec', '#b9c9d6'], tree: '#33495a', hill: '#8ea3b1', mark: '#8ba0b2', wood: '#5b5048' },
  spring: { sky: ['#94b6c6', '#e8ead8'], land: ['#a3ae6d', '#75874a'], tree: '#355344', hill: '#8aa39b', mark: '#77653f', wood: '#6b5d4e' },
  summer: { sky: ['#6fa9cb', '#ecefd9'], land: ['#a9bd58', '#5f8638'], tree: '#28493a', hill: '#7f9f97', mark: '#8a7440', wood: '#6f5d49' },
  autumn: { sky: ['#8e9ba4', '#ecd8b6'], land: ['#c0a058', '#8a6a34'], tree: '#33443c', hill: '#97958a', mark: '#5e4726', wood: '#5f5043' },
}
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

export function drawDay(g: CanvasRenderingContext2D, W: number, H: number, now: number, month: number, still: boolean, top: number) {
  const s = seasonOf(month)
  const p = PAL[s]
  const t = still ? 0 : now / 1000
  const hz = H * 0.4
  const fill = (a: string, b: string, y0: number, y1: number) => {
    const l = g.createLinearGradient(0, y0, 0, y1)
    l.addColorStop(0, a)
    l.addColorStop(1, b)
    g.fillStyle = l
    g.fillRect(0, y0, W, y1 - y0 + 1)
  }
  fill(p.sky[0], p.sky[1], 0, hz)
  // slow clouds
  g.fillStyle = 'rgb(255 255 255 / 0.4)'
  for (let i = 0; i < 6; i++) {
    const cx = ((rnd(i + 3) * 1.3 + t * 0.0022) % 1.3) * W - W * 0.15
    const cy = H * (0.12 + rnd(i + 40) * 0.17)
    const r = H * (0.018 + rnd(i + 70) * 0.02)
    g.beginPath()
    for (const [dx, dy, k] of [[-2.6, 0.2, 0.8], [-1.2, -0.3, 1.2], [0.4, -0.1, 1.4], [2, 0.2, 0.9]]) g.ellipse(cx + dx * r, cy + dy * r, r * k * 1.7, r * k * 0.7, 0, 0, 7)
    g.fill()
  }
  g.fillStyle = p.hill
  g.beginPath()
  g.moveTo(0, hz)
  for (let i = 0; i <= 12; i++) g.lineTo((i / 12) * W, hz - H * (0.05 + rnd(i + 200) * 0.05))
  g.lineTo(W, hz)
  g.fill()
  fill(p.land[0], p.land[1], hz, H)
  // spruces, and in autumn a few birches among them
  const step = Math.max(16, W / 70)
  for (let i = 0; i * step < W + 40; i++) {
    const h = (0.08 + rnd(i) * 0.13) * H
    const cx = i * step + rnd(i + 60) * 10
    if (s !== 'winter' && i % 6 === 2) {
      g.strokeStyle = '#d8d6cb'
      g.lineWidth = Math.max(2, H * 0.004)
      g.beginPath()
      g.moveTo(cx, hz + 1)
      g.lineTo(cx + 2, hz - h * 0.8)
      g.stroke()
      g.fillStyle = s === 'autumn' ? '#d08a2c' : s === 'spring' ? '#a8bd6a' : '#6f9a45'
      g.beginPath()
      g.ellipse(cx, hz - h * 0.72, h * 0.2, h * 0.36, 0, 0, 7)
      g.fill()
      continue
    }
    g.fillStyle = p.tree
    g.beginPath()
    g.moveTo(cx, hz - h)
    for (let k = 1; k <= 5; k++) {
      g.lineTo(cx + h * 0.034 * k + 2, hz - h + (h * k) / 5)
      g.lineTo(cx + h * 0.024 * k, hz - h + (h * k) / 5 - 1)
    }
    for (let k = 5; k >= 1; k--) {
      g.lineTo(cx - h * 0.024 * k, hz - h + (h * k) / 5 - 1)
      g.lineTo(cx - h * 0.034 * k - 2, hz - h + (h * k) / 5)
    }
    g.fill()
  }
  // the barn, its door shut with a bar
  const bx = W * 0.86
  const bw = H * 0.17
  const by = hz + H * 0.025
  g.fillStyle = '#7d3327'
  g.fillRect(bx - bw / 2, by - H * 0.1, bw, H * 0.1)
  g.beginPath()
  g.moveTo(bx - bw / 2, by - H * 0.1)
  g.lineTo(bx, by - H * 0.165)
  g.lineTo(bx + bw / 2, by - H * 0.1)
  g.fill()
  g.strokeStyle = 'rgb(40 12 8 / 0.35)'
  g.lineWidth = 1
  g.beginPath()
  for (let i = 1; i < 12; i++) {
    g.moveTo(bx - bw / 2 + (bw * i) / 12, by)
    g.lineTo(bx - bw / 2 + (bw * i) / 12, by - H * 0.1)
  }
  g.stroke()
  g.strokeStyle = s === 'winter' ? '#eef3f6' : '#3d2620'
  g.lineWidth = H * 0.012
  g.beginPath()
  g.moveTo(bx - bw * 0.57, by - H * 0.09)
  g.lineTo(bx, by - H * 0.168)
  g.lineTo(bx + bw * 0.57, by - H * 0.09)
  g.stroke()
  g.fillStyle = '#e9e0cf'
  g.fillRect(bx - bw * 0.2, by - H * 0.072, bw * 0.4, H * 0.072)
  g.fillStyle = '#7d3327'
  g.fillRect(bx - bw * 0.17, by - H * 0.066, bw * 0.155, H * 0.066)
  g.fillRect(bx + bw * 0.015, by - H * 0.066, bw * 0.155, H * 0.066)
  g.fillStyle = '#2a2522'
  g.fillRect(bx - bw * 0.23, by - H * 0.042, bw * 0.46, H * 0.009)
  // grass, flowers, stubble or snow, thicker towards the window
  for (let i = 0; i < 420; i++) {
    const k = rnd(i + 1000) ** 1.4
    const y = hz + H * 0.02 + k * H * 0.58
    const gx = rnd(i + 2000) * W
    const h = H * (0.004 + k * 0.03)
    if (s === 'winter') {
      g.fillStyle = 'rgb(255 255 255 / 0.5)'
      g.fillRect(gx, y, h * 2.4, 1.5)
      continue
    }
    g.strokeStyle = i % 3 ? p.land[1] : p.land[0]
    g.lineWidth = 1 + k * 1.6
    g.beginPath()
    g.moveTo(gx, y)
    g.quadraticCurveTo(gx + 1, y - h * 0.6, gx + Math.sin(t * 0.9 + gx * 0.01) * h * 0.24 + h * 0.12, y - h)
    g.stroke()
    if (s === 'summer' && i % 7 === 0) {
      g.fillStyle = i % 2 ? '#f6f2dc' : '#7d6bc0'
      g.beginPath()
      g.arc(gx + h * 0.12, y - h, 1.2 + k * 3, 0, 7)
      g.fill()
    }
  }
  // the marks: bare feet, from the trees to this wall
  for (let i = 0; i < 26; i++) {
    const k = i / 26
    const y = hz + H * 0.03 + k ** 1.7 * H * 0.5
    const r = 2.4 + k * 12
    const mx = W * (0.62 - k * 0.3) + (i % 2 ? r : -r) * 1.1
    g.fillStyle = p.mark
    g.beginPath()
    g.ellipse(mx, y, r * 0.5, r * 0.92, -0.4, 0, 7)
    g.fill()
  }
  // the fence, and the post with the notch
  const fy = hz + H * 0.07
  g.strokeStyle = p.wood
  g.lineWidth = Math.max(3, H * 0.0045)
  g.beginPath()
  for (let fx = -10; fx < W + 30; fx += 46) {
    g.moveTo(fx, fy + 6)
    g.lineTo(fx + (rnd(fx) - 0.5) * 6, fy - 20)
  }
  g.moveTo(0, fy - 12)
  g.lineTo(W, fy - 15)
  g.moveTo(0, fy - 4)
  g.lineTo(W, fy - 6)
  g.stroke()
  const px = W * 0.68
  const pw = H * 0.014
  g.fillStyle = p.wood
  g.fillRect(px - pw / 2, fy - H * 0.075, pw, H * 0.088)
  g.fillStyle = '#efdcb4'
  g.beginPath()
  g.moveTo(px - pw * 0.6, fy - H * 0.064)
  g.lineTo(px + pw * 0.2, fy - H * 0.058)
  g.lineTo(px - pw * 0.6, fy - H * 0.052)
  g.fill()
  // the dog, with its back to us
  const u = H * 0.001
  g.save()
  g.translate(W * 0.3, hz + H * 0.115)
  g.scale(u, u)
  g.fillStyle = 'rgb(30 30 20 / 0.22)'
  g.beginPath()
  g.ellipse(4, 0, 36, 7, 0, 0, 7)
  g.fill()
  g.fillStyle = '#4b3a2c'
  g.beginPath()
  g.moveTo(-26, 0)
  g.bezierCurveTo(-32, -34, -18, -56, 0, -58)
  g.bezierCurveTo(18, -56, 32, -34, 26, 0)
  g.fill()
  g.save()
  g.translate(0, -62)
  g.rotate(Math.sin(t * 0.5) * 0.05)
  g.beginPath()
  g.ellipse(0, -8, 16, 17, 0, 0, 7)
  g.fill()
  // looking a little to the right: the muzzle shows
  g.beginPath()
  g.moveTo(8, -20)
  g.quadraticCurveTo(34, -10, 33, -2)
  g.quadraticCurveTo(28, 6, 6, 4)
  g.fill()
  for (const d of [-1, 1]) {
    g.beginPath()
    g.moveTo(d * 15, -14)
    g.quadraticCurveTo(d * 17, -27, d * 10, -31)
    g.lineTo(d * 2, -22)
    g.fill()
  }
  g.fillStyle = '#1d1613'
  g.beginPath()
  g.arc(32, -5, 3.4, 0, 7)
  g.fill()
  g.restore()
  // the tail curls over its back
  g.strokeStyle = '#6a523d'
  g.lineWidth = 11
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(-18, -8)
  g.bezierCurveTo(-46, -14, -46, -44 + Math.sin(t * 1.4) * 3, -24, -40)
  g.stroke()
  g.restore()
  // weather
  if (s === 'winter' || s === 'autumn')
    for (let i = 0; i < (s === 'winter' ? 90 : 16); i++) {
      const z = 0.3 + rnd(i + 900) * 0.7
      const wy = (rnd(i + 500) + t * 0.035 * z) % 1
      const wx = (rnd(i) + Math.sin(t * 0.5 + i) * 0.02 + (s === 'autumn' ? t * 0.02 * z : 0)) % 1
      g.fillStyle = s === 'winter' ? 'rgb(255 255 255 / 0.85)' : '#c9762a'
      g.beginPath()
      g.ellipse(wx * W, wy * H, s === 'winter' ? z * 2.2 : z * 6, z * 2.4, t * z + i, 0, 7)
      g.fill()
    }
  // the window: the dark of the room above, two bars, and Aino's sheet of paper
  g.fillStyle = '#0c121d'
  g.fillRect(0, 0, W, top)
  g.fillStyle = '#e6ddcb'
  g.fillRect(0, top, W, 10)
  g.fillRect(W * 0.46, top, Math.max(10, W * 0.012), H)
  g.fillRect(0, H * 0.3, W, Math.max(8, H * 0.014))
  g.fillStyle = 'rgb(60 50 34 / 0.25)'
  g.fillRect(W * 0.46 + Math.max(10, W * 0.012), top + 10, 3, H)
  g.fillRect(0, H * 0.3 + Math.max(8, H * 0.014), W, 3)
  g.save()
  g.translate(W * 0.2, H * 0.2)
  g.rotate(-0.05)
  const q = Math.min(Math.max(H * 0.15, 92), W * 0.26)
  g.scale(q / 100, q / 100)
  g.fillStyle = '#fbf8ef'
  g.fillRect(-42, -52, 84, 104)
  g.fillStyle = 'rgb(214 190 120 / 0.85)'
  g.fillRect(-13, -60, 26, 14)
  g.lineWidth = 3
  g.lineJoin = 'round'
  // a house, a door, and somebody who does not fit it
  g.strokeStyle = '#b8402e'
  g.strokeRect(-34, 0, 40, 40)
  g.beginPath()
  g.moveTo(-38, 0)
  g.lineTo(-14, -20)
  g.lineTo(10, 0)
  g.stroke()
  g.strokeStyle = '#2f62a8'
  g.strokeRect(-20, 16, 13, 24)
  g.strokeStyle = '#1d1b1a'
  g.beginPath()
  g.arc(25, -34, 7, 0, 7)
  g.moveTo(25, -27)
  g.lineTo(25, 10)
  g.lineTo(18, 41)
  g.moveTo(25, 10)
  g.lineTo(33, 41)
  g.moveTo(25, -18)
  g.lineTo(14, 8)
  g.moveTo(25, -18)
  g.lineTo(36, 8)
  g.stroke()
  g.restore()
}
