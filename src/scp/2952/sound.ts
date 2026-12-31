// The sounds of the garage: rain on the roof, claws, a dog who would like to come, and a railway inside him.
import { hush, note } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'

export const claws = (k = 1, pan = 0) => { hush({ f: 3400 + Math.random() * 900, q: 5, dur: 0.028, vol: 0.05 * k, pan }); hush({ f: 420, q: 1.4, dur: 0.05, vol: 0.05 * k, pan }) }
/** A whine: the voice goes up, breaks, comes down. k: how much it hurts not to go. */
export function whine(k = 0.6): void {
  const f = 640 + Math.random() * 90 + k * 160, d = 0.42 + k * 0.4
  note({ f: f * 0.8, to: f * 1.32, dur: d * 0.45, vol: 0.028 + k * 0.02, attack: 0.09 }); note({ f: f * 1.32, to: f * 0.72, dur: d * 0.7, vol: 0.026 + k * 0.02, at: d * 0.42, attack: 0.04 })
  note({ f: f * 1.6, to: f * 2.6, type: 'triangle', dur: d * 0.45, vol: 0.006, attack: 0.09 }); note({ f: f * 2.64, to: f * 1.44, type: 'triangle', dur: d * 0.7, vol: 0.006, at: d * 0.42, attack: 0.04 })
}
export function groan(): void { note({ f: 190, to: 128, type: 'sawtooth', dur: 1.1, vol: 0.02, attack: 0.2 }); note({ f: 380, to: 250, dur: 1.1, vol: 0.05, attack: 0.25 }); hush({ f: 500, to: 260, q: 1.6, dur: 1, vol: 0.03, attack: 0.2 }) }
export function sigh(): void { hush({ f: 1500, to: 420, q: 0.7, dur: 1.1, vol: 0.09, attack: 0.16 }) }
export function pant(i: number): void { hush({ f: i % 2 ? 1500 : 2100, q: 1.2, dur: 0.12, vol: 0.026, attack: 0.03 }) }
export function snore(): void { hush({ f: 170, to: 240, q: 5, dur: 1, vol: 0.16, attack: 0.4 }); hush({ f: 900, to: 500, q: 1, dur: 0.9, vol: 0.025, at: 1.3, attack: 0.2 }) }
export function hair(k: number, pan = 0): void { hush({ f: 2300 + k * 900, q: 0.7, dur: 0.16, vol: 0.012 + k * 0.02, pan, attack: 0.05 }) }
export function thump(k = 1): void { hush({ f: 130, q: 2, dur: 0.1, vol: 0.22 * k, pan: 0.5 }); note({ f: 92, to: 56, dur: 0.12, vol: 0.09 * k, pan: 0.5 }) }
/** The smallest bell there is. */
export function bell(vol = 0.06): void { for (const [f, v, d] of [[2637, 1, 1.5], [3951, 0.45, 1], [6640, 0.2, 0.5]]) note({ f, dur: d, vol: vol * v, attack: 0.002, pan: -0.35 }) }
export function doors(open: boolean): void { sfx('trinco', { vol: 0.35, rate: 1.7 }); hush({ f: open ? 900 : 1500, to: open ? 1700 : 700, q: 2, dur: 0.4, vol: 0.05, attack: 0.08 }); if (!open) note({ f: 330, to: 220, dur: 0.09, vol: 0.05, at: 0.4 }) }
export function feet(k: number): void { hush({ f: 4200 + Math.random() * 2400, q: 7, dur: 0.02, vol: 0.02 * k, pan: Math.random() * 0.6 - 0.3 }) }
export function jolt(): void { hush({ f: 90, q: 1, dur: 0.3, vol: 0.2 }); for (let i = 0; i < 5; i++) note({ f: 1800 + Math.random() * 1500, dur: 0.05, vol: 0.02, at: 0.1 + i * 0.07, pan: -0.3 }); hush({ f: 700, to: 300, q: 1.2, dur: 0.12, vol: 0.09, at: 0.5, pan: -0.3 }) }
export function gate(): void { sfx('porta-metal', { vol: 0.5 }); for (let i = 0; i < 9; i++) { hush({ f: 260 + i * 18, q: 2.4, dur: 0.11, vol: 0.1, at: 0.25 + i * 0.2 }); note({ f: 118 + i * 5, type: 'triangle', dur: 0.08, vol: 0.03, at: 0.25 + i * 0.2 }) } }
export const wings = () => void sfx('asas-papel', { vol: 0.6 })
export const paper = () => void sfx('papel', { vol: 0.55 })
export const cloth = () => void sfx('tecido', { vol: 0.4 })
export function crumb(): void { sfx('copo', { vol: 0.14, rate: 1.9 }) }
export function dig(): void { hush({ f: 420 + Math.random() * 260, to: 160, q: 0.9, dur: 0.16, vol: 0.14, attack: 0.02 }) }
/** Two wheels, two wheels: a train as heard through a dog. */
export function rail(k: number): void { for (const at of [0, 0.13]) { note({ f: 74, to: 50, dur: 0.07, vol: 0.05 * k, at }); hush({ f: 520, q: 3, dur: 0.035, vol: 0.03 * k, at }) } }
/** One warm chord, when he puts his head down at last. */
export function home(): void { [196, 246.9, 293.7, 392, 493.9].forEach((f, i) => note({ f, type: 'triangle', dur: 3.4, vol: 0.022, at: i * 0.16, attack: 0.3 })) }

export function air(): { rain: Layer; stop(): void; day(sun: boolean): void } {
  const rain = loop('chuva', 0.1), wind = loop('vento', 0.03)
  return { rain, stop() { rain.stop(); wind.stop() }, day(s) { rain.set(s ? 0 : 0.1, 2.4); wind.set(s ? 0.05 : 0.03, 2) } }
}
