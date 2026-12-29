// R3: minutes to read one of our pages to read, at the same pace the trails use (200 words a minute). See tools/minutes.ts.
import { WORDS_IN } from 'virtual:minutes'
import { toRead } from './reads'

/** Undefined for a game: how long somebody stays in one is not something we know. */
export const minutesOf = (id: string): number | undefined => (toRead(id) && WORDS_IN[id] ? Math.max(1, Math.round(WORDS_IN[id] / 200)) : undefined)
/** What the shelf calls a short read. Every page here is under ten minutes, so ten would leave nothing out. */
export const SHORT_READ = 3
