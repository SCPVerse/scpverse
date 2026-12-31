// "Bees": everything is made here except paper, scissors and the lock. The buzzing is the plot: it has a side at first,
// then it is everywhere, it stops when somebody looks, and in the end there is one bee left and it moves when you move.
import { graph, hush, note, type SceneBuilder } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'

const N = 7
export const mix = {
  /** one place that buzzes: how loud, on which side */
  buzz: (_v: number, _pan = 0) => {},
  /** how many of the others are up */
  swarm: (_n: number, _v = 1) => {},
  /** the visitor's own bee, by speed 0..1 */
  own: (_v: number) => {},
  marker: (_v: number, _pan = 0) => {},
  pencil: (_v: number, _pan = 0) => {},
  ward: (_v: number) => {},
}
export const scene: SceneBuilder = (c, out, noise) => {
  const nodes: AudioScheduledSourceNode[] = []
  const go = (g: AudioParam, v: number, s = 0.15) => g.setTargetAtTime(v, c.currentTime, s)
  const voice = (hz: number, bright: number) => {
    const a = c.createOscillator(), b = c.createOscillator(), wing = c.createOscillator(), deep = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(), slow = c.createOscillator(), way = c.createGain()
    a.type = b.type = 'sawtooth'
    a.frequency.value = hz; b.frequency.value = hz * 1.013
    wing.frequency.value = 17 + (hz % 7); deep.gain.value = 0.25
    slow.frequency.value = 0.21 + (hz % 5) * 0.06; way.gain.value = hz * 0.035
    slow.connect(way); way.connect(a.frequency); way.connect(b.frequency)
    f.type = 'bandpass'; f.frequency.value = bright; f.Q.value = 0.8
    g.gain.value = 0
    const am = c.createGain()
    am.gain.value = 0.7
    wing.connect(deep).connect(am.gain)
    a.connect(f); b.connect(f); f.connect(am).connect(g).connect(p).connect(out)
    for (const o of [a, b, wing, slow]) { o.start(); nodes.push(o) }
    return { g, p, a, b }
  }
  const breath = (type: BiquadFilterType, hz: number, q: number) => {
    const n = noise(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner()
    f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0
    n.connect(f).connect(g).connect(p).connect(out); n.start(); nodes.push(n)
    return { g, p, f }
  }
  const one = voice(212, 760), own = voice(236, 980)
  const many = Array.from({ length: N }, (_, i) => voice(178 + i * 13.7, 620 + i * 70))
  many.forEach((m, i) => (m.p.pan.value = ((i * 0.37) % 1.6) - 0.8))
  const ink = breath('bandpass', 2300, 5), lead = breath('bandpass', 4200, 1.3), room = breath('lowpass', 240, 0.4), ward = breath('bandpass', 118, 9)
  room.g.gain.value = 0.02
  mix.buzz = (v, pan = 0) => { go(one.g.gain, v * 0.15); go(one.p.pan, Math.max(-1, Math.min(1, pan)), 0.08) }
  mix.swarm = (n, v = 1) => many.forEach((m, i) => go(m.g.gain, i < n ? 0.03 * v : 0, 0.5))
  mix.own = (v) => { go(own.g.gain, v * 0.06, 0.07); go(own.a.frequency, 214 + v * 46, 0.1); go(own.b.frequency, 217 + v * 46, 0.1) }
  mix.marker = (v, pan = 0) => { go(ink.g.gain, v * 0.075, 0.04); go(ink.f.frequency, 1700 + v * 1500, 0.08); go(ink.p.pan, pan, 0.05) }
  mix.pencil = (v, pan = 0) => { go(lead.g.gain, v ? (0.35 + Math.random() * 0.65) * 0.085 * v : 0, 0.02); go(lead.p.pan, pan, 0.05) }
  mix.ward = (v) => go(ward.g.gain, v * 0.12, 0.8)
  return { nodes, end: () => { mix.buzz = mix.swarm = mix.own = mix.marker = mix.pencil = mix.ward = () => {} } }
}

/** Whoever leaves takes no bee along. */
export const hushAll = () => { mix.buzz(0); mix.swarm(0); mix.own(0); mix.marker(0); mix.pencil(0); mix.ward(0) }
const or = (name: string, vol: number, made: () => void, pan = 0) => (hasSfx(name) ? void sfx(name, { vol, pan }) : made())
export const turn = () => or('papel-grande', 0.5, () => hush({ f: 900, to: 3000, q: 0.6, dur: 0.4, vol: 0.12, attack: 0.05 }))
export const lift = () => or('papel', 0.35, () => hush({ f: 2400, to: 3600, dur: 0.2, vol: 0.06 }))
export const lock = (pan = 0) => or('trinco', 0.55, () => { note({ f: 180, to: 90, type: 'square', dur: 0.06, vol: 0.05, pan }); hush({ f: 1800, dur: 0.04, vol: 0.12, pan }) }, pan)
export const snip = () => or('tesoura', 0.35, () => hush({ f: 5200, dur: 0.06, vol: 0.07 }))
/** A sting: tiny, dry, close. */
export const prick = (pan = 0) => { note({ f: 1250, to: 2300, dur: 0.05, vol: 0.022, pan }); hush({ f: 5200, q: 3, dur: 0.03, vol: 0.05, pan }) }
/** Another one comes loose. */
export const loose = (n: number, pan = 0) => { note({ f: 150 + n * 14, to: 210 + n * 14, type: 'sawtooth', dur: 0.28, vol: 0.016, pan, attack: 0.05 }); hush({ f: 1500, to: 2600, q: 2, dur: 0.16, vol: 0.05, pan }) }
/** Pencil through the paper. */
export const scratch = () => [0, 0.16, 0.3, 0.52, 0.66].forEach((at) => hush({ f: 1500, to: 900, q: 2.2, dur: 0.12, vol: 0.13, at }))
/** Taking off: rises, goes to one side, and is gone. */
export function leave(): void {
  const g = graph()
  if (!g) return
  const { ctx: c, fx } = g, t = c.currentTime + 0.02
  const o = c.createOscillator(), f = c.createBiquadFilter(), v = c.createGain(), p = c.createStereoPanner(), am = c.createOscillator(), d = c.createGain()
  o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.value = 900
  o.frequency.setValueAtTime(196, t); o.frequency.linearRampToValueAtTime(262, t + 0.5); o.frequency.linearRampToValueAtTime(226, t + 2.8)
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(0.1, t + 0.25); v.gain.linearRampToValueAtTime(0.07, t + 1.2); v.gain.exponentialRampToValueAtTime(0.0004, t + 3)
  p.pan.setValueAtTime(0, t); p.pan.linearRampToValueAtTime(0.85, t + 2.6)
  am.frequency.value = 21; d.gain.value = 0.02
  o.connect(f).connect(v).connect(p).connect(fx)
  o.start(t); am.start(t); o.stop(t + 3.1); am.stop(t + 3.1)
}
