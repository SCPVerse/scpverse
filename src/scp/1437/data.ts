// SCP-1437: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '1437',
    name: { en: 'A Hole to Another Place', 'pt-BR': 'Um Buraco para Outro Mundo' },
    link: { id: '914', why: { en: 'There, too, what comes out is not what went in.', 'pt-BR': 'Lá também o que sai não é o que entrou.' } },
    cls: 'safe',
    author: 'Tanhony',
    route: '/scp/1437',
    site: null,
    loc: [44.5, -110.6],
    signal: { en: 'SIGNAL: an object just fell upwards out of the ground', 'pt-BR': 'SINAL: um objeto acabou de cair para cima, de dentro do chão' },
    hook: { en: 'Things fall up out of it. They have our logo on them.', 'pt-BR': 'Coisas caem para cima, para fora dele. Com o nosso logotipo.' },
  },
  room: { floor: 'near', act: x('Catalogue what comes out', 'Catalogue o que sai de lá'), line: x('A hole in the floor. You note down what other worlds send up', 'Um buraco no chão. Você anota o que os outros mundos mandam') },
  care: { line: ['death', 'heights'] },
}
