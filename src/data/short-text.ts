// The short summaries in the language on screen (tools/short.ts takes them out of short*.ts). Whoever imports this waits for
// them, so everything below answers at once; a change of language waits for the other half before the page is drawn again.
import { beforeLang, getLang, type Lang } from '../i18n'

const got: Partial<Record<Lang, Record<string, [string, string?]>>> = {}
const load = async (L: Lang) => {
  got[L] ??= (await (L === 'en' ? import('virtual:short/en') : import('virtual:short/pt-BR'))).TEXT
}
await load(getLang())
beforeLang(load)
const any = () => got[getLang()] ?? got.en ?? got['pt-BR'] ?? {}

export const hasShort = (id: string): boolean => id in any()
export const shortIds = (): string[] => Object.keys(any())
export const shortHook = (id: string, L: Lang = getLang()): string => got[L]?.[id]?.[0] ?? ''
export const shortRule = (id: string, L: Lang = getLang()): string => got[L]?.[id]?.[1] ?? ''
