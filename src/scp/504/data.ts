// SCP-504: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '504', name: { en: 'Critical Tomatoes', 'pt-BR': 'Tomates Críticos' }, link: { id: '426', why: { en: 'Another thing from the kitchen that gets into your head.', 'pt-BR': 'Outra coisa de cozinha que mexe com a cabeça da gente.' } }, cls: 'safe', author: 'BlastYoBoots', route: '/scp/504', site: null, loc: [37.8, -85.7], hook: { en: 'Tell a bad joke near one and it comes at you at 100 miles an hour.', 'pt-BR': 'Conte uma piada ruim perto de um deles e ele vem a 160 km/h.' } },
  room: { floor: 'near', act: x('Play a joke to a tomato', 'Toque uma piada para um tomate'), line: x('Splice the start of one joke to the end of another. The tomato is the judge', 'Emende o começo de uma piada no fim de outra. Quem julga é o tomate') },
  care: {},
}
