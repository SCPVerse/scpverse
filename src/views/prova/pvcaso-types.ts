// The case desk, second version (#/prova/caso): something got out tonight, and the envelope brings what it left behind.
// Shapes shared by the cases (pvcaso-cases.ts), the file cards (pvcaso-cards.ts), the drawings (pvcaso-art.ts) and the desk (pvcaso.ts).
import type { Lang } from '../../i18n'
export type Text = Record<Lang, string>
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

interface Base {
  /** When it reached the desk, 'HH:MM'. The first one is the earliest. The later it is, the longer the thing has been loose. */
  at: string
  /** The label tied to it: what it is and where it was found. Four to nine words. */
  tag: Text
  /** For the end: the fact in the file that explains this piece, in one or two short sentences. */
  why: Text
}
export type Clue = Base & (
  /** A recording. `sound`: [name in samples-list.ts, second, volume 0-1]; `lines`: what is heard, as a caption, [second, text]. 6 to 12 s in all. */
  | { kind: 'tape'; sound: [string, number, number][]; lines: [number, Text][] }
  /** A typed form. `rows`: [printed field, what was typed]. `hand`: something written on it by hand. */
  | { kind: 'paper'; head: Text; rows: [Text, Text][]; hand?: Text }
  /** A clear evidence bag with one to three things in it. `art` names a drawing; `say` is what you notice with the loupe over it. */
  | { kind: 'bag'; items: { art: string; say: Text }[] }
  /** What somebody of ours says they saw. `who` is a job, not a name. */
  | { kind: 'say'; who: Text; text: Text }
  /** An instant photograph that slides out of the envelope. `art` names a drawing; `alt` describes it without naming the SCP. */
  | { kind: 'photo'; art: string; alt: Text; note: Text }
)
export interface Case {
  /** Three digits or more. Never printed before the end. */
  id: string
  /** Where it is: a wing, a corridor, a room of our Site. */
  place: Text
  /** What the night guard says on the phone when the envelope arrives. One or two sentences, without a clue that names it. */
  call: Text
  /** Five pieces. The first could have been left by three or four files people know, and by more than one of the suspects; the last one is the
   *  signature of the file, or copies its procedure. `at` always grows. */
  clues: [Clue, Clue, Clue, Clue, Clue]
  /** The other five suspects, and why each one does not fit. The answer may come with a single piece on the desk: it may only lean on `call` and on the first piece. */
  not: Record<string, Text>
  /** Guesses a fan would make that are not among the suspects, answered the same way. */
  also?: Record<string, Text>
  /** For every other file: what there is in the first piece that such a file does not explain, without a word that gives the answer. */
  odd: Text
  /** How the night ends: found early (one or two pieces), found late, not found in time. What it managed to do changes. */
  ends: { early: Text; late: Text; missed: Text }
}
/** One card per file that appears in a case, as the answer or as another cell. */
export interface Card {
  id: string
  /** Three facts of the file that leave a trace or can be checked, one short sentence each. Line n shows up with piece n, so the one that settles it comes last.
   *  Same tone for every card: none may look like the chosen one. */
  facts: [Text, Text, Text]
  /** How it is kept or brought back, from the containment procedures. One sentence. */
  keep: Text
}
