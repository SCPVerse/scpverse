// SCP-066: seven strands, seven notes. Everything the page plays by itself goes through one small desk of its own, with a
// ceiling and a limiter at the end, so that nothing here can be loud or sudden, however many fingers pull at once.
import { graph, isMuted } from '../../audio/sound'

/** The page never goes over this share of the site's own volume. */
const CEILING = 0.35
interface Desk { ctx: AudioContext; way: GainNode; lim: DynamicsCompressorNode; out: GainNode; noise: () => AudioBufferSourceNode }
let desk: Desk | null = null
const open = (): Desk | null => {
  const g = graph()
  if (!g || isMuted()) return null
  if (g.ctx.state === 'suspended') void g.ctx.resume()
  if (desk?.ctx === g.ctx) return desk
  const way = g.ctx.createGain()
  const lim = g.ctx.createDynamicsCompressor()
  const out = g.ctx.createGain()
  lim.threshold.value = -20
  lim.knee.value = 4
  lim.ratio.value = 20
  lim.attack.value = 0.002
  lim.release.value = 0.18
  out.gain.value = CEILING
  way.connect(lim).connect(out).connect(g.fx)
  return (desk = { ctx: g.ctx, way, lim, out, noise: g.noise })
}
/** First finger on the page: the audio wakes up before the first note is asked for. */
export const wake = () => void open()
export const shut = () => {
  desk?.out.disconnect()
  desk = null
}

const STEP = [0, 2, 4, 5, 7, 9, 11]
/** C D E F G A B, from the middle of the keyboard. `oct` moves a whole octave, `off` is in semitones. */
export const freq = (n: number, oct = 0, off = 0) => 261.63 * 2 ** ((STEP[n] + oct * 12 + off) / 12)

export interface Held { pull(k: number): void; off(): void }
const NONE: Held = { pull() {}, off() {} }
/** A strand that is being held: it sounds at once, gets a little stronger the further it is pulled, and rings off when let go. */
export function pluck(n: number, o: { oct?: number; vol?: number; sour?: number } = {}): Held {
  const d = open()
  if (!d) return NONE
  const { ctx } = d
  const t = ctx.currentTime
  const f = freq(n, o.oct ?? 0, o.sour ?? 0)
  const v = o.vol ?? 0.5
  const env = ctx.createGain()
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 900 + f * 2.2
  lp.connect(env).connect(d.way)
  env.gain.setValueAtTime(0, t)
  env.gain.linearRampToValueAtTime(v, t + 0.012)
  env.gain.setTargetAtTime(v * 0.45, t + 0.02, 0.35)
  const parts: OscillatorNode[] = []
  // nylon under a music box: the body is a triangle, the metal is two short partials
  for (const [m, a, type, fade] of [[1, 0.8, o.sour ? 'sawtooth' : 'triangle', 0], [2, 0.24, 'sine', 0.5], [5.4, 0.1, 'sine', 0.06]] as const) {
    const q = ctx.createOscillator()
    const g = ctx.createGain()
    q.type = type
    q.frequency.value = f * m
    g.gain.setValueAtTime(o.sour ? a * 0.45 : a, t)
    if (fade) g.gain.setTargetAtTime(0.0001, t + 0.015, fade)
    q.connect(g).connect(lp)
    q.start(t)
    parts.push(q)
  }
  let over = false
  const end = (tail: number) => {
    if (over) return
    over = true
    const at = ctx.currentTime
    env.gain.cancelScheduledValues(at)
    env.gain.setTargetAtTime(0, Math.max(at, t + 0.05), tail)
    parts.forEach((q) => q.stop(at + tail * 6 + 0.1))
  }
  // a finger that never comes back does not leave a note on for ever
  const timer = window.setTimeout(() => end(0.5), 6000)
  return {
    pull(k) {
      if (over) return
      const at = ctx.currentTime
      lp.frequency.setTargetAtTime(900 + f * (2.2 + k * 3), at, 0.05)
      if (at > t + 0.1) env.gain.setTargetAtTime(v * (0.45 + k * 0.4), at, 0.08)
    },
    off() {
      clearTimeout(timer)
      end(n < 3 ? 0.42 : 0.3)
    },
  }
}
/** A note that lets itself go. */
export const ping = (n: number, o: { oct?: number; vol?: number; at?: number; sour?: number } = {}) => {
  const go = () => {
    const h = pluck(n, o)
    window.setTimeout(() => h.off(), o.sour ? 90 : 160)
  }
  if (o.at) return window.setTimeout(go, o.at * 1000)
  go()
  return 0
}
/** One plain tone, for squeaks, blows and wood. */
export function tone(f: number, to: number, dur: number, vol: number, type: OscillatorType = 'sine', at = 0, attack = 0.02) {
  const d = open()
  if (!d) return
  const t = d.ctx.currentTime + at
  const q = d.ctx.createOscillator()
  const g = d.ctx.createGain()
  q.type = type
  q.frequency.setValueAtTime(f, t)
  q.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + attack)
  g.gain.setTargetAtTime(0, t + dur * 0.6, dur * 0.2)
  q.connect(g).connect(d.way)
  q.start(t)
  q.stop(t + dur * 2 + 0.1)
}
/** Air, wool, breath: noise through one filter. */
export function air(f: number, to: number, dur: number, vol: number, at = 0, attack = 0.05, q = 0.8) {
  const d = open()
  if (!d) return
  const t = d.ctx.currentTime + at
  const s = d.noise()
  const b = d.ctx.createBiquadFilter()
  const g = d.ctx.createGain()
  b.type = 'bandpass'
  b.Q.value = q
  b.frequency.setValueAtTime(f, t)
  b.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + attack)
  g.gain.setTargetAtTime(0, t + Math.max(attack, dur * 0.55), dur * 0.2)
  s.connect(b).connect(g).connect(d.way)
  s.start(t)
  s.stop(t + dur * 2 + 0.2)
}
/** The kitten, content: noise that comes and goes 24 times a second, felt more than heard. */
export function purr(): () => void {
  const d = open()
  if (!d) return () => {}
  const { ctx } = d
  const s = d.noise()
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 260
  const am = ctx.createGain()
  am.gain.value = 0.5
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 24
  const deep = ctx.createGain()
  deep.gain.value = 0.5
  lfo.connect(deep).connect(am.gain)
  const g = ctx.createGain()
  g.gain.value = 0
  g.gain.setTargetAtTime(0.55, ctx.currentTime, 0.25)
  s.connect(lp).connect(am).connect(g).connect(d.way)
  s.start()
  lfo.start()
  return () => {
    const t = ctx.currentTime
    g.gain.cancelScheduledValues(t)
    g.gain.setTargetAtTime(0, t, 0.3)
    s.stop(t + 2)
    lfo.stop(t + 2)
  }
}
/** The squeak of 18 April: low, short, more wood than voice. */
export const squeak = () => {
  tone(620, 940, 0.16, 0.14, 'triangle', 0, 0.04)
  tone(900, 560, 0.2, 0.1, 'triangle', 0.18, 0.05)
}
/** One guitar chord, string by string. */
export const strum = (ns: [number, number][], vol = 0.3, gap = 0.035) => ns.forEach(([n, oct], i) => ping(n, { oct, vol: vol * (1 - i * 0.08), at: i * gap }))
