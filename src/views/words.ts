// R15: /words, the words a newcomer trips over, on the three walls where they are heard: the door of a cell, the corridor and
// the table of the people who read the wiki. The texts are the same ones that open inside the pages (src/data/words.ts).
import '../styles/words.css'
import { type Lang } from '../i18n'
import { WORDS as ALL, type Word } from '../data/words'
import { setHere } from '../ui/here'
import { icons } from '../ui/icons'
import { classIcon } from '../ui/acs-bar'
import { room, tr as x } from '../ui/room'
import { start } from '../ui/sides'

const T = {
  title: x('The words of the Foundation', 'As palavras da Fundação'),
  p: x('Each one in a single sentence.', 'Cada uma explicada em uma frase.'),
  tip: x('Inside the pages, a word with a dotted line under it opens the same sentence.', 'Dentro das páginas, a palavra com uma linha pontilhada embaixo abre a mesma frase.'),
  jump: x('Words on this page', 'Palavras desta página'),
  f: x('What the Foundation is', 'O que é a Fundação'),
  by: x('The words come from the SCP Wiki and its readers, CC BY-SA 3.0. The class icons are by Woedenaz. The sentences are ours.', 'As palavras são da SCP Wiki e de quem lê, CC BY-SA 3.0. Os ícones das classes são de Woedenaz. As frases são nossas.'),
}
const CLASSES = ['safe', 'euclid', 'keter', 'thaumiel', 'apollyon'] as const
const iconOf = (id: string) => { const c = CLASSES.find((k) => k === id); return c ? classIcon(c) : '' }
const row = (w: Word, L: Lang) => `<div class="wd-w" id="${w.id}"><dt>${iconOf(w.id)}${w.name[L]}</dt><dd>${w.is[L]}${w.go ? ` <a href="${w.go.href}">${w.go.t[L]}${icons.arrow}</a>` : ''}</dd></div>`

export const wordsView = () => room('wd', T.title, (main, L, end) => {
  const WORDS = ALL.map((s) => ({ ...s, words: s.words.filter((w) => !w.only || w.only === L) }))
  setHere(T.tip)
  main.innerHTML = `<header class="wd-h">${start(L, 'words')}<div><h1>${T.title[L]}</h1><p>${T.p[L]}</p><nav aria-label="${T.jump[L]}">${WORDS.flatMap((s) => s.words).map((w) => `<a href="/words#${w.id}">${w.name[L]}</a>`).join('')}</nav></div></header>
    ${WORDS.map((s, i) => `<section class="wd-s wd-${i + 1}"><div class="wd-t"><h2>${s.h[L]}</h2><p>${s.p[L]}</p></div><dl>${s.words.map((w) => row(w, L)).join('')}</dl></section>`).join('')}
    <footer class="wd-f"><p>${T.tip[L]}</p><a href="/foundation">${T.f[L]}${icons.arrow}</a><p class="wd-by">${T.by[L]}</p></footer>`
  // the word somebody came for stays marked
  const mark = () => {
    const id = decodeURIComponent(location.hash.slice(1).split('?')[0])
    main.querySelectorAll('.wd-w').forEach((w) => w.classList.toggle('is-here', w.id === id))
  }
  mark()
  window.addEventListener('scpverse:go', mark)
  window.addEventListener('popstate', mark)
  end(() => { window.removeEventListener('scpverse:go', mark); window.removeEventListener('popstate', mark) })
})
