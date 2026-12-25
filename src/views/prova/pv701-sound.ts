// SCP-701: a small theatre heard from under its floor. The house is behind you, the boards are above you.
import { hush, note, type SceneBuilder } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import type { Say } from './pv701-words'

const or = (name: string, o: Parameters<typeof sfx>[1], made: () => void) => (hasSfx(name) ? void sfx(name, o) : made())
const R = Math.random

/** Every pair steps in its own way: that is half of how one knows them. */
export function step(id: string, pan: number, loud: number) {
  if (id === 'f') { hush({ f: 420, to: 160, q: 0.7, dur: 0.12, vol: 0.05 * loud, pan }); return }
  const [f, v, wood] = ({ z: [150, 0.9, 0.62], b: [240, 0.8, 0.9], h: [200, 0.55, 0.75], n: [120, 0.4, 0.35], d: [620, 0.6, 0.5], m: [260, 0.7, 0.6] } as Record<string, [number, number, number]>)[id] ?? [180, 0.6, 0.5]
  if (hasSfx('passo-madeira')) sfx('passo-madeira', { vol: 0.5 * v * loud * wood, pan, rate: f / 190 > 2 ? 1.5 : 0.75 + f / 800 })
  hush({ f, to: f * 0.5, q: 1, dur: 0.07, vol: 0.12 * v * loud, pan })
  if (id === 'd') note({ f: 1150, to: 700, dur: 0.03, vol: 0.02 * loud, pan })
  if (id === 'n') note({ f: 1900 + R() * 300, to: 2300, type: 'triangle', dur: 0.05, vol: 0.004 * loud, pan })
}
/** One hit from every pair at once. */
export const together = () => { hush({ f: 170, to: 50, type: 'lowpass', dur: 0.22, vol: 0.5 }); note({ f: 74, to: 44, dur: 0.24, vol: 0.12 }); hush({ f: 900, to: 300, q: 0.8, dur: 0.05, vol: 0.12 }) }
export const pencil = (len: number) => { if (R() < 0.3 + len * 0.05) hush({ f: 2600 + R() * 1700, to: 2100 + R() * 1200, q: 1.7, dur: 0.05 + Math.min(0.07, len * 0.004), vol: 0.03 + Math.min(0.03, len * 0.002), attack: 0.008 }) }
export const flip = () => or('papel', { vol: 0.55 }, () => hush({ f: 1800, to: 4200, q: 0.6, dur: 0.24, vol: 0.06 }))
export const book = () => or('livro', { vol: 0.6 }, flip)
export const breath = (syl: number) => { for (let i = 0; i < syl; i++) hush({ f: 1700 + R() * 1500, q: 1.1, dur: 0.07, vol: 0.026, at: i * 0.085, attack: 0.02 }) }
export const bell = () => { for (const [f, v, d] of [[1180, 0.05, 0.8], [2370, 0.024, 0.5], [3190, 0.014, 0.3], [590, 0.02, 0.9]]) note({ f, dur: d, vol: v, pan: -0.5 }); hush({ f: 3000, q: 2, dur: 0.02, vol: 0.1, pan: -0.5 }) }
export const cloth = (down: boolean) => { hush({ f: down ? 900 : 300, to: down ? 240 : 800, q: 0.5, dur: down ? 0.75 : 1.5, vol: 0.13, attack: 0.1 }); sfx('tecido', { vol: 0.5 }) }
export const landed = () => { hush({ f: 200, to: 60, type: 'lowpass', dur: 0.3, vol: 0.34 }); sfx('tecido', { vol: 0.6 }) }
export const chair = (pan: number) => or('cadeira', { vol: 0.5, pan }, () => hush({ f: 320, to: 260, q: 4, dur: 0.7, vol: 0.12, pan }))
export const torch = () => { or('metal', { vol: 0.45, rate: 1.3 }, () => note({ f: 1300, to: 900, dur: 0.12, vol: 0.05 })); for (let i = 0; i < 7; i++) hush({ f: 700 - i * 40, q: 3, dur: 0.05, vol: 0.07 - i * 0.008, at: 0.3 + i * (0.09 + i * 0.012), pan: -i * 0.1 }) }
export const click = () => or('botao', { vol: 0.5 }, () => hush({ f: 1500, q: 2, dur: 0.02, vol: 0.12 }))
export const wings = () => { sfx('asas-papel', { vol: 0.35, rate: 0.8 }); for (let i = 0; i < 26; i++) hush({ f: 500 + R() * 500, to: 300, q: 0.9, dur: 0.06, vol: 0.05 * (1 - i / 30), at: 0.1 + i * 0.1 + R() * 0.05, pan: R() * 1.4 - 0.7 }) }

export function applause(secs: number, k = 1) { const n = Math.round(secs * 46); for (let i = 0; i < n; i++) { const q = i / n; hush({ f: 850 + R() * 1500, q: 1.3, dur: 0.028, vol: k * 0.075 * Math.sin(Math.PI * Math.min(1, q * 1.6 + 0.12)) * (0.4 + R()), at: q * secs + R() * 0.05, pan: R() * 1.6 - 0.8 }) } }
export const clap = (at = 0) => { hush({ f: 1050, q: 1, dur: 0.045, vol: 0.22, at, pan: 0.1 }); hush({ f: 1050, q: 1, dur: 0.1, vol: 0.04, at: at + 0.09, pan: 0.3 }) }
export function laugh(k = 1, many = 5) { for (let v = 0; v < many; v++) { const f = v % 2 ? 210 + R() * 90 : 120 + R() * 50, t0 = R() * 0.5, pan = R() * 1.4 - 0.7; for (let i = 0; i < 5 + R() * 4; i++) { const at = t0 + i * (0.15 + R() * 0.02), d = 1 - i * 0.09; note({ f: f * (1.18 - i * 0.03), to: f * (0.98 - i * 0.03), type: 'sawtooth', dur: 0.085, vol: 0.014 * k * d, at, pan, attack: 0.012 }); hush({ f: 1200 + R() * 500, q: 1.6, dur: 0.08, vol: 0.03 * k * d, at, pan }) } } }
export function cough(pan = R() * 1.4 - 0.7) { for (const at of [0, 0.32]) { hush({ f: 700, to: 340, q: 0.8, dur: 0.13, vol: 0.13, at, pan }); note({ f: 190, to: 130, type: 'sawtooth', dur: 0.1, vol: 0.02, at, pan }) } }
export function boo() { for (let v = 0; v < 9; v++) { const f = 105 + R() * 90, at = R() * 0.8, pan = R() * 1.6 - 0.8; note({ f: f * 1.06, to: f * 0.92, type: 'sawtooth', dur: 1.5 + R(), vol: 0.013, at, pan, attack: 0.2 }); hush({ f: 360, q: 1.4, dur: 1.4, vol: 0.05, at, pan, attack: 0.2 }) } }

/** Until there are recordings: one murmur to a syllable, in their own pitch. */
export function syllable(who: Say['w'], i: number, last: boolean, o: { far?: boolean; low?: boolean; pan?: number } = {}) {
  const base = { z: 178, b: 126, h: 208, m: 98 }[who], f = base * 2 ** (((Math.sin(i * 2.1) * 2.2) + (last ? -3 : 0)) / 12), v = o.far ? 0.006 : o.low ? 0.008 : 0.014
  note({ f, to: f * 0.95, type: who === 'm' ? 'triangle' : 'sawtooth', dur: 0.11, vol: v * (who === 'm' ? 2 : 1), pan: o.pan, attack: 0.014 })
  hush({ f: o.far ? 500 : 1300 + (i % 3) * 420, q: 2.4, dur: 0.06, vol: v * 1.5, pan: o.pan })
}
/** They all say it. */
export const chorus = (i: number, last: boolean) => { for (const [b, p] of [[126, 0.2], [101, -0.5], [189, -0.2], [252, 0.5]]) { const f = b * 2 ** ((last ? -2 : 0) / 12); note({ f, to: f * 0.98, type: 'sawtooth', dur: 0.15, vol: 0.011, pan: p, attack: 0.02 }) } hush({ f: 900 + (i % 2) * 500, q: 2, dur: 0.07, vol: 0.02 }) }

/** The dance at the end, on somebody's old accordion. Returns a stop. */
export function waltz(): () => void {
  const M = [[74, 2], [78, 1], [81, 2], [78, 1], [79, 2], [76, 1], [73, 3], [76, 2], [79, 1], [83, 2], [79, 1], [81, 2], [78, 1], [74, 3]], B = [50, 50, 57, 57, 52, 52, 57, 50]
  const hz = (m: number) => 440 * 2 ** ((m - 69) / 12), q = 0.36
  const bar = (n: number) => { const at = 0; note({ f: hz(B[n % 8]), type: 'triangle', dur: 0.3, vol: 0.05, at }); for (const k of [1, 2]) for (const c of [12, 16, 19]) note({ f: hz(B[n % 8] + c), type: 'square', dur: 0.12, vol: 0.004, at: at + k * q }) }
  let n = 0, i = 0, left = 0
  const go = () => { bar(n++); let t = left; while (t < 3 && i < 400) { const [m, l] = M[i++ % M.length]; for (const d of [0, 0.06]) note({ f: hz(m + d), type: 'sawtooth', dur: l * q * 0.92, vol: 0.011, at: t * q, attack: 0.03 }); t += l } left = t - 3 }
  go()
  const id = window.setInterval(go, q * 3000)
  return () => clearInterval(id)
}

/** The house behind: how many are there and how much they stir. And the hum of the lamps. */
export const house = { set: (_v: number, _s = 1) => {} }
export const scene: SceneBuilder = (c, out, noise) => {
  const all = c.createGain(); all.gain.value = 0; all.connect(out)
  const band = (f: number, q: number, v: number, type: BiquadFilterType, to: AudioNode) => { const n = noise(), b = c.createBiquadFilter(), g = c.createGain(); b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = v; n.connect(b).connect(g).connect(to); n.start(); return { n, g } }
  const low = band(240, 0.7, 0.3, 'bandpass', all), mid = band(520, 0.9, 0.2, 'bandpass', all), air = band(130, 0.5, 0.05, 'lowpass', out)
  const lfo = [[0.31, 0.12, low], [0.83, 0.09, mid], [1.9, 0.05, mid]].map(([f, v, t]) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f as number; g.gain.value = v as number; o.connect(g).connect((t as typeof low).g.gain); o.start(); return o })
  const hum = c.createOscillator(), hg = c.createGain(); hum.type = 'triangle'; hum.frequency.value = 100; hg.gain.value = 0.004; hum.connect(hg).connect(out); hum.start()
  house.set = (v, s = 1) => all.gain.setTargetAtTime(v, c.currentTime, s / 3)
  return { nodes: [low.n, mid.n, air.n, hum, ...lfo], end: () => { house.set = () => {} } }
}
