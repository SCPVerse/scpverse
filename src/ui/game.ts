// What a visitor has managed, kept quietly. No page shows a score: "My folder" puts these into words
// (src/data/records.ts). How a page teaches and how it ends belongs to the page (src/ui/here.ts).
import { getNote, setNote } from '../store'

/** Kept in the visitor's notes as rec.<page>.<what>. */
export const best = (game: string, what = 'best'): number | null => getNote<number | null>(`rec.${game}.${what}`, null)
export function record(game: string, value: number, what = 'best', better: 'high' | 'low' = 'high'): { best: number; isNew: boolean } {
  const old = best(game, what)
  const isNew = old === null || (better === 'high' ? value > old : value < old)
  if (isNew) setNote(`rec.${game}.${what}`, value)
  return { best: isNew ? value : old!, isNew: isNew && value > 0 }
}
