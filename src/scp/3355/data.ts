// SCP-3355: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '3355', name: { en: 'St. Nick', 'pt-BR': 'St. Nick' }, link: { id: '079', why: { en: 'Another old computer with a short memory. That one holds grudges.', 'pt-BR': 'Outro computador velho de memória curta. Aquele guarda rancor.' } }, cls: 'safe', author: 'djkaktus', route: '/scp/3355', site: null, loc: [42.2, -87.8], signal: { en: 'SIGNAL: two parcels with their labels swapped', 'pt-BR': 'SINAL: duas encomendas com as etiquetas trocadas' }, hook: { en: 'A forgotten army computer with one order. Its boxes arrive signed by St. Nick.', 'pt-BR': 'Um computador do exército, esquecido, com uma ordem só. As caixas dele chegam assinadas por St. Nick.' } },
  room: { floor: 'far', act: x('Swap two labels', 'Troque duas etiquetas'), line: x('A forgotten computer that was only given one order', 'Um computador esquecido que só recebeu uma ordem') },
  care: {},
}
