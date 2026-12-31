// SCP-1762: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '1762',
    name: { en: 'Where The Dragons Went', 'pt-BR': 'Onde os Dragões Foram' },
    link: { id: '2295', why: { en: 'Another small thing with a good heart.', 'pt-BR': 'Outra coisa pequena de bom coração.' } },
    cls: 'safe',
    label: 'Safe, Neutralized',
    author: 'OZ Ouroboros',
    route: '/scp/1762',
    site: null,
    loc: [52.1, -3.8],
    signal: { en: 'SIGNAL: smoke from a small box, and paper wings', 'pt-BR': 'SINAL: fumaça saindo de uma caixa pequena, e asas de papel' },
    hook: { en: 'A box that lets paper dragons out, and takes them back.', 'pt-BR': 'Uma caixa que solta dragões de papel e depois os recolhe.' },
  },
  room: { floor: 'near', act: x('Wait beside the box', 'Espere ao lado da caixa'), line: x('The box opens by itself. What comes out is made of paper', 'A caixa se abre sozinha. O que sai de lá é de papel') },
  care: { line: ['sad', 'war'] },
}
