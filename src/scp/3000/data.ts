// SCP-3000: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '3000',
    name: { en: 'Anantashesha', 'pt-BR': 'Ananteshesha' },
    link: { id: '055', why: { en: 'Another one that slips out of your head.', 'pt-BR': 'Outro que escapa da sua cabeça.' } },
    cls: 'keter',
    label: 'Thaumiel',
    author: 'A Random Day, djkaktus & Joreth',
    route: '/scp/3000',
    site: null,
    loc: [18.0, 88.0],
    signal: { en: 'SIGNAL: divers calling each other by the wrong names', 'pt-BR': 'SINAL: mergulhadores se chamando pelos nomes errados' },
    hook: { en: 'An almost motionless eel, hundreds of kilometres long, that makes you forget.', 'pt-BR': 'Uma enguia quase imóvel, de centenas de quilômetros, que faz esquecer.' },
  },
  room: { floor: 'keter', act: x('Dive', 'Mergulhe'), line: x('Three divers go down. Mind the names', 'Três mergulhadores descem. Preste atenção nos nomes') },
  care: { stop: ['deep', 'dark'], line: ['death'] },
}
