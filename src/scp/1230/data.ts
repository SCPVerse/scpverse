// SCP-1230: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '1230',
    name: { en: 'A Hero is Born', 'pt-BR': 'Surge Um Herói' },
    link: { id: '1762', why: { en: 'There are dragons there too. Paper ones.', 'pt-BR': 'Lá também há dragões. De papel.' } },
    cls: 'safe',
    author: 'MrPixel',
    route: '/scp/1230',
    site: null,
    loc: [46.8, 8.2],
    signal: { en: 'SIGNAL: a green book left open on a sleeping reader', 'pt-BR': 'SINAL: um livro verde aberto sobre alguém que dorme' },
    hook: { en: 'Open the green book, sleep, and become the hero.', 'pt-BR': 'Abra o livro verde, durma e vire o herói.' },
  },
  room: { floor: 'near', act: x('Open the book', 'Abra o livro'), line: x('A blank book with one line in it. The rest is dreamt', 'Um livro em branco com uma linha só. O resto se sonha') },
  care: { line: ['death'] },
}
