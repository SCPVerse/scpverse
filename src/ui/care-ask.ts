// When the content notice appears, and for which SCPs somebody already said yes (the notice itself is care.ts).
// This stays in this browser and never goes with the account: what somebody would rather not see is nobody's business.
import { CARES, THEME, type Theme } from '../data/care'
import type { Lang } from '../i18n'

const x = (en: string, pt: string): Record<Lang, string> => ({ en, 'pt-BR': pt })
const KEY = 'scpverse.care'
export type Ask = 'all' | 'heavy' | 'none'
interface Kept { ask: Ask; ok: string[] }
let here: Kept | null = null
const read = (): Kept => {
  try {
    const k = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Kept> | null
    return { ask: k?.ask === 'all' || k?.ask === 'none' ? k.ask : 'heavy', ok: Array.isArray(k?.ok) ? k.ok.filter((i) => typeof i === 'string') : [] }
  } catch {
    // storage blocked: it lasts for this visit
    return here ?? { ask: 'heavy', ok: [] }
  }
}
const keep = (k: Kept) => {
  here = k
  try { localStorage.setItem(KEY, JSON.stringify(k)) } catch { /* the visit remembers */ }
}
export const askNow = (): Ask => read().ask
/** Asking for more also asks again for what was already answered. */
export const setAsk = (ask: Ask): void => keep({ ask, ok: ask === read().ask ? read().ok : [] })

/** Everything a page warns about, heavy first, for the line written in it. Where naming a theme would spoil the end, only what may be named. */
export const lineOf = (id: string): Theme[] => { const c = CARES[id]; return c?.hush ? (c.line ?? []) : [...(c?.stop ?? []), ...(c?.line ?? [])] }
export const listed = (t: Theme[], L: Lang): string => {
  const w = t.map((k) => THEME[k][L])
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} ${L === 'en' ? 'and' : 'e'} ${w.at(-1)}` : (w[0] ?? '')
}
/** Does this SCP ask before it opens, for this visitor? */
export function asks(id: string): boolean {
  const c = CARES[id], k = read()
  if (!c || k.ask === 'none' || k.ok.includes(id)) return false
  return !!c.stop?.length || !!c.hush || (k.ask === 'all' && !!c.line?.length)
}
export const yes = (id: string): void => { const k = read(); keep({ ...k, ok: [...new Set([...k.ok, id])] }) }

const T = {
  when: x('When should the content notice appear?', 'Quando o aviso de conteúdo deve aparecer?'),
  all: x('For any theme', 'Em qualquer tema'), heavy: x('For heavy themes', 'Nos temas pesados'), none: x('Never', 'Nunca'),
}
export const WHEN = T.when
/** The three answers, in the notice and in the settings of every page. Whoever draws them calls onAsk on the click. */
export const askChoice = (L: Lang): string => `<div class="cw-o" role="group" aria-label="${T.when[L]}">${(['all', 'heavy', 'none'] as Ask[]).map((k) => `<button type="button" data-ask="${k}" aria-pressed="${askNow() === k}">${T[k][L]}</button>`).join('')}</div>`
export function onAsk(e: Event): void {
  const b = (e.target as Element).closest<HTMLElement>('[data-ask]')
  if (!b) return
  setAsk(b.dataset.ask as Ask)
  document.querySelectorAll<HTMLElement>('[data-ask]').forEach((o) => o.setAttribute('aria-pressed', String(o.dataset.ask === askNow())))
}
