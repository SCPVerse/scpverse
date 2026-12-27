// Recorded sounds and voices. The synthesised ones live in sound.ts. Nothing here is loaded before it is needed, and a
// sound that is missing or fails is simply silent: no page may depend on hearing it.
import { getLang } from '../i18n'
import { duck, graph, isMuted, isStarted } from './sound'
import { LOOPS, TAKES } from './samples-list'

const base = import.meta.env.BASE_URL
const cache = new Map<string, Promise<AudioBuffer | null>>()
function load(path: string): Promise<AudioBuffer | null> {
  const g = graph()
  if (!g) return Promise.resolve(null)
  let p = cache.get(path)
  if (!p) {
    p = fetch(`${base}audio/${path}`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(path))))
      .then((b) => g.ctx.decodeAudioData(b))
      .catch(() => (cache.delete(path), null))
    cache.set(path, p)
  }
  return p
}
/** A long recording for a page that plays it its own way (the purr of 529). null without sound or without the file. */
export const recording = (name: string) => load(`sons/${name}.mp3`)
const can = () => isStarted() && !isMuted()

export interface SfxOpt { vol?: number; rate?: number; pan?: number; at?: number }
/** One recorded effect: sfx('paper'). Returns a stop. Names: samples-list.ts. */
export function sfx(name: string, o: SfxOpt = {}): () => void {
  const takes = TAKES[name]
  if (!takes || !can()) return () => {}
  let src: AudioBufferSourceNode | null = null
  let off = false
  void load(`sons/${takes[Math.floor(Math.random() * takes.length)]}.mp3`).then((b) => {
    const g = graph()
    if (!b || off || !g || !can()) return
    src = g.ctx.createBufferSource()
    const v = g.ctx.createGain()
    const p = g.ctx.createStereoPanner()
    src.buffer = b
    src.playbackRate.value = (o.rate ?? 1) * (0.97 + Math.random() * 0.06)
    v.gain.value = o.vol ?? 0.6
    p.pan.value = o.pan ?? 0
    src.connect(v).connect(p).connect(g.fx)
    src.start(g.ctx.currentTime + (o.at ?? 0))
  })
  return () => {
    off = true
    try { src?.stop() } catch { /* already over */ }
  }
}
export const hasSfx = (name: string) => !!TAKES[name]

export interface Layer { set(vol: number, seconds?: number): void; stop(seconds?: number): void }
/**
 * A place you hear: loop('rain', 0.3). Starts when the visitor allows sound, even later. Adaptive music is two of
 * these, the second at 0 until things get worse: danger.set(0.4). Always stop() it on leaving (ctx.onEnd).
 */
export function loop(name: string, vol = 0.3, o: { rate?: number; pan?: number } = {}): Layer {
  const file = LOOPS[name]
  let v: GainNode | null = null
  let src: AudioBufferSourceNode | null = null
  let want = vol
  let dead = !file
  const start = () => {
    if (dead || src || !can()) return
    window.removeEventListener('scpverse:mute', start)
    void load(`sons/${file}.mp3`).then((b) => {
      const g = graph()
      if (!b || dead || !g || src) return
      src = g.ctx.createBufferSource()
      v = g.ctx.createGain()
      const p = g.ctx.createStereoPanner()
      p.pan.value = o.pan ?? 0
      src.buffer = b
      src.loop = true
      // mp3 leaves a breath of silence at both ends
      src.loopStart = 0.05
      src.loopEnd = b.duration - 0.05
      src.playbackRate.value = o.rate ?? 1
      v.gain.value = 0
      v.gain.setTargetAtTime(want, g.ctx.currentTime, 0.8)
      src.connect(v).connect(p).connect(g.amb)
      src.start(0, Math.random() * b.duration * 0.8)
    })
  }
  if (!dead) {
    window.addEventListener('scpverse:mute', start)
    start()
  }
  return {
    set(x, s = 1) {
      want = x
      const g = graph()
      if (v && g) v.gain.setTargetAtTime(x, g.ctx.currentTime, s / 3)
    },
    stop(s = 1.2) {
      dead = true
      window.removeEventListener('scpverse:mute', start)
      const g = graph()
      if (!v || !g) return
      v.gain.setTargetAtTime(0, g.ctx.currentTime, s / 4)
      try { src?.stop(g.ctx.currentTime + s) } catch { /* already over */ }
    },
  }
}

// ------------------------------------------------------------------ voices
/** key → seconds, one list per language, written by tools/voz. */
let list: Promise<Record<string, Record<string, number>>> | null = null
const known = (): Promise<Record<string, Record<string, number>>> => (list ??= fetch(`${base}audio/voz/lista.json`).then((r) => (r.ok ? r.json() : {}), () => ({})))
/** What the voice comes out of. */
export type Through = 'dry' | 'pa' | 'phone' | 'radio' | 'tape' | 'far'
export interface Line { /** True when there is a voice and it is playing. */ on: boolean; seconds: number; done: Promise<void>; stop(): void }
const none = (): Line => ({ on: false, seconds: 0, done: Promise.resolve(), stop() {} })
let now: Line | null = null
/** Counts the lines asked for: a voice still loading when another one starts, or when the page is left, is never heard. */
let turn = 0
/** The voice of now belongs to the whole site (radio, telephone), not to one page. */
let kept = false

/**
 * Speaks a recorded line in the visitor's language: await voice('radio.b03', { through: 'pa' }).
 * The words must already be on the screen. When `on` is false (no recording, no sound), give the eyes time to read.
 * One voice at a time: a new one cuts the last, unless `over`. Leaving the page stops it, unless `keep` (radio, telephone).
 */
export async function voice(key: string, o: { through?: Through; vol?: number; pan?: number; rate?: number; over?: boolean; keep?: boolean } = {}): Promise<Line> {
  const L = getLang() === 'en' ? 'en' : 'pt'
  const mine = o.over ? 0 : ++turn
  const visit = o.keep ? -1 : visits
  const late = () => (mine > 0 && mine !== turn) || (visit >= 0 && visit !== visits)
  if (!can() || !(await known())[L]?.[key]) return none()
  const b = await load(`voz/${L}/${key}.mp3`)
  const g = graph()
  if (!b || !g || !can() || late()) return none()
  if (!o.over) now?.stop()
  const { ctx } = g
  const src = ctx.createBufferSource()
  src.buffer = b
  src.playbackRate.value = o.rate ?? 1
  const v = ctx.createGain()
  v.gain.value = o.vol ?? 1
  const p = ctx.createStereoPanner()
  p.pan.value = o.pan ?? 0
  const tail = [...chain(ctx, src, v, o.through ?? 'dry', g.noise, b.duration / (o.rate ?? 1))]
  v.connect(p).connect(g.speech)
  const up = duck()
  let end = () => {}
  const done = new Promise<void>((r) => (end = r))
  const line: Line = {
    on: true,
    seconds: b.duration / (o.rate ?? 1),
    done,
    stop() {
      try { src.stop() } catch { /* already over */ }
      finish()
    },
  }
  const finish = () => {
    up()
    if (now === line) now = null
    overs.delete(line)
    end()
    window.setTimeout(() => { tail.forEach((n) => { try { n.stop() } catch { /* already over */ } }); p.disconnect() }, 500)
  }
  src.onended = finish
  src.start()
  if (!o.over) { now = line; kept = !!o.keep }
  else if (!o.keep) overs.add(line)
  return line
}
export const hush = () => { turn++; now?.stop() }
let visits = 0
const overs = new Set<Line>()
/** The router calls this at every change of page. */
export const leavePage = () => { visits++; if (!kept) now?.stop(); overs.forEach((l) => l.stop()) }

/** Loudspeaker, telephone, field radio, old tape, next room. Returns the extra sources to stop at the end. */
function* chain(c: AudioContext, src: AudioNode, out: GainNode, how: Through, noise: () => AudioBufferSourceNode, secs: number): Generator<AudioScheduledSourceNode> {
  const f = (type: BiquadFilterType, hz: number, q = 0.7) => {
    const x = c.createBiquadFilter()
    x.type = type
    x.frequency.value = hz
    x.Q.value = q
    return x
  }
  if (how === 'dry') return void src.connect(out)
  const [lo, hi] = { pa: [200, 5200], phone: [330, 3300], radio: [430, 2900], tape: [80, 7500], far: [120, 900] }[how]
  const band = f('highpass', lo)
  const top = f('lowpass', hi)
  const press = c.createDynamicsCompressor()
  press.ratio.value = how === 'tape' || how === 'far' ? 2 : 8
  src.connect(band).connect(top).connect(press).connect(out)
  if (how === 'pa' || how === 'far') {
    // the corridor answers
    for (const [t, k] of [[0.075, 0.18], [0.16, 0.09]]) {
      const d = c.createDelay(0.5)
      const g = c.createGain()
      d.delayTime.value = t
      g.gain.value = how === 'far' ? k * 1.8 : k
      press.connect(d).connect(g).connect(out)
    }
  }
  if (how === 'radio' || how === 'phone' || how === 'tape') {
    const n = noise()
    const g = c.createGain()
    g.gain.value = { radio: 0.02, phone: 0.006, tape: 0.007 }[how]
    n.connect(f('bandpass', how === 'tape' ? 5200 : 2200, 0.5)).connect(g).connect(out)
    n.start()
    n.stop(c.currentTime + secs + (how === 'radio' ? 0.18 : 0.05))
    yield n
  }
}
