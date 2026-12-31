// Short sounds made on the spot: the cell, the alert, the stamp, the pen.
import { isCalm } from '../ui/calm'
import { bus, ctx, env, muted, noiseSource, started } from './sound'

/** A short data blip for new feed lines. */
export function tick(pitch = 1): void {
  if (!started || muted || !ctx || !bus) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = (1400 + Math.random() * 500) * pitch
  o.connect(g).connect(bus)
  env(g, 0.035, 0.004, 0.02, 0.06)
  o.start()
  o.stop(ctx.currentTime + 0.12)
}

/** Two-tone alarm, three times, over a low thud. */
export function alarm(): void {
  if (!started || muted || !ctx || !bus) return
  if (isCalm()) return chime()
  const t0 = ctx.currentTime + 0.02
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2600
  lp.connect(bus)
  for (let i = 0; i < 3; i++) {
    for (const [j, f] of [880, 622].entries()) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'square'
      o.frequency.value = f
      o.connect(g).connect(lp)
      const at = t0 + i * 0.52 + j * 0.2
      env(g, 0.05, 0.01, 0.13, 0.05, at)
      o.start(at)
      o.stop(at + 0.25)
    }
  }
  thud(0.35, t0)
}

function thud(peak: number, at = ctx!.currentTime): void {
  const o = ctx!.createOscillator()
  const g = ctx!.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(95, at)
  o.frequency.exponentialRampToValueAtTime(38, at + 0.35)
  o.connect(g).connect(bus!)
  env(g, peak, 0.008, 0.05, 0.45, at)
  o.start(at)
  o.stop(at + 0.6)
}

/**
 * Concrete dragged over concrete. intensity 0..1; pan -1 (left) .. 1 (right).
 * style a: short grind at the new spot · b: the drag travels from the old spot
 * to the new one · c: like b, then grit settling.
 */
export function scrape(intensity = 0.6, panFrom = 0, panTo = 0, style: 'a' | 'b' | 'c' = 'b'): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  const dur = (style === 'a' ? 0.28 : 0.4) + intensity * 0.35
  const out = ctx.createStereoPanner()
  out.pan.setValueAtTime(style === 'a' ? panTo : panFrom, at)
  if (style !== 'a') out.pan.linearRampToValueAtTime(panTo, at + dur)
  out.connect(bus)
  if (style === 'c') grit(at + dur + 0.05, out)
  const src = noiseSource()
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.4
  bp.frequency.setValueAtTime(420 + Math.random() * 120, at)
  bp.frequency.linearRampToValueAtTime(900 + Math.random() * 500, at + dur)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, at)
  // Grainy, uneven drag: a jittered envelope.
  const steps = 14
  for (let i = 1; i <= steps; i++) {
    const p = i / steps
    const shape = Math.sin(Math.PI * Math.min(1, p * 1.15))
    g.gain.linearRampToValueAtTime(Math.max(0.0001, (0.12 + intensity * 0.22) * shape * (0.55 + Math.random() * 0.45)), at + p * dur)
  }
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.12)
  src.connect(bp).connect(g).connect(out)
  src.start(at)
  src.stop(at + dur + 0.2)
  thud(0.12 + intensity * 0.2, at + dur * 0.8)
}

/** Small stones settling after the drag. */
function grit(at: number, out: AudioNode): void {
  for (let i = 0; i < 5; i++) {
    const t = at + i * (0.05 + Math.random() * 0.07)
    const src = noiseSource()
    const hp = ctx!.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2200 + Math.random() * 1800
    const g = ctx!.createGain()
    src.connect(hp).connect(g).connect(out)
    env(g, 0.03 + Math.random() * 0.03, 0.002, 0.004, 0.03, t)
    src.start(t)
    src.stop(t + 0.06)
  }
}

/** The tube dying: a ballast click and a short electrical crackle. */
export function ballast(): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  const src = noiseSource()
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 3200
  bp.Q.value = 3
  const g = ctx.createGain()
  src.connect(bp).connect(g).connect(bus)
  env(g, 0.09, 0.002, 0.02, 0.09, at)
  src.start(at)
  src.stop(at + 0.15)
  const o = ctx.createOscillator()
  const og = ctx.createGain()
  o.type = 'sawtooth'
  o.frequency.setValueAtTime(120, at)
  o.frequency.exponentialRampToValueAtTime(60, at + 0.12)
  o.connect(og).connect(bus)
  env(og, 0.04, 0.003, 0.03, 0.08, at)
  o.start(at)
  o.stop(at + 0.16)
}

/** Eyelid: a soft, dry click. */
export function blinkSound(): void {
  if (!started || muted || !ctx || !bus) return
  const src = noiseSource()
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 900
  const g = ctx.createGain()
  src.connect(lp).connect(g).connect(bus)
  env(g, 0.05, 0.003, 0.01, 0.05)
  src.start()
  src.stop(ctx.currentTime + 0.1)
}

/** Low heartbeat pair; louder as tension rises. */
export function heartbeat(tension: number): void {
  if (!started || muted || !ctx || !bus || isCalm()) return
  const at = ctx.currentTime
  const peak = 0.06 + tension * 0.16
  for (const [i, off] of [0, 0.24].entries()) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(62 - i * 8, at + off)
    o.frequency.exponentialRampToValueAtTime(34, at + off + 0.18)
    o.connect(g).connect(bus)
    env(g, peak * (i ? 0.7 : 1), 0.01, 0.03, 0.2, at + off)
    o.start(at + off)
    o.stop(at + off + 0.3)
  }
}

// ---------------------------------------------------------------- round 2: transitions and alert

/** TV channel change: a burst of static with a low CRT thump. */
export function staticBurst(dur = 0.22): void {
  if (!started || muted || !ctx || !bus || isCalm()) return
  const at = ctx.currentTime
  const src = noiseSource()
  const hp = ctx.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 1200
  const g = ctx.createGain()
  src.connect(hp).connect(g).connect(bus)
  env(g, 0.07, 0.005, dur, 0.06, at)
  src.start(at)
  src.stop(at + dur + 0.1)
  thud(0.08, at)
}

/** The picture collapsing: a falling whine and a click. */
export function crtOff(): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(5200, at)
  o.frequency.exponentialRampToValueAtTime(900, at + 0.28)
  o.connect(g).connect(bus)
  env(g, 0.025, 0.005, 0.12, 0.16, at)
  o.start(at)
  o.stop(at + 0.32)
  blinkSound()
}

/** Diving into the globe: filtered air rushing past, rising, then a soft impact. */
export function diveSound(dur = 1.6): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  const src = noiseSource()
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.Q.value = 6
  lp.frequency.setValueAtTime(220, at)
  lp.frequency.exponentialRampToValueAtTime(4200, at + dur)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(0.16, at + dur * 0.9)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.15)
  src.connect(lp).connect(g).connect(bus)
  src.start(at)
  src.stop(at + dur + 0.2)
  thud(0.3, at + dur)
}

/**
 * Short facility siren. a: the two-tone alarm · b: one wail up and down, twice ·
 * c: two klaxon blasts.
 */
export function siren(style: 'a' | 'b' | 'c' = 'b'): void {
  if (!started || muted || !ctx || !bus) return
  if (isCalm()) return chime()
  if (style === 'a') return alarm()
  const at = ctx.currentTime + 0.02
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2400
  lp.connect(bus)
  if (style === 'b') {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sawtooth'
    for (let i = 0; i < 2; i++) {
      const t0 = at + i * 0.9
      o.frequency.setValueAtTime(420, t0)
      o.frequency.exponentialRampToValueAtTime(980, t0 + 0.5)
      o.frequency.exponentialRampToValueAtTime(420, t0 + 0.9)
    }
    o.connect(g).connect(lp)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.045, at + 0.12)
    g.gain.setValueAtTime(0.045, at + 1.6)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.85)
    o.start(at)
    o.stop(at + 1.9)
  } else {
    for (let i = 0; i < 2; i++) {
      for (const f of [196, 247]) {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.type = 'square'
        o.frequency.value = f
        o.connect(g).connect(lp)
        const t0 = at + i * 0.7
        env(g, 0.04, 0.01, 0.42, 0.08, t0)
        o.start(t0)
        o.stop(t0 + 0.55)
      }
    }
  }
  thud(0.3, at)
}

/** A calm two-note chime: a Safe-class object was logged, nothing is wrong. */
export function chime(): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime + 0.02
  ;[659.25, 987.77].forEach((f, i) => {
    const o = ctx!.createOscillator()
    const g = ctx!.createGain()
    o.type = 'sine'
    o.frequency.value = f
    o.connect(g).connect(bus!)
    env(g, 0.07, 0.01, 0.05, 0.9, at + i * 0.18)
    o.start(at + i * 0.18)
    o.stop(at + i * 0.18 + 1.1)
  })
}

/** One teleprinter hammer strike. */
export function telexTick(): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  const src = noiseSource()
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 2600 + Math.random() * 1400
  bp.Q.value = 4
  const g = ctx.createGain()
  src.connect(bp).connect(g).connect(bus)
  env(g, 0.05 + Math.random() * 0.02, 0.001, 0.006, 0.025, at)
  src.start(at)
  src.stop(at + 0.05)
}

/** Item 24: a rubber stamp hitting paper on a desk. */
export function stampSound(): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  thud(0.16, at)
  const src = noiseSource()
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 900
  const g = ctx.createGain()
  src.connect(lp).connect(g).connect(bus)
  env(g, 0.09, 0.002, 0.03, 0.08, at)
  src.start(at)
  src.stop(at + 0.16)
}

/** Item 25: a coin edge scraping ink off paper (one short grain; call it while moving). */
export function scratchSound(): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  const src = noiseSource()
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 2600 + Math.random() * 1400
  bp.Q.value = 1.4
  const g = ctx.createGain()
  src.connect(bp).connect(g).connect(bus)
  env(g, 0.035, 0.004, 0.025, 0.04, at)
  src.start(at)
  src.stop(at + 0.09)
}

/** Item 27: access denied, two low clicks. */
export function denySound(): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime
  for (const d of [0, 0.11]) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'square'
    o.frequency.value = 180
    o.connect(g).connect(bus)
    env(g, 0.03, 0.003, 0.04, 0.03, at + d)
    o.start(at + d)
    o.stop(at + d + 0.09)
  }
}
