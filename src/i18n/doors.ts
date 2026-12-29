// B2: which language each address speaks. The plain address is English; every other language has its own word in front of it.
// Read by the site (src/address.ts), by the build (tools/pages.ts) and, with the same words, by servidor/src/pages.ts.
import type { Lang } from '.'

export const DOORS: Partial<Record<Lang, string>> = { 'pt-BR': 'pt' }

/** An address taken apart: /pt/scp/173 is Portuguese and /scp/173. With nothing in front, the address does not say. */
export function doorOf(at: string): { lang?: Lang; path: string } {
  for (const [lang, w] of Object.entries(DOORS) as [Lang, string][]) if (at === `/${w}` || at.startsWith(`/${w}/`)) return { lang, path: at.slice(w.length + 1) || '/' }
  return { path: at }
}
