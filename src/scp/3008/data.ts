// SCP-3008: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '3008',
    name: { en: 'The Shop With No Exit', 'pt-BR': 'A Loja Sem Saída' },
    link: { id: '087', why: { en: 'Another place with no end.', 'pt-BR': 'Outro lugar sem fim.' } },
    cls: 'euclid',
    author: 'Mortos',
    route: '/scp/3008',
    site: null,
    loc: [52.6, -0.4],
    signal: { en: 'SIGNAL: one more person went into the shop and did not come out', 'pt-BR': 'SINAL: mais uma pessoa entrou na loja e não saiu' },
    hook: { en: 'A furniture shop with no fixed exit. At night, the staff hunt.', 'pt-BR': 'Uma loja de móveis sem saída fixa. À noite, os funcionários caçam.' },
  },
  room: { floor: 'far', act: x('Stay three days in the shop', 'Passe três dias na loja'), line: x('Walk a furniture shop that never ends. By day you gather, by night you hold the wall', 'Ande por uma loja de móveis que não acaba. De dia você junta, de noite você segura a parede') },
  care: { stop: ['chase', 'dark'], line: ['death'] },
}
