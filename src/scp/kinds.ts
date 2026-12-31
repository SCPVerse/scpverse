// What each file of a folder of src/scp has to give. How the folders work: src/scp/README.md.
// Seven files and not one, because they do not travel together, and a file goes whole to whoever needs a line of it:
//   data      with the first visit of everybody, so it stays short       card     with a cover or a page of any SCP
//   archive   with the archive and the search                            emblem   when covers are drawn        stamp   with a stamp
//   tape      with the shelf of tapes                                short    never as code: tools/short.ts serves it as data
import type { AcsEntry } from '../ui/acs-bar'
import type { Care } from '../data/care'
import type { Floor } from '../data/rooms'
import type { Scp } from '../data/scps'

type Text = { en: string; 'pt-BR': string }
type T2 = { en: string; pt: string }

export interface Data {
  /** Its line in the registry (src/data/scps.ts): name, class, author, hook and the file to open next. Every page with a game has one. */
  scp?: Scp
  /** Its door in the Site (src/data/rooms.ts): the floor, what you do in there and what it is. Every page with a game has one. */
  room?: { floor: Floor; act: Text; line: Text }
  /** What its page warns about (src/data/care.ts). {} is a page that was looked at and has nothing. */
  care?: Care
}
export interface Card {
  /** The class the original file uses, and why (src/data/acs.ts). */
  acs?: AcsEntry
  /** The button on its controller (src/ui/play-things.ts says how it is written). */
  button?: string
  /** The colour of its stripe, on the controller and on the cassette (src/views/tapes/cassette.ts). */
  ink?: string
}
export interface Archive {
  /** Words somebody may type to look for it, besides the name: both languages, no accents (src/data/alias.ts). */
  nick?: string
  /** Handwritten notes on the file, by clearance level (src/data/clearance.ts). */
  notes?: { 2?: T2; 3?: T2; 4?: T2 }
}
/** The drawing of its cover in the archive (src/data/emblems.ts), with the pens of src/ui/cover-ink.ts. */
export type { Emblem } from '../ui/cover-ink'
/** The ink stamp (src/data/stamps.ts), with the pens of src/data/stamp-pens.ts. */
export type { Stamp } from '../data/stamps'
/** The short summary: hook in English and in Portuguese, then how it is kept in English and in Portuguese (src/data/short/index.ts). */
export type Short = [string, string, string, string]
/** The tape (src/views/tapes/reels.ts), with the pens of src/views/tapes/kit.ts. */
export type { Reel as Tape } from '../views/tapes/kit'
