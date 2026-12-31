// SCP-096 in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '096',
    name: { en: 'The “Shy Guy”', 'pt-BR': 'O “Cara Tímido”' },
    link: { id: '173', why: { en: 'One must be watched. The other must never be seen.', 'pt-BR': 'Um precisa ser vigiado. O outro não pode ser visto.' } },
    cls: 'euclid',
    author: 'Dr Dan',
    route: '/scp/096',
    site: null,
    loc: [64.2, -51.7],
    signal: { en: 'SIGNAL: someone looked at a photograph', 'pt-BR': 'SINAL: alguém olhou uma fotografia' },
    hook: { en: 'You saw the face, even in a photo? He is coming.', 'pt-BR': 'Viu o rosto, mesmo em foto? Ele está vindo.' },
  },
  room: { floor: 'far', act: x('Do not look', 'Não olhe'), line: x('Somebody saw his face and does not know it. Call along the line and get there first', 'Alguém viu o rosto dele e nem sabe. Ligue para quem está na linha e chegue antes') },
  care: { stop: ['chase', 'horror'], line: ['death'] },
}
