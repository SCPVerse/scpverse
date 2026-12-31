// SCP-2295: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '2295',
    name: { en: 'The Bear with a Heart of Patchwork', 'pt-BR': 'O Urso com Coração de Retalhos' },
    link: { id: '999', why: { en: 'Two that only want you to feel better.', 'pt-BR': 'Dois que só querem que você melhore.' } },
    cls: 'safe',
    author: 'K Mota',
    route: '/scp/2295',
    site: null,
    loc: [39.1, -84.5],
    signal: { en: 'SIGNAL: sewing noises in an empty ward', 'pt-BR': 'SINAL: barulho de costura numa enfermaria vazia' },
    hook: { en: 'A stuffed bear that sews up whoever is hurt nearby.', 'pt-BR': 'Um urso de pelúcia que costura quem se machuca por perto.' },
  },
  room: { floor: 'near', act: x('Tear a corner of the page', 'Rasgue um canto da página'), line: x('A bear with scissors, thread and a job to do', 'Um urso com tesoura, linha e trabalho a fazer') },
  care: { stop: ['illness'], line: ['needles', 'sad'] },
}
