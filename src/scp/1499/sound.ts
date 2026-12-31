// SCP-1499: the sound of both sides. Here, a quiet room. There, air with no wind in it, rough throats in three places, and
// a crowd that finds one note. All of it lives inside the page's own scene, so it ends with the page.
import type { SceneBuilder } from '../../audio/sound'

export interface Air { ctx: AudioContext; here: GainNode; there: GainNode; throat: { g: GainNode; p: StereoPannerNode }[]; crowd: GainNode; rough: GainNode; rail: GainNode }
let air: Air | null = null
export const getAir = () => air
export const set = (g: GainNode, v: number, s = 0.25) => air && g.gain.setTargetAtTime(v, air.ctx.currentTime, s)

export const scene1499: SceneBuilder = (c, o, noise) => {
  const nodes: AudioScheduledSourceNode[] = []
  const gain = (v: number, to: AudioNode) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g }
  const filt = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b }
  const osc = (type: OscillatorType, f: number, to: AudioNode | AudioParam) => { const s = c.createOscillator(); s.type = type; s.frequency.value = f; s.connect(to as AudioNode); nodes.push(s); return s }
  const air2 = (to: AudioNode) => { const n = noise(); n.connect(to); nodes.push(n); return n }
  // the room: ventilation and a lamp
  const here = gain(1, o)
  air2(filt('lowpass', 260, 0.4, gain(0.05, here)))
  osc('sine', 100, gain(0.006, here))
  // the other side: stone, very wide, with a slow swell
  const there = gain(0, o)
  const low = gain(0.2, there)
  air2(filt('lowpass', 170, 0.6, low))
  const sw = gain(0.09, low.gain as unknown as AudioNode)
  osc('sine', 0.07, sw)
  air2(filt('bandpass', 640, 3, gain(0.014, there)))
  osc('sine', 41, gain(0.05, there))
  // three throats: a low saw, broken by a square wave, through two mouths
  const throat = [57, 66, 49].map((f, i) => {
    const p = c.createStereoPanner()
    p.connect(there)
    const g = gain(0, p)
    const am = gain(0.5, g)
    osc('square', 17 + i * 4.3, gain(0.5, am.gain as unknown as AudioNode))
    const a = filt('bandpass', 330 + i * 60, 4, gain(0.9, am)), b = filt('bandpass', 980 + i * 130, 6, gain(0.35, am))
    // the vowel moves, as if there were words in it
    const mv = gain(120, a.frequency as unknown as AudioNode); osc('sine', 0.9 + i * 0.37, mv)
    const mv2 = gain(260, b.frequency as unknown as AudioNode); osc('triangle', 1.7 + i * 0.53, mv2)
    const s = osc('sawtooth', f, a); s.connect(b)
    osc('sine', 0.43 + i * 0.2, gain(5, s.frequency as unknown as AudioNode))
    const grit = filt('bandpass', 420, 1.4, gain(0.16, am)); air2(grit)
    return { g, p }
  })
  // the crowd: many of them on one A, an octave and a fifth above it, almost an open vowel
  const crowd = gain(0, there)
  const rough = gain(0.6, crowd)
  const mouth = filt('bandpass', 640, 1.6, gain(0.8, crowd)), mouth2 = filt('bandpass', 1080, 3, gain(0.4, crowd))
  mouth.connect(rough)
  osc('square', 23, gain(0.6, rough.gain as unknown as AudioNode))
  for (const [f, v] of [[110, 0.16], [110.7, 0.14], [109.4, 0.14], [220.6, 0.1], [219.2, 0.1], [165.2, 0.05], [330.5, 0.03]]) {
    const g = gain(v, mouth); g.connect(mouth2)
    const s = osc('sawtooth', f, g)
    osc('sine', 4.4 + (f % 1.3), gain(f * 0.006, s.frequency as unknown as AudioNode))
  }
  // something heavy on a rail, still far away
  const rail = gain(0, there)
  air2(filt('lowpass', 120, 1.2, gain(0.9, rail)))
  air2(filt('bandpass', 1900, 7, gain(0.05, rail)))
  osc('triangle', 38, gain(0.3, rail))
  air = { ctx: c, here, there, throat, crowd, rough, rail }
  nodes.forEach((n) => n.start())
  return { nodes, end: () => void (air = null) }
}
