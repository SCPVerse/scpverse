// U12: an address that leads nowhere says so. The text and the three ways out come first and never wait; under them,
// in the white space, SCP-920 is looking for the same address (lost-920.ts, loaded apart).
import { pageAt } from '../address'
import '../styles/files.css'
import { room, tr } from '../ui/room'
import { cover } from '../ui/cover'
import { setHere } from '../ui/here'
import type { FileRow } from '../data/files'
import { nearest, type Near } from '../data/near'
import { isNear } from './lost-920-lines'

const T = {
  en: ['This page was never here', 'You are holding an address that leads nowhere. If you remember a page here, tell your supervisor. If you do not, everything is working.', 'Find a file', 'All rooms', 'Operations room', 'Did you mean'],
  'pt-BR': ['Esta página nunca esteve aqui', 'Você tem nas mãos um endereço que não leva a lugar nenhum. Se lembra de uma página aqui, avise o seu supervisor. Se não lembra, está tudo funcionando.', 'Procurar uma ficha', 'Todas as salas', 'Sala de operações', 'Você quis dizer'],
}
/** The way out that was probably wanted goes first, as the main button. The others stay where they were. */
export function guessWay(go: HTMLElement, near: Near | null, L: keyof typeof T): void {
  if (!near || go.querySelector('.is-near')) return
  const a = document.createElement('a')
  a.className = 'b is-near'
  a.href = near.href
  a.textContent = `${T[L][5]} ${near.name}?`
  go.querySelectorAll('.b').forEach((b) => b.classList.add('is-l'))
  go.prepend(a)
}
const wrong = () =>
  room('fl is-lost', tr('Page not found', 'Página não encontrada'), (main, L, end) => {
    const [h, p, a, b, c] = T[L]
    const blank: FileRow = { id: '404', title: '', pt: '', cls: -1, authors: [], sure: false, date: '2008-01-01', rating: 0, tags: ['memory-affecting'], refs: [] }
    main.innerHTML = `<div class="fi"><div class="fi-c">${cover(blank)}</div><div class="l920-col"><article class="fi-t"><h1>${h}</h1><p class="fi-hk">${p}</p><div class="fi-go"><a class="b" href="/files">${a}</a><a class="b is-l" href="/rooms">${b}</a><a class="b is-l" href="/">${c}</a></div></article></div></div>`
    setHere(
      tr('Take one of the three ways out. If you have a minute, a lost man is looking for this same address: point one way for him, or press him to talk.', 'Escolha uma das três saídas. Se tiver um minuto, um homem perdido procura este mesmo endereço: aponte um lado para ele, ou toque nele para conversar.'),
      tr('With the keyboard: reach him with Tab, point with the arrow keys, talk with Enter.', 'No teclado: chegue até ele com Tab, aponte com as setas, converse com Enter.'),
    )
    // he comes after the page is whole; without him it is still the same page
    let leave = () => {}
    let left = false
    end(() => { left = true; leave() })
    const near = nearest(pageAt(), L).catch(() => null)
    void near.then((n) => !left && guessWay(main.querySelector<HTMLElement>('.fi-go')!, n, L))
    void import('./lost-920').then((m) => {
      if (!left) leave = m.meet(main.querySelector<HTMLElement>('.l920-col')!, { title: main.querySelector('h1'), shelf: innerWidth > 860 ? main.querySelector<HTMLElement>('.fi-c') : null, near })
    }, () => {})
  })
/** Two wrong addresses are somebody's right one: the ones on Mr. Lost's paper. */
export const lostView = async () => (isNear(pageAt()) ? (await import('./lost-near')).nearView() : wrong())
