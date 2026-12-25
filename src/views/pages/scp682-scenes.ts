// SCP-682: what happens in the chamber, test by test. Each scene is a function of its own clock that
// fills in the state of the chamber; scp682-art.ts draws that state. No scene knows about the others.
// The facts come from Experiment Log T-98816-OC108/682; the staging is ours.

export type Test = 'nitro' | 'heat' | 'water' | 'vacuum' | 'peanut' | 'broom' | 'statue' | 'shop' | 'sun' | 'toaster'
export type Exit = 'floor' | 'door' | 'drain' | 'wall' | 'roof' | 'box' | 'glass'
export type V = [number, number, number]

export const LEVEL = 0.02
const ACID_A: V = [0.72, 0.8, 0.06]
const ACID_B: V = [0.27, 0.33, 0.015]
const WATER_A: V = [0.42, 0.74, 0.78]
const WATER_B: V = [0.06, 0.32, 0.42]
const PUNCH_A: V = [0.86, 0.64, 0.36]
const PUNCH_B: V = [0.48, 0.29, 0.12]

export interface Room {
  /** Where the liquid stands, and its two colours. */
  level: number
  liqA: V
  liqB: V
  /** Something falling from the ceiling: how much, its colour, where it lands. */
  fall: number
  fallC: V
  fallX: number
  /** On the animal. */
  frost: number
  shell: number
  crack: number
  swell: number
  belly: number
  heat: number
  gone: number
  part: number
  paw: number
  lid: number
  wink: number
  big: number
  /** Where it stands, how far it is turned, how dark it is. */
  at: V
  turn: number
  tilt: number
  fade: number
  yaw: number
  pitch: number
  jaw: number
  /** 1: it follows the pointer; 0: it does what the scene says. */
  free: number
  /** Time itself: 0 as usual, 1 stopped. */
  still: number
  /** On the glass and in the air. */
  mist: number
  mistC: V
  mistTop: number
  glass: number
  flash: number
  dim: number
  grey: number
  tint: V
  shake: number
  /** On the walls. */
  coil: number
  hole: number
  hot: number
  /** The chamber's own floor, gone under it. */
  melt: number
  wall: number
  burst: number
  roof: number
  soot: number
  /** A lamp of the scene's own. */
  lamp: number
  lampC: V
  lampP: V
  /** Particles: name and how many a second. */
  emit: [string, number][]
  /** Things brought in. Null: not here. */
  nut: V | null
  broom: { grip: 'fly' | 'eye' | 'paw' | 'toss'; t: number; spin: number } | null
  statue: { x: number; y: number; z: number; s: number } | null
  crate: { at: V; card: boolean } | null
  boxes: { drop: number; shake: number; open: number } | null
  body: boolean
  /** Days in space, or -1. */
  day: number
  night: number
}
export type Scars = Record<'hole' | 'wall' | 'roof' | 'soot', number>

export const rest = (z: Scars): Room => ({
  level: LEVEL, liqA: [...ACID_A], liqB: [...ACID_B], fall: 0, fallC: [1, 1, 1], fallX: 0.7,
  frost: 0, shell: 0, crack: 0, swell: 0, belly: 0, heat: 0, gone: 0, part: 0, paw: 0, lid: 0, wink: 0, big: 1,
  at: [0, 0, 0], turn: 0, tilt: 0, fade: 0, yaw: 0.78, pitch: 0.13, jaw: 0.26, free: 1, still: 0,
  mist: 0, mistC: [1, 1, 1], mistTop: 0.6, glass: 0, flash: 0, dim: 1, grey: 0, tint: [1, 1, 1], shake: 0,
  coil: 0, hole: z.hole, hot: 0, melt: 0, wall: z.wall, burst: 0, roof: z.roof, soot: z.soot,
  lamp: 0, lampC: [1, 1, 1], lampP: [0.8, 1.4, 1.4], emit: [], nut: null, broom: null, statue: null, crate: null, boxes: null, body: true, day: -1, night: 0,
})

export interface Scene {
  len: number
  /** The scene waits here until somebody does something. */
  hold?: number
  /** From here on the changed body may be put in. */
  swap: number
  /** The moments that tell the story, for calm mode. */
  poses: number[]
  beats: [number, string][]
  run(k: number, s: Room, held: number): void
}
/** Smooth step from a to b. */
const R = (k: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (k - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** Up and down again. */
const P = (k: number, a: number, b: number, c: number, d: number) => R(k, a, b) * (1 - R(k, c, d))
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const liquid = (s: Room, a: V, b: V, t: number) => {
  s.liqA = mix(s.liqA, a, t)
  s.liqB = mix(s.liqB, b, t)
}
/** Opens its mouth: 0 as usual, 1 wide. */
const gape = (s: Room, t: number) => (s.jaw = 0.26 - t * 0.66)

const nitro: Scene = {
  len: 10.6, swap: 3.1, poses: [1.4, 3.7, 6.6, 8.3], beats: [[0.1, 'pour'], [2.7, 'frozen'], [4.9, 'melt'], [6.9, 'burn'], [9.4, 'end']],
  run(k, s) {
    s.fall = P(k, 0.1, 0.4, 2.3, 2.8)
    s.fallC = [0.93, 0.98, 1]
    s.fallX = 0.55
    s.frost = R(k, 0.35, 2.8) * (1 - R(k, 5.2, 7))
    s.glass = R(k, 0.7, 3.2) * (1 - R(k, 5.4, 7.4))
    s.mist = P(k, 0.2, 1.4, 3.2, 5.4) * 0.8 + P(k, 5, 6.2, 7.6, 9.4) * 0.5
    s.mistC = mix([0.88, 0.96, 1], [1, 0.82, 0.62], R(k, 5, 6.4))
    s.mistTop = 0.15 + R(k, 5, 6) * 0.7
    s.still = P(k, 1.5, 2.7, 4.7, 5.4)
    s.free = 1 - P(k, 1.2, 2.2, 8.6, 9.6)
    s.jaw = 0.26 - P(k, 0.9, 1.7, 5.4, 6.6) * 0.42 - P(k, 7, 7.6, 8.8, 9.6) * 0.5
    s.pitch = 0.13 + P(k, 0.4, 1.4, 5.4, 6.6) * 0.2
    s.tint = mix([1, 1, 1], [0.86, 0.97, 1.08], P(k, 0.5, 2.4, 4.8, 6))
    s.tint = mix(s.tint, [1.12, 0.88, 0.74], P(k, 5.6, 7, 9, 10.4))
    s.heat = R(k, 4.6, 7) * (1 - R(k, 9, 10.5))
    s.hot = P(k, 6.4, 7.6, 9.2, 10.6)
    s.hole = Math.max(s.hole, R(k, 6.7, 8.9))
    s.at[0] = P(k, 6.2, 7.6, 9.2, 10.4) * 0.22
    s.level = LEVEL - P(k, 7.6, 8.8, 9.4, 10.6) * 0.12
    s.lamp = P(k, 6.2, 7.4, 9.2, 10.4) * 0.9
    s.lampC = [1, 0.5, 0.16]
    s.lampP = [2.3, 0.7, 0.6]
    if (k > 0.2 && k < 2.6) s.emit.push(['frost', 90])
    if (k > 5 && k < 8.6) s.emit.push(['steam', 26])
    if (k > 7 && k < 9.4) s.emit.push(['ember', 46])
  },
}
const nitro2: Scene = {
  len: 4.6, swap: 9, poses: [1.4, 3], beats: [[0.1, 'pour'], [1, 'again'], [3.4, 'end']],
  run(k, s) {
    s.fall = P(k, 0.1, 0.4, 2.9, 3.4)
    s.fallC = [0.93, 0.98, 1]
    s.fallX = 0.9
    s.heat = P(k, 0.3, 1, 3, 4.2) * 0.8
    s.mist = P(k, 0.4, 1.3, 3, 4.4) * 0.7
    s.mistTop = 0.8
    s.free = 1 - P(k, 0.3, 0.8, 3.2, 4.2)
    s.lid = P(k, 0.7, 1.4, 3, 3.6)
    s.pitch = 0.13 + P(k, 0.5, 1.3, 3, 4) * 0.4
    s.at[1] = Math.sin(k * 2.4) * 0.03 * P(k, 0.6, 1.2, 3, 4)
    if (k > 0.5 && k < 3) s.emit.push(['steam', 60])
  },
}

const heat: Scene = {
  len: 10.4, hold: 5, swap: 5.4, poses: [1.8, 4.8, 6.3, 8.4], beats: [[0.1, 'coils'], [2.4, 'shell'], [5.9, 'shatter'], [8.8, 'end']],
  run(k, s, held) {
    const off = R(k, 5, 5.8)
    s.coil = R(k, 0.1, 1.8) * (1 - off * 0.85) * (1 - R(k, 6, 6.3))
    s.tint = mix([1, 1, 1], [1.2, 0.8, 0.6], R(k, 0.3, 2.2) * (1 - off))
    s.tint = mix(s.tint, [0.82, 0.96, 1.12], P(k, 6, 6.5, 8.2, 10))
    s.mist = P(k, 0.8, 2, 3.4, 5) * 0.2 + P(k, 5.9, 6.2, 7.4, 9.6) * 0.95
    s.mistC = mix([1, 0.7, 0.5], [0.92, 0.98, 1], R(k, 5.6, 6))
    s.mistTop = k < 5.9 ? 0.4 : 1.4 - R(k, 6.4, 9) * 1.2
    s.shell = R(k, 2, 4.4) * (1 - R(k, 5.98, 6.02))
    s.crack = R(k, 5.2, 5.95)
    s.frost = P(k, 6, 6.3, 7.6, 9.8) * 0.5
    s.glass = R(k, 6, 6.3) * (1 - R(k, 8, 10))
    s.free = 1 - P(k, 1.4, 2.4, 7.6, 9)
    // it lies in wait: one eye, half open, on the door
    s.lid = P(k, 3.4, 4.4, 5.3, 5.7) * (0.72 + Math.sin(held * 1.3) * 0.12)
    s.at[1] = -P(k, 3.2, 4.4, 5.4, 5.9) * 0.1
    s.shake = P(k, 5.4, 5.9, 6, 6.8) * 0.8
    gape(s, P(k, 5.7, 6, 7.2, 8.4))
    s.flash = P(k, 5.95, 6.05, 6.1, 6.9) * 0.55
    if (k > 5.98 && k < 6.12) s.emit.push(['shard', 900])
    if (k > 6 && k < 8) s.emit.push(['frost', 60])
  },
}
const heat2: Scene = {
  len: 4.6, swap: 9, poses: [1.4, 3], beats: [[0.1, 'coils'], [1.2, 'again'], [3.5, 'end']],
  run(k, s) {
    s.coil = P(k, 0.1, 1, 3.2, 3.8)
    s.tint = mix([1, 1, 1], [1.16, 0.84, 0.66], P(k, 0.2, 1.2, 3.2, 4.4))
    s.free = 1 - P(k, 0.4, 1, 3.4, 4.4)
    s.lid = P(k, 0.8, 1.6, 3.2, 3.7)
    s.at[1] = -P(k, 0.7, 1.8, 3.2, 4.4) * 0.14
    s.tilt = P(k, 0.7, 1.8, 3.2, 4.4) * 0.07
    gape(s, P(k, 1.6, 2.1, 2.5, 3) * 0.7)
    s.mist = P(k, 0.6, 1.6, 3, 4.2) * 0.2
  },
}

const water: Scene = {
  len: 12.4, swap: 5.2, poses: [2.2, 3.9, 5.7, 8.2, 11], beats: [[0.1, 'tap'], [2.6, 'under'], [4.2, 'drink'], [6.6, 'steam'], [9.6, 'clear'], [11, 'end']],
  run(k, s) {
    const up = R(k, 0.4, 3.4)
    const gulp = R(k, 4.3, 5.7)
    const back = R(k, 10.2, 12.2)
    s.level = LEVEL + up * 1.5 - gulp * 2.62 + back * 1.12
    liquid(s, WATER_A, WATER_B, R(k, 0.2, 1.6) * (1 - R(k, 9.6, 10.6)))
    s.fall = P(k, 0.05, 0.4, 5.4, 5.8)
    s.fallC = [0.72, 0.92, 0.96]
    s.fallX = 2.5
    s.free = 1 - P(k, 2.2, 3, 9.6, 10.6)
    s.yaw = 0.78 + P(k, 2.6, 3.4, 4, 4.4) * 0.3
    gape(s, P(k, 4, 4.4, 5.5, 6))
    s.pitch = 0.13 - P(k, 4, 4.5, 5.5, 6.2) * 0.12 + P(k, 6.4, 7, 8.8, 9.6) * 0.3
    s.belly = R(k, 4.4, 5.7) * (1 - R(k, 6.6, 9))
    s.heat = P(k, 6.2, 7, 8.6, 9.8) * 0.55
    s.mist = P(k, 6.3, 7.5, 8.4, 10.2) * 0.98
    s.mistC = [1, 0.95, 0.9]
    s.mistTop = 0.2 + R(k, 6.4, 7.6) * 1.8
    s.tint = mix([1, 1, 1], [1.15, 0.9, 0.78], P(k, 6.6, 7.6, 8.8, 10.4))
    s.lid = P(k, 6.6, 7.2, 9, 9.8) * 0.6
    if (k > 1 && k < 4.4) s.emit.push(['bubble', 30])
    if (k > 6.3 && k < 9) s.emit.push(['steam', 110])
  },
}
const water2: Scene = {
  len: 4.8, swap: 9, poses: [1.8, 3.4], beats: [[0.1, 'tap'], [1.1, 'again'], [3.6, 'end']],
  run(k, s) {
    s.fall = P(k, 0.05, 0.4, 3, 3.4)
    s.fallC = [0.72, 0.92, 0.96]
    s.fallX = 1.95
    s.free = 1 - P(k, 0.2, 0.8, 3.4, 4.4)
    s.pitch = 0.13 + P(k, 0.4, 1, 3, 4) * 0.62
    s.yaw = 0.78 - P(k, 0.4, 1, 3, 4) * 0.2
    gape(s, P(k, 0.5, 1, 3, 3.5))
    s.belly = P(k, 1, 3, 3.4, 4.6) * 0.5
    s.lid = P(k, 1, 1.6, 2.9, 3.4) * 0.7
  },
}

const vacuum: Scene = {
  len: 11.2, hold: 6.4, swap: 7.1, poses: [2.4, 6, 6.95, 9.4], beats: [[0.1, 'out'], [2.2, 'sleep'], [3.8, 'gas'], [6.85, 'boom'], [9.6, 'end']],
  run(k, s, held) {
    s.still = R(k, 0.6, 2.2) * (1 - R(k, 6.8, 6.9))
    s.grey = R(k, 0.4, 2) * (1 - R(k, 6.7, 6.9)) * (0.72 - R(k, 3.6, 6) * 0.42)
    s.free = 1 - P(k, 0.6, 1.4, 8.8, 9.8)
    s.lid = P(k, 1.4, 2.4, 6.8, 7)
    s.pitch = 0.13 - P(k, 1.4, 2.6, 6.8, 7) * 0.2
    s.at[1] = -P(k, 1.4, 2.6, 6.8, 7) * 0.12
    s.mist = R(k, 3.6, 6.2) * (1 - R(k, 6.95, 7.3)) * 0.85 + P(k, 7, 7.4, 8.4, 10.4) * 0.8
    s.mistC = mix([0.72, 0.8, 0.24], [0.42, 0.24, 0.22], R(k, 6.9, 7.1))
    s.mistTop = -0.5 + R(k, 3.6, 6.4) * 1.3 + Math.sin(held * 0.8) * 0.06
    s.flash = P(k, 6.8, 6.92, 7, 7.7) * 0.8
    s.shake = P(k, 6.8, 6.9, 7.3, 8.4)
    s.gone = P(k, 6.92, 7, 7.4, 9.4) * 0.52
    s.soot = Math.max(s.soot, R(k, 6.9, 7))
    s.lamp = P(k, 6.8, 6.95, 7.4, 9)
    s.lampC = [1, 0.6, 0.25]
    gape(s, P(k, 8.4, 8.9, 9.3, 10))
    if (k > 0.2 && k < 2) s.emit.push(['dust', 70])
    if (k > 6.85 && k < 7.1) s.emit.push(['debris', 500])
    if (k > 7 && k < 8.8) s.emit.push(['ember', 40])
  },
}
const vacuum2: Scene = {
  len: 5, swap: 9, poses: [1.6, 3.4], beats: [[0.1, 'out'], [1.6, 'again'], [3.8, 'end']],
  run(k, s) {
    s.still = P(k, 0.4, 1.4, 3.6, 4.4) * 0.97
    s.grey = P(k, 0.4, 1.4, 3.6, 4.6) * 0.72
    s.mist = P(k, 0.8, 2, 3, 4.4) * 0.55
    s.mistC = [0.62, 0.74, 0.5]
    s.mistTop = 0.5 - R(k, 2.6, 4) * 1.2
    s.free = 0.4
    s.yaw = 1.02
    gape(s, 0.12 + Math.sin(k * 2) * 0.1)
    if (k > 0.2 && k < 1.2) s.emit.push(['dust', 70])
  },
}

const peanut: Scene = {
  len: 11, swap: 5.4, poses: [1.05, 2.6, 6.4, 10], beats: [[0.1, 'toss'], [1.35, 'snap'], [2, 'wait'], [3.9, 'swell'], [6.2, 'down'], [9.6, 'end']],
  run(k, s) {
    const f = Math.min(1, Math.max(0, (k - 0.35) / 0.95))
    if (k < 1.32) s.nut = [3.2 - 1.15 * f, -0.1 + f * 0.45 + Math.sin(f * Math.PI) * 0.9, 4.2 - 3.05 * f]
    s.free = 1 - P(k, 0.1, 0.4, 9.4, 10.4)
    gape(s, P(k, 0.4, 0.9, 1.24, 1.36) * 0.9)
    if (k > 1.6 && k < 3.4) s.jaw = 0.26 - Math.abs(Math.sin(k * 5)) * 0.1
    // it looks at you while nothing happens
    s.yaw = 0.78 + P(k, 1.9, 2.4, 3.6, 4) * 0.24
    const w = R(k, 3.7, 5.9) * (1 - R(k, 8, 10) * 0.94)
    s.swell = w * (0.86 + Math.sin(k * 5.2) * 0.05)
    s.wink = w * 0.3
    s.lid = P(k, 4.4, 5.8, 8.4, 9.4) * 0.45
    s.tilt = Math.sin(k * 2.1) * 0.05 * w
    s.at[1] = w * 0.1
    s.wall = Math.max(s.wall, R(k, 5.2, 5.9))
    s.shake = P(k, 5.2, 5.5, 5.7, 6.4) * 0.5
    if (k > 5.3 && k < 5.6) s.emit.push(['debris', 120])
  },
}
/** Thousands of them. This one does not end well for the wall. */
const peanut2: Scene = {
  len: 11, swap: 99, poses: [1.8, 4.6, 7.4, 10.8], beats: [[0.1, 'rain'], [3.2, 'more'], [6.2, 'break'], [7.4, 'gone']],
  run(k, s) {
    s.level = LEVEL + R(k, 0.8, 3.4) * 0.72 - R(k, 6.4, 8.6) * 1.5
    liquid(s, PUNCH_A, PUNCH_B, R(k, 0.4, 2))
    s.free = 1 - R(k, 0.4, 1)
    s.lid = P(k, 0.8, 1.6, 5.4, 6)
    s.swell = R(k, 2.8, 6.3) * 1.75 * (1 - R(k, 6.8, 8.6) * 0.8) * (1 + Math.sin(k * 6) * 0.03)
    s.at[1] = R(k, 2.8, 6.2) * 0.25
    s.big = 1 + R(k, 3, 6.3) * 0.18
    s.wall = Math.max(s.wall, R(k, 3.6, 5.6))
    s.burst = R(k, 6.1, 7)
    s.shake = P(k, 3.4, 5.8, 6.6, 7.8) * 0.9
    s.dim = 1 - R(k, 7, 9) * 0.35
    s.mist = P(k, 6.1, 6.6, 7.4, 9.4) * 0.7
    s.mistC = [0.7, 0.5, 0.4]
    s.mistTop = 1
    if (k < 3.6) s.emit.push(['nuts', 170])
    if (k > 6 && k < 6.8) s.emit.push(['debris', 260])
    flee(s, R(k, 7.4, 10.4))
  },
}
/** Turns its back and goes into the hole in the wall. */
const flee = (s: Room, t: number) => {
  s.turn = t * 1.9
  s.at = [s.at[0] - 0.5 * t, s.at[1] + 0.2 * t, -4.2 * t * t]
  s.fade = R(t, 0.45, 1)
  s.body = t < 0.995
}

const broom: Scene = {
  len: 10.6, swap: 7.6, poses: [0.8, 2.4, 5.2, 8.4], beats: [[0.1, 'asleep'], [1.5, 'throw'], [3.4, 'wake'], [5, 'study'], [7.2, 'toss'], [8.5, 'end']],
  run(k, s) {
    s.free = 1 - P(k, 0, 0.3, 9.4, 10.4)
    s.lid = 1 - R(k, 3.4, 4)
    if (k > 9.4) s.lid = 0
    s.wink = k > 1.9 && k < 4.9 ? 1 : 0
    s.pitch = 0.13 - (1 - R(k, 3.5, 4.4)) * 0.16 + P(k, 7.6, 8.2, 9, 9.8) * 0.16
    s.yaw = 0.78 + P(k, 4.9, 5.6, 6.8, 7.3) * 0.1
    s.paw = R(k, 3.6, 4.5) * (1 - R(k, 4.8, 5.6) * 0.24) * (1 - R(k, 7.4, 8.3)) + P(k, 6.7, 6.95, 7.05, 7.3) * 0.2
    s.shake = P(k, 1.88, 1.92, 1.96, 2.3) * 0.35
    // a slow laugh
    s.jaw = 0.26 - P(k, 7.9, 8.2, 9.2, 9.8) * (0.2 + Math.abs(Math.sin(k * 7)) * 0.22)
    s.at[1] = P(k, 7.9, 8.2, 9.2, 9.8) * Math.sin(k * 14) * 0.012
    if (k > 1.45 && k < 1.9) s.broom = { grip: 'fly', t: (k - 1.45) / 0.45, spin: 0 }
    else if (k >= 1.9 && k < 4.7) s.broom = { grip: 'eye', t: 0, spin: Math.exp(-(k - 1.9) * 3.4) * Math.sin((k - 1.9) * 34) * 0.16 }
    else if (k >= 4.7 && k < 7) s.broom = { grip: 'paw', t: R(k, 4.7, 5.4), spin: Math.sin((k - 5.2) * 1.7) * 0.5 * P(k, 5.2, 5.7, 6.5, 7) }
    else if (k >= 7 && k < 7.9) s.broom = { grip: 'toss', t: (k - 7) / 0.7, spin: 0 }
  },
}
const broom2: Scene = {
  len: 4.6, swap: 9, poses: [1.3, 2.8], beats: [[0.1, 'throw'], [1, 'again'], [1.9, 'toss'], [3.2, 'end']],
  run(k, s) {
    s.free = 1 - P(k, 0, 0.3, 3.4, 4.4)
    s.paw = R(k, 0.2, 0.7) * (1 - R(k, 2.4, 3.2)) + P(k, 1.6, 1.8, 1.95, 2.3) * 0.18
    s.yaw = 0.92
    if (k > 0.3 && k < 0.8) s.broom = { grip: 'fly', t: ((k - 0.3) / 0.5) * 0.72, spin: 0 }
    else if (k >= 0.8 && k < 1.8) s.broom = { grip: 'paw', t: R(k, 0.8, 1), spin: 0.2 }
    else if (k >= 1.8 && k < 2.6) s.broom = { grip: 'toss', t: (k - 1.8) / 0.6, spin: 0 }
    s.jaw = 0.26 - P(k, 2.4, 2.8, 3.4, 4) * (0.2 + Math.abs(Math.sin(k * 7)) * 0.2)
  },
}

const statue: Scene = {
  len: 13, hold: 5, swap: 5.9, poses: [2, 4.8, 5.8, 7.4, 10.4], beats: [[0.1, 'crane'], [2.6, 'stare'], [5.1, 'dark'], [6.8, 'back'], [8.6, 'dark2'], [9.8, 'eyes'], [11.6, 'end']],
  run(k, s) {
    const close = k > 5.8
    s.statue = { x: close ? 1.7 : 2.7, y: 3.6 * (1 - R(k, 0.2, 1.8)) + 3.6 * R(k, 10.8, 12.4), z: close ? -0.75 : 0.1, s: 1 }
    if (close) s.statue.x += R(k, 10.6, 11.2) * 0.6
    s.free = 1 - P(k, 0.6, 1.6, 11.4, 12.6)
    // as far from it as the wall allows, looking at nothing else
    s.at[0] = -P(k, 1, 2.4, 11, 12.8) * (close ? 0.98 : 0.72)
    s.at[2] = -P(k, 1, 2.4, 11, 12.8) * 0.35
    s.yaw = 0.78 - P(k, 1, 2.2, 11, 12.4) * 0.55
    s.pitch = 0.13 + P(k, 1, 2.2, 11, 12.4) * 0.05
    s.still = P(k, 2.2, 3, 5, 5.2) * 0.85
    s.dim = 1 - P(k, 5.1, 5.35, 6.3, 6.75) - P(k, 8.6, 8.85, 9.3, 9.8)
    s.shake = P(k, 5.75, 5.85, 5.95, 6.25) * 0.4
    s.gone = P(k, 6.0, 6.2, 6.8, 8.4) * 0.38
    gape(s, P(k, 6.4, 6.9, 7.6, 8.2) * 0.8)
  },
}
/** The light goes off and nothing happens: it has eyes for the dark now, and they shine in it. */
const statue2: Scene = {
  len: 7.4, swap: 99, poses: [1.8, 3, 4.6], beats: [[0.1, 'crane'], [2.2, 'dark'], [3.4, 'again'], [6, 'end']],
  run(k, s) {
    s.statue = { x: 2.4, y: 3.6 * (1 - R(k, 0.1, 1.4)) + 3.6 * R(k, 5.2, 6.6), z: 0.1, s: 1 }
    s.free = 1 - P(k, 0.4, 1, 6, 7)
    s.yaw = 0.35
    s.at[0] = -P(k, 0.4, 1.4, 5.8, 7) * 0.3
    s.dim = 1 - P(k, 2.2, 2.45, 2.9, 3.3)
    gape(s, P(k, 4, 4.5, 5, 5.6) * 0.8)
  },
}

/** Eighteen boxes: in, trembling, open. */
const shop: Scene = {
  len: 13.4, hold: 7, swap: 4.4, poses: [1.3, 3.6, 6.4, 8.6, 11.6], beats: [[0.1, 'crate'], [1.7, 'cart'], [3.4, 'wait'], [4.8, 'boxes'], [7.3, 'burst'], [9.8, 'wrong'], [11.8, 'end']],
  run(k, s, held) {
    const inn = R(k, 0.1, 1.3)
    const out = R(k, 1.7, 3.2)
    if (k < 3.4) s.crate = { at: [-0.2 - out * 8.6, 3.9 * (1 - inn) + 0.18, 0], card: false }
    s.body = k < 1.4 || k > 7.3
    if (k < 2) s.yaw = 0.78 - R(k, 0.2, 0.8) * 0.78 // the box has to close over the snout
    s.level = LEVEL - P(k, 1.3, 2.6, 10.4, 12.2) * 1.14
    s.free = 1 - P(k, 0, 0.4, 11.4, 12.8)
    if (k > 4.4 && k < 8.6) s.boxes = { drop: (k - 4.6) / 1.7, shake: R(k, 6.4, 7) * (0.6 + 0.4 * Math.sin(held * 2.2)) + R(k, 7, 7.3), open: R(k, 7.3, 8.1) }
    s.part = k > 7.2 ? 1 - R(k, 8.1, 10) : 0
    // the pieces try twice
    s.part += P(k, 9.2, 9.5, 9.6, 10.1) * 0.16
    s.pitch = 0.13 + P(k, 10.2, 10.6, 11, 11.6) * 0.16
    s.tilt = P(k, 9.8, 10.2, 10.8, 11.6) * -0.08
    gape(s, P(k, 10.6, 11, 11.6, 12.4) * 0.5)
    s.shake = P(k, 7.2, 7.35, 7.5, 8) * 0.3
    if (k > 7.3 && k < 7.7) s.emit.push(['card', 160])
  },
}
const shop2: Scene = {
  len: 6.2, swap: 99, poses: [1.1, 3.4, 5], beats: [[0.1, 'crate'], [1.4, 'cart'], [2.9, 'again'], [4.9, 'end']],
  run(k, s) {
    const out = P(k, 1.3, 2.4, 2.7, 3.7)
    if (k < 5.1) s.crate = { at: [-0.2 - out * 8.6, 3.9 * (1 - R(k, 0.1, 1.1)) + 0.18 + 3.9 * R(k, 4, 5.1), 0], card: false }
    s.body = k < 1.15 || k > 3.95
    if (k < 2) s.yaw = 0.78 - R(k, 0.2, 0.8) * 0.78 // the box has to close over the snout
    s.free = 1 - P(k, 0, 0.3, 5, 6)
  },
}

const sun: Scene = {
  len: 17.4, swap: 3, poses: [1.4, 5.6, 8.4, 11.6, 13.2, 15.4], beats: [[0.1, 'crate'], [1.6, 'launch'], [5.6, 'd5'], [8, 'd12'], [11, 'd28'], [13.3, 'crash'], [15.8, 'end']],
  run(k, s) {
    const go = Math.max(0, k - 1.7)
    if (k < 4) s.crate = { at: [-0.2, 3.9 * (1 - R(k, 0.1, 1.2)) + 0.18 + go * go * 0.95, 0], card: false }
    s.body = k < 1.3 || k > 13
    if (k < 2) s.yaw = 0.78 - R(k, 0.2, 0.8) * 0.78 // the box has to close over the snout
    s.free = 1 - P(k, 0, 0.3, 15.4, 16.8)
    s.roof = Math.max(s.roof, R(k, 1.5, 2.2))
    s.shake = P(k, 1.6, 2, 3, 3.8) * 0.7 + P(k, 13.3, 13.4, 13.7, 14.8)
    s.lamp = P(k, 1.6, 2, 2.8, 3.8)
    s.lampC = [1, 0.62, 0.25]
    s.lampP = [0, 0.4 + go * 0.5, 0.6]
    s.mist = P(k, 1.7, 2.2, 3.2, 4.2) * 0.8 + P(k, 13.3, 13.6, 14.4, 16.4) * 0.75
    s.mistC = [0.96, 0.86, 0.76]
    s.mistTop = 0.4
    if (k > 3.6 && k < 13) {
      const j = k - 3.6
      s.day = j < 2 ? j * 2.5 : j < 4.4 ? 5 + ((j - 2) / 2.4) * 7 : Math.min(28, 12 + ((j - 4.4) / 3.2) * 16)
    }
    s.night = P(k, 3.6, 4.2, 12.6, 13)
    // the wings go over the window before it lands
    s.dim = 1 - P(k, 12.4, 12.8, 13.1, 13.7) * 0.9
    const drop = 1 - Math.min(1, Math.max(0, (k - 13) / 0.42)) ** 2
    s.at[1] = k > 13 ? drop * 3.6 - P(k, 13.42, 13.6, 13.7, 14.6) * 0.34 : 0
    s.heat = k > 13 ? 1 - R(k, 13.6, 15.6) : 0
    gape(s, P(k, 14.6, 15, 15.8, 16.6) * 0.8)
    if (k > 1.7 && k < 3.4) s.emit.push(['flame', 260])
    if (k > 13.3 && k < 13.7) s.emit.push(['splash', 460], ['debris', 160])
    if (k > 13.6 && k < 15.4) s.emit.push(['steam', 50])
  },
}
const sun2: Scene = {
  len: 9.4, swap: 99, poses: [1.4, 4.8, 7.8], beats: [[0.1, 'crate'], [1.4, 'launch'], [3.6, 'again'], [5.7, 'crash'], [7.9, 'end']],
  run(k, s) {
    const go = Math.max(0, k - 1.5)
    if (k < 3.4) s.crate = { at: [-0.2, 3.9 * (1 - R(k, 0.1, 1)) + 0.18 + go * go * 1.2, 0], card: false }
    s.body = k < 1.1 || k > 5.4
    if (k < 2) s.yaw = 0.78 - R(k, 0.2, 0.8) * 0.78 // the box has to close over the snout
    s.free = 1 - P(k, 0, 0.3, 7.6, 9)
    s.shake = P(k, 1.4, 1.8, 2.6, 3.2) * 0.7 + P(k, 5.7, 5.8, 6.1, 7)
    s.mist = P(k, 1.5, 2, 2.8, 3.6) * 0.8 + P(k, 5.7, 6, 6.6, 8.4) * 0.6
    s.mistC = [0.96, 0.86, 0.76]
    s.mistTop = 0.4
    if (k > 3.2 && k < 5.4) s.day = Math.min(4, 1 + (k - 3.2) * 1.5)
    s.night = P(k, 3.1, 3.5, 5, 5.4)
    s.dim = 1 - P(k, 4.9, 5.2, 5.5, 6) * 0.9
    s.at[1] = k > 5.4 ? (1 - Math.min(1, (k - 5.4) / 0.36) ** 2) * 3.6 - P(k, 5.76, 5.9, 6, 6.8) * 0.3 : 0
    if (k > 1.5 && k < 2.8) s.emit.push(['flame', 260])
    if (k > 5.7 && k < 6) s.emit.push(['splash', 460])
  },
}

/** The request is refused: nothing happens in the chamber, except that it looks. */
const toaster: Scene = {
  len: 8.6, swap: 99, poses: [2.2, 4, 7], beats: [[0.1, 'rise'], [2.2, 'look'], [3.6, 'pop'], [5, 'deny'], [6.8, 'end']],
  run(k, s) {
    const w = P(k, 0.6, 1.4, 6.8, 8.2)
    s.free = 1 - w
    s.yaw = 0.78 + w * 0.34
    s.pitch = 0.13 - P(k, 0.8, 1.6, 3.6, 3.9) * 0.26 + P(k, 3.7, 4, 4.2, 4.9) * 0.24
    s.at[0] = w * 0.12
    s.lid = P(k, 5, 5.4, 6.2, 6.8) * 0.55
  },
}
const toaster2: Scene = { ...toaster, len: 5.4, poses: [2, 4], beats: [[0.1, 'rise'], [1.6, 'pop'], [2.4, 'again'], [4, 'end']], run: (k, s) => toaster.run(k < 1.6 ? k : k + 2, s, 0) }

export const SCENES: Record<Test, [Scene, Scene]> = {
  nitro: [nitro, nitro2], heat: [heat, heat2], water: [water, water2], vacuum: [vacuum, vacuum2], peanut: [peanut, peanut2],
  broom: [broom, broom2], statue: [statue, statue2], shop: [shop, shop2], sun: [sun, sun2], toaster: [toaster, toaster2],
}

// ---- the way out: through whatever was broken last
const alarm = (k: number, s: Room) => {
  s.free = 1 - R(k, 0, 0.6)
  // slow: one swell of red every two seconds
  s.tint = mix([1, 1, 1], [1.1, 0.72, 0.68], R(k, 0.2, 1) * (0.6 + 0.4 * Math.sin(k * 3)))
  s.shake = P(k, 0.6, 1.2, 2.4, 3.4) * 0.35
}
const way = (len: number, poses: number[], go: number, run: (k: number, s: Room) => void): Scene => ({
  len, swap: 99, poses, beats: [[0.1, 'alarm'], [1, 'roar'], [go, 'leave'], [len - 0.6, 'empty']],
  run(k, s) {
    alarm(k, s)
    gape(s, P(k, 0.8, 1.4, 2, 2.6))
    s.dim = 1 - R(k, len - 2, len) * 0.3
    run(k, s)
  },
})
export const EXITS: Record<Exit, Scene> = {
  floor: way(8, [1.4, 4.4, 7.9], 2.6, (k, s) => {
    s.level = LEVEL - R(k, 1.8, 4.6) * 1.14
    s.hot = P(k, 2, 3, 6, 7.6)
    s.melt = R(k, 2.6, 5.4)
    s.heat = R(k, 1.6, 3)
    s.at = [0, -R(k, 3.4, 6.6) * 2.4, 0]
    s.tilt = -R(k, 3, 5.6) * 0.16
    s.mist = P(k, 2.4, 3.6, 6, 8) * 0.6
    s.mistTop = 0.1
    s.body = k < 6.6
    if (k > 2.6 && k < 6) s.emit.push(['ember', 50], ['steam', 30])
  }),
  door: way(7.6, [1.4, 4, 7.5], 2.8, (k, s) => {
    const t = Math.max(0, k - 2.6) / 3
    s.yaw = 0.78 - R(k, 2, 3) * 0.72
    s.at = [t * t * 8.5, Math.abs(Math.sin(t * 9)) * 0.08, 0]
    s.level = LEVEL - R(k, 3.4, 7) * 0.5
    s.body = t < 1
    if (k > 2.8 && k < 4.6) s.emit.push(['splash', 60])
  }),
  drain: way(8.4, [1.4, 4.4, 8.3], 2.4, (k, s) => {
    s.level = LEVEL - R(k, 2, 5.4) * 1.14
    s.big = 1 - R(k, 3, 6.4) * 0.9
    s.at = [0.5 * R(k, 3, 6.4), -1.0 * R(k, 3, 6.2) - R(k, 6.2, 7.2) * 0.5, 0.9 * R(k, 3, 6.4)]
    s.yaw = 0.78 + R(k, 3, 6) * 0.3
    s.body = k < 7.2
  }),
  wall: way(8.4, [1.4, 3.2, 8.3], 2.6, (k, s) => {
    s.wall = 1
    s.burst = R(k, 2.4, 3.1)
    s.mist = P(k, 2.5, 3, 4, 6) * 0.7
    s.mistC = [0.72, 0.5, 0.42]
    s.mistTop = 0.9
    s.level = LEVEL - R(k, 2.8, 6) * 0.9
    flee(s, R(k, 3.6, 7.2))
    if (k > 2.4 && k < 3) s.emit.push(['debris', 260])
  }),
  roof: way(7.4, [1.4, 4, 7.3], 2.6, (k, s) => {
    s.pitch = 0.13 + R(k, 1.6, 2.8) * 0.5
    s.at = [0, R(k, 2.8, 5.6) * 4.2, -0.3 * R(k, 2.8, 5.4)]
    s.tilt = R(k, 2.4, 4.4) * 0.42
    s.body = k < 5.6
    if (k > 2.8 && k < 4) s.emit.push(['splash', 90])
    if (k > 3.4 && k < 5.4) s.emit.push(['dust', 40])
  }),
  box: way(9, [1.4, 4, 8.9], 2.8, (k, s) => {
    s.crate = k < 2 ? null : { at: [-0.2 + Math.max(0, k - 4.6) ** 1.6 * 0.9, 3.9 * (1 - R(k, 2, 3.4)) + 0.18 + (k > 4.6 ? Math.abs(Math.sin(k * 7)) * 0.07 : 0), 0], card: true }
    s.body = k < 3.4
    s.level = LEVEL - R(k, 2.6, 4) * 0.5
  }),
  glass: way(8, [1.4, 3.6, 7.9], 4.6, (k, s) => {
    s.yaw = 0.78 + R(k, 1.6, 2.6) * 0.36
    s.at = [-0.6 * R(k, 2, 5), 0.08 * R(k, 2, 5), 1.15 * R(k, 2, 5)]
    s.dim = 1 - R(k, 3.6, 5) * 0.95 + R(k, 6.4, 7.6) * 0.6
    s.body = k < 5.8
    s.level = LEVEL - R(k, 5.4, 6) * 0.6
  }),
}
/** The empty chamber, after. */
export const EMPTY = (exit: Exit | 'nuts', s: Room) => {
  s.body = false
  s.dim = 0.72
  s.tint = [1.04, 0.86, 0.8]
  s.level = exit === 'floor' || exit === 'drain' || exit === 'nuts' ? LEVEL - 1.14 : exit === 'wall' ? LEVEL - 0.9 : exit === 'roof' ? LEVEL : LEVEL - 0.55
  if (exit === 'wall' || exit === 'nuts') s.burst = 1
  if (exit === 'floor') s.melt = 1
}
