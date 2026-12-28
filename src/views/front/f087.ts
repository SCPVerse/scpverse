import './f087.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const front: Front = {
  what: x('A dark staircase with no end in sight. Down below a child seems to be calling for help, and nobody who went down got any closer.', 'Uma escada escura que ninguém viu acabar. Lá embaixo parece haver uma criança pedindo socorro, e quem desceu nunca chegou mais perto.'),
  lay: 'left',
  at: '50% 100%',
}
