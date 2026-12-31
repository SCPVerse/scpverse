// SCP-5000: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '5000',
    name: { en: 'Why?', 'pt-BR': 'Por Quê?' },
    link: { id: '055', why: { en: 'Two that hide something important from you.', 'pt-BR': 'Dois que escondem de você alguma coisa importante.' } },
    cls: 'safe',
    author: 'Tanhony',
    route: '/scp/5000',
    site: null,
    loc: [40.7, -74.0],
    signal: { en: 'SIGNAL: a suit of armour appeared out of nowhere, with somebody dead inside and some files', 'pt-BR': 'SINAL: uma armadura apareceu do nada, com alguém morto dentro e alguns arquivos' },
    hook: { en: 'A suit of armour with files about a world that ended.', 'pt-BR': 'Uma armadura com os arquivos de um mundo que acabou.' },
  },
  room: { floor: 'far', act: x('Put the files in order', 'Ponha os arquivos em ordem'), line: x('Recordings out of order. What do they have in common?', 'Gravações fora de ordem. O que elas têm em comum?') },
  care: { stop: ['genocide'], line: ['death', 'war', 'animals'] },
}
