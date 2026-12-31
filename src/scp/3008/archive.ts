// SCP-3008: what the archive knows of it: the words people search by and the notes written by hand.
import type { Archive } from '../kinds'

const x = (en: string, pt: string) => ({ en, pt })

export const archive: Archive = {
  nick: 'ikea loja movel infinita sem saida store furniture infinite exit funcionario staff',
  notes: {
    2: x('I bought a rug, in the ordinary part of the shop. It took me a week to unroll it.', 'Comprei um tapete, na parte comum da loja. Levei uma semana para ter coragem de abrir.'),
    3: x('The Foundation bought the whole retail park, turned it into a Site and moved the roads so that they no longer pass by it.', 'A Fundação comprou o parque comercial inteiro, transformou em Sítio e mudou as estradas para elas não passarem mais ali.'),
    4: x('Staff may not use the store for furniture, even with the discount.', 'Funcionário não pode usar a loja para comprar móvel, nem com desconto.'),
  },
}
