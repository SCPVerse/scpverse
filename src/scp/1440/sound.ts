// SCP-1440: a snack counter after midnight. Rain on a big roof, a lamp, old cards on formica, and a building that is tired.
import { hush, note, type SceneBuilder } from '../../audio/sound'
import { hasSfx, loop, sfx, type Layer } from '../../audio/samples'

const R = Math.random
const or = (name: string, o: Parameters<typeof sfx>[1], made: () => void) => (hasSfx(name) ? void sfx(name, o) : made())

/** The hum of the place. The rain is a recording and comes on top. */
export const scene: SceneBuilder = (c, out, noise) => {
  const nodes: AudioScheduledSourceNode[] = []
  const n = noise(), b = c.createBiquadFilter(), g = c.createGain()
  b.type = 'lowpass'; b.frequency.value = 210; g.gain.value = 0.03
  n.connect(b).connect(g).connect(out); n.start(); nodes.push(n)
  const o = c.createOscillator(), v = c.createGain()
  o.frequency.value = 120; v.gain.value = 0.003; o.connect(v).connect(out); o.start(); nodes.push(o)
  return { nodes }
}
export const rain = (): Layer => loop('chuva', 0.26)
export const bulb = (): Layer => loop('lampada', 0.045)

// ---- cards: thin, soft with use
export const slide = (pan = 0, vol = 1) => hush({ f: 3300 + R() * 500, to: 1500, q: 0.8, dur: 0.12, vol: 0.05 * vol, pan })
export const put = (pan = 0) => { hush({ f: 1500 + R() * 300, to: 500, q: 0.9, dur: 0.05, vol: 0.15, pan }); note({ f: 150, to: 96, dur: 0.07, vol: 0.055, pan }) }
export const turn = (pan = 0) => { hush({ f: 2100, to: 4600, q: 1.1, dur: 0.06, vol: 0.075, pan }); hush({ f: 1300, to: 480, q: 0.9, dur: 0.05, vol: 0.13, at: 0.13, pan }) }
export const pick = () => hush({ f: 2600, to: 3700, q: 1.6, dur: 0.045, vol: 0.05 })
export const shuffle = (n = 16) => { for (let i = 0; i < n; i++) hush({ f: 2500 + R() * 900, to: 1300, q: 1.2, dur: 0.03, vol: 0.03 + 0.045 * Math.sin((i / n) * Math.PI), at: i * 0.032 + R() * 0.008 }) }
export const sweep = () => { for (let i = 0; i < 5; i++) hush({ f: 2300 + R() * 700, to: 1100, q: 0.8, dur: 0.1, vol: 0.05, at: i * 0.06 }) }
export const tapNail = () => { note({ f: 900 + R() * 160, to: 520, type: 'triangle', dur: 0.03, vol: 0.02 }); hush({ f: 1900, q: 1.5, dur: 0.018, vol: 0.05 }) }

// ---- cloth and small things
export const cloth = (vol = 1) => or('tecido', { vol: 0.42 * vol }, () => hush({ f: 900, to: 1700, q: 0.6, dur: 0.2, vol: 0.05 * vol }))
/** The edge of a card under wool: one dull click. */
export const felt = () => { hush({ f: 720, to: 400, q: 1.6, dur: 0.05, vol: 0.14 }); note({ f: 210, to: 170, dur: 0.06, vol: 0.04 }) }
export const sugar = () => { for (let i = 0; i < 4; i++) hush({ f: 5200 + R() * 1500, q: 1.4, dur: 0.035, vol: 0.028, at: i * 0.03 }) }
export const thread = () => hush({ f: 3000 + R() * 2300, to: 1500, q: 2.4, dur: 0.07, vol: 0.022, pan: R() - 0.5 })
export const spoonBend = () => { note({ f: 1480, to: 940, type: 'triangle', dur: 0.55, vol: 0.022, attack: 0.05 }); note({ f: 2310, to: 1570, dur: 0.5, vol: 0.01, attack: 0.08 }) }
export const stir = () => { for (let i = 0; i < 5; i++) note({ f: 2150 + R() * 300, dur: 0.09, vol: 0.011, at: i * 0.21, pan: i % 2 ? 0.1 : -0.1 }) }
export const glassDown = () => or('copo', { vol: 0.5 }, () => note({ f: 1900, dur: 0.24, vol: 0.03 }))
export const paper = () => or('papel', { vol: 0.42 }, () => slide())
export const stool = () => { or('cadeira', { vol: 0.5, rate: 0.86 }, () => {}); hush({ f: 800, to: 210, q: 1.8, dur: 0.09, vol: 0.2, at: 0.08 }) }
export const stamp = () => or('carimbo', { vol: 0.55 }, () => put())
export const steps = () => { for (let i = 0; i < 6; i++) sfx('passo-concreto', { vol: 0.34 - i * 0.045, at: i * 0.62, pan: 0.1 + i * 0.13 }) }

// ---- the building
export const roof = (k: number) => {
  for (let i = 0; i < 3; i++) note({ f: 104 - i * 9 + R() * 12, to: 70 + R() * 9, type: 'sawtooth', dur: 0.75 + R() * 0.5, vol: 0.011 + k * 0.012, at: i * 0.4, attack: 0.2, pan: R() - 0.5 })
  hush({ f: 260, to: 120, q: 2.6, dur: 1.4, vol: 0.05 + 0.06 * k, attack: 0.3 })
  for (let i = 0; i < 5 + k * 8; i++) hush({ f: 3600 + R() * 2400, q: 1.2, dur: 0.05, vol: 0.012 + R() * 0.012, at: 0.5 + R() * 1.3, pan: R() * 1.4 - 0.7 })
}
/** It starts low and far away: nobody is startled. */
export const canopy = () => { hush({ f: 70, to: 170, type: 'lowpass', dur: 2.6, vol: 0.42, attack: 1.5, pan: -0.4 }); or('metal', { vol: 0.2, at: 1.7, pan: -0.4, rate: 0.8 }, () => {}); for (let i = 0; i < 12; i++) hush({ f: 900 + R() * 1500, to: 400, q: 1, dur: 0.12, vol: 0.05 * (1 - i / 14), at: 1.8 + i * 0.13, pan: -0.4 + R() * 0.3 }) }
