// C1: at the end of a file, two or three SCPs that this one has really met, been tested with, or is mentioned by, each with its
// reason and its door. The strings are those of the cork board (public/data/links.json). "Same subject" and the thin ones stay out:
// they are true, but nobody crossed anybody's path. A file with none of the others has no such list.
import { kindOf, loadWeb, whyOf, type Kind } from '../data/links'
import { hrefOf } from '../data/reads'
import { scps } from '../data/scps'
import type { Lang } from '../i18n'
import { esc } from './scp-page'
import './crossed.css'

const HEAD = { en: 'Who has crossed paths with this one', 'pt-BR': 'Quem já cruzou com este' }
const ORDER: Kind[] = ['met', 'made', 'test', 'cite', 'person', 'group', 'team']
const MOST = 3
/** Nobody remembers SCP-055, so nobody can say they have met it; and what is written about SCP-2521 is taken away. */
const NOBODY = ['055', '2521']

/** The strings of one file that count here, the closest first. */
async function strong(id: string, skip: (string | undefined)[]): Promise<{ to: string; name: (L: Lang) => string; kind: (L: Lang) => string; why: (L: Lang) => string }[]> {
  if (NOBODY.includes(id)) return []
  const web = await loadWeb().catch(() => null)
  const own = (n: string) => (hrefOf(n).startsWith('/scp/') ? 0 : 1)
  return (web?.near.get(id) ?? []).filter((k) => ORDER.includes(k.kind) && !NOBODY.includes(k.to) && !skip.includes(k.to))
    .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || own(a.to) - own(b.to))
    .map((k) => ({ to: k.to, name: (L) => scps.find((s) => s.id === k.to)?.name[L] ?? web!.names[k.to]?.[L === 'en' ? 0 : 1] ?? '', kind: (L) => kindOf(k, L), why: (L) => whyOf(k, L) }))
}
/** Fills `box`, an empty element at the end of the page, or leaves it out of sight. `skip`: the ones the page already points to. */
export async function crossed(box: HTMLElement | null, id: string, L: Lang, skip: (string | undefined)[] = []): Promise<void> {
  if (!box) return
  const l = (await strong(id, skip)).slice(0, MOST)
  if (!l.length || !box.isConnected) return
  box.innerHTML = `<h2 id="cx-${id}">${HEAD[L]}</h2><ul class="cx-l">${l.map((k) => `<li><a href="${hrefOf(k.to)}"><small>${k.kind(L)}</small><b>SCP-${k.to}</b><span class="cx-n">${esc(k.name(L))}</span><span class="cx-w">${esc(k.why(L))}</span></a></li>`).join('')}</ul>`
  box.setAttribute('aria-labelledby', `cx-${id}`)
  box.hidden = false
}
/** A page to read has its own list, "Tied to this story", written by hand (read-page.ts): the strings it left out join it, in its own
 *  look, up to three beside those of the page and at least one. A page without that list gets it under the line of links. */
export async function tied(root: HTMLElement, id: string, L: Lang, head: string, has: string[]): Promise<void> {
  const l = (await strong(id, has)).slice(0, Math.max(1, MOST + 1 - has.length))
  const line = root.querySelector('[data-rp="source"]')?.closest('p')
  if (!l.length || !root.isConnected || (!root.querySelector('.rp-left') && !line)) return
  let left = root.querySelector('.rp-left')
  if (!left) {
    line!.insertAdjacentHTML('afterend', '<div class="rp-left is-tied" data-rp="left"></div>')
    left = line!.nextElementSibling!
  }
  if (!left.querySelector('.rp-kin')) left.insertAdjacentHTML('beforeend', `<p class="rp-lh">${head}</p><ul class="rp-kin"></ul>`)
  left.querySelector('.rp-kin')!.insertAdjacentHTML('beforeend', l.map((k) => `<li data-tied><a href="${hrefOf(k.to)}"><b>SCP-${k.to}</b> ${esc(k.name(L))}</a> <span>${esc(k.why(L))}</span></li>`).join(''))
}
/** The empty place of the list. */
export const crossedBox = (cls = ''): string => `<div class="cx${cls ? ` ${cls}` : ''}" role="region" data-cx hidden></div>`
