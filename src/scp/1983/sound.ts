// SCP-1983: a house that is several houses. A low room tone, lamps that hum, shoes. Nothing here starts loud.
import { hush, note, type SceneBuilder } from '../../audio/sound'
import { hasSfx, loop, sfx, type Layer } from '../../audio/samples'

const R = Math.random
const or = (name: string, o: Parameters<typeof sfx>[1], made: () => void) => (hasSfx(name) ? void sfx(name, o) : made())

/** What keeps sounding. The scene fills it in when sound starts. */
export const mix = { hum: (_v: number, _pan?: number) => {}, dark: (_v: number) => {} }
export const scene: SceneBuilder = (c, out, noise) => {
  const nodes: AudioScheduledSourceNode[] = []
  const osc = (f: number, v: number, type: OscillatorType, to: AudioNode) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(to); o.start(); nodes.push(o) }
  const n = noise(), low = c.createBiquadFilter(), air = c.createGain()
  low.type = 'lowpass'; low.frequency.value = 210; air.gain.value = 0.05
  n.connect(low).connect(air).connect(out); n.start(); nodes.push(n)
  const dark = c.createGain(); dark.gain.value = 0; dark.connect(out)
  osc(55, 0.05, 'sine', dark); osc(58.3, 0.04, 'sine', dark); osc(82.4, 0.018, 'triangle', dark)
  const hum = c.createGain(), pan = c.createStereoPanner(); hum.gain.value = 0; hum.connect(pan).connect(out)
  osc(120, 0.05, 'triangle', hum); osc(240, 0.03, 'sine', hum); osc(361, 0.012, 'sine', hum)
  mix.hum = (v, p = 0) => { hum.gain.setTargetAtTime(v, c.currentTime, 0.15); pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, p)), c.currentTime, 0.1) }
  mix.dark = (v) => dark.gain.setTargetAtTime(v, c.currentTime, 0.9)
  return { nodes, end: () => { mix.hum = mix.dark = () => {} } }
}
export const lamps = (): Layer => loop('lampada', 0.1)
export const air = (): Layer => loop('ventilacao', 0.07)

// ---- your hand and your feet
export const mine = () => or('passo-madeira', { vol: 0.13, rate: 1.1 }, () => hush({ f: 320, to: 150, dur: 0.06, vol: 0.04 }))
export const cord = (on: boolean) => { or('botao', { vol: 0.4, rate: on ? 1.1 : 0.92 }, () => hush({ f: on ? 2200 : 1500, q: 2, dur: 0.03, vol: 0.12 })); if (!on) note({ f: 210, to: 74, dur: 0.5, vol: 0.022, attack: 0.02 }) }
export const blow = () => hush({ f: 900, to: 380, q: 0.6, dur: 0.42, vol: 0.08, attack: 0.06 })
export const thud = () => { note({ f: 116, to: 72, dur: 0.16, vol: 0.09, attack: 0.012 }); hush({ f: 260, to: 120, type: 'lowpass', dur: 0.12, vol: 0.09, attack: 0.012 }) }
export const wisp = () => hush({ f: 420, to: 760, q: 0.7, dur: 0.6, vol: 0.03, attack: 0.2 })
export const creak = (k: number) => note({ f: 190 + k * 90 + R() * 20, to: 170 + k * 80, type: 'sawtooth', dur: 0.09, vol: 0.006, attack: 0.02 })
export const latch = () => { or('porta-madeira', { vol: 0.4 }, thud); or('trinco', { vol: 0.5, at: 0.18 }, () => hush({ f: 1900, q: 3, dur: 0.03, vol: 0.12, at: 0.18 })) }
export const open = () => or('porta-madeira', { vol: 0.24, rate: 0.94 }, wisp)
export const sheet = () => or('papel', { vol: 0.28 }, () => hush({ f: 1900, q: 0.6, dur: 0.12, vol: 0.05 }))
export const pen = () => or('caneta', { vol: 0.2, rate: 0.95 + R() * 0.1 }, () => hush({ f: 2700 + R() * 900, q: 1.3, dur: 0.06, vol: 0.025 }))
export const take = () => or('metal', { vol: 0.16, rate: 1.2 }, () => cord(true))

// ---- shoes, going to the front door
export const step = (pan: number, vol: number, squeak: boolean) => {
  or('passo-concreto', { vol: 0.5 * vol, pan }, () => { hush({ f: 420, to: 130, type: 'lowpass', dur: 0.09, vol: 0.16 * vol, pan }); note({ f: 92, to: 64, dur: 0.08, vol: 0.04 * vol, pan }) })
  if (squeak) { note({ f: 1240, to: 1720, type: 'triangle', dur: 0.1, vol: 0.02 * vol, pan, at: 0.05, attack: 0.03 }); note({ f: 1690, to: 1420, type: 'triangle', dur: 0.08, vol: 0.013 * vol, pan, at: 0.15, attack: 0.02 }) }
}
export const cold = () => hush({ f: 520, to: 260, q: 0.5, dur: 1.3, vol: 0.05, attack: 0.5 })
export const knock = () => { for (const at of [0, 0.34]) { note({ f: 178, to: 132, dur: 0.1, vol: 0.075, at, attack: 0.006 }); hush({ f: 620, to: 300, q: 0.9, dur: 0.05, vol: 0.08, at, attack: 0.004 }) } }
/** One of them has turned round. */
export const notice = () => { note({ f: 98, to: 116, dur: 1.4, vol: 0.05, attack: 0.5 }); note({ f: 104, to: 123, dur: 1.4, vol: 0.03, attack: 0.6 }) }
/** Four notes through the teeth, by somebody who is scared and does it anyway. */
export const whistle = (vol = 1, pan = -0.5) => { [[784, 880, 0], [880, 988, 0.34], [988, 784, 0.7], [659, 698, 1.12]].forEach(([a, b, at]) => { note({ f: a, to: b, dur: 0.32, vol: 0.02 * vol, at, pan, attack: 0.06 }); hush({ f: a * 2, q: 6, dur: 0.3, vol: 0.006 * vol, at, pan, attack: 0.08 }) }) }

// ---- the light that goes by itself: it sinks, it does not crack
export const sink = () => { note({ f: 160, to: 46, dur: 1.1, vol: 0.05, attack: 0.12 }); hush({ f: 700, to: 160, q: 0.6, dur: 0.9, vol: 0.06, attack: 0.18 }) }
export const near = (k: number) => note({ f: 54 + 10 * k, to: 48 + 18 * k, dur: 1, vol: 0.075 * k, attack: 0.42 })
export const dawn = () => { [262, 330, 392, 523].forEach((f, i) => note({ f, dur: 2.8, vol: 0.018, at: i * 0.5, attack: 0.9 })) }
