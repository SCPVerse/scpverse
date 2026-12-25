// Sound engine. Kenney CC0 samples; everything else is synthesised here with
// Web Audio (our own sounds). Nothing is created before the first user
// gesture: startAudio() must be called from inside a click/keydown handler.
import { isCalm, onCalm } from '../ui/calm'
import { variant } from '../variants'

// Item 8: each page has its own ambient track, crossfaded when you change page.
// a: room tone plus a quiet generative score per page · b: room tone only · c: no ambience
const AMB = variant('amb', ['a', 'b', 'c'] as const, 'a')
const FADE = 2.4 // seconds each side of a crossfade

type UiName = 'click' | 'press' | 'hover' | 'toggle' | 'open' | 'back'
type Scene = 'monitor' | '173' | 'credits' | null
/** A bespoke page's ambience. Connect to `out`; return the sources to stop, plus an optional clean-up. */
export type SceneBuilder = (c: AudioContext, out: GainNode, noise: () => AudioBufferSourceNode) => { nodes: AudioScheduledSourceNode[]; end?: () => void }

const files: Record<UiName, [string, number]> = {
  click: ['click1', 0.45],
  press: ['click3', 0.5],
  hover: ['rollover2', 0.18],
  toggle: ['switch7', 0.5],
  open: ['switch33', 0.55],
  back: ['switch2', 0.45],
}

let started = false
let muted = true
let ctx: AudioContext | null = null
let bus: GainNode | null = null
/** Places and music: every page's ambience. It steps back while somebody speaks. */
let amb: GainNode | null = null
let speech: GainNode | null = null
let fx: GainNode | null = null
let speaking = 0
let noise: AudioBuffer | null = null
let master: GainNode | null = null
const samples: Partial<Record<UiName, AudioBuffer>> = {}
const muteListeners = new Set<(m: boolean) => void>()
let stopScene: (() => void) | null = null
let currentScene: Scene | string = null
let pendingScene: Scene = null
let pendingPage: [string, SceneBuilder] | null = null

const base = import.meta.env.BASE_URL

export function isStarted(): boolean {
  return started
}

export function isMuted(): boolean {
  return muted
}

export function onMuteChange(fn: (m: boolean) => void): () => void {
  muteListeners.add(fn)
  return () => muteListeners.delete(fn)
}

/** Call from a user gesture. Creates the audio graph once. */
export function startAudio(withSound: boolean): void {
  if (!started) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    const ext = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'm4a'
    for (const [name, [file]] of Object.entries(files) as [UiName, [string, number]][])
      void fetch(`${base}audio/kenney/${file}.${ext}`)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx!.decodeAudioData(b))
        .then((b) => (samples[name] = b))
        .catch(() => {}) // a click without its sound is still a click
    bus = ctx.createGain()
    bus.gain.value = isCalm() ? 0.6 : 1
    fx = ctx.createGain()
    fx.gain.value = level('fx')
    bus.connect(fx).connect(master)
    amb = ctx.createGain()
    amb.gain.value = level('amb') * (isCalm() ? 0.6 : 1)
    amb.connect(master)
    speech = ctx.createGain()
    speech.gain.value = level('voice')
    speech.connect(master)
    // Item 9: calm mode plays everything quieter.
    onCalm((on) => {
      if (!bus || !ctx) return
      bus.gain.setTargetAtTime(on ? 0.6 : 1, ctx.currentTime, 0.3)
      mix()
    })
    if (import.meta.env.DEV) {
      // Review hook: the level of everything we play, for checking the crossfades.
      const an = ctx.createAnalyser()
      an.fftSize = 2048
      bus.connect(an)
      amb.connect(an)
      speech.connect(an)
      const buf = new Float32Array(an.fftSize)
      ;(window as unknown as { __scpAudio: unknown }).__scpAudio = {
        rms: () => {
          an.getFloatTimeDomainData(buf)
          let sum = 0
          for (const v of buf) sum += v * v
          return Math.sqrt(sum / buf.length)
        },
        scene: () => currentScene,
      }
    }
    noise = makeNoise(ctx, 3)
    started = true
    void ctx.resume()
    if (pendingScene) {
      const s = pendingScene
      pendingScene = null
      setScene(s)
    } else if (pendingPage) {
      const [id, build] = pendingPage
      pendingPage = null
      setPageScene(id, build)
    }
  }
  setMuted(!withSound)
}

/** P9: three volumes the visitor sets apart, 0 to 1. */
export type Group = 'voice' | 'fx' | 'amb'
const LEVELS = 'scpverse.volumes'
const levels: Record<Group, number> = { voice: 1, fx: 1, amb: 1 }
try {
  Object.assign(levels, JSON.parse(localStorage.getItem(LEVELS) ?? '{}'))
} catch {
  // no storage: the defaults do
}
const level = (g: Group) => Math.min(1, Math.max(0, Number(levels[g]) || 0))
export const getLevel = level
const mix = () => {
  if (!ctx || !amb || !fx || !speech) return
  const t = ctx.currentTime
  amb.gain.setTargetAtTime(level('amb') * (isCalm() ? 0.6 : 1) * (speaking ? 0.35 : 1), t, 0.25)
  fx.gain.setTargetAtTime(level('fx') * (speaking ? 0.6 : 1), t, 0.12)
  speech.gain.setTargetAtTime(level('voice'), t, 0.05)
}
export function setLevel(g: Group, v: number): void {
  levels[g] = v
  try {
    localStorage.setItem(LEVELS, JSON.stringify(levels))
  } catch {
    // private window: it lasts for the visit
  }
  mix()
}
/** Everything else steps back while a voice is on. Call the result once, when the voice ends. */
export function duck(): () => void {
  speaking++
  mix()
  let on = true
  return () => {
    if (!on) return
    on = false
    speaking--
    mix()
  }
}
/** For src/audio/samples.ts: the graph, once the visitor has allowed sound. */
export const graph = () => (started && ctx && fx && amb && speech ? { ctx, fx: bus!, amb, speech, noise: noiseSource } : null)

export function setMuted(m: boolean): void {
  if (!started) {
    muted = m
    return
  }
  muted = m
  master!.gain.value = m ? 0 : 1
  if (!m) void ctx?.resume()
  muteListeners.forEach((fn) => fn(m))
  window.dispatchEvent(new Event('scpverse:mute'))
}

export function playUi(name: UiName): void {
  const b = samples[name]
  if (!started || muted || !ctx || !master || !b) return
  const src = ctx.createBufferSource()
  const g = ctx.createGain()
  g.gain.value = files[name][1]
  src.buffer = b
  src.connect(g).connect(fx!)
  src.start()
}

function makeNoise(c: AudioContext, seconds: number): AudioBuffer {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

function noiseSource(): AudioBufferSourceNode {
  const src = ctx!.createBufferSource()
  src.buffer = noise
  src.loop = true
  src.loopStart = Math.random()
  return src
}

function env(g: GainNode, peak: number, attack: number, hold: number, release: number, at = ctx!.currentTime): void {
  g.gain.cancelScheduledValues(at)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + attack)
  g.gain.setValueAtTime(peak, at + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release)
}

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

// ---------------------------------------------------------------- scenes

let lightGain: GainNode | null = null

/** Fluorescent hum follows the light in the 173 cell. */
export function setLight(on: boolean): void {
  if (!ctx || !lightGain) return
  const at = ctx.currentTime
  lightGain.gain.cancelScheduledValues(at)
  lightGain.gain.setTargetAtTime(on ? 1 : 0.0001, at, on ? 0.02 : 0.006)
}

/** Ambience of a bespoke page, built by the page itself. */
export function setPageScene(id: string, build: SceneBuilder): void {
  if (!started) {
    pendingScene = null
    pendingPage = [id, build]
    return
  }
  if (currentScene === id) return
  stopScene?.()
  stopScene = null
  currentScene = id
  if (AMB === 'c') return
  const out = ctx!.createGain()
  out.connect(amb!)
  fadeIn(out)
  const { nodes, end } = build(ctx!, out, noiseSource)
  stopScene = fadeOut(out, nodes, end)
}

/** A second layer that plays over whatever scene the page has (the radio). Returns its fade-out. */
export function bed(build: SceneBuilder): () => void {
  if (!started || !ctx || !amb) return () => {}
  const out = ctx.createGain()
  out.connect(amb)
  fadeIn(out)
  const { nodes, end } = build(ctx, out, noiseSource)
  return fadeOut(out, nodes, end)
}

/** One synthesised note, for the pages' own effects. `to` slides the pitch. */
export function note(o: { f: number; to?: number; type?: OscillatorType; dur?: number; vol?: number; at?: number; pan?: number; attack?: number }): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime + 0.01 + (o.at ?? 0)
  const dur = o.dur ?? 0.2
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  const p = ctx.createStereoPanner()
  p.pan.value = o.pan ?? 0
  osc.type = o.type ?? 'sine'
  osc.frequency.setValueAtTime(o.f, at)
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, at + dur)
  osc.connect(g).connect(p).connect(bus)
  env(g, o.vol ?? 0.05, o.attack ?? 0.006, 0.01, dur, at)
  osc.start(at)
  osc.stop(at + dur + 0.1 + (o.attack ?? 0))
}

/** One burst of filtered noise. `to` slides the filter. */
export function hush(o: { f: number; to?: number; q?: number; type?: BiquadFilterType; dur?: number; vol?: number; at?: number; pan?: number; attack?: number }): void {
  if (!started || muted || !ctx || !bus) return
  const at = ctx.currentTime + 0.01 + (o.at ?? 0)
  const dur = o.dur ?? 0.2
  const src = noiseSource()
  const f = ctx.createBiquadFilter()
  const g = ctx.createGain()
  const p = ctx.createStereoPanner()
  p.pan.value = o.pan ?? 0
  f.type = o.type ?? 'bandpass'
  f.Q.value = o.q ?? 1
  f.frequency.setValueAtTime(o.f, at)
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, at + dur)
  src.connect(f).connect(g).connect(p).connect(bus)
  env(g, o.vol ?? 0.1, o.attack ?? 0.005, 0.01, dur, at)
  src.start(at)
  src.stop(at + dur + 0.1 + (o.attack ?? 0))
}

export function setScene(scene: Scene): void {
  if (!started) {
    pendingPage = null
    pendingScene = scene
    return
  }
  if (scene === currentScene) return
  // Crossfade: the old page fades out while the new one fades in, over the same seconds.
  stopScene?.()
  stopScene = null
  currentScene = scene
  if (AMB === 'c') return
  if (scene === 'monitor') stopScene = monitorScene()
  if (scene === '173') stopScene = cellScene()
  if (scene === 'credits') stopScene = creditsScene()
}

/** Equal-power fade curves, so the crossfade has no dip or bump in loudness. */
const curve = (into: boolean) => {
  const n = 64
  const a = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1)
    a[i] = into ? Math.sin((x * Math.PI) / 2) : Math.cos((x * Math.PI) / 2)
  }
  return a
}

function fadeIn(g: GainNode): void {
  g.gain.value = 0
  g.gain.setValueCurveAtTime(curve(true), ctx!.currentTime + 0.01, FADE)
}

function fadeOut(g: GainNode, nodes: AudioScheduledSourceNode[], extra: () => void = () => {}): () => void {
  return () => {
    const at = ctx!.currentTime
    const from = g.gain.value
    g.gain.cancelScheduledValues(at)
    g.gain.setValueCurveAtTime(curve(false).map((v) => v * from), at, FADE)
    nodes.forEach((n) => n.stop(at + FADE + 0.1))
    extra()
    window.setTimeout(() => g.disconnect(), (FADE + 0.3) * 1000)
  }
}

// ---------------------------------------------------------------- item 8: the score
/** A soft feedback echo shared by a scene's score. Returns its input. */
function echo(out: GainNode, time: number, fb: number, tone = 2200): GainNode {
  const c = ctx!
  const input = c.createGain()
  const d = c.createDelay(2)
  d.delayTime.value = time
  const f = c.createGain()
  f.gain.value = fb
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = tone
  input.connect(out)
  input.connect(d)
  d.connect(lp).connect(f).connect(d)
  lp.connect(out)
  return input
}

/** Monitor: a slow minor pad under the ventilation, and a sonar ping now and then. */
function monitorScore(out: GainNode): () => void {
  const c = ctx!
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 650
  const pad = c.createGain()
  pad.gain.value = isCalm() ? 0.6 : 1
  lp.connect(pad).connect(out)
  // D minor 9, B flat major 7, G minor 9, A sus 4: four chords, 12 s each
  const chords = [
    [146.83, 174.61, 220, 329.63],
    [116.54, 146.83, 174.61, 220],
    [98, 146.83, 174.61, 220],
    [110, 146.83, 164.81, 220],
  ]
  let k = 0
  const voices: OscillatorNode[] = []
  const play = () => {
    const at = c.currentTime + 0.05
    for (const f of chords[k % chords.length]) {
      for (const det of [-6, 6]) {
        const o = c.createOscillator()
        const g = c.createGain()
        o.type = 'sawtooth'
        o.frequency.value = f
        o.detune.value = det
        o.connect(g).connect(lp)
        g.gain.setValueAtTime(0.0001, at)
        g.gain.exponentialRampToValueAtTime(0.0055, at + 4)
        g.gain.setValueAtTime(0.0055, at + 9)
        g.gain.exponentialRampToValueAtTime(0.0001, at + 15)
        o.start(at)
        o.stop(at + 15.2)
        voices.push(o)
      }
    }
    k++
    while (voices.length > 24) voices.shift()
  }
  play()
  const chordTimer = window.setInterval(play, 12000)
  const ping = echo(out, 0.42, 0.38, 1800)
  let pingTimer = 0
  const sonar = () => {
    if (!isCalm()) {
      const at = c.currentTime + 0.02
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = 'sine'
      o.frequency.value = 1318.5
      o.connect(g).connect(ping)
      env(g, 0.012, 0.004, 0.02, 0.9, at)
      o.start(at)
      o.stop(at + 1)
    }
    pingTimer = window.setTimeout(sonar, 8000 + Math.random() * 6000)
  }
  pingTimer = window.setTimeout(sonar, 3000)
  return () => {
    clearInterval(chordTimer)
    clearTimeout(pingTimer)
  }
}

let tensionGain: GainNode | null = null
let tensionK = 0
const tensionLevel = () => 0.35 + Math.max(0, Math.min(1, tensionK)) * 0.65
/** 173: closer statue, louder low cluster (0..1). */
export function setTension(k: number): void {
  tensionK = k
  if (!ctx || !tensionGain) return
  tensionGain.gain.setTargetAtTime(tensionLevel(), ctx.currentTime, 0.8)
}

/** 173: two low tones a semitone apart, beating slowly, and a far glassy note now and then. */
function cellScore(out: GainNode): () => void {
  const c = ctx!
  tensionGain = c.createGain()
  tensionGain.gain.value = tensionLevel()
  tensionGain.connect(out)
  const nodes: OscillatorNode[] = []
  for (const [f, type, v] of [
    [55, 'sine', 0.05],
    [58.27, 'sine', 0.04],
    [110, 'triangle', 0.008],
  ] as const) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.value = f
    g.gain.value = v
    o.connect(g).connect(tensionGain)
    o.start()
    nodes.push(o)
  }
  const far = echo(out, 0.61, 0.45, 2600)
  let timer = 0
  const glass = () => {
    if (!isCalm()) {
      const at = c.currentTime + 0.02
      const f = [1760, 1864.66, 1661.22][Math.floor(Math.random() * 3)]
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = 'sine'
      o.frequency.value = f
      o.connect(g).connect(far)
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(0.006, at + 1.2)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 3.4)
      o.start(at)
      o.stop(at + 3.5)
    }
    timer = window.setTimeout(glass, 11000 + Math.random() * 8000)
  }
  timer = window.setTimeout(glass, 6000)
  return () => {
    clearTimeout(timer)
    nodes.forEach((o) => o.stop(c.currentTime + FADE + 0.1))
    tensionGain = null
  }
}

/** Credits: a slow music box in D minor pentatonic, with tape hiss. */
function creditsScene(): () => void {
  const c = ctx!
  const out = c.createGain()
  out.connect(amb!)
  fadeIn(out)
  const hiss = noiseSource()
  const hp = c.createBiquadFilter()
  hp.type = 'bandpass'
  hp.frequency.value = 3500
  hp.Q.value = 0.5
  const hg = c.createGain()
  hg.gain.value = 0.006
  hiss.connect(hp).connect(hg).connect(out)
  hiss.start()
  let timer = 0
  if (AMB === 'a') {
    const box = echo(out, 0.42, 0.4, 2000)
    const notes = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46]
    let i = 2
    const pluck = () => {
      const at = c.currentTime + 0.02
      i = Math.max(0, Math.min(notes.length - 1, i + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]))
      for (const [mul, v] of [
        [1, 0.022],
        [2, 0.006],
      ]) {
        const o = c.createOscillator()
        const g = c.createGain()
        o.type = mul === 1 ? 'sine' : 'triangle'
        o.frequency.value = notes[i] * mul
        o.connect(g).connect(box)
        env(g, v * (isCalm() ? 0.6 : 1), 0.005, 0.02, 2.2, at)
        o.start(at)
        o.stop(at + 2.4)
      }
      timer = window.setTimeout(pluck, 1400 + Math.random() * 1400)
    }
    timer = window.setTimeout(pluck, 800)
  }
  return fadeOut(out, [hiss], () => clearTimeout(timer))
}

function monitorScene(): () => void {
  const c = ctx!
  const out = c.createGain()
  out.connect(amb!)
  fadeIn(out)
  const stopScore = AMB === 'a' ? monitorScore(out) : () => {}

  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 380
  lp.Q.value = 0.7
  const droneGain = c.createGain()
  droneGain.gain.value = 0.05
  lp.connect(droneGain).connect(out)

  const oscs = [
    [55, 'sine', 1],
    [82.6, 'sine', 0.6],
    [110.3, 'triangle', 0.25],
  ].map(([f, type, v]) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type as OscillatorType
    o.frequency.value = f as number
    g.gain.value = v as number
    o.connect(g).connect(lp)
    o.start()
    return o
  })

  const lfo = c.createOscillator()
  const lfoGain = c.createGain()
  lfo.frequency.value = 0.06
  lfoGain.gain.value = 140
  lfo.connect(lfoGain).connect(lp.frequency)
  lfo.start()

  // Ventilation: dark noise.
  const air = noiseSource()
  const airLp = c.createBiquadFilter()
  airLp.type = 'lowpass'
  airLp.frequency.value = 260
  const airGain = c.createGain()
  airGain.gain.value = 0.05
  air.connect(airLp).connect(airGain).connect(out)
  air.start()

  return fadeOut(out, [...oscs, lfo, air], stopScore)
}

function cellScene(): () => void {
  const c = ctx!
  const out = c.createGain()
  out.connect(amb!)
  fadeIn(out)
  const stopScore = AMB === 'a' ? cellScore(out) : () => {}

  // Room tone.
  const room = noiseSource()
  const roomLp = c.createBiquadFilter()
  roomLp.type = 'lowpass'
  roomLp.frequency.value = 160
  const roomGain = c.createGain()
  roomGain.gain.value = 0.06
  room.connect(roomLp).connect(roomGain).connect(out)
  room.start()

  // Fluorescent tube: mains hum plus a thin buzz, gated by the light.
  lightGain = c.createGain()
  lightGain.gain.value = 1
  lightGain.connect(out)
  const hum = c.createOscillator()
  hum.type = 'sawtooth'
  hum.frequency.value = 100
  const humBp = c.createBiquadFilter()
  humBp.type = 'bandpass'
  humBp.frequency.value = 120
  humBp.Q.value = 3
  const humGain = c.createGain()
  humGain.gain.value = 0.05
  hum.connect(humBp).connect(humGain).connect(lightGain)
  const buzz = c.createOscillator()
  buzz.type = 'sawtooth'
  buzz.frequency.value = 100.4
  const buzzBp = c.createBiquadFilter()
  buzzBp.type = 'bandpass'
  buzzBp.frequency.value = 3200
  buzzBp.Q.value = 9
  const buzzGain = c.createGain()
  buzzGain.gain.value = 0.012
  buzz.connect(buzzBp).connect(buzzGain).connect(lightGain)
  hum.start()
  buzz.start()

  return fadeOut(out, [room, hum, buzz], () => {
    lightGain = null
    stopScore()
  })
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
