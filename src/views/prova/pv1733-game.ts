// SCP-1733: the game itself. A few possessions written by hand, then ten players run them once, before anybody watches;
// what is kept is where everyone was in each of the thirty frames of a second. From then on time has no direction.
import { clamp, ease, hash, lerp } from './pv1733-folk'
import { HOOP, HOOPV, LONG, WIDE } from './pv1733-arena'

export const FPS = 30
export interface Leg { a: number; b: number; k: 'toss' | 'hold' | 'pass' | 'shot' | 'drop' | 'rim' | 'swat'; p: number; q: number; s: 0 | 1 }
/** 0 to 4 play for the home side and attack to the right; 5 to 9 play for the Kites. */
export interface Play { legs: Leg[]; jumps: { t: number; p: number; h: number; k: 'shoot' | 'block' }[]; points: { t: number; side: 0 | 1; n: number }[]; made: number[]; rims: number[]; blocks: number[] }

interface Pos { p0: number; t0: number; chain: [number, number][]; shot: [t: number, how: 'in' | 'rim' | 'swat', next: number, nextT: number]; early?: number }
/** One attack: who has the ball from when, and how it ends. */
function run(out: Play, s: 0 | 1, o: Pos) {
  let who = o.p0, a = o.t0
  for (const [t, to] of o.chain) {
    out.legs.push({ a, b: t, k: 'hold', p: who, q: who, s }, { a: t, b: t + 0.5, k: 'pass', p: who, q: to, s })
    who = to; a = t + 0.5
  }
  const [t, how, next, nt] = o.shot
  const go = t - 1.1
  out.legs.push({ a, b: go, k: 'hold', p: who, q: who, s })
  out.jumps.push({ t: go, p: who, h: 0.5, k: 'shoot' })
  const mark = (who + 5) % 10
  if (how === 'swat') {
    out.jumps.push({ t: go - (o.early ?? 0.8), p: mark, h: 0.95, k: 'block' })
    out.legs.push({ a: go, b: go + 0.22, k: 'shot', p: who, q: mark, s }, { a: go + 0.22, b: nt, k: 'swat', p: mark, q: next, s })
    out.blocks.push(go + 0.22)
  } else {
    out.jumps.push({ t: go + 0.12, p: mark, h: 0.42, k: 'block' })
    out.legs.push({ a: go, b: t, k: 'shot', p: who, q: who, s }, { a: t, b: nt, k: how === 'in' ? 'drop' : 'rim', p: who, q: next, s })
    if (how === 'in') { out.made.push(t); out.points.push({ t, side: s, n: 2 }) } else out.rims.push(t)
  }
}
const fresh = (): Play => ({ legs: [{ a: 0, b: 2.6, k: 'toss', p: 0, q: 0, s: 0 }], jumps: [], points: [], made: [], rims: [], blocks: [] })
export function plan(n: number): Play {
  const o = fresh()
  if (n === 1 || n === 2) {
    const one = n === 1
    run(o, 0, { p0: 0, t0: 2.6, chain: [[7, 2], [10.5, 3], [13.2, 1]], shot: one ? [17, 'in', 5, 18.8] : [17, 'rim', 9, 18.2] })
    run(o, 1, { p0: one ? 5 : 9, t0: one ? 18.8 : 18.2, chain: one ? [[25, 7]] : [[19.6, 5], [25, 7]], shot: one ? [29.8, 'rim', 4, 31] : [29.8, 'in', 0, 31.4] })
    run(o, 0, { p0: one ? 4 : 0, t0: one ? 31 : 31.4, chain: one ? [[31.7, 0], [38, 1], [42, 3]] : [[38, 1], [42, 3]], shot: [48, 'in', 5, 50] })
    run(o, 1, { p0: 5, t0: 50, chain: [[54, 6]], shot: one ? [58.1, 'in', 0, 60.6] : [58.1, 'rim', 4, 59.6] })
  } else if (n === 15) {
    run(o, 0, { p0: 0, t0: 2.6, chain: [[7, 2], [10.5, 3], [13.2, 1]], shot: [17, 'swat', 5, 18.2] })
    run(o, 1, { p0: 5, t0: 18.2, chain: [[25, 7]], shot: [29.8, 'swat', 0, 31.2] })
    run(o, 0, { p0: 0, t0: 31.2, chain: [[36.5, 1], [41, 3]], shot: [46, 'swat', 5, 47.4], early: 1 })
    run(o, 1, { p0: 5, t0: 47.4, chain: [[52, 6]], shot: [57, 'swat', 0, 58.4], early: 1.1 })
  } else {
    // 027: the pass that is stolen at 22, and the run to the other side
    o.legs.push({ a: 2.6, b: 8, k: 'hold', p: 0, q: 0, s: 0 }, { a: 8, b: 8.5, k: 'pass', p: 0, q: 2, s: 0 }, { a: 8.5, b: 14, k: 'hold', p: 2, q: 2, s: 0 }, { a: 14, b: 14.5, k: 'pass', p: 2, q: 0, s: 0 }, { a: 14.5, b: 21.6, k: 'hold', p: 0, q: 0, s: 0 }, { a: 21.6, b: 22, k: 'pass', p: 0, q: 6, s: 0 })
    run(o, 1, { p0: 6, t0: 22, chain: [], shot: [27, 'in', 0, 28.8] })
    run(o, 0, { p0: 0, t0: 28.8, chain: [[36, 2], [41, 1]], shot: [46, 'rim', 8, 47.2] })
    run(o, 1, { p0: 8, t0: 47.2, chain: [[48, 5], [53, 7]], shot: [57.4, 'rim', 2, 58.6] })
  }
  o.legs.push({ a: o.legs[o.legs.length - 1].b, b: 99, k: 'hold', p: o.legs[o.legs.length - 1].q, q: 0, s: 0 })
  return o
}

const SPOT = [[9.4, 7.4], [6.5, 2.4], [6.9, 12.8], [3.1, 4.8], [2.5, 10.4]]
export class Game {
  play: Play
  /** kept once worked out */
  b?: number[]
  /** along, across: ten players and the referee, for every frame */
  private xy: Float32Array
  readonly frames: number
  /** How far through a step each one is, in every frame: the legs follow the floor, so they can walk backwards. */
  ph?: Float32Array[]
  constructor(readonly n: number, secs: number) {
    this.play = plan(n)
    this.frames = Math.ceil(secs * FPS) + 2
    this.xy = new Float32Array(this.frames * 22)
    this.bake()
  }
  leg(t: number): Leg {
    const l = this.play.legs
    for (let i = 0; i < l.length; i++) if (t < l[i].b) return l[i]
    return l[l.length - 1]
  }
  private bake() {
    const P = Array.from({ length: 11 }, (_, i) => {
      if (i === 10) return { u: LONG / 2, v: 6.4, vu: 0, vv: 0 }
      const home = i < 5, k = i % 5
      if (k === 4) return { u: LONG / 2 + (home ? -0.5 : 0.5), v: HOOPV, vu: 0, vv: 0 }
      const a = (home ? Math.PI : 0) + (k - 1.5) * 0.62
      return { u: LONG / 2 + Math.cos(a) * 2.6, v: HOOPV + Math.sin(a) * 2.9, vu: 0, vv: 0 }
    })
    const dt = 1 / FPS
    for (let f = 0; f < this.frames; f++) {
      const t = f * dt
      const leg = this.leg(t + 0.35)
      const off = leg.k === 'toss' ? -1 : leg.k === 'swat' || leg.k === 'rim' || leg.k === 'drop' ? (leg.q < 5 ? 0 : 1) : leg.p < 5 ? 0 : 1
      const s = off
      const steal = this.n === 27 && t > 22 && t < 27.4
      for (let i = 0; i < 11; i++) {
        const q = P[i]
        let tu = q.u, tv = q.v, top = 5.4
        if (leg.k === 'toss') { if (i < 10 && t > 2) { tu = q.u; tv = q.v } }
        else if (i === 10) { const b = this.spot(P, leg); tu = lerp(q.u, LONG / 2 + (b[0] - LONG / 2) * 0.62, 1); tv = 1.5; top = 4.6 }
        else {
          const mine = (i < 5 ? 0 : 1) === s, k = i % 5
          const from = (d: number) => (s ? d : LONG - d)
          const [d0, v0] = SPOT[k]
          const wob = 0.8
          const ou = from(d0 + Math.sin(t * 0.55 + k * 2.1) * wob), ov = v0 + Math.cos(t * 0.47 + k * 1.7) * wob
          if (mine) {
            tu = ou; tv = ov
            const holds = (leg.k === 'hold' && leg.p === i) || (leg.k === 'pass' && leg.q === i)
            if (holds) top = 4.9
            const j = this.play.jumps.find((q2) => q2.k === 'shoot' && q2.p === i && t > q2.t - 2.6 && t < q2.t + 0.6)
            if (j) { tu = from(steal ? 1.9 : 5.6 + (k % 2)); tv = HOOPV + (steal ? 0.5 : (v0 - HOOPV) * 0.62); top = steal ? 7.4 : 4 }
          } else {
            const m = P[(i + 5) % 10]
            const close = (leg.p % 5 === k && leg.p < 5 === (s === 0)) ? 0.1 : 0.3
            const hu = from(1.6)
            tu = lerp(m.u, hu, close) + from(0) * 0; tv = lerp(m.v, HOOPV, close)
            const gap = Math.hypot(tu - m.u, tv - m.v)
            if (gap < 0.85) { const a = Math.atan2(HOOPV - m.v, hu - m.u); tu = m.u + Math.cos(a) * 0.85; tv = m.v + Math.sin(a) * 0.85 }
            top = 5.7
          }
          if (this.n === 27 && i === 6 && t > 20.4 && t < 22.2) { const b = P[2]; tu = lerp(P[0].u, b.u, 0.5); tv = lerp(P[0].v, b.v, 0.5); top = 6.5 }
        }
        const du = tu - q.u, dv = tv - q.v, d = Math.hypot(du, dv) || 1
        const v = Math.min(top, d * 1.9)
        const c = 1 - Math.exp(-dt * 5)
        q.vu += ((du / d) * v - q.vu) * c
        q.vv += ((dv / d) * v - q.vv) * c
      }
      for (let i = 0; i < 11; i++) for (let j = 0; j < i; j++) {
        const a = P[i], b = P[j], du = a.u - b.u, dv = (a.v - b.v) * 1.2, d = Math.hypot(du, dv)
        if (d < 0.95 && d > 0.001 && leg.k !== 'toss') { const k = ((0.95 - d) / d) * 0.12; a.u += du * k; b.u -= du * k; a.v += dv * k; b.v -= dv * k }
      }
      P.forEach((q, i) => {
        if (leg.k !== 'toss') { q.u = clamp(q.u + q.vu * dt, 0.4, LONG - 0.4); q.v = clamp(q.v + q.vv * dt, 0.6, WIDE - 0.5) }
        this.xy[f * 22 + i * 2] = q.u; this.xy[f * 22 + i * 2 + 1] = q.v
      })
    }
  }
  private spot(P: { u: number; v: number }[], l: Leg): [number, number] { const p = P[l.k === 'pass' ? l.q : l.p]; return [p.u, p.v] }
  /** Where somebody is, between two frames too. */
  who(i: number, t: number): [number, number] {
    const f = clamp(t * FPS, 0, this.frames - 1.001), a = Math.floor(f), k = f - a, x = this.xy, j = a * 22 + i * 2
    return [lerp(x[j], x[j + 22], k), lerp(x[j + 1], x[j + 23], k)]
  }
  steps(): Float32Array[] {
    return Array.from({ length: 11 }, (_, i) => {
      const o = new Float32Array(this.frames)
      for (let f = 1; f < this.frames; f++) { const a = (f - 1) * 22 + i * 2, b = f * 22 + i * 2; o[f] = o[f - 1] + (Math.hypot(this.xy[b] - this.xy[a], this.xy[b + 1] - this.xy[a + 1]) * Math.PI * 2) / 2.1 }
      return o
    })
  }
  speed(i: number, t: number): [number, number] {
    const a = this.who(i, Math.max(0, t - 0.1)), b = this.who(i, Math.min(t + 0.1, this.frames / FPS - 0.1))
    return [(b[0] - a[0]) / 0.2, (b[1] - a[1]) / 0.2]
  }
  /** How high off the floor, and whether the hands are up. */
  air(i: number, t: number): { h: number; k: 'shoot' | 'block' | null; amt: number } {
    for (const j of this.play.jumps) {
      if (j.p !== i || t < j.t - 0.6 || t > j.t + 0.95) continue
      const k = clamp((t - j.t + 0.18) / 0.78)
      return { h: j.h * 4 * k * (1 - k), k: j.k, amt: Math.min(ease((t - j.t + 0.6) / 0.4), ease((j.t + 0.95 - t) / 0.35)) }
    }
    return { h: 0, k: null, amt: 0 }
  }
  /** along, across, up */
  ball(t: number): [number, number, number] {
    const l = this.leg(t)
    const k = clamp((t - l.a) / (l.b - l.a))
    const hu = HOOP[l.s ? 0 : 1]
    const side = l.s ? -1 : 1
    const hand = (i: number, tt: number, h = 1.15): [number, number, number] => { const [u, v] = this.who(i, tt); return [u + (i < 5 ? 1 : -1) * 0.38, v + 0.12, h] }
    if (l.k === 'toss') {
      if (t < 1.1) return [LONG / 2, HOOPV - 0.5, 1.4 + ease(t / 1.1) * 0.4]
      if (t < 2.1) { const q = t - 1.1; return [LONG / 2, HOOPV - 0.4, 1.8 + 4.4 * q - 3.4 * q * q] }
      const b = hand(0, l.b, 0.95), q = ease((t - 2.1) / 0.5)
      return [lerp(LONG / 2, b[0], q), lerp(HOOPV - 0.4, b[1], q), lerp(2.8, 0.95, q)]
    }
    if (l.k === 'hold') {
      const h = hand(l.p, t)
      const up = this.air(l.p, t)
      const raise = up.k === 'shoot' ? ease((t - l.b + 0.55) / 0.5) : 0
      const d = Math.abs(Math.cos(Math.PI * 1.55 * (t - l.a)))
      return [lerp(h[0], h[0] - side * 0.2, raise), h[1], lerp(0.13 + 0.82 * d, 2.15 + up.h, raise)]
    }
    if (l.k === 'pass') { const a = this.ball(l.a - 0.001), b = hand(l.q, l.b, 0.95); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k) + 0.25 * 4 * k * (1 - k)] }
    if (l.k === 'shot') {
      const a = this.ball(l.a - 0.001)
      if (l.b - l.a < 0.4) { const b = this.who(l.q, l.b); return [lerp(a[0], b[0], k * 0.8), lerp(a[1], b[1], k * 0.8), lerp(a[2], 2.9, k)] }
      return [lerp(a[0], hu, k), lerp(a[1], HOOPV, k), lerp(a[2], 3.12, k) + 1.35 * 4 * k * (1 - k)]
    }
    const b = hand(l.q, l.b, 0.95), T = l.b - l.a, q = t - l.a
    if (l.k === 'swat') {
      const a = this.ball(l.a - 0.001)
      const drop = 0.62
      const h = q < drop ? lerp(a[2], 0.13, (q / drop) ** 1.6) : 0.13 + 0.95 * Math.abs(Math.sin((q - drop) / (T - drop) * Math.PI * 0.62))
      return [lerp(a[0], b[0], ease(k)), lerp(a[1], b[1], ease(k)), q > T - 0.12 ? lerp(h, b[2], (q - T + 0.12) / 0.12) : h]
    }
    if (l.k === 'rim') {
      const up = 0.42
      const h = q < up ? 3.12 + 1.5 * (q / up) * (1 - q / up) * 2.2 : lerp(3.12, b[2], ((q - up) / (T - up)) ** 1.5)
      return [lerp(hu, b[0], ease(k)), lerp(HOOPV, b[1], ease(k)), h]
    }
    // through the net, down, two bounces, and into the hands of whoever starts again
    const fall = 0.62
    if (q < fall) return [hu, HOOPV, lerp(3.12, 0.13, (q / fall) ** 1.7)]
    const z = (q - fall) / (T - fall)
    return [lerp(hu, b[0], ease(z)), lerp(HOOPV, b[1], ease(z)), 0.13 + Math.abs(Math.sin(z * Math.PI * 1.62)) * lerp(1.1, 0.95, z)]
  }
  /** When the ball meets the floor: what the ears line up with the eyes. */
  bounces(): number[] {
    const o: number[] = []
    for (const l of this.play.legs) {
      if (l.k === 'hold') for (let k = 0; ; k++) { const t = l.a + (k + 0.5) / 1.55; if (t > Math.min(l.b - 0.5, 200)) break; if (t < 64) o.push(t) }
      if (l.k === 'drop') o.push(l.a + 0.62)
      if (l.k === 'swat') o.push(l.a + 0.62)
    }
    return o.sort((a, b) => a - b)
  }
}
export const seed = hash
