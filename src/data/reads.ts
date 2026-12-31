// The one list of the numbers that have a page to read: every folder src/scp/NNN with a read.ts
// is one. The routes (src/main.ts), the card index and its links (src/data/files.ts) and the count (/coverage) all ask
// here, so a new page is only a new file. Nothing is downloaded by asking: a page loads when its route opens.
// Not for Node: tools/pages.ts must never import this, there is no import.meta.glob there.
import type { View } from '../router'
import { hrefOf as made } from './scps'

/** Number → what loads its page to read. A page with a game under the same number wins wherever both exist. */
export const READS: Record<string, () => Promise<{ view: () => View }>> = Object.fromEntries(
  Object.entries(import.meta.glob<{ view: () => View }>('../scp/*/read.ts')).map(([f, get]) => [f.split('/')[2], get]),
)
/** Does this number open a page to read? No, when it has a page with a game. */
export const toRead = (id: string): boolean => Object.hasOwn(READS, id) && made(id).startsWith('/file/')
/** Where a file opens: the page with a game, then the page to read, then the plain file. */
export const hrefOf = (id: string): string => (toRead(id) ? `/scp/${id}` : made(id))
