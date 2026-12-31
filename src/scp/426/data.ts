// SCP-426: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '426',
    name: { en: 'I am a Toaster', 'pt-BR': 'Eu Sou uma Torradeira' },
    link: { id: '055', why: { en: 'Another file that gets into your head.', 'pt-BR': 'Outra ficha que mexe com a sua cabeça.' } },
    cls: 'euclid',
    author: 'Flah',
    route: '/scp/426',
    site: null,
    loc: [47.9, 16.2],
    hook: {
      en: 'I am a toaster. Give me two months: so are you.',
      'pt-BR': 'Eu sou uma torradeira. Em dois meses, você também.',
    },
  },
  room: { floor: 'near', act: x('Push down my lever', 'Abaixe a minha alavanca'), line: x('I am a toaster. Stay and you will understand', 'Eu sou uma torradeira. Fique e você vai entender') },
  care: { line: ['death'] },
}
