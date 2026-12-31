// SCP-1689: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1689', name: { en: 'Bag of Holding Potatoes', 'pt-BR': 'Saco sem fundo de batatas' }, link: { id: '871', why: { en: 'Also food that comes back, and that one has to be eaten in time.', 'pt-BR': 'Também é comida que volta, e aquela precisa ser comida a tempo.' } }, cls: 'safe', author: 'llama66613', route: '/scp/1689', site: null, loc: [67.6, 86.5], place: { en: 'Krysovo, northern Siberia, where it was found', 'pt-BR': 'Krysovo, norte da Sibéria, onde foi achado' }, signal: { en: 'SIGNAL: three knocks from inside a sack of potatoes', 'pt-BR': 'SINAL: três batidas de dentro de um saco de batata' }, hook: { en: 'A 45-kilo sack with a whole landscape of potatoes inside.', 'pt-BR': 'Um saco de 45 quilos com uma paisagem inteira de batata dentro.' } },
  room: { floor: 'near', act: x('Fetch a kilo of potatoes', 'Busque um quilo de batata'), line: x('A 45-kilo sack the kitchen uses every day, and it is always just as heavy', 'Um saco de 45 quilos que a cozinha usa todo dia e continua pesado') },
  care: { stop: ['closed'] },
}
