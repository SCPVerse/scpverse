// What the hall of SCP-6820 can be told. In a file of its own: the page needs it at once, and the hall (three) comes later.
export interface Pose {
  /** The doors of the lift, 0 shut to 1 open. */
  doors: number
  /** From the inside of the lift, 0, to the rail of the gallery, 1. */
  out: number
  /** The core stands aside, 1, to leave room for a paper. */
  read: number
  /** The reader leans over the rail. */
  near: number
  /** What was erased is awake: the hall goes red and the plates come loose. */
  wake: number
  /** What is seen in the middle of it: a light, 0, an eye with its lids shut, just over 0, or wide open, 1. */
  eye: number
  // What the attempts did to it, 0 not yet to 1 done. All of them come from the place on the page and from nothing else.
  /** The tall ones in orange go by. */
  crew: number
  /** The emblem they welded on it. */
  seal: number
  /** The black limbs: the cloud, the hold, and four of the thirteen in the ground. */
  limbs: number
  /** The core has come out, and what was round it floats. */
  flip: number
  /** The power is out. */
  dead: number
  /** Every surface is plated. */
  white: number
  /** The gear round its waist. */
  gear: number
  /** The hall is full of earth. */
  soil: number
  /** The reader is back in the lift, behind six people. */
  car: number
  /** The one who walks out of the picture. */
  seven: number
  /** The two who are run through. */
  stab: number
  /** The three who are left make way: the doors are open. */
  leave: number
  /** Another shot: whenever it changes, everything is where it belongs at once. */
  cut: number
  /** The pictures of the cameras on the doors: 1 they are there, 2 hands have covered them, 3 gone. */
  feed: number
  /** The lift slows down and stops. */
  halt: number
  // What the second file tells, while it is being read.
  /** The dishes light up one after the other. */
  ring: number
  /** Nine of the thirteen go out. */
  fail: number
  /** The acid comes up. */
  acid: number
  /** One plate moves, by itself. */
  poke: number
  /** The reader is down by the feet of the machine, looking up. */
  low: number
  /** The reader stands further back. */
  far: number
  /** The frames of "inside" round the machine, 0 to 6. */
  nest: number
  /** The old computer on the gallery. */
  old: number
  /** The hall is dark while they work on it. */
  dim: number
  /** On a narrow screen: the machine keeps to the upper part and the paper to the rest. */
  high: number
  /** The last thing it says. */
  last: number
}
export const START: Pose = { doors: 0, out: 0, read: 0, near: 0, wake: 0, eye: 0, crew: 0, seal: 0, limbs: 0, flip: 0, dead: 0, white: 0, gear: 0, soil: 0, car: 0, seven: 0, stab: 0, leave: 0, cut: 0, feed: 0, halt: 0, ring: 0, fail: 0, acid: 0, poke: 0, low: 0, far: 0, nest: 0, old: 0, dim: 0, high: 0, last: 0 }
export interface Hall { pose(p: Pose): void; look(x: number, y: number): void; turn(dx: number): void; run(on: boolean): void; still(): void; /** The reader has jumped: everything is where it belongs at once. */ snap(): void; cost(): number; end(): void }
