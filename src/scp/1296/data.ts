// SCP-1296: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1296', name: { en: 'Dial-a-Llama', 'pt-BR': 'Disque-Lhama' }, link: { id: '294', why: { en: 'Another one that gives exactly what was asked for. That one stays where it is.', 'pt-BR': 'Outra que entrega exatamente o que foi pedido. Aquela fica parada no lugar.' } }, cls: 'safe', label: 'Anomalous Phenomenon', author: 'Djoric', route: '/scp/1296', site: null, loc: [27.99, 86.93], place: { en: 'wherever you are', 'pt-BR': 'onde você estiver' }, signal: { en: 'SIGNAL: a car horn where there is no road, and llamas', 'pt-BR': 'SINAL: buzina de carro onde não tem rua, e lhamas' }, hook: { en: 'Three llamas cost 33 dollars. One costs 45. Do not ask.', 'pt-BR': 'Três lhamas custaram 33 dólares. Uma custa 45. Não pergunte.' } },
  room: { floor: 'near', act: x('Order a llama', 'Encomende uma lhama'), line: x('They deliver wherever you are, even if you leave', 'Eles entregam onde você estiver, mesmo que você saia') },
  care: {},
}
