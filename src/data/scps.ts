import { DATA } from '../scp/all-data'
// S7: the SCP registry. One hook per SCP: 12 words at most, with something you can measure
// or check in the article. Hooks are written by SCPVerse from the full article, never quoted.
// `author` was checked by hand on the wiki. Do not fill it from scp-data's "creator", which is
// whoever uploaded the page (for SCP-173 it is not the author).
export type ObjClass = 'safe' | 'euclid' | 'keter'

export interface Scp {
  id: string
  cls: ObjClass
  /** The class in words when it is not one of the three (SCP-3000 is Thaumiel). `cls` then only picks a colour. */
  label?: string
  author: string
  /** The page on this site, or null while it does not exist. Alerts only use SCPs with a page. */
  route: string | null
  /** The Site the monitor shows the signal at (src/data/sites.ts), or null when the article names none. */
  site: string | null
  /** Where our map puts the signal when there is no Site. Chosen by SCPVerse. */
  loc?: [number, number]
  /** What the alert says about the place. Default: the file gives none. */
  place?: Text
  /** Title, as the wiki lists it; the Portuguese one is ours. */
  name: Text
  hook: Text
  /** The alert's first line in the feed. */
  signal?: Text
  /** S6: the file to open next, and what ties the two. Our choice. */
  link?: { id: string; why: Text }
}
type Text = { en: string; 'pt-BR': string }

export const CLASS_NAME: Record<ObjClass, string> = { safe: 'Safe', euclid: 'Euclid', keter: 'Keter' }

/** The order of the SCPs in the lists of the site. What each one is comes from data.ts of its folder (src/scp/README.md); a folder that is not here goes to the end. */
const ORDER = [
  '173', '914', '999', '087', '055', '426', '895', '4666', '500', '096', '079', '2521', '294', '1171', '3008', '2317', '049', '682', '106', '3001',
  '330', '2295', '1762', '662', '2006', '5031', '939', '1437', '4999', '990', '1230', '5000', '093', '3000', '2950', '348', '1370', '1025', '085',
  '1295', '507', '529', '105', '504', '261', '423', '1867', '168', '871', '3355', '073', '1342', '1057', '1313', '3740', '1281', '1296', '184',
  '1032', '4000', '066', '179', '131', '1000', '033', '1609', '1733', '1193', '701', '2952', '1440', '1983', '458', '1499', '2337', '005', '2256',
  '038', '738', '2602', '1689', '015', '2399', '063', '860', '527', '2000', '978', '2800', '3309', '1678', '035', '143', '343', '650', '018', '109',
  '714', '120', '169', '2264', '920', '003', '586', '002', '1845', '3125',
]
export const scps: Scp[] = [...ORDER, ...Object.keys(DATA).filter((n) => !ORDER.includes(n))].flatMap((n) => DATA[n]?.scp ?? [])

export const scpById = (id: string): Scp => scps.find((s) => s.id === id)!
/** The icon of the class the file really has: 3000 is Thaumiel and 1762 was neutralized, whatever `cls` says for the floor. */
export const sealOf = (s: Pick<Scp, 'cls' | 'label'>): string => (s.label?.includes('Thaumiel') ? 'thaumiel' : s.label?.includes('Neutralized') ? 'neutralized' : s.cls)
export const className = (s: Scp) => s.label ?? CLASS_NAME[s.cls]
/** The author as a sentence in that language shows it: names stay, the words around them are translated. */
export const authorIn = (author: string, L: 'en' | 'pt-BR'): string =>
  L === 'en' ? author : author.replace(/^Unknown author/i, 'autoria desconhecida').replace(', rewritten by ', ', com reescrita de ')
export const wikiUrl = (s: Scp) => `https://scp-wiki.wikidot.com/scp-${s.id}`
/** Files with no page here yet. */
export const upcoming = scps.filter((s) => !s.route)
/** Files with a page: the ones alerts, the camera wall and recommendations can send you to. */
export const live = scps.filter((s) => s.route)
/** Where a file opens: its own page, or the standard one. Lives here so the first screen does not pull the summaries. */
export const hrefOf = (id: string) => scps.find((s) => s.id === id)?.route ?? `/file/${id}`
