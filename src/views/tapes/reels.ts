// The tapes in the order of the shelf (src/data/tapes.ts). Each one is src/scp/NNN/tape.ts: a hook, the file, the evidence, the
// incident, and then the picture is yours. A tape is a pure function of time, drawn with the pens of kit.ts, so it can run backwards.
import type { Reel } from './kit'
import { TAPES } from '../../data/tapes'
import { TAPE } from '../../scp/all-tape'

export const reels: Reel[] = TAPES.map((n) => TAPE[n])
export const reelOf = (id: string) => reels.find((r) => r.id === id)
