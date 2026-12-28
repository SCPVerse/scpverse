import './f063.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A blue toothbrush that wipes out whatever is not alive: wall, glass, metal. If it goes a day without brushing anyone’s teeth, the things around it bend and turn to dust.', 'Uma escova de dentes azul que apaga o que não está vivo: parede, vidro, metal. Se passa um dia sem escovar os dentes de ninguém, o que está em volta entorta e vira pó.'),
  lay: 'wide',
  at: '50% 34%',
}
