// R2: what the lens answers while somebody types: the page of the site that explains it, and the files. It loads with the
// first letter, because it needs the whole list; Enter still opens the files with everything that was found.
import { getLang } from '../i18n'
import { hrefOf, loadFiles, titleOf } from '../data/files'
import { placesFor } from '../data/places'
import { search } from '../data/search'
import { esc } from './scp-page'

const T = { en: { no: 'Nothing yet. Try another word.', all: 'See all {n}', almost: 'Almost all of your words:', close: 'These have almost all of those words.' }, 'pt-BR': { no: 'Nada ainda. Tente outra palavra.', all: 'Ver todas as {n}', almost: 'Quase todas as suas palavras:', close: 'Estas têm quase todas essas palavras.' } }
export async function findNow(q: string): Promise<string> {
  const L = getLang(), t = T[L]
  const spots = placesFor(q, 2)
  const r = await loadFiles().then((d) => search(d.rows, q), () => null)
  const room = spots.length ? 3 : 5
  const few = r?.rows.slice(0, room) ?? []
  // what has almost every word takes the room the exact ones leave, after the same notice as on the files page
  const more = r?.close?.slice(0, room - few.length) ?? []
  if (!spots.length && !few.length) return `<p>${t.no}</p>`
  const files = (list: typeof few) => (list.length ? `<ul>${list.map((f) => `<li><a href="${hrefOf(f.id)}"><b>SCP-${f.id}</b>${f.id === '2521' ? '' : `<span>${esc(titleOf(f, L))}</span>`}</a></li>`).join('')}</ul>` : '')
  return `${spots.length ? `<ul>${spots.map((p) => `<li><a href="${p.href}"><b>${esc(p.name[L])}</b><span>${esc(p.line[L])}</span></a></li>`).join('')}</ul>` : ''}${r?.almost ? `<p>${t.almost}</p>` : ''}${files(few)}${more.length ? `<p>${t.close}</p>${files(more)}` : ''}${r && r.rows.length > few.length ? `<button type="submit">${t.all.replace('{n}', r.rows.length.toLocaleString(L))}</button>` : ''}`
}
