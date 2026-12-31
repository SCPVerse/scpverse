// SCP-738: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '738', contain: 'keter', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It deals with one person at a time, whoever sits in the chair. Later it also began making offers to the researchers running the tests.', 'Ela negocia com uma pessoa por vez, quem senta na cadeira. Depois passou a fazer ofertas também aos pesquisadores dos testes.'), risk: x('The price is made to hurt as much as the thing is wanted, and people died in the tests. Whoever gets up without signing does not pay the price, but one offer alone was enough to put a researcher in hospital.', 'O preço é feito para doer tanto quanto a vontade, e houve mortes nos testes. Quem levanta sem assinar não paga o preço, mas uma oferta sozinha já bastou para internar um pesquisador.') } },
  button: 'f:M4.500 1.500h15v21h-15z;l:M8 6h8M8 10h8;s#8a45c4:M7.500 17.500q2.500-5 3.500 0t3.500-1.500 2 1.500',
  ink: '#7a3fae',
}
