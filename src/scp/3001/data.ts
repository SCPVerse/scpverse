// SCP-3001: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '3001',
    name: { en: 'Red Reality', 'pt-BR': 'Realidade Vermelha' },
    link: { id: '3008', why: { en: 'Another place that keeps whoever walks in.', 'pt-BR': 'Outro lugar que fica com quem entra.' } },
    cls: 'euclid',
    author: 'OZ Ouroboros',
    route: '/scp/3001',
    site: null,
    loc: [46.9, -110.3],
    place: { en: 'Site-120, Reality Lab A', 'pt-BR': 'Site-120, Laboratório de Realidade A' },
    signal: { en: 'SIGNAL: a control panel came back, with a voice recorded on it', 'pt-BR': 'SINAL: um painel de controle voltou, com uma voz gravada nele' },
    hook: { en: 'A man falls into a place with nothing in it.', 'pt-BR': 'Um homem cai num lugar onde não há nada.' },
  },
  room: { floor: 'far', act: x('Hold on to one thing', 'Segure uma coisa'), line: x('A page that keeps losing pieces until only you are left', 'Uma página que perde pedaços até restar só você') },
  care: { stop: ['dying', 'dark'], line: ['sad'] },
}
