// The red string, the investigation (#/prova/fio). Shapes shared by the records (pvfio-cases-*.ts), the cards (pvfio-cards.ts),
// the board (pvfio.ts) and the five endings (pvfio-end-*.ts).
import type { Lang } from '../../i18n'
import type { Files } from '../../data/files'
export type Text = Record<Lang, string>
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** One torn record. `a` is the half on the board: what happened, without saying with whom. `b` is the half behind the other card. */
export interface Step {
  from: string
  to: string
  a: Text
  b: Text
  /** Page of the wiki where it was checked. */
  src: string
  /** The other cards on the board, and what each one says about itself when the string is pinned to it. */
  no: Record<string, Text>
  /** For whoever is stuck: which words of the half to read again. */
  tip: Text
}
export interface Case {
  /** The file that was torn out: where the string ends. */
  id: string
  /** What the hole on the board looks like, on the opening note. */
  open: Text
  /** The string taken to the empty place too early. */
  gap: Text
  steps: Step[]
  /** What in the ending is ours and not in the file. */
  ours: Text
}
/** What an ending gets: the whole board to itself. */
export interface Stage {
  /** Empty, as large as the board, position: relative. */
  box: HTMLElement
  L: Lang
  c: Case
  d: Files
  calm: boolean
  /** Runs when the page goes away or another investigation begins. */
  end: (f: () => void) => void
  /** The strip of paper under the scene: what happened and what can be done. Also said to a screen reader. */
  say: (s: string) => void
  /** The ending is over: the board brings the two buttons. */
  done: () => void
  /** The name of a file in this language. */
  name: (id: string) => string
  /** The poster of a file, as SVG. */
  cover: (id: string) => string
}
