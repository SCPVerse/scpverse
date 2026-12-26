// I5: the pieces this person has. Nothing here says how many exist.
// What was once pinned to the folder stays there, even if a later visit to the page went another way.
import { getNote, setNote } from '../store'
import { PIECES, type Piece } from './pieces'
export function earned(): Piece[] {
  const had = getNote<string[]>('me.pieces', [])
  const now = PIECES.filter((p) => { try { return had.includes(p.id) || p.when() } catch { return false } })
  if (now.length > had.length) setNote('me.pieces', now.map((p) => p.id))
  return now
}
