// SCP-3008, rebuilt: what the place sounds like. Everything has a made-up version for now; a recorded one, when it
// exists (src/audio/samples-list.ts), plays instead. Nothing here is the only way to learn something.
import { hush, note, type SceneBuilder } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'

const or = (name: string, o: Parameters<typeof sfx>[1], made: () => void) => (hasSfx(name) ? void sfx(name, o) : made())

/** The ceiling lights going off: a switch the size of a street. near: 0 far, 1 overhead. */
export const bang = (near: number, pan = 0) => {
  hush({ f: 90 + near * 40, to: 34, type: 'lowpass', dur: 0.5 + near * 0.6, vol: 0.12 + near * 0.42, pan })
  note({ f: 62, to: 28, type: 'sine', dur: 0.4 + near * 0.5, vol: 0.08 + near * 0.2, pan })
  hush({ f: 1500, to: 300, q: 0.7, dur: 0.05, vol: 0.03 + near * 0.12, pan })
  hush({ f: 420, to: 120, q: 0.6, dur: 1.4, vol: 0.015 + near * 0.03, at: 0.12, pan })
}
export const chime = () => [659, 523, 587, 392].forEach((f, i) => note({ f, type: 'triangle', dur: 0.7, vol: 0.035, at: i * 0.26 }))
export const step = (soft: boolean) => or('passo-concreto', { vol: soft ? 0.14 : 0.2 }, () => hush({ f: soft ? 220 : 340, to: 130, type: 'lowpass', dur: 0.07, vol: soft ? 0.05 : 0.07 }))
/** Their steps: slower and heavier than yours. */
export const tread = (vol: number, pan: number) => {
  hush({ f: 150, to: 60, type: 'lowpass', dur: 0.13, vol: 0.2 * vol, pan })
  note({ f: 70, to: 45, dur: 0.1, vol: 0.05 * vol, pan })
}
/** Your own steps with the box in your arms: lower, one foot heavier than the other, and what is inside moves. */
export const laden = (left: boolean) => {
  step(false)
  hush({ f: left ? 150 : 128, to: 46, type: 'lowpass', dur: 0.24, vol: 0.26 })
  note({ f: left ? 74 : 64, to: 40, type: 'sine', dur: 0.2, vol: 0.075 })
  hush({ f: 1500, to: 620, q: 0.9, dur: 0.07, vol: 0.036, at: 0.1 })
  hush({ f: 1900, to: 760, q: 0.9, dur: 0.06, vol: 0.026, at: 0.2 })
}
export const thud = (vol: number, pan: number) => or('batida-porta', { vol, pan }, () => {
  hush({ f: 240, to: 70, type: 'lowpass', dur: 0.2, vol: 0.34 * vol, pan })
  note({ f: 96, to: 52, type: 'triangle', dur: 0.16, vol: 0.12 * vol, pan })
  hush({ f: 2400, q: 2, dur: 0.05, vol: 0.02 * vol, at: 0.05, pan })
})
/** Furniture dragged over the floor by somebody on the other side. */
export const creak = (vol: number, pan: number) => note({ f: 170 + Math.random() * 60, to: 120, type: 'sawtooth', dur: 0.28, vol: 0.012 * vol, pan, attack: 0.06 })
export const crash = (pan: number) => {
  thud(1, pan)
  for (let i = 0; i < 7; i++) hush({ f: 500 + Math.random() * 1400, to: 180, q: 0.8, dur: 0.16, vol: 0.1, at: 0.05 + i * 0.07 + Math.random() * 0.05, pan })
}
export const lift = () => or('cadeira', { vol: 0.4 }, () => { hush({ f: 420, to: 700, q: 0.8, dur: 0.18, vol: 0.06 }); note({ f: 150, to: 210, type: 'triangle', dur: 0.12, vol: 0.03 }) })
export const setDown = (w: number) => { hush({ f: 260, to: 80, type: 'lowpass', dur: 0.16, vol: 0.14 + w * 0.08 }); note({ f: 110, to: 62, type: 'triangle', dur: 0.14, vol: 0.07 }) }
/** There is no room for it there. */
export const nope = () => hush({ f: 190, to: 110, type: 'lowpass', dur: 0.12, vol: 0.16 })
/** One of them folding: cardboard, not a body. */
export const fold = (pan: number) => {
  for (let i = 0; i < 6; i++) hush({ f: 900 + i * 180, to: 420, q: 0.9, dur: 0.09, vol: 0.09, at: i * 0.12, pan })
  hush({ f: 300, to: 90, type: 'lowpass', dur: 0.2, vol: 0.16, at: 0.78, pan })
}
export const paper = () => or('papel', { vol: 0.5 }, () => hush({ f: 3200, to: 5200, q: 0.6, dur: 0.22, vol: 0.05 }))
export const lampOn = () => { hush({ f: 2600, q: 3, dur: 0.03, vol: 0.12 }); note({ f: 1180, dur: 0.05, vol: 0.02, at: 0.02 }) }
export const ring = (vol: number, pan: number) => or('telefone', { vol: vol * 0.7, pan }, () => {
  for (const t of [0, 0.42]) for (let i = 0; i < 7; i++) note({ f: i % 2 ? 1320 : 1050, type: 'triangle', dur: 0.05, vol: 0.05 * vol, at: t + i * 0.045, pan })
})
export const eat = () => [0, 0.3, 0.6].forEach((at) => hush({ f: 700, to: 300, q: 1.2, dur: 0.08, vol: 0.05, at }))
export const doors = (vol: number, pan: number) => { note({ f: 988, dur: 0.5, vol: 0.05 * vol, pan }); note({ f: 1318, dur: 0.7, vol: 0.05 * vol, pan, at: 0.18 }); hush({ f: 900, to: 1900, q: 0.5, dur: 0.8, vol: 0.05 * vol, pan, at: 0.1 }) }
export const breathIn = () => hush({ f: 600, to: 1100, q: 1.4, dur: 0.5, vol: 0.03, attack: 0.2 })
/** People, loudspeaker, telephone and the staff, each with a mumble of their own until there are recordings. */
export function mumble(who: 'pa' | 'staff' | 'phone' | 'low' | 'high', text: string, vol = 1, pan = 0) {
  const n = Math.min(26, Math.round(text.length / 3.1))
  const base = { pa: 236, staff: 118, phone: 205, low: 128, high: 214 }[who]
  for (let i = 0; i < n; i++) {
    // the staff never change their tune: that is what is wrong with it
    const sway = who === 'staff' ? [0, 2, 4, 2, 0, -1][i % 6] : who === 'phone' ? Math.floor(Math.random() * 11) - 5 : Math.sin(i * 1.7) * 2 + (i > n - 3 ? -3 : 0)
    const at = i * (who === 'staff' ? 0.125 : 0.1) + (who === 'phone' ? Math.random() * 0.05 : 0)
    const f = base * 2 ** (sway / 12)
    note({ f, to: f * 0.96, type: who === 'staff' ? 'triangle' : 'sawtooth', dur: 0.085, vol: (who === 'staff' ? 0.05 : 0.011) * vol, at, pan })
    if (i % 3 === 0) hush({ f: who === 'pa' ? 1700 : 1200, q: 2.5, dur: 0.05, vol: 0.012 * vol, at, pan })
  }
}

/** Day: air and a waltz from the ceiling. Night: the building without its lights. set() crosses from one to the other. */
export const air = { set: (_night: number) => {} }
export const scene: SceneBuilder = (c, out, noise) => {
  const day = c.createGain()
  const night = c.createGain()
  day.connect(out)
  night.connect(out)
  night.gain.value = 0
  const wind = (f0: number, v: number, to: AudioNode) => {
    const n = noise()
    const f = c.createBiquadFilter()
    const g = c.createGain()
    f.type = 'lowpass'
    f.frequency.value = f0
    g.gain.value = v
    n.connect(f).connect(g).connect(to)
    n.start()
    return n
  }
  const osc = (type: OscillatorType, f: number, v: number, to: AudioNode) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.value = f
    g.gain.value = v
    o.connect(g).connect(to)
    o.start()
    return o
  }
  const tune = osc('triangle', 392, 0.011, day)
  const under = osc('sine', 98, 0.02, day)
  const q = [392, 494, 587, 784, 587, 494, 440, 523, 659, 880, 659, 523, 370, 494, 587, 740, 587, 494, 392, 494, 587, 494, 440, 392]
  const b = [98, 110, 92.5, 98]
  for (let i = 0; i < 1400; i++) {
    tune.frequency.setValueAtTime(q[i % q.length], c.currentTime + i * 0.42)
    if (i % 6 === 0) under.frequency.setValueAtTime(b[(i / 6) % 4], c.currentTime + i * 0.42)
  }
  const nodes = [wind(320, 0.05, day), wind(120, 0.17, night), tune, under, osc('sine', 100, 0.007, day), osc('sine', 41, 0.06, night), osc('sine', 43.4, 0.045, night)]
  air.set = (n) => {
    day.gain.setTargetAtTime(1 - n, c.currentTime, n > 0.5 ? 0.05 : 1.2)
    night.gain.setTargetAtTime(n, c.currentTime, 0.8)
  }
  return { nodes, end: () => void (air.set = () => {}) }
}
