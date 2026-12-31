// SCP-184: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '184', name: { en: 'The Architect', 'pt-BR': 'O Arquiteto' }, link: { id: '3008', why: { en: 'Another place with no end to it, and furniture that belongs to nobody. That one you did not furnish.', 'pt-BR': 'Outro lugar que não acaba, com móveis de ninguém. Aquele não foi você quem mobiliou.' } }, cls: 'euclid', author: 'Dr Gears', route: '/scp/184', site: null, loc: [47.4, 8.5], signal: { en: 'SIGNAL: a shoebox that echoes', 'pt-BR': 'SINAL: uma caixa de sapato que faz eco' }, hook: { en: 'The box is thirty centimetres long. Four metres of cable have gone in, and it is still going.', 'pt-BR': 'A caixa tem trinta centímetros. Já entraram quatro metros de cabo, e continua entrando.' } },
  room: { floor: 'far', act: x('Furnish a shoebox', 'Arrume uma caixa de sapato'), line: x('A piece of metal that makes the inside of things bigger', 'Uma peça de metal que aumenta o lado de dentro das coisas') },
  care: { line: ['closed'] },
}
