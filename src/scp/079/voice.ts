// The voice of SCP-079, made here out of one buzz and one hiss: no recording, no model. A pulse goes through three
// resonances that move with each letter, a second path hisses for s, f and x, and everything is squeezed into
// 32 steps and a small loudspeaker, the way speech chips of its age did it. It also sets the pace of the typing:
// a letter lands on the screen when it is said.
import type { Lang } from '../../i18n'
import { duck, graph, isMuted } from '../../audio/sound'
import { isCalm } from '../../ui/calm'

/** Buzz loudness, three resonances, hiss loudness and pitch, length in ms, and whether it starts with a closed mouth. */
interface Phone { v: number; f: [number, number, number]; h: number; hz: number; ms: number; stop?: boolean }
const p = (v: number, f: [number, number, number], h = 0, hz = 3000, ms = 62, stop = false): Phone => ({ v, f, h, hz, ms, stop })
const V: Record<string, Phone> = {
  a: p(1, [740, 1230, 2500], 0, 0, 96), e: p(0.9, [470, 1880, 2560], 0, 0, 84), i: p(0.8, [290, 2240, 2980], 0, 0, 78), o: p(0.95, [480, 860, 2440], 0, 0, 90), u: p(0.8, [320, 780, 2280], 0, 0, 78),
  m: p(0.42, [250, 980, 2200]), n: p(0.42, [250, 1620, 2420]), l: p(0.5, [360, 1080, 2620], 0, 0, 56), r: p(0.5, [420, 1300, 1720], 0.03, 1800, 50), w: p(0.5, [300, 720, 2200], 0, 0, 50),
  b: p(0.3, [220, 860, 2200], 0.05, 700, 54, true), d: p(0.3, [220, 1660, 2600], 0.08, 3400, 50, true), g: p(0.3, [220, 1960, 2500], 0.07, 1900, 54, true),
  p: p(0, [300, 900, 2300], 0.16, 800, 62, true), t: p(0, [300, 1700, 2600], 0.2, 4200, 58, true), k: p(0, [300, 1900, 2500], 0.2, 1900, 62, true),
  s: p(0, [300, 1700, 2600], 0.17, 5600, 82), z: p(0.32, [260, 1700, 2600], 0.11, 5200, 72), f: p(0, [300, 1200, 2400], 0.12, 6800, 74), v: p(0.34, [250, 1150, 2350], 0.06, 5000, 56), x: p(0, [300, 1900, 2600], 0.2, 2700, 86), j: p(0.34, [270, 1900, 2600], 0.13, 2600, 70), h: p(0, [500, 1500, 2500], 0.08, 1500, 50),
}
const DIGIT: Record<Lang, string[]> = { en: ['ziro', 'uan', 'tu', 'tri', 'for', 'faiv', 'siks', 'seven', 'eit', 'nain'], 'pt-BR': ['zero', 'um', 'dois', 'treis', 'kuatro', 'sinko', 'seis', 'sete', 'oito', 'nove'] }
/** One letter to the sounds it makes. Rough on purpose: it reads letters, not words. */
function sounds(t: string, i: number, L: Lang): string {
  const c = t[i]
  const n = t[i + 1] ?? ''
  const b = t[i - 1] ?? ''
  if (/\d/.test(c)) return DIGIT[L][Number(c)]
  if (c === 'c') return n === 'h' ? 'x' : /[eiy]/.test(n) ? 's' : 'k'
  if (c === 'h') return /[clnst]/.test(b) || L !== 'en' ? '' : 'h'
  if (c === 's') return n === 'h' ? 'x' : L !== 'en' && /[aeiou]/.test(b) && /[aeiou]/.test(n) ? 'z' : b === 's' ? '' : 's'
  if (c === 'q') return 'k'
  if (c === 'u' && b === 'q') return 'w'
  if (c === 'y') return 'i'
  if (c === 'e' && L === 'en' && !/[a-z]/.test(n) && /[a-z]/.test(b) && /[aeiou]/.test(t.slice(Math.max(0, i - 5), i))) return ''
  if (/[a-z]/.test(c) && c === b && !/[aeou]/.test(c)) return ''
  return V[c] ? c : ''
}
interface Step { at: number; ph: Phone | null; ms: number }
export interface Plan { /** When each character of the text is due, in ms. */ at: number[]; total: number; steps: Step[] }
export function plan(text: string, L: Lang): Plan {
  const t = text.normalize('NFC').toLowerCase().replace(/ç/g, 's').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const at: number[] = []
  const steps: Step[] = []
  let ms = 0
  for (let i = 0; i < t.length; i++) {
    at.push(ms)
    const list = [...sounds(t, i, L)]
    for (const q of list) {
      steps.push({ at: ms, ph: V[q], ms: V[q].ms })
      ms += V[q].ms
    }
    if (/\d/.test(t[i])) ms += 40
    const gap = /[.!?]/.test(t[i]) ? 260 : /[,:]/.test(t[i]) ? 150 : t[i] === ' ' ? 46 : list.length ? 0 : 8
    if (gap) steps.push({ at: ms, ph: null, ms: gap })
    ms += gap
  }
  return { at, total: ms, steps }
}

const crush = (() => {
  const c = new Float32Array(1024)
  for (let i = 0; i < 1024; i++) c[i] = Math.round((i / 511.5 - 1) * 16) / 16
  return c
})()

/** Whether anybody would hear it: the typing slows down to the voice only then. */
export const audible = () => !!graph() && !isMuted()
/** Says it. Returns a stop. `heat` goes from 0 to 1: the angrier, the higher and harder. */
export function talk(q: Plan, text: string, heat = 0): () => void {
  const g = graph()
  if (!g || isMuted()) return () => {}
  const c = g.ctx
  const t0 = c.currentTime + 0.03
  const buzz = c.createOscillator()
  const hiss = g.noise()
  const vo = c.createGain()
  const ho = c.createGain()
  const hf = c.createBiquadFilter()
  const mix = c.createGain()
  const step = c.createWaveShaper()
  const lo = c.createBiquadFilter()
  const hi = c.createBiquadFilter()
  const out = c.createGain()
  buzz.type = 'sawtooth'
  vo.gain.value = ho.gain.value = 0
  hf.type = 'bandpass'
  hf.Q.value = 1.6
  step.curve = crush
  lo.type = 'highpass'
  lo.frequency.value = 260
  hi.type = 'lowpass'
  hi.frequency.value = 3300
  // loud into the 32 steps, or everything soft would be rounded down to nothing; quiet again on the way out
  mix.gain.value = 4.5
  out.gain.value = isCalm() ? 0.09 : 0.14
  const form = [1, 0.62, 0.3].map((v, i) => {
    const f = c.createBiquadFilter()
    const a = c.createGain()
    f.type = 'bandpass'
    f.Q.value = [6, 11, 14][i]
    a.gain.value = v * 1.7
    vo.connect(f).connect(a).connect(mix)
    return f.frequency
  })
  buzz.connect(vo)
  hiss.connect(hf).connect(ho).connect(mix)
  mix.connect(step).connect(lo).connect(hi).connect(out).connect(g.speech)
  const base = 84 + heat * 34
  buzz.frequency.setValueAtTime(base * 1.08, t0)
  const ask = /\?\s*$/.test(text)
  let word = 0
  for (const s of q.steps) {
    const t = t0 + s.at / 1000
    const d = s.ms / 1000
    if (!s.ph) {
      vo.gain.setTargetAtTime(0, t, 0.006)
      ho.gain.setTargetAtTime(0, t, 0.006)
      // the pitch changes between words, in steps, never inside one
      const left = 1 - s.at / Math.max(1, q.total)
      word++
      buzz.frequency.setValueAtTime(base * (0.93 + 0.13 * left + (word % 2 ? 0.035 : 0) + (ask && left < 0.3 ? 0.22 : 0)), t + d * 0.5)
      continue
    }
    const on = s.ph.stop ? t + d * 0.42 : t
    if (s.ph.stop) {
      vo.gain.setTargetAtTime(s.ph.v * 0.12, t, 0.004)
      ho.gain.setTargetAtTime(0, t, 0.004)
    }
    s.ph.f.forEach((f, i) => form[i].setTargetAtTime(f, t, 0.011))
    vo.gain.setTargetAtTime(s.ph.v * 0.34, on, 0.007)
    if (s.ph.hz) hf.frequency.setValueAtTime(s.ph.hz, on)
    ho.gain.setTargetAtTime(s.ph.h, on, 0.004)
    if (s.ph.stop) ho.gain.setTargetAtTime(0, on + d * 0.3, 0.008)
  }
  const end = t0 + q.total / 1000
  vo.gain.setTargetAtTime(0, end, 0.01)
  ho.gain.setTargetAtTime(0, end, 0.01)
  const up = duck()
  buzz.start(t0)
  hiss.start(t0)
  buzz.stop(end + 0.15)
  hiss.stop(end + 0.15)
  let over = false
  const finish = () => {
    if (over) return
    over = true
    up()
    window.setTimeout(() => out.disconnect(), 200)
  }
  buzz.onended = finish
  return () => {
    if (over) return
    out.gain.setTargetAtTime(0, c.currentTime, 0.012)
    try {
      buzz.stop(c.currentTime + 0.08)
      hiss.stop(c.currentTime + 0.08)
    } catch { /* already over */ }
    finish()
  }
}
