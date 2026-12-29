// C3, "What happened here?": a closed line at the end of a file that stops without explaining. It opens by touch or keyboard and
// says beforehand that it tells the ending. Inside there are three parts that never mix, each with its own source: what is in the
// file, what the author said, how readers see it. The words are in src/data/happened.ts.
// While it is closed the words are not in the page at all: the browser's own search would find them, and open it, for somebody
// who has not finished the game or the reading yet.
import { HAPPENED, type Part } from '../data/happened'
import type { Lang } from '../i18n'
import { icons } from './icons'
import { esc, newTab } from './scp-page'
import './happened.css'

const S = {
  q: { en: 'What happened here?', 'pt-BR': 'O que aconteceu aqui?' },
  n: { en: 'This tells how it ends.', 'pt-BR': 'Conta o final.' },
  file: { en: 'In the file', 'pt-BR': 'Está na ficha' },
  author: { en: 'What the author said', 'pt-BR': 'O autor disse' },
  readers: { en: 'How readers see it', 'pt-BR': 'Como os leitores entendem' },
  lang: 'As fontes estão em inglês.',
}
/** The pages where it was left open: drawn again (a change of language) they keep it so, and a new visit finds it closed. */
const open = new WeakSet<Element>()

/** A name never breaks at its hyphen. */
const words = (t: string) => esc(t).replace(/\b(?:SCP|Site)-\d+/g, '<span class="hp-w">$&</span>')
const part = (k: 'file' | 'author' | 'readers', p: Part, L: Lang) => `<div class="hp-r is-${k}"><p class="hp-h" role="heading" aria-level="3">${S[k][L]}</p><div class="hp-t">${p.t.map((t) => `<p>${words(t[L])}</p>`).join('')}${p.from.length ? `<p class="hp-f">${p.from.map((f) => `<a href="${f.url}" target="_blank" rel="noopener noreferrer">${esc(f.name[L])}${newTab()}${icons.external}</a>`).join('')}</p>` : ''}</div></div>`

/** In a page to read it is the first thing after the story (its footer); in the others it comes right before "Who has crossed paths". */
export function happened(main: HTMLElement, id: string, L: Lang): void {
  const h = HAPPENED[id]
  const spot = main.querySelector('[data-cx]'), foot = main.querySelector('footer')
  const page = main.parentElement
  if (!h || !page || !main.isConnected || !(spot || foot)) return
  main.querySelector('[data-hp]')?.remove()
  const box = document.createElement('details')
  box.className = 'hp'
  box.dataset.hp = id
  box.innerHTML = `<summary><span class="hp-s"><span class="hp-q">${S.q[L]}</span> <span class="hp-n">${S.n[L]}</span></span></summary><div class="hp-b"></div>`
  const fill = () => {
    if (box.open) open.add(page)
    else open.delete(page)
    box.querySelector('.hp-b')!.innerHTML = box.open ? part('file', h.file, L) + part('author', h.author, L) + part('readers', h.readers, L) + (L === 'en' ? '' : `<p class="hp-l">${S.lang}</p>`) : ''
  }
  box.open = open.has(page)
  fill()
  box.addEventListener('toggle', () => box.isConnected && fill())
  if (spot) spot.before(box)
  else foot!.prepend(box)
}
