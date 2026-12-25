// The tape of SCP-1733: a recorded game, the same second of two showings side by side, a score that stays at nothing, and
// two men at a table who have said all this before. Your part is to find the one face in the crowd that has stopped
// following the ball. From the article: the crowd that boos on the second showing, eight possessions without a point, the
// commentators and their déjà vu. Hall, teams and people are the ones of the page; whoever knows where the ball lands is
// ours. Nothing here says what the later showings do to anybody.
import { hush, note } from '../../audio/sound'
import * as A from '../prova/pv1733-arena'
import { look, onFeet, pose, seated, type Arm, type Hair, type Look, type Pose } from '../prova/pv1733-folk'
import { dark, ease, fill, glow, mix, oval, poly, rnd, span, TX, type Reel, type Shot } from './kit'
type G = CanvasRenderingContext2D

const SKIN = ['#f0c8a6', '#e2ad84', '#c98d63', '#a86d48', '#7f4f34', '#5c3827', '#d9a27c']
const HAIR = ['#2a1d1a', '#17131c', '#5a3a24', '#8b5a2e', '#b9b4b0', '#3b2a2a']
const TOPS = ['#3566c4', '#e6dfcd', '#828a9e', '#357a60', '#74478a', '#85553a', '#4796a6', '#b98f6a']
const KIND: Hair[] = ['short', 'bob', 'short', 'cap', 'long', 'bun', 'bald', 'beanie', 'short', 'cap']
const pick = <T,>(a: T[], i: number) => a[Math.floor(rnd(i) * a.length)]
const fan = (i: number): Look => {
  const kind = pick(KIND, i + 3)
  return look({
    skin: pick(SKIN, i), hair: pick(HAIR, i + 50), top: pick(TOPS, i + 90), legs: '#26304e', hat: pick(['#2456b8', '#e6dfcd', '#3a3f55'], i + 7), kind,
    w: 0.94 + rnd(i + 5) * 0.16, h: 0.96 + rnd(i + 6) * 0.08, beard: (kind === 'short' || kind === 'bald') && rnd(i + 8) < 0.4, glasses: rnd(i + 9) < 0.2, scarf: rnd(i + 10) < 0.12,
  })
}
const player = (i: number, team: 0 | 1, num: number) =>
  look({ skin: SKIN[3 + (i % 3)], hair: HAIR[1], top: team ? '#f7f4ec' : '#2a5fce', top2: team ? '#6b3fa6' : '#fff3d0', legs: team ? '#7a4bb8' : '#1f4ba8', kind: i % 2 ? 'bald' : 'short', team, num, h: 1.13 })
const SQUAD = [[player(0, 0, 7), player(1, 0, 23)], [player(2, 1, 8), player(3, 1, 21)]]
// the piece of the hall that the tape looks at: the ring on the right, and the stand behind it
const VIEW = { x: 928, y: 324, k: 960 / 700 }
const STAND = A.SEATS.map((s, i) => ({ ...s, i })).filter((s) => s.x > VIEW.x - 30 && s.row > 4 && rnd(s.i + 400) > 0.05).map((s) => ({ ...s, look: fan(s.i), late: rnd(s.i + 20) }))
const RING = A.at(A.HOOP[1], A.HOOPV, 3.05)
/** Where the shooter stands: far out, or nearer for the narrow pictures. */
const FROM = [A.at(21.4, 8.6), A.at(22.9, 8.6)]

const cached: Record<string, HTMLCanvasElement> = {}
const still = (key: string, w: number, h: number, paint: (g: G) => void) => {
  if (!cached[key]) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d')!)
    cached[key] = c
  }
  return cached[key]
}
const ball = (g: G, x: number, y: number, r: number, a: number) => {
  oval(g, '#c9571f', x, y, r)
  oval(g, '#ef8a3c', x - r * 0.14, y - r * 0.16, r * 0.8)
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.strokeStyle = '#5a2411'
  g.lineWidth = r * 0.11
  g.beginPath()
  g.moveTo(-r, 0)
  g.lineTo(r, 0)
  g.moveTo(0, -r)
  g.lineTo(0, r)
  g.moveTo(-r * 0.72, -r * 0.7)
  g.quadraticCurveTo(-r * 0.1, 0, -r * 0.72, r * 0.7)
  g.moveTo(r * 0.72, -r * 0.7)
  g.quadraticCurveTo(r * 0.1, 0, r * 0.72, r * 0.7)
  g.stroke()
  g.restore()
}
/** Where the ball is, q seconds into the shot: hands, air, ring at 1.7, floor. */
const shot = (q: number, team: 0 | 1): [number, number] => {
  const [x0, yy, m0] = FROM[team]
  const y0 = yy - 2.25 * m0
  if (q < 0.6) return [x0 + 6, y0 + (0.6 - q) * 40]
  if (q < 1.7) {
    const k = (q - 0.6) / 1.1
    return [mix(x0 + 6, RING[0], k), mix(y0, RING[1], k) - Math.sin(Math.PI * k) * 92]
  }
  const k = Math.min(1, (q - 1.7) / 0.75)
  return [RING[0] - k * 8, mix(RING[1], RING[1] + 2.93 * RING[2], k * k)]
}
/** One showing of the same shot. `loud` is what the stand does about it, from `at` seconds on. */
const play = (s: Shot, q: number, team: 0 | 1, loud: Arm | null, at: number) => {
  const { g } = s
  const hall = still('hall' + s.L, 1680, A.H, (c) => A.hall(c, s.L))
  g.drawImage(hall, 0, 0)
  const [bx, by] = shot(q, team)
  const du = team ? 1.5 : 0
  let r = 5
  const P: Pose = pose()
  const rows = (to: number) => {
    for (; r < to; r++) {
      A.seats(g, r)
      for (const f of STAND) {
        if (f.row !== r) continue
        const on = loud ? span(q, at + f.late * 0.5, at + 0.35 + f.late * 0.5) : 0
        Object.assign(P, { x: f.x, y: f.y, m: A.footM(f.y), tone: 2, up: loud === 'cheer' ? on * 0.8 : on * 0.25, arm: on > 0 ? loud! : 'lap', amt: on, beat: s.calm ? 0 : q * 0.5 + f.late * 5 })
        P.lx = Math.max(-1, Math.min(1, (bx - f.x) / 160))
        P.ly = Math.max(-0.6, Math.min(0.7, (by - f.y + 24) / 120))
        P.mouth = on
        seated(g, f.look, P, VIEW.k)
      }
    }
  }
  rows(9)
  const dip = span(q, 0.05, 0.35) * (1 - span(q, 0.4, 0.6))
  const [a, b] = SQUAD[team]
  const [c, d] = SQUAD[1 - team]
  const man = (l: Look, u: number, v: number, f: number, arm: Arm, jump = 0, crouch = 0.2, amt = 1) => {
    const [x, y, m] = A.at(u, v)
    onFeet(g, l, Object.assign(pose(), { x, y, m, sit: false, f, arm, amt, jump, crouch, tone: 3, lx: Math.max(-1, Math.min(1, (bx - x) / 120)), ly: -0.3 }), VIEW.k)
  }
  man(d, 25 - du * 1.6, 4.4, -0.3, 'guard')
  A.hoop(g, 1, 0)
  const sway = span(q, 1.68, 1.8) * (1 - span(q, 1.85, 2.4))
  A.net(g, 1, sway, 0, false)
  const inNet = q > 1.66
  if (inNet) ball(g, bx, by, 6.6, q * 4)
  A.net(g, 1, sway, 0, true)
  man(b, 24.4 + du * 0.9, 10.4, 0.4, 'open', 0, 0.3)
  man(a, 21.4 + du, 8.6, 0.35, 'shoot', span(q, 0.4, 0.62) * (1 - span(q, 0.75, 1.05)) * 0.3, dip, 1)
  man(c, 22.9 + du, 9, -0.35, 'guard', span(q, 0.62, 0.85) * (1 - span(q, 0.95, 1.2)) * 0.25)
  if (!inNet) ball(g, bx, by, 6.6, q * 4)
}
const tag = (g: G, x: number, y: number, n: string) => {
  g.fillStyle = 'rgb(9 14 32 / 0.88)'
  g.fillRect(x, y, n.length > 1 ? 104 : 72, 72)
  g.fillStyle = '#ffd27a'
  g.font = "800 58px 'Sofia Sans Extra Condensed', sans-serif"
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(n, x + (n.length > 1 ? 52 : 36), y + 40)
}
// your part: three rows, seven to a row, and one of them is not looking up
const M = 172
const ROWY = [0.265, 0.455, 0.645, 0.835]
const ONE = { row: 1, col: 5 }
const place = (w: number, h: number, row: number, col: number): [number, number] => [w * (0.075 + col * 0.139 + (row % 2) * 0.016), h * ROWY[row]]
const CROWD = ROWY.map((_, r) => Array.from({ length: 7 }, (_n, c) => fan(700 + r * 13 + c * 5)))
CROWD[ONE.row][ONE.col] = look({ skin: '#a86d48', hair: '#2a1d1a', top: '#357a60', legs: '#26304e', kind: 'short', beard: true, w: 1.04 })
const OTTO = look({ skin: SKIN[0], hair: '#b9b4b0', top: '#3a4a6e', top2: '#e6dfcd', legs: '#222222', kind: 'short', glasses: true, w: 1.12 })
const RUY = look({ skin: SKIN[3], hair: '#17131c', top: '#5d3f34', top2: '#e6dfcd', legs: '#222222', kind: 'bald', beard: true, w: 1.1 })

export const reel1733: Reel = {
  id: '1733',
  cls: 'Safe',
  route: '#/scp/1733',
  ink: '#3d5bff',
  say: [
    [TX('A basketball game, recorded from TV.', 'Um jogo de basquete, gravado da TV.'), TX('The Ferrymen score, and the crowd cheers.', 'Cesta dos Balseiros, e a torcida comemora.')],
    [TX('Each time the recording restarts, the game changes a little.', 'Cada vez que a gravação recomeça, o jogo muda um pouco.'), TX('The other recordings on the same machine stay the same.', 'As outras gravações do mesmo aparelho não mudam.')],
    [TX('First showing: the Kites score. The crowd just watches.', 'Primeira exibição: cesta dos Pipas. A torcida só olha.'), TX('Second showing: same basket, and the crowd boos.', 'Segunda exibição: a mesma cesta, e a torcida vaia.')],
    [TX('Showing 15: eight attacks, and still zero to zero.', 'Exibição 15: oito ataques, e ainda zero a zero.'), TX('Showing 27: the commentators think they have seen this game.', 'Exibição 27: os narradores acham que já viram este jogo.')],
  ],
  ask: TX('Find who already knows where the ball will land', 'Ache quem já sabe onde a bola vai cair'),
  way: 'find',
  spot: [0.075 + ONE.col * 0.139 + 0.016, 0.38],
  draw(s) {
    const { g, w, h, b, k, p, calm } = s
    if (b === 0) {
      g.save()
      g.scale(VIEW.k, VIEW.k)
      g.translate(-VIEW.x, -VIEW.y)
      play(s, k * 6 - 0.6, 0, 'cheer', 1.75)
      g.restore()
    } else if (b === 2) {
      // the same second twice: first the old one alone, then both
      const second = k >= 0.48
      const q = second ? (k - 0.48) * 8 - 0.3 : k * 8 - 0.3
      for (const i of [0, 1]) {
        g.save()
        g.beginPath()
        g.rect((i * w) / 2, 0, w / 2, h)
        g.clip()
        if (i && !second) fill(s, '#0b1022')
        else {
          g.translate((i * w) / 2, 0)
          g.scale(VIEW.k * 1.02, VIEW.k * 1.02)
          g.translate(-(RING[0] - 285), -VIEW.y)
          play(s, q, 1, i ? 'boo' : null, 1.7)
        }
        g.restore()
        if (!i || second) tag(g, (i * w) / 2 + 26, h * 0.05, String(i + 1))
      }
      g.fillStyle = '#fff6dc'
      g.fillRect(w / 2 - 3, 0, 6, h)
    } else if (b === 3 && k < 0.5) {
      // the board over the middle, and a stand that has gone quiet
      const q = k * 2
      g.save()
      g.scale(1.75, 1.75)
      g.translate(-526, 34)
      g.drawImage(still('hall' + s.L, 1680, A.H, (c) => A.hall(c, s.L)), 0, 0)
      g.fillStyle = '#090d1c'
      g.fillRect(400, -60, 800, 61)
      const mins = Math.floor((calm ? 0.6 : q) * 158)
      A.cube(g, s.L, 0, 0, `${11 - Math.floor(mins / 60)}:${String(59 - (mins % 60)).padStart(2, '0')}`, 1, 'game')
      const P = pose()
      for (let r = 0; r < 7; r++) {
        A.seats(g, r)
        A.SEATS.forEach((f, i) => {
          if (f.row !== r || f.x < 500 || f.x > 1100 || rnd(i + 400) < 0.05) return
          Object.assign(P, { x: f.x, y: f.y, m: A.footM(f.y), tone: r < 3 ? 0 : 1, lx: Math.sin((calm ? 0.2 : q) * 9 + rnd(i) * 0.6) * 0.8, ly: 0.35, mouth: 0 })
          seated(g, crowd(i), P, 1.75)
        })
      }
      g.restore()
      tag(g, 26, h * 0.2, '15')
    } else if (b === 3) {
      const q = (k - 0.5) * 2
      g.save()
      g.scale(2.6, 2.6)
      g.translate(-150, -330)
      g.drawImage(still('hall' + s.L, 1680, A.H, (c) => A.hall(c, s.L)), 0, 0)
      g.restore()
      fill(s, 'rgb(10 14 34 / 0.55)')
      glow(g, w * 0.5, h * 0.3, h * 0.7, [255, 226, 170], 0.3)
      // they talk, they stop, they look at each other
      const turn = span(q, 0.36, 0.56)
      const talk = calm ? 0 : Math.max(0, Math.sin(s.t * 7)) * (1 - span(q, 0.3, 0.36))
      for (const m of [-1, 1]) {
        const P = Object.assign(pose(), { x: w * (0.5 + m * 0.19), y: h * 0.66, m: 385, tone: 3, lx: mix(0.25, -m * 0.95, turn), ly: mix(0.25, 0, turn), mouth: m < 0 ? talk : 0 })
        const l = m < 0 ? OTTO : RUY
        seated(g, l, P, 1)
        // headphones, the band over the head and one cup on each side
        const hy = P.y - 0.74 * 385 * l.h
        const hx = P.x + P.lx * 11
        const r = 0.158 * 385
        g.strokeStyle = '#1b1e2b'
        g.lineWidth = 12
        g.beginPath()
        g.arc(hx, hy, r * 1.16, Math.PI * 1.06, Math.PI * 1.94)
        g.stroke()
        for (const e of [-1, 1]) oval(g, '#1b1e2b', hx + e * r * 1.08 - P.lx * r * 0.2, hy + r * 0.1, r * 0.24 * (1 - 0.3 * P.lx * e), r * 0.38), oval(g, '#8c5fc4', hx + e * r * 1.12 - P.lx * r * 0.2, hy + r * 0.1, r * 0.1, r * 0.2)
      }
      poly(g, '#12234f', [0, h * 0.6, w, h * 0.6, w, h, 0, h])
      poly(g, '#2456b8', [0, h * 0.585, w, h * 0.585, w, h * 0.615, 0, h * 0.615])
      for (const m of [-1, 1]) {
        g.strokeStyle = '#0c1020'
        g.lineWidth = 9
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(w * (0.5 + m * 0.36), h * 0.595)
        g.quadraticCurveTo(w * (0.5 + m * 0.37), h * 0.47, w * (0.5 + m * 0.29), h * 0.47)
        g.stroke()
        oval(g, '#0c1020', w * (0.5 + m * 0.285), h * 0.468, 24, 15, m * 0.2)
        oval(g, '#5d6a92', w * (0.5 + m * 0.282), h * 0.465, 14, 7, m * 0.2)
      }
      tag(g, 26, h * 0.05, '27')
    } else {
      // everybody follows the ball. One does not need to
      const [ox, oy] = place(w, h, ONE.row, ONE.col)
      const to: [number, number] = [ox, oy - 0.27 * M]
      const e = b === 4 ? ease(p) : 0
      const bx = mix(w * 0.147, to[0], e)
      const by = mix(h * 0.062, to[1], e * e) - Math.sin(Math.PI * e) * h * 0.02
      fill(s, '#141c36')
      const P = pose()
      ROWY.forEach((y, r) => {
        g.fillStyle = ['#1f2a4c', '#2a3761', '#36467a', '#405290'][r]
        g.fillRect(0, h * (y + 0.035), w, h * 0.3)
        g.fillStyle = ['#2f3d69', '#3c4d82', '#4b5e9a', '#566bab'][r]
        g.fillRect(0, h * (y + 0.035), w, 7)
        for (let c = -1; c < 8; c++) {
          const [x, sy] = place(w, h, r, c)
          g.fillStyle = '#1d3a80'
          g.beginPath()
          g.roundRect(x - 0.36 * M, sy - 0.5 * M, 0.72 * M, 0.66 * M, 16)
          g.fill()
          g.fillStyle = '#4a72c8'
          g.beginPath()
          g.roundRect(x - 0.36 * M, sy - 0.02 * M, 0.72 * M, 0.17 * M, 8)
          g.fill()
          const l = CROWD[r][c]
          if (!l) continue
          const one = r === ONE.row && c === ONE.col
          const dx = bx - x
          const dy = by - (sy - 0.74 * M)
          const d = Math.hypot(dx, dy) || 1
          Object.assign(P, { x, y: sy, m: M, tone: 2, up: 0, arm: one ? 'cup' : 'lap', amt: 1, mouth: one ? 0 : 0.2 + rnd(r * 9 + c) * 0.3 })
          P.lx = one ? 0 : (dx / d) * Math.min(1, d / 120)
          P.ly = one ? mix(0.1, 0.7, span(e, 0.7, 1)) : Math.max(-1, Math.min(0.8, (dy / d) * 1.3))
          seated(g, l, one ? { ...P, arm: 'hand', amt: 0 } : P, 1)
          if (one) {
            // hands ready, one on each side of nothing, and then of the ball
            for (const m of [-1, 1]) {
              g.strokeStyle = l.tone[2].dark
              g.lineWidth = 0.12 * M
              g.lineCap = g.lineJoin = 'round'
              g.beginPath()
              g.moveTo(x + m * 0.2 * M, sy - 0.44 * M)
              g.lineTo(x + m * 0.31 * M, sy - 0.2 * M)
              g.lineTo(x + m * 0.17 * M, sy - 0.22 * M)
              g.stroke()
              oval(g, l.tone[2].skin, x + m * 0.15 * M, sy - 0.25 * M, 0.062 * M, 0.075 * M, m * 0.3)
            }
          }
        }
      })
      ball(g, bx, by, mix(34, 0.135 * M, e), e * 5)
      if (b === 4 && p < 1) {
        // the glass you search with
        g.strokeStyle = 'rgb(255 246 220 / 0.85)'
        g.lineWidth = 7
        g.beginPath()
        g.arc(s.hx * w, s.hy * h, h * 0.115, 0, 7)
        g.stroke()
      }
      if (b === 4) dark(s, mix(s.hx * w, to[0], e), mix(s.hy * h, to[1], e), w * 0.95, 0.5)
    }
    if (b < 4) dark(s, w * 0.5, h * 0.4, w * 0.95, 0.42)
  },
  hit(b) {
    if (b === 0) {
      for (const at of [0.2, 0.6]) hush({ f: 150, q: 1, dur: 0.09, vol: 0.16, at })
      hush({ f: 3200, q: 0.8, dur: 0.16, vol: 0.07, at: 2.3 })
      hush({ f: 900, q: 0.5, dur: 2.6, vol: 0.09, at: 2.5 })
    }
    if (b === 2) {
      for (const at of [2, 6.3]) hush({ f: 3200, q: 0.8, dur: 0.16, vol: 0.07, at })
      ;[150, 141, 158, 133].forEach((f, i) => note({ f, type: 'sawtooth', dur: 1.9, vol: 0.012, at: 6.5 + i * 0.07 }))
      hush({ f: 380, q: 0.9, dur: 2, vol: 0.07, at: 6.5 })
    }
    if (b === 3) hush({ f: 700, q: 0.4, dur: 3.4, vol: 0.025, at: 0 })
    if (b === 4) hush({ f: 800, q: 0.4, dur: 2.4, vol: 0.03, at: 0 })
  },
  work: (p) => {
    if (p > 0.9) hush({ f: 220, q: 1, dur: 0.1, vol: 0.14 })
  },
}
const kept = new Map<number, Look>()
const crowd = (i: number) => {
  if (!kept.has(i)) kept.set(i, fan(i))
  return kept.get(i)!
}
