// SCP-261: what a product is, and what its surprise may touch in the room. Pure types, small sounds and the choice of
// what falls. The number typed never reaches choose(): the file says it changes nothing.
import { gsap } from 'gsap'
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import type { Pack, Script } from './scp261-art'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** file: the article. log: Experiment Log 261 Ad De. ours: made up here. */
export type Src = 'file' | 'log' | 'ours'
export interface Room {
  /** A veil of colour over everything, for a while. */
  veil(color: string, a: number, secs: number): void
  /** Paints the wall, and it stays painted. */
  wall(color: string): void
  /** The colours leave, then come back. */
  grey(secs: number): void
  /** One hour more on the wall clock. */
  hour(): void
  /** No sound at all for a while. */
  mute(secs: number): void
  /** The coins leave their dish and come to 0,0 of the product, then go home. */
  coins(secs: number): void
  rain(on: boolean): void
  /** Everything loose on the counter goes with the wind. */
  gust(): void
  /** Lets something loose in the room. `at` is where it starts, on the product's own 400 × 400. */
  air(kind: 'bubble' | 'bird' | 'cake' | 'paper', svg: string, at: [number, number]): void
  /** The counter leans towards the product. */
  heavy(on: boolean): void
  /** The coins of the last purchase, as sounds. */
  last(): number[]
}
export interface Act {
  $: (q: string) => SVGGraphicsElement
  all: (q: string) => SVGGraphicsElement[]
  /** Runs later, unless the product is gone by then. */
  after: (secs: number, fn: () => void) => void
  /** Which touch this is, from 0. */
  n: number
  calm: boolean
  L: Lang
  /** A timeline whose groups turn and grow around their own 0,0. In calm mode it jumps to its end. */
  tl: (o?: gsap.TimelineVars) => gsap.core.Timeline
  room: Room
}
export interface Good {
  id: string
  src: Src
  /** 1 a snack with something odd, 2 bizarre, 3 should not have been opened. */
  tier: 1 | 2 | 3
  place?: PlaceId
  name: Text
  /** Without a pack it falls as it is. */
  pack?: Pack
  /** What was inside. */
  is: Text
  /** What the hand does next, one label for each touch. */
  verb: Text[]
  /** What happened, one line for each touch (or one for all). */
  wow: Text[]
  inside: (L: Lang) => string
  /** Not there yet when it is opened. */
  hide?: string
  /** Where the parts start. */
  set?: (e: Act) => void
  act: (e: Act) => void
}

// ------------------------------------------------------------------ the places on the labels (all ours)
export type PlaceId = 'tide' | 'hour' | 'cloud' | 'inside' | 'yard'
export const PLACES: Record<PlaceId, { script: Script; name: Text; line: Text }> = {
  tide: { script: 'tide', name: x('High Tide', 'Maré Alta'), line: x('where the sea comes into the house every afternoon', 'onde o mar entra em casa toda tarde') },
  hour: { script: 'hour', name: x('Thirteen O’Clock', 'Treze em Ponto'), line: x('where the clock has one hour more', 'onde o relógio tem uma hora a mais') },
  cloud: { script: 'cloud', name: x('Upper Cloud', 'Nuvem de Cima'), line: x('where people live above the rain', 'onde se mora acima da chuva') },
  inside: { script: 'inside', name: x('Inside-Out', 'Avesso'), line: x('where things are more timid than people', 'onde as coisas são mais tímidas que as pessoas') },
  yard: { script: 'yard', name: x('Backyard Moon', 'Lua de Quintal'), line: x('where every house has a moon of its own', 'onde cada casa tem a sua lua') },
}

// ------------------------------------------------------------------ small sounds
let quiet = false
export const setQuiet = (on: boolean) => void (quiet = on)
export const snd = {
  note: (o: Parameters<typeof note>[0]) => { if (!quiet) note(o) },
  hush: (o: Parameters<typeof hush>[0]) => { if (!quiet) hush(o) },
  sfx: (n: string, o: Parameters<typeof sfx>[1] = {}) => { if (!quiet) sfx(n, o) },
  pop: (f = 520, at = 0, vol = 0.06) => snd.note({ f, to: f * 1.9, dur: 0.07, vol, at }),
  crunch: (at = 0) => [0, 0.05, 0.11].forEach((d, i) => snd.hush({ f: 2600 - i * 500, q: 0.9, dur: 0.05, vol: 0.14, at: at + d })),
  fizz: (dur = 1.2, at = 0) => snd.hush({ f: 6200, to: 3800, q: 0.8, dur, vol: 0.05, at, attack: 0.03 }),
  whoosh: (dur = 0.7, at = 0, vol = 0.12) => snd.hush({ f: 300, to: 1500, q: 0.8, dur, vol, at, attack: dur * 0.4 }),
  tune: (fs: number[], step = 0.13, vol = 0.045, type: OscillatorType = 'triangle') => fs.forEach((f, i) => f && snd.note({ f, type, dur: step * 1.6, vol, at: i * step })),
}

/** gsap for groups drawn around their own 0,0. */
export const timeline = (calm: boolean, live: gsap.core.Timeline[]) => (o: gsap.TimelineVars = {}) => {
  const t = gsap.timeline({ defaults: { svgOrigin: '0 0', ease: 'power2.out' }, ...o, ...(calm ? { repeat: 0 } : {}) })
  live.push(t)
  // in calm mode the picture goes straight to how it ends
  if (calm) queueMicrotask(() => t.progress(1, true))
  return t
}

// ------------------------------------------------------------------ the temper of the machine
export interface Sale { yen: number; gap: number | null; plug: boolean }
/** How much one purchase upsets it: pace, money, and no power. All three are in the file. */
export const upset = ({ yen, gap, plug }: Sale) => {
  const pace = gap === null ? 0.05 : gap < 10 ? 0.24 : gap < 20 ? 0.15 : gap < 40 ? 0.08 : 0.04
  const money = yen > 500 ? Math.min(0.32, 0.08 + (yen - 500) / 6000) : 0
  return (pace + money) * (plug ? 1 : 1.35)
}
/** Which shelf of the world it reaches for. `r` is 0..1. */
export const tierOf = (heat: number, r: number): 1 | 2 | 3 => (heat < 0.3 ? (r < 0.72 ? 1 : 2) : heat < 0.58 ? (r < 0.24 ? 1 : 2) : r < 0.42 ? 2 : 3)
/** What falls: something nobody has seen yet, if there is any left. The number that was typed is not asked for. */
export function choose<G extends { id: string; tier: number }>(all: G[], tier: number, seen: string[], out: string[], r = Math.random()): G {
  const free = all.filter((g) => !out.includes(g.id))
  for (const pool of [free.filter((g) => g.tier === tier && !seen.includes(g.id)), free.filter((g) => g.tier === tier), free.filter((g) => g.tier < 3 && !seen.includes(g.id)), free]) if (pool.length) return pool[Math.floor(r * pool.length) % pool.length]
  return all[0]
}
