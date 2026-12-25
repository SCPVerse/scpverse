// SCP-1733: what comes out of the television, and what the machine on the desk sounds like. All made here.
import { hush, note, type SceneBuilder } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'

const or = (name: string, o: Parameters<typeof sfx>[1], made: () => void) => (hasSfx(name) ? void sfx(name, o) : made())
const R = Math.random

export const bounce = (pan: number, vol = 1) => { hush({ f: 210, to: 90, type: 'lowpass', dur: 0.09, vol: 0.2 * vol, pan }); note({ f: 128, to: 74, dur: 0.07, vol: 0.08 * vol, pan }) }
export const squeak = (pan: number, vol = 1) => note({ f: 1500 + R() * 900, to: 2300 + R() * 700, type: 'triangle', dur: 0.05 + R() * 0.05, vol: 0.008 * vol, pan, attack: 0.012 })
export const swish = () => { hush({ f: 3400, to: 1500, q: 0.8, dur: 0.24, vol: 0.07, pan: 0.5 }); hush({ f: 900, to: 300, q: 0.6, dur: 0.2, vol: 0.04, at: 0.08, pan: 0.5 }) }
export const rim = (pan: number) => { note({ f: 246, type: 'triangle', dur: 0.5, vol: 0.06, pan }); note({ f: 618, dur: 0.3, vol: 0.025, pan }); hush({ f: 420, to: 140, q: 0.8, dur: 0.12, vol: 0.12, pan }) }
export const smack = (pan: number) => { hush({ f: 1300, to: 340, q: 0.7, dur: 0.07, vol: 0.2, pan }); hush({ f: 260, to: 90, type: 'lowpass', dur: 0.12, vol: 0.16, pan }) }
export const whistle = () => { for (let i = 0; i < 7; i++) note({ f: i % 2 ? 2520 : 2380, type: 'square', dur: 0.035, vol: 0.006, at: i * 0.036 }) }
export const shove = () => or('porta-metal', { vol: 0.22, rate: 0.8 }, () => { hush({ f: 190, to: 60, type: 'lowpass', dur: 0.26, vol: 0.2, pan: 0.2 }); note({ f: 84, to: 50, dur: 0.2, vol: 0.07, pan: 0.2 }) })
export const shut = () => or('porta-pesada', { vol: 0.24, pan: 0.25 }, () => { hush({ f: 240, to: 60, type: 'lowpass', dur: 0.3, vol: 0.18, pan: 0.2 }) })

/** One frame under the finger: a detent and a breath of the picture's own sound. */
export const frame = (dir: number, fast: number) => { hush({ f: dir > 0 ? 2300 : 1500, q: 3, dur: 0.012, vol: 0.035 }); if (fast > 0.2) hush({ f: 500 + fast * 500, to: dir > 0 ? 700 : 300, q: 1.2, dur: 0.05, vol: 0.02 * fast }) }
export const key = () => or('botao', { vol: 0.5 }, () => hush({ f: 1200, to: 500, q: 1, dur: 0.05, vol: 0.12 }))
export const pen = () => or('caneta', { vol: 0.5 }, () => { for (let i = 0; i < 5; i++) hush({ f: 3000 + R() * 1500, q: 1.6, dur: 0.06, vol: 0.03, at: i * 0.11 }) })
/** The wax pencil on the glass. */
export const wax = () => { hush({ f: 1900, to: 2700, q: 2.4, dur: 0.18, vol: 0.05, attack: 0.03 }); hush({ f: 2500, to: 1700, q: 2.4, dur: 0.2, vol: 0.045, at: 0.17, attack: 0.03 }) }
export const nope = () => hush({ f: 800, q: 2, dur: 0.03, vol: 0.05 })
export const buzz = () => { for (const t of [0, 0.19]) note({ f: 415, type: 'square', dur: 0.1, vol: 0.02, at: t }) }
export const plug = () => or('trinco', { vol: 0.7 }, () => { hush({ f: 900, to: 200, q: 0.8, dur: 0.08, vol: 0.24 }) })
export const dies = () => { note({ f: 124, to: 30, type: 'triangle', dur: 0.9, vol: 0.06 }); hush({ f: 1600, to: 90, q: 0.7, dur: 0.7, vol: 0.05 }) }
export const back = () => or('fita-sai', { vol: 0.45 }, () => hush({ f: 400, to: 2200, q: 0.8, dur: 0.5, vol: 0.07 }))
export const paper = () => or('papel', { vol: 0.5 }, () => hush({ f: 3200, to: 5200, q: 0.6, dur: 0.22, vol: 0.05 }))

/** Until there are recordings, each of them mumbles in their own way. */
export function mumble(who: 'otto' | 'ruy' | 'nora' | 'lia' | 'press' | 'ines', text: string, vol = 1) {
  const n = Math.min(24, Math.round(text.length / 3.2))
  const [base, gap] = { otto: [156, 0.088], ruy: [112, 0.115], nora: [188, 0.125], lia: [226, 0.1], press: [208, 0.092], ines: [198, 0.1] }[who]
  for (let i = 0; i < n; i++) {
    const f = base * 2 ** ((Math.sin(i * 1.9) * 2.4 + (i > n - 3 ? -3 : 0)) / 12)
    note({ f, to: f * 0.95, type: 'sawtooth', dur: gap * 0.8, vol: 0.07 * vol, at: i * gap })
    if (i % 3 === 1) hush({ f: who === 'ines' ? 1500 : 1900, q: 2.6, dur: 0.05, vol: 0.07 * vol, at: i * gap })
  }
}

/** The hall: how loud the people are, how open the sound is (the wheel closes it), and the fan of the recorder. */
export const hall = { set: (_loud: number, _open: number, _fast = 0.25) => {}, off: () => {} }
export const scene: SceneBuilder = (c, out, noise) => {
  const tv = c.createGain(), lid = c.createBiquadFilter(), room = c.createGain()
  lid.type = 'lowpass'; lid.frequency.value = 300
  tv.gain.value = 0
  tv.connect(lid).connect(out)
  room.connect(out)
  const band = (f: number, q: number, v: number, type: BiquadFilterType, to: AudioNode) => {
    const n = noise(), b = c.createBiquadFilter(), g = c.createGain()
    b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = v
    n.connect(b).connect(g).connect(to); n.start()
    return { n, g }
  }
  const osc = (f: number, v: number, to: AudioNode | AudioParam) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g); if (to instanceof AudioParam) g.connect(to); else g.connect(to); o.start(); return o }
  const low = band(260, 0.6, 0.5, 'bandpass', tv), mid = band(620, 0.8, 0.38, 'bandpass', tv), high = band(1500, 0.7, 0.14, 'bandpass', tv)
  // voices rise and fall inside it
  const lfo = [osc(0.23, 0.1, low.g.gain), osc(0.61, 0.09, mid.g.gain), osc(1.7, 0.05, mid.g.gain), osc(0.37, 0.05, high.g.gain)]
  const fan = band(140, 0.5, 0.05, 'lowpass', room), hum = osc(100, 0.004, room), whine = osc(200, 0.002, room)
  hall.set = (v, o, s = 0.25) => { tv.gain.setTargetAtTime(v, c.currentTime, s); lid.frequency.setTargetAtTime(240 + o * 5200, c.currentTime, s * 0.6) }
  hall.off = () => { tv.gain.setTargetAtTime(0, c.currentTime, 0.12); room.gain.setTargetAtTime(0.12, c.currentTime, 0.5) }
  return { nodes: [low.n, mid.n, high.n, fan.n, hum, whine, ...lfo], end: () => { hall.set = () => {}; hall.off = () => {} } }
}
