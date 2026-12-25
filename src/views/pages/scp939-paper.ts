// SCP-939: what the instruments draw. The paper strip under the window (one shape per word: a word said in the same
// breath comes out the same) and the ten pulses on the monitor.
import { note } from '../../audio/sound'
import { NAME, PITCH, TEAM, type Voice, type Who } from './scp939-lines'

const seed = (t: string) => {
  let a = 2166136261
  for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619)
  return () => {
    a = Math.imul(a ^ (a >>> 15), 2246822519) + 0x6d2b79f5
    return ((a ^ (a >>> 13)) >>> 0) / 4294967296
  }
}
/** One spoken line as bars from 0 to 1, with a gap after each word. `take` tells apart two ways of saying it. */
export function shape(who: Voice, text: string, take = ''): number[] {
  const o: number[] = []
  for (const w of text.toLowerCase().split(/\s+/)) {
    const r = seed(`${who}|${w.replace(/[^\p{L}]/gu, '')}|${take}`)
    const n = Math.max(3, Math.round(w.length * (1.2 + r() * 0.5)))
    const top = 0.35 + r() * 0.65
    for (let i = 0; i < n; i++) o.push(Math.sin(((i + 0.6) / n) * Math.PI) ** 0.7 * top * (0.35 + r() * 0.65))
    for (let i = 0; i < (/[.,?!…]$/.test(w) ? 5 : 2); i++) o.push(0)
  }
  return o
}
export interface Said { who: Voice; bars: number[]; you: boolean }
/** The strip, newest at the right. `head` is how much of the last line has been said, from 0 to 1. */
export function strip(cv: HTMLCanvasElement, all: Said[], head: number): void {
  const g = cv.getContext('2d')!
  const { width: W, height: H } = cv
  const q = H / 64
  const px = Math.max(1, devicePixelRatio || 1) > 2 ? 2 : Math.max(1, devicePixelRatio || 1)
  g.fillStyle = '#eadfc9'
  g.fillRect(0, 0, W, H)
  const step = 3.1 * q
  let right = W - 12 * q
  let first = true
  for (let i = all.length - 1; i >= 0 && right > 0; i--) {
    const s = all[i]
    const n = first ? Math.ceil(s.bars.length * head) : s.bars.length
    const left = right - n * step
    g.fillStyle = s.you ? '#a9977c' : '#3a1512'
    for (let k = 0; k < n; k++) {
      const h = Math.max(1.2 * q, s.bars[k] * H * 0.5)
      g.fillRect(left + k * step, H * 0.64 - h / 2, step * 0.56, h)
    }
    g.font = `600 ${14 * px}px 'Sofia Sans', sans-serif`
    g.fillStyle = s.you ? '#7d6c52' : '#6b2a22'
    g.fillText(NAME[s.who], left, 14.5 * px)
    right = left - 22 * q
    g.fillStyle = 'rgb(120 90 60 / 0.35)'
    g.fillRect(right + 11 * q, 6 * q, q, H - 12 * q)
    first = false
  }
  // feed holes
  g.fillStyle = '#2a1a19'
  for (let a = 9 * q; a < W; a += 22 * q) g.fillRect(a, H - 5 * q, 5 * q, 2.6 * q)
}
/** Without a recording, a wordless murmur follows the same shape. Said twice in one breath, it is the same tune. */
export function murmur(who: Voice, bars: number[], pan = 0): void {
  let on = false
  bars.forEach((b, i) => {
    if (b > 0.3 && !on) note({ f: PITCH[who] * (0.84 + b * 0.42), to: PITCH[who] * (0.8 + b * 0.3), type: 'triangle', dur: 0.12, vol: 0.03 + b * 0.035, at: i * 0.034, pan, attack: 0.02 })
    on = b > 0.3 && !(i % 5 === 4)
  })
}

/** How the two monitors of somebody are doing: beats a minute, 0 for stopped, null before they check in. */
export type Pulse = [number, number] | null
export interface Trace { pulse: Pulse; /** Seconds, on the monitor's own clock, at which the wearer pressed the button. */ press: number[] }
const beat = (a: number) => (a < 0.06 ? Math.sin((a / 0.06) * Math.PI) * 0.16 : a > 0.13 && a < 0.16 ? -0.16 : a >= 0.16 && a < 0.2 ? 1 - Math.abs(a - 0.18) / 0.02 : a >= 0.2 && a < 0.235 ? -0.3 : a > 0.32 && a < 0.46 ? Math.sin(((a - 0.32) / 0.14) * Math.PI) * 0.24 : 0)
/** A row of ten traces that sweep like the old ones: the bright point writes over what it wrote before. */
export function pulses(cv: HTMLCanvasElement, tr: Record<Who, Trace>, now: number, still: boolean): void {
  const g = cv.getContext('2d')!
  const { width: W, height: H } = cv
  const row = H / TEAM.length
  const span = 4.2
  g.clearRect(0, 0, W, H)
  const x0 = ((now % span) / span) * W
  TEAM.forEach((w, i) => {
    const { pulse, press } = tr[w]
    for (let m = 0; m < 2; m++) {
      const y = row * (i + 0.31 + m * 0.42)
      const bpm = pulse?.[m] ?? 0
      g.strokeStyle = !pulse ? '#3b3431' : bpm ? '#c9f0dc' : '#b0594c'
      g.lineWidth = Math.max(1.3, H / 260)
      g.beginPath()
      for (let a = 0; a <= W; a += 2) {
        // the time at which this column was written
        const ago = a <= x0 ? x0 - a : x0 + W - a
        const at = now - (ago / W) * span
        const gap = !still && ago > W * 0.94
        let v = bpm ? beat((((at * bpm) / 60 + i * 0.37 + m * 0.03) % 1 + 1) % 1) : 0
        if (bpm && press.some((p) => at > p && at < p + 0.24)) v = 1.15
        const b = y - v * row * 0.19
        if (gap || a === 0) g.moveTo(a, b)
        else g.lineTo(a, b)
      }
      g.stroke()
    }
  })
}
