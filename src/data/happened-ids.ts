// C3: which files have a "What happened here?" at the end. Only this list travels with every page; the words
// (happened.ts) and the piece (src/ui/happened.ts) come when a file on the list opens.
import type { Lang } from '../i18n'

const HAPPENED = ['5000', '3002', '2998', '7179', '2935']
let piece: typeof import('../ui/happened') | undefined
/** Puts the closed line at the end of `main`. Once the piece is here it works at once, so a change of language keeps the reader's place. */
export function tellEnd(main: HTMLElement | null, id: string, L: Lang): void {
  if (!main || !HAPPENED.includes(id)) return
  if (piece) piece.happened(main, id, L)
  else import('../ui/happened').then((m) => (piece = m).happened(main, id, L), () => {})
}
