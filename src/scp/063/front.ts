import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A blue toothbrush that wipes out whatever is not alive: wall, glass, metal. If it goes a day without brushing anyone’s teeth, the things around it bend and turn to dust.', 'Uma escova de dentes azul que apaga o que não está vivo: parede, vidro, metal. Se passa um dia sem escovar os dentes de ninguém, o que está em volta entorta e vira pó.'),
  ours: x('The doctor, his voice and the things around him are SCPVerse creations. Some points are our reading of the file.', 'O doutor, a voz dele e as coisas em volta são criação do SCPVerse. Alguns pontos são leitura nossa da ficha.'),
  lay: 'wide',
  at: '50% 34%',
}
