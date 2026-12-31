// SCP-018: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '018', name: { en: 'Super Ball', 'pt-BR': 'Super-Bola' }, link: { id: '458', why: { en: 'Another thing that gives out more than anybody ever put in. That one does it with cheese.', 'pt-BR': 'Outra coisa que devolve mais do que já puseram nela. Aquela faz isso com queijo.' } }, cls: 'euclid', author: 'Epic Phail Spy', route: '/scp/018', site: null, signal: { en: 'SIGNAL: a bounce, and a gap that should be getting shorter', 'pt-BR': 'SINAL: um quique, e um intervalo que devia estar encurtando' }, hook: { en: 'A red rubber ball that comes back twice as high every time. Try to stop it.', 'pt-BR': 'Uma bola vermelha que volta sempre no dobro da altura. Tente parar.' } },
  room: { floor: 'near', act: x('Drop it from one metre', 'Solte de um metro'), line: x('A rubber ball that comes back twice as high every time. A still hand only makes it worse', 'Uma bola que volta sempre no dobro da altura. Mão parada só piora') },
  care: {},
}
