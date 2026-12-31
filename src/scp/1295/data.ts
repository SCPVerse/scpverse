// SCP-1295: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1295', name: { en: 'Meg’s Diner', 'pt-BR': 'A Lanchonete da Meg' }, link: { id: '294', why: { en: 'Another place where the coffee is the easy part.', 'pt-BR': 'Outro lugar onde o café é a parte fácil.' } }, cls: 'keter', author: 'Dmatix', route: '/scp/1295', site: null, loc: [39.8, -89.6], signal: { en: 'SIGNAL: four old men laughing, and every car on the road pulling over', 'pt-BR': 'SINAL: quatro senhores rindo, e todos os carros da estrada encostando' }, hook: { en: 'Four regulars, one table. Keep the coffee coming.', 'pt-BR': 'Quatro fregueses, uma mesa. Não deixe faltar café.' } },
  room: { floor: 'keter', act: x('Pour the coffee', 'Sirva o café'), line: x('A diner over the road. Four old men at the same table, nine to six', 'Uma lanchonete em cima da estrada. Quatro senhores na mesma mesa, das nove às seis') },
  care: {},
}
