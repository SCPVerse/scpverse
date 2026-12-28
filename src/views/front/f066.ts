import './f066.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A ball of braided yarn that plays a note for every strand you pull. After six notes it used to do something nice, like turn into a kitten.', 'Um novelo de fios trançados que toca uma nota a cada fio puxado. Depois de seis notas, ele fazia alguma coisa boa, como virar um gatinho.'),
  lay: 'left',
  at: '54% 50%',
}
