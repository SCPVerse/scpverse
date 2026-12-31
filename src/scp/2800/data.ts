// SCP-2800: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '2800', name: { en: 'Cactusman', 'pt-BR': 'Homem-Cacto' }, link: { id: '999', why: { en: 'Another one who feels better when somebody else does.', 'pt-BR': 'Outro que melhora quando melhora o dia de quem está perto.' } }, cls: 'safe', author: 'weizhong', route: '/scp/2800', site: null, loc: [55.9, -4.3], signal: { en: 'SIGNAL: a man asking if there is anything that needs doing', 'pt-BR': 'SINAL: um homem perguntando se tem algum serviço para ele' }, hook: { en: 'Daniel grows spines, talks to cacti and really wants to help. Today there is a job.', 'pt-BR': 'Daniel solta espinhos, conversa com cactos e quer muito ajudar. Hoje tem serviço.' } },
  room: { floor: 'near', act: x('Give him a job', 'Dê um serviço a ele'), line: x('A man who grows spines, two potted cacti and a notice board that has run out of pins', 'Um homem que solta espinhos, dois cactos em vaso e um mural que ficou sem tachinhas') },
  care: {},
}
