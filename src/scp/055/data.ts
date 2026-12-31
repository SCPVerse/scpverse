// SCP-055: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '055',
    name: { en: '[unknown]', 'pt-BR': '[desconhecido]' },
    link: { id: '426', why: { en: 'One is forgotten. The other changes how you speak.', 'pt-BR': 'Um é esquecido. O outro muda como você fala.' } },
    cls: 'keter',
    author: 'qntm & CptBellman',
    route: '/scp/055',
    site: 's19',
    hook: {
      en: 'Guards watch it on camera all shift, then remember none of it.',
      'pt-BR': 'Quem vigia passa o turno olhando e sai sem lembrar de nada.',
    },
  },
  room: { floor: 'keter', act: x('Read it quickly', 'Leia depressa'), line: x('A file that vanishes while you read it', 'Uma ficha que some enquanto você lê') },
  care: {},
}
