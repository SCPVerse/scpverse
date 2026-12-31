// SCP-714: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '714', name: { en: 'The Jaded Ring', 'pt-BR': 'O Anel de Jade' }, link: { id: '426', why: { en: 'Another thing that gets into your head. That one uses the first person.', 'pt-BR': 'Outra coisa que entra na cabeça. Essa fala em primeira pessoa.' } }, cls: 'safe', author: 'Arcalane', route: '/scp/714', site: null, signal: { en: 'SIGNAL: a yawn, and something small knocking on a table', 'pt-BR': 'SINAL: um bocejo, e uma coisa pequena batendo na mesa' }, hook: { en: 'It keeps orders out of your head, and most of your thoughts too.', 'pt-BR': 'Não deixa ordem nenhuma entrar na cabeça, e quase pensamento nenhum também.' } },
  room: { floor: 'near', act: x('Put the ring on, and take it off', 'Ponha o anel e tire'), line: x('A jade ring that makes the head too heavy for an order to get in', 'Um anel de jade que deixa a cabeça pesada demais para uma ordem entrar') },
  care: {},
}
