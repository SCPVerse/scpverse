// The tape of SCP-085: two sheets that touch are one place to her, and she becomes whatever the new one is made of.
// The page is about drawing for her; the tape is about where she can go.
import { hush, note } from '../../audio/sound'
import { drawCassy, rest, type Pose } from '../pages/scp085-cassy'
import { ease, fill, mix, rnd, span, TX, type Reel, type Shot } from './kit'

type G = CanvasRenderingContext2D
const INK = '#15110f'
const DESK = '#8f9a3a'
/** One step of a walk, from how far she has gone. */
const walk = (d: number, dir = 1): Pose => {
  const P = rest()
  const ph = d / 62
  const foot = (o: number): [[number, number], number] => {
    const q = (((ph + o) % 1) + 1) % 1
    if (q < 0.6) return [[(18.6 - (q / 0.6) * 37.2) * dir, -(q > 0.42 ? ((q - 0.42) / 0.18) * 2.2 : 0)], q > 0.42 ? ((q - 0.42) / 0.18) * 0.6 : 0]
    const g = (q - 0.6) / 0.4
    return [[(-18.6 + ease(g) * 37.2) * dir, -Math.sin(g * Math.PI) * 6 - 2.2 * (1 - g)], mix(0.6, -0.3, ease(g))]
  }
  const [a, b] = [foot(0), foot(0.5)]
  const sw = Math.cos(ph * Math.PI * 2)
  return { ...P, yaw: 1.14 * dir, head: 1.05 * dir, lean: 0.05 * dir, hh: 51.4 - 1.5 * Math.cos(4 * Math.PI * (ph - 0.05)), feet: [a[0], b[0]], toe: [a[1], b[1]], hands: [[(-sw * 13 + 2) * dir, -52], [(sw * 13 + 2) * dir, -52]], twist: sw * 0.2 * dir, sway: 0.3 * dir + Math.sin(ph * 12.6) * 0.08, smile: 0.5 }
}
const sheet = (g: G, x: number, y: number, w: number, h: number, c: string) => {
  g.fillStyle = 'rgb(20 22 4 / 0.35)'
  g.fillRect(x + 8, y + 12, w, h)
  g.fillStyle = c
  g.fillRect(x, y, w, h)
}
const inside = (g: G, x: number, y: number, w: number, h: number, f: () => void) => {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  f()
  g.restore()
}
const her = (g: G, P: Pose, x: number, y: number, u: number, s: Shot, o: { ink?: string; paper?: string; line?: number; still?: boolean } = {}) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  const live = !o.still && !s.calm
  drawCassy(g, P, { seed: live ? Math.floor(s.t * 8) : 3, boil: live ? 0.2 : 0, line: o.line, ink: o.ink, paper: o.paper })
  g.restore()
}
/** The parts of a 1964 convertible, on a technical sheet: drawn far apart, or put together. */
const car = (g: G, x: number, y: number, u: number, k: number, c: string) => {
  g.save()
  g.translate(x, y)
  g.scale(u, u)
  g.strokeStyle = c
  g.lineWidth = 2.6 / Math.sqrt(u)
  g.lineJoin = g.lineCap = 'round'
  const part = (dx: number, dy: number, d: string) => {
    g.save()
    g.translate(dx * (1 - k), dy * (1 - k))
    g.stroke(new Path2D(d))
    g.restore()
  }
  const wheel = 'M17 0a17 17 0 1 0-34 0a17 17 0 1 0 34 0M9 0a9 9 0 1 0-18 0a9 9 0 1 0 18 0'
  g.save()
  g.translate(-56, -17)
  part(-26, 34, wheel)
  g.restore()
  g.save()
  g.translate(58, -17)
  part(34, 30, wheel)
  g.restore()
  part(0, 0, 'M-36-17H38M79-17h15l2-13-10-4-46-7-12-1M-77-17h-13l-3-14 4-10 40-2')
  part(0, -44, 'M-6-43L12-66l4 0L6-43')
  part(-32, -26, 'M-48-43q-2-12 6-13l6 13M-26-43q-2-11 6-12l6 12')
  part(30, -40, 'M-49-43H28l0 26')
  g.restore()
}
const grid = (g: G, x: number, y: number, w: number, h: number) => {
  g.strokeStyle = 'rgb(255 255 255 / 0.16)'
  g.lineWidth = 1.5
  g.beginPath()
  for (let i = 1; i < 12; i++) g.moveTo(x + (w * i) / 12, y), g.lineTo(x + (w * i) / 12, y + h)
  for (let i = 1; i < 12; i++) g.moveTo(x, y + (h * i) / 12), g.lineTo(x + w, y + (h * i) / 12)
  g.stroke()
}
const page = (g: G, x: number, y: number, w: number, h: number) => {
  sheet(g, x, y, w, h, '#efe8d6')
  g.fillStyle = '#c0301f'
  g.fillRect(x, y, w, h * 0.05)
  g.fillStyle = INK
  g.font = `800 ${h * 0.13}px Archivo, sans-serif`
  g.fillText('SCP-085', x + w * 0.08, y + h * 0.22, w * 0.84)
  for (let i = 0; i < 9; i++) {
    g.fillStyle = 'rgb(21 17 15 / 0.45)'
    g.fillRect(x + w * 0.08, y + h * (0.3 + i * 0.05), w * (0.6 + rnd(i + 4) * 0.24), h * 0.014)
  }
}

export const reel085: Reel = {
  id: '085',
  cls: 'Safe',
  route: '#/scp/085',
  ink: '#b5402c',
  say: [
    [TX('Somebody drew a woman, fifteen centimetres tall.', 'Alguém desenhou uma mulher de quinze centímetros.'), TX('Then a machine woke her up.', 'Depois uma máquina a acordou.')],
    [TX('She lives in a white drawing pad. No paper may leave her room.', 'Ela mora num bloco de desenho branco. Nenhum papel pode sair da sala.'), TX('What is on her page is real for her.', 'O que está na página dela é de verdade para ela.')],
    [TX('When two sheets touch, she walks from one to the other.', 'Quando duas folhas se encostam, ela passa de uma para a outra.'), TX('And she turns into whatever the new one is made of.', 'E vira do jeito do desenho em que entrou.')],
    [TX('One day the wrong paper touched hers. It was her own file.', 'Um dia, o papel errado encostou no dela. Era a ficha dela.'), TX('That is how she found out that she is a drawing.', 'Foi assim que ela soube que é um desenho.')],
  ],
  ask: TX('Put the blue sheet right against hers', 'Encoste a folha azul na folha dela'),
  way: 'find',
  spot: [0.72, 0.47],
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fill(s, '#fffefb')
      const y = h * 0.93
      const u = h * 0.0079
      const alive = span(k, 0.56, 0.62)
      const P = rest()
      if (!alive) Object.assign(P, { yaw: 0.25, head: 0.2, gx: 0, smile: 0.2 })
      else {
        // she looks at her own hands
        const q = span(k, 0.62, 0.78)
        const z = span(k, 0.86, 0.97)
        Object.assign(P, { yaw: mix(0.25, 0.5, q), head: mix(0.2, 0.42, q) * (1 - z), nod: 0.85 * q * (1 - z), hands: [[mix(-7.6, 1, q), mix(-51, -69 - Math.sin(t * 3) * 1.2, q)], [mix(8.4, 11, q), mix(-51, -67 + Math.sin(t * 3) * 1.2, q)]], grip: [q > 0.6 ? 3 : 0, q > 0.6 ? 3 : 0], over: [true, true], brow: q, smile: 0.1, lid: k > 0.57 && k < 0.6 ? 0.1 : 1.05, gy: q * (1 - z) })
      }
      // the pen goes down the page, and the line stays behind it
      const top = mix(h * 0.08, h, span(k, 0.03, 0.46))
      inside(g, 0, 0, w, top, () => her(g, P, w * 0.5, y, u, s, { still: !alive }))
      if (k < 0.47) {
        const px = w * 0.5 + Math.sin(k * 150) * h * 0.09
        g.save()
        g.translate(px, top)
        g.rotate(0.6)
        g.fillStyle = '#c9a24a'
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(13, -46)
        g.lineTo(-13, -46)
        g.fill()
        g.fillStyle = INK
        g.fillRect(-17, -320, 34, 276)
        g.fillRect(-1.5, -40, 3, 32)
        g.restore()
      }
    } else if (b === 2) {
      fill(s, DESK)
      // three sheets, edge to edge, and one walk across them
      const sw = w * 0.32
      const y0 = h * 0.15
      const sh = h * 0.68
      const join = span(k, 0.02, 0.2)
      const X = [0, 1, 2].map((i) => w * 0.02 + i * sw + (i ? (1 - join) * (26 + i * 34) : 0))
      const fl = y0 + sh * 0.9
      const x = mix(w * 0.1, w * 0.88, span(k, 0.2, 0.97) * 0.5 + Math.max(0, Math.min(1, (k - 0.2) / 0.77)) * 0.5)
      const u = h * 0.0046
      const P = k > 0.19 ? walk((x - w * 0.1) / u) : rest()
      const kind = [
        { c: '#fffefb', ink: INK, paper: '#fffefb', line: 1 },
        { c: '#ffd23c', ink: '#101010', paper: '#fff6d8', line: 1.9 },
        { c: '#234a8c', ink: '#eef4ff', paper: '#234a8c', line: 0.75 },
      ]
      kind.forEach((q, i) => {
        sheet(g, X[i], y0, sw, sh, q.c)
        inside(g, X[i], y0, sw, sh, () => {
          if (i === 1) {
            // a comic: dots, a heavy floor, a balloon with her voice in it
            g.fillStyle = '#f0a020'
            for (let a = 0; a < 15; a++) for (let c = 0; c < 12; c++) g.beginPath(), g.arc(X[1] + a * 22, y0 + c * 22, 1.5 + c * 0.55, 0, 7), g.fill()
            g.fillStyle = '#d4452c'
            g.fillRect(X[1], fl, sw, h)
          }
          if (i === 2) grid(g, X[2], y0, sw, sh)
          g.fillStyle = q.ink
          g.fillRect(X[i], fl, sw, i === 1 ? 7 : 3)
          her(g, P, x, fl, u, s, q)
          if (i === 1 && x > X[1] + sw * 0.2 && x < X[1] + sw * 0.86) {
            const bx = Math.min(Math.max(x, X[1] + 96), X[1] + sw - 96)
            g.fillStyle = '#fff'
            g.strokeStyle = '#101010'
            g.lineWidth = 5
            g.beginPath()
            g.ellipse(bx, y0 + 52, 82, 36, 0, 0, 7)
            g.fill()
            g.stroke()
            g.beginPath()
            g.moveTo(x - 8, y0 + 82)
            g.lineTo(x + 2, y0 + 112)
            g.lineTo(x + 16, y0 + 80)
            g.fill()
            g.stroke()
            g.fillStyle = '#101010'
            g.font = "800 34px 'Sofia Sans', sans-serif"
            g.textAlign = 'center'
            g.fillText(s.L === 'en' ? 'Oh!' : 'Opa!', bx, y0 + 64)
            g.textAlign = 'left'
          }
        })
      })
    } else if (b === 3) {
      fill(s, mixHex('#8f9a3a', '#3c4114', span(k, 0.5, 0.9)))
      const x0 = w * 0.05
      const y0 = h * 0.1
      const sw = w * 0.43
      const sh = h * 0.76
      const slide = span(k, 0.06, 0.24)
      const px = mix(w * 1.05, x0 + sw, slide)
      const fl = y0 + sh * 0.92
      sheet(g, x0, y0, sw, sh, '#fffefb')
      page(g, px, y0, sw, sh)
      const go = span(k, 0.28, 0.42)
      const x = mix(x0 + sw * 0.6, x0 + sw * 1.3, go)
      const u = h * 0.0048
      const low = span(k, 0.6, 0.76)
      let P: Pose
      if (go > 0 && go < 1) P = walk((x - x0) / u)
      else if (!go) P = { ...rest(), yaw: 0.8, head: 1 }
      else P = { ...rest(), yaw: 1, head: 0.98 - low * 0.2, nod: mix(-0.35, 0.8, low), hh: mix(53, 46, low), bend: 0.4 * low, feet: [[4, 0], [-4, 0]], hands: [[mix(-6, 1, low), mix(-51, -60, low)], [mix(8, 4.5, low), mix(-54, -75, low)]], grip: [0, low > 0.4 ? 4 : 0], over: [true, true], smile: -0.4 * low, sad: low, brow: 0.9 - low * 0.6, lid: 1 - low * 0.55, shrug: low * 0.7, sway: -0.05 }
      inside(g, x0, y0, px + sw - x0, sh, () => {
        her(g, P, x, fl, u, s)
        // the line that says what she is
        if (go >= 1) {
          g.strokeStyle = `rgb(192 48 31 / ${span(k, 0.46, 0.56)})`
          g.lineWidth = 5
          g.strokeRect(px + sw * 0.06, y0 + sh * 0.485, sw * 0.8, sh * 0.075)
        }
      })
    } else {
      fill(s, DESK)
      const sw = w * 0.4
      const sh = h * 0.72
      const x0 = w * 0.12
      const y0 = h * 0.11
      const near = Math.hypot((s.hx - 0.72) * 1.33, s.hy - 0.47) < 0.13 || s.p > 0.02
      const bx = near ? x0 + sw : s.hx * w - sw / 2 + (s.hx === 0.5 && s.hy === 0.45 ? w * 0.3 : 0)
      const by = near ? y0 : s.hy * h - sh / 2 + (s.hx === 0.5 && s.hy === 0.45 ? h * 0.1 : 0)
      const fl = y0 + sh * 0.9
      const u = h * 0.0056
      const q = span(s.p, 0.04, 0.62)
      const x = mix(x0 + sw * 0.42, x0 + sw * 1.24, q)
      const done = span(s.p, 0.6, 0.94)
      const wait: Pose = { ...rest(), yaw: 0.85, head: 0.95, hands: [[-7.6, -51], [mix(8, 18, 0.5 + Math.sin(t * 2) * 0.1), -56]], gx: 0.5, brow: 0.5, smile: 0.4, hx: Math.sin(t) * 0.8 }
      const P: Pose = q > 0 && q < 1 ? walk((x - x0) / u) : q >= 1 ? { ...rest(), yaw: 1, head: 1, hands: [[14, -56 - Math.sin(t * 5) * 4], [17, -60 + Math.sin(t * 5) * 4]], smile: 1, brow: 0.7, lean: 0.08 } : wait
      sheet(g, x0, y0, sw, sh, '#fffefb')
      inside(g, x0, y0, sw, sh, () => {
        g.fillStyle = INK
        g.fillRect(x0, fl, sw, 3)
        her(g, P, x, fl, u, s)
      })
      sheet(g, bx, by, sw, sh, '#234a8c')
      inside(g, bx, by, sw, sh, () => {
        grid(g, bx, by, sw, sh)
        g.fillStyle = '#eef4ff'
        g.fillRect(bx, by + sh * 0.9, sw, 3)
        car(g, bx + sw * 0.6, by + sh * 0.88, sw / 260, done, '#eef4ff')
        if (near) her(g, P, x, fl, u, s, { ink: '#eef4ff', paper: '#234a8c', line: 0.85 })
      })
    }
  },
  hit: (b) => {
    if (b === 0) for (let i = 0; i < 9; i++) hush({ f: 3200 + (i % 3) * 500, to: 2300, q: 1.6, dur: 0.2, vol: 0.06, at: 0.2 + i * 0.28 })
    if (b === 0) note({ f: 392, to: 587, type: 'triangle', dur: 0.5, vol: 0.06, at: 3.5, attack: 0.03 })
    if (b === 2) [392, 494, 587, 659, 784].forEach((f, i) => note({ f, type: 'triangle', dur: 0.5, vol: 0.045, at: 1.6 + i * 0.9, attack: 0.02 })), hush({ f: 900, to: 400, q: 0.8, dur: 0.3, vol: 0.1, at: 0.5 })
    if (b === 3) hush({ f: 900, to: 300, q: 0.8, dur: 0.6, vol: 0.12, at: 0.6 }), note({ f: 110, dur: 3, vol: 0.09, at: 3.8, attack: 0.6 }), note({ f: 116.5, dur: 3, vol: 0.05, at: 4, attack: 0.8 })
  },
  work: (p) => {
    if (p < 0.12) hush({ f: 700, to: 300, q: 1, dur: 0.12, vol: 0.12 })
    note({ f: [294, 330, 392, 440, 494, 587, 659, 784][Math.min(7, Math.floor(p * 8))], type: 'triangle', dur: 0.5, vol: 0.045, attack: 0.02 })
  },
}
function mixHex(a: string, b: string, k: number): string {
  return `rgb(${[1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))).join(' ')})`
}
