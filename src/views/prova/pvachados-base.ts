// Achados e perdidos: what every thing out of the box can do. A thing is drawn in its own units, standing on (0, 0),
// upwards is negative; the counter says where it is and how big. The hand asks it three questions: is this point a
// part of you that moves (use), or do I just carry you, or shall we see which way the finger goes (ask)?
import type { Lang } from '../../i18n'
import { shade, type G } from './pvachados-draw'
import type { Id, Text } from './pvachados-words'
import type { Pose } from './pvachados-hand'

export interface Env {
  L: Lang
  calm: boolean
  /** Seconds since the counter opened. */
  t: number
  /** Beats of the radio's tune so far, or null while it is off. */
  beat(): number | null
  /** The hand in the thing's own units, or null when it is away. */
  hand(t: Thing): { x: number; y: number } | null
  /** The flute talks. */
  say(text: string, x: number, y: number): void
  hush(): void
  /** For the paper that takes note of everything. */
  log(kind: string): void
  lore(): { at: Text; lines: string[] }
  /** For whoever listens instead of looking. */
  tell(text: string): void
  /** It has shown what is strange about it. */
  reveal(t: Thing): void
  /** Draws what stands beside the thing on the shelf, for the mirror. */
  beside(t: Thing, g: G, w: number, h: number): void
  pan(t: Thing): number
}
export type Zone = 'use' | 'ask' | 'carry' | null
export type Where = 'box' | 'counter' | 'hand' | 'shelf'

export abstract class Thing {
  abstract id: Id
  /** Room it takes, for touching and for the shelf. */
  abstract w: number
  abstract h: number
  /** Where a hand holds it, on its right side. */
  abstract grip: [number, number]
  /** Contact with the counter: half width and half depth of the shadow. */
  abstract foot: [number, number]
  /** Paper is read, so it may grow to the width of a phone. */
  wide = false
  /** Lying flat, it is drawn from its middle and the shadow hugs it. */
  flat = false
  where: Where = 'box'
  x = 0; y = 0; s = 1
  /** Lean while it is being carried. */
  rot = 0
  constructor(protected e: Env) {}
  abstract draw(g: G): void
  shadow(g: G, a = 0.42) { shade(g, 0, 0, this.foot[0], this.foot[1], a) }
  zone(_x: number, _y: number): Zone { return 'carry' }
  /** For an 'ask': the finger went this way. */
  decide(_dx: number, _dy: number): 'use' | 'carry' { return 'carry' }
  /** An 'ask' that turns into a use when the finger stays. */
  holds = false
  down(_x: number, _y: number) {}
  move(_x: number, _y: number) {}
  up() {}
  /** Being carried: how far it went in this frame, in its own units. */
  carried(_dx: number, _dy: number, _dt: number) {}
  dropped(_h: number) {}
  /** Where it is seen, for the string of the tag and the ring of the focus: aside of its foot, and how high now. */
  spotSeen(): [number, number] { return [0, this.h] }
  /** Returns true when the key belongs to the thing. */
  key(_k: string, _down: boolean): boolean { return false }
  tick(_dt: number) {}
  /** Something hit it, or shook the shelf. dir is where it came from: -1 left, 1 right, 0 from below. */
  bump(_force: number, _dir: number) {}
  /** Light it gives to the room. */
  light(): { k: number; c: string; y: number } | null { return null }
  /** Pose of the hand over a point of it. */
  pose(_x: number, _y: number): Pose { return 'open' }
  gone() {}
}
