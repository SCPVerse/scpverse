// SCP-529: the purr of a real cat, and a voice made here.
import { recording } from '../../audio/samples'
import { graph } from '../../audio/sound'

export interface Purr {
  /** How loud (0 to 1), and how deep she sleeps (0 to 1: slower and lower). Once is enough: the breathing is in the sound. */
  set(level: number, deep?: number): void
  /** Is the air going in? null while nothing is heard: the drawing then breathes by its own clock. */
  air(): boolean | null
  stop(): void
}
/** ronronar-1 to 5: the moments the breath turns, and where the last one ends. In seconds. */
const TURNS = [
  [0.03, 0.63, 1.33, 2.01, 2.74, 3.44, 4.06],
  [0.03, 0.65, 1.34, 2, 2.74, 3.25],
  [0.03, 0.7, 1.39, 2.18, 2.89, 3.33, 3.88],
  [0.03, 0.63, 1.33, 2.01, 2.74, 3.44, 4.21, 4.59, 4.93, 5.52],
  [0.03, 0.63, 1.33, 1.98, 2.72, 3.23],
]
/**
 * A real cat: Nikki, recorded by Minscer (CC0, see sound-credits.ts), chosen by ear among six. Three purrs made in code
 * were thrown away before her: a helicopter, an engine, and one that was still no cat. She purrs a few breaths, rests,
 * and starts again, never the same stretch twice in a row, and each rest is longer than the one before. No loop, ever.
 * `size`: a kitten is above 1. `into`: the desk of a page that keeps one.
 */
export function makePurr(size = 1, into?: AudioNode): Purr | null {
  const a = graph()
  if (!a) return null
  const c = a.ctx
  const out = c.createGain()
  out.gain.value = 0
  out.connect(into ?? a.fx)
  let [want, deep, last, over, busy] = [0, 0, -1, false, false]
  let now: { src: AudioBufferSourceNode; from: number; rate: number; n: number } | null = null
  let [rest, tired] = [0, 0]
  const start = async () => {
    if (busy || over || want <= 0) return
    busy = true
    let n = Math.floor(Math.random() * (TURNS.length - 1))
    if (n >= last && last >= 0) n++
    const b = await recording(`ronronar-${n + 1}`)
    if (!b || over || want <= 0) return void (busy = false)
    last = n
    const src = c.createBufferSource()
    const g = c.createGain()
    const rate = size * (1 - deep * 0.12) * (0.97 + Math.random() * 0.06)
    src.buffer = b
    src.playbackRate.value = rate
    g.gain.value = 0.85 + Math.random() * 0.3
    src.connect(g).connect(out)
    src.onended = () => {
      now = null
      busy = false
      // she breathes on her own for a while; asleep, for longer
      if (!over) rest = window.setTimeout(() => void start(), (deep > 0.5 ? 3600 : 1900) * (0.9 + Math.random() * 0.8) * Math.min(3, 1 + 0.35 * tired++))
    }
    src.start()
    now = { src, from: c.currentTime, rate, n }
  }
  return {
    set(level, d = 0) {
      deep = d
      const w = level * 0.42
      if (Math.abs(w - want) < 0.004 && (w > 0 || want === 0)) return
      const woke = want <= 0 && w > 0
      want = w
      out.gain.setTargetAtTime(w, c.currentTime, w ? 0.15 : 0.3)
      if (woke && !busy) {
        clearTimeout(rest)
        tired = 0
        void start()
      }
    },
    air() {
      if (!now || want < 0.01 || c.state !== 'running') return null
      const p = (c.currentTime - now.from) * now.rate
      const k = TURNS[now.n].findIndex((t) => p < t)
      return k < 1 ? null : k % 2 === 1
    },
    stop() {
      over = true
      clearTimeout(rest)
      out.gain.setTargetAtTime(0, c.currentTime, 0.25)
      now?.src.stop(c.currentTime + 1.4)
    },
  }
}

/** A cat that is stroked once: it purrs for a while and stops, whatever happens to the page. */
export function purrFor(seconds: number, level = 0.6): void {
  const p = makePurr()
  p?.set(level)
  if (p) setTimeout(() => p.stop(), seconds * 1000)
}

/** Pitch, first formant and loudness along the call; then its length and a roll in the throat. */
const CALLS = {
  /** Hello: a short rolled chirp, mouth shut. */
  trill: { f: [390, 470, 640], m: [600, 700, 900], v: [0.6, 1, 0.3], d: 0.42, roll: 24, vol: 0.075 },
  /** A question. */
  ask: { f: [560, 760, 690], m: [750, 1350, 1000], v: [0.5, 1, 0.4], d: 0.55, roll: 0, vol: 0.07 },
  /** There is no more cheese. */
  sad: { f: [600, 700, 610, 430], m: [700, 1250, 950, 600], v: [0.4, 1, 0.8, 0.2], d: 1.15, roll: 0, vol: 0.07 },
  /** A low grumble: hands off. */
  no: { f: [150, 140, 128], m: [420, 480, 380], v: [0.7, 1, 0.4], d: 0.9, roll: 19, vol: 0.09 },
}
export type Call = keyof typeof CALLS
export const callLength = (k: Call) => CALLS[k].d
export function call(k: Call): void {
  const a = graph()
  if (!a) return
  const q = CALLS[k]
  const c = a.ctx
  const t = c.currentTime + 0.02
  const slope = (p: AudioParam, v: number[], m = 1) => { p.setValueAtTime(v[0] * m, t); v.slice(1).forEach((x, i) => p.linearRampToValueAtTime(x * m, t + (q.d * (i + 1)) / (v.length - 1))) }
  const o = c.createOscillator()
  o.type = 'sawtooth'
  slope(o.frequency, q.f)
  const v = c.createGain()
  v.gain.setValueAtTime(0.0001, t)
  v.gain.linearRampToValueAtTime(q.v[0] * q.vol, t + 0.05)
  q.v.slice(1).forEach((x, i) => v.gain.linearRampToValueAtTime(x * q.vol, t + (q.d * (i + 1)) / (q.v.length - 1)))
  v.gain.linearRampToValueAtTime(0.0001, t + q.d + 0.14)
  for (const [m, Q, g] of [[1, 5, 1], [2.3, 7, 0.45]]) {
    const b = c.createBiquadFilter()
    const w = c.createGain()
    b.type = 'bandpass'
    b.Q.value = Q
    slope(b.frequency, q.m, m)
    w.gain.value = g
    o.connect(b).connect(w).connect(v)
  }
  const roll = c.createGain()
  v.connect(roll).connect(a.fx)
  const stop = t + q.d + 0.2
  if (q.roll) {
    const l = c.createOscillator()
    const d = c.createGain()
    l.frequency.value = q.roll
    d.gain.value = 0.45
    roll.gain.value = 0.55
    l.connect(d).connect(roll.gain)
    l.start(t)
    l.stop(stop)
  }
  o.start(t)
  o.stop(stop)
}
