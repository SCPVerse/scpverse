// The site opened unfinished, and whoever made a badge in that time keeps a mark of it.
/** When it ends, in milliseconds (Date.UTC(...)). null = still going, so everybody has the mark. The notice on the site
 *  (site/src/data/beta.ts) comes down on the same day. */
export const BETA_END: number | null = null

export const inBeta = (at: number, end: number | null = BETA_END): boolean => end === null || at < end
