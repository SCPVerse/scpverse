// Achados e perdidos: every thing has its own sound, made here. Nothing is recorded.
import { bed, duck, graph, hush, isMuted, note, type SceneBuilder } from '../../audio/sound'
import { rnd } from './pvachados-draw'
import type { Id } from './pvachados-words'
const r = () => 0.9 + Math.random() * 0.2

// ---- the depot
export const DEPOT: SceneBuilder = (c, out, noise) => {
  const n = noise(), lp = c.createBiquadFilter(), g = c.createGain()
  lp.type = 'lowpass'; lp.frequency.value = 210; g.gain.value = 0.045
  n.connect(lp).connect(g).connect(out)
  const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = 100; og.gain.value = 0.004; o.connect(og).connect(out)
  n.start(); o.start()
  return { nodes: [n, o] }
}
export const rustle = (k: number, pan = 0) => { hush({ f: 2600 * r(), to: 1500, q: 0.7, dur: 0.1 + k * 0.1, vol: 0.05 * k + 0.012, pan }); hush({ f: 5200, q: 1.5, dur: 0.05, vol: 0.03 * k, at: 0.04, pan }) }
export const card = (k: number, pan = 0) => { hush({ f: 170, q: 0.8, type: 'lowpass', dur: 0.14, vol: 0.34 * k, pan }); note({ f: 92, to: 60, dur: 0.12, vol: 0.09 * k, pan }) }
/** What the fingers find under the paper, before the eyes do. */
export function feel(id: Id, pan = 0) {
  if (id === 'globe' || id === 'mirror') note({ f: id === 'globe' ? 1480 : 1130, dur: 0.22, vol: 0.02, pan })
  else if (id === 'can' || id === 'sharpener') { note({ f: 620, type: 'triangle', dur: 0.09, vol: 0.035, pan }); note({ f: 1710, dur: 0.12, vol: 0.012, pan }) }
  else if (id === 'letter' || id === 'notebook') hush({ f: 3400, to: 2100, q: 0.9, dur: 0.16, vol: 0.05, pan })
  else if (id === 'flute' || id === 'ball') note({ f: id === 'flute' ? 480 : 300, to: 260, type: 'triangle', dur: 0.07, vol: 0.06, pan })
  else if (id === 'puck') card(0.4, pan)
  else hush({ f: 6200, q: 0.6, dur: 0.24, vol: 0.016, attack: 0.08, pan })
}
/** Set down on metal, or on the wood of the shelf. */
export function land(id: Id, wood: boolean, pan = 0) {
  if (id === 'feather') return hush({ f: 4200, q: 0.5, dur: 0.2, vol: 0.012, attack: 0.05, pan })
  if (id === 'letter' || id === 'notebook') return hush({ f: 1500, to: 500, q: 0.6, dur: 0.16, vol: id === 'letter' ? 0.05 : 0.12, pan })
  note({ f: wood ? 150 : 118, to: 70, type: 'triangle', dur: 0.12, vol: 0.14, pan })
  if (!wood) note({ f: 1340 * r(), dur: 0.3, vol: 0.012, pan })
  feel(id, pan)
}

// ---- things
export const glass = (k: number, pan = 0) => { note({ f: 1760 * r(), dur: 0.5, vol: 0.035 * k, pan }); note({ f: 2637 * r(), dur: 0.36, vol: 0.018 * k, pan }) }
export const slosh = (k: number, pan = 0) => { hush({ f: 420, to: 900, q: 3, dur: 0.16, vol: 0.09 * k, attack: 0.04, pan }); hush({ f: 1100, to: 520, q: 5, dur: 0.13, vol: 0.05 * k, at: 0.1, pan }) }
/** The blast has no sound at all: what one hears is the depot going quiet. */
export const dull = () => { const f = duck(); window.setTimeout(f, 3200) }
export const ring = (pan = 0) => { note({ f: 2900, dur: 0.05, vol: 0.02, pan }); note({ f: 3700, dur: 0.04, vol: 0.014, at: 0.05, pan }) }
export const peel = (k: number, pan = 0) => { hush({ f: 1900 + k * 2200, q: 4, dur: 0.07, vol: 0.09, pan }); note({ f: 700 + k * 900, type: 'sawtooth', dur: 0.04, vol: 0.012, pan }) }
export const pop = (pan = 0) => { note({ f: 300, to: 760, type: 'triangle', dur: 0.08, vol: 0.12, pan }); hush({ f: 5000, q: 0.7, dur: 0.14, vol: 0.09, pan }) }
export const tink = (pan = 0) => { note({ f: 2100 * r(), dur: 0.16, vol: 0.03, pan }); note({ f: 3350 * r(), dur: 0.1, vol: 0.018, pan }) }
export const tin = (k: number, pan = 0) => { note({ f: 540 * r(), type: 'triangle', dur: 0.14, vol: 0.07 * k, pan }); note({ f: 1470 * r(), dur: 0.22, vol: 0.03 * k, pan }); hush({ f: 2400, q: 2, dur: 0.05, vol: 0.05 * k, pan }) }
export const shove = (pan = 0) => { hush({ f: 900, to: 2600, q: 0.8, dur: 0.22, vol: 0.05, attack: 0.03, pan }) }
/** Rubber against whatever stops it. */
export const knock = (k: number, pan = 0) => { note({ f: 210 * r(), to: 96, type: 'triangle', dur: 0.09, vol: 0.05 + 0.13 * k, pan }); hush({ f: 1250, q: 1.4, dur: 0.035, vol: 0.08 * k, pan }) }
export const wood = (k: number, pan = 0) => { note({ f: 760 * r(), to: 520, type: 'triangle', dur: 0.045, vol: 0.09 * k, pan }); hush({ f: 1900, q: 3, dur: 0.025, vol: 0.08 * k, pan }) }
export const apart = (pan = 0) => { for (let i = 0; i < 7; i++) { note({ f: 480 + rnd(i) * 720, type: 'triangle', dur: 0.04, vol: 0.06, at: i * 0.035, pan }) } note({ f: 180, to: 90, dur: 0.14, vol: 0.12, pan }) }
export const ratchet = (busy: boolean, pan = 0) => { hush({ f: busy ? 1500 : 2700, q: 5, dur: 0.028, vol: busy ? 0.15 : 0.07, pan }); if (busy) hush({ f: 680, q: 1.2, dur: 0.09, vol: 0.07, pan }) }
export const bell = (pan = 0) => { for (const [f, v] of [[1567, 0.08], [3140, 0.035], [4210, 0.018]]) note({ f, dur: 1.1, vol: v, pan }) }
export const paper = (k: number, pan = 0) => hush({ f: 2300 * r(), to: 3800, q: 0.7, dur: 0.12, vol: 0.11 * k, attack: 0.02, pan })
export const crease = (pan = 0) => { hush({ f: 1700, to: 4200, q: 0.8, dur: 0.24, vol: 0.13, attack: 0.02, pan }); card(0.25, pan) }
export const page = (pan = 0) => { hush({ f: 1200, to: 4600, q: 0.6, dur: 0.3, vol: 0.12, attack: 0.08, pan }) }
export const scratch = (k: number, pan = 0) => hush({ f: 3000 + k * 1800, q: 2.4, dur: 0.05, vol: 0.028 + 0.03 * k, pan })
export const nib = (pan = 0) => hush({ f: 4300 * r(), q: 5, dur: 0.035, vol: 0.05, pan })
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319]
export const shimmer = (n: number, pan = 0, k = 1) => { note({ f: PENTA[(n * 3) % 8], dur: 0.7, vol: 0.022 * k, attack: 0.03, pan }); note({ f: PENTA[(n * 3 + 2) % 8] * 2, dur: 0.5, vol: 0.008 * k, attack: 0.05, at: 0.06, pan }) }

/** Air in a pipe, for as long as somebody blows. Returns the end of the breath. */
export function blow(f: number, pan = 0): () => void {
  const q = graph()
  if (!q || isMuted()) return () => {}
  const c = q.ctx, t = c.currentTime, out = c.createGain(), p = c.createStereoPanner(), n = q.noise(), bp = c.createBiquadFilter(), ng = c.createGain()
  p.pan.value = pan; out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(1, t + 0.12)
  bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 3; ng.gain.value = 0.07
  n.connect(bp).connect(ng).connect(out)
  const os = [[1, 0.11], [2, 0.018], [3, 0.022]].map(([m, v]) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.value = v; o.connect(g).connect(out); o.start(); return o })
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5; lg.gain.value = f * 0.006; lfo.connect(lg); os.forEach((o) => lg.connect(o.frequency)); lfo.start(); n.start()
  out.connect(p).connect(q.fx)
  return () => { const e = c.currentTime; out.gain.cancelScheduledValues(e); out.gain.setTargetAtTime(0, e, 0.05); [...os, lfo, n].forEach((o) => o.stop(e + 0.4)) }
}
/** A man's voice made of two formants: the words are on the screen, the tune of them is here. */
export function mumble(text: string, seconds: number, pan = 0) {
  const q = graph()
  if (!q || isMuted()) return
  const V: Record<string, [number, number]> = { a: [760, 1250], e: [480, 1850], i: [300, 2200], o: [470, 860], u: [320, 700], y: [320, 2000] }
  const vow = [...text.toLowerCase().normalize('NFD')].map((c, i) => ({ c, i })).filter((k) => V[k.c])
  const c = q.ctx, t = c.currentTime + 0.12, o = c.createOscillator(), out = c.createGain(), p = c.createStereoPanner(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g1 = c.createGain(), g2 = c.createGain()
  o.type = 'sawtooth'; f1.type = f2.type = 'bandpass'; f1.Q.value = 7; f2.Q.value = 9; g1.gain.value = 1; g2.gain.value = 0.5; p.pan.value = pan; out.gain.setValueAtTime(0, t)
  const len = seconds - 0.4
  vow.forEach(({ c: v, i }, k) => {
    const at = t + (i / text.length) * len, [a, b] = V[v], end = i > text.length - 4
    f1.frequency.setTargetAtTime(a, at, 0.02); f2.frequency.setTargetAtTime(b, at, 0.02)
    o.frequency.setTargetAtTime((k % 5 === 1 ? 138 : 116) * (1 - (i / text.length) * 0.16) * (end ? 0.86 : 1), at, 0.03)
    out.gain.setTargetAtTime(0.17, at, 0.012); out.gain.setTargetAtTime(0.02, at + Math.min(0.11, (len / Math.max(1, vow.length)) * 0.6), 0.025)
  })
  out.gain.setTargetAtTime(0, t + len, 0.05)
  o.connect(f1).connect(g1).connect(out); o.connect(f2).connect(g2).connect(out); out.connect(p).connect(q.fx)
  o.start(t); o.stop(t + len + 0.4)
}

// ---- the radio: sixteen bars of a tune of our own, 100 beats a minute
export const BEAT = 0.6
const CH = [[174.6, 220, 261.6], [146.8, 174.6, 220], [196, 233.1, 293.7], [130.8, 164.8, 233.1]]
const BASS = [87.3, 73.4, 98, 65.4]
const MEL = [523, 0, 587, 523, 440, 0, 0, 349, 392, 440, 466, 392, 330, 0, 392, 0, 523, 587, 698, 587, 523, 440, 349, 0, 466, 440, 392, 330, 349, 0, 0, 0]
export function radioBeat(n: number, pan = 0) {
  const b = Math.floor(n / 4) % 4, k = n % 4
  note({ f: k % 2 ? BASS[b] * 1.5 : BASS[b], type: 'triangle', dur: 0.3, vol: 0.05, pan })
  if (k % 2) for (const f of CH[b]) note({ f, type: 'triangle', dur: 0.16, vol: 0.016, pan })
  const m = MEL[n % 32]
  if (m) { note({ f: m, type: 'square', dur: 0.34, vol: 0.011, pan }); note({ f: m, type: 'triangle', dur: 0.4, vol: 0.03, pan }) }
  hush({ f: 7000, q: 1, dur: 0.03, vol: k % 2 ? 0.02 : 0.009, pan })
}
export const knob = (pan = 0) => { hush({ f: 1800, q: 3, dur: 0.02, vol: 0.12, pan }); hush({ f: 3000, to: 1200, q: 2, dur: 0.25, vol: 0.04, at: 0.03, pan }) }
/** The hiss under the music. */
export const hiss = () => bed((_c, out, noise) => { const n = noise(), c = out.context, f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.6; g.gain.value = 0.006; n.connect(f).connect(g).connect(out); n.start(); return { nodes: [n] } })
