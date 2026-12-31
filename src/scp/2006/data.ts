// SCP-2006: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '2006',
    name: { en: 'Too Spooky', 'pt-BR': 'Assustador Demais' },
    link: { id: '5031', why: { en: 'Another monster that is better company than it looks.', 'pt-BR': 'Outro monstro que é melhor companhia do que parece.' } },
    cls: 'keter',
    author: 'weizhong',
    route: '/scp/2006',
    site: null,
    loc: [38.6, -90.2],
    signal: { en: 'SIGNAL: a man in a gorilla suit, very pleased with himself', 'pt-BR': 'SINAL: um homem fantasiado de gorila, muito satisfeito' },
    hook: { en: 'It only wants to frighten you. Let it think it does.', 'pt-BR': 'Ele só quer assustar você. Deixe que pense que consegue.' },
  },
  room: { floor: 'keter', act: x('Pretend to be scared', 'Finja que está com medo'), line: x('You took the acting course. Now act', 'Você fez o curso de atuação. Agora atue') },
  care: {},
}
