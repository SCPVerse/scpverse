// What sounds under a whole screen: the monitor, the cell of SCP-173 and the credits.
import { isCalm } from '../ui/calm'
import { amb, AMB, ctx, env, FADE, noiseSource } from './sound'

// ---------------------------------------------------------------- scenes

let lightGain: GainNode | null = null

/** Fluorescent hum follows the light in the 173 cell. */
export function setLight(on: boolean): void {
  if (!ctx || !lightGain) return
  const at = ctx.currentTime
  lightGain.gain.cancelScheduledValues(at)
  lightGain.gain.setTargetAtTime(on ? 1 : 0.0001, at, on ? 0.02 : 0.006)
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

export function fadeIn(g: GainNode): void {
  g.gain.value = 0
  g.gain.setValueCurveAtTime(curve(true), ctx!.currentTime + 0.01, FADE)
}

export function fadeOut(g: GainNode, nodes: AudioScheduledSourceNode[], extra: () => void = () => {}): () => void {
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
export function creditsScene(): () => void {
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

export function monitorScene(): () => void {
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

export function cellScene(): () => void {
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
