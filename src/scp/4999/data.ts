// SCP-4999: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '4999',
    name: { en: 'Someone to Watch Over Us', 'pt-BR': 'Alguém para Velar por Nós' },
    link: { id: '999', why: { en: 'Another one who sits with whoever is sad.', 'pt-BR': 'Outro que fica ao lado de quem está triste.' } },
    cls: 'keter',
    author: 'CadaverCommander',
    route: '/scp/4999',
    site: null,
    loc: [41.9, 12.5],
    signal: { en: 'SIGNAL: a visitor in room 9, who did not sign in', 'pt-BR': 'SINAL: uma visita no quarto 9, que não assinou a entrada' },
    hook: { en: 'He sits with those who have nobody, at the very end.', 'pt-BR': 'Ele se senta com quem não tem ninguém, bem no fim.' },
  },
  room: { floor: 'keter', act: x('Sit down for a while', 'Sente-se um pouco'), line: x('A room, a bed and two chairs. Nothing to win', 'Um quarto, uma cama e duas cadeiras. Nada para vencer') },
  care: { stop: ['dying'], line: ['sad'] },
}
