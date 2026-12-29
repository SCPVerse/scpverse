import { en, type Dict } from './en'
import { ptBR } from './pt-BR'
import { doorOf } from './doors'

export type Lang = 'en' | 'pt-BR'
const dicts: Record<Lang, Dict> = { en, 'pt-BR': ptBR }
const KEY = 'scpverse.lang'

function initial(): Lang {
  const q = new URLSearchParams(location.search).get('lang')
  if (q === 'en' || q === 'pt-BR' || q === 'pt') return q === 'pt' ? 'pt-BR' : (q as Lang)
  // whoever opens /pt/scp/173 asked for Portuguese; it is not kept as their choice
  const door = doorOf(location.pathname).lang
  if (door) return door
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    // Storage can be blocked; fall back to the browser language.
  }
  if (saved === 'en' || saved === 'pt-BR') return saved
  return (navigator.languages?.[0] ?? navigator.language).toLowerCase().startsWith('pt') ? 'pt-BR' : 'en'
}

let lang: Lang = initial()
const listeners = new Set<() => void>()

export function getLang(): Lang {
  return lang
}

export function t(): Dict {
  return dicts[lang]
}

let want: Lang = lang
const first = new Set<(next: Lang) => Promise<unknown>>()
/** Something to bring before the page is drawn in the other language (src/data/short-text.ts). */
export const beforeLang = (fn: (next: Lang) => Promise<unknown>): void => void first.add(fn)

export function setLang(next: Lang): void {
  want = next
  if (next === lang) return
  if (!first.size) return apply(next)
  // without it, the page still changes: only that piece stays empty
  void Promise.allSettled([...first].map((fn) => fn(next))).then(() => { if (want === next && lang !== next) apply(next) })
}

function apply(next: Lang): void {
  lang = next
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Not saved; the choice still applies to this visit.
  }
  document.documentElement.lang = dicts[next].meta.htmlLang
  listeners.forEach((fn) => fn())
}

export function onLang(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Fill {name} placeholders. */
export function fill(str: string, vars: Record<string, string | number>): string {
  return str.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`))
}

/** Resolve a dotted path like "monitor.log" in the current dictionary. */
export function lookup(path: string): string {
  let node: unknown = dicts[lang]
  for (const part of path.split('.')) node = (node as Record<string, unknown>)?.[part]
  return typeof node === 'string' ? node : path
}

/** Re-apply data-i18n / data-i18n-aria / data-i18n-title attributes under root. */
export function applyI18n(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = lookup(el.dataset.i18n!)
  })
  root.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', lookup(el.dataset.i18nAria!))
  })
}

document.documentElement.lang = dicts[lang].meta.htmlLang
