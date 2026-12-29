// The short summaries in the language on screen (tools/short.ts cuts them out of short*.ts and serves them as data).
// loadFiles() waits for all of them, so whoever lists or searches the index finds them here at once. The page of one file asks
// only for its own block with loadShort(). A change of language waits for the same ones in the other language.
import { beforeLang, getLang, type Lang } from '../i18n'

type Texts = Record<string, [string, string?]>
const got: Partial<Record<Lang, Texts>> = {}
const asked = new Map<string, Promise<void>>()
const wanted = new Set<string>()
function grab(what: string, L: Lang): Promise<void> {
  wanted.add(what)
  const key = `${L}/${what}`
  // all of them are here already: no block has anything to add
  const old = asked.get(`${L}/all`) ?? asked.get(key)
  if (old) return old
  const p = fetch(`${import.meta.env.BASE_URL}data/short/${key}.json`).then(async (r) => {
    // a block with no summary at all has no file
    if (!r.ok && !(r.status === 404 && what !== 'all')) throw new Error(String(r.status))
    const type = r.headers.get('Content-Type') ?? ''
    if (r.ok && type.includes('json')) got[L] = { ...got[L], ...((await r.json()) as Texts) }
    // a test server switched on before 29/12/2026 does not know these addresses: it still has all of them in one module
    else if (import.meta.env.DEV) got[L] = (await (L === 'en' ? import('virtual:short/en') : import('virtual:short/pt-BR'))).TEXT
    else if (what === 'all') throw new Error(type)
  })
  asked.set(key, p)
  p.catch(() => asked.delete(key))
  return p
}
/** Every summary, in the language on screen. */
export const loadShorts = (): Promise<void> => grab('all', getLang())
/** Only the ones around this file. With no internet the page still opens, without the summary. */
export const loadShort = (id: string): Promise<void> => (/^\d+$/.test(id) ? grab(String(Math.floor(Number(id) / 50)), getLang()).catch(() => {}) : Promise.resolve())
/** The files we have a summary of. */
let ids: Promise<Set<string>> | null = null
export const loadShortIds = (): Promise<Set<string>> => (ids ??= fetch(`${import.meta.env.BASE_URL}data/short/ids.json`).then((r) => r.json() as Promise<string[]>).then((l) => new Set(l)).catch(() => { ids = null; return new Set<string>() }))
beforeLang(async (L) => {
  await Promise.all((wanted.has('all') ? ['all'] : [...wanted]).map((w) => grab(w, L).catch(() => {})))
})
const any = () => got[getLang()] ?? got.en ?? got['pt-BR'] ?? {}

export const hasShort = (id: string): boolean => id in any()
export const shortIds = (): string[] => Object.keys(any())
export const shortHook = (id: string, L: Lang = getLang()): string => got[L]?.[id]?.[0] ?? ''
export const shortRule = (id: string, L: Lang = getLang()): string => got[L]?.[id]?.[1] ?? ''
