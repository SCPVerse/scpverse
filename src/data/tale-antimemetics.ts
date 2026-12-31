// "There Is No Antimemetics Division", by qntm: the nineteen stops in the order of the hub of the wiki. Sixteen are stories, read in
// full at /tale/antimemetics/<slug>; three are files with a page of ours. Titles and words come from index.json, written by
// tools/build-tale.py from the pages themselves. `has` was read in each story on 30/12/2026 and is said before it starts.
import type { Lang } from '../i18n'
import type { Text } from '../ui/scp-page'
import index from '../tales/antimemetics/index.json'
import { THEME, type Theme } from './care'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const SERIES = 'There Is No Antimemetics Division'
export const HOME = '/tale/antimemetics'
export const wikiOf = (slug: string) => `https://scp-wiki.wikidot.com/${slug}`
export type Slug = keyof typeof index
export interface Stop {
  /** Place in the order, from 1. */
  n: number
  /** The slug of a story, or the number of a file. */
  id: string
  file: boolean
  title: string
  href: string
  words: number
  has: Text
  /** Name of the translation, only when its page opened on 30/12/2026. */
  pt?: string
}
/** Themes with a name in care.ts, and what has none there. */
type Has = (Theme | Text)[]
const HAS: Record<Slug, Has> = {
  'we-need-to-talk-about-fifty-five': ['violence', 'death'],
  'introductory-antimemetics': ['mind', 'violence', x('a mention of suicide', 'uma menção a suicídio')],
  'unforgettable-that-s-what-you-are': ['spiders', 'bodies', 'illness', 'death'],
  'case-colourless-green': ['mind', 'violence', x('a mention of suicide', 'uma menção a suicídio')],
  'your-last-first-day': ['bodies', 'massacre', 'violence'],
  'where-have-you-been-all-my-life': ['sad', x('a person held against their will', 'uma pessoa presa contra a vontade')],
  'fresh-hell': ['bodies', 'horror', 'blood'],
  ojai: ['torture', 'violence', 'death'],
  immemorial: ['spiders', 'heights', 'death'],
  'case-hate-red': ['horror', 'mind', 'chase'],
  'ara-orun': ['torture', 'bodies', 'death'],
  unthreaded: ['sad', 'massacre', 'death'],
  'the-wild-light': ['bodies', 'violence', 'spiders'],
  'blood-brain': ['suicide', 'bodies', 'violence', 'spiders'],
  tombstone: ['horror', 'dying', 'mind', x('one more heavy theme, not named here because it gives the story away', 'mais um tema pesado, sem nome aqui porque entrega a história')],
  'champions-of-nothing': ['animals', 'spiders'],
}
const PT: Partial<Record<Slug, string>> = {
  'we-need-to-talk-about-fifty-five': 'Nós Precisamos Falar Sobre O Cinquenta E Cinco', 'introductory-antimemetics': 'Antimeméticos Introdutórios',
  'unforgettable-that-s-what-you-are': 'Inesquecível, É O Que Você É', 'case-colourless-green': 'CASO VERDE INCOLOR', 'your-last-first-day': 'O Seu Último Primeiro Dia',
}
const said = (h: Has, L: Lang) => h.map((k) => (typeof k === 'string' ? THEME[k][L] : k[L])).join(', ')
const both = (h: Has) => x(said(h, 'en'), said(h, 'pt-BR'))
const S = Object.keys(index) as Slug[]
// the hub puts three files among them: SCP-055 before everything, SCP-2256 between the two halves, and SCP-3125 right after it
const ORDER = ['055', ...S.slice(0, 5), '2256', '3125', ...S.slice(5)]
export const STOPS: Stop[] = ORDER.map((id, i) => {
  const s = index[id as Slug] as { title: string; words: number } | undefined
  return s ? { n: i + 1, id, file: false, title: s.title, href: `${HOME}/${id}`, words: s.words, has: both(HAS[id as Slug]), pt: PT[id as Slug] } : { n: i + 1, id, file: true, title: `SCP-${id}`, href: `/scp/${id}`, words: 0, has: x('', '') }
})
/** The hub's own four headings, and how many stops each one has. */
export const PARTS: { name: Text; k: number }[] = [
  { name: x('Read this first', 'Leia isto primeiro'), k: 1 },
  { name: x('There Is No Antimemetics Division', 'There Is No Antimemetics Division'), k: 5 },
  { name: x('Interlude', 'Interlúdio'), k: 1 },
  { name: x('Five Five Five Five Five', 'Five Five Five Five Five'), k: 12 },
]
export const stopOf = (id: string): Stop | undefined => STOPS.find((s) => s.id === id)
export const minsOf = (s: Stop): number => Math.max(1, Math.round(s.words / 200))

/** Where the reader is, only in this browser (`tale.` is in STAYS, src/data/join.ts): the last part opened, and in each one the
 *  paragraph at the top of the window and how much of it had gone by. */
export const NOTE = 'tale.antimemetics'
export interface Place { last?: string; at?: Record<string, [number, number]>; open?: string[]; done?: string[] }
