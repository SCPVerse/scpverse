// Sound engine. Kenney CC0 samples; everything else is synthesised here with
// Web Audio (our own sounds). Nothing is created before the first user
// gesture: startAudio() must be called from inside a click/keydown handler.
import { isCalm, onCalm } from '../ui/calm'
import { variant } from '../variants'
import { cellScene, creditsScene, fadeIn, fadeOut, monitorScene } from './scores'
export { alarm, ballast, blinkSound, chime, crtOff, denySound, diveSound, heartbeat, scrape, scratchSound, siren, stampSound, staticBurst, telexTick, tick } from './effects'
export { setLight, setTension } from './scores'

// Item 8: each page has its own ambient track, crossfaded when you change page.
// a: room tone plus a quiet generative score per page · b: room tone only · c: no ambience
export const AMB = variant('amb', ['a', 'b', 'c'] as const, 'a')
export const FADE = 2.4 // seconds each side of a crossfade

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

export let started = false
export let muted = true
export let ctx: AudioContext | null = null
export let bus: GainNode | null = null
/** Places and music: every page's ambience. It steps back while somebody speaks. */
export let amb: GainNode | null = null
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

export function noiseSource(): AudioBufferSourceNode {
  const src = ctx!.createBufferSource()
  src.buffer = noise
  src.loop = true
  src.loopStart = Math.random()
  return src
}

export function env(g: GainNode, peak: number, attack: number, hold: number, release: number, at = ctx!.currentTime): void {
  g.gain.cancelScheduledValues(at)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + attack)
  g.gain.setValueAtTime(peak, at + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release)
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
