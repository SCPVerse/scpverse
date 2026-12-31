// The table of the visit to SCP-049 as plain numbers: where each thing lies and which strip of wood belongs to whom.
// His counting hand has a lane of its own on the right, his writing hand has the page, the food stays in the middle and
// your hands have the near edge. Nothing may be put down in another's place (tools/check/jobs/r28-049-mesa.cjs).
export type V3 = [number, number, number]
export type View = 'door' | 'seat' | 'back' | 'book' | 'out'
export type Mood = 'calm' | 'wait' | 'hands' | 'near' | 'breath' | 'still' | 'glove' | 'ill'
/** Where the light asks you to look: at him while he speaks, at his hand when it moves, at the table when it is up to you. */
export type Focus = 'all' | 'face' | 'hand' | 'body' | 'table' | 'mine'
export interface Pose {
  view: View
  mood: Mood
  /** Fingers of his hand that are open, 0 to 5. */
  f: number
  /** Your hands: on the table, palms up, or on the button. */
  mine: 'table' | 'show' | 'button'
  /** Sprigs of lavender left. */
  lav: number
  /** How many things have come out of the bag (1 plates, 2 cheese, 3 lightning rod, 4 pork). */
  bag: number
  /** Dinner is on the table; after it, the notebook. */
  meal: boolean
  book: boolean
  writes: boolean
  /** What you took to your plate. */
  ate: string
  /** The guard has the door open. */
  door: number
  focus: Focus
  /** A sheet of paper covers the left side of a wide screen: he makes room. */
  aside: boolean
}
export const TOP = 0.78
/** The far edge of the table, his side. His body stays behind it. */
export const EDGE = -0.41

export interface Layout {
  candle: V3
  /** Where the bag stands during dinner, and where it waits the rest of the time. */
  bag: V3; aside: V3
  book: V3; well: V3; btn: V3; rail: V3; lav: V3; lavTurn: number; door: number
  cheese: V3; pork: V3; cracker: V3; plate: V3
  /** Wrist of the counting hand on the wood, for each thing that troubles him. y is worked out from the hand. */
  count: Record<Mood, [number, number]>
  /** Where the writing hand lies when it holds no pen. */
  idle: [number, number]
}
const same = {
  cheese: [-0.245, TOP, 0.075] as V3, pork: [-0.025, TOP, 0.05] as V3, cracker: [-0.17, TOP, 0.265] as V3, plate: [0.03, TOP, 0.25] as V3,
  count: { calm: [0.268, -0.12], wait: [0.268, -0.12], still: [0.268, -0.12], breath: [0.268, -0.1], hands: [0.264, -0.07], near: [0.26, -0.01], glove: [0.258, 0.05], ill: [0.15, 0.29] } as Layout['count'],
  idle: [-0.16, -0.215] as [number, number],
}
export const WIDE: Layout = { ...same, candle: [0.52, 1.2, -0.02], bag: [-0.66, TOP, -0.06], aside: [-0.78, TOP, -0.12], book: [-0.13, TOP + 0.004, -0.03], well: [-0.4, TOP, 0.05], btn: [0.45, TOP, 0.52], rail: [-0.36, 0.8, 0.62], lav: [0.4, TOP + 0.01, 0.3], lavTurn: -0.12, door: 0.86 }
export const TALL: Layout = { ...same, idle: [-0.15, -0.215], candle: [0.46, 1.2, -0.13], bag: [-0.55, TOP, -0.24], aside: [-0.8, TOP, -0.24], book: [-0.115, TOP + 0.004, -0.02], well: [-0.385, TOP, 0.07], btn: [0.3, TOP, 0.62], rail: [-0.33, 0.8, 0.66], lav: [0.33, TOP + 0.01, 0.38], lavTurn: -0.1, door: 0.66 }

/** What cannot be passed through, for the test: discs and boxes standing on the wood, with their height. */
export interface Solid { id: string; r?: number; box?: [number, number]; h: number }
export const SOLID: Record<string, Solid> = {
  cheese: { id: 'cheese', r: 0.103, h: 0.066 }, pork: { id: 'pork', box: [0.098, 0.062], h: 0.075 }, cracker: { id: 'cracker', r: 0.09, h: 0.03 }, plate: { id: 'plate', r: 0.08, h: 0.018 },
  book: { id: 'book', box: [0.215, 0.138], h: 0.034 }, well: { id: 'well', r: 0.028, h: 0.05 }, dish: { id: 'dish', r: 0.105, h: 0.028 }, stick: { id: 'stick', r: 0.022, h: 0.36 }, bag: { id: 'bag', box: [0.19, 0.1], h: 0.21 },
  lav: { id: 'lav', box: [0.05, 0.11], h: 0.03 }, btn: { id: 'btn', box: [0.05, 0.05], h: 0.05 },
}
