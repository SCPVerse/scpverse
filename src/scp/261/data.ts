// SCP-261: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '261', name: { en: 'Pan-dimensional Vending Machine', 'pt-BR': 'Máquina de Vendas Pandimensional' }, link: { id: '294', why: { en: 'The other machine. That one at least asks what you want.', 'pt-BR': 'A outra máquina. Aquela pelo menos pergunta o que você quer.' } }, cls: 'safe', author: 'Dr Gears', route: '/scp/261', site: null, loc: [35.45, 139.64], signal: { en: 'SIGNAL: coins falling in a machine that is empty', 'pt-BR': 'SINAL: moedas caindo numa máquina vazia' }, hook: { en: 'Any three numbers. It was never stocked, and something falls.', 'pt-BR': 'Três números quaisquer. Nunca teve nada dentro, e cai alguma coisa.' } },
  room: { floor: 'near', act: x('Buy something, any number', 'Compre algo, com qualquer número'), line: x('A black machine with no window. Nobody fills it, and it always sells you a snack', 'Uma máquina preta sem vidro. Ninguém abastece, e ela sempre vende um lanche') },
  care: { line: ['death'] },
}
