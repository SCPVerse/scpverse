// SCP-066: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '066', name: { en: 'Eric’s Toy', 'pt-BR': 'Brinquedo do Eric' }, link: { id: '1762', why: { en: 'Another box that gave good things, until one day.', 'pt-BR': 'Outra caixa que dava coisas boas, até um certo dia.' } }, cls: 'euclid', author: 'Unknown Author, rewritten by Akumeoy', route: '/scp/066', site: null, signal: { en: 'SIGNAL: seven notes from inside a metal box, then a name', 'pt-BR': 'SINAL: sete notas dentro de uma caixa de metal, depois um nome' }, hook: { en: 'A ball of yarn that used to give presents. Then came an order and a pair of scissors.', 'pt-BR': 'Um novelo que dava presentes. Até que chegaram uma ordem e uma tesoura.' } },
  room: { floor: 'near', act: x('Pull a strand', 'Puxe um fio'), line: x('A ball of yarn that plays notes and gives presents. No scissors, please', 'Um novelo que toca notas e dá presentes. Por favor, nada de tesoura') },
  care: { line: ['insects', 'dark'] },
}
