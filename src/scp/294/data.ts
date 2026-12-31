// SCP-294: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '294',
    name: { en: 'The Coffee Machine', 'pt-BR': 'A Máquina de Café' },
    link: { id: '914', why: { en: 'Another machine that takes requests too literally.', 'pt-BR': 'Outra máquina que leva pedidos ao pé da letra.' } },
    cls: 'euclid',
    author: 'Arcibi',
    route: '/scp/294',
    site: null,
    loc: [43.1, -76.2],
    signal: { en: 'SIGNAL: the break-room machine served something that is not coffee', 'pt-BR': 'SINAL: a máquina da copa serviu uma coisa que não é café' },
    hook: { en: 'Type any liquid. Someone asked for “a cup of Joe”.', 'pt-BR': 'Digite qualquer líquido. Alguém pediu “um café coado do João”.' },
  },
  room: { floor: 'near', act: x('Order a cup of anything', 'Peça um copo de qualquer coisa'), line: x('A coffee machine that serves any liquid you type', 'Uma máquina de café que serve qualquer líquido que você digitar') },
  care: { line: ['blood'] },
}
