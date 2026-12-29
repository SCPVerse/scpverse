// The whole main list, close to ten thousand files: titles, classes, authors, tags and links between them.
// Built by tools/build-index.py; loaded only by the rooms that need it.
import { getLang, type Lang } from '../i18n'
import { scpById, scps } from './scps'
import { loadShorts, shortHook, shortRule } from './short-text'

export const CLASSES = ['Safe', 'Euclid', 'Keter', 'Thaumiel', 'Apollyon', 'Archon', 'Neutralized', 'Explained', 'Decommissioned', 'Pending', 'Esoteric']
export interface FileRow {
  id: string
  title: string
  /** Title given by the Lusophone branch, when it translated the file. */
  pt: string
  /** Index in CLASSES, or -1. */
  cls: number
  authors: string[]
  /** False when all we know is who posted the page. */
  sure: boolean
  date: string
  rating: number
  tags: string[]
  refs: string[]
  /** Its page on the wiki, only when the official list sends the number somewhere other than scp-<number>. */
  at?: string
}
export interface Files {
  date: string
  rows: FileRow[]
  byId: Map<string, FileRow>
}
type Raw = { date: string; at?: Record<string, string>; tags: string[]; auth: string[]; rows: [string, string, number, number[], string, number, number[], string[], number, string | 0][] }
let once: Promise<Files> | null = null
/** The list and every summary: for whoever searches, lists or plays with the index. */
export const loadFiles = (): Promise<Files> => Promise.all([loadRows(), loadShorts()]).then(([d]) => d)
/** The list alone. The page of one file adds only its own summary (loadShort). */
export function loadRows(): Promise<Files> {
  once ??= fetch(`${import.meta.env.BASE_URL}data/files.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json() as Promise<Raw>
    })
    .then((d) => {
      const rows = d.rows.map(([id, title, cls, a, date, rating, t, refs, sure, pt]): FileRow => {
        const own = scps.find((s) => s.id === id)
        // some files carry two class tags (3309): our page says which one leads
        const lead = own && !own.label ? CLASSES.findIndex((c) => c.toLowerCase() === own.cls) : -1
        return { id, title, pt: pt || '', cls: lead < 0 ? cls : lead, authors: own ? [own.author] : a.map((i) => d.auth[i]), sure: !!sure || !!own, date, rating, tags: t.map((i) => d.tags[i]), refs, at: d.at?.[id] }
      })
      return { date: d.date, rows, byId: new Map(rows.map((r) => [r.id, r])) }
    })
    .catch((e) => {
      once = null
      throw e
    })
  return once
}
export const titleOf = (f: FileRow, L: Lang = getLang()) => (L === 'pt-BR' && f.pt) || f.title || `SCP-${f.id}`
/** "SCP-049, Plague Doctor", or the number alone when the wiki gives no title. */
export const nameOf = (f: FileRow, L: Lang = getLang()) => ((L === 'pt-BR' && f.pt) || f.title ? `SCP-${f.id}, ${titleOf(f, L)}` : `SCP-${f.id}`)
/** Our own page when there is one, with a game or to read; the general file otherwise. */
export { hrefOf, toRead } from './reads'
/** The address of a file on the wiki. SCP-1231 opens on its warning, and SCP-2615 on the joke that hides it. */
export const wikiOf = (f: Pick<FileRow, 'id' | 'at'>) => `https://scp-wiki.wikidot.com/${f.at ?? `scp-${f.id}`}`
export const hookOf = (id: string, L: Lang = getLang()): string => {
  if (scps.some((s) => s.id === id)) return scpById(id).hook[L]
  return shortHook(id, L)
}
export const ruleOf = (id: string, L: Lang = getLang()) => shortRule(id, L)

/** Wiki tags in words. Those not here stay out of sight. */
export const TAG: Record<string, [string, string]> = {
  humanoid: ['someone shaped like a person', 'alguém com forma de gente'], animal: ['an animal', 'um bicho'], building: ['a building', 'uma construção'], location: ['a place', 'um lugar'], structure: ['a structure', 'uma estrutura'], vehicle: ['a vehicle', 'um veículo'], document: ['a document', 'um documento'], media: ['a recording or show', 'uma gravação ou programa'], computer: ['a computer', 'um computador'], plant: ['a plant', 'uma planta'], food: ['food', 'comida'], toy: ['a toy', 'um brinquedo'], game: ['a game', 'um jogo'], sculpture: ['a sculpture', 'uma escultura'], weapon: ['a weapon', 'uma arma'], tool: ['a tool', 'uma ferramenta'], clothing: ['clothing', 'uma roupa'], appliance: ['a household machine', 'um eletrodoméstico'], insect: ['insects', 'insetos'], bird: ['a bird', 'um pássaro'], canine: ['a dog, or nearly', 'um cachorro, ou quase'], feline: ['a cat, or nearly', 'um gato, ou quase'], ghost: ['a ghost', 'um fantasma'], artifact: ['an old object', 'um objeto antigo'], concept: ['an idea', 'uma ideia'], portal: ['a way to somewhere else', 'uma passagem para outro lugar'], extradimensional: ['a place outside our world', 'um lugar fora do nosso mundo'], extraterrestrial: ['something from space', 'algo do espaço'], mechanical: ['a machine', 'uma máquina'], electronic: ['a device', 'um aparelho'], liquid: ['a liquid', 'um líquido'], amorphous: ['something without a shape', 'algo sem forma'], meteorological: ['the weather', 'o clima'], aquatic: ['something in the water', 'algo na água'], subterranean: ['something underground', 'algo debaixo da terra'],
  sapient: ['it thinks', 'pensa'], uncontained: ['still at large', 'ainda solto'], temporal: ['time goes wrong', 'o tempo dá errado'], loop: ['it repeats', 'se repete'], 'memory-affecting': ['it touches memory', 'mexe com a memória'], antimemetic: ['hard to remember', 'difícil de lembrar'], memetic: ['it spreads as an idea', 'se espalha como ideia'], cognitohazard: ['dangerous to perceive', 'perigoso de perceber'], infohazard: ['dangerous to know', 'perigoso de saber'], compulsion: ['it makes people do things', 'faz a pessoa agir'], telepathic: ['it speaks in the mind', 'fala na mente'], teleportation: ['it moves without travelling', 'muda de lugar sem andar'], intangible: ['you cannot touch it', 'não dá para tocar'], indestructible: ['it does not break', 'não quebra'], 'self-replicating': ['it makes copies', 'faz cópias'], metamorphic: ['it changes shape', 'muda de forma'], 'reality-bending': ['it bends reality', 'dobra a realidade'], predictive: ['it knows what comes next', 'sabe o que vem depois'], auditory: ['you hear it', 'dá para ouvir'], musical: ['there is music', 'tem música'], dream: ['it happens in dreams', 'acontece em sonhos'], sleep: ['it has to do with sleep', 'tem a ver com sono'], language: ['it plays with language', 'brinca com a língua'], meta: ['it knows it is a text', 'sabe que é um texto'], religious: ['faith is involved', 'tem fé no meio'], historical: ['a piece of history', 'um pedaço da história'], fire: ['fire', 'fogo'], light: ['light', 'luz'], online: ['it lives on the internet', 'vive na internet'],
  comedy: ['funny', 'engraçado'], heartwarming: ['warm-hearted', 'aquece o coração'], bittersweet: ['bittersweet', 'agridoce'], mystery: ['a mystery', 'um mistério'], fantasy: ['fantasy', 'fantasia'], horror: ['horror', 'terror'], romance: ['romance', 'romance'], surrealism: ['surreal', 'surreal'],
}
/** What to know before opening, from the tags the wiki's own readers gave the file. */
export const CARE: Record<string, [string, string]> = {
  'body-horror': ['bodies changing in ugly ways', 'corpos que mudam de um jeito feio'], cadaver: ['dead bodies', 'corpos'], child: ['children involved', 'crianças envolvidas'], sexual: ['sexual themes', 'temas sexuais'], bleak: ['a hopeless mood', 'um clima sem esperança'], parasitic: ['parasites', 'parasitas'], horror: ['frightening scenes', 'cenas assustadoras'], insect: ['insects', 'insetos'],
}
/** Groups of interest: tag → name. */
export const GROUPS: Record<string, string> = {
  'global-occult-coalition': 'Global Occult Coalition', 'marshall-carter-and-dark': 'Marshall, Carter & Dark', 'chaos-insurgency': 'Chaos Insurgency', 'broken-god': 'Church of the Broken God', 'dr-wondertainment': 'Dr. Wondertainment', 'serpents-hand': 'Serpent’s Hand', 'unusual-incidents-unit': 'Unusual Incidents Unit, FBI', 'are-we-cool-yet': 'Are We Cool Yet?', factory: 'The Factory', prometheus: 'Prometheus Labs', nobody: 'Nobody', fifthist: 'Fifth Church', 'herman-fuller': 'Herman Fuller’s Menagerie', 'wilsons-wildlife': 'Wilson’s Wildlife Solutions', parawatch: 'Parawatch', 'gamers-against-weed': 'Gamers Against Weed', sarkic: 'Sarkic cults', daevite: 'Daevites', anderson: 'Anderson Robotics', oria: 'ORIA', alexylva: 'Alexylva University', 'horizon-initiative': 'Horizon Initiative', 'ambrose-restaurant': 'Ambrose Restaurants', 'manna-charitable-foundation': 'Manna Charitable Foundation', 'vikander-kneed': 'Vikander-Kneed Technical Media', 'children-of-the-night': 'Children of the Night',
}
export const word = (m: Record<string, [string, string]>, k: string, L: Lang) => m[k]?.[L === 'en' ? 0 : 1] ?? ''
/** Cares a file asks for; a file with none is a gentle first read. */
export const caresOf = (f: FileRow) => f.tags.filter((t) => CARE[t])
