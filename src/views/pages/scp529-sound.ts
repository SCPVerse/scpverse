// SCP-529: the purr and the voice of a cat, made here. Nobody recorded a cat for this.
import { graph } from '../../audio/sound'

export interface Purr { /** How loud (0 to 1), whether the air goes in, and how deep she sleeps. */ set(level: number, inhale: boolean, deep: number): void; stop(): void }
/** A purr is a throat that opens and shuts some twenty-five times a second, on the way in and on the way out. */
export function makePurr(): Purr | null {
  const a = graph()
  if (!a) return null
  const c = a.ctx
  const out = c.createGain()
  out.gain.value = 0
  const soft = c.createBiquadFilter()
  soft.type = 'lowpass'
  soft.frequency.value = 700
  out.connect(soft).connect(a.fx)
  // air through the throat
  const n = a.noise()
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 210
  band.Q.value = 0.8
  const gate = c.createGain()
  gate.gain.value = 0.42
  n.connect(band).connect(gate).connect(out)
  const beat = c.createOscillator()
  beat.type = 'sawtooth'
  beat.frequency.value = 25
  const depth = c.createGain()
  depth.gain.value = -0.42
  beat.connect(depth).connect(gate.gain)
  // and the chest behind it
  const low = c.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = 190
  low.Q.value = 2
  const body = c.createGain()
  body.gain.value = 0.34
  beat.connect(low).connect(body).connect(out)
  n.start()
  beat.start()
  return {
    set(level, inhale, deep) {
      const t = c.currentTime
      out.gain.setTargetAtTime(level * (inhale ? 0.34 : 0.5), t, 0.09)
      beat.frequency.setTargetAtTime((inhale ? 27.5 : 24) - deep * 3 + level, t, 0.12)
      band.frequency.setTargetAtTime((inhale ? 300 : 215) + level * 60 - deep * 50, t, 0.15)
      soft.frequency.setTargetAtTime(420 + level * 620, t, 0.2)
    },
    stop() {
      out.gain.setTargetAtTime(0, c.currentTime, 0.12)
      n.stop(c.currentTime + 0.8)
      beat.stop(c.currentTime + 0.8)
    },
  }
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
