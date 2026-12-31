// SCP-939: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '939',
    name: { en: 'With Many Voices', 'pt-BR': 'Com Muitas Vozes' },
    link: { id: '1171', why: { en: 'He also talks through a wall. He, at least, insults you himself.', 'pt-BR': 'Esse também fala pela parede. Pelo menos xinga com a voz dele.' } },
    cls: 'keter',
    author: 'Adam Smascher & EchoFourDelta',
    route: '/scp/939',
    site: null,
    loc: [47.9, -97.1],
    signal: { en: 'SIGNAL: a colleague asking for help, an hour after his pulse stopped', 'pt-BR': 'SINAL: um colega pedindo ajuda, uma hora depois de o pulso dele parar' },
    hook: { en: 'It calls you with the voice of somebody it killed.', 'pt-BR': 'Ela chama você com a voz de alguém que já matou.' },
  },
  room: { floor: 'keter', act: x('Listen before you open', 'Escute antes de abrir'), line: x('Voices ask you to open the door. Not all of them have a pulse', 'Vozes pedem para você abrir a porta. Nem todas têm pulso') },
  care: { stop: ['horror', 'dark', 'loud'], line: ['death'] },
}
