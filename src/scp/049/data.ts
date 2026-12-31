// SCP-049: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '049',
    name: { en: 'Plague Doctor', 'pt-BR': 'O Médico da Peste' },
    link: { id: '173', why: { en: 'Kept at the same Site. This one never asks how you feel.', 'pt-BR': 'Fica no mesmo Sítio. A estátua nunca pergunta como você está.' } },
    cls: 'euclid',
    author: 'Gabriel Jade & djkaktus',
    route: '/scp/049',
    site: null,
    loc: [44.02, 1.36],
    place: { en: 'Montauban, France', 'pt-BR': 'Montauban, França' },
    signal: { en: 'SIGNAL: a doctor nobody called is seeing patients', 'pt-BR': 'SINAL: um médico que ninguém chamou está atendendo' },
    hook: { en: 'The mask grows out of him. He says you are ill.', 'pt-BR': 'A máscara cresce dele. Ele diz que você está doente.' },
  },
  room: { floor: 'far', act: x('Sit down with the doctor', 'Sente-se com o médico'), line: x('One afternoon in his cell. Ask what the Pestilence is, and mind the hand he keeps closed', 'Uma tarde na cela dele. Pergunte o que é a Pestilência e olhe a mão que ele mantém fechada') },
  care: { stop: ['corpses'], line: ['illness', 'animals', 'death'] },
}
