// SCP-1678: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1678', name: { en: 'UnLondon', 'pt-BR': 'UnLondon' }, link: { id: '1499', why: { en: 'Another city that nobody invited us to. That one begins behind a gas mask.', 'pt-BR': 'Outra cidade que não nos convidou. Aquela começa atrás de uma máscara de gás.' } }, cls: 'euclid', author: 'AstronautJoe', route: '/scp/1678', site: null, loc: [51.5, -0.16], signal: { en: 'SIGNAL: a loudspeaker telling the time, one kilometre under a park', 'pt-BR': 'SINAL: um alto-falante dizendo as horas, um quilômetro embaixo de um parque' }, hook: { en: 'There is another London one kilometre under London. The beds are made.', 'pt-BR': 'Existe outra Londres um quilômetro embaixo de Londres. As camas estão feitas.' } },
  room: { floor: 'far', act: x('Light the street lamps', 'Acenda os lampiões da rua'), line: x('A second London, one kilometre down, waiting for the end of the world', 'Uma segunda Londres, um quilômetro para baixo, à espera do fim do mundo') },
  care: { stop: ['dark', 'chase'] },
}
