// SCP-1193: a basement under a telephone exchange. Room tone, a drip, three needles, a line with nobody or somebody on it.
import { graph, hush, note, type SceneBuilder } from '../../audio/sound'
import { hasSfx, loop, sfx, type Layer } from '../../audio/samples'

const R = Math.random
const or = (name: string, o: Parameters<typeof sfx>[1], made: () => void) => (hasSfx(name) ? void sfx(name, o) : made())

/** What keeps sounding, and how much of each. The scene fills this in when sound starts. */
export const mix = { needle: (_v: number) => {}, line: (_on: boolean) => {}, engine: (_v: number) => {}, deep: (_v: number) => {} }
export const scene: SceneBuilder = (c, out, noise) => {
  const nodes: AudioScheduledSourceNode[] = []
  const band = (type: BiquadFilterType, f: number, q: number, v: number) => {
    const n = noise(), b = c.createBiquadFilter(), g = c.createGain()
    b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = v
    n.connect(b).connect(g).connect(out); n.start(); nodes.push(n)
    return g
  }
  const osc = (f: number, v: number, type: OscillatorType, to: AudioNode) => {
    const o = c.createOscillator(), g = c.createGain()
    o.type = type; o.frequency.value = f; g.gain.value = v
    o.connect(g).connect(to); o.start(); nodes.push(o)
    return g
  }
  band('lowpass', 150, 0.4, 0.05)
  osc(60, 0.0035, 'sine', out)
  const needle = band('bandpass', 3900, 1.1, 0)
  const line = band('bandpass', 1500, 0.35, 0)
  const cut = c.createBiquadFilter()
  cut.type = 'lowpass'; cut.frequency.value = 120
  const motor = c.createGain()
  motor.gain.value = 0
  cut.connect(motor).connect(out)
  const throb = c.createGain()
  throb.gain.value = 0.7
  osc(31, 0.5, 'sawtooth', throb); osc(33.4, 0.4, 'sawtooth', throb)
  throb.connect(cut)
  osc(5.2, 0.25, 'sine', throb.gain as unknown as AudioNode)
  const rum = c.createGain()
  rum.gain.value = 0
  rum.connect(out)
  osc(29, 0.5, 'sine', rum); osc(43, 0.3, 'sine', rum)
  const dirt = band('lowpass', 95, 0.7, 0)
  const to = (g: GainNode, v: number, s: number) => g.gain.setTargetAtTime(v, c.currentTime, s)
  mix.needle = (v) => to(needle, Math.min(0.05, v * 0.05), 0.05)
  mix.line = (on) => to(line, on ? 0.007 : 0, 0.08)
  mix.engine = (v) => to(motor, v * 0.2, 1.1)
  mix.deep = (v) => { to(rum, v * 0.32, 0.25); to(dirt, v * 0.6, 0.2) }
  return { nodes, end: () => { mix.needle = mix.line = mix.engine = mix.deep = () => {} } }
}
export const drip = (): Layer => loop('goteira', 0.1, { pan: -0.4 })

// ---- the hook, and the only word there is
export const hookDown = () => { hush({ f: 2600, to: 1100, q: 1.4, dur: 0.035, vol: 0.2 }); note({ f: 340, to: 190, dur: 0.05, vol: 0.05 }) }
export const hookUp = () => { hush({ f: 1500, to: 2700, q: 1.6, dur: 0.03, vol: 0.13 }); note({ f: 230, to: 300, dur: 0.04, vol: 0.025 }) }
/** Two hummed notes with closed lips: whoever plays has no age and no sex. `secs` is how long the whole word takes. */
export function hum(secs: number): { cut(): void } {
  const g = graph()
  if (!g) return { cut() {} }
  const { ctx: c, fx } = g
  const t = c.currentTime + 0.005
  const d = Math.max(0.42, secs)
  const o = c.createOscillator(), o2 = c.createOscillator(), low = c.createBiquadFilter(), nose = c.createBiquadFilter(), v = c.createGain(), v2 = c.createGain()
  o.type = 'sawtooth'; o2.type = 'triangle'
  low.type = 'lowpass'; low.frequency.value = 520; low.Q.value = 0.8
  nose.type = 'peaking'; nose.frequency.value = 260; nose.gain.value = 7; nose.Q.value = 1.2
  for (const [q, k] of [[o, 1], [o2, 2.003]] as const) {
    q.frequency.setValueAtTime(158 * k, t)
    q.frequency.linearRampToValueAtTime(146 * k, t + d * 0.42)
    q.frequency.linearRampToValueAtTime(182 * k, t + d * 0.62)
    q.frequency.linearRampToValueAtTime(166 * k, t + d * 1.12)
  }
  v2.gain.value = 0.18
  v.gain.setValueAtTime(0, t)
  v.gain.linearRampToValueAtTime(0.085, t + 0.05)
  v.gain.setValueAtTime(0.085, t + d * 0.38)
  v.gain.linearRampToValueAtTime(0.022, t + d * 0.5)
  v.gain.linearRampToValueAtTime(0.1, t + d * 0.62)
  v.gain.setValueAtTime(0.1, t + d * 0.95)
  v.gain.linearRampToValueAtTime(0, t + d * 1.25)
  o.connect(low); o2.connect(v2).connect(low); low.connect(nose).connect(v).connect(fx)
  o.start(t); o2.start(t); o.stop(t + d * 1.3); o2.stop(t + d * 1.3)
  return {
    cut() {
      const n = c.currentTime
      if (n > t + d) return
      v.gain.cancelScheduledValues(n)
      v.gain.setTargetAtTime(0, n, 0.025)
      try { o.stop(n + 0.2); o2.stop(n + 0.2) } catch { /* already over */ }
    },
  }
}

// ---- the telephone
export const ring = (): (() => void) => {
  if (hasSfx('telefone')) return sfx('telefone', { vol: 0.55, pan: 0.15 })
  for (let k = 0; k < 14; k++) note({ f: k % 2 ? 1180 : 940, type: 'triangle', dur: 0.07, vol: 0.06, at: k * 0.075 })
  return () => {}
}
export const lift = () => or('telefone-tira', { vol: 0.6 }, hookUp)
export const drop = () => or('telefone-poe', { vol: 0.6 }, hookDown)
/** He hangs up, a long way down. */
export const gone = () => { hush({ f: 900, to: 420, q: 2, dur: 0.05, vol: 0.12 }); hush({ f: 520, to: 260, q: 1.4, dur: 0.07, vol: 0.09, at: 0.09 }) }
export const breath = (who: 'D' | 'M' | 'P', vol = 1) => {
  if (who === 'M') return
  const f = who === 'P' ? 720 : 950
  hush({ f, to: f * 1.5, q: 0.8, dur: 0.46, vol: 0.022 * vol, attack: 0.2 })
}
export const sigh = () => { hush({ f: 1300, to: 420, q: 0.7, dur: 1.7, vol: 0.05, attack: 0.25 }); note({ f: 150, to: 92, dur: 1.3, vol: 0.018, attack: 0.2, at: 0.1 }) }

// ---- the grate
export const ratchet = () => hush({ f: 3100, to: 1900, q: 3.5, dur: 0.02, vol: 0.13 })
export const bite = () => { note({ f: 620, to: 540, type: 'triangle', dur: 0.16, vol: 0.035 }); hush({ f: 520, to: 210, q: 0.9, dur: 0.1, vol: 0.16 }) }
export const give = () => { note({ f: 380, to: 300, type: 'triangle', dur: 0.2, vol: 0.03 }); hush({ f: 700, to: 1200, q: 0.9, dur: 0.12, vol: 0.08 }) }

// ---- paper
export const scratch = (k: number) => hush({ f: 2500 + R() * 1500, q: 1.3, dur: 0.05, vol: 0.02 + 0.03 * k })
export const mark = () => or('caneta', { vol: 0.4 }, () => scratch(1))
export const slide = (k: number) => hush({ f: 1500 + R() * 700, q: 0.6, dur: 0.09, vol: 0.02 + 0.04 * k })
export const unroll = () => or('papel-grande', { vol: 0.35 }, () => slide(1))
export const click = () => or('trinco', { vol: 0.35, rate: 1.3 }, ratchet)
export const fibre = (k: number) => { hush({ f: 2300 + R() * 2600, q: 0.8, dur: 0.05, vol: 0.06 + 0.1 * k }); if (R() < 0.4) hush({ f: 900 + R() * 500, q: 0.8, dur: 0.05, vol: 0.05 * k }) }
export const ripped = () => { or('papel-grande', { vol: 0.5, rate: 1.15 }, () => {}); hush({ f: 1800, to: 4200, q: 0.5, dur: 0.24, vol: 0.13 }) }
export const leaf = () => or('papel', { vol: 0.5 }, () => slide(1))
export const sheet = () => or('papel', { vol: 0.35, rate: 0.85 }, () => slide(0.6))
export const stamp = () => or('carimbo', { vol: 0.6 }, () => hush({ f: 240, to: 80, type: 'lowpass', dur: 0.14, vol: 0.24 }))

// ---- when he moves
export const dust = (k: number) => { for (let i = 0; i < 6 * k; i++) hush({ f: 3200 + R() * 2800, q: 1.2, dur: 0.05 + R() * 0.08, vol: 0.008 + R() * 0.016, at: R() * 1.6, pan: R() * 1.4 - 0.7 }) }
export const water = () => { for (let i = 0; i < 5; i++) note({ f: 1700 + R() * 900, to: 1500 + R() * 600, dur: 0.12, vol: 0.006, at: i * 0.13 + R() * 0.05 }) }
export const crash = () => { hush({ f: 300, to: 80, type: 'lowpass', dur: 0.3, vol: 0.3 }); or('impacto', { vol: 0.35 }, () => {}); for (let i = 0; i < 6; i++) note({ f: i % 2 ? 1180 : 940, type: 'triangle', dur: 0.16, vol: 0.03 / (1 + i * 0.4), at: 0.04 + i * 0.07 }) }
export const truck = () => { hush({ f: 60, to: 130, type: 'lowpass', dur: 3.4, vol: 0.4, attack: 1.4, pan: 0.5 }); hush({ f: 2200, to: 700, q: 2, dur: 0.7, vol: 0.05, at: 3.1, attack: 0.05, pan: 0.4 }) }
export const steps = () => { for (let i = 0; i < 7; i++) sfx('passo-metal', { vol: 0.32 - i * 0.038, at: i * 0.46, pan: 0.6 }) }
