// R15: /words, the words a newcomer trips over. TE4 (30/12/2026): the cabinet of keys of the gatehouse, one key for each word, and
// under it what each key opens, in the three places where they are heard: a cell, the corridor and the table of the readers. The texts are the same ones that open inside the pages (src/data/words.ts).
import './words.css'
import { type Lang } from '../../i18n'
import { WORDS as ALL, type Word } from '../../data/words'
import { setHere } from '../../ui/here'
import { type Contain, classIcon } from '../../ui/acs-bar'
import { icons } from '../../ui/icons'
import { room, tr as x } from '../../ui/room'
import { start } from '../../ui/sides'
import { classKey, keeper, keyOf, keyWall, SCENE } from './art'

const T = {
  title: x('The words of the Foundation', 'As palavras da Fundação'),
  p: x('Each one in a single sentence.', 'Cada uma explicada em uma frase.'),
  tip: x('Inside the pages, a word with a dotted line under it opens the same sentence.', 'Dentro das páginas, a palavra com uma linha pontilhada embaixo abre a mesma frase.'),
  jump: x('Words on this page', 'Palavras desta página'),
  f: x('What the Foundation is', 'O que é a Fundação'),
  by: x('The words come from the SCP Wiki and its readers, CC BY-SA 3.0. The class icons are by Woedenaz and the emblem is by Dr_Grom and anqxyr, from the same wiki. The sentences and the other drawings are ours.', 'As palavras são da SCP Wiki e de quem lê, CC BY-SA 3.0. Os ícones das classes são de Woedenaz e o emblema é de Dr_Grom e anqxyr, da mesma wiki. As frases e os outros desenhos são nossos.'),
}
/** The five words that are a class carry its icon: on the bow of the key, and as the plate bolted to the frame. It is what people meet in every file. */
const CLASS = new Set(['safe', 'euclid', 'keter', 'thaumiel', 'apollyon'])
const icon = (w: Word) => classIcon(w.id as Contain)
const row = (w: Word, L: Lang, i: number, m: number) => `<div class="wd-w${CLASS.has(w.id) ? ' is-class' : ''}" id="${w.id}"><dt>${SCENE[w.id] ?? ''}<span>${CLASS.has(w.id) ? icon(w) : keyOf(i, m, false)}${w.name[L]}</span></dt><dd>${w.is[L]}${w.go ? ` <a href="${w.go.href}">${w.go.t[L]}${icons.arrow}</a>` : ''}</dd></div>`

export const wordsView = () => room('wd', T.title, (main, L, end) => {
  const WORDS = ALL.map((s) => ({ ...s, words: s.words.filter((w) => !w.only || w.only === L) }))
  setHere(T.tip)
  main.innerHTML = `<header class="wd-h">${keyWall()}${keeper()}${start(L, 'words')}<h1>${T.title[L]}</h1><p>${T.p[L]}</p><nav class="wd-c" aria-label="${T.jump[L]}">${WORDS.map((s, m) => s.words.map((w, i) => `<a href="/words#${w.id}" style="--r:${(((i * 5 + m * 3) % 7) - 3) * 0.7}deg">${CLASS.has(w.id) ? `<i class="wd-o">${classKey(m, i)}${icon(w)}</i>` : keyOf(i, m)}<span${w.name[L].split(' ').some((k) => k.length > 9) ? ' class="is-l"' : ''}>${w.name[L]}</span></a>`).join('')).join('')}</nav></header>
    ${WORDS.map((s, i) => `<section class="wd-s wd-${i + 1}"><div class="wd-t"><h2>${s.h[L]}</h2><p>${s.p[L]}</p></div><dl>${s.words.map((w, k) => row(w, L, k, i)).join('')}</dl></section>`).join('')}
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
