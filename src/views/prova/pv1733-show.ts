// SCP-1733: one showing of the recording. Everybody who is in it, what each of them does at a given second, the camera,
// and the picture. No memory from one frame to the next: ask for a second, get that second.
import * as A from './pv1733-arena'
import { close, closeHit } from './pv1733-close'
import { clamp, ease, hash, lerp, look, onFeet, pose, seated, type Arm, type G, type Hair, type Look, type Pose } from './pv1733-folk'
import { Game, type Play } from './pv1733-game'
import type { Lang } from '../../i18n'

export type Role = 'crowd' | 'nora' | 'lia' | 'player' | 'ref' | 'otto' | 'ruy' | 'medic' | 'press' | 'camera'
export interface Per { id: number; role: Role; look: Look; x: number; y: number; row: number; lag: number; eager: number; P: Pose; key: number; floor: boolean; way: Way | null }
export const CLOTHES: [string, string, string][] = [
  ['#3566c4', 'blue', 'azul'], ['#e6dfcd', 'white', 'branca'], ['#828a9e', 'grey', 'cinza'], ['#357a60', 'green', 'verde'], ['#74478a', 'purple', 'roxa'],
  ['#85553a', 'brown', 'marrom'], ['#2b3350', 'black', 'preta'], ['#4796a6', 'pale blue', 'azul-clara'], ['#b98f6a', 'beige', 'bege'],
]
const SKIN = ['#f0c8a6', '#e2ad84', '#c98d63', '#a86d48', '#7f4f34', '#5c3827', '#d9a27c']
const HAIRC = ['#2a1d1a', '#17131c', '#5a3a24', '#8b5a2e', '#b9b4b0', '#d8b878', '#3b2a2a', '#8f4a2c']
const KIND: Hair[] = ['short', 'short', 'short', 'bob', 'long', 'bun', 'curly', 'bald', 'cap', 'cap', 'beanie', 'short', 'long', 'curly']

/** Nora's seat, and the one she keeps with her coat. */
const mid = A.SEATS.filter((s) => s.row === 6 && s.block === 2)
export const NORA = mid[mid.length - 3]
export const LIA = mid[mid.length - 2]

export function folk(): Per[] {
  const all: Per[] = []
  const add = (role: Role, l: Look, x: number, y: number, row = -1) => all.push({ id: all.length, role, look: l, x, y, row, lag: hash(all.length, 1), eager: hash(all.length, 2), P: pose(), key: 0, floor: false, way: null })
  A.SEATS.forEach((s, i) => {
    if (s === NORA || s === LIA || hash(i, 40) < 0.035) return
    const blue = hash(i, 9) < 0.36
    const c = blue ? 0 : 1 + Math.floor(hash(i, 10) * (CLOTHES.length - 1))
    const kind = KIND[Math.floor(hash(i, 11) * KIND.length)]
    const sk = Math.floor(hash(i, 13) * SKIN.length), hc = HAIRC[sk > 2 && sk < 6 ? [0, 1, 1, 4, 6][Math.floor(hash(i, 12) * 5)] : Math.floor(hash(i, 12) * HAIRC.length)]
    add('crowd', look({
      skin: SKIN[sk], hair: hc, top: CLOTHES[c][0], c, legs: ['#26304e', '#3a3a48', '#4a4038', '#1f2436'][Math.floor(hash(i, 14) * 4)],
      hat: ['#2456b8', '#e6dfcd', '#3a3f55', '#357a60'][Math.floor(hash(i, 15) * 4)], kind, w: 0.92 + hash(i, 16) * 0.22, h: 0.96 + hash(i, 17) * 0.09,
      beard: (kind === 'short' || kind === 'bald' || kind === 'cap') && hash(i, 18) < 0.4, glasses: hash(i, 19) < 0.22, scarf: hash(i, 20) < 0.13,
    }), s.x + (hash(i, 21) - 0.5) * 3, s.y, s.row)
  })
  add('nora', look({ skin: '#dfa77e', hair: '#f1ede6', top: '#ffc21f', top2: '#2456b8', legs: '#3d3550', kind: 'curly', glasses: true, w: 1.04, h: 0.98 }), NORA.x, NORA.y, 6)
  add('lia', look({ skin: '#cf9468', hair: '#2a1712', top: '#e5325c', top2: '#ffd9df', legs: '#28304a', kind: 'braid', w: 0.96, h: 1.01 }), LIA.x, LIA.y, 6)
  const nums = [7, 11, 23, 32, 4, 8, 3, 21, 14, 50]
  for (let i = 0; i < 10; i++) add('player', look({
    skin: SKIN[[4, 2, 5, 3, 4, 3, 5, 1, 4, 6][i]], hair: HAIRC[[1, 0, 1, 1, 6, 0, 1, 3, 1, 1][i]], top: i < 5 ? '#2a5fce' : '#f7f4ec', top2: i < 5 ? '#fff3d0' : '#6b3fa6', legs: i < 5 ? '#1f4ba8' : '#7a4bb8',
    kind: (['short', 'bald', 'short', 'curly', 'short', 'bald', 'short', 'short', 'curly', 'bald'] as Hair[])[i], beard: [1, 3, 5, 8].includes(i), team: i < 5 ? 0 : 1, num: nums[i], h: 1.12 + (i % 5) * 0.015,
  }), 0, 0)
  add('ref', look({ skin: SKIN[1], hair: HAIRC[4], top: '#9aa0ae', legs: '#1f2230', kind: 'short' }), 0, 0)
  add('otto', look({ skin: SKIN[0], hair: '#b9b4b0', top: '#3a4a6e', top2: '#e6dfcd', legs: '#222', kind: 'short', glasses: true, w: 1.12 }), 560, 446)
  add('ruy', look({ skin: SKIN[3], hair: '#17131c', top: '#5d3f34', top2: '#e6dfcd', legs: '#222', kind: 'bald', beard: true, w: 1.1 }), 606, 446)
  for (let i = 0; i < 4; i++) add('medic', look({ skin: SKIN[[1, 5, 0, 3][i]], hair: HAIRC[i], top: '#f4f6f2', top2: '#c23b3b', legs: '#e3e8e2', kind: (['bun', 'short', 'short', 'long'] as Hair[])[i] }), 0, 0)
  add('press', look({ skin: SKIN[2], hair: '#5a3a24', top: '#20554c', legs: '#20554c', kind: 'bob' }), 0, 0)
  add('camera', look({ skin: SKIN[6], hair: '#2a1d1a', top: '#1b1e2b', top2: '#8a93ad', legs: '#3f4660', kind: 'cap', hat: '#3a3f55', beard: true }), 0, 0)
  return all
}

// ---- walking along a line of places, each with its hour
export type Way = { k: [t: number, x: number, y: number][]; d: number[] }
export const way = (k: Way['k']): Way => {
  const d = [0]
  for (let i = 1; i < k.length; i++) d.push(d[i - 1] + Math.hypot(k[i][1] - k[i - 1][1], k[i][2] - k[i - 1][2]))
  return { k, d }
}
/** Seat → stairs → floor → place, at so many units a second. */
function path(x: number, y: number, tx: number, ty: number, t0: number, v: number): Way {
  const st = A.STAIRS.reduce((a, b) => (Math.abs(b - x) + Math.abs(b - tx) * 0.4 < Math.abs(a - x) + Math.abs(a - tx) * 0.4 ? b : a))
  const sx = st + (hash(Math.round(x), 60) - 0.5) * 16
  const pts: [number, number][] = [[x, y + 6], [sx, y + 6]]
  if (ty > 470) pts.push([sx, 474], [tx, ty])
  else pts.push([sx, ty], [tx, ty])
  let t = t0
  const k: Way['k'] = [[t0, pts[0][0], pts[0][1]]]
  for (let i = 1; i < pts.length; i++) { t += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / v; k.push([t, pts[i][0], pts[i][1]]) }
  return way(k)
}
function tread(P: Pose, w: Way, t: number): boolean {
  const k = w.k, n = k.length - 1
  P.sit = false; P.arm = 'run'; P.amt = 1; P.run = 0; P.up = 0
  if (t <= k[0][0] || t >= k[n][0]) { const e = t <= k[0][0] ? k[0] : k[n]; P.x = e[1]; P.y = e[2]; P.m = A.footM(P.y); P.f = 0; return false }
  let i = 1
  while (t > k[i][0]) i++
  const [ta, xa, ya] = k[i - 1], [tb, xb, yb] = k[i]
  const q = (t - ta) / (tb - ta || 1), len = w.d[i] - w.d[i - 1]
  P.x = lerp(xa, xb, q); P.y = lerp(ya, yb, q); P.m = A.footM(P.y)
  if (len < 1) { P.f = 0; return false }
  const dx = xb - xa, dy = yb - ya
  P.f = clamp((dx / (Math.abs(dx) + Math.abs(dy) + 1)) * 1.3, -1, 1)
  P.ph = ((w.d[i - 1] + len * q) / P.m) * (Math.PI * 2) / 1.35
  P.run = clamp(len / (tb - ta || 1) / P.m / 5.4, 0.12, 1)
  P.lx = P.f * 0.8; P.ly = 0.2
  return true
}

// ---- the seconds that matter, one line for each showing
interface Mark { appear: number; meet: number; T: number }
export const TIMES: Record<number, Mark> = {
  1: { appear: 31, meet: 41, T: 60 }, 2: { appear: 31, meet: 41, T: 60 }, 15: { appear: 28, meet: 38, T: 60 }, 27: { appear: 24.4, meet: 31, T: 60 }, 44: { appear: 18.4, meet: 24, T: 64 },
  45: { appear: 14.6, meet: 19, T: 60 }, 55: { appear: 8, meet: 11, T: 62 }, 56: { appear: 7, meet: 9, T: 60 }, 57: { appear: 7, meet: 16, T: 60 }, 58: { appear: 7, meet: 16, T: 60 },
}
/** How long the hours after that take, when nobody touches anything. */
export const LAPSE = 46
export const HOURS = 9067 // 2:31:07
export const CUT = [34, 62] // the interview, in 044
export const CARDS = { at: [24, 29.5, 35.2, 41.2, 47, 52.4], en: ['TEO', 'IT IS NORA', 'EVERY TIME IT STARTS', 'LIA IS FAR AWAY', 'CALL THE STATION', 'ASK THEM TO STOP'], 'pt-BR': ['TÉO', 'É A NORA', 'TODA VEZ QUE COMEÇA', 'A LIA FICA LONGE', 'LIGA PARA A TV', 'PEDE PARA PARAREM'] }
/** Other people's cards, up in the stand, in the same showing. They are for home too. */
const OTHERS: [number, string, string][] = [[0.13, 'MUM, I AM HERE', 'MÃE, ESTOU AQUI'], [0.31, 'CALL MARCOS', 'LIGA PRO MARCOS'], [0.62, 'WE ARE ALL FINE', 'TODO MUNDO BEM'], [0.78, 'FEED THE CAT', 'DÁ COMIDA PRO GATO'], [0.9, 'NO PHONES WORK', 'TELEFONE NÃO PEGA']]

type React = { t: number; d: number; arm: Arm; k: number; mouth: number; up: number }
const R = (t: number, d: number, arm: Arm, k: number, up = 0, mouth = 0): React => ({ t, d, arm, k, up, mouth })
const REACT: Record<number, React[]> = {
  1: [R(0.4, 3, 'clap', 0.6), R(17.05, 3.6, 'cheer', 0.86, 1, 1), R(20.6, 2, 'clap', 0.5), R(30, 2, 'clap', 0.35), R(48.05, 4.2, 'cheer', 0.92, 1, 1), R(58.2, 3, 'head', 0.24)],
  2: [R(0.4, 3, 'clap', 0.5), R(17.05, 2, 'head', 0.4), R(20.4, 7, 'boo', 0.8, 0.8, 1), R(29.9, 2.4, 'head', 0.4), R(48.05, 3.4, 'cheer', 0.6, 1, 1)],
  15: [R(16.4, 2, 'clap', 0.12), R(46, 2, 'clap', 0.1)],
  27: [R(21.4, 2.2, 'head', 0.2), R(26.2, 2, 'head', 0.22), R(45.6, 2, 'cross', 0.3)],
}

export type Hit = { k: 'ball' } | { k: 'score' } | { k: 'door' } | { k: 'per'; p: Per } | { k: 'card'; i: number }

export class Show {
  readonly T: number
  readonly meet: number
  readonly people = folk()
  readonly game: Game | null
  readonly nora: Per
  readonly lia: Per
  private players: Per[]
  private order: Per[]
  private seen = -1
  private bg: HTMLCanvasElement | null = null
  private bgKey = ''
  /** Heights where a row of seats, the table or a hoop has to be drawn. */
  constructor(readonly n: number, readonly L: Lang) {
    const T = TIMES[n]
    this.T = T.T; this.meet = T.meet
    this.game = n < 44 ? new Game(n, T.T) : null
    this.nora = this.one('nora'); this.lia = this.one('lia')
    this.players = this.people.filter((p) => p.role === 'player')
    this.order = [...this.people]
    if (n === 45) this.leave45()
    if (n === 55) this.leave55()
  }
  one(r: Role) { return this.people.find((p) => p.role === r)! }
  get play(): Play | null { return this.game?.play ?? null }

  private leave45() {
    let door = 0, c = 0
    const spots = [[330, 560], [520, 640], [700, 560], [880, 690], [1040, 580], [1210, 680], [1330, 560], [420, 760], [700, 790], [1010, 790], [1240, 800], [560, 540]]
    for (const p of this.people) {
      if (p.role === 'crowd') {
        const near = Math.abs(p.x - A.DOOR.x) < 190 && p.y > 200 && p.y < 420
        const t0 = 2.4 + p.lag * 8 + (8 - p.row) * 0.55
        if (near && door < 15) { const i = door++; p.way = path(p.x, p.y, A.DOOR.x - 66 + (i % 8) * 19 + (i > 7 ? 9 : 0), i > 7 ? 311 : 320, 12 + p.lag * 9, 46); p.eager = 2 }
        else if (p.eager < 0.8) { const s = spots[c++ % spots.length], a = p.lag * 41, r = 18 + hash(p.id, 33) * 62; p.way = path(p.x, p.y, s[0] + Math.cos(a) * r * 1.25, s[1] + Math.sin(a) * r * 0.5, t0, 50 + p.lag * 26) }
      }
      if (p.role === 'player' || p.role === 'ref') { const i = p.id % 11, s = spots[(i * 5) % spots.length]; const a = [260 + i * 108, 520 + (i % 3) * 60]; p.way = way([[5 + i * 0.4, a[0], a[1]], [10 + i * 0.4, s[0] + 20 - (i % 2) * 44, s[1] + 14]]) }
      if (p.role === 'otto' || p.role === 'ruy') p.way = way([[40, p.x, 470], [44, p.x + (p.role === 'otto' ? -40 : 40), 500], [48, p.x + (p.role === 'otto' ? 30 : 110), 545]])
      if (p.role === 'camera') p.way = way([[50.6, 1290, 930], [57.5, 1010, 700]])
    }
  }
  private leave55() {
    let c = 0
    const spots = [[300, 570], [470, 660], [600, 560], [1010, 570], [1150, 680], [1310, 580], [390, 780], [1200, 790], [220, 690], [1390, 700]]
    for (const p of this.people) {
      if (p.role === 'crowd' && p.eager < 0.42) { const s = spots[c++ % spots.length], a = p.lag * 41, r = 20 + hash(p.id, 34) * 66; p.way = path(p.x, p.y, s[0] + Math.cos(a) * r * 1.25, s[1] + Math.sin(a) * r * 0.5, 0.6 + p.lag * 6, 62 + p.lag * 30) }
      if (p.role === 'player' || p.role === 'ref') { const i = p.id % 11, s = spots[(i * 3) % spots.length]; p.way = way([[0.8, 260 + i * 108, 520 + (i % 3) * 60], [6 + (i % 4), s[0] + 24 - (i % 2) * 52, s[1] + 16]]) }
      if (p.role === 'camera') p.way = way([[0, 1100, 640], [0.1, 1100, 640]])
    }
  }

  /** The hour shown on the recorder: after the part everyone studies, the hours go by quickly. */
  static clock(T: number, t: number) { return t <= T ? t : T + (HOURS - T) * ease((t - T) / LAPSE) }

  score(t: number): [number, number] {
    const s: [number, number] = [0, 0]
    for (const p of this.play?.points ?? []) if (t >= p.t + 0.12) s[p.side] += p.n
    return s
  }
  gameClock(t: number) {
    if (!this.game) return '12:00'
    const s = Math.ceil(720 - Math.max(0, t - 2.6))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }
  ballXY(t: number): [number, number] { if (!this.game) return [800, 600]; const [u, v, h] = this.game.ball(t); const [x, y] = A.at(u, v, h); return [x, y] }

  /** centre and size of what the broadcast camera takes in */
  cam(t: number): [number, number, number] {
    if (this.game) { let x = 0; for (let i = -3; i <= 3; i++) x += this.ballXY(clamp(t + i * 0.5, 0, this.T))[0]; return [800 + (x / 7 - 800) * 0.05, 442, 1.03] }
    if (this.n === 45) {
      const q = ease((t - 23.5) / 5.5) - ease((t - 44) / 5.5), d = ease((t - 50) / 0.9)
      const z = Math.exp(lerp(0, Math.log(2.7), q))
      return [lerp(800, 1046, q) + Math.sin(t * 0.9) * 2 * q, lerp(450, 288, q) + Math.sin(t * 1.3) * 1.4 * q + d * 9, z]
    }
    return [800, 450, 1]
  }
  /** The picture is the interview, not the hall. */
  close(t: number) { return this.n === 44 && t >= CUT[0] && t < CUT[1] }

  // ---- what each one of them does
  poses(t: number) {
    if (t === this.seen) return
    this.seen = t
    const n = this.n, bx = this.game ? this.ballXY(t) : null
    const late = t - this.T
    for (const p of this.people) {
      const P = p.P
      P.x = p.x; P.y = p.y; P.m = A.footM(p.y); P.sit = true; P.up = 0; P.arm = 'lap'; P.amt = 0; P.lx = 0; P.ly = 0.45; P.mouth = 0; P.f = 0; P.run = 0; P.jump = 0; P.crouch = 0; P.hx = 0; P.hy = 0; P.ph = 0; P.card = null; P.show = true; P.beat = t + p.lag * 9
      P.lean = Math.sin(t * 0.5 + p.lag * 40) * 0.014
      P.tone = p.row < 0 ? 3 : p.row < 3 ? 0 : p.row < 5 ? 1 : 2
      p.floor = false
      if (p.role === 'crowd') this.crowd(p, P, t, bx, late)
      else if (p.role === 'player' || p.role === 'ref') this.team(p, P, t, bx, late)
      else if (p.role === 'otto' || p.role === 'ruy') this.talkers(p, P, t, bx)
      else if (p.role === 'medic') { P.show = n === 44; const i = p.id % 4; tread(P, way([[7 + i, 1180 + i * 40, 505], [12 + i, [360, 610, 1000, 1240][i], [600, 700, 590, 690][i]]]), t); if (t > 12 + i) { P.arm = 'hand'; P.hx = 0.42; P.hy = -0.02; P.lx = 0.8 } if (t < 7 + i) P.show = false }
      else if (p.role === 'press') { P.show = n === 44; if (P.show) { tread(P, way([[27, 760, 520], [31, 925, 478], [33, 925, 420]]), t); if (t < 27) P.show = t > 22; P.arm = 'mic'; P.hx = 0.2; P.hy = 0 } }
      else if (p.role === 'camera') { P.show = (n === 45 && t > 50.6) || n === 55; if (p.way) tread(P, p.way, t); if (n === 55) { P.arm = 'head'; P.lx = Math.sin(t * 0.3) } }
    }
    this.pair(t, late)
    for (const p of this.people) p.key = p.P.sit && !p.floor ? p.P.y + 8 : p.P.y
  }

  private crowd(p: Per, P: Pose, t: number, bx: [number, number] | null, late: number) {
    const n = this.n, h = p.lag
    // the eyes are on the ball; now and then on a neighbour, never on the way in
    if (bx) {
      const turn = (Math.floor((t + h * 11) / 5.3) + p.id) % 9 === 0
      P.lx = turn ? (p.x > A.DOOR.x ? 0.75 : -0.75) : clamp((bx[0] - p.x) / 330, -1, 1)
      P.ly = turn ? 0 : 0.5
      for (const r of REACT[n] ?? []) {
        if (p.eager > r.k) continue
        const a = t - r.t - h * 0.55
        if (a < 0 || a > r.d + 0.8) continue
        const e = ease(a / 0.35) * ease((r.d + 0.8 - a) / 0.7)
        if (e > P.amt) { P.arm = r.arm; P.amt = e; P.up = r.up * (h < 0.8 ? 1 : 0.4) * e; P.mouth = r.mouth * e }
      }
      if (n === 27 && P.amt < 0.1 && h < 0.3) { P.arm = 'cross'; P.amt = 1 }
      return
    }
    if (n === 44) {
      P.lx = Math.sin(t * 0.35 + h * 20) > 0 ? 0.8 : -0.8; P.ly = 0.1; P.mouth = Math.sin(t * 5 + h * 50) > 0.55 ? 0.5 : 0
      if (p.eager < 0.26) { P.arm = 'head'; P.amt = 1; P.ly = 0.9; P.lx *= 0.2; P.mouth = 0 }
      else if (p.eager < 0.42) { P.arm = 'open'; P.amt = 0.5 + 0.5 * Math.sin(t * 1.3 + h * 20) }
      if (h > 0.8) P.up = 1
      return
    }
    if (n === 45 || n === 55) {
      P.lx = Math.sin(t * 0.3 + h * 20) * 0.9; P.ly = 0.3
      const w = p.way
      if (w && t > w.k[0][0] - 0.8) {
        const end = w.k[w.k.length - 1]
        // the hours: people sit down where they are, and after a while on the seats again
        if (late > 0) {
          const back = 8 + h * 30, sit = 0.5 + p.eager * 9
          if (late > back && h < 0.6) { P.lx = 0; P.ly = 0.9; if (late < back + 0.5) { P.x = lerp(end[1], p.x, (late - back) * 2); P.y = lerp(end[2], p.y, (late - back) * 2); P.sit = false; P.m = A.footM(P.y) } return }
          P.x = end[1]; P.y = end[2]; P.m = A.footM(P.y); P.tone = 3
          if (late > sit) { P.sit = true; p.floor = true; P.ly = 0.8; P.lx = Math.sin(h * 30) * 0.5 } else { P.sit = false; P.arm = 'run'; P.amt = 1 }
          return
        }
        if (t < w.k[0][0]) { P.up = ease((t - w.k[0][0] + 0.8) / 0.7); return }
        const go = tread(P, w, t)
        P.tone = P.y > 470 ? 3 : P.y > 330 ? 2 : 1
        if (go) return
        if (p.eager === 2) { // at the door
          const q = Math.sin(t * 2.1 + (p.id % 3) * 0.4)
          P.f = P.x < A.DOOR.x ? 0.5 : -0.5
          P.arm = 'push'; P.amt = t > 21.5 ? 1 : 0; P.lean = P.f * (0.05 + 0.06 * Math.max(0, q)); P.crouch = 0.5; P.lx = P.f; P.ly = -0.1
          return
        }
        const k = Math.floor(p.eager * 40) % 5
        P.arm = (['open', 'cross', 'run', 'head', 'run'] as Arm[])[k]; P.amt = k === 0 ? 0.5 + 0.5 * Math.sin(t * 1.7 + h * 30) : 1
        P.lx = Math.sin(h * 90); P.mouth = k === 0 && Math.sin(t * 6 + h * 9) > 0.3 ? 0.6 : 0
        if (n === 55 && k !== 0) { if (h < 0.55) { P.sit = true; p.floor = true; P.arm = 'lap'; P.amt = 0 } if (h < 0.34 || k === 1) { P.arm = 'phone'; P.amt = 1; P.lx = 0.3 } }
        return
      }
      if (n === 55) {
        const o = OTHERS.findIndex((q) => Math.abs(q[0] - p.id / A.SEATS.length) < 0.0016)
        if (o >= 0 && late < 0) { const e = ease((t - 14 - o * 2) / 1); if (e > 0) { P.arm = 'sign'; P.amt = e; P.up = e; if (e > 0.6) P.card = OTHERS[o][this.L === 'en' ? 1 : 2]; P.lx = 0; P.ly = 0 } }
        else if (h < 0.6) { P.arm = 'phone'; P.amt = ease((t - 2 - h * 14) / 0.8); if (P.amt > 0.5) { P.lx = 0.25; P.ly = 0.6 } if (late > 3 + h * 8) P.amt = 0 }
        else if (h > 0.86) P.up = late < 4 ? 1 : 0
        if (late > 0) P.ly = 0.9
      } else if (h > 0.5) P.up = 1
      return
    }
    // 056 and after: nobody gets up any more
    const slow = n === 56 ? 0.45 : n === 57 ? 0.75 : 0.95
    P.ly = 0.95; P.lx = Math.sin(h * 40) * 0.35
    if (p.eager > slow) { P.ly = 0; P.lx = p.x < A.DOOR.x ? 0.7 : -0.7 }
    if (p.eager < 0.16) { P.arm = 'head'; P.amt = 1 }
    else if (p.eager < 0.34) { P.lean += 0.12 * (p.id % 2 ? 1 : -1); P.lx = p.id % 2 ? 0.6 : -0.6 }
  }

  private team(p: Per, P: Pose, t: number, bx: [number, number] | null, late: number) {
    P.sit = false; P.tone = 3
    const i = p.role === 'ref' ? 10 : this.players.indexOf(p)
    if (this.game && bx) {
      const G2 = this.game, [u, v] = G2.who(i, t), [vu, vv] = G2.speed(i, t)
      const [x, y, m] = A.at(u, v)
      const sp = Math.hypot(vu, vv)
      P.x = x; P.y = y; P.m = m
      P.run = sp < 0.35 ? 0 : clamp(sp / 5.4, 0.12, 1)
      const dir = clamp((bx[0] - x) / 70, -1, 1)
      P.f = sp > 1.1 ? clamp((vu / sp) * 1.4, -1, 1) * 0.92 : dir * 0.7
      P.ph = (G2.ph ??= G2.steps())[i][Math.min(G2.frames - 1, Math.floor(t * 30))]
      P.lx = dir; P.ly = clamp((bx[1] - (y - 1.8 * m)) / 200, -0.9, 0.5); P.arm = 'run'; P.amt = 1
      if (i === 10) { if (t < 2.4) { P.arm = 'hand'; P.hx = 0.2; P.hy = 0.5 * ease(t / 1); P.f = 0 } return }
      const a = G2.air(i, t), leg = G2.leg(t)
      P.jump = a.h
      if (a.k) { P.arm = a.k === 'shoot' ? 'shoot' : 'cheer'; P.amt = a.amt; if (a.h > 0.05) P.run = 0; P.f = dir * 0.6 || 0.3 }
      else if (leg.k === 'hold' && leg.p === i) { P.arm = 'drib'; P.f = Math.abs(P.f) < 0.3 ? (i < 5 ? 0.6 : -0.6) : P.f; const [, , h] = G2.ball(t); P.hx = Math.sign(P.f) * 0.34; P.hy = clamp(h + 0.06, 0.75, 1.1) - 1.55; P.ly = 0.1; P.crouch = 0.4 }
      else if (leg.k !== 'toss') { const def = (i < 5) !== (leg.p < 5); if (def && sp < 3.4) { P.arm = 'guard'; P.amt = 0.8; P.crouch = 0.7 } }
      else P.crouch = 0.5
      if (t < 2.7 && (i === 4 || i === 9)) { const q = clamp((t - 1.55) / 0.8); P.jump = 0.75 * 4 * q * (1 - q); P.arm = 'cheer'; P.amt = ease((t - 1.3) / 0.4) * ease((2.7 - t) / 0.3); P.f = i === 4 ? 0.6 : -0.6 }
      return
    }
    if (this.n === 44) { // standing about, where they stopped
      const k = i * 1.9
      P.x = 250 + i * 110 + Math.sin(t * 0.13 + k) * 22; P.y = 540 + ((i * 97) % 220) + Math.cos(t * 0.11 + k) * 8; P.m = A.footM(P.y)
      P.lx = Math.sin(t * 0.4 + k * 3); P.f = P.lx * 0.4; P.ly = i % 3 ? 0.1 : 0.9
      P.arm = i % 3 === 0 ? 'head' : i % 3 === 1 ? 'open' : 'run'; P.amt = i % 3 === 1 ? 0.4 + 0.4 * Math.sin(t * 0.9 + k) : 1
      if (i % 5 === 2) { P.sit = true; p.floor = true; P.arm = 'head'; P.amt = 1; P.ly = 0.9 }
      return
    }
    if (p.way) {
      if (!tread(P, p.way, t)) { P.lx = Math.sin(i * 7); P.arm = i % 3 ? 'cross' : 'open'; P.amt = i % 3 ? 1 : 0.6; if (late > 2 + i * 0.6 || (this.n === 55 && i % 2 === 0 && t > 14)) { P.sit = true; p.floor = true; P.arm = 'lap'; P.amt = 0; P.ly = 0.7 } }
      return
    }
    // 056 and after: on the bench, or on the floor
    P.x = 806 + i * 30; P.y = 462; P.m = 42; P.sit = true; P.tone = 3; P.ly = 0.95; P.arm = i % 3 ? 'lap' : 'head'; P.amt = i % 3 ? 0 : 1
    if (i === 10) { P.x = 770; P.y = 470; p.floor = false }
  }

  private talkers(p: Per, P: Pose, t: number, bx: [number, number] | null) {
    const o = p.role === 'otto'
    P.tone = 3; P.m = 42; P.arm = 'lap'
    P.lx = bx ? clamp((bx[0] - p.x) / 300, -1, 1) : o ? 0.7 : -0.7; P.ly = 0.1
    if (this.n === 27 && t > 31 && t < 42) { P.lx = o ? 0.9 : -0.9; P.mouth = Math.sin(t * 9) > 0 ? 0.5 : 0 }
    if (this.n === 45 && p.way && t > 40) { P.sit = false; if (!tread(P, p.way, t)) { P.lx = 0; P.arm = 'open'; P.amt = 0.6 } }
    if (this.n >= 55) { P.ly = 0.95; P.lx = 0; P.arm = 'head'; P.amt = o ? 1 : 0 }
  }

  /** Mother and daughter. In every showing they begin apart. */
  private pair(t: number, late: number) {
    const n = this.n, N = this.nora.P, D = this.lia.P, m = TIMES[n]
    const d = A.DOOR
    N.tone = D.tone = 3
    N.lx = 0; N.ly = 0.4
    const out = m.appear + (n >= 45 ? 1.3 : 2.2)
    const row = NORA.y + 6
    const seat = (P: Pose, s: A.Seat, up = 0) => { P.sit = true; P.x = s.x; P.y = s.y; P.m = A.footM(s.y); P.up = up; P.run = 0; P.f = 0; P.arm = 'lap'; P.amt = 0 }
    const inside: Way['k'] = [[m.appear, d.x + 14, d.y - 36], [out, d.x - 6, d.y + 2]]
    const watch = (P: Pose, me: A.Seat) => { const b = this.game ? this.ballXY(t) : null; P.lx = b ? clamp((b[0] - me.x) / 330, -1, 1) : 0; P.ly = 0.5; for (const r of REACT[n] ?? []) if (r.arm === 'cheer' || r.arm === 'clap') { const a = t - r.t - 0.2, e = a > 0 && a < r.d + 0.6 ? ease(a / 0.35) * ease((r.d + 0.6 - a) / 0.6) : 0; if (e > 0.02) { P.arm = r.arm; P.amt = e; P.up = r.up * e; P.mouth = r.mouth * e } } }
    D.show = t >= m.appear
    if (n <= 15) {
      const sit = m.meet
      watch(N, NORA)
      const early = n === 15 ? ease((t - 20) / 0.4) * ease((out + 0.8 - t) / 0.3) : 0
      if (early > 0.4) { N.lx = 0.95; N.ly = -0.25; N.arm = 'lap'; N.amt = 0; N.up = 0 }
      if (t > out + (n === 15 ? 0 : 2.2) && t < sit + 3) { N.lx = 0.95; N.ly = t < sit - 1.6 ? -0.2 : 0.1; N.mouth = 0; if (t < sit - 1.8) { N.arm = 'wave'; N.amt = ease((t - out - 0.4) / 0.4) * ease((sit - 1.8 - t) / 0.4) } }
      const w = way([...inside, [sit - 4.6, 925, 314], [sit - 2.4, 925, row], [sit - 0.6, LIA.x + 2, row]])
      if (t < sit - 0.35) { tread(D, w, t); D.arm = 'cup'; D.amt = 1 }
      else {
        seat(D, LIA); watch(D, LIA)
        if (t < sit + 4) { D.lx = -0.9; D.ly = 0; D.arm = 'cup'; D.amt = 1; D.f = -0.01; D.mouth = t > sit + 0.6 && Math.sin(t * 8) > 0 ? 0.5 : 0; N.mouth = t > sit + 1.8 ? 0.4 : 0; if (t > sit + 1.2) { N.arm = 'cup'; N.amt = 1 } }
        else if (D.arm === 'lap') { D.arm = 'cup'; D.amt = 1; N.arm = N.amt > 0.1 ? N.arm : 'cup'; N.amt = Math.max(N.amt, N.arm === 'cup' ? 1 : N.amt) }
        D.up = Math.max(D.up, 1 - ease((t - sit + 0.35) / 0.5))
      }
      return
    }
    // from 027 on she goes to meet her
    const spot = ({ 27: [925, 356], 44: [925, 330], 45: [944, 318], 55: [987, 316], 56: [1012, 316], 57: [0, 0], 58: [0, 0] } as Record<number, [number, number]>)[n]
    if (n >= 57) {
      const w = way([...inside, [12.4, 925, 314], [14.2, 925, row], [15.7, LIA.x + 2, row]])
      N.ly = 0.95; N.lx = 0
      if (t > 14.6) { N.lx = 0.5; N.ly = 0.5 }
      if (t < 15.8) tread(D, w, t)
      else { seat(D, LIA); D.up = 1 - ease((t - 15.8) / 0.5); D.lx = -0.8; D.ly = 0.5; const q = ease((t - 17) / 1.6); N.lean = 0.16 * q; D.lean = -0.08 * q; N.lx = lerp(0.5, 0.3, q); D.arm = 'hand'; D.hx = -0.3; D.hy = -0.2; D.amt = q; if (q > 0.9) { N.ly = 0.95; D.ly = 0.8 } }
      return
    }
    const run = n >= 45 ? 1 : 0
    const rise = { 27: 25, 44: 19, 45: 13.2, 55: 4.6, 56: 2.4 }[n] as number
    const M = m.meet
    const tN = way([[rise, NORA.x, row], [lerp(rise, M, n === 27 ? 0.68 : 0.42), 925 - (n === 27 ? 0 : 2), row], ...(n === 27 ? [] : [[lerp(rise, M, spot[0] > 925 ? 0.78 : 0.96), 925, 316] as [number, number, number]]), [M - 0.1, spot[0] - (spot[0] > 925 ? 9 : 0), spot[1] + (n === 27 ? 24 : 0)]])
    const tD = way([...inside.map((k) => [k[0], k[1], k[2]] as [number, number, number]), ...(spot[0] > 925 ? [] : [[lerp(out, M, 0.74), 925, 314] as [number, number, number]]), [M, spot[0] + (spot[0] > 925 ? 9 : 0), spot[1]]])
    if (t < rise - 0.7) { if (n === 27) { watch(N, NORA); if (t > 17) { N.lx = 0.95; N.ly = -0.2; N.amt = 0 } } else { N.lx = 0.95; N.ly = -0.2 } }
    else if (t < rise) { N.up = ease((t - rise + 0.7) / 0.6); N.lx = 0.95; N.ly = -0.2 }
    else if (t < M) { tread(N, tN, t); if (t > M - 1) { N.arm = 'open'; N.amt = ease((t - M + 1) / 0.5) } }
    if (t < M) { tread(D, tD, t); D.arm = run ? 'run' : 'cup'; if (t > M - 0.6) { D.arm = 'open'; D.amt = ease((t - M + 0.6) / 0.4) } }
    const hug = (until: number) => {
      const e = ease((t - M) / 0.5) * ease((until - t) / 0.6), on = ease((t - M) / 0.5)
      tread(N, tN, 999); tread(D, tD, 999)
      N.f = 0.5; D.f = -0.5; N.lx = 0.9; D.lx = -0.9; N.ly = D.ly = 0.55
      N.arm = D.arm = 'hug'; N.amt = D.amt = e
      if (spot[0] <= 925) { N.x = lerp(spot[0], spot[0] - 9, on); D.x = lerp(spot[0], spot[0] + 9, on); N.y = lerp(tN.k[tN.k.length - 1][2], spot[1] + 4, on); D.y = lerp(spot[1], spot[1] + 4, on) }
      N.lean = 0.05 * e; D.lean = -0.05 * e
    }
    const hand = () => { N.arm = 'hand'; N.hx = 0.3; N.hy = -0.42; N.amt = 1; D.arm = 'hand'; D.hx = -0.3; D.hy = -0.42; D.amt = 1 }
    if (t < M) return
    if (n === 27 || n === 44 || n === 56) {
      const go = M + (n === 56 ? 7 : 3), S = go + 4.4
      if (t < go) return hug(go)
      const ys = spot[1] + 4
      const a = way([[go, N.x = spot[0] - 9, ys], ...(spot[0] > 930 ? [[go + 1.6, 925, 316] as [number, number, number]] : []), [S - 2, 925, row], [S, NORA.x, row]])
      const b = way([[go, spot[0] + 9, ys], ...(spot[0] > 930 ? [[go + 1.9, 925, 316] as [number, number, number]] : []), [S - 1.6, 925, row], [S, LIA.x, row]])
      if (t < S) { tread(N, a, t); tread(D, b, t); return }
      seat(N, NORA); seat(D, LIA)
      N.up = D.up = 1 - ease((t - S) / 0.5)
      if (n === 27) { watch(N, NORA); watch(D, LIA); if (Math.sin(t * 0.8) > 0.2) { N.lx = 0.9; D.lx = -0.9; N.ly = D.ly = 0.1 } }
      else { const q = ease((t - S - 0.6) / 1.5); N.lx = 0.6; D.lx = -0.6; N.ly = D.ly = 0.6; N.lean = 0.12 * q; D.lean = -0.06 * q; D.arm = 'hand'; D.hx = -0.3; D.hy = -0.2; D.amt = q }
      return
    }
    if (n === 45) {
      if (t < 22.4) return hug(22.4)
      const a = way([[22.4, 935, 318], [26, 1026, 322]]), b = way([[22.4, 953, 318], [26, 1046, 322]])
      const go = tread(N, a, t); tread(D, b, t)
      if (go) { hand(); return }
      const q = Math.sin(t * 2.1)
      N.f = 0.5; D.f = 0.4; N.lx = 0.8; D.lx = t > 34 && t < 39 ? -0.9 : 0.6; N.ly = -0.1; D.ly = -0.1; D.arm = 'push'; D.amt = 1; D.lean = 0.04 + 0.05 * Math.max(0, q); D.crouch = 0.4
      N.arm = 'hand'; N.hx = 0.32; N.hy = -0.3; N.amt = 1
      if (t > 41) { D.arm = 'hug'; D.f = -0.5; D.lx = -0.9; D.ly = 0.6; D.lean = 0; N.arm = 'hug'; N.lx = 0.9; N.ly = 0.6; N.x = 1030; D.x = 1046 }
      return
    }
    // 055: down to the middle of the floor, and the cards
    if (t < 13.4) return hug(13.4)
    const a = way([[13.4, 978, 316], [14.6, 921, 316], [17.6, 921, 474], [22.8, 786, 672]]), b = way([[13.4, 996, 316], [15, 934, 316], [18, 934, 474], [22.8, 834, 668]])
    const go = tread(N, a, t); tread(D, b, t)
    if (go) { if (t > 15 && t < 21.4) hand(); return }
    N.f = D.f = 0; N.lx = N.ly = 0; D.lx = -0.5; D.ly = 0
    if (late < 1.2) {
      let i = 0
      while (i < 5 && t >= CARDS.at[i + 1]) i++
      const from = CARDS.at[i], to = i < 5 ? CARDS.at[i + 1] : this.T + 0.6
      const e = ease((t - from) / 0.5) * ease((to - t) / 0.45)
      N.arm = 'sign'; N.amt = t < from ? 0 : e
      if (t >= from && e > 0.25) N.card = CARDS[this.L][i]
      D.arm = 'hand'; D.hx = -0.34; D.hy = -0.06; D.amt = 1
      return
    }
    const q = ease((late - 1.2) / 0.8)
    N.sit = D.sit = true; this.nora.floor = this.lia.floor = true
    N.x = lerp(786, 792, q); D.x = lerp(834, 818, q)
    N.up = D.up = 1 - q; N.lean = 0.1 * q; D.lean = -0.07 * q; N.lx = 0.4; D.lx = -0.5; N.ly = D.ly = 0.75
    D.arm = 'hand'; D.hx = -0.3; D.hy = -0.16; D.amt = q
  }

  // ---- the picture
  /** g already takes in the whole frame, 1600 by 900; px is how many real pixels a unit has. */
  draw(g: G, t: number, px: number) {
    if (this.close(t)) return close(g, this, t, px)
    const [cx, cy, z] = this.cam(t)
    g.save()
    g.translate(800, 450); g.scale(z, z); g.translate(-cx, -cy)
    // to a quarter of a pixel, so that the hall kept from the frame before is exactly the hall of this one
    const m0 = g.getTransform(); m0.e = Math.round(m0.e * 4) / 4; m0.f = Math.round(m0.f * 4) / 4; g.setTransform(m0)
    px *= z
    this.hall(g)
    this.poses(t)
    const n = this.n, m = TIMES[n]
    const gone = n === 45 ? ease((t - 6) / 14) * 0.8 : n === 55 ? 0.6 : 0
    const s = this.score(t)
    const quiet = { 1: 0, 2: 0.2, 15: 0.9, 27: 0.8 }[n] ?? 1
    A.cube(g, this.L, s[0], s[1], this.gameClock(t), quiet, this.game ? 'game' : 'off')
    // the way in shuts behind the last one to come through
    const open = clamp(1 - ease((t - m.appear - 2.9) / 0.9), 0, 1)
    const push = n === 45 && t > 21.5 && t < 60 ? Math.max(0, Math.sin(t * 2.1)) : 0
    this.order.sort((a, b) => a.key - b.key || a.id - b.id)
    let r = 0, ball = !this.game, tab = false, ben = false, h0 = false, doorDone = false
    const b = this.game?.ball(t), [bxx, byy, bm] = b ? A.at(...b) : [0, 0, 0]
    const bkey = b ? A.at(b[0], b[1])[1] + 3 : 0
    const hoopKey = A.at(0, A.HOOPV)[1]
    const near = (tt: number[]) => { let k = 0; for (const q of tt) if (t > q && t < q + 0.7) k = Math.max(k, 1 - (t - q) / 0.7); return k }
    const sw = this.play ? [0, 1].map((sd) => near(this.play!.points.filter((p) => (p.side ? 0 : 1) === sd).map((p) => p.t))) : [0, 0]
    const sk = this.play ? near(this.play.rims) * Math.sin(t * 40) * 1.6 : 0
    const upTo = (k: number) => {
      while (r < A.ROWS.length && A.ROWS[r] + 1 <= k) { A.seats(g, r); r++; if (r === 7) this.coat(g, t) }
      if (!doorDone && k > A.DOOR.y - 37) { doorDone = true; A.door(g, open, push) }
      if (!ben && k > 460) { ben = true; A.bench(g) }
      if (!tab && k > 456) { tab = true; A.table(g) }
      if (!h0 && k > hoopKey) {
        h0 = true
        for (const sd of [0, 1] as const) { A.hoop(g, sd, sk); A.net(g, sd, sw[sd], sk, false) }
        // a ball that is up at the ring goes behind the front of the net
        if (!ball && b![2] > 2.3 && Math.abs(bkey - hoopKey) < 14) { ball = true; this.ball(g, bxx, byy, bm, b!, t) }
        for (const sd of [0, 1] as const) A.net(g, sd, sw[sd], sk, true)
      }
      if (!ball && k > bkey) { ball = true; this.ball(g, bxx, byy, bm, b!, t) }
    }
    const wx = 800 / z + 40, wy = 450 / z + 90
    for (const p of this.order) {
      upTo(p.key)
      const P = p.P
      if (!P.show || Math.abs(P.x - cx) > wx || P.y < cy - wy || P.y > cy + wy + 80) continue
      if (P.y < A.DOOR.y && p.role === 'lia') { g.save(); g.beginPath(); g.rect(A.DOOR.x - 46, A.DOOR.top, 92, A.DOOR.y - A.DOOR.top + 30); g.clip(); onFeet(g, p.look, { ...P, tone: 1, m: P.m * 0.9 }, px); g.restore(); continue }
      if (P.sit) seated(g, p.look, P, px, p.floor)
      else onFeet(g, p.look, P, px)
      if ((p.role === 'otto' || p.role === 'ruy') && P.sit) phones(g, P)
    }
    upTo(2000)
    if (n === 55 && t > this.T + 1.2) this.left(g, px)
    A.near(g, t, gone)
    const v = g.createRadialGradient(800, 480, 420, 800, 450, 1010)
    v.addColorStop(0, 'rgb(4 6 18 / 0)'); v.addColorStop(1, 'rgb(4 6 18 / 0.55)')
    if (z < 1.4) { g.fillStyle = v; g.fillRect(-60, -60, 1720, 1020) }
    g.restore()
    if (this.game) A.bug(g, this.L, s[0], s[1], `${this.L === 'en' ? '1st' : '1º'} ${this.gameClock(t)}`)
  }
  private ball(g: G, x: number, y: number, m: number, b: [number, number, number], t: number) {
    const [fx, fy] = A.at(b[0], b[1])
    g.fillStyle = `rgb(8 10 24 / ${clamp(0.3 - b[2] * 0.06, 0.06, 0.3)})`
    g.beginPath(); g.ellipse(fx, fy, 0.15 * m, 0.05 * m, 0, 0, 7); g.fill()
    const r = 0.155 * m
    g.fillStyle = '#e2662b'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill()
    g.fillStyle = 'rgb(255 214 170 / 0.5)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.42, 0, 7); g.fill()
    g.strokeStyle = '#7a2d10'; g.lineWidth = r * 0.16
    g.save(); g.translate(x, y); g.rotate(t * 5 + b[0]); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke(); g.restore()
  }
  /** Her coat, on the seat she is keeping. */
  private coat(g: G, t: number) {
    const m = TIMES[this.n], n = this.n
    const until = n <= 2 ? m.meet - 1.4 : n === 15 ? 26 : 999
    if (t > until) return
    const { x, y } = LIA
    g.fillStyle = '#c87f2a'; g.beginPath(); g.moveTo(x - 13, y - 20); g.quadraticCurveTo(x, y - 27, x + 13, y - 20); g.lineTo(x + 15, y + 6); g.quadraticCurveTo(x, y + 11, x - 15, y + 6); g.fill()
    g.fillStyle = '#9c5c18'; g.beginPath(); g.moveTo(x - 4, y - 23); g.lineTo(x + 1, y + 7); g.lineTo(x + 4, y + 7); g.lineTo(x + 3, y - 23); g.fill()
    g.fillStyle = '#e09a42'; g.beginPath(); g.ellipse(x, y - 21, 9, 3.4, 0, 0, 7); g.fill()
  }
  /** The cards on the floor in front of them. */
  private left(g: G, _px: number) {
    for (let i = 0; i < 6; i++) { g.save(); g.translate(752 + i * 21, 694 + (i % 2) * 9); g.transform(1, 0, -0.4 + hash(i, 70) * 0.3, 0.45, 0, 0); g.rotate((hash(i, 71) - 0.5) * 0.5); g.fillStyle = i % 2 ? '#fbf6e9' : '#ece5d2'; g.fillRect(-20, -14, 40, 28); g.restore() }
  }
  /** What never moves is painted once for each size of the picture. */
  private hall(g: G) {
    const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height
    const key = [m.a, m.e, m.f, W, H].join()
    if (key !== this.bgKey) {
      this.bg ??= document.createElement('canvas')
      if (this.bg.width !== W) this.bg.width = W
      if (this.bg.height !== H) this.bg.height = H
      const b = this.bg.getContext('2d', { alpha: false })!
      b.setTransform(m)
      A.hall(b, this.L)
      this.bgKey = key
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bg!, 0, 0); g.restore()
  }

  // ---- pointing at things
  /** From the frame to the hall, through the broadcast camera. */
  world(x: number, y: number, t: number): [number, number] { const [cx, cy, z] = this.cam(t); return [(x - 800) / z + cx, (y - 450) / z + cy] }
  frame(x: number, y: number, t: number): [number, number] { const [cx, cy, z] = this.cam(t); return [(x - cx) * z + 800, (y - cy) * z + 450] }
  /** Everything under the finger, the nearest to us first. slack: how far a finger misses, in units of the frame. */
  hits(fx: number, fy: number, t: number, slack: number): Hit[] {
    if (this.close(t)) return closeHit(this, fx, fy)
    const o: Hit[] = []
    if (this.game && fx > 60 && fx < 460 && fy > 800) o.push({ k: 'score' })
    const [x, y] = this.world(fx, fy, t), sl = slack / this.cam(t)[2]
    this.poses(t)
    if (this.game) {
      const [bx, by] = this.ballXY(t)
      if (Math.hypot(bx - x, by - y) < 10 + sl * 1.3) o.push({ k: 'ball' })
      if (x > 640 && x < 960 && y < 90) o.push({ k: 'score' })
    }
    const near: [number, Hit][] = []
    for (const p of this.people) {
      const P = p.P
      if (!P.show) continue
      if (P.card !== null && P.amt > 0.5) { const w = P.m * 0.7, top = P.y - (P.sit ? 0.98 + 0.4 : 1.87) * P.m; if (Math.abs(x - P.x) < w + sl && y < top + sl && y > top - P.m - sl) near.push([-1, p.role === 'nora' ? { k: 'card', i: this.cardAt(t) } : { k: 'per', p }]) }
      const cyy = P.sit ? P.y - (0.42 + P.up * 0.4) * P.m : P.y - (0.9 + P.jump) * P.m, hh = (P.sit ? 0.5 : 0.95) * P.m, hw = 0.27 * P.m
      const dx = Math.max(0, Math.abs(x - P.x) - hw), dy = Math.max(0, Math.abs(y - cyy) - hh)
      const d = Math.hypot(dx, dy)
      if (d < sl) near.push([d + Math.abs(x - P.x) * 0.2 - p.key * 0.004, { k: 'per', p }])
    }
    near.sort((a, b) => a[0] - b[0])
    o.push(...near.map((q) => q[1]))
    if (Math.abs(x - A.DOOR.x) < 50 && y > A.DOOR.top - 26 && y < A.DOOR.y + 6) o.push({ k: 'door' })
    return o
  }
  cardAt(t: number) { if (this.n !== 55 || t < CARDS.at[0] || t > this.T) return -1; let i = 0; while (i < 5 && t >= CARDS.at[i + 1]) i++; const to = i < 5 ? CARDS.at[i + 1] : this.T + 0.6; return t > CARDS.at[i] + 0.35 && t < to - 0.3 ? i : -1 }
  /** Where to put the circle round somebody, in the frame. */
  ringOf(h: Hit, t: number): [number, number, number] {
    if (h.k === 'score') return [250, 835, 120]
    if (h.k === 'ball') { const [x, y] = this.frame(...this.ballXY(t), t); return [x, y, 26] }
    if (h.k === 'door') { const [x, y] = this.frame(A.DOOR.x, 256, t); return [x, y, 62 * this.cam(t)[2]] }
    const P = h.k === 'card' ? this.nora.P : h.p.P
    if (this.close(t)) return [h.k === 'per' && h.p.role === 'lia' ? 1080 : 660, 420, 210]
    const z = this.cam(t)[2]
    if (h.k === 'card') { const [x, y] = this.frame(P.x, P.y - 2.3 * P.m, t); return [x, y, 48 * z] }
    const [x, y] = this.frame(P.x, P.sit ? P.y - (0.5 + P.up * 0.4) * P.m : P.y - (0.95 + P.jump) * P.m, t)
    return [x, y, (P.sit ? 0.62 : 1.02) * P.m * z]
  }
  /** The same person, the same second: is it the same thing? */
  sign(id: number, t: number): string { this.poses(t); const P = this.people[id].P; return `${P.show ? 1 : 0}|${P.sit ? 1 : 0}|${P.amt > 0.45 ? P.arm : '-'}|${P.up > 0.5 ? 1 : 0}|${Math.round(P.x / 34)}|${Math.round(P.y / 34)}` }
}
const phones = (g: G, P: Pose) => {
  const x = P.x, y = P.y - 0.79 * P.m
  g.strokeStyle = '#15192a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8.6, Math.PI * 1.02, Math.PI * 1.98); g.stroke()
  g.fillStyle = '#15192a'; g.fillRect(x - 10.5, y - 3, 4.4, 7); g.fillRect(x + 6, y - 3, 4.4, 7)
}
